export type AvailabilityStatus =
  | "in_stock"
  | "limited_stock"
  | "out_of_stock"
  | "enquire_in_store";

export type EnquiryStatus = "new" | "contacted" | "closed";
export type EnquirySource = "contact_form" | "product_page";

export interface AdminProfile {
  id: string;
  email: string;
  full_name: string;
  role: "owner" | "admin";
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  image_url: string | null;
  display_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface ProductImage {
  id: string;
  product_id: string;
  url: string;
  alt_text: string;
  display_order: number;
  is_primary: boolean;
  created_at: string;
}

export interface ProductVariant {
  id: string;
  product_id: string;
  size: string;
  color_name: string;
  color_hex: string;
  stock_quantity: number | null;
  is_available: boolean;
  created_at: string;
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  slug: string;
  category_id: string;
  category?: Category;
  description: string;
  fabric_details: string;
  care_notes: string;
  price: number | null;
  compare_at_price: number | null;
  stock_quantity: number | null;
  availability_status: AvailabilityStatus;
  is_featured: boolean;
  is_published: boolean;
  is_sample: boolean;
  images: ProductImage[];
  variants: ProductVariant[];
  created_at: string;
  updated_at: string;
}

export interface Enquiry {
  id: string;
  customer_name: string;
  phone: string;
  email: string | null;
  product_id: string | null;
  product_name: string | null;
  message: string;
  source: EnquirySource;
  status: EnquiryStatus;
  ip_hash?: string | null;
  created_at: string;
}

export interface VerifiedTestimonial {
  id: string;
  customer_name: string;
  location: string;
  quote: string;
}

export interface StoreSettings {
  id: number;
  store_name: string;
  alternate_name: string;
  tagline: string;
  whatsapp_number: string;
  phone_display: string;
  address_line: string;
  city: string;
  state: string;
  postal_code: string;
  country: string;
  map_url: string;
  business_hours: string | null;
  hero_headline: string;
  hero_subheadline: string;
  promo_banner_title: string;
  promo_banner_text: string;
  promo_banner_enabled: boolean;
  about_story: string;
  testimonials: VerifiedTestimonial[];
  updated_at: string;
}

export interface ProductFilterParams {
  search?: string;
  category?: string;
  size?: string;
  color?: string;
  minPrice?: number;
  maxPrice?: number;
  availability?: AvailabilityStatus | "all";
  sort?: "newest" | "price_asc" | "price_desc" | "name_asc";
  page?: number;
  pageSize?: number;
  includeUnpublished?: boolean;
}

export interface PaginatedProductsResult {
  products: Product[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  availableSizes: string[];
  availableColors: { name: string; hex: string }[];
  priceRange: { min: number; max: number } | null;
}
