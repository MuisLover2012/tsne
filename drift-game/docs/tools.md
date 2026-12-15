# Drift: tools

Part of the game's notes; the index of all notes is `README.md`. File names here are from `drift-game/`.

## Tools
- **Where the checks are:** `tools/smoke.js` is only the runner (helpers, sections, seeded luck). The checks are in
  `tools/smoke/`, one file per part: `core-01-moving.js` ... `core-13-menu-controls.js`, `gpu.js`, `editor.js`,
  `intro-01-row.js` ... `intro-04-engine-wear.js`, `lift.js`, `speed.js`, `deck.js`. Find a check with
  `grep -n "text of the check" drift-game/tools/smoke/*.js`. The parts of one section run in order on the same page and share
  one object (`SMK`): a part takes the names it uses from it at its top and hands on what later parts use at its end. Add a
  check to the part it belongs to; for a new part, add a file and its name to the section's list in `smoke.js`.
- `python3 tools/split.py js/FILE.js LINE:NAME:"TITLE" ...` (from `drift-game/`): cuts a long file into parts without changing
  what the game does. Lines from LINE on move to `js/NAME.js` (the comment above LINE goes along), script tags are added
  straight after the old file's in `index.html` and `editor.html`, and every part is checked to parse. Then add rows to
  `docs/files.md` and run smoke.
- `python3 tools/audit.py` (from `drift-game/`): unused functions, longest functions, repeated blocks, and the file checks:
  every `js/` file is loaded by `index.html`, has a row in `docs/files.md`, and none is over 900 lines.
- `node drift-game/tools/smoke.js` (`--shots` saves screenshots to /tmp). It runs in sections, each in its own browser context
  that is closed when the section ends (so memory is given back): `core` (the training room, most checks), `gpu`, `editor`,
  `intro` (the playable intro, Berth Row to the docks), `lift` (the lift ride and the chat), `speed` (frame cost of the intro places) and `deck`. To try just your part:
  `--only intro` (or `--only intro,lift`; `--list` shows the names), `--until "text"` stops a section right after the first check
  whose name contains the text, `--timing` puts the elapsed seconds before each check, `--noseed` turns off the fixed random
  numbers. Every page gets the same seeded `Math.random`, so a check does the same thing every run (a check that fails now fails
  every time: that is a real fail, not luck). Checks that wait on the machine's speed (the live key loop, the lift ride's slow
  build) wait for the result instead of a fixed time. It checks: start, movement, slide,
  dodge, wall collision and sliding, vault, lean, look, patrol, the meter, cover, spotting, shooting, chase, hearing,
  noise-maker, lamps, breaking props, pillars that blow (and guards using them), torches, the market's people, disguises and hidden bodies, the long alert, tempers and rank, hotheads, ship wings, events, stats, saving, searchlight, power cycle, alarm beacons, eight guards, takedown, dragging, callouts, going down, three guards, the console, pause, frame time, no page
  errors.
- `node drift-game/tools/framehash.js --save` then `node drift-game/tools/framehash.js` (a minute or two): proves a change
  keeps the pictures identical. It draws every level in `LEVELS` from 5 fixed spots (the spawn and four spread through the
  map, each facing its longest view) with a fixed clock and fixed random numbers, and hashes each frame after the finishing
  pass. `--save` writes the baseline (`/tmp/framehash/base.json` and a small picture per spot); with no flag it compares and
  lists the spots that changed with the pixel count, and saves `diff-LEVEL--SPOT.png` (baseline | now | changed pixels red).
  Exit code 1 if any spot changed. Save the baseline on the commit you start from, before your change. `--levels a,b`,
  `--spots N`, `--list` (print all hashes), `--base FILE`, `--out DIR`, `--quality 1|1.5|2`.
- `node drift-game/tools/glitchsweep.js [--places a,b] [--spots 40] [--angles 8] [--out dir/]` (a few minutes; the Well alone
  needs about a minute to warm its models): the drawing-error sweep. For every level it stands the camera on spread walkable
  spots, looks 8 ways at 3 pitches with the frame buffer pre-filled with a magic value, and reports every pixel
  `renderWalk` never drew (holes), plus a "hall of mirrors" test (a patch that stays fixed on screen after a 1.7 degree turn,
  and runs of identical columns). Writes `sweep.json`, `sweep.md` and cropped stills. Hole counts should be zero.
