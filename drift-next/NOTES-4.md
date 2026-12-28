# Notes of the fourth team (append a section with your name; fact keys first)

## Fall (steps 6 airlock to 10; js/39-adrift.js, js/34-depart.js, content/wreck.js, content/meets.js, js/31, content/ship.js)
**Facts I own**
- `fall.taken`: true once they carried him off the runner (always in the story).
- `fall.gave`: what he pressed in your hand: "ring" (he trusts you: it opens his room/his things) or "key" (he does not quite: the key to the package).
- `fall.saw`: what you saw through the slit: "face" (you leaned to the slit: you know the one who leads them) or "boots" (you kept back).
- `fall.breath`: "held" or "slipped" (they heard you, and he covered it: he walked into the blow).
- `fall.trust`: "yes" "no": why he gave himself up. `fall.hob`: true once you found Hob's mark in the cabin.
- `fall.choice`: "after" "home". `fall.shadow`: "dark" "lit": how you came up under the big ship (lit: they may have noticed).
- **To Boarding**: "after" ends with `placeOpen("bigship")`-like hand-over while you stand in the airlock; details below when they are in.

## Story (js/15-quest.js, content/choices.js, content/story.js; test: `node tools/choices.js`)
**Fact keys I own** (absent = it never came up):
- `story.gunWanted`: true once the cloaked man has said "come back with a gun". Heist: the gun matters to the story from then on; before it, Tamo's shop is just a shop.
- `story.gunShown`: true once the gun has lain on his table. `story.gunHow`: how he believes you got it: "bought" "stolen" "force" "blackmail" "own" (read from Heist's `gun.way` if set).
- `story.knows.pawn`: Tamo's pawnshop has a gun (also set by walking into the shop: Heist may set it). `story.knows.price`: about 30 cells. `story.knows.back`: when he goes in the back.
  `story.knows.secret`: what he hides. `story.knows.poker`: Kesh's table pays that much. Each is a line in the journal; set any of them with `storyKnow("pawn", "who told")`.
- `story.share`: cells Hob promised you out of his payment (0 = refused; paid when you come back). `story.hobPaid`: true = you know a cloaked man paid Hob. `story.hobShip`: true = you know Hob arranged the ship.
- `story.trust`: how the man thinks of you is still `with.view` (-5..5) and `bar.man` ("trusts" "wary" "afraid" "angry"). `story.answer`: what you said to "Did Hob send you?": "hob" "nobody" "rent" "who" "cheek" + a background id.
- `story.coming`: true once he said he comes along. The package is ALWAYS with him now: `bar.way` = "his" (kept so old checks hold), nobody else can have it.
**Steps** (`QUEST.step`): ... `bar` (find him) `sit` `test` (the talk) `gun` (find a gun; no marker until a fact gives one) `show` (you have a gun: back to his table) `lay` `rise` `docks` `board` (from here: Fall).
**The gun as a thing you carry** (Heist, Weapons): `addThing("ID", { ..., kind: "gun", gun: "tack" })` (`gun` = its id in GUNS). `storyGun()` gives the id of the thing with `kind: "gun"` that you have (gearHas), or "". It must be a thing in `gear`; I lay it on his table with the shape of `GUNS[thing.gun]`.
  If no thing of kind "gun" exists when the game has loaded (now there is `tack`), content/story.js adds a plain one, `runnergun`, only if no thing of kind "gun" exists when the game has loaded.
**More of Story**: `story.packed` the package is on his back (drawn in bar, Well, docks, lane by `packOn()`; Fall: hide it with `SCENES.items.hispack.show = false` when they take it).
  The ship is the player's own (nothing in the game says otherwise; `story.shipPaid`, `story.hobShip`, `story.test1/2`, `bar.word`, `bar.marker`, `fall.hob` are gone and are ignored in old saves). The man is a scientist: he and ten others built the thinking machine in the case; the ten died within a year.
  Aboard: `manAboard()` (content/story.js) walks him to `FALL_SEAT`, the case comes off his back (`itemUnsling`, js/13) and stands at `CASE_BY`; `manAboardNow(m)` puts both there at once in "lane". `kit.berth`: the helm's light while she lies in her berth.
  `story.gunTruth` "told"; `story.asked.ID` that person has told you all; `story.guardKnows` a lane guard knows you wanted a gun; `story.noorTold` you told Noor about the man.
  Talks: `askOnce(key, words, next, run)` is a question that goes from the list once asked (empty `PUT_ONCE` when your talk begins). A line of `say` may be a function. `seatLook(at, secs)` turns your eyes while you sit.
**Asking around is mine** (content/story.js): Brakka, Kesh (lies), Dorrel, the two on the bench (overheard), Tess, Hale, Noor, Oke, a lane guard, Maret. Heist: you only read the facts. What they say, so that your shop is the same:
  the gun hangs in the cage behind Tamo's hatch, about 30 cells; he gave 4 for it (`story.knows.paid`, Maret's man pawned it: a lever for haggling); he goes in the back whenever his kettle is on, and a while (`story.knows.back`);
  **the secret** (`story.knows.secret`): Tamo tells the lane guards who pawned what. Two coats at his hatch every tenth night: he talks, they write, and people get taken. If the Well knew, they would take his shop apart.

