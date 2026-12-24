# The Scrap Tail: dead ships you go into, never twice the same (24 Dec)

> sem: "...ending up in a part of the fleet where there are a bunch of dead ships and wreckages after the first quest ends. I want you to come up with a system
> to create abandoned space stations and ships that allow us to do dungeon hopping, with a bit of almost roguelike generation to keep the runs interesting, but to
> have certain storylines and interesting things to differ themselves, so not like Oblivion where it is copy and paste."

A dead ship keeps the speed of the fleet, so the dead drift along behind the living: thousands of hulls in a long tail. No planets, no aliens, no ghosts. Voice: quiet, tired, practical.

## The one idea: a story picks its ship, and the ship is built round it
Oblivion made rooms and put things in them. Here a **tale** (written by hand) comes first. It says what happened, who is still there, which rooms it needs and in what order you
find things out. The generator makes a ship that tells it: a new layout, a new way in, another truth, other trouble. So chance decides *where, how and which*; a hand decided *what and why*.

Six layers, each drawn from a seed. Two runs that share one layer differ in the other five.
1. **Hull**: seven kinds, each with its own plan shape, rooms, colours, and ONE thing you do nowhere else (below). You know which you are in from any single picture.
2. **Tale**: a hand-written storyline with beats, people, a choice, and results that last. Tied to its hull. Each has 2 or 3 **truths**: what really happened is drawn, and the clues change with it.
3. **Plan**: rooms and doors, made from loops and locks (below).
4. **Trouble**: what is wrong with this ship now (thin air, dead dark, live deck, burst mains, seized doors...). It changes how you move, not a number.
5. **Company**: who is here now (strippers who cut up hulls, holdouts who live here, a rival salvager, nobody at all). Some runs have no fight. That must be fine, and scary.
6. **Asides**: tiny hand-made scenes with no quest: a table set for six, boots by a door. A deck of them; none comes back until all have been seen.

**Never copy and paste, as rules the tests check:** no aside, set piece or loose line twice in a save until its deck is used up; no room kind twice on one deck (corridors and holds may, furnished
differently); no hull or trouble twice in a row; a tale once told is never told again (what comes back is what came OF it).

## Hulls
| id | what | plan shape | the thing you do only here |
|---|---|---|---|
| `hauler` | cargo ship | one long spine, great holds left and right, bridge and engine at the ends | **cargo on rails**: push a hanging crate along its rail: cover that moves, a plug, a bridge, a hammer |
| `crank` | ship that made its power by hand | a ring round the wheel hall | **the cranks**: a turn gives light and one minute of power to ONE section you choose; the rest goes dark |
| `choir` | ship of the Choir | long halls one after another, side cells, everything carries sound | **the pipes**: air pipes that sound a note when you open them and hide your steps; silence is a danger |
| `green` | garden ship | winding, overgrown, wet, many small loops | **grown over**: the only air you can breathe for free; growth hides you, blocks doors, and burns |
| `lockup` | guard cutter with cells | strict, mirrored, gates in rows | **the gate board**: from a booth you set which gates stand open: always as many shut as open |
| `lamp` | a waystation: a small station with a market | a hub with arms and a ring | **two bands** hold two arms; talk, trade, or set them on each other |
| `cistern` | the fleet's old water works, a station | a drum round the great tank, or two wings, or an eight | **the water**: sluice wheels send one measure of water round three basins: full lifts and blocks, knee-deep slows and is loud, empty opens the low way |

## Plan: loops and locks
A ship is not a corridor and not a tree. Start from the way in; make a **big loop** through the goal; hang 1 or 2 smaller loops and a few dead ends with something in them.
A lock (shut bulkhead, dead door, gate) always has its opener (key, spare spark, crank, a person, a crawlway) somewhere you can reach before it, never the room next door, and never only one way: every
lock on the way to the goal has a second answer (crawl, noise and force, or a find). The end of the big loop opens a **short way back** to the lock you came in by.
Tension goes calm, hint, first trouble, rest, heart, way out under pressure. 9 to 14 rooms on a deck; 1 to 3 decks, with a lift or a crossing where the next deck is made behind a shut door (js/17-world.js).

