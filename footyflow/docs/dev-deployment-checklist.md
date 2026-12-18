# Production deployment checklist

- [ ] Supabase migration ran without errors; RLS is enabled on all `ff_*` tables.
- [ ] Website uses the **anon** key only; `service_role` exists only on the bot host.
- [ ] `.env` is not in git (`git status` shows no `.env`).
- [ ] `npm run check` passes and `npm test` passes.
- [ ] Message Content Intent is on.
- [ ] `npm run register` was done (global, not dev guild).
- [ ] Bot is invited **only** to authorized league servers and has View + Read History on monitored channels.
- [ ] `/setup` shows 🟢 for the database, approval channel and every channel.
- [ ] `publishing.mode` is `smart` or `manual` for the first week.
- [ ] `trustedRoleIds` contain league **staff** roles only.
- [ ] `affiliation.rosterLeagues` contains only the competitions that register your roster.
- [ ] Ran a dry run (`DRY_RUN=true`) for at least one real announcement.
- [ ] Host restarts automatically; an uptime monitor watches `/health`.
- [ ] `/undo` was tested once.
- [ ] Backups planned (config file + table exports).
