# Drift: the intro

Part of the game's notes; the index of all notes is `README.md`. File names here are from `drift-game/`.

## The intro (`js/18u-intro.js`, `js/18v-life.js`, `content/intro.js`, `content/life/berth-row.js`, `content/levels/berth-row.js`)
The game opens on foot, not in a cutscene (part 1 of the playable intro: beats 1 to 5). A real player with no save and no hash starts
there, or `index.html#intro`; headless tools (`navigator.webdriver`) and `#deck` start on the training deck; `#cut=`, `#eva`, `#ship`,
`#play=editor` are as before. Black, three knocks, you wake on the bed of Berth 31 (a planned room, 2 x 3 cells: bed on the east wall, a desk with a lamp under a window slot,
a chair, a rug, the locker by the door where you dress, and its own small tiled bathroom behind a door) and stand. E on the door: Hob, who owns the berths, with the talk (`13k-talk`: one answer,
"Why are you helping me?", then he hands you 5 cells in a short acted scene, `hobcells`: his hand meets yours, the door shuts,
he goes on to knock at the next late payer). The door will not open until you have dressed at the closet ("Not like this."): your
look changes from undershirt to your outfit (`GEAR.undershirt`). The quest "A job, maybe" (Answer the door, Get dressed, Go down to the
bar; off the row it says "the Dry Cell, at the bottom of the Well", `quest.below`) is in the log and marked on the compass. In the intro you
carry nothing and cannot fight: H, Tab, 1, 2, T, G, N, F, Q, a click and takedowns do nothing (wrapped in 18u). Skipping Hob's scene still
gives the 5 cells. A save loaded on a fresh page puts the intro's cast back (`introCast`: Hob's talk, your shut door) and a load or Start over
stops whatever held you (`introHalt`: the lift ride and its hum, a door's fade, the card). Nobody a storey above or below is offered for
talk (`onMyFloor`, js/13j-people.js), nor anyone hidden. **Berth Row** is one level (`berth-row`, also `berth`), planned in an ASCII plan at the top of its file: its west end is a sealed bulkhead (tile `F`), with a hazard strip on the floor before it and one on the lift's sill; a hall 2 cells wide (ceiling 1.4
through `ceils`, the berths 1.2) in structural bays of 3 cells (a `rib` on both walls in the middle of each wall, a berth door in the
middle of each bay, a lamp per bay, `pipeRun` and `ventRound` on purpose), 9 berths a side. Rhythm breaks: the washroom with its lit sign
and a line outside, a notice board, a dead-lamp stretch with a bedroll, a steam leak with a bin and bucket, a door stuck half open and
sparking, and at the east end the lit lift lobby (3 x 4, ceiling 1.6) with the lift car from `liftCar` (`content/lift-car.js`) beyond its
double door, seen straight down the hall. Berth rooms you can see into are furnished from one kit (`berth()` in the level file) with small
differences. **Every berth door is a real door** (`doorStyle: "frame"`, drawn by `frameDoor` / `doorHits` in js/13-world.js: the wall is a slab
across the middle of the door cell with a shallow alcove each side, a frame of jambs and a header standing out of the slab, and a leaf 0.04
thick on a track that slides into a pocket in the wall; you can stand in the alcoves, only the slab and frame block (`pushDoor`). Sizes: `DOOR`
in js/06-level.js. Furniture never offers a vault (`noVault` in js/04e-interior.js) and chairs, stools and bins are pushed past (`step`); people
of life scenes block you but not in a doorway (`nearDoor`), and pressed against someone a second you squeeze past (`slipPast`, js/13a-move.js).
Where floors have heights a neighbouring floor over `MOVE.stepH` higher or lower is a ledge. Life people further than `ACT.near` cells use
their plain frames, nearer ones are acted at most `ACT.lifeRate` times a second with `ACT.budget` new bodies a frame and at least
`ACT.buildGap` seconds between two (js/18t-cutact.js). A new body costs two frames' work, its voxels then (when first drawn) its faces, so the
two fall in different frames, and its faces are never made in spare time for a body that isn't drawn. Someone not yet acted (a crowd
seen at once) waits for a frame with room too, in their plain frames, unless hands are on something in their scene (`ACT_HANDS`).
**Speed** (`tools/introperf.js`; smoke checks each intro place stays within 1.5x the training deck): the warm wash (`warm`) is a table
per shade added in `present` (01-core `WASHL`), not a pass through the glow layer; haze marches nothing in clear air and, where there is
some, once per screen column inside the box round it (`HZBOX`); the fleet window looks its layers up column by column (`viewColumn`,
layers laid out by column with each column's painted rows, `viewColumns`). Busy places (`tools/busyperf.js`, the real frame loop): a life
scene's people get lazy pose sets (03 `personSet(look, true)`: a pose is built the first time it shows, not some 35 per person as the level
is made; the Well went from 1,736 bodies built and 1,700 models queued to mesh to about 50), a lift ride's prep builds only the standing and
walking poses (18x `TRANSIT_POSES`), and the frame loop meshes a waiting model only in a quick frame's spare time (19 `WARM_SPARE`).
Meshing (`greedy`: no `Math.hypot`, typed face lists, `up2` hands over its box), `up2` (skips empty space), `rigWarp` (works out only the
box the bent body can reach), `usedOf` and the haze's spread (`hazeTick`: clear air round clear air) give the same results, faster.
`ceilTex` names the ceiling textures (`CEIL_SETS`) per level or per box; `holds`: shut ones held
at 0; E says "Locked." on most, `unlocked` ones slide open and shut again when you walk off), and loops where
doors open by themselves (someone looks out, steps out and back). Its people are **life scenes** (`LIFE.md`): the shove (two runners argue
about cells at an open door, one shoves the other into his room, follows him in, the door shuts, muffled shouting; your view is
drawn to it with a `focus` cue, and the push is acted: hands to the chest, the weight in, a stumble back on real steps, a hand on the door frame), a pounding on a
door, a washroom line, a mender, a dice game, two with a dead charge pack, a runner asleep on a bedroll, a trade, a sweeper, a cough
behind a door, Hob's round; each person can be talked to (`addChat`, ids `row-...`). At the end the lift: E on the panel, the doors shut, five seconds of a heavy ride (shake, jolts, passing
lamps) and the doors open on the next level (`well`, below). **The Dry Cell** (`dry-cell`,
`content/levels/dry-cell.js`, life in `content/life/dry-cell.js`) is a small poor bar built round a **round counter** (four `barRound` quarters, stools round it, the bartender inside by a `backShelf` of bottles,
a glowing `lampRing` hung over it as the key light). A one-cell vestibule off the door; four round tables (`tableR`) with chairs (`chairB`) pulled in,
three of them with people seated on a chair with forearms on the table (the cast stands exactly on the chair, `pose sit+table`; smoke checks it); a
standing leaner at a fourth table (`leanTable` arm pose); a small low stage (`riser`) in the corner with one musician on a `stoolHigh`; a toilets door;
the long window onto the fleet with a steel patch in one pane; a bucket under a drip, a dead lamp. Ceiling 1.5 (the vestibule 1.25, `ceils`).
The plan is in the level file's top comment. Everyone can be talked to (`addChat` ids `dc-*` in the life file; the bartender "sells" grog in words only).
At the counter's far side waits the
Stranger (a person of the level, the cloaked look from `opening/STYLE.md`). Come within `meet.near` cells or press E: he turns, says
"You're the runner, yeah?", you nod, and he says "Not here. Walk with me." and goes out by the door (the step "Go down to the bar" is done
on entering, "Meet the man at the bar" on meeting; the card "To be continued" now shows on the dock, see "The docks" below). The bar has its own worn walls (`WV.dry`, js/04d-berth.js: dark stained plates, a bolted patch, grime), two lit pendants round the Stranger so he shows from the door,
and the musician's one slow horn (`music tired` in his life scene: louder near him, dull behind walls; the Well's `barhorn` scene lets you hear it faintly through the
door). Hob is a heavy, bald man with a fringe of grey hair, a dark long-sleeved top with a small badge, plain trousers and boots (`belly: 2`, `style: "monk"`; sem's sketch). Its door is `exits: [{ x, y, to, n }]`. Levels may have `lift`, `intro`, `holds`,
`unlocked`, `exits`, `meet`, `arrive`, `fx`, `life`, `tiles`, `doorTex`, `warm` (see `content/README.md`). Switching level keeping your things: `introGo(id)`.

**The lift car** (`content/lift-car.js`, `liftCar({ x, y, face, verb, to })`, test levels `lift-test` and `lift-test-b`): one 2 x 2 goods car, brushed
steel, hand rails, an amber strip, a control panel by the double door, built the same at both ends of a ride (see `content/README.md`, "Lifts").
The ride (`transitRide`, `rideTick`, `arriveTick` in js/18x-transit.js): the two leaves shut together to a hair gap, the car runs with the shaft's lamps
(two `shaft` lights in every car) sliding past the gap, and the next level is loaded **behind the shut doors**: your place and your eye are carried from
one car to the other (turned if the cars face different ways), so there is no black and no blink; then the doors open. The panel's word
is `lift.verb`. **The intro has no combat HUD** (`introHud` in js/09-ui.js: no health, stims, ammo or noise-makers; your cells show for 4 s when they change)
and stays unarmed through level changes (`introGo` sets `P.gun` to 0). Hob's talk is a short opener ("Rent. You're late again. Same payment as last
time."), then the job lines, then the one answer; Esc out of it leaves "Talk to Hob" at the open door. Answers in any talk only appear when the line has
finished typing (`js/13k-talk.js`). **Talking to everyone** (`js/18w-chat.js`): E on any life person in front of you opens the usual talk panel (their scene waits,
they turn to you); `chat ID` on a cast line gives them an `addChat` chat, the rest brush you off with one line.

**The man is late, and side jobs while you wait** (round 4). The first time you walk into the Dry Cell he is not at the counter: a line says he
is late, the quest step reads "Wait for the man", the keeper says so too. You are free in the bar and the Well; he comes 6 s after you finish a side
job (not before 25 s of waiting) or after 150 s (`INTRO_DATA.late`, `introWaiting`, `introArrive` in 18u). In the bar you see him come in and walk to
the counter (life scene `strangerin`, then the real person stands there); in the Well word reaches you. His first line gets a second sentence when he
has heard what you did (`late.comments`). Saved (`waited`, `waitT` in the intro part). Three side jobs, `content/quests/intro-side.js` (quests:
`js/18y-quests.js`; talks that follow the quest: `addChat` with a function):
- **Orrin's thirty**: Orrin, drunk at the counter, sends you to Dace on the plaza (by the parts shop), who owes him thirty. Dace gives you ten for
  him; hand it over (Orrin thanks you), or keep it and say Dace paid nothing; or tell Dace that Orrin will go to the collectors: he pays you five
  to say you never found him and leaves the Well.
- **Two bowls short**: Tamsa at the noodle counter was paid with a dead cell by Pim, a hungry kid by the west pillar. Shake his last two cells
  out of him for her (a free bowl), pay his two yourself, or tell him to run (he's gone).
- **High card**: Kesh deals for two cells at the smoker's table. Play fair and lose (the card under his wrist), palm a card and take four (the
  keeper has heard), or call his card out (he pays two to make you go away). One hand only.
People greet you after by how it ended. **Overheard talk** (`content/life/*-talk.js`, timed by `talkLines` in 18w): the rent ("Hob been
round?") and a convoy at the docks in Berth Row; a ship gone dark, a sold berth and a fusion rumour in the Well; a salvage run gone bad and
Kesh's table in the Dry Cell.

**The Well** (`content/levels/well.js`, `content/life/well.js`), round 3, rebuilt from scratch: a stepped atrium (32 x 32 cells, roof at 7; the level is 47 wide with the docks corridor, its gate and lock),
its plan and sections drawn in the level file's top comment. Three floors step down toward the middle like terraces: the deck and the top
galleries (3.0), the landing, the middle galleries and two market terraces (1.5), the plaza (0). ONE way down: a straight stair 4 cells wide
on the hall's long axis, two flights of five steps (0.25 each, a cell deep) with the landing between; the lift stands at the south end of the
axis, the Dry Cell's double door at the north end, so from the top of the stair you look straight down it at the bar. Structure at one
spacing: square piers up to the roof every 4 cells along the top galleries' edge and the deck's edge, one unit of 3 cells in every bay
between them on both floors. Built only from what the engine draws well: floor heights (`floorh`), full walls and piers, no wall cut short; per-cell ceilings (`ceils`) only over the lift car and the docks corridor. Every edge where the floor drops more than a step gets a rail from the level's own
loop: a thin solid balustrade prop (`wellRail1..4`, js/04d-berth.js: 0.9 m, a pale cap, a lit strip along its foot on the void side), so
you look over it and straight down. Units: the Hiring Hall (amber windows, a real door, the clerk's desk and the queue) and the general store
(lit windows of goods, a counter) on the top galleries' outer walls; under the galleries, as the faces of the terraces over them (level key
`faces`), the loan sharks (green, bars), the debt collector (red) and the clinic (pale); shut berth doors in the other bays (`uShutD`, `uLitD`,
tiles `M`/`U`). No lettering: a unit is marked by its light. Light: a lamp over the door of every bay (`hoodLamp` fittings), lamp posts
(`wellPost`, `wellPostC`) at each end of each flight and on the terraces, a ring lamp over the plaza, four roof lights; a dark ground (`amb` 2.2)
so the pools show, walls lit to the roof (`litz`), less darkening with distance (`fog` 0.035), the amber `warm` wash of the other intro places.
One hull plate (`WTEX.w`, world-aligned: ribs, a stringer and a pipe run; a riser variant), one slab floor (`concF`), stair treads with a pale nosing (`stepF`), risers with the same nosing
(`step: "S"`). **The plaza is a market floor**, the bar one front of eleven: in the faces under the middle galleries the water kiosk (blue,
jugs on shelves, a tank outside), the repair shop (pale, a roll shutter half up, a bench that sparks), the suit patcher (plum blinds) and the
parts trader (teal, a counter, scrap and crates, stock round the corner); under the landing the noodle counter (the kitchen's lit pass, a
counter with a stove, three stools); in the north wall beside the bar the pawn counter (yellow, barred; tiles `p` `q`) and
the runners' job boards; and four stalls in two rows either side of the axis (broth, charge packs and lanterns, cloth, rations: `stallTea`,
`stallLamps`, `stallCloth`, `stall`). Each has its own lamp colour, a bay or a booth, goods and someone working or
buying; the axis from the stair's foot to the bar stays clear. **A station, not a mall (round 4)**: every shop with a keeper is a room, a
bay one cell deep and three long (`WELL_GEO.bays`): the repair shop, the parts trader and the galley are cut into the terrace over them (floor
at the plaza's level, their fronts now the bay's back wall, a `bayRoof` plate over each cell, a rail round the cut above), the Hiring Hall and
the general store into the outer wall under a low ceiling (`ceils`); a counter stands across the mouth, the keeper inside, customers outside,
the south (or west) end open to walk in. The stalls are steel booths (`marketStall`: plate sides, back and roof), no cloth awnings. The piers
are braced frames (tile `I`), a girder (`girder4`) crosses the hall on every pair under the roof, unit doors are hatches with a hazard sill,
hazard strips lie at the stair heads and the lift's sill, and the plaza's drain is gone. **The way to the docks**: a cargo corridor east off the deck (3 cells wide, 11
long, its own ceiling at 2 through `ceils`), marked by colour: a teal band on its walls (tile `d`), a lit teal lane on the floor from the lift
(`dockF`), cold cyan lamps; pipes, two trolleys and cargo boxes in it, the dynamo hands walk out of it. It ends in the docks gate (tile `g`:
heavy leaves, a hazard band, a red bar lit) with a door in its middle, held shut ("Locked."); a warden beside it turns walk-ins back. Behind
it a pressure lock and a far door: the exit to the docks (the gate opens when the man walks you there). About 170 props,
80 lamps (baked). `WELL_GEO` gives `unit[id].at(out, along)`, `shops[id].at(out, along)`, `stalls`, `stools`, `benches`, `plaza`, `barDoor`,
`piers`, `dock` to the 40 people of the life file, each with a talk. Stills from twenty fixed spots:
`node drift-game/tools/wellshots.js [outdir] [--prefix x-] [--deck]`. Per-cell ceilings are cheap now: `drawWalls` draws a ceiling column by
column only over cells whose height differs from the level's `ceil`; the rest is drawn row by row as on a level without `ceils`.
**The docks** (`content/levels/docks.js`, `content/life/docks.js`, `js/04f-docks.js`, `js/13r-dockships.js`), round 4: one floor under the
Well's deck. The level starts in the same pressure lock the Well ends in (you fade through it at the same spot), then a cargo hallway 30
cells long (the Well corridor's banded walls, pipes, cold lamps, the lit teal lane; two bulkhead portals cut it into pressure sections)
that goes down one floor by a stair of six steps under a header, and opens on the dock: a bay 17 x 38 cells under a roof 5 cells up. A quay
along its west side; a gulf 4 cells deep (`nowalk`, railed) between it and the berth heads; three gangway bridges over the gulf (their sides
a lattice girder: `faces`, tile `j`; the gulf's own sides ribbed plate with marker lamps, tile `y`, washed by lamps at the bottom), each to an airlock collar (tile `a`: a hatch under a lit amber bar) in a wall of glass (tile `f`). Out
of the glass (the level's `view`): three ships moored broadside ten cells out (`freighter`, `liner`, `tanker`: hull kinds added through
`VIEW_HULLS`), two bigger hulls at the outer moorings, a shuttle, the far fleet's lights and stars; no planet. The hallway's axis runs onto
the middle bridge, so the arrival is framed on berth 2's collar and the liner behind it. Seventeen people in eight life scenes, each with a
talk: porters carrying packs over the middle bridge into the airlock, a purser checking a line of crew aboard, the dock boss and a loader
over a manifest, a parting, two watchers on the rail, a warden pair, one waiting on a bench, a fitter and a dock hand in the hallway.
A window view now follows your floor's height on a level with `floorh` (13q `viewFrame`).
**The docks' rot** (round 5; the look is `/mnt/project-files/drift/intro/DISARRAY.md`): the layout is unchanged, the place is let go. In the
hallway two of seven lamps are dead and two fail (a yellowish flicker), so it is pools of light with dark between; the fitter works at an
open panel (`dockPanel`) under his own work lamp, cables hang from the tray, and the lit line in the wall and the floor lane is dead from his
panel to the foot of the stair. Three leaks under the pipes: a dark streak down the wall (`dS`), a drip, a bucket or a pool, steam from a
joint in the lower hall. A welded patch (`dP`) in each section; scrap, a drum on its side in its oil and litter against the south wall.
On the quay two lamp posts and three wall lamps are out and one post fails, so it is brightest by the middle bridge and dark at its ends;
streaks run down the west wall, the floor has oil where cargo stood and steel plates let in, scrap and drums lie in the corners. The
palette has no brown: stains are dark, patches are paler plate, never red (a darkened red dithers into speckle). From the wear kit (js/04g-grime.js and friends): a dead lens at the stair's head
and a tube hanging by one chain at its foot, a buzzing lamp over the fitter and flickering ones lower down and on the quay, `pipeRag` at
each leak, `crateDump`, `trashPile`, `tarp`, `cableHang`, and painted soot, cracks, dirt and rust (`grime`). Smoke: "docks rot".
**The walk with the man** (js/18u-intro.js, the `introDocks...` block; words and numbers in `INTRO_DATA.docks`): after the nod the man
becomes your guide (`INTRO.docks` 1, a person in state `lead`): he walks to the bar's door and out, waits outside, leads you across the
plaza, up the stair, along the deck and the docks corridor (the gate opens for him; the warden's scene changes to one that lets you by),
into the lock, then down the hallway to the quay's rail by the middle bridge. He walks while you keep within `far` cells (or are ahead),
else stops, turns and calls; he says a line as he passes each place in the level's `guide.says`. Beside him on the dock: "So, runner.
Which one is yours?", then the card "To be continued" (`INTRO.docks` 2) and you are free; he stays at the rail. A level's `guide` is
`{ from, to, says: [[x, y, r, line]], gate: [x, y], life: { stop, start } }`; a level on the route without one (the bar) sends him out by
its door. `arrives: { "level id": [x, y, facing] }` is where you stand coming in from that level (the Well's lock, back up from the docks).
The quest has a fifth step, "Follow the man to the docks"; the walk is in the save (`introdocks`).
Level exits: `introExit` / `exitTick` in js/18u-intro.js (see `exits` in `content/README.md`); `lift.look: [turn, pitch]` eases your eye to the view as the doors open.

**The Well in disarray** (round 5, `content/levels/well.js`, after `DISARRAY.md`): wear in clusters whose parts explain each other, the upper galleries worst, the plaza kept working. The dead light: two gallery lamps dropped (their hood fittings stay), one `dying`, one `buzz`, one ring lamp `flicker`, and its cause on the west top gallery's wall, a `panelOpen` with a `cableHang`, soot and a rust stain. The leak: a girder joint `drip` onto the middle gallery over a `bucketLeak` and a floor puddle. The burnt stretch of the east top gallery (dead lamps, scorch, a patch plate, a taped crack, a `crateDump` left against its wall). Dumps: the deck's south-west corner (`crateDump`, `tarp`, `trashPile`, a barrel, its own poor lamp), a `trashPile` by the lift's bin. Long roof streaks (`stain`, `rust`) on the tall walls and soft stains and oil on the market floor off the walking lines (`grime`, js/04g-grime.js). No prop stands where a life scene's people walk (smoke checks it); frame 1.12x the deck.

**Floor heights** (levels with `floorh`; `FHV`, `PF`, `fhAt`, `FHO`, `floorSpan` and `drawWalls` in `js/13-world.js`): everything is measured up from
the floor under your eye (`PF`, smooth: `fhAt` blends the four nearest cell centres, a drop cell counting as the one you stand in), so eye height, the
gun and the rest of the game work as on a flat floor. `drawWalls` steps each column's cells near to far; each cell's floor is drawn between the rows its
near and far edges project to at its own height (`floorSpan`, lit like `drawFloors` but without parallax), a higher cell shows its edge (a wall from the old
floor up to it), doors stand on their cell's floor, full walls run down to `CUR.fhz`. `drawFloors` then only does ceilings.
A low step (under 0.3) takes the level's `step` look, hung from its top (it shows a storey's top rows: the nosing).
**Every pixel is drawn every frame** (engine round): the rule of `drawWalls` is that a column that stops must have drawn every floor
and ceiling it crossed on the way. A framed door's cell is the one place a column stops in the middle of a cell (at the slab, a
reveal or the leaf), so `frameDoor` draws that cell's own strip of floor and ceiling up to there (`alcove`): before, on a level with
floor heights that strip was never painted (it kept whatever the last frame had there: a patch that slid as you turned), and on a
level with `ceils` its ceiling was filled by the row pass with the level's far roof. A ray may cross `MW + MH` cells (not 64), so
no column ends in mid-air on a big open map. Smoke sweeps for both ("no holes": the picture is filled with a value no colour has,
drawn, and nothing may survive; the level's ceiling may only show under cells that have it), `tools/glitchsweep.js` sweeps wider.

**Far copies** (`shrink`, `blockMip`, `ripMaps` in js/04-surfaces.js; `LOD_PX`, `FLOOR_TPX`, `FLJ` in js/13-world.js): every texture has four sizes,
`mc`/`ms` = 64, 32 (every other texel, as before), 16 and 8. A 16 or 8 texel is its block's mean relief and its block's colour when
that fills more than 3/4 of the block, else the texture's main colour: thin lines, seam crossings and lone lit specks fade into the
surface with distance instead of shimmering into dashes and dots. Walls pick the size by the pixels a storey takes (less at a slant):
64 over 58, 32 from 32, 16 from 16, else 8.
Floors and ceilings (`drawFloors`, `planeSpan`) use `rip`: copies sized along x and along y apart (64/32/16/8 each way, 16 in all, made
for a level's floor and ceiling tiles when it loads). Each pixel takes, each way, the largest copy whose texels it spans less than one
of (`FLOOR_TPX`): the step to the next row counts along the view, the step to the next column across it. So a floor seen at a slant is
squeezed only along the view: a lane, a seam or a stripe running away from you stays a line to the far end, and lines across the view
calm down as before. Where lit texels cover part of a block of a smaller copy, the pixel dithers that share of the lit colour in, so a
lit lane runs on thinner and fainter instead of ending. A fixed per-pixel jitter (`FLJ`, up to half a size) makes each change of size a
soft dithered band, not a ring that walks with you. (Before: floors took one size for both ways, by depth, and the 8 copy from about 4
cells: the Well's teal lane ended 3 cells ahead of you and the end walked along as you did.) Nearer than 2.6 cells the 64 copy, with parallax.
People, props, lamps, shadows and particles are lifted by `FHO(x, y)` (`drawVox`, `proj3`, `drawSprite`, `floorShadow`). Limits: the mirror floor
(`GLOSS`) is off in these levels, the floor has no parallax, light maps are still 2D (a lamp lights the shaft floor as if it were level with it), jumps and AI
sight lines ignore heights, a floor above your eye is not drawn. A level without `floorh` takes none of these paths and renders as before.
