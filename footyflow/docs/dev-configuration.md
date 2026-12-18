# Configuration reference

File: `config/footyflow.config.json` (path can be changed with `FOOTYFLOW_CONFIG`). It is validated on start and by `npm run check`. A config containing token, secret, password or service_role keys is **rejected**.

| Path | Type | Default | Notes |
|---|---|---|---|
| `team.name` | string | required | canonical name used on the website |
| `team.abbreviation` | string | | |
| `team.aliases` | string[] | `[]` | other spellings leagues use |
| `team.colors.primary/secondary` | hex | | used by website integrations |
| `team.logo`, `team.website` | URL | | |
| `team.timezone` | IANA tz | `UTC` | for times written without a zone |
| `leagues[].id` | slug | required | unique |
| `leagues[].name`, `abbreviation` | string | required / – | |
| `leagues[].role` | `primary`\|`secondary` | `primary` | |
| `leagues[].guildId` | snowflake | required | |
| `leagues[].channels.<kind>` | snowflake[] | | kinds: announcements, signings, releases, transfers, registrations, fixtures, reschedules, results, standings, brackets, suspensions, rules, broadcasts, stats, awards, highlights |
| `leagues[].trustedRoleIds` / `trustedUserIds` | snowflake[] | `[]` | posts from anyone else are ignored |
| `leagues[].trustFollowedChannels` | bool | `false` | trust crossposts from a followed Announcement channel |
| `leagues[].customFormats[]` | `{name,type,pattern,flags}` | `[]` | regex with named groups |
| `clubs` | `{ "Club Name": ["ABBR", …] }` | `{}` | |
| `affiliation.rosterLeagues` | league id[] | all `primary` leagues | only these can change the roster |
| `publishing.mode` | `auto`\|`smart`\|`manual` | required | |
| `publishing.autoTypes` | type[] | `[]` | smart mode auto-publish list |
| `publishing.alwaysApprove` | type[] | signing, release, transfer, suspension | |
| `publishing.minConfidence` | 0–1 | `0.75` | |
| `management.guildId` | snowflake | | admin commands only work here |
| `management.approvalChannelId` | snowflake | required unless `auto` | |
| `management.logChannelId` | snowflake | | publish log |
| `management.adminRoleIds` | snowflake[] | required | |
| `catchUp.enabled` / `maxMessagesPerChannel` / `maxAgeHours` | | `true` / `25` / `24` | after restarts |

Environment variables: see `.env.example`.
