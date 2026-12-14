"use client";

import { useState } from "react";
import Image from "next/image";
import { MapPin, Sparkles } from "lucide-react";
import { AVAILABILITY_META } from "@/lib/constants";
import { cn, formatINR } from "@/lib/format";
import type { Product } from "@/types/database";
import { WhatsAppButton } from "@/components/ui/WhatsAppButton";
import { ShortlistToggleButton } from "./ShortlistToggleButton";
import { ShareProductButton } from "./ShareProductButton";

interface ProductDetailClientProps {
  product: Product;
  whatsappDigits: string;
  storeAddress: string;
}

export function ProductDetailClient({
  product,
  whatsappDigits,
  storeAddress,
}: ProductDetailClientProps) {
  const images =
    product.images && product.images.length > 0
      ? product.images
      : [
          {
            id: "fallback",
            product_id: product.id,
            url: "/images/samples/category-kurtis.svg",
            alt_text: `${product.name} illustration`,
            display_order: 0,
            is_primary: true,
            created_at: product.created_at,
          },
        ];

  const [selectedImageIdx, setSelectedImageIdx] = useState(0);
  const availableVariants = (product.variants || []).filter((v) => v.is_available);

  const uniqueSizes = Array.from(new Set(availableVariants.map((v) => v.size)));
  const uniqueColors = Array.from(
    new Map(availableVariants.map((v) => [v.color_name, v.color_hex])).entries()
  );

  const [selectedSize, setSelectedSize] = useState<string>(uniqueSizes[0] || "");
  const [selectedColor, setSelectedColor] = useState<string>(
    uniqueColors[0]?.[0] || ""
  );

  const availability = AVAILABILITY_META[product.availability_status];
  const formattedPrice = formatINR(product.price);
  const formattedCompare =
    product.compare_at_price != null &&
    product.price != null &&
    product.compare_at_price > product.price
      ? formatINR(product.compare_at_price)
      : null;

  const activeImage = images[selectedImageIdx] || images[0];

  return (
    <div className="grid gap-10 lg:grid-cols-2 lg:gap-14">
      <div className="space-y-4">
        <div className="relative aspect-[4/5] w-full overflow-hidden rounded-3xl border-2 border-cream-border bg-white shadow-boutique">
          <Image
            src={activeImage.url}
            alt={activeImage.alt_text || product.name}
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-cover"
          />
          {product.is_sample && (
            <span className="absolute left-4 top-4 rounded-full border border-ebony bg-mustard px-3 py-1 text-xs font-bold uppercase tracking-wider text-ebony">
              Sample Catalogue Visual
            </span>
          )}
        </div>

        {images.length > 1 && (
          <div className="flex gap-3 overflow-x-auto pb-1">
            {images.map((img, idx) => (
              <button
                key={img.id}
                type="button"
                onClick={() => setSelectedImageIdx(idx)}
                aria-label={`View image ${idx + 1}`}
                className={cn(
                  "relative h-20 w-16 shrink-0 overflow-hidden rounded-xl border-2 transition",
                  idx === selectedImageIdx
                    ? "border-ebony ring-2 ring-mustard"
                    : "border-cream-border opacity-75 hover:opacity-100"
                )}
              >
                <Image
                  src={img.url}
                  alt={img.alt_text || `${product.name} thumbnail ${idx + 1}`}
                  fill
                  sizes="64px"
                  className="object-cover"
                />
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="flex flex-col justify-between space-y-6">
        <div className="space-y-5">
          <div className="flex flex-wrap items-center gap-3">
            {product.category && (
              <span className="rounded-full bg-mustard px-3 py-0.5 text-xs font-bold uppercase tracking-[0.16em] text-ebony">
                {product.category.name}
              </span>
            )}
            <span className="text-xs font-medium text-ebony-muted">
              SKU: {product.sku}
            </span>
            <span
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full border px-3 py-0.5 text-xs font-semibold",
                availability.badgeClass
              )}
            >
              <span className={cn("h-1.5 w-1.5 rounded-full", availability.dotClass)} />
              {availability.label}
            </span>
          </div>

          <h1 className="font-editorial text-3xl font-semibold leading-tight text-ebony sm:text-5xl">
            {product.name}
          </h1>

          <div className="rounded-2xl border border-cream-border bg-white p-4 shadow-sm">
            {formattedPrice ? (
              <div className="flex flex-wrap items-baseline gap-3">
                <span className="text-2xl font-bold text-ebony">
                  {formattedPrice}
                </span>
                {formattedCompare && (
                  <span className="text-sm text-ebony-muted line-through">
                    {formattedCompare}
                  </span>
                )}
              </div>
            ) : (
              <div>
                <p className="text-sm font-bold text-ebony">
                  Price Available on Enquiry
                </p>
                <p className="mt-0.5 text-xs text-ebony-charcoal">
                  Message us on WhatsApp or visit our Sipri Bazar store for current
                  in-store pricing.
                </p>
              </div>
            )}

            {product.stock_quantity != null && (
              <p className="mt-2 text-xs text-ebony-charcoal">
                Recorded store quantity: {product.stock_quantity} piece(s)
              </p>
            )}
          </div>

          <p className="text-sm leading-relaxed text-ebony-charcoal sm:text-base">
            {product.description}
          </p>

          {uniqueSizes.length > 0 && (
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-ebony">
                Available Sizes
              </p>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {uniqueSizes.map((sizeOption) => (
                  <button
                    key={sizeOption}
                    type="button"
                    onClick={() => setSelectedSize(sizeOption)}
                    className={cn(
                      "rounded-full border px-4 py-1.5 text-xs font-semibold transition",
                      selectedSize === sizeOption
                        ? "border-ebony bg-ebony text-mustard-bright"
                        : "border-cream-border bg-white text-ebony hover:border-ebony"
                    )}
                  >
                    {sizeOption}
                  </button>
                ))}
              </div>
            </div>
          )}

          {uniqueColors.length > 0 && (
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-ebony">
                Available Colors
              </p>
              <div className="mt-2.5 flex flex-wrap gap-2.5">
                {uniqueColors.map(([colorName, colorHex]) => (
                  <button
                    key={colorName}
                    type="button"
                    onClick={() => setSelectedColor(colorName)}
                    className={cn(
                      "inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition",
                      selectedColor === colorName
                        ? "border-ebony bg-mustard text-ebony"
                        : "border-cream-border bg-white text-ebony hover:border-ebony"
                    )}
                  >
                    <span
                      className="h-3.5 w-3.5 rounded-full border border-ebony/30"
                      style={{ backgroundColor: colorHex }}
                    />
                    <span>{colorName}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {(product.fabric_details || product.care_notes) && (
            <div className="space-y-2 rounded-2xl border border-cream-border bg-cream-warm/70 p-4 text-xs leading-relaxed text-ebony-charcoal sm:text-sm">
              {product.fabric_details && (
                <p>
                  <span className="font-semibold text-ebony">Fabric &amp; Fit:</span>{" "}
                  {product.fabric_details}
                </p>
              )}
              {product.care_notes && (
                <p>
                  <span className="font-semibold text-ebony">Care Notes:</span>{" "}
                  {product.care_notes}
                </p>
              )}
            </div>
          )}

          {product.is_sample && (
            <div className="flex items-start gap-2.5 rounded-xl border border-mustard-rich bg-cream-warm p-3.5 text-xs text-ebony-charcoal">
              <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-ebony" />
              <span>
                This is a sample catalogue item for demonstration until the store owner
                uploads real inventory photographs and verified prices in Admin.
              </span>
            </div>
          )}
        </div>

        <div className="space-y-3 border-t border-cream-border pt-6">
          <WhatsAppButton
            label="Enquire on WhatsApp"
            product={{
              productName: product.name,
              sku: product.sku,
              size: selectedSize || undefined,
              color: selectedColor || undefined,
              price: product.price,
            }}
            phoneDigits={whatsappDigits}
            size="lg"
            className="w-full"
          />
          <div className="grid gap-2.5 sm:grid-cols-2">
            <ShortlistToggleButton
              variant="pill"
              item={{
                id: product.id,
                slug: product.slug,
                name: product.name,
                sku: product.sku,
                categoryName: product.category?.name || "Collection",
                imageUrl: images[0]?.url || "/images/editorial/cat-kurtis.jpg",
                price: product.price,
                selectedSize: selectedSize || undefined,
                selectedColor: selectedColor || undefined,
              }}
            />
            <ShareProductButton productName={product.name} slug={product.slug} />
          </div>
          <div className="flex items-start gap-2 pt-1 text-xs text-ebony-charcoal">
            <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ebony" />
            <span>
              Available for in-store browsing at {storeAddress}. Clicking WhatsApp
              opens a pre-filled chat directly with our store team.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
