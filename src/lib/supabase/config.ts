export function isSupabaseConfigured(): boolean {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();
  return Boolean(url && anonKey && url.startsWith("https://"));
}

export function hasSupabaseServiceRole(): boolean {
  const serviceRole = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  return Boolean(isSupabaseConfigured() && serviceRole);
}

export function isLocalDevFallbackAllowed(): boolean {
  return !isSupabaseConfigured() && process.env.NODE_ENV !== "production";
}
