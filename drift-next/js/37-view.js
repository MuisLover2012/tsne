// ===== view: seeing yourself from outside, on foot. V, right stick click or the small button; wheel or pinch for how far =====
// Your figure is a real person of 12 (same bones, looks and poses) that nobody else sees: it is taken off PEOPLE. selfPlace is
// wrapped to move and pose it from BODY, drawFrame to look from behind your right shoulder. Settings: SET.third (on foot), SET.far.
if (SET.third === undefined) SET.third = 0;
if (SET.far === undefined) SET.far = 1.9;
const VIEW = {
  k: 0, p: null, key: "", wear: "", live: false, out: false, d: 0, t: 0, yaw: 0, v: 0, talk: 0, sit: false, sat: null, pinch: 0,
  boxes: [], at: [1e9, 0, 0], place: null, hid: [], guns: {}, gun: null, held: null, heldId: "", arms: [null, null],
  cam: { eye: [0, 0, 0], yaw: 0, pitch: 0, roll: 0, fov: 1.12, fade: 1 },
}; // prettier-ignore
const VF = v3(), VR = v3(), VA = v3(), VB = v3(), VT = v3(), VO = v3(); // prettier-ignore

// V: outside, or back in your own eyes
function viewTurn() {
  SET.third = SET.third ? 0 : 1;
  if (typeof saveSettings === "function") saveSettings();
  sfx("switch", null, 0.14);
}
// nearer or further, by the wheel or two fingers
function viewFar(by) {
  SET.far = clamp(SET.far + by, 1.1, 3.6);
}
// what you have on, as one word: another word, another figure (coat, cap and gloves: 38-gear)
const viewWorn = () => (WEARS[HANDS.wear] ? HANDS.wear : "day") + (typeof gearOn === "function" && HANDS.wear !== "night" ? "," + gearOn("head") + "," + gearOn("hands") : "");
// how your figure looks: your own look, in what you have on
function viewLook() {
  const wear = WEARS[HANDS.wear] ? HANDS.wear : "day",
    own = typeof whoLook === "function" && fact("you.look") ? whoLook(wear === "night" ? "night" : "day") : { ...WEARS[wear === "night" ? "night" : "day"], skin: "w4", h: 1.76 }, // prettier-ignore
    // (a coat you found or bought, over what you are: 38-gear)
    look = wear === "night" || wear === "day" ? own : { ...own, ...WEARS[wear], skin: own.skin, fat: own.fat, hair: own.hair, make: own.make },
    [, cap, gloves] = viewWorn().split(",");
  if (cap) Object.assign(look, { hat: "knit", cap: cap === "guardcap" ? [0.15, 0.2, 0.32] : [0.34, 0.24, 0.16], hoodDown: undefined });
  if (gloves) look.glove = "full";
  return { ...look };
}
// build your figure, a person of 12 in your own look, taken off the list of people
function viewFigure() {
  const look = viewLook();
  const old = VIEW.p ? viewExtras() : []; // (what the last one held goes with him)
  if (VIEW.p) PLACE.movers = PLACE.movers.filter(m => m.who !== VIEW.p && !old.includes(m));
  const p = personMake({ id: "you-outside", look, x: BODY.x, y: BODY.y, z: BODY.z, yaw: BODY.yaw, stance: { width: 0.12, free: [0.01, 0.03], toe: 0.12 } }); // prettier-ignore
  PEOPLE.splice(PEOPLE.indexOf(p), 1);
  p.quiet = true;
  Object.assign(VIEW, { p, wear: viewWorn(), arms: [null, null], held: null, heldId: "", gun: null, guns: {}, yaw: BODY.yaw, sit: false });
  for (let i = 0; i < 2; i++) VIEW.arms[i] = { on: false, at: v3(), n: v3(0, -1, 0), f: v3(1, 0, 0), fn: null };
  for (const a of VIEW.arms) a.fn = out => vcopy(out, a.at);
}
// your figure's movers are in this place (opening one clears its people out)
function viewEnter() {
  const p = VIEW.p;
  if (!PLACE.movers.includes(p.movers[0])) PLACE.movers.push(...p.movers);
  for (const m of viewExtras()) if (!PLACE.movers.includes(m)) PLACE.movers.push(m);
}
// what the figure can hold: the guns built so far and the thing from your hand
function viewExtras() {
  const all = VIEW.held ? [VIEW.held] : [];
  for (const id in VIEW.guns) all.push(...Object.values(VIEW.guns[id]));
  return all;
}
// hide or show all of the figure and what it holds
function viewShow(on) {
  const p = VIEW.p;
  if (!p) return;
  p.hidden = !on;
  for (const m of p.movers) if (!on) m.hidden = true;
  if (!on) for (const m of viewExtras()) m.hidden = true;
}

