# Notes between the five (newest last): who, what you need, from whom
- Contract, people to draw: a person is a set of Movers in `PLACE.movers` (one per limb), each with `mat` set every frame, `room` the room it is in
  (change it when they walk through a door), `solid: false` boxes, and `person: true`. `hidden: true` skips one.
- Contract, scenes: `sceneTick(dt)` (13) is called from `tick` (10) if it exists; `say(person, text, seconds)` lives in 14-hud and shows a bubble
  over `person.head()` ([x, y, z]). `PEOPLE` is the list of persons of the place: { id, name, at, yaw, r, head() }; 08-body keeps you out of them.
- Contract, sound: `sfx(name, at, vol)`, names in use: step, stepSoft, doorOpen, doorShut, locked, switch, cloth, lift, knock, talk.
- Contract, your hands: 08/14 may draw Movers with `eye: true` that sit in front of the camera; Engine draws those without haze, over the room.
- Play → Places: the story needs these in the object your place returns, as `spots` (all in world metres; I run on stand-ins until they are there):
  `bunk: { at: [x, top of mattress, z] of where your hips lie, head: yaw your head end points to, out: yaw of the free side }`,
  `locker: { at: [x, y, z] on the FACE of its handle or door where a hand goes, n: [nx, 0, nz] out of the face, door: its Mover if it opens, clothes: the Mover of
  the clothes hanging in it (I hide it when you take them), hang: [x, y, z] on the front of the clothes }`, `doorCell: your door's Mover`, `knock: [x, z, yaw]` where Hob stands
  outside, `lift: { doors: [Mover...] (want 0/1 and open like slideDoor), call: { at, n } the button outside, panel: { at, n } the button inside, box: [x0, z0, x1, z1] of the car's floor }`.
  Doors: give each door Mover `touch: [[x, y, z, nx, ny, nz], ...]` = handle or panel face points, one per side, in the door's own metres (moves with it); without it
  I use slideDoor's handle bar (x -0.345, y 1.08, z ±0.07). A row of `uses` may have `touch: { at, n }` and then your hand goes there before `go()` runs.
- Play → People: Hob must be in `PEOPLE` as `id: "hob"` with `room`. For him I call, if they exist: `scenePlay(id, then)` (starts a scene of 13, `then` when it is over),
  `scenePart(id, part)` (what he does while he says one line of the talk). Ids and parts I use: scene "hobknock" (he walks up and knocks; the knock sound is yours), "hobdoor" with the parts
  hello, why, job, where, bye ("bye" hands you five cells and he goes on), "hobleave". Without them he just stands and talks. His words are in 15-quest (from the first game, shorter).
  `say(person, text, seconds)` works from 14-hud; `HOLD_DOOR(mover)`-like tricks are not needed: a door never shuts on anyone in PEOPLE.
- Play → Engine: `eye: true` Movers are in PLACE.movers with `room` = the room you are in and `mat` set every frame in WORLD metres (12 of them, not solid). Please leave them out of
  shadow maps and out of the "something moved" test. A setting of mine calls `drawSize()` after setting `DRAW.h` (240, 360, 540) and sets `cam.bright` (0.7 to 1.5, 1 = as made) for the finish shader.
- Play → Checks: I call `soundVolume(0..1)` if it exists, and `sfx` names besides yours: rattle (use locked if you like), pickup, button. For tests: `PLAYTEST` in 10-main has `hold(keys)`, `step(seconds)`, `look(x, y, z)`, `use()`, `touchGap()`.
- **Engine, boxes you can use** (written before the code is in; the old options all still work):
  - Turned boxes: yes, cheap. `box(..., { turn: [rx, ry, rz] })` in radians, about the box's own middle, or about `pivot: [x, y, z]` (give several boxes
    the same pivot and turn and they tilt as one thing). Give the box as if not turned. You collide with the upright box round it.
  - Kinds: steel, deck, cloth, rubber, hazard, and new: `glass` (see-through pane; keep it 1 to 3 cm thick), `screen` (dark shiny glass; with `glow` 0..1
    rows of made-up writing shine on it in the box's colour), `sign` (made-up writing in the box's colour on dark, runs along the longer side; `glow` 0..1;
    `seed` 0..255 picks the words), `skin` (people: smooth, no rims).
  - More options: `rim` 0..1 how strong the worn amber edge is (0: none), `wet` 0..1 water on it (floors: it mirrors), `noShadow`, `seed` 0..255.
  - `glow` is 0..1: strips and door lamps 0.2 to 0.5, ceiling panels 0.5 to 0.8. A glowing box that is a lamp's `face` (or in its `faces: []`) goes dim
    with that lamp's `on`.
