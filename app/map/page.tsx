"use client";
// /map: Chapter 1's missions. All are open; the next one in order is highlighted.
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { PlayerBar } from "@/components/player-bar";
import { chapter, missionOrder, playableMissionIds } from "@/lib/content";
import { recommendedNext } from "@/lib/progress";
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
  const next = recommendedNext(order, progress);

  return (
    <main className="mx-auto w-full max-w-3xl px-5 py-8">
      <PlayerBar progress={progress} />
      <h1 className="font-display text-2xl font-semibold">
        Chapter {chapter.number}: {chapter.title}
      </h1>
      <p className="mt-1 text-ink/80">
        Play in order for the full story, or jump to any mission if you already know the skill.
      </p>
      <ol className="mt-4 space-y-3">
        {missionOrder.map((mission, index) => {
          const done = Boolean(progress.completed[mission.id]);
          const isNext = mission.id === next;
          const isBoss = mission.id === chapter.boss.id;
          const status = !playable.has(mission.id)
            ? "Coming soon"
            : done
              ? "Completed"
              : isNext
                ? "Next up"
                : "Ready";
          return (
            <li key={mission.id}>
              <Link
                href={`/mission/${mission.id}`}
                aria-current={isNext ? "step" : undefined}
                className={`flex items-center gap-4 rounded-xl p-4 hover:ring-2 hover:ring-sky ${
                  isBoss ? "bg-ink text-white" : "bg-white"
                } ${isNext ? "ring-2 ring-ember" : "ring-1 ring-ink/10"}`}
              >
                <span
                  aria-hidden="true"
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full font-bold ${
                    done ? "bg-green-700 text-white" : isBoss ? "bg-ember text-xs text-white" : "bg-sky text-ink"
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
                  <span
                    className={`block text-xs ${isNext ? (isBoss ? "text-ember" : "text-orange-800") : isBoss ? "text-white/80" : "text-ink/70"}`}
                  >
                    {status}
                  </span>
                </span>
              </Link>
            </li>
          );
        })}
      </ol>
    </main>
  );
}
