// ===== 56-tail-tales: how a tale is told. A tale (content/tail/tales.js) is data; this draws its truth, hangs what you can see of it in the rooms, =====
// keeps what you have found, lets people speak, ends it, and remembers. How to write one: NOTES-5.md, "Teller".
// What a tale's own code is given: T (below) and L, a corner of a room with its own metres: x along the back wall (0 in the middle), y up, z out into the room (0 at the wall).
// T: { run, D: the tale, truth, know(id), learn(id), mind: {} (numbers and words of this ship, kept with the save), back: how often it came back unfinished, end(id), is(truth...), who(id), say(id, words) }
const TAILT = { T: null, of: null, W: null, plays: [], deads: [], rows: [], told: [], nav: null, t: 0, chase: {} };
const TAIL_SOFT = { kind: "cloth", solid: false },
  TAIL_PLAIN = { solid: false, wear: 0.8 },
  TAIL_INK = [0.16, 0.13, 0.12];

// ---------- the run's memory: what is done, known and in people's heads. All of it plain, so it is saved with the run ----------
// is a thing done on this ship (a door forced, something taken)? With `v`: from now on it is
function tailDone(key, v) {
  const D = TAIL.run ? (TAIL.run.done ||= {}) : {};
  if (v === undefined) return D[key];
  D[key] = v;
  tailEmit("done", { key, v });
  return v;
}
// how a tale stands in your memory: undefined, or { open, back, know, mind, truth } or { end, truth, run }
const tailTold = id => tailKept().tales[id];
const tailEnded = id => (tailTold(id) || {}).end || "";
// the T of this run (made once for each)
function tailTelling(run = TAIL.run) {
  if (!run || !run.tale || !TAIL.tales[run.tale]) return null;
  if (TAILT.of === run) return TAILT.T;
  const D = TAIL.tales[run.tale];
  run.know ||= {};
  run.mind ||= {};
  run.done ||= {};
  TAILT.of = run;
  return (TAILT.T = {
    run, D, truth: run.truth, know: id => !!run.know[id], learn: tailLearn, mind: run.mind, back: run.back || 0, end: tailEnd,
    is: (...q) => q.includes(run.truth), who: id => PEOPLE.find(p => p.id === id && p.feet), ended: () => run.end || "",
    say: (id, words, secs) => { const p = PEOPLE.find(q => q.id === id && q.feet); if (p && !p.hidden) say(p, words, secs); },
  }); // prettier-ignore
}
// you found something out: it can be spoken of from now on
function tailLearn(id, words) {
  const run = TAIL.run;
  if (words) hudTell(words, Math.min(9, 2.2 + words.length * 0.055));
  if (!run || run.know[id]) return false;
  run.know[id] = true;
  tailEmit("beat", { id });
  return true;
}
// what you know of this ship, in your own words, for the page "What I know"
function tailNotes(T = tailTelling()) {
  return T
    ? (T.D.notes || [])
        .filter(n => (typeof n[0] === "string" ? T.know(n[0]) : n[0](T)))
        .map(n => val(typeof n[1] === "function" ? n[1](T) : n[1]))
    : [];
}
// it is over: how it ended stays for good
function tailEnd(end) {
  const run = TAIL.run,
    T = tailTelling();
  if (!T || run.end) return false;
  const K = tailKept();
  run.end = end;
  K.tales[run.tale] = { end, truth: run.truth, run: K.runs, mind: { ...run.mind }, had: {} };
  factSet("tail." + run.tale + ".end", end);
  factSet("tail." + run.tale + ".truth", run.truth);
  if (!K.pages.includes(run.tale)) K.pages.push(run.tale);
  if (T.D.ends[end] && T.D.ends[end].now) T.D.ends[end].now(T);
  tailEmit("told", { tale: run.tale, end });
  return true;
}
// you leave a tale in the middle: it will come round again, and something will have happened
function tailLeaveOpen() {
  const run = TAIL.run;
  if (!run || !run.tale || run.end || tailKnotOf(run)) return;
  if (!Object.keys(run.know || {}).length) return; // (you never met it: it can come as new)
  const K = tailKept();
  K.tales[run.tale] = {
    open: true,
    back: (run.back || 0) + 1,
    truth: run.truth,
    know: { ...run.know },
    mind: { ...run.mind },
    ship: run.ship,
    run: K.runs,
  };
}

// ---------- the plan is there: which aside, which kit, what lies about. Once for each run, before it is built ----------
// one of a deck that fits: only what you have not seen, and nothing at all rather than a thing twice before the deck is used up
function tailDeal(deck, ids, fits, r) {
  const seen = (tailKept().seen[deck] ||= []);
  if (ids.length && ids.every(id => seen.includes(id))) seen.splice(0, seen.length - Math.min(4, ids.length - 1)); // (a new deck, but not with the last few on top)
  const left = ids.filter(id => !seen.includes(id) && fits(id));
  if (!left.length) return "";
  const id = r.pick(left);
  seen.push(id);
  return id;
}
const tailRoomIs = (R, want) => !want || [].concat(want).some(w => w === R.role || w === R.kind || (R.tags || []).includes(w));
function tailFill(run) {
  const r = tailRnd(run.seed).fork("fill"),
    D = TAIL.tales[run.tale];
  Object.assign(run, { done: run.done || {}, know: run.know || {}, mind: run.mind || {}, filled: true });
  if (D) {
    const was = tailTold(run.tale);
    if (was && was.open) Object.assign(run, { truth: was.truth, know: { ...was.know }, mind: { ...was.mind }, back: was.back });
    else if (!D.truths[run.truth]) run.truth = r.pick(Object.keys(D.truths));
    run.ship = D.ship || run.ship;
    TAILT.of = null;
    const T = tailTelling(run);
    if (D.open) D.open(T, r);
    if (run.back && D.moved) D.moved(T, r);
  }
  // no great tale: then the best of her lies at the far end, for whoever is there first
  if (!D || D.knot) for (const deck of run.decks.slice(-1)) { const q = deck.rooms.find(v => v.id === deck.goal) || deck.rooms.find(v => v.role === "goal"); if (q && !q.put.some(v => v.id === "prize")) q.put.push({ what: "loot", id: "prize", data: { parts: 9 + 5 * (run.reach || 0) } }); } // prettier-ignore
  const kits = Object.keys(TAIL.rigs),
    have = [...(tailKept().kept || [])];
  const fits = (id, R, hull) => { const A = TAIL.asides[id], w = R.x1 - R.x0, d = R.z1 - R.z0; return tailRoomIs(R, A.rooms) && !(A.not || []).includes(hull) && (!A.hulls || A.hulls.includes(hull)) && Math.min(w, d) > A.size[1] + 1.3 && Math.max(w, d) > A.size[0] + 0.6; }; // prettier-ignore
  const deck1 = Object.keys(TAIL.asides).filter(id => !TAIL.asides[id].sign);
  // a sign of somebody you have to do with comes before all the small scenes; one to a ship
  let sign =
    run.tale === "hindmost"
      ? ""
      : r
          .mix(Object.keys(TAIL.asides).filter(id => TAIL.asides[id].sign && TAIL.asides[id].when(tailKept(), run)))
          .sort((a, b) => TAIL.asides[b].sign - TAIL.asides[a].sign)[0];
  const here = new Set(); // (none twice in one ship)
  let n = 0;
  for (const [at, deck] of run.decks.entries())
    for (const R of deck.rooms)
      for (const put of R.put || []) {
        put.n = n++;
        if (sign && put.what === "aside" && !put.id && fits(sign, R, tailHullAt(run, at))) ((put.id = sign), (sign = ""));
        if (put.what === "aside" && !put.id) {
          put.id = tailDeal("asides", deck1, id => !here.has(id) && fits(id, R, tailHullAt(run, at)), r);
          here.add(put.id);
        }
        if (put.what === "kit" && !put.id) {
          const left = r.mix(
            kits.filter(k => !have.includes(k) && !(TAIL.rigs[k].hulls && !TAIL.rigs[k].hulls.includes(run.hull))),
          );
          put.id = "kit" + put.n;
          put.data = { rigs: left.slice(0, run.reach ? 3 : 2), look: r.int(0, 3), pose: r.pick(["sit", "fall", "sit", "side"]) };
          have.push(...put.data.rigs);
        }
        if (put.what === "loot" && !put.id) ((put.id = "loot" + put.n), (put.data = tailLootOf(run, r)));
        if (put.what === "cut" && !put.id) put.id = "cut";
      }
  // no room of the right kind had a place: then the first small scene in a room that is big enough makes way
  if (sign) {
    const { size } = TAIL.asides[sign], wide = R => Math.min(R.x1 - R.x0, R.z1 - R.z0) > size[1] + 1.3 && Math.max(R.x1 - R.x0, R.z1 - R.z0) > size[0] + 1.3; // prettier-ignore
    const put = run.decks.flatMap(D => D.rooms.filter(wide).flatMap(R => R.put || [])).find(q => q.what === "aside");
    if (put) put.id = sign;
  }
  return run;
}
// what lies in a dead end: parts mostly, sometimes something to eat or carry
function tailLootOf(run, r) {
  const far = run.reach || 0;
  return r.weigh([[{ parts: r.int(2, 4) + far * 2 }, 6], [{ cells: r.int(1, 2) + far }, 2], [{ thing: r.pick(["bandage", "tin", "tonic", "tape", "fuse", "coil", "valve", "ration", "wrench"]) }, 3], [{ thing: r.pick(["eye", "shard", "singer", "figure", "ring"]) }, far ? 1.2 : 0.4]]); // prettier-ignore
}

