import { randomUUID } from "node:crypto";
import type {
  Category,
  Enquiry,
  EnquirySource,
  EnquiryStatus,
  PaginatedProductsResult,
  Product,
  ProductFilterParams,
  StoreSettings,
} from "@/types/database";
import { readLocalStore, writeLocalStore } from "./local-store";
import { SEED_STORE_SETTINGS } from "./seed-data";
import { isSupabaseConfigured, hasSupabaseServiceRole } from "./supabase/config";
import { createSupabaseServerClient, createSupabaseServiceClient } from "./supabase/server";
import {
  type CategoryFormValues,
  type ProductFormValues,
  type StoreSettingsFormValues,
  sanitizeText,
  slugify,
} from "./validation";

async function getSupabaseReader(asAdmin = false) {
  if (asAdmin && hasSupabaseServiceRole()) {
    return createSupabaseServiceClient();
  }
  return createSupabaseServerClient();
}

function attachCategoryToProducts(products: Product[], categories: Category[]): Product[] {
  const catMap = new Map(categories.map((c) => [c.id, c]));
  return products.map((p) => ({
    ...p,
    category: p.category ?? catMap.get(p.category_id),
    images: [...(p.images || [])].sort((a, b) => a.display_order - b.display_order),
    variants: [...(p.variants || [])],
  }));
}

function filterAndSortProducts(
  allProducts: Product[],
  categories: Category[],
  params: ProductFilterParams
): PaginatedProductsResult {
  const includeUnpublished = Boolean(params.includeUnpublished);
  const baseProducts = attachCategoryToProducts(allProducts, categories).filter((p) =>
    includeUnpublished ? true : p.is_published
  );

  const sizeSet = new Set<string>();
  const colorMap = new Map<string, string>();
  let minPrice = Infinity;
  let maxPrice = -Infinity;

  for (const prod of baseProducts) {
    if (prod.price != null) {
      minPrice = Math.min(minPrice, prod.price);
      maxPrice = Math.max(maxPrice, prod.price);
    }
    for (const v of prod.variants) {
      if (v.is_available) {
        sizeSet.add(v.size);
        if (!colorMap.has(v.color_name)) {
          colorMap.set(v.color_name, v.color_hex);
        }
      }
    }
  }

  let filtered = baseProducts;

  if (params.category && params.category !== "all") {
    const catQuery = params.category.toLowerCase();
    filtered = filtered.filter(
      (p) =>
        p.category_id === params.category ||
        p.category?.slug.toLowerCase() === catQuery
    );
  }

  if (params.search) {
    const q = params.search.trim().toLowerCase();
    filtered = filtered.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        (p.category?.name.toLowerCase().includes(q) ?? false)
    );
  }

  if (params.size && params.size !== "all") {
    const sizeQuery = params.size.toLowerCase();
    filtered = filtered.filter((p) =>
      p.variants.some((v) => v.is_available && v.size.toLowerCase() === sizeQuery)
    );
  }

  if (params.color && params.color !== "all") {
    const colorQuery = params.color.toLowerCase();
    filtered = filtered.filter((p) =>
      p.variants.some(
        (v) => v.is_available && v.color_name.toLowerCase() === colorQuery
      )
    );
  }

  if (params.availability && params.availability !== "all") {
    filtered = filtered.filter((p) => p.availability_status === params.availability);
  }

  if (params.minPrice != null && !Number.isNaN(params.minPrice)) {
    filtered = filtered.filter((p) => p.price != null && p.price >= params.minPrice!);
  }

  if (params.maxPrice != null && !Number.isNaN(params.maxPrice)) {
    filtered = filtered.filter((p) => p.price != null && p.price <= params.maxPrice!);
  }

  const sort = params.sort || "newest";
  filtered = [...filtered].sort((a, b) => {
    if (sort === "price_asc") {
      if (a.price == null && b.price == null) return 0;
      if (a.price == null) return 1;
      if (b.price == null) return -1;
      return a.price - b.price;
    }
    if (sort === "price_desc") {
      if (a.price == null && b.price == null) return 0;
      if (a.price == null) return 1;
      if (b.price == null) return -1;
      return b.price - a.price;
    }
    if (sort === "name_asc") {
      return a.name.localeCompare(b.name);
    }
    return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
  });

  const pageSize = Math.min(48, Math.max(1, params.pageSize || 12));
  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const page = Math.min(totalPages, Math.max(1, params.page || 1));
  const start = (page - 1) * pageSize;

  return {
    products: filtered.slice(start, start + pageSize),
    total,
    page,
    pageSize,
    totalPages,
    availableSizes: Array.from(sizeSet),
    availableColors: Array.from(colorMap.entries()).map(([name, hex]) => ({
      name,
      hex,
    })),
    priceRange:
      Number.isFinite(minPrice) && Number.isFinite(maxPrice)
        ? { min: minPrice, max: maxPrice }
        : null,
  };
}

