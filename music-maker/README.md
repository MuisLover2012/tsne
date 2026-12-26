# Drift music maker

A page that writes music and plays it with real recorded instruments. Published at https://claude.ai/artifact/9hWvAhiKNZdXnD57y7bHqf

| File | What lives there |
|---|---|
| `composer.js` | Styles, moods, chords, tunes, backing patterns, drum beats, and reading a typed request. Turns a track plan into notes. No sound. Also runs in node. |
| `engine.js` | `MusicEngine`: loads the recordings, plays live, renders to WAV, MIDI and zip. |
| `app.js`, `index.html`, `style.css` | The page. Typed requests go to Claude when it is available, otherwise to `Composer.fromText`. |
| `lame.min.js` | lamejs 1.2.1 (LGPL), used only to make MP3 files. |
| `tools/build_samples.py` | Fetches the recordings, trims, tunes and levels them, and writes `samples/web/`. |

`samples/` is not in git (80 MB). Rebuild it with `python3 -I tools/build_samples.py SRC_DIR samples` (about 6 minutes), or take it from the
project files, `drift/music/samples/`.

## Licence of the sounds
Every recording is CC0 (public domain), checked in each source's own licence file: VCSL, VSCO 2 CE, FreePats Spanish Classical Guitar, Karoryfer's
Shinyguitar, Black And Green Guitars, Emilyguitar, Meatbass, Black And Blue Basses, Swirly Drums and Big Rusty Drums, and Virtuosity Drums.
Do not add the Salamander piano or jRhodes3d: those need credit (CC-BY).

## Adding things
- A style is one row in `STYLES`; a player row is `[instrument, what it plays, energy at which it joins, volume]`.
- An instrument is one row in `P` (or `D` for drums) in `tools/build_samples.py`, plus its middle note in `CENTRE` in `composer.js`.
