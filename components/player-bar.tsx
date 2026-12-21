"use client";
import Link from "next/link";
import { contracts, ladder, ranks } from "@/lib/content";
import { levelProgress, titleForLevel } from "@/lib/levels";
import { contractFor, currentRank, salaryFor, type Progress } from "@/lib/progress";
import { useAccount } from "@/lib/use-progress";
import { InternAvatar } from "./intern-avatar";

// The strip at the top of the game: who you are, your rank, level and XP.
export function PlayerBar({ progress }: { progress: Progress }) {
  const { level, into, needed, fraction } = levelProgress(progress.xp);
  const rank = currentRank(ranks, progress);
  const account = useAccount();
  const salary = progress.contract ? salaryFor(ladder, rank, contractFor(contracts, progress)) : null;
  return (
    <header className="mb-8 rounded-2xl bg-ink p-5 text-white">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div className="flex flex-wrap items-baseline gap-x-5 gap-y-1">
          <Link href="/" className="font-display text-lg font-bold tracking-tight">
            Dat-A <span className="text-sky">Venture</span>
          </Link>
          <nav aria-label="Game" className="flex gap-4 text-sm text-white/80">
            <Link href="/map" className="hover:text-white">
              Missions
            </Link>
            <Link href="/casework" className="hover:text-white">
              Casework
            </Link>
            <Link href="/resources" className="hover:text-white">
              Resources
            </Link>
          </nav>
        </div>
        <div className="flex items-center gap-3">
          {progress.avatar && (
            <span className="rounded-full bg-white/10 p-1">
              <InternAvatar variant={progress.avatar} size={40} />
            </span>
          )}
          <p className="text-sm text-white/80">
            {progress.name} · <span className="font-semibold text-white">{rank}</span>
            {salary !== null && (
              <Link href="/offer" className="block text-xs text-white/80 hover:underline">
                ${salary.toLocaleString("en-AU")} a year (game money)
              </Link>
            )}
          </p>
        </div>
      </div>
      <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-white/70">
        <span>
          {progress.goal && (
            <>
              Goal: <span className="font-semibold text-white">{progress.goal}</span>
            </>
          )}
          {progress.streak && progress.streak.current > 0 && (
            <span className="ml-3 font-semibold text-white">
              {progress.streak.current}-day streak{progress.streak.playedToday ? "" : " (play today to keep it)"}
            </span>
          )}
        </span>
        {account?.accountsEnabled &&
          (account.signedIn ? (
            <Link href="/account" className="font-semibold text-white hover:underline">
              My account
            </Link>
          ) : (
            <Link href="/account" className="rounded-lg bg-ember px-3 py-1 font-semibold text-white">
              Save my progress
            </Link>
          ))}
      </div>
      <div className="mt-4 flex items-center justify-between text-sm">
        <span>
          Level {level} · {titleForLevel(level)}
        </span>
        <span>{progress.xp} XP</span>
      </div>
      <div
        className="mt-2 h-3 overflow-hidden rounded-full bg-white/15"
        role="progressbar"
        aria-label={`Level ${level} progress`}
        aria-valuemin={0}
        aria-valuemax={needed}
        aria-valuenow={into}
      >
        <div className="h-full rounded-full bg-ember" style={{ width: `${Math.round(fraction * 100)}%` }} />
      </div>
      <p className="mt-1 text-xs text-white/70">
        {needed - into} XP to level {level + 1}
      </p>
    </header>
  );
}
