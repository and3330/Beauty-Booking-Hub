import { Router, type IRouter } from "express";
import { db, appointments, members, services } from "@workspace/db";
import { desc, eq } from "drizzle-orm";
import {
  CreateAppointmentBody,
  UpdateAppointmentBody,
} from "@workspace/api-zod";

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

router.get("/appointments", async (_req, res) => {
  const rows = await db
    .select(appointmentColumns)
    .from(appointments)
    .leftJoin(members, eq(appointments.memberId, members.id))
    .leftJoin(services, eq(appointments.serviceId, services.id))
    .orderBy(desc(appointments.appointmentAt));
  return res.json(rows);
});

router.post("/appointments", async (req, res) => {
  const parsed = CreateAppointmentBody.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.message });
  const [inserted] = await db
    .insert(appointments)
    .values({
      ...parsed.data,
      appointmentAt: new Date(parsed.data.appointmentAt),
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

router.patch("/appointments/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (Number.isNaN(id)) return res.status(400).json({ error: "Invalid id" });
  const parsed = UpdateAppointmentBody.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.message });
  const { appointmentAt, ...rest } = parsed.data;
  const [updated] = await db
    .update(appointments)
    .set({
      ...rest,
      ...(appointmentAt ? { appointmentAt: new Date(appointmentAt) } : {}),
    })
    .where(eq(appointments.id, id))
    .returning();
  if (!updated) return res.status(404).json({ error: "找不到此預約" });
  const [row] = await db
    .select(appointmentColumns)
    .from(appointments)
    .leftJoin(members, eq(appointments.memberId, members.id))
    .leftJoin(services, eq(appointments.serviceId, services.id))
    .where(eq(appointments.id, id));
  return res.json(row);
});

router.delete("/appointments/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (Number.isNaN(id)) return res.status(400).json({ error: "Invalid id" });
  const [row] = await db
    .delete(appointments)
    .where(eq(appointments.id, id))
    .returning();
  if (!row) return res.status(404).json({ error: "找不到此預約" });
  return res.status(204).end();
});

export default router;