export async function getStoreSettings(): Promise<StoreSettings> {
  if (isSupabaseConfigured()) {
    try {
      const supabase = await getSupabaseReader(false);
      const { data, error } = await supabase
        .from("store_settings")
        .select("*")
        .eq("id", 1)
        .maybeSingle();

      if (!error && data) {
        return {
          ...SEED_STORE_SETTINGS,
          ...data,
          testimonials: Array.isArray(data.testimonials) ? data.testimonials : [],
        };
      }
    } catch {
      // Fallback to defaults if not seeded yet
    }
    return SEED_STORE_SETTINGS;
  }

  const store = await readLocalStore();
  return store.store_settings;
}

export async function updateStoreSettings(
  input: StoreSettingsFormValues
): Promise<StoreSettings> {
  const sanitized = {
    store_name: sanitizeText(input.store_name),
    alternate_name: sanitizeText(input.alternate_name),
    tagline: sanitizeText(input.tagline),
    whatsapp_number: input.whatsapp_number.replace(/\D/g, ""),
    phone_display: sanitizeText(input.phone_display),
    address_line: sanitizeText(input.address_line),
    city: sanitizeText(input.city),
    state: sanitizeText(input.state),
    postal_code: sanitizeText(input.postal_code),
    map_url: input.map_url.trim(),
    business_hours: input.business_hours ? sanitizeText(input.business_hours) : null,
    hero_headline: sanitizeText(input.hero_headline),
    hero_subheadline: sanitizeText(input.hero_subheadline),
    promo_banner_title: sanitizeText(input.promo_banner_title),
    promo_banner_text: sanitizeText(input.promo_banner_text),
    promo_banner_enabled: Boolean(input.promo_banner_enabled),
    about_story: sanitizeText(input.about_story),
    testimonials: input.testimonials.map((t) => ({
      id: sanitizeText(t.id),
      customer_name: sanitizeText(t.customer_name),
      location: sanitizeText(t.location),
      quote: sanitizeText(t.quote),
    })),
    updated_at: new Date().toISOString(),
  };

  if (isSupabaseConfigured()) {
    const supabase = await getSupabaseReader(true);
    const { data, error } = await supabase
      .from("store_settings")
      .upsert({ id: 1, country: "India", ...sanitized })
      .select("*")
      .single();

    if (error) throw new Error(error.message);
    return data as StoreSettings;
  }

  const store = await readLocalStore();
  store.store_settings = {
    ...store.store_settings,
    ...sanitized,
  };
  await writeLocalStore(store);
  return store.store_settings;
}

export async function listCategories(includeInactive = false): Promise<Category[]> {
  if (isSupabaseConfigured()) {
    const supabase = await getSupabaseReader(includeInactive);
    let query = supabase
      .from("categories")
      .select("*")
      .order("display_order", { ascending: true })
      .order("name", { ascending: true });

    if (!includeInactive) {
      query = query.eq("is_active", true);
    }

    const { data, error } = await query;
    if (error) throw new Error(error.message);
    return (data || []) as Category[];
  }

  const store = await readLocalStore();
  return store.categories
    .filter((c) => (includeInactive ? true : c.is_active))
    .sort((a, b) => a.display_order - b.display_order || a.name.localeCompare(b.name));
}

