"use client";
import Link from "next/link";
import { useAccount, useProgress } from "@/lib/use-progress";

// New players go to the 3D intro; returning players go straight to their map.
export function StartButton() {
  const [progress] = useProgress();
  const account = useAccount();
  const returning = Boolean(progress);
  return (
    <>
      <Link
        href={returning ? "/map" : "/intro"}
        className="mt-5 inline-block rounded-lg bg-ember px-6 py-3 font-semibold text-white hover:bg-ember/90 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ink"
      >
        {returning ? "Back to work" : "Start your first day"}
      </Link>
      {account?.accountsEnabled && !account.signedIn && (
        <p className="mt-3 text-sm">
          Already have an account?{" "}
          <Link href="/account?mode=login" className="font-semibold underline">
            Log in
          </Link>
        </p>
      )}
    </>
  );
}
