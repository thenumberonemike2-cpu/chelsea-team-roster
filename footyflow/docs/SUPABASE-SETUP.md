# Supabase setup (secure admin sign-in + live FootyFlow data)

Supabase is optional. Without it the site still works: admin tools make **local drafts**
(saved in one browser only) that you publish by pasting the generated code into
`js/data.js` on GitHub.

With Supabase:
- admins sign in with a real account (checked by Supabase, not by this site);
- the database decides who may publish what (row-level security);
- FootyFlow's announcements appear on the site automatically.

Supabase's free plan is enough.

## Keys — read this first

| Key | Where it goes | Safe to share? |
| --- | --- | --- |
| Project URL (`https://xxxx.supabase.co`) | `js/data.js` and the bot's `.env` | Yes |
| `anon` / publishable key | `js/data.js` | Yes. It is public by design and only allows what the security rules allow. |
| `service_role` / secret key | **Only** the bot's `.env` on the PC or server that runs the bot | **Never.** Don't paste it into the website, GitHub, Discord or a chat. |
| Database password | Nowhere. You don't need it for this setup. | **Never.** |

## 1. Create the project

1. Go to https://supabase.com, sign in and press **New project**.
2. Pick any name (for example `chelsea-footyflow`) and a region near your players.
3. Wait until the project says it is ready (about 2 minutes).

## 2. Create the tables and security rules

1. In the project, open **SQL Editor** → **New query**.
2. Open `footyflow/supabase/migrations/001_footyflow.sql` (in the FootyFlow download), copy all of it, paste, press **Run**. You should see "Success. No rows returned".
3. New query again. Do the same with `002_site_admin.sql`.
4. And again with `003_club_platform.sql` (staff roles, online editors with drafts/scheduling/history, private scouting, availability, fan accounts, polls and predictions).

Both files are safe to run again later. They don't delete data.

## 3. Create the admin accounts

Each admin needs a Supabase login plus one row that gives them a role.

1. Open **Authentication** → **Users** → **Add user** → **Create new user**.
2. Email: either a real email, or a username in this form:
   `username@admins.chelsea.local` (for example `rayisfake12@admins.chelsea.local`).
   With that form, the admin can sign in on the site by typing just `rayisfake12`.
   The domain comes from `adminDomain` in `js/data.js`. If you change it there, use the new domain here.
3. Choose a strong password. Tick **Auto Confirm User**. Press **Create user**.
4. Repeat for each admin.
5. Open **SQL Editor** → **New query** and give each account a role:

```sql
insert into ff_admins (user_id, username, role)
select id, 'rayisfake12', 'owner' from auth.users where email = 'rayisfake12@admins.chelsea.local'
on conflict (user_id) do update set username = excluded.username, role = excluded.role;
```

Roles:

| Role | Can publish |
| --- | --- |
| `owner` | Starting 7 lineup, live match, broadcasts; can read the audit log |
| `manager` | Same as owner |
| `editor` | Live match, broadcasts, results, fixtures, transfers, competitions, training, news |
| `media` | Broadcasts, news, media (Chelsea TV), awards, social links, Hall of Fame, history, kits |
| `commentator` | Live match (commentator panel) and broadcasts |
| `player` | Their own match availability only (the account's `username` must match their roster name) |

To remove an admin, delete their row from `ff_admins` (and the user under Authentication if you like).
A signed-in account with no `ff_admins` row is refused by the site and by the database.

## 4. Connect the website

1. Open **Project Settings** → **API** (or **Data API**).
2. Copy the **Project URL** and the **anon / publishable** key.
3. On GitHub, edit `js/data.js` and fill in:

```js
footyflow: { url: "https://xxxx.supabase.co", anonKey: "eyJ...your anon key...", adminDomain: "admins.chelsea.local" }
```

4. Commit. After about a minute the site:
   - shows **Admin → Sign in** with username + password;
   - lets signed-in admins press **Publish to website** in the Lineup editor and Match admin (with a confirm step);
   - loads FootyFlow data every 60 seconds and when you come back to the tab.

## 5. Connect the bot

In the bot folder, open `.env` (copy `.env.example` if needed) and set:

```
SUPABASE_URL=https://xxxx.supabase.co
SUPABASE_SERVICE_ROLE_KEY=paste-the-service_role-key-here
```

Type it on the bot's PC yourself. Never send this key to anyone.

## 6. Check it

- Visit the site's **#admin** page and sign in. The page shows your name and role.
- Sign in with a wrong password: it says "Wrong username or password."
- In a private window (not signed in), the Starting 7 editor asks you to sign in.
- In Supabase **Table Editor** → `cfc_audit` you see one row per publish.

## Fan accounts (voting, predictions, profiles)

Fans sign in with their own Supabase account (email + password). In **Authentication → Providers → Email**, keep sign-ups
**enabled** and **Confirm email** on. Fans never get a row in `ff_admins`, so they can't publish anything.
Each fan can only read and change their own profile, vote once per poll while it's open, and predict before kick-off.

## What stays public and what doesn't

- Public (readable with the anon key): roster names, Roblox IDs, join/leave dates, fixtures, results,
  standings, suspensions, activity, enabled broadcasts, and the published lineup/live match.
- Not public: drafts and scheduled content before its time, private scouting reports, availability, attendance, individual votes and predictions, fan emails.
- Not public: player Discord IDs (`ff_players.discord_id` is not granted to visitors), approval proposals,
  bot settings, queues, errors and the audit log.

These rules were tested against a real Postgres engine with `npm run test:sql` in the bot folder
(87 checks). They were not tested against a live Supabase project, because none is connected yet.

## Fan accounts, votes, predictions and the management dashboard

- **Fan accounts** use normal Supabase email sign-up. In Supabase → Authentication → Providers, keep **Email** enabled. If "Confirm email" is on, new fans get a confirmation email before they can sign in (the site tells them).
- **Fan votes** (`#vote`): owners, managers and media open votes in `#manage` → Fan votes. One vote per account is enforced by the database (`cfc_votes` primary key + policy); results come only from `cfc_poll_results`.
- **Predictions** (`#predict`): owners, managers and editors open matches in `#manage` → Predictions and enter the REAL result after the game. Points (exact 3 / result 1) are calculated by the database view `cfc_prediction_leaderboard`. Free to play: no money, no prizes.
- **Fan profiles** (`#fan`): display name, favourite player/position, participation, achievements and a downloadable membership card. Emails are never shown publicly.
- **Management dashboard** (`#manage`, club admins): every content section (plus *Roster & statistics*, *Staff*, *Recruitment*) can be saved as a draft, published, or scheduled; undo/redo and version history come from `cfc_content_history`; owners/managers can download a full backup, restore one (restored sections come back as drafts) and read the activity log. Each role only sees what the database lets it change.

## FootyFlow Studio (website control of the bot)

1. In Supabase → SQL Editor, run `supabase/migrations/004_footyflow_studio.sql` (after 001–003). Safe to re-run.
2. Restart FootyFlow (the bot needs `SUPABASE_URL` + `SUPABASE_SERVICE_ROLE_KEY` in its `.env`, on the bot's computer only).
3. Sign in on the site as an owner/manager and open `#ff-studio`. Approve / reject / undo / pause requests are carried out by the bot within ~20 seconds. Owners can edit the bot configuration; the bot validates it, keeps a `.bak` of the old file and restarts itself (the Windows start script restarts it automatically).
