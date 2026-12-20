# Data model

Player data lives in Supabase (Postgres). Game content (careers, companies, missions, skills, achievements) lives in JSON files in `content/` and is referred to by text ids such as `m01` (see [DECISIONS.md](../DECISIONS.md) D7). Milestone 4 built the first five tables on 20 Dec ([migration](../supabase/migrations/20261220000000_accounts_and_progress.sql)); `DAILY_ACTIVITY` came with Milestone 5 ([streaks migration](../supabase/migrations/20261221000000_streaks.sql)) and `EVENTS` with Milestone 6 ([events migration](../supabase/migrations/20261222000000_events.sql)). `USER_ACHIEVEMENTS` was dropped: badges are worked out from progress (D27); the long-term table list is in the [brief](PROJECT_BRIEF.md#11-database-design-long-term).

```mermaid
erDiagram
    PROFILES ||--o{ MISSION_PLAYS : starts
    MISSION_PLAYS ||--o{ MISSION_ATTEMPTS : records
    PROFILES ||--o{ MISSION_ATTEMPTS : makes
    PROFILES ||--o{ MISSION_COMPLETIONS : earns
    PROFILES ||--o{ REWARD_TRANSACTIONS : receives
    PROFILES ||--o{ DAILY_ACTIVITY : logs
    PROFILES |o--o{ EVENTS : generates

    PROFILES {
        uuid id PK "same as the sign-in user id"
        text display_name
        text career_id "data_analyst"
        text avatar "man or woman"
        text goal "rung of the ladder"
        text pathway "startup or corporate"
        text contract_id "guided, standard, stretch"
        text contract_rank
        timestamptz created_at
    }
    MISSION_PLAYS {
        uuid id PK
        uuid user_id FK
        text mission_id
        timestamptz started_at
        timestamptz completed_at "set once, by complete_play"
    }
    MISSION_ATTEMPTS {
        uuid id PK
        uuid user_id FK
        uuid play_id FK
        text mission_id "from content JSON"
        text question_id
        jsonb answer
        bool is_correct
        bool revealed "Show answer used"
        timestamptz created_at
    }
    MISSION_COMPLETIONS {
        uuid user_id PK
        text mission_id PK
        timestamptz completed_at
        int xp_awarded "never more than the mission's XP"
    }
    REWARD_TRANSACTIONS {
        uuid id PK
        uuid user_id FK
        int amount "XP"
        text source_key "unique per user: mission:m01, practice:2026-12-20"
        timestamptz created_at
    }
    DAILY_ACTIVITY {
        uuid user_id PK
        date activity_date PK
        bool freeze_used
    }
    EVENTS {
        uuid id PK
        uuid user_id FK "null for guests"
        uuid anonymous_id "random id kept in the browser"
        text name "one of 6 event names"
        jsonb properties "small, no personal data"
        timestamptz created_at
    }
```

## Rules
- **No duplicate rewards:** `mission_completions` has primary key `(user_id, mission_id)` and `reward_transactions` is unique on `(user_id, source_key)`. The database itself refuses a second reward.
- **Total XP** = `SUM(amount)` from `reward_transactions`. Level and rank are calculated from XP and completions, never typed in.
- **Streaks** are not stored; `streak_stats()` calculates them from `DAILY_ACTIVITY`, with a "gaps and islands" query for the longest run (D26). That query is a portfolio piece in itself.
- **Row Level Security** on every table: a player can read only their own rows. Nothing that grants XP is writable from the browser; the server grades each answer and records it against a play, and the `complete_play` database function awards the XP for that play in one transaction (D24).
- **XP for a play** = mission XP × (questions solved without Show answer ÷ questions). A play pays out once; a mission never pays more than its XP in total.
- **Events** are written only by the server (secret key). Players can't read or write them, and a player's events are deleted with their account (D28). The queries that use them are in [ANALYTICS.md](ANALYTICS.md).
- **Migrations** for every change, committed in `supabase/migrations/`.