- Story -> Walk: in `personMove` (12-people) somebody who had cut a corner could stand still for good just past it (Hob never reached your door); I added: once he is on the next stretch, the next point counts.

## Boarding (js/44-boarding.js, content/bigship.js: the big ship, `addPlace("bigship")`, row "The big ship")
**Fall -> me** (as in "The doorway to Boarding" below): `worldNear("bigship")`, then `worldJoin("bigship", { move: BIGLOCK, then })`. `BIGLOCK = [1.35, 0, 43]` is in content/bigship.js; my first room is your `lockRoom` there, and its outer door (`doors.mine`) opens a second after you arrive.
Anybody else: `bigGo()` opens the place with you in the airlock and puts the story on step `big` (in `STORY`, before "end"; skipped unless `fall.choice` or `adrift.next` is "after"). `bigDone()` runs after the last picture and shows the end card (`bigSum()` gives its lines).
Also set, for later: `big.heard` / `big.asked` / `big.swore`. `bigShout(why)` = the whole ship is after you; `bigPeace()` = nobody is any more; `bigWake()` lights the dead hearth.
**Test**: `node tools/boarding.js [--only sneak,talk,fight,save,time,pics] [--pics DIR] [--size WxH]`.
**Facts** (absent = it never came up):
- `big.how` how you got through: "quiet" "talk" "fight"
- `big.man` "with" (lives, comes along) "stays" (his own choice, or your deal) "dead" "" (you never reached him: "left")
- `big.package` "you" "them" "man" "gone"
- `big.alarm` true when the whole ship was after you · `big.hurt` how many you put down · `big.end` "out" "stay" "dead" "alone" "deal" (which ending)
- `big.truth` you know what he carries · `big.vada` the leader: "alive" "word" (you gave your word to each other) "beaten" · `big.ren` her guard: "asleep" "spared" "beaten" "never" · `big.kid` the child who showed you the way: "friend"

## Crime (js/41-law.js, content/cell.js, js/26-minds.js; the design: LAW.md)
**Call these** (all exist in js/41-law.js; safe to call in any place):
- `crimeDone(kind, { of, at, seen, worth, thing })`: you did something. `of`: person id it is done to ("" nobody). `at`: [x, y, z] (yours if left out). `seen`: leave it out and it works out by eyes who saw; `true` = everybody near / the one it is done to; `false` = nobody. `worth`: cells of what was taken. `thing`: id from THINGS. Gives the list of ids who saw it.
  kinds: "trespass" "pocket" "theft" "threat" "assault" "kill" "coat" "goods" "breakout". It tells minds (`mindDid`) by itself: do not call both.
- `lawHeat()` 0 nobody looks for you · 1 they look twice · 2 they come after you · 3 they shoot first (somebody is dead, or you hurt a guard). `lawWanted()` = heat 2 or more. `lawFine()` cells it costs now.
- `lawGuardsCome(at, secs)`: two lane guards walk in within some seconds, go to `at`, look, and stop you if you are there. For an alarm, a shout, a caught thief.
- `lawStop(personOrId)`: that person stops you now: the whole scene (pay, talk, bribe, give back, run, fight, go along). A guard of your own in your own place: call this.
- `lawCell(why)`: straight to the holding cell (after losing to guards, or in a scene of yours). `lawKind(kind, of)`: a kind thing you did (help, paid for, gave, spared, silent): it counts the same way.
- `lawStand(group)`: "in" "liked" "known" "sour" "out" for "row" "well" "dock" "guard" "cards" "choir". `lawMark(n, why)`: change how much they look for you by hand (-3..3).
- A keeper who cannot walk out to the guards shouts instead; guards need about 40 s to reach Tamo's shop, and open his gate with `heistGate(true)`. Tests: `NODE_PATH=$(npm root -g) node tools/law.js [--only stop,tell,run,cell,says] [--pics DIR]`.
**Facts I own**: `law.heat`, `law.fine`, `law.last` (kind of the last crime they know of), `law.cell` (how often you sat), `law.out` how you left the last time: "served" "paid" "friend" "pick" "grate" "trick" "deal", `law.told` who you informed on, `law.blamed` who carries your blame, `law.nights` nights gone by in the cell, `law.seen.KIND`, `law.did.KIND` (numbers), `law.gun` (true: the guards have your gun), `law.kind.GROUP`, `law.sour.GROUP`.

