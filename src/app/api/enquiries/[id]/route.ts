import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { getAuthenticatedAdmin } from "@/lib/auth";
import { deleteEnquiry, updateEnquiryStatus } from "@/lib/repository";

const statusPatchSchema = z.object({
  status: z.enum(["new", "contacted", "closed"]),
});

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await getAuthenticatedAdmin();
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await context.params;
    const body = await request.json().catch(() => null);
    const parsed = statusPatchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid status value." }, { status: 400 });
    }

    const updated = await updateEnquiryStatus(id, parsed.data.status);
    return NextResponse.json({ enquiry: updated });
  } catch (err) {
    console.error("PATCH /api/enquiries/[id] error:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to update enquiry." },
      { status: 400 }
    );
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await getAuthenticatedAdmin();
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await context.params;
    await deleteEnquiry(id);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("DELETE /api/enquiries/[id] error:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to delete enquiry." },
      { status: 400 }
    );
  }
}
