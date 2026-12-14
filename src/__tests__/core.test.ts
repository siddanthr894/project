import { describe, expect, it } from "vitest";
import {
  buildGeneralWhatsAppUrl,
  buildProductEnquiryMessage,
  buildProductWhatsAppUrl,
  buildShortlistWhatsAppMessage,
  buildShortlistWhatsAppUrl,
  normalizeWhatsAppDigits,
} from "@/lib/whatsapp";
import {
  enquiryFormSchema,
  isSafeImageUrl,
  productSchema,
  sanitizeText,
  slugify,
} from "@/lib/validation";
import { checkRateLimit } from "@/lib/rate-limit";
import {
  createLocalAdminSessionToken,
  verifyLocalAdminSessionToken,
} from "@/lib/auth";

describe("WhatsApp Integration Helpers", () => {
  it("normalizes 10-digit Indian phone numbers to 91 prefix", () => {
    expect(normalizeWhatsAppDigits("6388475712")).toBe("916388475712");
    expect(normalizeWhatsAppDigits("+91 63884 75712")).toBe("916388475712");
  });

  it("builds properly encoded product-specific wa.me links", () => {
    const msg = buildProductEnquiryMessage({
      productName: "Ivory Floral Kurti",
      sku: "SF-KRT-101",
      size: "M",
      color: "Warm Ivory",
    });
    expect(msg).toContain("Ivory Floral Kurti");
    expect(msg).toContain("Size: M");
    expect(msg).toContain("Color: Warm Ivory");

    const url = buildProductWhatsAppUrl({ productName: "Ivory Floral Kurti" });
    expect(url.startsWith("https://wa.me/916388475712?text=")).toBe(true);
    expect(decodeURIComponent(url.split("?text=")[1])).toContain("Ivory Floral Kurti");
  });

  it("builds general store wa.me links", () => {
    const url = buildGeneralWhatsAppUrl("Kurtis");
    expect(url).toContain("https://wa.me/916388475712?text=");
    expect(decodeURIComponent(url)).toContain("Kurtis");
  });

  it("builds shortlist wa.me links containing all shortlisted products", () => {
    const msg = buildShortlistWhatsAppMessage([
      { name: "Classic Cream Kurti", sku: "SF-KRT-101", size: "M" },
      { name: "Mustard Suit Set", sku: "SF-SUT-201", color: "Mustard" },
    ]);
    expect(msg).toContain("shortlisted these 2 item(s)");
    expect(msg).toContain("1. Classic Cream Kurti (SKU: SF-KRT-101, Size: M)");
    expect(msg).toContain("2. Mustard Suit Set (SKU: SF-SUT-201, Color: Mustard)");

    const url = buildShortlistWhatsAppUrl([
      { name: "Classic Cream Kurti", sku: "SF-KRT-101" },
    ]);
    expect(url.startsWith("https://wa.me/916388475712?text=")).toBe(true);
  });
});

describe("Input Validation and Sanitization", () => {
  it("strips HTML tags and control characters", () => {
    expect(sanitizeText("<script>alert(1)</script>Hello <b>World</b>")).toBe(
      "alert(1)Hello World"
    );
  });

  it("slugifies product and category names cleanly", () => {
    expect(slugify("Dress Materials & Suits!")).toBe("dress-materials-suits");
  });

  it("rejects unsafe javascript: or traversal image URLs", () => {
    expect(isSafeImageUrl("javascript:alert(1)")).toBe(false);
    expect(isSafeImageUrl("/images/../secret.txt")).toBe(false);
    expect(isSafeImageUrl("/images/samples/category-kurtis.svg")).toBe(true);
    expect(isSafeImageUrl("https://example.supabase.co/storage/v1/object/public/x.jpg")).toBe(true);
  });

  it("validates enquiry form and triggers honeypot protection", () => {
    const valid = enquiryFormSchema.safeParse({
      customer_name: "Ananya Verma",
      phone: "+91 9876543210",
      email: "ananya@example.com",
      message: "Looking for cotton kurtis in size M.",
      website: "",
    });
    expect(valid.success).toBe(true);

    const spam = enquiryFormSchema.safeParse({
      customer_name: "Bot",
      phone: "9876543210",
      message: "Spam message content here",
      website: "https://spam.invalid",
    });
    expect(spam.success).toBe(false);
  });

  it("enforces compare_at_price > price when both are supplied", () => {
    const invalid = productSchema.safeParse({
      sku: "SF-1",
      name: "Test Kurti",
      category_id: "cat-kurtis",
      description: "A comfortable cotton kurti for daily wear.",
      price: 899,
      compare_at_price: 799,
      availability_status: "in_stock",
    });
    expect(invalid.success).toBe(false);
  });
});

describe("Rate Limiter and Admin Session Tokens", () => {
  it("enforces rate limit threshold", () => {
    const key = `test-ip-${Date.now()}`;
    expect(checkRateLimit(key, 2, 60_000).allowed).toBe(true);
    expect(checkRateLimit(key, 2, 60_000).allowed).toBe(true);
    expect(checkRateLimit(key, 2, 60_000).allowed).toBe(false);
  });

  it("signs and verifies local admin session tokens and rejects tampered tokens", () => {
    const token = createLocalAdminSessionToken("admin@sahelifashion.local");
    const verified = verifyLocalAdminSessionToken(token);
    expect(verified?.email).toBe("admin@sahelifashion.local");

    const tampered = `${token.slice(0, -3)}xxx`;
    expect(verifyLocalAdminSessionToken(tampered)).toBeNull();
  });
});