// ---------- the camera's room ----------
// the solid boxes near you, gathered again when you have gone half a metre
function viewBoxes() {
  if (VIEW.place === PLACE && len2(BODY.x - VIEW.at[0], BODY.z - VIEW.at[2]) < 0.5 && Math.abs(BODY.y - VIEW.at[1]) < 0.5) return;
  VIEW.place = PLACE;
  vset(VIEW.at, BODY.x, BODY.y, BODY.z);
  const B = VIEW.boxes;
  B.length = 0;
  const near = (b, o) => b.a[0] + o[0] < BODY.x + 5 && b.b[0] + o[0] > BODY.x - 5 && b.a[2] + o[2] < BODY.z + 5 && b.b[2] + o[2] > BODY.z - 5;
  const zero = [0, 0, 0];
  for (const r of PLACE.rooms) for (const b of r.list) if (b.solid && near(b, zero)) B.push(b, zero);
  for (const m of PLACE.movers)
    if (!m.person && !m.eye && !m.mat && !m.hidden) for (const b of m.list) if (b.solid && near(b, m.at)) B.push(b, m.at);
}
// how far a ray from o along the unit way d goes before a wall (inflated by r) or a person, at most `far`
function viewRay(o, d, far, r) {
  const B = VIEW.boxes;
  for (let i = 0; i < B.length; i += 2) {
    const b = B[i],
      m = B[i + 1];
    let t0 = 0,
      t1 = far;
    for (let j = 0; j < 3 && t0 < t1; j++) {
      const lo = b.a[j] + m[j] - r,
        hi = b.b[j] + m[j] + r;
      if (Math.abs(d[j]) < 1e-6) {
        if (o[j] < lo || o[j] > hi) t1 = -1;
        continue;
      }
      const u = (lo - o[j]) / d[j],
        v = (hi - o[j]) / d[j];
      t0 = Math.max(t0, Math.min(u, v));
      t1 = Math.min(t1, Math.max(u, v));
    }
    if (t0 < t1 && t0 > 0) far = t0; // (a box you are already inside of, by the margin, does not stop the ray)
  }
  for (const q of PEOPLE) {
    if (q.hidden || !q.pos) continue;
    const x = q.pos[0] - o[0],
      z = q.pos[2] - o[2],
      t = x * d[0] + z * d[2];
    if (t <= 0.2 || t >= far) continue;
    const off = len2(x - d[0] * t, z - d[2] * t),
      y = o[1] + d[1] * t - q.base;
    if (off < 0.28 && y > 0 && y < 1.85 - q.sit * 0.5) far = t - 0.15;
  }
  return Math.max(0, far);
}
// where the outside eye is: behind and over your right shoulder, its middle on the very spot your own eyes are on
function viewCam(cam, dt) {
  const C = VIEW.cam,
    k = smooth(VIEW.k),
    talk = smooth(VIEW.talk),
    cp = Math.cos(cam.pitch);
  vset(VF, Math.cos(cam.yaw) * cp, Math.sin(cam.pitch), Math.sin(cam.yaw) * cp);
  vset(VR, -Math.sin(cam.yaw), 0, Math.cos(cam.yaw));
  viewBoxes();
  // the spot under the dot
  const hit = viewRay(cam.eye, VF, 14, 0);
  for (let j = 0; j < 3; j++) VT[j] = cam.eye[j] + VF[j] * Math.max(0.6, hit);
  const q = TALK.on && TALK.person;
  if (q && q.head && talk > 0) {
    const h = q.head();
    for (let j = 0; j < 3; j++) VT[j] = lerp(VT[j], h[j] - (j === 1 ? 0.34 : 0), talk);
  }
  const back = lerp(SET.far, 1.3, talk),
    side = lerp(0.46, 0.55, talk),
    up = lerp(0.12, 0.02, talk);
  // first out to the side as far as there is room, then back from there: a wall at your shoulder leaves the way behind open
  const s = side * k > 1e-3 ? Math.min(side * k, viewRay(cam.eye, VR, side * k, 0.14)) : 0;
  for (let j = 0; j < 3; j++) VO[j] = cam.eye[j] + VR[j] * s + (j === 1 ? up * k : 0);
  for (let j = 0; j < 3; j++) VA[j] = -VF[j];
  const room = back * k > 1e-3 ? viewRay(VO, VA, back * k, 0.16) : 0;
  // in at once (never through), out softly; a little lag as you set off
  VIEW.d = room < VIEW.d ? room : VIEW.d + (room - VIEW.d) * (1 - Math.exp(-7 * dt));
  for (let j = 0; j < 3; j++) C.eye[j] = VO[j] + VA[j] * VIEW.d;
  if (VIEW.d < 0.05 && s < 0.05) {
    C.yaw = cam.yaw;
    C.pitch = cam.pitch;
  } else {
    const x = VT[0] - C.eye[0],
      y = VT[1] - C.eye[1],
      z = VT[2] - C.eye[2];
    C.yaw = Math.atan2(z, x);
    C.pitch = Math.atan2(y, len2(x, z));
  }
  C.roll = cam.roll * (1 - k);
  C.fov = cam.fov;
  C.fade = cam.fade;
}

