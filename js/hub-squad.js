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

window.CFC_SQUAD = { sec, plays, isAvail, fill, roleCount };
})();
