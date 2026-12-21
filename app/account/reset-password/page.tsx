"use client";
// /account/reset-password: where a password-reset email link lands. The link
// has already signed the player in, so they just choose a new password.
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { updatePassword } from "@/app/account-actions";
import { refreshPlayer, useAccount } from "@/lib/use-progress";

const field = "mt-1 block w-full rounded-xl bg-white px-4 py-3 ring-1 ring-ink/25 focus:ring-2 focus:ring-sky focus:outline-none";

export default function ResetPasswordPage() {
  const router = useRouter();
  const account = useAccount();
  const [message, setMessage] = useState<string | null>(null);
  const [busy, startBusy] = useTransition();

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const password = String(form.get("password") ?? "");
    if (password !== String(form.get("confirm") ?? "")) {
      setMessage("The two passwords don't match.");
      return;
    }
    startBusy(async () => {
      const result = await updatePassword(password);
      if (!result.ok) {
        setMessage(result.message);
        return;
      }
      await refreshPlayer();
      router.push("/map");
    });
  }

  return (
    <main className="mx-auto w-full max-w-md px-5 py-12">
      <h1 className="font-display text-3xl font-bold">Choose a new password</h1>
      {account === undefined ? (
        <p className="mt-4">Loading…</p>
      ) : !account.signedIn ? (
        <>
          <p className="mt-3">This reset link has expired or was already used. Reset links work once, for one hour.</p>
          <Link href="/account?mode=forgot" className="mt-6 inline-block rounded-lg bg-ember px-6 py-3 font-semibold text-white">
            Send me a new link
          </Link>
        </>
      ) : (
        <form onSubmit={submit} className="mt-6 space-y-4">
          <p>
            For <strong>{account.email}</strong>.
          </p>
          <div>
            <label htmlFor="password" className="font-semibold">
              New password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              required
              minLength={8}
              maxLength={72}
              autoComplete="new-password"
              aria-describedby="password-help"
              className={field}
            />
            <p id="password-help" className="mt-1 text-sm text-ink/70">
              At least 8 characters.
            </p>
          </div>
          <div>
            <label htmlFor="confirm" className="font-semibold">
              Type it again
            </label>
            <input id="confirm" name="confirm" type="password" required minLength={8} maxLength={72} autoComplete="new-password" className={field} />
          </div>
          {message && (
            <p role="alert" className="text-sm text-orange-900">
              {message}
            </p>
          )}
          <button type="submit" disabled={busy} className="rounded-lg bg-ember px-6 py-3 font-semibold text-white disabled:opacity-50">
            {busy ? "Saving…" : "Save my new password"}
          </button>
        </form>
      )}
    </main>
  );
}
