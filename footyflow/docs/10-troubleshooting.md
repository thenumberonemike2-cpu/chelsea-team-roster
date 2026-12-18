# Chapter 10 — Troubleshooting

| Problem | Fix |
|---|---|
| **Bot appears offline** | Check the host logs. `DISCORD_TOKEN is not set` → add it. `An invalid token was provided` → reset the token and update `.env`. Check that the host didn't stop it (free tiers sleep). |
| **Bot can't access a channel** | Run `/channels`; a 🔴 means it lacks View Channel or Read Message History there. Ask the league to grant them, or use a relay channel (Chapter 9). |
| **Commands don't appear** | Run `npm run register`. Global commands take up to 1 hour; use `DISCORD_DEV_GUILD_ID` for instant registration. Re-invite with the `applications.commands` scope. |
| **Announcements not detected** | Check the logs for `ignored`. `author is not a trusted source` → add the league staff role to `trustedRoleIds`. `no known announcement format matched` → add a `customFormats` entry and test it with `npm run parse`. Is **Message Content Intent** on? |
| **Database connection fails** | Check `SUPABASE_URL` (no trailing slash) and that you used the **service_role** key on the bot. Did you run the migration SQL? Free projects pause when inactive; open the dashboard to resume. |
| **Website doesn't update** | Is the update in `/pending`? Is the row in Supabase? The site must use the **anon** key, and the migration must have created the "public read" policies. Clear your browser cache. |
| **Duplicate announcements** | FootyFlow fingerprints each update, so true duplicates are dropped. Two *different* wordings of the same news can still both appear; reject the second one. |
| **Incorrect player affiliations** | Check `affiliation.rosterLeagues` and the league's `role`. Use Edit on the card, or `/undo`. |
| **Invalid Discord links** | Voice links must be exactly `https://discord.com/channels/<server>/<channel>`. Invites must be `discord.gg/...`. Other links are rejected by design. |
| **Hosting errors** | `/health` returning 503 means Discord or the database is down. Check `/diagnostics` for recent errors. Out-of-memory on tiny plans: make sure `NODE_ENV=production`. |