## Heist (js/40-trade.js, content/heist.js, content/well-shops.js): the gun at Tamo's, and the shop screen
**The gun's part of this is old (26 Dec): GRAND-NOTES.md, "Tamo", goes over it.**
**The gun is a thing**: `gearHas("tack")` (pocket, bag or hand; Story: that is how the cloaked man sees you have one; Weapons: from then on you own the Tack).
**Facts I own**
- `heist.gun`: how you got it: "bought" (cells) "traded" (goods in it, or a debt) "secret" (blackmail) "stolen" (nobody saw) "force". Undefined: not yet. `onFact("heist.gun", ...)` tells you when.
- `heist.paid`: cells you laid down for it. `heist.owe`: true: some of it is on credit (`shop.tamo.owed` = how much).
- `heist.caught`: how often he caught you behind his counter. `heist.tamo`: how he is after it: "friend" "even" "bluffed" (he laughed off a clumsy threat) "squeezed" (he gave in, and will remember) "robbed" (he knows it was you) "missing" (he only knows it is gone) "beaten".
- `heist.book`: you have seen his second book in the back room.
**`story.knows.*` that I read (Story owns who tells them; set to true)**. Without `gun` no marker, but the case can be seen by whoever walks in:
- `story.knows.gun` there is a gun at the pawn shop · `.price` about thirty cells, he starts high, he comes down for who waits · `.back` when his kettle sings he goes into the back, for a cup's length · `.key` the key of the case hangs inside the back door, on the hook
- `.goods` (blackmail 1) guards sell him their own gear for drink, and report it stolen · `.owner` (blackmail 2) the gun is a lane guard's: he was thrown out over losing it, and it was not lost · `.knock` a knock on the pipe outside his wall sends him into the back to look.
- Blackmail works with two of: goods, owner, the book (seen by yourself). With one he bluffs back.
**To Crime**: I call, if it is there, `crimeDone(kind, { of: "tamo", at: [x, y, z], seen: true|false })` with kind "trespass" (behind the counter, told off twice), "theft" (caught with the gun or the key, or missed later: seen false), "threat", "robbery" (he hands it over in fear), "assault" (you hit him), "blackmail" is NOT a crime anybody hears of. When he shouts he drops the gate of his door (`HEIST.gate`); if `crimeDone` returns true you take it from there (guards, talk, cell), and you open it with `heistGate(true)`. Without you my own small ending runs: pay, give it back, talk, run through the back.
**The doorway to Boarding (final)**: our ship has a real airlock now, one room between two doors. Constants in `js/39b-fall.js`: `LOCKROOM = { x0: -3.95, x1: -2.65, z0: 1.0, z1: 2.1, h: 2.05 }`, floor y 0, you leave it toward **+z** (outer door at x -3.3, z 2.2..2.45, 1 m wide, 2.05 high).
- On "after" you dock, get up, step in the lock, the inner door shuts, you turn the wheel, and in that moment I call `worldJoin("bigship", { move: BIGLOCK, then })`. `BIGLOCK = [dx, dy, dz]` is yours: declare it with `var BIGLOCK = [..]` in content/bigship.js (missing = [0,0,0]). So your place has a lock room of the same size and direction round (-3.3 + dx, 1.6 + dz); your body, look and hands stay. Build it with `lockRoom(room, movers, dx, dy, dz)` (39b: walls, frost, lamp, and the inner door behind you, shut) and put your own outer door on its +z side; it is good if yours opens by itself about 1 s after `ready`.
- If place "bigship" does not exist, I show the end card. I `worldNear("bigship")` as soon as the choice is made.
- **The big ship from outside**: `function* bigHullSteps()` (39b) gives `BIGHULL` (a Boxes list for `spaceThing`): 3.6 km long, long black slab, hammer bow at +x, a keel of hanging fins, an open wound of ribs amidships, one long row of small warm lamps low on her flank, and one round pale eye (the lance) under the middle. Colours nearly black (0.10, 0.10, 0.13), rust only at the wound. Inside: black plates, low amber row lamps at knee height, pale cold light only near the eye.
- `after.meets` says who wears the boots: cast in `AD_MEETS[..].cast`.
- **Heist to Skills**: `const DARK` in js/24-skills.js (line 515) clashes with `DARK` in js/05-kit.js: the whole of 24 does not load, and 20-moves then stops with "GREATS is not defined". Please rename yours (for example `DARKENED`).
- **Heist: the kind and way**: the thing is `tack`, `kind: "gun", gun: "tack"`. Besides `heist.gun` I also write `gun.way` ("bought" "stolen" "force" "blackmail"). I read Story's facts `story.knows.pawn / .price / .back / .secret / .paid` (not my first list above: `.gun .goods .owner .key .knock` are dropped). `heist.told`: you shouted his secret over the plaza. `heist.pressed`: how the blackmail ended.
- **More facts of mine**: `heist.price`, `heist.said`, `heist.how` (what your talk did to his price), `heist.vent` (crawl way open), `heist.key`, `heist.fought`.
- **Trading, since CLEAR.md: three buttons.** Point at a thing > "Pay the price", "Offer less" (your number; their face and a line say how near; three tries, five minutes later again), "Use something" (a thing of yours, what you know, what you were, their trust, a part now). Selling is the same with "Ask for more".
  Stages: `TRADE.stage` "pick" "deal" "offer" "use". Sums are pure: `dealNew dealSum dealAsk dealLeast dealFeel dealOffer(D, n)` (gone: `dealMove`, `TELLS`, `MOVES`, `tradeMove`, `DEAL_STOP`, favours and names). `tradeOpen(id, { want, give })`, `tradePay()`, `tradeTry(n)`, `tradeTell()`; `tradeOffer()` still pays the price.
  A row with `full === least` has a fixed price. A keeper's `trade` row holds only plain lines (# is the number). `TRADE_KNOW[id]` as before, without the loud way. Skills: "face" sees exactly what they take, "again" forgives the first no, "bargain" begins near the least.
