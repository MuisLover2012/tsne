# The Long Drift: first-person prototype

A quick test of *The Long Drift* in first person, in a chunky retro-3D pixel look with the same
Sweetie-16 palette and dithering as the top-down version (`../drift`). It's a desktop-only, single file:
open `index.html`.

## What it shows
- **Title screen:** a slow orbit around the whole colony from far out in the dark: thousands of ships in a dense disc,
  the big arks as lit hulls, shuttle traffic moving between them and the Concord Spire's beacon at the centre. The menu
  in the bottom left offers New drifter, Quick start (a random drifter, no creator), Cockpit,
  Spacewalk, The story and Controls. Use the mouse, the arrow keys/W/S and Enter, or the d-pad/stick and A.
- **Opening zoom:** New drifter and Quick start dive the camera from the edge of the colony down through the fleet,
  past Concord Spire, to the yellow marker on your own skiff docked there, then fade into its cabin. Click or press
  any key (A on a pad) to skip ahead.
- **Your skiff:** a walkable interior along the south of the map: engine room with the generator, a cabin with a bunk
  and lockers, the galley, and the cockpit with the pilot's seat between consoles and the viewports. You start here.
  The hatch in the cabin's south wall leads into the hangar while you're docked; from the hangar, the hatch in the
  west wall takes you back aboard. Sit in the pilot's seat to take the controls (it undocks you). In flight, press F
  (B on a pad) at any time to stand up: the autopilot holds the skiff still while you walk around (not while raiders
  are on you). Sit down again to fly on from where you were. Dock at the spire and you're back in the cabin.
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
  two extra health; Spire courier: 60 more credits), skin, hairstyle and colour, beard, jacket, trim, trousers and a long
  coat, or randomise. Your name shows in the HUD, and Dov greets you by it.
- **Third person:** V (or VIEW on a phone) switches between first person and an over-the-shoulder view of your own voxel
  character, who walks, carries the drawn pistol and fires with a flash from the hand. The camera pulls in when a wall
  is behind you, and steps aside for conversation close-ups.
- **Station interiors (raycaster):** Concord Spire, seat of the Fleet Council. It has a hangar, an observation walk
  with windows onto the fleet, the council chamber, and south maintenance. People are voxel models (greedy-meshed, depth-tested against the walls, with a silhouette outline) that turn to face you.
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
- **On-foot combat:** Unvoted squatters in maintenance. You can talk your way past them or shoot it out.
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
  A log terminal there reveals who sabotaged the courier.
- **Third-person flight (polygon 3D):** the skiff can be flown any time (free flight from the hangar hatch).
  A chase camera trails the ship, swings round as you turn and drops back as you speed up. The skiff banks into turns,
  and its engines leave an exhaust trail when you thrust. The HUD has an aiming reticle where your guns converge, plus
  radar, speed, shields and objective markers. V switches to the old cockpit view and back.
  The scene has the station, traffic, huge ark ships in the distance, and a raider dogfight.
- **Spacewalk:** a first-person EVA through a helmet visor, with thrusters on six axes, an O2 limit,
  a solid hull and drifting debris.
- **Quests:** the story is built from quests written as data (a list of steps, each finished by something you do,
  and named outcomes), so new storylines, side quests and places can be added without touching the engine. Today there
  is the main quest (The Ration Accord, five endings) and six side quests: who silenced the courier, trouble in the south
  bay, a seal for Dov, a name in the dark (the pilgrim), the lost amendment (Tomas) and Ona and Bek's bet, several with
  more than one outcome. New quests, updates and completions pop up in the top right. The tracked quest drives the
  objective line and a marker that points the way (also through your skiff's hatch when the goal is on the other side).
  J opens the journal: the inventory now has PACK, QUESTS (track any active quest) and PLACES (what you've discovered)
  pages, switched with A/D or LB/RB. A south maintenance pair of pillars was added from the Drift Builder.
- **The ring and its districts:** Concord Spire sits in a ring of eight districts around the great shaft, each its own
  60×60 map generated from a seed the first time you visit: Hollow Row (homes and tree plazas), Bright Mile (market),
  The Warrens (slums), The Drum (stadium), Greenway (gardens), Foundry Deck (industry), Neon Gut (nightlife and the
  black market) and Quiet Hall (temple and archive). Streets, blocks with rooms you can enter, plazas and a landmark,
  with their own walls, floors, props and lamps. Windows on the tram platforms look down the shaft.
- **Ring Line tram:** a tram platform north of the council chamber, and one in every district. Press E at the tram to
  pick a stop; the ride shows the shaft sliding past (E skips it) and takes 15 minutes of ship time.
- **Crowds:** 20 to 50 people per district walk the streets, and chat as you pass; shopkeepers, bartenders, fixers,
  gardeners, archivists and monks work in the rooms. Everyone can be talked to: where am I, rumours, and what their
  job offers (patches and cells, a drink or a round for the room, a tomato, an offering at the shrine).
- **Factions and reputation:** eight factions (Council, Guard, Salvage Union, Ark Meridian, the Unvoted, the Lantern
  Syndicate, the Earthbound and the ring commons). Quest outcomes and favours (gifts, bets, rounds, offerings) change
  how they see you; the journal's FACTIONS page shows where you stand. Liked factions greet you by name and charge less,
  disliked ones charge more, and the Syndicate's fence on the Neon Gut platform won't deal with you below neutral.
- **Day and night:** the ship's clock (shown under your credits) runs at a minute per second, starting at 08:00. From
  19:00 the sun-line in the shaft dims and the districts go dark until 07:00. Day people go home at night, night people
  fill the Neon Gut, and shops and the archive close.
- **Shaftball in the Drum:** Ironside (orange) play the Gardeners (green) at every even hour for forty minutes. Watch
  from the stands: five a side, a ball and two goals, the score in the corner and the crowd shouting goals. Fen the
  bookie on the Drum's platform takes 20 cr on a winner and pays 40 (a draw returns your stake). Missed matches are
  still played, and bets settle wherever you are.
- **Fleet council intrigue:** recover the ballot core, then give it to the Speaker, expose them, take their bribe,
  give it to the Ark delegate, or sell it to the Salvage Union.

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
