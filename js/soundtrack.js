/* CHELSEA RADIO — soundtrack configuration. Add or remove songs here; nothing else needs editing.

   Each track needs: title, artist and ONE source:
     youtube: "VIDEO_ID"      → the official upload, played through YouTube's own embedded player (legal; YouTube may show its ads)
     files:   ["audio/song.mp3", "audio/song.ogg"]   → audio files YOU have the rights to (upload them to the audio/ folder). No ads.
     gen:     "preset"        → an original track generated live in the browser (Chelsea Originals)
   Optional: art (image URL), credit (shown under the title), disabled: true (hides a track without deleting it).

   Only use official uploads or files you are licensed to use — never ripped copies. */
window.SOUNDTRACK = {
  playlists: [
    { id: "radio", name: "Chelsea Radio", note: "RF24-inspired soundtrack · official uploads via YouTube", tracks: [
      { title: "LOVE FANG",        artist: "MOTO BANDIT",       youtube: "kBpw4M3TTdE", credit: "Official upload · MOTO BANDIT" },
      { title: "Bubbles",          artist: "J4eva",             youtube: "2JV9PVxKin8", credit: "Official audio · J4eva – Topic" },
      { title: "Best Friend",      artist: "The Moving Stills", youtube: "b9qXOD-oKQs", credit: "Official video · The Moving Stills" },
      { title: "Nice Clean Shirt", artist: "Beeef",             youtube: "FD4gd1ARCEo", credit: "Official audio · Beeef – Topic" },
      { title: "Now You Know",     artist: "Peli Gene",         youtube: "1d_ONwBNvDg", credit: "Official audio · Peli Gene – Topic" }
    ] },
    { id: "originals", name: "Chelsea Originals", note: "Original instrumentals generated in your browser · no ads, no downloads", tracks: [
      { title: "Matchday Menu",   artist: "Chelsea Originals", gen: "menu",    credit: "Indie rock · original" },
      { title: "Blue Pulse",      artist: "Chelsea Originals", gen: "pulse",   credit: "Electronic · original" },
      { title: "Tunnel Walk",     artist: "Chelsea Originals", gen: "tunnel",  credit: "Cinematic · original" },
      { title: "Stadium Lights",  artist: "Chelsea Originals", gen: "stadium", credit: "Stadium instrumental · original" },
      { title: "Late Kickoff",    artist: "Chelsea Originals", gen: "ambient", credit: "Ambient menu · original" },
      { title: "Golden Hour",     artist: "Chelsea Originals", gen: "pop",     credit: "Alternative pop · original" }
    ] }
  ]
};
