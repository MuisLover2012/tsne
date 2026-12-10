// ===== the spacewalk: out through the airlock onto the station's hull =====
// The airlock is a hatch in the west room's north wall: E cycles it and you float out. Out here there is no up and
// no floor. You keep whatever speed you have until something stops you:
// - the suit's jets push you where you look (WASD), up and down (Space, Ctrl or C); Shift burns harder. They use fuel.
// - X fires every jet against your drift until you hang still (it costs fuel too).
// - near the hull E grabs it and you hang there; Space then pushes you off where you look (free, no fuel); E lets go.
// - hitting the hull bounces you off it, losing most of the speed into it; a hard hit hurts.
// - air lasts three minutes out here. Back at the hatch, E takes you inside and refills air and fuel.
// The station is boxes (EVA_BOXES), drawn with the polygon filler (03a) in full 3D: you can look and fly any way.
// Units are the deck's cells; x east, y south (as on the deck's map), z up.
const EVA = {
  air: 180, // seconds of air
  fuel: 100,
  push: 2.4, // jets: cells per second per second
  boost: 5.5,
  brake: 3.5, // X: how fast the jets cancel drift
  burn: 4, // fuel per second of jets (boost twice as much)
  shove: 3.2, // pushing off the hull
  r: 0.35, // your size, for bumping into things
  reach: 1.1, // how close the hull must be to grab it
  bounce: 0.3, // how much speed into a surface comes back out
  hurtAt: 3.5, // speed into the hull that starts to hurt
  hatch: [4.5, -0.75, 0.6], // just outside the outer door
};
const ES = { x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, yaw: 0, pitch: 0, air: 0, fuel: 0, grab: null, puffT: 0, hitT: 0 };
let EVA_PARTS = []; // jet puffs: {x,y,z,vx,vy,vz,l,c}
// the sun, the planet below and the stars, as directions
const SUN = norm3([0.55, -0.45, 0.5]),
  PLANET = norm3([0.2, 0.3, -1]),
  PLANET_R = 0.72, // its angular radius (radians)
  STARS = Array.from({ length: 420 }, (_, i) => {
    const z = hsh(i, 1, 501) * 2 - 1,
      a = hsh(i, 2, 502) * 6.283,
      s = Math.sqrt(1 - z * z);
    return { d: [s * Math.cos(a), s * Math.sin(a), z], c: hsh(i, 3, 503) < 0.15 ? 20 : hsh(i, 4, 504) < 0.5 ? 28 : 29 };
  });
