// Links in Supabase's emails (password reset) land here with a one-time code.
// We swap it for a session (sign-in cookies), then send the player on to
// `next`: the reset-password page, or the map.
// This works in the browser where the link was asked for; /auth/confirm
// handles links that are opened somewhere else.
import { NextResponse, type NextRequest } from "next/server";
import { safeNext } from "@/lib/safe-next";
import { accountsEnabled, createUserClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const code = searchParams.get("code");
  const next = safeNext(searchParams.get("next"));
  if (code && accountsEnabled()) {
    const supabase = await createUserClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(`${origin}${next}`);
  }
  const why = next.startsWith("/account/reset-password") ? "reset" : "confirm";
  return NextResponse.redirect(`${origin}/account?error=${why}`);
}
