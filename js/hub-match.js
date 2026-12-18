/* Matchday hub — calendar, schedule conflicts, scouting, competitions, broadcast studio + overlays, matchday pass,
   match programme, replay centre, match reports. Loaded only when one of these pages opens. Uses real data only. */
(() => {
const C = window.CFC, { html, useState, useEffect, useRef, useMemo } = C;
const { D, CLUBS, PLAYERS, FIXTURES, RESULTS, Hero, Band, Empty, Badge } = C;
const PAGES = window.CFC_PAGES, TEAM = C.TEAM;
const ls = { get(k, d) { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };
const TZ = (() => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone; } catch (e) { return "your time zone"; } })();
const cn = k => C.clubName(k);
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

window.CFC_MATCH = { events, conflicts, ics, keyOf, ls, TZ, vs, fmtD, fmtT };
})();
