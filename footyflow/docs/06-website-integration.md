# Chapter 6 — Website integration

Your website reads FootyFlow's **public** tables using the Supabase **anon** key. Visitors can never write anything.

> `ff_players` must be read with an explicit column list (as below). `select=*` is refused on purpose, so player Discord IDs stay private.

## Option A — plain JavaScript (works on GitHub Pages)
```html
<script>
const SB_URL = "https://YOUR-PROJECT.supabase.co";
const SB_ANON = "YOUR-ANON-PUBLIC-KEY"; // public by design; RLS only allows reading public tables
async function ff(table, query = "select=*") {
  const r = await fetch(`${SB_URL}/rest/v1/${table}?${query}`, { headers: { apikey: SB_ANON, Authorization: `Bearer ${SB_ANON}` } });
  if (!r.ok) throw new Error(`${table}: ${r.status}`);
  return r.json();
}
// examples
ff("ff_players", "select=key,username,display_name,roblox_id,on_roster,joined_at,left_at&on_roster=eq.true&order=username").then(console.log);
ff("ff_fixtures", "select=*&kickoff=gte." + new Date().toISOString() + "&order=kickoff");
ff("ff_results", "select=*&order=played_at.desc&limit=10");
ff("ff_broadcasts", "select=*&order=kickoff.desc&limit=5");  // only enabled ones are visible
ff("ff_public_status");                                       // for a status page
</script>
```

## Option B — supabase-js with real-time updates
```html
<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>
<script>
const sb = supabase.createClient(SB_URL, SB_ANON);
sb.channel("ff").on("postgres_changes", { event: "*", schema: "public", table: "ff_results" }, payload => {
  console.log("new result", payload.new); // re-render your results list here
}).subscribe();
</script>
```

## Displaying things safely
- Treat every value as text (use `textContent`, not `innerHTML`). Announcements come from Discord.
- Before showing a link, check it: voice links must start with `https://discord.com/channels/`, and YouTube links must be `youtube.com`/`youtu.be`. The database also enforces this.
- Show "Watch on Discord" (voice channel link) and "Join Server" (invite) as normal links. Don't try to embed Discord streams.

## Credit
If you like FootyFlow, add a small "Powered by FootyFlow" credit next to synced sections. It's optional, but it helps other teams find it.
