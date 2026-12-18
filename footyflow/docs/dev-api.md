# API reference

FootyFlow v0.1 has **no hosted HTTP API**. Integrations use:

| Interface | What | Auth |
|---|---|---|
| Supabase REST/Realtime on `ff_*` public tables | read synced data | anon key (read-only by RLS) |
| `GET /health` on your bot host | live status JSON | none (no secrets in output) |
| Node modules | `parseAnnouncement`, `createPipeline`, `memoryStore` for your own tooling | — |

`/health` response (real values only):
```json
{ "ok": true, "version": "0.1.0", "discord": true, "pingMs": 42, "database": true,
  "started": "…", "received": 120, "ignored": 97, "proposals": 23, "published": 21, "errors": 0,
  "lastSync": "…", "uptimeSec": 86400 }
```

A hosted API is part of the **planned** FootyFlow Cloud (not available).