export async function createCategory(input: CategoryFormValues): Promise<Category> {
  const now = new Date().toISOString();
  const name = sanitizeText(input.name);
  const slug = input.slug ? slugify(input.slug) : slugify(name);

  if (isSupabaseConfigured()) {
    const supabase = await getSupabaseReader(true);
    const { data, error } = await supabase
      .from("categories")
      .insert({
        name,
        slug,
        description: sanitizeText(input.description || ""),
        image_url: input.image_url?.trim() || null,
        display_order: input.display_order ?? 0,
        is_active: input.is_active ?? true,
      })
      .select("*")
      .single();

    if (error) throw new Error(error.message);
    return data as Category;
  }

  const store = await readLocalStore();
  if (store.categories.some((c) => c.slug === slug)) {
    throw new Error(`A category with slug "${slug}" already exists.`);
  }

  const created: Category = {
    id: `cat-${randomUUID().slice(0, 8)}`,
    name,
    slug,
    description: sanitizeText(input.description || ""),
    image_url: input.image_url?.trim() || null,
    display_order: input.display_order ?? store.categories.length + 1,
    is_active: input.is_active ?? true,
    created_at: now,
    updated_at: now,
  };

  store.categories.push(created);
  await writeLocalStore(store);
  return created;
}

export async function updateCategory(
  id: string,
  input: CategoryFormValues
): Promise<Category> {
  const name = sanitizeText(input.name);
  const slug = input.slug ? slugify(input.slug) : slugify(name);

  if (isSupabaseConfigured()) {
    const supabase = await getSupabaseReader(true);
    const { data, error } = await supabase
      .from("categories")
      .update({
        name,
        slug,
        description: sanitizeText(input.description || ""),
        image_url: input.image_url?.trim() || null,
        display_order: input.display_order ?? 0,
        is_active: input.is_active ?? true,
      })
      .eq("id", id)
      .select("*")
      .single();

    if (error) throw new Error(error.message);
    return data as Category;
  }

  const store = await readLocalStore();
  const idx = store.categories.findIndex((c) => c.id === id);
  if (idx === -1) throw new Error("Category not found.");

  if (store.categories.some((c) => c.slug === slug && c.id !== id)) {
    throw new Error(`Another category already uses slug "${slug}".`);
  }

  const updated: Category = {
    ...store.categories[idx],
    name,
    slug,
    description: sanitizeText(input.description || ""),
    image_url: input.image_url?.trim() || null,
    display_order: input.display_order ?? store.categories[idx].display_order,
    is_active: input.is_active ?? true,
    updated_at: new Date().toISOString(),
  };

  store.categories[idx] = updated;
  await writeLocalStore(store);
  return updated;
}

export async function deleteCategory(id: string): Promise<void> {
  if (isSupabaseConfigured()) {
    const supabase = await getSupabaseReader(true);
    const { count } = await supabase
      .from("products")
      .select("id", { count: "exact", head: true })
      .eq("category_id", id);

    if (count && count > 0) {
      throw new Error(
        `Cannot delete this category while ${count} product(s) are assigned to it. Reassign those products first.`
      );
    }

    const { error } = await supabase.from("categories").delete().eq("id", id);
    if (error) throw new Error(error.message);
    return;
  }

  const store = await readLocalStore();
  const assignedCount = store.products.filter((p) => p.category_id === id).length;
  if (assignedCount > 0) {
    throw new Error(
      `Cannot delete this category while ${assignedCount} product(s) are assigned to it. Reassign those products first.`
    );
  }
  store.categories = store.categories.filter((c) => c.id !== id);
  await writeLocalStore(store);
}

