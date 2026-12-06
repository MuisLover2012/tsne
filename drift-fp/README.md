# The Long Drift: first-person prototype

A quick test of *The Long Drift* in first person, in a chunky retro-3D pixel look with the same
Sweetie-16 palette and dithering as the top-down version (`../drift`). It's a desktop-only, single file:
open `index.html`.

## What it shows
- **Station interiors (raycaster):** Concord Spire, seat of the Fleet Council. It has a hangar, an observation walk
  with windows onto the fleet, the council chamber, and south maintenance. People are voxel models (greedy-meshed, depth-tested against the walls, with a silhouette outline) that turn to face you.
- **On-foot combat:** Unvoted squatters in maintenance. You can talk your way past them or shoot it out.
  A log terminal there reveals who sabotaged the courier.
- **Cockpit flight (polygon 3D):** the skiff can be flown any time (free flight from the hangar hatch).
 ​ turn-and-thrust flight with a cockpit frame, radar and objective markers.
  The scene has the station, traffic, huge ark ships in the distance, and a raider dogfight.
- **Spacewalk:** a first-person EVA through a helmet visor, with thrusters on six axes, an O2 limit,
  a solid hull and drifting debris.
- **Fleet council intrigue:** recover the ballot core, then give it to the Speaker, expose them, take their bribe,
  give it to the Ark delegate, or sell it to the Salvage Union.

## Controls
On a phone held sideways: drag the left thumb as a stick to walk (in the cockpit it steers; hold THRUST or BRAKE),
drag on the right half to look, and use the FIRE, ACT and (on spacewalks) UP/DOWN buttons. Tap dialogue options.

- Click to capture the mouse, then use the mouse to look. Arrow keys also look around.
- **On foot:** WASD to move, click or Space to fire, E to interact, Shift to run.
- **Cockpit:** W to thrust, S to brake, A/D to roll, click to fire, E to dock or spacewalk.
- **Spacewalk:** WASD to thrust, Space/C to go up/down, Q/E to roll, E to interact.

The title screen also has buttons to jump straight to the cockpit or the spacewalk.
