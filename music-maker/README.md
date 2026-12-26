# Drift music maker

A page that writes music and plays it with real recorded instruments. Published at https://claude.ai/artifact/9hWvAhiKNZdXnD57y7bHqf

| File | What lives there |
|---|---|
| `composer.js` | Styles, moods, chords, tunes, backing patterns, drum beats, and reading a typed request. Turns a track plan into notes. No sound. Also runs in node. |
| `rock.js` | Data for the loud styles: chord runs, riffs, drum beats, line-ups with their effects, and the words that ask for them. |
| `players.js` | One player at a time: the list of effects, checks on lines and beats written for a player, and typed requests for a single instrument (`tweak`) or a family (`direct`). |
| `engine.js` | `MusicEngine`: loads the recordings, plays live, renders to WAV, MIDI and zip. |
| `app.js`, `index.html`, `style.css` | The page. Typed requests go to Claude when it is available, otherwise to `Composer.fromText`. |
| `lame.min.js` | lamejs 1.2.1 (LGPL), used only to make MP3 files. |
| `tools/build_samples.py` | Fetches the recordings, trims, tunes and levels them, and writes `samples/web/`. |

`samples/` is not in git (89 MB). Rebuild it with `python3 -I tools/build_samples.py SRC_DIR samples` (about 6 minutes), or take it from the
project files, `drift/music/samples/`.

## Licence of the sounds
Every recording is CC0 (public domain), checked in each source's own licence file: VCSL, VSCO 2 CE, FreePats Spanish Classical Guitar, Karoryfer's
Shinyguitar, Black And Green Guitars, Emilyguitar, Growlybass, Meatbass, Black And Blue Basses, Swirly Drums and Big Rusty Drums, and Virtuosity Drums.
Do not add the Salamander piano or jRhodes3d: those need credit (CC-BY).

## Adding things
- A style is one row in `STYLES`; a player row is `[instrument, what it plays, energy at which it joins, volume]`.
- An instrument is one row in `P` (or `D` for drums) in `tools/build_samples.py`, plus its middle note in `CENTRE` in `composer.js`.
- Effects per player live in `part.fx`: `amp` (crunch, dist, fuzz, heavy) with `drive` and `tone`, `double` (two takes, left and right), and amounts for
  `wah chorus phaser trem echo space octave radio`. `effects()` in `engine.js` chains them; `AMPS` holds the amp settings, levelled so all amps come out equally loud.
- A riff is one line of text in `RIFFS` in `rock.js` (format at the top of that table). The guitar and a `riffbass` always get the same riff.
- `part.line` (notes) and `part.beat` (drum patterns) are parts written for one player, usually by Claude; `cleanLine` and `cleanBeat` check them.
- `song.loud` (0 to 1) makes the saved file up to 5 dB louder; rock uses 0.8.
