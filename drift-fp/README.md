# The Long Drift: first-person prototype

A quick test of *The Long Drift* in first person, in a chunky retro-3D pixel look with the same
Sweetie-16 palette and dithering as the top-down version (`../drift`). It's a desktop-only, single file:
open `index.html`.

## What it shows
- **Title screen:** a slow orbit around the Concord, the fleet's hub ship: a glowing reactor ring in the middle, two
  great arms of city running out from it in different directions, and the Loading Bay hanging underneath with its mouth
  lit green and a swarm of ships waiting to go in. Arks and traffic drift past, and thousands of ship lights fill the
  dark behind it. The menu in the bottom left offers New drifter, Quick start (a random drifter, no creator), Cockpit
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
- **Character creation:** before you start, you build your drifter in your skiff's cabin, with head size (small, medium, large), chin (pointed, round, square, strong) and ten hair styles
  (short, long, bun, ponytail, fringe, afro, buzz, crest, mohawk, shaved), rendered live in the game's own
  lighting. Drag to turn around. Choose a name, an origin (Guard veteran: faster reloads and less recoil; Dock mechanic:
  two extra health; Concord courier: 60 more credits), skin, hairstyle and colour, beard, jacket, trim, trousers and a long
  coat, or randomise. Your name shows in the HUD, and Dov greets you by it.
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
  - *The arms are planned like a real city.* The Spine Line maglev runs in its own walled cutting along one side, with
    a station for every district: a platform under a glass roof with lit platform screen doors, a hall with pillars,
    and a station square in front. Behind it lies a tight street grid: Spine Way, the Upper and Back Deckways, cross
    streets and avenues between districts, and the Promenade down the middle. Each district gate is a checkpoint, and
    drones patrol the Promenade.
  - *No dead space.* Every block has a use: shops, homes you can enter, clinics, food courts, a scrapyard, job boards.
    The empty lots and the outer ring of filler blocks are gone, and the Pit sits inside the arm's last district.
  - *Sunward Arm:* Spire Heights (corporate spires on podiums, the Council Hall with its portico, Founders' Plaza with
    a colossus, private residences), Bright Mile (arcades under ad boards, the Stack Market hall, the tarp bazaar),
    Hollow Row (hab-stacks round sealed courtyards with archways, slab blocks, a school, Ration Park under grow-lights)
    and Hydro Decks (grow-light trays, grow halls, ration depots, and the Last Tree: the only living tree left,
    fenced and owned by the Council).
  - *Darkward Arm:* Neon Gut (bars, the Lantern Club, the night market, hotels), Foundry Deck (smelters, coolant tank
    yards, the Union Hall), The Warrens (scrap shanties in rows of alleys round the water Pump, rotting stacks) and, at
    the far end of the arm with its own grounds, The Pit: the gladiator arena, with tavern rows and the fighters'
    barracks on Champions' Walk.
  Parks are synthetic: turf in panels under a lattice of pink grow-lights, engineered trees in steel planters.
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
- **No story for now:** the old quests are gone so the city can come first. The journal's PLACES page fills up as you
  discover the bay, the Core and the eight districts.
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
- **Courier work:** every station has a job board. Pick a parcel, carry it to a door elsewhere in the Concord, press
  E there to deliver and get paid. Jobs in the other arm pay more.
- **Maps:** a round minimap in the corner turns with you and shows stations, job boards, clinics, food courts, guards
  nearby and your delivery (an arrow at the rim when it is off the map). Press M (or the d-pad up, or click the
  minimap) for the full map of the arm, with district names, every service, you, and your delivery.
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
## Controls
- **Xbox controller (or any standard gamepad):** plug it in or connect it over Bluetooth, then press a button. The
  on-screen hints and prompts switch to controller buttons, and the pad rumbles when you fire, get hit or score a kill.
  - *Menus:* d-pad or stick to choose on the title screen, A to select, B to close a panel; in the creator, d-pad up/down picks
    a row and left/right changes it (A also steps through), the right stick turns your character, Y randomises and
    Menu begins. Menu in game opens the inventory. In conversations, the D-pad or left stick picks an option, A chooses and B leaves.
  - *On foot:* left stick to move (analog speed), right stick to look, RT to fire, LT to aim down the sights, X to reload,
    B to crouch (slides while sprinting), RB or LB to dodge, left-stick click to sprint, A to interact, Y to draw or
    holster, View for third person.
  - *Flight:* left stick to steer, RT to thrust, LT to brake, A to fire, LB/RB to roll, left-stick click to boost,
    X to dock or spacewalk, Y or View to switch between chase and cockpit views.
  - *Spacewalk:* left stick to move, right stick to look, RB/RT to go up, LB/LT to go down, A to interact.
On a phone held sideways: drag the left thumb as a stick to walk (in the cockpit it steers; hold THRUST or BRAKE),
drag on the right half to look, and use the FIRE, ACT and (on spacewalks) UP/DOWN buttons. Tap dialogue options.

- Click to capture the mouse, then use the mouse to look. Arrow keys also look around.
- **On foot:** WASD to move, mouse to look, click or Space to fire (draws the gun if it's away), right mouse to aim, R to reload,
  Shift to sprint, C to crouch (slide while sprinting), double-tap A/D/S or Alt to dodge, H or Q to holster, E to interact, V for third person.
  On a phone, the AIM, RELOAD, CROUCH and DODGE buttons do the same.
- **Flight:** W to thrust, S to brake, A/D to roll, click to fire, E to dock or spacewalk, V for chase or cockpit view.
- **Spacewalk:** WASD to thrust, Space/C to go up/down, Q/E to roll, E to interact.

The title screen also lets you jump straight to the cockpit or the spacewalk.
