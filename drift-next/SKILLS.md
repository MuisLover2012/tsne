# Skills: from nobody to unbound

Names in the game (24 Dec, sem wanted clearer paths): Talker = Talking, Steamer = Sneaking, Runner = Quick pistol, Rammer = Heavy gun, Breacher = Shotgun and shield, Pilot = Flying, Trickster = Tricks, Slow hand = Sniper. A spark is called a skill point.

A skill is **a new thing you can do**. Never a number: no "10 per cent more". Data and effects: `js/24-skills.js`; the screen: `js/42-tree.js` and
`css/tree.css`; test: `node tools/skills.js` (each skill is used, and has to do what it says).

## What was wrong before
- In the story you never got a point: only fights gave them, and the first hour has no fight.
- K did nothing outside a fight. The skill page was squeezed into a strip with one word on a line.
- There was nothing to choose. Every point bought anything, so everybody ended the same.
- Nothing for people who talk or steal. Skills were saved with the settings, so a new game began with the old ones.
- Some did not do what they said: the iron named the wrong key, and somebody you held slipped free when a friend woke.

## Four stages
You get stronger by **how many skills you have**, and each stage changes how you move.

| stage | skills | what changes |
|---|---|---|
| **Nobody** | 0 | two dodges and you are out of breath; the slow moment is over at once |
| **Known** | 4 | a third breath; the slow moment lasts long enough to use |
| **Feared** | 9 | breath comes back while you move; the great skills open |
| **Unbound** | 15 | a fourth breath; every fork you shut opens again |

## The rules
- **Seven ways**, and the ship's own (Pilot). In each: three forks, then one great skill.
- **A fork is a choice.** Take one side and the other shuts, until you are Unbound, or until a teacher shows it to you.
- **Order**: one of the first fork, then one of the second, and so on. The line skills need the iron itself.
- **Bridges** join two ways. Two skills in both, and you may learn it.
- **A great skill** breaks the rules of the game, and always takes something back. One key (T) uses it; with more than one you choose which sits there.
- **Your past** gives the first step: hauler Boots first, fallen house Read a face, guard Behind the plate, thief Light fingers, choir Hang, tinker The iron.
- **Letting go** costs cells: 3, 6, 9, 14 for a great one, 6 for a bridge. Not what others hang on, and not what your past or a teacher gave you.

## What gives a spark (a point)
- **Doing**: every way counts its own deeds (hits just after a dodge, people taken from behind, people talked round). The first ones come soon, the later ones slowly.
- **Daring**, once each: take somebody who never knew; end a fight without a scratch; end one on your last mark; let one of them stop a shot that was yours; throw one
  into another; three late dodges in one fight; three in one place and nobody wakes; talk somebody round; a pocket nobody notices; live through the night they took him.
- **People** show you a move for a few cells, no spark needed: Hale at the well (Runner), the hauler at the docks (Rammer), Kesh in the bar (Talker). You pick one of two.
- **Old things**: something from before the ship, held against your chest instead of sold.

