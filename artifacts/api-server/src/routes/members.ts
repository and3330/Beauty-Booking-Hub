import { Router, type IRouter } from "express";
import { db, members } from "@workspace/db";
import { desc, eq } from "drizzle-orm";
import { CreateMemberBody, UpdateMemberBody } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/members", async (_req, res) => {
  const rows = await db.select().from(members).orderBy(desc(members.createdAt));
  return res.json(rows);
});

router.get("/members/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (Number.isNaN(id)) return res.status(400).json({ error: "Invalid id" });
  const [row] = await db.select().from(members).where(eq(members.id, id));
  if (!row) return res.status(404).json({ error: "找不到此會員" });
  return res.json(row);
});

router.post("/members", async (req, res) => {
  const parsed = CreateMemberBody.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.message });
  const [row] = await db.insert(members).values(parsed.data).returning();
  return res.status(201).json(row);
});

router.patch("/members/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (Number.isNaN(id)) return res.status(400).json({ error: "Invalid id" });
  const parsed = UpdateMemberBody.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.message });
  const [row] = await db
    .update(members)
    .set(parsed.data)
    .where(eq(members.id, id))
    .returning();
  if (!row) return res.status(404).json({ error: "找不到此會員" });
  return res.json(row);
});

router.delete("/members/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (Number.isNaN(id)) return res.status(400).json({ error: "Invalid id" });
  const [row] = await db.delete(members).where(eq(members.id, id)).returning();
  if (!row) return res.status(404).json({ error: "找不到此會員" });
  return res.status(204).end();
});

export default router;
