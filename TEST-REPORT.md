# Test report — 2026-12-18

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
