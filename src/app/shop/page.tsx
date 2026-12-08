import type { Metadata } from "next";
import { Suspense } from "react";
import { getStoreSettings, listCategories, queryProducts } from "@/lib/repository";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { ShopCatalogueClient } from "@/components/store/ShopCatalogueClient";
import { ProductCardSkeleton } from "@/components/store/ProductCardSkeleton";
import type { AvailabilityStatus } from "@/types/database";

export const metadata: Metadata = {
  title: "Collection",
  description:
    "Browse women's kurtis, suits, dupattas, leggings, casual tops, trousers, and dress materials at Saheli Memsaab Fashion, Sipri Bazar, Jhansi.",
};

export const dynamic = "force-dynamic";

interface ShopPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

function pickParam(val: string | string[] | undefined): string | undefined {
  return Array.isArray(val) ? val[0] : val;
}

export default async function ShopPage({ searchParams }: ShopPageProps) {
  const sp = await searchParams;
  const maxPriceRaw = pickParam(sp.maxPrice);

  const [settings, categories, initialData] = await Promise.all([
    getStoreSettings(),
    listCategories(false),
    queryProducts({
      search: pickParam(sp.search),
      category: pickParam(sp.category),
      size: pickParam(sp.size),
      color: pickParam(sp.color),
      availability: pickParam(sp.availability) as AvailabilityStatus | "all" | undefined,
      maxPrice: maxPriceRaw ? Number(maxPriceRaw) : undefined,
      sort:
        (pickParam(sp.sort) as "newest" | "price_asc" | "price_desc" | "name_asc") ||
        "newest",
      page: pickParam(sp.page) ? Number(pickParam(sp.page)) : 1,
      pageSize: 12,
    }),
  ]);

  return (
    <div className="boutique-container py-10 sm:py-14">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Collection" }]} />

      <div className="mb-8 rounded-3xl border-2 border-ebony bg-mustard p-6 sm:p-10">
        <p className="text-xs font-bold uppercase tracking-[0.22em] text-ebony">
          {settings.store_name} &middot; {settings.alternate_name} &middot; SINCE 1980
        </p>
        <h1 className="mt-2 font-editorial text-4xl font-semibold text-ebony sm:text-5xl">
          Women&apos;s Clothing Collection
        </h1>
        <p className="mt-2 max-w-2xl text-sm font-medium text-ebony-charcoal sm:text-base">
          Browse kurtis, suits, dupattas, leggings, casual tops, trousers, and dress
          materials. Tap &ldquo;Enquire on WhatsApp&rdquo; on any item to check
          current availability and in-store details.
        </p>
      </div>

      <Suspense
        fallback={
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <ProductCardSkeleton key={i} />
            ))}
          </div>
        }
      >
        <ShopCatalogueClient
          initialData={initialData}
          categories={categories}
          whatsappDigits={settings.whatsapp_number}
        />
      </Suspense>
    </div>
  );
}
