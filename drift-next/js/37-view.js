// ===== view: seeing yourself from outside, on foot. V, right stick click or the small button; wheel or pinch for how far =====
// Your figure is a real person of 12 (same bones, looks and poses) that nobody else sees: it is taken off PEOPLE. selfPlace is
// wrapped to move and pose it from BODY, drawFrame to look from behind your right shoulder. Settings: SET.third (on foot), SET.far.
if (SET.third === undefined) SET.third = 0;
if (SET.far === undefined) SET.far = 1.9;
const VIEW = {
  k: 0, near: 0, tight: false, rise: 9, p: null, key: "", wear: "", live: false, out: false, d: 0, t: 0, yaw: 0, v: 0, talk: 0, sit: false, sat: null, pinch: 0,
  boxes: [], at: [1e9, 0, 0], place: null, hid: [], guns: {}, gun: null, held: null, heldId: "", arms: [null, null],
  cam: { eye: [0, 0, 0], yaw: 0, pitch: 0, roll: 0, fov: 1.12, fade: 1 },
  at0: [0, 0, 0], atV: [0, 0, 0], over: 0, back: false, side: 0, dot: 0.2, // the camera's own: the spot it follows, and how far over your shoulder; 1 over how far off the dot is
  body: new Float64Array(5), bodyV: new Float64Array(5), // how your figure holds itself: crouched, leaning ahead, to the side, turned at the waist, the way it faces
  hang: [new Float64Array(8), new Float64Array(8)], // each foot off the deck, from your body: ahead, aside, up, heel, and how fast
}; // prettier-ignore
const VUP = v3(0, 1, 0), VF = v3(), VR = v3(), VA = v3(), VB = v3(), VT = v3(), VO = v3(); // prettier-ignore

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
  return { ...look, nape: 0.036 };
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
      t1 = far,
      w = r;
    // (nearer to it than the margin already: the margin is what there is, so it still stops the ray that goes in and not the one along it)
    const by = Math.max(b.a[0] + m[0] - o[0], o[0] - b.b[0] - m[0], b.a[1] + m[1] - o[1], o[1] - b.b[1] - m[1], b.a[2] + m[2] - o[2], o[2] - b.b[2] - m[2]);
    if (by < r) w = Math.max(0, by * 0.98);
    for (let j = 0; j < 3 && t0 < t1; j++) {
      const lo = b.a[j] + m[j] - w,
        hi = b.b[j] + m[j] + w;
      if (Math.abs(d[j]) < 1e-6) {
        if (o[j] < lo || o[j] > hi) t1 = -1;
        continue;
      }
      const u = (lo - o[j]) / d[j],
        v = (hi - o[j]) / d[j];
      t0 = Math.max(t0, Math.min(u, v));
      t1 = Math.min(t1, Math.max(u, v));
    }
    if (t0 < t1 && t0 > 0) far = t0; // (a box you are already inside of does not stop the ray)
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
// the spot the camera goes with: your eyes without your steps, and from outside it comes a little after you, up and down more so
function viewFollow(cam, k, dt) {
  const A = VIEW.at0, V = VIEW.atV, S = BODY.see.eye, e = cam.eye; // prettier-ignore
  // (what your steps and landings do to your own eyes is for your own eyes; a little of it is left)
  for (let j = 0; j < 3; j++) VO2[j] = BODY.pose ? e[j] : e[j] + (lerp(S[j], e[j], 0.25) - e[j]) * k;
  if (k < 0.02 || len3(A[0] - VO2[0], A[1] - VO2[1], A[2] - VO2[2]) > 1.3) {
    vcopy(A, VO2);
    vset(V, BODY.vx, 0, BODY.vz);
  }
  for (let j = 0; j < 3; j++) springTo(A, j, V, j, VO2[j], lerp(j === 1 ? 15 : 24, 46, GUN.aim), dt);
  for (let j = 0; j < 3; j++) VO2[j] += (A[j] - VO2[j]) * k;
  return VO2;
}
const VO2 = v3();
// is your head, or what is `low` under it, in the picture of the outside eye C? (at: your eyes; edge: how much of the picture counts, 1 all of it)
function viewHolds(C, at, low, edge) {
  const cp = Math.cos(C.pitch), sp = Math.sin(C.pitch), cy = Math.cos(C.yaw), sy = Math.sin(C.yaw), x = at[0] - C.eye[0], y = at[1] - low - C.eye[1], z = at[2] - C.eye[2], // prettier-ignore
    on = (x * cy + z * sy) * cp + y * sp,
    high = Math.tan(C.fov / 2) * edge,
    up = y * cp - (x * cy + z * sy) * sp;
  return on > 0.08 && Math.abs(z * cy - x * sy) < on * high * (innerWidth / innerHeight) && Math.abs(up) < on * high;
}
// where the outside eye is: behind and over your right shoulder, its middle on the very spot your own eyes are on
function viewCam(cam, dt) {
  const C = VIEW.cam,
    b = BODY,
    k = smooth(VIEW.k),
    talk = smooth(VIEW.talk),
    pitch = cam.pitch - FEEL.nod * k,
    cp = Math.cos(pitch),
    O = viewFollow(cam, k, dt);
  vset(VF, Math.cos(cam.yaw) * cp, Math.sin(pitch), Math.sin(cam.yaw) * cp);
  vset(VR, -Math.sin(cam.yaw), 0, Math.cos(cam.yaw));
  viewBoxes();
  // the spot under the dot
  const hit = viewRay(cam.eye, VF, 14, 0);
  // (when the dot goes over an edge from something near to something far, the camera turns to it softly, and quickly while you aim)
  VIEW.dot += (1 / Math.max(0.6, hit) - VIEW.dot) * (1 - Math.exp(-(GUN.aim > 0.3 || GUN.firing ? 26 : 9) * dt));
  for (let j = 0; j < 3; j++) VT[j] = cam.eye[j] + VF[j] / VIEW.dot;
  const q = TALK.on && TALK.person;
  if (q && q.head && talk > 0) {
    const h = q.head();
    for (let j = 0; j < 3; j++) VT[j] = lerp(VT[j], h[j] - (j === 1 ? 0.34 : 0), talk);
  }
  // (in a run it falls back and sinks a little: you see your feet)
  const run = smooth(clamp(FEEL.now[FE.RUN], 0, 1)) * (1 - GUN.aim),
    back = lerp(SET.far + 1.2 * run, 1.3, talk),
    side = lerp(0.46, 0.55, talk),
    up = lerp(0.12 - 0.2 * run, 0.02, talk);
  // first out to the side as far as there is room, then back from there: a wall at your shoulder leaves the way behind open
  // (close behind you it is close beside you as well, or it would look past you)
  const wide = side * lerp(0.5, 1, clamp((VIEW.d - 0.3) / 0.8, 0, 1)) * k,
    beside = wide > 1e-3 ? Math.min(wide, viewRay(O, VR, wide, 0.27)) : 0,
    s = (VIEW.side = k < 1 ? beside : beside < VIEW.side ? Math.min(beside + 0.06, lerp(VIEW.side, beside, 1 - Math.exp(-22 * dt))) : lerp(VIEW.side, beside, 1 - Math.exp(-6 * dt)));
  for (let j = 0; j < 3; j++) VO[j] = O[j] + VR[j] * s + (j === 1 ? up * k : 0);
  for (let j = 0; j < 3; j++) VA[j] = -VF[j];
  // looking down it goes up over you, but under a low roof (a lift's) only as far as the roof lets it: it stays behind you there, as far off as ever,
  // and looks down at the same spot from where it is
  if (VA[1] > 0.05) {
    const free = Math.max(0.02, viewRay(VO, VUP, back + 0.2, 0.12) - 0.03);
    VIEW.rise = free < VIEW.rise ? lerp(VIEW.rise, free, 1 - Math.exp(-20 * dt)) : lerp(VIEW.rise, free, 1 - Math.exp(-6 * dt));
    const sin = VIEW.rise / Math.max(0.1, back * k);
    if (sin < VA[1]) {
      const cos = Math.sqrt(1 - sin * sin);
      vset(VA, -Math.cos(cam.yaw) * cos, sin, -Math.sin(cam.yaw) * cos);
    }
  } else VIEW.rise = back + 0.2;
  const room = back * k > 1e-3 ? viewRay(VO, VA, back * k, 0.12) : 0;
  // (what will be in its way in a moment, the edge of the deck you come down from or the wall beside a stair: it begins to give way before it is there)
  let soon = room;
  if (back * k > 1e-3 && len2(b.vx, b.vz) > 0.5) {
    for (let i = 1; i < 3; i++) {
      vset(VS, VO[0] + b.vx * 0.12 * i, VO[1] + clamp(VIEW.atV[1], -3, 3) * 0.12 * i, VO[2] + b.vz * 0.12 * i);
      soon = Math.min(soon, viewRay(VS, VA, back * k, 0.12));
    }
    soon = Math.max(soon, room * 0.45);
  }
  // in quickly, never nearer to the wall than a hand's breadth; out softly
  VIEW.d = soon < VIEW.d ? Math.min(room + 0.09, lerp(VIEW.d, soon, 1 - Math.exp(-(room < VIEW.d ? 20 : 11) * dt))) : lerp(VIEW.d, soon, 1 - Math.exp(-6 * dt));
  if (k < 1) VIEW.d = Math.min(VIEW.d, back * k); // (going back into your own eyes it is there in time)
  for (let j = 0; j < 3; j++) C.eye[j] = VO[j] + VA[j] * VIEW.d;
  // no room behind you: over your head instead of in it, as far as the ceiling allows
  const over = clamp((1.25 - VIEW.d) / 0.6, 0, 1) * 0.16 * smooth(clamp(k * 2 - 1, 0, 1)) * (1 - talk) * (1 - b.low * 0.3);
  VIEW.over += ((over > 0.01 ? Math.min(over, viewRay(C.eye, VUP, over, 0.12)) : 0) - VIEW.over) * (1 - Math.exp(-14 * dt));
  C.eye[1] += VIEW.over;
  if (VIEW.d < 0.05 && s < 0.05 && VIEW.over < 0.05) {
    C.yaw = cam.yaw;
    C.pitch = pitch;
  } else {
    const x = VT[0] - C.eye[0],
      y = VT[1] - C.eye[1],
      z = VT[2] - C.eye[2];
    C.yaw = Math.atan2(z, x);
    C.pitch = Math.atan2(y, len2(x, z));
  }
  C.fov = cam.fov;
  C.roll = cam.roll * (1 - 0.8 * k);
  // your back right against a wall and looking ahead, the outside eye would look past you: then all the way back into your own eyes, till you are
  // in its picture again
  VIEW.tight = k > 0.6 && VIEW.d < (VIEW.tight ? 0.72 : 0.6) && !viewHolds(C, cam.eye, 0, VIEW.tight ? 0.8 : 1) && !viewHolds(C, cam.eye, 0.4, VIEW.tight ? 0.8 : 1);
  VIEW.near = clamp(VIEW.near + (VIEW.tight ? dt : -dt) / 0.2, 0, 1);
  if (VIEW.near > 0) {
    const n = smooth(VIEW.near);
    for (let j = 0; j < 3; j++) C.eye[j] = lerp(C.eye[j], cam.eye[j], n);
    C.yaw += turnTo(C.yaw, cam.yaw) * n;
    C.pitch = lerp(C.pitch, cam.pitch, n);
    C.roll = lerp(C.roll, cam.roll, n);
  }
  C.fade = cam.fade;
}