async function fetchAllProductsFromSupabase(includeUnpublished: boolean): Promise<{
  products: Product[];
  categories: Category[];
}> {
  const supabase = await getSupabaseReader(includeUnpublished);
  const [catRes, prodRes] = await Promise.all([
    supabase.from("categories").select("*"),
    supabase
      .from("products")
      .select("*, images:product_images(*), variants:product_variants(*)")
      .order("created_at", { ascending: false }),
  ]);

  if (catRes.error) throw new Error(catRes.error.message);
  if (prodRes.error) throw new Error(prodRes.error.message);

  const products = ((prodRes.data || []) as Product[]).map((p) => ({
    ...p,
    price: p.price != null ? Number(p.price) : null,
    compare_at_price: p.compare_at_price != null ? Number(p.compare_at_price) : null,
  }));

  return {
    products,
    categories: (catRes.data || []) as Category[],
  };
}

export async function queryProducts(
  params: ProductFilterParams = {}
): Promise<PaginatedProductsResult> {
  if (isSupabaseConfigured()) {
    const { products, categories } = await fetchAllProductsFromSupabase(
      Boolean(params.includeUnpublished)
    );
    return filterAndSortProducts(products, categories, params);
  }

  const store = await readLocalStore();
  return filterAndSortProducts(store.products, store.categories, params);
}

export async function getFeaturedProducts(limit = 4): Promise<Product[]> {
  const res = await queryProducts({ pageSize: 48 });
  const featured = res.products.filter((p) => p.is_featured);
  return (featured.length > 0 ? featured : res.products).slice(0, limit);
}

export async function getNewArrivals(limit = 4): Promise<Product[]> {
  const res = await queryProducts({ sort: "newest", pageSize: limit });
  return res.products;
}

export async function getProductBySlug(
  slug: string,
  includeUnpublished = false
): Promise<Product | null> {
  if (isSupabaseConfigured()) {
    const supabase = await getSupabaseReader(includeUnpublished);
    let query = supabase
      .from("products")
      .select("*, category:categories(*), images:product_images(*), variants:product_variants(*)")
      .eq("slug", slug);

    if (!includeUnpublished) {
      query = query.eq("is_published", true);
    }

    const { data, error } = await query.maybeSingle();
    if (error || !data) return null;
    return {
      ...(data as Product),
      price: data.price != null ? Number(data.price) : null,
      compare_at_price:
        data.compare_at_price != null ? Number(data.compare_at_price) : null,
      images: [...((data.images || []) as Product["images"])].sort(
        (a, b) => a.display_order - b.display_order
      ),
    };
  }

  const store = await readLocalStore();
  const found = store.products.find(
    (p) => p.slug === slug && (includeUnpublished || p.is_published)
  );
  if (!found) return null;
  return attachCategoryToProducts([found], store.categories)[0];
}

export async function getProductById(id: string): Promise<Product | null> {
  if (isSupabaseConfigured()) {
    const supabase = await getSupabaseReader(true);
    const { data, error } = await supabase
      .from("products")
      .select("*, category:categories(*), images:product_images(*), variants:product_variants(*)")
      .eq("id", id)
      .maybeSingle();
    if (error || !data) return null;
    return data as Product;
  }

  const store = await readLocalStore();
  const found = store.products.find((p) => p.id === id);
  if (!found) return null;
  return attachCategoryToProducts([found], store.categories)[0];
}

export async function getRelatedProducts(
  product: Product,
  limit = 4
): Promise<Product[]> {
  const sameCategory = await queryProducts({
    category: product.category_id,
    pageSize: limit + 2,
  });
  const filtered = sameCategory.products.filter((p) => p.id !== product.id);
  if (filtered.length >= limit) {
    return filtered.slice(0, limit);
  }
  const fallback = await queryProducts({ pageSize: limit + 4 });
  const ids = new Set([product.id, ...filtered.map((p) => p.id)]);
  return [...filtered, ...fallback.products.filter((p) => !ids.has(p.id))].slice(
    0,
    limit
  );
}

