# Chelsea Labs — final development & production update (20 Dec 2026)

Developed by Rayisfake12/xmisex. Only results that were actually run are marked **tested**.

## Feature checklist
| # | Item | Status | Evidence |
|---|---|---|---|
| 1 | Opt-in friendly matchmaking network | Done, tested | Bot test "MatchFlow network" (validation, cache, pick → opponent, opt-in needs invite). Directory file `labs/network.json` (empty until teams join). |
| 1 | Team dashboard logos, banners, colours, announcement templates | Done, tested | Bot test "Branding"; Control Centre → Chelsea Labs → Dashboard branding (browser-tested with a mocked owner) |
| 1 | Discord + website availability, one source of truth | Done, tested | `009_shared_availability.sql` (11 database checks) + website Account → Dashboard (browser-tested, mocked) |
| 1 | Scheduled Starting 7 announcements | Done, tested | Bot test "scheduled Starting 7" (posts once, latest draft, nothing for cancelled matches) |
| 1 | Interactive analytics charts | Done, browser-tested | Control Centre → Chelsea Labs → Analytics (hover/tap values, legend toggles) |
| 1 | Notification system | Done, tested | Bot sync notifies the website bell for fixtures, schedule changes, lineups, live, results (deduplicated); verification/role/rules/availability were already in the database |
| 1 | Config import/export | Done | Export carries metadata; import checks size, unknown keys, secrets, validation, shows what changes |
| 1 | Unfinished dashboard interactions | Done, tested | Rematch now tested; all 27 Control Centre sections render with no errors (mocked owner) |
| 1 | Public GitHub repository | Prepared, **not published** | Local git repo with LICENSE (MIT), SECURITY.md, CONTRIBUTING.md, .gitignore — needs your OK to publish |
| 2 | CommsIQ consent, indicator, withdrawal, private by default, review/correct, no auto penalties, retention, docs | Done, tested | Bot test "CommsIQ /vc opt-in…"; `008_commsiq_consent.sql` (10 database checks); README + website FAQ rewritten |
| 3 | Control Centre: branding, background, homepage, navigation, social links, audio, scheduled announcements, stats, tactical plans, competitions, season archive, notifications, feature toggles, backups | Done (new: background, navigation, social, competitions, season archive, tactical plans) | Browser-tested with a mocked owner: navigation hide/rename and background apply live |
| 4 | Account system testing | Database tested; live sign-in **not** tested here | 130 account security checks pass (self-promotion, private evaluations, owner-only). Discord login + 2FA need providers switched on in Supabase |
| 5 | Bot/website sync, no duplicates or loops | Tested | `mf-`/`pc-` prefixes, upserts on keys, deduplicated notifications, one availability row per match + Discord account |
| 6 | Visual refinements | Partly | Player-card framing, Blender placeholder + biggytoure GFX, Explore tiles, Blender empty states, performance fixes; more in the overnight shift |
| 7 | Chelsea Radio | Checked | All 5 YouTube entries verified as the official uploads (oEmbed); repeat/overlap guard and volume persistence confirmed in code. Mobile playback not tested on a phone |
| 8 | Documentation + downloads | Done | Chelsea Labs v0.3.0 and FootyFlow v0.1.1 zips rebuilt from current source; Labs zip tested standalone (27/27) |
| 9 | Security audit | Done | See below |
| 10 | Testing | See test results | |

## Test results (run 19–20 Dec)
- Chelsea Labs bot: **27/27** (fake Discord interactions, local store) — also 27/27 from the standalone download.
- FootyFlow bot: **44/44**.
- Database security on real Postgres (PGlite): rls-check **106/106**, accounts-check **130/130**, labs-check **59/59**.
- Website: 63 routes crawled desktop + 390 px phone — no script errors, no broken local images, no page wider than the screen. 27 Control Centre sections rendered with a mocked owner account, no errors.
- Not tested here: live Discord (bots not running from this workspace), live Supabase writes (the workspace can't reach Supabase), real sign-in, phone audio.

## Security audit
- Every public table has row-level security (Labs tables forced); no table is writable by visitors; views only expose filtered columns. Full grants listing: `footyflow/test/sql/audit-grants.mjs`.
- **Found + fixed:** the CommsIQ voice tables didn't exist in the database (voice sessions would fail online) → `008`. Settings could be saved invalid and silently disable every setting → now validated before saving. Avatar uploads could be audio → images only (`008`).
- Secrets: none in any source tree; website holds only the anon key (decoded: role=anon). `.env`/private config git-ignored and excluded from both zips.
- Voice: consent required before any listening; withdrawal immediate; private by default; no automatic penalties.
- Bot permissions documented: View Channels, Send Messages, Embed Links, Attach Files, Read Message History; for voice: Connect, Change Nickname.

## Remaining limitations
- Run `008_commsiq_consent.sql` and `009_shared_availability.sql` in Supabase (SQL Editor). Until then, `/vc` fails with Supabase storage and the website doesn't list Labs matches for availability.
- When a player answers on the website, the Discord announcement's response count updates on the next Discord click (the stored answer is already shared).
- The matchmaking directory is a public file teams join by pull request/message; there is no automatic cross-server service.
- Discord login, two-factor sign-in and live bot behaviour need your accounts to test.

## Deployment
1. Website: already live on GitHub Pages (pushed). Hard refresh (Ctrl+F5).
2. Database: Supabase → SQL Editor → run `008_commsiq_consent.sql`, then `009_shared_availability.sql` (both in `footyflow/supabase/migrations/`, also in the Labs zip). Safe to run twice.
3. Bots: download Chelsea Labs v0.3.0, copy your `.env`, `config/labs.config.json` and `data/` across, `npm install`, `npm run register`, start.