- **The Exchange** (`content/grand/exchange.js`, plan and people in its head): halls `exfront` and `exhall` behind the plaza's north wall; `exchangeJam(true | false | null)` stops the chain (by itself from `tamo.jam` till `tamo.up`). Two counters of it are shops too: `sunna` takes everything in, `veya` sells. Play it: `node tools/lived.js exchange`.
  Moving a mover needs no `dirty` (that packs its boxes again, every frame). The well has 96 lamps, the most a place can have: a new one means an old one out.
- **Hooks**: `heistNoise(x, z, metres, "step" | "creak" | "bell" | "thing")` he hears it; `heistGate(open)` the gate at the shop front. Far from the shop he does not go to his kettle.
- Tests: `node tools/heist.js [--only sums,buy,secret,steal,crawl,caught,force,fight,phone] [--pics DIR]`: every way to the gun played.
- **Small edits in others' files**: content/well.js (rooms `pawnback` and `crawl`, a hole in the plaza wall, one line in `WELL.ground`), js/10-main.js (mouse and pad while the shop is open), index.html (css link), js/12-people.js (below), tools/gear.js (buys on the new screen).
- **Heist to Walk**: one line in `personMove` (12-people): somebody who had overshot a corner of his path by half of 0.36 m stood there for ever (the way back to the corner and the way on added up to nothing). Now he goes on to the next stretch.

