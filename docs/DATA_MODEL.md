# Data model

Player data lives in Supabase (Postgres). Game content (careers, companies, missions, skills, achievements) lives in JSON files in `content/` and is referred to by text ids such as `m01` (see [DECISIONS.md](../DECISIONS.md) D7). Built in Milestone 4 (29–31 Dec); the long-term table list is in the [brief](PROJECT_BRIEF.md#11-database-design-long-term).

```mermaid
erDiagram
    PROFILES ||--o{ MISSION_ATTEMPTS : makes
    PROFILES ||--o{ MISSION_COMPLETIONS : earns
    PROFILES ||--o{ REWARD_TRANSACTIONS : receives
    PROFILES ||--o{ DAILY_ACTIVITY : logs
    PROFILES ||--o{ USER_ACHIEVEMENTS : unlocks
    PROFILES |o--o{ EVENTS : generates

    PROFILES {
        uuid id PK "same as the sign-in user id"
        text display_name
        text career_id "data_analyst"
        timestamptz created_at
    }
    MISSION_ATTEMPTS {
        uuid id PK
        uuid user_id FK
        text mission_id "from content JSON"
        jsonb answer
        bool is_correct
        timestamptz created_at
    }
    MISSION_COMPLETIONS {
        uuid user_id PK
        text mission_id PK
        timestamptz completed_at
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
    USER_ACHIEVEMENTS {
        uuid user_id PK
        text achievement_id PK
        timestamptz earned_at
    }
    EVENTS {
        uuid id PK
        uuid user_id FK "null for guests"
        text anonymous_id
        text name
        jsonb properties
        timestamptz created_at
    }
```

## Rules
- **No duplicate rewards:** `mission_completions` has primary key `(user_id, mission_id)` and `reward_transactions` is unique on `(user_id, source_key)`. The database itself refuses a second reward.
- **Total XP** = `SUM(amount)` from `reward_transactions`. Level and rank are calculated from XP and completions, never typed in.
- **Streaks** are not stored; they're calculated from `DAILY_ACTIVITY` with a "gaps and islands" SQL query. That query is a portfolio piece in itself.
- **Row Level Security** on every table: a player can read only their own rows. Nothing that grants XP is writable from the browser; the server grades the answer and writes the attempt, completion and reward together.
- **Migrations** for every change, committed in `supabase/migrations/`.
