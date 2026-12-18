/* Fans & management hub — fan accounts, community voting, match predictions, fan profiles + membership card,
   and the online management dashboard (section editors, scheduling, history/undo/redo, backups, polls, prediction matches,
   availability, attendance, activity log). Everything here talks to Supabase through Row Level Security:
   the browser never decides who may do what — the database does (see supabase/migrations/003_club_platform.sql). */
(() => {
const C = window.CFC, { html, useState, useEffect, useRef, useMemo } = C;
const { D, PLAYERS, POS, Hero, Band, Empty } = C;
const PAGES = window.CFC_PAGES;
const cfg = () => C.sbCfg();
const low = s => String(s || "").toLowerCase();

/* ---------- fan accounts (separate from club admins; any Supabase account) ---------- */
const fanAuth = (() => {
  const K = "cfc:fan-session"; let s = null; try { s = JSON.parse(localStorage.getItem(K)); } catch (e) {}
  const subs = new Set(), save = v => { s = v; try { v ? localStorage.setItem(K, JSON.stringify(v)) : localStorage.removeItem(K); } catch (e) {} subs.forEach(f => f(v)); };
  const auth = async (path, body, tok) => { const c = cfg(); const r = await fetch(`${c.url}/auth/v1/${path}`, { method: "POST", headers: { apikey: c.anonKey, "Content-Type": "application/json", ...(tok ? { Authorization: "Bearer " + tok } : {}) }, body: JSON.stringify(body || {}) });
    const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.error_description || j.msg || j.message || "Request failed"); return j; };
  const keep = t => save({ token: t.access_token, refresh: t.refresh_token, exp: Date.now() + (t.expires_in - 60) * 1000, uid: t.user.id, email: t.user.email });
  async function fresh() { if (!s) return null; if (Date.now() < s.exp) return s;
    try { keep(await auth("token?grant_type=refresh_token", { refresh_token: s.refresh })); return s; } catch (e) { save(null); return null; } }
  async function req(method, path, body, prefer) { const ss = await fresh(), c = cfg();
    const r = await fetch(`${c.url}/rest/v1/${path}`, { method, headers: { apikey: c.anonKey, Authorization: "Bearer " + (ss ? ss.token : c.anonKey), "Content-Type": "application/json", ...(prefer ? { Prefer: prefer } : {}) }, body: body ? JSON.stringify(body) : undefined });
    if (!r.ok) { const j = await r.json().catch(() => ({})); throw new Error(r.status === 401 || r.status === 403 || /row-level security/.test(j.message || "") ? "Not allowed (closed, past the deadline, or already done)." : j.message || "Request failed (" + r.status + ")"); }
    return r.status === 204 ? null : r.json().catch(() => null); }
  return {
    get: () => s, sub: f => { subs.add(f); return () => subs.delete(f); },
    async signUp(email, password) { const t = await auth("signup", { email, password }); if (t.access_token) { keep(t); return "in"; } return "confirm"; },
    async signIn(email, password) { keep(await auth("token?grant_type=password", { email, password })); },
    async signOut() { const ss = s; save(null); if (ss) auth("logout", {}, ss.token).catch(() => {}); },
    req, rpc: (fn, args) => req("POST", "rpc/" + fn, args || {})
  };
})();
function useFan() { const [s, set] = useState(fanAuth.get()); useEffect(() => fanAuth.sub(set), []); return s; }
const NoBackend = ({ what, admin }) => html`<${Empty} icon="users" title="Needs the club's online database">${what} ${admin ? "save to" : "work with fan accounts stored securely in"} the club's Supabase project. Once management connects it (see SUPABASE-SETUP.md), this page goes live. Nothing is faked or stored only in your browser.<//>`;

function SignIn({ why }) {
  const [mode, setMode] = useState("in"), [e, setE] = useState(""), [p, setP] = useState(""), [busy, setBusy] = useState(false), [msg, setMsg] = useState(null);
  const go = async ev => { ev.preventDefault(); setBusy(true); setMsg(null);
    try { if (mode === "up") { const r = await fanAuth.signUp(e.trim(), p); setMsg(r === "confirm" ? { ok: true, t: "Check your email to confirm your account, then sign in." } : null); } else await fanAuth.signIn(e.trim(), p); }
    catch (x) { setMsg({ ok: false, t: x.message }); } setBusy(false); };
  return html`<form class="panel cm fanin" onSubmit=${go}><h3>${mode === "up" ? "Create a free fan account" : "Fan sign-in"}</h3>${why ? html`<p class="muted small">${why}</p>` : ""}
    <label class="fl"><span>Email</span><input type="email" required autocomplete="email" value=${e} onInput=${x => setE(x.target.value)}/></label>
    <label class="fl"><span>Password</span><input type="password" required minlength="8" autocomplete=${mode === "up" ? "new-password" : "current-password"} value=${p} onInput=${x => setP(x.target.value)}/></label>
    <div class="btns"><button class="btn sm mag" disabled=${busy}>${busy ? "Please wait…" : mode === "up" ? "Create account" : "Sign in"}</button><button type="button" class="linkish" onClick=${() => { setMode(mode === "up" ? "in" : "up"); setMsg(null); }}>${mode === "up" ? "I already have an account" : "New here? Create an account"}</button></div>
    ${msg && html`<p class=${msg.ok ? "gok" : "gno"} role="status">${msg.t}</p>`}<p class="muted small">Free. No payments, no prizes. Your email is never shown; only your display name appears on leaderboards (if you choose).</p></form>`;
}

/* ---------- 28. Community voting ---------- */
const KIND = { potm: "Player of the Match", potmonth: "Player of the Month", goal: "Goal of the Month", kit: "Kit vote", decision: "Club decision", poll: "Poll" };
function Countdown({ to }) { const [n, setN] = useState(Date.now()); useEffect(() => { const t = setInterval(() => setN(Date.now()), 1000); return () => clearInterval(t); }, []);
  const s = Math.max(0, (new Date(to) - n) / 1000), d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), m = Math.floor(s % 3600 / 60);
  return html`<span>${s <= 0 ? "Closed" : d ? `${d}d ${h}h left` : h ? `${h}h ${m}m left` : `${m}m ${Math.floor(s % 60)}s left`}</span>`; }
