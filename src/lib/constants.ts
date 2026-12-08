import type { AvailabilityStatus } from "@/types/database";

export const STORE_IDENTITY = {
  name: "SAHELI MEMSAAB FASHION",
  alternateName: "Suit & Dupatta",
  heritage: "SINCE 1980",
  secondaryTagline: "Style That Fits Your Budget",
  whatsappDigits: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "916388475712",
  phoneDisplay: "+91 6388475712",
  phoneHref: "tel:+916388475712",
  addressLine: "Chaman Ganj / Azad Ganj, Sipri Bazar",
  city: "Jhansi",
  state: "Uttar Pradesh",
  postalCode: "284003",
  country: "India",
  fullAddress:
    "Chaman Ganj / Azad Ganj, Sipri Bazar, Jhansi, Uttar Pradesh – 284003, India",
  mapUrl:
    "https://www.google.com/maps/search/?api=1&query=Chaman+Ganj+Azad+Ganj+Sipri+Bazar+Jhansi+Uttar+Pradesh+284003",
} as const;

export const AVAILABILITY_META: Record<
  AvailabilityStatus,
  { label: string; badgeClass: string; dotClass: string }
> = {
  in_stock: {
    label: "Available in Store",
    badgeClass: "bg-emerald-50 text-emerald-900 border-emerald-300",
    dotClass: "bg-emerald-600",
  },
  limited_stock: {
    label: "Limited Pieces",
    badgeClass: "bg-mustard-soft/60 text-ebony border-mustard-rich",
    dotClass: "bg-mustard-rich",
  },
  out_of_stock: {
    label: "Currently Unavailable",
    badgeClass: "bg-neutral-100 text-neutral-700 border-neutral-300",
    dotClass: "bg-neutral-500",
  },
  enquire_in_store: {
    label: "Enquire for Availability",
    badgeClass: "bg-cream-warm text-ebony border-cream-border",
    dotClass: "bg-ebony",
  },
};

export const ALLOWED_IMAGE_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
] as const;

export const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024;

export const STANDARD_SIZES = [
  "XS",
  "S",
  "M",
  "L",
  "XL",
  "XXL",
  "3XL",
  "Free Size",
  "Unstitched",
];
