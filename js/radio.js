/* CHELSEA RADIO — persistent music player + immersive audio for the Chelsea site.
   One audio manager for the whole site (its own React root, so page changes never interrupt it).
   Every sound effect is ORIGINAL and synthesized live with the Web Audio API — there are no audio files to license.
   Songs come from js/soundtrack.js (official YouTube uploads, licensed files, or generated originals). */
(() => {
if (/^#overlay/.test(location.hash)) return; // OBS overlay pages never load the music player
const { useState, useEffect, useRef } = React;
const html = htm.bind(React.createElement);
const ST = window.SOUNDTRACK || { playlists: [] };
const KEY = "cfc:audio";
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } };
const save = o => { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {} };

/* ---------------- settings & presets ---------------- */
const DEF = { master: .8, music: .7, ui: .45, cine: .7, amb: .5, match: .7, on: { music: true, ui: true, cine: true, amb: true, match: true }, muted: false, hover: true, crossfade: true, duck: true, pauseOnVideo: true, adFree: false, remember: true, autoplay: true, autoSource: "radio", away: "tile", preset: "cinematic" };
const PRESETS = {
  cinematic: { label: "Cinematic", d: "Everything on — the full game-menu feel", s: { music: .7, ui: .45, cine: .8, amb: .5, match: .7, on: { music: true, ui: true, cine: true, amb: true, match: true }, muted: false, hover: true } },
  matchday: { label: "Matchday", d: "Crowd and whistles up, music lower", s: { music: .45, ui: .35, cine: .6, amb: .85, match: .9, on: { music: true, ui: true, cine: true, amb: true, match: true }, muted: false, hover: false } },
  music: { label: "Music only", d: "Just the soundtrack", s: { music: .8, on: { music: true, ui: false, cine: false, amb: false, match: false }, muted: false } },
  minimal: { label: "Minimal", d: "Quiet clicks, no cinematics", s: { music: .55, ui: .25, match: .5, on: { music: true, ui: true, cine: false, amb: false, match: true }, muted: false, hover: false } },
  silent: { label: "Silent", d: "No sound at all", s: { muted: true } }
};
const saved = load();
let S = { ...DEF, ...(saved.s || {}), on: { ...DEF.on, ...((saved.s || {}).on || {}) } };
if ((saved.v || 1) < 2) { S.autoSource = "radio"; S.away = "tile"; } // club decision: RF24 plays first everywhere (small video tile — YouTube must stay visible)
const subs = new Set();
const emit = () => subs.forEach(f => f({}));
const persist = () => save({ ...load(), s: S, v: 2 });
function setS(patch, custom = true) { S = { ...S, ...patch, on: { ...S.on, ...(patch.on || {}) } }; if (custom && !patch.preset) S.preset = "custom"; persist(); applyLevels(); emit(); }
function applyPreset(k) { if (k === "custom") return; S = { ...DEF, ...PRESETS[k].s, on: { ...DEF.on, ...(PRESETS[k].s.on || {}) }, crossfade: S.crossfade, duck: S.duck, pauseOnVideo: S.pauseOnVideo, adFree: S.adFree, remember: S.remember, preset: k }; persist(); applyLevels(); emit(); }

/* ---------------- Web Audio graph (created on first user gesture — never autoplays) ---------------- */
let ctx = null, master, bus = {}, noiseBuf, analyser, duck = 1, hidden = false;
const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
function ensureCtx() {
  if (ctx) { if (ctx.state === "suspended") ctx.resume(); return ctx; }
  const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
  ctx = new AC(); master = ctx.createGain(); master.connect(ctx.destination);
  for (const b of ["music", "ui", "cine", "amb", "match"]) { bus[b] = ctx.createGain(); bus[b].connect(master); }
  analyser = ctx.createAnalyser(); analyser.fftSize = 64; bus.music.connect(analyser);
  const comp = ctx.createDynamicsCompressor(); master.disconnect(); master.connect(comp); comp.connect(ctx.destination); // keeps stacked effects from clipping
  noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  applyLevels(); return ctx;
}
const lvl = k => S.muted || !S.on[k] || (window.CFC_SFX_OFF && window.CFC_SFX_OFF.has(k)) ? 0 : S[k];
function applyLevels() {
  if (!ctx) { ytVolume(); return; }
  const t = ctx.currentTime;
  master.gain.setTargetAtTime(S.muted ? 0 : S.master, t, .05);
  bus.music.gain.setTargetAtTime(lvl("music") * duck * fade, t, .08);
  for (const k of ["ui", "cine", "match"]) bus[k].gain.setTargetAtTime(hidden ? 0 : lvl(k), t, .05);
  bus.amb.gain.setTargetAtTime(hidden ? 0 : lvl("amb"), t, .3);
  ytVolume();
}
let fade = 1;
function ytVolume() { if (yt && yt.setVolume) try { yt.setVolume(Math.round(100 * (S.muted ? 0 : S.master) * lvl("music") * duck * fade)); } catch (e) {} }
function duckMusic(sec = 2.6) {
  if (!S.duck) return; duck = .28; applyLevels(); clearTimeout(duckMusic.t);
  duckMusic.t = setTimeout(() => { const st = performance.now(); const up = () => { duck = Math.min(1, .28 + (performance.now() - st) / 1200 * .72); applyLevels(); if (duck < 1) requestAnimationFrame(up); }; up(); }, sec * 1000);
}

/* ---------------- synth primitives ---------------- */
let voices = 0;
function env(g, t, a, peak, dur) { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(peak, .0002), t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); }
function tone(out, { type = "sine", f0 = 440, f1, dur = .1, vol = .1, a = .005, at = 0, detune = 0, lp }) {
  const t = ctx.currentTime + at, o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.detune.value = detune;
  o.frequency.setValueAtTime(f0, t); if (f1) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
  let n = o; if (lp) { const f = ctx.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = lp; o.connect(f); n = f; }
  n.connect(g); g.connect(out); env(g, t, a, vol, dur); o.start(t); o.stop(t + dur + .05); voices++; o.onended = () => voices--;
  return o;
}
function noise(out, { dur = .2, vol = .1, type = "bandpass", f0 = 1000, f1, q = 1, a = .01, at = 0 }) {
  const t = ctx.currentTime + at, s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  s.buffer = noiseBuf; s.loop = true; f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, t); if (f1) f.frequency.exponentialRampToValueAtTime(f1, t + dur);
  s.connect(f); f.connect(g); g.connect(out); env(g, t, a, vol, dur); s.start(t, Math.random()); s.stop(t + dur + .05); voices++; s.onended = () => voices--;
}
function whistle(out, segs) { // referee whistle: two close pitches + fast warble ("pea" rattle)
  let at = 0;
  for (const [len, gap] of segs) {
    const t = ctx.currentTime + at;
    for (const base of [2950, 3180]) { const o = ctx.createOscillator(), l = ctx.createOscillator(), lg = ctx.createGain(), g = ctx.createGain(), f = ctx.createBiquadFilter();
      o.type = "sine"; o.frequency.value = base; l.frequency.value = 32; lg.gain.value = 70; l.connect(lg); lg.connect(o.frequency);
      f.type = "bandpass"; f.frequency.value = 3000; f.Q.value = 2; o.connect(f); f.connect(g); g.connect(out);
      g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.16, t + .02); g.gain.setValueAtTime(.16, t + len - .05); g.gain.exponentialRampToValueAtTime(.0001, t + len);
      o.start(t); l.start(t); o.stop(t + len + .02); l.stop(t + len + .02); }
    noise(out, { dur: len, vol: .03, type: "bandpass", f0: 3000, q: 4, at });
    at += len + (gap || 0);
  }
}
function roar(out, dur = 3.5, vol = .35, at = 0) { noise(out, { dur, vol, type: "lowpass", f0: 700, f1: 1400, q: .7, a: dur * .25, at }); noise(out, { dur: dur * .9, vol: vol * .5, type: "bandpass", f0: 450, f1: 900, q: 1.2, a: dur * .3, at }); }
function chord(out, fs, { dur = .5, vol = .06, type = "sine", at = 0, gap = 0, lp } = {}) { fs.forEach((f, i) => tone(out, { type, f0: f, dur, vol, at: at + i * gap, a: .01, lp })); }
/* ---------------- sound effects library (all original) ---------------- */
const MIN_GAP = { hover: 90, click: 60, nav: 250, drag: 120, drop: 120, success: 300, error: 300, download: 600 };
const last = {};
const SFX = {
  // interface
  click: () => tone(bus.ui, { f0: 1500, f1: 950, dur: .045, vol: .14 }),
  hover: () => S.hover && tone(bus.ui, { f0: 2600, dur: .022, vol: .035, a: .002 }),
  nav: () => { noise(bus.ui, { dur: .22, vol: .07, f0: 350, f1: 2600, q: 1.4, a: .06 }); tone(bus.ui, { type: "triangle", f0: 520, f1: 780, dur: .12, vol: .035, at: .03 }); },
  dropdown: () => { tone(bus.ui, { f0: 880, dur: .05, vol: .07 }); tone(bus.ui, { f0: 1320, dur: .06, vol: .06, at: .04 }); },
  select: () => tone(bus.ui, { type: "triangle", f0: 660, f1: 990, dur: .12, vol: .09 }),
  "profile-open": () => { noise(bus.ui, { dur: .32, vol: .08, f0: 300, f1: 3200, q: 1.2, a: .1 }); chord(bus.ui, [1568, 2093], { dur: .35, vol: .025, at: .12, gap: .05 }); },
  "profile-close": () => noise(bus.ui, { dur: .22, vol: .06, f0: 3000, f1: 300, q: 1.2, a: .02 }),
  search: () => tone(bus.ui, { f0: 1000, f1: 1600, dur: .08, vol: .08 }),
  notify: () => chord(bus.ui, [1046, 1568], { dur: .3, vol: .07, gap: .09 }),
  success: () => chord(bus.ui, [880, 1108], { dur: .18, vol: .07, gap: .07 }),
  error: () => { tone(bus.ui, { type: "square", f0: 220, dur: .09, vol: .035, lp: 1200 }); tone(bus.ui, { type: "square", f0: 185, dur: .14, vol: .035, at: .1, lp: 1200 }); },
  settings: () => { tone(bus.ui, { f0: 1200, dur: .03, vol: .07 }); tone(bus.ui, { f0: 1500, dur: .035, vol: .06, at: .035 }); },
  download: () => [660, 880, 1100, 1320].forEach((f, i) => tone(bus.ui, { type: "triangle", f0: f, dur: .09, vol: .06, at: i * .065 })),
  formation: () => { noise(bus.ui, { dur: .03, vol: .1, type: "highpass", f0: 3000 }); tone(bus.ui, { f0: 300, dur: .07, vol: .08, at: .01 }); },
  drag: () => tone(bus.ui, { f0: 500, f1: 720, dur: .06, vol: .07 }),
  drop: () => { tone(bus.ui, { f0: 190, f1: 85, dur: .14, vol: .18 }); noise(bus.ui, { dur: .05, vol: .05, type: "lowpass", f0: 900 }); },
  // cinematic
  impact: () => { tone(bus.cine, { f0: 95, f1: 32, dur: 1.1, vol: .55 }); tone(bus.cine, { type: "triangle", f0: 55, dur: 1.4, vol: .25 }); noise(bus.cine, { dur: .6, vol: .22, type: "lowpass", f0: 900, f1: 200 }); },
  riser: (d = 1) => { noise(bus.cine, { dur: d, vol: .12, f0: 200, f1: 6000, q: 2, a: d * .9 }); tone(bus.cine, { type: "sawtooth", f0: 110, f1: 440, dur: d, vol: .03, a: d * .9, lp: 1800 }); },
  shimmer: () => { for (let i = 0; i < 6; i++) tone(bus.cine, { f0: 1800 + Math.random() * 2600, dur: .9, vol: .02, a: .05, at: i * .06 }); },
  sweep: () => noise(bus.cine, { dur: .8, vol: .09, f0: 4200, f1: 260, q: 1.5, a: .1 }),
  intro: () => { duckMusic(3); SFX.riser(.9); setTimeout(() => { SFX.impact(); SFX.shimmer(); }, 880); },
  tunnel: () => { duckMusic(3); chord(bus.cine, [55, 82.4], { dur: 2.4, vol: .14, type: "sawtooth", lp: 300 }); SFX.sweep(); },
  "player-intro": () => { SFX.sweep(); setTimeout(SFX.shimmer, 200); },
  lineup: () => { duckMusic(3.5); SFX.riser(1.2); setTimeout(() => { SFX.impact(); SFX.shimmer(); }, 1180); },
  signing: () => { duckMusic(3); SFX.shimmer(); setTimeout(SFX.impact, 220); setTimeout(() => chord(bus.cine, [1046, 1318, 1568], { dur: 1.2, vol: .05, gap: .07 }), 420); },
  transfer: () => SFX.signing(),
  trophy: () => { duckMusic(3.5); SFX.riser(.8); setTimeout(() => { SFX.impact(); chord(bus.cine, [523, 659, 784, 1046], { dur: 1.8, vol: .05, type: "triangle", gap: .05 }); SFX.shimmer(); }, 780); },
  award: () => SFX.trophy(),
  countdown: () => tone(bus.cine, { f0: 1760, dur: .06, vol: .08 }),
  announcement: () => { duckMusic(2.5); SFX.sweep(); setTimeout(SFX.impact, 500); },
  // matchday — only fired by genuine published events
  kickoff: () => { duckMusic(2); whistle(bus.match, [[1.0]]); setTimeout(() => roar(bus.match, 2.5, .2), 900); },
  restart: () => whistle(bus.match, [[.7]]),
  halftime: () => whistle(bus.match, [[.35, .18], [.9]]),
  fulltime: () => { duckMusic(4); whistle(bus.match, [[.3, .15], [.3, .15], [1.2]]); setTimeout(() => roar(bus.match, 3, .25), 1900); },
  goal: () => { duckMusic(5); roar(bus.match, 4.5, .45); setTimeout(() => chord(bus.match, [233, 294, 349], { dur: .9, vol: .07, type: "sawtooth", lp: 1400 }), 300); setTimeout(() => chord(bus.match, [233, 294, 349], { dur: 1.4, vol: .07, type: "sawtooth", lp: 1400 }), 1300); },
  reaction: () => roar(bus.match, 1.6, .18),
  sub: () => chord(bus.match, [784, 988], { dur: .4, vol: .07, gap: .12 }),
  score: () => { tone(bus.match, { type: "square", f0: 1760, dur: .05, vol: .04, lp: 4000 }); tone(bus.match, { type: "square", f0: 2093, dur: .07, vol: .04, at: .07, lp: 4000 }); },
  victory: () => { duckMusic(5); roar(bus.match, 4, .35); chord(bus.match, [262, 330, 392, 523], { dur: 2, vol: .06, type: "sawtooth", lp: 1600, gap: .08 }); }
};
const KIND = n => /^(intro|tunnel|player-intro|lineup|signing|transfer|trophy|award|countdown|announcement|impact|riser|shimmer|sweep)$/.test(n) ? "cine" : /^(kickoff|restart|halftime|fulltime|goal|reaction|sub|score|victory)$/.test(n) ? "match" : "ui";
function play(name) {
  if (!SFX[name] || !ctx || ctx.state !== "running" || hidden) return;
  if (S.muted || !S.on[KIND(name)] || (window.CFC_SFX_OFF && window.CFC_SFX_OFF.has(KIND(name)))) return; // club-wide switch from the Control Centre
  const now = performance.now(); if (now - (last[name] || 0) < (MIN_GAP[name] || 150) || voices > 40) return; last[name] = now; // no machine-gun repeats
  try { SFX[name](); } catch (e) {}
}