// ---------- the figure's body ----------
// its feet are those of everybody (12b), kept in time with your own footfalls; in the air and sliding they are drawn up or thrown ahead
const VIEW_WAY = [[0, 0]];
function viewFeet(p, dt, speed, air, slide, climb) {
  const c = Math.cos(p.yaw),
    s = Math.sin(p.yaw);
  for (let i = 0; i < 2; i++) {
    const f = p.feet[i],
      q = f.side,
      off = air || slide || climb;
    // (left far behind by a jump of place, a dodge or a sudden turn: it is put down under you)
    if (off || len2(f.x - p.x, f.z - p.z) > 1.25 || Math.abs(f.gy - p.base) > 0.7) {
      const ahead = slide ? 0.55 + i * 0.2 : climb ? 0.2 : air ? q * 0.14 : 0;
      f.x = f.tx = p.x + s * 0.11 * q + c * ahead;
      f.z = f.tz = p.z - c * 0.11 * q + s * ahead;
      f.yaw = f.tyaw = p.yaw;
      f.gy = f.ty = p.base;
      f.land = f.strike = 0;
      if (off) {
        // (where it is now, and from there: no foot jumps)
        const up = climb ? 0.25 + (i ? 0.3 : 0) * climb : air ? 0.2 + i * 0.16 : 0.05, e = Math.min(1, 14 * dt); // prettier-ignore
        f.fx = f.ankle[0] + (f.tx - f.ankle[0]) * e;
        f.fy = Math.max(p.base + 0.05, f.ankle[1] + (p.base + up + 0.09 - f.ankle[1]) * e);
        f.fz = f.ankle[2] + (f.tz - f.ankle[2]) * e;
        f.fyaw = p.yaw;
        f.fheel = slide ? -0.2 : 0.5;
        f.swing = 1e-3;
        f.free = true;
        f.dur = 0.24;
      } else f.swing = 0;
    }
  }
  if (air || slide || climb) return void ((p.path = null), (p.W[WK.on] = 0));
  p.path = speed > 0.22 ? VIEW_WAY : null;
  p.lead = BODY.step;
  p.leadLong = lerp(WALK.stride, WALK.runStride, clamp(BODY.pace - 1, 0, 1)) * (BODY.low > 0.5 ? 0.8 : 1);
  stepFeet(p, dt, speed ? BODY.vx / speed : 0, speed ? BODY.vz / speed : 0);
}
// climbing or vaulting: is there an edge before you that your hands reach while you are off the deck? Its height, or 0; where, into VT
function viewEdge() {
  const c = Math.cos(BODY.yaw),
    s = Math.sin(BODY.yaw),
    B = VIEW.boxes;
  let best = 0;
  for (let i = 0; i < B.length; i += 2) {
    const b = B[i],
      m = B[i + 1],
      top = b.b[1] + m[1] - BODY.y;
    if (top < 0.35 || top > 2.1 || top < best) continue;
    const x = clamp(BODY.x + c * 0.6, b.a[0] + m[0], b.b[0] + m[0]),
      z = clamp(BODY.z + s * 0.6, b.a[2] + m[2], b.b[2] + m[2]),
      on = (x - BODY.x) * c + (z - BODY.z) * s;
    if (on < 0.05 || on > 0.75 || len2(x - BODY.x, z - BODY.z) > 0.8) continue;
    best = top;
    // (the near edge of it, in front of you)
    const nx = clamp(BODY.x, b.a[0] + m[0], b.b[0] + m[0]), nz = clamp(BODY.z, b.a[2] + m[2], b.b[2] + m[2]); // prettier-ignore
    vset(VT, nx, b.b[1] + m[1], nz);
  }
  return best;
}
// send arm i to the spot in VIEW.arms[i] (it follows as that moves), or let it hang again
function viewArm(i, on, grip = "palm", dur = 0.3) {
  const p = VIEW.p,
    a = VIEW.arms[i];
  if (on && (!a.on || a.grip !== grip)) {
    armTouch(p, i, a.fn, a.n, dur, grip === "hold" ? 0.75 : 0.25, grip, a.f);
    ((a.on = true), (a.grip = grip));
  } else if (!on && a.on) {
    armRest(p, i, 0.4);
    a.on = false;
  }
  if (on) (vunit(vcopy(p.arms[i].n, a.n)), vunit(vcopy(p.arms[i].f, a.f)));
}
// the gun in the figure's hands: built once, placed where you aim, kicked and tipped as your own is
function viewGun(p, room) {
  const g = typeof GUN === "object" && FIGHT.on && GUN.id ? gunNow() : null;
  for (const id in VIEW.guns) if (!g || id !== GUN.id) for (const n in VIEW.guns[id]) VIEW.guns[id][n].hidden = true;
  if (!g) return false;
  let parts = VIEW.guns[GUN.id];
  if (!parts) {
    parts = VIEW.guns[GUN.id] = {};
    g.build(name => {
      const m = new Mover("view-gun:" + GUN.id + ":" + name, room, [0, -9, 0]);
      Object.assign(m, { mat: matMove(0, -9, 0), person: true });
      PLACE.movers.push(m);
      return (parts[name] = m);
    });
  }
  // a reload goes as each gun's own does (`reload` in 21 and 43): how the gun is tipped, the way of the left hand, the cell that comes out and in
  const K = GUN.state === "reload" && g.reload ? g.reload : null,
    T = clamp(GUN.t, 0, 1),
    re = K ? Math.sin(Math.PI * T) : 0,
    yaw = BODY.yaw + (K && K.tilt ? gunKeys(K.tilt, T, 2) * 0.55 : -re * 0.3),
    roll = K && K.tilt ? gunKeys(K.tilt, T, 3) * 0.8 : 0,
    pitch = clamp(BODY.pitch, -1, 1) + GUN.rise * 0.9 + (K && K.tilt ? gunKeys(K.tilt, T, 1) + re * 0.12 : re * 0.55) + (g.lay ? g.lay[0] * 0.8 + ARMS.W[4] * 0.8 : 0) - (TALK.on ? 0.9 : 0),
    cp = Math.cos(pitch),
    k = p.k;
  vset(VF, Math.cos(yaw) * cp, Math.sin(pitch), Math.sin(yaw) * cp);
  vset(VR, -Math.sin(yaw), 0, Math.cos(yaw));
  vcross(VA, VR, VF); // up, across the barrel
  if (roll) {
    const cr = Math.cos(roll), sr = Math.sin(roll); // prettier-ignore
    for (let j = 0; j < 3; j++) {
      const a = VA[j], r = VR[j]; // prettier-ignore
      VA[j] = a * cr + r * sr;
      VR[j] = r * cr - a * sr;
    }
  }
  const C = p.chest.p,
    ahead = (g.auto ? 0.24 : 0.46) - GUN.back - re * 0.14,
    out = g.auto ? 0.27 : 0.2,
    high = g.auto ? 0.02 : 0.3;
  for (let j = 0; j < 3; j++) VB[j] = C[j] + VF[j] * ahead * k + VR[j] * out * k + (j === 1 ? high * k : 0);
  for (const n in parts) {
    const m = parts[n],
      M = m.mat,
      at = g.places && g.places[n];
    for (let j = 0; j < 3; j++) {
      M[j] = VF[j];
      M[4 + j] = VA[j];
      M[8 + j] = VR[j];
      M[12 + j] = VB[j] + (at ? VF[j] * at[0] + VA[j] * at[1] + VR[j] * at[2] : 0);
    }
    M[3] = M[7] = M[11] = 0;
    M[15] = 1;
    m.room = room;
    m.hidden = n === "gauge" && GUN.load[GUN.id] <= 0;
    vset(m.at, VB[0], VB[1], VB[2]);
  }
  if (g.lay && g.move) g.move(parts, null, GUN); // (thrown: nothing in the hand)
  for (let j = 0; j < 3; j++) GUN.muz[j] = VB[j] + VF[j] * g.muzzle[0] + VA[j] * g.muzzle[1] + VR[j] * g.muzzle[2]; // (shots leave from here)
  const R = VIEW.arms[1],
    Lf = VIEW.arms[0];
  for (let j = 0; j < 3; j++) {
    R.at[j] = VB[j] - VA[j] * 0.035 + VR[j] * 0.02;
    R.n[j] = -VR[j];
    R.f[j] = VF[j];
    // the left hand steadies it; in a reload it goes to the belt for a new cell and back
    const fore = VB[j] + VF[j] * (g.auto ? 0.24 : 0.04) - VA[j] * 0.06 - VR[j] * 0.02,
      belt = p.pelvis.p[j] - VR[j] * 0.14 + VF[j] * 0.14 + (j === 1 ? 0.08 : 0);
    Lf.at[j] = lerp(fore, belt, smooth(clamp(re * 1.7 - 0.35, 0, 1)));
    Lf.n[j] = VR[j] * 0.5 + VA[j] * 0.8;
    Lf.f[j] = VF[j];
  }
  if (K && K.hand && g.left) viewReload(p, K, T, parts, g);
  return true;
}
// the left hand in a reload: along the gun's own points, in the gun's frame (VB, VF, VA, VR); it carries the new cell home
function viewReload(p, K, T, parts, g) {
  const H = K.hand,
    L = VIEW.arms[0];
  let i = 0;
  while (i < H.length - 2 && T > H[i + 1][0]) i++;
  const a = H[i][1], b = H[i + 1][1], t = smooth(clamp((T - H[i][0]) / (H[i + 1][0] - H[i][0]), 0, 1)), // prettier-ignore
    at = j => lerp(a.p[j], b.p[j], t),
    x = at(0), y = at(1), z = at(2), // prettier-ignore
    // (what is taken from the belt is taken from the belt: at its lowest the hand goes there)
    low = smooth(clamp((-y - 0.2) / 0.12, 0, 1)),
    fx = Math.cos(p.yaw), fz = Math.sin(p.yaw); // prettier-ignore
  for (let j = 0; j < 3; j++) {
    const gun = VB[j] + VF[j] * x + VA[j] * y + VR[j] * z,
      belt = p.pelvis.p[j] + (j === 0 ? fx * 0.17 + fz * 0.13 : j === 2 ? fz * 0.17 - fx * 0.13 : 0.1);
    L.at[j] = lerp(gun, belt, low);
    L.n[j] = lerp(VR[j] * 0.6 + VA[j] * 0.7, j === 0 ? -fx : j === 2 ? -fz : 0, low);
    L.f[j] = lerp(VF[j] * 0.7 + VA[j] * 0.5, j === 1 ? -1 : 0, low);
  }
  const C = K.cell,
    m = parts.cell;
  if (!C || !m || T < C.out || T >= C.on) return;
  m.hidden = T < C.grab;
  const h = p.arms[0].touch;
  if (!m.hidden) for (let j = 0; j < 3; j++) m.mat[12 + j] = h[j] - VF[j] * C.mid[0] - VA[j] * (C.mid[1] - 0.02);
}
// the thing in your hand, in the figure's
function viewThing(p, room) {
  const h = typeof GEAR === "object" && GEAR.hand;
  if (!h) return ((VIEW.held && (VIEW.held.hidden = true)), false);
  if (VIEW.heldId !== h.id) {
    if (VIEW.held) PLACE.movers = PLACE.movers.filter(m => m !== VIEW.held);
    const m = new Mover("view-held:" + h.id, room, [0, -9, 0]);
    THINGS[h.id].make(m);
    Object.assign(m, { mat: matMove(0, -9, 0), person: true });
    PLACE.movers.push(m);
    ((VIEW.held = m), (VIEW.heldId = h.id));
  }
  const i = h.s === 1 ? 1 : 0,
    fx = Math.cos(p.yaw),
    fz = Math.sin(p.yaw),
    C = p.chest.p;
  for (let s = 0; s < 2; s++) {
    if (!h.big && s !== i) continue;
    const a = VIEW.arms[s],
      side = s === 1 ? 1 : -1,
      out = h.big ? 0.2 : 0.17;
    vset(a.at, C[0] + fx * 0.32 - fz * out * side, C[1] + 0.02, C[2] + fz * 0.32 + fx * out * side);
    if (h.big) vset(a.n, fz * side, 0, -fx * side);
    else vset(a.n, 0, -1, 0);
    vset(a.f, fx, 0, fz);
  }
  const M = VIEW.held.mat,
    W = p.arms[i].touch;
  M[12] = h.big ? C[0] + fx * 0.34 : W[0];
  M[13] = (h.big ? C[1] - 0.14 : W[1]) + 0.005;
  M[14] = h.big ? C[2] + fz * 0.34 : W[2];
  VIEW.held.room = room;
  VIEW.held.hidden = false;
  vset(VIEW.held.at, M[12], M[13], M[14]);
  return true;
}
// what both hands are about this moment
function viewHands(p, room) {
  const gun = viewGun(p, room),
    thing = viewThing(p, room);
  const grab = typeof GRAB === "object" && GRAB.f,
    use = ACT && ACT.touch && ACT.touch.at;
  if (grab) {
    // one arm under their chin, the other holds them to you
    const q = grab.p;
    for (let s = 0; s < 2; s++) {
      const a = VIEW.arms[s];
      vcopy(a.at, s ? q.chest.p : q.neck.p);
      a.at[1] += s ? 0.14 : 0.02;
      vset(a.n, Math.cos(p.yaw) * -1, 0, -Math.sin(p.yaw));
      vset(a.f, -Math.sin(p.yaw) * (s ? -1 : 1), 0, Math.cos(p.yaw) * (s ? -1 : 1));
      viewArm(s, true, "palm", 0.2);
    }
    return;
  }
  if (VIEW.climb) {
    // both hands flat on the edge, and you push yourself up over it
    const c = Math.cos(p.yaw), s = Math.sin(p.yaw); // prettier-ignore
    for (let i = 0; i < 2; i++) {
      const a = VIEW.arms[i], q = i ? 1 : -1; // prettier-ignore
      vset(a.at, VIEW.edge[0] - s * 0.2 * q + c * 0.04, VIEW.edge[1], VIEW.edge[2] + c * 0.2 * q + s * 0.04);
      vset(a.n, 0, -1, 0);
      vset(a.f, c, 0.1, s);
      viewArm(i, true, "palm", 0.14);
    }
    return;
  }
  const hand = use ? (ACT.s === 1 ? 1 : 0) : -1;
  for (let s = 0; s < 2; s++) {
    const a = VIEW.arms[s];
    if (s === hand) {
      vcopy(a.at, val(ACT.touch.at));
      const n = ACT.touch.n; // (the way out of the thing; the palm faces into it)
      vset(a.n, -n[0], -n[1], -n[2]);
      vset(a.f, Math.cos(p.yaw), Math.abs(n[1]) > 0.5 ? 0 : 0.15, Math.sin(p.yaw));
      viewArm(s, true, "palm", 0.35);
    } else if (gun && (s === 1 || gunNow().left)) viewArm(s, true, "hold", 0.25); // (a blade or a bottle: one hand)
    else if (thing && (GEAR.hand.big || s === (GEAR.hand.s === 1 ? 1 : 0))) viewArm(s, true, "palm", 0.3);
    else viewArm(s, false);
  }
}
// lying in bed (your own eyes are the only way to see that): the legs' keys say how flat you are
const viewLies = () => !!(BODY.pose && BODY.pose.legs) && bodyPoseAt(BODY.pose.legs, BODY.pose.t, 7) > 0.3;
// sitting: a set movement that has your hips low, or your eyes low
function viewSits(cam) {
  const P = BODY.pose;
  if (!P || viewLies()) return false;
  return P.legs ? bodyPoseAt(P.legs, P.t, 2) - BODY.y < 0.72 : cam.eye[1] - BODY.y < 1.4;
}
// one frame of the figure: where it is, how it stands, then 12 poses it
function viewBody(cam, dt) {
  const p = VIEW.p,
    b = BODY,
    M = MOVE,
    speed = len2(b.vx, b.vz),
    floor = cam.eye[1] - lerp(WALK.eye, WALK.eyeLow, smooth(b.low)),
    air = FIGHT.on && !b.ground && M.air > 0.08,
    slide = M.kind === "slide",
    seated = viewSits(cam),
    legs = b.pose && b.pose.legs;
  const room = roomAt(cam.eye[0], cam.eye[1], cam.eye[2]) || PLACE.rooms[0];
  p.hidden = false;
  p.stairs = !!PLACE.ground && b.ground && Math.abs(PLACE.ground(b.x, b.z) - b.y) < 0.02;
  if (!p.stairs || Math.abs(p.base - b.y) > 0.6) p.base = b.y;
  // hips turn to the way you look at once when you aim or move, else as your own do (08c)
  const armed = typeof GUN === "object" && FIGHT.on && GUN.id,
    want = seated && VIEW.sit ? p.seat.yaw : armed || speed > 0.3 || TALK.on ? b.yaw : (b.hip ?? b.yaw),
    turn = turnTo(VIEW.yaw, want) * (1 - Math.exp(-12 * dt));
  VIEW.yaw += turn;
  p.yaw = p.face = VIEW.yaw;
  p.x = lerp(b.old[0], b.x, clamp(rest / STEP, 0, 1));
  p.z = lerp(b.old[2], b.z, clamp(rest / STEP, 0, 1));
  if (legs) ((p.x = bodyPoseAt(legs, b.pose.t, 1)), (p.z = bodyPoseAt(legs, b.pose.t, 3)));
  else if (b.pose) ((p.x = cam.eye[0] - Math.cos(cam.yaw) * 0.06), (p.z = cam.eye[2] - Math.sin(cam.yaw) * 0.06));
  vset(p.pos, p.x, 0, p.z);
  if (seated !== VIEW.sit) {
    VIEW.sit = seated;
    if (seated) {
      const h = legs ? bodyPoseAt(legs, b.pose.t, 2) - b.y - 0.08 : cam.eye[1] - b.y - 0.72;
      VIEW.sat = { x: p.x, z: p.z, h: Math.max(0.36, h), yaw: cam.yaw };
      p.seat = VIEW.sat;
      for (let i = 0; i < 2; i++) (armLap(p, i, 0.8), (VIEW.arms[i].on = false));
      for (const f of p.feet) {
        f.x = p.x + Math.cos(cam.yaw) * 0.4 + Math.sin(cam.yaw) * 0.13 * f.side;
        f.z = p.z + Math.sin(cam.yaw) * 0.4 - Math.cos(cam.yaw) * 0.13 * f.side;
        f.yaw = cam.yaw;
        f.swing = 0;
      }
    } else for (let i = 0; i < 2; i++) armRest(p, i, 0.6);
    p.sitting = seated;
  }
  const moving = speed > 0.25 && !air;
  p.v = speed;
  p.W[WK.turn] = turn / Math.max(dt, 1e-3);
  VIEW.climb = 0;
  if (!b.ground && !slide && FIGHT.on && M.air > 0.02 && b.vy > -3) VIEW.climb = viewEdge();
  VIEW.edge ||= v3();
  if (VIEW.climb) vcopy(VIEW.edge, VT);
  if (!moving) p.moving += (0 - p.moving) * Math.min(1, 7 * dt);
  if (!p.sitting) viewFeet(p, dt, speed, air, slide, VIEW.climb > 0 ? 1 : 0);
  // weight and lean: into speed and turns; a dodge tips the whole of you; hurt throws you back
  const dodge = M.kind === "dodge" || M.kind === "airdodge",
    hurt = FIGHT.on ? clamp(FIGHT.hurt || 0, 0, 1) : 0,
    ahead = (b.vx * Math.cos(p.yaw) + b.vz * Math.sin(p.yaw)) / 4,
    across = (-b.vx * Math.sin(p.yaw) + b.vz * Math.cos(p.yaw)) / 4;
  p.crouchWant = FIGHT.down ? 1 : slide ? 1 : Math.max(b.low, dodge ? 0.45 : 0);
  if (dodge || slide) p.crouch += (p.crouchWant - p.crouch) * Math.min(1, 14 * dt);
  p.leanWant = VIEW.climb ? 0.3 : slide ? -0.45 : dodge ? clamp(ahead * 0.25, -0.35, 0.4) : clamp(ahead * 0.14, -0.1, 0.22) + b.low * 0.25 - hurt * 0.3 + (FIGHT.down ? 0.7 : 0);
  p.tiltWant = clamp((dodge ? across * 0.22 : (turn / Math.max(dt, 1e-3)) * speed * -0.012) + across * 0.02, -0.4, 0.4);
  p.twistWant = armed ? 0.22 : 0;
  // the head looks where you look, or at whoever you talk with
  const q = TALK.on && TALK.person;
  if (q && q.head) vcopy(p.lookAt, q.head());
  else {
    const cp = Math.cos(cam.pitch);
    vset(p.lookAt, cam.eye[0] + Math.cos(cam.yaw) * cp * 6, cam.eye[1] + Math.sin(cam.pitch) * 6, cam.eye[2] + Math.sin(cam.yaw) * cp * 6);
  }
  p.look_ = p.lookAt;
  p.G[GZ.rested] = 9;
  p.talk = 0;
  if (!p.sitting && p.sit === 0 && air) p.hipY = b.y + BONE.hip * p.k - p.crouch * 0.34 * p.k;
  if (!p.sitting) viewHands(p, room);
  personPose(p, dt);
}
// hide what is yours from inside (hands, arms, the body you see looking down)
function viewHideOwn() {
  for (const m of PLACE.movers) if ((m.eye || m.self) && !m.hidden) m.hidden = true;
}
// every drawn frame, after your own hands and body are placed
function viewPlace(cam) {
  const dt = clamp(time - (VIEW.t || time), 0, 0.1),
    inBed = viewLies(),
    // (at the card table you look at your own two cards, so with your own eyes)
    want = SET.third && !inBed && !CARDS.on && !(typeof HELM === "object" && HELM.on) && !(typeof adHere === "function" && adHere()) && !HUD.end ? 1 : 0;
  VIEW.t = time;
  VIEW.live = false;
  if (inBed || (typeof HELM === "object" && HELM.on)) VIEW.k = 0;
  VIEW.k = clamp(VIEW.k + (want ? dt : -dt) / 0.45, 0, 1);
  VIEW.talk = clamp(VIEW.talk + (TALK.on && TALK.person ? dt : -dt) / 0.6, 0, 1);
  if (VIEW.k <= 0) {
    VIEW.d = 0;
    viewShow(false);
    return;
  }
  if (!VIEW.p || VIEW.wear !== viewWorn()) viewFigure();
  viewEnter();
  viewCam(cam, dt);
  VIEW.live = true;
  // too near to see yourself from: your own hands stay, the figure does not
  if (VIEW.d < 0.5) return viewShow(false);
  viewBody(cam, dt);
  viewHideOwn();
}
const selfPlaceOwn = selfPlace;
selfPlace = function (cam) {
  selfPlaceOwn(cam);
  viewPlace(cam);
};
const drawFrameOwn = drawFrame;
drawFrame = function (cam, t) {
  const own = !VIEW.live || cam !== CAMERA;
  VIEW.live = false;
  drawFrameOwn(own ? cam : VIEW.cam, t);
};

