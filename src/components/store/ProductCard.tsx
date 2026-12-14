import Image from "next/image";
import Link from "next/link";
import { AVAILABILITY_META } from "@/lib/constants";
import { cn, formatINR } from "@/lib/format";
import type { Product } from "@/types/database";
import { WhatsAppButton } from "@/components/ui/WhatsAppButton";
import { ShortlistToggleButton } from "./ShortlistToggleButton";

interface ProductCardProps {
  product: Product;
  whatsappDigits?: string;
  featuredWide?: boolean;
}

export function ProductCard({
  product,
  whatsappDigits,
  featuredWide = false,
}: ProductCardProps) {
  const primaryImage =
    product.images?.find((img) => img.is_primary) || product.images?.[0];
  const availability = AVAILABILITY_META[product.availability_status];
  const formattedPrice = formatINR(product.price);
  const formattedCompare =
    product.compare_at_price != null &&
    product.price != null &&
    product.compare_at_price > product.price
      ? formatINR(product.compare_at_price)
      : null;

  const uniqueColors = Array.from(
    new Map(
      (product.variants || [])
        .filter((v) => v.is_available)
        .map((v) => [v.color_name, v.color_hex])
    ).entries()
  );

  const uniqueSizes = Array.from(
    new Set(
      (product.variants || [])
        .filter((v) => v.is_available)
        .map((v) => v.size)
    )
  );

  return (
    <article
      className={cn(
        "group flex flex-col overflow-hidden rounded-2xl bg-white shadow-boutique transition-all duration-500 hover:-translate-y-1 hover:shadow-boutique-hover",
        featuredWide && "md:grid md:grid-cols-12"
      )}
    >
      <div
        className={cn(
          "relative w-full overflow-hidden bg-cream",
          featuredWide
            ? "aspect-[4/5] md:col-span-6 md:aspect-auto md:min-h-[420px]"
            : "aspect-[3/4]"
        )}
      >
        <Link href={`/shop/${product.slug}`} className="block h-full w-full">
          <Image
            src={primaryImage?.url || "/images/editorial/cat-kurtis.jpg"}
            alt={primaryImage?.alt_text || `${product.name} at Saheli Memsaab Fashion`}
            fill
            sizes={
              featuredWide
                ? "(max-width: 768px) 100vw, 50vw"
                : "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            }
            className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          />
        </Link>

        <div className="pointer-events-none absolute left-3 top-3 flex flex-wrap gap-1.5">
          {product.is_sample && (
            <span className="rounded-full bg-mustard px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-ebony shadow-sm">
              Sample Item
            </span>
          )}
          {product.is_featured && !product.is_sample && (
            <span className="rounded-full bg-ebony px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-mustard">
              Featured
            </span>
          )}
        </div>

        <div className="absolute right-3 top-3">
          <ShortlistToggleButton
            item={{
              id: product.id,
              slug: product.slug,
              name: product.name,
              sku: product.sku,
              categoryName: product.category?.name || "Collection",
              imageUrl: primaryImage?.url || "/images/editorial/cat-kurtis.jpg",
              price: product.price,
            }}
          />
        </div>
      </div>

      <div
        className={cn(
          "flex flex-1 flex-col justify-between p-5 sm:p-6",
          featuredWide && "md:col-span-6 md:p-8"
        )}
      >
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-ebony-muted">
              {product.category?.name || "Collection"}
            </span>
            <span
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[10px] font-medium",
                availability.badgeClass
              )}
            >
              <span className={cn("h-1.5 w-1.5 rounded-full", availability.dotClass)} />
              {availability.label}
            </span>
          </div>

          <Link href={`/shop/${product.slug}`}>
            <h3
              className={cn(
                "mt-2.5 font-editorial font-semibold leading-snug text-ebony transition-colors group-hover:text-ebony-charcoal",
                featuredWide ? "text-2xl sm:text-3xl" : "line-clamp-2 text-xl"
              )}
            >
              {product.name}
            </h3>
          </Link>

          {featuredWide && (
            <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-ebony-charcoal">
              {product.description}
            </p>
          )}

          <div className="mt-3 flex items-baseline gap-2">
            {formattedPrice ? (
              <>
                <span className="text-lg font-bold text-ebony">
                  {formattedPrice}
                </span>
                {formattedCompare && (
                  <span className="text-xs text-ebony-muted line-through">
                    {formattedCompare}
                  </span>
                )}
              </>
            ) : (
              <span className="text-xs font-semibold uppercase tracking-wider text-ebony-muted">
                Price on WhatsApp Enquiry
              </span>
            )}
          </div>

          {(uniqueColors.length > 0 || uniqueSizes.length > 0) && (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-cream-border/60 pt-3 text-xs text-ebony-charcoal">
              {uniqueColors.length > 0 && (
                <div className="flex items-center gap-1.5" aria-label="Available colors">
                  {uniqueColors.slice(0, 4).map(([name, hex]) => (
                    <span
                      key={name}
                      title={name}
                      className="h-3.5 w-3.5 rounded-full border border-ebony/30"
                      style={{ backgroundColor: hex }}
                    />
                  ))}
                  {uniqueColors.length > 4 && (
                    <span className="text-[11px] text-ebony-muted">
                      +{uniqueColors.length - 4}
                    </span>
                  )}
                </div>
              )}
              {uniqueSizes.length > 0 && (
                <span className="text-[11px] text-ebony-muted">
                  Sizes: {uniqueSizes.slice(0, 4).join(", ")}
                </span>
              )}
            </div>
          )}
        </div>

        <div className="mt-5 flex flex-col gap-2">
          <WhatsAppButton
            label="Enquire on WhatsApp"
            product={{ productName: product.name, sku: product.sku }}
            phoneDigits={whatsappDigits}
            variant="solid"
            size="sm"
            className="w-full py-2.5"
          />
          <Link
            href={`/shop/${product.slug}`}
            className="inline-flex w-full items-center justify-center rounded-full border border-ebony/15 bg-cream/70 px-3 py-2 text-xs font-semibold tracking-wide text-ebony transition hover:border-ebony hover:bg-mustard"
          >
            View Details
          </Link>
        </div>
      </div>
    </article>
  );
}
