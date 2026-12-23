# Acting and touch: how to direct people in Drift's cutscenes

**The standard comes first: `ANIMATION.md`** (first person over cutscenes, no clipping, realistic movement, furniture
heights). `--check` below measures it.

People in a scene are not posed dolls. Each frame the engine works out a whole body from the scene clock (`js/18t-cutact.js`)
and builds it with the posable rig (`js/03b-rig.js`): a spine that leans and twists, a head that turns on the neck, hands with a
palm, fingers and a thumb, and a face. On top of whatever the script says they breathe, shift their weight, blink, look at
whoever speaks and move their mouth with the words.

**Touch is exact by construction.** A hand is put on a point of the real voxel surface of the thing or body it touches. A carried
thing is placed from the one who holds it, so it cannot float, clip or slide on its own. A thing changes hands only while both
people's hands are on it. And it is **measured, not eyeballed**: `tools/acting.js` reports for every touch the gap between hand
and surface and how deep the hand sits in it, in centimetres.

## The loop

```
node drift-game/tools/acting.js NAME --check          every touch through the whole scene: worst gap, depth, out of reach;
                                                      and every overlap: who, which part, into what, how deep (ANIMATION.md)
node drift-game/tools/acting.js NAME --at 46,46.6     the game picture and three plain close views, with the measurements
node drift-game/tools/acting.js --file my.scene ...   a scene from a text file (try tools/acting/give.scene, act.scene, carry.scene)
node drift-game/tools/cutscene.js NAME --mp4 --from 44 --to 49   a clip of that part
```

`--check` exits 1 if a touch or an overlap is off for more than a blink (0.35 s): a gap or depth over 4 cm, an arm that
cannot reach, or a body more than 4 cm into someone or something (`--clips 0` leaves the overlaps out).
`tools/cutscene.js` prints the same as warnings. Smoke has a check ("acting: ...").

## Say what happens, in plain words

Tell it what the person does and feels; the body does the rest. These are script cues (the general format is in CUTSCENES.md).

### Holding, handing over, putting down

