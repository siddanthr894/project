"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  Edit3,
  ExternalLink,
  Eye,
  EyeOff,
  FolderTree,
  LayoutDashboard,
  LogOut,
  MessageSquare,
  Package,
  Plus,
  Search,
  Settings,
  Star,
  Trash2,
} from "lucide-react";
import { AVAILABILITY_META } from "@/lib/constants";
import { cn, formatDateShort, formatINR } from "@/lib/format";
import { slugify } from "@/lib/validation";
import { buildGeneralWhatsAppUrl } from "@/lib/whatsapp";
import type {
  Category,
  Enquiry,
  EnquiryStatus,
  Product,
  StoreSettings,
  VerifiedTestimonial,
} from "@/types/database";
import type { AdminSessionUser } from "@/lib/auth";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { useToast } from "@/components/ui/ToastProvider";
import { ProductFormModal } from "./ProductFormModal";

type AdminTab = "overview" | "products" | "categories" | "enquiries" | "settings";

interface AdminDashboardClientProps {
  admin: AdminSessionUser;
  initialProducts: Product[];
  initialCategories: Category[];
  initialEnquiries: Enquiry[];
  initialSettings: StoreSettings;
}

export function AdminDashboardClient({
  admin,
  initialProducts,
  initialCategories,
  initialEnquiries,
  initialSettings,
}: AdminDashboardClientProps) {
  const router = useRouter();
  const { showToast } = useToast();

  const [tab, setTab] = useState<AdminTab>("overview");
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [categories, setCategories] = useState<Category[]>(initialCategories);
  const [enquiries, setEnquiries] = useState<Enquiry[]>(initialEnquiries);
  const [settings, setSettings] = useState<StoreSettings>(initialSettings);

  const [prodSearch, setProdSearch] = useState("");
  const [prodCatFilter, setProdCatFilter] = useState("all");

  const [productModalOpen, setProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  const [catName, setCatName] = useState("");
  const [catDesc, setCatDesc] = useState("");
  const [catOrder, setCatOrder] = useState("8");
  const [editingCatId, setEditingCatId] = useState<string | null>(null);

  const [confirmState, setConfirmState] = useState<{
    open: boolean;
    title: string;
    description: string;
    onConfirm: () => Promise<void>;
  } | null>(null);
  const [deleting, setDeleting] = useState(false);

  const [settingsDraft, setSettingsDraft] = useState<StoreSettings>(initialSettings);
  const [savingSettings, setSavingSettings] = useState(false);
  const [newTestimonial, setNewTestimonial] = useState({
    customer_name: "",
    location: "",
    quote: "",
  });

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      if (prodCatFilter !== "all" && p.category_id !== prodCatFilter) return false;
      if (prodSearch.trim()) {
        const q = prodSearch.toLowerCase();
        return (
          p.name.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q) ||
          (p.category?.name.toLowerCase().includes(q) ?? false)
        );
      }
      return true;
    });
  }, [prodCatFilter, prodSearch, products]);

  const handleLogout = async () => {
    await fetch("/api/admin/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  };

  const handleToggleProductField = async (
    product: Product,
    field: "is_featured" | "is_published"
  ) => {
    const payload = {
      sku: product.sku,
      name: product.name,
      slug: product.slug,
      category_id: product.category_id,
      description: product.description,
      fabric_details: product.fabric_details,
      care_notes: product.care_notes,
      price: product.price,
      compare_at_price: product.compare_at_price,
      stock_quantity: product.stock_quantity,
      availability_status: product.availability_status,
      is_featured: field === "is_featured" ? !product.is_featured : product.is_featured,
      is_published: field === "is_published" ? !product.is_published : product.is_published,
      is_sample: product.is_sample,
      images: product.images.map((img, i) => ({
        id: img.id,
        url: img.url,
        alt_text: img.alt_text,
        display_order: i,
        is_primary: img.is_primary,
      })),
      variants: product.variants.map((v) => ({
        id: v.id,
        size: v.size,
        color_name: v.color_name,
        color_hex: v.color_hex,
        stock_quantity: v.stock_quantity,
        is_available: v.is_available,
      })),
    };

    try {
      const res = await fetch(`/api/products/${product.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Update failed.");
      setProducts((prev) =>
        prev.map((item) => (item.id === product.id ? json.product : item))
      );
      showToast({ type: "success", title: "Product updated" });
    } catch (err) {
      showToast({
        type: "error",
        title: "Update failed",
        description: err instanceof Error ? err.message : "Could not update product.",
      });
    }
  };

  const requestDeleteProduct = (product: Product) => {
    setConfirmState({
      open: true,
      title: "Delete Product",
      description: `Are you sure you want to permanently remove "${product.name}" (${product.sku})? This action cannot be undone.`,
      onConfirm: async () => {
        const res = await fetch(`/api/products/${product.id}`, { method: "DELETE" });
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || "Failed to delete product.");
        setProducts((prev) => prev.filter((p) => p.id !== product.id));
        showToast({ type: "success", title: "Product deleted" });
      },
    });
  };

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!catName.trim()) return;
    try {
      const payload = {
        name: catName.trim(),
        slug: slugify(catName),
        description: catDesc.trim(),
        display_order: Number(catOrder) || 0,
        is_active: true,
      };
      const endpoint = editingCatId
        ? `/api/categories/${editingCatId}`
        : "/api/categories";
      const method = editingCatId ? "PATCH" : "POST";

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to save category.");

      if (editingCatId) {
        setCategories((prev) =>
          prev.map((c) => (c.id === editingCatId ? json.category : c))
        );
        showToast({ type: "success", title: "Category updated" });
      } else {
        setCategories((prev) => [...prev, json.category]);
        showToast({ type: "success", title: "Category added" });
      }
      setCatName("");
      setCatDesc("");
      setEditingCatId(null);
    } catch (err) {
      showToast({
        type: "error",
        title: "Category error",
        description: err instanceof Error ? err.message : "Could not save category.",
      });
    }
  };

  const requestDeleteCategory = (cat: Category) => {
    setConfirmState({
      open: true,
      title: "Delete Category",
      description: `Delete category "${cat.name}"? Categories with assigned products cannot be deleted until products are moved.`,
      onConfirm: async () => {
        const res = await fetch(`/api/categories/${cat.id}`, { method: "DELETE" });
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || "Could not delete category.");
        setCategories((prev) => prev.filter((c) => c.id !== cat.id));
        showToast({ type: "success", title: "Category deleted" });
      },
    });
  };

  const handleEnquiryStatus = async (id: string, status: EnquiryStatus) => {
    try {
      const res = await fetch(`/api/enquiries/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to update status.");
      setEnquiries((prev) => prev.map((e) => (e.id === id ? json.enquiry : e)));
      showToast({ type: "success", title: `Marked as ${status}` });
    } catch (err) {
      showToast({
        type: "error",
        title: "Update failed",
        description: err instanceof Error ? err.message : "Error updating enquiry.",
      });
    }
  };

  const requestDeleteEnquiry = (enq: Enquiry) => {
    setConfirmState({
      open: true,
      title: "Delete Enquiry",
      description: `Delete enquiry from ${enq.customer_name}?`,
      onConfirm: async () => {
        const res = await fetch(`/api/enquiries/${enq.id}`, { method: "DELETE" });
        if (!res.ok) throw new Error("Failed to delete enquiry.");
        setEnquiries((prev) => prev.filter((e) => e.id !== enq.id));
        showToast({ type: "success", title: "Enquiry deleted" });
      },
    });
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    try {
      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settingsDraft),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to update settings.");
      setSettings(json.settings);
      setSettingsDraft(json.settings);
      showToast({ type: "success", title: "Store settings saved" });
    } catch (err) {
      showToast({
        type: "error",
        title: "Settings error",
        description: err instanceof Error ? err.message : "Could not save settings.",
      });
    } finally {
      setSavingSettings(false);
    }
  };

  const handleAddTestimonial = () => {
    if (
      !newTestimonial.customer_name.trim() ||
      !newTestimonial.location.trim() ||
      !newTestimonial.quote.trim()
    ) {
      showToast({
        type: "error",
        title: "Incomplete testimonial",
        description: "Provide customer name, location, and verified quote.",
      });
      return;
    }
    const item: VerifiedTestimonial = {
      id: `test-${Date.now()}`,
      customer_name: newTestimonial.customer_name.trim(),
      location: newTestimonial.location.trim(),
      quote: newTestimonial.quote.trim(),
    };
    setSettingsDraft((prev) => ({
      ...prev,
      testimonials: [...(prev.testimonials || []), item],
    }));
    setNewTestimonial({ customer_name: "", location: "", quote: "" });
  };

  const stats = [
    { label: "Total Products", value: products.length },
    { label: "Published Live", value: products.filter((p) => p.is_published).length },
    { label: "Featured Items", value: products.filter((p) => p.is_featured).length },
    { label: "Active Categories", value: categories.filter((c) => c.is_active).length },
    { label: "New Enquiries", value: enquiries.filter((e) => e.status === "new").length },
  ];

  return (
    <div className="min-h-screen bg-cream">
      {/* Black & Yellow Branded Admin Header */}
      <header className="border-b-2 border-ebony bg-ebony text-cream">
        <div className="boutique-container flex flex-wrap items-center justify-between gap-4 py-4">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="font-script text-2xl font-bold text-mustard-bright">
                Saheli Memsaab
              </span>
              <h1 className="font-heading text-lg font-bold tracking-wide text-white">
                {settings.store_name} Admin
              </h1>
              <span
                className={cn(
                  "rounded-full px-2.5 py-0.5 text-[11px] font-semibold",
                  admin.mode === "supabase"
                    ? "bg-emerald-500/20 text-emerald-200 border border-emerald-400/40"
                    : "bg-mustard text-ebony"
                )}
              >
                {admin.mode === "supabase"
                  ? "Supabase Connected"
                  : "Local Dev JSON Mode"}
              </span>
            </div>
            <p className="text-xs text-cream/70">Signed in as {admin.email}</p>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-full border border-mustard-bright/50 px-4 py-2 text-xs font-semibold text-mustard-bright transition hover:bg-mustard hover:text-ebony"
            >
              <span>View Storefront</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-full bg-mustard px-4 py-2 text-xs font-bold text-ebony transition hover:bg-mustard-bright"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Log Out</span>
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="border-t border-white/15 bg-ebony-soft">
          <div className="boutique-container flex gap-1 overflow-x-auto pb-0">
            {[
              { id: "overview", label: "Overview", icon: LayoutDashboard },
              { id: "products", label: "Products", icon: Package },
              { id: "categories", label: "Categories", icon: FolderTree },
              { id: "enquiries", label: "Enquiries", icon: MessageSquare },
              { id: "settings", label: "Store & Promo", icon: Settings },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id as AdminTab)}
                className={cn(
                  "inline-flex shrink-0 items-center gap-2 border-b-2 px-4 py-3 text-sm font-semibold transition",
                  tab === item.id
                    ? "border-mustard-bright text-mustard-bright"
                    : "border-transparent text-cream/75 hover:text-white"
                )}
              >
                <item.icon className="h-4 w-4" />
                <span>{item.label}</span>
              </button>
            ))}
          </div>
        </div>
      </header>

      <div className="boutique-container py-8">
        {admin.mode === "local-dev" && (
          <div className="mb-6 rounded-2xl border border-mustard-rich bg-mustard-soft/55 px-4 py-3 text-xs leading-relaxed text-ebony sm:text-sm">
            <strong>Local Development Mode:</strong> Changes save to{" "}
            <code className="rounded bg-white/80 px-1 py-0.5 font-semibold">
              data/local-dev-store.json
            </code>
            . Configure Supabase credentials in{" "}
            <code className="rounded bg-white/80 px-1 py-0.5 font-semibold">
              .env.local
            </code>{" "}
            for production PostgreSQL &amp; Storage persistence.
          </div>
        )}

        {tab === "overview" && (
          <div className="space-y-8">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
              {stats.map((s) => (
                <div
                  key={s.label}
                  className="rounded-2xl border border-cream-border bg-white p-5 shadow-boutique"
                >
                  <p className="text-xs font-bold uppercase tracking-wider text-ebony-muted">
                    {s.label}
                  </p>
                  <p className="mt-2 font-heading text-3xl font-extrabold text-ebony">
                    {s.value}
                  </p>
                </div>
              ))}
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              <div className="rounded-2xl border border-cream-border bg-white p-6 shadow-boutique">
                <h2 className="font-heading text-2xl font-bold text-ebony">
                  Quick Actions
                </h2>
                <div className="mt-4 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingProduct(null);
                      setProductModalOpen(true);
                    }}
                    className="btn-primary"
                  >
                    <Plus className="h-4 w-4" />
                    <span>Add New Product</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setTab("products")}
                    className="btn-secondary"
                  >
                    Manage Inventory
                  </button>
                  <button
                    type="button"
                    onClick={() => setTab("settings")}
                    className="btn-secondary"
                  >
                    Edit Promo &amp; Contact
                  </button>
                </div>
              </div>

              <div className="rounded-2xl border-2 border-ebony bg-mustard p-6 shadow-boutique">
                <h2 className="font-heading text-2xl font-bold text-ebony">
                  Sample Data Checklist
                </h2>
                <p className="mt-2 text-sm font-medium text-ebony-charcoal">
                  You currently have{" "}
                  <strong>{products.filter((p) => p.is_sample).length}</strong> sample
                  catalogue item(s). Edit each item in the Products tab to upload real
                  store photos, set verified INR prices, and uncheck &ldquo;Mark as
                  Sample Item&rdquo;.
                </p>
              </div>
            </div>
          </div>
        )}

        {tab === "products" && (
          <div className="space-y-6">
            <div className="flex flex-col justify-between gap-4 rounded-2xl border border-cream-border bg-white p-4 shadow-boutique sm:flex-row sm:items-center">
              <div className="flex flex-1 flex-wrap items-center gap-3">
                <div className="relative min-w-[220px] flex-1">
                  <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ebony-muted" />
                  <input
                    type="search"
                    value={prodSearch}
                    onChange={(e) => setProdSearch(e.target.value)}
                    placeholder="Search inventory by name or SKU..."
                    className="input-field pl-10"
                  />
                </div>
                <select
                  value={prodCatFilter}
                  onChange={(e) => setProdCatFilter(e.target.value)}
                  className="input-field w-auto"
                >
                  <option value="all">All Categories</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="button"
                onClick={() => {
                  setEditingProduct(null);
                  setProductModalOpen(true);
                }}
                className="btn-primary shrink-0"
              >
                <Plus className="h-4 w-4" />
                <span>Add Product</span>
              </button>
            </div>

            {filteredProducts.length === 0 ? (
              <div className="rounded-2xl border border-cream-border bg-white p-10 text-center text-sm text-ebony-charcoal">
                No products match your search or category filter.
              </div>
            ) : (
              <div className="overflow-hidden rounded-2xl border border-cream-border bg-white shadow-boutique">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-cream-border bg-cream-warm text-xs font-bold uppercase tracking-wider text-ebony">
                      <tr>
                        <th className="px-4 py-3">Product</th>
                        <th className="px-4 py-3">Category</th>
                        <th className="px-4 py-3">Price</th>
                        <th className="px-4 py-3">Availability</th>
                        <th className="px-4 py-3">Flags</th>
                        <th className="px-4 py-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-cream-border">
                      {filteredProducts.map((p) => {
                        const primaryImg =
                          p.images?.find((i) => i.is_primary) || p.images?.[0];
                        const avail = AVAILABILITY_META[p.availability_status];
                        return (
                          <tr key={p.id} className="hover:bg-cream/60">
                            <td className="px-4 py-3">
                              <div className="flex items-center gap-3">
                                <div className="relative h-12 w-10 shrink-0 overflow-hidden rounded-lg border border-cream-border bg-cream">
                                  <Image
                                    src={
                                      primaryImg?.url ||
                                      "/images/samples/category-kurtis.svg"
                                    }
                                    alt={p.name}
                                    fill
                                    sizes="40px"
                                    className="object-cover"
                                  />
                                </div>
                                <div>
                                  <p className="font-semibold text-ebony">{p.name}</p>
                                  <p className="text-xs text-ebony-muted">
                                    SKU: {p.sku}
                                    {p.is_sample ? " · Sample" : ""}
                                  </p>
                                </div>
                              </div>
                            </td>
                            <td className="px-4 py-3 text-ebony-charcoal">
                              {p.category?.name || "—"}
                            </td>
                            <td className="px-4 py-3 font-semibold text-ebony">
                              {formatINR(p.price) || (
                                <span className="text-xs font-normal text-ebony-muted">
                                  On Enquiry
                                </span>
                              )}
                            </td>
                            <td className="px-4 py-3">
                              <span
                                className={cn(
                                  "inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-semibold",
                                  avail.badgeClass
                                )}
                              >
                                {avail.label}
                              </span>
                            </td>
                            <td className="px-4 py-3">
                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleToggleProductField(p, "is_featured")
                                  }
                                  title="Toggle Featured"
                                  className={cn(
                                    "rounded-lg border p-1.5 transition",
                                    p.is_featured
                                      ? "border-ebony bg-mustard text-ebony"
                                      : "border-cream-border text-ebony-muted hover:text-ebony"
                                  )}
                                >
                                  <Star className="h-3.5 w-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleToggleProductField(p, "is_published")
                                  }
                                  title="Toggle Published"
                                  className={cn(
                                    "rounded-lg border p-1.5 transition",
                                    p.is_published
                                      ? "border-emerald-300 bg-emerald-50 text-emerald-800"
                                      : "border-neutral-300 bg-neutral-100 text-neutral-500"
                                  )}
                                >
                                  {p.is_published ? (
                                    <Eye className="h-3.5 w-3.5" />
                                  ) : (
                                    <EyeOff className="h-3.5 w-3.5" />
                                  )}
                                </button>
                              </div>
                            </td>
                            <td className="px-4 py-3 text-right">
                              <div className="inline-flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setEditingProduct(p);
                                    setProductModalOpen(true);
                                  }}
                                  aria-label={`Edit ${p.name}`}
                                  className="rounded-lg border border-cream-border p-1.5 text-ebony hover:bg-mustard"
                                >
                                  <Edit3 className="h-4 w-4" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => requestDeleteProduct(p)}
                                  aria-label={`Delete ${p.name}`}
                                  className="rounded-lg border border-cream-border p-1.5 text-red-700 hover:bg-red-50"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}

        {tab === "categories" && (
          <div className="grid gap-8 lg:grid-cols-12">
            <form
              onSubmit={handleSaveCategory}
              className="space-y-4 rounded-2xl border border-cream-border bg-white p-6 shadow-boutique lg:col-span-4 lg:self-start"
            >
              <h2 className="font-heading text-2xl font-bold text-ebony">
                {editingCatId ? "Edit Category" : "Add Category"}
              </h2>
              <div>
                <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-ebony-charcoal">
                  Category Name *
                </label>
                <input
                  type="text"
                  required
                  value={catName}
                  onChange={(e) => setCatName(e.target.value)}
                  placeholder="e.g. Festive Kurtis"
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-ebony-charcoal">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={catDesc}
                  onChange={(e) => setCatDesc(e.target.value)}
                  placeholder="Short description for shoppers..."
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-ebony-charcoal">
                  Display Order
                </label>
                <input
                  type="number"
                  min={0}
                  value={catOrder}
                  onChange={(e) => setCatOrder(e.target.value)}
                  className="input-field"
                />
              </div>
              <div className="flex gap-2">
                <button type="submit" className="btn-primary flex-1">
                  {editingCatId ? "Update Category" : "Create Category"}
                </button>
                {editingCatId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingCatId(null);
                      setCatName("");
                      setCatDesc("");
                    }}
                    className="btn-secondary"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>

            <div className="space-y-3 lg:col-span-8">
              {categories.map((cat) => (
                <div
                  key={cat.id}
                  className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-cream-border bg-white p-4 shadow-boutique"
                >
                  <div className="min-w-0 flex-1">
                    <p className="font-heading text-lg font-bold text-ebony">
                      {cat.name}{" "}
                      <span className="font-sans text-xs font-normal text-ebony-muted">
                        /{cat.slug} &middot; Order #{cat.display_order}
                      </span>
                    </p>
                    <p className="mt-1 text-xs text-ebony-charcoal">{cat.description}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingCatId(cat.id);
                        setCatName(cat.name);
                        setCatDesc(cat.description);
                        setCatOrder(String(cat.display_order));
                      }}
                      className="rounded-lg border border-cream-border p-2 text-ebony hover:bg-mustard"
                    >
                      <Edit3 className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => requestDeleteCategory(cat)}
                      className="rounded-lg border border-cream-border p-2 text-red-700 hover:bg-red-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === "enquiries" && (
          <div className="space-y-4">
            {enquiries.length === 0 ? (
              <div className="rounded-2xl border border-cream-border bg-white p-10 text-center">
                <p className="font-heading text-2xl font-bold text-ebony">
                  No Enquiries Yet
                </p>
                <p className="mt-2 text-sm text-ebony-charcoal">
                  Customer enquiries submitted through the Contact page will appear
                  here.
                </p>
              </div>
            ) : (
              enquiries.map((enq) => (
                <div
                  key={enq.id}
                  className="rounded-2xl border border-cream-border bg-white p-5 shadow-boutique"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-heading text-xl font-bold text-ebony">
                          {enq.customer_name}
                        </h3>
                        <span
                          className={cn(
                            "rounded-full border px-2.5 py-0.5 text-[11px] font-bold uppercase",
                            enq.status === "new"
                              ? "border-ebony bg-mustard text-ebony"
                              : enq.status === "contacted"
                                ? "border-amber-300 bg-amber-50 text-amber-900"
                                : "border-emerald-300 bg-emerald-50 text-emerald-900"
                          )}
                        >
                          {enq.status}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-ebony-muted">
                        Phone: {enq.phone}
                        {enq.email ? ` · ${enq.email}` : ""} · Received{" "}
                        {formatDateShort(enq.created_at)}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <a
                        href={buildGeneralWhatsAppUrl(
                          `your enquiry at Saheli Memsaab Fashion`,
                          enq.phone
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded-full bg-ebony px-3.5 py-1.5 text-xs font-semibold text-mustard-bright hover:bg-ebony-soft"
                      >
                        Reply on WhatsApp
                      </a>
                      <select
                        value={enq.status}
                        onChange={(e) =>
                          handleEnquiryStatus(enq.id, e.target.value as EnquiryStatus)
                        }
                        className="input-field w-auto py-1.5 text-xs"
                      >
                        <option value="new">New</option>
                        <option value="contacted">Contacted</option>
                        <option value="closed">Closed</option>
                      </select>
                      <button
                        type="button"
                        onClick={() => requestDeleteEnquiry(enq)}
                        className="rounded-lg border border-cream-border p-1.5 text-red-700 hover:bg-red-50"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  <p className="mt-3 rounded-xl bg-cream p-3.5 text-sm leading-relaxed text-ebony">
                    {enq.message}
                  </p>
                </div>
              ))
            )}
          </div>
        )}

        {tab === "settings" && (
          <form onSubmit={handleSaveSettings} className="space-y-6">
            <div className="grid gap-6 lg:grid-cols-2">
              <div className="space-y-4 rounded-2xl border border-cream-border bg-white p-6 shadow-boutique">
                <h2 className="font-heading text-2xl font-bold text-ebony">
                  Store Contact &amp; Identity
                </h2>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-bold uppercase text-ebony-charcoal">
                      Store Name
                    </label>
                    <input
                      type="text"
                      value={settingsDraft.store_name}
                      onChange={(e) =>
                        setSettingsDraft({ ...settingsDraft, store_name: e.target.value })
                      }
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold uppercase text-ebony-charcoal">
                      Brand Tagline
                    </label>
                    <input
                      type="text"
                      value={settingsDraft.alternate_name}
                      onChange={(e) =>
                        setSettingsDraft({
                          ...settingsDraft,
                          alternate_name: e.target.value,
                        })
                      }
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold uppercase text-ebony-charcoal">
                      Phone Display
                    </label>
                    <input
                      type="text"
                      value={settingsDraft.phone_display}
                      onChange={(e) =>
                        setSettingsDraft({
                          ...settingsDraft,
                          phone_display: e.target.value,
                        })
                      }
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold uppercase text-ebony-charcoal">
                      WhatsApp Digits
                    </label>
                    <input
                      type="text"
                      value={settingsDraft.whatsapp_number}
                      onChange={(e) =>
                        setSettingsDraft({
                          ...settingsDraft,
                          whatsapp_number: e.target.value,
                        })
                      }
                      className="input-field"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold uppercase text-ebony-charcoal">
                    Street / Market Address
                  </label>
                  <input
                    type="text"
                    value={settingsDraft.address_line}
                    onChange={(e) =>
                      setSettingsDraft({
                        ...settingsDraft,
                        address_line: e.target.value,
                      })
                    }
                    className="input-field"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold uppercase text-ebony-charcoal">
                    Confirmed Business Hours (leave blank if unconfirmed)
                  </label>
                  <input
                    type="text"
                    value={settingsDraft.business_hours || ""}
                    onChange={(e) =>
                      setSettingsDraft({
                        ...settingsDraft,
                        business_hours: e.target.value || null,
                      })
                    }
                    placeholder="e.g. Mon–Sun, 11:00 AM – 9:00 PM"
                    className="input-field"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold uppercase text-ebony-charcoal">
                    Google Maps URL
                  </label>
                  <input
                    type="url"
                    value={settingsDraft.map_url}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, map_url: e.target.value })
                    }
                    className="input-field"
                  />
                </div>
              </div>

              <div className="space-y-4 rounded-2xl border border-cream-border bg-white p-6 shadow-boutique">
                <h2 className="font-heading text-2xl font-bold text-ebony">
                  Homepage &amp; Promotional Content
                </h2>
                <div>
                  <label className="mb-1 block text-xs font-bold uppercase text-ebony-charcoal">
                    Hero Headline
                  </label>
                  <input
                    type="text"
                    value={settingsDraft.hero_headline}
                    onChange={(e) =>
                      setSettingsDraft({
                        ...settingsDraft,
                        hero_headline: e.target.value,
                      })
                    }
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold uppercase text-ebony-charcoal">
                    Hero Subheadline
                  </label>
                  <textarea
                    rows={3}
                    value={settingsDraft.hero_subheadline}
                    onChange={(e) =>
                      setSettingsDraft({
                        ...settingsDraft,
                        hero_subheadline: e.target.value,
                      })
                    }
                    className="input-field"
                  />
                </div>

                <label className="flex items-center gap-2 text-sm font-semibold text-ebony">
                  <input
                    type="checkbox"
                    checked={settingsDraft.promo_banner_enabled}
                    onChange={(e) =>
                      setSettingsDraft({
                        ...settingsDraft,
                        promo_banner_enabled: e.target.checked,
                      })
                    }
                    className="h-4 w-4 accent-ebony"
                  />
                  <span>Show Promotional Banner on Homepage</span>
                </label>

                <div>
                  <label className="mb-1 block text-xs font-bold uppercase text-ebony-charcoal">
                    Promo Banner Title
                  </label>
                  <input
                    type="text"
                    value={settingsDraft.promo_banner_title}
                    onChange={(e) =>
                      setSettingsDraft({
                        ...settingsDraft,
                        promo_banner_title: e.target.value,
                      })
                    }
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold uppercase text-ebony-charcoal">
                    Promo Banner Text
                  </label>
                  <textarea
                    rows={2}
                    value={settingsDraft.promo_banner_text}
                    onChange={(e) =>
                      setSettingsDraft({
                        ...settingsDraft,
                        promo_banner_text: e.target.value,
                      })
                    }
                    className="input-field"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold uppercase text-ebony-charcoal">
                    About Store Story
                  </label>
                  <textarea
                    rows={3}
                    value={settingsDraft.about_story}
                    onChange={(e) =>
                      setSettingsDraft({
                        ...settingsDraft,
                        about_story: e.target.value,
                      })
                    }
                    className="input-field"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-4 rounded-2xl border border-cream-border bg-white p-6 shadow-boutique">
              <div>
                <h2 className="font-heading text-2xl font-bold text-ebony">
                  Verified Customer Testimonials (Optional)
                </h2>
                <p className="text-xs text-ebony-charcoal">
                  Only add genuine customer feedback. Leave empty to hide the
                  testimonials section on the storefront.
                </p>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <input
                  type="text"
                  value={newTestimonial.customer_name}
                  onChange={(e) =>
                    setNewTestimonial({
                      ...newTestimonial,
                      customer_name: e.target.value,
                    })
                  }
                  placeholder="Customer Name"
                  className="input-field"
                />
                <input
                  type="text"
                  value={newTestimonial.location}
                  onChange={(e) =>
                    setNewTestimonial({ ...newTestimonial, location: e.target.value })
                  }
                  placeholder="Area (e.g. Sipri Bazar, Jhansi)"
                  className="input-field"
                />
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newTestimonial.quote}
                    onChange={(e) =>
                      setNewTestimonial({ ...newTestimonial, quote: e.target.value })
                    }
                    placeholder="Verified customer quote"
                    className="input-field"
                  />
                  <button
                    type="button"
                    onClick={handleAddTestimonial}
                    className="btn-secondary shrink-0 px-4 py-2 text-xs"
                  >
                    Add
                  </button>
                </div>
              </div>

              {settingsDraft.testimonials.length > 0 && (
                <div className="grid gap-3 sm:grid-cols-2">
                  {settingsDraft.testimonials.map((t) => (
                    <div
                      key={t.id}
                      className="flex items-start justify-between gap-3 rounded-xl border border-cream-border bg-cream p-3 text-xs"
                    >
                      <div>
                        <p className="italic text-ebony">&ldquo;{t.quote}&rdquo;</p>
                        <p className="mt-1 font-bold text-ebony">
                          {t.customer_name} · {t.location}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setSettingsDraft((prev) => ({
                            ...prev,
                            testimonials: prev.testimonials.filter((x) => x.id !== t.id),
                          }))
                        }
                        className="text-red-700 hover:text-red-900"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="flex justify-end">
              <button type="submit" disabled={savingSettings} className="btn-primary">
                <CheckCircle2 className="h-4 w-4" />
                <span>{savingSettings ? "Saving..." : "Save Store Settings"}</span>
              </button>
            </div>
          </form>
        )}
      </div>

      {productModalOpen && (
        <ProductFormModal
          key={editingProduct?.id || "new-product"}
          open={productModalOpen}
          product={editingProduct}
          categories={categories}
          onClose={() => setProductModalOpen(false)}
          onSaved={(saved, isNew) => {
            if (isNew) {
              setProducts((prev) => [saved, ...prev]);
              showToast({ type: "success", title: "Product created" });
            } else {
              setProducts((prev) =>
                prev.map((item) => (item.id === saved.id ? saved : item))
              );
              showToast({ type: "success", title: "Product updated" });
            }
            setProductModalOpen(false);
          }}
        />
      )}

      {confirmState && (
        <ConfirmDialog
          open={confirmState.open}
          title={confirmState.title}
          description={confirmState.description}
          isLoading={deleting}
          onCancel={() => setConfirmState(null)}
          onConfirm={async () => {
            setDeleting(true);
            try {
              await confirmState.onConfirm();
              setConfirmState(null);
            } catch (err) {
              showToast({
                type: "error",
                title: "Action failed",
                description:
                  err instanceof Error ? err.message : "Could not complete action.",
              });
            } finally {
              setDeleting(false);
            }
          }}
        />
      )}
    </div>
  );
}
