# Chelsea Team Roster

Website for **Chelsea**, a virtual competitive football club on Roblox (Chelsea S1).
It is a fan-made club site and is not the official website of Chelsea FC.

Live site: https://thenumberonemike2-cpu.github.io/chelsea-team-roster/

It is plain HTML, CSS and JavaScript. It needs no server, build step or paid service, so it runs on GitHub Pages as it is.

## What's new (20 Dec 2026)
- **Control Centre** (`#control`): analytics charts, Chelsea Labs dashboard branding, matchmaking network + voice privacy, navigation editor (hide/rename menu items), site background (Blender renders or your own image), Competitions, Season archive, Social links, club Tactical plans.
- **Availability**: verified players with Discord linked answer Labs matches on the website (Account → Dashboard); it's the same record as the Discord buttons.
- **Support / Privacy / Terms** pages (`#support`, `#privacy`, `#terms`). Donations, sponsors, ads and analytics are configured in `js/data.js → MONETIZE` and are **all off** until you fill them in; ads and analytics also wait for the visitor's consent.
- **Roster** filters by club or league (current / ex). Players without a graphic get a Blender stand-in.
- **SEO**: canonical link, structured data, `robots.txt`, `sitemap.xml`, new link-preview card `og-card.jpg`.
- **Database**: run `footyflow/supabase/migrations/008_commsiq_consent.sql` and `009_shared_availability.sql` in Supabase.
- Reports: `FINAL-UPDATE-REPORT.md`, `OVERNIGHT-REPORT.md`, `SECURITY-AUDIT-NOTES.md`.

## Files

```
index.html          page shell (title, favicon, link preview tags)
css/style.css       all styling
js/data.js          ALL club data — the only file you normally edit
js/app.js           site code
assets/crest.png    club crest (also the favicon)
assets/badges/      club and league badges
assets/players/     player portraits
thumb.jpg           image shown when the link is shared (Discord etc.)
.nojekyll           tells GitHub Pages to serve files as they are
```

## Updating the site

1. Open `js/data.js` on GitHub and click the pencil icon.
2. Edit the data, then click **Commit changes**.
3. GitHub Pages updates the live site in about a minute.

Lists left empty (`[]`) show a "nothing yet" message on the site. Only add real information. Squad totals, stats, the club's record and the league table points are all worked out automatically.

### Players

```js
{ name: "username", pos: "MID", clubs: ["rfl"], former: ["ifa"],
  photo: "assets/players/username.webp",       // optional
  number: 8,                                   // optional jersey number
  secondary: ["ATT"],                          // optional secondary positions
  achievements: ["RFL S6 Team of the Season"], // optional
  stats: { apps: 5, goals: 3, assists: 2, cleanSheets: 0, saves: 0, potm: 1 } } // optional
```

- `pos` is one of `GK`, `DEF`, `MID` or `ATT`.
- `clubs` are current clubs or leagues. `former` are previous ones, shown as "Ex-…".
- To add a portrait, upload the image to `assets/players/` and set `photo` to its path.
- Stats you type in `stats` take priority. Anything you leave out is counted from `RESULTS`.

### Captain and vice-captain

Set them in `TEAM`:

```js
captain: "Ihkira", viceCaptain: "nemaxfv"
```

The armband shows on player cards and profiles, and in the Starting XI by default.

### Club badges

Add an entry to `CLUBS`. Opponents can go here too, so their badges show in fixtures, results, the table and transfers:

```js
opponentfc: { name: "Opponent FC", img: "assets/badges/opponentfc.webp" }
```

If there's no image yet, use `img: ""` with `mono: "OF"` to show a styled monogram.

### Fixtures

```js
{ kickoff: "2027-01-10T20:00:00-05:00", opponent: "opponentfc", comp: "RFL S6", home: true, status: "confirmed" }
```

- Always include the timezone (`-05:00` is US Eastern). The countdown and times then show correctly in every visitor's local time.
- `status` is `confirmed`, `tbc` or `postponed`. Only confirmed matches start the countdown.

### Results

