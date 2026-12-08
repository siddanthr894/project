import { STORE_IDENTITY } from "./constants";

export interface ProductEnquiryPayload {
  productName: string;
  sku?: string;
  size?: string;
  color?: string;
  price?: number | null;
}

export function normalizeWhatsAppDigits(input?: string | null): string {
  const cleaned = (input || STORE_IDENTITY.whatsappDigits).replace(/\D/g, "");
  if (cleaned.length === 10) {
    return `91${cleaned}`;
  }
  return cleaned || STORE_IDENTITY.whatsappDigits;
}

export function buildWhatsAppUrl(message: string, phoneDigits?: string | null): string {
  const number = normalizeWhatsAppDigits(phoneDigits);
  const trimmedMessage = message.trim();
  if (!trimmedMessage) {
    return `https://wa.me/${number}`;
  }
  return `https://wa.me/${number}?text=${encodeURIComponent(trimmedMessage)}`;
}

export function buildProductEnquiryMessage(payload: ProductEnquiryPayload): string {
  const details: string[] = [];
  if (payload.sku) details.push(`SKU: ${payload.sku}`);
  if (payload.size) details.push(`Size: ${payload.size}`);
  if (payload.color) details.push(`Color: ${payload.color}`);

  const detailSuffix = details.length > 0 ? ` (${details.join(", ")})` : "";
  return `Hello Saheli Memsaab Fashion! I am interested in ${payload.productName}${detailSuffix}. Please share its price and availability.`;
}

export function buildProductWhatsAppUrl(
  payload: ProductEnquiryPayload,
  phoneDigits?: string | null
): string {
  return buildWhatsAppUrl(buildProductEnquiryMessage(payload), phoneDigits);
}

export function buildGeneralWhatsAppUrl(
  customTopic?: string,
  phoneDigits?: string | null
): string {
  const text = customTopic
    ? `Hello Saheli Memsaab Fashion! I would like to enquire about ${customTopic}.`
    : "Hello Saheli Memsaab Fashion! I would like to enquire about your women's clothing collection and store availability.";
  return buildWhatsAppUrl(text, phoneDigits);
}
