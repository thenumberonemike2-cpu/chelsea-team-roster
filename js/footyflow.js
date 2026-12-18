/* FootyFlow product section — lazy-loaded by js/app.js when a #ff… page opens.
   Everything here is either REAL (docs, downloads, parser, config validator) or clearly labelled DEMO. */
(() => {
const { html, useState, useEffect, useRef, useMemo, toast, copyLink, store, fxOn, TEAM, ffSync } = window.CFC;
const BASE = new URL("footyflow/", location.href).href;
const REL = { version: "0.1.0", date: "2026-12-18", channel: "Beta pre-release", file: "footyflow-v0.1.0.zip", size: "1.9 MB", sha: "8fede8e23b44c5967133ccae966140ca75ab64e891d4cf9625865b99b951c6fe", node: "20+" };
const DEV = "Rayisfake12/xmisex";
const INVITE = "https://discord.com/oauth2/authorize?client_id=1583341763656155178&scope=bot%20applications.commands&permissions=84992";
const AddBot = ({ big }) => html`<a class=${"ffbtn ffadd" + (big ? " ffbig" : "")} href=${INVITE} target="_blank" rel="noopener">${ICONS.discord}Add bot</a>`;
const lib = {}; const need = async n => lib[n] || (lib[n] = await import(BASE + "lib/" + n));

/* ---------- tiny markdown renderer (our own trusted docs; still escaped) ---------- */
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const KW = /\b(const|let|var|async|await|function|return|import|from|export|new|if|else|for|of|in|true|false|null|create|table|select|insert|into|values|alter|policy|on|enable|grant|to|using|where|and|or|not|exists|primary|key|text|default|do|then|begin|end|loop|foreach|array|npm|node|cp|copy|git|cd)\b/g;
function hl(code, lang) {
  let s = esc(code);
  if (["json", "js", "javascript", "html", "sql", "bash", "sh", ""].includes(lang)) {
    s = s.replace(/(&quot;[^&\n]*?&quot;|'[^'\n]*'|`[^`\n]*`)/g, '<i class="ffs">$1</i>')
      .replace(/(^|\s)(\/\/[^\n]*|#[^\n!]*|--[^\n]*)/g, (m, a, c) => /<i/.test(c) ? m : `${a}<i class="ffc">${c}</i>`)
      .replace(/\b(\d+(?:\.\d+)?)\b(?![^<]*>)/g, '<i class="ffn">$1</i>');
    s = s.split(/(<i[^>]*>.*?<\/i>)/).map(p => p.startsWith("<i") ? p : p.replace(KW, '<i class="ffk">$1</i>')).join("");
  }
  return s;
}
function inline(s) {
  return esc(s).replace(/`([^`]+)`/g, "<code>$1</code>").replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>").replace(/(^|[^*])\*([^*]+)\*/g, "$1<em>$2</em>")
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (m, t, u) => { const ext = /^https?:/.test(u); const href = ext ? u : u.endsWith(".md") ? "#ff-docs-" + docSlug(u) : u; return `<a href="${href}"${ext ? ' target="_blank" rel="noopener"' : ""}>${t}</a>`; });
}
const docSlug = u => { const f = u.split("/").pop().replace(/\.md$/, ""); return /developers\//.test(u) ? "dev-" + f : f.toLowerCase() === "changelog" ? "changelog" : f; };
const hid = t => t.toLowerCase().replace(/<[^>]+>/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
function md(src) {
  const L = src.replace(/\r/g, "").split("\n"), out = [], toc = []; let i = 0;
  while (i < L.length) {
    let l = L[i];
    if (/^```/.test(l)) { const lang = l.slice(3).trim(); const b = []; i++; while (i < L.length && !/^```/.test(L[i])) b.push(L[i++]); i++;
      out.push(`<div class="ffcode"><span class="lang">${esc(lang || "text")}</span><button class="cpy" type="button" aria-label="Copy code">Copy</button><pre><code>${hl(b.join("\n"), lang)}</code></pre></div>`); continue; }
    if (/^#{1,4} /.test(l)) { const n = l.match(/^#+/)[0].length, t = l.slice(n + 1), id = hid(t); if (n > 1 && n < 4) toc.push({ n, t: t.replace(/[*`]/g, ""), id }); out.push(`<h${n} id="${id}">${inline(t)}</h${n}>`); i++; continue; }
    if (/^> /.test(l)) { const b = []; while (i < L.length && /^> ?/.test(L[i])) b.push(L[i++].replace(/^> ?/, "")); const t = b.join(" "); const kind = /\*\*(danger|warning)/i.test(t) ? "warn" : /\*\*important/i.test(t) ? "imp" : "note"; out.push(`<aside class="ffnote ${kind}">${inline(t)}</aside>`); continue; }
    if (/^\|/.test(l)) { const rows = []; while (i < L.length && /^\|/.test(L[i])) rows.push(L[i++]); const cells = r => r.replace(/^\||\|$/g, "").split(/(?<!\\)\|/).map(c => c.trim().replace(/\\\|/g, "|"));
      const head = cells(rows[0]), body = rows.slice(2).map(cells);
      out.push(`<div class="fftable"><table><thead><tr>${head.map(h => `<th>${inline(h)}</th>`).join("")}</tr></thead><tbody>${body.map(r => `<tr>${r.map(c => `<td>${inline(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`); continue; }
    if (/^\s*([-*]|\d+\.) /.test(l)) { const ord = /^\s*\d+\./.test(l), items = []; while (i < L.length && /^\s*([-*]|\d+\.) /.test(L[i])) { let it = L[i++].replace(/^\s*([-*]|\d+\.) /, ""); while (i < L.length && /^\s{2,}\S/.test(L[i]) && !/^\s*([-*]|\d+\.) /.test(L[i])) it += " " + L[i++].trim(); items.push(it); }
      out.push(`<${ord ? "ol" : "ul"}>${items.map(it => { const m = it.match(/^\[( |x)\] (.*)/); return m ? `<li class="task"><input type="checkbox" disabled ${m[1] === "x" ? "checked" : ""}/> ${inline(m[2])}</li>` : `<li>${inline(it)}</li>`; }).join("")}</${ord ? "ol" : "ul"}>`); continue; }
    if (/^<p align/.test(l) || !l.trim()) { i++; continue; }
    const p = []; while (i < L.length && L[i].trim() && !/^(```|#|>|\||\s*([-*]|\d+\.) )/.test(L[i])) p.push(L[i++]); out.push(`<p>${inline(p.join(" "))}</p>`);
  }
  return { html: out.join("\n"), toc };
}

/* ---------- shared UI ---------- */
const PAGES = [["ff", "Overview"], ["ff-features", "Features"], ["ff-start", "Get started"], ["ff-docs", "Docs"], ["ff-downloads", "Downloads"], ["ff-demo", "Demo"], ["ff-config", "Config"], ["ff-dev", "Developers"], ["ff-studio", "Studio"], ["ff-status", "Status"], ["ff-changelog", "Changelog"], ["ff-roadmap", "Roadmap"], ["ff-faq", "FAQ"], ["ff-support", "Support"]];
function Logo({ size = 44, spin }) { return html`<span class=${"fflogo" + (spin ? " spin" : "")} style=${{ width: size + "px", height: size + "px" }}><img src="assets/footyflow/icon.png" alt="" width=${size} height=${size}/></span>`; }
function SubNav({ route }) {
  const cur = route.startsWith("ff-docs") ? "ff-docs" : route;
  return html`<div class="ffsub"><div class="wrap"><a class="ffbrand" href="#ff"><${Logo} size=${28}/><b>Footy<span>Flow</span></b></a>
    <nav aria-label="FootyFlow">${PAGES.map(([k, t]) => html`<a key=${k} href=${"#" + k} aria-current=${cur === k ? "page" : null}>${t}</a>`)}</nav></div></div>`;
}
function Shell({ route, children }) {
  const ref = useRef();
  useEffect(() => { const el = ref.current; if (!el || !fxOn()) return; let r = 0;
    const f = e => { if (r) return; r = requestAnimationFrame(() => { r = 0; const b = el.getBoundingClientRect(); el.style.setProperty("--mx", (e.clientX - b.left) + "px"); el.style.setProperty("--my", (e.clientY - b.top) + "px"); }); };
    el.addEventListener("pointermove", f); return () => el.removeEventListener("pointermove", f); }, []);
  useEffect(() => { const el = ref.current; if (!el || !("IntersectionObserver" in window)) return; const io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && (e.target.dataset.in = "1", io.unobserve(e.target))), { threshold: .12 });
    el.querySelectorAll(".ffr:not([data-in])").forEach(n => io.observe(n)); return () => io.disconnect(); });
  return html`<main class="page ff" ref=${ref}><div class="ffmesh" aria-hidden="true"></div><div class="ffmouse" aria-hidden="true"></div><${SubNav} route=${route}/>${children}
    <footer class="fffoot"><div class="wrap"><span><${Logo} size=${22}/> FootyFlow v${REL.version} · Football automation, simplified.</span><span>Developed by ${DEV} · MIT licence · <a href="#home">Back to the Chelsea site</a></span></div></footer></main>`;
}
const Badge = ({ k }) => html`<span class=${"ffbadge " + k}>${{ live: "Implemented", beta: "Beta", demo: "Demo", partial: "Partial", planned: "Planned", soon: "Coming soon" }[k]}</span>`;
function Sec({ kick, title, children, cls = "" }) { return html`<section class=${"ffsec ffr " + cls}><div class="wrap">${kick && html`<p class="ffkick">${kick}</p>`}${title && html`<h2>${title}</h2>`}${children}</div></section>`; }
const Btn = ({ href, children, ghost, onClick, dl, disabled }) => disabled ? html`<span class="ffbtn ffg dis" aria-disabled="true">${children}</span>` : html`<a class=${"ffbtn" + (ghost ? " ffg" : "")} href=${href} onClick=${onClick} download=${dl || undefined}>${children}</a>`;

/* ---------- animated pipeline ---------- */
const FLOW = [["discord", "League announcement", "Official post in an authorized Discord channel"], ["bot", "FootyFlow Bot", "Event-driven listener reads only trusted posts"], ["verify", "Verification", "Parse · de-duplicate · rumour filter · approval rules"], ["db", "Database", "Supabase with row-level security"], ["web", "Team website", "Roster, fixtures, results and broadcasts update for everyone"]];
const ICONS = {
  discord: html`<svg viewBox="0 0 24 24"><path d="M20 5.5A17 17 0 0 0 15.8 4l-.5 1a15 15 0 0 0-6.6 0L8.2 4A17 17 0 0 0 4 5.5C1.4 9.4.7 13.2 1 17a17 17 0 0 0 5.1 2.6l1.1-1.7a11 11 0 0 1-1.7-.8l.4-.3a12 12 0 0 0 12.2 0l.4.3-1.7.8 1.1 1.7A17 17 0 0 0 23 17c.4-4.4-.8-8.2-3-11.5ZM8.5 14.7c-1 0-1.8-.9-1.8-2s.8-2 1.8-2 1.8.9 1.8 2-.8 2-1.8 2Zm7 0c-1 0-1.8-.9-1.8-2s.8-2 1.8-2 1.8.9 1.8 2-.8 2-1.8 2Z" fill="currentColor"/></svg>`,
  bot: html`<svg viewBox="0 0 24 24"><rect x="4" y="7" width="16" height="12" rx="3" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="9" cy="13" r="1.6" fill="currentColor"/><circle cx="15" cy="13" r="1.6" fill="currentColor"/><path d="M12 3v4" stroke="currentColor" stroke-width="2"/></svg>`,
  verify: html`<svg viewBox="0 0 24 24"><path d="M12 2 4 5v6c0 5 3.4 9.4 8 11 4.6-1.6 8-6 8-11V5l-8-3Z" fill="none" stroke="currentColor" stroke-width="2"/><path d="m8.5 12 2.5 2.5 4.5-5" fill="none" stroke="currentColor" stroke-width="2"/></svg>`,
  db: html`<svg viewBox="0 0 24 24"><ellipse cx="12" cy="5.5" rx="7" ry="2.8" fill="none" stroke="currentColor" stroke-width="2"/><path d="M5 5.5v13c0 1.5 3.1 2.8 7 2.8s7-1.3 7-2.8v-13M5 12c0 1.5 3.1 2.8 7 2.8s7-1.3 7-2.8" fill="none" stroke="currentColor" stroke-width="2"/></svg>`,
  web: html`<svg viewBox="0 0 24 24"><rect x="2.5" y="4" width="19" height="16" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M2.5 8.5h19" stroke="currentColor" stroke-width="2"/><circle cx="5.5" cy="6.3" r=".9" fill="currentColor"/><circle cx="8.3" cy="6.3" r=".9" fill="currentColor"/></svg>`
};
function Pipeline() {
  const [on, setOn] = useState(0), [pick, setPick] = useState(null);
  useEffect(() => { if (!fxOn()) return; const t = setInterval(() => setOn(v => (v + 1) % FLOW.length), 1400); return () => clearInterval(t); }, []);
  const show = pick ?? on;
  return html`<div class="ffpipe" role="list">${FLOW.map(([k, t, d], i) => html`
    <button key=${k} role="listitem" class=${"ffnode" + (i === show ? " on" : "") + (i < show ? " done" : "")} onClick=${() => setPick(pick === i ? null : i)} aria-pressed=${pick === i}>
      <span class="ffic">${ICONS[k]}</span><b>${t}</b><small>${d}</small></button>
    ${i < FLOW.length - 1 && html`<span class=${"fflink" + (i < show ? " lit" : "")} aria-hidden="true"><i></i></span>`}`)}</div>`;
}
/* ---------- Overview (landing) ---------- */
const FEATS = [
  ["📡", "League monitoring", "Watches only the announcement channels you authorize — across multiple league servers."],
  ["🧠", "Smart parsing", "Reads signings, releases, transfers, fixtures, results, tables, suspensions and broadcasts. Custom formats per league."],
  ["🛡️", "Verified, never invented", "Trusted posters only. Rumours, jokes and questions are ignored. Missing info is flagged, never guessed."],
  ["✅", "Approve · Edit · Reject", "Approval cards in your staff channel, with the source link and proposed website changes."],
  ["↩️", "One-click undo", "Every sync is snapshotted. /undo restores the exact previous state."],
  ["🔁", "Multi-league aware", "Primary and secondary teams. A move in another league never removes a player from your roster."],
  ["🔴", "Broadcast centre", "Picks up voice-channel, invite and YouTube links for Watch on Discord / Join Server buttons."],
  ["⚙️", "24/7 ready", "Reconnects, retry queue, catch-up after downtime, health checks, structured logs, graceful shutdown."]
];
const ECO = [["FootyFlow Bot", "Discord league monitoring", "beta"], ["FootyFlow Sync", "Website synchronisation via Supabase", "live"], ["FootyFlow Live", "Match & broadcast updates", "live"], ["FootyFlow Docs", "Tutorials & documentation", "live"], ["FootyFlow Studio", "Management dashboard", "partial"], ["FootyFlow API", "Health endpoint + read-only data API", "partial"], ["FootyFlow Cloud", "Hosted version", "planned"]];
function Overview() {
  return html`<${Shell} route="ff">
    <section class="ffhero"><div class="wrap">
      <div class="ffhero-art" aria-hidden="true"><span class="ffring r1"></span><span class="ffring r2"></span><img src="assets/footyflow/icon-512.webp" alt="" width="360" height="360"/></div>
      <div class="ffhero-copy">
        <p class="ffkick">Developed by ${DEV}</p>
        <h1>Footy<span>Flow</span></h1>
        <p class="fftag">Football automation, simplified.</p>
        <p class="fflead">FootyFlow turns official Discord league announcements into reliable website updates — with your staff in control of every change.</p>
        <div class="ffbtns"><${AddBot} big/><${Btn} href="#ff-downloads" ghost>⬇ Download (self-host)<//><${Btn} href="#ff-dev" ghost>View source code<//><${Btn} href="#ff-docs" ghost>Read documentation<//><${Btn} href="#ff-demo" ghost>Try the demo<//></div>
        <p class="ffmeta">v${REL.version} · ${REL.channel} · Free & open source (MIT)</p><p class="ffmeta">“Add bot” adds the FootyFlow bot run by ${DEV}. It only reads channels it has been set up for, and is offline when its host computer is off. Want your own copy running 24/7? Download and self-host.</p>
      </div></div></section>
    <${Sec} kick="HOW IT WORKS" title="From league announcement to your website"><p class="ffp">Tap a step to pin it.</p><${Pipeline}/><//>
    <${Sec} kick="FEATURES" title="Everything a competitive team needs"><div class="ffgrid">${FEATS.map(([i, t, d]) => html`<div key=${t} class="ffcard ffr"><span class="ffi">${i}</span><b>${t}</b><p>${d}</p></div>`)}</div><//>
    <${Sec} kick="THE ECOSYSTEM" title="One product, clear status"><div class="ffeco">${ECO.map(([t, d, k]) => html`<div key=${t} class="ffcard ffr"><div class="ffrow"><b>${t}</b><${Badge} k=${k}/></div><p>${d}</p></div>`)}</div>
      <p class="ffp small">Implemented = in the v${REL.version} download and tested. Partial = some parts exist (see Roadmap). Planned = not available yet.</p><//>
    <${Sec} kick="DISCORD + WEBSITE" title="Built for how leagues actually work"><div class="ff2col">
      <div class="ffcard ffr"><b>Discord integration</b><ul class="ffl"><li>Official bot account with slash commands — no self-bots or user tokens</li><li>Reads only configured channels, only posts from trusted league roles</li><li>Works with followed Announcement channels, relay channels or "Submit to FootyFlow" when a league doesn't allow bots</li><li>Never signs, releases or registers players — leagues do that</li></ul></div>
      <div class="ffcard ffr"><b>Website synchronisation</b><ul class="ffl"><li>Writes to Supabase tables your site reads with a public, read-only key</li><li>Everyone sees updates — not just the admin's browser</li><li>Idempotent, de-duplicated, history preserved</li><li>Works on GitHub Pages — no server needed for the website</li></ul></div></div><//>
    <${Sec} kick="SECURITY & RELIABILITY" title="Safe by default"><div class="ffgrid three">${[["Secrets stay on your server", "Tokens and the service key live only in environment variables. The website never sees them."], ["Row-level security", "Public tables are read-only for websites; private bot tables are invisible."], ["Untrusted input", "Announcements are matched with fixed patterns and never executed — instructions hidden in messages do nothing."], ["Audit log", "Every approve, reject, undo and setting change is recorded."], ["Recovers itself", "Auto-reconnect, persistent retry queue and catch-up after downtime."], ["Approval for sensitive changes", "Roster changes always need a human by default."]].map(([t, d]) => html`<div key=${t} class="ffcard ffr"><b>${t}</b><p>${d}</p></div>`)}</div><//>
    <${Sec} kick="LATEST RELEASE" title=${"v" + REL.version}><div class="ffrel ffcard ffr"><div><${Badge} k="beta"/> <span class="muted">${REL.date} · ${REL.channel}</span><p>First public pre-release: monitoring, parsing, approvals, undo, multi-league rules, 20 commands, Supabase schema, hosting files, full tutorial.</p></div><div class="ffbtns"><${Btn} href="#ff-downloads">Download<//><${Btn} href="#ff-changelog" ghost>Release notes<//></div></div><//>
    <${Sec} kick="FAQ" title="Quick answers">${FAQ.slice(0, 4).map(([q, a]) => html`<details key=${q} class="ffqa ffr"><summary>${q}</summary><p>${a}</p></details>`)}<p><a class="fflink2" href="#ff-faq">All questions →</a></p><//>
  <//>`;
}

/* ---------- Features ---------- */
function Features() {
  const groups = [
    ["Monitoring", ["Multiple authorized league servers", "16 channel types: announcements, signings, releases, transfers, registrations, fixtures, reschedules, results, standings, brackets, suspensions, rules, broadcasts, stats, awards, highlights", "Trusted roles / users per league", "Followed Announcement channels (optional trust)", "Event-driven — no channel polling", "Edits update pending items; deletions are handled safely"]],
    ["Understanding announcements", ["Players, teams & abbreviations, Roblox user IDs, Discord user IDs", "Kick-off times from Discord timestamps or written dates with time zones", "Scores, goalscorers, assists", "Discord invites, voice-channel links, YouTube & Twitch links", "Custom regex formats per league", "Rumour / joke / question filter; code blocks & spoilers ignored"]],
    ["Control", ["Automatic, smart-approval and manual modes", "Approve / Edit / Reject cards with source link & timestamp", "Confidence threshold, always-approve types", "Undo any sync; full history and audit log", "Pause / resume monitoring"]],
    ["Website sync", ["Roster & player profiles", "Club affiliations (current / former per league)", "Transfer centre", "Fixtures & results", "League standings", "Broadcast centre (Watch on Discord / Join Server)", "Suspensions", "Activity feed"]]];
  return html`<${Shell} route="ff-features"><${Sec} kick="FEATURES" title="What FootyFlow does">
    <div class="ff2col">${groups.map(([t, l]) => html`<div key=${t} class="ffcard ffr"><b>${t}</b><ul class="ffl">${l.map(x => html`<li key=${x}>${x}</li>`)}</ul></div>`)}</div>
    <div class="ffcard ffr warnbox"><b>What FootyFlow will never do</b><ul class="ffl"><li>Sign, release, transfer or register players — that's the league's job</li><li>Use self-bots, personal tokens or scraping</li><li>Read DMs or channels you didn't list</li><li>Invent missing information</li><li>Embed Discord screen-shares in your website</li></ul></div><//><//>`;
}

/* ---------- Downloads ---------- */
function Downloads() {
  const url = (/github\.io$|^localhost/.test(location.hostname) ? BASE : "https://thenumberonemike2-cpu.github.io/chelsea-team-roster/footyflow/") + "downloads/" + REL.file;
  return html`<${Shell} route="ff-downloads"><${Sec} kick="DOWNLOAD CENTRE" title="Get FootyFlow">
    <div class="ffdl ffcard ffr"><div class="ffdl-l"><span class="ffic ffbigic">${ICONS.discord}</span><div><b>Add FootyFlow to your server</b><p class="muted">Quickest way — no install. Uses the bot run by ${DEV}; ask them to set up your league channels.</p></div></div><${AddBot} big/></div>
    <div class="ffdl ffcard ffr"><div class="ffdl-l"><${Logo} size=${64} spin/><div><b>FootyFlow v${REL.version}</b> <${Badge} k="beta"/><p class="muted">${REL.channel} · released ${REL.date} · ${REL.size} · ZIP</p></div></div>
      <a class="ffbtn ffbig" href=${url} download onClick=${() => toast("Download started")}>⬇ Download ZIP</a></div>
    <div class="ffcard ffr"><b>SHA-256 checksum</b><div class="ffsha"><code>${REL.sha}</code><button class="ffbtn ffg sm" onClick=${() => copyLink(REL.sha, "Checksum")}>Copy</button></div>
      <p class="muted small">Check it: <code>Get-FileHash .\\${REL.file}</code> (Windows) or <code>shasum -a 256 ${REL.file}</code> (macOS/Linux).</p></div>
    <div class="ff2col">
      <div class="ffcard ffr"><b>Requirements</b><ul class="ffl"><li>Node.js ${REL.node}</li><li>A Discord application with Message Content Intent</li><li>Supabase project (free tier works)</li><li>A host for 24/7 running (or your PC for testing)</li></ul></div>
      <div class="ffcard ffr"><b>What's inside</b><ul class="ffl"><li>Bot source (src/), 31 automated tests</li><li>Supabase schema + security policies</li><li>Slash-command registration script</li><li>Docker, Railway, Render, PM2, systemd configs</li><li>Example config (fictional data) + .env.example (no real credentials)</li><li>Full tutorial & developer docs, branding pack</li></ul></div></div>
    <div class="ff2col">
      <div class="ffcard ffr"><b>Beta releases</b><p class="muted">v${REL.version} is the current beta. No separate beta channel yet.</p></div>
      <div class="ffcard ffr"><b>Previous versions</b><p class="muted">None — this is the first release.</p></div>
      <div class="ffcard ffr"><b>GitHub repository & releases</b> <${Badge} k="soon"/><p class="muted">The <code>footyflow</code> repository is being prepared. Until then, the complete source is in the ZIP above.</p></div>
      <div class="ffcard ffr"><b>Licence</b><p class="muted">MIT — free to use, modify and share. FootyFlow name and logo excluded. <a class="fflink2" href="#ff-docs-license">Read licence</a></p></div></div>
    <div class="ffcard ffr"><b>Updating</b><ol class="ffl"><li>Download the new ZIP and read the changelog.</li><li>Replace <code>src/</code>, <code>scripts/</code>, <code>package.json</code> — keep your <code>.env</code> and <code>config/footyflow.config.json</code>.</li><li><code>npm install</code>, run any new SQL in <code>supabase/migrations/</code>, <code>npm test</code>.</li><li>Restart / redeploy.</li></ol></div><//><//>`;
}
/* ---------- Docs ---------- */
const DOCS = [
  ["Tutorial", [["01-introduction", "1 · Introduction"], ["02-downloading", "2 · Downloading FootyFlow"], ["03-discord-bot", "3 · Creating a Discord bot"], ["04-database", "4 · Database setup"], ["05-configuration", "5 · Configuration"], ["06-website-integration", "6 · Website integration"], ["07-running", "7 · Running the bot"], ["08-hosting", "8 · 24/7 hosting"], ["09-using", "9 · Using FootyFlow"], ["10-troubleshooting", "10 · Troubleshooting"], ["11-security", "11 · Security & maintenance"]]],
  ["Developers", [["dev-architecture", "Architecture"], ["dev-configuration", "Configuration reference"], ["dev-database", "Database schema"], ["dev-parsers", "Announcement parsers"], ["dev-api", "API reference"], ["dev-deployment-checklist", "Production checklist"], ["dev-cloud", "FootyFlow Cloud (planned)"]]],
  ["Project", [["changelog", "Changelog"], ["security", "Security policy"], ["contributing", "Contributing"], ["license", "Licence"]]]];
const FLAT = DOCS.flatMap(([g, l]) => l.map(([s, t]) => ({ s, t, g })));
const FILE = s => ({ changelog: "CHANGELOG.md", security: "SECURITY.md", contributing: "CONTRIBUTING.md", license: "LICENSE.md" }[s] || s + ".md");
const cache = {};
const loadDoc = s => cache[s] || (cache[s] = fetch(BASE + "docs/" + FILE(s)).then(r => { if (!r.ok) throw new Error(r.status); return r.text(); }));
function Docs({ route }) {
  const slug = route.replace(/^ff-docs-?/, "") || FLAT[0].s, cur = FLAT.find(d => d.s === slug) || FLAT[0], idx = FLAT.indexOf(cur);
  const [doc, setDoc] = useState(null), [err, setErr] = useState(false), [q, setQ] = useState(""), [hits, setHits] = useState([]), [prog, setProg] = useState(0), [nav, setNav] = useState(false), [act, setAct] = useState("");
  const [done, setDone] = useState(() => store.get("ff:done", {})); const art = useRef();
  useEffect(() => { setDoc(null); setErr(false); loadDoc(cur.s).then(t => setDoc(md(t))).catch(() => setErr(true)); setNav(false); }, [cur.s]);
  useEffect(() => { const f = () => { const el = art.current; if (!el) return; const b = el.getBoundingClientRect(), tot = b.height - innerHeight; setProg(tot > 0 ? Math.min(1, Math.max(0, -b.top / tot)) : 1);
      const hs = [...el.querySelectorAll("h2,h3")]; let a = ""; for (const h of hs) if (h.getBoundingClientRect().top < 140) a = h.id; setAct(a); };
    addEventListener("scroll", f, { passive: true }); f(); return () => removeEventListener("scroll", f); }, [doc]);
  useEffect(() => { if (!q.trim()) { setHits([]); return; } let off = false; const s = q.trim().toLowerCase();
    Promise.all(FLAT.map(d => loadDoc(d.s).then(t => ({ d, t })).catch(() => null))).then(all => { if (off) return;
      setHits(all.filter(Boolean).map(({ d, t }) => { const i = t.toLowerCase().indexOf(s); return i < 0 ? null : { d, snip: t.slice(Math.max(0, i - 40), i + 80).replace(/[#*`|>]/g, "").replace(/\s+/g, " ") }; }).filter(Boolean).slice(0, 12)); });
    return () => { off = true; }; }, [q]);
  const onClick = e => { const b = e.target.closest(".cpy"); if (!b) return; const code = b.parentElement.querySelector("code").innerText; navigator.clipboard.writeText(code).then(() => { b.textContent = "Copied ✓"; b.classList.add("ok"); setTimeout(() => { b.textContent = "Copy"; b.classList.remove("ok"); }, 1400); }, () => toast("Copy blocked", true)); };
  const go = id => { const h = document.getElementById(id); if (h) scrollTo({ top: h.getBoundingClientRect().top + scrollY - 120, behavior: fxOn() ? "smooth" : "auto" }); };
  const tut = DOCS[0][1], nDone = tut.filter(([s]) => done[s]).length;
  const toggle = () => { const n = { ...done, [cur.s]: !done[cur.s] }; setDone(n); store.set("ff:done", n); if (n[cur.s]) toast("Chapter marked complete"); };
  return html`<${Shell} route=${route}><div class="ffprog" style=${{ transform: `scaleX(${prog})` }} aria-hidden="true"></div>
    <div class="wrap ffdocs">
      <button class="ffbtn ffg sm ffdocnav-t" onClick=${() => setNav(!nav)} aria-expanded=${nav}>☰ Contents</button>
      <aside class=${"ffside" + (nav ? " open" : "")} aria-label="Documentation">
        <input class="ffsearch" type="search" placeholder="Search docs…" value=${q} onInput=${e => setQ(e.target.value)} aria-label="Search documentation"/>
        ${q.trim() ? html`<div class="ffhits">${hits.length ? hits.map(h => html`<a key=${h.d.s} href=${"#ff-docs-" + h.d.s} onClick=${() => setQ("")}><b>${h.d.t}</b><small>…${h.snip}…</small></a>`) : html`<p class="muted small">No results for “${q}”.</p>`}</div>` : null}
        <label class="ffver">Version <select aria-label="Documentation version"><option>v${REL.version} (latest)</option></select></label>
        <div class="ffchk"><div class="ffbar"><i style=${{ width: (nDone / tut.length * 100) + "%" }}></i></div><small>Installation progress: ${nDone}/${tut.length} chapters</small></div>
        ${DOCS.map(([g, l]) => html`<details key=${g} open=${g === cur.g || g === "Tutorial"}><summary>${g}</summary>${l.map(([s, t]) => html`<a key=${s} href=${"#ff-docs-" + s} aria-current=${s === cur.s ? "page" : null}>${g === "Tutorial" && done[s] ? "✓ " : ""}${t}</a>`)}</details>`)}
      </aside>
      <article class="ffart" ref=${art} onClick=${onClick}>
        <p class="ffcrumb">${cur.g} · <button class="ffshare" onClick=${() => copyLink(location.href.split("#")[0] + "#ff-docs-" + cur.s, "Link to this page")}>🔗 Share</button></p>
        ${err ? html`<p class="muted">Couldn't load this page. Check your connection.</p>` : !doc ? html`<div class="ffskel"><i></i><i></i><i></i><i></i></div>` : html`<div class="ffmd" dangerouslySetInnerHTML=${{ __html: doc.html }}></div>`}
        ${cur.g === "Tutorial" && doc && html`<label class="ffdone"><input type="checkbox" checked=${!!done[cur.s]} onChange=${toggle}/> I've finished this chapter</label>`}
        <div class="ffpn">${idx > 0 ? html`<a href=${"#ff-docs-" + FLAT[idx - 1].s}>← ${FLAT[idx - 1].t}</a>` : html`<span></span>`}${idx < FLAT.length - 1 ? html`<a class="nx" href=${"#ff-docs-" + FLAT[idx + 1].s}>${FLAT[idx + 1].t} →</a>` : null}</div>
      </article>
      <nav class="fftoc" aria-label="On this page">${doc && doc.toc.length ? html`<b>On this page</b>${doc.toc.map(t => html`<button key=${t.id} class=${(t.n === 3 ? "l3 " : "") + (act === t.id ? "on" : "")} onClick=${() => go(t.id)}>${t.t}</button>`)}` : null}</nav>
    </div><//>`;
}

/* ---------- Getting started ---------- */
const STEPS = [["02-downloading", "Download & install", "Get the ZIP, install Node.js 20+, run npm install."], ["03-discord-bot", "Create the Discord bot", "Developer Portal, Message Content Intent, invite link."], ["04-database", "Set up Supabase", "Run the schema SQL; learn which keys are public and which are secret."], ["05-configuration", "Configure", "Fill .env with secrets; build your config with the generator."], ["07-running", "Dry run", "Register commands, DRY_RUN=true, watch the logs."], ["06-website-integration", "Connect your website", "Read the public tables with the anon key."], ["08-hosting", "Host it 24/7", "Railway, Render, Docker, PM2 or systemd."], ["09-using", "Run your first approvals", "Approve, edit, reject, undo."]];
function Start() {
  const [done, setDone] = useState(() => store.get("ff:done", {})), n = STEPS.filter(([s]) => done[s]).length;
  const t = s => { const x = { ...done, [s]: !done[s] }; setDone(x); store.set("ff:done", x); };
  return html`<${Shell} route="ff-start"><${Sec} kick="GETTING STARTED" title="From zero to synced in 8 steps">
    <div class="ffcard ffr"><div class="ffchk ffwide"><div class="ffbar"><i style=${{ width: (n / STEPS.length * 100) + "%" }}></i></div><b>${n}/${STEPS.length} done</b></div><p class="muted small">Progress is saved on this device. Never been near a Discord bot before? Start at step 1 — every command is copy-paste.</p></div>
    <ol class="ffsteps">${STEPS.map(([s, ti, d], i) => html`<li key=${s} class=${"ffr" + (done[s] ? " done" : "")}><button class="tick" onClick=${() => t(s)} aria-pressed=${!!done[s]} aria-label=${"Mark " + ti + " done"}>${done[s] ? "✓" : i + 1}</button><div><b>${ti}</b><p>${d}</p><a class="fflink2" href=${"#ff-docs-" + s}>Open guide →</a></div></li>`)}</ol>
    <div class="ffcard ffr warnbox"><b>Never share secrets</b><p>Your Discord bot token and Supabase service_role key go only in <code>.env</code> on the machine running the bot. Nothing on this website asks for them.</p></div><//><//>`;
}

/* ---------- Developers ---------- */
function Dev() {
  const cards = [["dev-architecture", "Architecture", "Event flow, modules, loop protection"], ["dev-configuration", "Configuration reference", "Every config field and default"], ["dev-database", "Database schema", "Public vs private tables, RLS"], ["dev-parsers", "Custom parsers", "Supported formats and writing your own"], ["dev-api", "API reference", "/health and the read-only data API"], ["06-website-integration", "Website integration", "Fetch, realtime, safe rendering"], ["contributing", "Contributing & releases", "Branches, tests, release process"], ["security", "Security policy", "Responsible disclosure, leaked secrets"], ["dev-deployment-checklist", "Production checklist", "Before you go live"], ["license", "Licence", "MIT"]];
  return html`<${Shell} route="ff-dev"><${Sec} kick="DEVELOPER RESOURCES" title="Build on FootyFlow">
    <div class="ffcard ffr"><b>Source code</b><p class="muted">Node.js 20 · discord.js 14 · Supabase. The full source is in the <a class="fflink2" href="#ff-downloads">v${REL.version} ZIP</a>. A public <code>footyflow</code> GitHub repository is <${Badge} k="soon"/> — bug reports and feature requests go to <a class="fflink2" href="#ff-support">Support</a> until then.</p>
      <pre class="fftree">footyflow/\n├─ src/ (index · pipeline · parsers/ · commands/ · store/ · sync · queue · embeds · health)\n├─ supabase/migrations/   ├─ scripts/   ├─ deploy/   ├─ test/   └─ docs/</pre></div>
    <div class="ffgrid">${cards.map(([s, t, d]) => html`<a key=${s} class="ffcard ffr link" href=${"#ff-docs-" + s}><b>${t}</b><p>${d}</p><span>Read →</span></a>`)}</div><//><//>`;
}
function Changelog() { return html`<${Docs} route="ff-docs-changelog"/>`; }
/* ---------- Config generator ---------- */
const KINDS = ["announcements", "signings", "releases", "transfers", "registrations", "fixtures", "reschedules", "results", "standings", "suspensions", "broadcasts", "awards"];
const SNOW = /^\d{17,20}$/;
const ids = s => String(s || "").split(/[\s,]+/).map(x => x.trim()).filter(Boolean);
const blankLeague = n => ({ id: "league" + n, name: "", abbreviation: "", role: n === 1 ? "primary" : "secondary", guildId: "", channels: {}, trustedRoleIds: "", trustedUserIds: "", trustFollowedChannels: false });
const BLANK = { team: { name: "", abbreviation: "", aliases: "", primary: "#10b981", secondary: "#05070a", logo: "", website: "", timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC" }, leagues: [blankLeague(1)], clubs: "", rosterLeagues: ["league1"], mode: "smart", autoTypes: ["fixture", "result", "standings", "broadcast"], minConfidence: 0.75, mgmt: { guildId: "", approvalChannelId: "", logChannelId: "", adminRoleIds: "" } };
const EXAMPLE = { team: { name: "Northbridge FC", abbreviation: "NBF", aliases: "Northbridge, NBFC", primary: "#1E5EFF", secondary: "#0B0F1A", logo: "https://example.com/logo.png", website: "https://example.com", timezone: "America/New_York" }, leagues: [{ id: "dpl", name: "Demo Premier League", abbreviation: "DPL", role: "primary", guildId: "111111111111111111", channels: { signings: "222222222222222201", results: "222222222222222205", fixtures: "222222222222222204", broadcasts: "222222222222222207" }, trustedRoleIds: "333333333333333301", trustedUserIds: "", trustFollowedChannels: false }], clubs: "Riverside Athletic: RSA, Riverside\nHarbor City: HC", rosterLeagues: ["dpl"], mode: "smart", autoTypes: ["fixture", "result", "standings", "broadcast"], minConfidence: 0.75, mgmt: { guildId: "444444444444444444", approvalChannelId: "555555555555555555", logChannelId: "", adminRoleIds: "666666666666666666" } };
function build(f) {
  const clubs = {}; for (const line of f.clubs.split("\n")) { const [n, a] = line.split(":"); if (n && n.trim()) clubs[n.trim()] = ids((a || "").replace(/,/g, " ")).length ? (a || "").split(",").map(x => x.trim()).filter(Boolean) : []; }
  const ch = c => Object.fromEntries(Object.entries(c).map(([k, v]) => [k, ids(v)]).filter(([, v]) => v.length));
  return { team: { name: f.team.name.trim(), abbreviation: f.team.abbreviation.trim(), aliases: f.team.aliases.split(",").map(x => x.trim()).filter(Boolean), colors: { primary: f.team.primary, secondary: f.team.secondary }, logo: f.team.logo.trim(), website: f.team.website.trim(), timezone: f.team.timezone.trim() },
    leagues: f.leagues.map(l => ({ id: l.id.trim(), name: l.name.trim(), abbreviation: l.abbreviation.trim(), role: l.role, guildId: l.guildId.trim(), channels: ch(l.channels), trustedRoleIds: ids(l.trustedRoleIds), trustedUserIds: ids(l.trustedUserIds), ...(l.trustFollowedChannels ? { trustFollowedChannels: true } : {}), formats: ["default"] })),
    clubs, affiliation: { rosterLeagues: f.rosterLeagues, trackOtherLeagues: true, removeOnlyOnOwnLeagueRelease: true },
    publishing: { mode: f.mode, autoTypes: f.autoTypes, alwaysApprove: ["signing", "release", "transfer", "suspension"], minConfidence: +f.minConfidence },
    management: { guildId: f.mgmt.guildId.trim(), approvalChannelId: f.mgmt.approvalChannelId.trim(), logChannelId: f.mgmt.logChannelId.trim(), adminRoleIds: ids(f.mgmt.adminRoleIds) },
    catchUp: { enabled: true, maxMessagesPerChannel: 25, maxAgeHours: 24 } };
}
const SECRETY = /(mfa\.|[A-Za-z0-9_-]{23,28}\.[A-Za-z0-9_-]{6}\.[A-Za-z0-9_-]{27,}|eyJ[A-Za-z0-9_-]{20,}\.|service_role|sk_live|password)/;
function Field({ l, v, set, ph, hint, bad, type = "text", area }) {
  return html`<label class=${"fffl" + (bad ? " bad" : "")}><span>${l}</span>${area ? html`<textarea rows="3" value=${v} placeholder=${ph} onInput=${e => set(e.target.value)}></textarea>` : html`<input type=${type} value=${v} placeholder=${ph} onInput=${e => set(e.target.value)}/>`}${bad ? html`<small class="err">${bad}</small>` : hint ? html`<small>${hint}</small>` : null}</label>`;
}
function Config() {
  const [f, setF] = useState(() => store.get("ff:cfg", BLANK)), [step, setStep] = useState(0), [errs, setErrs] = useState([]), [anim, setAnim] = useState(false);
  const up = fn => setF(s => { const n = structuredClone(s); fn(n); store.set("ff:cfg", n); return n; });
  const json = useMemo(() => JSON.stringify(build(f), null, 2), [f]);
  const secret = SECRETY.test(JSON.stringify(f));
  useEffect(() => { let off = false; need("config-validate.js").then(m => { if (!off) setErrs(m.validateConfig(JSON.parse(json))); }); return () => { off = true; }; }, [json]);
  useEffect(() => { setAnim(true); const t = setTimeout(() => setAnim(false), 400); return () => clearTimeout(t); }, [json]);
  const snow = (v, req) => !v ? (req ? "Required" : null) : ids(v).every(x => SNOW.test(x)) ? null : "IDs are 17–20 digits (Developer Mode → right-click → Copy ID)";
  const dl = () => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([json], { type: "application/json" })); a.download = "footyflow.config.json"; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); toast("footyflow.config.json downloaded"); };
  const imp = e => { const file = e.target.files[0]; if (!file) return; file.text().then(t => { const c = JSON.parse(t); const g = { team: { name: c.team?.name || "", abbreviation: c.team?.abbreviation || "", aliases: (c.team?.aliases || []).join(", "), primary: c.team?.colors?.primary || "#10b981", secondary: c.team?.colors?.secondary || "#05070a", logo: c.team?.logo || "", website: c.team?.website || "", timezone: c.team?.timezone || "UTC" },
      leagues: (c.leagues || []).map(l => ({ id: l.id || "", name: l.name || "", abbreviation: l.abbreviation || "", role: l.role || "primary", guildId: l.guildId || "", channels: Object.fromEntries(Object.entries(l.channels || {}).map(([k, v]) => [k, v.join(", ")])), trustedRoleIds: (l.trustedRoleIds || []).join(", "), trustedUserIds: (l.trustedUserIds || []).join(", "), trustFollowedChannels: !!l.trustFollowedChannels })),
      clubs: Object.entries(c.clubs || {}).map(([n, a]) => `${n}: ${a.join(", ")}`).join("\n"), rosterLeagues: c.affiliation?.rosterLeagues || [], mode: c.publishing?.mode || "smart", autoTypes: c.publishing?.autoTypes || [], minConfidence: c.publishing?.minConfidence ?? .75,
      mgmt: { guildId: c.management?.guildId || "", approvalChannelId: c.management?.approvalChannelId || "", logChannelId: c.management?.logChannelId || "", adminRoleIds: (c.management?.adminRoleIds || []).join(", ") } };
    store.set("ff:cfg", g); setF(g); toast("Config imported"); }).catch(() => toast("That file isn't a valid FootyFlow config", true)); e.target.value = ""; };
  const S = ["Team", "Leagues & channels", "Publishing", "Staff & approvals", "Review & export"];
  return html`<${Shell} route="ff-config"><${Sec} kick="CONFIGURATION GENERATOR" title="Build your footyflow.config.json">
    <div class="ffcard ffr warnbox"><b>This tool never needs secrets</b><p>Don't type your bot token, database password or service_role key here — they go in <code>.env</code> on the machine running the bot (<a class="fflink2" href="#ff-docs-05-configuration">how</a>). Everything here stays in your browser.</p></div>
    ${secret && html`<div class="ffcard warnbox danger" role="alert"><b>⚠️ That looks like a secret</b><p>Remove it from the form now. If it's a real token, reset it in the Discord Developer Portal / Supabase.</p></div>`}
    <div class="ffwiz"><div class="ffwiz-l">
      <ol class="ffstepper">${S.map((t, i) => html`<li key=${t}><button class=${i === step ? "on" : i < step ? "done" : ""} onClick=${() => setStep(i)}>${i < step ? "✓" : i + 1}<span>${t}</span></button></li>`)}</ol>
      <div class="ffcard ffpane" key=${step}>
      ${step === 0 && html`<div class="ffform">
        <${Field} l="Team name" v=${f.team.name} set=${v => up(n => n.team.name = v)} ph="Northbridge FC" bad=${!f.team.name.trim() && "Required"}/>
        <${Field} l="Abbreviation" v=${f.team.abbreviation} set=${v => up(n => n.team.abbreviation = v.slice(0, 6))} ph="NBF"/>
        <${Field} l="Other names leagues use (comma separated)" v=${f.team.aliases} set=${v => up(n => n.team.aliases = v)} ph="Northbridge, NBFC"/>
        <div class="ff2in"><label class="fffl"><span>Primary colour</span><input type="color" value=${f.team.primary} onInput=${e => up(n => n.team.primary = e.target.value)}/></label><label class="fffl"><span>Secondary colour</span><input type="color" value=${f.team.secondary} onInput=${e => up(n => n.team.secondary = e.target.value)}/></label></div>
        <${Field} l="Logo URL" v=${f.team.logo} set=${v => up(n => n.team.logo = v)} ph="https://…/logo.png" bad=${f.team.logo && !/^https:\/\//.test(f.team.logo) && "Must start with https://"}/>
        <${Field} l="Website URL" v=${f.team.website} set=${v => up(n => n.team.website = v)} ph="https://yourteam.github.io/site/" bad=${f.team.website && !/^https:\/\//.test(f.team.website) && "Must start with https://"}/>
        <${Field} l="Time zone (IANA)" v=${f.team.timezone} set=${v => up(n => n.team.timezone = v)} ph="America/New_York" hint="Used when an announcement gives a time without a zone."/></div>`}
      ${step === 1 && html`<div class="ffform">${f.leagues.map((l, i) => html`<fieldset key=${i} class="fflg"><legend>League ${i + 1} ${f.leagues.length > 1 && html`<button class="ffx" onClick=${() => up(n => { n.leagues.splice(i, 1); })} aria-label="Remove league">✕</button>`}</legend>
          <div class="ff2in"><${Field} l="League name" v=${l.name} set=${v => up(n => n.leagues[i].name = v)} ph="Demo Premier League" bad=${!l.name.trim() && "Required"}/><${Field} l="Short id (letters, numbers, -)" v=${l.id} set=${v => up(n => { const old = n.leagues[i].id; n.leagues[i].id = v.toLowerCase().replace(/[^a-z0-9_-]/g, ""); n.rosterLeagues = n.rosterLeagues.map(x => x === old ? n.leagues[i].id : x); })} ph="dpl"/></div>
          <div class="ff2in"><${Field} l="Abbreviation" v=${l.abbreviation} set=${v => up(n => n.leagues[i].abbreviation = v)} ph="DPL"/><label class="fffl"><span>Your team's role here</span><select value=${l.role} onChange=${e => up(n => n.leagues[i].role = e.target.value)}><option value="primary">Primary team</option><option value="secondary">Secondary team</option></select></label></div>
          <${Field} l="League Discord server ID" v=${l.guildId} set=${v => up(n => n.leagues[i].guildId = v.trim())} ph="111111111111111111" bad=${snow(l.guildId, true)}/>
          <details class="ffkinds" open><summary>Monitored channel IDs</summary><div class="ff2in">${KINDS.map(k => html`<${Field} key=${k} l=${k} v=${l.channels[k] || ""} set=${v => up(n => n.leagues[i].channels[k] = v)} ph="channel ID(s)" bad=${snow(l.channels[k])}/>`)}</div></details>
          <${Field} l="Trusted league staff role IDs" v=${l.trustedRoleIds} set=${v => up(n => n.leagues[i].trustedRoleIds = v)} ph="333333333333333301" bad=${snow(l.trustedRoleIds)} hint="Only posts from these roles count as official."/>
          <${Field} l="Trusted user IDs (optional)" v=${l.trustedUserIds} set=${v => up(n => n.leagues[i].trustedUserIds = v)} bad=${snow(l.trustedUserIds)}/>
          <label class="ffcheck"><input type="checkbox" checked=${l.trustFollowedChannels} onChange=${e => up(n => n.leagues[i].trustFollowedChannels = e.target.checked)}/> Trust this league's followed Announcement channel</label>
          <label class="ffcheck"><input type="checkbox" checked=${f.rosterLeagues.includes(l.id)} onChange=${e => up(n => { n.rosterLeagues = e.target.checked ? [...new Set([...n.rosterLeagues, l.id])] : n.rosterLeagues.filter(x => x !== l.id); })}/> This league's registrations can change our roster</label></fieldset>`)}
        <button class="ffbtn ffg" onClick=${() => up(n => n.leagues.push(blankLeague(n.leagues.length + 1)))}>+ Add league</button>
        <${Field} area l="Other clubs (one per line — Club Name: ABBR, alias)" v=${f.clubs} set=${v => up(n => n.clubs = v)} ph=${"Riverside Athletic: RSA, Riverside\nHarbor City: HC"}/></div>`}
      ${step === 2 && html`<div class="ffform"><div class="ffmodes">${[["auto", "Automatic", "Trusted, complete updates publish instantly. Sensitive types still ask."], ["smart", "Smart approval", "Recommended. Chosen types auto-publish; everything else asks."], ["manual", "Manual", "Nothing publishes until an admin approves."]].map(([k, t, d]) => html`<button key=${k} class=${"ffmode" + (f.mode === k ? " on" : "")} onClick=${() => up(n => n.mode = k)} aria-pressed=${f.mode === k}><b>${t}</b><small>${d}</small></button>`)}</div>
        ${f.mode !== "manual" && html`<fieldset class="fflg"><legend>Auto-publish these types</legend>${["fixture", "result", "standings", "broadcast"].map(t => html`<label key=${t} class="ffcheck"><input type="checkbox" checked=${f.autoTypes.includes(t)} onChange=${e => up(n => { n.autoTypes = e.target.checked ? [...new Set([...n.autoTypes, t])] : n.autoTypes.filter(x => x !== t); })}/> ${t}</label>`)}<p class="muted small">Signings, releases, transfers and suspensions always need approval.</p></fieldset>`}
        <label class="fffl"><span>Minimum confidence: <b>${Math.round(f.minConfidence * 100)}%</b></span><input type="range" min="0.5" max="1" step="0.05" value=${f.minConfidence} onInput=${e => up(n => n.minConfidence = +e.target.value)}/><small>Below this, updates always go to approval.</small></label></div>`}
      ${step === 3 && html`<div class="ffform">
        <${Field} l="Management server ID (your team server)" v=${f.mgmt.guildId} set=${v => up(n => n.mgmt.guildId = v.trim())} bad=${snow(f.mgmt.guildId, true)}/>
        <${Field} l="Approval channel ID (private staff channel)" v=${f.mgmt.approvalChannelId} set=${v => up(n => n.mgmt.approvalChannelId = v.trim())} bad=${snow(f.mgmt.approvalChannelId, f.mode !== "auto")}/>
        <${Field} l="Log channel ID (optional)" v=${f.mgmt.logChannelId} set=${v => up(n => n.mgmt.logChannelId = v.trim())} bad=${snow(f.mgmt.logChannelId)}/>
        <${Field} l="Admin role IDs (can approve / undo / change settings)" v=${f.mgmt.adminRoleIds} set=${v => up(n => n.mgmt.adminRoleIds = v)} bad=${snow(f.mgmt.adminRoleIds, true)}/></div>`}
      ${step === 4 && html`<div class="ffform">${errs.length ? html`<div class="ffcard warnbox"><b>${errs.length} thing${errs.length > 1 ? "s" : ""} to fix</b><ul class="ffl">${errs.map(e => html`<li key=${e}>${e}</li>`)}</ul></div>` : html`<div class="ffcard okbox"><b>✓ Valid — ready to use</b><p>Save it as <code>config/footyflow.config.json</code>, then run <code>npm run check</code>.</p></div>`}
        <div class="ffbtns"><button class="ffbtn" onClick=${dl}>⬇ Download JSON</button><button class="ffbtn ffg" onClick=${() => copyLink(json, "Config")}>Copy</button></div>
        <p class="muted small">Next: put secrets in <code>.env</code> (see <a class="fflink2" href="#ff-docs-05-configuration">Chapter 5</a>).</p></div>`}
      <div class="ffwiznav"><button class="ffbtn ffg" disabled=${step === 0} onClick=${() => setStep(step - 1)}>← Back</button><span class="grow"></span>${step < 4 && html`<button class="ffbtn" onClick=${() => setStep(step + 1)}>Next →</button>`}</div></div>
      <div class="ffbtns"><button class="ffbtn ffg sm" onClick=${() => { store.set("ff:cfg", EXAMPLE); setF(structuredClone(EXAMPLE)); toast("Example loaded (fictional data)"); }}>Load example</button><label class="ffbtn ffg sm">Import JSON<input type="file" accept="application/json,.json" hidden onChange=${imp}/></label><button class="ffbtn ffg sm" onClick=${() => { if (confirm("Reset the generator?")) { store.set("ff:cfg", BLANK); setF(structuredClone(BLANK)); setStep(0); } }}>Reset</button></div></div>
    <div class="ffwiz-r"><div class="ffprev"><div class="ffhd"><span>footyflow.config.json</span><span class=${errs.length ? "ffst bad" : "ffst ok"}>${errs.length ? errs.length + " issue" + (errs.length > 1 ? "s" : "") : "valid"}</span></div><pre class=${anim ? "pulse" : ""}><code dangerouslySetInnerHTML=${{ __html: hl(json, "json") }}></code></pre></div></div></div><//><//>`;
}
/* ---------- Interactive demo (real parser, fictional data, no network) ---------- */
const SCEN = [
  ["signing", "New signing", "signings", "OFFICIAL ✍️ DemoStriker has signed for Northbridge FC!"],
  ["release", "Player release", "releases", "DemoKeeper has been released from Northbridge FC."],
  ["fixture", "Upcoming fixture", "fixtures", "Matchday 4 · Northbridge FC vs Harbor City — Jan 10 2027 8pm EST"],
  ["result", "Match result", "results", "FT: Northbridge FC 3-1 Riverside Athletic\n⚽ DemoStriker, DemoWinger, DemoStriker\n🅰️ DemoPlaymaker"],
  ["broadcast", "Broadcast", "broadcasts", "🔴 LIVE NOW: Northbridge FC vs Harbor City\nWatch: https://discord.com/channels/111111111111111111/999999999999999999\nYouTube: https://youtu.be/aaaaaaaaaaa"],
  ["standings", "Standings update", "standings", "DPL table after MD4\n1. Northbridge FC 12 pts\n2. Harbor City 9 pts\n3. Riverside 7 pts\n4. Demo Rovers 3 pts"]];
const SITE0 = { roster: ["DemoKeeper", "DemoCaptain", "DemoPlaymaker", "DemoWinger"], fixtures: [], results: [], live: null, table: [], feed: [] };
const sleep = ms => new Promise(r => setTimeout(r, fxOn() ? ms : 0));
function Demo() {
  const [cfg, setCfg] = useState(null), [sc, setSc] = useState(0), [text, setText] = useState(SCEN[0][3]), [kind, setKind] = useState(SCEN[0][2]);
  const [stage, setStage] = useState(-1), [log, setLog] = useState([]), [res, setRes] = useState(null), [site, setSite] = useState(SITE0), [flash, setFlash] = useState("");
  const run = useRef(0), term = useRef();
  useEffect(() => { Promise.all([need("config-validate.js"), fetch(BASE + "footyflow.config.example.json").then(r => r.json())]).then(([m, c]) => setCfg(m.normaliseConfig(c))).catch(() => setCfg(false)); }, []);
  useEffect(() => { if (term.current) term.current.scrollTop = term.current.scrollHeight; }, [log]);
  const say = (t, cls = "") => setLog(l => [...l.slice(-40), { t, cls, ts: new Date().toLocaleTimeString([], { hour12: false }) }]);
  const pick = i => { setSc(i); setText(SCEN[i][3]); setKind(SCEN[i][2]); setStage(-1); setRes(null); };
  async function go() {
    if (!cfg) return; const id = ++run.current; setRes(null); setLog([]);
    const [P, A] = await Promise.all([need("parsers/index.js"), need("affiliation.js")]);
    const league = cfg.leagues[0]; const alive = () => run.current === id;
    setStage(0); say(`gateway › messageCreate #${kind} (Demo Premier League)`); await sleep(650); if (!alive()) return;
    setStage(1); say("trust › author has role League Staff ✓", "ok"); await sleep(550); if (!alive()) return;
    const u = P.parseAnnouncement({ content: text }, { config: cfg, league, kind });
    if (u.ignore) { say(`parse › ignored: ${u.ignore}`, "warn"); setStage(9); setRes({ ignore: u.ignore }); return; }
    setStage(2); say(`parse › type=${u.type} via ${u.via} confidence=${Math.round(u.confidence * 100)}%`); await sleep(650); if (!alive()) return;
    const eff = A.rosterEffect(u, league, cfg), reasons = [...u.issues];
    if (u.confidence < cfg.publishing.minConfidence) reasons.push("confidence below threshold");
    if (eff.sensitive) reasons.push("changes the roster"); if (cfg.publishing.alwaysApprove.includes(u.type)) reasons.push(`${u.type} always needs approval`);
    const auto = !reasons.length && cfg.publishing.autoTypes.includes(u.type);
    setStage(3); say(reasons.length ? `validate › needs approval: ${reasons.join("; ")}` : "validate › all checks passed ✓", reasons.length ? "warn" : "ok"); await sleep(600); if (!alive()) return;
    setRes({ u, eff, reasons, auto });
    if (auto) { say("route › smart mode: auto-publish", "ok"); await publish(u, eff, id); }
    else { setStage(4); say("route › approval card posted to #ff-approvals — waiting for staff…"); }
  }
  async function publish(u, eff, id = run.current) {
    setStage(5); say("sync › upserting website tables…"); await sleep(700); if (run.current !== id) return;
    const d = u.data;
    setSite(s => { const n = structuredClone(s), now = "just now";
      if (eff.roster?.action === "add" && !n.roster.includes(d.player)) n.roster.push(d.player);
      if (eff.roster?.action === "remove") n.roster = n.roster.filter(p => p !== d.player);
      if (u.type === "fixture") n.fixtures.unshift({ t: `${d.home} vs ${d.away}`, k: d.kickoff ? new Date(d.kickoff).toLocaleString([], { dateStyle: "medium", timeStyle: "short" }) : "Time TBC" });
      if (u.type === "result") n.results.unshift({ t: `${d.home} ${d.homeScore}–${d.awayScore} ${d.away}`, g: (d.goals || []).join(", ") });
      if (u.type === "broadcast") n.live = { t: `${d.home} vs ${d.away}`, v: d.voiceUrl, y: d.youtube, s: d.status };
      if (u.type === "standings") n.table = d.rows;
      n.feed.unshift({ t: ({ signing: `${d.player} signs for ${d.team}`, release: `${d.player} leaves ${d.team}`, transfer: `${d.player}: ${d.from} → ${d.to}`, fixture: `Fixture: ${d.home} vs ${d.away}`, result: `FT: ${d.home} ${d.homeScore}–${d.awayScore} ${d.away}`, broadcast: "Broadcast link added", standings: "League table updated" })[u.type] || u.type, w: now });
      n.feed = n.feed.slice(0, 6); return n; });
    setFlash(u.type); setTimeout(() => setFlash(""), 1600);
    setStage(6); say("sync › published ✓ website updated for every visitor (history saved for /undo)", "ok"); toast("Demo website updated");
  }
  const approve = () => { say("approval › Approved by @DemoAdmin", "ok"); publish(res.u, res.eff); };
  const reject = () => { say("approval › Rejected by @DemoAdmin — nothing published", "warn"); setStage(7); };
  const STG = ["Announcement", "Detected", "Extracted", "Validated", "Approval", "Syncing", "Website updated"];
  const fields = res?.u ? Object.entries(res.u.data).filter(([k, v]) => v !== null && v !== undefined && k !== "kickoffRaw" && !(Array.isArray(v) && !v.length)) : [];
  return html`<${Shell} route="ff-demo"><${Sec} kick="INTERACTIVE DEMO" title="Watch an announcement become a website update">
    <p class="ffp"><span class="ffdemo-tag">DEMO</span> Everything here is fictional (Northbridge FC, Demo Premier League) and runs in your browser with FootyFlow's real parser — no Discord server or database is touched.</p>
    <div class="ffscen" role="tablist">${SCEN.map(([k, t], i) => html`<button key=${k} role="tab" aria-selected=${sc === i} class=${sc === i ? "on" : ""} onClick=${() => pick(i)}>${t}</button>`)}</div>
    <ol class="ffstage">${STG.map((t, i) => html`<li key=${t} class=${(stage === 7 && i >= 4) || (stage === 9 && i >= 2) ? "ffxx" : i < stage || stage === 6 ? "done" : i === stage ? "on" : ""}>${t}</li>`)}</ol>
    <div class="ffdemo">
      <div class="ffcol">
        <div class="ffdisc"><div class="dh"><span class="hash">#</span>${kind}<span class="srv">Demo Premier League</span></div>
          <div class=${"dm" + (stage >= 0 ? " in" : "")}><span class="ffav">DPL</span><div><b>League Staff <i>STAFF</i></b><textarea value=${text} onInput=${e => setText(e.target.value)} aria-label="Announcement text (editable)" rows="4"></textarea></div></div>
          <div class="dctl"><label>Channel <select value=${kind} onChange=${e => setKind(e.target.value)}>${["signings", "releases", "transfers", "fixtures", "results", "standings", "broadcasts", "suspensions", "announcements"].map(k => html`<option key=${k}>${k}</option>`)}</select></label>
            <button class="ffbtn" disabled=${!cfg} onClick=${go}>▶ Post announcement</button></div>
          <p class="muted small">Edit the text to try your own — e.g. add “rumour” or a question mark and watch it get ignored.</p></div>
        <div class="ffterm" ref=${term} aria-live="polite"><div class="th"><i></i><i></i><i></i><span>footyflow — demo</span></div>${log.length ? log.map((l, i) => html`<div key=${i} class=${"ln " + l.cls}><span>${l.ts}</span>${l.t}</div>`) : html`<div class="ln dim">$ waiting for an announcement…</div>`}<div class="ln cur">▌</div></div>
      </div>
      <div class="ffcol">
        ${res?.ignore && html`<div class="ffcard warnbox ffpop"><b>Ignored</b><p>${res.ignore}. FootyFlow doesn't publish rumours, jokes, questions or unknown formats.</p></div>`}
        ${res?.u && html`<div class="ffcard ffpop"><b>Extracted · ${res.u.type}</b><div class="ffkv">${fields.map(([k, v]) => html`<div key=${k}><span>${k}</span><code>${Array.isArray(v) ? (typeof v[0] === "object" ? v.map(r => `${r.pos}. ${r.team} ${r.pts}`).join(" · ") : v.join(", ")) : String(v)}</code></div>`)}</div>
          ${res.eff.roster && html`<p class="ffchg">Roster change: <b>${res.eff.roster.action}</b> ${res.eff.roster.player}</p>`}${res.eff.notes.map(n => html`<p key=${n} class="ffchg">${n}</p>`)}</div>`}
        ${res?.u && !res.auto && stage >= 4 && html`<div class=${"ffappr ffpop" + (stage > 4 ? " decided" : "")}><div class="ah"><img src="assets/footyflow/favicon-64.png" alt=""/>FootyFlow · Approval needed</div><b>${res.u.type.toUpperCase()}</b>
          <ul>${res.reasons.map(r => html`<li key=${r}>${r}</li>`)}</ul>
          <div class="ab"><button class="ok" disabled=${stage !== 4} onClick=${approve}>Approve</button><button disabled=${stage !== 4} onClick=${() => toast("In the real bot, Edit opens a form to correct fields")}>Edit</button><button class="no" disabled=${stage !== 4} onClick=${reject}>Reject</button></div><small>Powered by FootyFlow</small></div>`}
        <div class=${"ffsite" + (flash ? " ffflash" : "")}><div class="ffsh"><i></i><i></i><i></i><span>northbridge-fc.example · DEMO website</span></div>
          <div class="ffsb"><div class=${flash === "signing" || flash === "release" ? "hl" : ""}><b>Squad (${site.roster.length})</b><p>${site.roster.join(" · ")}</p></div>
            <div class=${flash === "fixture" ? "hl" : ""}><b>Fixtures</b>${site.fixtures.length ? site.fixtures.slice(0, 2).map((f, i) => html`<p key=${i}>${f.t} · ${f.k}</p>`) : html`<p class="muted">None yet</p>`}</div>
            <div class=${flash === "result" ? "hl" : ""}><b>Results</b>${site.results.length ? site.results.slice(0, 2).map((r, i) => html`<p key=${i}>${r.t}${r.g ? html`<small> ⚽ ${r.g}</small>` : ""}</p>`) : html`<p class="muted">None yet</p>`}</div>
            <div class=${flash === "broadcast" ? "hl" : ""}><b>Watch live</b>${site.live ? html`<p>${site.live.s === "live" ? "🔴 " : ""}${site.live.t}</p><p class="btnrow"><span class="ffmini">Watch on Discord</span>${site.live.y && html`<span class="ffmini">YouTube</span>`}</p>` : html`<p class="muted">No broadcast</p>`}</div>
            <div class=${flash === "standings" ? "hl" : ""}><b>Table</b>${site.table.length ? site.table.map(r => html`<p key=${r.team}>${r.pos}. ${r.team} <small>${r.pts} pts</small></p>`) : html`<p class="muted">Not published</p>`}</div>
            <div><b>Activity</b>${site.feed.length ? site.feed.map((f, i) => html`<p key=${i}>${f.t} <small>${f.w}</small></p>`) : html`<p class="muted">Nothing yet</p>`}</div></div>
          <div class="ffsf"><img src="assets/footyflow/favicon-64.png" alt=""/>Powered by FootyFlow</div></div>
        <button class="ffbtn ffg sm" onClick=${() => { setSite(SITE0); setLog([]); setStage(-1); setRes(null); }}>Reset demo website</button>
      </div></div><//><//>`;
}
/* ---------- Status & Studio (real data only) ---------- */
const sbCfg = () => { const c = TEAM.footyflow || {}; return /^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(c.url || "") && c.anonKey ? c : null; };
async function sbq(t, q) { const c = sbCfg(); const r = await fetch(`${c.url}/rest/v1/${t}?${q}`, { headers: { apikey: c.anonKey, Authorization: "Bearer " + c.anonKey } }); if (!r.ok) throw new Error(`${t}: HTTP ${r.status}`); return r.json(); }
const ago = iso => { if (!iso) return "never"; const s = (Date.now() - new Date(iso)) / 1000; return s < 90 ? "just now" : s < 5400 ? Math.round(s / 60) + " min ago" : s < 129600 ? Math.round(s / 3600) + " h ago" : Math.round(s / 86400) + " days ago"; };
function useStatus() {
  const [st, setSt] = useState({ loading: !!sbCfg() });
  useEffect(() => { if (!sbCfg()) return; let off = false; const load = () => sbq("ff_public_status", "select=*").then(r => !off && setSt({ row: r[0] || null, db: true, at: new Date().toISOString() })).catch(e => !off && setSt({ db: false, err: e.message, at: new Date().toISOString() }));
    load(); const t = setInterval(load, 60000); return () => { off = true; clearInterval(t); }; }, []);
  return st;
}
const Dot = ({ s }) => html`<span class=${"ffdot " + s} aria-hidden="true"></span>`;
function Status() {
  const c = sbCfg(), st = useStatus(), r = st.row;
  const rows = !c ? [["Bot connection", "none", "No hosted instance is connected to this site"], ["Database connection", "none", "Not configured"], ["Website synchronisation", "none", "Off"]]
    : st.loading ? [["Checking…", "wait", ""]]
    : [["Bot connection", r?.online ? "ok" : "bad", r ? (r.online ? "Online" : "Offline") + ` · last heartbeat ${ago(r.last_heartbeat)}${r.paused ? " · monitoring paused" : ""}` : "Bot has never reported in"],
       ["Database connection", st.db ? "ok" : "bad", st.db ? "Reachable" : "Unreachable — " + st.err],
       ["Website synchronisation", ffSync.err ? "bad" : ffSync.on ? "ok" : "wait", ffSync.err ? "Error — " + ffSync.err : ffSync.on ? `Active · ${ffSync.n} item(s) merged on this page load` : "Waiting"],
       ["Latest successful synchronisation", r?.last_sync ? "ok" : "none", r?.last_sync ? new Date(r.last_sync).toLocaleString() + ` (${ago(r.last_sync)})` : "None yet"],
       ["Bot version", "none", r?.version ? "v" + r.version : "Unknown"]];
  return html`<${Shell} route="ff-status"><${Sec} kick="SERVICE STATUS" title="FootyFlow status">
    <div class="ffcard ffr ffhosted"><${Badge} k="live"/> <b>FootyFlow is self-hosted.</b> <span class="muted">Each team runs its own copy, so there's no single public service to monitor. FootyFlow Cloud (a hosted version) is <b>planned</b>, not available.</span></div>
    <h3 class="ffh3">${TEAM.name} instance</h3>
    <div class="ffstat">${rows.map(([t, s, d]) => html`<div key=${t} class="ffr"><${Dot} s=${s}/><b>${t}</b><span>${d}</span></div>`)}</div>
    ${!c && html`<p class="muted small">This site hasn't been connected to a FootyFlow database yet, so nothing is measured — and nothing is shown. Admins: add <code>footyflow: { url, anonKey }</code> to <code>TEAM</code> in <code>js/data.js</code>.</p>`}
    ${st.at && html`<p class="muted small">Checked ${new Date(st.at).toLocaleTimeString()} · refreshes every minute. Only measured values are shown.</p>`}
    <div class="ff2col"><div class="ffcard ffr"><b>Incidents</b><p class="muted">No incidents have been published.</p></div><div class="ffcard ffr"><b>Maintenance</b><p class="muted">No maintenance scheduled.</p></div></div><//><//>`;
}

/* ---------- Studio admin (owners/managers signed in on this site). Requests go to ff_commands; the bot carries them out. ---------- */
const CH_KINDS = ["announcements", "signings", "releases", "transfers", "registrations", "fixtures", "reschedules", "results", "standings", "brackets", "suspensions", "rules", "broadcasts", "stats", "awards", "highlights"];
const idList = v => String(v || "").split(/[\s,]+/).map(x => x.trim()).filter(Boolean);
function StudioAdmin({ s }) {
  const A = window.CFC.adminAuth, owner = s.role === "owner", [d, setD] = useState(null), [err, setErr] = useState(null), [k, setK] = useState(0), [cfg, setCfg] = useState(null), [txt, setTxt] = useState(""), [cerr, setCerr] = useState([]), [tab, setTab] = useState("queue");
  const load = async () => { try { const [q, h, e, st, cm, oc] = await Promise.all([A.get("ff_proposals?select=key,status,summary,route,source,league,created_at&status=in.(pending,manual)&order=created_at.desc&limit=50"), A.get("ff_history?select=key,summary,actor,undone,created_at&order=created_at.desc&limit=30"),
      A.get('ff_errors?select=key,where,message,created_at&order=created_at.desc&limit=30'), A.get("ff_status?select=*&key=eq.bot"), A.get("ff_commands?select=*&order=created_at.desc&limit=20"), A.get("ff_config_online?select=*&key=eq.main")]);
      setD({ q, h, e, st: st[0] || null, cm, oc: oc[0] || null }); setErr(null); } catch (x) { setErr(x.message); } };
  useEffect(() => { load(); const t = setInterval(load, 15000); return () => clearInterval(t); }, [k]);
  const ask = async (action, target, note) => { try { await A.rest("POST", "ff_commands", { action, target: target || null, note: note || null, requested_name: s.user }); toast(`Sent to FootyFlow: ${action}${target ? " " + target : ""}. The bot carries it out within ~20 s.`); setK(k + 1); } catch (x) { toast(x.message, true); } };
  const startCfg = async () => { let base = d && d.oc && d.oc.config; if (!base) { toast("No online config yet: import your footyflow.config.json to start.", true); return; } setCfg(JSON.parse(JSON.stringify(base))); setTxt(JSON.stringify(base, null, 2)); setCerr([]); };
  const importFile = async f => { try { const j = JSON.parse(await f.text()); setCfg(j); setTxt(JSON.stringify(j, null, 2)); setCerr([]); } catch (e) { toast("That file isn't valid JSON.", true); } };
  const validate = async c => { const v = await need("config-validate.js"); return v.validateConfig(c); };
  const saveCfg = async () => { let c; try { c = JSON.parse(txt); } catch (e) { setCerr(["Not valid JSON: " + e.message]); return; } const errs = await validate(c); setCerr(errs); if (errs.length) return;
    if (!confirm("Send this configuration to FootyFlow? The bot checks it again, saves it (keeping a .bak of the old file) and restarts itself to load it.")) return;
    try { const v = ((d.oc && d.oc.version) || 0) + 1; await A.rest("POST", "ff_config_online", { key: "main", config: c, version: v, updated_by: s.user, updated_at: new Date().toISOString() }); A.rest("POST", "cfc_audit", { username: s.user, action: "footyflow config v" + v, details: {} }).catch(() => {}); toast("Configuration sent (version " + v + ")"); setK(k + 1); } catch (x) { toast(x.message, true); } };
  const setC = fn => { const n = JSON.parse(txt || "{}"); fn(n); setTxt(JSON.stringify(n, null, 2)); setCfg(n); };
  if (err) return html`<div class="ffcard warnbox"><b>Studio</b><p>${err}</p><p class="muted small">Run supabase/migrations/004_footyflow_studio.sql in your Supabase project to enable Studio.</p></div>`;
  if (!d) return html`<div class="ffskel"><i></i><i></i></div>`;
  const st = d.st, online = st && st.connected && Date.now() - new Date(st.last_heartbeat) < 180e3, up = st && st.started_at ? Math.max(0, (Date.now() - new Date(st.started_at)) / 1000) : null, c2 = cfg && (() => { try { return JSON.parse(txt); } catch (e) { return cfg; } })();
  return html`<div class="ffcard ffr studio"><div class="ffrow"><b>Studio controls</b><span class="muted small">Signed in as ${s.user} (${s.role})</span></div>
    <div class="ffkv"><div><span>Bot</span><code>${online ? "● online" : "○ offline"}${st ? ` · v${st.version || "?"}` : ""}</code></div><div><span>Uptime</span><code>${online && up != null ? (up > 86400 ? Math.floor(up / 86400) + "d " : "") + Math.floor(up % 86400 / 3600) + "h " + Math.floor(up % 3600 / 60) + "m" : "—"}</code></div>
      <div><span>Ping</span><code>${st && st.ping_ms != null ? st.ping_ms + " ms" : "—"}</code></div><div><span>Received / published / errors</span><code>${st ? `${st.received ?? 0} / ${st.published ?? 0} / ${st.errors ?? 0}` : "—"}</code></div>
      <div><span>Monitoring</span><code>${st && st.paused ? "paused" : "active"}</code></div></div>
    <div class="btns">${st && st.paused ? html`<button class="ffbtn" onClick=${() => ask("resume")}>Resume monitoring</button>` : html`<button class="ffbtn ffg" onClick=${() => ask("pause")}>Pause monitoring</button>`}<button class="ffbtn ffg" onClick=${() => setK(k + 1)}>Refresh</button></div>
    <div class="subnav">${[["queue", `Approval queue (${d.q.length})`], ["history", "Sync history"], ["errors", `Errors (${d.e.length})`], ["requests", "Requests"], ...(owner || d.oc ? [["config", "Configuration"]] : [])].map(([t, l]) => html`<button key=${t} class="tab" aria-pressed=${tab === t} onClick=${() => setTab(t)}>${l}</button>`)}</div>
    ${tab === "queue" ? (d.q.length ? html`<ul class="ffl stq">${d.q.map(p => html`<li key=${p.key}><b>${p.summary || p.key}</b> <small class="muted">· ${(p.league && p.league.name) || ""} · ${ago(p.created_at)} · \`${p.key}\`</small>${p.source && p.source.url ? html` · <a class="fflink2" href=${p.source.url} target="_blank" rel="noopener noreferrer">source</a>` : ""}
        <span class="btns"><button class="ffbtn" onClick=${() => confirm(`Approve "${p.summary}"? It updates the Chelsea website only — leagues handle all official signings.`) && ask("approve", p.key)}>Approve</button><button class="ffbtn ffg" onClick=${() => { const n = prompt("Reason (optional)"); if (n !== null) ask("reject", p.key, n); }}>Reject</button></span></li>`)}</ul>` : html`<p class="muted">Nothing waiting for approval.</p>`)
    : tab === "history" ? (d.h.length ? html`<ul class="ffl">${d.h.map(h => html`<li key=${h.key}>${h.undone ? html`<s>${h.summary}</s> (undone)` : h.summary} <small class="muted">· ${h.actor || ""} · ${ago(h.created_at)}</small>${!h.undone ? html` <button class="ffbtn ffg" onClick=${() => confirm(`Undo "${h.summary}" on the website?`) && ask("undo", h.key)}>Undo</button>` : ""}</li>`)}</ul>` : html`<p class="muted">No syncs yet.</p>`)
    : tab === "errors" ? (d.e.length ? html`<ul class="ffl">${d.e.map(e => html`<li key=${e.key}><code>${e.where}</code> ${e.message} <small class="muted">· ${ago(e.created_at)}</small></li>`)}</ul>` : html`<p class="muted">No errors recorded.</p>`)
    : tab === "requests" ? (d.cm.length ? html`<ul class="ffl">${d.cm.map(c => html`<li key=${c.key}>${c.action}${c.target ? " " + c.target : ""} · <b>${c.status}</b>${c.result ? " · " + c.result : ""} <small class="muted">· ${c.requested_name || ""} · ${ago(c.created_at)}</small></li>`)}</ul>` : html`<p class="muted">No requests sent from the website yet.</p>`)
    : html`<div>${d.oc ? html`<p class="small">Online config: version ${d.oc.version} · bot is using version ${d.oc.applied_version || 0}${d.oc.apply_error ? html` · <span class="gno">rejected by the bot: ${d.oc.apply_error}</span>` : ""}</p>` : html`<p class="muted small">No online configuration yet. Import your current footyflow.config.json to start.</p>`}
      ${!owner ? html`<p class="muted">Only the owner can change the bot configuration.</p>` : html`<div class="btns"><button class="ffbtn" onClick=${startCfg} disabled=${!d.oc}>Edit online config</button><label class="ffbtn ffg">Import file…<input type="file" accept="application/json,.json" hidden onChange=${e => e.target.files[0] && importFile(e.target.files[0])}/></label>
          ${c2 ? html`<button class="ffbtn ffg" onClick=${() => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([txt], { type: "application/json" })); a.download = "footyflow.config.json"; a.click(); }}>Export</button>` : ""}</div>
        ${c2 && html`<div class="cfged">
          <h4>Servers, leagues & channels</h4>${(c2.leagues || []).map((l, i) => html`<details key=${i} class="fxd" open=${i === 0}><summary>${l.name || l.id} (${l.role || "primary"})</summary><div class="fg">
            <label class="fl"><span>League name</span><input value=${l.name || ""} onChange=${e => setC(n => { n.leagues[i].name = e.target.value; })}/></label><label class="fl"><span>Discord server ID</span><input value=${l.guildId || ""} onChange=${e => setC(n => { n.leagues[i].guildId = e.target.value.trim(); })}/></label>
            <label class="fl"><span>Role</span><select value=${l.role || "primary"} onChange=${e => setC(n => { n.leagues[i].role = e.target.value; })}><option value="primary">Roster league</option><option value="secondary">Other league (affiliation only)</option></select></label>
            <label class="fl"><span>Trusted role IDs</span><input value=${(l.trustedRoleIds || []).join(", ")} onChange=${e => setC(n => { n.leagues[i].trustedRoleIds = idList(e.target.value); })}/></label></div>
            <div class="fg">${CH_KINDS.map(kd => html`<label key=${kd} class="fl"><span>${kd} channel IDs</span><input value=${((l.channels || {})[kd] || []).join(", ")} onChange=${e => setC(n => { n.leagues[i].channels = n.leagues[i].channels || {}; const v = idList(e.target.value); if (v.length) n.leagues[i].channels[kd] = v; else delete n.leagues[i].channels[kd]; })}/></label>`)}</div>
            <label class="fl"><span>Parser: custom announcement formats (JSON list of { "type", "pattern", "flags" })</span><textarea rows="3" value=${JSON.stringify(l.customFormats || [])} onChange=${e => { try { const v = JSON.parse(e.target.value); setC(n => { n.leagues[i].customFormats = v; }); } catch (x) { toast("Custom formats must be valid JSON", true); } }}></textarea></label></details>`)}
          <h4>Approvals & publishing</h4><div class="fg"><label class="fl"><span>Mode</span><select value=${(c2.publishing || {}).mode || "smart"} onChange=${e => setC(n => { n.publishing = { ...(n.publishing || {}), mode: e.target.value }; })}><option value="smart">Smart (recommended)</option><option value="manual">Approve everything</option><option value="auto">Automatic</option></select></label>
            <label class="fl"><span>Approval channel ID</span><input value=${(c2.management || {}).approvalChannelId || ""} onChange=${e => setC(n => { n.management = { ...(n.management || {}), approvalChannelId: e.target.value.trim() }; })}/></label>
            <label class="fl"><span>Admin role IDs</span><input value=${((c2.management || {}).adminRoleIds || []).join(", ")} onChange=${e => setC(n => { n.management = { ...(n.management || {}), adminRoleIds: idList(e.target.value) }; })}/></label></div>
          <details class="fxd"><summary>Raw JSON</summary><textarea class="jsoned" rows="14" value=${txt} onInput=${e => setTxt(e.target.value)} spellcheck="false"></textarea></details>
          ${cerr.length ? html`<ul class="gno">${cerr.map(x => html`<li key=${x}>${x}</li>`)}</ul>` : ""}
          <div class="btns"><button class="ffbtn" onClick=${saveCfg}>Check & send to FootyFlow</button><button class="ffbtn ffg" onClick=${async () => { let c; try { c = JSON.parse(txt); } catch (e) { return setCerr(["Not valid JSON"]); } const e2 = await validate(c); setCerr(e2); if (!e2.length) toast("Configuration is valid"); }}>Check only</button></div>
          <p class="muted small">Never put tokens or keys in the config: they're refused here, by the database and by the bot.</p></div>`}`}</div>`}</div>`;
}
function Studio() {
  const ss = window.CFC.adminSession(), adm = ss && ["owner", "manager"].includes(ss.role) ? ss : null;
  const c = sbCfg(), st = useStatus(), [d, setD] = useState(null), [err, setErr] = useState(null);
  useEffect(() => { if (!c) return; Promise.all([sbq("ff_activity", "select=*&order=created_at.desc&limit=15"), sbq("ff_broadcasts", "select=*&order=kickoff.desc&limit=8"), sbq("ff_standings", "select=*&order=league_id,pos")]).then(([a, b, s]) => setD({ a, b, s })).catch(e => setErr(e.message)); }, []);
  const cmds = [["Sign / release (your roster)", "/sign player:@… · /release player:@…"], ["Review pending", "/pending"], ["Approve / reject", "/approve id:… · /reject id:…"], ["Undo an update", "/history → /undo history_id:…"], ["Pause / resume", "/pause · /resume"], ["Publishing mode", "/settings mode:smart"], ["Broadcast links", "/broadcast add|list|disable|remove"], ["Channel access", "/channels · /diagnostics"]];
  return html`<${Shell} route="ff-studio"><${Sec} kick="FOOTYFLOW STUDIO" title="Management dashboard">
    ${adm ? html`<${StudioAdmin} s=${adm}/>` : html`<div class="ffcard ffr"><b>Studio controls</b><p class="muted">Owners and managers: <a class="fflink2" href="#admin">sign in as a club admin</a> to approve, reject and undo updates, pause or resume monitoring, read the bot's errors and edit its configuration from here. Everyone else sees the read-only dashboard below.</p></div>`}
    ${!c ? html`<div class="ffcard ffr"><b>Not connected</b><p class="muted">Connect this site to your FootyFlow database to see live activity: add <code>footyflow: { url: "https://YOUR.supabase.co", anonKey: "…" }</code> to <code>TEAM</code> in <code>js/data.js</code>. The anon key is public by design — never paste the service_role key.</p></div>`
      : err ? html`<div class="ffcard warnbox"><b>Couldn't load data</b><p>${err}</p></div>`
      : !d ? html`<div class="ffskel"><i></i><i></i><i></i></div>`
      : html`<div class="ff2col">
        <div class="ffcard ffr"><b>Bot</b><p>${st.row ? html`<${Dot} s=${st.row.online ? "ok" : "bad"}/> ${st.row.online ? "Online" : "Offline"} · v${st.row.version} · last sync ${ago(st.row.last_sync)}` : "No heartbeat yet"}</p></div>
        <div class="ffcard ffr"><b>Recent activity</b>${d.a.length ? html`<ul class="ffl">${d.a.map(x => html`<li key=${x.key}>${x.title} <small class="muted">· ${ago(x.created_at)}</small>${x.source_url && html` · <a class="fflink2" href=${x.source_url} target="_blank" rel="noopener">source</a>`}</li>`)}</ul>` : html`<p class="muted">Nothing published yet.</p>`}</div>
        <div class="ffcard ffr"><b>Broadcasts</b>${d.b.length ? html`<ul class="ffl">${d.b.map(x => html`<li key=${x.key}>${x.home} vs ${x.away} · ${x.platform} · ${x.status}</li>`)}</ul>` : html`<p class="muted">None.</p>`}</div>
        <div class="ffcard ffr"><b>Standings</b>${d.s.length ? html`<ul class="ffl">${d.s.slice(0, 10).map(x => html`<li key=${x.key}>${x.league_name}: ${x.pos}. ${x.team} — ${x.pts} pts</li>`)}</ul>` : html`<p class="muted">None.</p>`}</div></div>`}
    <div class="ffcard ffr"><b>Admin actions (in Discord)</b><div class="ffkv">${cmds.map(([t, c2]) => html`<div key=${t}><span>${t}</span><code>${c2}</code></div>`)}</div></div>
    <div class="ffcard ffr"><b>Configuration backup & restore</b><p class="muted">Use the <a class="fflink2" href="#ff-config">configuration generator</a> to import, edit and export <code>footyflow.config.json</code>. Keep a copy somewhere safe — it contains no secrets.</p></div><//><//>`;
}

/* ---------- Roadmap / FAQ / Support ---------- */
function Roadmap() {
  const cols = [["Released · v0.1.0", "live", ["Discord monitoring + parsing", "Approvals, edit, undo, audit log", "Multi-league affiliation rules", "Supabase sync with RLS", "Broadcast detection + /broadcast", "Docs, tutorial, config generator, demo"]],
    ["Next · v0.2 (planned)", "planned", ["Public GitHub repository + releases", "Studio web admin with Discord sign-in (server-side checks)", "Live config editing without restarts", "More built-in announcement formats", "Tournament bracket parsing"]],
    ["Later (planned)", "planned", ["Optional AI-assisted parsing for messy announcements (opt-in, always approval)", "Official stats & awards ingestion", "Webhook notifications to other services"]],
    ["Future · FootyFlow Cloud", "planned", ["Hosted bot you invite — no server needed", "Per-team isolated data & permissions", "Online dashboard"]]];
  return html`<${Shell} route="ff-roadmap"><${Sec} kick="ROADMAP" title="Where FootyFlow is going"><p class="ffp">Only the first column exists today. Plans can change.</p>
    <div class="ffroad">${cols.map(([t, k, l]) => html`<div key=${t} class="ffcard ffr"><div class="ffrow"><b>${t}</b><${Badge} k=${k}/></div><ul class="ffl">${l.map(x => html`<li key=${x}>${x}</li>`)}</ul></div>`)}</div><//><//>`;
}
const FAQ = [
  ["Does FootyFlow sign or release players?", "No. Leagues handle all official signings, releases, transfers and registrations. FootyFlow only reads what leagues officially announce and updates your website."],
  ["Is it free?", "Yes — FootyFlow is free and open source (MIT). You may pay for hosting if you want it online 24/7 (often around a few dollars a month); Supabase's free tier is usually enough."],
  ["Does it need to be in the league's server?", "It's easiest if the league invites it. If they don't allow bots, follow their Announcement channel into your server, use a relay channel, or right-click → Submit to FootyFlow."],
  ["Can it make mistakes?", "Parsing is pattern-based, so unusual wording can be missed or misread. That's why smart approval is the default, every card links to the source, and any update can be undone."],
  ["Will a transfer in another league remove my player?", "No. Only leagues you mark as roster leagues can change your roster. Other moves just update the player's affiliation history."],
  ["Do I need to keep Claude, my browser or my PC open?", "No — once it's on a host, FootyFlow runs by itself."],
  ["Is my data safe?", "Secrets live only on your server. Your website uses a read-only public key, and private bot tables aren't visible to the public at all."],
  ["Can other teams use it?", "Yes. Nothing is hard-coded to one team — everything is in the config file."],
  ["Is there a hosted version?", "Not yet. FootyFlow Cloud is planned; today FootyFlow is self-hosted."]];
function Faq() { return html`<${Shell} route="ff-faq"><${Sec} kick="FAQ" title="Frequently asked questions">${FAQ.map(([q, a]) => html`<details key=${q} class="ffqa ffr"><summary>${q}</summary><p>${a}</p></details>`)}<//><//>`; }
function Support() {
  const tpl = "**FootyFlow version:** (from /version)\n**Hosting:** (PC / Railway / Render / other)\n**What I expected:**\n**What happened:**\n**Logs (remove IDs you don't want public):**\n";
  return html`<${Shell} route="ff-support"><${Sec} kick="SUPPORT" title="Get help">
    <div class="ff2col">
      <div class="ffcard ffr"><b>Start here</b><ul class="ffl"><li><a class="fflink2" href="#ff-docs-10-troubleshooting">Troubleshooting guide</a></li><li><a class="fflink2" href="#ff-faq">FAQ</a></li><li><a class="fflink2" href="#ff-docs">Full documentation</a></li></ul></div>
      <div class="ffcard ffr"><b>Ask the developers</b><p class="muted">FootyFlow is developed by ${DEV}. Reach them in the Chelsea Discord server.</p><a class="ffbtn" href=${TEAM.discord} target="_blank" rel="noopener">Join the Discord</a></div>
      <div class="ffcard ffr"><b>Report a bug / request a feature</b><p class="muted">Copy this template and post it in the Discord. GitHub issues will open with the public repository.</p><button class="ffbtn ffg" onClick=${() => copyLink(tpl, "Bug report template")}>Copy template</button></div>
      <div class="ffcard ffr warnbox"><b>Security issues</b><p>Don't post vulnerabilities publicly — message the developers privately. <a class="fflink2" href="#ff-docs-security">Security policy</a>. Never share your bot token or service_role key, even with support.</p></div></div><//><//>`;
}

/* ---------- router ---------- */
const MAP = { ff: Overview, "ff-features": Features, "ff-downloads": Downloads, "ff-start": Start, "ff-config": Config, "ff-demo": Demo, "ff-dev": Dev, "ff-changelog": Changelog, "ff-roadmap": Roadmap, "ff-faq": Faq, "ff-support": Support, "ff-status": Status, "ff-studio": Studio };
window.FootyFlow = function FootyFlow({ route }) {
  if (route.startsWith("ff-docs")) return html`<${Docs} route=${route}/>`;
  const C = MAP[route] || Overview; return html`<${C} route=${route}/>`;
};
})();
