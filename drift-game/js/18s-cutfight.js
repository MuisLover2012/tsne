// ===== fights in space cutscenes: ships firing bolts, hits, blasts that take parts out, ships going dead =====
// Three cues for ships in a "place space" scene (format in CUTSCENES.md):
//   ID fire at TARGET [part P] [for D] [rate R] [speed V] [miss | flak]   bolts from ID's guns at TARGET (or a part of it)
//   ID blast [part P] [size S] [off]                                     a blast on ID (at a part: it is shot out)
//   ID dead [over D] [tumble DEG]                                        its engines and lights die, it turns slowly
// A part is a name from the ship's spots in SHIPS (18p), or the start of one (part engine: engineL, engineR, ...). Like
// everything in a cutscene, the picture is worked out from the scene's clock alone: each bolt, spark, chip and puff of
// smoke is placed from where it would be that many seconds after it left, never moved frame by frame. Sound: a crack
// for each shot, a clang for each hit, a boom for each blast, a dying whine for a ship going dead (SFX in 18o).
const SHIP_CUES = ["fire", "blast", "dead"];
// the numbers
const SHOOT = {
  bolt: 140, // how fast a bolt flies, cells a second
  rate: 5, // shots a second
  len: 3.5, // how long a bolt's streak is, cells
  miss: 0.3, // the share of shots that go wide, unless the cue says miss or flak
  wide: [2.5, 6], // how far wide a miss passes, cells
  past: 80, // how far on a miss flies before it's gone
  smoke: 22, // puffs a second out of a shot-out part
  smokeLife: 2.2, // seconds each lasts
  die: 0.6, // seconds a shot-out engine sputters before it's dark
  dead: 1.2, // seconds a ship's engines take to die when it goes dead
  tumble: 8, // degrees a second a dead ship turns once it's going
  bolts: [255, 150, 70], // a bolt's glow
  core: [255, 236, 200], // its white-hot core
};
// a fight cue for a ship (called by 18m actorCue): put it on the scene's fight track
function shipCue(sc, a, c, o) {
  const w = c.words,
    bad = c.bad,
    pi = w.indexOf("part"),
    part = pi > 0 ? w[pi + 1] : null,
    f = { v: w[1], id: a.id, t0: c.t0, ln: c.ln, part, size: o.size ?? 1 };
  const spotsOf = (M, who) => {
    if (!part) return [null];
    const names = Object.keys(M.spots || {}).filter(n => n.startsWith(part));
    if (!names.length) bad(`${who} has no part '${part}' (parts: ${Object.keys(M.spots || {}).join(", ") || "none"})`);
    return names;
  };
  if (f.v === "fire") {
    const tg = o.at && o.at.name && c.words.includes("at") && sc.actors[o.at.name];
    if (!tg || !tg.ship) bad(`fire needs a ship to fire at: ${a.id} fire at SHIP [part P] [for D]`);
    f.target = tg.id;
    f.spots = spotsOf(tg.look, tg.id);
    f.rate = o.rate ?? SHOOT.rate;
    f.speed = o.speed ?? SHOOT.bolt;
    f.mode = o.flak ? "flak" : o.miss ? "miss" : "mix";
    c.t1 = c.t0 + (o.for ?? 1);
    f.n = Math.max(1, Math.round((c.t1 - c.t0) * f.rate));
  } else if (f.v === "blast") {
    f.spots = spotsOf(a.look, a.id);
    f.off = !!o.off;
    c.t1 = c.t0 + 0.4;
  } else {
    f.d = o.over ?? SHOOT.dead;
    f.turn = ((o.tumble ?? SHOOT.tumble) * PI) / 180;
    c.t1 = c.t0 + f.d;
  }
  sc.fight.push(f);
  sc.bolts = null; // worked out again when first drawn, once every ship's path is known
}
// a ship at time t: actorAt (18m) plus its slow turn once it's dead
function shipAt(sc, id, t) {
  const s = actorAt(sc, id, t),
    d = sc.fight && sc.fight.find(f => f.v === "dead" && f.id === id);
  if (d && t > d.t0) {
    const e = t - d.t0,
      ang = (d.turn * e * e) / (e + 2); // eases in over a couple of seconds, then turns steadily
    s.roll = (s.roll || 0) + ang;
    s.pitch = (s.pitch || 0) + ang * 0.3;
    s.fa += ang * 0.12;
  }
  return s;
}
// a ship's velocity at t (cells a second), from its path
function shipVel(sc, id, t) {
  const a = shipAt(sc, id, t),
    b = shipAt(sc, id, t + 0.05);
  return [(b.x - a.x) / 0.05, (b.y - a.y) / 0.05, ((b.z || 0) - (a.z || 0)) / 0.05];
}
// a ship's part in the world at t (its spot's middle; the ship's middle with no part)
function partAt(sc, id, spot, t) {
  const M = sc.actors[id].look;
  return shipPoint(shipAt(sc, id, t), spot ? M.spots[spot].at : [0, 0, 0]);
}
// which of a model's boxes a spot takes in: those near its middle, with its tag if it names one (worked out once)
function spotBoxes(M, name) {
  M.spotSets = M.spotSets || {};
  if (M.spotSets[name]) return M.spotSets[name];
  const sp = M.spots[name],
    set = new Set();
  modelParts(M).forEach((pt, i) => {
    const b = M.boxes[i],
      m = [(b[0] + b[1]) / 2, (b[2] + b[3]) / 2, (b[4] + b[5]) / 2];
    pt.i = i;
    if ((!sp.tag || b[7] === sp.tag) && Math.hypot(m[0] - sp.at[0], m[1] - sp.at[1], m[2] - sp.at[2]) <= sp.r) set.add(i);
  });
  return (M.spotSets[name] = set);
}
// a small fixed luck for anything in a fight: the same every time the frame is drawn
const fluck = (a, b, c = 0) => hsh(a * 131 + c, b, 977);
// how a dying thing burns at e seconds into dying over d: falls to nothing, sputtering on the way
const dying = (e, d, seed) => (e <= 0 ? 1 : e >= d ? 0 : (1 - e / d) * (0.45 + 0.55 * fluck(seed, Math.floor(e * 24))));
// how hard engine j of a ship burns at t (0..1): shot out, or the whole ship gone dead
function enginePower(sc, id, j, t) {
  let p = 1;
  for (const f of sc.fight || []) {
    if (f.id !== id || t <= f.t0) continue;
    if (f.v === "dead") p *= dying(t - f.t0, f.d, f.ln);
    else if (f.v === "blast")
      for (const n of f.spots)
        if (n && (sc.actors[id].look.spots[n].eng || []).includes(j)) p *= dying(t - f.t0, SHOOT.die, f.ln);
  }
  return p;
}
// the ship's engines on average (for its sound), 1 for a ship with none
function shipPower(sc, id, t) {
  const n = sc.actors[id].look.eng.length;
  let p = 0;
  for (let j = 0; j < n; j++) p += enginePower(sc, id, j, t);
  return n ? p / n : 1;
}
// how a ship is drawn at t (18p drawShip): its shot-out parts burnt or gone, its lights dimmed once it's dead
function shipLooks(sc, id, t) {
  const M = sc.actors[id].look,
    burnt = new Set(),
    gone = new Set();
  let glow = 0;
  for (const f of sc.fight || []) {
    if (f.id !== id || t < f.t0) continue;
    if (f.v === "dead") glow = Math.max(glow, 1.8 * (1 - dying(t - f.t0, f.d, f.ln + 7)));
    else if (f.v === "blast") for (const n of f.spots) if (n) for (const i of spotBoxes(M, n)) (f.off ? gone : burnt).add(i);
  }
  return {
    glow,
    hurt: burnt.size ? pt => (burnt.has(pt.i) ? 1.3 : 0) : null,
    skip: gone.size ? pt => gone.has(pt.i) : null,
  };
}

