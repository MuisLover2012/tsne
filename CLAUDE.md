# Working on this repo (read first, keep it short)

The main project is **`drift-game/`**: a first-person stealth-action game in plain HTML, CSS and JavaScript, no engine,
no build step. **Read `drift-game/PLAN.md` first**: it says what we're building next and the rules for adding systems.
- `drift-core/` is the training room it grew from (frozen; tune feel in drift-game now).
- `drift-fp/` is the older, bigger prototype: reference only. Its systems are rebuilt in drift-game one at a time.
- Other folders (`drift`, `drift-dash`, `arena`, …) are older prototypes: leave them alone unless asked.

## Keep each change cheap
The game is large. Never read whole files or the whole game. For each task:
1. Find the right file in the table in `drift-game/README.md` ("Files"), then **locate code with grep**
   (`grep -n "^function name" drift-game/js/*.js`) and read only that function (`sed -n 'A,Bp'`).
2. Change it with small, targeted edits.
3. Run **`node drift-game/tools/smoke.js`** (about 20 s; `--shots` for screenshots in /tmp). Add one check there for
   each new feature. After changing combat numbers, also run `tools/rush.js` and `tools/tactical.js`.
4. Update `README.md` (the section the change touches) and tick `PLAN.md`; publish; commit.

## Animation: the standard (`drift-game/ANIMATION.md`)
**Every animation follows `drift-game/ANIMATION.md`**: story moments play in first person in the game, not as cutscenes;
nothing cuts into anything (bodies, furniture, held things: 4 cm at most, measured with
`node drift-game/tools/acting.js NAME --check`); movement is realistic (no stretching limbs, no pops); furniture is built
to the body's heights. Read it before building or changing a pose, a scene, a hold or a seat.

## How drift-game is put together
- Files load in order and share globals: a file may only call later files' code at runtime, not at load.
- **Layers**: engine → core play (moving, combat, AI, stealth, people) → systems → content. Core play never calls a
  system directly: it `emit`s an event and systems listen with `on` (`js/05a-events.js`).
- Numbers that gear or skills may change are read through `stat(key, base)`; sources use `addMod` / `dropMods`
  (`js/05b-stats.js`).
- Every system with state registers a part with `saveable(name, save, load)` (`js/18-save.js`).
- **A new system gets its own file** `js/NN-name.js`, a script tag in `index.html`, a row in the README's file table,
  and a test room or setup to try it in isolation. Split a file once it passes ~2000 lines.
- **Content is data**: levels (rooms, lamps, guards, people) are files in `content/levels/`, one per place, format in
  `drift-game/content/README.md`. No level's details in `js/`. Items, skills and gear go in tables, not code.
- One clear name per function, with a one-line comment above it. No copy-pasted variants.
- Run `cd drift-game && python3 tools/audit.py` now and then: keep "never used" and "repeated blocks" at zero.
- Format after big edits: `npx prettier@3.8.1 --print-width 130 --arrow-parens avoid --write "drift-game/js/*.js"`.
- Performance: about 9 ms a frame in smoke's timing on this machine; don't let it creep up. Avoid allocating in
  per-pixel loops. For renderer changes, check the frames stay identical unless the change is meant to show.
- **One goal per session.** Finish, test, publish and commit one thing before starting the next.

## `drift-fp/` (reference only): where its systems live, for porting them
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

## Publishing and git
- drift-game is published as its own artifact (URL in `drift-game/README.md`); send every changed file with its path
  (`index.html`, `css/style.css`, `js/NN-name.js`). The files already there stay. drift-core and drift-fp have their own.
- Develop and push on branch `claude/lucid-heisenberg-3a468g`. Before committing:
  `rm -rf drift-game/shots drift-core/shots drift-fp/shots drift-dash/shots drift-fp/*.png drift-dash/*.png drift-dash/pics/*.png`.
- Theme: distant, slightly dystopian future; no Western-European or real-world styling. Write replies in simple English.
