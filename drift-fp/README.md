# The Long Drift: first-person prototype

A quick test of *The Long Drift* in first person, in a chunky retro-3D pixel look with the same
Sweetie-16 palette and dithering as the top-down version (`../drift`). It's a desktop-only, single file:
open `index.html`.

## What it shows
- **Station interiors (raycaster):** Concord Spire, seat of the Fleet Council. It has a hangar, an observation walk
  with windows onto the fleet, the council chamber, and south maintenance. People are voxel models (greedy-meshed, depth-tested against the walls, with a silhouette outline) that turn to face you.
- **A more solid 3D space:** ceiling lamps cast pools of light with occlusion, so corners and wall bases sit in shadow
  and some maintenance lamps flicker. Voxel furniture includes the council table with a fleet hologram, a lectern,
  fuel tanks, a tool cart, benches, a market stall, planters, barrels and a generator, all with collision.
  People have contact shadows, and dust drifts through the lamplight.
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
  You start with the gun holstered: H/Q (or the DRAW button) draws it, which takes a moment. You can't sprint while armed,
  people react to a drawn weapon, and the Unvoted get nervous faster.
- **On-foot combat:** Unvoted squatters in maintenance. You can talk your way past them or shoot it out.
  A log terminal there reveals who sabotaged the courier.
- **Cockpit flight (polygon 3D):** the skiff can be flown any time (free flight from the hangar hatch).
  Turn-and-thrust flight with a cockpit frame, radar and objective markers.
  The scene has the station, traffic, huge ark ships in the distance, and a raider dogfight.
- **Spacewalk:** a first-person EVA through a helmet visor, with thrusters on six axes, an O2 limit,
  a solid hull and drifting debris.
- **Fleet council intrigue:** recover the ballot core, then give it to the Speaker, expose them, take their bribe,
  give it to the Ark delegate, or sell it to the Salvage Union.

## Controls
On a phone held sideways: drag the left thumb as a stick to walk (in the cockpit it steers; hold THRUST or BRAKE),
drag on the right half to look, and use the FIRE, ACT and (on spacewalks) UP/DOWN buttons. Tap dialogue options.

- Click to capture the mouse, then use the mouse to look. Arrow keys also look around.
- **On foot:** WASD to move, H or Q to draw/holster, click or Space to fire (draws the gun if it's away), E to interact, Shift to run (gun away).
- **Cockpit:** W to thrust, S to brake, A/D to roll, click to fire, E to dock or spacewalk.
- **Spacewalk:** WASD to thrust, Space/C to go up/down, Q/E to roll, E to interact.

The title screen also has buttons to jump straight to the cockpit or the spacewalk.
