# Content: levels and missions as data

Everything you play through lives here, apart from the code. The code in `js/` is the **systems** (moving, guards,
stealth, menus, saving); the files here are **content** (places, who is in them, and later what you have to do there).
Changing a system never means editing a level, and adding a level never means editing a system.

```
content/
  lift-car.js          `liftCar({ x, y, face })`: the one lift car every level uses (loaded before the levels)
  levels/
    training-deck.js   the training deck (the place the game starts in)
    raider-cutter.js   inside a raider's cutter, boarded after a ship fight (js/17e-board.js)
    runners-deck.js    the club on the runners' deck, with a stage, a band and a big window onto the fleet (the opening cutscene)
    lift-test.js       two lift lobbies that prove the lift car (`lift-test`, `lift-test-b`)
    berth-row.js       Berth Row and your room (Berth 31) with the lift at its end: the playable intro (also reachable as `berth`)
    well.js            the Well, the main hall: a round hall 46 cells across with a spiral walkway, five shops and the Dry Cell's door (shares WELL_GEO)
    dry-cell.js        the Dry Cell, the bar at the bottom of the Well, with the Stranger (the end of the built intro)
  life/
    berth-row.js       the little scenes between the people of Berth Row (js/18v-life.js, guide LIFE.md)
    well.js            the 33 people of the Well: queue, tout, collectors, preacher, dynamo hands, porters, wardens ...
    dry-cell.js        the few worn people of the bar (js/18v-life.js)
  intro.js             the intro's words, numbers and the hand-over scene (js/18u-intro.js)
  space/
    hull-raid.js       raiders on the hull: a fight on a spacewalk (addEvaFight, js/17b-evafight.js)
    cutter-raid.js     raider cutters: a ship fight (addShipFight, js/17c-flight.js)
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
| `doors`, `pillars` | `[x, y]` cells: sliding doors, and solid cells inside open floor. Pillars are machinery: shot enough they blow apart (`js/13p-break.js`) |
| `props` | cover and furniture: `[model, x, y, facing]`, or `[model, x, y, facing, z]` for something standing up on something else (gear on a stage). Models are in `PROP_M` (`js/04-surfaces.js`): crate, crateM, stack, barrel, console, chest, counter, shelf, vending, bench, table, planter, barrier (heavy cover), closet (a tall louvred gear closet someone can hide in, in a cutscene); for a club: riser (a low stage, 4/32 high), drape, booth, rtableA / rtableB (round tables, with a shaded lamp or a bottle), chair, keys, bass, drums, amp, mic, rig (lamps over a stage), neon / neonB (signs in a made-up script). Which ones break, and how much they take, is the `BREAK` table in `js/13p-break.js` |
| `lamps` | baked lamps: `{ x, y, r: reach, i: brightness, c: [r, g, b], fl: 1 to flicker, z: height, hang: true }` (`hang`: a pendant lamp prop is the fitting, so no ceiling lamp is drawn), `cone: false`: no shaft of light drawn under it in the air |
| `glass`, `view` | `glass`: `[x, y]` wall cells that are big windows (see-through panes in a frame, `WTEX.G`). `view`: what you see through them (`js/13q-window.js`), drawn only on levels that have one: `{ face, at: [x, y], seed, heading, stars, far, band, concord: { u, v, r }, layers: [{ d, n, size: [a, b], v: [a, b], dim, ships: [[u, v, size, kind, yaw]] }], shuttles: [{ d, v, from, to, time, size, phase }] }`. `face` is the way the window looks out, `at` its middle; u and v are tangents left/right and up/down of that line; each layer is a distance (farther moves less as you walk: parallax), with `n` random old ships plus any listed (`kind`: ark, spine, hab, hauler, needle); `concord` places the Concord (two rings round its reactor sphere, the dock below) |
| `lights` | lights that move or change (`js/13e-lights.js`): `sweep` (searchlight from `a` to `b`), `cycle` (blacks out: `on`, `off`, `ph` seconds), `alarm` (red beacon once the alarm is up) |
| `work` | named spots where guards work: `{ x, y, fa: facing, kind: console / watch / inspect / rest, t: [min, max] seconds }` |
| `talks` | pairs of spots where two guards meet and talk |
| `setups`, `setupStart` | guard setups: `{ name, foes: [guard, ...] }`; a guard is `{ name, x, y, fa, duties: [...] }` or `patrol: [[x, y], ...]`, `heavy: true` for armour, `elite: true` or `boss: true` (a takedown only opens it up), `thermal` (true or false: a thermal sight that smoke doesn't fool; heavies have one unless `thermal: false`), `temper` (reckless, tactical, timid, steady), `rank` (0 untrained .. 1 drilled, default 0.5), `net` (its radio net, default "unvoted"; js/13n-alert.js), `wear` (changes to the guards' look, `EO`). `voice`: how it sounds (a name in `VOICES` in js/02c-mumble.js: mid, low, deep, high, woman, child, old, oldwoman, muffled, radio; or `{ of: name, f, tract, mouth, ... }`); left out, it's worked out from heavy, temper, rank and name. Duties: a work spot's name, `"w:x,y"` to walk to a point, `"talk:<pair>:<0 or 1>"` |
| `market`, `people` | friendly people (`js/13j-people.js`): named spots, `hide` corners to run to, and each person's look (`wear`), loop of `tasks` and `bonds` |
| `stash` | spots that hide a body for good: `[{ x, y, n: "cargo bin" }]` (js/13m-disguise.js); put a prop there too |
| `chests` | chests to take from and store in: `[{ x, y, n: "Supply chest", items: { cells: 24, stim: 1, seal: 1 } }]` (js/18g-chests.js); put a `chest` prop there too; `guns: true` makes it hold every gun type, to take as your main gun |
| `wait` | a bench to wait a few hours on: `{ x, y, n }` (js/13n-alert.js) |
| `pairLines` | lines two people trade on a paired task: `{ "a-b": [[a's line, b's line], ...] }`, ids in order. A person may also have `voice` (as for guards), `temper: "hothead"`, `armed: true`, `goal` (what it tells you it's after) and its own `calls` |
| `spawn` | where you start: `[x, y, facing]` |
| `walls`, `ceil`, `air`, `amb`, `gain` | look: wall texture set (`WV`: ship, hangar, walk, council, south, club), ceiling height, haze and fog, how dark the shadows are and how bright the pools |
| `seed`, `dress`, `dust` | the random seed and how much pipe and duct dressing the walls get; specks of dust in the air |
| `console` | optional: the console that cycles the guard setups (`{ x, y, n, hint }`) |
| `helm` | optional: the helm of your runner, docked outside (`{ x, y, fight }`, `js/17c-flight.js`); `fight` names a ship fight in `content/space/` that finds you out there |
| `boardExit`, `strongbox` | optional, for a ship you board (`js/17e-board.js`): the lock back to your runner `{ x, y }`, and the crew's take `{ x, y, cr, seekers, seal }` |
| `cabin` | optional, for your own ship's deck (`js/17f-cabin.js`): `{ helm: { x, y }, bunk: { x, y }, locker: { x, y }, bunks, galley }`, the seat back to flying, the bunk (and crew bunks) to sleep, the lockers, the galley's hot ration |
| `tiles` | wall cells with a look of their own: `{ K: [[x, y], ...], L: [...] }`, each key a texture in `WTEX` (04-surfaces, 04d-berth: K a cell door, L brushed lift steel, P a lift panel, W and V rim cell doors with a lit and a dead lamp, R a parapet, Q a counter, B Z X the Dry Cell's, clinic's and debt collector's door leaves) |
| `doorTex`, `warm` | `doorTex`: `{ "*": "K", "36,7": "L" }` gives door cells a `WTEX` look; `warm`: 0 to 1, lit surfaces take amber lamplight, shadows stay cold (js/13-walk, 18r `washLight`); `warmHue: [r, g, b]` its colour (default the stage's reddish one; the Well uses `[1.42, 0.9, 0.5]`, hot amber) |
| `holds`, `unlocked`, `fx`, `life` | doors held open, shut or part open `[[x, y, 0..1]]` (a shut one says "Locked." on E, unless it is in `unlocked: [[x, y]]`, which E slides open until you walk away); ambient decay `[{ k: "steam" \| "sparks" \| "drip", x, y, z, ... }]`; the name of a list of life scenes (`addLife`). All in `LIFE.md` |
| `lift`, `intro` | the lift: `{ door: [x, y], doors: [[x, y], ...] (a wide lift: all open together), look: [turn, pitch] (a slow look on arriving), at: [x, y], panel: [x, y], arrive: [x, y, facing], to: level id, lights: [indexes into `lights` that are the passing lamps (kind "pulse")] }` (js/18u-intro.js: E on the panel rides to `to`, where you arrive standing at its `lift.arrive` with the door opening); `intro`: where the intro's door, closet and goal are (berth-row.js) |
| `low`, `nowalk`, `floorh` | `low`: the height (0.36 is waist high for your 0.6 eye) of the short wall cells, tiles `R` (a parapet) and `Q` (a counter): you see over them, they stop you and shots (js/13-walk.js drawWalls). `nowalk`: `[[x, y], ...]` open cells you cannot walk on (a drop). `floorh`: rows (`h` of them, `w` numbers each) of per-cell floor heights in cells; a level that has it gets real heights: your eye, people, props, lamps and the floors and walls follow them (`drawWalls`, `floorSpan` in js/13-walk.js). Walls run down to the lowest value, a higher cell shows its edge, a negative cell is a shaft. A level without it is flat as before |
| `wtop` | `{ "x,y": height }`: walls that stop at this height from level 0 instead of the ceiling (indoor levels) |
| `exits`, `arrive` | doors to other levels: `exits: [{ x, y, to: "level id", n: "name", in: [x, y] }]`. E on the door (x, y is the door's middle) fades out, loads `to` and puts you at that level's `arrive: [x, y, facing]` (else its `spawn`), then fades in (js/18u-intro.js `introExit`). With `in`, walking to that point behind the door (a real door cell, opens as you come) goes too. A level's own `arrive` is where you stand coming back out through it. Event `exit { to, from }` |
| `spots` | optional: named places a cutscene aims at, `{ name: [x, y, facing] }` (Runner Seven: helm, seat2, closet, lockDoor, lock, hold, ...) |
| `arrive`, `exits`, `meet` | the intro's way between levels: `arrive: [x, y, facing]` where you stand coming in through a door; `exits: [{ x, y, to, n }]` E on the door at (x, y) fades and loads level `to`; `meet: { who, near, line, answer, card, time }` the person (of `people`) you meet by coming within `near` cells or E: his one line, your answer, a title card for `time` seconds (dry-cell.js, js/18u-intro.js) |
| `airlock` | optional: a door out to the hull for a spacewalk (`{ x, y, wall: [cx, cy], fight }`, `js/17-eva.js`); `fight` names a fight in `content/space/` that starts when you go out; `ship: true` on your runner's own deck: the spacewalk is round the runner where it holds station |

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

## The lift car (`content/lift-car.js`)
`liftCar({ x, y, face, verb, to })` builds a 2 x 2 goods car whose inside top-left cell is `(x, y)`, with a double door on side `face` (`"N"`, `"E"`,
`"S"`, `"W"`). It is drawn once, facing east, and turned for the other sides, so every car is the same car. Call it in a level file and spread the result:
```js
const car = liftCar({ x: 37, y: 6, face: "W", verb: "go down", to: "well" }); // lobby to the west of the door
addLevel({ rects: [...car.rects, ...], doors: [...car.doors], pairs: car.pairs, holds: car.holds, ceils: car.ceils, tiles: car.tiles,
  doorTex: car.doorTex, props: [...car.props, ...], lamps: [...car.lamps, ...], lights: car.lights, lift: car.lift, ... });
