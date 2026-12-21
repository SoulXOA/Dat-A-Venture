// The home page (the "/" address). Everything it shows about SoulMart and the
// missions comes from content/chapter-1.json, not from this file, so missions
// can be added or corrected without touching the code.
import { OfficeBackdrop } from "@/components/office-backdrop";
import { OfficeScene } from "@/components/office-scene";
import { StartButton } from "@/components/start-button";
import chapterOne from "@/content/chapter-1.json";

export default function Home() {
  const { company, career, chapter } = chapterOne;
  const ladderTopDown = [...career.ladder].reverse();
  const chapterOneTop = career.ranks[career.ranks.length - 1].title;

  return (
    <main className="mx-auto w-full max-w-3xl px-5 py-10 sm:py-16">
      <OfficeBackdrop />
      <header className="mb-10">
        <p className="text-sm font-semibold uppercase tracking-widest text-ember">Dat-A Venture</p>
        <h1 className="mt-2 font-display text-4xl font-bold sm:text-5xl">Day 1 at {company.name}</h1>
        <p className="mt-3 text-lg">
          Learn data analysis by doing the job. Start as a {career.startingRank}, solve real data
          missions, earn XP and get promoted.
        </p>
        <div className="mt-6">
          <OfficeScene />
        </div>
      </header>

      <section aria-labelledby="welcome" className="mb-10 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-sky/30">
        <h2 id="welcome" className="font-display text-xl font-semibold">
          A message from {company.manager}, your manager
        </h2>
        <p className="mt-3 leading-relaxed">{company.welcome}</p>
        <StartButton />
      </section>

      <section aria-labelledby="ladder" className="mb-10">
        <h2 id="ladder" className="font-display text-2xl font-semibold">
          Climb the corporate ladder
        </h2>
        <p className="mt-1 text-ink/80">
          Choose how high you want to go. Each promotion comes with a new job offer and a bigger (fictional) salary.
        </p>
        <ol className="mt-4 space-y-2">
          {ladderTopDown.map((rung, i) => {
            const isStart = rung.title === career.startingRank;
            const inChapterOne = career.ranks.some((r) => r.title === rung.title);
            return (
              <li
                key={rung.title}
                style={{ marginLeft: `${(ladderTopDown.length - 1 - i) * 4}%` }}
                className={`flex items-center justify-between gap-3 rounded-xl px-4 py-3 ${
                  isStart ? "bg-ember text-white" : inChapterOne ? "bg-white ring-1 ring-sky" : "bg-white/60 ring-1 ring-ink/10"
                }`}
              >
                <span className="font-semibold">
                  {rung.title}
                  {isStart && <span className="ml-2 text-sm font-normal">You start here</span>}
                  {rung.title === chapterOneTop && <span className="ml-2 text-sm font-normal text-ink/70">End of Chapter 1</span>}
                </span>
                <span className={`text-sm ${isStart ? "text-white" : "text-ink/70"}`}>
                  from ${rung.salary.toLocaleString("en-AU")}
                </span>
              </li>
            );
          })}
        </ol>
      </section>

      <section aria-labelledby="map">
        <h2 id="map" className="font-display text-2xl font-semibold">
          Chapter {chapter.number}: {chapter.title}
        </h2>
        <ol className="mt-4 space-y-3">
          {chapter.missions.map((mission, index) => (
            <li key={mission.id} className="flex items-center gap-4 rounded-xl bg-white p-4 ring-1 ring-ink/10">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-sky font-bold text-ink">
                {index + 1}
              </span>
              <div className="flex-1">
                <h3 className="font-semibold">{mission.title}</h3>
                <p className="text-sm text-ink/70">{mission.objective}</p>
              </div>
              <span className="text-sm font-semibold text-ink/70">{mission.xp} XP</span>
            </li>
          ))}
          <li className="flex items-center gap-4 rounded-xl bg-ink p-4 text-white">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-ember text-xs font-bold">
              Boss
            </span>
            <div className="flex-1">
              <h3 className="font-semibold">{chapter.boss.title}</h3>
              <p className="text-sm text-white/80">{chapter.boss.objective}</p>
            </div>
            <span className="text-sm font-semibold">{chapter.boss.xp} XP</span>
          </li>
        </ol>
      </section>

      <footer className="mt-12 text-sm text-ink/60">
        SoulMart and all its data are fictional. Game ranks are not professional qualifications.
      </footer>
    </main>
  );
}
