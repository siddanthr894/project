import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { isSupabaseConfigured } from "./supabase/config";
import { createSupabaseServerClient, createSupabaseServiceClient } from "./supabase/server";

export const ADMIN_COOKIE_NAME = "saheli_admin_session";
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 8;

export interface AdminSessionUser {
  id: string;
  email: string;
  fullName: string;
  role: "owner" | "admin";
  mode: "supabase" | "local-dev";
}

const globalForAuth = globalThis as unknown as {
  __saheliDevSessionSecret?: string;
};

function getSessionSecret(): string {
  const configured = process.env.ADMIN_SESSION_SECRET?.trim();
  if (configured && configured.length >= 16) {
    return configured;
  }
  if (process.env.NODE_ENV === "production") {
    throw new Error("ADMIN_SESSION_SECRET must be set in production.");
  }
  if (!globalForAuth.__saheliDevSessionSecret) {
    globalForAuth.__saheliDevSessionSecret = randomBytes(32).toString("hex");
  }
  return globalForAuth.__saheliDevSessionSecret;
}

function signToken(payloadBase64: string): string {
  return createHmac("sha256", getSessionSecret())
    .update(payloadBase64)
    .digest("base64url");
}

export function createLocalAdminSessionToken(email: string): string {
  const payload = {
    sub: "local-dev-admin",
    email,
    role: "owner" as const,
    exp: Date.now() + SESSION_MAX_AGE_SECONDS * 1000,
  };
  const payloadBase64 = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const signature = signToken(payloadBase64);
  return `${payloadBase64}.${signature}`;
}

export function verifyLocalAdminSessionToken(token: string): AdminSessionUser | null {
  if (!token || !token.includes(".")) return null;
  const [payloadBase64, signature] = token.split(".");
  if (!payloadBase64 || !signature) return null;

  try {
    const expectedSig = signToken(payloadBase64);
    const sigBuf = Buffer.from(signature);
    const expectedBuf = Buffer.from(expectedSig);
    if (sigBuf.length !== expectedBuf.length || !timingSafeEqual(sigBuf, expectedBuf)) {
      return null;
    }

    const parsed = JSON.parse(
      Buffer.from(payloadBase64, "base64url").toString("utf8")
    ) as { sub: string; email: string; role: "owner" | "admin"; exp: number };

    if (!parsed.exp || Date.now() > parsed.exp) {
      return null;
    }

    return {
      id: parsed.sub,
      email: parsed.email,
      fullName: "Local Development Admin",
      role: parsed.role,
      mode: "local-dev",
    };
  } catch {
    return null;
  }
}

export function verifyLocalDevCredentials(email: string, password: string): boolean {
  if (isSupabaseConfigured() || process.env.NODE_ENV === "production") {
    return false;
  }

  const configuredEmail =
    process.env.ADMIN_DEV_EMAIL?.trim() || "admin@sahelifashion.local";
  const configuredPassword =
    process.env.ADMIN_DEV_PASSWORD?.trim() || "SaheliDev#2026";

  const emailMatch = email.trim().toLowerCase() === configuredEmail.toLowerCase();
  const passA = Buffer.from(password);
  const passB = Buffer.from(configuredPassword);
  const passwordMatch =
    passA.length === passB.length && timingSafeEqual(passA, passB);

  return emailMatch && passwordMatch;
}

export async function getAuthenticatedAdmin(): Promise<AdminSessionUser | null> {
  if (isSupabaseConfigured()) {
    try {
      const supabase = await createSupabaseServerClient();
      const {
        data: { user },
        error,
      } = await supabase.auth.getUser();

      if (error || !user) return null;

      const reader = process.env.SUPABASE_SERVICE_ROLE_KEY
        ? createSupabaseServiceClient()
        : supabase;

      const { data: profile, error: profileError } = await reader
        .from("admin_profiles")
        .select("id, email, full_name, role, is_active")
        .eq("id", user.id)
        .maybeSingle();

      if (profileError || !profile || !profile.is_active) {
        return null;
      }

      return {
        id: profile.id,
        email: profile.email,
        fullName: profile.full_name,
        role: profile.role === "owner" ? "owner" : "admin",
        mode: "supabase",
      };
    } catch {
      return null;
    }
  }

  if (process.env.NODE_ENV === "production") {
    return null;
  }

  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  if (!token) return null;

  return verifyLocalAdminSessionToken(token);
}

export async function setLocalAdminCookie(email: string): Promise<void> {
  const token = createLocalAdminSessionToken(email);
  const cookieStore = await cookies();
  cookieStore.set(ADMIN_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
  });
}

export async function clearLocalAdminCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(ADMIN_COOKIE_NAME);
}
