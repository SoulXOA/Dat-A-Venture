# Analyst Quest

**A game that teaches data analysis by putting you in the job.** You join a fictional retail company as a Junior Data Analyst, take requests from colleagues, answer them with real SQL on the company's data, and earn promotions to Data Analyst and Senior Data Analyst. A daily streak keeps you coming back, the way language apps do.

> **Status:** in active development, building in public over 45 days (17 Dec 2026 to 30 Jan 2027).
> MVP v0.1 target: 4 Jan 2027. Follow along in the [build journal](journal/DEVLOG.md).

<!-- When live, replace these with real links -->
**Live app:** _coming 4 Jan 2027_ · **60-second demo:** _coming soon_ · **Case study:** _coming Jan 2027_

---

## Why I built this

Most people learn data analysis from tutorials that never feel like the job. The job is messy tables, vague questions from colleagues, and turning numbers into a decision. Analyst Quest teaches the skills in that order: you clean data before you build dashboards, and you write a recommendation before you get promoted to senior.

I'm switching careers into data analytics, so this project is also my portfolio: every feature is chosen to show a skill analyst teams hire for.

## What it shows (for recruiters and hiring managers)

| Analyst skill | Where it shows up in the project |
| --- | --- |
| **SQL** (filtering, joins, CTEs, window functions) | Every mission is solved in SQL; I wrote each mission's query and expected answer |
| **Data cleaning and quality** | Junior missions use a deliberately messy sales table with duplicates and gaps |
| **Data modelling** | The app's own database: players, roles, missions, attempts, streaks ([ER diagram](docs/DATA_MODEL.md)) |
| **Product metrics** | Streaks and retention computed in SQL ("gaps and islands"); event tracking built in from day one |
| **Dashboards** (Power BI) | A dashboard of the app's real usage: active players, streak retention, mission drop-off |
| **Statistics** | A senior mission on reading an A/B test, and a write-up on confidence intervals |
| **Python** (pandas) | The script that generates the fictional company's datasets, plus an exploratory notebook on player data |
| **Storytelling** | A case study analysing how real players use the app, with a recommendation |

## How the game works

| Role | Missions | Skills |
| --- | --- | --- |
| Junior Data Analyst | 1 to 3: clean a messy sales table, count last month's orders, find duplicate customers | Filtering, aggregation, data quality |
| Data Analyst | 4 to 6: revenue by region, top products, a KPI dashboard brief | Joins, KPIs, chart choice |
| Senior Data Analyst | 7 to 9: read an A/B test, build a retention cohort, write a recommendation | Statistics, cohorts, storytelling |

- **XP and levels** for every mission solved, and a **promotion screen** with a shareable card when you clear a role.
- **Daily streak**: hit a daily goal (1 mission or 20 XP) to keep it alive, with one streak freeze a week.
- **In-browser SQL editor** that runs your query and checks it against the expected result. No install needed.

## Built with

| Part | Tool | Why |
| --- | --- | --- |
| Web app | Next.js, hosted on Vercel | Fast to build, free to host, works on phones |
| Sign-in and database | Supabase (Postgres) | Real SQL database for players, progress and events |
| Running players' SQL | DuckDB-WASM | Runs SQL in the browser, so missions are instant and safe |
| Data generation and analysis | Python, pandas | Builds the fictional company's data; analyses player behaviour |
| Dashboard | Power BI | Reports on the app's own usage |

_Stack may change as the build goes; the [roadmap](docs/ROADMAP.md) records decisions._

## How this was built

I designed the game, the fictional company, every mission and its SQL, the data model and the analysis. I built the app's code with an AI coding assistant (Claude): I describe each screen and feature, review and test what it writes, and keep asking until I can explain the code myself. The journal records what I learned at each step.

## Project docs

- [Product spec](docs/PRODUCT_SPEC.md): what the MVP is and isn't
- [Roadmap](docs/ROADMAP.md): phases, milestones and what's done
- [Data model](docs/DATA_MODEL.md): tables and how they relate
- [Mission design](docs/missions/README.md): how a mission is written, with a template
- [Build journal](journal/DEVLOG.md): daily log of what I built and learned
- [Later](docs/LATER.md): ideas parked until after the MVP

## About me

I'm **Sorabh Sharma (Soul)**, based in Adelaide and moving into data analytics from Operational Service Support in the Firearms Branch at SAPOL (South Australia Police). I work in SQL, Excel and Power BI.

**GovHack 2024 winner: Equitax AI.** Equitax AI is a multilingual voice and chat assistant that answers questions about Australian tax and superannuation, built by a team of 5 that I led. It won the *AI in Governance* award, sponsored by Infosys. [Team repo](https://github.com/SoulXOA/equitax-ai)

- GitHub: [SoulXOA](https://github.com/SoulXOA)
- Email: soulsharma24@gmail.com
- Portfolio: _(link coming)_
- LinkedIn: _(link)_

I'm open to Junior Data Analyst, Data Analyst, BI and Reporting Analyst roles in Adelaide, on-site or remote.
