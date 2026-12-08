# Working on this repo (read first, keep it short)

The main project is **`drift-fp/`**, a first-person game in plain HTML, CSS and JavaScript with no engine and no build step.
Other folders (`drift`, `drift-dash`, `arena`, …) are older prototypes: leave them alone unless asked.

## Keep each change cheap
The game is large. Never read whole files or the whole game. For each task:
1. Find the right file in the map below, then **locate code with grep** (`grep -n "^function name" drift-fp/js/*.js`)
   and read only that function (`sed -n 'A,Bp'`).
2. Change it with small, targeted edits.
3. Run **`node drift-fp/tools/smoke.js`** (8 s; add `--shots` for screenshots in /tmp). Add one check there for each
   new feature. Only write a bigger test or take screenshots when the change is visual or risky.
4. Update the README section the change touches, publish, commit.

## Map of `drift-fp/js/` (loaded in order; files share globals, so a file may only call later files' code at runtime, not at load)
| file | what lives there |
|---|---|
| 01-core | 320x180 buffer, palette and smooth shades (`shade`, `DKX`), the post pass: bloom, haze, lamp glows (`halos`), fog, floor reflections, mood grade (`present`), parallax depth `PLXD` |
| 02-audio | `sfx`, `snd` |
| 03-voxels | voxel models (`model`, `vmodel`, `up2`, `greedy`, level of detail), voxel people (`voxPerson`), `drawVox` |
| 04-surfaces | textures (`mk`, `wall`, `fitProp` for placed props, height maps `heightMap`, floors `FLT`, ceilings `CEILS`), props (`PROP_M`), lamps and lightmaps (`bakeLight`) |
| 04b-dressing | sparse 3D pipes, beams, ducts and pillars on plain indoor walls (`dressLevel`, `drawDressing`) |
| 05-state | `newState`, NPC list |
| 06-levels | switching levels (`useLevel`), the spire, district floor/ceiling tables, citizens, the tram |
| 06b-concord-art | the Concord's facade, ground and sky textures and its big set-piece models |
| 06c-districts | zoning tables and the generators (`getLevel`, `genBay`, `genCore`, `genArm`, `genSkiff`), tram stops |
| 07-buildings | building interiors |
| 08-city | factions, day and night, street life, items, jobs, the Pit |
| 09-ui | HUD helpers, toasts, gamepad (`pollPad`) |
| 10-player | player look and the character creator |
| 11-cyber | modules, the Kindled, the clinic |
| 12-story | dialogue (`talk`) and quests (`QUESTS` data) |
| 13-walk | walking, combat, the raycaster: `renderWalk` calls `drawFloors`, `drawWalls`, then sprites, `drawViewmodel`, `drawCrosshair` |
| 13b-stealth | stealth and melee: `stealthStat`, detection meters (`stealthTick`), `spotted`, noise, takedowns, head icons |
| 14-render3d | 3D mesh renderer (`drawMeshes`, `fillPoly`, `polySpans`), ship meshes |
| 15-flight | taking the helm, flying (`updFly`, `renderFly`), space combat, the cockpit, the Breakers |
| 16-inventory | pack items (`packItems`), suit menu keys (`toggleInv`, `invTab`, `invStep`, `useInv`) and the pause menu (`togglePause`) |
| 17-spacewalk | EVA (`updEVA`, first person `renderEVAfp`, sentries) |
| 18-prologue | the prologue mission, cinematics, wreck and Vigil levels |
| 19-main | title backdrop, keyboard and mouse input, main loop (`frame`), maps, touch, `start` (new game, test rooms) |
| 20-save | save and load (`saveGame`, `loadGame`, autosave, Continue) |
| 21-suit | the suit menu: radial wheel, the Equipment, Skills, Ship log and Map screens (`SUITS`, `renderSuit`), the 3D map hologram (`holoDraw`) |
| `content/` | **data files**, loaded last: `places/*.js` (`addPlace`), `quests/*.js` (`addQuest`). Format in `content/README.md` |

## Rules that keep it manageable as it grows
- **Content is data.** A new place or quest is one file in `drift-fp/content/` (see `content/README.md`), plus its
  script tag in `index.html`. Items, props and textures go into the existing tables (`ITEMS`, `PROP_M`, `WTEX`, …).
  Run `node drift-fp/tools/check-content.js` after any content change. Names and tone follow `drift-fp/WORLD.md`.
- **One goal per session.** Finish, test, publish and commit one thing before starting the next.
- **Test rooms** (title screen) are the place to try a system in isolation; add what a test needs to
  `content/places/test-rooms.js`, not to the real game.
- **A new system gets its own file**: `js/NN-name.js`, added to the script list in `index.html` and to the map above.
  Split a file once it passes ~2000 lines.
- One clear name per function, with a one-line comment above it saying what it is for. No copy-pasted variants.
- Now and then run `cd drift-fp && python3 tools/audit.py`: it lists unused functions, the longest functions and
  copy-pasted blocks. Keep the first and last at zero.
- Format after big edits: `npx prettier@3.8.1 --print-width 130 --arrow-parens avoid --write "drift-fp/js/*.js"`.
- Performance budget: under about 8 ms a frame in `smoke.js`'s Vigil timing on this machine. Avoid allocating arrays in
  per-pixel or per-polygon loops.

## `drift-core/`: the small training-room version
A stripped-down copy of drift-fp (same renderer and look) with only moving, shooting, stealth, enemy AI and a few friendly market people (`13j-people`, `13k-talk`), in one
training room. It starts straight in; no menus, quests, flight or saves. Use it to tune feel: `MOVE` in
`js/13a-move.js` (player), `AI` in `js/13c-ai.js` (guards), room and guard setups in `js/06-room.js`.
Test with `node drift-core/tools/smoke.js`; its README explains how movement and the AI work. Same rules as above;
keep it free of drift-fp's secondary systems. Changes to drift-core don't touch drift-fp, and the other way round.

## Publishing and git
- Artifact slug `f8b432f5-aa3b-411a-9417-0b865f232894`, read mode owner. Publish with `publish_files`, sending every
  changed file with its path (`index.html`, `css/style.css`, `js/NN-name.js`, `content/places/name.js`). The files already there stay.
- Develop and push on branch `claude/lucid-heisenberg-3a468g`. Before committing:
  `rm -rf drift-fp/shots drift-dash/shots drift-fp/*.png drift-dash/*.png drift-dash/pics/*.png`.
- Theme: distant, slightly dystopian future; no Western-European or real-world styling. Write replies in simple English.