export async function createProduct(input: ProductFormValues): Promise<Product> {
  const now = new Date().toISOString();
  const name = sanitizeText(input.name);
  const sku = sanitizeText(input.sku).toUpperCase();
  const baseSlug = input.slug ? slugify(input.slug) : slugify(name);

  if (isSupabaseConfigured()) {
    const supabase = await getSupabaseReader(true);
    const { data: prod, error } = await supabase
      .from("products")
      .insert({
        sku,
        name,
        slug: baseSlug,
        category_id: input.category_id,
        description: sanitizeText(input.description),
        fabric_details: sanitizeText(input.fabric_details || ""),
        care_notes: sanitizeText(input.care_notes || ""),
        price: input.price ?? null,
        compare_at_price: input.compare_at_price ?? null,
        stock_quantity: input.stock_quantity ?? null,
        availability_status: input.availability_status,
        is_featured: Boolean(input.is_featured),
        is_published: Boolean(input.is_published),
        is_sample: Boolean(input.is_sample),
      })
      .select("*")
      .single();

    if (error) throw new Error(error.message);

    if (input.images.length > 0) {
      const { error: imgError } = await supabase.from("product_images").insert(
        input.images.map((img, idx) => ({
          product_id: prod.id,
          url: img.url.trim(),
          alt_text: sanitizeText(img.alt_text || name),
          display_order: idx,
          is_primary: idx === 0 ? true : Boolean(img.is_primary),
        }))
      );
      if (imgError) throw new Error(imgError.message);
    }

    if (input.variants.length > 0) {
      const { error: varError } = await supabase.from("product_variants").insert(
        input.variants.map((v) => ({
          product_id: prod.id,
          size: sanitizeText(v.size),
          color_name: sanitizeText(v.color_name),
          color_hex: v.color_hex,
          stock_quantity: v.stock_quantity ?? null,
          is_available: Boolean(v.is_available),
        }))
      );
      if (varError) throw new Error(varError.message);
    }

    const hydrated = await getProductById(prod.id);
    if (!hydrated) throw new Error("Failed to load created product.");
    return hydrated;
  }

  const store = await readLocalStore();
  if (store.products.some((p) => p.sku.toLowerCase() === sku.toLowerCase())) {
    throw new Error(`SKU "${sku}" already exists.`);
  }
  let uniqueSlug = baseSlug;
  if (store.products.some((p) => p.slug === uniqueSlug)) {
    uniqueSlug = `${baseSlug}-${randomUUID().slice(0, 4)}`;
  }

  const productId = `prod-${randomUUID().slice(0, 8)}`;
  const created: Product = {
    id: productId,
    sku,
    name,
    slug: uniqueSlug,
    category_id: input.category_id,
    description: sanitizeText(input.description),
    fabric_details: sanitizeText(input.fabric_details || ""),
    care_notes: sanitizeText(input.care_notes || ""),
    price: input.price ?? null,
    compare_at_price: input.compare_at_price ?? null,
    stock_quantity: input.stock_quantity ?? null,
    availability_status: input.availability_status,
    is_featured: Boolean(input.is_featured),
    is_published: Boolean(input.is_published),
    is_sample: Boolean(input.is_sample),
    images: input.images.map((img, idx) => ({
      id: `img-${randomUUID().slice(0, 8)}`,
      product_id: productId,
      url: img.url.trim(),
      alt_text: sanitizeText(img.alt_text || name),
      display_order: idx,
      is_primary: idx === 0 ? true : Boolean(img.is_primary),
      created_at: now,
    })),
    variants: input.variants.map((v) => ({
      id: `var-${randomUUID().slice(0, 8)}`,
      product_id: productId,
      size: sanitizeText(v.size),
      color_name: sanitizeText(v.color_name),
      color_hex: v.color_hex,
      stock_quantity: v.stock_quantity ?? null,
      is_available: Boolean(v.is_available),
      created_at: now,
    })),
    created_at: now,
    updated_at: now,
  };

  store.products.unshift(created);
  await writeLocalStore(store);
  return attachCategoryToProducts([created], store.categories)[0];
}

