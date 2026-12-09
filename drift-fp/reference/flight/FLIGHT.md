# Flight in The Long Drift (drift-fp): notes for borrowing ideas

This folder holds copies of the flight code from the older prototype `drift-fp/`, for inspiration only:
- `15-flight.js`: taking the helm, the flight model, space combat, the chase and cockpit cameras, the HUD, the Breakers
  salvage yard.
- `14-render3d.js`: the small 3D mesh renderer that draws ships and the station, plus the ship and station models.

The files are not standalone. They share globals with the rest of drift-fp (`S`, `keys`, `PAD`, `TOUCH`, `toast`, `snd`,
`sfx`, `W`, `H`, the frame buffer, `stepSpaceParts` in `17-spacewalk.js`, …). Lift ideas and numbers rather than whole
files. The originals live in `drift-fp/js/`; if they differ from these copies, the originals are newer.

## The feel in one paragraph
An arcade-like space flight with weight. The ship is the camera (`CAM` = position + right/up/forward vectors). Turning
eases in and out, the throttle pulls the velocity toward a target instead of setting it, and when you let go the ship
coasts but its momentum swings round with the nose, so turns never skid like on ice. Guns lock on by themselves and
swing up to 40 degrees off the nose, so you can slide and dodge and still hit things.

## How it works (`updFly(dt)`, 15-flight.js)
### Steering
- Inputs: mouse (direct, 0.0022 rad per pixel), arrow keys, pad right stick, touch stick. Q/E roll.
- Keys and sticks don't set the turn rate directly. They set a wanted rate, and the actual rate eases toward it:
  `rate += (want - rate) * min(1, dt*7)`. That takes the snap out of digital keys.
- Stick curve `curve(v) = sign(v)*v*v*0.65 + v*0.35`: fine control near the centre, fast at the edge.
- Rates: yaw 1.2 rad/s on keys (1.7 on pad), pitch 1.2 (1.5 on pad), roll 1.6.
- Rotation helpers in `14-render3d.js`: `yawB`, `pitchB`, `rollB` turn a basis in place and keep it orthonormal;
  `basis(forward, up)` builds one.

### Throttle and momentum
- W: full speed ahead, 110 units/s (170 with Shift boost). S: brake, then reverse slowly at up to 40.
- Velocity is pulled toward a target: `v += (target - v) * min(1, dt*k)`, with k = 0.9 for thrust,
  1.6 when braking at speed, and 0.8 in reverse.
- **Coasting:** with nothing held, the target is `forward * (current forward speed * 0.99)`. The ship keeps its
  speed but the velocity follows the nose. This one line is most of why it feels good.
- Side thrusters (A/D): add `right * 48` to the target, to slide out of the line of fire.
- **Dodge** (double-tap A/D): instant +85 sideways kick, 0.55 s of no damage, 1.4 s cooldown, a puff of particles and
  a rumble.

### Collisions
`stationHit(p)`, `yardHit(p)`, `hollowsHit(p)` return a push-out normal and depth. The ship is pushed out, its
velocity flipped and cut to 30% (`v *= -0.3`), and the shield loses a point. Simple boxes and rings, no mesh collision.

### Combat
- **Auto-lock** (`lockTick`): the nearest enemy within 800 units and about 26 degrees of the nose locks on by itself.
  The lock drops past 1400 units. T or LB cycles targets (`cycleLock`), sorted by angle from the nose.
- **Lead aim** (`leadPt`): aims at `target + (target velocity - ship velocity) * distance/420` (420 = bolt speed).
- **Gimballed guns:** two guns at ±2.5 right and 1.5 down. If the lead point is within 40 degrees of the nose
  (`GIMBAL`), the bolts fly at it with a tiny random spread; if not, straight ahead. They fire every 0.16 s, and each
  bolt inherits the ship's velocity.
- **Raider AI** (about 25 lines): turn toward the player at 1.6 rad/s; inside 60 units, break away in a random
  direction for 2 to 3 s; cruise 55, break 75. Fire only when the nose is within about 18 degrees and inside 520
  units, every 1.1 to 1.9 s. Their bolts are slower (230) and lead the player at 80%, so you can dodge them.
- **Hits:** bolts are points tested against a radius (10 units on raiders, 6.5 on the player). Shields count down;
  at 0 you are towed home instead of dying.

### Docking and prompts
Fly within 70 units of the dock point below 45 units/s and a prompt docks you. The same prompt pattern ("slow down
to …") is used for spacewalks, hailing the scrap tender and cutting salvage. Slowing down is how you interact with
space.

## Cameras (`renderFly`)
- **Chase camera:** the offset lives in the ship's own frame (0 right, 7 up, 24 back, plus 0.05 per unit of speed)
  and eases toward its target (rate 4/s). The camera's up vector lags the ship's (3/s), and the position chases at
  9/s with a small lag against velocity. The result swings round smoothly in turns and drops back as you speed up.
  It looks at a point 40 ahead and 5.5 up, so the ship sits low in the frame.
- **Banking:** the ship model rolls with yaw rate (`bank += (-yawRate*0.32 - bank) * dt*5`). Only the model banks,
  not the controls.
- **Cockpit view** (V): first person with a drawn dash (`drawCockpit`): a frame, struts, radar (`radar`) and gauges.
- **Engine trail:** while thrusting in chase view, two streams of short-lived particles from the nozzles.

## HUD (`drawLock`, `drawChaseHud`, `marker`)
- Lock box around the target, with a lead pip where to aim and a "LOCK" tag.
- Off-screen markers for waypoints, clamped to the screen edge with an arrow and a label (`marker`).
- Speed and shield readouts; a radar disc in cockpit view.
- `clockDir(p)` turns a position into words for radio calls: "ahead", "off your left, high", "on your tail".

## Rendering (`14-render3d.js`)
- Models are lists of coloured quads (`{ n, v: [4 points], col, em }`), built by functions like `skiffQuads`,
  `raiderQuads`, `titheQuads`, `ringQuads`. `box(...)` adds a box's faces.
- `mesh(quads, pos, basis, fogDistance, radius)` places a model; `toW(m, v)` turns model space into world space.
- `drawMeshes(list)`: culls by radius, clips at the near plane, sorts, flat-shades with one light (`LDIR`), fogs by
  distance and fills with `fillPoly`/`polySpans` into the 320x180 palette buffer with a z-buffer. Emissive quads
  (`em`) skip shading, for windows and lights.

## Ideas worth taking
1. Coasting momentum that follows the nose.
2. Eased turn rates plus a stick curve.
3. Auto-lock with gimballed guns and a lead pip, so the player can fly and still hit.
4. A dodge with a short damage-free window.
5. A chase camera whose offset lives in the ship's frame and lags a little in every axis.
6. Slow down to interact: docking, boarding and salvage are all "stop close and press a key".
7. Losing a fight means being towed home, not a game-over screen.
