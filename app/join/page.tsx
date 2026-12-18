"use client";
// /join: choose a name and a career, then head to the mission map.
import { useRouter } from "next/navigation";
import { useState } from "react";
import { career, company } from "@/lib/content";
import { newProgress } from "@/lib/progress";
import { useProgress } from "@/lib/use-progress";

const comingSoon = ["Business Analyst", "Data Engineer", "Data Scientist"];

export default function JoinPage() {
  const router = useRouter();
  const [, save] = useProgress();
  const [name, setName] = useState("");

  function join(event: React.FormEvent) {
    event.preventDefault();
    if (!name.trim()) return;
    save(newProgress(name, career.id));
    router.push("/map");
  }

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

        <button type="submit" className="rounded-full bg-ember px-6 py-3 font-semibold text-white">
          Start my first day
        </button>
      </form>
    </main>
  );
}
