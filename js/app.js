/* Chelsea virtual club site. All data comes from js/data.js — edit that file, not this one. */
{
const D = window.CLUB_DATA;
const { TEAM, CLUBS = {}, PLAYERS = [], STAFF = [], FIXTURES = [], RESULTS = [], STANDINGS = [], NEWS = [], TRANSFERS = [], TROPHIES = [], FORMATIONS } = D;
const ABOUT = Object.assign({ intro: "", history: "", ambitions: [] }, D.ABOUT);
const RECRUITMENT = Object.assign({ status: "", positions: [], requirements: [], info: "" }, D.RECRUITMENT);
const { useState, useEffect, useRef, useMemo, useLayoutEffect } = React;
const html = htm.bind(React.createElement);

/* data safety: a typo in data.js is reported in the browser console instead of taking the whole site down */
(() => { const seen = new Set(), ok = [];
  PLAYERS.forEach(p => {
    if (!p || !p.name || !["GK", "DEF", "MID", "ATT"].includes(p.pos) || seen.has(p.name)) { console.warn("data.js: skipped invalid or duplicate player", p); return; }
    seen.add(p.name);
    ["clubs", "former"].forEach(k => { p[k] = (p[k] || []).filter(c => CLUBS[c] || (console.warn(`data.js: unknown club key "${c}" on ${p.name}`), false)); });
    ok.push(p); });
  PLAYERS.splice(0, PLAYERS.length, ...ok);
  if (!CLUBS.chelsea) CLUBS.chelsea = { name: TEAM.name, img: TEAM.logo };
})();

/* ================= core helpers ================= */
const POS = {
  GK:  { label: "Goalkeepers", one: "Goalkeeper", c: "var(--gk)", hex: "#ff9f2e" },
  DEF: { label: "Defenders", one: "Defender", c: "var(--def)", hex: "#3d8bff" },
  MID: { label: "Central Midfielders", one: "Central Midfielder", c: "var(--mid)", hex: "#22c98a" },
  ATT: { label: "Attackers", one: "Attacker", c: "var(--att)", hex: "#ff4d61" },
  TBC: { label: "New signings", one: "Position TBC", c: "var(--gold)", hex: "#d6b25e" } // officially signed, profile not filled in yet
};
const ORDER = ["GK", "DEF", "MID", "ATT"], GROUPS = [...ORDER, "TBC"];
const ROLE = r => r === "GK" ? "GK" : /CB|B$/.test(r) ? "DEF" : /CM|CDM|CAM|M$/.test(r) ? "MID" : "ATT";
const byName = Object.fromEntries(PLAYERS.map(p => [p.name, p]));
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v ? Object.assign({}, d, JSON.parse(v)) : d; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
};
const pad = n => String(n).padStart(2, "0");
const toDate = s => { if (!s) return null; const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(s); const d = m ? new Date(+m[1], m[2] - 1, +m[3]) : new Date(s); return isNaN(d) ? null : d; };
const fmtDate = s => { const d = toDate(s); return d ? d.toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short", year: "numeric" }) : "Date TBA"; };
const fmtTime = s => { const d = toDate(s); return d && /T/.test(s) ? d.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" }) : ""; };
const resultOf = r => +r.for > +r.against ? "W" : +r.for < +r.against ? "L" : "D";
const initials = s => String(s || "?").replace(/[^A-Za-z0-9 ]/g, "").split(/\s+/).map(w => w[0]).join("").slice(0, 3).toUpperCase() || "?";
/* club reference: CLUBS key, image path, or plain name */
const club = x => CLUBS[x] ? CLUBS[x] : /[/.]/.test(x || "") ? { name: "", img: x } : { name: x || "", img: "", mono: initials(x) };
const clubName = x => (club(x).name || x || "") + (CLUBS[x] && CLUBS[x].type === "league" ? " (league)" : ""); // RFL / IFA are leagues, not teams
const captainOf = n => n && (n === TEAM.captain || STAFF.some(s => s.name === n && s.role === "Captain")) ? "C" : n && (n === TEAM.viceCaptain || STAFF.some(s => s.name === n && s.role === "Vice-Captain")) ? "VC" : null;
const sorted = (a, f) => [...a].sort(f);
const sortedResults = () => sorted(RESULTS, (a, b) => (toDate(b.date) || 0) - (toDate(a.date) || 0));

/* stats: manual player stats win; otherwise worked out from RESULTS */
const KEYS = [["apps", "Apps"], ["goals", "Goals"], ["assists", "Assists"], ["cleanSheets", "Clean sheets"], ["saves", "Saves"], ["potm", "POTM"]];
const STATS = {}; let statsKnown = false;
function rebuildStats(extra = []) { // also re-run after every FootyFlow sync (new players, new results)
  const auto = {}; PLAYERS.forEach(p => auto[p.name] = { goals: 0, assists: 0, potm: 0, apps: 0 });
  RESULTS.forEach(r => {
    (r.goals || []).forEach(g => { if (auto[g.scorer]) auto[g.scorer].goals++; if (auto[g.assist]) auto[g.assist].assists++; });
    if (auto[r.potm]) auto[r.potm].potm++;
    (r.lineup || []).forEach(n => auto[n] && auto[n].apps++);
  });
  const anyApps = RESULTS.some(r => r.lineup);
  for (const k in STATS) delete STATS[k];
  [...PLAYERS, ...extra].forEach(p => { const m = p.stats || {}, a = auto[p.name] || { goals: 0, assists: 0, potm: 0, apps: 0 }, o = {};
    KEYS.forEach(([k]) => { o[k] = m[k] != null ? m[k] : (RESULTS.length && k in a && (k !== "apps" || anyApps)) ? a[k] : null; });
    STATS[p.name] = o; });
  statsKnown = PLAYERS.some(p => KEYS.some(([k]) => STATS[p.name][k] != null));
}
rebuildStats();


let toastFn = null;
/* sound hooks: Chelsea Radio (js/radio.js) listens and plays them only if the visitor has audio on */
const sfx = n => { try { dispatchEvent(new CustomEvent("cfc:sfx", { detail: n })); } catch (e) {} };
const toast = (m, err) => { sfx(err ? "error" : /download/i.test(m) ? "download" : "success"); toastFn && toastFn(m, err); };

/* ================= effects engine ================= */
const FX_KEY = "cfc:fx";
const mq = q => window.matchMedia && matchMedia(q).matches;
const fxDefault = () => mq("(prefers-reduced-motion: reduce)") ? "off" : (mq("(pointer: coarse)") || innerWidth < 760) ? "reduced" : "full";
const getFx = () => { try { return localStorage.getItem(FX_KEY) || fxDefault(); } catch (e) { return fxDefault(); } };
const applyFx = v => { document.documentElement.dataset.fx = v; };
applyFx(getFx());
/* Themes (black & gold default) + detailed graphics settings. Saved locally; applied before first paint. */
const THEMES = {
  chelsea: { name: "Chelsea (royal blue)", v: { "--bg": "#021235", "--c1": "#05194a", "--c2": "#08225e", "--line": "#1f3f8c", "--panel": "#061a4d", "--deep": "#020d2b", "--gold": "#e3bf5f", "--gold2": "#f6dc95", "--gold-rgb": "227,191,95", "--mut": "#b4c2e6" } },
  gold: { name: "Black & gold", v: {} },
  blue: { name: "Classic Chelsea blue", v: { "--bg": "#040b1f", "--c1": "#0a1430", "--c2": "#0f1c40", "--line": "#22356a", "--panel": "#0b1636", "--deep": "#060f28", "--gold": "#8fb4ff", "--gold2": "#d4e2ff", "--gold-rgb": "143,180,255", "--mut": "#a7b2cc" } },
  midnight: { name: "Midnight", v: { "--bg": "#000000", "--c1": "#08080c", "--c2": "#0e0e15", "--line": "#23232e", "--panel": "#0a0a10", "--deep": "#050508", "--gold": "#b9a3ff", "--gold2": "#ddd2ff", "--gold-rgb": "185,163,255" } },
  championship: { name: "Championship", v: { "--bg": "#0c0904", "--c1": "#16110a", "--c2": "#1f180d", "--line": "#3a2d16", "--panel": "#18120a", "--deep": "#100c06", "--gold": "#f5c542", "--gold2": "#ffe08a", "--gold-rgb": "245,197,66" } },
  night: { name: "Stadium night", v: { "--bg": "#03100a", "--c1": "#071a10", "--c2": "#0b2417", "--line": "#173a27", "--panel": "#081c12", "--deep": "#04130c", "--gold": "#d6e86a", "--gold2": "#eef7b5", "--gold-rgb": "214,232,106", "--mut": "#9fb3a6" } },
  day: { name: "Stadium day", v: { "--bg": "#1c2a23", "--c1": "#24362d", "--c2": "#2c4236", "--line": "#41604f", "--panel": "#233429", "--deep": "#1a271f", "--gold": "#ffd166", "--gold2": "#ffe7a8", "--gold-rgb": "255,209,102", "--mut": "#c4d1c8" } }
};
const GFX_KEY = "cfc:gfx", GFX0 = { theme: "chelsea", accent: "", quality: "", particles: 22, pstyle: "embers", lights: true, weather: "off", bg: true, tilt: true, parallax: true, intro: true, blur: true, trans: "full", auto: false, time: "off", fog: false, crowd: false, boards: false, flags: false, tunnel: false, pitchdraw: false, victory: false, shared: false };
const getGfx = () => { try { const g = { ...GFX0, ...JSON.parse(localStorage.getItem(GFX_KEY) || "{}") }; if (!g.tv) { if (g.theme === "gold") g.theme = "chelsea"; g.tv = 2; } return g; } catch (e) { return { ...GFX0 }; } }; // tv 2: the Chelsea theme became the default
const hexRgb = h => { const m = /^#?([0-9a-f]{6})$/i.exec(h || ""); return m ? [0, 2, 4].map(i => parseInt(m[1].slice(i, i + 2), 16)) : null; };
const lum = ([r, g, b]) => { const f = c => (c /= 255) <= .03928 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4; return .2126 * f(r) + .7152 * f(g) + .0722 * f(b); };
const contrast = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
function applyGfx(g = getGfx()) {
  const r = document.documentElement, t = THEMES[g.theme] || THEMES.gold;
  Object.keys(THEMES.blue.v).concat("--mut").forEach(k => r.style.removeProperty(k)); Object.entries(t.v).forEach(([k, v]) => r.style.setProperty(k, v));
  const ac = hexRgb(g.accent); if (ac) { const bg = hexRgb(getComputedStyle(r).getPropertyValue("--bg").trim()) || [7, 8, 10]; let c = ac;
    while (contrast(c, bg) < 4.5 && c.some(v => v < 255)) c = c.map(v => Math.min(255, Math.round(v + (255 - v) * .15))); // lighten until readable
    r.style.setProperty("--gold", `rgb(${c})`); r.style.setProperty("--gold2", `rgb(${c.map(v => Math.min(255, v + 50))})`); r.style.setProperty("--gold-rgb", c.join(",")); }
  Object.assign(r.dataset, { lights: g.lights ? "on" : "off", bg: g.bg ? "on" : "off", tilt: g.tilt ? "on" : "off", parallax: g.parallax ? "on" : "off", blur: g.blur ? "on" : "off", trans: g.trans, weather: g.weather, theme: g.theme,
    time: g.time === "auto" ? (() => { const h = new Date().getHours(); return h >= 7 && h < 19 ? "day" : "night"; })() : g.time, fog: g.fog ? "on" : "off", crowd: g.crowd ? "on" : "off", boards: g.boards ? "on" : "off",
    flags: g.flags ? "on" : "off", tunnel: g.tunnel ? "on" : "off", pitchdraw: g.pitchdraw ? "on" : "off" });
}
applyGfx();
const fxFull = () => document.documentElement.dataset.fx === "full";
const fxOn = () => document.documentElement.dataset.fx !== "off";

/* one rAF-throttled scroll listener: reading progress + parallax offset */
(() => { let q = false; const r = document.documentElement;
  // set the vars only on the elements that read them: setting them on <html> restyled the whole page every scroll frame (jank)
  let st; const upd = () => { q = false; const h = r.scrollHeight - innerHeight, sy = fxFull() && r.dataset.parallax !== "off" ? Math.round(scrollY) : 0;
    for (const el of document.querySelectorAll(".prog")) el.style.setProperty("--prog", h > 0 ? Math.min(1, scrollY / h).toFixed(4) : 0);
    for (const el of document.querySelectorAll(".atmo .par,.hero .orbit,.hero .beam")) el.style.setProperty("--sy", sy); };
  addEventListener("scroll", () => { if (!q) { q = true; requestAnimationFrame(upd); } r.classList.add("scrolling"); clearTimeout(st); st = setTimeout(() => r.classList.remove("scrolling"), 180); }, { passive: true }); addEventListener("resize", upd); setTimeout(upd, 0); })();

/* pointer FX: spotlight on buttons/cards, click ripple on buttons, soft cursor glow (desktop, effects on) */
(() => { const r = document.documentElement, SPOT = ".btn,.panel,.card,.ffcard,.ccard,.lcard,.authcard";
  const glow = document.createElement("div"); glow.className = "cglow"; glow.setAttribute("aria-hidden", "true"); document.body.appendChild(glow);
  addEventListener("pointermove", e => { if (e.pointerType !== "mouse" || !fxOn()) return;
    glow.style.setProperty("--cx", e.clientX + "px"); glow.style.setProperty("--cy", e.clientY + "px");
    const el = e.target.closest && e.target.closest(SPOT); if (el) { const b = el.getBoundingClientRect(); el.style.setProperty("--mx", (e.clientX - b.left) + "px"); el.style.setProperty("--my", (e.clientY - b.top) + "px"); }
  }, { passive: true });
  addEventListener("pointerdown", e => { const b = fxOn() && e.target.closest && e.target.closest(".btn"); if (!b) return;
    const q = b.getBoundingClientRect(), s = document.createElement("span"), d = Math.max(q.width, q.height) * 2.2;
    s.className = "rip"; s.style.cssText = `width:${d}px;height:${d}px;left:${e.clientX - q.left - d / 2}px;top:${e.clientY - q.top - d / 2}px`;
    b.appendChild(s); setTimeout(() => s.remove(), 650); }, { passive: true });
})();

/* reveal once on scroll (.rv, .stg) and pause hero animations off-screen */
const revealIO = "IntersectionObserver" in window ? new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; const el = e.target;
  if (el.classList.contains("stg")) [...el.children].forEach((c, i) => c.style.setProperty("--i", Math.min(i, 10)));
  el.setAttribute("data-in", ""); revealIO.unobserve(el); }), { threshold: .06, rootMargin: "0px 0px -5% 0px" }) : null;
const heroIO = "IntersectionObserver" in window ? new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle("paused", !e.isIntersecting))) : null;
const scanReveal = () => {
  document.querySelectorAll(".rv:not([data-in]),.stg:not([data-in])").forEach(el => { if (revealIO && fxOn()) revealIO.observe(el); else el.setAttribute("data-in", ""); });
  if (heroIO) document.querySelectorAll(".hero:not([data-o])").forEach(h => { h.dataset.o = 1; heroIO.observe(h); });
};
let scanQ = false;
new MutationObserver(() => { if (!scanQ) { scanQ = true; requestAnimationFrame(() => { scanQ = false; scanReveal(); }); } }).observe(document.getElementById("root"), { childList: true, subtree: true });

/* cursor effects (mouse only, Full effects): 3D tilt + light on .tilt, magnetic pull on .mag */
(() => { let el = null, raf = 0, ev = null;
  const reset = t => { t.classList.remove("tilting", "lit"); ["--rx", "--ry"].forEach(k => t.style.removeProperty(k)); if (t.classList.contains("mag")) t.style.transform = ""; };
  const run = () => { raf = 0; const t = ev.target && ev.target.closest ? ev.target.closest(".tilt,.mag,.glow,.panel,.empty,.cab") : null;
    if (el && el !== t) reset(el); el = t; if (!t || !fxFull()) return;
    const r = t.getBoundingClientRect(), x = (ev.clientX - r.left) / r.width, y = (ev.clientY - r.top) / r.height;
    if (!t.matches(".tilt,.mag,.glow")) { t.classList.add("lit"); t.style.setProperty("--mx", (x * 100).toFixed(1) + "%"); t.style.setProperty("--my", (y * 100).toFixed(1) + "%"); return; } // cursor spotlight on panels
    if (t.classList.contains("glow")) { t.style.setProperty("--mx", (x * 100).toFixed(1) + "%"); t.style.setProperty("--my", (y * 100).toFixed(1) + "%"); return; }
    if (t.classList.contains("tilt") && document.documentElement.dataset.tilt !== "off") { t.classList.add("tilting"); t.style.setProperty("--rx", ((.5 - y) * 9).toFixed(2) + "deg"); t.style.setProperty("--ry", ((x - .5) * 11).toFixed(2) + "deg"); t.style.setProperty("--mx", (x * 100).toFixed(1) + "%"); t.style.setProperty("--my", (y * 100).toFixed(1) + "%"); }
    else if (t.classList.contains("mag")) t.style.transform = `translate(${((x - .5) * 8).toFixed(1)}px,${((y - .5) * 6).toFixed(1)}px)`; };
  addEventListener("pointermove", e => { if (e.pointerType !== "mouse") return; ev = e; if (!raf) raf = requestAnimationFrame(run); }, { passive: true });
  document.documentElement.addEventListener("pointerleave", () => { if (el) { reset(el); el = null; } }); })();

/* soft gold glow that follows the mouse (Full effects, mouse only) */
(() => { const g = document.createElement("div"); g.className = "cglow"; g.setAttribute("aria-hidden", "true"); let raf = 0, x = 0, y = 0;
  addEventListener("pointermove", e => { if (e.pointerType !== "mouse") return; x = e.clientX; y = e.clientY; if (!g.isConnected) document.body.appendChild(g);
    if (!raf) raf = requestAnimationFrame(() => { raf = 0; g.style.transform = `translate3d(${x - 200}px,${y - 200}px,0)`; g.classList.toggle("on", fxFull()); }); }, { passive: true });
  document.documentElement.addEventListener("pointerleave", () => g.classList.remove("on")); })();

/* hero background parallax: mouse sets --hx/--hy, scrolling down the first screen zooms out (--hz). Full effects + parallax only. */
(() => { let raf = 0, ev = null; const on = () => fxFull() && document.documentElement.dataset.parallax !== "off";
  const run = () => { raf = 0; const h = document.querySelector(".hero:not(.sm)") || document.querySelector(".hero"); if (!h) return;
    if (!on()) { ["--hx", "--hy", "--hz"].forEach(k => h.style.removeProperty(k)); return; }
    if (ev) { h.style.setProperty("--hx", (ev.clientX / innerWidth - .5).toFixed(3)); h.style.setProperty("--hy", (ev.clientY / innerHeight - .5).toFixed(3)); }
    h.style.setProperty("--hz", Math.min(1, Math.max(0, scrollY / (h.offsetHeight || 1))).toFixed(3)); };
  addEventListener("pointermove", e => { if (e.pointerType !== "mouse") return; ev = e; if (!raf) raf = requestAnimationFrame(run); }, { passive: true });
  addEventListener("scroll", () => { if (!raf) raf = requestAnimationFrame(run); }, { passive: true }); })();

/* smooth image fade-in: lazy images get .in once loaded (cached ones immediately) */
const imgIn = i => i.complete && i.naturalWidth ? i.classList.add("in") : i.addEventListener("load", () => i.classList.add("in"), { once: true }) || i.addEventListener("error", () => i.classList.add("in"), { once: true });
new MutationObserver(ms => { for (const m of ms) for (const n of m.addedNodes) if (n.nodeType === 1) { if (n.matches("img[loading=lazy]")) imgIn(n); n.querySelectorAll && n.querySelectorAll("img[loading=lazy]:not(.in)").forEach(imgIn); } }).observe(document.documentElement, { childList: true, subtree: true });

/* click ripple on buttons (Full effects) */
addEventListener("pointerdown", e => { const b = e.target.closest && e.target.closest(".btn,.tab,.seg button"); if (!b || !fxFull()) return;
  const r = b.getBoundingClientRect(), s = Math.max(r.width, r.height) * 2, i = document.createElement("i"); i.className = "rpl";
  Object.assign(i.style, { width: s + "px", height: s + "px", left: e.clientX - r.left - s / 2 + "px", top: e.clientY - r.top - s / 2 + "px" });
  b.appendChild(i); setTimeout(() => i.remove(), 650); }, { passive: true });

/* keep removed items briefly so they can animate out */
function useExit(list, key, ms = 260) {
  const [out, setOut] = useState([]), prev = useRef(list);
  useLayoutEffect(() => { const now = new Set(list.map(key)), gone = prev.current.filter(x => !now.has(key(x))); prev.current = list;
    setOut(o => [...o.filter(x => !now.has(key(x))), ...(fxOn() ? gone : [])]);
    if (gone.length && fxOn()) setTimeout(() => setOut(o => o.filter(x => !gone.includes(x))), ms); }, [list]);
  const live = new Set(list.map(key));
  return [...list.map(x => ({ x, out: false })), ...out.filter(x => !live.has(key(x))).map(x => ({ x, out: true }))];
}
/* FLIP: slide [data-k] children from their old position to the new one */
function useFlip(ref, dep) {
  const rects = useRef({});
  useLayoutEffect(() => { const box = ref.current; if (!box) return; const next = {};
    box.querySelectorAll("[data-k]").forEach(el => { const r = el.getBoundingClientRect(), k = el.dataset.k, o = rects.current[k], now = { x: r.left + scrollX, y: r.top + scrollY };
      next[k] = now; if (o && fxOn() && el.animate && (Math.abs(o.x - now.x) > 1 || Math.abs(o.y - now.y) > 1))
        el.animate([{ transform: `translate(${o.x - now.x}px,${o.y - now.y}px)` }, { transform: "translate(0,0)" }], { duration: 450, easing: "cubic-bezier(.2,.7,.2,1)" }); });
    rects.current = next; }, [dep]);
}
/* image that fades in when loaded (skeleton shows underneath) */
const Img = ({ cls, src, alt }) => html`<img class=${cls} src=${src} alt=${alt || ""} loading="lazy" draggable="false"
  ref=${el => { if (el && el.complete && el.naturalWidth) el.classList.add("ok"); }} onLoad=${e => e.currentTarget.classList.add("ok")} onError=${e => { e.currentTarget.style.visibility = "hidden"; }}/>`;
/* overlays render straight into <body> so animated page wrappers can't trap them */
const PH0 = "assets/blender/player-placeholder.webp"; // Blender-rendered stand-in until a player GFX exists
const Portal = ({ children }) => ReactDOM.createPortal(children, document.body);
/* modal shell with matching open / close animation */
function Modal({ onClose, label, style, cls, render }) {
  const [out, setOut] = useState(false), done = useRef(false);
  const close = () => { if (done.current) return; done.current = true; if (!fxOn()) return onClose(); setOut(true); setTimeout(onClose, 230); };
  useEffect(() => { const f = e => e.key === "Escape" && close(); addEventListener("keydown", f); document.body.style.overflow = "hidden";
    return () => { removeEventListener("keydown", f); document.body.style.overflow = ""; }; }, []);
  return html`<${Portal}><div class=${"ov" + (out ? " out" : "")} onClick=${e => e.target === e.currentTarget && close()}>
    <div class=${"md " + (cls || "")} role="dialog" aria-modal="true" aria-label=${label} style=${style}>${render(close)}</div></div><//>`;
}
/* rolling digits: each changed character re-mounts and slides in */
const Digits = ({ v }) => html`<span class="dgs">${String(v).split("").map((c, i, a) => html`<span key=${(a.length - i) + c} class="dg">${c}</span>`)}</span>`;
/* staggered letters for big headings (each letter carries its own gold gradient) */
const splitTitle = t => { let n = 0; return String(t).split(" ").map((w, k) => html`<${React.Fragment} key=${k}>${k ? " " : ""}<span class="w" aria-hidden="true">${[...w].map((c, j) => html`<span key=${j} class="ch" style=${{ "--i": n++ }}>${c}</span>`)}</span><//>`); };

/* ================= small visual pieces ================= */
function Badge({ k, x, ex, size, tip }) {
  const c = k ? CLUBS[k] : club(x); if (!c) return null;
  const t = tip !== undefined ? tip : (ex ? "Ex-" : "") + c.name + (k ? (ex ? " · previous league experience" : " · current club / league") : "");
  return html`<span class=${"bd" + (ex ? " ex" : "")} style=${size ? { width: size, height: size } : null} data-tip=${t || null} tabindex=${t ? "0" : null} aria-label=${t || c.name || null}>
    ${c.img ? html`<img src=${c.img} alt="" loading="lazy"/>` : html`<span class="mono">${c.mono || initials(c.name)}</span>`}</span>`;
}
const Badges = ({ p }) => html`${p.clubs.map(k => html`<${Badge} key=${"c" + k} k=${k}/>`)}${p.former.filter(k => !p.clubs.includes(k)).map(k => html`<${Badge} key=${"f" + k} k=${k} ex/>`)}`;
const Tags = ({ p }) => html`${p.incomplete ? html`<span class="tag inc">Officially signed · profile coming soon</span>` : ""}${p.ffSusp ? html`<span class="tag susp">Suspended · ${p.ffSusp}</span>` : ""}${p.ffLeft ? html`<span class="tag ex">Left ${fmtDate(p.ffLeft)}</span>` : ""}${p.clubs.map(k => html`<span key=${"c" + k} class=${"tag" + (CLUBS[k].type === "league" ? " lg" : "")}>${CLUBS[k].name}${CLUBS[k].type === "league" ? " league" : ""}</span>`)}${p.former.map(k => html`<span key=${"f" + k} class="tag ex">Ex-${CLUBS[k].name}</span>`)}`;
const keyBadge = p => p.clubs.find(k => !(CLUBS[k] || {}).type) || p.clubs[0] || p.former.find(k => !(CLUBS[k] || {}).type) || p.former[0]; // prefer a club badge over a league badge
function BigBadge({ p, cls }) { const c = CLUBS[keyBadge(p)] || CLUBS.chelsea; return c.img ? html`<img class=${cls || "big"} src=${c.img} alt=${c.name}/>` : html`<span class=${"mono " + (cls || "big")}>${c.mono}</span>`; }
const Disc = ({ p, c }) => html`<span class="disc" style=${{ "--c": c || POS[p.pos].c }}>${p.photo ? html`<img class="ph" src=${p.photo} alt="" draggable="false"/>` : (CLUBS[keyBadge(p)] || {}).img ? html`<img class="bg" src=${CLUBS[keyBadge(p)].img} alt="" draggable="false"/>` : html`<span class="mono">${initials(p.name)}</span>`}</span>`;
const Av = ({ p }) => p.photo ? html`<img class="av" src=${p.photo} alt="" loading="lazy" draggable="false"/>` : html`<span class="av">${(CLUBS[keyBadge(p)] || {}).img ? html`<img src=${CLUBS[keyBadge(p)].img} alt="" draggable="false"/>` : html`<span class="mono" style=${{ width: "70%", height: "70%" }}>${initials(p.name)}</span>`}</span>`;
const Arm = ({ n }) => { const c = captainOf(n); return c ? html`<span class=${"arm" + (c === "VC" ? " v" : "")} title=${c === "C" ? "Captain" : "Vice-captain"}>${c}</span>` : null; };
const Ico = ({ d }) => html`<svg viewBox="0 0 24 24" fill="none" stroke="#d6b25e" stroke-width="1.6" aria-hidden="true"><path d=${d}/></svg>`;
const I = { play: "M6 4l14 8-14 8z", chart: "M4 20V10M10 20V4M16 20v-7M22 20H2", users: "M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 21a7 7 0 0 1 14 0M17 3a4 4 0 0 1 0 8M22 21a6 6 0 0 0-4-5.6", cal: "M4 6h16v14H4zM4 10h16M8 3v5M16 3v5", ball: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zm0 4 4 3-1.5 5h-5L8 10z", news: "M4 5h13v14H6a2 2 0 0 1-2-2zM17 9h3v8a2 2 0 0 1-2 2M7 9h7M7 13h7", swap: "M4 8h14l-3-3M20 16H6l3 3", cup: "M7 4h10v5a5 5 0 0 1-10 0zM7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4M12 14v4M8 20h8", user: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0", table: "M3 5h18v14H3zM3 10h18M3 15h18M9 5v14", chart: "M4 20V10M10 20V4M16 20v-7M22 20H2" , bell: "M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10 21a2 2 0 0 0 4 0", shield: "M12 2l8 3v6c0 5-3.5 9-8 11-4.5-2-8-6-8-11V5z", lock: "M6 11h12v10H6zM8 11V7a4 4 0 0 1 8 0v4"};
const EBG = { cal: "night-stadium-sm", ball: "night-stadium-sm", table: "stadium-pano", chart: "stadium-pano", swap: "dressing-room", user: "dressing-room", cup: "dressing-room" }; // Blender backdrops for empty states
const Empty = ({ icon, title, art, children }) => html`<div class=${"empty" + (EBG[icon || "cal"] ? " ebg" : "")} style=${EBG[icon || "cal"] ? { backgroundImage: `linear-gradient(180deg,rgba(4,12,40,.35),rgba(4,12,40,.9) 78%),url(assets/blender/${EBG[icon || "cal"]}.webp)` } : null}>${art ? html`<img class="eart" src=${art} alt="" loading="lazy"/>` : html`<${Ico} d=${I[icon || "cal"]}/>`}<b>${title}</b><p>${children}</p></div>`;
const Cup = () => html`<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M18 6h28v14a14 14 0 0 1-28 0z" fill="#d6b25e"/><path d="M18 10H8a10 10 0 0 0 10 12M46 10h10a10 10 0 0 1-10 12" fill="none" stroke="#d6b25e" stroke-width="4"/><rect x="28" y="34" width="8" height="12" fill="#b8932a"/><rect x="18" y="46" width="28" height="8" fill="#d6b25e"/><rect x="14" y="54" width="36" height="6" fill="#b8932a"/></svg>`;
const Form = ({ s }) => html`<span class="form">${String(s || "").toUpperCase().split("").filter(c => /[WDL]/.test(c)).slice(-5).map((c, i) => html`<span key=${i} class=${"res " + c}>${c}</span>`)}</span>`;

