// ===== the raiders' ship comes apart while you are in it =====
// It goes by how far you have come (breakLevel), never by a clock: come in, get off the gallery, pass the drum, settle the man, settle the box, get behind the
// great door. AMBUSH_DATA.breaking.steps has a row for each: how often and how hard the hull is struck, which bays of the hall are dark, how many of its
// fires and leaks are going, and what may come down. What comes down (a piece of the north gallery, the bridge, a bulkhead in the pump way) only does so
// when you and the man are clear of it, and none of it takes the last way to the hangar: the stairs, the hall's floor and the slot by the great door stay.
// It only ever gets worse; kept in a save with WRECK.at.
const WRECK = { at: 0, next: 0, shook: -9, fallen: {}, jets: [], cry: 0 };
const breakD = () => AMBUSH_DATA.breaking;
const breakRow = () => breakD().steps[Math.min(WRECK.at, breakD().steps.length - 1)];
// how far you have come
function breakLevel() {
  const M = breakD().marks,
    h = holdHigh();
  return [h < M.down, P.x > M.east, ARK.up || ARK.traded, ARK.gone, P.x > M.lobby].filter(Boolean).length;
}
// ---- its lamps ----
// a lamp of the hall gives all its light until its bay fails; as the hull is struck they all blink
const breakBlink = s => (TIME - WRECK.shook < 0.9 && hsh(Math.floor(TIME * 9), s, 61) < 0.4 ? 0.3 : 1);
Object.assign(FLICKER, {
  nave: (t, bay) => (breakRow().dark.includes(bay) ? 0 : breakBlink(bay)),
  // the reactor's: steady, then beating slower and lower as it goes wrong
  reactor: () => (breakRow().hum ? [1, 0.75, 0.45, 0.8][Math.floor(TIME * 2.5) % 4] : breakBlink(9)),
  // the red ones at the great door turn on once she is in trouble
  alarmed: () => (WRECK.at < 2 ? 0.7 : Math.floor(TIME * 1.6) % 2 ? 1 : 0.25),
});
// the small bulbs of a dark bay are out too, and the lights in its cells
function breakBulbs() {
  const dark = breakRow().dark;
  for (const m of LEVEL.yard.models) if (m.bay !== undefined) m.off = !dark.includes(m.bay);
  for (const l of [...YARD.lamps, ...((LEVEL.yard || {}).lamps || [])])
    l.dark = dark.includes(Math.max(0, Math.floor((l.at[0] - 8) / 8))) && l.size < 1;
}
// ---- it is struck ----
function breakQuake() {
  const R = breakRow();
  WRECK.shook = TIME;
  crossThud(R.k);
  if (R.hum) sfx("groan", 0.5 * R.k);
  for (let i = 0; i < 5 * R.k; i++) {
    // dust and grit out of the vault, further off
    const a = P.a + (Math.random() - 0.5) * 1.6,
      r = 4 + Math.random() * 14,
      x = P.x + Math.cos(a) * r,
      y = P.y + Math.sin(a) * r;
    if (!solid(x, y)) fxBurst("coldgas", x, y, 2.5 + Math.random() * 3, 5, 0.5, 2.4, { dir: [0, 0, -1], spread: 0.5 });
  }
  // somebody calls out: whoever is nearest, or a voice from below
  if (TIME < WRECK.cry || TALK.p) return;
  WRECK.cry = TIME + 9;
  const c = breakD().cries,
    p = PEOPLE.filter(q => !q.dead && !q.enemy && q !== ARK.mate && Math.hypot(q.x - P.x, q.y - P.y) < 12)[0],
    a = P.a + 0.7;
  bark(p || { id: "far", name: "A voice in the hall", x: P.x + Math.cos(a) * 6, y: P.y + Math.sin(a) * 6, role: "runner", voice: "woman", rect: null }, c[(Math.random() * c.length) | 0], 1); // prettier-ignore
}
// the reactor's drum as it goes: a long low groan of steel
SFX.groan = (nz, tone) => {
  tone("sawtooth", 48, 31, 2.2, 0.1);
  tone("sine", 71, 44, 2.6, 0.22);
  nz(2, 240, 90, 0.16, "lowpass", 2);
};
// ---- what comes down ----
// are you and the man at least r cells clear of the box x0, y0, x1, y1
const breakClear = (x0, y0, x1, y1, r) =>
  [P, ARK.mate].every(o => !o || Math.hypot(o.x - clamp(o.x, x0, x1 + 1), o.y - clamp(o.y, y0, y1 + 1)) > r);
