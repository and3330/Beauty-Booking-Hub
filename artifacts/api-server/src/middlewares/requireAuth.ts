import type { RequestHandler } from "express";
import { getAuth } from "@clerk/express";

export const requireAuth: RequestHandler = (req, res, next) => {
  const { userId } = getAuth(req);
  if (!userId) {
    res.status(401).json({ error: "未授權，請先登入" });
    return;
  }
  next();
};

// Guests may read (GET/HEAD/OPTIONS); any mutating request requires auth.
export const requireAuthForWrites: RequestHandler = (req, res, next) => {
  if (req.method === "GET" || req.method === "HEAD" || req.method === "OPTIONS") {
    next();
    return;
  }
  const { userId } = getAuth(req);
  if (!userId) {
    res.status(401).json({ error: "請先登入後再進行操作" });
    return;
  }
  next();
};
