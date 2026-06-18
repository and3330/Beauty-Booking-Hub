import { Router, type IRouter } from "express";
import { db, appointments, members, products, services } from "@workspace/db";
import { and, count, desc, eq, gte, ne } from "drizzle-orm";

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

router.get("/dashboard/summary", async (_req, res) => {
  const [memberRow] = await db.select({ c: count() }).from(members);
  const [appointmentRow] = await db.select({ c: count() }).from(appointments);
  const [productRow] = await db.select({ c: count() }).from(products);
  const [serviceRow] = await db.select({ c: count() }).from(services);

  const [upcomingRow] = await db
    .select({ c: count() })
    .from(appointments)
    .where(
      and(
        gte(appointments.appointmentAt, new Date()),
        ne(appointments.status, "cancelled"),
      ),
    );

  const appointmentsByStatus = await db
    .select({ status: appointments.status, count: count() })
    .from(appointments)
    .groupBy(appointments.status);

  const recentAppointments = await db
    .select(appointmentColumns)
    .from(appointments)
    .leftJoin(members, eq(appointments.memberId, members.id))
    .leftJoin(services, eq(appointments.serviceId, services.id))
    .orderBy(desc(appointments.createdAt))
    .limit(5);

  res.json({
    memberCount: memberRow?.c ?? 0,
    appointmentCount: appointmentRow?.c ?? 0,
    upcomingAppointmentCount: upcomingRow?.c ?? 0,
    productCount: productRow?.c ?? 0,
    serviceCount: serviceRow?.c ?? 0,
    appointmentsByStatus,
    recentAppointments,
  });
});

export default router;
