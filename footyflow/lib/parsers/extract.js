// Pulls structured bits (links, IDs, teams, dates) out of announcement text.
// Discord messages are UNTRUSTED input: everything here is plain pattern matching, nothing is executed.

export const MAX_LEN = 4000;

export function cleanText(s) {
  return String(s || "").slice(0, MAX_LEN)
    .replace(/```[\s\S]*?```/g, " ")            // code blocks are never announcements
    .replace(/\|\|[\s\S]*?\|\|/g, " ")           // spoilers
    .replace(/(\*\*|__|~~|`)/g, "")
    .replace(/<a?:(\w+):\d+>/g, "")              // custom emoji
    .replace(/[ \t]+/g, " ")
    .replace(/\r/g, "")
    .trim();
}

const RX = {
  invite: /https?:\/\/(?:www\.)?(?:discord\.gg|discord(?:app)?\.com\/invite)\/([A-Za-z0-9-]{2,32})/g,
  channel: /https?:\/\/(?:www\.|ptb\.|canary\.)?discord(?:app)?\.com\/channels\/(\d{17,20})\/(\d{17,20})(?!\/\d)/g,
  youtube: /https?:\/\/(?:www\.|m\.)?(?:youtube\.com\/(?:watch\?v=|live\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/g,
  twitch: /https?:\/\/(?:www\.)?twitch\.tv\/([A-Za-z0-9_]{3,25})/g,
  roblox: /https?:\/\/(?:www\.)?roblox\.com\/users\/(\d{1,15})/g,
  userMention: /<@!?(\d{17,20})>/g,
  discordTime: /<t:(\d{9,11})(?::[tTdDfFR])?>/g
};
const all = (rx, s, map) => [...s.matchAll(new RegExp(rx.source, rx.flags))].map(map);

export function extractLinks(text) {
  return {
    invites: [...new Set(all(RX.invite, text, m => `https://discord.gg/${m[1]}`))],
    voiceChannels: [...new Set(all(RX.channel, text, m => `https://discord.com/channels/${m[1]}/${m[2]}`))],
    youtube: [...new Set(all(RX.youtube, text, m => `https://www.youtube.com/watch?v=${m[1]}`))],
    twitch: [...new Set(all(RX.twitch, text, m => `https://www.twitch.tv/${m[1]}`))],
    robloxIds: [...new Set(all(RX.roblox, text, m => m[1]))],
    discordUserIds: [...new Set(all(RX.userMention, text, m => m[1]))]
  };
}

/** Replace <@id> mentions with the display names Discord gave us (never guessed). */
export function resolveMentions(text, names = {}) {
  return text.replace(/<@!?(\d{17,20})>/g, (m, id) => names[id] ? `@${names[id]}` : m);
}

/** Build an alias → canonical team-name lookup from config. */
export function teamIndex(config) {
  const idx = [];
  const add = (canon, alias) => alias && idx.push({ canon, alias: String(alias).toLowerCase() });
  add(config.team.name, config.team.name); add(config.team.name, config.team.abbreviation);
  for (const a of config.team.aliases || []) add(config.team.name, a);
  for (const [name, aliases] of Object.entries(config.clubs || {})) { add(name, name); for (const a of aliases) add(name, a); }
  return idx.sort((a, b) => b.alias.length - a.alias.length); // longest alias first
}
const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
/** Exact (alias) match of a captured team string; returns canonical name or the trimmed text (marked unknown). */
export function resolveTeam(raw, idx) {
  const s = String(raw || "").replace(/[!.,;:]+$/, "").replace(/^(the)\s+/i, "").trim();
  if (!s) return null;
  const low = s.toLowerCase();
  const hit = idx.find(t => t.alias === low) || idx.find(t => new RegExp(`(^|[^a-z0-9])${esc(t.alias)}([^a-z0-9]|$)`, "i").test(low));
  return hit ? { name: hit.canon, known: true } : { name: s, known: false };
}

/** Timezone offset (minutes) of `tz` at a given UTC instant, via Intl. */
function tzOffset(date, tz) {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-US", { timeZone: tz, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit" }).formatToParts(date).map(x => [x.type, x.value]));
  const asUTC = Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute, +p.second);
  return (asUTC - date.getTime()) / 60000;
}
const MONTHS = { jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5, jul: 6, aug: 7, sep: 8, sept: 8, oct: 9, nov: 10, dec: 11 };
const ZONES = { utc: "UTC", gmt: "UTC", bst: "Europe/London", cet: "Europe/Paris", cest: "Europe/Paris", est: "America/New_York", edt: "America/New_York", et: "America/New_York", cst: "America/Chicago", cdt: "America/Chicago", pst: "America/Los_Angeles", pdt: "America/Los_Angeles", pt: "America/Los_Angeles" };

