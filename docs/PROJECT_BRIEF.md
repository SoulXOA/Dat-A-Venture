# Analyst Quest: Master Product and Development Brief

> **Renamed 21 Dec 2026:** the product is now **Dat-A Journey** (see DECISIONS D31). This brief keeps its original wording.

**Version:** 1.0 · **Founder:** Soul Sharma · **Category:** Gamified career learning platform
**Initial platform:** Responsive web application · **Target MVP:** 4 January 2027

> **How to use this file.** This is the long-term product vision, drafted with Microsoft Copilot and adopted on 18 Dec 2026. It is the source of truth for *direction*. Where the MVP deliberately does less, or does something differently, the reason is recorded in [DECISIONS.md](../DECISIONS.md), and that file wins for the MVP. Work items live in [BACKLOG.md](../BACKLOG.md); status lives in [PROGRESS.md](../PROGRESS.md). The first review of this brief is in [BRIEF_REVIEW.md](BRIEF_REVIEW.md).

---

## 1. Product vision

Build Analyst Quest, an interactive, story-driven learning platform where users develop professional skills through simulated employment, realistic business challenges, career progression and gamified rewards.

The experience combines:

| Inspiration | What we take from it |
| --- | --- |
| Duolingo | Short lessons, daily challenges, XP, achievements and streaks |
| RPG | Characters, quests, levels, skill trees, unlockable worlds and boss battles |
| Career simulator | Employment, promotions, virtual salaries, performance reviews and career changes |
| Business tycoon | Eventually, players set up and run virtual consulting businesses |

**Core philosophy:** Learn → Practise → Apply → Earn → Progress → Unlock

The game must teach real, transferable professional skills. It must not reward users for simply watching videos or repeatedly clicking buttons.

## 2. Naming and branding

**Product:** Analyst Quest
**Tagline (suggested):** "Learn Skills. Build Careers. Conquer Challenges."
**Brand personality:** adventurous, professional, modern, intelligent, motivating, approachable.

### Fictional company universe

All fictional employers use the "Soul" naming convention.

| Company | Industry | Learning opportunities |
| --- | --- | --- |
| **SoulMart** | Retail and e-commerce | Sales, customers, inventory, profitability |
| SoulGrid | Energy and utilities | Energy consumption, forecasting, operational analytics |
| SoulBank | Banking and finance | Financial analytics, transactions, risk |
| SoulHealth | Healthcare | Appointments, hospital operations, resource planning |
| SoulLogistics | Logistics | Supply chains, deliveries, inventory |
| SoulAir | Aviation | Flight operations, bookings, customer experience |
| SoulTech | Technology | Product analytics, SaaS metrics, software development |
| SoulManufacturing | Manufacturing | Production efficiency, quality control, supply chains |

These are proposed fictional brands; trademark and domain availability have not been checked. **First playable company: SoulMart.**

## 3. Target users

**Primary:** beginners and career changers who want to enter data analytics, business analysis, data engineering or data science.
**Secondary:** university students, recent graduates, professionals changing careers, self-taught learners, employees seeking development.

**Initial target user:** an adult beginner with limited technical knowledge who can spend 15 to 30 minutes a day. The platform explains unfamiliar concepts without assuming programming experience.

## 4. Core game design

Three separate progression systems:

| System | Purpose |
| --- | --- |
| Player level | Overall experience across the platform |
| Career rank | Demonstrated competence in one career |
| Skill mastery | Verified ability in individual skills |

### Player levels (game titles, not qualifications)

| Level | Title |
| --- | --- |
| 1–5 | Rookie Explorer |
| 6–10 | Data Apprentice |
| 11–20 | Skilled Investigator |
| 21–35 | Professional Analyst |
| 36–50 | Data Strategist |
| 51+ | Master of Insights |

### Career ranks

Each career progresses independently.

- **Data Analyst:** Data Intern → Junior Data Analyst → Data Analyst → Senior Data Analyst → Analytics Lead → Head of Analytics
- **Data Engineer:** Engineering Trainee → Junior Data Engineer → Data Engineer → Senior Data Engineer → Data Engineering Lead → Head of Data Engineering

