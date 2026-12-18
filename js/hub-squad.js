/* Squad hub — depth chart, emergency lineup, chemistry, club & league network, player comparison, analytics, Fantasy Chelsea.
   Loaded only when one of these pages opens. Everything is computed from js/data.js (+ FootyFlow sync): nothing is invented. */
(() => {
const C = window.CFC, { html, useState, useEffect, useRef, useMemo } = C;
const { POS, ORDER, ROLE, CLUBS, PLAYERS, FORMATIONS, layout, Hero, Band, H2, Empty, Disc, Av, Badge } = C;
const PAGES = window.CFC_PAGES;
const sec = p => (p.secondary || []).filter(k => POS[k] && k !== p.pos);
const plays = (p, role) => p.pos === role || sec(p).includes(role);
const isAvail = p => p.available !== false;
const fNames = () => Object.keys(FORMATIONS);
const roleCount = f => { const n = { GK: 0, DEF: 0, MID: 0, ATT: 0 }; layout(f).forEach(s => n[ROLE(s.r)]++); return n; };
const pLink = p => "#" + C.slug(p.name);
const ls = { get(k, d) { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };

/* ---------- shared: assign available players to a formation (primary first, then secondary) ---------- */
function fill(f, pool) {
  const slots = layout(f), used = new Set(), xi = Array(slots.length).fill(null), how = Array(slots.length).fill(null);
  for (const pass of ["primary", "secondary"]) slots.forEach((s, i) => { if (xi[i]) return; const r = ROLE(s.r);
    const p = pool.find(p => !used.has(p.name) && (pass === "primary" ? p.pos === r : sec(p).includes(r)));
    if (p) { xi[i] = p.name; how[i] = pass; used.add(p.name); } });
  const missing = slots.map((s, i) => xi[i] ? null : s.r).filter(Boolean);
  const prim = how.filter(h => h === "primary").length, second = how.filter(h => h === "secondary").length;
  return { f, xi, how, missing, prim, second, score: prim * 3 + second - missing.length * 10, used };
}

/* ================= 3. Squad depth chart ================= */
function Depth() {
  const L = C.officialL(), f = L ? L.f : (C.D.LINEUP && FORMATIONS[C.D.LINEUP.formation] ? C.D.LINEUP.formation : fNames()[0]);
  const need = roleCount(f), start = new Set(L ? L.xi.filter(Boolean) : []), bench = new Set(L ? L.subs.filter(Boolean) : []);
  const tbc = PLAYERS.filter(p => !POS[p.pos] || p.pos === "TBC");
  const status = p => !isAvail(p) ? ["out", "Unavailable"] : start.has(p.name) ? ["st", "Starter"] : bench.has(p.name) ? ["sub", "Substitute"] : ["ok", "Available"];
  const col = k => {
    const prim = PLAYERS.filter(p => p.pos === k), back = PLAYERS.filter(p => p.pos !== k && sec(p).includes(k));
    const ap = prim.filter(isAvail).length, ab = back.filter(isAvail).length, n = need[k], cover = ap + ab;
    const level = cover < n ? ["short", "Short"] : cover < n + 1 ? ["thin", "No backup"] : ["ready", "Ready"];
    const pct = Math.round(100 * Math.min(cover, n + 1) / (n + 1));
    const order = [...prim].sort((a, b) => (start.has(b.name) - start.has(a.name)) || (bench.has(b.name) - bench.has(a.name)) || (isAvail(b) - isAvail(a)));
    const row = (p, backup) => { const [c, t] = status(p);
      return html`<a key=${p.name + backup} class=${"dp " + c} href=${pLink(p)}><${Av} p=${p}/><span><b>${p.name}</b><small>${backup ? "Secondary position · backup" : sec(p).length ? "Also plays " + sec(p).join(", ") : "Primary position"}${p.availabilityNote && !isAvail(p) ? " · " + p.availabilityNote : ""}</small></span><em class=${"st-" + c}>${t}</em></a>`; };
    return html`<section key=${k} class="dcol" style=${{ "--c": POS[k].c }} aria-label=${POS[k].label}>
      <header><h3>${POS[k].label}</h3><span class=${"rd " + level[0]}>${level[1]}</span></header>
      <div class="dbar" role="img" aria-label=${`${cover} available for ${n} place${n === 1 ? "" : "s"} plus a backup`}><i style=${{ width: pct + "%" }}></i></div>
      <p class="muted small">${n} in ${f} · ${ap} available primary · ${ab} available backup${ab === 1 ? "" : "s"}</p>
      ${level[0] !== "ready" && html`<p class="warn">${cover < n ? `⚠ Short by ${n - cover}: not enough available ${POS[k].label.toLowerCase()} for ${f}.` : `⚠ No available backup for ${POS[k].one.toLowerCase()}.`}</p>`}
      <div class="dl">${order.map(p => row(p, false))}${back.length ? html`<h4>Backups (secondary position)</h4>${back.map(p => row(p, true))}` : ""}
        ${!prim.length && !back.length && html`<p class="muted small">No ${POS[k].label.toLowerCase()} in the squad.</p>`}</div></section>`;
  };
  const avail = PLAYERS.filter(isAvail).length;
  return html`<main class="page"><${Hero} sm kick="SQUAD" title="DEPTH CHART"><p>Who covers each position in the current ${f} formation, from the official Starting 7 and each player's primary and secondary positions.</p><//>
    <${Band} first>
      <div class="dsum"><div><b>${avail}</b><span>available of ${PLAYERS.length}</span></div><div><b>${start.size}</b><span>starters ${L ? "" : "(no official lineup yet)"}</span></div><div><b>${bench.size}</b><span>substitutes</span></div><div><b>${PLAYERS.length - avail}</b><span>unavailable</span></div>
        <a class="btn sm o" href="#emergency">Emergency lineup →</a><a class="btn sm o" href="#lineup">Official Starting 7 →</a></div>
      ${!PLAYERS.some(p => sec(p).length) && html`<p class="muted small">No secondary positions are recorded yet, so backups only come from primary positions. Add <code>secondary: ["DEF"]</code> to a player in <code>js/data.js</code>.</p>`}
      <div class="dgrid">${ORDER.map(col)}</div>
      ${tbc.length ? html`<section class="dcol" style=${{ "--c": "var(--gold)" }}><header><h3>Position not set yet</h3></header><div class="dl">${tbc.map(p => html`<a key=${p.name} class="dp ok" href=${pLink(p)}><${Av} p=${p}/><span><b>${p.name}</b><small>Officially signed · profile coming soon</small></span></a>`)}</div></section>` : ""}
    <//></main>`;
}
PAGES.depth = Depth;

/* ================= 5. Emergency lineup builder ================= */
function Emergency({ setJob }) {
  const TEAM = C.TEAM, store = C.store;
  const [out, setOut] = useState(() => { const v = ls.get("cfc:emergency-out", null); return Array.isArray(v) ? v : PLAYERS.filter(p => !isAvail(p)).map(p => p.name); });
  const [pick, setPick] = useState("auto");
  const toggle = n => { const v = out.includes(n) ? out.filter(x => x !== n) : [...out, n]; setOut(v); ls.set("cfc:emergency-out", v); };
  const pool = PLAYERS.filter(p => POS[p.pos] && p.pos !== "TBC" && !out.includes(p.name));
  const off = (C.officialL() || {}).f; // on a tie, keep the official formation
  const ranked = useMemo(() => fNames().map(f => fill(f, pool)).sort((a, b) => b.score - a.score || a.missing.length - b.missing.length || (b.f === off) - (a.f === off)), [out.join()]);
  const best = ranked[0], cur = pick === "auto" ? best : ranked.find(r => r.f === pick) || best;
  const rest = pool.filter(p => !cur.used.has(p.name));
  // substitutes: a backup goalkeeper first (primary, then secondary), then others by position need
  const gkBack = rest.find(p => p.pos === "GK") || rest.find(p => sec(p).includes("GK"));
  const subs = [gkBack, ...rest.filter(p => p !== gkBack)].filter(Boolean).slice(0, C.BENCH);
  const cap = cur.xi.includes(TEAM.captain) ? TEAM.captain : cur.xi.includes(TEAM.viceCaptain) ? TEAM.viceCaptain : null;
  const L = { f: cur.f, xi: cur.xi, subs: [...subs.map(p => p.name), ...Array(Math.max(0, C.BENCH - subs.length)).fill(null)], cap, vc: cap === TEAM.captain && cur.xi.includes(TEAM.viceCaptain) ? TEAM.viceCaptain : null };
  const slots = layout(cur.f), filled = cur.xi.filter(Boolean).length;
  const ready = cur.missing.length ? ["short", `Not ready — ${cur.missing.length} place${cur.missing.length > 1 ? "s" : ""} unfilled`] : !gkBack ? ["thin", "Playable — no backup goalkeeper"] : cur.second ? ["thin", `Playable — ${cur.second} out of position`] : ["ready", "Ready — everyone in a natural position"];
  const send = () => { store.set("cfc:xi", L); C.toast("Copied to the lineup editor"); location.hash = "lineup-editor"; };
  return html`<main class="page"><${Hero} sm kick="SQUAD" title="EMERGENCY LINEUP"><p>Mark who can't play. The builder picks the formation that fits the players you have, using real primary and secondary positions.</p><//>
    <${Band} first><div class="emg">
      <section class="panel pad"><h3>1. Who's available?</h3><p class="muted small">Tap a player to mark them out. Saved on this device only. Starts from players marked unavailable in the squad data.</p>
        <div class="emp">${PLAYERS.filter(p => POS[p.pos]).map(p => { const o = out.includes(p.name);
          return html`<button key=${p.name} class=${"emb" + (o ? " out" : "")} aria-pressed=${!o} onClick=${() => toggle(p.name)} style=${{ "--c": POS[p.pos].c }}><${Av} p=${p}/><span><b>${p.name}</b><small>${POS[p.pos].one}${sec(p).length ? " · " + sec(p).join("/") : ""}</small></span><em>${o ? "Out" : "In"}</em></button>`; })}</div>
        <p class="muted small">${pool.length} available of ${PLAYERS.length}.</p></section>
      <section class="panel pad"><h3>2. Formation</h3>
        <div class="emf"><label class="fl"><span>Formation</span><select value=${pick} onChange=${e => setPick(e.target.value)}><option value="auto">Best fit (${best.f})</option>${fNames().map(f => html`<option key=${f} value=${f}>${f}</option>`)}</select></label></div>
        <p class="muted small">Top recommendations for these players:</p>
        <ol class="emr">${ranked.slice(0, 3).map(r => html`<li key=${r.f}><button class="linkish" onClick=${() => setPick(r.f)}><b>${r.f}</b></button> — ${r.prim} natural, ${r.second} out of position${r.missing.length ? `, ${r.missing.length} unfilled` : ""}</li>`)}</ol>
        <div class=${"emready " + ready[0]} role="status"><b>${ready[1]}</b><span>${filled}/${slots.length} starters · ${subs.length}/${C.BENCH} subs</span></div>
        ${cur.missing.length ? html`<p class="warn">⚠ Missing: ${cur.missing.join(", ")}. No available player has that as a primary or secondary position.</p>` : ""}
        ${!gkBack ? html`<p class="warn">⚠ No backup goalkeeper available.</p>` : html`<p class="muted small">Backup goalkeeper: <b>${gkBack.name}</b>${gkBack.pos !== "GK" ? " (secondary position)" : ""}</p>`}</section>
      <section class="panel pad emx"><h3>3. Lineup — ${cur.f}</h3>
        <ol class="eml">${slots.map((s, i) => { const n = cur.xi[i], p = n && C.byName[n];
          return html`<li key=${i} class=${!n ? "miss" : cur.how[i]}><em style=${{ background: POS[ROLE(s.r)].c }}>${s.r}</em>${p ? html`<${Av} p=${p}/><b>${n}${L.cap === n ? " (C)" : ""}</b><small>${cur.how[i] === "secondary" ? "out of position" : ""}</small>` : html`<b>Unfilled</b>`}</li>`; })}</ol>
        <h4>Substitutes</h4><p>${subs.length ? subs.map(p => p.name).join(" · ") : html`<span class="muted">None available</span>`}</p>
        <div class="btns"><button class="btn mag" disabled=${!filled} onClick=${() => setJob({ title: "Emergency lineup", file: "chelsea-emergency-lineup.png", make: () => C.lineupCard(L, { kick: "EMERGENCY LINEUP", note: "Prepared with available players only" }) })}>Export graphic</button>
          <button class="btn o" disabled=${!filled} onClick=${send}>Open in lineup editor</button></div>
        <p class="muted small">This doesn't change the official Starting 7. Admins can publish it from the lineup editor.</p></section>
    </div><//></main>`;
}
PAGES.emergency = Emergency;

/* ================= 1. Player chemistry ================= */
const REL = {
  league: { c: "#5b8fff", t: "Shared league experience" },
  club: { c: "#d6b25e", t: "Shared club" },
  teammates: { c: "#a78bfa", t: "Confirmed former teammates" },
  attack: { c: "#ff4d61", t: "Attacking partnership" },
  defence: { c: "#22c98a", t: "Defensive partnership" }
};
function chemEdges() {
  const map = new Map(), key = (a, b) => [a, b].sort().join("|");
  const add = (a, b, type, note) => { if (a === b || !C.byName[a] || !C.byName[b]) return; const k = key(a, b);
    if (!map.has(k)) map.set(k, { a: [a, b].sort()[0], b: [a, b].sort()[1], why: [] }); const e = map.get(k); if (!e.why.some(w => w.type === type && w.note === note)) e.why.push({ type, note }); };
  const ps = PLAYERS.filter(p => POS[p.pos]);
  for (let i = 0; i < ps.length; i++) for (let j = i + 1; j < ps.length; j++) { const A = ps[i], B = ps[j];
    const all = p => [...p.clubs.map(k => [k, "current"]), ...p.former.map(k => [k, "former"])];
    for (const [k, sa] of all(A)) for (const [k2, sb] of all(B)) if (k === k2 && CLUBS[k]) {
      const nm = CLUBS[k].name, st = sa === "current" && sb === "current" ? "both currently" : "both have";
      C.isLeague(k) ? add(A.name, B.name, "league", `${st} ${nm} experience`) : add(A.name, B.name, "club", `${st} ${sa === "current" && sb === "current" ? "at" : "played for"} ${nm}`); } }
  for (const r of C.D.RELATIONSHIPS || []) if (REL[r.type]) add(r.a, r.b, r.type, r.note || REL[r.type].t + " (confirmed)");
  const combos = {}, cs = {};
  for (const r of C.RESULTS) {
    for (const g of r.goals || []) if (g.scorer && g.assist) { const k = key(g.scorer, g.assist); combos[k] = (combos[k] || 0) + 1; }
    if (r.against === 0 && Array.isArray(r.lineup)) { const d = r.lineup.filter(n => C.byName[n] && ["GK", "DEF"].includes(C.byName[n].pos));
      for (let i = 0; i < d.length; i++) for (let j = i + 1; j < d.length; j++) { const k = key(d[i], d[j]); cs[k] = (cs[k] || 0) + 1; } } }
  for (const [k, n] of Object.entries(combos)) { const [a, b] = k.split("|"); add(a, b, "attack", `${n} recorded goal${n > 1 ? "s" : ""} together (goal + assist)`); }
  for (const [k, n] of Object.entries(cs)) { const [a, b] = k.split("|"); add(a, b, "defence", `${n} recorded clean sheet${n > 1 ? "s" : ""} together`); }
  return [...map.values()];
}
function Chemistry() {
  const ps = PLAYERS.filter(p => POS[p.pos]).sort((a, b) => ORDER.indexOf(a.pos) - ORDER.indexOf(b.pos) || (a.pos === "TBC") - (b.pos === "TBC"));
  const edges = useMemo(chemEdges, []), [on, setOn] = useState(Object.fromEntries(Object.keys(REL).map(k => [k, true])));
  const [sel, setSel] = useState(null), [tip, setTip] = useState(null), anim = C.fxOn();
  const R = 300, cx = 360, cy = 360, pos = {}; ps.forEach((p, i) => { const a = -Math.PI / 2 + i * 2 * Math.PI / ps.length; pos[p.name] = [cx + R * Math.cos(a), cy + R * Math.sin(a)]; });
  const shown = edges.map(e => ({ ...e, why: e.why.filter(w => on[w.type]) })).filter(e => e.why.length);
  const mine = sel ? shown.filter(e => e.a === sel || e.b === sel) : [];
  const counts = Object.fromEntries(Object.keys(REL).map(k => [k, edges.filter(e => e.why.some(w => w.type === k)).length]));
  return html`<main class="page"><${Hero} sm kick="SQUAD" title="CHEMISTRY"><p>How Chelsea players are connected — through leagues, clubs, confirmed history and recorded partnerships. Only real, recorded links are shown; there are no made-up chemistry scores.</p><//>
    <${Band} first>
      <div class="chk" role="group" aria-label="Connection types">${Object.entries(REL).map(([k, r]) => html`<label key=${k} class="chkk" style=${{ "--c": r.c }}><input type="checkbox" checked=${on[k]} onChange=${e => setOn({ ...on, [k]: e.target.checked })}/><i></i>${r.t} <small>(${counts[k]})</small></label>`)}</div>
      ${!counts.teammates && !counts.attack && !counts.defence && html`<p class="muted small">No confirmed former teammates or recorded partnerships yet. They appear when results include scorers/assists and clean-sheet lineups, or when management adds <code>RELATIONSHIPS</code> in <code>js/data.js</code>.</p>`}
      <div class="chw"><div class="chs"><svg viewBox="0 0 720 720" class=${"chem" + (anim ? " anim" : "")} role="img" aria-label=${`Chemistry map: ${shown.length} connections between ${ps.length} players`}>
        <defs><clipPath id="chc"><circle r="26"/></clipPath></defs>
        ${shown.map(e => { const [x1, y1] = pos[e.a], [x2, y2] = pos[e.b], t = e.why[0].type, dim = sel && e.a !== sel && e.b !== sel;
          return html`<g key=${e.a + e.b} class=${"che" + (dim ? " dim" : "")} tabindex=${dim ? -1 : 0} role="button" aria-label=${`${e.a} and ${e.b}: ${e.why.map(w => w.note).join("; ")}`}
              onMouseEnter=${ev => setTip({ e, x: (x1 + x2) / 2, y: (y1 + y2) / 2 })} onMouseLeave=${() => setTip(null)} onFocus=${() => setTip({ e, x: (x1 + x2) / 2, y: (y1 + y2) / 2 })} onBlur=${() => setTip(null)}>
            <line x1=${x1} y1=${y1} x2=${x2} y2=${y2} stroke="transparent" stroke-width="14"/>
            ${e.why.map((w, i) => html`<line key=${i} class="chl" x1=${x1} y1=${y1} x2=${x2} y2=${y2} stroke=${REL[w.type].c} stroke-width=${sel && !dim ? 3 : 1.6} transform=${`translate(${(i - (e.why.length - 1) / 2) * 3},0)`}/>`)}</g>`; })}
        ${ps.map(p => { const [x, y] = pos[p.name], act = sel === p.name, dim = sel && !act && !mine.some(e => e.a === p.name || e.b === p.name);
          return html`<g key=${p.name} class=${"chn" + (act ? " act" : "") + (dim ? " dim" : "")} transform=${`translate(${x},${y})`} tabindex="0" role="button" aria-pressed=${act} aria-label=${p.name + ", " + POS[p.pos].one}
              onClick=${() => setSel(act ? null : p.name)} onKeyDown=${e => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), setSel(act ? null : p.name))}>
            <circle r="30" fill="#0b0c10" stroke=${POS[p.pos].hex} stroke-width="3"/>${p.photo ? html`<image href=${p.photo} x="-26" y="-26" width="52" height="52" clip-path="url(#chc)" preserveAspectRatio="xMidYMid slice"/>` : html`<text text-anchor="middle" dy="5" class="chi">${p.name.slice(0, 2).toUpperCase()}</text>`}
            <text y=${y > cy ? 48 : -40} text-anchor="middle" class="cht">${p.name}</text></g>`; })}
        ${tip && html`<g class="chtip" transform=${`translate(${Math.min(560, Math.max(160, tip.x))},${tip.y})`} pointer-events="none"><rect x="-150" y="-14" width="300" height=${30 + tip.e.why.length * 20} rx="2"/>
          <text x="-140" y="4" class="chtt">${tip.e.a} ↔ ${tip.e.b}</text>${tip.e.why.map((w, i) => html`<text key=${i} x="-140" y=${26 + i * 20} fill=${REL[w.type].c} class="chtw">${w.note.slice(0, 48)}</text>`)}</g>`}
      </svg></div>
      <aside class="panel pad chp" aria-live="polite">${sel ? html`<h3><a href=${pLink(C.byName[sel])}>${sel}</a></h3><p class="muted small">${mine.length} connection${mine.length === 1 ? "" : "s"}</p>
          <ul class="chlist">${mine.map(e => { const o = e.a === sel ? e.b : e.a; return html`<li key=${o}><b>${o}</b>${e.why.map((w, i) => html`<span key=${i} style=${{ color: REL[w.type].c }}>${w.note}</span>`)}</li>`; })}</ul>
          <button class="btn sm o" onClick=${() => setSel(null)}>Show everyone</button>`
        : html`<h3>Pick a player</h3><p class="muted small">Click or press Enter on a player to see who they're connected to. Hover or focus a line to see why.</p><p class="muted small">${shown.length} connections shown.</p>`}</aside></div>
    <//></main>`;
}
PAGES.chemistry = Chemistry;

/* ================= 2. Club & league network ================= */
function netData() {
  const nodes = {};
  for (const p of PLAYERS) for (const [list, st] of [[p.clubs, "current"], [p.former, "former"]]) for (const k of list) {
    if (!CLUBS[k] || k === "chelsea") continue; const n = nodes[k] || (nodes[k] = { k, name: CLUBS[k].name, img: CLUBS[k].img, league: C.isLeague(k), current: [], former: [] }); n[st].push(p.name); }
  return Object.values(nodes).sort((a, b) => (b.current.length + b.former.length) - (a.current.length + a.former.length));
}
function Network() {
  const nodes = useMemo(netData, []), [sel, setSel] = useState(null), [v, setV] = useState({ k: 1, x: 0, y: 0 }), drag = useRef(null), svg = useRef();
  const W = 800, H = 640, cx = W / 2, cy = H / 2, lg = nodes.filter(n => n.league), cl = nodes.filter(n => !n.league);
  const place = (arr, r, off) => arr.forEach((n, i) => { const a = off + i * 2 * Math.PI / Math.max(1, arr.length); n.x = cx + r * Math.cos(a); n.y = cy + r * Math.sin(a); });
  place(lg, 150, -Math.PI / 2); place(cl, 270, -Math.PI / 2 + Math.PI / Math.max(1, cl.length));
  const zoom = (f, px = cx, py = cy) => setV(o => { const k = Math.max(.5, Math.min(3, o.k * f)); return { k, x: px - (px - o.x) * k / o.k, y: py - (py - o.y) * k / o.k }; });
  const pt = e => { const r = svg.current.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; };
  useEffect(() => { const el = svg.current; const w = e => { e.preventDefault(); const [x, y] = pt(e); zoom(e.deltaY < 0 ? 1.15 : 1 / 1.15, x, y); }; el.addEventListener("wheel", w, { passive: false }); return () => el.removeEventListener("wheel", w); }, []);
  const down = e => { if (e.target.closest(".nwn")) return; drag.current = { p: pt(e), v }; e.currentTarget.setPointerCapture(e.pointerId); };
  const move = e => { if (!drag.current) return; const [x, y] = pt(e), d = drag.current; setV({ ...d.v, x: d.v.x + x - d.p[0], y: d.v.y + y - d.p[1] }); };
  const key = e => { const s = 40; ({ "+": () => zoom(1.2), "=": () => zoom(1.2), "-": () => zoom(1 / 1.2), ArrowLeft: () => setV(o => ({ ...o, x: o.x + s })), ArrowRight: () => setV(o => ({ ...o, x: o.x - s })), ArrowUp: () => setV(o => ({ ...o, y: o.y + s })), ArrowDown: () => setV(o => ({ ...o, y: o.y - s })), 0: () => setV({ k: 1, x: 0, y: 0 }) }[e.key] || (() => {}))(); };
  const N = sel && nodes.find(n => n.k === sel), anim = C.fxOn();
  return html`<main class="page"><${Hero} sm kick="SQUAD" title="CLUB & LEAGUE NETWORK"><p>Every club and league Chelsea is connected to through its players.</p><//>
    <${Band} first>
      <p class="nwnote"><b>Note:</b> these lines are <b>player affiliations</b> — where Chelsea players currently play or have played. They are not official partnerships between clubs or leagues.</p>
      ${!nodes.length ? html`<${Empty} icon="users" title="No affiliations recorded">Add clubs and leagues to players in js/data.js.<//>` : html`
      <div class="nwctl" role="toolbar" aria-label="Zoom and pan"><button class="btn sm o" onClick=${() => zoom(1.2)} aria-label="Zoom in">+</button><button class="btn sm o" onClick=${() => zoom(1 / 1.2)} aria-label="Zoom out">−</button><button class="btn sm o" onClick=${() => setV({ k: 1, x: 0, y: 0 })}>Reset</button>
        <span class="muted small">Drag to pan · scroll or +/− to zoom · arrow keys move</span>
        <span class="nwleg"><i class="cur"></i>Current <i class="for"></i>Former</span></div>
      <div class="chw"><div class="chs"><svg ref=${svg} viewBox=${`0 0 ${W} ${H}`} class=${"net" + (anim ? " anim" : "")} tabindex="0" role="img" aria-label=${`Network of ${nodes.length} clubs and leagues connected to Chelsea`} onKeyDown=${key}
          onPointerDown=${down} onPointerMove=${move} onPointerUp=${() => (drag.current = null)} onPointerCancel=${() => (drag.current = null)}>
        <defs><clipPath id="nwc"><circle r="24"/></clipPath><clipPath id="nwc0"><circle r="44"/></clipPath></defs>
        <g transform=${`translate(${v.x},${v.y}) scale(${v.k})`}>
          ${nodes.map(n => html`<g key=${"e" + n.k} class=${"nwe" + (sel && sel !== n.k ? " dim" : "")}>
            ${n.current.length ? html`<line x1=${cx} y1=${cy} x2=${n.x} y2=${n.y} class="cur" stroke-width=${1.5 + n.current.length}/>` : ""}
            ${n.former.length ? html`<line x1=${cx} y1=${cy} x2=${n.x} y2=${n.y} class="for" stroke-width=${1 + n.former.length} transform="translate(3,3)"/>` : ""}</g>`)}
          <g class="nwn nwc" transform=${`translate(${cx},${cy})`}><circle r="50" class="halo"/><circle r="46" fill="#0b0c10" stroke="#d6b25e" stroke-width="3"/><image href=${C.TEAM.logo} x="-40" y="-40" width="80" height="80" clip-path="url(#nwc0)"/><text y="70" text-anchor="middle" class="nwt">${C.TEAM.name}</text></g>
          ${nodes.map(n => { const act = sel === n.k, tot = n.current.length + n.former.length;
            return html`<g key=${n.k} class=${"nwn" + (act ? " act" : "") + (sel && !act ? " dim" : "")} transform=${`translate(${n.x},${n.y})`} tabindex="0" role="button" aria-pressed=${act}
                aria-label=${`${n.name}${n.league ? " (league)" : ""}: ${n.current.length} current, ${n.former.length} former`} onClick=${() => setSel(act ? null : n.k)} onKeyDown=${e => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), e.stopPropagation(), setSel(act ? null : n.k))}>
              <circle r="28" fill="#0b0c10" stroke=${n.league ? "#5b8fff" : "#d6b25e"} stroke-width="3"/>${n.img ? html`<image href=${n.img} x="-24" y="-24" width="48" height="48" clip-path="url(#nwc)"/>` : html`<text dy="5" text-anchor="middle" class="nwt">${n.name.slice(0, 3)}</text>`}
              <text y="46" text-anchor="middle" class="nwt">${n.name}</text><text y="62" text-anchor="middle" class="nws">${tot} player${tot > 1 ? "s" : ""}${n.league ? " · league" : ""}</text></g>`; })}
        </g></svg></div>
      <aside class="panel pad chp" aria-live="polite">${N ? html`<h3>${N.name}</h3><p class="muted small">${N.league ? "League" : "Club"} · player affiliations</p>
          ${N.current.length ? html`<h4>Currently ${N.league ? "in" : "at"} ${N.name}</h4><ul class="chlist">${N.current.map(n => html`<li key=${n}><a href=${pLink(C.byName[n])}>${n}</a></li>`)}</ul>` : ""}
          ${N.former.length ? html`<h4>Formerly ${N.league ? "in" : "at"} ${N.name}</h4><ul class="chlist">${N.former.map(n => html`<li key=${n}><a href=${pLink(C.byName[n])}>${n}</a></li>`)}</ul>` : ""}
          <button class="btn sm o" onClick=${() => setSel(null)}>Back to all</button>`
        : html`<h3>Select a club or league</h3><p class="muted small">${lg.length} league${lg.length === 1 ? "" : "s"} (inner ring) · ${cl.length} club${cl.length === 1 ? "" : "s"} (outer ring). Thicker lines = more players.</p>`}</aside></div>`}
    <//></main>`;
}
PAGES.network = Network;

/* ================= 6. Player comparison ================= */
const COLS = ["#d6b25e", "#5b8fff", "#ff4d61", "#22c98a"];
function record(n) { // everything recorded about one player, from data.js stats + recorded match data
  const p = C.byName[n], st = C.STATS[n] || {}, log = C.matchLog(n).slice().reverse(); // oldest first
  const rs = C.RESULTS.filter(r => r.ratings && r.ratings[n] != null).map(r => r.ratings[n]);
  const sv = C.RESULTS.filter(r => r.saves && r.saves[n] != null).reduce((a, r) => a + r.saves[n], 0), svRec = C.RESULTS.some(r => r.saves && r.saves[n] != null);
  const csRec = C.RESULTS.filter(r => Array.isArray(r.lineup) && r.lineup.includes(n)), cs = csRec.filter(r => r.against === 0).length;
  const keeper = p && (p.pos === "GK" || sec(p).includes("GK"));
  return { p, log,
    apps: st.apps, goals: st.goals, assists: st.assists, potm: st.potm,
    saves: st.saves != null ? st.saves : svRec ? sv : null,
    cleanSheets: st.cleanSheets != null ? st.cleanSheets : keeper && csRec.length ? cs : null,
    rating: rs.length ? Math.round(10 * rs.reduce((a, b) => a + b, 0) / rs.length) / 10 : null, ratingN: rs.length,
    form: log.slice(-5).map(x => ({ res: C.resultOf ? C.resultOf(x.r) : (x.r.for > x.r.against ? "W" : x.r.for < x.r.against ? "L" : "D"), g: x.g, a: x.a, date: x.r.date })) };
}
function Spark({ vals, c }) {
  if (vals.length < 2) return html`<span class="muted small">Not enough recorded matches</span>`;
  const mx = Math.max(1, ...vals), pts = vals.map((v, i) => `${(i / (vals.length - 1)) * 160},${40 - (v / mx) * 36}`).join(" ");
  return html`<svg viewBox="-2 0 164 44" class="spark" role="img" aria-label=${"Goal contributions per match: " + vals.join(", ")}><polyline points=${pts} fill="none" stroke=${c} stroke-width="2"/>${vals.map((v, i) => html`<circle key=${i} cx=${(i / (vals.length - 1)) * 160} cy=${40 - (v / mx) * 36} r="2.5" fill=${c}/>`)}</svg>`;
}
function MultiRadar({ series, keys }) {
  const n = keys.length; if (n < 3) return html`<p class="muted small">A radar needs at least 3 recorded statistics. Recorded so far: ${n ? keys.map(k => k[1]).join(", ") : "none"}.</p>`;
  const pt = (i, v) => { const a = -Math.PI / 2 + i * 2 * Math.PI / n, r = 90 * v; return [110 + r * Math.cos(a), 110 + r * Math.sin(a)]; };
  return html`<svg viewBox="-30 -10 280 240" class="radar mr" role="img" aria-label="Radar comparison of recorded statistics, scaled to the best value among the selected players">
    ${[.25, .5, .75, 1].map(v => html`<polygon key=${v} points=${keys.map((k, i) => pt(i, v).join(",")).join(" ")} class="rg"/>`)}
    ${keys.map(([k, l], i) => { const [x, y] = pt(i, 1), [lx, ly] = pt(i, 1.2); return html`<g key=${k}><line x1="110" y1="110" x2=${x} y2=${y} class="rg"/><text x=${lx} y=${ly} text-anchor="middle" dominant-baseline="middle">${l}</text></g>`; })}
    ${series.map((s, j) => html`<polygon key=${j} points=${keys.map(([k], i) => pt(i, s.v[k]).join(",")).join(" ")} fill=${s.c} fill-opacity=".18" stroke=${s.c} stroke-width="2"/>`)}</svg>`;
}
function Compare() {
  const fromHash = () => (decodeURIComponent(location.hash).split("~")[1] || "").split(",").filter(n => C.byName[n]).slice(0, 4);
  const [sel, setSel] = useState(() => { const h = fromHash(); return h.length ? h : []; }), [ready, setReady] = useState(false);
  useEffect(() => { const t = setTimeout(() => setReady(true), 60); return () => clearTimeout(t); }, [sel.join()]);
  const set = v => { setSel(v); setReady(false); history.replaceState(null, "", "#compare" + (v.length ? "~" + v.map(encodeURIComponent).join(",") : "")); };
  const R = sel.map(record), anyGK = R.some(r => r.p.pos === "GK"), allGK = R.length && R.every(r => r.p.pos === "GK");
  const rows = [["apps", "Appearances"], ...(allGK ? [["saves", "Saves"], ["cleanSheets", "Clean sheets"], ["goals", "Goals"], ["assists", "Assists"]] : [["goals", "Goals"], ["assists", "Assists"], ...(anyGK ? [["saves", "Saves"], ["cleanSheets", "Clean sheets"]] : [])]), ["potm", "Player of the Match"], ["rating", "Average match rating"]];
  const mx = k => Math.max(0, ...R.map(r => r[k] || 0));
  const radarKeys = rows.filter(([k]) => R.some(r => r[k] != null) && mx(k) > 0).map(([k, l]) => [k, l.replace("Average match rating", "Rating").replace("Player of the Match", "POTM").replace("Appearances", "Apps")]);
  const series = R.map((r, i) => ({ c: COLS[i], v: Object.fromEntries(radarKeys.map(([k]) => [k, r[k] != null ? r[k] / mx(k) : 0])) }));
  const opts = PLAYERS.filter(p => !sel.includes(p.name));
  const nr = html`<span class="nrc">Not recorded</span>`;
  return html`<main class="page"><${Hero} sm kick="SQUAD" title="COMPARE PLAYERS"><p>Put up to four Chelsea players side by side. Only recorded numbers are used, and anything not recorded is clearly marked.</p><//>
    <${Band} first>
      <div class="cmpsel">${sel.map((n, i) => html`<span key=${n} class="cmpchip" style=${{ "--c": COLS[i] }}><${Av} p=${C.byName[n]}/>${n}<button aria-label=${"Remove " + n} onClick=${() => set(sel.filter(x => x !== n))}>✕</button></span>`)}
        ${sel.length < 4 && html`<label class="fl cmpadd"><span class="vh">Add a player</span><select value="" onChange=${e => e.target.value && set([...sel, e.target.value])}><option value="">+ Add a player…</option>${ORDER.map(k => html`<optgroup key=${k} label=${POS[k].label}>${opts.filter(p => p.pos === k).map(p => html`<option key=${p.name} value=${p.name}>${p.name}</option>`)}</optgroup>`)}</select></label>`}
        ${sel.length > 1 && html`<button class="btn sm o" onClick=${() => C.copyLink(location.href, "Comparison link")}>Copy link</button>`}</div>
      ${sel.length < 2 ? html`<${Empty} icon="users" title="Pick at least two players">Use “Add a player” to start a comparison.<//>` : html`
      <div class="cmpgrid" style=${{ "--n": R.length }}>
        <div class="cmph"></div>${R.map((r, i) => html`<a key=${r.p.name} class="cmpp" href=${pLink(r.p)} style=${{ "--c": COLS[i] }}><${Disc} p=${r.p}/><b>${r.p.name}</b><small>${POS[r.p.pos] ? POS[r.p.pos].one : ""}${sec(r.p).length ? " · also " + sec(r.p).join("/") : ""}</small></a>`)}
        <div class="cmpl">Leagues</div>${R.map(r => { const A = C.aff(r.p); return html`<div key=${r.p.name} class="cmpv bdg">${A.leagues.map(k => html`<${Badge} key=${k} k=${k}/>`)}${A.exLeagues.map(k => html`<${Badge} key=${k} k=${k} ex/>`)}${!A.leagues.length && !A.exLeagues.length ? html`<span class="muted small">None</span>` : ""}</div>`; })}
        <div class="cmpl">Clubs</div>${R.map(r => { const A = C.aff(r.p); return html`<div key=${r.p.name} class="cmpv bdg">${A.clubs.map(k => html`<${Badge} key=${k} k=${k}/>`)}${A.exClubs.map(k => html`<${Badge} key=${k} k=${k} ex/>`)}${!A.clubs.length && !A.exClubs.length ? html`<span class="muted small">None</span>` : ""}</div>`; })}
        ${rows.map(([k, l]) => html`<div key=${k} class="cmpl">${l}</div>${R.map((r, i) => html`<div key=${r.p.name + k} class="cmpv">${r[k] == null ? nr : html`<b>${r[k]}</b>${k === "rating" ? html`<small> from ${r.ratingN}</small>` : ""}<span class="cmpbar"><i style=${{ width: (ready && mx(k) ? 100 * r[k] / mx(k) : 0) + "%", background: COLS[i] }}></i></span>`}</div>`)}`)}
        <div class="cmpl">Recent form</div>${R.map(r => html`<div key=${r.p.name} class="cmpv">${r.form.length ? html`<span class="form">${r.form.map((f, i) => html`<span key=${i} class=${"res " + f.res} title=${`${f.date}: ${f.res}${f.g ? ", " + f.g + " goal(s)" : ""}${f.a ? ", " + f.a + " assist(s)" : ""}`}>${f.res}</span>`)}</span>` : nr}</div>`)}
        <div class="cmpl">Trend<small>goals + assists per recorded match</small></div>${R.map((r, i) => html`<div key=${r.p.name} class="cmpv">${r.log.length ? html`<${Spark} vals=${r.log.map(x => x.g + x.a)} c=${COLS[i]}/>` : nr}</div>`)}
      </div>
      <div class="cmpradar"><h3>Radar</h3><p class="muted small">Each axis is scaled to the best value among the selected players. Missing data counts as zero on the chart only.</p><${MultiRadar} series=${series} keys=${radarKeys}/>
        <div class="cmplg">${R.map((r, i) => html`<span key=${r.p.name}><i style=${{ background: COLS[i] }}></i>${r.p.name}</span>`)}</div></div>`}
    <//></main>`;
}
PAGES.compare = Compare;

/* ================= 7. Advanced statistics ================= */
function analytics() {
  const rs = C.sortedResults().slice().reverse(), A = {}; // oldest first
  const res = r => C.resultOf(r), pair = (a, b) => [a, b].sort().join(" + ");
  // formation effectiveness
  A.form = {}; for (const r of rs) if (r.formation) { const f = A.form[r.formation] || (A.form[r.formation] = { p: 0, W: 0, D: 0, L: 0, gf: 0, ga: 0 }); f.p++; f[res(r)]++; f.gf += +r.for; f.ga += +r.against; }
  // goal + assist combinations, attacking & defensive partnerships
  A.combo = {}; A.att = {}; A.def = {};
  for (const r of rs) {
    for (const g of r.goals || []) if (g.scorer && g.assist) { const k = `${g.assist} → ${g.scorer}`; A.combo[k] = (A.combo[k] || 0) + 1; const q = pair(g.scorer, g.assist); A.att[q] = (A.att[q] || 0) + 1; }
    if (Array.isArray(r.lineup)) { const d = r.lineup.filter(n => C.byName[n] && ["GK", "DEF"].includes(C.byName[n].pos));
      for (let i = 0; i < d.length; i++) for (let j = i + 1; j < d.length; j++) { const q = pair(d[i], d[j]), o = A.def[q] || (A.def[q] = { p: 0, cs: 0, ga: 0 }); o.p++; o.ga += +r.against; if (+r.against === 0) o.cs++; } } }
  // per player: contributions, ratings, bests, versatility, subs, starts, milestones
  const P = {}, pl = n => P[n] || (P[n] = { n, g: 0, a: 0, starts: 0, subApps: 0, subG: 0, subA: 0, ratings: [], pos: new Set(), bestG: null, bestA: null, bestR: null, ms: [] });
  const cum = {};
  for (const r of rs) {
    const starters = new Set(r.lineup || []), subsOn = new Set((r.subs || []).map(x => x.on));
    starters.forEach(n => pl(n).starts++); subsOn.forEach(n => pl(n).subApps++);
    const gm = {}, am = {}; for (const g of r.goals || []) { if (g.scorer) gm[g.scorer] = (gm[g.scorer] || 0) + 1; if (g.assist) am[g.assist] = (am[g.assist] || 0) + 1; }
    for (const [n, v] of Object.entries(gm)) { const o = pl(n); o.g += v; if (subsOn.has(n)) o.subG += v; if (!o.bestG || v > o.bestG.v) o.bestG = { v, r }; }
    for (const [n, v] of Object.entries(am)) { const o = pl(n); o.a += v; if (subsOn.has(n)) o.subA += v; if (!o.bestA || v > o.bestA.v) o.bestA = { v, r }; }
    for (const [n, v] of Object.entries(r.ratings || {})) { const o = pl(n); o.ratings.push({ v, r }); if (!o.bestR || v > o.bestR.v) o.bestR = { v, r }; }
    for (const [n, ps] of Object.entries(r.positions || {})) pl(n).pos.add(ps);
    // milestones (appearances need lineups; goals/assists need scorers)
    const seen = new Set([...starters, ...subsOn]);
    for (const n of seen) { const c = cum[n] || (cum[n] = { apps: 0, g: 0, a: 0 }); c.apps++; if ([1, 10, 25, 50, 100].includes(c.apps)) pl(n).ms.push({ t: c.apps === 1 ? "Debut" : `${c.apps} appearances`, r }); }
    for (const [n, v] of Object.entries(gm)) { const c = cum[n] || (cum[n] = { apps: 0, g: 0, a: 0 }); for (let i = 0; i < v; i++) { c.g++; if ([1, 10, 25, 50, 100].includes(c.g)) pl(n).ms.push({ t: c.g === 1 ? "First goal" : `${c.g} goals`, r }); } }
    for (const [n, v] of Object.entries(am)) { const c = cum[n] || (cum[n] = { apps: 0, g: 0, a: 0 }); for (let i = 0; i < v; i++) { c.a++; if ([1, 10, 25, 50].includes(c.a)) pl(n).ms.push({ t: c.a === 1 ? "First assist" : `${c.a} assists`, r }); } }
  }
  A.players = Object.values(P).filter(o => C.byName[o.n] || C.FORMER.some(f => f.name === o.n));
  A.captains = rs.filter(r => r.captain).map(r => ({ n: r.captain, r }));
  A.xis = new Set(rs.filter(r => Array.isArray(r.lineup)).map(r => [...r.lineup].sort().join())).size; A.withXI = rs.filter(r => Array.isArray(r.lineup)).length;
  A.goals = rs.flatMap(r => (r.goals || []).filter(g => g.x != null && g.y != null).map(g => ({ ...g, r })));
  A.heat = {}; for (const r of rs) for (const [n, pts] of Object.entries(r.heat || {})) (A.heat[n] = A.heat[n] || []).push(...pts);
  A.rs = rs; return A;
}
const sd = a => { const m = a.reduce((x, y) => x + y, 0) / a.length; return Math.sqrt(a.reduce((x, y) => x + (y - m) ** 2, 0) / a.length); };
const opp = r => C.clubName ? C.clubName(r.opponent) : r.opponent;
function Bars({ rs, metric, who }) {
  const [tip, setTip] = useState(null);
  const val = r => { if (metric === "team") return +r.for; const g = (r.goals || []).filter(x => x.scorer === who).length, a = (r.goals || []).filter(x => x.assist === who).length;
    return metric === "g" ? g : metric === "a" ? a : metric === "ga" ? g + a : r.ratings && r.ratings[who] != null ? r.ratings[who] : null; };
  const vals = rs.map(val), mx = Math.max(1, ...vals.filter(v => v != null)), W = Math.max(320, rs.length * 46), H = 180;
  if (!rs.length) return null;
  return html`<div class="bars"><svg viewBox=${`0 0 ${W} ${H + 30}`} role="img" aria-label=${"Per-match values: " + vals.map(v => v == null ? "not recorded" : v).join(", ")}>
    ${rs.map((r, i) => { const v = vals[i], h = v == null ? 0 : (v / mx) * H, x = i * 46 + 8;
      return html`<g key=${i} tabindex="0" onMouseEnter=${() => setTip(i)} onMouseLeave=${() => setTip(null)} onFocus=${() => setTip(i)} onBlur=${() => setTip(null)}>
        <rect x=${x} y=${H - h} width="30" height=${Math.max(h, v == null ? 0 : 2)} class=${"bar " + C.resultOf(r)}/>${v == null ? html`<text x=${x + 15} y=${H - 4} text-anchor="middle" class="bnr">–</text>` : ""}
        <text x=${x + 15} y=${H + 18} text-anchor="middle" class="bl">${String(r.date).slice(5)}</text></g>`; })}
    ${tip != null && html`<g transform=${`translate(${Math.min(W - 170, tip * 46)},4)`} pointer-events="none"><rect width="170" height="44" class="btip"/><text x="8" y="18" class="btt">${rs[tip].date} vs ${opp(rs[tip])}</text><text x="8" y="36" class="btt">${rs[tip].for}–${rs[tip].against} · value: ${vals[tip] == null ? "not recorded" : vals[tip]}</text></g>`}
  </svg></div>`;
}
function Pitch({ children, label }) { return html`<svg viewBox="0 0 100 150" class="mini" role="img" aria-label=${label}><rect width="100" height="150" class="pg"/><line x1="0" y1="75" x2="100" y2="75" class="pl"/><circle cx="50" cy="75" r="12" class="pl"/><rect x="25" y="0" width="50" height="22" class="pl"/><rect x="25" y="128" width="50" height="22" class="pl"/>${children}</svg>`; }
function Analytics() {
  const A = useMemo(analytics, []), [metric, setMetric] = useState("team"), [who, setWho] = useState(() => (A.players.slice().sort((a, b) => b.g + b.a - a.g - a.a)[0] || {}).n || (PLAYERS[0] || {}).name);
  const [hw, setHw] = useState(() => Object.keys(A.heat)[0] || null);
  const none = (t, why) => html`<${Empty} icon="chart" title=${t}>${why}<//>`;
  const top = (o, n = 8) => Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, n);
  const byGA = A.players.filter(o => o.g + o.a).sort((a, b) => b.g + b.a - a.g - a.a);
  const cons = A.players.filter(o => o.ratings.length >= 3).map(o => ({ n: o.n, avg: o.ratings.reduce((a, b) => a + b.v, 0) / o.ratings.length, sd: sd(o.ratings.map(x => x.v)), k: o.ratings.length })).sort((a, b) => a.sd - b.sd);
  const subs = A.players.filter(o => o.subApps).sort((a, b) => b.subG + b.subA - a.subG - a.subA);
  const vers = A.players.filter(o => o.pos.size).sort((a, b) => b.pos.size - a.pos.size);
  const rot = A.players.filter(o => o.starts).sort((a, b) => b.starts - a.starts), ms = A.players.flatMap(o => o.ms.map(m => ({ n: o.n, ...m }))).sort((a, b) => String(b.r.date).localeCompare(a.r.date));
  if (!A.rs.length) return html`<main class="page"><${Hero} sm kick="SQUAD" title="ANALYTICS"><p>Advanced statistics worked out from recorded matches.</p><//><${Band} first>${none("No matches recorded yet", "Every section here is calculated from results in js/data.js (or synced by FootyFlow). Add results with scorers, assists, lineups, formations and ratings and this page fills in automatically.")}<//></main>`;
  const card = (t, body, sub) => html`<section class="panel pad an"><h3>${t}</h3>${sub ? html`<p class="muted small">${sub}</p>` : ""}${body}</section>`;
  return html`<main class="page"><${Hero} sm kick="SQUAD" title="ANALYTICS"><p>Advanced statistics calculated from ${A.rs.length} recorded match${A.rs.length > 1 ? "es" : ""}. Sections with no recorded data say exactly what's missing.</p><//>
    <${Band} first>
      ${card("Performance chart", html`<div class="anctl"><label class="fl"><span>Show</span><select value=${metric} onChange=${e => setMetric(e.target.value)}><option value="team">Chelsea goals per match</option><option value="ga">Player goals + assists</option><option value="g">Player goals</option><option value="a">Player assists</option><option value="rt">Player match rating</option></select></label>
          ${metric !== "team" && html`<label class="fl"><span>Player</span><select value=${who} onChange=${e => setWho(e.target.value)}>${PLAYERS.map(p => html`<option key=${p.name}>${p.name}</option>`)}</select></label>`}</div>
        <${Bars} rs=${A.rs} metric=${metric} who=${who}/><p class="muted small">Bars are coloured by result (win / draw / loss). Hover or focus a bar for details.</p>`)}
      <div class="angrid">
        ${card("Formation effectiveness", Object.keys(A.form).length ? html`<table class="ant"><thead><tr><th>Formation</th><th>P</th><th>W</th><th>D</th><th>L</th><th>GF</th><th>GA</th><th>Win %</th></tr></thead><tbody>${Object.entries(A.form).sort((a, b) => b[1].p - a[1].p).map(([f, o]) => html`<tr key=${f}><td>${f}</td><td>${o.p}</td><td>${o.W}</td><td>${o.D}</td><td>${o.L}</td><td>${o.gf}</td><td>${o.ga}</td><td>${Math.round(100 * o.W / o.p)}%</td></tr>`)}</tbody></table>` : html`<p class="nrc">No formations recorded on results (add <code>formation</code>).</p>`)}
        ${card("Goal contributions", byGA.length ? html`<table class="ant"><thead><tr><th>Player</th><th>G</th><th>A</th><th>G+A</th></tr></thead><tbody>${byGA.slice(0, 10).map(o => html`<tr key=${o.n}><td>${o.n}</td><td>${o.g}</td><td>${o.a}</td><td><b>${o.g + o.a}</b></td></tr>`)}</tbody></table>` : html`<p class="nrc">No scorers recorded.</p>`)}
        ${card("Goal & assist combinations", top(A.combo).length ? html`<ol class="anl">${top(A.combo).map(([k, v]) => html`<li key=${k}><span>${k}</span><b>${v}</b></li>`)}</ol>` : html`<p class="nrc">No assisted goals recorded.</p>`, "Assister → scorer")}
        ${card("Attacking partnerships", top(A.att).length ? html`<ol class="anl">${top(A.att).map(([k, v]) => html`<li key=${k}><span>${k}</span><b>${v} goal${v > 1 ? "s" : ""}</b></li>`)}</ol>` : html`<p class="nrc">No assisted goals recorded.</p>`, "Goals scored by one and assisted by the other, either way round")}
        ${card("Defensive partnerships", Object.keys(A.def).length ? html`<ol class="anl">${Object.entries(A.def).sort((a, b) => b[1].cs - a[1].cs || a[1].ga / a[1].p - b[1].ga / b[1].p).slice(0, 8).map(([k, o]) => html`<li key=${k}><span>${k}</span><b>${o.cs} clean sheet${o.cs === 1 ? "" : "s"} · ${(o.ga / o.p).toFixed(1)} conceded/match</b></li>`)}</ol>` : html`<p class="nrc">Needs lineups on results.</p>`, "Goalkeepers and defenders who started together")}
        ${card("Player consistency", cons.length ? html`<table class="ant"><thead><tr><th>Player</th><th>Avg rating</th><th>Spread (±)</th><th>Matches</th></tr></thead><tbody>${cons.map(o => html`<tr key=${o.n}><td>${o.n}</td><td>${o.avg.toFixed(1)}</td><td>${o.sd.toFixed(2)}</td><td>${o.k}</td></tr>`)}</tbody></table>` : html`<p class="nrc">Needs at least 3 recorded ratings for a player.</p>`, "Lower spread = more consistent ratings")}
        ${card("Super substitutes", subs.length ? html`<ol class="anl">${subs.map(o => html`<li key=${o.n}><span>${o.n}</span><b>${o.subApps} sub app${o.subApps > 1 ? "s" : ""} · ${o.subG} G · ${o.subA} A</b></li>`)}</ol>` : html`<p class="nrc">No substitutions recorded (add <code>subs</code>).</p>`)}
        ${card("Personal bests", A.players.some(o => o.bestG || o.bestA || o.bestR) ? html`<ol class="anl">${A.players.filter(o => o.bestG || o.bestA || o.bestR).map(o => html`<li key=${o.n}><span>${o.n}</span><b>${[o.bestG && `${o.bestG.v} goal${o.bestG.v > 1 ? "s" : ""} v ${opp(o.bestG.r)}`, o.bestA && `${o.bestA.v} assist${o.bestA.v > 1 ? "s" : ""} v ${opp(o.bestA.r)}`, o.bestR && `${o.bestR.v} rating v ${opp(o.bestR.r)}`].filter(Boolean).join(" · ")}</b></li>`)}</ol>` : html`<p class="nrc">Nothing recorded yet.</p>`, "Best single match")}
        ${card("Position versatility", vers.length ? html`<ol class="anl">${vers.map(o => html`<li key=${o.n}><span>${o.n}</span><b>${o.pos.size} position${o.pos.size > 1 ? "s" : ""}: ${[...o.pos].join(", ")}</b></li>`)}</ol>` : html`<p class="nrc">No match positions recorded (add <code>positions</code>).</p>`)}
        ${card("Captaincy history", A.captains.length ? html`<ol class="anl">${A.captains.slice().reverse().map((c, i) => html`<li key=${i}><span>${c.r.date} v ${opp(c.r)}</span><b>${c.n}</b></li>`)}</ol>` : html`<p class="nrc">No captains recorded on results.</p>`)}
        ${card("Milestones", ms.length ? html`<ol class="anl">${ms.slice(0, 12).map((m, i) => html`<li key=${i}><span>${m.n} — ${m.t}</span><b>${m.r.date} v ${opp(m.r)}</b></li>`)}</ol>` : html`<p class="nrc">Nothing recorded yet.</p>`, "Counted only from recorded matches")}
        ${card("Squad rotation", rot.length ? html`<p>${A.xis} different starting lineup${A.xis > 1 ? "s" : ""} in ${A.withXI} recorded match${A.withXI > 1 ? "es" : ""}.</p><ol class="anl">${rot.map(o => html`<li key=${o.n}><span>${o.n}</span><b>${o.starts} start${o.starts > 1 ? "s" : ""}</b></li>`)}</ol>` : html`<p class="nrc">Needs lineups on results.</p>`)}
        ${card("Goal locations", A.goals.length ? html`<${Pitch} label=${`${A.goals.length} recorded goal locations`}>${A.goals.map((g, i) => html`<circle key=${i} cx=${g.x} cy=${150 - g.y * 1.5} r="3" class="gl"><title>${g.scorer}${g.min ? " " + g.min + "'" : ""} v ${opp(g.r)}</title></circle>`)}<//><p class="muted small">Chelsea attack upwards. ${A.goals.length} of ${A.rs.reduce((a, r) => a + (r.goals || []).length, 0)} goals have a recorded location.</p>` : html`<p class="nrc">No goal locations recorded (add <code>x</code>/<code>y</code> to goals).</p>`)}
        ${card("Heatmap", hw ? html`<label class="fl"><span>Player</span><select value=${hw} onChange=${e => setHw(e.target.value)}>${Object.keys(A.heat).map(n => html`<option key=${n}>${n}</option>`)}</select></label>
            <${Pitch} label=${`Recorded touch heatmap for ${hw}`}>${(() => { const g = {}; A.heat[hw].forEach(([x, y]) => { const k = Math.min(9, Math.floor(x / 10)) + "," + Math.min(9, Math.floor(y / 10)); g[k] = (g[k] || 0) + 1; }); const m = Math.max(...Object.values(g));
              return Object.entries(g).map(([k, v]) => { const [i, j] = k.split(",").map(Number); return html`<rect key=${k} x=${i * 10} y=${150 - (j + 1) * 15} width="10" height="15" fill="#ff4d61" fill-opacity=${.15 + .7 * v / m}/>`; }); })()}<//>
            <p class="muted small">${A.heat[hw].length} recorded touch positions.</p>` : html`<p class="nrc">No heatmap data recorded (add <code>heat</code>).</p>`)}
      </div>
    <//></main>`;
}
PAGES.analytics = Analytics;