## A run
The tug **Marrow** is your home here: Bett's old salvage tug (one small hand-made place). Bett hauled your dead ship in after the opening: "First scrap that ever talked back."
On her chart table lie three hulls the dish has found. Of each you see: its shape, the last thing its radio said, one trouble, how far out. Choose, she pushes off, you see the hull grow in the
lock's window; the lock opens on the wreck. No loading, no menu between.
- **Air** is the clock: a tank with minutes, not seconds. You see it on the wrist. Rooms that still hold air stop it. Bottles and green decks fill it. Out of air: slow, dark, then you fall.
- **Finds**: a dead salvager's kit gives a choice of 1 out of 2 or 3 **rigs** for this run only; each is something new you can DO (never +10%). At the tug one can be kept for good, for a price in parts.
- **You fall**: Bett winds you in on the line. What you found in this run is gone, the hull drifts off; what you KNOW stays. If its tale wasn't finished it turns up again, moved on: something happened since.
- **You come back**: parts (for the Marrow and your own ship), cells, a thing with a story, somebody saved. What you did comes aboard: people move into the tug or the Well, letters, a price, an enemy.
- **Reaches**: Near, Middle, Far. Farther: bigger, stranger, more truths open. A reach opens by tales told, not by fights won.

## The thread through all of them: "cut clean"
In every hull there is one place where the main feed was cut. Not torn: cut, clean, from outside, with the same tool. The ships of the Tail did not just die; somebody took them off the count so that others could
have their share (power is a fixed budget in this world). Each finished tale gives one page of the **Count**. Who ordered it, and what the power went to, stays open (sem decides). Never settle whether fusion works.

## Tales, first set (the writer may sharpen all of it; truths are drawn by seed)
1. **The Long Quiet** (`hauler`, the *Marro Tan*). Bett wants a coolant pump. The crew didn't die: they shut themselves in aft with a stolen fuel rod. One is left, Isa, on one recycler. *Truths*: she stayed out of loyalty / she locked the others out / there are two of them and one is hiding from the other. *Choice*: bring her out, keep her secret, take the rod.
2. **Six Hundred Turns** (`crank`, the *Dray*). A crew turned the wheel in shifts to keep one berth warm. Somebody still turns it. *Truths*: the berth holds the owner's child, grown old / it is empty and he knows / it is empty and he does not. *Choice*: tell him, take his place a while, cut the wheel.
3. **The Order of Sleep** (`choir`, the *Low Voice*). When the air ran short they drew lots for who would lie down first, and sang the others through it. The list was tampered with. *Truths*: who did it, and for whom. One singer is alive and thinks you are the next name.
4. **Ration Day** (`green`, the *Oma Reth*). A garden ship that reported 90 mouths and fed 400. They cut themselves loose on purpose? A gardener lives who believes the fleet is dead, and asks you if it is. What you answer is what comes of it.
5. **Nobody's Prisoner** (`lockup`, the *Straight Edge*). The cells are open and the guards are locked in. A voice on the speaker says he is a guard, another in cell 6 says so too. *The liar is drawn*; the evidence (boots, a tally, a scar in a report, who knows the horn) lets you know. The game never says if you were right until later.
6. **The Fair at Lamp Nine** (`lamp`). Tables set for a feast, all of it left within one hour. Two bands of strippers split it. *Truths*: a false alarm for a theft / a true alarm nobody believed / they were called away by someone who paid. One came back every year to lay the table.

## Who owns what (three, all at the same time; edit only your own files)
| who | files | job |
|---|---|---|
| **Maker** | `js/51-tail-plan.js`, `js/52-tail-build.js`, `js/53-tail-trouble.js`, `tools/tail.js` | the generator: seeds, plan, locks, building any plan into a place that plays, decks, foes and nav, the troubles, air; and the tests that prove 1000s of seeds sound |
| **Yards** | `content/tail/hulls.js`, `content/tail/rooms-*.js`, `content/tail/tug.js`, `js/54-tail-sights.js`, `js/57-tail-lamp.js`, `js/59-tail-water.js` | the seven hulls: rooms, set pieces, look, light, the one thing of each hull; the tug Marrow; the hulls seen from the lock window |
| **Teller** | `js/55-tail-run.js`, `js/56-tail-tales.js`, `content/tail/tales.js`, `content/tail/asides.js`, `content/tail/rigs.js`, `tools/tail-run.js` | tales and their truths, people and talks, asides' texts, the run (chart, air on the wrist, finds, falling, coming home), what comes of it |

`js/50-tail.js` is the contract between the three (made by the overseer; ask before changing what is there, adding is fine). Files of other teams: not at all, unless it is one line you cannot do without; then list it in your
report under "hooks" (another team is changing those files right now on another branch, so each such line is a cost).
Notes: a section with your name in `NOTES-5.md`. Global names all start with `tail`, `TAIL` or `Tail`. Nobody commits.
