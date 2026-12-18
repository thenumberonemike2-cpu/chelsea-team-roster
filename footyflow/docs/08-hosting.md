# Chapter 8 — 24/7 hosting

FootyFlow has to run somewhere that stays on. **It does not need Claude, your browser or your PC to be open** once it's hosted.

| Option | Good for | Notes |
|---|---|---|
| **Railway** | easiest | connect the GitHub repo; `deploy/railway.json` sets always-restart + `/health` |
| **Render** (Background Worker) | easy | use `deploy/render.yaml`; workers are paid, free *web* services sleep, so don't use those |
| **Fly.io / any Docker host** | flexible | uses the `Dockerfile` |
| **A VPS** (Hetzner, DigitalOcean…) | cheapest long-term | `deploy/ecosystem.config.cjs` (PM2) or `deploy/footyflow.service` (systemd) |
| **Your own PC** | testing | stops when the PC sleeps |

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
