import "server-only";
// Supabase clients for server code only (Server Functions and route handlers).
//  * createUserClient(): acts as the signed-in player, so Row Level Security
//    applies. Used for signing in and out and reading who is signed in.
//  * createAdminClient(): uses the secret key and bypasses Row Level Security.
//    Only the server may write attempts, completions and XP (DECISIONS.md D24).
//    The secret key must never reach the browser: it has no NEXT_PUBLIC_ prefix.
import { createServerClient } from "@supabase/ssr";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
const secretKey = process.env.SUPABASE_SECRET_KEY;

/** Accounts work only when all three settings are present (see docs/SUPABASE_SETUP.md). */
export function accountsEnabled(): boolean {
  return Boolean(url && publishableKey && secretKey);
}

export async function createUserClient(): Promise<SupabaseClient> {
  if (!url || !publishableKey) throw new Error("Supabase is not configured");
  const cookieStore = await cookies();
  return createServerClient(url, publishableKey, {
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll(cookiesToSet) {
        try {
          for (const { name, value, options } of cookiesToSet) cookieStore.set(name, value, options);
        } catch {
          // Called while rendering, where cookies are read-only. Safe to ignore:
          // Server Functions and route handlers can set them.
        }
      },
    },
  });
}

let admin: SupabaseClient | null = null;
export function createAdminClient(): SupabaseClient {
  if (!url || !secretKey) throw new Error("Supabase is not configured");
  admin ??= createClient(url, secretKey, { auth: { persistSession: false, autoRefreshToken: false } });
  return admin;
}

/** The signed-in player's id, checked with Supabase, or null for guests. */
export async function currentUserId(): Promise<string | null> {
  if (!accountsEnabled()) return null;
  const supabase = await createUserClient();
  const { data } = await supabase.auth.getUser();
  return data.user?.id ?? null;
}
