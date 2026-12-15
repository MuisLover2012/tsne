# Drift: moving and fighting

Part of the game's notes; the index of all notes is `README.md`. File names here are from `drift-game/`.

## Health, armour and takedowns
- **Health** is 100. A guard's bolt takes 14 (about seven drop you with no armour), a pulse charge 50 close or 17
  further off. Out of a fight you heal back to half, 5 at a time.
- **Stims** (`js/14b-heal.js`): F or d-pad down uses one; it heals 40 over 1.5 s. You start with 2 (`stat("stims")`),
  a guard you drop leaves one 35 % of the time (a red and green pickup), and the stall sells them. The HUD shows how
  many you carry.
- **Armour** (`js/14-armor.js`, chest pieces in `ARMORS`, the rest in 18a-gear) is not a pool of points: each piece
  has an armour rating, and a hit is cut by the rating where it lands: rating / (rating + 100) (`ARMOR.k`), so 20
  stops about 17%, 50 a third, 100 half. Where a hit lands is rolled (`ARMOR.at`: head 15%, chest 50%, arms 15%, legs
  20%); a blast hits everywhere and uses the average (`armorProt`). The helmet guards the head, chest armour the chest
  (Scrap wrap 15, Weave vest 30, Bulwark plate 60; heavier is slower), arm and leg plates the limbs. A hit with armour
  piercing (`h.pierce`) counts the rating lower. The hit wears a point of durability off that piece (`S.ap` is the
  chest piece's durability). Then Endurance and perks cut it further (`dmgTaken`). The Character screen shows how much
  each place stops. Your rounds have armour piercing too: the long rifle (50%) and hand cannon (30%) get partly past a
  guard's helmet and plates (`armorPierce`, `shotDamage`).
- **Stamina** (`staminaTick` in 13a-move, `MOVE.sprint`): a full stamina is 8 s of sprinting (Endurance stretches it,
  `stamina`); run dry and you're winded (no sprint) until it's back to 30%. It fills in 4 s once you stop. A bar shows
  over health while it isn't full.
- **How guards move in a fight** (`AI` in `js/13c-ai.js`): while aiming at you they side-step at a walk (`AI.strafe`
  0.85), changing pace slowly, then stand and fight at each spot for 0.8-1.8 s (`AI.hold`). They don't stand in your sights: with your aim
  resting on one for half a second, when one is hit, or when you charge one, it side-steps about a metre out of the
  line, still facing you, then waits 2-3 s before it can do so again (`evade`, `dodge`, `AI.dodge`). A guard you are
  rushing (closer than `TAC.close`, 4 m) barely pauses between bursts. Falling back to cover in
  sight of you, they jog backwards (`AI.backoff` 1.3) still facing you and shooting; out of sight they run. Being nudged apart never speeds a side-step up.
  A side-step has its own leg cycle (`SIDE8`, legs in `POSE_SIDE`): the feet open wide and close again with one foot
  lifted, played backwards for the other way, and the body stays upright instead of leaning into it (`enemyBody`).
  Three rules hold for every guard: its feet always keep up with its body (`walkStep` advances the step cycle by the
  ground covered, about 3 steps a second at a walk and 5 to 6 flat out (`stepsPerMetre`), with strides long enough
  (`GAIT` in 03-people) that a planted foot slides about half as far as it used to, and a footstep sound on every foot
  that lands; backing off plays the walk backwards); its gun is up whenever it may shoot (`aimsGun`: in a
  fight, in cover with you in sight, and through the warning and the burst), and it fires only after the gun has been
  up for `AI.raise` (0.18 s); every bolt and flash leaves the tip of that gun (`guardMuzzle`).
  A guard sprinting the last stretch to cover may drop into a slide (`slideStart`, `slideTick`, numbers in
  `AI.slide`): feet first in the slide pose, leaning back, gun down, slowing to a stop about a metre on.
- **Guards talk to each other** (`SHOUT` in `js/13b-stealth.js`): a guard that spots you shouts. Guards within 10 cells
  (7 through walls) that can see you join the fight and shout in turn; the rest are nearly sure and come to where you
  were seen. A guard that starts to wonder ("Who's there?") makes a partner within 5 cells a little wary too.
- **Edge of sight** (`PERIPH`): past their view cone (up to about 120° off) guards still make you out close up, at
  under half speed. Once they half-see you they turn their head toward you, faster the surer they get.
- **A silenced shot is still seen**: a guard looking your way within 12 cells notices; within 6 it spots you outright.
  A loud shot always carries at least 10 cells. Sight reaches 12 cells standing, 7 crouched (in full light).
- **An unsilenced shot** carries 18 cells: everyone who hears it spins round to look (and is nearly sure), and those
  who can see you open fire. Running is heard within 7 cells (3 through walls), and they turn toward the footsteps.
- **Takedowns** need the punch button held for 0.6 s close behind someone unaware; a tap does nothing there, and E or A
  only ever talks. A takedown deals `stat("takedown", 150)`: enough for a trooper or a citizen, but a heavy (230) lives
  through it badly hurt and fights back. A strength stat will add to it later.
- **Sight:** guards see you out to 10 cells standing (5.5 crouched) in full light, their meter fills faster and drains
  half as fast, and once they've seen you they track you for 1.2 s after you break sight and search for 14 s.
- **A fight is heard** (`FIGHT` in `js/13b-stealth.js`): a guard's gunfire carries 18 cells (those within 7, or 10 in
  sight, join the fight; the rest come to look). A guard who is hurt, or killed while fighting or already hurt, screams:
  heard 10 cells off (6 through walls). A clean one-shot kill or a silent takedown makes no cry. And if any guard is
  fighting you for 6 s in total, the whole deck goes on alert even if nobody got the radio call out.
