# Drift: space

Part of the game's notes; the index of all notes is `README.md`. File names here are from `drift-game/`.

## The spacewalk (17-eva)
- **The airlock** is the striped door under the green lamp in the west room's north wall: E there cycles it and you
  float out beside its outer door. Open `index.html#eva` to start out there.
- **Zero g**: nothing slows you down. The suit's jets push you where you look (WASD; left stick), up and down along
  the station (Space / Ctrl or C; A / LB), harder with Shift (stick all the way). X fires them against your drift
  until you hang still. Jets burn fuel (100; twice as fast boosting).
- **The hull**: within reach, E (B on a pad) grabs it and you hang there; Space (A) pushes you off where you look,
  for free (straight out if you look into the hull); E lets go. Flying into it pushes you back out: speed into the
  surface mostly goes (30% bounces back), some along it is scraped off, a hit over 3.5 cells a second hurts.
- **Air** lasts three minutes (faster boosting). Out of air you black out and wake in the airlock, hurt. Back at the
  hatch, E takes you in and refills both.
- **Outside**: the deck you walked through as a hull of plates, a bridge block with lit windows, a mast and dish, a
  truss with solar wings, a docking module, tanks underneath, roof clutter, handrails and blinking nav lights;
  open space and stars all round (no planet), and the rock field and traffic further out (17h). Drawn in full 3D with the polygon filler
  (no shear), lit by the sun, through the same finishing pass.

## Fighting on a spacewalk (17b-evafight, data in `content/space/`)
- **Your gun works outside**: the same trigger, magazine, aim and reload as on the deck (pad: RT fire, LT aim, **Y
  reloads** out here, since X brakes). There's no air to carry sound, so shots are muffled. Every round pushes you
  back a little, and nothing slows you down after, so a long burst sets you drifting.
- **Your suit is all you have**: everything that hits you outside hits the space suit. The armour plates you wear
  under it cut each hit by their rating, then the suit's integrity takes the rest. Health isn't touched while it holds.
  The HUD shows SUIT above air and fuel.
- **A breach kills**: at zero integrity the suit tears open and the air goes. You have 6 seconds to seal it (F or
  d-pad down: one suit sealant, 1.2 s of work); otherwise you die out there, the screen frosts over and the deck
  starts again. Your suit stays as torn as it was, so you can't go out in a breached suit until you seal it; with no
  suit on, the airlock seals you into the best whole one you own.
- **Raiders** (`content/space/hull-raid.js`, `addEvaFight`): 8 s after you go out, three boarders in suits come round
  the docking module (two scavs, 80 integrity, one heavy, 150). They hang 6-11 cells off you where they have a line
  on you, jink sideways when you hold your aim on them or shoot at them, and fire bursts of three bolts (14 each),
  led to where you're drifting. Before each burst the visor flares red and a tone sounds. Their aim settles the
  longer they watch you. Their suits are bright orange (scavs) or yellow (the heavy) with glowing bands, lit up against the dark. A glowing chevron marks each one (twice as big past 18 m), its suit lamp glows, and one out of view shows as a red arrow at the screen's edge. Their suits breach like yours: a round through the visor does
  double. A dead one tumbles away venting gas, and 30% of the time a can of sealant drifts free (fly into it).
  Beaten, the hull stays quiet until the deck resets. An airlock names its fight in the level (`airlock.fight`).
