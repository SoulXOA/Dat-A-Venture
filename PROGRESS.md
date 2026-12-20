# Progress

Where the build is right now. Update at the end of every session. Daily story and learnings go in the [build journal](journal/DEVLOG.md); this file is the status board.

**Current milestone:** 4, accounts and saved progress · **Next:** Milestone 5, boss battle, streak and badges
**Last updated:** Sun 20 Dec 2026

## Completed
| Date | What | Link |
| --- | --- | --- |
| 17 Dec | Repo, README, product spec, roadmap, data model, journal | first commit |
| 18 Dec | Adopted master brief; review, decisions, backlog and this board | docs/PROJECT_BRIEF.md, docs/BRIEF_REVIEW.md |
| 18 Dec | Starter Next.js app (SoulMart welcome page) | app/ |
| 20 Dec | Character, career goal, job offers and office background (D22, D23) | PR #7 |
| 20 Dec | Milestone 3: Missions 7–10, Show answer, Next-question bug fix | PR #6 |
| 19 Dec | Milestone 2: SoulMart data, Missions 3–6, SQL in the browser | PR #5 |
| 18 Dec | Milestone 1: Missions 1–2 playable; all missions open (D18) | PR #3, #4 |
| 18 Dec | B01–B03: tools installed, app runs on Soul's PC, Sarah's message rewritten by Soul, deployed to Vercel | [analyst-quest-rose.vercel.app](https://analyst-quest-rose.vercel.app/) |

## In progress
- Milestone 4 (B19–B23, PR open): Supabase migration with Row Level Security, sign up / log in / log out, answers and XP saved by the server (D24, D25), guests limited to Missions 1–2, delete my account. Tested on a local Postgres (15 SQL checks) and end to end in a browser against a local stand-in for Supabase. Waiting on: Soul runs the setup in [docs/SUPABASE_SETUP.md](docs/SUPABASE_SETUP.md), then playtests and merges.

## Known issues
- Guests' progress (Missions 1–2) is saved only in their browser until they create an account.
- No "Forgot password?" yet (backlog).
- Not yet tested against the real Supabase project: that happens when the setup steps are done.
- On phones the sample data table scrolls sideways.

## Next steps
1. Soul follows docs/SUPABASE_SETUP.md, tests sign-up on the preview, and merges.
2. Milestone 5: boss battle, daily streak, badges.

## Open questions
- None blocking.
