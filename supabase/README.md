# Supabase

- `migrations/`: database changes, oldest first. Each file is run once, in order, in the Supabase SQL Editor (see [docs/SUPABASE_SETUP.md](../docs/SUPABASE_SETUP.md)).
- `tests/`: checks for the security rules and XP awards. They run on a plain local Postgres, not on Supabase.

## Running the tests locally

```bash
createdb aq_test
psql -d aq_test -f supabase/tests/local-stub.sql        # stand-ins for Supabase's roles and auth schema
psql -d aq_test -v ON_ERROR_STOP=1 -f supabase/migrations/20261220000000_accounts_and_progress.sql
psql -d aq_test -f supabase/tests/accounts.test.sql     # each \echo says what should happen
```

What the tests prove:
- An incomplete play is refused, and a play pays out only once.
- "Show answer" costs XP: one reveal in Mission 2 gives 18 of 25 XP.
- A clean replay earns back the rest (+7), and never more.
- A signed-in player can read only their own rows. They can't add XP, change completions, call the XP function, insert answers, or edit anything but their name, character, goal and contract.
- Deleting the sign-in deletes all of that player's data.
