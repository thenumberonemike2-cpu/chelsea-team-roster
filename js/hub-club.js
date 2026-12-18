/* Club hub — social hub (and later Chelsea TV, trophies, Hall of Fame, awards, museum, archives, kits…).
   Loaded only when one of these pages opens. Real, management-approved data only. */
(() => {
const C = window.CFC, { html, useState, useMemo } = C;
const { D, CLUBS, Hero, Band, Empty } = C;
const PAGES = window.CFC_PAGES, TEAM = C.TEAM;
const safe = u => /^https:\/\/[^\s"'<>]+$/.test(u || "") ? u : "";

/* ================= 27. Club social hub ================= */
const ST = {
  discord: ["Chelsea Discord", "Our club server", "#5865F2"], league: ["League servers", "Official league Discords", "#5b8fff"], broadcast: ["Broadcast servers", "Where matches are streamed", "#ff4d61"],
  voice: ["Streaming voice channels", "Join the match audio", "#22c98a"], roblox_group: ["Roblox group", "", "#e2e2e2"], roblox_game: ["Roblox game", "", "#e2e2e2"],
  youtube: ["YouTube", "", "#ff0033"], tiktok: ["TikTok", "", "#25f4ee"], footyflow: ["FootyFlow", "", "#d6b25e"], other: ["More links", "", "#9a9890"]
};
const ICON = { discord: "M20 5.3A17 17 0 0 0 15.7 4l-.5 1.1a15.6 15.6 0 0 0-4.4 0L10.3 4A17 17 0 0 0 6 5.3C3.3 9.3 2.6 13.2 3 17a17 17 0 0 0 5.2 2.6l1.1-1.8a11 11 0 0 1-1.7-.8l.4-.3a12 12 0 0 0 10 0l.4.3-1.7.8 1.1 1.8A17 17 0 0 0 21 17c.4-4.4-.7-8.3-1-11.7ZM9.5 14.7c-1 0-1.8-.9-1.8-2s.8-2 1.8-2 1.8.9 1.8 2-.8 2-1.8 2Zm5 0c-1 0-1.8-.9-1.8-2s.8-2 1.8-2 1.8.9 1.8 2-.8 2-1.8 2Z",
  youtube: "M21.6 7.2a2.5 2.5 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4A2.5 2.5 0 0 0 2.4 7.2 26 26 0 0 0 2 12a26 26 0 0 0 .4 4.8 2.5 2.5 0 0 0 1.8 1.8C5.8 19 12 19 12 19s6.2 0 7.8-.4a2.5 2.5 0 0 0 1.8-1.8A26 26 0 0 0 22 12a26 26 0 0 0-.4-4.8ZM10 15V9l5.2 3Z",
  tiktok: "M16.6 5.8A4.3 4.3 0 0 1 15.5 3h-3.1v12.4a2.6 2.6 0 1 1-1.8-2.5V9.7a5.7 5.7 0 1 0 4.9 5.7V9.1a7.4 7.4 0 0 0 4.3 1.4V7.4a4.3 4.3 0 0 1-3.2-1.6Z",
  roblox: "M5.2 2 2 18.8 18.8 22 22 5.2Zm8.5 13.6-4.8-1 .9-4.7 4.8.9Z", link: "M10 14a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1M14 10a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1" };
const iconOf = t => t === "discord" || t === "league" || t === "broadcast" || t === "voice" ? "discord" : t === "roblox_group" || t === "roblox_game" ? "roblox" : ICON[t] ? t : "link";
function links() {
  const L = [], seen = new Set(), add = x => { const url = safe(x.url); if (!url || seen.has(url)) return; seen.add(url); L.push({ ...x, url, type: ST[x.type] ? x.type : "other" }); };
  if (TEAM.discord) add({ type: "discord", name: TEAM.name + " Discord", url: TEAM.discord, description: "Our official club server — announcements, matches and community.", badge: "chelsea" });
  (D.SOCIAL || []).forEach(add);
  (C.liveStore.data.b || []).filter(b => b.enabled && (b.invite || b.channelUrl)).forEach(b => add({ type: b.invite ? "broadcast" : "voice", name: b.server || b.title || "Broadcast", url: b.invite || b.channelUrl, description: b.match || "Match broadcast", badge: b.icon || "" }));
  return L;
}
function Social() {
  const L = useMemo(links, []), [f, setF] = useState("all");
  const types = Object.keys(ST).filter(t => L.some(x => x.type === t)), shown = L.filter(x => f === "all" || x.type === f);
  const badge = x => { const k = x.badge && CLUBS[x.badge]; const src = k ? k.img : /^(assets\/|https:\/\/)/.test(x.badge || "") ? x.badge : "";
    return src ? html`<img class="soimg" src=${src} alt="" loading="lazy"/>` : html`<span class="soic" style=${{ color: ST[x.type][2] }}><svg viewBox="0 0 24 24" aria-hidden="true"><path d=${ICON[iconOf(x.type)]} fill=${iconOf(x.type) === "link" ? "none" : "currentColor"} stroke=${iconOf(x.type) === "link" ? "currentColor" : "none"} stroke-width="2"/></svg></span>`; };
  return html`<main class="page"><${C.Hero} sm kick="CLUB" title="SOCIAL HUB"><p>Every official ${TEAM.name} link in one place: our Discord, league servers, broadcasts, Roblox, YouTube, TikTok and FootyFlow.</p><//>
    <${Band} first>
      ${types.length > 1 && html`<div class="tabs" role="group" aria-label="Filter">${[["all", "All"], ...types.map(t => [t, ST[t][0]])].map(([k, t]) => html`<button key=${k} class="tab" aria-pressed=${f === k} onClick=${() => setF(k)}>${t}</button>`)}</div>`}
      <div class="sogrid">${shown.map(x => html`<article key=${x.url} class="panel socard" style=${{ "--c": ST[x.type][2] }}>${badge(x)}
          <div class="sotx"><small>${ST[x.type][0]}</small><h3>${x.name || ST[x.type][0]}</h3>${(x.description || ST[x.type][1]) && html`<p class="muted small">${x.description || ST[x.type][1]}</p>`}</div>
          <div class="btns"><a class="btn sm mag" href=${x.url} target="_blank" rel="noopener noreferrer">Open ↗</a><button class="btn sm o" onClick=${() => C.copyLink(x.url, x.name || "Link")} aria-label=${"Copy link to " + (x.name || "this")}>Copy</button></div></article>`)}
        <article class="panel socard" style=${{ "--c": ST.footyflow[2] }}><img class="soimg" src="assets/footyflow/icon.png" alt=""/><div class="sotx"><small>FootyFlow</small><h3>FootyFlow</h3><p class="muted small">Our Discord bot that keeps this site in sync with league announcements.</p></div><div class="btns"><a class="btn sm mag" href="#ff">Open</a></div></article>
      </div>
      ${L.length <= 1 && html`<p class="muted small">More links (league servers, Roblox group and game, YouTube, TikTok) appear here once management adds them to <code>SOCIAL</code> in js/data.js or publishes them online. Only official links are listed.</p>`}
    <//></main>`;
}
PAGES.social = Social;

window.CFC_CLUB = { links };
})();
