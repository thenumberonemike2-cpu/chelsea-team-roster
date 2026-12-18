# Still needs setting up outside the code

| What | Who | Where | Without it |
| --- | --- | --- | --- |
| Supabase project + run `001` and `002` SQL | You | supabase.com (see SUPABASE-SETUP.md) | Site works from `data.js`; admin tools are local drafts |
| Admin accounts + `ff_admins` roles | You | Supabase → Authentication + SQL Editor | Nobody can publish from the site |
| Project URL + anon key in `js/data.js` | You | GitHub | No sign-in, no live FootyFlow data |
| Bot token in `.env` | You (type it yourself, never send it) | Bot PC `C:\Users\thenu\FootyFlow` | Bot can't start |
| Service-role key in the bot `.env` | You | Bot PC only | Bot saves to a local file instead of Supabase |
| Discord IDs: server, approvals channel, admin role, league channels, staff roles | You | `footyflow.config.json` | Bot can't watch leagues or post approval cards |
| Bot hosting (PC must stay awake, or a free host) | You | See bot docs `deploy/` | Bot is offline while the PC sleeps |
| "Public Bot" toggle | You | Discord Developer Portal → Bot | Other teams can't add it |
| Licensed audio files (optional) | You / the artists | `assets/audio/` | RF24 plays via YouTube embeds only |
