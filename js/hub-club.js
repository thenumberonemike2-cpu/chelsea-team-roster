/* Club hub — social hub (and later Chelsea TV, trophies, Hall of Fame, awards, museum, archives, kits…).
   Loaded only when one of these pages opens. Real, management-approved data only. */
(() => {
const C = window.CFC, { html, useState, useEffect, useRef, useMemo } = C;
const { D, CLUBS, Hero, Band, Empty } = C;
const PAGES = window.CFC_PAGES, TEAM = C.TEAM;
const safe = u => /^https:\/\/[^\s"'<>]+$/.test(u || "") ? u : "";

/* ================= 27. Club social hub ================= */
const ST = {
  discord: ["Chelsea Discord", "Our club server", "#5865F2"], league: ["League servers", "Official league Discords", "#5b8fff"], broadcast: ["Broadcast servers", "Where matches are streamed", "#ff4d61"],
  voice: ["Streaming voice channels", "Join the match audio", "#22c98a"], roblox_group: ["Roblox group", "", "#e2e2e2"], roblox_game: ["Roblox game", "", "#e2e2e2"],
  youtube: ["YouTube", "", "#ff0033"], tiktok: ["TikTok", "", "#25f4ee"], footyflow: ["FootyFlow", "", "#d6b25e"], other: ["More links", "", "#9a9890"]
};
const ICON = { discord: "M20 5.3A17 17 0 0 0 15.7 4l-.5 1.1a15.6 15.6 0 0 0-4.4 0L10.3 4A17 17 0 0 0 6 5.3C3.3 9.3 2.6 13.2 3 17a17 17 0 0 0 5.2 2.6l1.1-1.8a11 11 0 0 1-1.7-.8l.4-.3a12 12 0 0 0 10 0l.4.3-1.7.8 1.1 1.8A17 17 0 0 0 21 17c.4-4.4-.7-8.3-1-11.7ZM9.5 14.7c-1 0-1.8-.9-1.8-2s.8-2 1.8-2 1.8.9 1.8 2-.8 2-1.8 2Zm5 0c-1 0-1.8-.9-1.8-2s.8-2 1.8-2 1.8.9 1.8 2-.8 2-1.8 2Z",
  youtube: "M21.6 7.2a2.5 2.5 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4A2.5 2.5 0 0 0 2.4 7.2 26 26 0 0 0 2 12a26 26 0 0 0 .4 4.8 2.5 2.5 0 0 0 1.8 1.8C5.8 19 12 19 12 19s6.2 0 7.8-.4a2.5 2.5 0 0 0 1.8-1.8A26 26 0 0 0 22 12a26 26 0 0 0-.4-4.8ZM10 15V9l5.2 3Z",
  tiktok: "M16.6 5.8A4.3 4.3 0 0 1 15.5 3h-3.1v12.4a2.6 2.6 0 1 1-1.8-2.5V9.7a5.7 5.7 0 1 0 4.9 5.7V9.1a7.4 7.4 0 0 0 4.3 1.4V7.4a4.3 4.3 0 0 1-3.2-1.6Z",
  roblox: "M5.2 2 2 18.8 18.8 22 22 5.2Zm8.5 13.6-4.8-1 .9-4.7 4.8.9Z", link: "M10 14a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1M14 10a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1" };
const iconOf = t => t === "discord" || t === "league" || t === "broadcast" || t === "voice" ? "discord" : t === "roblox_group" || t === "roblox_game" ? "roblox" : ICON[t] ? t : "link";
function links() {
  const L = [], seen = new Set(), add = x => { const url = safe(x.url); if (!url || seen.has(url)) return; seen.add(url); L.push({ ...x, url, type: ST[x.type] ? x.type : "other" }); };
  if (TEAM.discord) add({ type: "discord", name: TEAM.name + " Discord", url: TEAM.discord, description: "Our official club server — announcements, matches and community.", badge: "chelsea" });
  (D.SOCIAL || []).forEach(add);
  (C.liveStore.data.b || []).filter(b => b.enabled && (b.invite || b.channelUrl)).forEach(b => add({ type: b.invite ? "broadcast" : "voice", name: b.server || b.title || "Broadcast", url: b.invite || b.channelUrl, description: b.match || "Match broadcast", badge: b.icon || "" }));
  return L;
}
function Social() {
  const L = useMemo(links, []), [f, setF] = useState("all");
  const types = Object.keys(ST).filter(t => L.some(x => x.type === t)), shown = L.filter(x => f === "all" || x.type === f);
  const badge = x => { const k = x.badge && CLUBS[x.badge]; const src = k ? k.img : /^(assets\/|https:\/\/)/.test(x.badge || "") ? x.badge : "";
    return src ? html`<img class="soimg" src=${src} alt="" loading="lazy"/>` : html`<span class="soic" style=${{ color: ST[x.type][2] }}><svg viewBox="0 0 24 24" aria-hidden="true"><path d=${ICON[iconOf(x.type)]} fill=${iconOf(x.type) === "link" ? "none" : "currentColor"} stroke=${iconOf(x.type) === "link" ? "currentColor" : "none"} stroke-width="2"/></svg></span>`; };
  return html`<main class="page"><${C.Hero} sm kick="CLUB" title="SOCIAL HUB"><p>Every official ${TEAM.name} link in one place: our Discord, league servers, broadcasts, Roblox, YouTube, TikTok and FootyFlow.</p><//>
    <${Band} first>
      ${types.length > 1 && html`<div class="tabs" role="group" aria-label="Filter">${[["all", "All"], ...types.map(t => [t, ST[t][0]])].map(([k, t]) => html`<button key=${k} class="tab" aria-pressed=${f === k} onClick=${() => setF(k)}>${t}</button>`)}</div>`}
      <div class="sogrid">${shown.map(x => html`<article key=${x.url} class="panel socard" style=${{ "--c": ST[x.type][2] }}>${badge(x)}
          <div class="sotx"><small>${ST[x.type][0]}</small><h3>${x.name || ST[x.type][0]}</h3>${(x.description || ST[x.type][1]) && html`<p class="muted small">${x.description || ST[x.type][1]}</p>`}</div>
          <div class="btns"><a class="btn sm mag" href=${x.url} target="_blank" rel="noopener noreferrer">Open ↗</a><button class="btn sm o" onClick=${() => C.copyLink(x.url, x.name || "Link")} aria-label=${"Copy link to " + (x.name || "this")}>Copy</button></div></article>`)}
        <article class="panel socard" style=${{ "--c": ST.footyflow[2] }}><img class="soimg" src="assets/footyflow/icon.png" alt=""/><div class="sotx"><small>FootyFlow</small><h3>FootyFlow</h3><p class="muted small">Our Discord bot that keeps this site in sync with league announcements.</p></div><div class="btns"><a class="btn sm mag" href="#ff">Open</a></div></article>
      </div>
      ${L.length <= 1 && html`<p class="muted small">More links (league servers, Roblox group and game, YouTube, TikTok) appear here once management adds them. Only official links are listed.</p>`}
    <//></main>`;
}
PAGES.social = Social;

/* ================= 16. Chelsea TV ================= */
const CATS = { highlights: "Match highlights", goals: "Best goals", saves: "Best saves", edits: "Player edits", montages: "Montages", trailers: "Match trailers", interviews: "Interviews", documentaries: "Documentaries", replays: "Match replays", "full-match": "Full matches" };
const ytId = u => C.ytId(u), thumb = m => m.thumb || (ytId(m.url) ? `https://i.ytimg.com/vi/${ytId(m.url)}/hqdefault.jpg` : "");
const media = () => (D.MEDIA || []).filter(m => m && m.title && safe(m.url)).map((m, i) => ({ ...m, id: m.id || "m" + i, url: safe(m.url) }));
function Player({ m, close }) {
  const id = ytId(m.url);
  return html`<${C.Modal} onClose=${close} label=${m.title} cls="tvmd" render=${cl => html`<div class="tvpl"><button class="x" onClick=${cl} aria-label="Close">✕</button>
    ${id ? html`<div class="tvfr"><iframe src=${`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`} title=${m.title} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe></div>`
      : html`<div class="tvext">${thumb(m) ? html`<img src=${thumb(m)} alt=""/>` : ""}<p>This video is hosted elsewhere.</p><a class="btn mag" href=${m.url} target="_blank" rel="noopener noreferrer">Watch on the original site ↗</a></div>`}
    <div class="tvmeta"><h3>${m.title}</h3><p class="muted small">${[CATS[m.category] || m.category, m.comp, m.season, m.date].filter(Boolean).join(" · ")}</p>${(m.players || []).length ? html`<p class="small">Featuring ${m.players.map((n, i) => html`${i ? ", " : ""}<a href=${"#" + C.slug(n)}>${n}</a>`)}</p>` : ""}${m.description ? html`<p>${m.description}</p>` : ""}</div></div>`}/>`;
}
const Thumb = ({ m, open, big }) => html`<button data-video="1" class=${"tvc" + (big ? " big" : "")} onClick=${() => open(m)} aria-label=${"Play " + m.title}>
  <span class="tvi">${thumb(m) ? html`<img src=${thumb(m)} alt="" loading="lazy"/>` : html`<img class="tvlogo" src=${TEAM.logo} alt=""/>`}<i class="tvplay" aria-hidden="true">▶</i>${m.category ? html`<em>${CATS[m.category] || m.category}</em>` : ""}</span>
  <span class="tvt"><b>${m.title}</b><small>${[m.season, m.date].filter(Boolean).join(" · ")}</small></span></button>`;
function TV() {
  const all = useMemo(media, []), hash = decodeURIComponent((location.hash.split("~")[1]) || "");
  const [q, setQ] = useState(""), [cat, setCat] = useState("all"), [season, setSeason] = useState("all"), [who, setWho] = useState("all"), [sel, setSel] = useState(() => all.find(m => m.id === hash || m.url === hash) || null), [fi, setFi] = useState(0);
  const feat = all.filter(m => m.featured), seasons = [...new Set(all.map(m => m.season).filter(Boolean))], players = [...new Set(all.flatMap(m => m.players || []))].sort();
  const shown = all.filter(m => (cat === "all" || m.category === cat) && (season === "all" || m.season === season) && (who === "all" || (m.players || []).includes(who)) && (!q || (m.title + " " + (m.description || "") + " " + (m.players || []).join(" ")).toLowerCase().includes(q.toLowerCase())));
  const lists = [...new Set(all.map(m => m.playlist).filter(Boolean))];
  const dir = (C.liveStore.data.b || []).filter(b => b.enabled && (b.url || b.invite || b.channelUrl)).map(b => ({ name: b.title || b.match || "Broadcast", url: b.url || b.invite || b.channelUrl, p: b.platform }))
    .concat((D.SOCIAL || []).filter(x => ["youtube", "broadcast", "voice"].includes(x.type) && safe(x.url)).map(x => ({ name: x.name, url: safe(x.url), p: x.type === "youtube" ? "youtube" : "discord" })));
  useEffect(() => { if (feat.length < 2 || !C.fxOn()) return; const t = setInterval(() => document.visibilityState === "visible" && setFi(i => (i + 1) % feat.length), 7000); return () => clearInterval(t); }, [feat.length]);
  const F = feat[fi % Math.max(1, feat.length)];
  return html`<main class="page"><${Hero} sm kick="MEDIA" title="CHELSEA TV"><p>Highlights, goals, saves, edits, interviews and full matches from ${TEAM.name}.</p><//>
    <${Band} first>
      ${F && html`<section class="tvfeat" aria-roledescription="carousel" aria-label="Featured videos"><button data-video="1" class="tvfb" onClick=${() => setSel(F)} style=${{ backgroundImage: thumb(F) ? `url(${thumb(F)})` : "none" }}>
          <span class="tvfx"><small>Featured${CATS[F.category] ? " · " + CATS[F.category] : ""}</small><b>${F.title}</b><em>▶ Watch</em></span></button>
        ${feat.length > 1 && html`<div class="tvdots" role="tablist">${feat.map((m, i) => html`<button key=${m.id} role="tab" aria-selected=${i === fi % feat.length} aria-label=${m.title} onClick=${() => setFi(i)}></button>`)}</div>`}</section>`}
      ${!all.length ? html`<${Empty} icon="play" title="No videos yet">Highlights, goals, saves and full matches will appear here once management uploads them.<//>` : html`
      <div class="anctl"><label class="fl"><span>Search</span><input type="search" value=${q} onInput=${e => setQ(e.target.value)} placeholder="Title, player…"/></label>
        <label class="fl"><span>Category</span><select value=${cat} onChange=${e => setCat(e.target.value)}><option value="all">All</option>${Object.entries(CATS).filter(([k]) => all.some(m => m.category === k)).map(([k, t]) => html`<option key=${k} value=${k}>${t}</option>`)}</select></label>
        ${seasons.length > 1 && html`<label class="fl"><span>Season</span><select value=${season} onChange=${e => setSeason(e.target.value)}><option value="all">All</option>${seasons.map(s => html`<option key=${s}>${s}</option>`)}</select></label>`}
        ${players.length > 0 && html`<label class="fl"><span>Player</span><select value=${who} onChange=${e => setWho(e.target.value)}><option value="all">All</option>${players.map(s => html`<option key=${s}>${s}</option>`)}</select></label>`}</div>
      ${lists.length && cat === "all" && !q ? lists.map(l => html`<section key=${l} class="tvrow"><h3>${l}</h3><div class="tvgrid">${all.filter(m => m.playlist === l).map(m => html`<${Thumb} key=${m.id} m=${m} open=${setSel}/>`)}</div></section>`) : ""}
      <section class="tvrow"><h3>${q || cat !== "all" || season !== "all" || who !== "all" ? `Results (${shown.length})` : "All videos"}</h3>${shown.length ? html`<div class="tvgrid">${shown.map(m => html`<${Thumb} key=${m.id} m=${m} open=${setSel}/>`)}</div>` : html`<p class="nrc">No videos match.</p>`}</section>`}
      <section class="tvrow"><h3>Broadcast directory</h3>${dir.length ? html`<ul class="anl">${dir.map((d, i) => html`<li key=${i}><span>${d.p === "youtube" ? "▶ YouTube" : "🎧 Discord"} · ${d.name}</span><b><a href=${d.url} target="_blank" rel="noopener noreferrer">Open ↗</a></b></li>`)}</ul>` : html`<p class="nrc">No broadcast channels listed yet.</p>`}<p class="muted small"><a href="#watch">Watch live →</a></p></section>
    <//>${sel && html`<${Player} m=${sel} close=${() => setSel(null)}/>`}</main>`;
}
PAGES.tv = TV;

/* ================= 21. Player awards centre ================= */
const AW = { potm: "Player of the Match", potw: "Player of the Week", potmonth: "Player of the Month", golden_boot: "Golden Boot", golden_glove: "Golden Glove", best_def: "Best Defender", best_mid: "Best Midfielder",
  best_att: "Best Attacker", goal_month: "Goal of the Month", totw: "Team of the Week", mvp: "Season MVP", loyalty: "Loyalty Award", milestone: "Milestone Award" };
const awards = () => (D.AWARDS || []).filter(a => AW[a.type] && (a.winner || (a.team || []).length)).map((a, i) => ({ ...a, i, sort: a.date || "" })).sort((a, b) => String(b.sort).localeCompare(a.sort) || b.i - a.i);
async function awardCard(a) {
  await C.fonts(); const W = 1080, H = 1350, cv = document.createElement("canvas"); cv.width = W; cv.height = H; const ctx = cv.getContext("2d"); C.backdrop(ctx, W, H);
  const p = C.byName[a.winner]; C.txt(ctx, "CHELSEA AWARDS", W / 2, 110, 32, "#5b8fff", "center", 800, 10);
  C.goldText(ctx, AW[a.type].toUpperCase(), W / 2, 210, C.fit(ctx, AW[a.type].toUpperCase(), 900, 84), "center");
  C.txt(ctx, [a.period, a.season].filter(Boolean).join(" · "), W / 2, 270, 32, "#f3f1ea", "center", 700);
  if (a.type === "totw") { let y = 380; (a.team || []).forEach(n => { C.txt(ctx, n, W / 2, y, 48, "#f3f1ea", "center", 800); y += 66; }); }
  else { const im = p && p.photo ? await C.loadImg(p.photo) : null; ctx.save(); ctx.beginPath(); ctx.arc(W / 2, 620, 250, 0, 7); ctx.fillStyle = "#000"; ctx.fill(); ctx.clip(); if (im) C.cover(ctx, im, W / 2 - 250, 370, 500, 500, .5, .25); ctx.restore();
    ctx.strokeStyle = "#d6b25e"; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(W / 2, 620, 254, 0, 7); ctx.stroke();
    C.goldText(ctx, String(a.winner).toUpperCase(), W / 2, 980, C.fit(ctx, String(a.winner).toUpperCase(), 900, 110), "center"); if (p) C.txt(ctx, C.POS[p.pos] ? C.POS[p.pos].one.toUpperCase() : "", W / 2, 1040, 30, "#d6b25e", "center", 800, 6); }
  if (a.note) C.txt(ctx, a.note, W / 2, 1120, 30, "#cfccc2", "center", 600);
  await C.brandRow(ctx, W, H); return cv;
}
function Reveal({ a, close }) {
  const [st, setSt] = useState(C.fxOn() ? 0 : 2); useEffect(() => { if (st >= 2) return; C.sfx("award"); const t = setTimeout(() => setSt(st + 1), st ? 1400 : 900); return () => clearTimeout(t); }, [st]);
  const p = C.byName[a.winner];
  return html`<${C.Modal} onClose=${close} label=${AW[a.type] + " reveal"} cls="awmd" render=${cl => html`<div class=${"awrv s" + st}><button class="x" onClick=${cl} aria-label="Close">✕</button>
    <p class="ckick">${[a.period, a.season].filter(Boolean).join(" · ")}</p><h2>${AW[a.type]}</h2>
    <div class="awenv" aria-hidden=${st > 1}>${st < 2 ? html`<span>And the winner is…</span>` : ""}</div>
    ${st >= 2 && html`<div class="awwin">${a.type === "totw" ? html`<ol>${(a.team || []).map(n => html`<li key=${n}>${n}</li>`)}</ol>` : html`${p ? html`<${C.Disc} p=${p}/>` : ""}<b>${a.winner}</b>${a.note ? html`<p class="muted">${a.note}</p>` : ""}${p ? html`<a class="btn sm o" href=${"#" + C.slug(p.name)}>Player profile</a>` : ""}`}</div>`}</div>`}/>`;
}
function Awards({ setJob }) {
  const all = useMemo(awards, []), [rv, setRv] = useState(null), [f, setF] = useState("all");
  const latest = Object.keys(AW).map(k => all.find(a => a.type === k)).filter(Boolean), hist = all.filter(a => f === "all" || a.type === f);
  const counts = {}; all.forEach(a => (a.type === "totw" ? a.team : [a.winner]).forEach(n => n && (counts[n] = (counts[n] || 0) + 1)));
  return html`<main class="page"><${Hero} sm kick="CLUB" title="AWARDS"><p>Player of the Match, Week and Month, Golden Boot and Glove, Best by position, Goal of the Month, Team of the Week, Season MVP, loyalty and milestones: real winners only.</p><//>
    <${Band} first>${!all.length ? html`<${Empty} icon="cup" title="No awards given yet">Winners are announced by management. Categories: ${Object.values(AW).join(", ")}.<//>` : html`
      <h3>Latest winners</h3><div class="awgrid">${latest.map(a => { const p = C.byName[a.winner];
        return html`<article key=${a.type} class="panel awc"><small>${AW[a.type]}</small>${a.type === "totw" ? html`<b>${(a.team || []).length} players</b>` : html`${p ? html`<${C.Av} p=${p}/>` : ""}<b>${a.winner}</b>`}<span class="muted small">${[a.period, a.season].filter(Boolean).join(" · ")}</span>
          <div class="btns"><button class="btn sm mag" onClick=${() => setRv(a)}>Reveal</button><button class="btn sm o" onClick=${() => setJob({ title: AW[a.type], file: `chelsea-${a.type}-${(a.period || a.season || "award").toString().toLowerCase().replace(/[^a-z0-9]+/g, "-")}.png`, make: () => awardCard(a) })}>Graphic</button></div></article>`; })}</div>
      <h3>Most decorated</h3><ol class="anl">${Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([n, k]) => html`<li key=${n}><span>${C.byName[n] ? html`<a href=${"#" + C.slug(n)}>${n}</a>` : n}</span><b>${k} award${k > 1 ? "s" : ""}</b></li>`)}</ol>
      <h3>History</h3><div class="anctl"><label class="fl"><span>Award</span><select value=${f} onChange=${e => setF(e.target.value)}><option value="all">All awards</option>${Object.entries(AW).filter(([k]) => all.some(a => a.type === k)).map(([k, t]) => html`<option key=${k} value=${k}>${t}</option>`)}</select></label></div>
      <table class="ant"><thead><tr><th>Award</th><th>Period</th><th>Winner</th></tr></thead><tbody>${hist.map(a => html`<tr key=${a.i}><td>${AW[a.type]}</td><td>${[a.period, a.season].filter(Boolean).join(" · ") || "—"}</td><td>${a.type === "totw" ? (a.team || []).join(", ") : a.winner}</td></tr>`)}</tbody></table>`}
    <//>${rv && html`<${Reveal} a=${rv} close=${() => setRv(null)}/>`}</main>`;
}
PAGES.awards = Awards;

/* ================= 20. Hall of Fame ================= */
const HOFC = { legend: "Club legends", captain: "Captains", long_serving: "Long-serving players", record: "Record holders", contributor: "Special contributors" };
const RECS = [["goals", "Most goals"], ["assists", "Most assists"], ["apps", "Most appearances"], ["potm", "Most Player of the Match awards"], ["cleanSheets", "Most clean sheets"]];
function records() { // computed only from recorded stats; ties listed together; nothing shown at zero
  return RECS.map(([k, t]) => { const v = Object.entries(C.STATS).map(([n, s]) => [n, s && s[k]]).filter(x => typeof x[1] === "number" && x[1] > 0); if (!v.length) return null;
    const m = Math.max(...v.map(x => x[1])); return { t, v: m, who: v.filter(x => x[1] === m).map(x => x[0]) }; }).filter(Boolean);
}
function Hof() {
  const all = (D.HALL_OF_FAME || []).filter(h => h && h.name), [open, setOpen] = useState(null), recs = useMemo(records, []);
  const pl = n => C.byName[n] || C.FORMER.find(p => p.name === n);
  const groups = Object.keys(HOFC).map(k => [k, all.filter(h => (HOFC[h.category] ? h.category : "legend") === k)]).filter(g => g[1].length);
  return html`<main class="page"><${Hero} sm kick="CLUB" title="HALL OF FAME"><p>Chelsea's legends, captains, long-serving players, record holders and special contributors: inducted by management, never automatically.</p><//>
    <${Band} first>${!all.length ? html`<${Empty} icon="cup" title="No inductees yet">Club legends will be inducted here by management.<//>` :
      groups.map(([k, list]) => html`<section key=${k}><h3>${HOFC[k]}</h3><div class="hofg">${list.map(h => { const p = pl(h.name), s = C.STATS[h.name];
        return html`<button key=${h.name} class="hofc" onClick=${() => setOpen(h)} aria-label=${`${h.name}, ${HOFC[k]}`}><span class="hofp">${h.photo && /^(assets\/|https:\/\/)/.test(h.photo) ? html`<img src=${h.photo} alt="" loading="lazy"/>` : p ? html`<${C.Av} p=${p}/>` : html`<span class="hofi">${h.name[0]}</span>`}</span>
          <b>${h.name}</b><small>${h.years || ""}${h.inducted ? ` · inducted ${C.fmtDate(h.inducted)}` : ""}</small>${s && s.goals != null ? html`<span class="muted small">${s.apps != null ? s.apps + " apps · " : ""}${s.goals} goals</span>` : ""}</button>`; })}</div></section>`)}
    <//>
    <${Band}><h3>Club records</h3>${recs.length ? html`<ul class="anl">${recs.map(r => html`<li key=${r.t}><span>${r.t}</span><b>${r.v} · ${r.who.join(", ")}</b></li>`)}</ul><p class="muted small">Worked out from recorded stats only.</p>` : html`<p class="nrc">No records yet: they appear once stats are recorded.</p>`}<//>
    ${open && html`<${C.Modal} onClose=${() => setOpen(null)} label=${open.name + " Hall of Fame"} render=${cl => { const p = pl(open.name), s = C.STATS[open.name];
      return html`<div class="hofm"><button class="x" onClick=${cl} aria-label="Close">✕</button><p class="ckick">${HOFC[open.category] || HOFC.legend}</p><h2>${open.name}</h2>
        <p class="muted">${[open.years, open.inducted && "Inducted " + C.fmtDate(open.inducted)].filter(Boolean).join(" · ")}</p>
        ${open.bio ? html`<p>${open.bio}</p>` : ""}${(open.achievements || []).length ? html`<h3>Achievements</h3><ul>${open.achievements.map((a, i) => html`<li key=${i}>${a}</li>`)}</ul>` : ""}
        ${s ? html`<div class="hofs">${C.KEYS.filter(([k]) => s[k] != null).map(([k, t]) => html`<span key=${k}><b>${s[k]}</b>${t}</span>`)}</div>` : ""}
        ${p && ((p.timeline || []).length || (p.clubs || []).length || (p.former || []).length || p.joined) ? html`<h3>Career</h3>${p.joined ? html`<p>Joined Chelsea ${C.fmtDate(p.joined)}</p>` : ""}
          ${(p.timeline || []).length ? html`<ul>${p.timeline.map((t, i) => html`<li key=${i}>${t.date ? C.fmtDate(t.date) + ": " : ""}${t.text}</li>`)}</ul>` : ""}
          ${(p.clubs || []).length ? html`<p class="small"><b>Current:</b> ${p.clubs.map(k => C.clubName(k)).join(", ")}</p>` : ""}${(p.former || []).length ? html`<p class="small"><b>Previously:</b> ${p.former.map(k => C.clubName(k)).join(", ")}</p>` : ""}` : ""}
        ${p ? html`<a class="btn sm o" href=${"#" + C.slug(p.name)}>Player profile</a>` : ""}</div>`; }}/>`}</main>`;
}
PAGES["hall-of-fame"] = Hof;

/* ================= 19. Trophy cabinet (cup model made in Blender: assets/blender/trophy-cup.webp) ================= */
const CUP = "assets/blender/trophy-cup.webp", SPIN = "assets/blender/trophy-turntable.webp", SPN = 24;
function Turntable() { // 24 frames rendered in Blender; drag or use arrow keys to rotate
  const [f, setF] = useState(0), drag = useRef(null);
  useEffect(() => { if (!C.fxOn()) return; const t = setInterval(() => !drag.current && setF(x => (x + 1) % SPN), 120); return () => clearInterval(t); }, []);
  const move = e => { if (drag.current == null) return; const dx = e.clientX - drag.current; if (Math.abs(dx) > 8) { setF(x => (x + (dx > 0 ? 1 : SPN - 1)) % SPN); drag.current = e.clientX; } };
  return html`<div class="ttb" role="img" tabindex="0" aria-label="3D trophy preview: drag or use arrow keys to rotate" style=${{ backgroundImage: `url(${SPIN})`, backgroundPosition: `${f * 100 / (SPN - 1)}% 0` }}
    onPointerDown=${e => { drag.current = e.clientX; e.currentTarget.setPointerCapture && e.currentTarget.setPointerCapture(e.pointerId); }} onPointerMove=${move} onPointerUp=${() => drag.current = null} onPointerCancel=${() => drag.current = null}
    onKeyDown=${e => { if (e.key === "ArrowRight") setF(x => (x + 1) % SPN); if (e.key === "ArrowLeft") setF(x => (x + SPN - 1) % SPN); }}></div>`;
}
function Trophies() {
  const won = (C.TROPHIES || []).filter(t => t && t.title), obj = (D.OBJECTIVES || []).filter(o => o && o.title);
  const comps = [...new Set(won.map(t => t.competition).filter(Boolean))], [f, setF] = useState("all"), [open, setOpen] = useState(null);
  const list = won.filter(t => f === "all" || t.competition === f), img = t => t.image && /^(assets\/|https:\/\/)/.test(t.image) ? t.image : CUP;
  const shelves = []; for (let i = 0; i < Math.max(1, Math.ceil(list.length / 4)); i++) shelves.push(list.slice(i * 4, i * 4 + 4));
  return html`<main class="page"><${Hero} sm kick="CLUB" title="TROPHY CABINET"><p>Every trophy Chelsea has actually won, with the date, competition and winning squad. Objectives are shown separately and clearly locked.</p><//>
    <${Band} first>${comps.length > 1 && html`<div class="anctl"><label class="fl"><span>Competition</span><select value=${f} onChange=${e => setF(e.target.value)}><option value="all">All</option>${comps.map(c => html`<option key=${c}>${c}</option>`)}</select></label></div>`}
      <div class="cab" role="list" aria-label="Trophy cabinet">${shelves.map((sh, i) => html`<div key=${i} class="shelf">${sh.map((t, j) => html`<button key=${j} role="listitem" class="tro" onClick=${() => setOpen(t)} aria-label=${t.title + (t.season ? ", " + t.season : "")}><img src=${img(t)} alt="" loading="lazy"/><b>${t.title}</b><small>${[t.season, t.date && C.fmtDate(t.date)].filter(Boolean).join(" · ")}</small></button>`)}
        ${!sh.length && html`<div class="cabe"><div class="cabspot"><${Turntable}/></div><div class="cabslots">${[0, 1, 2, 3].map(k => html`<span key=${k} class="cslot" aria-hidden="true"><img src=${CUP} alt=""/><i>Awaiting</i></span>`)}</div>
          <b>The first trophy is still out there</b><p>The cabinet is empty for now. Trophies appear here only once Chelsea actually wins them. Drag the cup to spin it.</p></div>`}</div>`)}</div>
      ${won.length ? html`<p class="muted small">${won.length} ${won.length > 1 ? "trophies" : "trophy"} won.</p>` : ""}<//>
    ${(D.AWARDS || []).some(a => AW[a.type]) ? html`<${Band}><h3>Award displays</h3><div class="cab"><div class="shelf">${Object.keys(AW).map(k => (D.AWARDS || []).filter(a => a.type === k && (a.winner || (a.team || []).length)).pop()).filter(Boolean).map(a => html`<a key=${a.type} class="tro awd" href="#awards"><span class="medal">🏅</span><b>${AW[a.type]}</b><small>${a.winner || (a.team || []).length + " players"}${a.period ? " · " + a.period : ""}</small></a>`)}</div></div><//>` : ""}
    ${obj.length ? html`<${Band}><h3>Objectives (not won yet)</h3><div class="cab"><div class="shelf">${obj.map((o, i) => html`<div key=${i} class="tro lock" role="note"><img src=${CUP} alt=""/><b>${o.title}</b><small>${[o.season, "Objective"].filter(Boolean).join(" · ")}</small></div>`)}</div></div><//>` : ""}
    ${open && html`<${C.Modal} onClose=${() => setOpen(null)} label=${open.title} render=${cl => html`<div class="hofm trm"><button class="x" onClick=${cl} aria-label="Close">✕</button>${open.image && img(open) !== CUP ? html`<img class="trv" src=${img(open)} alt=""/>` : html`<div class="trv"><${Turntable}/></div>`}${C.fxOn() ? html`<div class="gpart" aria-hidden="true">${Array.from({ length: 18 }, (_, k) => html`<i key=${k} style=${{ left: (k * 37 % 100) + "%", animationDelay: (k % 6) * .35 + "s" }}></i>`)}</div>` : ""}<div>
      <p class="ckick">${open.competition || "Honour"}</p><h2>${open.title}</h2><p class="muted">${[open.season, open.date && C.fmtDate(open.date)].filter(Boolean).join(" · ")}</p>
      ${open.note ? html`<p>${open.note}</p>` : ""}${(open.squad || []).length ? html`<h3>Winning squad</h3><p>${open.squad.map((n, i) => html`<span key=${n}>${i ? ", " : ""}${C.byName[n] ? html`<a href=${"#" + C.slug(n)}>${n}</a>` : n}</span>`)}</p>` : ""}</div></div>`}/>`}</main>`;
}
PAGES.trophies = Trophies;

/* ================= 22. Club museum & history ================= */
function autoMilestones() { // derived ONLY from recorded data; each one is labelled as coming from club records
  const out = [], rs = [...C.RESULTS].filter(r => C.toDate(r.date)).sort((a, b) => C.toDate(a.date) - C.toDate(b.date));
  if (rs[0]) out.push({ date: rs[0].date, title: "First recorded match", text: `${C.resultOf(rs[0])} ${rs[0].for}–${rs[0].against} v ${C.clubName(rs[0].opponent)}` });
  const wins = rs.filter(r => r.for > r.against).sort((a, b) => (b.for - b.against) - (a.for - a.against) || C.toDate(a.date) - C.toDate(b.date));
  if (wins[0]) out.push({ date: wins[0].date, title: "Biggest recorded win", text: `${wins[0].for}–${wins[0].against} v ${C.clubName(wins[0].opponent)}${wins[0].comp ? " (" + wins[0].comp + ")" : ""}` });
  const tin = C.TRANSFERS.filter(t => t.type === "in" && C.toDate(t.date)).sort((a, b) => C.toDate(a.date) - C.toDate(b.date));
  if (tin[0]) out.push({ date: tin[0].date, title: "First recorded signing", text: tin[0].player });
  const tr = C.TROPHIES.filter(t => C.toDate(t.date)).sort((a, b) => C.toDate(a.date) - C.toDate(b.date));
  if (tr[0]) out.push({ date: tr[0].date, title: "First trophy", text: tr[0].title });
  return out.map(e => ({ ...e, auto: true }));
}
function History() {
  const H = D.HISTORY || {}, ok = u => /^(assets\/|https:\/\/)/.test(u || "");
  const tl = [...(H.timeline || []).filter(e => e && e.title), ...autoMilestones()].sort((a, b) => (C.toDate(a.date) || 0) - (C.toDate(b.date) || 0));
  const ident = [["Founded", H.founded && C.fmtDate(H.founded)], ["Founder", H.founder], ["Identity", H.identity], ["Philosophy", H.philosophy]].filter(x => x[1]);
  const values = (H.values || []).filter(Boolean), mgr = (H.managers || []).filter(m => m && m.name), vic = (H.victories || []).filter(v => v && v.title), shots = (H.screenshots || []).filter(x => ok(x.src));
  const former = C.FORMER, past = (D.SEASONS || []).filter(x => x && x.id && (x.squad || []).length), comps = (D.COMPETITIONS || []).filter(c => c && c.name), tro = C.TROPHIES.filter(t => t && t.title);
  const nothing = !tl.length && !ident.length && !values.length && !mgr.length && !vic.length && !shots.length && !former.length && !past.length && !comps.length && !tro.length;
  let yr = null;
  return html`<main class="page"><${Hero} sm kick="CLUB" title="CLUB MUSEUM"><p>The story of Chelsea: founding, identity, values, managers, memorable victories and the moments that shaped the club. Supplied by management or taken straight from club records.</p><//>
    <${Band} first>${nothing ? html`<${Empty} icon="cup" art="assets/blender/hq-museum.webp" title="The museum is being prepared">The club's story is being written. Milestones such as the first recorded match appear automatically once results are recorded.<//>` : html`
      ${ident.length || values.length ? html`<section class="mus-id">${ident.map(([k, v]) => html`<div key=${k} class="panel"><small>${k}</small><p>${v}</p></div>`)}${values.length ? html`<div class="panel"><small>Club values</small><ul>${values.map(v => html`<li key=${v}>${v}</li>`)}</ul></div>` : ""}</section>` : ""}
      ${tl.length ? html`<h3>Timeline</h3><ol class="mus-tl">${tl.map((e, i) => { const y = C.toDate(e.date) ? C.toDate(e.date).getFullYear() : null, mark = y !== yr; yr = y;
        return html`<li key=${i} class=${e.auto ? "auto" : ""} style=${{ animationDelay: Math.min(i, 12) * 80 + "ms" }}>${mark && y ? html`<span class="mus-y">${y}</span>` : ""}<div class="panel"><small>${e.date ? C.fmtDate(e.date) : "Date not recorded"}${e.auto ? " · from club records" : ""}</small><b>${e.title}</b>${e.text ? html`<p>${e.text}</p>` : ""}${ok(e.image) ? html`<img src=${e.image} alt="" loading="lazy"/>` : ""}</div></li>`; })}</ol>` : ""}
      ${mgr.length ? html`<h3>Managers</h3><ul class="anl">${mgr.map((m, i) => html`<li key=${i}><span>${m.name}</span><b>${[m.from, m.to || "present"].filter(Boolean).join(" – ")}</b></li>`)}</ul>` : ""}
      ${vic.length ? html`<h3>Memorable victories</h3><div class="angrid">${vic.map((v, i) => html`<section key=${i} class="an"><small class="muted">${v.date ? C.fmtDate(v.date) : ""}</small><h4>${v.title}</h4>${v.text ? html`<p>${v.text}</p>` : ""}</section>`)}</div>` : ""}
      ${tro.length ? html`<h3>Trophy history</h3><ul class="anl">${tro.map((t, i) => html`<li key=${i}><span>🏆 ${t.title}</span><b>${t.date ? C.fmtDate(t.date) : t.season || ""}</b></li>`)}</ul>` : ""}
      ${comps.length ? html`<h3>Competitions</h3><ul class="anl">${comps.map((c, i) => html`<li key=${i}><span>${c.name}</span><b>${c.season || ""}</b></li>`)}</ul>` : ""}
      ${past.length ? html`<h3>Previous squads</h3>${past.map(x => html`<p key=${x.id}><a href=${"#seasons~" + encodeURIComponent(x.id)}><b>${x.name || x.id}</b></a>: ${x.squad.join(", ")}</p>`)}` : ""}
      ${former.length ? html`<h3>Former players</h3><p>${former.map((p, i) => html`<span key=${p.name}>${i ? " · " : ""}<a href=${"#" + C.slug(p.name)}>${p.name}</a></span>`)}</p>` : ""}
      ${shots.length ? html`<h3>Historic screenshots</h3><div class="rpls">${shots.map((x, i) => html`<figure key=${i}><img src=${x.src} alt=${x.caption || "Historic screenshot"} loading="lazy"/>${x.caption ? html`<figcaption>${x.caption}</figcaption>` : ""}</figure>`)}</div>` : ""}
      <p class="muted small">See also: <a href="#trophies">Trophy cabinet</a> · <a href="#hall-of-fame">Hall of Fame</a> · <a href="#awards">Awards</a></p>`}
    <//></main>`;
}
PAGES.history = History;

/* ================= 23. Season archives ================= */
const sid = x => String(x || "").replace(/^.*\b(S\d+)\b.*$/i, "$1").toUpperCase();
function liveSeason() { // the current season, built live from the site's data (never written anywhere)
  const id = sid(C.TEAM.season) || "Current", inS = x => !x.season || sid(x.season) === id;
  return { id, name: C.TEAM.season || "Current season", live: true, squad: C.PLAYERS.map(p => p.name), results: C.RESULTS, fixtures: C.FIXTURES, standings: C.STANDINGS,
    transfers: C.TRANSFERS, awards: (D.AWARDS || []).filter(a => a && AW[a.type] && inS(a)), trophies: C.TROPHIES.filter(inS), news: C.NEWS, media: (D.MEDIA || []).filter(inS), management: (C.STAFF || []).map(s => ({ name: s.name, role: s.role })),
    stats: Object.fromEntries(Object.entries(C.STATS).filter(([, v]) => v && Object.values(v).some(x => x != null))) };
}
function SeasonView({ S }) {
  const rs = S.results || [], w = rs.filter(r => r.for > r.against).length, d = rs.filter(r => r.for === r.against).length, l = rs.length - w - d;
  const gf = rs.reduce((a, r) => a + (+r.for || 0), 0), ga = rs.reduce((a, r) => a + (+r.against || 0), 0), st = Object.entries(S.stats || {});
  const top = k => { const v = st.filter(([, s]) => typeof s[k] === "number" && s[k] > 0).sort((a, b) => b[1][k] - a[1][k]); return v[0] ? `${v[0][0]} (${v[0][1][k]})` : null; };
  const sec = (t, body) => body ? html`<section class="an"><h3>${t}</h3>${body}</section>` : "";
  const AWN = { potm: "POTM", potw: "Player of the Week", potmonth: "Player of the Month", golden_boot: "Golden Boot", golden_glove: "Golden Glove", mvp: "Season MVP", totw: "Team of the Week" };
  return html`<div class="ssn">
    <div class="ssum">${[["Played", rs.length], ["Won", w], ["Drawn", d], ["Lost", l], ["Goals for", gf], ["Against", ga]].map(([k, v]) => html`<div key=${k}><b>${rs.length ? v : "—"}</b><small>${k}</small></div>`)}</div>
    ${!rs.length ? html`<p class="nrc">No results recorded for this season${S.live ? " yet" : ""}.</p>` : ""}
    <div class="angrid">
      ${sec("Squad", (S.squad || []).length ? html`<p>${S.squad.join(", ")}</p>` : "")}
      ${sec("Results", rs.length ? html`<ul class="anl">${rs.map((r, i) => html`<li key=${i}><span>${r.date || ""} · v ${C.clubName(r.opponent)}</span><b>${r.for}–${r.against}</b></li>`)}</ul>` : "")}
      ${sec("Fixtures", (S.fixtures || []).length ? html`<ul class="anl">${S.fixtures.map((f, i) => html`<li key=${i}><span>${f.date || ""}</span><b>v ${C.clubName(f.opponent)}</b></li>`)}</ul>` : "")}
      ${sec("Final table", (S.standings || []).length ? html`<ol class="anl">${[...S.standings].map(r => ({ ...r, pts: r.pts != null ? r.pts : (+r.w || 0) * 3 + (+r.d || 0) })).sort((a, b) => b.pts - a.pts).map((r, i) => html`<li key=${i}><span>${r.team}</span><b>${r.pts} pts</b></li>`)}</ol>` : "")}
      ${sec("Player statistics", Object.keys(S.stats || {}).length ? html`<div class="tscroll"><table class="ant"><thead><tr><th>Player</th>${C.KEYS.map(([, t]) => html`<th key=${t}>${t}</th>`)}</tr></thead><tbody>${Object.entries(S.stats).map(([n, x]) => html`<tr key=${n}><td>${n}</td>${C.KEYS.map(([k]) => html`<td key=${k}>${x[k] ?? "—"}</td>`)}</tr>`)}</tbody></table></div>` : "")}
      ${sec("Leaders", [["Top scorer", top("goals")], ["Most assists", top("assists")], ["Most appearances", top("apps")]].some(x => x[1]) ? html`<ul class="anl">${[["Top scorer", top("goals")], ["Most assists", top("assists")], ["Most appearances", top("apps")]].filter(x => x[1]).map(([k, v]) => html`<li key=${k}><span>${k}</span><b>${v}</b></li>`)}</ul>` : "")}
      ${sec("Trophies", (S.trophies || []).length ? html`<ul>${S.trophies.map((t, i) => html`<li key=${i}>🏆 ${t.title}</li>`)}</ul>` : "")}
      ${sec("Awards", (S.awards || []).length ? html`<ul class="anl">${S.awards.map((a, i) => html`<li key=${i}><span>${AWN[a.type] || a.type}${a.period ? " · " + a.period : ""}</span><b>${a.winner || (a.team || []).join(", ")}</b></li>`)}</ul>` : "")}
      ${sec("Transfers", (S.transfers || []).length ? html`<ul class="anl">${S.transfers.map((t, i) => html`<li key=${i}><span>${t.date || ""} · ${t.type === "out" ? "Out" : "In"}</span><b>${t.player}</b></li>`)}</ul>` : "")}
      ${sec("Records", (S.records || []).length ? html`<ul class="anl">${S.records.map((r, i) => html`<li key=${i}><span>${r.title}</span><b>${r.value}</b></li>`)}</ul>` : "")}
      ${sec("Management", (S.management || []).length ? html`<ul class="anl">${S.management.map((m, i) => html`<li key=${i}><span>${m.name}</span><b>${m.role || ""}</b></li>`)}</ul>` : "")}
      ${sec("News", (S.news || []).length ? html`<ul>${S.news.slice(0, 8).map((n, i) => html`<li key=${i}>${n.date || ""} · ${n.title}</li>`)}</ul>` : "")}
      ${sec("Media", (S.media || []).filter(m => /^https:\/\//.test(m.url || "")).length ? html`<ul>${S.media.filter(m => /^https:\/\//.test(m.url || "")).map((m, i) => html`<li key=${i}><a href=${m.url} target="_blank" rel="noopener noreferrer" data-video="1">${m.title || m.url} ↗</a></li>`)}</ul>` : "")}
    </div></div>`;
}
function Seasons() {
  const cur = useMemo(liveSeason, []), arch = (D.SEASONS || []).filter(x => x && x.id).sort((a, b) => String(b.id).localeCompare(String(a.id), undefined, { numeric: true }));
  const all = [cur, ...arch.filter(a => sid(a.id) !== cur.id)], h = decodeURIComponent(location.hash.split("~")[1] || "");
  const [k, setK] = useState(all.some(x => x.id === h) ? h : cur.id), S = all.find(x => x.id === k) || cur;
  const pick = id => { setK(id); history.replaceState(null, "", "#seasons~" + encodeURIComponent(id)); };
  const snap = async () => { const { live, ...o } = cur; try { await navigator.clipboard.writeText(JSON.stringify(o, null, 2)); C.toast("Season snapshot copied: paste it into SEASONS in js/data.js"); } catch (e) { C.toast("Couldn't copy: your browser blocked clipboard access"); } };
  return html`<main class="page"><${Hero} sm kick="CLUB" title="SEASON ARCHIVES"><p>Every season preserved: squad, results, table, transfers, awards, trophies, stats, management, news and media. Archived seasons are frozen and never overwritten.</p><//>
    <${Band} first><div class="stabs" role="tablist" aria-label="Seasons">${all.map(x => html`<button key=${x.id} role="tab" aria-selected=${x.id === S.id} class=${"btn sm " + (x.id === S.id ? "mag" : "o")} onClick=${() => pick(x.id)}>${x.name || x.id}${x.live ? " (live)" : ""}</button>`)}</div>
      ${arch.length ? "" : html`<p class="muted small">No archived seasons yet. When a season ends, management copies a snapshot into SEASONS so it is preserved.</p>`}
      <${SeasonView} key=${S.id} S=${S}/>
      ${S.live ? html`<p class="muted small"><button class="btn sm o" onClick=${snap}>Copy season snapshot</button> For management at the end of a season: copies this season's data to paste into SEASONS.</p>` : ""}<//></main>`;
}
PAGES.seasons = Seasons;

/* ================= 24. Season Wrapped ================= */
function wrapSlides(S, who) { // every slide comes from recorded data; slides without data are skipped
  const rs = S.results || [], st = S.stats || {}, out = [], w = rs.filter(r => r.for > r.against).length, d = rs.filter(r => r.for === r.against).length;
  if (who) { const p = st[who] || {}, aw = (S.awards || []).filter(a => a.winner === who || (a.team || []).includes(who)), tr = (S.trophies || []).filter(t => (t.squad || []).includes(who));
    out.push({ k: "YOUR " + (S.name || S.id).toUpperCase(), big: who, sub: "Season Wrapped" });
    [["apps", "appearances"], ["goals", "goals"], ["assists", "assists"], ["cleanSheets", "clean sheets"], ["saves", "saves"], ["potm", "Player of the Match awards"]].forEach(([k, t]) => typeof p[k] === "number" && p[k] > 0 && out.push({ k: "YOU RECORDED", big: String(p[k]), sub: t }));
    if (aw.length) out.push({ k: "AWARDS WON", big: String(aw.length), sub: aw.map(a => AW[a.type] || a.type).join(" · ") });
    if (tr.length) out.push({ k: "TROPHIES", big: String(tr.length), sub: tr.map(t => t.title).join(" · ") });
  } else {
    out.push({ k: "CHELSEA", big: (S.name || S.id).toUpperCase(), sub: "Season Wrapped" });
    if (rs.length) out.push({ k: "MATCHES PLAYED", big: String(rs.length), sub: `${w} won · ${d} drawn · ${rs.length - w - d} lost` });
    const cs = rs.filter(r => +r.against === 0).length; if (cs) out.push({ k: "CLEAN SHEETS", big: String(cs), sub: "matches without conceding" });
    let run = 0, longest = 0; [...rs].filter(r => C.toDate(r.date)).sort((a, b) => C.toDate(a.date) - C.toDate(b.date)).forEach(r => { run = r.for >= r.against ? run + 1 : 0; longest = Math.max(longest, run); });
    if (longest > 1) out.push({ k: "LONGEST UNBEATEN RUN", big: String(longest), sub: "matches" });
    if (rs.length) out.push({ k: "GOALS SCORED", big: String(rs.reduce((a, r) => a + (+r.for || 0), 0)), sub: `${rs.reduce((a, r) => a + (+r.against || 0), 0)} conceded` });
    const lead = (k, t) => { const v = Object.entries(st).filter(([, x]) => typeof x[k] === "number" && x[k] > 0).sort((a, b) => b[1][k] - a[1][k]); v[0] && out.push({ k: t, big: v[0][0], sub: `${v[0][1][k]} ${k === "apps" ? "appearances" : k === "potm" ? "POTM awards" : k === "cleanSheets" ? "clean sheets" : k}`, p: v[0][0] }); };
    lead("goals", "TOP SCORER"); lead("assists", "ASSIST KING"); lead("cleanSheets", "BEST GOALKEEPER"); lead("potm", "MOST POTM AWARDS");
    const mvp = (S.awards || []).find(a => a.type === "mvp" && a.winner); if (mvp) out.push({ k: "PLAYER OF THE SEASON", big: mvp.winner, sub: "Season MVP" });
    const hl = (S.media || []).filter(m => m.featured || m.category === "highlights"); if (hl.length) out.push({ k: "HIGHLIGHTS", big: String(hl.length), sub: hl.slice(0, 3).map(m => m.title).filter(Boolean).join(" · ") || "videos on Chelsea TV" });
    const bw = rs.filter(r => r.for > r.against).sort((a, b) => (b.for - b.against) - (a.for - a.against))[0]; if (bw) out.push({ k: "BIGGEST WIN", big: `${bw.for}–${bw.against}`, sub: "v " + C.clubName(bw.opponent) });
    if ((S.trophies || []).length) out.push({ k: "TROPHIES WON", big: String(S.trophies.length), sub: S.trophies.map(t => t.title).join(" · ") });
    if ((S.awards || []).length) out.push({ k: "AWARDS GIVEN", big: String(S.awards.length), sub: "" });
    const tin = (S.transfers || []).filter(t => t.type === "in").length; if (tin) out.push({ k: "NEW SIGNINGS", big: String(tin), sub: "" });
  }
  if (out.length > 1) out.push({ k: "THANK YOU", big: "CHELSEA", sub: "See you next season" });
  return out;
}
async function wrapCard(sl, i, n) {
  await C.fonts(); const W = 1080, H = 1920, cv = document.createElement("canvas"); cv.width = W; cv.height = H; const ctx = cv.getContext("2d"); C.backdrop(ctx, W, H);
  C.txt(ctx, `${i + 1} / ${n}`, W - 80, 120, 30, "#9a9890", "right", 700); C.txt(ctx, sl.k, W / 2, 700, 44, "#5b8fff", "center", 800, 10);
  C.goldText(ctx, sl.big, W / 2, 900, C.fit(ctx, sl.big, 940, 220), "center"); if (sl.sub) C.txt(ctx, sl.sub, W / 2, 1010, C.fit(ctx, sl.sub, 940, 44), "#f3f1ea", "center", 700);
  await C.brandRow(ctx, W, H); return cv;
}
function Wrapped({ setJob }) {
  const cur = useMemo(liveSeason, []), all = [cur, ...(D.SEASONS || []).filter(x => x && x.id && sid(x.id) !== cur.id)];
  const [si, setSi] = useState(0), [who, setWho] = useState(""), S = all[si] || cur, slides = useMemo(() => wrapSlides(S, who), [si, who]);
  const [i, setI] = useState(0), [play, setPlay] = useState(C.fxOn()); useEffect(() => setI(0), [si, who]);
  useEffect(() => { if (!play || slides.length < 2) return; const t = setTimeout(() => i < slides.length - 1 ? setI(i + 1) : setPlay(false), 3500); return () => clearTimeout(t); }, [i, play, slides]);
  const sl = slides[i] || slides[0], ppl = [...new Set([...(S.squad || []), ...Object.keys(S.stats || {})])];
  return html`<main class="page"><${Hero} sm kick="CLUB" title="SEASON WRAPPED"><p>The season in story slides: built only from recorded results, stats, awards and trophies. Download any slide as a 1080×1920 story.</p><//>
    <${Band} first><div class="anctl"><label class="fl"><span>Season</span><select value=${si} onChange=${e => setSi(+e.target.value)}>${all.map((x, k) => html`<option key=${x.id} value=${k}>${x.name || x.id}</option>`)}</select></label>
      <label class="fl"><span>Wrapped for</span><select value=${who} onChange=${e => setWho(e.target.value)}><option value="">The whole club</option>${ppl.map(n => html`<option key=${n}>${n}</option>`)}</select></label></div>
    ${slides.length < 2 ? html`<${Empty} icon="chart" title="Not enough recorded data yet">Wrapped needs recorded results or stats for ${who || "this season"}. Nothing is made up.<//>` : html`
      <div class="wrp" aria-live="polite"><div class="wbars">${slides.map((_, k) => html`<span key=${k} class=${k < i ? "done" : k === i ? (play ? "on" : "done") : ""}></span>`)}</div>
        <div key=${si + who + i} class="wsl"><small>${sl.k}</small><b>${sl.big}</b>${sl.sub ? html`<p>${sl.sub}</p>` : ""}</div>
        <button class="wnav l" aria-label="Previous slide" onClick=${() => { setPlay(false); setI(Math.max(0, i - 1)); }}></button><button class="wnav r" aria-label="Next slide" onClick=${() => { setPlay(false); setI(Math.min(slides.length - 1, i + 1)); }}></button></div>
      <div class="btns wbtn"><button class="btn sm o" onClick=${() => { if (i >= slides.length - 1) setI(0); setPlay(!play); }}>${play ? "Pause" : "▶ Play"}</button>
        <button class="btn sm mag" onClick=${() => setJob({ title: "Wrapped slide", file: `chelsea-wrapped-${S.id}${who ? "-" + who : ""}-${i + 1}.png`.toLowerCase().replace(/[^a-z0-9.-]+/g, "-"), make: () => wrapCard(sl, i, slides.length) })}>Download slide</button></div>`}
    <//></main>`;
}
PAGES.wrapped = Wrapped;

/* ================= 25. Yearbook (printable / Save as PDF) ================= */
function printOnly(el) { if (!el) return; const r = document.createElement("div"); r.id = "printroot"; r.appendChild(el.cloneNode(true)); document.body.appendChild(r); document.body.classList.add("printing");
  const done = () => { document.body.classList.remove("printing"); r.remove(); removeEventListener("afterprint", done); }; addEventListener("afterprint", done); setTimeout(() => { print(); setTimeout(() => document.getElementById("printroot") && done(), 1500); }, 50); }
function Yearbook() {
  const cur = useMemo(liveSeason, []), all = [cur, ...(D.SEASONS || []).filter(x => x && x.id && sid(x.id) !== cur.id)], [si, setSi] = useState(0), S = all[si] || cur, ref = useRef(null);
  const H = D.HISTORY || {}, rs = S.results || [], w = rs.filter(r => r.for > r.against).length, d = rs.filter(r => r.for === r.against).length;
  const squad = (S.squad || []).map(n => C.byName[n] || C.FORMER.find(p => p.name === n) || { name: n, pos: "" }), hof = (D.HALL_OF_FAME || []).filter(h => h && h.name);
  const st = n => (S.stats || {})[n] || {}, awd = n => (S.awards || []).filter(a => a.winner === n || (a.team || []).includes(n));
  const posName = p => C.POS[p.pos] ? C.POS[p.pos].one : "";
  const moments = [...(S.moments || []), ...(H.timeline || []).filter(e => e && e.season && sid(e.season) === sid(S.id))].filter(e => e && e.title);
  const shots = [...(S.screenshots || []), ...rs.flatMap(r => r.screenshots || [])].filter(x => x && /^(assets\/|https:\/\/)/.test(x.src || "")).slice(0, 12);
  return html`<main class="page"><${Hero} sm kick="CLUB" title="YEARBOOK"><p>A printable yearbook for each season: the club, every squad member with their recorded stats and awards, results, honours and a signatures page. Print it or save it as a PDF.</p><//>
    <${Band} first><div class="anctl"><label class="fl"><span>Season</span><select value=${si} onChange=${e => setSi(+e.target.value)}>${all.map((x, k) => html`<option key=${x.id} value=${k}>${x.name || x.id}</option>`)}</select></label>
      <button class="btn sm mag" onClick=${() => printOnly(ref.current)}>Print / save as PDF</button></div>
    <article class="ybk" ref=${ref}>
      <section class="ycov"><img src=${C.TEAM.logo || "assets/crest.png"} alt="Chelsea crest"/><h2>CHELSEA</h2><p class="yk">YEARBOOK</p><p class="ys">${S.name || S.id}</p></section>
      ${(H.identity || H.philosophy || (H.values || []).length || H.founded) ? html`<section><h3>The club</h3>${H.founded ? html`<p><b>Founded:</b> ${C.fmtDate(H.founded)}${H.founder ? " by " + H.founder : ""}</p>` : ""}${H.identity ? html`<p>${H.identity}</p>` : ""}${H.philosophy ? html`<p>${H.philosophy}</p>` : ""}${(H.values || []).length ? html`<p><b>Values:</b> ${H.values.join(" · ")}</p>` : ""}</section>` : ""}
      <section><h3>The squad</h3>${squad.length ? html`<div class="ysq">${squad.map(p => { const s = st(p.name), a = awd(p.name), line = [["apps", "apps"], ["goals", "goals"], ["assists", "assists"], ["cleanSheets", "clean sheets"], ["potm", "POTM"]].filter(([k]) => typeof s[k] === "number").map(([k, t]) => s[k] + " " + t).join(" · ");
        return html`<div key=${p.name} class="ypl"><span class="yph">${p.photo ? html`<img src=${p.photo} alt=""/>` : p.name[0]}</span><div><b>${p.name}</b><small>${[p.number != null && "#" + p.number, posName(p)].filter(Boolean).join(" · ")}</small>${line ? html`<p>${line}</p>` : ""}${a.length ? html`<p class="yaw">🏅 ${a.map(x => AW[x.type] || x.type).join(", ")}</p>` : ""}</div></div>`; })}</div>` : html`<p class="nrc">No squad recorded.</p>`}</section>
      <section><h3>Season in numbers</h3>${rs.length ? html`<p>${rs.length} played · ${w} won · ${d} drawn · ${rs.length - w - d} lost · ${rs.reduce((x, r) => x + (+r.for || 0), 0)} scored · ${rs.reduce((x, r) => x + (+r.against || 0), 0)} conceded</p>
        <table class="ant"><tbody>${rs.map((r, k) => html`<tr key=${k}><td>${r.date || ""}</td><td>v ${C.clubName(r.opponent)}</td><td>${r.comp || ""}</td><td><b>${r.for}–${r.against}</b></td></tr>`)}</tbody></table>` : html`<p class="nrc">No results recorded for this season.</p>`}</section>
      ${(S.trophies || []).length || (S.awards || []).length ? html`<section><h3>Honours</h3>${(S.trophies || []).map((t, k) => html`<p key=${"t" + k}>🏆 <b>${t.title}</b>${t.date ? " · " + C.fmtDate(t.date) : ""}</p>`)}${(S.awards || []).map((a, k) => html`<p key=${"a" + k}>🏅 ${AW[a.type] || a.type}${a.period ? " (" + a.period + ")" : ""}: <b>${a.winner || (a.team || []).join(", ")}</b></p>`)}</section>` : ""}
      ${(S.management || []).length ? html`<section><h3>Management</h3><p>${S.management.map(m => m.name + (m.role ? " (" + m.role + ")" : "")).join(" · ")}</p></section>` : ""}
      ${(S.transfers || []).length ? html`<section><h3>Transfers</h3>${S.transfers.map((t, k) => html`<p key=${k}>${t.date || ""} · ${t.type === "out" ? "Left" : "Joined"}: <b>${t.player}</b></p>`)}</section>` : ""}
      ${(S.records || []).length ? html`<section><h3>Records</h3>${S.records.map((x, k) => html`<p key=${k}>${x.title}: <b>${x.value}</b></p>`)}</section>` : ""}
      ${moments.length ? html`<section><h3>Major moments</h3>${moments.map((e, k) => html`<p key=${k}>${e.date ? C.fmtDate(e.date) + " · " : ""}<b>${e.title}</b>${e.text ? ": " + e.text : ""}</p>`)}</section>` : ""}
      ${shots.length ? html`<section><h3>Screenshots</h3><div class="ysh">${shots.map((x, k) => html`<figure key=${k}><img src=${x.src} alt=${x.caption || "Screenshot"}/>${x.caption ? html`<figcaption>${x.caption}</figcaption>` : ""}</figure>`)}</div></section>` : ""}
      ${hof.length ? html`<section><h3>Hall of Fame</h3><p>${hof.map(h => h.name).join(" · ")}</p></section>` : ""}
      <section class="ysig"><h3>Signatures</h3><div>${Array.from({ length: Math.max(8, squad.length) }, (_, k) => html`<span key=${k}></span>`)}</div></section>
    </article><//></main>`;
}
PAGES.yearbook = Yearbook;

/* ================= 33. Collectible cards (free, just for fun: no purchases, no real-world value) ================= */
const RAR = { common: ["Squad", 60, "#8a95a8"], rare: ["Contributor", 25, "#5b8fff"], epic: ["Award winner", 11, "#b56bff"], legendary: ["Legend", 4, "#d6b25e"] };
function cardSet() { // a card's rarity comes only from recorded achievements, never from invented ratings
  const hof = new Set((D.HALL_OF_FAME || []).map(h => h.name)), tro = new Set(C.TROPHIES.flatMap(t => t.squad || [])), aw = {};
  (D.AWARDS || []).forEach(a => (a.winner ? [a.winner] : a.team || []).forEach(n => aw[n] = (aw[n] || 0) + 1));
  return C.PLAYERS.map(p => { const s = C.STATS[p.name] || {}, r = hof.has(p.name) || tro.has(p.name) ? "legendary" : aw[p.name] ? "epic" : (s.goals > 0 || s.assists > 0 || s.potm > 0 || s.cleanSheets > 0) ? "rare" : "common";
    return { id: p.name, p, r, why: r === "legendary" ? (hof.has(p.name) ? "Hall of Fame" : "Trophy winner") : r === "epic" ? `${aw[p.name]} award${aw[p.name] > 1 ? "s" : ""}` : r === "rare" ? "Recorded goal contributions" : "Chelsea squad" }; })
    .concat(C.PLAYERS.filter(p => C.captainOf(p.name) === "C").map(p => ({ id: p.name + "|captain", p, r: "epic", ed: "Captain edition", why: "Club captain" })))
    .concat((D.AWARDS || []).filter(a => AW[a.type] && a.winner && C.byName[a.winner]).map(a => ({ id: `${a.winner}|${a.type}|${a.period || a.season || ""}`, p: C.byName[a.winner], r: ["mvp", "golden_boot", "golden_glove"].includes(a.type) ? "legendary" : "epic", ed: AW[a.type] + " edition", why: [a.period, a.season].filter(Boolean).join(" · ") || AW[a.type] })));
}
const affil = p => [...(p.clubs || []).map(k => C.clubName(k)), ...(p.former || []).map(k => "Ex-" + C.clubName(k))].join(" · ");
const today = () => new Date().toLocaleDateString("en-CA");
async function cardPng(c) {
  await C.fonts(); const W = 630, H = 880, cv = document.createElement("canvas"); cv.width = W; cv.height = H; const ctx = cv.getContext("2d"), col = RAR[c.r][2];
  C.backdrop(ctx, W, H); ctx.strokeStyle = col; ctx.lineWidth = 14; ctx.strokeRect(7, 7, W - 14, H - 14);
  const im = c.p.photo ? await C.loadImg(c.p.photo) : null; ctx.save(); ctx.beginPath(); ctx.rect(40, 90, W - 80, 470); ctx.clip(); ctx.fillStyle = "#000"; ctx.fillRect(40, 90, W - 80, 470); if (im) C.cover(ctx, im, 40, 90, W - 80, 470, .5, .3); ctx.restore();
  C.txt(ctx, (c.ed || RAR[c.r][0]).toUpperCase(), 44, 62, 26, col, "left", 800, 6); if (affil(c.p)) C.txt(ctx, affil(c.p), W / 2, 785, C.fit(ctx, affil(c.p), W - 80, 22), "#9a9890", "center", 700); C.txt(ctx, c.p.number != null ? "#" + c.p.number : "", W - 44, 62, 30, "#f3f1ea", "right", 800);
  C.goldText(ctx, c.p.name.toUpperCase(), W / 2, 640, C.fit(ctx, c.p.name.toUpperCase(), W - 80, 76), "center");
  C.txt(ctx, C.POS[c.p.pos] ? C.POS[c.p.pos].one.toUpperCase() : "", W / 2, 690, 26, col, "center", 800, 6); C.txt(ctx, c.why, W / 2, 740, 24, "#cfccc2", "center", 600);
  C.txt(ctx, "CHELSEA · COLLECTIBLE", W / 2, 830, 20, "#9a9890", "center", 800, 6); return cv;
}
function Card({ c, have, onClick }) {
  const ref = useRef(null), tilt = e => { if (!C.fxOn() || !ref.current) return; const b = ref.current.getBoundingClientRect(), x = (e.clientX - b.left) / b.width - .5, y = (e.clientY - b.top) / b.height - .5;
    ref.current.style.setProperty("--rx", (-y * 14) + "deg"); ref.current.style.setProperty("--ry", (x * 14) + "deg"); ref.current.style.setProperty("--hx", (x + .5) * 100 + "%"); };
  if (!have) return html`<div class="ccard locked" aria-label="Not collected yet"><img class="cbk" src=${TEAM.logo} alt=""/><span>?</span></div>`;
  return html`<button ref=${ref} class=${"ccard r-" + c.r} onMouseMove=${tilt} onMouseLeave=${() => { if (ref.current) { ref.current.style.setProperty("--rx", "0deg"); ref.current.style.setProperty("--ry", "0deg"); } }} onClick=${onClick} aria-label=${`${c.p.name}, ${c.ed || RAR[c.r][0]} card`}>
    <span class="cph">${c.p.photo ? html`<img src=${c.p.photo} alt="" loading="lazy"/>` : c.p.name[0]}</span><small>${c.ed || RAR[c.r][0]}</small><b>${c.p.name}</b><em>${c.why}</em>${affil(c.p) ? html`<em class="caf">${affil(c.p)}</em>` : ""}${have > 1 ? html`<i>×${have}</i>` : ""}</button>`;
}
function Flip({ c, have }) {
  const [b, setB] = useState(false), s = C.STATS[c.p.name] || {}, rows = C.KEYS.filter(([k]) => typeof s[k] === "number");
  return html`<div class=${"cflipw" + (b ? " back" : "")}><div class="cfin"><div class="cfa"><${Card} c=${c} have=${have} onClick=${() => setB(true)}/></div>
    <button class=${"ccard cfb r-" + c.r} onClick=${() => setB(false)} aria-label="Turn card over"><small>Recorded stats</small>${rows.length ? rows.map(([k, t]) => html`<span key=${k} class="cst"><b>${s[k]}</b> ${t}</span>`) : html`<em>No stats recorded yet</em>`}${C.POS[c.p.pos] ? html`<em>${C.POS[c.p.pos].one}</em>` : ""}</button></div></div>
    <p class="muted small">Tap the card to turn it over.</p>`;
}
function Cards({ setJob }) {
  const set = useMemo(cardSet, []), [col, setCol] = useState(() => C.store.get("cfc:cards", { owned: {}, day: "" })), [pack, setPack] = useState(null), [view, setView] = useState(null), [flt, setFlt] = useState("all");
  const save = v => { setCol(v); C.store.set("cfc:cards", v); }, canOpen = col.day !== today();
  const draw = () => { const pool = set.flatMap(c => Array(RAR[c.r][1]).fill(c)); return Array.from({ length: Math.min(3, set.length) }, () => pool[Math.floor(Math.random() * pool.length)]); };
  const open = () => { if (!canOpen || !set.length) return; const got = draw(), owned = { ...col.owned }; got.forEach(c => owned[c.id] = (owned[c.id] || 0) + 1); save({ owned, day: today() }); setPack({ got, shown: 0 }); C.sfx("award"); };
  const n = set.filter(c => col.owned[c.id]).length, list = set.filter(c => flt === "all" || c.r === flt);
  return html`<main class="page"><${Hero} sm kick="CLUB" title="COLLECTIBLE CARDS"><p>Collect a card for every Chelsea player. Open one free pack of 3 every day. Rarity comes only from real achievements: recorded goal contributions, awards, trophies and the Hall of Fame. Just for fun: nothing is bought or sold, and cards have no real-world value.</p><//>
    <${Band} first>${!set.length ? html`<${Empty} icon="users" title="No players yet">Cards appear once the squad is listed.<//>` : html`
      <div class="ccbar"><div><b>${n} / ${set.length}</b> collected</div><button class="btn mag" disabled=${!canOpen} onClick=${open}>${canOpen ? "Open today's free pack" : "Next free pack tomorrow"}</button>
        <label class="fl"><span>Rarity</span><select value=${flt} onChange=${e => setFlt(e.target.value)}><option value="all">All</option>${Object.entries(RAR).map(([k, v]) => html`<option key=${k} value=${k}>${v[0]} (${set.filter(c => c.r === k).length})</option>`)}</select></label></div>
      <p class="muted small">${set.length} cards${set.some(c => c.ed) ? " including captain and award editions" : ""}. Odds per card: ${Object.entries(RAR).filter(([k]) => set.some(c => c.r === k)).map(([k, v]) => { const tot = set.reduce((a, c) => a + RAR[c.r][1], 0), w = set.filter(c => c.r === k).length * v[1]; return `${v[0]} ${Math.round(w / tot * 100)}%`; }).join(" · ")}. Your collection is saved in this browser only.</p>
      <div class="cgrid">${list.map(c => html`<${Card} key=${c.id} c=${c} have=${col.owned[c.id] || 0} onClick=${() => setView(c)}/>`)}</div>`}<//>
    ${pack && html`<${C.Modal} onClose=${() => setPack(null)} label="Pack opening" render=${cl => html`<div class="cpack"><button class="x" onClick=${cl} aria-label="Close">✕</button><h2>Today's pack</h2>
      <div class="cpk">${pack.got.map((c, k) => k < pack.shown ? html`<div key=${k} class="cflip"><${Card} c=${c} have=${1} onClick=${() => {}}/></div>` : html`<button key=${k} class="ccard back" aria-label="Reveal card" onClick=${() => { C.sfx("award"); setPack({ ...pack, shown: Math.max(pack.shown, k + 1) }); }}><span>CFC</span></button>`)}</div>
      ${pack.shown >= pack.got.length ? html`<button class="btn sm o" onClick=${cl}>Add to album</button>` : html`<p class="muted small">Tap each card to reveal it.</p>`}</div>`}/>`}
    ${view && html`<${C.Modal} onClose=${() => setView(null)} label=${view.p.name + " card"} render=${cl => html`<div class="cpack"><button class="x" onClick=${cl} aria-label="Close">✕</button><${Flip} c=${view} have=${col.owned[view.id]}/>
      <div class="btns"><a class="btn sm o" href=${"#" + C.slug(view.p.name)}>Player profile</a><button class="btn sm mag" onClick=${() => setJob({ title: "Collectible card", file: `chelsea-card-${C.slug(view.p.name)}.png`, make: () => cardPng(view) })}>Download card</button></div></div>`}/>`}</main>`;
}
PAGES.cards = Cards;

/* ================= 32. Minigames (free; high scores stay in this browser) ================= */
const best = (k, v) => { const b = C.store.get("cfc:games", {}); if (v != null && v > (b[k] || 0)) { b[k] = v; C.store.set("cfc:games", b); } return b[k] || 0; };
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const DIFF = { easy: ["Easy", .25], normal: ["Normal", .45], hard: ["Hard", .65] };
function useMeter(on, speed = 1.6) { // value 0..1 bouncing while `on`
  const [v, setV] = useState(0); useEffect(() => { if (!on) return; let raf, t0 = performance.now(); const f = n => { const x = ((n - t0) / 1000 * speed) % 2; setV(x > 1 ? 2 - x : x); raf = requestAnimationFrame(f); }; raf = requestAnimationFrame(f); return () => cancelAnimationFrame(raf); }, [on]); return v;
}
const Diff = ({ d, set, lock }) => html`<label class="fl gd"><span>Difficulty</span><select value=${d} disabled=${lock} onChange=${e => set(e.target.value)}>${Object.entries(DIFF).map(([k, v]) => html`<option key=${k} value=${k}>${v[0]}</option>`)}</select></label>`;
const ZN = ["Top left", "Top centre", "Top right", "Bottom left", "Bottom centre", "Bottom right"];
function Penalties() { // aim → power meter → timing meter; keeper reach depends on difficulty
  const [d, setD] = useState("normal"), [k, setK] = useState([]), [stage, setStage] = useState("aim"), [z, setZ] = useState(null), [pw, setPw] = useState(0), [msg, setMsg] = useState(null);
  const mP = useMeter(stage === "power", 1.4), mT = useMeter(stage === "timing", 2.2), done = k.length >= 5, goals = k.filter(Boolean).length;
  const shoot = tm => { const acc = 1 - Math.abs(tm - .5) * 2, dive = Math.floor(Math.random() * 6), reach = DIFF[d][1];
    let g, why; if (pw > .92) { g = false; why = "Over the bar!"; } else if (pw < .25) { g = false; why = "Too soft: easy save."; } else if (acc < .35) { g = false; why = "Mistimed: wide of the post."; }
    else { const close = dive === z || (dive % 3 === z % 3 && Math.random() < reach); g = !close || (acc > .9 && pw > .7); why = g ? (dive === z ? "Unstoppable: past the dive!" : "GOAL!") : "Saved by the keeper!"; }
    const nk = [...k, g]; setK(nk); setMsg({ g, why, dive }); setStage("aim"); setZ(null); C.sfx(g ? "success" : "error"); if (nk.length === 5) best("pens_" + d, nk.filter(Boolean).length); };
  const act = () => { if (stage === "power") { setPw(mP); setStage("timing"); } else if (stage === "timing") shoot(mT); };
  return html`<section class="panel game"><h3>Penalty shootout</h3><${Diff} d=${d} set=${setD} lock=${k.length > 0 && !done}/><p class="muted small">1 pick a corner · 2 stop the power bar · 3 stop the timing bar in the middle. Best (${DIFF[d][0]}): ${best("pens_" + d)}/5</p>
    <div class="goal6" aria-live="polite">${ZN.map((n, i) => html`<button key=${n} class=${"gz" + (z === i ? " aim" : "") + (msg && msg.dive === i && stage === "aim" ? " dive" : "")} disabled=${done || stage !== "aim"} onClick=${() => { setZ(i); setMsg(null); setStage("power"); }} aria-label=${"Aim " + n}></button>`)}</div>
    ${stage !== "aim" && html`<div class="meters"><div class="meter"><span>Power</span><i style=${{ width: (stage === "power" ? mP : pw) * 100 + "%" }} class=${(stage === "power" ? mP : pw) > .92 ? "hot" : ""}></i></div>
      ${stage === "timing" && html`<div class="meter tm"><span>Timing</span><b></b><i class="dot" style=${{ left: mT * 100 + "%" }}></i></div>`}<button class="btn sm mag" onClick=${act}>${stage === "power" ? "Set power" : "Shoot!"}</button></div>`}
    ${msg && html`<p class=${msg.g ? "gok" : "gno"}>${msg.why}</p>`}
    <div class="pens">${Array.from({ length: 5 }, (_, i) => html`<span key=${i} class=${i < k.length ? (k[i] ? "g" : "m") : ""}></span>`)}</div>
    ${done && html`<p><b>${goals}/5</b> <button class="btn sm o" onClick=${() => { setK([]); setMsg(null); }}>Again</button></p>`}</section>`;
}
function FreeKick() { // direction + curve + power; a wall (size by difficulty) and corner targets
  const [d, setD] = useState("normal"), [dir, setDir] = useState(0), [cur, setCur] = useState(0), [st, setSt] = useState("set"), [pw, setPw] = useState(0), [shots, setShots] = useState([]), [anim, setAnim] = useState(null);
  const m = useMeter(st === "power", 1.3), wallN = { easy: 2, normal: 3, hard: 4 }[d], wallX = { easy: 0, normal: -0.1, hard: -0.15 }[d], done = shots.length >= 5;
  const fire = () => { const p = m; setPw(p); setSt("fly"); // ball ends at x (−1..1 across goal), apex height from power
    const endX = dir + cur * .45, endY = .15 + p * .95, wallHalf = wallN * .09, atWallX = dir + cur * .12, h = endY * .55;
    const blocked = Math.abs(atWallX - wallX) < wallHalf && h < .42, inGoal = Math.abs(endX) <= 1 && endY <= 1, corner = inGoal && Math.abs(endX) > .8 && endY > .7, saved = inGoal && !corner && Math.abs(endX) < DIFF[d][1] + .15;
    const pts = blocked || saved || !inGoal ? 0 : corner ? 3 : 1, why = blocked ? "Blocked by the wall" : endY > 1 ? "Over the bar" : Math.abs(endX) > 1 ? "Wide" : saved ? "Saved by the keeper" : corner ? "Top corner! +3" : "Goal! +1";
    setAnim({ endX, endY, blocked, t: 0 }); setTimeout(() => { const ns = [...shots, pts]; setShots(ns); setAnim(a => a && { ...a, why, pts }); setSt("set"); C.sfx(pts ? "success" : "error"); if (ns.length === 5) best("fk_" + d, ns.reduce((a, b) => a + b, 0)); }, 900); };
  const bx = a => 150 + (a.blocked ? (dir + cur * .12) : a.endX) * 110, by = a => a.blocked ? 150 : 128 - a.endY * 88;
  return html`<section class="panel game"><h3>Free-kick challenge</h3><${Diff} d=${d} set=${setD} lock=${shots.length > 0 && !done}/><p class="muted small">Aim, add curve, then stop the power bar. Top corners score 3. Best (${DIFF[d][0]}): ${best("fk_" + d)}</p>
    <svg viewBox="0 0 300 200" class="fkv" role="img" aria-label="Free kick view"><rect width="300" height="200" fill="#0c2a14"/><rect x="40" y="40" width="220" height="90" fill="none" stroke="#fff" stroke-width="3"/>
      <rect x="40" y="40" width="40" height="36" class="fkt"/><rect x="220" y="40" width="40" height="36" class="fkt"/>
      <rect x=${150 - (DIFF[d][1] + .15) * 110} y="118" width=${(DIFF[d][1] + .15) * 220} height="12" class="fkk"/>${Array.from({ length: wallN }, (_, i) => html`<rect key=${i} x=${150 + wallX * 110 - wallN * 10 + i * 20 + 2} y="112" width="16" height="44" rx="6" class="fkw"/>`)}
      ${!anim || st !== "fly" ? html`<line x1="150" y1="185" x2=${150 + (dir + cur * .45) * 110} y2="85" class="fkaim"/>` : ""}
      <circle cx=${anim && st === "fly" ? undefined : 150} cy="185" r="6" fill="#fff" class=${anim && st === "fly" ? "fkb fly" : "fkb"} style=${anim && st === "fly" ? { "--tx": bx(anim) - 150 + "px", "--ty": by(anim) - 185 + "px", "--cx": cur * 40 + "px" } : {}}/>
    </svg>
    <div class="fkc"><label>Direction<input type="range" min="-1" max="1" step="0.05" value=${dir} disabled=${st !== "set" || done} onInput=${e => setDir(+e.target.value)}/></label><label>Curve<input type="range" min="-1" max="1" step="0.05" value=${cur} disabled=${st !== "set" || done} onInput=${e => setCur(+e.target.value)}/></label></div>
    ${st === "power" ? html`<div class="meters"><div class="meter"><span>Power</span><i style=${{ width: m * 100 + "%" }}></i></div><button class="btn sm mag" onClick=${fire}>Strike!</button></div>`
      : !done && st === "set" ? html`<button class="btn sm mag" onClick=${() => { setAnim(null); setSt("power"); }}>Take free kick (${shots.length + 1}/5)</button>` : ""}
    ${anim && anim.why && html`<p class=${anim.pts ? "gok" : "gno"}>${anim.why}</p>`}
    ${done && html`<p><b>${shots.reduce((a, b) => a + b, 0)} points</b> <button class="btn sm o" onClick=${() => { setShots([]); setAnim(null); }}>Again</button></p>`}</section>`;
}
function Keeper() { // a striker shapes to shoot (the hint is honest only some of the time), then you must react in time
  const [d, setD] = useState("normal"), [st, setSt] = useState("idle"), [hint, setHint] = useState(null), [shot, setShot] = useState(null), [streak, setStreak] = useState(0), [res, setRes] = useState(null), tm = useRef(null), t0 = useRef(0);
  const win = { easy: 1300, normal: 900, hard: 650 }[d], honest = { easy: .8, normal: .65, hard: .5 }[d];
  const start = () => { const z = Math.floor(Math.random() * 6), h = Math.random() < honest ? z : Math.floor(Math.random() * 6); setShot(z); setHint(h); setRes(null); setSt("tell");
    tm.current = setTimeout(() => { setSt("shot"); t0.current = performance.now(); tm.current = setTimeout(() => end(null), win); }, 900 + Math.random() * 700); };
  const end = pick => { clearTimeout(tm.current); setSt("idle"); if (pick === null) { setRes({ ok: false, why: "Too slow!" }); setStreak(0); C.sfx("error"); return; }
    setShot(s => { const ok = pick === s; setRes({ ok, why: ok ? `Saved! (${Math.round(performance.now() - t0.current)} ms)` : "Wrong way!" }); setStreak(x => { const n = ok ? x + 1 : 0; best("gk_" + d, n); return n; }); C.sfx(ok ? "success" : "error"); return s; }); };
  useEffect(() => () => clearTimeout(tm.current), []);
  return html`<section class="panel game"><h3>Goalkeeper challenge</h3><${Diff} d=${d} set=${v => { setD(v); setStreak(0); }} lock=${st !== "idle"}/><p class="muted small">Watch the striker's body shape, then dive to the right zone before the ball arrives. The hint can be a dummy. Streak ${streak} · Best (${DIFF[d][0]}): ${best("gk_" + d)}</p>
    <div class="goal6 gk">${ZN.map((n, i) => html`<button key=${n} class=${"gz" + (st === "tell" && hint === i ? " hint" : "") + (st === "shot" && shot === i ? " ball" : "") + (res && shot === i && st === "idle" ? (res.ok ? " scored" : " saved") : "")} disabled=${st !== "shot" && st !== "tell"} onClick=${() => st === "shot" ? end(i) : (clearTimeout(tm.current), setSt("idle"), setRes({ ok: false, why: "Dived too early!" }), setStreak(0))} aria-label=${"Dive " + n}></button>`)}</div>
    <p class="muted small" aria-live="assertive">${st === "tell" ? "Striker is shaping up… (glow = where he's looking)" : st === "shot" ? "SHOT! Dive now!" : ""}</p>
    ${res && html`<p class=${res.ok ? "gok" : "gno"}>${res.why}</p>`}${st === "idle" && html`<button class="btn sm mag" onClick=${start}>${res ? "Next shot" : "Face a shot"}</button>`}</section>`;
}
function Guess() {
  const pool = C.PLAYERS.filter(p => p.pos !== "TBC"), [d, setD] = useState("normal"), [r, setR] = useState(null), [score, setScore] = useState(0), [n, setN] = useState(0), [pick, setPick] = useState(null);
  const round = () => { const src = d === "hard" ? pool : pool.filter(p => p.photo); if (src.length < 4) return null; const o = shuffle(src).slice(0, 4); return { a: o[0], opts: shuffle(o) }; };
  useEffect(() => { setR(round()); setN(0); setScore(0); setPick(null); }, [d]);
  if (!r) return html`<section class="panel game"><h3>Guess the player</h3><${Diff} d=${d} set=${setD}/><p class="nrc">Needs at least 4 players${d === "hard" ? "" : " with photos"}.</p></section>`;
  const clues = p => [C.POS[p.pos] && "Position: " + C.POS[p.pos].one, (p.secondary || []).length && "Can also play: " + p.secondary.map(x => C.POS[x] ? C.POS[x].one : x).join(", "), (p.clubs || []).length && "Also at: " + p.clubs.map(k => C.clubName(k)).join(", "), (p.former || []).length && "Previously: " + p.former.map(k => C.clubName(k)).join(", "), p.joined && "Joined Chelsea: " + C.fmtDate(p.joined), p.number != null && "Shirt number: " + p.number].filter(Boolean);
  const answer = p => { if (pick) return; setPick(p.name); const ok = p.name === r.a.name; if (ok) setScore(score + 1); C.sfx(ok ? "success" : "error"); };
  const next = () => { if (n + 1 >= 10) { best("guess_" + d, score); setN(10); return; } setN(n + 1); setPick(null); setR(round()); };
  if (n >= 10) return html`<section class="panel game"><h3>Guess the player</h3><p><b>${score}/10</b> · Best (${DIFF[d][0]}): ${best("guess_" + d)}</p><button class="btn sm o" onClick=${() => { setN(0); setScore(0); setPick(null); setR(round()); }}>Play again</button></section>`;
  const cl = clues(r.a).slice(0, d === "easy" ? 0 : d === "normal" ? 1 : 3);
  return html`<section class="panel game"><h3>Guess the player</h3><${Diff} d=${d} set=${setD} lock=${n > 0}/><p class="muted small">Round ${n + 1}/10 · Score ${score} · Best ${best("guess_" + d)}</p>
    ${d !== "hard" || pick ? html`<div class=${"gimg " + d + (pick ? " shown" : "")}>${r.a.photo ? html`<img src=${r.a.photo} alt=${pick ? r.a.name : "Mystery player"}/>` : ""}</div>` : ""}
    ${cl.length ? html`<ul class="gcl">${cl.map(c => html`<li key=${c}>${c}</li>`)}</ul>` : ""}
    <div class="gopts">${r.opts.map(p => html`<button key=${p.name} class=${"btn sm " + (pick ? (p.name === r.a.name ? "mag" : p.name === pick ? "bad" : "o") : "o")} onClick=${() => answer(p)}>${p.name}</button>`)}</div>
    ${pick && html`<button class="btn sm" onClick=${next}>${n === 9 ? "Finish" : "Next →"}</button>`}</section>`;
}
const TCAT = { all: "All", chelsea: "Chelsea", competitive: "Competitive", rf24: "RF24" };
function quizQs(cat) { // confirmed TRIVIA plus Chelsea questions generated straight from recorded data
  const q = (D.TRIVIA || []).filter(t => t && t.q && (t.options || []).length > 1 && t.options[t.answer] != null).map(t => ({ q: t.q, o: t.options, a: t.answer, c: TCAT[t.category] ? t.category : "chelsea", src: t.source }));
  const opts = (right, wrong) => { const o = shuffle([right, ...shuffle([...new Set(wrong.filter(x => x !== right))]).slice(0, 3)]); return { o, a: o.indexOf(right), c: "chelsea" }; };
  const names = C.PLAYERS.map(p => p.name);
  C.PLAYERS.filter(p => C.POS[p.pos] && p.pos !== "TBC").forEach(p => q.push({ q: `What position does ${p.name} play?`, ...opts(C.POS[p.pos].one, Object.values(C.POS).map(x => x.one)) }));
  const lu = C.D.LINEUP; if (lu && lu.formation) q.push({ q: "Which formation is the official Starting 7 in?", ...opts(lu.formation, Object.keys(C.FORMATIONS)) });
  const top = Object.entries(C.STATS).filter(([, s]) => s && s.goals > 0).sort((a, b) => b[1].goals - a[1].goals); if (top[0] && (!top[1] || top[1][1].goals < top[0][1].goals)) q.push({ q: "Who is Chelsea's top recorded scorer?", ...opts(top[0][0], names) });
  return shuffle(q.filter(x => cat === "all" || x.c === cat)).slice(0, 10);
}
function Quiz() {
  const [cat, setCat] = useState("all"), [qs, setQs] = useState(() => quizQs("all")), [i, setI] = useState(0), [sc, setSc] = useState(0), [pick, setPick] = useState(null);
  const reset = c => { setCat(c); setQs(quizQs(c)); setI(0); setSc(0); setPick(null); };
  const head = html`<h3>Chelsea quiz</h3><label class="fl gd"><span>Category</span><select value=${cat} onChange=${e => reset(e.target.value)}>${Object.entries(TCAT).map(([k, v]) => html`<option key=${k} value=${k}>${v}</option>`)}</select></label>`;
  if (qs.length < 3) return html`<section class="panel game">${head}<p class="nrc">Not enough confirmed facts in this category yet. Management adds them to TRIVIA (with a source).</p></section>`;
  if (i >= qs.length) return html`<section class="panel game">${head}<p><b>${sc}/${qs.length}</b> · Best: ${best("quiz_" + cat, sc)}</p><button class="btn sm o" onClick=${() => reset(cat)}>New quiz</button></section>`;
  const Q = qs[i], go = k => { if (pick != null) return; setPick(k); if (k === Q.a) setSc(sc + 1); C.sfx(k === Q.a ? "success" : "error"); };
  return html`<section class="panel game">${head}<p class="muted small">Question ${i + 1}/${qs.length} · Score ${sc}</p><p class="qq">${Q.q}</p>
    <div class="gopts">${Q.o.map((o, k) => html`<button key=${k} class=${"btn sm " + (pick != null ? (k === Q.a ? "mag" : k === pick ? "bad" : "o") : "o")} onClick=${() => go(k)}>${o}</button>`)}</div>
    ${pick != null && Q.src ? html`<p class="muted small">Source: ${Q.src}</p>` : ""}${pick != null && html`<button class="btn sm" onClick=${() => { setI(i + 1); setPick(null); }}>${i === qs.length - 1 ? "Finish" : "Next →"}</button>`}</section>`;
}
function Games() {
  return html`<main class="page"><${Hero} sm kick="CLUB" title="MINIGAMES"><p>Penalty shootout, free kicks, goalkeeper challenge, guess the player and the Chelsea quiz. Free to play: no accounts, no prizes, no money.</p><//>
    <${Band} first><p class="muted small gls"><b>Local high scores</b> are saved in this browser only and are never shown as a shared leaderboard. Shared leaderboards will need fan accounts (Supabase), coming with fan profiles.</p>
      <div class="games"><${Penalties}/><${FreeKick}/><${Keeper}/><${Guess}/><${Quiz}/></div><//></main>`;
}
PAGES.games = Games;

/* ================= Kit renderer: jersey modelled + rendered in Blender (shade + trim mask), tinted here ================= */
const KIT_IMG = side => ({ shade: `assets/blender/jersey-${side}-shade.webp`, mask: `assets/blender/jersey-${side}-mask.webp` });
const DEFKIT = { colors: ["#034694", "#d6b25e"] }; // club colours (not a product)
const kitCache = {};
async function kitCanvas({ colors = DEFKIT.colors, side = "front", name = "", number = "", size = 320 }) {
  const key = [colors.join(), side, name, number, size].join("|"); if (kitCache[key]) return kitCache[key];
  const I = KIT_IMG(side), [sh, mk] = await Promise.all([C.loadImg(I.shade), C.loadImg(I.mask)]); if (!sh) return null;
  const cv = document.createElement("canvas"); cv.width = cv.height = size; const ctx = cv.getContext("2d");
  const paint = (col, img) => { const t = document.createElement("canvas"); t.width = t.height = size; const x = t.getContext("2d"); x.fillStyle = col; x.fillRect(0, 0, size, size);
    x.globalCompositeOperation = "multiply"; x.drawImage(sh, 0, 0, size, size); x.globalCompositeOperation = "destination-in"; x.drawImage(img, 0, 0, size, size); return t; };
  ctx.drawImage(paint(colors[0] || DEFKIT.colors[0], sh), 0, 0);
  if (mk) { const m = document.createElement("canvas"); m.width = m.height = size; const mx = m.getContext("2d"); mx.drawImage(mk, 0, 0, size, size); // white = trim
    const d = mx.getImageData(0, 0, size, size); for (let i = 0; i < d.data.length; i += 4) { d.data[i + 3] = d.data[i]; } mx.putImageData(d, 0, 0); ctx.drawImage(paint(colors[1] || DEFKIT.colors[1], m), 0, 0); }
  if (side === "back" && (name || number !== "")) { ctx.fillStyle = colors[2] || "#ffffff"; ctx.textAlign = "center"; ctx.font = `900 ${size * .07}px "Saira Condensed", Impact, sans-serif`;
    if (name) ctx.fillText(String(name).toUpperCase().slice(0, 14), size / 2, size * .36); if (number !== "") { ctx.font = `900 ${size * .26}px "Saira Condensed", Impact, sans-serif`; ctx.fillText(String(number), size / 2, size * .62); } }
  return (kitCache[key] = cv);
}
function KitImg({ alt, ...o }) { const [u, setU] = useState(null); useEffect(() => { let on = true; kitCanvas(o).then(cv => on && cv && setU(cv.toDataURL())); return () => { on = false; }; }, [JSON.stringify(o)]);
  return u ? html`<img class="kitimg" src=${u} alt=${alt || ""}/>` : html`<span class="kitimg kitph" aria-hidden="true"></span>`; }
const curKit = () => (D.KITS || []).find(k => k.current && (k.colors || []).length) || DEFKIT;

/* ================= 17. Virtual dressing room ================= */
function DressingRoom({ open }) {
  const ppl = C.PLAYERS, [opening, setOpening] = useState(null), [list, setList] = useState(false), kit = curKit(), scroller = useRef(null);
  const pick = p => { if (!C.fxOn()) return open(p); setOpening(p.name); C.sfx("click"); setTimeout(() => { setOpening(null); open(p); }, 650); };
  useEffect(() => { const el = scroller.current; if (!el || !C.fxOn()) return; const f = () => { const r = el.scrollLeft / Math.max(1, el.scrollWidth - el.clientWidth); el.style.setProperty("--pan", r); }; el.addEventListener("scroll", f, { passive: true }); f(); return () => el.removeEventListener("scroll", f); }, []);
  return html`<main class="page"><${Hero} sm kick="CLUB" title="DRESSING ROOM"><p>Every player's locker, with their shirt, position and club badges. Open a locker to see the player's full profile.</p><//>
    <${Band} first><div class="btns drtop"><button class="btn sm o" aria-pressed=${list} onClick=${() => setList(!list)}>${list ? "Show lockers" : "Quick list"}</button><a class="btn sm o" href="#roster">Full roster</a></div>
    ${!ppl.length ? html`<${Empty} icon="users" title="No players yet">Lockers appear once the squad is listed.<//>` : list ? html`<ul class="drlist">${ppl.map(p => html`<li key=${p.name}><button class="btn sm o" onClick=${() => open(p)}>${p.number != null ? "#" + p.number + " " : ""}${p.name}</button> <small class="muted">${C.POS[p.pos] ? C.POS[p.pos].one : ""}</small></li>`)}</ul>` : html`
      <div class="droom hasbg" ref=${scroller}><div class="drwall"></div><div class="drlights" aria-hidden="true"></div>
        <div class="drrow">${ppl.map(p => html`<button key=${p.name} class=${"locker" + (opening === p.name ? " opening" : "")} onClick=${() => pick(p)} aria-label=${`Open ${p.name}'s locker`}>
          <span class="lname">${p.name}</span><span class="lin"><span class="lav">${p.photo ? html`<img src=${p.photo} alt="" loading="lazy"/>` : p.name[0]}</span>
            <${KitImg} colors=${kit.colors} side="back" name=${p.name} number=${p.number != null ? p.number : ""} size=${240} alt=${`${p.name} shirt`}/>
            <span class="lpos">${p.pos !== "TBC" && C.POS[p.pos] ? C.POS[p.pos].one : "TBC"}</span><span class="lbad">${(p.clubs || []).slice(0, 3).map(k => html`<${C.Badge} key=${k} k=${k}/>`)}</span></span>
          <span class="ldoor" aria-hidden="true"><i></i></span></button>`)}</div><div class="drbench" aria-hidden="true"></div></div>
      <p class="muted small">Scroll sideways to walk along the lockers. Prefer a list? Use Quick list.</p>`}<//></main>`;
}
PAGES["dressing-room"] = DressingRoom;

/* ================= 18. Club headquarters: every room opens a real feature ================= */
const ROOMS = [["dressing-room", "Dressing room", "Lockers for every player", "👕"], ["management", "Manager's office", "Staff and management", "🗂️"], ["news", "Press room", "News and announcements", "🎙️"],
  ["live", "Match tunnel", "Match centre and live scores", "🏟️"], ["broadcast-studio", "Broadcast studio", "Overlays and commentary", "📺"], ["trophies", "Trophy vault", "The trophy cabinet", "🏆"],
  ["history", "Club museum", "History and timeline", "🏛️"], ["lineup", "Virtual dugout", "The official Starting 7", "🪑"], ["tactics", "Training ground", "Tactical lab and formations", "⚽"],
  ["kits", "Kit showroom", "Kits and jersey previews", "🧥"], ["tv", "Stadium jumbotron", "Chelsea TV", "📡"], ["stadium", "Stadium tour", "Fly around the ground in 3D", "🚁"], ["games", "Members lounge", "Minigames, cards and the quiz", "🛋️"]];
const HQART = { kits: "assets/blender/hq-kit.webp", "dressing-room": "assets/blender/dressing-room.webp", live: "assets/blender/hq-stadium.webp", trophies: "assets/blender/trophy-cup.webp", tv: "assets/blender/hq-stadium.webp", stadium: "assets/blender/hq-stadium.webp" };
const HQOBJ = { management: "office", news: "press", "broadcast-studio": "broadcast", history: "museum", lineup: "dugout", tactics: "training", games: "lounge" };
for (const k in HQOBJ) HQART[k] = "assets/blender/hq-" + HQOBJ[k] + ".webp";
function HQ() {
  const [hover, setHover] = useState(null);
  return html`<main class="page"><${Hero} sm kick="CLUB" title="CLUB HQ"><p>Walk the Chelsea headquarters. Every room opens a real part of the site.</p><//>
    <${Band} first><div class="hqmap" role="list">${ROOMS.map(([r, t, d, ic], i) => html`<a key=${r} role="listitem" href=${"#" + r} class=${"hqroom" + (hover === r ? " on" : "")} style=${{ "--i": i }} onMouseEnter=${() => setHover(r)} onMouseLeave=${() => setHover(null)} onFocus=${() => setHover(r)} onBlur=${() => setHover(null)}>
      <span class=${"hqart" + (HQOBJ[r] || r === "trophies" ? " obj" : "")} aria-hidden="true" style=${HQART[r] ? (HQOBJ[r] || r === "trophies" ? { backgroundImage: `url(${HQART[r]}),radial-gradient(55% 70% at 50% 60%,rgba(80,130,255,.45),transparent 70%),linear-gradient(180deg,#06215f,#020d2b)` } : { backgroundImage: `url(${HQART[r]})` }) : null}>${HQART[r] ? "" : html`<i>${ic}</i>`}</span><b>${t}</b><small>${d}</small></a>`)}</div><//></main>`;
}
PAGES.hq = HQ;

/* ================= 26. Kit showroom (only real kits from KITS; previews in club colours are labelled) ================= */
const okLink = u => /^https:\/\/(www\.)?roblox\.com\//.test(u || "") ? u : "";
function Kits({ setJob }) {
  const kits = (D.KITS || []).filter(k => k && k.name), cur = kits.filter(k => k.current), prev = kits.filter(k => !k.current);
  const [sel, setSel] = useState(cur[0] || kits[0] || null), [side, setSide] = useState("front"), [nm, setNm] = useState(""), [no, setNo] = useState(""), [spin, setSpin] = useState(false);
  const colors = sel && (sel.colors || []).length ? sel.colors : DEFKIT.colors, flip = () => { if (C.fxOn()) { setSpin(true); setTimeout(() => { setSide(s => s === "front" ? "back" : "front"); setSpin(false); }, 260); } else setSide(s => s === "front" ? "back" : "front"); };
  const grp = okLink(C.TEAM.robloxGroup);
  const card = k => html`<button key=${k.id || k.name} class=${"kitc" + (sel === k ? " on" : "")} onClick=${() => setSel(k)} aria-pressed=${sel === k}>${k.image && /^(assets\/|https:\/\/)/.test(k.image) ? html`<img src=${k.image} alt=""/>` : html`<${KitImg} colors=${k.colors && k.colors.length ? k.colors : DEFKIT.colors} side="front" size=${200}/>`}<b>${k.name}</b><small>${k.season || ""}</small></button>`;
  return html`<main class="page"><${Hero} sm kick="CLUB" title="KIT SHOWROOM"><p>Chelsea's kits under the lights, with a shirt preview for any name and number. Only real kits are listed; nothing here is for sale.</p><//>
    <${Band} first><div class="kitg"><section class="kitstage"><div class="kitlight" aria-hidden="true"></div><div class=${"kitspin" + (spin ? " sp" : "")}><${KitImg} colors=${colors} side=${side} name=${side === "back" ? nm : ""} number=${side === "back" ? no : ""} size=${520} alt=${(sel ? sel.name : "Club colours") + " " + side}/></div>
        <div class="btns kitbtn"><button class="btn sm o" onClick=${flip}>${side === "front" ? "Turn around ↻" : "Show front ↺"}</button><button class="btn sm mag" onClick=${() => setJob({ title: "Shirt preview", file: `chelsea-shirt-${(nm || "preview").toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${no || "0"}.png`, make: () => kitCanvas({ colors, side: "back", name: nm, number: no, size: 1080 }) })}>Download preview</button></div>
        <p class="muted small">${sel ? sel.name + (sel.season ? " · " + sel.season : "") : "Club colours preview, not an official kit"} · Shirt modelled and rendered in Blender.</p></section>
      <section class="panel cm"><h3>Your name & number</h3><label class="fl"><span>Name</span><input value=${nm} maxlength="14" onInput=${e => { setNm(e.target.value.replace(/[^\w .'-]/g, "").slice(0, 14)); setSide("back"); }} placeholder="e.g. Ihkira"/></label>
        <label class="fl"><span>Number</span><input inputmode="numeric" value=${no} onInput=${e => { setNo(e.target.value.replace(/\D/g, "").slice(0, 2)); setSide("back"); }} placeholder="0–99"/></label>
        <div class="btns">${C.PLAYERS.filter(p => p.number != null).slice(0, 8).map(p => html`<button key=${p.name} class="btn sm o" onClick=${() => { setNm(p.name); setNo(String(p.number)); setSide("back"); }}>${p.name} #${p.number}</button>`)}</div>
        ${sel && (okLink(sel.robloxShirt) || okLink(sel.robloxPants)) ? html`<h3>Get it on Roblox</h3><div class="btns">${okLink(sel.robloxShirt) ? html`<a class="btn sm mag" href=${sel.robloxShirt} target="_blank" rel="noopener noreferrer">Shirt ↗</a>` : ""}${okLink(sel.robloxPants) ? html`<a class="btn sm o" href=${sel.robloxPants} target="_blank" rel="noopener noreferrer">Pants ↗</a>` : ""}</div>` : ""}
        ${grp ? html`<p><a class="btn sm o" href=${grp} target="_blank" rel="noopener noreferrer">Chelsea Roblox group ↗</a></p>` : ""}</section></div>
      ${kits.length ? html`<h3>Current kits</h3><div class="kitl">${cur.map(card)}</div>${prev.length ? html`<h3>Previous kits</h3><div class="kitl">${prev.map(card)}</div>` : ""}`
        : html`<${Empty} icon="cup" title="No kits listed yet">Official kits will be listed here with their Roblox links. Until then the stage shows a club-colours preview.<//>`}<//></main>`;
}
PAGES.kits = Kits;

/* ================= 36. Stadium flyover + interactive camera (24-view orbit rendered in Blender) ================= */
function Stadium() { // 72 views rendered in Blender (5° apart); neighbouring views are cross-faded so the orbit turns smoothly
  const N = 72, COLS = 9, SRC = "assets/blender/stadium-orbit72.webp", a = useRef(0), vel = useRef(0), drag = useRef(null), back = useRef(null), front = useRef(null);
  const [fly, setFly] = useState(C.fxOn()), [loaded, setLoaded] = useState(false), flyR = useRef(fly); flyR.current = fly;
  const pos = f => `${(f % COLS) * 100 / (COLS - 1)}% ${Math.floor(f / COLS) * 100 / (N / COLS - 1)}%`;
  const paint = () => { const x = ((a.current % N) + N) % N, f0 = Math.floor(x), f1 = (f0 + 1) % N; if (!back.current) return;
    back.current.style.backgroundPosition = pos(f0); front.current.style.backgroundPosition = pos(f1); front.current.style.opacity = (x - f0).toFixed(3); };
  useEffect(() => { const im = new Image(); im.onload = () => setLoaded(true); im.src = SRC; }, []);
  useEffect(() => { if (!loaded) return; let raf, t0 = performance.now(); const tick = t => { const dt = Math.min(.05, (t - t0) / 1000); t0 = t;
      if (drag.current == null) { if (flyR.current) a.current += dt * 4; else if (Math.abs(vel.current) > .01) { a.current += vel.current * dt; vel.current *= Math.pow(.04, dt); } }
      paint(); raf = requestAnimationFrame(tick); }; paint(); raf = requestAnimationFrame(tick); return () => cancelAnimationFrame(raf); }, [loaded]);
  const down = e => { setFly(false); vel.current = 0; drag.current = { x: e.clientX, t: performance.now() }; e.currentTarget.setPointerCapture && e.currentTarget.setPointerCapture(e.pointerId); };
  const move = e => { const d = drag.current; if (!d) return; const dx = e.clientX - d.x, now = performance.now(); a.current -= dx * .12; vel.current = -dx * .12 / Math.max(.008, (now - d.t) / 1000); drag.current = { x: e.clientX, t: now }; };
  const up = () => { drag.current = null; };
  const nudge = d => { setFly(false); vel.current = d * 18; };
  return html`<main class="page"><${Hero} sm kick="CLUB" title="STADIUM TOUR"><p>Fly around the Chelsea stadium, modelled and rendered in Blender. Drag (or use the arrow keys) to move the camera yourself.</p><//>
    <${Band} first><div class=${"stad" + (loaded ? "" : " ld")} role="img" tabindex="0" aria-label="Stadium view: drag or use arrow keys to orbit the camera"
      onPointerDown=${down} onPointerMove=${move} onPointerUp=${up} onPointerCancel=${up}
      onKeyDown=${e => { if (e.key === "ArrowRight") nudge(1); if (e.key === "ArrowLeft") nudge(-1); }}>${loaded ? html`<div ref=${back} class="stl"></div><div ref=${front} class="stl"></div>` : html`<span class="ffspin"></span>`}</div>
    <div class="btns stbtn"><button class="btn sm mag" onClick=${() => { vel.current = 0; setFly(!fly); }}>${fly ? "Pause flyover" : "▶ Flyover"}</button><button class="btn sm o" onClick=${() => nudge(-1)} aria-label="Rotate left">◀</button><button class="btn sm o" onClick=${() => nudge(1)} aria-label="Rotate right">▶</button><a class="btn sm o" href="#hq">Club HQ</a></div><//></main>`;
}
PAGES.stadium = Stadium;

window.CFC_CLUB = { links };
})();