// ---- bolts ----
// every shot of every fire cue, worked out once: when and where it leaves, where it ends, and whether it hits
function fightBolts(sc) {
  if (sc.bolts) return sc.bolts;
  sc.bolts = [];
  for (const f of sc.fight)
    if (f.v === "fire") {
      const M = sc.actors[f.id].look,
        guns = M.guns || [[0, 0, 0]];
      for (let k = 0; k < f.n; k++) {
        const tf = f.t0 + k / f.rate,
          from = shipPoint(shipAt(sc, f.id, tf), guns[k % guns.length]),
          spot = f.spots[k % f.spots.length],
          far = p => Math.hypot(p[0] - from[0], p[1] - from[1], p[2] - from[2]);
        let th = tf + far(partAt(sc, f.target, spot, tf)) / f.speed;
        th = tf + far(partAt(sc, f.target, spot, th)) / f.speed; // lead the target once
        const aim = partAt(sc, f.target, spot, th),
          L = far(aim) || 1,
          dir = [(aim[0] - from[0]) / L, (aim[1] - from[1]) / L, (aim[2] - from[2]) / L],
          mode = f.mode === "mix" ? (fluck(f.ln, k, 1) < SHOOT.miss ? "miss" : "hit") : f.mode,
          b = { tf, th, from, to: aim, mode, seed: f.ln * 100 + k, target: f.target, base: shipVel(sc, f.target, th) };
        if (mode !== "hit") {
          // wide of the target: a side step square to the bolt's way
          const side = norm3(cross3(dir, [fluck(f.ln, k, 2) - 0.5, fluck(f.ln, k, 3) - 0.5, fluck(f.ln, k, 4) - 0.5])),
            off = SHOOT.wide[0] + (SHOOT.wide[1] - SHOOT.wide[0]) * fluck(f.ln, k, 5),
            to = [aim[0] + side[0] * off, aim[1] + side[1] * off, aim[2] + side[2] * off];
          if (mode === "miss") {
            const L2 = far(to) || 1,
              on = (L2 + SHOOT.past) / L2;
            b.to = to.map((v, i) => from[i] + (v - from[i]) * on);
            b.th = tf + (L2 + SHOOT.past) / f.speed;
          } else b.to = to;
        }
        sc.bolts.push(b);
      }
    }
  return sc.bolts;
}
// the bolts in flight at t as glowing streaks with a white-hot core, and their muzzle flashes; returns glows for the
// bloom. Drawn after the particles (05c fxDraw wipes its layers first)
function drawBolts(sc, t) {
  const halos = [],
    [cr, cg, cb] = SHOOT.core,
    [gr, gg, gb] = SHOOT.bolts;
  for (const b of fightBolts(sc)) {
    if (t < b.tf || t > b.th + 0.6) continue;
    const e = t - b.tf;
    if (e < 0.07) {
      const q = evaProj(...b.from);
      if (q) halos.push({ x: q[0], y: q[1], z: 0, r: Math.max(3, 70 / q[2]) * RS, i: 1.4 * (1 - e / 0.07), c: [255, 200, 130] });
    }
    if (t > b.th) continue;
    const k = (t - b.tf) / (b.th - b.tf),
      L = Math.hypot(b.to[0] - b.from[0], b.to[1] - b.from[1], b.to[2] - b.from[2]) || 1,
      k0 = Math.max(0, k - SHOOT.len / L),
      at = u => b.from.map((v, i) => v + (b.to[i] - v) * u),
      h = evaProj(...at(k)),
      tl = evaProj(...at(k0));
    if (!h || !tl || h[2] < 2.5 || tl[2] < 2.5) continue; // not one streaking across the lens
    const near = h[2] < 45,
      nx = tl[1] - h[1],
      ny = h[0] - tl[0],
      nl = Math.hypot(nx, ny) || 1;
    // a wider orange glow either side of the core when it's close
    if (near)
      for (const s of [-1, 1])
        fxLine(h[0] + (nx / nl) * s, h[1] + (ny / nl) * s, tl[0] + (nx / nl) * s, tl[1] + (ny / nl) * s, h[2], gr, gg, gb, 0.7);
    fxLine(h[0], h[1], tl[0], tl[1], h[2], cr, cg, cb, 2.2);
    halos.push({ x: h[0], y: h[1], z: 0, r: Math.max(2.5, 60 / h[2]) * RS, i: 0.9, c: SHOOT.bolts });
  }
  return halos;
}