// ---------- L: a corner of a room to build in. Wherever it falls, in whatever room, x runs along its back and z comes out towards you ----------
// a corner w wide and d deep; o: { floor: true (free on all sides), spot: [x, z, yaw], must: true (take one, even a poor one) }
function tailCorner(K, w, d, o = {}) {
  let x, z, side; // prettier-ignore
  const P = o.put;
  if (P && P.spot && P.held) {
    // (52 has kept this piece of floor for it: [x0, z0, x1, z1], its back to a wall or free)
    const [x0, z0, x1, z1] = P.held, wide = x1 - x0 >= z1 - z0 === w >= d; // prettier-ignore
    side = P.back || (wide ? "N" : "W");
    x = o.floor ? (x0 + x1) / 2 : side === "W" ? x0 : side === "E" ? x1 : (x0 + x1) / 2;
    z = o.floor ? (z0 + z1) / 2 : side === "N" ? z0 : side === "S" ? z1 : (z0 + z1) / 2;
    return tailLocal(K, x, z, side, w, d, o.floor);
  }
  const turned = y => ["W", "N", "E", "S"][((Math.round(y / (Math.PI / 2)) % 4) + 4) % 4]; // (facing east: the back is to the west)
  if (o.spot)
    (([x, z] = o.spot),
      (side = o.spot[2] === undefined ? "N" : turned(o.spot[2])),
      o.floor ||
        ((x += side === "W" ? -d / 2 : side === "E" ? d / 2 : 0), (z += side === "N" ? -d / 2 : side === "S" ? d / 2 : 0)));
  else if (!o.floor) {
    const a = K.along(w, d, o);
    if (a)
      ((side = a.side),
        (x = side === "W" ? a.x0 : side === "E" ? a.x1 : (a.x0 + a.x1) / 2),
        (z = side === "N" ? a.z0 : side === "S" ? a.z1 : (a.z0 + a.z1) / 2));
  }
  if (!side) {
    const s = K.spot(w, d, o) || K.spot(d, w, o);
    if (s)
      ((x = s.x),
        (z = s.z),
        (side = turned(s.yaw ?? Math.PI / 2)),
        o.floor ||
          ((x += side === "W" ? -d / 2 : side === "E" ? d / 2 : 0), (z += side === "N" ? -d / 2 : side === "S" ? d / 2 : 0)));
  }
  if (!side) {
    if (!o.must) return null;
    // (there must be one: the end of the longest wall without a door in its middle)
    const long = K.x1 - K.x0 > K.z1 - K.z0;
    side = long ? "N" : "W";
    if ((K.doors || []).some(q => q.side === side)) side = long ? "S" : "E";
    x = side === "W" ? K.x0 : side === "E" ? K.x1 : (K.x0 + K.x1) / 2;
    z = side === "N" ? K.z0 : side === "S" ? K.z1 : (K.z0 + K.z1) / 2;
  }
  return tailLocal(K, x, z, side, w, d, o.floor);
}
function tailLocal(K, x, z, side, w, d, floor) {
  const t = FACING[side],
    face = { N: Math.PI / 2, S: -Math.PI / 2, W: 0, E: Math.PI }[side],
    r = K.r;
  const L = {
    K,
    r,
    w,
    d,
    side,
    x,
    z,
    floor,
    rnd: K.rnd,
    // a point of yours in the place's metres; a way to look (0: along x, PI/2: out into the room) in the place's
    at: (a, y, b) => { const q = t(a, b); return [x + q[0], y, z + q[1]]; }, // prettier-ignore
    yaw: a => face - Math.PI / 2 + a,
    dir: (a, y, b) => { const q = t(a, b); return [q[0], y, q[1]]; }, // prettier-ignore
    into: (o, a0, y0, b0, a1, y1, b1, c, p = {}, zx = x, zz = z) => {
      const A = t(a0, b0), B = t(a1, b1), q = { ...p }; // prettier-ignore
      if (p.turn) {
        const v = t(p.turn[0], p.turn[2]);
        q.turn = [v[0], p.turn[1], v[1]];
        if (p.pivot) { const e = t(p.pivot[0], p.pivot[2]); q.pivot = [zx + e[0], p.pivot[1], zz + e[1]]; } // prettier-ignore
      }
      // (what stands in the way of feet, for the test: does it keep to its own piece of floor?)
      if (o === r && p.solid !== false && y1 > 0.14 && y0 < 1.7) { const e = (L.ext ||= [1e9, 1e9, -1e9, -1e9]), X = [zx + A[0], zx + B[0]], Z = [zz + A[1], zz + B[1]]; (e[0] = Math.min(e[0], ...X)), (e[1] = Math.min(e[1], ...Z)), (e[2] = Math.max(e[2], ...X)), (e[3] = Math.max(e[3], ...Z)); } // prettier-ignore
      return o.box(zx + A[0], y0, zz + A[1], zx + B[0], y1, zz + B[1], c, q);
    },
    box: (...a) => L.into(r, ...a),
    // something a finger thick at height v on the back wall: as the wall kit's `put`
    put: (u0, v0, d0, u1, v1, d1, c, p) => L.box(u0, v0, d0, u1, v1, d1, c, p),
    model: (name, a, y, b, o) => { const q = L.at(a, y, b); return modelAt(r, name, q[0], y, q[2], side, { solid: false, ...o }); }, // prettier-ignore
    // a thing that can go or move: build(box) round its own zero, at (a, y, b)
    mover: (name, a, y, b, build) => {
      const q = L.at(a, y, b), m = new Mover("tail:" + name, r, q); // prettier-ignore
      build((...s) => L.into(m, ...s.slice(0, 7), { solid: false, ...(s[7] || {}) }, 0, 0));
      K.mover(m);
      return m;
    },
    lamp: (a, y, b, o = {}) => { const q = L.at(a, y, b); L.lit = true; return K.light ? K.light(q, { own: true, ...o }) : r.lamp(...q, o); }, // prettier-ignore
    use: (a, y, b, words, go, o = {}) => { const q = L.at(a, y, b), u = { at: q, near: 1.9, beat: L.id, say: () => (TALK.on ? "" : val(words) || ""), go, ...o }; K.use(u); (L.uses ||= []).push(u); return u; }, // prettier-ignore
    // look at something: what you see there is yours to know
    see: (id, a, y, b, label, words, o = {}) =>
      L.use(
        a,
        y,
        b,
        () => ((o.when ? o.when() : true) ? val(label) : ""),
        () => (tailLearn(id, val(words)), o.go && o.go()),
        o.use,
      ),
  };
  Object.setPrototypeOf(L, TAILPROP);
  return L;
}

