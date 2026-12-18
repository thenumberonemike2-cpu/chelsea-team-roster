# Changelog

All notable changes to FootyFlow are documented here. Versions follow semantic versioning.

## 0.1.0 — 2026-12-18 · first public pre-release

**FootyFlow Studio update (same day)**
- Website control of the bot through the database: approve / reject / undo / pause / resume requests (`ff_commands`) and an online configuration (`ff_config_online`), both protected by row-level security (`004_footyflow_studio.sql`).
- The bot checks every request with its normal rules, records the outcome, validates any online config (secrets refused), keeps a `.bak` and restarts to load it.
- 3 new bot tests (44 total) and 19 new database security checks (106 total).

**Reliability & security update (same day)**
- Stable match keys: a rescheduled fixture updates its row; a result marks the fixture played. No duplicates.
- Score corrections and kick-off changes are detected and routed to approval.
- Duplicate copies of one announcement are processed once (per-fingerprint lock); failed writes are retried.
- Website admin access moved to Supabase Auth + row-level security (`002_site_admin.sql`). Visitors can't read player Discord IDs.
- 7 integration tests and a 28-check database security test (`npm run test:sql`).

**Added**
- Event-driven Discord monitoring of configured league channels (no channel polling).
- Parsers for signings, releases, transfers, suspensions, fixtures, results (with scorers/assists), standings and broadcasts, plus custom regex formats per league.
- Rumour/joke/question filter; code blocks and spoilers are ignored.
- Multi-league affiliation rules: only `rosterLeagues` can change the roster.
- Automatic, smart-approval and manual publishing modes, with Approve / Edit / Reject cards.
- Undo for any published update (before-snapshots).
- Edit and delete handling, duplicate detection and limited catch-up after downtime.
- Persistent retry queue with exponential backoff.
- 20 slash commands plus a "Submit to FootyFlow" message action for forwarded announcements.
- Supabase schema with Row Level Security: public read-only website tables and private bot tables.
- `/health` endpoint, heartbeat status row, structured JSON logs and graceful shutdown.
- Docker, Render, Railway, PM2 and systemd deployment files.
- Local file store (`data/footyflow-data.json`) so FootyFlow runs on a PC without Supabase; website sync turns on when Supabase is added.
- Windows launchers: `Start FootyFlow.bat` (auto-restarts) and `Register commands.bat`.
- 31 automated tests.

**Known limitations**
- Not yet tested against a real league server with real traffic: treat it as beta and start in `smart` or `manual` mode.
- Config changes need a restart (only mode, confidence and pause can be changed live).
- FootyFlow Studio in the website is a read-only viewer until you connect your own Supabase project.