function norm3(v) {
  const l = Math.hypot(v[0], v[1], v[2]) || 1;
  return [v[0] / l, v[1] / l, v[2] / l];
}
// the planet's face toward the station, as a picture laid flat across it (seen from above, so no seams or poles show):
// grey, built-over land with rust-red scars, dark seas, pale cloud bands, and the lights of its cities where night
// falls. Each texel is [colour, shade, city light]
const PTEX = (() => {
  const w = 320,
    h = 320,
    c = new Uint8Array(w * h),
    s = new Float32Array(w * h),
    n = new Uint8Array(w * h);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const i = y * w + x,
        land = vnz(x / 22, y / 22, 811, w / 22) * 0.6 + vnz(x / 7, y / 7, 812, w / 7) * 0.3 + vnz(x / 2, y / 2, 816, w / 2) * 0.1,
        cloud = vnz(x / 14, y / 5, 813, w / 14) * 0.7 + vnz(x / 4, y / 3, 814, w / 4) * 0.3,
        pole = Math.abs(y / h - 0.5) * 2;
      if (cloud > 0.6 || pole > 0.92) [c[i], s[i]] = [cloud > 0.68 ? 12 : 13, 1.3 - (cloud - 0.6) * 3];
      else if (land > 0.5)
        [c[i], s[i], n[i]] = [land > 0.63 ? 2 : land > 0.56 ? 14 : 15, 1.2 + (0.63 - land) * 3, hsh(x, y, 815) < 0.3 ? 1 : 0];
      else [c[i], s[i]] = [land > 0.46 ? 7 : 8, 1.5 + (0.46 - land) * 3];
    }
  return { w, h, c, s, n };
})();
// the station from outside: [x0, x1, y0, y1, z0, z1, colour], plus what each one is for drawing
const EVA_BOXES = [];
function evaBox(x0, x1, y0, y1, z0, z1, c, k) {
  EVA_BOXES.push({ a: [x0, y0, z0], b: [x1, y1, z1], c, k });
}
// build the hull: the deck you walked through, the bridge block on top, a mast, a truss with solar wings, a docking
// module, tanks underneath, clutter on top, handrails, nav lights and the airlock
function buildStation() {
  EVA_BOXES.length = 0;
  evaBox(-0.5, 46.5, -0.5, 32.5, -0.6, 2, 13, "hull"); // the deck
  evaBox(14, 30, 6, 26, 2, 4.4, 14, "hull"); // the bridge block
  evaBox(16, 28, 8, 24, 4.4, 5.2, 13, "hull");
  for (let x = 14.6; x < 29.5; x += 1.4) {
    evaBox(x, x + 0.8, 5.92, 6, 3, 3.5, 20, "win"); // window strips, lit
    evaBox(x, x + 0.8, 26, 26.08, 3, 3.5, 20, "win");
  }
  evaBox(34, 35.2, 14, 15.2, 2, 13, 14, "hull"); // the mast
  evaBox(32.4, 36.8, 12.4, 16.8, 12.6, 12.9, 13, "hull"); // its dish
  evaBox(34.4, 34.8, 14.4, 14.8, 12.9, 14.4, 15, "hull");
  // the truss west: four rails and their braces
  for (const [y, z] of [
    [15, 0.2],
    [16.6, 0.2],
    [15, 1.6],
    [16.6, 1.6],
  ])
    evaBox(-42, -0.5, y, y + 0.25, z, z + 0.25, 14, "truss");
  for (let x = -41; x < -1; x += 2.5) {
    evaBox(x, x + 0.25, 15, 16.85, 0.2, 0.45, 15, "truss");
    evaBox(x, x + 0.25, 15, 16.85, 1.6, 1.85, 15, "truss");
    evaBox(x, x + 0.25, 15, 15.25, 0.2, 1.85, 15, "truss");
    evaBox(x, x + 0.25, 16.6, 16.85, 0.2, 1.85, 15, "truss");
  }
  // solar wings off the truss, in panels with a thin gap
  for (let x = -38; x < -8; x += 6)
    for (const [y0, y1] of [
      [-12, 14.6],
      [17.2, 44],
    ]) {
      evaBox(x, x + 5.6, y0, y1, 0.95, 1.05, 8, "solar");
      evaBox(x + 2.7, x + 2.9, Math.min(y0, y1), Math.max(y0, y1), 0.9, 0.95, 15, "truss");
    }
  evaBox(46.5, 56, 12, 20, -0.2, 1.8, 14, "hull"); // the docking module
  evaBox(56, 57.2, 14.5, 17.5, 0.3, 1.3, 15, "hull");
  evaBox(57.2, 57.5, 14, 18, 0.1, 1.5, 3, "hull"); // its docking collar
  for (let i = 0; i < 5; i++) evaBox(6 + i * 7.5, 12 + i * 7.5, 3, 8, -2.6, -0.6, i & 1 ? 15 : 14, "hull"); // tanks underneath
  evaBox(4, 42, 20, 28, -1.4, -0.6, 15, "hull");
  // clutter on the deck's roof: vents, boxes and pipe runs, from a fixed seed so it is always the same
  for (let i = 0; i < 90; i++) {
    const x = 1 + hsh(i, 1, 520) * 44,
      y = 1 + hsh(i, 2, 521) * 30;
    if (x > 13 && x < 31 && y > 5 && y < 27) continue; // not on the bridge block
    const w = 0.4 + hsh(i, 3, 522) * 1.6,
      d = 0.4 + hsh(i, 4, 523) * 1.6,
      h = 0.15 + hsh(i, 5, 524) ** 2 * 1.1;
    evaBox(x, x + w, y, y + d, 2, 2 + h, [13, 14, 15, 15][(hsh(i, 6, 525) * 4) | 0], "hull");
  }
  for (let y = 2; y < 31; y += 6) evaBox(1, 45, y, y + 0.3, 2, 2.25, 15, "pipe"); // pipe runs
  for (let x = 2; x < 46; x += 4) evaBox(x, x + 0.12, -0.75, -0.62, 1.95, 2.25, 13, "rail"); // a handrail along the north edge
  evaBox(1.5, 45, -0.75, -0.62, 2.15, 2.27, 13, "rail");
  // the airlock: a yellow frame round a grey door, handrails either side, a lamp above
  evaBox(3.7, 5.3, -0.72, -0.5, 0, 0.12, 4, "lock");
  evaBox(3.7, 5.3, -0.72, -0.5, 1.28, 1.4, 4, "lock");
  evaBox(3.7, 3.82, -0.72, -0.5, 0, 1.4, 4, "lock");
  evaBox(5.18, 5.3, -0.72, -0.5, 0, 1.4, 4, "lock");
  evaBox(3.82, 5.18, -0.6, -0.5, 0.12, 1.28, 14, "door");
  evaBox(4.4, 4.6, -0.64, -0.6, 0.55, 0.75, 15, "door"); // its wheel
  evaBox(3.35, 3.45, -0.85, -0.5, 0.2, 1.2, 13, "rail");
  evaBox(5.55, 5.65, -0.85, -0.5, 0.2, 1.2, 13, "rail");
  evaBox(4.35, 4.65, -0.62, -0.5, 1.5, 1.62, 21, "lamp");
  // nav lights at the corners: red on the left, green on the right, white on top
  for (const [x, y, c] of [
    [-0.6, -0.6, 18],
    [-0.6, 32.6, 21],
    [46.6, -0.6, 18],
    [46.6, 32.6, 21],
    [34.6, 14.6, 28],
  ])
    evaBox(x - 0.12, x + 0.12, y - 0.12, y + 0.12, c === 28 ? 14.4 : 2, c === 28 ? 14.65 : 2.25, c, "nav");
  // big faces are split into panels a little apart in shade, so the hull reads as plates, not one flat colour
  for (const b of EVA_BOXES) b.faces = boxFaces(b);
}
// the six faces of a box: corners, outward normal, and panels of at most 2.5 cells
function boxFaces(b) {
  const [x0, y0, z0] = b.a,
    [x1, y1, z1] = b.b,
    out = [];
  // a face: corner o, edges e1 and e2, normal n
  const face = (o, e1, e2, n) => {
    const l1 = Math.hypot(...e1),
      l2 = Math.hypot(...e2),
      n1 = Math.max(1, Math.ceil(l1 / 2.5)),
      n2 = Math.max(1, Math.ceil(l2 / 2.5));
    for (let i = 0; i < n1; i++)
      for (let j = 0; j < n2; j++) {
        const p = (a, c) => [
          o[0] + (e1[0] * a) / n1 + (e2[0] * c) / n2,
          o[1] + (e1[1] * a) / n1 + (e2[1] * c) / n2,
          o[2] + (e1[2] * a) / n1 + (e2[2] * c) / n2,
        ];
        out.push({
          q: [p(i, j), p(i + 1, j), p(i + 1, j + 1), p(i, j + 1)],
          n,
          v: (hsh(i + (o[0] | 0) * 7, j + (o[1] | 0) * 5, 530) - 0.5) * 0.7,
        });
      }
  };
  face([x0, y0, z1], [x1 - x0, 0, 0], [0, y1 - y0, 0], [0, 0, 1]);
  face([x0, y0, z0], [0, y1 - y0, 0], [x1 - x0, 0, 0], [0, 0, -1]);
  face([x0, y0, z0], [x1 - x0, 0, 0], [0, 0, z1 - z0], [0, -1, 0]);
  face([x0, y1, z0], [0, 0, z1 - z0], [x1 - x0, 0, 0], [0, 1, 0]);
  face([x0, y0, z0], [0, 0, z1 - z0], [0, y1 - y0, 0], [-1, 0, 0]);
  face([x1, y0, z0], [0, y1 - y0, 0], [0, 0, z1 - z0], [1, 0, 0]);
  return out;
}
// out through the airlock: you float just outside its door, facing away from the hull, with full air and fuel
function startEVA() {
  if (!suitUp()) return;
  if (!EVA_BOXES.length) buildStation();
  dockRunner(); // your runner in the dock, with its breaches to weld (17d)
  Object.assign(ES, { vx: 0, vy: -0.25, vz: 0, yaw: -PI / 2, pitch: 0, air: EVA.air, fuel: EVA.fuel, grab: null });
  [ES.x, ES.y, ES.z] = [EVA.hatch[0], EVA.hatch[1] - 0.3, EVA.hatch[2]];
  EVA_PARTS = [];
  MODE = "eva";
  setPrompt(null);
  $("stealth").style.display = "none";
  sfx("hiss");
  toast("The air hisses out of the lock. The door opens onto nothing.", 3);
  evaFightStart(); // raiders, if this airlock's level names a fight (17b)
}
// before the lock opens: you need a suit that holds air. With none on, you seal yourself into the best one you own
// that isn't torn open; a breached suit stays in the locker until it's sealed
function suitUp() {
  if (GEAR_ST.worn.suit && suitAp(GEAR_ST.worn.suit) > 0) return true;
  const ok = GEAR_ST.own.filter(id => GEAR[id].slot === "suit" && suitAp(id) > 0).sort((a, b) => suitAp(b) - suitAp(a));
  if (!ok.length) {
    toast("No suit that holds air.<br><small>Seal one with suit sealant first (Equipment)</small>", 3);
    return false;
  }
  GEAR_ST.worn.suit = ok[0];
  applyGear();
  toast("You seal yourself into the " + GEAR[ok[0]].n + ".", 2);
  return true;
}
// back in through the airlock: inside the west room, facing into it, air and fuel topped up
function endEVA() {
  MODE = "walk";
  setPrompt(null);
  $("stealth").style.display = "";
  P.x = 4.5;
  P.y = 1.6;
  P.a = PI / 2;
  P.vx = P.vy = 0;
  P.pitch = 0;
  sfx("hiss");
  toast("The lock fills with air again. You're back inside.", 2.5);
}
// the near face of the nearest box: distance, normal, and which box, for grabbing and bumping
function evaNearest(x, y, z) {
  let best = null;
  for (const b of EVA_BOXES) {
    const cx = clamp(x, b.a[0], b.b[0]),
      cy = clamp(y, b.a[1], b.b[1]),
      cz = clamp(z, b.a[2], b.b[2]),
      dx = x - cx,
      dy = y - cy,
      dz = z - cz,
      d = Math.hypot(dx, dy, dz);
    if (best && d >= best.d) continue;
    let n;
    if (d > 1e-6) n = [dx / d, dy / d, dz / d];
    else {
      // inside: out through the nearest face
      const pen = [x - b.a[0], b.b[0] - x, y - b.a[1], b.b[1] - y, z - b.a[2], b.b[2] - z],
        i = pen.indexOf(Math.min(...pen));
      n = [
        [-1, 0, 0],
        [1, 0, 0],
        [0, -1, 0],
        [0, 1, 0],
        [0, 0, -1],
        [0, 0, 1],
      ][i];
      best = { d: -pen[i], n, b };
      continue;
    }
    best = { d, n, b };
  }
  return best;
}
// where you're looking (forward), and right, for the jets
function evaAxes() {
  const cy = Math.cos(ES.yaw),
    sy = Math.sin(ES.yaw),
    cp = Math.cos(ES.pitch),
    sp = Math.sin(ES.pitch);
  return { f: [cp * cy, cp * sy, sp], r: [-sy, cy, 0], u: [-sp * cy, -sp * sy, cp] };
}
// the pad out here: left stick jets, right stick looks, A up (or push off), LB down, B grabs or lets go, X stops you
// and the gun as on the deck: RT fires, LT aims, Y reloads (X brakes out here), d-pad down seals the suit
function evaPad(mx, my, lx, ly, dt) {
  PAD.eva = { mx, my, lx, ly };
  if (pressed(1) && promptCB) promptCB();
  padKey("KeyJ", PAD.rt > 0.45);
  padKey("KeyR", !!PAD.b[3]);
  const ads = PAD.lt > 0.35;
  if (ads !== !!PAD.ads) {
    rDown = ads;
    PAD.ads = ads;
  }
  if (pressed(13)) evaSeal();
}
// one frame outside: look, jets, the hull, air, and what E does here
function updEVA(dt) {
  if (EF.dead > 0) return evaDeadTick(dt); // dead in the vacuum (17b)
  if (keys.KeyF && !ES.fHeld) evaSeal();
  ES.fHeld = !!keys.KeyF;
  const pd = PAD.eva || { mx: 0, my: 0, lx: 0, ly: 0 };
  ES.yaw += mdx * 0.0022 + pd.lx * 2.6 * dt;
  ES.pitch = clamp(ES.pitch - mdy * 0.0022 - pd.ly * 2 * dt, -1.5, 1.5);
  const { f, r } = evaAxes(),
    fw = (keys.KeyW ? 1 : 0) - (keys.KeyS ? 1 : 0) - pd.my,
    st = (keys.KeyD ? 1 : 0) - (keys.KeyA ? 1 : 0) + pd.mx,
    up = (keys.Space || PAD.b[0] ? 1 : 0) - (keys.ControlLeft || keys.KeyC || PAD.b[4] ? 1 : 0),
    boost = !!keys.ShiftLeft || Math.hypot(pd.mx, pd.my) > 0.95;
  ES.puffT -= dt;
  ES.hitT -= dt;
  if (ES.grab) {
    // holding on: you hang where you are. Space (A) shoves you off where you look, or straight out if that's into the hull
    ES.vx = ES.vy = ES.vz = 0;
    if ((keys.Space || PAD.b[0]) && !ES.held) {
      const n = ES.grab.n,
        into = f[0] * n[0] + f[1] * n[1] + f[2] * n[2],
        d =
          into < 0.15
            ? norm3([f[0] + n[0] * (0.15 - into) * 2, f[1] + n[1] * (0.15 - into) * 2, f[2] + n[2] * (0.15 - into) * 2])
            : f;
      ES.vx = d[0] * EVA.shove;
      ES.vy = d[1] * EVA.shove;
      ES.vz = d[2] * EVA.shove;
      ES.grab = null;
      sfx("clank", 0.5);
    }
  } else {
    // the jets: along where you look, sideways, and up or down along the station
    let ax = f[0] * fw + r[0] * st,
      ay = f[1] * fw + r[1] * st,
      az = f[2] * fw + up;
    const al = Math.hypot(ax, ay, az);
    if (al > 0.05 && ES.fuel > 0) {
      const k = ((boost ? EVA.boost : EVA.push) * Math.min(1, al)) / al;
      ES.vx += ax * k * dt;
      ES.vy += ay * k * dt;
      ES.vz += az * k * dt;
      ES.fuel = Math.max(0, ES.fuel - EVA.burn * (boost ? 2 : 1) * Math.min(1, al) * dt);
      evaPuff(-ax / al, -ay / al, -az / al, boost);
    }
    // X (pad X): every jet against your drift, until you hang still
    const sp = Math.hypot(ES.vx, ES.vy, ES.vz);
    if ((keys.KeyX || PAD.b[2]) && sp > 0.01 && ES.fuel > 0) {
      const dv = Math.min(sp, EVA.brake * dt),
        k = 1 - dv / sp;
      evaPuff(ES.vx / sp, ES.vy / sp, ES.vz / sp, false);
      ES.vx *= k;
      ES.vy *= k;
      ES.vz *= k;
      ES.fuel = Math.max(0, ES.fuel - EVA.burn * dt);
    }
  }
  ES.held = !!(keys.Space || PAD.b[0]);
  // drift: nothing slows you down out here
  ES.x += ES.vx * dt;
  ES.y += ES.vy * dt;
  ES.z += ES.vz * dt;
  evaCollide();
  for (const p of EVA_PARTS) {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.z += p.vz * dt;
    p.l -= dt;
  }
  EVA_PARTS = EVA_PARTS.filter(p => p.l > 0);
  evaFightTick(dt); // raiders, rounds, your gun, a breach (17b)
  if (EF.dead > 0) return;
  // air runs out, faster while you work the jets hard
  ES.air -= dt * (boost && !ES.grab ? 1.6 : 1);
  if (ES.air <= 0) {
    endEVA();
    S.hp = Math.max(1, S.hp - 40);
    toast("Your air runs out. You black out... and wake up in the airlock, dragged in by its arm.", 4);
    return;
  }
  // what E does here: go inside at the hatch, grab the hull close by, or let go
  const near = evaNearest(ES.x, ES.y, ES.z),
    dh = Math.hypot(ES.x - EVA.hatch[0], ES.y - EVA.hatch[1], ES.z - EVA.hatch[2]),
    key = padOn() ? "B" : "E";
  repairTick(dt); // welding a breach on the runner (17d)
  if (dh < 1.6) setPrompt("Airlock · go back inside", endEVA, key);
  else if (repairPrompt(key));
  else if (ES.grab) setPrompt("Let go <small>(Space / A pushes off where you look)</small>", () => (ES.grab = null), key);
  else if (near && near.d < EVA.reach) setPrompt("Grab the hull", () => evaGrab(near), key);
  else setPrompt(null);
  evaHud(near);
}
// take hold of the hull: you stop dead, a little off its face
function evaGrab(near) {
  ES.grab = { n: near.n };
  ES.vx = ES.vy = ES.vz = 0;
  sfx("clank", 0.35);
}
// bump into the hull: pushed back out of it, the speed into it mostly lost (a little comes back as a bounce), some
// scraped off along it. A hard hit hurts and shakes the view
function evaCollide() {
  for (let k = 0; k < 3; k++) {
    const nb = evaNearest(ES.x, ES.y, ES.z);
    if (!nb || nb.d >= EVA.r) return;
    const n = nb.n,
      push = EVA.r - nb.d;
    ES.x += n[0] * push;
    ES.y += n[1] * push;
    ES.z += n[2] * push;
    const vn = ES.vx * n[0] + ES.vy * n[1] + ES.vz * n[2];
    if (vn >= 0) continue;
    const tx = ES.vx - n[0] * vn,
      ty = ES.vy - n[1] * vn,
      tz = ES.vz - n[2] * vn;
    ES.vx = tx * 0.8 - n[0] * vn * EVA.bounce;
    ES.vy = ty * 0.8 - n[1] * vn * EVA.bounce;
    ES.vz = tz * 0.8 - n[2] * vn * EVA.bounce;
    if (ES.hitT <= 0) {
      ES.hitT = 0.25;
      sfx("clank", clamp(-vn / 3, 0.2, 1));
      if (-vn > EVA.hurtAt) {
        S.hp = Math.max(1, S.hp - Math.round((-vn - EVA.hurtAt) * 12));
        ES.shake = 0.3;
        toast("You slam into the hull.", 1.2);
      }
    }
  }
}
// a puff of gas from the jets, going the other way
function evaPuff(dx, dy, dz, boost) {
  if (ES.puffT > 0) return;
  ES.puffT = boost ? 0.03 : 0.06;
  const { r, u } = evaAxes();
  for (const s of [-1, 1])
    EVA_PARTS.push({
      x: ES.x + r[0] * s * 0.25 - u[0] * 0.3 + dx * 0.2,
      y: ES.y + r[1] * s * 0.25 - u[1] * 0.3 + dy * 0.2,
      z: ES.z + r[2] * s * 0.25 - u[2] * 0.3 + dz * 0.2,
      vx: ES.vx + dx * 2 + (Math.random() - 0.5) * 0.4,
      vy: ES.vy + dy * 2 + (Math.random() - 0.5) * 0.4,
      vz: ES.vz + dz * 2 + (Math.random() - 0.5) * 0.4,
      l: 0.35 + Math.random() * 0.2,
      c: boost ? 28 : 29,
    });
  sfx("thrust", boost ? 0.5 : 0.3);
}
// air, fuel, speed and the way back, where the health bars usually are
function evaHud(near) {
  const sp = Math.hypot(ES.vx, ES.vy, ES.vz),
    dh = Math.hypot(ES.x - EVA.hatch[0], ES.y - EVA.hatch[1], ES.z - EVA.hatch[2]);
  put(
    "hud",
    evaFightHud() +
      repairHud() +
      hpBar(ES.air, EVA.air, ES.air < 40, "AIR", "arm") +
      "<br>" +
      hpBar(ES.fuel, EVA.fuel, ES.fuel < 20, "FUEL") +
      "<br>" +
      hpBar(S.hp, S.maxHp, S.hp <= S.maxHp / 3),
    1,
  );
  put(
    "ammo",
    `<span>${sp.toFixed(1)}</span><small> m/s<br>AIRLOCK ${dh.toFixed(0)} m${near && near.d < EVA.reach ? " · HULL IN REACH" : ""}</small>`,
    1,
  );
}
// the camera's projection this frame
const EC = { x: 0, y: 0, z: 0, f: [1, 0, 0], r: [0, 1, 0], u: [0, 0, 1], fv: 1 };
// a polygon of world points: into the camera, cut at the near plane, onto the screen, filled with depth
function evaPoly(q, col, lvl) {
  const cam = [];
  for (const p of q) {
    const dx = p[0] - EC.x,
      dy = p[1] - EC.y,
      dz = p[2] - EC.z;
    cam.push([
      dx * EC.r[0] + dy * EC.r[1] + dz * EC.r[2],
      dx * EC.u[0] + dy * EC.u[1] + dz * EC.u[2],
      dx * EC.f[0] + dy * EC.f[1] + dz * EC.f[2],
    ]);
  }
  const NEAR = 0.04,
    cl = [];
  for (let i = 0; i < cam.length; i++) {
    const a = cam[i],
      b = cam[(i + 1) % cam.length];
    if (a[2] >= NEAR) cl.push(a);
    if (a[2] >= NEAR !== b[2] >= NEAR) {
      const t = (NEAR - a[2]) / (b[2] - a[2]);
      cl.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, NEAR]);
    }
  }
  if (cl.length < 3) return;
  const pts = cl.map(c => [W / 2 + (c[0] * EC.fv) / c[2], H / 2 - (c[1] * EC.fv) / c[2], 1 / c[2]]);
  fillPoly(pts, col, lvl);
}
// a world point on the screen: [x, y, depth], or null behind you
function evaProj(x, y, z) {
  const dx = x - EC.x,
    dy = y - EC.y,
    dz = z - EC.z,
    cz = dx * EC.f[0] + dy * EC.f[1] + dz * EC.f[2];
  if (cz < 0.05) return null;
  return [
    W / 2 + ((dx * EC.r[0] + dy * EC.r[1] + dz * EC.r[2]) * EC.fv) / cz,
    H / 2 - ((dx * EC.u[0] + dy * EC.u[1] + dz * EC.u[2]) * EC.fv) / cz,
    cz,
  ];
}
// space behind everything: black, the stars, the planet below with its lit edge and city lights, and the sun
function drawSky() {
  FB.fill(shade(0, 2.2, 0, 0));
  ZBUF.fill(0);
  DEP.fill(60);
  for (const s of STARS) {
    const d = s.d,
      cz = d[0] * EC.f[0] + d[1] * EC.f[1] + d[2] * EC.f[2];
    if (cz < 0.1) continue;
    const x = (W / 2 + ((d[0] * EC.r[0] + d[1] * EC.r[1] + d[2] * EC.r[2]) * EC.fv) / cz) | 0,
      y = (H / 2 - ((d[0] * EC.u[0] + d[1] * EC.u[1] + d[2] * EC.u[2]) * EC.fv) / cz) | 0;
    if (x >= 0 && y >= 0 && x < W && y < H) FB[y * W + x] = shade(s.c, 0.6, x, y);
  }
  // the planet: a ray from the eye for each pixel near it, hitting a far sphere
  const C = PLANET,
    cosR = Math.cos(PLANET_R),
    rho2 = Math.sin(PLANET_R) ** 2,
    { f, r, u, fv } = EC,
    T = PTEX,
    seen = f[0] * C[0] + f[1] * C[1] + f[2] * C[2] > Math.cos(PLANET_R + Math.atan(Math.hypot(W, H) / 2 / fv));
  for (let y = 0; seen && y < H; y++) {
    const vy = -(y + 0.5 - H / 2) / fv;
    for (let x = 0; x < W; x++) {
      const vx = (x + 0.5 - W / 2) / fv;
      let dx = f[0] + r[0] * vx + u[0] * vy,
        dy = f[1] + r[1] * vx + u[1] * vy,
        dz = f[2] + r[2] * vx + u[2] * vy;
      const l = 1 / Math.hypot(dx, dy, dz);
      dx *= l;
      dy *= l;
      dz *= l;
      const dc = dx * C[0] + dy * C[1] + dz * C[2];
      if (dc < cosR - 0.02) continue;
      if (dc < cosR) {
        FB[y * W + x] = shade(27, 1 + (cosR - dc) * 120, x, y); // the thin bright air at its edge
        continue;
      }
      const t = dc - Math.sqrt(Math.max(0, rho2 - (1 - dc * dc))),
        nx = (dx * t - C[0]) / Math.sqrt(rho2),
        ny = (dy * t - C[1]) / Math.sqrt(rho2),
        nz = (dz * t - C[2]) / Math.sqrt(rho2),
        lit = nx * SUN[0] + ny * SUN[1] + nz * SUN[2],
        tu = clamp(((nx * 0.5 + 0.5) * T.w) | 0, 0, T.w - 1),
        tv = clamp(((ny * 0.5 + 0.5) * T.h) | 0, 0, T.h - 1),
        i = tv * T.w + tu;
      if (lit < -0.05)
        FB[y * W + x] = T.n[i] ? shade(20, 1.5, x, y) : shade(0, 2.6, x, y); // night: only the cities
      else FB[y * W + x] = shade(T.c[i], T.s[i] + (1 - Math.min(1, lit * 2.5)) * 2.2, x, y);
    }
  }
  const sp = evaProj(EC.x + SUN[0] * 100, EC.y + SUN[1] * 100, EC.z + SUN[2] * 100);
  if (sp) {
    const R = 5 * RS;
    for (let y = -R; y <= R; y++)
      for (let x = -R; x <= R; x++) if (x * x + y * y <= R * R) px(sp[0] + x, sp[1] + y, shade(28, 0, 0, 0));
  }
  return sp;
}
// the hull, plates facing you, lit by the sun (and a little by the planet's glow below)
function drawHull() {
  for (const b of EVA_BOXES) {
    const glow = b.c >= 16;
    for (const fc of b.faces) {
      const n = fc.n,
        q0 = fc.q[0];
      if ((EC.x - q0[0]) * n[0] + (EC.y - q0[1]) * n[1] + (EC.z - q0[2]) * n[2] <= 0) continue; // facing away
      if (glow) {
        if (b.k === "nav" && Math.sin(TIME * 3 + b.a[0]) < 0) evaPoly(fc.q, 15, 3);
        else evaPoly(fc.q, b.c, 0);
        continue;
      }
      const lit = Math.max(0, n[0] * SUN[0] + n[1] * SUN[1] + n[2] * SUN[2]),
        shine = Math.max(0, -(n[0] * PLANET[0] + n[1] * PLANET[1] + n[2] * PLANET[2])) * 0.5;
      evaPoly(fc.q, b.c, 2.35 - lit * 2.2 - shine + fc.v + (b.k === "solar" ? 0.3 : 0));
    }
  }
}
// draw the view out here, first person, the visor's edge darkening the corners
function renderEVA() {
  const { f, r, u } = evaAxes(),
    sh = ES.shake > 0 ? ES.shake : 0;
  ES.shake = Math.max(0, (ES.shake || 0) - FDT);
  Object.assign(EC, { x: ES.x, y: ES.y, z: ES.z, f, r, u, fv: H * 1.05 });
  if (sh) {
    EC.x += (Math.random() - 0.5) * sh * 0.1;
    EC.z += (Math.random() - 0.5) * sh * 0.1;
  }
  const sp = drawSky();
  drawHull();
  const fight = [...drawBreaches(), ...drawEvaFight()]; // the runner's breaches (17d); raiders, rounds and sparks (17b)
  for (const p of EVA_PARTS) {
    const q = evaProj(p.x, p.y, p.z);
    if (!q) continue;
    const i = (q[1] | 0) * W + (q[0] | 0),
      n = Math.max(1, Math.round((0.6 * RS) / q[2]));
    if (q[0] >= 0 && q[1] >= 0 && q[0] < W && q[1] < H && 1 / q[2] > ZBUF[i])
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) px(q[0] + x, q[1] + y, shade(p.c, 1 + (0.5 - p.l) * 4, x, y));
  }
  // a marker on the airlock lamp, so you can find your way back
  const hq = evaProj(EVA.hatch[0], EVA.hatch[1], EVA.hatch[2] + 1.1);
  if (hq && Math.sin(TIME * 4) > -0.3)
    for (let k = -3; k <= 3; k++) {
      px(hq[0] + k, hq[1] - 6 * RS + Math.abs(k), shade(21, 0, 0, 0));
    }
  POST.fog = 0;
  POST.refl = false;
  POST.bloom = 1.3;
  POST.tint = null;
  POST.halos = [...(sp ? [{ x: sp[0], y: sp[1], z: 0, r: 16 * RS, i: 1.6, c: [255, 236, 200] }] : []), ...fight];
  evaOverlay(); // your gun, the crosshair, a breach (17b)
}
// the inner door of the airlock, on the west room's north wall: a heavy door in a striped frame, a wheel, a green lamp
const HATCH_TEX = mk((x, y) => {
  const fr = x >= 3 && x <= 28 && y >= 3,
    door = x >= 6 && x <= 25 && y >= 6 && !((x === 6 || x === 25) && y === 6),
    dx = x - 15.5,
    dy = y - 18.5,
    r = Math.hypot(dx, dy);
  if (y <= 1 && x >= 14 && x <= 17) return [21, 0]; // the lamp
  if (door) {
    if (r > 3.2 && r < 4.6) return [15, 0.2]; // the wheel
    if (r < 1.2 || (r < 4 && (Math.abs(dx) < 0.6 || Math.abs(dy) < 0.6))) return [15, 0.4];
    if (y === 6 || x === 6) return [12, 0.2];
    return [13, 0.5 + (y > 28 ? 0.3 : 0)];
  }
  if (fr) return ((x + y) >> 1) & 1 ? [4, 0.3] : [0, 0.6];
  return [14, 0.3 + (y & 7 ? 0 : 0.4)];
});
// a level's airlock (its data's airlock: { x, y, wall: [cx, cy] }): a thing to use by the wall, and the door's picture
// on that wall cell
on("built", () => {
  const al = LEVEL.airlock;
  if (!al) return;
  const [cx, cy] = al.wall;
  CUR.things.push({ x: al.x, y: al.y, n: "Airlock", a: () => "cycle it and go outside", f: startEVA });
  LAMPS.push({ x: al.x, y: cy + 1.3, r: 2.4, i: 0.8, c: [140, 255, 180], fl: 0 }); // a green lamp over the door
  CCL[(cy + 1) * MW + cx] = CEIL_LAMP;
  for (let f = 0; f < 4; f++) WCACHE[(cy * MW + cx) * 4 + f] = HATCH_TEX;
});
