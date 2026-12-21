# Dat-A Venture

**A game that teaches data analysis by putting you in the job.** You join SoulMart, a fictional Australian retailer, as a Data Intern. Your manager hands you real-world data problems, you solve them with spreadsheet thinking and then SQL on the company's data, and you earn XP and promotions to Junior Data Analyst and Data Analyst. A daily streak keeps you coming back, the way language apps do.

> **Status:** in active development, building in public over 45 days (17 Dec 2026 to 30 Jan 2027).
> MVP v0.1 target: 4 Jan 2027. Follow along in the [build journal](journal/DEVLOG.md).

<!-- When live, replace these with real links -->
**Live app:** [dat-a-venture.vercel.app](https://dat-a-venture.vercel.app/) (early build; v0.1 on 4 Jan 2027) · **Walkthrough video:** [80 seconds, recorded on the live app](docs/video/walkthrough.mp4) · **Case study:** _coming Jan 2027_

---

## Why I built this

Most people learn data analysis from tutorials that never feel like the job. The job is messy tables, vague questions from colleagues, and turning numbers into a decision. Dat-A Venture teaches the skills in that order: you clean data before you build dashboards, and you write a recommendation before you get promoted to senior.

I'm switching careers into data analytics, so this project is also my portfolio: every feature is chosen to show a skill analyst teams hire for.

## What it shows (for recruiters and hiring managers)

| Analyst skill | Where it shows up in the project |
| --- | --- |
| **SQL** (SELECT, WHERE, GROUP BY, JOINs) | Missions 5 to 10 are solved in SQL that runs in the browser; I wrote each mission's query and expected answer |
| **Data cleaning and quality** | Mission 3 uses a deliberately messy sales table with missing and duplicate records |
| **Data modelling** | The app's own database: players, attempts, completions, an XP ledger, streaks, events ([ER diagram](docs/DATA_MODEL.md)) |
| **Product metrics** | Streaks computed in SQL ("gaps and islands"); [analytics queries](docs/ANALYTICS.md) for activation, mission drop-off and D1/D7 retention on the app's own event data |
| **Dashboards** (Power BI) | _Planned for January:_ a dashboard of the app's real usage: active players, retention, mission drop-off |
| **Analytical reasoning** | The boss battle asks you to separate correlation from cause when SoulMart's Adelaide revenue drops 18% |
| **Python** (pandas) | The script that generates SoulMart's synthetic data (with the story built in), plus an exploratory notebook on player data (_planned_) |
| **Business analysis** | Product brief, prioritised backlog, decision log, acceptance criteria and a [test plan with results](docs/TEST_PLAN.md), all in this repo |
| **Storytelling** | _Planned for January:_ a case study analysing how real players use the app, with a recommendation |

## How the game works

**Chapter 1: Your First Job at SoulMart.** Sarah Mitchell, your manager in the Business Intelligence team, gives you ten missions and then a boss battle.

| Rank | Missions | Skills |
| --- | --- | --- |
| Data Intern | 1 to 4: datasets, totals and averages, missing and duplicate data, lookups | Spreadsheet thinking, data quality |
| Junior Data Analyst | 5 to 10: SELECT, WHERE, ORDER BY, GROUP BY, JOIN, LEFT JOIN and NULL | SQL |
| Boss: *The Disappearing Revenue* | Find out what the data can and can't say about an 18% revenue drop | Comparison, evidence-based conclusions |

Beat the boss to be promoted to Data Analyst. Chapter 2 (statistics, cohorts, recommendations) comes after v0.1.

**Casework: real problems, worked step by step.** Skip the lessons and open a case straight away, no account needed. In *The Loyalty Pilot*, the Head of Marketing wants a loyalty pilot in one state; you frame the question, query customers and orders, weigh a high rate on a tiny sample, answer a colleague's push-back and write a recommendation that states its limits. Every step starts with "How an analyst approaches this".

The home page also explains what you'll learn, how the data was made, an FAQ, and a [Resources](app/resources/page.tsx) page (SQL cheat sheet, analyst's glossary, interview practice), all written for this project.

- **XP and levels** for every mission solved (once per mission: replays are practice), and a **promotion card** at each new rank.
- **Daily streak**: finish a mission or a Daily Practice to keep it alive, with one streak freeze a week.
- **Real feedback**: wrong answers get an explanation and a hint, never just "try again".
- **Accounts** save your progress on any device; guests can try Missions 1 and 2 first.
- **XP that can't be faked**: the database awards XP from the server's record of your answers, and Row Level Security means players can only read their own data.
- **In-browser SQL** that runs your query on a small copy of SoulMart's data and checks the result, so any correct query passes. No install needed.

## Built with

