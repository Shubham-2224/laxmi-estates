/** Format phone for wa.me — expects Indian numbers, outputs e.g. 917219429987 */
export function formatWhatsAppNumber(phone) {
  const digits = String(phone || "").replace(/\D/g, "");
  if (!digits) return "";
  if (digits.length === 10) return `91${digits}`;
  if (digits.length === 12 && digits.startsWith("91")) return digits;
  if (digits.length === 11 && digits.startsWith("0")) return `91${digits.slice(1)}`;
  return digits;
}

export function buildWhatsAppLink(phone, message) {
  const waNumber = formatWhatsAppNumber(phone);
  if (!waNumber) return "";
  return `https://wa.me/${waNumber}?text=${encodeURIComponent(message)}`;
}

export function propertyWhatsAppMessage(propertyTitle, sellerName) {
  const greeting = sellerName ? `Hi ${sellerName},` : "Hi,";
  return `${greeting} I am interested in the property "${propertyTitle}" listed on Laxmi Estate. Please share more details.`;
}
