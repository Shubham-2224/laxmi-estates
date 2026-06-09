import crypto from "crypto";
import Razorpay from "razorpay";
import { requireUser } from "../middleware/userAuth.js";
import { ensurePropertyImages } from "../propertyUtils.js";
import { getSellerProperties, recoverMissingSellerProperties } from "../listingRecovery.js";

export const LISTING_FEE = 199;
export const DEFAULT_LISTING_IMAGE =
  "https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=800&q=80";

function getRazorpay() {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keyId || !keySecret) {
    throw new Error("Razorpay credentials not configured.");
  }
  return new Razorpay({ key_id: keyId, key_secret: keySecret });
}

function verifySignature(orderId, paymentId, signature) {
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  const expected = crypto
    .createHmac("sha256", keySecret)
    .update(`${orderId}|${paymentId}`)
    .digest("hex");
  return expected === signature;
}

function parsePriceValue(priceStr, fallback = 0) {
  if (!priceStr) return fallback;
  const s = String(priceStr).toLowerCase().replace(/,/g, "").trim();
  const cr = s.match(/([\d.]+)\s*cr/);
  if (cr) return Math.round(parseFloat(cr[1]) * 10000000);
  const lakh = s.match(/([\d.]+)\s*lakh/);
  if (lakh) return Math.round(parseFloat(lakh[1]) * 100000);
  const digits = parseFloat(s.replace(/[^\d.]/g, ""));
  if (!digits || Number.isNaN(digits)) return fallback;
  return digits >= 100000 ? Math.round(digits) : Math.round(digits * 100000);
}

function normalizeListingPayload(body) {
  const {
    title,
    price,
    priceValue,
    location,
    area,
    bedrooms,
    bathrooms,
    type,
    category,
    description,
    amenities,
    image,
    gallery,
    builderName,
  } = body;

  if (!title?.trim() || !price?.trim() || !location?.trim() || !area?.trim()) {
    throw new Error("Title, price, location, and area are required.");
  }

  const galleryUrls = Array.isArray(gallery)
    ? gallery.filter(Boolean)
    : image?.trim()
      ? [image.trim()]
      : [];

  const mainImage = galleryUrls[0] || image?.trim() || DEFAULT_LISTING_IMAGE;
  const finalGallery = galleryUrls.length > 0 ? galleryUrls : [mainImage];

  return {
    title: title.trim(),
    price: price.trim(),
    priceValue: Number(priceValue) || parsePriceValue(price),
    location: location.trim(),
    area: area.trim(),
    bedrooms: Number(bedrooms) || 0,
    bathrooms: Number(bathrooms) || 0,
    type: type || "Residential",
    category: category || "Residential Properties",
    description: (description || "").trim() || `Property listed by owner at ${location.trim()}.`,
    amenities: Array.isArray(amenities)
      ? amenities.filter(Boolean)
      : String(amenities || "")
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean),
    image: mainImage,
    gallery: finalGallery,
    builderName: (builderName || "").trim(),
    featured: false,
    userListed: true,
  };
}

