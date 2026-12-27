# Skills: your moves change by how you use them

There are **no points and nothing to buy** (sem's choice, 24 Dec: plan B, "you become what you do"). You have ten moves. Each leans towards the way
you use it, and when it leans far enough it changes. A change is **a new thing you can do**, never a number.
Data and rules: `js/24a-moves.js`, the mixes `js/24b-mixes.js` (what they do: `js/62-mixes.js`). What the older skills do: `js/24-skills.js`; the new ones, and what counts: `js/61-changes.js`. Screen: `js/42-tree.js`,
`css/tree.css`. Test: `node tools/skills.js` (`--part 1|2|3` side by side, `--only id,id`).

## How a move changes
- Every use that matters leans one way (`lean(way)`). In a fight it is only counted; when the fight is over, what you did **most** grows (`leanRest`: 6, 5, 4 for the first
  three, a quarter for all else). What everybody does anyway, like a late dodge, has to be done more than others do it (`GROW.usual`). From behind, in talk and in space it
  leans at once; each use in space counts twice. So two players end up different: `node tools/habits.js` lays four of them side by side (they may share 0.30 at most).
- A **deed** (`js/60-deeds.js`, `node tools/deeds.js`) leans 3 at once, a third of that if it is not how you fight; a **dare**, once in a life, 2 (`DARES`).
- A yes is no deed: `Not yet` has to be earned in a fight (`fought` in `WAYS`).
- At **5** the move changes, at **14** it changes again the same way; a great skill at **36** for the whole move (`GROW`), once one of its ways has changed twice, and only after a deed done with that move.
- What is far enough grown (18) makes room for your next habit.
- One change for each quiet moment; the next waits for another place or another fight. When a fight begins you see the key of the newest once (`js/65-habit.js`).
- A small spark beside your breath, and a soft tick: that counted. After your first fights a line says which habit it is; later the skill screen does.
- **Mixes**: two ways of two moves, both at 8, make a skill of their own. There are 31.
- **No limit** to how many you get, about 90 in all. What you do decides, so two players end up different: bots that jumped, slid or threw had other skills
  after five fights.
- It never comes in the middle of a fight. A card says what changed and with which key; cut short by a talk, it comes again.
- In the skill screen you can **let one go**, free. That way must lean again from nothing; a mix you let go stays away.
- **You never see what you could get.** The screen shows only what is yours, and says at most which habit is growing, never into what.
- One great skill at a time sits on its key.
- An old thing (a relic) can be used up once, for one of your two strongest habits, or sold: used up it is worth one cell.
- Your past, a teacher and an old thing each give a push or a first change (`FIRST_STEP`, `TEACHERS`).
- An old save keeps its skills: they are put with the move they belong to (`skillsOld`).

## Four stages
| stage | changes | what it gives |
|---|---|---|
| **Nobody** | 0 | two dodges and you are out of breath |
| **Known** | 4 | a third breath; the slow moment lasts long enough to use |
| **Feared** | 10 | breath comes back while you move; people get out of your way |
| **Unbound** | 20 | a fourth breath |

## All of them
| move | what you do with it | first change | what it can become then |
|---|---|---|---|
| **Dodge** | dodge in the air | **A step on nothing**: Dodge in the air, once each time you leave the floor. | **And another**: Dodge in the air twice before you come down. |
|  | dodge past people, close by | **Through them**: Dodge straight through somebody. They stumble round, and you are behind them. | **Thanks for the cell**: Whoever you dodge through loses the cell out of their gun. They pull the trigger, and nothing comes. |
|  | dodge at the last instant | **Leave yourself behind**: Where you dodged from, something of you stays a moment. They shoot at that. | **Steam step**: Every dodge leaves a cloud where you were. |
| | *all of it* | **the great one** | **Storm**: The world almost stops, and the air holds you. Dodge as often as you like. Whoever you pass falls when time comes back. *Price:* Afterwards you stand there without a breath. |
| **Jump** | jump beside a wall | **Off the wall**: In the air beside a wall, jump again and you kick off it, as often as there is wall. | **The wall is a floor**: Jump at a wall and keep going forward: you run along it. |
|  | come down close to people | **Hammer**: Crouch in the air and you come straight down. Whoever is near falls, and shots go out. | **Down and up again**: Hit somebody with the Hammer and it throws you back up, ready for the next. A charge that begins in the air ends like it. |
|  | hit people while you are in the air | **Hang**: Aim or hold your breath in the air, and you hang there. With the Maul its pressure shot throws you on, for nothing. | **They keep you up**: Whoever you put down from the air lifts you again: up you go, with your breath back. The Maul carries you as long as you hold jump. |
| | *all of it* | **the great one** | **Meteor**: You go up to the roof, and come down on what you look at. The floor throws everybody. *Price:* Your gun is empty, and for a while your legs only walk. |
| **Run** | slide, run or charge into people | **Boots first**: Slide into somebody and you take their legs away. And nothing comes through the Gate's plate while you charge. | **Nothing stops you**: Run for a moment, and whoever stands in your way flies. The Gate's charge goes on to the next one, and its plate stays where you stop. |
|  | shoot heavy guns while you move | **Hands that know the way**: While you move, any gun loads in half the time. | **Behind the gun**: Run at them with a heavy gun, and shots from the front break on it as long as you have breath. |
|  | slide or cross a room under fire | **Load on the hip**: Start a slide and your gun is full again. | **Never get up**: Hold the slide and it does not end, costs no breath, and turns with you. |
| | *all of it* | **the great one** | **What wall?**: You run straight ahead through everything: crates, walls, people. Whoever is on the other side is thrown. *Price:* The wall hits back: it costs a mark of health, and both loads of the Gate. |
| **Crouch** | get close behind people | **Soft soles**: Run while you crouch. And nobody hears you, crouched or not. | **Light fingers**: From behind, a pocket is yours without a sound. So is the cell out of their gun. |
|  | stay unseen in the light, close to them | **Part of the wall**: Crouch and keep still for a moment. Their eyes go over you, even in the light. | **The wall walks**: You need not keep still any more. Creep, and still nobody sees you. |
|  | crouch behind something while they shoot | **Look round it**: Crouch behind something and you lean out by yourself: over it, or past its side. What hits you there does half. | **Stand like a post**: Crouch and stand still: shots from the front break on you, as long as you have breath. |
| | *all of it* | **the great one** | **The ship breathes out**: Every lamp dies and steam comes out of every plate. You see them all. They see nothing. *Price:* When it ends you cough it all out, and everybody hears where. |
| **Grab** | take two or more, one soon after another | **One after another**: The one you hold is out in a breath. Then you are at the back of the next one. | **Nobody too big**: You take the big ones too, and anybody who isn't looking at you, awake or not. |
|  | take people while the others see it | **Come here**: Take hold of anybody who is near enough, from the front, in the middle of it all. They stop the shots that were yours. | **A quiet word**: While you hold one of them, the others don't dare. Until you shoot. |
|  | take people and wake nobody | **Nobody to find**: Whoever you take goes into the steam. No body, no alarm. | **Nobody was here**: Take somebody and for a few seconds nobody sees you, not even those who are looking. |
| | *all of it* | **the great one** | **Every neck**: For a few seconds you go from one neck to the next, however far, however awake. Look at one and grab. *Price:* You did not breathe all that time. It is all gone. |
| **Shoot** | put people down from far off, or with one shot | **Marked**: Look at somebody for a moment and you go on seeing them, through walls and steam. Hold your breath and you see them all. | **From nowhere**: As long as nobody knows you are there, nobody hears you shoot. They see a man fall, and no more. |
|  | hit people behind things, or two at once | **Who's there?**: Your shots go through a crate or a thin wall, and find whoever leans on it. The Gate throws them as well, into each other. | **It finds the next**: The shot that puts somebody down turns, and finds the next one. |
|  | hit people just as they shoot | **Return to sender**: Shoot while they shoot at you, and their shots near your line fly back to who sent them. | **Light the fuse**: Hit somebody just before they shoot, and it all goes off in their hands. Who falls while you aim gives you your breath back. |
| | *all of it* | **the great one** | **The world stops**: Nothing moves but you. Set three marks. When you let go, they all land at once. *Price:* Your heart stops as well: it costs a mark of health. |
| **Throw** | throw things at people | **The iron**: A hook on a line. Throw it, call it back. It hits on both ways. | **On the line**: Hold the call: who it sits in comes to you; if it sits in a wall, you go to it. Dodge, and you change places with them. |
|  | make them look for you where you are not | **A borrowed voice**: Your voice comes from where you look. They go and see who is there. | **Goodnight**: Say it at a lamp. All the lamps round it go out for a while. |
|  | use steam, fire and light against them | **Your own steam**: Burst the bottle on your belt: a cloud to vanish in. Those who fought you must look for you again. | **As long as it flies**: While something you threw is in the air, everything but you goes slowly. |
| | *all of it* | **the great one** | **The room is mine**: Every shot in the air and every loose bolt on the floor comes and circles you. Shoot, and it all goes where you look. *Price:* You can only walk while it lasts, and your iron is gone for a while. |
| **Speak** | talk people round, and be good to them | **Read a face**: While you talk you see how somebody feels, and which words would move them. Your first wrong word is forgotten. | **A good name**: Who sees you do wrong keeps it to themselves, short of blood. People would rather like you. |
|  | haggle, bluff and lie | **Whose side are you on?**: In a fight, call from somebody's mouth. For a moment the others shoot at them. | **Up your sleeve**: The first time in a place that you are caught taking, your hands are empty before they look. |
|  | threaten, and let them put it down | **They saw that**: Put somebody down where the others can see it, and those near them step back and shoot late. | **No need to argue**: People who sell things have heard of you. Their first price is close to their last. |
| | *all of it* | **the great one** | **Enough**: One word stops a fight. Everybody lowers their weapon; whoever has seen blood lays it down for good. *Price:* It works once in a place. Hurt one of them in that quiet, and nobody there believes you again. |
| **Endure** | win when you are nearly gone | **Not yet**: Once in every fight, the blow that should end you doesn't. | **Wide awake**: On your last mark of health your breath never runs out and your hands load twice as fast. |
|  | put people down close by, face to face | **Give me that**: Whoever falls within your reach gives you a mark of health back. | **Didn't feel it**: And the next thing that hits you after that does nothing. |
|  | get away from them when it goes wrong | **A strip of cloth**: Crouch where nobody sees you for a few seconds, and you bind up one mark of health. | **Start over**: When they lose you, you have it all back: health, breath, and a full gun. |
| | *all of it* | **the great one** | **You don't feel a thing**: For five seconds nothing hurts you. Nothing at all. *Price:* Then you feel all of it, down to your last mark. |
| **Your ship** | dash just before a shot lands | **Last instant**: Dash just before a shot lands and all but you goes slow. |  |
|  | boost close along wrecks | **Slingshot**: Boost close along a wreck. Let go, and she is flung out faster than they can aim. |  |
|  | fly close past their shots | **Give it back**: Her coils catch what flies at you, then throw it at whoever sent it. |  |
| | *all of it* | **the great one** | **Dead in the dark**: You switch everything off. Their shots stop in the dark round you, wait, and go home. *Price:* She drifts, and for a while she has no power left. |


## The mixes
| name | made of | what it does |
|---|---|---|
| **Rain** | leap (aim), throw (at) | What you throw from the air comes down as three. (Not your knives: you have to pick those up.) |
| **The wall throws you** | leap (wall), run (into) | Kick off a wall into somebody, and they fly. |
| **From up there** | leap (wall), shoot (far) | Kick off a wall with a gun in your hand and all goes slow for a moment. Time enough to aim. |
| **No need for a floor** | leap (wall), dodge (air) | Every wall you kick off gives you a breath back. |
| **Out of the ceiling** | leap (down), grab (hide) | Come down on somebody who doesn't know you are there, and they are out before you stand. Nobody hears it. |
| **All that iron** | leap (down), run (heavy) | Come down with a heavy gun in your arms, and whoever stands close goes over. |
| **Up off them** | leap (aim), grab (row) | Jump while you hold somebody: they go down, and you go up. Higher than you ever could. |
| **Already behind you** | dodge (close), grab (row) | Dodge up to somebody and you can take hold of them, whatever they see or do. |
| **Dust in the eyes** | dodge (close), throw (steam) | Whoever you dodge past sees nothing for a while. |
| **Your turn** | dodge (late), shoot (answer) | Dodge at the last instant and shoot: every shot round you turns and goes home. |
| **Not up here** | dodge (air), shoot (answer) | Dodge in the air, and the shots close to you go back where they came from. |
| **Under all of it** | run (slide), shoot (through) | Shoot while you slide and you take their legs. Plates and shields don't help them. |
| **Brakes on fire** | run (slide), throw (steam) | Where you begin a slide, a cloud stays behind. |
| **Something in the steam** | run (into), throw (steam) | Run into somebody out of a cloud, and they don't get up. |
| **Head count** | shoot (far), crouch (behind) | Come into a room where nobody knows you are there, and press once (voice key). Until the fight is over you see every one of them, through walls and steam. |
| **One takes the next** | run (into), endure (close) | Put somebody down close by, and whoever stands next to them stumbles. |
| **They feel it in their teeth** | run (heavy), speak (threat) | Shoot a heavy gun close to people, and they lose what they were aiming at. |
| **Nobody threw that** | crouch (behind), throw (at) | What you throw at somebody who doesn't know you are there puts them out at once. |
| **Somebody else's feet** | crouch (behind), throw (fool) | While nobody is after you, what they hear of you they hear somewhere else: where you look. |
| **You work here** | crouch (light), speak (kind) | Walk, don't run, and they take much longer to see that you shouldn't be here. |
| **Wait for it** | crouch (cover), shoot (answer) | Sit behind something for a moment. With your next shot everything goes slow. |
| **Their gun does it too** | grab (open), shoot (through) | While you hold somebody with a gun, yours never runs empty. |
| **Something in their coat** | grab (open), throw (steam) | Throw somebody you hold, and a flash goes off among the others. |
| **Sit with them a while** | grab (hide), endure (hide) | Put somebody out with nobody noticing, and you get a mark of health back. |
| **Nothing left to lose** | endure (low), dodge (late) | On your last mark of health, dodging costs no breath. |
| **The last one counts** | endure (low), shoot (far) | The last round in your gun goes through everybody in its way, and hits like four. |
| **Lie there** | endure (low), speak (lies) | On your last mark, crouch and don't move: they believe you are done, and look away. Once in a fight. |
| **Good warm steam** | endure (hide), throw (steam) | Stay in a cloud where nobody sees you, and you get a mark of health and all your breath back. |
| **They went that way** | speak (lies), throw (fool) | Whoever loses you is sure they saw you go the other way. |
| **She moves like you** | ship (late), dodge (late) | Dash with her just before a shot lands: it costs nothing, and she can do it again at once. |
| **She drinks it** | ship (fire), endure (low) | When her coils are full of their shots, a bit of her closes up again. |

## Kinds of weapon (js/24d-kinds.js, js/64b-kinds.js)
Every weapon teaches its whole kind as well as itself (`lean("kinds.pistols")` beside `lean("arms.tack")`, the same amounts). What a kind brings works with each weapon in it, also
with one you never held before, so a new gun is never strange. Steps: 6, 14, 23 (`KINDSTEP`). Relics and what you throw belong to no kind. A new gun must be put in a kind (`tools/skills.js` says so if not).
An older save gets its kinds from what it learned of each weapon, at most up to the second step.

| kind | first | second | third |
|---|---|---|---|
| **handguns** (tack, clerk, warrant, elder, skip, hush) | **Before they blink**: Take a handgun in your hand in the middle of a fight, and time slows. Then it needs a rest. | **Step and shoot**: Right after a dodge, your first round goes to the head of whoever is nearest to where you look. | **One for everybody**: Hit somebody else than the last time, and the round is back in the gun. |
| **fast guns** (sparrow, stitch, gyre) | **It breathes for you**: Dodge or slide while you shoot, and it costs no breath. | **Button by button**: Keep hitting somebody and they come apart: first the plate they hold, then the cell out of their gun. | **Still warm**: Put somebody down, and for three seconds the gun doesn't use a single round. |
| **rifles** (rasp, marcher, dray) | **The red one goes first**: The first round after you load bursts where it hits. | **When you are sure**: Aim for a moment before you shoot, and whoever you hit goes over, plate or not. | **It loads against your back**: Take your other gun in your hand. When you come back to the rifle, it is full. |
| **sniper rifles** (needle, longhand, widow, anvil) | **Nothing in the way**: While you aim, you see whoever stands in front of you, through walls and steam. | **Gone before it lands**: Shoot while you crouch, and for two seconds nobody can find you. | **Not a miss**: A round that hits a wall comes off it, and finds whoever is near. |
| **shotguns** (gate, broom, thresher) | **Powder in their eyes**: Whoever stands close before you when you shoot sees nothing for a moment. | **Thumb and shell**: While you run or slide, shells go in by themselves. | **One lump**: Crouch, and it shoots one lump of lead. It goes far, and throws over whoever it hits. |
| **heavy weapons** (maul, lob, torch, arc, tie) | **Get off me**: Whoever comes too close while you shoot gets the whole thing in the chest, and goes over. | **What a relief**: Put it away for something lighter, and for four seconds dodges and slides cost no breath. | **The last of it**: When it runs empty it lets go of everything at once: all of them near you go over, and their shots go out. |
| **hand weapons** (knife, baton, hammer, iron) | **One long step**: Strike at somebody who is just too far away, and you are there. | **Swat**: Your blow knocks shots out of the air. | **Your other hand**: Every blow that lands puts rounds in the gun at your belt. |

## The weapons (js/24c-hands.js, js/63-hands.js, js/64-plain-hands.js)
A weapon you use a lot changes in your hands. Each has its own count (`arms.tack`), fed by every hit and a little by every shot, with the same limits a fight and a place. Its skills come one after another, at 5, 13, 22. They have a road of their own on the screen: a row for each weapon.

| weapon | first | then | last |
|---|---|---|---|
| **The Tack** | **Two for one**: Pull once, and it shoots twice. The second one costs nothing. | **It was always there**: Take the Tack in your hand and it is ready at once, and full. | **Between the eyes**: Hit a head, and the round is back in the gun. |
| **The Maul** | **It doesn't kick any more**: Walk or stand, and the Maul stays where you hold it. | **Keep it turning**: The wheel turns before you pull. No waiting for the first shot. | **Riveted**: Keep hitting somebody, and they are nailed where they stand. |
| **The Gate** | **Shells between your fingers**: Put somebody down with it, and one load is back in. | **Everybody out**: Whoever the blast touches from close by goes over, plate or not. | **The floor kicks back**: Shoot at your feet and you fly. |
| **The Needle** | **Quiet lungs**: You hold your breath for twice as long. | **Your hands do it by themselves**: Crouch, and the next needle is in twice as fast. | **What wall?**: It goes through a wall as well, into who stands behind it. |
| **The Clerk** | **Out of the sleeve**: The first round after you take it in your hand hits like four. | **Excuse me**: Nobody hears it who isn't standing next to it. |  |
| **The Warrant** | **Stop right there**: Hit somebody's legs, and they go down on them. | **You never look down**: Every dodge puts four rounds back in it. |  |
| **The Elder** | **Your other hand on the hammer**: Hold the trigger, and all six go before anybody has said a word. | **The last word**: The sixth round throws whoever it hits, and the others forget what they were aiming at. |  |
| **The Sparrow** | **On the wing**: In the air it never runs empty. | **Keep your heads down**: Shoot past people, and they don't dare to shoot back. |  |
| **The Stitch** | **Sewing on the run**: While you run or slide, every round goes straight. | **Pull the thread back**: Put somebody down with it, and half the box is full again. |  |
| **The Marcher** | **All in step**: All three rounds in one person, and they go over. | **Don't stop now**: When two of the three hit, the next three come at once. |  |
| **The Dray** | **And whoever is behind you**: The round goes through the first one, into the next. | **Feet in the deck**: Crouch, and it doesn't kick at all. |  |
| **The Broom** | **Two at a time**: You load two shells for every one. | **Sweep and step**: Dodge, and the next shell is in. No pumping. |  |
| **The Thresher** | **Back. Back. Back**: Every blast pushes them a step away from you. | **Chaff**: The shot sweeps theirs out of the air. |  |
| **The Longhand** | **Underlined**: Whoever you hit, you go on seeing, through walls and steam. | **Full stop**: Hit a head, and the round is back and the next one goes at once. |  |
| **The Widow** | **Between two heartbeats**: Look through the glass, and time slows as long as you have breath. | **Who was with them?**: Put somebody down, and the next round is in at once. |  |
| **The Anvil** | **There is no cover**: It goes through walls. | **Everybody felt that**: Whoever stands near the one you hit goes over as well. |  |
| **The Skip** | **It knows the room**: The balls jump on and on, off nearly twice as many walls. | **It comes looking**: Off a wall, a ball turns to whoever is nearest. |  |
| **The Hush** | **One breath, three needles**: It shoots as fast as you can press. | **Only sleeping**: Whoever never knew and falls to it: the others walk past them. |  |
| **The Lob** | **Ride it**: Your own burst throws you higher, and you get all your breath back. | **And little ones**: Where it bursts, three small ones burst after it. |  |
| **The Gyre** | **It remembers**: Stand still, and the wheel keeps what you gave it. | **Somebody has to stop it**: Where your rush on the wheel ends, everybody near goes over. |  |
| **The Tie** | **Pull yourself**: The line in a wall and the other button: you fly to it. | **Untied**: Whoever it pulls loses the cell out of their gun. |  |
| **The Rasp** | **It stays down**: Look along it and it doesn't climb at all. From the hip only half. | **Red hot**: The last rounds in the box set people alight. |  |
| **The Torch** | **Nothing gets through**: While it burns, their shots burn up in front of you. | **It jumps over**: Whoever burns sets fire to who stands next to them. |  |
| **The Arc** | **Dead fingers**: Whoever it touches can't shoot for a while. | **All the way round**: Let it leap to three or more, and the load comes back to you. |  |
| **The Echo** | **It hears more**: It swallows shots that pass much further from you. | **Listen to this**: Give back four or more at once, and all goes slow. |  |
| **The Swap** | **That was not where I was**: Whoever you change places with sees nothing for a while. | **And back again**: Put somebody down soon after, and the shot was free. |  |
| **The Still** | **Room to breathe**: Stand where things stand still, and your breath is full. | **And them too**: Let go, and the people who hang there fly along. |  |
| **The Knife** | **It knows the way home**: Throw it, and a moment later it is back in your hand. | **Through the ribs**: Stab whoever reels, and the one nearest to them reels too. |  |
| **The Baton** | **Pass it on**: Touch one, and whoever stands close reels as well. | **Come on, then**: You can hold it up much longer before a blow lands. |  |
| **The Breaker** | **Let it swing**: Your blow goes all the way round you. | **The deck remembers**: Every blow shakes the floor, not only one from the air. |  |
| **The Iron** | **I'll take that**: Hook somebody, and the cell comes out of their gun. | **Come here. No, there**: Who you hook flies past you, into whoever is in the way. |  |
| **The Flash** | **Now**: It goes off the moment it touches anything. | **Take my hand**: You can take hold of anybody who is blind, from any side. |  |
| **The Kettle** | **Let it boil**: The cloud is wider, and stays much longer. | **Not for them**: In your cloud it is too hot for whoever is after you. |  |
| **The Magnet** | **Everything loose**: It pulls the cells out of the guns near it. | **And out again**: When it stops, all it drank flies back at them. |  |
| **The Limpet** | **Mind your feet**: Lying there, it goes off by itself when one of them comes close. | **Gather round**: Just before it bursts, it pulls everybody to it. |  |

A page with all of it, made from the tables: `node tools/overview.js OUT.html`.

## Trying them (js/47b-tryskills.js)
"Try the skills" on the start menu, and K in the test room: every skill in a list by move, mix and kind of weapon. **Try it now** begins at once with that skill, what it grew from,
the weapon and the people it needs (`TRY_HOW`; a skill that is not in it gets one shooter, a weapon's three who stand still). N and B: the next and the one before. Or switch on any set and
begin with those. The ship's are tried in the space fight, those of talk in the Well. All of it is lent (`tryLend`, `tryGiveBack`): your own skills and the save are never touched. A new skill comes in
the list by itself; give it a line in `TRY_HOW` if it needs something round it. Test: `node tools/tryskills.js` (`--part 1|2|3` side by side).

## In the world (js/45-ties.js)
- The first card comes when you have said yes to Hob: what your past made of you.
- People notice your stage and say so. Words weigh more, a threat most of all. Feared: a guard steps aside once, and the last of a crew lays the gun down.

## Not made yet
Deeds nobody notices yet: a lie that travels, a secret, a lie found out, a body hidden.