// ---------- what is pressed ----------
// V on foot (the iron, which had V, is on H); taken here before the others hear it
addEventListener(
  "keydown",
  e => {
    if (!PLAYING || HUD.menu || (typeof HELM === "object" && HELM.on) || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.code !== "KeyV" && e.code !== "KeyH") return;
    e.stopImmediatePropagation();
    if (e.repeat) return;
    if (e.code === "KeyV") viewTurn();
    else if (FIGHT.on && typeof ironKey === "function") ironKey(true);
  },
  true,
);
addEventListener("keyup", e => e.code === "KeyH" && FIGHT.on && typeof ironKey === "function" && ironKey(false));
addEventListener("wheel", e => PLAYING && !TALK.on && !HUD.menu && SET.third && viewFar(Math.sign(e.deltaY) * 0.25), { passive: true });
// two fingers on the right half: apart for nearer, together for further
addEventListener(
  "touchmove",
  e => {
    const t = e.touches;
    if (!SET.third || t.length !== 2 || Math.min(t[0].clientX, t[1].clientX) < innerWidth * 0.45) return void (VIEW.pinch = 0);
    const d = len2(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);
    if (VIEW.pinch) viewFar((VIEW.pinch - d) * 0.008);
    VIEW.pinch = d;
  },
  { passive: true },
);
addEventListener("touchend", () => (VIEW.pinch = 0), { passive: true });
// the small button for thumbs
{
  const b = document.createElement("button");
  b.id = "tview";
  b.textContent = "View";
  b.style.cssText = "position:absolute;right:12px;top:76px;min-width:52px;min-height:36px;opacity:.8";
  b.onclick = () => viewTurn();
  document.getElementById("thumbs").appendChild(b);
}
// the pad's right stick pressed in (in flight the ship reads it itself)
setInterval(() => {
  const g = navigator.getGamepads ? [...navigator.getGamepads()].find(x => x) : null,
    down = !!(g && g.buttons[11] && g.buttons[11].pressed);
  if (down && !VIEW.padDown && PLAYING && !HUD.menu && !(typeof HELM === "object" && HELM.on)) viewTurn();
  VIEW.padDown = down;
}, 50);
