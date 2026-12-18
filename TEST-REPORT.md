# Test report — 2026-12-18

## Phase 4 — Easy standalone features (desktop 1440 px + phone 390 px)

| Feature | What was tested | Result |
| --- | --- | --- |
| Social hub | Cards from TEAM, SOCIAL and broadcasts; external links open safely (noopener); a `javascript:` link is rejected | pass |
| Matchday pass | PNG generated; **QR code decoded with OpenCV → the configured Discord invite**; only configured links selectable | pass |
| Match programme | All 8 sections from data; preview facts checked; PNG download; print → real 2-page PDF with content | pass |
| Report generator | Draft from result (timeline, scorers, subs, POTM, stats, next fixture); approval required; data.js snippet; signed-in publish sends `cfc_content` with the admin token | pass |
| Scouting centre | Opponents from fixtures/results/notes; H2H; per-opponent link; private reports visible + savable only for a signed-in manager | pass |
| Competitions | Bracket winners; qualification calculator checked by hand (needs 4 pts / guaranteed); simulator doesn't change the official table; draw reveal | pass |
| Themes | 6 themes: text 13–19:1, muted 6.9–9.5:1, accent 9.5–14:1 contrast (WCAG AA ≥ 4.5); dark custom accent auto-lightened | pass |
| Graphics settings | Low/Ultra presets change effects + particles; snow canvas on/off; settings persist; reset; 2-core device auto-switched to Low | pass |
| Radio | RF24 plays first: one tap on the homepage → RF24 playing in the visible tile (checked on the live site in a real browser) | pass |
| Regression | t8, t10, t11, tcmdk, tradio, tpage, ttile, tauto, tsync2, tsync3 | pass |

Bugs found and fixed during this phase: the programme's `.prog` class collided with the page progress bar (caught before deploying; renamed); printing used to come out blank (fixed by printing an isolated copy).

## Phase 3 — Foundations (data architecture + security)

| Area | What was tested | Result |
| --- | --- | --- |
| Database | `003_club_platform.sql` run twice (safe to re-run); `npm run test:sql` **87/87** | pass |
| Roles | player can't publish the live match or broadcasts; commentator can; media edits news but not the roster; editor edits results; owner edits everything | pass |
| Drafts / scheduling | visitors see published content only — not drafts, not scheduled content before its time | pass |
| Undo / backups | every edit kept in history (2 versions after 1 edit); owners can take a full backup; editors can't | pass |
| Private data | private scouting, availability, attendance, other fans' profiles and individual votes are hidden from visitors and other roles | pass |
| Voting | one vote per poll, no changing it, no voting on a closed poll, no fake option, no voting as someone else; results = counts only | pass |
| Predictions | can't predict after kick-off; fans can't create matches; leaderboard points from the real result (exact = 3) | pass |
| Website content | published online sections replace data.js; drafts, scheduled and malformed sections ignored; removing online restores data.js | pass |
| League labels | RFL / IFA shown as leagues on roster tags, list view, profiles and transfers | pass |
| Regression | t8, t10, t11, tprof, tradio, tpage, tsync, tsync2, tadmin + bot 41/41 | pass |

Bug found by the regression suite and fixed: a new screen-reader helper CSS class (`.sr`) clashed with the signing-reveal animation's class, which broke the "Reveal" on Transfers. Renamed to `.vh`.

## Phase 2 — Squad hub + calendar + conflicts (Playwright, desktop 1440 px + phone 390 px)

Data used: the real `data.js`, plus a separate **test-only** dataset (3 results, fixtures, training, a cup, a clash) that is never deployed.

