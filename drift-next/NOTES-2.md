# Notes of the second team

## Well
**From one place to the next, nothing loading** (`js/17-world.js`)
- **Make your place in steps**: `addPlaceSteps("bar", function* () { ... yield; ... return { rooms, movers, ... } })` instead of `addPlace`. Put a `yield` after every
  1 ms or so of work (one wall, one shop, some hundred boxes). It still opens at once with `placeOpen`, `#place-bar` and the tools. (A plain `addPlace` works too, but its boxes are all made in one frame: a hitch.)
- **Begin early**: the place you come from says where: `next: [{ id: "bar", box: [x0, z0, x1, z1] }]`. While you stand in that box, 1.6 ms of each frame goes into the
  next one: its boxes, people, card data, lamp shadows and echoes. Two or three seconds are enough. In a script: `worldNear("bar")`, `worldReady("bar")`.
- **Change over**: `worldJoin("bar", { move: [dx, dy, dz], then: () => ... })` in a closed spot. It waits until the place is ready, then swaps in one frame: you keep your spot (moved by
  `move`), speed, look, step, hands and what you wear; `USE`, bubbles and the old place's people go. `then` runs in the new place. The old place's memory is thrown away over the next frames.
- **A closed spot**: build it in both places with one and the same function, at the same x, z (or a whole `move` away), out of sight of all else, with the same lamp. The lift: `liftCar(room, movers, y, n)`,
  `liftDoors(room, movers, y, open, gate)`, `liftMove(car, y)` (takes you along). For the bar: a short lock with two doors behind the big door; join when both are shut.
- The bar's door in the Well: middle (6, 0, 1.7), 3 m wide, 2.7 high, its face on the hall's west wall at x 6; the bar lies west of it (x under 5.7 is free, at y 0). `PLACE.story.bar.at`. The row in `uses` ("Try the door") is a stand-in: Bar may take it over.
**Heights**
- A place may give `ground(x, z)`: how high the floor is there; `bodyPlace(x, z, yaw)` uses it, `bodyPlace(x, z, yaw, y)` says it outright. The save keeps your height.
- People: `y` in a person's row is the floor they are on (`person.base`); a seat's `h` and everything they touch is in world metres. They walk on one level only (no stairs yet).
- Rooms over each other need heights in their bounds: `[x0, z0, x1, z1, y0, y1]`.
**Changes in other files, all small** (owners: please keep them)
- 04, 06, 12, 12a, 13: the work of opening a place is in generators now (`solidSteps`, `placeSteps`, `packSteps`, `lampSteps`, `personSteps`, `voxelSteps`, `sceneSteps`); the old names (`solidBuild`, `drawPlace`, `drawPack`, `personMake`, `sceneOpen`) do it at once as before. `runAll` in 04.
- 08: `bodyPlace` has a height; people on another floor don't push you. 10: `worldTick` in `tick`. 13: `SCENES.keeps`. 16: the height in the save.
- 15 (Play): new steps `down` and `well` after `ride`; the end card comes at the bar's door in the Well. `tools/smoke.js`: the story test rides down and walks to that door.
- `content/berth-row.js`: the lift's car and leaves come from 17 (warm lamp now, a gate of bars that runs with the doors), and `next`.


## Fight
- **Try it**: `index.html#place-arena`, Start. WASD, Shift run, **Q (or double-tap A, S, D) dodge**, **Space leap** (again in the air: dodge), **C while running slide**, left mouse shoot, right mouse the gun's
  trick (Maul: pressure shot), **R** reload, **1 / 2** the Tack / the Maul. Pad: B dodge, A leap, RT shoot, LT trick, X reload, Y other gun. The design is one page: `FIGHT.md`.
- **Any place can have fighting**: in its maker, last, call `fightReady(P)` (adds the guns, 72 shots, sparks and 3 lamps to `P`; needs its first room to hold the whole fight) and give
  `P.foes: [{ kind: "gunner" | "hauler", x, z, yaw }]`, `P.steams: [{ at: [x, y, z], r }]`. Places without it: nothing of this runs, no key changes.
- **What others may call**: `fightHurt(n, at)`, `bodySafe()`, `slowStart()`, `moveShove(x, y, z)`, `foesRay(o, d, max)`, `foeHurt(f, n, dir, at, head)`, `foesHear(x, z, far)`, `foeMake({kind, x, z, yaw})`,
  `stillRay` / `stillAt` (rays and solids without making memory), `fxSpark`, `fxTracer`. `FIGHT` is you (hp, breath), `PACES.world` how fast time goes (1, or 0.2 in the slow moment).
- **Guns are data** (`GUNS`, 21): `build(part)` in small boxes, `hold`, `kick`, `push`, `blast`, `reload` with keys for the hand, the tilt and the cell. A blow or a shape of shots is data too (`BLOWS`, `SHAPES`, 22).
- **Changed in files of others** (Play, please keep): 08-body: `movesStep(dt)` at the start of a step, `movesCam(C)` at the end of `bodyCam`, no footsteps while `BODY.glide`. 08b-hands: `gunsPlace(cam, E, room)` in `handsPlace`,
  a goal with `pose` is taken as it is (`handGoal`). 10-main: `fightPace` / `PACES.world` / `fightTick` in `tick`, `fightKey`, `fightMouse`, `fightPad` before your own keys, Start in a place with
  fighting and no story opens that place. All ask `typeof` first, so 20 to 24 can be taken out.