// ---------- props: small things with a hand in them. All in L's metres ----------
const TAILPROP = {
  // a table of worn wood and iron; h its top
  table(x, z, w = 1.2, d = 0.7, h = 0.74, c = [0.36, 0.26, 0.18]) {
    this.box(x - w / 2, h - 0.04, z - d / 2, x + w / 2, h, z + d / 2, c, { wear: 0.9 });
    this.box(x - w / 2 + 0.05, h - 0.09, z - d / 2 + 0.05, x + w / 2 - 0.05, h - 0.04, z + d / 2 - 0.05, 15, SOFT);
    for (const a of [-1, 1]) for (const b of [-1, 1]) this.box(x + a * (w / 2 - 0.07) - 0.025, 0, z + b * (d / 2 - 0.07) - 0.025, x + a * (w / 2 - 0.07) + 0.025, h - 0.09, z + b * (d / 2 - 0.07) + 0.025, [0.27, 0.26, 0.3], { wear: 0.9 }); // prettier-ignore
    return h;
  },
  // a stool; fallen: on its side
  stool(x, z, fallen) {
    const c = [0.3, 0.27, 0.27];
    if (fallen) return (this.box(x - 0.02, 0.02, z - 0.16, x + 0.03, 0.34, z + 0.16, [0.36, 0.26, 0.18]), [-0.13, 0.13].forEach(k => (this.box(x + 0.03, 0.02, z + k - 0.02, x + 0.42, 0.06, z + k + 0.02, c, TAIL_PLAIN), this.box(x + 0.03, 0.28, z + k - 0.02, x + 0.42, 0.32, z + k + 0.02, c, TAIL_PLAIN)))); // prettier-ignore
    this.box(x - 0.17, 0.42, z - 0.16, x + 0.17, 0.46, z + 0.16, [0.36, 0.26, 0.18], { wear: 0.9 });
    for (const a of [-0.14, 0.11])
      for (const b of [-0.13, 0.1]) this.box(x + a, 0, z + b, x + a + 0.03, 0.42, z + b + 0.03, c, TAIL_PLAIN);
    this.box(x - 0.13, 0.15, z - 0.012, x + 0.13, 0.17, z + 0.012, c, TAIL_PLAIN);
  },
  // a pair of boots, heels to the wall; tied: laces done in a bow. c the leather
  boots(x, z, y = 0, o = {}) {
    const c = o.c || [0.3, 0.2, 0.14];
    for (const s of o.one ? [0] : [-1, 1]) {
      const a = x + s * 0.075, t = o.thrown ? { turn: [0, s * 0.7 + 0.2, 0] } : {}; // prettier-ignore
      this.box(a - 0.05, y, z - 0.13, a + 0.05, y + 0.03, z + 0.15, [0.12, 0.1, 0.1], { kind: "rubber", solid: false, ...t });
      this.box(a - 0.045, y + 0.03, z - 0.125, a + 0.045, y + 0.1, z + 0.14, c, { ...TAIL_SOFT, ...t });
      this.box(a - 0.045, y + 0.1, z - 0.125, a + 0.045, y + 0.27, z + 0.01, c, { ...TAIL_SOFT, ...t });
      this.box(a - 0.036, y + 0.255, z - 0.115, a + 0.036, y + 0.272, z, BLACK, { ...TAIL_SOFT, ...t });
      if (o.iron) this.box(a - 0.051, y, z - 0.135, a + 0.051, y + 0.028, z - 0.06, [0.62, 0.62, 0.66], { ...TAIL_PLAIN, ...t });
      if (o.tied) (this.box(a - 0.03, y + 0.12, z + 0.01, a + 0.03, y + 0.132, z + 0.024, [0.62, 0.56, 0.44], TAIL_SOFT), this.box(a - 0.04, y + 0.15, z + 0.008, a - 0.005, y + 0.175, z + 0.03, [0.62, 0.56, 0.44], TAIL_SOFT), this.box(a + 0.005, y + 0.15, z + 0.008, a + 0.04, y + 0.175, z + 0.03, [0.62, 0.56, 0.44], TAIL_SOFT)); // prettier-ignore
    }
  },
  // a cup; full: something in it still; over: upside down
  cup(x, y, z, o = {}) {
    const c = o.c || [0.42, 0.42, 0.44];
    if (o.over) return void disc((...a) => this.box(...a), x, z, 0.036, y, y + 0.08, c, TAIL_PLAIN);
    disc((...a) => this.box(...a), x, z, 0.035, y, y + 0.075, c, TAIL_PLAIN);
    disc((...a) => this.box(...a), x, z, 0.028, y + 0.075, y + 0.0762, o.full || BLACK, {
      solid: false,
      rim: 0,
      wet: o.full ? 0.8 : 0,
    });
    this.box(x + 0.034, y + 0.015, z - 0.007, x + 0.056, y + 0.06, z + 0.007, c, TAIL_PLAIN);
  },
  // a bowl or plate, with a spoon beside it: spoon -1 left, 1 right (as you sit, looking at the wall), 0 none. food: a colour
  bowl(x, y, z, o = {}) {
    const c = o.c || [0.5, 0.48, 0.44],
      r = o.r || 0.075;
    disc((...a) => this.box(...a), x, z, r * 0.6, y, y + 0.012, c, TAIL_PLAIN);
    disc((...a) => this.box(...a), x, z, r, y + 0.012, y + 0.045, c, TAIL_PLAIN);
    disc((...a) => this.box(...a), x, z, r - 0.012, y + 0.045, y + 0.0462, o.food || BLACK, { solid: false, rim: 0 });
    if (o.spoon) (this.box(x + o.spoon * (r + 0.035) - 0.006, y, z - 0.03, x + o.spoon * (r + 0.035) + 0.006, y + 0.008, z + 0.09, [0.6, 0.6, 0.64], TAIL_PLAIN), this.box(x + o.spoon * (r + 0.035) - 0.016, y, z - 0.07, x + o.spoon * (r + 0.035) + 0.016, y + 0.01, z - 0.03, [0.6, 0.6, 0.64], TAIL_PLAIN)); // prettier-ignore
  },
  // sealed tins in a row or a heap
  tins(x, y, z, n, c = [0.55, 0.28, 0.14]) {
    for (let i = 0; i < n; i++) {
      const row = Math.floor(i / 4), a = x + (i % 4) * 0.082 + (row % 2) * 0.04, h = y + row * 0.105; // prettier-ignore
      disc((...q) => this.box(...q), a, z, 0.036, h, h + 0.1, [0.42, 0.41, 0.38], TAIL_PLAIN);
      disc((...q) => this.box(...q), a, z, 0.0375, h + 0.025, h + 0.075, c, TAIL_SOFT);
    }
  },
  // a sheet of paper lying down, or pinned to the back wall (h: height of its middle)
  sheet(x, y, z, o = {}) {
    const c = o.c || [0.66, 0.6, 0.47];
    this.box(x - 0.1, y, z - 0.14, x + 0.1, y + 0.003, z + 0.14, c, { ...TAIL_SOFT, turn: [0, o.turn || 0, 0] });
    if (!o.blank) for (let i = 0; i < 6; i++) this.box(x - 0.08, y + 0.003, z - 0.11 + i * 0.036, x + 0.02 + 0.05 * hash(i + x * 7), y + 0.0042, z - 0.105 + i * 0.036, [0.38, 0.32, 0.25], { ...TAIL_SOFT, rim: 0, turn: [0, o.turn || 0, 0], pivot: [x, y, z] }); // prettier-ignore
  },
  pinned: function (x, h, seed, o) { paperSheet(this.put, x, h, 0.24, 0.32, seed, o); }, // prettier-ignore
  // a tally cut in the wall: n strokes in bundles of `by`; lean: which way the strokes fall (-1 left, 1 right), cross: a stroke through each full bundle
  tally(x, h, n, by, o = {}) {
    const c = o.c || [0.74, 0.7, 0.62], lean = (o.lean || 0) * 0.32, z = o.d ?? 0.075, per = o.per || 4, s = o.s || 1; // prettier-ignore
    for (let i = 0; i < n; i++) {
      const b = Math.floor(i / by), k = i % by, u = x + ((b % per) * (by * 0.034 + 0.05) + k * 0.034) * s, v = h - Math.floor(b / per) * 0.17 * s; // prettier-ignore
      if (o.cross && k === by - 1)
        this.box(x + (b % per) * (by * 0.034 + 0.05) * s - 0.012, v + 0.055 * s, z, u - 0.008 * s, v + 0.064 * s, z + 0.003, c, {
          solid: false,
          rim: 0,
          turn: [0, 0, 0.22],
        });
      else this.box(u - 0.004, v, z, u + 0.004, v + 0.12 * s, z + 0.003, c, { solid: false, rim: 0, turn: [0, 0, lean] });
    }
  },
  // a number on the back wall, on a small plate or bare
  number(x, h, n, o = {}) {
    if (!o.bare)
      numberPlate(
        Object.assign((...a) => this.box(...a), { dir: 1 }),
        x,
        h,
        n,
        o,
      );
    else digits((...a) => this.box(...a), n, x, h - (o.h || 0.12) / 2, o.d ?? 0.075, o.h || 0.12, o.c || [0.78, 0.6, 0.36], 1);
  },
  // a blanket on the floor or a bunk, w by d, with something under it when h is large
  cloth(x, y, z, w, d, h = 0.03, c = [0.3, 0.32, 0.27]) {
    this.box(x - w / 2, y, z - d / 2, x + w / 2, y + h, z + d / 2, c, TAIL_SOFT);
    this.box(
      x - w / 2 - 0.02,
      y,
      z - d * 0.2,
      x + w * 0.1,
      y + h + 0.012,
      z - d * 0.05,
      c.map(v => v * 0.86),
      { ...TAIL_SOFT, turn: [0, 0.16, 0] },
    );
    this.box(
      x,
      y,
      z + d * 0.12,
      x + w / 2 + 0.015,
      y + h + 0.009,
      z + d * 0.24,
      c.map(v => v * 1.12),
      { ...TAIL_SOFT, turn: [0, -0.12, 0] },
    );
  },
  // somebody laid out under a coat, their boots showing. Along z, head to the wall
  covered(x, z, o = {}) {
    const c = o.c || [0.24, 0.26, 0.33], y = o.y || 0, S = TAIL_SOFT; // prettier-ignore
    this.box(x - 0.09, y, z - 0.86, x + 0.09, y + 0.2, z - 0.64, c, { ...S, turn: [0, 0.1, 0] });
    this.box(
      x - 0.24,
      y,
      z - 0.64,
      x + 0.24,
      y + 0.21,
      z - 0.18,
      c.map(v => v * 1.06),
      S,
    );
    this.box(x - 0.2, y, z - 0.2, x + 0.2, y + 0.18, z + 0.3, c, S);
    this.box(
      x - 0.17,
      y,
      z + 0.28,
      x + 0.17,
      y + 0.13,
      z + 0.66,
      c.map(v => v * 0.92),
      S,
    );
    this.box(
      x - 0.27,
      y,
      z - 0.4,
      x + 0.05,
      y + 0.03,
      z + 0.4,
      c.map(v => v * 0.85),
      { ...S, turn: [0, 0.1, 0] },
    );
    for (const s of o.bare ? [] : [-1, 1]) (this.box(x + s * 0.08 - 0.045, y, z + 0.66, x + s * 0.08 + 0.045, y + 0.23, z + 0.75, [0.2, 0.14, 0.11], { ...S, turn: [0, s * -0.2, 0] }), this.box(x + s * 0.08 - 0.047, y, z + 0.75, x + s * 0.08 + 0.047, y + 0.24, z + 0.77, [0.1, 0.09, 0.09], { ...S, turn: [0, s * -0.2, 0] })); // prettier-ignore
  },
  // a coat on a hook: empty, or stiff
  coat(x, h, c = [0.3, 0.28, 0.24], z = 0.08) {
    this.box(x - 0.012, h, z - 0.02, x + 0.012, h + 0.03, z + 0.07, RIM, TAIL_PLAIN);
    this.box(x - 0.17, h - 0.34, z, x + 0.17, h - 0.01, z + 0.09, c, TAIL_SOFT);
    this.box(
      x - 0.2,
      h - 0.86,
      z,
      x + 0.2,
      h - 0.3,
      z + 0.1,
      c.map(v => v * 0.92),
      TAIL_SOFT,
    );
    for (const s of [-1, 1])
      this.box(
        x + s * 0.19 - 0.045,
        h - 0.62,
        z + 0.01,
        x + s * 0.19 + 0.045,
        h - 0.06,
        z + 0.09,
        c.map(v => v * 1.08),
        { ...TAIL_SOFT, turn: [0, 0, s * 0.08] },
      );
    this.box(
      x - 0.006,
      h - 0.84,
      z + 0.1,
      x + 0.006,
      h - 0.04,
      z + 0.104,
      c.map(v => v * 0.6),
      TAIL_SOFT,
    );
  },
  // a wooden or tin box; open: its lid stands up
  chest(x, z, w = 0.6, d = 0.4, h = 0.36, open, c = [0.3, 0.27, 0.2]) {
    if (!open)
      (this.box(x - w / 2, 0, z - d / 2, x + w / 2, h - 0.05, z + d / 2, c),
        this.box(
          x - w / 2 - 0.01,
          h - 0.05,
          z - d / 2 - 0.01,
          x + w / 2 + 0.01,
          h,
          z + d / 2 + 0.01,
          c.map(v => v * 1.2),
        ));
    else {
      this.box(x - w / 2, 0, z - d / 2, x + w / 2, 0.03, z + d / 2, c);
      for (const s of [-1, 1]) (this.box(x + s * (w / 2 - 0.012) - 0.012, 0, z - d / 2, x + s * (w / 2 - 0.012) + 0.012, h - 0.05, z + d / 2, c), this.box(x - w / 2, 0, z + s * (d / 2 - 0.012) - 0.012, x + w / 2, h - 0.05, z + s * (d / 2 - 0.012) + 0.012, c)); // prettier-ignore
      this.box(x - w / 2 + 0.02, 0.03, z - d / 2 + 0.02, x + w / 2 - 0.02, 0.034, z + d / 2 - 0.02, BLACK, SOFT);
      this.box(
        x - w / 2 - 0.01,
        h - 0.05,
        z - d / 2 - 0.03,
        x + w / 2 + 0.01,
        h + d - 0.08,
        z - d / 2 + 0.012,
        c.map(v => v * 1.2),
        TAIL_PLAIN,
      );
    }
    for (const s of [-1, 1])
      this.box(
        x + s * (w / 2 - 0.09) - 0.02,
        0,
        z + d / 2,
        x + s * (w / 2 - 0.09) + 0.02,
        h - 0.05,
        z + d / 2 + 0.008,
        RIM,
        SOFT,
      );
  },
  // a narrow bunk along the wall, its bedding as somebody left it: "made", "slept", "bare"
  bunk(x, z = 0.46, how = "made", c = [0.32, 0.34, 0.28], len = 1.9) {
    const F = [0.27, 0.27, 0.32], y = 0.4, n = len / 2; // prettier-ignore
    this.box(x - n, y - 0.06, z - 0.38, x + n, y, z + 0.38, F, { wear: 0.9 });
    for (const a of [-n + 0.05, n - 0.09])
      for (const b of [-0.36, 0.32]) this.box(x + a, 0, z + b, x + a + 0.04, y - 0.06, z + b + 0.04, F, TAIL_PLAIN);
    this.box(x - n + 0.02, y, z - 0.36, x + n - 0.02, y + 0.09, z + 0.36, [0.38, 0.36, 0.32], { kind: "cloth" });
    if (how === "bare") return y + 0.09;
    this.box(x - n + 0.06, y + 0.09, z - 0.22, x - n + 0.38, y + 0.16, z + 0.22, [0.5, 0.47, 0.4], {
      ...TAIL_SOFT,
      turn: [0, how === "slept" ? 0.25 : 0, 0],
    });
    if (how === "made") this.cloth(x + 0.16, y + 0.09, z, len - 0.55, 0.76, 0.03, c);
    else (this.cloth(x + 0.35, y + 0.09, z + 0.08, len * 0.42, 0.62, 0.09, c), this.box(x - 0.1, y + 0.09, z - 0.3, x + 0.2, y + 0.2, z + 0.26, c.map(v => v * 1.15), { ...TAIL_SOFT, turn: [0, 0.4, 0] })); // prettier-ignore
    return y + 0.12;
  },
  // bars from the floor to `h`, along x from a to b at depth z
  bars(a, b, z, h = 2.1, c = [0.42, 0.4, 0.42]) {
    for (const y of [0.02, 1.05, h - 0.05]) this.box(a, y, z - 0.022, b, y + 0.05, z + 0.022, c, { wear: 1 });
    const n = Math.max(2, Math.round((b - a) / 0.13));
    for (let i = 0; i <= n; i++)
      this.box(lerp(a, b, i / n) - 0.011, 0.02, z - 0.011, lerp(a, b, i / n) + 0.011, h, z + 0.011, c, { wear: 1 });
  },
  // the same, running out into the room (along z) at x
  barsOut(z0, z1, x, h = 2.1, c = [0.42, 0.4, 0.42]) {
    for (const y of [0.02, 1.05, h - 0.05]) this.box(x - 0.022, y, z0, x + 0.022, y + 0.05, z1, c, { wear: 1 });
    const n = Math.max(2, Math.round((z1 - z0) / 0.13));
    for (let i = 0; i <= n; i++)
      this.box(x - 0.011, 0.02, lerp(z0, z1, i / n) - 0.011, x + 0.011, h, lerp(z0, z1, i / n) + 0.011, c, { wear: 1 });
  },
  // a gate of bars that slides along x: { m, open(on), is }. Remembered by `key`
  gate(key, a, b, z, h = 2.1) {
    const q = this.at((a + b) / 2, 0, z), m = this.mover("gate:" + key, (a + b) / 2, 0, z, box => { // prettier-ignore
        const w = (b - a) / 2, c = [0.5, 0.42, 0.34], n = Math.round((b - a) / 0.12); // prettier-ignore
        for (const y of [0.03, 1.0, h - 0.06]) box(-w, y, -0.02, w, y + 0.06, 0.02, c, { solid: true, wear: 1 });
        for (let i = 0; i <= n; i++) box(lerp(-w, w, i / n) - 0.012, 0.03, -0.012, lerp(-w, w, i / n) + 0.012, h, 0.012, c, { solid: true, wear: 1 });
        box(w - 0.12, 0.98, 0.02, w - 0.02, 1.14, 0.05, [0.3, 0.3, 0.34], { wear: 1 });
      }),
      to = this.at(a - (b - a) / 2 + 0.08, 0, z), G = { m, k: tailDone("gate:" + key) ? 1 : 0, want: tailDone("gate:" + key) ? 1 : 0, open: (on = true) => { if (G.want === +on) return; G.want = +on; tailDone("gate:" + key, on); sfx("doorOpen", q, 0.8); } }; // prettier-ignore
    const set = () => ((m.at[0] = lerp(q[0], to[0], smooth(G.k))), (m.at[2] = lerp(q[2], to[2], smooth(G.k))));
    set();
    this.K.tick(
      dt =>
        G.k !== G.want &&
        ((G.k = clamp(G.k + Math.sign(G.want - G.k) * dt * 0.9, 0, 1)),
        set(),
        G.k === G.want && FOES.nav && callSafe("nav", tailNavAgain)),
    );
    (TAILT.gates ||= {})[key] = G;
    return G;
  },
  // a spool recorder with one amber eye; who picks it up hears it. lines: [[name, voice, words], ...] (or a function of T)
  tape(id, x, y, z, lines, o = {}) {
    const m = this.mover("tape:" + id, x, y, z, box => {
        box(-0.09, 0, -0.06, 0.09, 0.045, 0.06, [0.3, 0.29, 0.27], { wear: 0.9 });
        for (const s of [-0.042, 0.042]) disc((...a) => box(...a), s, -0.012, 0.03, 0.045, 0.053, [0.16, 0.14, 0.14]);
        for (const s of [-0.042, 0.042]) box(s - 0.022, 0.053, -0.014, s + 0.022, 0.0545, -0.01, [0.5, 0.47, 0.4]);
        box(-0.07, 0.045, 0.034, 0.02, 0.05, 0.048, [0.55, 0.42, 0.24]);
        box(0.05, 0.045, 0.034, 0.066, 0.053, 0.05, [1, 0.6, 0.2], { glow: 0.12, lampless: true });
      }),
      at = this.at(x, y + 0.05, z);
    this.use(x, y + 0.05, z, () => (tailPlaying(id) ? "Stop it" : TAIL.run.know[id] ? "Hear it again" : o.label || "Play the recorder"), () => {
      if (tailPlaying(id)) return tailHush();
      sfx("switch", at, 0.6);
      tailPlay(id, at, typeof lines === "function" ? lines(tailTelling()) : lines, () => (tailLearn(id), o.then && o.then()));
    }, { near: 2, touch: () => ({ at, n: [0, 1, 0], form: "press" }) }); // prettier-ignore
    return m;
  },
  // a hand lamp left burning on its own cell; dead: it has long gone out
  handlamp(x, y, z, o = {}) {
    this.box(x - 0.05, y, z - 0.05, x + 0.05, y + 0.03, z + 0.05, [0.4, 0.3, 0.2], TAIL_PLAIN);
    const face = this.box(
      x - 0.035,
      y + 0.03,
      z - 0.035,
      x + 0.035,
      y + 0.12,
      z + 0.035,
      o.dead ? [0.14, 0.12, 0.11] : [1, 0.76, 0.42],
      { solid: false, glow: o.dead ? undefined : 0.3 },
    );
    this.box(x - 0.045, y + 0.12, z - 0.045, x + 0.045, y + 0.14, z + 0.045, [0.4, 0.3, 0.2], TAIL_PLAIN);
    if (!o.dead) return this.lamp(x, y + 0.2, z, { c: [1, 0.7, 0.38], power: o.power || 1.6, reach: o.reach || 3.4, face });
  },
  // the way things went: strokes of dirt, dust or something worse, from (x0, z0) to (x1, z1)
  drag(x0, z0, x1, z1, c = [0.12, 0.09, 0.08], w = 0.05) {
    const n = Math.ceil(len2(x1 - x0, z1 - z0) / 0.16);
    for (const s of [-1, 1])
      for (let i = 0; i < n; i++) {
        if (hash(i * 3.1 + s + x0) < 0.18) continue;
        const u = lerp(x0, x1, i / n), v = lerp(z0, z1, i / n), k = (hash(i + s * 7) - 0.5) * 0.04, a = Math.atan2(x1 - x0, z1 - z0); // prettier-ignore
        this.box(
          u + Math.cos(a) * s * 0.11 + k - w / 2,
          0.001,
          v - Math.sin(a) * s * 0.11 - 0.09,
          u + Math.cos(a) * s * 0.11 + k + w / 2,
          0.0035,
          v - Math.sin(a) * s * 0.11 + 0.09,
          c,
          { solid: false, rim: 0, turn: [0, a, 0] },
        );
      }
  },
  // a coil of line, a doll, a toy ship, a small plant in a tin
  coil(x, y, z, r = 0.14, c = [0.5, 0.43, 0.3]) {
    for (let k = 0; k < 3; k++) for (let i = 0; i < 10; i++) { const a = (i / 10) * 6.283 + k; this.box(x + Math.cos(a) * (r - k * 0.012) - 0.05, y + k * 0.022, z + Math.sin(a) * (r - k * 0.012) - 0.012, x + Math.cos(a) * (r - k * 0.012) + 0.05, y + k * 0.022 + 0.022, z + Math.sin(a) * (r - k * 0.012) + 0.012, c, { ...TAIL_SOFT, turn: [0, -a + Math.PI / 2, 0] }); } // prettier-ignore
  },
  doll(x, y, z, c = [0.5, 0.24, 0.2]) {
    this.box(x - 0.035, y, z - 0.025, x + 0.035, y + 0.09, z + 0.025, c, TAIL_SOFT);
    this.box(x - 0.03, y + 0.09, z - 0.026, x + 0.03, y + 0.145, z + 0.026, [0.62, 0.52, 0.38], TAIL_SOFT);
    this.box(x - 0.033, y + 0.13, z - 0.03, x + 0.033, y + 0.155, z + 0.02, [0.25, 0.16, 0.1], TAIL_SOFT);
    for (const s of [-1, 1]) (this.box(x + s * 0.05 - 0.013, y + 0.03, z - 0.012, x + s * 0.05 + 0.013, y + 0.085, z + 0.014, c, TAIL_SOFT), this.box(x + s * 0.02 - 0.014, y, z + 0.02, x + s * 0.02 + 0.014, y + 0.024, z + 0.095, [0.3, 0.26, 0.24], TAIL_SOFT)); // prettier-ignore
  },
  toyship(x, y, z, c = [0.55, 0.36, 0.2]) {
    this.box(x - 0.09, y + 0.01, z - 0.025, x + 0.07, y + 0.045, z + 0.025, c, TAIL_PLAIN);
    this.box(
      x + 0.07,
      y + 0.015,
      z - 0.015,
      x + 0.1,
      y + 0.036,
      z + 0.015,
      c.map(v => v * 1.2),
      TAIL_PLAIN,
    );
    this.box(x - 0.05, y + 0.045, z - 0.014, x, y + 0.065, z + 0.014, [0.3, 0.42, 0.44], TAIL_PLAIN);
    for (const s of [-1, 1])
      this.box(x - 0.085, y, z + s * 0.03 - 0.012, x - 0.02, y + 0.03, z + s * 0.03 + 0.012, [0.3, 0.3, 0.34], TAIL_PLAIN);
  },
  sprout(x, y, z, k = 1, c = [0.3, 0.46, 0.2]) {
    disc((...a) => this.box(...a), x, z, 0.05, y, y + 0.09, [0.44, 0.4, 0.36], TAIL_PLAIN);
    disc((...a) => this.box(...a), x, z, 0.043, y + 0.09, y + 0.0915, [0.12, 0.08, 0.05], { solid: false, rim: 0 });
    this.box(
      x - 0.005,
      y + 0.09,
      z - 0.005,
      x + 0.005,
      y + 0.09 + 0.14 * k,
      z + 0.005,
      c.map(v => v * 0.8),
      TAIL_SOFT,
    );
    for (let i = 0; i < 5; i++) { const a = i * 2.4, v = y + 0.12 + i * 0.022 * k; this.box(x + Math.cos(a) * 0.03 * k - 0.028 * k, v, z + Math.sin(a) * 0.03 * k - 0.014, x + Math.cos(a) * 0.03 * k + 0.028 * k, v + 0.006, z + Math.sin(a) * 0.03 * k + 0.014, c, { ...TAIL_SOFT, turn: [0, -a, 0.25] }); } // prettier-ignore
  },
  // a heap of coats, of blankets
  heap(x, z, c = [0.3, 0.28, 0.24], k = 1) {
    for (let i = 0; i < 5; i++) { const a = i * 2.1; this.box(x + Math.cos(a) * 0.12 * k - 0.22 * k, i * 0.045 * k, z + Math.sin(a) * 0.1 * k - 0.15 * k, x + Math.cos(a) * 0.12 * k + 0.22 * k, i * 0.045 * k + 0.07 * k, z + Math.sin(a) * 0.1 * k + 0.15 * k, c.map(v => v * (0.8 + 0.4 * hash(i + x))), { ...TAIL_SOFT, turn: [0, a, 0] }); } // prettier-ignore
  },
  // somebody who died here. They are a person as real as the others, laid down once and never moved again. pose: "sit" (against the wall), "fall", "back", "side", "chair"; look: as in FOLK, or a number of TAIL_DEAD
  dead(id, x, z, pose, a, look = 0, o = {}) {
    const q = this.at(x, 0, z);
    const d = {
      id: "dead:" + id,
      name: "",
      look: typeof look === "number" ? { ...TAIL_DEAD[look % TAIL_DEAD.length] } : { ...look },
      x: q[0],
      z: q[2],
      yaw: this.yaw(a),
      shut: true,
      stance: { width: 0.1, free: [0, 0], toe: 0.1 },
    };
    if (pose === "sit") d.seat = { x: q[0], z: q[2], h: 0.07, yaw: d.yaw };
    if (pose === "chair") d.seat = { x: q[0], z: q[2], h: o.h || 0.46, yaw: d.yaw };
    this.K.who(d);
    TAILT.deads.push({ id: d.id, pose, y: o.y || 0, lean: o.lean, drop: o.drop, d });
  },
};
// what somebody's hands and eyes are busy with, as steps for `acts` (13-scenes), in L's metres. While you talk with them they look at you, and stay where they are
Object.assign(TAILPROP, {
  // look at a spot (id: whose eyes)
  gaze(id, x, y, z) { const at = this.at(x, y, z); return ["look", () => (TALK.on && TALK.person && TALK.person.id === id ? "you" : at)]; }, // prettier-ignore
  // hand i (0 left, 1 right) goes to a spot and lies on it. into: which way the palm looks, [0, -1, 0] is down on a table; to: which way the fingers point
  press(i, x, y, z, into = [0, -1, 0], to = [0, 0, 1], dur = 0.7, curl = 0.3) { return ["touch", i, this.at(x, y, z), this.dir(...into), dur, curl, "palm", this.dir(...to)]; }, // prettier-ignore
  // go to a spot and stand there (never in the middle of a talk)
  go(id, x, z, face, pace = 0.7) { const q = this.at(x, 0, z); return [["when", () => !(TALK.on && TALK.person && TALK.person.id === id)], ["walk", [[q[0], q[2]]], pace, this.yaw(face)]]; }, // prettier-ignore
});
// what the dead of the Tail wear: hood up or face down, long gone cold
const TAIL_DEAD = [
  { h: 1.74, fat: -0.5, broad: 0.95, skin: 13, hair: [0.4, 0.36, 0.3], style: "short", gaunt: 1, top: "overall", suit: [0.34, 0.27, 0.19], patch: [0.24, 0.2, 0.16], dark: [0.2, 0.18, 0.18], side: 1, knees: true },
  { h: 1.66, fat: -0.6, broad: 0.9, fem: true, build: 0, skin: 13, hair: [0.3, 0.2, 0.14], style: "bun", gaunt: 1, top: "jersey", suit: [0.25, 0.3, 0.3], patch: [0.22, 0.2, 0.2], dark: [0.17, 0.17, 0.2], side: -1, scarf: [0.36, 0.28, 0.2] },
  { h: 1.8, fat: -0.3, broad: 1.05, skin: 13, hair: [0.24, 0.2, 0.18], style: "buzz", gaunt: 0.9, beard: "short", top: "vest", suit: [0.29, 0.26, 0.26], under: [0.4, 0.36, 0.3], patch: [0.2, 0.18, 0.18], dark: [0.16, 0.16, 0.2], side: 1, strap: true },
  { h: 1.7, fat: -0.5, broad: 0.95, skin: 13, hair: [0.56, 0.53, 0.5], style: "monk", old: true, gaunt: 1, top: "apron", suit: [0.28, 0.32, 0.3], patch: [0.38, 0.33, 0.25], hide: [0.28, 0.2, 0.14], dark: [0.2, 0.17, 0.16], side: -1 },
]; // prettier-ignore

