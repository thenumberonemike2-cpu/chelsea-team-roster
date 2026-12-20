# Security audit notes (phase 2, 19 Dec 22:30 ET)
- Ran all migrations 001–007 on Postgres (PGlite) WITHOUT default grants, like a new Supabase project. Listed RLS/policies/grants for all 66 public tables + 6 views (test/sql/audit-grants.mjs).
- Every table has RLS on (labs_* also FORCE RLS). No table writable by anon. Views expose only filtered columns (cfc_profiles_public, cfc_my_applications, ff_public_status, cfc_prediction_leaderboard). labs_discord_links: no client access.
- Two "policy without grant" hits are column-level grants (ff_players, cfc_applications) — intended, not bugs.
- Existing suites re-run: rls-check 106/106, accounts-check 130/130, labs-check 38/38 pass (role escalation, self-promotion, private evaluations, owner-only actions).
- Secrets: no tokens/keys in any of the three source trees; .env + private config git-ignored in both bots; website only holds the anon key (role=anon verified by decoding).
- Storage cfc-media: public read, 5 MB, image/audio MIME allow-list, write = manage_media permission, avatars only under avatars/<own uid>/.
- Gap found: Chelsea Labs README bot-permission list omits Connect + Speak (needed for CommsIQ voice) — fix in docs.
- Note: avatar uploads may be audio MIME types (bucket-wide list). Low risk; tighten in 008.