## All of them
| way | first fork (Nobody) | second fork | third fork | the great one (from Feared), and its price |
|---|---|---|---|---|
| **Talker**<br>Most doors open from the inside. You only need somebody to want it. | **Read a face**: While you talk with somebody you see how they feel, and which words would move them.<br>*or* **Light fingers**: From behind, while nobody watches your hands, a pocket is yours without a sound. | **Never mind that**: The first wrong word to anybody is forgotten. They go on listening.<br>*or* **Empty hands**: From behind you slip the cell out of their gun. They pull the trigger, and nothing comes. | **A good name**: Who sees you do wrong keeps it to themselves, short of blood. People would rather like you.<br>*or* **Up your sleeve**: The first time in a place that you are caught taking, your hands are empty before they look. | **Enough**: One word stops a fight. Everybody lowers their weapon; whoever has seen blood lays it down for good.<br>*Price:* It works once in a place. Hurt one of them in that quiet, and nobody there believes you again. |
| **Steamer**<br>Nobody was here. They will say so themselves. | **Soft soles**: Run, and nobody hears you.<br>*or* **Your own steam**: Burst the bottle on your belt: a cloud to vanish in. Those who fought you must look for you again. | **Part of the wall**: Crouch and keep still for a moment. Their eyes go over you, even in the light.<br>*or* **Nobody too big**: You take the big ones too, and anybody who isn't looking at you, awake or not. | **One after another**: The one you hold is out in a breath. Then you are at the back of the next one.<br>*or* **Nobody to find**: Whoever you put down goes into the steam. No body, no alarm. | **The ship breathes out**: Every lamp dies and steam comes out of every plate. You see them all. They see nothing.<br>*Price:* When it ends you cough it all out, and everybody hears where. |
| **Runner**<br>You are never where the shot is. | **A step on nothing**: Dodge in the air, once each time you leave the floor.<br>*or* **Off the wall**: In the air beside a wall, leap again and you kick off it, as often as there is wall. | **Load on the hip**: Start a slide and your gun is full again.<br>*or* **Through them**: Dodge straight through somebody. They stumble round, and you are behind them. | **Leave yourself behind**: Where you dodged from, something of you stays a moment. They shoot at that.<br>*or* **Never get up**: Hold the slide and it does not end, costs no breath, and turns with you. | **Storm**: The world almost stops, and the air holds you. Dodge as often as you like. Whoever you pass falls when time comes back.<br>*Price:* Afterwards you stand there without a breath. |
| **Rammer**<br>Your weight is the weapon. The gun is there to throw it. | **Boots first**: Slide into somebody and you take their legs away.<br>*or* **Hammer**: Crouch in the air and you come straight down. Whoever is near falls, and shots go out. | **Stand like a post**: Crouch and stand still: shots from the front break on you, as long as you have breath.<br>*or* **Push off the air**: In the air the Maul's pressure shot is free and ready again, once each time you leave the floor. | **Ride the pressure**: Hold leap in the air with the Maul, and it carries you as long as it has rivets.<br>*or* **Nothing stops you**: Run for a moment, and whoever stands in your way flies. | **Meteor**: You go up to the roof, and come down on what you look at. The floor throws everybody.<br>*Price:* Your gun is empty, and for a while your legs only walk. |
| **Breacher**<br>There is always a way in. You bring it with you. | **Behind the plate**: Nothing comes through the plate while you charge.<br>*or* **Skittles**: Whoever you blast from close by flies, and takes the next one down too. | **Return to sender**: Shots the Gate sweeps out of the air fly back to who sent them.<br>*or* **All of them**: Your charge does not stop at the first one. It ends where the row ends. | **It stays there**: Where your charge ends the plate stays standing without you, for a while. No shot comes past it.<br>*or* **Who's there?**: Your blast comes out on the other side of a crate or a thin wall, and so does whoever leaned on it. | **What wall?**: You run straight ahead through everything: crates, walls, people. Whoever is on the other side is thrown.<br>*Price:* The wall hits back: it costs a mark of health, and both loads. |
| **Trickster**<br>You don't fight them. You arrange for it. | **The iron**: Throw it, call it back. It hits on both ways.<br>*or* **A borrowed voice**: Your voice comes from where you look. They go and see who is there. | **On the line**: Hold the call: the one it sits in comes to you. If it sits in a wall, you go to it.<br>*or* **Whose side are you on?**: In a fight, call from somebody's mouth. For a moment the others shoot at them. | **Change places**: Dodge while your iron sits in somebody: you stand where they stood, and they stand in what was coming at you.<br>*or* **Goodnight**: Say it at a lamp. All the lamps round it go out for a while. | **The room is mine**: Every shot in the air and every loose bolt on the floor comes and circles you. Shoot, and it all goes where you look.<br>*Price:* You can only walk while it lasts, and your iron is gone for a while. |
| **Slow hand**<br>One breath, one shot. Time can wait for it. | **Hear their hearts**: Hold your breath and you see everybody who breathes, through walls and steam.<br>*or* **Hang**: Hold your breath in the air and you hang there. | **Turned round**: Shoot with your breath held, and their shots near your line fly back to who sent them.<br>*or* **Between two heartbeats**: When somebody falls while you hold your breath, you have all of it again. The next shot too. | **It finds the next**: The needle does not stop at a wall behind them. It turns, and finds the next one, and the next.<br>*or* **Light the fuse**: Hit somebody while their weapon glows, and it all goes off in their hands. | **The world stops**: Nothing moves but you. Set three marks. When you let go, they all land at once.<br>*Price:* Your heart stops as well: it costs a mark of health. |

**Bridges**
- **Steam step** (Steamer and Runner): Every dodge leaves a cloud where you were.
- **A quiet word** (Talker and Steamer): While you hold one of them, the others don't dare. Until you shoot.
- **Through the roof** (Rammer and Breacher): Charge out of the air, and where it ends you come down like the Hammer.
- **As long as it flies** (Slow hand and Trickster): While your iron is in the air, everything but you goes slowly.

**Pilot** (no forks, earned in the ship): see `js/32-pilot.js`: blink, throw, sling.

## The screen
A body of light, and the ways grow out of the part they belong to: the mouth and hands, the legs, the chest, the head. Open steps are lit, yours burn, the shut side is
red and struck out. Beside it a small moving scene shows the skill you look at. Learning: the light runs out of your chest to the plate, and the other side breaks off.
Keys: K, arrows, E learns, F lets go. Mouse, pad and thumbs too. "Try them all" is only in the arena.

## In the world (js/45-ties.js)
- **The first spark** comes when you have said yes to Hob, once he is out of the way, with "Press K". Another for a kindness.
- **People notice your stage**: somebody in the Row, the Well, the bar and the docks says so, once each stage. Words weigh more, a threat most of all.
- **Feared**: guards take their time to come over, and one steps aside once (the lane guards like you less for it). The last shooter of a crew you took apart lays the gun down.
- **Talker**: Read a face also marks the right move on the shop screen; Never mind that forgives the first wrong one there; Up your sleeve leaves nothing to tell the guards.

## Not made yet
More than three teachers.

## What comes next (24 Dec): you become what you do
sem chose plan B out of four (`/mnt/project-files/drift/progression/`, the document "Drift: four ways to grow"): no points; do something great and
it changes you. Which kind of skills it gives (crafts, moves that change, or who you are) is still sem's choice. What is the same for each is built:
- `js/60-deeds.js`: the game sends notes about all that matters (`deedNote`), and the table `GREAT_DEEDS` reads them. A deed counts once in a place
  and three times in all, only when somebody could have hurt, caught or refused you, and never in the test room or with all skills lent.
- Yours are the fact `deeds` in the ledger, so they are saved. `onDeed(fn)` tells whoever gives something for it; until then nothing is shown.
- `node tools/deeds.js` does every deed once and looks whether the game notices. A bot that wins three plain fights gets two or three deeds.
- Not noticed yet: a lie that travels, a secret, a job done with words only, a lie found out, a body hidden, a gadget of the Scrap Tail that saves you.
