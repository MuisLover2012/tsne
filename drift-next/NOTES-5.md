# Notes of the Scrap Tail's three makers (append your own section)

## Yards: the hulls, their rooms, the tug, what is behind the glass
**Files.** `content/tail/hulls.js` (seven skins, shared parts), `rooms-hauler/crank/choir/green/lockup/lamp/cistern/lash.js`, `tug.js`, `js/54-tail-sights.js`, `js/57-tail-lamp.js`, `js/59-tail-water.js` (the water of the cistern), `tools/tail-yard.js` (rooms one by one on one sheet: `node tools/tail-yard.js OUT.png g-tree:3 l-cells:1`, `--list green`, `@tug`).

**The one thing of each hull, and its hook**
- hauler: crates on a rail (`tailRailSet`…). Push from the end; it runs, knocks on the next, throws down who stands there, bursts a jammed or forceable door at the end of its rail.
- crank: `TAIL_TURNS`. Each turn 20 s, at most a minute, for ONE section (`tailPower`); the slide points it elsewhere. Emits `crank`. Wicks (`tailWick`) burn without power, so no room is quite black.
- choir: `tailStop`. A pulled pipe sounds half a minute and scales `NOISE` to 0.18; in silence it is 1.45 (`tailMuffle`; put back on leave, fall, deck).
- green: `TAIL_GROWN`, `tailBush`, `tailThicket`. Crouched in a clump you are at 0.06 for their eyes (`hull.notice`). Dry ones light at a touch, fire goes from clump to clump, hurts, opens grown-shut doors; burnt or torn is saved in `run.done["grown:…"]`. Emits `burn`. All rooms `air: true`.
- lockup: `TAIL_CHAINS`. Gates without a lock hang two on a chain: one open, one shut, always, also when you slide one by hand (so nobody can be locked in by the board). `tailBoard(K, put, u, v)` hangs a board on any wall. Emits `gates`.
- lamp: `tailShutter` (every stall), and `tailArms(K)`: two doorways of the room with most doors (`tailArmsOf(plan)` = `{ hub, doors }`) can be sealed at a wheel, or heaved up by hand, loud. Emits `arm` { door, i, shut }; saved in `run.done["arm:…"]`.

**Room kinds.** `w`/`d` are what a kind likes; `slot: { w, d }` is what it can do with when the plan says how big (two lines in 51 read it). Kinds that stand in for a second role are at the end of a file (`l-cells-side`…). `tailMust(K, fn)` gives the big piece of a room its floor even if puts must move. `tailStopper(K, box).set(box | null)` makes a thing that moves block the others and their ways.

**Tug.** `TAIL_TUG` holds spots and hooks. `tailBring(id)` puts a THINGS id on the shelf (twelve, the oldest goes). `tailKept().guests = [a, b]` opens the curtains. `tailWinch(kit, turns a second, dt)`.

**Sights.** `tailSpace()` for a place's `space`; `tailSight(hull, seed)` puts the wreck there; `tailSightTick(dt, k)` or `tailNearer(k)`, k 0 far, 1 docked. Three looks of each hull by seed.