function Poll({ p, fan, mine, reload }) {
  const now = Date.now(), open = now >= new Date(p.opens_at || 0) && now < new Date(p.closes_at), [res, setRes] = useState(null), [busy, setBusy] = useState(false), opts = Array.isArray(p.options) ? p.options : [];
  const load = async () => { try { const r = await fanAuth.rpc("cfc_poll_results", { poll: p.id }); setRes(Array.isArray(r) ? r : []); } catch (e) { setRes([]); } };
  useEffect(() => { load(); }, [mine]);
  const vote = async i => { setBusy(true); try { await fanAuth.req("POST", "cfc_votes", { poll_id: p.id, option: i }, "return=minimal"); C.toast("Vote counted"); reload(); } catch (e) { C.toast(e.message, true); } setBusy(false); };
  const tot = (res || []).reduce((a, r) => a + Number(r.votes), 0), visible = res && res.length > 0;
  return html`<article class="panel cm poll"><small class="pk">${KIND[p.kind] || "Poll"} · ${open ? html`<${Countdown} to=${p.closes_at}/>` : now < new Date(p.opens_at) ? "Opens " + C.fmtDate(p.opens_at) : "Closed " + C.fmtDate(p.closes_at)}</small><h3>${p.title}</h3>
    <div class="popts">${opts.map((o, i) => { const v = visible ? Number((res.find(r => r.option === i) || {}).votes || 0) : null, pct = tot ? Math.round(v / tot * 100) : 0;
      return html`<button key=${i} class=${"popt" + (mine === i ? " mine" : "")} disabled=${!fan || !open || mine != null || busy} onClick=${() => vote(i)} aria-label=${`Vote for ${o}`}>
        ${visible ? html`<i style=${{ width: pct + "%" }}></i>` : ""}<span>${o}${mine === i ? " ✓" : ""}</span>${visible ? html`<b>${pct}% · ${v}</b>` : ""}</button>`; })}</div>
    <p class="muted small">${visible ? `${tot} vote${tot === 1 ? "" : "s"} from signed-in fans, counted by the club database.` : p.show_results === "after_close" ? "Results appear when voting closes." : mine != null ? "Results will appear shortly." : "Results appear after you vote."}${!fan && open ? " Sign in to vote." : ""}</p></article>`;
}
function Vote() {
  const fan = useFan(), [polls, setPolls] = useState(null), [mine, setMine] = useState({}), [err, setErr] = useState(null), [k, setK] = useState(0);
  useEffect(() => { if (!cfg()) return; fanAuth.req("GET", "cfc_polls?select=*&order=closes_at.desc").then(setPolls).catch(e => setErr(e.message)); }, [k]);
  useEffect(() => { if (!fan || !cfg()) return setMine({}); fanAuth.req("GET", "cfc_votes?select=poll_id,option").then(r => setMine(Object.fromEntries((r || []).map(v => [v.poll_id, v.option])))).catch(() => {}); }, [fan, k]);
  const open = (polls || []).filter(p => Date.now() < new Date(p.closes_at)), closed = (polls || []).filter(p => Date.now() >= new Date(p.closes_at));
  return html`<main class="page"><${Hero} sm kick="FANS" title="FAN VOTES"><p>Vote for Player of the Match, Player of the Month, Goal of the Month, kits and club decisions. One vote per fan account, counted by the club database.</p><//>
    <${Band} first>${!cfg() ? html`<${NoBackend} what="Fan votes"/>` : html`${!fan ? html`<${SignIn} why="Sign in to vote. You can still see results without an account."/>` : html`<p class="muted small">Signed in as ${fan.email}. <a href="#fan">Your profile</a></p>`}
      ${err ? html`<p class="gno">${err}</p>` : !polls ? html`<p class="muted">Loading…</p>` : !polls.length ? html`<${Empty} icon="chart" title="No votes running">Club staff open votes from the management dashboard.<//>` : html`
        ${open.length ? html`<h3>Open now</h3><div class="polls">${open.map(p => html`<${Poll} key=${p.id} p=${p} fan=${fan} mine=${mine[p.id]} reload=${() => setK(k + 1)}/>`)}</div>` : ""}
        ${closed.length ? html`<h3>Results</h3><div class="polls">${closed.map(p => html`<${Poll} key=${p.id} p=${p} fan=${fan} mine=${mine[p.id]} reload=${() => setK(k + 1)}/>`)}</div>` : ""}`}`}<//></main>`;
}
PAGES.vote = Vote;

