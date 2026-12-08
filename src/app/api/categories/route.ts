import { NextResponse, type NextRequest } from "next/server";
import { getAuthenticatedAdmin } from "@/lib/auth";
import { createCategory, listCategories } from "@/lib/repository";
import { categorySchema } from "@/lib/validation";

export async function GET(request: NextRequest) {
  try {
    const includeInactiveReq =
      request.nextUrl.searchParams.get("includeInactive") === "true";

    let includeInactive = false;
    if (includeInactiveReq) {
      const admin = await getAuthenticatedAdmin();
      if (!admin) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      }
      includeInactive = true;
    }

    const categories = await listCategories(includeInactive);
    return NextResponse.json({ categories });
  } catch (err) {
    console.error("GET /api/categories error:", err);
    return NextResponse.json(
      { error: "Failed to load categories." },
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
    const parsed = categorySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.errors[0]?.message || "Invalid category payload." },
        { status: 400 }
      );
    }

    const created = await createCategory(parsed.data);
    return NextResponse.json({ category: created }, { status: 201 });
  } catch (err) {
    console.error("POST /api/categories error:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to create category." },
      { status: 400 }
    );
  }
}