// something heavy lands: dust out of all of it
function breakLand(x0, y0, x1, y1, z) {
  crossThud(1.1);
  WRECK.shook = TIME;
  for (let i = 0; i < 26; i++)
    fxBurst(
      i % 3 ? "coldgas" : "spark",
      x0 + Math.random() * (x1 - x0),
      y0 + Math.random() * (y1 - y0),
      z - PF + 0.2,
      3,
      1.4,
      1.6,
      {
        dir: [0, 0, 1],
        spread: 1,
      },
    );
}
// one of the things that fall, on its way (u 0 to 1); true once it lies
const BREAK_FALLS = {
  // a piece of the north gallery drops onto the terrace under it
  loose: {
    ready: L => breakClear(L.x[0], L.y[0], L.x[1], L.y[1], L.near),
    time: L => L.time,
    move(L, u) {
      YARD.pose.loose = u;
      holdFloor(L.x[0], L.y[0], L.x[1], L.y[1], LEVEL.geo.up + (L.to - LEVEL.geo.up) * u * u);
    },
    land: L => breakLand(L.x[0], L.y[0], L.x[1], L.y[1] + 2, L.to),
  },
  // the bridge: before you as you come up to it, or behind you
  bridge: {
    ready(B) {
      const H = holdD().bridge,
        near = H.ends.some(e => holdNear(e, B.near) && !holdNear(e, 1.6));
      return holdHigh() > H.high && near && breakClear(H.x[0], H.y[0], H.x[1], H.y[1], 0.5);
    },
    time: B => B.time,
    move(B, u) {
      YARD.pose.bridge = u;
      YARD.pose.bridgemid = Math.min(1, u * 1.15);
      if (ARK.high) holdBridge();
    },
    land() {
      const H = holdD().bridge;
      ARK.high = true; // (laid anew as wreck: its middle is open)
      holdBridge();
      breakLand(H.x[0], 15, H.x[1] + 1, 32, 0);
    },
  },
  // a door in the pump way shuts
  bulkhead: {
    ready: C => ARK.gate === 1 && breakClear(C[0][0], C[0][1], C[1][0], C[1][1], 2),
    time: () => 0.1,
    move() {},
    land(C) {
      for (const [x, y] of C) DOORS[y * MW + x].hold = 0;
      sfx("clank", 0.8, { pos: C[0] });
    },
  },
};
function breakFalls(dt) {
  for (const k of breakRow().falls) {
    const F = BREAK_FALLS[k],
      D = breakD()[k],
      u = WRECK.fallen[k] || 0;
    if (u >= 1 || (!u && !F.ready(D))) continue;
    if (!u) (sfx("groan", 0.9), (P.shake = Math.max(P.shake, 0.2)));
    WRECK.fallen[k] = Math.min(1, u + dt / F.time(D));
    F.move(D, WRECK.fallen[k]);
    if (WRECK.fallen[k] === 1) F.land(D);
  }
}
// ---- what burns and what leaks ----
function breakFires(dt) {
  const D = breakD(),
    R = breakRow(),
    over = z => z - fhAt(P.x, P.y);
  let light = 0;
  for (const [i, [x, y, z]] of D.fires.slice(0, R.fires).entries()) {
    const d = Math.hypot(x - P.x, y - P.y);
    if (d > 34) continue;
    const st = (WRECK.jets[i] = WRECK.jets[i] || {});
    for (const [j, u, v, k] of [[0, 0, 0, 1], [1, 0.42, 0.1, 0.75], [2, -0.4, -0.16, 0.85], [3, 0.08, -0.4, 0.6]]) // prettier-ignore
      fxJet((st[j] = st[j] || {}), "flame", [x + u, y + v, over(z)], [0, 0, 1], [0, 0, 0], dt, { rate: d < 14 ? 20 : 9, speed: 1.5 * k, spread: 0.2, life: 0.85 * k, size: 2.5 * k }); // prettier-ignore
    fxJet((st.s = st.s || {}), "smoke", [x, y, over(z) + 0.5], [0.2, 0, 1], [0, 0, 0], dt, {
      rate: 4,
      speed: 0.6,
      spread: 0.4,
      life: 3,
      size: 1.5,
    });
    if (d < 9 && light++ < 2)
      DLIGHTS.push({ k: "flash", x, y, r: 4, i: 0.9, lv: 0.6 + 0.25 * Math.sin(TIME * 13 + i), c: [255, 140, 60] });
  }
  for (const [i, [x, y, z, dx, dy]] of D.steam.slice(0, R.steam).entries()) {
    if (Math.hypot(x - P.x, y - P.y) > 24 || Math.sin(TIME * 0.7 + i * 2) < -0.4) continue;
    fxJet((WRECK.jets["s" + i] = WRECK.jets["s" + i] || {}), "steam", [x, y, over(z)], norm3([dx, dy, 0.3]), [0, 0, 0], dt, { rate: 22, speed: 2.2, spread: 0.25, life: 1.3, size: 1.7 }); // prettier-ignore
  }
}
on("tick", d => {
  if (!holdHere()) return;
  const n = breakLevel();
  if (n > WRECK.at) {
    WRECK.at = n;
    if (n >= breakD().run) (passersRun(), lifeTurn());
    breakBulbs();
    WRECK.next = Math.min(WRECK.next, TIME + 1.2); // you did something, and she answers
  }
  if (TIME > WRECK.next) {
    const [a, b] = breakRow().every;
    WRECK.next = TIME + a + Math.random() * (b - a);
    breakQuake();
  }
  breakFalls(d.dt);
  breakFires(d.dt);
});
// the ship as WRECK has it: made afresh, or loaded
function breakPut() {
  if (!holdHere()) return;
  const D = breakD();
  WRECK.next = TIME + 6;
  WRECK.jets = [];
  Object.assign(YARD.pose, { loose: 0, bridge: 0, bridgemid: 0 });
  for (const k in WRECK.fallen) {
    if (!WRECK.fallen[k]) continue;
    WRECK.fallen[k] = 1;
    BREAK_FALLS[k].move(D[k], 1);
    if (k === "bulkhead") for (const [x, y] of D[k]) DOORS[y * MW + x].hold = 0;
  }
  ARK.high = null;
  if (WRECK.at >= D.run) (passersRun(), lifeTurn());
  breakBulbs();
}
on("reset", breakPut);
on("newgame", () => Object.assign(WRECK, { at: 0, fallen: {}, shook: -9 }));
saveable(
  "breaking",
  () => ({ at: WRECK.at, fallen: { ...WRECK.fallen } }),
  d => {
    Object.assign(WRECK, { at: d.at || 0, fallen: { ...d.fallen } });
    breakPut();
  },
);
