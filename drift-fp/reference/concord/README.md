# The Concord: reference model

The station hub as seen from outside (title screen, flight, spacewalks), exported from the game.

- `concord.obj` + `concord.mtl`: the exact game geometry, 14 parts, about 7,800 faces, colours from the game palette
  (materials ending in `_lit` glow). Opens in Blender, any online OBJ viewer, or most 3D apps.
- `front.png`, `side.png`, `top.png`, `three_quarter.png`: the model drawn by the game's own renderer.
- Rebuild all of it with `node drift-fp/tools/export-station.js`.

## Parts and sizes (game units)
| part | what it is | built by (`js/14-render3d.js`) |
|---|---|---|
| core | the central hub where the rings meet | `coreQuads` |
| ring1, ring2 | two crossed habitat rings, radius 900, tube 95; ring 1 in the x-y plane, ring 2 in the y-z plane, each turning slowly on its own axis | `ringQuads` |
| spoke1-6 | spokes from the hub out to the rings | `spokeQuads` |
| bay | the loading bay hanging below, 520 x 200 x 400, centred at (-680, -1150, 300) | `bayQuads` |
| swarm | small ships around the bay mouth | `swarmQuads` |
| strut1-3 | struts from the bay roof up to the rings | `strutQuads` |

The layout constants (`C_RING`, `C_TUBE`, `C_RB`, `C_BAY`, `C_RINGS`, `C_SPOKES`) and the part list `STN` sit next to those
functions. The OBJ flips z so it opens the right way round in right-handed tools.