export async function updateProduct(
  id: string,
  input: ProductFormValues
): Promise<Product> {
  const now = new Date().toISOString();
  const name = sanitizeText(input.name);
  const sku = sanitizeText(input.sku).toUpperCase();
  const slug = input.slug ? slugify(input.slug) : slugify(name);

  if (isSupabaseConfigured()) {
    const supabase = await getSupabaseReader(true);
    const { error } = await supabase
      .from("products")
      .update({
        sku,
        name,
        slug,
        category_id: input.category_id,
        description: sanitizeText(input.description),
        fabric_details: sanitizeText(input.fabric_details || ""),
        care_notes: sanitizeText(input.care_notes || ""),
        price: input.price ?? null,
        compare_at_price: input.compare_at_price ?? null,
        stock_quantity: input.stock_quantity ?? null,
        availability_status: input.availability_status,
        is_featured: Boolean(input.is_featured),
        is_published: Boolean(input.is_published),
        is_sample: Boolean(input.is_sample),
      })
      .eq("id", id);

    if (error) throw new Error(error.message);

    await supabase.from("product_images").delete().eq("product_id", id);
    if (input.images.length > 0) {
      const { error: imgErr } = await supabase.from("product_images").insert(
        input.images.map((img, idx) => ({
          product_id: id,
          url: img.url.trim(),
          alt_text: sanitizeText(img.alt_text || name),
          display_order: idx,
          is_primary: idx === 0 ? true : Boolean(img.is_primary),
        }))
      );
      if (imgErr) throw new Error(imgErr.message);
    }

    await supabase.from("product_variants").delete().eq("product_id", id);
    if (input.variants.length > 0) {
      const { error: varErr } = await supabase.from("product_variants").insert(
        input.variants.map((v) => ({
          product_id: id,
          size: sanitizeText(v.size),
          color_name: sanitizeText(v.color_name),
          color_hex: v.color_hex,
          stock_quantity: v.stock_quantity ?? null,
          is_available: Boolean(v.is_available),
        }))
      );
      if (varErr) throw new Error(varErr.message);
    }

    const hydrated = await getProductById(id);
    if (!hydrated) throw new Error("Updated product could not be reloaded.");
    return hydrated;
  }

  const store = await readLocalStore();
  const idx = store.products.findIndex((p) => p.id === id);
  if (idx === -1) throw new Error("Product not found.");

  if (store.products.some((p) => p.sku.toLowerCase() === sku.toLowerCase() && p.id !== id)) {
    throw new Error(`Another product already uses SKU "${sku}".`);
  }

  if (store.products.some((p) => p.slug === slug && p.id !== id)) {
    throw new Error(`Another product already uses slug "${slug}".`);
  }

  const updated: Product = {
    ...store.products[idx],
    sku,
    name,
    slug,
    category_id: input.category_id,
    description: sanitizeText(input.description),
    fabric_details: sanitizeText(input.fabric_details || ""),
    care_notes: sanitizeText(input.care_notes || ""),
    price: input.price ?? null,
    compare_at_price: input.compare_at_price ?? null,
    stock_quantity: input.stock_quantity ?? null,
    availability_status: input.availability_status,
    is_featured: Boolean(input.is_featured),
    is_published: Boolean(input.is_published),
    is_sample: Boolean(input.is_sample),
    images: input.images.map((img, i) => ({
      id: img.id || `img-${randomUUID().slice(0, 8)}`,
      product_id: id,
      url: img.url.trim(),
      alt_text: sanitizeText(img.alt_text || name),
      display_order: i,
      is_primary: i === 0 ? true : Boolean(img.is_primary),
      created_at: now,
    })),
    variants: input.variants.map((v) => ({
      id: v.id || `var-${randomUUID().slice(0, 8)}`,
      product_id: id,
      size: sanitizeText(v.size),
      color_name: sanitizeText(v.color_name),
      color_hex: v.color_hex,
      stock_quantity: v.stock_quantity ?? null,
      is_available: Boolean(v.is_available),
      created_at: now,
    })),
    updated_at: now,
  };

  store.products[idx] = updated;
  await writeLocalStore(store);
  return attachCategoryToProducts([updated], store.categories)[0];
}

