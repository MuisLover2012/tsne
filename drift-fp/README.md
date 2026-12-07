# The Long Drift: first-person prototype

A quick test of *The Long Drift* in first person, in a chunky retro-3D pixel look with the same
Sweetie-16 palette as the top-down version (`../drift`), now lit smoothly with glow, haze and floor sheen.
Open `index.html`: it loads the stylesheet and the scripts below, in order, with no build step.

## Code layout
- `index.html`: the page (HUD, menus, title screen, creator, inventory, pause menu) and the script list.
- `css/style.css`: all styling.
- `js/`, loaded in this order. Each file is one part of the game; they share globals, so the order matters:
  - `01-core.js`: the 320x180 buffer, the palette and its smooth shades, and the finishing pass (bloom, haze, lamp
    glows and light cones, fog, floor reflections).
  - `02-audio.js`: sound effects. `03-voxels.js`: the voxel builder (finer rounded models, level of detail), voxel
    people and their drawing.
  - `04-surfaces.js`: wall, floor and ceiling textures, the station map, props and lightmaps.
  - `05-state.js`, `06-levels.js`, `06b-concord-art.js`, `06c-districts.js`, `07-buildings.js`: game state, level
    switching, the Concord's textures and set pieces, the district generators, interiors.
  - `08-city.js`: factions, day and night, street life, items, jobs and the Pit.
  - `09-ui.js`: HUD helpers and the gamepad. `10-player.js`: your look and the creator.
  - `11-cyber.js`: modules, the Kindled and the clinic. `12-story.js`: dialogue and quests.
  - `13-walk.js`: walking, combat and the raycaster. `13b-stealth.js`: stealth and melee. `14-render3d.js`: the 3D mesh
    renderer and the fleet.
  - `15-flight.js` (flying, space combat, the Breakers), `16-inventory.js` (and the pause menu), `17-spacewalk.js`,
    `18-prologue.js`.
  - `19-main.js`: the title backdrop, input, the main loop, maps and touch controls.
  - `20-save.js`: saving, loading, autosave and Continue.
- `content/`: places and quests as data files, loaded after the engine. `WORLD.md`: the world bible.
- `tools/`: `smoke.js` (quick test), `check-content.js` (checks content files), `audit.py` (unused and repeated code).

## What it shows
- **Title screen:** a slow orbit around the Concord, the fleet's hub ship: two great ring-tubes of city crossing at
  right angles like a gyroscope and meeting at the top and bottom, the glowing reactor Core in the middle with spokes
  out to both rings, and the Loading Bay hanging below on struts with its mouth lit green and a swarm of ships waiting
  to go in. The rings turn slowly on their own axes, each carrying its spokes, and the reactor ring turns too.
  You can fly around it, and the rings, spokes and bay are solid. Arks and traffic drift past, and thousands of ship lights fill the
  dark behind it. The menu in the bottom left offers New drifter, Quick start (a random drifter, no creator, skips the prologue), Cockpit
  (free flight around the Concord), Spacewalk, The story and Controls.
- **Opening zoom:** New drifter and Quick start dive the camera in on the Concord, down to the mouth of the Loading
  Bay and your own skiff, then fade into its cabin. Click or press any key (A on a pad) to skip ahead.
- **Your skiff:** a walkable interior along the south of the map: engine room with the generator, a cabin with a bunk
  and lockers, the galley, and the cockpit with the pilot's seat between consoles and the viewports. You start here.
  The hatch in the cabin's south wall leads out onto Pad 7 of the Loading Bay while you're docked; walk up to the
  skiff in the bay to go back aboard. Sit in the pilot's seat to take the controls (it undocks you). In flight, press F
  (B on a pad) at any time to stand up: the autopilot holds the skiff still while you walk around (not while raiders
  are on you). Sit down again to fly on from where you were. Fly into the green-lit mouth of the Loading Bay to dock, and you're back in the cabin.
- **Things aboard:** look at anything in the skiff and the prompt names it and says what it does:
  power core (recharge flight shields), coolant lines, bunk (+2 health, and you wake up there if you black out),
  med pod (heal to full), armoury locker (restock pistol cells), galley (stim tea: 25% faster for 60 s),
  ship's log (your current job), nav console (distances to the spire and your target) and comms console
  (fleet radio). The location label shows which room you're in.
- **Looking and aiming:** you can look much further up and down, all the way to the floor at your feet. Aiming
  (right mouse / LT) raises the pistol to your eye and zooms in: you look down the sights, a green-dotted rear
  notch framing the yellow front post on the crosshair, and the gun tips to follow your view.
- **Inventory:** I or Tab (Menu on a pad) opens your pack and pauses the game: pistol and cells (draw/holster),
  med patches (use one for 3 health; the market stall now sells them into your pack), credits, active stim tea and
  key items like the copied flight log and the ballot core.