| you want | cue |
|---|---|
| it is in their hands | `ID hold THING [STYLE] [left] [over D]` (also moves it to another way of carrying, over D) |
| they pick it up from where it is | `ID take THING [STYLE] [left] [over D]` (they bend or crouch as far as it takes) |
| they hand it to someone | `ID give THING to SOMEONE [STYLE] [over D]` (held out, the other's hands come onto it, then it changes hands) |
| they set it down | `ID put THING at X Y Z [face DIR] [over D]` or `ID put THING down` (at their feet) |
| they slide it along a table | `ID push THING to X Y Z [left] [over D]` (a flat hand stays on it the whole way) |
| it falls from their hands | `ID drop THING [to PLACE]` |

STYLE is how it is carried: `front` (both hands at the belly, the default), `cradle` (lying on both palms), `chest` (hugged),
`out` (held out), `high` (held up to look at), `under` (tucked under an arm), `side` (hanging from one hand), `offer` (on one
palm), `cloak` (inside the coat: not seen, hands free). `left` mirrors a one-handed style.

The older `THING with ID` and `THING down` still work and now mean `hold` and "let go where it is".

### A hand on something

`ID touch L|R|both TARGET [flat|grip|fist] [over D]` and `ID release L|R|both [over D]`. TARGET is a point `X Y Z` (the palm rests
on it: a bar top, a console), a thing with a side (`pkg top`, `under`, `side`, `front`, `back`), or a place on someone:
`pell.shoulderL`, `shoulderR`, `armL/R`, `wristL/R`, `handL/R`, `chest`, `back`, `collar`, `head`, `hipL/R`, `kneeL/R`,
`ankleL/R`, `armpitL/R`. They look at what they reach for unless told to look elsewhere. A point with `palm N|E|S|W` puts the palm
against it that way with the fingers up: a hand on a wall or catching a door frame (`venn touch R 17.3 6.56 .52 grip palm W`). `palm up` is an
open hand held out there, asking for something (`hob touch R 8.42 9.5 .565 palm up`; above 0.5 cell it shows over the words of a talk). `elbow OUT AHEAD UP` after the target says where the elbow goes while the hand is
there (out to that side, ahead, up: a forearm laid along a table top instead of through it); `low` takes the hand there along the surface
without the lift of a reach (a thing pushed with the fingertips). A hand
let go of something moving (a body shoved away) comes back from where it let go, not after it.

### Carrying someone between two

```
LEAD carry BODY with MATE [over D] [resist R]     # lift him (D 2 s if left out, at least 1.8) and carry him
LEAD carry BODY down [over D]                     # lay him down on his back again (1.6 s)
```

The body is someone lying flat on the deck (`knock`), on a level floor. LEAD (in front) walks in from the side and stands between
his legs with their back to him, a hand under each knee; MATE (the strong one, behind) squats at his head, arms under his armpits
and hands on his chest, his back against their belly. So he hangs in a sagging curve, hips lowest, head by the carrier's
shoulder, feet dangling. They squat, grip, dip and rise together. Then walk LEAD (`a walk to ...`): MATE follows along the same
path, round corners too, out of step, and LEAD keeps facing away from MATE. R is how hard he fights (0 limp, .5 if left out): every
1.5 to 2.5 s a twist, a weak kick or a paw at the arm on his chest, and the rear one hitches him up again. Lead him out the way
his feet point. Give both carriers room to stand at his head and beside his knees. A hand-over to two others isn't built.

```
0.1   stranger knock toward E
4     sp2 carry stranger with sp3 over 2 resist .6
6.4   sp2 walk to 10.97 6.5, 8.95 6.5, 8.95 4.3 speed .55
>0.3  sp2 carry stranger down over 1.6
```

Numbers in `CARRY2` and `LIMP` (`js/18tc-carry.js`); where the hands go in `ACT_PARTS` (`hookL/R`, `chestL/R`). A small test
scene: `tools/acting/carry.scene` (`node tools/acting.js --file tools/acting/carry.scene --check`).

### A body that others handle

`ID body POSE [at X Y] [face DIR] [by A B] [over D] [ease fall|hit|inout|linear] [up H]`: blown over, slumped, hauled up, thrown, held down,
dragged off (`js/18tb-bodies.js`). The body goes whole from the pose it is in to the next one of the table `BODIES`; string them together, as
`ambush-blast` does (`content/life/ambush.js`): `body blown over .3 ease linear up .12`, `body landing ease fall`, `body onside ease hit`; then `rising`,
`propped` (up on a forearm, hurt), `cough`, `rollover`, `crawlL` and `crawlR` in turns, `reach`, `plea`; and the hands of others: `tug`, `hauled`, `pitched
ease fall`, `prone`, `pinned`, `dragged by c1 c3`. Those who do it have poses too: `stoop`, `heave`, `kneelon`, `kneelby`, `bendclose`. `at`: where the hips come over; `face`: the way the pose
looks before it is tipped; `by A B`: from then on those two move them (between them, their back to where they go: walk A and B); `up`: how high a throw
goes. `ID body off over D` gives them their feet back where they are (also for someone who got down on a knee: `kneelon`, `kneelby`).
- Hands of others hold on with `touch` as always (`c1 touch right man.shoulderR grip`); their own hands reach with `touch` too.
- Give each move the time a real one takes: a fall 0.4 to 0.6 s (`ease fall`), a haul to the feet 1 s, a throw 0.5 s, a body dragged 1.2 cells a second.
- Someone new to be handled needs no new code; a new pose is one row (the trunk's two directions, then arms and legs as numbers).
- Look at it from where the player stands, not only in the free camera, and run the clipping check: two people on one body clip first at the knees.

`ID pose hush` puts a finger to their lips (a hand to the mask for a masked one). `pose crouch` next to someone or something on the floor goes down on
one knee. A `drop` by someone who lies on the floor starts from under them.

### Feeling and reacting

| you want | cue |
|---|---|
| a mood that colours everything they do | `ID feel MOOD [K] [over D]`: `calm tired wary tense afraid angry sad proud pleased hurt drunk cold bored curious`. K 0..1 for how much |
| a short reaction | `ID react NAME [at X] [for D]`: `nod shake shrug flinch startle recoil sigh laugh scoff gasp bow wince lookaround stumble` |
| thrown back by a shove | `ID react stumble` with `ID walk to PLACE back ease stumble over D` at the same moment: real backward steps (the walk cycle runs backwards, so the feet stay planted), a beat to get going, fast, then slowing; leaning back, arms flailing (`flailA`/`flailB`) |
| where they look | `ID look at PLACE\|SOMEONE\|THING [over D]`, `ID look ahead\|away\|down\|up\|free`, `ID glance at X [for D]`; in a life scene `you` is a place (your eyes) |
| how they stand | `ID lean in\|back\|left\|right\|straight [K] [over D]` |

A mood changes the posture (a sad body sinks, an afraid one pulls its shoulders up and back), the breathing, how much the weight
shifts, how fast and big gestures are, the brows and mouth, and whether the hands hang open or close into fists. Without any
cue people already look at the speaker, blink, breathe and shift.

## Rules of thumb (what the checker will tell you anyway)

- **Reach is real.** An arm is about 57 cm; one cell is 225 cm. To hand something over stand them about 0.4 cells apart; to put
  a hand on a shoulder, 0.3. Further than that they lean, then the checker says "out of reach by N cm: stand them closer".
- A thing set on a table must be within reach of where they stand: move the spot or the person.
- A low target makes them crouch (knees and back share it), a far one makes them lean and bring the shoulder round.
- One-handed while talking: `hold pkg offer`, then `put`. Two-handed and careful: `hold pkg cradle`.
- Give moves time: a hand-over 1.5 to 2 s, a put-down about 1 s, a mood change 0.5 to 1.5 s.

## For code: the parts

- `03b-rig.js`: `rigBend` / `rigWarp` (spine, hips, head), `rigHand` and `HAND_SHAPES`, frames (`rigFrame`, `frameWorld`,
  `frameGrid`), `touchSurface` (where a ray meets a model's voxels), `touchArm` (the arm for a palm on a point; an arm never
  stretches), `fitFrame` (place a body by two of its points), `touchGap` (the measurement).
- `voxPerson(look, legs, arms, head, rig)` in 03-voxels builds a posed body when `head` or `rig` is given: `rig = { spine:
  [lean, side, twist], hip, shrug, squat, hands: [{shape, n, f, wrap}, ..], face: {eyes, gaze, brow, mouth}, legs, far }`.
  Its `limbs.hands` lists the hand voxels. Plain frames (no rig) are built exactly as before.
- `18t-cutact.js`: tables `MOODS`, `REACTS`, `CARRY`, `ACT_PARTS`, `POSE_HANDS`, `LIMP`; `actPose` (the body's numbers and
  the reach solver), `actModel`, `thingPose`, `actCarry` / `limpPose`, `actTouches` / `actCheck`.
- New moods, reactions, carry styles and body parts are one table row each.
- Gameplay holds (drag, carry, choke, human shield) get gripping hands from `HOLD_HANDS` in 03b-rig, by pose name. They
  are built in the plain grid, so the fits and the `handGaps` checks from the holds work stay as measured.
