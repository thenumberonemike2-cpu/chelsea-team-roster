// Default announcement formats. Each returns { type, data } or null.
// Leagues can add their own regex formats in config (leagues[].customFormats) — see docs/developers/parsers.md.

const P = "(?:@)?([A-Za-z0-9_.]{3,20})"; // Roblox-style username
const ARROW = "(?:→|->|➡️?|➜|⇒|»|\\bto\\b)";

export const RUMOUR = /\b(rumou?r(ed|s)?|allegedly|reportedly|could|might|maybe|possibly|in talks|interest(ed)? in|linked with|close to|considering|lol|lmao|jk|joke|fake|hypothetical|what if|prediction|predict)\b|\?\s*$/im;

const defaults = [
  { type: "signing", re: new RegExp(`${P}\\s+(?:has\\s+)?(?:officially\\s+)?(?:signed|signs|joined|joins|registered)\\s+(?:for|with|to)?\\s*(.+?)\\s*(?:[.!\\n]|$)`, "i"), map: m => ({ player: m[1], team: m[2] }) },
  { type: "signing", re: new RegExp(`welcome\\s+${P}\\s+to\\s+(.+?)\\s*(?:[.!\\n]|$)`, "i"), map: m => ({ player: m[1], team: m[2] }) },
  { type: "release", re: new RegExp(`${P}\\s+(?:has\\s+been\\s+|was\\s+)?(?:released|released from|leaves|left|departs|departed|deregistered)\\s+(?:from\\s+|by\\s+)?(.+?)\\s*(?:[.!\\n]|$)`, "i"), map: m => ({ player: m[1], team: m[2] }) },
  { type: "transfer", re: new RegExp(`(?:^|\\n)\\s*(?:(?:official\\s+)?transfer|here\\s+we\\s+go|done\\s+deal|official)?\\s*[:|\\-–]?\\s*${P}\\s*[:|\\-–]?\\s*(.+?)\\s*${ARROW}\\s*(.+?)\\s*(?:[.!\\n]|$)`, "i"), map: m => ({ player: m[1], from: m[2], to: m[3] }), needs: /transfer|move|moves|completed|official|here we go/i },
  { type: "suspension", re: new RegExp(`${P}\\s+(?:is\\s+|has\\s+been\\s+)?(?:suspended|banned)\\s*(?:for\\s+)?(.*?)\\s*(?:[.!\\n]|$)`, "i"), map: m => ({ player: m[1], length: m[2] || null }) },
  { type: "result", re: /^\s*(?:ft[:\s-]*|full[- ]time[:\s-]*|result[:\s-]*)?(.+?)\s+(\d{1,2})\s*[-–:]\s*(\d{1,2})\s+(.+?)\s*$/im, map: m => ({ home: m[1], homeScore: +m[2], awayScore: +m[3], away: m[4] }) },
  { type: "fixture", re: /^\s*(?:fixture[:\s-]*|matchday[:\s-]*|md\s*\d+[:\s-]*)?(.+?)\s+(?:vs\.?|v\.?|versus)\s+(.+?)\s*(?:[|\-–,]|$)/im, map: m => ({ home: m[1], away: m[2] }) }
];

export function matchDefault(text, hint) {
  const order = hint ? [...defaults.filter(d => d.type === hint), ...defaults.filter(d => d.type !== hint)] : defaults;
  for (const d of order) {
    if (d.needs && !d.needs.test(text) && hint !== d.type) continue;
    const m = text.match(d.re);
    if (m) return { type: d.type, data: d.map(m), viaHint: d.type === hint };
  }
  return null;
}

export function matchCustom(text, formats = []) {
  for (const f of formats) {
    let re; try { re = new RegExp(f.pattern, f.flags || "i"); } catch { continue; }
    const m = text.match(re);
    if (m && m.groups) return { type: f.type, data: { ...m.groups }, custom: f.name || f.type };
  }
  return null;
}

/** "1. Team Name 24 pts" style table lines → rows. Requires at least 2 rows. */
export function matchStandings(text) {
  const rows = [];
  const re = /^\s*(\d{1,2})[.)\-:]?\s+(.+?)\s*[|\-–:]?\s*(-?\d{1,3})\s*(?:pts|points|p)\b/gim;
  for (const m of text.matchAll(re)) rows.push({ pos: +m[1], team: m[2].trim(), pts: +m[3] });
  return rows.length >= 2 ? rows : null;
}

/** Goalscorer / assist lines inside a result announcement. */
export function matchEvents(text) {
  const goals = [], assists = [];
  for (const m of text.matchAll(/(?:⚽|goals?:|scorers?:)\s*([^\n]+)/gi)) for (const n of m[1].split(/[,&]| and /)) { const v = n.replace(/\(.*?\)|\d+'/g, "").trim(); if (/^@?[A-Za-z0-9_.]{3,20}$/.test(v)) goals.push(v.replace(/^@/, "")); }
  for (const m of text.matchAll(/(?:🅰️?|assists?:)\s*([^\n]+)/gi)) for (const n of m[1].split(/[,&]| and /)) { const v = n.replace(/\(.*?\)|\d+'/g, "").trim(); if (/^@?[A-Za-z0-9_.]{3,20}$/.test(v)) assists.push(v.replace(/^@/, "")); }
  return { goals, assists };
}