/* stadium ambience: only while a real published match is live */
let liveOn = (() => { const L = (window.CLUB_DATA || {}).LIVE || {}; return !!L.active && ["live", "halftime"].includes(L.status); })(), amb = null;
function updateAmbience() {
  const want = ctx && liveOn && S.on.amb && !S.muted && /^#?(live|watch|home|)$/.test(location.hash.slice(1));
  if (want && !amb) {
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), l = ctx.createOscillator(), lg = ctx.createGain();
    s.buffer = noiseBuf; s.loop = true; f.type = "lowpass"; f.frequency.value = 850; g.gain.value = .12; l.frequency.value = .07; lg.gain.value = .05; l.connect(lg); lg.connect(g.gain);
    s.connect(f); f.connect(g); g.connect(bus.amb); s.start(); l.start(); amb = { s, l, g };
  } else if (!want && amb) { const a = amb; amb = null; a.g.gain.setTargetAtTime(0, ctx.currentTime, .4); setTimeout(() => { try { a.s.stop(); a.l.stop(); } catch (e) {} }, 1500); }
}

/* ---------------- generative original music (Chelsea Originals) ---------------- */
const GEN = {
  menu:    { bpm: 118, root: 57, scale: [0, 2, 4, 5, 7, 9, 11], prog: [0, 5, 3, 4], col: ["#0b2a6f", "#d6b25e"], kit: "rock", lead: "gtr", pad: true, len: 150 },
  pulse:   { bpm: 124, root: 53, scale: [0, 2, 3, 5, 7, 8, 10], prog: [0, 5, 2, 6], col: ["#0a1a5c", "#3b82f6"], kit: "house", lead: "arp", pad: true, len: 150 },
  tunnel:  { bpm: 84, root: 50, scale: [0, 2, 3, 5, 7, 8, 10], prog: [0, 5, 3, 6], col: ["#140c0a", "#b45309"], kit: "taiko", lead: "brass", pad: true, len: 140 },
  stadium: { bpm: 128, root: 55, scale: [0, 2, 4, 5, 7, 9, 11], prog: [0, 4, 5, 3], col: ["#05244a", "#e5e7eb"], kit: "stomp", lead: "chant", pad: false, len: 135 },
  ambient: { bpm: 72, root: 52, scale: [0, 2, 4, 7, 9], prog: [0, 3, 1, 4], col: ["#06121f", "#14b8a6"], kit: "none", lead: "bell", pad: true, len: 160 },
  pop:     { bpm: 108, root: 60, scale: [0, 2, 4, 5, 7, 9, 11], prog: [0, 4, 5, 3], col: ["#2a0f3d", "#f59e0b"], kit: "pop", lead: "pluck", pad: true, len: 145 }
};
const mtof = m => 440 * Math.pow(2, (m - 69) / 12);
function rng(seed) { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; }
function genEngine(name, startAt = 0) {
  const P = GEN[name], spb = 60 / P.bpm, step = spb / 4, bars = Math.round(P.len / (spb * 4)), out = ctx.createGain(); out.connect(bus.music);
  let s = Math.floor(startAt / step), next = ctx.currentTime + .08, alive = true, timer;
  const r = rng(name.length * 977 + P.bpm), motif = Array.from({ length: 16 }, () => r() < .55 ? Math.floor(r() * P.scale.length) : null);
  const deg = (d, oct = 0) => P.root + P.scale[((d % P.scale.length) + P.scale.length) % P.scale.length] + 12 * (oct + Math.floor(d / P.scale.length));
  const at = (t, fn) => { const dt = t - ctx.currentTime; dt <= 0 ? fn(0) : fn(dt); };
  function hit(kind, t, v = 1) {
    const o = { at: Math.max(0, t - ctx.currentTime) };
    if (kind === "kick") tone(out, { ...o, f0: 150, f1: 42, dur: .28, vol: .5 * v });
    if (kind === "snare") { noise(out, { ...o, dur: .16, vol: .16 * v, type: "highpass", f0: 1600 }); tone(out, { ...o, f0: 190, dur: .08, vol: .1 * v }); }
    if (kind === "clap") for (let i = 0; i < 3; i++) noise(out, { at: o.at + i * .012, dur: .09, vol: .12 * v, f0: 1300, q: 1.5 });
    if (kind === "hat") noise(out, { ...o, dur: .035, vol: .05 * v, type: "highpass", f0: 7500 });
    if (kind === "taiko") { tone(out, { ...o, f0: 110, f1: 55, dur: .6, vol: .45 * v }); noise(out, { ...o, dur: .12, vol: .08 * v, type: "lowpass", f0: 600 }); }
  }
  function sched(t) {
    const bar = Math.floor(s / 16), st = s % 16, sec = bar / bars, chordDeg = P.prog[bar % P.prog.length];
    const intro = bar < 4, outro = bar >= bars - 4, brk = bar % 16 >= 12 && !outro;
    // drums
    if (P.kit !== "none" && !intro && !brk) {
      if (P.kit === "house" || P.kit === "pop" || P.kit === "stomp") { if (st % 4 === 0) hit("kick", t); if (st % 8 === 4) hit(P.kit === "stomp" ? "clap" : "snare", t); if (st % 4 === 2) hit("hat", t, 1.1); else if (st % 2 === 1) hit("hat", t, .5); }
      if (P.kit === "rock") { if (st === 0 || st === 10) hit("kick", t); if (st === 4 || st === 12) hit("snare", t); if (st % 2 === 0) hit("hat", t, .8); }
      if (P.kit === "taiko") { if (st === 0 || st === 6 || st === 8) hit("taiko", t, st === 0 ? 1 : .6); }
    }
    if (st === 0 && bar >= 2 && intro) hit("hat", t, .5);
    // bass
    if (!intro && !brk && (st === 0 || st === 8 || (P.kit === "house" && st % 4 === 2))) tone(out, { at: Math.max(0, t - ctx.currentTime), type: "sawtooth", f0: mtof(deg(chordDeg, -2)), dur: step * (P.kit === "house" ? 1.5 : 3.5), vol: .09, lp: 420 });
    // pad
    if (P.pad && st === 0) [0, 2, 4].forEach((k, i) => tone(out, { at: Math.max(0, t - ctx.currentTime), type: "sawtooth", f0: mtof(deg(chordDeg + k, 0)), dur: spb * 4, vol: .022, a: spb, detune: (i - 1) * 7, lp: name === "ambient" ? 900 : 1500 }));
    // lead
    const m = motif[st], A = Math.max(0, t - ctx.currentTime);
    if (P.lead === "gtr" && !intro && st % 2 === 0) [0, 2, 4].forEach(k => tone(out, { at: A + k * .006, type: "sawtooth", f0: mtof(deg(chordDeg + k, 0)), dur: step * 1.6, vol: .025, lp: 2200 }));
    if (P.lead === "arp" && !outro) tone(out, { at: A, type: "triangle", f0: mtof(deg(chordDeg + [0, 2, 4, 7][st % 4], 1)), dur: step * .9, vol: .045 });
    if (P.lead === "chant" && !intro && m !== null && st % 2 === 0) tone(out, { at: A, type: "square", f0: mtof(deg(chordDeg + m % 5, 1)), dur: step * 1.8, vol: .035, lp: 1800 });
    if (P.lead === "brass" && st === 0 && bar % 2 === 0 && !intro) [0, 4].forEach(k => tone(out, { at: A, type: "sawtooth", f0: mtof(deg(chordDeg + k, 0)), dur: spb * 3, vol: .05, a: .3, lp: 900 }));
    if (P.lead === "bell" && m !== null && st % 4 === 0) tone(out, { at: A, f0: mtof(deg(chordDeg + m, 2)), dur: 1.6, vol: .04 });
    if (P.lead === "pluck" && m !== null && !intro) tone(out, { at: A, type: "triangle", f0: mtof(deg(chordDeg + m, 1)), dur: step * 1.2, vol: .05 });
    if (st === 0 && outro) out.gain.setTargetAtTime(Math.max(0, 1 - (bar - (bars - 4) + 1) / 4), ctx.currentTime, .5);
  }
  function loop() { if (!alive) return; while (next < ctx.currentTime + .12) { if (s >= bars * 16) { alive = false; break; } sched(next); next += step; s++; } timer = setTimeout(loop, 25); }
  if (startAt === 0) out.gain.value = 1; loop();
  const t0 = ctx.currentTime - startAt;
  genEngine.live = (genEngine.live || 0) + 1; let counted = true;
  return { dur: bars * spb * 4, time: () => Math.min(bars * spb * 4, ctx.currentTime - t0), ended: () => !alive && ctx.currentTime > next, stop(f = .4) { alive = false; if (counted) { counted = false; genEngine.live--; } clearTimeout(timer); out.gain.setTargetAtTime(0, ctx.currentTime, f / 3); setTimeout(() => out.disconnect(), f * 1000 + 300); }, pause() { this.stop(.15); } };
}
/* ---------------- playback controller ---------------- */
const tracks = pl => ((ST.playlists.find(p => p.id === pl) || {}).tracks || []).filter(t => !t.disabled);
const tkey = (pl, t) => pl + ":" + (t.youtube || t.gen || (t.files || [])[0] || t.title);
const kindOf = t => t.youtube ? "yt" : t.gen ? "gen" : t.files ? "file" : null;
const artOf = t => t.art || (t.youtube ? `https://i.ytimg.com/vi/${t.youtube}/hqdefault.jpg` : null);
const P0 = saved.p || {};
const st = { pl: P0.pl || (ST.playlists[0] || {}).id, idx: P0.idx || 0, playing: false, loading: false, t: P0.t || 0, dur: 0, queue: P0.queue || [], shuffle: !!P0.shuffle, repeat: P0.repeat || "all", favs: P0.favs || [], bad: {}, mode: P0.mode || "dock", tab: "list", view: P0.view || ST.playlists[0]?.id, notice: null, started: false, glow: null };
const psubs = new Set(); const pemit = () => psubs.forEach(f => f({}));
const persistP = () => save({ ...load(), p: { pl: st.pl, idx: st.idx, t: S.remember ? Math.floor(st.t) : 0, queue: st.queue, shuffle: st.shuffle, repeat: st.repeat, favs: st.favs, mode: st.mode === "full" ? "card" : st.mode, view: st.view } });
const set = p => { Object.assign(st, p); pemit(); };
const cur = () => tracks(st.pl)[st.idx];
let yt = null, ytReady = null, gen = null, audio = null, ytTimer = null, fading = false;