- **Enemies:** the Unvoted wear all-black suits to match their helmets, with a red visor. They sink into and rise
  out of cover through a half-kneel instead of popping between standing and crouching.
- **Character creation:** before you start, you build your drifter in your skiff's cabin, rendered live in the game's
  own lighting, over four tabs (keys 1-4, or LB/RB on a pad). Drag to turn around.
  - *Home ship:* a name and one of seven parts of the fleet: Concord-born, Ark Meridian, Foundry Hulls, Lantern Reach,
    Outer Drift, Unregistered or Earthbound. Each gives its own credits, faction standing or extra skill points.
  - *Face:* the camera moves in close. Sliders for head size, head height, face width, eye height, eye spacing, nose,
    mouth and ears; choices for skin, jaw, eye colour, eye implant (cyan, red or both), brows, face mark (scar, tattoo,
    cyber plate), ten hair styles, hair colour and beard (stubble, goatee, full).
  - *Body:* build (lean, average, broad), jacket, trim, trousers, long coat and pack.
  - *Skills:* four specialist trees (Gunhand, Spacer, Fixer, Survivor), four skills each; a skill needs the one before it.
    You start with 4 points (more for some home ships) and get one more every morning, to spend in the journal (J, SKILLS).
  Randomise rolls everything. Your name shows in the HUD, and Dov greets you by it.
- **Third person:** V (or VIEW on a phone) switches between first person and an over-the-shoulder view of your own voxel
  character, who walks, carries the drawn pistol and fires with a flash from the hand. The camera pulls in when a wall
  is behind you, and steps aside for conversation close-ups.
- **The Concord (raycaster):** the city is huge and built tall. Ceilings are forty to fifty storeys up, walls have
  their own height per cell, bridges and skyways hang between towers, and fog fades the far end of an arm. Every tower
  is drawn storey by storey with its own lit and dark windows (more of them lit at night).
  The Concord is the centre of the fleet and it has two faces: power, energy and politics on one side, poverty and
  crime on the other. It is a dim, slightly dystopian cyberpunk city under a ceiling, never an open sky. What a
  building is made of shows how well people live in it: the rich in black glass and chrome with light running along
  every floor, the middle in ferrocrete hab-stacks with air units bolted on and cage balconies hung with washing, the
  poor in rusting corrugated scrap with stolen power lines strung over the alleys.
  - *Loading Bay:* 27 docking pads with freighters, haulers and landers, gantry pillars with walkways high overhead,
    ships flying in and out, and your skiff on Pad 7. The Spine Line terminal is behind a wall at the back, with a gate
    right next to Pad 7: a concourse under a roof, the platform and the tracks, so the tram never runs through the docks.
  - *The Core:* the reactor column in a round hall, ring walkways around it, the Quiet Hall temple, the Fleet Archive,
    Reactor Control, and Core Station on the south side.
  - *The two arms are empty for now.* Following the dual-circle design, two great ring-tubes cross around the Core. Each is a long open deck under a ceiling forty-eight storeys up, with hull ribs along the
    walls, floodlights, and a lit survey mark every 8 tiles to plan by. The Spine Line maglev runs in its cutting
    along one wall, with one station at the Core end of each arm. The districts are cleared so the city can be planned
    by hand; the old planned city (eight districts, the Pit, clinics, food courts) is kept in `backup/planned-city.html`.
  Each arm is generated from a seed the first time you go there.
