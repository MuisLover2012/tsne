# Content: levels and missions as data

Everything you play through lives here, apart from the code. The code in `js/` is the **systems** (moving, guards,
stealth, menus, saving); the files here are **content** (places, who is in them, and later what you have to do there).
Changing a system never means editing a level, and adding a level never means editing a system.

```
content/
  lift-car.js          `liftCar({ x, y, face, verb, to, floor })`: the one lift car every level uses (loaded before the levels); the ride is js/18x-transit.js
  levels/
    training-deck.js   the training deck (the place the game starts in)
    raider-cutter.js   inside a raider's cutter, boarded after a ship fight (js/17e-board.js)
    runner.js          Runner Seven, your own ship, the same hull as outside (`RUNNER_GEO`, `runnerYard`): drive room, lock, hold, stair, bridge (js/17f-cabin.js)
    runners-deck.js    the club on the runners' deck, with a stage, a band and a big window onto the fleet (the opening cutscene)
    lift-test.js       two lift lobbies that prove the lift car (`lift-test`, `lift-test-b`)
    berth-row.js       Berth Row and your room (Berth 31) with the lift at its end: the playable intro
    well.js            the Well, the main hall: a stepped atrium, one straight stair on its axis from the lift to the Dry Cell, five units, a market on the plaza, the docks corridor (shares WELL_GEO)
    berth-four.js      berth four, the hall your runner lies in: high balcony, stair, gangway to her hatch, catwalk (js/17q-berth.js, js/04l-berthfour.js)
    dry-cell.js        the Dry Cell, the bar at the bottom of the Well, with the Stranger
    docks.js           the docks, one floor under the Well: a lock, a long hallway down a stair, a bay with three bridges over a gulf and a glass wall onto the moored ships (the end of the built intro; shares DOCKS_GEO)
  life/
    berth-row.js       the little scenes between the people of Berth Row (js/18v-life.js, guide LIFE.md)
    well.js            the 40 people of the Well: queue, tout, collectors, preacher, dynamo hands, stall keepers, cook, fixer, traders, wardens ...
    dry-cell.js        the few worn people of the bar (js/18v-life.js)
    docks.js           the docks' crews and cargo: porters, a purser and her line, the dock boss, a parting, watchers, wardens
    *-talk.js          overheard talk in Berth Row, the Well and the Dry Cell (`talkLines`, js/18w-chat.js)
  quests/
    intro-side.js      the three side jobs while you wait for the man (addQuest, js/18y-quests.js)
  skills.js            the skill trees, the stats and where you start from (js/15b-skills.js)
  intro.js             the intro's words, numbers and the hand-over scene (js/18u-intro.js)
  space/
    hull-raid.js       raiders on the hull: a fight on a spacewalk (addEvaFight, js/17b-evafight.js)
    cutter-raid.js     raider cutters: a ship fight (addShipFight, js/17c-flight.js)
    ship-types.js      enemy ship types: how each flies and what it fires (js/17c-flight.js, js/17k-volleys.js)
    ladder.js          ship fights that get harder one after another (ladderFight, js/17c-flight.js)
```

## Adding a level (or a mission's place)
1. Copy `levels/training-deck.js` to `levels/<name>.js` and change the data. Keep one place per file.
2. Add a script tag for it in `index.html`, under the training deck's tag.
3. Go there with `useLevel("<id>")` (for now from the browser console; missions will call it).
4. Add a smoke check that the level loads (`tools/smoke.js`).

