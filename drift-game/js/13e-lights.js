// ===== dynamic lights: lights that move or change, laid over the baked light map every frame =====
// Kinds (set per room in DLIGHTS): "sweep" a searchlight gliding back and forth along a gantry, "cycle" lamps on a power
// cycle that black out and stutter back on, "alarm" red beacons that flash once the alarm is up. Every living guard
// also carries a torch: a cone of light in front of it. All of them go into the light map (LM), so they light the
// room you see and they light you: step into a beam and guards see you as if you stood under a lamp.
// Walls and closed doors cast their shadows (a cell-by-cell walk from the light to each point).
let DLIGHTS = [];
const TORCH = { r: 5.5, i: 0.6, half: 0.42, c: [255, 236, 200] };
// set this frame's position and strength of each room light
function dynLightsTick() {
  if (DLIGHTS.some(l => l.k === "flash" && l.lv <= 0)) DLIGHTS = DLIGHTS.filter(l => l.k !== "flash" || l.lv > 0);
  for (const l of DLIGHTS) {
    if (l.k === "sweep") {
      const k = (Math.sin(TIME * l.sp + (l.ph || 0)) + 1) / 2;
      l.x = l.a[0] + (l.b[0] - l.a[0]) * k;
      l.y = l.a[1] + (l.b[1] - l.a[1]) * k;
      l.lv = 1;
    } else if (l.k === "cycle") {
      // on for l.on seconds, off for l.off; coming back on it stutters for a moment
      const T = l.on + l.off,
        t = (TIME + (l.ph || 0)) % T;
      l.lv = t < l.on ? (t < 0.5 ? (Math.sin(t * 61) > 0.1 ? 1 : 0.1) : 1) : 0;
    } else if (l.k === "flash")
      l.lv -= FDT * 5; // a blast's flash, dying away
    else if (l.k === "alarm") l.lv = HOSTILE ? (Math.sin(TIME * 9 + (l.ph || 0)) > -0.2 ? 1 : 0.1) : 0;
    if (l.dead)
      l.lv = 0; // shot out (13d)
    else if (l.cracked) l.lv *= LIGHT_HIT.dim * flick; // cracked: dim and flickering
  }
}
// does light get from a to b: walk the map cells on the line, stopping at a wall or a closed door
function lightClear(ax, ay, bx, by) {
  const top = CUR.leap && Math.max(riseAt(ax, ay), riseAt(bx, by)) + MOVE.stepH; // (what stands on the deck, higher than both ends: 13y)
  let cx = ax | 0,
    cy = ay | 0;
  const tx = bx | 0,
    ty = by | 0,
    dx = bx - ax,
    dy = by - ay,
    sx = dx > 0 ? 1 : -1,
    sy = dy > 0 ? 1 : -1,
    ddx = dx ? Math.abs(1 / dx) : 1e9,
    ddy = dy ? Math.abs(1 / dy) : 1e9;
  let mx = dx ? (dx > 0 ? cx + 1 - ax : ax - cx) * ddx : 1e9,
    my = dy ? (dy > 0 ? cy + 1 - ay : ay - cy) * ddy : 1e9;
  for (let n = 0; n < 40 && (cx !== tx || cy !== ty); n++) {
    if (mx < my) {
      mx += ddx;
      cx += sx;
    } else {
      my += ddy;
      cy += sy;
    }
    if (cx === tx && cy === ty) return true;
    if (cx < 0 || cy < 0 || cx >= MW || cy >= MH) return false;
    const t = MAP[cy][cx];
    if (t !== "." && (t !== "D" || DOORS[cy * MW + cx].open < 0.5)) return false;
    if (top && CUR.fh[cy * MW + cx] > top) return false;
  }
  return true;
}
// shadow tests are shared on a half-cell grid (one test serves 3x3 light-map points); VISK stamps which light owns them
const VISH = 2;
let VISK = new Uint16Array(0),
  VISR = new Uint8Array(0),
  VISN = 0;