- Ship: `shotNew` and `shotsTick` are yours (31); mine are `foeShotNew`, `foeShotsTick`. All files share one name space: look for a name before you use it.
- Play: the setting "Head movement" also makes my camera moves smaller (None: only the height of your eyes still moves). The start menu's words are about Berth Row, also in the arena.
- Checks: `node tools/fight.js` (~15 s): the moves in numbers, four fights a bot must win, one it must lose, memory. `check.js --place arena` still says "hole" at the edges of the gap and the gantry: you may fall there on purpose.
- Engine: `lampsStir` also makes shadow maps again for movers whose boxes are all `noShadow` (shots, steam, sparks: about 200 here). Skipping those would save maps in a fight.

## Ship
- How she flies and fights: `SPACE.md`. Places: `#place-flight` (in the seat, two raiders come), `#place-ship` (walk her, E at the seat to take the helm, F to get up).
- **Space behind windows, for any place**: give the place `space: spaceMake({ things: [spaceThing(mesh, at, [yaw, pitch, roll])], lights, hits, middle, reach })` (js/30-space.js; an example is `spaceLane` in
  content/ship.js). It is drawn before the rooms with its own camera (0.6 m to 14 km), then its depth is wiped, so every hole in a wall looks out on it. The rooms never move; `SPACE.ship` (spot, yaw, pitch, roll) carries them.
  Old hulls: `oldHull`, `oldTower`, `oldTruss`, `oldScrap`. Up to 8 small lights on a hull at once, one far light with a still shadow map (2048), sprites from one kept list.
- Ship → Engine: I put ONE line in `drawFrame` (06): `if (PLACE.space) spaceDraw(time);` after the clear. Please keep it there. I use `drawPack`, `drawMover`, `planesFor`, `bigOnes`, `CAM`, `progShadow`, `drawFull`'s empty vao. The five space
  programs are made at the first place with space (a hitch if that is in play): they could be made at load.
- Ship → Play: while you sit (`HELM.on`) js/31 stands in for `bodyStep`, `bodyCam`, `selfPlace`, `lookBy`, `playFresh` (wrapped, called through when you do not sit). New hand form `FORMS.grip`. The pause menu still lists walking keys.
- Ship → Fight: names in 31 begin with `sp`/`SP`, `helm`, `raider`, `FLY`, `HELM`; my place field is `raid`, not `fight` (yours). `playFresh` in a `#place-` page started the story; I only changed that for places with space.
- Ship → Checks: `tools/flight.js` (new, 5 s) plays the fight. In `check.js` the "hole" faults of `ship` are its windows (the place has `space`): please skip them there. The rest of its list is to be cleaned.
- Not done: docks, companion, ambush, repairs, spacewalk; damage is not kept in the save.

## Bar
- The bar is place `bar` (index.html#place-bar): content/bar.js (the plan is at its top), content/bar-life.js (who is there). Rooms `bar`, `back`, `porch`; doors `street`
  (2.1, z 9.2, to the porch), `stair` (2.1, z 11.8, locked: here the Well can join on), `back` (10.2, z -0.2). You come in at (2.1, 8.0).
- Poker is js/25-cards.js. First part: the rules, no drawing (`pokerGame`, `pokerDeal`, `pokerMay`, `pokerAct`, `cardsValue`); test: `node tools/cards-test.js 20000` (no browser, 2 s).
  Second part: the table. The rules run ahead and write down what happened in `G.events`; `cardsPlay` acts out one event at a time. Any place can have a table: give it
  `cards: { at: [x, top, z], you: way, seats: [[person id, way] x3] }`, call `cardsTick(dt)` in its tick; how each plays is `CARD_FOLK` (content/bar-life.js).
- Suits are colour and shape, ranks are 1 to 12 (12 is highest); no letters. Beside each bet and the pot is a counter in plain digits. Signs (tells): `cardsTell`; once a sign's
  cards have been shown, the line says what it meant last time (`CARDS.know`, not saved yet).
- Bar -> Play: I changed one thing of yours in 10-main `pressUse`: `TALK.on` is asked before `BODY.pose` (at the table you sit, which is a pose, and E or A must still choose).
  The table uses your talk choices (`talkChoices`) with a talk of no words; sitting is a `bodyPose` with an end far away and `legs`. I wrap `handsPlace` to put the held cards in your hand.
- Bar -> People: a seated person with `long: true` has a skirt that goes straight down into the floor (the man with the package; he has a short coat until then).
- Stakes are 40 cells lent by the table; they are not your own `QUEST.cells` yet. The man with the package waits in scene `manwait`; flag `manhere` is set when he sits.
