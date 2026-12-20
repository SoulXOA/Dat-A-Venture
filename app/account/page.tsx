"use client";
// /account: create an account, log in, log out or delete the account.
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState, useTransition } from "react";
import { deleteAccount, signIn, signOut, signUp } from "@/app/account-actions";
import { clearGuestSave, guestSave, refreshPlayer, useAccount } from "@/lib/use-progress";

export default function AccountPage() {
  return (
    <main className="mx-auto w-full max-w-md px-5 py-12">
      <Link href="/map" className="text-sm font-semibold text-ink/70 hover:underline">
        ← Back to the map
      </Link>
      <Suspense>
        <Account />
      </Suspense>
    </main>
  );
}

const field = "mt-1 block w-full rounded-xl bg-white px-4 py-3 ring-1 ring-ink/25 focus:ring-2 focus:ring-sky focus:outline-none";
const primary = "rounded-full bg-ember px-6 py-3 font-semibold text-white disabled:opacity-50";

function Account() {
  const router = useRouter();
  const params = useSearchParams();
  const account = useAccount();
  const [mode, setMode] = useState<"create" | "login">("create");
  const [message, setMessage] = useState<string | null>(
    params.get("error") === "confirm" ? "That confirmation link didn't work or has expired. Try logging in." : null,
  );
  const [checkEmail, setCheckEmail] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [busy, startBusy] = useTransition();

  if (account === undefined) return <p className="mt-8">Loading…</p>;

  if (!account.accountsEnabled) {
    return (
      <>
        <h1 className="mt-4 font-display text-3xl font-bold">Accounts are coming soon</h1>
        <p className="mt-3">For now your progress is saved in this browser.</p>
      </>
    );
  }

  if (account.signedIn) {
    return (
      <>
        <h1 className="mt-4 font-display text-3xl font-bold">Your account</h1>
        <p className="mt-3">
          Signed in as <strong>{account.email}</strong>. Your progress is saved to your account, so you can carry on from
          any device.
        </p>
        <button
          type="button"
          disabled={busy}
          onClick={() =>
            startBusy(async () => {
              await signOut();
              await refreshPlayer();
              router.push("/");
            })
          }
          className="mt-6 rounded-full px-6 py-3 font-semibold ring-1 ring-ink/25 disabled:opacity-50"
        >
          Log out
        </button>

        <section aria-labelledby="delete" className="mt-12 rounded-2xl bg-white p-5 ring-1 ring-ember/40">
          <h2 id="delete" className="font-display text-xl font-semibold">
            Delete my account
          </h2>
          <p className="mt-2 text-sm">
            This permanently deletes your account, your answers, your XP and your progress. It can&apos;t be undone.
          </p>
          <label className="mt-3 flex items-start gap-2 text-sm">
            <input
              type="checkbox"
              checked={confirmDelete}
              onChange={(e) => setConfirmDelete(e.target.checked)}
              className="mt-0.5 h-4 w-4 accent-ember"
            />
            I understand that everything will be deleted.
          </label>
          <button
            type="button"
            disabled={!confirmDelete || busy}
            onClick={() =>
              startBusy(async () => {
                const ok = await deleteAccount();
                if (!ok) {
                  setMessage("We couldn't delete your account. Please try again.");
                  return;
                }
                await refreshPlayer();
                router.push("/");
              })
            }
            className="mt-4 rounded-full bg-orange-800 px-5 py-2 text-sm font-semibold text-white disabled:opacity-50"
          >
            Delete my account
          </button>
          {message && (
            <p role="alert" className="mt-3 text-sm text-orange-900">
              {message}
            </p>
          )}
        </section>
      </>
    );
  }

  if (checkEmail) {
    return (
      <>
        <h1 className="mt-4 font-display text-3xl font-bold">Check your email</h1>
        <p className="mt-3">
          We&apos;ve sent a link to <strong>{checkEmail}</strong>. Click it to confirm your account, and you&apos;ll come
          straight back to your map. It can take a minute; check your spam folder too.
        </p>
      </>
    );
  }

  const guest = guestSave();

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const email = String(form.get("email") ?? "").trim();
    const password = String(form.get("password") ?? "");
    startBusy(async () => {
      const result =
        mode === "create" ? await signUp(email, password, String(form.get("name") ?? ""), guestSave()) : await signIn(email, password);
      if (!result.ok) {
        setMessage(result.message);
        return;
      }
      setMessage(null);
      if (mode === "create") clearGuestSave();
      if (result.needsConfirmation) {
        setCheckEmail(email);
        return;
      }
      await refreshPlayer();
      router.push("/map");
    });
  }

  return (
    <>
      <h1 className="mt-4 font-display text-3xl font-bold">{mode === "create" ? "Create your free account" : "Log in"}</h1>
      <p className="mt-2 text-ink/80">
        {mode === "create"
          ? guest
            ? "Save your progress and unlock every mission. Your character, offer and Missions 1–2 come with you."
            : "Save your progress and unlock every mission."
          : "Welcome back. Your progress is waiting."}
      </p>

      <form onSubmit={submit} className="mt-6 space-y-4">
        {mode === "create" && (
          <div>
            <label htmlFor="name" className="font-semibold">
              What should we call you?
            </label>
            <input id="name" name="name" required maxLength={40} defaultValue={guest?.name ?? ""} autoComplete="nickname" className={field} />
          </div>
        )}
        <div>
          <label htmlFor="email" className="font-semibold">
            Email
          </label>
          <input id="email" name="email" type="email" required autoComplete="email" className={field} />
        </div>
        <div>
          <label htmlFor="password" className="font-semibold">
            Password
          </label>
          <input
            id="password"
            name="password"
            type="password"
            required
            minLength={mode === "create" ? 8 : undefined}
            maxLength={72}
            autoComplete={mode === "create" ? "new-password" : "current-password"}
            aria-describedby={mode === "create" ? "password-help" : undefined}
            className={field}
          />
          {mode === "create" && (
            <p id="password-help" className="mt-1 text-sm text-ink/70">
              At least 8 characters.
            </p>
          )}
        </div>
        {message && (
          <p role="alert" className="text-sm text-orange-900">
            {message}
          </p>
        )}
        <button type="submit" disabled={busy} className={primary}>
          {busy ? "Please wait…" : mode === "create" ? "Create my account" : "Log in"}
        </button>
      </form>

      <p className="mt-6 text-sm">
        {mode === "create" ? "Already have an account? " : "New here? "}
        <button
          type="button"
          onClick={() => {
            setMode(mode === "create" ? "login" : "create");
            setMessage(null);
          }}
          className="font-semibold text-ink underline"
        >
          {mode === "create" ? "Log in" : "Create an account"}
        </button>
      </p>
      <p className="mt-8 text-xs text-ink/70">
        We store your email, the name you choose, and your game progress, only to run your account. You can delete it all at
        any time from this page.
      </p>
    </>
  );
}
