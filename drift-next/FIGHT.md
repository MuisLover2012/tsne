# Fighting in Drift: one page

## The loop
See them first. Choose: slip past, take one quietly, or open up. In the open: **read the sign, move through the gap, answer.** A fight is a string
of small choices (which way, now or later, spend the dodge or keep it), and what you did stays: who fell, who ran, who heard it.
Your three limits: **health** (5 marks, they do not grow back in a fight), **breath** (3 marks, each dodge or slide takes one, they come back in under a
second each), and **what is in the gun** (you see it on the gun).

## Danger you can read
- **Guns are guns** (24 Dec, sem: "like Cyberpunk, instead of these large bullets"). Rounds fly 46 m a second as thin lines of light, crack past your ear and take a
  quarter to a third of a mark each; a part-lost mark comes back after 3.6 s of peace. You do not dodge a round by eye: you break their **aim**. It starts poor, grows
  while they see you (`f.sure`), and goes when you leave their sight, dodge, slide or run. Numbers: `ROUNDN`, `SHAPES`, `FOE_KINDS[..].sure`. What a slam sends over the
  floor (leap it) and the hot scrap that leaders fling are still slow. The **ship** fights keep their bullet hell.
- Before every blow the body winds up and a sound rises, never under half a second. A gun comes up with a click and a small light, about 0.4 s before it fires.
- Whoever you can't see must give a sign first: a mark at the edge of the picture on that side, a sound, and a longer wind-up.
- At most two of them attack at the same time (three when four or more are awake and they push). After a heavy blow the attacker is open for a full second.
- A blow costs one mark and gives you 0.8 s in which nothing else can hurt you (after a round: 0.07 s).

## Moves everybody has (weak at first)
| move | key | what it does | in the end |
|---|---|---|---|
| dodge | Q, or double-tap a side | 1.9 m in a quarter of a second; for its first part nothing touches you | twice in a row, in the air, through people |
| slide | C while running | under chest-high shots, keeps your speed | knocks legs away, never has to end |
| leap | Space | over gaps, crates and shin-high shots | off walls, twice |
| the slow moment | dodge at the last instant | the world runs at a fifth, you do not | longer, and shots you brush past come along with you |

A dodge or leap pressed up to 0.15 s too early still counts; a gun or a load asked for while you take another gun comes after it (js/66b-asked.js; `tools/feel.js`).

**Your legs in a fight** (`QUICK_LEGS` in 08, `fightLegs` in 20): while somebody is after you, or your gun is up or was fired in the last 4 s, you walk 2.9 m/s (else
1.9), run 5.0 (3.7) and start and stop three times as hard. Everywhere else you walk as calmly as before. `BODY.pace` counts it out, so hands, eyes and ears see a walk.

## People who are no enemies (`js/69d-folk.js`), test `tools/law.js --only folk`
Where people live, 1, 2 or 3 (or a click, with a weapon in your hand or nothing there to use) draws what you own, the same key puts it away; a talk or a guard who stops you does too. Shots and blows
hit everybody in every place, never a child. `personReact(p, why, o)` asks their temper (26) what they do: freeze, shout, tell, flee or fight (`folkFight`: the same person with a
bar). Two hits, three for the brave, or one to the head: down. They breathe, and are back a minute later, or at once when the story needs them. Guards shot at fight.
**Guns are rare**: of the watch on the big ship two have one, the rest batons (`watchbat`, 44); town guards come with bars, a gun only when they want you most.

## Six ways to play
(How the guns are meant. The skills no longer follow these six: they follow your moves, see `SKILLS.md`.)

| who | gun | the quirk (an ability, not a number) | at the start | at the end |
|---|---|---|---|---|
| **Runner** | the Tack, light pistol | a hit **gives the dodge back**: dodge, shoot, dodge, shoot; shoots in the air and mid-dodge | one dodge, one shot, eight in the gun | never touches the floor; every hit is a step, and the last shot of the cell goes through everything in line |
| **Rammer** | the Maul, drum gun | its **push moves you**: firing in a slide or in the air drives you backwards, the pressure shot throws you off your feet, over gaps, away from a blow | slow on foot, long wind-up | flies on its own recoil, lands like a hammer, stands braced and moves along with the stream |
| **Steamer** | hands, a hook | unseen in steam and shadow: grabs, holds as a shield, throws | only from behind, only alone | cuts a pipe to make the steam, pulls from above, goes from one to the next inside one cloud |
| **Slow hand** | the Needle, single long shot | the slow moment comes by **holding your breath** with the shot ready; a shot in the slow moment turns theirs round | one shot, then you are open | the world stops when you want, three marks, one trigger |
| **Breacher** | the Gate, short scatter gun | its blast **sweeps shots out of the air** and opens doors; a charge ends in it | two loads, long reload | goes in through the wall, reloads by hitting |
| **Trickster** | thrown things, wire, a borrowed voice | nothing is thrown away: whatever you throw can be **called back**, and hits both ways | one knife | the room fights for you: lamps, valves, magnets, and their own shots |

