import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { defaultData } from "./seed.js";
import { migratePropertyImages } from "./propertyUtils.js";
import { recoverMissingSellerProperties } from "./listingRecovery.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DB_PATH = path.join(__dirname, "data", "db.json");

export function readDb() {
  if (!fs.existsSync(DB_PATH)) {
    writeDb(defaultData);
    return structuredClone(defaultData);
  }
  const data = JSON.parse(fs.readFileSync(DB_PATH, "utf-8"));
  let changed = false;
  if (!Array.isArray(data.inquiries)) {
    data.inquiries = [];
    changed = true;
  }
  if (!Array.isArray(data.users)) {
    data.users = [];
    changed = true;
  }
  if (!Array.isArray(data.plans) || data.plans.length === 0) {
    data.plans = defaultData.plans;
    changed = true;
  }
  if (!Array.isArray(data.subscriptionLogs)) {
    data.subscriptionLogs = [];
    changed = true;
  }
  if (!Array.isArray(data.pendingListings)) {
    data.pendingListings = [];
    changed = true;
  }
  if (!Array.isArray(data.listingLogs)) {
    data.listingLogs = [];
    changed = true;
  }
  if (!Array.isArray(data.services)) data.services = defaultData.services;
  if (!data.settings?.servicesSection) {
    data.settings = { ...data.settings, servicesSection: defaultData.settings.servicesSection };
    changed = true;
  }
  if (Array.isArray(data.properties)) {
    const { properties: fixedProps, changed: imagesChanged } = migratePropertyImages(
      data.properties
    );
    if (imagesChanged) {
      data.properties = fixedProps;
      changed = true;
    }
  }
  const { data: recovered, changed: recoveryChanged } = recoverMissingSellerProperties(data);
  if (recoveryChanged) {
    data.properties = recovered.properties;
    data.listingLogs = recovered.listingLogs;
    changed = true;
  }
  if (changed) writeDb(data);
  return data;
}

export function writeDb(data) {
  fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), "utf-8");
}

export function updateDb(updater) {
  const data = readDb();
  const updated = updater(data);
  writeDb(updated);
  return updated;
}