// ---------- the dead: laid down as they were found, once. In small pieces: a body that has fallen takes 420 steps, and nobody should feel them ----------
const TAIL_TURN = { back: 1, front: -1, side: 0 };
const TAIL_LAY = { ms: 1.6, job: null }; // so long a frame, at most, goes to laying them down
// one body, a piece at a time (yields between the pieces)
function* tailLay(d, p) {
  delete SCENES.actors[d.id];
  p.shut = true;
  if (d.pose === "sit" || d.pose === "chair") {
    const r = hash(p.x * 3 + p.z);
    Object.assign(p, {
      drop: d.drop ?? 0.75,
      dropWant: d.drop ?? 0.75,
      lean: d.lean ?? (d.pose === "sit" ? 0.12 : 0.5),
      leanWant: d.lean ?? (d.pose === "sit" ? 0.12 : 0.5),
      tilt: (r - 0.5) * 0.3,
      tiltWant: (r - 0.5) * 0.3,
    });
    for (const i of [0, 1]) (armLap(p, i, 0.05), (p.arms[i].t = 1));
    for (let i = 0; i < 3; i++) personPose(p, 1 / 60);
  } else {
    const was = p.hidden;
    p.hidden = true; // (you don't see somebody stand up straight and be dead)
    personPose(p, 1 / 60);
    yield;
    const chance = tailRnd("lay" + p.x.toFixed(1) + p.z.toFixed(1)),
      rand = Math.random,
      noise = sfx,
      f = { p, K: {}, kind: "", vx: 0, vz: 0, fallen: {}, tip: null, body: null },
      way = [Math.cos(p.yaw), 0, Math.sin(p.yaw)];
    // (the same body falls the same way each time you come back to it, and without a sound)
    try {
      Math.random = chance;
      sfx = () => {};
      foeFall(f, d.pose === "fall" ? way : [0, 0, 0.01], d.pose === "fall" ? 1.4 : 0, false);
    } finally {
      Math.random = rand;
      sfx = noise;
    }
    const a = f.rag.a;
    if (d.pose === "fall")
      for (let i = 0; i < 420; i++) {
        ((f.rag.t += 1 / 120), ragSolve(f.rag));
        if (i % 6 === 5) yield;
      }
    else {
      // laid out: the standing body, tipped over as it is
      const s = TAIL_TURN[d.pose] ?? 1, X = [Math.sin(p.yaw), -Math.cos(p.yaw)], F = way, mid = [(a[0] + a[3]) / 2, (a[1] + a[4]) / 2, (a[2] + a[5]) / 2]; // prettier-ignore
      for (let n = 0; n < 13; n++) {
        const x = a[n * 3] - mid[0], y = a[n * 3 + 1] - mid[1], z = a[n * 3 + 2] - mid[2], side = x * X[0] + z * X[1], out = x * F[0] + z * F[2]; // prettier-ignore
        const up = s ? out * s : side * 0.92, over = s ? side * s : -out - (n > 4 && n < 7 ? 0.2 : 0) + (n > 8 ? -0.12 : 0); // prettier-ignore
        a[n * 3] = mid[0] - F[0] * y + X[0] * over;
        a[n * 3 + 1] = d.y + (s ? 0.13 : 0.24) + up;
        a[n * 3 + 2] = mid[2] - F[2] * y + X[1] * over;
      }
    }
    yield;
    p.hidden = was;
    ragPose(f);
    p.rag = f.rag;
  }
  if (d.keep) return;
  const i = PEOPLE.indexOf(p);
  if (i >= 0) PEOPLE.splice(i, 1); // (nobody breathes for them any more: they stay as they are)
}
// the next pieces, as many as fit in this frame
function tailLayTick() {
  const t0 = performance.now(), J = TAIL_LAY; // prettier-ignore
  while (J.job || TAILT.deads.length) {
    if (!J.job) {
      const i = TAILT.deads.findIndex(d => PEOPLE.some(p => p.id === d.id && p.feet));
      if (i < 0) return;
      const d = TAILT.deads.splice(i, 1)[0], p = PEOPLE.find(q => q.id === d.id && q.feet); // prettier-ignore
      J.job = { p, go: tailLay(d, p) };
    }
    // (you have gone to another deck in the middle of it)
    let done = !PEOPLE.includes(J.job.p);
    if (!done)
      try {
        done = J.job.go.next().done;
      } catch (e) {
        ((J.job = null), console.error("dead: " + e.message));
        return;
      }
    if (done) J.job = null;
    if (performance.now() - t0 > J.ms) return;
  }
}

