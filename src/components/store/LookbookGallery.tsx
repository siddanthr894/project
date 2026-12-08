"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, Expand, X } from "lucide-react";
import { cn } from "@/lib/format";

export interface LookbookItem {
  id: string;
  src: string;
  alt: string;
  title: string;
  category: string;
  caption: string;
  aspectClass?: string;
}

interface LookbookGalleryProps {
  items: LookbookItem[];
  layout?: "editorial" | "masonry";
}

export function LookbookGallery({
  items,
  layout = "editorial",
}: LookbookGalleryProps) {
  const [activeIdx, setActiveIdx] = useState<number | null>(null);

  useEffect(() => {
    if (activeIdx === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveIdx(null);
      if (e.key === "ArrowRight")
        setActiveIdx((i) => (i === null ? null : (i + 1) % items.length));
      if (e.key === "ArrowLeft")
        setActiveIdx((i) =>
          i === null ? null : (i - 1 + items.length) % items.length
        );
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeIdx, items.length]);

  const activeItem = activeIdx !== null ? items[activeIdx] : null;

  return (
    <>
      <div
        className={cn(
          layout === "masonry"
            ? "columns-1 gap-5 space-y-5 sm:columns-2 lg:columns-3"
            : "grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-12"
        )}
      >
        {items.map((item, idx) => {
          const gridSpanClass =
            layout === "editorial"
              ? idx === 0
                ? "lg:col-span-5 lg:row-span-2"
                : idx === 1 || idx === 2
                  ? "lg:col-span-3"
                  : idx === 3
                    ? "lg:col-span-4"
                    : "lg:col-span-3"
              : "break-inside-avoid";

          const aspect =
            layout === "editorial"
              ? idx === 0
                ? "aspect-[3/4] lg:aspect-auto lg:h-full lg:min-h-[520px]"
                : "aspect-[3/4]"
              : item.aspectClass || "aspect-[3/4]";

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveIdx(idx)}
              className={cn(
                "group relative w-full overflow-hidden rounded-2xl bg-ebony text-left shadow-boutique transition-all duration-500 hover:shadow-boutique-hover",
                gridSpanClass
              )}
            >
              <div className={cn("relative w-full overflow-hidden", aspect)}>
                <Image
                  src={item.src}
                  alt={item.alt}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ebony/85 via-ebony/20 to-transparent opacity-80 transition-opacity duration-300 group-hover:opacity-95" />
              </div>

              <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-5">
                <div>
                  <span className="inline-block rounded-full bg-mustard px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.16em] text-ebony">
                    {item.category}
                  </span>
                  <h3 className="mt-2 font-editorial text-xl font-semibold text-white sm:text-2xl">
                    {item.title}
                  </h3>
                  <p className="mt-0.5 line-clamp-1 text-xs text-cream/80">
                    {item.caption}
                  </p>
                </div>
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/30 bg-ebony/60 text-mustard opacity-0 transition-all duration-300 group-hover:opacity-100">
                  <Expand className="h-4 w-4" />
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Lightbox Modal */}
      {activeItem && activeIdx !== null && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-ebony/90 p-4 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-label={activeItem.title}
        >
          <button
            type="button"
            onClick={() => setActiveIdx(null)}
            aria-label="Close gallery preview"
            className="absolute right-4 top-4 rounded-full border border-white/25 bg-ebony-charcoal p-2.5 text-cream hover:border-mustard hover:text-mustard"
          >
            <X className="h-5 w-5" />
          </button>

          <button
            type="button"
            onClick={() =>
              setActiveIdx((activeIdx - 1 + items.length) % items.length)
            }
            aria-label="Previous lookbook image"
            className="mr-2 hidden rounded-full border border-white/25 bg-ebony-charcoal p-3 text-cream hover:border-mustard hover:text-mustard sm:flex"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>

          <div className="max-w-3xl flex-1 overflow-hidden rounded-3xl border border-white/15 bg-ebony-charcoal shadow-2xl">
            <div className="relative aspect-[4/5] max-h-[72vh] w-full bg-ebony">
              <Image
                src={activeItem.src}
                alt={activeItem.alt}
                fill
                sizes="(max-width: 768px) 95vw, 760px"
                className="object-contain"
              />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 p-5 text-cream">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-mustard">
                  {activeItem.category}
                </span>
                <h3 className="mt-1 font-editorial text-2xl font-semibold text-white">
                  {activeItem.title}
                </h3>
                <p className="mt-0.5 text-xs text-cream/75">{activeItem.caption}</p>
              </div>
              <span className="text-xs text-cream/60">
                {activeIdx + 1} / {items.length}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setActiveIdx((activeIdx + 1) % items.length)}
            aria-label="Next lookbook image"
            className="ml-2 hidden rounded-full border border-white/25 bg-ebony-charcoal p-3 text-cream hover:border-mustard hover:text-mustard sm:flex"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      )}
    </>
  );
}
