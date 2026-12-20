# Backlog

Prioritised MVP backlog for v0.1 (target **Mon 4 Jan 2027**, Adelaide time). Work top to bottom. P1 = must work, P2 = important, P3 = only if time. Anything new goes to [docs/LATER.md](docs/LATER.md) until v0.1 ships. Status lives in [PROGRESS.md](PROGRESS.md).

## Milestone 0: Foundation (Fri 18 Dec) ✅ done
| ID | P | Item | Done when |
| --- | --- | --- | --- |
| B01 | P1 | Install Node.js, Git, VS Code, GitHub Desktop | `node -v` prints a version |
| B02 | P1 | Starter Next.js + TypeScript + Tailwind app in the repo | `npm run dev` shows the SoulMart welcome page |
| B03 | P1 | Deploy to Vercel | Public URL loads |

## Milestone 1: The smallest playable loop (19–21 Dec) ✅ done 18 Dec
| ID | P | Item | Done when |
| --- | --- | --- | --- |
| B04 | P1 | Content format: `content/` JSON for career, company, missions (questions + explanations) and server-only answer keys | Mission 1 and 2 load from JSON |
| B05 | P1 | Answer checker for multiple choice, number and short text, with tests | `npm test` passes |
| B06 | P1 | Join flow: name + career select (Data Analyst only, others "Coming soon") | Saved in browser |
| B07 | P1 | Mission map, all missions open, recommended next highlighted (D18) | Any mission opens; "Next up" shown |
| B08 | P1 | Mission screen: scenario, objective, explanation, data table, question, feedback + hint | Acceptance criteria 5–7 in [BRIEF_REVIEW](docs/BRIEF_REVIEW.md) |
| B09 | P1 | XP, level and replay-without-XP | Criteria 7–9 |
| B10 | P1 | Missions 1–2 written and approved by Soul | Playable on live URL |

## Milestone 2: Data and SQL (22–24 Dec) ✅ done 19 Dec
| ID | P | Item | Done when |
| --- | --- | --- | --- |
| B11 | P1 | Python script that generates the SoulMart extract (fixed seed, Adelaide drop built in) | CSVs + SQL file committed |
| B12 | P1 | Missions 3–4 (missing/duplicate data, lookups) | Playable |
| B13 | P1 | sql.js spike: run a SELECT in the browser on the extract | Result table renders |
| B14 | P1 | SQL challenge type: editor, run, compare result rows on the server | Equivalent queries pass |
| B15 | P1 | Promotion to Junior Data Analyst after Mission 4 | Promotion card shown |
| B16 | P1 | Missions 5–6 (SELECT, WHERE) | Playable |

## Milestone 3: Rest of Chapter 1 (26–28 Dec) ✅ done 20 Dec
| ID | P | Item | Done when |
| --- | --- | --- | --- |
| B17 | P1 | Missions 7–10 (ORDER BY/LIMIT, GROUP BY/SUM, JOIN, LEFT JOIN/NULL) | Playable |
| B18 | P1 | Responsive check at 375 px and keyboard-only pass | Criteria 10 |

## Extra: character, career goal and job offers (Soul's request, 20 Dec) ✅ done 20 Dec
| ID | P | Item | Done when |
| --- | --- | --- | --- |
| B31 | P2 | Intern character (Woman/Man), landing scene, walking path on the map | Playable, still usable with reduced motion |
| B32 | P2 | "Where do you want to reach on the ladder?" at the start | Goal shown in the player bar |
| B33 | P2 | Job offer page with Guided / Standard / Stretch contracts at every promotion (D22) | Hints and Show answer follow the contract |

## Milestone 4: Accounts and saved progress (29–31 Dec) ✅ done 20 Dec
| ID | P | Item | Done when |
| --- | --- | --- | --- |
| B19 | P2 | Supabase project, migrations for the 7 tables, Row Level Security | Migration files in repo |
| B20 | P2 | Sign up / log in (email) | Brief §19 rows 1, 8 |
| B21 | P2 | Server grades + writes attempt, completion and XP in one transaction | "Complete twice" and "alter XP" tests pass |
| B22 | P2 | Guest limited to Missions 1–2, then "register to save" | — |
| B23 | P2 | Delete my account | Row and auth user removed |

## Milestone 5: Boss, streak, badges (1–2 Jan) 🔍 built 21 Dec, in review
| ID | P | Item | Done when |
| --- | --- | --- | --- |
| B24 | P2 | Boss: The Disappearing Revenue (4 auto-graded steps) + promotion to Data Analyst | Playable |
| B25 | P2 | Daily streak with Daily Practice and weekly freeze (gaps-and-islands SQL) | Streak correct across a missed day |
| B26 | P2 | 3–5 basic achievements (first mission, first SQL, first promotion, 3-day streak, boss) | Shown on profile |
| B27 | P2 | "Chapter 2 coming soon" end screen | — |

## Milestone 6: Ship v0.1 (3–4 Jan)
| ID | P | Item | Done when |
| --- | --- | --- | --- |
| B28 | P2 | `events` tracking for the 6 MVP events | Rows appear in Supabase |
| B29 | P1 | Run the full test plan (brief §19) and record results honestly | TEST_PLAN results committed |
| B30 | P1 | Tag v0.1, update README links, record a 60-second demo | Tag pushed |

## P3: only if time permits
- More story between missions (Sarah's messages)

## After v0.1 (4 Jan)
- Password reset ("Forgot password?")
- Custom email service for sign-up emails (Supabase's built-in one sends only a few an hour)
- Harder question sets for Standard and Stretch contracts, on top of less help (Soul's choice, D22)
- Admin page of event counts

## Portfolio artefacts (alongside the build)
| Artefact | When | Where |
| --- | --- | --- |
| Product vision | Done 18 Dec | [docs/PROJECT_BRIEF.md](docs/PROJECT_BRIEF.md) |
| Requirements + user stories | 19 Dec | [docs/PRODUCT_SPEC.md](docs/PRODUCT_SPEC.md) |
| Backlog + decisions | Done 18 Dec | this file, [DECISIONS.md](DECISIONS.md) |
| ERD | 29 Dec (with migrations) | [docs/DATA_MODEL.md](docs/DATA_MODEL.md) |
| Architecture diagram | 29 Dec | docs/ARCHITECTURE.md |
| Risk register | Done 18 Dec (first cut) | [docs/BRIEF_REVIEW.md](docs/BRIEF_REVIEW.md) |
| Test plan + results | 3–4 Jan | docs/TEST_PLAN.md |
| Demo video | 4 Jan | README |
| Case study | 5–18 Jan | docs/CASE_STUDY.md |
