# Cutscenes: how to write one

**First read `ANIMATION.md`, the standard**: story moments play in first person in the game where they can; a cutscene
is the exception. Every scene passes `node drift-game/tools/acting.js NAME --check` (no clipping, real reach).

A cutscene is a short script of timed lines in plain text. The engine (`js/18m-cutscene.js`) reads it, puts the
people on the deck, moves the camera, and shows subtitles, fades, letterbox bars and title cards. The world stands
still while it plays and the HUD goes. Any key twice (or A, B or Menu twice on a pad) skips it.

Scenes live in `js/18n-scenes.js`, one `addScene(\`...\`)` each. Play one with `playScene("name")`, or open
`index.html#cut=name` (`#cut=name&t=12` starts 12 seconds in).

## The fast loop: write, check, look

```
node drift-game/tools/cutscene.js parcel              # timeline + warnings + a contact sheet, a frame a second
node drift-game/tools/cutscene.js parcel --at 4,9.5   # just these moments, also saved as big single frames
node drift-game/tools/cutscene.js parcel --every 0.5  # a denser sheet
node drift-game/tools/cutscene.js --file draft.scene  # a scene in a text file, before it goes into the game
node drift-game/tools/cutscene.js parcel --video      # plays it in real time to /tmp/cut-parcel.webm
node drift-game/tools/cutscene.js parcel --mp4 --size 1280x720   # every frame from the clock, 30 fps, with its sound, to /tmp/cut-parcel.mp4
node drift-game/tools/cutscene.js parcel --wav        # just the sound, to /tmp/cut-parcel.wav
node drift-game/tools/cutscene.js --list
```

Everything on screen comes from the scene clock alone, so any moment is drawn exactly as the game would show it.
Pictures go to `/tmp/cut-NAME-sheet.png` and `/tmp/cut-NAME-<time>.png` (`--out DIR` to change that). Each sheet
frame is labelled with its time, the camera shot and who is speaking.

**Work in this order:** write the script, run the tool, fix every error and warning, look at the sheet, then use
`--at` on the moments that look wrong. Read the timeline it prints: it shows when every line really starts and
ends. Warnings it gives:
- someone walks through a wall or a prop (give their walk more points: `to A, B, C`)
- the camera is inside a wall (the camera already slides toward its subject; move the shot)
- someone speaks off screen or behind a wall (a reaction shot is fine; otherwise frame the speaker)
- a line is too fast to read (more than 18 letters a second: give it `for` more seconds)
- two people stand inside each other

`smoke.js` plays the demo scene through and checks it has no warnings.

## A whole scene

```
scene parcel "A parcel for the courier"
cast you  = you  at 7.9 20.5 face W name "Courier"
cast pell = pell at 1.95 25.6 face E pose sit
cast dace = dace at 5.6 19.6 face S pose cross
mark meet 3.8 23.6
hide guards

0     fade in 1.5
0     bars on 0
0     title "Drift" "a parcel for the courier" for 3.4
0     cam at 3.6 23.4 h .68 look you
0.4   you walk to 5.3 21.3, meet speed 1.1
3.7   dace face you over .5
3.6   cam medium dace left over 1
4.4   say dace "Courier. Pell's been waiting since second shift."
>0.1  cam two you pell over 1.2
      pell walk to you
>     say pell "You're the one who runs to the Loading Bay?"
>0.1  cam over pell you
      say you "If the fare's right."
...
+1.2  fade out 1.6
>     end
```

## The header