Guns can be mixed; a skill changes how one of these moves, never how hard it hits.

## What is in the game now (stage 2)
**Guns** (`GUNS`, js/21): Tack, Maul, **Gate** (two loads; its blast sweeps shots away; right button: a charge that fires by itself into whoever you
run into, and that hit pays for the next load) and **Needle** (one shot through everybody in its line and through plates; right button: hold your breath
and time slows while you have any; a head, or two in one line, gives the needle back).
**Hiding** (js/23): what counts is the light on you, crouching, how far, whether you move, and where their head points. Head first, then the body, then a small mark;
then they come to look; only then they fight. Steps are heard: crouched 1.3 m, walking 4 m, running 9.5 m. They lose you, search where they last saw you, go back, and stay wary.
Who finds a body tells the others.
**The hold**: from behind (or while they reel) E takes them. They stop shots for you and you still shoot; E chokes (1.5 s), right button throws them into others, Q lets go.
**Skills** (js/24): seven ways with forks, four stages, a great skill at the end of each. All of it is in SKILLS.md.

## The other weapons (js/43-arms.js) and foes (js/22-foes.js)
Nineteen more, each one idea; numbers are in its row of `GUNS`. Pistols: Skip (off walls), Hush (wakes nobody). Heavy: Lob (balls that also throw you), Gyre (winds up while you run). Long: Tie (a cord that pulls two together).
Automatic: Rasp (what shooters carry and drop; it climbs). Torch: a flamethrower. Arc (leaps on). Relics: Echo (what just misses you is yours), Swap (change places), Still (shots hang). Hand: Knife, Baton, Breaker, Iron. Thrown: Flash, Kettle, Magnet, Limpet.
Foes: warden (behind a plate), flay (two knives, leaps), drone (flies), drummer (Maul), breacher (Gate). Test: `tools/fight.js --arms` (each quirk), `--bots` (a bot must win with each; `BOTS="swap still"` for some).

## The plain guns (`js/43b-plain.js`), test `tools/plain.js`
Twelve that only shoot lead. Pistols: Clerk (small, quiet), Warrant (service pistol), Elder (revolver), Sparrow (machine pistol). Two hands: Stitch (submachine gun), Marcher (bursts of three), Dray (heavy, single), Broom (pump), Thresher (automatic shotgun), Longhand, Widow and Anvil (with a glass: `scope`).
Who carries them: watchman, trooper, sprayer, sweeper, marksman (one round after 1.9 s; the glass blinks first), captain. `foePlain(k)` picks one for the wrecks.
**Where light is allowed**: people of today make powder, brass and lead: a flash, sparks, a thin streak. Torch, Arc and Tie are ship tools: fire, sparks, a cable. Only the relics (Echo, Swap, Still; `rare: true`) give a light nobody understands. Tamo tells you so (`SHOP_SHINE`). A new gun keeps to this.

## Impact (js/46-impact.js) and the test room (js/47-testroom.js)
A hit holds only the one who is hit for a blink (`impactHold`); the world stops (30 to 60 ms, `impactStop`) for a heavy last hit, a very heavy one, or a blow on you. It throws bits, moves who is hit, jolts your eyes (less with "Head movement") and sounds deeper. A shot into steel gives sparks and a hole that cools, into a crate splinters of its colour; rounds of theirs do the same (`impactWall`).
How a fighter's body does what 22 decides (setting off, braking, turning, leaning, flinching, loading) and what your own gun gives back (`muzzleFire`, `feelPunch`, one line for each gun in `MUZ_KIND`) is in js/67-fightfeel.js. To see and measure it: `tools/fightlook.js`.
It hangs in `foeHurt`, `foeFall`, `fightHurt`; the fight's own numbers are as they were. New weapons get it by calling `foeHurt`.
"Try the skills" beside it: see SKILLS.md. "Test the fighting" on the start menu: `TRY_WHO` (who), `TRY_SET` (the rows). Test: `node tools/testroom.js`. Not there yet, and in the old game: crates and lamps that break, guards who take cover and call for help.

## Things that break (`js/48-break.js`, test `tools/break.js`)
- **Crates.** `raidCrate` (raid, big ship, wrecks) and the arena's crates end with `breakable(room, from, [x0, y0, z0, x1, y1, z1], colour)`: all boxes made since `from` are one unit. They stay part of the room and cost nothing while whole. A hit knocks the nearest strip off; at nothing left the crate is gone: its boxes get `gone` (`boxAgain` in 06 writes that on the card, `boxGone` takes it out of what is solid), the ways and shadows are looked at again, and frame and plates fly from where they were.
- Strength: 2.5 + 2.8 × size^0.667 (a metre crate: 6 Tack shots). Your weapons do their own `hurt`, the Breaker 9, a burst 4 × its hurt, the Gate's charge goes straight through. Their rounds do 0.4 each, so a crate is cover for a while, not for the whole fight.
- A crate holds (`crateHolds`) when something would be left hanging in the air or somebody sits on it. A crate on top comes down with the one under it.
- **Pieces** are a pool of 64 movers (`PLACE.scrap`); when all lie about, the oldest are used again.
- **Lamps** with a `face` go out when a shot of yours crosses it or a burst is near: `fail: "broken"`. `lightAt` follows, so you hide better there. Both make a noise that guards come to look at.
- A place that is opened again is whole again; nothing of it is saved. `BREAK.on = false` turns it off.

