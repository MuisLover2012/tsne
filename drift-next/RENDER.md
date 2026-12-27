# The picture (26 Dec): how a frame is made

Two looks, one pipeline. **Film** (`SET.pic` 1080, where a computer starts): smooth, up to 1080 lines. **Pixels** (240 to 540 lines, where a phone starts): the
older look with whole square pixels, with the same light and materials but no smoothing over time and no motion blur. Settings: Picture, Motion blur.

| step | where |
|---|---|
| Shadow maps, as before | 06 |
| **Room light**: each room is photographed all round in HDR from inside (6 sides of 64), folded into one square picture and made rougher step by step. Surfaces mirror it (bent to the room's walls) and take its light. The room you enter is done at once, others a side a frame; again when you walk 5 m, and every 20 s | 06b, `ENV_GLSL`, `ENVMAKE_FS` in 03b |
| **Depth first**, so hidden points are never lit | `depthFirst` in 06, `DEPTH_VS` |
| **Surfaces**: GGX gloss, Smith, Fresnel; metal and roughness per `KIND`; a map per kind (lean, roughness, hollows; 512 points, made by the card at load) | `SCENE_FS` in 03, `MATMAP_FS`, `GLOSS_GLSL` in 03b |
| Written besides the colour: which way it looks and how rough, what it mirrors and its room, how it moved | `marks()` in 03b |
| **Half size**: corners, contact shadows toward the strongest lamp, lit air, reflections found on the screen (where they miss, the room's picture stays) | `AIR_FS` in 03 |
| Calmed, laid together, far air takes the room's colour | `CALM_FS`, `JOIN_FS` in 03c |
| **Over time**: anti-aliasing that also makes a small picture big | `TIME_FS` |
| **Motion blur** along each point's own movement, a 180 degree shutter at Full, half that at Soft | `QUICK_FS`, `SMEAR_FS` |
| Glow, the eye that gets used to the dark (little: the dark hides you), film curve, night-blue and amber, grain | `DOWN_FS`, `UP_FS`, `PUPIL_FS`, `FINISH_FS` |

## Rules
- A shader that draws surfaces writes four pictures: use `MARKS_GLSL` and call `marks(...)`. One that draws light, glass or smoke writes one: call `glMarks(false)` before it and `glMarks(true)` after (`glassOn` does it).
- Send `viewJit(CAM.vp)` as `uView`, never `CAM.vp`; for places on the screen (HUD) use `CAM.vp`, or the words tremble.
- A mover tells where it was a frame ago by itself (`partWrite`); a thing in space too (`t.was`).
- `LEVELS`: `out` is the part of the finished picture's lines it keeps (finishing costs as much as drawing). A fight has a level of its own (`paceLoud`): one lighter from its first moment, no motion blur, quicker to go down, and back when it is quiet. F3 shows the level.
- `LEVELS`: `share` is the part of the lines that is drawn in the film look. It begins at 2; `drawPace` goes down when frames are late, and up when the card says it is under 6.5 ms (`GPUTIME`, only where the browser tells: Chrome).
- `ROOMLIGHT.on = false`, `DRAW.first = false`, `SET.smear = 0`, `DRAW.h = 360; drawSize()` turn parts off, to compare.
- No real graphics card has measured this yet. On the software card here a point costs about 1.5 times what it did.
