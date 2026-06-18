import { Router, type IRouter } from "express";
import { getAuth, clerkClient } from "@clerk/express";
import { db, appointments, members, services } from "@workspace/db";
import { desc, eq } from "drizzle-orm";
import { isAdminUser } from "../middlewares/requireAuth";

const router: IRouter = Router();

const appointmentColumns = {
  id: appointments.id,
  memberId: appointments.memberId,
  serviceId: appointments.serviceId,
  appointmentAt: appointments.appointmentAt,
  status: appointments.status,
  notes: appointments.notes,
  createdAt: appointments.createdAt,
  memberName: members.name,
  serviceName: services.name,
};

type BookingBody = { serviceId: number; appointmentAt: string; notes?: string };

function parseBooking(body: unknown):
  | { ok: true; data: BookingBody }
  | { ok: false; error: string } {
  if (typeof body !== "object" || body === null) {
    return { ok: false, error: "請提供預約內容" };
  }
  const b = body as Record<string, unknown>;
  const serviceId = Number(b.serviceId);
  if (!Number.isInteger(serviceId)) {
    return { ok: false, error: "請選擇服務項目" };
  }
  if (typeof b.appointmentAt !== "string" || Number.isNaN(Date.parse(b.appointmentAt))) {
    return { ok: false, error: "請選擇有效的預約時間" };
  }
  const notes = typeof b.notes === "string" ? b.notes : undefined;
  return { ok: true, data: { serviceId, appointmentAt: b.appointmentAt, notes } };
}

async function resolveClerkUser(userId: string) {
  const user = await clerkClient.users.getUser(userId);
  const email = (
    user.primaryEmailAddress?.emailAddress ??
    user.emailAddresses[0]?.emailAddress ??
    ""
  ).toLowerCase();
  const name =
    [user.firstName, user.lastName].filter(Boolean).join(" ").trim() ||
    user.username ||
    (email ? email.split("@")[0] : "貴賓");
  const phone = user.phoneNumbers[0]?.phoneNumber ?? "未提供";
  return { email, name, phone };
}

async function findMemberByEmail(email: string) {
  if (!email) return null;
  const [m] = await db.select().from(members).where(eq(members.email, email));
  return m ?? null;
}

// Demo points: deterministic placeholder until a real rule is defined.
function demoPoints(member: { id: number } | null, historyCount: number): number {
  if (!member) return 0;
  return 500 + member.id * 50 + historyCount * 120;
}

router.get("/me", async (req, res) => {
  const { userId } = getAuth(req);
  if (!userId) return res.status(401).json({ error: "未授權，請先登入" });

  const { email, name } = await resolveClerkUser(userId);
  const admin = await isAdminUser(userId);
  const member = await findMemberByEmail(email);

  let history: unknown[] = [];
  if (member) {
    history = await db
      .select(appointmentColumns)
      .from(appointments)
      .leftJoin(members, eq(appointments.memberId, members.id))
      .leftJoin(services, eq(appointments.serviceId, services.id))
      .where(eq(appointments.memberId, member.id))
      .orderBy(desc(appointments.appointmentAt));
  }

  return res.json({
    isAdmin: admin,
    email: email || null,
    name,
    member,
    points: demoPoints(member, history.length),
    appointments: history,
  });
});

router.post("/me/appointments", async (req, res) => {
  const { userId } = getAuth(req);
  if (!userId) return res.status(401).json({ error: "未授權，請先登入" });

  const parsed = parseBooking(req.body);
  if (!parsed.ok) return res.status(400).json({ error: parsed.error });

  const [service] = await db
    .select({ id: services.id, active: services.active })
    .from(services)
    .where(eq(services.id, parsed.data.serviceId));
  if (!service) return res.status(404).json({ error: "找不到該服務項目" });
  if (!service.active) return res.status(400).json({ error: "該服務項目目前未開放預約" });

  const { email, name, phone } = await resolveClerkUser(userId);

  let member = await findMemberByEmail(email);
  if (!member) {
    const [created] = await db
      .insert(members)
      .values({ name, phone, email: email || null })
      .returning();
    member = created;
  }

  const [inserted] = await db
    .insert(appointments)
    .values({
      memberId: member.id,
      serviceId: parsed.data.serviceId,
      appointmentAt: new Date(parsed.data.appointmentAt),
      status: "pending",
      notes: parsed.data.notes ?? null,
    })
    .returning();

  const [row] = await db
    .select(appointmentColumns)
    .from(appointments)
    .leftJoin(members, eq(appointments.memberId, members.id))
    .leftJoin(services, eq(appointments.serviceId, services.id))
    .where(eq(appointments.id, inserted.id));

  return res.status(201).json(row);
});

export default router;