/* ---------- 29. Match predictions (free; points only from real results) ---------- */
const pts = (p, m) => m.home_score == null ? null : p.home === m.home_score && p.away === m.away_score ? 3 : Math.sign(p.home - p.away) === Math.sign(m.home_score - m.away_score) ? 1 : 0;
function Predict() {
  const fan = useFan(), [ms, setMs] = useState(null), [mine, setMine] = useState({}), [lb, setLb] = useState([]), [draft, setDraft] = useState({}), [err, setErr] = useState(null), [k, setK] = useState(0);
  useEffect(() => { if (!cfg()) return; fanAuth.req("GET", "cfc_prediction_matches?select=*&order=kickoff.desc").then(setMs).catch(e => setErr(e.message));
    fanAuth.req("GET", "cfc_prediction_leaderboard?select=*&order=points.desc&limit=50").then(r => setLb(r || [])).catch(() => {}); }, [k]);
  useEffect(() => { if (!fan || !cfg()) return setMine({}); fanAuth.req("GET", "cfc_predictions?select=match_key,home,away").then(r => setMine(Object.fromEntries((r || []).map(p => [p.match_key, p])))).catch(() => {}); }, [fan, k]);
  const save = async m => { const d = draft[m.match_key] || mine[m.match_key] || {}; const h = parseInt(d.home, 10), a = parseInt(d.away, 10);
    if (!(h >= 0 && h <= 30 && a >= 0 && a <= 30)) return C.toast("Enter both scores (0–30)", true);
    try { await fanAuth.req("POST", "cfc_predictions?on_conflict=match_key,user_id", { match_key: m.match_key, home: h, away: a }, "resolution=merge-duplicates,return=minimal"); C.toast("Prediction saved"); setK(k + 1); } catch (e) { C.toast(e.message, true); } };
  const up = (ms || []).filter(m => Date.now() < new Date(m.kickoff)), done = (ms || []).filter(m => Date.now() >= new Date(m.kickoff));
  const hist = done.filter(m => mine[m.match_key]), settled = hist.filter(m => m.home_score != null), myPts = settled.reduce((a, m) => a + pts(mine[m.match_key], m), 0), right = settled.filter(m => pts(mine[m.match_key], m) > 0).length;
  const val = (m, f) => (draft[m.match_key] || {})[f] ?? (mine[m.match_key] || {})[f] ?? "";
  return html`<main class="page"><${Hero} sm kick="FANS" title="PREDICTIONS"><p>Predict Chelsea's scores before kick-off. Exact score = 3 points, right result = 1 point, worked out by the club database from the real result. Free to play: no money, no betting, no prizes.</p><//>
    <${Band} first>${!cfg() ? html`<${NoBackend} what="Predictions"/>` : html`${!fan ? html`<${SignIn} why="Sign in to predict. The leaderboard is public."/>` : ""}
      ${err ? html`<p class="gno">${err}</p>` : !ms ? html`<p class="muted">Loading…</p>` : html`
      <h3>Upcoming</h3>${up.length ? html`<div class="polls">${up.map(m => html`<article key=${m.match_key} class="panel cm pred"><small class="pk">${m.comp || ""} · <${Countdown} to=${m.kickoff}/></small><h3>${m.home} v ${m.away}</h3>
        <div class="prs"><input aria-label=${m.home + " goals"} inputmode="numeric" value=${val(m, "home")} disabled=${!fan} onInput=${e => setDraft({ ...draft, [m.match_key]: { ...(draft[m.match_key] || mine[m.match_key] || {}), home: e.target.value.replace(/\D/g, "").slice(0, 2) } })}/><b>–</b>
          <input aria-label=${m.away + " goals"} inputmode="numeric" value=${val(m, "away")} disabled=${!fan} onInput=${e => setDraft({ ...draft, [m.match_key]: { ...(draft[m.match_key] || mine[m.match_key] || {}), away: e.target.value.replace(/\D/g, "").slice(0, 2) } })}/>
          <button class="btn sm mag" disabled=${!fan} onClick=${() => save(m)}>${mine[m.match_key] ? "Update" : "Predict"}</button></div>${mine[m.match_key] ? html`<p class="muted small">Your prediction: ${mine[m.match_key].home}–${mine[m.match_key].away}. You can change it until kick-off.</p>` : ""}</article>`)}</div>` : html`<p class="nrc">No matches open for predictions.</p>`}
      ${fan ? html`<h3>Your history</h3>${hist.length ? html`<p><b>${myPts}</b> points · ${right}/${settled.length} correct (${settled.length ? Math.round(right / settled.length * 100) : 0}% accuracy)</p><table class="ant"><thead><tr><th>Match</th><th>You</th><th>Result</th><th>Pts</th></tr></thead><tbody>${hist.map(m => html`<tr key=${m.match_key}><td>${m.home} v ${m.away}</td><td>${mine[m.match_key].home}–${mine[m.match_key].away}</td><td>${m.home_score == null ? "Awaiting result" : m.home_score + "–" + m.away_score}</td><td>${pts(mine[m.match_key], m) ?? "—"}</td></tr>`)}</tbody></table>` : html`<p class="nrc">No predictions yet.</p>`}` : ""}
      <h3>Season leaderboard</h3>${lb.length ? html`<ol class="anl lbd">${lb.map((r, i) => html`<li key=${i}><span>${i + 1}. ${r.display_name}</span><b>${r.points} pts · ${r.correct}/${r.settled}</b></li>`)}</ol>` : html`<p class="nrc">The leaderboard fills in once results are entered.</p>`}`}`}<//></main>`;
}
PAGES.predict = Predict;

