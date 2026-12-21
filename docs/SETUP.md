# Setup and Build Day 1 plan

**When:** Friday 18 Dec 2026, from 5 pm Adelaide time. **How long:** about 2 to 2½ hours, with a break.
**Goal for tonight (Milestone 0):** the Dat-A Venture starter page runs on your computer **and** is live on the internet at your own Vercel address.

You don't write code tonight. You install the tools, get the code Claude wrote onto your computer, run it, make one small change yourself, and publish it. Tick each box as you go.

---

## Before you start (5 min)

- [ ] On GitHub, open the pull request "Adopt master brief, plan MVP, add starter app" and press **Merge pull request**, then **Confirm merge**. This puts the starter app on the `main` branch.

## Step 1: Install the tools (30 min)

Install these four, accepting the default options each time.

| Tool | What it is | Where to get it |
| --- | --- | --- |
| **Node.js** (the version labelled **LTS**) | Runs JavaScript on your computer; Next.js needs it | nodejs.org |
| **Git** | Tracks every change to the code | git-scm.com |
| **VS Code** | The editor where you'll read and change code | code.visualstudio.com |
| **GitHub Desktop** | Buttons instead of git commands for saving and uploading work | desktop.github.com |

Check it worked: open VS Code, choose **Terminal → New Terminal**, type `node -v` and press Enter. You should see a version number like `v24…` (anything 20.9 or higher works).

> **New word, terminal:** a window where you type commands instead of clicking. You'll only need three commands tonight.

## Step 2: Get the code onto your computer (15 min)

1. Open GitHub Desktop and sign in with your GitHub account (SoulXOA).
2. **File → Clone repository**, pick `SoulXOA/Dat-A-Venture` (renamed from analyst-quest on 21 Dec), choose a folder such as `Documents/GitHub`, press **Clone**.
3. Press **Open in Visual Studio Code**.

> **New word, clone:** a full copy of the project on your computer, linked to GitHub so you can send changes back.

## Step 3: Run the app (15 min)

In VS Code's terminal (it opens inside the project folder):

```bash
npm install
```
This downloads the building blocks the app needs into a `node_modules` folder (a few minutes, lots of text is normal).

```bash
npm run dev
```
When it says **Ready**, open http://localhost:3000 in your browser. You should see **"Day 1 at SoulMart Retail Group"**, Sarah Mitchell's welcome and the Chapter 1 mission list.

> **New word, localhost:** your own computer acting as a website. Only you can see it. Press `Ctrl + C` in the terminal to stop it.

## Step 4: Make your first change (20 min)

This is how every feature will work: change a file, the page updates.

1. In VS Code, open `content/chapter-1.json`.
2. Change Sarah's `welcome` message to something in your own words. Save (`Ctrl + S`).
3. Look at the browser: the text changes instantly, without touching any code. That's the "content separate from code" decision (D7 in [DECISIONS.md](../DECISIONS.md)) working.
4. Now open `app/page.tsx` and read it top to bottom. Find the line `chapter.missions.map(...)`: it means "for every mission in the JSON, draw one card". Ask Claude about any line you don't understand.

## Step 5: Save and upload your change (10 min)

1. Switch to GitHub Desktop. It lists the file you changed.
2. Bottom left, type a summary like `Rewrite Sarah's welcome message`, press **Commit to main**.
3. Press **Push origin**.

> **New words, commit and push:** a commit is a saved snapshot with a message; push sends your snapshots to GitHub.

## Step 6: Publish to the internet with Vercel (20 min)

1. Go to vercel.com, **Sign up** with **Continue with GitHub** (choose the free Hobby plan).
2. **Add New → Project**, find `analyst-quest`, press **Import**. If it isn't listed, press **Adjust GitHub App Permissions** and allow the repo.
3. Leave all settings as they are (Vercel recognises Next.js) and press **Deploy**.
4. After about a minute you get a link like `analyst-quest-xxxx.vercel.app`. Open it on your phone too.

From now on, every push to `main` updates the live site automatically.

## Step 7: Write it down (10 min)

1. Add a **Day 2 of 45** entry to `journal/DEVLOG.md` (built, learned, problem and fix, tomorrow).
2. In `PROGRESS.md`, move B01–B03 to **Completed** with your Vercel link.
3. Commit and push both (Step 5 again).
4. Send the Vercel link to Claude so it can go on the README and portfolio.

Optional: a short LinkedIn post, "Day 2 of building Dat-A Venture in public: the first page is live", with a phone screenshot.

---

## If something goes wrong

| Problem | Try this |
| --- | --- |
| `node` or `npm` "not recognised" | Close and reopen VS Code (or restart the computer) after installing Node.js |
| `npm install` shows **warnings** | Normal. Only red **ERR!** lines matter |
| Port 3000 is in use | The app opens on 3001 instead; use the address the terminal shows |
| Vercel build fails | Copy the red error text from the Vercel build log and paste it to Claude |
| Anything else | Screenshot it and send it to Claude. Being stuck for more than 15 minutes is a signal to ask, not to push on |

## Coming next: Milestone 1 (19–21 Dec)

Claude builds the first real loop: join SoulMart, open Mission 1, answer, get feedback, earn XP, unlock Mission 2. Your job: review and approve the text of Missions 1 and 2, then test it against the acceptance criteria in [BRIEF_REVIEW.md](BRIEF_REVIEW.md#acceptance-criteria-for-milestone-1).

Not needed until 29 Dec: a Supabase account (supabase.com, sign up with GitHub).