```js
{ date: "2027-01-03", opponent: "opponentfc", comp: "RFL S6", home: true, for: 2, against: 1,
  goals: [{ scorer: "Ihkira", assist: "nemaxfv", min: 12 }], potm: "Ihkira",
  lineup: ["form", "carlos"],  // optional: counts appearances
  notes: "" }
```

### Other lists

| List | Example |
|---|---|
| `STANDINGS` | `{ team: "Chelsea", p: 3, w: 2, d: 1, l: 0, gf: 6, ga: 2, form: "WDW" }`. Points are calculated. Add `badge: "clubkey"` for other teams. |
| `NEWS` | `{ date: "2027-01-05", category: "Signing", title: "…", body: "…", image: "assets/news/pic.webp" }`. `image` is optional; the newest story is featured on the homepage. `category` is one of Signing, Match, Result, Announcement, Achievement or Recruitment. |
| `TRANSFERS` | `{ date: "2027-01-02", player: "username", type: "in", from: "rfl", to: "chelsea" }` |
| `STAFF` | `{ name: "username", role: "Manager" }`. `role` is one of Owner, Co-Owner, Manager, Assistant Manager, Captain, Vice-Captain or Coach. |
| `TROPHIES` | `{ title: "RFL S6 Champions", season: "S6" }` |
| `RECRUITMENT` | `status: "open"`, `positions: ["GK"]`, `requirements: ["…"]`, `info: "…"` |
| `ABOUT` | `intro`, `history`, `ambitions: ["…"]` |

## Features

- **Roster:** grid, list and pitch views, search and position filters. The visitor's filters are saved in their browser.
- **Player profiles:** badges, previous clubs, secondary positions, number, achievements and stats. Each profile has a **Download player card** button that saves a PNG.
- **Starting XI:** formations 4-3-3, 4-4-2, 4-2-3-1 and 3-5-2. Players can be dragged and dropped with mouse or touch, or tapped to pick. There's a 7-player bench, captain and vice-captain, and the lineup is saved in the browser. It can be exported as an announcement PNG for Discord.
- **Transfers:** "Welcome to Chelsea" and farewell graphics as PNG downloads.
- **Fixtures:** live countdown and a matchday graphic.
- **Results:** expandable match details.

Downloads work on the live GitHub Pages site. Viewers that block downloads still show the image, so you can right-click or long-press it to save.






## Tactical lab (`#tactics`, under Starting XI)

An interactive tactics board.

- **Pieces:** drag players and the ball, add opponents, and tap a player to assign a squad member.
- **Drawing tools:** pass arrows (dashed gold), run arrows (white), pressing, defensive and attacking zones, and text labels. **Erase** removes any drawing.
- **Undo and redo:** buttons, or Ctrl+Z and Ctrl+Y.
- **Steps:** add steps, move players in each one, then press **▶ Play** to animate the move.
- **Plans:** keep several named plans (set pieces, counters and so on), apply a formation, and **Download PNG**.

Plans are saved in the browser on the device you use. Private management-only tactics need the Supabase login (coming).


## Creative studio (`#studio`, under Club)

The studio makes announcement graphics in the club style. Templates:

- **Player:** HERE WE GO, Welcome to Chelsea, departure, POTM, Player of the Month, Goal of the Month, award, milestone
- **Match:** matchday, half-time, full-time, postponed, live broadcast
- **Other:** Starting XI (uses the official XI), league table (from `STANDINGS`), recruitment

Pick a size (portrait 4:5, square or 16:9), an accent and a background. You can override the headline, the top line and the sub text. Then:

- **Download PNG** saves the graphic.
- **Copy Discord text** copies a ready-to-post announcement.

Scores and dates are typed in by you; the studio never invents results.


## Quick search, back to top and offline

