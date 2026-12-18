"use client";
// Plays one mission: brief → questions one at a time → reward.
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { checkAnswer } from "@/app/actions";
import { company, missionOrder, ranks } from "@/lib/content";
import type { GradeResult } from "@/lib/grade";
import { levelFromXp, titleForLevel } from "@/lib/levels";
import { completeMission, currentRank, isUnlocked } from "@/lib/progress";
import type { Mission } from "@/lib/types";
import { useProgress } from "@/lib/use-progress";
import { DataTable } from "./data-table";
import { PlayerBar } from "./player-bar";
import { RichText } from "./rich-text";

type Outcome = {
  xpGained: number;
  isReplay: boolean;
  levelUp: { level: number; title: string } | null;
  promotion: string | null;
};

const order = missionOrder.map((m) => m.id);

export function MissionPlayer({ mission, xp }: { mission: Mission; xp: number }) {
  const router = useRouter();
  const [progress, save] = useProgress();
  const [started, setStarted] = useState(false);
  const [qIndex, setQIndex] = useState(0);
  const [answer, setAnswer] = useState("");
  const [result, setResult] = useState<GradeResult | null>(null);
  const [wrongTries, setWrongTries] = useState(0);
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const [isChecking, startChecking] = useTransition();
  const headingRef = useRef<HTMLHeadingElement>(null);

  const locked = progress ? !isUnlocked(order, mission.id, progress) : false;

  // Not joined yet → join screen. Mission still locked → back to the map.
  useEffect(() => {
    if (progress === null) router.replace("/join");
    else if (locked) router.replace("/map");
  }, [progress, locked, router]);

  // Move keyboard and screen-reader focus to each new question.
  useEffect(() => {
    if (started) headingRef.current?.focus();
  }, [started, qIndex, outcome]);

  if (!progress || locked) return <p className="p-8 text-center">Loading…</p>;

  const question = mission.questions[qIndex];
  const isLast = qIndex === mission.questions.length - 1;
  const nextMissionId = order[order.indexOf(mission.id) + 1];

  function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!answer.trim() || isChecking) return;
    startChecking(async () => {
      const graded = await checkAnswer(mission.id, question.id, answer);
      setResult(graded);
      if (!graded.correct) setWrongTries((n) => n + 1);
    });
  }

  function next() {
    if (!progress) return;
    if (!isLast) {
      setQIndex(qIndex + 1);
      setAnswer("");
      setResult(null);
      setWrongTries(0);
      return;
    }
    const before = { level: levelFromXp(progress.xp), rank: currentRank(ranks, progress) };
    const done = completeMission(progress, mission.id, xp);
    const after = { level: levelFromXp(done.progress.xp), rank: currentRank(ranks, done.progress) };
    save(done.progress);
    setOutcome({
      xpGained: done.xpGained,
      isReplay: done.isReplay,
      levelUp: after.level > before.level ? { level: after.level, title: titleForLevel(after.level) } : null,
      promotion: after.rank !== before.rank ? after.rank : null,
    });
  }

  return (
    <main className="mx-auto w-full max-w-3xl px-5 py-8">
      <PlayerBar progress={progress} />

      <p className="text-sm font-semibold uppercase tracking-widest text-ember">
        Mission {order.indexOf(mission.id) + 1} · {xp} XP
      </p>
      <h1 className="mt-1 font-display text-3xl font-bold">{mission.title}</h1>

      {outcome ? (
        <section aria-labelledby="done" className="mt-6 rounded-2xl bg-white p-6 ring-1 ring-sky/30">
          <h2 id="done" ref={headingRef} tabIndex={-1} className="font-display text-2xl font-semibold">
            Mission complete!
          </h2>
          {outcome.isReplay ? (
            <p className="mt-2">Good practice. You already earned the XP for this mission, so your XP stays the same.</p>
          ) : (
            <p className="mt-2 text-3xl font-bold text-ember">+{outcome.xpGained} XP</p>
          )}
          {outcome.levelUp && (
            <p className="mt-3 font-semibold">
              Level up! You&apos;re now level {outcome.levelUp.level}, {outcome.levelUp.title}.
            </p>
          )}
          {outcome.promotion && (
            <p className="mt-3 rounded-xl bg-ink p-4 font-semibold text-white">
              {company.manager}: &ldquo;Great work. You&apos;re promoted to {outcome.promotion}!&rdquo;
            </p>
          )}
          <div className="mt-6 flex flex-wrap gap-3">
            {nextMissionId && (
              <Link href={`/mission/${nextMissionId}`} className="rounded-full bg-ember px-6 py-3 font-semibold text-white">
                Next mission
              </Link>
            )}
            <Link href="/map" className="rounded-full px-6 py-3 font-semibold ring-1 ring-ink/20">
              Back to the map
            </Link>
          </div>
        </section>
      ) : !started ? (
        <section aria-label="Mission brief" className="mt-6 space-y-6">
          <div className="rounded-2xl bg-white p-6 ring-1 ring-sky/30">
            <p className="text-sm font-semibold text-ink/70">From {company.manager}, your manager</p>
            <p className="mt-2 leading-relaxed">{mission.scenario}</p>
          </div>
          <div>
            <h2 className="font-display text-xl font-semibold">What you&apos;ll learn</h2>
            <p className="mt-1">{mission.objective}</p>
          </div>
          <div className="space-y-3 leading-relaxed">
            {mission.explanation.map((paragraph, i) => (
              <p key={i}>
                <RichText text={paragraph} />
              </p>
            ))}
          </div>
          {mission.data && <DataTable data={mission.data} />}
          <button
            type="button"
            onClick={() => setStarted(true)}
            className="rounded-full bg-ember px-6 py-3 font-semibold text-white"
          >
            Start the challenge
          </button>
        </section>
      ) : (
        <section aria-label="Challenge" className="mt-6 space-y-6">
          {mission.data && <DataTable data={mission.data} />}
          <form onSubmit={submit} className="rounded-2xl bg-white p-6 ring-1 ring-ink/10">
            <p className="text-sm text-ink/70">
              Question {qIndex + 1} of {mission.questions.length}
            </p>
            <h2 ref={headingRef} tabIndex={-1} className="mt-1 font-display text-xl font-semibold">
              {question.prompt}
            </h2>

            {question.type === "choice" ? (
              <fieldset className="mt-4 space-y-2" disabled={result?.correct}>
                <legend className="sr-only">Choose one answer</legend>
                {question.options!.map((option) => (
                  <label
                    key={option.id}
                    className="flex cursor-pointer items-center gap-3 rounded-xl p-3 ring-1 ring-ink/15 has-[:checked]:bg-mist has-[:checked]:ring-2 has-[:checked]:ring-sky"
                  >
                    <input
                      type="radio"
                      name={question.id}
                      value={option.id}
                      checked={answer === option.id}
                      onChange={() => setAnswer(option.id)}
                      className="h-4 w-4 accent-ember"
                    />
                    {option.label}
                  </label>
                ))}
              </fieldset>
            ) : (
              <div className="mt-4">
                <label htmlFor="answer" className="text-sm font-semibold">
                  Your answer
                </label>
                <input
                  id="answer"
                  type="text"
                  inputMode={question.type === "number" ? "decimal" : "text"}
                  autoComplete="off"
                  value={answer}
                  onChange={(e) => setAnswer(e.target.value)}
                  disabled={result?.correct}
                  className="mt-1 block w-full max-w-xs rounded-xl px-4 py-3 ring-1 ring-ink/25 focus:ring-2 focus:ring-sky focus:outline-none"
                />
              </div>
            )}

            <div aria-live="polite" className="mt-4">
              {result?.correct === true && (
                <div className="rounded-xl bg-green-50 p-4 ring-1 ring-green-700/30">
                  <p className="font-semibold text-green-800">✓ Correct</p>
                  <p className="mt-1">{result.explanation}</p>
                </div>
              )}
              {result?.correct === false && (
                <div className="rounded-xl bg-orange-50 p-4 ring-1 ring-ember/40">
                  <p className="font-semibold text-orange-900">✗ Not yet</p>
                  <p className="mt-1">{result.feedback}</p>
                  {wrongTries >= 1 && (
                    <p className="mt-2 text-sm">
                      <strong>Hint:</strong> {question.hint}
                    </p>
                  )}
                </div>
              )}
            </div>

            <div className="mt-5">
              {result?.correct ? (
                <button type="button" onClick={next} className="rounded-full bg-ember px-6 py-3 font-semibold text-white">
                  {isLast ? "Finish mission" : "Next question"}
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={!answer.trim() || isChecking}
                  className="rounded-full bg-ink px-6 py-3 font-semibold text-white disabled:opacity-50"
                >
                  {isChecking ? "Checking…" : result ? "Try again" : "Check answer"}
                </button>
              )}
            </div>
          </form>
        </section>
      )}
    </main>
  );
}