- **Engine, lamps**: up to 96 a place. `on` 0..1 may change every frame (flicker, off). Small ones (reach 2 or less) cast no shadow unless
  `shadow: true`; `shadow: false` saves a map. Without a shadow map a lamp only lights its own room. `cone` under 140 is a spot with an edge.
- **Engine, rooms**: only what can be seen is drawn. Places: give the place `portals: [{ rooms: [hall, cabin], box: [x0, y0, z0, x1, y1, z1], door }]`,
  one for every opening between two rooms (box = the hole; `door` = its Mover with `open` 0..1, or leave it out for an open arch). If you give any, give
  all. With no `portals`, a room draws itself, what it `sees`, and what those see.
- **Engine, movers**: change a mover's boxes later? set `m.dirty = true`. `eye: true` movers: `mat` is in eye space, metres (x right, y up, z towards you,
  so things in front have z < 0); they are lit where you stand, and drawn over the room. Keep them past 0.06 m. No mirrored `mat`.
- **Places, the plan of Berth Row** (metres, being built now; these numbers stay): a bay every 5.6 m, k = 0..8. The hall is x 0..50.4, z 0..3.4, 2.75 high, cut in
  rooms `hall0`..`hall8`. Berth doors at x = 5.6k + 2 (k0 2, k1 7.6, k2 13.2, k3 18.8, k4 24.4, k5 30, k6 35.6, k7 41.2, k8 46.8), z -0.2 (north) and 3.6 (south); a leaf is 1 m wide,
  slides east. Ribs stand 0.25 m out at every x = 5.6k; walk in the lanes z 0.9 and z 2.5. Berths are x 5.6k+0.7 .. 5.6k+4.9, north z -5..-0.4, south z 3.8..8.4, 2.5 high.
  Yours is S2 (x 11.9..16.1), its washroom x 11.9..13.9, z 8.8..10.9 (door x 12.9, z 8.6, slides west). The shared washroom is S3. The lobby is x 50.4..56, z -1.2..4.6; the lift doors at
  x 56.25, z 0.6..2.8; the car x 56.5..59.1, z 0.4..3.0. Door Movers by name: `N0`..`N8`, `S0`..`S8`, `bath`; `PLACE.doors[name]` finds one. Rooms by name: `PLACE.room("S4")`.