/* ---------- 30. Fan profile + membership card ---------- */
function achievements({ votes, preds, settled, exact, cards, games }) {
  return [["First vote", votes > 0], ["5 votes cast", votes >= 5], ["First prediction", preds > 0], ["10 predictions", preds >= 10], ["Exact score!", exact > 0], ["Card collector (5+)", cards >= 5],
    ["Penalty perfect (5/5)", Object.entries(games).some(([k, v]) => k.startsWith("pens_") && v >= 5)], ["Quiz master (8+/10)", Object.entries(games).some(([k, v]) => k.startsWith("quiz_") && v >= 8)]].map(([t, ok]) => ({ t, ok }));
}
async function memberCard(p) {
  await C.fonts(); const W = 1012, H = 638, cv = document.createElement("canvas"); cv.width = W; cv.height = H; const ctx = cv.getContext("2d"); C.backdrop(ctx, W, H);
  ctx.strokeStyle = "#d6b25e"; ctx.lineWidth = 6; ctx.strokeRect(12, 12, W - 24, H - 24); const im = await C.loadImg(C.TEAM.logo); if (im) ctx.drawImage(im, 52, 52, 120, 120);
  C.txt(ctx, "CHELSEA", 200, 110, 54, "#f3f1ea", "left", 900, 6); C.txt(ctx, "SUPPORTERS' MEMBERSHIP", 200, 152, 24, "#d6b25e", "left", 800, 6);
  C.goldText(ctx, p.display_name.toUpperCase(), 52, 360, C.fit(ctx, p.display_name.toUpperCase(), W - 104, 86), "left");
  C.txt(ctx, `MEMBER SINCE ${C.fmtDate(p.created_at).toUpperCase()}`, 52, 420, 24, "#cfccc2", "left", 700, 3);
  if (p.fav_player) C.txt(ctx, `FAVOURITE PLAYER · ${p.fav_player.toUpperCase()}`, 52, 470, 24, "#cfccc2", "left", 700, 3);
  C.txt(ctx, "Free fan membership · not an official Chelsea FC product", 52, 580, 20, "#9a9890", "left", 600); return cv;
}
function Fan({ setJob }) {
  const fan = useFan(), [p, setP] = useState(undefined), [f, setF] = useState({ display_name: "", fav_player: "", fav_position: "", public: true }), [stats, setStats] = useState(null), [busy, setBusy] = useState(false);
  useEffect(() => { if (!fan || !cfg()) return; fanAuth.req("GET", "cfc_fans?select=*").then(r => { const x = (r || [])[0] || null; setP(x); if (x) setF({ display_name: x.display_name, fav_player: x.fav_player || "", fav_position: x.fav_position || "", public: x.public }); }).catch(() => setP(null));
    Promise.all([fanAuth.req("GET", "cfc_votes?select=poll_id"), fanAuth.req("GET", "cfc_predictions?select=match_key,home,away"), fanAuth.req("GET", "cfc_prediction_matches?select=match_key,home_score,away_score")]).then(([v, pr, m]) => {
      const mm = Object.fromEntries((m || []).map(x => [x.match_key, x])), st = (pr || []).filter(x => mm[x.match_key] && mm[x.match_key].home_score != null);
      setStats({ votes: (v || []).length, preds: (pr || []).length, settled: st.length, exact: st.filter(x => pts(x, mm[x.match_key]) === 3).length, points: st.reduce((a, x) => a + pts(x, mm[x.match_key]), 0) }); }).catch(() => setStats({ votes: 0, preds: 0, settled: 0, exact: 0, points: 0 })); }, [fan]);
  const save = async e => { e.preventDefault(); if (!/^[A-Za-z0-9 _.-]{2,24}$/.test(f.display_name)) return C.toast("Display name: 2–24 letters, numbers, spaces, _ . -", true); setBusy(true);
    try { await fanAuth.req("POST", "cfc_fans?on_conflict=user_id", { display_name: f.display_name, fav_player: f.fav_player || null, fav_position: f.fav_position || null, public: f.public }, "resolution=merge-duplicates,return=representation").then(r => setP((r || [])[0] || { ...f, created_at: new Date().toISOString() })); C.toast("Profile saved"); } catch (x) { C.toast(x.message, true); } setBusy(false); };
  const cards = Object.keys(C.store.get("cfc:cards", { owned: {} }).owned || {}).length, games = C.store.get("cfc:games", {});
  return html`<main class="page"><${Hero} sm kick="FANS" title="FAN PROFILE"><p>Your free Chelsea supporters' account: profile, prediction history, votes, achievements, collectible cards and a downloadable membership card.</p><//>
    <${Band} first>${!cfg() ? html`<${NoBackend} what="Fan profiles"/>` : !fan ? html`<${SignIn}/>` : html`<div class="fang">
      <form class="panel cm" onSubmit=${save}><h3>${p ? "Your profile" : "Create your profile"}</h3>
        <label class="fl"><span>Display name (shown on leaderboards)</span><input required value=${f.display_name} maxlength="24" onInput=${e => setF({ ...f, display_name: e.target.value })}/></label>
        <label class="fl"><span>Favourite player</span><select value=${f.fav_player} onChange=${e => setF({ ...f, fav_player: e.target.value })}><option value="">—</option>${PLAYERS.map(x => html`<option key=${x.name}>${x.name}</option>`)}</select></label>
        <label class="fl"><span>Favourite position</span><select value=${f.fav_position} onChange=${e => setF({ ...f, fav_position: e.target.value })}><option value="">—</option>${["GK", "DEF", "MID", "ATT"].map(x => html`<option key=${x} value=${x}>${POS[x] ? POS[x].one : x}</option>`)}</select></label>
        <label class="fl chk"><input type="checkbox" checked=${f.public} onChange=${e => setF({ ...f, public: e.target.checked })}/> Show me on public leaderboards</label>
        <div class="btns"><button class="btn sm mag" disabled=${busy}>Save profile</button><button type="button" class="btn sm o" onClick=${() => fanAuth.signOut()}>Sign out</button></div><p class="muted small">Signed in as ${fan.email} (private: only you can see this).</p></form>
      <section class="panel cm"><h3>Participation</h3>${stats ? html`<ul class="anl"><li><span>Votes cast</span><b>${stats.votes}</b></li><li><span>Predictions</span><b>${stats.preds}</b></li><li><span>Prediction points</span><b>${stats.points}</b></li><li><span>Exact scores</span><b>${stats.exact}</b></li><li><span>Collectible cards</span><b>${cards}</b></li></ul>` : html`<p class="muted">Loading…</p>`}
        <p class="small"><a href="#vote">Votes</a> · <a href="#predict">Predictions</a> · <a href="#cards">Cards</a> · <a href="#games">Minigames</a></p></section>
      <section class="panel cm"><h3>Achievements</h3>${stats ? html`<ul class="ach">${achievements({ ...stats, cards, games }).map(a => html`<li key=${a.t} class=${a.ok ? "ok" : ""}>${a.ok ? "🏅" : "🔒"} ${a.t}</li>`)}</ul>` : ""}<p class="muted small">Cards and minigame scores are from this browser; votes and predictions from your account.</p></section>
      <section class="panel cm"><h3>Membership card</h3>${p ? html`<button class="btn sm mag" onClick=${() => setJob({ title: "Membership card", file: `chelsea-membership-${low(p.display_name).replace(/[^a-z0-9]+/g, "-")}.png`, make: () => memberCard(p) })}>Download membership card</button>` : html`<p class="nrc">Save your profile first.</p>`}</section></div>`}<//></main>`;
}
PAGES.fan = Fan;

