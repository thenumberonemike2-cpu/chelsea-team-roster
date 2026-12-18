# Chapter 5 — Configuration

FootyFlow is configured in two places:
- `.env` holds **secrets**: tokens and keys. It is never committed or shared.
- `config/footyflow.config.json` holds **everything else**: team, leagues, channels and rules. It's safe to back up.

## 1. Secrets (.env)
```bash
cp .env.example .env      # Windows: copy .env.example .env
```
Open `.env` and fill in `DISCORD_TOKEN`, `DISCORD_CLIENT_ID`, `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`.

## 2. Team config
Use the **Configuration Generator** on the website, or copy the example:
```bash
cp config/footyflow.config.example.json config/footyflow.config.json
```

### Getting Discord IDs
Discord → **Settings → Advanced → Developer Mode** on. Then right-click a server, channel, role or user → **Copy ID**.

### Key settings
| Setting | Meaning |
|---|---|
| `team.name`, `abbreviation`, `aliases` | every way leagues write your team's name |
| `team.timezone` | used when an announcement gives a time without a zone, e.g. `America/New_York` |
| `leagues[].guildId` | the league's server ID |
| `leagues[].channels` | channel IDs by type: `signings`, `releases`, `transfers`, `fixtures`, `results`, `standings`, `broadcasts`, `suspensions`, `announcements`… |
| `leagues[].trustedRoleIds` | league staff roles whose posts count as official |
| `leagues[].role` | `primary` or `secondary` |
| `clubs` | other clubs and their abbreviations, so "RSA" → "Riverside Athletic" |
| `affiliation.rosterLeagues` | **only these leagues can add or remove players from your roster** |
| `publishing.mode` | `auto`, `smart` (recommended) or `manual` |
| `publishing.autoTypes` | in smart mode, which types may publish without approval |
| `publishing.alwaysApprove` | types that always need approval (default: signings, releases, transfers, suspensions) |
| `management.approvalChannelId` | where approval cards are posted |
| `management.adminRoleIds` | who can approve, undo and change settings |

### Multi-league players
Players can be in several leagues at once. Say a player is on your roster through league **A** and also plays for another club in league **B**. A transfer in league B only updates their **affiliation history**; it never removes them from your roster. Only a release or transfer *from your team* in a league listed in `rosterLeagues` changes the roster, and that always needs approval by default.

### Custom announcement formats
If a league writes announcements in its own style, add a regex with named groups:
```json
"customFormats": [
  { "name": "dpl-signing", "type": "signing", "pattern": "^NEW SIGNING \\| (?<player>\\w+) \\| (?<team>.+)$" }
]
```
Try it without Discord:
```bash
npm run parse -- signings "NEW SIGNING | PlayerOne | Northbridge FC"
```

## 3. Validate
```bash
npm run check
```
