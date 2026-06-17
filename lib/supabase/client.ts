"use client";

import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";
import { SUPABASE_ANON_KEY, SUPABASE_URL, isSupabaseConfigured } from "./env";

let cached: SupabaseClient | null = null;

/**
 * Browser-side Supabase client (singleton). Returns null when env vars are
 * missing so Phase 1 can run locally without a configured Supabase project —
 * persistence then falls back to localStorage via the slot store.
 *
 * The client is intentionally untyped here — query results are cast at each
 * call site to keep the strict-generic dance of @supabase/supabase-js out of
 * our application code. The canonical row types live in ./types.
 */
export function getSupabaseBrowser(): SupabaseClient | null {
  if (!isSupabaseConfigured) return null;
  if (!cached) {
    cached = createBrowserClient(SUPABASE_URL, SUPABASE_ANON_KEY);
  }
  return cached;
}

/**
 * Ensures the user has at least an anonymous session. No-op if Supabase
 * isn't configured. Returns the auth user id (or null).
 */
export async function ensureAnonymousSession(): Promise<string | null> {
  const supabase = getSupabaseBrowser();
  if (!supabase) return null;
  const { data: existing } = await supabase.auth.getSession();
  if (existing.session?.user) return existing.session.user.id;
  const { data, error } = await supabase.auth.signInAnonymously();
  if (error) {
    console.warn("[supabase] anonymous sign-in failed:", error.message);
    return null;
  }
  return data.user?.id ?? null;
}