function loadYT() {
  if (ytReady) return ytReady;
  ytReady = new Promise((res, rej) => {
    const make = () => { yt = new YT.Player("cr-yt", { width: "100%", height: "100%", playerVars: { playsinline: 1, rel: 0, modestbranding: 1, controls: 1, fs: 0, iv_load_policy: 3, origin: location.origin },
      events: { onReady: () => { ytVolume(); res(yt); }, onStateChange: e => onYT(e.data), onError: e => onYTError(e.data) } }); };
    if (window.YT && YT.Player) return make();
    const prev = window.onYouTubeIframeAPIReady; window.onYouTubeIframeAPIReady = () => { prev && prev(); make(); };
    const s = document.createElement("script"); s.src = "https://www.youtube.com/iframe_api"; s.onerror = () => { ytReady = null; rej(new Error("YouTube couldn't load")); }; document.head.appendChild(s);
  });
  return ytReady;
}
function onYT(code) {
  if (code === 1) { set({ playing: true, loading: false }); }
  else if (code === 2) { if (st.kind === "yt") set({ playing: false }); }
  else if (code === 0) { if (!tickYT.ended) { tickYT.ended = true; next(true); } }
  else if (code === 3) set({ loading: true });
}
function onYTError(code) { // 2/5/100: unavailable · 101/150: owner disabled embedding → skip quietly
  const t = cur(); if (t) st.bad[tkey(st.pl, t)] = code === 101 || code === 150 ? "Embedding turned off by the owner" : "Unavailable right now";
  notice(`Skipped “${t ? t.title : "track"}” — ${st.bad[tkey(st.pl, t)]}`); next(true);
}
function stopAll(f) {
  clearInterval(ytTimer);
  if (gen) { gen.stop(f); gen = null; }
  if (audio) { const a = audio; audio = null; a.pause(); a.src = ""; }
  if (yt && yt.pauseVideo && st.kind === "yt") try { yt.pauseVideo(); } catch (e) {}
}
function playable(pl, i) { const t = tracks(pl)[i]; return t && !st.bad[tkey(pl, t)] && !(S.adFree && t.youtube) && (t.youtube || ensureCtx()); }
async function start(pl, idx, offset = 0, user = true) {
  ensureCtx(); const t = tracks(pl)[idx]; if (!t) return;
  if (!playable(pl, idx)) { st.pl = pl; st.idx = idx; return next(true); }
  const k = kindOf(t); stopAll(.3); fade = 1; applyLevels();
  set({ pl, idx, kind: k, loading: true, t: offset, dur: 0, started: true, glow: GEN[t.gen] ? GEN[t.gen].col[1] : st.glow });
  try {
    if (k === "yt") { await loadYT(); tickYT.seek = offset > 2 ? offset : 0; yt.loadVideoById({ videoId: t.youtube, startSeconds: offset }); ytTimer = setInterval(tickYT, 500); }
    else if (k === "gen") { gen = genEngine(t.gen, offset); set({ playing: true, loading: false, dur: gen.dur }); ytTimer = setInterval(tickGen, 250); }
    else if (k === "file") {
      const a = new Audio(); a.preload = "auto"; a.crossOrigin = "anonymous";
      const src = t.files.find(f => a.canPlayType({ mp3: "audio/mpeg", ogg: "audio/ogg", m4a: "audio/mp4", aac: "audio/aac", wav: "audio/wav", opus: "audio/ogg; codecs=opus", webm: "audio/webm" }[f.split(".").pop().toLowerCase()] || "")) || t.files[0];
      a.src = src; audio = a; try { ctx.createMediaElementSource(a).connect(bus.music); } catch (e) {}
      a.onended = () => next(true); a.onerror = () => { st.bad[tkey(pl, t)] = "File missing or unsupported format"; notice(`Skipped “${t.title}” — file missing or unsupported`); next(true); };
      a.onloadedmetadata = () => set({ dur: a.duration }); if (offset) a.currentTime = offset;
      await a.play(); set({ playing: true, loading: false }); ytTimer = setInterval(tickFile, 250);
    }
  } catch (e) { set({ loading: false, playing: false }); notice("Couldn't start playback — " + e.message); return; }
  if (user) nowPlaying(t); mediaSession(t); persistP(); artGlow(t);
}
function tickYT() { tickYT.still = tickYT.still || 0; if (!yt || !yt.getCurrentTime) return; const t = yt.getCurrentTime() || 0, d = yt.getDuration() || 0; st.t = t; st.dur = d;
  // poll the real player state too: state events can be dropped, and this keeps the UI honest
  // YouTube's reported state can lag or stay -1 (e.g. around ads), so also trust whether time is moving
  const ps = yt.getPlayerState ? yt.getPlayerState() : -1, moving = Math.abs(t - (tickYT.lt ?? t)) > .15; tickYT.lt = t;
  if (ps === 2) st.playing = false; else if (ps === 1 || moving) { st.playing = true; st.loading = false; } else if (ps === 3) st.loading = true; else if (++tickYT.still > 3) st.playing = false;
  if (moving || ps === 1) tickYT.still = 0;
  // the player can ignore startSeconds (e.g. after its iframe reloads), so seek once it really plays
  if (tickYT.seek && (moving || ps === 1)) { if (t < tickYT.seek - 3) try { yt.seekTo(tickYT.seek, true); } catch (e) {} tickYT.seek = 0; }
  if (ps === 0 && !tickYT.ended) { tickYT.ended = true; return next(true); } if (ps !== 0) tickYT.ended = false; crossfadeCheck(t, d); pemit(); if (Math.floor(t) % 5 === 0) persistP(); }