// ---- hits and blasts ----
// a bolt striking plate, e seconds ago: a white flash, sparks spraying off, a few chips knocked loose
function drawHit(p, base, e, seed, halos) {
  fxBurstAt("flash", ...p, 2, 1, 0.12, e, seed, { base, size: 3 });
  fxBurstAt("spark", ...p, 14, 13, 0.45, e, seed + 1, { base });
  fxBurstAt(chipKind(15, true), ...p, 4, 5, 1.4, e, seed + 2, { base });
  const q = evaProj(...p);
  if (q && e < 0.12)
    halos.push({ x: q[0], y: q[1], z: 0, r: Math.min(40, 400 / q[2]) * RS, i: 1.6 * (1 - e / 0.12), c: [255, 230, 200] });
}
// a blast, e seconds ago, of size S at p moving with base: a white flash that lights the frame, a fireball that swells
// and slows, a ring of fire racing out flat, sparks, chips and big burning pieces flying off, and smoke left hanging
function drawBlast(p, base, e, S, seed, halos, debris = true) {
  const c = p.map((v, i) => v + base[i] * e),
    q = evaProj(...c);
  fxBurstAt("flash", ...p, 4, 2 * S, 0.22, e, seed, { base, size: 3.5 * S });
  fxBurstAt("fireball", ...p, Math.round(10 + 8 * S), 6 * S, 1, e, seed + 1, { base, size: 1.05 * S });
  fxBurstAt("spark", ...p, Math.round(12 + 16 * S), 24 * Math.sqrt(S), 0.7, e, seed + 2, { base });
  fxBurstAt("soot", ...p, Math.round(5 + 7 * S), 3 * S, 3, e - 0.1, seed + 3, { base, size: 2 * S });
  if (debris) {
    fxBurstAt(chipKind(15, true), ...p, 14, 9, 3.5, e, seed + 4, { base, size: 1.5 });
    fxBurstAt(chipKind(14, true), ...p, 8, 7, 3.5, e, seed + 5, { base, size: 2.5 });
    // a few big pieces, each burning as it goes and leaving a thread of smoke
    for (let i = 0; i < 4; i++) {
      const v = [0, 1, 2].map(j => base[j] + (fluck(seed, i, j) * 2 - 1) * 8 * S),
        at = u => p.map((x, j) => x + v[j] * u);
      if (e > 4) break;
      fxAt(chipKind(13, true), ...at(e), 0.1, 10, 3);
      for (let u = Math.max(0, e - 1); u < e; u += 0.05) {
        const age = e - u;
        fxAt(age < 0.25 ? "ember" : "soot", ...at(u), age, 1, age < 0.25 ? 1.2 : 0.35, 1 - age);
      }
    }
  }
  if (!q) return;
  // the flash, then the fire's own warm light
  if (e < 0.35)
    halos.push({
      x: q[0],
      y: q[1],
      z: 0,
      r: Math.min(70, (60 * S * RS) / Math.max(3, q[2] * 0.15)),
      i: 1.8 * (1 - e / 0.35),
      c: [255, 228, 180],
    });
  if (e < 1.4)
    halos.push({
      x: q[0],
      y: q[1],
      z: 0,
      r: Math.min(45, (28 * S * RS) / Math.max(3, q[2] * 0.15)),
      i: 0.8 * (1 - e / 1.4),
      c: [255, 120, 50],
    });
}
// the ring of a blast racing out flat, as a thin line of fire (after the particles are drawn)
function drawRing(p, base, e, S, seed) {
  if (e < 0 || e > 0.45) return;
  const n = norm3([fluck(seed, 1) - 0.5, fluck(seed, 2) - 0.5, 1.5]),
    a = norm3(cross3(n, [1, 0, 0])),
    b = cross3(n, a),
    R = 16 * S * Math.sqrt(e),
    al = 1.5 * (1 - e / 0.45),
    c = p.map((v, i) => v + base[i] * e);
  let last = null;
  for (let i = 0; i <= 40; i++) {
    const th = (i / 40) * 6.283,
      q = evaProj(...[0, 1, 2].map(j => c[j] + (a[j] * Math.cos(th) + b[j] * Math.sin(th)) * R));
    if (q && last) fxLine(last[0], last[1], q[0], q[1], q[2], 255, 196, 130, al);
    last = q;
  }
}
// smoke pouring from a burning point (where(u) is where it was at time u) since t0: puffs left at fixed moments hang
// where they left, so a moving wreck trails them; embers spit now and then, and the fire there glows and flickers
function drawWound(where, t0, t, seed, halos, S = 1) {
  const step = 1 / SHOOT.smoke;
  for (let k = Math.ceil(Math.max(t0, t - SHOOT.smokeLife) / step); k * step <= t; k++) {
    const u = k * step,
      age = t - u,
      p = where(u),
      d = [0, 1, 2].map(j => (fluck(seed, k, j) * 2 - 1) * 1.4 * age);
    fxAt("soot", p[0] + d[0], p[1] + d[1], p[2] + d[2], age, SHOOT.smokeLife, 0.45 * S, 0.85);
    if (fluck(seed, k, 5) < 0.18 && age < 0.5) fxAt("ember", p[0] + d[0] * 3, p[1] + d[1] * 3, p[2] + d[2] * 3, age, 0.5, 1.4);
  }
  const q = evaProj(...where(t)),
    e = t - t0;
  if (q)
    halos.push({
      x: q[0],
      y: q[1],
      z: 0,
      r: Math.min(20, 110 / q[2]) * RS * S,
      i: (0.18 + 0.4 * Math.exp(-e / 2.5)) * (0.6 + 0.4 * fluck(seed, Math.floor(t * 18), 9)),
      c: [255, 120, 50],
    });
}
// a shot-out part torn loose: at t, e seconds after the blast, where it is and how it's turned (it keeps the ship's speed
// at the blast, is kicked out to the side, and tumbles)
function loosePart(sc, f, n, e) {
  const st = shipAt(sc, f.id, f.t0),
    M = sc.actors[f.id].look,
    sp = M.spots[n],
    v = shipVel(sc, f.id, f.t0),
    out = norm3(shipPoint(st, [sp.at[0] * 0.2, sp.at[1], sp.at[2] - 0.6], false)),
    p0 = shipPoint(st, sp.at),
    ax = norm3([fluck(f.ln, 1) - 0.5, fluck(f.ln, 2) - 0.5, fluck(f.ln, 3) - 0.5]);
  return {
    p: p0.map((x, i) => x + (v[i] * 0.9 + out[i] * 2.2) * e),
    B: spunBasis(shipBasis(st), ax, e * 2.2),
  };
}
// a part's boxes as a model of its own, centred on the spot (made once)
function looseModel(M, n) {
  M.loose = M.loose || {};
  if (M.loose[n]) return M.loose[n];
  const c = M.spots[n].at;
  return (M.loose[n] = {
    boxes: [...spotBoxes(M, n)].map(i => {
      const b = M.boxes[i];
      return [b[0] - c[0], b[1] - c[0], b[2] - c[1], b[3] - c[1], b[4] - c[2], b[5] - c[2], b[6]];
    }),
  });
}
// everything a fight shows at t but the bolts: hits, blasts, flak, loose parts, the smoke of what burns. Returns glows
function drawFight(sc, t) {
  const halos = [],
    L = cutLight(sc);
  for (const b of fightBolts(sc)) {
    const e = t - b.th;
    if (e < 0 || e > 4) continue;
    if (b.mode === "hit") drawHit(b.to, b.base, e, b.seed, halos);
    else if (b.mode === "flak")
      drawBlast(
        b.to,
        b.base.map(v => v * 0.3),
        e,
        0.5,
        b.seed,
        halos,
        false,
      );
  }
  for (const f of sc.fight) {
    if (f.v !== "blast" || t < f.t0) continue;
    const e = t - f.t0;
    for (const n of f.spots) {
      const seed = f.ln * 10 + (n ? n.length : 0),
        p = partAt(sc, f.id, n, f.t0),
        base = shipVel(sc, f.id, f.t0);
      if (e < 4.5) drawBlast(p, base, e, f.size, seed, halos);
      if (n && f.off) {
        const lp = u => loosePart(sc, f, n, u - f.t0),
          now = lp(t);
        drawModel(looseModel(sc.actors[f.id].look, n), now.p, now.B, { light: L, time: t, hurt: () => 1.3 });
        drawWound(u => lp(u).p, f.t0 + 0.15, t, seed + 5, halos, 0.8);
      }
      drawWound(u => partAt(sc, f.id, n, u), f.t0 + 0.1, t, seed, halos, f.size);
    }
  }
  return halos;
}
// the rings of fire round the blasts, drawn as lines once the particles are down
function drawFightLines(sc, t) {
  for (const f of sc.fight)
    if (f.v === "blast")
      for (const n of f.spots) drawRing(partAt(sc, f.id, n, f.t0), shipVel(sc, f.id, f.t0), t - f.t0, f.size, f.ln * 10 + 1);
}

// ---- sound ----
// the fight's sounds, laid out with the rest of the scene's (18o cutSound): play(k, t, x, y, z, v) places one
function cutFightSound(sc, play) {
  for (const b of fightBolts(sc)) {
    play("shipfire", b.tf, ...b.from, 0.55);
    if (b.mode === "hit") play("shiphit", b.th, ...b.to, 0.8);
    else if (b.mode === "flak") play("flak", b.th, ...b.to, 0.9);
  }
  for (const f of sc.fight) {
    if (f.v === "blast")
      for (const n of f.spots) play("shipblast", f.t0, ...partAt(sc, f.id, n, f.t0), Math.min(1.4, 0.8 + f.size * 0.4));
    if (f.v === "dead") play("powerdown", f.t0, ...partAt(sc, f.id, null, f.t0), 1);
  }
}
