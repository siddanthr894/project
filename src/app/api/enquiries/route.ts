import { NextResponse, type NextRequest } from "next/server";
import { getAuthenticatedAdmin } from "@/lib/auth";
import { checkRateLimit, extractClientIp, hashIp } from "@/lib/rate-limit";
import { createEnquiry, listEnquiries } from "@/lib/repository";
import { enquiryFormSchema } from "@/lib/validation";

export async function GET() {
  try {
    const admin = await getAuthenticatedAdmin();
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const enquiries = await listEnquiries();
    return NextResponse.json({ enquiries });
  } catch (err) {
    console.error("GET /api/enquiries error:", err);
    return NextResponse.json(
      { error: "Failed to load enquiries." },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const ipHash = hashIp(extractClientIp(request.headers));
    const rate = checkRateLimit(`enquiry:${ipHash}`, 5, 10 * 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json(
        {
          error:
            "Too many enquiries sent recently. Please try again in a few minutes or message us directly on WhatsApp.",
        },
        { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } }
      );
    }

    const body = await request.json().catch(() => null);
    const parsed = enquiryFormSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.errors[0]?.message || "Please check the enquiry fields.",
          issues: parsed.error.flatten(),
        },
        { status: 400 }
      );
    }

    if (parsed.data.website && parsed.data.website.length > 0) {
      return NextResponse.json({ error: "Spam rejected." }, { status: 400 });
    }

    const created = await createEnquiry({
      customer_name: parsed.data.customer_name,
      phone: parsed.data.phone,
      email: parsed.data.email || undefined,
      product_id: parsed.data.product_id || undefined,
      product_name: parsed.data.product_name || undefined,
      message: parsed.data.message,
      source: parsed.data.product_id ? "product_page" : "contact_form",
      ip_hash: ipHash,
    });

    return NextResponse.json({ enquiry: created }, { status: 201 });
  } catch (err) {
    console.error("POST /api/enquiries error:", err);
    return NextResponse.json(
      { error: "Could not save your enquiry. Please contact us on WhatsApp directly." },
      { status: 500 }
    );
  }
}
