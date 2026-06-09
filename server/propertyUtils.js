import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const UPLOADS_DIR = path.join(__dirname, "uploads");

export const DEFAULT_PROPERTY_IMAGE =
  "https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=800&q=80&auto=format&fit=crop";

const FALLBACK_IMAGES = [
  "1600585154340-be6161a56a0c",
  "1600607687939-ce8a6c25118c",
  "1613490493576-7fde63acd811",
  "1600596542815-ffad4c1539a9",
  "1605276374104-dee2a0ed3cd7",
  "1600585154526-b3d4f7cb9326",
  "1600047509807-ba139f581294",
  "1600210492486-724fe5c67fb0",
  "1600566753190-17f0baa2a6a3",
  "1512917774080-9991f1c4c750",
  "1605146761519-7701aafaeb20",
  "1600607687644-c7171b42498f",
  "1600585152915-d208bec110a3",
  "1564013799919-ab600027ffc6",
  "1570129477492-45c003edd2be",
  "1560448204-e02f11c2d0e2",
  "1522708323590-d24dbb6b0267",
  "1502672265066-1094bf109a92",
  "1493809842364-78817add7ffb",
  "1554995207-c18c203602cb",
].map(
  (id) =>
    `https://images.unsplash.com/photo-${id}?w=800&q=80&auto=format&fit=crop`
);

function fallbackForProperty(property) {
  const id = Number(property?.id) || 0;
  return FALLBACK_IMAGES[id % FALLBACK_IMAGES.length] || DEFAULT_PROPERTY_IMAGE;
}

function galleryFallbackForProperty(property) {
  const id = Number(property?.id) || 0;
  const base = FALLBACK_IMAGES[id % FALLBACK_IMAGES.length] || DEFAULT_PROPERTY_IMAGE;
  const alt = FALLBACK_IMAGES[(id + 7) % FALLBACK_IMAGES.length] || DEFAULT_PROPERTY_IMAGE;
  return [base, alt.replace("w=800", "w=1200"), base.replace("w=800", "w=1200")];
}

function uploadFileExists(url) {
  if (!url?.startsWith("/uploads/")) return false;
  const filename = path.basename(url);
  return fs.existsSync(path.join(UPLOADS_DIR, filename));
}

function isUsableImageUrl(url) {
  if (!url || typeof url !== "string") return false;
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) return true;
  if (trimmed.startsWith("/uploads/")) return uploadFileExists(trimmed);
  return false;
}

export function ensurePropertyImages(property) {
  if (!property) return property;

  const gallery = Array.isArray(property.gallery)
    ? property.gallery.filter((u) => isUsableImageUrl(u))
    : [];

  let image = isUsableImageUrl(property.image) ? property.image.trim() : "";

  if (!image && gallery.length > 0) {
    image = gallery[0];
  }

  if (!image) {
    image = fallbackForProperty(property);
  }

  let finalGallery = gallery.length > 0 ? gallery : galleryFallbackForProperty(property);
  if (!finalGallery.includes(image)) {
    finalGallery = [image, ...finalGallery];
  }

  return {
    ...property,
    image,
    gallery: finalGallery,
  };
}

export function sortPropertiesForDisplay(properties) {
  return [...properties].sort((a, b) => {
    const aUser = Boolean(a.userListed || a.listedByUserId);
    const bUser = Boolean(b.userListed || b.listedByUserId);
    if (aUser !== bUser) return aUser ? -1 : 1;
    if (aUser && bUser) {
      return new Date(b.listedAt || 0) - new Date(a.listedAt || 0);
    }
    if (a.featured !== b.featured) return a.featured ? -1 : 1;
    return (b.id || 0) - (a.id || 0);
  });
}

export function preparePropertiesForApi(properties, stripFn) {
  return sortPropertiesForDisplay(properties.map(ensurePropertyImages)).map(stripFn);
}

export function migratePropertyImages(properties) {
  let changed = false;
  const migrated = properties.map((p) => {
    const fixed = ensurePropertyImages(p);
    if (
      fixed.image !== p.image ||
      JSON.stringify(fixed.gallery) !== JSON.stringify(p.gallery || [])
    ) {
      changed = true;
    }
    return fixed;
  });
  return { properties: migrated, changed };
}