| Feature | What was tested | Result |
| --- | --- | --- |
| Sync: signings | A new official signing appears on the roster as an incomplete profile (position TBC), with a working profile and GFX card | pass |
| Sync: releases | A released player moves to Former players, and their profile still opens | pass |
| Sync: affiliations | A new RFL club replaces the old RFL club (old one moves to former); a "former" report demotes a typed club | pass |
| Sync: failures | When one table fails to load, the last good data is kept | pass |
| Sync: no overlap | 6 refreshes at once → 2 requests per table (one run plus one follow-up) | pass |
| Sync: broadcasts | Live/upcoming shown; offline, ended, disabled, expired hidden; site-published broadcast replaces its typed copy (no duplicate) | pass |
| Sync: realtime | A published lineup reaches an open page in 377 ms via a (mocked) Supabase Realtime socket | pass |
| Bot | `npm test` 41/41 (adds an affiliation-replacement test and a parser fix: "Transfer:" was read as a player name) | pass |
| Database | `npm run test:sql` 44/44 (only the bot can write synced tables) | pass |
| Depth chart | Readiness, shortages, backups, starters/subs, unavailable players | pass |
| Emergency lineup | No goalkeepers → warned; formation ranking; manual formation; PNG export; hand-off to editor; availability remembered | pass |
| Chemistry | 19 real links (26 with test data); keyboard select; hover tooltip; filters | pass |
| Network | 9 clubs/leagues; select; zoom buttons; wheel; keyboard pan; drag | pass |
| Compare | 3 players, every number checked against test results; radar; share link restore; remove | pass |
| Analytics | All 15 sections correct with test data; clear empty state with real data | pass |
| Fantasy | Fill 7, challenges, export, local save, share link; official lineup unchanged | pass |
| Calendar | Month/week; 7 event types; event details; Google link; single + full .ics (with alarms, postponed = CANCELLED); keyboard navigation | pass |
| Conflicts | Clash found (2 players, 1 h apart); timezone switch EST → GMT; copied Discord notice | pass |
| Regression | t8, t10, t11, tprof, tradio, tpage, ttac, tsync, tsync2 | pass |

Known issues: none open. Not testable here: real Supabase, real Discord, browser notifications firing on a real device.


Everything below was actually run. Nothing here claims the Discord bot is running: it has not been deployed.

## Where tests ran

- **Website:** headless Chrome (Playwright) against a local copy at 1440×900 (desktop) and 390×844 (mobile).
  Outside sites (YouTube, Discord, Supabase) are blocked in the test browser. Supabase is replaced by a fake API that answers like Supabase.
- **Database rules:** real Postgres (PGlite) running `001_footyflow.sql` + `002_site_admin.sql`, with Supabase's roles imitated.
- **Bot:** Node's test runner with the in-memory store.
- **Real browser on your PC (earlier today):** RF24 autoplay on first tap, playback across pages, pause/resume/next.

## Results

| Area | Test | Result |
| --- | --- | --- |
| Bot | `npm test`: 31 original tests + 7 integration tests | **38 pass, 0 fail** |
| Bot | Integration: full sync, no duplicates, reschedule updates the same row | pass |
| Bot | Integration: conflicting result needs approval, then replaces | pass |
| Bot | Integration: two copies of one announcement publish once | pass |
| Bot | Integration: recovery after failing database writes | pass |
| Bot | Integration: RFL moves never remove a Chelsea player | pass |
| Bot | Integration: edit after publishing becomes a correction; undo restores it | pass |
| Bot | Integration: every admin command refuses non-admins and the wrong server | pass |
| Database | `npm run test:sql`: 28 security checks | **28 pass** |
| Database | Visitors can't read Discord IDs, proposals, admins or the audit log | pass |
| Database | Visitors see only enabled broadcasts | pass |
| Database | Editors can't publish the lineup, read the audit log, forge audit rows or promote themselves | pass |
| Database | The exact upsert/delete the site sends works for admins; non-admins change nothing | pass |
| Website sync | New signing, released player moved to Former (profile still opens), suspension tag, new club badge | pass |
| Website sync | Standings, fixtures, results, activity in news | pass |
| Website sync | Live broadcast shown; past and ended ones hidden | pass |
| Website sync | Reschedule + score correction + disabled broadcast: page re-renders, no duplicates | pass |
| Admin | Supabase mode: wrong password message, non-admin account refused, admin signs in | pass |
| Admin | Publish shows a confirm step, sends the signed-in token (never the anon key), writes an audit row | pass |
| Admin | Session kept in sessionStorage only (not localStorage) | pass |
| Admin | No Supabase: editors open as **Local draft** with a banner; no password form | pass |
| Admin | No password hashes or PBKDF2 code in public JS | pass |
| Reliability | Primary CDN blocked: site loads from the backup CDN | pass |
| Reliability | All CDNs blocked: clear message instead of a blank page | pass |
| Pages | Roster, profiles, Starting 7, tactics (7 players), command search, studio, FootyFlow docs/demo/config/status, radio | pass, desktop + mobile, no sideways scroll |
| Radio | Originals play, next, queue, favourites, presets, settings persist, continues across pages | pass |
| Radio | Mini video tile drags; YouTube blocked shows a notice instead of breaking | pass |
| Downloads | FootyFlow ZIP served (HTTP 200) | pass |
| Packages | Secret scan of bot ZIP + site | only placeholders (`paste-your-bot-token-here`) |

