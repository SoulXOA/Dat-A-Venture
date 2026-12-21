"use client";
// Plays one mission: brief → questions one at a time → reward.
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { completePlay, startPlay } from "@/app/account-actions";
import { newBadges, type Badge } from "@/lib/badges";
import { checkAnswer, checkSqlAnswer, revealAnswer } from "@/app/actions";
import { career, company, contracts, missionOrder, ranks } from "@/lib/content";
import type { GradeResult } from "@/lib/grade";
import { levelFromXp, titleForLevel } from "@/lib/levels";
import { acceptOffer, completeMission, contractFor, currentRank, earnedXp, GUEST_MISSIONS, newProgress, type Progress } from "@/lib/progress";
import { preloadDatabase, runQuery } from "@/lib/sql-runner";
import type { Mission, QueryResult } from "@/lib/types";
import { track } from "@/lib/track";
import { setAccountProgress, useAccount, useProgress } from "@/lib/use-progress";
import { BadgeIcon } from "./badge-icon";
import { DataTable } from "./data-table";
import { PlayerBar } from "./player-bar";
import { QueryResultTable } from "./query-result";
import { SchemaPanel } from "./schema-panel";
import { RichText } from "./rich-text";

type Outcome = {
  xpGained: number;
  isReplay: boolean;
  earned: number;
  revealedCount: number;
  levelUp: { level: number; title: string } | null;
  promotion: { title: string; message?: string } | null;
  practiceXp: number;
  badges: Badge[];
  streak?: number;
};

const order = missionOrder.map((m) => m.id);