// ---------- what a tale (or an aside, a kit, a find) puts in a room. Called by 52 for each put of the plan, after the room itself ----------
function* tailPut(K, put) {
  const T = tailTelling(K.run || TAIL.run);
  if (put.what === "beat" && T) {
    const b = T.D.beats.find(q => q.id === put.id);
    if (!b) return;
    const L = tailCorner(K, ...(b.size || [1.6, 1.2]), { floor: b.floor, put, must: true });
    (TAILT.at ||= {})[b.id] = L;
    L.id = b.id;
    L.put_ = put;
    if (b.build) { const it = b.build(L, T); if (it && it.next) yield* it; } // prettier-ignore
    // (what a tale shows can be seen, in the darkest ship: a little light that comes from nowhere in particular)
    if (!L.lit)
      L.lamp(0, 2.05, b.floor ? 0.3 : L.d * 0.5 + 0.5, {
        c: [1, 0.86, 0.68],
        power: 2.6,
        reach: 3.2,
        cone: 125,
        shadow: false,
        fill: 0.3,
      });
    yield;
    for (const p of T.D.people || []) if (p.beat === b.id && (!p.when || p.when(T))) tailPerson(L, p, T);
  } else if (put.what === "aside" && TAIL.asides[put.id]) {
    const A = TAIL.asides[put.id], at = tailCorner(K, ...A.size, { floor: A.floor, put }), o = at && at.at(0, 0, 0.07); // prettier-ignore
    // (a hand's breadth out from the wall: some hulls have ribs)
    const L = ((TAILT.asideAt ||= {})[put.id] = at && !A.floor ? tailLocal(K, o[0], o[2], at.side, at.w, at.d, false) : at);
    if (L) { const it = A.build(L, K); if (it && it.next) yield* it; if (!L.lit) L.lamp(0, 2.0, A.floor ? 0.3 : L.d * 0.5 + 0.4, { c: [1, 0.86, 0.68], power: 1.9, reach: 2.8, cone: 125, shadow: false, fill: 0.3 }); } // prettier-ignore
  } else if (put.what === "folk") {
    // (somebody the company brings: company.folk(id, run) says who)
    const C = TAIL.company[(K.run || TAIL.run).company], d = C && C.folk && C.folk(put.id, K.run || TAIL.run), L = d && (tailCorner(K, 1, 1, { floor: true, put }) || tailCorner(K, 0.6, 0.6, { floor: true }) || tailCorner(K, 0.8, 0.6, {}) || tailCorner(K, 0.6, 0.6, { must: true })); // prettier-ignore
    if (L) { const q = L.at(0, 0, 0); K.who({ ...d, id: put.id, look: { ...d.look }, x: q[0], z: q[2], yaw: 0 }); } // prettier-ignore
  } else if (put.what === "kit" && put.id && typeof tailKitBuild === "function") {
    const L = tailCorner(K, 1.5, 1.2, { put });
    if (L) tailKitBuild(L, put);
  } else if (put.what === "loot" && put.id && typeof tailLootBuild === "function") {
    const L = tailCorner(K, 0.8, 0.6, { put });
    if (L) tailLootBuild(L, put);
  } else if (put.what === "cut") {
    const L = tailCorner(K, 1.3, 0.5, { put });
    if (L) tailCutBuild(L);
  }
}
// the main feed, as thick as an arm, and the place where it stops. In every hull, and always the same cut
function tailCutBuild(L) {
  const C = [0.13, 0.11, 0.12],
    ring = [0.6, 0.4, 0.2];
  for (const [x0, x1] of [
    [-0.62, -0.09],
    [0.13, 0.62],
  ]) {
    for (const [y, r] of [
      [1.12, 0.07],
      [1.32, 0.055],
      [1.49, 0.055],
    ]) {
      L.box(x0, y - r, 0.09, x1, y + r, 0.09 + r * 2, C, { kind: "rubber", solid: false });
      const e = x0 < 0 ? x1 : x0, s = x0 < 0 ? 1 : -1; // prettier-ignore
      L.box(e, y - r + 0.012, 0.1, e + s * 0.004, y + r - 0.012, 0.078 + r * 2, ring, {
        solid: false,
        glow: 0.02,
        lampless: true,
        wear: 0,
      });
      L.box(e + s * 0.004, y - 0.012, 0.09 + r - 0.012, e + s * 0.006, y + 0.012, 0.09 + r + 0.012, C, { solid: false });
    }
    for (const u of [x0 + 0.1, x1 - 0.14]) L.box(u, 1.0, 0.08, u + 0.05, 1.6, 0.25, [0.42, 0.4, 0.42], TAIL_PLAIN);
  }
  // behind it the hull has one straight slit, as from a knife, welded shut again from the other side
  L.box(-0.05, 0.84, 0.07, 0.08, 1.74, 0.078, [0.24, 0.24, 0.3], TAIL_PLAIN);
  L.box(0.005, 0.86, 0.078, 0.017, 1.72, 0.081, [0.03, 0.03, 0.04], { solid: false, rim: 0 });
  for (let i = 0; i < 21; i++)
    L.box(0.001, 0.87 + i * 0.041, 0.08, 0.022, 0.88 + i * 0.041, 0.086, [0.5, 0.44, 0.38], TAIL_PLAIN);
  L.use(0, 1.35, 0.2, "Look at the cut", () => {
    const first = !tailDone("cut");
    if (first) (tailDone("cut", true), factAdd("tail.cuts"));
    const n = fact("tail.cuts") || 1;
    hudTell(n < 2 ? "The main feed. Not torn. Cut, in one stroke, from outside. And then somebody closed the hull again, neatly." : n < 3 ? "The same three cables, the same straight slit. The same hand, or the same tool." : ["Cut clean. You knew where to look this time.", "Three cables, one stroke. Whoever did this had done it often.", "The weld on the outside is good work. Nobody was in a hurry."][n % 3], 6);
    tailEmit("cut", { n });
  }, { near: 2 }); // prettier-ignore
}

