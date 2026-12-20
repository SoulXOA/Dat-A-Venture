"use client";
// /join: choose a name, a character, a career and a goal, then read the job offer.
import { useRouter } from "next/navigation";
import { useState } from "react";
import { InternAvatar } from "@/components/intern-avatar";
import { career, company, ladder } from "@/lib/content";
import { PATHWAYS } from "@/lib/pathways";
import { newProgress, type Avatar, type Pathway } from "@/lib/progress";
import { useProgress } from "@/lib/use-progress";

const comingSoon = ["Business Analyst", "Data Engineer", "Data Scientist"];
const characters: { id: Avatar; label: string }[] = [
  { id: "woman", label: "Woman" },
  { id: "man", label: "Man" },
];
// Goals start above the first promotion, so there's something to aim for.
const goals = ladder.slice(2);

export default function JoinPage() {
  const router = useRouter();
  const [, save] = useProgress();
  const [name, setName] = useState("");
  const [avatar, setAvatar] = useState<Avatar>("woman");
  const [goal, setGoal] = useState(goals[goals.length - 1].title);
  const [pathway, setPathway] = useState<Pathway>("corporate");

  function join(event: React.FormEvent) {
    event.preventDefault();
    if (!name.trim()) return;
    save(newProgress(name, career.id, { avatar, goal, pathway }));
    router.push("/offer");
  }

  const radioCard =
    "flex cursor-pointer items-center gap-3 rounded-xl bg-white p-4 ring-1 ring-ink/15 has-[:checked]:ring-2 has-[:checked]:ring-sky has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-ink";

  return (
    <main className="mx-auto w-full max-w-xl px-5 py-12">
      <p className="text-sm font-semibold uppercase tracking-widest text-ember">Analyst Quest</p>
      <h1 className="mt-2 font-display text-3xl font-bold">Join {company.name}</h1>

      <form onSubmit={join} className="mt-8 space-y-8">
        <div>
          <label htmlFor="name" className="font-semibold">
            What should we call you?
          </label>
          <input
            id="name"
            required
            maxLength={40}
            autoComplete="nickname"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="mt-2 block w-full rounded-xl bg-white px-4 py-3 ring-1 ring-ink/25 focus:ring-2 focus:ring-sky focus:outline-none"
          />
          <p className="mt-1 text-sm text-ink/70">A first name or nickname is plenty. It stays on this device.</p>
        </div>

        <fieldset>
          <legend className="font-semibold">Choose your character</legend>
          <div className="mt-2 grid grid-cols-2 gap-3">
            {characters.map((c) => (
              <label key={c.id} className={`${radioCard} flex-col`}>
                <InternAvatar variant={c.id} size={110} />
                <span className="flex items-center gap-2">
                  <input
                    type="radio"
                    name="avatar"
                    value={c.id}
                    checked={avatar === c.id}
                    onChange={() => setAvatar(c.id)}
                    className="h-4 w-4 accent-ember"
                  />
                  <span className="font-semibold">{c.label}</span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend className="font-semibold">Choose your pathway</legend>
          <div className="mt-2 space-y-2">
            {(Object.keys(PATHWAYS) as Pathway[]).map((p) => (
              <label key={p} className={radioCard}>
                <input
                  type="radio"
                  name="pathway"
                  value={p}
                  checked={pathway === p}
                  onChange={() => setPathway(p)}
                  className="h-4 w-4 accent-ember"
                />
                <span>
                  <span className="font-semibold">{PATHWAYS[p].label}</span>: {PATHWAYS[p].company}
                  <span className="block text-sm text-ink/70">{PATHWAYS[p].blurb}</span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend className="font-semibold">Choose your career</legend>
          <div className="mt-2 space-y-2">
            <label className="flex items-center gap-3 rounded-xl bg-white p-4 ring-2 ring-sky">
              <input type="radio" name="career" value={career.id} defaultChecked className="h-4 w-4 accent-ember" />
              <span>
                <span className="font-semibold">{career.name}</span>
                <span className="block text-sm text-ink/70">Start as a {career.startingRank} at {company.name}</span>
              </span>
            </label>
            {comingSoon.map((title) => (
              <label key={title} className="flex items-center gap-3 rounded-xl bg-white/60 p-4 text-ink/60 ring-1 ring-ink/10">
                <input type="radio" name="career" disabled className="h-4 w-4" />
                <span>
                  {title} <span className="text-sm">(coming soon)</span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend className="font-semibold">Where do you want to reach on the corporate ladder?</legend>
          <p className="mt-1 text-sm text-ink/70">
            Everyone starts as a {career.startingRank}. Chapter 1 takes you to Data Analyst; later chapters go higher.
          </p>
          <div className="mt-2 space-y-2">
            {goals.map((rung) => (
              <label key={rung.title} className={radioCard}>
                <input
                  type="radio"
                  name="goal"
                  value={rung.title}
                  checked={goal === rung.title}
                  onChange={() => setGoal(rung.title)}
                  className="h-4 w-4 accent-ember"
                />
                <span className="flex-1 font-semibold">{rung.title}</span>
                <span className="text-sm text-ink/70">from ${rung.salary.toLocaleString("en-AU")}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <button type="submit" className="rounded-full bg-ember px-6 py-3 font-semibold text-white">
          See my job offer
        </button>
      </form>
    </main>
  );
}
