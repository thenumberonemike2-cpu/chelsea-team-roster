// Turns one Discord message into a parsed update (or a reason to ignore it).
import { cleanText, extractLinks, resolveMentions, teamIndex, resolveTeam, extractDate } from "./extract.js";
import { matchDefault, matchCustom, matchStandings, matchEvents, RUMOUR } from "./patterns.js";

// Channel kind → expected update type
const HINT = { signings: "signing", registrations: "signing", releases: "release", transfers: "transfer", fixtures: "fixture", reschedules: "fixture", results: "result", standings: "standings", broadcasts: "broadcast", suspensions: "suspension", awards: "award", highlights: "highlight", stats: "stats", rules: "rules", brackets: "bracket" };
const INFO_ONLY = new Set(["award", "highlight", "stats", "rules", "bracket", "announcement"]);

/**
 * @param msg { content, authorName, mentions:{id:name}, url, createdAt, embeds:[{title,description}] }
 * @param ctx { config, league, kind }
 * @returns { ignore:string } | { type, data, confidence, issues, links, text }
 */
export function parseAnnouncement(msg, ctx) {
  const { config, league, kind } = ctx;
  const embedText = (msg.embeds || []).map(e => [e.title, e.description, ...(e.fields || []).map(f => `${f.name}: ${f.value}`)].filter(Boolean).join("\n")).join("\n");
  const text = cleanText(resolveMentions([msg.content, embedText].filter(Boolean).join("\n"), msg.mentions));
  if (!text) return { ignore: "empty" };
  if (RUMOUR.test(text)) return { ignore: "looks like a rumour, joke or question" };
  const links = extractLinks(text);
  const idx = teamIndex(config);
  const hint = HINT[kind];
  const issues = [];
  let type, data = {}, confidence = 0.5, via = "default";

  const custom = matchCustom(text, league.customFormats);
  const standings = (hint === "standings" || /standings|table/i.test(text)) && matchStandings(text);
  const isBroadcast = (hint === "broadcast" || /\b(live|stream(ing)?|broadcast|watch)\b/i.test(text)) && (links.voiceChannels.length || links.youtube.length || links.twitch.length || links.invites.length);

  if (custom) { ({ type, data } = custom); via = "custom:" + custom.custom; confidence = 0.9; }
  else if (standings) { type = "standings"; data = { rows: standings.map(r => ({ ...r, team: resolveTeam(r.team, idx).name })) }; confidence = 0.85; }
  else if (isBroadcast && hint !== "result") {
    type = "broadcast";
    const vs = text.match(/(.+?)\s+(?:vs\.?|v\.?)\s+(.+?)\s*(?:[|\-–,\n]|$)/im);
    data = { home: vs ? resolveTeam(vs[1].replace(/^.*?:\s*/, ""), idx)?.name : null, away: vs ? resolveTeam(vs[2], idx)?.name : null,
      voiceUrl: links.voiceChannels[0] || null, invite: links.invites[0] || null, youtube: links.youtube[0] || null, twitch: links.twitch[0] || null,
      platform: links.youtube.length ? "YouTube" : links.twitch.length ? "Twitch" : "Discord",
      status: /\b(live now|we'?re live|is live|now live)\b/i.test(text) ? "live" : /\b(ended|over|finished)\b/i.test(text) ? "ended" : "scheduled" };
    confidence = 0.8;
  } else {
    const m = matchDefault(text, hint);
    if (!m) return INFO_ONLY.has(hint) ? { type: hint, data: { text }, confidence: 0.6, issues: ["stored as an information post only"], links, text } : { ignore: "no known announcement format matched" };
    ({ type, data } = m); confidence = m.viaHint ? 0.85 : 0.7;
  }

  // Normalise teams
  for (const k of ["team", "from", "to", "home", "away"]) if (typeof data[k] === "string") {
    const t = resolveTeam(data[k], idx); data[k] = t.name;
    if (!t.known) { issues.push(`unknown team "${t.name}"`); confidence -= 0.1; }
  }
  if (data.player) data.player = String(data.player).replace(/^@/, "");
  if (["fixture", "broadcast"].includes(type)) {
    const d = extractDate(text, config.team.timezone || "UTC");
    data.kickoff = d ? d.iso : null; data.kickoffRaw = d ? d.raw : null;
    if (!d && !(type === "broadcast" && data.status === "live")) issues.push("no kickoff date/time found"); else if (d && !d.exact) confidence -= 0.05; // a stream that is already live needs no kick-off time
  }
  if (type === "result") Object.assign(data, matchEvents(text));
  if (links.robloxIds.length === 1 && data.player) data.robloxId = links.robloxIds[0];
  if (links.discordUserIds.length === 1 && data.player) data.discordId = links.discordUserIds[0];
  if (hint && type !== hint && !INFO_ONLY.has(hint)) { issues.push(`posted in a ${kind} channel but reads like a ${type}`); confidence -= 0.15; }
  for (const [k, v] of Object.entries(data)) if (v === null && ["player", "team", "home", "away", "to"].includes(k)) issues.push(`missing ${k}`);
  confidence = Math.max(0, Math.min(1, +confidence.toFixed(2)));
  return { type, data, confidence, issues, links, text, via };
}
