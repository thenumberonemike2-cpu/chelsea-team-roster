/* Chelsea Control Centre — run the whole website without editing code.
   Every action goes to Supabase and is checked by the database (Row Level Security + checked functions in
   supabase/migrations/005_accounts.sql). The sidebar only hides what you can't use; it never grants anything.
   Developed by Rayisfake12/xmisex. */
(() => {
const C = window.CFC, { html, useState, useEffect, useRef, useMemo } = C;
const { PLAYERS, POS, Empty, TEAM } = C;
const PAGES = window.CFC_PAGES, A = window.CFC_AUTH;
const toast = (m, e) => C.toast(m, e);
const fmt = d => d ? new Date(d).toLocaleString([], { dateStyle: "medium", timeStyle: "short" }) : "—";
const ago = d => { if (!d) return "never"; const s = (Date.now() - new Date(d)) / 1000; return s < 60 ? "just now" : s < 3600 ? Math.round(s / 60) + " min ago" : s < 86400 ? Math.round(s / 3600) + " h ago" : Math.round(s / 86400) + " days ago"; };
const useAuth = () => { const [, re] = useState(0); useEffect(() => A.sub(() => re(x => x + 1)), []); return [A.session(), A.me()]; };
const ok = r => { if (r && r.ok === false) throw new Error(r.error || "Refused"); return r; };
const confirmTwice = (msg) => confirm(msg);
const csv = rows => { if (!rows.length) return ""; const ks = Object.keys(rows[0]); const esc = v => { const s = v == null ? "" : typeof v === "object" ? JSON.stringify(v) : String(v); return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
  return [ks.join(","), ...rows.map(r => ks.map(k => esc(r[k])).join(","))].join("\n"); };
const download = (name, text, type = "application/json") => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; document.body.appendChild(a); a.click(); a.remove(); toast("Download started"); };
const Counter = ({ n }) => { const [v, setV] = useState(0); useEffect(() => { if (typeof n !== "number") return; const t0 = performance.now(), d = 700; let r;
  const f = t => { const k = Math.min(1, (t - t0) / d); setV(Math.round(n * (1 - Math.pow(1 - k, 3)))); if (k < 1) r = requestAnimationFrame(f); }; r = requestAnimationFrame(f); return () => cancelAnimationFrame(r); }, [n]);
  return html`<span>${typeof n === "number" ? v : "—"}</span>`; };
const Dot = ({ on, label }) => html`<span class=${"cdot " + (on === true ? "on" : on === false ? "off" : "unk")}><i></i>${label}</span>`;
const Bars = ({ data, label }) => { const max = Math.max(1, ...data.map(d => d.n)); return html`<div class="cbars" role="img" aria-label=${label}>${data.map((d, i) => html`<div key=${i} class="cbar" title=${d.d + ": " + d.n} style=${{ "--h": (d.n / max * 100) + "%", "--i": i }}><i></i><small>${String(d.d).slice(5)}</small></div>`)}</div>`; };

/* interactive chart: stacked bars or lines, hover/tap for values, click a legend item to hide a series */
function Chart({ title, labels, series, kind = "bars", height = 170, max: mx }) {
  const [off, setOff] = useState({}), [hov, setHov] = useState(null), on = series.filter(s => !off[s.name]);
  if (!labels.length) return html`<p class="muted">${title}: no data yet.</p>`;
  const W = Math.max(280, labels.length * 46), H = height, pad = 24, iw = (W - pad * 2) / labels.length;
  const tot = i => kind === "bars" ? on.reduce((a, s) => a + (s.data[i] || 0), 0) : Math.max(0, ...on.map(s => s.data[i] ?? 0));
  const max = mx || Math.max(1, ...labels.map((_, i) => tot(i))), y = v => H - pad - (v / max) * (H - pad * 2);
  return html`<figure class="lchart"><figcaption>${title}</figcaption>
    <div class="lchart-s"><svg viewBox=${`0 0 ${W} ${H}`} width=${W} height=${H} role="img" aria-label=${title} onMouseLeave=${() => setHov(null)}>
      ${[0, .5, 1].map(f => html`<g key=${f}><line x1=${pad} x2=${W - pad} y1=${y(max * f)} y2=${y(max * f)} class="lgrid"/><text x="2" y=${y(max * f) + 4} class="lax">${Math.round(max * f * 10) / 10}</text></g>`)}
      ${labels.map((l, i) => { let acc = 0; const x = pad + i * iw;
        return html`<g key=${i} onMouseEnter=${() => setHov(i)} onClick=${() => setHov(i)} class=${hov === i ? "lhov" : ""}><rect x=${x} y=${pad / 2} width=${iw} height=${H - pad} class="lhit"/>
          ${kind === "bars" ? on.map(s => { const v = s.data[i] || 0, h = (v / max) * (H - pad * 2); acc += v; return v ? html`<rect key=${s.name} x=${x + iw * .18} width=${iw * .64} y=${y(acc)} height=${Math.max(1, h)} rx="2" fill=${s.color}><title>${l} · ${s.name}: ${v}</title></rect>` : null; }) : null}
          <text x=${x + iw / 2} y=${H - 6} class="lax" text-anchor="middle">${String(l).slice(0, 6)}</text></g>`; })}
      ${kind === "line" ? on.map(s => { const pts = labels.map((_, i) => s.data[i] == null ? null : [pad + i * iw + iw / 2, y(s.data[i])]).filter(Boolean);
        return html`<g key=${s.name}><polyline points=${pts.map(p => p.join(",")).join(" ")} fill="none" stroke=${s.color} stroke-width="2.5" stroke-linejoin="round"/>${pts.map((p, j) => html`<circle key=${j} cx=${p[0]} cy=${p[1]} r="3.5" fill=${s.color}/>`)}</g>`; }) : null}
    </svg></div>
    <div class="lleg">${series.map(s => html`<button key=${s.name} class=${"lkey" + (off[s.name] ? " off" : "")} aria-pressed=${!off[s.name]} onClick=${() => setOff({ ...off, [s.name]: !off[s.name] })}><i style=${{ background: s.color }}></i>${s.name}</button>`)}
      ${hov != null ? html`<span class="ltip"><b>${labels[hov]}</b> ${on.map(s => `${s.name}: ${s.data[hov] ?? "—"}`).join(" · ")}</span>` : html`<span class="ltip muted">Hover or tap a column for values</span>`}</div></figure>`;
}

/* ---------- online sections (cfc_content) with drafts, publish, schedule, history, undo ---------- */
function useSection(k) {
  const [row, setRow] = useState(undefined), [hist, setHist] = useState([]), [err, setErr] = useState(null), [busy, setBusy] = useState(false);
  const load = async () => { try { const r = await A.req("GET", `cfc_content?select=*&key=eq.${k}`); setRow((r || [])[0] || null);
    setHist(await A.req("GET", `cfc_content_history?select=id,data,status,publish_at,changed_at,changed_by,op&key=eq.${k}&order=id.desc&limit=30`).catch(() => []) || []); } catch (e) { setErr(e.message); setRow(null); } };
  useEffect(() => { load(); }, [k]);
  const write = async (data, status, publish_at, label) => { setBusy(true); setErr(null);
    try { const me = A.me(); await A.req("POST", "cfc_content", { key: k, data, status, publish_at: publish_at || null, updated_by: me ? me.display_name : null, updated_at: new Date().toISOString() }, "resolution=merge-duplicates,return=minimal");
      A.req("POST", "cfc_audit", { username: me ? me.display_name : "", action: label, details: { section: k, status } }, "return=minimal").catch(() => {});
      toast(status === "published" ? (publish_at && new Date(publish_at) > Date.now() ? "Scheduled" : "Published — live on the site") : "Draft saved"); C.ffRefresh && C.ffRefresh(); await load(); return true;
    } catch (e) { setErr(e.message); toast(e.message, true); return false; } finally { setBusy(false); } };
  const live = row && row.status === "published" && (!row.publish_at || new Date(row.publish_at) <= Date.now());
  return { row, hist, err, busy, write, load, live };
}
function PublishBar({ sec, value, k, valid = () => null, onDiscard }) {
  const [when, setWhen] = useState(""), r = sec.row;
  const go = (status, at, label) => { const e = valid(value); if (e) return toast(e, true); if (status === "published" && !at && !confirm(`Publish "${k}" to the website now? Visitors will see it straight away.`)) return; sec.write(value, status, at, label); };
  const prev = sec.hist[1];
  return html`<div class="pbar"><div class="pst">${r ? html`<${Dot} on=${sec.live} label=${sec.live ? "Live on the site" : r.status === "published" ? "Scheduled for " + fmt(r.publish_at) : "Draft — not visible to visitors"}/><small>Last edited ${ago(r.updated_at)}${r.updated_by ? " by " + r.updated_by : ""}</small>` : html`<${Dot} on=${null} label="Using the built-in site data (nothing published online yet)"/>`}</div>
    <div class="btns"><button class="btn sm o" disabled=${sec.busy} onClick=${() => go("draft", null, "save draft " + k)}>Save draft</button>
      <button class="btn sm mag" disabled=${sec.busy} onClick=${() => go("published", null, "publish " + k)}>Publish</button>
      <input type="datetime-local" class="pwhen" value=${when} onInput=${e => setWhen(e.target.value)} aria-label="Schedule date and time"/><button class="btn sm o" disabled=${sec.busy || !when} onClick=${() => go("published", new Date(when).toISOString(), "schedule " + k)}>Schedule</button>
      ${onDiscard ? html`<button class="btn sm o" disabled=${sec.busy} onClick=${onDiscard}>Discard changes</button>` : ""}
      <button class="btn sm o" disabled=${sec.busy || !prev} onClick=${() => prev && confirm("Go back to the previous version?") && sec.write(prev.data, prev.status || "draft", prev.publish_at, "undo " + k)}>Undo</button></div>
    ${sec.hist.length ? html`<details class="fxd"><summary>Version history (${sec.hist.length})</summary><ol class="vh2">${sec.hist.map(h => html`<li key=${h.id}>${fmt(h.changed_at)} · ${h.op} · ${h.status || ""} · ${h.changed_by || ""}
      <button class="linkish" onClick=${() => confirm("Restore this version as a draft?") && sec.write(h.data, "draft", null, "restore " + k + " #" + h.id)}>Restore as draft</button></li>`)}</ol></details>` : ""}</div>`;
}
/* schema-driven list editor for array sections. field: [key, label, type, options] */
const toLocal = iso => { if (!iso) return ""; const d = new Date(iso); if (isNaN(d)) return ""; const p = n => String(n).padStart(2, "0"); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`; };
const fromLocal = v => { if (!v) return ""; const d = new Date(v), o = -d.getTimezoneOffset(), p = n => String(Math.floor(Math.abs(n))).padStart(2, "0"); return `${v}:00${o >= 0 ? "+" : "-"}${p(o / 60)}:${p(o % 60)}`; };
function Input({ f, v, set }) {
  const [k, label, type, opts] = f;
  if (type === "bool") return html`<label class="tog"><input type="checkbox" checked=${!!v} onChange=${e => set(e.target.checked)}/><span></span>${label}</label>`;
  const inner = type === "select" ? html`<select value=${v ?? ""} onChange=${e => set(e.target.value)}><option value="">—</option>${(typeof opts === "function" ? opts() : opts).map(o => Array.isArray(o) ? html`<option key=${o[0]} value=${o[0]}>${o[1]}</option>` : html`<option key=${o}>${o}</option>`)}</select>`
    : type === "text" ? html`<textarea rows="4" value=${v ?? ""} onInput=${e => set(e.target.value)}></textarea>`
    : type === "datetime" ? html`<input type="datetime-local" value=${toLocal(v)} onInput=${e => set(fromLocal(e.target.value))}/>`
    : type === "date" ? html`<input type="date" value=${v ?? ""} onInput=${e => set(e.target.value)}/>`
    : type === "number" ? html`<input type="number" min="0" value=${v ?? ""} onInput=${e => set(e.target.value === "" ? null : Number(e.target.value))}/>`
    : type === "list" ? html`<input value=${(v || []).join(", ")} onInput=${e => set(e.target.value.split(",").map(x => x.trim()).filter(Boolean))} placeholder="comma separated"/>`
    : html`<input type=${type === "url" ? "url" : "text"} value=${v ?? ""} onInput=${e => set(e.target.value)} placeholder=${type === "url" ? "https://…" : ""}/>`;
  return html`<label class="af"><span>${label}</span>${inner}</label>`;
}
function ListEditor({ k, fields, title, sort, blank, valid, summary, hint, map }) {
  const mIn = map ? map[0] : x => x, mOut = map ? map[1] : x => x;
  const sec = useSection(k), base = useMemo(() => C.D[C.CONTENT[k][0]] || [], []);
  const [list, setList] = useState(null), [open, setOpen] = useState(null), [q, setQ] = useState("");
  useEffect(() => { if (sec.row !== undefined && list === null) setList(JSON.parse(JSON.stringify(sec.row ? sec.row.data : base)).map(mIn)); }, [sec.row]);
  if (list === null) return html`<div class="ffspin"></div>`;
  const upd = (i, k2, v) => { const n = list.map((x, j) => j === i ? { ...x, [k2]: v } : x); setList(n); };
  const shown = list.map((x, i) => [x, i]).filter(([x]) => !q || JSON.stringify(x).toLowerCase().includes(q.toLowerCase()));
  const vAll = l => { for (const [i, x] of l.entries()) { const e = valid && valid(x); if (e) return `Item ${i + 1}: ${e}`; } return null; }, out = list.map(mOut);
  return html`<div class="ledit"><div class="lhead"><h3>${title}</h3><input class="lsearch" placeholder="Search…" value=${q} onInput=${e => setQ(e.target.value)}/>
      <button class="btn sm mag" onClick=${() => { setList([blank(), ...list]); setOpen(0); }}>+ Add</button></div>${hint ? html`<p class="muted small">${hint}</p>` : ""}
    ${!list.length ? html`<${Empty} icon="cal" title="Nothing yet">Press "+ Add" to create the first one.<//>` : html`<ul class="litems">${(sort ? shown.sort((a, b) => sort(a[0], b[0])) : shown).map(([x, i]) => html`<li key=${i} class=${open === i ? "open" : ""}>
      <button class="lsum" onClick=${() => setOpen(open === i ? null : i)}><span>${summary(x)}</span><i>${open === i ? "▲" : "▼"}</i></button>
      ${open === i ? html`<div class="lform">${fields.map(f => html`<${Input} key=${f[0]} f=${f} v=${x[f[0]]} set=${v => upd(i, f[0], v)}/>`)}
        <div class="btns"><button class="btn sm o" onClick=${() => { const n = [...list]; n.splice(i + 1, 0, JSON.parse(JSON.stringify(x))); setList(n); }}>Duplicate</button>
          <button class="btn sm danger" onClick=${() => confirm("Remove this item? (Nothing changes on the site until you publish.)") && (setList(list.filter((_, j) => j !== i)), setOpen(null))}>Remove</button></div></div>` : ""}</li>`)}</ul>`}
    <${PublishBar} sec=${sec} value=${out} k=${k} valid=${vAll} onDiscard=${() => confirm("Discard unsaved changes?") && setList(JSON.parse(JSON.stringify(sec.row ? sec.row.data : base)).map(mIn))}/></div>`;
}

/* ---------- 1. overview ---------- */
function Overview({ go }) {
  const [o, setO] = useState(null), [bot, setBot] = useState(undefined), [bc, setBc] = useState(null), [pend, setPend] = useState(null);
  useEffect(() => { A.rpc("cfc_overview").then(setO).catch(e => setO({ ok: false, error: e.message }));
    A.req("GET", "ff_public_status?select=*").then(r => setBot((r || [])[0] || null)).catch(() => setBot(null));
    A.req("GET", "ff_broadcasts?select=key,enabled,status").then(r => setBc(r || [])).catch(() => setBc([]));
    A.req("GET", "ff_proposals?select=key&status=eq.pending").then(r => setPend((r || []).length)).catch(() => setPend(null)); }, []);
  const up = (C.FIXTURES || []).filter(f => { const d = C.toDate(f.kickoff); return d && d > Date.now(); }).length, beat = bot && bot.last_seen ? Date.now() - new Date(bot.last_seen) < 5 * 60e3 : null;
  const tiles = [["Accounts", o && o.accounts, "accounts"], ["Verified players", o && o.verified_players, "accounts"], ["Supporters", o && o.supporters, "accounts"], ["Pending verifications", o && o.pending_verifications, "verify"],
    ["Squad members", PLAYERS.length, "roster"], ["Upcoming fixtures", up, "fixtures"], ["Pending FootyFlow updates", pend, "footyflow"], ["Live broadcasts", bc && bc.filter(b => b.enabled && b.status === "live").length, "broadcasts"],
    ["New applications", o && o.new_applications, "recruitment"], ["Deletion requests", o && o.deletion_requests, "accounts"]];
  return html`<div class="cov">
    <div class="ctiles">${tiles.map(([t, n, to], i) => html`<button key=${t} class="ctile" style=${{ "--i": i }} onClick=${() => go(to)}><b><${Counter} n=${typeof n === "number" ? n : null}/></b><small>${t}</small></button>`)}</div>
    <div class="cgrid">
      <section class="panel pad"><h3>System status</h3><ul class="cstat"><li><${Dot} on=${true} label="Website"/><small>GitHub Pages · this page loaded</small></li>
        <li><${Dot} on=${o ? o.ok !== false : null} label="Database"/><small>${o ? (o.ok !== false ? "Supabase connected" : o.error) : "Checking…"}</small></li>
        <li><${Dot} on=${bot === undefined ? null : beat} label="FootyFlow bot"/><small>${bot === undefined ? "Checking…" : bot ? "Last heartbeat " + ago(bot.last_seen) + (bot.version ? " · v" + bot.version : "") : "No heartbeat recorded (bot not connected to Supabase yet)"}</small></li></ul></section>
      <section class="panel pad"><h3>Sign-ups (30 days)</h3>${o && o.signups_by_day && o.signups_by_day.length ? html`<${Bars} data=${o.signups_by_day} label="Sign-ups per day"/>` : html`<p class="muted">No sign-ups recorded yet.</p>`}
        ${o && o.roles ? html`<div class="croles">${Object.entries(o.roles).map(([r, n]) => html`<span key=${r}>${r.replace(/_/g, " ")} <b>${n}</b></span>`)}</div>` : ""}</section>
      <section class="panel pad"><h3>Quick actions</h3><div class="cqa">${[["verify", "Review verifications"], ["notify", "Send a notification"], ["availability", "Ask for availability"], ["lineup", "Starting 7"], ["news", "Write news"], ["fixtures", "Add a fixture"], ["live", "Live match controls"], ["backups", "Download a backup"]].map(([k, t]) => html`<button key=${k} class="btn sm o" onClick=${() => go(k)}>${t}</button>`)}</div></section>
      <section class="panel pad"><h3>Recent activity</h3>${o && o.recent && o.recent.length ? html`<ul class="clog">${o.recent.map((l, i) => html`<li key=${i} class=${l.ok ? "" : "bad"}><b>${l.actor_name || "—"}</b> ${l.action.replace(/_/g, " ")}${l.target ? html` <small>${String(l.target).slice(0, 12)}</small>` : ""}<time>${ago(l.at)}</time></li>`)}</ul>` : html`<p class="muted">${C.D && A.has("security_centre") ? "No activity yet." : "Activity is visible to roles with Security centre access."}</p>`}</section></div></div>`;
}

/* ---------- 2. accounts ---------- */
function Accounts() {
  const me = A.me(), [rows, setRows] = useState(null), [q, setQ] = useState(""), [roles, setRoles] = useState([]), [sel, setSel] = useState(null);
  const load = () => A.rpc("cfc_list_accounts", { q, lim: 100, off: 0 }).then(r => setRows(r || [])).catch(e => { toast(e.message, true); setRows([]); });
  useEffect(() => { A.req("GET", "cfc_roles?select=key,label,rank&order=rank.desc").then(setRoles).catch(() => {}); }, []);
  useEffect(() => { const t = setTimeout(load, 250); return () => clearTimeout(t); }, [q]);
  const act = async (fn, args, msg) => { try { ok(await A.rpc(fn, args)); toast(msg); load(); } catch (e) { toast(e.message, true); } };
  const rank = k => (roles.find(r => r.key === k) || {}).rank || 0, mine = rank(me.role);
  return html`<div><div class="lhead"><h3>Registered accounts</h3><input class="lsearch" placeholder="Search name, roster profile, Roblox…" value=${q} onInput=${e => setQ(e.target.value)}/>
      <button class="btn sm o" disabled=${!rows || !rows.length} onClick=${() => download("chelsea-accounts.csv", csv(rows.map(({ user_id, ...r }) => r)), "text/csv")}>Export CSV</button></div>
    <p class="muted small">Emails, passwords and sign-in tokens are never shown here. You can only change accounts below your own level (${me.roleLabel}).</p>
    ${rows === null ? html`<div class="ffspin"></div>` : html`<div class="ctable"><table class="tbl"><thead><tr><th>Account</th><th>Role</th><th>Roster</th><th>Joined</th><th>Last sign-in</th><th></th></tr></thead><tbody>
      ${rows.map(r => { const can = r.user_id !== me.user_id && rank(r.role) < mine;
        return html`<tr key=${r.user_id} class=${r.suspended ? "sus" : ""}><td><b>${r.display_name}</b>${r.suspended ? html` <span class="rb sus">Suspended</span>` : ""}${r.deletion_requested_at ? html` <span class="rb">Deletion requested</span>` : ""}<br/><small class="muted">${[r.roblox_username && "Roblox " + r.roblox_username, r.discord_username && "Discord " + r.discord_username].filter(Boolean).join(" · ")}</small></td>
          <td>${can && A.has("assign_roles") ? html`<select value=${r.role} onChange=${e => confirm(`Change ${r.display_name}'s role to ${e.target.selectedOptions[0].text}?`) ? act("cfc_set_role", { target: r.user_id, new_role: e.target.value }, "Role changed") : load()}>
              ${roles.filter(x => x.rank < mine || me.role === "owner" && x.key !== "owner" || x.key === r.role).map(x => html`<option key=${x.key} value=${x.key}>${x.label}</option>`)}</select>` : (roles.find(x => x.key === r.role) || {}).label || r.role}</td>
          <td>${r.roster_key || html`<span class="muted">—</span>`}</td><td>${fmt(r.created_at).split(",")[0]}</td><td>${ago(r.last_sign_in_at)}</td>
          <td class="cact">${can ? html`${A.has("suspend_accounts") ? html`<button class="btn sm o" onClick=${() => { const why = r.suspended ? null : prompt("Reason for suspending (shown in the log):"); if (r.suspended || why !== null) act("cfc_suspend", { target: r.user_id, on_off: !r.suspended, reason: why || "" }, r.suspended ? "Restored" : "Suspended"); }}>${r.suspended ? "Restore" : "Suspend"}</button>` : ""}
            ${r.roster_key && A.has("approve_verification") ? html`<button class="btn sm o" onClick=${() => confirm("Unlink this account from its roster profile?") && act("cfc_unlink_roster", { target: r.user_id }, "Unlinked")}>Unlink</button>` : ""}
            ${r.deletion_requested_at && A.has("delete_accounts") ? html`<button class="btn sm danger" onClick=${() => prompt(`Type DELETE to permanently delete ${r.display_name}`) === "DELETE" && act("cfc_admin_delete", { target: r.user_id }, "Account deleted")}>Delete</button>` : ""}` : ""}</td></tr>`; })}</tbody></table></div>`}</div>`;
}
function Verify() {
  const [list, setList] = useState(null), [pick, setPick] = useState({}), [names, setNames] = useState({});
  const load = () => A.req("GET", "cfc_verifications?select=*&status=eq.pending&order=created_at.asc").then(async r => { setList(r || []);
    const acc = await A.rpc("cfc_list_accounts", { q: "", lim: 200, off: 0 }).catch(() => []); setNames(Object.fromEntries((acc || []).map(a => [a.user_id, a]))); }).catch(e => { toast(e.message, true); setList([]); });
  useEffect(() => { load(); }, []);
  const review = async (v, approve) => { const roster = pick[v.id] || v.roster_key; const note = approve ? null : prompt("Reason (sent to the player):", "");
    if (!approve && note === null) return; if (approve && !roster) return toast("Pick the roster profile to link", true);
    try { ok(await A.rpc("cfc_review_verification", { req: v.id, approve, roster: roster || null, rnote: note })); toast(approve ? "Approved and linked" : "Rejected"); load(); } catch (e) { toast(e.message, true); } };
  if (list === null) return html`<div class="ffspin"></div>`;
  return html`<div><h3>Player verification requests</h3><p class="muted small">Approving links the account to a roster profile and makes it a Verified Player. It does not register anyone with a league.</p>
    ${!list.length ? html`<${Empty} icon="users" title="No requests waiting">New requests from players appear here.<//>` : html`<div class="cards2">${list.map(v => { const a = names[v.user_id] || {};
      return html`<article key=${v.id} class="panel pad vcard"><b>${a.display_name || "Account"}</b><small class="muted">Requested ${ago(v.created_at)}</small>
        <dl class="acctdl"><dt>Roblox</dt><dd>${v.roblox_username}${v.roblox_url ? html` · <a href=${v.roblox_url} target="_blank" rel="noopener">profile ↗</a>` : ""}</dd><dt>Says they are</dt><dd>${v.roster_key || "Not sure / new"}</dd>${v.note ? html`<dt>Note</dt><dd>${v.note}</dd>` : ""}</dl>
        <label class="af"><span>Link to roster profile</span><select value=${pick[v.id] || v.roster_key || ""} onChange=${e => setPick({ ...pick, [v.id]: e.target.value })}><option value="">Choose…</option>${PLAYERS.map(p => html`<option key=${p.name}>${p.name}</option>`)}</select></label>
        <div class="btns"><button class="btn sm mag" onClick=${() => review(v, true)}>Approve</button><button class="btn sm o" onClick=${() => review(v, false)}>Reject</button></div></article>`; })}</div>`}</div>`;
}
function Perms() {
  const [roles, setRoles] = useState([]), [perms, setPerms] = useState([]), [rp, setRp] = useState(null), canEdit = A.has("manage_permissions");
  const load = () => Promise.all([A.req("GET", "cfc_roles?select=*&order=rank.desc"), A.req("GET", "cfc_perms?select=*"), A.req("GET", "cfc_role_perms?select=role,perm")]).then(([r, p, x]) => { setRoles(r || []); setPerms(p || []); setRp(new Set((x || []).map(y => y.role + ":" + y.perm))); }).catch(e => toast(e.message, true));
  useEffect(() => { load(); }, []);
  const flip = async (r, p, on) => { try { ok(await A.rpc("cfc_set_role_perm", { r, p, on_off: on })); const n = new Set(rp); on ? n.add(r + ":" + p) : n.delete(r + ":" + p); setRp(n); toast("Saved"); } catch (e) { toast(e.message, true); } };
  if (!rp) return html`<div class="ffspin"></div>`;
  const areas = [...new Set(perms.map(p => p.area))];
  return html`<div><h3>Roles and permissions</h3><p class="muted small">${canEdit ? "Tick what each role may do. Changes apply immediately and are logged. Owners always have everything." : "Only the owner can change permissions."}</p>
    <div class="ctable"><table class="tbl perm"><thead><tr><th>Permission</th>${roles.map(r => html`<th key=${r.key}><span>${r.label}</span></th>`)}</tr></thead><tbody>
      ${areas.map(a => [html`<tr key=${"h" + a} class="parea"><td colspan=${roles.length + 1}>${a}</td></tr>`, ...perms.filter(p => p.area === a).map(p => html`<tr key=${p.key}><td>${p.label}</td>${roles.map(r => { const on = r.key === "owner" || rp.has(r.key + ":" + p.key), lock = !canEdit || r.key === "owner" || p.key === "manage_permissions";
        return html`<td key=${r.key}><label class="pchk"><input type="checkbox" checked=${on} disabled=${lock} onChange=${e => flip(r.key, p.key, e.target.checked)} aria-label=${r.label + ": " + p.label}/><span></span></label></td>`; })}</tr>`)])}</tbody></table></div></div>`;
}

