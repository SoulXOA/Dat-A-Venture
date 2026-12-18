"use client";
// /map: Chapter 1's missions, showing which are done, open or still locked.
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { PlayerBar } from "@/components/player-bar";
import { chapter, missionOrder, playableMissionIds } from "@/lib/content";
import { isUnlocked } from "@/lib/progress";
import { useProgress } from "@/lib/use-progress";

const order = missionOrder.map((m) => m.id);
const playable = new Set(playableMissionIds());

export default function MapPage() {
  const router = useRouter();
  const [progress] = useProgress();

  useEffect(() => {
    if (progress === null) router.replace("/join");
  }, [progress, router]);

  if (!progress) return <p className="p-8 text-center">Loading…</p>;

  return (
    <main className="mx-auto w-full max-w-3xl px-5 py-8">
      <PlayerBar progress={progress} />
      <h1 className="font-display text-2xl font-semibold">
        Chapter {chapter.number}: {chapter.title}
      </h1>
      <ol className="mt-4 space-y-3">
        {missionOrder.map((mission, index) => {
          const done = Boolean(progress.completed[mission.id]);
          const open = isUnlocked(order, mission.id, progress);
          const isBoss = mission.id === chapter.boss.id;
          const status = done ? "Completed" : !open ? "Locked" : playable.has(mission.id) ? "Ready" : "Coming soon";
          const body = (
            <>
              <span
                aria-hidden="true"
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full font-bold ${
                  done ? "bg-green-700 text-white" : isBoss ? "bg-ember text-xs text-white" : open ? "bg-sky text-ink" : "bg-ink/10 text-ink/50"
                }`}
              >
                {done ? "✓" : isBoss ? "Boss" : index + 1}
              </span>
              <span className="flex-1">
                <span className="block font-semibold">{mission.title}</span>
                <span className={`block text-sm ${isBoss ? "text-white/80" : "text-ink/70"}`}>{mission.objective}</span>
              </span>
              <span className="text-right text-sm font-semibold">
                <span className="block">{mission.xp} XP</span>
                <span className={`block text-xs ${isBoss ? "text-white/80" : "text-ink/70"}`}>{status}</span>
              </span>
            </>
          );
          const style = `flex items-center gap-4 rounded-xl p-4 ring-1 ${
            isBoss ? "bg-ink text-white ring-ink" : "bg-white ring-ink/10"
          } ${open ? "" : "opacity-60"}`;
          return (
            <li key={mission.id}>
              {open ? (
                <Link href={`/mission/${mission.id}`} className={`${style} hover:ring-2 hover:ring-sky`}>
                  {body}
                </Link>
              ) : (
                <div className={style}>
                  {body}
                  <span className="sr-only">Locked: finish the mission before it first.</span>
                </div>
              )}
            </li>
          );
        })}
      </ol>
    </main>
  );
}