## Skills (js/24-skills.js, js/42-tree.js, css/tree.css, js/20-moves.js): the design is SKILLS.md
**For everybody**: `skill(id)` have you learned it. `deed(way, n)` something counts for a way (talker, steamer, runner, rammer, breacher, trickster, slow). `dare(id)` a thing
from `DARES`, once each, gives a spark. `skillLearn(id, true)` gives a skill without a spark (a scene, a relic). `skillStage()` 0 Nobody, 1 Known, 2 Feared, 3 Unbound.
A new teacher is a line in `TEACHERS` (who, where, which two, cells, words). A new skill: a line in `WAYS`, its effect, an icon and a demonstration in 42 (`ICONS`, `DEMOS`), a test in tools/skills.js.
**Facts I own**: `skills.mine` (all of it: one game, one body), `skills.taught.<teacher>`, `skills.relic.<thing>`, `skills.sleeve.<place>`.
**Keys**: K skills (everywhere), X voice / feud / lamps / their cell, T the great skill, G cloud, H iron. Pad: left voice, right great, up cloud.
**Read by others' code**: 23 `big` `hop` (were `next`) and `blind`; 36 `fingers` lets everybody steal who has learned it; 26/41 are wrapped in 42 for `again` `friend` `sleeve` `face`.
**Changed in files that are not mine**: 23 (above), 36 `canDo("steal")`, 22 `foeWake` (a friend's shout freed whoever you held), index.html (tree.css), FIGHT.md (skills table), tools/fight.js (old skill names, the new screen).
**For a new look of the screen**: css/tree.css and the draw functions `treeWays/treeVox/treeNode/treeNames`; what can be learned, picked and pressed stays in `treePick/treeDo/treeGo`.

## Body (js/08c-self.js, js/08b-hands.js, js/08-body.js, js/08d-mirror.js NEW, js/36-who.js; test: `node tools/body.js`)
- **One body, seen from its own eyes.** `NECK` in 08c says where the neck's joint is from your eyes. Looking down tips the eyes round it: `selfNod` (called by `bodyCam`) moves `cam.eye` up to 10 cm ahead and 7.5 cm down and keeps the shift in `cam.nod`. If you need the place where you stand, take `cam.eye` minus `cam.nod`. `selfStand(cam)` works out neck, trunk and hips; the arms of 08b hang from `selfShoulder`, always.
- **`mover.ghost`**: 0 normal, 1 seen only in mirrors (your head; its shadow is always there), 2 shadow only (forearms, because 08b draws the ones you see). Shader: `uGlass` is 1 while a mirror is drawn.
- **Hanging together in a mirror (27 Dec)**: `ghost` -2 is never in mirrors (the upper arms of 08b); there you see those of 08c (`arm`, ghost 1), which sit in your shoulders, and the forearms of 08b go on from them. Your neck is a part of its own (`selfNape`), and with `SELF.look` your head turns on your neck. At the sink `morningNear` brings you as near as your arms are long. Check: `node tools/who.js body`.
- **Mirrors**: a place gives `mirrors: [{ at, n, w, h, room, steam, crack }]` (`at` the middle, `n` out of the glass, along x or z only). One is drawn at a time, the nearest you can see, within `MIRROR.far`. Two stand in content/berth-row.js: berth 31 and the washroom.
- **Builder**: the choices stand beside your true reflection. `whoOpen(null, true)` opens it again later with only Hair and Clothes (the use "Fix your hair and clothes").
- **The hands' real fault was a name clash**: `FORMS.grip` (round a stick) wrote over `CARVED.grip` (round a pistol), so the right hand on every pistol was a turned fist. The gun's one is now `carved: "pistol"`. Names in FORMS and CARVED must differ.
- **Files of others I changed**: 06-draw and 03-shaders (ghost, mirror pass), 12a-looks (boot toes no longer a spike), 21-guns (`carved: "pistol"`), 38-gear (the strap follows your chest), 39-adrift (the suit skips "fore" parts), content/berth-row.js (mirrors, their lamps, hooks moved), index.html (08d), tools/who.js.
- tools/body.js: `--set down,gun,walk,more,side,mirror --only names --big --page FILE`, pictures in /tmp/body.

## Fall: last facts, and what changed for others
- More facts: `fall.gun` (true: you pushed the panel while they stood there, and it was pinned), `fall.bag` (you opened his bag).
- Gone from `adrift`: the fight in the cabin, the claw, the tube, the wrench, "Hide" and the air valve. `adrift.man` is always "taken" and `adrift.parcel` always "gone".
- The lane: at the end of it she glides and he talks (`HELM.away.k === "glide"`); `HELM.raid` starts after that talk. A test must answer him: see `tools/docks.js`.
- A lamp that is off at first must be BUILT where it will shine: the picture keeps a list of lamps for each piece of floor, made once.
- Your hands take the light of the room your eyes are in; outside every room that is the first room (`eyesLook` in js/39b shows how to say another).
- Tests: `tools/adrift.js` (whole way, `--quick`, `--pics DIR`). `tools/journey-ways.js`, `tools/docks.js` and the lane step of `tools/smoke.js` know the new way.

## Poker (js/25-cards.js rules, js/25b-table.js the table and its hands, js/25c-cardview.js + css/cards.css what it says on the screen; card part of content/bar-life.js)
**Facts I own**: `card.debt` (cells you owe Kesh, 0 when paid), `card.debtLate` (he waited ten minutes too long: nobody deals to you, he shouts it), `card.loans` (how often he lent).
`bar.marker` is as before. To Crime and Story: if `card.debtLate`, somebody may come and ask for it; pay with `keshPaid()` after taking the cells.
- Texas hold'em with a deck of 52. `r` is 2 to 14 (11 J, 12 Q, 13 K, 14 A), `s` 0 spades, 1 hearts, 2 diamonds, 3 clubs. Blinds 2 and 4 chips, five chips to a cell (`CARDS.blinds`, `CARDS.per`).
- **For the look of the screen**: `cardsState()` gives all there is to show as plain values (have, said, hint, pot, seats: name, did, stack, turn, out, where the head is); only `cardsDraw`, `cardsTags`
  and css/cards.css know the page. The choices are the talk's `#opts`.
- What is held in your hands must be a mover that is `eye` from the start (06 puts movers in groups once): a thing switched to `eye` later is drawn behind the hand. That was "my hand is in front of the card".
- A hand carved for something in the palm's own axes needs `CARVED.name = [0, s => ...]` (1 or -1 means the gun's axes).
- Tests: `node tools/cards-test.js` (rules, no browser), `node tools/cards-table.js [HANDS] [SEED]` (an evening in the browser: no hand before your cards, touches, chips, seconds a hand).

