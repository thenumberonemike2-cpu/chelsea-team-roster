/* Info hub — Support Chelsea Labs (donations, sponsors, planned supporter perks), privacy policy and terms.
   Everything money-related is OFF until configured in js/data.js → MONETIZE; nothing here takes payments. */
(() => {
const C = window.CFC, { html, useState } = C;
const { D, Hero, Band, TEAM } = C;
const PAGES = window.CFC_PAGES, MZ = C.MZ || {};
const okUrl = u => /^https:\/\/[^\s"'<>]+$/.test(u || "");
const okImg = u => /^(assets\/[\w./-]+|https:\/\/[^\s"'<>]+)$/.test(u || "");
const UPDATED = "20 December 2026";

function Support() {
  const d = MZ.donate || {}, links = [["Ko-fi", d.kofi], ["Patreon", d.patreon], ...((d.other || []).map(o => [o.name, o.url]))].filter(([n, u]) => n && okUrl(u));
  const sp = (MZ.sponsors || []).filter(s => s && s.name && (!s.url || okUrl(s.url)) && (!s.logo || okImg(s.logo)));
  const PERKS = [["🎨", "Custom dashboard branding", "Your club's colours, logo and banners on every Chelsea Labs dashboard (already free in v0.3)."], ["📊", "Season analytics export", "Download charts and reports for your squad."], ["🛟", "Priority help", "Faster answers when setting up the bots."]];
  return html`<main class="page"><${Hero} sm kick="CHELSEA LABS" title="SUPPORT US"><p>Chelsea Labs builds free tools for competitive Roblox football — MatchFlow, SquadReady, CommsIQ, PitchCast and FootyFlow. Support keeps the bots online and the updates coming.</p><//>
    <div class="wrap"><img class="suphero" src="assets/blender/labs-support.webp" alt="The five Chelsea Labs apps" loading="lazy"/></div>
    <${Band} first><div class="supgrid">
      <section class="panel pad supcard"><h3>Support the project</h3>${links.length ? html`<p class="muted">Every contribution is optional and goes to hosting and development.</p><div class="btns">${links.map(([n, u]) => html`<a key=${n} class="btn mag" href=${u} target="_blank" rel="noopener">Support on ${n}</a>`)}</div>`
        : html`<p class="muted">Donations aren't open yet. The best support right now: use the bots, report bugs in our Discord and tell other teams.</p><a class="btn o" href=${TEAM.discord} target="_blank" rel="noopener">Join our Discord</a>`}</section>
      <section class="panel pad supcard"><h3>Free forever</h3><ul class="supl"><li>All five apps and their source code stay free.</li><li>No ads inside Discord, no selling data.</li><li>Downloads always contain the full current source.</li></ul><a class="btn o" href="#labs">Explore Chelsea Labs</a></section>
      <section class="panel pad supcard"><h3>Supporter perks <span class="tag">${MZ.premium && MZ.premium.enabled ? "Planned" : "Not available yet"}</span></h3><p class="muted small">Ideas we may offer supporters later. Nothing is for sale today.</p>
        <ul class="perks">${PERKS.map(([i, t, x]) => html`<li key=${t}><span>${i}</span><div><b>${t}</b><small>${x}</small></div></li>`)}</ul></section></div><//>
    <${Band}><h2 class="h2">Sponsors & partners</h2>${sp.length ? html`<div class="sponsors">${sp.map(s => html`<a key=${s.name} class="sponsor" href=${s.url || null} target="_blank" rel="noopener sponsored">${s.logo ? html`<img src=${s.logo} alt="" loading="lazy"/>` : ""}<b>${s.name}</b>${s.tier ? html`<small>${s.tier}</small>` : ""}</a>`)}</div>`
      : html`<div class="panel pad spempty"><div><h3>Become a partner</h3><p class="muted">Leagues, creators and communities: partner placements on the website and match graphics, shown only with clear labelling. Message the owner on Discord.</p></div><a class="btn mag" href=${TEAM.discord} target="_blank" rel="noopener">Contact us</a></div>`}<//></main>`;
}

const Doc = ({ title, kick, children }) => html`<main class="page"><${Hero} sm kick=${kick} title=${title}><p>Last updated ${UPDATED}. Draft — written in plain English for a fan site, not legal advice.</p><//><${Band} first><article class="panel pad legal">${children}</article><//></main>`;
function Privacy() {
  return html`<${Doc} kick="LEGAL" title="PRIVACY">
    <h3>Who we are</h3><p>${TEAM.name} is a virtual competitive football club on Roblox, run by volunteers. This site is hosted on GitHub Pages.</p>
    <h3>Browsing without an account</h3><p>No account is needed to browse. Your settings (theme, effects, audio volume, favourites, tactics plans) are stored only in your own browser (localStorage) and never sent to us.</p>
    <h3>Accounts</h3><p>If you create an account we store: your email (for sign-in), display name, optional Roblox username and avatar, your role, and preferences you choose. Sign-in is handled by Supabase. Passwords are never visible to us. You can download your data and delete your account from Account → Settings.</p>
    <h3>Players and availability</h3><p>Verified players' availability answers and Starting 7 selections are visible to club management. Evaluations are private to management (and, for voice scores, the player).</p>
    <h3>Chelsea Labs voice sessions</h3><p>CommsIQ only records people who press "I agree to be recorded" in our Discord. Audio is turned into text on the bot's computer and never saved; quoted lines are deleted after 30 days; you can withdraw or delete your voice data at any time.</p>
    <h3>Embedded content</h3><p>Chelsea Radio and Chelsea TV use YouTube's embedded player, which may set cookies under YouTube's policy. Fonts load from Google Fonts.</p>
    <h3>Ads and statistics</h3><p>${C.adsReady && C.adsReady() ? "Ads (Google AdSense) are shown only if you allow them in the consent banner." : "There are no ads on this site."} ${C.statsReady && C.statsReady() ? "Visit counting (GoatCounter: no cookies, no personal data) runs only if you allow it, and never when your browser sends Do Not Track." : "We don't run visitor analytics."}</p>
    <h3>Children</h3><p>Roblox players can be young. Accounts store no real names, ages or addresses; please don't put personal information in your profile.</p>
    <h3>Contact</h3><p>Questions or deletion requests: message the club owner in our <a href=${TEAM.discord} target="_blank" rel="noopener">Discord</a>.</p><//>`;
}
function Terms() {
  return html`<${Doc} kick="LEGAL" title="TERMS">
    <h3>Using the site</h3><p>Be respectful. Don't try to break, overload or get around the site's permissions. Management may suspend accounts that break these terms or the team rules.</p>
    <h3>Not official</h3><p>${TEAM.name} is not affiliated with or endorsed by Chelsea FC, Roblox or any league. Official signings, releases and registrations are decided by the leagues, never by this site.</p>
    <h3>Content</h3><p>Player graphics and club material belong to their creators. Badges and logos belong to their owners. Don't reuse them without permission.</p>
    <h3>Chelsea Labs software</h3><p>MatchFlow, SquadReady, CommsIQ, PitchCast and FootyFlow are provided free under the MIT licence, "as is", without warranty. Keep your bot tokens secret; we never ask for them.</p>
    <h3>Changes</h3><p>We may update these terms; the date at the top shows the latest version.</p><//>`;
}
Object.assign(PAGES, { support: Support, privacy: Privacy, terms: Terms });
})();
