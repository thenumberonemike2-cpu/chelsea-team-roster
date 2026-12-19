# Chelsea Labs — implementation checklist

Developed by Rayisfake12/xmisex. Every item from the Chelsea Labs prompt. **Completed** = built, tested, deployed · **Tested** · **Implemented** (testing pending) · **In development** · **Not started** · **Requires external configuration**.

**Totals:** Not started: 4 · Implemented: 34 · Tested: 172 · Completed: 42

## 1. Shared foundation (one modular bot)

| Item | Status | Notes |
| --- | --- | --- |
| One bot, four modules | Tested | Covered by bot tests (fake Discord interactions, 12 suites) |
| Per-module slash command | Tested | Covered by bot tests (fake Discord interactions, 12 suites) |
| Per-module dashboard | Tested | Covered by bot tests (fake Discord interactions, 12 suites) |
| Per-module logo | Completed | Blender renders |
| Per-module colours | Tested | Covered by bot tests (fake Discord interactions, 12 suites) |
| Per-module banner | Completed | Blender renders |
| Per-module config | Tested | Covered by bot tests (fake Discord interactions, 12 suites) |
| Per-module website page | Tested | Website: browser-tested desktop + phone |
| Per-module install docs | Completed | README + website install guide |
| Shared Discord connection | Tested | Covered by bot tests (fake Discord interactions, 12 suites) |
| Shared role permissions | Tested | Covered by bot tests (fake Discord interactions, 12 suites) |
| Shared database layer | Tested | Covered by bot tests (fake Discord interactions, 12 suites) |
| Shared dashboard components | Tested | Covered by bot tests (fake Discord interactions, 12 suites) |
| Shared buttons + menus | Tested | Covered by bot tests (fake Discord interactions, 12 suites) |
| Shared scheduler | Tested | Covered by bot tests (fake Discord interactions, 12 suites) |
| Shared player info | Tested | Covered by bot tests (fake Discord interactions, 12 suites) |
| Shared match info | Tested | Covered by bot tests (fake Discord interactions, 12 suites) |
| Shared graphics generator | Tested | Covered by bot tests (fake Discord interactions, 12 suites) |
| Shared website sync | Tested | Covered by bot tests (fake Discord interactions, 12 suites) |
| Shared error handling | Tested | Covered by bot tests (fake Discord interactions, 12 suites) |
| Shared logging | Tested | Covered by bot tests (fake Discord interactions, 12 suites) |
| Shared hosting config | Implemented | Dockerfile + .bat launchers |
| Modules enable/disable independently | Tested | Covered by bot tests (fake Discord interactions, 12 suites) |

## 2. MatchFlow