/* ================= graphics: downloadable announcement images ================= */
const imgCache = {};
const loadImg = src => src ? (imgCache[src] = imgCache[src] || new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = src; })) : Promise.resolve(null);
async function fonts() { try { await Promise.all([document.fonts.load('800 80px "Saira Condensed"'), document.fonts.load('600 30px Barlow')]); } catch (e) {} }
function cover(ctx, img, x, y, w, h, px = .55, py = .25) {
  const s = Math.max(w / img.width, h / img.height), sw = w / s, sh = h / s;
  ctx.drawImage(img, (img.width - sw) * px, (img.height - sh) * py, sw, sh, x, y, w, h);
}
function contain(ctx, img, x, y, w, h) { const s = Math.min(w / img.width, h / img.height); ctx.drawImage(img, x + (w - img.width * s) / 2, y + (h - img.height * s) / 2, img.width * s, img.height * s); }
function backdrop(ctx, W, H) {
  ctx.fillStyle = "#07080a"; ctx.fillRect(0, 0, W, H);
  let g = ctx.createRadialGradient(W * .5, H * 1.1, 0, W * .5, H * 1.1, H * .9); g.addColorStop(0, "rgba(16,58,34,.7)"); g.addColorStop(1, "rgba(16,58,34,0)"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  g = ctx.createRadialGradient(W * .85, -H * .05, 0, W * .85, -H * .05, H * .7); g.addColorStop(0, "rgba(29,95,209,.35)"); g.addColorStop(1, "rgba(29,95,209,0)"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.globalCompositeOperation = "lighter";
  [[-.06, -24], [1.06, 24]].forEach(([x, a]) => { ctx.save(); ctx.translate(W * x, -H * .1); ctx.rotate(a * Math.PI / 180); const b = ctx.createLinearGradient(0, 0, 0, H * 1.2); b.addColorStop(0, "rgba(255,244,214,.22)"); b.addColorStop(.7, "rgba(255,244,214,0)"); ctx.fillStyle = b; ctx.fillRect(-W * .2, 0, W * .4, H * 1.3); ctx.restore(); });
  ctx.restore();
  for (let i = 0; i < 4; i++) { ctx.fillStyle = "#fff7dc"; ctx.shadowColor = "rgba(255,236,180,.9)"; ctx.shadowBlur = 20; ctx.fillRect(W * .07 + i * 22, 36, 12, 12); ctx.fillRect(W * .93 - 78 + i * 22, 36, 12, 12); }
  ctx.shadowBlur = 0;
}
function goldText(ctx, t, x, y, size, align = "left", w = 800) {
  ctx.font = `${w} ${size}px "Saira Condensed", Impact, sans-serif`; ctx.textAlign = align; ctx.textBaseline = "alphabetic";
  const g = ctx.createLinearGradient(0, y - size, 0, y); g.addColorStop(0, "#ffffff"); g.addColorStop(1, "#cdb27a"); ctx.fillStyle = g; ctx.fillText(t, x, y);
}
function txt(ctx, t, x, y, size, color, align = "left", w = 700, ls = 0) {
  ctx.font = `${w} ${size}px "Saira Condensed", Impact, sans-serif`; ctx.textAlign = align; ctx.fillStyle = color;
  try { ctx.letterSpacing = ls + "px"; } catch (e) {} ctx.fillText(t, x, y); try { ctx.letterSpacing = "0px"; } catch (e) {}
}
function fit(ctx, t, max, size, w = 800) { let s = size; ctx.font = `${w} ${s}px "Saira Condensed"`; while (ctx.measureText(t).width > max && s > 20) { s -= 4; ctx.font = `${w} ${s}px "Saira Condensed"`; } return s; }
async function brandRow(ctx, W, H) {
  const logo = await loadImg(TEAM.logo); if (logo) ctx.drawImage(logo, 60, H - 140, 84, 84);
  txt(ctx, TEAM.name.toUpperCase(), 162, H - 92, 40, "#f3f1ea", "left", 800, 4);
  txt(ctx, (TEAM.season || "") + "  ·  VIRTUAL CLUB", 162, H - 60, 22, "#9a9890", "left", 700, 3);
  ctx.fillStyle = "#d6b25e"; ctx.fillRect(60, H - 170, W - 120, 2);
}
async function playerCard(p) {
  await fonts(); const W = 1080, H = 1350, cv = document.createElement("canvas"); cv.width = W; cv.height = H; const ctx = cv.getContext("2d");
  backdrop(ctx, W, H);
  const ph = await loadImg(p.photo), bg = await loadImg((CLUBS[keyBadge(p)] || {}).img);
  if (ph) { ctx.save(); const m = ctx.createLinearGradient(0, 0, 0, 900); cover(ctx, ph, 0, 120, W, 860, .55, .3); ctx.restore();
    const f = ctx.createLinearGradient(0, 640, 0, 990); f.addColorStop(0, "rgba(7,8,10,0)"); f.addColorStop(1, "#07080a"); ctx.fillStyle = f; ctx.fillRect(0, 600, W, 400); }
  else if (bg) { ctx.globalAlpha = .9; contain(ctx, bg, W / 2 - 220, 260, 440, 440); ctx.globalAlpha = 1; }
  txt(ctx, (p.number != null ? "#" + p.number + "  ·  " : "") + POS[p.pos].one.toUpperCase(), 60, 900, 40, POS[p.pos].hex, "left", 800, 6);
  const s = fit(ctx, p.name.toUpperCase(), W - 120, 150); goldText(ctx, p.name.toUpperCase(), 60, 900 + s * .95, s);
  let x = 60; for (const k of [...p.clubs, ...p.former.filter(k => !p.clubs.includes(k))]) { const c = CLUBS[k], im = await loadImg(c.img);
    if (im) contain(ctx, im, x, 1080, 70, 70); else { ctx.fillStyle = "#1d5fd1"; ctx.fillRect(x, 1080, 70, 70); txt(ctx, c.mono || initials(c.name), x + 35, 1128, 30, "#fff", "center"); }
    txt(ctx, (p.clubs.includes(k) ? "" : "EX-") + c.name.toUpperCase(), x + 35, 1176, 18, "#cfccc2", "center", 700, 1); x += 130; }
  const cap = captainOf(p.name); if (cap) { ctx.fillStyle = "#d6b25e"; ctx.fillRect(W - 170, 60, 110, 60); txt(ctx, cap, W - 115, 108, 46, "#111", "center", 800); }
  await brandRow(ctx, W, H); return cv;
}
async function transferCard(t) {
  await fonts(); const W = 1080, H = 1350, cv = document.createElement("canvas"); cv.width = W; cv.height = H; const ctx = cv.getContext("2d");
  backdrop(ctx, W, H); const p = byName[t.player] || {}, inn = t.type !== "out";
  const ph = await loadImg(t.photo || p.photo);
  if (ph) { cover(ctx, ph, 0, 260, W, 760, .55, .3); const f = ctx.createLinearGradient(0, 700, 0, 1020); f.addColorStop(0, "rgba(7,8,10,0)"); f.addColorStop(1, "#07080a"); ctx.fillStyle = f; ctx.fillRect(0, 680, W, 360);
    const t2 = ctx.createLinearGradient(0, 260, 0, 420); t2.addColorStop(0, "#07080a"); t2.addColorStop(1, "rgba(7,8,10,0)"); ctx.fillStyle = t2; ctx.fillRect(0, 250, W, 180); }
  txt(ctx, inn ? "OFFICIAL · NEW SIGNING" : "OFFICIAL · DEPARTURE", W / 2, 140, 34, inn ? "#5b8fff" : "#ff8a97", "center", 800, 8);
  goldText(ctx, inn ? "WELCOME TO" : "THANK YOU,", W / 2, 230, 96, "center");
  if (inn) goldText(ctx, TEAM.name.toUpperCase(), W / 2, 330, 110, "center");
  const s = fit(ctx, String(t.player).toUpperCase(), W - 120, 140); goldText(ctx, String(t.player).toUpperCase(), W / 2, 1020 + s * .6, s, "center");
  const a = club(t.from), b = club(t.to || (inn ? "chelsea" : "")), ia = await loadImg(a.img), ib = await loadImg(b.img);
  const drawC = (im, c, cx) => { if (im) contain(ctx, im, cx - 45, 1110, 90, 90); else if (c.name) { ctx.fillStyle = "#1d5fd1"; ctx.fillRect(cx - 45, 1110, 90, 90); txt(ctx, c.mono || initials(c.name), cx, 1170, 36, "#fff", "center"); } };
  if (a.name || ia) { drawC(ia, a, W / 2 - 140); txt(ctx, "→", W / 2, 1172, 60, "#d6b25e", "center"); drawC(ib, b, W / 2 + 140); }
  txt(ctx, fmtDate(t.date).toUpperCase(), W / 2, 1240, 26, "#9a9890", "center", 700, 3);
  ctx.fillStyle = "#d6b25e"; ctx.fillRect(W / 2 - 60, 1270, 120, 3);
  const logo = await loadImg(TEAM.logo); if (logo) { ctx.globalAlpha = .9; ctx.drawImage(logo, W - 140, 40, 84, 84); ctx.globalAlpha = 1; }
  return cv;
}
async function lineupCard(L, o = {}) {
  await fonts(); const W = 1600, H = 1000, cv = document.createElement("canvas"); cv.width = W; cv.height = H; const ctx = cv.getContext("2d");
  backdrop(ctx, W, H); const slots = layout(L.f);
  txt(ctx, o.kick || "MATCHDAY", 70, 150, 34, "#5b8fff", "left", 800, 8); goldText(ctx, o.title || "STARTING 7", 70, 270, fit(ctx, o.title || "STARTING 7", 700, 120));
  if (o.note) txt(ctx, o.note, 70, 960, 22, "#9a9890", "left", 700, 2); txt(ctx, "FORMATION " + L.f, 70, 330, 36, "#d6b25e", "left", 800, 4);
  let y = 400; slots.forEach((s, i) => { const n = L.xi[i]; if (!n) return; txt(ctx, s.r, 70, y, 26, POS[ROLE(s.r)].hex, "left", 800, 2); txt(ctx, n + (L.cap === n ? "  (C)" : L.vc === n ? "  (VC)" : ""), 160, y, 30, "#f3f1ea", "left", 700); y += 40; });
  const subs = L.subs.filter(Boolean); if (subs.length) { y += 14; txt(ctx, "SUBS", 70, y, 26, "#9a9890", "left", 800, 3); y += 36; ctx.font = '600 22px Barlow'; ctx.fillStyle = "#cfccc2"; ctx.textAlign = "left";
    const line = subs.join("  ·  "); ctx.fillText(line.length > 70 ? line.slice(0, 68) + "…" : line, 70, y); }
  const px = 820, py = 40, pw = 700, ph = 920;
  ctx.fillStyle = "#0d3a22"; ctx.fillRect(px, py, pw, ph); for (let i = 0; i < 12; i += 2) { ctx.fillStyle = "#0b331e"; ctx.fillRect(px, py + i * ph / 12, pw, ph / 12); }
  ctx.strokeStyle = "rgba(255,255,255,.28)"; ctx.lineWidth = 3; ctx.strokeRect(px, py, pw, ph); ctx.beginPath(); ctx.moveTo(px, py + ph / 2); ctx.lineTo(px + pw, py + ph / 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(px + pw / 2, py + ph / 2, 90, 0, 7); ctx.stroke(); ctx.strokeRect(px + pw * .21, py, pw * .58, ph * .15); ctx.strokeRect(px + pw * .21, py + ph * .85, pw * .58, ph * .15);
  for (let i = 0; i < slots.length; i++) { const s = slots[i], n = L.xi[i], p = byName[n], cx = px + pw * s.x / 100, cy = py + ph * s.y / 100, r = 40, col = POS[ROLE(s.r)].hex;
    ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.fillStyle = "#000"; ctx.fill(); ctx.clip();
    const im = p && await loadImg(p.photo); if (im) cover(ctx, im, cx - r, cy - r, r * 2, r * 2, .55, .22); ctx.restore();
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.strokeStyle = col; ctx.lineWidth = 4; ctx.stroke();
    if (!im) txt(ctx, n ? initials(n) : s.r, cx, cy + 10, 26, "#fff", "center", 800);
    ctx.font = '700 22px "Saira Condensed"'; const label = n || "—", tw = ctx.measureText(label).width + 16; ctx.fillStyle = "rgba(0,0,0,.8)"; ctx.fillRect(cx - tw / 2, cy + r + 6, tw, 30); ctx.fillStyle = col; ctx.fillRect(cx - tw / 2, cy + r + 34, tw, 3);
    txt(ctx, label, cx, cy + r + 29, 22, "#f3f1ea", "center", 700);
    if (n && (L.cap === n || L.vc === n)) { ctx.fillStyle = "#d6b25e"; ctx.fillRect(cx + r - 14, cy - r - 4, 34, 24); txt(ctx, L.cap === n ? "C" : "VC", cx + r + 3, cy - r + 15, 18, "#111", "center", 800); } }
  await brandRow(ctx, 760, H); return cv;
}
async function matchCard(f) {
  await fonts(); const W = 1080, H = 1350, cv = document.createElement("canvas"); cv.width = W; cv.height = H; const ctx = cv.getContext("2d");
  backdrop(ctx, W, H); const home = f.home !== false, us = await loadImg(TEAM.logo), o = club(f.opponent), oi = await loadImg(o.img);
  txt(ctx, "MATCHDAY", W / 2, 170, 40, "#5b8fff", "center", 800, 10); goldText(ctx, "NEXT MATCH", W / 2, 300, 130, "center");
  const L = home ? [us, TEAM.name] : [oi, clubName(f.opponent)], R = home ? [oi, clubName(f.opponent)] : [us, TEAM.name];
  [[L, W * .27], [R, W * .73]].forEach(([[im, nm], cx]) => { if (im) contain(ctx, im, cx - 130, 420, 260, 260); else { ctx.fillStyle = "#1d5fd1"; ctx.fillRect(cx - 110, 440, 220, 220); txt(ctx, initials(nm), cx, 580, 90, "#fff", "center"); }
    const s = fit(ctx, String(nm).toUpperCase(), 400, 64); txt(ctx, String(nm).toUpperCase(), cx, 760, s, "#f3f1ea", "center", 800); });
  txt(ctx, "VS", W / 2, 590, 90, "#d6b25e", "center", 800);
  const d = toDate(f.kickoff || f.date);
  txt(ctx, d ? d.toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long" }).toUpperCase() : "DATE TBA", W / 2, 900, 48, "#f3f1ea", "center", 800, 3);
  if (d && /T/.test(f.kickoff || "")) txt(ctx, d.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit", timeZoneName: "short" }), W / 2, 960, 40, "#d6b25e", "center", 700, 2);
  txt(ctx, (f.comp || "").toUpperCase() + (f.comp ? "  ·  " : "") + (home ? "HOME" : "AWAY"), W / 2, 1030, 32, "#9a9890", "center", 700, 4);
  await brandRow(ctx, W, H); return cv;
}

/* preview modal with download (works on GitHub Pages; inside sandboxed viewers, right-click / long-press the image) */
function ImgPreview({ job, close }) {
  const [url, setUrl] = useState(null), [err, setErr] = useState(false);
  useEffect(() => { let off = false;
    job.make().then(cv => cv.toBlob(b => { if (off) return; if (!b) { setErr(true); return; } setUrl(URL.createObjectURL(b)); }, "image/png")).catch(() => setErr(true));
    return () => { off = true; }; }, []);
  useEffect(() => () => url && URL.revokeObjectURL(url), [url]);
  const dl = () => { const a = document.createElement("a"); a.href = url; a.download = job.file; document.body.appendChild(a); a.click(); a.remove(); toast("Download started"); };
  return html`<${Modal} onClose=${close} label=${job.title} render=${cl => html`<button class="x" onClick=${cl} aria-label="Close">×</button>
    <div class="prev"><h2 style=${{ fontSize: "34px" }}>${job.title}</h2>
      ${err ? html`<${Empty} title="Could not build the image">Open the site from its web address (not a saved file) and try again.<//>` : url ? html`<img class="pimg" src=${url} alt=${job.title}/>` : html`<div class="skelbox" aria-label="Rendering"></div>`}
      <div class="btns"><button class="btn mag" disabled=${!url} onClick=${dl}>Download PNG</button><button class="btn o" onClick=${cl}>Close</button></div>
      <p class="hint">If the download doesn't start, right-click (or long-press) the image and save it.</p></div>`}/>`;
}

/* ================= routing + nav ================= */
const HUBS = { info: ["support", "privacy", "terms"], labs: ["labs"], control: ["control"], account: ["login", "register", "account", "rules"], fans: ["vote", "predict", "fan", "manage"], club: ["social", "tv", "awards", "hall-of-fame", "trophies", "history", "seasons", "wrapped", "yearbook", "cards", "games", "dressing-room", "hq", "kits", "stadium"], match: ["calendar", "conflicts", "scouting", "competitions", "broadcast-studio", "commentator", "overlay", "matchpass", "programme", "replays", "reports"], squad: ["depth", "emergency", "chemistry", "network", "compare", "analytics", "fantasy"] };
const HUB_OF = Object.fromEntries(Object.entries(HUBS).flatMap(([f, rs]) => rs.map(r => [r, f])));
const ROUTES = [...Object.keys(HUB_OF), "home", "roster", "lineup", "lineup-editor", "admin", "tactics", "studio", "radio", "live", "watch", "match-admin", "fixtures", "results", "table", "stats", "transfers", "news", "management", "about", "recruitment"];
const ALIAS = { "match-centre": "live", broadcasts: "watch", stream: "watch", xi: "lineup", "starting-xi": "lineup", squad: "roster", matches: "fixtures", standings: "table", tryouts: "recruitment", join: "recruitment", staff: "management", club: "about" };
function useRoute() {
  const get = () => { let h = decodeURIComponent(location.hash.slice(1)).split("~")[0]; h = ALIAS[h] || h; return ROUTES.includes(h) || /^player-[a-z0-9-]+$/.test(h) || /^ff(-[a-z0-9-]+)?$/.test(h) ? h : "home"; };
  const [r, setR] = useState(get);
  useEffect(() => { const f = () => setR(get()); addEventListener("hashchange", f); return () => removeEventListener("hashchange", f); }, []);
  return r;
}
const TOP = [["home", "Home"], ["roster", "Roster"], ["lineup", "Squad", [["lineup", "Official Starting 7"], ["depth", "Depth chart"], ["emergency", "Emergency lineup"], ["tactics", "Tactical lab"], ["chemistry", "Chemistry"], ["network", "Club & league network"], ["compare", "Compare players"], ["analytics", "Analytics"], ["fantasy", "Fantasy Chelsea"]]], ["matches", "Matches", [["live", "Match centre"], ["calendar", "Calendar"], ["fixtures", "Fixtures"], ["results", "Results"], ["table", "League table"], ["competitions", "Competitions"], ["conflicts", "Schedule conflicts"], ["scouting", "Scouting centre"], ["watch", "Watch live"], ["broadcast-studio", "Broadcast studio"], ["matchpass", "Matchday pass"], ["programme", "Match programme"], ["replays", "Replay centre"], ["reports", "Match reports"]]], ["stats", "Stats"], ["transfers", "Transfers"], ["club", "Club", [["news", "News"], ["tv", "Chelsea TV"], ["awards", "Awards"], ["hall-of-fame", "Hall of Fame"], ["trophies", "Trophy cabinet"], ["history", "Club museum"], ["seasons", "Season archives"], ["wrapped", "Season Wrapped"], ["yearbook", "Yearbook"], ["cards", "Collectible cards"], ["games", "Minigames"], ["fan", "Fan profile"], ["vote", "Fan votes"], ["predict", "Predictions"], ["hq", "Club HQ"], ["stadium", "Stadium tour"], ["dressing-room", "Dressing room"], ["kits", "Kit showroom"], ["social", "Social hub"], ["radio", "Chelsea Radio"], ["studio", "Creative studio"], ["management", "Management"], ["about", "About Us"]]], ["labs", "Labs", [["labs", "Chelsea Labs"], ["labs~matchflow", "MatchFlow"], ["labs~squadready", "SquadReady"], ["labs~commsiq", "CommsIQ"], ["labs~pitchcast", "PitchCast"], ["ff", "FootyFlow"], ["ff-features", "Features"], ["ff-docs", "Docs & tutorial"], ["ff-downloads", "Downloads"], ["ff-demo", "Interactive demo"], ["ff-config", "Config generator"], ["ff-status", "Status"]]]];
const topOf = r => /^ff(-|$)/.test(r) ? "ff" : /^player-/.test(r) ? "roster" : (TOP.find(([k, , sub]) => k === r || (sub && sub.some(([s]) => s === r))) || [r])[0];
function Nav({ route }) {
  const [open, setOpen] = useState(false);
  const box = useRef(), [ind, setInd] = useState(null);
  useEffect(() => { document.body.style.overflow = open ? "hidden" : ""; }, [open]);
  useEffect(() => setOpen(false), [route]); // any navigation closes the phone menu
  const [, reNav] = useState(0); useEffect(() => { const f = () => reNav(x => x + 1); addEventListener("cfc:appearance", f); return () => removeEventListener("cfc:appearance", f); }, []);
  useLayoutEffect(() => { const place = () => { const el = box.current && box.current.querySelector(`[data-top="${topOf(route)}"]`);
      if (!el) { setInd(null); return; } const a = box.current.getBoundingClientRect(), b = el.getBoundingClientRect(); setInd({ left: b.left - a.left + 12, width: b.width - 24 }); };
    place(); addEventListener("resize", place); const t = setTimeout(place, 400); return () => { removeEventListener("resize", place); clearTimeout(t); }; }, [route]);
  return html`<header class="nav"><div class="wrap">
    <a class="brand" href="#home"><img src=${TEAM.logo} alt=""/><span><b>${TEAM.name}</b><small>${TEAM.tagline}</small></span></a>
    <button class="burger" aria-label="Menu" aria-expanded=${open} onClick=${() => setOpen(!open)}>${open ? "✕" : "☰"}</button>
    <nav class=${"links" + (open ? " open" : "")} ref=${box} onClick=${e => e.target.closest("a") && setOpen(false)}>
      ${TOP.map(([k, t, sub]) => [k, NAV_LABEL[k] || t, sub && sub.filter(([sr]) => !routeOff(sr) && !NAV_HIDE.has(sr)).map(([sr, st]) => [sr, NAV_LABEL[sr] || st])]).filter(([k, , sub]) => !routeOff(k) && !NAV_HIDE.has(k) && (!sub || sub.length)).map(([k, t, sub]) => sub
        ? html`<div key=${k} class=${"dd" + (topOf(route) === k ? " on" : "")}><button data-top=${k} aria-haspopup="true">${t}</button>
            <div class="menu">${sub.map(([s, st], j) => html`<a key=${s} style=${{ "--i": j }} href=${"#" + s} aria-current=${route === s ? "page" : null}>${st}</a>`)}</div></div>`
        : html`<a key=${k} data-top=${k} href=${"#" + k} aria-current=${route === k ? "page" : null}>${t}</a>`)}
      <button class="srch" aria-label="Search (Ctrl+K)" title="Search (Ctrl+K)" onClick=${() => { setOpen(false); dispatchEvent(new Event("cfc:search")); }}><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" stroke-width="2"/><path d="M16.5 16.5L21 21" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg><span>Search</span><kbd>Ctrl K</kbd></button>
      <${AccountNav} route=${route}/>
      <a class="cta" href="#recruitment" aria-current=${route === "recruitment" ? "page" : null}>Join the club</a>
      ${ind && html`<span class="ind" style=${{ left: ind.left + "px", width: ind.width + "px" }}></span>`}
    </nav></div></header>`;
}
function AccountNav({ route }) { // top-right account button: sign in / create account, or avatar + menu with unread counter
  const A = window.CFC_AUTH, [, re] = useState(0), [open, setOpen] = useState(false), [unread, setUnread] = useState(0), box = useRef();
  useEffect(() => A.sub(() => re(x => x + 1)), []);
  const ss = A.session(), m = A.me(), uid = ss && ss.uid;
  useEffect(() => { if (!uid) return setUnread(0); const f = () => A.rpc("cfc_unread_count").then(n => setUnread(+n || 0)).catch(() => {});
    f(); const t = setInterval(f, 60000); addEventListener("focus", f); addEventListener("cfc:notif", f); return () => { clearInterval(t); removeEventListener("focus", f); removeEventListener("cfc:notif", f); }; }, [uid]);
  useEffect(() => { if (uid) A.rpc("cfc_unread_count").then(n => setUnread(+n || 0)).catch(() => {}); }, [route]);
  useEffect(() => { if (!open) return; const f = e => { if (box.current && !box.current.contains(e.target)) setOpen(false); }; const k = e => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", f); addEventListener("keydown", k); return () => { document.removeEventListener("pointerdown", f); removeEventListener("keydown", k); }; }, [open]);
  useEffect(() => setOpen(false), [route]);
  const name = ss ? (m ? m.display_name : "My account") : "Sign in", av = m && (m.avatar_url || (m.roster_key && byName[m.roster_key] && byName[m.roster_key].photo));
  const items = !ss ? [["login", "Sign in", "user"], ["register", "Create account", "cog"]] : [["account", "My profile", "user"], ["account~dashboard", "My dashboard", "grid"], ["account~notifications", "Notifications", "bell", unread], ["account~schedule", "My schedule", "cal"],
    ["account~achievements", "Achievements", "cup"], ["account~settings", "Account settings", "cog"], ...(A.has("view_dashboard") ? [["control", "Management dashboard", "shield"]] : [])];
  return html`<div class=${"acn " + (ss ? "in" : "out") + (open ? " open" : "")} ref=${box}>
    <button class="acbtn" aria-haspopup="true" aria-expanded=${open} onClick=${() => { setOpen(!open); sfx("click"); }}>
      <span class="acav">${av ? html`<img src=${av} alt="" referrerpolicy="no-referrer"/>` : ss ? html`<b>${name.slice(0, 1).toUpperCase()}</b>` : html`<span class="aci user"></span>`}${unread ? html`<i class="acdot" aria-label=${unread + " unread"}>${unread > 9 ? "9+" : unread}</i>` : ""}</span>
      <span class="acnm">${name}${ss ? html`<small>${m ? m.roleLabel : ""}</small>` : ""}</span></button>
    <div class="acmenu" role="menu">${items.map(([h, t, ic, n], i) => html`<a key=${h} role="menuitem" href=${"#" + h} style=${{ "--i": i }} onClick=${() => setOpen(false)}><span class=${"aci " + ic}></span>${t}${n ? html`<em>${n}</em>` : ""}</a>`)}
      ${ss && html`<button role="menuitem" class="acout" style=${{ "--i": items.length }} onClick=${() => { setOpen(false); A.signOut(); toast("Signed out"); location.hash = "#home"; }}><span class="aci out"></span>Sign out</button>`}</div></div>`;
}
/* Atmosphere: stadium glow + one canvas of particles (3 depth layers, mouse light/repel, click burst).
   Density and style come from ✦ settings; paused when the tab is hidden; nothing drawn when effects are off. */
function Atmo() {
  const ref = useRef(), [g, setG] = useState(getGfx); useEffect(() => { const f = () => setG(getGfx()); addEventListener("cfc:gfx", f); return () => removeEventListener("cfc:gfx", f); }, []);
  const n = Math.max(0, Math.min(60, g.particles | 0)), style = g.pstyle || "embers";
  useEffect(() => { const cv = ref.current; if (!cv || !n || style === "off" || !fxOn()) return; const ctx = cv.getContext("2d");
    const full = fxFull(), touch = matchMedia("(pointer:coarse)").matches, dpr = touch ? 1 : Math.min(2, devicePixelRatio || 1), cols = style === "stars" ? ["255,255,255", "200,220,255"] : [getComputedStyle(document.documentElement).getPropertyValue("--gold-rgb").trim() || "214,178,94", "143,176,255", "255,226,160"];
    const spr = {}; cols.forEach(c => { const o = document.createElement("canvas"); o.width = o.height = 32; const x = o.getContext("2d"), gr = x.createRadialGradient(16, 16, 0, 16, 16, 16);
      gr.addColorStop(0, `rgba(${c},1)`); gr.addColorStop(.18, `rgba(${c},.9)`); gr.addColorStop(.45, `rgba(${c},.25)`); gr.addColorStop(1, `rgba(${c},0)`); x.fillStyle = gr; x.fillRect(0, 0, 32, 32); spr[c] = o; }); // glow drawn once per colour
    let W, H, ps = [], raf = 0, mx = -1e4, my = -1e4, last = 0; const count = touch ? Math.min(40, n) : Math.round(n * (full ? 3.2 : 1.6)); // phones: fewer, cheaper sprites // slider 0–60 → up to ~190 sprites
    const mk = (x, y, burst) => { const z = Math.random() ** 1.6, a = Math.random() * 6.283, sp = burst ? 1.5 + Math.random() * 4 : 0;
      return { x: x ?? Math.random() * W, y: y ?? Math.random() * H, z, r: .6 + z * 2.2, vx: Math.cos(a) * sp, vy: burst ? Math.sin(a) * sp : -(.08 + z * .45), c: cols[Math.random() * cols.length | 0], ph: Math.random() * 6.283, life: burst ? 1 : -1 }; };
    const size = () => { W = innerWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ps = Array.from({ length: count }, () => mk()); };
    const tick = t => { raf = 0; if (document.visibilityState !== "visible") return;
      if (touch && document.documentElement.classList.contains("scrolling")) { last = 0; raf = requestAnimationFrame(tick); return; } // phones: hold still while scrolling so the scroll stays smooth
      const dt = Math.min(3, last ? (t - last) / 16.7 : 1); last = t; ctx.clearRect(0, 0, W, H);
      const sy = full && document.documentElement.dataset.parallax !== "off" ? scrollY : 0;
      for (let i = ps.length - 1; i >= 0; i--) { const p = ps[i]; p.ph += .02 * dt;
        p.x += (p.vx + Math.sin(p.ph) * .15 * (1 + p.z)) * dt; p.y += p.vy * dt;
        if (p.life > 0) { p.vx *= .96; p.vy = p.vy * .96 - .01; p.life -= .012 * dt; if (p.life <= 0) { ps.splice(i, 1); continue; } }
        const px = p.x, py = p.life > 0 ? p.y : ((p.y - sy * p.z * .25) % (H + 20) + H + 20) % (H + 20) - 10, dx = px - mx, dy = py - my, d2 = dx * dx + dy * dy;
        if (full && d2 < 14400) { const k = (1 - d2 / 14400) * (.6 + p.z); p.x += dx / Math.sqrt(d2 + 1) * k * dt; p.y += dy / Math.sqrt(d2 + 1) * k * dt; } // gently pushed away by the mouse
        if (p.life < 0 && (p.y < -10 || p.x < -20 || p.x > W + 20)) { Object.assign(p, mk(Math.random() * W, H + 8)); continue; }
        const near = d2 < 40000 ? 1 - d2 / 40000 : 0, tw = style === "stars" ? .55 + .45 * Math.sin(p.ph * 3) : 1,
          al = (p.life > 0 ? p.life : (.25 + p.z * .55) * tw) + near * .5, r = p.r * (1 + near * .8);
        const s = r * (full ? 7 : 4); ctx.globalAlpha = Math.min(1, al); ctx.drawImage(spr[p.c], px - s / 2, py - s / 2, s, s); p.sx = px; p.sy = py; }
      ctx.globalAlpha = 1;
      if (style === "constellation" && full) { ctx.lineWidth = .6; // faint links between close particles in the front layer
        const f = ps.filter(p => p.z > .35); for (let i = 0; i < f.length; i++) for (let j = i + 1; j < f.length; j++) { const a = f[i], b = f[j], d = Math.hypot(a.sx - b.sx, a.sy - b.sy);
          if (d < 110) { ctx.strokeStyle = `rgba(${a.c},${(1 - d / 110) * .22})`; ctx.beginPath(); ctx.moveTo(a.sx, a.sy); ctx.lineTo(b.sx, b.sy); ctx.stroke(); } } }
      raf = requestAnimationFrame(tick); };
    const mv = e => { if (e.pointerType === "mouse") { mx = e.clientX; my = e.clientY; } }, lv = () => { mx = my = -1e4; },
      dn = e => { if (!full || e.button || e.target.closest("button,a,input,select,textarea,label,[role=button]")) return; for (let i = 0; i < 18; i++) ps.push(mk(e.clientX, e.clientY, true)); },
      vis = () => { if (document.visibilityState === "visible" && !raf) { last = 0; raf = requestAnimationFrame(tick); } };
    size(); raf = requestAnimationFrame(tick); addEventListener("resize", size); addEventListener("pointermove", mv, { passive: true }); document.addEventListener("pointerleave", lv); addEventListener("pointerdown", dn, { passive: true }); document.addEventListener("visibilitychange", vis);
    return () => { cancelAnimationFrame(raf); removeEventListener("resize", size); removeEventListener("pointermove", mv); document.removeEventListener("pointerleave", lv); removeEventListener("pointerdown", dn); document.removeEventListener("visibilitychange", vis); ctx.clearRect(0, 0, cv.width, cv.height); };
  }, [n, style, g.theme, g.accent]);
  return html`<${React.Fragment}><div class="atmo" aria-hidden="true"><div class="par"><div class="spot s1"></div><div class="spot s2"></div><div class="spot s3"></div><div class="fog f1"></div><div class="fog f2"></div><div class="aur a1"></div><div class="aur a2"></div><div class="stars"></div><div class="grid3d"></div></div></div><canvas ref=${ref} class="ptc" aria-hidden="true"></canvas><//>`;
}
const CROWD = (() => { let d = "M0 60"; for (let x = 0; x <= 1200; x += 14) { const h = 22 + ((x * 7919) % 17); d += ` L${x} ${60 - h + 6} Q${x + 7} ${60 - h - 6} ${x + 14} ${60 - h + 6}`; } return d + " L1200 60 Z"; })();
function HeroExtras() { // all optional (✦ → Atmosphere); hidden by CSS unless switched on
  return html`<div class="hx" aria-hidden="true"><svg class="hcrowd" viewBox="0 0 1200 60" preserveAspectRatio="none"><path d=${CROWD}/></svg>
    <div class="hboards"><div><span>${[0, 1].map(k => html`<b key=${k}>${TEAM.name.toUpperCase()} · ${(TEAM.season || "").toUpperCase()} · JOIN THE CLUB · ${TEAM.name.toUpperCase()} · OFFICIAL SQUAD · </b>`)}</span></div></div>
    <svg class="hflag l" viewBox="0 0 60 40"><path d="M2 2 Q20 8 30 4 T58 6 L58 34 Q40 30 30 36 T2 32 Z"/></svg><svg class="hflag r" viewBox="0 0 60 40"><path d="M2 2 Q20 8 30 4 T58 6 L58 34 Q40 30 30 36 T2 32 Z"/></svg></div>`;
}
const TUNNEL_R = new Set(["live", "watch", "fixtures", "results", "table", "matchpass", "programme", "replays", "broadcast-studio", "calendar", "competitions", "scouting"]);
function Tunnel({ route }) { // optional walk-out tunnel when entering match pages
  const [on, setOn] = useState(false), first = useRef(true);
  useEffect(() => { if (first.current) { first.current = false; return; } if (!TUNNEL_R.has(route) || !fxOn() || document.documentElement.dataset.tunnel !== "on") return;
    setOn(true); sfx("tunnel"); const t = setTimeout(() => setOn(false), 1100); return () => clearTimeout(t); }, [route]);
  return on ? html`<div class="tunnel" aria-hidden="true"><div class="trings">${[0, 1, 2, 3, 4, 5].map(i => html`<i key=${i} style=${{ animationDelay: i * .09 + "s" }}></i>`)}</div><b>MATCHDAY</b></div>` : null;
}
function Wipe({ route }) { // crest wipe between pages (Full effects + Full transitions); covers the screen exactly when the page swaps (170 ms)
  const [k, setK] = useState(0), first = useRef(true);
  useEffect(() => { if (first.current) { first.current = false; return; } if (!fxFull() || getGfx().trans !== "full" || getGfx().shared || (TUNNEL_R.has(route) && document.documentElement.dataset.tunnel === "on")) return;
    setK(x => x + 1); const t = setTimeout(() => setK(0), 620); return () => clearTimeout(t); }, [route]);
  return k ? html`<div key=${k} class="wipe" aria-hidden="true"><i></i><img src=${TEAM.logo} alt=""/></div>` : null;
}
function Victory() { // celebrates only a real, recorded win from the last 48 hours, once per session
  const [r, setR] = useState(null), ref = useRef();
  useEffect(() => { if (!getGfx().victory || !fxOn()) return; const last = sortedResults()[0], d = last && toDate(last.date);
    if (!last || !(last.for > last.against) || !d || Date.now() - d > 48 * 3600e3 || d - Date.now() > 24 * 3600e3) return; const k = "cfc:vic:" + last.date; try { if (sessionStorage.getItem(k)) return; sessionStorage.setItem(k, "1"); } catch (e) {} setR(last); }, []);
  useEffect(() => { if (!r || !ref.current) return; const cv = ref.current, ctx = cv.getContext("2d"), W = cv.width = innerWidth, H = cv.height = innerHeight, cols = ["#d6b25e", "#f3e3a8", "#034694", "#ffffff"];
    const ps = Array.from({ length: 160 }, () => ({ x: W / 2 + (Math.random() - .5) * 200, y: H * .55, vx: (Math.random() - .5) * 14, vy: -8 - Math.random() * 12, s: 4 + Math.random() * 5, c: cols[Math.random() * 4 | 0], a: Math.random() * 6 }));
    let raf, t0 = performance.now(); const f = t => { ctx.clearRect(0, 0, W, H); ps.forEach(p => { p.vy += .35; p.x += p.vx; p.y += p.vy; p.a += .2; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.a); ctx.fillStyle = p.c; ctx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); ctx.restore(); });
      if (t - t0 < 3800) raf = requestAnimationFrame(f); else setR(null); }; raf = requestAnimationFrame(f); sfx("success"); return () => cancelAnimationFrame(raf); }, [r]);
  return r ? html`<div class="victory" aria-live="polite"><canvas ref=${ref}></canvas><div class="vbanner"><small>VICTORY</small><b>${TEAM.name} ${r.for}–${r.against} ${clubName(r.opponent)}</b></div></div>` : null;
}
function Hero({ sm, kick, title, children, art }) {
  return html`<section class=${"hero" + (sm ? " sm" : "")}>
    <div class="beam l"></div><div class="beam r"></div><div class="beam b"></div>
    <div class="lamps l">${[0, 1, 2, 3].map(i => html`<i key=${i} style=${{ animationDelay: i * .7 + "s" }}></i>`)}</div>
    <div class="lamps r">${[0, 1, 2, 3].map(i => html`<i key=${i} style=${{ animationDelay: i * .5 + "s" }}></i>`)}</div>
    <div class="aur" aria-hidden="true"><i></i><i></i><i></i></div><div class="turf"></div><div class="rays" aria-hidden="true"><i></i><i></i><i></i></div>${art}<${HeroExtras}/>
    <div class="wrap"><div class="kick">${kick}</div><h1 class="split" aria-label=${title}>${splitTitle(title)}</h1>${children}</div></section>`;
}
const Band = ({ first, children }) => html`<section class=${"band rv" + (first ? " first" : "")}><div class="wrap">${children}</div></section>`;
const H2 = ({ t, children }) => html`<div class="h2"><h2>${t}</h2>${children}</div>`;
const MatchNav = ({ route }) => html`<div class="subnav" role="navigation" aria-label="Matches">${[["live", "Match centre"], ["watch", "Watch live"], ["fixtures", "Fixtures"], ["results", "Results"], ["table", "League table"]].map(([h, t]) => html`<a key=${h} class="tab" href=${"#" + h} aria-current=${route === h ? "page" : null}>${t}</a>`)}</div>`;

/* ================= home ================= */
function Count({ to, c, max }) {
  const ref = useRef(), [v, setV] = useState(0), [on, setOn] = useState(false);
  useEffect(() => { const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setOn(true); io.disconnect(); } }, { threshold: .4 }); io.observe(ref.current); return () => io.disconnect(); }, []);
  useEffect(() => { if (!on) return; let s, raf; const t = x => { s = s || x; const k = Math.min(1, (x - s) / 1200); setV(Math.round(to * (1 - (1 - k) ** 3))); if (k < 1) raf = requestAnimationFrame(t); }; raf = requestAnimationFrame(t); return () => cancelAnimationFrame(raf); }, [on]);
  return html`<b ref=${ref}>${v}</b><div class="bar" style=${{ "--c": c }}><i style=${{ width: on ? (max ? to / max * 100 : 0) + "%" : 0 }}></i></div>`;
}
const upcoming = () => FIXTURES.map(f => ({ ...f, t: toDate(f.kickoff || f.date) })).filter(f => f.t && f.t.getTime() + 2 * 3600e3 > Date.now() && f.status !== "postponed").sort((a, b) => a.t - b.t);
const nextConfirmed = () => upcoming().find(f => f.t > Date.now() && (f.status || "confirmed") === "confirmed");
function Countdown({ setJob }) {
  const f = useMemo(nextConfirmed, []), [now, setNow] = useState(Date.now());
  useEffect(() => { if (!f) return; const id = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(id); }, [f]);
  if (!f) return html`<${Empty} icon="cal" title="No confirmed match yet">The countdown starts automatically when the next confirmed fixture is announced.<//>`;
  const s = Math.max(0, Math.floor((f.t - now) / 1000)), home = f.home !== false;
  return html`<div class="panel cd">
    <div class="m"><span class="kick" style=${{ margin: 0 }}>NEXT MATCH · ${f.comp || "Match"}</span>
      <div class="vs"><span class="club">${home ? html`<${Badge} k="chelsea" size="44px" tip=""/>` : html`<${Badge} x=${f.opponent} size="44px" tip=""/>`}${home ? TEAM.name : clubName(f.opponent)}</span><i>VS</i>
        <span class="club">${home ? html`<${Badge} x=${f.opponent} size="44px" tip=""/>` : html`<${Badge} k="chelsea" size="44px" tip=""/>`}${home ? clubName(f.opponent) : TEAM.name}</span></div>
      <span class="muted">${f.t.toLocaleString(undefined, { weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" })} · your local time</span>
      <div><span class=${"pill " + (home ? "h" : "a")}>${home ? "HOME" : "AWAY"}</span><span class="pill ok">CONFIRMED</span>
        ${setJob && html`<button class="btn sm o" style=${{ marginLeft: "8px" }} onClick=${() => setJob({ title: "Matchday announcement", file: "chelsea-matchday.png", make: () => matchCard(f) })}>Matchday graphic</button>`}</div></div>
    <div class="clock">${[[Math.floor(s / 86400), "Days"], [Math.floor(s / 3600) % 24, "Hours"], [Math.floor(s / 60) % 60, "Mins"], [s % 60, "Secs"]].map(([v, l]) => html`<div key=${l}><b><${Digits} v=${l === "Days" ? String(v) : pad(v)}/></b><span>${l}</span></div>`)}</div></div>`;
}
/* ---------- homepage dashboard pieces ---------- */
const PICON = {
  ALL: null,
  GK: html`<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="3"><path d="M6 52V14h52v38"/><path d="M6 22h52M6 30h52M6 38h52M6 46h52M16 14v38M26 14v38M38 14v38M48 14v38" stroke-width="1.5"/></svg>`,
  DEF: html`<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="3"><path d="M32 4 56 13v18c0 15-10 24-24 29C18 55 8 46 8 31V13z"/><path d="M32 14v36M18 24h28" stroke-width="2"/></svg>`,
  MID: html`<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="3"><circle cx="32" cy="32" r="22"/><circle cx="32" cy="32" r="3" fill="currentColor"/><path d="M4 32h56"/><path d="M32 10v-6M32 60v-6" stroke-width="2"/></svg>`,
  ATT: html`<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="3"><circle cx="32" cy="32" r="24"/><path d="m32 20 11 8-4 13H25l-4-13z" fill="currentColor" fill-opacity=".5"/><path d="M32 20V8M43 28l11-4M39 41l7 10M25 41l-7 10M21 28l-11-4" stroke-width="2"/></svg>`
};
function SquadGlance({ go }) {
  const n = k => PLAYERS.filter(p => p.pos === k).length;
  return html`<div class="sqg stg">
    <button class="sq tot glow" style=${{ "--c": "var(--gold)", "--dl": "0s" }} onClick=${() => go("ALL")} aria-label=${"Total players: " + PLAYERS.length + ". Open full roster"}>
      <span class="ico"><img src=${TEAM.logo} alt=""/></span>
      <${Count} to=${PLAYERS.length} max=${PLAYERS.length} c="var(--gold)"/><span class="lb">Total players<i>View all →</i></span></button>
    ${ORDER.map((k, i) => html`<button key=${k} class="sq glow" style=${{ "--c": POS[k].c, "--dl": (i + 1) * 1.1 + "s" }} onClick=${() => go(k)} aria-label=${POS[k].label + ": " + n(k) + ". Open in roster"}>
      <span class="ico">${PICON[k]}</span><span class="tg">${k}</span>
      <${Count} to=${n(k)} c=${POS[k].c} max=${PLAYERS.length}/><span class="lb">${POS[k].label.replace("Central ", "")}<i>Filter →</i></span></button>`)}</div>`;
}
const ZONE = { GK: [8, 70, 44, 12], DEF: [4, 56, 52, 26], MID: [4, 30, 52, 26], ATT: [4, 4, 52, 26] };
function PositionCards({ go }) {
  return html`<div class="pug stg">${ORDER.map(k => { const g = PLAYERS.filter(p => p.pos === k), z = ZONE[k];
    return html`<button key=${k} class="pu glow" data-p=${k} style=${{ "--c": POS[k].c }} onClick=${() => go(k)} aria-label=${"Open " + POS[k].label + " in roster"}>
      <svg class="zone" viewBox="0 0 60 84" aria-hidden="true"><rect x="1" y="1" width="58" height="82" rx="2" fill="none" stroke="currentColor" stroke-opacity=".35"/><path d="M1 42h58" stroke="currentColor" stroke-opacity=".35"/><circle cx="30" cy="42" r="8" fill="none" stroke="currentColor" stroke-opacity=".35"/><rect x="16" y="1" width="28" height="12" fill="none" stroke="currentColor" stroke-opacity=".35"/><rect x="16" y="71" width="28" height="12" fill="none" stroke="currentColor" stroke-opacity=".35"/>
        <rect class="zf" x=${z[0]} y=${z[1]} width=${z[2]} height=${z[3]} rx="2"/></svg>
      <div><span class="pk">${k}</span><h3>${POS[k].label}</h3><span class="n">${g.length} player${g.length === 1 ? "" : "s"}</span></div>
      <div class="avs">${g.slice(0, 6).map((p, j) => html`<span key=${p.name} class="a" style=${{ "--k": j, zIndex: 10 - j }} title=${p.name}>${p.photo ? html`<img src=${p.photo} alt="" loading="lazy"/>` : (CLUBS[keyBadge(p)] || {}).img ? html`<img class="b" src=${CLUBS[keyBadge(p)].img} alt="" loading="lazy"/>` : html`<em>${initials(p.name)}</em>`}</span>`)}
        ${g.length > 6 && html`<span class="a more">+${g.length - 6}</span>`}</div>
      <div class="names">${g.map(p => p.name).join(" · ")}</div>
      <span class="go">View ${POS[k].label.replace("Central ", "").toLowerCase()} <i>→</i></span></button>`; })}</div>`;
}

const XPLR = [["hq", "Club HQ", "hq-office", "Offices, lounge and press room"], ["stadium", "Stadium tour", "hq-stadium", "Walk the ground at night"], ["history", "Club museum", "hq-museum", "Our story so far"], ["trophies", "Trophy cabinet", "trophy-cup", "Silverware and honours"], ["kits", "Kit showroom", "hq-kit", "Home, away and keeper kits"], ["tv", "Chelsea TV", "hq-broadcast", "Highlights and streams"], ["games", "Minigames", "hq-training", "Penalties, quizzes and more"], ["news", "Newsroom", "hq-press", "Signings and announcements"]];
function MeetHero() { // homepage header, same design as the link-preview card (og-card.jpg)
  const ps = PLAYERS.filter(p => p.photo).slice(0, 9);
  while (ps.length < 9) ps.push(null);
  return html`<section class="mh"><div class="mhbg" aria-hidden="true"></div>
    <div class="wrap mhin"><div class="mhtx">
      <img class="mhcrest" src=${TEAM.logo} alt="Chelsea crest"/>
      <div class="mhk">Official squad · ${TEAM.season || "Chelsea S1"}</div>
      <h1 class="mht">Meet the<br/>squad</h1>
      <p class="mhs">${PLAYERS.length} players · Starting 7 · fixtures, results & stats</p>
      <div class="btns"><a class="btn mhb1" href="#roster">View roster</a><a class="btn mhb2" href=${TEAM.discord} target="_blank" rel="noopener">Join the club</a></div>
    </div>
    <div class="mhg" aria-hidden="true">${ps.map((p, i) => html`<span key=${i} class="mhc" style=${{ "--i": i }}>${p ? html`<img src=${p.photo} alt="" loading=${i < 3 ? "eager" : "lazy"}/>` : html`<img src=${PH0} alt=""/>`}</span>`)}</div>
    </div></section>`;
}
function Home({ go, setJob, open }) {
  const last = sortedResults().slice(0, 5).map(resultOf).reverse().join("");
  return html`<main class="page home"><div class="amb" aria-hidden="true"><i></i><i></i><i></i></div><${LiveBanner}/>
    <${MeetHero}/>
    ${!HOME_HIDE.has("facts") && html`<${Facts}/>`}
    <${Band}><${H2} t="Next match"><a href="#fixtures">All fixtures →</a><//><${Countdown} setJob=${setJob}/><//>
    <${HomeXI} open=${open}/>
    ${!HOME_HIDE.has("potd") && html`<${Potd} open=${open}/>`}
    ${!HOME_HIDE.has("glance") && html`<${Band}><${H2} t="Squad at a glance"><p>Counted live from the roster${last ? html` · Recent form <${Form} s=${last}/>` : ""}</p><//><${SquadGlance} go=${go}/><//>`}
    ${!HOME_HIDE.has("positions") && html`<${Band}><${H2} t="By position"><p>Jump straight to a unit</p><//><${PositionCards} go=${go}/><//>`}
    ${!HOME_HIDE.has("marquee") && html`<${Marquee} open=${open}/>`}
    ${!HOME_HIDE.has("explore") && html`<${Band}><${H2} t="Explore the club"><p>Every room, built in Blender</p><//><div class="xplr">${XPLR.map(([h, t, img, d], i) => html`<a key=${h} class="xt" href=${"#" + h} style=${{ "--i": i }}><span class="xti"><img src=${"assets/blender/" + img + ".webp"} alt="" loading="lazy"/></span><b>${t}</b><small>${d}</small></a>`)}</div><//>`}
    ${!HOME_HIDE.has("news") && html`<${Band}><${H2} t="Latest news"><a href="#news">All news →</a><//><${NewsList} n=${3}/><//>`}
    ${(D.MEDIA || []).some(m => m.homepage) && html`<${Band}><${H2} t="Chelsea TV"><a href="#tv">All videos →</a><//><div class="tvhome">${D.MEDIA.filter(m => m.homepage).slice(0, 3).map(m => html`<a key=${m.id || m.url} class="tvh" href=${"#tv~" + encodeURIComponent(m.id || m.url)}><img src=${m.thumb || (ytId(m.url) ? `https://i.ytimg.com/vi/${ytId(m.url)}/hqdefault.jpg` : TEAM.logo)} alt="" loading="lazy"/><span>${m.title}</span></a>`)}</div><//>`}
  </main>`;
}

/* ================= roster ================= */
function Card({ p, open, i, out }) {
  return html`<button class=${"card tilt" + (out ? " out" : "")} data-k=${p.name} tabindex=${out ? -1 : null} style=${{ "--c": POS[p.pos].c, animationDelay: Math.min(i, 12) * 45 + "ms" }} onClick=${() => !out && open(p)} aria-label=${"Open profile: " + p.name}>
    <span class="glare"></span>
    <div class="top">${p.photo ? html`<${Img} cls="shot fade" src=${p.photo}/><span class="skel"></span>` : html`<${Img} cls="shot fade ph0" src=${PH0}/><${BigBadge} p=${p} cls="big ovb"/>`}<span class="pos">${p.pos}</span>${p.number != null && html`<span class="num">${p.number}</span>`}</div>
    <div class="body"><div class="nm"><b>${p.name}</b><${Arm} n=${p.name}/></div>
      <div class="meta">${POS[p.pos].one}${p.secondary && p.secondary.length ? " · also " + p.secondary.join(", ") : ""}</div>
      <div class="bdr"><${Badges} p=${p}/></div><div class="meta"><${Tags} p=${p}/></div>
      <span class="more">View profile <i>→</i></span></div></button>`;
}
function Row({ p, open, out }) {
  return html`<button class=${"row" + (out ? " out" : "")} data-k=${p.name} style=${{ "--c": POS[p.pos].c }} onClick=${() => !out && open(p)}>
    <span class="p">${p.pos}</span><${Av} p=${p}/>
    <span class="nm"><b>${p.name}</b><${Arm} n=${p.name}/><${Badges} p=${p}/></span>
    <span class="c3 meta" style=${{ marginTop: 0 }}>${p.clubs.map(k => CLUBS[k].name + (CLUBS[k].type === "league" ? " (league)" : "")).join(" · ") || "—"}</span>
    <span class="c4 meta" style=${{ marginTop: 0 }}>${p.former.map(k => "Ex-" + CLUBS[k].name + (CLUBS[k].type === "league" ? " (league)" : "")).join(" · ") || "—"}</span>
    <span class="go">→</span></button>`;
}
function PitchView({ list, open }) {
  const ids = new Set(list.map(p => p.name));
  return html`<div class="pitch" role="group" aria-label="Pitch view"><${PitchLines}/>
    ${["ATT", "MID", "DEF", "GK"].flatMap((k, r) => { const g = PLAYERS.filter(p => p.pos === k); return g.map((p, j) => html`<button key=${p.name} class=${"slot" + (ids.has(p.name) ? "" : " dim")}
      style=${{ "--c": POS[k].c, left: (100 * (j + .5) / g.length) + "%", top: (13 + r * 24.5) + "%" }} onClick=${() => open(p)} aria-label=${p.name + ", " + POS[k].one}>
      <${Disc} p=${p}/><b>${p.name}</b></button>`); })}</div>`;
}
const PitchLines = () => html`<div class="mk half"></div><div class="mk circ"></div><div class="mk spot"></div><div class="mk bx t"></div><div class="mk bx b"></div><div class="mk sx t"></div><div class="mk sx b"></div>`;
function Roster({ open }) {
  const [st, setSt] = useState(() => store.get("cfc:roster", { q: "", pos: "ALL", view: "grid" }));
  const set = o => setSt(s => { const n = Object.assign({}, s, o); store.set("cfc:roster", n); return n; });
  const { q, pos, view } = st, club = st.club || "", rel = st.rel || "any";
  const inClub = p => !club || (rel !== "ex" && p.clubs.includes(club)) || (rel !== "now" && p.former.includes(club));
  const list = useMemo(() => PLAYERS.filter(p => (pos === "ALL" || p.pos === pos || (pos === "FAV" && favs.get().includes(p.name))) && inClub(p) && p.name.toLowerCase().includes(q.trim().toLowerCase())), [q, pos, club, rel]);
  const clubOpts = useMemo(() => Object.entries(CLUBS).filter(([k]) => k !== "chelsea" && PLAYERS.some(p => p.clubs.includes(k) || p.former.includes(k))).sort((a, b) => (a[1].type === "league" ? 0 : 1) - (b[1].type === "league" ? 0 : 1) || a[1].name.localeCompare(b[1].name)), []);
  const items = sorted(useExit(list, p => p.name), (a, b) => PLAYERS.indexOf(a.x) - PLAYERS.indexOf(b.x));
  const box = useRef(); useFlip(box, view + "|" + items.map(o => o.x.name + o.out).join());
  useEffect(() => { const f = e => e.detail.setRows("#roster-out", PLAYERS.map(p => ({ Username: p.name, Position: POS[p.pos].one, "Club / league": p.clubs.map(k => CLUBS[k].name).join(", "), "Previous experience": p.former.map(k => "Ex-" + CLUBS[k].name).join(", ") }))); addEventListener("claude:export", f); return () => removeEventListener("claude:export", f); }, []);
  return html`<main class="page">
    <${Hero} sm kick="FIRST TEAM" title="THE ROSTER"><p>${PLAYERS.length} players across four positions. Tap or hover a badge for its name, and pick a player for their full profile. Your filters are saved on this device.</p><p style=${{ fontSize: "15px", opacity: .75 }}>Leagues like the RFL are a higher level — for many players Chelsea is their second team.</p><//>
    ${FORMER.length ? html`<div class="wrap ffroster">${FORMER.length ? html`<p><b>Former players</b>: ${FORMER.map(p => html`<a key=${p.name} href=${"#" + slug(p.name)}>${p.name}</a>`)}</p>` : ""}<${FFCredit}/></div>` : ""}
    <div class="ctl"><div class="wrap">
      <div class="tabs" role="group" aria-label="Filter by position">
        ${[["ALL", "All"], ...ORDER.map(k => [k, k]), ["FAV", "★ Favourites"]].map(([k, t]) => html`<button key=${k} class="tab" style=${{ "--c": POS[k] ? POS[k].c : "var(--gold)" }} aria-pressed=${pos === k} onClick=${() => set({ pos: k })}><i></i>${t}</button>`)}
      </div>
      <label class="rsel"><span class="sr">Club or league</span><select value=${club} onChange=${e => set({ club: e.target.value })} aria-label="Filter by club or league"><option value="">Any club / league</option>${clubOpts.map(([k, c]) => html`<option key=${k} value=${k}>${c.name}${c.type === "league" ? " (league)" : ""} · ${PLAYERS.filter(p => p.clubs.includes(k) || p.former.includes(k)).length}</option>`)}</select></label>
      ${club && html`<div class="seg" role="group" aria-label="Current or former">${[["any", "Current + ex"], ["now", "Current"], ["ex", "Ex"]].map(([k, t]) => html`<button key=${k} aria-pressed=${rel === k} onClick=${() => set({ rel: k })}>${t}</button>`)}</div>`}
      <label class="search"><span aria-hidden="true" class="si">⌕</span><input id="q" type="search" placeholder="Search username…" value=${q} onInput=${e => set({ q: e.target.value })} aria-label="Search players by username"/></label>
      <div class="seg" role="group" aria-label="View">${[["grid", "▦ Grid"], ["list", "☰ List"], ["pitch", "◫ Pitch"]].map(([k, t]) => html`<button key=${k} aria-pressed=${view === k} onClick=${() => set({ view: k })}>${t}</button>`)}</div>
      <button class="btn sm o rnd" onClick=${() => { const ps = list.length ? list : PLAYERS; ps.length && open(ps[Math.floor(Math.random() * ps.length)]); }} title="Open a random player's profile">🎲 Surprise me</button>
      <div class="count" aria-live="polite">Showing ${list.length} of ${PLAYERS.length}${pos === "FAV" && !list.length ? " — tap ☆ Favourite on a player's profile to add them here" : ""}</div>
    </div></div>
    <div class="wrap"><${RecentStrip}/></div>
    <div class="wrap" id="roster-out" ref=${box} style=${{ paddingBottom: "40px" }}>
      ${view === "pitch" ? html`<${PitchView} list=${list} open=${open}/>` :
        !items.length ? html`<div style=${{ marginTop: "32px" }}><${Empty} icon="user" title="No players match">${q ? html`Nothing matches “${q}”.` : "No players match these filters."}<//><div style=${{ textAlign: "center", marginTop: "12px" }}><button class="btn sm o" onClick=${() => set({ q: "", pos: "ALL", club: "", rel: "any" })}>Clear filters</button></div></div>` :
        GROUPS.map(k => { const g = items.filter(o => o.x.pos === k); if (!g.length) return null; const live = g.filter(o => !o.out).length;
          return html`<section key=${k} class=${"grp" + (live ? "" : " gout")} style=${{ "--c": POS[k].c }}><h2>${POS[k].label}<small>${live}</small></h2>
            ${view === "grid" ? html`<div class="grid">${g.map((o, i) => html`<${Card} key=${o.x.name} p=${o.x} i=${i} out=${o.out} open=${open}/>`)}</div>`
              : html`<div class="list">${g.map(o => html`<${Row} key=${o.x.name} p=${o.x} out=${o.out} open=${open}/>`)}</div>`}</section>`; })}
    </div></main>`;
}
function Profile({ p, close, step, setJob }) {
  useEffect(() => { sfx("profile-open"); return () => sfx("profile-close"); }, []);
  useEffect(() => { const f = e => { if (e.key === "ArrowRight") step(1); if (e.key === "ArrowLeft") step(-1); }; addEventListener("keydown", f); return () => removeEventListener("keydown", f); }, []);
  const ref = useRef(); useEffect(() => { ref.current && ref.current.focus(); }, [p]);
  const chip = (k, ex) => html`<span key=${k + ex} class="chip"><${Badge} k=${k} ex=${ex}/>${ex ? "Ex-" : ""}${CLUBS[k].name}</span>`;
  const s = STATS[p.name], cap = captainOf(p.name), none = html`<span class="muted">None listed</span>`;
  const rows = [
    ["Primary position", html`<span class="chip" style=${{ padding: "4px 10px" }}><span style=${{ width: 10, height: 10, background: POS[p.pos].c }}></span>${POS[p.pos].one} (${p.pos})</span>`],
    ["Secondary positions", p.secondary && p.secondary.length ? p.secondary.map(k => html`<span key=${k} class="tag">${POS[k] ? POS[k].one : k}</span>`) : none],
    ["Jersey number", p.number != null ? html`<b style=${{ font: "800 24px var(--hd)" }}>#${p.number}</b>` : html`<span class="muted">Not assigned</span>`],
    ["Armband", cap ? (cap === "C" ? "Captain" : "Vice-captain") : html`<span class="muted">—</span>`],
    ["Current club", aff(p).clubs.length ? aff(p).clubs.map(k => chip(k, false)) : none],
    ["Current league", aff(p).leagues.length ? aff(p).leagues.map(k => chip(k, false)) : none],
    ["Previous clubs", aff(p).exClubs.length ? aff(p).exClubs.map(k => chip(k, true)) : none],
    ["Previous league experience", aff(p).exLeagues.length ? aff(p).exLeagues.map(k => chip(k, true)) : none],
    ["Achievements", p.achievements && p.achievements.length ? p.achievements.map((a, i) => html`<span key=${i} class="tag ex">🏆 ${a}</span>`) : none],
    ["Season stats", KEYS.some(([k]) => s[k] != null) ? html`<div class="mini">${KEYS.map(([k, l], i) => html`<div key=${k} style=${{ "--i": i }}><b><${Digits} v=${s[k] != null ? s[k] : "—"}/></b><span>${l}</span></div>`)}</div>` : html`<span class="muted">Not recorded yet</span>`]];
  return html`<${Modal} onClose=${close} label=${p.name + " profile"} style=${{ "--c": POS[p.pos].c }} render=${cl => html`
    <button class="x" ref=${ref} onClick=${cl} aria-label="Close">×</button>
    <div class="mdc" key=${p.name}>
      <div class="hd">${p.photo ? html`<span class="shotw"><${Img} cls="shot fade" src=${p.photo} alt=${p.name}/></span>` : html`<span class="shotw"><${Img} cls="shot fade" src=${PH0} alt=${p.name}/></span>`}<div>
        <div class="pp">${POS[p.pos].one.toUpperCase()}${p.number != null ? " · #" + p.number : ""}</div><h2>${p.name}</h2>
        <div class="nm" style=${{ marginTop: "10px" }}>${cap && html`<${Arm} n=${p.name}/>`}<${Badges} p=${p}/></div></div></div>
      <dl>${rows.map(([t, v], i) => html`<${React.Fragment} key=${t}><dt style=${{ "--i": i }}>${t}</dt><dd style=${{ "--i": i }}>${v}</dd><//>`)}</dl>
      <div class="ft"><button class="btn o sm" onClick=${() => step(-1)}>← Prev</button>
        <a class="btn sm mag" href=${"#" + slug(p.name)} onClick=${() => cl()}>Full profile</a><button class="btn sm o" onClick=${() => setJob({ title: p.name + " — player card", file: p.name + "-card.png", make: () => playerCard(p) })}>Player card</button>
        <button class="btn o sm" onClick=${() => step(1)}>Next →</button></div></div>`}/>`;
}

/* ================= starting XI ================= */
const BENCH = 7;
const REPO = "https://github.com/thenumberonemike2-cpu/chelsea-team-roster";
function layout(f) { const lines = FORMATIONS[f], n = lines.length, out = []; lines.forEach((ln, i) => ln.forEach((r, j) => out.push({ r, x: 100 * (j + .5) / ln.length, y: 88 - i * (76 / (n - 1)) }))); return out; }
const blank = f => ({ f, xi: Array(layout(f).length).fill(null), subs: Array(BENCH).fill(null), cap: TEAM.captain || null, vc: TEAM.viceCaptain || null });
/* official lineup from data.js (only repo admins can change it) */
function officialL() {
  const O = D.LINEUP || {}, f = FORMATIONS[O.formation] ? O.formation : Object.keys(FORMATIONS)[0], n = layout(f).length;
  const xi = Array.from({ length: n }, (_, i) => byName[(O.xi || [])[i]] ? O.xi[i] : null);
  if (!xi.some(Boolean)) return null;
  const subs = (O.subs || []).filter(x => byName[x]).slice(0, BENCH); while (subs.length < BENCH) subs.push(null);
  return { f, xi, subs, cap: O.captain || TEAM.captain || null, vc: O.viceCaptain || TEAM.viceCaptain || null, published: O.published || "" };
}
function HomeXI({ open }) { // official lineup preview on the homepage (only when one is published)
  const L = useMemo(officialL, []); if (!L) return null; const slots = layout(L.f);
  return html`<${Band}><${H2} t="Official Starting 7"><a href="#lineup">Full lineup →</a><//><div class="hxi"><div class="pitch mini2 pro" role="group" aria-label=${"Official starting 7, " + L.f}><${PitchLines}/>
      ${slots.map((sl, i) => { const p = byName[L.xi[i]], c = POS[ROLE(sl.r)].c; return html`<button key=${i} class="slot" style=${{ left: sl.x + "%", top: sl.y + "%", "--c": c, animationDelay: i * 90 + "ms" }} onClick=${() => p && open(p)} aria-label=${sl.r + ": " + (p ? p.name : "to be confirmed")}>
        ${p ? html`<${Disc} p=${p} c=${c}/>` : html`<span class="disc open">?</span>`}<b>${p ? p.name : "TBC"}</b><small>${sl.r}</small></button>`; })}</div>
    <div class="hxis"><span class="hxf">${L.f}</span><p class="muted">The official formation, published by management${L.published ? " on " + fmtDate(L.published) : ""}.</p>
      ${L.cap ? html`<p><b>Captain</b> · ${L.cap}${L.vc ? html` &nbsp; <b>Vice</b> · ${L.vc}` : ""}</p>` : ""}<div class="btns"><a class="btn mag" href="#lineup">See the Starting 7</a><a class="btn o" href="#tactics">Tactical lab</a></div></div></div><//>`;
}
function Facts() { // ticker of facts counted live from the roster (nothing typed in by hand)
  const F = useMemo(() => {
    const n = k => PLAYERS.filter(p => p.pos === k).length, f = [`${PLAYERS.length} players in the squad`];
    f.push(`${n("GK")} goalkeepers · ${n("DEF")} defenders · ${n("MID")} midfielders · ${n("ATT")} attackers`);
    const cnt = {}; for (const p of PLAYERS) for (const k of new Set(p.clubs || [])) if (CLUBS[k] && k !== "chelsea") cnt[k] = (cnt[k] || 0) + 1;
    const clubs = Object.keys(cnt).filter(k => CLUBS[k].type !== "league"), leagues = Object.keys(cnt).filter(k => CLUBS[k].type === "league");
    if (clubs.length) f.push(`Our players also turn out for ${clubs.length} other club${clubs.length > 1 ? "s" : ""}`);
    const top = clubs.sort((a, b) => cnt[b] - cnt[a])[0]; if (top && cnt[top] > 1) f.push(`${cnt[top]} players are also at ${CLUBS[top].name}`);
    for (const l of leagues) f.push(`${cnt[l]} player${cnt[l] > 1 ? "s" : ""} also play${cnt[l] > 1 ? "" : "s"} in the ${CLUBS[l].name}`);
    const L = officialL(); if (L) f.push(`Official formation: ${L.f}`);
    if (RESULTS.length) f.push(`${RESULTS.length} match${RESULTS.length > 1 ? "es" : ""} recorded`);
    f.push(`${TEAM.season || TEAM.name} · 7-a-side on Roblox`);
    return f; }, []);
  return html`<div class="facts" role="region" aria-label="Club facts"><div class="factt">${[0, 1].map(k => html`<span key=${k} aria-hidden=${k > 0}>${F.map((t, i) => html`<b key=${i}><img src=${TEAM.logo} alt=""/>${t}</b>`)}</span>`)}</div></div>`;
}
function Potd({ open }) { // "Player of the day": a different squad member each day, picked by the date (not a rating)
  const fe = PLAYERS.filter(p => p.photo && FEATURED.includes(p.name)), ps = fe.length ? fe : PLAYERS.filter(p => p.photo); if (!ps.length) return null;
  const d = new Date(), day = Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5), p = ps[(day * 7919) % ps.length], ps0 = POS[p.pos] || POS.TBC;
  const clubs = [...(p.clubs || []).map(k => [k, 0]), ...(p.former || []).map(k => [k, 1])].map(([k, f]) => CLUBS[k] ? [k, CLUBS[k], f] : null).filter(Boolean).slice(0, 5);
  return html`<${Band}><${H2} t="Player of the day"><p>A different squad member in the spotlight every day</p><//>
    <div class="potd" style=${{ "--c": ps0.c }}><div class="potdph"><img src=${p.photo} alt=${p.name} loading="lazy"/></div>
      <div class="potdi"><span class="pill" style=${{ background: ps0.c }}>${p.pos}</span><h3>${p.name}</h3><p class="muted">${ps0.one}${p.number ? " · #" + p.number : ""}</p>
        ${clubs.length ? html`<div class="potdc">${clubs.map(([k, c, f]) => html`<span key=${k} class=${f ? "fm" : ""} title=${(f ? "Former: " : "") + c.name}>${c.img ? html`<img src=${c.img} alt=""/>` : ""}${f ? "Former · " : ""}${c.name}</span>`)}</div>` : ""}
        <div class="btns"><button class="btn mag" onClick=${() => open(p)}>Open profile</button><a class="btn o" href="#roster">Full roster</a></div></div></div><//>`;
}
function Marquee({ open }) { // endless strip of player cards (pauses on hover; static when effects are off)
  const ps = PLAYERS.filter(p => p.photo); if (ps.length < 4) return null; const row = [...ps, ...ps];
  return html`<section class="mq" aria-label="Players"><div class="mqt">${row.map((p, i) => html`<button key=${i} class="mqc" tabindex=${i < ps.length ? 0 : -1} aria-hidden=${i >= ps.length} onClick=${() => open(p)} style=${{ "--c": (POS[p.pos] || POS.MID || { c: "#fff" }).c }}>
    <img src=${p.photo} alt="" loading="lazy"/><span><b>${p.name}</b><small>${POS[p.pos] ? POS[p.pos].one : ""}</small></span></button>`)}</div></section>`;
}
function StartingXI({ open, setJob }) {
  const L = useMemo(officialL, []), [reveal, setReveal] = useState(false);
  if (!L) return html`<main class="page"><${Hero} sm kick="OFFICIAL LINEUP" title="STARTING 7"><p>The starting 7 is announced by club management before each match.</p><//>
    <${Band} first><${Empty} icon="user" title="Starting 7 not announced yet">The official lineup appears here once club management publishes it.<//><//></main>`;
  const slots = layout(L.f), subs = L.subs.filter(Boolean);
  return html`<main class="page"><${Hero} sm kick="OFFICIAL LINEUP" title="STARTING 7"><p>Announced by club management${L.published ? " · " + fmtDate(L.published) : ""}. Click a player for their profile.</p><//>
    <${Band} first><div class="xi">
      <div class="pitch pro" role="group" aria-label=${"Official starting 7, " + L.f}><${PitchLines}/><i class="psheen" aria-hidden="true"></i>
        ${slots.map((s, i) => { const p = byName[L.xi[i]], c = POS[ROLE(s.r)].c;
          return html`<button key=${p ? p.name : "e" + i} class="slot" style=${{ left: s.x + "%", top: s.y + "%", "--c": c, "--d": (slots.length - 1 - i) * 120 + "ms" }} onClick=${() => p && open(p)} aria-label=${s.r + ": " + (p ? p.name : "to be confirmed")}>
            ${p && (L.cap === p.name || L.vc === p.name) && html`<span class=${"arm" + (L.vc === p.name ? " v" : "")}>${L.cap === p.name ? "C" : "VC"}</span>`}
            ${p ? html`<${Disc} p=${p} c=${c}/>` : html`<span class="disc open">?</span>`}<b>${p ? p.name : "TBC"}</b><small>${s.r}</small></button>`; })}
      </div>
      <div class="side">
        <div class="panel pad xihead"><small class="kk">Matchday squad</small><div class="xif">${L.f}</div><p class="muted">Official formation${L.published ? " · published " + fmtDate(L.published) : ""}</p>
          ${(L.cap || L.vc) && html`<div class="xicv">${L.cap && html`<span><i class="arm">C</i>${L.cap}</span>`}${L.vc && html`<span><i class="arm v">VC</i>${L.vc}</span>`}</div>`}
          <div class="btns"><button class="btn sm g mag" onClick=${() => setReveal(true)}>▶ Reveal lineup</button>
            <button class="btn sm mag" onClick=${() => setJob({ title: "Starting 7 announcement", file: "chelsea-starting-xi.png", make: () => lineupCard(L) })}>Export image</button></div></div>
        <div class="panel pad"><h3>The Starting 7</h3><div class="xil">${["ATT", "MID", "DEF", "GK"].map(g => { const rows = slots.map((s, i) => [s, byName[L.xi[i]]]).filter(([s]) => ROLE(s.r) === g); if (!rows.length) return null;
          return html`<div key=${g} class="xig" style=${{ "--c": POS[g].c }}><small>${POS[g].label}</small>${rows.map(([s, p], j) => html`<button key=${j} class="xir" onClick=${() => p && open(p)} disabled=${!p}>${p ? html`<${Av} p=${p}/>` : html`<span class="av">?</span>`}<b>${p ? p.name : "To be confirmed"}</b><span class="xrr">${s.r}</span></button>`)}</div>`; })}</div></div>
        <div class="panel pad"><h3>Substitutes</h3>${subs.length ? html`<div class="bench">${subs.map(n => { const p = byName[n];
          return html`<button key=${n} class="bslot filled" style=${{ "--c": POS[p.pos].c }} onClick=${() => open(p)}><${Av} p=${p}/><b>${p.name}</b><small>${p.pos}</small></button>`; })}</div>` : html`<p class="muted" style=${{ margin: 0 }}>No substitutes named.</p>`}</div>
      </div></div><//>
    ${reveal && html`<${LineupReveal} L=${L} slots=${slots} close=${() => setReveal(false)}/>`}</main>`;
}
/* admin-only editor (hidden page #lineup-editor). Drafts stay on this device; publishing = pasting into data.js on GitHub. */
function LineupEditor({ setJob }) {
  const F0 = Object.keys(FORMATIONS)[0];
  const [L, setL] = useState(() => { const s = store.get("cfc:xi", officialL() || blank(F0)); return FORMATIONS[s.f] && s.xi.length === layout(s.f).length ? s : blank(F0); });
  const save = n => { store.set("cfc:xi", n); setL(n); };
  const [pick, setPick] = useState(null), [ghost, setGhost] = useState(null), [hot, setHot] = useState(null), [reveal, setReveal] = useState(false);
  const slots = layout(L.f), used = new Set([...L.xi, ...L.subs].filter(Boolean));
  const place = (name, to, i) => { // swap-aware move
    const n = { ...L, xi: [...L.xi], subs: [...L.subs] }; let from = null;
    ["xi", "subs"].forEach(w => { const k = n[w].indexOf(name); if (k > -1) from = [w, k]; });
    if (to === "pool") { if (from) n[from[0]][from[1]] = null; }
    else { const prev = n[to][i]; if (from) n[from[0]][from[1]] = prev; n[to][i] = name; }
    save(n);
  };
  const changeF = f => { const sl = layout(f), xi = Array(sl.length).fill(null), left = L.xi.filter(Boolean);
    sl.forEach((s, i) => { const k = left.findIndex(n => byName[n] && byName[n].pos === ROLE(s.r)); if (k > -1) xi[i] = left.splice(k, 1)[0]; });
    sl.forEach((s, i) => { if (!xi[i] && left.length) xi[i] = left.shift(); });
    const subs = [...L.subs]; left.forEach(n => { const k = subs.indexOf(null); if (k > -1) subs[k] = n; });
    save({ ...L, f, xi, subs }); };
  const auto = () => { const xi = Array(slots.length).fill(null), taken = new Set();
    slots.forEach((s, i) => { const p = PLAYERS.find(p => !taken.has(p.name) && p.pos === ROLE(s.r)); if (p) { xi[i] = p.name; taken.add(p.name); } });
    slots.forEach((s, i) => { if (!xi[i]) { const p = PLAYERS.find(p => !taken.has(p.name)); if (p) { xi[i] = p.name; taken.add(p.name); } } });
    const subs = PLAYERS.filter(p => !taken.has(p.name)).slice(0, BENCH).map(p => p.name); while (subs.length < BENCH) subs.push(null);
    save({ ...L, xi, subs }); toast("Auto-filled by position"); };

  /* pointer drag & drop (mouse + touch) */
  const drag = useRef(null), suppress = useRef(0);
  const down = (e, name, from) => { if (!name || e.button > 0) return; if (e.pointerType === "mouse") e.preventDefault(); drag.current = { name, from, x: e.clientX, y: e.clientY, on: false }; };
  useEffect(() => {
    const move = e => { const d = drag.current; if (!d) return;
      if (!d.on && Math.hypot(e.clientX - d.x, e.clientY - d.y) < 7) return;
      if (!d.on) sfx("drag"); d.on = true; e.preventDefault(); setGhost({ name: d.name, x: e.clientX, y: e.clientY });
      const t = document.elementFromPoint(e.clientX, e.clientY), z = t && t.closest("[data-drop]"); setHot(z ? z.dataset.drop : null); };
    const up = e => { const d = drag.current; drag.current = null; if (!d || !d.on) return;
      setGhost(null); setHot(null); suppress.current = Date.now();
      const t = document.elementFromPoint(e.clientX, e.clientY), z = t && t.closest("[data-drop]"); if (!z) return;
      const [to, i] = z.dataset.drop.split(":"); sfx("drop"); place(d.name, to, +i); };
    addEventListener("pointermove", move, { passive: false }); addEventListener("pointerup", up); addEventListener("pointercancel", up);
    return () => { removeEventListener("pointermove", move); removeEventListener("pointerup", up); removeEventListener("pointercancel", up); };
  }, [L]);
  const click = fn => () => { if (Date.now() - suppress.current < 300) return; fn(); };
  const text = () => `${TEAM.name} — Starting 7 (${L.f})\n\n` + slots.map((s, i) => `${s.r.padEnd(4)} ${L.xi[i] ? L.xi[i] + (L.cap === L.xi[i] ? " (C)" : L.vc === L.xi[i] ? " (VC)" : "") : "—"}`).join("\n") + `\n\nSubs: ${L.subs.filter(Boolean).join(", ") || "—"}`;
  const copy = async () => { try { await navigator.clipboard.writeText(text()); toast("Lineup copied"); } catch (e) { toast("Copy blocked by the browser", true); } };
  const filled = L.xi.filter(Boolean).length, [showCode, setShowCode] = useState(false);
  const snippet = () => { const d = new Date(), today = d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
    return `LINEUP: {\n    formation: "${L.f}",\n    xi: [${L.xi.map(n => JSON.stringify(n || "")).join(", ")}],\n    subs: [${L.subs.filter(Boolean).map(n => JSON.stringify(n)).join(", ")}],\n    captain: ${JSON.stringify(L.cap || "")},\n    viceCaptain: ${JSON.stringify(L.vc || "")},\n    published: "${today}"\n  },`; };
  return html`<main class="page" onDragStart=${e => e.preventDefault()}>
    <${Hero} sm kick="ADMIN" title="LINEUP EDITOR"><p>Build the lineup by dragging players onto the pitch, then copy it into <b>js/data.js</b> on GitHub to publish. Only admins with access to the GitHub repo can publish — drafts here are saved on this device only.</p><//>
    <${Band} first><div class="xi">
      <div class=${"pitch" + (ghost ? " dragging" : "")} role="group" aria-label=${"Starting 7, " + L.f}><${PitchLines}/>
        ${slots.map((s, i) => { const p = byName[L.xi[i]], c = POS[ROLE(s.r)].c, id = "xi:" + i;
          return html`<button key=${p ? p.name : "e" + i} data-drop=${id} class=${"slot" + (pick && pick.where === "xi" && pick.i === i ? " sel" : "") + (hot === id ? " drop-hot" : "") + (p ? "" : " empty")} style=${{ left: s.x + "%", top: s.y + "%", "--c": c }}
            onPointerDown=${e => down(e, p && p.name, "xi")} onClick=${click(() => setPick({ where: "xi", i }))} aria-label=${s.r + ": " + (p ? p.name : "empty")}>
            ${p && (L.cap === p.name || L.vc === p.name) && html`<span class=${"arm" + (L.vc === p.name ? " v" : "")}>${L.cap === p.name ? "C" : "VC"}</span>`}
            ${p ? html`<${Disc} p=${p} c=${c}/>` : html`<span class="disc open">+</span>`}<b>${p ? p.name : "Drop player"}</b><small>${s.r}</small></button>`; })}
      </div>
      <div class="side">
        <div class="panel pad"><h3>Formation</h3>
          <select class="select" style=${{ width: "100%" }} aria-label="Formation" value=${L.f} onChange=${e => { sfx("formation"); changeF(e.target.value); }}>${Object.keys(FORMATIONS).map(f => html`<option key=${f} value=${f}>${f}</option>`)}</select>
          <p class="muted" style=${{ margin: "14px 0" }}>${filled}/11 picked · Captain: ${L.cap || "—"} · Vice: ${L.vc || "—"}</p>
          <div class="btns"><button class="btn sm g mag" onClick=${() => setReveal(true)} disabled=${!filled}>▶ Reveal lineup</button>
            <button class="btn sm mag" onClick=${() => setJob({ title: "Starting 7 announcement", file: "chelsea-starting-xi.png", make: () => lineupCard(L) })} disabled=${!filled}>Export image</button>
            <button class="btn sm o" onClick=${auto}>Auto-fill</button><button class="btn sm o" onClick=${copy}>Copy text</button>
            <button class="btn sm o" onClick=${() => { save(blank(L.f)); toast("Lineup cleared"); }}>Clear</button></div></div>
        <div class="panel pad" style=${{ borderColor: "rgba(214,178,94,.45)" }}><h3>Publish (admins)</h3><${DraftMode} what="the Starting 7"/>
          <${PublishBtn} roles=${["owner", "manager"]} label="Publish to website" disabled=${!filled} summary=${`${L.f} · ${L.xi.filter(Boolean).length} players${L.cap ? " · captain " + L.cap : ""}`}
            run=${s => adminAuth.publish("cfc_site", { key: "lineup", updated_by: s.user, updated_at: new Date().toISOString(), data: { formation: L.f, xi: L.xi.map(n => n || ""), subs: L.subs.filter(Boolean), captain: L.cap || "", viceCaptain: L.vc || "", published: new Date().toISOString().slice(0, 10) } }, "publish lineup")}/>
          <p class="muted small" style=${{ margin: "10px 0" }}>Or publish through GitHub:</p>
          <ol class="req" style=${{ margin: "0 0 12px" }}><li>Press <b>Copy for data.js</b>.</li><li>Open <b>data.js on GitHub</b> and replace the whole <code>LINEUP: { … },</code> block with what you copied.</li><li>Commit — the official Starting XI updates in about a minute.</li></ol>
          <div class="btns"><button class="btn sm mag" onClick=${async () => { try { await navigator.clipboard.writeText(snippet()); toast("Copied — paste it into data.js"); } catch (e) { setShowCode(true); toast("Copy blocked — select the code below", true); } }} disabled=${!filled}>Copy for data.js</button>
            <a class="btn sm o" href=${REPO + "/edit/main/js/data.js"} target="_blank" rel="noopener">Open data.js on GitHub</a>
            <button class="btn sm o" onClick=${() => setShowCode(!showCode)}>${showCode ? "Hide code" : "Show code"}</button></div>
          ${showCode && html`<pre class="code" style=${{ marginTop: "12px" }}>${snippet()}</pre>`}</div>
        <div class="panel pad"><h3>Substitutes</h3><div class="bench">
          ${L.subs.map((n, i) => { const p = byName[n], id = "subs:" + i;
            return html`<button key=${n || "e" + i} data-drop=${id} class=${"bslot" + (pick && pick.where === "subs" && pick.i === i ? " sel" : "") + (hot === id ? " drop-hot" : "") + (p ? " filled" : "")} style=${{ "--c": p ? POS[p.pos].c : null }}
              onPointerDown=${e => down(e, n, "subs")} onClick=${click(() => setPick({ where: "subs", i }))}>
              ${p ? html`<${Av} p=${p}/>` : html`<span class="av" style=${{ color: "var(--mut)" }}>+</span>`}<b>${p ? p.name : "Sub " + (i + 1)}</b><small>${p ? p.pos : ""}</small></button>`; })}</div></div>
        <div class=${"panel pad" + (hot === "pool:0" ? " pool-hot" : "")} data-drop="pool:0"><h3>Squad</h3><div class="pool">
          ${PLAYERS.map(p => html`<button key=${p.name} class=${"bslot" + (used.has(p.name) ? " used" : "")} style=${{ "--c": POS[p.pos].c }} onPointerDown=${e => down(e, p.name, "pool")}
            onClick=${click(() => { const k = L.xi.indexOf(null); if (used.has(p.name)) toast(p.name + " is already selected", true); else if (k > -1) { place(p.name, "xi", k); } else { const b = L.subs.indexOf(null); b > -1 ? place(p.name, "subs", b) : toast("XI and bench are full", true); } })}>
            <${Av} p=${p}/><b>${p.name}</b><small>${p.pos}</small></button>`)}</div>
          <p class="hint">Drag a player onto the pitch or bench. Drop a selected player here to remove them.</p></div>
      </div></div><//>
    ${ghost && byName[ghost.name] && html`<${Portal}><div class="ghost" style=${{ left: ghost.x + "px", top: ghost.y + "px" }}><${Disc} p=${byName[ghost.name]}/><b>${ghost.name}</b></div><//>`}
    ${pick && html`<${Picker} L=${L} pick=${pick} slots=${slots} close=${() => setPick(null)}
      assign=${n => { place(n, pick.where, pick.i); setPick(null); }} clear=${() => { const n = { ...L, xi: [...L.xi], subs: [...L.subs] }; n[pick.where][pick.i] = null; save(n); setPick(null); }}
      setArm=${(k, n) => { const o = { ...L, [k]: n }; if (k === "cap" && o.vc === n) o.vc = null; if (k === "vc" && o.cap === n) o.cap = null; save(o); setPick(null); toast(n + (k === "cap" ? " is captain" : " is vice-captain")); }}/>`}
    ${reveal && html`<${LineupReveal} L=${L} slots=${slots} close=${() => setReveal(false)}/>`}
  </main>`;
}
function Picker({ L, pick, slots, close, assign, clear, setArm }) {
  const role = pick.where === "xi" ? slots[pick.i].r : null, g = role ? ROLE(role) : null, cur = L[pick.where][pick.i];
  const list = sorted(PLAYERS, (a, b) => (g ? (b.pos === g) - (a.pos === g) : 0) || ORDER.indexOf(a.pos) - ORDER.indexOf(b.pos));
  const ref = useRef(); useEffect(() => { ref.current && ref.current.focus(); }, []);
  return html`<${Modal} onClose=${close} label="Choose a player" style=${{ "--c": g ? POS[g].c : "var(--gold)" }} render=${cl => html`
    <button class="x" ref=${ref} onClick=${cl} aria-label="Close">×</button>
    <div class="hd" style=${{ padding: "24px 22px" }}><div><div class="pp">${role ? "POSITION · " + role : "SUBSTITUTE " + (pick.i + 1)}</div><h2 style=${{ fontSize: "40px" }}>Choose a player</h2>
      ${cur && html`<div class="btns" style=${{ marginTop: "12px" }}>${pick.where === "xi" && html`<button class="btn sm" onClick=${() => setArm("cap", cur)}>Make captain</button><button class="btn sm o" onClick=${() => setArm("vc", cur)}>Make vice-captain</button>`}<button class="btn sm o" onClick=${clear}>Remove ${cur}</button></div>`}</div></div>
    <div class="pick stg">${list.map(p => html`<button key=${p.name} class="bslot" style=${{ "--c": POS[p.pos].c }} onClick=${() => assign(p.name)}>
      <${Av} p=${p}/><b>${p.name}</b><small>${p.name === cur ? "SELECTED" : L.xi.includes(p.name) ? "IN XI · SWAP" : L.subs.includes(p.name) ? "BENCH · SWAP" : p.pos}</small></button>`)}</div>`}/>`;
}
/* cinematic lineup reveal: one starter at a time, then the full XI */
function LineupReveal({ L, slots, close }) {
  useEffect(() => sfx("lineup"), []);
  const xi = slots.map((s, i) => ({ s, p: byName[L.xi[i]] })).filter(o => o.p), n = xi.length;
  const [k, setK] = useState(0), [out, setOut] = useState(false);
  const shut = () => { setOut(true); setTimeout(close, fxOn() ? 380 : 0); };
  useEffect(() => { if (k >= n) return; const t = setTimeout(() => setK(k + 1), fxOn() ? 1900 : 1200); return () => clearTimeout(t); }, [k]);
  useEffect(() => { const f = e => { if (e.key === "Escape") shut(); if (e.key === "ArrowRight") setK(x => Math.min(n, x + 1)); if (e.key === "ArrowLeft") setK(x => Math.max(0, x - 1)); };
    addEventListener("keydown", f); document.body.style.overflow = "hidden"; return () => { removeEventListener("keydown", f); document.body.style.overflow = ""; }; }, []);
  const cur = xi[k];
  return html`<${Portal}><div class=${"cine" + (out ? " out" : "")} role="dialog" aria-modal="true" aria-label="Starting 7 reveal">
    <div class="cbg"></div><div class="fl l"></div><div class="fl r"></div>
    ${cur ? html`<div class="cp" key=${k} style=${{ "--c": POS[ROLE(cur.s.r)].c }}>
        <div class="cpor">${cur.p.photo ? html`<img src=${cur.p.photo} alt=""/>` : html`<${Disc} p=${cur.p}/>`}</div>
        <div class="ctx"><span class="cnum">${k + 1}<small>/${n}</small></span><span class="cpos">${cur.s.r} · ${POS[ROLE(cur.s.r)].one.toUpperCase()}</span>
          <h2 class="cname split">${splitTitle(cur.p.name.toUpperCase())}</h2>
          <div class="cbd"><${Badges} p=${cur.p}/>${(L.cap === cur.p.name || L.vc === cur.p.name) && html`<span class="arm">${L.cap === cur.p.name ? "CAPTAIN" : "VICE-CAPTAIN"}</span>`}</div></div></div>`
      : html`<div class="csum" key="sum"><span class="kick">${TEAM.name.toUpperCase()} · ${L.f}</span><h2 class="split">${splitTitle("STARTING 7")}</h2>
        <div class="cgrid">${xi.map(({ s, p }, i) => html`<div key=${p.name} style=${{ "--i": i, "--c": POS[ROLE(s.r)].c }}><${Disc} p=${p}/><b>${p.name}</b><small>${s.r}</small></div>`)}</div></div>`}
    <div class="cbar">${xi.map((o, i) => html`<i key=${i} class=${i < k ? "d" : i === k ? "a" : ""}></i>`)}</div>
    <div class="cctl"><button class="btn sm o" onClick=${() => setK(Math.max(0, k - 1))} disabled=${k === 0}>‹ Prev</button>
      ${k < n ? html`<button class="btn sm o" onClick=${() => setK(n)}>Skip to lineup</button>` : html`<button class="btn sm o" onClick=${() => setK(0)}>Replay</button>`}
      <button class="btn sm" onClick=${shut}>Close</button></div></div><//>`;
}
/* ================= matches ================= */
const Side = ({ us, x, right }) => html`<div class=${"tm" + (right ? " r" : "")}>${right && (us ? TEAM.name : clubName(x))}${us ? html`<${Badge} k="chelsea" tip=""/>` : html`<${Badge} x=${x} tip=""/>`}${!right && (us ? TEAM.name : clubName(x))}</div>`;
const statusPill = f => { const t = toDate(f.kickoff || f.date), now = Date.now(), st = f.status || "confirmed";
  if (st === "postponed") return html`<span class="pill bad">POSTPONED</span>`;
  if (t && now >= t && now < t.getTime() + 2 * 3600e3) return html`<span class="pill bad">LIVE</span>`;
  if (t && now >= t.getTime() + 2 * 3600e3) return html`<span class="pill">AWAITING RESULT</span>`;
  return st === "tbc" ? html`<span class="pill warn">TO BE CONFIRMED</span>` : html`<span class="pill ok">CONFIRMED</span>`; };
