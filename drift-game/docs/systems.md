# Drift: how the systems fit together

Part of the game's notes; the index of all notes is `README.md`. File names here are from `drift-game/`.

## How the systems fit together (`js/05a-events.js`, `js/05b-stats.js`, `js/18-save.js`)
The game is built in layers, and each layer only uses the ones below it: the engine (drawing, sound, input,
collision, paths), core play (moving, combat, the AI, stealth, people), systems (inventory, character, skills, map,
saves) and content (data). Three small pieces keep the systems apart:
- **Events.** Core play announces what happened with `emit("kill", { who, how })`; a system listens with
  `on("kill", fn)`. The core never calls a system directly, so systems can be added or removed freely. The market's
  people already hear shots this way. The list of events is at the top of `05a-events.js`.
- **Stats.** Any number gear, skills or your background may change is read through `stat(key, base)`: walk and run
  speed, reload time, magazine size, spread, damage, gun noise so far. A source adds modifiers with
  `addMod("boots", "walk", { mul: 1.1 })` and takes them all away with `dropMods("boots")`. Base values stay in the
  tuning tables (`MOVE`, `SHOT`, ...).
- **Saving.** Each system registers its own part with `saveable(name, save, load)`; a save is one JSON object in the
  browser's storage. Parts missing from an older save are skipped, so new systems never break old saves. Saved now:
  the deck you're on and its setup (a save in your runner's cabin loads back in the cabin; one made aboard a cutter you
  boarded puts you by your own helm), your kit and place, and how the market's people feel about you (the room itself
  starts fresh). Chests, quest flags and the areas you've seen are put back exactly as saved, so a chest first emptied
  after the save is full again.