## Follow-up checks (second pass, same day)

| Area | Test | Result |
| --- | --- | --- |
| Radio controls | Previous (restarts or goes back), next, shuffle, repeat off/all/one, play/pause (time freezes), volume, mute, settings kept after reload | pass, desktop + mobile |
| Radio overlap | 6 fast "next" presses leave exactly 1 music engine running; pause leaves 0 | pass |
| Sound effects | 20 identical sounds fired at once play once (throttled) | pass |
| Layout shift | 18 pages, fresh load: worst CLS 0.034 (FootyFlow status), all others 0. Google's "good" limit is 0.1 | pass |
| Memory | 11 laps through 18 pages with music on: heap 3.4 → 3.7 MB, event listeners unchanged (no leak) | pass |
| Idle cost | Home page with music on: 1 timer call in 5 s | pass |
| Offline | Service worker installs; roster, home, a profile and radio all open with the network off | pass |
| Offline cache | One copy per file (no old `?v=` copies piling up) | pass |
| Update banner | Changing `sw.js` shows "A new version of the site is ready. Reload" | pass |
| Links | Crawled 56 pages from every internal link, desktop + mobile: 0 broken | pass |
| Buttons | Clicked every visible button on 22 pages (139 desktop, 114 mobile; Clear/Reset/Delete skipped): 0 errors | pass |
| Downloads | Player card, passport, matchday graphic, Starting 7 (official + editor), tactics, studio graphic, config JSON, bot ZIP: all real PNG/ZIP/JSON files, desktop + mobile | pass |

**Bug found and fixed in this pass:** on phones and tablets, the closed menu's links were invisible but still tappable.
Taps in the middle of many pages (for example the tactics "Download PNG" button) opened Fixtures or Chelsea Radio instead.
The closed menu now ignores taps. Tested: 0 hits from a 380-point tap grid, and links still work when the menu is open.

## Fixed in this round

- RF24 restarted from 0:00 when returning to the Radio page. It now seeks back to where it stopped.
- "Crossfade" renamed **Fade between songs**. It fades the song out over its last 3 seconds. It is not a true overlap crossfade.
- An explicit **Effects: Full** choice is now respected even when the device asks for reduced motion. The default still follows the device.
- The music visualiser stops when effects are Off.
- The offline cache no longer keeps a copy of every old version. A "new version — Reload" banner appears if the site updates while open.
- Two radio tests were out of date after the Radio-page redesign. They were updated to the current behaviour (first tap plays Originals in the dock).

## Not tested (needs your setup)

- A live Supabase project (none connected yet).
- The Discord bot against real Discord (not deployed; needs your token and IDs).
- Real YouTube ads and their timing on phones.
- Background playback on a locked iPhone.

## Phase 5 — club history & fan features (2026-12-18)

Every page was tested headless (Playwright) at desktop 1440 px and phone 390 px with a test-only sample dataset, then again with the real (empty) data. `errors []` = no page errors.

