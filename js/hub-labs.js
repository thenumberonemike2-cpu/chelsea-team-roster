/* Chelsea Labs — Technology built for competitive football. Product hub + landing pages for FootyFlow, MatchFlow,
   SquadReady, CommsIQ and PitchCast. Developed by Rayisfake12/xmisex.
   Honest by design: development status is read from LABS-CHECKLIST.md, downloads only appear when the file exists. */
(() => {
const C = window.CFC, { html, useState, useEffect, useRef } = C;
const PAGES = window.CFC_PAGES;
const VER = "0.2.0", ZIP = `labs/downloads/chelsea-labs-v${VER}.zip`;
const P = {
  matchflow: { name: "MatchFlow", tag: "Organize. Compete. Dominate.", cmd: "/matchflow", sec: "2.", c1: "#034694", c2: "#d6b25e", atmo: "stadium",
    blurb: "Friendlies, confirmed league fixtures and training in one schedule — with a match wizard, branded announcements, availability buttons and automatic reminders.",
    feats: [["🤝", "Friendly wizard", "Opponent, badge, server, manager, date, kick-off, timezone, format (5v5–7v7), duration, region, game, private server and broadcast link — with a preview before anything is posted."],
      ["🏆", "League fixtures", "Record fixtures the league has confirmed, or let FootyFlow import them. MatchFlow never registers players or edits league data."],
      ["🖼️", "Match graphics", "Crest vs crest cards on a stadium background, generated from the real match details."], ["⏰", "Reminders", "24h, 3h, 1h, 30m, 15m and 5m before kick-off — customisable, saved in the database so they survive restarts."],
      ["📅", "Schedule", "Filter, edit, reschedule, postpone, cancel. Discord timestamps show every player their own local time."], ["🔍", "Find opponent", "Saved opponents and friendly requests the other manager answers with Accept / Decline / Propose another time."],
      ["📊", "History", "Scores, scorers, assists and MVPs, with friendly stats kept separate from league stats."]],
    demo: [{ t: "MatchFlow dashboard", d: "**Next up:** 🤝 Chelsea vs Murcia — Sat 20:00 (in 2 days)\nUpcoming 3 · Training 1", b: [["🤝", "Friendly Match", 1], ["🏆", "League Match"], ["📅", "Scheduled Matches", 2], ["🔍", "Find Opponent"], ["👥", "Player Availability"], ["📋", "Starting 7"], ["⚽", "Training"], ["📡", "Live Broadcasts"], ["📊", "Match History", 3], ["⚙️", "Settings"]] },
      { t: "🤝 New friendly: Chelsea vs Murcia", d: "✅ Date & time — Sat 20 Dec 20:00\n✅ Format & duration — 7v7 · 20 min\n✅ Game & region — RF24 · Europe\n▫️ Private server link (optional)", b: [["👁️", "Preview", 4], ["🗓️", "Change date & time"], ["🔗", "Links & notes"], ["🗑️", "Discard", 0]] },
      { t: "📅 Scheduled matches", d: "🤝 **Chelsea vs Murcia** — Sat 20:00 · 🗓️ Scheduled\n🏆 **Chelsea vs Real FC** — Tue 19:30 · 🗓️ Scheduled\n⚽ **Team training** — Wed 18:00", b: [["🏠", "Home", 0]] },
      { t: "📊 Match history — friendlies", d: "🟢 **Chelsea 3–1 Lions**\n🟡 **Chelsea 2–2 Storm**\nRecord (W-D-L) 1-1-0", b: [["🏠", "Home", 0]] },
      { t: "Preview — this is what the channel will see", img: "assets/labs/matchflow-banner.webp", d: "Friendly match · kick-off Sat 20:00\nLet management know if you can play 👇", b: [["✅", "Available"], ["❌", "Unavailable"], ["🤔", "Maybe"], ["🏆", "Primary-team conflict"], ["📣", "Publish", 0]] }] },
  squadready: { name: "SquadReady", tag: "Every player. Every position. Match ready.", cmd: "/squadready", sec: "3.", c1: "#1e88ff", c2: "#10b981", atmo: "pitch",
    blurb: "Availability that updates itself, squad readiness by position, primary-team conflicts, the Starting 7 builder with all 23 formations, emergency lineups and match check-in.",
    feats: [["✅", "One-tap availability", "Available, Unavailable, Maybe or Primary-team conflict — the announcement updates as players answer, and they can change their minds until kick-off."],
      ["📊", "Readiness", "Available keepers, defenders, midfielders and attackers, pending answers and shortages, with backups who can cover from their secondary positions."],
      ["🏆", "RFL conflicts", "Players add their primary-team matches; management sees clashes and alternatives. Primary-team commitments never count against anyone."],
      ["📋", "Starting 7 builder", "Every formation from the website, availability marks on every player, captain and subs, a graphic with real avatars, and publish straight to the website."],
      ["🚨", "Emergency lineup", "Suggests the formations that fit the available players by real positions only — no invented ratings — and always needs your approval."],
      ["🕒", "Check-in", "Ready / Joining now / Running late / Unable — posted automatically before kick-off, with an alert if the squad is incomplete."], ["📅", "Private attendance", "Separates excused absences and primary-team conflicts from unexplained ones."]],
    demo: [{ t: "SquadReady dashboard", d: "**Next:** Chelsea vs Murcia — Sat 20:00\n🟠 Not ready yet — 6 available · 3 no answer · short at GK", b: [["✅", "Player Availability", 1], ["📋", "Starting 7", 2], ["📊", "Squad Depth"], ["⚠️", "League Conflicts", 3], ["🚨", "Emergency Lineup"], ["🕒", "Match Check-In"]] },
      { t: "✅ Availability · Chelsea vs Murcia", d: "✅ Available (6) · ❌ Unavailable (1) · 🤔 Maybe (1) · 🏆 Primary-team conflict (2)\nGK ⬛ 0/1 · DEF 🟩🟩 2/2 · MID 🟩🟩 2/2 · ATT 🟩🟩 2/2\n⚠️ GK: no available backup with this secondary position", b: [["🔔", "Remind no-answers"], ["🚨", "Emergency lineup"], ["🏠", "Home", 0]] },
      { t: "📋 Starting 7 · 2-3-1", d: "▶️ **GK** — _empty_\n▫️ **CB** — ✅ Player A\n▫️ **CB** — ✅ Player B\n▫️ **LM** — 🤔 Player C", b: [["🎽", "Subs & captain"], ["🚨", "Suggest from availability"], ["👁️", "Preview graphic"], ["📣", "Publish"], ["🏠", "Home", 0]] },
      { t: "⚠️ Primary-team conflicts", d: "⚠️ **Chelsea vs Murcia**\n• Player D (MID) — RFL · Team X 19:45\n  ↳ could cover: Player E, Player F\n\nWarnings only — they never count against a player.", b: [["🏠", "Home", 0]] }] },
  commsiq: { name: "CommsIQ", tag: "Communication creates champions.", cmd: "/commsiq", sec: "4.", c1: "#7c3aed", c2: "#c0c4cc", atmo: "waves",
    blurb: "Structured, private evaluations of communication and tactical discipline, development tracking, tactical instructions players acknowledge, and public recognition for the good stuff.",
    feats: [["🎙️", "Evaluation wizard", "Rate 11 configurable categories one at a time — or mark Not observed, which never counts against a player."], ["👤", "Private reports", "Averages, strengths, areas to improve, progress, objectives and recognition. Only management and that player can see it."],
      ["📈", "Development", "Progress over time and improvement objectives the player can see."], ["📣", "Tactical instructions", "Players answer Understood / Need clarification / Request assistance; management sees who hasn't answered."],
      ["🏅", "Recognition", "Communication, discipline, teamwork, leadership, improvement and reliability — approved, then posted with a graphic. Criticism stays private."],
      ["🔒", "Privacy", "Voice is opt-in: only players who agree are recorded, they can withdraw any time, audio is never saved and voice scores stay private to the player and management."]],
    demo: [{ t: "CommsIQ dashboard", d: "**Official Chelsea comms rule**\n> Players who consistently listen to comms, follow management instructions and demonstrate tactical discipline will have a higher chance of getting signed into leagues we enter and receiving more play time (PT) in future matches.", b: [["🎙️", "Evaluations", 1], ["👤", "Player Reports", 2], ["📣", "Tactical Instructions", 3], ["🏅", "Recognition"]] },
      { t: "🎙️ Player A · 1/11", d: "**Listening to comms**\nChelsea vs Lions · Sat 13 Dec\n\nRate what you observed. Choose Not observed if you didn't see enough.", b: [["1", "1"], ["2", "2"], ["3", "3"], ["4", "4"], ["5", "5"], ["➖", "Not observed"], ["🏠", "Home", 0]] },
      { t: "👤 Player A · MID — private report", d: "3 evaluations · Recent progress: 📈 improving\n**Listening to comms** ★★★★☆ 4.0/5 · 3×\n**Positional discipline** not rated yet\n**Objectives** 🎯 Call the press earlier", b: [["🏠", "Home", 0]] },
      { t: "📣 Press high — answers (private)", d: "✅ Understood (5)\n❓ Need clarification (1)\n🆘 Request assistance (0)\n⏳ No answer (2)", b: [["🏠", "Home", 0]] }] },
  pitchcast: { name: "PitchCast", tag: "Every match. Every moment. Live.", cmd: "/pitchcast", sec: "5.", c1: "#dc2626", c2: "#034694", atmo: "studio",
    blurb: "Score, timer and events from Discord buttons, straight to the website's Live Match Centre and OBS overlays — plus broadcast links, graphics and full-time reports.",
    feats: [["📊", "Scoreboard", "Kick off, pause, resume and correct the timer; goals with scorer and assist in two taps; undo; half-time and full-time with confirmation."],
      ["⚽", "Events", "Assists, saves, subs, cards, penalties, big moments, commentary and Player of the Match, in an editable timeline."], ["📡", "Broadcast manager", "External Discord servers, voice channels, invites and YouTube — Watch on Discord / Join server / YouTube buttons. Never embeds screen sharing."],
      ["🖥️", "OBS overlays", "Browser-source URLs for the scoreboard bar, score box, minimal and full-screen cards — updated live, with goal and substitution pop-ups."],
      ["🎬", "Graphics + reports", "Kick-off, goal, substitution, half-time, full-time and Player of the Match cards, and a full-time report built only from recorded events."]],
    demo: [{ t: "🔴 Chelsea 1 – 0 Murcia", d: "**LIVE** · ⏱️ 12:41 (running) / 20:00\n`4'` ⚽ Player A (Player B)\n`9'` 🟨 (Murcia)", b: [["⏸️", "Pause timer"], ["⚽", "Our goal", 1], ["⚽", "Opponent goal"], ["↩️", "Undo last goal"], ["➕", "Add event"], ["🏁", "Full-time", 2]] },
      { t: "⚽ Who scored?", d: "Pick the scorer, then the assist. The website and overlays update instantly.", b: [["📋", "Player A"], ["📋", "Player B"], ["📋", "Player C"], ["◀️", "Cancel", 0]] },
      { t: "🏁 Full-time: Chelsea 1 – 0 Murcia?", d: "This confirms the result, stops the timer, updates the website results and posts the full-time graphic.", b: [["🏁", "Confirm full-time"], ["◀️", "Not yet", 0]] }] },
  footyflow: { name: "FootyFlow", tag: "Football automation, simplified.", sec: null, c1: "#059669", c2: "#6ee7b7", atmo: "data", ff: true,
    blurb: "Watches authorised league announcement channels and syncs confirmed fixtures, results, signings and standings to the website — with an approval queue and undo.", feats: [], demo: [] }
};
const ORDER = ["footyflow", "matchflow", "squadready", "commsiq", "pitchcast"];

/* development status straight from LABS-CHECKLIST.md (no typed-in percentages) */
let STATUS = null;
const useStatus = () => { const [s, setS] = useState(STATUS); useEffect(() => { if (STATUS) return; fetch("LABS-CHECKLIST.md", { cache: "no-cache" }).then(r => r.ok ? r.text() : "").then(t => {
  const out = {}; let cur = null; for (const l of t.split("\n")) { const h = /^## (\d+)\. ?(.*)/.exec(l); if (h) { cur = h[1] + "."; out[cur] = { total: 0, done: 0, built: 0 }; continue; }
    const r = /^\| (.+?) \| (.+?) \|/.exec(l); if (cur && r && r[1] !== "Item" && !/^-+$/.test(r[1].trim())) { out[cur].total++; if (/Completed|Tested/.test(r[2])) out[cur].done++; if (/Completed|Tested|Implemented/.test(r[2])) out[cur].built++; } }
  STATUS = out; setS(out); }).catch(() => setS({})); }, []); return s; };
const useHasFile = url => { const [ok, setOk] = useState(null); useEffect(() => { fetch(url, { method: "HEAD", cache: "no-cache" }).then(r => setOk(r.ok && (r.headers.get("content-type") || "").indexOf("text/html") < 0)).catch(() => setOk(false)); }, [url]); return ok; };

/* small effect helpers (all honour the site's effects setting) */
const fx = () => document.documentElement.dataset.fx !== "off" && !matchMedia("(prefers-reduced-motion: reduce)").matches;
function Tilt({ children, cls = "", style }) {
  const r = useRef(); const move = e => { if (!fx()) return; const b = r.current.getBoundingClientRect(), x = (e.clientX - b.left) / b.width - .5, y = (e.clientY - b.top) / b.height - .5;
    r.current.style.setProperty("--rx", (-y * 10).toFixed(2) + "deg"); r.current.style.setProperty("--ry", (x * 12).toFixed(2) + "deg"); r.current.style.setProperty("--gx", (x + .5) * 100 + "%"); r.current.style.setProperty("--gy", (y + .5) * 100 + "%"); };
  return html`<div ref=${r} class=${"ltilt " + cls} style=${style} onPointerMove=${move} onPointerLeave=${() => { r.current.style.setProperty("--rx", "0deg"); r.current.style.setProperty("--ry", "0deg"); }}>${children}<i class="lholo" aria-hidden="true"></i></div>`;
}
function Count({ n }) { const [v, setV] = useState(0), r = useRef(); useEffect(() => { if (!fx()) return setV(n); const io = new IntersectionObserver(([e]) => { if (!e.isIntersecting) return; io.disconnect(); const t0 = performance.now(); const f = t => { const k = Math.min(1, (t - t0) / 900); setV(Math.round(n * (1 - Math.pow(1 - k, 3)))); if (k < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); }); io.observe(r.current); return () => io.disconnect(); }, [n]); return html`<b ref=${r}>${v}</b>`; }
const Atmo = ({ k }) => html`<div class=${"latmo a-" + k} aria-hidden="true"><i class="lfog"></i><i class="lbeam b1"></i><i class="lbeam b2"></i><span class="lpart">${Array.from({ length: 14 }, (_, i) => html`<i key=${i} style=${{ "--x": (i * 37) % 100 + "%", "--d": (i % 7) * .9 + "s" }}></i>`)}</span></div>`;
const md = s => s.split("\n").map((l, i) => html`<span key=${i} class=${l.startsWith(">") ? "dq" : ""}>${l.replace(/^> ?/, "").split(/(\*\*[^*]+\*\*|`[^`]+`|_[^_]+_)/).map((p, j) => p.startsWith("**") ? html`<b key=${j}>${p.slice(2, -2)}</b>` : p.startsWith("`") ? html`<code key=${j}>${p.slice(1, -1)}</code>` : p.startsWith("_") && p.length > 2 ? html`<em key=${j}>${p.slice(1, -1)}</em>` : p)}<br/></span>`);

/* interactive Discord dashboard demo — a scripted mock, clearly labelled, no bot involved */
function DiscordDemo({ k }) {
  const p = P[k], [s, setS] = useState(0), [flash, setFlash] = useState(""), sc = p.demo[s];
  const press = (b) => { if (b[2] !== undefined) { setS(b[2]); C.sfx && C.sfx("click"); } else { setFlash(`In the real bot this opens “${b[1]}”.`); setTimeout(() => setFlash(""), 1800); } };
  return html`<div class="dcd" style=${{ "--c1": p.c1, "--c2": p.c2 }}><div class="dctop"><span class="dcdot"></span><b>#management</b><small>Demo — click the buttons</small></div>
    <div class="dcmsg"><img class="dcav" src=${"assets/labs/" + k + "-logo.webp"} alt=""/><div class="dcbody"><div class="dcname">${p.name} <span class="dcbot">APP</span><small>Only you can see this</small></div>
      <div class="dcembed" key=${s}><div class="dcauth"><img src=${"assets/labs/" + k + "-logo.webp"} alt=""/>${p.name} — ${p.tag}</div><div class="dctitle">${sc.t}</div><div class="dcdesc">${md(sc.d)}</div>
        ${(sc.img || s === 0) && html`<img class="dcimg" src=${sc.img || "assets/labs/" + k + "-banner.webp"} alt="" loading="lazy"/>`}<div class="dcfoot">Chelsea Labs · Developed by Rayisfake12/xmisex</div></div>
      <div class="dcbtns">${sc.b.map((b, i) => html`<button key=${i} class=${"dcb" + (b[2] !== undefined ? " go" : "")} onClick=${() => press(b)}>${b[0]} ${b[1]}</button>`)}</div>${flash && html`<div class="dcflash">${flash}</div>`}</div></div></div>`;
}
function Terminal() {
  const L = [["$ ", "npm install"], ["", "added 45 packages"], ["$ ", "npm run check"], ["", "✅ DISCORD_TOKEN is set (value not shown)"], ["", "✅ website data found: 16 players, 23 formations"], ["", "All good. Next: npm run register, then npm start."],
    ["$ ", "npm run register"], ["", "Registered /matchflow /squadready /commsiq /pitchcast in your server."], ["$ ", "npm start"], ["", "[info] core: Signed in as Chelsea Labs#0001 · store: supabase · modules: matchflow, squadready, commsiq, pitchcast"]];
  const [n, setN] = useState(fx() ? 0 : L.length), r = useRef();
  useEffect(() => { if (n >= L.length) return; const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); let i = 0; const t = setInterval(() => { i++; setN(i); if (i >= L.length) clearInterval(t); }, 420); } }); io.observe(r.current); return () => io.disconnect(); }, []);
  return html`<div class="lterm" ref=${r} role="img" aria-label="Example terminal: installing and starting Chelsea Labs"><div class="ltbar"><i></i><i></i><i></i><small>chelsea-labs — example output</small></div>
    <pre>${L.slice(0, n).map(([pr, t], i) => html`<span key=${i} class=${pr ? "cmd" : "out"}>${pr}${t}\n</span>`)}<span class="caret">▍</span></pre></div>`;
}
const Download = () => { const ok = useHasFile(ZIP); return ok ? html`<a class="btn mag lglow" href=${ZIP} download>⬇ Download Chelsea Labs v${VER} (all four apps)</a>` : html`<span class="btn o" aria-disabled="true" title="The package isn't published yet">${ok === null ? "Checking download…" : "Download not published yet"}</span>`; };

const CHANGES = [["v0.3.0", "20 Dec 2026", ["CommsIQ voice is opt-in: explicit consent, instant withdrawal, delete-my-data", "Voice reports private to management by default; scores are reviewable suggestions", "Quoted lines auto-deleted after a retention period (default 30 days)", "Players see their own voice scores and consent status"]], ["v0.2.0", "19 Dec 2026", ["CommsIQ: /vc add and /vc end rate everyone in a voice channel and post results publicly when the VC ends", "SquadReady: friendly matches with an @everyone or role ping", "Fixed dashboard buttons that could fail because of duplicate button IDs", "MatchFlow: the invited opponent manager can now accept, decline or propose another time", "PitchCast: old broadcast menus for deleted matches no longer crash", "Separate-bots mode: each app can run as its own bot with its own name and picture"]],
  ["v0.1.0", "18 Dec 2026", ["First release: MatchFlow, SquadReady, CommsIQ and PitchCast in one program, with Supabase or local-file storage and website sync"]]];
const Changelog = () => html`<section class="lchg rv"><h2>Changelog</h2>${CHANGES.map(([v, d, l], i) => html`<div key=${v} class=${"lcv" + (i ? "" : " now")}><b>${v}</b><small>${d}${i ? "" : " · latest"}</small><ul>${l.map(t => html`<li key=${t}>${t}</li>`)}</ul></div>`)}</section>`;
function Hub() {
  const st = useStatus();
  return html`<main class="page labs"><${Atmo} k="labs"/>
    <section class="lhero"><img class="lhlogo" src="assets/labs/labs-logo.webp" alt="Chelsea Labs"/><div><small class="kk">CHELSEA LABS</small><h1>Technology built for <span class="lgrad">competitive football</span>.</h1>
      <p>Five apps, one bot and one account system: FootyFlow, MatchFlow, SquadReady, CommsIQ and PitchCast. Built for Chelsea and reusable by any competitive Roblox football team.</p><div class="btns"><${Download}/><a class="btn o" href="#labs~install">Install guide</a></div></div></section>
    <section class="lgrid stg">${ORDER.map(k => { const p = P[k], s = st && p.sec && st[p.sec]; return html`<a key=${k} class="lcard" href=${p.ff ? "#ff" : "#labs~" + k} style=${{ "--c1": p.c1, "--c2": p.c2 }}><${Tilt} cls="lcin">
      <img class="lcban" src=${"assets/labs/" + k + "-banner.webp"} alt="" loading="lazy"/><div class="lcbody"><img class="lclogo" src=${"assets/labs/" + k + "-logo.webp"} alt=""/><h3>${p.name}</h3><p class="lctag">${p.tag}</p><p class="muted">${p.blurb}</p>
      ${s ? html`<div class="lprog"><div style=${{ "--w": Math.round(s.built / s.total * 100) + "%" }}></div></div><small class="muted">${s.built}/${s.total} items built · ${s.done} tested</small>` : p.ff ? html`<small class="muted">Released separately · see its own pages</small>` : ""}
      <span class="lgo">${p.ff ? "Open FootyFlow →" : "Explore →"}</span></div><//></a>`; })}</section>
    <section class="lflow rv"><h2>How the apps work together</h2><ol>${[["footyflow", "FootyFlow spots an official league fixture"], ["matchflow", "MatchFlow adds it to the schedule"], ["squadready", "SquadReady asks for availability"], ["squadready", "Management publishes the Starting 7"], ["matchflow", "MatchFlow sends reminders"], ["pitchcast", "PitchCast posts the broadcast link"], ["pitchcast", "PitchCast records the score and events"], ["commsiq", "CommsIQ evaluations afterwards"], ["labs", "The website updates — no copy and paste"]]
      .map(([k, t], i) => html`<li key=${i} style=${{ "--i": i }}><img src=${"assets/labs/" + k + "-logo.webp"} alt=""/><span>${t}</span></li>`)}</ol><p class="muted small">One shared match ID follows the game from announcement to report. Rows the bot writes are tagged, so nothing syncs in a loop or appears twice.</p></section>
    <section class="lstats rv">${[[5, "apps"], [4, "slash commands"], [23, "formations"], [1, "shared bot"]].map(([n, t]) => html`<div key=${t}><${Count} n=${n}/><small>${t}</small></div>`)}</section>
    <${Changelog}/>
    <p class="lcredit">Chelsea Labs · Developed by Rayisfake12/xmisex</p></main>`;
}
function Product({ k }) {
  const p = P[k], st = useStatus(), s = st && st[p.sec], [faq, setFaq] = useState(-1);
  const FAQ = [["Does it work without the website database?", "Yes. Without Supabase keys the bot keeps its data in a local file (data/labs.json) and website sync is off. Connect Supabase to update the site automatically."],
    ["Can other teams use it?", "Yes. Team name, crest, website, timezone, Discord channels, management roles, games and formats all live in config/labs.config.json."],
    ["Who can press the buttons?", "Management roles (and server admins) for everything; operator roles for live scoring; player roles for answering availability, check-ins and acknowledgements. Every press is checked."],
    ["Will it sign or register players with leagues?", "No. Official leagues control signings, releases and registrations. Chelsea Labs only records confirmed information."],
    ["Does it read messages or record voice?", "It never reads messages or DMs. CommsIQ voice sessions (/vc) only listen to players who press \"I agree to be recorded\"; the bot shows 🔴 Recording, anyone can withdraw instantly, audio is turned into text on the bot's computer and never saved, quotes are deleted after 30 days, and scores are private suggestions that management reviews — nothing is decided automatically."]];
  const TROUBLE = [["The commands don't appear", "Run npm run register. With guildId set they appear instantly; global commands can take up to an hour."], ["“You don't have permission for that”", "Add your role ID to roles.management (or the module's roles) in config/labs.config.json, or ask a server admin."],
    ["“I can't post in the … channel”", "Check the channel ID in Settings and give the bot View Channel, Send Messages, Embed Links and Attach Files there."], ["Players get “isn't linked”", "Link them in /squadready → Settings → Link a player, or have them link Discord on their website account and get verified."], ["Website doesn't update", "Check SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env (on the bot's computer only) and that migration 006_labs.sql has been run."]];
  return html`<main class=${"page labs lprod p-" + k} style=${{ "--c1": p.c1, "--c2": p.c2 }}><${Atmo} k=${p.atmo}/>
    <section class="lphero"><img class="lpban" src=${"assets/labs/" + k + "-banner.webp"} alt="" /><div class="lphin"><img class="lplogo" src=${"assets/labs/" + k + "-logo.webp"} alt=""/><div><small class="kk">CHELSEA LABS · ${p.cmd}</small><h1>${p.name}</h1><p class="lptag">${p.tag}</p><p>${p.blurb}</p>
      <div class="btns"><${Download}/><a class="btn o" href="#labs~install">Install</a><a class="btn o" href="#labs">All apps</a></div></div></div></section>
    <section class="lfeat stg">${p.feats.map(([e, t, d]) => html`<${Tilt} key=${t} cls="lft"><span class="lfe">${e}</span><h3>${t}</h3><p class="muted">${d}</p><//>`)}</section>
    <section class="ldemo rv"><div><h2>Try the dashboard</h2><p class="muted">This is a click-through mock of what ${p.cmd} shows in Discord — the real bot uses the same buttons, menus and pop-up forms. Green-outlined buttons move between screens.</p></div><${DiscordDemo} k=${k}/></section>
    <section class="lstat rv"><h2>Development status</h2>${s ? html`<div class="lbig"><div class="lprog"><div style=${{ "--w": Math.round(s.built / s.total * 100) + "%" }}></div></div><p><b>${s.built}</b> of ${s.total} checklist items built, <b>${s.done}</b> tested. <a href="LABS-CHECKLIST.md" target="_blank" rel="noopener">See every item →</a></p></div>` : html`<p class="muted">Loading the checklist…</p>`}</section>
    <section class="ldocs rv"><div class="panel pad"><h2>Setup in 5 steps</h2><ol class="lsteps"><li>Install Node.js 20+ and unzip Chelsea Labs.</li><li>Create an application + bot in the Discord Developer Portal; paste the token into <code>.env</code> yourself.</li><li>Copy <code>config/labs.config.example.json</code> to <code>labs.config.json</code>; add your server ID, role IDs and channel IDs.</li><li>Run <code>npm install</code>, <code>npm run check</code>, <code>npm run register</code>.</li><li>Run <code>npm start</code> (or <b>Start Chelsea Labs.bat</b>) and type <code>${p.cmd || "/matchflow"}</code>.</li></ol><a href="#labs~install">Full tutorial →</a></div>
      <div class="panel pad"><h2>Configuration</h2><p class="muted">Turn ${p.name} on or off with <code>modules.${k}.enabled</code> — the other apps keep working. Channels can also be picked from the bot's own Settings page or the Chelsea Control Centre.</p><pre class="lcode">${`"${k}": {\n  "enabled": true,\n  "channels": { ${({ matchflow: '"announcements": "…", "requests": "…"', squadready: '"availability": "…", "lineup": "…", "checkin": "…"', commsiq: '"instructions": "…", "recognition": "…"', pitchcast: '"live": "…"' })[k]} },\n  "roles": []\n}`}</pre></div></section>
    <section class="lfaq rv"><h2>FAQ</h2>${FAQ.map(([q, a], i) => html`<div key=${i} class=${"lq" + (faq === i ? " open" : "")}><button onClick=${() => setFaq(faq === i ? -1 : i)} aria-expanded=${faq === i}>${q}<span>${faq === i ? "−" : "+"}</span></button><div class="la"><p>${a}</p></div></div>`)}
      <h2 style=${{ marginTop: "28px" }}>Troubleshooting</h2><dl class="ltr">${TROUBLE.map(([q, a]) => html`<${window.React.Fragment} key=${q}><dt>${q}</dt><dd>${a}</dd><//>`)}</dl></section>
    <p class="lcredit">${p.name} · Chelsea Labs · Developed by Rayisfake12/xmisex</p></main>`;
}
function Install() {
  const S = [["Download", "Download the Chelsea Labs ZIP above and unzip it somewhere permanent, e.g. Documents\\Chelsea Labs."], ["Install Node.js", "Get the LTS version (20 or newer) from nodejs.org and install it with the default options."],
    ["Create the Discord application", "discord.com/developers → New Application → name it (e.g. Chelsea Labs). Copy the Application ID."], ["Create the bot", "Bot tab → Reset Token → copy it. Paste it into .env as DISCORD_TOKEN=… — never share it or post it anywhere. No privileged intents are needed."],
    ["Invite the bot", "OAuth2 → URL Generator → scopes bot + applications.commands; permissions View Channels, Send Messages, Embed Links, Attach Files, Read Message History. Open the link and pick your server."],
    ["Roles + channels", "Turn on Developer Mode in Discord (Settings → Advanced), right-click roles and channels → Copy ID, and put them in config/labs.config.json (start from labs.config.example.json)."],
    ["Supabase (optional)", "Run supabase/006_labs.sql in the SQL editor after migrations 001–005. Put SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env on the bot's computer only."], ["Install + check", "In the folder: npm install, then npm run check — it tells you exactly what's missing."],
    ["Register commands", "npm run register (or double-click Register commands.bat)."], ["Run it", "npm start (or Start Chelsea Labs.bat). Keep the window open; the bot is online while it runs."],
    ["Host it 24/7", "A small always-on host keeps it online: a home PC that stays on (free), a Raspberry Pi, or a VPS / container host (typically a few dollars a month). The included Dockerfile works on most container hosts."], ["Update", "Download the new ZIP, copy your .env, config/labs.config.json and data/ folder across, then npm install and npm run register again."]];
  return html`<main class="page labs"><${Atmo} k="labs"/><section class="lhero sm"><img class="lhlogo" src="assets/labs/labs-logo.webp" alt=""/><div><small class="kk">CHELSEA LABS</small><h1>Install guide</h1><p>From zero to <code>/matchflow</code> in about 15 minutes. Every command can be copied.</p><div class="btns"><${Download}/></div></div></section>
    <${Terminal}/><ol class="linstall stg">${S.map(([t, d], i) => html`<li key=${t}><span class="lnum">${i + 1}</span><div><h3>${t}</h3><p>${d}</p></div></li>`)}</ol>
    <div class="panel pad rv"><h2>Copy-paste commands</h2><pre class="lcode">${"npm install\nnpm run check\nnpm run register\nnpm start"}</pre><button class="btn sm o" onClick=${() => navigator.clipboard.writeText("npm install\nnpm run check\nnpm run register\nnpm start").then(() => C.toast("Copied"))}>Copy</button></div>
    <p class="lcredit">Chelsea Labs · Developed by Rayisfake12/xmisex</p></main>`;
}
PAGES.labs = () => { const [, re] = useState(0); useEffect(() => { const f = () => { re(x => x + 1); scrollTo({ top: 0 }); }; addEventListener("hashchange", f); return () => removeEventListener("hashchange", f); }, []); const sub = decodeURIComponent(location.hash.slice(1)).split("~")[1] || ""; return sub === "install" ? html`<${Install}/>` : P[sub] && !P[sub].ff ? html`<${Product} key=${sub} k=${sub}/>` : html`<${Hub}/>`; };
})();
