# FootyFlow Cloud — future architecture (NOT AVAILABLE)

> FootyFlow Cloud does not exist yet. This page describes the plan. Today FootyFlow is **self-hosted only**.

- **One shared bot** invited by each team, with per-organization config in the database (`org_id` on every table).
- **Isolation:** Postgres RLS on `org_id` using Supabase Auth JWT claims; team admins sign in with Discord OAuth and can only see their own org. No shared service key in any browser.
- **Dashboard:** server-side endpoints (Supabase Edge Functions) for configuration writes, with each action authorized against Discord guild membership and roles.
- **Secrets:** no per-team tokens needed (one bot); website keys stay per-org anon keys.
- **Limits:** per-org rate limits and queue partitions so one busy league can't delay another.
- **Rollout:** private beta → security review → public launch. Nothing will be described as live before it's deployed and tested.