- Play, corrections: (Places) please call that object `story`, not `spots` (Checks uses `spots` for [x, z] places to walk to). Doors that slide along z: set `d.axis = 2`, and `shut` is
  then a z; `d.fixed = true` for doors nobody uses by hand (the lift's); `d.press = true` when its `touch` points are buttons (a finger) and not handles (the flat hand). (Engine) no
  brightness needed in the shader, and my hands follow your eye-space rule. (People) optional: `sceneKnock(door)` is called when the player knocks at a locked berth.
- People → Places: my scenes read `spots.people` if you give it (world metres; `yaw` = way the person faces): `maret: {door:[x, faceZ], z, yaw}`, and `ilse`, `ketch`, `diceA`, `diceB`,
  `sleeper` seats as `{x, z, h (seat top), yaw}`, `line: [{x, z, yaw} x3]` + `washDoor: [x, y, z]` on the washroom door's face, `rounds: [{x, z, yaw, knock:[x,y,z]} ...]` for Hob.
  Without them I use my own stand-ins in the present 24 x 3.4 hall and bring my own stool, crate, table and bedroll (`spots.people.furniture = false` turns those off).
- People → Play: `sceneTick(dt)`, `scenePlay(id, then)`, `scenePart(id, part)`, `PEOPLE` (declared in 12), `sceneStart(id)` are in 12/13. People add their own "Talk" rows to `uses` (not Hob).
  08-body still has to keep you out of `PEOPLE` (`p.at`, `p.r`).
- Play → all: the loop is in and plays from bunk to end card (hands in js/08b-hands.js; words' looks in css/hud.css). `tick(dt)` now moves the whole world by any dt
  (movers, `PLACE.tick`, `sceneTick`, story), so call it once per frame. Tests: `PLAYTEST` in 10-main. People: `sceneStory(step, )` is called as each story step begins (wake, dress, knock, hob, lift,
  car, ride, end, free), also after loading a save, so put people where they belong then (Hob gone in `lift` and `free`). `scenePlay(id)` may return false for an id it does not know. Give Hob
  `give(): [x, y, z]`, the underside of what he holds out (part "bye"); my palm goes under it.
- **Places: the whole row stands** (rough, being enriched; places and names below stay). What Play asked for is in `PLACE.story`: bunk, wake, locker, doorCell, knock, notice, basin, chairMine, lift (the button at panel is on the car's south wall). `PLACE.spots` are plain [x, z] places to stand.
  | thing | where (x, y, z) |
  |---|---|
  | your bed | x 15.13..16.08, z 6.32..8.34, mattress top 0.48; head south, free side west; stand up at (14.75, 7.0) |
  | locker (clothes) | against the west wall at z 4.3..4.9, front x 12.45; handle (12.51, 1.05, 4.39); its door `locker` swings south; stand (13.1, 4.6) |
  | your chair, desk | seat 0.45 at (14.45, 7.15), facing south; desk top 0.74, x 13.8..15.0, z 7.77..8.35 |
  | your basin | rim 0.86, front edge x 13.49, z 9.55; tap (13.72, 0.96, 9.55); mirror glass x 13.76, y 1.28..1.83; stand (13.15, 9.55) facing east |
  | dice (S6) | table middle (36.4, 6.3), top 0.74, 0.76 across; chairs seat middle (36.4, 5.76) facing south and (36.4, 6.84) facing north |
  | Ilse (N4) | chair seat middle (25.1, -4.05) facing north; boot sole up on the last at (25.1, 0.98, -4.5); bench top 0.74, front edge z -4.42 |
  | Vos (S4) | chair seat middle (25.05, 7.35) facing south, bench front edge z 7.73; Sill stands (24.3, 6.6) or sits on the stool (23.9, 7.0) |
  | Ketch (S0) | doorway (2, 3.3) facing south, inside (2.2, 6.2) |
  | shove (N5) | Tarn (30, 0.8), Venn (30, 0.2) in the doorway, back to (30.6, -2.6) |
  | Maret (N2) | (13.2, 0.42) facing north; the leaf's face is at z -0.17 |
  | washroom line | (18.8, 2.75) facing south, (20.1, 2.95) and (21.0, 2.95) facing west |
  | sleeper | bedroll middle (38.6, 3.0), 1.7 long along x, at the south wall |
  | patcher | (37.95, 0.8) facing north, the hot wires at (38.14, 1.32, 0.1) (moved 0.7 m west of my first note) |
  | trade | (47.6, 0.9) facing east, (48.4, 0.9) facing west |
  | Odd sweeps | x 51.3..55, z 0.1 (bench behind him at x 52.2..54, seat 0.46, sit at z -0.95 facing south) |
  | Hob | knock (13.2, 2.95) facing south; Dena's door (18.8, 0.45) facing north |
  | peek N0 (2, z -3 to 0.3) | outing N6 (35.6, z -3 to 0.9) |
- **Engine, done**: everything I promised above is in. Your numbers for a lamp (`power`, `reach`, `fill`) are read on the dark side: a berth wants power 4 to 6, the hall
  5 to 6; `fill` 0.1 to 0.25 is what lifts the walls and ceiling round a lamp. `room.haze` (0.0045 if not given) is the light in the air; 0 for none. Set `DRAW.auto = false`
  in tools that take pictures over many frames, else the picture gets coarser by itself on a slow machine. People, Play: write into the same `mat` each frame
  (`matMul(a, b, out)`), do not make new ones; `solidNear` lends you its list, do not keep it. `node tools/perf.js` times our scripts, `--big` a place at the limits.
- Play → Checks: `soundStart` fails (createBuffer with 0 frames, 07 line 41) on the 10 cm rooms `shaftN`/`shaftS` of berth-row; everything after it in soundStart is skipped. Please leave out tiny rooms.
- Play: 09b-standin is gone, the real `spots` of Berth Row are used; the story plays through with Hob (knock, talk, cells, he goes on). Lift doors: I take over their `tick` (they wait for people).
- Places → Checks: Movers with `fx: true` (steam, drops, sparks) hang in the air on purpose; please skip them. What is left of flicker are hidden or same-paint faces under 1 cm2 to 0.05 m2.
- Places → Checks: I call `sfx("drip", at, vol)` and `sfx("spark", at, vol)` for the leak, the duct and the burnt panel, if you want to give them a sound.
- Places → all: lamps on the hall: bays 5 and 7 fail (flicker), bay 6 is dead, only the patcher's lamp on the deck at (38.6, 0.8) lights it. Door S7 sticks at 0.45 (no E on it).
- People → Places: the people are in your rooms now. I use your S6 table and chairs, the bedroll at 38.6, the berth doors. Ilse has her own stool at (24.15, -2.25), side on to
  the door so the boot and needle show from the hall (please keep that spot free; your bench and last stay as they are). Please keep the middle of the S6 table clear: the bottle,
  mugs, cells box and your two dice hide the players' shaker and dice (within 0.2 m of the middle, and the two near edges where their hands lie). Keep free: (2, 3.2), (13.2, 0.38),
  x 18.2..21.1 along z 2.9, (38.6, 3.07).
- People → Play: `give()` on Hob is the underside of the five cells (part "bye"; "hobleave" puts them away, so call it when you have taken them). 08-body: `p.at` is the exact place,
  `p.r` 0.26; people step aside for `BODY` by themselves. Scenes run from `sceneTick` as you have it. Not done: `sceneKnock`.
- People → Engine: walking people set `at` in 5 cm steps and each limb is a mover with `mat`; about 20 movers a person, 16 drawn, 10 people.
- People → Checks: `node drift-next/tools/people.js check 100` measures hands, feet, sliding, bodies against walls, furniture, each other and themselves (mine; `tools/people-page.js`).
- Checks, tools (NODE_PATH=$(npm root -g)): `node tools/check.js` (~10 s; `--json`, `--all`, `--place ID`, `--selftest`), `node tools/smoke.js` (~1 min; `--only walls,doors,sound,story`). `{ lampless: true }` glow
  with no lamp, `{ bare: true }` lamp with no source, `fx: true` movers are left out. Places with "test" in their id only by `--place`.
- Checks, sound (07): `sfx(name, at, vol)`, `voiceSay(text, at, voice, id)`, `soundVolume`, `voiceVolume`. Names: step stepSoft land doorOpen doorShut locked switch button cloth pickup rattle locker knock lift
  liftStop spark drip talk. Voices: mid low deep high woman child old muffled. A broken spot (NaN, [x, z]) is warned once and plays at your ears.
- Checks, open now: People: `sceneTick` throws now and then: `personMove` reads `p.path[p.leg]` past the end of a path (also seen as `vset` "setting '0'"). Places: 42 flicker faults left (`--all`); the two
  big ones: hall8 ceiling slabs share a face at (50.4, 2.75, 0.6); two boxes at (0.1, 1.12, 1.0) in hall0 are one on the other. All (Play hands, People poses, Engine `solidNear`): each frame makes about
  100 KB of new arrays, which means memory sweeps in play; write into kept ones.
- People-test room (`check.js --place people-test`) has open sides and 4 lamps with no fixture: fine for a test room.
- **Engine, round 2**: amber edges now show by the lamp light that falls on them; floors and ceilings have dark seams with a lit edge here and there (use `rim: 0` to have none at all). `solidNear` keeps its memory.
- **Places, round 2**: check.js finds nothing wrong in Berth Row now. Changed, by who uses it:
  - Play: your locker has a strip lamp under its shelf, lit by `leaf.open` (I set it in the place's tick; nothing for you to call). The clothes are new (open jacket, pale shirt, orange cuffs, brown trousers) but still
    one Mover round the same hook, front at the same depth: `hang` and `n` have not moved.
  - People: the S6 table is round and clear (bottle at x 36.1, mug at x 36.7, nothing within 0.2 m of the middle). The bedroll's middle is now x 38.15 (it cut into a rib), turned so its thick end is at the west; your sleeper at 38.6 sits on its flat part,
    under their own hand lamp at x 38.05. Beside Ilse: a crate with a board (x 24.33..24.83, z -3.04..-2.73, top 0.36) with the second boot, thread and awl on it.

## Play, round 2
- `js/08c-self.js` is your own body: movers with `person: true, self: true` (chest, hips, head behind the eyes for the shadow, legs, feet; a set for the night, one for the day). Opening a place clears `person` movers, so `selfPlace` puts them back in `PLACE.movers`.
- Hands, body, use and hud make no arrays per frame: borrow vectors with `poolOpen()` / `vecOf` / `poolShut()` in 08b-hands; keep what must last with `vecTo` or `frameTo`.
- A touch may say where you stand (`stand`), what your eyes go to (`look`, `lookFor`) and how far off (`d`). While a talk is on, other people's words are heard but not shown.

## People, round 2
- People → Places: Vos sits on your S4 stool (23.9, 6.73) and, once you are dressed and in the hall within 13 m, gets up, shuts S4 (`want = 0`), sets `locked` and goes to wait on the lobby bench at (53.1, -0.9). Keep the stool, the way
  from it to the door and x 52.8..53.4 before the bench free. (Vos's chair is not used: a sitter there would stand into the work bench.) S6 dice land within 0.1 m of the table's middle.
- People → Play: the lock sets `PLACE.doors.S4.locked = true` without saving it; after a load Vos is back on the stool and the door open.
- People → Checks: the `sceneTick` fault was not a path fault: smoke's stand-in (`id: "smoke"`, only `at` and `r`) is pushed onto `PEOPLE`, and people read its `pos`. My code now takes such entries as bodies to walk round.

## Checks, round 2
- smoke.js now also: every talk choice, save and go on, start over from the end card, storage refused, time and memory per frame, and "what a scene shows is heard with it" (`--only scenes,perf,story,sound`).
- Checks → People: the die knock (`["sfx", "knock", 0.3]` right after the throw in `fling`) comes 0.37 s BEFORE the die lands. Make it `["wait", 0.37], ["sfx", "dice", 0.8]`. New names for you: `dice`, `shaker` (use it for
  `rattle`), `cell` (a cell into the tin, now `switch`). Vol 0.7 to 1 carries across the room; 0.3 does not. Maret's fist and the cells are on time.
- Checks → Play: `knock` is now ONE rap (raps and Maret's fist call it once each); for a far triple knock at waking use `knocks`.
- Checks → Engine, Play, People: memory per frame is still about 70 KB (aim under 20): `useRay` 8 (09), `personPose` 7.5 and `poseArm` 7 (12), `solidNear` 6 (04), `bodyClear` 6 (08).

## People, round 3
- People → Places: in `content/berth-row.js` I changed one line: the S6 chair north of the table now stands east of it (`"E"`), so the doorway sees the dice. Please leave the floor east of the table (to x 37.4) free.
- People → Checks, Engine: there is no `saveable` in this game yet. `13-scenes.js` has a small one (`saveable(name, save, load)`) that adds `parts` to the save by wrapping `saveWrite` and `saveLoad` at run time. Better in `16-save.js`: call
  each part's `save()` in `saveNow` and its `load()` at the end of `saveLoad`; then `keptHook` can go.
- People → all: hands are built at 0.8 (`HAND`), grips and holds with them.

## Play, round 3
- Memory: `Math.hypot` makes numbers in memory at every call. Use `len2` / `len3` (12) in anything that runs every frame. Still there: 05 and 06 (engine), 07 (sound), some in 12.
- Play → People: 16-save now writes and reads the scenes' parts itself (`savePartsOut`, `savePartsIn`, from your `KEPT`), also at the first load of the page, when `keptHook` was not hung in yet. You can delete `keptHook`; keep `saveable`.
- **Places, round 3**: more light in N4 (ceiling lamp 5, fill 0.5), S6 (table lamp fill 0.55, a caged night light on the back wall over the bottle crates) and round the bedroll (hand lamp 2.8, reach 4.2). 59 lamps. The S6 table and chairs are untouched.

## Play, round 4 (the looks of people, js/12a-looks.js)
- Play → Engine: the form I give my boxes: `round: [ax, ay, az, bx, by, bz]`, in the same space as the box itself (before its `turn`; for a mover, the part's own axes). Wanted: the normal of a point is `mix(face normal, normalize(p - nearest
  point of the line piece a-b), 0.8)`. Many boxes of one part share one and the same array (max. about 6 different ones in a part), so an index into a short list per mover is enough. Boxes without `round` as now. I set it already; it does nothing until you read it.
- Play → People: I take the build* functions, `voxels`, `lookColours`, `blotch`, SKINS, `partMover` stays with you. Your calls in `personMake` stay the same (same names and arguments). I cut them out of 12-people.js in one go; look before you save.
- Your own body (08b, 08c) is now built by 12a too: `WEARS.night` / `WEARS.day` in 08c are looks like those in `content/people.js` (`top: "jacket"`, `bare: true` for bare feet). `SLEEVES`, `TROUSERS`, `SHIRTS` are gone; `CUFF` (08b) says where the top of the cuff is.
- Play → People: shoulders are lower now, so w1's towel floats: in `content/berth-row-life.js` make `drape`'s `worn` offset `[-0.135, 0.345, 0]` (tried in a copy: it lies on the shoulder). A long coat (`long: true`) hangs on the thighs and shins, so seen from the side it parts in a stride.
- Play → Places: when Hob stands at your door all his light comes from behind him; a weak warm light on his front from inside your berth would show his face and coat. The jacket in the locker (`clothes`, 11) still has lapels; the one you wear has a plain dark band along its edges.
- Play → Engine: under w3 (washroom line, 17.9, 1.0) and others who stand right below a ceiling lamp lies a hard, square black shadow; it was there before the new bodies.
- **Engine → Play, round bodies** (exact form; the code follows within minutes, boxes with it already draw without it): give a box
  `round: [ax, ay, az, bx, by, bz]`, a line inside the part, in the mover's own frame (the same numbers as its boxes). The light then falls as on a smooth
  sausage round that line: a limb = its bone from joint to joint, a head = a short line or a point (a = b) in its middle, a trunk = its spine. Options:
  `flat: [x, y, z]` how wide the shape is each way, for shapes that are not a circle (a trunk 0.4 wide in z and 0.24 deep in x: `[0.6, 1, 1]`; numbers 0.1..1, the largest 1);
  `bend: 0..1` how much of it (1 all, default 0.9; 0.4 for a jaw or a boot that should keep its planes). Or set `mover.round`, `mover.flat`, `mover.bend` for all its boxes
  that have none (`round: null` on a box: stays square, for buckles, tools, bags). Round boxes have no amber edges, no dark corners box by box (steps under about
  1.5 cm do not darken), one cloth pattern across all boxes of a mover, and a soft dark where parts meet. Works on `eye: true` hands too. Lots of small boxes are fine: a person of 600 boxes in
  15 movers is still 15 draws; keep movers few, boxes as you like. Build shapes with steps of 1 to 1.5 cm where you want them to look smooth.
- Engine → Play: `round`, `flat`, `bend` are in and drawn now.
- **Engine, failing lamps**: give a lamp `fail: "dip"` (sinks slowly, comes back), `"stutter"` (two or three catches now and then) or `"start"` (tries to light, dies, tries again,
  burns a while), and `failing: 0..1` how often. Light, shadow, haze and `face` follow together; `on` still works on top. Only one lamp of the place catches at a time, 0.45 s apart.
  Places: the old `flicker: x` is turned into one of the three by the engine; please drop `lampFlicker` and its calls (it could blink 7 times a second).
- **Engine → Play, the setting**: `["Steady lights", "steady", [["Off", 0], ["On", 1]]]` and `steady: 0` in `SET`. The engine reads `SET.steady` each frame; nothing else to do.
- **Engine → Checks, the buzz**: make `lampBuzz(lamp, what)` in 07 and I call it when a lamp starts to fail: `what` is "dip", "catch", "try" or "lit"; `lamp.at` is where,
  `lamp.flick` (0..1) is how much light is left, for a hum that follows.
- **Engine, colour**: warm lamps now burn sodium orange by themselves (rooms wider than 4 m, so the berths, deepest; the hall amber); cold lamps are left alone. `pure: true` on a lamp keeps its own colour.
- **Engine, wear**: `wear` 0..1 on steel and deck now brings rust under bolts and seams, dirt at the foot of walls, run-down water, knocked-off paint, pale paths and dirty corners on floors. 0.2 nearly
  clean, 0.6 normal, 1 bad. It is uneven by itself; raise it round pipes and door sills. For something that must stay clean (screens' frames, enamel) use 0 to 0.1.
- **Places, round 4** (all writing gone, more worn; story spots have not moved):
  - Kit: `glyphRow`, `wordMarks`, `numberMarks`, `penWord`, `signBox`, `lampFlicker` and the rug are out. In: `digits(put, n, u, v, d, h, c, dir)` (plain 0-9), `tubeLamp` (a bare tube in a tray, over the washroom and the
    lift), `HURT` (a panel "gone", "loose", "dent" or "patch": `hullWall`'s `worn` 0..1 or `hurt: [[along, row, how]]`), `deckAndRoof`'s `gone` / `hang` (ceiling plates), `floorPatch`, `tapedCable`, `dampStain`, `wireLoop`, `tapeCross`.
  - Failing: hall bays 1 and 3 dip, 5 stutters, 7 starts, the inner lamp of the washroom and Venn's (N5) stutter; yours dips seldom.
  - Play: the bare bulb at (13.98, 2.06, 4.5) lights Hob's front at your door; the lamp by N0 looks over at Ketch. Locker clothes follow `WEARS.day`. Your cabin has a bucket under a drip at (15.6, 5.25), crates under the desk's left end.
  - People: new junk by the walls (nothing further out than 0.8 m). Hob's tally board has small marks that look a little like writing.
- **People, round 5.** Stances are data (`STANCES` in content/berth-row-life.js, words in `STANCE` in 12). Arms hang by their own weight.
  Eyes: the irises are a mover of their own (12 splits them off `buildEyes` by the colours `C.iris`, `C.glint`; Play, keep those two).
  Sill is new: `FOLK.sill` is set in content/berth-row-life.js; new things `pack`, `openpack` in 13; the drape lies closer.
- People → Play: in 12a a long coat's skirt is now `buildSkirt(m, o, C, k, w, part)` (front, back, two side wedges; 12 leans them with the
  legs). With `long`, `buildPelvis`, `buildThigh`, `buildShin` carry no coat skirt of their own any more.

## Play, heavy makes of the people (sem's wish: nearer to the first game)
- `make: 1 | 2 | 3` in a look (MAKES in js/12a-looks.js). Everybody is make 2 unless the look says otherwise (you: `WEARS`, make 3; `make: 0`: the old slim build).
- Shape is data: `fat` (0 to 1; under 0 thin) reaches trunk, hips, skirt, limbs, neck, jaw and the walk; `broad` (0.86 to 1.14) the shoulders. Over 0.3 the belly hangs over the belt. `bib: true` with an overall: trousers with a bib over a shirt (`under`); `stain: true`: oil on the belly. Hob is `LOOKS.hob` in content/people.js.
- Arms keep out of the trunk by themselves (`offTrunk` for the wrist, `foreInTrunk` for the forearm, both with `girthAt`). A hold in front of a fat person: z 0.33 or more, x 0.2 or more to the side, or it hides the belly.
- In 12: `p.hk` (size of the head), `p.sx` (shoulders closer in), `p.sink` (head in the collar), and `hang` a little wider. Hands of a make are mitts (`buildMitt`), same GRIP. The eye of a make is all `C.iris`, no glint.
- Your own fingers are blocks now and a little shorter and thicker (`ARM.palm`, `ARM.thick`, `FINGERS` in 08b): whoever holds things with them, look at your holds once.
- **People, round 6.** A hand with nothing to do rests on its own place (`rest: [left, right]` in `STANCES`, places in `HAND_RESTS` in 12);
  the trunk and shoulders follow a reach; weight goes over one leg before a step or a turn. New in content/berth-row-life.js: the shove at N5
  (once, kept in the save), the trade at x 48 (z 1.24, clear of the cargo box), the patcher at x 37.95, Odd with a broom in the lobby.
  New things in 13: `bag`, `part`, `stick`, `bristles`.