/* ---------- 34. Management dashboard (signed-in club admins; every permission enforced by the database) ---------- */
const SECTIONS = () => ({ roster: "Roster & statistics", ...Object.fromEntries(Object.keys(C.CONTENT).map(k => [k, k.replace(/_/g, " ").replace(/^./, c => c.toUpperCase())])) });
const CAN = { owner: () => true, manager: () => true, editor: k => ["news", "fixtures", "results", "transfers", "competitions", "training", "reports"].includes(k), media: k => ["news", "media", "awards", "social", "hall_of_fame", "history", "kits", "reports"].includes(k) };
const canEdit = (s, k) => !!s && !!CAN[s.role] && CAN[s.role](k);
const current = k => k === "roster" ? Object.fromEntries(PLAYERS.map(p => [low(p.name), { pos: p.pos, number: p.number ?? null, secondary: p.secondary || [], available: p.available !== false, availabilityNote: p.availabilityNote || "", stats: p.stats || {} }])) : JSON.parse(JSON.stringify(D[C.CONTENT[k][0]] ?? (C.CONTENT[k][1] === "array" ? [] : {})));
function SectionEditor({ s, k }) {
  const DK = "cfc:mdraft:" + k, [row, setRow] = useState(undefined), [txt, setTxt0] = useState(""), [hist, setHist] = useState([]), [when, setWhen] = useState(""), [busy, setBusy] = useState(false), [err, setErr] = useState(null), [, bump] = useState(0);
  const stk = n => { try { return JSON.parse(sessionStorage.getItem(`cfc:m${n}:` + k)) || []; } catch (e) { return []; } }, put = (n, v) => { try { sessionStorage.setItem(`cfc:m${n}:` + k, JSON.stringify(v.slice(-30))); } catch (e) {} bump(x => x + 1); };
  const snap = () => row ? { data: row.data, status: row.status, publish_at: row.publish_at } : null;
  const setTxt = v => { setTxt0(v); try { sessionStorage.setItem(DK, v); } catch (e) {} }; // unsaved edits survive re-renders
  const load = async () => { setErr(null); try { const r = await C.adminAuth.get(`cfc_content?select=*&key=eq.${k}`); const x = (r || [])[0] || null; setRow(x); let kept = null; try { kept = sessionStorage.getItem(DK); } catch (e) {} setTxt0(kept != null ? kept : JSON.stringify(x ? x.data : current(k), null, 2)); setWhen(x && x.publish_at ? x.publish_at.slice(0, 16) : "");
    setHist(await C.adminAuth.get(`cfc_content_history?select=id,data,status,publish_at,changed_at,changed_by,op&key=eq.${k}&order=id.desc&limit=30`) || []); } catch (e) { setErr(e.message); } };
  useEffect(() => { load(); }, [k]);
  const parse = () => { try { const v = JSON.parse(txt); const want = k === "roster" ? "object" : C.CONTENT[k][1]; if ((want === "array") !== Array.isArray(v) || typeof v !== "object" || v === null) throw new Error(`This section must be a JSON ${want}.`); return v; } catch (e) { setErr(e.message.startsWith("This") ? e.message : "Not valid JSON: " + e.message); return null; } };
  const write = async (data, status, publish_at, label, keepStacks) => { setBusy(true); setErr(null); const before = snap();
    try { await C.adminAuth.rest("POST", "cfc_content", { key: k, data, status, publish_at: publish_at || null, updated_by: s.user, updated_at: new Date().toISOString() }); await C.adminAuth.rest("POST", "cfc_audit", { username: s.user, action: label, details: { table: "cfc_content", key: k, status, publish_at: publish_at || null } }).catch(() => {});
      if (!keepStacks && before) { put("u", [...stk("u"), before]); put("r", []); }
      try { sessionStorage.removeItem(DK); } catch (e) {} C.toast(status === "published" ? (publish_at && new Date(publish_at) > Date.now() ? "Scheduled" : "Published") : "Draft saved"); C.ffRefresh && C.ffRefresh(); await load(); } catch (e) { setErr(e.message); } setBusy(false); };
  const undo = async () => { const u = stk("u"), prev = u.length ? u[u.length - 1] : hist[1] && { data: hist[1].data, status: hist[1].status, publish_at: hist[1].publish_at }; if (!prev) return;
    const cur = snap(); put("u", u.slice(0, -1)); if (cur) put("r", [...stk("r"), cur]); await write(prev.data, prev.status || "draft", prev.publish_at, "undo " + k, true); };
  const redoIt = async () => { const rr = stk("r"); if (!rr.length) return; const n = rr[rr.length - 1], cur = snap(); put("r", rr.slice(0, -1)); if (cur) put("u", [...stk("u"), cur]); await write(n.data, n.status || "draft", n.publish_at, "redo " + k, true); };
  if (row === undefined && !err) return html`<p class="muted">Loading…</p>`;
  const live = row && row.status === "published" && (!row.publish_at || new Date(row.publish_at) <= Date.now());
  return html`<div class="sedit"><p class="small">${row ? html`Status: <b>${row.status}</b>${row.publish_at ? " · goes live " + C.fmtDate(row.publish_at) + " " + new Date(row.publish_at).toLocaleTimeString() : ""}${live ? " · live on the site" : " · not visible to visitors"}` : "Not published online yet. Visitors see the version in js/data.js."}</p>
    <textarea class="jsoned" spellcheck="false" value=${txt} onInput=${e => setTxt(e.target.value)} aria-label=${"JSON for " + k} rows="16"></textarea>
    <p class="muted small">${k === "roster" ? "Per-player changes (position, number, secondary positions, availability, stats). Players themselves are added/removed by official signings and releases (FootyFlow)." : "Same format as this section in js/data.js (see the comments there for each field)."}</p>
    ${err && html`<p class="gno" role="alert">${err}</p>`}
    <div class="btns"><button class="btn sm o" disabled=${busy} onClick=${() => { const v = parse(); v && write(v, "draft", null, "save draft " + k); }}>Save draft</button>
      <button class="btn sm mag" disabled=${busy} onClick=${() => { const v = parse(); v && confirm(`Publish "${k}" to the website now?`) && write(v, "published", null, "publish " + k); }}>Publish now</button>
      <label class="fl inl"><span>Schedule</span><input type="datetime-local" value=${when} onInput=${e => setWhen(e.target.value)}/></label><button class="btn sm o" disabled=${busy || !when} onClick=${() => { const v = parse(); v && write(v, "published", new Date(when).toISOString(), "schedule " + k); }}>Schedule</button>
      <button class="btn sm o" disabled=${busy || (!stk("u").length && hist.length < 2)} onClick=${undo}>Undo</button><button class="btn sm o" disabled=${busy || !stk("r").length} onClick=${redoIt}>Redo</button>
      <button class="btn sm o" disabled=${busy} onClick=${() => setTxt(JSON.stringify(current(k), null, 2))}>Load current site data</button></div>
    ${hist.length ? html`<details class="fxd"><summary>Version history (${hist.length})</summary><ol class="vh2">${hist.map(h => html`<li key=${h.id}>${new Date(h.changed_at).toLocaleString()} · ${h.op} · ${h.status || ""} · ${h.changed_by || ""} <button class="linkish" onClick=${() => setTxt(JSON.stringify(h.data, null, 2))}>Load into editor</button></li>`)}</ol></details>` : ""}</div>`;
}
function PollAdmin({ s }) {
  const [list, setList] = useState([]), [f, setF] = useState({ id: "", title: "", kind: "potm", options: "", closes_at: "", show_results: "after_vote" }), [err, setErr] = useState(null);
  const load = () => C.adminAuth.get("cfc_polls?select=*&order=closes_at.desc").then(setList).catch(e => setErr(e.message)); useEffect(() => { load(); }, []);
  const add = async e => { e.preventDefault(); setErr(null); const options = f.options.split("\n").map(x => x.trim()).filter(Boolean);
    if (!/^[a-z0-9-]{3,40}$/.test(f.id)) return setErr("ID: 3–40 lowercase letters, numbers or dashes."); if (options.length < 2 || options.length > 12) return setErr("2–12 options, one per line."); if (!f.closes_at) return setErr("Set a closing time.");
    try { await C.adminAuth.rest("POST", "cfc_polls", { id: f.id, title: f.title, kind: f.kind, options, closes_at: new Date(f.closes_at).toISOString(), show_results: f.show_results }); C.toast("Vote opened"); load(); } catch (x) { setErr(x.message); } };
  return html`<form class="padm" onSubmit=${add}><div class="fg"><label class="fl"><span>ID</span><input value=${f.id} onInput=${e => setF({ ...f, id: e.target.value })} placeholder="potm-metz-jan"/></label><label class="fl"><span>Title</span><input required value=${f.title} onInput=${e => setF({ ...f, title: e.target.value })}/></label>
    <label class="fl"><span>Type</span><select value=${f.kind} onChange=${e => setF({ ...f, kind: e.target.value })}>${Object.entries(KIND).map(([k, v]) => html`<option key=${k} value=${k}>${v}</option>`)}</select></label><label class="fl"><span>Closes</span><input type="datetime-local" value=${f.closes_at} onInput=${e => setF({ ...f, closes_at: e.target.value })}/></label>
    <label class="fl"><span>Show results</span><select value=${f.show_results} onChange=${e => setF({ ...f, show_results: e.target.value })}><option value="after_vote">After the fan votes</option><option value="after_close">After voting closes</option><option value="always">Always</option></select></label></div>
    <label class="fl"><span>Options (one per line)${f.kind === "potm" || f.kind === "potmonth" ? html` · <button type="button" class="linkish" onClick=${() => { const L = D.LINEUP || {}, xi = [...(L.xi || []), ...(L.subs || [])].filter(n => C.byName[n]); setF({ ...f, options: (xi.length ? xi : PLAYERS.map(p => p.name)).slice(0, 12).join("\n") }); }}>fill with the Starting 7 + subs (max 12)</button>` : ""}</span><textarea rows="5" value=${f.options} onInput=${e => setF({ ...f, options: e.target.value })}></textarea></label>
    ${err && html`<p class="gno">${err}</p>`}<button class="btn sm mag">Open vote</button>
    <ul class="anl">${list.map(p => html`<li key=${p.id}><span>${p.title} (${p.id})</span><b>${new Date(p.closes_at) > Date.now() ? "open until " + C.fmtDate(p.closes_at) : "closed"}</b></li>`)}</ul></form>`;
}
function MatchesAdmin({ s }) {
  const [list, setList] = useState([]), [f, setF] = useState({ match_key: "", home: C.TEAM.name, away: "", comp: "", kickoff: "" }), [err, setErr] = useState(null);
  const load = () => C.adminAuth.get("cfc_prediction_matches?select=*&order=kickoff.desc").then(setList).catch(e => setErr(e.message)); useEffect(() => { load(); }, []);
  const add = async e => { e.preventDefault(); setErr(null); if (!/^[a-z0-9-]{3,60}$/.test(f.match_key)) return setErr("Key: lowercase letters, numbers, dashes."); if (!f.kickoff) return setErr("Set the kick-off time.");
    try { await C.adminAuth.rest("POST", "cfc_prediction_matches", { ...f, kickoff: new Date(f.kickoff).toISOString() }); C.toast("Match opened for predictions"); load(); } catch (x) { setErr(x.message); } };
  const result = async (m, hs, as) => { const h = parseInt(hs, 10), a = parseInt(as, 10); if (!(h >= 0 && a >= 0)) return C.toast("Enter the real score", true);
    if (!confirm(`Record the REAL result ${m.home} ${h}–${a} ${m.away}? Points are calculated from it.`)) return; try { await C.adminAuth.rest("PATCH", "cfc_prediction_matches", { home_score: h, away_score: a }, `?match_key=eq.${m.match_key}`); C.toast("Result saved"); load(); } catch (x) { C.toast(x.message, true); } };
  return html`<form class="padm" onSubmit=${add}><div class="fg"><label class="fl"><span>Key</span><input value=${f.match_key} onInput=${e => setF({ ...f, match_key: e.target.value })} placeholder="che-metz-0110"/></label><label class="fl"><span>Home</span><input value=${f.home} onInput=${e => setF({ ...f, home: e.target.value })}/></label>
    <label class="fl"><span>Away</span><input required value=${f.away} onInput=${e => setF({ ...f, away: e.target.value })}/></label><label class="fl"><span>Competition</span><input value=${f.comp} onInput=${e => setF({ ...f, comp: e.target.value })}/></label><label class="fl"><span>Kick-off</span><input type="datetime-local" value=${f.kickoff} onInput=${e => setF({ ...f, kickoff: e.target.value })}/></label></div>
    ${err && html`<p class="gno">${err}</p>`}<button class="btn sm mag">Open for predictions</button>
    <ul class="anl">${list.map(m => html`<li key=${m.match_key}><span>${m.home} v ${m.away} · ${C.fmtDate(m.kickoff)}</span>${m.home_score != null ? html`<b>${m.home_score}–${m.away_score}</b>` : new Date(m.kickoff) > Date.now() ? html`<b>open</b>` : html`<${ResultIn} m=${m} save=${result}/>`}</li>`)}</ul></form>`;
}
function ResultIn({ m, save }) { const [h, setH] = useState(""), [a, setA] = useState(""); return html`<span class="rin"><input aria-label="Home score" value=${h} onInput=${e => setH(e.target.value.replace(/\D/g, ""))}/>–<input aria-label="Away score" value=${a} onInput=${e => setA(e.target.value.replace(/\D/g, ""))}/><button type="button" class="btn sm o" onClick=${() => save(m, h, a)}>Save result</button></span>`; }
function Squad({ s }) { // availability (players submit their own) + training attendance (managers)
  const mgr = ["owner", "manager"].includes(s.role), [mk, setMk] = useState(""), [av, setAv] = useState([]), [sess, setSess] = useState(""), [att, setAtt] = useState({}), [err, setErr] = useState(null), me = PLAYERS.find(p => low(p.name) === low(s.user));
  const fx = C.FIXTURES.map(f => ({ key: low(`${f.opponent}-${(f.kickoff || f.date || "").slice(0, 10)}`).replace(/[^a-z0-9-]+/g, "-"), label: `v ${C.clubName(f.opponent)} · ${C.fmtDate(f.kickoff || f.date)}` }));
  const tr = (D.TRAINING || []).map((t, i) => ({ key: low(t.id || `${(t.date || "").slice(0, 10)}-${i}`).replace(/[^a-z0-9-]+/g, "-"), label: `${t.title || "Training"} · ${C.fmtDate(t.date)}` }));
  useEffect(() => { if (!mk) return; C.adminAuth.get(`cfc_availability?select=*&match_key=eq.${mk}`).then(setAv).catch(e => setErr(e.message)); }, [mk]);
  useEffect(() => { if (!sess || !mgr) return; C.adminAuth.get(`cfc_attendance?select=*&session_key=eq.${sess}`).then(r => setAtt(Object.fromEntries((r || []).map(x => [x.player, x.status])))).catch(e => setErr(e.message)); }, [sess]);
  const submit = async st => { try { await C.adminAuth.rest("POST", "cfc_availability", { match_key: mk, player: me.name, status: st, updated_at: new Date().toISOString() }); C.toast("Availability sent"); setAv(await C.adminAuth.get(`cfc_availability?select=*&match_key=eq.${mk}`)); } catch (e) { C.toast(e.message, true); } };
  const mark = async (n, st) => { try { await C.adminAuth.rest("POST", "cfc_attendance", { session_key: sess, player: n, status: st }); setAtt({ ...att, [n]: st }); } catch (e) { C.toast(e.message, true); } };
  return html`<div><h4>Match availability</h4>${fx.length ? html`<select value=${mk} onChange=${e => setMk(e.target.value)} aria-label="Match"><option value="">Choose a fixture…</option>${fx.map(f => html`<option key=${f.key} value=${f.key}>${f.label}</option>`)}</select>` : html`<p class="nrc">No fixtures listed.</p>`}
    ${mk && me ? html`<div class="btns">${["available", "maybe", "unavailable"].map(st => html`<button key=${st} class="btn sm o" onClick=${() => submit(st)}>I'm ${st}</button>`)}</div>` : mk && !mgr ? html`<p class="muted small">Your admin username (${s.user}) isn't a squad player, so you can't submit availability.</p>` : ""}
    ${mk && mgr ? html`<ul class="anl">${PLAYERS.map(p => { const a = av.find(x => x.player === p.name); return html`<li key=${p.name}><span>${p.name}</span><b>${a ? a.status : "no reply"}</b></li>`; })}</ul>` : ""}
    ${mgr ? html`<h4>Training attendance</h4>${tr.length ? html`<select value=${sess} onChange=${e => setSess(e.target.value)} aria-label="Training session"><option value="">Choose a session…</option>${tr.map(t => html`<option key=${t.key} value=${t.key}>${t.label}</option>`)}</select>` : html`<p class="nrc">Add sessions in the Training section first.</p>`}
      ${sess ? html`<ul class="anl">${PLAYERS.map(p => html`<li key=${p.name}><span>${p.name}</span><select value=${att[p.name] || ""} onChange=${e => mark(p.name, e.target.value)} aria-label=${p.name + " attendance"}><option value="" disabled>—</option>${["present", "late", "excused", "absent"].map(x => html`<option key=${x}>${x}</option>`)}</select></li>`)}</ul>` : ""}` : ""}${err && html`<p class="gno">${err}</p>`}</div>`;
}
function Backups({ s }) {
  const [busy, setBusy] = useState(false), [log, setLog] = useState(null), fileRef = useRef(null);
  const backup = async () => { setBusy(true); try { const j = await C.adminAuth.rpc("cfc_backup"); const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([JSON.stringify(j, null, 2)], { type: "application/json" }));
      a.download = `chelsea-backup-${new Date().toISOString().slice(0, 10)}.json`; a.click(); C.adminAuth.rest("POST", "cfc_audit", { username: s.user, action: "download backup", details: {} }).catch(() => {}); C.toast("Backup downloaded"); } catch (e) { C.toast(e.message, true); } setBusy(false); };
  const restore = async file => { if (!file) return; let j; try { j = JSON.parse(await file.text()); } catch (e) { return C.toast("That file isn't a backup.", true); } const ct = j && j.content; if (!ct || typeof ct !== "object") return C.toast("That file isn't a backup.", true);
    if (!confirm(`Restore ${Object.keys(ct).length} section(s) from ${j.taken_at || "this backup"}? Restored sections come back as DRAFTS so you can check them before publishing.`)) return; setBusy(true); let n = 0;
    for (const [k, v] of Object.entries(ct)) { if (!/^[a-z_]{2,32}$/.test(k) || !v || typeof v.data !== "object") continue; try { await C.adminAuth.rest("POST", "cfc_content", { key: k, data: v.data, status: "draft", publish_at: null, updated_by: s.user, updated_at: new Date().toISOString() }); n++; } catch (e) {} }
    C.adminAuth.rest("POST", "cfc_audit", { username: s.user, action: "restore backup", details: { sections: n } }).catch(() => {}); C.toast(`${n} section(s) restored as drafts`); setBusy(false); };
  const loadLog = () => C.adminAuth.get("cfc_audit?select=at,username,action,details&order=id.desc&limit=60").then(setLog).catch(e => C.toast(e.message, true));
  return html`<div><div class="btns"><button class="btn sm mag" disabled=${busy} onClick=${backup}>Download full backup</button><button class="btn sm o" disabled=${busy} onClick=${() => fileRef.current.click()}>Restore from backup…</button><input ref=${fileRef} type="file" accept="application/json" hidden onChange=${e => restore(e.target.files[0])}/><button class="btn sm o" onClick=${loadLog}>Show activity log</button></div>
    ${log ? html`<ol class="vh2">${log.map((l, i) => html`<li key=${i}>${new Date(l.at).toLocaleString()} · <b>${l.username}</b> · ${l.action}${l.details && l.details.key ? " · " + l.details.key : ""}</li>`)}</ol>` : ""}</div>`;
}
function Manage() {
  const [s, setS] = useState(C.adminSession()); useEffect(() => { const f = () => setS(C.adminSession()); addEventListener("cfc:auth", f); return () => removeEventListener("cfc:auth", f); }, []);
  const ss = (n, d) => { try { return sessionStorage.getItem("cfc:m:" + n) || d; } catch (e) { return d; } }, sv = (n, v) => { try { sessionStorage.setItem("cfc:m:" + n, v); } catch (e) {} };
  const secs = SECTIONS(), mine = Object.keys(secs).filter(k => canEdit(s, k)), [k, setK0] = useState(() => ss("sec", mine[0] || "")), [tab, setTab0] = useState(() => ss("tab", "content")), mgr = s && ["owner", "manager"].includes(s.role);
  const setK = v => { sv("sec", v); setK0(v); }, setTab = v => { sv("tab", v); setTab0(v); }; // the page can re-render on a live data sync: keep the place
  useEffect(() => { if (!mine.includes(k)) setK(mine[0] || ""); }, [s && s.role]);
  if (!C.sbCfg()) return html`<main class="page"><${Hero} sm kick="ADMIN" title="MANAGEMENT"><p>The online management dashboard.</p><//><${Band} first><${NoBackend} what="Online editors"/><//></main>`;
  if (!s) return html`<main class="page"><${Hero} sm kick="ADMIN" title="MANAGEMENT"><p>Club staff only.</p><//><${Band} first><p>Please <a href="#admin">sign in as a club admin</a> first.</p><//></main>`;
  const tabs = [["content", "Content editors"], ...(["owner", "manager", "media"].includes(s.role) ? [["polls", "Fan votes"]] : []), ...(["owner", "manager", "editor"].includes(s.role) ? [["preds", "Predictions"]] : []), ["squad", "Squad"], ...(mgr ? [["backup", "Backups & log"]] : [])];
  return html`<main class="page"><${Hero} sm kick="ADMIN" title="MANAGEMENT"><p>Signed in as ${s.user} (${s.role}). You only see the tools your role allows; the database enforces it.</p><//>
    <${Band} first><div class="subnav">${tabs.map(([t, l]) => html`<button key=${t} class="tab" aria-pressed=${tab === t} onClick=${() => setTab(t)}>${l}</button>`)}</div>
    ${tab === "content" ? (mine.length ? html`<div class="mgrid"><nav class="msecs" aria-label="Sections">${mine.map(x => html`<button key=${x} class="tab" aria-pressed=${k === x} onClick=${() => setK(x)}>${secs[x]}</button>`)}</nav><section class="panel cm"><h3>${secs[k]}</h3><${SectionEditor} key=${k} s=${s} k=${k}/></section></div>` : html`<p class="nrc">Your role can't edit content sections.</p>`)
      : tab === "polls" ? html`<section class="panel cm"><h3>Fan votes</h3><${PollAdmin} s=${s}/></section>` : tab === "preds" ? html`<section class="panel cm"><h3>Prediction matches</h3><${MatchesAdmin} s=${s}/></section>`
      : tab === "squad" ? html`<section class="panel cm"><h3>Squad</h3><${Squad} s=${s}/></section>` : html`<section class="panel cm"><h3>Backups & activity log</h3><${Backups} s=${s}/></section>`}<//></main>`;
}
PAGES.manage = Manage;
window.CFC_FANS = { fanAuth, pts, achievements };
})();
