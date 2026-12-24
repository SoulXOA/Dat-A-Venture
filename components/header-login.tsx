"use client";
import Link from "next/link";
import { useAccount } from "@/lib/use-progress";

// "Log in" beside "Start free" in the home page header. Signed-in players see "My account" instead.
export function HeaderLogin() {
  const account = useAccount();
  if (!account?.accountsEnabled) return null;
  return (
    <Link
      href={account.signedIn ? "/account" : "/account?mode=login"}
      className="rounded-lg border border-white/40 px-4 py-2 text-sm font-semibold text-white hover:bg-white/10"
    >
      {account.signedIn ? "My account" : "Log in"}
    </Link>
  );
}
