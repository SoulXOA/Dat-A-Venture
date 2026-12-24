// The home page (the "/" address): what Dat-A Venture teaches, how it works,
// Casework, where the data comes from, FAQ, resources and the disclaimer.
// Mission and case details come from content/, not from this file.
import Link from "next/link";
import { InternAvatar } from "@/components/intern-avatar";
import { StartButton } from "@/components/start-button";
import { HeaderLogin } from "@/components/header-login";
import { career, cases, casesComingSoon, chapter, company } from "@/lib/content";

const nav = [
  { href: "#learn", label: "What you'll learn" },
  { href: "#how", label: "How it works" },
  { href: "#casework", label: "Casework" },
  { href: "#dataset", label: "The data" },
  { href: "#faq", label: "FAQ" },
  { href: "/resources", label: "Resources" },
];

type Track = { name: string; status: "Live" | "Planned"; where: string; topics: string[]; sample?: string };

const tracks: Track[] = [
  {
    name: "Data foundations",
    status: "Live",
    where: "Missions 1 to 4",
    topics: ["Rows, columns and data types", "Totals and averages", "Missing values and duplicates", "Lookups between tables"],
  },
  {
    name: "SQL for analysis",
    status: "Live",
    where: "Missions 5 to 10",
    topics: ["SELECT and WHERE", "ORDER BY and LIMIT", "GROUP BY with SUM and COUNT", "JOIN and LEFT JOIN"],
    sample: "SELECT store_id, SUM(total)\nFROM orders\nGROUP BY store_id;",
  },
  {
    name: "Investigation and storytelling",
    status: "Live",
    where: "Boss battle and Casework",
    topics: ["Percentage change", "Comparing groups fairly", "Correlation is not cause", "Recommendations a manager can act on"],
  },
  {
    name: "Power BI and dashboards",
    status: "Planned",
    where: "Chapter 2",
    topics: ["Measures and KPIs", "Choosing the right chart", "Building a one-page report"],
  },
  {
    name: "Statistics for analysts",
    status: "Planned",
    where: "Later chapters",
    topics: ["Distributions and outliers", "Sampling and confidence", "A/B tests"],
  },
  {
    name: "Business analysis",
    status: "Planned",
    where: "A second career path",
    topics: ["Requirements and user stories", "Process mapping", "Acceptance criteria and UAT"],
  },
];

const steps = [
  {
    title: "Get the brief",
    body: "A colleague at SoulMart hands you a real business question, the kind that lands in an analyst's inbox on a Tuesday.",
  },
  {
    title: "Learn just enough",
    body: "A short explanation covers the one idea you need, with an example. No hour-long videos.",
  },
  {
    title: "Work the data",
    body: "Answer from a table, or write SQL that runs right in your browser. Any correct query passes, because we check your result, not your wording.",
  },
  {
    title: "Get feedback and grow",
    body: "Wrong answers get a specific hint. Right answers earn XP, and missions lead to promotions and new job offers.",
  },
];

const tables = [
  { name: "stores", rows: 25, about: "Store name, city and state, across every Australian state and territory" },
  { name: "products", rows: 40, about: "Product name, category and unit price" },
  { name: "customers", rows: 300, about: "First name, city, state and the date they joined" },
  { name: "orders", rows: 852, about: "Every order from October and November 2026: date, customer, store, product, quantity and total" },
];