export function registerListingRoutes(app, { readDb, updateDb }) {
  app.get("/api/listings/fee", (_req, res) => {
    res.json({
      price: LISTING_FEE,
      name: "Property Listing Plan",
      description: "List your property on Laxmi Estate for buyers to discover",
    });
  });

  app.get("/api/listings/my", requireUser, (req, res) => {
    const db = readDb();
    const properties = getSellerProperties(db, req.user.id)
      .map(ensurePropertyImages)
      .sort((a, b) => new Date(b.listedAt || 0) - new Date(a.listedAt || 0));
    res.json(properties);
  });

  app.post("/api/listings/create-order", requireUser, async (req, res) => {
    try {
      const propertyData = normalizeListingPayload(req.body);
      const razorpay = getRazorpay();

      let pendingId = null;
      updateDb((db) => {
        if (!Array.isArray(db.pendingListings)) db.pendingListings = [];
        pendingId = db.pendingListings.reduce((max, p) => Math.max(max, p.id), 0) + 1;
        db.pendingListings.push({
          id: pendingId,
          userId: req.user.id,
          propertyData,
          createdAt: new Date().toISOString(),
        });
        return db;
      });

      const receipt = `list_${req.user.id}_${pendingId}_${Date.now()}`;
      const order = await razorpay.orders.create({
        amount: LISTING_FEE * 100,
        currency: "INR",
        receipt,
        notes: {
          userId: String(req.user.id),
          pendingListingId: String(pendingId),
          type: "property_listing",
        },
      });

      updateDb((db) => {
        const pending = db.pendingListings?.find((p) => p.id === pendingId);
        if (pending) pending.razorpayOrderId = order.id;
        return db;
      });

      res.json({
        orderId: order.id,
        amount: order.amount,
        currency: order.currency,
        keyId: process.env.RAZORPAY_KEY_ID,
        pendingListingId: pendingId,
        listingFee: LISTING_FEE,
        planName: "Property Listing — ₹199",
      });
    } catch (err) {
      console.error("Listing create order error:", err);
      res.status(400).json({ error: err.message || "Failed to create listing order." });
    }
  });

  app.post("/api/listings/verify", requireUser, (req, res) => {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      pendingListingId,
    } = req.body;

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature || !pendingListingId) {
      return res.status(400).json({ error: "Missing payment verification details." });
    }

    if (!verifySignature(razorpay_order_id, razorpay_payment_id, razorpay_signature)) {
      return res.status(400).json({ error: "Payment verification failed." });
    }

    const db = readDb();
    const existing = db.listingLogs?.find((l) => l.razorpayPaymentId === razorpay_payment_id);
    if (existing) {
      let property = db.properties.find((p) => p.id === existing.propertyId);
      if (!property) {
        updateDb((dbInner) => {
          const { changed } = recoverMissingSellerProperties(dbInner);
          if (changed) return dbInner;
          return dbInner;
        });
        property = readDb().properties.find((p) => p.id === existing.propertyId);
      }
      return res.json({ success: true, property, message: "Listing already published." });
    }

    let createdProperty = null;

    try {
      updateDb((dbInner) => {
        if (!Array.isArray(dbInner.pendingListings)) dbInner.pendingListings = [];
        if (!Array.isArray(dbInner.listingLogs)) dbInner.listingLogs = [];

        const pending = dbInner.pendingListings.find(
          (p) => p.id === Number(pendingListingId) && p.userId === req.user.id
        );
        if (!pending) throw new Error("Listing request not found or expired.");

        const maxId = dbInner.properties.reduce((max, p) => Math.max(max, p.id), 0);
        const user = dbInner.users.find((u) => u.id === req.user.id);

        createdProperty = ensurePropertyImages({
          ...pending.propertyData,
          id: maxId + 1,
          listedByUserId: req.user.id,
          sellerName: user?.name || "",
          sellerPhone: user?.phone || "",
          sellerEmail: user?.email || "",
          listedAt: new Date().toISOString(),
          userListed: true,
        });

        dbInner.properties.push(createdProperty);

        dbInner.listingLogs.unshift({
          id: dbInner.listingLogs.reduce((max, l) => Math.max(max, l.id), 0) + 1,
          userId: req.user.id,
          userName: user?.name || "",
          userEmail: user?.email || "",
          propertyId: createdProperty.id,
          propertyTitle: createdProperty.title,
          amount: LISTING_FEE,
          razorpayOrderId: razorpay_order_id,
          razorpayPaymentId: razorpay_payment_id,
          listedAt: createdProperty.listedAt,
          propertySnapshot: { ...pending.propertyData },
        });

        dbInner.pendingListings = dbInner.pendingListings.filter((p) => p.id !== pending.id);

        return dbInner;
      });
    } catch (err) {
      return res.status(400).json({ error: err.message });
    }

    res.json({ success: true, property: createdProperty });
  });

  app.get("/api/listings/logs", requireUser, (req, res) => {
    const db = readDb();
    const logs = (db.listingLogs || []).filter((l) => l.userId === req.user.id);
    res.json(logs);
  });
}
