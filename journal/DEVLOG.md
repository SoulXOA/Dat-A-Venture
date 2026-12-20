# Build journal

45 days, one app, building in public. One short entry per build day, newest first. Ten minutes is enough.

Weekly recaps (public posts) are listed in [RECAPS.md](RECAPS.md).

---

<!-- Copy this block for each new day -->
## Day N of 45 · <date>

**Built:** <what shipped today, with a screenshot if there is one>

**Learned:** <one concept, in my own words>

**Problem and fix:** <one thing that went wrong and how I solved it>

**Tomorrow:** <next step>

---

## Day 2 of 45 · Fri 18 Dec 2026

**Built:** Adopted the master product brief and turned it into a backlog, a decision log and a Milestone 1 plan. Then built Milestone 1: Missions 1 and 2 are playable, with feedback and hints on wrong answers, XP that's only awarded once, and the next mission unlocking.

**Learned:** Changing text in `content/chapter-1.json` updated the page without touching any code. That's why mission content lives in JSON, separate from the app.

**Problem and fix:** _(fill in)_

**Tomorrow:** Review the text of Missions 1 and 2, then start Milestone 2 (SoulMart's data and the first SQL missions).

---

## Day 1 of 45 · Thu 17 Dec 2026

**Why I'm building this:** I finished my Master's in Data a year ago and have been applying for analyst jobs ever since, with no luck. The advice I got was mixed: some people said do more certifications, others said build projects. I finished a few certifications, but they were generic and repetitive, and I lost interest. I learn best when I'm engaged, the way I am when I'm playing a game. I know a lot of people learn the same way.

I also knew another simple dashboard wouldn't make me stand out. So I decided to take an entrepreneurial approach: build an app that gamifies learning data analytics, to solve the exact problem I'm living with. I looked around the market and couldn't find what I wanted. AI is everywhere now, and I want to use it as a strength. I'm not a developer, but I can come up with ideas and design the experience, and AI helps me turn them into reality. This project is my proof of work.

**Learned:** Installed and learned the basics of Git, VS Code, Node.js, GitHub Desktop and Vercel.
Cloned my Analyst Quest repo, ran the app locally, edited it, and made my first commit and push.
Deployed it live on Vercel: https://analyst-quest-rose.vercel.app/

**Problem and fix:** npm wasn't recognised in the VS Code terminal. I learned that the terminal has to be restarted after installing Node.js

**How I feel:** nervous at first, because this was unfamiliar territory. When the app ran locally and then went live, I felt genuinely excited and proud of myself.

**Tomorrow:** Sketch the 5 main screens.

## Day 2 — 19 Dec 2026: Relearning SQL while building

**What I learned:** I'm relearning SQL from beginner to advanced while I build the game. I also wrote a few original questions for the challenges, even though they blend in with the rest.

**What I built/tested:** Missions 1–6 are live, and I've played through all of them. I found a bug: in Missions 5 and 6, pressing "Next question" checked my answer before I had typed anything. I reported it, and it's fixed in the next update.

**How it felt:** It felt great to challenge myself by designing the challenges, not just answering them.

**Next:** Missions 7–10 and the Chapter 1 boss.

Day 3 — 20 Dec 2026: Chapter 1 complete, real accounts live

**What I built/tested:**
- Played and merged Missions 7–10 (sorting, grouping and joining in SQL), so all 10 Chapter 1 missions are live.
- Got stuck on a SQL question and realised players need a way out. I designed a "Show answer" rule: after 3 wrong tries you can reveal the answer, but that question earns no XP.
- Shaped the game's story: pick a Woman or Man intern who walks between missions on a map, choose a career goal (Data Analyst up to Head of Analytics), and accept an intern job offer. Higher-paid contracts give less help, and harder questions come later.
- Added an upbeat office background to the landing page and map.
- Set up Supabase (a cloud Postgres database), connected it to Vercel with environment variables, and ran the database script. Sign-up and saved progress now work on my phone and laptop.

**What I learned:**
- How the pieces talk: GitHub stores the code, Vercel builds and publishes it, and the app talks to Supabase with a URL and a publishable key.
- Secret keys and passwords stay out of the code and the chat. They live in Vercel as environment variables.
- The security rules for player data are written in SQL, the language I'm learning.

**How it felt:** I still can't believe the things I'm building as it feels surreal to see my imagination into reality. I am enjoying learning and playing on the journey itself, looking forward to completely deploying the final version of the application.

**Next:** Boss battle "The Disappearing Revenue", daily streaks and badges.