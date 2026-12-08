"use client";

import { useState } from "react";
import Image from "next/image";
import { Loader2, Plus, Trash2, Upload, X } from "lucide-react";
import { STANDARD_SIZES } from "@/lib/constants";
import { slugify } from "@/lib/validation";
import type { AvailabilityStatus, Category, Product } from "@/types/database";
import { useToast } from "@/components/ui/ToastProvider";

interface ProductFormModalProps {
  open: boolean;
  product: Product | null;
  categories: Category[];
  onClose: () => void;
  onSaved: (product: Product, isNew: boolean) => void;
}

interface ImageDraft {
  id?: string;
  url: string;
  alt_text: string;
  display_order: number;
  is_primary: boolean;
}

interface VariantDraft {
  id?: string;
  size: string;
  color_name: string;
  color_hex: string;
  stock_quantity: number | null;
  is_available: boolean;
}

export function ProductFormModal({
  open,
  product,
  categories,
  onClose,
  onSaved,
}: ProductFormModalProps) {
  const { showToast } = useToast();
  const isEditing = Boolean(product);

  const [sku, setSku] = useState(product?.sku || "");
  const [name, setName] = useState(product?.name || "");
  const [slug, setSlug] = useState(product?.slug || "");
  const [categoryId, setCategoryId] = useState(
    product?.category_id || categories[0]?.id || ""
  );
  const [description, setDescription] = useState(product?.description || "");
  const [fabricDetails, setFabricDetails] = useState(product?.fabric_details || "");
  const [careNotes, setCareNotes] = useState(product?.care_notes || "");
  const [price, setPrice] = useState(product?.price != null ? String(product.price) : "");
  const [comparePrice, setComparePrice] = useState(
    product?.compare_at_price != null ? String(product.compare_at_price) : ""
  );
  const [stockQty, setStockQty] = useState(
    product?.stock_quantity != null ? String(product.stock_quantity) : ""
  );
  const [availabilityStatus, setAvailabilityStatus] = useState<AvailabilityStatus>(
    product?.availability_status || "enquire_in_store"
  );
  const [isFeatured, setIsFeatured] = useState(product?.is_featured ?? false);
  const [isPublished, setIsPublished] = useState(product?.is_published ?? true);
  const [isSample, setIsSample] = useState(product?.is_sample ?? false);

  const [images, setImages] = useState<ImageDraft[]>(
    product?.images?.map((img, i) => ({
      id: img.id,
      url: img.url,
      alt_text: img.alt_text,
      display_order: i,
      is_primary: img.is_primary,
    })) || []
  );
  const [manualImageUrl, setManualImageUrl] = useState("");
  const [uploading, setUploading] = useState(false);

  const [variants, setVariants] = useState<VariantDraft[]>(
    product?.variants?.map((v) => ({
      id: v.id,
      size: v.size,
      color_name: v.color_name,
      color_hex: v.color_hex,
      stock_quantity: v.stock_quantity,
      is_available: v.is_available,
    })) || []
  );
  const [newSize, setNewSize] = useState("M");
  const [newColorName, setNewColorName] = useState("");
  const [newColorHex, setNewColorHex] = useState("#F4C928");

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

  const handleUploadFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setError(null);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || "Image upload failed.");
      }
      setImages((prev) => [
        ...prev,
        {
          url: json.url,
          alt_text: name || "Product image",
          display_order: prev.length,
          is_primary: prev.length === 0,
        },
      ]);
      showToast({ type: "success", title: "Image uploaded" });
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Upload failed.";
      setError(msg);
      showToast({ type: "error", title: "Upload error", description: msg });
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const handleAddImageUrl = () => {
    const trimmed = manualImageUrl.trim();
    if (!trimmed) return;
    setImages((prev) => [
      ...prev,
      {
        url: trimmed,
        alt_text: name || "Product image",
        display_order: prev.length,
        is_primary: prev.length === 0,
      },
    ]);
    setManualImageUrl("");
  };

  const handleAddVariant = () => {
    const cName = newColorName.trim() || "Assorted";
    if (
      variants.some(
        (v) =>
          v.size.toLowerCase() === newSize.toLowerCase() &&
          v.color_name.toLowerCase() === cName.toLowerCase()
      )
    ) {
      showToast({
        type: "info",
        title: "Variant already added",
        description: `${newSize} / ${cName} is already in the list.`,
      });
      return;
    }
    setVariants((prev) => [
      ...prev,
      {
        size: newSize,
        color_name: cName,
        color_hex: newColorHex,
        stock_quantity: null,
        is_available: true,
      },
    ]);
    setNewColorName("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);

    const payload = {
      sku: sku.trim(),
      name: name.trim(),
      slug: slug.trim() || slugify(name),
      category_id: categoryId,
      description: description.trim(),
      fabric_details: fabricDetails.trim(),
      care_notes: careNotes.trim(),
      price: price.trim() === "" ? null : Number(price),
      compare_at_price: comparePrice.trim() === "" ? null : Number(comparePrice),
      stock_quantity: stockQty.trim() === "" ? null : Number(stockQty),
      availability_status: availabilityStatus,
      is_featured: isFeatured,
      is_published: isPublished,
      is_sample: isSample,
      images: images.map((img, i) => ({
        ...img,
        display_order: i,
        is_primary: i === 0 ? true : img.is_primary,
      })),
      variants,
    };

    try {
      const endpoint = isEditing ? `/api/products/${product!.id}` : "/api/products";
      const method = isEditing ? "PATCH" : "POST";

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();

      if (!res.ok) {
        throw new Error(json.error || "Could not save product.");
      }

      onSaved(json.product, !isEditing);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save product.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ebony/60 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
    >
      <div className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-3xl border-2 border-ebony bg-cream p-6 shadow-2xl sm:p-8">
        <div className="flex items-center justify-between border-b border-cream-border pb-4">
          <h2 className="font-heading text-2xl font-bold text-ebony">
            {isEditing ? "Edit Product" : "Add New Product"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-full p-2 text-ebony hover:bg-mustard/40"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-6">
          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
              {error}
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-ebony-charcoal">
                Product Name *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (!isEditing) setSlug(slugify(e.target.value));
                }}
                placeholder="e.g. Floral Cotton Straight Kurti"
                className="input-field"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-ebony-charcoal">
                SKU *
              </label>
              <input
                type="text"
                required
                value={sku}
                onChange={(e) => setSku(e.target.value)}
                placeholder="e.g. SF-KRT-105"
                className="input-field"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-ebony-charcoal">
                Category *
              </label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="input-field"
              >
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-ebony-charcoal">
                URL Slug
              </label>
              <input
                type="text"
                value={slug}
                onChange={(e) => setSlug(slugify(e.target.value))}
                placeholder="auto-generated-from-name"
                className="input-field"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-ebony-charcoal">
              Description *
            </label>
            <textarea
              rows={3}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe fabric, silhouette, occasion, and styling details..."
              className="input-field"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-ebony-charcoal">
                Fabric Details
              </label>
              <input
                type="text"
                value={fabricDetails}
                onChange={(e) => setFabricDetails(e.target.value)}
                placeholder="e.g. Pure Cambric Cotton"
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-ebony-charcoal">
                Care Notes
              </label>
              <input
                type="text"
                value={careNotes}
                onChange={(e) => setCareNotes(e.target.value)}
                placeholder="e.g. Gentle hand wash"
                className="input-field"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-4">
            <div>
              <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-ebony-charcoal">
                Selling Price (₹)
              </label>
              <input
                type="number"
                min={0}
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="Optional"
                className="input-field"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-ebony-charcoal">
                Original Price (₹)
              </label>
              <input
                type="number"
                min={0}
                value={comparePrice}
                onChange={(e) => setComparePrice(e.target.value)}
                placeholder="Optional"
                className="input-field"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-ebony-charcoal">
                Stock Qty
              </label>
              <input
                type="number"
                min={0}
                value={stockQty}
                onChange={(e) => setStockQty(e.target.value)}
                placeholder="Optional"
                className="input-field"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-ebony-charcoal">
                Availability
              </label>
              <select
                value={availabilityStatus}
                onChange={(e) =>
                  setAvailabilityStatus(e.target.value as AvailabilityStatus)
                }
                className="input-field"
              >
                <option value="in_stock">Available in Store</option>
                <option value="limited_stock">Limited Pieces</option>
                <option value="enquire_in_store">Enquire for Availability</option>
                <option value="out_of_stock">Currently Unavailable</option>
              </select>
            </div>
          </div>

          <div className="flex flex-wrap gap-6 rounded-2xl border border-cream-border bg-white p-4 text-sm font-medium">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={isPublished}
                onChange={(e) => setIsPublished(e.target.checked)}
                className="h-4 w-4 accent-ebony"
              />
              <span>Published on Storefront</span>
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={isFeatured}
                onChange={(e) => setIsFeatured(e.target.checked)}
                className="h-4 w-4 accent-ebony"
              />
              <span>Featured on Home Page</span>
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={isSample}
                onChange={(e) => setIsSample(e.target.checked)}
                className="h-4 w-4 accent-ebony"
              />
              <span>Mark as Sample Item</span>
            </label>
          </div>

          <div className="space-y-3 rounded-2xl border border-cream-border bg-white p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-bold uppercase tracking-wider text-ebony">
                Product Images (JPG, PNG, WebP up to 5 MB)
              </p>
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-ebony px-3.5 py-1.5 text-xs font-semibold text-mustard-bright hover:bg-ebony-soft">
                {uploading ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Upload className="h-3.5 w-3.5" />
                )}
                <span>{uploading ? "Uploading..." : "Upload Photo"}</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleUploadFile}
                  disabled={uploading}
                  className="hidden"
                />
              </label>
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                value={manualImageUrl}
                onChange={(e) => setManualImageUrl(e.target.value)}
                placeholder="Or paste image URL / /images/samples/... path"
                className="input-field"
              />
              <button
                type="button"
                onClick={handleAddImageUrl}
                className="btn-secondary shrink-0 px-4 py-2 text-xs"
              >
                Add URL
              </button>
            </div>

            {images.length > 0 && (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {images.map((img, idx) => (
                  <div
                    key={`${img.url}-${idx}`}
                    className="relative overflow-hidden rounded-xl border border-cream-border bg-cream p-1.5"
                  >
                    <div className="relative aspect-[4/5] w-full overflow-hidden rounded-lg">
                      <Image
                        src={img.url}
                        alt={img.alt_text || "Preview"}
                        fill
                        sizes="150px"
                        className="object-cover"
                      />
                    </div>
                    <div className="mt-1.5 flex items-center justify-between gap-1 text-[11px]">
                      <button
                        type="button"
                        onClick={() =>
                          setImages((prev) =>
                            prev.map((item, i) => ({ ...item, is_primary: i === idx }))
                          )
                        }
                        className={
                          idx === 0 || img.is_primary
                            ? "font-bold text-ebony"
                            : "text-ebony-muted hover:underline"
                        }
                      >
                        {idx === 0 || img.is_primary ? "Primary" : "Set Primary"}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setImages((prev) => prev.filter((_, i) => i !== idx))
                        }
                        aria-label="Remove image"
                        className="text-red-700 hover:text-red-900"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="space-y-3 rounded-2xl border border-cream-border bg-white p-4">
            <p className="text-xs font-bold uppercase tracking-wider text-ebony">
              Sizes &amp; Colors
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={newSize}
                onChange={(e) => setNewSize(e.target.value)}
                className="input-field w-32"
              >
                {STANDARD_SIZES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
              <input
                type="text"
                value={newColorName}
                onChange={(e) => setNewColorName(e.target.value)}
                placeholder="Color name (e.g. Mustard)"
                className="input-field min-w-[160px] flex-1"
              />
              <input
                type="color"
                value={newColorHex}
                onChange={(e) => setNewColorHex(e.target.value)}
                aria-label="Pick color swatch"
                className="h-10 w-12 cursor-pointer rounded-xl border border-cream-border bg-white p-1"
              />
              <button
                type="button"
                onClick={handleAddVariant}
                className="btn-secondary px-4 py-2 text-xs"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add Variant</span>
              </button>
            </div>

            {variants.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-1">
                {variants.map((v, idx) => (
                  <div
                    key={`${v.size}-${v.color_name}-${idx}`}
                    className="inline-flex items-center gap-2 rounded-full border border-cream-border bg-cream px-3 py-1 text-xs"
                  >
                    <span
                      className="h-3 w-3 rounded-full border border-ebony/30"
                      style={{ backgroundColor: v.color_hex }}
                    />
                    <span className="font-semibold">
                      {v.size} · {v.color_name}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setVariants((prev) => prev.filter((_, i) => i !== idx))
                      }
                      aria-label="Remove variant"
                      className="text-red-700 hover:text-red-900"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-cream-border pt-4">
            <button type="button" onClick={onClose} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={saving} className="btn-primary">
              {saving ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Saving...</span>
                </>
              ) : (
                <span>{isEditing ? "Save Changes" : "Create Product"}</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
