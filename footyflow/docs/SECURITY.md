# Security policy

## Reporting a vulnerability
Please **do not open a public issue**. Contact the maintainers (Rayisfake12/xmisex) privately through the Chelsea Discord server or a private GitHub security advisory on the `footyflow` repository. Include steps to reproduce. We aim to respond within 7 days.

## Design rules FootyFlow follows
- Official Discord bot accounts only. No self-bots, user tokens or scraping.
- Only channels listed in your config are read, and only messages from trusted roles/users (or followed announcement channels you explicitly trust) are processed.
- Discord messages are untrusted input. They are matched with fixed patterns, are never executed, and never instruct the bot.
- Secrets live only in environment variables on the bot host. The config file is rejected if it contains a token, key or password.
- The Supabase `service_role` key is used only by the bot. Websites use the public `anon` key, which RLS limits to reading public tables.
- Every admin action is checked server-side (admin role in the management server) and written to `ff_audit`.
- The bot sends with `allowedMentions: none`, so it cannot ping @everyone.

## If a secret leaks
1. Discord token: Developer Portal → Bot → **Reset Token**, then update `.env` on your host.
2. Supabase service_role key: Project Settings → API → **regenerate** the JWT secret, then update the host.
3. Check `ff_audit` and `ff_history`, and use `/undo` on anything you didn't approve.
