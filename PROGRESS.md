# Progress

Where the build is right now. Update at the end of every session. Daily story and learnings go in the [build journal](journal/DEVLOG.md); this file is the status board.

**Current milestone:** 6, ship v0.1 (4 Jan) · **Final goal:** Google Play and App Store (see [backlog](BACKLOG.md#final-goal-a-phone-app-in-the-stores-soul-20-dec))
**Last updated:** Mon 21 Dec 2026

## Completed
| Date | What | Link |
| --- | --- | --- |
| 22 Dec | Fixed log-in for friends (no confirmation email needed) and added "Forgot password?" | DECISIONS D34 |
| 21 Dec | New home page, grown-up visual style, Resources page, and Casework with The Loyalty Pilot | DECISIONS D32, D33 |
| 21 Dec | Renamed the product to **Dat-A Venture** (app, README, docs) | DECISIONS D31 |
| 17 Dec | Repo, README, product spec, roadmap, data model, journal | first commit |
| 18 Dec | Adopted master brief; review, decisions, backlog and this board | docs/PROJECT_BRIEF.md, docs/BRIEF_REVIEW.md |
| 18 Dec | Starter Next.js app (SoulMart welcome page) | app/ |
| 21 Dec | Milestone 6: usage events, analytics SQL, test plan; app-store final goal in the backlog | PR #10 |
| 20 Dec | Milestone 5: boss battle, daily streak, five badges; data regenerated so the Adelaide story is true | PR #9 |
| 20 Dec | Milestone 4: accounts, saved progress, XP awarded by the database; Supabase set up and sign-up confirmed working on the live site | PR #8 |
| 20 Dec | Character, career goal, job offers and office background (D22, D23) | PR #7 |
| 20 Dec | Milestone 3: Missions 7–10, Show answer, Next-question bug fix | PR #6 |
| 19 Dec | Milestone 2: SoulMart data, Missions 3–6, SQL in the browser | PR #5 |
| 18 Dec | Milestone 1: Missions 1–2 playable; all missions open (D18) | PR #3, #4 |
| 18 Dec | B01–B03: tools installed, app runs on Soul's PC, Sarah's message rewritten by Soul, deployed to Vercel | [analyst-quest-rose.vercel.app](https://analyst-quest-rose.vercel.app/) |

## In progress
- 3D intro (D29, PR open): character, Start-up or Big Corporation, HR meeting with the offer on the table, staff badge, desk, and into the journey map. Waiting on: Soul runs `supabase/migrations/20261223000000_pathway.sql`, plays it on the preview, and merges.
- Milestone 6: tag v0.1 and record the demo on 4 Jan; Soul works through the live-site checklist in [TEST_PLAN.md](docs/TEST_PLAN.md).

## Known issues
- Guests' progress (Missions 1–2) is saved only in their browser until they create an account.
- No "Forgot password?" yet (backlog).
- Streak days use Adelaide time for everyone.
- On phones long data tables scroll sideways inside their box.
- A guest's events before sign-up aren't linked to their account in analytics.

## Next steps
1. Soul runs the events script, checks the live site against the test plan, and merges.
2. 4 Jan: tag v0.1 and record the 60-second demo.
3. After v0.1: installable phone app (PWA), then Google Play.

## Open questions
- None blocking.