| line | what it does |
|---|---|
| `scene NAME "Title"` | the scene's name (used by `playScene`) and a title for the timeline |
| `cast ID = WHO [at PLACE] [face DIR] [pose POSE] [name "Shown"] [voice VOICE] [hidden] [armed] [up H]` | someone in the scene. WHO is `you`, `guard`, `heavy`, a market person (`pell`, `quay`, `dace`), or `look "{'suit':7,'hood':15}"` for anyone else (what they wear, as a person's `wear` in a level's `people`: see "How people look" in the README). A market person or you starts where they stand now unless `at` says otherwise. `name` is shown over their subtitles. |
| `cast ID = prop KIND [at X Y Z] [hidden]` | a thing in the scene, not a person: KIND is a model in `PROP_M` (`js/04-surfaces.js`), e.g. `package` (a brown wrapped package, tied with cord). It can be carried, put down and slid (below) |
| `mark NAME X Y [Z]` | a named place to walk to or point the camera at (Z: a height, in space) |
| `ambience deck` / `market` / `none` | the background sound (below): `deck` unless you say |
| `level ID` | the scene plays on another deck (a level in `content/levels/`, e.g. `runner`): it is built before the scene starts, and you're put back on your own deck when the scene (or its sequence) ends |
| `grade cold K` | the cold grade while the scene plays (K 0 to 1): steel grey-blue everywhere, but warm bright things (lamps, engine fire, bolts) keep their colour |
| `grade warm K` | a lamp-lit room's warm light (K 0 to 1, with or without `grade cold`): lit surfaces turn rose and amber, the deep shadows stay cold, and what a window shows stays as it is. It dies with the deck's lamps (`lights off`) |
| `music TUNE at X Y [vol V] [muffled]` | a band playing a tune from there (`TUNES` in `18o-cutsound`: `smoky`, a slow horn, keys, walking bass and brushes; `tired`, one slow horn alone; in a life scene it loops, see LIFE.md), placed and panned for the camera, a little quieter under speech. `ambience club` is a quieter deck hum with a crowd murmuring |
| `then NAME` | scene NAME plays straight after this one, so several scenes make one story. Skipping skips only the scene playing |
| `hide guards` / `hide people` / `hide all` | keep the deck's guards, or the market's people, out of the picture. People in the cast are always hidden from their normal life while the scene plays. |

When the scene ends, you and the market's people stay where the scene left them.

### Space

`place space` puts the scene out in the void, next to the station (as on a spacewalk). Places take a height too:
`mark eye 23 40 40`. Ships are cast with `cast ID = ship KIND at X Y Z [face DIR]`, where KIND is `runner` (small, cyan
engines), `hauler` (big, slow, amber) or `cutter` (red). A ship moves with
`fly to X Y Z[, X Y Z ...] [over S | speed N] [ease]`: it banks and pitches along the path and leaves an engine trail.
`cam follow SHIP` sits behind and above it (`up N`, `dist N`). The sound is a low hum, and each ship's engine gets
louder, pans and drops in pitch as it passes. `hide station` leaves the station out. Demo: `flyby`.

**The fleet and the Concord** (`js/18r-cutfleet.js`; the lore has no planets and no sun near, only far stars):
- `fleet [seed N] [clear R]`: old, patched hulls at every distance round the scene, with lit window rows, blinking pin
  lights and radiator fins, shuttles crawling between them, lights of ships too far to see, and dust streaking past a
  moving camera. Everything sits at its place in 3D, so it slides past with real parallax. No station and no sun. The
  way from 0 0 0 toward the Concord is kept clear (`clear`, 80 cells), so fly your ships along it.
- `concord at X Y Z [radius R]`: the Concord, the fleet's centre: two separate rings round a huge plated sphere lit
  from inside, and a huge dock. It also gives the light the ships are lit by. Put it thousands of cells off.
- Extra ship kinds: `deckship` (the runners' deck: a huge bow with a lit dock mouth a runner flies out of; the runner
  starts inside at about `-24 0 -4.8` with the deck ship at `0 0 0 face E`), `spacer` (the spacers' big wedge with its
  open deck), `raider` and `raider2` (Unchained arrowheads), and old hulls `hulkA`, `hulkB`, `hulkC` to place near the
  camera by hand.

**Fights** (`js/18s-cutfight.js`). Ships take three more cues:

| cue | what it does |
|---|---|
| `ID fire at SHIP [part P] [for D] [rate R] [speed V] [miss \| flak]` | bolts from ID's guns at SHIP (or at a part of it), R a second (5) for D seconds (1), flying V cells a second (140) and led onto where the target will be. About a third go wide unless `miss` (all go wide) or `flak` (each bursts near the target). A hit flashes and sprays sparks and chips; a muzzle flashes for each shot |
| `ID blast [part P] [size S] [off]` | a blast on ID (at a part): a white flash, a fireball, a ring of fire, sparks, chips and burning pieces flying off, then smoke trailing from the wound and the fire flickering there. The part is burnt dark and its engines sputter out; `off` tears it loose to tumble away, burning |
| `ID dead [over D] [tumble DEG]` | its engines die over D seconds (1.2) with a sputter, its lights dim, and it starts to turn over slowly (8 degrees a second). Make it drift with a last `fly ... ease out` |

