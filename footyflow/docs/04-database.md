# Chapter 4 — Database setup (Supabase)

1. Sign up at [supabase.com](https://supabase.com) and click **New project**. Pick a strong database password and save it in a password manager; FootyFlow doesn't need it.
2. When the project is ready, open **SQL Editor → New query**.
3. Paste the whole of `supabase/migrations/001_footyflow.sql` and click **Run**. You should see "Success". It is safe to run again later.
4. Do the same with `supabase/migrations/002_site_admin.sql`. It adds admin sign-in for the website, hides player Discord IDs from visitors, and adds the audit log. Full steps (admin accounts and roles): `docs/SUPABASE-SETUP.md`.
4. (Optional) Run `supabase/seed-demo.sql` to see demo rows on your website, then delete them before going live.

## What the schema does
- **Public tables** (`ff_players`, `ff_transfers`, `ff_fixtures`, `ff_results`, `ff_standings`, `ff_broadcasts`, `ff_activity`…): anyone can *read*, nobody can write with the public key.
- **Private tables** (`ff_proposals`, `ff_history`, `ff_queue`, `ff_settings`, `ff_audit`, `ff_errors`, `ff_status`): no public access at all.
- `ff_public_status`: a safe view your status page can read (online or offline, last sync, version).

## Public vs private keys
Open **Project Settings → API**:

| Value | Where it goes | Secret? |
|---|---|---|
| Project URL | bot `.env` + website | no |
| `anon` `public` key | website only | no (RLS protects data) |
| `service_role` key | **bot `.env` only** | **YES** |

> **Danger:** the `service_role` key bypasses all security. Never put it in your website, GitHub, Discord or the config generator.