Players keep transferable skills when switching careers (SQL earned as a Data Analyst counts towards Data Engineering requirements), but switching never grants seniority in the new career.

## 5. Game economy

### Experience points (XP)

XP represents learning activity and demonstrated progress.

| Activity | XP |
| --- | --- |
| Introductory lesson | 10 |
| Basic exercise | 25 |
| Intermediate exercise | 50 |
| Advanced exercise | 100 |
| Boss battle | 250 |
| Demonstrated mastery | 150 |

XP is awarded only after verified completion. Replaying a completed mission gives practice, not unlimited XP.

### SoulCoins

Fictional in-game currency, earned through missions, promotions, projects and special challenges. Eventually spent on character customisation, office decorations, cosmetic items and optional story content.

SoulCoins have **no real-world cash value**, cannot be withdrawn or exchanged for money, and must never be presented as an investment. In the MVP they are a simple, non-purchasable reward.

### Virtual salaries

Fictional salaries based on simulated career rank, separate from SoulCoins and from real money. Purely part of the simulation.

## 6. Learning system

Every mission follows this structure:

1. Business scenario
2. Learning objective
3. Short explanation
4. Interactive challenge
5. Answer submission
6. Automated assessment
7. Explanation and feedback
8. Reward
9. Next mission unlocked

| Tier | Difficulty | Expected activity |
| --- | --- | --- |
| 1 | Beginner | Recognise and apply basic concepts |
| 2 | Foundation | Solve guided problems |
| 3 | Intermediate | Solve less structured problems |
| 4 | Advanced | Analyse realistic business scenarios |
| 5 | Expert | Complete complex, multi-step projects |

Difficulty must come from more reasoning and technical complexity, not from longer questions.

## 7. First game world: SoulMart

**SoulMart Retail Group** · Retail and e-commerce · HQ Melbourne · operates Australia-wide.
Fictional details: 25 stores, 50,000 customers, 500 products, 200 employees, an online shop. All company details and data are synthetic.

**Story.** SoulMart is expanding fast but struggling with inconsistent reporting, falling profitability and fragmented data. The player joins the Business Intelligence team. Their fictional manager, **Sarah Mitchell**, assigns increasingly complex missions. As the player progresses they uncover bigger organisational problems, and the missions join up into one business story.

## 8. SoulMart mission roadmap

### Chapter 1: Your First Job

| # | Title | Learning objective |
| --- | --- | --- |
| 1 | Welcome to SoulMart | Understand datasets, rows and columns |
| 2 | The Sales Counter | Calculate totals and averages |
| 3 | The Missing Records | Identify missing and duplicate data |
| 4 | Product Detective | Understand lookups |
| 5 | Enter the Database | SQL SELECT |
| 6 | The Adelaide Mystery | SQL WHERE |
| 7 | Top Sellers | ORDER BY and LIMIT |
| 8 | The Revenue Question | GROUP BY and SUM |
| 9 | Customer Connection | JOIN |
| 10 | The Missing Orders | LEFT JOIN and NULL |

### Boss battle: The Disappearing Revenue

SoulMart's Adelaide operations show a fictional 18% revenue decline. The full version has the player investigate revenue trends, product performance, customer behaviour, order volumes and possible causes, then submit findings supported by data.

The game must distinguish **correlation, possible explanations and proven causes**. A correct analysis does not automatically claim to have proven why revenue fell.

**MVP version (simplified):** players get a small synthetic sales dataset and must (1) find total revenue, (2) compare two periods, (3) find the category with the largest decline, and (4) choose the conclusion the evidence supports. All four steps are assessed automatically. The full SQL and Power BI investigation comes later.

## 9. Future career pathways

The first version supports the *concept* of multiple careers without their content.

| Career | Core skills |
| --- | --- |
| Data Analyst | Excel, SQL, data cleaning, statistics, Power BI, data storytelling |
| Business Analyst | Requirements elicitation, stakeholder analysis, process mapping, user stories, acceptance criteria, business cases, UAT |
| Data Engineer | SQL, Python, pipelines, ETL/ELT, data warehouses, cloud platforms, data quality |
| Data Scientist | Python, statistics, probability, machine learning, model evaluation, experimentation, predictive analytics |

