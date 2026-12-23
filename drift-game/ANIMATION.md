# The animation standard: real bodies, no clipping

Every animation in Drift follows these rules: cutscenes, life scenes, gameplay holds (drag, carry, choke, shield),
poses, furniture people use, and anything new. **Read this before building or changing any animation.** A change that
breaks a rule here isn't done, however good it looks in one frame.

## 1. Story happens in first person, in the game

Big story moments (an ambush, being boarded, a handover, someone taken) play **in first person, while you keep
control**, not as a cutscene you watch. Use the game itself: life scenes (`LIFE.md`) and their `focus` cue to draw the
eye, scripted guards and people, doors, sound, the HUD. A cutscene is the exception, for a moment the player can't be
part of (a ship passing outside, a title), and it stays short. When in doubt, ask sem.

## 2. Nothing cuts into anything

A body never goes into another body, into furniture, a wall, a prop or a thing it holds. Not an arm through a table,
not a head into the person carrying it, not legs into a seat, not a coat hanging down through a bench.

- **Contact is allowed, overlap is not.** Resting on, sitting on, leaning against or holding something may go one
  voxel deep (the checker's limit is **4 cm**). Anything deeper is a bug.
- **Hands are measured on what they touch** (`touchGap`, ACTING.md): a hand on a thing sits on its surface, gap and
  depth both under 4 cm.
- **It's measured, not eyeballed.** `node drift-game/tools/acting.js NAME --check` lists every touch *and* every
  overlap in a scene: who, which body part (hand, arm, leg, head, body), into what, how deep, when, and for how long.
  How deep is how far the body has to move to be out of the thing (`clipDepths`), so a leg right through a thin seat counts as
  deep as it sticks out below. Big things (bars, stalls, counters) are measured too, and smoke checks every life scene.
- **Arms alone in a loop keep the seat**: after `pose sit`, `loop table lips` plays `sit+table sit+lips`.
  It exits 1 if anything is over 4 cm for longer than a blink (0.35 s). A scene isn't finished until it passes.
- **Nothing rests on air.** `node drift-game/tools/solid.js LEVEL --scenes` lists hands, seats and things in a level's scenes with nothing under
  them, and people who jump to a new spot. At a rail use the pose `leanRail` (hands on the cap), not `lean`.
- In-game code uses the same measure: `clipDepths(b, [targets])` (03b-rig) for any two drawn models, `actClips(sc, t)`
  (18t) for everyone in a scene against each other, the scene's things and the room's props. Smoke runs a check
  ("no clipping: ...") on the club, the helm and the two-person carry; add your scene's key moments to it.

## 3. Movement is realistic

- **Bodies obey their own size.** Arms are 57 cm and never stretch (`ARM_LEN`); legs never stretch (`LEG_LEN`). If
  the checker says "out of reach", move the person, not the arm.
- **No pops.** A body moves continuously from where it was. A lift starts from where the body lies; a turn eases; a
  pose blends in (`ACT.pose`). Look at a strip of frames through every change (`acting.js NAME --at a,b,c`).
- **Weight and timing.** People take time: a hand-over 1.5 to 2 s, a put-down about 1 s, a lift of a body at least
  1.6 s. Heavy things are carried with two hands, close.
- **Seated people turn their head, not their chair.** Someone sitting in a booth or at a table looks round with the
  head and shoulders (`look at`); they don't spin on the seat.
- **A man carried between two hangs, he is no plank.** The rear one holds him under the armpits against their belly, the front
  one, back to him, under the knees: hips lowest, feet dangling, a weak struggle (18tc-carry, ACTING.md). The two stay a fixed
  distance apart in a straight line, also round corners (`trailPoint`).

- **Stairs: feet land on treads, the phase follows the place.** On steps (`stairAt`, 05e-stairs) a walker takes one footfall per tread, with the body over a riser at each footfall (`walkPhase`), and uses the stair frames (`st:` poses: the front foot a riser higher going up, lifted clear of the nosing; reaching down going down). At every footfall each foot is within 0.02 height units of the tread under it (smoke: "stairs: at every footfall..."). Never a flat walk cycle on a ramp. A scene's people follow the same rule (18t `stairWalk`, near and far): for them the stair gait comes in over the first half tread of a flight and goes over the last, and the walk's cycle carries on from where the stair's left off, so neither end pops (smoke: "stairs: a scene's walkers...").

- **The gait's reach decides the phase; the feet stay put.** A gait (`GAITS`: walk, brisk, run, back, crouch, crun) says
  how far one footfall carries a body (`stride / stance`, `gaitReach`), and everyone's step cycle advances by the ground
  they really cover over that (`js/03d-gait.js`: `gaitAdvance` for guards, people and you, `cueGait` for a scene's walks,
  which fits a whole number of footfalls from feet together to feet together). Never a steps-per-cell number of your own,
  and never a pose that moves over the floor without a step: walking starts with the feet under the hips, gaits change
  over as the planted foot passes under them, a stop draws the feet together a lifted foot at a time (`gaitSettle`), and a
  standing turn steps round (`turnTread`). `node tools/feet.js` measures it on the drawn models: a planted boot slides
  13% of a step at most (it was 45%; it only creeps within one drawn frame, the body moves on smoothly; smoke "feet: ...").

- **A limp body hangs.** What is not held up falls straight down (a carried trunk, head, arms and shins) and swings late behind the step; someone held on their feet steps and struggles, never one frozen model sliding (13u-holds).
- **A takedown is yours.** First person from the step in to the body on the deck: your arms on them (within 4 cm), one move, the camera eased and never cut; the held pose is what the fall starts from (13z-takedown).

- **A step is a cycle.** A walk goes left, right, left: never the same frames forwards and then backwards. The foot lands
  when the step count passes a whole number, which is also when the step sounds.
- **Things in the world are voxels.** Nothing you can walk round is a flat picture turned to face you.
- **Your hands do what your body does.** An action in first person (reload, stim, throw, vault) shows the hands doing it.

**Where to add one.** Each is a table; add a row, not code: a gait or a single move in `GAITS` / `POSES` (03-voxels), your
first-person hands in `HANDS` (13s-hands; reloads and working an action in `RELOADS` / `CYCLES`, 13v-reloads), what a standing guard or passer-by does in `LOOP_POSES` / `ACTS` (13t-acts).
Look at them with `tools/poses.js --plain`, `tools/hands.js NAME` and `tools/poses.js --plain acts`.

## 4. Furniture is built to the people

People don't change size to fit a chair; the chair fits the people. These heights come from the body (03-voxels):

| what | height | notes |
|---|---|---|
| a seat (`sit`: chair, booth, bench, low stool, pilot seat) | top at **0.42 m** (6/32 of a cell) | front edge short of the knees, so the shins hang clear |
| a bar stool (`perch`) | top at **0.63 m** (0.28 cell) | a foot ring at about 0.28 m for the boots, a seat no wider than about 0.45 m |
| a table (`sit+table`, `rest`, `lips`) | top at **0.34 cell** (0.77 m) | forearms lie on it (ARM_POSES `table`: 31 in a seated frame plus the forearm's half) |
| a bar (`perch+bar`, `slump`) | top at 34 in a perched body's frame | forearms on it the same way |

A new seat or table model states its top height in its comment and gets a checker run with someone using it. A table's
own things (a lamp, glasses, an ashtray) stand where hands don't go: turn the table if a resting hand lands on them.

## 5. The loop for every animation

1. Build it (script, pose rows, model), reusing what exists: poses in `ARM_POSES` / `legTargets`, carry styles in
   `CARRY`, touch parts in `ACT_PARTS`, sets and people already in the game.
2. `node drift-game/tools/acting.js NAME --check` until nothing is OFF (touches and overlaps).
3. Look at it: `acting.js NAME --at ...` (the game's picture plus plain close views) and a clip
   (`tools/cutscene.js NAME --mp4 --from A --to B`). Every moment someone touches, sits, lifts or passes close.
4. Check the lore (`/mnt/project-files/drift/world-bible.md`: no planets in this world).
5. `node drift-game/tools/smoke.js`, then commit.

In this project the thread overseeing an animation plans the shots and the art direction and reviews every frame and
clip; the building is handed to Sonnet subagents one at a time (project instructions). The reviewer runs step 2
themselves before accepting work.
