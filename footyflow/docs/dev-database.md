# Database schema

Every table has a text primary key `key`. Writes are upserts, so re-processing is idempotent.

| Table | Public? | Purpose |
|---|---|---|
| `ff_players` | read | username, roblox_id, discord_id, `on_roster`, joined/left |
| `ff_affiliations` | read | one row per player per league: club, previous club, current/former, role |
| `ff_transfers` | read | signing / release / transfer history (never deleted) |
| `ff_fixtures` | read | home, away, kickoff, status |
| `ff_results` | read | scores (0–99 enforced), goals[], assists[] |
| `ff_standings` | read | pos, team, pts per league |
| `ff_broadcasts` | read (enabled only) | voice/invite/YouTube links, validated by CHECK constraints |
| `ff_suspensions` | read | player, length, active |
| `ff_activity` | read | feed of everything published |
| `ff_public_status` (view) | read | version, online, last_heartbeat, last_sync, paused |
| `ff_proposals` | private | detected updates and their decisions |
| `ff_history` | private | published ops + before-snapshots (undo) |
| `ff_seen` | private | duplicate fingerprints |
| `ff_queue` | private | retry queue |
| `ff_settings` | private | live settings (mode, minConfidence, paused) |
| `ff_audit` | private | who did what |
| `ff_errors` | private | failed jobs |
| `ff_status` | private | raw heartbeat |

Migrations live in `supabase/migrations/` and are numbered. Never edit an old migration; add `002_…sql`.
