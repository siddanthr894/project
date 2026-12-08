import { z } from "zod";

export function sanitizeText(value: string): string {
  return value
    .replace(/<[^>]*>/g, "")
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .trim();
}

export function slugify(value: string): string {
  return sanitizeText(value)
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

export function isSafeImageUrl(url: string): boolean {
  const trimmed = url.trim();
  if (trimmed.startsWith("/images/") || trimmed.startsWith("/uploads/")) {
    return !trimmed.includes("..");
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export const enquiryFormSchema = z.object({
  customer_name: z
    .string()
    .trim()
    .min(2, "Please enter your name (at least 2 characters).")
    .max(80, "Name cannot exceed 80 characters."),
  phone: z
    .string()
    .trim()
    .regex(
      /^[+]?[\d\s()-]{10,16}$/,
      "Please enter a valid 10-digit mobile or WhatsApp number."
    ),
  email: z
    .string()
    .trim()
    .email("Please enter a valid email address.")
    .max(120)
    .optional()
    .or(z.literal("")),
  product_id: z.string().uuid().optional().or(z.literal("")),
  product_name: z.string().trim().max(160).optional().or(z.literal("")),
  message: z
    .string()
    .trim()
    .min(10, "Please share a brief message (at least 10 characters).")
    .max(1000, "Message cannot exceed 1000 characters."),
  website: z.string().max(0, "Spam detection triggered.").optional().or(z.literal("")),
});

export type EnquiryFormValues = z.infer<typeof enquiryFormSchema>;

export const categorySchema = z.object({
  name: z.string().trim().min(2, "Category name is required.").max(60),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(70)
    .regex(/^[a-z0-9-]+$/, "Slug must contain lowercase letters, numbers, or hyphens.")
    .optional(),
  description: z.string().trim().max(400).default(""),
  image_url: z
    .string()
    .trim()
    .refine((v) => v === "" || isSafeImageUrl(v), "Must be a valid image path or URL.")
    .optional()
    .nullable(),
  display_order: z.coerce.number().int().min(0).max(999).default(0),
  is_active: z.boolean().default(true),
});

export type CategoryFormValues = z.infer<typeof categorySchema>;

export const productVariantInputSchema = z.object({
  id: z.string().optional(),
  size: z.string().trim().min(1, "Size is required.").max(30),
  color_name: z.string().trim().min(1, "Color name is required.").max(40),
  color_hex: z
    .string()
    .trim()
    .regex(/^#[0-9A-Fa-f]{6}$/, "Color hex must be #RRGGBB.")
    .default("#5E1D2D"),
  stock_quantity: z.coerce.number().int().min(0).max(100000).nullable().optional(),
  is_available: z.boolean().default(true),
});

export const productImageInputSchema = z.object({
  id: z.string().optional(),
  url: z.string().trim().refine(isSafeImageUrl, "Invalid image path or URL."),
  alt_text: z.string().trim().max(180).default(""),
  display_order: z.coerce.number().int().min(0).max(100).default(0),
  is_primary: z.boolean().default(false),
});

export const productSchema = z
  .object({
    sku: z.string().trim().min(2, "SKU is required.").max(40),
    name: z.string().trim().min(2, "Product name is required.").max(140),
    slug: z
      .string()
      .trim()
      .regex(/^[a-z0-9-]+$/, "Slug must use lowercase letters, numbers, and hyphens.")
      .optional()
      .or(z.literal("")),
    category_id: z.string().min(1, "Please select a category."),
    description: z.string().trim().min(10, "Description must be at least 10 characters.").max(2000),
    fabric_details: z.string().trim().max(300).default(""),
    care_notes: z.string().trim().max(300).default(""),
    price: z.union([z.coerce.number().min(0).max(999999), z.null()]).optional(),
    compare_at_price: z.union([z.coerce.number().min(0).max(999999), z.null()]).optional(),
    stock_quantity: z.union([z.coerce.number().int().min(0).max(100000), z.null()]).optional(),
    availability_status: z.enum([
      "in_stock",
      "limited_stock",
      "out_of_stock",
      "enquire_in_store",
    ]),
    is_featured: z.boolean().default(false),
    is_published: z.boolean().default(true),
    is_sample: z.boolean().default(false),
    images: z.array(productImageInputSchema).max(10).default([]),
    variants: z.array(productVariantInputSchema).max(50).default([]),
  })
  .refine(
    (data) => {
      if (
        data.compare_at_price != null &&
        data.price != null &&
        data.compare_at_price <= data.price
      ) {
        return false;
      }
      return true;
    },
    {
      message: "Compare-at price must be greater than selling price when both are supplied.",
      path: ["compare_at_price"],
    }
  );

export type ProductFormValues = z.infer<typeof productSchema>;

export const storeSettingsSchema = z.object({
  store_name: z.string().trim().min(2).max(80),
  alternate_name: z.string().trim().min(2).max(80),
  tagline: z.string().trim().min(2).max(160),
  whatsapp_number: z.string().trim().regex(/^\d{10,15}$/, "Use international digits only (e.g. 916388475712)."),
  phone_display: z.string().trim().min(8).max(25),
  address_line: z.string().trim().min(4).max(160),
  city: z.string().trim().min(2).max(60),
  state: z.string().trim().min(2).max(60),
  postal_code: z.string().trim().min(4).max(12),
  map_url: z.string().trim().url("Enter a valid Google Maps URL."),
  business_hours: z.string().trim().max(200).nullable().optional(),
  hero_headline: z.string().trim().min(4).max(140),
  hero_subheadline: z.string().trim().min(10).max(400),
  promo_banner_title: z.string().trim().min(2).max(120),
  promo_banner_text: z.string().trim().min(5).max(400),
  promo_banner_enabled: z.boolean(),
  about_story: z.string().trim().min(10).max(2000),
  testimonials: z
    .array(
      z.object({
        id: z.string().min(1),
        customer_name: z.string().trim().min(2).max(80),
        location: z.string().trim().min(2).max(80),
        quote: z.string().trim().min(5).max(400),
      })
    )
    .max(12)
    .default([]),
});

export type StoreSettingsFormValues = z.infer<typeof storeSettingsSchema>;

export const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid admin email."),
  password: z.string().min(6, "Password must be at least 6 characters."),
});
