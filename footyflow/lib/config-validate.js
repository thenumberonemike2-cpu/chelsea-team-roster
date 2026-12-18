// Pure config validation (no Node APIs) — shared by the bot and the website config generator.

const SNOWFLAKE = /^\d{17,20}$/;
const CHANNEL_KINDS = ["announcements", "signings", "releases", "transfers", "registrations", "fixtures", "reschedules", "results", "standings", "brackets", "suspensions", "rules", "broadcasts", "stats", "awards", "highlights"];
const MODES = ["auto", "smart", "manual"];

export function validateConfig(c) {
  const errs = [];
  const req = (cond, msg) => { if (!cond) errs.push(msg); };
  req(c && typeof c === "object", "config must be an object");
  if (!c || typeof c !== "object") return errs;
  req(c.team && typeof c.team.name === "string" && c.team.name.trim(), "team.name is required");
  req(!c.team?.aliases || Array.isArray(c.team.aliases), "team.aliases must be an array");
  req(Array.isArray(c.leagues) && c.leagues.length, "leagues must be a non-empty array");
  const ids = new Set();
  for (const [i, l] of (c.leagues || []).entries()) {
    const p = `leagues[${i}]`;
    req(l.id && /^[a-z0-9_-]+$/i.test(l.id), `${p}.id must be letters/numbers/-/_`);
    req(!ids.has(l.id), `${p}.id "${l.id}" is duplicated`); ids.add(l.id);
    req(typeof l.name === "string" && l.name, `${p}.name is required`);
    req(SNOWFLAKE.test(l.guildId || ""), `${p}.guildId must be a Discord server ID (17-20 digits)`);
    for (const [k, list] of Object.entries(l.channels || {})) {
      req(CHANNEL_KINDS.includes(k), `${p}.channels.${k} is not a known channel type (${CHANNEL_KINDS.join(", ")})`);
      req(Array.isArray(list) && list.every(x => SNOWFLAKE.test(x)), `${p}.channels.${k} must be a list of channel IDs`);
    }
    for (const [j, f] of (l.customFormats || []).entries()) { try { new RegExp(f.pattern, f.flags || "i"); } catch (e) { errs.push(`${p}.customFormats[${j}] has an invalid pattern: ${e.message}`); } req(typeof f.type === "string", `${p}.customFormats[${j}].type is required`); }
    for (const k of ["trustedRoleIds", "trustedUserIds"]) req(!l[k] || (Array.isArray(l[k]) && l[k].every(x => SNOWFLAKE.test(x))), `${p}.${k} must be a list of IDs`);
  }
  for (const id of c.affiliation?.rosterLeagues || []) req(ids.has(id), `affiliation.rosterLeagues: unknown league "${id}"`);
  req(MODES.includes(c.publishing?.mode), `publishing.mode must be one of ${MODES.join(", ")}`);
  const mc = c.publishing?.minConfidence;
  req(mc === undefined || (typeof mc === "number" && mc >= 0 && mc <= 1), "publishing.minConfidence must be 0..1");
  const m = c.management || {};
  req(!m.approvalChannelId || SNOWFLAKE.test(m.approvalChannelId), "management.approvalChannelId must be a channel ID");
  req(c.publishing?.mode === "auto" || SNOWFLAKE.test(m.approvalChannelId || ""), "management.approvalChannelId is required unless publishing.mode is auto");
  req(Array.isArray(m.adminRoleIds) && m.adminRoleIds.length, "management.adminRoleIds needs at least one admin role");
  // Secrets must never be in the config file
  const raw = JSON.stringify(c);
  req(!/(token|service_role|password|secret)"\s*:/i.test(raw), "config must not contain tokens, keys or passwords — use .env");
  return errs;
}

export function normaliseConfig(c) {
  const team = { aliases: [], ...c.team };
  const leagues = c.leagues.map(l => ({ channels: {}, trustedRoleIds: [], trustedUserIds: [], formats: ["default"], role: "primary", ...l }));
  const channelIndex = new Map(); // channelId -> { league, kind }
  for (const l of leagues) for (const [kind, list] of Object.entries(l.channels)) for (const id of list) channelIndex.set(id, { league: l, kind });
  return Object.freeze({
    ...c, team, leagues, channelIndex,
    clubs: c.clubs || {},
    affiliation: { rosterLeagues: leagues.filter(l => l.role === "primary").map(l => l.id), trackOtherLeagues: true, removeOnlyOnOwnLeagueRelease: true, ...c.affiliation },
    publishing: { minConfidence: 0.75, autoTypes: [], alwaysApprove: ["signing", "release", "transfer", "suspension"], ...c.publishing },
    catchUp: { enabled: true, maxMessagesPerChannel: 25, maxAgeHours: 24, ...c.catchUp },
    management: { adminRoleIds: [], ...c.management }
  });
}

