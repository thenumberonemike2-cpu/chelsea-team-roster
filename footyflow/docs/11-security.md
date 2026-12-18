# Chapter 11 — Security and maintenance

## Protect your tokens
- Keep tokens and keys only in `.env` or your host's secret variables. `.gitignore` already excludes `.env`.
- Never share screenshots of `.env`, the Developer Portal Bot page or Supabase API settings.
- Never type secrets into a website form, including the FootyFlow configuration generator, which never asks for them.

## Keep it updated
```bash
npm outdated
npm update          # minor/patch updates
npm audit
npm test
```

## Backups
- **Config:** keep a copy of `config/footyflow.config.json` (no secrets inside).
- **Data:** Supabase → Database → Backups (paid plans), or export tables as CSV regularly. You can also use `pg_dump` with your database connection string.
- **Restore config:** copy the file back and restart. Restore data by importing the CSV/SQL.

## Revoke compromised credentials
1. Discord: Bot → **Reset Token**, then update the host.
2. Supabase: Settings → API → regenerate keys, then update the bot (service_role) and website (anon).
3. Review `ff_audit` and `ff_history`, and `/undo` anything suspicious.

## Uninstall
1. Stop the host service.
2. Kick the bot from every server.
3. Delete the application in the Developer Portal.
4. Optionally drop the `ff_*` tables in Supabase.
