# Decisions

Architecture and product decisions, newest first. Each one says what we chose, why, and what would make us revisit it. The vision is in [docs/PROJECT_BRIEF.md](docs/PROJECT_BRIEF.md); where the MVP differs from the brief, this file wins.

| # | Date | Decision | Why | Revisit when |
| --- | --- | --- | --- | --- |
| D21 | 20 Dec 2026 | After 3 wrong tries a question offers "Show answer". Revealed questions earn no XP: a play earns mission XP × (questions solved ÷ questions). A replay can earn back the missing XP, never more than the mission's total | Soul: players stuck on a SQL question need a way forward, without being rewarded for it | Accounts arrive (Milestone 4): track reveals on the server |
| D20 | 19 Dec 2026 | The sql.js WebAssembly file is committed in `public/` (copied from `node_modules/sql.js/dist/`) | Works the same on Vercel and Soul's PC with no extra build step | sql.js is upgraded: copy the new file |
| D19 | 19 Dec 2026 | SQL answers: each solution's result is precomputed into `content/answer-keys/sql-expected.json` (`npm run data:expected`); a test fails if it's stale. Comparison ignores column names, column order and (unless `ordered`) row order | The server never runs SQL; any correct query passes | ORDER BY missions (set `ordered: true`) |
| D18 | 18 Dec 2026 | All missions are open from the start; the map highlights the recommended next one. XP still once per mission; promotions still come from Mission 4 and the boss | Soul: experienced players should be able to jump straight to Mission 6, 9 or the boss. Simpler than a placement test (brief §22) | Playtesters skip lessons and get lost |
| D17 | 18 Dec 2026 | Use GitHub Desktop rather than git commands while learning | One new tool at a time | Comfortable with the terminal |
| D16 | 18 Dec 2026 | v0.1 has XP only; virtual salary is a text line on the rank card; SoulCoins after v0.1 | Three currencies is too much for 17 days | Chapter 2 |
| D15 | 18 Dec 2026 | v0.1 ships XP + player level + career rank; skill mastery later, but every mission is tagged with skills now | Keep scope small without redoing content later | After v0.1 |
| D14 | 18 Dec 2026 | Level *n* needs `15 × n × (n − 1)` total XP. XP: M1 10, M2–M8 25, M9–M10 50, boss 250, daily practice 5 | Brief had titles but no numbers; finishing Chapter 1 lands on level 6 "Data Apprentice" | Playtesting shows it's too slow or fast |
| D13 | 18 Dec 2026 | Ranks: start as Data Intern; Mission 4 → Junior Data Analyst; boss → Data Analyst | Two promotions in Chapter 1; "database access" story fits Mission 5 | Chapter 2 design |
| D12 | 18 Dec 2026 | Daily goal = new mission **or** one Daily Practice replay (5 XP, once a day); one freeze a week | 11 missions would run out in under 2 weeks; forgiving streaks (brief §22) | More content exists |
| D11 | 18 Dec 2026 | Keep the daily streak as Priority 2 | Original project goal; the streak SQL is a portfolio piece | Never for MVP |
| D10 | 18 Dec 2026 | Own `events` table in Supabase instead of PostHog | No third-party privacy setup; usage data becomes the case study | Need funnels/session replay |
| D9 | 18 Dec 2026 | SQL runs in the browser with sql.js on a small synthetic extract; grade result rows, not query text | Safe (never touches the real DB), light (~1 MB), accepts equivalent queries | Need DuckDB-only features (analytics missions) |
| D8 | 18 Dec 2026 | Answer keys stay server-side; grading runs in a server route | Content JSON in the browser can be read in dev tools | — |
| D7 | 18 Dec 2026 | Content (careers, companies, missions, skills, achievements) is JSON in `content/`; the database stores player data only | Brief §10; easy to edit, review and version | ~30+ missions or non-developer editors |
| D6 | 18 Dec 2026 | XP is a ledger (`reward_transactions`) with unique `(user_id, source_key)`; completions have PK `(user_id, mission_id)` | Duplicate rewards impossible at database level; auditable | — |
| D5 | 18 Dec 2026 | Progress in browser storage until Milestone 4; then guests get Missions 1–2 and must register to save | Ship the loop first; brief §22 guest demo | — |
| D4 | 18 Dec 2026 | Adopt brief's Chapter 1 (10 missions + simplified boss) in place of the 9-mission / 3-role plan; senior missions move to Chapter 2 | Brief's path teaches from zero, which fits beginners | — |
| D3 | 18 Dec 2026 | Stack: Next.js + TypeScript + Tailwind CSS, Supabase (Postgres + Auth), Vercel Hobby | Brief §10 and our original plan agree; all free to start | Before charging money (Vercel Hobby is non-commercial) |
| D2 | 18 Dec 2026 | First world SoulMart; manager Sarah Mitchell; first career Data Analyst | Brief §7 | — |
| D1 | 18 Dec 2026 | Adopt the Copilot master brief v1.0 as the product vision | Soul's direction; keeps work consistent across AI tools | Brief v2 |