function tickGen() { if (!gen) return; st.t = gen.time(); crossfadeCheck(st.t, gen.dur); pemit(); if (gen.ended()) next(true); }
function tickFile() { if (!audio) return; st.t = audio.currentTime; st.dur = audio.duration || 0; crossfadeCheck(st.t, st.dur); pemit(); }
function crossfadeCheck(t, d) { // fade the last 3 s so songs flow into each other
  if (!S.crossfade || !d || st.repeat === "one") { if (fade !== 1 && !fading) { fade = 1; applyLevels(); } return; }
  const left = d - t; if (left < 3 && left > 0) { fade = Math.max(.05, left / 3); applyLevels(); }
}
function pickNext(auto) {
  const L = tracks(st.pl); if (!L.length) return null;
  if (st.queue.length) { const q = st.queue.shift(); return [q.pl, q.idx]; }
  if (auto && st.repeat === "one") return [st.pl, st.idx];
  if (st.shuffle && L.length > 1) { let i; let tries = 0; do i = Math.floor(Math.random() * L.length); while ((i === st.idx || !playable(st.pl, i)) && ++tries < 30); return [st.pl, i]; }
  for (let k = 1; k <= L.length; k++) { const i = st.idx + k; if (i >= L.length && !(st.repeat === "all")) return null; if (playable(st.pl, i % L.length)) return [st.pl, i % L.length]; }
  return null;
}
function next(auto) { const n = pickNext(auto); if (!n) { stopAll(); set({ playing: false }); return; } start(n[0], n[1], 0, !auto || st.mode !== "full"); }
function prev() { if (st.t > 4) return seek(0); const L = tracks(st.pl); for (let k = 1; k <= L.length; k++) { const i = (st.idx - k + L.length) % L.length; if (playable(st.pl, i)) return start(st.pl, i); } }
function toggle() {
  ensureCtx(); const t = cur();
  if (!st.started || (st.kind === "gen" && !gen) || (st.kind === "file" && !audio)) return start(st.pl, st.idx, st.started ? 0 : (S.remember ? st.t : 0));
  if (st.kind === "yt") { if (!yt || !yt.playVideo) return start(st.pl, st.idx, st.t || 0); if (st.playing) yt.pauseVideo(); else { yt.playVideo(); } return; } // player not ready (or YouTube blocked): (re)start it
  if (st.kind === "file") { if (st.playing) { audio.pause(); set({ playing: false }); } else { audio.play(); set({ playing: true }); } return; }
  if (st.kind === "gen") { if (st.playing) { const at = gen.time(); gen.pause(); gen = null; clearInterval(ytTimer); set({ playing: false, t: at }); } else start(st.pl, st.idx, st.t, false); }
  void t;
}
function pauseMusic() { if (!st.playing) return; if (st.kind === "yt" && yt) yt.pauseVideo(); else toggle(); }
function seek(sec) {
  if (st.kind === "yt" && yt) yt.seekTo(sec, true); else if (st.kind === "file" && audio) audio.currentTime = sec;
  else if (st.kind === "gen") { if (gen) gen.stop(.05); gen = genEngine(cur().gen, sec); if (!st.playing) set({ playing: true }); }
  st.t = sec; fade = 1; applyLevels(); pemit();
}
function enqueue(pl, idx) { st.queue.push({ pl, idx }); persistP(); pemit(); notice(`Added “${tracks(pl)[idx].title}” to the queue`); play("success"); }
function favToggle(k) { st.favs = st.favs.includes(k) ? st.favs.filter(x => x !== k) : [...st.favs, k]; persistP(); pemit(); }
function notice(text) { st.notice = { text, k: Date.now() }; pemit(); clearTimeout(notice.t); notice.t = setTimeout(() => { st.notice = null; pemit(); }, 4200); }
function nowPlaying(t) { if (document.hidden) return; st.np = { t, k: Date.now() }; pemit(); clearTimeout(nowPlaying.t); nowPlaying.t = setTimeout(() => { st.np = null; pemit(); }, 3800); play("notify"); }
function mediaSession(t) {
  if (!("mediaSession" in navigator)) return;
  try { navigator.mediaSession.metadata = new MediaMetadata({ title: t.title, artist: t.artist, album: "Chelsea Radio", artwork: artOf(t) ? [{ src: artOf(t), sizes: "480x360", type: "image/jpeg" }] : [{ src: "assets/crest.png", sizes: "256x256", type: "image/png" }] });
    navigator.mediaSession.setActionHandler("play", toggle); navigator.mediaSession.setActionHandler("pause", toggle); navigator.mediaSession.setActionHandler("nexttrack", () => next()); navigator.mediaSession.setActionHandler("previoustrack", prev); } catch (e) {}
}
function artGlow(t) { // ambient light from the artwork's average colour
  if (t.gen) return set({ glow: GEN[t.gen].col[1] }); const src = artOf(t); if (!src) return;
  const im = new Image(); im.crossOrigin = "anonymous"; im.onload = () => { try { const c = document.createElement("canvas"); c.width = c.height = 12; const x = c.getContext("2d"); x.drawImage(im, 0, 0, 12, 12); const d = x.getImageData(0, 0, 12, 12).data; let r = 0, g = 0, b = 0, n = 0; for (let i = 0; i < d.length; i += 4) { const l = d[i] + d[i + 1] + d[i + 2]; if (l > 60 && l < 700) { r += d[i]; g += d[i + 1]; b += d[i + 2]; n++; } } if (n) set({ glow: `rgb(${r / n | 0},${g / n | 0},${b / n | 0})` }); } catch (e) {} }; im.src = src;
}