- **Quick search:** press **Ctrl+K** (or **/**), or click **Search** in the nav, to jump to any player or page. Use the arrow keys and Enter.
- **Back to top:** the **↑** button appears after you scroll down.
- **Offline:** `sw.js` and `manifest.webmanifest` let the site work offline and be installed on phones ("Add to Home Screen").
  - The page, `data.js` and the code always load fresh when you're online, so published updates show straight away.
  - Images and libraries come from the cache.
  - If you ever need to force everyone to refresh the cache, change `const V = "cfc-v1"` to `"cfc-v2"` in `sw.js`.

## Admin access (`#admin`, footer link "Admin")
No passwords or password hashes are stored in this site.

**Without Supabase (default):** the Lineup editor and Match admin make **local drafts**, saved in that browser only.
A banner says so. To publish, press **Copy for data.js** and paste into `js/data.js` on GitHub. GitHub's login is the real protection.

**With Supabase:** admins sign in with a Supabase account (username or email + password).
Signed-in admins get **Publish to website** buttons, with a confirm step. The database checks the role on every write:
owners/managers publish the lineup, live match and broadcasts; editors publish the live match and broadcasts.
Every publish is written to `cfc_audit`. Setup: see `SUPABASE-SETUP.md`.
The GitHub/`data.js` route keeps working as a fallback.

## 7-a-side
Matches are 7-a-side (keeper + 6). `FORMATIONS` in `js/data.js` lists 24 shapes (all 23 standard ones plus the club's 2-1-3-1). The Starting 7 page, the lineup editor and the Tactical lab all use them, and each has a formation dropdown. Tactics plans saved in a browser from the old 11-a-side version reset to the new format.

## Cache busting
After editing `js/*.js` or `css/style.css`, change the `?v=…` number on the `<script>` and `<link>` tags in `index.html`. Phones then pick up the new version straight away, instead of after GitHub's cache expires (up to 10 minutes).

## Chelsea Radio (music + sound)
The persistent music player lives bottom-right and keeps playing across pages. The site also has original synthesized sound effects for the interface, cinematic moments and matchday.
- Songs are set in `js/soundtrack.js`.
- The engine is `js/radio.js`.
- Full instructions for adding songs, licensed files and sound effects are in **AUDIO-GUIDE.md**.

## FootyFlow (`#ff`, nav "FootyFlow ▾")
FootyFlow is the Discord automation bot by Rayisfake12/xmisex. Its product section lives in `js/footyflow.js` and `footyflow/` and only loads when someone opens a FootyFlow page. It has:
- overview, features, getting started, docs and tutorial, downloads with a real ZIP and SHA-256, and an interactive demo using the real parser with fictional data
- a config generator, developer resources, Studio (read-only), status, changelog, roadmap, FAQ and support

The **Add bot** button uses the bot's invite link (`INVITE` at the top of `js/footyflow.js`).

**Website sync:** put your Supabase Project URL and **anon** key in `TEAM.footyflow` in `js/data.js`. Synced fixtures, results, transfers and broadcasts then merge in automatically, with a "Powered by FootyFlow" credit. Never put the service_role key in this site.

The bot's own source is in the downloadable ZIP and is kept separately from this website.

## Player profile pages

Every player has their own page with a shareable link, e.g. `#player-ihkira` or `#player-4-zemn`. Clicking a card opens a quick view, and **Full profile** opens the page.

- **Sections:** overview, competitive experience (active leagues, clubs, former leagues, previous clubs), season stats, recent form and records from `RESULTS`, scouting report, attribute radar, achievements and career timeline.
- **Downloads:** **Player card** and **Player passport** PNGs, plus **Copy link** and **☆ Favourite**. Favourites and recently viewed players show on the roster for that visitor.
- **Missing data:** anything not in `data.js` shows "Not recorded" or "Not evaluated", never made-up numbers. See the `PLAYERS` comment in `data.js` for the optional fields: `joined`, `timeline`, `style`, `strengths`, `weaknesses`, `scouting` and `attributes`.
- **Leagues vs clubs:** a `CLUBS` entry with `type: "league"` (RFL, IFA) is shown as a league affiliation, not a club or a transfer.

## Broadcasts and live match centre

- **Match centre (`#live`):** live scoreboard, match events, stats counted from those events, player of the match, match report and the stream card.
- **Watch live (`#watch`):** Discord voice-channel streams, YouTube and other links, grouped into live, upcoming and past.
- **Homepage takeover:** while a match is on, a LIVE banner with the score and a "Watch on Discord" button appears above the hero.
- **GOAL! overlay:** plays when Chelsea's score goes up while someone has the site open.

### Updating a match (admins)

1. Open the hidden manager: `https://<your-site>/#match-admin`.
2. **Broadcasts tab:** add, edit, reorder, enable or disable, or delete streams. Set each one's status to upcoming, live, half-time, ended or offline. Invalid links are flagged and never published.
3. **Live match tab:** turn the match on, then set the opponent, competition, kick-off, home or away, and status. Use the score buttons, add events (goals with assists, cards, subs, commentary), and set the player of the match and the report.
4. **Publish tab:** press **Copy for data.js**, paste over the `BROADCASTS` and `LIVE` blocks in `js/data.js` on GitHub, and commit.

While a match or stream is on, open pages re-check `data.js` every 30 seconds. GitHub Pages can cache the file for a few minutes, so updates aren't instant until the Supabase phase is set up.

Discord voice channels can't be embedded in a website. The site links to them, and viewers need access to that server. YouTube streams can play on the page.

## Official Starting XI (admins only)

The public **Starting XI** page is read-only. It shows the official lineup from `LINEUP` in `js/data.js`. Only people with write access to this GitHub repo can change that file, so only admins can set the XI.

To publish a lineup:

1. Open the hidden editor: `https://<your-site>/#lineup-editor`. It isn't linked anywhere on the site.
2. Build the lineup: drag players onto the pitch, then set the captain and subs.
3. Press **Copy for data.js**.
4. Press **Open data.js on GitHub** and replace the whole `LINEUP: { … },` block with what you copied.
5. Commit. The Starting XI page updates for everyone in about a minute.

Anyone who finds the editor can only make a draft saved in their own browser. It never changes the public page. Only a commit to GitHub can do that.

## Visual effects

- **Intro:** a crest reveal plays once per browser session. Skip it with a click or Esc, Enter or Space.
- **Effects settings:** the ✦ button at the bottom-left switches between **Full**, **Reduced** and **Off**, and is saved per device.
  - The default is Off when the device asks for reduced motion, and Reduced on phones and tablets.
  - Full adds 3D card tilt, cursor lighting, magnetic buttons, parallax and motion blur.
- **Cinematic reveals:** Starting XI has **Reveal lineup**, and Transfers has **Reveal** on each signing. Both can be replayed.
- **Performance:** animations use transform and opacity only. Hero animations pause when off-screen, and scroll reveals play once.

## Adding more formations

Add a formation to `FORMATIONS` in `data.js`. List the lines from the goalkeeper upwards, using these position codes:

- GK
- LB, CB, RB, LWB, RWB
- CDM, CM, CAM, LM, RM
- LW, RW, ST

## Production audit (Dec 2026)

**What was tested**

All 13 pages were tested on desktop, on phone, and with reduced motion turned on. On every page:
- no script errors
- nothing wider than the screen
- no broken images or internal links
- every external link opens safely

Flows tested:
- roster filters, search and views, including that they're remembered
- profiles: opening, closing and stepping between players
- Starting XI: the official view, plus the admin editor's drag and drop, formations, captain, export and "Copy for data.js"
- lineup reveal
- signing reveal
- result details
- the homepage dashboard, where each stat card opens its roster filter
- the effects settings

**Data safety:** a typo in `data.js` (unknown club key, wrong position, duplicate player, missing section) is now skipped with a warning in the browser console instead of breaking the site.

**Performance**
- Removed the full-screen colour-filter animation and the animated blur on the stadium beams.
- Player images total about 240 KB.
- Hero animations pause when off-screen.

**Known limitations**
- The site is static: official changes (lineup, news, fixtures) are published by committing `js/data.js` on GitHub. `#lineup-editor` drafts are local until published, so it can't change anything for other visitors.
- Image downloads work on the GitHub site. The claude.ai copy blocks downloads, so there you right-click or long-press the image instead.
- The 404 redirect only works on GitHub Pages, so it couldn't be tested locally.
