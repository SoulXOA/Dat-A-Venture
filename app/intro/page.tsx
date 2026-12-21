"use client";
// /intro: the 3D first day. Choose a character, then a start-up or a big
// corporation, walk in, meet HR, choose a goal and a contract, get a staff
// badge, sit at the desk, and the computer screen becomes the journey map.
// The 3D drawing is in components/intro/world.ts and loads only on this page.
// Every choice is an ordinary form below the scene, so it works by keyboard
// and screen reader; "Skip the 3D intro" goes to the plain form at /join.
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { IntroWorld } from "@/components/intro/world";
import { career, contracts, ladder, ranks } from "@/lib/content";
import { acceptOffer, newProgress, salaryFor, type Avatar, type Pathway } from "@/lib/progress";
import { PATHWAYS } from "@/lib/pathways";
import { track } from "@/lib/track";
import { useProgress } from "@/lib/use-progress";

type Step = "loading" | "who" | "pathway" | "moving" | "goal" | "career" | "offer" | "done";

const HR_NAME = "Priya Nair";
const comingSoon = ["Business Analyst", "Data Engineer", "Data Scientist"];
const goals = ladder.slice(2);
const money = (n: number) => `$${n.toLocaleString("en-AU")}`;


export default function IntroPage() {
  const router = useRouter();
  const [progress, save] = useProgress();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const worldRef = useRef<IntroWorld | null>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const reduced = useRef(false);

  const [step, setStep] = useState<Step>("loading");
  const [loaded, setLoaded] = useState(0);
  const [fade, setFade] = useState(false);
  const [name, setName] = useState("");
  const [avatar, setAvatar] = useState<Avatar>("woman");
  const [pathway, setPathway] = useState<Pathway>("corporate");
  const [goal, setGoal] = useState(goals[goals.length - 1].title);
  const [contract, setContract] = useState(contracts[0].id);

  // Returning players already have a desk.
  useEffect(() => {
    if (progress && step === "loading") router.replace("/map");
  }, [progress, step, router]);

  // Start the 3D world, or fall back to the plain form if this device can't draw it.
  useEffect(() => {
    let cancelled = false;
    reduced.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    import("@/components/intro/world").then(({ IntroWorld, canUse3d }) => {
      if (cancelled || !canvasRef.current) return;
      if (!canUse3d()) {
        router.replace("/join");
        return;
      }
      try {
        const world = new IntroWorld(canvasRef.current, reduced.current);
        world.start();
        worldRef.current = world;
        // The realistic characters (about 2 MB) load only here. If they fail,
        // the simple ones drawn in code stand in.
        world
          .load((f) => !cancelled && setLoaded(f))
          .catch(() => {})
          .finally(() => {
            if (cancelled) return;
            world.chooseCharacter("woman");
            setStep("who");
          });
      } catch {
        router.replace("/join");
      }
    });
    return () => {
      cancelled = true;
      worldRef.current?.dispose();
      worldRef.current = null;
    };
  }, [router]);

  // Move keyboard and screen-reader focus to each new question.
  useEffect(() => {
    if (step !== "loading" && step !== "moving" && step !== "done") headingRef.current?.focus();
  }, [step]);

  const fadeTo = (on: boolean) =>
    new Promise<void>((resolve) => {
      setFade(on);
      setTimeout(resolve, reduced.current ? 0 : 550);
    });

  function pickAvatar(a: Avatar) {
    setAvatar(a);
    worldRef.current?.chooseCharacter(a);
  }

  async function confirmWho(event: React.FormEvent) {
    event.preventDefault();
    if (!name.trim() || !worldRef.current) return;
    setStep("moving");
    await worldRef.current.showPathways(avatar);
    worldRef.current.highlightPathway(pathway);
    setStep("pathway");
  }

  function pickPathway(p: Pathway) {
    setPathway(p);
    worldRef.current?.highlightPathway(p);
  }

  async function confirmPathway(event: React.FormEvent) {
    event.preventDefault();
    const world = worldRef.current;
    if (!world) return;
    setStep("moving");
    await world.walkIn(pathway);
    await fadeTo(true);
    const meeting = world.meetHr();
    await fadeTo(false);
    await meeting;
    setStep("goal");
  }

  function confirmGoal(event: React.FormEvent) {
    event.preventDefault();
    setStep("career");
  }

  async function confirmCareer(event: React.FormEvent) {
    event.preventDefault();
    setStep("moving");
    await worldRef.current?.openOffer();
    setStep("offer");
  }

  async function acceptContract(event: React.FormEvent) {
    event.preventDefault();
    const world = worldRef.current;
    if (!world) return;
    setStep("moving");
    track("career_selected", { career: career.id, goal, contract, pathway });
    await world.signOffer();
    await fadeTo(true);
    const desk = world.goToDesk();
    await fadeTo(false);
    await desk;
    await world.zoomIntoScreen();
    setStep("done");
    await fadeTo(true);
    // Save last, so the "returning player" check above doesn't cut the scene short.
    save(acceptOffer(ranks, newProgress(name, career.id, { avatar, goal, pathway }), contract));
    router.push("/map");
  }

  const company = PATHWAYS[pathway].company;
  const startRank = career.startingRank;
  const card =
    "flex cursor-pointer items-center gap-3 rounded-xl bg-white p-3 ring-1 ring-ink/15 has-[:checked]:bg-mist has-[:checked]:ring-2 has-[:checked]:ring-sky has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-ink";
  const button = "rounded-full bg-ember px-6 py-3 font-semibold text-white hover:bg-ember/90 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ink";
  const heading = "font-display text-xl font-bold outline-none sm:text-2xl";

  return (
    <main className="fixed inset-0 overflow-hidden bg-sky/30">
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" aria-hidden="true" />

      <div
        className={`pointer-events-none absolute inset-0 bg-mist transition-opacity duration-500 motion-reduce:duration-0 ${fade || step === "loading" ? "opacity-100" : "opacity-0"}`}
        aria-hidden="true"
      />
      {step === "loading" && (
        <div className="absolute inset-0 grid place-items-center">
          <div className="w-64 text-center">
            <p className="font-semibold">Opening the doors…</p>
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-white ring-1 ring-ink/10" role="progressbar" aria-label="Loading the 3D intro" aria-valuenow={Math.round(loaded * 100)} aria-valuemin={0} aria-valuemax={100}>
              <div className="h-full bg-ember transition-[width]" style={{ width: `${Math.round(loaded * 100)}%` }} />
            </div>
          </div>
        </div>
      )}

      <Link
        href="/join"
        className="absolute top-3 right-3 rounded-full bg-white/90 px-4 py-2 text-sm font-semibold shadow-sm ring-1 ring-ink/10 focus-visible:outline-3 focus-visible:outline-ink"
      >
        Skip the 3D intro
      </Link>

      <p className="sr-only" aria-live="polite">
        {step === "moving" ? "The scene is moving. Your next question is coming." : ""}
      </p>

      {step !== "loading" && step !== "moving" && step !== "done" && (
        <section className="absolute inset-x-0 bottom-0 max-h-[58vh] overflow-y-auto rounded-t-3xl bg-white/95 p-5 shadow-[0_-8px_30px_rgba(16,34,58,0.15)] backdrop-blur sm:inset-x-auto sm:right-6 sm:bottom-6 sm:max-h-[80vh] sm:w-[26rem] sm:rounded-3xl">
          {step === "who" && (
            <form onSubmit={confirmWho} className="space-y-4">
              <p className="text-sm font-semibold uppercase tracking-widest text-ember">Dat-A Venture · Day 1</p>
              <h1 ref={headingRef} tabIndex={-1} className={heading}>
                Your first day starts here
              </h1>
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
                  className="mt-1 block w-full rounded-xl bg-white px-4 py-2.5 ring-1 ring-ink/25 focus:ring-2 focus:ring-sky focus:outline-none"
                />
              </div>
              <fieldset>
                <legend className="font-semibold">Choose your character</legend>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  {(["woman", "man"] as Avatar[]).map((a) => (
                    <label key={a} className={card}>
                      <input type="radio" name="avatar" checked={avatar === a} onChange={() => pickAvatar(a)} className="h-4 w-4 accent-ember" />
                      <span className="font-semibold">{a === "woman" ? "Woman" : "Man"}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
              <button type="submit" className={button}>
                Choose where to work
              </button>
            </form>
          )}

          {step === "pathway" && (
            <form onSubmit={confirmPathway} className="space-y-4">
              <h2 ref={headingRef} tabIndex={-1} className={heading}>
                Choose your pathway
              </h2>
              <fieldset>
                <legend className="sr-only">Pathway</legend>
                <div className="space-y-2">
                  {(Object.keys(PATHWAYS) as Pathway[]).map((p) => (
                    <label key={p} className={`${card} items-start`}>
                      <input type="radio" name="pathway" checked={pathway === p} onChange={() => pickPathway(p)} className="mt-1 h-4 w-4 accent-ember" />
                      <span>
                        <span className="font-semibold">{PATHWAYS[p].label}</span>
                        <span className="text-sm text-ink/70">: {PATHWAYS[p].company}</span>
                        <span className="block text-sm text-ink/80">{PATHWAYS[p].blurb}</span>
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>
              <p className="text-sm text-ink/70">Both pathways play the same missions. It changes where your story happens.</p>
              <button type="submit" className={button}>
                Walk in
              </button>
            </form>
          )}

          {step === "goal" && (
            <form onSubmit={confirmGoal} className="space-y-4">
              <p className="text-sm font-semibold text-ink/70">
                {HR_NAME}, People &amp; Culture, {company}
              </p>
              <h2 ref={headingRef} tabIndex={-1} className={heading}>
                “Welcome, {name.trim()}! Where do you see yourself here?”
              </h2>
              <fieldset>
                <legend className="text-sm text-ink/80">Everyone starts as a {startRank}. Chapter 1 takes you to Data Analyst.</legend>
                <div className="mt-2 space-y-2">
                  {goals.map((rung) => (
                    <label key={rung.title} className={card}>
                      <input type="radio" name="goal" checked={goal === rung.title} onChange={() => setGoal(rung.title)} className="h-4 w-4 accent-ember" />
                      <span className="flex-1 font-semibold">{rung.title}</span>
                      <span className="text-sm text-ink/70">from {money(rung.salary)}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
              <button type="submit" className={button}>
                That&apos;s my goal
              </button>
            </form>
          )}

          {step === "career" && (
            <form onSubmit={confirmCareer} className="space-y-4">
              <p className="text-sm font-semibold text-ink/70">{HR_NAME}</p>
              <h2 ref={headingRef} tabIndex={-1} className={heading}>
                “Great ambition. Which career would you like to start in?”
              </h2>
              <fieldset>
                <legend className="sr-only">Career</legend>
                <div className="space-y-2">
                  <label className={card}>
                    <input type="radio" name="career" defaultChecked className="h-4 w-4 accent-ember" />
                    <span>
                      <span className="font-semibold">{career.name}</span>
                      <span className="block text-sm text-ink/70">Start as a {startRank}</span>
                    </span>
                  </label>
                  {comingSoon.map((title) => (
                    <label key={title} className="flex items-center gap-3 rounded-xl bg-white/60 p-3 text-ink/60 ring-1 ring-ink/10">
                      <input type="radio" name="career" disabled className="h-4 w-4" />
                      <span>
                        {title} <span className="text-sm">(coming soon)</span>
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>
              <button type="submit" className={button}>
                See the offer
              </button>
            </form>
          )}

          {step === "offer" && (
            <form onSubmit={acceptContract} className="space-y-4">
              <p className="text-sm font-semibold text-ink/70">{HR_NAME}</p>
              <h2 ref={headingRef} tabIndex={-1} className={heading}>
                “Here&apos;s your offer: {startRank}. Pick your contract.”
              </h2>
              <p className="text-sm text-ink/80">More pay comes with less help, because you&apos;ll be expected to work more out yourself.</p>
              <fieldset>
                <legend className="sr-only">Contract</legend>
                <div className="space-y-2">
                  {contracts.map((c) => (
                    <label key={c.id} className={`${card} items-start`}>
                      <input type="radio" name="contract" checked={contract === c.id} onChange={() => setContract(c.id)} className="mt-1 h-4 w-4 accent-ember" />
                      <span className="flex-1">
                        <span className="flex flex-wrap items-baseline justify-between gap-2">
                          <span className="font-semibold">{c.name}</span>
                          <span className="font-display font-bold">{money(salaryFor(ladder, startRank, c))} a year</span>
                        </span>
                        <span className="block text-sm">{c.summary}</span>
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>
              <p className="text-xs text-ink/70">XP is the same on every contract. Salaries are game money, not real pay.</p>
              <button type="submit" className={button}>
                Sign the offer
              </button>
            </form>
          )}
        </section>
      )}
    </main>
  );
}