/* ---------------- global listeners ---------------- */
// Browsers forbid sound before the visitor's first tap/click/key, so music starts on that first gesture.
// Auto-start uses Chelsea Originals: no video box, no ads, and it works on iPhone (YouTube can't start there without a tap on the video).
let autoTried = false;
const unlock = e => {
  ensureCtx(); updateAmbience();
  if (autoTried || st.started || !S.autoplay || S.muted || !S.on.music) return;
  if (e && e.target && e.target.closest && e.target.closest(".cr")) { autoTried = true; return; } // they're using the player themselves
  autoTried = true; const wantRF = S.autoSource !== "originals" && !S.adFree;
  if (wantRF && !onRadio() && away() !== "tile") { st.ytResume = { idx: st.shuffle ? Math.floor(Math.random() * tracks("radio").length) : 0, t: 0 }; } // RF24 waits for the Radio page
  const pl = wantRF && (onRadio() || away() === "tile") ? "radio" : "originals", L = tracks(pl); if (!L.length) return;
  if (pl === "radio" && !onRadio() && away() !== "tile") set({ mode: "card" }); // YouTube's video must be visible while it plays (the tile keeps it visible)
  start(pl, st.shuffle ? Math.floor(Math.random() * L.length) : 0, 0, true);
  if (pl === "radio") setTimeout(() => { if (!st.playing && st.kind === "yt") notice("Tap ▶ on the video to start the music — iPhones need one tap on it"); }, 3500);
};
addEventListener("pointerdown", unlock, { capture: true }); addEventListener("keydown", unlock, { capture: true }); addEventListener("touchend", unlock, { capture: true }); addEventListener("click", unlock, { capture: true }); // iOS only unlocks audio on touchend/click
addEventListener("cfc:sfx", e => {
  const n = e.detail; if (n === "kickoff" || n === "restart") liveOn = true; if (n === "fulltime") liveOn = false; if (n === "halftime") liveOn = true;
  play(n); updateAmbience();
});
// Phones: no floating video tile over the page (it covers content); RF24 hands over to Chelsea Originals instead.
const away = () => (S.away === "tile" && matchMedia("(max-width:640px)").matches ? "originals" : S.away);
const onRadio = () => location.hash.slice(1) === "radio";
function awayFromVideo() { // RF24 (YouTube) can only play where its video is visible
  if (st.kind !== "yt" || !st.playing || away() === "tile" || onRadio() || st.mode === "card" || st.mode === "full") return;
  st.ytResume = { idx: st.pl === "radio" ? st.idx : 0, t: st.t }; pauseMusic();
  if (away() === "originals") { const L = tracks("originals"); start("originals", Math.floor(Math.random() * L.length), 0, false); notice("Now playing Chelsea Originals — RF24 continues on the Chelsea Radio page"); }
  else notice("RF24 paused — it continues on the Chelsea Radio page");
}
function backToVideo() { if (!onRadio() || !st.ytResume || S.adFree) return; const r = st.ytResume; st.ytResume = null; if (st.started || autoTried) start("radio", r.idx, r.t, true); }
addEventListener("hashchange", () => { play("nav"); updateAmbience(); setTimeout(() => { awayFromVideo(); backToVideo(); }, 50); });
addEventListener("click", e => {
  const el = e.target.closest && e.target.closest("a,button,[role=tab],summary,select,input[type=checkbox]"); if (!el || el.closest(".cr")) return;
  if (S.pauseOnVideo && el.closest('a[href*="discord.com/channels"],a[href*="youtube.com"],a[href*="youtu.be"],a[href*="twitch.tv"],[data-video],.bcard .play')) { if (st.playing) { pauseMusic(); notice("Music paused while you watch"); } return; }
  if (el.matches("summary,.dd>button")) return play("dropdown");
  if (el.closest(".card,.ffcard.link,.pcard")) return play("select");
  if (el.matches(".srch") || el.closest(".srch")) return play("search");
  play("click");
}, true);
let hovEl = null;
addEventListener("pointerover", e => { if (e.pointerType !== "mouse") return; const el = e.target.closest && e.target.closest(".btn,.ffbtn,.links a,.dd>button,.card,.tab,.ffsub nav a"); if (!el || el === hovEl || el.closest(".cr")) return; hovEl = el; play("hover"); }, true);
document.addEventListener("visibilitychange", () => { hidden = document.hidden; applyLevels(); });
addEventListener("cfc:audio-open", () => set({ mode: "full", tab: "settings" }));
addEventListener("keydown", e => { if (e.key === "Escape" && st.mode === "full") set({ mode: "card" }); });
/* ---------------- UI ---------------- */
const fmt = s => !isFinite(s) || s <= 0 ? "0:00" : `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
const I = {
  play: html`<svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z" fill="currentColor"/></svg>`,
  pause: html`<svg viewBox="0 0 24 24"><path d="M7 5h4v14H7zM13 5h4v14h-4z" fill="currentColor"/></svg>`,
  next: html`<svg viewBox="0 0 24 24"><path d="M6 6l8.5 6L6 18zM16 6h2v12h-2z" fill="currentColor"/></svg>`,
  prev: html`<svg viewBox="0 0 24 24"><path d="M18 6l-8.5 6 8.5 6zM6 6h2v12H6z" fill="currentColor"/></svg>`,
  shuf: html`<svg viewBox="0 0 24 24"><path d="M16 3h5v5M4 20 21 3M21 16v5h-5M15 15l6 6M4 4l5 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`,
  rep: html`<svg viewBox="0 0 24 24"><path d="M17 1l4 4-4 4M3 11V9a4 4 0 0 1 4-4h14M7 23l-4-4 4-4M21 13v2a4 4 0 0 1-4 4H3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`,
  vol: html`<svg viewBox="0 0 24 24"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`,
  mute: html`<svg viewBox="0 0 24 24"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M17 9l5 6M22 9l-5 6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`,
  heart: on => html`<svg viewBox="0 0 24 24"><path d="M12 21s-7.5-4.6-9.5-9.3C1 8 3.4 4.5 7 4.5c2 0 3.6 1.1 5 3 1.4-1.9 3-3 5-3 3.6 0 6 3.5 4.5 7.2C19.5 16.4 12 21 12 21z" fill=${on ? "currentColor" : "none"} stroke="currentColor" stroke-width="2"/></svg>`,
  expand: html`<svg viewBox="0 0 24 24"><path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`,
  min: html`<svg viewBox="0 0 24 24"><path d="M5 12h14" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>`,
  plus: html`<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>`,
  gear: html`<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3" fill="none" stroke="currentColor" stroke-width="2"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>`
};
function useP() { const [, f] = useState(0); useEffect(() => { const h = () => f(x => x + 1); psubs.add(h); subs.add(h); return () => { psubs.delete(h); subs.delete(h); }; }, []); }
function EQ({ on }) {
  const ref = useRef();
  useEffect(() => { if (!on || st.kind === "yt" || !analyser || document.documentElement.dataset.fx === "off") return; let r; const d = new Uint8Array(analyser.frequencyBinCount);
    const f = () => { analyser.getByteFrequencyData(d); const b = ref.current && ref.current.children; if (b) for (let i = 0; i < b.length; i++) b[i].style.transform = `scaleY(${.15 + d[2 + i * 4] / 300})`; r = requestAnimationFrame(f); }; f(); return () => cancelAnimationFrame(r); }, [on, st.kind]);
  return html`<span class=${"cr-eq" + (on ? " on" : "") + (st.kind === "yt" ? " css" : "")} ref=${ref} aria-hidden="true"><i></i><i></i><i></i><i></i></span>`;
}
function Art({ t, size }) {
  const g = t && GEN[t.gen];
  return html`<div class="cr-art" style=${{ width: size, height: size, background: g ? `radial-gradient(120% 120% at 20% 10%, ${g.col[1]}, ${g.col[0]} 60%, #000)` : "#0b0c10" }}>
    <img class="crest" src="assets/crest.png" alt=""/>${t && artOf(t) && html`<img class="cover" src=${artOf(t)} alt="" loading="lazy" onError=${e => { e.target.style.display = "none"; }}/>`}</div>`;
}
function Stage() { // the ONE YouTube iframe lives here forever; CSS moves it between the card, the full player and the dock
  return html`<div class="cr-stage" aria-label="Video player"><div id="cr-yt"></div></div>`;
}
function Controls({ big }) {
  return html`<div class=${"cr-ctl" + (big ? " big" : "")}>
    ${big && html`<button class=${"cr-ib" + (st.shuffle ? " on" : "")} aria-pressed=${st.shuffle} aria-label="Shuffle" onClick=${() => { set({ shuffle: !st.shuffle }); persistP(); }}>${I.shuf}</button>`}
    <button class="cr-ib" aria-label="Previous" onClick=${prev}>${I.prev}</button>
    <button class=${"cr-pp" + (st.loading ? " load" : "")} aria-label=${st.playing ? "Pause" : "Play"} onClick=${toggle}>${st.playing ? I.pause : I.play}</button>
    <button class="cr-ib" aria-label="Next" onClick=${() => next()}>${I.next}</button>
    ${big && html`<button class=${"cr-ib" + (st.repeat !== "off" ? " on" : "")} aria-label=${"Repeat: " + st.repeat} title=${"Repeat " + { off: "off", all: "playlist", one: "this song" }[st.repeat]} onClick=${() => { set({ repeat: { off: "all", all: "one", one: "off" }[st.repeat] }); persistP(); }}>${I.rep}${st.repeat === "one" && html`<b class="one">1</b>`}</button>`}
  </div>`;
}
function Progress() {
  const d = st.dur || 0;
  return html`<div class="cr-prog"><span>${fmt(st.t)}</span><input type="range" min="0" max=${Math.max(1, d)} step="0.5" value=${Math.min(st.t, d)} aria-label="Seek" disabled=${!d} onInput=${e => seek(+e.target.value)} style=${{ "--p": d ? (st.t / d * 100) + "%" : "0%" }}/><span>${d ? fmt(d) : "--:--"}</span></div>`;
}
function Volume() {
  return html`<div class="cr-vol"><button class="cr-ib" aria-label=${S.muted ? "Unmute" : "Mute"} onClick=${() => setS({ muted: !S.muted })}>${S.muted ? I.mute : I.vol}</button>
    <input type="range" min="0" max="1" step="0.01" value=${S.music} aria-label="Music volume" onInput=${e => setS({ music: +e.target.value, muted: false, on: { music: true } })} style=${{ "--p": S.music * 100 + "%" }}/></div>`;
}
function Row({ pl, i, t }) {
  const k = tkey(pl, t), on = st.pl === pl && st.idx === i, bad = st.bad[k] || (S.adFree && t.youtube ? "Hidden by “ad-free only”" : null);
  return html`<li class=${"cr-row" + (on ? " on" : "") + (bad ? " bad" : "")}>
    <button class="cr-rp" disabled=${!!bad} onClick=${() => start(pl, i)} aria-label=${"Play " + t.title}>${on && st.playing ? html`<${EQ} on/>` : html`<span class="n">${i + 1}</span>`}<${Art} t=${t} size="40px"/><span class="tx"><b>${t.title}</b><small>${bad || t.artist}</small></span></button>
    <button class=${"cr-ib sm" + (st.favs.includes(k) ? " fav" : "")} aria-pressed=${st.favs.includes(k)} aria-label="Favourite" onClick=${() => favToggle(k)}>${I.heart(st.favs.includes(k))}</button>
    <button class="cr-ib sm" aria-label="Add to queue" disabled=${!!bad} onClick=${() => enqueue(pl, i)}>${I.plus}</button></li>`;
}
function Settings() {
  const ch = [["music", "Background music"], ["ui", "Interface sounds"], ["cine", "Cinematic effects"], ["amb", "Stadium ambience"], ["match", "Matchday sounds"]];
  const tg = (k, l, d) => html`<label class="cr-tg"><input type="checkbox" checked=${!!S[k]} onChange=${e => setS({ [k]: e.target.checked })}/><span><b>${l}</b>${d && html`<small>${d}</small>`}</span></label>`;
  return html`<div class="cr-set">
    <div class="cr-presets">${[...Object.entries(PRESETS).map(([k, p]) => [k, p.label, p.d]), ["custom", "Custom", "Your own mix"]].map(([k, l, d]) => html`<button key=${k} class=${S.preset === k ? "on" : ""} aria-pressed=${S.preset === k} onClick=${() => { applyPreset(k); play("settings"); }}><b>${l}</b><small>${d}</small></button>`)}</div>
    <div class="cr-sl"><label><span>Master volume</span><input type="range" min="0" max="1" step="0.01" value=${S.master} onInput=${e => setS({ master: +e.target.value })} style=${{ "--p": S.master * 100 + "%" }}/></label></div>
    ${ch.map(([k, l]) => html`<div key=${k} class=${"cr-sl" + (S.on[k] ? "" : " off")}><label class="sw"><input type="checkbox" checked=${S.on[k]} onChange=${e => { setS({ on: { [k]: e.target.checked } }); updateAmbience(); }} aria-label=${l + " on/off"}/><i></i></label><label><span>${l}</span><input type="range" min="0" max="1" step="0.01" value=${S[k]} disabled=${!S.on[k]} onInput=${e => setS({ [k]: +e.target.value })} onChange=${() => play(k === "cine" ? "shimmer" : k === "match" ? "score" : k === "ui" ? "success" : "settings")} style=${{ "--p": S[k] * 100 + "%" }}/></label></div>`)}
    <div class="cr-tgs">${tg("muted", "Mute all")}${tg("hover", "Hover sounds", "Soft tick when pointing at buttons")}${tg("crossfade", "Fade between songs", "The song fades out over its last 3 seconds before the next one starts")}${tg("duck", "Lower music for announcements")}${tg("pauseOnVideo", "Pause music when opening a video or broadcast")}${tg("adFree", "Ad-free sources only", "Skips YouTube tracks")}${tg("autoplay", "Start music automatically", "Starts on your first tap")}<label class="cr-tg"><span><b>Away from the Chelsea Radio page</b><small>RF24 songs need their video on screen</small><select value=${S.away} onChange=${e => setS({ away: e.target.value })} style=${{ marginTop: "6px", background: "#111", color: "#fff", border: "1px solid rgba(255,255,255,.15)", borderRadius: "6px", minHeight: "32px" }}><option value="originals">Switch to Chelsea Originals</option><option value="pause">Pause the music</option><option value="tile">Keep playing in a small video</option></select></span></label><label class="cr-tg"><span><b>Auto-start plays</b><select value=${S.autoSource} onChange=${e => setS({ autoSource: e.target.value })} style=${{ marginTop: "6px", background: "#111", color: "#fff", border: "1px solid rgba(255,255,255,.15)", borderRadius: "6px", minHeight: "32px" }}><option value="radio">RF24 soundtrack</option><option value="originals">Chelsea Originals (no video, no ads)</option></select></span></label>${tg("remember", "Remember playback position")}
      <label class="cr-tg"><input type="checkbox" checked=${st.shuffle} onChange=${e => { set({ shuffle: e.target.checked }); persistP(); }}/><span><b>Shuffle by default</b></span></label></div>
    <div class="cr-test"><span>Preview:</span>${[["click", "Interface"], ["lineup", "Cinematic"], ["kickoff", "Whistle"], ["goal", "Goal"]].map(([n, l]) => html`<button key=${n} onClick=${() => { ensureCtx(); setTimeout(() => play(n), 30); }}>${l}</button>`)}</div>
    <div class="cr-foot"><button class="cr-txt" onClick=${() => { S = { ...DEF }; persist(); applyLevels(); emit(); play("settings"); }}>Reset audio settings</button><small>Sound never starts until you interact with the page. All effects are original and generated in your browser. Settings are saved on this device.</small></div></div>`;
}
function Tile({ expand }) { // draggable mini video; position remembered on this device
  const [pos, setPos] = useState(() => load().tile || null), d = useRef(null);
  const clamp = (x, y) => [Math.min(Math.max(6, x), innerWidth - 206), Math.min(Math.max(6, y), innerHeight - 236)];
  const p = pos ? clamp(pos[0], pos[1]) : clamp(innerWidth - 218, innerHeight - 330);
  const down = e => { d.current = { sx: e.clientX, sy: e.clientY, x: p[0], y: p[1] }; e.currentTarget.setPointerCapture(e.pointerId); };
  const move = e => { if (!d.current) return; setPos(clamp(d.current.x + e.clientX - d.current.sx, d.current.y + e.clientY - d.current.sy)); };
  const up = () => { if (d.current && pos) save({ ...load(), tile: pos }); d.current = null; };
  return html`<div class="cr-tile" style=${{ left: p[0] + "px", top: p[1] + "px" }}>
    <div class="cr-grip" onPointerDown=${down} onPointerMove=${move} onPointerUp=${up} onPointerCancel=${up} title="Drag to move"><span>⠿ ${(cur() || {}).title || ""}</span>
      <button class="cr-ib sm" aria-label=${st.playing ? "Pause" : "Play"} onPointerDown=${e => e.stopPropagation()} onClick=${toggle}>${st.playing ? I.pause : I.play}</button>
      <button class="cr-ib sm" aria-label="Expand player" onPointerDown=${e => e.stopPropagation()} onClick=${expand}>${I.expand}</button></div>
    <div class="cr-dockslot"></div></div>`;
}
function Radio() {
  useP();
  const t = cur(), root = useRef(), ytOn = st.kind === "yt" && st.started;
  const [pageEl, setPageEl] = useState(null);
  useEffect(() => { const id = setInterval(() => { const e = document.getElementById("cr-pageslot"); setPageEl(p => p === e ? p : e); }, 250); return () => clearInterval(id); }, []);
  // keep the single YouTube iframe glued to whichever slot is showing (it is never re-parented, so playback never restarts)
  useEffect(() => {
    let r; const place = () => { const stg = root.current && root.current.querySelector(".cr-stage"); if (!stg) return;
      const slot = (st.mode !== "full" && document.querySelector("#cr-pageslot .cr-slot")) || root.current.querySelector(st.mode === "full" ? ".cr-full .cr-slot" : st.mode === "card" ? ".cr-card .cr-slot" : ".cr-tile .cr-dockslot");
      const show = ytOn && slot; stg.classList.toggle("on", !!show);
      if (show) { const b = slot.getBoundingClientRect(); Object.assign(stg.style, { left: b.left + "px", top: b.top + "px", width: Math.max(200, b.width) + "px", height: Math.max(200, b.height) + "px" }); }
      r = show ? requestAnimationFrame(place) : setTimeout(place, 400); };
    place(); return () => { cancelAnimationFrame(r); clearTimeout(r); }; });
  useEffect(() => { document.body.classList.add("has-radio"); document.body.classList.toggle("cr-open", st.mode === "full"); }, [st.mode]);
  const mode = m => {
    set({ mode: m }); persistP(); play(m === "full" ? "profile-open" : "profile-close"); if (m === "dock") setTimeout(awayFromVideo, 30); };
  const view = st.view || (ST.playlists[0] || {}).id, tabs = [...ST.playlists.map(p => [p.id, p.name]), ["queue", `Queue${st.queue.length ? " (" + st.queue.length + ")" : ""}`], ["favs", "Favourites"], ["settings", "Audio settings"]];
  const tab = st.tab === "settings" ? "settings" : st.tab === "list" ? view : st.tab;
  const favRows = ST.playlists.flatMap(p => tracks(p.id).map((t, i) => ({ pl: p.id, i, t }))).filter(x => st.favs.includes(tkey(x.pl, x.t)));
  const panelBody = () => html`
        <div class="cr-cols">
          <div class="cr-now">
            <div class="cr-disc"><span class=${"cr-vinyl big" + (st.playing ? " spin" : "")}></span><div class="cr-slot">${!ytOn && html`<${Art} t=${t} size="100%"/>`}</div></div>
            <div class="cr-meta"><div><b key=${tkey(st.pl, t || {})}>${t ? t.title : "Nothing playing"}</b><span>${t ? t.artist : ""}</span>${t && t.credit && html`<small>${t.credit}</small>`}</div>
              ${t && html`<button class=${"cr-ib" + (st.favs.includes(tkey(st.pl, t)) ? " fav" : "")} aria-label="Favourite" onClick=${() => favToggle(tkey(st.pl, t))}>${I.heart(st.favs.includes(tkey(st.pl, t)))}</button>`}</div>
            <${Progress}/><${Controls} big/><${Volume}/>
            ${ytOn && html`<p class="cr-legal">Played via YouTube's official player — YouTube may show ads it controls. Prefer no ads? Turn on “Ad-free sources only” in Audio settings.</p>`}
          </div>
          <div class="cr-side">
            <div class="cr-tabs" role="tablist">${tabs.map(([k, l]) => html`<button key=${k} role="tab" aria-selected=${tab === k} class=${tab === k ? "on" : ""} onClick=${() => set(ST.playlists.some(p => p.id === k) ? { tab: "list", view: k } : { tab: k })}>${l}</button>`)}</div>
            <div class="cr-tabbody" key=${tab}>
              ${ST.playlists.some(p => p.id === tab) && html`<p class="cr-note">${(ST.playlists.find(p => p.id === tab) || {}).note}</p><ol class="cr-list">${tracks(tab).map((tr, i) => html`<${Row} key=${i} pl=${tab} i=${i} t=${tr}/>`)}</ol>`}
              ${tab === "queue" && (st.queue.length ? html`<ol class="cr-list">${st.queue.map((q, j) => { const tr = tracks(q.pl)[q.idx]; return tr && html`<li key=${j} class="cr-row"><button class="cr-rp" onClick=${() => { st.queue.splice(j, 1); start(q.pl, q.idx); }}><span class="n">${j + 1}</span><${Art} t=${tr} size="40px"/><span class="tx"><b>${tr.title}</b><small>${tr.artist}</small></span></button>
                  ${j > 0 && html`<button class="cr-ib sm" aria-label="Move up" onClick=${() => { const q2 = st.queue; [q2[j - 1], q2[j]] = [q2[j], q2[j - 1]]; persistP(); pemit(); }}>↑</button>`}<button class="cr-ib sm" aria-label="Remove from queue" onClick=${() => { st.queue.splice(j, 1); persistP(); pemit(); }}>✕</button></li>`; })}</ol><button class="cr-txt" onClick=${() => { st.queue = []; persistP(); pemit(); }}>Clear queue</button>` : html`<p class="cr-note">Queue is empty. Use <b>+</b> on any song to play it next.</p>`)}
              ${tab === "favs" && (favRows.length ? html`<ol class="cr-list">${favRows.map(x => html`<${Row} key=${tkey(x.pl, x.t)} pl=${x.pl} i=${x.i} t=${x.t}/>`)}</ol>` : html`<p class="cr-note">Tap ♡ on a song to save it here.</p>`)}
              ${tab === "settings" && html`<${Settings}/>`}
            </div></div></div>`;
  const pagePortal = pageEl && ReactDOM.createPortal(html`<div class="cr cr-page" style=${{ "--glow": st.glow || "#d6b25e" }}>${panelBody()}</div>`, pageEl);
  return html`${pagePortal}<div class="cr" ref=${root} style=${{ "--glow": st.glow || "#d6b25e" }}>
    <${Stage}/>
    ${st.np && html`<div class="cr-np" key=${st.np.k} role="status"><${Art} t=${st.np.t} size="54px"/><div><small>NOW PLAYING</small><b>${st.np.t.title}</b><span>${st.np.t.artist}</span></div></div>`}
    ${st.notice && html`<div class="cr-notice" key=${st.notice.k} role="status">${st.notice.text}</div>`}
    ${st.mode === "dock" && ytOn && !pageEl && html`<${Tile} expand=${() => mode("card")}/>`}
    ${st.mode === "dock" && html`<div class="cr-dockwrap">
      <button class=${"cr-dock" + (st.playing ? " spin" : "")} aria-label="Open Chelsea Radio" onClick=${() => mode("card")}><span class="vinyl"><img src="assets/crest.png" alt=""/></span>${st.playing && html`<${EQ} on/>`}</button></div>`}
    ${st.mode === "card" && html`<section class="cr-card" aria-label="Chelsea Radio">
      <header><span class="lab"><${EQ} on=${st.playing}/> CHELSEA RADIO</span><button class="cr-ib sm" aria-label="Expand player" onClick=${() => mode("full")}>${I.expand}</button><button class="cr-ib sm" aria-label="Minimise player" onClick=${() => mode("dock")}>${I.min}</button></header>
      <div class="cr-slot">${!ytOn && html`<span class=${"cr-vinyl" + (st.playing ? " spin" : "")}></span><${Art} t=${t} size="100%"/>`}</div>
      <div class="cr-info"><div class="mq"><b key=${tkey(st.pl, t || {})}>${t ? t.title : "Nothing playing"}</b></div><small>${t ? t.artist : "Press play"}</small></div>
      <div class="cr-thin"><i style=${{ width: st.dur ? (st.t / st.dur * 100) + "%" : "0%" }}></i></div>
      <${Controls}/></section>`}
    ${st.mode === "full" && html`<div class="cr-full" role="dialog" aria-modal="true" aria-label="Chelsea Radio" onPointerDown=${e => e.target === e.currentTarget && mode("card")}>
      <div class="cr-panel">
        <header><span class="lab"><${EQ} on=${st.playing}/> CHELSEA RADIO</span><span class="grow"></span><button class="cr-ib" aria-label="Audio settings" onClick=${() => set({ tab: "settings" })}>${I.gear}</button><button class="cr-ib" aria-label="Minimise" onClick=${() => mode("card")}>${I.min}</button></header>
        ${panelBody()}
      </div></div>`}
  </div>`;
}
const el = document.createElement("div"); el.id = "cr-root"; document.body.appendChild(el);
ReactDOM.createRoot(el).render(html`<${Radio}/>`);
window.ChelseaRadio = { play, setS, applyPreset, state: st, settings: () => S, debug: () => ({ engines: genEngine.live || 0, voices, ps: yt && yt.getPlayerState ? yt.getPlayerState() : null, kind: st.kind, playing: st.playing }) };
})();
