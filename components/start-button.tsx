"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { signOut } from "@/app/account-actions";
import { clearGuestSave, refreshPlayer, useAccount, useProgress } from "@/lib/use-progress";

// New players go to the 3D intro; returning players go straight to their map.
export function StartButton() {
  const router = useRouter();
  const [progress] = useProgress();
  const account = useAccount();
  const [busy, startBusy] = useTransition();
  const returning = Boolean(progress);

  // TEMPORARY, for testing (Soul, 21 Dec): lets a returning player watch the
  // intro again from the start. Logs out (the account's progress is kept on
  // the server) and clears this browser's guest save. Remove before v0.1
  // (BACKLOG B39).
  function startOver() {
    startBusy(async () => {
      if (account?.signedIn) await signOut();
      clearGuestSave();
      await refreshPlayer();
      router.push("/intro");
    });
  }

  return (
    <>
      <Link
        href={returning ? "/map" : "/intro"}
        className="mt-5 inline-block rounded-full bg-ember px-6 py-3 font-semibold text-white hover:bg-ember/90 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ink"
      >
        {returning ? "Back to work" : "Start your first day"}
      </Link>
      <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm">
        {account?.accountsEnabled && !account.signedIn && (
          <span>
            Already have an account?{" "}
            <Link href="/account" className="font-semibold underline">
              Log in
            </Link>
          </span>
        )}
        {returning && (
          <button type="button" onClick={startOver} disabled={busy} className="font-semibold underline disabled:opacity-50">
            {busy ? "Starting over…" : "Start over from the intro (test)"}
          </button>
        )}
      </p>
    </>
  );
}