/* ---------- notifications ---------- */
const KINDS = { announcement: "Club announcement", match: "Match reminder", schedule: "Schedule change", lineup: "Lineup", broadcast: "Live broadcast", availability: "Availability request", award: "Award", management: "Management message", website: "Website / maintenance", rules: "Rules update" };
function Notify() {
  const [f, setF] = useState({ aud: "all", user: "", kind: "announcement", title: "", body: "", link: "", at: "" }), [hist, setHist] = useState(null), [accts, setAccts] = useState([]), [busy, setBusy] = useState(false);
  const load = () => A.req("GET", "cfc_notifications?select=*&order=created_at.desc&limit=50").then(setHist).catch(() => setHist([]));
  useEffect(() => { load(); A.rpc("cfc_list_accounts", { q: "", lim: 200, off: 0 }).then(r => setAccts(r || [])).catch(() => {}); }, []);
  const send = async e => { e.preventDefault(); if (!f.title.trim()) return toast("Add a title", true); if (f.link && !/^(#[A-Za-z0-9_~-]*|https:\/\/\S+)$/.test(f.link)) return toast("Link must start with # (a page on this site) or https://", true);
    const aud = f.aud === "user" ? "user:" + f.user : f.aud; if (f.aud === "user" && !f.user) return toast("Choose the player", true);
    if (!confirm(`Send "${f.title}" to ${f.aud === "user" ? (accts.find(a => a.user_id === f.user) || {}).display_name : f.aud}${f.at ? " at " + fmt(f.at) : " now"}?`)) return;
    setBusy(true); try { ok(await A.rpc("cfc_notify", { aud, k: f.kind, t: f.title.trim(), b: f.body.trim() || null, l: f.link.trim() || null, at: f.at ? new Date(f.at).toISOString() : null })); toast(f.at ? "Scheduled" : "Sent"); setF({ ...f, title: "", body: "", link: "", at: "" }); load(); } catch (x) { toast(x.message, true); } setBusy(false); };
  return html`<div class="cgrid"><form class="panel pad authf" onSubmit=${send}><h3>Send a notification</h3>
      <label class="af"><span>Audience</span><select value=${f.aud} onChange=${e => setF({ ...f, aud: e.target.value })}><option value="all">All registered users</option><option value="players">Verified players</option><option value="user">A specific player</option><option value="management">Management</option><option value="media">Media team</option><option value="supporters">Supporters who opted in</option></select></label>
      ${f.aud === "user" ? html`<label class="af"><span>Player</span><select value=${f.user} onChange=${e => setF({ ...f, user: e.target.value })}><option value="">Choose…</option>${accts.filter(a => a.roster_key).map(a => html`<option key=${a.user_id} value=${a.user_id}>${a.display_name} (${a.roster_key})</option>`)}</select></label>` : ""}
      <label class="af"><span>Type</span><select value=${f.kind} onChange=${e => setF({ ...f, kind: e.target.value })}>${Object.entries(KINDS).map(([k, t]) => html`<option key=${k} value=${k}>${t}</option>`)}</select></label>
      <label class="af"><span>Title</span><input maxlength="120" value=${f.title} onInput=${e => setF({ ...f, title: e.target.value })}/></label>
      <label class="af"><span>Message (optional)</span><textarea maxlength="1000" rows="3" value=${f.body} onInput=${e => setF({ ...f, body: e.target.value })}></textarea></label>
      <label class="af"><span>Link (optional)</span><input placeholder="#fixtures or https://…" value=${f.link} onInput=${e => setF({ ...f, link: e.target.value })}/></label>
      <label class="af"><span>Schedule (optional)</span><input type="datetime-local" value=${f.at} onInput=${e => setF({ ...f, at: e.target.value })}/></label>
      <div class="npreview"><small>Preview</small><b>${f.title || "Title"}</b><p>${f.body || "Message"}</p></div>
      <button class="btn mag" disabled=${busy}>${f.at ? "Schedule" : "Send now"}</button><p class="muted small">Limit: 30 per hour per person. Every send is logged.</p></form>
    <section class="panel pad"><h3>History</h3>${hist === null ? html`<div class="ffspin"></div>` : !hist.length ? html`<p class="muted">Nothing sent yet.</p>` : html`<ul class="clog">${hist.map(n => html`<li key=${n.id}><b>${n.title}</b> <small>${n.audience.startsWith("user:") ? "one player" : n.audience} · ${KINDS[n.kind] || n.kind}</small><time>${new Date(n.publish_at) > Date.now() ? "scheduled " + fmt(n.publish_at) : ago(n.publish_at)}</time></li>`)}</ul>`}</section></div>`;
}

/* ---------- features ---------- */
function Features() {
  const [list, setList] = useState(null), can = A.has("manage_features");
  const load = () => A.req("GET", "cfc_features?select=*&order=key").then(setList).catch(e => { toast(e.message, true); setList([]); });
  useEffect(() => { load(); }, []);
  const flip = async (k, on) => { if (k === "maintenance" && on && !confirm("Turn on maintenance mode? Visitors will see a maintenance page; staff can still use the site.")) return;
    try { await A.req("PATCH", `cfc_features?key=eq.${k}`, { enabled: on, updated_at: new Date().toISOString() }, "return=minimal"); A.req("POST", "cfc_audit", { username: A.me().display_name, action: "feature " + k + " " + (on ? "on" : "off"), details: {} }, "return=minimal").catch(() => {}); toast("Saved — visitors get it on their next page load"); load(); } catch (e) { toast(e.message, true); } };
  if (!list) return html`<div class="ffspin"></div>`;
  return html`<div><h3>Website features</h3><p class="muted small">Switch optional parts of the site on or off for everyone. This hides them from navigation and direct links; it never replaces permissions.</p>
    <div class="feats">${list.map(x => html`<label key=${x.key} class=${"feat" + (x.key === "maintenance" ? " warn" : "")}><div><b>${x.label}</b><small>${x.key === "maintenance" ? "Visitors see a maintenance page" : x.enabled ? "On" : "Off for visitors"}</small></div>
      <span class="tog"><input type="checkbox" checked=${x.enabled} disabled=${!can} onChange=${e => flip(x.key, e.target.checked)}/><span></span></span></label>`)}</div></div>`;
}

/* ---------- security ---------- */
function Security() {
  const [log, setLog] = useState(null), [f, setF] = useState("all");
  useEffect(() => { A.req("GET", "cfc_admin_log?select=*&order=at.desc&limit=200").then(setLog).catch(() => setLog([])); }, []);
  const [audit, setAudit] = useState([]); useEffect(() => { A.req("GET", "cfc_audit?select=*&order=at.desc&limit=100").then(r => setAudit(r || [])).catch(() => {}); }, []);
  if (log === null) return html`<div class="ffspin"></div>`;
  const shown = log.filter(l => f === "all" || (f === "failed" ? !l.ok : f === "roles" ? /role|perm/.test(l.action) : f === "susp" ? /suspend|restore/.test(l.action) : /delete/.test(l.action)));
  const fails = log.filter(l => !l.ok && Date.now() - new Date(l.at) < 864e5).length;
  return html`<div class="cgrid">
    ${fails >= 5 ? html`<section class="panel pad acctwarn" style=${{ gridColumn: "1/-1" }}><h3>⚠ ${fails} refused admin actions in the last 24 hours</h3><p>Check who's trying actions above their level below.</p></section>` : ""}
    <section class="panel pad" style=${{ gridColumn: "1/-1" }}><div class="nhead"><h3>Activity log</h3><select value=${f} onChange=${e => setF(e.target.value)}><option value="all">Everything</option><option value="failed">Refused attempts</option><option value="roles">Role + permission changes</option><option value="susp">Suspensions</option><option value="del">Deletions</option></select>
        <button class="btn sm o" onClick=${() => download("chelsea-activity-log.csv", csv(log), "text/csv")}>Export CSV</button></div>
      ${!shown.length ? html`<p class="muted">Nothing logged.</p>` : html`<ul class="clog">${shown.map(l => html`<li key=${l.id} class=${l.ok ? "" : "bad"}><b>${l.actor_name || "—"}</b> ${l.ok ? "" : "tried to "}${l.action.replace(/_/g, " ")}${l.detail && l.detail.error ? html` <small>— ${l.detail.error}</small>` : l.detail && l.detail.to ? html` <small>${l.detail.from} → ${l.detail.to}</small>` : ""}<time>${fmt(l.at)}</time></li>`)}</ul>`}</section>
    <section class="panel pad"><h3>Publishing history</h3>${audit.length ? html`<ul class="clog">${audit.slice(0, 40).map(a => html`<li key=${a.id}><b>${a.username}</b> ${a.action}<time>${ago(a.at)}</time></li>`)}</ul>` : html`<p class="muted">No publishing yet.</p>`}</section>
    <section class="panel pad"><h3>Sessions and two-step</h3><p class="muted">Your own sessions: <a href="#account~security">Account → Security</a> (sign out everywhere, two-step codes). Staff who turn on two-step only get their staff rights after entering the code — enforced by the database.</p>
      <p class="muted small">Ending another person's sessions needs the Supabase dashboard (Authentication → Users), because it requires the service key, which never goes in the website.</p></section></div>`;
}

/* ---------- backups ---------- */
function Backups() {
  const [busy, setBusy] = useState(false), [file, setFile] = useState(null), [diff, setDiff] = useState(null);
  const backup = async () => { setBusy(true); try { const b = await A.rpc("cfc_backup"); download(`chelsea-backup-${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify(b, null, 2)); } catch (e) { toast(e.message, true); } setBusy(false); };
  const rosterCsv = () => download("chelsea-roster.csv", csv(PLAYERS.map(p => ({ name: p.name, pos: p.pos, number: p.number ?? "", secondary: (p.secondary || []).join(" "), clubs: (p.clubs || []).join(" "), former: (p.former || []).join(" "), available: p.available !== false }))), "text/csv");
  const read = async f => { try { const j = JSON.parse(await f.text()); if (!j || typeof j.content !== "object") throw new Error("Not a Chelsea backup file (no content sections)."); setFile(j);
      const cur = await A.req("GET", "cfc_content?select=key,data,status"); const now = Object.fromEntries((cur || []).map(r => [r.key, r]));
      setDiff(Object.entries(j.content).map(([k, v]) => ({ k, known: !!C.CONTENT[k] || k === "roster" || k === "appearance" || k === "radio", same: now[k] && JSON.stringify(now[k].data) === JSON.stringify(v.data), had: !!now[k] }))); } catch (e) { toast(e.message, true); setFile(null); setDiff(null); } };
  const restore = async () => { if (prompt("Restoring replaces the online sections listed below with the backup's versions (each change is kept in version history). Type RESTORE to continue.") !== "RESTORE") return;
    setBusy(true); let n = 0; try { for (const d of diff.filter(x => x.known && !x.same)) { const v = file.content[d.k]; await A.req("POST", "cfc_content", { key: d.k, data: v.data, status: v.status === "published" ? "published" : "draft", publish_at: v.publish_at || null, updated_at: new Date().toISOString(), updated_by: A.me().display_name + " (restore)" }, "resolution=merge-duplicates,return=minimal"); n++; }
      toast(`Restored ${n} section${n === 1 ? "" : "s"}`); C.ffRefresh && C.ffRefresh(); setDiff(null); setFile(null); } catch (e) { toast(e.message + ` (${n} restored before the error)`, true); } setBusy(false); };
  return html`<div class="cgrid"><section class="panel pad"><h3>Export</h3><p class="muted">Full backup of every online section, the published lineup and live match (JSON). Account data stays in Supabase.</p>
      <div class="btns"><button class="btn sm mag" disabled=${busy} onClick=${backup}>Download full backup (JSON)</button><button class="btn sm o" onClick=${rosterCsv}>Roster (CSV)</button>
        <button class="btn sm o" onClick=${() => download("chelsea-site-data.json", JSON.stringify(Object.fromEntries(Object.values(C.CONTENT).map(([k]) => [k, C.D[k]])), null, 2))}>Current site data (static fallback)</button></div>
      <p class="muted small">"Current site data" can be pasted into js/data.js if Supabase is ever unavailable.</p></section>
    <section class="panel pad"><h3>Restore</h3><p class="muted">Choose a backup file to compare it with what's online first.</p><input type="file" accept="application/json" onChange=${e => e.target.files[0] && read(e.target.files[0])}/>
      ${diff ? html`<ul class="clog">${diff.map(d => html`<li key=${d.k}><b>${d.k}</b> <small>${!d.known ? "unknown section — skipped" : d.same ? "identical — skipped" : d.had ? "will be replaced" : "will be added"}</small></li>`)}</ul>
        <button class="btn sm danger" disabled=${busy || !diff.some(d => d.known && !d.same)} onClick=${restore}>Restore these sections</button>` : ""}</section></div>`;
}
window.CFC_CONTROL = { useSection, PublishBar, ListEditor, Input, Counter, Dot, Chart, download, csv, fmt, ago, ok, KINDS };
const S1 = { Overview, Accounts, Verify, Perms, Notify, Features, Security, Backups };
window.CFC_CONTROL.S1 = S1;
})();

/* ================= part 2: squad, matches, content, website ================= */
(() => {
const C = window.CFC, { html, useState, useEffect, useMemo } = C;
const { PLAYERS, POS, Empty, TEAM } = C;
const PAGES = window.CFC_PAGES, A = window.CFC_AUTH, X = window.CFC_CONTROL;
const { useSection, PublishBar, ListEditor, Counter, Dot, Chart, fmt, ago, ok, download, csv } = X;
const toast = (m, e) => C.toast(m, e);
const clubOpts = () => Object.entries(C.CLUBS).map(([k, c]) => [k, c.name]);
const playerOpts = () => PLAYERS.map(p => p.name);
const low = s => String(s || "").toLowerCase();

/* ---------- roster (per-player overrides, additions, archive) + stats ---------- */
function Roster({ stats }) {
  const sec = useSection("roster"), [ro, setRo] = useState(null), [pick, setPick] = useState(PLAYERS[0] && PLAYERS[0].name), [add, setAdd] = useState({ name: "", pos: "MID" });
  useEffect(() => { if (sec.row !== undefined && ro === null) setRo(JSON.parse(JSON.stringify(sec.row && sec.row.data && !Array.isArray(sec.row.data) ? sec.row.data : {}))); }, [sec.row]);
  if (ro === null) return html`<div class="ffspin"></div>`;
  const all = [...PLAYERS, ...(C.FORMER || []).filter(p => !PLAYERS.includes(p))], p = all.find(x => x.name === pick) || PLAYERS[0], o = (p && ro[low(p.name)]) || {};
  const set = (k, v) => setRo({ ...ro, [low(p.name)]: { ...o, [k]: v } });
  const val = (k, d) => o[k] !== undefined ? o[k] : (p[k] !== undefined ? p[k] : d);
  const st = { ...(p.stats || {}), ...(o.stats || {}) }, KEYS = C.KEYS || [["apps", "Appearances"], ["goals", "Goals"], ["assists", "Assists"]];
  const valid = r => { for (const [n, x] of Object.entries(r)) { if (n === "__add") continue; if (x.number != null && !(Number.isInteger(x.number) && x.number >= 0 && x.number <= 99)) return `${n}: shirt numbers are 0–99`;
    if (x.stats) for (const [k, v] of Object.entries(x.stats)) if (v != null && !(Number.isInteger(v) && v >= 0 && v < 10000)) return `${n}: ${k} must be a whole number 0–9999`;
    if (x.photo && !/^(assets\/[\w./-]+|https:\/\/[^\s"'<>]+)$/.test(x.photo)) return `${n}: photo must be assets/… or https://…`; } return null; };
  const addP = () => { if (!/^[A-Za-z0-9_ .-]{2,24}$/.test(add.name) || all.some(x => low(x.name) === low(add.name))) return toast("Use a new username (2–24 letters, numbers, _ . -)", true);
    setRo({ ...ro, __add: [...(ro.__add || []), { name: add.name, pos: add.pos }] }); toast(`${add.name} will be added when you publish`); setAdd({ name: "", pos: "MID" }); };
  return html`<div class="cgrid rost">
    <section class="panel pad"><h3>${stats ? "Statistics" : "Squad"}</h3><div class="rlist">${all.map(x => html`<button key=${x.name} class=${"rli" + (x.name === pick ? " on" : "") + (ro[low(x.name)] && ro[low(x.name)].archived ? " arch" : "")} onClick=${() => setPick(x.name)} style=${{ "--c": (POS[(ro[low(x.name)] || {}).pos || x.pos] || POS.TBC).c }}>
        ${x.photo ? html`<img src=${x.photo} alt=""/>` : html`<span class="av">${x.name[0]}</span>`}<b>${x.name}</b><small>${(ro[low(x.name)] || {}).pos || x.pos}${ro[low(x.name)] ? " · edited" : ""}</small></button>`)}</div>
      ${!stats ? html`<div class="radd"><h4>Add a confirmed roster record</h4><p class="muted small">Only for players management has confirmed. This doesn't register anyone with a league.</p>
        <div class="fg2"><input placeholder="Roblox username" value=${add.name} onInput=${e => setAdd({ ...add, name: e.target.value.trim() })}/><select value=${add.pos} onChange=${e => setAdd({ ...add, pos: e.target.value })}>${["GK", "DEF", "MID", "ATT"].map(k => html`<option key=${k}>${k}</option>`)}</select><button class="btn sm o" onClick=${addP}>Add</button></div>
        ${(ro.__add || []).length ? html`<p class="small">Waiting to publish: ${ro.__add.map(a => a.name).join(", ")} <button class="linkish" onClick=${() => setRo({ ...ro, __add: [] })}>clear</button></p>` : ""}</div>` : ""}</section>
    ${p ? html`<section class="panel pad"><div class="nhead"><h3>${p.name}</h3>${ro[low(p.name)] ? html`<button class="linkish" onClick=${() => { const n = { ...ro }; delete n[low(p.name)]; setRo(n); }}>Reset to site data</button>` : ""}</div>
      ${!stats ? html`<div class="fg2c">
        <label class="af"><span>Primary position</span><select value=${val("pos", "TBC")} onChange=${e => set("pos", e.target.value)}>${["GK", "DEF", "MID", "ATT"].map(k => html`<option key=${k} value=${k}>${POS[k].one}</option>`)}</select></label>
        <label class="af"><span>Shirt number</span><input type="number" min="0" max="99" value=${val("number", "") ?? ""} onInput=${e => set("number", e.target.value === "" ? null : Number(e.target.value))}/></label>
        <label class="af"><span>Secondary positions</span><div class="chips">${["GK", "DEF", "MID", "ATT"].map(k => { const sv = val("secondary", []) || []; return html`<label key=${k} class="chk"><input type="checkbox" checked=${sv.includes(k)} onChange=${e => set("secondary", e.target.checked ? [...sv, k] : sv.filter(x => x !== k))}/>${k}</label>`; })}</div></label>
        <label class="af"><span>Avatar (assets/… or https://…)</span><input value=${val("photo", "") || ""} onInput=${e => set("photo", e.target.value.trim())}/></label>
        <label class="af"><span>Current clubs + leagues</span><div class="chips">${clubOpts().filter(([k]) => k !== "chelsea").map(([k, n]) => { const cv = val("clubs", []) || []; return html`<label key=${k} class="chk"><input type="checkbox" checked=${cv.includes(k)} onChange=${e => set("clubs", e.target.checked ? [...cv, k] : cv.filter(x => x !== k))}/>${n}</label>`; })}</div></label>
        <label class="af"><span>Former clubs + leagues</span><div class="chips">${clubOpts().filter(([k]) => k !== "chelsea").map(([k, n]) => { const cv = val("former", []) || []; return html`<label key=${k} class="chk"><input type="checkbox" checked=${cv.includes(k)} onChange=${e => set("former", e.target.checked ? [...cv, k] : cv.filter(x => x !== k))}/>${n}</label>`; })}</div></label>
        <label class="tog"><input type="checkbox" checked=${val("available", true) !== false} onChange=${e => set("available", e.target.checked)}/><span></span>Available for selection</label>
        <label class="af"><span>Availability note (public)</span><input maxlength="120" value=${val("availabilityNote", "") || ""} onInput=${e => set("availabilityNote", e.target.value)}/></label>
        <label class="af"><span>Biography</span><textarea rows="3" maxlength="1000" value=${val("bio", "") || ""} onInput=${e => set("bio", e.target.value)}></textarea></label>
        <label class="af"><span>Confirmed achievements (one per line)</span><textarea rows="3" value=${(val("achievements", []) || []).join("\n")} onInput=${e => set("achievements", e.target.value.split("\n").map(x => x.trim()).filter(Boolean))}></textarea></label>
        <label class="af"><span>Career history (one per line: YYYY-MM-DD text)</span><textarea rows="3" value=${(val("timeline", []) || []).map(t => t.date + " " + t.text).join("\n")} onInput=${e => set("timeline", e.target.value.split("\n").map(l => /^(\d{4}-\d\d-\d\d)\s+(.+)$/.exec(l.trim())).filter(Boolean).map(m => ({ date: m[1], text: m[2] })))}></textarea></label>
        <label class="tog"><input type="checkbox" checked=${!!o.archived} onChange=${e => set("archived", e.target.checked)}/><span></span>Archived (moved to former players, profile kept)</label></div>`
      : html`<p class="muted small">Totals recorded for this player. Leave blank for "not recorded". Results-based numbers (goals, assists, POTM, appearances from recorded matches) are added automatically.</p>
        <div class="fg2c">${KEYS.map(([k, t]) => html`<label key=${k} class="af"><span>${t}</span><input type="number" min="0" value=${st[k] ?? ""} onInput=${e => set("stats", { ...st, [k]: e.target.value === "" ? undefined : Number(e.target.value) })}/></label>`)}</div>`}</section>` : ""}
    <div style=${{ gridColumn: "1/-1" }}><${PublishBar} sec=${sec} value=${ro} k="roster" valid=${valid} onDiscard=${() => confirm("Discard unsaved roster changes?") && setRo(JSON.parse(JSON.stringify(sec.row && sec.row.data || {})))}/></div></div>`;
}

function Stats() { // separate "stats" section so statistics editors can't change profiles
  const sec = useSection("stats"), [st, setSt] = useState(null), [pick, setPick] = useState(PLAYERS[0] && PLAYERS[0].name), [q, setQ] = useState("");
  useEffect(() => { if (sec.row !== undefined && st === null) setSt(JSON.parse(JSON.stringify(sec.row && sec.row.data && !Array.isArray(sec.row.data) ? sec.row.data : {}))); }, [sec.row]);
  if (st === null) return html`<div class="ffspin"></div>`;
  const all = [...PLAYERS, ...(C.FORMER || []).filter(p => !PLAYERS.includes(p))].filter(p => !q || low(p.name).includes(low(q))), p = all.find(x => x.name === pick) || all[0], o = (p && st[low(p.name)]) || {};
  const valid = r => { for (const [n, x] of Object.entries(r)) for (const [k, v] of Object.entries(x || {})) if (v != null && !(Number.isInteger(v) && v >= 0 && v < 10000)) return `${n}: ${k} must be a whole number 0–9999`; return null; };
  const set = (k, v) => { const n = { ...o }; if (v === undefined) delete n[k]; else n[k] = v; setSt({ ...st, [low(p.name)]: n }); };
  return html`<div class="cgrid rost"><section class="panel pad"><h3>Players</h3><input class="lsearch" placeholder="Search…" value=${q} onInput=${e => setQ(e.target.value)} style=${{ width: "100%", marginBottom: "8px" }}/>
      <div class="rlist">${all.map(x => html`<button key=${x.name} class=${"rli" + (p && x.name === p.name ? " on" : "")} onClick=${() => setPick(x.name)} style=${{ "--c": (POS[x.pos] || POS.TBC).c }}>
        ${x.photo ? html`<img src=${x.photo} alt=""/>` : html`<span class="av">${x.name[0]}</span>`}<b>${x.name}</b><small>${x.pos}${st[low(x.name)] ? " · edited" : ""}</small></button>`)}</div></section>
    ${p ? html`<section class="panel pad"><h3>${p.name}</h3><p class="muted small">Recorded totals for this player. Blank = not recorded (shown as "—"). Never enter estimates.</p>
      <div class="fg2c">${(C.KEYS || []).map(([k, t]) => html`<label key=${k} class="af"><span>${t}</span><input type="number" min="0" step="1" value=${o[k] ?? ""} placeholder=${(p.stats || {})[k] ?? "—"} onInput=${e => set(k, e.target.value === "" ? undefined : Number(e.target.value))}/></label>`)}</div></section>` : ""}
    <div style=${{ gridColumn: "1/-1" }}><${PublishBar} sec=${sec} value=${st} k="stats" valid=${valid}/></div></div>`;
}

/* ---------- matches + content lists ---------- */
const FIX = [["kickoff", "Kick-off", "datetime"], ["opponent", "Opponent (club or name)", "select", () => [...clubOpts(), ...new Set((C.FIXTURES || []).map(f => f.opponent).filter(o => !C.CLUBS[o]))]], ["comp", "Competition", "input"], ["home", "Home match", "bool"],
  ["status", "Status", "select", [["confirmed", "Confirmed"], ["tbc", "To be confirmed"], ["postponed", "Postponed"], ["cancelled", "Cancelled"]]], ["format", "Format", "select", ["7v7", "6v6", "5v5"]], ["stream", "Broadcast link", "url"], ["notes", "Notes", "text"]];
const RES = [["date", "Date", "date"], ["opponent", "Opponent", "input"], ["comp", "Competition", "input"], ["home", "Home match", "bool"], ["for", "Chelsea goals", "number"], ["against", "Opponent goals", "number"],
  ["scorers", "Goals (one per line: scorer, assist, minute)", "text"], ["potm", "Player of the Match", "select", playerOpts], ["lineup", "Lineup (comma separated)", "list"], ["season", "Season", "input"], ["video", "Full match link", "url"], ["highlights", "Highlights link", "url"], ["notes", "Match report", "text"]];
const resIn = r => ({ ...r, scorers: (r.goals || []).map(g => [g.scorer, g.assist || "", g.min || ""].join(", ")).join("\n") });
const resOut = r => { const { scorers, ...x } = r; return { ...x, goals: String(scorers || "").split("\n").map(l => l.split(",").map(s => s.trim())).filter(a => a[0]).map(([scorer, assist, min]) => ({ scorer, ...(assist ? { assist } : {}), ...(min ? { min: Number(min) } : {}) })) }; };
function Results() { // results keep goals structured; the form edits them as lines
  const sec = useSection("results");
  return html`<${ResultsInner} sec=${sec}/>`;
}
function ResultsInner() {
  return html`<${ListEditor} k="results" title="Results" fields=${RES} blank=${() => ({ date: new Date().toISOString().slice(0, 10), opponent: "", comp: "", home: true, for: 0, against: 0, goals: [] })}
    summary=${r => `${r.date || "?"} · ${r.home ? "Chelsea" : C.clubName(r.opponent)} ${r.home ? r.for : r.against}–${r.home ? r.against : r.for} ${r.home ? C.clubName(r.opponent) : "Chelsea"}${r.comp ? " · " + r.comp : ""}`}
    sort=${(a, b) => String(b.date).localeCompare(String(a.date))} valid=${r => !r.date ? "date missing" : !r.opponent ? "opponent missing" : !(Number.isInteger(r.for) && Number.isInteger(r.against) && r.for >= 0 && r.against >= 0) ? "scores must be whole numbers" : null}
    map=${[resIn, resOut]} hint="Only confirmed results. Goals, assists and Player of the Match feed the stats, analytics and player profiles automatically."/>`;
}
const NEWS_F = [["title", "Headline", "input"], ["date", "Date", "date"], ["category", "Category", "select", ["Announcement", "Signing", "Match", "Result", "Achievement", "Recruitment"]], ["body", "Article", "text"], ["image", "Featured image (assets/… or https://…)", "input"], ["video", "Video link", "url"], ["pinned", "Pin to homepage", "bool"], ["archived", "Archived (hidden)", "bool"]];
const TRAIN_F = [["start", "Start", "datetime"], ["minutes", "Length (minutes)", "number"], ["title", "Title", "input"], ["where", "Where", "input"], ["note", "Note", "text"]];
const MEDIA_F = [["title", "Title", "input"], ["url", "Video link (YouTube or https)", "url"], ["category", "Category", "select", ["highlights", "goals", "saves", "edits", "montages", "trailers", "interviews", "replays", "full-match"]], ["date", "Date", "date"], ["season", "Season", "input"], ["players", "Players (comma separated)", "list"], ["featured", "Featured", "bool"], ["homepage", "Show on homepage", "bool"]];
const COMP_F = [["id", "Id (lowercase)", "input"], ["name", "Name", "input"], ["season", "Season", "input"], ["type", "Type", "select", ["league", "cup", "tournament", "friendly series"]], ["reg", "Registration", "select", [["registered", "Registered"], ["open", "Open"], ["closed", "Closed"], ["not-registered", "Not registered"]]],
  ["regDeadline", "Registration deadline", "datetime"], ["twOpens", "Transfer window opens", "datetime"], ["twCloses", "Transfer window closes", "datetime"], ["playoff", "Play-off spots (top N)", "number"], ["rules", "Rules (plain text)", "text"]];
const COMP_MAP = [c => ({ ...c, reg: (c.registration || {}).status || "", regDeadline: (c.registration || {}).deadline || "", twOpens: (c.transferWindow || {}).opens || "", twCloses: (c.transferWindow || {}).closes || "", playoff: (c.playoff || {}).spots ?? null }),
  c => { const { reg, regDeadline, twOpens, twCloses, playoff, ...y } = c; return { ...y, ...(reg || regDeadline ? { registration: { status: reg || "registered", deadline: regDeadline || undefined, note: (c.registration || {}).note || "" } } : {}),
    ...(twOpens || twCloses ? { transferWindow: { opens: twOpens || undefined, closes: twCloses || undefined } } : {}), ...(playoff ? { playoff: { spots: playoff } } : {}) }; }];
const SEASON_F = [["id", "Id (e.g. S1)", "input"], ["name", "Name", "input"], ["squad", "Squad (names)", "list"], ["recs", "Records (Title: value per line)", "text"]];
const SOCIAL_F = [["type", "Type", "select", ["discord", "league", "broadcast", "voice", "roblox_group", "roblox_game", "youtube", "tiktok", "footyflow", "other"]], ["name", "Name", "input"], ["url", "Link (https://…)", "url"], ["description", "Description", "input"], ["badge", "Badge (club key or assets/…)", "input"]];
const TRANS_F = [["date", "Date", "date"], ["player", "Player", "input"], ["type", "Direction", "select", [["in", "Signed (in)"], ["out", "Left (out)"]]], ["from", "From", "input"], ["to", "To", "input"], ["note", "Note", "text"]];

/* ---------- rules ---------- */
function Rules() {
  const [cur, setCur] = useState(null), [items, setItems] = useState(null), [ack, setAck] = useState(true), [acks, setAcks] = useState([]), [accts, setAccts] = useState([]);
  const load = () => Promise.all([A.req("GET", "cfc_rules?select=*&order=version.desc"), A.req("GET", "cfc_rule_acks?select=user_id,version,acked_at"), A.rpc("cfc_list_accounts", { q: "", lim: 200, off: 0 }).catch(() => [])])
    .then(([r, a, ac]) => { setCur(r || []); setItems(JSON.parse(JSON.stringify((r && r[0] && r[0].items) || []))); setAcks(a || []); setAccts(ac || []); }).catch(e => toast(e.message, true));
  useEffect(() => { load(); }, []);
  if (!items) return html`<div class="ffspin"></div>`;
  const v = cur[0] ? cur[0].version : 0, mv = (i, d) => { const n = [...items]; const [x] = n.splice(i, 1); n.splice(i + d, 0, x); setItems(n); };
  const publish = async () => { if (items.some(x => !x.title || !x.body)) return toast("Every rule needs a title and text", true);
    if (!items.some(x => /listen to comms/i.test(x.body)) && !confirm("The comms rule isn't in this version. Publish anyway?")) return;
    if (!confirm(`Publish version ${v + 1}${ack ? " and ask every verified player to acknowledge it" : ""}?`)) return;
    try { await A.req("POST", "cfc_rules", { version: v + 1, title: "Chelsea team rules", items, requires_ack: ack, published_by: A.session().uid }, "return=minimal");
      if (ack) await A.rpc("cfc_notify", { aud: "players", k: "rules", t: "Team rules updated (v" + (v + 1) + ")", b: "Please read and acknowledge the updated team rules.", l: "#rules", at: null }).catch(() => {});
      toast("Rules published"); load(); } catch (e) { toast(e.message, true); } };
  const players = accts.filter(a => a.roster_key);
  return html`<div class="cgrid"><section class="panel pad"><h3>Team rules · editing version ${v + 1}</h3>
      <ol class="redit">${items.map((it, i) => html`<li key=${i}><input value=${it.title} placeholder="Rule title" onInput=${e => setItems(items.map((x, j) => j === i ? { ...x, title: e.target.value } : x))}/>
        <textarea rows="3" value=${it.body} onInput=${e => setItems(items.map((x, j) => j === i ? { ...x, body: e.target.value } : x))}></textarea>
        <div class="btns"><button class="btn sm o" disabled=${i === 0} onClick=${() => mv(i, -1)}>↑</button><button class="btn sm o" disabled=${i === items.length - 1} onClick=${() => mv(i, 1)}>↓</button><button class="btn sm danger" onClick=${() => confirm("Remove this rule?") && setItems(items.filter((_, j) => j !== i))}>Remove</button></div></li>`)}</ol>
      <button class="btn sm o" onClick=${() => setItems([...items, { title: "", body: "" }])}>+ Add rule</button>
      <label class="tog" style=${{ margin: "14px 0" }}><input type="checkbox" checked=${ack} onChange=${e => setAck(e.target.checked)}/><span></span>Players must acknowledge this version</label>
      <button class="btn mag" onClick=${publish}>Publish version ${v + 1}</button>
      <details class="fxd"><summary>Version history (${cur.length})</summary><ol class="vh2">${cur.map(r => html`<li key=${r.version}>v${r.version} · ${fmt(r.published_at)} · ${r.items.length} rules <button class="linkish" onClick=${() => setItems(JSON.parse(JSON.stringify(r.items)))}>Load into editor</button></li>`)}</ol></details></section>
    <section class="panel pad"><h3>Acknowledgements · v${v}</h3>${!players.length ? html`<p class="muted">No verified players linked yet.</p>` : html`<ul class="clog">${players.map(p => { const a = acks.find(x => x.user_id === p.user_id && x.version === v);
      return html`<li key=${p.user_id} class=${a ? "" : "bad"}><b>${p.roster_key}</b> ${a ? "acknowledged" : "not yet"}<time>${a ? fmt(a.acked_at) : ""}</time></li>`; })}</ul>`}</section></div>`;
}

/* ---------- availability + training ---------- */
function Availability() {
  const [reqs, setReqs] = useState(null), [sel, setSel] = useState(null), [rd, setRd] = useState(null), [f, setF] = useState({ title: "", kind: "match", starts: "", deadline: "" });
  const load = () => A.req("GET", "cfc_avail_requests?select=*&order=starts_at.desc&limit=40").then(r => { setReqs(r || []); if (!sel && r && r[0]) setSel(r[0].key); }).catch(e => { toast(e.message, true); setReqs([]); });
  useEffect(() => { load(); }, []);
  useEffect(() => { if (sel) A.rpc("cfc_readiness", { req: sel }).then(r => setRd(ok(r).players)).catch(e => { toast(e.message, true); setRd([]); }); }, [sel]);
  const create = async e => { e.preventDefault(); if (!f.title || !f.starts || !f.deadline) return toast("Title, start and deadline are needed", true); if (new Date(f.deadline) > new Date(f.starts)) return toast("The deadline must be before the start", true);
    try { const key = (f.kind + "-" + f.starts.slice(0, 10) + "-" + Math.random().toString(36).slice(2, 6)).replace(/[^A-Za-z0-9_-]/g, "");
      await A.req("POST", "cfc_avail_requests", { key, kind: f.kind, title: f.title, starts_at: new Date(f.starts).toISOString(), deadline: new Date(f.deadline).toISOString() }, "return=minimal");
      await A.rpc("cfc_notify", { aud: "players", k: "availability", t: "Availability: " + f.title, b: "Let management know if you can make it before " + fmt(f.deadline) + ".", l: "#account~dashboard", at: null }).catch(() => {});
      toast("Request sent to players"); setF({ title: "", kind: "match", starts: "", deadline: "" }); setSel(key); load(); } catch (x) { toast(x.message, true); } };
  const remind = async () => { const r = reqs.find(x => x.key === sel); try { ok(await A.rpc("cfc_notify", { aud: "players", k: "availability", t: "Reminder: availability for " + r.title, b: "Please answer before " + fmt(r.deadline) + ".", l: "#account~dashboard", at: null })); toast("Reminder sent"); } catch (e) { toast(e.message, true); } };
  if (reqs === null) return html`<div class="ffspin"></div>`;
  const cnt = k => (rd || []).filter(p => p.status === k).length, byPos = g => (rd || []).filter(p => p.status === "available" && (C.byName[p.roster_key] || {}).pos === g).length;
  const need = { GK: 1, DEF: 2, MID: 2, ATT: 2 }, short = Object.entries(need).filter(([g, n]) => rd && byPos(g) < n);
  return html`<div class="cgrid"><form class="panel pad authf" onSubmit=${create}><h3>Ask for availability</h3>
      <label class="af"><span>For</span><select value=${f.kind} onChange=${e => setF({ ...f, kind: e.target.value })}><option value="match">Match</option><option value="training">Training</option></select></label>
      <label class="af"><span>Title</span><input placeholder="vs Murcia (RFL)" value=${f.title} onInput=${e => setF({ ...f, title: e.target.value })}/></label>
      <label class="af"><span>Starts</span><input type="datetime-local" value=${f.starts} onInput=${e => setF({ ...f, starts: e.target.value })}/></label>
      <label class="af"><span>Answer deadline</span><input type="datetime-local" value=${f.deadline} onInput=${e => setF({ ...f, deadline: e.target.value })}/></label>
      <button class="btn mag">Send to verified players</button></form>
    <section class="panel pad"><div class="nhead"><h3>Squad readiness</h3><select value=${sel || ""} onChange=${e => setSel(e.target.value)}>${reqs.map(r => html`<option key=${r.key} value=${r.key}>${r.title} · ${fmt(r.starts_at)}</option>`)}</select></div>
      ${!sel ? html`<p class="muted">No requests yet.</p>` : rd === null ? html`<div class="ffspin"></div>` : html`
        <div class="rdy">${[["available", "Available"], ["unavailable", "Unavailable"], ["unsure", "Unsure"], ["conflict", "Primary-team conflict"], ["pending", "No answer"]].map(([k, t]) => html`<div key=${k} class=${"rdk a-" + k}><b><${Counter} n=${cnt(k)}/></b><small>${t}</small></div>`)}</div>
        <div class="rdpos">${["GK", "DEF", "MID", "ATT"].map(g => html`<span key=${g} class=${byPos(g) < need[g] ? "low" : ""} style=${{ "--c": POS[g].c }}>${g} <b>${byPos(g)}</b></span>`)}</div>
        ${short.length ? html`<p class="autherr">Short at: ${short.map(([g]) => POS[g].one).join(", ")}. Consider secondary positions in the <a href="#emergency">emergency lineup</a>.</p>` : rd.length ? html`<p class="ok">Enough available players for a full 7.</p>` : ""}
        <ul class="clog">${rd.map(p => html`<li key=${p.roster_key} class=${"a-" + p.status}><b>${p.roster_key}</b> ${({ available: "Available", unavailable: "Unavailable", unsure: "Unsure", conflict: "Primary-team conflict", pending: "No answer yet" })[p.status]}${p.note ? html` <small>— ${p.note}</small>` : ""}<time>${p.updated_at ? ago(p.updated_at) : ""}</time></li>`)}</ul>
        <div class="btns"><button class="btn sm o" onClick=${remind}>Send a reminder</button><a class="btn sm o" href="#lineup-editor">Open the Starting 7 builder</a></div>`}
      <p class="muted small">Primary-team conflicts (RFL and other leagues) are shown separately and never count against a player.</p></section></div>`;
}

/* ---------- recruitment ---------- */
function Recruitment() {
  const [apps, setApps] = useState(null), [open, setOpen] = useState(null), [ev, setEv] = useState(""), [filter, setFilter] = useState("open");
  const load = () => A.req("GET", "cfc_applications?select=id,user_id,roblox_username,positions,experience,availability,status,created_at,updated_at&order=created_at.desc").then(setApps).catch(e => { toast(e.message, true); setApps([]); });
  useEffect(() => { load(); }, []);
  useEffect(() => { setEv(""); if (open) A.rpc("cfc_app_evaluation", { app: open }).then(v => setEv(v || "")).catch(() => {}); }, [open]);
  const save = async (id, patch, msg) => { try { await A.req("PATCH", `cfc_applications?id=eq.${id}`, { ...patch, updated_at: new Date().toISOString() }, "return=minimal"); toast(msg); load(); } catch (e) { toast(e.message, true); } };
  if (apps === null) return html`<div class="ffspin"></div>`;
  const shown = apps.filter(a => filter === "all" || (filter === "open" ? ["new", "shortlisted", "trial"].includes(a.status) : a.status === filter));
  return html`<div><div class="lhead"><h3>Recruitment</h3><select value=${filter} onChange=${e => setFilter(e.target.value)}><option value="open">Open</option><option value="new">New</option><option value="shortlisted">Shortlisted</option><option value="trial">On trial</option><option value="approved">Approved</option><option value="rejected">Rejected</option><option value="all">All</option></select></div>
    <p class="muted small">Approving here is the club's own decision — it is not a league registration. Evaluations are private to recruiters.</p>
    ${!shown.length ? html`<${Empty} icon="users" title="No applications">Applications from the Join the club page appear here.<//>` : html`<ul class="litems">${shown.map(a => html`<li key=${a.id} class=${open === a.id ? "open" : ""}>
      <button class="lsum" onClick=${() => setOpen(open === a.id ? null : a.id)}><span><b>${a.roblox_username}</b> · ${a.positions.join("/")} · <span class=${"rb st-" + a.status}>${a.status}</span> · ${ago(a.created_at)}</span><i>${open === a.id ? "▲" : "▼"}</i></button>
      ${open === a.id ? html`<div class="lform"><dl class="acctdl"><dt>Experience</dt><dd>${a.experience || "—"}</dd><dt>Availability</dt><dd>${a.availability || "—"}</dd><dt>Roblox</dt><dd><a href=${"https://www.roblox.com/search/users?keyword=" + encodeURIComponent(a.roblox_username)} target="_blank" rel="noopener">Find on Roblox ↗</a></dd></dl>
        <label class="af"><span>Private evaluation / notes</span><textarea rows="4" maxlength="2000" value=${ev} onInput=${e => setEv(e.target.value)}></textarea></label>
        <div class="btns"><button class="btn sm o" onClick=${() => save(a.id, { evaluation: ev }, "Notes saved")}>Save notes</button>
          ${[["shortlisted", "Shortlist"], ["trial", "Invite to trial"], ["approved", "Approve"], ["rejected", "Reject"]].map(([s, t]) => html`<button key=${s} class=${"btn sm " + (s === "approved" ? "mag" : s === "rejected" ? "danger" : "o")} disabled=${a.status === s} onClick=${() => confirm(`${t} ${a.roblox_username}?`) && save(a.id, { status: s, evaluation: ev }, "Updated")}>${t}</button>`)}</div></div>` : ""}</li>`)}</ul>`}</div>`;
}

/* ---------- media library (Supabase Storage bucket cfc-media) ---------- */
function Media() {
  const c = TEAM.footyflow, [items, setItems] = useState(null), [folder, setFolder] = useState("news"), [q, setQ] = useState(""), [busy, setBusy] = useState(false);
  const FOLDERS = [["news", "News images"], ["avatars-roster", "Player avatars"], ["badges", "Club + league badges"], ["screenshots", "Match screenshots"], ["graphics", "Announcement graphics"], ["backgrounds", "Backgrounds"], ["logos", "Logos"], ["audio", "Approved audio"]];
  const call = async (path, opt = {}) => { const ss = await A.fresh(); const r = await fetch(`${c.url}/storage/v1/${path}`, { ...opt, headers: { apikey: c.anonKey, Authorization: "Bearer " + ss.token, ...(opt.headers || {}) } }); if (!r.ok) throw new Error((await r.json().catch(() => ({}))).message || "Storage error " + r.status); return r.json().catch(() => null); };
  const load = () => call("object/list/cfc-media", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ prefix: folder + "/", limit: 200, sortBy: { column: "created_at", order: "desc" } }) }).then(r => setItems((r || []).filter(x => x.id))).catch(e => { toast(e.message, true); setItems([]); });
  useEffect(() => { setItems(null); load(); }, [folder]);
  const url = n => `${c.url}/storage/v1/object/public/cfc-media/${folder}/${encodeURIComponent(n)}`;
  const up = async files => { setBusy(true); let n = 0; for (const f of files) { const okType = folder === "audio" ? /^audio\/(mpeg|ogg)$/.test(f.type) : /^image\/(png|jpeg|webp|gif)$/.test(f.type);
      if (!okType || f.size > 5 * 1048576) { toast(`${f.name}: ${folder === "audio" ? "MP3/OGG" : "PNG, JPG, WebP or GIF"} under 5 MB only`, true); continue; }
      const name = f.name.toLowerCase().replace(/[^a-z0-9._-]+/g, "-").slice(-80);
      try { await call(`object/cfc-media/${folder}/${name}`, { method: "POST", headers: { "Content-Type": f.type, "x-upsert": "false" }, body: f }); n++; } catch (e) { toast(f.name + ": " + e.message, true); } }
    if (n) toast(`Uploaded ${n} file${n > 1 ? "s" : ""}`); setBusy(false); load(); };
  const del = async n => { if (prompt(`Type DELETE to remove ${n}. Pages still using it will show a broken image.`) !== "DELETE") return; try { await call("object/cfc-media", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ prefixes: [folder + "/" + n] }) }); toast("Deleted"); load(); } catch (e) { toast(e.message, true); } };
  const shown = (items || []).filter(x => !q || x.name.toLowerCase().includes(q.toLowerCase()));
  return html`<div><div class="lhead"><h3>Media library</h3><select value=${folder} onChange=${e => setFolder(e.target.value)}>${FOLDERS.map(([k, t]) => html`<option key=${k} value=${k}>${t}</option>`)}</select><input class="lsearch" placeholder="Search…" value=${q} onInput=${e => setQ(e.target.value)}/>
      <label class="btn sm mag">${busy ? "Uploading…" : "Upload"}<input type="file" multiple hidden accept=${folder === "audio" ? "audio/mpeg,audio/ogg" : "image/png,image/jpeg,image/webp,image/gif"} onChange=${e => up([...e.target.files])}/></label></div>
    <p class="muted small">Images up to 5 MB (PNG, JPG, WebP, GIF); audio only if you own it or have permission. Copy a file's link into any editor field.</p>
    ${items === null ? html`<div class="ffspin"></div>` : !shown.length ? html`<${Empty} icon="cal" title="Empty folder">Upload files to use them across the site.<//>` : html`<div class="mgrid">${shown.map(x => html`<figure key=${x.name}>${folder === "audio" ? html`<audio controls preload="none" src=${url(x.name)}></audio>` : html`<img src=${url(x.name)} alt="" loading="lazy"/>`}
      <figcaption><b>${x.name}</b><small>${Math.round(((x.metadata || {}).size || 0) / 1024)} KB · ${ago(x.created_at)}</small><div class="btns"><button class="btn sm o" onClick=${() => { navigator.clipboard.writeText(url(x.name)).then(() => toast("Link copied")); }}>Copy link</button><button class="btn sm danger" onClick=${() => del(x.name)}>Delete</button></div></figcaption></figure>`)}</div>`}</div>`;
}

/* ---------- appearance ---------- */
const APPEAR_DEF = { siteTitle: "", tagline: "", season: "", logo: "", favicon: "", discord: "", footerText: "", accent: "", defaultTheme: "", defaultFx: "", lighting: true, hideHome: [], featured: [], hideNav: [], navLabels: {}, background: "" };
function Appearance() {
  const sec = useSection("appearance"), [a, setA] = useState(null);
  useEffect(() => { if (sec.row !== undefined && a === null) setA({ ...APPEAR_DEF, ...(sec.row && sec.row.data && !Array.isArray(sec.row.data) ? sec.row.data : {}) }); }, [sec.row]);
  useEffect(() => { if (a) C.previewAppearance && C.previewAppearance(a); return () => C.previewAppearance && C.previewAppearance(null); }, [a]);
  if (!a) return html`<div class="ffspin"></div>`;
  const s = (k, v) => setA({ ...a, [k]: v }), url = v => !v || /^(assets\/[\w./-]+|https:\/\/[^\s"'<>]+)$/.test(v);
  const valid = x => x.background && !["night", "pano", "pitch", "dressing"].includes(x.background) && !url(x.background) ? "Background must be one of the choices, assets/… or https://…" : Object.values(x.navLabels || {}).some(v => String(v).length > 24) ? "Menu labels: 24 characters max" : !url(x.logo) || !url(x.favicon) ? "Logo and favicon must be assets/… or https://…" : x.discord && !/^https:\/\/(discord\.gg|discord\.com\/invite)\/[A-Za-z0-9-]+$/.test(x.discord) ? "Discord invite must be a discord.gg link" : x.accent && !/^#[0-9a-f]{6}$/i.test(x.accent) ? "Accent must be a colour like #d6b25e" : null;
  const HOME = [["facts", "Club facts strip"], ["potd", "Player of the day"], ["glance", "Squad at a glance"], ["positions", "By position"], ["marquee", "Player strip"], ["news", "Latest news"]];
  return html`<div class="cgrid"><section class="panel pad"><h3>Identity</h3>
      ${[["siteTitle", "Browser tab title"], ["tagline", "Tagline (under the club name)"], ["season", "Season label (e.g. Chelsea S1)"], ["logo", "Club logo (assets/… or https://…)"], ["favicon", "Favicon (assets/… or https://…)"], ["discord", "Discord invite link"], ["footerText", "Footer text"]].map(([k, t]) => html`<label key=${k} class="af"><span>${t}</span><input value=${a[k]} onInput=${e => s(k, e.target.value)}/></label>`)}</section>
    <section class="panel pad"><h3>Look</h3>
      <label class="af"><span>Default theme for new visitors</span><select value=${a.defaultTheme} onChange=${e => s("defaultTheme", e.target.value)}><option value="">Chelsea (built-in default)</option>${C.devicePrefs.themes().map(([k, t]) => html`<option key=${k} value=${k}>${t}</option>`)}</select></label>
      <label class="af"><span>Accent colour</span><div class="avrow"><input type="color" value=${a.accent || "#e3bf5f"} onInput=${e => s("accent", e.target.value)}/><input value=${a.accent} placeholder="#e3bf5f" onInput=${e => s("accent", e.target.value)}/></div></label>
      <label class="af"><span>Default animations for new visitors</span><select value=${a.defaultFx} onChange=${e => s("defaultFx", e.target.value)}><option value="">Full effects (default)</option><option value="reduced">Reduced motion</option><option value="off">Off</option></select></label>
      <label class="tog"><input type="checkbox" checked=${a.lighting !== false} onChange=${e => s("lighting", e.target.checked)}/><span></span>Stadium lighting effects</label>
      <p class="muted small">Visitors who've picked their own theme or effects keep their choice.</p></section>
    <section class="panel pad"><h3>Homepage</h3><div class="togs">${HOME.map(([k, t]) => html`<label key=${k} class="tog"><input type="checkbox" checked=${!a.hideHome.includes(k)} onChange=${e => s("hideHome", e.target.checked ? a.hideHome.filter(x => x !== k) : [...a.hideHome, k])}/><span></span>${t}</label>`)}</div>
      <label class="af"><span>Featured players (Player of the day picks only from these; empty = whole squad)</span><div class="chips">${PLAYERS.map(p => html`<label key=${p.name} class="chk"><input type="checkbox" checked=${a.featured.includes(p.name)} onChange=${e => s("featured", e.target.checked ? [...a.featured, p.name] : a.featured.filter(x => x !== p.name))}/>${p.name}</label>`)}</div></label>
      <p class="muted small">Featured news: tick "Pin to homepage" on an article in News. Social links: Content → Social links.</p></section>
    <section class="panel pad"><h3>Background</h3><p class="muted small">Shown softly behind every page. Blender renders, or your own image (assets/… or https://…).</p>
      <div class="chips">${[["", "Default lighting"], ["night", "Night stadium"], ["pano", "Stadium panorama"], ["pitch", "Pitch"], ["dressing", "Dressing room"]].map(([k, t]) => html`<label key=${k} class="chk"><input type="radio" name="sitebg" checked=${(a.background || "") === k} onChange=${() => s("background", k)}/>${t}</label>`)}</div>
      <label class="af"><span>Custom image</span><input value=${["", "night", "pano", "pitch", "dressing"].includes(a.background || "") ? "" : a.background} placeholder="https://… or assets/…" onInput=${e => s("background", e.target.value.trim())}/></label></section>
    <section class="panel pad"><h3>Navigation</h3><p class="muted small">Hide or rename menu items. Hidden pages still work from links; Home can't be hidden.</p>
      <div class="navedit">${C.NAV_ITEMS().map(([k, t, lvl]) => html`<div key=${k} class=${"navrow" + (lvl ? " sub" : "")}><label class="chk"><input type="checkbox" disabled=${k === "home"} checked=${!a.hideNav.includes(k)} onChange=${e => s("hideNav", e.target.checked ? a.hideNav.filter(x => x !== k) : [...a.hideNav, k])}/>${t}</label>
        <input maxlength="24" placeholder=${t} value=${a.navLabels[k] || ""} onInput=${e => s("navLabels", { ...a.navLabels, [k]: e.target.value })}/></div>`)}</div></section>
    <div style=${{ gridColumn: "1/-1" }}><p class="ok small">Live preview: this page already shows your changes. Publish to apply them for everyone.</p>
      <${PublishBar} sec=${sec} value=${a} k="appearance" valid=${valid} onDiscard=${() => setA({ ...APPEAR_DEF, ...(sec.row && sec.row.data || {}) })}/>
      <button class="btn sm o" onClick=${() => confirm("Reset every appearance setting to the built-in Chelsea design? (Publish to apply.)") && setA({ ...APPEAR_DEF })}>Reset to default Chelsea design</button></div></div>`;
}

/* ---------- audio (Chelsea Radio) ---------- */
function Audio() {
  const sec = useSection("radio"), base = window.SOUNDTRACK_BASE || window.SOUNDTRACK || { playlists: [] }, [r, setR] = useState(null);
  useEffect(() => { if (sec.row !== undefined && r === null) setR(JSON.parse(JSON.stringify(sec.row && sec.row.data && sec.row.data.playlists ? sec.row.data : { playlists: base.playlists || [], disabledSfx: [] }))); }, [sec.row]);
  if (!r) return html`<div class="ffspin"></div>`;
  const pls = r.playlists || [], setPl = (i, v) => setR({ ...r, playlists: pls.map((p, j) => j === i ? v : p) });
  const ytId = v => { const m = /(?:youtube\.com\/watch\?v=|youtu\.be\/|^)([\w-]{11})(?:[&?#]|$)/.exec(String(v || "").trim()); return m ? m[1] : null; };
  const setT = (i, j, patch) => setPl(i, { ...pls[i], tracks: pls[i].tracks.map((x, k) => k === j ? { ...x, ...patch } : x) });
  const valid = x => { for (const p of x.playlists || []) { if (!/^[a-z0-9-]{2,24}$/.test(p.id || "")) return `Playlist "${p.name}": id must be 2–24 lowercase letters, numbers or dashes`;
    for (const t of p.tracks || []) { if (!t.title) return `A track in "${p.name}" has no title`; if (!/^[\w-]{11}$/.test(t.youtube || "")) return `"${t.title}": needs a YouTube link (authorised embeds only)`; } } return null; };
  const SFX = ["ui", "cine", "amb", "match"];
  return html`<div class="cgrid"><section class="panel pad" style=${{ gridColumn: "1/-1" }}><h3>Chelsea Radio playlists</h3><p class="muted small">Only official YouTube uploads or music you have permission to use. The radio plays through YouTube's own player (ads and all) — nothing is downloaded or extracted.</p>
      ${pls.map((p, i) => html`<details key=${i} class="fxd" open=${i === 0}><summary>${p.name || "Playlist"} · ${(p.tracks || []).length} tracks</summary>
        <div class="fg2"><label class="af"><span>Playlist name</span><input value=${p.name || ""} onInput=${e => setPl(i, { ...p, name: e.target.value })}/></label><label class="af"><span>Id</span><input value=${p.id || ""} onInput=${e => setPl(i, { ...p, id: e.target.value.toLowerCase() })}/></label></div>
        <ol class="redit">${(p.tracks || []).map((t, j) => html`<li key=${j} class=${t.disabled ? "off" : ""}><div class="fg2"><input placeholder="Title" value=${t.title || ""} onInput=${e => setT(i, j, { title: e.target.value })}/><input placeholder="Artist" value=${t.artist || ""} onInput=${e => setT(i, j, { artist: e.target.value })}/></div>
          <div class="fg2"><input placeholder="YouTube link" value=${t.youtube ? "https://www.youtube.com/watch?v=" + t.youtube : ""} onChange=${e => { const id = ytId(e.target.value); id ? setT(i, j, { youtube: id }) : toast("That isn't a YouTube link", true); }}/><input placeholder="Credit (e.g. Official upload · Artist)" value=${t.credit || ""} onInput=${e => setT(i, j, { credit: e.target.value })}/></div>
          ${t.youtube ? html`<img class="trthumb" src=${"https://i.ytimg.com/vi/" + t.youtube + "/mqdefault.jpg"} alt="" loading="lazy"/>` : ""}
          <div class="btns"><label class="tog"><input type="checkbox" checked=${!t.disabled} onChange=${e => setT(i, j, { disabled: !e.target.checked })}/><span></span>Enabled</label>
            <button class="btn sm o" disabled=${j === 0} onClick=${() => { const n = [...p.tracks]; [n[j - 1], n[j]] = [n[j], n[j - 1]]; setPl(i, { ...p, tracks: n }); }}>↑</button>
            <button class="btn sm danger" onClick=${() => confirm("Remove this track?") && setPl(i, { ...p, tracks: p.tracks.filter((_, k) => k !== j) })}>Remove</button></div></li>`)}</ol>
        <button class="btn sm o" onClick=${() => setPl(i, { ...p, tracks: [...(p.tracks || []), { title: "", artist: "", youtube: "", credit: "" }] })}>+ Add track</button></details>`)}
      <button class="btn sm o" onClick=${() => setR({ ...r, playlists: [...pls, { id: "playlist-" + (pls.length + 1), name: "New playlist", tracks: [] }] })}>+ New playlist</button></section>
    <section class="panel pad"><h3>Sound effect groups</h3><div class="togs">${SFX.map(k => html`<label key=${k} class="tog"><input type="checkbox" checked=${!(r.disabledSfx || []).includes(k)} onChange=${e => setR({ ...r, disabledSfx: e.target.checked ? (r.disabledSfx || []).filter(x => x !== k) : [...(r.disabledSfx || []), k] })}/><span></span>${({ ui: "Interface sounds", cine: "Cinematic effects", amb: "Stadium ambience", match: "Match sounds" })[k]}</label>`)}</div>
      <p class="muted small">Turning a group off here silences it for everyone. Visitors can still mute anything themselves.</p></section>
    <div style=${{ gridColumn: "1/-1" }}><${PublishBar} sec=${sec} value=${r} k="radio" valid=${valid}/></div></div>`;
}

/* ---------- links to existing tools ---------- */
const Link = ({ title, text, href, btn }) => html`<section class="panel pad clink"><h3>${title}</h3><p class="muted">${text}</p><a class="btn mag" href=${href}>${btn}</a></section>`;
const Lineup = () => html`<div class="cgrid"><${Link} title="Starting 7 builder" text="Drag players onto the pitch, pick substitutes and captains, choose from every formation, preview the reveal and publish the official lineup for all visitors. Availability answers show in the Availability section." href="#lineup-editor" btn="Open the builder"/>
  <${Link} title="Emergency lineup" text="Recommended lineups from available players, primary and secondary positions — always editable, never published automatically." href="#emergency" btn="Open emergency builder"/>
  <${Link} title="Lineup graphic" text="Download the official Starting 7 announcement image." href="#lineup" btn="Open the Starting 7"/></div>`;
const Live = () => html`<div class="cgrid"><${Link} title="Live match controls" text="Start the match, timer, score, goals, assists, cards, substitutions, half-time, full-time and Player of the Match. Updates reach the Live Match Centre and overlays." href="#match-admin" btn="Open match controls"/>
  <${Link} title="Commentator panel + OBS overlays" text="Overlay URLs for OBS browser sources and the commentator control panel." href="#broadcast-studio" btn="Open broadcast studio"/></div>`;
const Broadcasts = () => html`<div class="cgrid"><${Link} title="Broadcast manager" text="External Discord broadcast servers, voice channel links, invites, YouTube streams, live/ended status and order — published for every visitor. Discord screen sharing is never embedded." href="#match-admin" btn="Manage broadcasts"/>
  <${Link} title="What visitors see" text="The public Watch Live page." href="#watch" btn="Open Watch Live"/></div>`;
const Footy = () => html`<div class="cgrid ffbrand"><${Link} title="FootyFlow Studio" text="Detected announcements, approve / reject / correct, sync history, undo, monitored leagues and channels, auto-publish, pause / resume, uptime and error logs. Bot tokens and service keys never reach the website." href="#ff-studio" btn="Open FootyFlow Studio"/></div>`;

/* ---------- Chelsea Labs (bot settings, status, matches, evaluations, logs) ---------- */
const SNOW = /^\d{15,21}$/, LMODS = [["matchflow", "MatchFlow", ["announcements", "requests", "training"]], ["squadready", "SquadReady", ["availability", "lineup", "checkin", "alerts"]], ["commsiq", "CommsIQ", ["instructions", "recognition", "alerts"]], ["pitchcast", "PitchCast", ["live"]]];
function Labs() {
  const [vs, setVs] = useState(null), [st, setSt] = useState(undefined), [set, setSet] = useState(null), [ms, setMs] = useState([]), [ev, setEv] = useState(null), [errs, setErrs] = useState([]), [aud, setAud] = useState([]), [bc, setBc] = useState([]), [av, setAv] = useState([]), [busy, setBusy] = useState(false);
  const load = () => { A.req("GET", "labs_status?select=*&key=eq.bot").then(r => setSt((r || [])[0] || null)).catch(() => setSt(null));
    A.req("GET", "labs_settings?select=*&key=eq.main").then(r => setSet(JSON.parse(JSON.stringify(((r || [])[0] || {}).data || {})))).catch(() => setSet({}));
    A.req("GET", "labs_matches?select=*&status=neq.draft&order=kickoff.desc&limit=20").then(r => setMs(r || [])).catch(() => setMs([]));
    if (A.has("view_evaluations")) { A.req("GET", "labs_evals?select=*&status=eq.final&order=created_at.desc&limit=30").then(setEv).catch(() => setEv([]));
      A.req("GET", "labs_vc_sessions?select=id,ended_at,results,transcripts_deleted_at&order=ended_at.desc&limit=20").then(setVs).catch(() => setVs([])); }
    A.req("GET", "labs_errors?select=*&order=at.desc&limit=30").then(r => setErrs(r || [])).catch(() => {});
    A.req("GET", "labs_audit?select=*&order=at.desc&limit=30").then(r => setAud(r || [])).catch(() => {});
    A.req("GET", "labs_broadcasts?select=*").then(r => setBc(r || [])).catch(() => {});
    A.req("GET", "labs_avail?select=match_id,roster_key,status").then(r => setAv(r || [])).catch(() => {}); };
  useEffect(() => { load(); }, []);
  if (set === null) return html`<div class="ffspin"></div>`;
  const online = st && st.last_seen && Date.now() - new Date(st.last_seen) < 3 * 60e3, mod = k => ((set.modules ||= {})[k] ||= {});
  const upd = fn => { const n = JSON.parse(JSON.stringify(set)); fn(n); setSet(n); };
  const valid = d => { for (const [k] of LMODS) { const m = (d.modules || {})[k] || {}; for (const [c, v] of Object.entries(m.channels || {})) if (v && !SNOW.test(v)) return `${k}: ${c} must be a channel ID (numbers only)`; if ((m.roles || []).some(r => !SNOW.test(r))) return `${k}: roles must be role IDs`; }
    for (const [k, v] of Object.entries(d.roles || {})) if (!Array.isArray(v) || v.some(r => !SNOW.test(r))) return `roles.${k} must be role IDs`;
    if (d.reminders && (!Array.isArray(d.reminders) || d.reminders.some(n => !Number.isInteger(n) || n < 1 || n > 10080))) return "reminders must be minutes (1–10080)";
    for (const [k, v] of Object.entries(d.branding || {})) { if (k === "templates") { if (Object.values(v || {}).some(t => typeof t !== "string" || t.length > 1500)) return "templates must be text up to 1500 characters"; continue; }
      if (!LMODS.some(([m]) => m === k)) return `branding: unknown app ${k}`; if (v.color && !/^#[0-9a-f]{6}$/i.test(v.color)) return `${k}: colour must look like #034694`;
      for (const u of ["logo", "banner"]) if (v[u] && !/^https:\/\/[^\s"'<>]+$/.test(v[u])) return `${k}: ${u} must be an https image link`; }
    const vo = d.voice || {}; if (vo.transcriptDays != null && !(Number.isInteger(vo.transcriptDays) && vo.transcriptDays >= 0 && vo.transcriptDays <= 365)) return "voice: keep quotes 0–365 days";
    const nw = d.network || {}; if (nw.directoryUrl && !/^https:\/\/[^\s"'<>]+$/.test(nw.directoryUrl)) return "network: directory link must be https";
    if (nw.server && !/^https:\/\/(discord\.gg|discord(app)?\.com\/invite)\/[A-Za-z0-9-]{2,32}$/.test(nw.server)) return "network: invite must be https://discord.gg/…";
    if (nw.optIn && !nw.server) return "network: add your public invite before opting in"; return null; };
  const save = async (d = set) => { const e = valid(d); if (e) return toast(e, true); setBusy(true);
    try { await A.req("POST", "labs_settings", { key: "main", data: d, updated_by: A.me().display_name, updated_at: new Date().toISOString() }, "resolution=merge-duplicates,return=minimal"); A.req("POST", "cfc_audit", { username: A.me().display_name, action: "labs settings", details: {} }, "return=minimal").catch(() => {}); toast("Saved — the bot picks it up within a minute"); }
    catch (x) { toast(x.message, true); } finally { setBusy(false); } };
  const fixScore = async (m, f, a) => { if (![f, a].every(n => Number.isInteger(n) && n >= 0 && n <= 99)) return toast("Scores must be 0–99", true); try { await A.req("PATCH", `labs_matches?id=eq.${encodeURIComponent(m.id)}`, { score_for: f, score_against: a, updated_at: new Date().toISOString() }, "return=minimal"); toast("Score corrected"); load(); } catch (x) { toast(x.message, true); } };
  const ids = v => String(v || "").split(/[\s,]+/).filter(Boolean);
  const imp = file => file.text().then(t => { if (t.length > 200000) throw new Error("File too large for a settings file"); let d = JSON.parse(t); if (!d || typeof d !== "object" || Array.isArray(d)) throw new Error("Not a settings file");
    if (d._chelseaLabs) d = d.settings; if (!d || typeof d !== "object") throw new Error("Not a Chelsea Labs settings file");
    const KEYS = ["modules", "roles", "reminders", "durationMin", "evaluation", "games", "formats", "voice", "network", "branding"], extra = Object.keys(d).filter(k => !KEYS.includes(k)); if (extra.length) throw new Error("Unknown settings: " + extra.join(", "));
    if (/token|secret|service_role|password/i.test(JSON.stringify(d))) throw new Error("This file looks like it contains a secret — bot tokens and keys never go in settings.");
    const e = valid(d); if (e) throw new Error(e); const changed = KEYS.filter(k => JSON.stringify(d[k]) !== JSON.stringify(set[k]));
    if (confirm(`Replace the Chelsea Labs settings with this file?\n\nChanges: ${changed.join(", ") || "nothing"}`)) { setSet(d); save(d); } }).catch(e => toast(e.message, true));
  const exportSet = () => download("chelsea-labs-settings.json", JSON.stringify({ _chelseaLabs: "settings", exported: new Date().toISOString(), by: A.me().display_name, settings: set }, null, 2));
  const br = k => ((set.branding ||= {})[k] ||= {}), tpl = () => ((set.branding ||= {}).templates ||= {}), voice = set.voice || {}, net = set.network || {};
  const vScore = r => r.corrected ?? r.score;
  const done = ms.filter(m => m.kind !== "training").slice(0, 12).reverse(), lab = done.map(m => new Date(m.kickoff).toISOString().slice(5, 10));
  const avCount = (m, k) => av.filter(x => x.match_id === m.id && x.status === k).length;
  const played = done.filter(m => m.score_for != null), vsess = (vs || []).slice(0, 12).reverse();
  const avg = e => { const v = Object.values(e.scores || {}).filter(Number.isInteger); return v.length ? (v.reduce((a, b) => a + b, 0) / v.length).toFixed(1) : "—"; };
  return html`<div class="cgrid">
    <section class="panel pad"><h3>Bot status</h3><ul class="cstat"><li><${Dot} on=${st === undefined ? null : !!online} label=${st === undefined ? "Checking…" : online ? "Online" : st ? "Offline" : "Never connected"}/><small>${st ? `last heartbeat ${ago(st.last_seen)} · v${st.version} · ${st.store} store · ${st.guilds} server(s)` : "Start the Chelsea Labs bot with Supabase keys to see it here"}</small></li>
      ${LMODS.map(([k, n]) => html`<li key=${k}><${Dot} on=${st && st.modules ? !!st.modules[k] : null} label=${n}/><small>${st && st.modules ? (st.modules[k] ? "enabled" : "switched off") : "—"}</small></li>`)}</ul>
      <p class="muted small">Status is the bot's real heartbeat (every 60 s). Nothing here is simulated.</p></section>
    <section class="panel pad"><h3>Apps, channels + roles</h3>${LMODS.map(([k, n, chs]) => html`<details key=${k} class="fxd"><summary><label class="tog" onClick=${e => e.stopPropagation()}><input type="checkbox" checked=${mod(k).enabled !== false} onChange=${e => upd(d => { ((d.modules ||= {})[k] ||= {}).enabled = e.target.checked; })}/><span></span>${n}</label></summary>
        <div class="fg2c">${chs.map(c => html`<label key=${c} class="af"><span>${c} channel ID</span><input inputmode="numeric" value=${(mod(k).channels || {})[c] || ""} onInput=${e => upd(d => { (((d.modules ||= {})[k] ||= {}).channels ||= {})[c] = e.target.value.trim(); })}/></label>`)}
          <label class="af"><span>Extra management role IDs</span><input value=${(mod(k).roles || []).join(", ")} onInput=${e => upd(d => { ((d.modules ||= {})[k] ||= {}).roles = ids(e.target.value); })}/></label></div></details>`)}
      <div class="fg2c">${["management", "operators", "players"].map(r => html`<label key=${r} class="af"><span>${r} role IDs</span><input value=${((set.roles || {})[r] || []).join(", ")} onInput=${e => upd(d => { (d.roles ||= {})[r] = ids(e.target.value); })}/></label>`)}</div>
      <h4>Reminders before kick-off</h4><div class="chips">${[1440, 180, 60, 30, 15, 5].map(n => { const on = (set.reminders || [1440, 180, 60, 30, 15, 5]).includes(n); return html`<label key=${n} class="chk"><input type="checkbox" checked=${on} onChange=${e => upd(d => { const r = new Set(d.reminders || [1440, 180, 60, 30, 15, 5]); e.target.checked ? r.add(n) : r.delete(n); d.reminders = [...r].sort((a, b) => b - a); })}/>${n >= 60 ? n / 60 + " h" : n + " min"}</label>`; })}</div>
      <div class="btns" style=${{ marginTop: "12px" }}><button class="btn mag" disabled=${busy} onClick=${() => save()}>Save settings</button><button class="btn sm o" onClick=${exportSet}>Export</button><label class="btn sm o">Import<input type="file" hidden accept="application/json" onChange=${e => e.target.files[0] && imp(e.target.files[0])}/></label></div>
      <p class="muted small">Bot tokens and database keys never go here — they stay in the bot's .env file.</p></section>
    <section class="panel pad" style=${{ gridColumn: "1/-1" }}><h3>Analytics</h3><div class="lcharts">
      <${Chart} title="Availability answers (last matches)" labels=${lab} series=${[["Available", "available", "#22c98a"], ["Maybe", "maybe", "#f2c14e"], ["Conflict", "conflict", "#5b8fff"], ["Unavailable", "unavailable", "#ff4d61"]].map(([n, k, c]) => ({ name: n, color: c, data: done.map(m => avCount(m, k)) }))}/>
      <${Chart} kind="line" title="Goals for / against" labels=${played.map(m => new Date(m.kickoff).toISOString().slice(5, 10))} series=${[{ name: "Chelsea", color: "#5b8fff", data: played.map(m => m.score_for) }, { name: "Opponent", color: "#ff4d61", data: played.map(m => m.score_against) }]}/>
      ${vs !== null ? html`<${Chart} kind="line" max=${10} title="Voice comms — team average per session (/10, opted-in players)" labels=${vsess.map(x => new Date(x.ended_at).toISOString().slice(5, 10))} series=${[{ name: "Average", color: "#c58bff", data: vsess.map(x => { const v = (x.results || []).map(vScore).filter(n => n != null); return v.length ? Math.round(v.reduce((a, b) => a + b, 0) / v.length * 10) / 10 : null; }) }]}/>` : ""}
      ${ev !== null ? html`<${Chart} kind="line" max=${5} title="Management evaluations — average per evaluation (/5)" labels=${[...ev].reverse().slice(-12).map(e => e.roster_key.slice(0, 6))} series=${[{ name: "Average", color: "#d6b25e", data: [...ev].reverse().slice(-12).map(e => { const v = avg(e); return v === "—" ? null : +v; }) }]}/>` : ""}</div>
      <p class="muted small">Built only from recorded data. Missing answers and unrated categories are left out — never counted as poor.</p></section>
    <section class="panel pad"><h3>Dashboard branding</h3><p class="muted small">Colours, logo and banner on each app's Discord dashboard (product names stay fixed). Images must be https links.</p>
      ${LMODS.map(([k, n]) => html`<details key=${k} class="fxd"><summary>${n}${br(k).color ? html` <i class="swatch" style=${{ background: br(k).color }}></i>` : ""}</summary><div class="fg2c">
        <label class="af"><span>Colour</span><input type="color" value=${br(k).color || "#034694"} onInput=${e => upd(d => { ((d.branding ||= {})[k] ||= {}).color = e.target.value; })}/></label>
        <label class="af"><span>Logo (https)</span><input value=${br(k).logo || ""} placeholder="https://…" onInput=${e => upd(d => { ((d.branding ||= {})[k] ||= {}).logo = e.target.value.trim(); })}/></label>
        <label class="af"><span>Banner (https)</span><input value=${br(k).banner || ""} placeholder="https://…" onInput=${e => upd(d => { ((d.branding ||= {})[k] ||= {}).banner = e.target.value.trim(); })}/></label>
        <button class="btn sm o" onClick=${() => upd(d => { delete (d.branding || {})[k]; })}>Reset to default</button></div></details>`)}
      <h4>Announcement templates</h4><p class="muted small">Placeholders: {team} {opponent} {kickoff} {format} {game} {region}. Leave empty for the default text. @everyone is never pinged from a template.</p>
      ${[["friendly", "Friendly"], ["league", "League fixture"]].map(([k, n]) => html`<label key=${k} class="af"><span>${n}</span><textarea rows="2" maxlength="1500" value=${tpl()[k] || ""} onInput=${e => upd(d => { ((d.branding ||= {}).templates ||= {})[k] = e.target.value; if (!e.target.value) delete d.branding.templates[k]; })}/></label>`)}
      <div class="btns"><button class="btn mag" disabled=${busy} onClick=${() => save()}>Save branding</button></div></section>
    <section class="panel pad"><h3>Matchmaking network + voice privacy</h3>
      <label class="tog"><input type="checkbox" checked=${!!net.optIn} onChange=${e => upd(d => { (d.network ||= {}).optIn = e.target.checked; })}/><span></span>List Chelsea as open to friendlies (opt-in)</label>
      <div class="fg2c"><label class="af"><span>Public Discord invite</span><input value=${net.server || ""} placeholder="https://discord.gg/…" onInput=${e => upd(d => { (d.network ||= {}).server = e.target.value.trim(); })}/></label>
        <label class="af"><span>Region</span><input value=${net.region || ""} maxlength="20" onInput=${e => upd(d => { (d.network ||= {}).region = e.target.value; })}/></label>
        <label class="af"><span>Contact (Discord name)</span><input value=${net.contact || ""} maxlength="40" onInput=${e => upd(d => { (d.network ||= {}).contact = e.target.value; })}/></label>
        <label class="af"><span>Directory link (https JSON)</span><input value=${net.directoryUrl || ""} placeholder=${location.origin + location.pathname.replace(/[^/]*$/, "") + "labs/network.json"} onInput=${e => upd(d => { (d.network ||= {}).directoryUrl = e.target.value.trim(); })}/></label></div>
      <h4>CommsIQ voice privacy</h4>
      <div class="fg2c"><label class="af"><span>Delete quoted lines after (days)</span><input type="number" min="0" max="365" value=${voice.transcriptDays ?? 30} onInput=${e => upd(d => { (d.voice ||= {}).transcriptDays = Math.max(0, Math.min(365, parseInt(e.target.value || "0", 10))); })}/></label>
        <label class="tog" style=${{ alignSelf: "end" }}><input type="checkbox" checked=${!!voice.publicResults} onChange=${e => upd(d => { (d.voice ||= {}).publicResults = e.target.checked; })}/><span></span>Also post scores publicly (no quotes)</label></div>
      <p class="muted small">Voice is opt-in: only players who press “I agree to be recorded” are listened to. Scores are suggestions for management, reviewed in /commsiq — never applied automatically.</p>
      <div class="btns"><button class="btn mag" disabled=${busy} onClick=${() => save()}>Save</button></div></section>
    ${vs !== null ? html`<section class="panel pad"><h3>Voice sessions (private)</h3>${!vs.length ? html`<p class="muted">No /vc sessions yet.</p>` : html`<ul class="clog">${vs.slice(0, 10).map(x => { const r = (x.results || []).filter(y => vScore(y) != null), need = r.filter(y => y.corrected == null).length;
      return html`<li key=${x.id}><b>${fmt(x.ended_at)}</b> ${r.length} scored · ${need ? need + " to review" : "all reviewed"}<small>${r.slice(0, 5).map(y => `${y.name || "player"} ${vScore(y)}${y.corrected != null ? "✓" : ""}`).join(" · ")}${x.transcripts_deleted_at ? " · quotes deleted" : ""}</small></li>`; })}</ul>`}
      <p class="muted small">Correct suggested scores in Discord: /commsiq → Review Voice Ratings. Only roles with “Private CommsIQ evaluations” see this.</p></section>` : ""}
    <section class="panel pad" style=${{ gridColumn: "1/-1" }}><h3>Matches</h3>${!ms.length ? html`<p class="muted">No matches yet — create them with /matchflow.</p>` : html`<div class="ctable"><table class="tbl"><thead><tr><th>Match</th><th>Kick-off</th><th>Status</th><th>Availability</th><th>Score</th><th>Broadcast</th></tr></thead><tbody>
      ${ms.map(m => { const a = av.filter(x => x.match_id === m.id), b = bc.find(x => x.match_id === m.id); return html`<tr key=${m.id}><td>${m.kind === "league" ? "🏆" : m.kind === "training" ? "⚽" : "🤝"} ${m.kind === "training" ? m.opponent : "vs " + m.opponent}</td><td>${fmt(m.kickoff)}</td><td>${m.status}</td>
        <td>✅ ${a.filter(x => x.status === "available").length} · ❌ ${a.filter(x => x.status === "unavailable").length} · 🏆 ${a.filter(x => x.status === "conflict").length}</td>
        <td>${m.kind === "training" ? "—" : html`<button class="linkish" onClick=${() => { const v = prompt("Confirmed score (Chelsea-Opponent), e.g. 3-1", m.score_for != null ? m.score_for + "-" + m.score_against : ""); const x = /^(\d{1,2})-(\d{1,2})$/.exec(v || ""); if (x) fixScore(m, +x[1], +x[2]); else if (v) toast("Use the form 3-1", true); }}>${m.score_for != null ? m.score_for + "–" + m.score_against : "set"}</button>`}</td>
        <td>${b ? html`${b.status} ${b.enabled === false ? "(hidden)" : ""}` : "—"}</td></tr>`; })}</tbody></table></div>`}
      <p class="muted small">Scheduling, lineups and live scoring happen in Discord (/matchflow, /squadready, /pitchcast). This table lets you correct a confirmed score.</p></section>
    ${ev !== null ? html`<section class="panel pad"><h3>Private evaluations</h3>${!ev.length ? html`<p class="muted">None yet.</p>` : html`<ul class="clog">${ev.map(e => html`<li key=${e.id}><b>${e.roster_key}</b> ${avg(e)}/5 <small>${e.context}${e.feedback ? " · " + e.feedback.slice(0, 80) : ""}</small><time>${ago(e.created_at)}</time></li>`)}</ul>`}<p class="muted small">Visible only to roles with “Private CommsIQ evaluations”.</p></section>` : ""}
    <section class="panel pad"><h3>Error log</h3>${!errs.length ? html`<p class="muted">No errors recorded.</p>` : html`<ul class="clog">${errs.map(e => html`<li key=${e.id} class="bad"><b>${e.module}</b> ${e.message}<small>${e.context || ""}</small><time>${ago(e.at)}</time></li>`)}</ul>`}
      <h4>Recent bot activity</h4><ul class="clog">${aud.slice(0, 12).map(a => html`<li key=${a.id}><b>${a.module}</b> ${a.action}<time>${ago(a.at)}</time></li>`)}</ul></section></div>`;
}

const S2 = { Labs, Roster, Stats, Fixtures: () => html`<${ListEditor} k="fixtures" title="Fixtures" fields=${FIX} blank=${() => ({ kickoff: "", opponent: "", comp: "", home: true, status: "confirmed", format: "7v7" })}
    summary=${f => `${f.kickoff ? new Date(f.kickoff).toLocaleString([], { dateStyle: "medium", timeStyle: "short" }) : "No date"} · vs ${C.clubName(f.opponent) || "?"}${f.comp ? " · " + f.comp : ""}${f.status && f.status !== "confirmed" ? " · " + f.status.toUpperCase() : ""}`}
    sort=${(a, b) => String(a.kickoff).localeCompare(String(b.kickoff))} valid=${f => !f.kickoff ? "kick-off time missing" : !f.opponent ? "opponent missing" : f.stream && !/^https:\/\//.test(f.stream) ? "broadcast link must be https://" : null}
    hint="Confirmed fixtures only. League fixtures detected by FootyFlow are added automatically; times show in each visitor's own timezone."/>`,
  Results: ResultsInner, News: () => html`<${ListEditor} k="news" title="News and announcements" fields=${NEWS_F} blank=${() => ({ date: new Date().toISOString().slice(0, 10), category: "Announcement", title: "", body: "" })}
    summary=${n => `${n.pinned ? "📌 " : ""}${n.archived ? "[archived] " : ""}${n.date || ""} · ${n.title || "Untitled"} · ${n.category || ""}`} sort=${(a, b) => String(b.date).localeCompare(String(a.date))}
    valid=${n => !n.title ? "headline missing" : n.image && !/^(assets\/[\w./-]+|https:\/\/\S+)$/.test(n.image) ? "image must be assets/… or https://…" : null} hint="Save draft → preview on the site after publishing → schedule or publish now. Creative Studio (#studio) makes announcement graphics."/>`,
  Training: () => html`<${ListEditor} k="training" title="Training sessions" fields=${TRAIN_F} blank=${() => ({ start: "", minutes: 60, title: "Team training", where: "" })} summary=${t => `${t.start ? new Date(t.start).toLocaleString([], { dateStyle: "medium", timeStyle: "short" }) : "No date"} · ${t.title}`}
    sort=${(a, b) => String(a.start).localeCompare(String(b.start))} valid=${t => !t.start ? "start time missing" : null} hint="Shown on the calendar and players' schedules. Ask for attendance in Availability."/>`,
  Videos: () => html`<${ListEditor} k="media" title="Chelsea TV videos" fields=${MEDIA_F} blank=${() => ({ id: "v" + Date.now().toString(36), title: "", url: "", category: "highlights" })} summary=${v => `${v.featured ? "★ " : ""}${v.title || "Untitled"} · ${v.category || ""}`}
    valid=${v => !v.title ? "title missing" : !/^https:\/\//.test(v.url || "") ? "video link must be https://" : null} hint="Only videos you have the right to show."/>`,
  Transfers: () => html`<${ListEditor} k="transfers" title="Transfers" fields=${TRANS_F} blank=${() => ({ date: new Date().toISOString().slice(0, 10), player: "", type: "in" })} summary=${t => `${t.date} · ${t.player} · ${t.type === "in" ? "joined" : "left"}`}
    sort=${(a, b) => String(b.date).localeCompare(String(a.date))} valid=${t => !t.player ? "player missing" : null} hint="Website record only — official signings and releases are made by the leagues."/>`,
  Competitions: () => html`<${ListEditor} k="competitions" title="Competitions" fields=${COMP_F} map=${COMP_MAP} blank=${() => ({ id: "c" + Date.now().toString(36), name: "", season: "", type: "league", reg: "registered" })}
    summary=${c => `${c.name || "Untitled"} · ${c.season || ""} · ${c.type || ""}${c.reg ? " · " + c.reg : ""}`} valid=${c => !c.name ? "name missing" : !/^[a-z0-9-]{2,40}$/.test(c.id || "") ? "id: lowercase letters, numbers and - only" : null}
    hint="Competitions you're actually in: registration status, deadlines, transfer window and rules. Brackets/draws are added when announced."/>`,
  Seasons: () => html`<${ListEditor} k="seasons" title="Season archive" fields=${SEASON_F} blank=${() => ({ id: "", name: "", squad: [], records: [] })} summary=${x => `${x.id || "?"} · ${x.name || "Untitled"} · ${(x.squad || []).length} players`}
    valid=${x => !x.id ? "id missing (e.g. S1)" : !x.name ? "name missing" : null} hint="Finished seasons are frozen here. Records: one per line as 'Title: value'."
    map=${[x => ({ ...x, recs: (x.records || []).map(r => r.title + ": " + r.value).join("\n") }), x => { const { recs, ...y } = x; return { ...y, records: String(recs || "").split("\n").map(l => l.split(":")).filter(a => a.length > 1 && a[0].trim()).map(([t, ...v]) => ({ title: t.trim().slice(0, 60), value: v.join(":").trim().slice(0, 80) })) }; }]}/>`,
  Social: () => html`<${ListEditor} k="social" title="Social links" fields=${SOCIAL_F} blank=${() => ({ type: "discord", name: "", url: "" })} summary=${x => `${x.type} · ${x.name || "Untitled"}`}
    valid=${x => !x.name ? "name missing" : !/^https:\/\/[^\s"'<>]+$/.test(x.url || "") ? "link must be https://" : null} hint="Shown in the Social hub and footer. Only official links you control or are allowed to share."/>`,
  Plans: () => html`<${ListEditor} k="lineup_plans" title="Tactical plans (club)" fields=${[["name", "Plan name", "input"], ["formation", "Formation", "select", () => Object.keys(C.FORMATIONS || {})], ["notes", "Notes for players", "text"]]} blank=${() => C.newPlan("New plan")}
    summary=${x => `${x.name || "Untitled"} · ${x.formation || ""}${x.sharedBy ? " · by " + x.sharedBy : ""}`} valid=${x => !x || !x.name ? "name missing" : null} hint="Plans are created in the Tactical Lab (#tactics → Share with the club). Rename, reorder notes or remove them here."/>`,
  Rules, Availability, Recruitment, Media, Appearance, Audio, Lineup, Live, Broadcasts, Footy };

/* ---------- the Control Centre page ---------- */
const NAV = [["General", [["overview", "Overview", "view_dashboard", "grid"]]],
  ["People", [["accounts", "Accounts", "view_accounts", "user"], ["verify", "Verification", "approve_verification", "shield"], ["perms", "Roles + permissions", "view_dashboard", "lock"], ["recruitment", "Recruitment", "manage_recruitment", "users"]]],
  ["Squad", [["roster", "Roster", "manage_roster", "users"], ["stats", "Statistics", "manage_stats", "chart"], ["lineup", "Starting 7", "manage_lineup", "ball"], ["plans", "Tactical plans", "manage_lineup", "ball"], ["availability", "Availability + training", ["manage_training", "view_availability"], "cal"], ["training", "Training sessions", "manage_training", "cal"]]],
  ["Matches", [["fixtures", "Fixtures", "manage_fixtures", "cal"], ["results", "Results", "manage_fixtures", "table"], ["transfers", "Transfers", "manage_fixtures", "swap"], ["live", "Live match", "live_operator", "play"], ["broadcasts", "Broadcasts", "manage_broadcasts", "play"], ["competitions", "Competitions", "manage_fixtures", "table"], ["seasons", "Season archive", "manage_fixtures", "cal"]]],
  ["Content", [["news", "News", "manage_news", "news"], ["videos", "Chelsea TV", "manage_media", "play"], ["rules", "Team rules", "manage_rules", "news"], ["notify", "Notifications", "send_notifications", "bell"], ["media", "Media library", "manage_media", "cal"], ["social", "Social links", "manage_media", "users"]]],
  ["Website", [["labs", "Chelsea Labs", "manage_labs", "chart"], ["appearance", "Appearance", "manage_appearance", "chart"], ["audio", "Music + sound", "manage_audio", "play"], ["features", "Features", "manage_features", "lock"], ["footyflow", "FootyFlow Studio", "footyflow_studio", "chart"]]],
  ["Security", [["security", "Security centre", "security_centre", "shield"], ["backups", "Backups", "backups", "cal"]]]];
const VIEW = { overview: "Overview", accounts: "Accounts", verify: "Verify", perms: "Perms", notify: "Notify", features: "Features", security: "Security", backups: "Backups", roster: "Roster", stats: "Stats", fixtures: "Fixtures", results: "Results", transfers: "Transfers", news: "News",
  training: "Training", videos: "Videos", rules: "Rules", availability: "Availability", recruitment: "Recruitment", media: "Media", appearance: "Appearance", audio: "Audio", lineup: "Lineup", live: "Live", broadcasts: "Broadcasts", footyflow: "Footy", labs: "Labs", competitions: "Competitions", seasons: "Seasons", social: "Social", plans: "Plans" };
const can = p => Array.isArray(p) ? p.some(x => A.has(x)) : A.has(p);
function Control() {
  const [, re] = useState(0); useEffect(() => A.sub(() => re(x => x + 1)), []);
  const ss = A.session(), me = A.me(), sub = decodeURIComponent(location.hash.slice(1)).split("~")[1] || "overview", [cur, setCur] = useState(sub), [q, setQ] = useState(""), [col, setCol] = useState(() => C.store.get("cfc:cc-col", false));
  useEffect(() => { const f = () => { const t = decodeURIComponent(location.hash.slice(1)).split("~")[1]; if (t && VIEW[t]) setCur(t); }; addEventListener("hashchange", f); return () => removeEventListener("hashchange", f); }, []);
  useEffect(() => { const k = e => { if (e.key === "/" && e.altKey) { e.preventDefault(); const i = document.getElementById("ccsearch"); i && i.focus(); } }; addEventListener("keydown", k); return () => removeEventListener("keydown", k); }, []);
  if (!A.configured()) return html`<main class="page authpg"><section class="authcard"><img class="authcrest" src=${TEAM.logo} alt=""/><h1>Control Centre</h1><div class="authnote"><b>Accounts aren't switched on yet</b><p>The Control Centre needs the club's Supabase project. Follow ACCOUNTS-SETUP.md, then sign in here. Until then, management can keep using js/data.js and the existing admin pages.</p></div></section></main>`;
  if (!ss) return html`<main class="page authpg"><section class="authcard"><img class="authcrest" src=${TEAM.logo} alt=""/><h1>Control Centre</h1><p class="muted">Management only. Sign in with your club account.</p><a class="btn mag" href="#login">Sign in</a></section></main>`;
  if (!me) return html`<main class="page ffload" aria-busy="true"><div class="ffspin"></div></main>`;
  if (!A.has("view_dashboard")) return html`<main class="page authpg"><section class="authcard"><img class="authcrest" src=${TEAM.logo} alt=""/><h1>Control Centre</h1><div class="autherr">Your account (${me.roleLabel}) doesn't have management access.</div><a class="btn o" href="#account">Back to my account</a></section></main>`;
  const go = k => { setCur(k); history.replaceState(null, "", "#control~" + k); C.sfx && C.sfx("click"); scrollTo({ top: 0 }); };
  const groups = NAV.map(([g, items]) => [g, items.filter(([k, t, p]) => can(p) && (!q || t.toLowerCase().includes(q.toLowerCase())))]).filter(([, i]) => i.length);
  const item = NAV.flatMap(([, i]) => i).find(x => x[0] === cur) || NAV[0][1][0], V = (X.S1[VIEW[item[0]]] || S2[VIEW[item[0]]]);
  const allowed = can(item[2]);
  return html`<main class=${"page cc" + (col ? " col" : "")}><aside class="ccside" aria-label="Control Centre sections">
      <div class="cchead"><img src=${TEAM.logo} alt=""/><div><b>Control Centre</b><small>${me.display_name} · ${me.roleLabel}</small></div><button class="cccol" aria-label=${col ? "Expand sidebar" : "Collapse sidebar"} onClick=${() => { setCol(!col); C.store.set("cfc:cc-col", !col); }}>${col ? "»" : "«"}</button></div>
      <input id="ccsearch" class="ccsearch" placeholder="Search sections (Alt+/)" value=${q} onInput=${e => setQ(e.target.value)} onKeyDown=${e => { if (e.key === "Enter" && groups[0]) { go(groups[0][1][0][0]); setQ(""); } }}/>
      <nav>${groups.map(([g, items]) => html`<div key=${g} class="ccg"><small>${g}</small>${items.map(([k, t, , ic]) => html`<button key=${k} class=${"ccl" + (cur === k ? " on" : "")} onClick=${() => go(k)} title=${t}><span class=${"aci " + ({ grid: "grid", user: "user", shield: "shield", lock: "cog", users: "user", chart: "grid", ball: "cup", cal: "cal", table: "grid", swap: "out", play: "bell", news: "cal", bell: "bell" })[ic]}></span><em>${t}</em></button>`)}</div>`)}</nav>
      <a class="ccback" href="#home">← Back to the website</a></aside>
    <section class="ccmain"><header class="cctop"><h1>${item[1]}</h1><div class="btns"><a class="btn sm o" href="#account">My account</a><button class="btn sm o" onClick=${() => go(cur)}>Refresh</button></div></header>
      <div class="ccbody" key=${cur}>${allowed && V ? html`<${V} go=${go}/>` : html`<div class="autherr">You don't have permission for this section.</div>`}</div>
      <p class="ccfoot">Chelsea Control Centre · Developed by Rayisfake12/xmisex · Every change is checked and logged by the database.</p></section></main>`;
}
PAGES.control = Control;
})();
