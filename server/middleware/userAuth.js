import crypto from "crypto";
import { readDb } from "../db.js";

export function hashPassword(password) {
  return crypto.createHash("sha256").update(`${password}:laxmi-estate`).digest("hex");
}

export function generateToken() {
  return crypto.randomBytes(32).toString("hex");
}

export function findUserByToken(db, token) {
  if (!token) return null;
  return db.users?.find((u) => u.token === token) || null;
}

export function requireUser(req, res, next) {
  const token = req.headers.authorization?.replace("Bearer ", "");
  const user = findUserByToken(readDb(), token);
  if (!user) {
    return res.status(401).json({ error: "Please login to continue." });
  }

  req.user = user;
  next();
}

export function sanitizeUser(user) {
  const { passwordHash, token, ...safe } = user;
  return safe;
}

export function getActiveSubscription(user, plans) {
  if (!user.subscription?.planId) return null;
  const plan = plans.find((p) => p.id === user.subscription.planId);
  if (!plan) return null;

  const viewsUsed = user.subscription.viewsUsed || 0;
  const viewsLimit = user.subscription.viewsLimit || plan.propertyLimit;
  const remaining = Math.max(0, viewsLimit - viewsUsed);

  return {
    planId: plan.id,
    planName: plan.name,
    price: plan.price,
    viewsUsed,
    viewsLimit,
    remaining,
    viewedPropertyIds: user.subscription.viewedPropertyIds || [],
    subscribedAt: user.subscription.subscribedAt,
    isActive: remaining > 0,
  };
}
