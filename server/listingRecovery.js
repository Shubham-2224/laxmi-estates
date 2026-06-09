import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { ensurePropertyImages } from "./propertyUtils.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const UPLOADS_DIR = path.join(__dirname, "uploads");

function uploadsNearTime(listedAt) {
  if (!listedAt || !fs.existsSync(UPLOADS_DIR)) return [];
  const target = new Date(listedAt).getTime();
  return fs
    .readdirSync(UPLOADS_DIR)
    .filter((f) => /\.(jpg|jpeg|png)$/i.test(f))
    .map((f) => {
      const ts = Number(f.split("-")[0]);
      return { file: f, ts, diff: Math.abs(ts - target) };
    })
    .filter(({ ts }) => Number.isFinite(ts))
    .sort((a, b) => a.diff - b.diff)
    .filter(({ diff }) => diff < 30 * 60 * 1000)
    .slice(0, 8)
    .map(({ file }) => `/uploads/${file}`);
}

function buildPropertyFromLog(log, users) {
  const user = users.find((u) => u.id === log.userId);
  const uploads = uploadsNearTime(log.listedAt);
  const image = log.propertySnapshot?.image || uploads[0] || "";
  const gallery =
    log.propertySnapshot?.gallery?.length > 0
      ? log.propertySnapshot.gallery
      : uploads.length > 0
        ? uploads
        : image
          ? [image]
          : [];

  const snap = log.propertySnapshot || {};

  return ensurePropertyImages({
    id: log.propertyId,
    title: snap.title || log.propertyTitle || "Listed Property",
    price: snap.price || log.propertyPrice || "Contact for price",
    priceValue: snap.priceValue ?? log.propertyPriceValue ?? 0,
    location: snap.location || log.propertyLocation || "Sambhaji Nagar",
    area: snap.area || log.propertyArea || "N/A",
    bedrooms: snap.bedrooms ?? log.propertyBedrooms ?? 0,
    bathrooms: snap.bathrooms ?? log.propertyBathrooms ?? 0,
    type: snap.type || log.propertyType || "Residential",
    category: snap.category || log.propertyCategory || "Residential Properties",
    description:
      snap.description ||
      log.propertyDescription ||
      `Property listed by ${log.userName || user?.name || "seller"}.`,
    amenities: snap.amenities || log.propertyAmenities || [],
    image,
    gallery,
    builderName: snap.builderName || log.propertyBuilderName || "",
    featured: false,
    userListed: true,
    listedByUserId: log.userId,
    sellerName: user?.name || log.userName || "",
    sellerPhone: user?.phone || "",
    sellerEmail: user?.email || log.userEmail || "",
    listedAt: log.listedAt,
  });
}

export function recoverMissingSellerProperties(data) {
  if (!Array.isArray(data.listingLogs) || !Array.isArray(data.properties)) {
    return { data, changed: false };
  }

  let changed = false;
  const users = data.users || [];

  for (const log of data.listingLogs) {
    if (!log.propertyId) continue;
    const exists = data.properties.some((p) => p.id === log.propertyId);
    if (exists) continue;

    const restored = buildPropertyFromLog(log, users);
    data.properties.push(restored);
    changed = true;

    if (!log.propertySnapshot) {
      log.propertySnapshot = {
        title: restored.title,
        price: restored.price,
        priceValue: restored.priceValue,
        location: restored.location,
        area: restored.area,
        bedrooms: restored.bedrooms,
        bathrooms: restored.bathrooms,
        type: restored.type,
        category: restored.category,
        description: restored.description,
        amenities: restored.amenities,
        image: restored.image,
        gallery: restored.gallery,
        builderName: restored.builderName,
      };
    }
  }

  return { data, changed };
}

export function getSellerProperties(data, userId) {
  const fromProperties = (data.properties || []).filter(
    (p) => p.listedByUserId === userId || (p.userListed && p.listedByUserId === userId)
  );

  const loggedIds = new Set(
    (data.listingLogs || []).filter((l) => l.userId === userId).map((l) => l.propertyId)
  );

  const fromLogs = (data.properties || []).filter(
    (p) => loggedIds.has(p.id) && !fromProperties.some((x) => x.id === p.id)
  );

  return [...fromProperties, ...fromLogs];
}