## Weapons (js/43-arms.js, js/21-guns.js, js/22-foes.js, content/arena.js)
**Facts I own**: `arms` (ids at your belt, first = in the hand), `arms.got` (`{ "raid0": true }`: which lying weapons were taken).
**A weapon is a thing**: `"arm." + id` (ids: tack maul gate needle skip hush lob gyre tie torch arc echo swap still knife baton hammer iron flash steam magnet limpet). The Tack is the pawn shop's own `tack`. `gearHas("arm.lob")` works; `worth`, `from` and `who` are in each row of `GUNS`: a shop can sell them.
- `armGive(id, n, o)` gives one (n: how many of a thrown one), in the hand if a fight is on. `armLay(id, x, y, z, yaw, n, key)` lays one down to be taken. `ARMS_AT[place]` in 43: where they lie, as data (raid has five). Boarding: add a row `bigship` there; its `guns: ["tack"]` lends you a Tack.
- A place: `guns: [...]` what it lends you; `arms: false` nothing of yours comes in and nothing is kept (the arena).
- Foes drop what they hold: gunner Torch, hauler Breaker, warden Baton, flay Knife, drummer Maul, breacher Gate.
- **New kinds for `foes`**: `warden` (a plate: from behind, through it with Torch or Breaker, off with the Iron), `flay` (two knives, leaps), `drone` (flies, rains shots; the Arc or a Magnet takes it down), `drummer` (Maul), `breacher` (Gate).
- Keys: 1 and 2 guns, 3 hand weapon, 4 thrown (again: the next), R load, right button what only it can do.
**Small edits in others' files**: 24-skills `ironTick`: the iron got stuck "back" for ever when your hand stood still (`d < step + 0.05`). 23-stealth `grabCan` / `grabTake`: no holding of drones or an awake warden; the plate falls when he is held. 37-view `viewGun` / `viewHands`: one hand for blades and bottles, tipped up. raid.js: `bay1` is a breacher, `bay2` a flay.

## Walk (js/12b-gait.js, js/12-people.js, js/33-mate.js, js/37-view.js, js/12a-looks.js)
**Facts I own**: none.
- **12b-gait.js is new** (script tag after 12-people): the walk of everybody, also you in third person, foes and people held. A walk runs on the ground covered, not on time: `p.ph` 0 to 2, left foot lands at 0, right at 1.
- `gait` in a look: `plain heavy calm firm old tired child` (`GAITS`, one row of numbers each). Without one it follows from the body. `cloak: true` with `cape: true` gives a cloak in three hanging lengths that legs never come through.
- **The one who comes with you** (`MATE`) steers himself: `p.free = MATE` holds his own speed `{vx, vz}`, no path is set. `mateStart/mateStop/mateTo/mateStep` and `MATE.set {side, back, behind, look}` work as before. He looks ahead for walls in 13 directions, and is put back on your trail only when lost and out of sight.
- `held` things without a `pose` begin in front of the person, no longer in the chest. People standing still more than 11 m away are posed every 4th time.
- Third person: worn coat, cap and gloves show on the figure (`viewWorn`); climbing; the load follows each gun's own `reload.hand` and `reload.tilt`.
- **Global names**: a second `function` of the same name in a later file replaces the first without an error. Mine was `armSwing` (43-arms has one too), so mine is `gaitArms` now. If arms stop swinging, look there first.
- Test: `node tools/walk.js measure man,hob` (slide, step, turning, starts, stops), `film SCENARIO OUT who view t0 dt n`, `gaits|third|faces OUT`.
- **Small edits in others' files**: index.html (script tag), content/people.js (gaits, his cloak, no scarf under Hob's bib), tools/people-page.js (the sole is measured at the lower of heel and ball).
- Known: on the last step down a stair his leg is 7.6 cm short for a moment; Hob running, 5.3 cm. If you sidestep into him his feet pass close.

## Ends (js/45-ties.js: what the systems make of each other; tools/ties.js, tools/names.js)
**Facts I own**: `ties.said.PLACE` (the stage they spoke of), `law.feared` (a guard stepped aside once), `arms.echo` (1 you heard it, 2 you took it).
- **`node tools/names.js`** (no browser, a second): one name declared twice over all files, and a key twice in one table. Run it before you hand in.
- Weapons in shops: `SHOP_ARMS` in 45 (after `story.gunShown` only). Forbidden: `ARM_BANNED` in 43; `lawNever(id)` in 41 says what nobody may have. `ARM_TRICK`: the word on the thumb's Trick button.
- Any gun you carry counts for the cloaked man (`isGunThing` knows "arm.*" now). A gun lent or lost: `gunCameBack()`.
- `SHOPS.x.extra()` rows may have any `got`. A thing with `arm` may be sold, and slung under the coat although it is big.
- `HANDS.lean` grows to 0.68 while a hand reaches for a thing (a mug far over a table could not be taken, and nothing said why).
- Third person goes to your own eyes at the card table. `cardGuard`: a card in another's hand never faces you.
- Changed in others' files: 09, 14b (count of thrown things), 20, 21-43 (above), 24, 25b, 37, 38, 40, 41, 42, 44 (s2 a drummer, r2 a warden; who yields is not hurt), raid.js (a lamp at the Echo, yields), cell.js, story.js, well-shops.js, tools/gear.js, skills.js, jobs.js, cards-table.js.