## Screen, camera and sound
- **Screen** (`resize`, `present` in 01-core): the frame is blown up by a whole number into the screen canvas
  (`UPK`, sharp square pixels), which is shown at about one canvas pixel per screen pixel, covering the whole window (on a screen that isn't 16:9 a sliver of the edges is cut off instead of black bars); clicking
  to play goes full screen.
- **Finishing pass on the graphics card** (`js/01b-gpu.js`): the game draws each frame on the CPU into small buffers,
  then one WebGL2 shader does the whole finish (palette, reflections, particle smoke and glow, fog, halos, bloom, mood
  grade, dither) and blows it up to the screen. It draws exactly the same picture as the CPU loop in `present()` (a smoke
  check compares them pixel by pixel) and takes the finish from about 9.5 ms to about 2.5 ms of CPU a frame at Medium.
  Browsers without WebGL2, or with only a software one (headless tools), use the CPU loop. `localStorage` `drift.gpu` =
  `"0"` forces the CPU, `"1"` the card. **Any change to the look in `present()` must also go into `GPU_FS`.**
- **Frame rate**: the loop draws every refresh of the screen, so a 90, 120 or 144 Hz screen gets as many frames as the
  computer can make; if frames take over 20 ms for 4 seconds at Medium or High detail, a note says where to lower it once.
- **Picture detail** (`QUALITY` in 01-core, the Detail button in the pause menu): the frame is 320x180 (Low), 480x270
  (Medium, the default) or 640x360 (High). Changing it keeps where you are in a slot of its own (`drift.resume`, so your own F5 save stays as it was), reloads
  and puts you back. Anything sized
  in pixels of the old frame (the horizon's tip, bob and kick, the gun's place, the fist, crosshair, sparks, lamp glows,
  bloom) is scaled by `RS`, so the game looks and aims the same at any detail, only finer.
- **Sights and the muzzle** (`SIGHTS`, `adsModel`, `muzzleEnd` in 04c-gunparts and 04c-gunmakers): every gun has a sight (iron notch and a
  glowing front post, red dot, holo, or a scope you look down: hollow, a red dot on the far lens). Each sight gives the
  height of its line (`eye`); aiming puts your eye on it, and the gun you aim with is a copy with anything behind the
  sight that stands above its line taken off, so nothing blocks the view. The flash comes from the real muzzle (the
  far end of whatever is round the bore: barrel, can, a maker's pipe), just beyond it, hidden where the gun is in front.
- **First-person gun**: drawn as if you looked straight ahead (`HZ_VIEW` in `drawViewmodel`), so it sits the same in
  your hands when you look up or down. The view tips at most 95 up and 120 down (further stretched the picture).
- **Third person** (`bodyPose` in 03-voxdraw, `playerBody`, `shoulderCam` in 13-view): an eight-frame walk, a run
  with pumping arms, lifted knees and kicked-up heels, knees tucked in a jump, one leg out in a slide. Guards run with
  the same frames. The camera eases back out after a wall pushes it in, follows a jump, and drops in a slide.
  Crouched or half-crouched, you move in an eight-frame crouch walk (`CROUCH8`, with its own aiming set) instead of
  gliding in the kneel. With empty hands the camera sits centred, further back and higher, and orbits freely: your
  body turns to face where you walk (`P.bodyA`). With a gun drawn it goes over the shoulder, your body faces where you
  aim, and a reticle with a dark rim and a centre dot (`tpReticle`) marks the screen centre, where shots land.
- **Footsteps** (`clankW`, `clankR`, `clankS`, `clankL` in 02-audio): boots on a metal deck, dull rather than sharp: a heel thud and the plate
  ringing low and short, a muffled scuff, then the steel hall's echo (`STEP_ECHO`: three ever duller repeats), a rattle when running, soft when crouched, a heavier clang on landing; guards' steps too. Kept
  soft, and every step is pitched apart from the last (`stepPitch`: 0.84 to 1.16, never within 0.06 of the step
  before). Steps and shots ring in the room's own echo (`ROOMS`, `roomBus` in 02b-acoustics).

## Particle effects (`js/05c-fx.js`, the exhaust in `js/17a-space.js`)
- One engine for every puff, spark and plume, on the deck and in space. Each kind is a row of data in `FXK`: how it moves
  (drag, gravity, bouncing off the deck) and how it looks over its life (a colour and opacity ramp, a size that grows).
  "glow" kinds add light (exhaust, sparks, flashes, embers); "smoke" kinds cover what's behind them (steam, smoke, gun
  smoke). They're drawn as soft blobs (sparks as short streaks) into two layers laid over the frame, fading out where they
  meet a wall rather than cutting off.
- Ship exhaust (`shipPlume`, numbers in `PLUME`): each engine streams gas backwards at exhaust speed on top of the ship's
  own velocity, white-hot at the nozzle, then the engine's colour, spreading and fading into a faint haze. Turn and the
  plume bends behind you; boost and it grows long and bright; coast and it drops to a dim idle. Cutters burn red.
- On the deck: hurt pillars hiss steady, sputtering jets of steam from their cracks and throw sparks once badly hurt; a
  blown pillar throws a flash, sparks and smoke, then smoke and embers while it burns; rounds strike sparks and dust off
  walls; guards' shots flash and leave a wisp of smoke, and so does your barrel.
- Everything is on it now: blood and chips (`burst`, `chipKind`: hot colours fall as sparks, the rest as solid bits),
  your casings (drawn over your gun, ringing when they land), suit and raider jets in space (cold gas puffs), smoke and
  fire off hurt ships, seekers' motors, and cutscene ship plumes (rebuilt each frame from the scene clock, `CUT_PLUME`).
  Smoke and sparks out in the room stay behind your gun (`fxUnder`).
- Haze (`js/05d-haze.js`): smoke and steam leave some of themselves in the air along their way, and so do your rounds
  and guards' bolts. It hangs as a fog that spreads through open cells (never through walls) and thins out over about
  half a minute; a leaking pillar slowly fills the air round it, a burning wreck makes it dark. Guards see you through
  it worse (`hazeSight` in the sight check), so a smoky room is a place to hide. Only a pillar mark that's taken three
  rounds leaks steam (`SCAR.wisp` in 13p), so stray hits don't fill the room.
- Cost: the haze is drawn as one ray per 8×8 pixel block (at best detail; each block starts its steps at a different
  point of a 4×4 pattern, then blocks are blended with their neighbours, so the steps never line up into flat sheets)
  through a grid softened with its neighbours,
  each step blending the four samples round it, so it's even, with no cell edges or streaks; pixels blend the blocks
  row by row (about 2.5 ms a frame in thick fog at best detail). It never covers more than `HAZE.cover`. Blobs are capped
  at `FX_RMAX` pixels and big ones are drawn at half detail (`FX_COARSE`); clearing particles under your gun only
  looks inside the box the gun was drawn in (`FB_BOX`, 03a). The pool is fixed typed arrays: no garbage per frame.