// add one light to LM: a pool of radius r and strength i, or a cone (facing fa, half-angle half) for a torch
function addLight(x, y, r, i, fa, half) {
  if (VISK.length !== MW * MH * VISH * VISH) {
    VISK = new Uint16Array(MW * MH * VISH * VISH);
    VISR = new Uint8Array(MW * MH * VISH * VISH);
  }
  VISN = (VISN + 1) & 0xffff || 1;
  const j0 = Math.max(0, ((y - r) * LR) | 0),
    j1 = Math.min(LMH - 1, ((y + r) * LR) | 0),
    i0 = Math.max(0, ((x - r) * LR) | 0),
    i1 = Math.min(LMW - 1, ((x + r) * LR) | 0),
    c = half ? Math.cos(fa) : 0,
    s = half ? Math.sin(fa) : 0,
    ch = half ? Math.cos(half) : 0,
    r2 = r * r,
    vw = MW * VISH;
  for (let j = j0; j <= j1; j++) {
    const py = (j + 0.5) / LR,
      dy = py - y;
    for (let k = i0; k <= i1; k++) {
      const px = (k + 0.5) / LR,
        dx = px - x,
        d2 = dx * dx + dy * dy;
      if (d2 >= r2) continue;
      const d = Math.sqrt(d2);
      let v = i * 1.15 * (1 - d / r) ** 1.6;
      if (half) {
        if (d < 0.45) continue; // the beam starts in front of the lens: it doesn't light the guard holding it
        const dot = (dx * c + dy * s) / d;
        if (dot <= ch) continue;
        v *= Math.min(1, (dot - ch) / 0.05); // a soft edge to the beam
      }
      const t = MAP[py | 0][px | 0];
      if (t !== "." && t !== "D") continue;
      const vk = ((py * VISH) | 0) * vw + ((px * VISH) | 0);
      if (VISK[vk] !== VISN) {
        VISK[vk] = VISN;
        VISR[vk] = lightClear(x, y, (((px * VISH) | 0) + 0.5) / VISH, (((py * VISH) | 0) + 0.5) / VISH) ? 1 : 0;
      }
      if (VISR[vk]) LM[j * LMW + k] += v;
    }
  }
}
// lay this frame's moving and changing lights over the light map (called right after the base map is copied in)
function addDynLights() {
  dynLightsTick();
  // lights far from you are lost in the haze anyway: skip them
  const near = (x, y, r) => Math.abs(x - P.x) + Math.abs(y - P.y) < 20 + r;
  for (const l of DLIGHTS) if (l.lv > 0.02 && near(l.x, l.y, l.r)) addLight(l.x, l.y, l.r, l.i * l.lv, l.fa, l.half); // half: a cone (a torch)
  for (const e of ENEMIES)
    if (!e.dead && near(e.x, e.y, TORCH.r))
      addLight(e.x + Math.cos(e.fa) * 0.15, e.y + Math.sin(e.fa) * 0.15, TORCH.r, TORCH.i, e.fa, TORCH.half);
}
// glows for the post pass: the baked lamps that still work, the room lights that are on, and the torch lenses
function glowLamps() {
  const out = LAMPS.filter(l => !l.off && !l.dead && !l.unseen);
  for (const l of DLIGHTS)
    if (l.lv > 0.05 && !l.unseen) out.push({ x: l.x, y: l.y, r: l.r, i: l.i * l.lv, c: l.c, z: l.z, cone: l.cone });
  chargeGlows(out);
  pillarGlows(out);
  // the warning flare before a burst: a red glow at the visor
  for (const e of ENEMIES)
    if (!e.dead && e.tell > 0)
      out.push({
        x: e.x + Math.cos(e.fa) * 0.12,
        y: e.y + Math.sin(e.fa) * 0.12,
        z: NECK_Z,
        r: 1.6,
        i: 1.2,
        c: [255, 50, 40],
        cone: false,
      });
  for (const e of ENEMIES)
    if (!e.dead)
      out.push({
        x: e.x + Math.cos(e.fa) * 0.3,
        y: e.y + Math.sin(e.fa) * 0.3,
        z: 0.55,
        r: 1.4,
        i: 0.5,
        c: TORCH.c,
        cone: false,
      });
  return out;
}
// the red of the alarm beacons near you, pulsing as they flash: a colour wash for the post pass (null when none)
function alarmTint() {
  let a = 0;
  for (const l of DLIGHTS)
    if (l.k === "alarm" && l.lv > 0.5) a += Math.max(0, 1 - Math.hypot(l.x - CX, l.y - CY) / 10) * (l.lv - 0.3);
  a = Math.min(1, a);
  return a > 0.02 ? [34 * a, 3 * a, 2 * a] : null;
}
