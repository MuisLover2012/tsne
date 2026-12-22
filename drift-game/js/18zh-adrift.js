// ===== the end of the first story: the ship breaks and you drift off =====
// You lay your hand on the hatch of the raiders' launch in their hangar (13wb) and the battle outside gets to their magazines. breakLoose() is all of that, in the level
// `loose`, from one clock (LOOSE.t); its times, places and words are AMBUSH_DATA.loose, its people the life scenes `loose-*` (content/life/adrift.js). You walk and look about
// all the way; only the blast that throws you has you for a moment (P.held). Then:
//   a post and its strap: three pulls (E) and you hang on it with both hands free; else you catch the post with one hand as the wind takes you
//   the wind: the bulkhead you came by is gone and the air goes out by the hole. Who is with you (AMBU.got: the man, the package) goes past you, and
//   you hold him, or it, or the post. With both hands free you can have both; else one goes. What you let go of you find a trace of later
//   the quiet: no air, no sound, and through the hole the rest of the ship slides off, its lamps in rows, turns away and burns (17yc restDraw)
// Then adriftStart(): hours later, in the level `adrift` (js/18zi-stranded.js). A save made in `loose` starts at the hatch again.
// t: the clock, was: a frame ago; had: who was with you as it began; tied: pulls at the strap; held: what you have hold of; from, to: the throw;
// blown: what the wind has; air: how much is left; box: the package as a thing on the floor, lostBox: when it went
const LOOSE = {
  on: false,
  t: 0,
  was: 0,
  had: null,
  tied: 0,
  held: {},
  from: null,
  to: null,
  blown: [],
  air: 1,
  box: null,
  lostBox: 0,
};
const looseD = () => AMBUSH_DATA.loose;
const looseHere = () => LEVEL.id === "loose" && LOOSE.on;
// has the clock just come to this second
const looseAt = s => LOOSE.was < s && LOOSE.t >= s;
// your hand is on the hatch: the first shock comes up through the deck, the light goes for a moment, and it all begins
function breakLoose() {
  if (LOOSE.on) return;
  const from = LEVEL.hangar ? [P.x - LEVEL.hangar[0], P.y - LEVEL.hangar[1], P.a, P.pitch] : [...HANGAR.hatch, -Math.PI / 2, 0];
  AMBU.stage = 6;
  if (LEVEL.id !== "loose") {
    ambGo("loose");
    [P.x, P.y] = hangarAt(from);
    [P.a, P.pitch] = [from[2], from[3]];
  }
  Object.assign(LOOSE, {
    on: true,
    t: 0,
    was: -1,
    had: { ...AMBU.got },
    tied: 0,
    held: {},
    from: null,
    flew: null,
    blown: [],
    air: 1,
    lostBox: 0,
    regrip: 0,
  });
  S.armed = false;
  P.gun = P.ads = 0;
  introFade(1);
  sfx("shipblast", 0.9);
  sfx("clank", 0.8);
  rumble(300, 0.6, 0.4);
  P.shake = 0.5;
  if (AMBU.got.box) looseBox();
  if (AMBU.got.man) lifeStart("loose-man");
  ambQuest(true);
}
// the package, set down by the hatch: a thing of the hall from now on, so the wind can have it
function looseBox() {
  const [x, y, a] = looseD().box,
    [X, Y] = hangarAt([x, y]),
    p = PROPS.find(q => q.m === "package") || null;
  LOOSE.box = p;
  if (p) Object.assign(p, { x: X, y: Y, fa: a, z: 0, gone: false });
}
// her hatch, for a save made in here (in their ship it is 18zb's holdOut)
on("built", () => {
  LOOSE.on = false;
  LOOSE.box = null;
  if (LEVEL.id !== "loose") return;
  const [x, y] = hangarAt(HANGAR.hatch),
    H = looseD().hatch;
  CUR.things.push({ x, y: y - 0.75, n: H.n, a: () => H.a, f: breakLoose, off: () => LOOSE.on });
});
// each frame of it
on("tick", d => {
  if (!looseHere()) return;
  const L = LOOSE,
    D = looseD();
  L.was = L.t;
  L.t += d.dt;
  HOSTILE = false;
  P.unseen = 2;
  if (L.t < 0.7) introFade(clamp(1 - (L.t - 0.2) / 0.5, 0, 1));
  else if (L.was < 0.7) introFade(0);
  looseBattle(L, D);
  looseBlasts(L, D);
  looseBoat(L, D);
  looseThrow(L, D);
  looseWind(L, D, d.dt);
  looseChoice(L, D);
  looseQuiet(L, D);
});
// outside: the battle turns bad, a big one is hit, and the ship's speaker says what is burning
function looseBattle(L, D) {
  if (looseAt(1.2)) openWar(1);
  for (const [s, words] of D.speaker) if (looseAt(s)) say("Ship's speaker", words, { voice: "radio", now: true });
  if (looseAt(D.hit)) {
    const b = D.war.big[3],
      p = openBig(b);
    L.hit = b;
    openFlash(p, 34, 2.4, false, 1.6);
    openFlash([p[0] + 14, p[1] - 9, p[2] + 3], 22, 1, false, 1);
    b.hurt = true;
  }
  if (looseAt(D.hit + 1.3)) (sfx("shipblast", 0.5), rumble(260, 0.25, 0.15), (P.shake = Math.max(P.shake, 0.14))); // (it comes through the hull)
}
// a run of blasts comes nearer along the ship: each harder, a row of lamps goes out, dust and grit come off the roof
function looseBlasts(L, D) {
  for (const [s, k] of D.blasts) if (looseAt(s)) looseJolt(k);
  if (looseAt(D.wall - 1.6)) looseJolt(0.5);
}
// a blow through the hull, k: how hard
function looseJolt(k) {
  const [x, y, z] = hangarAt([1, 11, 0]);
  sfx("shipblast", 0.5 + 0.5 * k, { pos: [x, y] });
  sfx("strain", 0.5 + 0.5 * k);
  P.shake = Math.max(P.shake, 0.75 * k);
  rumble(300, k, k * 0.6);
  OPEN.lights.push({ from: [0.8, 0.2, 0.3], k: 0.5 * k, cold: false, t: 0, life: 0.4 });
  for (let i = 0; i < 46 * k; i++) {
    const a = Math.random() * 6.28,
      r = 1 + Math.random() * 7;
    fxEmit(i % 3 ? "casing" : "coldgas", P.x + Math.cos(a) * r, P.y + Math.sin(a) * r, z + 3 + Math.random() * 4, (Math.random() - 0.5) * 0.6, 0, -0.6, 2.4, i % 3 ? 0.6 : 0.8, 0.6); // prettier-ignore
  }
}
// the launch: the blast shears her clamps, she runs down her rails on sparks and out of the mouth, turning over
function looseBoat(L, D) {
  const B = D.boat;
  if (looseAt(B.at)) {
    hangarSet("gone");
    for (const k of Object.keys(CUR.nowalk)) if (looseUnder(k)) delete CUR.nowalk[k];
    OPEN.near = looseBoatDraw;
    sfx("tear", 1);
    sfx("clank", 1);
  }
  const u = (L.t - B.at) / B.out;
  if (u > 0 && u < 0.75 && L.t - (L.spark || 0) > 0.03) {
    L.spark = L.t;
    const [x, y, z] = looseBoatAt(L.t - B.at).p;
    for (const s of [-1.1, 1.1]) fxBurst("spark", x - 3, y + s, z + 0.12, 5, 4.5, 0.7, { dir: [-1, 0, 0.4], spread: 0.5 });
  }
  if (looseAt(B.at + B.out)) (openFlash([90, 3, 6], 9, 1.3), sfx("shipblast", 0.6), (P.shake = Math.max(P.shake, 0.25)));
  if (looseAt(D.weak)) L.air = 0.9;
  if (L.t > D.weak && L.t < D.wall) OPEN.curtain = 1 - 0.65 * clamp((L.t - D.weak) / 5, 0, 1);
}
// is this cell (its number) one the launch stood on? You can walk there once she is gone
function looseUnder(k) {
  const x = (k % MW) - LEVEL.hangar[0],
    y = ((k / MW) | 0) - LEVEL.hangar[1];
  return x >= 15 && x <= 22 && y >= 9 && y <= 11;
}
// where she is t seconds after her clamps went, and how she lies
function looseBoatAt(t) {
  const [x, y, z] = hangarAt([...HANGAR.boat, 0]),
    d = 0.9 * t + 0.62 * t ** 2.2,
    off = Math.max(0, d - 9);
  return { p: [x + d, y + off * 0.07, z + 0.05 + off * 0.03], B: basis3(0.02 * t + off * 0.012, -off * 0.008, off * 0.021) };
}
function looseBoatDraw() {
  if (LOOSE.tied >= 3 && LOOSE.t < looseD().still + 2) looseStrapDraw();
  const t = LOOSE.t - looseD().boat.at,
    { p, B } = looseBoatAt(t);
  if (t > 11 || !inView(p, 6)) return;
  drawPlates(plateFaces("boat", { kit: "launchboat" }), p, B, 1, 0.5 + Math.min(1.5, t * 0.16));
}
// the strap that holds you: a yellow band from the post to your belt, tight in the wind
function looseStrapDraw() {
  const [x, y, z] = loosePost(),
    belt = [P.x, P.y, z + 0.2],
    from = [x, y, z + 0.42],
    band = (a, b) => evaPoly([a, b, [b[0], b[1], b[2] + 0.035], [a[0], a[1], a[2] + 0.035]], 3, 1.2);
  band(from, belt);
  band(belt, from);
}
// the deck heaves and throws you: your eyes go over and down onto the plates, your look stays yours, and you are up again
function looseThrow(L, D) {
  const T = D.throw;
  if (looseAt(T.at)) {
    looseJolt(1);
    L.from = [P.x, P.y];
    const [x, y] = looseLand(T);
    L.to = [x, y];
    P.held = true;
    P.vx = P.vy = 0;
    P.cr = 1;
    hurtYou(Math.min(T.hurt, Math.max(0, S.hp - 20)), "blast");
    sfx("ring", 0.9);
  }
  if (!L.from) return;
  const u = (L.t - T.at) / T.over;
  SOUND_DIM = Math.max(0.35, Math.min(1, (L.t - T.at) / 4));
  if (u >= 1) {
    if (P.held) Object.assign(P, { held: false, spin: 0, jz: 0, crT: true });
    return;
  }
  const [z, spin, pitch] = alongRows(T.path, clamp(u, 0, 1)),
    k = 1 - (1 - Math.min(1, u / 0.82)) ** 1.7;
  P.vx = P.vy = 0;
  P.cr = 1;
  ambEyes([L.from[0] + (L.to[0] - L.from[0]) * k, L.from[1] + (L.to[1] - L.from[1]) * k, z], spin);
  P.pitch += (pitch - P.pitch) * 0.06;
}
// where it throws you: beside the way she goes out, toward the post; from the far side of her, along the hall
function looseLand(T) {
  const y0 = P.y - LEVEL.hangar[1],
    to = y0 > 11.4 ? T.to : [clamp(P.x - LEVEL.hangar[0] - 3.4, 4.5, 24), clamp(y0, 3.6, 7.2)],
    [X, Y] = hangarAt(to);
  for (let r = 0; r < 3; r += 0.4)
    for (let a = 0; a < 6.2; a += 0.7) {
      const [x, y] = [X + Math.cos(a) * r, Y + Math.sin(a) * r];
      if (spotFree(x, y, 0.3)) return [x, y];
    }
  return [P.x, P.y];
}
// the post everyone gets to, in the level's cells
const loosePost = () => hangarAt(HANGAR.posts[looseD().post]);
// pull the strap loose, round you, shut: three times E at the post
function looseStrap() {
  const A = looseD().strap,
    [x, y] = loosePost();
  if (HANDOVER.on) return;
  handDo(
    "take",
    () => [x, y, 0.5],
    () => {
      LOOSE.tied++;
      sfx(LOOSE.tied < 3 ? "rustle" : "clank", 0.7);
      if (LOOSE.tied === 3) (toast(A.done, 3), rumble(80, 0.3, 0.2));
    },
  );
}
on("prompt", A => {
  if (!looseHere()) return;
  const L = LOOSE,
    D = looseD(),
    [x, y] = loosePost();
  if (L.t > D.weak && L.t < D.wall && L.tied < 3 && !P.held && Math.hypot(P.x - x, P.y - y) < 1.25) {
    A.t = `${D.strap.n} · ${D.strap.a[L.tied]}`;
    A.cb = looseStrap;
  }
  const c = looseCan();
  if (c) [A.t, A.cb] = [D.choice[c], () => looseHold(c)];
});
// the bulkhead goes and the air goes after it: it presses you against the post (or takes you there), and everything loose flies past you and out
function looseWind(L, D, dt) {
  if (looseAt(D.strap.hint[0]) && !L.tied) toast(D.strap.hint[1], 5);
  if (looseAt(D.wall)) looseTear(L, D);
  if (L.t < D.wall) return;
  const u = L.t - D.wall,
    blow = clamp(u / 0.5, 0, 1) * clamp((D.still - L.t) / 5, 0, 1),
    [X, Y] = hangarAt(L.held.man ? D.close : D.stand),
    slack = L.held.man ? 0.1 : 0.3;
  L.air = clamp((D.still - L.t) / (D.still - D.wall), 0, 1);
  SOUND_DIM = Math.min(SOUND_DIM, 0.1 + 0.9 * L.air ** 0.6);
  looseBlow(L, blow, dt);
  if (L.t < D.still) {
    // you stand there bent into it; a step this way or that is all it lets you
    if (u < D.wind) {
      if (!L.flew) L.flew = [P.x, P.y];
      const k = smooth01(u / D.wind),
        high = L.tied < 3 && Math.hypot(L.flew[0] - X, L.flew[1] - Y) > 1.5 ? Math.sin(Math.PI * k) * 0.45 : 0;
      P.held = true;
      P.x = L.flew[0] + (X - L.flew[0]) * k;
      P.y = L.flew[1] + (Y - L.flew[1]) * k;
      P.jz = high;
      P.jv = 0;
      P.spin = 14 * Math.sin(Math.PI * k);
      P.vx = P.vy = 0;
    } else {
      if (P.held) (Object.assign(P, { held: false, jz: 0, jv: 0 }), looseGrip(L, D));
      const dx = P.x - X,
        dy = P.y - Y,
        r = Math.hypot(dx, dy);
      if (r > slack)
        ((P.x -= (dx * (r - slack) * Math.min(1, dt * 6)) / r), (P.y -= (dy * (r - slack) * Math.min(1, dt * 6)) / r));
      P.spin = blow * (3 + 1.4 * Math.sin(L.t * 7.3) * Math.sin(L.t * 3.1));
    }
    P.crT = true;
    P.shake = Math.max(P.shake, 0.09 * blow);
  } else if (L.was < D.still) {
    P.spin = 0;
    HS.hold = LOOSE.held.box ? { name: "parcel" } : null;
    addMod("loose", "grav", { mul: 0.28 });
    addMod("loose", "airAccel", { mul: 0.5 });
  }
}
// it tears: a blast you feel more than hear, the hole, the roar
function looseTear(L, D) {
  looseJolt(1);
  hangarSet("open");
  OPEN.far = h => restDraw(h, LOOSE.t - looseD().wall);
  OPEN.star = { from: [-1, -0.1, 0.12], k: 1.4, cold: false }; // (it burns: its light comes in by the hole)
  OPEN.curtain = 0;
  sfx("outrush", 1);
  sfx("tear", 1);
  P.shake = 1;
  const [x, y, z] = hangarAt([0, 11, 0]);
  fxBurst("spark", x + 0.3, y, z + 6, 60, 7, 1.2, { dir: [-1, 0, 0], spread: 1.4 });
  // what stands loose in the hall, each with its moment
  for (const p of PROPS)
    if (/crate|barrel|drum|cargoBox|trolley|caseSeat|Hose|package/i.test(p.m) && !/rack/i.test(p.m))
      L.blown.push({ p, x: p.x, y: p.y, z: p.z || 0, t0: 0.2 + 2.6 * hsh(p.x * 7, p.y * 5, 31) + (P.x - p.x > 0 ? 0 : 0.4), w: (hsh(p.x, p.y, 32) - 0.5) * 5 }); // prettier-ignore
}
// your hands in the wind: one on the post or its strap, the other free, or round his
function looseGrip(L, D) {
  if (!L.tied || L.tied < 3) toast(D.strap.late, 3.5);
  HS.hold = { name: "grip", at: looseHandAt };
}
// (heights here are over the floor you stand on)
function looseHandAt(side) {
  const [x, y] = loosePost(),
    his = side > 0 && LOOSE.held.man && lifeOf("loose-man");
  if (his) {
    const q = lifeWhere(his, "man", his.t);
    return [q.x + 0.36, q.y - 0.24, 0.14, Math.PI * 0.6, P.x - 0.1, P.y + 0.16, 0.16];
  }
  if (side > 0) return [P.x + 0.05, P.y + 0.3, 0.12, Math.PI, P.x + 0.1, P.y + 0.15, 0.3]; // flat on the plates beside you
  return [x - 0.02, y - 0.05, 0.6, 0.3, P.x - 0.02, P.y - 0.16, 0.34];
}
// what the air carries: loose things slide, lift and go out by the hole; grit streams past
function looseBlow(L, k, dt) {
  const u = L.t - looseD().wall,
    [hx, hy, hz] = hangarAt([0, 11, 3]);
  for (const b of L.blown) {
    if (b.p.gone || b.p === L.box) continue;
    const t = u - b.t0;
    if (t < 0) continue;
    const d = 0.7 * t + 1.7 * t ** 2.1,
      e = Math.min(1, d / Math.max(1, b.x - hx));
    b.p.hx = b.p.hy = 0; // (nothing to bump into while it flies)
    b.p.x = b.x - d;
    b.p.y = b.y + (hy + (b.y - hy) * 0.35 - b.y) * e ** 1.5;
    b.p.z = b.z + (hz - 1.6) * smooth01(e * 1.2) * 0.8;
    b.p.fa += b.w * dt;
    if (b.p.x < hx - 1.5 || b.p.x < 1.2) b.p.gone = true;
  }
  for (let i = 0; i < 5 * k; i++) {
    const x = P.x + Math.random() * 9 - 1,
      y = P.y + (Math.random() - 0.5) * 7;
    fxEmit(i % 4 ? "casing" : "coldgas", x, y, 1.2 + Math.random() * 2.6, -9 - Math.random() * 6, (hy - y) * 0.2, 0.3, 0.8, i % 4 ? 0.5 : 1.1, 0.7); // prettier-ignore
  }
  // the package slides down the deck to the ring in the floor beside you, and jerks at it
  const B = L.box;
  if (!B || L.held.box || B.gone) return;
  const at = hangarAt([11.42, 16.02]),
    free = L.lostBox ? L.t - L.lostBox : -1,
    j = smooth01((u - 0.9) / 1.5),
    [sx, sy] = hangarAt(looseD().box);
  if (free < 0) {
    B.x = sx + (at[0] - sx) * j + (j >= 1 ? 0.03 * Math.sin(L.t * 23) * k : 0);
    B.y = sy + (at[1] - sy) * j ** 1.6;
    B.fa = looseD().box[2] + j * 7.4 + (j >= 1 ? 0.12 * Math.sin(L.t * 17) * k : 0);
  } else {
    B.x = at[0] - 1.2 * free - 5 * free ** 2;
    B.y = at[1] - 0.8 * free;
    B.z = 1.6 * free;
    B.fa += 6 * dt;
    if (B.x < 1.2) B.gone = true;
  }
}
// what you could lay hold of now, by where you look: "man", "box" or null
function looseCan() {
  const L = LOOSE,
    C = looseD().choice;
  if (!L.on || L.t < C.from || L.t > C.to || HANDOVER.on) return null;
  const free = L.tied >= 3 || (!L.held.man && !L.held.box),
    m = lifeOf("loose-man"),
    list = [];
  if (!free) return null;
  if (AMBU.got.man && !L.held.man && m) {
    const q = lifeWhere(m, "man", m.t);
    list.push(["man", q.x + 0.44, q.y - 0.33]);
  }
  if (AMBU.got.box && !L.held.box && L.box) list.push(["box", L.box.x, L.box.y]);
  const off = ([, x, y]) => Math.abs(angDiff(P.a, Math.atan2(y - P.y, x - P.x)));
  return list.length ? list.sort((a, b) => off(a) - off(b))[0][0] : null;
}
// you have him, or it
function looseHold(what) {
  const L = LOOSE,
    m = lifeOf("loose-man"),
    q = m && lifeWhere(m, "man", m.t),
    [x, y, z] = what === "man" ? [q.x + 0.36, q.y - 0.24, 0.14] : [L.box.x, L.box.y, 0.1];
  HS.hold = null;
  handDo(
    "take",
    () => [x, y, z],
    () => {
      L.held[what] = true;
      sfx(what === "man" ? "strain" : "parcel", 0.8);
      rumble(120, 0.4, 0.3);
      if (what === "box") L.box.gone = true;
      else lifeGo("loose-man", "hand");
      L.regrip = L.t + 0.5;
    },
    what === "box" ? ["package"] : [],
  );
}
// the seconds in which both would go, and what comes of them
function looseChoice(L, D) {
  const C = D.choice,
    n = (AMBU.got.man ? 1 : 0) + (AMBU.got.box ? 1 : 0);
  if (looseAt(C.from) && n) toast((n > 1 ? C.both : "") + (L.tied >= 3 ? "" : " " + C.one), 4);
  if (L.regrip && L.t > L.regrip) {
    L.regrip = 0;
    HS.hold = L.held.box && !L.held.man ? { name: "parcel" } : { name: "grip", at: looseHandAt };
  }
  if (!looseAt(C.to)) return;
  if (AMBU.got.man && !L.held.man) {
    lifeOf("loose-man").hidden = true;
    lifeStart("loose-lost");
    AMBU.got.man = false;
    ambDid("lostman");
  }
  if (AMBU.got.box && !L.held.box) {
    L.lostBox = L.t;
    AMBU.got.box = false;
    ambDid("lostbox");
  }
}
// no air and no sound: you can walk, lightly, and look at what you were part of; the last blast in it; then your eyes close
function looseQuiet(L, D) {
  if (looseAt(D.still)) lifeGo("loose-man", "still");
  if (L.t > D.still) SOUND_DIM = 0.1;
  if (looseAt(D.last)) {
    const { p, B } = restAt(L.t - D.wall);
    openFlash(toWorld(p, B, [-130, 10, 8]), 60, 3.4, false, 2.6);
    openFlash(toWorld(p, B, [-170, 40, 0]), 40, 0, false, 2);
  }
  if (looseAt(D.last + 0.9))
    openFlash(toWorld(restAt(L.t - D.wall).p, restAt(L.t - D.wall).B, [-90, -30, 14]), 44, 1.6, false, 2);
  if (L.t > D.fade[0]) introFade(clamp((L.t - D.fade[0]) / (D.fade[1] - D.fade[0]), 0, 1));
  if (looseAt(D.fade[1] + 0.8)) adriftStart();
}
// the lamps of the hall: the rows go out one after another, the red ones hold on longest, and once the wall is gone hardly any are left
FLICKER.hangar = (t, n) => {
  if (LEVEL.torn) return adriftLamp(t, n);
  if (!looseHere())
    return n === 7 ? 0 : n === 6 ? 0.92 + 0.08 * Math.sin(t * 3.1) : n === 0 || n === 5 ? 0.75 + 0.25 * Math.sin(t * 4.2) : 1;
  const L = LOOSE.t,
    D = looseD(),
    out = { 1: D.blasts[0][0], 2: D.blasts[1][0], 4: D.blasts[2][0], 6: 98, 0: D.wall, 5: D.wall + 15 }[n] ?? 99,
    u = L - out,
    jolt = D.blasts.some(([s]) => L > s && L < s + 0.5) && Math.sin(L * 71 + n) > 0 ? 0.35 : 1,
    alarm = n === 0 || n === 5 ? 0.55 + 0.75 * Math.max(0, Math.sin(L * 5.2)) : 1;
  if (n === 7)
    return L < D.blasts[2][0] + 0.6
      ? 0
      : L < D.still + 8
        ? 0.95 + 0.05 * Math.sin(L * 31)
        : Math.max(0.3, 1 - (L - D.still - 8) / 12); // (a lamp with a cell of its own, over the post)
  if (n === 6 && L > D.wall)
    return clamp((D.wall + 26 - L) / 12, 0.4, 1) * (Math.sin(L * 9.1) * Math.sin(L * 23) > 0.6 ? 0.4 : 1); // (they stand on cells of their own)
  return u < 0 ? jolt * alarm : u < 0.7 && Math.sin(u * 47) > 0.1 ? 0.6 : n === 5 && u < 14 ? 0.12 : 0;
};
FLICKER.boat = () => (looseHere() && LOOSE.t > looseD().boat.at ? 0 : 1);
Object.assign(SFX, {
  // plates tearing: a scream of metal over a deep crack
  tear: (nz, tone) => {
    nz(1.6, 2600, 500, 0.24, "bandpass", 5);
    nz(1.1, 900, 160, 0.4, "lowpass", 0.8, 0.05);
    tone("sawtooth", 210, 62, 1.3, 0.12);
    tone("sine", 60, 26, 0.9, 0.5);
  },
  // a hall's air going out by a hole: a roar that thins to a whistle, and then nothing
  outrush: (nz, tone) => {
    nz(9, 1400, 260, 0.4, "lowpass", 0.6);
    nz(11, 700, 3600, 0.12, "bandpass", 2.2, 0.4);
    tone("sine", 48, 30, 7, 0.22);
  },
});
// leaving it: nothing of it holds you any more
on("built", () => {
  dropMods("loose");
  if (LEVEL.id !== "loose") return;
  SOUND_DIM = 1;
  const b = PROPS.find(p => p.m === "package");
  if (b) b.gone = !AMBU.got.box;
  for (const b of looseD().war.big) if (b === LOOSE.hit) b.hurt = false;
});
// index.html#ambush=loose (at the hatch, with him and the package) and #ambush=adrift (you wake)
function adriftTry(part) {
  INTRO.on = false;
  emit("story", { at: "later" });
  suitUp();
  AMBU.gun = AMBU.cleared = true;
  AMBU.got = { man: true, box: true };
  AMBU.stage = 6;
  ambQuest(true);
  if (part === "adrift") return adriftStart();
  ambGo("loose");
}