// ---------- the figure's body ----------
// a foot off the deck, on a spring from your body: the legs stretch as you leave, one knee comes up and the other trails, both reach for the deck again;
// in a slide one leg is stretched ahead and the other folded under you. As it comes down 12b goes on from there
function viewHang(p, f, H, dt, air, slide, climb) {
  const b = BODY, c = Math.cos(p.yaw), s = Math.sin(p.yaw), q = f.side, v = len2(b.vx, b.vz), run = clamp((v - 1.5) / 2.5, 0, 1), // prettier-ignore
    w = slide ? 14 : 17; // prettier-ignore
  f.hung = slide ? 2 : 1;
  // (the foot that lands next at your own steps goes ahead: 08)
  const lead = (Math.floor(b.step) & 1 ? 1 : -1) === q ? 1 : -1, rise = smooth(clamp((b.vy + 1.8) / 3.8, 0, 1)); // prettier-ignore
  let ahead, up, heel, aside = q * 0.11 * p.k; // prettier-ignore
  if (climb) ((ahead = 0.2), (up = lead > 0 ? 0.62 : 0.28), (heel = 0.5));
  else if (slide) ((ahead = q < 0 ? 0.86 : 0.42), (up = 0.02), (heel = q < 0 ? -0.75 : 0.1), (aside *= q < 0 ? 0.8 : 1.7));
  else ((ahead = lead * lerp(0.08, 0.34, run) + 0.03), (up = lerp(0.005, lead > 0 ? 0.3 : 0.17, rise)), (heel = lerp(0.03, lead > 0 ? 0.25 : 0.95, rise * lerp(0.4, 1, run))));
  VIEW_TO[0] = ahead * p.k;
  VIEW_TO[1] = aside;
  VIEW_TO[2] = (up + BONE.ankle + Math.max(0, Math.sin(heel)) * BONE.ball * 0.8) * p.k;
  VIEW_TO[3] = heel;
  for (let j = 0; j < 4; j++) springTo(H, j, H, 4 + j, VIEW_TO[j], w, dt);
  f.x = f.tx = p.x + H[0] * c + H[1] * s;
  f.z = f.tz = p.z + H[0] * s - H[1] * c;
  f.yaw = f.tyaw = f.fyaw = p.yaw;
  f.gy = f.ty = p.base;
  f.land = f.strike = 0;
  f.fx = f.x;
  f.fy = Math.max(p.base + (BONE.ankle - 0.01) * p.k, p.base + H[2]);
  f.fz = f.z;
  f.fheel = H[3];
  f.swing = 1e-3;
  f.free = true;
  f.stride = false;
  f.dur = 0.16;
}
const VIEW_TO = [0, 0, 0, 0],
  VS = v3();
