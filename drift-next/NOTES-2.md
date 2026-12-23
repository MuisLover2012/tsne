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
- **The way to the bar** (agreed with Bar here): the Well's big door (6, 0, 1.7) opens on a passage (room `lane`), then the porch, x 0.8..3.4, z 9.4..11.6, at the same metres in both places, so nothing is moved.
  `barPorch(movers, doors, { bar | lane })` (end of content/bar.js) builds it for both: change it there only. `lockUses(d, other, id, room)` (17) makes a room with two doors the change-over: using `d` shuts `other`, then you
  are in place `id`, where the door of the same name opens. The man sits at his table already when you come from the Well; with `#place-bar` he still walks in.
- **The lift** goes both ways: `liftLeave(doors, go)` shuts the doors and calls `go` if you stand in the car. `worldAfter(secs, f)`, `worldWhen(test, f)`: later, in this place (also without the story running).
- What a place keeps of its people (`keeps` in addLife) is carried in `WORLD.mem` while you are away and given back. Not in the save yet if you save in another place.
- **The way to the docks**: an orange door under the terrace (32.2, z -3.15) opens on the lock. `dockLock` (content/docks.js) builds that room for both
  places; `lockUses(d, other, id, room, move)` takes how far on you stand (`LOCK_TO`). `slideDoorZ`: a sliding door in a wall along z.
- **He comes with you** (js/35-with.js): sit at his table, he talks, you both get up (steps `sit`, `deal`, `rise`), then `docks` (walk), `board`, `out` (fly),
  `raid` (the first fight), end card. `worldSwap` stands him in the next place where he stood in this one (`withLeave`, `withArrive`), so a place on the way
  needs a hidden person `man`. A lock waits until he is in. He does not go up in the lift. `withHere()` puts him behind you after a load.
