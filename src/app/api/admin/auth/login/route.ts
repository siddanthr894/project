import { NextResponse, type NextRequest } from "next/server";
import {
  getAuthenticatedAdmin,
  setLocalAdminCookie,
  verifyLocalDevCredentials,
} from "@/lib/auth";
import { checkRateLimit, extractClientIp, hashIp } from "@/lib/rate-limit";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createSupabaseServerClient, createSupabaseServiceClient } from "@/lib/supabase/server";
import { loginSchema } from "@/lib/validation";

export async function POST(request: NextRequest) {
  try {
    const ipHash = hashIp(extractClientIp(request.headers));
    const rate = checkRateLimit(`admin_login:${ipHash}`, 8, 15 * 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json(
        { error: "Too many login attempts. Please wait before trying again." },
        { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } }
      );
    }

    const body = await request.json().catch(() => null);
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.errors[0]?.message || "Invalid login input." },
        { status: 400 }
      );
    }

    const { email, password } = parsed.data;

    if (isSupabaseConfigured()) {
      const supabase = await createSupabaseServerClient();
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error || !data.user) {
        return NextResponse.json(
          { error: "Invalid email or password." },
          { status: 401 }
        );
      }

      const reader = process.env.SUPABASE_SERVICE_ROLE_KEY
        ? createSupabaseServiceClient()
        : supabase;

      const { data: profile } = await reader
        .from("admin_profiles")
        .select("id, is_active, role")
        .eq("id", data.user.id)
        .maybeSingle();

      if (!profile || !profile.is_active) {
        await supabase.auth.signOut();
        return NextResponse.json(
          { error: "Your account is not authorized for store administration." },
          { status: 403 }
        );
      }

      return NextResponse.json({ ok: true, mode: "supabase" });
    }

    if (process.env.NODE_ENV === "production") {
      return NextResponse.json(
        {
          error:
            "Supabase authentication is not configured for production. Please configure Supabase environment variables.",
        },
        { status: 503 }
      );
    }

    if (!verifyLocalDevCredentials(email, password)) {
      return NextResponse.json(
        { error: "Invalid local development admin credentials." },
        { status: 401 }
      );
    }

    await setLocalAdminCookie(email);
    return NextResponse.json({ ok: true, mode: "local-dev" });
  } catch (err) {
    console.error("Admin login error:", err);
    return NextResponse.json(
      { error: "Unable to sign in right now. Please try again." },
      { status: 500 }
    );
  }
}

export async function GET() {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json({ authenticated: false }, { status: 401 });
  }
  return NextResponse.json({ authenticated: true, admin });
}
