# Accounts + Chelsea Control Centre: final report

Developed by Rayisfake12/xmisex.

This report covers the test results, who can do what, the known limitations and the setup you still have to do. The item-by-item status of every request is in `ACCOUNTS-CHECKLIST.md`.

## 1. Test report

| Suite | What it covers | Result |
|---|---|---|
| `footyflow/test/sql/accounts-check.mjs` | Roles, permissions, row-level security, verification, availability, rules, notifications, recruitment privacy, deletion, two-step (aal2), primary-owner protection, Control Centre section rights, backups | **130 / 130 pass** |
| `footyflow/test/sql/rls-check.mjs` | Older FootyFlow and site tables, re-checked after migration 005 | **106 / 106 pass** |
| FootyFlow bot `npm test` | Announcement parsing, config, roster effects | **44 / 44 pass** |
| Browser: accounts (`taccount.py`) | Register, confirm email, sign in and out, Discord PKCE, settings, verification, notifications, rules, two-step, delete account | **All pass** on desktop (1440 px) and phone (390 px) |
| Browser: player dashboard (`tplayer.py`) | Player card, availability answers, schedule, awards, Starting 7 status | **All pass** on desktop and phone |
| Browser: Control Centre (`tcontrol.py`) | Access per role, overview, search, fixtures publish, statistics validation, roster add (shown on the public roster), appearance live preview and publish, homepage sections, availability with readiness, rules v2, backup download, feature switches, maintenance mode, layout on both screen sizes | **54 / 54 pass** |
| Browser: full crawl, fan hub, FootyFlow Studio | Every page with no errors; the existing features still work | **No errors** |

**How the browser tests ran:** they used an in-memory copy of Supabase that applies the same rules as the SQL. The real Supabase project isn't connected yet, so nothing in this report has been tested against your live database.

## 2. Who can do what (default permissions)

The **owner** has every permission and is the only role that can change this table (Control Centre → Roles + permissions). Nobody can give themselves a role, or a role at or above their own rank. The primary owner can't be demoted, suspended or deleted.

| Role | Default permissions |
|---|---|
| Owner | Everything, including the permission editor |
| Administrator | Everything except editing permissions |
| Manager | Dashboard, accounts, assign roles below Manager, suspend, verification, roster, Starting 7, availability, training, statistics, recruitment, fixtures and results, live match, broadcasts, news, rules, media, notifications, FootyFlow Studio |
| Assistant Manager | Dashboard, verification, Starting 7, availability, training, statistics, recruitment, fixtures, live match, notifications |
| Captain / Vice-Captain | Dashboard, view availability |
| Media Team | Dashboard, news, media library, broadcasts |
| Commentator | Dashboard, live match |
| Verified / Trial Player, Supporter | Own account only |

Not given to Managers by default, but the owner can grant them: appearance, music and sound, feature switches, security centre, backups.

If an account has two-step sign-in turned on, its staff permissions only work after the second step (aal2).

## 3. Known limitations

These are honest gaps. They are marked "Not started" or "Implemented" in the checklist.

- **Not built yet:**
  - Competition brackets, competition rules pages and season archives.
  - Rating and card statistics.
  - Multiple saved tactical plans, and scheduled lineup announcements.
  - Editing backgrounds, navigation and social links.
  - A music default volume, instrumentals and sound-trigger mapping.
  - An "opted-in supporters" notification audience.
- **Renaming a player** is done by adding the new name and archiving the old one, so their history stays accurate.
- **Built but not yet covered by a browser test:**
  - Accounts screen actions (role change, suspend, unlink, delete).
  - Verification review and the permission matrix.
  - Notifications sender, recruitment, media library uploads and the audio editor.
  - Their database rules *are* covered by the SQL tests.
- **Feature switches** hide pages and navigation for visitors. They are not a security control; permissions still are.
- **Discord screen sharing** is never embedded; broadcasts link out to Discord or YouTube.
- **Music** plays only through YouTube embeds. Nothing is downloaded and adverts are not bypassed.

## 4. What you need to set up (external configuration)

1. **Supabase.** Run migrations `001`–`005` in order in the SQL editor (see `SUPABASE-SETUP.md`). Put the **Project URL** and **anon key** in `js/data.js` → `footyflow`. Never put the service-role key or the database password in the website.
2. **Auth settings.** Turn on email sign-up with confirmation. Add your site URL to the redirect URLs (see `ACCOUNTS-SETUP.md`).
3. **Discord sign-in.** Create the OAuth2 redirect in the Discord Developer Portal and paste the client ID and secret into Supabase → Auth → Providers → Discord, never into the website.
4. **Make yourself the owner.** Sign up on the site, then run this once in the SQL editor:
   `select public.cfc_make_primary_owner((select id from auth.users where email = 'you@example.com'));`
5. **Storage.** Migration 005 creates the public `cfc-media` bucket and its rules. If your project blocks bucket creation from SQL, create it in the dashboard with the same name.
6. **Optional:** turn on two-step for every staff account (Account → Security).