The level editor (`editor.html`, see the README's "Level editor") can also make a level or change one and **Export** it as text in
this format; save that as `levels/<name>.js` and do step 2. Its Play-test button tries the level in the game before you export.

Each file only calls `addLevel({ ... })`. Plain data, no game logic; a short loop to place a row of props is fine.

## The level format (`addLevel`, built by `js/06-level.js`)
| key | what it is |
|---|---|
| `id`, `name` | short id used in code and saves; the name players see |
| `w`, `h` | size in cells (one cell is one wall block) |
| `rects` | open floor: `[x0, y0, x1, y1]` boxes of cells; everything else is wall |
| `plates` | optional: deck plates picked by hand, `[[x, y, n]]`: 0 treaded, 1 four small ones, 2 a grating, 3 a hatch (else each cell of the plain deck gets one by lot) |
| `doors`, `pillars` | `[x, y]` cells: sliding doors, and solid cells inside open floor. Pillars are machinery: shot enough they blow apart (`js/13p-break.js`) |
| `props` | cover and furniture: `[model, x, y, facing]`, or `[model, x, y, facing, z]` for something standing up on something else (gear on a stage). Models are in `PROP_M` (`js/04-surfaces.js`): crate, crateM, stack, barrel, console, chest, counter, shelf, vending, bench, table, planter, barrier (heavy cover), closet (a tall louvred gear closet someone can hide in, in a cutscene); for a club: riser (a low stage, 4/32 high), drape, booth, rtableA / rtableB (round tables, with a shaded lamp or a bottle), chair, keys, bass, drums, amp, mic, rig (lamps over a stage), neon / neonB (signs in a made-up script). Which ones break, and how much they take, is the `BREAK` table in `js/13p-break.js` |
| `lamps` | baked lamps: `{ x, y, r: reach, i: brightness, c: [r, g, b], fl: 1 to flicker, z: height, hang: true }`; a broken lamp: `fl: "buzz"`, `"flicker"` or `"dying"`, or `dead: true` (see "Disarray" below) (`hang`: a pendant lamp prop is the fitting, so no ceiling lamp is drawn), `cone: false`: no shaft of light drawn under it in the air |
| `glass`, `view` | `glass`: `[x, y]` wall cells that are big windows (see-through panes in a frame, `WTEX.G`). `view`: what you see through them (`js/13q-window.js`), drawn only on levels that have one: `{ face, at: [x, y], seed, heading, stars, far, band, concord: { u, v, r }, layers: [{ d, n, size: [a, b], v: [a, b], dim, ships: [[u, v, size, kind, yaw]] }], shuttles: [{ d, v, from, to, time, size, phase }] }`. `face` is the way the window looks out, `at` its middle; u and v are tangents left/right and up/down of that line; each layer is a distance (farther moves less as you walk: parallax), with `n` random old ships plus any listed (`kind`: ark, spine, hab, hauler, needle); `concord` places the Concord (two rings round its reactor sphere, the dock below) |
| `lights` | lights that move or change (`js/13e-lights.js`): `sweep` (searchlight from `a` to `b`), `cycle` (blacks out: `on`, `off`, `ph` seconds), `alarm` (red beacon once the alarm is up) |
| `work` | named spots where guards work: `{ x, y, fa: facing, kind: console / watch / inspect / rest, t: [min, max] seconds }` |
| `talks` | pairs of spots where two guards meet and talk |
| `leap` | the height of the level's ground: every higher floor is a thing standing on it that you can leap onto (`js/13y-heights.js`) |
| `rails` | on a `tall` or `leap` level: low rails that hide who crouches behind them, `[x, y0, y1, top]` (top over the level) |
| `tall` | galleries over a hall: shots, looks and people's ways mind how high the floors are; you do not leap (`CUR.rise`, 13y) |
| `shafts` | beams of light that fall into a hall: `[[from x, y, z], [to x, y, z], strength, width]` (13wa) |
| `earshot` | on a place far wider than a room: how many cells off you still hear the crew's small talk (13f-duty) |
| `hull` | the level lies outside, on a hull in space: `{ at, deck, big, concord, pull: [gravity, a jump's speed], roofs }` (`js/17y-hulldeck.js`) |
| `yardFloor` | `[x0, y0, x1, y1]` boxes whose tops and sides the yard draws (containers), so the plain floor there is left out |
| `yardWalls` | `[x0, y0, x1, y1]` boxes of cells whose upright sides a face of the yard covers whole: nothing is painted there |
| `yard.hides` | `true`: a great hall the yard nearly covers: it is painted before the walls, far thin bars are left out and props hidden behind others skipped; `behind: { key, x }` on a model leaves it out while that leaf is shut |
| `setups`, `setupStart` | guard setups: `{ name, foes: [guard, ...] }`; a guard is `{ name, x, y, fa, duties: [...] }` or `patrol: [[x, y], ...]`, `heavy: true` for armour, `elite: true` or `boss: true` (a takedown only opens it up), `holds: true` (holds a post in a fight that a system runs, js/18zea-walls.js: no run of fire hits them there), `thermal` (true or false: a thermal sight that smoke doesn't fool; heavies have one unless `thermal: false`), `temper` (reckless, tactical, timid, steady), `hp` (its health, else 130, a heavy's 230), `harm` (how hard its bolts hit: a share of the usual), `rank` (0 untrained .. 1 drilled, default 0.5), `net` (its radio net, default "unvoted"; js/13n-alert.js), `wear` (changes to the guards' look, `EO`), `carry` (what is on its body besides its charge packs when you search it: `[[kind, n], ...]`, kinds in `LOOT_KINDS`, js/18e-loot.js: cells, stim, seal, decoy, wrap, vest, plate, sidegun), `suit` (the space suit it wears, a gear id of js/18a-gear.js: taken off the body it is yours, in place of a uniform). `voice`: how it sounds (a name in `VOICES` in js/02c-mumble.js: mid, low, deep, high, woman, child, old, oldwoman, muffled, radio; or `{ of: name, f, tract, mouth, ... }`); left out, it's worked out from heavy, temper, rank and name. Duties: a work spot's name, `"w:x,y"` to walk to a point, `"talk:<pair>:<0 or 1>"`, or `{ x, y, fa, kind, t: [least, most], say: [line, answer] }` (`say`: what it says as it gets there, and what the nearest other answers) |
| `market`, `people` | friendly people (`js/13j-people.js`): named spots, `hide` corners to run to, and each person's look (`wear`), loop of `tasks` and `bonds` |
| `stash` | spots that hide a body for good: `[{ x, y, n: "cargo bin" }]` (js/13m-disguise.js); put a prop there too |
| `chests` | chests to take from and store in: `[{ x, y, n: "Supply chest", items: { cells: 24, stim: 1, seal: 1 } }]` (js/18g-chests.js); put a `chest` prop there too; `guns: true` makes it hold every gun type, to take as your main gun |
| `wait` | a bench to wait a few hours on: `{ x, y, n }` (js/13n-alert.js) |
| `pairLines` | lines two people trade on a paired task: `{ "a-b": [[a's line, b's line], ...] }`, ids in order. A person may also have `voice` (as for guards), `temper: "hothead"`, `armed: true`, `goal` (what it tells you it's after) and its own `calls` |
| `spawn` | where you start: `[x, y, facing]` |
| `walls`, `ceil`, `air`, `amb`, `gain` | look: wall texture set (`WV`: ship, hangar, walk, council, south, club), ceiling height, haze and fog, how dark the shadows are and how bright the pools |
| `grade` | optional: the room's own cold grade, 0..1 (as a scene's `grade cold K`): everything steel-blue but its warm, bright lights; Runner Seven's night lighting uses 0.8 |
| `seed`, `dress`, `dust` | the random seed and how much pipe and duct dressing the walls get; specks of dust in the air |
| `console` | optional: the console that cycles the guard setups (`{ x, y, n, hint }`) |
| `helm` | optional: the helm of your runner, docked outside (`{ x, y, fight }`, `js/17c-flight.js`); `fight` names a ship fight in `content/space/` that finds you out there |
| `boardExit`, `strongbox` | optional, for a ship you board (`js/17e-board.js`): the lock back to your runner `{ x, y }`, and the crew's take `{ x, y, cr, seekers, seal }` |
| `cabin` | optional, for your own ship's deck (`js/17f-cabin.js`): `{ helm: { x, y }, bunk: { x, y }, locker: { x, y }, bunks, galley }`, the seat back to flying, the bunk (and crew bunks) to sleep, the lockers, the galley's hot ration |
| `tiles` | wall cells with a look of their own: `{ L: [[x, y], ...], N: [...] }`, each key a texture in `WTEX` (04-surfaces, 04d-berth: L clean lift steel (content/lift-car.js), N the bathroom's green tile (04e), W and V rim cell doors with a lit and a dead lamp (M and U the same under the Well's concrete), B the Dry Cell's door leaf, A H E the fronts of the Dry Cell, the Hiring Hall and the store in the Well, p q the pawn counter's window and door, d the docks corridor's banded concrete, g the docks gate, I the Well's truss piers, F a sealed bulkhead leaf for a hall's dead end; js/04f-docks.js: f the dock's glass (clear panes show the `view`), a an airlock collar, j a bridge's girder side and y the gulf's plated side for `faces`); the docks' rot, also in 04f: `dG` the banded hallway wall grimy, `dX` with its lit line dead, `dS` a leak's dark streak down it, `dP` a paler welded patch plate, `wS` / `wP` the hull plate with a streak / a patch; js/04l-berthfour.js: `b4a` the hatch to berth four on the docks, `b4k` plain dark |
| `doorTex`, `warm` | `doorTex`: `{ "*": "K", "36,7": "L" }` gives door cells a `WTEX` look; `warm`: 0 to 1, lit surfaces take amber lamplight, shadows stay cold (js/13-walk, 18r `washLight`); `warmHue: [r, g, b]` its colour (default the stage's reddish one; the Well uses `[1.42, 0.9, 0.5]`, hot amber) |
| `bareDoors`, `shell`, `hall`, `bridge` | `bareDoors: [[x, y]]`: framed doors the engine draws nothing of and still holds shut (a ship's hatch, drawn with her). `shell: true`: the room round you is a `yard` model, so the engine draws no outer walls, no lowest floor and no ceiling (berth four; it saves time). `hall`: berth four's measures, shared by walking and flying (js/17q-berth.js). `bridge: { seat: [x, y], cr }`: the level is the inside of the ship you fly, her glass shows the space outside, and at the helm you sit down on `seat`, `cr` low (js/17p-bridge.js). `launch: { seat, cr }`: the same for a small ship that is only part of the level, from the moment its hatch opens (js/18zf-launch.js) |
| `noVault`, `reads` | `noVault: true`: no prop in the level offers the vault prompt (the Well's shops; Runner Seven and her boarded and berthed copies). `reads: [{ x, y, ask, note, reach? }]`: something to read, E near it shows `note` for a few seconds (`js/18wa-reads.js`); `learn: [keeper, { good: price }]` on a price board teaches rival prices to haggle with (`js/18we-sway.js`) |
| `holds`, `unlocked`, `fx`, `life` | doors held open, shut or part open `[[x, y, 0..1]]` (a shut one says "Locked." on E, unless it is in `unlocked: [[x, y]]`, which E slides open until you walk away); ambient decay `[{ k: "steam" \| "sparks" \| "drip", x, y, z, ... }]`; the name of a list of life scenes (`addLife`). All in `LIFE.md` |
| `locks`, `panels` | hands (js/18wg-hands.js): `locks: [{ x, y, tier: 1..5, key?: item id, code?: "0419", n? }]` on a shut `holds` door (or at an exit's x, y): a key you carry or a code you have read opens it at once, else picks (tier ≤ Reflex/2 + the picks' grade) and the ring minigame. A chest takes `lock: { tier, key?, code? }`. `panels: [{ x, y, tier, does: "door x y" \| "lights" \| "records <faction>", n }]`: a node grid to route through with a jack. A read with `code` teaches that code |
| `lift`, `intro` | the lift: `{ door: [x, y], doors: [[x, y], ...] (a wide lift: all open together), look: [turn, pitch] (a slow look on arriving), at: [x, y], panel: [x, y], arrive: [x, y, facing], to: level id floor, verb }` (js/18x-transit.js: E on the panel rides to `to`, where you arrive standing at its `lift.arrive` with the door opening); `intro`: where the intro's door, closet and goal are (berth-row.js) |
| `step`, `nowalk`, `floorh` | `step`: the tile whose look a low step between floor heights takes, hung from its top (the Well and the docks: `"S"`, a riser with a pale nosing). `nowalk`: `[[x, y], ...]` open cells you cannot walk on (a drop). `floorh`: rows (`h` of them, `w` numbers each) of per-cell floor heights in cells; a level that has it gets real heights: your eye, people, props, lamps and the floors and walls follow them (`drawWalls`, `floorSpan` in js/13-walk.js). Walls run down to the lowest value, a higher cell shows its edge, a negative cell is a shaft. A level without it is flat as before |
| `faces`, `litz`, `fog` | `faces`: `{ key: [[x, y], ...] }`, raised floor cells whose faces down to a lower floor take the look `WTEX[key]` instead of plain wall (the Well's units under its galleries: `uLoanW`/`uLoanD`, `uDebtW`/`uDebtD`, `uClinW`/`uClinD` window and door, `uShutD`/`uLitD` a shut berth door, the plaza's shops `uWatW`/`uWatD`, `uRepW`/`uRepD`, `uSuitW`/`uSuitD`, `uPartW`/`uPartD`, `uFoodW`; the look is hung from the lower floor, and its `up` look goes above the first storey). `litz`: how many storeys up a wall the lamps at its foot light it (default 3; the Well: its roof). `fog`: how fast surfaces darken with distance, per cell (default 0.1; the Well 0.035) |
| `yard` | big things made of boxes, outside the glass or in the room (js/13v-yard.js): `{ hides (true: it covers most of the picture, so it is painted before the walls), far (1: how many pixels a voxel must be to be drawn fine), amb (how dark it is unlit, 2.75; higher is darker), lamps: [{ at: [x, y, z], r, i, c, bulb (its size), size (its glow's), blink, dark }], models: [{ at: [x, y, z], yaw, scale, room, move, and one of (also `B`: a basis it lies turned by, `off`: not drawn, `part`: a name to switch it by, `takes`: gone once you took that thing): kit + a (a builder of js/13w-yardkit.js and its settings), ship (a name in `SHIPS`, 18p), boxes: [[x0, x1, y0, y1, z0, z1, colour, look, cells to a repeat], ...] }] }`. Heights are the level's own (0: its lowest floor). Looks: plate, win, rib, truss (open), grate, hazard, mark, tank; a colour of 16 or more glows. `room: true`: it stands in the room and the level's own lamps light it, else the yard's do. `move: { by: [x, y, z], time, wait, phase }` slides it there and back. Or `near`: a ship you stand next to (`NEAR_SHIPS`, content/ships/) with `only` / `less`: just the boxes with a tag, or all but those; `move: { key, by, then }`: a leaf the game slides (`YARD.pose[key]` 0..1: `by` first, then along `then`). `swing: key`: it hangs by its own (0, 0, 0) and turns there by `YARD.pose[key]` radians toward y. `live: true`: lit by the room's lamps as they wake and flicker, `gain` how strongly; a box whose look is a flicker's name and seed ("b4wake 3") is that lamp's lens. No collision: shut its cells with `nowalk`. Lamps colour things as far as the level's map goes, so make the map wide enough (solid cells) |
| `hangar`, `torn`, `hangarShut`, `open`, `star`, `wrecks` | the raiders' launch hangar: write the level as `withHangar({ ...level }, x, y, floor)` (content/levels/hangar-part.js), which sets `hangar` and adds its rooms, lamps, props and boxes; `torn: true` is the wreck of it, `hangarShut` keeps its gate down. `open: { at, quiet, world }`: the space its mouth looks out on (js/17yb-open.js; tile `Z` is a wall cell with nothing in it). `star: { from, k, cold }`: where the light out there comes from. `wrecks: { light, inside (where you see none of them: a function of x, y), near: [[seed, length, where from the hall's corner, how it lies, how it turns, { wide, high, bare, both }]], far, bits }`: dead hulls round you (js/17yc-wrecks.js) |
| `insides` | the open doors whose doorway shows the real room behind them (js/13r-inside.js): `[{ cell: [x, y] (the wall cell with an open-door look whose texels are colour 254), dir: [dx, dy] (the way into the room, a unit step), shop: the shop's level id }]`. The room is baked from that level's own data, so props and lamps added there show up. `shop` may also name a view (below); `full: true`: the whole wall cell is the opening, from the floor up (give the cell the tile `">"`), `at`: how far its middle is from the room's door column, for an opening of several cells |
| `high` | a tall hall's walls from storey `from` up: `{ from, rows: [[WTEX keys], ...] }`, a list for each storey, each wall cell picks one. Under it the walls are the level's own |
| `exits`, `arrive` | doors to other levels: `exits: [{ x, y, to: "level id", n: "name", in: [x, y] }]`. E on the door (x, y is the door's middle) fades out, loads `to` and puts you at that level's `arrive: [x, y, facing]` (else its `spawn`), then fades in (js/18u-intro.js `introExit`). With `in`, walking to that point behind the door (a real door cell, opens as you come) goes too. A level's own `arrive` is where you stand coming back out through it. To come back out somewhere else for each door (several levels behind one hall), give the hall `arrives: { "<level you came from>": [x, y, facing] }` (the Well's five shops, `content/levels/shop-kit.js` `shopRoom` makes a small shop room). Event `exit { to, from }` |
| `spots` | optional: named places a cutscene aims at, `{ name: [x, y, facing] }` (Runner Seven: helm, seat2, closet, lockDoor, lock, hold, ...) |
| `arrive`, `exits`, `meet` | the intro's way between levels: `arrive: [x, y, facing]` where you stand coming in through a door; `exits: [{ x, y, to, n, verb }]` E on the door at (x, y) fades and loads level `to` (the prompt says `verb`, "go in" if none); `meet: { who, near, card, time, after, stand }` the person (of `people`) you meet by coming within `near` cells or E: his talk is the tree in `INTRO_DATA.meet` (content/intro.js), a title card for `time` seconds, and his line if you talk to him again (`after`); `stand: { at: [x, y], via: [x, y] }` is where you step up beside him as the talk starts (so the talk's camera holds his face and what lies on the counter, not his back), going round by `via` when he is in the straight way (dry-cell.js, js/18u-intro.js, js/18uc-meet.js) |
| `guide`, `arrives` | the intro's walk with the man (js/18u-intro.js, `INTRO_DATA.docks.route`): `guide: { from: [x, y, facing] (where he is as you come in), to: [x, y, facing] (where he waits), says: [[x, y, r, line], ...] (said as he passes within r), gate: [x, y] (a held door that opens for him), life: { stop: [...], start: [...] } (life scenes ended and started once he walks with you) }`; a level on the route without a `guide` sends him out by the door at its `arrive`. `arrives: { "level id": [x, y, facing] }`: where you stand coming in from that level instead of `arrive` |
| `airlock` | optional: a door out to the hull for a spacewalk (`{ x, y, wall: [cx, cy], fight }`, `js/17-eva.js`); `fight` names a fight in `content/space/` that starts when you go out; `ship: true` on your runner's own deck: the spacewalk is round the runner where it holds station, and no hatch is painted on the wall (hers is a model); `back: [x, y, a]` where you stand when you come in again |

Only `id`, `name`, `w`, `h`, `rects`, `spawn`, `air`, `amb` and `gain` are needed; the rest can be left out.

## Missions (next)
A mission will be its own file in `content/missions/`: which level it uses, who is there, and its goals. Its format is
decided when the first mission is built; until then a new place is a level file here.

## Fights outside (`content/space/`)
A fight on a spacewalk is a file calling `addEvaFight({ id, name, delay, say, foes })`: `delay` seconds after you go
out, `say` shows and the `foes` come, each `{ at: [x, y, z], suit: integrity, look: "scav" or "heavy" }` in the hull's
cells. Load its script tag after `js/17b-evafight.js` in `index.html`.
A ship fight is a file calling `addShipFight({ id, name, delay, say, ships })`: each ship is `{ model, at, hull,
skill (0 to 1), seekers, chaff, after (seconds before it joins in) }`; models are in `SHIPS` (`js/18p-cutspace.js`).
A ship may also take `temper` (its job in the wing: reckless head-on, tactical for your tail, timid standing off) and
`rank` (how drilled the wing is; defaults to its skill), js/13o-temper.js.
A flight with no fight in it: `ships: []`, `calm: true` (no marks of a fight over the glass), its own
`world: { fleet, concord: { at, radius, glow, dock } }` (`dock`: which way the Concord's dock points, out of her middle) and a `lane`
(js/17n-lane.js) with `holdfast: null` (it begins in the open) and `burn.near: [a, b]` (how many times bigger the Concord looks at the
start and the end of the burn). A story that owns the lane may set `ask` on it: a function giving `[what the prompt says, what E does]`.

## Interior props (js/04e-interior.js)
Real scale: 1 cell = 2.2 m, a person is 0.8 cell. A prop's front faces the angle `fa` you give it (0 = east, PI/2 = south); its back
goes against the wall. Size is across x depth x height in cells. `thru` props have no footprint (you walk through them): put wall
fittings on a wall with `z` (cells up), and a rug flat on the floor. Place a `[model, x, y, fa, z]` at the middle of its footprint.
| name | size (cells) | what it is |
|---|---|---|
| `bed`, `bedB`, `bedC` | 0.91 x 0.41 x 0.41 | bed 2.0 x 0.9 m, mattress at 0.45 m; head at its left end (fa 0: head north, long side faces east). Blanket teal, grey, plum |
| `desk` | 0.55 x 0.25 x 0.34 | fixed desk 1.2 m, 0.75 high, drawer pedestal, pale top |
| `deskLamp` (thru) | 0.19 x 0.16 x 0.22 | desk lamp; stand it on the desk with `z` 0.34 |
| `wallShelf` (thru) | 0.45 x 0.11 x 0.14 | shelf 1 m long with books, a charge pack and a cup; hang with `z` |
| `chairS` | 0.19 x 0.19 x 0.39 | plain steel chair, seat 0.42 m |
| `armchair` | 0.38 x 0.38 x 0.38 | plum cloth armchair, seat 0.42 m |
| `rug` (thru) | 0.69 x 0.45 x 0.02 | flat woven rug 1.5 x 1.0 m |
| `locker`, `lockerB` | 0.23 x 0.25 x 0.86 | painted steel locker 1.9 m, louvres, handle, number plate |
| `wardrobe` | 0.45 x 0.27 x 0.86 | two-door steel wardrobe 1.9 m |
| `toiletT` | 0.19 x 0.33 x 0.34 | toilet, pan 0.4 m, cistern 0.75 m, against the wall |
| `basinT` | 0.28 x 0.20 x 0.45 | pedestal basin, rim 0.85 m, tap |
| `mirrorCab` (thru) | 0.23 x 0.06 x 0.31 | mirror cabinet 0.5 x 0.7 m; hang at `z` about 0.64 |
| `towelRail` (thru) | 0.28 x 0.06 x 0.16 | rail with a blue towel |
| `binS` | 0.17 x 0.17 x 0.20 | small round bin with scraps |
| `noticeBoard` (thru) | 0.55 x 0.05 x 0.41 | board 1.2 x 0.9 m with pinned sheets; `z` about 0.45 |
| `rib`, `ribB` | 0.22 x 0.11 x 1.38 / 1.16 | corridor frame rib with an amber slit: `rib` for ceil 1.4, `ribB` for 1.2; stands against a wall |
| `ventRound` (thru) | 0.30 x 0.05 x 0.30 | round wall vent 0.65 m, `z` about 0.5 |
| `pipeRun` (thru) | 1.0 x 0.14 x 0.20 | two pipes, one cell long, high on a wall (`z` about 0.85) |
| `doorPlate` (thru) | 0.14 x 0.03 x 0.08 | door number plate |
| `liftPanel` (thru) | 0.14 x 0.05 x 0.27 | lift screen and three amber buttons |
| `handrail` (thru) | 0.81 x 0.08 x 0.06 | 1.8 m handrail, `z` about 0.4 |
| `stripLamp` (thru) | 0.45 x 0.08 x 0.05 | amber strip light 1 m |
| `barRound` | 1.0 x 1.0 x 0.52 | quarter of the round bar (outer radius 1 cell, 0.3 thick), top 1.1 m, foot rail, glow under the top. The ring centre is the corner of its box: for a ring centre C use `[C+.5,C+.5,0]`, `[Cx-.5,Cy+.5,PI/2]`, `[Cx-.5,Cy-.5,PI]`, `[Cx+.5,Cy-.5,-PI/2]`. Its box blocks the empty corners too |
| `barStool` | 0.19 x 0.19 x 0.38 | stool, seat 0.75 m |
| `backShelf` | 1.0 x 0.16 x 0.91 | back bar: cabinet, mirror, three shelves of bottles, warm light on top |
| `tableR` | 0.33 x 0.33 x 0.34 | round bar table 0.7 m on one foot (people at it sit 0.24 from its middle) |
| `chairB` | 0.20 x 0.20 x 0.41 | bar chair, seat 0.42 m |
| `riser` | 1.0 x 1.0 x 0.14 | low stage 0.3 m (the old wide one is `riserWide`, used by runners-deck) |
| `stoolHigh` | 0.17 x 0.17 x 0.30 | musician's stool, seat 0.65 m |
| `micStand` | 0.22 x 0.19 x 0.72 | mic stand 1.5 m |
| `stall` | 1.0 x 0.63 x 1.09 | market stall: a steel booth (plate sides, back and roof, a colour band on its fascia), counter 0.85 m with goods, back rack |
| `crateStack` | 0.34 x 0.34 x 0.64 | two crates and a small one |
| `caseSeat` | 0.94 x 0.38 x 0.42 | worn steel cargo case to sit on, top at 0.42 m |
| `counterShop` | 1.0 x 0.31 x 0.53 | shop counter 0.95 m with a till |
| `shutter` | 0.97 x 0.09 x 0.97 | roll shutter half raised, for a shop front |
| `signBox`, `signBoxC`, `signBoxG`, `signBoxR` (thru) | 0.94 x 0.06 x 0.34 | lit sign with script: amber, cyan, green, red |
| `wellRail1` .. `wellRail4` (js/04d-berth.js) | 1..4 x 0.09 x 0.44 | a thin solid balustrade 0.9 m high, n cells long: pale cap, a lit strip along its foot on the front (void) side. The Well places them itself along every drop |
| `wellPost`, `wellPostC` (js/04d-berth.js) | 0.16 x 0.16 x 1.44 | lamp post 3 m, head lit amber or pale; give it a lamp at the same spot |
| `stallTea`, `stallLamps`, `stallCloth` (js/04d-berth.js) | 1.0 x 0.63 x 1.09 | market stalls like `stall` with their own fascia colours and goods: urns and cups, lit lanterns and packs, bolts of cloth |
| `bayRoof` (thru, js/04d-berth.js) | 1.0 x 1.0 x 0.19 | the plate roof over one cell of a shop bay cut into a terrace: ribbed plate on top, a lit strip under it, a fascia with a hazard edge along its front; `z` 1.3 under a terrace 1.5 up |
| `girder4` (thru, js/04d-berth.js) | 4.0 x 0.19 x 0.44 | a roof girder 4 cells long (two chords, posts, braces); hang it under the roof with `z`. Like every prop, its length runs across its facing: face it south for a girder running east-west |
| `hazardStrip` (flat, js/04d-berth.js) | 1.0 x 0.16 | a yellow and black strip on the floor: a stair's head, a lift's sill |
| `potStove` (thru) | 0.47 x 0.22 x 0.25 | a pot on a burner and a stack of bowls; stand it on a `counterShop` with `z` 0.47 |
| `waterTank`, `jugs` | 0.44 x 0.38 x 0.94; 0.5 x 0.19 x 0.25 | a blue drum on a frame with a lit level glass and a tap; three water jugs |
| `workbench`, `scrapHeap` | 0.88 x 0.31 x 0.81; 0.63 x 0.5 x 0.34 | a repair bench with a vice, a gutted unit, an arm lamp and a tool board; a heap of scrap |
| `trolley`, `cargoBox` | 0.81 x 0.44 x 0.69; 0.66 cube | a cargo trolley with crates and a drum; a big cargo box with hazard corners (stack a second with `z` 0.66) |
| `parapet` | 1.0 x 0.19 x 0.41 | one cell of the Well's parapet, 0.9 m, lit top edge on the front (void) side |
| `column` | 0.41 x 0.41 x 1.41 | round column 0.9 m across, one storey (ceil 1.4); stack on `z` for tall halls |
| `lampRing`, `lampRingL` (thru) | 1.0 / 3.1 across | hanging ring light, with four rods up; place high with `z` |
| `planterDead` | 0.44 x 0.22 x 0.47 | steel trough with dead stalks |
| `drainGrate` (thru) | 0.44 x 0.44 x 0.03 | floor grate |
| `dockPostDead`, `hoodLampDead` (js/04f-docks.js) | as `wellPost`, `hoodLamp` | the same lamp post and wall lamp gone dark: place them without a lamp |
| `dockCables` (thru), `dockPanel` (thru) | 0.69 x 0.19 x 0.81; 0.56 x 0.25 x 0.5 | three cables hanging out of an open ceiling tray (hang with `z` = ceiling - 0.8); a wall service panel left open, its door swung out and wires hanging (`z` about 0.42) |
| `dockDrum`, `dockPool` (flat) | 0.69 x 0.44 x 0.44; 0.75 x 0.5 | a fuel drum on its side; a small pool of standing water with a paler edge and one glint (smaller and softer than `puddle`) |

## Ship props (js/04i-ship.js)
Real scale, placed like the interior props above. The kit of a small, worn working ship (Runner Seven, `content/levels/runner.js`).
| name | size (cells) | what it is |
|---|---|---|
| `cargoRack`, `cargoRackB` | 1.0 x 0.41 x 0.97 | a rack 2.1 m high, steel posts and yellow shelf beams, crates strapped on three shelves (two mixes) |
| `hullPad` (thru) | 1.0 x 0.31 x 1.0 | padded hull wall for a narrow ship: a quilted panel to shoulder height, a cove curving out into the ceiling, frame ribs at its ends, a dim strip in the bend; line a room's walls with it (center 0.16 off the wall) |
| `shipLocker` | 0.41 x 0.28 x 0.66 | a tall gear locker of hers |
| `sillLocker`, `sillBreaker`, `sillMed` | 1.0 x 0.45 x 0.36 | low lockers that fill the hull's shoulders under the bridge's glass: drawers, the breaker board, the med box |
| `lowBulk` | 0.91 x 0.16 x 0.47 | a waist-high bulkhead plate with a pale cap and a worn hazard band: cover to crouch behind |
| `shipBunk` | 0.94 x 0.47 x 0.69 | a bunk built into the wall: drawers, rumpled sheets, a pale pillow, a small glowing screen at the head (on the left as you face it), a shelf over it; give it a small cold lamp with `hang: true` for the screen |
| `shipCabinet` | 0.88 x 0.28 x 1.03 | cream cabinets 1.9 m, drawers and two doors, scuffed and greasy, a box and a cup on top |
| `shipPlant` (thru) | 0.16 x 0.16 x 0.25 | a potted plant; stand it on a table with `z` (0.34 on `tableR`) |
| `machineYel`, `machineTank` | 1.0 x 0.47 x 0.97 | yellow drive machinery against a wall (a housing with a hatch and lit gauges, two pistons); a pressure tank on a cradle. Yellow goes orange in the dark: give them an amber work light |
| `deskScreens`, `holoPlant` (thru) | 0.47 x 0.16 x 0.25; 0.19 x 0.19 x 0.28 | two small screens on an arm; a green holo plant on its disc; stand them on a `desk` with `z` 0.34 |
| `floorClutter` (thru) | 0.63 x 0.47 x 0.11 | clothes in a heap, a cable coil, a can, a book |
| `pipeRiser` (thru) | 0.25 x 0.28 x 1.09 | a fat pipe down a wall into the deck, flanges and a red valve wheel |

## Disarray: wear, broken lamps, broken things (js/04g-grime.js, js/04h-wear.js, js/04a-light.js, js/04e-interior.js, js/05c-fx.js)
Try them all in `content/levels/wear-test.js` (`useLevel("wear-test")`; south through the gap: a small Well with a gallery, unit fronts, a stair, piers and worn rails, under `wear`). Every broken thing should have a cause: a stain under a
leaking pipe, soot over a shorted panel, a bucket under a drip.

**Grime** (`grime: [...]` in a level): paint baked into a copy of the wall's, floor's or ceiling's texture, so it costs nothing to
draw and fades with distance like the surface. On a wall: `wall: [x, y, "n" | "s" | "e" | "w"]` is the wall that open cell (x, y)
looks at that way; `u` is across it, 0 at its left edge to 1 at its right as you face it (more than 1 runs on along the next cells);
`z` is how high, in cells, from the floor of (x, y). **Every vertical surface takes it**: a wall, a tile (a pier `I`, a unit front),
and the face of a higher floor cell next to (x, y) (a gallery's or a terrace's front, a unit in `faces`, the edge of a landing; a
step's riser, hung from its top, `z` still from the lower step's floor). On the floor: `at: [x, y]`, a point of the deck (it can
spread over cells); on the ceiling: `ceil: [x, y]`, the same over your head. `s` scales any kind (1). Marks are made to read in dim
light (`GRIME_ON` in 04g: darker, and a mark's dark middle takes the next colour down the cold ramp; warm paint and hazard bands
keep theirs); far off they fade with the texture's own smaller copies, so they never crawl.
| kind | on | what it is, and its own keys |
|---|---|---|
| `stain` | wall | a run-off from `z` down: the wall's own colour darker, a near-black wet core, wettest at the top: `w` wide (0.3), `h` long (0.6), `c` another colour for the core |
| `stain` | floor | a spill or a corner nobody sweeps: soft, mottled dirt gathered there with a faint dried tide line (part of the floor's wear, below) |
| `rust` | both | a rust bloom, dark not brown (DISARRAY.md: no red in textures): the surface darkened round a near-black core; on a wall runs drip down from it; `c` colours its middle if you must |
| `scorch` | both | soot: on a wall black at `z` and fanning up (put `z` at the burn); on the floor a round burn |
| `crack` | both | a branching crack; `tape: true` with strips of pale tape over it |
| `patch` | both | a patch plate welded on, paler and newer: `w` x `h` cells (0.4 x 0.3), `c` its colour (13 pale steel; 14 slate, 15 dull), a dark weld seam, soot round it, four bolts |
| `stripe` | both | yellow and black warning stripes, worn: `w` long (1), `h` high (0.12), `worn` 0 new .. 1 gone (0.55) |
| `dirt` | wall | dirt worked into the foot of a wall: `w` long (1), `h` high (0.25), `z` its foot (0) |
| `streaks` | wall | run-off down a big wall or a gallery's face from a roof line, a stringer or a ledge: a curtain of soft dark streaks `w` cells long (it may run over many cells) hanging from `z`, the longest `h` cells; no hard core |
| `walk` | floor | a line worn by feet from `at` to `to: [x, y]`: the plate rubbed paler and scuffed down its middle, a little dirt kicked out to its sides here and there; `h` how wide the line is (0.5) |
| `dirt` | wall | dirt worked into the foot of a wall: `w` long (1), `h` high (0.25), `z` its foot (0), `fade` texels its ends fade over (8; 0 for a run of cells) |
| `dirt` | floor, ceiling | a soft cloud of ground-in dirt, no edge (about 1.4 cells across at `s` 1 on a floor, 0.85 on a ceiling) |
| `corner` | wall | grime gathered up the joint where two walls meet: put `u` at the face's edge (0 or 1); `w` spread (0.2), `h` high (1), `n` how dark (1) |
| `edge` | floor, ceiling | one cell: dirt (or soot) along its walls, darker in a corner: `sides` "nesw" letters of the edges with a wall, `w` how far in (0.25), `n` (1); runs of cells join up |
| `lane` | floor | one cell of a walk line worn in by feet: `dirs` "nesw" letters of the sides it leaves by ("ew" straight across, "es" a turn), `w` wide (0.5), `n` (1); runs join up |
| `dent` | wall | a plate knocked in: dark under its upper lip, the lower lip catching the light, a scrape across it |
| `puddle`, `oil` | floor | standing water (dark, a dull rim, one pale glint) or spilled oil (a dark slate slick, not black, with a faint sheen); `e` how long across x (1.4) |
```js
grime: [
  { k: "stain", wall: [2, 2, "n"], u: 0.9, z: 0.82, h: 0.8 }, // under the pipe's rag (x 2.91) at z 0.85
  { k: "rust", wall: [5, 2, "n"], u: 0.3, z: 0.6, s: 1.2 },
  { k: "patch", wall: [9, 2, "n"], u: 0.5, z: 0.7, w: 0.5, h: 0.4 },
  { k: "stripe", wall: [11, 4, "s"], z: 0.15, w: 3, worn: 0.6 }, // three cells of a worn kick band
  { k: "puddle", at: [5.5, 3.5], s: 1.3 },
],
```
**The floor's wear** (js/04j-ground.js): a level with floor grime or `wear` has its floors painted from one soft dirt field over the
whole deck, in world texels, so no two cells look alike and nothing has a hard edge: slow neglect in big dull patches, dirt gathered
along every wall and step face (thickest in the corners), the floor `stain` and `dirt` entries as soft gatherings, and the `walk` /
`lane` lines rubbed paler. It only shades the plate darker (a colour step only in the worst spots), so a place looks tired and unkept,
not blotched with black. `ground: { base, edge, spill }` in a level scales the neglect, the wall dirt and the spills (1 each; 0.5 a
kept place, 1.5 a squat). Oil, puddles, patches, cracks and scorch stay marks on top. On a lift ride the cells round the car are
painted at once and the rest over the next frames (06-level `buildMore`); a level's painted floor is kept for a rebuild of it.
Any entry takes `a`, its own strength (1): a mark that must show from across a hall wants 1.5 to 2, a hint 0.6. The Well
(`content/levels/well.js`) shows the heavy use: small helpers (`run`, `foot`, `bloom`, `plate`, `blot`, `path`) and one cause per group.
**Wear** (`wear: { level, seed, up, areas, ways, swap }` in a level, js/04h-wear.js): so a place never looks factory-new, base grime
made from the map itself, in clusters with clean stretches between (a slow noise over the level decides where it's worse), under your
own `grime`: dirt along the foot of every wall, face and step riser; dark corners where walls meet; run-off from the lip of every
ledge (gallery and terrace fronts); old roof leaks down tall walls from the roof line; a stain under each leaking wall prop (`pipeRag`,
`pipeJoint`, `ductDent`, `fanStopped`, `panelOpen`, `cableHang`); rust at plate joints and round piers; on the floors dirt along the
walls, ground-in dirt here and there and walk lines worn between the doors, exits, lift, spawn, the guide's stops and your `ways`; on
the ceilings soot along the walls. It also swaps some plain pieces for worn ones (`swap`, 0.4: piers `I` → `Ir`/`Id`/`Ip`, rails
`wellRailN` → the worn rails below). Cells that come out alike share one painted copy, so a whole hall costs a few hundred textures,
painted once when the level is built.
| key | what it does |
|---|---|
| `level` | 0 clean .. 1 the worst (0.5). The Well: about 0.5 on the plaza, more up the galleries |
| `seed` | which cells get what (the level's `seed`) |
| `up` | how much worse per cell of floor height (0): `up: 0.1` with `level: 0.5` makes the top galleries (3 up) 0.8 |
| `areas` | `[[x0, y0, x1, y1, level], ...]` boxes of cells with a level of their own (later boxes win); `0` keeps a shop front, a scene's spot or the guide's line clean |
| `ways` | more ends for the walk lines: `[[x, y], ...]` (shop counters, stalls, a stair's foot) |
| `swap` | how many plain piers and rails become worn ones at level 1 (0.4); 0 for none |
```js
wear: { level: 0.5, up: 0.1, seed: 7, areas: [[13, 2, 18, 4, 0.2]], ways: [[9.5, 5.5], [11.5, 13.5], [21, 6]] },
```
Try it on the Well without editing it: `node drift-game/tools/wellshots.js /tmp --wear 0.6 --up 0.1 --only 02,11`.

**Worn piers and rails** (js/04h-wear.js; place them yourself, or let `wear` swap some in): tiles `Ir` a rusted pier (runs from its
bolted plates, rust low on it), `Id` a dented one (a trolley's blow, dirt at its foot), `Ip` one patched over an old hole (all with the
plain pier's upper storeys, lightly marked). Props, each the same size and footprint as `wellRail1..4` (n cells long; the damage is
in its middle cell): `wellRailRustN` (thin dark runs under the cap, rusted post feet, the cap's paint gone in one place),
`wellRailDentN` (a panel pushed in, the cap pressed down), `wellRailChainN` / `wellRailTapeN` (a panel missing, a chain or two bands
of hazard tape across the gap: still blocks, nobody falls), `wellRailBentN` (a post bent over, the cap kinked down, the panel torn at
its foot).
```js
props.push(["wellRailChain2", 11 + 3 / 64, 9, Math.PI, 0]); // as well.js places wellRail2
tiles: { Ir: [[5, 10]], Ip: [[26, 14]] },
grime: [{ k: "stain", wall: [9, 15, "n"], u: 0.4, z: 1.48, h: 0.9 }, { k: "rust", ceil: [16, 6.5], s: 1.3 }], // a gallery's front, the roof
```

**Broken lamps** (`lamps`): `fl: "buzz"` steady, then every few seconds a short fit of stutter with a buzz; `fl: "flicker"` nervous dips
all the time; `fl: "dying"` a faint glow that now and then tries to strike; `dead: true` gives no light and no glow, with a dark lens in
its ceiling fitting (with `hang: true` no fitting is drawn: hang a `lampHang` prop there). Each lamp is out of step with the others (`seed`
to set its own). `fl: 1` is still the old flicker all such lamps share.

**Broken props** (as any prop; sizes in cells; `thru` ones hang on a wall and block nobody):
| name | size | what it is |
|---|---|---|
| `panelOpen` (thru) | 0.47 x 0.19 x 0.69 | a service panel hanging open, breakers missing, a loom of cables spilling to a coil on the deck; stand it on the floor against a wall (z 0) |
| `cableHang` (thru) | 1.0 x 0.1 x 0.44 | a cable run off its clips: two sagging, one parted and dangling; `z` about 0.75 |
| `ductDent` (thru) | 1.0 x 0.22 x 0.31 | a square duct with a deep dent and a loose strap; `z` about 0.6 |
| `fanStopped` (thru) | 0.33 x 0.08 x 0.33 | a stopped wall fan, a bent blade, a rag in the grille; `z` about 0.45 |
| `screenCracked` (thru) | 0.38 x 0.05 x 0.25 | a dead wall screen cracked from a blow, a sliver stuck lit; `z` about 0.55 |
| `pipeRag` (thru) | 1.0 x 0.14 x 0.2 | two pipes, the lower one leaking under a taped rag (0.09 cell left of its middle as you face it), rust round it; `z` about 0.85 |
| `lampHang` (thru) | 0.56 x 0.09 x 0.38 | a dead tube lamp hanging by one chain; its top is the mount: `z` = ceiling - 0.38 |
| `trussCable` (thru) | 1.5 x 0.1 x 1.1 | cables come off a roof truss in a tall hall: two sagging loops, one parted and hanging; its top is the truss's foot (`z` = truss foot - 1.125) |
| `crateDump` | 0.66 x 0.47 x 0.42 | crates dumped and never moved: one on its side, one tipped, its lid and packs spilled |
| `trashPile` (step) | 0.42 x 0.33 x 0.22 | bags, a can and wrappers in a corner; you push through it |
| `tarp` | 0.59 x 0.47 x 0.44 | a tarp tied down over a stack of cargo |
| `bucketLeak` | 0.17 x 0.17 x 0.19 | a bucket half full of water, put under a leak |

**Leaks and sparks** (`fx`, run by js/18v-life.js, drawn by js/05c-fx.js): `{ k: "drip", x, y, z, every: [min, max] }` now lets a real drop
fall from z that splashes where it lands, with a plip; `{ k: "short", x, y, z, dir, every: [min, max] }` a shorting panel: every so often
a fit of 2 to 5 cracks, each a spray of sparks, a cold blue-white flash and a zap; `sparks` as before. A leak, put together:
```js
props: [["pipeRag", 3, 2.08, PI / 2, 0.85], ["bucketLeak", 2.91, 2.3, 0]], // the rag is 0.09 cell left of the pipe's middle as you face it
grime: [{ k: "stain", wall: [2, 2, "n"], u: 0.91, z: 0.82, h: 0.8 }, { k: "puddle", at: [3.2, 2.6], s: 0.6 }],
fx: [{ k: "drip", x: 2.91, y: 2.3, z: 0.8, every: [0.9, 1.6] }],
```

## Materials (js/04d-berth.js)
Every wall below has the same cornice and kick plate and its joints sit on the cell edge, so cells connect. `walls: "<set>"` gives
a whole level one set (the variants are picked at random per face and differ only a little); a one-letter `tiles` key (WTEX) gives
single cells a look; `doorTex` takes a WTEX key.
| set (`walls`) | tile key | look |
|---|---|---|
| `room` | `r` | painted plates: light upper, a rail at half height, a dark dado, skirting; one variant has a small vent |
| `bath` | `t` | green tile, a lighter band of tile at half height |
| `corr` | `c` (with a service hatch) | fine vertical ribs, a louvred vent band high up, a smooth kick panel; hatch now and then |
| `liftcar` | `l` is the lift door leaf | brushed steel in tall panels, a groove for the rail at 0.9 m |
| `well` | `w` | hull plate: a rib on every cell edge, a stringer and a conduit run under every storey line, a plate seam at half height; one variant in four has two riser pipes and a junction box. World-aligned |
| (tile only) | `I` | the Well's piers: a braced steel frame column, a hazard band round its foot on the first storey |
| `bar` | `b` | dark stained boards under a rail, plaster over; one variant has a wall light |

Framed doors (full-cell textures with the frame and a real-size leaf in the middle; `top` is where the leaf starts): `s` steel door with
a window, handle and number plate for a ceil 1.2 wall in plate walls, `e` the same in the corridor (ceil 1.4), `h` the same in a room
wall (ceil 1.2), `o` shop door with a glass pane and push bar in the bar's walls (ceil 1.5), `m` the shop door in corridor walls (1.4). The
lift door leaf is tile `l` (the two cells of a pair are the same; each has a black rubber lip on both edges).

Floors: name them in `acoustics.zones` (`{ r: [x0,y0,x1,y1], floor: "corrA" }`, or `acoustics.floor` for the whole level): `roomF` worn vinyl,
`bathF` small dark tiles, `corrA` / `corrB` corridor plate with a drain strip down the middle (A for the north row of cells, B for
the south row of an east-west corridor two cells wide), `liftF` tread plate, `barF` wide dark boards, `concF` poured concrete, `stepF` the same with a pale nosing on its north edge (the Well's stair treads). The docks' dirty floors (js/04f-docks.js), each for single cells or runs: `dockG` grimy concrete (three variants), `dockO` an oil stain with a black core, `dockR` a damp stain, `dockM` a steel plate let into the concrete, `dockL` the teal lane with its line dead, `dockLh` the lane half lit.

Ceilings: `CEIL_SETS.room / corr / lift / bar / well` (lists like `CEILS`: beams on every cell edge, the corridor with a cable tray down
the middle, the lift with an amber strip). A level picks them with `ceilTex`: one name for the whole level (`ceilTex: "corr"`) or boxes of
cells `[[x0, y0, x1, y1, "room"], ...]` (later boxes win); a `ceils` box may also name its set as a sixth entry (`[x0, y0, x1, y1, 1.2, "lift"]`).
Cells not named keep the plain ceiling; lamps still put their lamp tile on top (`js/06-level.js` ceilTextures).

Framed doors (`doorStyle: "frame"`) are drawn by the engine (`js/13-walk.js` frameDoor): the wall is a slab across the middle of the
door cell, so each side is a shallow alcove; a frame (jambs and a header) stands out of both faces of the slab round the opening, and
the leaf is a slab 0.04 thick on a track in the middle that slides into a pocket in the wall (`pairs`: two leaves part from the middle).
The opening is about 1 m wide and 2 m tall (0.45 x 0.9 cell; a pair's spans both cells), with wall over the header up to the ceiling,
so only the door is seen to move. The leaf wears a door panel of its own, never the wall's look: `DOOR_LEAF` in `js/04d-berth.js`,
picked by the door's `doorTex` key (K the row's cell doors, L the lift's leaves, B the Dry Cell's wide double door, P a single door with
a port, anything else a rust door). A leaf is painted whole down to row 31, the floor: no wall's base strip or kick plate on it, or the
door looks cut off. So are the hall's shut doors (`shutDoor`): a wall texel is a third wider than high, so a door twice as high as wide
is about 12 by 26 texels. The
frame's trim and reveals take `WTEX[frameTex]` (default `X`).
Its sizes are `DOOR` in `js/06-level.js`. You can stand in the alcoves; only the slab and frame block (`js/13a-move.js` pushDoor).

## Lifts: the car (`content/lift-car.js`) and the ride (`js/18x-transit.js`)
A lift from any level to any level is two things: a car built by `liftCar` and a `lift` block in the level. The ride is the game's loading
screen, and it moves like a heavy car on ropes: the doors ease shut, the brake lets go (the car sags a hair), it gathers speed on an S-curve,
runs, slows on the same curve, bobs on its ropes and settles, the bell rings, and the doors ease open on the next place in the same car, at the
same spot and facing. Your knees give with each change of speed (a damped spring on your eye height), the car sways softly on its rails and
trembles at speed, the motor hums and the shaft rushes louder and higher as it goes faster (`transitHum`, Web Audio), the shaft's lamps pass
the door gap at the car's speed, and the floor counter on the panel ticks by the distance travelled. No black, no jump.
Behind the shut doors the next level is made so that no frame stalls: its slow work (every pose of the people in its life scenes, the panel's
digits) a few ms a frame while the car travels (`transitPrep`; the car runs on until it is done); at the stop, with the car still, the map
and the light round the car only (06-level `BUILD_NEAR`, 04-surfaces `bakeLight(near)`), then the rest of the light and the nav grid a few
ms a frame (`buildMore`) and the models of the people as their scenes start (`transitWarm`) before the doors open. The engine's own
warm-up of models is held back while you are in the car (03-voxels `WARM_HOLD`). Inside the car, the floor's mirror sheen and the level's
`warm` wash are eased off, and the door cells' slab is the car's steel, so both cars look the same.
To add a lift to a level:
```js
const car = liftCar({ x: 37, y: 6, face: "W", verb: "go down", to: "well", floor: 7 }); // lobby to the west of the door
addLevel({ rects: [...car.rects, ...], doors: [...car.doors], pairs: car.pairs, holds: car.holds, ceils: car.ceils, tiles: car.tiles,
  doorTex: car.doorTex, props: [...car.props, ...], lamps: [...car.lamps, ...], lift: car.lift, ... });
```
Give both levels a car (any `face`, they line up) and each `to` the other. Nothing else: the panel prompt, the ride lamps and the ride itself come
from any level that has `lift` (`transitRide`, `rideTick`, `arriveTick`). Options of `liftCar`: `verb` ("go down" or "go up": the prompt and the arrow on
the screen), `to`, `floor` (the digit on the panel, 0 to 9; default 7 going down and 3 going up: a ride counts from this level's floor to the
next one's, one tick every 0.7 s, at least 2.4 s). `lift.ride` overrides timings (`TRANSIT` in js/18x-transit.js: `shut`, `brake`, `acc`, `perFloor`, `minGo`, `stop`, `settle`, `still`, `open`, `budget`, `sway`).
`lift.look: [turn, pitch]` is a slow look when the doors open. The glow of the lobby's lamps is hushed in the ride.
Both cars must look the same from inside: give each the car's low ceiling (`ceils` from `liftCar`), or the ceiling jumps at the swap.
| returned | what |
|---|---|
| `rects` | `[[x0, y0, x1, y1]]` the 2 x 2 floor inside |
| `doors`, `pairs` | the two door cells side by side (`[[x, y], [x, y]]`) and the pair `[[x1, y1, x2, y2]]` that open and shut together |
| `props` | `handrail` (back and side walls, at hip height, its back on the wall) and `liftPanel` (its own bigger panel, a plate 0.03 deep flat on the north wall at chest height: dark screen, the floor digit and an arrow, three buttons; `liftPanelModel(digit, dir)` makes the others) |
| `lamps` | one cool white ceiling lamp |
| `holds` | `[[x, y, 1]]` for each door cell (open at the start) |
| `tiles`, `doorTex` | `{ L: [...] }` clean steel (WTEX.L, defined in lift-car.js) for the wall ring round the car (not the lobby column beyond the door); `{ "x,y": "L" }` for the leaves |
| `ceils` | `[[x0, y0, x1, y1, 1.2]]` the car's own low ceiling (2.6 m), door cells included |
| `lift` | `{ door, doors, at, panel, arrive: [x, y, facing], verb, to, floor, dir }`: `at` the middle of the car; `panel` where E uses the panel; `arrive` the place and facing inside the car (0.9 cell from the back wall, in line with the door, facing out), the same relative spot at both ends |
Put the lobby on the side of the door (the cell column beyond the door cells is the lobby's). The ride rotates your place from one car to the other if
they face different ways. Lights in a ride: two `shaft` lamps are added to every level with a `lift` (`DLIGHTS`, dark until the ride). `INTRO.ride` is the
ride in progress and `INTRO.arrive` the doors opening (other files read `INTRO.ride` to know you are held in a car).

## Chat (`js/18w-chat.js`)
`addChat(id, { text, opts: [[answer, reply], ...] })`: `text` is what they say first; each answer has a `reply`: a line (their next line, with your remaining answers,
or "Leave." when none are left), `null` to end the talk, or a whole `{ text, opts }` to go deeper. Name it on a life scene's cast line: `cast tarn = look "..." at 20 6 face N chat tarn`.
Guard with `if (typeof addChat === "function")` in content. E on any life person in front of you (within 1.6 cells, in the clear) talks (`13k-talk`: you stay free, they
act as they speak; a line may begin with `{shrug}`, `{wary nod}`: what they do, `LIFE.md`); a person with no chat says one line of brush-off over their head ("Busy.", "Not now, runner."). Their scene waits while you talk.

## Side quests (`js/18y-quests.js`, `content/quests/*.js`)
`addQuest({ id, n, d, steps: [[text, where, level], ...], outs: { outcome: line } })` (`where`: a function giving the step's spot for the compass; `level`: the level it is in, so elsewhere the compass marks the door that leads there). A quest is not in the log until a chat's action starts it:
`questSet(id, 1)`; `questSet(id, at)` moves it on, `questSet(id, 0, outcome)` ends it (its line shows and stays in the log). `where()` gives the
compass mark (`lifeSpot(scene, castId)` for someone in a life scene). Talks that change with a quest are `addChat(id, () => ({ text, opts }))`
reading `questOf(id)` (`{ at, out }`); money moves with `questCells(n, why)`. An answer whose action ran ends the choices. See `intro-side.js`.

## Views (`views/*.js`)
A view is a room nobody walks into, only seen through a door (`addView(id, { ... })`, js/13r-inside.js): where a stair goes, the hall outside a
shop. Same keys as a level's room: `room: [x0, y0, x1, y1]`, `door` (the column; the door is in the south wall, you look north), `walls`, `ceil`,
`amb`, `gain`, `lamps`, `props`; `tiles` / `tilesLow`: `{ key: [[x, y], ...] }`, wall cells with a look of their own on the floor's storey and the one
under it (`tilesHigh`: those over it); `stair: { from, n, run, rise }`: `n` steps from `from` cells in, each `run` deep and `rise` high (less than 0: down; `run: 0`: one drop).