| Part | Tool | Why |
| --- | --- | --- |
| Web app | Next.js, hosted on Vercel | Fast to build, free to host, works on phones |
| Sign-in and database | Supabase (Postgres) | Real SQL database for players, progress and events |
| Language and styling | TypeScript, Tailwind CSS | Catches mistakes early; quick, consistent styling |
| Running players' SQL | sql.js (SQLite in the browser) | Missions run instantly and safely, never touching the real database |
| Data generation and analysis | Python, pandas | Builds the fictional company's data; analyses player behaviour |
| Dashboard | Power BI | Reports on the app's own usage |

_Why each choice was made is recorded in the [decision log](DECISIONS.md)._

## Screenshots

![A player walks across the road into SoulMart HQ, sits down with HR and gets a job offer](docs/screenshots/intro-walkthrough.gif)

_30 seconds of the 3D intro, from Soul's [screen recording of the live app](docs/video/walkthrough.mp4)._


**The first day: a 3D intro.** Choose your character, then a start-up or a big corporation, walk in, meet HR, sign your offer and sit down at your desk.

| | |
| --- | --- |
| ![Choosing a character on the street outside SoulMart](docs/screenshots/game-intro-street.jpg) | ![Choosing between the start-up and the big corporation](docs/screenshots/game-intro-pathway.jpg) |
| ![HR asks where you see yourself in the company](docs/screenshots/game-intro-hr.jpg) | ![The job offer on the meeting table, with three contracts](docs/screenshots/game-intro-offer.jpg) |
| ![Walking to your desk on the office floor](docs/screenshots/game-intro-desk.jpg) | ![The journey map of Chapter 1 missions](docs/screenshots/game-journey-map.jpg) |

**A SQL mission.** You type real SQL, it runs in the browser on SoulMart's data, and the server checks the result rather than the exact wording.

![Mission 5: a correct SELECT query with its result table](docs/screenshots/game-sql-mission.jpg)

## Behind the scenes

| | |
| --- | --- |
| ![Choosing business characters in Adobe Mixamo](docs/screenshots/mixamo-characters.png) | ![Writing the build journal in VS Code](docs/screenshots/vscode-devlog.png) |
| Picking the 3D characters and their moves in **Adobe Mixamo**. They were shrunk from 211 MB to 2.1 MB for the web ([how](public/models/README.md)) | Keeping the **build journal** in VS Code, next to the code and the backlog |
| ![The Supabase dashboard for the game's Postgres database](docs/screenshots/supabase-dashboard.png) | |
| The game's **Supabase** (Postgres) database in Sydney, which stores players, progress, XP and usage events | |

## How this was built

I designed the game, the fictional company, every mission and its SQL, the data model and the analysis. I built the app's code with an AI coding assistant (Claude): I describe each screen and feature, review and test what it writes, and keep asking until I can explain the code myself. The journal records what I learned at each step.

## Project docs

- [Project brief](docs/PROJECT_BRIEF.md): the long-term product vision
- [Brief review](docs/BRIEF_REVIEW.md): scope check, smallest playable loop, schema and risks
- [Backlog](BACKLOG.md), [decisions](DECISIONS.md) and [progress](PROGRESS.md)
- [Setup guide](docs/SETUP.md): how to run the app on your computer
- [Product spec](docs/PRODUCT_SPEC.md): what the MVP is and isn't
- [Roadmap](docs/ROADMAP.md): phases, milestones and what's done
- [Data model](docs/DATA_MODEL.md): tables and how they relate
- [Analytics](docs/ANALYTICS.md): SQL for activation, completion and retention
- [Test plan and results](docs/TEST_PLAN.md)
- [Mission design](docs/missions/README.md): how a mission is written, with a template
- [Build journal](journal/DEVLOG.md): daily log of what I built and learned
- [Later](docs/LATER.md): ideas parked until after the MVP

## About me

I'm **Sorabh Sharma (Soul)**, based in Adelaide and moving into data analytics from Operational Service Support in the Firearms Branch at SAPOL (South Australia Police). I hold an **MBA in Data Driven Leadership** from Kaplan Business School and work in SQL, Excel and Power BI.

**GovHack 2024 winner: Equitax AI.** Equitax AI is a multilingual voice and chat assistant that answers questions about Australian tax and superannuation, built by a team of 5 that I led. It won the *AI in Governance* award, sponsored by Infosys. [Team repo](https://github.com/SoulXOA/equitax-ai)

- GitHub: [SoulXOA](https://github.com/SoulXOA)
- Email: soulsharma24@gmail.com
- Portfolio: _(link coming)_
- LinkedIn: [sorabh-sharma](https://www.linkedin.com/in/sorabh-sharma/)
- Portfolio: [sorabh-sharma.vercel.app](https://sorabh-sharma.vercel.app)

I'm open to Junior Data Analyst, Data Analyst, BI and Reporting Analyst roles in Adelaide, on-site or remote.
