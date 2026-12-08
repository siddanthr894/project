import { NextResponse, type NextRequest } from "next/server";
import { getAuthenticatedAdmin } from "@/lib/auth";
import { createProduct, queryProducts } from "@/lib/repository";
import { productSchema } from "@/lib/validation";
import type { AvailabilityStatus } from "@/types/database";

export async function GET(request: NextRequest) {
  try {
    const sp = request.nextUrl.searchParams;
    const includeUnpublishedRequested = sp.get("includeUnpublished") === "true";

    let includeUnpublished = false;
    if (includeUnpublishedRequested) {
      const admin = await getAuthenticatedAdmin();
      if (!admin) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      }
      includeUnpublished = true;
    }

    const minPriceParam = sp.get("minPrice");
    const maxPriceParam = sp.get("maxPrice");

    const result = await queryProducts({
      search: sp.get("search") || undefined,
      category: sp.get("category") || undefined,
      size: sp.get("size") || undefined,
      color: sp.get("color") || undefined,
      availability: (sp.get("availability") as AvailabilityStatus | "all") || undefined,
      minPrice: minPriceParam ? Number(minPriceParam) : undefined,
      maxPrice: maxPriceParam ? Number(maxPriceParam) : undefined,
      sort:
        (sp.get("sort") as "newest" | "price_asc" | "price_desc" | "name_asc") ||
        "newest",
      page: sp.get("page") ? Number(sp.get("page")) : 1,
      pageSize: sp.get("pageSize") ? Number(sp.get("pageSize")) : 12,
      includeUnpublished,
    });

    return NextResponse.json(result);
  } catch (err) {
    console.error("GET /api/products error:", err);
    return NextResponse.json(
      { error: "Unable to load products." },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const admin = await getAuthenticatedAdmin();
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json().catch(() => null);
    const parsed = productSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.errors[0]?.message || "Invalid product payload.",
          issues: parsed.error.flatten(),
        },
        { status: 400 }
      );
    }

    const created = await createProduct(parsed.data);
    return NextResponse.json({ product: created }, { status: 201 });
  } catch (err) {
    console.error("POST /api/products error:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to create product." },
      { status: 400 }
    );
  }
}
