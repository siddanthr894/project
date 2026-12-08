import { NextResponse } from "next/server";
import { clearLocalAdminCookie } from "@/lib/auth";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function POST() {
  try {
    if (isSupabaseConfigured()) {
      const supabase = await createSupabaseServerClient();
      await supabase.auth.signOut();
    } else {
      await clearLocalAdminCookie();
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Admin logout error:", err);
    return NextResponse.json({ error: "Failed to log out." }, { status: 500 });
  }
}
