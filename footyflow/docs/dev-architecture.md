# Architecture

```
Discord gateway events (messageCreate / messageUpdate / messageDelete)
   │  only configured channels, never our own messages or management channels
   ▼
Persistent queue (ff_queue) ── retries with exponential backoff → ff_errors after 5 failures
   ▼
Pipeline (src/pipeline.js)
   trusted author? → parse (src/parsers) → fingerprint/dedupe (ff_seen) → decide (src/validate.js + affiliation.js)
   ▼                                   ▼                         ▼
 auto: applyProposal          smart: approval card       manual: /pending
   ▼
Sync (src/sync.js): idempotent upserts keyed by `key` + before-snapshots in ff_history (undo)
   ▼
Supabase public tables ──(anon key, RLS read-only)──► team website
```

- **Event-driven:** no channel polling. Catch-up after downtime reads at most N recent messages per channel within a time window.
- **Loop-safe:** FootyFlow ignores its own messages and the management channels, and the website never writes back.
- **Testable:** the pipeline has no Discord dependency; `test/` runs it against the in-memory store.

## Folder structure
| Path | Role |
|---|---|
| `src/index.js` | Discord client, events, notifications, heartbeat, graceful shutdown |
| `src/pipeline.js` | trust → parse → dedupe → decide → publish/reject |
| `src/parsers/` | `extract.js` (links, dates, teams), `patterns.js` (formats), `index.js` (classification) |
| `src/affiliation.js` | roster vs affiliation rules |
| `src/validate.js` | fingerprints + routing decision |
| `src/sync.js` | website table writes, undo |
| `src/queue.js` | persistent retry queue |
| `src/store/` | `supabase.js` (production), `memory.js` (tests / dry-run) |
| `src/commands/` | slash command definitions + handlers |
| `src/embeds.js` | branded embeds and buttons |
| `src/health.js` | `/health` endpoint |
