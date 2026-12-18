# Chelsea Radio — audio setup guide

Chelsea Radio is the site's music player and sound system. The player stays bottom-right and keeps playing while you move between pages.

## How sound works
- **Nothing plays until the visitor clicks or taps something.** Browsers block autoplay, and the site respects that. Music only starts when someone presses play.
- **One audio manager** (`js/radio.js`) runs for the whole site, so two songs can never play at once.
- **Every sound effect is original.** Clicks, whooshes, cinematic hits, whistles and crowd sounds are generated live by the browser's Web Audio API. There are no sound files to buy or license.
- **Matchday sounds only follow real events.** Whistles, goal celebrations and crowd ambience fire only when management publishes a live match in `js/data.js` (`LIVE`). Nothing is simulated.
- **Ducking:** music dips during cinematic moments like the intro, lineup reveal, signings and goals, then fades back in.
- **Hidden tab:** when the tab is in the background, effects and ambience go quiet. Music keeps playing.

## Adding songs (`js/soundtrack.js`)
Every song lives in that one file. Each track needs a `title`, an `artist`, and **one** source:

```js
{ title: "Song", artist: "Artist", youtube: "VIDEO_ID" }                    // official YouTube upload
{ title: "Song", artist: "Artist", files: ["audio/song.mp3", "audio/song.ogg"] } // a file you're licensed to use
{ title: "Song", artist: "Artist", gen: "menu" }                            // an original generated track
```
Optional fields: `art` (an image URL), `credit` (a line shown under the title), and `disabled: true` to hide a track without deleting it. You can also add a whole new playlist with `{ id, name, note, tracks: [...] }`.

### Official YouTube uploads (what the 5 RF24 songs use)
1. Find the song on the **artist's own channel**, or on its auto-generated **"Artist – Topic"** channel.
2. Copy the ID: the 11 characters after `watch?v=`.
3. Paste it as `youtube: "…"`.

These play through YouTube's own embedded player, which YouTube's terms allow. YouTube may show ads it controls, and the site is not allowed to skip or hide them. If an artist turns off embedding, the player skips that song by itself.

The video stays visible at 200×200 or larger while it plays, because YouTube's rules require that.

### Licensed audio files: no ads, no interruptions
Only upload files you have the rights to, such as a track bought with a licence or written permission from the artist. **Never use rips from YouTube, Spotify, Roblox or RF24.**
1. Put the files in an `audio/` folder next to `index.html`. Add an **MP3**, plus optionally an **OGG** as a fallback.
2. List them: `files: ["audio/love-fang.mp3", "audio/love-fang.ogg"]`. The player picks the first format the browser supports.
3. Keep files under about 8 MB each. GitHub Pages serves them fine.

To swap a YouTube song for a licensed file, replace `youtube: "…"` with `files: [...]` on that one line.

### Chelsea Originals
Six original instrumentals are composed live in the browser from presets: `menu`, `pulse`, `tunnel`, `stadium`, `ambient` and `pop`. They have no ads, need no downloads and have no licensing questions. The presets live in the `GEN` table in `js/radio.js` (tempo, key, chords, drums and lead).

## Sound effects
The library is the `SFX` table in `js/radio.js`. Each entry is a short recipe made from `tone()`, `noise()`, `chord()`, `whistle()` and `roar()`.

| Group | Sounds |
|---|---|
| Interface | click, hover, nav, dropdown, select, profile-open/close, search, notify, success, error, settings, download, formation, drag, drop |
| Cinematic | intro, tunnel, player-intro, lineup, signing/transfer, trophy/award, countdown, announcement |
| Matchday | kickoff, restart, halftime, fulltime, goal, reaction, sub, score, victory |

To trigger a sound from your own code, use `sfx("lineup")` in `js/app.js`, or call `dispatchEvent(new CustomEvent("cfc:sfx", { detail: "lineup" }))`. Each sound has a minimum gap between plays, so it can't machine-gun.

## Settings visitors get
Open the ✦ button (bottom-left) and choose **Audio & music settings**, or use the gear icon in the player.
- **Presets:** Cinematic, Matchday, Music only, Minimal, Silent, Custom.
- **Volume:** master, plus separate volume and on/off for music, interface, cinematic, stadium ambience and matchday.
- **Toggles:** mute all, hover sounds, fade between songs (the current song fades out over its last 3 seconds, then the next starts — not a true overlap crossfade), music ducking, pause music when a video or broadcast opens, ad-free sources only, remember playback position.

Everything is saved in the browser (`localStorage`, key `cfc:audio`). Nothing is sent anywhere, and the site needs no API keys.