| Item | Status | Notes |
| --- | --- | --- |
| /matchflow dashboard | Tested | Covered by bot tests (fake Discord interactions, 12 suites) |
| Friendly Match | Tested | Covered by bot tests (fake Discord interactions, 12 suites) |
| League Match | Tested | Covered by bot tests (fake Discord interactions, 12 suites) |
| Scheduled Matches | Tested | Covered by bot tests (fake Discord interactions, 12 suites) |
| Find Opponent | Tested | Covered by bot tests (friendly-request flow, 19 Dec) |
| Player Availability | Tested | Covered by bot tests (fake Discord interactions, 12 suites) |
| Starting 7 | Tested | Covered by bot tests (fake Discord interactions, 12 suites) |
| Training Session | Tested | Opens without errors in the all-buttons crawl test (19 Dec); deeper flow not asserted |
| Live Broadcasts | Tested | Opens PitchCast broadcast manager |
| Match History | Tested | Covered by bot tests (fake Discord interactions, 12 suites) |
| Settings | Tested | Covered by bot tests (fake Discord interactions, 12 suites) |
| Wizard: opponent name / badge / server / manager | Tested | Covered by bot tests (fake Discord interactions, 12 suites) |
| Wizard: now or scheduled | Tested | Covered by bot tests (fake Discord interactions, 12 suites) |
| Wizard: date, kick-off, timezone | Tested | Covered by bot tests (fake Discord interactions, 12 suites) |
| Wizard: format (5v5/6v6/7v7/custom), duration | Tested | Covered by bot tests (fake Discord interactions, 12 suites) |
| Wizard: region, game (RF24, RF Fan Leagues, custom), private server link | Tested | Covered by bot tests (fake Discord interactions, 12 suites) |
| Wizard: broadcast link, instructions | Tested | Covered by bot tests (fake Discord interactions, 12 suites) |
| Preview before publishing | Tested | Covered by bot tests (fake Discord interactions, 12 suites) |
| Announcement graphic (crests, VS, stadium, details) | Tested | Covered by bot tests (fake Discord interactions, 12 suites) |
| Availability buttons under announcements | Tested | Covered by bot tests (fake Discord interactions, 12 suites) |
| Request / accept / decline friendlies | Tested | Covered by bot tests (friendly-request flow, 19 Dec) |
| Propose another time | Tested | Covered by bot tests (friendly-request flow, 19 Dec) |
| Cancel / rematch | Implemented | Cancel tested; rematch built, not tested |
| Saved opponents | Tested | Covered by bot tests (friendly-request flow, 19 Dec) |
| Opt-in matchmaking directory | Not started | Needs a shared service between teams; only this server's saved opponents + requests exist |
| Record confirmed league fixtures | Tested | Covered by bot tests (fake Discord interactions, 12 suites) |
| Import from FootyFlow | Tested | Covered by bot tests (fake Discord interactions, 12 suites) |
| No league administration actions | Tested | Covered by bot tests (fake Discord interactions, 12 suites) |
| Upcoming list + filters | Tested | Covered by bot tests (fake Discord interactions, 12 suites) |
| Edit / reschedule / postpone / cancel | Tested | Covered by bot tests (fake Discord interactions, 12 suites) |
| Countdowns | Tested | Discord relative timestamps |
| Discord timestamps (local time) | Tested | Covered by bot tests (fake Discord interactions, 12 suites) |
| Reminders 24h/3h/1h/30m/15m/5m | Tested | Covered by bot tests (fake Discord interactions, 12 suites) |
| Customise / disable reminders | Tested | Covered by bot tests (fake Discord interactions, 12 suites) |
| Match history (scores, scorers, assists, MVP) | Tested | Covered by bot tests (fake Discord interactions, 12 suites) |
| Friendly stats separate from league stats | Tested | Covered by bot tests (fake Discord interactions, 12 suites) |

## 3. SquadReady

