"use client";
// /map: Chapter 1's missions as a path. All are open; the next one in order is
// highlighted, and the player's intern walks along the path to it.
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useLayoutEffect, useRef } from "react";
import { InternAvatar } from "@/components/intern-avatar";
import { OfficeBackdrop } from "@/components/office-backdrop";
import { PlayerBar } from "@/components/player-bar";
import { chapter, missionOrder, playableMissionIds, ranks } from "@/lib/content";
import { avatars, needsOffer, recommendedNext } from "@/lib/progress";
import { badges } from "@/lib/badges";
import { useAccount, useProgress } from "@/lib/use-progress";

const order = missionOrder.map((m) => m.id);
const playable = new Set(playableMissionIds());
// Where the intern stood last time, so it can walk from there to the next mission.
const LAST_STOP_KEY = "analyst-quest.map-stop";
const AVATAR_SIZE = 64;

export default function MapPage() {
  const router = useRouter();
  const [progress, save] = useProgress();
  const account = useAccount();
  const listRef = useRef<HTMLOListElement>(null);
  const walkerRef = useRef<HTMLDivElement>(null);

  const needsFirstOffer = progress ? needsOffer(ranks, progress) && !progress.contract : false;
  useEffect(() => {
    if (progress === null) router.replace("/intro");
    else if (needsFirstOffer) router.replace("/offer");
  }, [progress, needsFirstOffer, router]);

  const next = progress ? recommendedNext(order, progress) : undefined;
  const stop = next ? order.indexOf(next) : order.length - 1;
  const hasAvatar = Boolean(progress?.avatar);
  const ready = Boolean(progress) && !needsFirstOffer;

  // Place the intern beside its mission, walking there from the last stop.
  // This moves the element directly (no React state), measured from the page.
  useLayoutEffect(() => {
    const list = listRef.current;
    const walker = walkerRef.current;
    if (!list || !walker) return;
    const topFor = (index: number) => {
      const item = list.children[index] as HTMLElement | undefined;
      return item ? item.offsetTop + item.offsetHeight / 2 - AVATAR_SIZE / 2 - 6 : 0;
    };
    const place = () => {
      walker.style.transitionDuration = "0ms";
      walker.style.top = `${topFor(stop)}px`;
    };

    const savedText = window.sessionStorage.getItem(LAST_STOP_KEY);
    const saved = savedText === null ? stop : Number(savedText);
    window.sessionStorage.setItem(LAST_STOP_KEY, String(stop));
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let timer: number | undefined;
    if (!reduceMotion && Number.isInteger(saved) && saved >= 0 && saved !== stop) {
      const ms = Math.min(2400, 700 + 300 * Math.abs(stop - saved));
      walker.style.transitionDuration = "0ms";
      walker.style.top = `${topFor(saved)}px`;
      walker.getBoundingClientRect(); // apply the start position before moving
      walker.style.transitionDuration = `${ms}ms`;
      walker.style.top = `${topFor(stop)}px`;
      walker.dataset.walking = "true";
      timer = window.setTimeout(() => (walker.dataset.walking = "false"), ms);
    } else {
      place();
    }
    window.addEventListener("resize", place);
    return () => {
      window.removeEventListener("resize", place);
      window.clearTimeout(timer);
    };
  }, [stop, hasAvatar, ready]);

  if (!progress || needsFirstOffer) return <p className="p-8 text-center">Loading…</p>;
  const promoted = needsOffer(ranks, progress);

  return (
    <main className="mx-auto w-full max-w-3xl px-5 py-8">
      <OfficeBackdrop />
      <PlayerBar progress={progress} />
      <h1 className="font-display text-2xl font-semibold">
        Chapter {chapter.number}: {chapter.title}
      </h1>
      <p className="mt-1 text-ink/80">
        Play in order for the full story, or jump to any mission if you already know the skill.
      </p>

      {promoted && (
        <p className="mt-4 rounded-xl bg-ink p-4 text-white">
          You&apos;ve been promoted.{" "}
          <Link href="/offer" className="font-semibold text-sky underline">
            Review your new job offer
          </Link>
        </p>
      )}

      {progress.completed[chapter.boss.id] && (
        <div className="mt-4 rounded-xl bg-white p-4 ring-2 ring-ember">
          <p className="font-display text-lg font-semibold">Chapter 1 complete. Chapter 2 is coming soon!</p>
          <p className="mt-1 text-sm">
            {account?.signedIn
              ? "Replay any mission for Daily Practice: 5 XP once a day, and it keeps your streak going."
              : "Replay any mission to sharpen your skills while you wait."}
          </p>
        </div>
      )}

      {!progress.avatar && (
        <div className="mt-4 rounded-xl bg-white p-4 ring-1 ring-sky">
          <p className="font-semibold">New: choose your intern character</p>
          <div className="mt-2 flex gap-3">
            {avatars.map((a) => (
              <button
                key={a}
                type="button"
                onClick={() => save({ ...progress, avatar: a })}
                className="flex items-center gap-2 rounded-full px-4 py-2 font-semibold ring-1 ring-ink/25 hover:ring-sky"
              >
                <InternAvatar variant={a} size={36} />
                {a === "man" ? "Man" : "Woman"}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="relative mt-4">
        {/* The path the intern walks along */}
        <div aria-hidden="true" className="absolute top-6 bottom-6 left-7 w-1 -translate-x-1/2 rounded-full border-l-4 border-dashed border-sky/60" />
        {progress.avatar && (
          <div
            ref={walkerRef}
            data-walking="false"
            aria-hidden="true"
            className="pointer-events-none absolute left-0 z-10 flex w-14 justify-center transition-[top] ease-in-out"
          >
            <InternAvatar variant={progress.avatar} size={AVATAR_SIZE} />
          </div>
        )}
      <ol ref={listRef} className="space-y-3">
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
            <li key={mission.id} className="flex items-center gap-2">
              <span aria-hidden="true" className="relative flex w-14 shrink-0 justify-center">
                <span className={`h-4 w-4 rounded-full ring-4 ring-mist ${done ? "bg-green-700" : isNext ? "bg-ember" : "bg-sky"}`} />
              </span>
              <Link
                href={`/mission/${mission.id}`}
                aria-current={isNext ? "step" : undefined}
                className={`flex flex-1 items-center gap-4 rounded-xl p-4 hover:ring-2 hover:ring-sky ${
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
      </div>

      <section aria-labelledby="badges" className="mt-10">
        <h2 id="badges" className="font-display text-xl font-semibold">
          Badges
        </h2>
        <ul className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {badges.map((badge) => {
            const has = badge.earned(progress);
            return (
              <li
                key={badge.id}
                className={`rounded-xl p-3 text-center ${has ? "bg-white ring-2 ring-sky" : "bg-white/60 text-ink/70 ring-1 ring-ink/10"}`}
              >
                <span aria-hidden="true" className={`block text-3xl ${has ? "" : "opacity-40 grayscale"}`}>
                  {badge.icon}
                </span>
                <span className="mt-1 block font-semibold">{badge.title}</span>
                <span className="block text-xs">{has ? "Earned" : badge.howTo}</span>
              </li>
            );
          })}
        </ul>
      </section>
    </main>
  );
}