// ---------- people of a tale ----------
// { id, beat, who: a row of FOLK or the row itself (or a function of T), x, z, face, seat: [x, z, h, face], hidden(T): not to be seen yet, acts, talk(T) -> tree, word, near, when(T), hello: { far, say(T) } }
function tailPerson(L, p, T) {
  const name = typeof p.who === "function" ? p.who(T) : p.who,
    d = typeof name === "string" ? FOLK[name] : name,
    q = L.at(p.x || 0, 0, p.z || 1),
    row = {
      id: p.id,
      ...d,
      look: typeof d.look === "object" ? { ...d.look } : d.look,
      x: q[0],
      z: q[2],
      yaw: L.yaw(p.face ?? Math.PI / 2),
      lines: undefined,
      shut: !!val(p.shut),
      hidden: !!(p.hidden && p.hidden(T)),
    };
  if (p.seat) { const s = L.at(p.seat[0], 0, p.seat[1]); row.seat = { x: s[0], z: s[2], h: p.seat[2], yaw: L.yaw(p.seat[3] ?? Math.PI / 2) }; } // prettier-ignore
  for (const k of ["arms", "drop", "stance"]) if (p[k]) row[k] = p[k];
  if (p.acts) row.acts = typeof p.acts === "function" ? p.acts(L, T) : p.acts;
  L.K.who(row);
  const face = [0, 0, 0],
    who = () => T.who(p.id);
  L.K.use({
    who: p.id, beat: L.id, near: p.near || 2.1,
    at: () => { const o = who(); return o ? vset(face, o.neck.p[0], o.neck.p[1] + 0.1, o.neck.p[2]) : [0, -50, 0]; },
    say: () => { const o = who(); return !o || o.hidden || TALK.on || (p.may && !p.may(T)) ? "" : val(typeof p.word === "function" ? p.word(T) : p.word) || "Talk"; },
    go: () => tailTalk(p.id),
  }); // prettier-ignore
}
// talk with one of the tale's people, as it stands now. Choices you lack the knowledge for are not there
function tailTalk(id, node) {
  const T = tailTelling(),
    d = T && (T.D.people || []).find(q => q.id === id),
    p = T && T.who(id);
  if (!d || !p || TALK.on) return;
  const tree = d.talk(T);
  if (!tree) return;
  if (node) tree.start = node;
  T.mind["met:" + id] = (T.mind["met:" + id] || 0) + 1;
  const was = p.look_;
  p.lookBack = 0;
  personLook(p, "you");
  talkOpen(p, tree, () => (personLook(p, was === "you" ? null : was), tree.after && tree.after()));
}
// a choice in a talk that needs a thing you found, or a past of your own: tailIf("book", ["You are left-handed.", "hand"]), tailFrom("guard", "Guard", [...])
const tailIf = (know, o) => [
  o[0],
  o[1],
  o[2] || null,
  { need: typeof know === "function" ? know : () => [].concat(know).every(k => TAIL.run.know[k]), tag: o[3] },
];
const tailFrom = (from, tag, o) => [o[0], o[1], o[2] || null, { need: () => isFrom(from), tag }];
// walk somebody to a spot (or a room's id): along the floor as it is, doors and all. then(): when they are there
function tailWalk(id, x, z, pace = 1, then = null, yaw = null) {
  const p = PEOPLE.find(q => q.id === id && q.feet);
  if (!p) return false;
  if (typeof x === "string") { const R = TAIL.plan.rooms.find(q => q.id === x); if (!R) return false; [x, z] = [(R.x0 + R.x1) / 2, (R.z0 + R.z1) / 2]; } // prettier-ignore
  const f = (p.tailNav ||= { p, way: new Float32Array(128), ways: 0, wayI: 0 });
  let pts = [[x, z]];
  if (FOES.nav && FOES.nav.q) {
    if (!navWay(f, x, z)) return false;
    pts = [];
    for (let i = 0; i < f.ways; i += i + 3 < f.ways ? 3 : 1) pts.push([f.way[i * 2], f.way[i * 2 + 1]]);
  }
  delete SCENES.actors[id];
  p.sitting = false;
  actorRun(id, [["stand"], ["walk", pts, pace, yaw]], false, then);
  return true;
}
// a door or gate has changed: who walks must know
function tailNavAgain() {
  if (FOES.nav && PLACE.nav) navBuild();
}
// somebody goes home with you: they walk off towards the lock, and are aboard before you
function tailAboard(id, pace = 1.2) {
  const R = TAIL.plan && TAIL.plan.rooms.find(q => q.id === TAIL.plan.entry),
    p = PEOPLE.find(q => q.id === id && q.feet);
  if (!p) return;
  tailDone("aboard:" + id, true);
  const gone = () => { p.hidden = true; delete SCENES.actors[id]; }; // prettier-ignore
  const go = R && TAIL.run.deck === 0 ? tailWalk(id, (R.x0 + R.x1) / 2, (R.z0 + R.z1) / 2, pace, gone) : false;
  worldWhen(t => t > (go ? 9 : 3) && !TALK.on && len2(p.x - BODY.x, p.z - BODY.z) > 4 && !jobInView(p.x, p.z), gone);
}