Careers share common foundation skills.

## 10. MVP technical requirements

| Component | Technology |
| --- | --- |
| Frontend | Next.js |
| Language | TypeScript |
| Styling | Tailwind CSS |
| Database | Supabase PostgreSQL |
| Authentication | Supabase Auth |
| Version control | GitHub |
| Hosting | Vercel or another suitable host |
| Analytics | PostHog, subject to privacy configuration (see DECISIONS.md) |
| Payments | Stripe, future phase |

**Architecture.** Modular. Keep separate: authentication, career progression, mission content, answer assessment, rewards, player profiles, analytics. Do not couple game mechanics to the Data Analyst career; future careers reuse the same systems.

**Separate content from code.** Mission questions, explanations, rewards and objectives are structured content, not hard-coded into React components. For the first ten missions a version-controlled JSON file is enough; move to database-managed content later.

## 11. Database design (long-term)

| Table | Purpose |
| --- | --- |
| profiles | User identity and profile |
| career_paths | Available careers |
| companies | Fictional employers |
| skills | Individual competencies |
| missions | Mission definitions |
| mission_skills | Skills each mission assesses |
| mission_attempts | Player submissions |
| user_progress | XP and career progression |
| user_skill_mastery | Verified skill progress |
| achievements | Available achievements |
| user_achievements | Earned achievements |
| reward_transactions | Auditable XP and currency changes |

Rules: unique identifiers; foreign keys; prevent duplicate reward claims; protect private records; keep mission completion history; separate player-facing rewards from assessment records; use migrations; use Row Level Security.

The MVP subset is in [DATA_MODEL.md](DATA_MODEL.md).

## 12. Assessment engine

One of the most important components.

**MVP question types:** multiple choice, numeric answers, short text with carefully defined accepted answers, SQL query interpretation, restricted SQL exercises.

**SQL safety.** Never run unrestricted player SQL against the production database. Use a separate restricted environment or a controlled assessment system; for the MVP prefer predefined exercises with deterministic validation. Verify the *result*, not the exact query text, so equivalent correct queries pass.

**Feedback on a wrong answer:** explain what is wrong, offer a relevant hint, allow another attempt, give a worked explanation when appropriate. Never invent a successful result.

## 13. User experience

**Screens:** landing, registration/login, character creation, career selection, player dashboard, company overview, mission map, mission details, challenge, results and rewards, player profile, skill progression. Early sprints may combine screens.

**Accessibility (target WCAG 2.2 AA):** works on desktop and mobile; keyboard navigation; readable fonts and enough contrast; text alternatives for meaningful images; never rely on colour alone; respect reduced-motion; avoid excessive animation.

## 14. Not yet

Multiplayer competitions, real-time chat, AI-generated missions, AI virtual managers, advanced avatar customisation, complex animated worlds, virtual consulting businesses, native Android/iOS apps, paid subscriptions, public leaderboards, user-generated content. None of these may delay the MVP. (Tracked in [LATER.md](LATER.md).)

## 15. Privacy, security and legal

**Privacy:** collect only what is needed; no sensitive personal data; **no real SAPOL operational information**; synthetic business data only; explain what is collected; account deletion before public launch; retention and deletion rules.

**Security:** no secret keys in frontend code; validate input on the server; protect sessions; least-privilege database access; rate limiting where appropriate; players cannot edit XP directly; no unrestricted code execution.

**Before commercial launch:** trademark checks for Analyst Quest and the Soul-branded names; domain availability; terms and privacy notice; Australian business registration and tax; software licences; payment processing requirements. Never claim fictional ranks are recognised certifications.

## 16. Analytics

| Metric | Purpose |
| --- | --- |
| Activation rate | % completing their first mission |
| Mission completion rate | Difficulty and usability |
| D1 retention | Return after one day |
| D7 retention | Return after seven days |
| Average session duration | Engagement |
| Skill assessment accuracy | Learning progress |
| Mission abandonment | Find friction |
| Career-path selection | Player preferences |