export async function deleteProduct(id: string): Promise<void> {
  if (isSupabaseConfigured()) {
    const supabase = await getSupabaseReader(true);
    const { error } = await supabase.from("products").delete().eq("id", id);
    if (error) throw new Error(error.message);
    return;
  }

  const store = await readLocalStore();
  store.products = store.products.filter((p) => p.id !== id);
  await writeLocalStore(store);
}

export async function createEnquiry(payload: {
  customer_name: string;
  phone: string;
  email?: string;
  product_id?: string;
  product_name?: string;
  message: string;
  source?: EnquirySource;
  ip_hash?: string;
}): Promise<Enquiry> {
  const cleanRecord = {
    customer_name: sanitizeText(payload.customer_name),
    phone: sanitizeText(payload.phone),
    email: payload.email ? sanitizeText(payload.email) : null,
    product_id: payload.product_id || null,
    product_name: payload.product_name ? sanitizeText(payload.product_name) : null,
    message: sanitizeText(payload.message),
    source: payload.source || ("contact_form" as const),
    status: "new" as const,
    ip_hash: payload.ip_hash || null,
  };

  if (isSupabaseConfigured()) {
    const supabase = await getSupabaseReader(true);
    const { data, error } = await supabase
      .from("enquiries")
      .insert(cleanRecord)
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return data as Enquiry;
  }

  const store = await readLocalStore();
  const created: Enquiry = {
    id: `enq-${randomUUID().slice(0, 8)}`,
    ...cleanRecord,
    created_at: new Date().toISOString(),
  };
  store.enquiries.unshift(created);
  await writeLocalStore(store);
  return created;
}

export async function listEnquiries(): Promise<Enquiry[]> {
  if (isSupabaseConfigured()) {
    const supabase = await getSupabaseReader(true);
    const { data, error } = await supabase
      .from("enquiries")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) throw new Error(error.message);
    return (data || []) as Enquiry[];
  }

  const store = await readLocalStore();
  return [...store.enquiries].sort(
    (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  );
}

export async function updateEnquiryStatus(
  id: string,
  status: EnquiryStatus
): Promise<Enquiry> {
  if (isSupabaseConfigured()) {
    const supabase = await getSupabaseReader(true);
    const { data, error } = await supabase
      .from("enquiries")
      .update({ status })
      .eq("id", id)
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return data as Enquiry;
  }

  const store = await readLocalStore();
  const idx = store.enquiries.findIndex((e) => e.id === id);
  if (idx === -1) throw new Error("Enquiry not found.");
  store.enquiries[idx] = { ...store.enquiries[idx], status };
  await writeLocalStore(store);
  return store.enquiries[idx];
}

export async function deleteEnquiry(id: string): Promise<void> {
  if (isSupabaseConfigured()) {
    const supabase = await getSupabaseReader(true);
    const { error } = await supabase.from("enquiries").delete().eq("id", id);
    if (error) throw new Error(error.message);
    return;
  }

  const store = await readLocalStore();
  store.enquiries = store.enquiries.filter((e) => e.id !== id);
  await writeLocalStore(store);
}

export async function getAdminDashboardStats() {
  const [productsRes, categories, enquiries] = await Promise.all([
    queryProducts({ includeUnpublished: true, pageSize: 48 }),
    listCategories(true),
    listEnquiries(),
  ]);

  const products = productsRes.products;
  return {
    totalProducts: products.length,
    publishedProducts: products.filter((p) => p.is_published).length,
    featuredProducts: products.filter((p) => p.is_featured).length,
    sampleProducts: products.filter((p) => p.is_sample).length,
    totalCategories: categories.length,
    activeCategories: categories.filter((c) => c.is_active).length,
    totalEnquiries: enquiries.length,
    newEnquiries: enquiries.filter((e) => e.status === "new").length,
  };
}