/* ================= 31. Fantasy Chelsea ================= */
const CHALLENGES = [
  { id: "rfl", t: "RFL experience XI", d: "Every starter has played in the RFL (now or before).", ok: L => L.xi.every(n => n && [...C.byName[n].clubs, ...C.byName[n].former].includes("rfl")) },
  { id: "natural", t: "Natural positions", d: "Every starter plays their primary position.", ok: L => L.xi.every((n, i) => n && C.byName[n].pos === ROLE(layout(L.f)[i].r)) },
  { id: "travelled", t: "Well travelled", d: "Every starter has at least one other club or league on their record.", ok: L => L.xi.every(n => n && (C.byName[n].clubs.length + C.byName[n].former.length) > 0) },
  { id: "bench", t: "Full bench", d: "Pick every substitute too.", ok: L => L.xi.every(Boolean) && L.subs.every(Boolean) }
];
function Fantasy({ setJob }) {
  const F0 = C.officialL() ? C.officialL().f : fNames()[0], mk = f => ({ f, xi: Array(layout(f).length).fill(null), subs: Array(C.BENCH).fill(null) });
  const fromHash = () => { const q = new URLSearchParams((decodeURIComponent(location.hash).split("~")[1]) || ""); const f = q.get("f"); if (!f || !FORMATIONS[f]) return null;
    const L = mk(f), xi = (q.get("xi") || "").split(","), sb = (q.get("s") || "").split(","); L.xi = L.xi.map((_, i) => C.byName[xi[i]] ? xi[i] : null); L.subs = L.subs.map((_, i) => C.byName[sb[i]] ? sb[i] : null); return L; };
  const [L, setL] = useState(() => { const h = fromHash(); if (h) return h; const v = ls.get("cfc:fantasy", null); return v && FORMATIONS[v.f] && v.xi && v.xi.length === layout(v.f).length ? v : mk(F0); });
  const [strict, setStrict] = useState(() => ls.get("cfc:fantasy-strict", true)), [slot, setSlot] = useState(null);
  const save = n => { setL(n); ls.set("cfc:fantasy", n); };
  const slots = layout(L.f), used = new Set([...L.xi, ...L.subs].filter(Boolean));
  const allowed = (p, i) => i == null || i >= 100 || !strict || plays(p, ROLE(slots[i].r));
  const put = n => { if (slot == null) return; const x = [...L.xi], sb = [...L.subs]; [x, sb].forEach(a => { const j = a.indexOf(n); if (j >= 0) a[j] = null; });
    if (slot >= 100) sb[slot - 100] = n; else x[slot] = n; save({ ...L, xi: x, subs: sb }); setSlot(null); };
  const clear = i => { const x = [...L.xi], sb = [...L.subs]; if (i >= 100) sb[i - 100] = null; else x[i] = null; save({ ...L, xi: x, subs: sb }); };
  const setF = f => { const n = mk(f), keep = L.xi.filter(Boolean); layout(f).forEach((s, i) => { const j = keep.findIndex(m => !strict || plays(C.byName[m], ROLE(s.r))); if (j >= 0) n.xi[i] = keep.splice(j, 1)[0]; }); n.subs = L.subs.slice(); save(n); };
  const share = () => { const u = location.href.split("#")[0] + "#fantasy~" + new URLSearchParams({ f: L.f, xi: L.xi.map(x => x || "").join(","), s: L.subs.map(x => x || "").join(",") }).toString(); C.copyLink(u, "Fantasy lineup link"); };
  const pool = PLAYERS.filter(p => POS[p.pos] && p.pos !== "TBC"), full = L.xi.every(Boolean);
  const label = i => i >= 100 ? "Sub " + (i - 99) : slots[i].r;
  return html`<main class="page"><${Hero} sm kick="FANS" title="FANTASY CHELSEA"><p>Build your own Starting 7 from the real squad. This is your fan team. It's separate from the official lineup and only saved on your device.</p><//>
    <${Band} first><div class="fan">
      <section class="panel pad"><div class="anctl"><label class="fl"><span>Formation</span><select value=${L.f} onChange=${e => setF(e.target.value)}>${fNames().map(f => html`<option key=${f}>${f}</option>`)}</select></label>
          <label class="chkk"><input type="checkbox" checked=${strict} onChange=${e => { setStrict(e.target.checked); ls.set("cfc:fantasy-strict", e.target.checked); }}/>Position rules (players only in their primary or secondary position)</label></div>
        <p class="muted small">${slot == null ? "Pick a position, then a player." : `Choosing for ${label(slot)} — pick a player below.`}</p>
        <ol class="eml fsl">${slots.map((s, i) => { const n = L.xi[i], p = n && C.byName[n];
          return html`<li key=${i} class=${slot === i ? "act" : n && !plays(p, ROLE(s.r)) ? "secondary" : ""}><button class="fsb" onClick=${() => setSlot(slot === i ? null : i)} aria-pressed=${slot === i} aria-label=${`${s.r}: ${n || "empty"}`}><em style=${{ background: POS[ROLE(s.r)].c }}>${s.r}</em>${p ? html`<${Av} p=${p}/><b>${n}</b>` : html`<b class="muted">Pick…</b>`}</button>${n && html`<button class="fx" aria-label=${"Remove " + n} onClick=${() => clear(i)}>✕</button>`}</li>`; })}</ol>
        <h4>Substitutes</h4><ol class="eml fsl">${L.subs.map((n, j) => { const i = 100 + j, p = n && C.byName[n];
          return html`<li key=${i} class=${slot === i ? "act" : ""}><button class="fsb" onClick=${() => setSlot(slot === i ? null : i)} aria-pressed=${slot === i} aria-label=${`Substitute ${j + 1}: ${n || "empty"}`}><em style=${{ background: "#555" }}>SUB</em>${p ? html`<${Av} p=${p}/><b>${n}</b>` : html`<b class="muted">Pick…</b>`}</button>${n && html`<button class="fx" aria-label=${"Remove " + n} onClick=${() => clear(i)}>✕</button>`}</li>`; })}</ol>
        <div class="btns"><button class="btn mag" disabled=${!full} onClick=${() => setJob({ title: "Fantasy Chelsea", file: "fantasy-chelsea.png", make: () => C.lineupCard({ ...L, cap: null, vc: null }, { kick: "FANTASY CHELSEA", title: "MY STARTING 7", note: "Fan selection · not an official Chelsea lineup" }) })}>Export graphic</button>
          <button class="btn o" disabled=${!L.xi.some(Boolean)} onClick=${share}>Copy share link</button><button class="btn o" onClick=${() => { save(mk(L.f)); setSlot(null); }}>Clear</button></div></section>
      <section class="panel pad"><h3>Players</h3>${slot == null ? html`<p class="muted small">Select a position on the left first.</p>` : ""}
        <div class="emp">${pool.map(p => { const ok = allowed(p, slot), inn = used.has(p.name);
          return html`<button key=${p.name} class=${"emb" + (inn ? " out" : "")} disabled=${slot == null || !ok} onClick=${() => put(p.name)} style=${{ "--c": POS[p.pos].c }} title=${!ok ? "Not their position (turn off position rules to allow)" : ""}><${Av} p=${p}/><span><b>${p.name}</b><small>${POS[p.pos].one}${sec(p).length ? " · " + sec(p).join("/") : ""}</small></span><em>${inn ? "Picked" : ""}</em></button>`; })}</div>
        <h3>Squad builder challenges</h3><ul class="anl">${CHALLENGES.map(c => { const done = full && c.ok(L); return html`<li key=${c.id}><span><b>${c.t}</b><br/><small class="muted">${c.d}</small></span><b class=${done ? "okc" : "muted"}>${done ? "✓ Complete" : "Not yet"}</b></li>`; })}</ul></section>
    </div><//></main>`;
}
PAGES.fantasy = Fantasy;

window.CFC_SQUAD = { analytics, record, netData, chemEdges, ls, sec, plays, isAvail, fill, roleCount };
})();