const faqs: { q: string; a: string }[] = [
  {
    q: "Do I need to install anything?",
    a: "No. Everything runs in your web browser, on a computer or a phone. SQL runs inside the page itself, so there's no database to set up.",
  },
  {
    q: "I've never written SQL or used Excel much. Can I still play?",
    a: "Yes. Chapter 1 starts from what a row and a column are, and the Guided contract gives you hints after your first wrong try.",
  },
  {
    q: "I already know some SQL. Do I have to start at Mission 1?",
    a: "No. Every mission is open from the start, so you can jump straight to joins or the boss battle. Casework drops you into a full real-world case.",
  },
  {
    q: "Which kind of SQL is it?",
    a: "SQLite, the same engine that's inside most phones. The SQL you'll learn (SELECT, WHERE, GROUP BY, JOIN) works almost unchanged in SQL Server, PostgreSQL, MySQL and BigQuery.",
  },
  {
    q: "How are my answers checked?",
    a: "On our server, so the answers can't be read in your browser. For SQL we compare the rows your query returns with the right result. Column names and row order don't matter unless the question asks for an order.",
  },
  {
    q: "What happens if I get stuck?",
    a: "You get a hint, and after a few tries a Show answer button. Showing the answer means that question earns no XP, but you can replay the mission later to earn it back.",
  },
  {
    q: "What are the salaries and contracts?",
    a: "Game money. Each job offer comes with three contracts: Guided, Standard and Stretch. Higher pay means less help: hints and Show answer arrive later.",
  },
  {
    q: "Is my progress saved?",
    a: "As a guest, progress stays in your browser. Create a free account (email and password) to keep it across devices. You can delete your account and all its data at any time.",
  },
  {
    q: "Is it free?",
    a: "Yes. Dat-A Venture is free while it's in beta, with no ads.",
  },
  {
    q: "Is this a qualification?",
    a: "No. Ranks, levels and badges are game features. What you gain is practice and real skills you can show in interviews.",
  },
];

const resources = [
  { href: "/resources#sql", title: "SQL cheat sheet", body: "The clauses from Chapter 1 on one page, in the order SQL runs them." },
  { href: "/resources#glossary", title: "Analyst's glossary", body: "Plain-English meanings of the words you'll hear in meetings, from cohort to YoY." },
  { href: "/resources#interview", title: "Interview practice", body: "Questions junior analysts get asked, and how to structure your answers." },
];

function Eyebrow({ children, dark = false }: { children: React.ReactNode; dark?: boolean }) {
  return (
    <p className={`text-xs font-semibold uppercase tracking-[0.2em] ${dark ? "text-orange-300" : "text-ember"}`}>{children}</p>
  );
}

