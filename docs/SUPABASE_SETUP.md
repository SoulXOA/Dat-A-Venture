# Switching on accounts (Supabase)

You do this once. It takes about 15 minutes. Until it's done, the live site keeps working in guest mode, with progress saved in the browser.

> **Never paste the secret key or your database password into a chat, an issue or the code.** They go only into Vercel and your password manager.

## 1. Create the database tables
1. Open your project on [supabase.com](https://supabase.com), then **SQL Editor** in the left menu.
2. Click **New query**.
3. Open [`supabase/migrations/20261220000000_accounts_and_progress.sql`](../supabase/migrations/20261220000000_accounts_and_progress.sql) on GitHub, click **Copy raw file**, and paste it into the editor.
4. Click **Run**. You should see "Success. No rows returned".
5. Check: **Table Editor** now lists `profiles`, `mission_plays`, `mission_attempts`, `mission_completions` and `reward_transactions`, each with "RLS enabled".

## 2. Tell Supabase where the app lives
**Authentication → URL Configuration**:
- **Site URL:** `https://dat-a-venture.vercel.app`
- **Redirect URLs:** add these four:
  - `https://dat-a-venture.vercel.app/**`
  - `https://analyst-quest-rose.vercel.app/**` (the old address, still live)
  - `https://*-soul-xoa.vercel.app/**` (preview links)
  - `http://localhost:3000/**` (your PC)

## 3. Email confirmation
**Authentication → Sign In / Providers → Email**: leave **Confirm email** on. New players get a link by email, and it brings them back to their map.

Supabase's built-in email sends only a few emails an hour, which is fine for testing with friends. Before a public launch, connect a proper email service (backlog).

## 4. Give the app its secret key
1. **Project Settings → API Keys**. Under **Secret keys**, copy the key that starts with `sb_secret_`.
2. In Vercel: **Settings → Environment Variables → Add**:
   - Key: `SUPABASE_SECRET_KEY` (no `NEXT_PUBLIC_` at the front: that keeps it off players' devices)
   - Value: the secret key
   - Environments: **Production** and **Preview**
   - Tick **Sensitive**
3. Redeploy: **Deployments**, then **⋯ → Redeploy** on the latest one.

## 5. Check it works
1. Open the live site in a private window. The landing page now says "Already have an account? Log in".
2. Play Mission 1 as a guest, then click **Save my progress** and create an account.
3. Confirm your email, and you land on your map with Mission 1's 10 XP.
4. In Supabase, **Table Editor → reward_transactions** shows one row of 10.

## Later database scripts
Each new file in [`supabase/migrations/`](../supabase/migrations/) is run once, in date order, the same way as step 1: SQL Editor, New query, paste, Run.

| File | What it adds | Run? |
| --- | --- | --- |
| `20261220000000_accounts_and_progress.sql` | Accounts, plays, XP | ✅ done 20 Dec |
| `20261221000000_streaks.sql` | Daily streak, Daily Practice | Milestone 5 |
| `20261222000000_events.sql` | Usage events for analytics | Milestone 6 |
| `20261223000000_pathway.sql` | Saves the Start-up or Big Corporation choice | 3D intro |

## On your PC (optional)
Create a file called `.env.local` in the project folder (it's ignored by Git) with:
```
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=...
SUPABASE_SECRET_KEY=...
```