- The room starts on **seven guards** (two heavies) for testing; the console still cycles the setups.

## Run and gun (`js/13a-move.js`, numbers in `MOVE`)
You start from zero (`START` in `content/skills.js`): the dodge (`dodges`), slide (`slides`), wall jumps and air dodge
are locked until a perk gives them, and killcams only roll with a killcam-chance perk. The moves below are with them.
- **Wall jumps:** jump while in the air next to a wall to kick off it, away and up (you keep your speed along the wall).
  Not off the same wall twice in a row, and at most three before you land.
- **Air dodge:** one dodge per jump (a fresh one after each wall jump); it also lifts you a little.
- **Dodging bolts:** for 0.4 s from the start of any dodge (3% longer per point of Reflex, `dodgeIfr`), guards' bolts pass through you ("Dodged!", a `dodged` event).

- **Skills and levelling** (`js/15b-skills.js`, tables in `content/skills.js`): five stats and their skill trees.
  - **XP and levels**: guard kills give XP (shot 25, punch 30, takedown 40, +10 for a killcam; `XP_FOR`); each level
    gives one stat point and one perk point (`LEVELUP`). For now `LEVELUP.free` is on: you start at zero in every stat
    with points that never run out, to test with (`SK.free`, saved).
  - **Stats** (`STATS`, 0 to 10): Body (health, less kick, punches, takedowns), Endurance (less damage on top of armour,
    stamina, air on a spacewalk, stims), Reflex (aim speed, movement, reloads, dodges), Nerve (stealth, disguises,
    bluffs, takedown speed) and Focus (critical hits, spread, quieter shots, slow motion). Critical hits: `critCh`
    chance a round hits `critMul` (1.5×) harder (`shotDamage`).
  - **Trees** (`TREES`): real trees, one root at the top and branches that split and never join. A perk needs a rank of
    the one above it (`up`), and its depth (tier) needs the tree's stat at 0, 2, 4, 6, 8 (`TIER_NEED`). Each stat has one main
    tree (`main: true`): Body (Juggernaut), Reflex (Acrobatics), Nerve (Infiltration), Focus (Sharp eye), Endurance
    (Tough). There are no side trees and no weapon trees for now; they were cut to be redone later. A perk with `guns` only works with those gun types in hand; one with `when` only in a
    moment (still, firing, slow motion, low health, mid-dodge or slide, light armour); `skillLive` switches them.
  - **Perks are abilities, not bigger numbers** (sem's rule): a perk mostly lets you do something new, and its ranks
    are stages (`per` as a list: each rank adds its own stage; `stages` says it in words, shown in the Skills screen).
    A perk's `per` multiplies by its factor a rank (`mul: 0.6` = down to 60%), unlike a stat's per-point deltas.
    Plain % perks are kept for roots and a few rare cases.
  - **Abilities** (`js/15c-abilities.js`, `act` on a perk, numbers in `ABILITY`): shoulder charge (Battering ram), dodge or
    slide to finish a reload, vanish after a quiet kill.
  - **Tough** (Endurance, `js/15i-tough.js`, numbers in `HARDY`): **Patch up** (root): B, or hold d-pad down (a tap is
    still a stim), bandages you every 30 s, even mid-fight: 20% of max health at the end of a 1.3 s bandage, never
    past 75%. Your hands are busy (gun lowered, no firing, `P.busy`); first person shows the left forearm wound in white
    cloth, third person the `bandage` arm poses (`P.bodyM`), with a cloth-tearing sound. Stims stay for everyone, also
    while sprinting. **On reserve**: winded, you can still sprint (stat `reserveRun`), at 4 health a second, down to a
    fifth of your health. **Long breath**: stamina × 2 (sprint drains half as fast). **Ignore pain**: after a minute unhurt,
    hits in the first 3 s of being hit again do half damage. **Take a life**: a kill within 2.5 cells heals 15%. **Blood
    scent**: a close kill gives 5 s of 30% less damage and 10% more speed. **Adrenaline**: a hit that takes you under
    half puts you at 70%, then 10 s of half damage, 20% faster moving and 30% faster reloads; every 90 s.
    **Last breath** (signature): at 0 health you fight on for 6 s on 1 health (grey screen, throbbing edges, a fast
    heartbeat, hits do nothing); a kill brings you back to half health, else you go down; every 90 s.
  - **Acrobatics** (Reflex, `js/15e-acrobatics.js`, numbers in `ACRO`): Dodge (double-tap; i-frames enough to rush a
    room, a hefty cooldown, never slows time), Slide, Slide shot (stat `slideAim`: a slide neither lowers the gun nor
    spreads rounds), Dodge reload (15c), Wall jump (two kicks and an air dodge), Wall grab (jump at a wall pushing into
    it: hang still for 2.5 s, then slip down; Space kicks off, crouch or back drops; a hanging pose, the gun lowered),
    Wall run (sprint along a wall in mid-air: run on it for up to 0.9 s with the view tipped away from it; you
    really stride on it: the step count runs on, so the head bobs, each footfall sounds and your body plays the run
    cycle with its feet on the wall's face, tipped out from the wall (`WALLBODY` in 13-view); the run keeps to the wall
    it started on and steps off at a post, a corner or a doorway; jump off or drop), Perfect dodge (slides and wall runs give i-frames too, 0.25 s; the Slide perk alone gives 0.15 s, `ACRO.slideIfr`; a bolt inside them gives 0.6 s more i-frames, `ACRO.slip.safe`, and slows the world
    to 30% while you keep 35% more of your own speed through `focusSelf`, 4 s cooldown). Perfect dodge also chains the moves (`chainMove`): a slide or a wall
    run makes the dodge ready at once, and a dodge readies the slide and the wall run again, to weave through gunfire.
    A build's `bulletTime` now counts as having Perfect dodge. In third person a dodge throws your body into a wide lunge leaning the way you
    go (`DODGE_BODY`), and any leaning body (yours or a guard's) is lifted so its leading foot never sinks into the
    deck (`voxAxes`, `lowOf` in 03). Reflex also speeds gun swaps and drawing (`swap`, base 0.33 s).
  - **Infiltration** (Nerve, `js/15f-infiltration.js`): you start with no takedowns. **Takedowns** (root): a choke from
    behind with a few seconds of struggle; heavies can't be taken; elites only lose their armour and reel. **Crouch run**
    (sprint while crouched, low and quiet), **Running grab** (E by a body while crouch running throws it over your
    shoulder, where it rides across your shoulders behind your head, leaning and bobbing with you, never through you), **Untraceable** (a long shot sends guards to a false spot), **Smoke screen** (crouched in thick smoke that
    nobody saw you enter, guards can't see you; leave low and unseen and they lose you; thermal sights aren't fooled;
    smoke from N smoke bombs and from broken barrels, tanks and pipes), **Quick takedown** (instant, silent, heavies
    too), **Vanish** (signature: a takedown makes you invisible for 5 s).
  - **Stats scale their own moves** (the `per` of each stat in `content/skills.js`, read with `stat` in the tree
    files): a point of Reflex makes the dodge ready 6% sooner (`dodgeCd`: 1.4 s with the perk, 0.56 s at Reflex 10)
    and a wall run and wall grab last 5% longer (`wallRunLen`, `wallHold`); Body holds a human shield and keeps
    rammed guards down 5% longer (`shieldHold`, `ramDown`); Endurance makes a bandage heal 5% more, the reserve
    sprint cost 5% less health, and Patch up, Adrenaline and Last breath ready 4% sooner (`patchHeal`, `reserveCost`,
    `toughCd`); Nerve makes a false trail last 8% longer (`traceLen`);
    Focus readies the room tag 4% sooner (`tagCd`). Fairness rules: a weak spot only counts on a guard you tagged,
    Deadly weak spots never kills a heavy or an elite outright, and Gun kata's second rank is every other round a
    crit, not every round.
  - **Juggernaut** (Body, `js/15g-juggernaut.js`): **Lean** (root: leaning from cover raises armour; with a pad, aiming while pressed up against a wall or tall cover leans you round its open side by itself, `autoLean` in 13a), **Killcam** (4
    kills in a minute; i-frames after), **Battering ram** (sprint into guards and through crates and cover, not
    explosives or pillars; special enemies stay up), **Human shield** (E grabs a guard in a fight; it takes half of each bolt and bursts apart after five;
    E shoves it down), **Heavy but quick**, **Walking reload**, **Intimidation** (3 quick kills: nearby guards panic),
    **Killcam chain** (signature: a killcam every 2 kills). Body's `carry` raises the spare rounds and stims you hold.
  - **Sharp eye** (Focus, `js/15h-sharpeye.js`): **Tag** (root: Y, or a tap of d-pad right; tagged guards show through
    walls), **See bullet drop** (an impact marker with the distance while aiming), **Tag the room** (rank 2: the whole
    building), **Sight lines** (tagged guards' view cones), **Weak spots** (head and back glow; 50% crit there; crit
    chances never add up, the highest wins), **Deadly weak spots** (×2 crits, a chance to kill outright), **Shoot
    through** (signature: rounds pass walls up to 1.2 thick, at 75% damage).
  - **New stats perks read**: `stamina`, `breath` (17-eva air), `stepNoise` (how far your sprint is heard, 13b),
    `vaultT`, `sneak` (sneak-shot multiplier), `critCh`, `critMul`, `armorRating`, `armorHead`, `freeShot` (a shot
    that doesn't use a round), `flinch` (how far a hit knocks your aim), `dragSpeed`, `killcamChance`.
  - **For other systems to read**: `stat("price", 1)` (shop prices, `priceOf` in 13k), `stat("disguise", 1)` (how long a
    disguise holds), `stat("persuade", 0)` (added to the chance a lie lands), `stat("intimidate", 0)`,
    `stat("speech", 0)`, `stat("dmgTaken", 1)`.
  - **Test levels**: `testLevel(lv)` counts points again and spends them the way your build would (`PLANS`: stats in
    turn, then its trees top down). `node tools/rush.js 8 build=runGun level=20 setup=3` charges five guards with that
    build and level.
- **Builds** (`js/15-builds.js`, `BUILDS`): until gear and skill trees exist, a build stands in for a character built
  around one way of fighting: one source of stat modifiers plus a starting kit (armour, health, rounds, noise-makers).
  The start screen and pause menu no longer pick one (tests call `pickBuild`); picking resets the room. Saved. Ten, plus
  Base: Run and gun (the default), Ghost (stealth), Gunslinger (pistol), Marksman (scoped, one shot per pull),
  Rifleman (full auto), Brawler (fists and takedowns), Breacher (8-pellet scatter gun, plate), Juggernaut (200 health,
  plate, a big fast gun, slow), Augment (implants: dash, high jumps, regeneration, bullet time) and Saboteur
  (noise-makers). Gun traits read through `stat()`: `fireCd`, `semi`, `pellets`, `recoil`, `zoom`, plus `damage`,
  `spread`, `mag`, `reload`, `gunNoise`; close in: `melee`, `meleeCd`, `takedown`, `takedownHold`; you: `stealth`,
  `maxHp`, `regen`, `ammo`, `decoys`. Bullet time: a bolt through your dodge slows the world to 30% for 0.9 s
  (`slowMo`, `timeScale` in `js/13g-feel.js`). Each build carries its own gun (`gun:` a model in `GUNS`, `js/04c-guns.js`, built at 1/300 of a cell per voxel from shapes of modern guns, then worn by `gunWear`: chipped edges, scratches, dark rust and grime patches, tape bands): pistol (Base, Ghost, Brawler, Saboteur), compact gun (Run and gun), hand cannon (Gunslinger), scoped rifle with a scope view when aimed (Marksman), assault rifle (Rifleman), double-barrel scatter gun (Breacher), heavy gun with a drum and four barrels (Juggernaut) and smart gun (Augment). Smoke and the
  bots check the base numbers.

- **Weapons** (`js/15a-weapons.js`): eight types (`WTYPES`: sidearm, hand cannon, compact gun, assault rifle, long
  rifle, scatter gun, machine gun, smart gun), each with five variants (`WVARS`: name, line, glow colour, changes,
  suppressor). A build says which type it carries; T
  (pad: d-pad up) switches in play. Their numbers are stat modifiers from the source "weapon". Features read by the
  shooting code (`js/13-walk.js`): `burst` (rounds per pull), `spinUp` (seconds to full speed, up to 2.5x),
  `splash` (exploding rounds, `splashAt`), `headMul`, `stagger`, `leech` (heals a share of damage), `selfLoad`
  (rounds per second back into the magazine) and `seek` (rounds bend toward the nearest guard, `seekBend`). Only
  suppressed variants are quiet (`S.supp`).
- **Bodies** (`gunBody` and the piece tables `RECVS`, `BARRELS`, `STOCKS`, `MAGS`, `GRIPS`, `FORES`, `SIGHTS` in 04;
  each variant's choice in `WBODY` in 15a): every one of the 40 guns is built from its own receiver, barrel, stock,
  magazine, grip, fore-end and sight, so no two share a silhouette. Corp guns keep their shape and get white panels.
- **Makers** (`MAKERS` in 04, who built which variant in `WMAKERS` in 15a): who built a gun decides its body. Station
  issue is clean polymer (and the only one painted); scav-built has scrap-wood furniture, an open frame stock, cord
  wraps and a bare pipe barrel; corp guns are a sealed smooth shell with a glow seam and no stock; relics are blued
  steel, dark wood, brass and a long barrel, with a cylinder on handguns. Every type has at least three makers.
- **Recoil and feel** (`WKICK`, `MAKER_FEEL` and `WSOUND` in 15a; `KICK0` and `kick()` in 13-shoot): each type kicks its own
  way, through stats `kick_up`, `kick_ramp` (more climb as a string goes on), `kick_drift`, `kick_wave` (a learnable
  side sway), `kick_jitter`, `kick_recover`, `kick_ret` (how much settles back), `kick_shake`, `kick_punch` and
  `kick_flash`. Makers change it (scav rough, corp smooth with an energy beam, relic heavy). Each type has its own shot
  sound (`gunL`, `gun`, `gunH`, corp `gunE`), and tracers take the variant's glow colour.
- **Each variant's handling** (`WFEEL` in 15a): multiplies its kick to fit what it does, and sets how fast it comes up
  to the eye (`aimSpeed`), how fast you move with it (`walk`, `run`), how big it sits in your hands and its own shot
  sound. Hush-7 barely moves, Ricker .50 snaps up and settles slowly, Scav auto sprays, Rail lance hums with no kick.
- **Tech effects**: `beam` (a lingering line, `addTrail` in 13-overlay), `pierce` (Rail lance: through up to two guards in a
  line) and `arc` (Arc burst: a hit jumps to the next guard within 4.5 cells for half damage), all in 15a on "shot".
- **Looks**: each variant has its own add-on parts and paint (`WLOOKS` in 15a; the parts are `GUN_PARTS` in 04: cans,
  drums, coils, spinners, cables, plates, scopes…, placed at each gun's anchors `k.at`). The old armoury screen is gone: your footlocker on the training deck holds every gun type (18g, `takeGun`): take one and it's your main gun, saved; the variants of the guns you carry are in the Inventory, or T in play.

## How moving works (`js/13a-move.js`)
- Speeds are in cells per second (a cell is about two metres): walk 2.1, back 1.45, sideways 1.8, sprint 3.7.
  Diagonals are no faster. Crouching halves your speed; aiming slows you to 60 %. All in the `MOVE` table.
- You speed up and slow down at a set rate (`accelBody`): about 0.13 s to full walking speed, 0.15 s to stop, a bit
  quicker when you reverse. No ice, no snapping.
- Slide: crouch while sprinting. A short boost, then you glide and slow down; you stay low, and you're loud.
- Dodge: a quick burst sideways or back with a cooldown; enemy shots spread wider while you dodge or slide.
- Collision (`bodyMove`): you are a circle, pushed out of walls, closed doors, props and other bodies, in small steps.
  Only the part of your speed going into a wall is dropped, so you slide along walls and round corners. The same code
  moves the guards.
- Head bob dips once per step (less when crouched or aiming); a slide or dodge ends with a small dip. Footsteps sound
  once per step.
- Vault (Space, or E/A at the prompt): over waist-high cover in front of you to open floor beyond, in about 0.4 s,
  your eye rising and dropping; tall cover can't be vaulted. It makes a little noise.
- Jump (Space, or A on a pad, when there's no cover in front to vault): about 0.44 cells high and 0.6 s in the air.
  You keep your speed (a running jump carries over 2 cells) but steer only a quarter as well in the air; no jumping
  again mid-air, while crouched (except out of a slide) or while dragging a body. You clear anything lower than your
  feet. Landing dips the view by how hard you came down, and the thud is heard like running. In the air your head is
  higher (cover may not hide you), guards' shots spread wider, and your own spread is a little wider too.
- Lean (hold Z or X, d-pad left/right): your eye moves out up to a third of a cell, as far as there's room (never into
  a wall or tall cover); your body stays put and you move at half speed. Guards see, and shoot at, your eye, so a
  leaning head is harder to spot and harder to hit. Shots also leave from your eye.
- Look: the mouse turns you directly (no smoothing, so no lag and no drift). The stick goes through a round dead zone
  (14 % look, 18 % move), rises from zero at its edge, and follows a curve (fine near the middle, fast at the edge);
  holding it fully over speeds up the turn a little more. Arrow keys turn at a set rate.

## Struggles (`js/13l-struggle.js`, numbers in `STRUGGLE`)
A takedown on someone too strong to drop at once (heavies) turns into a struggle. You lock an arm round their neck
and the camera pulls out to the side. Mash the strike key (Q, B or middle mouse) to fill your grip while they fight
it down; the more hurt they are, the weaker they fight, and a heavy thrashes slower and gives less than a trooper
(`gripReact`). Fill it and you wrench them down into the killcam's strike. Run out of time or lose the grip and they
throw you over their shoulder: you fly back, hit the deck (a little damage), lie dazed for a moment and get up with
them already on you. Guards close by hear the scuffle, and the rest of the room keeps moving while you're locked in.
The two of you sway as one body. How close the guard stands is worked out once per pair of models: the voxel grids
are lined up and stepped apart until the bodies touch without passing through (`gripFit`, cached on the model). Each
frame the pair is placed as one rigid piece from that number, lean and lift included (`gripPlace`), so there is no
gap and no overlap. Your choke arm is your own arm at its true length: the hand's spot is worked out from the fit
(`chokeArms`, `CHOKE_HAND`) and the pose is built for it (`chokeBody`), so the forearm hooks round the throat and
the hand closes on the far side of the neck.
**Holding bodies.** Every hold puts a real hand on the held body, closed round what it holds (`HOLD_HANDS` in 03b-rig: a grip on each ankle in a drag, over the knees in a carry, hooked over the shoulder of a human shield) (`planPoint` gives the world spot of any point of a
drawn body; `handGaps` in `tools/clip.js` measures hand to body, and smoke keeps it under 2 cm). A carried body is
folded over your right shoulder, hips on the shoulder, your arm hooked over the back of its knees, its trunk and arms
hanging down your back (`carryTick`, `drapePose`, `INFIL.carry`). A dragged body is hauled by the ankles, a hand on
each, its shoulders trailing on the deck behind you and swinging round as you turn (`dragTick`, `dragTilt`, `DRAG`).
A human shield stands right in front of you, its back to your chest: your left arm goes over its shoulder beside
the helmet, the hand hooks down over the front of that shoulder and its hands pull at yours (`JUGG.shield.fit` and
`side`; it goes with your chest as you lean into a step, `chest`; through your own eyes it is held off to the left, `eye`, so you see past it). It stops half of each round
(`soak`, stat `shieldSoak`; the rest goes through to you) and after five rounds (`hits`) it bursts into voxel pieces
like a broken crate (`shieldBreak`, using 13p's `scatter`, which `shatter` also uses for props), leaving no body. Carry and drag work crouched too: the pose is
the crouch legs with the same arms (`crouch+carry`, `c0+drag`), and the body follows your hands down. When they are let go or thrown,
`keepApart` pushes them clear (the killcam's takedown uses the same fit). A strength stat (`grip`) will make the struggle easier later.

## Feel (`js/13g-feel.js`, numbers in `FEEL`)
- **Input buffering:** a jump, dodge or slide pressed up to 0.15 s too early still happens the moment it can: jump
  just before landing to go straight back up, during a vault to jump off the far side, or at the end of a dodge;
  crouch just before reaching slide speed and you still slide. (The deck has no ledges, so there's no separate
  coyote time; buffering covers the same "it listened to me" feeling.)
- **Camera kicks:** the view widens a little when you sprint (7%), dodge (10%) or slide (14%), and tilts with
  sideways speed, sliding and leaning (up to about 5°), and briefly when you're hit. The tilt turns the picture only;
  the HUD stays level.
- **Gun inertia:** the gun sits on a spring: it lags fast turns and looks up and down, drops as you jump, bounces as
  you land and kicks when you're hit.
- **Hit-stop:** the world holds still for 0.07 s on a kill, 0.06 s on a takedown and 0.04 s on a headshot.
- **Pad aim assist** (only while a pad is in use): the look stick slows to 45% over a guard near the crosshair, the
  view follows a guard you're tracking as it moves across it, and aiming in snaps halfway onto one close to the
  crosshair. Mouse aim is never touched.
