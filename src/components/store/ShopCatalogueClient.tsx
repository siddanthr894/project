"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Filter, Search, SlidersHorizontal, X } from "lucide-react";
import type { Category, PaginatedProductsResult } from "@/types/database";
import { cn } from "@/lib/format";
import { ProductCard } from "./ProductCard";
import { ProductCardSkeleton } from "./ProductCardSkeleton";

interface ShopCatalogueClientProps {
  initialData: PaginatedProductsResult;
  categories: Category[];
  whatsappDigits: string;
}

export function ShopCatalogueClient({
  initialData,
  categories,
  whatsappDigits,
}: ShopCatalogueClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [data, setData] = useState<PaginatedProductsResult>(initialData);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const [searchInput, setSearchInput] = useState(searchParams.get("search") || "");
  const [category, setCategory] = useState(searchParams.get("category") || "all");
  const [size, setSize] = useState(searchParams.get("size") || "all");
  const [color, setColor] = useState(searchParams.get("color") || "all");
  const [availability, setAvailability] = useState(
    searchParams.get("availability") || "all"
  );
  const [maxPrice, setMaxPrice] = useState(searchParams.get("maxPrice") || "");
  const [sort, setSort] = useState(searchParams.get("sort") || "newest");
  const [page, setPage] = useState(Number(searchParams.get("page") || "1") || 1);

  const fetchFiltered = useCallback(
    async (overrides?: Partial<Record<string, string | number>>) => {
      const next = {
        search: overrides?.search !== undefined ? String(overrides.search) : searchInput,
        category:
          overrides?.category !== undefined ? String(overrides.category) : category,
        size: overrides?.size !== undefined ? String(overrides.size) : size,
        color: overrides?.color !== undefined ? String(overrides.color) : color,
        availability:
          overrides?.availability !== undefined
            ? String(overrides.availability)
            : availability,
        maxPrice:
          overrides?.maxPrice !== undefined ? String(overrides.maxPrice) : maxPrice,
        sort: overrides?.sort !== undefined ? String(overrides.sort) : sort,
        page: overrides?.page !== undefined ? Number(overrides.page) : page,
      };

      const qs = new URLSearchParams();
      if (next.search.trim()) qs.set("search", next.search.trim());
      if (next.category !== "all") qs.set("category", next.category);
      if (next.size !== "all") qs.set("size", next.size);
      if (next.color !== "all") qs.set("color", next.color);
      if (next.availability !== "all") qs.set("availability", next.availability);
      if (next.maxPrice) qs.set("maxPrice", next.maxPrice);
      if (next.sort !== "newest") qs.set("sort", next.sort);
      if (next.page > 1) qs.set("page", String(next.page));

      const queryString = qs.toString();
      router.replace(queryString ? `/shop?${queryString}` : "/shop", {
        scroll: false,
      });

      setLoading(true);
      setError(null);
      try {
        const res = await fetch(`/api/products?${qs.toString()}&pageSize=12`);
        if (!res.ok) throw new Error("Failed to filter catalogue.");
        const json = (await res.json()) as PaginatedProductsResult;
        setData(json);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Could not load products right now."
        );
      } finally {
        setLoading(false);
      }
    },
    [availability, category, color, maxPrice, page, router, searchInput, size, sort]
  );

  useEffect(() => {
    const spCat = searchParams.get("category") || "all";
    const spSearch = searchParams.get("search") || "";
    if (spCat !== category || spSearch !== searchInput) {
      setCategory(spCat);
      setSearchInput(spSearch);
      setPage(1);
      void fetchFiltered({ category: spCat, search: spSearch, page: 1 });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  const handleClearFilters = () => {
    setSearchInput("");
    setCategory("all");
    setSize("all");
    setColor("all");
    setAvailability("all");
    setMaxPrice("");
    setSort("newest");
    setPage(1);
    void fetchFiltered({
      search: "",
      category: "all",
      size: "all",
      color: "all",
      availability: "all",
      maxPrice: "",
      sort: "newest",
      page: 1,
    });
  };

  const hasActiveFilters =
    searchInput.trim() !== "" ||
    category !== "all" ||
    size !== "all" ||
    color !== "all" ||
    availability !== "all" ||
    maxPrice !== "";

  const FilterControls = (
    <div className="space-y-6">
      <div>
        <h3 className="text-xs font-bold uppercase tracking-[0.18em] text-ebony">
          Categories
        </h3>
        <div className="mt-3 flex flex-col gap-1.5">
          <button
            type="button"
            onClick={() => {
              setCategory("all");
              setPage(1);
              void fetchFiltered({ category: "all", page: 1 });
            }}
            className={cn(
              "flex items-center justify-between rounded-xl px-3 py-2 text-left text-sm transition",
              category === "all"
                ? "bg-ebony font-semibold text-mustard-bright"
                : "text-ebony-charcoal hover:bg-mustard/35 hover:text-ebony"
            )}
          >
            <span>All Categories</span>
          </button>
          {categories.map((cat) => {
            const active = category === cat.slug || category === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  setCategory(cat.slug);
                  setPage(1);
                  void fetchFiltered({ category: cat.slug, page: 1 });
                }}
                className={cn(
                  "flex items-center justify-between rounded-xl px-3 py-2 text-left text-sm transition",
                  active
                    ? "bg-ebony font-semibold text-mustard-bright"
                    : "text-ebony-charcoal hover:bg-mustard/35 hover:text-ebony"
                )}
              >
                <span>{cat.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {data.availableSizes.length > 0 && (
        <div>
          <h3 className="text-xs font-bold uppercase tracking-[0.18em] text-ebony">
            Size
          </h3>
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                setSize("all");
                setPage(1);
                void fetchFiltered({ size: "all", page: 1 });
              }}
              className={cn(
                "rounded-full border px-3 py-1 text-xs font-semibold transition",
                size === "all"
                  ? "border-ebony bg-ebony text-mustard-bright"
                  : "border-cream-border bg-white text-ebony-charcoal hover:border-ebony"
              )}
            >
              All
            </button>
            {data.availableSizes.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => {
                  setSize(s);
                  setPage(1);
                  void fetchFiltered({ size: s, page: 1 });
                }}
                className={cn(
                  "rounded-full border px-3 py-1 text-xs font-semibold transition",
                  size.toLowerCase() === s.toLowerCase()
                    ? "border-ebony bg-ebony text-mustard-bright"
                    : "border-cream-border bg-white text-ebony-charcoal hover:border-ebony"
                )}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      )}

      {data.availableColors.length > 0 && (
        <div>
          <h3 className="text-xs font-bold uppercase tracking-[0.18em] text-ebony">
            Color
          </h3>
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                setColor("all");
                setPage(1);
                void fetchFiltered({ color: "all", page: 1 });
              }}
              className={cn(
                "rounded-full border px-3 py-1 text-xs font-semibold transition",
                color === "all"
                  ? "border-ebony bg-ebony text-mustard-bright"
                  : "border-cream-border bg-white text-ebony-charcoal hover:border-ebony"
              )}
            >
              All
            </button>
            {data.availableColors.map((c) => {
              const active = color.toLowerCase() === c.name.toLowerCase();
              return (
                <button
                  key={c.name}
                  type="button"
                  onClick={() => {
                    setColor(c.name);
                    setPage(1);
                    void fetchFiltered({ color: c.name, page: 1 });
                  }}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold transition",
                    active
                      ? "border-ebony bg-ebony text-mustard-bright"
                      : "border-cream-border bg-white text-ebony-charcoal hover:border-ebony"
                  )}
                >
                  <span
                    className="h-2.5 w-2.5 rounded-full border border-ebony/30"
                    style={{ backgroundColor: c.hex }}
                  />
                  <span>{c.name}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {data.priceRange && (
        <div>
          <h3 className="text-xs font-bold uppercase tracking-[0.18em] text-ebony">
            Max Price (INR)
          </h3>
          <div className="mt-3 space-y-2">
            <input
              type="number"
              min={0}
              placeholder={`Up to ₹${data.priceRange.max}`}
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              className="input-field"
            />
            <button
              type="button"
              onClick={() => {
                setPage(1);
                void fetchFiltered({ maxPrice, page: 1 });
              }}
              className="btn-secondary w-full py-2 text-xs"
            >
              Apply Price Filter
            </button>
          </div>
        </div>
      )}

      <div>
        <h3 className="text-xs font-bold uppercase tracking-[0.18em] text-ebony">
          Availability
        </h3>
        <select
          aria-label="Filter by availability"
          value={availability}
          onChange={(e) => {
            setAvailability(e.target.value);
            setPage(1);
            void fetchFiltered({ availability: e.target.value, page: 1 });
          }}
          className="input-field mt-3"
        >
          <option value="all">All Statuses</option>
          <option value="in_stock">Available in Store</option>
          <option value="limited_stock">Limited Pieces</option>
          <option value="enquire_in_store">Enquire for Availability</option>
          <option value="out_of_stock">Currently Unavailable</option>
        </select>
      </div>

      {hasActiveFilters && (
        <button
          type="button"
          onClick={handleClearFilters}
          className="w-full rounded-full border-2 border-ebony bg-mustard px-4 py-2 text-xs font-bold text-ebony hover:bg-mustard-bright"
        >
          Reset All Filters
        </button>
      )}
    </div>
  );

  return (
    <div className="grid gap-8 lg:grid-cols-[260px_1fr]">
      <aside className="hidden rounded-2xl border border-cream-border bg-white p-5 shadow-boutique lg:block lg:self-start">
        <div className="mb-4 flex items-center gap-2 border-b border-cream-border pb-3">
          <SlidersHorizontal className="h-4 w-4 text-ebony" />
          <h2 className="font-heading text-lg font-bold text-ebony">Refine</h2>
        </div>
        {FilterControls}
      </aside>

      <div className="space-y-6">
        {/* Category Quick-Pills (Mobile & Desktop 1-tap switching) */}
        <div
          aria-label="Quick category filter"
          className="flex gap-2 overflow-x-auto pb-1"
        >
          <button
            type="button"
            onClick={() => {
              setCategory("all");
              setPage(1);
              void fetchFiltered({ category: "all", page: 1 });
            }}
            className={cn(
              "shrink-0 rounded-full border px-4 py-1.5 text-xs font-semibold transition",
              category === "all"
                ? "border-ebony bg-ebony text-mustard"
                : "border-cream-border bg-white text-ebony hover:border-ebony"
            )}
          >
            All Categories
          </button>
          {categories.map((cat) => {
            const active = category === cat.slug || category === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  setCategory(cat.slug);
                  setPage(1);
                  void fetchFiltered({ category: cat.slug, page: 1 });
                }}
                className={cn(
                  "shrink-0 rounded-full border px-4 py-1.5 text-xs font-semibold transition",
                  active
                    ? "border-ebony bg-ebony text-mustard"
                    : "border-cream-border bg-white text-ebony hover:border-ebony"
                )}
              >
                {cat.name}
              </button>
            );
          })}
        </div>

        {/* Budget Quick-Filter Pills (shown only when verified product prices exist) */}
        {data.priceRange && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-ebony-muted">
              Budget:
            </span>
            {[
              { label: "All Prices", value: "" },
              { label: "Under ₹500", value: "500" },
              { label: "Under ₹1,000", value: "1000" },
              { label: "Under ₹1,500", value: "1500" },
            ].map((chip) => (
              <button
                key={chip.label}
                type="button"
                onClick={() => {
                  setMaxPrice(chip.value);
                  setPage(1);
                  void fetchFiltered({ maxPrice: chip.value, page: 1 });
                }}
                className={cn(
                  "rounded-full border px-3 py-1 text-xs font-semibold transition",
                  maxPrice === chip.value
                    ? "border-ebony bg-mustard text-ebony"
                    : "border-cream-border bg-white text-ebony-charcoal hover:border-ebony"
                )}
              >
                {chip.label}
              </button>
            ))}
          </div>
        )}

        <div className="flex flex-col gap-3 rounded-2xl border border-cream-border bg-white p-4 shadow-boutique sm:flex-row sm:items-center sm:justify-between">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setPage(1);
              void fetchFiltered({ search: searchInput, page: 1 });
            }}
            className="flex flex-1 items-center gap-2"
          >
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ebony-muted" />
              <input
                type="search"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search by product name, style, or SKU..."
                aria-label="Search products"
                className="input-field pl-10"
              />
            </div>
            <button type="submit" className="btn-primary shrink-0 px-5 py-2.5">
              Search
            </button>
          </form>

          <div className="flex items-center justify-between gap-2 sm:justify-end">
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-cream-border bg-cream px-3.5 py-2.5 text-xs font-semibold text-ebony lg:hidden"
            >
              <Filter className="h-3.5 w-3.5" />
              <span>Filters</span>
            </button>

            <select
              aria-label="Sort products"
              value={sort}
              onChange={(e) => {
                setSort(e.target.value);
                setPage(1);
                void fetchFiltered({ sort: e.target.value, page: 1 });
              }}
              className="input-field w-auto min-w-[170px]"
            >
              <option value="newest">Newest Arrivals</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="name_asc">Name: A to Z</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-ebony-charcoal sm:text-sm">
          <p>
            Showing <span className="font-bold text-ebony">{data.products.length}</span>{" "}
            of <span className="font-bold text-ebony">{data.total}</span> items
          </p>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleClearFilters}
              className="text-xs font-bold text-ebony underline"
            >
              Clear filters
            </button>
          )}
        </div>

        {error && (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-800">
            {error}
          </div>
        )}

        {loading ? (
          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 6 }).map((_, idx) => (
              <ProductCardSkeleton key={idx} />
            ))}
          </div>
        ) : data.products.length === 0 ? (
          <div className="rounded-2xl border border-cream-border bg-white p-10 text-center">
            <p className="font-heading text-2xl font-bold text-ebony">
              No matching styles found
            </p>
            <p className="mx-auto mt-2 max-w-md text-sm text-ebony-charcoal">
              Try clearing some filters or search terms. Looking for a specific outfit?
              Message us on WhatsApp to check fresh in-store stock.
            </p>
            <button
              type="button"
              onClick={handleClearFilters}
              className="btn-primary mt-5"
            >
              View Entire Collection
            </button>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {data.products.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                whatsappDigits={whatsappDigits}
              />
            ))}
          </div>
        )}

        {data.totalPages > 1 && (
          <nav
            aria-label="Catalogue pagination"
            className="flex items-center justify-center gap-2 pt-4"
          >
            <button
              type="button"
              disabled={data.page <= 1}
              onClick={() => {
                const nextPage = data.page - 1;
                setPage(nextPage);
                void fetchFiltered({ page: nextPage });
              }}
              className="rounded-full border border-cream-border bg-white px-4 py-2 text-xs font-semibold text-ebony disabled:opacity-40"
            >
              Previous
            </button>
            <span className="px-3 text-xs text-ebony-charcoal">
              Page {data.page} of {data.totalPages}
            </span>
            <button
              type="button"
              disabled={data.page >= data.totalPages}
              onClick={() => {
                const nextPage = data.page + 1;
                setPage(nextPage);
                void fetchFiltered({ page: nextPage });
              }}
              className="rounded-full border border-cream-border bg-white px-4 py-2 text-xs font-semibold text-ebony disabled:opacity-40"
            >
              Next
            </button>
          </nav>
        )}
      </div>

      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden" role="dialog" aria-modal="true">
          <div
            className="fixed inset-0 bg-ebony/55 backdrop-blur-sm"
            onClick={() => setMobileFiltersOpen(false)}
          />
          <div className="relative ml-auto h-full w-80 max-w-[85vw] overflow-y-auto bg-cream p-6 shadow-2xl">
            <div className="mb-5 flex items-center justify-between border-b border-cream-border pb-3">
              <h2 className="font-heading text-xl font-bold text-ebony">
                Filter Collection
              </h2>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                aria-label="Close filters"
                className="rounded-full p-1.5 text-ebony hover:bg-mustard/40"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {FilterControls}
          </div>
        </div>
      )}
    </div>
  );
}