## Things and people that come apart (`js/68b-carve.js`, `68c-bodies.js`, `68d-things.js`), test `tools/apart.js [--pics DIR]`
- **Holes** (68b): `boxesCarve(list, c, r, s, edge, burn)` cuts a rough ball of cubes out of a list of boxes. A thing that is hit for the first time leaves the room's card and becomes a mover of its own (`intoMover`), at most `HOLES.most` boxes each; whole things cost nothing. Small cubes fly from a pool of their own (`PLACE.bits`, `bitFly`), only where there is a fight.
- **Things** (68d): in a place with a fight every `modelAt` model and `goodsRack` is breakable by itself, unless a use or a lamp is in it or it is in `THINGS_OFF`. Strength and the breaking itself are those of the crates (48).
- **Columns under pressure**: `pressureColumn(room, x, z, height)` in a content file. `COLUMN`: 13 hurt, 1.15 s of hissing, then it blows (reach 3.7 m, hurts everybody, you too). Three in the arena, two in the raid's hold. Keep them out of lanes: tools/fight.js runs along z 14, squad.js through the middle.
- **Pipes** (`pipe`) that are shot leak steam for a while (`LEAKS`).
- **Bodies** (68c): each hit counts by its force (`gibForce`, pellets of one shot together). Weak: holes. Strong: the arm, leg or head it met comes off; very strong or a burst: only pieces. Whoever lives on without an arm shoots half as well and walks slower (`gibArmed`). Blunt tools, and people who yield or are held, leave bodies whole; drones have their own way. A new weapon needs nothing. `f.p.gib` = what is gone; `gibWhole` puts it back.
- **Setting** "Bodies": Come apart / Stay whole (`SET.gore`).
- Nothing of it is saved: a place that is opened again is whole.

## Rounds and fire (`js/49b-rounds.js`), the squad (`js/49-squad.js`), test `tools/squad.js`
- `roundChance` says how often a round finds you, `roundNew` where it goes, `foeShotStep` (22) flies it in steps of 15 cm. `ROUNDS.on = false`: they never hit.
- Right button on the Tack and the Rasp looks along the gun: narrower picture, a sixth of the spread, a slower walk (`sight`, `gunSight`).
- The Torch throws 85 lumps of fire a second (`flameNew`); they roll along what they meet, light the floor (`floorFire`) and set people alight (`fireOn`). `torchLick`
  is who it hurts: a cone of 6 m, straight through plates after a second. While you hold it shooters keep 8 m away.
- **The squad**: whoever is awake shares where you were last seen. Jobs: `pin` (keeps you down), `flank` (goes round), `rush` (blades and bars). Shooters stand behind
  crates, duck between bursts, move after three, and shoot from the hip on the way. Hide and they dig you out: one keeps shooting at the spot, one goes round, then all
  come. Lose them for long enough and they spread out and search. Every call (`CALLS`) is said by the one who does it, as he does it, so listening pays.
- **A way back** (`squadSpots`, `foeLose` in 23): they only see you if they look your way, near enough for the light. Your own shot gives you away. Out of sight for 2.6 s
  and 4 m from where they last saw you, they search; they stay wary, and a second sighting goes quicker.
- **They get to act**: whoever first sees you answers at once; the warden and the hauler run in with the plate aside (`BLOWS.ram`, `plough`): dodge it, then shoot the open side.
- **Staying put costs** (`ROUNDS.stood`): on one spot rounds find you up to 1.75 times as often; moving, under half as often.
- **Push and rest** (`squadBeat`): 5 to 7 s of pressure, called out, then about 3 s in which they load and you can go.
- Whoever shoots from outside your view always gives the sign first.
- **The end** (`js/67b-fightend.js`): the last one down gives a quiet sound, your breath and the part-lost mark. Pockets hold a cell each, four at most.
- Average bot, 25 Dec, Tack, Warrant and Rasp against small groups: moving and dodging 89%, behind a crate 77%, standing still 63%; against seven 80, 33 and 0%.

## Controller (js/14d-pad.js)
One layout everywhere: A talk (`padTalks`: a person in front of you, nobody after you) or jump, View what you carry, B crouch (while you run: slide), X use or reload, Y the second thing or the next weapon, LB dodge, RB iron, LT aim, RT
shoot, click the left stick to run. Words that name a button write `{A}`, `{LB}`, `{VIEW}` and go through `padSay`, which knows Xbox, PlayStation and
Nintendo names. The Controls page of the menus lists them all (`CONTROLS`): change it there when a button changes. Test: `tools/pad.js`.