function Fixtures({ route, setJob }) {
  const list = sorted(FIXTURES.map(f => ({ ...f, t: toDate(f.kickoff || f.date) })), (a, b) => (a.t || 0) - (b.t || 0));
  return html`<main class="page"><${Hero} sm kick=${TEAM.season || "SCHEDULE"} title="FIXTURES"><p>Upcoming matches, kick-off times in your local time, and a live countdown to the next confirmed game.</p><${FFCredit}/><//>
    <${Band} first><${MatchNav} route=${route}/>${list.length > 0 && html`<${Countdown} setJob=${setJob}/><div style=${{ height: "22px" }}></div>`}
      ${list.length ? html`<div class="fx">${list.map((f, i) => { const home = f.home !== false;
        return html`<div key=${i} class="fxr rv"><div class="d1"><b style=${{ font: "700 18px var(--hd)" }}>${fmtDate(f.kickoff || f.date)}</b><br/><small>${fmtTime(f.kickoff) || "Kick-off TBA"}</small></div>
          <${Side} us=${home} x=${f.opponent} right/><div class="vs">VS</div><${Side} us=${!home} x=${f.opponent}/>
          <div class="d2"><small>${f.comp || ""}</small><br/><span class=${"pill " + (home ? "h" : "a")}>${home ? "HOME" : "AWAY"}</span>${statusPill(f)}</div></div>`; })}</div>`
        : html`<${Empty} icon="cal" title="No matches scheduled">The next fixtures will be announced in our Discord and listed here with kick-off times and a countdown.<//>`}<//></main>`;
}
function Results({ route }) {
  const list = sortedResults(), [openI, setOpen] = useState(null);
  const form = list.slice(0, 5).map(resultOf).reverse().join("");
  return html`<main class="page"><${Hero} sm kick="FULL TIME" title="RESULTS"><p>Final scores, goalscorers, assists and player of the match.</p><${FFCredit}/><//>
    <${Band} first><${MatchNav} route=${route}/>
      ${list.length ? html`<${Record}/><p class="muted" style=${{ margin: "0 0 18px" }}>Recent form (oldest → newest): <${Form} s=${form}/></p>
        <div class="fx">${list.map((r, i) => { const home = r.home !== false, res = resultOf(r), o = openI === i, tog = () => setOpen(o ? null : i);
          return html`<div key=${i} class=${"fxr rv r" + res + (o ? " open" : "")} style=${{ cursor: "pointer" }} onClick=${tog} role="button" tabindex="0" aria-expanded=${o} onKeyDown=${e => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), tog())}>
            ${res === "W" && html`<span class="cele" aria-hidden="true">${Array.from({ length: 10 }, (_, j) => html`<i key=${j} style=${{ "--a": j * 36 + "deg", "--dl": (j % 3) * 60 + "ms" }}></i>`)}</span>`}
            <div class="d1"><span class=${"res " + res}>${res}</span> <b style=${{ font: "700 17px var(--hd)", marginLeft: "6px" }}>${fmtDate(r.date)}</b></div>
            <${Side} us=${home} x=${r.opponent} right/>
            <div class="score"><span>${home ? r.for : r.against}</span><i>–</i><span>${home ? r.against : r.for}</span></div>
            <${Side} us=${!home} x=${r.opponent}/>
            <div class="d2"><small>${r.comp || ""}</small><br/><span class=${"pill " + (home ? "h" : "a")}>${home ? "HOME" : "AWAY"}</span><span class="pill">${o ? "HIDE ▲" : "DETAILS ▼"}</span></div>
            <div class="detw" aria-hidden=${!o}><div><div class="det">
              <div><b>Goals:</b> ${r.goals && r.goals.length ? html`<ul>${r.goals.map((g, j) => html`<li key=${j}>⚽ ${g.scorer}${g.min != null ? " " + g.min + "'" : ""}${g.assist ? html` <span class="muted">· assist ${g.assist}</span>` : ""}</li>`)}</ul>` : html`<span class="muted">Not recorded</span>`}</div>
              <div><b>Player of the match:</b> ${r.potm || html`<span class="muted">Not recorded</span>`}</div>
              ${r.notes && html`<div><b>Notes:</b> ${r.notes}</div>`}</div></div></div></div>`; })}</div>`
        : html`<${Empty} icon="ball" title="No results yet">Scores, goalscorers and player-of-the-match awards appear here after each match.<//>`}<//></main>`;
}
function Record() {
  const w = RESULTS.filter(r => resultOf(r) === "W").length, d = RESULTS.filter(r => resultOf(r) === "D").length, l = RESULTS.length - w - d;
  const gf = RESULTS.reduce((a, r) => a + (+r.for || 0), 0), ga = RESULTS.reduce((a, r) => a + (+r.against || 0), 0);
  return html`<div class="stats" style=${{ marginBottom: "18px" }}><div class="stat"><${Count} to=${RESULTS.length} max=${RESULTS.length}/><span>Played</span></div>
    <div class="stat" style=${{ "--c": "#22c98a" }}><${Count} to=${w} c="#22c98a" max=${RESULTS.length}/><span>Won</span></div><div class="stat" style=${{ "--c": "#b9b6ad" }}><${Count} to=${d} c="#b9b6ad" max=${RESULTS.length}/><span>Drawn</span></div>
    <div class="stat" style=${{ "--c": "#ff4d61" }}><${Count} to=${l} c="#ff4d61" max=${RESULTS.length}/><span>Lost</span></div><div class="stat"><b>${gf}:${ga}</b><span>Goals for : against</span></div></div>`;
}
function Table({ route }) {
  const rows = sorted(STANDINGS.map(r => ({ ...r, pts: r.pts != null ? r.pts : (+r.w || 0) * 3 + (+r.d || 0), gd: (+r.gf || 0) - (+r.ga || 0) })), (a, b) => b.pts - a.pts || b.gd - a.gd || (b.gf || 0) - (a.gf || 0) || (a.pos || 0) - (b.pos || 0));
  const prev = useMemo(() => store.get("cfc:table", {}), []); // positions last time this visitor looked
  useEffect(() => { const o = {}; rows.forEach((r, i) => o[r.team] = i + 1); if (rows.length) store.set("cfc:table", o); }, []);
  return html`<main class="page"><${Hero} sm kick=${TEAM.season || "LEAGUE"} title="LEAGUE TABLE"><p>Standings with points, goal difference and recent form. Arrows show movement since your last visit.</p><//>
    <${Band} first><${MatchNav} route=${route}/>
      ${rows.length ? html`<div class="scroll"><table class="tbl"><thead><tr><th>#</th><th class="l">Club</th><th>P</th><th>W</th><th>D</th><th>L</th><th>GF</th><th>GA</th><th>GD</th><th>Pts</th><th>Form</th></tr></thead>
        <tbody>${rows.map((r, i) => { const was = prev[r.team], mv = was ? was - (i + 1) : 0;
          return html`<tr key=${r.team} class=${(r.team === TEAM.name ? "us " : "") + (mv ? "moved " + (mv > 0 ? "up" : "dn") : "")} style=${{ "--i": i }}><td>${i + 1}${mv ? html`<span class="mv">${mv > 0 ? "▲" : "▼"}${Math.abs(mv)}</span>` : ""}</td>
          <td class="l"><span class="team"><${Badge} x=${r.team === TEAM.name ? TEAM.logo : (r.badge || r.team)} tip=""/><b>${r.team}</b></span></td>
          <td>${r.p ?? "—"}</td><td>${r.w ?? "—"}</td><td>${r.d ?? "—"}</td><td>${r.l ?? "—"}</td><td>${r.gf ?? "—"}</td><td>${r.ga ?? "—"}</td><td>${r.gf == null ? "—" : r.gd > 0 ? "+" + r.gd : r.gd}</td><td class="pts">${r.pts}</td><td>${r.form ? html`<${Form} s=${r.form}/>` : "—"}</td></tr>`; })}</tbody></table></div>`
        : html`<${Empty} icon="table" title="Table not published yet">League standings appear here once the season table is released.<//>`}<//></main>`;
}

