# Data model

Draft for day 5 (21 Dec). Replace with the final ER diagram once built.

```mermaid
erDiagram
    PLAYERS ||--o{ ATTEMPTS : makes
    MISSIONS ||--o{ ATTEMPTS : "is tried in"
    ROLES ||--o{ MISSIONS : contains
    PLAYERS ||--o{ DAILY_ACTIVITY : logs
    PLAYERS ||--o{ EVENTS : generates
    ROLES ||--o{ PLAYERS : "current role"

    PLAYERS {
        uuid id
        text display_name
        int xp
        int role_id
        date created_at
    }
    ROLES {
        int id
        text title
        int xp_to_promote
    }
    MISSIONS {
        int id
        int role_id
        text title
        text brief
        text expected_sql
        int xp_reward
    }
    ATTEMPTS {
        uuid id
        uuid player_id
        int mission_id
        text submitted_sql
        bool correct
        timestamp attempted_at
    }
    DAILY_ACTIVITY {
        uuid player_id
        date activity_date
        int xp_earned
        bool freeze_used
    }
    EVENTS {
        uuid id
        uuid player_id
        text event_name
        jsonb properties
        timestamp occurred_at
    }
```

**Streaks** are not stored; they're calculated from `DAILY_ACTIVITY` with a "gaps and islands" SQL query. That query is a portfolio piece in itself.
