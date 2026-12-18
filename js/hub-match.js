/* Matchday hub — calendar, schedule conflicts, scouting, competitions, broadcast studio + overlays, matchday pass,
   match programme, replay centre, match reports. Loaded only when one of these pages opens. Uses real data only. */
(() => {
const C = window.CFC, { html, useState, useEffect, useRef, useMemo } = C;
const { D, CLUBS, PLAYERS, FIXTURES, RESULTS, Hero, Band, Empty, Badge } = C;
const PAGES = window.CFC_PAGES, TEAM = C.TEAM;
const ls = { get(k, d) { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };
const TZ = (() => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone; } catch (e) { return "your time zone"; } })();
const cn = k => C.clubName(k);
const safe = u => /^https:\/\/[^\s"'<>]+$/.test(u || "") ? u : "";
const low = s => String(s || "").toLowerCase();
const keyOf = n => (Object.entries(CLUBS).find(([k, c]) => k === low(n) || low(c.name) === low(n)) || [null])[0];
const d0 = d => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const sameDay = (a, b) => d0(a).getTime() === d0(b).getTime();
const fmtT = d => d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
const fmtD = d => d.toLocaleDateString([], { weekday: "short", day: "numeric", month: "short", year: "numeric" });
const vs = f => f.home === false ? `${cn(f.opponent)} vs ${TEAM.name}` : `${TEAM.name} vs ${cn(f.opponent)}`;

/* ---------- schedule conflicts (shared by calendar + tracker) ---------- */
const WINDOW_H = 3; // matches starting within 3 hours of each other can clash
function conflicts() {
  const out = [];
  for (const f of FIXTURES) { const t = C.toDate(f.kickoff); if (!t || f.status === "postponed") continue;
    for (const o of D.OTHER_FIXTURES || []) { const u = new Date(o.kickoff); if (isNaN(u)) continue; const gap = Math.abs(u - t) / 3600e3; if (gap > WINDOW_H) continue;
      const teams = [keyOf(o.home) || o.home, keyOf(o.away) || o.away];
      const who = PLAYERS.filter(p => p.clubs.some(k => teams.includes(k)));
      if (who.length) out.push({ f, t, o, u, gap, who, teams }); } }
  return out.sort((a, b) => a.t - b.t);
}

/* ---------- calendar events ---------- */
function events() {
  const E = [], add = e => e.start && !isNaN(e.start) && E.push(e);
  FIXTURES.forEach((f, i) => { const t = C.toDate(f.kickoff || f.date); add({ id: "fx" + i, type: f.status === "postponed" ? "postponed" : "fixture", start: t, end: t && new Date(+t + 60 * 6e4), allDay: !f.kickoff,
    title: vs(f) + (f.status === "postponed" ? " (postponed)" : f.status === "tbc" ? " (TBC)" : ""), where: f.comp || "", detail: [f.comp, f.status === "tbc" ? "Kick-off to be confirmed" : "", f.note].filter(Boolean).join(" · "), f }); });
  RESULTS.forEach((r, i) => { const t = C.toDate(r.date); add({ id: "rs" + i, type: "result", start: t, allDay: true, title: `${vs(r)} ${r.home === false ? `${r.against}–${r.for}` : `${r.for}–${r.against}`}`, where: r.comp || "", detail: [r.comp, (r.goals || []).length ? "Goals: " + r.goals.map(g => g.scorer).join(", ") : "", r.potm ? "POTM: " + r.potm : ""].filter(Boolean).join(" · "), r }); });
  (D.TRAINING || []).forEach((t, i) => { const s = new Date(t.start); add({ id: "tr" + i, type: "training", start: s, end: new Date(+s + (t.minutes || 60) * 6e4), title: t.title || "Training", where: t.where || "", detail: t.note || "" }); });
  (C.liveStore.data.b || []).filter(b => b.enabled && b.kickoff).forEach((b, i) => { const s = new Date(b.kickoff); add({ id: "bc" + b.id, type: "broadcast", start: s, end: new Date(+s + 90 * 6e4), title: "📺 " + (b.title || b.match || "Broadcast"), where: b.server || b.platform, detail: b.match || "", link: b.url || b.channelUrl || b.invite }); });
  (D.COMPETITIONS || []).forEach(c => {
    (c.deadlines || []).forEach((d, i) => add({ id: `dl${c.id}${i}`, type: "deadline", start: new Date(d.date), allDay: !/T/.test(d.date), title: `${c.name}: ${d.title}`, where: c.name, detail: "Competition deadline" }));
    if (c.registration && c.registration.deadline) add({ id: "rg" + c.id, type: "deadline", start: new Date(c.registration.deadline), title: `${c.name}: registration deadline`, where: c.name, detail: c.registration.note || "" });
    if (c.transferWindow) [["opens", "Transfer window opens"], ["closes", "Transfer window closes"]].forEach(([k, t]) => c.transferWindow[k] && add({ id: `tw${c.id}${k}`, type: "deadline", start: new Date(c.transferWindow[k]), title: `${c.name}: ${t}`, where: c.name, detail: "" }));
  });
  conflicts().forEach((x, i) => add({ id: "cf" + i, type: "conflict", start: x.u, end: new Date(+x.u + 60 * 6e4), title: `⚠ Possible clash: ${cn(x.o.home)} vs ${cn(x.o.away)}`, where: x.o.comp || "", detail: `${x.who.map(p => p.name).join(", ")} ${x.who.length > 1 ? "play" : "plays"} for a team in this match, ${x.gap < 1 ? "at the same time as" : Math.round(x.gap * 10) / 10 + "h from"} ${vs(x.f)}. This doesn't mean they're unavailable.` }));
  return E.sort((a, b) => a.start - b.start);
}
const TYPES = { fixture: ["Fixtures", "#d6b25e"], result: ["Results", "#8a8f9c"], training: ["Training", "#22c98a"], broadcast: ["Broadcasts", "#5b8fff"], deadline: ["Deadlines", "#a78bfa"], postponed: ["Postponed", "#ff8a97"], conflict: ["RFL clashes", "#ff4d61"] };

/* ---------- ICS / Google ---------- */
const z = d => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
const dOnly = d => `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;
const esc = s => String(s || "").replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
const fold = l => l.length <= 74 ? l : l.match(/.{1,73}/g).join("\r\n ");
function ics(list, remind) {
  const L = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Chelsea Team Roster//Calendar//EN", "CALSCALE:GREGORIAN", "METHOD:PUBLISH", "X-WR-CALNAME:" + esc(TEAM.name + " matches")];
  for (const e of list) { const end = e.allDay ? new Date(+d0(e.start) + 864e5) : (e.end || new Date(+e.start + 60 * 6e4));
    L.push("BEGIN:VEVENT", `UID:${e.id}-${z(e.start)}@chelsea-team-roster`, "DTSTAMP:" + z(new Date()),
      e.allDay ? "DTSTART;VALUE=DATE:" + dOnly(e.start) : "DTSTART:" + z(e.start), e.allDay ? "DTEND;VALUE=DATE:" + dOnly(end) : "DTEND:" + z(end),
      "SUMMARY:" + esc(e.title), "DESCRIPTION:" + esc([e.detail, e.link].filter(Boolean).join("\n")), "LOCATION:" + esc(e.where), ...(e.link ? ["URL:" + e.link] : []),
      ...(e.type === "postponed" ? ["STATUS:CANCELLED"] : []),
      ...(remind && !e.allDay ? ["BEGIN:VALARM", "ACTION:DISPLAY", "DESCRIPTION:" + esc(e.title), `TRIGGER:-PT${remind}M`, "END:VALARM"] : []), "END:VEVENT"); }
  L.push("END:VCALENDAR"); return L.map(fold).join("\r\n") + "\r\n";
}
const dl = (name, text) => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([text], { type: "text/calendar;charset=utf-8" })); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500); C.toast("Calendar file downloaded"); };
const gcal = e => { const end = e.allDay ? new Date(+d0(e.start) + 864e5) : (e.end || new Date(+e.start + 60 * 6e4));
  return "https://calendar.google.com/calendar/render?" + new URLSearchParams({ action: "TEMPLATE", text: e.title, dates: e.allDay ? `${dOnly(e.start)}/${dOnly(end)}` : `${z(e.start)}/${z(end)}`, details: [e.detail, e.link].filter(Boolean).join("\n"), location: e.where || "" }).toString(); };
const fname = e => (e.title.replace(/[^\w -]+/g, "").trim().replace(/\s+/g, "-").toLowerCase() || "event") + ".ics";

/* ---------- reminders: browser notifications while the site is open (plus calendar alarms) ---------- */
const rem = { timers: {} };
function armReminders() {
  Object.values(rem.timers).forEach(clearTimeout); rem.timers = {};
  if (!("Notification" in window) || Notification.permission !== "granted") return;
  const want = ls.get("cfc:reminders", {}), all = events();
  for (const [id, mins] of Object.entries(want)) { const e = all.find(x => x.id === id); if (!e) continue; const at = +e.start - mins * 6e4 - Date.now();
    if (at > 0 && at < 2147483647) rem.timers[id] = setTimeout(() => { try { new Notification(e.title, { body: `Starts at ${fmtT(e.start)} · ${e.where || ""}`, icon: TEAM.logo }); } catch (x) {} }, at); }
}

function EventModal({ e, close }) {
  const [want, setWant] = useState(() => ls.get("cfc:reminders", {})), on = want[e.id];
  const toggle = async () => { if (!on && "Notification" in window && Notification.permission === "default") await Notification.requestPermission();
    const w = { ...want }; if (on) delete w[e.id]; else w[e.id] = 30; ls.set("cfc:reminders", w); setWant(w); armReminders();
    C.toast(on ? "Reminder removed" : Notification.permission === "granted" ? "Reminder set for 30 minutes before" : "Notifications are blocked: use Add to calendar instead", !on && Notification.permission !== "granted"); };
  const past = e.start < Date.now();
  return html`<${C.Modal} onClose=${close} label=${e.title} render=${() => html`<div class="panel pad calm"><button class="x" onClick=${close} aria-label="Close">✕</button>
    <p class="ckick" style=${{ color: TYPES[e.type][1] }}>${TYPES[e.type][0].replace(/s$/, "")}</p><h3>${e.title}</h3>
    <p><b>${fmtD(e.start)}</b>${e.allDay ? "" : html` · <b>${fmtT(e.start)}</b>${e.end ? " – " + fmtT(e.end) : ""}`}<br/><small class="muted">Shown in your time (${TZ})${e.f && e.f.kickoff ? ` · announced as ${e.f.kickoff}` : ""}</small></p>
    ${e.where && html`<p>${e.where}</p>`}${e.detail && html`<p class="muted">${e.detail}</p>`}
    ${e.f && html`<p>${e.f.home === false ? "Away" : "Home"} · <a href="#fixtures">All fixtures</a>${e.f.opponent ? html` · <a href=${"#scouting~" + encodeURIComponent(keyOf(e.f.opponent) || e.f.opponent)}>Scouting</a> · <a href="#programme">Programme</a> · <a href="#matchpass">Matchday pass</a>` : ""}</p>`}
    ${e.r && html`<p><a href="#reports">Match report</a> · <a href="#results">All results</a></p>`}
    ${e.link && html`<p><a class="btn sm o" href=${e.link} target="_blank" rel="noopener">Open broadcast</a></p>`}
    ${!past && html`<div class="btns"><a class="btn sm mag" href=${gcal(e)} target="_blank" rel="noopener">Google Calendar</a><button class="btn sm o" onClick=${() => dl(fname(e), ics([e], 30))}>Apple / Outlook (.ics)</button>
      ${!e.allDay && html`<button class="btn sm o" aria-pressed=${!!on} onClick=${toggle}>${on ? "✓ Reminder on" : "Remind me"}</button>`}</div>
      ${!e.allDay && html`<p class="muted small">"Remind me" sends a browser notification 30 minutes before, while this site is open in a tab. Calendar files include their own 30-minute alarm.</p>`}`}
  </div>`}/>`;
}

/* ================= 10. Match calendar ================= */
function Calendar() {
  const all = useMemo(events, []), [view, setView] = useState(() => ls.get("cfc:calview", innerWidth < 700 ? "week" : "month"));
  const [cur, setCur] = useState(() => d0(new Date())), [sel, setSel] = useState(null), [show, setShow] = useState(() => Object.fromEntries(Object.keys(TYPES).map(k => [k, true])));
  useEffect(armReminders, []);
  const list = all.filter(e => show[e.type]), setV = v => { setView(v); ls.set("cfc:calview", v); };
  const step = n => { const d = new Date(cur); view === "month" ? d.setMonth(d.getMonth() + n, 1) : d.setDate(d.getDate() + 7 * n); setCur(d0(d)); };
  const mon = d => { const x = d0(d); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return x; };
  const days = view === "month" ? (() => { const f = mon(new Date(cur.getFullYear(), cur.getMonth(), 1)); return Array.from({ length: 42 }, (_, i) => new Date(f.getFullYear(), f.getMonth(), f.getDate() + i)); })()
    : Array.from({ length: 7 }, (_, i) => { const f = mon(cur); return new Date(f.getFullYear(), f.getMonth(), f.getDate() + i); });
  const today = d0(new Date()), on = d => list.filter(e => sameDay(e.start, d));
  const title = view === "month" ? cur.toLocaleDateString([], { month: "long", year: "numeric" }) : `Week of ${days[0].toLocaleDateString([], { day: "numeric", month: "short" })}`;
  const upcomingL = list.filter(e => e.start >= today && e.type !== "result").slice(0, 6);
  const keyNav = e => { if (e.key === "ArrowLeft") step(-1); if (e.key === "ArrowRight") step(1); };
  return html`<main class="page"><${Hero} sm kick="MATCHES" title="CALENDAR"><p>Fixtures, training, broadcasts, deadlines and possible RFL clashes, in your own time zone (${TZ}).</p><//>
    <${Band} first>
      <div class="calbar"><div class="btns"><button class="btn sm o" onClick=${() => step(-1)} aria-label="Previous">‹</button><button class="btn sm o" onClick=${() => setCur(today)}>Today</button><button class="btn sm o" onClick=${() => step(1)} aria-label="Next">›</button></div>
        <h2 class="calt" aria-live="polite">${title}</h2>
        <div class="tabs" role="group" aria-label="View">${[["month", "Month"], ["week", "Week"]].map(([k, t]) => html`<button key=${k} class="tab" aria-pressed=${view === k} onClick=${() => setV(k)}>${t}</button>`)}</div>
        <button class="btn sm mag" disabled=${!all.some(e => e.start >= today)} onClick=${() => dl("chelsea-calendar.ics", ics(all.filter(e => e.start >= today && e.type !== "result"), 30))}>Download calendar (.ics)</button></div>
      <div class="chk" role="group" aria-label="Show">${Object.entries(TYPES).map(([k, [t, c]]) => html`<label key=${k} class="chkk" style=${{ "--c": c }}><input type="checkbox" checked=${show[k]} onChange=${e => setShow({ ...show, [k]: e.target.checked })}/><i></i>${t} <small>(${all.filter(e => e.type === k).length})</small></label>`)}</div>
      ${!all.length && html`<${Empty} icon="cal" title="Nothing scheduled yet">Fixtures, training sessions, broadcasts with a kick-off time and competition deadlines appear here as soon as they're added (in js/data.js or by FootyFlow).<//>`}
      <div class=${"cal " + view} role="grid" aria-label=${title} tabindex="0" onKeyDown=${keyNav}>
        ${["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map(d => html`<div key=${d} class="calh" role="columnheader">${d}</div>`)}
        ${days.map(d => { const ev = on(d), out = view === "month" && d.getMonth() !== cur.getMonth();
          return html`<div key=${+d} role="gridcell" class=${"cald" + (out ? " out" : "") + (sameDay(d, today) ? " today" : "")}><span class="caln">${view === "week" ? d.toLocaleDateString([], { weekday: "short", day: "numeric", month: "short" }) : d.getDate()}</span>
            ${ev.map(e => html`<button key=${e.id} class="cale" style=${{ "--c": TYPES[e.type][1] }} onClick=${() => setSel(e)}>${!e.allDay ? html`<time>${fmtT(e.start)}</time> ` : ""}${e.title}</button>`)}</div>`; })}
      </div>
      ${upcomingL.length ? html`<h3 class="calup">Coming up</h3><ul class="anl">${upcomingL.map(e => html`<li key=${e.id}><button class="linkish" onClick=${() => setSel(e)}>${e.title}</button><b>${fmtD(e.start)}${e.allDay ? "" : " · " + fmtT(e.start)}</b></li>`)}</ul>` : ""}
      <p class="muted small">Postponed matches stay on the calendar, marked as postponed. "RFL clashes" are other-league fixtures within ${WINDOW_H} hours of a Chelsea match that involve a club one of our players is at. They're a heads-up, not a sign the player is unavailable.</p>
    <//>${sel && html`<${EventModal} e=${sel} close=${() => setSel(null)}/>`}</main>`;
}
PAGES.calendar = Calendar;

/* ================= 4. Scheduling conflict tracker ================= */
const ZONES = [TZ, "UTC", "America/New_York", "America/Chicago", "America/Los_Angeles", "Europe/London", "Europe/Madrid", "Europe/Berlin", "Asia/Manila", "Asia/Singapore", "Australia/Sydney"].filter((z, i, a) => a.indexOf(z) === i);
const inZone = (d, z) => { try { return d.toLocaleString([], { timeZone: z, weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit", timeZoneName: "short" }); } catch (e) { return d.toLocaleString(); } };
function Conflicts() {
  const X = useMemo(conflicts, []), [zone, setZone] = useState(() => ls.get("cfc:tz", TZ)), now = Date.now();
  const sq = window.CFC_SQUAD, sec = p => (p.secondary || []).filter(k => C.POS[k] && k !== p.pos);
  const affected = new Set(X.flatMap(x => x.who.map(p => p.name)));
  const alts = p => PLAYERS.filter(q => q !== p && q.available !== false && !affected.has(q.name) && (q.pos === p.pos || sec(q).includes(p.pos)));
  const prio = p => !p.primary ? html`<span class="nrc">Priority not confirmed</span>` : p.primary === "chelsea" ? html`<span class="okc">Chelsea is their priority</span>` : html`<span class="warn2">${cn(p.primary)} is their priority</span>`;
  const others = (D.OTHER_FIXTURES || []).map(o => ({ ...o, t: new Date(o.kickoff) })).filter(o => !isNaN(o.t)).sort((a, b) => a.t - b.t);
  const ours = FIXTURES.map(f => ({ ...f, t: C.toDate(f.kickoff) })).filter(f => f.t).sort((a, b) => a.t - b.t);
  const mine = p => others.filter(o => p.clubs.some(k => [keyOf(o.home) || o.home, keyOf(o.away) || o.away].includes(k)));
  const notice = x => `⚠ **Possible schedule clash** — ${vs(x.f)} (${x.f.comp || "Chelsea"}) at <t:${Math.floor(x.t / 1000)}:F>\n${cn(x.o.home)} vs ${cn(x.o.away)} (${x.o.comp || "other league"}) kicks off <t:${Math.floor(x.u / 1000)}:F>.\nPlayers involved: ${x.who.map(p => p.name).join(", ")}. Please confirm your availability with management.`;
  const upcomingX = X.filter(x => +x.t + 2 * 3600e3 > now);
  return html`<main class="page"><${Hero} sm kick="MATCHES" title="SCHEDULE CONFLICTS"><p>Some Chelsea players also play for teams in higher-tier leagues like the RFL. This tracker flags matches that start close together so management can check availability early.</p><//>
    <${Band} first>
      <p class="nwnote"><b>A clash is a heads-up, not a verdict.</b> Nobody is marked unavailable automatically. Only management-confirmed availability (in the squad data) counts.</p>
      <div class="anctl"><label class="fl"><span>Show times in</span><select value=${zone} onChange=${e => { setZone(e.target.value); ls.set("cfc:tz", e.target.value); }}>${ZONES.map(z => html`<option key=${z} value=${z}>${z === TZ ? z + " (yours)" : z}</option>`)}</select></label><a class="btn sm o" href="#calendar">Open the calendar →</a></div>
      <h3>Clashes (${upcomingX.length} upcoming)</h3>
      ${!X.length ? html`<${Empty} icon="cal" title="No clashes found">${!(D.OTHER_FIXTURES || []).length ? "No other-league fixtures have been added yet. Add RFL and other fixtures that involve our players' clubs to OTHER_FIXTURES in js/data.js." : "No other-league match starts within " + WINDOW_H + " hours of a Chelsea fixture."}<//>` :
        X.map((x, i) => html`<section key=${i} class=${"panel pad cfx" + (+x.t + 2 * 3600e3 < now ? " past" : "")}>
          <div class="cfrow"><div><small class="muted">Chelsea</small><b>${vs(x.f)}</b><span>${x.f.comp || ""}</span><time>${inZone(x.t, zone)}</time></div>
            <div class="cfgap">${x.gap < .01 ? "same time" : (Math.round(x.gap * 10) / 10) + "h apart"}</div>
            <div><small class="muted">${x.o.comp || "Other league"}</small><b>${cn(x.o.home)} vs ${cn(x.o.away)}</b><span>&nbsp;</span><time>${inZone(x.u, zone)}</time></div></div>
          <table class="ant"><thead><tr><th>Player</th><th>Plays for</th><th>Availability</th><th>Match priority</th><th>Alternatives (same position, no clash)</th></tr></thead><tbody>
            ${x.who.map(p => html`<tr key=${p.name}><td><a href=${"#" + C.slug(p.name)}>${p.name}</a></td><td>${p.clubs.filter(k => x.teams.includes(k)).map(cn).join(", ")}</td>
              <td>${p.available === false ? html`<span class="warn2">Unavailable${p.availabilityNote ? " — " + p.availabilityNote : ""}</span>` : html`<span class="muted">Not confirmed — check with player</span>`}</td><td>${prio(p)}</td>
              <td>${alts(p).slice(0, 4).map(q => q.name).join(", ") || html`<span class="warn2">None available</span>`}</td></tr>`)}</tbody></table>
          <div class="btns"><button class="btn sm o" onClick=${() => C.copyLink(notice(x), "Discord notice")}>Copy management notice</button><a class="btn sm o" href="#emergency">Plan an emergency lineup</a></div></section>`)}
      <div class="angrid">
        <section class="panel pad an"><h3>Chelsea fixtures</h3>${ours.length ? html`<ul class="anl">${ours.map((f, i) => html`<li key=${i}><span>${vs(f)}${f.status === "postponed" ? " (postponed)" : ""}</span><b>${inZone(f.t, zone)}</b></li>`)}</ul>` : html`<p class="nrc">No fixtures announced.</p>`}</section>
        <section class="panel pad an"><h3>RFL & other-league fixtures</h3>${others.length ? html`<ul class="anl">${others.map((o, i) => html`<li key=${i}><span>${cn(o.home)} vs ${cn(o.away)}<br/><small class="muted">${o.comp || ""}</small></span><b>${inZone(o.t, zone)}</b></li>`)}</ul>` : html`<p class="nrc">None added (OTHER_FIXTURES).</p>`}</section>
        <section class="panel pad an"><h3>Players' other-team schedules</h3><p class="muted small">Primary team = the team a player has confirmed takes priority. Secondary = the other.</p>
          ${PLAYERS.filter(p => mine(p).length).length ? html`<ul class="anl">${PLAYERS.filter(p => mine(p).length).map(p => html`<li key=${p.name}><span><b>${p.name}</b><br/><small class="muted">${p.primary ? (p.primary === "chelsea" ? "Chelsea primary · other team secondary" : cn(p.primary) + " primary · Chelsea secondary") : "Primary team not confirmed"}</small></span><b>${mine(p).map(o => `${cn(o.home)} v ${cn(o.away)} ${o.t.toLocaleDateString([], { timeZone: zone, day: "numeric", month: "short" })}`).join(" · ")}</b></li>`)}</ul>` : html`<p class="nrc">No other-team fixtures recorded for our players.</p>`}</section>
      </div>
    <//></main>`;
}
PAGES.conflicts = Conflicts;

/* ---------- shared: QR codes (vendored MIT library, loaded on demand) ---------- */
function loadQR() { return window.qrcode ? Promise.resolve(window.qrcode) : new Promise((res, rej) => { const s = document.createElement("script"); s.src = "assets/vendor/qrcode.js"; s.onload = () => window.qrcode ? res(window.qrcode) : rej(new Error("QR library missing")); s.onerror = () => rej(new Error("QR library failed to load")); document.body.appendChild(s); }); }
async function drawQR(ctx, text, x, y, size) {
  const qr = (await loadQR())(0, "M"); qr.addData(text); qr.make(); const n = qr.getModuleCount(), q = 4, cell = size / (n + q * 2);
  ctx.fillStyle = "#fff"; ctx.fillRect(x, y, size, size); ctx.fillStyle = "#000";
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (qr.isDark(r, c)) ctx.fillRect(Math.floor(x + (c + q) * cell), Math.floor(y + (r + q) * cell), Math.ceil(cell), Math.ceil(cell));
}
const badgeImg = async k => { const c = CLUBS[keyOf(k) || k]; return c && c.img ? C.loadImg(c.img) : null; };
function mono(ctx, name, x, y, r) { ctx.fillStyle = "#1a1d24"; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.strokeStyle = "#d6b25e"; ctx.lineWidth = 3; ctx.stroke(); C.txt(ctx, String(name || "?").replace(/[^A-Za-z0-9 ]/g, "").split(/\s+/).map(w => w[0]).join("").slice(0, 3).toUpperCase(), x, y + r * .3, r * .8, "#d6b25e", "center", 800); }
async function crest(ctx, k, x, y, r) { const im = await badgeImg(k); if (im) { const s = Math.min(r * 2 / im.width, r * 2 / im.height); ctx.drawImage(im, x - im.width * s / 2, y - im.height * s / 2, im.width * s, im.height * s); } else mono(ctx, cn(k), x, y, r); }

/* ================= 12. Digital matchday pass ================= */
const passLinks = () => { const out = [];
  (C.liveStore.data.b || []).filter(b => b.enabled).forEach(b => { const u = b.invite || b.channelUrl || b.url; if (u) out.push({ id: b.id, label: `${b.title || b.match || "Broadcast"} (${b.platform})`, url: u, platform: b.platform === "youtube" ? "YouTube" : b.platform === "discord" ? "Discord" : "Online", server: b.server || b.channel || "" }); });
  if (TEAM.discord) out.push({ id: "club", label: TEAM.name + " Discord (club server)", url: TEAM.discord, platform: "Discord", server: TEAM.name + " Discord" });
  return out; };
async function passCard(m, L) {
  await C.fonts(); const W = 1400, H = 620, cv = document.createElement("canvas"); cv.width = W; cv.height = H; const ctx = cv.getContext("2d");
  C.backdrop(ctx, W, H); const stub = 1030;
  ctx.strokeStyle = "rgba(214,178,94,.8)"; ctx.lineWidth = 3; ctx.strokeRect(20, 20, W - 40, H - 40);
  ctx.setLineDash([10, 10]); ctx.beginPath(); ctx.moveTo(stub, 30); ctx.lineTo(stub, H - 30); ctx.stroke(); ctx.setLineDash([]);
  [[stub, 20], [stub, H - 20]].forEach(([x, y]) => { ctx.save(); ctx.globalCompositeOperation = "destination-out"; ctx.beginPath(); ctx.arc(x, y, 22, 0, 7); ctx.fill(); ctx.restore(); });
  C.txt(ctx, "DIGITAL MATCHDAY PASS", 70, 92, 26, "#5b8fff", "left", 800, 8);
  const home = m.home === false ? m.opponent : "chelsea", away = m.home === false ? "chelsea" : m.opponent;
  await crest(ctx, home, 170, 245, 80); await crest(ctx, away, 830, 245, 80);
  C.txt(ctx, "VS", 500, 268, 64, "#d6b25e", "center", 800);
  C.goldText(ctx, cn(home).toUpperCase(), 170, 380, C.fit(ctx, cn(home).toUpperCase(), 300, 44), "center"); C.goldText(ctx, cn(away).toUpperCase(), 830, 380, C.fit(ctx, cn(away).toUpperCase(), 300, 44), "center");
  const t = m.t, row = (x, y, l, v) => { C.txt(ctx, l, x, y, 18, "#9a9890", "left", 700, 3); C.txt(ctx, v || "—", x, y + 34, C.fit(ctx, v || "—", 300, 30, 700), "#f3f1ea", "left", 700); };
  row(70, 440, "COMPETITION", m.comp || "Friendly"); row(390, 440, "DATE", t ? t.toLocaleDateString([], { weekday: "short", day: "numeric", month: "short", year: "numeric" }) : "TBC");
  row(700, 440, "KICK-OFF", t ? `${fmtT(t)} ${(t.toLocaleTimeString([], { timeZoneName: "short" }).split(" ").pop()) || ""}` : "TBC");
  row(70, 520, "WATCH ON", L ? L.platform : "—"); row(390, 520, "SERVER", L ? (L.server || "—") : "—"); row(700, 520, "STATUS", m.status === "postponed" ? "POSTPONED" : m.status === "tbc" ? "TO BE CONFIRMED" : "CONFIRMED");
  C.txt(ctx, "SCAN TO WATCH", stub + 185, 92, 24, "#d6b25e", "center", 800, 4);
  if (L) await drawQR(ctx, L.url, stub + 65, 120, 240); else { ctx.strokeStyle = "#555"; ctx.strokeRect(stub + 65, 120, 240, 240); C.txt(ctx, "No broadcast link", stub + 185, 245, 22, "#777", "center"); }
  ctx.font = "600 15px Barlow, sans-serif"; ctx.fillStyle = "#cfccc2"; ctx.textAlign = "center"; const u = L ? L.url.replace(/^https:\/\//, "") : ""; ctx.fillText(u.length > 38 ? u.slice(0, 36) + "…" : u, stub + 185, 390);
  const logo = await C.loadImg(TEAM.logo); if (logo) ctx.drawImage(logo, stub + 145, 420, 80, 80);
  C.txt(ctx, "SPECTATOR PASS", stub + 185, 540, 20, "#f3f1ea", "center", 800, 3); C.txt(ctx, "Free digital graphic · not an admission ticket", stub + 185, 568, 14, "#9a9890", "center", 600);
  return cv;
}
function MatchPass({ setJob }) {
  const ms = useMemo(() => [...FIXTURES.map((f, i) => ({ ...f, key: "f" + i, t: C.toDate(f.kickoff || f.date) })).filter(f => f.t && +f.t + 3 * 3600e3 > Date.now()).sort((a, b) => a.t - b.t),
    ...(C.liveStore.data.live && C.liveStore.data.live.active ? [{ ...C.liveStore.data.live, key: "live", t: C.toDate(C.liveStore.data.live.kickoff) }] : [])], []);
  const LS = useMemo(passLinks, []), [mk, setMk] = useState(ms[0] ? ms[0].key : ""), [lk, setLk] = useState(LS[0] ? LS[0].id : "");
  const m = ms.find(x => x.key === mk), L = LS.find(x => x.id === lk), cvRef = useRef(), [busy, setBusy] = useState(false);
  useEffect(() => { if (!m) return; let off = false; setBusy(true); passCard(m, L).then(cv => { if (off || !cvRef.current) return; const c = cvRef.current; c.width = cv.width; c.height = cv.height; c.getContext("2d").drawImage(cv, 0, 0); setBusy(false); }).catch(() => setBusy(false)); return () => { off = true; }; }, [mk, lk]);
  return html`<main class="page"><${Hero} sm kick="MATCHDAY" title="MATCHDAY PASS"><p>A free digital spectator pass for an upcoming Chelsea match, with a QR code that opens the official broadcast. It's a graphic to share, not a paid admission ticket.</p><//>
    <${Band} first>${!ms.length ? html`<${Empty} icon="cal" title="No upcoming match">Passes are made from announced fixtures (js/data.js or FootyFlow). Add a fixture with a kick-off time and it appears here.<//>` : html`
      <div class="anctl"><label class="fl"><span>Match</span><select value=${mk} onChange=${e => setMk(e.target.value)}>${ms.map(x => html`<option key=${x.key} value=${x.key}>${vs(x)} — ${x.t ? fmtD(x.t) : "TBC"}</option>`)}</select></label>
        <label class="fl"><span>QR code opens</span><select value=${lk} onChange=${e => setLk(e.target.value)}>${LS.map(x => html`<option key=${x.id} value=${x.id}>${x.label}</option>`)}</select></label></div>
      <p class="muted small">The QR code can only point to a broadcast or invite link that's configured on this site (broadcasts or the club Discord), never a typed-in address.</p>
      <div class="passw"><canvas ref=${cvRef} class=${"passcv" + (busy ? " busy" : "")} role="img" aria-label=${`Matchday pass: ${vs(m)}, ${m.t ? fmtD(m.t) : "date TBC"}`}></canvas></div>
      <div class="btns"><button class="btn mag" onClick=${() => setJob({ title: "Matchday pass", file: `chelsea-pass-${(t => `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, "0")}-${String(t.getDate()).padStart(2, "0")}`)(m.t || new Date())}.png`, make: () => passCard(m, L) })}>Download PNG</button>
        ${L && html`<a class="btn o" href=${L.url} target="_blank" rel="noopener noreferrer">Open the broadcast link ↗</a>`}</div>`}
    <//></main>`;
}
PAGES.matchpass = MatchPass;

/* ---------- shared match facts (real data only) ---------- */
function facts(opp) {
  const rs = C.sortedResults(), ok = keyOf(opp) || opp, same = r => (keyOf(r.opponent) || r.opponent) === ok;
  const h2h = rs.filter(same), form = rs.slice(0, 5);
  const rec = a => ({ W: a.filter(r => C.resultOf(r) === "W").length, D: a.filter(r => C.resultOf(r) === "D").length, L: a.filter(r => C.resultOf(r) === "L").length, gf: a.reduce((x, r) => x + +r.for, 0), ga: a.reduce((x, r) => x + +r.against, 0) });
  const sc = {}, as = {}; for (const r of rs) for (const g of r.goals || []) { if (g.scorer && C.byName[g.scorer]) sc[g.scorer] = (sc[g.scorer] || 0) + 1; if (g.assist && C.byName[g.assist]) as[g.assist] = (as[g.assist] || 0) + 1; }
  const top = o => Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, 3);
  const scout = (D.SCOUTING || []).find(x => (keyOf(x.opponent) || x.opponent) === ok) || null;
  const table = C.STANDINGS.slice().sort((a, b) => a.pos - b.pos), pos = n => (table.find(r => low(r.team) === low(n)) || {}).pos;
  return { h2h, form, rec, topScorers: top(sc), topAssists: top(as), scout, us: pos(TEAM.name), them: pos(cn(ok)), table };
}

/* ================= 13. Match programme generator ================= */
function preview(m, F) { // sentences built only from recorded facts
  const out = [], o = cn(m.opponent);
  out.push(`${TEAM.name} ${m.home === false ? "travel to face" : "welcome"} ${o}${m.comp ? ` in the ${m.comp}` : ""}${m.t ? ` on ${fmtD(m.t)}` : ""}.`);
  if (F.form.length) { const r = F.rec(F.form); out.push(`Chelsea's last ${F.form.length} recorded match${F.form.length > 1 ? "es" : ""}: ${r.W} won, ${r.D} drawn, ${r.L} lost (${r.gf} scored, ${r.ga} conceded).`); }
  if (F.h2h.length) { const r = F.rec(F.h2h), last = F.h2h[0]; out.push(`Head to head: ${F.h2h.length} previous meeting${F.h2h.length > 1 ? "s" : ""} — ${r.W}W ${r.D}D ${r.L}L. Last time: ${last.for}–${last.against} (${last.date}).`); }
  else out.push(`This is the first recorded meeting between the sides.`);
  if (F.us && F.them) out.push(`In the table, Chelsea are ${F.us}${["", "st", "nd", "rd"][F.us] || "th"} and ${o} ${F.them}${["", "st", "nd", "rd"][F.them] || "th"}.`);
  if (F.topScorers.length) out.push(`${F.topScorers[0][0]} leads Chelsea's recorded scoring with ${F.topScorers[0][1]} goal${F.topScorers[0][1] > 1 ? "s" : ""}.`);
  return out;
}
async function programmeCard(m, F, L) {
  await C.fonts(); const W = 1080, H = 1500, cv = document.createElement("canvas"); cv.width = W; cv.height = H; const ctx = cv.getContext("2d"); C.backdrop(ctx, W, H);
  C.txt(ctx, "OFFICIAL MATCH PROGRAMME", W / 2, 90, 30, "#5b8fff", "center", 800, 8);
  const home = m.home === false ? m.opponent : "chelsea", away = m.home === false ? "chelsea" : m.opponent;
  await crest(ctx, home, 290, 260, 110); await crest(ctx, away, 790, 260, 110); C.txt(ctx, "VS", W / 2, 285, 70, "#d6b25e", "center", 800);
  C.goldText(ctx, cn(home).toUpperCase(), 290, 430, C.fit(ctx, cn(home).toUpperCase(), 380, 50), "center"); C.goldText(ctx, cn(away).toUpperCase(), 790, 430, C.fit(ctx, cn(away).toUpperCase(), 380, 50), "center");
  C.txt(ctx, [m.comp, m.t ? fmtD(m.t) + " · " + fmtT(m.t) : "Date TBC"].filter(Boolean).join("  ·  "), W / 2, 500, 28, "#f3f1ea", "center", 700);
  let y = 580; const head = t => { C.txt(ctx, t, 80, y, 24, "#d6b25e", "left", 800, 4); y += 40; }, line = (t, c = "#e6e3da", sz = 26) => { ctx.font = `600 ${sz}px Barlow, sans-serif`; ctx.fillStyle = c; ctx.textAlign = "left";
    const words = String(t).split(" "); let l = ""; for (const w of words) { if (ctx.measureText(l + w).width > W - 160) { ctx.fillText(l, 80, y); y += sz + 10; l = ""; } l += w + " "; } ctx.fillText(l, 80, y); y += sz + 14; };
  head("MATCH PREVIEW"); preview(m, F).forEach(t => line(t)); y += 10;
  if (L && L.xi.some(Boolean)) { head("STARTING 7 · " + L.f); C.layout(L.f).forEach((s, i) => L.xi[i] && line(`${s.r.padEnd(4)}  ${L.xi[i]}${L.cap === L.xi[i] ? " (C)" : ""}`, "#f3f1ea", 24)); y += 10; }
  if (F.form.length) { head("RECENT FORM"); line(F.form.map(r => C.resultOf(r)).join("  ") + "   (latest first)"); }
  if (F.topScorers.length) { head("KEY PLAYERS"); line(F.topScorers.map(([n, g]) => `${n} ${g}G`).join(" · ") + (F.topAssists.length ? "   ·   Assists: " + F.topAssists.map(([n, a]) => `${n} ${a}`).join(" · ") : "")); }
  await brand(ctx, W, H); return cv;
}
async function brand(ctx, W, H) { const lg = await C.loadImg(TEAM.logo); if (lg) ctx.drawImage(lg, 80, H - 130, 70, 70); C.txt(ctx, TEAM.name.toUpperCase() + " · " + (TEAM.tagline || ""), 170, H - 82, 28, "#f3f1ea", "left", 800, 3); }
// print only one element: copy it to a top-level container so animations/transforms on the page can't hide it
function printEl(el) { if (!el) return; const r = document.createElement("div"); r.id = "printroot"; r.appendChild(el.cloneNode(true)); document.body.appendChild(r); document.body.classList.add("printing");
  const done = () => { document.body.classList.remove("printing"); r.remove(); removeEventListener("afterprint", done); }; addEventListener("afterprint", done); setTimeout(() => { print(); setTimeout(() => document.getElementById("printroot") && done(), 1500); }, 50); }
function Programme({ setJob }) {
  const ms = useMemo(() => FIXTURES.map((f, i) => ({ ...f, key: "f" + i, t: C.toDate(f.kickoff || f.date) })).filter(f => f.t && +f.t + 3 * 3600e3 > Date.now()).sort((a, b) => a.t - b.t), []);
  const [mk, setMk] = useState(ms[0] ? ms[0].key : ""), m = ms.find(x => x.key === mk), F = useMemo(() => m ? facts(m.opponent) : null, [mk]);
  const L = C.officialL(), bc = (C.liveStore.data.b || []).filter(b => b.enabled);
  const H3 = ({ t }) => html`<h3 class="pgh">${t}</h3>`, none = t => html`<p class="nrc">${t}</p>`;
  if (!m) return html`<main class="page"><${Hero} sm kick="MATCHDAY" title="MATCH PROGRAMME"><p>An automatic match programme built from the site's real data.</p><//><${Band} first><${Empty} icon="cal" title="No upcoming match">Add an announced fixture (js/data.js or FootyFlow) and its programme is generated here automatically.<//><//></main>`;
  return html`<main class="page"><${Hero} sm kick="MATCHDAY" title="MATCH PROGRAMME"><p>Generated automatically from fixtures, results, the official Starting 7, the squad and broadcasts. Every line comes from recorded data.</p><//>
    <${Band} first>
      <div class="anctl noprint"><label class="fl"><span>Match</span><select value=${mk} onChange=${e => setMk(e.target.value)}>${ms.map(x => html`<option key=${x.key} value=${x.key}>${vs(x)} — ${fmtD(x.t)}</option>`)}</select></label>
        <button class="btn mag" onClick=${() => setJob({ title: "Match programme", file: "chelsea-programme.png", make: () => programmeCard(m, F, L) })}>Download image</button><button class="btn o" onClick=${() => printEl(document.querySelector(".mprog"))}>Print / save as PDF</button></div>
      <article class="mprog" aria-label="Match programme">
        <header class="pgcover"><img src=${TEAM.logo} alt=""/><p class="ckick">Official match programme</p><h2>${vs(m)}</h2><p>${[m.comp, fmtD(m.t), fmtT(m.t) + " (" + TZ + ")"].filter(Boolean).join(" · ")}</p></header>
        <section><${H3} t="Match preview"/>${preview(m, F).map((t, i) => html`<p key=${i}>${t}</p>`)}</section>
        <section><${H3} t="Competition"/>${(() => { const c = (D.COMPETITIONS || []).find(x => low(x.name) === low(m.comp) || low(m.comp).includes(low(x.name))); return c ? html`<p><b>${c.name}</b>${c.season ? " · " + c.season : ""}${c.registration ? " · registration: " + c.registration.status : ""}</p>${F.table.length ? html`<p>Chelsea are ${F.us || "—"} in the table${F.them ? `, ${cn(m.opponent)} ${F.them}` : ""}.</p>` : ""}` : m.comp ? html`<p>${m.comp}</p>` : none("Competition not recorded."); })()}</section>
        <section><${H3} t=${"Starting 7" + (L ? " · " + L.f : "")}/>${L && L.xi.some(Boolean) ? html`<ol class="pgxi">${C.layout(L.f).map((s, i) => L.xi[i] && html`<li key=${i}><em>${s.r}</em>${L.xi[i]}${L.cap === L.xi[i] ? " (C)" : ""}</li>`)}</ol>${L.subs.filter(Boolean).length ? html`<p class="muted">Subs: ${L.subs.filter(Boolean).join(", ")}</p>` : ""}` : none("The Starting 7 hasn't been announced.")}</section>
        <section><${H3} t="Squad"/><div class="pgsq">${C.ORDER.map(k => html`<div key=${k}><b>${C.POS[k].label}</b><p>${PLAYERS.filter(p => p.pos === k).map(p => p.name + (p.number != null ? " #" + p.number : "")).join(", ") || "—"}</p></div>`)}</div></section>
        <section><${H3} t="Recent form"/>${F.form.length ? html`<ul class="anl">${F.form.map((r, i) => html`<li key=${i}><span>${r.date} · ${vs(r)}</span><b>${C.resultOf(r)} ${r.for}–${r.against}</b></li>`)}</ul>` : none("No results recorded yet.")}</section>
        <section><${H3} t="Head to head"/>${F.h2h.length ? html`<ul class="anl">${F.h2h.map((r, i) => html`<li key=${i}><span>${r.date} · ${r.comp || ""}</span><b>${r.for}–${r.against}</b></li>`)}</ul>` : none("No previous recorded meetings.")}</section>
        <section><${H3} t="Key players"/>${F.topScorers.length || F.topAssists.length ? html`<p>Top scorers: ${F.topScorers.map(([n, g]) => `${n} (${g})`).join(", ") || "—"}</p><p>Top assists: ${F.topAssists.map(([n, a]) => `${n} (${a})`).join(", ") || "—"}</p>` : none("No goals recorded yet.")}
          ${F.scout && F.scout.keyPlayers && F.scout.keyPlayers.length ? html`<p>${cn(m.opponent)} players to watch: ${F.scout.keyPlayers.join(", ")}</p>` : ""}</section>
        <section><${H3} t="Where to watch"/>${bc.length ? html`<ul class="anl">${bc.map(b => html`<li key=${b.id}><span>${b.title || b.match || "Broadcast"} · ${b.platform}</span><b>${b.invite || b.channelUrl || b.url ? html`<a href=${b.invite || b.channelUrl || b.url} target="_blank" rel="noopener noreferrer">Open ↗</a>` : ""}</b></li>`)}</ul>` : none("No broadcast announced yet.")}</section>
        <footer class="pgfoot"><img src=${TEAM.logo} alt=""/>${TEAM.name} · ${TEAM.tagline || ""}</footer>
      </article>
    <//></main>`;
}
PAGES.programme = Programme;

/* ================= 15. Automatic match report generator ================= */
function buildReport(r) { // only facts recorded on the result
  const opp = cn(r.opponent), us = TEAM.name, home = r.home !== false, score = home ? `${us} ${r.for}–${r.against} ${opp}` : `${opp} ${r.against}–${r.for} ${us}`;
  const res = C.resultOf(r), ev = [];
  (r.goals || []).forEach(g => ev.push({ min: g.min, t: `⚽ ${g.scorer || "Goal"}${g.assist ? ` (assist ${g.assist})` : ""}` }));
  (r.subs || []).forEach(x => ev.push({ min: x.min, t: `🔁 ${x.on} on${x.off ? ` for ${x.off}` : ""}` }));
  (r.cards || []).forEach(x => ev.push({ min: x.min, t: `${x.type === "red" ? "🟥" : "🟨"} ${x.player}` }));
  (r.events || []).filter(e => e.type === "note" && e.text).forEach(e => ev.push({ min: e.min, t: "📝 " + e.text }));
  ev.sort((a, b) => (a.min ?? 999) - (b.min ?? 999));
  const moments = [];
  const gs = (r.goals || []).filter(g => g.min != null).sort((a, b) => a.min - b.min);
  if (gs[0]) moments.push(`${gs[0].scorer} opened the scoring after ${gs[0].min} minute${gs[0].min === 1 ? "" : "s"}.`);
  if (+r.against === 0 && +r.for > 0) moments.push(`A clean sheet for Chelsea.`);
  const hat = Object.entries((r.goals || []).reduce((o, g) => (g.scorer && (o[g.scorer] = (o[g.scorer] || 0) + 1), o), {})).filter(([, n]) => n >= 3); hat.forEach(([n, k]) => moments.push(`${n} scored ${k === 3 ? "a hat-trick" : k + " goals"}.`));
  (r.cards || []).filter(c => c.type === "red").forEach(c => moments.push(`${c.player} was sent off${c.min ? ` (${c.min}')` : ""}.`));
  const stats = [`Goals: ${r.for}–${r.against}`]; if (r.saves) stats.push("Saves: " + Object.entries(r.saves).map(([n, v]) => `${n} ${v}`).join(", "));
  if (r.ratings) { const best = Object.entries(r.ratings).sort((a, b) => b[1] - a[1])[0]; if (best) stats.push(`Highest rating: ${best[0]} ${best[1]}`); }
  if (r.cards && r.cards.length) stats.push(`Cards: ${r.cards.filter(c => c.type === "yellow").length} yellow, ${r.cards.filter(c => c.type === "red").length} red`);
  const nx = C.upcoming()[0];
  const lines = [`${score}${r.comp ? ` · ${r.comp}` : ""} · ${r.date}`, "",
    `${res === "W" ? "Chelsea won" : res === "L" ? "Chelsea lost" : "The match ended level"} ${home ? "at home" : "away"} against ${opp}${r.comp ? ` in the ${r.comp}` : ""}.`,
    ...moments, "", ev.length ? "Timeline:" : "", ...ev.map(e => `${e.min != null ? e.min + "'" : "—"}  ${e.t}`), "",
    (r.goals || []).length ? `Goalscorers: ${[...new Set((r.goals || []).map(g => g.scorer).filter(Boolean))].join(", ")}` : "",
    (r.goals || []).some(g => g.assist) ? `Assists: ${(r.goals || []).filter(g => g.assist).map(g => g.assist).join(", ")}` : "",
    (r.subs || []).length ? `Substitutions: ${(r.subs || []).map(x => `${x.on}${x.off ? " for " + x.off : ""}${x.min != null ? ` (${x.min}')` : ""}`).join("; ")}` : "",
    r.potm ? `Player of the Match: ${r.potm}` : "", "", "Match stats: " + stats.join(" · "),
    nx ? `Next up: ${vs(nx)}${nx.comp ? ` (${nx.comp})` : ""}, ${fmtD(nx.t)}.` : ""];
  return { title: score, text: lines.filter((l, i, a) => l !== "" || (a[i - 1] !== "" && i)).join("\n").trim() };
}
function Reports() {
  const rs = C.sortedResults(), pub = (D.REPORTS || []).slice().sort((a, b) => String(b.date).localeCompare(a.date));
  const [sel, setSel] = useState(rs[0] ? rs[0].date + "|" + rs[0].opponent : ""), r = rs.find(x => x.date + "|" + x.opponent === sel);
  const [draft, setDraft] = useState(() => r ? buildReport(r).text : ""), [approved, setApproved] = useState(false), s = C.adminSession();
  useEffect(() => { setDraft(r ? buildReport(r).text : ""); setApproved(false); }, [sel]);
  const entry = () => ({ date: r.date, opponent: r.opponent, title: buildReport(r).title, text: draft, approvedBy: s ? s.user : "" });
  const publish = async () => { const list = [entry(), ...(D.REPORTS || []).filter(x => !(x.date === r.date && x.opponent === r.opponent))];
    try { await C.adminAuth.rest("POST", "cfc_content", { key: "reports", data: list, status: "published", updated_by: s.user, updated_at: new Date().toISOString() }); C.toast("Report published"); C.ffRefresh(); } catch (e) { C.toast(e.message, true); } };
  const snippet = () => "  // add inside REPORTS: [ … ] in js/data.js\n  " + JSON.stringify(entry(), null, 2).replace(/\n/g, "\n  ") + ",";
  return html`<main class="page"><${Hero} sm kick="MATCHES" title="MATCH REPORTS"><p>Reports written from the real result: score, timeline, scorers, substitutions, Player of the Match and stats. Management edits and approves each one before it's published.</p><//>
    <${Band} first>
      <h3>Published reports</h3>${pub.length ? pub.map((p, i) => html`<details key=${i} class="panel pad rpt" open=${i === 0}><summary><b>${p.title || vs(p)}</b> <small class="muted">${p.date}${p.approvedBy ? " · approved by " + p.approvedBy : ""}</small></summary><pre class="rptx">${p.text}</pre></details>`) : html`<p class="nrc">No reports published yet.</p>`}
      <h3 style=${{ marginTop: "24px" }}>Write a report</h3>
      ${!rs.length ? html`<${Empty} icon="cal" title="No results recorded">Reports are generated from results (js/data.js or FootyFlow).<//>` : html`
      <${DraftNote}/>
      <div class="anctl"><label class="fl"><span>Result</span><select value=${sel} onChange=${e => setSel(e.target.value)}>${rs.map(x => html`<option key=${x.date + x.opponent} value=${x.date + "|" + x.opponent}>${x.date} · ${vs(x)} ${x.for}–${x.against}</option>`)}</select></label>
        <button class="btn sm o" onClick=${() => { setDraft(buildReport(r).text); setApproved(false); }}>Regenerate</button></div>
      <label class="fl"><span>Report (edit freely before approving)</span><textarea class="rpta" rows="16" value=${draft} onInput=${e => { setDraft(e.target.value); setApproved(false); }}></textarea></label>
      <label class="chkk"><input type="checkbox" checked=${approved} onChange=${e => setApproved(e.target.checked)}/>I've checked this report and approve it</label>
      <div class="btns" style=${{ marginTop: "10px" }}>
        ${s && C.adminAuth.can(["owner", "manager", "editor", "media"]) ? html`<button class="btn mag" disabled=${!approved || !draft.trim()} onClick=${publish}>Publish report</button>` : ""}
        <button class="btn o" disabled=${!approved || !draft.trim()} onClick=${() => C.copyLink(snippet(), "data.js entry")}>Copy for data.js</button>
        <button class="btn o" onClick=${() => C.copyLink(draft, "Report text")}>Copy text (Discord)</button></div>`}
    <//></main>`;
}
const DraftNote = () => { const s = C.adminSession(); return html`<p class=${"draftbar" + (s ? " pub" : "")}>${s ? html`<b>Signed in as ${s.user}</b> — approve, then publish straight to the site.` : html`<b>Local draft</b> — sign in on <a href="#admin">Admin</a> to publish, or approve and use <b>Copy for data.js</b>.`}</p>`; };
PAGES.reports = Reports;

/* ================= 8. Opposition scouting centre ================= */
function PrivateReports({ opp }) {
  const s = C.adminSession(), ok = s && C.adminAuth.can(["owner", "manager"]), [rows, setRows] = useState(null), [txt, setTxt] = useState(""), [err, setErr] = useState("");
  const load = async () => { try { const c = C.sbCfg(); const r = await fetch(`${c.url}/rest/v1/cfc_scouting_private?select=id,opponent,report,created_at&opponent=eq.${encodeURIComponent(opp)}&order=created_at.desc`, { headers: { apikey: c.anonKey, Authorization: "Bearer " + C.adminAuth.token() } }); if (!r.ok) throw new Error("Couldn't load (" + r.status + ")"); setRows(await r.json()); } catch (e) { setErr(e.message); } };
  useEffect(() => { if (ok) load(); }, [opp, ok]);
  if (!C.sbCfg()) return html`<p class="muted small">🔒 Private scouting reports need Supabase (managers only). See SUPABASE-SETUP.md.</p>`;
  if (!ok) return html`<p class="muted small">🔒 Private scouting reports are only visible to signed-in owners and managers.${s ? "" : html` <a href="#admin">Sign in</a>`}</p>`;
  const add = async () => { try { await C.adminAuth.rest("POST", "cfc_scouting_private", { opponent: opp, report: txt.trim().slice(0, 8000) }); setTxt(""); C.toast("Private report saved"); load(); } catch (e) { C.toast(e.message, true); } };
  return html`<div class="scpriv"><h4>🔒 Private reports (managers only)</h4>${err && html`<p class="warn">${err}</p>`}
    ${rows && (rows.length ? rows.map(r => html`<div key=${r.id} class="scrow"><small class="muted">${new Date(r.created_at).toLocaleString()}</small><p>${r.report}</p></div>`) : html`<p class="nrc">No private reports yet.</p>`)}
    <label class="fl"><span>New private report</span><textarea rows="4" value=${txt} onInput=${e => setTxt(e.target.value)} maxlength="8000"></textarea></label><button class="btn sm mag" disabled=${!txt.trim()} onClick=${add}>Save privately</button></div>`;
}
function Scouting() {
  const opps = useMemo(() => { const set = new Map(); const add = k => { const key = keyOf(k) || k; if (key && key !== "chelsea" && !set.has(key)) set.set(key, cn(key)); };
    (D.SCOUTING || []).forEach(x => add(x.opponent)); C.upcoming().forEach(f => add(f.opponent)); FIXTURES.forEach(f => add(f.opponent)); RESULTS.forEach(r => add(r.opponent)); return [...set.entries()]; }, []);
  const fromHash = () => decodeURIComponent((location.hash.split("~")[1] || ""));
  const [o, setO] = useState(() => { const h = fromHash(); return opps.some(([k]) => k === h) ? h : (C.upcoming()[0] ? keyOf(C.upcoming()[0].opponent) || C.upcoming()[0].opponent : (opps[0] || [])[0]); });
  const pick = k => { setO(k); history.replaceState(null, "", "#scouting~" + encodeURIComponent(k)); };
  if (!opps.length) return html`<main class="page"><${Hero} sm kick="MATCHES" title="SCOUTING CENTRE"><p>Opposition analysis built from recorded matches and management's scouting notes.</p><//><${Band} first><${Empty} icon="users" title="No opponents yet">Opponents appear from fixtures, results and SCOUTING notes in js/data.js.<//><//></main>`;
  const F = facts(o), S = F.scout || {}, nx = C.upcoming().find(f => (keyOf(f.opponent) || f.opponent) === o);
  const list = (a, t) => a && a.length ? html`<ul class="scl">${a.map((x, i) => html`<li key=${i}>${x}</li>`)}</ul>` : html`<p class="nrc">${t}</p>`;
  const card = (t, body) => html`<section class="panel pad an"><h3>${t}</h3>${body}</section>`;
  return html`<main class="page"><${Hero} sm kick="MATCHES" title="SCOUTING CENTRE"><p>Know the opponent: results against Chelsea, their shape, key players and management's notes. Only recorded information is shown.</p><//>
    <${Band} first>
      <div class="scbar" role="tablist" aria-label="Opponents">${opps.map(([k, n]) => html`<button key=${k} role="tab" aria-selected=${o === k} class=${"scopp" + (o === k ? " on" : "")} onClick=${() => pick(k)}>${CLUBS[k] && CLUBS[k].img ? html`<img src=${CLUBS[k].img} alt=""/>` : ""}${n}</button>`)}</div>
      <div class="schead">${CLUBS[o] && CLUBS[o].img ? html`<img src=${CLUBS[o].img} alt=""/>` : ""}<div><h2>${cn(o)}</h2><p class="muted">${nx ? `Next meeting: ${vs(nx)} · ${fmtD(nx.t)} ${fmtT(nx.t)}` : "No upcoming meeting scheduled"}${F.them ? ` · ${F.them}${["", "st", "nd", "rd"][F.them] || "th"} in the table` : ""}</p></div>
        <div class="btns">${nx && html`<a class="btn sm o" href="#programme">Programme</a>`}<a class="btn sm o" href="#tactics">Tactical lab</a></div></div>
      <div class="angrid">
        ${card("Head to head", F.h2h.length ? html`<p><b>${F.rec(F.h2h).W}W ${F.rec(F.h2h).D}D ${F.rec(F.h2h).L}L</b> · goals ${F.rec(F.h2h).gf}–${F.rec(F.h2h).ga}</p><ul class="anl">${F.h2h.map((r, i) => html`<li key=${i}><span>${r.date} · ${r.comp || ""}</span><b>${C.resultOf(r)} ${r.for}–${r.against}</b></li>`)}</ul>` : html`<p class="nrc">No previous recorded meetings.</p>`)}
        ${card("Their recent form", S.form ? html`<p class="form">${String(S.form).toUpperCase().split("").filter(c => /[WDL]/.test(c)).slice(-5).map((c, i) => html`<span key=${i} class=${"res " + c}>${c}</span>`)}</p><p class="muted small">From management's scouting (latest last).</p>` : html`<p class="nrc">Not recorded. Only their results against Chelsea are known.</p>`)}
        ${card("Preferred formation", S.formation ? html`<p class="scf">${S.formation}</p>` : html`<p class="nrc">Not recorded.</p>`)}
        ${card("Key players", list(S.keyPlayers, "Not recorded."))}
        ${card("Squad", list(S.squad, "Squad not recorded."))}
        ${card("Strengths", list(S.strengths, "Not recorded."))}
        ${card("Weaknesses", list(S.weaknesses, "Not recorded."))}
        ${card("Tactical observations", S.notes ? html`<p>${S.notes}</p>` : html`<p class="nrc">No observations recorded.</p>`)}
        ${card("Match preparation", html`${S.prep ? html`<p>${S.prep}</p>` : html`<p class="nrc">No preparation notes yet.</p>`}<${PrivateReports} opp=${o}/>`)}
      </div>
    <//></main>`;
}
PAGES.scouting = Scouting;

/* ================= 9. Competition tools ================= */
const left = t => { const ms = +new Date(t) - Date.now(); if (isNaN(ms)) return ""; if (ms <= 0) return "passed"; const d = Math.floor(ms / 864e5), h = Math.floor(ms % 864e5 / 36e5), m = Math.floor(ms % 36e5 / 6e4); return d ? `${d}d ${h}h` : h ? `${h}h ${m}m` : `${m}m`; };
function useTick(ms) { const [, s] = useState(0); useEffect(() => { const i = setInterval(() => document.visibilityState === "visible" && s(x => x + 1), ms); return () => clearInterval(i); }, []); }
function Bracket({ c }) {
  const rounds = c.rounds || [], [step, setStep] = useState(rounds.length), anim = C.fxOn();
  const play = () => { setStep(0); let i = 0; const t = setInterval(() => { i++; setStep(i); if (i >= rounds.length) clearInterval(t); }, 900); };
  if (!rounds.length) return html`<p class="nrc">No bracket recorded for this competition.</p>`;
  const team = (k, w, sc) => html`<div class=${"bt" + (w ? " win" : "") + ((keyOf(k) || k) === "chelsea" ? " us" : "")}>${CLUBS[keyOf(k)] && CLUBS[keyOf(k)].img ? html`<img src=${CLUBS[keyOf(k)].img} alt=""/>` : html`<i></i>`}<span>${cn(k)}</span><b>${sc ?? ""}</b></div>`;
  return html`<div class="brk-ctl"><button class="btn sm o" onClick=${play} disabled=${!anim}>▶ Play the tournament</button>${!anim && html`<small class="muted">Animation is off (effects setting)</small>`}</div>
    <div class="brk" role="list" aria-label="Tournament bracket">${rounds.map((r, i) => html`<div key=${i} role="listitem" class=${"brr" + (i < step ? " on" : "")} style=${{ "--d": i * .15 + "s" }}><h4>${r.name}</h4>
      ${(r.matches || []).map((m, j) => { const done = m.hs != null && m.as != null, hw = done && m.hs > m.as, aw = done && m.as > m.hs;
        return html`<div key=${j} class="brm">${team(m.home, hw || (m.winner && m.winner === m.home), m.hs)}${team(m.away, aw || (m.winner && m.winner === m.away), m.as)}<small class="muted">${m.date || ""}${!done ? " · to be played" : ""}</small></div>`; })}</div>`)}</div>`;
}
function Calc({ table, spots }) { // qualification calculator — hypothetical, separate from the official table
  const [n, setN] = useState(3), [pw, setPw] = useState(3);
  const us = table.find(r => low(r.team) === low(TEAM.name)); if (!us || !spots) return html`<p class="nrc">${!spots ? "No qualification spots set for this competition." : "Chelsea isn't in this table."}</p>`;
  const rivals = table.filter(r => r !== us), maxR = rivals.map(r => +r.pts + pw * n).sort((a, b) => b - a), curR = rivals.map(r => +r.pts).sort((a, b) => b - a);
  const safeAt = (maxR[spots - 1] ?? -1) + 1, need = Math.max(0, safeAt - us.pts), ourMax = +us.pts + pw * n;
  const out = ourMax < (curR[spots - 1] ?? -1), sure = us.pts >= safeAt;
  return html`<div class="calc"><div class="anctl"><label class="fl"><span>Games left (each team)</span><input type="number" min="0" max="40" value=${n} onInput=${e => setN(Math.max(0, Math.min(40, +e.target.value || 0)))}/></label>
      <label class="fl"><span>Points for a win</span><input type="number" min="1" max="5" value=${pw} onInput=${e => setPw(Math.max(1, Math.min(5, +e.target.value || 3)))}/></label></div>
    <p class=${"emready " + (sure ? "ready" : out ? "short" : "thin")}><b>${sure ? "Qualification guaranteed" : out ? "Can no longer reach the top " + spots : need <= pw * n ? `Needs ${need} more point${need === 1 ? "" : "s"} to be certain of the top ${spots}` : `Can't be certain any more — needs results elsewhere`}</b></p>
    <p class="muted small">Chelsea: ${us.pts} pts now, ${ourMax} at most. Worst case assumes every rival wins all ${n} remaining game${n === 1 ? "" : "s"}. A calculation, not an official standing.</p></div>`;
}
function Sim({ table }) {
  const [add, setAdd] = useState({}), set = (t, k, v) => setAdd({ ...add, [t]: { ...(add[t] || {}), [k]: Math.max(0, Math.min(40, +v || 0)) } });
  const proj = table.map(r => { const a = add[r.team] || {}; return { ...r, sim: +r.pts + 3 * (a.w || 0) + (a.d || 0) }; }).sort((a, b) => b.sim - a.sim);
  return html`<div class="sim"><p class="nwnote"><b>Simulation only.</b> Enter imagined wins/draws for the rest of the season. This projection never changes the official table.</p>
    <table class="ant"><thead><tr><th>Team</th><th>Now</th><th>+W</th><th>+D</th><th>Projected</th></tr></thead><tbody>${table.map(r => html`<tr key=${r.team}><td>${r.team}</td><td>${r.pts}</td>
      <td><input aria-label=${"Extra wins for " + r.team} class="simin" type="number" min="0" max="40" value=${(add[r.team] || {}).w || 0} onInput=${e => set(r.team, "w", e.target.value)}/></td>
      <td><input aria-label=${"Extra draws for " + r.team} class="simin" type="number" min="0" max="40" value=${(add[r.team] || {}).d || 0} onInput=${e => set(r.team, "d", e.target.value)}/></td><td><b>${+r.pts + 3 * ((add[r.team] || {}).w || 0) + ((add[r.team] || {}).d || 0)}</b></td></tr>`)}</tbody></table>
    <h4>Projected order (hypothetical)</h4><ol class="anl">${proj.map(r => html`<li key=${r.team}><span>${r.team}</span><b>${r.sim} pts</b></li>`)}</ol><button class="btn sm o" onClick=${() => setAdd({})}>Reset simulation</button></div>`;
}
function Draw({ draw }) {
  const [n, setN] = useState(0); if (!draw || !draw.length) return html`<p class="nrc">No draw recorded.</p>`;
  return html`<div class="drw"><div class="btns"><button class="btn sm mag" disabled=${n >= draw.length} onClick=${() => { setN(n + 1); C.sfx && C.sfx("reveal"); }}>Reveal next tie (${n}/${draw.length})</button><button class="btn sm o" onClick=${() => setN(draw.length)}>Show all</button><button class="btn sm o" onClick=${() => setN(0)}>Reset</button></div>
    <ol class="drl" aria-live="polite">${draw.slice(0, n).map((d, i) => html`<li key=${i} class="drt"><small>${d.round || ""}</small><span>${cn(d.home)}</span><em>vs</em><span>${cn(d.away)}</span></li>`)}</ol></div>`;
}
function Competitions() {
  useTick(30000);
  const comps = D.COMPETITIONS || [], [ci, setCi] = useState(0), c = comps[ci];
  const table = C.STANDINGS.slice().sort((a, b) => a.pos - b.pos), spots = c && c.playoff ? +c.playoff.spots : 0;
  const reg = { registered: ["ready", "Registered"], open: ["thin", "Registration open"], closed: ["short", "Registration closed"], "not-registered": ["short", "Not registered"] };
  const card = (t, body) => html`<section class="panel pad an"><h3>${t}</h3>${body}</section>`;
  return html`<main class="page"><${Hero} sm kick="MATCHES" title="COMPETITIONS"><p>Brackets, qualification, registration, rules, draws and transfer windows for every competition Chelsea plays in.</p><//>
    <${Band} first>
      ${!comps.length ? html`<${Empty} icon="cal" title="No competitions recorded">Add competitions (bracket, rules, deadlines, transfer window) to COMPETITIONS in js/data.js, or publish them online.<//>` : html`
      <div class="tabs" role="tablist" aria-label="Competitions">${comps.map((x, i) => html`<button key=${i} role="tab" class="tab" aria-selected=${ci === i} aria-pressed=${ci === i} onClick=${() => setCi(i)}>${x.name}${x.season ? " " + x.season : ""}</button>`)}</div>
      ${card("Knockout bracket", html`<${Bracket} key=${ci} c=${c}/>`)}
      <div class="angrid">
        ${card("Registration", c.registration ? html`<p class=${"emready " + (reg[c.registration.status] || ["thin"])[0]}><b>${(reg[c.registration.status] || ["", c.registration.status])[1]}</b>${c.registration.deadline ? html`<span>Deadline ${fmtD(new Date(c.registration.deadline))} · ${left(c.registration.deadline)}</span>` : ""}</p>${c.registration.note ? html`<p class="muted small">${c.registration.note}</p>` : ""}` : html`<p class="nrc">Not recorded.</p>`)}
        ${card("Transfer window", c.transferWindow ? (() => { const o = new Date(c.transferWindow.opens), cl = new Date(c.transferWindow.closes), now = Date.now(), st = now < o ? "opens" : now < cl ? "open" : "closed";
          return html`<p class="twc">${st === "opens" ? html`Opens in <b>${left(o)}</b>` : st === "open" ? html`<b class="okc">Open</b> · closes in <b>${left(cl)}</b>` : html`<b class="warn2">Closed</b>`}</p><p class="muted small">${fmtD(o)} → ${fmtD(cl)}</p>`; })() : html`<p class="nrc">No window recorded.</p>`)}
        ${card("Deadlines", (c.deadlines || []).length ? html`<ul class="anl">${c.deadlines.map((d, i) => html`<li key=${i}><span>${d.title}</span><b>${fmtD(new Date(d.date))} · ${left(d.date)}</b></li>`)}</ul>` : html`<p class="nrc">None recorded.</p>`)}
        ${card("Draw", html`<${Draw} key=${ci} draw=${c.draw}/>`)}
      </div>
      ${card("Playoff qualification", table.length ? html`<table class="ant"><thead><tr><th>#</th><th>Team</th><th>Pts</th><th></th></tr></thead><tbody>${table.map((r, i) => html`<tr key=${r.team} class=${(i < spots ? "qz" : "") + (low(r.team) === low(TEAM.name) ? " usr" : "")}><td>${r.pos}</td><td>${r.team}</td><td>${r.pts}</td><td>${i < spots ? "Qualifying" : ""}</td></tr>`)}</tbody></table>
        <h4>Qualification calculator</h4><${Calc} table=${table} spots=${spots}/>` : html`<p class="nrc">No league table recorded.</p>`)}
      ${table.length ? card("Season simulator", html`<${Sim} table=${table}/>`) : ""}
      ${card("Rulebook", c.rules ? html`<div class="rules">${String(c.rules).split(/\n\s*\n/).map((p, i) => html`<p key=${i}>${p}</p>`)}</div>` : html`<p class="nrc">No rulebook recorded.</p>`)}`}
      <div class="angrid">
        ${card("Transfer shortlist", (D.SHORTLIST || []).length ? html`<ul class="anl">${D.SHORTLIST.map((x, i) => html`<li key=${i}><span>${x.name}${x.note ? html`<br/><small class="muted">${x.note}</small>` : ""}</span><b>${(C.POS[x.pos] || {}).one || x.pos || ""}</b></li>`)}</ul>` : html`<p class="nrc">No public shortlist.</p>`)}
        ${card("Free agents", (D.FREE_AGENTS || []).length ? html`<ul class="anl">${D.FREE_AGENTS.map((x, i) => html`<li key=${i}><span>${x.name}<br/><small class="muted">${x.source || ""}${x.date ? " · " + x.date : ""}</small></span><b>${(C.POS[x.pos] || {}).one || x.pos || ""}</b></li>`)}</ul>` : html`<p class="nrc">No free agents listed. Only players who are publicly free agents are shown here.</p>`)}
      </div>
    <//></main>`;
}
PAGES.competitions = Competitions;

/* ================= 14. Match replay centre ================= */
const season = r => r.season || ((/\bS\d+\b/i.exec(r.comp || "") || [""])[0].toUpperCase()) || "Season not recorded";
function GoalReplay({ g }) { // animates ONLY recorded positions; interpolates between recorded samples
  const R = g.replay, ball = (R && R.ball) || [], pl = (R && R.players) || {}, T = Math.max(0, ...ball.map(b => b[0]), ...Object.values(pl).flat().map(p => p[0]));
  const [t, setT] = useState(0), [run, setRun] = useState(false);
  useEffect(() => { if (!run) return; let raf, t0 = performance.now() - t * 1000; const f = n => { const s = (n - t0) / 1000; if (s >= T) { setT(T); setRun(false); return; } setT(s); raf = requestAnimationFrame(f); }; raf = requestAnimationFrame(f); return () => cancelAnimationFrame(raf); }, [run]);
  const at = (tr, s) => { if (!tr.length) return null; if (s <= tr[0][0]) return tr[0]; for (let i = 1; i < tr.length; i++) if (s <= tr[i][0]) { const a = tr[i - 1], b = tr[i], k = (s - a[0]) / ((b[0] - a[0]) || 1); return [s, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; } return tr[tr.length - 1]; };
  if (ball.length < 2) return html`<p class="nrc">No recorded ball positions for this goal, so there's no 2D replay. Positions are never invented.</p>`;
  const b = at(ball, t);
  return html`<div class="grp"><svg viewBox="0 0 100 150" class="mini" role="img" aria-label=${`2D replay of ${g.scorer}'s goal from recorded positions`}><rect width="100" height="150" class="pg"/><line x1="0" y1="75" x2="100" y2="75" class="pl"/><circle cx="50" cy="75" r="12" class="pl"/><rect x="25" y="0" width="50" height="22" class="pl"/><rect x="25" y="128" width="50" height="22" class="pl"/>
      <polyline points=${ball.filter(p => p[0] <= t).map(p => `${p[1]},${150 - p[2] * 1.5}`).join(" ")} class="gtrail"/>
      ${Object.entries(pl).map(([n, tr]) => { const p = at(tr, t); return p && html`<g key=${n}><circle cx=${p[1]} cy=${150 - p[2] * 1.5} r="3.2" class=${n === g.scorer ? "gps" : "gpp"}/><text x=${p[1]} y=${150 - p[2] * 1.5 - 5} class="gpt" text-anchor="middle">${n}</text></g>`; })}
      <circle cx=${b[1]} cy=${150 - b[2] * 1.5} r="2" class="gball"/></svg>
    <div class="btns"><button class="btn sm mag" onClick=${() => { if (t >= T) setT(0); setRun(!run); }}>${run ? "Pause" : t >= T && t > 0 ? "Replay" : "▶ Play"}</button><input type="range" min="0" max=${T} step="0.05" value=${t} aria-label="Replay position" onInput=${e => { setRun(false); setT(+e.target.value); }}/></div>
    <p class="muted small">Animated from ${ball.length} recorded ball positions${Object.keys(pl).length ? ` and ${Object.keys(pl).length} players' recorded positions` : ""}.</p></div>`;
}
function Replays() {
  const rs = C.sortedResults(), comps = [...new Set(rs.map(r => r.comp).filter(Boolean))], seasons = [...new Set(rs.map(season))];
  const [comp, setComp] = useState("all"), [ss, setSs] = useState("all"), [open, setOpen] = useState(null);
  const vids = r => (D.MEDIA || []).filter(m => m.match === r.date && safe(m.url));
  const list = rs.filter(r => (comp === "all" || r.comp === comp) && (ss === "all" || season(r) === ss));
  const rep = r => (D.REPORTS || []).find(x => x.date === r.date && (keyOf(x.opponent) || x.opponent) === (keyOf(r.opponent) || r.opponent));
  const link = (u, t) => safe(u) ? html`<a class="btn sm o" href=${safe(u)} target="_blank" rel="noopener noreferrer" data-video="1">${t} ↗</a>` : "";
  return html`<main class="page"><${Hero} sm kick="MATCHES" title="REPLAY CENTRE"><p>Every recorded match: recordings, highlights, goals, saves, screenshots, commentary and reports, with 2D goal replays where real positional data exists.</p><//>
    <${Band} first>${!rs.length ? html`<${Empty} icon="play" title="No matches recorded">Results (with optional video, highlights, screenshots and commentary) appear here automatically.<//>` : html`
      <div class="anctl">${comps.length > 1 && html`<label class="fl"><span>Competition</span><select value=${comp} onChange=${e => setComp(e.target.value)}><option value="all">All</option>${comps.map(c => html`<option key=${c}>${c}</option>`)}</select></label>`}
        ${seasons.length > 1 && html`<label class="fl"><span>Season</span><select value=${ss} onChange=${e => setSs(e.target.value)}><option value="all">All</option>${seasons.map(c => html`<option key=${c}>${c}</option>`)}</select></label>`}</div>
      ${list.map((r, i) => { const k = r.date + r.opponent, o = open === k, v = vids(r), R = rep(r), gl = r.goals || [];
        return html`<section key=${k} class="panel rpl"><button class="rplh" aria-expanded=${o} onClick=${() => setOpen(o ? null : k)}><span class=${"res " + C.resultOf(r)}>${C.resultOf(r)}</span><b>${vs(r)} ${r.home === false ? `${r.against}–${r.for}` : `${r.for}–${r.against}`}</b><small class="muted">${r.date} · ${r.comp || ""} · ${season(r)}</small>
            <span class="rplm">${(r.video || v.some(m => m.category === "full-match")) ? "🎥" : ""}${(r.highlights || v.length) ? "▶" : ""}${(r.screenshots || []).length ? "🖼" : ""}${R || r.report ? "📝" : ""}</span></button>
          ${o && html`<div class="rplb">
            <div class="btns">${link(r.video, "Full match")}${link(r.highlights, "Highlights")}${v.map(m => html`<span key=${m.id || m.url}>${link(m.url, m.title)}</span>`)}${!r.video && !r.highlights && !v.length ? html`<span class="nrc">No recordings or highlights linked.</span>` : ""}</div>
            <div class="angrid">
              <section class="an"><h3>Goals</h3>${gl.length ? gl.map((g, j) => html`<details key=${j} class="rplg"><summary>⚽ ${g.min != null ? g.min + "' " : ""}${g.scorer}${g.assist ? ` (assist ${g.assist})` : ""}</summary><${GoalReplay} g=${g}/></details>`) : html`<p class="nrc">No goals recorded.</p>`}</section>
              <section class="an"><h3>Saves</h3>${r.saves ? html`<ul class="anl">${Object.entries(r.saves).map(([n, s]) => html`<li key=${n}><span>${n}</span><b>${s}</b></li>`)}</ul>` : html`<p class="nrc">No saves recorded.</p>`}</section>
              <section class="an"><h3>Commentary</h3>${r.commentary ? html`<p>${r.commentary}</p>` : (r.events || []).some(e => e.text) ? html`<ul class="scl">${r.events.filter(e => e.text).map((e, j) => html`<li key=${j}>${e.min}' ${e.text}</li>`)}</ul>` : html`<p class="nrc">No commentary recorded.</p>`}</section>
              <section class="an"><h3>Match report</h3>${R ? html`<pre class="rptx">${R.text}</pre>` : r.report ? html`<p>${r.report}</p>` : html`<p class="nrc">No report yet. <a href="#reports">Write one →</a></p>`}</section>
            </div>
            ${(r.screenshots || []).length ? html`<h3>Screenshots</h3><div class="rpls">${r.screenshots.filter(x => /^(assets\/|https:\/\/)/.test(x.src || "")).map((x, j) => html`<figure key=${j}><img src=${x.src} alt=${x.caption || "Match screenshot"} loading="lazy"/>${x.caption ? html`<figcaption>${x.caption}</figcaption>` : ""}</figure>`)}</div>` : ""}</div>`}</section>`; })}
      ${!list.length && html`<p class="nrc">No matches for these filters.</p>`}`}
    <//></main>`;
}
PAGES.replays = Replays;

/* ================= 11. Broadcast overlays (OBS) + commentator panel ================= */
const LIVE_CH = "cfc-live"; // same-browser channel: panel → overlay instantly (screen share / OBS window capture)
const crestImg = k => { const c = C.CLUBS[k]; return c && c.img ? c.img : null; };
const BadgeX = ({ k, name, cls }) => { const im = crestImg(k); return html`<span class=${"obadge " + (cls || "")}>${im ? html`<img src=${im} alt=""/>` : html`<b>${(name || "?").slice(0, 3).toUpperCase()}</b>`}</span>`; };
const clockSec = (ck, now) => !ck ? null : Math.max(0, (ck.base || 0) + (ck.running && ck.start ? (now - ck.start) / 1000 : 0));
const mmss = t => t == null ? "" : `${String(Math.floor(t / 60)).padStart(2, "0")}:${String(Math.floor(t % 60)).padStart(2, "0")}`;
const okCue = c => c && ["lineup", "halftime", "fulltime", "potm", "countdown", "none"].includes(c.type) ? c : { type: "none", at: 0 };
function useLiveFeed() { // newest of: published (Supabase / data.js) and same-browser panel
  const pub = C.useLive().live, [loc, setLoc] = useState(() => { try { const d = JSON.parse(localStorage.getItem("cfc:commdraft")); return d && Date.now() - (d.ts || 0) < 12 * 3600e3 ? C.cleanLive(d) : null; } catch (e) { return null; } });
  useEffect(() => { let bc; try { bc = new BroadcastChannel(LIVE_CH); bc.onmessage = e => e.data && e.data.live && setLoc(C.cleanLive(e.data.live)); } catch (x) {} return () => bc && bc.close(); }, []);
  return loc && (loc.ts || 0) >= (pub.ts || 0) ? loc : pub;
}
function useNow(on = true) { const [n, setN] = useState(Date.now()); useEffect(() => { if (!on) return; const t = setInterval(() => setN(Date.now()), 500); return () => clearInterval(t); }, [on]); return n; }
const EVG = { goal: "GOAL", pen: "PENALTY GOAL", own: "OWN GOAL", yellow: "YELLOW CARD", red: "RED CARD", sub: "SUBSTITUTION" };
function Overlay() {
  const q = new URLSearchParams((location.hash.split("~")[1] || "")), layout = ["bar", "box", "minimal", "full"].includes(q.get("layout")) ? q.get("layout") : "bar";
  const bg = ["transparent", "green", "dark"].includes(q.get("bg")) ? q.get("bg") : "transparent", showScore = q.get("score") !== "0", scale = Math.max(.5, Math.min(2, +q.get("scale") || 1));
  const L = useLiveFeed(), now = useNow(), cue = okCue(L.cue), opp = C.clubName(L.opponent) || "Opponent", oppK = L.opponentBadge || L.opponent;
  const [pop, setPop] = useState(null), seen = useRef(null), [cueOn, setCueOn] = useState(null), cueSeen = useRef(null);
  useEffect(() => { const evs = L.events || [], n = evs.length; if (seen.current == null) { seen.current = n; return; } if (n > seen.current) { const e = evs[n - 1]; if (EVG[e.type]) { setPop({ e, k: Date.now() }); } } seen.current = n; }, [L.events]);
  useEffect(() => { if (!pop) return; const t = setTimeout(() => setPop(null), pop.e.type === "goal" && pop.e.assist ? 9000 : 6500); return () => clearTimeout(t); }, [pop]);
  useEffect(() => { if (cueSeen.current == null) { cueSeen.current = cue.at; if (cue.type !== "none" && Date.now() - cue.at < 60000) setCueOn(cue); return; } if (cue.at !== cueSeen.current) { cueSeen.current = cue.at; setCueOn(cue.type === "none" ? null : cue); } }, [cue.at, cue.type]);
  useEffect(() => { if (!cueOn || !["lineup", "potm"].includes(cueOn.type)) return; const t = setTimeout(() => setCueOn(null), 14000); return () => clearTimeout(t); }, [cueOn]);
  const us = L.home !== false, t = clockSec(L.clock, now), lu = C.D.LINEUP || {}, lay = lu.formation && C.FORMATIONS[lu.formation] ? (() => { let k = 0; return C.FORMATIONS[lu.formation].map(line => line.map(pos => ({ pos, name: (lu.xi || [])[k++] }))).reverse(); })() : null;
  const sb = showScore && html`<div class=${"osb " + layout}><${BadgeX} k="chelsea" name="CHE" cls="spin"/><span class="otn">${us ? C.TEAM.short || "CHE" : opp.slice(0, 3).toUpperCase()}</span>
      <span class="osc"><b>${us ? L.score[0] : L.score[1]}</b><i>–</i><b>${us ? L.score[1] : L.score[0]}</b></span><span class="otn">${us ? opp.slice(0, 3).toUpperCase() : C.TEAM.short || "CHE"}</span><${BadgeX} k=${oppK} name=${opp} cls="spin"/>
      <span class="ost">${L.status === "live" ? (t != null ? mmss(t) : "LIVE") : L.status === "halftime" ? "HT" : L.status === "fulltime" ? "FT" : "PRE"}</span>${layout !== "minimal" && L.comp ? html`<span class="ocomp">${L.comp}</span>` : ""}</div>`;
  const e = pop && pop.e, who = e && (e.player || (e.team === "them" ? opp : ""));
  return html`<div class=${"ovroot bg-" + bg + " lay-" + layout} style=${{ "--os": scale }} aria-live="polite">
    ${layout === "full" ? html`<div class="ofull"><div class="ofh"><${BadgeX} k="chelsea" name="CHE" cls="big spin"/><div><b class="ofs">${L.score[0]} – ${L.score[1]}</b><p>${C.TEAM.name} v ${opp}</p><small>${L.comp || ""} · ${L.status === "live" ? (t != null ? mmss(t) : "LIVE") : ({ upcoming: "Kick-off soon", halftime: "Half-time", fulltime: "Full-time" }[L.status] || "")}</small></div><${BadgeX} k=${oppK} name=${opp} cls="big spin"/></div>
      <ol class="ofe">${(L.events || []).slice(-8).map((x, i) => html`<li key=${i} class=${x.team}><b>${x.min}'</b> ${(C.EV[x.type] || C.EV.note)[0]} ${x.type === "sub" ? `${x.player} ⇄ ${x.out}` : x.player || (x.team === "them" ? opp : "")}${x.assist ? html` <small>(${x.assist})</small>` : ""}</li>`)}</ol></div>` : sb}
    ${e && html`<div key=${pop.k} class=${"opop t-" + e.type + " " + e.team}><small>${EVG[e.type]}${e.min ? " · " + e.min + "'" : ""}</small>
      ${e.type === "sub" ? html`<b><span class="in">▲ ${e.player}</span> <span class="out">▼ ${e.out}</span></b>` : html`<b>${who || "—"}</b>`}
      ${["goal", "pen", "own"].includes(e.type) && e.assist ? html`<div class="oast">Assist · <b>${e.assist}</b></div>` : ""}
      ${["goal", "pen", "own"].includes(e.type) ? html`<span class="oscr">${C.TEAM.short || "CHE"} ${L.score[0]} – ${L.score[1]} ${opp.slice(0, 3).toUpperCase()}</span>` : ""}</div>`}
    ${cueOn && html`<div key=${cueOn.at} class=${"ocue c-" + cueOn.type}>
      ${cueOn.type === "lineup" ? html`<div class="olu"><small>STARTING 7 · ${lu.formation || ""}</small>${lay ? lay.map((row, i) => html`<div key=${i} class="olr">${row.map((sl, j) => html`<span key=${j} style=${{ animationDelay: (i * 3 + j) * 120 + "ms" }}><i>${sl.pos || ""}</i>${sl.name || "TBC"}</span>`)}</div>`) : html`<p>No official lineup published</p>`}</div>`
      : cueOn.type === "potm" ? html`<div class="opotm"><small>PLAYER OF THE MATCH</small><b>${L.potm || "To be announced"}</b>${C.byName[L.potm] && C.byName[L.potm].photo ? html`<img src=${C.byName[L.potm].photo} alt=""/>` : ""}</div>`
      : cueOn.type === "countdown" ? html`<div class="ocd"><small>KICK-OFF IN</small><b>${L.kickoff && C.toDate(L.kickoff) ? (() => { const s = Math.max(0, (C.toDate(L.kickoff) - now) / 1000); return s >= 3600 ? Math.floor(s / 3600) + "h " + mmss(s % 3600) : mmss(s); })() : "Soon"}</b><p>${C.TEAM.name} v ${opp}</p></div>`
      : html`<div class="oht"><small>${cueOn.type === "halftime" ? "HALF-TIME" : "FULL-TIME"}</small><b>${C.TEAM.name} ${L.score[0]} – ${L.score[1]} ${opp}</b>${(L.events || []).filter(x => ["goal", "pen", "own"].includes(x.type)).length ? html`<p>${L.events.filter(x => ["goal", "pen", "own"].includes(x.type)).map(x => `${x.player || (x.team === "them" ? opp : "")} ${x.min}'`).join(" · ")}</p>` : ""}</div>`}</div>`}
  </div>`;
}
PAGES.overlay = Overlay;

function Commentator() {
  const pubL = C.useLive().live, [L, setL0] = useState(() => { try { return C.cleanLive(JSON.parse(localStorage.getItem("cfc:commdraft")) || pubL); } catch (e) { return C.cleanLive(pubL); } });
  const [auto, setAuto] = useState(false), [busy, setBusy] = useState(false), bc = useRef(null), now = useNow(), s = C.adminSession(), canPub = s && C.adminAuth.can(["owner", "manager", "editor", "commentator"]);
  const [f, setF] = useState({ team: "us", player: "", assist: "", out: "", type: "goal" });
  useEffect(() => { try { bc.current = new BroadcastChannel(LIVE_CH); } catch (e) {} return () => bc.current && bc.current.close(); }, []);
  const publish = async n => { setBusy(true); try { await C.adminAuth.publish("cfc_site", { key: "live", updated_by: s.user, updated_at: new Date().toISOString(), data: n }, "commentator update"); } catch (e) { C.toast(e.message, true); setAuto(false); } setBusy(false); };
  const set = (patch) => { const n = C.cleanLive({ ...L, ...patch, ts: Date.now() }); n.cue = okCue(patch.cue || L.cue); n.clock = patch.clock !== undefined ? patch.clock : L.clock; n.ts = Date.now(); setL0(n);
    try { localStorage.setItem("cfc:commdraft", JSON.stringify(n)); } catch (e) {} bc.current && bc.current.postMessage({ live: n }); if (auto && canPub) publish(n); };
  const t = clockSec(L.clock, now), min = t == null ? 0 : Math.floor(t / 60) + 1;
  const clockGo = () => set({ clock: L.clock && L.clock.running ? { base: clockSec(L.clock, Date.now()), running: false } : { base: (L.clock && L.clock.base) || 0, start: Date.now(), running: true } });
  const addEv = () => { const e = { min, type: f.type, team: f.team, player: f.player, assist: ["goal", "pen"].includes(f.type) ? f.assist : "", out: f.type === "sub" ? f.out : "", text: "" };
    const sc = [...L.score]; if (["goal", "pen", "own"].includes(f.type)) { const ours = f.type === "own" ? f.team === "them" : f.team === "us"; sc[ours ? 0 : 1]++; }
    set({ events: [...L.events, e], score: sc }); setF({ ...f, player: "", assist: "", out: "" }); };
  const undo = () => { const e = L.events[L.events.length - 1]; if (!e) return; const sc = [...L.score]; if (["goal", "pen", "own"].includes(e.type)) { const ours = e.type === "own" ? e.team === "them" : e.team === "us"; sc[ours ? 0 : 1] = Math.max(0, sc[ours ? 0 : 1] - 1); } set({ events: L.events.slice(0, -1), score: sc }); };
  const pl = C.PLAYERS.map(p => p.name), opts = a => html`<option value="">—</option>${a.map(n => html`<option key=${n}>${n}</option>`)}`, cue = c => set({ cue: { type: c, at: Date.now() } });
  return html`<main class="page"><${Hero} sm kick="BROADCAST" title="COMMENTATOR PANEL"><p>Run the live match: clock, score, events and on-screen graphics. Overlays open in this browser update instantly; signed-in commentators can also publish live to everyone.</p><//>
    <${Band} first><div class="cmgrid">
      <section class="panel cm"><h3>Match</h3><div class="fg"><label class="fl"><span>Opponent (club key or name)</span><input value=${L.opponent} onChange=${e => set({ opponent: e.target.value.slice(0, 60) })}/></label>
        <label class="fl"><span>Competition</span><input value=${L.comp} onChange=${e => set({ comp: e.target.value.slice(0, 60) })}/></label><label class="fl"><span>Kick-off</span><input type="datetime-local" value=${(L.kickoff || "").slice(0, 16)} onChange=${e => set({ kickoff: e.target.value })}/></label>
        <label class="fl chk"><input type="checkbox" checked=${L.active} onChange=${e => set({ active: e.target.checked })}/> Match is live on the site</label></div>
        <div class="btns">${[["upcoming", "Pre-match"], ["live", "Live"], ["halftime", "Half-time"], ["fulltime", "Full-time"]].map(([k, t2]) => html`<button key=${k} class=${"btn sm " + (L.status === k ? "mag" : "o")} onClick=${() => set({ status: k })}>${t2}</button>`)}</div></section>
      <section class="panel cm"><h3>Clock & score</h3><div class="cmclk"><b>${mmss(t || 0)}</b><button class="btn sm mag" onClick=${clockGo}>${L.clock && L.clock.running ? "Pause clock" : "Start clock"}</button><button class="btn sm o" onClick=${() => set({ clock: null })}>Reset</button></div>
        <div class="cmsc">${[0, 1].map(i => html`<div key=${i}><small>${i ? C.clubName(L.opponent) || "Opponent" : C.TEAM.name}</small><div class="btns"><button class="btn sm o" aria-label="Minus one" onClick=${() => set({ score: L.score.map((v, j) => j === i ? Math.max(0, v - 1) : v) })}>−</button><b>${L.score[i]}</b><button class="btn sm o" aria-label="Plus one" onClick=${() => set({ score: L.score.map((v, j) => j === i ? v + 1 : v) })}>+</button></div></div>`)}</div></section>
      <section class="panel cm"><h3>Add event (${min}')</h3><div class="fg"><label class="fl"><span>Type</span><select value=${f.type} onChange=${e => setF({ ...f, type: e.target.value })}>${Object.entries(EVG).map(([k, v]) => html`<option key=${k} value=${k}>${v}</option>`)}</select></label>
        <label class="fl"><span>Team</span><select value=${f.team} onChange=${e => setF({ ...f, team: e.target.value })}><option value="us">${C.TEAM.name}</option><option value="them">Opponent</option></select></label>
        <label class="fl"><span>${f.type === "sub" ? "Player on" : "Player"}</span>${f.team === "us" ? html`<select value=${f.player} onChange=${e => setF({ ...f, player: e.target.value })}>${opts(pl)}</select>` : html`<input value=${f.player} onInput=${e => setF({ ...f, player: e.target.value.slice(0, 40) })}/>`}</label>
        ${["goal", "pen"].includes(f.type) && html`<label class="fl"><span>Assist</span>${f.team === "us" ? html`<select value=${f.assist} onChange=${e => setF({ ...f, assist: e.target.value })}>${opts(pl)}</select>` : html`<input value=${f.assist} onInput=${e => setF({ ...f, assist: e.target.value.slice(0, 40) })}/>`}</label>`}
        ${f.type === "sub" && html`<label class="fl"><span>Player off</span>${f.team === "us" ? html`<select value=${f.out} onChange=${e => setF({ ...f, out: e.target.value })}>${opts(pl)}</select>` : html`<input value=${f.out} onInput=${e => setF({ ...f, out: e.target.value.slice(0, 40) })}/>`}</label>`}</div>
        <div class="btns"><button class="btn sm mag" onClick=${addEv}>Add ${EVG[f.type].toLowerCase()}</button><button class="btn sm o" disabled=${!L.events.length} onClick=${undo}>Undo last</button></div>
        <ol class="cmev">${L.events.slice(-6).map((e, i) => html`<li key=${i}>${e.min}' ${(C.EV[e.type] || C.EV.note)[0]} ${e.type === "sub" ? e.player + " ⇄ " + e.out : e.player}${e.assist ? " (" + e.assist + ")" : ""}</li>`)}</ol></section>
      <section class="panel cm"><h3>On-screen graphics</h3><div class="btns">${[["lineup", "Starting 7"], ["countdown", "Countdown"], ["halftime", "Half-time"], ["fulltime", "Full-time"], ["potm", "Player of the Match"], ["none", "Clear graphic"]].map(([k, t2]) => html`<button key=${k} class=${"btn sm " + (okCue(L.cue).type === k && k !== "none" ? "mag" : "o")} onClick=${() => cue(k)}>${t2}</button>`)}</div>
        <label class="fl"><span>Player of the Match</span><select value=${L.potm} onChange=${e => set({ potm: e.target.value })}>${opts(pl)}</select></label></section>
      <section class="panel cm"><h3>Publishing</h3>${canPub ? html`<label class="fl chk"><input type="checkbox" checked=${auto} onChange=${e => { setAuto(e.target.checked); if (e.target.checked) publish(L); }}/> Publish every change live to everyone (${s.user}, ${s.role})</label>${busy ? html`<p class="muted small">Publishing…</p>` : ""}`
        : html`<p class="muted small">${s ? `Your role (${s.role}) can't publish live.` : "Not signed in: changes only reach overlays open in this browser (fine for OBS window capture or Discord screen share from this computer)."} <a href="#admin">Admin sign-in</a></p>`}
        <p class="muted small"><a href="#broadcast-studio">Open the broadcast studio</a> to get overlay links.</p></section>
    </div><//></main>`;
}
PAGES.commentator = Commentator;

function BroadcastStudio() {
  const [o, setO] = useState({ layout: "bar", bg: "transparent", score: "1", scale: "1" }), qs = new URLSearchParams(o).toString(), url = `${location.origin}${location.pathname}#overlay~${qs}`;
  const pv = useRef(null); useEffect(() => { const el = pv.current; if (!el || typeof ResizeObserver === "undefined") return; const ro = new ResizeObserver(() => el.style.setProperty("--k", el.clientWidth / 1920)); ro.observe(el); return () => ro.disconnect(); }, []);
  const S = (k, l, opts) => html`<label class="fl"><span>${l}</span><select value=${o[k]} onChange=${e => setO({ ...o, [k]: e.target.value })}>${opts.map(([v, t]) => html`<option key=${v} value=${v}>${t}</option>`)}</select></label>`;
  return html`<main class="page"><${Hero} sm kick="BROADCAST" title="BROADCAST STUDIO"><p>Overlays for OBS and Discord screen share: scoreboard, goal / assist / substitution / card graphics, starting 7, half-time, full-time, Player of the Match and countdown, all driven from the <a href="#commentator">commentator panel</a>.</p><//>
    <${Band} first><div class="bsg"><section class="panel cm"><h3>Overlay settings</h3>
        ${S("layout", "Layout", [["bar", "Scoreboard bar (top-left)"], ["box", "Scoreboard box (top-right)"], ["minimal", "Minimal score bug"], ["full", "Full-screen presentation"]])}
        ${S("bg", "Background", [["transparent", "Transparent (OBS browser source)"], ["green", "Green screen (chroma key)"], ["dark", "Dark (Discord screen share)"]])}
        ${S("score", "Scoreboard", [["1", "Show"], ["0", "Hide (graphics only)"]])}${S("scale", "Size", [["0.75", "Small"], ["1", "Normal"], ["1.25", "Large"], ["1.5", "Extra large"]])}
        <label class="fl"><span>Overlay link</span><input readOnly value=${url} onFocus=${e => e.target.select()}/></label>
        <div class="btns"><button class="btn sm mag" onClick=${() => C.copyLink(url, "Overlay link")}>Copy overlay link</button><a class="btn sm o" href=${url} target="_blank" rel="noopener">Open overlay</a><a class="btn sm o" href="#commentator">Commentator panel</a></div></section>
      <section class="panel cm"><h3>Preview</h3><div class="bsprev" ref=${pv}><iframe title="Overlay preview" src=${"index.html#overlay~" + qs} loading="lazy"></iframe></div><p class="muted small">Preview is 1920×1080 scaled down. 7-a-side lineup graphics use the official Starting 7 and its formation.</p></section></div>
      <section class="panel cm"><h3>How to use it</h3><ol class="bshow">
        <li><b>OBS:</b> Sources → + → Browser. Paste the overlay link, width 1920, height 1080. With "Transparent" the video underneath shows through. Tick "Refresh browser when scene becomes active".</li>
        <li><b>Discord screen share:</b> choose the Dark or Green background, click Open overlay, then share that browser window in your Discord call.</li>
        <li><b>Run the match</b> in the commentator panel. On the same computer and browser, overlays update instantly. To update overlays anywhere (e.g. OBS on another PC), sign in as a commentator and turn on "Publish every change"; that needs the Supabase setup.</li>
      </ol></section><//></main>`;
}
PAGES["broadcast-studio"] = BroadcastStudio;

window.CFC_MATCH = { buildReport, printEl, facts, preview, crest, brand, drawQR, passCard, events, conflicts, ics, keyOf, ls, TZ, vs, fmtD, fmtT };
})();