// ---------- voices out of a recorder or a speaking box: one line after the other, from one spot ----------
const tailPlaying = id => TAILT.plays.some(q => q.id === id);
function tailPlay(id, at, lines, then, where = "on the recorder") {
  tailHush();
  TAILT.plays.push({ id, at, lines: [...lines], then, where, t: 0.35 });
}
function tailHush() {
  for (const b of HUD.bubbles) if (b.person && b.person.tape) b.t = 0;
  TAILT.plays.length = 0;
}
function tailPlaysTick(dt) {
  const q = TAILT.plays[0];
  if (!q || TALK.on) return;
  if ((q.t -= dt) > 0) return;
  if (!q.lines.length) return (TAILT.plays.shift(), q.then && q.then());
  const [name, voice, text] = q.lines.shift(),
    len = say({ name, voice, at: q.at, where: q.where, tape: true, id: "far:" + name }, text) || 0;
  noiseMake(q.at[0], q.at[2], 4.5, 0.12); // (who else is here hears it too)
  q.t = Math.max(len + 0.5, 1.1 + text.length * 0.05);
}

// ---------- the clock ----------
// a deck is ready to be walked
function tailTellBuilt(W) {
  TAILT.W = W;
  TAILT.chase = {};
  const T = tailTelling(W && W.run);
  if (T && T.D.ready) callSafe("tale", () => T.D.ready(T, W));
}
// who walks somewhere goes through doors, and does not come through them: they open as somebody of the tale comes near, and fall to behind them
function tailFolkDoors(dt, W) {
  if ((TAILT.doorT = (TAILT.doorT || 0) - dt) > 0) return;
  TAILT.doorT = 0.15;
  for (const p of PEOPLE) {
    if (!p.path || p.hidden || !p.feet || (p.id && p.id.startsWith("foe"))) continue;
    for (const id in W.doors) { const D = W.doors[id]; if (D.m && !D.lock && D.kind !== "crawl" && !D.m.want && len2(D.x - p.x, D.z - p.z) < 1.5) (doorSet(D.m, true), (D.folk = p)); } // prettier-ignore
  }
  for (const id in W.doors) { const D = W.doors[id], p = D.folk; if (p && (p.hidden || len2(D.x - p.x, D.z - p.z) > 2.4)) ((D.folk = null), len2(D.x - BODY.x, D.z - BODY.z) > 2 && doorSet(D.m, false)); } // prettier-ignore
}
function tailTellTick(dt, W) {
  TAILT.t += dt;
  if (W.navOk) tailFolkDoors(dt, W);
  if (TAIL_LAY.job || TAILT.deads.length) tailLayTick();
  tailPlaysTick(dt);
  const T = tailTelling();
  if (T && T.D.tick && !T.stopped) T.D.tick(dt, T, W);
}