/* ================= stats ================= */
function Stats({ open }) {
  const [q, setQ] = useState(""), [pos, setPos] = useState("ALL"), [sort, setSort] = useState(["goals", -1]);
  const val = (p, k) => STATS[p.name][k];
  const rows = sorted(PLAYERS.filter(p => (pos === "ALL" || p.pos === pos) && p.name.toLowerCase().includes(q.trim().toLowerCase())),
    (a, b) => { const [k, d] = sort; if (k === "name") return d * a.name.localeCompare(b.name); const x = val(a, k), y = val(b, k); return (y == null) - (x == null) || d * ((x || 0) - (y || 0)) || a.name.localeCompare(b.name); });
  const top = (k, f) => sorted(PLAYERS.filter(p => (!f || p.pos === f) && val(p, k) > 0), (a, b) => val(b, k) - val(a, k)).slice(0, 5);
  const Board = ({ t, k, f }) => { const l = top(k, f); return html`<div class="panel"><h3>${t}</h3>${l.length ? html`<ol>${l.map(p => html`<li key=${p.name}><span>${p.name}</span><b>${val(p, k)}</b></li>`)}</ol>` : html`<p class="muted" style=${{ margin: 0 }}>None recorded yet</p>`}</div>`; };
  const Th = ({ k, t }) => html`<th class=${k === "name" ? "l" : ""}><button aria-pressed=${sort[0] === k} onClick=${() => setSort([k, sort[0] === k ? -sort[1] : (k === "name" ? 1 : -1)])}>${t}${sort[0] === k ? (sort[1] < 0 ? " ▼" : " ▲") : ""}</button></th>`;
  return html`<main class="page"><${Hero} sm kick="NUMBERS" title="PLAYER STATS"><p>Appearances, goals, assists, clean sheets, saves and player-of-the-match awards — worked out from recorded matches and player data.</p><//>
    <${Band} first>
      ${!statsKnown ? html`<${Empty} icon="chart" title="No statistics recorded yet">Leaderboards fill in automatically once match results or player stats are added.<//>` : html`
        <${H2} t="Leaderboards"/><div class="lbd stg"><${Board} t="Top goalscorers" k="goals"/><${Board} t="Top assists" k="assists"/><${Board} t="Player of the match" k="potm"/><${Board} t="Appearances" k="apps"/></div>
        <${H2} t="By position"><span/><//><div class="lbd stg"><${Board} t="Goalkeepers · saves" k="saves" f="GK"/><${Board} t="Goalkeepers · clean sheets" k="cleanSheets" f="GK"/><${Board} t="Defenders · clean sheets" k="cleanSheets" f="DEF"/><${Board} t="Midfielders · assists" k="assists" f="MID"/><${Board} t="Attackers · goals" k="goals" f="ATT"/></div>`}
      <div style=${{ height: "36px" }}></div><${H2} t="All players"><p>Click a column to sort</p><//>
      <div class="ctl" style=${{ position: "static", background: "none", border: 0, padding: "0 0 14px" }}><div style=${{ display: "flex", flexWrap: "wrap", gap: "12px", alignItems: "center" }}>
        <div class="tabs">${[["ALL", "All"], ...ORDER.map(k => [k, k])].map(([k, t]) => html`<button key=${k} class="tab" style=${{ "--c": k === "ALL" ? "var(--gold)" : POS[k].c }} aria-pressed=${pos === k} onClick=${() => setPos(k)}><i></i>${t}</button>`)}</div>
        <label class="search"><span aria-hidden="true" style=${{ color: "var(--gold)" }}>⌕</span><input id="sq" type="search" placeholder="Search player…" value=${q} onInput=${e => setQ(e.target.value)} aria-label="Search player stats"/></label></div></div>
      <div class="scroll"><table class="tbl"><thead><tr><th>Pos</th><${Th} k="name" t="Player"/>${KEYS.map(([k, t]) => html`<${Th} key=${k} k=${k} t=${t}/>`)}</tr></thead>
        <tbody>${rows.map(p => html`<tr key=${p.name} style=${{ cursor: "pointer" }} onClick=${() => open(p)}><td style=${{ color: POS[p.pos].c, fontWeight: 700 }}>${p.pos}</td><td class="l"><b>${p.name}</b></td>
          ${KEYS.map(([k]) => html`<td key=${k}>${val(p, k) != null ? val(p, k) : "—"}</td>`)}</tr>`)}</tbody></table></div>
      ${!rows.length && html`<p class="muted">No players match “${q}”.</p>`}<//></main>`;
}

/* ================= transfers ================= */
function Transfers({ setJob }) {
  const [f, setF] = useState("all"), [rev, setRev] = useState(null);
  const all = sorted(TRANSFERS, (a, b) => (toDate(b.date) || 0) - (toDate(a.date) || 0)), list = all.filter(t => f === "all" || t.type === f);
  const ins = TRANSFERS.filter(t => t.type === "in").length;
  const card = t => ({ title: t.type !== "out" ? "Welcome to " + TEAM.name : "Departure announcement", file: t.player + (t.type !== "out" ? "-welcome" : "-farewell") + ".png", make: () => transferCard(t) });
  return html`<main class="page"><${Hero} sm kick="TRANSFER CENTRE" title="TRANSFERS"><p>Every signing and departure, with club badges, dates, cinematic reveals and official announcement graphics.</p><${FFCredit}/><//>
    <${Band} first>
      ${TRANSFERS.length > 0 && html`<div class="stats" style=${{ gridTemplateColumns: "repeat(3,minmax(0,1fr))", marginBottom: "22px" }}><div class="stat"><${Count} to=${TRANSFERS.length} max=${TRANSFERS.length}/><span>Total moves</span></div><div class="stat" style=${{ "--c": "#22c98a" }}><${Count} to=${ins} c="#22c98a" max=${TRANSFERS.length}/><span>Signings</span></div><div class="stat" style=${{ "--c": "#ff4d61" }}><${Count} to=${TRANSFERS.length - ins} c="#ff4d61" max=${TRANSFERS.length}/><span>Departures</span></div></div>`}
      <div class="subnav">${[["all", "Transfer history"], ["in", "New signings"], ["out", "Departures"]].map(([k, t]) => html`<button key=${k} class="tab" aria-pressed=${f === k} onClick=${() => setF(k)}>${t}</button>`)}</div>
      ${list.length ? html`<div class="fx">${list.map((t, i) => { const inn = t.type !== "out", p = byName[t.player];
        return html`<div key=${t.player + t.date + f} class="tc rv" style=${{ "--c": inn ? "#22c98a" : "#ff4d61" }}><span class="d">${fmtDate(t.date)}</span><span class="ty">${inn ? "IN" : "OUT"}</span>
          <span class="who">${p ? html`<${Av} p=${p}/>` : null}<b>${t.player}</b></span>
          <span class="path">${t.from ? html`<span class="club ca"><${Badge} x=${t.from}/>${clubName(t.from)}</span>` : "—"}<span style=${{ color: "var(--gold)" }}>→</span>
            <span class="club cb"><${Badge} x=${t.to || (inn ? "chelsea" : "")}/>${clubName(t.to || (inn ? "chelsea" : "")) || "—"}</span>${t.note ? html`<small>${t.note}</small>` : ""}</span>
          <span class="act">${inn && html`<button class="btn sm g mag" onClick=${() => setRev(t)}>▶ Reveal</button> `}<button class="btn sm o" onClick=${() => setJob(card(t))}>${inn ? "Welcome card" : "Farewell card"}</button></span></div>`; })}</div>`
        : html`<${Empty} icon="swap" title=${TRANSFERS.length ? "Nothing in this filter" : "No transfers announced"}>Official signings and departures will appear here with cinematic “Welcome to ${TEAM.name}” reveals and announcement graphics.<//>`}<//>
    ${rev && html`<${SigningReveal} t=${rev} close=${() => setRev(null)} download=${() => { setRev(null); setJob(card(rev)); }}/>`}</main>`;
}
/* cinematic signing reveal (replayable) */
function SigningReveal({ t, close, download }) {
  useEffect(() => sfx("signing"), []);
  const [n, setN] = useState(0), [out, setOut] = useState(false), p = byName[t.player] || {}, ph = t.photo || p.photo;
  const shut = () => { setOut(true); setTimeout(close, fxOn() ? 380 : 0); };
  useEffect(() => { const f = e => e.key === "Escape" && shut(); addEventListener("keydown", f); document.body.style.overflow = "hidden"; return () => { removeEventListener("keydown", f); document.body.style.overflow = ""; }; }, []);
  return html`<${Portal}><div class=${"cine sr" + (out ? " out" : "")} role="dialog" aria-modal="true" aria-label=${"Welcome to " + TEAM.name + ", " + t.player}>
    <div class="cbg"></div><div class="fl l"></div><div class="fl r"></div>
    <div class="srw" key=${n}>
      <div class="flash"></div>
      ${ph && html`<img class="srp" src=${ph} alt=""/>`}
      <div class="srt"><span class="k">OFFICIAL · NEW SIGNING</span><div class="w1">WELCOME TO</div><div class="w2">${TEAM.name.toUpperCase()}</div>
        <div class="srb">${t.from && html`<span class="sa"><${Badge} x=${t.from} size="72px" tip=""/></span><span class="sarr">→</span>`}<span class="sb"><${Badge} k="chelsea" size="72px" tip=""/></span></div>
        <div class="w3">${t.player}</div><div class="w4">${fmtDate(t.date)}</div></div></div>
    <div class="cctl"><button class="btn sm o" onClick=${() => setN(n + 1)}>↻ Replay</button><button class="btn sm o" onClick=${download}>Download graphic</button><button class="btn sm" onClick=${shut}>Close</button></div></div><//>`;
}

/* ================= news ================= */
const CAT = { Signing: "#22c98a", Match: "#5b8fff", Result: "#d6b25e", Announcement: "#f2d68b", Achievement: "#ff9f2e", Recruitment: "#c58bff" };
const CATI = { Signing: "swap", Match: "cal", Result: "ball", Announcement: "news", Achievement: "cup", Recruitment: "user" };
function NewsList({ n, cat }) {
  const list = sorted(NEWS.filter(a => !cat || cat === "All" || a.category === cat), (a, b) => (toDate(b.date) || 0) - (toDate(a.date) || 0)).slice(0, n || 999);
  if (!list.length) return html`<div class="nempty rv">
    <div class="ghosts" aria-hidden="true">${["Signings", "Match previews", "Results"].map((t, i) => html`<div key=${t} class="gh" style=${{ "--i": i }}><span class="gi"></span><span class="gc">${t}</span><span class="gl"></span><span class="gl s"></span></div>`)}</div>
    <div class="msg"><${Ico} d=${I.news}/><b>${NEWS.length ? "No stories in this category" : "No announcements yet"}</b>
      <p>Signings, match previews, results, achievements and recruitment news will be published here by the club.</p>
      <a class="btn sm o mag" href=${TEAM.discord} target="_blank" rel="noopener">Follow updates on Discord</a></div></div>`;
  return html`<div class=${"news stg" + (list.length > 1 ? " feat" : "")}>${list.map((a, i) => { const c = CAT[a.category] || "var(--gold)";
    return html`<article key=${i} class="nc glow" style=${{ "--c": c }}>
      <div class="ni">${a.image ? html`<${Img} cls="fade" src=${a.image} alt=""/>` : html`<div class="nfb"><${Ico} d=${I[CATI[a.category] || "news"]}/><img src=${TEAM.logo} alt=""/></div>`}
        <span class="ncat">${a.category || "News"}</span></div>
      <div class="nb"><time datetime=${a.date || ""}>${fmtDate(a.date)}</time><h3>${a.title}</h3>${a.body && html`<p>${a.body}</p>`}</div></article>`; })}</div>`;
}
function News() {
  const [cat, setCat] = useState("All");
  return html`<main class="page"><${Hero} sm kick="CLUB NEWS" title="NEWS"><p>Signings, matches, results, achievements, recruitment and club announcements.</p><//>
    <${Band} first><div class="subnav">${["All", ...Object.keys(CAT)].map(k => html`<button key=${k} class="tab" style=${{ "--c": CAT[k] }} aria-pressed=${cat === k} onClick=${() => setCat(k)}>${k}</button>`)}</div><${NewsList} cat=${cat}/><//></main>`;
}

/* ================= management ================= */
const ROLES = ["Owner", "Co-Owner", "Manager", "Assistant Manager", "Captain", "Vice-Captain", "Coach"];
function Management({ open }) {
  const people = [...STAFF];
  if (TEAM.captain && !people.some(s => s.role === "Captain")) people.push({ name: TEAM.captain, role: "Captain" });
  if (TEAM.viceCaptain && !people.some(s => s.role === "Vice-Captain")) people.push({ name: TEAM.viceCaptain, role: "Vice-Captain" });
  const list = sorted(people, (a, b) => ((ROLES.indexOf(a.role) + 1) || 99) - ((ROLES.indexOf(b.role) + 1) || 99));
  return html`<main class="page"><${Hero} sm kick="THE CLUB" title="MANAGEMENT"><p>Ownership, coaching staff and the players who wear the armband.</p><//>
    <${Band} first>${list.length ? html`<div class="staff stg">${list.map((s, i) => { const p = byName[s.name], ph = s.photo || (p && p.photo);
      return html`<button key=${i} class="panel st" onClick=${() => p && open(p)} style=${{ cursor: p ? "pointer" : "default" }}>
        ${ph ? html`<img class="ph" src=${ph} alt=""/>` : html`<span class="ph">${initials(s.name)}</span>`}<span class="rl">${s.role.toUpperCase()}</span><b>${s.name}</b></button>`; })}</div>`
      : html`<${Empty} icon="user" title="Management to be announced">Owner, co-owner, manager, assistant manager, captain, vice-captain and coaching staff profiles will appear here.<//>`}<//></main>`;
}

/* ================= about ================= */
function About() {
  return html`<main class="page"><${Hero} sm kick="THE CLUB" title="ABOUT US"><p>Who we are, where we're going and how to be part of it.</p><//>
    <${Band} first><div class="grid2">
      <div class="panel pad" style=${{ display: "flex", gap: "22px", alignItems: "center", gridColumn: "1/-1" }}><img src=${TEAM.logo} width="104" height="104" alt="" style=${{ borderRadius: "16px", flex: "none" }}/>
        <div><h3 style=${{ fontSize: "36px" }}>${TEAM.name}</h3><p style=${{ margin: "4px 0 0", color: "#d9d6cc", fontSize: "18px" }}>${ABOUT.intro}</p>
          <p class="muted" style=${{ margin: "8px 0 0" }}>${PLAYERS.length} registered players · ${TEAM.season || ""}</p></div></div>
      <div class="panel pad"><h3>Club history</h3>${ABOUT.history ? html`<p style=${{ margin: 0, whiteSpace: "pre-line" }}>${ABOUT.history}</p>` : html`<p class="muted" style=${{ margin: 0 }}>Our story is still being written — the club history will be published here.</p>`}</div>
      <div class="panel pad"><h3>Ambitions & objectives</h3>${ABOUT.ambitions.length ? html`<ul class="req">${ABOUT.ambitions.map((a, i) => html`<li key=${i}>${a}</li>`)}</ul>` : html`<p class="muted" style=${{ margin: 0 }}>Season objectives will be announced by club management.</p>`}</div>
    </div><//>
    <${Band}><${H2} t="Honours & trophies"/>${TROPHIES.length ? html`<div class="trophies stg">${TROPHIES.map((t, i) => html`<div key=${i} class="panel trophy"><${Cup}/><b>${t.title}</b><span class="muted">${t.season || ""}${t.note ? " · " + t.note : ""}</span></div>`)}</div>`
      : html`<${Empty} icon="cup" title="The trophy cabinet awaits">Titles and achievements will be displayed here as they're won.<//>`}<//>
    <${Band}><div class="panel pad" style=${{ display: "grid", gridTemplateColumns: "minmax(0,1fr) auto", gap: "20px", alignItems: "center", borderColor: "rgba(91,143,255,.4)", background: "linear-gradient(120deg,rgba(29,95,209,.18),var(--c1) 60%)" }}>
      <div><h3 style=${{ fontSize: "34px" }}>Join the ${TEAM.name} community</h3><p class="muted" style=${{ margin: "4px 0 0" }}>Matchday announcements, lineups, results, tryouts and the squad — all in our Discord server.</p><p style=${{ margin: "8px 0 0", fontSize: "14px", color: "#b9ceff" }}>${TEAM.discord}</p></div>
      <a class="btn b mag" href=${TEAM.discord} target="_blank" rel="noopener">Join our Discord</a></div><//></main>`;
}

/* ================= recruitment ================= */
/* On-site applications (cfc_applications, migration 005): the database enforces one open application per account,
   applicants can only insert their own row with status "new" and never see management's evaluation. */
const APP_STEPS = [["new", "Received"], ["shortlisted", "Shortlisted"], ["trial", "Trial"], ["approved", "Decision"]];
function ApplyBox() {
  const A = window.CFC_AUTH, [, re] = useState(0), [mine, setMine] = useState(null), [f, setF] = useState({ user: "", pos: [], exp: "", av: "" }), [busy, setBusy] = useState(false), [err, setErr] = useState("");
  useEffect(() => { const h = () => re(x => x + 1); addEventListener("cfc:auth", h); return () => removeEventListener("cfc:auth", h); }, []);
  const signed = A && A.configured() && A.session();
  const load = () => A.req("GET", "cfc_my_applications?select=*&order=created_at.desc").then(r => setMine(r || [])).catch(() => setMine([]));
  useEffect(() => { if (signed) load(); else setMine(null); }, [!!signed]);
  const discord = html`<a class="btn o" href=${TEAM.discord} target="_blank" rel="noopener">Apply on Discord</a>`;
  if (!A || !A.configured()) return html`<p class="muted" style=${{ margin: "0 0 16px" }}>All applications and tryouts run through our Discord server.</p><a class="btn mag" href=${TEAM.discord} target="_blank" rel="noopener">Apply on Discord</a>`;
  if (!signed) return html`<p class="muted" style=${{ margin: "0 0 16px" }}>Apply here with your Chelsea account and follow your application's progress — or apply on Discord.</p><div class="btns" style=${{ justifyContent: "center" }}><a class="btn mag" href="#login">Sign in to apply</a>${discord}</div>`;
  if (mine === null) return html`<div class="skelbox" aria-label="Loading your applications"></div>`;
  const open = mine.find(a => ["new", "shortlisted", "trial"].includes(a.status)), lastA = mine[0];
  const track = a => { const done = a.status === "rejected" ? 0 : APP_STEPS.findIndex(([k]) => k === a.status);
    return html`<div class="apptrack" aria-label=${"Application status: " + a.status}>${APP_STEPS.map(([k, t], i) => html`<div key=${k} class=${"as" + (i <= done ? " on" : "") + (i === done ? " cur" : "")}><i></i><span>${k === "approved" && a.status === "approved" ? "Approved 🎉" : t}</span></div>`)}</div>
      <p class="muted small">Applied ${fmtDate(a.created_at)} as <b>${a.roblox_username}</b> · ${a.positions.map(k => POS[k] ? POS[k].one : k).join(", ")}${a.status === "rejected" ? " · Not successful this time — you can apply again." : ""}</p>`; };
  if (open) return html`<h4 style=${{ margin: "0 0 10px" }}>Your application</h4>${track(open)}<p class="muted small">Management will contact you on Discord about trials.</p>`;
  if (RECRUITMENT.status !== "open") return html`${lastA ? track(lastA) : ""}<p class="muted" style=${{ margin: "0 0 16px" }}>Applications aren't open right now — you'll be able to apply here when the next window opens.</p>${discord}`;
  const ok = /^[A-Za-z0-9_]{3,20}$/.test(f.user) && f.pos.length >= 1 && f.exp.length <= 1000 && f.av.length <= 300;
  const submit = async e => { e.preventDefault(); if (!ok || busy) return; setBusy(true); setErr("");
    try { await A.req("POST", "cfc_applications", { roblox_username: f.user, positions: f.pos, experience: f.exp.trim() || null, availability: f.av.trim() || null }, "return=minimal"); toast("Application sent — good luck!"); await load(); }
    catch (x) { setErr(/duplicate|unique|23505/i.test(x.message) ? "You already have an open application." : x.message || "Couldn't send your application."); } finally { setBusy(false); } };
  return html`${lastA ? track(lastA) : ""}<form class="appform" onSubmit=${submit}>
    <label class="af"><span>Roblox username</span><input value=${f.user} maxlength="20" autocomplete="off" onInput=${e => setF({ ...f, user: e.target.value.trim() })} aria-invalid=${!!f.user && !/^[A-Za-z0-9_]{3,20}$/.test(f.user)}/>${f.user && !/^[A-Za-z0-9_]{3,20}$/.test(f.user) ? html`<small class="autherr">3–20 letters, numbers or underscores.</small>` : ""}</label>
    <fieldset class="af"><legend>Positions you play</legend><div class="chips">${["GK", "DEF", "MID", "ATT"].map(k => html`<label key=${k} class="chk"><input type="checkbox" checked=${f.pos.includes(k)} onChange=${e => setF({ ...f, pos: e.target.checked ? [...f.pos, k] : f.pos.filter(x => x !== k) })}/>${POS[k] ? POS[k].one : k}${RECRUITMENT.positions.includes(k) ? " ★" : ""}</label>`)}</div><small class="muted">★ = we're recruiting this position</small></fieldset>
    <label class="af"><span>Experience <small class="muted">(leagues, teams — optional)</small></span><textarea rows="3" maxlength="1000" value=${f.exp} onInput=${e => setF({ ...f, exp: e.target.value })}></textarea></label>
    <label class="af"><span>When can you play? <small class="muted">(optional)</small></span><input maxlength="300" value=${f.av} placeholder="e.g. weekday evenings UK" onInput=${e => setF({ ...f, av: e.target.value })}/></label>
    ${err && html`<p class="autherr" role="alert">${err}</p>`}
    <div class="btns" style=${{ justifyContent: "center" }}><button class="btn mag" disabled=${!ok || busy}>${busy ? "Sending…" : "Send application"}</button>${discord}</div></form>`;
}
function Recruitment() {
  const st = RECRUITMENT.status;
  return html`<main class="page"><${Hero} sm kick="RECRUITMENT" title="JOIN THE CLUB"><p>Think you've got what it takes to wear the shirt? Here's where we're looking and how tryouts work.</p><//>
    <${Band} first><div class="grid2">
      <div class="panel pad"><h3>Application status</h3><span class=${"status " + (st || "")}><i></i>${st === "open" ? "APPLICATIONS OPEN" : st === "closed" ? "APPLICATIONS CLOSED" : "NOT ANNOUNCED"}</span>
        <p class="muted" style=${{ margin: "14px 0 0" }}>${st === "open" ? "We're accepting applications now." : st === "closed" ? "Applications are closed for now — follow the Discord for the next window." : "Recruitment windows are announced in the Discord."}</p></div>
      <div class="panel pad"><h3>Open positions</h3>${RECRUITMENT.positions.length ? html`<div class="tabs">${RECRUITMENT.positions.map(k => html`<span key=${k} class="tab" style=${{ "--c": POS[k] ? POS[k].c : null }} aria-pressed="true"><i></i>${POS[k] ? POS[k].one : k}</span>`)}</div>` : html`<p class="muted" style=${{ margin: 0 }}>No positions announced yet.</p>`}</div>
      <div class="panel pad"><h3>Tryout information</h3><p style=${{ margin: 0 }} class=${RECRUITMENT.info ? "" : "muted"}>${RECRUITMENT.info || "Tryout dates, times and format are posted in the Discord when a window opens."}</p></div>
      <div class="panel pad"><h3>Player requirements</h3>${RECRUITMENT.requirements.length ? html`<ul class="req">${RECRUITMENT.requirements.map((r, i) => html`<li key=${i}>${r}</li>`)}</ul>` : html`<p class="muted" style=${{ margin: 0 }}>Requirements will be listed with the next recruitment window.</p>`}</div>
    </div>
    <div class="panel pad" style=${{ marginTop: "16px", textAlign: "center", borderColor: "rgba(214,178,94,.45)" }}><h3 style=${{ fontSize: "34px" }}>Ready to apply?</h3><${ApplyBox}/></div><//></main>`;
}

