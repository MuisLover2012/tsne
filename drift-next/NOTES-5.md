# Notes of the Scrap Tail's three makers (append your own section)

## Yards: the hulls, their rooms, the tug, what is behind the glass
**Files.** `content/tail/hulls.js` (six skins, shared parts), `rooms-hauler/crank/choir/green/lockup/lamp.js`, `tug.js`, `js/54-tail-sights.js`, `tools/tail-yard.js` (rooms one by one on one sheet: `node tools/tail-yard.js OUT.png g-tree:3 l-cells:1`, `--list green`, `@tug`).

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

**Weak.** `tools/check.js` is not clean. Faults on one deck of each hull: choir 376, lockup 485, crank 631, hauler 721, lamp 904, green 5296 (there mostly leaves counted as floating). Most of the rest are small overlaps of one colour and wall things 5 to 14 mm off the wall; 17 to 51 a deck are "walk", probably locked doors, NOT looked into. The tug has some left too (drum, door frames, wheel). A whole deck has 18 to 47 lamps with a shadow (at most 3 to 5 in one room); what is in view at once was not counted. Nothing was tried with living foes in the scene, and fire was only seen to burn one clump, not to spread. Small rooms drop their second pieces; now and then one room of a deck is a plain one.

## Maker: the plan, the building, the troubles
**Files.** `js/51-tail-plan.js` (pure data, runs in node), `js/52-tail-build.js` (a plan becomes a place), `js/53-tail-trouble.js` (air and what is wrong), `tools/tail.js` (tests and pictures; its head lists the commands).

**Use.** `run = tailRunMake(seed, wish)`; wish may hold `hull, tale, troubles, company, decks, reach`. Same seed, same run (as long as the lists of hulls and tales are the same: new content changes what an old seed gives). `tailFill(run)`, `tailNear(run, deck)` makes it ahead, `tailGo(run, deck)` goes there. What is done lies in `run.done` (`door:ID`, `put:ID`), so a save holds it.

**Plan.** Ways and rooms by hull shape, loops, then locks with their key always on the near side and never the only answer (force, a crawlway round, a cell). `tailFaults(D)` and `tailSolve(D)` prove a deck. Beats go to rooms they ask for, later beats farther in. `tailBig` + `tailStillWhole` find a real place with the builder's own measures (net 0.25 m, body 0.42 m) and hand it on as `put.place`; when a beat fits nowhere the decks are laid anew, nine times at most. Change the measures in both files or in none.

**Build.** In a room use only `K.along`, `K.spot`, `K.clear` + `K.take`: they keep every door, every scene and every find reachable. `K.anywhere()` gives a free square you can walk to, `K.near(put)` asks if you can come to one. Keys, bottles, loot that a room has shut in are moved just before they are laid down. `tailMust` (hulls.js) may push a scene aside for a big thing, but no longer lose it.

**State.** `TAIL.W` the deck you are in (`plan, rooms, kits, doors, power, uses, movers, ticks`), `TAIL.at` the room, `TAIL.air` the breath (head of 53). `W.live` is not a trouble's: the live deck uses `W.shocks`, burst mains `W.jets`, holes `W.holes`, cold `W.ice` and `W.warm`.

**Troubles.** thin (doors left open drain rooms), dark (breakers; not on the crank ship, which has her own dark), live (hums 0.85 s, then strikes), burst (hisses 0.8 s; low, or shut the valve), seized (crank by hand), leak (gusts; behind something or low), cold (ice, stoves). Two at most, never a pair named in `not`. A new one: `addTrouble`, see the end of 50.

**Before you change anything here:** `plans 300`, `build 1,2,3,4 "" 0`, `play 31,choir 31,lamp`.

**Weak.** The lockup is the least varied (neighbours share 41% of their floor). A `breach` (an open way that was cut) hardly looks torn. Locks opened by a person are not laid by the plan. The first frame on a deck can hang: 21 ms in the middle, 74 ms at worst on a machine without a GPU, most of it `tailLay` in 55. A person in a tale with a word the looks do not know (a nose that is not in `NOSES`) stops the making of that deck again and again.

## Teller: the run, Bett, the tales, the rigs, who else is there, the asides

`js/55-tail-run.js` is the run (chart, sailing, air on the wrist, rigs in the hand, falling, coming home, letters, guests, saving). `js/56-tail-tales.js` is how a tale is told. All words and shapes are data in `content/tail/`.

**Try it:** `index.html#place-tug`, or the row "The Scrap Tail" in the menu's parts. It keeps its own save when the game was not under way.
**Test it:** `node tools/tail-run.js` (all, about 3 minutes); one thing: `... tug | asides | rigs | company | talks | quiet`; one truth: `... quiet locked`. `SEED=5` gives other ships, `MAPS=1` prints the floor of a deck where something cannot be reached.

### Facts I set
| fact | what |
|---|---|
| `tail.began` | you have spoken with Bett |
| `tail.<tale>.end`, `tail.<tale>.truth` | how a tale ended, and what was true. Tales: `prisoner quiet sixhundred sleep ration lampnine` |
| `tail.cuts` | in how many ships you have found the clean cut (a number). Who made it is never said |
| `tail.pump` | which pump Bett got ("pump", "oldpump") |
| `tail.towed` | Bett has told who they towed for |
| `tail.bett` | "kind" or "hard": what you said to that |
| the rest (`tail.reth`, `tail.lampnine`, `tail.robbed`, `tail.rodhunt`, `tail.sleep.shame`, `tail.enemies`) | what comes of a tale later; see each tale's `after` |
I read `adrift.man`, `adrift.next`, `adrift.end`, `adrift.step`, and `boarding.man` when it is there. None of them has to be.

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
  back(T) { ... },                               // it comes round again unfinished: what has changed
});
```
1. **L** is a corner with its own metres: x along the back (0 in the middle), y up, z out to you. `L.box`, `L.see(id, x, y, z, label, words)` (look, and know it), `L.use`, `L.tape`, `L.mover`, `L.lamp`, and the props in `TAILPROP` (56).
2. **T**: `T.is(truth)`, `T.know(id)`, `T.learn(id)`, `T.mind` (numbers of this ship, saved), `T.back`, `T.end(end)`, `T.say(who, words)`.
3. A talk is made when it opens. What can change **during** it must be a getter: `get come() { return T.mind.trust > 1 ? {...} : {...}; }`.
4. Give at least two clues for each truth, in different rooms, and put nothing that is needed on the last one. Warn before a choice that cannot be taken back.
5. Things done on a ship: `tailDone(key, true)`. Built again, it must look as it was left.
6. Names: look first whether `FOLK.<id>` and a function of that name exist already (a second Ilse once took the place of the one in Berth Row).
7. Write its ways in `WAYS` in `tools/tail-run.js`: each end with each truth. The test says which are missing.

### An aside, a rig, company
- `addAside(id, { rooms, size: [w, d], floor, hulls, not, build(L, K) })`: three to eight things that tell one small thing by themselves, one line at most. Things to do or take: `look`, `take` at the top of asides.js. None comes back until the whole deck has been seen.
- `addRig(id, { name, say, uses, empty, make(box), go(), tick(dt), ... })`: always a new thing to do, never a better number.
- `addCompany(id, { say, weight, place(P, r), folk(id, run), ready(W), tick(dt, W), home(run, fell) })`.