- **Moving in a suit** (17j-evamotion, numbers in `EVAM`): the view leans into your side jets and nods with your
  thrust, swings a touch behind every change of speed and springs back, and rises and falls with your breathing.
  Grab the hull and your gloved hand comes up and closes on it; push off and both hands shove. Each breath out fogs
  the bottom of the visor, quicker and thicker on hard boosts or short of air. Raiders move in theirs: the body only
  half follows the aim while arms and gun do the rest (lowered until they've seen you), they lean and bank into their
  thrust, their legs kick while the jets burn (lit blue) and drift loose while they hang, heads turn while they
  search, and a dead one's limbs flail as it tumbles. Hits flash white and knock bits of suit off; a kill bursts.

## Flying and ship fights (17c-flight, 17d-repair, data in `content/space/`)
- **Home on a reset** (`shipHome`, 17c): any reset of the room (going down, a load, Start over) puts your runner back in
  its dock and ends any fight out there; Start over also mends its hull and restocks seekers and chaff (event `newgame`).
- **The helm** is the console by the airlock in the west room (E, or A on a pad): your runner leaves the dock. Open
  `index.html#ship` to start out there.
- **Flying** (numbers from drift-fp's flight): thrust pulls you to full speed along the nose; let go and you coast,
  your momentum swinging round with the nose so turns never skid. Brake holds you at a stop; press again to back off
  slowly. Turning eases in and out, and the sticks follow a curve (fine near the middle, fast at the edge). The chase
  view hangs back and swings round late, and the runner banks into turns. Pad: right stick turns, left stick
  up/down thrust and brake, sideways slides, A boost, X dodge (a hard kick sideways and half a second nothing hits
  you), d-pad left/right roll, d-pad up chase or cockpit view. Keys: mouse turns, W/S, A/D slide (double-tap: dodge),
  Q/E roll, Shift boost, V view.
- **Locks are the fight, both ways.** RB (Tab) picks a target; it also picks itself, the cutter nearest your nose.
  Hold LT (right mouse) with it in your cone (about 17°, under 220 m, in sight) and a ring closes over 1.8 s; red
  means locked. Faster from behind it, half as fast if it's coasting cold. Your guns always swing about 6° onto the lead pip;
  at half a lock about 11°, at a full lock about 23°, and Y (F) fires a seeker
  (6 a fit-out, 70 damage). The cutter fights your lock: past a third it breaks hard across your nose and may go cold,
  near a full lock it dodges sideways (knocks your lock back), and once you have it, it throws chaff (wipes it).
- **They lock you the same way.** A cutter with you in its nose cone builds a lock (2.8 s, half speed while you coast
  cold). Only one hunts you at a time: the others lock at 0.4× speed. Red arcs round the middle of the screen point at each cutter locking you and grow with its lock; a beep
  quickens with the strongest one; LOCKED BY N on the HUD. Unlocked, a cutter's bolts go wide and rare; locked, they
  come in pairs and tight, and the leader fires a seeker (SEEKER INBOUND). To shake it: turn out of its nose, dodge
  (X, knocks every lock on you back by almost half), LB (C) chaff (wipes them all, 6 a fit-out) or let go of the
  thrust and coast cold.
- **The Pilot tree** (15j-pilot, tree "pilot" in `content/skills.js`, its own page "Ship · Pilot" in the Skills screen,
  rows opening on the Reflex + Focus average): you start a pilot with only guns, thrust, boost and turning. Burner
  discipline (boost burns 30% less EN) is the root; under it Target lock (then Seekers, Jammer: locks on you 30% slower)
  and Quick boost (then Chaff, and Perfect boost, then the signature Counter). Without a perk its button says where to
  learn it. Ship kills give 60 XP, raider kills on a spacewalk 30.
- **Enemy ship types** (`content/space/ship-types.js`, `addShipType`): each type says its model, hull, speed, turn,
  stagger, temper and guns. Dart (small, fast, swarms), cutter (fans, sweeps, walls), lancer (hangs back; charges a
  rail shot: a fast line of bolts), hornet (mine clouds that drift and stay, flak that bursts into rings), reaver
  (turret fans, rings, spirals, seekers), warden (a frigate boss: fans, a wheeling cross, triple rings, homing orbs,
  flak). A fight names a type per ship and may change any number for that ship. Models in 18p (`SHIPS`).
- **The ladder** (`content/space/ladder.js`): the training deck's helm flies fight "ladder": dart pack (1), cutter
  raid (2), lancer line (3), hornet nest (4), reaver hunt (5), the Warden (6), in order (`SHIP_ST.ladder`, saved).
  Past the top the last two come round by turns, denser each time (danger +0.25: more bolts, shorter waits).
  `index.html#ship=ID` flies one fight to try it.
- **Perfect dodges and bullet hell** (17k-volleys, `VOLLEY`): bolts are slow (80) and glow as orbs you can read from
  far off, each pattern its own colour. Every cutter round is a fan (5 bolts, 7 once locked on you); every few seconds
  a cutter sweeps a stream of 22 bolts across your path, or throws a wall: a 7 by 7 block with one hole to fly through.
  The reaver charges (sparks, a tone), fires two rings (16 and 24) round one at you, then spins out a spiral for 2 s.
  A bolt does 12; after one hits, the next pass through you for 0.25 s (`SHIP.mercy`), so a pattern costs a hit or
  two, not all of it. With Perfect boost, a bolt that goes
  through you mid-dodge is a perfect dodge (`shipdodged`): the dodge's EN back, your stagger cleared, the dodge ready
  again, and 0.5 s more of bolts passing through you (`STRAIN.perfectIfr`). With Counter (Pilot) time slows for 2.2 s, you turn at nearly full speed, and your cannon
  fires twice as fast and staggers double: the counter. Pad: LB / RB dodge, left-stick click boosts (A next target,
  X chaff). The pause menu's Controls screen has a Flying tab.
- **Energy and stagger** (17i-strain, numbers in `STRAIN`): boost and quick boosts run on EN (100). Boost burns 34 a
  second, each dodge (LB left / RB right, a quick boost: 0.3 s apart) costs 26; it comes back 42 a second 0.7 s after you stop.
  Run it dry and the engines choke (EN OUT) until it's back to 34. Every hit also builds stagger, on you and on them;
  it drains once the hits stop for 1.4 s. Fill a cutter's (100, a reaver's 170) and it's STAGGERED for 2.4 s: it
  drifts and tumbles, can't steer or shoot, a lock on it builds three times as fast and it takes 1.8× damage. Fill
  yours (their hits count 1.8 a point) and you're staggered for 1.1 s: no thrust, slack controls, 1.8× damage. A
  yellow bar under the target's hull bar shows its stagger; yours and your EN sit under your hull.
- **Guns** (RT / click): a kinetic cannon, no lasers. The barrels flash and kick the view; a hit flashes white and
  knocks chips off; a kill breaks the ship into its own pieces, spinning off, the big ones burning, with a ring of
  fire and more blasts after (17g-spacefx). Rounds take time to get there, so the target shows a lead pip
  (a small circle). Cutters jink out of long strings of rounds passing close.
- **Cutters** (`content/space/cutter-raid.js`): two come at you 6 s after launch, and a reaver gunship leads them in
  35 s later. They're fast (34, 44 running), quick-boost sideways across your line every second or two inside 90 m,
  hunt for your tail, break off past you and come round again. Shaking your lock, half the time they strafe instead
  of turning away: guns on you, sliding sideways. Locked on you they fire bursts of four, led right onto your path, so flying straight
  gets you shredded. Their bolts (17, fast at 110) are bright, so you can see them and dodge, or power through by
  staggering them first. The reaver (320 hull) has a turret that swings to follow you and fires whichever way
  it points, and lets go of seekers in salvos of three (28 each).
- **Ship models** (`SHIPS` in 18p-cutspace): your runner steps down to a needle nose, with a blue canopy, swept
  wings with gun pods, two engine pods on pylons that swing with the stick and forward when you brake, a tail engine
  and a dorsal fin. Cutters are dark spines under red armour with mandible guns and forward-swept blade wings that
  fold up when they run. The reaver is half again a cutter's size, plated red, with side sponsons, a turret and a
  radar dish that never stops turning. Moving parts are tagged boxes (`anim` in a model; 17a `drawModel` poses them).
- **The space round you** (17h-field, numbers in `FIELD`): open space (the planet is gone) with a field of 46 slowly
  turning rocks east of the station, a fifth of them veined with glowing blue fuel crystal; a hauler broken in
  three, tumbling, dark but for blinking lights and spitting sparks; haulers crossing far off on their lanes; nav
  buoys blinking along the way out from the dock. Rocks and the wreck are solid: rounds and bolts spark off them,
  seekers burst on them, hitting one bounces you off (over 6 m/s it hurts), cutters steer round them, and they block
  locks both ways: put a rock between you and a cutter to break its lock. Dust motes streak past by your speed, and
  boosting widens the view and drops the camera back.
- **Ships take many hits**: a cutter has 190 hull (the reaver 320), 24 rounds from your cannon. Your runner has
  400, and a cutter's bolt takes 17; they lock you in 1.8 s. A hurt cutter smokes, then burns.
- **Damage stays**: every hit leaves a breach on the runner's plates where it struck (`SHIP_ST.spots`). Your hull is
  what the breaches haven't taken. Below half hull the runner loses top speed, below 30% the guns jam now and then.
  Breaches smoke as you fly, are saved, and survive a reset. Lose the runner and you wake on the deck: the crew towed
  it in at a third of its hull, breaches and all.
- **Walking your runner** (17f-cabin, `content/levels/runner.js`): out in the open, with no fight on and under
  6 m/s, B (E) stands you up. The autopilot squares the runner up and holds it there, and you walk Runner Seven: the
  lock at the stern (its outer hatch takes you on a spacewalk round the runner itself, where it hangs, to weld its
  breaches), the aft passage between the engine room and the cargo hold (lockers: rounds back to 90, stims to 3), the
  commons (the galley heats a ration: +25 health a minute; the mess table; the gear closet on the forward bulkhead),
  the crew bunks and the captain's cabin (bunks: full health; a footlocker to store things), and the bridge at the
  bow: the helm seat behind the flight console under a wide canopy of glass onto the fleet and the Concord. The helm
  puts you back in the seat where you left off, in the cockpit view.
- **The cockpit view** (17l-helm, V or d-pad up; always after sitting down at your own helm): you sit in the runner's
  nose behind the glass: the roof and its ribs overhead, the canopy frame, the flight console in front with three live
  screens: the scanner (contacts round you, the target ringed, a hulk amber, the dock green), hull, energy and
  breaches on the left, seekers, chaff and the lock on the right. The cockpit lags your head: it swings against turns
  and sinks back under thrust.
- **Docking** (17m-dock): docking at the station and boarding a hulk play a short shot from outside first. The
  autopilot swings the runner round and lines it up, cold-gas thrusters puff it in, then it backs stern-first into the
  dock's clamps, or settles over the hulk's back and lowers its collar onto the spine. Amber lamps go green, a clank,
  a hiss: hard seal, and the screen goes dark. E, Space, A or B skips it.
- **Fixing it**: come back to the dock slowly (B / E at the prompt). Then either go out the airlock and weld the
  breaches yourself (the runner sits in the dock past the docking module; each breach glows and sparks, an orange mark
  shows the nearest; float up to it, E or B, and hold still: 0.12 s a point of damage), or ask the **dock crew** by the
  helm to patch it all (a quarter power cell a point). The stall restocks seekers (30 PC) and chaff (8 PC).

## Boarding (17e-board, `content/levels/raider-cutter.js`)
- The cutters' leader isn't blown apart when its hull runs out: its engines die and it drifts, smoking. Once the
  other cutters are gone, come alongside it (within 16 cells) under 10 m/s and B (E) boards it.
- Inside is a level like the deck, played on foot with your own health, rounds and kit: the lock you cut in by, a
  hold of stolen cargo to fight round, a spine corridor with the bunks off one side and the dead engine room off the
  other, and the cockpit at the bow. Low ceilings, red emergency lamps. Four of the crew are aboard (one heavy in the
  cockpit), with the same AI and stealth as the deck's guards: sneak or fight.
- The strongbox in the cockpit holds their take (60 PC, 2 seekers, a can of sealant), once. The lock takes you back
  to your runner, beside the hulk, with the fight won; fly home and dock. Going down inside starts the boarding over.
- A ship in a fight's data with `board: "<level id>"` can be boarded; the level gives `boardExit` and `strongbox`.
