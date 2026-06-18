import { Router, type IRouter } from "express";
import { db, services } from "@workspace/db";
import { desc, eq } from "drizzle-orm";
import { CreateServiceBody, UpdateServiceBody } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/services", async (_req, res) => {
  const rows = await db.select().from(services).orderBy(desc(services.createdAt));
  return res.json(rows);
});

router.post("/services", async (req, res) => {
  const parsed = CreateServiceBody.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.message });
  const [row] = await db.insert(services).values(parsed.data).returning();
  return res.status(201).json(row);
});

router.patch("/services/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (Number.isNaN(id)) return res.status(400).json({ error: "Invalid id" });
  const parsed = UpdateServiceBody.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.message });
  const [row] = await db
    .update(services)
    .set(parsed.data)
    .where(eq(services.id, id))
    .returning();
  if (!row) return res.status(404).json({ error: "找不到此服務項目" });
  return res.json(row);
});

router.delete("/services/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (Number.isNaN(id)) return res.status(400).json({ error: "Invalid id" });
  const [row] = await db.delete(services).where(eq(services.id, id)).returning();
  if (!row) return res.status(404).json({ error: "找不到此服務項目" });
  return res.status(204).end();
});

export default router;