// where a foot is from your body and how fast it goes, kept while you walk: off the deck it goes on from that
function viewHung(p, f, H, dt) {
  const c = Math.cos(p.yaw), s = Math.sin(p.yaw), x = f.ankle[0] - p.x, z = f.ankle[2] - p.z; // prettier-ignore
  VIEW_TO[0] = x * c + z * s;
  VIEW_TO[1] = x * s - z * c;
  VIEW_TO[2] = f.ankle[1] - p.base;
  VIEW_TO[3] = f.heel || 0;
  for (let j = 0; j < 4; j++) {
    H[4 + j] = clamp((VIEW_TO[j] - H[j]) / dt, -9, 9);
    H[j] = VIEW_TO[j];
  }
}
// your feet are back on the deck: in a run the one ahead takes you and the other goes on with its step; else what is low stands where it is
function viewDown(p, speed, vx, vz) {
  const run = speed > 1.2 && p.feet[0].hung === 1, w = p.W; // prettier-ignore
  for (let i = 0; i < 2; i++) {
    const f = p.feet[i], low = f.hung === 2 || VIEW.hang[i][2] < (BONE.ankle + 0.06) * p.k; // prettier-ignore
    f.hung = 0;
    f.off = p.W[WK.stand] || 0.78; // (its step goes on from where a step begins: 12b)
    f.gy = f.ty = p.base;
    f.swing = run || !low ? 1e-3 : 0;
    f.free = !run && !low;
    f.stride = false;
    f.dur = 0.2;
    f.strike = low && !run ? Math.min(0, VIEW.hang[i][3]) : 0;
  }
  p.gap = 0.05;
  if (!run) return void (w[WK.run] = 0);
  w[WK.on] = 1;
  w[WK.dx] = vx / speed;
  w[WK.dz] = vz / speed;
  p.ph = ((BODY.see.step % 2) + 2) % 2;
}
// its feet are those of everybody (12b), kept in time with your own footfalls; in the air and sliding they are drawn up or thrown ahead
const VIEW_WAY = [[0, 0]];
function viewFeet(p, dt, speed, air, slide, climb) {
  const c = Math.cos(p.yaw),
    s = Math.sin(p.yaw);
  for (let i = 0; i < 2; i++) {
    const f = p.feet[i],
      q = f.side,
      off = air || slide || climb;
    if (off) {
      viewHang(p, f, VIEW.hang[i], dt, air, slide, climb);
      continue;
    }
    // (left far behind by a jump of place, a dodge or a sudden turn: it is put down under you. In the air: where it is, not where it stood)
    const up = f.swing > 0;
    if (len2((up ? f.ankle[0] : f.x) - p.x, (up ? f.ankle[2] : f.z) - p.z) > 1.25 || Math.min(Math.abs(f.gy - p.base), up ? Math.abs(f.ty - p.base) : 9) > (p.stairs ? 1.15 : 0.7)) {
      f.x = f.tx = p.x + s * 0.11 * q;
      f.z = f.tz = p.z - c * 0.11 * q;
      f.yaw = f.tyaw = p.yaw;
      f.gy = f.ty = footFloor(p, f.x, f.z);
      f.land = f.strike = 0;
      f.swing = 0;
      f.free = f.stride = false;
    }
  }
  if (air || slide || climb) return void ((p.path = null), (p.W[WK.on] = 0));
  if (p.feet[0].hung) viewDown(p, speed, BODY.vx, BODY.vz);
  p.path = speed > 0.22 ? VIEW_WAY : null;
  p.lead = BODY.see.step;
  p.leadLong = bodyStride(BODY.pace, BODY.low);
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
// sitting: how far you are down on a seat, 0 to 1, by the height of your hips in the set movement (or of your eyes, where it has no legs); where the
// seat and your feet are, into VIEW.sat: { x, z, h (its height in the world), yaw, foot: [x, z] or null }. Read again every frame, so that going
// outside halfway, or on a floor that is not at 0, is the same as sitting down before your eyes
function viewSits(cam) {
  const P = BODY.pose,
    b = BODY;
  if (!P || viewLies()) return 0;
  const S = (VIEW.sat ||= { x: 0, z: 0, h: 0, yaw: 0, foot: null, at: [0, 0], of: null, low: null });
  if (!P.legs) {
    if (cam.eye[1] - b.y >= 1.4) return 0;
    if (S.of !== P) Object.assign(S, { of: P, yaw: cam.yaw });
    Object.assign(S, { x: b.pose ? cam.eye[0] - Math.cos(cam.yaw) * 0.06 : b.x, z: cam.eye[2] - Math.sin(cam.yaw) * 0.06, h: Math.max(0.36, cam.eye[1] - b.y - 0.72) + b.y, foot: null });
    return 1;
  }
  if (S.of !== P) {
    // (the key where your hips are lowest is the seat)
    S.of = P;
    S.low = P.legs.reduce((a, l) => (l[7] < 0.3 && (!a || l[2] < a[2]) ? l : a), null);
    if (S.low && S.low[2] - b.y < 0.72) Object.assign(S, { x: S.low[1], z: S.low[3], h: S.low[2] - 0.082 * VIEW.p.k, on: 0, yaw: bodyPoseAt(P.keys, Math.min(S.low[0], P.keys[P.keys.length - 1][0]), 4), foot: S.at });
    // (the movement is made for your eyes, and has your hips in the back rest: your figure sits as far ahead of it as its own back is thick)
    if (S.foot) {
      viewBoxes();
      const on = viewSeatClear(S, VIEW.p);
      S.on = on;
      S.x += Math.cos(S.yaw) * on;
      S.z += Math.sin(S.yaw) * on;
    }
  }
  if (!S.low || S.low[2] - b.y >= 0.72) return 0;
  S.at[0] = bodyPoseAt(P.legs, P.t, 4) + Math.cos(S.yaw) * S.on;
  S.at[1] = bodyPoseAt(P.legs, P.t, 6) + Math.sin(S.yaw) * S.on;
  return clamp((b.y + 0.9 - bodyPoseAt(P.legs, P.t, 2)) / (b.y + 0.9 - S.low[2]), 0, 1);
}
// how far ahead of the hips' own spot on seat S figure p has to sit for its back to be clear of the back rest (or a wall) behind it
function viewSeatClear(S, p) {
  const B = VIEW.boxes, c = Math.cos(S.yaw), q = Math.sin(S.yaw), thick = (0.165 + p.fat * 0.05) * p.k; // prettier-ignore
  let on = 0;
  for (let i = 0; i < B.length; i += 2) {
    const b = B[i],
      m = B[i + 1];
    if (b.b[1] + m[1] < S.h + 0.12 || b.a[1] + m[1] > S.h + 0.5) continue;
    let ahead = -9, l0 = 9, l1 = -9; // prettier-ignore
    for (let j = 0; j < 4; j++) {
      const x = (j & 1 ? b.a[0] : b.b[0]) + m[0] - S.x, z = (j & 2 ? b.a[2] : b.b[2]) + m[2] - S.z, l = z * c - x * q; // prettier-ignore
      ahead = Math.max(ahead, x * c + z * q);
      l0 = Math.min(l0, l);
      l1 = Math.max(l1, l);
    }
    if (ahead < 0.15 && l0 < 0.17 && l1 > -0.17) on = Math.max(on, ahead + thick);
  }
  return Math.min(on, 0.3);
}
// one of the springs of how your figure holds itself (VIEW.body), without a bounce; how far it is
function viewSpring(i, to, w, dt) {
  springTo(VIEW.body, i, VIEW.bodyV, i, to, w, dt);
  return VIEW.body[i];
}
// one frame of the figure: where it is, how it stands, then 12 poses it
function viewBody(cam, dt) {
  const p = VIEW.p,
    b = BODY,
    M = MOVE,
    speed = len2(b.vx, b.vz),
    air = FIGHT.on && !b.ground && (M.air > 0.02 || b.vy > 1),
    slide = M.kind === "slide",
    down = viewSits(cam),
    seated = down > 0,
    legs = b.pose && b.pose.legs;
  const room = roomAt(cam.eye[0], cam.eye[1], cam.eye[2]) || PLACE.rooms[0];
  p.hidden = false;
  // (over steps each foot has a floor of its own and your hips take the slope: 08e)
  p.stairs = treadsNow() && b.ground && !b.pose && !seated;
  p.deck = p.stairs ? treadAt : null;
  if (!p.stairs || Math.abs(p.base - b.see.base) > 0.6) p.base = b.see.base;
  // hips turn to the way you look at once when you aim or move, else as your own do (08c)
  const armed = typeof GUN === "object" && FIGHT.on && GUN.id,
    want = seated && VIEW.sit ? p.seat.yaw : armed || speed > 0.3 || TALK.on ? b.yaw : (b.hip ?? b.yaw),
    was = VIEW.yaw,
    // (going askew, hips and feet turn a good part of the way to where you go, and your waist turns back: 08c)
    askew = seated ? 0 : SELF.askew || 0;
  VIEW.yaw += viewSpring(4, turnTo(VIEW.yaw, want), 15, dt);
  VIEW.body[4] = 0;
  const turn = turnTo(was, VIEW.yaw);
  p.yaw = p.face = VIEW.yaw + askew * 0.6;
  p.x = b.see.x;
  p.z = b.see.z;
  if (legs) ((p.x = bodyPoseAt(legs, b.pose.t, 1)), (p.z = bodyPoseAt(legs, b.pose.t, 3)));
  else if (b.pose) ((p.x = cam.eye[0] - Math.cos(cam.yaw) * 0.06), (p.z = cam.eye[2] - Math.sin(cam.yaw) * 0.06));
  vset(p.pos, p.x, 0, p.z);
  if (seated !== VIEW.sit) {
    VIEW.sit = p.sitting = seated;
    p.seat = VIEW.sat;
    for (let i = 0; i < 2; i++) seated ? (armLap(p, i, 0.8), (VIEW.arms[i].on = false)) : armRest(p, i, 0.6);
    if (!seated) p.sit = 0;
  }
  if (seated) {
    p.sit = 0.5 - Math.sin(Math.asin(1 - 2 * down) / 3); // (12 eases it: this is how far it has to be for that to come out as `down`)
    p.crouch = p.crouchWant = p.moving = 0;
    const S = VIEW.sat, c = Math.cos(S.yaw), q = Math.sin(S.yaw), fx = S.foot ? S.foot[0] : S.x + c * 0.42, fz = S.foot ? S.foot[1] : S.z + q * 0.42; // prettier-ignore
    for (const f of p.feet) {
      f.x = f.tx = fx + q * 0.12 * f.side;
      f.z = f.tz = fz - c * 0.12 * f.side;
      f.yaw = f.tyaw = S.yaw;
      f.gy = f.ty = p.base;
      f.swing = f.land = f.strike = f.hung = 0;
      f.free = f.stride = false;
    }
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
  // (all of it on springs of your own weight: 12 is too calm for a body in a fight; a landing goes through the knees as it does for your own eyes: 66)
  const give = clamp(-FEEL.now[FE.Y], -0.02, 0.17) * 2.4, rising = clamp(b.vy / 4, -1, 1), // prettier-ignore
    spin = (turn / Math.max(dt, 1e-3)) * speed;
  p.crouch = p.crouchWant = viewSpring(0, FIGHT.down ? 1 : slide ? 1.95 : Math.max(b.see.low * (1 - 0.3 * b.stairs), dodge ? 0.45 : 0) + (b.ground ? give : give * 0.5), 20, dt);
  p.lean = p.leanWant = viewSpring(
    1,
    VIEW.climb ? 0.3 : slide ? -0.62 : dodge ? clamp(ahead * 0.25, -0.35, 0.4) : clamp(ahead * 0.14, -0.1, 0.22) + b.low * 0.25 - hurt * 0.3 + (FIGHT.down ? 0.7 : 0) + (air ? 0.08 + rising * 0.12 : give * 0.35),
    13,
    dt,
  );
  p.leanV = 0;
  p.tilt = p.tiltWant = viewSpring(2, clamp((dodge ? across * 0.22 : spin * -0.012) + across * 0.02 + (slide ? 0.16 : 0), -0.4, 0.4), 12, dt);
  p.twist = p.twistWant = viewSpring(3, (armed ? 0.22 : 0) - (seated ? 0 : clamp(turnTo(VIEW.yaw, b.yaw), -1, 1) * 0.4), 9, dt) + askew * 0.6;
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
  if (!p.sitting && air) p.hipY = b.see.base + BONE.hip * p.k - p.crouch * 0.34 * p.k;
  if (!p.sitting) viewHands(p, room);
  personPose(p, dt);
  if (dt > 1e-4) for (let i = 0; i < 2; i++) if (!p.feet[i].hung) viewHung(p, p.feet[i], VIEW.hang[i], dt);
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
    VIEW.d = VIEW.over = VIEW.near = 0;
    VIEW.tight = false;
    viewShow(false);
    return;
  }
  if (!VIEW.p || VIEW.wear !== viewWorn()) viewFigure();
  viewEnter();
  viewCam(cam, dt);
  VIEW.live = true;
  if (VIEW.near >= 1) VIEW.live = false; // (in your own eyes again, with all that is yours before them)
  if (!VIEW.live) return viewShow(false);
  // on the way out or in, too near to see yourself from: neither the figure nor your own hands and the body without a head, seen from beside it
  VIEW.back = VIEW.near < 0.4 && len3(VIEW.cam.eye[0] - cam.eye[0], VIEW.cam.eye[1] - cam.eye[1], VIEW.cam.eye[2] - cam.eye[2]) > (VIEW.back ? 0.27 : 0.31); // (at the very edge of it, no flicker)
  if (VIEW.back) viewBody(cam, dt);
  else viewShow(false);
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