**Light of her own** (`tailDressDeck(W)` in hulls.js, hung on every hull's `built` at the end of `tug.js`). A deck without power must still be readable from every doorway. In order: real windows cut into outer walls (`TAIL_PANE`, `tailGlazed` wraps every `hull.wall`), light falling through them, a worn glowing line on the floor before each door (`tailSills`), and where it is still darkest (`tailOwnAt`) one of the hull's own small fixtures (`TAIL_GLOW[hull]`: stove, wick, votive, growth, cell, lantern). Entry and goal first and stronger. It stops at 82/86 lamps a deck (the most a place can hold is 96); what is then still dark gets more of `room.amb`. `tailOwn(K, put, u, v, d, lamp)` is one such lamp by hand.

**A breach** (`tailBreach`): burnt, bent plate round the hole, hanging cable, frost, the tear going on into the roof with stars in it; a clear sheet glued over it where there is air. Only looks: nothing of it is solid. `tailPart` moves faces that lie in one plane 1.1 mm apart when a deck stands (no flicker).

**Lockup rooms**: `l-gallery` (4.6 m high, catwalks, one long warm window), `l-wash` (green tiles), `l-visit` (wood and glass booths), `l-works` (orange, plates on a line), `l-alone` (black pods, red light), and stand-ins for them in other roles.

**The suit lamp** (`js/57-tail-lamp.js`): L, down on the pad's cross, or the Lamp button; only in the wrecks. `tailLampSet(on)`, `tailLampOn()`. It borrows `GUN.light` (which every room keeps a place for) and gives it back while a shot burns, so it costs no lamp. On/off and the one hint are in `TAIL.run.lamp`, `.lampTold`. Foes: `tailLampNotice` in `W.notices`, and `SNEAK.light` goes to 0.9; in the dark, at 12 m, you are known in about 2 s and not 16. With your back to them it counts less.

**See a deck as a player does:** `node tools/tail-yard.js OUT.jpg --deck 1,choir --off` (a view of every room and how much of it can be read; `--lamp` with the suit lamp).

**check.js and "walk".** Those were not real: it starts in the lock, whose door leads to another place, so the whole deck counted as unreachable. Put the start in the entry room and open the doors, and they are gone. `hole lock` is the same (the ship's door stands open in the test).

**A thing you use must have its point where an eye can see it.** The mat of growth over a door (`tailThicket`) had it inside its own solid box, so nobody could ever tear one open. `build` finds this ("no hand gets to").

**Weak.** Big halls and long ways without power are still dim in places (about one doorway in fifteen is under what I called readable). Many "float" faults of check.js are left: strokes and slats a few mm off the wall, and leaves. The lockup's neighbours still share about 40% of their floor. The new lockup rooms are a little empty in the middle. The tug has check.js faults left too (drum, door frames, wheel).

### Round three: the water works, two ships tied together, bent plates
**cistern: the water** (`js/59-tail-water.js`, state in `W.water`). One measure of water goes round three basins: 0 the pit of the great hall (`w-tank`), 1 the settling pit (`w-settle`), 2 the low ring (`w-low`). `at` is the full one; the one before it stands knee-deep; the next is dry. So there are three states, and every wheel does the same: on by one. A bell of 2.6 s, then 13 s of flow. Saved as `run.done["water:<deck>"]`.
- Full: shut to you (no swimming; you are lifted out at the stairs) and it carries the raft and its float. Knee-deep: slow and loud, for foes as well. Dry: the bottom, and the way through under the hall.
- A cable that hangs in a basin (`tailFeedHang`) hums 1.1 s, strikes 0.5 s, rests 4.6 s: whoever stands in that water then. Foes too. A foe who sees you in a basin may walk to a wheel (`Q.duty`).
- A tale sets the first state with `run.done["water:0"] = n` before the deck is built.
- `tailWorksOf(form, ...ids)` puts the basins first in `P.need` of one of Maker's shapes. A new wheel: `tailSluiceSpot(K, ...)`. A basin the ship does not have is called "the tanks below" on the wheel.
- **Nobody can be shut in**: `node tools/tail-yard.js --proof 1-24` walks the real solids in all three states, with a wheel turned at any moment. Run it after ANY change to a pit, stairs, raft or tub. `--wade 1,2,3` plays it (stairs, wheel, wading, lifted out, raft, a foe in the water, the cable). `--water 0|1|2` sets the water for pictures.

**lash: the room between two ships** (`rooms-lash.js`, hull list `["lashed"]`, so nothing draws it by itself). West half in the skin of the ship you leave (`run.hulls[n - 1]`), east half in the one you enter, a grate over a dark seam between them. It needs Maker's lines for `run.hulls`. See it: `node tools/tail-yard.js OUT.png lash:1 --pair hauler,choir`.

**A breach**: each petal is two or three strips, bent in 4 to 6 steps, with skin, lining, a rib and torn tips, so it has depth from the side. Still only looks.

**The tug** has a reading lamp on two arms over the ledge with the kept things.

**Weak in the cistern.** With cold and dark trouble together some rooms are under what I call readable. One ship in six or so lacks a basin; two in five have no way through under the hall. A pump room can have one pump and much floor. Lamps lie at 82 to 84 a deck, but a ship with a very long low ring (seed 3) has 90.

## Maker: the plan, the building, the troubles
**Files.** `js/51-tail-plan.js` (pure data, runs in node), `js/52-tail-build.js` (a plan becomes a place), `js/53-tail-trouble.js` (air, what is wrong, who is behind a door), `js/58-tail-hazard.js` (each hull's own danger), `tools/tail.js` (tests and pictures; its head lists the commands).

**Use.** `run = tailRunMake(seed, wish)`; wish may hold `hull, tale, troubles, company, decks, reach, size, shape`. `tailRunSteps` is the same as a generator, in steps of about a millisecond. Same seed, same run (as long as the lists of hulls and tales are the same: new content changes what an old seed gives). `tailFill(run)`, `tailNear(run, deck)` makes it ahead, `tailGo(run, deck)` goes there. What is done lies in `run.done` (`door:ID`, `put:ID`), so a save holds it.

**Plan.** Ways and rooms by hull shape, loops, then locks with their key always on the near side and never the only answer (force, a crawlway round, a cell). `tailFaults(D)` and `tailSolve(D)` prove a deck. Beats go to rooms they ask for, later beats farther in. `tailBig` + `tailStillWhole` find a real place with the builder's own measures (net 0.25 m, body 0.42 m) and hand it on as `put.place`; when a beat fits nowhere the decks are laid anew, nine times at most. Change the measures in both files or in none.

**Shapes.** Each hull draws from two or three forms (`TAIL_FORMS`; the forms are functions in `TAIL_SHAPES`), and every deck of a ship takes another. New: broken (two halves and two gangways outside), comb, yard, shoe (a ring with a piece gone), eight, cross, terraces, twin, scrap (small ones). A new form: a function with `P.at / P.room / P.outside / P.knit`, its name in `TAIL_FORMS`, then `plans 300` and `WISH='{"shape":"NAME"}' node tools/tail.js build 1,2,3,4,5 HULL`. A hull may bring `shapes`.

**Size.** `tailSizeOf`: without a tale about 3 in 10 are small (one deck, 5 to 7 rooms, 8 if nothing else comes out), 1 in 7 big (three decks). A tale is "middle" unless `want.size`.

**The same seed, the same ship.** Never draw chance inside a sort's comparator: how often it is called changes once the code is warm. `tailBest(list, score)` asks each once. `same 40` makes every seed twice with others in between, and builds some four ways.

**Build.** In a room use only `K.along`, `K.spot`, `K.clear` + `K.take`: they keep every door, every scene and every find reachable. `K.anywhere()` gives a free square you can walk to, `K.near(put)` asks if you can come to one. Keys, bottles, loot that a room has shut in are moved just before they are laid down. `tailMust` (hulls.js) may push a scene aside for a big thing, but no longer lose it.

**State.** `TAIL.W` the deck you are in (`plan, rooms, kits, doors, power, uses, movers, ticks`), `TAIL.at` the room, `TAIL.air` the breath (head of 53). `W.live` is not a trouble's: the live deck uses `W.shocks`, burst mains `W.jets`, holes `W.holes`, cold `W.ice` and `W.warm`.

**Troubles.** thin (doors left open drain rooms), dark (breakers; not on the crank ship, which has her own dark), live (hums 0.85 s, then strikes), burst (hisses 0.8 s; low, or shut the valve), seized (crank by hand), leak (gusts; behind something or low), cold (ice, stoves). Two at most, never a pair named in `not`. A new one: `addTrouble`, see the end of 50.

**The danger of each hull (58).** `TAIL_HAZARD[hull] = { build, tick }`, its things in `W.haz`. Each warns first, hurts foes too, and foes use it on you. *hauler*: carts on lanes, nets on a rope, and the ship rolls (it groans 2.6 s before). *crank*: loads on the shaft while the section has power; a clutch. *choir*: chimes in doorways ring for who runs; under a pipe a shout does not carry, until one of them comes and pushes it in. *green*: moving growth shows you, still growth hides you; fire eats the air of its room and dies without. *lockup*: a lever shuts a room off for 14 s, and the ship shuts parts by herself; who is locked in beats on the door; "Heave it open" is slow and loud. *lamp*: a switch a room; burnt up, the lamps blind them, and you too if you look; one of them turns the light back on. Hurt a foe with `tailHit(f, n, x, z)`, never with `foeFall`, which kills whatever they have left.

**A person behind a door (end of 53).** `tailKeeper` (51) turns one key lock into `by: "person"` where strippers, holdouts or the rival are aboard. The key becomes a tin cup, so `tailSolve` proves the deck as before; the low way or force stays. Knock and: give the cup, give a minute of air, or (strippers) tell the truth that nobody is near. Or knock and step aside: they come out, you slip in. Or wait in the room: they go out by themselves. Seen, they shut it and are cross for 70 s. Words and looks: `TAIL_KEEPERS`. Where no lock will do, a room off the way that nobody needs is shut instead (its cup lies elsewhere). On one deck in three where somebody is aboard. Before a narrow way there is no room to step aside: there they go and look round the next corner (`tailCorners`, `tailKeeperCorner`), and you stand aside at that doorway; the planner takes only doors where one of the two is there.

**The arrival.** A deck and its dead are made while you sail (`tailNearWork`), the fight opens in the frame of the change-over, small things and the net follow a millisecond a frame. What the hulls keep about "their" deck (`TAIL_AIRS`, `TAIL_TURNS`, `TAIL_GROWN`, `TAIL_CHAINS`) is swapped while the next deck is made (`tailHullKeeps`): a new field of theirs that is told apart by deck goes in that list.

**Doorways on the net** are laid by `tailNavDoors(W)` once the net is whole. Before, they were laid while the rows were still being made, and written over.

**Before you change anything here:** `plans 300`, `same 40`, `build 1,2,3,4 "" 0` (also: a hand gets to every use, and loads stand clear at both ends), `danger`, `keeper`, `play 31,choir 31,lamp`, `arrive 5,crank`; look with `views OUT 1,hauler 1,hauler,strippers`.

**Time.** A frame may take `WORLD`'s budget plus its last step, so no step should be over 3 ms: `slices 31,choir` names the long ones. While you wait, `tailNear(run, deck, true)` works `TAILB.hurry` ms a frame.

**Weak.** The lockup's neighbours still share 26 to 27% of their floor, the most of all. A `breach` hardly looks torn. The first step on a deck costs 4 to 8 ms, nearly all of it the game's own first fight step. The gangways outside are bare: nothing ever happens there. A person in a tale with a word the looks do not know (a nose that is not in `NOSES`) stops the making of that deck.

## Teller: the run, Bett, the tales, the rigs, who else is there, the asides

`js/55-tail-run.js` is the run (chart, sailing, air on the wrist, rigs in the hand, falling, coming home, letters, guests, saving). `js/56-tail-tales.js` is how a tale is told. All words and shapes are data in `content/tail/`: tales 1 to 6 in `tales.js`; 7 to 10, and everything that passes **between** the runs, in `tales-2.js`.

**Try it:** `index.html#place-tug`, or the row "The Scrap Tail" in the menu's parts. It keeps its own save when the game was not under way.
**Test it:** `node tools/tail-run.js` (all, about 8 minutes); one thing: `... tug | asides | rigs | company | talks | knots [tibb] | forty | quiet`; one truth: `... quiet locked`. `SEED=5` gives other ships, `MAPS=1` prints the floor of a deck where something cannot be reached.

### Facts I set
| fact | what |
|---|---|
| `tail.began` | you have spoken with Bett |
| `tail.<tale>.end`, `tail.<tale>.truth` | how a tale ended, and what was true. Tales: `prisoner quiet sixhundred sleep ration lampnine longbreath evenhand hindmost again ninth bottom` |
| `tail.cuts` | in how many ships you have found the clean cut (a number). Who made it is never said |
| `tail.pump` | which pump Bett got ("pump", "oldpump") |
| `tail.towed` | Bett has told who they towed for |
| `tail.bett` | "kind" or "hard": what you said to that |
| the rest (`tail.reth`, `tail.lampnine`, `tail.robbed`, `tail.rodhunt`, `tail.sleep.shame`, `tail.enemies`, `tail.bought`) | what comes of a tale later; see each tale's `after` |
I read `adrift.man`, `adrift.next`, `adrift.end`, `adrift.step`, and `boarding.man` when it is there. None of them has to be.

### Between the runs
| what | where | how to add |
|---|---|---|
| What Bett says when you come home: one new thing a run, about what you did, or the next of their own story. None twice; some ask you something and remember the answer (`K.said`) | `TAIL_BETT`, `TAIL_BETT_ON` (tales-2) | a row `[id, when(K, L, D), lines, asks]` or `[id, from which run, lines, asks]` |
| People you have met, once more, in a wreck with no tale and nobody in it | `TAIL_FACES`, `TAIL_FACE_AT` (tales-2) | `{ who, when(K), hail, talk(K) }`, and where they are and what they are busy with: `id(L)` builds it and gives back `{ x, z, face, acts }` or `{ seat, arms, acts }` |
| The ledge and the strokes on the wall | `LEDGE`, `tailMarksShow` (tales-2) | one thing for each tale, `[words(e), shape]` |
| The pages of the Count and what Bett makes of them: a step every other run at most. **What the power is for and who had it cut is never said**: that is the owner's to decide | `TAIL_PAGES`, `TAIL_COUNT_TALK` (55) | |
| Signs: small scenes with a reason (`sign`, `when(K, run)`), one to a ship, before all others. `sign: 2` goes before `sign: 1` | asides.js, "signs" | see `shade0` |

Kept in the save for it: `K.deeds` (killed, kits, forced), `K.log` ("h" home, "f" fell), `K.last` (also `did`, `air`, `killed`, `company`), `K.met`, `K.said`, `K.shade` and `K.behind` (signs seen), `K.past` (the wreck where you did most: tale "again" is made of it).

### A new tale, in one page
```js
addTale("id", {
  hull: "crank", ship: "Dray", name: "...", job: "what Bett wants there", radio: "heard at the chart", radioBack: "the same, when it comes round again",
  truths: { a: {}, b: {} },                      // one is drawn for each ship. Everything below may ask T.is("a")
  want: { rooms: [9, 13], decks: [1, 1], company: ["nobody"] },
  beats: [                                       // what must be seen, and where. Say the ROLE of a room (or kinds), never a room
    { id: "bread", room: ["side", "rest"], after: "pegs", size: [1.9, 1.1], build: (L, T) => { ... } },
    // after: further in than that one; apart: not in the same room as; floor: true (free on all sides); who: true (a person stands here)
  ],
  people: [{ id: "orm", beat: "wheel", who: "orm", x: 0, z: 1, face: Math.PI / 2, when: T => true, talk: ormTalk }],   // who: a name in FOLK; ormTalk(T) gives { start, nodes }
  notes: [["bread", "what you know, in your own words"]],
  ends: { told: { say: "You told Orm, and he let go of the wheel." }, cut: { say: "..." } },   // one line, for the Count
  after: [{ id: "...", runs: 2, until: 5, when: e => e.end === "told", letter: ["Orm", ["...", "..."]] }],  // e: { end, truth, mind }. Or guest: { who, name, lines }, bett: [lines], fact: [name, value]
  moved(T, r) { ... },                           // it comes round again unfinished: what has changed
  // seldom needed: may(K) (not on the chart before this is so), truthOf(K) (which truth, from what you did), make(seed, wish) (a plan of its own; no `hull` then)
});
```
1. **L** is a corner with its own metres: x along the back (0 in the middle), y up, z out to you. `L.box`, `L.see(id, x, y, z, label, words)` (look, and know it), `L.use`, `L.tape`, `L.mover`, `L.lamp`, and the props in `TAILPROP` (56).
2. **T**: `T.is(truth)`, `T.know(id)`, `T.learn(id)`, `T.mind` (numbers of this ship, saved), `T.back`, `T.end(end)`, `T.say(who, words)`.
3. A talk is made when it opens. What can change **during** it must be a getter: `get come() { return T.mind.trust > 1 ? {...} : {...}; }`.
4. Give at least two clues for each truth, in different rooms, and put nothing that is needed on the last one. Warn before a choice that cannot be taken back.
5. Things done on a ship: `tailDone(key, true)`. Built again, it must look as it was left.
6. Names: look first whether `FOLK.<id>` and a function of that name exist already (a second Ilse once took the place of the one in Berth Row).
7. Write its ways in `WAYS` in `tools/tail-run.js`: each end with each truth. The test says which are missing.

### Knots: what a plain wreck is about (`content/tail/knots.js`, the engine at the end of 56)
A plain wreck gets one **tie**: a person you may meet on several wrecks (`addKnotFolk`, eight of them: tibb osla renko nour kolb dunya olen ziv) and something that was left in this one (`addKnotFind`, twelve: coat gifts bench beans sign roster radio wall bunk board school post), which have to do with each other in a way that is written by hand (`addKnotTie`, 32). Each half is a small thing to find out and to decide by itself. Neither says what the two say together (`both`). There is no line with a gap in it that is filled in: only names are put in.
- **Five places in a ship**: `first` and `heart` (the find), `trace` (the person has been here), `thing` (belongs to both), `folk` (the person). The tie writes the words of first, heart and thing. The same coat, bench or board so means something else each time (`form`).
- **Three decisions**: with the thing (`ends` of the find: look first, and a moment later you may act), with the person (`deal`, once for good), between the two (`opts` of the tie: `[what you say, key, [answer], what comes of it, need(E)]`; E is what you have already decided in this ship).
- **What comes of it**: `{ bett | letter | radio | gift, runs }` comes to the tug like a tale's; `next: [words]` is what that person says first the next time you meet.
- **Which one**: `tailKnotPick` takes the tie whose person and whose thing you have not met for the longest time. None comes back before all have been had. Kept in `K.knots` (`seen`, `folk`, `finds`, `log`).
- **A new tie** for people and things that are there: one `addKnotTie`. A new person: looks in FOLK, `trace`, `place` with a `pose` and something to do, four openings, three questions, a deal. `node tools/tail-run.js knots NAME` plays every choice of it.
- Wrecks where people live, and those where somebody you know waits, have no tie: they are the story there.

### The two of the water works (`content/tail/tales-3.js`)
`ninth` (Old Measure) and `bottom` (Deep Enough). `bottom` uses the hull's real water: the great basin is full when you come (`run.done["water:0"] = 0`), any wheel sends it on, and what lies in it is built on the floor of the basin (`bottomSpot`). One turn: knee-deep; two: dry, and then the low ways are full.

### Small, middle, big
`c.size` on the chart (from `tailSizeOf`) goes into the wish. Bett says what kind of trip it is (`TAIL_TRIP`), and the ship is drawn smaller or bigger on the card.

### Tools
- `node tools/tail-run.js forty`: forty runs on one save, off the chart, and what each was about. `SEED=3` is another player.
- `node tools/tail-run.js pics OUTDIR tibb+coat:folk ninth:brisa face:rusk`: two pictures of any place of any story (`SEED`, `HULL`, `SIZE`, `AFTER` seconds).

### An aside, a rig, company
- `addAside(id, { rooms, size: [w, d], floor, hulls, not, build(L, K) })`: three to eight things that tell one small thing by themselves, one line at most. Things to do or take: `look`, `take` at the top of asides.js. None comes back until the whole deck has been seen.
- `addRig(id, { name, say, uses, empty, make(box), go(), tick(dt), ... })`: always a new thing to do, never a better number.
- `addCompany(id, { say, weight, place(P, r), folk(id, run), ready(W), tick(dt, W), home(run, fell) })`.

### What it costs
Laying down the dead was the one slow thing in 56 (35 ms in one step for a body that has fallen). It goes in slices now: `tailLay` is a generator, `tailLayTick` gives it 1.6 ms of a frame. The plan of a ship (`tailRunMake`, 10 to 50 ms a try, up to 12 tries) is drawn ahead on the tug, one try every half second and only while you stand still (`tailAhead`); the click at the table takes 1 to 4 ms.

## The radio in the morning (27 Dec)
Before all this, "Start" and "Start over" play the opening film (`js/36d-opening.js`, its ships in `js/36e-opening-ships.js`; `openingBegin(done)`, `OPENING.off = true` in tools goes straight on). The shots stand in CLEAR.md, row 0. The Concord is made in `content/ship.js` (`concordSteps`), the one that hung before the bar in drift-game (`18r-cutfleet.js`): a round city, two tilted rings (`CONCORD_RINGS`; only the film turns them, `concordSpin`), a dock with ships and the loading bay. From the cockpit you see `M.concord`, the same without its smallest boxes. The kinds of ships in the fleet (garden, hauler, wheel, spire, tanker, raft, whale, guard) are in `content/fleet-ships.js`: `fleetMesh(id)` one from near by, `fleetFar` a plain one for far off; the film and the crossing (73) use them. Distances: the Concord stands 88 km from the Holdfast in the film (`OPEN_CONCORD`), and small in the lane, because the trip is three days.

"Start" and "Start over" first show you leaning on your sink, both hands on its rim, before the small mirror full of steam. You may look round (not walk). Play the old radio on the ledge: your hand wipes the glass and the maker opens right there (`js/36c-morning.js`, WHO.page "radio"; `whoBegin(true)` skips the radio, for tools). You are in your night clothes and pick none; after the last question you straighten up and play goes on where you stand. First step: put your clothes on, at your locker (step `dress`, 15-quest); your door stays shut until then. Picking clothes is for later, at the tall mirror ("Fix your hair and clothes").
- **The song** is the one recording in the game: `content/music/kitchen-hum.mp3` (sem's), made to sound like a small old set by `tools/radio-song.sh` (`kitchen-hum-radio.mp3`, the one the game loads), played by `js/36b-radio.js`. It goes round without a join (one exact lap, `RADIO_LAP`; how: `tools/radio-song.sh`) until you put the radio out or leave Berth Row; clear in your own rooms and at your open door, soft under voices, faint down the hall.
- A page opened from a folder may not read its own files: the song is then played by a plain Audio element.
- Two mirrors can be on the screen at once now (08d). `BODY.lean` bends your trunk; the hand shape `rim` holds an edge.
- The sink moved to the west wall, beside the tall mirror; the toilet and the towel made room. `tools/radio.js` takes the pictures and checks it.
