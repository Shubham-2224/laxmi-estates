import {
  hashPassword,
  generateToken,
  findUserByToken,
  requireUser,
  sanitizeUser,
  getActiveSubscription,
} from "../middleware/userAuth.js";

const SELLER_KEYS = [
  "sellerName",
  "sellerPhone",
  "sellerEmail",
  "builderName",
  "builderPhone",
  "builderEmail",
];

export function stripSellerInfo(property) {
  if (!property) return property;
  const copy = { ...property };
  SELLER_KEYS.forEach((k) => delete copy[k]);
  return copy;
}

export function getSellerInfo(property) {
  if (!property) return null;
  return {
    sellerName: property.sellerName || "",
    sellerPhone: property.sellerPhone || "",
    sellerEmail: property.sellerEmail || "",
    builderName: property.builderName || "",
  };
}

export function registerUserRoutes(app, { readDb, writeDb, updateDb, requireAdmin }) {
  // ─── Plans (public) ─────────────────────────────────────────
  app.get("/api/plans", (_req, res) => {
    res.json(readDb().plans);
  });

  app.put("/api/plans", requireAdmin, (req, res) => {
    updateDb((db) => {
      db.plans = req.body;
      return db;
    });
    res.json(readDb().plans);
  });

  // ─── User Auth ──────────────────────────────────────────────
  app.post("/api/auth/register", (req, res) => {
    const { name, email, phone, password } = req.body;
    if (!name?.trim() || !email?.trim() || !password?.trim()) {
      return res.status(400).json({ error: "Name, email, and password are required." });
    }

    const db = readDb();
    if (db.users.some((u) => u.email.toLowerCase() === email.trim().toLowerCase())) {
      return res.status(400).json({ error: "Email already registered." });
    }

    const user = {
      id: db.users.reduce((max, u) => Math.max(max, u.id), 0) + 1,
      name: name.trim(),
      email: email.trim().toLowerCase(),
      phone: (phone || "").trim(),
      passwordHash: hashPassword(password),
      token: generateToken(),
      subscription: null,
      createdAt: new Date().toISOString(),
    };

    db.users.push(user);
    writeDb(db);

    res.status(201).json({
      token: user.token,
      user: sanitizeUser(user),
      subscription: null,
    });
  });

  app.post("/api/auth/login", (req, res) => {
    const { email, password } = req.body;
    if (!email?.trim() || !password?.trim()) {
      return res.status(400).json({ error: "Email and password are required." });
    }

    const db = readDb();
    const user = db.users.find((u) => u.email === email.trim().toLowerCase());
    if (!user || user.passwordHash !== hashPassword(password)) {
      return res.status(401).json({ error: "Invalid email or password." });
    }

    user.token = generateToken();
    writeDb(db);

    res.json({
      token: user.token,
      user: sanitizeUser(user),
      subscription: getActiveSubscription(user, db.plans),
    });
  });

  app.get("/api/auth/me", (req, res) => {
    const token = req.headers.authorization?.replace("Bearer ", "");
    const db = readDb();
    const user = findUserByToken(db, token);
    if (!user) return res.status(401).json({ error: "Not logged in." });

    res.json({
      user: sanitizeUser(user),
      subscription: getActiveSubscription(user, db.plans),
    });
  });

  app.post("/api/auth/logout", (req, res) => {
    const token = req.headers.authorization?.replace("Bearer ", "");
    updateDb((db) => {
      const user = findUserByToken(db, token);
      if (user) user.token = null;
      return db;
    });
    res.json({ success: true });
  });

  // ─── Subscribe (disabled — use Razorpay payment flow) ─────────
  app.post("/api/subscribe", requireUser, (_req, res) => {
    res.status(400).json({
      error: "Please complete payment via Razorpay to subscribe.",
    });
  });

  // ─── Unlock property details ──────────────────────────────────
  app.post("/api/properties/:id/unlock", requireUser, (req, res) => {
    const propertyId = Number(req.params.id);
    const db = readDb();
    const property = db.properties.find((p) => p.id === propertyId);
    if (!property) return res.status(404).json({ error: "Property not found." });

    const user = db.users.find((u) => u.id === req.user.id);
    const isOwner = property.listedByUserId === req.user.id;

    // Property owner sees their own listing without subscription
    if (isOwner) {
      return res.json({
        allowed: true,
        isOwner: true,
        sellerInfo: getSellerInfo(property),
        subscription: getActiveSubscription(user, db.plans),
      });
    }

    const sub = getActiveSubscription(user, db.plans);

    if (!sub) {
      return res.status(403).json({
        allowed: false,
        reason: "no_subscription",
        message: "Please subscribe to a plan to view seller details.",
      });
    }

    const alreadyViewed = sub.viewedPropertyIds.includes(propertyId);

    if (!alreadyViewed && sub.remaining <= 0) {
      return res.status(403).json({
        allowed: false,
        reason: "limit_reached",
        message: "Your property view limit is finished. Please subscribe again.",
        subscription: sub,
      });
    }

    if (!alreadyViewed) {
      updateDb((dbInner) => {
        const u = dbInner.users.find((x) => x.id === req.user.id);
        if (u?.subscription) {
          u.subscription.viewsUsed = (u.subscription.viewsUsed || 0) + 1;
          u.subscription.viewedPropertyIds = [
            ...(u.subscription.viewedPropertyIds || []),
            propertyId,
          ];
        }
        return dbInner;
      });
    }

    const freshDb = readDb();
    const freshUser = freshDb.users.find((u) => u.id === req.user.id);

    res.json({
      allowed: true,
      sellerInfo: getSellerInfo(property),
      subscription: getActiveSubscription(freshUser, freshDb.plans),
    });
  });

  // ─── Admin: subscriptions ─────────────────────────────────────
  app.get("/api/subscriptions/logs", requireAdmin, (_req, res) => {
    res.json(readDb().subscriptionLogs);
  });

  app.get("/api/subscriptions/users", requireAdmin, (_req, res) => {
    const db = readDb();
    const users = db.users.map((u) => ({
      ...sanitizeUser(u),
      subscription: getActiveSubscription(u, db.plans),
    }));
    res.json(users);
  });

  app.get("/api/subscriptions/listing-logs", requireAdmin, (_req, res) => {
    const logs = (readDb().listingLogs || []).sort(
      (a, b) => new Date(b.listedAt) - new Date(a.listedAt)
    );
    res.json(logs);
  });
}