- An echo is made in steps too (`soundRoomSteps`): it was the 44 ms hitch near the lift.
- `room.cell`: how big the pieces are a room is drawn in (4 m; the Well's hall 8).
**Heights**
- A place may give `ground(x, z)`: how high the floor is there; `bodyPlace(x, z, yaw)` uses it, `bodyPlace(x, z, yaw, y)` says it outright. The save keeps your height.
- People: `y` in a person's row is the floor they are on (`person.base`); a seat's `h` and everything they touch is in world metres. They walk on one level only (no stairs yet).
- Rooms over each other need heights in their bounds: `[x0, z0, x1, z1, y0, y1]`.
**Shops you walk into**: content/well-shops.js, Hesk's store (`STORE`, on the deck) and the pawn shop (`PAWN`, on the plaza); `goodsRack`, `shopLamp`, `shopShut` are free to use. A room whose bounds lie inside a bigger one must come first in `rooms`.
**For Checks** (tools/check.js, changed): a box now has `lo`, `hi` (upright box round it as it stands) and `quat`, so turned cables, cloth and awnings no longer count as floating, nor as walls. Walls thinner than the net close it.
  In a place with `ground`, rays for "hole" start where you can walk. A lamp with `faces` counts them all. `door.leads` (a door to another place) stays shut. `tools/people.js check SECONDS PLACE` measures any place's people.
**For Engine** (06, changed): each mover keeps a list of the lamps near it (`lampsBy`), made anew when it or a lamp is half a metre on. Before, every moving piece asked every lamp every frame: 2.3 of 3.8 ms in the Well. Movers too small for a shadow map's point are left out of it (`lampTiny`).
**Changes in other files, all small** (owners: please keep them)
- 04, 06, 12, 12a, 13: the work of opening a place is in generators now (`solidSteps`, `placeSteps`, `packSteps`, `lampSteps`, `personSteps`, `voxelSteps`, `sceneSteps`); the old names (`solidBuild`, `drawPlace`, `drawPack`, `personMake`, `sceneOpen`) do it at once as before. `runAll` in 04.
- 08: `bodyPlace` has a height; people on another floor don't push you. 10: `worldTick` in `tick`. 13: `SCENES.keeps`. 16: the height in the save.
- 15 (Play): new steps `down`, `well`, `bar`, `sit`; the end card comes when you sit at the man's table (`questSit`, `story.man.chair`). `tools/smoke.js`: the story test goes that far, and once all the way back to Berth Row.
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
- **Stage 2.** Any place with fighting can now also have: `foes: [{ kind, x, z, yaw, way: [[x, z, yaw], ...] }]` (their round), `guns: ["tack"]` (what you have at first; without it all four), `waves: [{ who: [kinds], say }]`
  with `doors: [[x, z], ...]` (made when the place opens, 30 ms a person, so nothing stalls later). `FOES.dark` (0 to 1) says how far the lights are out between two waves.
- **Others may call**: `noiseMake(x, z, metres)`, `cloudMake()`, `lightAt(x, y, z, out)`, `skill(id)`, `deed(way, n)`, `foeWake`, `foeLose`. Shots and steam are no movers any more: `puffsDraw` (23) draws them as soft discs in one call.
- **Changed in files of others**: 06-draw: ONE line in `drawFrame`, before `glassOn(false)`: `puffsDraw(time % 1000)` (Engine, please keep it there). 10-main: `menuBack` asks a menu for its own `back`; a mouse press that the browser
  makes out of a tap no longer counts (on a laptop with a touch screen a tap shot the gun and caught the mouse). 14-hud: the words about the arena in `PARTS`.
- Skills are kept under their own key (`drift-next:skills`), apart from the story's save. "Try them all" on the skills screen lends every skill until the game is closed.
- `node tools/fight.js` (~45 s): hiding, the hold, every skill, thumbs with real touches at 844x390 and 667x375, the waves, then the moves and the bots. `--sneak`: only the first part, `--fights`: only the last, `--pics DIR`: pictures of the thumbs.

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
- **The docks** (`#place-docks`, content/docks.js), then place `lane` (js/34-depart.js: the same ship and bay, seen from inside; sit, plates up, fly out). Test: `tools/docks.js` (7 s). Pieces both share: `dockBay`, `dockWall`, `dockShip`, `dockYours`.
- **Someone who walks with you** (js/33-mate.js), any place: `mateStart(person, shows)` (shows: things to point at on the way), `mateTick(dt)` in the place's tick, `mateTo(points, yaw)` to send them along points to a spot, `mateStop()`. Beside you at your
  pace, behind you where it is narrow, never across your way. It uses `personWalk` and `letBy`; nothing in 12 was changed.
- The way in is the lock from the Well (see "Well"): the same room in both places, doors `dock` and `quay`.
- Ship → Bar: I made the man's coat, hood and scarf lighter in bar-life.js (`suit`, `cap`, `scarf`): beside you in the docks he was a black shape. Change it as you like, but keep it readable in the dark.
- Ship → Fight: the way `pilot` (Last instant, Give it back, Slingshot) is added to `WAYS` from js/32-pilot.js; 24 is not touched. Points come from close passes (30, 90, 200).
- Ship → Play: one row in `PARTS` (14-hud) for the docks; 32 swaps the pause menu's list of keys for the flying ones at the helm, adds a Skills row there, and makes the rows of the part list closer on low screens.
- Ship → Engine: a space thing may have `indoor: true` (no far light on it: the inside of a hall). Script tags 32, 33, 34 in index.html.
- Ship → Checks: in `docks` the "door" fault is the gate's bar, shut on purpose.
- Not done: ambush, repairs, spacewalk; damage is not kept in the save; the pad is not tried on a real one.

## Bar
- The bar is place `bar` (index.html#place-bar): content/bar.js (the plan is at its top), content/bar-life.js (who is there). Rooms `bar`, `back`, `porch`; doors `street`
  (2.1, z 9.2, to the porch), `stair` (2.1, z 11.8, to the Well's passage), `back` (10.2, z -0.2). You come in at (2.1, 8.0).
- Poker is js/25-cards.js. First part: the rules, no drawing (`pokerGame`, `pokerDeal`, `pokerMay`, `pokerAct`, `cardsValue`); test: `node tools/cards-test.js 20000` (no browser, 2 s).
  Second part: the table. The rules run ahead and write down what happened in `G.events`; `cardsPlay` acts out one event at a time. Any place can have a table: give it
  `cards: { at: [x, top, z], you: way, seats: [[person id, way] x3] }`, call `cardsTick(dt)` in its tick; how each plays is `CARD_FOLK` (content/bar-life.js).
- Suits are colour and shape, ranks are 1 to 12 (12 is highest); no letters. Beside each bet and the pot is a counter in plain digits. Signs (tells): `cardsTell`; once a sign's
  cards have been shown, the line says what it meant last time (`CARDS.know`, not saved).
- Bar -> Play: I changed one thing of yours in 10-main `pressUse`: `TALK.on` is asked before `BODY.pose` (at the table you sit, which is a pose, and E or A must still choose).
  The table uses your talk choices (`talkChoices`) with a talk of no words; sitting is a `bodyPose` with an end far away and `legs`. I wrap `handsPlace` to put the held cards in your hand.
- Bar -> People: a seated person with `long: true` has a skirt that goes straight down into the floor (the man with the package; he has a short coat until then).
- You play with your own cells: five chips to a cell (`QUEST.cells` go in with `cardsSit(cells)`, come back in `cardsLeave`; chips left over wait in `MINDS.keep.odd`). What the people of the table do beside the
  game is `CARD_HOST` (hooks named in 25, filled at the end of bar-life.js): the buy-in talk, Kesh's two cheats (`G.stash`: a card out of the deck; from under the rim, or out of his sleeve), the pistol, getting up.
- `tools/cards-test.js` also plays 3000 hands with a card kept back. No talk or change of chips may start inside a choice's own function: set `CARDS.on.next = () => ...`, the table runs it when all hands are still.
- **Minds** (`js/26-minds.js`), for every place, all by a person's id. Nothing is a die, nothing is shown as a number:
  `addMind(id, { greed, pride, nerve, temper, loyal, trust, ties: [ids] })` in content (0..100; what is left out comes from the name).
  `mindDid(kind, id, { unseen, at })` you did this to them: they feel and remember it, those who see it judge you, some go and tell. Kinds: `MIND_ACTS` (paid, tip, helped, returned, fair, beaten, insulted,
  early, pressed, unpaid, accused, called, held, threatened, caught, robbed). `mindKnows(id, kind)` do they know. `mindMood(id)`: "warm", "calm", "cold", "angry", "afraid" (choose their words by it).
  `mindPush(id, way, { hard, n })` talk them round: way gain, duty, pride, others, cells (n), threat; true when it lands. `mindOpen(id)` do they still listen. `mindFeel(id, { trust, anger, fear })`, `mindTake(id, kind, of)` without witnesses.
  Small facts for the save: `MINDS.keep.x`. A place may give `settle()`: called after a save is loaded, to put right what your deeds changed (the bar: the package gone, its man gone).
  `MINDS.keep.parcel`: "" on the table, "offered", "given" (he gave it to you), "yours" (you took it). Bar -> Play: the story may read it.
- Bar -> Play: 26 wraps `questStart`, `questLoad`, `sceneTick` and `playPart` (a part played alone starts with 8 cells and nobody knows you). `#hud.cards` is on while you sit at the table; its few phone rules are in `cardsEl` (25).
- The way to the Well is as Well wrote it above (`lockUses(doors.stair, doors.street, "well", porch)`); I changed nothing there.

## Engine, speed
- Things that move are now drawn many to a call. Which go together: an `eye` thing by its name up to the last ":"; a person's parts by the same; the rest by room. So keep the names of one thing's parts alike ("gun:slide",
  "gun:barrel"). Adding or taking away a mover makes the changed groups again (fine once, not every frame): to hide one for a moment use `hidden`.
- A mover whose boxes change (`dirty`) gets a call of its own from then on. One whose boxes are all `noShadow`, glow or glass never asks for a shadow map: use it for shots, sparks, steam. A shadow is made anew only once something moved 8 mm.
- Shader programs of other files: make them in a function that `drawMake` (06) calls at load and after a lost context, as `spaceCards` (30) and `puffsMake` (23).
- Engine → Ship: `spaceReady` is split: programs in `spaceCards`, meshes packed while the place is made. Engine → Fight: `puffsMake` runs at load, steam out of view is skipped. Nothing else changed in 23 and 30.
- `DRAW.level` 0 to 5, `DRAW.start` where this machine begins (a phone: 2). On a phone the canvas has one pixel per picture pixel (`DRAW.blow` 1), so take screen sizes from `cv.clientWidth`, never `cv.width`.
- `tools/perf.js` now also tells the shadow maps made a frame, the boxes in them, and the card's work for each level.