**MVP events:** account created, career selected, mission started, answer submitted, mission completed, level increased. No unnecessary personal information.

## 17. Monetisation (later)

No paid subscriptions during the first sprint; first validate that people find it useful and come back.

- **Free:** introductory missions, basic progression, limited career content
- **Pro:** full career paths, advanced challenges, portfolio projects, detailed progress insights
- **Premium:** personalised recommendations, AI-assisted feedback, advanced simulations

Test prices with real prospective users. The core learning experience must not depend on manipulative reward mechanics.

## 18. Development schedule

**Window:** 19 December 2026 to 4 January 2027. The founder builds independently while learning the technologies.

- **Priority 1, must work:** Next.js app, SoulMart world, Data Analyst career selection, ten playable missions, answer validation, XP, basic progression, responsive interface.
- **Priority 2, important:** authentication, persistent progress, boss battle, basic achievements, public deployment.
- **Priority 3, if time permits:** virtual salaries, more story, better character customisation, animations, analytics dashboard.

**Delivery principle:** a working learning loop beats visual polish.

## 19. Testing and acceptance criteria

| Test | Expected result |
| --- | --- |
| New user registers | Account created |
| User selects Data Analyst | Career saved |
| User starts a mission | Correct content shown |
| Wrong answer | Useful feedback shown |
| Correct answer | Mission completed |
| Mission completed twice | XP not duplicated |
| Page refresh | Progress kept |
| Log out and back in | Progress restored |
| Locked mission opened | Access refused |
| Mobile browser | Interface usable |
| User tries to change XP | Server rejects it |

A critical failure in authentication, data protection or reward integrity blocks public release until fixed.

## 20. Portfolio and employment outcomes

The build should produce evidence for Business Analyst, Junior Data Analyst, Product Analyst, Project Officer and Junior Technical Analyst roles.

Artefacts: product vision, business requirements, functional requirements, user stories, acceptance criteria, database ERD, architecture diagram, test plan, risk register, product backlog, working application, GitHub repository, product demo, final case study. They must reflect real work done, not generic templates. (Which ones are produced when is in [BACKLOG.md](../BACKLOG.md).)

## 21. Working agreement with Claude

Claude acts as senior technical architect, full-stack mentor, game systems designer, business analyst and QA reviewer. Soul is the solo founder, learning development while building.

- Treat this brief as the source of truth; record deviations in DECISIONS.md.
- Build in small, independently testable milestones; core learning loop first.
- Next.js, TypeScript, Tailwind CSS, Supabase.
- Explain unfamiliar concepts in beginner-friendly language.
- Give exact file paths and complete, working code for the current task.
- Explain how to run and test each feature; never assume code works without testing.
- No unnecessary dependencies; secure practices.
- Keep MVP and future features clearly apart.
- Keep DECISIONS.md, BACKLOG.md and PROGRESS.md up to date.
- Help Soul understand the code rather than copy it blindly.
- Warn when a request threatens the deadline; suggest simpler alternatives.
- Never fabricate test results or claim a deployment without evidence.
- Keep the app maintainable and expandable.
- Ask only when a decision genuinely blocks development; otherwise assume and document.

## 22. Product decisions recommended up front

| Question | Recommended decision |
| --- | --- |
| Account needed immediately? | No: guest demo first, then register to save progress |
| Can users change careers? | Yes, keeping transferable skills |
| Does XP decay with inactivity? | No |
| Do streaks reset permanently? | No: forgiving streak mechanics |
| Are missions replayable? | Yes, without unlimited rewards |
| Can users skip lessons? | Yes, by passing a skill assessment |
| Does AI grade every answer? | No: deterministic assessment first |
| Offline mode? | Not in MVP |
| Export progress? | Future |
| Certificates? | Completion badges, never professional certifications |
| Children as audience? | No, adult learners first |
| Advertising? | No, not in MVP |
| One database for all careers? | Yes, with career-specific progression |
| Global launch? | Build for international, test first with English-speaking Australian users |

## First milestone

> A user opens Analyst Quest, joins SoulMart, completes a genuine data challenge, receives accurate feedback, earns XP and unlocks the next mission.

Everything else supports that experience.
