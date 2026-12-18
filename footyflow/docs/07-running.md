# Chapter 7 — Running the bot

## 1. Register slash commands
```bash
npm run register
```
Tip: put your test server's ID in `DISCORD_DEV_GUILD_ID` so commands show up instantly. Global commands can take up to an hour.

## 2. Dry run first
In `.env`, set `DRY_RUN=true`. FootyFlow reads and parses messages and logs what it *would* do, but writes nothing.
```bash
npm start
```
You should see:
```json
{"level":"info","msg":"ready","user":"FootyFlow#1234","guilds":2,"channels":8,"dryRun":true}
```

## 3. Reading the logs
Every line is JSON: `processed` with `ignored: "…"` explains why a message was skipped (untrusted author, rumour, duplicate, no format matched). `proposal` means it is waiting for approval; `published` means it is on the website.

## 4. Test detection
Post in a monitored channel **with a trusted role**:
```
OFFICIAL: TestPlayer has signed for <your team name>
```
In smart mode, an approval card appears in your approval channel. Click **Approve** and the row appears in `ff_players` / `ff_transfers` in Supabase.

## 5. Test website sync
Refresh your site. The signing shows in the activity feed. Then run `/history`, copy the ID and `/undo` it to check that undo works.

## 6. Go live
Set `DRY_RUN=false`, run `/setup` in your management server, and make sure every channel shows 🟢.
