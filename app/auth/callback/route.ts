// The link in Supabase's "confirm your email" message lands here. We swap the
// one-time code for a session (sign-in cookies), then send the player to the map.
import { NextResponse, type NextRequest } from "next/server";
import { accountsEnabled, createUserClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const code = searchParams.get("code");
  if (code && accountsEnabled()) {
    const supabase = await createUserClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(`${origin}/map`);
  }
  return NextResponse.redirect(`${origin}/account?error=confirm`);
}