```
| returned | what |
|---|---|
| `rects` | `[[x0, y0, x1, y1]]` the 2 x 2 floor inside |
| `doors`, `pairs` | the two door cells side by side (`[[x, y], [x, y]]`) and the pair `[[x1, y1, x2, y2]]` that open and shut together |
| `props` | `handrail` (back and side walls), `stripLamp` (amber, high on the walls), `liftPanel` (north-wall side, by the door, in the car's own frame) |
| `lamps` | one amber ceiling lamp |
| `lights` | two `pulse` lamps in the lobby by the door: the ride lets them slide past the door gap (`rideTick` makes every `pulse` light live) |
| `holds` | `[[x, y, 1]]` for each door cell (open at the start) |
| `tiles`, `doorTex` | `{ L: [...] }` brushed steel for the wall ring round the car (not the lobby column beyond the door); `{ "x,y": "L" }` for the leaves |
| `ceils` | `[[x0, y0, x1, y1, 1.2]]` the car's own low ceiling (2.6 m), door cells included |
| `lift` | `{ door, doors, at, panel, arrive: [x, y, facing], verb, to }`: `at` the middle of the car; `panel` where E uses the panel; `arrive` the place and facing inside the car (0.9 cell from the back wall, in line with the door, facing out), the same relative spot at both ends; `verb` the panel's word ("go down", "go up"), `to` the level the ride goes to |
Put the lobby on the side of the door (the cell column beyond the door cells is the lobby's). Ride: E on the panel (`introRide`, js/18u-intro.js) shuts the doors,
rumbles 5 s, loads `lift.to` while the doors are shut and carries your place across (rotated if the cars face different ways), then opens them. The props
`handrail`, `stripLamp`, `liftPanel` are the interior props builder's (js/04e-interior.js); until they are loaded, the file maps them to the older `rail`, `strip`,
`liftpanel` models. A prop's front looks along `fa - PI/2` (a model has its front on +y, its length along x).

## Chat (`js/18w-chat.js`)
`addChat(id, { text, opts: [[answer, reply], ...] })`: `text` is what they say first; each answer has a `reply`: a line (their next line, with your remaining answers,
or "Leave." when none are left), `null` to end the talk, or a whole `{ text, opts }` to go deeper. Name it on a life scene's cast line: `cast tarn = look "..." at 20 6 face N chat tarn`.
Guard with `if (typeof addChat === "function")` in content. E on any life person in front of you (within 1.6 cells, in the clear) talks (the talk panel and camera of
`13k-talk`); a person with no chat says one line of brush-off over their head ("Busy.", "Not now, runner."). Their scene waits while you talk.