// ---------- knots: small situations that combine (content/tail/knots.js). A plain wreck gets one tie: somebody you may meet on several wrecks, and something that was left in this one, which have to do with each other ----------
// folk: { trace, place, open, again, asks, deal, dish }; find: { beats: [first, heart], ends }; tie: { form, names, a, b, note, thing, ask, say, opts, both }. How to write one: NOTES-5.md, "Teller"
const TAIL_KNOTS = { folk: {}, finds: {}, ties: {} };
const addKnotFolk = (id, d) => (TAIL_KNOTS.folk[id] = Object.assign(d, { id }));
const addKnotFind = (id, d) => (TAIL_KNOTS.finds[id] = Object.assign(d, { id }));
// a tie is told as a tale is; it is only not in the list of the great ones (TAIL.tales["knot:folk+find"] finds it, Object.values does not)
function addKnotTie(folk, find, d) {
  const id = folk + "+" + find;
  TAIL_KNOTS.ties[id] = Object.assign(d, { id, folk, find });
  Object.defineProperty(TAIL.tales, "knot:" + id, { value: tailKnotTale(d), enumerable: false, configurable: true });
}
const tailKnotOf = run => (run && TAIL.tales[run.tale] && TAIL.tales[run.tale].knot) || null;
// what is kept of them: ties seen, whom you met (how often, what they were asked, what they say next time), when each find was last used, and what you decided
const tailKnotsKept = (K = tailKept()) => (K.knots ||= { seen: [], folk: {}, finds: {}, log: [] });
// something is decided: "tie" (between the two), "deal" (with the person) or "find" (with the thing). Once each
function tailKnotEnd(side, end) {
  const E = (TAIL.run.mind.ends ||= {});
  if (E[side]) return false;
  E[side] = end;
  tailEmit("told", { tale: TAIL.run.tale, end: side + ":" + end });
  return true;
}
// the talk with the one you may meet again: what you have not asked before, and what this ship has to do with them
function tailKnotTalk(T, d) {
  const P = TAIL_KNOTS.folk[d.folk], N = T.mind, had = N.had || {}, E = (N.ends ||= {}), asked = (N.asked ||= []), n = N.n || 0; // prettier-ignore
  const knows = () => T.know("heart") && T.know("thing");
  const ask = [
    [d.ask, "tie", () => T.learn("asked"), { need: () => knows() && !E.tie }],
    ...P.asks.filter(q => !(had.asked || []).includes(q[1])).map(q => [q[0], q[1], () => asked.includes(q[1]) || asked.push(q[1])]),
    ...(had.deal ? [] : [[P.deal[0], "deal", null, { need: () => !E.deal }]]),
    [P.bye, null],
  ];
  const nodes = {
    a: { say: [...P.open[Math.min(n, P.open.length - 1)], ...(had.next || [])], run: () => T.learn("folk"), opts: ask },
    b: { say: [P.again], opts: ask },
    tie: { say: d.say, opts: d.opts.map((o, i) => [o[0], "tie" + i, () => tailKnotEnd("tie", o[1]), o[4] ? { need: () => o[4](E) } : undefined]) },
    deal: { say: P.deal[1], opts: P.deal[2].map((o, i) => [o[0], "deal" + i, () => tailKnotEnd("deal", o[1])]) },
  }; // prettier-ignore
  d.opts.forEach((o, i) => (nodes["tie" + i] = { say: o[2], opts: ask }));
  P.deal[2].forEach((o, i) => (nodes["deal" + i] = { say: o[2], opts: ask }));
  for (const q of P.asks) nodes[q[1]] = { say: q[2], opts: ask };
  return { start: N["met:knot"] ? "b" : "a", nodes };
}
// a tie as a tale: its beats, its person, what you know of it
function tailKnotTale(d) {
  const P = TAIL_KNOTS.folk[d.folk], F = TAIL_KNOTS.finds[d.find], [first, heart] = F.beats; // prettier-ignore
  const beat = (id, b, o) => ({ id, room: b.room || ["side", "rest", "hall", "way"], size: b.size, floor: b.floor, ...o });
  return {
    id: "knot:" + d.id, knot: d, name: F.name, radio: d.radio || F.radio, truths: { [d.form]: {} }, want: { company: ["nobody", "strippers", "rival"] }, ends: {}, after: [],
    beats: [
      beat("first", first, { deck: 0, build: (L, T) => { first.build(L, T, d.form, d); L.see("first", ...first.at, tailVal(first.label, d), d.a); } }),
      beat("trace", P.trace, { deck: 0, spare: true, build: (L, T) => { P.trace.build(L, T); L.see("trace", ...P.trace.at, P.trace.label, () => P.trace.words[T.mind.n ? 1 : 0]); } }),
      beat("thing", d.thing, { deck: 9, spare: false, build: (L, T) => { d.thing.build(L, T); L.see("thing", ...d.thing.at, d.thing.label, d.thing.words); } }),
      beat("folk", P.place, { deck: 9, who: true, room: P.place.room || ["rest", "side", "hall", "heart", "set"], build: (L, T) => P.place.build(L, T) }),
      beat("heart", heart, { deck: 9, after: "first", room: heart.room || ["side", "rest", "hall", "goal", "heart"], build: (L, T) => {
        // (you look first; then, a moment later, you may do something about it)
        const E = () => (T.mind.ends ||= {}).find, D = F.ends, ready = () => T.know("heart") && !E() && TAILT.t - (L.toldAt || -9) > 1.6, [k1, k2] = Object.keys(D).filter(k => !D[k].only || D[k].only.includes(d.form)); // prettier-ignore
        heart.build(L, T, d.form, d);
        const act = k => { tailKnotEnd("find", k); hudTell(tailVal(D[k].say, d), 6); if (D[k].go) D[k].go(T, d); }; // prettier-ignore
        L.see("heart", ...heart.at, () => (ready() ? tailVal(D[k1].do, d) : heart.label), "", { use: {
          go: () => (ready() ? act(k1) : (T.know("heart") || (L.toldAt = TAILT.t), tailLearn("heart", d.b))),
          say2: () => (TALK.on || !k2 || !ready() ? "" : tailVal(D[k2].do, d)), go2: () => ready() && act(k2),
        } });
      } }),
    ],
    people: [{ id: "knot", who: d.folk, beat: "folk", ...P.place.pose, talk: T => tailKnotTalk(T, d) }],
    notes: [["first", d.notes[0]], ["heart", d.notes[1]], ["thing", d.notes[2]], [T => T.know("folk") && !T.know("asked"), `${FOLK[d.folk].name} is aboard.`], [T => T.know("heart") && T.know("thing") && T.know("folk") && !T.know("asked"), `I could ask ${FOLK[d.folk].name} about that.`], ["asked", d.both]],
    // (whom you know already knows you)
    open: T => { const had = tailKnotsKept().folk[d.folk]; Object.assign(T.mind, { n: had ? had.n : 0, had: had ? { asked: [...had.asked], deal: had.deal, next: had.next } : {}, ends: {}, asked: [] }); },
  }; // prettier-ignore
}
// which tie for this wreck: one you have not had, of people and things you have not met for the longest time. not: those already on the table
function tailKnotPick(hull, r, not = []) {
  const Q = tailKnotsKept(), now = tailKept().runs, all = Object.values(TAIL_KNOTS.ties), age = q => (q === undefined ? 60 : now - q); // prettier-ignore
  if (all.every(d => Q.seen.includes(d.id))) Q.seen = Q.seen.slice(-8);
  const fits = d => !(TAIL_KNOTS.finds[d.find].not || []).includes(hull) && !(d.not || []).includes(hull) && !not.some(id => id.split("+").some((q, i) => q === d.id.split("+")[i])); // prettier-ignore
  return all
    .filter(d => !Q.seen.includes(d.id) && fits(d))
    .map(d => [Math.min(age((Q.folk[d.folk] || {}).run), age(Q.finds[d.find])) + r() * 2.5, d.id])
    .sort((a, b) => b[0] - a[0])
    .map(v => v[1])[0] || null; // prettier-ignore
}
// you come home from a wreck with a tie: what you decided there is kept, and comes back later. If you found nothing of it, it may still come
function tailKnotKeep(run) {
  const d = tailKnotOf(run), M = run.mind || {}, E = M.ends || {}, k = run.know || {}, K = tailKept(), Q = tailKnotsKept(K); // prettier-ignore
  if (!d || !["first", "heart", "thing", "folk"].some(q => k[q])) return;
  Q.seen.push(d.id);
  Q.finds[d.find] = K.runs;
  if (k.folk) {
    const P = (Q.folk[d.folk] ||= { n: 0, asked: [], deal: "" }), o = d.opts.find(q => q[1] === E.tie), c = TAIL_KNOTS.folk[d.folk].deal[2].find(q => q[1] === E.deal); // prettier-ignore
    P.n++;
    P.run = K.runs;
    P.asked.push(...(M.asked || []).filter(q => !P.asked.includes(q)));
    if (E.deal) P.deal = E.deal;
    P.next = [...((o && o[3] && o[3].next) || []), ...((c && c[3] && c[3].next) || [])];
  }
  if (E.tie || E.deal || E.find) Q.log.push({ id: d.id, ends: E, run: K.runs, ship: run.ship, had: {} });
  Q.log = Q.log.slice(-14);
  run.end = E.tie || E.find || E.deal || "";
}
// what comes of them, as rows of `after`: { key, row, e }
function tailKnotAfter() {
  const out = [], Q = tailKnotsKept(); // prettier-ignore
  for (const e of Q.log) {
    const d = TAIL_KNOTS.ties[e.id];
    if (!d) continue;
    const from = [["tie", d.opts], ["deal", TAIL_KNOTS.folk[d.folk].deal[2]]].map(([side, L]) => [side, (L.find(o => o[1] === e.ends[side]) || [])[3]]); // prettier-ignore
    const f = TAIL_KNOTS.finds[d.find].ends[e.ends.find];
    if (f && !(Q.told ||= []).includes(d.find + e.ends.find + e.run) && !Q.told.some(q => q.startsWith(d.find + e.ends.find))) Q.told.push(d.find + e.ends.find + e.run); // (what comes of a thing in general is said once)
    if (f && Q.told.includes(d.find + e.ends.find + e.run)) from.push(["find", f.after]);
    for (const [side, c] of from) if (c) for (const [i, row] of [].concat(c.then || c).entries()) if (row.bett || row.letter || row.radio || row.guest || row.gift) out.push({ tale: "knot:" + e.id, e, key: "knot:" + e.id + side + i, row: { runs: row.letter ? 1 : 0, ...row, id: side + i } }); // prettier-ignore
  }
  return out;
}