/* ================= individual player pages (#player-<name>) ================= */
const slug = n => "player-" + String(n).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const bySlug = () => Object.fromEntries([...PLAYERS, ...FORMER].map(p => [slug(p.name), p]));
const isLeague = k => CLUBS[k] && CLUBS[k].type === "league";
const aff = p => ({ leagues: p.clubs.filter(isLeague), clubs: p.clubs.filter(k => !isLeague(k)), exLeagues: p.former.filter(isLeague), exClubs: p.former.filter(k => !isLeague(k)) });
const favs = { get: () => { try { return JSON.parse(localStorage.getItem("cfc:favs")) || []; } catch (e) { return []; } },
  set: (a, local) => { try { localStorage.setItem("cfc:favs", JSON.stringify(a)); } catch (e) {} // signed in: also saved to the account ("saved content")
    const A = window.CFC_AUTH, m = A && A.me(); if (!local && m) { clearTimeout(favs.t); favs.t = setTimeout(() => A.req("PATCH", `cfc_profiles?user_id=eq.${m.user_id}`, { prefs: { ...m.prefs, favs: a.slice(0, 50) } }, "return=minimal").then(() => { m.prefs = { ...m.prefs, favs: a }; }).catch(() => {}), 800); } } };
if (window.CFC_AUTH) window.CFC_AUTH.sub((ss, m) => { if (m && Array.isArray(m.prefs && m.prefs.favs)) { const cur = favs.get(), all = [...new Set([...cur, ...m.prefs.favs])]; if (all.length !== cur.length) favs.set(all, true); } });
const recent = { get: () => { try { return JSON.parse(localStorage.getItem("cfc:recent")) || []; } catch (e) { return []; } }, add: n => { try { localStorage.setItem("cfc:recent", JSON.stringify([n, ...recent.get().filter(x => x !== n)].slice(0, 6))); } catch (e) {} } };
/* per-match involvement worked out from RESULTS (only what was recorded) */
function matchLog(n) {
  return sortedResults().map(r => { const g = (r.goals || []).filter(x => x.scorer === n).length, a = (r.goals || []).filter(x => x.assist === n).length, played = (r.lineup || []).includes(n) || g || a || r.potm === n;
    return played ? { r, g, a, potm: r.potm === n } : null; }).filter(Boolean);
}
function Radar({ a }) {
  const keys = Object.keys(a).filter(k => typeof a[k] === "number").slice(0, 8), n = keys.length; if (n < 3) return null;
  const pt = (i, v) => { const an = -Math.PI / 2 + i * 2 * Math.PI / n, r = 80 * v / 100; return [100 + r * Math.cos(an), 100 + r * Math.sin(an)]; };
  const poly = keys.map((k, i) => pt(i, Math.max(0, Math.min(100, a[k]))).join(",")).join(" ");
  return html`<svg class="radar" viewBox="-24 -16 248 232" role="img" aria-label=${"Attributes: " + keys.map(k => k + " " + a[k]).join(", ")}>
    ${[25, 50, 75, 100].map(v => html`<polygon key=${v} points=${keys.map((k, i) => pt(i, v).join(",")).join(" ")} class="rg"/>`)}
    ${keys.map((k, i) => { const [x, y] = pt(i, 100), [lx, ly] = pt(i, 122); return html`<g key=${k}><line x1="100" y1="100" x2=${x} y2=${y} class="rg"/><text x=${lx} y=${ly} text-anchor="middle" dominant-baseline="middle">${k.slice(0, 3).toUpperCase()} ${a[k]}</text></g>`; })}
    <polygon points=${poly} class="rv2"/></svg>`;
}
async function passportCard(p) {
  await fonts(); const W = 1200, H = 760, cv = document.createElement("canvas"); cv.width = W; cv.height = H; const ctx = cv.getContext("2d");
  backdrop(ctx, W, H); ctx.strokeStyle = "rgba(214,178,94,.7)"; ctx.lineWidth = 3; ctx.strokeRect(24, 24, W - 48, H - 48);
  txt(ctx, "PLAYER PASSPORT", 60, 100, 34, "#5b8fff", "left", 800, 8); goldText(ctx, p.name.toUpperCase(), 60, 190, fit(ctx, p.name.toUpperCase(), 640, 96));
  const ph = await loadImg(p.photo); if (ph) { ctx.save(); ctx.beginPath(); ctx.rect(W - 400, 70, 330, 412); ctx.clip(); cover(ctx, ph, W - 400, 70, 330, 412, .55, .25); ctx.restore(); ctx.strokeStyle = "#d6b25e"; ctx.strokeRect(W - 400, 70, 330, 412); }
  const A = aff(p), row = (y, l, v) => { txt(ctx, l, 60, y, 22, "#9a9890", "left", 700, 3); txt(ctx, v || "—", 330, y, 28, "#f3f1ea", "left", 700); };
  row(260, "POSITION", POS[p.pos].one.toUpperCase() + (p.secondary && p.secondary.length ? " · " + p.secondary.join("/") : ""));
  row(310, "SHIRT", p.number != null ? "#" + p.number : "Not assigned"); row(360, "JOINED", p.joined ? fmtDate(p.joined) : "Not recorded");
  row(410, "ACTIVE LEAGUES", A.leagues.map(k => CLUBS[k].name).join(", ")); row(460, "CLUBS", A.clubs.map(k => CLUBS[k].name).join(", "));
  row(510, "FORMER", [...A.exLeagues, ...A.exClubs].map(k => CLUBS[k].name).join(", "));
  let x = 60; for (const k of [...p.clubs, ...p.former]) { const im = await loadImg(CLUBS[k].img); if (im) { ctx.globalAlpha = p.clubs.includes(k) ? 1 : .55; contain(ctx, im, x, 560, 64, 64); ctx.globalAlpha = 1; x += 84; } }
  await brandRow(ctx, W, H); return cv;
}
function PlayerPage({ route, open, setJob }) {
  const p = bySlug()[route]; const [fav, setFav] = useState(() => p && favs.get().includes(p.name));
  useEffect(() => { if (p) recent.add(p.name); }, [route]);
  if (!p) return html`<main class="page"><${Hero} sm kick="FIRST TEAM" title="PLAYER NOT FOUND"><p>That player isn't on the roster.</p><//><${Band} first><a class="btn" href="#roster">Back to the roster</a><//></main>`;
  const s = STATS[p.name], A = aff(p), log = matchLog(p.name), i = PLAYERS.indexOf(p), prev = PLAYERS[(i - 1 + PLAYERS.length) % PLAYERS.length], next = PLAYERS[(i + 1) % PLAYERS.length];
  const cap = captainOf(p.name), url = location.href.split("#")[0] + "#" + slug(p.name), nr = html`<span class="muted">Not recorded</span>`;
  const chips = (ks, ex) => ks.length ? ks.map(k => html`<span key=${k} class="chip"><${Badge} k=${k} ex=${ex}/>${ex ? "Ex-" : ""}${CLUBS[k].name}</span>`) : html`<span class="muted">None</span>`;
  const best = log.reduce((m, x) => x.g > (m ? m.g : 0) ? x : m, null);
  const ms = []; if (s.apps) ms.push(s.apps + " appearance" + (s.apps > 1 ? "s" : "")); if (s.goals) ms.push(s.goals + " goal" + (s.goals > 1 ? "s" : "")); if (s.potm) ms.push(s.potm + "× player of the match");
  const toggleFav = () => { const f = favs.get(), on = !f.includes(p.name); favs.set(on ? [...f, p.name] : f.filter(x => x !== p.name)); setFav(on); toast(on ? p.name + " added to favourites" : "Removed from favourites"); };
  return html`<main class="page pp2" style=${{ "--c": POS[p.pos].c }}>
    <section class="phero"><div class="wrap">
      <div class="phi">${p.photo ? html`<${Img} cls="fade" src=${p.photo} alt=${p.name}/>` : html`<${BigBadge} p=${p}/>`}</div>
      <div class="pht"><span class="kick">${POS[p.pos].one.toUpperCase()}${p.number != null ? " · #" + p.number : ""}</span>
        <h1 class="split" aria-label=${p.name}>${splitTitle(p.name.toUpperCase())}</h1>
        <div class="nm">${cap && html`<${Arm} n=${p.name}/>`}<${Badges} p=${p}/></div>
        <div class="tags2">${A.leagues.map(k => html`<span key=${k} class="tag bl">Active ${CLUBS[k].name} player</span>`)}${A.exLeagues.map(k => html`<span key=${k} class="tag ex">Former ${CLUBS[k].name} player</span>`)}</div>
        <div class="btns"><button class="btn mag" onClick=${() => setJob({ title: p.name + " — player card", file: p.name + "-card.png", make: () => playerCard(p) })}>Player card</button>
          <button class="btn o" onClick=${() => setJob({ title: p.name + " — player passport", file: p.name + "-passport.png", make: () => passportCard(p) })}>Player passport</button>
          <button class="btn o" onClick=${() => copyLink(url, "Profile link")}>Copy link</button>
          <button class="btn o" aria-pressed=${fav} onClick=${toggleFav}>${fav ? "★ Favourite" : "☆ Favourite"}</button></div></div></div></section>
    <${Band} first><div class="pgrid">
      <div class="panel pad"><h3>Overview</h3><dl class="kv">
        <dt>Primary position</dt><dd>${POS[p.pos].one}</dd><dt>Secondary</dt><dd>${p.secondary && p.secondary.length ? p.secondary.map(k => POS[k] ? POS[k].one : k).join(", ") : nr}</dd>
        <dt>Shirt number</dt><dd>${p.number != null ? "#" + p.number : html`<span class="muted">Not assigned</span>`}</dd><dt>Armband</dt><dd>${cap ? (cap === "C" ? "Captain" : "Vice-captain") : "—"}</dd>
        <dt>Joined Chelsea</dt><dd>${p.joined ? fmtDate(p.joined) : nr}</dd><dt>Playing style</dt><dd>${p.style || nr}</dd></dl></div>
      <div class="panel pad"><h3>Competitive experience</h3><dl class="kv">
        <dt>Active leagues</dt><dd>${chips(A.leagues)}</dd><dt>Clubs</dt><dd>${chips(A.clubs)}</dd>
        <dt>Former leagues</dt><dd>${chips(A.exLeagues, true)}</dd><dt>Previous clubs</dt><dd>${chips(A.exClubs, true)}</dd></dl>
        <p class="hint">League badges show competitions the player is involved in — they aren't transfers.</p></div>
      <div class="panel pad wide"><h3>Season stats</h3>${KEYS.some(([k]) => s[k] != null) ? html`<div class="mini">${KEYS.map(([k, l], j) => html`<div key=${k} style=${{ "--i": j }}><b><${Digits} v=${s[k] != null ? s[k] : "—"}/></b><span>${l}</span></div>`)}</div>` : nr}</div>
      <div class="panel pad"><h3>Recent form</h3>${log.length ? html`<ol class="rf">${log.slice(0, 5).map((x, j) => html`<li key=${j}><span class=${"res " + resultOf(x.r)}>${resultOf(x.r)}</span><span>vs ${clubName(x.r.opponent)}</span><small class="muted">${fmtDate(x.r.date)}</small><b>${x.g ? "⚽×" + x.g : ""} ${x.a ? "🅰×" + x.a : ""} ${x.potm ? "★" : ""}</b></li>`)}</ol>` : nr}</div>
      <div class="panel pad"><h3>Records & milestones</h3>${best || ms.length ? html`<ul class="req">${best && html`<li>Most goals in a match: <b>${best.g}</b> vs ${clubName(best.r.opponent)}</li>`}${ms.map(m => html`<li key=${m}>${m}</li>`)}</ul>` : nr}</div>
      <div class="panel pad"><h3>Scouting report</h3>${p.scouting || (p.strengths && p.strengths.length) || (p.weaknesses && p.weaknesses.length) ? html`
        ${p.scouting && html`<p style=${{ marginTop: 0 }}>${p.scouting}</p>`}${p.strengths && p.strengths.length > 0 && html`<p><b>Strengths:</b> ${p.strengths.join(", ")}</p>`}${p.weaknesses && p.weaknesses.length > 0 && html`<p><b>Areas to improve:</b> ${p.weaknesses.join(", ")}</p>`}` : nr}</div>
      <div class="panel pad"><h3>Attributes</h3>${p.attributes && Object.keys(p.attributes).length >= 3 ? html`<${Radar} a=${p.attributes}/><p class="hint">From club management evaluations.</p>` : html`<span class="muted">Not evaluated by management yet</span>`}</div>
      <div class="panel pad"><h3>Achievements</h3>${p.achievements && p.achievements.length ? html`<ul class="req">${p.achievements.map((a, j) => html`<li key=${j}>🏆 ${a}</li>`)}</ul>` : nr}</div>
      <div class="panel pad wide"><h3>Career timeline</h3>${p.timeline && p.timeline.length ? html`<ol class="ctline">${sorted(p.timeline, (a, b) => (toDate(a.date) || 0) - (toDate(b.date) || 0)).map((t, j) => html`<li key=${j}><time>${fmtDate(t.date)}</time><span>${t.text}</span></li>`)}</ol>` : nr}</div>
    </div>
    <div class="pnav"><a class="btn o" href=${"#" + slug(prev.name)}>← ${prev.name}</a><a class="btn o" href="#roster">All players</a><a class="btn o" href=${"#" + slug(next.name)}>${next.name} →</a></div><//></main>`;
}
function RecentStrip({ open }) {
  const r = recent.get().map(n => byName[n]).filter(Boolean);
  if (!r.length) return null;
  return html`<div class="recent"><span class="muted">Recently viewed</span>${r.map(p => html`<a key=${p.name} class="rchip" href=${"#" + slug(p.name)}><${Av} p=${p}/>${p.name}</a>`)}</div>`;
}