- **A more solid 3D space:** ceiling lamps cast pools of light with occlusion, so corners and wall bases sit in shadow
  and some maintenance lamps flicker. Voxel furniture includes the council table with a fleet hologram, a lectern,
  fuel tanks, a tool cart, benches, a market stall, planters, barrels and a generator, all with collision.
  Props are sculpted at 1/32 of a tile (twice the voxel density of the walls' grid) with chamfered edges, cylinders,
  domes and painted detail: bulged barrels with hazard labels, braced crates, slatted benches, valve wheels, cooling
  fins, a slanted console screen, a glass med pod, cans in the vending machine, a flickering brazier flame.
  People have contact shadows, and dust drifts through the lamplight.
- **Characters:** people are sculpted at a finer voxel scale from rounded parts (an oval head with ears, nose and
  brows, shoulders, a waist and hips, tapered arms and legs, boots) and posed by their joints for walking, aiming,
  working and crouching. Smooth shading darkens surfaces as they curve away, so bodies, props and your arms look
  rounded rather than blocky.
- **Detailed rooms:** walls, floors and ceilings use higher-resolution textures with soft shading baked in: rounded
  pipes, pillowed panels, grime that builds up toward the floor. Every room has its own set of wall panels, picked per
  wall so the same box doesn't repeat: pipes, vents and hazard stripes in the hangar and maintenance, info screens on
  the observation walk, wood wainscot and red banners in the council chamber. Floors mix deck plates, gratings and
  hatches, and the ceilings have beams, pipes and vents. Set dressing includes lockers, pipe runs, crate stacks,
  shelving, consoles, a vending machine and braziers, and some crates in maintenance work as extra cover.
- **People with their own lives:** everyone follows a schedule. They walk between rooms, work at crates and terminals, look out
  of windows and argue with each other, with walking animations and overheard lines. Who looks at you depends on the person:
  busy people ignore you, others turn if you step close or you're alone in a room with them, the trader greets you
  at her stall, and the guard keeps an eye on you. Anyone you talk to stops what they're doing, then goes back to it.
  If you stand in someone's way, they wait and say "excuse me". Mirela's stall sells med patches and tea.
- **Cinematic conversations:** talking to someone glides the camera into a head-and-shoulders close-up at their eye level.
  They turn to face you, a key light lifts their face, the room darkens, letterbox bars come in, the HUD hides, and the
  text becomes a subtitle under a name plate. When you leave, the camera glides back to your eyes. Your eye height matches the other characters', so you meet them face to face.
- **Weighty movement:** you speed up and slow down gradually, move slower backwards and sideways, and the camera
  bobs with each step (with footstep sounds). The gun sways as you turn and kicks when fired.
  You start with the gun holstered: H/Q (or the DRAW button) draws it, which takes a moment. People react to a drawn
  weapon, and the Unvoted get nervous faster.
- **On-foot combat:** fights on the sand of the Pit.
  - *Shooting with weight:* a voxel pistol in your hand, lit by the room. Each shot has a layered crack and thump, a muzzle
    flash that lights the walls, a tracer, screen shake, a gun that kicks back, view recoil that climbs and mostly settles,
    and a casing that bounces on the floor. Bullets leave holes and sparks.
  - *Real hit detection:* shots are tested in 3D against walls, floor, cover and bodies. Headshots do more than double
    damage. Hits stagger and knock enemies back, with hit markers (yellow for the head, red for a kill).
  - *Accuracy:* spread grows when you move or fire quickly and tightens when you aim down the sights (right mouse), and
    the crosshair shows it. Magazines hold 12 rounds: R reloads, and fallen Unvoted drop cells.
  - *Moving tactically:* you can sprint with the gun lowered (firing cancels the sprint). C crouches behind crates and
    barrels, which stops bolts and hides you. Crouching while sprinting slides, and double-tapping A/D/S (or Alt) dodges.
  - *Enemies that fight back smartly:* they alternate between pushing to firing spots and falling back to cover, some
    flank you, and they take a moment to react. Only two fire at once, and their slow bolts can be dodged; moving fast
    throws off their aim. A red marker shows where you were hit from.
  - *Arms and animation:* both hands stay on the pistol in first person, forearms included, at the hip and when
    aiming down the sights. Everyone has a walk cycle with a bob and a lean into their movement. Unvoted raise their
    pistols to aim, crouch behind cover, kick back when they fire, flinch from where a shot hit them and topple when
    they die. In third person you walk, aim, crouch and recoil the same way.
- **Third-person flight (polygon 3D):** the skiff can be flown any time (sit in the pilot's seat aboard).
  A chase camera trails the ship, swings round as you turn and drops back as you speed up. The skiff banks into turns,
  and its engines leave an exhaust trail when you thrust. The HUD has an aiming reticle where your guns converge, plus
  radar, speed, shields and objective markers. V switches to the old cockpit view and back.
  The scene has the Concord (with a solid hull), traffic and huge ark ships in the distance.
- **The Breakers (ship graveyard):** out past the Concord (orange marker, about 7.7 km from the bay) lies the place the fleet
  leaves the ships it gave up on, laid out after the sketch and built huge (the stripped hull is over 2 km long): a broken arc of habitat ring on top, a long hull stripped to its
  ribs in the middle, two small torn-off pieces turning slowly, and a big ship snapped in two at the bottom, with clouds of
  junk between them. Six tugs from different parts of the fleet (Salvage Union, Foundry Hulls, Unregistered, Ark Meridian,
  Lantern Reach, Outer Drift) are cutting at the hulls with torches that throw sparks, under red claim beacons and white work
  lights. Three scrap barges haul cut chunks back and forth to the Concord. Stop near an orange SALVAGE marker to suit up,
  float to the spot and cut it loose for 2-3 pieces of scrap (hull plate, copper, circuits, power cells, gyro bearings,
  reactor couplings, nav cores, ship name plates); each spot gives once a day. The Union tender, a lit work ship with a
  crane, buys all your scrap if you stop next to it (or sell it in the city). The hulls are solid when you fly or float.
- **Spacewalk:** a first-person EVA through a helmet visor, with thrusters on six axes, an O2 limit,
  a solid hull and drifting debris.
- **Walk into the towers:** almost every building has a lit door. Towers, offices and shop towers have a lobby with a
  concierge and a lift to every storey (up one, up five, the top, the middle); the floors have a corridor with
  apartments on both sides, windows that look out over the city, bunks, tables and lockers. Bars, the Council Hall,
  the temple, the archive, factories, greenhouses and shacks are one hall each, with the people who work there.
- **People with routines:** residents keep hours. Day workers leave their apartments around half past seven, walk to
  the lift and are gone until six; night workers go out in the evening; pensioners stay home. At night they sleep in
  their bunks. Bars fill up after dark, offices empty at six, and the streets are busiest at rush hour and nearly empty
  at night. Everyone can be talked to: where am I, rumours, what their day is like, and what their job offers.
- **Prologue: The Sealed Tally (the first mission).** New drifter → Begin plays it; Quick start skips it.
  - *Cinematic system:* a new `cine` mode plays scripted shots in space: black bars slide in, title cards fade, subtitles
    rise in (narration in italics, radio voices with a name), fades to black and white flashes, camera shake and a low
    drone. Enter, Esc or Menu/B on a pad skips a scene.
  - *The ambush (about a minute and a half):* you are an unnamed courier flying Runner Seven through **the Long Dark**,
    the open, empty space between the fleet's clusters. In your vault rides the **Sealed Tally**, the outer ships' votes
    on the Turning. Beside you flies **the Vigil**, the ship of **Overseer Anselm Roe**, who watches the sealed votes.
    Out of nowhere three Unchained raiders light up, a red hauler harpoons your vault, a cutting beam cuts the runner in
    two and Oda Vesk tows the vault away into the dark. The raiders and the cutter **Red Tithe** stay behind and latch on
    to the Vigil to take the Overseer.
  - *The wreck:* you wake on the deck with red alarm light pulsing, low health and 240 seconds of air. Find your sidearm
    and the vacuum suit in the cabin lockers, patch up from the emergency kit, read the flight console, then step out
    through the breach. Run out of air and you come round with one more breath.
  - *The crossing:* a long spacewalk (about 170 m) to the Vigil's maintenance lock under her stern. Three Unchained
    sentries in pale suits with red bands and glowing visors glide along the hull and sweep their helmet lamps. A trail of tumbling wreckage, a piece every 9 m or so swinging side to side, runs all the
    way to the lock, with more pieces hanging off the Vigil's belly and others scattered around (about forty in all)
    (torn plates, broken girders, split tanks, bits of keel) lie on the way: they block a lamp, so you can hop from one to
    the next. Stay out of the light and behind the hull or the wreckage.
    You can shoot them, or get close and strike (Q) for a silent takedown. If they see you, they shoot, and the crew
    inside knows you are coming.
  - *The Vigil:* a big ship with many rooms: the maintenance lock, the engine room, the archive hold full of sealed
    ballot boxes, crew quarters, the mess and its chapel (the Red Tithe is clamped to the port airlock there), a
    corridor, the brig (Ilo Marr, a chained bond-broker) and the bridge, where Lieutenant Kesh holds the Overseer. Ten
    Unchained patrol it. Sneak to the bridge and take the three guards there, and Roe lives. If the alarm goes up, they
    start a 60 second count to kill him. Vesk's slate on the bridge says why they did it. Then cross into the Red Tithe.
  - *The run home:* a short cinematic as the Red Tithe pushes off the Vigil, then you fly eight kilometres to the
    Concord. Vesk sends two raiders after you halfway. Dock in the Loading Bay to play the arrival scene (Guard
    shuttles meet you), then report to Commander Ines Halvard. What you tell her and give her (the Overseer, the slate,
    Ilo Marr) changes your standing with the Guard, the Unvoted and the Syndicate. The Courier Office lends you the old
    skiff, and the city is open.
  - The quest is **★ The Sealed Tally** in the journal, with a marker in the two ships and one-line objectives all
    the way.
- **Spine Line maglev:** one line from the Loading Bay up through the Core and out along both arms, with a stop in
  every district. The trains are sleek and wheelless, with a glowing underside, and hover over a lit guideway beam.
  Press E at a train to pick a stop; the ride takes ten minutes of ship time (E skips it).
- **Items:** 35 kinds of things to find, buy, use and sell: street food (noodles, skewers, dumplings, kelp chips,
  soup), drinks, med patches and nano-stims, scrap and valuables (power cells, circuit boards, copper wire, lenses,
  neural tags, holo-pets, Earth coins), contraband (forged IDs, ration cards, Syndicate chips, Council passes, seeds)
  and data shards with stories on them. Look for a glint on the ground: things turn up in alleys and yards, more in
  the poor districts, and they come back the next day. Cooks at the food courts, market stalls, vending machines and
  news kiosks sell things; Mags at the scrapyard buys scrap; the fence buys hot goods. Clinics patch you up for a fee
  that depends on the district (the Free Clinic in the Warrens costs nothing). You can tap a power line for a charged
  cell, but it is a crime, and the Guard will not like it if they see you.
- **Courier work:** the job boards in the bay and the Core work again once the arms have buildings to deliver to.
- **Maps:** a round minimap in the corner turns with you and shows stations, job boards, clinics, food courts, guards
  nearby and your delivery (an arrow at the rim when it is off the map). Press M (or the d-pad up, or click the
  minimap) for the Map screen of the suit menu: a 3D hologram of the deck around you (see The suit menu).
- **Ring Line tram:** a tram platform north of the council chamber, and one in every district. Press E at the tram to
  pick a stop; the ride shows the shaft sliding past (E skips it) and takes 15 minutes of ship time.
- **Crowds:** over a hundred people per arm walk the avenue and the streets and chat as you pass, plus the dock workers
  in the bay and the monks and engineers in the Core.
- **Factions and reputation:** eight factions (Council, Guard, Salvage Union, Ark Meridian, the Unvoted, the Lantern
  Syndicate, the Earthbound and ordinary people). Favours (gifts, rounds, offerings, winning in the Pit) change how they
  see you; the journal's FACTIONS page shows where you stand. Velvet the fence in the Neon Gut sells to friends of the
  Syndicate, and Grandmother Ro in the Warrens takes food money.
- **Day and night:** the ship's clock runs at a minute per second, starting at 08:00. From 19:00 the ceiling lights
  dim and the arms go dark until 07:00, and more windows light up in the towers.
- **The Pit:** a gladiator bout every hour on the hour, twenty minutes long. Two of eight fighters (Brakka the Wall,
  Sister Nine, Iron Pell, Quick Ossa and more) circle and lunge on the sand while the crowd on the tiers roars. Fen the
  bookie takes 20 cr on a fighter and pays 40; bouts you miss are still fought. Marshal Kade lets you fight on the sand
  yourself against one, two or three fighters, for 50, 120 or 250 cr. Go down and the marshals drag you off; go down
  anywhere else and you wake up in your skiff.
- **The Plain Oath and the Kindled:** the Earth died in the Kindling: machines that mended people, a little at a time,
  until there were no people left. The founders swore the Plain Oath (*nothing that thinks, nothing in the body, burn
  only what you must*). Posters, news, the radio and the holograms all repeat it, and people are afraid of tech in the body.
  - *The beam and the Burn:* four thousand years into the trip, the fleet coasts through the Long Dark between stars.
    The fusion heart at the Concord's core beams power to every ship, and the Council decides who gets how much. Every
    third day it raises the beam to the lower decks: **the Burn** (shown next to the clock). See LORE.md for the full story.
  - *The Kindled:* anyone with a module is Kindled, like a vampire or a werewolf in an old story: hidden, feared, and
    spaced through the airlock if caught. Almost nobody carries a module. Most new characters start Plain; the creator's
    MODULES tab lets you start Kindled.
- **Modules (cybernetics):** cybernetics were made on old Earth and abandoned with the other "modern" technologies after
  the Kindling. The fleet lives on the bare minimum as a matter of faith. A handful of hidden scientists, the **wrights**,
  still read the old manuals and refit old modules in secret, like the first scientists working behind the church's back.
  Sable is one of them, behind **the Scratched Door** in the Loading Bay (no sign, just a flame scratched into the rust).
  Seven body slots (brain, eyes, arms, legs, spine, skin, heart) and 21 modules.
  - *The quick:* every module is metal outside and alive inside. Its core, **the quick**, is a thumb of living nerve
    grown from someone's own cells: it bridges the machine to your nerves, it holds that person's memories (which is
    where the ability comes from), it lives on current, and your blood fights it (which is why your body has a limit).
  - *Refitted or new-forged:* every module can be bought two ways. A **refitted** one is old Earth work cut out of a
    wreck or a spaced Kindled: cheap (65% of the base price), but it carries the memories of its dead owner, it
    **stutters** about one time in twelve (half the charge wasted), it murmurs more, and people who knew the owner may
    recognise them in you. A **new-forged** one is built on Sable's bench and imprinted from a recording: expensive
    (160%), never stutters, murmurs less, starts at Guest kinship, and nobody can recognise it.
  - *Memories are the abilities:* every module holds someone's memories, and that is what it does: a choir-keeper's
    calm slows time, a sharpshooter's eye aims for you, a riveter's arm hits for you. Their echoes speak now and then.
  - *Charge and hunger:* active modules burn charge (the amber bar), and it does not come back by itself. If it stays near empty, the quick starves: every minute your modules lose
    kinship until you feed them. Lay a hand on
    a machine (generator, console, vending box, kiosk, lantern, job board, the imprint tanks...) and let them drink:
    **F**, or **LT + right-stick click** on a pad. The lights stutter. Each machine needs about four hours to recover.
    During the Burn, modules trickle current from the walls, cost less, and get louder.
  - *Whispers:* if people see a module wake or see you drink, the **whispers** grow (yellow, then red). Guards count
    double, and fewer people see you at night. At 100% you are exposed: factions turn on you and a **purge squad**
    comes. Leave the area to lose them, or fight them, though they will remember your face. Whispers fade with time
    and sleep.
  - *Kinship and murmur:* the more you use a module, the more it learns you: Stranger, Guest, Kin, Bonded (cheaper,
    longer). Pushing modules hard raises the murmur; at 100% an old owner surfaces: the world doubles in amber, you
    drift, your modules go silent, and anyone watching sees a stranger look out of your face. Sleep quiets them.
  - *Tolerance:* your blood only accepts so much foreign quick (8 at first; Sable's draught calms it, up to 16).
  - *The modules:* Brain: Stillwater Core (time slows), Archive Knot (+1 skill point, more charge), Duelist's Knot (more
    damage, see enemy health). Eyes: Heartsight (see heartbeats through walls), Deepshift Eyes (see in the dark),
    Gunner's Eye (zoom and tight aim; wake it to **lock on**: for 6 seconds your aim pulls onto the nearest enemy and
    every shot finds their head). Arms: Riveter's Fist (huge punch), Steady Wrists (no recoil, fast reloads), Spark
    Palms (shock everyone near you). Legs: Courier Springs (fast sprint and dodge), Moth Feet (silent), Ram Shins (rush
    that knocks people down). Spine: Startle Wire (twist away from shots), Fever Wire (fast for 8 seconds, then slow for
    3). Skin: Hull Plates (+3 health), Scale Mail (shots glance off), Ghost Veil (turn invisible). Heart: Spare Heart
    (get up once a day), Mender (slow healing), Void Lung (more air, faster charge in the Burn).
  
  Active modules go on keys 1-7 (pad: d-pad left/right/down and right-stick click, hold LT for the next ones). The
  **sparring floor** behind the workshop sends holo-partners at you, out of sight; modules learn you twice as fast
  there. The journal's MODULES page shows your modules, whose memories they hold, kinship, murmur and whispers. Wrecks
  in the Breakers sometimes hold a dead module (100 cr off a refit). Modules show on your body as dull gunmetal with
  copper joints and amber light. Almost nobody else carries one, and those who do hide it.
- **Combat, stealth and healing:**
  - *Healing:* carry med patches (some enemies drop them when they fall). Press **G** (pad: **LB**)
    to inject one: it heals over a few seconds. Out of a fight you slowly heal back to half health. At low health the
    screen edges go red and you hear your heart.
  - *Melee and takedowns:* **Q** (or middle-click; pad: tap **Y**) strikes with the gun butt or your fist. An enemy who
    hasn't seen you, is staggered, or is hurt enough for your level (more skill points, more reach) is taken down by
    the strike. A red skull over a head and **Q · TAKEDOWN** on screen show who can be finished. Hold **Y** on a pad to
    draw or holster; **H** does it on the keyboard.
  - *Stealth:* some places (like the Vigil) start quiet. Enemies patrol and look in a cone in front of them. Each guard
    has a **detection meter**, a small bar over his head that fills yellow, then red, while he makes you out. The meter
    under the objective shows the guard closest to seeing you. Crouch and stay in the dark to fill it slower.
  - *Stealth stat (1 to 10):* how fast meters fill and how far guards see you. It comes from your home (Ark Meridian
    +1, Lantern Reach +1, Unregistered +2), the new **SHADOW** skill tree (Soft Step, Low Profile, One With the Dark,
    Clean Kill) and the dampers implant. It is shown under the meter.
  - *One guard at a time:* a full meter means that one guard has seen you. He opens fire and calls it in, with a red bar
    over his head counting down. Drop him before the call goes through and the rest of the deck never knows. Lose him
    for a while and he goes back to hunting for you. His gunfire draws the guards nearby, and those who see you or hear
    the shots up close join in. Once the call goes through, the whole deck is on alert.
  - *Suppressor:* your pistol comes with one fitted (the wreck's weapons locker; the skiff's armoury locker has one too).
    A suppressed shot is a soft cough heard only a few steps away, with a small flash, and body shots hit a little
    softer. Take it off or put it back on in your pack (I).
  - *Cover:* rooms and holds are filled with crates, lockers, machines and pillars to hide behind.
  - *Sound:* footsteps, your shots, enemy shots, bullets hitting near you, healing, takedowns and alarms all have sound.
- **Ship combat:** A/D slide the ship sideways, and a double-tap (pad: **RB**) throws it into a quick dodge that
  bullets pass through. The raider nearest your nose locks on by itself; **T** (pad: **LB**) picks the next one. Your
  guns swing up to 40 degrees off the nose to hit a locked target, so you can slide and dodge while you shoot. Red
  brackets, a health bar and a lead pip mark the lock; arrows at the screen edge show raiders out of view, and they
  flash with an **INCOMING** warning when one lines up a shot. Enemy shots are slower, bigger glowing bolts you can see
  coming. Q/E roll.
- **Spacewalks** are in first person, from inside your helmet: a visor rim, your gloved hand and pistol (it trails
  your turns and kicks when it fires; right-click raises it to your eye), and dust drifting past so you can feel
  your speed. The view leans into sideways drift. **Alt** (B on a pad) is a hard burst from the shoulder jets, to
  dodge a bolt or get out of a lamp. **V** switches to the old third-person camera. Thrusters are stronger,
  **Shift** boosts (it burns air), and the suit stops itself when you let go and rolls itself level. Click shoots your pistol (silent in vacuum, but anyone looking sees the flash) and **Q** strikes.
- **Looks:**
  - *Light:* shading is smooth instead of banded. Lamps glow in hazy air, with soft cones of light falling to the
    deck; far rooms fade into tinted air instead of black; screens, engines and muzzle flashes bloom. Models are
    built at twice the detail with rounded edges, and the hard black outline round people and props is now a faint
    shadow. Decks have a soft sheen that mirrors walls, lit panels and ceiling lamps, wetter or more polished in
    patches and stronger at a glancing angle; the fine relief in every texture (bevels, grain, rivets) shows more.
  - *Speed:* far-off people and props switch to a simpler model where the finer one would be under a pixel, models
    are built faster and in spare time, and the 3D and post passes allocate almost nothing per frame.
  - *Surfaces:* wall, floor and ceiling textures are twice as detailed up close: crisp bevels on every seam, rivets,
    metal grain, scratches, worn specks, drips, and tread plate on deck floors. Far away they switch to the simpler
    version so they don't shimmer. Bright light no longer washes surfaces flat.
  - *Crates* are built at twice the voxel detail: thin planks with hairline grooves, a slim frame, a brace, small
    bolted corner caps, a paper label and worn paint. Walls carry pilasters, pipes, ducts and machines.
  - *Ships* are shaped hulls (tapered noses, round engines, wings and fins). Every engine is a dark flared bell with
    cooling ribs, a white-hot throat and a shaped flame, and throws a stream of sparks when it burns. The little ships
    waiting at the bay and the debris are shaped too, not boxes.
  - Text sits on dark panels with an outline so it stays readable, and **[ / ]** turns the brightness down or up.
## Depth in the surfaces, and the mood
Every wall, floor and ceiling texture has a height map (`heightMap` in `js/04-surfaces.js`). Rims, frames and plates stand
out, and gaps, vents and glass sit deeper. Up close, the raycaster slides each texel by its depth as you move (parallax,
`PLXD` in `js/01-core.js`), so a hatch window sits behind its brim and floor seams sink in. Raised parts catch a little
more light and sunk parts a little less (`PLXAO`), and the bevels are lit from above. By default, the lighter colours of a
texture stand out and the darker ones sink. A texture can set its own heights per colour with `ht: { colour: 0..1 }`
(see the hatch `H`).

A few real 3D pieces (`js/04b-dressing.js`) are scattered sparsely. These are pipe runs, a conduit, a pillar now and then,
and the odd beam or duct across a corridor. They sit only on plain wall, never by a door, hatch or screen.

The final picture gets a mood grade in `present()`: a soft darkening toward the edges, a faded tone curve (blacks lifted a
touch, everything above them darker and flatter), colours muted a quarter of the way to grey, a cold tint in the deep dark,
and a fine moving film grain that leaves pure black alone (`MOOD = 0` turns it off).

In a spacewalk, looking up or down stops just short of straight up or down, relative to the nearest big hull, so the suit's
self-righting can never flip you over. You leave the wreck facing the Vigil's maintenance lock, so holding forward takes you
straight to it. Bumping a hull or a piece of wreckage stops you against it and lets you slide along, instead of throwing
you back. The third-person camera slides in toward you rather than sitting inside wreckage. Controllers without the
browser's standard layout (some Xbox pads on Linux or in Firefox) are read correctly, so a resting trigger no longer
turns the view on its own, and the stick dead zone is a little wider for worn sticks.

**The dot dither.** After the grade, every pixel is pulled toward the base 16-colour palette (plus half-steps and a
blue-grey ramp) through a fixed 4x4 dot pattern, so gradients break into the checker dots of the older look while
edges and textures stay sharp. `DITH` in `js/01-core.js` sets how strong it is (0 turns it off), `DSPR` how wide the
dotted bands are.

## The HUD
The screen is kept clear:
- **Top:** a compass, a thin white line over the half of the world in front of you. Your tracked goal is a gold
  diamond with its distance (an arrow at the end when it is behind you); guards who have noticed you are triangles.
  The objective shows under it for 8 seconds when it changes, and the stealth meter appears when someone is watching.
- **Top left:** a small round minimap that turns with you.
- **Bottom left:** the health bar (a shield bar when flying, health and air on a spacewalk).
- **Bottom right:** shots left in your gun.
- Med patches and credits are at the top of the suit menu (Tab). The controls list is on the title screen under Controls.

## The suit menu
**Tab** or **I** opens the suit menu, and the game waits while it is open. A pixel wheel on the left picks one of four
screens; its lit arc swings to the one you chose. Each screen has its own colour, and the menu tilts a little toward
your mouse.
- **Equipment (Tab, I):** your pack as tiles, and your seven module slots pinned around a figure of you on a pegboard.
- **Skills (K):** the five trees side by side on a circuit board, each skill wired to the one before it. E takes one.
- **Ship log (J):** active and finished quests, your standing with each faction, and the places you have found. A
  quest opens on a datapad with its objectives; E tracks it on the compass.
- **Map (M, or click the minimap):** a 3D hologram of the deck around you on a round projector table. It turns slowly
  by itself; Q/R or the arrow buttons turn it, drag to turn and tilt, scroll or +/- to zoom. W/S steps through you,
  your goal and the landmarks, and the hologram glides to each one.

Press a screen's key again, or Esc, to close. On a pad: LB/RB change screen, d-pad chooses, A uses, B closes, and
d-pad up opens the map while walking.

## Saving
The game saves itself a moment after you arrive somewhere new, on foot. You can also save from the pause menu
(**Save**, or X on a pad). **Continue** on the title screen loads the last save. A save keeps you, your gear, quests
and where you stand, but not what changed inside a place (a guard you dropped is back).

## Pause and main menu
**P** or **Esc** pauses the game, with **Resume**, **Save** and **Main menu**. On a pad, press View in the inventory
to pause; then A resumes and Y goes to the main menu.

## Test rooms
**Test rooms** on the title screen skips the story and puts you, armed, in two bare rooms: an empty one, and one
past a door with a single unaware guard on patrol. Use the console in the first room (or go down) to reset
everything. It never saves. This is the place to try a system on its own.

## Content files
Places and quests are data files in `content/` (see `content/README.md`), checked by
`node tools/check-content.js`. Names and tone follow `WORLD.md`, the world bible.

## Controls
- **Xbox controller (or any standard gamepad):** plug it in or connect it over Bluetooth, then press a button. The
  on-screen hints and prompts switch to controller buttons, and the pad rumbles when you fire, get hit or score a kill.
  - *Menus:* d-pad or stick to choose on the title screen, A to select, B to close a panel; in the creator, d-pad up/down picks
    a row and left/right changes it (A also steps through), the right stick turns your character, Y randomises and
    Menu begins. Menu in game opens the inventory. In conversations, the D-pad or left stick picks an option, A chooses and B leaves.
  - *On foot:* left stick to move (analog speed), right stick to look, RT to fire, LT to aim down the sights, X to reload,
    B to crouch (slides while sprinting), RB to dodge, LB to inject a med patch, tap Y to strike (hold Y to draw or holster), left-stick click to sprint, A to
    interact, View for third person.
  - *Flight:* left stick is the throttle (push up to thrust, pull down to brake and then reverse, sideways to slide),
    right stick to steer (turning eases in and out), RT or A to fire, LT to boost, LB for the next target, RB to dodge,
    X to dock or spacewalk, Y or View to switch between chase and cockpit views.
  - *Spacewalk:* left stick to move, right stick to look, RB to go up, LB to go down, LT to boost, RT to shoot, Y to
    strike, B to burst sideways, View to switch view, A to interact.
On a phone held sideways: drag the left thumb as a stick to walk (in the cockpit it steers; hold THRUST or BRAKE),
drag on the right half to look, and use the FIRE, ACT and (on spacewalks) UP/DOWN buttons. Tap dialogue options.

- Click to capture the mouse, then use the mouse to look. Arrow keys also look around.
- **On foot:** WASD to move, mouse to look, click or Space to fire (draws the gun if it's away), right mouse to aim, R to reload,
  Shift to sprint, C to crouch (slide while sprinting), double-tap A/D/S or Alt to dodge, H to holster, Q or middle-click to strike, E to interact, G to inject a med patch, V for third person, [ and ] for brightness.
  On a phone, the AIM, RELOAD, CROUCH and DODGE buttons do the same.
- **Flight:** W to thrust, S to brake and then reverse, A/D to slide (double-tap to dodge), Q/E to roll, click to fire, T for the next target, E to dock or spacewalk, V for chase or cockpit view.
- **Spacewalk:** WASD to thrust, Space/C to go up/down, Shift to boost, Alt to burst, click to shoot, right-click to aim, Q to strike, E to interact, V for first or third person.

The title screen also lets you jump straight to the cockpit or the spacewalk.