Parts are the ship's `spots` in `SHIPS` (18p); a part name matches every spot it starts: `part engine` is `engineL`,
`engineR` and `engineT` on the runner, `part gun` is `gunL` and `gunR`. Ships streak speed lines off their wing tips
when they go fast. Each shot cracks, each hit clangs, flak pops, a blast booms and rolls, a dying ship's engines whine
down; a ship's engine hum fades with its power. The opening's ambush, `opening2`, uses all of it.

## Times

Every other line is a cue. It starts with a time, or with none:

| time | starts |
|---|---|
| `12.5` | at 12.5 seconds |
| `+1.5` | 1.5 s after the line above **starts** |
| `>` | when the line above **ends** (a walk when they arrive, a `say` when its words are gone) |
| `>0.3` | 0.3 s after the line above ends |
| *(none)* | together with the line above |

Chaining with `>` and blank times is the easiest way to write a conversation: change one line's length and the rest
moves with it. Write cues in time order.

## Places and directions

- **PLACE**: `X Y` in cells (a cell is a floor tile; the deck's map is in `js/06-room.js`), a `mark`, a market spot
  (`stall restock sweep buy bench window door round1 round2 chatA chatB`), or someone in the cast (where they are at
  that moment). Join places with commas to make a path: `to 5.3 21.3, meet, 3 27`.
- **DIR**: a compass point (`N E S W NE SE SW NW`; north is up the map, toward row 0), degrees (`0` east, `90`
  south), or any PLACE to face toward it (`face 12.9 4.8` is a spot: two numbers).
- Useful spots in the market (x 1 to 7, y 16 to 31): the stall at `3.5 17.45`, the bench at `1.95 25.6`, the window at
  `5.5 28.9`, the door in at `7.5 20.5` from the corridor at `8.5 20.5`. The training room's console is at `1.35 7.5`.

## People

| cue | what they do |
|---|---|
| `ID at PLACE [face DIR]` | appear there at once |
| `ID walk to PLACE[, PLACE...] [speed S] [over D] [face DIR]` | walk the path (0.9 cells a second; `run` 2.5, `sneak` 0.55 crouched). The line lasts until they arrive. Walking **to someone** stops at talking distance (`dist` to change it, default 0.75). `face` turns them at the end. `back`: they step backward, facing the other way (backing off, thrown back); `ease stumble`: a beat to get going, fast, then slowing (a shove). |
| `ID run to ...` / `ID sneak to ...` | the same, running or crouched |
| `ID face DIR [over D]` | turn (0.35 s unless `over`) |
| `ID pose POSE [for D]` | hold a pose; with `for` they go back to the pose before afterwards. Walking puts them back to `idle`. |
| `ID hide` / `ID show` | take them out of the picture, or bring them in |
| `ID nod [for D]` / `ID tilt [right] [for D]` | a nod (yes), or the head tipped to one side (puzzled) |
| `ID loop POSE POSE [...] [every S] [bob B]` | round and round the poses, a step every S seconds (0.6), each easing in: playing an instrument (`hornA hornB`), a glass lifted now and then (`perch+bar perch+bar perch+drink perch+bar`). `bob` dips the head on every step, as if to the music. A `pose` or a walk ends it |
| `ID walk to ... hold POSE` | walk with the arms held in a pose instead of swinging (`hold package` carries something in both hands) |

**Things** (a `prop` in the cast):

| cue | what it does |
|---|---|
| `PROP with ID` | ID carries it: it stays between their hands, wherever they walk or turn (pose their arms to fit: `package`, `hug`) |
| `PROP down` | let go of it where it is now |
| `PROP slide to X Y Z [over D]` | it moves there, easing (set on a counter, pushed across a table). Z is its height: the bar top on the runners' deck is at about .47 |
| `PROP at X Y Z` / `show` / `hide` | put it somewhere at once, bring it in, take it out |

`up H` on the cast line stands someone H cells up, on a stage (a `riser` is 0.125 high). A look's `hand` gives them
something to hold whatever their pose: `glass`, `cig` (its tip burning; `smoke ID` curls smoke off it), `rag` (a glass
and a rag, for a barkeep), `brushes` (for drums) or `horn` (played at the lips, with the `hornA`/`hornB` arms).

**Poses**: `idle`, `sit`, `crouch`, `half` (half crouch), `aim`, `crouchAim`, `halfAim`, `jump`, `slide`, and the
gestures `wave` (the hand goes to and fro), `point`, `cross` (arms folded), `give` (hands out), `parcel` (holding a
sealed parcel out), `hips` (hands on hips), `shrug`, `explain` (one hand out, palm up), `think` (hand to the chin),
`hands` (hands up), `work` (hands busy at chest height), `hold` (something small held in both hands), `lift` (both hands out low, carrying), `bar` (forearms on a counter), `slump` (chin on a hand, elbow
on the counter), `reachBar` / `reachLow` (both hands out to something on a counter, or low), `package` (carrying a
box in both hands), `hug` (holding it to the chest), `nudge` (setting something down with one hand), `deal` (a handshake
across a bar: the right hand out). In a club: `drink` (on a stool, the glass at the lips), `table` (sitting, forearms on a low table), `lips`
/ `rest` (sitting, the hand at the lips or resting on the table), `polishA`/`polishB` (polishing a glass), and the
band's `keysA`/`keysB`, `hornA`/`hornB`, `bassA`/`bassB`, `drumA`/`drumB`, made to be looped. Gestures are arm positions in `ARM_POSES` in
`js/03-voxels.js`: a new one is one row there (left elbow, left hand, right elbow, right hand, each
`[across, forward, height]` in body voxels; the body is 54 voxels tall, the shoulders at 40, the hips at 24).

Pose changes ease over 0.3 s through in-between arm positions (`armPose` reads `"a~b~0.33"` as a third of the way
from a to b), so arms move instead of snapping. Sitting changes at once.

**Legs and arms apart**: `LEGS+ARMS` sets both, e.g. `perch+slump` (sitting on a bar stool, chin on hand). Legs are
`idle`, `sit` (on a bench or chair), `perch` (on a high stool: thighs level, feet on the rail), `crouch`, `half`. When
only the arms change (`perch+bar` to `perch+deal`) they ease; the seat stays put.

## Acting and touch

Holding, handing over, putting down, a hand on something, moods, reactions and looks have their own guide: **`ACTING.md`**
(`hold`, `take`, `give`, `put`, `push`, `touch`, `release`, `feel`, `react`, `look`, `glance`, `lean`). Check touches with
`node drift-game/tools/acting.js NAME --check`.

## Talking

`say ID "words" [for D]`: the line shows as a subtitle with their name above it, for about three words a second (at
least 1.6 s) unless `for` says otherwise. Use plain double quotes outside, and no double quotes inside the words.
Someone standing at rest moves their hands while they talk (`talkA` to `talkD` in `ARM_POSES`, a new one about every
0.9 s, easing in and back to rest at the end of the line). Someone holding a pose (arms folded, the parcel) keeps it.
Don't name a cast member after an option word (`h`, `for`, `over`, `dist`, ...).

## The camera

Each `cam` line is a **shot**. It cuts to the shot, or eases into it from the shot before with `over D` (and `ease
linear|in|out|inout`, `inout` by default). Shots follow the people in them as they move.

| shot | framing |
|---|---|
| `cam close ID [left]` | the face, from in front, slightly to the side (`left` for the other side) |
| `cam medium ID [left]` | waist up |
| `cam wide ID` | the whole body and some room around it |
| `cam over A B [left]` | over A's shoulder onto B's face: the conversation shot |
| `cam two A B [left]` | side on to both of them |
| `cam follow ID` | behind them as they walk |
| `cam orbit ID [radius R] [from DIR] [turn DEG]` | circling them, `turn` degrees a second (20) |
| `cam pov ID [look PLACE]` | through their eyes |
| `cam at PLACE [h H] look PLACE` / `face DIR` | a fixed camera; looking at someone keeps them in frame as they move |
| `cam shake [AMOUNT] [for D]` | a jolt over the current shot (1 is a hard hit) |

Any shot also takes `h H` (camera height in cells: eye height is 0.64, a person is 0.8 tall), `dist D` (how far
back), `zoom Z` (1 is the game's normal view, 1.4 is tighter), and `push S` (slide in toward the subject at S cells
a second). `close`, `medium` and `wide` frame the person as they faced **when the shot starts**: turn them first,
then cut. The camera never ends up inside a wall: it slides in toward its subject until it's clear.

Shot habits that read well in this game: open on a fixed `cam at` wide of the room; `over A B` and `over B A` for a
conversation, cutting on each new speaker; `close` for the line that matters; `two` when something passes between
two people. The deck is dark: favour people standing under lamps, and keep cameras within about 3 cells.

## Over the picture

| cue | what it does |
|---|---|
| `fade in D` / `fade out D [white]` | from or to black (or white). A scene that starts with `0 fade in` starts black. |
| `bars on [D]` / `bars off [D]` | the letterbox bars slide in or out (`bars on 0`: there at once) |
| `title "Big" "small line" [for D]` | a title card over the picture, fading in and out |
| `sfx NAME [vol V]` | a sound from the `SFX` table (`rustle`, `gear`, `parcel`, `hatch`, `swell`, `knock`, `alert`, `tink`, `clankL`, ...; listed when a name is wrong) |
| `emit EVENT` | tells the game's systems (`on(EVENT, ...)`), e.g. to start a quest step |
| `wait D` | nothing, for D seconds (for `>` chains) |
| `end` | the scene ends here (otherwise half a second after the last line) |

The game also emits `cutscene { name }` when one starts and `cutend { name, skipped }` when it ends.
`playScene(name, { done: skipped => ... })` calls back at the end.

## Sound

A scene's sound is worked out from its script (`js/18o-cutsound.js`), so you rarely write any:
- **Footsteps**: a heavy boot on a big resonant metal floor (`SFX.deck`, matched to a reference recording: a click,
  a dull thump and a low rumble that rings for half a second) for every step of a walk (louder running, soft
  sneaking), feet settling when they stop, a scuff on a sharp turn. People in armour or carrying a gun clink as they go.
- **Voices**: each line is babbled in short voiced blips, one per syllable, ringing like its vowel, pausing at commas
  and full stops and rising at a question. Voices: `high`, `mid`, `low`, `deep`, `muffled` (a face wrap), `radio`
  (through a helmet, with a click at the start). Defaults: you `mid`, Pell `high`, Quay `muffled`, Dace and guards
  `radio`, heavies `deep`. Change one with `voice` on the cast line.
- **Gear and cloth**: a rustle on every pose change (and a clink in armour); `parcel` crinkles; doors hiss and clunk
  open as people reach them; a title card swells.
- **Ambience**: the deck's hum, its vents breathing, lamp buzz and far knocks in the hull; `ambience market` adds a
  crowd murmuring and the odd clink of trade.
- **The room**: everything rings in a big metal-room echo, and is panned and quietened by where it happens as seen
  from the camera (more so behind a wall). The sound fades with the picture.

Anything else: `sfx NAME` at a time. New sounds are recipes in the `SFX` table (`02-audio`, the scene ones at the
top of `18o-cutsound`). Check levels with `--wav`.

## On the deck: hits, light, breaches, carries, hiding places

What a scene can do to the deck and its people beyond walking and talking (`js/18r-cutstage.js`). Like everything
else it is worked out from the clock, so any moment draws on its own. Demo: `opening3` (`index.html#cut=opening3`).

| cue | what it does |
|---|---|
| `hit [AMOUNT] [from DIR]` | a hit on the ship: a hard shake, a flash, and everyone standing is thrown away from DIR (a lurch that springs back). 1 is a heavy hit. Lasts 1.6 s for `>` |
| `lights red [over D]` | the deck's lamps stutter and die over D (1.6), and the red emergency light catches at their fittings, breathing slowly; the haze turns red and lit surfaces take the red light while deep shadow stays cold. `lights off` (no red), `lights on` (back to normal) |
| `lamp X Y [Z] [radius R] [power I] [warm\|cold\|red] [keep] [unseen] [stutter] [for D]` | a light of the scene's own: a practical you can see, or (`unseen`) a key light that only lights things, for a dark figure on a dark set. `stutter`: a tube knocked loose. It dies with the deck's lamps unless `keep`; a `red` one comes up with the emergency light |
| `air dark K [over D]` | how dark the air is where no lamp reaches (1: near black, and lamps and torches stand out hard against it; 0: the room's own light) |
| `boots X Y to X Y [over D] [every S]` | someone walks on the hull above, from here to there: each step thuds through the plates and shakes dust down |
| `blast X Y [Z] [size S]` | a charge goes off there: flash, fire, sparks, smoke rolling out, its light on the room (add `hit` to throw people) |
| `sparks X Y [Z] [for D]` | a broken panel in the wall at X Y: bursts of sparks laid out by the clock (a big first one, then a tiring sputter), smoke curling up, warm light flickering with each burst, a crackle |
| `breach X Y [for D] [from DIR]` | cutters on the far side (DIR: where they are; west or north unless told) run a white-hot point round the door at cell X Y for D seconds (5): sparks spray into the room, the cut glows and cools behind it. The door is held shut until then, and bursts open with a bang and rolling smoke |
| `door X Y open\|shut\|auto [over D]` | holds a deck door open or shut (or moves it), whoever stands near; `auto` gives it back to the people |
| `door closet open\|shut [over D]` | a closet's louvred door (a prop with a door, like `closet` in `PROP_M`) swings open on its hinge, or shut. People can step into a closet |
| `smoke X Y [Z] [for D] [haze]` / `smoke ID` | smoke rising: a thin wisp off ID's cigarette (it follows the hand), or at a place, or with `haze` the slow swathes that hang in a smoky room. It shows as much as the light where it is |

People and things:

| cue | what they do |
|---|---|
| `ID knock [to X Y]` | knocked out: they topple (the guards' fall), toward the place (backwards unless told), and lie limp (the feet stay where they stood) |
| `ID carry B [with C] [over D] [resist R]` | B is lifted over D from where they lie and carried: over ID's shoulder (the body-carry pose), or with C between them: C behind B's head, arms under the armpits, ID in front with a hand under each knee, B sagging between and weakly resisting (R 0..1); walk ID, C follows (ACTING.md). Walk ID; B and C follow (and hide when ID hides) |
| `ID carry B down [over D]` | the two carrying B lay them down again (1.6 s) |
| `cast pkg = item package at X Y [Z]` | a thing to hold (kinds in `STAGE_ITEMS`: `package`, brown, wrapped and tied; `charge`, a grey canister with a lamp, thrown and rolled with `slide to X Y Z over D ease out`) |
| `ID hold ITEM` / `ID take ITEM [over D]` | it is in their hands now / they stoop, pick it up and stand holding it (1.2 s) |
| `ID drop ITEM [to PLACE] [over D]` | it leaves their hands and lands there, tumbling (thrown, if the hit throws them) |
| `ID stow [off]` | their gun goes away (slung, holstered): from then on they are drawn unarmed (`stow off` draws it again). Only for a `look` cast `armed` |
| `ID torch on\|sweep\|off`, `ID torch at X Y [Z]`, `ID torch at WHO [Z]` | a torch on their gun: a cone of light on the room, a glow at the lens, dust lit along the beam until a wall; `sweep` swings it side to side as they search; `at` holds it on a spot, or on someone and follows them (Z: how high). It makes a pool where it lands: the best key light in a dark room. `torch` on the cast line starts it on. A torch that points into your eyes (you are in its cone and its reach, no wall between: `torchGlare`) washes the picture pale, and behind louvres it lights the slats' lips |

`armed` on a `look` cast line gives them a gun. Lines can be heard and not seen: `say radio "..." off` (a radio or a
voice off screen) is not checked for being in the frame.

**Hiding places.** `slats` on any shot puts the camera behind a closet's louvres: dark slats across the frame, softly out
of focus, with gaps to look out through (one level with the eyes), their lips catching the room's light, and the
camera breathing with whoever hides there. Put the camera inside the closet (it may be inside the prop) and `hide` the
one hiding, who is the camera now:
```
16.3  door closet open over .45
16.4  you run to 12.35 4.65, 12.78 5.0 speed 1.2
>     you face W over .45
>     door closet shut over .8
>     you hide
17.8  cam at 12.86 5.0 h .6 look 10.86 3.0 slats
```
The cast are lit with a thin rim of light where they stand against something further off (cold, or red under the
emergency light), so dark clothes read on a dark set.

## Comments

`#` to the end of a line is a comment.
