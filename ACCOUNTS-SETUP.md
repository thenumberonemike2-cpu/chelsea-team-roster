# Chelsea accounts — setup guide

Developed by Rayisfake12/xmisex

The website's sign-in and Control Centre run on **Supabase** (free tier is enough). Until these steps are done, the
site shows "Accounts aren't switched on yet" and everything else keeps working. About 15 minutes.

> Never paste your Supabase **service_role** key, database password or any Discord **client secret** into the
> website, a chat or GitHub. The website only ever uses the public **anon** key.

## 1. Database
1. Open your Supabase project → **SQL Editor**.
2. Run the files in `database/` (or `footyflow-bot/supabase/migrations/`) **in order**: `001` → `002` → `003` → `004` → `005_accounts.sql`.
   Each file is safe to run again.
3. `005` creates the roles, permissions, profiles, verification, availability, notifications, rules, recruitment,
   feature switches, activity log and the `cfc-media` storage bucket.

## 2. Authentication settings (Supabase → Authentication)
- **URL Configuration**
  - Site URL: `https://thenumberonemike2-cpu.github.io/chelsea-team-roster/`
  - Redirect URLs: add the same address.
- **Providers → Email**: on, with "Confirm email" on.
- **Multi-Factor** (TOTP): on (default). Two-step codes are optional for members.
  If a staff account turns them on, its staff permissions only work after the second step.
- **Manual linking** (Authentication → Settings): turn it on if members should be able to add Discord to an email account.

## 3. Sign in with Discord
1. Go to <https://discord.com/developers/applications> → **New Application** (for example "Chelsea Website Login").
2. **OAuth2** → **Redirects** → add `https://<your-project>.supabase.co/auth/v1/callback`.
3. Copy the **Client ID** and **Client Secret**.
4. In Supabase → **Authentication → Providers → Discord**: switch it on and paste both values. The secret stays in Supabase.

## 4. Connect the website
In `js/data.js`, set `TEAM.footyflow.url` to your project URL (`https://xxxx.supabase.co`) and
`TEAM.footyflow.anonKey` to the **anon public** key (Project Settings → API). Commit and push.

## 5. Make yourself the owner
1. Create your account on the website (Discord or email).
2. In the SQL Editor run, with your own email:

```sql
select public.cfc_make_primary_owner((select id from auth.users where email = 'you@example.com'));
```

The primary owner can't be demoted, suspended or deleted by anyone else. Give other staff their roles from the
Control Centre: nobody can give a role at or above their own, and only the primary owner can make owners.

## Roles (lowest → highest)
Supporter · Trial Player · Verified Player · Commentator · Media Team · Vice-Captain · Captain · Assistant Manager ·
Manager · Administrator · Owner. New accounts are Supporters. The owner edits what each role may do in
**Control Centre → Permissions**. All of this is enforced by the database (Row Level Security + checked functions);
see `database/accounts-check.mjs` for the 122 automated security checks.

## Privacy
- Emails are private: management can't see them.
- No real names, ages or addresses are asked for.
- Members can delete their own account (Account → Security). This removes their profile, votes, predictions, requests and notifications.
- Discord user IDs aren't shown publicly.
