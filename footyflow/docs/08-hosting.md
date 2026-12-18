# Chapter 8 — 24/7 hosting

FootyFlow has to run somewhere that stays on. **It does not need Claude, your browser or your PC to be open** once it's hosted.

| Option | Good for | Notes |
|---|---|---|
| **Railway** | easiest | connect the GitHub repo; `deploy/railway.json` sets always-restart + `/health` |
| **Render** (Background Worker) | easy | use `deploy/render.yaml`; workers are paid, free *web* services sleep, so don't use those |
| **Fly.io / any Docker host** | flexible | uses the `Dockerfile` |
| **A VPS** (Hetzner, DigitalOcean…) | cheapest long-term | `deploy/ecosystem.config.cjs` (PM2) or `deploy/footyflow.service` (systemd) |
| **Your own PC (free)** | testing, small teams | double-click `Start FootyFlow.bat` (Windows); offline while the PC sleeps |

Check each provider's current pricing. A bot this size typically fits the smallest always-on plan.

## Deploy steps (Railway example)
1. Push your copy of FootyFlow to a **private** GitHub repo. Don't commit `.env`.
2. Railway → **New project → Deploy from GitHub** → pick the repo.
3. **Variables**: add `DISCORD_TOKEN`, `DISCORD_CLIENT_ID`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`.
4. Your `config/footyflow.config.json` must be in the repo, because it contains no secrets. Or mount it as a file.
5. Deploy. The logs show `ready`.

## Automatic restarts and monitoring
- Docker `HEALTHCHECK`, Railway `restartPolicyType: ALWAYS`, PM2 `autorestart` and systemd `Restart=always` all bring the bot back after a crash.
- Point a free uptime monitor (e.g. UptimeRobot) at `https://your-host/health`. It returns `200` when Discord and the database are connected and `503` when not.
- discord.js reconnects to Discord by itself after network blips. On restart, FootyFlow catches up on the last 24 hours (configurable) and skips anything already processed.

## Updating
Pull the new version, read `CHANGELOG.md`, run any new SQL in `supabase/migrations/`, then redeploy. Your config and data stay.

## Running free on a Windows PC
1. Install Node.js LTS, then extract FootyFlow somewhere outside OneDrive, e.g. `C:\Users\you\FootyFlow`.
2. Double-click **Start FootyFlow.bat**. The first time, it installs FootyFlow and opens `.env` in Notepad. Paste your bot token after `DISCORD_TOKEN=`, save, close Notepad, then run it again.
3. Double-click **Register commands.bat** once.
4. Keep the window open. If FootyFlow crashes it restarts itself; closing the window stops it.
5. Optional: start it automatically when you log in. Press `Win+R`, type `shell:startup`, and put a shortcut to `Start FootyFlow.bat` in that folder.

Without Supabase, everything is saved in `data/footyflow-data.json`: approvals, history and undo all work, but the website doesn't sync. When your PC wakes up, FootyFlow catches up on the last 24 hours of announcements.
