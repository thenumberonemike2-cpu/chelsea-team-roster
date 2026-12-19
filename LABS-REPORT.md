# Chelsea Labs: final report

Developed by Rayisfake12/xmisex. Package: `labs/downloads/chelsea-labs-v0.1.0.zip`, also on the website at `#labs`. Every requested item and its status is listed in `LABS-CHECKLIST.md`.

## What was built

- **One modular bot (`chelsea-labs/`).** Four apps, each with its own slash command, dashboard, logo, colours, banner, settings and on/off switch:
  - MatchFlow `/matchflow`
  - SquadReady `/squadready`
  - CommsIQ `/commsiq`
  - PitchCast `/pitchcast`
- **Shared core used by all four apps:**
  - config + validation;
  - storage (Supabase, or a local file);
  - permissions, the router and error handling;
  - dashboard template, graphics (sharp), persistent scheduler;
  - squad data (read from the website's `js/data.js`);
  - website sync and the FootyFlow import.
- **Database.** Migration `006_labs.sql` adds 21 tables, row-level security, two new permissions, a Discord↔roster link view that only the bot can read, and a function that returns a player's own report.
- **Blender assets.** Logos and banners for Chelsea Labs, FootyFlow, MatchFlow, SquadReady, CommsIQ and PitchCast. They are in the `CFC_Labs` scene of `chelsea-assets.blend`; the helper script is the `labslib` text block.
- **Website.** A Chelsea Labs hub page, four product pages and an install guide:
  - each product page has an interactive Discord dashboard demo, docs, FAQ and troubleshooting;
  - development status is read live from the checklist;
  - the download button only shows when the ZIP actually exists;
  - each product has its own background atmosphere, and all effects respect the effects setting and reduced-motion.
- **Control Centre → Chelsea Labs:**
  - real bot heartbeat;
  - app switches, channels, roles and reminder times;
  - matches, with confirmed-score correction;
  - private evaluations, the error log and activity;
  - settings import and export.

## Test results

| Suite | Result |
|---|---|
| Bot tests (`npm test`): MatchFlow, SquadReady, CommsIQ and PitchCast clicked through with fake Discord interactions; every payload validated with discord.js builders; asserts that no hidden errors are logged | **12 / 12 pass** |
| Labs SQL security (`labs-check.mjs`) | **38 / 38 pass** |
| Account SQL (130) + older RLS (106) | **all pass** |
| Website: Labs pages (`tlabs.py`), desktop + phone | **all pass** |
| Website: Control Centre including the Labs section (`tcontrol.py`), desktop + phone | **all pass** |
| Website: full crawl | **no errors** |

**Limits of this testing:**
- The bot has not been run against the real Discord API or your real Supabase project. That needs your bot token and keys.
- Discord rendering was simulated, not checked in a live Discord client.

## Known limitations

- **Matchmaking directory between teams:** not built. It needs a shared service run by someone across teams. Friendly requests work inside your server, and the other manager needs to be in it.
- **Charts and custom dashboard branding:** not built. Product branding is fixed to the Blender assets.
- **Graphics:** the goal, sub, half-time, kick-off, Player of the Match and watch-live cards are built. Only the full-time and recognition cards are covered by tests.
- **Not covered by automated tests yet:** Find Opponent/requests, attendance, squad depth, development tracker, notes, objectives, highlights and report editing. The code paths exist, but no test exercises them.
- **Availability is stored per system:** website availability (`cfc_avail`) and Discord availability (`labs_avail`) are kept separately.
- **Reminders while offline:** a reminder that was due more than 10 minutes before the bot came back online is skipped, so players aren't spammed after downtime.

## What you need to do (external setup)

1. **Create the Discord application and bot.** Paste the token into `.env` yourself. Never send it to anyone, including me.
2. **Invite the bot** with: View Channels, Send Messages, Embed Links, Attach Files, Read Message History.
3. **Fill in the config.** Copy `config/labs.config.example.json` to `labs.config.json`, then add your server, role and channel IDs.
4. **Optional: connect the website.** Run `006_labs.sql` after 001–005 in Supabase. Then put `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` in the bot's `.env` only.
5. **Start it:** `npm install`, `npm run check`, `npm run register`, `npm start`.
6. **Optional: keep it online 24/7.** An always-on PC is free; a small host costs a few dollars a month.