## Journey B (tools/journey-b.js: from the quay to every end card)
**Facts I own**: none.
- `node tools/journey-b.js [--only friend,wary,home,deal,out,stay,sided,alone,case,ren,dead] [--no-saves] [--pics DIR] [--size WxH]`: real walking and input. The hands it plays with are in `tools/journey-hands.js` (journey.js uses the same). It starts from the facts a real first half leaves.
- `PLACE.eyeRoom()` (06-draw): the room the eye counts as in, for spots outside every room (the crawl space was black at steep looks).
- `personLook(p, at)`: `at` may be a function; `gazeWant` calls it (without that the head became NaN and was not drawn).
- `big.how` is "fight" only if more than three are dead, the man is dead, or Ren was fought. The alarm alone is no fight.
- `bigTwo()` and `by: "man"` on talk nodes: he and Vada answer one after the other. A bubble's `.t` is how long a line really stands: wait for it before the next one speaks.
- Looping small talk (`say` in js/13-scenes.js) waits while you talk with somebody else.
- The package is on his back in "adrift" until they take it (`fallPack`). "Go aboard your ship" is always offered once he stays, you leave him, or you have the package.
- A save in the first fight goes back to taking the helm: meant so.

## Speed (js/04, 06, 09, 10, 12, 12a, 14b, 17, 33, 38, 39b, 99-boot; tools/hitch.js, tools/memory.js)
- **Bodies are carved once.** `voxels` keeps what it carved by the person's look and part (`CARVED_BY`, 12a; 1.5 MB for all 87 looks): the same body again costs 1 to 2 ms, not 43. Behind any menu `peopleReady` carves everybody in `FOLK` and `FOE_KINDS`. So put new people there.
- **The way to the menu goes in steps**: `BOOT` in 10-main, one step for each `js/99-boot.js` tag at the end of index.html (a step more: a tag more). The foot of the menu tells how far it is. A new file: raise `data-files` on the first script tag by one.
- **What the first moment of a place would make is made before it**: people, loose things and the fight in `playGo`; cards and loose things (`gearSteps`) in `worldMake`. Something of yours that is made on a place's first tick belongs there too.
- **Lamps, movers and people have all their fields from the start** (`class Lamp`, `Mover`, `personSteps`). Give a new field of theirs a place in that list, or every number read from them becomes a small thing in memory.
- In code that runs hundreds of times a frame: no `cond ? number : argument` for a distance (use Math.max), no spread of a point into a call, no Map of numbers.
- The strip of ways (`COMPASS`, 14b) is written once and shoved along. `solidNear` has lists for small, middling and large askings; each list is still lent for four calls of its size.
- The picture level (`drawPace`): below 28 frames a second it goes down two or three levels at once and does not wait for you to turn.
- `node tools/hitch.js [--who places]`: every slow frame with its cause (memory sweep, machine, which function). `node tools/memory.js`: memory a frame in each place. Run them with `nice -n -19` when others work on the machine.

