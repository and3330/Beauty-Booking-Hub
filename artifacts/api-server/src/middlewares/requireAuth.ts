import type { RequestHandler } from "express";
import { getAuth, clerkClient } from "@clerk/express";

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

function parseAdminEmails(): string[] {
  return (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
}

export async function getUserEmail(userId: string): Promise<string | null> {
  try {
    const user = await clerkClient.users.getUser(userId);
    const email =
      user.primaryEmailAddress?.emailAddress ??
      user.emailAddresses[0]?.emailAddress ??
      null;
    return email ? email.toLowerCase() : null;
  } catch {
    return null;
  }
}

export async function isAdminUser(
  userId: string | null | undefined,
): Promise<boolean> {
  if (!userId) return false;
  const admins = parseAdminEmails();
  if (admins.length === 0) return false;
  const email = await getUserEmail(userId);
  return email ? admins.includes(email) : false;
}

// Admin-only endpoints (store management): require login AND allowlisted email.
export const requireAdmin: RequestHandler = async (req, res, next) => {
  const { userId } = getAuth(req);
  if (!userId) {
    res.status(401).json({ error: "未授權，請先登入" });
    return;
  }
  if (!(await isAdminUser(userId))) {
    res.status(403).json({ error: "需要管理員權限" });
    return;
  }
  next();
};

// Guests may read (GET); mutating requests require an admin account.
export const requireAdminForWrites: RequestHandler = async (req, res, next) => {
  if (req.method === "GET" || req.method === "HEAD" || req.method === "OPTIONS") {
    next();
    return;
  }
  const { userId } = getAuth(req);
  if (!userId) {
    res.status(401).json({ error: "請先登入後再進行操作" });
    return;
  }
  if (!(await isAdminUser(userId))) {
    res.status(403).json({ error: "需要管理員權限" });
    return;
  }
  next();
};
