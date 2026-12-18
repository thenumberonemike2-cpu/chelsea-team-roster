// Decides what a parsed update means for OUR roster vs. a player's wider league affiliations.
// Rule of thumb: only competitions listed in affiliation.rosterLeagues can add/remove players from our roster.
// Moves between other clubs in other leagues only update the player's affiliation history.

export function rosterEffect(update, league, config) {
  const ours = config.team.name;
  const canChangeRoster = config.affiliation.rosterLeagues.includes(league.id);
  const d = update.data;
  const out = { roster: null, affiliation: null, sensitive: false, notes: [] };
  if (!["signing", "release", "transfer"].includes(update.type)) return out;
  const player = d.player;
  if (update.type === "signing") {
    out.affiliation = { player, league: league.id, club: d.team, status: "current", role: league.role };
    if (d.team === ours) { if (canChangeRoster) { out.roster = { action: "add", player }; out.sensitive = true; } else out.notes.push(`${league.name} is not a roster league — affiliation only`); }
  } else if (update.type === "release") {
    out.affiliation = { player, league: league.id, club: d.team, status: "former", role: league.role };
    if (d.team === ours) {
      if (canChangeRoster) { out.roster = { action: "remove", player }; out.sensitive = true; }
      else out.notes.push(`release in ${league.name} does not affect the ${ours} roster`);
    }
  } else if (update.type === "transfer") {
    out.affiliation = { player, league: league.id, club: d.to, previous: d.from, status: "current", role: league.role };
    if (canChangeRoster && d.to === ours) { out.roster = { action: "add", player }; out.sensitive = true; }
    else if (canChangeRoster && d.from === ours) { out.roster = { action: "remove", player }; out.sensitive = true; }
    else out.notes.push(`move between other clubs — ${ours} roster unchanged`);
  }
  return out;
}
