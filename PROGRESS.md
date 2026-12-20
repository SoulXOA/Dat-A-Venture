# Progress

Where the build is right now. Update at the end of every session. Daily story and learnings go in the [build journal](journal/DEVLOG.md); this file is the status board.

**Current milestone:** 5, boss battle, streak and badges · **Next:** Milestone 6, ship v0.1
**Last updated:** Mon 21 Dec 2026

## Completed
| Date | What | Link |
| --- | --- | --- |
| 17 Dec | Repo, README, product spec, roadmap, data model, journal | first commit |
| 18 Dec | Adopted master brief; review, decisions, backlog and this board | docs/PROJECT_BRIEF.md, docs/BRIEF_REVIEW.md |
| 18 Dec | Starter Next.js app (SoulMart welcome page) | app/ |
| 20 Dec | Milestone 4: accounts, saved progress, XP awarded by the database; Supabase set up and sign-up confirmed working on the live site | PR #8 |
| 20 Dec | Character, career goal, job offers and office background (D22, D23) | PR #7 |
| 20 Dec | Milestone 3: Missions 7–10, Show answer, Next-question bug fix | PR #6 |
| 19 Dec | Milestone 2: SoulMart data, Missions 3–6, SQL in the browser | PR #5 |
| 18 Dec | Milestone 1: Missions 1–2 playable; all missions open (D18) | PR #3, #4 |
| 18 Dec | B01–B03: tools installed, app runs on Soul's PC, Sarah's message rewritten by Soul, deployed to Vercel | [analyst-quest-rose.vercel.app](https://analyst-quest-rose.vercel.app/) |

## In progress
- Milestone 5 (B24–B27, PR open): boss battle *The Disappearing Revenue* (7 steps, promotion to Data Analyst), daily streak with Daily Practice and a weekly freeze (D26), five badges (D27), "Chapter 2 coming soon". The data was regenerated so the story is true: Electronics at the Adelaide CBD store is where the 18% went. Waiting on: Soul runs `supabase/migrations/20261221000000_streaks.sql`, playtests and merges.

## Known issues
- Guests' progress (Missions 1–2) is saved only in their browser until they create an account.
- No "Forgot password?" yet (backlog).
- Streak days use Adelaide time for everyone.
- On phones the sample data table scrolls sideways.

## Next steps
1. Soul runs the streak database script, plays the boss on the preview, and merges.
2. Milestone 6: usage events, the full test plan, v0.1 on 4 Jan.

## Open questions
- None blocking.
