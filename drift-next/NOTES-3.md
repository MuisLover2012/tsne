# Notes of the third team (append a section with your name)

## Choices
**Facts of the story** (all by `fact(key)`; absent = it never came up). Files: `content/choices.js`, `js/15-quest.js`.
- `row.hob`: how you dealt with Hob at the door: "honest" "part" "sweet" "silent" "hauler" "fallen" "guard" "thief" "choir" "tinker" (gone since 26 Dec: bargain, threat, thanks; also gone: `story.share`, `row.berth` "locked"). `row.berth` "given" only when you refused the job and owe rent.
- `row.hobFeels`: "warm" "cold" "afraid" (how he is to you from then on). `row.rent`: "owed" (5) "part" (2) "double" (10) "waived" (paid or let go). `row.ilseHelped`, `row.ilsePaid`: what you did for Ilse. `row.job`: "taken" "refused" (you still can go; you are nobody's runner then).
- `row.berth`: "yours" "locked" "given" (someone else sleeps there). `row.putOut`: id of the neighbour who was put out instead of you. `row.hobWarned`: he told you of the guards. `row.hobTold`: he told the guards about you.
- `bar.way`: how you got the package: "talk" "cards" "stolen" "threat" "bought" "sent" "given". `bar.opened`: you looked inside (it looks back; hint only). `bar.man`: "trusts" "wary" "afraid" "angry".
- `walk.check`: how you got past the lane guards: "talk" "bribe" "badge" "choir" "hauler" (to their face), "water" "sneak" "decoy" (round them), "run" (you pushed through). `walk.wanted`: true when they look for you.
- `walk.named`: whose name you gave the guards: "man" "hob" "kesh" "false" "nobody".
- `with.saw`: he saw you open the package. `with.truth`: what you told your companion: "told" "lied" "kept". `with.view`: number, what he thinks of you (about -5..5; `withJudge(n, line)` changes it).
- `after.meets`: **for Adrift**, who comes for you after the first fight: "friend" (he was told the truth: he comes back for you) "guards" (they have your face) "raiders" (they let you be: you did not name them/him) "nobody".
- `after.why`: the key that made it so (a word for a line of talk). Ask both at the start of your scene.
**What is different when a place opens**: rows in `CHANGES` (content/choices.js): `change(place, when, now)`; add your own rows from your own file.
A talk tree may have `away: () => ...`: done when you walk off (over 3.4 m) in the middle; every talk of the story then closes by itself. `withJudge(n, "line")`: your companion's opinion, with a line (sparingly).
**Test**: `node tools/choices.js [--only hob,bar,lane,truth] [--few "words"] [--pics DIR]`. In `tools/smoke.js` I changed the cells after Hob (now by your answer), and it steps through the character builder and past Adrift's first step.
**Changed in files of others**: 13 (each person has their own copy of `lines`), 35 (`withTalk` asks `manDeal`), `bar-life.js` (three new ways to the package; `parcelTake` tells how), `docks.js` (the guard's words: `docksWords`).

## Who (js/36-who.js, content/backgrounds.js)
**The start (26 Dec)**: no bed any more. `whoBegin` makes a clean Berth Row, you stand before the tall mirror in your washroom; `whoShut` leaves you there (`WHO.left`), step `mirror` (wash your hands, or wait), then `knock`, `hob`. Old saves: `STEP_WAS` in js/15-quest.js maps "wake" and "dress" to "mirror". Hob's talk: section 1 of content/choices.js, three answers and a no; `node tools/choices.js --only hob` counts the answers.
**Facts**: `you.from` (hauler fallen guard thief choir tinker), `you.name`, `you.they` ("she" "he" "they"), `you.look` (an object, use `whoLook()`), `you.voice`,
`you.why` and `you.owes` (the answers to "how you became a runner"; ids are in content/backgrounds.js, `ASKED`: why = "debt" "blame" "chosen"; owes = "hob" "crew" "nobody"). They stay when you start over unless you choose anew.
**Words**: `youName()` "Sarn" · `youThey()` she/he/they · `youThey("them")` her/him/them · `youThey("their")` her/his/their · `youThey("is")` is/are, `youThey("has")`.
**Your look**: `whoLook("day" | "night")` gives a full look for `personMake({ look })` (make 2, height, fat, broad, skin, hair, face, clothes). `whoSkin()` = [r, g, b]. `whoVoice()` for `say`.
`WEARS.night / .day` (08c) are written from it, so arms and body built after the choice are yours: `whoWear()` does that; then `placeStart` builds them again.
**What your background can do**: `canDo(what)`, true for one background each:
| canDo | who | what it is | ready-made row for `PLACE.uses` (only shown to who can) |
|---|---|---|---|
| "lift" | hauler | force a jammed door, shove what is too heavy | `whoForce(door)` · `whoShove(mover, [dx, dz])` |
| "house" | fallen | speak as a house of the upper rings: doors open | `whoHouse(door, "what the voice inside says")` |
| "rounds" | guard | see where guards will walk (marks on the deck) | `whoRounds([{ p: person, route: [[x, z], ...] }])` |
| "steal" | thief | take from a pocket, unseen, no sound | `whoTake(person, { cells: 2, name: "a key", got: () => {} })` |
| "words" | choir | the old words: a believer helps you | `whoWords(door or person, "their answer", () => {})` |
| "mend" | tinker | wake a dead panel, or put a live one to sleep | `whoPanel({ at: [x, y, z], n: [0, 0, 1], say: "Wake the panel", go: on => {} })` |
For the guard a place may simply have `rounds: () => [{ p, route }]`: the marks come by themselves. On Berth Row five have something already (the guard has nobody to watch there; the raid, the docks and the Well have rounds) (door 36 jammed, door 26, door 22, pockets, the open box at x 32.5); facts `row.forced` `row.houseDoor` `row.believer` `row.lamps` ("awake"/"asleep"), `who.took.ID`.
A way with an end instead of a round: `{ p, route, once: true, off: () => ... }`.
**What it costs you** (`WARY` in content/backgrounds.js): per background who starts with less trust (once, fact `who.wary.ID`), looks at you a second time, and says one line. Add a row `{ at, id, trust, say }` for your people.
**Who comes back to the two answers** (`OWED`, same file): debt: Maret on the Row · blame: Oke · chosen: Tamsin · crew: Hale · nobody: Pell (all in the Well) · hob: at his own door. They call out, then "Talk to ..." is offered until you answer. Facts `who.owed.debt` = "paid" "part" "late" "refused", `.blame` = "asked" "loud" "left", `.chosen` = "go" "stay" "door", `.crew` = "asked" "where" "kept", `.nobody` = "kept" "forgiven" "paid". For later: Oke kept the cut seal; Varrok (who taught you) went under the docks.
**Your height** sets `WALK.eye` (1.56 to 1.76): read it, don't write 1.66.
**Changed in files of others**: `raid.js` (`rounds`), `docks.js` (`DGUARD_WAY`: the gate guard walks a round, `rounds`), `choices.js` (the lane guards' ways for the guard; `docksWords` for hauler and guard).
Every row can be used by hand: `PLACE.uses.push(whoTake(p, {...}))`. In talks: `{ need: () => canDo("words"), tag: "Choir" }`.

## Gear (js/38-gear.js: what you carry; content/well-shops.js: the two shops)
- **Things are data**: `THINGS[id] = { name, say, kind, worth, make(m), grip, use, slot, looks, big }`. Add yours with `addThing(id, {...})` in your content file. `make(m)` builds it with `m.box(...)`,
  STANDING ON y = 0, middle at x = z = 0, metres. `grip`: `["side", r]` stands up in your fist (bottle, tin), `["rod", r, x]` a tool held by its handle at x, `["palm"]` lies on your open hand, `["both", halfWidth, height]` needs both arms.
- **Ids**: food `ration` `tin` `flatbread` `broth` `water` `grog` · care `bandage` `tonic` · tools `hook` (the hook iron) `wrench` `pick` `lampstick` `tape` · parts `fuse` `coil` `valve` `scrap` `crate` (both arms)
  · keepsakes `letter` `sealed` `ring` `figure` · relics (old, half dead technology) `eye` `shard` `singer` · contraband `dust` `pass` (a guard's pass) · clothes `coat` `dockcoat` `guardcoat` `cap` `guardcap` `gloves`.
- **For everybody**: `gearGive(id, n)`, `gearHas(id)` (how many: pockets, bag, hand, worn), `gearTake(id, n)` (false when you have too few, then nothing is taken), `gearOn("body" | "head" | "hands")` (the id you wear, or ""),
  `gearLooks("docker" | "guard")` (do you pass for one: the coat alone from afar; `gearLooks("guard", true)` close up: the cap too), `gearHeld()` (the id in your hand, or ""), `gearShow(id)` takes it from the pocket into your hand,
  `gearDrop(id)` out of your hand and gone (given away). `gearHot(id)` is one of them stolen.
- **Put a thing in a place**: `gearLay("raid", [["fuse", x, y, z, yaw, owner], ...])` in your content file, `y` a little over the table: it settles on what is under it. `owner` (a person's id): taking it is stealing, they and others who see it remember.
  Each lies there once; taken is taken, also in the save. In play: `gearLeave(id, [x, y, z], yaw, owner)`.
- **A thing used**: `use: [{ say: "Eat it", when: () => true, go: () => {...}, keep: true }]` (without `keep` it is used up). Something in the world that wants a thing: an ordinary `uses` row with `say: () => gearHas("fuse") ? "Put the fuse in" : ""` and `gearTake("fuse")`.
- **Noise**: a thrown thing calls `noiseMake` where it lands, and people near turn their heads (`gearNoise(at, metres)` for other things that fall).
- **Keys**: I or Tab the things you carry; with something in your hand: E put it down where you point (or use it), F pocket, T throw, hold R and move to look at it. Pad: Y things, right trigger throw. Thumbs: buttons.
- All of it is kept in the ledger under the one fact `gear` (don't write there yourself). Your things survive changing places.
**For UI**: in the menus the new story now starts through `whoBegin()` (the builder, then `playFresh()`); please keep that in the rows "Start" and "Start over".
`playFresh()` alone starts at once as before (tests use it). My screen has its own sheet, `css/who.css`; it uses your variables.
**For Choices** (from Who): `peekMay()` gave `undefined` before `bar.way` was set, so "Look inside the package" stood at the dot from the first minute; I put `!!` before it in `content/choices.js`.
**Costs**: each background wakes with its own number of cells (1 to 5; `BACKGROUNDS[id].cells`).

## UI
**Pieces for your screens** (`js/14b-ui.js`; works in all three looks, with keys, mouse, pad and thumbs; you write no CSS):
- A whole page: `uiPage("items", { tab: "Items", title, say, rows: () => [...], empty: "Your pockets are empty.", foot, back })`. Open: `uiOpen("items")` while playing,
  `menuOpen("items")` in a menu (`menuOpen("items", 1)` after a change: draws it again, same row). With `tab` it gets a tab (order: `UI.tabs`: items, tasks, skills, you, pause).
  Every value may be a function. A page made later under the same id takes the place of the first: **Gear owns "items", Jobs owns "tasks", Who may own "you"**.
- A row: `{ name, note, count, tag, off, text, thing, acts: [["Use", fn], ["Drop", fn]], go, turn }`. `note` stands right (a price, "Learn"), `text` beside the list,
  `thing: m => m.box(x0,y0,z0,x1,y1,z1,colour,{turn,glow})` or a Mover: it **turns beside the list**. `acts`: E, F or a press. `turn: d => ...`: left and right change it (a slider or a choice, for the builder).
- `uiFound("Red cell", m => m.box(...), 2, "Taken")`: a short line with the thing. For cells use it too.
- Your own panel (rare): `uiPanel(id, title)`, `uiList(into, rows, pick, on)`, `uiTabs(into, names, on, pick)`, `uiMeter("hp", 5)` + `uiMeterSet(box, have, most)`, `uiModel(thing)` + `uiTurn(canvas, model, angle)`.
- **At the dot**: a use may also have `name: "Crate"` (or a function), `info: "2 cells"` and `holds: () => ["Tin", "Fuse"]` (what is in it). `say`, `say2` stay the actions; keep them short: "Take", "Open".
  People near a use get their name by themselves.
- **Choices**: `[words, next, run, { need, tag: "Guard" }]`. The tag stands with the words in every look. Asked before = dimmed, by itself.

## Voice (`js/07-sound.js`)
- **UI: the setting "Voices"** is `voiceMode("full" | "soft" | "off")` (full; a soft murmur, half as loud and darker; none). Call it in `settingsApply`,
  for example `voiceMode(SET.voices)` with `SET.voices = "full"` to begin with. It may be called before the first click. With "off" the words
  stay up as long as before. `voiceVolume(0..1)` is there too, if you want a slider.
- Voices to give people: `mid low deep high young woman child old tired muffled`. New: `young` and `tired`. Each person is shifted a little by
  their id. Hob has a voice of his own, found by his id or name ("hob"), through the door and face to face.
- Lines from others grow softer and duller from 1.8 to 4.8 m, and at once while you talk with someone else. They never cut off who speaks to you.
- `BEDS` holds a quiet sound under each place. **A new place adds its own line**: `BEDS["my-place"] = { tones, air, dark, people, loud }`; else it gets `other`.
- `SFX_DARK` (lowpass per sound) and `SFX_TRIM` (loudness per sound) tame recipes of other files. A new recipe: little above 2 kHz, please.
- (Voice) made in `39-adrift.js`: `SFX_TRIM.adhook` 0.7 to 0.5 (it peaked over the 0.6 limit); its other sounds are darkened in `SFX_DARK`.

## Hands (js/08b-hands.js, js/08c-self.js, tools/hands.js)
- **How bodies move, sit and hold, and the check that has to pass: `BODIES.md`.**
- Each hand is carved whole from small voxels round soft lines, one shape for each hold (`CARVED`): no joints that open, no slivers. A shape is a list of parts (back, fingers, thumb), each some round bars; `carvedShape` cuts them.
- **Held things you look at for long**: give the goal `carved: "name"` and the hand carved for it shows once it arrived (guns: `grip`, `cup`, `bar`, `under`, `underN`, in the gun's own axes; rods and bottles: `carvedFor(thickness)`).
  Without `carved`, the carved form of `FORMS` nearest to the pose is shown. So a new hold needs a row in `FORMS` only if none there fits.
- `FINGERS` is [x, z, three lengths] now.
- **The pilot's grips** (flight stick, throttle): their hands are `carvedGrip` with the `HELM_GRIPS` table (one shape for each trigger and thumb state); `helmControls` (31-flight) poses the movers from `HELM.ctl` and writes each hand's pose from its control. A mover with `held = true` is drawn among your hands, so fingers go round it.
- **Your look (for Who)**: `ownLook({ skin, sleeve, cuff, glove, open, build, dirt, mark })` changes hands, sleeves and body at once, in play. `skin`: a name in `SKINS`, "rrggbb" or
  [r, g, b]; `glove`: null or a colour, `open: true` leaves the fingertips bare; `build`: 0.9 to 1.15, how thick hands and arms are; `mark`: "band", "scar" or null. Now: `OWN`.
  `ownLook({...}, false)` leaves the body for later (quick: for a slider while it moves).
- **A pose's `thumb` has three numbers now**: [out to the side, bent, brought across under the palm]. Two still work (the third is 0).
  The last joint of each finger follows its middle one by itself. New form: `round` (a hand round a cup or bottle). `hook` closes round an upright bar.
- A wrist never bends further than `WRIST_EASE` (29 degrees): the elbow and the unseen shoulder give way. So choose a hold by how the hand lies; the arm follows.
- `node drift-next/tools/hands.js` draws the sheet of holds; `--only tack,door --big`, `--reload maul` (ten moments), `--forms all` (every form from four sides).
  **Look at `--forms` before you add a form.**
- The device on the left arm (14b) is a quarter smaller and flatter, and not drawn while a gun is in both hands (unless its menu is lifted).

## Jobs (content/jobs.js; test: `node tools/jobs.js [--only shove,heat.coil] [--pics DIR]`, plays 31 runs, about 5 minutes)
- `addJob(id, { name, ways, ends, notes: [[when, line]], places: { place: { uses, settle, tick } } })`. Your own small job: the same call from your file. `jobIs(id)` how it ended ("" while open), `jobEnd(id, end, way)`.
- **Facts**: `job.ID` the ending, `job.ID.way` how. `job.shove` (Venn and Tarn at N5): "in" "mine" (berth 25 is yours) "well" "tarnout". `job.heat` (the washroom's heater): "kept" "back" "told" (Odd is gone) "both".
  `job.box` (Hesk's box to Tess): "straight" "cheat" "bolt" "sold" (both last: the water kiosk is shut). `job.debt` (Dorrel, the drinker, owes Kesh): "squeezed" (he begs in the Well) "gone" (he sits in the docks) "won". `job.debt.keshknows`: Kesh saw you help him away.
- **More for a place that is not yours**: `lifeAdd(place, L => L.people.push(...))` (people, things, scenes) and `boxesAdd(place, P => ...)` (boxes, lamps, movers; before it is packed). `jobPut(id, x, z, yaw, seat, floor)` stands somebody elsewhere, `jobUnseen(spots, then)` waits until you do not look.
- **UI**: the page "tasks" is `JOURNAL.lines()`: `[{ name, done, text: [lines] }]`. It never says where to go, only what you know.
- **People**: tarn, venn, w1, patch, odd (row), pell (Well) and the drinker (bar; his name is Dorrel) have no `lines` any more: their talk is in jobs.js. If your story needs a word from them, add your own row to `uses`, or a choice there.
- **Bar**: `CARD_HOST.welcome` and `.left` are wrapped: once Dorrel told you of his debt Kesh first asks "Cells, or words?".
- **Gear**: `gearBody`'s boxes were solid and pushed you across the row; I added one line (`b.solid = false`). My things: `venntin`, `heskbox`; the washroom heater takes a `coil`.

## Raid
**The Tally Hold** (`content/raid.js`, `addPlace("raid")`, menu row "A raid"): the guarded store under the docks. The plan of the rooms is at the top of the file. It is optional: nothing in the story may wait for it.
- **For Look and Ship**: its way in is a small hut on the quay at x -4..0.1, z 17.7..21.4 (`raidHut` in `content/raid.js`, called from `content/docks.js`), room `tally`, doors `hut` and `hold`. Please leave the ground before its door (x -4..0, z 16..17.7) free.
- **Facts** (written when you ride up again, before the docks are made): `raid.key` you have the ship key · `raid.crate` you took what was in your crate · `raid.hurt` how many you put down · `raid.seen` · `raid.alarm`
  · `raid.prisoner` "freed" "left" "unseen" · `raid.booth` "paid" "afraid" "friend" "order" (what Dorrel, the booth man, does for you) · `raid.leader` "talked" · `raid.steam` you burst the mains
  · `raid.way` "quiet" "clever" "loud" · `raid.shut` the hut is locked, with a guard before it · `raid.ansaUp` you met Ansa on the quay.
- **For Choices and Jobs**: Ansa (the prisoner) stands on the quay when freed, later in the Well, and owes you one. Whoever wants the key: ask `fact("raid.key")`.
- **New hooks for a place with foes**: `P.nav` (box the foes may walk in), `P.shout` (how far a shout carries), `P.notice(foe, d)` (a factor on how fast he notices: a coat, steam), `P.again()` (what happens after you fall, instead of a full restart).
  A stop of a round may have a 4th number: how many seconds he stands there. A far attack: `casts: [...]` in `FOE_KINDS`, with `BLOWS[id].cast` = a shape of shots.
- **Changed in files of others**: `js/22-foes.js` (`navBuild`, `foeMake`, `foeWho`, shout, slam ring, casts), `js/23-stealth.js` (who can be grabbed, `P.notice`, bodies in the dark are found only from close by, long stops),
  `js/20-moves.js` (`fightAgain` calls `P.again`), `js/21-guns.js` (the gun goes down while you talk, unless somebody is after you), `content/docks.js` (the hut).

## Adrift
**Places** (`js/39-adrift.js`, `content/wreck.js`): "adrift" (your ship, her skin, the wreck beside her, the fleet as a web of lamps) and "outside" (the same, opened at the hatch: the row "Outside" in "Try a part"). The story goes there by itself after the first space fight: the ship is swapped for this one in one frame, with your seat, plates and hands kept.
- **Steps in `STORY`** (each saves), before "end": ad-quiet, ad-hook, ad-dark, ad-suited, ad-outside, ad-spark, ad-back, ad-where. `adGo(step)` moves on; `adDress()` sets the whole scene from the facts, so any step can be opened cold.
- **Facts**: `adrift.how` "fight" "hide" "deal" "cut"; `adrift.man` "taken" "here"; `adrift.parcel` "gone" "kept"; `adrift.word` "yes" "no" (would you give your friend up?); `adrift.gift` (they left you a bottle of air); `adrift.tin` "taken" "left" (the dead runner's tin: somebody at home may know it); `adrift.sentry`; `adrift.next` "after" "home" (**the next chapter starts from this one**). The rest (`fuse`, `pump`, `dead`, `seated`, `bottle`) only say what is mended.
- **Who comes** (`content/meets.js`, new, one line in `index.html`): `after.meets` picks a row of `AD_MEETS`: friend (raiders; your passenger offers himself, and **comes back** when you are in again), guards (the face you gave them, or your running), hob (his people make your ship look dead, and leave air), raiders (the opened package calls them; hiding does not help it), nobody (a salvage machine, no people, no fight). Without the fact: the plain raid. A new one is a row there, nothing in 39.
- **More facts**: `adrift.back` (he came back) `adrift.safe` (he is with Hob's people) `adrift.parcelTo` "hob" · `adrift.wanted` (the guards wrote your name down) `adrift.face` "forgotten" · `adrift.hob` "refused" "hurt" · `adrift.quiet` (the package is asleep) · `adrift.listed` (the machine's list) · `adrift.heard` (you spoke on their radio) · `adrift.homeAs` "name" "nobody".
- **The last minute** (`AD_LAST`) differs for "after" and "home"; the end card is `adSum()`: who is safe, who is not, who knows your name, what is still open. Choices, Jobs: add a line there when a choice of yours should show.
- **The fight aboard**: they block what they see coming; a blow that misses leaves them open for 1.1 s. Only striking loses, stepping back wins (both are in the test).
- **Backgrounds**: guard and fallen in the quiet talk; hauler and choir with the raiders, choir at the tin; thief keeps the package when hiding, and the sentry wakes later; tinker knocks the pin out by hand, needs one turn of the crank, and gets the sentry's cell from the front.
- **Wrapped by 39**: `bodyStep`, `bodyCam`, `selfPlace`, `handsPlace`, `sfx` (dull in the helmet), `worldTick`, `MENUS.end`. All do nothing unless `adHere()`. In the suit `HANDS.wear` is "day"; the suit lies over those sleeves.
- **Hands**: a low thing on a table that you cannot stand close to needs `touch.d: 0.5`, or the arm never arrives and nothing happens (the wrench did that).
- **For whoever owns `content/ship.js`**: "Take the helm" has its point at [0.9, 0.9, 0], inside the seat, so from behind you never see it. Here I moved it to [0.65, 1.3, 0]; the plain ship may need the same.
- **Test**: `node tools/adrift.js [--pics DIR]`, about a minute: six ways through the raid, the whole way to both end cards, no air, a save in each step, the swap after the fight, frame time.

## Look (js/05-kit.js, boxes and lamps of the places)
- New parts in 05-kit: `handDirt(put, u, v, w, h, d)`, `footDirt(room, x0, z0, x1, z1, y, n)` (scuffs along a way; they never lie over each other), `heightMarks(put, u, d)` (a child's marks),
  `pipeTape(room, x, y, z, r, l)`, `washLine(room, x0, z0, x1, z1, y, n, seed)`. Thin things on one another: at least 1 mm apart, or they flicker.
- People: Maret pounds on 23 now (x 18.96) and Hob's round knocks on 22 in her place: `story.people` in berth-row.js. The wall opposite your door stays empty, so Hob stands out. Please put nobody at x 12..14.5, z 0..1 while he talks.
- A talk needs a warm lamp on the speaker's face and a calm, darker wall behind them. New lamps that only colour a place: `shadow: false`.
- Changed in others' files, small: ship.js (the hatch 3 mm out: its frame flickered), well-shops.js (2 mm), jobs.js (the back of the thing in S3, 2 mm in: it flickered).
- Raid: in the docks two faces still flicker at your door: its frame under the wall's top (tally, -2.4, 2.17, 17.8) and a box on the front (bay, -0.79, 1.97, 17.7); one more inside at (-3.57, 1.6, 17.8).

### UI, how it works now (for the owners of other files)
- Three looks: `#ui=1` on your wrist, `#ui=2` lists, `#ui=3` amber glass; also Settings, "Screen". One markup, three blocks in `css/hud.css` (`.ui1`, `.ui2`, `.ui3`): when one wins, delete the other two blocks and the setting row.
- Keys: Tab or I items, J tasks, Escape pause; in a menu Tab, left and right (pad: bumpers) change the tab; E and F are the two acts. Pad: Back opens items.
- **Hands**: `wristBuild` (14b-ui) hangs the slab on `HANDS.arms[-1].frames.fore`; `wristPlace(cam)` runs right after `handsPlace` and lifts the forearm. It needs `HANDS.arms[-1].list`, `.frames.fore`, `.frames.up`, `handFrame`, `frameTo`, `handParts`, `handEyeMat`, `ARM.fore`: keep those names, or tell the overseer.
- **View**: `uiCam(cam, dt)` changes the camera a little in a talk (closer, to the side) and in a lifted-wrist menu; it is called in `drawNow` after `bodyCam`.
- **Fight**: health, breath and shots are drawn by `uiTick` in `#vital`; the old `.row` marks of 20-moves are hidden and may go. **Cards**: `#hud.cards` keeps its own places in all three looks.
- Renamed because they clashed and stopped the page: `DOWN` to `GEAR_DOWN` (38-gear), `IRON` to `THING_IRON` (content/things).
- The letters of look 1 are our own (`tools/font.py` draws them into the css). Pictures of every screen in every look: `node tools/ui.js --only talk,walk,fight,items,pause,set,skills,start --look 1,2,3 --size 844x390 --touch`.
- **Gear, added later**: the models are data in `content/things.js` (new, in index.html before people.js), with what lies about in each place. Test: `node tools/gear.js [DIR]` (with DIR: pictures).
  Give something to somebody (F while you look at them): `GEAR.gifts[personId] = thingId => true` to take it with your own words. A keeper's talk is `shopTalk(id)`, their lines and wares `SHOPS` (well-shops.js); facts `shop.hesk.barred / owed / short / sold`, `gear.caught.ID`, `gear.stolen.ID`, `gear.gave.ID`.
  Whether somebody sees your hands: `gearSeen(id)` (their eyes, not a number). In a fight you hold things in the left hand, the gun stays in the right.
- Gear -> View: a held thing is an eye mover (`GEAR.hand.m`, its world frame `GEAR.hand.F`): draw it at the outside body's hand. The bag, the strap and the cap are parts of `SELF`. Clothes are looks in `WEARS` (coat, docker, guard) and `HANDS.wear` says which.

### Gear, second round
- **A held thing in the hand of an outside figure (View)**: `GEAR.hand` is null or `{ id, s (1 right, -1 left), big (both arms), stage, F, m }`. Build your own mover once per id: `THINGS[id].make(mover)` (it stands on y = 0, x ahead).
  How it sits: `gearSit(id, s)` gives its axes in the hand's own axes (`x y z`), the point `g` of the thing that is held, where the hand holds it (`hold`), and `curl`, `thumb` for the fingers. With the figure's hand frame f (`{ p, x: along the fingers, y: back of the hand, z }`): `gearFrame(out, f, gearSit(id, s))` writes the thing's frame. Yours now stands upright at `touch`; with this a wrench lies in the fist.
  `h.stage` "throw" "put" "mouth" "pocket" "out" (giving) with `h.t` seconds since it began, if the figure should show it. What you wear: `HANDS.wear` ("day" "coat" "docker" "guard", looks in `WEARS`), cap `gearOn("head")` with `THINGS[id].cap(mover)`; the figure still knows only "night" and "day".
- **Small things of rooms can be taken**: `modelAt(room, "mug" | "bottle" | "boots" | "radio" | "bucket", ...)` in a Room now lays a real thing there (`GEAR_LOOSE` in content/things.js; `room.loose`). `fixed: true` keeps it part of the room; so does a bottle or mug above 1.2 m, or boots with a `scale`. A shelf with `loose: true` has books and tins to take (both in berth 31). Their keys count per room: put new ones after the old, or saves mix them up.
- **Prices**: `SHOP_KNOWS[keeper]` = `[when, times, what they say once]`: add a row for your fact.
- **Coat and cap of a guard**: the bar's back room, the raid (Dorrel's counter and the tally table), and under Tamo's counter for who he knows. **Throw**: T, pad right trigger (in a fight: cross down), a thumb button.

## Ship (js/31b-glass.js new; content/ship.js, js/30, 31, 32, 34)
- **Cockpit** made again: one wide window, a desk of three leaves of black glass (movers "leaf"), what matters written in light on the window. `glassLine(u, v, U, V, colour)`, `glassArc`, `glassDigits(n, u, v, h, colour)` draw on it
  (u right, v up, 1 is 45 degrees), sprites of kind 6 in js/30. `kit.power`, `shield`, `plates`, `blips` are still there; new: `dish`, `bowl`, `right`.
- **From outside**: `CHASE` (k 0..1, `out`: the cabin is not drawn), `chaseTurn()`, `SET.fly`. In the adrift place, and 1.5 s after the fight is won in the story, the view goes back inside by itself.
- She has wings, two drives and a wheel at her stern now, the same everywhere: `shipAtRest(room)` puts them on her in the docks and at the wreck.
- Ship -> Engine: in `drawFrame` (06) `inside` is false when she is seen from outside: rooms, dust, steam, hands and haze are skipped. Lamps' shadows are still made then: could be skipped too.
- Ship -> Adrift: I took out your own spot for "Take the helm" in wreck.js: the plain ship's is right now ([0.64, 1.41, 0], just over the seat's back).
- Keys: V view, B (was V) rolls right. Pad: R3 view, Y holds, next, lets go.
- Ship -> Checks: `tools/flight.js` opened the first row of the start menu, which is the character builder now; it starts by `playFresh` instead.

## View: third person on foot (js/37-view.js, People)
- **V**, pad right stick click, touch button "View"; wheel or pinch for distance. Settings kept: `SET.third` (on foot), `SET.far`. Flight keeps its own: `SET.fly` (Ship). 37 leaves V and the pad alone while `HELM.on`.
- **The iron (melee) had V on foot: it is on H now.** 37 takes both keys before anyone else. For Fight: the skills text in 24 (`iron`, `pull`) still says V.
- The figure is a person of 12 taken off `PEOPLE`; 37 wraps `selfPlace` (move and pose it) and `drawFrame` (outside camera). `VIEW.k > 0` means you are seen from outside.

- **Your figure has a neck** (27 Dec): `nape` in a look (37's `viewLook` gives it, 0.036) makes the neck that much longer, a part of its own (`buildNape`, 12a) that leans with the head; the head then nods from the top of it and the chin stays off the collar. Nobody else has one.
- **Little room** (a lift, a wall at your back): looking down, the outside eye goes up only as far as the roof lets it and stays behind you (`VIEW.rise`); close behind you it is also closer beside you. Only when you would be out of its picture (`viewHolds`: back right against a wall, looking ahead) it goes into your own eyes (`VIEW.near`, 0 to 1). Your own hands and headless body are drawn only when the eye is really in your head.
- **Close up** (27 Dec, from the playtest): light on skin has a soft ceiling (03-shaders, after the lamps), so a face right under a lamp stays a face. The middle boards of a `goodsRack` are solid: your eyes cannot go in among the goods. The inside of a `slideDoor` frame has worn plates and a small light, for when you stand against it.
- **Sitting** is read from the set movement every frame (`viewSits`: 0 to 1 down, the seat is the key where the hips are lowest), so it does not matter when you go outside. Your figure sits clear of the back rest (`viewSeatClear`). Heights are in the world. Test: `tools/feel.js --only sit,lift,outside`.

### Three new looks, the shop and the tree (UI thread, 24 Dec)
- Looks 4 "Hull paint", 5 "Runner's log", 6 "Dealt cards": each its own `css/uiN.css` and `js/14d|e|f-*.js`, hung in `UI_LOOKS[n]` (hooks: top of 14b-ui). Setting "Screen", or `#ui=4..6`. When one wins, delete the other files and looks 1 to 3.
- `js/14c-bargain.js`: `shopOpen({ id, name, mood, patience, cells, says, goods, ways, yours, buy(good, n), end(S) })` and `treeSet(ways, got, points)`; a step with two skills is a fork. The rules there are a first proposal; `js/90-preview.js` has sample data only (not saved, not linked to SHOPS or WAYS).
- `looks.html` is the preview page round the game; published with the game as `game.html`. Pictures: `node tools/ui.js --look 4,5,6 --only talk,shop,skills`.
- To do for the winner: gamepad in the shop and tree; join the tree to the real skills and the shop to `shopTalk`.
