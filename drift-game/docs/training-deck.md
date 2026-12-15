# Drift: the training deck and how people look

Part of the game's notes; the index of all notes is `README.md`. File names here are from `drift-game/`.

## The training deck
Its data (layout, lamps, guards, people) is in `content/levels/training-deck.js`; every level is a file like it.
- **West room:** where you start, by the training console. Bare, with a pillar and a crate, for trying out movement.
- **Two ways east:** a short hall through the north door, or a long narrow corridor through the south door, which
  also runs on down to the yard (guards use every route, so you can be flanked).
- **East hall:** pillars, crates, a low crate wall with a gap, barrels and stacks: low cover you can crouch behind and
  tall cover you can stand behind. Cold bright pools under the lamps, dark between them.
- **The gallery** (north-east, through a door): three long aisles between head-high racks, nearly dark, swept end to
  end by a searchlight on a gantry. Time your crossing between its passes.
- **The yard** (south, through a door, a wide gap, the corridor from the gallery, or the south corridor): a wide floor of
  pillars and crates lit by three lamps on a power cycle. Each blacks out for a few seconds, then stutters back on.
- **The market** (west side, through a door off the south corridor): a lived-in room with warm light, a stall,
  shelves, crates, benches and a table. Mother Quay runs the stall, Warden Dace keeps the peace, and Pell, a deck
  worker, is saving up to leave. The Unvoted guards never come in, and the market's people aren't on their radio.
- **Alarm beacons** in the hall, the gallery and the yard flash red once the alarm is up, washing the screen red
  when you're near one.
- **Things break** (`js/13p-break.js`): every object made of voxels takes a hole where each round hits it and falls
  apart into tumbling voxel chunks once it has taken enough. Each has its own hardness (`BREAK`): wood goes quickly (a crate
  takes three rifle rounds, a stack of crates seven, a bench four), metal lasts much longer (a barrel eight, lockers
  eighteen, a console or vending machine about a magazine, the generator over forty). Wood splinters and takes big
  holes, metal sparks and takes smaller ones. Everything wears in stages, tearing a few more gouges each time a quarter of it is gone.
- **Heavy cover** (`barrier`: one by the start, one in the hall, two in the yard): waist-high armoured blocks that take
  about two whole rifle magazines (45 rounds) to break, chipping slowly, so you can lean on them for a while. Your cover wears away, and so does theirs. Guard bolts and pulse charges
  break things too (one charge splinters a crate, two break it). Shooting a lamp puts it out.