| Item | Status | Notes |
| --- | --- | --- |
| /squadready dashboard | Tested | Covered by bot tests (fake Discord interactions, 12 suites) |
| Squad Overview | Tested | Opens without errors in the all-buttons crawl test (19 Dec); deeper flow not asserted |
| Attendance History | Tested | Covered by bot tests (flow + management-only access, 19 Dec) |
| Auto availability posts for confirmed matches | Tested | Buttons under every MatchFlow announcement + manual post |
| Available / Unavailable / Maybe / Primary-team conflict buttons | Tested | Covered by bot tests (fake Discord interactions, 12 suites) |
| Post updates live | Tested | Covered by bot tests (fake Discord interactions, 12 suites) |
| Lists by response | Tested | Covered by bot tests (fake Discord interactions, 12 suites) |
| By position (GK/DEF/MID/ATT) | Tested | Covered by bot tests (fake Discord interactions, 12 suites) |
| Squad readiness + shortages | Tested | Covered by bot tests (fake Discord interactions, 12 suites) |
| Change answer | Tested | Covered by bot tests (fake Discord interactions, 12 suites) |
| Primary-team schedules | Tested | Covered by bot tests (fake Discord interactions, 12 suites) |
| Conflict warnings | Tested | Covered by bot tests (fake Discord interactions, 12 suites) |
| Alternative player suggestions | Tested | Covered by bot tests (fake Discord interactions, 12 suites) |
| Upcoming conflict dates | Tested | Covered by bot tests (fake Discord interactions, 12 suites) |
| No penalty for primary-team commitments | Tested | Covered by bot tests (fake Discord interactions, 12 suites) |
| Starting 7 builder (23 formations) | Tested | Formations read from the website's data.js |
| Pick GK/DEF/MID/ATT/subs/captain | Tested | Covered by bot tests (fake Discord interactions, 12 suites) |
| Review availability in builder | Tested | Covered by bot tests (fake Discord interactions, 12 suites) |
| Preview + publish lineup | Tested | Covered by bot tests (fake Discord interactions, 12 suites) |
| Lineup graphic with real avatars | Tested | Covered by bot tests (fake Discord interactions, 12 suites) |
| Squad depth (primary + secondary) | Tested | Opens without errors in the all-buttons crawl test (19 Dec); deeper flow not asserted |
| Emergency lineup (no invented ratings, editable, approval) | Tested | Covered by bot tests (fake Discord interactions, 12 suites) |
| Match check-in (Ready / Joining / Late / Can't) | Tested | Covered by bot tests (fake Discord interactions, 12 suites) |
| Incomplete-squad alert | Tested | Covered by bot tests (fake Discord interactions, 12 suites) |
| Private attendance records | Tested | Covered by bot tests (flow + management-only access, 19 Dec) |
| Excused vs unexplained absences | Tested | Covered by bot tests (flow + management-only access, 19 Dec) |

## 4. CommsIQ

| Item | Status | Notes |
| --- | --- | --- |
| /commsiq dashboard | Tested | Covered by bot tests (fake Discord interactions, 12 suites) |
| Evaluations after matches + training | Tested | Covered by bot tests (fake Discord interactions, 12 suites) |
| Configurable categories (11 defaults) | Tested | Covered by bot tests (fake Discord interactions, 12 suites) |
| Ratings + observations + feedback | Tested | Covered by bot tests (fake Discord interactions, 12 suites) |
| Missing data never counted as poor | Tested | Covered by bot tests (fake Discord interactions, 12 suites) |
| Comms rule included verbatim | Tested | Covered by bot tests (fake Discord interactions, 12 suites) |
| No automatic signings/releases | Tested | Covered by bot tests (fake Discord interactions, 12 suites) |
| Private player report (avatar, position, scores, strengths, improvements, progress, recommendations, objectives) | Tested | Covered by bot tests (fake Discord interactions, 12 suites) |
| Report visible to management + that player only | Tested | Covered by bot tests (fake Discord interactions, 12 suites) + SQL security checks (38) |
| Development tracker | Tested | Covered by bot tests (flow + management-only access, 19 Dec) |
| Improvement objectives | Tested | Covered by bot tests (flow + management-only access, 19 Dec) |
| Management notes | Tested | Covered by bot tests (flow + management-only access, 19 Dec) |
| Tactical instructions | Tested | Covered by bot tests (fake Discord interactions, 12 suites) |
| Understood / Need clarification / Request assistance | Tested | Covered by bot tests (fake Discord interactions, 12 suites) |
| Private acknowledgement status | Tested | Covered by bot tests (fake Discord interactions, 12 suites) |
| Recognition (6 kinds) + announcement on approval | Tested | Covered by bot tests (fake Discord interactions, 12 suites) |
| Negative evaluations private | Tested | Covered by bot tests (fake Discord interactions, 12 suites) |
| No voice recording / transcription / DM collection | Tested | Guilds intent only; no message content |

## 5. PitchCast

| Item | Status | Notes |
| --- | --- | --- |
| /pitchcast dashboard | Tested | Covered by bot tests (fake Discord interactions, 12 suites) |
| Broadcast manager fields (server, icon, voice channel, URL, invite, platform, YouTube, status) | Tested | Covered by bot tests (fake Discord interactions, 12 suites) |
| Change links any time | Tested | Covered by bot tests (fake Discord interactions, 12 suites) |
| Announcement with Watch on Discord / Join Server / YouTube buttons | Tested | Covered by bot tests (fake Discord interactions, 12 suites) |
| No screen-share embedding or permission bypass | Tested | Covered by bot tests (fake Discord interactions, 12 suites) |
| Scoreboard: scores, timer start/pause/resume/correct | Tested | Covered by bot tests (fake Discord interactions, 12 suites) |
| Add/undo goals | Tested | Covered by bot tests (fake Discord interactions, 12 suites) |
| Half-time / full-time / status | Tested | Covered by bot tests (fake Discord interactions, 12 suites) |
| Sync to website Live Match Centre | Tested | Covered by bot tests (fake Discord interactions, 12 suites) |
| Configurable duration | Tested | Covered by bot tests (fake Discord interactions, 12 suites) |
| Events: goals, assists, saves, subs, cards, penalties, moments, POTM, commentary | Tested | Covered by bot tests (fake Discord interactions, 12 suites) |
| Chronological timeline | Tested | Covered by bot tests (fake Discord interactions, 12 suites) |
| Edit + undo events | Tested | Covered by bot tests (fake Discord interactions, 12 suites) |
| Graphics: matchday, watch live, Starting 7, kickoff, goal, scorer, sub, HT, FT, POTM, victory | Implemented | Goal/HT/FT/POTM/sub/kick-off/watch-live/lineup cards built; FT card tested |
| OBS overlays (scoreboard, timer, badges, goal/sub animations, lineup, HT/FT) | Tested | Existing website overlays, now fed by PitchCast (live feed tested) |
| Overlay URLs for OBS | Tested | Covered by bot tests (fake Discord interactions, 12 suites) |
| Commentators control overlays from PitchCast | Implemented | Overlay cues from Commentator Studio |
| Highlights + recordings + screenshots | Tested | Opens without errors in the all-buttons crawl test (19 Dec); deeper flow not asserted |
| Editable full-time report | Tested | Opens without errors in the all-buttons crawl test (19 Dec); deeper flow not asserted |
| No invented stats | Tested | Covered by bot tests (fake Discord interactions, 12 suites) |

## 6. Discord dashboard design

| Item | Status | Notes |
| --- | --- | --- |
| Cinematic header banners | Tested | Covered by bot tests (fake Discord interactions, 12 suites) |
| Product logos | Tested | Covered by bot tests (fake Discord interactions, 12 suites) |
| Stadium imagery + floodlights | Completed | Blender banners |
| Buttons, menus, modals | Tested | Covered by bot tests (fake Discord interactions, 12 suites) |
| Multi-step forms | Tested | Covered by bot tests (fake Discord interactions, 12 suites) |
| Confirm + preview screens | Tested | Covered by bot tests (fake Discord interactions, 12 suites) |
| Back / Home / Refresh | Tested | Covered by bot tests (fake Discord interactions, 12 suites) |
| Pagination | Tested | Covered by bot tests (fake Discord interactions, 12 suites) |
| Success / error / status messages | Tested | Covered by bot tests (fake Discord interactions, 12 suites) |
| PNG/WebP banners for all four | Completed | Blender |
| Distinct look per product | Completed | Blender |
| Reusable dashboard template | Tested | Covered by bot tests (fake Discord interactions, 12 suites) |
| Within Discord limits | Tested | Covered by bot tests (fake Discord interactions, 12 suites) |
| Private dashboards (ephemeral), public announcements in configured channels | Tested | Covered by bot tests (fake Discord interactions, 12 suites) |

## 7. Chelsea Labs website section

| Item | Status | Notes |
| --- | --- | --- |
| #labs hub + tagline | Tested | Website: browser-tested desktop + phone |
| Five products shown | Tested | Website: browser-tested desktop + phone |
| Product landing pages | Tested | Website: browser-tested desktop + phone |
| Logo, tagline, hero | Tested | Website: browser-tested desktop + phone |
| Description + features | Tested | Website: browser-tested desktop + phone |
| Interactive Discord dashboard demo | Tested | Website: browser-tested desktop + phone |
| Download button (only if file exists) | Tested | Website: browser-tested desktop + phone |
| Install tutorial | Tested | Website: browser-tested desktop + phone |
| Docs + config guide | Tested | Website: browser-tested desktop + phone |
| FAQ + troubleshooting | Tested | Website: browser-tested desktop + phone |
| Development status | Tested | Website: browser-tested desktop + phone |
| GitHub link where available | Not started | No public Labs repository yet, so no link is shown |
| Reusable by other teams (name, logos, colours, channels, roles, competitions) | Implemented | Config-driven (labs.config.json); product logos/colours fixed |
| Combined package + module enable docs | Completed | chelsea-labs-v0.1.0.zip + README |

## 8. Website effects

| Item | Status | Notes |
| --- | --- | --- |
| Logo entrances | Implemented | Built; checked visually, not automatically |
| Stadium backgrounds | Implemented | Built; checked visually, not automatically |
| Moving floodlights | Implemented | Built; checked visually, not automatically |
| Fog | Implemented | Built; checked visually, not automatically |
| Particles | Implemented | Built; checked visually, not automatically |
| Animated gradients | Implemented | Built; checked visually, not automatically |
| Mouse lighting | Implemented | Built; checked visually, not automatically |
| 3D tilt | Implemented | Built; checked visually, not automatically |
| Holographic reflections | Implemented | Built; checked visually, not automatically |
| Metallic borders | Implemented | Built; checked visually, not automatically |
| Page transitions | Implemented | Built; checked visually, not automatically |
| Staggered reveals | Implemented | Built; checked visually, not automatically |
| Animated counters | Implemented | Built; checked visually, not automatically |
| Scroll animations | Implemented | Built; checked visually, not automatically |
| Charts | Not started |  |
| Progress bars | Implemented | Built; checked visually, not automatically |
| Button hovers | Implemented | Built; checked visually, not automatically |
| Dropdown transitions | Implemented | Built; checked visually, not automatically |
| Success notifications | Implemented | Built; checked visually, not automatically |
| Terminal demo | Tested | Website: browser-tested desktop + phone |
| Parallax | Implemented | Slow hero drift; not true scroll parallax |
| Per-product atmosphere (5) | Implemented | Built; checked visually, not automatically |
| Optional + reduced-motion + graphics prefs | Tested | Website: browser-tested desktop + phone (effects-off check) |
| No autoplay sound | Tested | Labs pages play no audio |
| Chelsea Radio + SFX preserved | Tested | Regression suites pass |

## 9. Shared workflow

| Item | Status | Notes |
| --- | --- | --- |
| FootyFlow fixture → MatchFlow schedule | Tested | Covered by bot tests (fake Discord interactions, 12 suites) |
| → SquadReady availability | Tested | Covered by bot tests (fake Discord interactions, 12 suites) |
| → Starting 7 publish | Tested | Covered by bot tests (fake Discord interactions, 12 suites) |
| → MatchFlow reminders | Tested | Covered by bot tests (fake Discord interactions, 12 suites) |
| → PitchCast broadcast link | Tested | Covered by bot tests (fake Discord interactions, 12 suites) |
| → PitchCast scores/events | Tested | Covered by bot tests (fake Discord interactions, 12 suites) |
| → CommsIQ evaluations | Tested | Covered by bot tests (fake Discord interactions, 12 suites) |
| → website updates | Tested | Covered by bot tests (fake Discord interactions, 12 suites); live needs Supabase |
| Shared match / player / team / competition IDs | Tested | Covered by bot tests (fake Discord interactions, 12 suites) |
| No sync loops or duplicates | Tested | Covered by bot tests (fake Discord interactions, 12 suites) |

## 10. Control Centre integration

| Item | Status | Notes |
| --- | --- | --- |
| Enable/disable apps | Implemented | Toggle in the same form; bot applies within 60 s (bot test) |
| Discord channels | Tested | Control Centre browser test (validation + save) |
| Authorised roles | Implemented | Same form as channels |
| Scheduled matches | Tested | Control Centre → Chelsea Labs; browser-tested with a mocked owner account (19 Dec) |
| Availability | Tested | Control Centre → Chelsea Labs; browser-tested with a mocked owner account (19 Dec) |
| Lineups | Implemented | Control Centre → Chelsea Labs; not browser-tested yet |
| Private evaluations review | Tested | Control Centre browser test + SQL |
| Broadcast links | Tested | Control Centre → Chelsea Labs; browser-tested with a mocked owner account (19 Dec) |
| Confirmed scores | Tested | Control Centre → Chelsea Labs; browser-tested with a mocked owner account (19 Dec) |
| Reminders config | Tested | Opens without errors in the all-buttons crawl test (19 Dec); deeper flow not asserted |
| Dashboard branding | Not started | Product branding is fixed (Blender assets) |
| Real bot status | Tested | Control Centre browser test (heartbeat) |
| Real error logs | Tested | Control Centre browser test |
| Import/export settings | Implemented | Control Centre → Chelsea Labs; not browser-tested yet |
| Uses existing accounts + Supabase (no new auth) | Tested | SQL security checks (38) |

## 11. Security + reliability

| Item | Status | Notes |
| --- | --- | --- |
| Node.js + discord.js + official APIs | Completed |  |
| Role permissions on every interaction | Tested | Covered by bot tests (fake Discord interactions, 12 suites) |
| Persistent storage | Tested | Covered by bot tests (fake Discord interactions, 12 suites) + SQL security checks (38) |
| Persistent reminders | Tested | Covered by bot tests (fake Discord interactions, 12 suites) |
| Auto reconnect | Implemented | discord.js reconnects; not tested here |
| Error recovery | Tested | Covered by bot tests (fake Discord interactions, 12 suites) |
| Duplicate detection | Tested | Covered by bot tests (fake Discord interactions, 12 suites) |
| Rate-limit handling | Implemented | discord.js REST queue handles Discord rate limits |
| Input validation | Tested | Covered by bot tests (fake Discord interactions, 12 suites) |
| Audit logs | Tested | Covered by bot tests (fake Discord interactions, 12 suites) |
| Env vars for secrets | Completed | .env, never in the website |
| Unauthorised interaction protection | Tested | Covered by bot tests (fake Discord interactions, 12 suites) |
| Expired interaction handling | Tested | Covered by bot tests (fake Discord interactions, 12 suites) |
| No token/service key exposure | Tested | Covered by bot tests (fake Discord interactions, 12 suites) |
| No self-bots | Completed | Bot token only |
| Only configured servers/channels | Tested | guildId check tested |

## 12. Installation docs

| Item | Status | Notes |
| --- | --- | --- |
| Download | Completed | README.md + website install guide |
| Node.js | Completed | README.md + website install guide |
| Dependencies | Completed | README.md + website install guide |
| Discord application | Completed | README.md + website install guide |
| Bot | Completed | README.md + website install guide |
| Permissions | Completed | README.md + website install guide |
| Invite | Completed | README.md + website install guide |
| Roles | Completed | README.md + website install guide |
| Channels | Completed | README.md + website install guide |
| Supabase | Completed | README.md + website install guide |
| Env vars | Completed | README.md + website install guide |
| Run locally | Completed | README.md + website install guide |
| Register commands | Completed | README.md + website install guide |
| Using each dashboard | Completed | README.md + website install guide |
| Connect website | Completed | README.md + website install guide |
| Hosting 24/7 + costs | Completed | README + install guide (free PC/Pi, or a few dollars/month host) |
| Updating | Completed | README.md + website install guide |
| Troubleshooting | Completed | README.md + website install guide |
| Copyable commands + example configs | Completed | README.md + website install guide |

## 14. Deliverables

| Item | Status | Notes |
| --- | --- | --- |
| Website ZIP | Implemented | Built at the end |
| Bot source | Completed |  |
| Four modules | Completed |  |
| FootyFlow integration | Completed |  |
| Logos (Blender) | Completed |  |
| Banners (Blender) | Completed |  |
| Branded graphics | Completed |  |
| Download package | Completed |  |
| Migrations + policies | Completed |  |
| Config files + .env.example | Completed |  |
| Hosting config | Completed |  |
| Tutorials + dev docs | Completed |  |
| Test results | Implemented | Final report at the end |
| Checklist | Completed |  |
| Known limitations | Implemented | Final report at the end |
| Credit: Developed by Rayisfake12/xmisex | Completed | Bot footers, banners, website |