/* ================= tactical lab (#tactics) — plans saved on this device ================= */
const TW = 68, TH = 105;
const ZC = { press: ["Pressing zone", "rgba(255,77,97,.22)", "#ff4d61"], def: ["Defensive zone", "rgba(61,139,255,.2)", "#3d8bff"], att: ["Attacking zone", "rgba(214,178,94,.22)", "#d6b25e"] };
function newPlan(name, f) {
  const F = f || Object.keys(FORMATIONS)[0], sl = layout(F), t = {}, tokens = [];
  sl.forEach((s, i) => { const id = "u" + i; tokens.push({ id, team: "us", lab: String(i + 1), role: s.r }); t[id] = [s.x / 100 * TW, s.y / 100 * TH]; });
  tokens.push({ id: "ball", team: "ball", lab: "" }); t.ball = [TW / 2, TH / 2];
  return { id: "t" + Date.now().toString(36), name: name || "New plan", formation: F, tokens, steps: [t], items: [] };
}
function TacticsLab({ setJob }) {
  const load = () => { try { const s = JSON.parse(localStorage.getItem("cfc:tactics")); if (s && s.plans && s.plans.length && s.plans.every(p => FORMATIONS[p.formation])) return s; } catch (e) {} const p = newPlan("Plan 1"); return { plans: [p], cur: p.id }; };
  const [S, setS] = useState(load), [tool, setTool] = useState("move"), [zone, setZone] = useState("press"), [lbl, setLbl] = useState("Press high");
  const [step, setStep] = useState(0), [sel, setSel] = useState(null), [draft, setDraft] = useState(null), [playing, setPlaying] = useState(false);
  const hist = useRef({ u: [], r: [] }), svg = useRef(), drag = useRef(null);
  const P = S.plans.find(p => p.id === S.cur) || S.plans[0], st = Math.min(step, P.steps.length - 1), pos = P.steps[st];
  const commit = (fn, keepHist) => setS(s => { const n = JSON.parse(JSON.stringify(s)), p = n.plans.find(x => x.id === n.cur) || n.plans[0]; fn(p, n);
    if (!keepHist) { hist.current.u.push(JSON.stringify(s)); if (hist.current.u.length > 60) hist.current.u.shift(); hist.current.r = []; }
    try { localStorage.setItem("cfc:tactics", JSON.stringify(n)); } catch (e) {} return n; });
  const undo = () => { const h = hist.current; if (!h.u.length) return; h.r.push(JSON.stringify(S)); const n = JSON.parse(h.u.pop()); setS(n); try { localStorage.setItem("cfc:tactics", JSON.stringify(n)); } catch (e) {} };
  const redo = () => { const h = hist.current; if (!h.r.length) return; h.u.push(JSON.stringify(S)); const n = JSON.parse(h.r.pop()); setS(n); try { localStorage.setItem("cfc:tactics", JSON.stringify(n)); } catch (e) {} };
  useEffect(() => { const k = e => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") { e.preventDefault(); e.shiftKey ? redo() : undo(); } if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "y") { e.preventDefault(); redo(); } }; addEventListener("keydown", k); return () => removeEventListener("keydown", k); });
  useEffect(() => { if (!playing) return; if (st >= P.steps.length - 1) { setPlaying(false); return; } const t = setTimeout(() => setStep(st + 1), 1200); return () => clearTimeout(t); }, [playing, st]);
  const pt = e => { const r = svg.current.getBoundingClientRect(); return [Math.max(0, Math.min(TW, (e.clientX - r.left) / r.width * TW)), Math.max(0, Math.min(TH, (e.clientY - r.top) / r.height * TH))]; };
  const r1 = v => Math.round(v * 10) / 10;
  const down = (e, tok) => { if (playing) return; const p = pt(e); svg.current.setPointerCapture && svg.current.setPointerCapture(e.pointerId);
    if (tool === "move" && tok) { drag.current = { tok, moved: false }; setSel(tok); return; }
    if (tool === "label") { commit(pl => pl.items.push({ k: "label", x: r1(p[0]), y: r1(p[1]), txt: (lbl || "Label").slice(0, 40) })); return; }
    if (tool === "pass" || tool === "run" || tool === "zone") { drag.current = { start: p }; setDraft({ a: p, b: p }); } };
  const move = e => { const d = drag.current; if (!d) return; const p = pt(e);
    if (d.tok) { if (!d.moved) { d.moved = true; commit(() => {}); } commit(pl => { pl.steps[st][d.tok] = [r1(p[0]), r1(p[1])]; }, true); }
    else setDraft({ a: d.start, b: p }); };
  const up = () => { const d = drag.current; drag.current = null; if (d && d.start && draft) { const [a, b] = [draft.a, draft.b];
      if (Math.hypot(b[0] - a[0], b[1] - a[1]) > 2) commit(pl => pl.items.push(tool === "zone" ? { k: "zone", x: r1(Math.min(a[0], b[0])), y: r1(Math.min(a[1], b[1])), w: r1(Math.abs(b[0] - a[0])), h: r1(Math.abs(b[1] - a[1])), c: zone } : { k: "arrow", a: a.map(r1), b: b.map(r1), s: tool })); }
    setDraft(null); };
  const erase = i => { if (tool === "erase") commit(pl => pl.items.splice(i, 1)); };
  const setTok = (k, v) => commit(pl => { const t = pl.tokens.find(x => x.id === sel); if (t) t[k] = v; });
  const addOpp = () => commit(pl => { const n = pl.tokens.filter(t => t.team === "them").length; if (n >= 7) return; const id = "o" + Date.now().toString(36); pl.tokens.push({ id, team: "them", lab: String(n + 1) }); pl.steps.forEach(s => { s[id] = [TW / 2 + (n % 5 - 2) * 8, 30 + Math.floor(n / 5) * 8]; }); });
  const exportPng = () => setJob({ title: P.name + " — tactics", file: P.name.replace(/[^\w-]+/g, "-") + ".png", make: () => new Promise((res, rej) => {
    const s = svg.current.cloneNode(true); s.setAttribute("width", 1020); s.setAttribute("height", 1575); s.setAttribute("xmlns", "http://www.w3.org/2000/svg");
    const img = new Image(); img.onload = () => { const cv = document.createElement("canvas"); cv.width = 1020; cv.height = 1575; const c = cv.getContext("2d"); c.drawImage(img, 0, 0); res(cv); }; img.onerror = rej;
    img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(new XMLSerializer().serializeToString(s)); }) });
  const tokSel = P.tokens.find(t => t.id === sel);
  const TOOLS = [["move", "✥ Move"], ["pass", "⇢ Pass"], ["run", "➝ Run"], ["zone", "▭ Zone"], ["label", "T Label"], ["erase", "⌫ Erase"]];
  const AU = window.CFC_AUTH, canShare = AU && AU.has && AU.has("manage_lineup"), club = (D.TACTIC_PLANS || []).filter(p => p && FORMATIONS[p.formation] && Array.isArray(p.steps) && Array.isArray(p.tokens));
  const copyClub = cp => commit((p, n) => { const c = JSON.parse(JSON.stringify(cp)); c.id = "t" + Date.now().toString(36); c.name = (c.name || "Club plan").slice(0, 40) + " (copy)"; n.plans.push(c); n.cur = c.id; });
  const share = async () => { try { const cur = await AU.req("GET", "cfc_content?select=data&key=eq.lineup_plans"), list = Array.isArray(((cur || [])[0] || {}).data) ? cur[0].data : [];
      const plan = { ...JSON.parse(JSON.stringify(P)), sharedBy: (AU.me() || {}).display_name || "", sharedAt: new Date().toISOString() }, next = [plan, ...list.filter(x => x.id !== P.id)].slice(0, 30);
      await AU.req("POST", "cfc_content", { key: "lineup_plans", data: next, status: "published", publish_at: null, updated_at: new Date().toISOString(), updated_by: plan.sharedBy }, "resolution=merge-duplicates,return=minimal");
      replaceAll(D.TACTIC_PLANS, next); toast(`"${P.name}" shared with the club`); } catch (e) { toast(e.message, true); } };
  return html`<main class="page"><${Hero} sm kick="MANAGEMENT" title="TACTICAL LAB"><p>Plan shapes, passing patterns, pressing traps and set pieces. Drag players, draw arrows and zones, add steps and play them back. Plans are saved on this device${canShare ? "; share one to make it a club plan" : ""}.</p><//>
    ${(club.length || canShare) && html`<${Band} first><div class="tplans">${club.length ? html`<b>Club plans</b>${club.map(cp => html`<button key=${cp.id} class="btn sm o" title=${cp.sharedBy ? "Shared by " + cp.sharedBy : ""} onClick=${() => copyClub(cp)}>${cp.name} · ${cp.formation}</button>`)}` : html`<span class="muted">No club plans yet.</span>`}
      ${canShare && html`<button class="btn sm mag" onClick=${share}>Share "${P.name}" with the club</button>`}</div><//>`}
    <${Band} first><div class="xi">
      <div class="tb-wrap"><svg ref=${svg} class=${"tb" + (playing ? " play" : "")} viewBox=${`0 0 ${TW} ${TH}`} onPointerMove=${move} onPointerUp=${up} onPointerCancel=${up}
          onPointerDown=${e => { if (e.target === svg.current || e.target.dataset.bg) down(e, null); }} role="img" aria-label=${"Tactics board: " + P.name}>
        <defs><marker id="ah" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M0 0L10 5L0 10z" fill="#f2d68b"/></marker>
          <marker id="ah2" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M0 0L10 5L0 10z" fill="#fff"/></marker></defs>
        <rect data-bg="1" x="0" y="0" width=${TW} height=${TH} fill="#0c3a22"/>${Array.from({ length: 7 }, (_, i) => html`<rect key=${i} data-bg="1" x="0" y=${i * 15} width=${TW} height="7.5" fill="#0b331e"/>`)}
        <g fill="none" stroke="rgba(255,255,255,.35)" stroke-width=".35" pointer-events="none"><rect x=".5" y=".5" width=${TW - 1} height=${TH - 1}/><line x1="0" y1=${TH / 2} x2=${TW} y2=${TH / 2}/><circle cx=${TW / 2} cy=${TH / 2} r="9.15"/>
          <rect x="13.85" y=".5" width="40.3" height="16.5"/><rect x="13.85" y=${TH - 17} width="40.3" height="16.5"/><rect x="24.85" y=".5" width="18.3" height="5.5"/><rect x="24.85" y=${TH - 6} width="18.3" height="5.5"/></g>
        ${P.items.map((it, i) => it.k === "zone" ? html`<rect key=${i} class="ti" x=${it.x} y=${it.y} width=${it.w} height=${it.h} rx="1" fill=${ZC[it.c][1]} stroke=${ZC[it.c][2]} stroke-width=".3" stroke-dasharray="1 .8" onClick=${() => erase(i)}/>`
          : it.k === "arrow" ? html`<line key=${i} class="ti" x1=${it.a[0]} y1=${it.a[1]} x2=${it.b[0]} y2=${it.b[1]} stroke=${it.s === "pass" ? "#f2d68b" : "#fff"} stroke-width=".6" stroke-dasharray=${it.s === "pass" ? "1.4 1" : ""} marker-end=${it.s === "pass" ? "url(#ah)" : "url(#ah2)"} onClick=${() => erase(i)}/>`
          : html`<text key=${i} class="ti tl2" x=${it.x} y=${it.y} onClick=${() => erase(i)}>${it.txt}</text>`)}
        ${draft && (tool === "zone" ? html`<rect x=${Math.min(draft.a[0], draft.b[0])} y=${Math.min(draft.a[1], draft.b[1])} width=${Math.abs(draft.b[0] - draft.a[0])} height=${Math.abs(draft.b[1] - draft.a[1])} fill=${ZC[zone][1]} stroke=${ZC[zone][2]} stroke-width=".3"/>` : html`<line x1=${draft.a[0]} y1=${draft.a[1]} x2=${draft.b[0]} y2=${draft.b[1]} stroke="#fff" stroke-width=".6" stroke-dasharray="1 1"/>`)}
        ${P.tokens.map(t => { const [x, y] = pos[t.id] || [TW / 2, TH / 2], p = byName[t.lab];
          return html`<g key=${t.id} class=${"tk " + t.team + (sel === t.id ? " sel" : "")} style=${{ transform: `translate(${x}px, ${y}px)` }} onPointerDown=${e => { e.stopPropagation(); down(e, t.id); }}>
            ${t.team === "ball" ? html`<circle r="1.3" fill="#fff" stroke="#111" stroke-width=".3"/>` : html`<circle r="2.6"/><text y=".9" text-anchor="middle">${p ? (p.number != null ? p.number : initials(p.name)) : t.lab}</text>${p && html`<text class="nmT" y="5" text-anchor="middle">${p.name.slice(0, 12)}</text>`}`}</g>`; })}
      </svg></div>
      <div class="side">
        <div class="panel pad"><h3>Tools</h3><div class="tabs">${TOOLS.map(([k, t]) => html`<button key=${k} class="tab" aria-pressed=${tool === k} onClick=${() => setTool(k)}>${t}</button>`)}</div>
          ${tool === "zone" && html`<div class="tabs" style=${{ marginTop: "10px" }}>${Object.entries(ZC).map(([k, v]) => html`<button key=${k} class="tab" style=${{ "--c": v[2] }} aria-pressed=${zone === k} onClick=${() => setZone(k)}><i></i>${v[0]}</button>`)}</div>`}
          ${tool === "label" && html`<label class="fl" style=${{ marginTop: "10px" }}><span>Label text — then tap the pitch</span><input value=${lbl} maxlength="40" onInput=${e => setLbl(e.target.value)}/></label>`}
          <p class="hint">${{ move: "Drag players and the ball. Tap a player to assign someone from the squad.", pass: "Drag on the pitch to draw a pass.", run: "Drag to draw a player run.", zone: "Drag to draw a zone.", label: "Tap the pitch to place the label.", erase: "Tap an arrow, zone or label to delete it." }[tool]}</p>
          <div class="btns"><button class="btn sm o" onClick=${undo} disabled=${!hist.current.u.length}>↶ Undo</button><button class="btn sm o" onClick=${redo} disabled=${!hist.current.r.length}>↷ Redo</button><button class="btn sm o" onClick=${addOpp}>+ Opponent</button></div></div>
        ${tokSel && tokSel.team === "us" && html`<div class="panel pad"><h3>Player ${tokSel.lab && !byName[tokSel.lab] ? tokSel.lab : ""}</h3><select class="select" style=${{ width: "100%" }} value=${byName[tokSel.lab] ? tokSel.lab : ""} onChange=${e => setTok("lab", e.target.value || String(P.tokens.indexOf(tokSel) + 1))} aria-label="Assign player">
          <option value="">Number only</option>${PLAYERS.map(p => html`<option key=${p.name} value=${p.name}>${p.name} (${p.pos})</option>`)}</select></div>`}
        <div class="panel pad"><h3>Steps & playback</h3><div class="tabs">${P.steps.map((_, i) => html`<button key=${i} class="tab" aria-pressed=${st === i} onClick=${() => { setPlaying(false); setStep(i); }}>${i + 1}</button>`)}
            <button class="tab" onClick=${() => { commit(pl => pl.steps.splice(st + 1, 0, JSON.parse(JSON.stringify(pl.steps[st])))); setStep(st + 1); }}>+ Step</button></div>
          <div class="btns" style=${{ marginTop: "10px" }}><button class="btn sm mag" disabled=${P.steps.length < 2} onClick=${() => { setStep(0); setTimeout(() => setPlaying(true), 50); }}>${playing ? "Playing…" : "▶ Play"}</button>
            <button class="btn sm o" disabled=${P.steps.length < 2} onClick=${() => { commit(pl => pl.steps.splice(st, 1)); setStep(Math.max(0, st - 1)); }}>Delete step</button></div></div>
        <div class="panel pad"><h3>Plans</h3><select class="select" style=${{ width: "100%" }} value=${P.id} onChange=${e => { setS(s => ({ ...s, cur: e.target.value })); setStep(0); setSel(null); }} aria-label="Choose plan">${S.plans.map(p => html`<option key=${p.id} value=${p.id}>${p.name}</option>`)}</select>
          <label class="fl" style=${{ marginTop: "10px" }}><span>Plan name</span><input value=${P.name} maxlength="40" onInput=${e => commit(pl => { pl.name = e.target.value; }, true)}/></label>
          <select class="select" style=${{ width: "100%", margin: "10px 0" }} aria-label="Formation" value=${P.formation} onChange=${e => { const f = e.target.value; sfx("formation"); commit(pl => { const sl = layout(f); pl.formation = f; pl.tokens.filter(t => t.team === "us").forEach((t, i) => { if (sl[i]) pl.steps[st][t.id] = [sl[i].x / 100 * TW, sl[i].y / 100 * TH]; }); }); }}>${Object.keys(FORMATIONS).map(f => html`<option key=${f} value=${f}>${f}</option>`)}</select>
          <div class="btns"><button class="btn sm" onClick=${() => { const p = newPlan("Plan " + (S.plans.length + 1)); commit((_, n) => { n.plans.push(p); n.cur = p.id; }); setStep(0); }}>+ New plan</button>
            <button class="btn sm o" onClick=${exportPng}>Download PNG</button>
            <button class="btn sm o" onClick=${() => { if (S.plans.length > 1 && confirm("Delete the plan \"" + P.name + "\"?")) { commit((_, n) => { n.plans = n.plans.filter(x => x.id !== P.id); n.cur = n.plans[0].id; }); setStep(0); } }} disabled=${S.plans.length < 2}>Delete plan</button></div></div>
      </div></div><//></main>`;
}

/* ================= creative studio (#studio) — announcement graphics ================= */
const TPL = [
  ["herewego", "HERE WE GO", "player"], ["welcome", "Welcome to Chelsea", "player"], ["departure", "Player departure", "player"],
  ["potm", "Player of the Match", "player"], ["potmonth", "Player of the Month", "player"], ["gotm", "Goal of the Month", "player"], ["award", "Club award", "player"], ["milestone", "Player milestone", "player"],
  ["matchday", "Matchday", "match"], ["halftime", "Half-time", "match"], ["fulltime", "Full-time result", "match"], ["postponed", "Match postponed", "match"], ["live", "Live broadcast", "match"],
  ["xi", "Starting 7", "xi"], ["standings", "League standings", "table"], ["recruit", "Recruitment", "text"]
];
const SIZES = { portrait: [1080, 1350, "Portrait 4:5 (Instagram/Discord)"], square: [1080, 1080, "Square 1:1"], wide: [1920, 1080, "Wide 16:9 (banner/YouTube)"] };
const ACC = { gold: "#d6b25e", blue: "#5b8fff", white: "#f3f1ea", red: "#ff4d61" };
const KICK = { herewego: "TRANSFER NEWS", welcome: "OFFICIAL · NEW SIGNING", departure: "OFFICIAL · DEPARTURE", potm: "PLAYER OF THE MATCH", potmonth: "PLAYER OF THE MONTH", gotm: "GOAL OF THE MONTH", award: "CLUB AWARDS", milestone: "MILESTONE", matchday: "MATCHDAY", halftime: "HALF-TIME", fulltime: "FULL-TIME", postponed: "MATCH UPDATE", live: "LIVE NOW", xi: "STARTING 7", standings: "LEAGUE TABLE", recruit: "RECRUITMENT" };
const HEAD = { herewego: "HERE WE GO!", welcome: "WELCOME TO " + TEAM.name.toUpperCase(), departure: "THANK YOU", potm: "MAN OF THE MATCH", potmonth: "PLAYER OF THE MONTH", gotm: "GOAL OF THE MONTH", award: "AWARD WINNER", milestone: "MILESTONE", matchday: "MATCHDAY", halftime: "HALF-TIME", fulltime: "FULL-TIME", postponed: "POSTPONED", live: "WE'RE LIVE", standings: "THE TABLE", recruit: "WE'RE RECRUITING" };
async function studioRender(o) {
  await fonts(); const [W, H] = SIZES[o.size] || SIZES.portrait, cv = document.createElement("canvas"); cv.width = W; cv.height = H; const ctx = cv.getContext("2d"), A = ACC[o.accent] || ACC.gold;
  backdrop(ctx, W, H); if (o.bg === "blue") { ctx.fillStyle = "rgba(3,70,148,.35)"; ctx.fillRect(0, 0, W, H); } if (o.bg === "dark") { ctx.fillStyle = "rgba(0,0,0,.55)"; ctx.fillRect(0, 0, W, H); }
  const kind = (TPL.find(t => t[0] === o.tpl) || TPL[0])[2], cx = W / 2, sc = Math.min(W, H) / 1080;
  const head = (o.headline || HEAD[o.tpl] || "").toUpperCase(), kick = (o.kicker || KICK[o.tpl] || "").toUpperCase();
  if (kind === "xi") { const L = officialL() || store.get("cfc:xi", null); if (L && L.xi && L.xi.some(Boolean)) return lineupCard(L); txt(ctx, "No lineup published yet", cx, H / 2, 60 * sc, "#9a9890", "center"); return cv; }
  if (kind === "player") {
    const p = byName[o.player], ph = p && await loadImg(p.photo), wide = W > H;
    if (ph) { const pw = wide ? W * .45 : W, x0 = wide ? W - pw : 0; cover(ctx, ph, x0, wide ? 0 : H * .12, pw, wide ? H : H * .66, .55, .3);
      const f = ctx.createLinearGradient(0, wide ? 0 : H * .5, 0, wide ? H : H * .8); f.addColorStop(0, "rgba(7,8,10,0)"); f.addColorStop(1, "#07080a"); ctx.fillStyle = f; ctx.fillRect(x0, wide ? 0 : H * .5, pw, wide ? H : H * .3);
      if (wide) { const g = ctx.createLinearGradient(x0, 0, x0 + 260, 0); g.addColorStop(0, "#07080a"); g.addColorStop(1, "rgba(7,8,10,0)"); ctx.fillStyle = g; ctx.fillRect(x0, 0, 260, H); } }
    const tx = wide ? 90 : cx, al = wide ? "left" : "center", yb = wide ? H * .38 : H * .74;
    txt(ctx, kick, tx, wide ? H * .2 : 120 * sc, 34 * sc, A, al, 800, 8 * sc);
    const hs = fit(ctx, head, (wide ? W * .5 : W - 120), (o.tpl === "herewego" ? 150 : 110) * sc); goldText(ctx, head, tx, yb, hs, al);
    const nm = (o.player || "PLAYER").toUpperCase(), ns = fit(ctx, nm, wide ? W * .5 : W - 140, 96 * sc); txt(ctx, nm, tx, yb + ns * 1.05, ns, "#ffffff", al, 800);
    if (o.sub) txt(ctx, o.sub.toUpperCase(), tx, yb + ns * 1.05 + 56 * sc, 30 * sc, "#cfccc2", al, 700, 3 * sc);
    if (p && ["herewego", "welcome", "departure"].includes(o.tpl)) { let x = wide ? 90 : cx - (p.clubs.length + p.former.length) * 45 * sc; for (const k of [...p.clubs, ...p.former]) { const im = await loadImg(CLUBS[k].img); if (im) { contain(ctx, im, x, yb + ns * 1.05 + 90 * sc, 70 * sc, 70 * sc); x += 90 * sc; } } }
  } else if (kind === "match") {
    const us = await loadImg(TEAM.logo), oc = club(o.opp || "Opponent"), oi = await loadImg(oc.img), home = o.home !== "away";
    txt(ctx, kick, cx, 140 * sc, 38 * sc, o.tpl === "live" ? "#ff4d61" : A, "center", 800, 10 * sc); goldText(ctx, head, cx, 270 * sc, fit(ctx, head, W - 160, 130 * sc), "center");
    const sides = home ? [[us, TEAM.name], [oi, clubName(o.opp) || "Opponent"]] : [[oi, clubName(o.opp) || "Opponent"], [us, TEAM.name]], cy = H * .5;
    sides.forEach(([im, nm], i) => { const x = W * (i ? .75 : .25); if (im) contain(ctx, im, x - 130 * sc, cy - 150 * sc, 260 * sc, 260 * sc); else { ctx.fillStyle = "#1d5fd1"; ctx.fillRect(x - 110 * sc, cy - 130 * sc, 220 * sc, 220 * sc); txt(ctx, initials(nm), x, cy + 20 * sc, 90 * sc, "#fff", "center"); }
      txt(ctx, String(nm).toUpperCase(), x, cy + 170 * sc, fit(ctx, String(nm).toUpperCase(), W * .38, 56 * sc), "#f3f1ea", "center", 800); });
    const showScore = ["halftime", "fulltime", "live"].includes(o.tpl) && (o.s1 !== "" || o.s2 !== "");
    txt(ctx, showScore ? (home ? `${o.s1 || 0} – ${o.s2 || 0}` : `${o.s2 || 0} – ${o.s1 || 0}`) : "VS", cx, cy + 30 * sc, (showScore ? 120 : 90) * sc, A, "center", 800);
    txt(ctx, [o.comp, o.date].filter(Boolean).join("  ·  ").toUpperCase(), cx, H - 230 * sc, 34 * sc, "#cfccc2", "center", 700, 4 * sc);
    if (o.sub) txt(ctx, o.sub, cx, H - 180 * sc, 28 * sc, "#9a9890", "center", 600);
  } else if (kind === "table") {
    txt(ctx, kick, 80 * sc, 120 * sc, 34 * sc, A, "left", 800, 8 * sc); goldText(ctx, head, 80 * sc, 230 * sc, 110 * sc);
    const rows = sorted(STANDINGS.map(r => ({ ...r, pts: r.pts != null ? r.pts : (+r.w || 0) * 3 + (+r.d || 0), gd: (+r.gf || 0) - (+r.ga || 0) })), (a, b) => b.pts - a.pts || b.gd - a.gd).slice(0, 10);
    if (!rows.length) txt(ctx, "Table not published yet", 80 * sc, 360 * sc, 44 * sc, "#9a9890");
    rows.forEach((r, i) => { const y = 330 * sc + i * 78 * sc, us = r.team === TEAM.name; ctx.fillStyle = us ? "rgba(214,178,94,.18)" : "rgba(255,255,255,.04)"; ctx.fillRect(70 * sc, y - 52 * sc, W - 140 * sc, 66 * sc);
      txt(ctx, String(i + 1), 110 * sc, y, 38 * sc, us ? A : "#9a9890", "center", 800); txt(ctx, r.team, 170 * sc, y, 38 * sc, "#fff", "left", 800); txt(ctx, `${r.p} P   ${r.gd > 0 ? "+" : ""}${r.gd} GD`, W - 330 * sc, y, 28 * sc, "#9a9890", "right", 700); txt(ctx, String(r.pts), W - 110 * sc, y, 44 * sc, A, "right", 800); });
  } else {
    txt(ctx, kick, cx, 160 * sc, 38 * sc, A, "center", 800, 10 * sc); goldText(ctx, head, cx, 320 * sc, fit(ctx, head, W - 140, 130 * sc), "center");
    const lines = (o.sub || (RECRUITMENT.positions.length ? "Positions: " + RECRUITMENT.positions.map(k => POS[k] ? POS[k].one : k).join(", ") : "Apply in our Discord")).split("\n").slice(0, 6);
    lines.forEach((l, i) => txt(ctx, l, cx, 470 * sc + i * 60 * sc, 40 * sc, "#f3f1ea", "center", 700));
    const logo = await loadImg(TEAM.logo); if (logo) ctx.drawImage(logo, cx - 90 * sc, H - 420 * sc, 180 * sc, 180 * sc);
  }
  await brandRow(ctx, W, H); return cv;
}
function discordText(o) {
  const t = o.tpl, pl = o.player || "Player", opp = clubName(o.opp) || "Opponent", sc = o.home !== "away" ? `${TEAM.name} ${o.s1 || 0}–${o.s2 || 0} ${opp}` : `${opp} ${o.s2 || 0}–${o.s1 || 0} ${TEAM.name}`, meta = [o.comp, o.date].filter(Boolean).join(" · ");
  return ({ herewego: `🚨 **HERE WE GO!** ${pl} to ${TEAM.name}! ✍️`, welcome: `🔵 **Welcome to ${TEAM.name}, ${pl}!**`, departure: `👋 **Thank you, ${pl}.** Best of luck for the future.`, potm: `⭐ **Player of the Match:** ${pl}${meta ? " (" + meta + ")" : ""}`, potmonth: `🏅 **Player of the Month:** ${pl}`, gotm: `⚽ **Goal of the Month:** ${pl}`, award: `🏆 **${o.headline || "Award"}:** ${pl}`, milestone: `🎉 **Milestone:** ${pl}${o.sub ? " — " + o.sub : ""}`,
    matchday: `🏟️ **MATCHDAY** — ${o.home !== "away" ? TEAM.name + " vs " + opp : opp + " vs " + TEAM.name}${meta ? "\n📅 " + meta : ""}`, halftime: `⏸️ **HALF-TIME:** ${sc}`, fulltime: `🔚 **FULL-TIME:** ${sc}${meta ? "\n" + meta : ""}`, postponed: `⚠️ **POSTPONED:** ${TEAM.name} vs ${opp}${o.sub ? "\n" + o.sub : ""}`,
    live: `🔴 **WE'RE LIVE!** ${TEAM.name} vs ${opp}${o.sub ? "\n📺 " + o.sub : ""}`, xi: `📋 **STARTING 7** is out — see the site.`, standings: `📊 **League table** update.`, recruit: `📣 **${TEAM.name} is recruiting!** ${o.sub || "Apply in our Discord."}` }[t] || "") + (o.extra ? "\n" + o.extra : "");
}
function Studio({ setJob }) {
  const [o, setO] = useState(() => store.get("cfc:studio", { tpl: "herewego", size: "portrait", accent: "gold", bg: "stadium", player: PLAYERS[0] ? PLAYERS[0].name : "", opp: "", home: "home", s1: "", s2: "", comp: TEAM.season || "", date: "", headline: "", kicker: "", sub: "", extra: "" }));
  const set = (k, v) => setO(s => { const n = { ...s, [k]: v }; store.set("cfc:studio", n); return n; });
  const [url, setUrl] = useState(null), cvRef = useRef(null);
  useEffect(() => { let off = false; const t = setTimeout(() => studioRender(o).then(cv => { if (off) return; cvRef.current = cv; cv.toBlob(b => { if (!off && b) setUrl(u => { if (u) URL.revokeObjectURL(u); return URL.createObjectURL(b); }); }, "image/png"); }).catch(() => {}), 250); return () => { off = true; clearTimeout(t); }; }, [JSON.stringify(o)]);
  const kind = (TPL.find(t => t[0] === o.tpl) || TPL[0])[2];
  const dl = () => { if (!url) return; const a = document.createElement("a"); a.href = url; a.download = `chelsea-${o.tpl}-${o.size}.png`; document.body.appendChild(a); a.click(); a.remove(); toast("Download started"); };
  const txtOut = discordText(o);
  return html`<main class="page"><${Hero} sm kick="MEDIA" title="CREATIVE STUDIO"><p>Make announcement graphics in the club style — signings, matchdays, results, awards and more. Download as PNG and copy a Discord-ready message.</p><//>
    <${Band} first><div class="xi">
      <div class="stp">${url ? html`<img src=${url} alt="Graphic preview"/>` : html`<div class="skelbox"></div>`}</div>
      <div class="side">
        <div class="panel pad"><h3>Template</h3><select class="select" style=${{ width: "100%" }} value=${o.tpl} onChange=${e => set("tpl", e.target.value)} aria-label="Template">${TPL.map(([k, t]) => html`<option key=${k} value=${k}>${t}</option>`)}</select>
          <div class="fg" style=${{ marginTop: "12px" }}>
            <${Sel} l="Size" v=${o.size} set=${v => set("size", v)} opts=${Object.entries(SIZES).map(([k, v]) => [k, v[2]])}/>
            <${Sel} l="Accent" v=${o.accent} set=${v => set("accent", v)} opts=${[["gold", "Gold"], ["blue", "Royal blue"], ["white", "White"], ["red", "Red"]]}/>
            <${Sel} l="Background" v=${o.bg} set=${v => set("bg", v)} opts=${[["stadium", "Stadium lights"], ["blue", "Blue night"], ["dark", "Dark"]]}/></div></div>
        <div class="panel pad"><h3>Content</h3><div class="fg">
          ${kind === "player" && html`<${Sel} l="Player" v=${o.player} set=${v => set("player", v)} opts=${PLAYERS.map(p => [p.name, p.name])}/>`}
          ${kind === "match" && html`<${Sel} l="Opponent badge" v=${CLUBS[o.opp] ? o.opp : ""} set=${v => set("opp", v)} opts=${[["", "Type a name →"], ...Object.entries(CLUBS).filter(([k]) => k !== "chelsea").map(([k, c]) => [k, c.name])]}/>
            <${Fld} l="Opponent name" v=${CLUBS[o.opp] ? CLUBS[o.opp].name : o.opp} set=${v => set("opp", v)}/>
            <${Sel} l="Home / away" v=${o.home} set=${v => set("home", v)} opts=${[["home", "Home"], ["away", "Away"]]}/>
            ${["halftime", "fulltime", "live"].includes(o.tpl) && html`<${Fld} l=${TEAM.name + " score"} v=${o.s1} set=${v => set("s1", v.replace(/\D/g, "").slice(0, 2))}/><${Fld} l="Opponent score" v=${o.s2} set=${v => set("s2", v.replace(/\D/g, "").slice(0, 2))}/>`}
            <${Fld} l="Competition" v=${o.comp} set=${v => set("comp", v)}/><${Fld} l="Date / time text" v=${o.date} set=${v => set("date", v)} ph="Sat 10 Jan · 8 PM ET"/>`}
          ${kind !== "xi" && html`<${Fld} l="Headline (optional)" v=${o.headline} set=${v => set("headline", v.slice(0, 40))} ph=${HEAD[o.tpl] || ""}/><${Fld} l="Top line (optional)" v=${o.kicker} set=${v => set("kicker", v.slice(0, 40))} ph=${KICK[o.tpl] || ""}/>
            <label class="fl"><span>Sub text${kind === "text" ? " (one line each)" : ""}</span><textarea rows="2" value=${o.sub} onInput=${e => set("sub", e.target.value.slice(0, 240))}></textarea></label>`}
          ${kind === "xi" && html`<p class="muted" style=${{ margin: 0 }}>Uses the official Starting 7, or your editor draft if none is published.</p>`}</div></div>
        <div class="panel pad"><h3>Export</h3><div class="btns"><button class="btn mag" onClick=${dl} disabled=${!url}>Download PNG</button>
          <button class="btn o" onClick=${() => copyLink(txtOut, "Discord message")}>Copy Discord text</button></div>
          <pre class="code" style=${{ marginTop: "12px", whiteSpace: "pre-wrap" }}>${txtOut}</pre></div>
      </div></div><//></main>`;
}

/* ================= admin sign-in (Supabase Auth) =================
   Real sign-in happens on Supabase's servers; the database's row-level security decides what each admin may change.
   No passwords or password hashes live in this public site. Without Supabase, the admin tools still work as
   LOCAL DRAFTS (this browser only) that you publish by pasting into data.js on GitHub. */
const adminAuth = (() => { // management access = a club account whose role grants staff rights (see 005_accounts.sql)
  const A = window.CFC_AUTH;
  const cur = () => { const ss = A.session(), m = A.me(); return ss && m && m.legacy ? { token: ss.token, uid: ss.uid, user: m.display_name, role: m.legacy, exp: ss.exp } : null; };
  async function signIn(login, password) {
    const email = login.includes("@") ? login.trim() : `${login.trim().toLowerCase()}@${(TEAM.footyflow || {}).adminDomain || "admins.chelsea.local"}`;
    await A.signIn(email, password, false); await A.loadMe();
    if (!cur()) { A.signOut(); throw new Error("This account doesn't have management access."); } return cur();
  }
  async function rest(method, table, body, query = "") { if (!A.session()) throw new Error("Please sign in again.");
    return A.req(method, table + query, body, "resolution=merge-duplicates,return=minimal"); }
  async function publish(table, row, action) { await rest("POST", table, row); const c = cur(); rest("POST", "cfc_audit", { username: c ? c.user : "", action, details: { table, key: row.key } }).catch(() => {}); ffSync.hash = ""; ffRefresh(); }
  return { session: () => (sbCfg() ? cur() : null), token: () => { const c = cur(); return c && Date.now() < c.exp ? c.token : null; }, signIn, signOut: () => A.signOut(), publish, rest,
    can: r => { const c = cur(); return !!c && (r === "any" || r.includes(c.role)); },
    get: path => A.req("GET", path), rpc: (fn, args) => A.rpc(fn, args) };
})();
const adminSession = () => adminAuth.session();
const gated = C => props => !sbCfg() || adminSession() ? html`<${C} ...${props}/>` : html`<${AdminHub} next=${location.hash.slice(1)}/>`;
/* publish straight to the website (signed-in admins): preview, confirm, then write */
function PublishBtn({ roles, label, summary, run, disabled }) {
  const [ask, setAsk] = useState(false), [busy, setBusy] = useState(false), s = adminSession();
  if (!s) return null;
  if (!adminAuth.can(roles)) return html`<p class="muted small">Your role (${s.role}) can't publish this.</p>`;
  const go = async () => { setBusy(true); try { await run(s); toast("Published — live for everyone"); setAsk(false); } catch (e) { toast(e.message, true); } setBusy(false); };
  return ask ? html`<div class="pubask" role="alertdialog" aria-label="Confirm publish"><b>Publish to the website?</b><p>${summary}</p><p class="muted small">Everyone will see this straight away.</p>
      <div class="btns"><button class="btn sm mag" disabled=${busy} onClick=${go}>${busy ? "Publishing…" : "Yes, publish"}</button><button class="btn sm o" disabled=${busy} onClick=${() => setAsk(false)}>Cancel</button></div></div>`
    : html`<button class="btn sm mag" disabled=${disabled} onClick=${() => setAsk(true)}>${label}</button>`;
}
/* banner on admin tools: where does this go? */
function DraftMode({ what }) {
  const s = adminSession();
  return s ? html`<div class="draftbar pub"><b>Signed in as ${s.user} (${s.role})</b> — “Publish to website” makes ${what} public for everyone. <a href="#admin">Admin</a></div>`
    : html`<div class="draftbar"><b>Local draft</b> — saved in this browser only. ${sbCfg() ? html`<a href="#admin">Sign in</a> to publish directly, or` : "To make it public,"} use <b>Copy for data.js</b> and paste it on GitHub.</div>`;
}
function SignIn({ next }) {
  const [u, setU] = useState(""), [p, setP] = useState(""), [show, setShow] = useState(false), [busy, setBusy] = useState(false), [err, setErr] = useState("");
  const go = async e => { e.preventDefault(); if (busy) return; setErr(""); setBusy(true);
    try { const s = await adminAuth.signIn(u, p); toast("Signed in as " + s.user); location.hash = next && next !== "admin" ? next : "admin"; }
    catch (x) { setErr(/invalid login|credentials/i.test(x.message) ? "Wrong username or password." : x.message); setP(""); }
    setBusy(false); };
  return html`<form class="panel pad signin" onSubmit=${go} autocomplete="on">
    <h3>Admin sign in</h3><p class="muted" style=${{ marginTop: 0 }}>Club management only. Checked by Supabase — no passwords are stored on this site.</p>
    <label class="fl"><span>Username or email</span><input name="username" autocomplete="username" value=${u} onInput=${e => setU(e.target.value)} required/></label>
    <label class="fl"><span>Password</span><span class="pw"><input name="password" type=${show ? "text" : "password"} autocomplete="current-password" value=${p} onInput=${e => setP(e.target.value)} required/><button type="button" class="btn sm o" onClick=${() => setShow(!show)} aria-label=${show ? "Hide password" : "Show password"}>${show ? "Hide" : "Show"}</button></span></label>
    ${err && html`<p class="formerr" role="alert">${err}</p>`}
    <button class="btn mag" type="submit" disabled=${busy}>${busy ? "Checking…" : "Sign in"}</button></form>`;
}
function AdminHub({ next }) {
  const [, re] = useState(0); useEffect(() => { const f = () => re(x => x + 1); addEventListener("cfc:auth", f); return () => removeEventListener("cfc:auth", f); }, []);
  const s = adminSession(), tools = html`<div class="btns"><a class="btn mag" href="#manage">Management dashboard</a><a class="btn o" href="#lineup-editor">Lineup editor</a><a class="btn o" href="#match-admin">Match admin</a><a class="btn o" href="#studio">Creative studio</a><a class="btn o" href=${REPO + "/edit/main/js/data.js"} target="_blank" rel="noopener">Edit data.js on GitHub</a></div>`;
  return html`<main class="page"><${Hero} sm kick="CLUB MANAGEMENT" title="ADMIN"><p>${s ? `Signed in as ${s.user} (${s.role}).` : sbCfg() ? "Sign in to publish the lineup, live match and broadcasts straight to the site." : "Admin tools for club management."}</p><//>
    <${Band} first><div class="adm">
      ${!sbCfg() ? html`<div class="panel pad"><h3>Local draft mode</h3><p class="muted">Secure sign-in isn't set up yet, so the admin tools make <b>local drafts</b> (this browser only). Publish them by pasting the generated code into <code>js/data.js</code> on GitHub — GitHub's own login protects that.</p>${tools}</div>
        <div class="panel pad"><h3>Turn on secure sign-in</h3><p class="muted">Connect Supabase (free) to sign in with a real account and publish straight from the site. Steps are in <code>SUPABASE-SETUP.md</code> in the repo.</p></div>`
      : !s ? html`<${SignIn} next=${next}/><div class="panel pad"><h3>No account?</h3><p class="muted">Admin accounts are created by the club owner in the Supabase dashboard (see SUPABASE-SETUP.md). You can still make local drafts and publish them through GitHub.</p>${tools}</div>`
      : html`<div class="panel pad"><h3>Admin tools</h3>${tools}<p class="muted" style=${{ marginTop: "14px" }}>${{ owner: "You can publish everything.", manager: "You can publish everything.", editor: "You can publish the live match, broadcasts, results, fixtures and news.", media: "You can publish broadcasts, news, media, awards and social links.", commentator: "You can publish the live match and broadcasts.", player: "Player accounts can submit their own match availability." }[s.role] || ""} Every publish is logged.</p>
          <button class="btn sm o" onClick=${() => { adminAuth.signOut(); toast("Signed out"); }}>Sign out</button></div>`}
    </div><//></main>`;
}
/* Chelsea Radio page: js/radio.js renders the player (and the RF24 videos) into #cr-pageslot */
function RadioPage() {
  return html`<main class="page"><${Hero} sm kick="MUSIC" title="CHELSEA RADIO"><p>The RF24 soundtrack plays here with its video. Leave this page and the music carries on with Chelsea Originals, then picks the song back up when you return.</p><//>
    <${Band} first><div id="cr-pageslot" class="cr-pageslot"></div><//></main>`;
}
/* ================= broadcasts + live match centre ================= */
const RX = {
  channel: /^https:\/\/(?:www\.|ptb\.|canary\.)?discord\.com\/channels\/\d{5,25}\/\d{5,25}\/?$/,
  invite: /^https:\/\/(?:discord\.gg|(?:www\.)?discord\.com\/invite)\/[A-Za-z0-9-]{2,32}\/?$/,
  yt: /^https:\/\/(?:www\.|m\.)?(?:youtube\.com\/(?:watch\?v=|live\/|embed\/)|youtu\.be\/)([\w-]{11})/,
  https: /^https:\/\/[^\s"'<>]+$/
};
const ytId = u => { const m = RX.yt.exec(u || ""); return m ? m[1] : null; };
const okUrl = (u, k) => !u || RX[k].test(u);
const BST = ["upcoming", "live", "halftime", "ended", "offline"], LST = ["upcoming", "live", "halftime", "fulltime"];
const LIVE0 = { active: false, opponent: "", opponentBadge: "", comp: "", home: true, kickoff: "", status: "upcoming", score: [0, 0], events: [], potm: "", report: "", broadcast: "" };
/* every broadcast is validated: bad or unsafe links are dropped, never shown */
function cleanB(b, i) {
  if (!b || typeof b !== "object") return null;
  const s = k => String(b[k] == null ? "" : b[k]).slice(0, 200);
  const o = { id: s("id") || "b" + (i + 1), platform: ["discord", "youtube", "other"].includes(b.platform) ? b.platform : "other", title: s("title"), server: s("server"), icon: s("icon"), channel: s("channel"),
    channelUrl: s("channelUrl"), invite: s("invite"), url: s("url"), match: s("match"), status: BST.includes(b.status) ? b.status : "upcoming", enabled: b.enabled !== false, kickoff: b.kickoff && !isNaN(new Date(b.kickoff)) ? new Date(b.kickoff).toISOString() : "" };
  [["channelUrl", "channel"], ["invite", "invite"], ["url", "https"]].forEach(([k, r]) => { if (!okUrl(o[k], r)) { console.warn(`data.js: broadcast ${o.id} has an invalid ${k}`, o[k]); o[k] = ""; } });
  if (o.icon && !/^(assets\/[\w./-]+|https:\/\/[^\s"'<>]+)$/.test(o.icon)) o.icon = "";
  return o;
}
function cleanLive(L) {
  const o = Object.assign({}, LIVE0, L || {});
  o.status = LST.includes(o.status) ? o.status : "upcoming";
  o.score = [0, 1].map(i => Math.max(0, Math.min(99, parseInt((o.score || [])[i], 10) || 0)));
  o.events = (Array.isArray(o.events) ? o.events : []).filter(e => e && typeof e === "object").map(e => ({ min: Math.max(0, Math.min(200, parseInt(e.min, 10) || 0)), type: String(e.type || "note"), team: e.team === "them" ? "them" : "us", player: String(e.player || ""), assist: String(e.assist || ""), out: String(e.out || ""), text: String(e.text || "").slice(0, 300) }));
  return o;
}
const liveStore = { data: { b: (D.BROADCASTS || []).map(cleanB).filter(Boolean), live: cleanLive(D.LIVE) }, subs: new Set() };
const isLive = s => (s.live.active && ["live", "halftime"].includes(s.live.status)) || s.b.some(b => b.enabled && ["live", "halftime"].includes(b.status));
function useLive() { const [s, setS] = useState(liveStore.data); useEffect(() => { liveStore.subs.add(setS); setS(liveStore.data); return () => liveStore.subs.delete(setS); }, []); return s; }
/* while a match or stream is on, re-read data.js every 30 s so scores update without a reload
   (GitHub Pages may cache the file for a few minutes; the Supabase phase makes this instant) */
(() => { const tick = async () => {
    const s = liveStore.data;
    if (document.visibilityState === "visible" && (s.live.active || s.b.some(b => b.enabled && !["ended", "offline"].includes(b.status)))) {
      try { const txt = await (await fetch("js/data.js?t=" + Date.now(), { cache: "no-store" })).text(); const w = {}; new Function("window", txt)(w);
        const N = w.CLUB_DATA; if (N) { const nd = { b: (N.BROADCASTS || []).map(cleanB).filter(Boolean), live: cleanLive(N.LIVE) };
          if (JSON.stringify(nd) !== JSON.stringify(liveStore.data)) { const o = liveStore.data.live, n2 = nd.live;
            if (n2.active && o.status !== n2.status) sfx({ live: o.status === "halftime" ? "restart" : "kickoff", halftime: "halftime", fulltime: "fulltime" }[n2.status] || "score");
            else if (n2.active && (o.score[0] !== n2.score[0] || o.score[1] !== n2.score[1]) && n2.score[0] <= o.score[0]) sfx("score");
            liveStore.data = nd; liveStore.subs.forEach(f => f(nd)); } } } catch (e) {}
    }
    setTimeout(tick, 30000); };
  setTimeout(tick, 30000); })();

const DISC = "M8 7c-2 .5-3 1.2-3 1.2S3 12 3 16c1.5 1.6 3.6 1.8 3.6 1.8l.8-1.2M16 7c2 .5 3 1.2 3 1.2s2 3.8 2 7.8c-1.5 1.6-3.6 1.8-3.6 1.8l-.8-1.2M7 16c3 1.6 7 1.6 10 0M9.5 12.5h.01M14.5 12.5h.01";
const PLAY = "M5 4l14 8-14 8z";
const STL = { upcoming: ["UPCOMING", ""], live: ["LIVE", "live"], halftime: ["HALF-TIME", "ht"], ended: ["ENDED", "end"], offline: ["OFFLINE", "end"], fulltime: ["FULL-TIME", "end"] };
const LivePill = ({ s }) => { const [t, c] = STL[s] || STL.upcoming; return html`<span class=${"lp " + c}>${c === "live" && html`<i></i>`}${t}</span>`; };
async function copyLink(u, what) { try { await navigator.clipboard.writeText(u); toast((what || "Link") + " copied"); } catch (e) { toast("Copy blocked — long-press the button to copy the link", true); } }
async function shareLink(u, title) { if (navigator.share) { try { await navigator.share({ title, url: u }); return; } catch (e) { if (e && e.name === "AbortError") return; } } copyLink(u, "Share link"); }
function BCard({ b, big }) {
  const [play, setPlay] = useState(false), yid = ytId(b.url), main = b.channelUrl || b.url || b.invite;
  return html`<article class=${"bc" + (big ? " big" : "") + (["live", "halftime"].includes(b.status) ? " on" : "")}>
    <div class="bch"><span class="bci">${b.icon ? html`<img src=${b.icon} alt="" loading="lazy" onError=${e => e.currentTarget.remove()}/>` : html`<em>${initials(b.server || b.platform)}</em>`}<span class=${"plat " + b.platform}><${Ico} d=${b.platform === "youtube" ? PLAY : b.platform === "discord" ? DISC : I.news}/></span></span>
      <div class="bct"><b>${b.title || b.match || "Match broadcast"}</b><small>${b.server || (b.platform === "youtube" ? "YouTube" : "External stream")}${b.channel ? html` · <span class="vc">🔊 ${b.channel}</span>` : ""}</small></div><${LivePill} s=${b.status}/></div>
    ${b.match && b.title && html`<p class="bcm">${b.match}</p>`}
    ${yid && play && html`<div class="yt"><iframe src=${"https://www.youtube-nocookie.com/embed/" + yid + "?autoplay=1"} title=${b.title || "YouTube stream"} allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen loading="lazy"></iframe></div>`}
    <div class="btns">
      ${b.platform === "discord" && b.channelUrl && html`<a class="btn sm b mag" href=${b.channelUrl} target="_blank" rel="noopener">Watch on Discord</a>`}
      ${b.invite && html`<a class="btn sm o" href=${b.invite} target="_blank" rel="noopener">Join server</a>`}
      ${yid && !play && html`<button class="btn sm mag" onClick=${() => setPlay(true)}>▶ Play here</button>`}
      ${b.url && html`<a class="btn sm o" href=${b.url} target="_blank" rel="noopener">${b.platform === "youtube" ? "Open on YouTube" : "Open stream"}</a>`}
      ${main && html`<button class="btn sm o" onClick=${() => copyLink(main)}>Copy link</button><button class="btn sm o" onClick=${() => shareLink(main, b.title || "Chelsea match broadcast")}>Share</button>`}
    </div>
    ${b.platform === "discord" && html`<p class="hint">You need to be a member of that server and allowed in the voice channel to watch.</p>`}</article>`;
}
function Watch() {
  const s = useLive(), on = s.b.filter(b => b.enabled), live = on.filter(b => ["live", "halftime"].includes(b.status)), up = on.filter(b => b.status === "upcoming"), past = on.filter(b => ["ended", "offline"].includes(b.status));
  return html`<main class="page"><${Hero} sm kick="BROADCAST CENTRE" title="WATCH LIVE"><p>Where to watch our matches — Discord voice-channel streams, YouTube and other approved links. Streams are hosted by the competition or the other team, so the server can change every match.</p><${FFCredit}/><//>
    <${Band} first><${MatchNav} route="watch"/>
      ${!on.length ? html`<${Empty} icon="cal" title="No broadcasts scheduled">When a match is streamed, the server, voice channel and watch links appear here — and on the homepage when it's live.<//>` : html`
        ${live.length > 0 && html`<${H2} t="Live now"/><div class="bcg">${live.map(b => html`<${BCard} key=${b.id} b=${b} big/>`)}</div>`}
        ${up.length > 0 && html`<${H2} t="Upcoming"/><div class="bcg">${up.map(b => html`<${BCard} key=${b.id} b=${b}/>`)}</div>`}
        ${past.length > 0 && html`<details class="past"><summary>Past broadcasts (${past.length})</summary><div class="bcg">${past.map(b => html`<${BCard} key=${b.id} b=${b}/>`)}</div></details>`}`}<//></main>`;
}
const EV = { goal: ["⚽", "Goal"], pen: ["⚽", "Penalty goal"], own: ["⚽", "Own goal"], yellow: ["🟨", "Yellow card"], red: ["🟥", "Red card"], sub: ["⇄", "Substitution"], note: ["•", ""] };
const isGoal = e => ["goal", "pen", "own"].includes(e.type);
function Scoreboard({ L, small }) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => { if (L.status !== "live") return; const id = setInterval(() => setNow(Date.now()), 15000); return () => clearInterval(id); }, [L.status]);
  const k = toDate(L.kickoff), min = L.status === "live" && k && now > k ? Math.min(130, Math.floor((now - k) / 60000)) : null;
  const us = html`<span class="sbt"><${Badge} k="chelsea" tip="" size=${small ? "34px" : "64px"}/><b>${TEAM.name}</b></span>`, them = html`<span class="sbt"><${Badge} x=${L.opponentBadge || L.opponent} tip="" size=${small ? "34px" : "64px"}/><b>${clubName(L.opponent) || "Opponent"}</b></span>`;
  const [a, b] = L.home !== false ? [L.score[0], L.score[1]] : [L.score[1], L.score[0]];
  return html`<div class=${"sb" + (small ? " sm" : "")}>${L.home !== false ? us : them}
    <div class="sbc"><div class="sbs"><span><${Digits} v=${a}/></span><i>–</i><span><${Digits} v=${b}/></span></div><${LivePill} s=${L.status}/>${min != null && html`<small class="muted">${min}' since kick-off</small>`}</div>
    ${L.home !== false ? them : us}</div>`;
}
function MatchCentre({ setJob }) {
  const s = useLive(), L = s.live, ev = sorted(L.events, (a, b) => b.min - a.min), XI = officialL();
  const bc = s.b.filter(b => b.enabled && (b.id === L.broadcast || ["live", "halftime"].includes(b.status)));
  const st = t => ["us", "them"].map(tm => L.events.filter(e => e.team === tm && (Array.isArray(t) ? t.includes(e.type) : e.type === t)).length);
  return html`<main class="page"><${Hero} sm kick="MATCH CENTRE" title=${L.active ? (L.status === "fulltime" ? "FULL-TIME" : "MATCHDAY") : "MATCH CENTRE"}><p>${L.active ? (L.comp || "Live match") + " · updated by club management" : "Live scores, events and streams appear here during matches."}</p><//>
    <${Band} first><${MatchNav} route="live"/>
      ${!L.active ? html`<${Empty} icon="ball" title="No live match right now">The scoreboard, match events and stream links go live here when the next match kicks off.<//><div style=${{ height: "20px" }}></div><${Countdown} setJob=${setJob}/>` : html`
        <div class="panel mcp"><${Scoreboard} L=${L}/></div>
        <div class="mcg">
          <div class="panel pad"><h3>Match events</h3>${ev.length ? html`<ol class="tl">${ev.map((e, i) => html`<li key=${i} class=${e.team + (isGoal(e) ? " g" : "")}><span class="tm">${e.min}'</span><span class="ic">${(EV[e.type] || EV.note)[0]}</span>
              <span><b>${e.type === "sub" ? (e.player + " ⇄ " + (e.out || "")) : (e.player || (e.team === "them" ? clubName(L.opponent) : ""))}</b>${(EV[e.type] || EV.note)[1] && html` <small class="muted">${(EV[e.type] || EV.note)[1]}${e.assist ? " · assist " + e.assist : ""}</small>`}${e.text && html`<br/><small>${e.text}</small>`}</span></li>`)}</ol>` : html`<p class="muted" style=${{ margin: 0 }}>No events recorded yet.</p>`}</div>
          <div class="side">
            ${bc.map(b => html`<${BCard} key=${b.id} b=${b}/>`)}
            <div class="panel pad"><h3>Match stats</h3><p class="hint" style=${{ marginTop: 0 }}>Counted from recorded events</p>
              ${[["Goals", st(["goal", "pen", "own"])], ["Yellow cards", st("yellow")], ["Red cards", st("red")], ["Substitutions", st("sub")]].map(([t, [u, o]]) => html`<div key=${t} class="msr"><b>${u}</b><span>${t}<i style=${{ "--u": u + o ? u / (u + o) * 100 + "%" : "50%" }}></i></span><b>${o}</b></div>`)}</div>
            ${L.potm && html`<div class="panel pad potm"><h3>Player of the match</h3><b>${L.potm}</b></div>`}
            ${XI && html`<div class="panel pad"><h3>Starting 7</h3><p class="muted" style=${{ margin: 0 }}>${XI.f} · ${XI.xi.filter(Boolean).join(", ")}</p><a class="btn sm o" style=${{ marginTop: "12px" }} href="#lineup">View lineup</a></div>`}
          </div></div>
        ${L.report && html`<div class="panel pad" style=${{ marginTop: "16px" }}><h3>Match report</h3><p style=${{ margin: 0, whiteSpace: "pre-line" }}>${L.report}</p></div>`}
        <p class="hint">Scores refresh automatically every 30 seconds while the match is on (the site's host can delay updates by a few minutes).</p>`}<//></main>`;
}
/* homepage takeover banner + cinematic GOAL overlay */
function LiveBanner() {
  const s = useLive(), L = s.live, b = s.b.find(x => x.enabled && ["live", "halftime"].includes(x.status)) || s.b.find(x => x.enabled && x.id === L.broadcast);
  if (!isLive(s) && !(L.active && L.status === "upcoming")) return null;
  return html`<section class=${"lb2" + (isLive(s) ? " on" : "")}><div class="wrap"><span class="lbk">${isLive(s) ? html`<${LivePill} s="live"/>` : html`<span class="lp">MATCHDAY</span>`}</span>
    ${L.active ? html`<${Scoreboard} L=${L} small/>` : html`<b>${b && (b.title || b.match) || "Live broadcast"}</b>`}
    <div class="btns">${b && b.platform === "discord" && b.channelUrl && html`<a class="btn sm b mag" href=${b.channelUrl} target="_blank" rel="noopener">Watch on Discord</a>`}
      ${b && b.url && html`<a class="btn sm o" href=${b.url} target="_blank" rel="noopener">Watch stream</a>`}<a class="btn sm" href=${L.active ? "#live" : "#watch"}>Match centre →</a></div></div></section>`;
}
function GoalWatch() {
  const s = useLive(), prev = useRef(s.live.score[0]), [g, setG] = useState(null);
  useEffect(() => { const L = s.live; if (L.active && L.score[0] > prev.current) { sfx("goal"); const e = sorted(L.events.filter(x => x.team === "us" && isGoal(x)), (a, b) => b.min - a.min)[0]; setG({ e, L, k: Date.now() }); setTimeout(() => setG(null), fxOn() ? 4200 : 2500); } prev.current = L.score[0]; }, [s]);
  if (!g) return null;
  return html`<${Portal}><div class="goal" key=${g.k} onClick=${() => setG(null)} role="alert"><div class="gf"></div><b class="split">${splitTitle("GOAL!")}</b>
    ${g.e && g.e.player && html`<span class="gs">${g.e.player}${g.e.min ? " " + g.e.min + "'" : ""}${g.e.assist ? " · assist " + g.e.assist : ""}</span>`}<div class="gsc">${TEAM.name} ${g.L.score[0]} – ${g.L.score[1]} ${clubName(g.L.opponent)}</div></div><//>`;
}

/* ================= admin: broadcast & live match manager (hidden #match-admin) ================= */
const Fld = ({ l, v, set, ph, err, type }) => html`<label class=${"fl" + (err ? " bad" : "")}><span>${l}</span><input type=${type || "text"} value=${v} placeholder=${ph || ""} onInput=${e => set(e.target.value)}/>${err && html`<small>${err}</small>`}</label>`;
const Sel = ({ l, v, set, opts }) => html`<label class="fl"><span>${l}</span><select value=${v} onChange=${e => set(e.target.value)}>${opts.map(o => html`<option key=${o[0]} value=${o[0]}>${o[1]}</option>`)}</select></label>`;
function MatchAdmin() {
  const pub = () => JSON.parse(JSON.stringify({ b: liveStore.data.b, live: liveStore.data.live }));
  const [d, setD] = useState(() => { try { return JSON.parse(localStorage.getItem("cfc:matchdraft")) || pub(); } catch (e) { return pub(); } });
  const [tab, setTab] = useState("b"), [show, setShow] = useState(false);
  const save = n => { setD(n); try { localStorage.setItem("cfc:matchdraft", JSON.stringify(n)); } catch (e) {} };
  const setB = (i, k, v) => { const b = d.b.map((x, j) => j === i ? { ...x, [k]: v } : x); save({ ...d, b }); };
  const setL = (k, v) => save({ ...d, live: { ...d.live, [k]: v } });
  const move = (i, dir) => { const b = [...d.b], j = i + dir; if (j < 0 || j >= b.length) return; [b[i], b[j]] = [b[j], b[i]]; save({ ...d, b }); };
  const add = () => save({ ...d, b: [...d.b, { id: "b" + Date.now().toString(36), platform: "discord", title: "", server: "", icon: "", channel: "", channelUrl: "", invite: "", url: "", match: "", status: "upcoming", enabled: true }] });
  const del = i => { if (confirm("Delete this broadcast from the draft?")) save({ ...d, b: d.b.filter((_, j) => j !== i) }); };
  const errs = b => ({ channelUrl: okUrl(b.channelUrl, "channel") ? "" : "Must look like https://discord.com/channels/SERVER_ID/CHANNEL_ID", invite: okUrl(b.invite, "invite") ? "" : "Must look like https://discord.gg/CODE", url: okUrl(b.url, "https") ? "" : "Must be an https:// link" });
  const bad = d.b.some(b => Object.values(errs(b)).some(Boolean));
  const L = cleanLive(d.live), addEv = () => setL("events", [...(d.live.events || []), { min: 0, type: "goal", team: "us", player: "", assist: "", out: "", text: "" }]);
  const setEv = (i, k, v) => setL("events", d.live.events.map((e, j) => j === i ? { ...e, [k]: v } : e));
  const code = () => "BROADCASTS: " + JSON.stringify(d.b.map(cleanB).filter(Boolean), null, 2).replace(/\n/g, "\n  ") + ",\n\n  LIVE: " + JSON.stringify(cleanLive(d.live), null, 2).replace(/\n/g, "\n  ") + ",";
  const pl = [["", "—"], ...PLAYERS.map(p => [p.name, p.name])];
  return html`<main class="page"><${Hero} sm kick="ADMIN" title="MATCH & BROADCAST MANAGER"><p>Edit broadcasts and the live match, preview them, then publish by pasting into <b>js/data.js</b> on GitHub. Drafts stay on this device only — visitors see nothing until you publish.</p><//>
    <${Band} first><div class="subnav">${[["b", "Broadcasts"], ["l", "Live match"], ["p", "Publish"]].map(([k, t]) => html`<button key=${k} class="tab" aria-pressed=${tab === k} onClick=${() => setTab(k)}>${t}</button>`)}
      <button class="tab" onClick=${() => { if (confirm("Throw away this draft and reload what is currently published?")) save(pub()); }}>Reset to published</button></div>
    ${tab === "b" && html`<div class="adm">${d.b.map((b, i) => { const e = errs(b);
        return html`<div key=${b.id} class="panel pad adc"><div class="adh"><b>#${i + 1} ${b.title || b.server || "New broadcast"}</b><div class="btns"><button class="btn sm o" onClick=${() => move(i, -1)} aria-label="Move up">↑</button><button class="btn sm o" onClick=${() => move(i, 1)} aria-label="Move down">↓</button><button class="btn sm o" onClick=${() => del(i)}>Delete</button></div></div>
          <div class="fg">
            <${Sel} l="Platform" v=${b.platform} set=${v => setB(i, "platform", v)} opts=${[["discord", "Discord voice channel"], ["youtube", "YouTube"], ["other", "Other link"]]}/>
            <${Sel} l="Status" v=${b.status} set=${v => setB(i, "status", v)} opts=${BST.map(x => [x, STL[x][0]])}/>
            <${Fld} l="Title" v=${b.title} set=${v => setB(i, "title", v)} ph="Chelsea vs Opponent"/>
            <${Fld} l="Match info" v=${b.match} set=${v => setB(i, "match", v)} ph="Chelsea S1 · Week 3"/>
            <${Fld} l="Server name" v=${b.server} set=${v => setB(i, "server", v)} ph="RFL Broadcasts"/>
            <${Fld} l="Server icon (assets/… or https link)" v=${b.icon} set=${v => setB(i, "icon", v)}/>
            <${Fld} l="Voice channel name" v=${b.channel} set=${v => setB(i, "channel", v)} ph="Match Stream 1"/>
            <${Fld} l="Voice channel URL" v=${b.channelUrl} set=${v => setB(i, "channelUrl", v.trim())} ph="https://discord.com/channels/…/…" err=${e.channelUrl}/>
            <${Fld} l="Server invite (only one you may share)" v=${b.invite} set=${v => setB(i, "invite", v.trim())} ph="https://discord.gg/…" err=${e.invite}/>
            <${Fld} l="Stream URL (YouTube / other)" v=${b.url} set=${v => setB(i, "url", v.trim())} ph="https://youtube.com/watch?v=…" err=${e.url}/>
          </div>
          <label class="chk"><input type="checkbox" checked=${b.enabled} onChange=${e => setB(i, "enabled", e.target.checked)}/> Show on the website</label>
          <div class="prevw"><small class="muted">Preview</small><${BCard} b=${cleanB(b, i)}/></div></div>`; })}
      <button class="btn mag" onClick=${add}>+ Add broadcast</button></div>`}
    ${tab === "l" && html`<div class="adm"><div class="panel pad adc">
        <label class="chk"><input type="checkbox" checked=${d.live.active} onChange=${e => setL("active", e.target.checked)}/> Match is on (shows the match centre & homepage takeover)</label>
        <div class="fg">
          <${Fld} l="Opponent" v=${d.live.opponent} set=${v => setL("opponent", v)} ph="Club name or CLUBS key"/>
          <${Fld} l="Opponent badge (CLUBS key or assets/ path)" v=${d.live.opponentBadge} set=${v => setL("opponentBadge", v)}/>
          <${Fld} l="Competition" v=${d.live.comp} set=${v => setL("comp", v)} ph="Chelsea S1"/>
          <${Fld} l="Kick-off (with timezone)" v=${d.live.kickoff} set=${v => setL("kickoff", v)} ph="2027-01-10T20:00:00-05:00"/>
          <${Sel} l="Home / away" v=${d.live.home === false ? "a" : "h"} set=${v => setL("home", v === "h")} opts=${[["h", "Home"], ["a", "Away"]]}/>
          <${Sel} l="Status" v=${d.live.status} set=${v => setL("status", v)} opts=${LST.map(x => [x, STL[x][0]])}/>
          <${Sel} l="Broadcast" v=${d.live.broadcast} set=${v => setL("broadcast", v)} opts=${[["", "—"], ...d.b.map(b => [b.id, b.title || b.server || b.id])]}/>
          <${Sel} l="Player of the match" v=${d.live.potm} set=${v => setL("potm", v)} opts=${pl}/>
        </div>
        <div class="scorec">${[0, 1].map(i => html`<div key=${i}><span>${i ? (clubName(d.live.opponent) || "Opponent") : TEAM.name}</span><div class="btns"><button class="btn sm o" onClick=${() => setL("score", L.score.map((x, j) => j === i ? Math.max(0, x - 1) : x))} aria-label="Minus one">−</button><b>${L.score[i]}</b><button class="btn sm" onClick=${() => setL("score", L.score.map((x, j) => j === i ? x + 1 : x))} aria-label="Plus one">+</button></div></div>`)}</div>
        <h3 style=${{ marginTop: "18px" }}>Events</h3>
        ${(d.live.events || []).map((e, i) => html`<div key=${i} class="evr">
          <input type="number" min="0" max="200" value=${e.min} onInput=${x => setEv(i, "min", x.target.value)} aria-label="Minute"/>
          <select value=${e.type} onChange=${x => setEv(i, "type", x.target.value)} aria-label="Event type">${Object.keys(EV).map(k => html`<option key=${k} value=${k}>${EV[k][1] || "Note"}</option>`)}</select>
          <select value=${e.team} onChange=${x => setEv(i, "team", x.target.value)} aria-label="Team"><option value="us">${TEAM.name}</option><option value="them">Opponent</option></select>
          ${e.team === "us" ? html`<select value=${e.player} onChange=${x => setEv(i, "player", x.target.value)} aria-label="Player">${pl.map(o => html`<option key=${o[0]} value=${o[0]}>${o[1]}</option>`)}</select>` : html`<input value=${e.player} onInput=${x => setEv(i, "player", x.target.value)} placeholder="Player" aria-label="Player"/>`}
          ${isGoal(e) && e.team === "us" && html`<select value=${e.assist} onChange=${x => setEv(i, "assist", x.target.value)} aria-label="Assist">${pl.map(o => html`<option key=${o[0]} value=${o[0]}>${o[0] ? "assist " + o[1] : "no assist"}</option>`)}</select>`}
          ${e.type === "sub" && html`<input value=${e.out} onInput=${x => setEv(i, "out", x.target.value)} placeholder="Player off" aria-label="Player off"/>`}
          <input value=${e.text} onInput=${x => setEv(i, "text", x.target.value)} placeholder="Commentary (optional)" aria-label="Commentary"/>
          <button class="btn sm o" onClick=${() => setL("events", d.live.events.filter((_, j) => j !== i))} aria-label="Remove event">✕</button></div>`)}
        <button class="btn sm mag" onClick=${addEv}>+ Add event</button>
        <label class="fl" style=${{ marginTop: "16px" }}><span>Match report</span><textarea value=${d.live.report} onInput=${e => setL("report", e.target.value)} rows="4"></textarea></label>
        <div class="prevw"><small class="muted">Preview</small><${Scoreboard} L=${L}/></div></div></div>`}
    ${tab === "p" && html`<div class="panel pad adc"><${DraftMode} what="the live match and broadcasts"/>
        <div class="btns" style=${{ marginBottom: "12px" }}><${PublishBtn} roles=${["owner", "manager", "editor", "commentator"]} label="Publish live match" summary=${`${L.active ? "LIVE · " + L.opponent + " " + L.score.join("–") : "No match live"} · ${L.events.length} event(s)`}
            run=${s => adminAuth.publish("cfc_site", { key: "live", updated_by: s.user, updated_at: new Date().toISOString(), data: cleanLive(d.live) }, "publish live match")}/>
          <${PublishBtn} roles=${["owner", "manager", "editor", "media", "commentator"]} label="Publish broadcasts" summary=${`${d.b.map(cleanB).filter(Boolean).length} valid broadcast link(s); removed ones are taken down`}
            run=${async s => { const list = d.b.map(cleanB).filter(b => b && !String(b.id).startsWith("ff-"));
              for (const b of list) await adminAuth.rest("POST", "ff_broadcasts", { key: "site-" + b.id, label: b.title || null, voice_url: b.channelUrl || null, invite: b.invite || null, youtube: b.platform === "youtube" ? b.url || null : null, platform: b.platform === "youtube" ? "YouTube" : "Discord", status: b.status === "live" ? "live" : b.status === "ended" ? "ended" : "scheduled", enabled: b.enabled !== false, home: null, away: null });
              const keep = list.map(b => "site-" + b.id).join(","); await adminAuth.rest("DELETE", "ff_broadcasts", null, `?key=like.site-*${keep ? `&key=not.in.(${keep})` : ""}`);
              adminAuth.rest("POST", "cfc_audit", { username: s.user, action: "publish broadcasts", details: { count: list.length } }).catch(() => {}); ffSync.hash = ""; ffRefresh(); }}/></div>
        <p class="muted small" style=${{ margin: "0 0 10px" }}>Or publish through GitHub:</p>
        <ol class="req"><li>Press <b>Copy for data.js</b>.</li><li>Open <b>data.js on GitHub</b> and replace the whole <code>BROADCASTS: […],</code> and <code>LIVE: {…},</code> blocks with what you copied.</li><li>Commit. Visitors with the site open pick it up within a few minutes.</li></ol>
        ${bad && html`<p style=${{ color: "#ff8a97" }}>Some links are invalid — they will be left out until fixed.</p>`}
        <div class="btns"><button class="btn mag" onClick=${async () => { try { await navigator.clipboard.writeText(code()); toast("Copied — paste it into data.js"); } catch (e) { setShow(true); toast("Copy blocked — select the code below", true); } }}>Copy for data.js</button>
          <a class="btn o" href=${REPO + "/edit/main/js/data.js"} target="_blank" rel="noopener">Open data.js on GitHub</a><button class="btn o" onClick=${() => setShow(!show)}>${show ? "Hide code" : "Show code"}</button></div>
        ${show && html`<pre class="code" style=${{ marginTop: "12px", maxHeight: "50vh" }}>${code()}</pre>`}</div>`}
    <//></main>`;
}

/* ================= app ================= */
function Toast() {
  const [m, setM] = useState(null), [n, setN] = useState(0), t = useRef();
  useEffect(() => { toastFn = (x, e) => { setM({ x, e }); setN(c => c + 1); clearTimeout(t.current); t.current = setTimeout(() => setM(null), 2600); }; }, []);
  return m && html`<div class=${"toast" + (m.e ? " err" : "")} key=${n} role=${m.e ? "alert" : "status"}><span class="tk" aria-hidden="true">${m.e ? "!" : "✓"}</span>${m.x}</div>`;
}
/* once-per-session cinematic intro (skippable) */
function Intro({ done }) {
  useEffect(() => sfx("intro"), []);
  const [out, setOut] = useState(false), fin = useRef(false);
  const finish = () => { if (fin.current) return; fin.current = true; try { sessionStorage.setItem("cfc:intro", "1"); } catch (e) {} setOut(true); document.documentElement.classList.remove("intro-on"); setTimeout(done, 700); };
  useEffect(() => { const t = setTimeout(finish, 4200); const k = e => ["Escape", "Enter", " "].includes(e.key) && finish(); addEventListener("keydown", k); return () => { clearTimeout(t); removeEventListener("keydown", k); }; }, []);
  const squad = PLAYERS.filter(p => p.photo).slice(0, 9);
  return html`<div class=${"intro v2" + (out ? " out" : "")} onClick=${finish} role="dialog" aria-label=${TEAM.name + " intro"}>
    <div class="ibg" aria-hidden="true"></div><div class="irays" aria-hidden="true"></div><div class="idust" aria-hidden="true"></div>
    <div class="idoor l" aria-hidden="true"></div><div class="idoor r" aria-hidden="true"></div>
    <div class="fl l"></div><div class="fl r"></div>
    <div class="ilamps l">${[0, 1, 2, 3].map(i => html`<i key=${i} style=${{ "--i": i }}></i>`)}</div><div class="ilamps r">${[0, 1, 2, 3].map(i => html`<i key=${i} style=${{ "--i": i }}></i>`)}</div>
    <div class="ic"><span class="halo"></span><span class="shock"></span><span class="shock s2"></span><img src=${TEAM.logo} alt=""/></div>
    <div class="it" aria-label=${TEAM.name}>${[...TEAM.name.toUpperCase()].map((c, i) => html`<span key=${i} style=${{ "--i": i }}>${c}</span>`)}</div>
    <div class="is">${(TEAM.season ? TEAM.season + " · " : "") + TEAM.tagline.toUpperCase()}</div>
    <div class="isq" aria-hidden="true">${squad.map((p, i) => html`<img key=${p.name} src=${p.photo} alt="" style=${{ "--i": i, "--n": squad.length }}/>`)}</div>
    <div class="ibar" aria-hidden="true"><i></i></div>
    <button class="skip" onClick=${e => { e.stopPropagation(); finish(); }}>Skip intro ›</button></div>`;
}
/* Ctrl+K quick search + back to top */
const PAGES = [["fan", "Fan profile & membership"], ["vote", "Fan votes"], ["predict", "Match predictions"], ["manage", "Management dashboard"], ["stadium", "Stadium tour (3D)"], ["kits", "Kit showroom"], ["hq", "Club headquarters"], ["dressing-room", "Virtual dressing room"], ["games", "Minigames"], ["cards", "Collectible cards"], ["yearbook", "Yearbook"], ["wrapped", "Season Wrapped"], ["seasons", "Season archives"], ["history", "Club museum & history"], ["trophies", "Trophy cabinet"], ["hall-of-fame", "Hall of Fame"], ["awards", "Awards centre"], ["tv", "Chelsea TV"], ["social", "Social hub"], ["calendar", "Match calendar"], ["conflicts", "Schedule conflicts"], ["scouting", "Scouting centre"], ["competitions", "Competitions"], ["broadcast-studio", "Broadcast studio"], ["matchpass", "Matchday pass"], ["programme", "Match programme"], ["replays", "Replay centre"], ["reports", "Match reports"], ["home", "Home"], ["roster", "Roster"], ["lineup", "Starting 7"], ["depth", "Depth chart"], ["emergency", "Emergency lineup"], ["chemistry", "Squad chemistry"], ["network", "Club & league network"], ["compare", "Compare players"], ["analytics", "Analytics"], ["fantasy", "Fantasy Chelsea"], ["tactics", "Tactical lab"], ["live", "Match centre"], ["watch", "Watch live"], ["fixtures", "Fixtures"], ["results", "Results"], ["table", "League table"], ["stats", "Stats"], ["transfers", "Transfers"], ["news", "News"], ["studio", "Creative studio"], ["radio", "Chelsea Radio"], ["management", "Management"], ["about", "About Us"], ["recruitment", "Join the club"]];
function CmdK() {
  const [open, setOpen] = useState(false), [q, setQ] = useState(""), [i, setI] = useState(0), inp = useRef(), ret = useRef(null);
  useEffect(() => { const k = e => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setOpen(o => { if (!o) ret.current = document.activeElement; return !o; }); } else if (e.key === "/" && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName) && !document.activeElement.isContentEditable) { e.preventDefault(); ret.current = document.activeElement; setOpen(true); } };
    const o = () => { ret.current = document.activeElement; setOpen(true); };
    addEventListener("keydown", k); addEventListener("cfc:search", o); return () => { removeEventListener("keydown", k); removeEventListener("cfc:search", o); }; }, []);
  useEffect(() => { if (open) { setQ(""); setI(0); setTimeout(() => inp.current && inp.current.focus(), 0); } else if (ret.current && ret.current.focus) ret.current.focus(); }, [open]);
  const s = q.trim().toLowerCase();
  const items = [...PLAYERS.map(p => ({ t: p.name, d: (POS[p.pos] || {}).one || p.pos, h: slug(p.name), img: p.photo })), ...PAGES.map(([h, t]) => ({ t, d: "Page", h }))]
    .filter(x => !s || x.t.toLowerCase().includes(s) || x.d.toLowerCase().includes(s)).slice(0, 9);
  const pick = x => { if (!x) return; location.hash = x.h; ret.current = null; setOpen(false); };
  if (!open) return null;
  return html`<${Portal}><div class="cmdk-bg" onPointerDown=${e => e.target === e.currentTarget && setOpen(false)}>
    <div class="cmdk" role="dialog" aria-modal="true" aria-label="Search">
      <input ref=${inp} value=${q} placeholder="Search players and pages…" aria-label="Search players and pages" role="combobox" aria-expanded="true" aria-controls="cmdk-list" aria-activedescendant=${items[i] ? "cmdk-" + i : undefined}
        onInput=${e => { setQ(e.target.value); setI(0); }} onKeyDown=${e => { if (e.key === "Escape") setOpen(false); else if (e.key === "ArrowDown") { e.preventDefault(); setI(v => Math.min(v + 1, items.length - 1)); } else if (e.key === "ArrowUp") { e.preventDefault(); setI(v => Math.max(v - 1, 0)); } else if (e.key === "Enter") pick(items[i]); }}/>
      <ul id="cmdk-list" role="listbox">${items.length ? items.map((x, n) => html`<li key=${x.h} id=${"cmdk-" + n} role="option" aria-selected=${n === i} class=${n === i ? "on" : ""} onPointerEnter=${() => setI(n)} onClick=${() => pick(x)}>
        ${x.img ? html`<img src=${x.img} alt=""/>` : html`<span class="ci">↗</span>`}<b>${x.t}</b><small>${x.d}</small></li>`) : html`<li class="none">No matches for “${q}”</li>`}</ul>
      <div class="cmdk-f"><span><kbd>↑</kbd><kbd>↓</kbd> move</span><span><kbd>Enter</kbd> open</span><span><kbd>Esc</kbd> close</span></div></div></div><//>`;
}
function ToTop() {
  const [on, setOn] = useState(false);
  useEffect(() => { let r = 0; const f = () => { if (r) return; r = requestAnimationFrame(() => { r = 0; setOn(scrollY > 900); }); }; addEventListener("scroll", f, { passive: true }); f(); return () => removeEventListener("scroll", f); }, []);
  return html`<button class=${"totop" + (on ? " on" : "")} aria-label="Back to top" tabIndex=${on ? 0 : -1} onClick=${() => scrollTo({ top: 0, behavior: fxOn() ? "smooth" : "auto" })}>↑</button>`;
}
/* ================= FootyFlow (lazy-loaded product section, js/footyflow.js) ================= */
window.CFC_PAGES = window.CFC_PAGES || {};
function HubLoader(props) { // loads js/hub-<name>.js the first time one of its pages opens
  const file = HUB_OF[props.route], [ok, setOk] = useState(!!window.CFC_PAGES[props.route]), [err, setErr] = useState(false);
  useEffect(() => { if (ok) return; const id = "hub-" + file; let s = document.getElementById(id);
    if (!s) { s = document.createElement("script"); s.id = id; s.src = `js/hub-${file}.js?v=${HUB_V}`; document.body.appendChild(s); }
    const done = () => window.CFC_PAGES[props.route] ? setOk(true) : setErr(true); s.addEventListener("load", done); s.addEventListener("error", () => setErr(true));
    if (window.CFC_PAGES[props.route]) setOk(true); return () => s.removeEventListener("load", done); }, [props.route]);
  if (err) return html`<main class="page"><${Band} first><p class="muted">This page couldn't load. Check your connection and refresh.</p><//></main>`;
  const P = window.CFC_PAGES[props.route]; return ok && P ? html`<${P} ...${props}/>` : html`<main class="page ffload" aria-busy="true"><div class="ffspin"></div></main>`;
}
// warm a page's code before it's opened: on touch/hover of a link, and the most-visited sections shortly after load (no blank spinner on tap)
const warmHub = r => { const f = HUB_OF[r]; if (!f || document.getElementById("hub-" + f)) return; const s = document.createElement("script"); s.id = "hub-" + f; s.src = `js/hub-${f}.js?v=${HUB_V}`; document.body.appendChild(s); };
["pointerover", "touchstart"].forEach(t => addEventListener(t, e => { const a = e.target.closest && e.target.closest('a[href^="#"]'); if (a) warmHub(a.getAttribute("href").slice(1).split("~")[0]); }, { passive: true }));
addEventListener("load", () => setTimeout(() => ["depth", "social"].forEach(warmHub), 4000));
const HUB_V = "202612201951";
function FFLoader(props) {
  const [ok, setOk] = useState(!!window.FootyFlow), [err, setErr] = useState(false);
  useEffect(() => { if (ok) return; let s = document.getElementById("ff-js");
    if (!s) { s = document.createElement("script"); s.id = "ff-js"; s.src = "js/footyflow.js?v=1"; document.body.appendChild(s); }
    const done = () => window.FootyFlow ? setOk(true) : setErr(true); s.addEventListener("load", done); s.addEventListener("error", () => setErr(true));
    return () => s.removeEventListener("load", done); }, []);
  if (err) return html`<main class="page"><${Band} first><p class="muted">FootyFlow couldn't load. Check your connection and refresh.</p><//></main>`;
  return ok ? html`<${window.FootyFlow} ...${props}/>` : html`<main class="page ffload" aria-busy="true"><div class="ffspin"></div></main>`;
}
/* ================= FootyFlow website sync =================
   Reads PUBLIC tables with the anon key (read-only by Supabase RLS) every 60 s and whenever the tab comes back.
   Each refresh rebuilds the merged lists from the original data.js values, so corrections and removals apply cleanly.
   Rules: data.js stays the source for avatars, positions, numbers and anything typed by hand. FootyFlow only adds
   official registrations, removes officially released players (they move to former players, history kept), adds
   affiliation badges, suspensions, standings (if none typed), fixtures/results/transfers/news and broadcasts. */
const sbCfg = () => { const c = TEAM.footyflow || {}; return /^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(c.url || "") && c.anonKey ? c : null; };
const BASE = { PLAYERS: PLAYERS.map(p => ({ ...p, clubs: [...p.clubs], former: [...p.former] })), FIXTURES: [...FIXTURES], RESULTS: [...RESULTS], TRANSFERS: [...TRANSFERS], STANDINGS: [...STANDINGS], NEWS: [...NEWS], B: null, LINEUP: D.LINEUP, LIVE: D.LIVE };
/* Sections management can edit online (Supabase cfc_content, migration 003). A published section replaces the
   js/data.js copy; if it's removed online, the data.js copy comes back. key → [data.js name, expected type] */
const CONTENT = { news: ["NEWS", "array"], fixtures: ["FIXTURES", "array"], results: ["RESULTS", "array"], transfers: ["TRANSFERS", "array"], standings: ["STANDINGS", "array"],
  competitions: ["COMPETITIONS", "array"], training: ["TRAINING", "array"], staff: ["STAFF", "array"], recruitment: ["RECRUITMENT", "object"], other_fixtures: ["OTHER_FIXTURES", "array"], scouting: ["SCOUTING", "array"], shortlist: ["SHORTLIST", "array"], free_agents: ["FREE_AGENTS", "array"],
  media: ["MEDIA", "array"], awards: ["AWARDS", "array"], trophies: ["TROPHIES", "array"], objectives: ["OBJECTIVES", "array"], hall_of_fame: ["HALL_OF_FAME", "array"], social: ["SOCIAL", "array"],
  kits: ["KITS", "array"], seasons: ["SEASONS", "array"], trivia: ["TRIVIA", "array"], relationships: ["RELATIONSHIPS", "array"], reports: ["REPORTS", "array"], history: ["HISTORY", "object"], lineup_plans: ["TACTIC_PLANS", "array"] };
if (!Array.isArray(D.TACTIC_PLANS)) D.TACTIC_PLANS = []; // club-shared tactical plans (Control Centre → Tactical plans)
const ORIG = Object.fromEntries(Object.values(CONTENT).map(([k]) => [k, Array.isArray(D[k]) ? D[k].map(x => x) : D[k] && typeof D[k] === "object" ? JSON.parse(JSON.stringify(D[k])) : D[k]]));
const FORMER = []; // players FootyFlow saw officially released (profiles still work)
const NEW_SIGNINGS = []; // official signings not yet given a profile in data.js
const ffSync = { on: false, n: 0, subs: new Set(), err: null, at: null, hash: "", last: {}, busy: null, again: false };
const replaceAll = (arr, items) => { arr.length = 0; arr.push(...items); };
async function sbGet(t, q) { const c = sbCfg(); const r = await fetch(`${c.url}/rest/v1/${t}?${q}`, { headers: { apikey: c.anonKey, Authorization: "Bearer " + (adminAuth.token() || c.anonKey) }, cache: "no-store" }); if (!r.ok) throw new Error(`${t} ${r.status}`); return r.json(); }
/* ---------- online appearance / radio / feature switches (Control Centre) ---------- */
const TEAM0 = { tagline: TEAM.tagline, season: TEAM.season, logo: TEAM.logo, discord: TEAM.discord }, TITLE0 = document.title;
let APPEAR = null, PREVIEW = null;
const appearOk = v => typeof v === "string" && /^(assets\/[\w./-]+|https:\/\/[^\s"'<>]+)$/.test(v);
function applyAppearance(a, preview) {
  if (!preview) APPEAR = a; const x = preview ? a : (PREVIEW || a) || {};
  TEAM.tagline = x.tagline && x.tagline.length <= 40 ? x.tagline : TEAM0.tagline; TEAM.season = x.season && x.season.length <= 30 ? x.season : TEAM0.season;
  TEAM.logo = appearOk(x.logo) ? x.logo : TEAM0.logo; TEAM.discord = /^https:\/\/(discord\.gg|discord\.com\/invite)\/[A-Za-z0-9-]+$/.test(x.discord || "") ? x.discord : TEAM0.discord;
  TEAM.footerText = typeof x.footerText === "string" ? x.footerText.slice(0, 300) : ""; document.title = x.siteTitle && x.siteTitle.length <= 80 ? x.siteTitle : TITLE0;
  const fav = document.querySelector("link[rel~=icon]"); if (fav && appearOk(x.favicon)) fav.href = x.favicon;
  HOME_HIDE.clear(); (Array.isArray(x.hideHome) ? x.hideHome : []).forEach(k => HOME_HIDE.add(k));
  NAV_HIDE.clear(); (Array.isArray(x.hideNav) ? x.hideNav : []).filter(k => k !== "home").forEach(k => NAV_HIDE.add(k));
  for (const k in NAV_LABEL) delete NAV_LABEL[k]; Object.entries(x.navLabels && typeof x.navLabels === "object" ? x.navLabels : {}).forEach(([k, v]) => { if (typeof v === "string" && v.trim() && v.length <= 24) NAV_LABEL[k] = v.trim(); });
  const bg = SITE_BG[x.background] || (appearOk(x.background) ? x.background : ""); document.documentElement.style.setProperty("--sitebg", bg ? `url("${new URL(bg, location.href).href}")` : "none"); // absolute: a relative url() in a CSS variable resolves against the stylesheet document.documentElement.dataset.sitebg = bg ? "on" : "off"; FEATURED.length = 0; (Array.isArray(x.featured) ? x.featured : []).forEach(n => FEATURED.push(n));
  try { if (!localStorage.getItem(GFX_KEY) && (x.defaultTheme && THEMES[x.defaultTheme] || /^#[0-9a-f]{6}$/i.test(x.accent || "") || x.lighting === false)) applyGfx({ ...getGfx(), ...(THEMES[x.defaultTheme] ? { theme: x.defaultTheme } : {}), ...(/^#[0-9a-f]{6}$/i.test(x.accent || "") ? { accent: x.accent } : {}), ...(x.lighting === false ? { lights: false } : {}) });
    else if (preview || PREVIEW === null) applyGfx(); if (!localStorage.getItem(FX_KEY) && ["reduced", "off"].includes(x.defaultFx)) applyFx(x.defaultFx); } catch (e) {}
  dispatchEvent(new Event("cfc:appearance"));
}
const previewAppearance = a => { PREVIEW = a; applyAppearance(a || APPEAR || {}, !!a); };
const HOME_HIDE = new Set(), FEATURED = [], NAV_HIDE = new Set(), NAV_LABEL = {};
const SITE_BG = { night: "assets/blender/night-stadium.webp", pano: "assets/blender/stadium-pano.webp", pitch: "assets/blender/pitch.webp", dressing: "assets/blender/dressing-room.webp" }; // Blender renders
const SOUNDTRACK_BASE = window.SOUNDTRACK ? JSON.parse(JSON.stringify(window.SOUNDTRACK)) : null; window.SOUNDTRACK_BASE = SOUNDTRACK_BASE;
function applyRadio(r) { const ST = window.SOUNDTRACK; if (!ST || !SOUNDTRACK_BASE) return;
  const src = r && Array.isArray(r.playlists) && r.playlists.length ? r.playlists.filter(p => p && /^[a-z0-9-]{2,24}$/.test(p.id) && Array.isArray(p.tracks)).map(p => ({ ...p, tracks: p.tracks.filter(t => t && t.title && /^[\w-]{11}$/.test(t.youtube || "")) })) : SOUNDTRACK_BASE.playlists;
  if (JSON.stringify(src) !== JSON.stringify(ST.playlists)) { ST.playlists.length = 0; ST.playlists.push(...JSON.parse(JSON.stringify(src))); }
  window.CFC_SFX_OFF = new Set(r && Array.isArray(r.disabledSfx) ? r.disabledSfx : []); }
const FEAT = {}; const featureOn = k => FEAT[k] !== false;
const FEAT_ROUTES = { voting: ["vote"], predictions: ["predict"], minigames: ["games"], dressing_room: ["dressing-room"], recruitment: [], public_stats: ["stats", "analytics", "compare"], broadcasts: ["watch"] };
function applyFeatures(rows) { const before = JSON.stringify(FEAT); for (const k in FEAT) delete FEAT[k]; (rows || []).forEach(r => { FEAT[r.key] = !!r.enabled; });
  document.documentElement.dataset.radio = featureOn("radio") ? "on" : "off"; if (!featureOn("advanced_fx") && document.documentElement.dataset.fx === "full") applyFx("reduced");
  if (JSON.stringify(FEAT) !== before) dispatchEvent(new Event("cfc:features")); }
const routeOff = r => Object.entries(FEAT_ROUTES).some(([k, rs]) => !featureOn(k) && rs.includes(r)) || (!featureOn("footyflow") && /^ff(-|$)/.test(r));
function ffMerge(T) {
  const us = TEAM.name.toLowerCase(), low = s => String(s || "").toLowerCase();
  // online-edited sections first (the arrays merged below then build on them)
  const CT = {}; for (const r of T.content || []) { const c = CONTENT[r.key]; if (r.status !== "published" || (r.publish_at && new Date(r.publish_at) > Date.now())) continue; /* signed-in editors can read drafts; the site never shows them */ if (c && (c[1] === "array" ? Array.isArray(r.data) : r.data && typeof r.data === "object" && !Array.isArray(r.data))) CT[c[0]] = r.data; }
  { const rr = (T.content || []).find(r => r.key === "roster" && r.status === "published" && !(r.publish_at && new Date(r.publish_at) > Date.now())); CT.__roster = rr && rr.data && !Array.isArray(rr.data) ? rr.data : {}; }
  { const sr = (T.content || []).find(r => r.key === "stats" && r.status === "published" && !(r.publish_at && new Date(r.publish_at) > Date.now())); CT.__stats = sr && sr.data && !Array.isArray(sr.data) ? sr.data : {}; }
  for (const [k] of Object.values(CONTENT)) { const v = CT[k] !== undefined ? CT[k] : ORIG[k];
    if (Array.isArray(D[k]) && Array.isArray(v)) { if (BASE[k]) replaceAll(BASE[k], v); else replaceAll(D[k], v); }
    else if (D[k] && v && typeof D[k] === "object" && typeof v === "object" && !Array.isArray(v)) { for (const x in D[k]) delete D[k][x]; Object.assign(D[k], JSON.parse(JSON.stringify(v))); } else D[k] = v; }
  const keyOf = n => (Object.entries(CLUBS).find(([k, c]) => k === low(n) || low(c.name) === low(n)) || [null])[0];
  const side = r => low(r.home) === us ? true : low(r.away) === us ? false : null;
  // players: start from data.js every time
  const ps = BASE.PLAYERS.map(p => ({ ...p, clubs: [...p.clubs], former: [...p.former], ffSusp: null, ffLeft: null }));
  const byLow = Object.fromEntries(ps.map(p => [low(p.name), p]));
  FORMER.length = 0; NEW_SIGNINGS.length = 0;
  for (const r of T.players) { const p = byLow[low(r.username)];
    if (r.on_roster && !p) { const n = { name: r.username, pos: "TBC", clubs: [], former: [], incomplete: true, joined: r.joined_at, ffSusp: null, ffLeft: null };
      NEW_SIGNINGS.push(n); ps.push(n); byLow[low(n.name)] = n; }
    else if (r.on_roster && p) p.ffLeft = null; // re-signed after a release
    if (!r.on_roster && p && !p.keep && r.left_at) p.ffLeft = r.left_at; }
  for (const a of T.affiliations) { const p = byLow[low(a.player)]; if (!p) continue;
    const lg = keyOf(a.league_id) || keyOf(a.league_name), club = keyOf(a.club);
    if (a.status === "current" && club && lg) for (const k of p.clubs.filter(k => k !== club && (CLUBS[k] || {}).league === lg)) { p.clubs = p.clubs.filter(x => x !== k); if (!p.former.includes(k)) p.former.push(k); }
    for (const k of [club, lg].filter(k => k && k !== "chelsea")) {
      if (a.status === "current") { if (!p.clubs.includes(k)) p.clubs.push(k); p.former = p.former.filter(x => x !== k); }
      else if (k === club) { p.clubs = p.clubs.filter(x => x !== k); if (!p.former.includes(k)) p.former.push(k); }
      else if (!p.clubs.includes(k) && !p.former.includes(k)) p.former.push(k); }
    if (a.status === "current" && a.previous_club) { const k = keyOf(a.previous_club); if (k && k !== "chelsea" && !p.clubs.includes(k) && !p.former.includes(k)) p.former.push(k); } }
  for (const s of T.suspensions) { const p = byLow[low(s.player)]; if (p && s.active) p.ffSusp = s.length || "suspended"; }
  // online roster / stats editor (cfc_content "roster"): per-player field overrides, only known fields, only existing players
  const RO = CT.__roster || {};
  for (const n of Array.isArray(RO.__add) ? RO.__add : []) { // confirmed roster records added from the Control Centre
    if (!n || typeof n.name !== "string" || !/^[A-Za-z0-9_ .-]{2,24}$/.test(n.name) || byLow[low(n.name)]) continue;
    const x = { name: n.name, pos: POS[n.pos] && n.pos !== "TBC" ? n.pos : "TBC", clubs: [], former: [], added: true, ffSusp: null, ffLeft: null }; ps.push(x); byLow[low(x.name)] = x; }
  const ck = a => Array.isArray(a) ? a.filter(k => CLUBS[k] && k !== "chelsea").slice(0, 12) : null;
  for (const p of ps) { const o = RO[low(p.name)]; if (!o || typeof o !== "object") continue;
    if (ck(o.clubs)) p.clubs = ck(o.clubs); if (ck(o.former)) p.former = ck(o.former);
    if (Array.isArray(o.achievements)) p.achievements = o.achievements.filter(x => typeof x === "string").map(x => x.slice(0, 120)).slice(0, 30);
    if (typeof o.bio === "string") p.bio = o.bio.slice(0, 1000);
    if (Array.isArray(o.timeline)) p.timeline = o.timeline.filter(x => x && typeof x.text === "string" && /^\d{4}-\d\d-\d\d$/.test(x.date)).map(x => ({ date: x.date, text: x.text.slice(0, 160) })).slice(0, 50);
    if (o.archived === true && !p.ffLeft) p.ffLeft = "archived";
    if (POS[o.pos] && o.pos !== "TBC") p.pos = o.pos; if (o.number === null || (Number.isInteger(o.number) && o.number >= 0 && o.number <= 99)) p.number = o.number;
    if (typeof o.photo === "string" && /^(assets\/[\w./-]+|https:\/\/[^\s"'<>]+)?$/.test(o.photo) && o.photo) p.photo = o.photo; if (Array.isArray(o.secondary)) p.secondary = o.secondary.filter(x => POS[x]);
    if (typeof o.available === "boolean") p.available = o.available; if (typeof o.availabilityNote === "string") p.availabilityNote = o.availabilityNote.slice(0, 120);
    if (o.stats && typeof o.stats === "object") p.stats = Object.fromEntries(KEYS.map(([k]) => [k, o.stats[k]]).filter(([, v]) => Number.isInteger(v) && v >= 0 && v < 10000)); }
  for (const p of ps) { const o = (CT.__stats || {})[low(p.name)]; if (o && typeof o === "object") p.stats = { ...(p.stats || {}), ...Object.fromEntries(KEYS.map(([k]) => [k, o[k]]).filter(([, v]) => Number.isInteger(v) && v >= 0 && v < 10000)) }; }
  replaceAll(PLAYERS, ps.filter(p => !p.ffLeft)); FORMER.push(...ps.filter(p => p.ffLeft));
  { const pub = k => { const r = (T.content || []).find(x => x.key === k && x.status === "published" && !(x.publish_at && new Date(x.publish_at) > Date.now())); return r && r.data && typeof r.data === "object" && !Array.isArray(r.data) ? r.data : null; };
    applyAppearance(pub("appearance")); applyRadio(pub("radio")); applyFeatures(T.features); }
  for (const k in byName) delete byName[k]; ps.forEach(p => byName[p.name] = p);
  // matches: FootyFlow rows are keyed, so reschedules/corrections replace instead of duplicating
  const fx = [...BASE.FIXTURES];
  for (const f of T.fixtures) { const h = side(f); if (h === null || !f.kickoff || f.status === "played") continue; const opp = keyOf(h ? f.away : f.home) || (h ? f.away : f.home);
    const day = f.kickoff.slice(0, 10); if (fx.some(x => !x.ff && x.opponent === opp && String(x.kickoff).slice(0, 10) === day)) continue;
    fx.push({ kickoff: f.kickoff, opponent: opp, comp: f.league_name || "", home: h, status: f.status === "postponed" ? "postponed" : "confirmed", ff: f.key }); }
  const names = new Set(ps.map(p => low(p.name))), rs = [...BASE.RESULTS];
  for (const r of T.results) { const h = side(r); if (h === null) continue; const opp = keyOf(h ? r.away : r.home) || (h ? r.away : r.home), date = String(r.played_at || "").slice(0, 10);
    if (rs.some(x => !x.ff && x.opponent === opp && x.date === date)) continue;
    rs.push({ date, opponent: opp, comp: r.league_name || "", home: h, for: h ? r.home_score : r.away_score, against: h ? r.away_score : r.home_score, goals: (r.goals || []).filter(g => names.has(low(g))).map(g => ({ scorer: g })), ff: r.key }); }
  const tr = [...BASE.TRANSFERS];
  for (const t of T.transfers) { const inn = low(t.to_club) === us, out = low(t.from_club) === us; if (!inn && !out) continue; const date = String(t.announced_at || "").slice(0, 10);
    if (tr.some(x => low(x.player) === low(t.player) && x.date === date)) continue;
    tr.push({ date, player: t.player, type: inn ? "in" : "out", from: t.from_club ? keyOf(t.from_club) || t.from_club : "", to: t.to_club ? keyOf(t.to_club) || t.to_club : "", note: t.league_name || "", ff: t.key }); }
  replaceAll(FIXTURES, fx.sort((a, b) => toDate(a.kickoff) - toDate(b.kickoff))); replaceAll(RESULTS, rs.sort((a, b) => String(b.date).localeCompare(a.date))); replaceAll(TRANSFERS, tr);
  // standings: typed table wins; otherwise the league table that contains us
  if (!BASE.STANDINGS.length) { const lg = (T.standings.find(r => low(r.team) === us) || {}).league_id;
    replaceAll(STANDINGS, T.standings.filter(r => r.league_id === lg).map(r => ({ team: r.team, pts: r.pts, pos: r.pos, ff: true }))); } else replaceAll(STANDINGS, BASE.STANDINGS);
  rebuildStats(FORMER);
  replaceAll(NEWS, [...BASE.NEWS, ...T.activity.filter(a => ["signing", "release", "transfer", "result", "suspension"].includes(a.kind)).map(a => ({ title: a.title, date: String(a.created_at || "").slice(0, 10), category: { result: "Results", suspension: "Club" }[a.kind] || "Transfers", body: a.body || "", link: a.source_url || "", ff: a.key }))]);
  // broadcasts: only enabled (RLS), not ended, and not long past kick-off
  const live = T.broadcasts.filter(x => x.enabled !== false && !["ended", "offline", "cancelled"].includes(x.status) && !(x.status !== "live" && x.kickoff && Date.now() - new Date(x.kickoff) > 6 * 3600e3));
  const fb = live.map(x => cleanB({ id: String(x.key).startsWith("site-") ? String(x.key).slice(5) : "ff-" + x.key, platform: x.youtube ? "youtube" : "discord", title: x.label || `${x.home || "?"} vs ${x.away || "?"}`, channelUrl: x.voice_url || "", invite: x.invite || "", url: x.youtube || "", match: [x.home && x.away ? `${x.home} vs ${x.away}` : "", x.league_name].filter(Boolean).join(" · "), kickoff: x.kickoff || "", status: { live: "live" }[x.status] || "upcoming", enabled: true })).filter(Boolean);
  if (BASE.B === null) BASE.B = liveStore.data.b.filter(b => !String(b.id).startsWith("ff-"));
  // once admins publish broadcasts from the site, the database list is the official one (removals included)
  const sitePub = T.broadcastsAll.some(x => String(x.key).startsWith("site-"));
  const fbIds = new Set(fb.map(x => x.id));
  let next = { ...liveStore.data, b: [...(sitePub ? [] : BASE.B.filter(b => !fbIds.has(b.id))), ...fb] };
  // site content published from the website (admins, Supabase)
  const site = Object.fromEntries(T.site.map(r => [r.key, r]));
  if (site.lineup && site.lineup.data && site.lineup.data.xi) D.LINEUP = site.lineup.data; else D.LINEUP = BASE.LINEUP;
  if (site.live && site.live.data) next = { ...next, live: cleanLive(site.live.data) };
  if (JSON.stringify(next) !== JSON.stringify(liveStore.data)) { const o = liveStore.data.live, n2 = next.live;
    if (ffSync.at && n2.active && o.status !== n2.status) sfx({ live: o.status === "halftime" ? "restart" : "kickoff", halftime: "halftime", fulltime: "fulltime" }[n2.status] || "score");
    liveStore.data = next; liveStore.subs.forEach(f => f(next)); }
  return T.players.length + T.fixtures.length + T.results.length + T.transfers.length + fb.length + T.activity.length;
}
const FF_TABLES = {
  players: ["ff_players", "select=key,username,on_roster,joined_at,left_at&limit=500"],
  affiliations: ["ff_affiliations", "select=player,league_id,league_name,club,previous_club,status,role&limit=1000"],
  suspensions: ["ff_suspensions", "select=player,length,active&active=eq.true&limit=200"],
  standings: ["ff_standings", "select=league_id,pos,team,pts&order=pos&limit=200"],
  fixtures: ["ff_fixtures", "select=key,home,away,kickoff,status,league_name&order=kickoff.asc&limit=100"],
  results: ["ff_results", "select=key,home,away,home_score,away_score,goals,played_at,league_name&order=played_at.desc&limit=100"],
  transfers: ["ff_transfers", "select=key,player,kind,from_club,to_club,announced_at,league_name&order=announced_at.desc&limit=100"],
  activity: ["ff_activity", "select=key,kind,title,body,source_url,created_at&order=created_at.desc&limit=40"],
  broadcasts: ["ff_broadcasts", "select=key,label,home,away,kickoff,platform,voice_url,invite,youtube,status,enabled,league_name&order=kickoff.desc.nullsfirst&limit=40"],
  site: ["cfc_site", "select=key,data,updated_at"],
  content: ["cfc_content", "select=key,data,status,publish_at&status=eq.published"], // RLS hides drafts and not-yet-scheduled rows
  features: ["cfc_features", "select=key,enabled"]
};
function ffRefresh() { // one refresh at a time; a request made while one runs triggers exactly one more afterwards
  if (!sbCfg()) return Promise.resolve();
  if (ffSync.busy) { ffSync.again = true; return ffSync.busy; }
  ffSync.busy = (async () => {
    try {
      const errs = [], T = {};
      await Promise.all(Object.entries(FF_TABLES).map(async ([k, [t, q]]) => {
        try { T[k] = await sbGet(t, q); ffSync.last[k] = T[k]; }
        catch (e) { errs.push(e.message); T[k] = ffSync.last[k] || []; } // a failed table keeps its last good copy
      }));
      ffSync.err = errs.length ? errs.join(", ") : null; ffSync.at = new Date().toISOString();
      if (errs.length === Object.keys(FF_TABLES).length) return; // offline: change nothing
      T.broadcastsAll = T.broadcasts;
      const h = JSON.stringify(T);
      if (h === ffSync.hash) return; // nothing changed: don't re-render
      ffSync.hash = h; ffSync.n = ffMerge(T); ffSync.on = true; ffSync.subs.forEach(f => f(ffSync.n));
    } catch (e) { ffSync.err = e.message; console.warn("FootyFlow sync failed:", e.message); }
    finally { ffSync.busy = null; if (ffSync.again) { ffSync.again = false; ffRefresh(); } }
  })();
  return ffSync.busy;
}
/* Supabase Realtime (plain WebSocket, no SDK): any change to a public table triggers one refresh, so a published
   lineup, score or broadcast reaches visitors within about a second. Polling stays as the fallback. */
const ffLive = { ws: null, ok: false, tries: 0 };
function ffRealtime() {
  const c = sbCfg(); if (!c || typeof WebSocket === "undefined") return;
  let ws; try { ws = new WebSocket(`${c.url.replace(/^http/, "ws")}/realtime/v1/websocket?apikey=${encodeURIComponent(c.anonKey)}&vsn=1.0.0`); } catch (e) { return; }
  ffLive.ws = ws; let hb, deb, ref = 0;
  const send = (topic, event, payload) => ws.readyState === 1 && ws.send(JSON.stringify({ topic, event, payload, ref: String(++ref) }));
  ws.onopen = () => { ffLive.tries = 0;
    send("realtime:cfc-site", "phx_join", { config: { broadcast: { self: false }, presence: { key: "" }, postgres_changes: [{ event: "*", schema: "public" }] }, access_token: adminAuth.token() || c.anonKey });
    hb = setInterval(() => send("phoenix", "heartbeat", {}), 25000); };
  ws.onmessage = e => { let m; try { m = JSON.parse(e.data); } catch (x) { return; }
    if (m.event === "phx_reply" && m.payload && m.payload.status === "ok") ffLive.ok = true;
    if (m.event === "postgres_changes" || m.event === "INSERT" || m.event === "UPDATE" || m.event === "DELETE") { clearTimeout(deb); deb = setTimeout(ffRefresh, 300); } };
  ws.onclose = () => { clearInterval(hb); ffLive.ok = false; ffLive.ws = null; if (ffLive.tries++ < 8) setTimeout(ffRealtime, Math.min(60000, 2000 * 2 ** ffLive.tries)); };
  ws.onerror = () => { try { ws.close(); } catch (x) {} };
}
if (sbCfg()) { ffRefresh(); ffRealtime(); setInterval(() => document.visibilityState === "visible" && ffRefresh(), 60000); document.addEventListener("visibilitychange", () => document.visibilityState === "visible" && ffRefresh()); }
function FFCredit() {
  const [, set] = useState(0); useEffect(() => { ffSync.subs.add(set); return () => ffSync.subs.delete(set); }, []);
  return ffSync.on ? html`<a class="ffcredit" href="#ff" title="Some entries are synced automatically from official league announcements"><img src="assets/footyflow/favicon-64.png" alt=""/>Powered by FootyFlow</a>` : null;
}
const devicePrefs = { // this device's look + sound settings (accounts can save them account-wide)
  get: () => { const g = getGfx(); let fx = "full", au = {}; try { fx = localStorage.getItem(FX_KEY) || "full"; au = JSON.parse(localStorage.getItem("cfc:audio")) || {}; } catch (e) {}
    return { theme: g.theme, quality: g.quality || "", fx, sounds: !au.muted, music: !(au.on && au.on.music === false) }; },
  apply: p => { if (!p) return; const g = { ...getGfx() }; if (p.theme && THEMES[p.theme]) g.theme = p.theme; if (p.quality && QUALITY[p.quality]) Object.assign(g, QUALITY[p.quality].g, { quality: p.quality });
    saveGfx(g, ["full", "reduced", "off"].includes(p.fx) ? p.fx : null);
    try { const au = JSON.parse(localStorage.getItem("cfc:audio")) || {}; if (typeof p.sounds === "boolean") au.muted = !p.sounds; if (typeof p.music === "boolean") au.on = { ...(au.on || {}), music: p.music }; localStorage.setItem("cfc:audio", JSON.stringify(au)); } catch (e) {}
    dispatchEvent(new Event("cfc:gfx")); },
  themes: () => Object.entries(THEMES).map(([k, t]) => [k, t.name]), qualities: () => Object.entries(QUALITY).map(([k, q]) => [k, q.name]) };
if (window.CFC_AUTH) window.CFC_AUTH.sub((ss, m) => { try { if (m && m.prefs && m.prefs.site && !sessionStorage.getItem("cfc:prefs-applied")) { sessionStorage.setItem("cfc:prefs-applied", "1"); devicePrefs.apply(m.prefs.site); } } catch (e) {} });
window.CFC = { NAV_ITEMS: () => TOP.flatMap(([k, t, sub]) => [[k, t, 0], ...(sub || []).filter(([sk]) => sk !== k && !sk.includes("~")).map(([sk, st]) => [sk, st, 1])]), newPlan, devicePrefs, previewAppearance, featureOn, ffRefresh, FORMER, HOME_HIDE, FEATURED, D, POS, ORDER, GROUPS, ROLE, CLUBS, PLAYERS, FORMER, STAFF, byName, STATS, KEYS, FIXTURES, RESULTS, STANDINGS, FORMATIONS, BENCH, layout, blank, officialL, captainOf, sortedResults, matchLog, aff, isLeague, slug, toDate, fmtDate, fmtTime, clubName, resultOf,
  Hero, Band, H2, Empty, Badge, Disc, Av, Tags, Radar, Modal, Ico, I, Img, fonts, loadImg, cover, backdrop, goldText, txt, fit, brandRow, lineupCard, playerCard, sfx, adminSession, adminAuth, sbCfg, gated, useLayoutEffect,
  CONTENT, liveStore, useLive, EV, cleanB, cleanLive, upcoming, LIVE0, NEWS, TRANSFERS, TROPHIES, okUrl, ytId, copyLink: (u, w) => copyLink(u, w), Countdown, Scoreboard, BigBadge,
  ffRefresh: () => ffRefresh(), html, useState, useEffect, useRef, useMemo, toast: (m, e) => toast(m, e), copyLink: (u, w) => copyLink(u, w), store, fxOn: () => fxOn(), Portal, scanReveal: () => scanReveal(), TEAM, ffSync };
/* effects settings panel */
/* Optional weather (rain / snow) — one canvas, paused when hidden, off unless the visitor turns it on. */
function Weather() {
  const ref = useRef(), [g, setG] = useState(getGfx); useEffect(() => { const f = () => setG(getGfx()); addEventListener("cfc:gfx", f); return () => removeEventListener("cfc:gfx", f); }, []);
  const on = g.weather !== "off" && fxOn();
  useEffect(() => { if (!on) return; const cv = ref.current, ctx = cv.getContext("2d"); let raf = 0, W = 0, H = 0, ps = [];
    const snow = g.weather === "snow", count = Math.round(({ low: 40, medium: 80, high: 140, ultra: 240 }[g.quality] || 120) * (snow ? .6 : 1));
    const size = () => { W = cv.width = innerWidth; H = cv.height = innerHeight; ps = Array.from({ length: count }, () => ({ x: Math.random() * W, y: Math.random() * H, v: snow ? .4 + Math.random() * .8 : 9 + Math.random() * 7, r: snow ? 1 + Math.random() * 2.2 : 1, d: Math.random() * 6.28 })); };
    const tick = () => { raf = 0; if (document.visibilityState !== "visible") return; if (document.documentElement.classList.contains("scrolling") && matchMedia("(pointer:coarse)").matches) { raf = requestAnimationFrame(tick); return; } ctx.clearRect(0, 0, W, H); ctx.fillStyle = ctx.strokeStyle = snow ? "rgba(255,255,255,.8)" : "rgba(170,200,255,.45)"; ctx.lineWidth = 1;
      if (!snow) ctx.beginPath();
      for (const p of ps) { if (snow) { p.d += .01; p.x += Math.sin(p.d) * .4; p.y += p.v; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.28); ctx.fill(); } else { ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - 2, p.y + 12); p.y += p.v; p.x -= .6; }
        if (p.y > H) { p.y = -14; p.x = Math.random() * W; } if (p.x < -10) p.x = W; }
      if (!snow) ctx.stroke(); raf = requestAnimationFrame(tick); };
    const vis = () => { if (document.visibilityState === "visible" && !raf) raf = requestAnimationFrame(tick); };
    size(); raf = requestAnimationFrame(tick); addEventListener("resize", size); document.addEventListener("visibilitychange", vis);
    return () => { cancelAnimationFrame(raf); removeEventListener("resize", size); document.removeEventListener("visibilitychange", vis); ctx.clearRect(0, 0, W, H); }; }, [on, g.weather, g.quality]);
  return on ? html`<canvas ref=${ref} class="wx" aria-hidden="true"></canvas>` : null;
}
/* first visit only: if the device struggles (slow frames / few cores), start on lighter settings */
(() => { try { if (localStorage.getItem(GFX_KEY) || localStorage.getItem(FX_KEY)) return; } catch (e) { return; }
  const weak = (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2) || (navigator.deviceMemory && navigator.deviceMemory <= 2);
  let n = 0, t0 = 0; const s = t => { if (!t0) t0 = t; n++; if (t - t0 < 1500) return requestAnimationFrame(s);
    const fps = n * 1000 / (t - t0); if (weak || fps < 40) { const q = fps < 25 || weak ? "low" : "medium"; saveGfx({ ...getGfx(), ...QUALITY[q].g, quality: q, auto: true }, QUALITY[q].fx); setTimeout(() => toast(`Effects lowered to ${QUALITY[q].name} for smoother performance (change it under ✦)`), 1500); } };
  addEventListener("load", () => setTimeout(() => requestAnimationFrame(s), 800)); })();
const QUALITY = {
  low: { name: "Low", fx: "off", g: { particles: 0, lights: false, bg: false, tilt: false, parallax: false, blur: false, trans: "none", weather: "off" } },
  medium: { name: "Medium", fx: "reduced", g: { particles: 10, lights: true, bg: false, tilt: false, parallax: false, blur: false, trans: "subtle" } },
  high: { name: "High", fx: "full", g: { particles: 22, lights: true, bg: true, tilt: true, parallax: true, blur: true, trans: "full" } },
  ultra: { name: "Ultra", fx: "full", g: { particles: 44, lights: true, bg: true, tilt: true, parallax: true, blur: true, trans: "full" } }
};
let fxSetter = null;
function saveGfx(g, fx) { try { localStorage.setItem(GFX_KEY, JSON.stringify(g)); } catch (e) {} applyGfx(g); if (fx) { try { localStorage.setItem(FX_KEY, fx); } catch (e) {} applyFx(fx); fxSetter && fxSetter(fx); } dispatchEvent(new Event("cfc:gfx")); }
function FxPanel({ fx, setFx }) {
  fxSetter = setFx;
  const [open, setOpen] = useState(false), box = useRef(), [g, setG] = useState(getGfx);
  useEffect(() => { if (!open) return; setG(getGfx()); const f = e => { if (box.current && !box.current.contains(e.target)) setOpen(false); }, k = e => e.key === "Escape" && setOpen(false);
    addEventListener("pointerdown", f); addEventListener("keydown", k); return () => { removeEventListener("pointerdown", f); removeEventListener("keydown", k); }; }, [open]);
  const up = (o, fxv) => { const n = { ...g, ...o, auto: false }; setG(n); saveGfx(n, fxv); };
  const tg = (k, t, d) => html`<label class="fxt"><input type="checkbox" checked=${!!g[k]} onChange=${e => up({ [k]: e.target.checked, quality: "" })}/><span><b>${t}</b>${d ? html`<small>${d}</small>` : ""}</span></label>`;
  return html`<div class="fxw" ref=${box}><button class="fxbtn" aria-label="Visual effects and theme settings" aria-expanded=${open} onClick=${() => setOpen(!open)}>✦</button>
    ${open && html`<div class="fxp fxp2" role="group" aria-label="Visual effects"><b>Visual effects</b>
      ${[["full", "Full effects", "Cinematic motion, 3D cards, parallax"], ["reduced", "Reduced motion", "Simple fades, lighter on battery"], ["off", "Effects off", "No animation"]].map(([k, t, d]) => html`<button key=${k} aria-pressed=${fx === k} onClick=${() => { setFx(k); setOpen(false); }}><span>${t}</span><small>${d}</small></button>`)}
      <details class="fxd"><summary>Graphics quality & details</summary>
        <div class="fxq" role="group" aria-label="Quality">${Object.entries(QUALITY).map(([k, q]) => html`<button key=${k} class="tab" aria-pressed=${g.quality === k} onClick=${() => up({ ...q.g, quality: k }, q.fx)}>${q.name}</button>`)}</div>
        ${g.auto && html`<small class="muted">Chosen automatically for this device.</small>`}
        <label class="fxr"><span>Particle density <b>${g.particles}</b></span><input type="range" min="0" max="60" step="2" value=${g.particles} onInput=${e => up({ particles: +e.target.value, quality: "" })}/></label>
        <label class="fxr"><span>Particle style</span><select value=${g.pstyle || "embers"} onChange=${e => up({ pstyle: e.target.value })}><option value="embers">Gold embers</option><option value="stars">Night stars</option><option value="constellation">Constellation</option><option value="off">Off</option></select></label>
        <label class="fxr"><span>Transitions</span><select value=${g.trans} onChange=${e => up({ trans: e.target.value, quality: "" })}><option value="full">Full</option><option value="subtle">Subtle</option><option value="none">None</option></select></label>
        <label class="fxr"><span>Weather</span><select value=${g.weather} onChange=${e => up({ weather: e.target.value })}><option value="off">Off</option><option value="rain">Rain</option><option value="snow">Snow</option></select></label>
        ${tg("lights", "Stadium lighting", "Spotlights and beams")}${tg("bg", "Background animation", "Moving fog and lights")}${tg("tilt", "Card tilt", "3D tilt on hover")}${tg("parallax", "Parallax", "Depth while scrolling")}
        ${tg("blur", "Motion blur", "Blur between pages")}${tg("intro", "Cinematic introduction", "The intro on your first visit each session")}</details>
      <details class="fxd"><summary>Atmosphere</summary>
        <label class="fxr"><span>Day / night</span><select value=${g.time} onChange=${e => up({ time: e.target.value })}><option value="off">Off</option><option value="auto">Match my local time</option><option value="day">Day</option><option value="night">Night</option></select></label>
        ${tg("fog", "Stadium fog", "Drifting mist over the page")}${tg("crowd", "Crowd silhouettes", "Fans along the bottom of page headers")}${tg("boards", "LED boards", "Scrolling pitch-side boards (club messages only)")}${tg("flags", "Animated flags", "Waving club pennants")}
        ${tg("tunnel", "Match tunnel", "Walk-out tunnel when opening match pages")}${tg("pitchdraw", "Animated pitch drawing", "Pitch lines draw themselves")}${tg("victory", "Victory atmosphere", "Celebration after a recorded win")}${tg("shared", "Shared-element transitions", "Smooth morph between pages (supported browsers)")}</details>
      <details class="fxd"><summary>Theme</summary>
        <div class="fxth">${Object.entries(THEMES).map(([k, t]) => html`<button key=${k} class=${"fxsw sw-" + k} aria-pressed=${g.theme === k} onClick=${() => up({ theme: k, accent: "" })}><i></i>${t.name}</button>`)}</div>
        <label class="fxr"><span>Custom accent colour</span><span class="fxac"><input type="color" value=${g.accent || "#d6b25e"} onInput=${e => up({ accent: e.target.value })} aria-label="Custom accent colour"/>${g.accent && html`<button class="linkish" onClick=${() => up({ accent: "" })}>Clear</button>`}</span></label>
        <small class="muted">Accents are lightened automatically if they'd be hard to read.</small></details>
      <button class="fxaudio" onClick=${() => { setOpen(false); dispatchEvent(new Event("cfc:audio-open")); }}><span>🎧 Audio & music settings</span><small>Volumes, sound effects, Chelsea Radio</small></button>
      <div class="fxfoot"><small class="muted">Saved on this device</small><button class="linkish" onClick=${() => { try { localStorage.removeItem(GFX_KEY); localStorage.removeItem(FX_KEY); } catch (e) {} const d = fxDefault(); saveGfx({ ...GFX0 }); applyFx(d); setFx(d); setG({ ...GFX0 }); toast("Settings reset"); }}>Reset settings</button></div></div>`}</div>`;
}
function App() {
  const route = useRoute(), [shown, setShown] = useState(route), [leaving, setLeaving] = useState(false), [ffv, setFfv] = useState(0);
  useEffect(() => { const f = n => setFfv(v => v + 1); ffSync.subs.add(f); return () => ffSync.subs.delete(f); }, []);
  useEffect(() => { const f = () => setFfv(v => v + 1); addEventListener("cfc:auth", f); return () => removeEventListener("cfc:auth", f); }, []); // re-render gated pages after sign in/out
  const [sel, setSel] = useState(null), [job, setJob] = useState(null), [fx, setFxS] = useState(getFx);
  const [intro, setIntro] = useState(() => { let seen = false; try { seen = !!sessionStorage.getItem("cfc:intro"); } catch (e) {} const on = !seen && fxOn() && getGfx().intro !== false && !/^#overlay/.test(location.hash); if (on) document.documentElement.classList.add("intro-on"); return on; });
  const setFx = v => { sfx("settings"); try { localStorage.setItem(FX_KEY, v); } catch (e) {} applyFx(v); setFxS(v); scanReveal(); toast({ full: "Full effects on", reduced: "Reduced effects on", off: "Effects turned off" }[v]); };
  const step = d => setSel(p => PLAYERS[(PLAYERS.indexOf(p) + d + PLAYERS.length) % PLAYERS.length]);
  const go = k => { store.set("cfc:roster", { ...store.get("cfc:roster", { q: "", view: "grid" }), pos: k, q: "" }); location.hash = "roster"; };
  useEffect(() => { const l = document.getElementById("loader"); if (l) setTimeout(() => l.classList.add("done"), intro ? 0 : 400); }, []);
  useEffect(() => { if (route === shown) return; const top = () => window.scrollTo({ top: 0, behavior: "instant" });
    if (!fxOn()) { setShown(route); top(); return; }
    if (getGfx().shared && document.startViewTransition) { document.startViewTransition(() => { ReactDOM.flushSync(() => setShown(route)); top(); }); return; }
    setLeaving(true); const t = setTimeout(() => { setShown(route); setLeaving(false); top(); }, 170); return () => clearTimeout(t); }, [route]);
  useEffect(() => { const n = { fan: "Fan profile", vote: "Fan votes", predict: "Predictions", manage: "Management dashboard", stadium: "Stadium tour", kits: "Kit showroom", hq: "Club HQ", "dressing-room": "Dressing room", games: "Minigames", cards: "Collectible cards", yearbook: "Yearbook", wrapped: "Season Wrapped", seasons: "Season archives", history: "Club museum", trophies: "Trophy cabinet", "hall-of-fame": "Hall of Fame", awards: "Awards", tv: "Chelsea TV", social: "Social hub", calendar: "Calendar", conflicts: "Schedule conflicts", scouting: "Scouting centre", competitions: "Competitions", "broadcast-studio": "Broadcast studio", commentator: "Commentator panel", overlay: "Overlay", matchpass: "Matchday pass", programme: "Match programme", replays: "Replay centre", reports: "Match reports", depth: "Depth chart", emergency: "Emergency lineup", chemistry: "Chemistry", network: "Club & league network", compare: "Compare players", analytics: "Analytics", fantasy: "Fantasy Chelsea", roster: "Roster", lineup: "Starting 7", "lineup-editor": "Lineup Editor", tactics: "Tactical Lab", studio: "Creative Studio", radio: "Chelsea Radio", live: "Match Centre", watch: "Watch Live", "match-admin": "Match Manager", fixtures: "Fixtures", results: "Results", table: "League Table", stats: "Stats", transfers: "Transfers", news: "News", management: "Management", about: "About Us", recruitment: "Recruitment" }[shown];
    const pp = /^player-/.test(shown) && bySlug()[shown]; document.title = /^ff(-|$)/.test(shown) ? "FootyFlow — Football automation, simplified." : (pp ? pp.name + " · " : n ? n + " · " : "") + "Chelsea Team Roster"; }, [shown]);
  const P = { ...Object.fromEntries(Object.keys(HUB_OF).map(r => [r, HubLoader])), home: Home, roster: Roster, lineup: StartingXI, admin: AdminHub, "lineup-editor": gated(LineupEditor), tactics: TacticsLab, studio: Studio, radio: RadioPage, live: MatchCentre, watch: Watch, "match-admin": gated(MatchAdmin), fixtures: Fixtures, results: Results, table: Table, stats: Stats, transfers: Transfers, news: News, management: Management, about: About, recruitment: Recruitment }[shown] || (/^ff(-|$)/.test(shown) ? FFLoader : /^player-/.test(shown) ? PlayerPage : Home);
  useEffect(() => { document.documentElement.classList.toggle("ovl", shown === "overlay"); }, [shown]);
  const [, reFeat] = useState(0); useEffect(() => { const f = () => reFeat(x => x + 1); addEventListener("cfc:features", f); addEventListener("cfc:appearance", f); return () => { removeEventListener("cfc:features", f); removeEventListener("cfc:appearance", f); }; }, []);
  if (shown === "overlay") return html`<${P} key=${shown} route=${shown} setJob=${setJob}/>`; // bare page for OBS / screen share
  const staff = window.CFC_AUTH && window.CFC_AUTH.has("view_dashboard"), maint = FEAT.maintenance === true && !staff && !["login", "register", "account", "control"].includes(shown);
  const Page = maint ? Maintenance : routeOff(shown) && !staff ? FeatureOff : P;
  return html`<div class="prog" aria-hidden="true"></div><${Atmo}/><a class="skiplink" href="#" onClick=${e => { e.preventDefault(); const m = document.querySelector("main"); if (m) { m.setAttribute("tabindex", "-1"); m.focus(); } }}>Skip to content</a><${Nav} route=${route}/>
    <div class=${"pagewrap" + (leaving ? " leaving" : "")}><${Page} key=${shown + (shown === "manage" ? "" : ":" + ffv)} route=${shown} open=${setSel} go=${go} setJob=${setJob}/></div>
    ${sel && html`<${Profile} p=${sel} close=${() => setSel(null)} step=${step} setJob=${j => { setSel(null); setJob(j); }}/>`}
    ${job && html`<${ImgPreview} job=${job} close=${() => setJob(null)}/>`}
    <${Toast}/><${Weather}/><${FxPanel} fx=${fx} setFx=${setFx}/><${GoalWatch}/><${CmdK}/><${ToTop}/><${Tunnel} route=${route}/><${Wipe} route=${route}/>${shown === "home" && html`<${Victory}/>`}
    ${intro && html`<${Intro} done=${() => setIntro(false)}/>`}
    <${AdSlot} slot="footer"/><${Consent}/><footer><div class="wrap fcols"><div class="fbrand"><img class="fcrest" src=${TEAM.logo} alt=""/><div><b>${TEAM.name.toUpperCase()}</b><small>${TEAM.season || ""} · 7-a-side · Roblox</small></div>
        <a class="btn mag sm" href=${TEAM.discord} target="_blank" rel="noopener">Join our Discord</a></div>
      ${[["Squad", [["roster", "Roster"], ["lineup", "Starting 7"], ["depth", "Depth chart"], ["stats", "Stats"], ["dressing-room", "Dressing room"]]], ["Matches", [["live", "Match centre"], ["fixtures", "Fixtures"], ["results", "Results"], ["calendar", "Calendar"], ["replays", "Replays"]]],
         ["Club", [["news", "News"], ["transfers", "Transfers"], ["trophies", "Trophy cabinet"], ["hq", "Club HQ"], ["recruitment", "Join the club"]]], ["Fans", [["tv", "Chelsea TV"], ["games", "Minigames"], ["cards", "Cards"], ["vote", "Fan votes"], ["labs", "Chelsea Labs"], ["support", "Support us"]]]].map(([h, ls]) => html`<nav key=${h} class="fcol" aria-label=${h}><h4>${h}</h4>${ls.map(([r, t]) => html`<a key=${r} href=${"#" + r}>${t}</a>`)}</nav>`)}</div>
      <div class="wrap fbot"><span><img src=${TEAM.logo} alt=""/>© ${TEAM.name} · ${TEAM.tagline}${TEAM.footerText ? " · " + TEAM.footerText : ""}</span><a href=${TEAM.discord} target="_blank" rel="noopener" style=${{ color: "var(--gold)" }}>Discord</a><a href="#privacy">Privacy</a><a href="#terms">Terms</a><a href="#admin" class="adminlink">${adminSession() ? "Admin · " + adminSession().user : "Admin"}</a>
      <span class="disc2">${TEAM.name} is a virtual competitive football club on Roblox. This site is not the official website of, and is not affiliated with or endorsed by, Chelsea FC. Club and league badges belong to their respective owners.</span></div></footer>`;
}
function Maintenance() { return html`<main class="page authpg"><div class="authbg" aria-hidden="true"><i></i><i></i></div><section class="authcard"><img class="authcrest" src=${TEAM.logo} alt=""/><h1>Back soon</h1><p class="muted">${TEAM.name} is doing some maintenance. Check our Discord for updates.</p><a class="btn mag" href=${TEAM.discord} target="_blank" rel="noopener">Open Discord</a></section></main>`; }
function FeatureOff() { return html`<main class="page"><${Hero} sm kick="CLUB" title="UNAVAILABLE"><p>This part of the site is switched off by club management right now.</p><//><${Band} first><a class="btn mag" href="#home">Back to the homepage</a><//></main>`; }
/* Optional ads + analytics (data.js MONETIZE): both off by default; when switched on they still wait for the visitor's consent. */
const MZ = D.MONETIZE || {}, CONSENT = "cfc:consent";
const consentGet = () => { try { return JSON.parse(localStorage.getItem(CONSENT)) || null; } catch (e) { return null; } };
const adsReady = () => !!(MZ.ads && MZ.ads.enabled && /^ca-pub-\d{16}$/.test(MZ.ads.adsenseClient || ""));
const statsReady = () => !!(MZ.analytics && MZ.analytics.enabled && /^[a-z0-9-]{2,40}$/.test(MZ.analytics.goatcounter || ""));
function loadOptional(c = consentGet()) { if (!c) return;
  if (c.ads && adsReady() && !document.getElementById("adsjs")) { const sc = document.createElement("script"); sc.id = "adsjs"; sc.async = true; sc.crossOrigin = "anonymous"; sc.src = "https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=" + MZ.ads.adsenseClient; document.head.appendChild(sc); }
  if (c.stats && statsReady() && navigator.doNotTrack !== "1" && !document.getElementById("gcjs")) { const sc = document.createElement("script"); sc.id = "gcjs"; sc.async = true; sc.dataset.goatcounter = `https://${MZ.analytics.goatcounter}.goatcounter.com/count`; sc.src = "https://gc.zgo.at/count.js"; document.body.appendChild(sc); } }
function Consent() { const [c, setC] = useState(consentGet()); if (c || (!adsReady() && !statsReady())) return null;
  const pick = v => { try { localStorage.setItem(CONSENT, JSON.stringify(v)); } catch (e) {} setC(v); loadOptional(v); };
  return html`<div class="consent" role="dialog" aria-label="Privacy choices"><p>We'd like to ${[adsReady() && "show ads", statsReady() && "count visits (no cookies, no personal data)"].filter(Boolean).join(" and ")} to support the club. <a href="#privacy">Privacy policy</a></p>
    <div class="btns"><button class="btn sm o" onClick=${() => pick({ ads: false, stats: false })}>No thanks</button><button class="btn sm mag" onClick=${() => pick({ ads: adsReady(), stats: statsReady() })}>Allow</button></div></div>`; }
const AdSlot = ({ slot }) => { const c = consentGet(), id = (MZ.ads && MZ.ads.slots || {})[slot], ref = useRef();
  useEffect(() => { if (ref.current && c && c.ads && adsReady() && id) try { (window.adsbygoogle = window.adsbygoogle || []).push({}); } catch (e) {} }, []);
  return c && c.ads && adsReady() && /^\d{6,12}$/.test(id || "") ? html`<aside class="adslot" aria-label="Advertisement"><small>Advertisement</small><ins ref=${ref} class="adsbygoogle" style=${{ display: "block" }} data-ad-client=${MZ.ads.adsenseClient} data-ad-slot=${id} data-ad-format="auto" data-full-width-responsive="true"></ins></aside>` : null; };
Object.assign(window.CFC, { MZ, consentGet, adsReady, statsReady, AdSlot }); loadOptional();
ReactDOM.createRoot(document.getElementById("root")).render(html`<${App}/>`);
}