## Journey A (tools/journey.js, tools/journey-ways.js: from the mirror to the ship leaving the docks)
**Facts I own**: `heist.again` (the guards took the gun, or it stayed in the locker: it hangs in Tamo's case again, `heistAgain()`).
- `node tools/journey.js --who hauler,thief,guard [--from N] [--no-saves] [--pics DIR]`. The state after each part is kept in /tmp/journey-WHO-N.json; `--from N` goes on from there. Cards and Tamo's ears are luck: the hauler may go broke (then steals), the thief may be caught (run again).
- `SPEAK_IN_TURN` (13-scenes): places where small talk waits while somebody near you speaks; `hudSpeaking(p, far)` (14-hud) asks for it.
- `WELL.ground`: the doorway to the docks (x 32 to 32.1) counted as the terrace above it. Whoever stopped there was "upstairs" and stood fast for ever.
- `mateTick`: `urge` keeps him going while he is only starting; before, once you had stood still for 0.6 s he could never set off by himself.
- `useStep` (09-use): when your arm is a little short you step nearer and stay there; before, you swayed until time was up and the press did nothing.

**Losing the ambush** (step `raid`): no "try again". `helmStory()` (31) says it is the story fight; she lies dead, the raiders leave (`fallDowned`, 39b), after `FALL_DOWN` seconds the step "quiet" begins with a wreck. Fact `fall.downed`. The big ship then takes hold instead of shooting. Test: `node tools/adrift.js --lost`. Fights outside the story keep "try again".

## The bag and what opens (js/49-bag.js, js/49b-boxes.js, css/bag.css, content/boxes.js)
- **Bag**: every thing takes squares (measured from its model, or `cells: [w, h]` in THINGS); five small ones lie on a pile. What is yours stays `gearData().have`; `gearData().bag` only says where it lies and follows by itself (`bagSync`). Giving never fails: what finds no room lies beside the bag and you can't run. A coat brings a row, the satchel two (`rows` in THINGS).
- **Boxes**: every "locker" and "chest" model in a Room opens by itself (its contents: `boxHolds("place:locker:29", {...})`, else a few small things). More with `addBox(place, { id, kind: chest case crate locker drawers, at, side, holds, cells, owner, lock })` in content/boxes.js. `at` is the wall behind it. Locked: picks (quiet) or something heavy (loud). `owner`: what you take is stolen, and they may see it. Saved in `gearData().boxes`.
- Test: `tools/bag.js` (half a minute, real mouse and keys).
- **Skills** in look 13 are glass lamps (`prmNode`, `prmGlass` in 14h), after the first game's tubes of light.

## Seen from above, in real perspective (look 13)
- **Skills** (`js/14h-prime.js`): a deck of plates seen by one eye high up (`PRM_EYE`: how steep, how far, for all eight or one road; `prmEye`, `prmAt` = a place in metres to the screen). Each way is a road that goes away from you (`PRM_R.far`), the deck turns until yours lies ahead (`prmSee`). Lamps that burn light the plates (`prmDeck`), names are painted on them (`prmPaint`).
- **Bag and boxes** (`css/bag.css`): `.tray > .grid` lies back with CSS 3D (`--tip`), with four sides; a box has its lid behind it. Things stand up from the floor. `bagFloor` finds a finger's square from the four corners (`u`) as they are seen.
- **All other screens** (`css/deep.css`): lists, answers, the shop's counter and the title lie back (`--lie`; less on phones).
- `data-files` in `index.html` = the number of script tags. One too many and "Loading" stays on the first screen.
- **One look now** (24 Dec, sem: "yes this is good"): 13 for everybody, whatever an older save says. Looks 7 to 12 and their files are gone (in git before this commit); `#ui=1` to `3` still show the plain ones.

## The first hour (round 2, "hour")
- **Broke at Kesh's table** (`keshWork`, content/jobs.js): who can't pay or sit, and gets no loan, may work it off. `job.debt.work` = he sent you for what
  Dorrel keeps in his boots; brought (`job.debt.way` = boots): even, two cells, and what Tamo paid. `job.debt.plan` = spared: you told Dorrel instead, and he
  tells you of the kettle. No errand left: `card.after` = he waits till after the run, and tells you of the kettle himself.
- **The task** (`gunTask`, content/story.js): Tamo's price as he last named it, your cells, and one way you know. The J page begins with the task.
- **A stolen or forced gun**: telling him so brings his view back to even (`manThinks(-came.view)`), never above buying. He takes the loss with you in the hall
  (`lossTick`): Tamo finds his case empty as the two of you pass.
- **Hints** (js/69-hints.js): one line at first need, each once, facts `hint.NAME`.
- **Venn at the lift** (`vennRuns`): you walked past his shove, so he comes after you and asks. `job.shove` = lent: he sleeps in your bed; or tarnout: Hob goes.

## Rounds run out (js/69c-ammo.js, tools/ammo.js)
- Four kinds: short, long, shell, charge (`AMMO_KINDS`: which guns eat which). Counted in tins: `ammoHave()` = `LEDGER.facts.rounds`. One tin puts down two or three people in every gun (`AMMO_TIN` says how many shots it holds). The Gyre, the relics, hand weapons and thrown things need none.
- `ammoDraw(id, n)` takes shots out of the pockets: whatever loads a gun from outside must go through it. What a skill gives back for a good shot (`roundBack`) stays free.
- Finding: whoever falls leaves half a tin (a quarter without a gun); `ROUNDS_AT` lays tins in a place; boxes that are nobody's, and cells on the wrecks, bring some. `ammoFind(kind, tins)` gives them with a sound. Hesk and Tamo sell two tins at a time for the guns you have.
- Never stuck: a place opens with one tin for the guns at your belt, after a fall two; an empty gun hits whoever stands before you. The arena and `PLACE.arms === false` are endless.

## Things and people that come apart (js/68b-carve.js, 68c-bodies.js, 68d-things.js, tools/apart.js)
- How it works, and how to place a column: FIGHT.md, "Things and people that come apart". The three files wrap functions of 22, 40 and 48 by name and load late: a file that wraps `foeHurt` after them must pass its arguments on.
- Flying pieces (`scrapTick`, 48) turn back at a ceiling, and slide out of a wall towards you if they began in it.
- Films without a graphics card turn coarse after a while: `drawPace` lowers `DRAW.level`. Set `DRAW.auto = false` before you film. A lower level must be coarser, never darker (`tools/levels.js`).

## Full screen (js/10b-full.js, tools/full.js)
- A row in the first menu and the pause menu, and the key O. `SET.full` is what you want, `fullOn()` what is so: Escape shuts it and pauses, going on fills the screen again; shut in a menu it stays shut.
- Browsers only do it inside a click or a key press; where a frame forbids it the menu says so. An iPhone has no such thing: no row, no key.
