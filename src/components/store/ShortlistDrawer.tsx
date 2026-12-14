"use client";

import { useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { Heart, MessageCircle, Trash2, X } from "lucide-react";
import { formatINR } from "@/lib/format";
import { buildShortlistWhatsAppUrl } from "@/lib/whatsapp";
import { useShortlist } from "./ShortlistProvider";

export function ShortlistDrawer({ whatsappDigits }: { whatsappDigits: string }) {
  const { items, drawerOpen, setDrawerOpen, removeItem, clearShortlist } =
    useShortlist();

  useEffect(() => {
    if (!drawerOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDrawerOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [drawerOpen, setDrawerOpen]);

  if (!drawerOpen) return null;

  const whatsappHref = buildShortlistWhatsAppUrl(
    items.map((item) => ({
      name: item.name,
      sku: item.sku,
      size: item.selectedSize,
      color: item.selectedColor,
    })),
    whatsappDigits
  );

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Store Visit Shortlist"
    >
      <div
        className="fixed inset-0 bg-ebony/60 backdrop-blur-sm"
        onClick={() => setDrawerOpen(false)}
      />

      <aside className="relative flex h-full w-full max-w-md flex-col justify-between bg-cream shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-cream-border bg-ebony px-6 py-5 text-cream">
          <div className="flex items-center gap-2.5">
            <Heart className="h-5 w-5 fill-mustard text-mustard" />
            <div>
              <h2 className="font-editorial text-2xl font-semibold text-white">
                Store Visit Shortlist
              </h2>
              <p className="text-[11px] uppercase tracking-[0.18em] text-mustard">
                {items.length} {items.length === 1 ? "item" : "items"} saved
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setDrawerOpen(false)}
            aria-label="Close shortlist"
            className="rounded-full p-2 text-cream/80 hover:bg-white/10 hover:text-mustard"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center py-12 text-center">
              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-mustard/35 text-ebony">
                <Heart className="h-6 w-6" />
              </span>
              <h3 className="mt-4 font-editorial text-2xl font-semibold text-ebony">
                Your Shortlist Is Empty
              </h3>
              <p className="mt-2 max-w-xs text-sm text-ebony-charcoal">
                Tap the heart icon on any kurti, suit, or dupatta you like to save it
                for your store visit or send all items together on WhatsApp.
              </p>
              <Link
                href="/shop"
                onClick={() => setDrawerOpen(false)}
                className="btn-primary mt-6"
              >
                Browse Collections
              </Link>
            </div>
          ) : (
            <ul className="space-y-3">
              {items.map((item) => {
                const priceLabel = formatINR(item.price);
                return (
                  <li
                    key={item.id}
                    className="flex items-start gap-3.5 rounded-2xl border border-cream-border bg-white p-3 shadow-sm"
                  >
                    <Link
                      href={`/shop/${item.slug}`}
                      onClick={() => setDrawerOpen(false)}
                      className="relative h-20 w-16 shrink-0 overflow-hidden rounded-xl bg-cream"
                    >
                      <Image
                        src={item.imageUrl || "/images/editorial/cat-kurtis.jpg"}
                        alt={item.name}
                        fill
                        sizes="64px"
                        className="object-cover"
                      />
                    </Link>

                    <div className="min-w-0 flex-1">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-ebony-muted">
                        {item.categoryName} &middot; {item.sku}
                      </p>
                      <Link
                        href={`/shop/${item.slug}`}
                        onClick={() => setDrawerOpen(false)}
                        className="mt-0.5 block truncate font-editorial text-lg font-semibold text-ebony hover:underline"
                      >
                        {item.name}
                      </Link>
                      <p className="mt-0.5 text-xs font-semibold text-ebony-charcoal">
                        {priceLabel || "Price on WhatsApp Enquiry"}
                      </p>
                      {(item.selectedSize || item.selectedColor) && (
                        <p className="mt-1 text-[11px] text-ebony-muted">
                          {[
                            item.selectedSize ? `Size: ${item.selectedSize}` : null,
                            item.selectedColor ? `Color: ${item.selectedColor}` : null,
                          ]
                            .filter(Boolean)
                            .join(" · ")}
                        </p>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => removeItem(item.id)}
                      aria-label={`Remove ${item.name} from shortlist`}
                      className="rounded-lg p-1.5 text-ebony-muted hover:bg-red-50 hover:text-red-700"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Footer CTA */}
        {items.length > 0 && (
          <div className="space-y-2.5 border-t border-cream-border bg-white p-5">
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary w-full py-3.5 text-center"
            >
              <MessageCircle className="h-4 w-4" />
              <span>Send {items.length} Shortlisted Item(s) on WhatsApp</span>
            </a>
            <button
              type="button"
              onClick={clearShortlist}
              className="w-full rounded-full py-2 text-xs font-semibold text-ebony-muted hover:bg-cream hover:text-ebony"
            >
              Clear Shortlist
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
