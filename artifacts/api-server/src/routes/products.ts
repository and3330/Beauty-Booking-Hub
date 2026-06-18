import { Router, type IRouter } from "express";
import { db, products } from "@workspace/db";
import { desc, eq } from "drizzle-orm";
import { CreateProductBody, UpdateProductBody } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/products", async (_req, res) => {
  const rows = await db.select().from(products).orderBy(desc(products.createdAt));
  return res.json(rows);
});

router.get("/products/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (Number.isNaN(id)) return res.status(400).json({ error: "Invalid id" });
  const [row] = await db.select().from(products).where(eq(products.id, id));
  if (!row) return res.status(404).json({ error: "找不到此商品" });
  return res.json(row);
});

router.post("/products", async (req, res) => {
  const parsed = CreateProductBody.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.message });
  const [row] = await db.insert(products).values(parsed.data).returning();
  return res.status(201).json(row);
});

router.patch("/products/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (Number.isNaN(id)) return res.status(400).json({ error: "Invalid id" });
  const parsed = UpdateProductBody.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.message });
  const [row] = await db
    .update(products)
    .set(parsed.data)
    .where(eq(products.id, id))
    .returning();
  if (!row) return res.status(404).json({ error: "找不到此商品" });
  return res.json(row);
});

router.delete("/products/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (Number.isNaN(id)) return res.status(400).json({ error: "Invalid id" });
  const [row] = await db.delete(products).where(eq(products.id, id)).returning();
  if (!row) return res.status(404).json({ error: "找不到此商品" });
  return res.status(204).end();
});

export default router;