export function MissionPlayer({ mission, xp }: { mission: Mission; xp: number }) {
  const router = useRouter();
  const [progress, save] = useProgress();
  const account = useAccount();
  const signedIn = account?.signedIn === true;
  const [started, setStarted] = useState(false);
  // Signed-in players: the server's id for this run through the mission.
  const [playId, setPlayId] = useState<string | undefined>(undefined);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [qIndex, setQIndex] = useState(0);
  const [answer, setAnswer] = useState("");
  const [result, setResult] = useState<GradeResult | null>(null);
  const [wrongTries, setWrongTries] = useState(0);
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const [queryResult, setQueryResult] = useState<QueryResult | null>(null);
  const [queryError, setQueryError] = useState<string | null>(null);
  // Questions (by index) where the player used "Show answer": they earn no XP.
  const [revealed, setRevealed] = useState<number[]>([]);
  const [shownAnswer, setShownAnswer] = useState<string | null>(null);
  const [isChecking, startChecking] = useTransition();
  const headingRef = useRef<HTMLHeadingElement>(null);

  const isCaseFile = mission.kind === "case";
  // Not joined yet → the intro first. Casework is open to anyone straight away,
  // so a newcomer gets a guest profile on the Guided contract instead (D32).
  useEffect(() => {
    if (progress !== null) return;
    if (isCaseFile) save(acceptOffer(ranks, newProgress("Guest", career.id), contracts[0].id));
    else router.replace("/intro");
  }, [progress, router, isCaseFile, save]);

  // SQL missions: start downloading SoulMart's database straight away.
  const hasSql = mission.questions.some((q) => q.type === "sql");
  useEffect(() => {
    if (hasSql) preloadDatabase();
  }, [hasSql]);

  // Move keyboard and screen-reader focus to each new question.
  useEffect(() => {
    if (started) headingRef.current?.focus();
  }, [started, qIndex, outcome]);

  if (!progress) return <p className="p-8 text-center">Loading…</p>;

  // The player's contract decides when hints and "Show answer" appear (D22).
  const { hintAfter, revealAfter } = contractFor(contracts, progress);
  const question = mission.questions[qIndex];
  const isRevealed = shownAnswer !== null;
  const questionDone = result?.correct === true || isRevealed;
  const canReveal = !questionDone && wrongTries >= revealAfter;
  const isLast = qIndex === mission.questions.length - 1;
  const nextMissionId = order.includes(mission.id) ? order[order.indexOf(mission.id) + 1] : undefined;

  // SQL: run the query in the browser and show the result. Returns it, or null on an error.
  async function run(): Promise<QueryResult | null> {
    const outcome = await runQuery(answer);
    if (!outcome.ok) {
      setQueryResult(null);
      setQueryError(outcome.error);
      return null;
    }
    setQueryError(null);
    setQueryResult(outcome.result);
    return outcome.result;
  }

  function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!answer.trim() || isChecking) return;
    startChecking(async () => {
      let graded: GradeResult;
      if (question.type === "sql") {
        const ran = await run();
        if (!ran) {
          setResult(null);
          setWrongTries((n) => n + 1);
          return;
        }
        graded = await checkSqlAnswer(mission.id, question.id, ran, playId);
      } else {
        graded = await checkAnswer(mission.id, question.id, answer, playId);
      }
      setResult(graded);
      if (!graded.correct) setWrongTries((n) => n + 1);
      track("answer_submitted", { mission: mission.id, question: question.id, correct: graded.correct, attempt: wrongTries + 1 });
    });
  }

  function showAnswer() {
    startChecking(async () => {
      const answerKey = await revealAnswer(mission.id, question.id, playId);
      if (!answerKey.ok) return;
      setRevealed((list) => (list.includes(qIndex) ? list : [...list, qIndex]));
      setResult(null);
      setShownAnswer(answerKey.explanation);
      if (answerKey.type === "choice") setAnswer(answerKey.optionId);
      else if (answerKey.type === "sql") {
        setAnswer(answerKey.query);
        const ran = await runQuery(answerKey.query);
        if (ran.ok) {
          setQueryError(null);
          setQueryResult(ran.result);
        }
      } else setAnswer(answerKey.value);
    });
  }

  function onCtrlEnter(event: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) {
      event.preventDefault();
      event.currentTarget.form?.requestSubmit();
    }
  }

  function next() {
    if (!progress) return;
    if (!isLast) {
      const nextQuestion = mission.questions[qIndex + 1];
      setQIndex(qIndex + 1);
      setAnswer(nextQuestion.starter ?? "");
      setQueryResult(null);
      setQueryError(null);
      setResult(null);
      setWrongTries(0);
      setShownAnswer(null);
      return;
    }
    const before = progress;
    const finish = (after: Progress, xpGained: number, isReplay: boolean, earned: number, practiceXp = 0) => {
      const levelBefore = levelFromXp(before.xp);
      const levelAfter = levelFromXp(after.xp);
      const rankBefore = currentRank(ranks, before);
      const rankAfter = currentRank(ranks, after);
      track("mission_completed", { mission: mission.id, xp: xpGained, replay: isReplay, revealed: revealed.length });
      if (levelAfter > levelBefore) track("level_increased", { level: levelAfter });
      setOutcome({
        xpGained,
        isReplay,
        earned,
        revealedCount: revealed.length,
        levelUp: levelAfter > levelBefore ? { level: levelAfter, title: titleForLevel(levelAfter) } : null,
        promotion: rankAfter !== rankBefore ? { title: rankAfter, message: ranks.find((r) => r.title === rankAfter)?.message } : null,
        practiceXp,
        badges: newBadges(before, after),
        streak: after.streak?.current,
      });
    };

    if (signedIn) {
      // The database checks every answer of this play and awards the XP.
      startChecking(async () => {
        const result = playId ? await completePlay(playId, mission.id) : null;
        if (!result?.progress) {
          setSaveError("We couldn't save this mission. Check your connection and press Finish again.");
          return;
        }
        setSaveError(null);
        setAccountProgress(result.progress);
        finish(result.progress, result.xpGained, result.isReplay, result.xpEarned, result.practiceXp);
      });
      return;
    }

    const earned = earnedXp(xp, mission.questions.length, revealed.length);
    const done = completeMission(progress, mission.id, earned);
    save(done.progress);
    finish(done.progress, done.xpGained, done.isReplay, earned);
  }

  function start() {
    const begin = () => {
      setAnswer(mission.questions[0].starter ?? "");
      setStarted(true);
      track("mission_started", { mission: mission.id });
    };
    if (!signedIn) return begin();
    startChecking(async () => {
      const id = await startPlay(mission.id);
      if (!id) {
        setSaveError("We couldn't start this mission. Check your connection and try again.");
        return;
      }
      setSaveError(null);
      setPlayId(id);
      begin();
    });
  }

  const needsAccount = account?.accountsEnabled === true && !signedIn && !GUEST_MISSIONS.includes(mission.id);

  return (
    <main className="mx-auto w-full max-w-3xl px-5 py-8">
      <PlayerBar progress={progress} />

      <p className="text-sm font-semibold uppercase tracking-widest text-ember">
        {isCaseFile ? "Casework" : `Mission ${order.indexOf(mission.id) + 1}`} · {xp} XP
      </p>
      <h1 className="mt-1 font-display text-3xl font-bold">{mission.title}</h1>

      {outcome ? (
        <section aria-labelledby="done" className="mt-6 rounded-2xl bg-white p-6 ring-1 ring-sky/30">
          <h2 id="done" ref={headingRef} tabIndex={-1} className="font-display text-2xl font-semibold">
            {isCaseFile ? "Case closed!" : "Mission complete!"}
          </h2>
          {outcome.xpGained > 0 ? (
            <p className="mt-2 text-3xl font-bold text-ember">+{outcome.xpGained} XP</p>
          ) : outcome.practiceXp > 0 ? (
            <p className="mt-2 text-3xl font-bold text-ember">+{outcome.practiceXp} XP</p>
          ) : outcome.isReplay ? (
            <p className="mt-2">Good practice. You already earned this mission&apos;s XP, so your XP stays the same.</p>
          ) : (
            <p className="mt-2">No XP this time, because you used Show answer on every question.</p>
          )}
          {outcome.revealedCount > 0 && (
            <p className="mt-2 text-sm">
              You used Show answer on {outcome.revealedCount} question{outcome.revealedCount === 1 ? "" : "s"}, so this play was
              worth {outcome.earned} of {xp} XP. Replay the mission and solve them yourself to earn the rest.
            </p>
          )}
          {outcome.practiceXp > 0 && (
            <p className="mt-2">
              <strong>Daily Practice done.</strong> Replaying a mission earns {outcome.practiceXp} XP once a day.
            </p>
          )}
          {outcome.streak !== undefined && outcome.streak > 0 && (
            <p className="mt-2">
              {outcome.streak}-day streak. Come back tomorrow to keep it going.
            </p>
          )}
          {outcome.badges.map((badge) => (
            <p key={badge.id} className="mt-3 flex items-center gap-3 rounded-xl bg-mist p-3 ring-1 ring-sky">
              <BadgeIcon id={badge.id} />
              <span>
                <span className="block text-sm uppercase tracking-widest text-ink/70">New badge</span>
                <span className="font-semibold">{badge.title}</span>
              </span>
            </p>
          ))}
          {outcome.levelUp && (
            <p className="mt-3 font-semibold">
              Level up! You&apos;re now level {outcome.levelUp.level}, {outcome.levelUp.title}.
            </p>
          )}
          {outcome.promotion && (
            <div className="mt-3 rounded-xl bg-ink p-4 font-semibold text-white">
              <span className="block text-sm uppercase tracking-widest text-sky">Promoted: {outcome.promotion.title}</span>
              <span className="mt-1 block">
                {company.manager}: &ldquo;{outcome.promotion.message ?? `Great work. You're promoted to ${outcome.promotion.title}!`}&rdquo;
              </span>
              <Link href="/offer" className="mt-3 inline-block rounded-lg bg-ember px-5 py-2 text-sm text-white">
                See your new job offer
              </Link>
            </div>
          )}
          {mission.id === "boss01" && (
            <div className="mt-4 rounded-xl bg-ember/10 p-4 ring-1 ring-ember/40">
              <p className="font-display text-xl font-semibold">Chapter 1 complete!</p>
              <p className="mt-1">
                You&apos;ve gone from intern to Data Analyst at {company.name}. Chapter 2 is being written: replay any mission for
                Daily Practice until it arrives.
              </p>
            </div>
          )}
          <div className="mt-6 flex flex-wrap gap-3">
            {nextMissionId && (
              <Link href={`/mission/${nextMissionId}`} className="rounded-lg bg-ember px-6 py-3 font-semibold text-white">
                Next mission
              </Link>
            )}
            <Link href={isCaseFile ? "/casework" : "/map"} className="rounded-lg px-6 py-3 font-semibold ring-1 ring-ink/20">
              {isCaseFile ? "Back to Casework" : "Back to the map"}
            </Link>
          </div>
        </section>
      ) : !started ? (
        <section aria-label="Mission brief" className="mt-6 space-y-6">
          <div className="rounded-2xl bg-white p-6 ring-1 ring-sky/30">
            <p className="text-sm font-semibold text-ink/70">From {mission.from ?? `${company.manager}, your manager`}</p>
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
          {mission.moreData?.map((table) => <DataTable key={table.caption} data={table} />)}
          {mission.tables && <SchemaPanel tables={mission.tables} />}
          {needsAccount ? (
            <div className="rounded-2xl bg-ink p-5 text-white">
              <p className="font-semibold">Create a free account to play this mission</p>
              <p className="mt-1 text-sm text-white/80">
                Guests can play Missions 1 and 2. An account saves your progress on any device, and your first two missions
                come with you.
              </p>
              <Link href="/account" className="mt-4 inline-block rounded-lg bg-ember px-6 py-3 font-semibold text-white">
                Create my account
              </Link>
            </div>
          ) : (
            <button
              type="button"
              onClick={start}
              disabled={isChecking || account === undefined}
              className="rounded-lg bg-ember px-6 py-3 font-semibold text-white disabled:opacity-50"
            >
              {isChecking ? "Starting…" : "Start the challenge"}
            </button>
          )}
          {saveError && <p role="alert" className="text-sm text-orange-900">{saveError}</p>}
        </section>
      ) : (
        <section aria-label="Challenge" className="mt-6 space-y-6">
          {mission.data && <DataTable data={mission.data} />}
          {mission.moreData?.map((table) => <DataTable key={table.caption} data={table} />)}
          {question.type === "sql" && mission.tables && <SchemaPanel tables={mission.tables} />}
          <form onSubmit={submit} className="rounded-2xl bg-white p-6 ring-1 ring-ink/10">
            <p className="text-sm text-ink/70">
              {isCaseFile ? "Step" : "Question"} {qIndex + 1} of {mission.questions.length}
            </p>
            {question.guide && (
              <aside className="mt-3 rounded-xl border-l-4 border-sky bg-mist p-4 text-sm leading-relaxed">
                <p className="font-semibold">How an analyst approaches this</p>
                <p className="mt-1"><RichText text={question.guide} /></p>
              </aside>
            )}
            <h2 ref={headingRef} tabIndex={-1} className="mt-1 font-display text-xl font-semibold">
              {question.prompt}
            </h2>

            {question.type === "choice" ? (
              <fieldset className="mt-4 space-y-2" disabled={questionDone}>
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
            ) : question.type === "sql" ? (
              <div className="mt-4">
                <label htmlFor="answer" className="text-sm font-semibold">
                  Your SQL query
                </label>
                <textarea
                  id="answer"
                  rows={5}
                  spellCheck={false}
                  autoCapitalize="off"
                  autoComplete="off"
                  value={answer}
                  onChange={(e) => setAnswer(e.target.value)}
                  onKeyDown={onCtrlEnter}
                  readOnly={questionDone}
                  className="mt-1 block w-full rounded-xl bg-ink p-4 font-mono text-sm text-white ring-1 ring-ink/25 focus:ring-2 focus:ring-sky focus:outline-none"
                />
                <p className="mt-1 text-xs text-ink/60">Tip: press Ctrl + Enter to check.</p>
                {!questionDone && (
                  <button
                    type="button"
                    onClick={() => startChecking(async () => void (await run()))}
                    disabled={!answer.trim() || isChecking}
                    className="mt-3 rounded-lg px-5 py-2 text-sm font-semibold ring-1 ring-ink/25 disabled:opacity-50"
                  >
                    Run without checking
                  </button>
                )}
                <div className="mt-4">
                  {queryError && (
                    <p className="rounded-xl bg-orange-50 p-3 text-sm ring-1 ring-ember/40">
                      <strong>SQL error:</strong> {queryError}
                    </p>
                  )}
                  {queryResult && <QueryResultTable result={queryResult} />}
                </div>
              </div>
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
                  disabled={questionDone}
                  className="mt-1 block w-full max-w-xs rounded-xl px-4 py-3 ring-1 ring-ink/25 focus:ring-2 focus:ring-sky focus:outline-none"
                />
              </div>
            )}

            <div aria-live="polite" className="mt-4">
              {!result && queryError && wrongTries >= hintAfter && (
                <p className="text-sm">
                  <strong>Hint:</strong> {question.hint}
                </p>
              )}
              {result?.correct === true && (
                <div className="rounded-xl bg-green-50 p-4 ring-1 ring-green-700/30">
                  <p className="font-semibold text-green-800">✓ Correct</p>
                  <p className="mt-1">{result.explanation}</p>
                </div>
              )}
              {isRevealed && (
                <div className="rounded-xl bg-mist p-4 ring-1 ring-sky">
                  <p className="font-semibold">Here&apos;s the answer</p>
                  <p className="mt-1">{shownAnswer}</p>
                  <p className="mt-2 text-sm text-ink/70">No XP for this question. Read it through, then carry on.</p>
                </div>
              )}
              {result?.correct === false && !isRevealed && (
                <div className="rounded-xl bg-orange-50 p-4 ring-1 ring-ember/40">
                  <p className="font-semibold text-orange-900">✗ Not yet</p>
                  <p className="mt-1">{result.feedback}</p>
                  {wrongTries >= hintAfter && (
                    <p className="mt-2 text-sm">
                      <strong>Hint:</strong> {question.hint}
                    </p>
                  )}
                </div>
              )}
            </div>

            <div className="mt-5">
              {questionDone ? (
                // Separate keys stop React reusing this button as the submit button
                // below, which would submit the next question's starter query.
                <button
                  key="next"
                  type="button"
                  onClick={next}
                  disabled={isChecking}
                  className="rounded-lg bg-ember px-6 py-3 font-semibold text-white disabled:opacity-50"
                >
                  {isChecking && isLast ? "Saving…" : isLast ? (isCaseFile ? "Finish the case" : "Finish mission") : isCaseFile ? "Next step" : "Next question"}
                </button>
              ) : (
                <button
                  key="submit"
                  type="submit"
                  disabled={!answer.trim() || isChecking}
                  className="rounded-lg bg-ink px-6 py-3 font-semibold text-white disabled:opacity-50"
                >
                  {isChecking ? "Checking…" : result ? "Try again" : "Check answer"}
                </button>
              )}
              {canReveal && (
                <button
                  key="reveal"
                  type="button"
                  onClick={showAnswer}
                  disabled={isChecking}
                  className="ml-3 rounded-lg px-5 py-3 text-sm font-semibold ring-1 ring-ink/25 disabled:opacity-50"
                >
                  Show answer (no XP)
                </button>
              )}
            </div>
            {saveError && (
              <p role="alert" className="mt-3 text-sm text-orange-900">
                {saveError}
              </p>
            )}
          </form>
        </section>
      )}
    </main>
  );
}