| Part | Page | What was exercised | Result |
|---|---|---|---|
| 14 Replay centre | `#replays` | expand match, links, goals/saves/commentary/report/screenshots, 2D goal replay plays to end + scrubber, "no positional data" message, competition filter | pass |
| 21 Awards | `#awards` | latest winners, most decorated, history filter, animated reveal, 1080×1350 PNG download (opened and checked), unknown award types ignored | pass |
| 20 Hall of Fame | `#hall-of-fame` | categories, cards, modal with bio/achievements/stats/career, club records from recorded stats (ties), empty state | pass |
| 19 Trophy cabinet | `#trophies` | shelves, filter, detail modal + winning squad, Blender 24-frame turntable (auto-spin + drag), gold particles, award displays, locked objectives, empty state | pass |
| 22 Museum | `#history` | identity/values, timeline (manual + "from club records"), managers, victories, trophy history, competitions, previous squads, former players, screenshots, empty state | pass |
| 23 Season archives | `#seasons` | live + archived tabs, deep link `#seasons~S5`, stats table, snapshot copy (JSON parsed back) | pass |
| 24 Season Wrapped | `#wrapped` | club slides (incl. clean sheets, unbeaten run, GK, MVP, highlights), player slides, autoplay, 1080×1920 PNG, "not enough data" state | pass |
| 25 Yearbook | `#yearbook` | all sections, season switch, print-only output → 4-page A4 PDF checked visually, phone overflow fixed | pass |
| 33 Cards | `#cards` | daily pack (3), reveal, persistence across reload, daily limit, captain/award editions, flip to stats, PNG download | pass |
| 32 Minigames | `#games` | penalties (aim/power/timing ×5, difficulty), free kicks (wall, keeper, corners, ×5), goalkeeper streaks, guess-the-player hard mode clues, trivia category empty state, local scores saved | pass |

Season name changed to **Chelsea S1** (intro, homepage, graphics, yearbook, archives, Wrapped) — verified on desktop + phone.

Regressions re-run after Phase 5: t8, t10, t11, tprof, tradio, ttile, tauto, tcmdk, tsync, tsync2, tsync3, tcontent, tgfx, tpage — all `errors []`.
Fixed during the run: phone pop-up buttons hidden under the radio video tile; back-to-top and the ✦ effects panel hidden under the tile (tcmdk/tgfx caught it).
Not done in Phase 5: Wrapped background music; shared (online) minigame leaderboards — need fan accounts (Phase 7).

## Phases 6–8 — broadcast, Blender spaces, fans, management, Studio, final QA (2026-12-18)

| Area | What was exercised | Result |
|---|---|---|
| 11 Broadcast | commentator panel → overlay (same-browser channel): goal + delayed assist pop-up, lineup / half-time / clear graphics, undo, full-screen layout; studio link + preview | pass |
| 17/18/26 Blender spaces | dressing room (16 lockers, Blender shirts with names/numbers, door → real profile), HQ (13 rooms resolve to real pages), kit showroom (name/number, flip, 1080 px PNG) | pass |
| 36 Effects | day/night, fog, crowd, LED boards, flags, tunnel on match pages, pitch drawing, victory (only after a real win ≤48 h, once per session), view transitions; stadium orbit (72 Blender views, cross-faded, drag + inertia) | pass |
| 28–30 Fans | mock Supabase: sign-up, vote, duplicate vote refused, results bars, prediction, late prediction refused, profile, membership card, leaderboard | pass |
| 34 Management | editor-role limits, publish / bad JSON / undo / redo, roster override reaches the site, poll + prediction-match creation, real result → points, backup download, activity log | pass |
| 35 Studio | owner/manager controls, approve / reject / undo / pause requests, error log, config editor validation + send, manager can't change config; bot: 3 new tests | pass |
| Database | 106 Row-Level-Security checks (PGlite) incl. 19 new Studio checks | pass |
| Bot | `npm test` 44/44 | pass |
| Theme | Chelsea royal-blue default; contrast ≥4.5 for all 7 themes | pass |
| Full crawl | 108 pages + every safe button, desktop and phone | 0 broken pages, 0 errors (one radio toggle bug found and fixed) |

Not done / needs you: Wrapped background music (not added); fan accounts, votes, predictions, management and Studio go live only once Supabase is connected (`SUPABASE-SETUP.md`, migrations 003 + 004).
