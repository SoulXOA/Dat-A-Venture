# Product spec: MVP v0.1

**One line:** a browser game where you join SoulMart, a fictional retailer, as a Data Intern and get promoted by solving real data problems, first with spreadsheet thinking and then with SQL.

The long-term vision is the [project brief](PROJECT_BRIEF.md). This page is what ships on **4 Jan 2027**; the reasons for each cut are in [DECISIONS.md](../DECISIONS.md) and the work items in [BACKLOG.md](../BACKLOG.md).

## Who it's for
Adult beginners and career changers with 15 to 30 minutes a day and no programming background.

## The story
The player joins SoulMart's Business Intelligence team. Their manager, Sarah Mitchell, hands out Chapter 1's ten missions; the missions build up to a boss battle, *The Disappearing Revenue*, about an 18% revenue drop in Adelaide.

## In the MVP
- One company (SoulMart), one career (Data Analyst); other careers shown as "Coming soon"
- 10 missions + a simplified boss, each with scenario, objective, explanation, challenge, feedback with hints, reward
- Question types: multiple choice, number, short text, SQL (run in the browser, result checked)
- XP (once per mission), player level and titles, ranks: Data Intern → Junior Data Analyst → Data Analyst
- Daily streak with Daily Practice and one freeze a week
- Guest play for Missions 1–2, then sign-up to save progress; account deletion
- 3–5 basic achievements
- Our own event tracking (6 events)
- Works on phones, keyboard accessible, respects reduced motion

## Not in the MVP
SoulCoins, virtual salaries (beyond a text line), skill mastery screens, other careers or companies, leaderboards, AI features, payments. See [LATER.md](LATER.md).

## User stories
| As a… | I want to… | So that… |
| --- | --- | --- |
| beginner | start playing without creating an account | I can see if it's for me |
| player | get an explanation and a hint when I'm wrong | I learn instead of guessing |
| player | see XP, level and rank go up | I feel progress |
| player | keep my progress after closing the browser | I can come back tomorrow |
| player | keep my streak alive even when I've done every mission | the habit doesn't break |
| player | delete my account | I control my data |
| founder | change mission text without touching code | fixing content is quick |
| founder | see which missions people abandon | I know what to improve |

## How we'll know it works
| Metric | Target by 18 Jan |
| --- | --- |
| Activation: players who finish Mission 1 | _set after testing_ |
| Day-1 retention | _set after testing_ |
| Day-7 retention | _set after testing_ |
| Players promoted to Junior Data Analyst | _set after testing_ |
| Mission abandonment (started, not finished) | _set after testing_ |
