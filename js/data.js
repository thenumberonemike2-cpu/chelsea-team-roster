/* =====================================================================
   CHELSEA (virtual competitive club) — ALL SITE DATA LIVES HERE
   ---------------------------------------------------------------------
   Edit this file, save, upload to GitHub. Every page reads from it.
   Empty lists [] show a professional "nothing yet" state.
   Full field-by-field guide: README.md
   ===================================================================== */

window.CLUB_DATA = {

  TEAM: {
    name: "Chelsea",
    short: "CHE",
    tagline: "Official squad",
    season: "Chelsea S1",
    discord: "https://discord.gg/YGpp89T4Ym",
    logo: "assets/crest.png",
    captain: "",        // username of the captain, e.g. "Ihkira"
    viceCaptain: "",    // username of the vice-captain
    /* FootyFlow website sync (optional). Paste your Supabase Project URL + the PUBLIC "anon" key.
       NEVER put the service_role key here — this file is public.  e.g. { url: "https://abcd.supabase.co", anonKey: "eyJ..." } */
    footyflow: { url: "https://zaswgkknmfgdeilndrkj.supabase.co", anonKey: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inphc3dna2tubWZnZGVpbG5kcmtqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTc3MDU1MDAsImV4cCI6MjExMzI4MTUwMH0.RaDXCTFpnhJZiUvDk3bgugq1-p7hi9N97aX4VBRAj1c", adminDomain: "admins.chelsea.local" }
  },

  /* About Us page. Leave "" / [] for anything not decided yet. */
  ABOUT: {
    intro: "Chelsea is a virtual competitive football club on Roblox, currently in Chelsea S1.",
    robloxGroup: "",  // optional: the club's Roblox group link (https://www.roblox.com/communities/…)
    history: "",
    ambitions: []       // e.g. ["Win RFL S6", "Build a top academy"]
  },

  /* Club & league badges. Also add opponents here so their badges show
     in fixtures, results, the table and transfers.
     key: { name, img }   img = relative path, or "" for a styled monogram
     league: optional league key (e.g. "rfl"). When FootyFlow reports a player's new club in that
     league, their old club in the same league moves to "former" automatically. */
  CLUBS: {
    chelsea:  { name: "Chelsea",       img: "assets/crest.png" },
    metz:     { name: "Stade de Metz", img: "assets/badges/metz.webp" },
    rfl:      { name: "RFL",           img: "assets/badges/rfl.webp", type: "league" },
    sudwald:  { name: "Sudwald",       img: "assets/badges/sudwald.webp" },
    elbe:     { name: "Elbestadt",     img: "assets/badges/elbe.webp" },
    valla:    { name: "Valladolid",    img: "assets/badges/valla.webp" },
    ifa:      { name: "IFA",           img: "assets/badges/ifa.webp", type: "league" },
    mex:      { name: "Mexico",        img: "assets/badges/mex.webp" },
    marbella: { name: "Marbella",      img: "assets/badges/marbella.webp" },
    murcia:   { name: "Murcia",        img: "assets/badges/murcia.webp", league: "rfl" }
  },

  /* Players
     name, pos (GK | DEF | MID | ATT), clubs [current keys], former [previous keys]
     optional: photo, number, secondary ["DEF"...], achievements ["..."],
               stats { apps, goals, assists, cleanSheets, saves, potm },
               joined "2026-11-01" (date they joined Chelsea),
               timeline [{ date: "2026-11-01", text: "Joined Chelsea" }],
               style "Box-to-box", strengths ["..."], weaknesses ["..."], scouting "written report",
               attributes { pace: 80, shooting: 70, passing: 75, dribbling: 72, defending: 50, physical: 65 }
                 (only real management evaluations, 0–100 — leave out to show "not evaluated")
               available false + availabilityNote "Exams until Friday" (management-confirmed only; default = available)
               primary "murcia" | "chelsea" — the team the player has said takes priority when matches clash (leave out if not confirmed)
     Badges: a CLUBS entry with type: "league" (RFL, IFA) counts as a league, everything else as a club,
     so "clubs" can hold active leagues and "former" former leagues / previous clubs.            */
  PLAYERS: [
    { name: "form",        pos: "GK",  clubs: ["metz"],       former: ["rfl"], photo: "assets/players/form.webp" },
    { name: "vivid",       pos: "GK",  clubs: ["murcia", "rfl"], former: [], photo: "assets/players/vivid.webp" },
    { name: "ansf",        pos: "GK",  clubs: ["sudwald"],    former: [], photo: "assets/players/ansf.webp" },
    { name: "seizecesar",  pos: "GK",  clubs: [],             former: [], photo: "assets/players/seizecesar.webp" },
    { name: "just_lunamn", pos: "GK" , clubs: ["mex", "rfl"], former: [], photo: "assets/players/just_lunamn.webp" },
    { name: "liamish",     pos: "DEF", clubs: ["rfl"],        former: [], photo: "assets/players/liamish.webp" },
    { name: "carlos",      pos: "DEF", clubs: ["elbe"],       former: [], photo: "assets/players/carlos.webp" },
    { name: "doofy",       pos: "DEF", clubs: ["rfl"],        former: [], photo: "assets/players/doofy.webp" },
    { name: "4_zemn",      pos: "DEF", clubs: ["valla"],      former: [], photo: "assets/players/4_zemn.webp" },
    { name: "biggytoure",  pos: "DEF", clubs: [],             former: ["ifa"], photo: "assets/players/biggytoure.webp" },
    { name: "Pm200212",    pos: "MID", clubs: ["marbella"],   former: [], photo: "assets/players/Pm200212.webp" },
    { name: "lalpooop",    pos: "MID", clubs: ["ifa"],        former: [], photo: "assets/players/lalpooop.webp" },
    { name: "gen1pokemon", pos: "MID", clubs: [],             former: ["ifa"], photo: "assets/players/gen1pokemon.webp" },
    { name: "Ihkira",      pos: "ATT", clubs: ["elbe"],       former: [], photo: "assets/players/Ihkira.webp" },
    { name: "nenxfl",      pos: "ATT", clubs: [],             former: ["rfl"], photo: "assets/players/nenxfl.webp" },
    { name: "nemaxfv",     pos: "ATT", clubs: [],             former: ["ifa"], photo: "assets/players/nemaxfv.webp" }
  ],

  /* Management. role: "Owner" | "Co-Owner" | "Manager" | "Assistant Manager" | "Captain" | "Vice-Captain" | "Coach"
     e.g. { name: "username", role: "Manager", photo: "assets/players/username.webp" }   */
  STAFF: [],

  /* Fixtures. kickoff = ISO time WITH timezone so the countdown is right everywhere.
     opponent = a CLUBS key (for the badge) or a plain name. status: "confirmed" | "tbc" | "postponed"
     e.g. { kickoff: "2027-01-10T20:00:00-05:00", opponent: "Opponent FC", comp: "RFL S6", home: true, status: "confirmed" } */
  FIXTURES: [],

  /* Results.
     e.g. { date: "2027-01-03", opponent: "Opponent FC", comp: "RFL S6", home: true, for: 2, against: 1,
            goals: [{ scorer: "Ihkira", assist: "nemaxfv", min: 12 }], potm: "Ihkira", notes: "" }
     Optional recorded match data (powers Analytics, Compare and replays — leave out if not recorded):
       formation "2-3-1", captain "vivid", lineup ["names", …starters], subs [{ on: "name", off: "name", min: 20 }],
       positions { name: "CB" }, ratings { name: 7.5 }, saves { name: 4 },
       goals[i].x / .y = where the shot was taken (0–100 across / 0–100 up the pitch),
       heat { name: [[x, y], …] } recorded touch positions (0–100), cards [{ player, type: "yellow" | "red", min }],
       season "S6", video "https://…" (full match), highlights "https://…", screenshots [{ src: "assets/…", caption: "" }], commentary "text",
       goals[i].replay = { ball: [[t, x, y], …], players: { name: [[t, x, y], …] } } — RECORDED positions only (t = seconds); powers the 2D goal replay */
  RESULTS: [],

  /* Training sessions (calendar). start = ISO time WITH timezone.
     e.g. { start: "2027-01-05T19:00:00-05:00", minutes: 60, title: "Team training", where: "Chelsea training server", note: "" } */
  TRAINING: [],

  /* Other teams' fixtures that involve Chelsea players' clubs — for the schedule-conflict tracker.
     Only real, announced fixtures. home/away = CLUBS keys or names.
     e.g. { kickoff: "2027-01-10T20:30:00-05:00", comp: "RFL S6", home: "murcia", away: "valla" } */
  OTHER_FIXTURES: [],

  /* Competitions (brackets, registration, rules, deadlines, transfer windows). Leave out what isn't confirmed.
     e.g. { id: "ifa-cup", name: "IFA Cup", season: "S6", type: "cup",
            registration: { status: "registered" | "open" | "closed" | "not-registered", deadline: "2027-01-01T23:59:00-05:00", note: "" },
            deadlines: [{ date: "2027-01-08T20:00:00-05:00", title: "Squad lists due" }],
            transferWindow: { opens: "2027-01-01T00:00:00-05:00", closes: "2027-01-14T23:59:00-05:00" },
            playoff: { spots: 4 },                          // top N of STANDINGS qualify
            rounds: [{ name: "Quarter-final", matches: [{ home: "chelsea", away: "metz", hs: 2, as: 1, date: "2027-01-10" }] }],
            draw: [{ round: "Quarter-final", home: "chelsea", away: "metz" }],
            rules: "Plain-text rulebook (blank lines start new paragraphs)" } */
  COMPETITIONS: [],

  /* Public scouting notes per opponent (private reports live in Supabase and only show to signed-in managers).
     e.g. { opponent: "metz", formation: "2-3-1", keyPlayers: ["name"], strengths: ["Fast counters"], weaknesses: ["Set pieces"],
            squad: ["name", …], notes: "Observed v Murcia, 3 Jan" (tactical observations), prep: "Press their keeper" (match preparation),
            form: "WWLDW" (their recent results, latest last — only if confirmed) } */
  SCOUTING: [],

  /* Transfer shortlist and free agents — only players who agreed to be listed / are publicly free agents.
     e.g. SHORTLIST: [{ name: "user", pos: "MID", note: "" }]   FREE_AGENTS: [{ name: "user", pos: "GK", source: "RFL free-agent channel", date: "2027-01-02" }] */
  SHORTLIST: [],
  FREE_AGENTS: [],

  /* Confirmed player relationships for the Chemistry map (never guesses).
     type: "teammates" (played together before Chelsea) | "attack" | "defence" (management-confirmed partnerships)
     e.g. { a: "vivid", b: "form", type: "teammates", note: "Both at Metz in RFL S5" } */
  RELATIONSHIPS: [],

  /* League table. badge = CLUBS key or image path. form = last results, newest last, e.g. "WWDLW"
     e.g. { team: "Chelsea", badge: "chelsea", p: 3, w: 2, d: 1, l: 0, gf: 6, ga: 2, form: "WDW" }  (points calculated) */
  STANDINGS: [],

  /* News. category: "Signing" | "Match" | "Result" | "Announcement" | "Achievement" | "Recruitment"
     image (optional) = featured picture, e.g. "assets/news/signing.webp" — without one a styled category banner is shown
     e.g. { date: "2027-01-05", category: "Announcement", title: "Headline", body: "Text", image: "" } */
  NEWS: [],

  /* Transfers. type: "in" | "out". from / to = CLUBS key or plain name.
     e.g. { date: "2027-01-02", player: "username", type: "in", from: "rfl", to: "chelsea", photo: "", note: "" } */
  TRANSFERS: [],

  /* BROADCASTS — where matches are streamed (Discord voice channels, YouTube, other).
     Easiest: build them on the hidden admin page  #match-admin  and press "Copy for data.js".
     platform: "discord" | "youtube" | "other"
     status:   "upcoming" | "live" | "halftime" | "ended" | "offline"
     channelUrl must look like https://discord.com/channels/SERVER_ID/CHANNEL_ID
     invite     must look like https://discord.gg/CODE   (only public invites you're allowed to share)
     e.g. { id: "b1", platform: "discord", title: "Chelsea vs Opponent", server: "RFL Broadcasts", icon: "",
            channel: "Match Stream 1", channelUrl: "https://discord.com/channels/123/456", invite: "https://discord.gg/abc",
            url: "", match: "Chelsea vs Opponent · RFL S6", status: "upcoming", enabled: true } */
  BROADCASTS: [],

  /* LIVE MATCH — the match centre and homepage takeover read this. Update it on #match-admin.
     status: "upcoming" | "live" | "halftime" | "fulltime"
     events: { min: 12, type: "goal" | "pen" | "own" | "yellow" | "red" | "sub" | "note", team: "us" | "them", player: "", assist: "", out: "", text: "" } */
  LIVE: {
    active: false,
    opponent: "",
    opponentBadge: "",
    comp: "",
    home: true,
    kickoff: "",
    status: "upcoming",
    score: [0, 0],
    events: [],
    potm: "",
    report: "",
    broadcast: ""
  },

  /* Honours — ONLY trophies Chelsea has actually won.
     e.g. { title: "RFL S6 Champions", season: "S6", date: "2027-02-01", competition: "RFL", squad: ["names"], note: "", image: "" }
     Future goals go in OBJECTIVES (shown locked and labelled as objectives). */
  TROPHIES: [],
  OBJECTIVES: [],          // e.g. { title: "Win the IFA Cup", season: "S6" }

  /* Awards — real winners only. type: potm | potw | potmonth | golden_boot | golden_glove | best_def | best_mid | best_att |
     goal_month | totw | mvp | loyalty | milestone.  e.g. { type: "potmonth", season: "S6", period: "January", winner: "Ihkira", note: "", team: [] (totw) } */
  AWARDS: [],

  /* Hall of Fame — inductees chosen by management.
     e.g. { name: "vivid", inducted: "2027-03-01", category: "legend" | "captain" | "long_serving" | "record" | "contributor", years: "S4–S6", achievements: ["…"], bio: "", photo: "" } */
  HALL_OF_FAME: [],

  /* Club history (museum, timeline, yearbook) — supplied by management only.
     founded: "2026-06-01", founder: "", identity: "", philosophy: "", values: ["…"],
     timeline: [{ date: "2026-06-01", title: "Club founded", text: "", image: "" }], managers: [{ name: "", from: "", to: "" }],
     victories: [{ date: "", title: "", text: "" }], screenshots: [{ src: "assets/…", caption: "" }] */
  HISTORY: { timeline: [], managers: [], victories: [], screenshots: [], values: [] },

  /* Season archives. The current season is built live from the data above; finished seasons are frozen here
     (copy them in when a season ends — the site never overwrites them).
     e.g. { id: "S5", name: "RFL S5", squad: ["names"], results: [], fixtures: [], standings: [], transfers: [], awards: [], trophies: [],
            management: [{ name, role }], news: [], media: [], records: [{ title: "Biggest win", value: "5–0 v X" }], stats: { name: { apps, goals, assists } } } */
  SEASONS: [],

  /* Chelsea TV / replay centre — only videos you have the right to show (your own uploads or embeddable links).
     e.g. { id: "v1", title: "Goal of the season", url: "https://www.youtube.com/watch?v=…", category: "highlights" | "goals" | "saves" | "edits" |
            "montages" | "trailers" | "interviews" | "documentaries" | "replays" | "full-match", season: "S6", comp: "RFL S6", date: "2027-01-03",
            players: ["Ihkira"], match: "2027-01-03" (result date), featured: true, homepage: true, thumb: "assets/…" (optional), playlist: "Best of S6" } */
  MEDIA: [],

  /* Kits — real kits only (Roblox clothing / group links you own or are allowed to share).
     e.g. { id: "home", name: "Home kit", season: "S6", colors: ["#034694", "#ffffff"], image: "assets/kits/home.png", robloxShirt: "https://www.roblox.com/catalog/…", robloxPants: "", current: true } */
  KITS: [],

  /* Social hub. type: discord | league | broadcast | voice | roblox_group | roblox_game | youtube | tiktok | footyflow | other
     e.g. { type: "league", name: "RFL", url: "https://discord.gg/…", description: "", badge: "rfl" (CLUBS key) or "assets/…" } */
  SOCIAL: [],

  /* Support, sponsorship, ads and analytics — EVERYTHING HERE IS OFF until you fill it in. Nothing is paid or
     activated automatically. Only add links/accounts you own.
     donate: { kofi: "https://ko-fi.com/…", patreon: "https://patreon.com/…", other: [{ name, url }] }
     sponsors: [{ name, logo: "https://…" or "assets/…", url: "https://…", tier: "Main" | "Partner" }]
     premium: { enabled: false, note: "" }  → shows planned supporter perks as "coming later", never takes payments
     ads: { enabled: false, adsenseClient: "ca-pub-0000000000000000", slots: { footer: "1234567890", news: "1234567890" } }
          → AdSense only loads if enabled, the client id is valid AND the visitor accepted ads in the consent banner
     analytics: { enabled: false, goatcounter: "yourcode" } → cookie-free counts, respects Do Not Track, only after consent */
  MONETIZE: { donate: {}, sponsors: [], premium: { enabled: false }, ads: { enabled: false, adsenseClient: "", slots: {} }, analytics: { enabled: false, goatcounter: "" } },

  /* Club tactical plans (shared from the Tactical Lab by management; edited in Control Centre → Tactical plans). */
  TACTIC_PLANS: [],

  /* Published match reports (approved by management). Write them on #reports — generated from the result, then edited.
     e.g. { date: "2027-01-03", opponent: "murcia", title: "Chelsea 2–0 Murcia", text: "…", approvedBy: "vivid" } */
  REPORTS: [],

  /* Trivia — confirmed facts only. e.g. { q: "Which formation…?", options: ["2-3-1", "3-1-2", "2-2-2"], answer: 1, category: "chelsea" | "competitive" | "rf24", source: "" } */
  TRIVIA: [],

  /* Recruitment. status: "open" | "closed" | ""  positions: ["GK","ATT"]  requirements: ["..."] */
  RECRUITMENT: {
    status: "",
    positions: [],
    requirements: [],
    info: ""
  },

  /* OFFICIAL STARTING 7 — only people who can edit this GitHub repo can change it.
     Build it on the hidden admin page  #lineup-editor , press "Copy for data.js",
     and paste the result over this whole LINEUP block.
     xi = 11 usernames in position order (goalkeeper first, then each line left → right). */
  LINEUP: {
    formation: "3-1-2",
    xi: ["vivid", "doofy", "carlos", "liamish", "Pm200212", "nemaxfv", "Ihkira"],   // GK, LB, CB, RB, CM, LST, RST
    subs: [],
    captain: "",
    viceCaptain: "",
    published: "2026-12-18"
  },

  /* Lineup formations, lines from the goalkeeper upwards. */
  /* 7-a-side formations (keeper + 6). Lines go from the keeper up. The first one is the default. */
  FORMATIONS: {
    "2-3-1":    [["GK"], ["CB", "CB"], ["LM", "CM", "RM"], ["ST"]],
    "3-2-1":    [["GK"], ["LB", "CB", "RB"], ["CM", "CM"], ["ST"]],
    "2-2-2":    [["GK"], ["CB", "CB"], ["CM", "CM"], ["ST", "ST"]],
    "3-1-2":    [["GK"], ["LB", "CB", "RB"], ["CM"], ["LST", "RST"]],
    "1-3-2":    [["GK"], ["CB"], ["LM", "CM", "RM"], ["ST", "ST"]],
    "2-1-2-1":  [["GK"], ["CB", "CB"], ["CDM"], ["CAM", "CAM"], ["ST"]],
    "3-3":      [["GK"], ["LB", "CB", "RB"], ["LW", "ST", "RW"]],
    "2-4":      [["GK"], ["CB", "CB"], ["LW", "ST", "ST", "RW"]],
    "4-2":      [["GK"], ["LB", "CB", "CB", "RB"], ["ST", "ST"]],
    "1-1-4":    [["GK"], ["CB"], ["CM"], ["LW", "ST", "ST", "RW"]],
    "1-2-3":    [["GK"], ["CB"], ["CM", "CM"], ["LW", "ST", "RW"]],
    "1-4-1":    [["GK"], ["CB"], ["LM", "CM", "CM", "RM"], ["ST"]],
    "2-1-3":    [["GK"], ["CB", "CB"], ["CM"], ["LW", "ST", "RW"]],
    "4-1-1":    [["GK"], ["LB", "CB", "CB", "RB"], ["CM"], ["ST"]],
    "1-1-1-3":  [["GK"], ["CB"], ["CDM"], ["CAM"], ["LW", "ST", "RW"]],
    "1-1-2-2":  [["GK"], ["CB"], ["CDM"], ["CAM", "CAM"], ["ST", "ST"]],
    "1-1-3-1":  [["GK"], ["CB"], ["CDM"], ["LW", "CAM", "RW"], ["ST"]],
    "1-2-1-2":  [["GK"], ["CB"], ["CDM", "CDM"], ["CAM"], ["ST", "ST"]],
    "1-2-2-1":  [["GK"], ["CB"], ["CDM", "CDM"], ["CAM", "CAM"], ["ST"]],
    "1-3-1-1":  [["GK"], ["CB"], ["LDM", "CDM", "RDM"], ["CAM"], ["ST"]],
    "2-1-1-2":  [["GK"], ["CB", "CB"], ["CDM"], ["CAM"], ["ST", "ST"]],
    "2-2-1-1":  [["GK"], ["CB", "CB"], ["CDM", "CDM"], ["CAM"], ["ST"]],
    "3-1-1-1":  [["GK"], ["LB", "CB", "RB"], ["CDM"], ["CAM"], ["ST"]],
    "2-1-3-1":  [["GK"], ["CB", "CB"], ["CDM"], ["LM", "RM"], ["ST"]]   // 7 including the keeper: wide midfielders
  }
};
