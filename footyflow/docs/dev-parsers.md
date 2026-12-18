# Announcement parsers

Parsing is **structured pattern matching**: predictable, testable and immune to "instructions" inside messages. AI interpretation is not included in v0.1. If you add it later, keep it opt-in, send only the announcement text, and always route its output to approval.

## Order
1. League `customFormats` (regex with named groups)
2. Standings tables (`1. Team 24 pts` lines, at least 2 rows)
3. Broadcasts (live/stream wording + a voice/invite/YouTube/Twitch link)
4. Built-in formats: signing, release, transfer (needs transfer wording), suspension, result, fixture

The channel type (`signings`, `results`…) is a **hint**: the matching format is tried first and confidence goes up. A message that reads like something else in that channel is flagged.

## Supported built-in formats
| Type | Examples |
|---|---|
| signing | `PlayerOne has signed for Northbridge FC` · `Welcome PlayerOne to NBF!` |
| release | `PlayerOne has been released from Riverside Athletic` · `PlayerOne leaves Harbor City` |
| transfer | `Transfer: PlayerOne Riverside → Harbor City` · `OFFICIAL PlayerOne: HC -> NBF` |
| suspension | `PlayerOne has been suspended for 2 matches` |
| result | `FT: Northbridge FC 3-1 Harbor City` + `⚽ A, B` / `🅰️ C` lines |
| fixture | `Northbridge FC vs Harbor City — <t:1799000000:F>` · `… Jan 10 8pm EST` |
| standings | `1. Northbridge FC 24 pts` lines |
| broadcast | `LIVE NOW … https://discord.com/channels/…` |

## Filters
- Ignored outright: rumour, joke or question wording (`rumour`, `could`, `might`, `lol`, `jk`, ending in `?`…), code blocks and spoilers.
- Flagged for approval: unknown team names, missing fields, missing kickoff times (never guessed) and unusual scores.

## Writing a custom format
```json
{ "name": "my-league-result", "type": "result",
  "pattern": "^RESULT (?<home>.+?) (?<homeScore>\\d+)-(?<awayScore>\\d+) (?<away>.+)$" }
```
Named groups become fields. Test them with `npm run parse -- results "RESULT A 2-1 B"` and add a test.
