# Chelsea — 8-hour development shift report (18 Dec 23:14 → 19 Dec 06:17 New York)

Live site: https://thenumberonemike2-cpu.github.io/chelsea-team-roster/ · Chelsea Labs v0.2.0 · Developed by Rayisfake12/xmisex

## 1. Deliverables
- `chelsea-website.zip` — complete site (all pages, assets, Labs download, this report).
- `chelsea-labs-v0.2.0.zip` — Chelsea Labs source (MatchFlow, SquadReady, CommsIQ, PitchCast), no `.env`, no data.
- `new-graphics.zip` — Blender night-stadium background (2560×1440 + 1280×720 WebP).
- Your PC copy (Documents\Chelsea Labs) was updated with the changed bot files.
- `SHIFT-REPORT.md` (this file) and `LOG.md` with the hour-by-hour log.

## 2. New features
- Canvas particle engine: 3 depth layers of gold embers / blue sparks, mouse light + push, click burst; ✦ → Particle style (Gold embers, Night stars, Constellation, Off).
- Blender night-stadium hero background (new CFC_NightBG render) with mouse + scroll parallax, floodlight rays, light sweep across the title.
- Crest page-wipe transition; soft gold cursor glow (mouse only).
- Holographic foil sheen on player cards.
- Recruitment: on-site application form (sign-in) with live status tracker (Received → Shortlisted → Trial → Decision). Appears when Supabase is connected and recruitment status is "open"; Discord option stays.
- Chelsea Labs changelog on the Labs page; Labs v0.2.0 download.

## 3. Improved features
- Chelsea Labs tests 17 → 22, including a crawl that clicks every dashboard button two levels deep in all four apps.
- LABS-CHECKLIST: 16 items moved from "Implemented" to "Tested" (totals: Tested 172, Implemented 34, Completed 42, Not started 4).

## 4. Bugs fixed
1. Labs download was stale (v0.1.0 lacked /vc, friendlies, button fix, per-bot launchers) → rebuilt as v0.2.0.
2. MatchFlow friendly requests: the invited opponent manager could not press Accept / Decline / Propose (blocked by a Chelsea-role check). Fixed + tested.
3. PitchCast: an old broadcast menu for a deleted match crashed → now answers "That match no longer exists".
4. Website fact ticker: text piled on top of itself with effects off / reduced motion.
5. FootyFlow download was missing database setup files 005 (accounts) and 006 (Labs) and their SQL checks → rebuilt; checksum on the downloads page updated.
6. Recruitment wording said "closed" when no window was announced.

## 5. Security review
- No keys or tokens in the site or Labs ZIP (scanned; only documentation mentions service_role).
- Supabase migrations 001–006 reviewed: RLS forced on every table; bot-private tables revoked from visitors; Discord IDs hidden at column level; role/permission functions are security-definer and not callable by visitors; applications: applicants can only insert their own row as "new" and never see evaluations.
- Not verifiable from here: the live database (run the migrations' SQL checks in Supabase).

## 6. Testing results (final run 06:17 New York)
- Website crawler: 78 routes × desktop + phone → 0 JavaScript errors, 0 sideways scrolling on phones.
- Accessibility crawl: 78 routes → 0 nameless buttons/links, 0 unlabelled fields, 0 images without alt text, 0 duplicate IDs.
- Control Centre → Chelsea Labs (mocked owner): bot status, matches, availability, broadcasts render; bad channel IDs blocked; settings save; score correction sends the right update.
- Management pages as a signed-out visitor: locked or local-draft only (nothing can be published without GitHub/Supabase access).
- Links: every internal page link resolves; all 22 FootyFlow doc pages exist and every link between them works.
- Memory: 4 cycles through 16 pages with full effects → memory steady at ~4.4 MB; event listeners and page elements don't build up (no leaks).
- Page weight: home page ≈ 0.9 MB before compression (CSS/JS are gzipped by GitHub Pages).
- Effects on / reduced / off checked on home, roster, Labs, recruitment. Effects off: 60 fps.
- FootyFlow: 44/44 tests pass.
- Labs: 22/22 end-to-end tests pass (fake Discord, real modules, real graphics).

## 7. Performance
- Particles drawn from pre-rendered glow sprites (no per-particle blur), paused when the tab is hidden, off with Effects off.
- Night-stadium image: 35 KB (normal screens) / 131 KB (large screens).

## 8. Remaining limitations
- Blender crashed after the full-size render (heavy fog); the NightBG scene was not saved in the .blend. Future renders kept small.
- Bots can't be run against real Discord from here; tested with the fake-Discord suite only. Restart the bots on the PC to load the fixes.
- Site accounts / applications need Supabase keys in data.js (`footyflow.url` + `anonKey`) — currently empty, so account features stay hidden.

## 9. Configuration steps
1. Supabase: run migrations 001→006, then put the Project URL + anon key (never the service_role key) in `js/data.js → TEAM.footyflow`.
2. Set `RECRUITMENT.status: "open"` (Control Centre or data.js) to show the application form.
3. On the PC: in Documents\Chelsea Labs run `npm install` once, then `Start Chelsea Labs.bat`.

## 10. Deployment
- Site: already live (GitHub Pages). To redeploy from a copy: push the ZIP contents to the repo's main branch (no CNAME file).

## 11. Next priorities
- Connect Supabase so accounts, applications and Control Centre editing go live.
- Browser-test the Control Centre Labs lineups and settings import/export (still "Implemented").
- Opt-in matchmaking directory between teams (needs a shared service; "Not started").
- More Blender renders (night headers for other pages) at safe render sizes.