- **Pillars blow** (the solid pillars in the hall, the yard and by the start). They're machinery under pressure. Each
  round chips one, and it takes more than heavy cover (53 rifle rounds, over two magazines). Every round leaves a scar right where it hit: a chip,
  then (more rounds into the same spot) a crater with cracks and soot round it, then a hole torn through onto the pipes
  and glowing works inside, which glow hot while it vents (`pillarScar`, `WEAR`; drawn by `wornTex` in 04-wallwear).
  Scars that took a few rounds leak steam, a thin wisp at first, then jets with sparks (`SCAR`, `pillarLeak`). Hurt by half it leaks sparks; at zero it vents for about a second
  (sparks pouring off it, a red glow blinking faster, a hiss), then blows: the whole pillar is torn into big chunks of
  its own plating that fly across the room and settle as rubble, and the wreck burns and smokes for a while, lighting
  the room orange. Close in it drops a trooper and hurts you badly (70); further out it still hurts (24 to you, half if
  you're crouched behind low cover); walls stop it. Anything right by it (a console, lockers, crates)
  is torn apart, heavy cover loses most of its strength, and further out props take a beating. It puts out a lamp right above it and sets
  off pillars close by. Where it stood is open floor, so cover and sight lines change. Guards use them too: a guard
  fighting you who sees a pillar right by you, with none of its own people near it, shoots the pillar instead ("Hit the
  pillar by them!"); drilled guards think of it more often than a rabble, reckless ones hardly ever. Don't hide behind
  one in a fight for long. A bin with a body hidden in it lets the body fall out when it breaks.
- **The console** (E) cycles the setups and resets the deck: one guard, two, three (all in the hall), a squad of
  five (one more in the gallery and one in the yard), the whole deck with eight, seven, then a scavenger crew and
  an elite squad (five each, in the hall, to compare). Going down or the pause menu
  resets too.

## How people look
Everyone is built from voxels by `voxPerson` from a small table of what they wear (each person's `wear` in the level file, `content/levels/`,
`EO` for the guards, `LOOK` for you). To fit the worn-down decks, nobody looks freshly made: every outfit gets
scuffs and dirt, heavier towards the boots (`wearAndTear`; `clean: true` turns it off). People have real proportions, about seven heads tall: the
body is designed on a 24 x 22 x 54 plan and drawn into a 34 x 38 x 69 grid (deep enough for a shouldered rifle out front) 1.27 times finer upward and about 1.2 across and front to back, for a solid, compact build with a straight (not pinched) waist (`PS`, `PSX`, `PSY`, `planTools`), while
the head keeps one grid voxel per plan voxel, so it is smaller against the body but keeps its face detail. Shoulders
sit at about four fifths of the height, the legs are half of it. A standing person is about 0.75 tall; `NECK_Z` and `TOP_Z`
Guards (`rifle` in their look) aim a shouldered rifle (`voxRifleAim`): stock in the right shoulder, the right elbow
winged out, the left arm under the handguard, the barrel out to `RIFLE_MUZZLE`, where `guardMuzzle` starts their shots. You aim a pistol pushed out in both hands, arms nearly straight, the gun
in front of your face.
(where the helmet starts and the top of the head) come from the grid and set head hits, the body's hit height, your eye
(`EYE`, just under a guard's helmet) and cutscene eye lines, so they follow any change to `PS`. Your chest tapers to the waist with rounded shoulders; guards
(`bulk` in their look, `EO`) keep a straighter, square-shouldered trunk in their padded fatigues. Every arm has the same length
(`ARM_LEN`: upper arm 9.2, forearm 8.6 plan voxels, so a hanging hand reaches the upper thigh). A pose only says which way the
parts point (`armSwing`), or, when the hand holds something (a gun, a parcel, a neck), where the hand goes, and the
elbow bends to fit (`limbReach`). Legs follow the same rule (`LEG_LEN`: thigh 11, shin 10.4): each pose gives hip, knee and
ankle targets (`legTargets`), the leg is fitted to them at its true length (`legReach`), and the body drops by
whatever a bent leg loses (`hipDrop`), so no pose stretches or shrinks a limb (smoke checks all of them). A pose can
also be built with its own arm table (`voxPerson(o, name, arms)`), which is how holds reach a real neck. Optional gear, all data:
`hood` (colour), `mask` ("wrap" scarf or "breather" filter snout, colour `maskc`), `goggles` (strap colour,
`goggleGlow` for lit lenses), `strap` (a strap across the chest), `cowl` (colour: a deep hood that peaks over the head and leaves the face in shadow, one eye catching the light; `clasp` colours a clasp at the throat), `collar: "high"` (a stiff collar up to the jaw), `mouth` (its colour) and `glove` (work gloves, also on your gun hands), and `hand`: something held whatever the pose (`glass`, `cig`, `rag`, `brushes`, or a `horn` at the lips; `HAND_THINGS`).
`belly` (0 none, the default; 1 round; 2 big) swells the trunk forward and a little wider over the belt, for a heavy man (Hob uses 2 with `build: 2`), and `style: "monk"` is bald on top with a fringe of hair round the sides and back.
`LOOK` (`10-player.js`) is the base model everyone starts from, so a person only lists what differs: a small head
(`hs: 0`), heavy brows, a set mouth a shade darker than the skin, and a stiff high collar.
