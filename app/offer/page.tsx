"use client";
// /offer: SoulMart's job offer. New players see their intern offer; after each
// promotion the player gets a new offer for their new rank. Higher pay means
// less help during missions (DECISIONS.md D22). Salaries are fictional.
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { InternAvatar } from "@/components/intern-avatar";
import { company, contracts, ladder, ranks } from "@/lib/content";
import { acceptOffer, contractFor, currentRank, needsOffer, salaryFor } from "@/lib/progress";
import { track } from "@/lib/track";
import { useProgress } from "@/lib/use-progress";

const money = (n: number) => `$${n.toLocaleString("en-AU")}`;

export default function OfferPage() {
  const router = useRouter();
  const [progress, save] = useProgress();
  const [choice, setChoice] = useState<string | null>(null);

  useEffect(() => {
    if (progress === null) router.replace("/intro");
  }, [progress, router]);

  if (!progress) return <p className="p-8 text-center">Loading…</p>;

  const rank = currentRank(ranks, progress);
  const pending = needsOffer(ranks, progress);
  const isPromotion = pending && progress.contract !== undefined;
  const current = contractFor(contracts, progress);
  const selected = choice ?? current.id;

  function accept(event: React.FormEvent) {
    event.preventDefault();
    if (!progress) return;
    // The first offer is where every new player, guest or signed-up, starts their career.
    if (!progress.contract) track("career_selected", { career: progress.careerId, goal: progress.goal ?? "", contract: selected });
    save(acceptOffer(ranks, progress, selected));
    router.push("/map");
  }

  // Already signed for this rank: show the contract, read-only.
  if (!pending) {
    return (
      <main className="mx-auto w-full max-w-xl px-5 py-12">
        <h1 className="font-display text-3xl font-bold">Your contract</h1>
        <p className="mt-4">
          {rank} at {company.name}, on the <strong>{current.name}</strong> contract:{" "}
          <strong>{money(salaryFor(ladder, rank, current))}</strong> a year (game money).
        </p>
        <p className="mt-2 text-ink/80">{current.summary}</p>
        <p className="mt-2 text-sm text-ink/70">You can choose a new contract at your next promotion.</p>
        <Link href="/map" className="mt-6 inline-block rounded-full bg-ember px-6 py-3 font-semibold text-white">
          Back to the map
        </Link>
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-2xl px-5 py-10">
      <article className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-sky/30 sm:p-8">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-widest text-ember">{company.name}</p>
            <h1 className="mt-1 font-display text-3xl font-bold">{isPromotion ? "Your promotion offer" : "Your job offer"}</h1>
          </div>
          {progress.avatar && <InternAvatar variant={progress.avatar} size={96} className="shrink-0" />}
        </div>

        <div className="mt-5 space-y-3 leading-relaxed">
          <p>Dear {progress.name},</p>
          <p>
            {isPromotion
              ? `Congratulations on your promotion. We'd like to confirm you as ${rank}. As before, you choose your contract: more pay comes with less help, because we'll expect you to work more things out yourself.`
              : `We're pleased to offer you the position of ${rank} in our Business Intelligence team. Choose the contract that suits you: more pay comes with less help, because we'll expect you to work more things out yourself.`}
          </p>
          <p>
            Kind regards,
            <br />
            {company.manager}
          </p>
        </div>

        <form onSubmit={accept} className="mt-6">
          <fieldset>
            <legend className="font-semibold">Choose your contract</legend>
            <div className="mt-2 space-y-2">
              {contracts.map((c) => (
                <label
                  key={c.id}
                  className="flex cursor-pointer items-start gap-3 rounded-xl p-4 ring-1 ring-ink/15 has-[:checked]:bg-mist has-[:checked]:ring-2 has-[:checked]:ring-sky has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-ink"
                >
                  <input
                    type="radio"
                    name="contract"
                    value={c.id}
                    checked={selected === c.id}
                    onChange={() => setChoice(c.id)}
                    className="mt-1 h-4 w-4 accent-ember"
                  />
                  <span className="flex-1">
                    <span className="flex flex-wrap items-baseline justify-between gap-2">
                      <span className="font-semibold">{c.name}</span>
                      <span className="font-display text-lg font-bold">{money(salaryFor(ladder, rank, c))} a year</span>
                    </span>
                    <span className="block text-sm">{c.summary}</span>
                    <span className="block text-sm text-ink/70">{c.pitch}</span>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
          <p className="mt-3 text-sm text-ink/70">
            XP is the same on every contract. Salaries are fictional game money, not real pay.
          </p>
          <button type="submit" className="mt-5 rounded-full bg-ember px-6 py-3 font-semibold text-white">
            Accept offer
          </button>
        </form>
      </article>
    </main>
  );
}
