/* Accounts hub — sign in, create account, my account (profile, settings, security, notifications) and the team rules.
   Talks to Supabase through js/auth.js. The browser never decides permissions: every write is checked by the database
   (supabase/migrations/005_accounts.sql). Developed by Rayisfake12/xmisex. */
(() => {
const C = window.CFC, { html, useState, useEffect, useRef, useMemo } = C;
const { PLAYERS, POS, Hero, Band, Empty, TEAM } = C;
const PAGES = window.CFC_PAGES, A = window.CFC_AUTH;
const toast = (m, e) => C.toast(m, e), sfx = n => C.sfx && C.sfx(n);
const useAuth = () => { const [, re] = useState(0); useEffect(() => A.sub(() => re(x => x + 1)), []); return [A.session(), A.me()]; };
const go = h => { location.hash = h; };
const fmt = d => d ? new Date(d).toLocaleString([], { dateStyle: "medium", timeStyle: "short" }) : "—";
const avatarOf = me => me.avatar_url || (me.roster_key && C.byName[me.roster_key] && C.byName[me.roster_key].photo) || null;
const NAME_RE = /^[A-Za-z0-9 _.-]{2,24}$/, ROBLOX_RE = /^[A-Za-z0-9_]{3,20}$/, ROBLOX_URL_RE = /^https:\/\/(www\.)?roblox\.com\/users\/[0-9]{1,15}\/profile\/?$/;

/* ---------- shared bits ---------- */
const NotSetUp = () => html`<div class="authnote"><b>Accounts aren't switched on yet</b><p>Club management is still connecting the account system (Supabase). Everything else on the site works without an account. Check back soon.</p></div>`;
const Field = ({ label, hint, err, children }) => html`<label class=${"af" + (err ? " bad" : "")}><span>${label}</span>${children}${err ? html`<em role="alert">${err}</em>` : hint ? html`<small>${hint}</small>` : ""}</label>`;
const DiscordBtn = ({ remember, label = "Continue with Discord" }) => {
  const [busy, setBusy] = useState(false);
  return html`<button type="button" class="btn discord" disabled=${busy || !A.configured()} onClick=${async () => { setBusy(true); sfx("click"); try { await A.discord(remember); } catch (e) { toast(e.message, true); setBusy(false); } }}>
    <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="currentColor" d="M20.3 4.4A19.8 19.8 0 0 0 15.4 3l-.6 1.3a18.4 18.4 0 0 0-5.6 0L8.6 3a19.7 19.7 0 0 0-4.9 1.5C.6 9.1-.3 13.6.1 18.1a19.9 19.9 0 0 0 6.1 3l1.3-2.1c-.7-.3-1.4-.6-2-1l.5-.4a14.2 14.2 0 0 0 12.1 0l.5.4c-.6.4-1.3.7-2 1l1.3 2.1a19.8 19.8 0 0 0 6-3c.5-5.2-.8-9.7-3.6-13.7ZM8.3 15.3c-1.2 0-2.2-1.1-2.2-2.4s1-2.4 2.2-2.4 2.2 1.1 2.2 2.4-1 2.4-2.2 2.4Zm7.4 0c-1.2 0-2.2-1.1-2.2-2.4s1-2.4 2.2-2.4 2.2 1.1 2.2 2.4-1 2.4-2.2 2.4Z"/></svg>
    ${busy ? "Opening Discord…" : label}</button>`;
};
// Hide "Continue with Discord" until the Discord provider is switched on in Supabase Auth.
let discordP; const useDiscordOn = () => { const [on, setOn] = useState(false); useEffect(() => { const c = TEAM.footyflow; if (!A.configured()) return;
  discordP = discordP || fetch(c.url + "/auth/v1/settings", { headers: { apikey: c.anonKey } }).then(r => r.json()).then(j => !!(j.external && j.external.discord)).catch(() => false);
  discordP.then(setOn); }, []); return on; };
const Strength = ({ pw }) => { const sc = [/.{8,}/, /[A-Z]/, /[a-z]/, /\d/, /[^A-Za-z0-9]/, /.{12,}/].filter(r => r.test(pw)).length;
  const t = ["Too short", "Weak", "Weak", "OK", "Good", "Strong", "Very strong"][sc]; return pw ? html`<div class="pwm" data-s=${sc}><i style=${{ width: (sc / 6 * 100) + "%" }}></i><span>${t}</span></div>` : null; };
const AuthShell = ({ title, sub, children }) => html`<main class="page authpg"><div class="authbg" aria-hidden="true"><i></i><i></i><i></i><b class="flood l"></b><b class="flood r"></b><s class="authpitch"></s></div>
  <aside class="authside" aria-hidden="true"><img src=${TEAM.logo} alt=""/><small>Chelsea · Pride of London</small><h2>Join the <em>Blues</em></h2>
    <ul><li>Live match centre, lineups and alerts</li><li>Link your roster profile and get verified</li><li>Availability, schedule and club news in one place</li></ul></aside>
  <section class="authcard"><img class="authcrest" src=${TEAM.logo} alt=""/><h1>${title}</h1>${sub ? html`<p class="muted">${sub}</p>` : ""}${children}
  <p class="authfoot">Browsing the site never needs an account. We only store what the club needs: no real names, ages or addresses.</p></section></main>`;

/* ---------- sign in ---------- */
function Login() {
  const dOn = useDiscordOn(), [ss] = useAuth(), pend = A.pending(), [mode, setMode] = useState(pend ? "mfa" : A.redirectError ? "err" : "in"), [f, setF] = useState({ email: "", pw: "", remember: true, code: "" }), [err, setErr] = useState(A.redirectError || ""), [busy, setBusy] = useState(false), [factor, setFactor] = useState(pend ? pend.mfa : null), [sent, setSent] = useState(false);
  useEffect(() => { A.redirectError = null; }, []);
  useEffect(() => { if (ss && !factor && mode !== "mfa") go("#account"); }, [ss]);
  if (!A.configured()) return html`<${AuthShell} title="Sign in"><${NotSetUp}/><//>`;
  const set = k => e => setF({ ...f, [k]: e.target.type === "checkbox" ? e.target.checked : e.target.value });
  const submit = async e => { e.preventDefault(); setErr(""); setBusy(true);
    try {
      if (mode === "forgot") { await A.recover(f.email.trim()); setSent(true); sfx("success"); }
      else if (mode === "mfa") { await A.mfaVerify(factor, f.code); toast("Signed in"); go("#account"); }
      else { const need = await A.signIn(f.email.trim(), f.pw, f.remember); if (need) { setFactor(need); setMode("mfa"); } else { toast("Welcome back"); go("#account"); } }
    } catch (x) { setErr(x.message); sfx("error"); } setBusy(false); };
  if (mode === "forgot") return html`<${AuthShell} title="Reset your password" sub="We'll email you a link to choose a new password.">
    ${sent ? html`<div class="authok" role="status"><b>Check your inbox</b><p>If an account exists for ${f.email}, a reset link is on its way. Open it in this browser.</p></div>` : html`<form class="authf" onSubmit=${submit}>
      <${Field} label="Email" err=${err}><input type="email" required autocomplete="email" value=${f.email} onInput=${set("email")}/><//>
      <button class="btn mag" disabled=${busy}>${busy ? "Sending…" : "Send reset link"}</button></form>`}
    <p class="authsw"><button class="linkish" onClick=${() => { setMode("in"); setSent(false); setErr(""); }}>← Back to sign in</button></p><//>`;
  if (mode === "mfa") return html`<${AuthShell} title="Two-step check" sub="Enter the 6-digit code from your authenticator app.">
    <form class="authf" onSubmit=${submit}><${Field} label="Code" err=${err}><input inputmode="numeric" autocomplete="one-time-code" maxlength="6" pattern="[0-9]{6}" required value=${f.code} onInput=${set("code")}/><//>
      <button class="btn mag" disabled=${busy}>${busy ? "Checking…" : "Verify"}</button></form>
    <p class="authsw"><button class="linkish" onClick=${() => { A.signOut(); setMode("in"); setFactor(null); }}>Use a different account</button></p><//>`;
  return html`<${AuthShell} title="Welcome back" sub="Sign in to your Chelsea account.">
    ${err ? html`<div class="autherr" role="alert">${err}</div>` : ""}
    ${dOn ? html`<${DiscordBtn} remember=${f.remember}/><div class="author"><span>or with email</span></div>` : ""}
    <form class="authf" onSubmit=${submit}>
      <${Field} label="Email"><input type="email" required autocomplete="email" value=${f.email} onInput=${set("email")}/><//>
      <${Field} label="Password"><input type="password" required autocomplete="current-password" value=${f.pw} onInput=${set("pw")}/><//>
      <div class="authrow"><label class="chk"><input type="checkbox" checked=${f.remember} onChange=${set("remember")}/> Remember me</label><button type="button" class="linkish" onClick=${() => { setMode("forgot"); setErr(""); }}>Forgot password?</button></div>
      <button class="btn mag" disabled=${busy}>${busy ? "Signing in…" : "Sign in"}</button></form>
    <p class="authsw">New here? <a href="#register">Create an account</a></p><//>`;
}

/* ---------- create account ---------- */
function Register() {
  const dOn = useDiscordOn(), [ss] = useAuth(), [f, setF] = useState({ name: "", email: "", pw: "", pw2: "", remember: true, ok: false }), [err, setErr] = useState({}), [busy, setBusy] = useState(false), [done, setDone] = useState(false), [regOn, setRegOn] = useState(true);
  useEffect(() => { if (ss) go("#account"); }, [ss]);
  useEffect(() => { if (A.configured()) A.req("GET", "cfc_features?select=enabled&key=eq.registration").then(r => setRegOn(!(r && r[0] && r[0].enabled === false))).catch(() => {}); }, []);
  if (!A.configured()) return html`<${AuthShell} title="Create account"><${NotSetUp}/><//>`;
  if (!regOn) return html`<${AuthShell} title="Create account"><div class="authnote"><b>Registration is paused</b><p>Club management has temporarily closed new sign-ups. Existing members can still <a href="#login">sign in</a>.</p></div><//>`;
  const set = k => e => setF({ ...f, [k]: e.target.type === "checkbox" ? e.target.checked : e.target.value });
  const submit = async e => { e.preventDefault(); const er = {};
    if (!NAME_RE.test(f.name.trim())) er.name = "2–24 letters, numbers, spaces, _ . or -";
    if (f.pw.length < 8) er.pw = "At least 8 characters"; if (f.pw !== f.pw2) er.pw2 = "Passwords don't match"; if (!f.ok) er.ok = "Please confirm";
    setErr(er); if (Object.keys(er).length) return sfx("error"); setBusy(true);
    try { const r = await A.signUp(f.email.trim(), f.pw, f.remember, f.name.trim()); if (r === "in") { toast("Account created — welcome!"); go("#account"); } else { setDone(true); sfx("success"); } }
    catch (x) { setErr({ form: x.message }); sfx("error"); } setBusy(false); };
  if (done) return html`<${AuthShell} title="Check your email"><div class="authok" role="status"><b>One more step</b><p>We sent a confirmation link to <b>${f.email}</b>. Open it in this browser to activate your account.</p></div><p class="authsw"><a href="#login">Back to sign in</a></p><//>`;
  return html`<${AuthShell} title="Join the club" sub="Create a free Chelsea supporter account.">
    ${err.form ? html`<div class="autherr" role="alert">${err.form}</div>` : ""}
    ${dOn ? html`<${DiscordBtn} remember=${f.remember} label="Sign up with Discord"/><div class="author"><span>or with email</span></div>` : ""}
    <form class="authf" onSubmit=${submit} noValidate>
      <${Field} label="Display name" hint="Shown on your profile. Don't use your real full name." err=${err.name}><input required maxlength="24" autocomplete="nickname" value=${f.name} onInput=${set("name")}/><//>
      <${Field} label="Email" hint="Private — never shown to anyone, including management."><input type="email" required autocomplete="email" value=${f.email} onInput=${set("email")}/><//>
      <${Field} label="Password" err=${err.pw}><input type="password" required minlength="8" autocomplete="new-password" value=${f.pw} onInput=${set("pw")}/><${Strength} pw=${f.pw}/><//>
      <${Field} label="Confirm password" err=${err.pw2}><input type="password" required autocomplete="new-password" value=${f.pw2} onInput=${set("pw2")}/><//>
      <label class=${"chk" + (err.ok ? " bad" : "")}><input type="checkbox" checked=${f.ok} onChange=${set("ok")}/> I'll follow the <a href="#rules" target="_blank">club rules</a> and keep my account to myself.</label>
      <label class="chk"><input type="checkbox" checked=${f.remember} onChange=${set("remember")}/> Remember me on this device</label>
      <button class="btn mag" disabled=${busy}>${busy ? "Creating…" : "Create account"}</button></form>
    <p class="authsw">Already a member? <a href="#login">Sign in</a></p><//>`;
}

/* ---------- my account ---------- */
const TABS = [["profile", "Profile"], ["dashboard", "Dashboard"], ["notifications", "Notifications"], ["schedule", "Schedule"], ["achievements", "Achievements"], ["settings", "Settings"], ["security", "Security"]];
function Account() {
  const [ss, me] = useAuth(), sub = decodeURIComponent(location.hash.slice(1)).split("~")[1] || "profile", [tab, setTab] = useState(TABS.some(t => t[0] === sub) ? sub : "profile");
  useEffect(() => { const f = () => { const t = decodeURIComponent(location.hash.slice(1)).split("~")[1] || "profile"; if (TABS.some(x => x[0] === t)) setTab(t); }; addEventListener("hashchange", f); return () => removeEventListener("hashchange", f); }, []);
  useEffect(() => { if (ss && !me) A.loadMe(); }, [ss]);
  if (!A.configured()) return html`<${AuthShell} title="My account"><${NotSetUp}/><//>`;
  if (!ss) return html`<${AuthShell} title="My account" sub="Sign in to see your account."><a class="btn mag" href="#login">Sign in</a><a class="btn o" href="#register" style=${{ marginTop: "10px" }}>Create account</a><//>`;
  if (!me) return html`<main class="page ffload" aria-busy="true"><div class="ffspin"></div></main>`;
  const pick = t => { setTab(t); history.replaceState(null, "", "#account" + (t === "profile" ? "" : "~" + t)); sfx("click"); };
  const P = { profile: Profile, dashboard: Dashboard, notifications: Notifications, schedule: Schedule, achievements: Achievements, settings: Settings, security: Security }[tab];
  return html`<main class="page acctpg"><section class="accthero"><div class="wrap">
      <div class="acctav">${avatarOf(me) ? html`<img src=${avatarOf(me)} alt="" referrerpolicy="no-referrer"/>` : html`<b>${me.display_name.slice(0, 1).toUpperCase()}</b>`}</div>
      <div><small class="kk">${me.roleLabel}${me.roster_key ? " · linked to " + me.roster_key : ""}</small><h1>${me.display_name}</h1>
        <div class="acctbadges">${me.role !== "verified_player" ? html`<span class=${"rb r-" + me.role}>${me.roleLabel}</span>` : ""}${me.roster_key && ["verified_player", "captain", "vice_captain"].includes(me.role) ? html`<span class="rb ver">✔ Verified player</span>` : ""}${me.suspended ? html`<span class="rb sus">Suspended</span>` : ""}</div></div></div></section>
    <div class="wrap accttabs" role="tablist">${TABS.map(([k, t]) => html`<button key=${k} role="tab" aria-selected=${tab === k} class=${"tab" + (tab === k ? " on" : "")} onClick=${() => pick(k)}>${t}</button>`)}</div>
    <${Band} first><${P} me=${me}/><//></main>`;
}
const Soon = () => html`<${Empty} icon="cal" title="Loading">This part of your account is still loading.<//>`;

function Profile({ me }) {
  const [vr, setVr] = useState(null), [rules, setRules] = useState(null), [f, setF] = useState({ roblox: me.roblox_username || "", url: me.roblox_url || "", roster: "", note: "" }), [busy, setBusy] = useState(false), [err, setErr] = useState("");
  const load = () => { A.req("GET", "cfc_verifications?select=id,roblox_username,roster_key,status,review_note,created_at&order=created_at.desc&limit=3").then(setVr).catch(() => setVr([]));
    A.req("GET", "cfc_rules?select=version,title,items,requires_ack,published_at&order=version.desc&limit=1").then(r => setRules(r && r[0])).catch(() => {}); };
  useEffect(load, []);
  const pending = (vr || []).find(v => v.status === "pending"), verified = !!me.roster_key;
  const request = async e => { e.preventDefault(); setErr("");
    if (!ROBLOX_RE.test(f.roblox)) return setErr("Roblox usernames are 3–20 letters, numbers or _"); if (f.url && !ROBLOX_URL_RE.test(f.url.trim())) return setErr("Use your profile link, like https://www.roblox.com/users/12345/profile");
    setBusy(true); try { await A.req("POST", "cfc_verifications", { roblox_username: f.roblox, roblox_url: f.url.trim() || null, roster_key: f.roster || null, note: f.note.trim() || null }, "return=minimal"); toast("Request sent to management"); load(); }
    catch (x) { setErr(/duplicate|unique/.test(x.message) ? "You already have a request waiting." : x.message); } setBusy(false); };
  const ack = async () => { try { await A.req("POST", "cfc_rule_acks", { version: rules.version }, "return=minimal"); toast("Thanks — rules acknowledged"); A.loadMe(); } catch (x) { toast(x.message, true); } };
  const needsAck = rules && rules.requires_ack && verified && (me.rules_version || 0) < rules.version;
  return html`<div class="acctgrid">
    ${needsAck ? html`<section class="panel pad acctwarn"><h3>New team rules to acknowledge</h3><p>Version ${rules.version} of the team rules was published ${fmt(rules.published_at)}. Please read and acknowledge them.</p><div class="btns"><a class="btn o" href="#rules">Read the rules</a><button class="btn mag" onClick=${ack}>I've read and accept them</button></div></section>` : ""}
    <section class="panel pad"><h3>About you</h3><dl class="acctdl">
      <dt>Display name</dt><dd>${me.display_name}</dd><dt>Role</dt><dd>${me.roleLabel}</dd><dt>Member since</dt><dd>${fmt(me.created_at)}</dd>
      <dt>Roblox</dt><dd>${me.roblox_username || "Not added"}</dd><dt>Discord</dt><dd>${me.discord_username || "Not connected"}</dd>
      <dt>Favourite player</dt><dd>${me.fav_player || "—"}</dd><dt>Profile visibility</dt><dd>${{ public: "Everyone", members: "Signed-in members", private: "Only me" }[me.visibility]}</dd></dl>
      <div class="btns"><button class="btn sm o" onClick=${() => go("#account~settings")}>Edit profile</button>${me.roster_key ? html`<a class="btn sm o" href=${"#player-" + C.slug(me.roster_key)}>My roster profile</a>` : ""}</div></section>
    <section class="panel pad"><h3>Player verification</h3>
      ${verified ? html`<p class="ok">✔ Your account is linked to the roster profile <b>${me.roster_key}</b>.</p><p class="muted small">Being verified on the website doesn't register you with any league — leagues handle their own signings and registrations.</p>`
        : pending ? html`<p>Your request (Roblox <b>${pending.roblox_username}</b>${pending.roster_key ? ", roster profile " + pending.roster_key : ""}) is waiting for management. Sent ${fmt(pending.created_at)}.</p>
            <button class="btn sm o" onClick=${async () => { try { await A.req("DELETE", `cfc_verifications?id=eq.${pending.id}`); load(); } catch (x) { toast(x.message, true); } }}>Withdraw request</button>`
        : html`<p class="muted">Play for Chelsea? Ask management to link your account to your roster profile. Website accounts are never added to the official roster automatically.</p>
          ${(vr || []).filter(v => v.status === "rejected").slice(0, 1).map(v => html`<p class="autherr" key=${v.id}>Last request wasn't approved${v.review_note ? ": " + v.review_note : "."}</p>`)}
          <form class="authf" onSubmit=${request}>
            <${Field} label="Roblox username"><input required value=${f.roblox} onInput=${e => setF({ ...f, roblox: e.target.value.trim() })}/><//>
            <${Field} label="Roblox profile link (optional)" hint="https://www.roblox.com/users/…/profile"><input type="url" value=${f.url} onInput=${e => setF({ ...f, url: e.target.value })}/><//>
            <${Field} label="Which roster profile is you?"><select value=${f.roster} onChange=${e => setF({ ...f, roster: e.target.value })}><option value="">Not sure / new player</option>${PLAYERS.map(p => html`<option key=${p.name}>${p.name}</option>`)}</select><//>
            <${Field} label="Note for management (optional)"><textarea maxlength="500" rows="2" value=${f.note} onInput=${e => setF({ ...f, note: e.target.value })}></textarea><//>
            ${err ? html`<div class="autherr" role="alert">${err}</div>` : ""}<button class="btn mag" disabled=${busy}>${busy ? "Sending…" : "Request verification"}</button></form>`}</section></div>`;
}

const KINDS = { match: "Upcoming matches", schedule: "Schedule changes", lineup: "Lineup announcements", broadcast: "Live broadcasts", announcement: "Club announcements", availability: "Availability requests",
  verification: "Verification updates", award: "Awards", management: "Management messages", website: "Website updates", rules: "Rule updates", role: "Role changes" };
function Notifications({ me }) {
  const [list, setList] = useState(null), [reads, setReads] = useState(new Set()), [filter, setFilter] = useState("all");
  const load = () => Promise.all([A.req("GET", "cfc_notifications?select=id,kind,title,body,link,publish_at,audience&order=publish_at.desc&limit=100"), A.req("GET", "cfc_notif_reads?select=notif_id")])
    .then(([n, r]) => { const muted = me.notif_prefs || {}; setList((n || []).filter(x => x.publish_at <= new Date().toISOString() && muted[x.kind] !== false)); setReads(new Set((r || []).map(x => x.notif_id))); }).catch(e => { setList([]); toast(e.message, true); });
  useEffect(() => { load(); }, []);
  const mark = async id => { try { await A.req("POST", "cfc_notif_reads", { notif_id: id }, "resolution=ignore-duplicates,return=minimal"); setReads(new Set([...reads, id])); dispatchEvent(new Event("cfc:notif")); } catch (e) {} };
  const all = async () => { try { await A.rpc("cfc_mark_all_read"); toast("All marked as read"); load(); dispatchEvent(new Event("cfc:notif")); } catch (e) { toast(e.message, true); } };
  if (!list) return html`<div class="ffspin"></div>`;
  const shown = list.filter(n => filter === "all" || (filter === "unread" ? !reads.has(n.id) : n.kind === filter));
  return html`<section class="panel pad"><div class="nhead"><h3>Notifications</h3><div class="btns"><select value=${filter} onChange=${e => setFilter(e.target.value)} aria-label="Filter"><option value="all">All</option><option value="unread">Unread</option>${Object.entries(KINDS).map(([k, t]) => html`<option key=${k} value=${k}>${t}</option>`)}</select>
      <button class="btn sm o" onClick=${all} disabled=${!list.some(n => !reads.has(n.id))}>Mark all as read</button></div></div>
    ${!shown.length ? html`<${Empty} icon="bell" title="Nothing here yet">Match reminders, lineups, broadcasts and club messages will show up here.<//>` : html`<ul class="nlist">${shown.map((n, i) => html`<li key=${n.id} class=${"n-" + n.kind + (reads.has(n.id) ? "" : " unread")} style=${{ "--i": Math.min(i, 12) }}>
      <span class="nk">${KINDS[n.kind] || n.kind}</span><b>${n.title}</b>${n.body ? html`<p>${n.body}</p>` : ""}<small>${fmt(n.publish_at)}</small>
      <div class="nact">${n.link ? html`<a class="btn sm o" href=${n.link} target=${/^https:/.test(n.link) ? "_blank" : null} rel="noopener" onClick=${() => mark(n.id)}>Open</a>` : ""}${!reads.has(n.id) ? html`<button class="linkish" onClick=${() => mark(n.id)}>Mark as read</button>` : ""}</div></li>`)}</ul>`}
    <p class="muted small">Choose which kinds you get in <button class="linkish" onClick=${() => go("#account~settings")}>Settings</button>.</p></section>`;
}

function Settings({ me }) {
  const tzs = useMemo(() => { try { return Intl.supportedValuesOf("timeZone"); } catch (e) { return ["UTC", "Europe/London", "America/New_York", "America/Los_Angeles", "Europe/Berlin", "Asia/Tokyo"]; } }, []);
  const [f, setF] = useState({ display_name: me.display_name, avatar_url: me.avatar_url || "", roblox_username: me.roblox_username || "", timezone: me.timezone || Intl.DateTimeFormat().resolvedOptions().timeZone, visibility: me.visibility,
    fav_player: me.fav_player || "", fav_position: me.fav_position || "" }), [np, setNp] = useState({ ...Object.fromEntries(Object.keys(KINDS).map(k => [k, true])), ...me.notif_prefs }), [site, setSite] = useState(me.prefs.site || null), [err, setErr] = useState(""), [busy, setBusy] = useState(false);
  const dev = C.devicePrefs.get(), [d, setD] = useState(dev);
  const save = async e => { e && e.preventDefault(); setErr("");
    if (!NAME_RE.test(f.display_name.trim())) return setErr("Display name: 2–24 letters, numbers, spaces, _ . or -");
    if (f.avatar_url && !/^https:\/\/[^\s"'<>]+$/.test(f.avatar_url.trim())) return setErr("Profile picture must be an https:// image link");
    if (f.roblox_username && !ROBLOX_RE.test(f.roblox_username)) return setErr("Roblox usernames are 3–20 letters, numbers or _");
    setBusy(true); try { await A.req("PATCH", `cfc_profiles?user_id=eq.${me.user_id}`, { display_name: f.display_name.trim(), avatar_url: f.avatar_url.trim() || null, roblox_username: me.roster_key ? me.roblox_username : f.roblox_username || null,
      timezone: f.timezone, visibility: f.visibility, fav_player: f.fav_player || null, fav_position: f.fav_position || null, notif_prefs: np, prefs: { ...me.prefs, site }, updated_at: new Date().toISOString() }, "return=minimal");
      await A.loadMe(); toast("Settings saved"); } catch (x) { setErr(x.message); sfx("error"); } setBusy(false); };
  const upload = async file => { if (!file) return; if (!/^image\/(png|jpeg|webp|gif)$/.test(file.type) || file.size > 2 * 1048576) return toast("Use a PNG, JPG, WebP or GIF under 2 MB", true);
    try { const c = TEAM.footyflow, ss = await A.fresh(), path = `avatars/${me.user_id}/${Date.now()}.${file.type.split("/")[1]}`;
      const r = await fetch(`${c.url}/storage/v1/object/cfc-media/${path}`, { method: "POST", headers: { apikey: c.anonKey, Authorization: "Bearer " + ss.token, "Content-Type": file.type, "x-upsert": "true" }, body: file });
      if (!r.ok) throw new Error("Upload failed (" + r.status + ")"); setF({ ...f, avatar_url: `${c.url}/storage/v1/object/public/cfc-media/${path}` }); toast("Picture uploaded — press Save"); } catch (x) { toast(x.message, true); } };
  const applyDevice = () => { C.devicePrefs.apply(d); toast("Applied on this device"); };
  return html`<form class="acctgrid" onSubmit=${save}>
    <section class="panel pad"><h3>Profile</h3>
      <${Field} label="Display name"><input maxlength="24" value=${f.display_name} onInput=${e => setF({ ...f, display_name: e.target.value })}/><//>
      <${Field} label="Profile picture" hint="Upload a picture or paste an https:// link."><div class="avrow">${f.avatar_url ? html`<img src=${f.avatar_url} alt="" referrerpolicy="no-referrer"/>` : ""}<input type="url" placeholder="https://…" value=${f.avatar_url} onInput=${e => setF({ ...f, avatar_url: e.target.value })}/>
        <label class="btn sm o">Upload<input type="file" accept="image/png,image/jpeg,image/webp,image/gif" hidden onChange=${e => upload(e.target.files[0])}/></label></div><//>
      <${Field} label="Roblox username" hint=${me.roster_key ? "Locked while you're a verified player — ask management to change it." : ""}><input value=${f.roblox_username} disabled=${!!me.roster_key} onInput=${e => setF({ ...f, roblox_username: e.target.value.trim() })}/><//>
      <${Field} label="Favourite Chelsea player"><select value=${f.fav_player} onChange=${e => setF({ ...f, fav_player: e.target.value })}><option value="">—</option>${PLAYERS.map(p => html`<option key=${p.name}>${p.name}</option>`)}</select><//>
      <${Field} label="Favourite position"><select value=${f.fav_position} onChange=${e => setF({ ...f, fav_position: e.target.value })}><option value="">—</option>${["GK", "DEF", "MID", "ATT"].map(k => html`<option key=${k} value=${k}>${POS[k].one}</option>`)}</select><//>
      <${Field} label="Timezone"><select value=${f.timezone} onChange=${e => setF({ ...f, timezone: e.target.value })}>${tzs.map(t => html`<option key=${t}>${t}</option>`)}</select><//>
      <${Field} label="Who can see my profile"><select value=${f.visibility} onChange=${e => setF({ ...f, visibility: e.target.value })}><option value="public">Everyone</option><option value="members">Signed-in members</option><option value="private">Only me (and management)</option></select><//></section>
    <section class="panel pad"><h3>Notifications</h3><p class="muted small">Pick what you want to hear about. Management messages about your account always arrive.</p>
      <div class="togs">${Object.entries(KINDS).map(([k, t]) => html`<label key=${k} class="tog"><input type="checkbox" checked=${np[k] !== false} disabled=${k === "role" || k === "verification"} onChange=${e => setNp({ ...np, [k]: e.target.checked })}/><span></span>${t}</label>`)}
        <label class="tog"><input type="checkbox" checked=${!!np.supporter_news} onChange=${e => setNp({ ...np, supporter_news: e.target.checked })}/><span></span>Supporter news and offers from the club</label></div></section>
    <section class="panel pad"><h3>Look and sound</h3>
      <div class="segrow"><b>This device</b><small>Saved in this browser only.</small></div>
      <${Field} label="Theme"><select value=${d.theme} onChange=${e => setD({ ...d, theme: e.target.value })}>${C.devicePrefs.themes().map(([k, t]) => html`<option key=${k} value=${k}>${t}</option>`)}</select><//>
      <${Field} label="Graphics quality"><select value=${d.quality} onChange=${e => setD({ ...d, quality: e.target.value })}><option value="">Automatic</option>${C.devicePrefs.qualities().map(([k, t]) => html`<option key=${k} value=${k}>${t}</option>`)}</select><//>
      <${Field} label="Animation"><select value=${d.fx} onChange=${e => setD({ ...d, fx: e.target.value })}><option value="full">Full effects</option><option value="reduced">Reduced motion</option><option value="off">Off</option></select><//>
      <label class="tog"><input type="checkbox" checked=${d.sounds} onChange=${e => setD({ ...d, sounds: e.target.checked })}/><span></span>Sound effects</label>
      <label class="tog"><input type="checkbox" checked=${d.music} onChange=${e => setD({ ...d, music: e.target.checked })}/><span></span>Chelsea Radio music</label>
      <div class="btns"><button type="button" class="btn sm o" onClick=${applyDevice}>Apply on this device</button><button type="button" class="btn sm o" onClick=${() => { setSite(d); toast("Will be saved to your account — press Save"); }}>Use these on all my devices</button>
        ${site ? html`<button type="button" class="linkish" onClick=${() => setSite(null)}>Stop syncing</button>` : ""}</div>
      <p class="muted small">${site ? "Account-wide: applied automatically when you sign in on another device." : "Not synced — each device keeps its own look and sound."}</p></section>
    <div class="acctsave">${err ? html`<div class="autherr" role="alert">${err}</div>` : ""}<button class="btn mag" disabled=${busy}>${busy ? "Saving…" : "Save settings"}</button></div></form>`;
}

function Security({ me }) {
  const ss = A.session(), [pw, setPw] = useState({ a: "", b: "" }), [busy, setBusy] = useState(""), [factors, setFactors] = useState(null), [enroll, setEnroll] = useState(null), [code, setCode] = useState(""), [del, setDel] = useState(""), [email, setEmail] = useState("");
  const recovering = A.recovering();
  const loadF = () => A.factors().then(setFactors).catch(() => setFactors([]));
  useEffect(() => { loadF(); }, []);
  const run = async (k, fn, ok) => { setBusy(k); try { await fn(); ok && toast(ok); } catch (x) { toast(x.message, true); } setBusy(""); };
  const changePw = e => { e.preventDefault(); if (pw.a.length < 8) return toast("At least 8 characters", true); if (pw.a !== pw.b) return toast("Passwords don't match", true); run("pw", async () => { await A.updatePassword(pw.a); setPw({ a: "", b: "" }); }, "Password changed"); };
  const linkDiscord = () => run("link", async () => { const c = TEAM.footyflow, t = await A.fresh(); const r = await fetch(`${c.url}/auth/v1/user/identities/authorize?provider=discord&redirect_to=${encodeURIComponent(location.origin + location.pathname)}&skip_http_redirect=true`, { headers: { apikey: c.anonKey, Authorization: "Bearer " + t.token } });
    const j = await r.json().catch(() => ({})); if (!r.ok || !j.url) throw new Error(j.msg || "Discord linking isn't enabled yet (management: turn on manual linking in Supabase)."); location.assign(j.url); });
  const verified = (factors || []).filter(f => f.status === "verified");
  return html`<div class="acctgrid">
    <section class=${"panel pad" + (recovering ? " acctwarn" : "")}><h3>${recovering ? "Choose a new password" : "Password"}</h3>
      ${ss.provider === "discord" && !recovering ? html`<p class="muted">You sign in with Discord. You can also set a password to sign in with your email.</p>` : ""}
      <form class="authf" onSubmit=${changePw}><${Field} label="New password"><input type="password" autocomplete="new-password" value=${pw.a} onInput=${e => setPw({ ...pw, a: e.target.value })}/><${Strength} pw=${pw.a}/><//>
        <${Field} label="Confirm"><input type="password" autocomplete="new-password" value=${pw.b} onInput=${e => setPw({ ...pw, b: e.target.value })}/><//><button class="btn mag" disabled=${busy === "pw"}>Change password</button></form></section>
    <section class="panel pad"><h3>Connected accounts</h3><dl class="acctdl"><dt>Email</dt><dd>${ss.email ? ss.email.replace(/^(.{2}).*(@.*)$/, "$1•••$2") : "—"} <small class="muted">(private)</small></dd><dt>Discord</dt><dd>${me.discord_username || (ss.provider === "discord" ? "Connected" : "Not connected")}</dd></dl>
      <div class="btns">${!me.discord_username && ss.provider !== "discord" ? html`<button class="btn sm discord" disabled=${busy === "link"} onClick=${linkDiscord}>Connect Discord</button>` : ""}</div>
      <form class="authf" onSubmit=${e => { e.preventDefault(); run("email", () => A.updateEmail(email.trim()), "Check both inboxes to confirm the change"); }}><${Field} label="Change email"><input type="email" value=${email} onInput=${e => setEmail(e.target.value)} placeholder="new@email.com"/><//><button class="btn sm o" disabled=${!email || busy === "email"}>Update email</button></form></section>
    <section class="panel pad"><h3>Two-step verification</h3>
      ${factors === null ? html`<div class="ffspin"></div>` : verified.length ? html`<p class="ok">✔ On — sign-ins need a code from your authenticator app.</p><button class="btn sm o" disabled=${busy === "mfa"} onClick=${() => run("mfa", async () => { await A.mfaRemove(verified[0].id); loadF(); }, "Two-step verification turned off")}>Turn off</button>`
        : enroll ? html`<p>Scan this with an authenticator app (Google Authenticator, Authy, 1Password…), then enter the 6-digit code.</p><img class="mfaqr" src=${enroll.totp.qr_code} alt="QR code for your authenticator app"/><p class="muted small">Can't scan? Key: <code>${enroll.totp.secret}</code></p>
            <form class="authf" onSubmit=${e => { e.preventDefault(); run("mfa", async () => { await A.mfaVerify(enroll.id, code); setEnroll(null); setCode(""); loadF(); }, "Two-step verification is on"); }}><${Field} label="Code"><input inputmode="numeric" maxlength="6" value=${code} onInput=${e => setCode(e.target.value)}/><//><button class="btn mag" disabled=${busy === "mfa"}>Turn on</button></form>`
        : html`<p class="muted">Add a second step to sign-ins with an authenticator app. Recommended for management accounts.</p><button class="btn sm mag" disabled=${busy === "mfa"} onClick=${() => run("mfa", async () => setEnroll(await A.mfaEnroll()))}>Set up two-step verification</button>`}</section>
    <section class="panel pad"><h3>Sessions</h3><p class="muted">Signed in ${ss.remember ? "on this device (remembered)" : "for this browser tab only"}.</p>
      <div class="btns"><button class="btn sm o" onClick=${() => { A.signOut(); go("#home"); toast("Signed out"); }}>Sign out</button><button class="btn sm o" onClick=${() => { A.signOut(true); go("#home"); toast("Signed out on every device"); }}>Sign out everywhere</button></div></section>
    <section class="panel pad acctdanger"><h3>Delete account</h3><p>This permanently deletes your account, profile, votes, predictions, notifications and any requests. Roster profiles stay — they belong to the club.</p>
      <${Field} label='Type DELETE to confirm'><input value=${del} onInput=${e => setDel(e.target.value)}/><//>
      <button class="btn sm danger" disabled=${del !== "DELETE" || busy === "del"} onClick=${() => run("del", async () => { await A.deleteAccount(); go("#home"); }, "Your account was deleted")}>Delete my account</button></section></div>`;
}

/* ---------- dashboard: players get their club hub, supporters their fan hub ---------- */
const AV = [["available", "Available", "✔"], ["unavailable", "Unavailable", "✖"], ["unsure", "Unsure", "?"], ["conflict", "Primary-team conflict", "⚠"]];
const inTz = (d, tz) => { try { return new Date(d).toLocaleString([], { timeZone: tz || undefined, weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }); } catch (e) { return new Date(d).toLocaleString(); } };
function useAvail(me) {
  const [reqs, setReqs] = useState(null), [mine, setMine] = useState({});
  // Website requests (cfc_avail) + Chelsea Labs matches (labs_avail: the same row the Discord buttons write — one source of truth)
  const load = () => Promise.all([A.req("GET", "cfc_avail_requests?select=key,kind,title,starts_at,deadline&order=starts_at.asc"), A.req("GET", `cfc_avail?select=request_key,status,note,updated_at&user_id=eq.${me.user_id}`), A.rpc("labs_my_matches").catch(() => [])])
    .then(([r, m, lm]) => { const labs = (Array.isArray(lm) ? lm : []).map(x => ({ key: "labs:" + x.id, labs: x.id, kind: x.kind === "training" ? "training" : "match", title: x.kind === "training" ? x.opponent : `${x.home === false ? x.opponent + " vs Chelsea" : "Chelsea vs " + x.opponent}${x.format ? " · " + x.format : ""}`, starts_at: x.kickoff, deadline: x.kickoff }));
      setReqs([...(r || []).filter(x => new Date(x.starts_at) > Date.now() - 3 * 3600e3), ...labs].sort((a, b) => new Date(a.starts_at) - new Date(b.starts_at)));
      setMine({ ...Object.fromEntries((m || []).map(x => [x.request_key, x])), ...Object.fromEntries((Array.isArray(lm) ? lm : []).filter(x => x.status).map(x => ["labs:" + x.id, { status: x.status === "maybe" ? "unsure" : x.status, note: x.note, updated_at: x.answered_at }])) }); }).catch(() => setReqs([]));
  useEffect(() => { if (me.roster_key) load(); else setReqs([]); }, [me.user_id]);
  const answer = async (key, status, note) => { if (key.startsWith("labs:")) { try { const r = await A.rpc("labs_set_availability", { match: key.slice(5), st: status === "unsure" ? "maybe" : status, note: note || null });
      if (!r || r.ok === false) throw new Error((r && r.error) || "Couldn't save"); setMine({ ...mine, [key]: { status, note, updated_at: new Date().toISOString() } }); toast("Availability saved — management sees it in Discord too"); } catch (x) { toast(x.message, true); } return; }
    try { await A.req("POST", "cfc_avail?on_conflict=request_key,user_id", { request_key: key, status, note: note || null, updated_at: new Date().toISOString() }, "resolution=merge-duplicates,return=minimal");
    setMine({ ...mine, [key]: { status, note, updated_at: new Date().toISOString() } }); toast("Availability saved"); } catch (x) { toast(/allowed/.test(x.message) ? "The deadline for this one has passed." : x.message, true); } };
  return { reqs, mine, answer };
}
function AvailRow({ r, mine, answer, tz }) {
  const [note, setNote] = useState(mine ? mine.note || "" : ""), closed = new Date(r.deadline) <= Date.now(), cur = mine && mine.status;
  return html`<li class=${"avr" + (closed ? " closed" : "")}><div class="avh"><b>${r.title}</b><small>${r.kind === "training" ? "Training" : "Match"} · ${inTz(r.starts_at, tz)} · answer by ${inTz(r.deadline, tz)}${r.labs ? " · synced with Discord" : ""}</small></div>
    <div class="avb" role="group" aria-label=${"Availability for " + r.title}>${AV.map(([k, t, ic]) => html`<button key=${k} class=${"avbtn a-" + k + (cur === k ? " on" : "")} aria-pressed=${cur === k} disabled=${closed} onClick=${() => answer(r.key, k, note)}><span>${ic}</span>${t}</button>`)}</div>
    ${(cur === "conflict" || cur === "unavailable" || cur === "unsure") && !closed ? html`<input class="avnote" maxlength="300" placeholder=${cur === "conflict" ? "Which team / match? (e.g. RFL fixture at 8pm)" : "Optional note for management"} value=${note} onInput=${e => setNote(e.target.value)} onBlur=${() => note !== ((mine && mine.note) || "") && answer(r.key, cur, note)}/>` : ""}
    ${closed ? html`<small class="muted">${cur ? "Your answer: " + AV.find(a => a[0] === cur)[1] : "No answer given"} · deadline passed</small>` : ""}</li>`;
}
function Dashboard({ me }) {
  const p = me.roster_key && C.byName[me.roster_key], av = useAvail(me), L = useMemo(() => C.officialL(), []);
  if (!p) return html`<div class="acctgrid">
    <section class="panel pad dashfan"><h3>Your supporter hub</h3><p class="muted">Everything you can do as a Chelsea supporter.</p>
      <div class="fanlinks">${[["#fan", "Membership card", "Your digital card — download it as an image"], ["#predict", "Predictions", "Call the score before kick-off"], ["#vote", "Fan votes", "Player of the Match and more"], ["#cards", "Collectible cards", "Open a free pack every day"], ["#games", "Minigames", "Penalties, free kicks, the quiz"], ["#rules", "Team rules", "How Chelsea plays"]].map(([h, t, d], i) => html`<a key=${h} href=${h} style=${{ "--i": i }}><b>${t}</b><small>${d}</small></a>`)}</div></section>
    <section class="panel pad"><h3>Play for Chelsea?</h3><p class="muted">Verified players get a private dashboard: availability, lineup selection, stats and club messages. Ask for verification on your profile.</p><button class="btn sm mag" onClick=${() => go("#account")}>Request verification</button></section></div>`;
  const st = C.STATS[p.name] || {}, log = C.matchLog(p.name).slice(0, 5), a = C.aff(p), pos = POS[p.pos] || {};
  const slot = L && L.xi.indexOf(p.name), role = L && slot >= 0 ? C.layout(L.f)[slot].r : null, bench = L && L.subs.includes(p.name);
  const up = (C.FIXTURES || []).map(f => ({ ...f, d: C.toDate(f.kickoff) })).filter(f => f.d && f.d > Date.now()).sort((x, y) => x.d - y.d).slice(0, 3);
  const awards = (C.D.AWARDS || []).filter(x => x.winner === p.name || (x.team || []).includes(p.name)), stat = (k, t) => html`<div class="dst"><b>${st[k] != null && (C.RESULTS || []).length ? st[k] : "—"}</b><small>${t}</small></div>`;
  return html`<div class="acctgrid dash">
    <section class="panel pad dashme" style=${{ "--c": pos.c }}><div class="dashph">${p.photo ? html`<img src=${p.photo} alt=""/>` : ""}</div>
      <div><small class="kk">${pos.one || p.pos}${p.number ? " · #" + p.number : ""}</small><h3>${p.name}</h3>
        <div class="dashaff">${[...a.clubs, ...a.leagues].map(k => html`<span key=${k}>${C.CLUBS[k] && C.CLUBS[k].img ? html`<img src=${C.CLUBS[k].img} alt=""/>` : ""}${C.clubName(k)}</span>`)}</div>
        <p class=${role ? "ok" : "muted"}>${role ? `Official Starting 7: you're in at ${role}.` : bench ? "Official Starting 7: you're on the bench." : L ? "Not in the current official Starting 7." : "No official Starting 7 published yet."}</p>
        <div class="btns"><a class="btn sm o" href=${"#player-" + C.slug(p.name)}>My roster profile</a><a class="btn sm o" href="#lineup">Starting 7</a></div></div></section>
    <section class="panel pad"><h3>Availability</h3>${av.reqs === null ? html`<div class="ffspin"></div>` : !av.reqs.length ? html`<p class="muted">No availability requests right now. Management will ask here before matches and training.</p>`
      : html`<ul class="avl">${av.reqs.map(r => html`<${AvailRow} key=${r.key} r=${r} mine=${av.mine[r.key]} answer=${av.answer} tz=${me.timezone}/>`)}</ul>`}
      <p class="muted small">Playing for your primary team (RFL or another league)? Choose "Primary-team conflict" — it's never held against you.</p></section>
    <section class="panel pad"><h3>My stats</h3><div class="dstats">${stat("apps", "Appearances")}${stat("goals", "Goals")}${stat("assists", "Assists")}${p.pos === "GK" ? stat("saves", "Saves") : ""}${p.pos === "GK" || p.pos === "DEF" ? stat("cleanSheets", "Clean sheets") : ""}${stat("potm", "Player of the Match")}</div>
      <p class="muted small">Counted from recorded matches only. "—" means not recorded yet.</p>
      ${log.length ? html`<h4>Recent performances</h4><ul class="anl">${log.map(({ r, g, a: as, potm }, i) => html`<li key=${i}><span>${C.fmtDate(r.date)} · vs ${C.clubName(r.opponent)} (${r.for}–${r.against})</span><b>${[g && g + "G", as && as + "A", potm && "POTM"].filter(Boolean).join(" · ") || "Played"}</b></li>`)}</ul>` : ""}</section>
    <section class="panel pad"><h3>Upcoming</h3>${up.length ? html`<ul class="anl">${up.map((f, i) => html`<li key=${i}><span>vs ${C.clubName(f.opponent)} · ${f.comp || ""}</span><b>${inTz(f.d, me.timezone)}</b></li>`)}</ul>` : html`<p class="muted">No confirmed fixtures yet.</p>`}
      <button class="linkish" onClick=${() => go("#account~schedule")}>Full schedule →</button></section>
    <section class="panel pad"><h3>Awards & achievements</h3>${awards.length || (p.achievements || []).length ? html`<ul class="anl">${awards.map((x, i) => html`<li key=${"a" + i}><span>${x.type}</span><b>${x.period || x.season || ""}</b></li>`)}${(p.achievements || []).map((x, i) => html`<li key=${"c" + i}><span>${x}</span></li>`)}</ul>` : html`<p class="muted">Nothing recorded yet.</p>`}</section>
    <${ClubFeed} me=${me}/></div>`;
}
function ClubFeed({ me }) {
  const [n, setN] = useState(null);
  useEffect(() => { A.req("GET", "cfc_notifications?select=id,kind,title,publish_at,link&order=publish_at.desc&limit=5").then(r => setN((r || []).filter(x => x.publish_at <= new Date().toISOString()))).catch(() => setN([])); }, []);
  const news = (C.NEWS || []).slice(0, 3);
  return html`<section class="panel pad"><h3>Club messages</h3>${n && n.length ? html`<ul class="anl">${n.map(x => html`<li key=${x.id}><span>${x.title}</span><b>${C.fmtDate(x.publish_at)}</b></li>`)}</ul>` : html`<p class="muted">No messages yet.</p>`}
    ${news.length ? html`<h4>Latest news</h4><ul class="anl">${news.map((x, i) => html`<li key=${i}><span>${x.title}</span><b>${C.fmtDate(x.date)}</b></li>`)}</ul>` : ""}<button class="linkish" onClick=${() => go("#account~notifications")}>All notifications →</button></section>`;
}
function Schedule({ me }) {
  const av = useAvail(me), tz = me.timezone;
  const ev = [...(C.FIXTURES || []).map(f => ({ d: C.toDate(f.kickoff), t: "vs " + C.clubName(f.opponent), k: "Match", s: f.comp || "" })), ...((C.D.TRAINING) || []).map(x => ({ d: C.toDate(x.start), t: x.title || "Training", k: "Training", s: x.where || "" })),
    ...((av.reqs) || []).map(r => ({ d: new Date(r.starts_at), t: r.title, k: r.kind === "training" ? "Training" : "Match", s: "Availability: " + ((av.mine[r.key] && AV.find(a => a[0] === av.mine[r.key].status)[1]) || "not answered"), key: r.key }))]
    .filter(e => e.d && e.d > Date.now() - 3600e3).sort((a, b) => a.d - b.d);
  return html`<section class="panel pad"><div class="nhead"><h3>My schedule</h3><a class="btn sm o" href="#calendar">Open the club calendar</a></div>
    <p class="muted small">Times shown in ${tz || Intl.DateTimeFormat().resolvedOptions().timeZone}${tz ? "" : " (set your timezone in Settings)"}.</p>
    ${!ev.length ? html`<${Empty} icon="cal" title="Nothing scheduled">Fixtures, training and availability requests appear here as soon as they're announced.<//>` : html`<ul class="sched">${ev.map((e, i) => html`<li key=${i} style=${{ "--i": Math.min(i, 12) }}><time><b>${new Date(e.d).toLocaleDateString([], { timeZone: tz || undefined, day: "numeric" })}</b>${new Date(e.d).toLocaleDateString([], { timeZone: tz || undefined, month: "short" })}</time><div><span class="nk">${e.k}</span><b>${e.t}</b><small>${inTz(e.d, tz)}${e.s ? " · " + e.s : ""}</small></div></li>`)}</ul>`}</section>`;
}
function Achievements({ me }) {
  const [counts, setCounts] = useState(null);
  useEffect(() => { Promise.all([A.req("GET", "cfc_votes?select=poll_id").catch(() => []), A.req("GET", "cfc_predictions?select=match_key").catch(() => [])]).then(([v, p]) => setCounts({ votes: (v || []).length, preds: (p || []).length })); }, []);
  const cards = Object.keys((C.store.get("cfc:cards", { owned: {} }).owned) || {}).length, games = C.store.get("cfc:games", {});
  const list = [["Joined the club", true, "Created your account"], ["Verified player", !!me.roster_key, "Linked to a roster profile"], ["Rules acknowledged", !!me.rules_version, "Read and accepted the team rules"],
    ["First vote", counts && counts.votes > 0, "Voted in a fan poll"], ["5 votes cast", counts && counts.votes >= 5, ""], ["First prediction", counts && counts.preds > 0, "Predicted a score"], ["10 predictions", counts && counts.preds >= 10, ""],
    ["Card collector", cards >= 5, `5+ collectible cards (${cards} on this device)`], ["Penalty perfect", Object.entries(games).some(([k, v]) => k.startsWith("pens_") && v >= 5), "5/5 in the penalty shootout"],
    ["Quiz master", Object.entries(games).some(([k, v]) => k.startsWith("quiz_") && v >= 8), "8+ in the Chelsea quiz"], ["Two-step security", me.aal === "aal2", "Signed in with two-step verification"]];
  const got = list.filter(x => x[1]).length;
  return html`<section class="panel pad"><div class="nhead"><h3>Achievements</h3><b class="achn">${got} / ${list.length}</b></div><div class="achbar"><i style=${{ width: got / list.length * 100 + "%" }}></i></div>
    <div class="achs">${list.map(([t, ok, d], i) => html`<div key=${t} class=${"ach" + (ok ? " got" : "")} style=${{ "--i": i }}><span>${ok ? "🏆" : "🔒"}</span><b>${t}</b><small>${d}</small></div>`)}</div>
    <p class="muted small">Website achievements only — nothing here affects selection or league registration. Cards and minigame scores are counted on this device.</p></section>`;
}
window.CFC_ACCT_DASH = Dashboard; window.CFC_ACCT_SCHED = Schedule; window.CFC_ACCT_ACH = Achievements;

/* ---------- team rules (public) ---------- */
function Rules() {
  const [ss, me] = useAuth(), [r, setR] = useState(undefined), [ack, setAck] = useState(null);
  useEffect(() => { if (!A.configured()) return setR(null); A.req("GET", "cfc_rules?select=*&order=version.desc&limit=1").then(x => setR((x || [])[0] || null)).catch(() => setR(null)); }, []);
  useEffect(() => { if (ss && r) A.req("GET", `cfc_rule_acks?select=version,acked_at&version=eq.${r.version}&user_id=eq.${ss.uid}`).then(x => setAck((x || [])[0] || false)).catch(() => {}); }, [ss, r]);
  const COMMS = { title: "Comms and discipline", body: "Players who consistently listen to comms, follow management instructions and demonstrate tactical discipline will have a higher chance of getting signed into leagues we enter and receiving more play time (PT) in future matches." };
  const items = r ? r.items : [COMMS];
  const doAck = async () => { try { await A.req("POST", "cfc_rule_acks", { version: r.version }, "return=minimal"); setAck({ version: r.version, acked_at: new Date().toISOString() }); A.loadMe(); toast("Rules acknowledged"); } catch (x) { toast(x.message, true); } };
  return html`<main class="page"><${Hero} sm kick="CLUB" title="TEAM RULES"><p>How we play, train and represent Chelsea.${r ? ` Version ${r.version} · published ${new Date(r.published_at).toLocaleDateString()}.` : ""}</p><//>
    <${Band} first><ol class="rules">${items.map((it, i) => html`<li key=${i} style=${{ "--i": i }}><span class="rn">${String(i + 1).padStart(2, "0")}</span><div><h3>${it.title}</h3><p>${it.body}</p></div></li>`)}</ol>
      ${ss && me && me.roster_key && r ? html`<div class="panel pad rulesack">${ack ? html`<p class="ok">✔ You acknowledged version ${r.version} on ${new Date(ack.acked_at).toLocaleDateString()}.</p>` : html`<p>As a verified player, please confirm you've read these rules.</p><button class="btn mag" onClick=${doAck}>I've read and accept the rules</button>`}</div>` : ""}<//></main>`;
}

Object.assign(PAGES, { login: Login, register: Register, account: Account, rules: Rules });
window.CFC_ACCOUNT = { useAuth, Field, AuthShell, KINDS, fmt };
})();
