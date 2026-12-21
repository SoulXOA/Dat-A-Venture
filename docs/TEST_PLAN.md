# Test plan and results: v0.1

The acceptance tests from the brief (§19), plus the checks that protect rewards and data. A critical failure in sign-in, data protection or reward integrity blocks release.

**How things were tested**
- **Unit:** `npm test` (Vitest). It covers grading, XP rules, levels, offers, badges, every mission's content and answer key, and that the SQL answers match the data.
- **Database:** `supabase/tests/*.sql` on a local Postgres 16, with stand-ins for Supabase's roles (see [supabase/README.md](../supabase/README.md)).
- **Browser (local):** Playwright in Chromium at phone width (390 px), against the built app. For account features the app talked to a local stand-in for Supabase's Auth and REST APIs, which ran every query as the real database role with Row Level Security. This stand-in is close to Supabase, but it isn't Supabase.
- **Live site:** checks by Soul on https://dat-a-venture.vercel.app with the real Supabase project.

Last full run: 20–21 Dec 2026, Milestones 1–6.

## Brief §19 acceptance tests

| # | Test | Expected | How tested | Result |
| --- | --- | --- | --- | --- |
| 1 | New user registers | Account created | Browser (local): sign-up creates the sign-in and profile, with or without email confirmation. **Live:** Soul signed up on phone and in a private window, 20 Dec | ✅ Pass |
| 2 | User selects Data Analyst | Career saved | Browser (local): join → offer → map; the profile row has the career, character, goal and contract | ✅ Pass |
| 3 | User starts a mission | Correct content shown | Browser (local): every mission's brief and questions; unit: every question has an answer key | ✅ Pass |
| 4 | Wrong answer | Useful feedback shown | Browser (local): wrong number, choice and SQL answers each show a specific explanation, then a hint; unit: feedback for known mistakes | ✅ Pass |
| 5 | Correct answer | Mission completed | Browser (local): Missions 1–10 and the boss completed with correct answers | ✅ Pass |
| 6 | Mission completed twice | XP not duplicated | Database: a replay pays 0 mission XP; a play can't be completed twice. Browser (local): replay shows "already earned" | ✅ Pass |
| 7 | Page refresh | Progress kept | Browser (local): XP unchanged after reload, for guests (browser storage) and accounts (database) | ✅ Pass |
| 8 | Log out and back in | Progress restored | Browser (local): log out, log in → same XP and missions | ✅ Pass |
| 9 | Locked mission opened | Access refused | Changed by decision D18: every mission is open to players with an account. Guests opening Missions 3+ see "Create a free account" and can't start | ✅ Pass (as changed) |
| 10 | Mobile browser | Interface usable | Browser (local) at 390 px: no sideways scrolling on the map; long data tables scroll inside their box. **Live:** Soul played on a phone, 20 Dec | ✅ Pass |
| 11 | User tries to change XP | Server rejects it | Database: players can't insert XP, change completions, call the XP function or insert answers (permission denied). Browser (local): with the player's own sign-in token, direct API calls to add XP, finish a play or fake an answer each return 403 | ✅ Pass |

## Reward integrity and data protection

| # | Check | How tested | Result |
| --- | --- | --- | --- |
| R1 | Answer keys never reach the browser | Searched the built browser files (21 Dec) for every SQL solution. None of the answer key files are there. 3 of 17 SQL solutions do appear, because the warm-up question in Missions 5, 8 and 9 asks you to run the lesson's own example on purpose | ✅ Pass |
| R2 | The secret key never reaches the browser | Built with a test secret key and searched the browser files (21 Dec): 0 matches | ✅ Pass |
| R3 | "Show answer" costs XP, and the browser can't hide it | Database: one reveal in Mission 2 → 18 of 25 XP; a clean replay → +7, then 0. Recorded on the server against the play | ✅ Pass |
| R4 | Players see only their own data | Database: Row Level Security on every table; another player's rows aren't visible; visitors who aren't signed in can't read any table | ✅ Pass |
| R5 | Delete my account removes everything | Browser (local) + database: 0 rows left for the player in every table | ✅ Pass |
| R6 | Daily Practice pays once a day | Database: second replay the same day → 0 | ✅ Pass |
| R7 | Streak can't be faked | Days come from the database clock (Adelaide time); players can't write activity | ✅ Pass |
| R8 | Events hold no personal data and can't be read by players | Database: only six event names, small properties, no read or write access for players | ✅ Pass |
| R9 | Friends can sign up and log in without any email (D34) | Browser (local, 22 Dec): new sign-up lands signed in; an account stuck unconfirmed is refused with a wrong password and let in with the right one; signing up twice with one email is refused with a helpful message | ✅ Pass |
| R10 | Forgot password resets safely | Browser (local, 22 Dec): the reset request gives the same answer whether or not the email exists; the link opened in a different browser leads to the new-password page; the old password stops working and the new one works; the same link can't be used twice; email links can only send players to pages on this site (unit test) | ✅ Pass (live emails need the SMTP setup in SUPABASE_SETUP step 3) |

## Accessibility (WCAG 2.2 AA target)

| Check | Result |
| --- | --- |
| Keyboard only: start, answer, Ctrl+Enter to run SQL, next question | ✅ Pass (local) |
| Focus moves to each new question for screen readers | ✅ Pass (local) |
| Walking animation off with "reduce motion" | ✅ Pass (local) |
| Status not shown by colour alone (Completed / Next up text) | ✅ Pass |
| 3D intro: keyboard only, with reduced motion, from start to map (11 s) | ✅ Pass (local) |
| 3D intro: no WebGL → plain form at /join | ✅ Pass (local) |
| 3D intro on a phone (390 px): questions in the bottom sheet, scene above | ✅ Pass (local, software 3D) |
| Full screen-reader run-through (NVDA or VoiceOver) | ⏳ Not done yet |

## To check on the live site before announcing v0.1 (Soul)
Tick each box when it's done on https://dat-a-venture.vercel.app, then commit this file.

- [ ] All three database scripts have been run in Supabase (accounts, streaks, events)
- [ ] Guest: play Mission 1, then the "Save my progress" button → sign-up email arrives → link opens your map with Mission 1's XP
- [ ] Mission 2 with one "Show answer" gives 18 XP
- [ ] Next day: replay a mission → +5 XP Daily Practice and 🔥 2-day streak
- [ ] Boss battle completes and promotes you to Data Analyst
- [ ] Log out, then log in on another device → same XP and badges
- [ ] Supabase → Table Editor → `events` has rows
- [ ] Delete a test account → it can't log in again

## Known issues at v0.1
- No "Forgot password?" yet.
- Supabase's built-in email sends only a few emails an hour: fine for a small beta.
- Streak days use Adelaide time for everyone.
- A guest's events before sign-up aren't linked to their new account in analytics.
