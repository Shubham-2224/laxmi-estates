import "dotenv/config";
import express from "express";
import cors from "cors";
import multer from "multer";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import { readDb, writeDb, updateDb } from "./db.js";
import { requireAdmin } from "./middleware/auth.js";
import { defaultData } from "./seed.js";
import { registerUserRoutes, stripSellerInfo } from "./routes/users.js";
import { registerPaymentRoutes } from "./routes/payments.js";
import { registerListingRoutes } from "./routes/listings.js";
import { requireUser } from "./middleware/userAuth.js";
import { ensurePropertyImages, preparePropertiesForApi } from "./propertyUtils.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const UPLOADS_DIR = path.join(__dirname, "uploads");
const PORT = process.env.PORT || 3001;

fs.mkdirSync(UPLOADS_DIR, { recursive: true });

const storage = multer.diskStorage({
  destination: UPLOADS_DIR,
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `${Date.now()}-${Math.random().toString(36).slice(2)}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const allowed = [".jpg", ".jpeg", ".png"];
    if (allowed.includes(ext) && ["image/jpeg", "image/png"].includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Only JPG and PNG files are allowed."));
    }
  },
});

const app = express();
const DIST_DIR = path.join(__dirname, "..", "dist");

app.use(cors());
app.use(express.json({ limit: "10mb" }));
app.use("/uploads", express.static(UPLOADS_DIR));

app.get("/api/health", (_req, res) => {
  res.json({
    ok: true,
    message: "Laxmi Estate API is running",
    features: { listings: true, payments: true, subscriptions: true },
  });
});

registerUserRoutes(app, { readDb, writeDb, updateDb, requireAdmin });
registerPaymentRoutes(app, { readDb, updateDb });
registerListingRoutes(app, { readDb, updateDb });

app.post("/api/listings/upload", requireUser, upload.single("image"), (req, res) => {
  if (!req.file) return res.status(400).json({ error: "No image file provided." });
  res.json({ url: `/uploads/${req.file.filename}` });
});

app.post("/api/listings/upload/multiple", requireUser, upload.array("images", 20), (req, res) => {
  if (!req.files?.length) return res.status(400).json({ error: "No image files provided." });
  res.json({ urls: req.files.map((f) => `/uploads/${f.filename}`) });
});

// ─── Properties ───────────────────────────────────────────────
app.get("/api/properties", (_req, res) => {
  res.json(preparePropertiesForApi(readDb().properties, stripSellerInfo));
});

app.get("/api/properties/:id", (req, res) => {
  const property = readDb().properties.find((p) => p.id === Number(req.params.id));
  if (!property) return res.status(404).json({ error: "Property not found" });
  res.json(stripSellerInfo(ensurePropertyImages(property)));
});

app.post("/api/properties", requireAdmin, (req, res) => {
  const db = readDb();
  const maxId = db.properties.reduce((max, p) => Math.max(max, p.id), 0);
  const property = { ...req.body, id: maxId + 1 };
  db.properties.push(property);
  writeDb(db);
  res.status(201).json(property);
});

app.put("/api/properties/:id", requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  let updated = null;
  updateDb((db) => {
    db.properties = db.properties.map((p) => {
      if (p.id === id) {
        updated = { ...p, ...req.body, id };
        return updated;
      }
      return p;
    });
    return db;
  });
  if (!updated) return res.status(404).json({ error: "Property not found" });
  res.json(updated);
});

app.delete("/api/properties/:id", requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  updateDb((db) => {
    db.properties = db.properties.filter((p) => p.id !== id);
    return db;
  });
  res.json({ success: true });
});

// ─── Site Settings ────────────────────────────────────────────
app.get("/api/settings", (_req, res) => {
  res.json(readDb().settings);
});

app.put("/api/settings", requireAdmin, (req, res) => {
  const db = readDb();
  db.settings = { ...db.settings, ...req.body };
  writeDb(db);
  res.json(db.settings);
});

app.put("/api/settings/:section", requireAdmin, (req, res) => {
  const { section } = req.params;
  updateDb((db) => {
    db.settings[section] = { ...db.settings[section], ...req.body };
    return db;
  });
  res.json(readDb().settings[section]);
});

// ─── Services ─────────────────────────────────────────────────
app.get("/api/services", (_req, res) => {
  const db = readDb();
  res.json({ section: db.settings.servicesSection, items: db.services });
});

app.put("/api/services/section", requireAdmin, (req, res) => {
  updateDb((db) => {
    db.settings.servicesSection = { ...db.settings.servicesSection, ...req.body };
    return db;
  });
  res.json(readDb().settings.servicesSection);
});

app.post("/api/services", requireAdmin, (req, res) => {
  const db = readDb();
  const maxId = db.services.reduce((max, s) => Math.max(max, s.id), 0);
  const service = { ...req.body, id: maxId + 1 };
  db.services.push(service);
  writeDb(db);
  res.status(201).json(service);
});

app.put("/api/services/:id", requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  let updated = null;
  updateDb((db) => {
    db.services = db.services.map((s) => {
      if (s.id === id) {
        updated = { ...s, ...req.body, id };
        return updated;
      }
      return s;
    });
    return db;
  });
  if (!updated) return res.status(404).json({ error: "Service not found" });
  res.json(updated);
});

app.delete("/api/services/:id", requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  updateDb((db) => {
    db.services = db.services.filter((s) => s.id !== id);
    return db;
  });
  res.json({ success: true });
});

// ─── Inquiries / Messages ─────────────────────────────────────
app.post("/api/inquiries", (req, res) => {
  const { name, email, phone, message, type = "contact", propertyId, propertyTitle } = req.body;

  if (!name?.trim() || !email?.trim() || !phone?.trim()) {
    return res.status(400).json({ error: "Name, email, and phone are required." });
  }

  const db = readDb();
  if (!Array.isArray(db.inquiries)) db.inquiries = [];
  const maxId = db.inquiries.reduce((max, i) => Math.max(max, i.id), 0);
  const inquiry = {
    id: maxId + 1,
    type,
    name: name.trim(),
    email: email.trim(),
    phone: phone.trim(),
    message: (message || "").trim(),
    propertyId: propertyId || null,
    propertyTitle: propertyTitle || "",
    read: false,
    createdAt: new Date().toISOString(),
  };

  db.inquiries.unshift(inquiry);
  writeDb(db);
  res.status(201).json({ success: true, id: inquiry.id });
});

app.get("/api/inquiries", requireAdmin, (_req, res) => {
  const inquiries = readDb().inquiries.sort(
    (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
  );
  res.json(inquiries);
});

app.patch("/api/inquiries/:id/read", requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  let updated = null;
  updateDb((db) => {
    db.inquiries = db.inquiries.map((i) => {
      if (i.id === id) {
        updated = { ...i, read: true };
        return updated;
      }
      return i;
    });
    return db;
  });
  if (!updated) return res.status(404).json({ error: "Message not found" });
  res.json(updated);
});

app.patch("/api/inquiries/:id/unread", requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  let updated = null;
  updateDb((db) => {
    db.inquiries = db.inquiries.map((i) => {
      if (i.id === id) {
        updated = { ...i, read: false };
        return updated;
      }
      return i;
    });
    return db;
  });
  if (!updated) return res.status(404).json({ error: "Message not found" });
  res.json(updated);
});

app.delete("/api/inquiries/:id", requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  updateDb((db) => {
    db.inquiries = db.inquiries.filter((i) => i.id !== id);
    return db;
  });
  res.json({ success: true });
});

// ─── Image Upload ─────────────────────────────────────────────
app.post("/api/upload", requireAdmin, upload.single("image"), (req, res) => {
  if (!req.file) return res.status(400).json({ error: "No image file provided." });
  res.json({ url: `/uploads/${req.file.filename}` });
});

app.post("/api/upload/multiple", requireAdmin, upload.array("images", 10), (req, res) => {
  if (!req.files?.length) return res.status(400).json({ error: "No image files provided." });
  res.json({ urls: req.files.map((f) => `/uploads/${f.filename}`) });
});

// ─── Reset ────────────────────────────────────────────────────
app.post("/api/reset", requireAdmin, (_req, res) => {
  const current = readDb();
  const sellerProperties = current.properties.filter(
    (p) => p.userListed || p.listedByUserId
  );
  const fresh = structuredClone(defaultData);
  fresh.properties = [...sellerProperties, ...fresh.properties];
  fresh.users = current.users;
  fresh.subscriptionLogs = current.subscriptionLogs;
  fresh.listingLogs = current.listingLogs;
  fresh.pendingListings = current.pendingListings;
  fresh.plans = current.plans?.length ? current.plans : fresh.plans;
  writeDb(fresh);
  res.json({ success: true });
});

// ─── API 404 (unmatched routes) ───────────────────────────────
app.use("/api", (req, res) => {
  res.status(404).json({
    error: `API route not found: ${req.method} ${req.originalUrl}. Restart the server with npm run dev.`,
  });
});

// ─── Serve frontend (production) ──────────────────────────────
if (fs.existsSync(DIST_DIR)) {
  app.use(express.static(DIST_DIR));
  app.get("*", (req, res, next) => {
    if (req.path.startsWith("/api") || req.path.startsWith("/uploads")) return next();
    res.sendFile(path.join(DIST_DIR, "index.html"));
  });
}

// ─── Error handler ────────────────────────────────────────────
app.use((err, _req, res, _next) => {
  res.status(400).json({ error: err.message || "Server error" });
});

app.listen(PORT, () => {
  console.log(`Laxmi Estate API running at http://localhost:${PORT}`);
  console.log(`Messages API: POST http://localhost:${PORT}/api/inquiries`);
});
