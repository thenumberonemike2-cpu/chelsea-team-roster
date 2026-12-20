# Overnight shift report — 19/20 Dec 2026

Started after the Chelsea Labs final update (see `FINAL-UPDATE-REPORT.md`). Everything listed as tested was run; nothing paid or public-facing was switched on.

## Features completed
- **Support Chelsea Labs** page (`#support`) with a Blender-rendered hero of the five apps, donation buttons (off until links are added), sponsor/partner section, planned supporter perks clearly marked "not available yet".
- **Privacy policy** (`#privacy`) and **terms** (`#terms`) drafts, linked in the footer.
- **Ads + analytics prepared, not active**: `js/data.js → MONETIZE`. AdSense only loads if enabled, the `ca-pub-…` id is valid **and** the visitor presses Allow; GoatCounter (cookie-free) likewise, and never with Do Not Track.
- **SEO**: canonical link, `og:site_name`, SportsTeam structured data, `robots.txt` (download folders excluded), `sitemap.xml`, new 1200×630 link-preview card.
- **Roster**: filter by club or league, current / ex; note that the RFL is a higher level and Chelsea is often a second team.
- **Accessibility**: skip-to-content link for keyboard users.

## Features improved (earlier the same night)
Player-card framing, Blender stand-in + real biggytoure GFX (slim body), Explore-the-club tiles, Blender backdrops on empty pages, phone 2-column roster, scroll/mouse jank fix, Control Centre analytics/branding/navigation/background/competitions/seasons/social/tactical plans, shared website + Discord availability, CommsIQ consent.

## Bugs fixed
- Page restyled itself on every scroll frame and mouse move (stutter) — variables now set only on the elements that use them.
- Background effects repainted the whole screen every frame — now cheap or static; paused while scrolling.
- just_lunamn listed as a midfielder (he's a GK).
- A background image set in a CSS variable pointed at the wrong folder (404) — made absolute.
- Chelsea Labs: invalid settings could be saved and silently disable every saved setting; voice tables missing from the database.

## Files created
`js/hub-info.js`, `robots.txt`, `sitemap.xml`, `og-card.jpg`, `labs/network.json`, `assets/blender/labs-support.webp`, `assets/blender/player-placeholder.webp`, `assets/players/biggytoure.webp`, `OVERNIGHT-CHECKLIST.md`, `OVERNIGHT-REPORT.md`, `FINAL-UPDATE-REPORT.md`, `SECURITY-AUDIT-NOTES.md`; migrations `008`, `009`. Blender files on your PC: `LunaGFX/labs_support.blend`, `luna_gfx.blend` (biggy added).
## Files modified
`index.html`, `js/app.js`, `js/data.js`, `js/hub-control.js`, `js/hub-account.js`, `js/hub-labs.js`, `js/footyflow.js`, `css/style.css`, `README.md`, Chelsea Labs + FootyFlow source/docs/changelogs.

## Security
No secrets in the site or downloads (scanned; only the anon key, role=anon). Ads/analytics consent-gated. Database: 106 + 130 + 59 = 295 checks pass.

## Performance
Home page: 34 requests, ~1.1 MB uncompressed (GitHub Pages gzips CSS/JS), DOM ready ≈0.4 s locally. Heaviest image (1.2 MB stadium sprite) loads only on the Stadium tour. Scroll worst-frame dropped from 110 ms to ≤25 ms in your browser test.

## Test results
- 66 routes × desktop (1366 px) + phone (390 px): **0 script errors, 0 broken images, 0 pages wider than the screen**.
- 27 + 4 new Control Centre sections with a mocked owner: no errors; navigation hide/rename, background, tactical-plan sharing, availability answer, consent gating all exercised.
- axe-core WCAG 2 A/AA on home, roster, live, stats, news, labs, account, register, fixtures, support, login: **0 violations**.
- Bots: Chelsea Labs 27/27, FootyFlow 44/44.

## Needs your approval / configuration
1. Supabase → SQL Editor: run `008_commsiq_consent.sql` then `009_shared_availability.sql`.
2. Publishing the Chelsea Labs GitHub repo (prepared locally, not public).
3. Donation links, sponsors, AdSense id, GoatCounter code in `js/data.js → MONETIZE` (all off).
4. Discord login + two-factor need the providers switched on in Supabase.

## Remaining problems
- Live Discord bots, live Supabase writes and real sign-in weren't testable from this workspace.
- Website availability answers update the Discord announcement count on the next Discord click.
- Privacy/terms are drafts, not legal advice.

## Recommended next tasks
GFX for any new signings (pipeline now handles blocky avatars), a "Match day" Blender scene for the match centre, minify CSS/JS at deploy, real-device phone audio test.

## Deployment
Already live on GitHub Pages (Ctrl+F5 to refresh). Database steps above. Bots: Chelsea Labs v0.3.0 / FootyFlow v0.1.1 downloads on the site.