export default function Home() {
  const featured = cases[0];
  return (
    <>
      <header className="sticky top-0 z-30 border-b border-white/10 bg-ink/95 text-white backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3">
          <Link href="/" className="font-display text-lg font-bold tracking-tight">
            Dat-A <span className="text-sky">Venture</span>
          </Link>
          <nav aria-label="Sections" className="hidden gap-5 text-sm text-white/80 lg:flex">
            {nav.map((n) => (
              <a key={n.href} href={n.href} className="hover:text-white">
                {n.label}
              </a>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <HeaderLogin />
            <a href="#start" className="rounded-lg bg-ember px-4 py-2 text-sm font-semibold text-white hover:bg-ember/90">
              Start free
            </a>
          </div>
        </div>
      </header>

      <main id="top">
        {/* Hero */}
        <section className="aq-grid-dark bg-ink text-white">
          <div className="mx-auto grid max-w-6xl items-center gap-10 px-5 py-16 lg:grid-cols-2 lg:py-24">
            <div>
              <Eyebrow dark>A career simulator for data analysts</Eyebrow>
              <h1 className="mt-4 font-display text-4xl font-bold leading-tight tracking-tight sm:text-5xl">
                Learn data analysis by doing the job.
              </h1>
              <p className="mt-5 max-w-xl text-lg text-white/80">
                Join {company.name} as a {career.startingRank}. Solve the problems real analysts get, with real SQL on the company&apos;s
                data, and work your way up the ladder to {career.ladder[career.ladder.length - 1].title}.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link href="/intro" className="rounded-lg bg-ember px-6 py-3 font-semibold text-white hover:bg-ember/90">
                  Start your first day
                </Link>
                <Link href="/casework" className="rounded-lg px-6 py-3 font-semibold text-white ring-1 ring-white/30 hover:bg-white/10">
                  Try a real case
                </Link>
              </div>
              <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-white/70">
                <li>Runs in your browser</li>
                <li>15 minutes a day</li>
                <li>Free during the beta</li>
              </ul>
            </div>

            {/* A still of the game: a SQL question, its result and the manager's feedback */}
            <div aria-hidden="true" className="rounded-2xl bg-white/5 p-3 ring-1 ring-white/15 shadow-2xl">
              <div className="rounded-xl bg-[#0b1220] p-4 font-mono text-sm leading-relaxed">
                <p className="text-white/40">-- Mission 8 · The Revenue Question</p>
                <p>
                  <span className="text-sky">SELECT</span> store_id, <span className="text-sky">SUM</span>(total)
                </p>
                <p>
                  <span className="text-sky">FROM</span> orders
                </p>
                <p>
                  <span className="text-sky">GROUP BY</span> store_id
                </p>
                <p>
                  <span className="text-sky">ORDER BY</span> 2 <span className="text-sky">DESC LIMIT</span> 3;
                </p>
              </div>
              <table className="mt-3 w-full overflow-hidden rounded-xl bg-white text-left text-sm text-ink">
                <thead className="bg-mist text-xs uppercase tracking-wider text-ink/60">
                  <tr>
                    <th className="px-4 py-2 font-semibold">store_id</th>
                    <th className="px-4 py-2 text-right font-semibold">SUM(total)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  <tr>
                    <td className="px-4 py-2">3</td>
                    <td className="px-4 py-2 text-right tabular-nums">5,193.90</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-2">10</td>
                    <td className="px-4 py-2 text-right tabular-nums">4,415.20</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-2">22</td>
                    <td className="px-4 py-2 text-right tabular-nums">4,087.65</td>
                  </tr>
                </tbody>
              </table>
              <div className="mt-3 flex items-center gap-3 rounded-xl bg-white p-3 text-sm text-ink">
                <InternAvatar variant="woman" size={40} />
                <p>
                  <span className="font-semibold">Correct, +25 XP.</span> One query instead of a day in a spreadsheet.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* What you'll learn */}
        <section id="learn" className="mx-auto max-w-6xl scroll-mt-20 px-5 py-16 lg:py-20">
          <Eyebrow>What you&apos;ll learn</Eyebrow>
          <h2 className="mt-3 max-w-2xl font-display text-3xl font-bold tracking-tight">
            The skills junior analyst job ads ask for, in the order you&apos;d use them at work.
          </h2>
          <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {tracks.map((t) => (
              <li key={t.name} className="flex flex-col rounded-2xl bg-white p-6 ring-1 ring-line">
                <div className="flex items-center justify-between gap-3">
                  <h3 className="font-display text-lg font-semibold">{t.name}</h3>
                  <span
                    className={`rounded-md px-2 py-0.5 text-xs font-semibold ${
                      t.status === "Live" ? "bg-green-100 text-green-900" : "bg-mist text-ink/70"
                    }`}
                  >
                    {t.status}
                  </span>
                </div>
                <p className="mt-1 text-sm text-ink/60">{t.where}</p>
                <ul className="mt-4 space-y-1.5 text-sm">
                  {t.topics.map((topic) => (
                    <li key={topic} className="flex gap-2">
                      <span aria-hidden="true" className="text-ember">
                        ›
                      </span>
                      {topic}
                    </li>
                  ))}
                </ul>
                {t.sample && (
                  <pre className="mt-4 overflow-x-auto rounded-lg bg-ink p-3 font-mono text-xs leading-relaxed text-white/90">{t.sample}</pre>
                )}
              </li>
            ))}
          </ul>
        </section>

        {/* How it works */}
        <section id="how" className="scroll-mt-20 border-y border-line bg-white">
          <div className="mx-auto max-w-6xl px-5 py-16 lg:py-20">
            <Eyebrow>How it works</Eyebrow>
            <h2 className="mt-3 max-w-2xl font-display text-3xl font-bold tracking-tight">Every mission is a small piece of a real job.</h2>
            <ol className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {steps.map((s, i) => (
                <li key={s.title}>
                  <span className="font-display text-sm font-bold text-ember">0{i + 1}</span>
                  <h3 className="mt-2 font-display text-lg font-semibold">{s.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink/80">{s.body}</p>
                </li>
              ))}
            </ol>

            <div className="mt-14 grid gap-8 lg:grid-cols-2">
              <div>
                <h3 className="font-display text-xl font-semibold">Your career, not just your score</h3>
                <p className="mt-2 leading-relaxed text-ink/80">
                  XP measures what you&apos;ve practised. Your rank measures what you&apos;ve proved. Finish Mission 4 and you&apos;re
                  promoted to Junior Data Analyst; beat Chapter {chapter.number}&apos;s boss and you&apos;re a Data Analyst. Every
                  promotion brings a job offer where you choose your contract: more pay means less help.
                </p>
              </div>
              <ol aria-label="The career ladder" className="space-y-1.5">
                {[...career.ladder].reverse().map((rung) => {
                  const start = rung.title === career.startingRank;
                  return (
                    <li
                      key={rung.title}
                      className={`flex justify-between rounded-lg px-4 py-2 text-sm ${
                        start ? "bg-ink font-semibold text-white" : "bg-mist ring-1 ring-line"
                      }`}
                    >
                      <span>
                        {rung.title}
                        {start && <span className="ml-2 font-normal text-orange-300">You start here</span>}
                      </span>
                      <span className={`tabular-nums ${start ? "text-white/80" : "text-ink/60"}`}>
                        ${rung.salary.toLocaleString("en-AU")}
                      </span>
                    </li>
                  );
                })}
              </ol>
            </div>
          </div>
        </section>

        {/* Casework */}
        <section id="casework" className="mx-auto max-w-6xl scroll-mt-20 px-5 py-16 lg:py-20">
          <Eyebrow>Casework</Eyebrow>
          <div className="mt-3 grid gap-10 lg:grid-cols-2">
            <div>
              <h2 className="font-display text-3xl font-bold tracking-tight">Skip the lessons. Solve a real problem.</h2>
              <p className="mt-4 leading-relaxed text-ink/80">
                Casework puts you straight into a business problem with a stakeholder, a deadline and messy trade-offs. At every
                step, a note on how an analyst approaches it walks you through the thinking: framing the question, checking the
                numbers, handling push-back and writing a recommendation you can defend.
              </p>
              <p className="mt-3 leading-relaxed text-ink/80">
                No account or intro needed. Open a case and start.
              </p>
            </div>
            <div className="space-y-3">
              {featured && (
                <Link
                  href={`/mission/${featured.id}`}
                  className="block rounded-2xl bg-ink p-6 text-white ring-1 ring-ink hover:ring-ember"
                >
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-orange-300">
                    Case 1 · {featured.level} · {featured.minutes} min
                  </p>
                  <h3 className="mt-2 font-display text-2xl font-semibold">{featured.title}</h3>
                  <p className="mt-2 text-white/80">{featured.objective}</p>
                  <p className="mt-4 text-sm text-white/60">{featured.skills.join(" · ")}</p>
                  <p className="mt-4 font-semibold text-sky">Open the case →</p>
                </Link>
              )}
              {casesComingSoon.map((c) => (
                <div key={c.title} className="rounded-2xl bg-white p-5 ring-1 ring-line">
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-ink/50">Coming soon</p>
                  <h3 className="mt-1 font-display font-semibold">{c.title}</h3>
                  <p className="text-sm text-ink/70">{c.objective}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* The dataset */}
        <section id="dataset" className="scroll-mt-20 border-y border-line bg-white">
          <div className="mx-auto grid max-w-6xl gap-10 px-5 py-16 lg:grid-cols-2 lg:py-20">
            <div>
              <Eyebrow>About the data</Eyebrow>
              <h2 className="mt-3 font-display text-3xl font-bold tracking-tight">One company, four tables, a story in the numbers.</h2>
              <p className="mt-4 leading-relaxed text-ink/80">
                {company.name} is a fictional Australian retailer headquartered in {company.headquarters}. Its data was generated
                for this game by a Python script with a fixed random seed, so it&apos;s the same for every player. No real
                customers, stores or businesses are in it.
              </p>
              <p className="mt-3 leading-relaxed text-ink/80">
                The data is built to behave like the real thing: big cities have more customers, some sign-ups never buy, and a
                revenue problem is hidden in it on purpose for you to find.
              </p>
              <p className="mt-3 leading-relaxed text-ink/80">
                The missions, the cases and the SoulMart story were designed by <strong>Soul Sharma</strong>, and the data was
                built to fit them.
              </p>
            </div>
            <div className="self-start overflow-hidden rounded-2xl ring-1 ring-line">
              <table className="w-full text-left text-sm">
                <caption className="sr-only">SoulMart&apos;s tables</caption>
                <thead className="bg-mist text-xs uppercase tracking-wider text-ink/60">
                  <tr>
                    <th scope="col" className="px-4 py-3 font-semibold">
                      Table
                    </th>
                    <th scope="col" className="px-4 py-3 text-right font-semibold">
                      Rows
                    </th>
                    <th scope="col" className="px-4 py-3 font-semibold">
                      What&apos;s in it
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line bg-white">
                  {tables.map((t) => (
                    <tr key={t.name}>
                      <td className="px-4 py-3 font-mono">{t.name}</td>
                      <td className="px-4 py-3 text-right tabular-nums">{t.rows}</td>
                      <td className="px-4 py-3 text-ink/80">{t.about}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="mx-auto max-w-3xl scroll-mt-20 px-5 py-16 lg:py-20">
          <Eyebrow>FAQ</Eyebrow>
          <h2 className="mt-3 font-display text-3xl font-bold tracking-tight">Questions people ask</h2>
          <div className="mt-8 divide-y divide-line rounded-2xl bg-white ring-1 ring-line">
            {faqs.map((f) => (
              <details key={f.q} className="group px-5 py-4">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold">
                  {f.q}
                  <span aria-hidden="true" className="text-ember transition-transform group-open:rotate-45">
                    +
                  </span>
                </summary>
                <p className="mt-2 leading-relaxed text-ink/80">{f.a}</p>
              </details>
            ))}
          </div>
        </section>

        {/* Resources */}
        <section id="resources" className="border-y border-line bg-white">
          <div className="mx-auto max-w-6xl px-5 py-16 lg:py-20">
            <Eyebrow>Resources</Eyebrow>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-tight">Free references to keep open while you work</h2>
            <ul className="mt-8 grid gap-4 sm:grid-cols-3">
              {resources.map((r) => (
                <li key={r.href}>
                  <Link href={r.href} className="block h-full rounded-2xl bg-mist p-6 ring-1 ring-line hover:ring-ember">
                    <h3 className="font-display text-lg font-semibold">{r.title}</h3>
                    <p className="mt-2 text-sm text-ink/80">{r.body}</p>
                    <p className="mt-4 text-sm font-semibold text-ember">Open →</p>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Start */}
        <section id="start" className="aq-grid-dark scroll-mt-20 bg-ink text-white">
          <div className="mx-auto max-w-3xl px-5 py-16 text-center lg:py-20">
            <h2 className="font-display text-3xl font-bold tracking-tight">Your first day starts now.</h2>
            <p className="mt-3 text-white/80">
              {company.manager} is waiting with your first assignment. It takes about 15 minutes.
            </p>
            <div className="mt-2 [&_a]:mt-5 [&_p]:text-white/80 [&_p_a]:text-white">
              <StartButton />
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-[#0b1220] text-sm text-white/70">
        <div className="mx-auto grid max-w-6xl gap-10 px-5 py-12 lg:grid-cols-2">
          <div>
            <p className="font-display text-base font-semibold text-white">About the maker</p>
            <p className="mt-2 leading-relaxed">
              Dat-A Venture is designed and built by Soul Sharma, an analyst in Adelaide with an MBA in Data Driven Leadership. It
              started as a better way to practise for analyst interviews than another certificate course.{" "}
              <a href="https://www.linkedin.com/in/sorabh-sharma/" className="font-semibold text-white underline">
                Connect on LinkedIn
              </a>
            </p>
          </div>
          <div>
            <p className="font-display text-base font-semibold text-white">Disclaimer</p>
            <p className="mt-2 leading-relaxed">
              Dat-A Venture is an independent learning project, provided as is. {company.name} and every person, company,
              salary and figure in the game are fictional; any resemblance to real ones is a coincidence. Ranks, levels and badges
              are game features, not professional qualifications, and in-game salaries are game money. The app was built with the
              help of AI coding tools. It isn&apos;t affiliated with, or endorsed by, any employer or organisation.
            </p>
          </div>
        </div>
        <div className="border-t border-white/10">
          <p className="mx-auto max-w-6xl px-5 py-5 text-xs">© 2026 Soul Sharma · Dat-A Venture (beta)</p>
        </div>
      </footer>
    </>
  );
}
