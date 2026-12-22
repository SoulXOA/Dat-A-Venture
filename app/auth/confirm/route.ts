// Email links that carry a token_hash (set in Supabase's email templates, see
// docs/SUPABASE_SETUP.md) land here. Unlike /auth/callback, they work even when
// opened on another device or in an email app's own browser.
import type { EmailOtpType } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";
import { safeNext } from "@/lib/safe-next";
import { accountsEnabled, createUserClient } from "@/lib/supabase/server";

const TYPES: EmailOtpType[] = ["recovery", "email", "signup", "magiclink", "email_change", "invite"];

export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type") as EmailOtpType | null;
  const next = safeNext(searchParams.get("next"), type === "recovery" ? "/account/reset-password" : "/map");
  if (tokenHash && type && TYPES.includes(type) && accountsEnabled()) {
    const supabase = await createUserClient();
    const { error } = await supabase.auth.verifyOtp({ type, token_hash: tokenHash });
    if (!error) return NextResponse.redirect(`${origin}${next}`);
  }
  return NextResponse.redirect(`${origin}/account?error=${type === "recovery" ? "reset" : "confirm"}`);
}
