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

window.CFC_SQUAD = { ls, sec, plays, isAvail, fill, roleCount };
})();