/**
 * Finds a kickoff time. Priority: Discord <t:unix> timestamp (exact) → written date + time.
 * Returns { iso, raw, exact } or null. A date with no time, or no year that can't be inferred, gives null —
 * FootyFlow never invents a kickoff time.
 */
export function extractDate(text, defaultTz = "UTC", now = new Date()) {
  const dt = [...text.matchAll(RX.discordTime)][0];
  if (dt) return { iso: new Date(+dt[1] * 1000).toISOString(), raw: dt[0], exact: true };
  let y, mo, d, m;
  if ((m = text.match(/\b(\d{4})-(\d{2})-(\d{2})\b/))) { y = +m[1]; mo = +m[2] - 1; d = +m[3]; }
  else if ((m = text.match(/\b(\d{1,2})(?:st|nd|rd|th)?\s+(jan|feb|mar|apr|may|jun|jul|aug|sept?|oct|nov|dec)[a-z]*\.?,?(?:\s+(\d{4}))?/i))) { d = +m[1]; mo = MONTHS[m[2].toLowerCase()]; y = m[3] ? +m[3] : null; }
  else if ((m = text.match(/\b(jan|feb|mar|apr|may|jun|jul|aug|sept?|oct|nov|dec)[a-z]*\.?\s+(\d{1,2})(?:st|nd|rd|th)?,?(?:\s+(\d{4}))?/i))) { mo = MONTHS[m[1].toLowerCase()]; d = +m[2]; y = m[3] ? +m[3] : null; }
  else if ((m = text.match(/\b(\d{1,2})\/(\d{1,2})\/(\d{4})\b/))) { mo = +m[1] - 1; d = +m[2]; y = +m[3]; } // US style m/d/yyyy
  if (mo === undefined || !d) return null;
  const tm = text.match(/\b(\d{1,2})(?::(\d{2}))?\s*(am|pm)\b/i) || text.match(/\b([01]?\d|2[0-3]):([0-5]\d)\b/);
  if (!tm) return null;
  let hh = +tm[1], mm = +(tm[2] || 0);
  if (tm[3]) { const pm = tm[3].toLowerCase() === "pm"; if (hh === 12) hh = pm ? 12 : 0; else if (pm) hh += 12; }
  if (y == null) { // no year written: nearest upcoming occurrence (within ~6 months back), else unknown
    y = now.getUTCFullYear();
    const guess = Date.UTC(y, mo, d);
    if (guess < now.getTime() - 183 * 864e5) y += 1;
  }
  const zm = text.match(/\b(utc|gmt|bst|cest|cet|edt|est|et|cdt|cst|pdt|pst|pt)\b/i);
  const tz = zm ? ZONES[zm[1].toLowerCase()] : defaultTz;
  const naive = new Date(Date.UTC(y, mo, d, hh, mm));
  const off = tzOffset(naive, tz);
  const iso = new Date(naive.getTime() - off * 60000).toISOString();
  return { iso, raw: m[0] + " " + tm[0] + (zm ? " " + zm[0] : ""), exact: false, tz };
}
