import crypto from "crypto";
import Razorpay from "razorpay";
import { requireUser, getActiveSubscription } from "../middleware/userAuth.js";

function getRazorpay() {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keyId || !keySecret) {
    throw new Error("Razorpay credentials not configured. Set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in .env");
  }
  return new Razorpay({ key_id: keyId, key_secret: keySecret });
}

function activateSubscription(dbInner, user, plan, paymentMeta = {}) {
  user.subscription = {
    planId: plan.id,
    viewsUsed: 0,
    viewsLimit: plan.propertyLimit,
    viewedPropertyIds: [],
    subscribedAt: new Date().toISOString(),
    amount: plan.price,
    ...paymentMeta,
  };

  dbInner.subscriptionLogs.unshift({
    id: dbInner.subscriptionLogs.reduce((max, l) => Math.max(max, l.id), 0) + 1,
    userId: user.id,
    userName: user.name,
    userEmail: user.email,
    planId: plan.id,
    planName: plan.name,
    amount: plan.price,
    propertyLimit: plan.propertyLimit,
    subscribedAt: user.subscription.subscribedAt,
    razorpayOrderId: paymentMeta.razorpayOrderId || "",
    razorpayPaymentId: paymentMeta.razorpayPaymentId || "",
    paymentStatus: paymentMeta.razorpayPaymentId ? "paid" : "manual",
  });

  return user;
}

export function registerPaymentRoutes(app, { readDb, updateDb }) {
  app.get("/api/payments/config", (_req, res) => {
    const keyId = process.env.RAZORPAY_KEY_ID;
    if (!keyId) {
      return res.status(503).json({ error: "Payment gateway not configured." });
    }
    res.json({ keyId });
  });

  app.post("/api/payments/create-order", requireUser, async (req, res) => {
    try {
      const { planId } = req.body;
      const db = readDb();
      const plan = db.plans.find((p) => p.id === planId);
      if (!plan) return res.status(400).json({ error: "Invalid plan." });

      const razorpay = getRazorpay();
      const receipt = `sub_${req.user.id}_${planId}_${Date.now()}`;

      const order = await razorpay.orders.create({
        amount: plan.price * 100,
        currency: "INR",
        receipt,
        notes: {
          userId: String(req.user.id),
          planId: plan.id,
          planName: plan.name,
        },
      });

      res.json({
        orderId: order.id,
        amount: order.amount,
        currency: order.currency,
        keyId: process.env.RAZORPAY_KEY_ID,
        planId: plan.id,
        planName: plan.name,
        planPrice: plan.price,
      });
    } catch (err) {
      console.error("Razorpay create order error:", err);
      res.status(500).json({ error: err.message || "Failed to create payment order." });
    }
  });

  app.post("/api/payments/verify", requireUser, (req, res) => {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, planId } = req.body;

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature || !planId) {
      return res.status(400).json({ error: "Missing payment verification details." });
    }

    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    if (!keySecret) {
      return res.status(503).json({ error: "Payment gateway not configured." });
    }

    const expected = crypto
      .createHmac("sha256", keySecret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    if (expected !== razorpay_signature) {
      return res.status(400).json({ error: "Payment verification failed. Invalid signature." });
    }

    const db = readDb();
    const plan = db.plans.find((p) => p.id === planId);
    if (!plan) return res.status(400).json({ error: "Invalid plan." });

    const existingLog = db.subscriptionLogs.find(
      (l) => l.razorpayPaymentId === razorpay_payment_id
    );
    if (existingLog) {
      const user = db.users.find((u) => u.id === req.user.id);
      return res.json({
        success: true,
        subscription: getActiveSubscription(user, db.plans),
        message: "Payment already processed.",
      });
    }

    let updatedUser = null;
    updateDb((dbInner) => {
      const user = dbInner.users.find((u) => u.id === req.user.id);
      if (!user) return dbInner;

      updatedUser = activateSubscription(dbInner, user, plan, {
        razorpayOrderId: razorpay_order_id,
        razorpayPaymentId: razorpay_payment_id,
      });
      return dbInner;
    });

    res.json({
      success: true,
      subscription: getActiveSubscription(updatedUser, readDb().plans),
    });
  });
}

export { activateSubscription };
