# Changelog

All notable changes to FootyFlow are documented here. Versions follow semantic versioning.

## 0.1.0 — 2026-12-18 · first public pre-release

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
