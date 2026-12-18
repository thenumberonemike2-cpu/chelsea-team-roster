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
        ${sel.length < 4 && html`<label class="fl cmpadd"><span class="sr">Add a player</span><select value="" onChange=${e => e.target.value && set([...sel, e.target.value])}><option value="">+ Add a player…</option>${ORDER.map(k => html`<optgroup key=${k} label=${POS[k].label}>${opts.filter(p => p.pos === k).map(p => html`<option key=${p.name} value=${p.name}>${p.name}</option>`)}</optgroup>`)}</select></label>`}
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

window.CFC_SQUAD = { record, netData, chemEdges, ls, sec, plays, isAvail, fill, roleCount };
})();