- `node drift-game/tools/framewalk.js [--places a,b] [--cap 500] [--quick] [--verbose]` (3 to 4 minutes, one browser a place):
  walks a fixed route through Berth Row (the shove), the Well, the Dry Cell (the man walks in) and the docks in the page's
  own loop (requestAnimationFrame on, seeded luck), and times every frame plus a self-time per system (wrapped with
  `performance.now`: drawVox, present, drawWalls, rigWarp, halos, ...). Writes median, p95, p99, worst and the worst 10
  frames (JSON and markdown) to /mnt/project-files/drift/intro/engine/speed/. Numbers move with machine load: compare runs
  taken at similar load (`uptime`).
- `node drift-game/tools/editor-artifact.js [folder]`: builds the stand-alone level editor (see "Level editor").
- `node drift-game/tools/rush.js [runs] [noplan]` and `node drift-game/tools/tactical.js [runs] [ambush]` (about 30 s
  each): the difficulty checks above. Run both after changing `TAC`, `AI`, `PLAN`, `SHOT` or guard health.
- `node drift-game/tools/acting.js NAME --check` / `--at T,..`: every touch in a cutscene measured (gap, depth, out of
  reach), or frames with plain close views next to the game picture (`tools/lab.js`). Test scenes: `tools/acting/*.scene`.
- `node drift-game/tools/cutscene.js NAME` (a few seconds): a cutscene's timeline, its warnings and a contact sheet in
  /tmp, without playing it; `--at 4,9` for single frames, `--file` for a draft, `--video` for a .webm, `--mp4 --size 1280x720` for a smooth .mp4 with sound, `--wav` for the sound. See `CUTSCENES.md`.
- `node drift-game/tools/scene.js` (a few seconds): watch the AI. Sets up a guard setup, places you, steps the game and
  saves frames of your view beside a top-down map (every guard's state, role or job, view cone, path and callouts), a
  contact sheet, a log of state changes and shouts, and with `--mp4` a clip, in /tmp/drift-scene. `--setup Squad --alert
  --god --you shoot`, `--you "walk:6,5;14,5"`, `--script file.js` for your own `sceneSetup()` and `sceneStep(t)`. Options
  at the top of the file.
- `node drift-game/tools/poses.js [move ...]` (a few seconds a move): your own body in third person through wallrun,
  hang, slide, run, crun, carry, carryrun, carrycrouch, shield, drag, dragcrouch, choke, bandage, dodge and jump, frame by frame from three camera angles
  (a fixed orbit round your body, so a drawn gun or a held guard doesn't turn the camera with you)
  into /tmp/poses/MOVE.png, and for each frame how much of the body is inside a wall or under the deck and the gap
  left to the wall (`tools/clip.js`, also used by smoke; its `heldOverlap` counts how much of a carried body or a human shield sits inside yours, which smoke keeps near zero; `handGaps` gives how far each hand is from the held body). Animation rules it checks: nothing through walls or the
  deck; on a wall the feet or hands touch it (gap under about 5 cm).
- `node drift-game/tools/fx.js` (about 15 s): watch particle effects. Flies the runner through thrust, boost, a hard turn
  and coasting (`--cam side` or `orbit` to see the plume's shape), or with `--deck` shoots a pillar until it leaks, sparks,
  blows and burns; draws every frame from a fixed clock into /tmp/drift-fx/fx.mp4 and stills.
- `node drift-game/tools/busyperf.js` (about 1 min): frame times in the real loop (requestAnimationFrame on) in the intro's busy spots:
  walks into each place (the level change and its first frames timed), stands where most people are and turns over them; prints the
  median, p95, p99 and worst frame, the CPU time of a frame from a trace (what other work on the machine does not add to), the slowest
  frames and what took the time in each, and per system (walls, floors, bodies, acting, `present`, haze, fx ...). `--gpu`, `--places`,
  `--secs`, `--root DIR` (another copy of the game, to compare), `--json`.
- `node drift-game/tools/perf.js` (about 40 s): frame times. Plays the calm deck, a fight with every guard, the market,
  the spacewalk and flying, and prints per scene the average and 95th-percentile milliseconds split into update, drawing,
  HUD and the finish, then the functions taking the most time. `--gpu` times the graphics-card finish (in a small window,
  so the emulated card keeps up), `--only fight`, `--frames 240`, `--quality 2`.
- `node drift-game/tools/editor.js` (about 10 s): the level editor. Opens it with no console errors, exports every level
  and evaluates the text back to the same data, moves a prop, clicks Play-test and checks the game has that level with the
  moved prop, then O back to the editor.
- `cd drift-game && python3 tools/audit.py`: unused functions (one the tools call, a test hook like `pickBuild`, counts as used), longest functions, copy-pasted blocks.
