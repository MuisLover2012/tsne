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
  steady: 0.7, // in a fight, how fast the suit bleeds your drift off a second while you hold no jet (0 outside fights)
  aimSlow: 0.4, // in a fight, how much slower you look while aiming down the gun (0.4: 60% speed)
  mouseEase: 30, // the mouse's turn is spread over a few frames at this rate a second
  r: 0.35, // your size, for bumping into things
  reach: 1.1, // how close the hull must be to grab it
  bounce: 0.3, // how much speed into a surface comes back out
  hurtAt: 3.5, // speed into the hull that starts to hurt
  hatch: [4.5, -0.75, 0.6], // just outside the station's outer door
  shipHatch: [-1.7, -0.85, 0.05], // just outside your runner's side hatch, in the runner's frame (x forward, y right, z up)
};
const ES = {
  hatch: EVA.hatch,
  ship: false,
  x: 0,
  y: 0,
  z: 0,
  vx: 0,
  vy: 0,
  vz: 0,
  yaw: 0,
  pitch: 0,
  air: 0,
  fuel: 0,
  grab: null,
  puffT: 0,
  hitT: 0,
};
// other hatches a system opens out here: { at: [x, y, z], n: the prompt, f: what E does, on: () => whether it's open now }
const EVA_DOORS = [];
// the stars, as directions (open space all round: no planet, no sun; the fleet's light comes from spaceKey, 18r)
const STARS = Array.from({ length: 420 }, (_, i) => {
  const z = hsh(i, 1, 501) * 2 - 1,
    a = hsh(i, 2, 502) * 6.283,
    s = Math.sqrt(1 - z * z);
  return { d: [s * Math.cos(a), s * Math.sin(a), z], c: hsh(i, 3, 503) < 0.15 ? 20 : hsh(i, 4, 504) < 0.5 ? 28 : 29 };
});
// a 3D vector at length 1
function norm3(v) {
  const l = Math.hypot(v[0], v[1], v[2]) || 1;
  return [v[0] / l, v[1] / l, v[2] / l];
}
// the station from outside: [x0, x1, y0, y1, z0, z1, colour], plus what each one is for drawing
const EVA_BOXES = [];
// add a box to the station's hull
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
// the six faces of a box: corners, outward normal, and panels of at most tile cells (2.5)
function boxFaces(b, tile = 2.5) {
  const [x0, y0, z0] = b.a,
    [x1, y1, z1] = b.b,
    out = [];
  // a face: corner o, edges e1 and e2, normal n
  const face = (o, e1, e2, n) => {
    const l1 = Math.hypot(...e1),
      l2 = Math.hypot(...e2),
      n1 = Math.max(1, Math.ceil(l1 / tile)),
      n2 = Math.max(1, Math.ceil(l2 / tile));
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
// out through the airlock: you float just outside its door, facing away from the hull, with full air and fuel. From
// your own runner's lock (a level airlock with ship: true, while it holds station out in the open) the spacewalk is
// round the runner itself, where it hangs, its breaches there to weld
function startEVA() {
  const q = { no: null };
  emit("lockout", q); // a listener may keep the lock shut and say why (the story: no suit yet, no gun, 18za)
  if (q.no) return void toast(q.no, 3.5);
  if (!suitUp()) return;
  if (!EVA_BOXES.length) buildStation();
  ES.ship = !!(LEVEL.airlock && LEVEL.airlock.ship && CB.from);
  RW.at = ES.ship ? [SH.x, SH.y, SH.z] : null;
  ES.hatch = ES.ship ? RW.at.map((v, i) => v + EVA.shipHatch[i]) : EVA.hatch;
  dockRunner(); // your runner in the dock or out where it holds station, with its breaches to weld (17d)
  Object.assign(ES, { vx: 0, vy: -0.25, vz: 0, yaw: -PI / 2, pitch: 0, air: EVA.air, fuel: EVA.fuel, grab: null });
  [ES.x, ES.y, ES.z] = [ES.hatch[0], ES.hatch[1] - 0.3, ES.hatch[2]];
  fxClear();
  MODE = "eva";
  GRADE = 0; // out in space, not under the deck's own grade (06-level)
  setPrompt(null);
  if ($("compass")) $("compass").style.display = "none"; // (18f)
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
    toast("No suit that holds air.<br><small>Seal one with suit sealant first (Inventory)</small>", 3);
    return false;
  }
  GEAR_ST.worn.suit = ok[0];
  applyGear();
  toast("You seal yourself into the " + GEAR[ok[0]].n + ".", 2);
  return true;
}
// back in through the airlock: inside, by the lock's inner door (the west room's, or your runner's), air and fuel topped up
function endEVA() {
  MODE = "walk";
  GRADE = LEVEL.grade || 0;
  setPrompt(null);
  $("stealth").style.display = "";
  const al = ES.ship && LEVEL.airlock;
  if (ES.ship) undockRunner(); // the runner's boxes off again: it flies on from here
  P.x = al ? al.x + 0.4 : 4.5;
  P.y = al ? al.y : 1.6;
  P.a = al ? 0 : PI / 2;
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
// a mouse move spread over the next few frames (rate a second): the turn to make this frame, in the units of `per`
// radians a pixel. q keeps what is still to turn, so a jerky mouse turns smoothly and no movement is lost
function mouseTurn(q, dt, rate, per) {
  const k = 1 - Math.exp(-dt * rate);
  q.turnX = (q.turnX || 0) + mdx * per;
  q.turnY = (q.turnY || 0) + mdy * per;
  const out = [q.turnX * k, q.turnY * k];
  q.turnX -= out[0];
  q.turnY -= out[1];
  return out;
}
// one frame outside: look, jets, the hull, air, and what E does here
function updEVA(dt) {
  if (EF.dead > 0) return evaDeadTick(dt); // dead in the vacuum (17b)
  if (keys.KeyF && !ES.fHeld) evaSeal();
  ES.fHeld = !!keys.KeyF;
  const pd = PAD.eva || { mx: 0, my: 0, lx: 0, ly: 0 };
  const aimK = 1 - (evaFighting() ? EVA.aimSlow : 0) * P.ads, // aiming down the gun in a fight: a slower, steadier look
    [mx, my] = mouseTurn(ES, dt, EVA.mouseEase, 0.0022 * aimK);
  ES.yaw += mx + pd.lx * 2.6 * dt * aimK;
  ES.pitch = clamp(ES.pitch - my - pd.ly * 2 * dt * aimK, -1.5, 1.5);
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
      ES.pushT = EVAM.push; // both hands shove (17j)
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
  ES.inp = ES.grab ? { fw: 0, st: 0, up: 0, boost: false } : { fw, st, up, boost };
  evaMotionTick(dt); // how your body moves in the suit (17j)
  // drift: nothing slows you down out here, except in a fight, where the suit's stabilisers bleed it off while no jet fires
  if (!ES.grab && evaFighting() && Math.hypot(fw, st, up) < 0.05) {
    const k = Math.exp(-dt * EVA.steady);
    ES.vx *= k;
    ES.vy *= k;
    ES.vz *= k;
  }
  ES.x += ES.vx * dt;
  ES.y += ES.vy * dt;
  ES.z += ES.vz * dt;
  evaCollide();
  evaFightTick(dt); // raiders, rounds, your gun, a breach (17b)
  if (EF.dead > 0) return;
  // air runs out, faster while you work the jets hard
  ES.air -= (dt * (boost && !ES.grab ? 1.6 : 1)) / stat("breath", 1); // Endurance: you breathe slower
  if (ES.air <= 0) {
    endEVA();
    S.hp = Math.max(1, S.hp - 40);
    toast("Your air runs out. You black out... and wake up in the airlock, dragged in by its arm.", 4);
    return;
  }
  // what E does here: go inside at the hatch, grab the hull close by, or let go
  const near = evaNearest(ES.x, ES.y, ES.z),
    dh = Math.hypot(ES.x - ES.hatch[0], ES.y - ES.hatch[1], ES.z - ES.hatch[2]),
    key = padOn() ? "B" : "E";
  repairTick(dt); // welding a breach on the runner (17d)
  const door = EVA_DOORS.find(o => o.on() && Math.hypot(ES.x - o.at[0], ES.y - o.at[1], ES.z - o.at[2]) < 1.6);
  if (door) setPrompt(door.n, door.f, key);
  else if (dh < 1.6) setPrompt("Airlock · go back inside", endEVA, key);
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
    fxBurst(
      "coldgas",
      ES.x + r[0] * s * 0.25 - u[0] * 0.3 + dx * 0.2,
      ES.y + r[1] * s * 0.25 - u[1] * 0.3 + dy * 0.2,
      ES.z + r[2] * s * 0.25 - u[2] * 0.3 + dz * 0.2,
      2,
      boost ? 3 : 2,
      0.45,
      {
        base: [ES.vx, ES.vy, ES.vz],
        dir: [dx, dy, dz],
        spread: 0.35,
        size: boost ? 0.6 : 0.4,
      },
    );
  sfx("thrust", boost ? 0.5 : 0.3);
}
// air, fuel, speed and the way back, where the health bars usually are
function evaHud(near) {
  const sp = Math.hypot(ES.vx, ES.vy, ES.vz),
    dh = Math.hypot(ES.x - ES.hatch[0], ES.y - ES.hatch[1], ES.z - ES.hatch[2]);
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
// the camera's projection this frame: where it is, its axes, fv: pixels to a step aside at depth 1. A picture that slides as you look up
// and down instead of tipping (the walking view's) has its own row straight ahead (hz) and its own pixels to a step up (fy): camSlide
const EC = { x: 0, y: 0, z: 0, f: [1, 0, 0], r: [0, 1, 0], u: [0, 0, 1], fv: 1, hz: null, fy: null };
const camRow = () => EC.hz ?? H / 2,
  camUp = () => EC.fy ?? EC.fv;
// draw through a picture that slides (hz, fy), or through one that tips again (nothing given): whoever sets it puts it back
const camSlide = (hz = null, fy = null) => ((EC.hz = hz), (EC.fy = fy));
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
  const hz = camRow(),
    fy = camUp(),
    pts = cl.map(c => [W / 2 + (c[0] * EC.fv) / c[2], hz - (c[1] * fy) / c[2], 1 / c[2]]);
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
    camRow() - ((dx * EC.u[0] + dy * EC.u[1] + dz * EC.u[2]) * camUp()) / cz,
    cz,
  ];
}
// space behind everything: black, the far stars and the fleet's old hulls with the Concord far off (18r spaceWorld); there is
// no sun. Returns the glows the picture's post pass adds (pin lights, the Concord's), the one place that makes them
function drawSky() {
  return drawFleet(Object.assign(spaceWorld(), laneSky()), TIME); // (in a lane the fleet slides past and the Concord grows, 17n)
}
// the hull, plates facing you, lit from the fleet's side (spaceKey)
function drawHull() {
  const K = spaceKey();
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
      const lit = Math.max(0, n[0] * K[0] + n[1] * K[1] + n[2] * K[2]);
      evaPoly(fc.q, b.c, 2.35 - lit * 2.2 + fc.v + (b.k === "solar" ? 0.3 : 0));
    }
  }
}
// draw the view out here, first person, the visor's edge darkening the corners
function renderEVA() {
  const { f, r, u } = evaAxes(),
    sh = ES.shake > 0 ? ES.shake : 0;
  ES.shake = Math.max(0, (ES.shake || 0) - FDT);
  Object.assign(EC, evaView(f, r, u), { fv: H * 1.05 }); // leaning, lagging and breathing (17j)
  if (sh) {
    EC.x += (Math.random() - 0.5) * sh * 0.1;
    EC.z += (Math.random() - 0.5) * sh * 0.1;
  }
  const sp = drawSky();
  drawHull();
  // the rock field and traffic (17h); the runner's breaches (17d); raiders, rounds and sparks (17b); your hands (17j)
  const fight = [...drawField(FDT), ...drawBreaches(), ...drawEvaFight()];
  drawGloves();
  // a marker on the airlock lamp, so you can find your way back
  const hq = evaProj(ES.hatch[0], ES.hatch[1], ES.hatch[2] + (ES.ship ? 0.6 : 1.1));
  if (hq && Math.sin(TIME * 4) > -0.3)
    for (let k = -3; k <= 3; k++) {
      px(hq[0] + k, hq[1] - 6 * RS + Math.abs(k), shade(21, 0, 0, 0));
    }
  POST.fog = 0;
  POST.refl = false;
  POST.bloom = 1.3;
  POST.tint = null;
  POST.halos = [...sp, ...fight];
  evaOverlay(); // your gun, the crosshair, a breach (17b)
  visorBreath(); // (17j)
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
