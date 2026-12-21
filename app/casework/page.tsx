// /casework: real-world cases players can open straight away (DECISIONS.md D32).
// Each case is a mission file with kind "case" and a guide on every step.
import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { cases, caseworkIntro, casesComingSoon } from "@/lib/content";

export const metadata = { title: "Casework · Dat-A Venture" };

export default function CaseworkPage() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto w-full max-w-5xl px-5 py-12">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-ember">Casework</p>
        <h1 className="mt-3 font-display text-4xl font-bold tracking-tight">Real problems, worked step by step</h1>
        <p className="mt-4 max-w-2xl text-lg leading-relaxed text-ink/80">{caseworkIntro}</p>

        <ol className="mt-10 space-y-4">
          {cases.map((c, i) => (
            <li key={c.id}>
              <article className="grid gap-6 rounded-2xl bg-white p-6 ring-1 ring-line sm:grid-cols-[1fr_auto] sm:items-center">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-ink/60">
                    Case {i + 1} · {c.level} · about {c.minutes} minutes · {c.xp} XP
                  </p>
                  <h2 className="mt-2 font-display text-2xl font-semibold">{c.title}</h2>
                  <p className="mt-2 text-ink/80">{c.objective}</p>
                  <ul aria-label="Skills" className="mt-4 flex flex-wrap gap-2">
                    {c.skills.map((s) => (
                      <li key={s} className="rounded-md bg-mist px-2 py-1 text-xs font-medium ring-1 ring-line">
                        {s}
                      </li>
                    ))}
                  </ul>
                  <p className="mt-4 text-xs text-ink/60">Case designed by {c.designer}</p>
                </div>
                <Link
                  href={`/mission/${c.id}`}
                  className="rounded-lg bg-ember px-6 py-3 text-center font-semibold text-white hover:bg-ember/90"
                >
                  Open the case
                </Link>
              </article>
            </li>
          ))}
          {casesComingSoon.map((c) => (
            <li key={c.title} className="rounded-2xl bg-white/60 p-6 ring-1 ring-line">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-ink/50">Coming soon</p>
              <h2 className="mt-2 font-display text-xl font-semibold text-ink/80">{c.title}</h2>
              <p className="mt-1 text-ink/70">{c.objective}</p>
            </li>
          ))}
        </ol>

        <section aria-labelledby="how-cases" className="mt-14 grid gap-6 sm:grid-cols-3">
          <h2 id="how-cases" className="sr-only">
            How a case works
          </h2>
          {[
            ["The brief", "A stakeholder explains the problem in their own words, gut feelings included."],
            ["Guided steps", "Each step starts with how an analyst approaches it, then asks you to do it: choose, calculate or query."],
            ["A recommendation", "You finish with a decision you could put in front of a manager, with its limits stated honestly."],
          ].map(([title, body]) => (
            <div key={title}>
              <h3 className="font-display text-lg font-semibold">{title}</h3>
              <p className="mt-1 text-sm leading-relaxed text-ink/80">{body}</p>
            </div>
          ))}
        </section>
      </main>
    </>
  );
}
