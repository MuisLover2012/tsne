// ===== 51-tail-plan: a dead ship as a plan: rooms, doors, locks and what lies where. Pure data, no drawing; runs in node by itself. Contract: 50-tail.js =====
// How a deck is made: the hull's shape lays out rooms (TAIL_SHAPES), the way in is hung on its west side, two ways are found between the way in and the goal: the long
// one you go, the short one back, shut from this side ("far"). Then locks on the long way, each with an opener before it and a second answer; then what lies where.
// Everything comes from the seed. TAILP counts how it went (for tools/tail.js)
const TAILP = { tries: 0, why: {} };
const TAIL_STEP = 0.5; // the grid of the plan, metres
// ---------- plain kinds of room: what a slot becomes when the hull has nothing of its own that fits. 52 furnishes them (tailPlainBuild) ----------
const TAIL_BASIC = {
  entry: { w: [4, 7], d: [4, 7], h: 2.8 },
  way: { w: [2, 60], d: [2, 60], h: 2.5 },
  side: { w: [3, 9], d: [3, 9], h: 2.6 },
  rest: { w: [3.5, 8], d: [3.5, 8], h: 2.6 },
  heart: { w: [6, 14], d: [6, 14], h: 4.2 },
  hall: { w: [6, 16], d: [6, 16], h: 4.6 },
  set: { w: [5, 14], d: [5, 14], h: 3.4 },
  goal: { w: [5, 13], d: [5, 13], h: 3.2 },
  duct: { w: [1.5, 40], d: [1.5, 40], h: 1.22 },
};
for (const role in TAIL_BASIC)
  Object.assign(TAIL_BASIC[role], {
    id: "plain-" + role,
    role,
    plain: true,
    most: 99,
    hulls: null,
    holds: role === "duct" ? [] : ["body", "log", "person", "kit", "thing", "aside", "beat"],
  });
// the kind of a room, whether of a hull or plain
const tailKind = id => TAIL.rooms[id] || TAIL_BASIC[id.replace("plain-", "")] || TAIL_BASIC.side;
// how high a room of this kind is
const tailKindHigh = (k, hull, r) =>
  k.role === "duct"
    ? 1.22
    : k.h
      ? Array.isArray(k.h)
        ? k.h[0] + (k.h[1] - k.h[0]) * r()
        : k.h
      : hull && hull.h
        ? hull.h[0] + (hull.h[1] - hull.h[0]) * r()
        : 2.8;
const tailHalf = v => Math.round(v * 2) / 2;

// ---------- the drawing board: rooms put next to each other on half metres. ax: which way the ship's length runs (0: x, 2: z). Its own sides: A before, B behind, L, R ----------
function tailPlanBoard(hullId, r, o = {}) {
  const hull = TAIL.hulls[hullId] || {},
    P = {
      hull,
      hullId,
      r,
      ax: o.ax ?? (r.odds(0.5) ? 0 : 2),
      rooms: [],
      links: [],
      used: {},
      need: [...(o.need || [])],
      goal: null,
      n: o.n || 12,
      reach: o.reach || 0,
    };
  P.sides = P.ax ? { A: "N", B: "S", L: "W", R: "E" } : { A: "W", B: "E", L: "N", R: "S" };
  // does the rectangle keep half a metre from all others (but `but`)
  P.free = (x0, z0, x1, z1, but) =>
    P.rooms.every(q => q === but || x0 >= q.x1 + 0.499 || x1 <= q.x0 - 0.499 || z0 >= q.z1 + 0.499 || z1 <= q.z0 - 0.499);
  // the kinds that may stand in a slot of this role, those that are asked for first; a hull's own before the plain ones
  P.kinds = role => {
    const own = Object.values(TAIL.rooms).filter(
        k => k.role === role && (!k.hulls || k.hulls.includes(hullId)) && (P.used[k.id] || 0) < (k.most || 1),
      ),
      asked = own.filter(k => P.need.includes(k.id)),
      rest = r.mix(own.filter(k => !asked.includes(k)));
    rest.sort((a, b) => (P.used[a.id] || 0) - (P.used[b.id] || 0)); // (what stands here already comes last)
    return [...asked, ...rest, TAIL_BASIC[role] || TAIL_BASIC.side];
  };
  // a room of a role, w by d: the kind that fits. pick: a kind already chosen
  P.add = (role, x0, z0, w, d, pick) => {
    if (!P.free(x0, z0, x0 + w, z0 + d)) return null;
    const fits = q => (k => w >= k.w[0] - 0.01 && w <= k.w[1] + 0.01 && d >= k.d[0] - 0.01 && d <= k.d[1] + 0.01)(q.slot || q), // (slot: the sizes a kind can do with when the plan says how big; w and d are what it likes)
      k = pick || P.kinds(role).find(fits) || TAIL_BASIC[role] || TAIL_BASIC.side,
      q = { id: P.rooms.length, kind: k.id, role, x0, z0, x1: x0 + w, z1: z0 + d, h: 0, tags: [], put: [] };
    q.h = role === "duct" ? 1.22 : Math.round(Math.max(2.3, tailKindHigh(k, hull, r)) * 10) / 10;
    P.used[k.id] = (P.used[k.id] || 0) + 1;
    P.rooms.push(q);
    return q;
  };
  // a size for a kind: [w, d], cut to [least, most] of o along x and z
  P.size = (k, o = {}) => {
    const one = (l, m) => {
      const a = Math.max(l[0], m ? m[0] : 0),
        b = Math.min(l[1], m ? m[1] : 99);
      return a > b + 0.01 ? null : tailHalf(a + (b - a) * Math.min(1, r() * 1.15));
    };
    const plain =
        k.plain && !o.w && !o.d
          ? { heart: [7, 11], hall: [7, 12], side: [3.5, 7], way: [2.5, 8], set: [5, 9], goal: [6, 10] }[k.role]
          : null,
      w = one((o.w && k.slot ? k.slot : k).w, o.w || plain),
      d = one((o.d && k.slot ? k.slot : k).d, o.d || plain);
    return w && d ? [w, d] : null;
  };
  // a new room of `role` against side of room q ("L", "R", "A", "B" or a compass side). o: { u: 0..1 where along it, w, d: limits, link: kind of door or false, tight: touch as many rooms as it can }
  P.beside = (q, side, role, o = {}) => {
    const s = P.sides[side] || side,
      along = s === "N" || s === "S";
    for (const k of P.kinds(role).slice(0, 7)) {
      const size = P.size(k, o);
      if (!size) continue;
      const [w, d] = size,
        len = along ? w : d,
        lo = (along ? q.x0 : q.z0) - len + 2.5,
        hi = (along ? q.x1 : q.z1) - 2.5,
        spots = [];
      if (hi < lo - 0.01) continue;
      for (let i = 0; i < 7; i++) {
        const t = tailHalf(lerpT(lo, hi, o.u !== undefined && !i ? o.u : r())),
          x0 = along ? t : s === "W" ? q.x0 - 0.5 - w : q.x1 + 0.5,
          z0 = along ? (s === "N" ? q.z0 - 0.5 - d : q.z1 + 0.5) : t;
        if (P.free(x0, z0, x0 + w, z0 + d)) spots.push([x0, z0, o.tight ? P.touches(x0, z0, x0 + w, z0 + d) : 0]);
      }
      if (!spots.length) continue;
      spots.sort((a, b) => b[2] - a[2]);
      const n = P.add(role, spots[0][0], spots[0][1], w, d, k);
      if (o.link !== false && n) P.link(q, n, o.link);
      return n;
    }
    return null;
  };
  // how many rooms would share enough wall with this rectangle for a door
  P.touches = (x0, z0, x1, z1) => P.rooms.filter(q => tailShared({ x0, z0, x1, z1 }, q)).length;
  // a row of rooms along a side of room or stretch [a, b]: line is where their near walls stand. roles: list, taken in turn. Returns them
  P.row = (side, line, a, b, roles, o = {}) => {
    const s = P.sides[side] || side,
      along = s === "N" || s === "S",
      out = [];
    let u = a;
    for (const role of roles) {
      const limit = Math.min(o.most || 99, b - u);
      if (limit < 3) break;
      const deep = o.deep || undefined,
        ks = P.kinds(role).slice(0, 6);
      let n = null;
      for (const k of ks) {
        const size = P.size(k, along ? { w: [o.least || 3, limit], d: deep } : { d: [o.least || 3, limit], w: deep });
        if (!size) continue;
        const [w, d] = size,
          x0 = along ? u : s === "W" ? line - w : line,
          z0 = along ? (s === "N" ? line - d : line) : u;
        if ((n = P.free(x0, z0, x0 + w, z0 + d) && P.add(role, x0, z0, w, d, k))) break;
      }
      if (!n) {
        u += 2;
        continue;
      }
      out.push(n);
      u = (along ? n.x1 : n.z1) + 0.5 + (r.odds(o.gap || 0) ? r.int(1, 4) : 0);
    }
    return out;
  };
  // join two rooms that stand wall to wall. kind: "door", "arch", "gate"...; false when they don't
  P.link = (a, b, kind) => {
    if (!a || !b || a === b || P.links.some(l => (l.a === a && l.b === b) || (l.a === b && l.b === a))) return null;
    const s = tailShared(a, b, kind === "crawl" ? 1.8 : 2);
    if (!s) return null;
    const l = { a, b, kind: kind || "door", ax: s.ax, line: s.line, lo: s.lo, hi: s.hi };
    P.links.push(l);
    return l;
  };
  // join all neighbours in a list, each with chance p
  P.chain = (list, kind, p = 1) => list.forEach((q, i) => i && r.odds(p) && P.link(list[i - 1], q, kind));
  // a passage (or a crawlway) between two rooms that do not touch: straight, or with one corner. Returns its rooms, or null
  P.tunnel = (a, b, w = 2, o = {}) => {
    const role = o.role || "way",
      ways = [];
    const strip = (x0, z0, x1, z1) =>
        x1 - x0 >= w - 0.01 && z1 - z0 >= w - 0.01 && P.free(x0, z0, x1, z1) ? [x0, z0, x1, z1] : null,
      most = o.most || 16;
    for (const [p, q] of [
      [a, b],
      [b, a],
    ]) {
      // prettier-ignore
      // straight, p west or north of q
      const lo = Math.max(p.z0, q.z0), hi = Math.min(p.z1, q.z1), lu = Math.max(p.x0, q.x0), hu = Math.min(p.x1, q.x1); // prettier-ignore
      if (q.x0 - p.x1 >= 2 && q.x0 - p.x1 < most) for (let z = lo; z + w <= hi + 0.01; z += 0.5) { const s = strip(p.x1 + 0.5, z, q.x0 - 0.5, z + w); if (s) ways.push([s]); } // prettier-ignore
      if (q.z0 - p.z1 >= 2 && q.z0 - p.z1 < most) for (let x = lu; x + w <= hu + 0.01; x += 0.5) { const s = strip(x, p.z1 + 0.5, x + w, q.z0 - 0.5); if (s) ways.push([s]); } // prettier-ignore
      // one corner: out of p east or west, then north or south into q
      for (const e of [1, -1])
        for (const f of [1, -1])
          for (let z = p.z0; z + w <= p.z1 + 0.01; z += 1)
            for (let x = q.x0; x + w <= q.x1 + 0.01; x += 1) {
              const s1 = e > 0 ? [p.x1 + 0.5, z, x + w, z + w] : [x, z, p.x0 - 0.5, z + w],
                s2 = f > 0 ? [x, z + w + 0.5, x + w, q.z0 - 0.5] : [x, q.z1 + 0.5, x + w, z - 0.5];
              if (s1[2] - s1[0] < w || s2[3] - s2[1] < 1 || s1[2] - s1[0] + s2[3] - s2[1] > most) continue;
              if (P.free(...s1) && P.free(...s2)) ways.push([s1, s2]);
            }
    }
    if (!ways.length) return null;
    const size = v => v.reduce((n, s) => n + s[2] - s[0] + s[3] - s[1], 0) + v.length * 2;
    ways.sort((p, q) => size(p) - size(q));
    const list = r
      .pick(ways.slice(0, 3))
      .map(s => P.add(role, s[0], s[1], s[2] - s[0], s[3] - s[1], role === "duct" ? TAIL_BASIC.duct : undefined));
    if (list.some(q => !q)) return null;
    const kind = o.link || (role === "duct" ? "crawl" : "door"),
      all = [a, ...list, b];
    // (which end touches a?)
    if (list.length > 1 && !tailShared(a, list[0], 1.4)) (list.reverse(), all.splice(1, 2, ...list));
    for (let i = 1; i < all.length; i++)
      if (
        !P.link(
          all[i - 1],
          all[i],
          list.includes(all[i - 1]) && list.includes(all[i]) ? (role === "duct" ? "duct" : "arch") : kind,
        )
      )
        return null;
    return list;
  };
  return P;
}
const lerpT = (a, b, t) => a + (b - a) * t;
// the wall two rooms share: { ax, line, lo, hi } or null when it is shorter than `least`
function tailShared(a, b, least = 2) {
  const x = [Math.max(a.x0, b.x0), Math.min(a.x1, b.x1)],
    z = [Math.max(a.z0, b.z0), Math.min(a.z1, b.z1)];
  if (x[1] - x[0] >= least - 0.01 && (Math.abs(b.z0 - a.z1 - 0.5) < 0.01 || Math.abs(a.z0 - b.z1 - 0.5) < 0.01))
    return { ax: 0, line: Math.max(a.z0, b.z0) - 0.25, lo: x[0], hi: x[1] };
  if (z[1] - z[0] >= least - 0.01 && (Math.abs(b.x0 - a.x1 - 0.5) < 0.01 || Math.abs(a.x0 - b.x1 - 0.5) < 0.01))
    return { ax: 2, line: Math.max(a.x0, b.x0) - 0.25, lo: z[0], hi: z[1] };
  return null;
}

// ---------- the six shapes. Each puts rooms on the board, joins them, and says which ones may be the goal (P.goals, best first) ----------
const TAIL_SHAPES = {
  // one long spine, great holds left and right, something at each end. One piece of the spine may be a hold that you must cross
  spine(P, r) {
    const n = r.int(3, 4), wide = r.pick([2.5, 3, 3]), cross = r.odds(0.45) ? r.int(1, n - 1) : -1, bits = []; // prettier-ignore
    let u = 0;
    for (let i = 0; i < n; i++) {
      const len = r.int(6, 10);
      let q = null;
      if (i === cross) {
        const k = P.kinds("hall").map(k => [k, P.size(k)]).find(v => v[1]), [w, d] = k[1], deep = P.ax ? w : d, off = tailHalf((deep - wide) * (0.2 + 0.6 * r())); // prettier-ignore
        q = P.ax ? P.add("hall", -off, u, w, d, k[0]) : P.add("hall", u, -off, w, d, k[0]);
      } else q = P.ax ? P.add("way", 0, u, wide, len) : P.add("way", u, 0, len, wide);
      bits.push(q);
      u = (P.ax ? q.z1 : q.x1) + 0.5;
    }
    bits.forEach((q, i) => i && P.link(bits[i - 1], q, r.odds(0.55) ? "arch" : "door"));
    const far = P.beside(bits[n - 1], "B", "goal", { u: 0.5 }),
      near = P.beside(bits[0], "A", r.pick(["set", "heart", "set"]), { u: 0.5 }),
      rows = [];
    for (const [side, line] of [
      ["L", -0.5],
      ["R", wide + 0.5],
    ]) {
      // prettier-ignore
      const roles = r.mix(["hall", "heart", r.pick(["side", "rest"]), r.pick(["side", "hall"])]),
        got = P.row(side, line, r.int(0, 3), u - 0.5, roles, { gap: 0.25 });
      rows.push(got);
      for (const q of got) {
        const ways = bits.filter(b => tailShared(b, q));
        if (ways.length) P.link(r.pick(ways), q, q.role === "hall" ? r.pick(["arch", "door", "door"]) : "door");
      }
      P.chain(got, "door", 0.8);
      if (got[0] && near && r.odds(0.6)) P.link(near, got[0]);
      if (got.length && far && r.odds(0.6)) P.link(got[got.length - 1], far);
    }
    // small rooms on the outside of the holds
    for (const q of r.mix(rows.flat()))
      if (P.rooms.length < P.n && (q.role === "hall" || q.role === "heart"))
        P.beside(q, rows[0].includes(q) ? "L" : "R", r.pick(["side", "rest", "side"]), { tight: true });
    P.goals = [far, near].filter(Boolean);
    P.front = bits.filter((q, i) => q.role === "way").concat(rows.flat());
  },
  // a wheel hall in the middle, a ring round it, rooms on the outside of the ring
  ring(P, r) {
    const kc = P.kinds("set").concat(P.kinds("heart")).map(k => [k, P.size(k, { w: [7, 14], d: [7, 14] })]).find(v => v[1]) || [TAIL_BASIC.set, [9, 9]], // prettier-ignore
      [w, d] = kc[1], c = P.add(kc[0].role || "set", 0, 0, w, d, kc[0]), W = ["N", "E", "S", "W"].map(() => (r.odds(0.22) ? r.pick([4.5, 5]) : r.pick([2, 2.5, 2.5, 3]))), [n, e, s, o] = W, cw = r.odds(0.5), ring = []; // prettier-ignore
    // four stretches, each with one corner, so they chase each other round (either way round)
    const rects = cw ? [[-0.5 - o, -0.5 - n, w, -0.5], [w + 0.5, -0.5 - n, w + 0.5 + e, d], [0, d + 0.5, w + 0.5 + e, d + 0.5 + s], [-0.5 - o, 0, -0.5, d + 0.5 + s]] : [[0, -0.5 - n, w + 0.5 + e, -0.5], [w + 0.5, 0, w + 0.5 + e, d + 0.5 + s], [-0.5 - o, d + 0.5, w, d + 0.5 + s], [-0.5 - o, -0.5 - n, -0.5, d]]; // prettier-ignore
    rects.forEach((q, i) => ring.push(P.add(W[i] > 4 ? "side" : "way", q[0], q[1], q[2] - q[0], q[3] - q[1])));
    ring.forEach((q, i) => P.link(q, ring[(i + 1) % 4], r.odds(0.45) ? "arch" : "door"));
    for (const i of r.mix([0, 1, 2, 3]).slice(0, r.int(1, 2))) P.link(c, ring[i], "door");
    const outer = ["N", "E", "S", "W"].map((side, i) => {
      const q = ring[i], along = side === "N" || side === "S", roles = r.mix(["side", "side", "rest", "heart", "hall"]).slice(0, r.int(1, 3)), a = along ? q.x0 : q.z0, b = along ? q.x1 : q.z1; // prettier-ignore
      const got = P.row(
        side,
        { N: q.z0 - 0.5, S: q.z1 + 0.5, W: q.x0 - 0.5, E: q.x1 + 0.5 }[side],
        a - r.int(0, 3),
        b + 4,
        roles,
        { gap: 0.2 },
      );
      for (const g of got) P.link(q, g, "door");
      P.chain(got, "door", 0.55);
      return got;
    });
    const i = r.int(0, 3), goal = r.odds(0.4) ? c : P.beside(ring[i], ["N", "E", "S", "W"][i], "goal"); // prettier-ignore
    for (const q of r.mix(P.rooms))
      if (P.rooms.length < P.n - 1 && q !== c && !ring.includes(q))
        P.beside(q, r.pick(["N", "S", "E", "W"]), "side", { tight: true });
    P.tunnelsLeft = 1;
    P.goals = [goal, ...r.mix(outer.flat())].filter(Boolean);
    P.front = ring.concat(outer.flat());
  },
  // long halls one after another, turning now and then; cells in rows at their sides; a low passage behind that comes out again
  halls(P, r) {
    const n = r.int(3, 4), list = [], bend = r.odds(0.6) ? r.int(1, n - 1) : -1; // prettier-ignore
    let last = null, way = "B"; // prettier-ignore
    for (let i = 0; i < n; i++) {
      const role = i === n - 1 ? "goal" : i === 1 ? "heart" : "hall";
      if (i === bend) way = r.pick(["L", "R"]);
      else if (i > bend && bend >= 0 && r.odds(0.5)) way = "B";
      const long = way === "B" ? !!P.ax : !P.ax, // (long the way you walk it)
        lim = role === "goal" ? {} : long ? { w: [5, 9], d: [8, 14] } : { w: [8, 14], d: [5, 9] };
      if (!last) {
        const k = P.kinds(role).map(k => [k, P.size(k, lim) || P.size(k)]).find(v => v[1]); // prettier-ignore
        last = P.add(role, 0, 0, ...k[1], k[0]);
      } else {
        let from = last;
        if (r.odds(0.5)) {
          const small = long ? { w: [2.5, 5], d: [2, 3] } : { w: [2, 3], d: [2.5, 5] },
            q = P.beside(last, way, "way", { ...small, link: "arch", u: 0.5 });
          if (q) from = q;
        }
        const q =
          P.beside(from, way, role, { ...lim, link: r.odds(0.4) ? "arch" : "door", u: 0.2 + 0.6 * r() }) ||
          P.beside(from, way, role, {}) ||
          P.beside(last, r.pick(["L", "R", "B"]), role, {});
        if (!q) break;
        last = q;
      }
      list.push(last);
    }
    // the cells: small rooms in rows along the halls
    const cells = [];
    for (const q of list)
      for (const side of r.mix(["N", "S", "E", "W"]).slice(0, 2)) {
        if (P.rooms.length >= P.n + 1) break;
        const along = side === "N" || side === "S",
          got = P.row(
            side,
            { N: q.z0 - 0.5, S: q.z1 + 0.5, W: q.x0 - 0.5, E: q.x1 + 0.5 }[side],
            (along ? q.x0 : q.z0) + r.int(0, 1),
            along ? q.x1 : q.z1,
            [r.pick(["side", "side", "rest"]), "side", "side"].slice(0, r.int(1, 3)),
            { most: 5, deep: [3, 6] },
          );
        for (const g of got) P.link(q, g, "door");
        P.chain(got, "door", 0.4);
        cells.push(...got);
      }
    // cells that stand between two halls join them
    for (const c of cells) for (const q of list) if (r.odds(0.7)) P.link(c, q, "door");
    P.goals = [list[list.length - 1], ...cells];
    P.front = list.slice(0, 2).concat(cells);
    P.tunnelsLeft = 2;
    P.halls = list;
  },
  // rooms of every size grown onto each other, many small loops, hardly a passage
  winding(P, r) {
    const k = P.kinds("heart").map(k => [k, P.size(k)]).find(v => v[1]), first = P.add("heart", 0, 0, ...k[1], k[0]), roles = r.mix(["side", "side", "side", "hall", "rest", "set", "way", "side", "side", "heart", "way", "rest"]); // prettier-ignore
    let guard = 0, line = first; // prettier-ignore
    const lean = r.pick(["N", "S", "E", "W"]); // (it creeps one way more than the others)
    while (P.rooms.length < P.n && roles.length && guard++ < 60) {
      const role = roles[0],
        from = r.odds(0.45) ? line : r.pick(P.rooms),
        q = P.beside(from, r.odds(0.35) ? lean : r.pick(["N", "S", "E", "W"]), role, {
          tight: true,
          link: r.odds(0.3) ? "arch" : "door",
          ...(role === "way" ? (r.odds(0.5) ? { w: [2, 3], d: [4, 8] } : { w: [4, 8], d: [2, 3] }) : {}),
        });
      if (!q) continue;
      roles.shift();
      line = q;
    }
    const goal =
      P.beside(r.pick(P.rooms.slice(-4)), lean, "goal", { tight: true }) ||
      P.beside(first, r.pick(["N", "S", "E", "W"]), "goal", { tight: true });
    for (const a of P.rooms)
      for (const b of P.rooms) if (a.id < b.id && r.odds(0.8)) P.link(a, b, r.odds(0.25) ? "arch" : "door");
    P.goals = [goal, ...r.mix(P.rooms)].filter(Boolean);
    P.front = P.rooms.filter(q => q !== goal);
    P.tunnelsLeft = 1;
  },
  // a wide middle way with gates across it, the same rooms left and right, a head at its end, guards' walks along the flanks
  mirror(P, r) {
    const n = r.int(2, 3), wide = r.pick([3, 3.5, 4]), bits = [], pairs = [], S = (u0, v0, u1, v1) => (P.ax ? [v0, u0, v1 - v0, u1 - u0] : [u0, v0, u1 - u0, v1 - v0]); // prettier-ignore
    let u = 0, edge = [0, wide]; // prettier-ignore
    const walkL = r.odds(0.75), walkR = !walkL || r.odds(0.45), deep = r.pick([4, 4.5, 5, 6]); // prettier-ignore
    for (let i = 0; i < n; i++) {
      const cells = r.odds(0.5) ? 2 : 1, len = cells === 2 ? r.int(7, 10) : r.int(5, 7), role = cells === 2 ? "side" : r.pick(["side", "rest", "side"]); // prettier-ignore
      bits.push(P.add("way", ...S(u, 0, u + len, wide)));
      for (let c = 0; c < cells; c++) {
        const a = u + (c * (len + 0.5)) / cells, b = a + (len + 0.5) / cells - 0.5, ua = tailHalf(a), ub = tailHalf(b); // prettier-ignore
        const L = P.add(role, ...S(ua, -0.5 - deep, ub, -0.5)), R = P.add(role, ...S(ua, wide + 0.5, ub, wide + 0.5 + deep)); // prettier-ignore
        (P.link(bits[i], L, r.odds(0.35) ? "gate" : "door"), P.link(bits[i], R, r.odds(0.35) ? "gate" : "door"));
        pairs.push([L, R]);
      }
      u += len + 0.5;
    }
    P.chain(bits, "gate");
    // neighbours in a flank, the same on both sides
    for (let i = 1; i < pairs.length; i++)
      if (r.odds(0.5)) (P.link(pairs[i - 1][0], pairs[i][0], "door"), P.link(pairs[i - 1][1], pairs[i][1], "door"));
    const end = u - 0.5,
      head = P.beside(bits[n - 1], "B", "goal", { u: 0.5 }),
      foot = P.beside(bits[0], "A", r.pick(["set", "heart"]), { u: 0.5 });
    if (head) head.tags.push("head");
    for (const [on, v0, v1, k] of [
      [walkL, -1 - deep - 2.5, -1 - deep, 0],
      [walkR, wide + 1 + deep, wide + 1 + deep + 2.5, 1],
    ]) {
      // prettier-ignore
      if (!on) continue;
      const q = P.add("way", ...S(0, v0, end, v1));
      if (!q) continue;
      const row = pairs.map(p => p[k]),
        pick = [row[0], row[row.length - 1], ...r.mix(row.slice(1, -1)).slice(0, 1)];
      for (const c of new Set(pick)) P.link(q, c, r.odds(0.3) ? "gate" : "door");
      for (const c of [head, foot]) if (c) P.link(q, c, "gate");
      edge = [Math.min(edge[0], v0), Math.max(edge[1], v1)];
    }
    if (P.rooms.length < P.n && foot) P.beside(foot, r.pick(["L", "R", "A"]), "side");
    if (P.rooms.length < P.n && head) P.beside(head, r.pick(["L", "R", "B"]), r.pick(["side", "heart"]));
    P.goals = (r.odds(0.25) && foot ? [foot, head] : [head, foot]).filter(Boolean);
    P.front = bits.concat(pairs.flat(), foot || [], head || []);
    P.tunnelsLeft = 1;
  },
  // a hub, arms out of it, and rooms between the arms that make a ring
  hub(P, r) {
    const kc = P.kinds("hall").concat(P.kinds("heart")).map(k => [k, P.size(k, { w: [9, 14], d: [9, 14] })]).find(v => v[1]) || [TAIL_BASIC.hall, [11, 11]], // prettier-ignore
      [w, d] = kc[1], c = P.add(kc[0].role, 0, 0, w, d, kc[0]), arms = {}, sides = r.mix(["N", "E", "S", "W"]).slice(0, r.odds(0.6) ? 4 : 3), heads = [], roles = r.mix(["goal", "heart", "set", r.pick(["rest", "side", "hall"])]); // prettier-ignore
    c.tags.push("hub");
    for (const s of sides) {
      const along = s === "N" || s === "S", len = r.int(5, 8), wide = r.pick([2.5, 3]), t = tailHalf(((along ? w : d) - wide) * (0.35 + 0.3 * r())); // prettier-ignore
      const q = along
        ? P.add("way", t, s === "N" ? -0.5 - len : d + 0.5, wide, len)
        : P.add("way", s === "W" ? -0.5 - len : w + 0.5, t, len, wide);
      P.link(c, q, r.odds(0.6) ? "arch" : "door");
      arms[s] = q;
    }
    // between two arms: one room against each, joined at the corner
    for (const [a, b] of [
      ["N", "E"],
      ["E", "S"],
      ["S", "W"],
      ["W", "N"],
    ]) {
      // prettier-ignore
      if (!arms[a] || !arms[b] || r.odds(0.12)) continue;
      const v = arms[a].role && (a === "N" || a === "S") ? arms[a] : arms[b], h = v === arms[a] ? arms[b] : arms[a], north = v === arms.N, east = h === arms.E; // prettier-ignore
      const dv = r.pick([3.5, 4, 5]), x0 = east ? v.x1 + 0.5 : h.x0, x1 = east ? h.x1 : v.x0 - 0.5, z0 = north ? -0.5 - Math.min(dv + 0.5, v.z1 - v.z0) : d + 0.5, z1 = north ? -0.5 : d + 0.5 + Math.min(dv + 0.5, v.z1 - v.z0); // prettier-ignore
      const one = P.add(r.pick(["side", "side", "rest", "way"]), x0, z0, x1 - x0, z1 - z0),
        a0 = east ? w + 0.5 : h.x0, a1 = east ? h.x1 : -0.5, b0 = north ? 0 : h.z1 + 0.5, b1 = north ? h.z0 - 0.5 : d; // prettier-ignore
      const two = b1 - b0 >= 2.5 && a1 - a0 >= 3 ? P.add("side", a0, b0, a1 - a0, b1 - b0) : null;
      if (one) P.link(v, one, "door");
      if (two) (P.link(h, two, "door"), one && P.link(one, two, "door"));
      if (one && r.odds(0.25)) P.link(c, one, "door");
    }
    sides.forEach((s, i) => {
      const q = P.beside(arms[s], s, roles[i], { u: 0.5 });
      if (q) heads.push(q);
    });
    for (const q of heads) for (const p of P.rooms) if (p !== q && !heads.includes(p) && r.odds(0.5)) P.link(q, p, "door");
    P.goals = [...heads].sort((p, q) => (q.role === "goal") - (p.role === "goal"));
    P.front = P.rooms.filter(q => q !== c);
    P.tunnelsLeft = 1;
  },
};

// ---------- ways through it ----------
// how many doors from room `from` to every other: a list by room id (99: no way). skip(link): this one is shut
function tailFar(P, from, skip) {
  const far = P.rooms.map(() => 99),
    q = [from];
  far[from.id] = 0;
  for (let i = 0; i < q.length; i++)
    for (const l of P.links) {
      if (l.gone || (l.a !== q[i] && l.b !== q[i]) || (skip && skip(l, q[i]))) continue;
      const n = l.a === q[i] ? l.b : l.a;
      if (far[n.id] === 99) ((far[n.id] = far[q[i].id] + 1), q.push(n));
    }
  return far;
}
// a way from a to b as links in order, by chance one of the short ones. not: rooms it may not touch
function tailWayTo(P, a, b, not = [], wild = 0) {
  const cost = P.rooms.map(() => 1e9), from = [], todo = new Set([a]); // prettier-ignore
  cost[a.id] = 0;
  while (todo.size) {
    let q = null;
    for (const c of todo) if (!q || cost[c.id] < cost[q.id]) q = c;
    todo.delete(q);
    if (q === b) break;
    for (const l of P.links) {
      if (l.gone || (l.a !== q && l.b !== q)) continue;
      const n = l.a === q ? l.b : l.a,
        c = cost[q.id] + 1 + (l.wild ||= 1 + P.r()) * wild;
      if (not.includes(n) || c >= cost[n.id]) continue;
      cost[n.id] = c;
      from[n.id] = l;
      todo.add(n);
    }
  }
  if (cost[b.id] >= 1e9) return null;
  const out = [];
  for (let q = b; q !== a; ) {
    const l = from[q.id];
    out.unshift(l);
    q = l.a === q ? l.b : l.a;
  }
  return out;
}
// the rooms along a way that begins at a
function tailWayRooms(a, way) {
  const out = [a];
  for (const l of way) out.push(l.a === out[out.length - 1] ? l.b : l.a);
  return out;
}
// two ways from a to b that share no room but the ends: [long, short] or null
function tailTwoWays(P, a, b) {
  let best = null;
  for (let i = 0; i < 14; i++) {
    for (const l of P.links) l.wild = 1 + P.r() * 3;
    const p = tailWayTo(P, a, b, [], i / 4);
    if (!p) return null;
    const q = tailWayTo(P, a, b, tailWayRooms(a, p).slice(1, -1), i / 4);
    if (!q || p === q || (p.length === 1 && q.length === 1)) continue;
    const pair = p.length >= q.length ? [p, q] : [q, p];
    if (!best || pair[0].length > best[0].length + (P.r() < 0.4 ? 1 : 0)) best = pair;
  }
  return best;
}

// ---------- the way in, the way out ----------
// the room you come in by, on the west side of some room far from the goal. The lock stands outside it. mirrors everything if there is no place on this side
function tailWayIn(P, goal) {
  const r = P.r;
  for (let turn = 0; turn < 2; turn++) {
    const far = tailFar(P, goal),
      list = (P.front || P.rooms)
        .filter(q => q !== goal && far[q.id] < 99 && far[q.id] >= 2)
        .map(q => [far[q.id] + (r() - 0.5) * 4, q])
        .sort((a, b) => b[0] - a[0])
        .map(v => v[1]);
    for (const q of list) {
      const ks = P.kinds("entry").slice(0, 5);
      for (const k of ks) {
        const size = P.size(k, k.plain ? { w: [4, 6], d: [4, 6] } : {});
        if (!size) continue;
        const [w, d] = size;
        for (let t = 0; t < 5; t++) {
          const x0 = q.x0 - 0.5 - w,
            z0 = tailHalf(lerpT(q.z0 - d + 2.5, q.z1 - 2.5, r())),
            zd = tailHalf(z0 + d / 2 + (d >= 5 ? r.pick([-0.5, 0, 0.5]) : 0));
          if (!P.free(x0, z0, x0 + w, z0 + d) || !P.free(x0 - 4.5, zd - 2, x0 - 0.5, zd + 2)) continue;
          const n = P.add("entry", x0, z0, w, d, k);
          P.link(n, q, "door");
          n.gate = zd;
          P.held = [x0 - 4.5, zd - 2, x0 - 0.5, zd + 2];
          const free0 = P.free;
          P.free = (a, b, c, e, but) =>
            free0(a, b, c, e, but) && (a >= P.held[2] || c <= P.held[0] || b >= P.held[3] || e <= P.held[1]);
          return n;
        }
      }
    }
    tailFlip(P, "x");
  }
  return null;
}
// the lift down to the next deck, on the east side of the goal (or of a small way beside it). Gives { room, x, z }: where its west wall stands, its middle
function tailWayOn(P, goal) {
  const at = q => {
    for (const k of P.r.mix([0.5, 0.25, 0.75, 0.1, 0.9])) {
      const z = tailHalf(lerpT(q.z0 + 1, q.z1 - 1, k));
      if (
        P.free(q.x1 + 0.5, z - 2, q.x1 + 4.5, z + 2) &&
        P.links.every(
          l =>
            l.gone ||
            l.ax !== 2 ||
            Math.abs(l.line - q.x1 - 0.25) > 0.1 ||
            Math.abs((l.lo + l.hi) / 2 - z) > (l.hi - l.lo) / 2 + 1.5,
        )
      )
        return { room: q, x: q.x1 + 0.5, z };
    }
  };
  let got = at(goal);
  for (const s of got ? [] : P.r.mix(["N", "S", "E"])) {
    const q = P.beside(goal, s, "way", { w: [2.5, 4], d: [2.5, 4], link: "arch" });
    if (q && (got = at(q))) break;
  }
  return got;
}
// everything the other way round along x or z
function tailFlip(P, ax) {
  for (const q of P.rooms) {
    if (ax === "x") [q.x0, q.x1] = [-q.x1, -q.x0];
    else [q.z0, q.z1] = [-q.z1, -q.z0];
  }
  for (const l of P.links) {
    if ((ax === "x") === (l.ax === 2)) l.line = -l.line;
    else [l.lo, l.hi] = [-l.hi, -l.lo];
  }
}

// ---------- the locks ----------
// a shut door that opens only from beyond it, near the way in, on the short way; then what would cut the long way short is taken out
function tailFarLock(P, start, goal, long, short, entry) {
  const far = short[Math.min(short.length - 1, short.length > 3 ? P.r.int(0, 1) : 0)];
  far.lock = { by: "far", other: "rig" };
  far.near = tailWayRooms(start, short)[short.indexOf(far)];
  if (far.kind === "arch") far.kind = "door";
  const main = new Set(long),
    keep = new Set([...long, ...short]),
    shut = l => l === far,
    want = Math.max(4, long.length - 1);
  for (const l of P.r.mix(P.links)) {
    if (tailFar(P, entry, shut)[goal.id] >= want) break;
    if (keep.has(l)) continue;
    // (is it on a way that is too short?)
    const was = tailFar(P, entry, shut)[goal.id];
    l.gone = true;
    if (tailFar(P, entry, shut)[goal.id] <= was) l.gone = P.r.odds(0) ? true : false;
  }
  // (one by one is not always enough: then all that is left over goes, and comes back where it does no harm)
  if (tailFar(P, entry, shut)[goal.id] < want) {
    const rest = P.links.filter(l => !keep.has(l) && !l.gone);
    rest.forEach(l => (l.gone = true));
    for (const l of P.r.mix(rest)) {
      l.gone = false;
      if (tailFar(P, entry, shut)[goal.id] < want) l.gone = true;
    }
  }
  for (const l of main) l.main = true;
  return tailFar(P, entry, shut)[goal.id] >= want ? far : null;
}
// which rooms you can come to from the entry while these links are shut (a door that opens from beyond counts from beyond)
const tailCan = (P, entry, shut, far) =>
  tailFar(P, entry, (l, from) => shut.includes(l) || (l === far && from === l.near)).map(n => n < 99);
// locks on the long way, each a real cut, each with an opener well before it and a second answer
function tailLocks(P, entry, goal, long, far, n) {
  const r = P.r, rooms = tailWayRooms(entry, long), locks = [], essential = new Set(long); // prettier-ignore
  const spots = r
    .mix(long.map((_, i) => i).filter(i => i >= 1))
    .map(i => [Math.abs(i / long.length - 0.4) + (r() - 0.5) * 0.35, i])
    .sort((a, b) => a[0] - b[0])
    .map(v => v[1]);
  for (const i of spots) {
    if (locks.length >= n) break;
    const l = long[i];
    if (locks.some(k => Math.abs(k.i - i) < 2) || (l.kind === "arch" && r.odds(0.5))) continue;
    // does it cut? What goes round it is taken out, unless it is part of the way back
    const out = [];
    for (let guard = 0; guard < 6; guard++) {
      const can = tailCan(P, entry, [l, ...locks.map(k => k.l)], far);
      if (!can[goal.id]) break;
      const way = tailWayTo(
        { ...P, links: P.links.filter(k => k !== l && k !== far && !locks.some(q => q.l === k)) },
        entry,
        goal,
        [],
      );
      const cut = way && way.find(k => !essential.has(k) && k !== far && tailDegree(P, k.a) > 1 && tailDegree(P, k.b) > 1);
      if (!cut) break;
      cut.gone = true;
      out.push(cut);
    }
    const can = tailCan(P, entry, [l, ...locks.map(k => k.l)], far),
      whole = tailCan(P, entry, [], far);
    if (can[goal.id] || out.length > 2 || P.rooms.some((q, j) => !whole[j])) {
      out.forEach(k => (k.gone = false));
      continue;
    }
    locks.push({ l, i });
  }
  locks.sort((a, b) => a.i - b.i);
  // which side of them each room is on: 0 before the first, 1 between the first and the second...
  const zone = P.rooms.map(() => locks.length);
  for (let k = locks.length; k--; )
    tailCan(
      P,
      entry,
      locks.slice(k).map(q => q.l),
      far,
    ).forEach((c, j) => c && (zone[j] = k));
  P.zone = zone;
  const used = new Set();
  locks.forEach((L, k) => {
    const l = L.l,
      near = rooms[L.i],
      after = rooms[L.i + 1],
      shut = locks.slice(k).map(q => q.l),
      away = tailFar(P, near, q => shut.includes(q) || q === far),
      by =
        l.kind === "gate"
          ? r.pick(["key", "power"])
          : r.weigh([
              ["key", 4],
              ["power", 3],
              ["jam", k ? 2 : 1],
            ]);
    if (l.kind === "arch") l.kind = "door";
    l.lock = { by, other: "" };
    l.near = near;
    // the opener: well away from the lock, best at the end of a way that leads nowhere else
    if (by !== "jam") {
      const score = q =>
        away[q.id] +
        (tailDegree(P, q) === 1 ? 2.5 : 0) +
        (zone[q.id] === k ? 1.5 : 0) +
        (rooms.includes(q) ? -1 : 0) +
        (q.role === "way" ? -2 : 0) -
        (used.has(q) ? 4 : 0) +
        r() * 1.5;
      let list = P.rooms.filter(q => zone[q.id] <= k && away[q.id] >= 2 && away[q.id] < 99 && q.role !== "duct" && q !== entry);
      if (!list.length) {
        // (nowhere is far enough: a room more, at the end of the longest way there is on this side)
        const from = P.rooms
          .filter(q => zone[q.id] <= k && away[q.id] >= 1 && away[q.id] < 99)
          .sort((a, b) => away[b.id] - away[a.id]);
        for (const q of from) {
          const n = r
            .mix(["N", "S", "E", "W"])
            .map(s => P.beside(q, s, "side"))
            .find(Boolean);
          if (n) (zone.push(zone[q.id]), (list = [n]), (away[n.id] = away[q.id] + 1));
          if (n) break;
        }
      }
      if (!list.length) l.lock.by = "jam";
      else {
        const at = list.sort((a, b) => score(b) - score(a))[0],
          sort = by === "key" ? r.pick(["key", "card"]) : r.pick(["spark", "fuse"]);
        used.add(at);
        l.lock.key = "k" + P.deck + "_" + k;
        at.put.push({ what: "key", id: l.lock.key, data: { sort, link: l } });
      }
    }
    // the second answer: a low way through from this side to the next one, else muscle and noise
    const good = q => zone[q.id] <= k && q.role !== "duct", beyond = q => zone[q.id] === k + 1 && q.role !== "duct"; // prettier-ignore
    let crawl = null;
    if (r.odds(l.lock.by === "jam" ? 1 : 0.7)) {
      const pairs = [];
      for (const a of P.rooms) for (const b of P.rooms) if (good(a) && beyond(b) && !(a === near && b === after) && !P.links.some(q => !q.gone && ((q.a === a && q.b === b) || (q.a === b && q.b === a)))) pairs.push([a, b, (a === near ? 1 : 0) + r() * 2]); // prettier-ignore
      pairs.sort((p, q) => p[2] - q[2]);
      for (const [a, b] of pairs) {
        const s = tailShared(a, b, 1.8);
        if (!s) continue;
        P.links = P.links.filter(q => !(q.gone && ((q.a === a && q.b === b) || (q.a === b && q.b === a))));
        if ((crawl = P.link(a, b, "crawl"))) break;
      }
      if (!crawl)
        for (const [a, b] of pairs.slice(0, 14)) {
          const m = P.links.length, c = P.rooms.length, t = P.tunnel(a, b, 1.5, { role: "duct", most: 13 }); // prettier-ignore
          if (t) {
            t.forEach(() => zone.push(k + 1));
            crawl = P.links[m];
            P.links.slice(m).forEach(q => (q.crawlOf = l));
            break;
          }
          P.links.length = m;
          P.rooms.length = c;
        }
    }
    if (crawl) crawl.crawlOf = l;
    l.lock.other = crawl ? "crawl" : "force";
  });
  return locks;
}
// how many open links a room has
const tailDegree = (P, q) => P.links.filter(l => !l.gone && (l.a === q || l.b === q)).length;

// ---------- where in its wall each door is ----------
// false if two doors would run into each other
function tailDoorSpots(P) {
  const r = P.r,
    set = [];
  for (const l of P.links.filter(l => !l.gone).sort((a, b) => a.hi - a.lo - (b.hi - b.lo))) {
    const len = l.hi - l.lo;
    l.w =
      l.kind === "arch"
        ? Math.min(3, Math.max(1.4, tailHalf(len * (0.35 + 0.3 * r()))))
        : l.kind === "crawl" || l.kind === "duct"
          ? 1.2
          : l.kind === "gate"
            ? 1.2
            : 1;
    if (l.kind === "arch" && len < l.w + 0.8) l.w = Math.max(1.2, tailHalf(len - 0.8));
    const m = l.w / 2 + (l.kind === "duct" ? 0.05 : l.kind === "crawl" ? 0.15 : 0.42),
      a = l.lo + m,
      b = l.hi - m,
      tries = [];
    for (let i = 0; i < 9; i++) tries.push(a + (b - a) * (i ? r() : 0.5 + (r() - 0.5) * 0.7));
    l.at = null;
    for (const t of tries) {
      const v = clampT(Math.round(t * 4) / 4, a, b),
        room = v - l.lo < 0.99 && l.hi - v < 0.99 && l.w === 1 && l.kind !== "crawl"; // (its leaf must have wall to slide into)
      if (room || set.some(q => q.ax === l.ax && Math.abs(q.line - l.line) < 0.6 && Math.abs(q.at - v) < (q.w + l.w) / 2 + 1.1))
        continue;
      l.at = v;
      break;
    }
    if (l.at === null) {
      if (l.main || l.lock || l.crawlOf || tailDegree(P, l.a) < 2 || tailDegree(P, l.b) < 2) return false;
      l.gone = true;
      continue;
    }
    l.slide = l.hi - l.at >= l.at - l.lo ? 1 : -1;
    set.push(l);
  }
  return true;
}
const clampT = (v, a, b) => Math.max(a, Math.min(b, v));

// ---------- a whole deck ----------
// one try; null when it did not come out well. o: { n: deck, last, need: kinds that must be there, reach, size }
function tailDeckTry(run, r, o) {
  const hull = TAIL.hulls[run.hull] || { shape: "spine" },
    P = tailPlanBoard(run.hull, r, { need: o.need, n: o.size, reach: run.reach }),
    no = why => ((TAILP.why[why] = (TAILP.why[why] || 0) + 1), null);
  P.deck = o.n;
  TAILP.tries++;
  (typeof hull.shape === "function" ? hull.shape : TAIL_SHAPES[hull.shape] || TAIL_SHAPES.spine)(P, r);
  if (P.rooms.length < 7) return no("few rooms");
  if (r.odds(0.5)) tailFlip(P, "x");
  if (r.odds(0.5)) tailFlip(P, "z");
  // the goal; what cannot be reached at all is joined, or taken away
  const goal = P.goals[0];
  if (!goal) return no("no goal");
  if (!o.last && goal.role === "goal") goal.role = "heart"; // (the true goal is on the last deck)
  goal.tags.push("goal");
  let entry = tailWayIn(P, goal);
  if (!entry) return no("no way in");
  for (let pass = 0; pass < 3; pass++) {
    const far = tailFar(P, entry),
      lost = P.rooms.filter(q => far[q.id] === 99);
    if (!lost.length) break;
    for (const q of lost) {
      const by = P.rooms.filter(p => far[p.id] < 99 && tailShared(p, q));
      if (by.length) P.link(r.pick(by), q, "door");
    }
  }
  {
    const far = tailFar(P, entry);
    if (P.rooms.some(q => far[q.id] === 99)) return no("loose rooms");
  }
  let link = null;
  if (!o.last && !(link = tailWayOn(P, goal))) return no("no way on");
  // the big loop
  // (it begins in the way in, or in the first room after it)
  for (const q of P.rooms) if (q !== entry && q !== goal && r.odds(0.4)) P.link(entry, q, "door");
  const near1 = P.links.filter(l => !l.gone && (l.a === entry || l.b === entry)).map(l => (l.a === entry ? l.b : l.a)),
    starts = near1.length > 1 ? [entry, ...near1] : near1,
    loop = () => { for (const s of starts) { const t = s !== goal && tailTwoWays(P, s, goal); if (t) return ((start = s), t); } return null; }; // prettier-ignore
  let start = entry;
  let two = loop();
  for (let i = 0; !two && i < 4; i++) {
    // (there is only one way: one more passage, from near the way in to somewhere near the goal)
    const near = tailFar(P, entry), fg = tailFar(P, goal), a = r.mix(P.rooms.filter(q => near[q.id] < 3)), b = r.mix(P.rooms.filter(q => fg[q.id] < 2)); // prettier-ignore
    let made = null;
    for (const p of a.slice(0, 5))
      for (const q of b.slice(0, 4)) if (!made && p !== q) made = P.link(p, q, "door") || tailTunnelSafe(P, p, q);
    if (!made) break;
    two = loop();
  }
  if (!two) return no("one way only");
  const [long, short] = two;
  if (start !== entry)
    long.unshift(P.links.find(l => !l.gone && ((l.a === entry && l.b === start) || (l.b === entry && l.a === start))));
  if (long.length < (o.size > 9 ? 4 : 3)) return no("too near");
  const far = tailFarLock(P, start, goal, long, short, entry);
  if (!far) return no("cut short");
  const locks = tailLocks(P, entry, goal, long, far, o.locks);
  if (!locks.length) return no("no lock");
  if (P.rooms.length > 18) return no("too many");
  if (!tailDoorSpots(P)) return no("doors meet");
  if (
    link &&
    P.links.some(l => !l.gone && l.ax === 2 && Math.abs(l.line - link.x + 0.25) < 0.1 && Math.abs(l.at - link.z) < l.w / 2 + 1.8)
  )
    return no("doors meet");
  return tailDeckOut(P, { start, entry, goal, long, short, far, locks, link, n: o.n, last: o.last });
}
// a passage, or nothing changed at all
function tailTunnelSafe(P, a, b) {
  const n = P.links.length,
    m = P.rooms.length,
    t = P.tunnel(a, b, P.r.pick([2, 2.5]), { most: 18 });
  if (!t) ((P.links.length = n), (P.rooms.length = m));
  return t;
}
// from the board to the plain data of the contract, moved so that the lock stands where it always does
function tailDeckOut(P, o) {
  const dx = 0.5 - o.entry.x0,
    dz = -o.entry.gate,
    id = q => "r" + o.n + "_" + q.id,
    shutFar = l => l === o.far,
    far = tailFar(P, o.entry, l => shutFar(l) || l.kind === "crawl" || l.kind === "duct"),
    main = tailWayRooms(o.entry, o.long);
  const D = {
    n: o.n,
    rooms: [],
    doors: [],
    entry: id(o.entry),
    goal: id(o.goal),
    exit: null,
    bounds: null,
    main: main.map(id),
    back: tailWayRooms(o.start, o.short).map(id),
    locks: [],
    link: null,
    last: o.last,
  };
  const links = P.links.filter(l => !l.gone);
  links.forEach((l, i) => {
    l.id = "d" + o.n + "_" + i;
    const kind = l.kind === "duct" ? "crawl" : l.kind;
    D.doors.push({
      id: l.id,
      a: id(l.a),
      b: id(l.b),
      ax: l.ax,
      line: l.line + (l.ax ? dx : dz),
      at: l.at + (l.ax ? dz : dx),
      w: l.w,
      kind,
      lock: l.lock || null,
      main: !!l.main,
      slide: l.slide,
      ...(l.near && { near: id(l.near) }),
      ...(l.kind === "duct" && { open: true }),
      ...(l.crawlOf && { crawlOf: l.crawlOf.id || null }),
    });
  });
  links.forEach((l, i) => l.crawlOf && (D.doors[i].crawlOf = l.crawlOf.id));
  D.locks = o.locks.map(k => k.l.id);
  // how many parts the power runs to, by where they lie
  const parts = P.rooms.length > 11 ? 3 : 2, cx = P.rooms.map(q => (P.ax ? q.z0 + q.z1 : q.x0 + q.x1)), lo = Math.min(...cx), hi = Math.max(...cx) + 1; // prettier-ignore
  P.rooms.forEach((q, i) => {
    const put = q.put.map(p => (p.data && p.data.link ? { ...p, data: { sort: p.data.sort, door: p.data.link.id } } : p));
    D.rooms.push({
      id: id(q),
      kind: q.kind,
      role: q.role,
      x0: q.x0 + dx,
      z0: q.z0 + dz,
      x1: q.x1 + dx,
      z1: q.z1 + dz,
      h: q.h,
      dist: far[q.id] < 99 ? far[q.id] : 99,
      heat: 0,
      air: true,
      power: Math.floor(((cx[i] - lo) / (hi - lo)) * parts),
      zone: P.zone[i] ?? 0,
      tags: q.tags,
      put,
    });
  });
  // (what only a crawlway or the door from beyond leads to: as far as its nearest neighbour, and one)
  for (let k = 0; k < 4; k++) for (const q of D.rooms) if (q.dist === 99) for (const d of D.doors) if (d.a === q.id || d.b === q.id) { const p = D.rooms.find(v => v.id === (d.a === q.id ? d.b : d.a)); if (p.dist < 99) q.dist = Math.min(q.dist, p.dist + 1); } // prettier-ignore
  D.parts = parts;
  D.bounds = [
    Math.min(...D.rooms.map(q => q.x0)) - 0.5,
    Math.min(...D.rooms.map(q => q.z0)) - 0.5,
    Math.max(...D.rooms.map(q => q.x1)) + 0.5,
    Math.max(...D.rooms.map(q => q.z1)) + 0.5,
  ];
  if (o.link) {
    D.exit = id(o.link.room);
    D.link = { x: o.link.x + dx, z: o.link.z + dz }; // the lift: its inside is x .. x + 3, z +- 1.5; its doors at x - 0.25 and x + 3.25
    D.bounds[2] = Math.max(D.bounds[2], D.link.x + 3.5);
  } else D.exit = D.entry;
  D.bounds[0] = Math.min(D.bounds[0], -3.5);
  return D;
}

// ---------- how tense it is, and what lies where ----------
// calm, a hint, the first trouble, a rest, the heart, and the way out under pressure
function tailHeat(D, reach) {
  const top = Math.max(...D.rooms.map(q => (D.main.includes(q.id) ? q.dist : 0))) || 1,
    curve = [[0, 0.03], [0.15, 0.1], [0.32, 0.35], [0.45, 0.65], [0.58, 0.2], [0.72, 0.75], [0.88, 1], [1, 0.7]]; // prettier-ignore
  for (const q of D.rooms) {
    const t = Math.min(1, q.dist / top),
      i = Math.max(
        1,
        curve.findIndex(c => c[0] >= t),
      ),
      [a, b] = [curve[i - 1], curve[i]],
      k = (t - a[0]) / (b[0] - a[0] || 1);
    let h = a[1] + (b[1] - a[1]) * k;
    if (!D.main.includes(q.id)) h *= D.back.includes(q.id) ? 0.8 : 0.7;
    if (q.role === "entry") h = 0;
    if (q.role === "rest") h = Math.min(h, 0.08);
    if (q.role === "heart" && t > 0.3) h = Math.max(h, 0.8);
    q.heat = Math.round(Math.min(1, h * (0.85 + reach * 0.1)) * 100) / 100;
  }
}
// may something of this sort be put in room q
const tailMay = (q, what) => q.role !== "duct" && ((tailKind(q.kind).holds || []).includes(what) || !!tailKind(q.kind).plain);
// is there floor enough for [w, d] beside the ways? With D (its deck) the doors are looked at, and what stands there already; keep: that floor is taken
const tailBig = (q, w = 1, d = 1, free, D, keep, rnd) => {
  const a = q.x1 - q.x0,
    b = q.z1 - q.z0,
    m = free ? 2.2 : 1.3;
  if (!((a >= w + 0.8 && b >= d + m) || (b >= w + 0.8 && a >= d + m))) return false;
  if (!D) return true;
  // the floor before each door
  const kept = ((D.took ||= {})[q.id] ||= []), no = [...kept], ins = []; // prettier-ignore
  const strip = (ax, line, at, dw) => {
    const h = dw / 2 + 0.15, low = line < (ax ? q.x0 + q.x1 : q.z0 + q.z1) / 2; // prettier-ignore
    ins.push(ax ? [low ? q.x0 + 0.9 : q.x1 - 0.9, at] : [at, low ? q.z0 + 0.9 : q.z1 - 0.9]);
    if (ax) no.push(line < (q.x0 + q.x1) / 2 ? [q.x0, at - h, q.x0 + 1.1, at + h] : [q.x1 - 1.1, at - h, q.x1, at + h]);
    else no.push(line < (q.z0 + q.z1) / 2 ? [at - h, q.z0, at + h, q.z0 + 1.1] : [at - h, q.z1 - 1.1, at + h, q.z1]);
  };
  for (const v of D.doors) if (v.a === q.id || v.b === q.id) strip(v.ax, v.line, v.at, v.w);
  if (q.id === D.entry) strip(true, q.x0, 0, 1);
  if (D.link && q.id === D.exit) strip(true, q.x1, D.link.z, 1);
  const ok = (x0, z0, x1, z1) =>
      x0 >= q.x0 && z0 >= q.z0 && x1 <= q.x1 && z1 <= q.z1 && !no.some(t => x0 < t[2] && x1 > t[0] && z0 < t[3] && z1 > t[1]),
    tries = [];
  // (each with its place: [x0, z0, x1, z1, its back, the middle, which way it looks, how far before it you stand])
  if (free) {
    for (const [u, v] of [[w, d], [d, w]]) for (let x = q.x0 + 0.9; x + u <= q.x1 - 0.9; x += 0.4) for (let z = q.z0 + 0.9; z + v <= q.z1 - 0.9; z += 0.4) if (ok(x, z, x + u, z + v)) tries.push([x, z, x + u, z + v, null, u > v ? 0 : Math.PI / 2, Math.max(w, d) / 2 + 0.62]); // prettier-ignore
  } else {
    for (let x = q.x0 + 0.1; x + w <= q.x1; x += 0.4) for (const [z, side, yaw] of [[q.z0, "N", Math.PI / 2], [q.z1 - d, "S", -Math.PI / 2]]) if (ok(x, z, x + w, z + d)) tries.push([x, z, x + w, z + d, side, yaw, d / 2 + 0.62]); // prettier-ignore
    for (let z = q.z0 + 0.1; z + w <= q.z1; z += 0.4) for (const [x, side, yaw] of [[q.x0, "W", 0], [q.x1 - d, "E", Math.PI]]) if (ok(x, z, x + d, z + w)) tries.push([x, z, x + d, z + w, side, yaw, d / 2 + 0.62]); // prettier-ignore
  }
  const t = (rnd ? rnd.mix(tries) : tries).find(t => tailStillWhole(q, ins, [...kept, t]));
  if (t && keep) kept.push(t);
  return t || false;
};
// can you still walk from every door of room q to every other, and stand before each thing, with these places taken? The same net and the same measures as K.clear in 52
function tailStillWhole(q, ins, took) {
  const w = q.x1 - q.x0, d = q.z1 - q.z0, nx = Math.max(1, Math.floor(w / 0.25)), nz = Math.max(1, Math.floor(d / 0.25)), net = new Uint8Array(nx * nz), R = 0.42; // prettier-ignore
  let free = 0;
  for (let j = 0; j < nz; j++) {
    const z = q.z0 + ((j + 0.5) * d) / nz;
    if (z <= q.z0 + 0.36 || z >= q.z1 - 0.36) continue;
    for (let i = 0; i < nx; i++) {
      const x = q.x0 + ((i + 0.5) * w) / nx;
      if (x <= q.x0 + 0.36 || x >= q.x1 - 0.36) continue;
      free++;
      let on = 1;
      for (let k = 0; k < took.length && on; k++) {
        const t = took[k], u = x < t[0] ? t[0] - x : x > t[2] ? x - t[2] : 0, v = z < t[1] ? t[1] - z : z > t[3] ? z - t[3] : 0; // prettier-ignore
        if (u * u + v * v < R * R) on = 0;
      }
      net[j * nx + i] = on;
    }
  }
  const cell = (x, z) =>
      Math.max(0, Math.min(nz - 1, Math.floor(((z - q.z0) / d) * nz))) * nx +
      Math.max(0, Math.min(nx - 1, Math.floor(((x - q.x0) / w) * nx))),
    must = [
      ...ins.map(p => cell(...p)),
      ...took.map(t => cell((t[0] + t[2]) / 2 + Math.cos(t[5]) * t[6], (t[1] + t[3]) / 2 + Math.sin(t[5]) * t[6])),
    ];
  if (!must.length || must.some(c => !net[c])) return false;
  const line = [must[0]];
  net[must[0]] = 2;
  for (let a = 0; a < line.length; a++) {
    const c = line[a], i = c % nx; // prettier-ignore
    for (const n of [i ? c - 1 : -1, i < nx - 1 ? c + 1 : -1, c - nx, c + nx]) if (net[n] === 1) ((net[n] = 2), line.push(n));
  }
  return line.length >= free * 0.3 && must.every(c => net[c] === 2);
}
// the tale's beats, each in a room it asks for, farther on than the one it comes after
function tailBeats(run, r) {
  const tale = TAIL.tales[run.tale];
  if (!tale || !tale.beats) return true;
  const last = run.decks.length - 1,
    at = {},
    all = [...tale.beats],
    n = all.length,
    onDeck = (b, i) =>
      b.deck !== undefined ? Math.min(last, b.deck) : last ? Math.min(last, Math.floor(((i + 0.5) / n) * (last + 1))) : 0;
  let ok = true;
  all.forEach((b, i) => {
    const D = run.decks[onDeck(b, i)],
      size = b.size || [1, 1],
      asks = [].concat(b.room || []),
      before = b.after && at[b.after],
      top = Math.max(...D.rooms.map(q => q.dist)),
      onThis = all.filter((c, j) => onDeck(c, j) === D.n),
      frac = (onThis.indexOf(b) + 0.7) / onThis.length;
    const fits = (q, loose) =>
      q.role !== "duct" && tailBig(q, size[0] + 0.2, size[1] + 0.2, b.floor, D) && (loose || tailMay(q, "beat") || tailMay(q, "log") || tailMay(q, b.who ? "person" : "thing")) &&
      !(b.apart && at[b.apart] && at[b.apart].room === q) && !all.some(c => c.apart === b.id && at[c.id] && at[c.id].room === q) && !(before && (before.deck > D.n || (before.deck === D.n && q.dist <= before.room.dist))); // prettier-ignore
    const nextTo = q =>
      !b.near ||
      !at[b.near] ||
      q === at[b.near].room ||
      D.doors.some(d => (d.a === q.id && d.b === at[b.near].room.id) || (d.b === q.id && d.a === at[b.near].room.id));
    const score = q =>
      -Math.abs(q.dist / top - frac) * 4 -
      q.put.filter(p => p.what === "beat").length * 1.6 -
      (q.role === "entry" ? 3 : 0) -
      (q.role === "way" ? 0.7 : 0) -
      (nextTo(q) ? 0 : 6) +
      r() * 0.8;
    const best = list => list.sort((p, q) => score(q) - score(p))[0];
    let q = null;
    for (const a of asks)
      if (!q) q = best(D.rooms.filter(v => (v.role === a || v.kind === a || v.tags.includes(a)) && fits(v, true) && nextTo(v)));
    for (const a of asks) if (!q) q = best(D.rooms.filter(v => (v.role === a || v.kind === a) && fits(v, true)));
    q ||= best(D.rooms.filter(v => fits(v)));
    if (!q && !b.spare) q = best(D.rooms.filter(v => fits(v, true)));
    if (!q && !b.spare)
      ((q = best(
        D.rooms.filter(
          v => v.role !== "duct" && v.role !== "way" && (!before || before.deck < D.n || v.dist >= before.room.dist),
        ),
      )),
        (ok = false));
    if (!q) return;
    at[b.id] = { room: q, deck: D.n };
    const place = tailBig(q, size[0] + 0.2, size[1] + 0.2, b.floor, D, true, r);
    if (!place) TAILP.why.tight = (TAILP.why.tight || 0) + 1;
    q.put.push({
      what: "beat",
      id: b.id,
      need: size,
      ...(place && { place }),
      ...(b.floor && { floor: true }),
      ...(b.who && { who: true }),
    });
    if (b.who) q.tags.push("person");
  });
  return ok;
}
// kits, asides, loot, bottles, the clean cut, and who is here
function tailFillDeck(run, D, r) {
  const ends = D.rooms.filter(q => q.role !== "duct" && q.role !== "entry" && D.doors.filter(d => d.kind !== "crawl" && (d.a === q.id || d.b === q.id)).length < 2 && q.id !== D.goal),
    top = Math.max(...D.rooms.map(q => q.dist)) || 1,
    load = q => q.put.filter(p => p.what !== "foe").length / Math.max(1, ((q.x1 - q.x0) * (q.z1 - q.z0)) / 16),
    pick = (list, score) => list.map(q => [score(q) - load(q) * 1.2 + r() * 0.8, q]).sort((a, b) => b[0] - a[0]).map(v => v[1])[0]; // prettier-ignore
  const small = q => q.role === "way" || q.role === "entry" || q.role === "duct";
  // a dead salvager's kit: one early on, perhaps one late
  const kits = D.rooms.length > 11 && r.odds(0.5 + run.reach * 0.2) ? 2 : 1;
  for (let i = 0; i < kits; i++) {
    const want = i ? 0.75 : 0.35,
      q = pick(
        D.rooms.filter(q => !small(q) && tailMay(q, "kit") && !q.put.some(p => p.what === "kit")),
        q => (ends.includes(q) ? 1.2 : 0) - Math.abs(q.dist / top - want) * 3 - (q.role === "goal" ? 2 : 0),
      );
    if (q) q.put.push({ what: "kit", id: "" });
  }
  // loot at the ends of ways that lead nowhere
  const loot = Math.min(3, Math.max(1, ends.length));
  for (let i = 0; i < loot; i++) {
    const q = pick(
      D.rooms.filter(q => !small(q)),
      q => (ends.includes(q) ? 3 : 0) + q.dist / top - q.put.filter(p => p.what === "loot").length * 3,
    );
    if (q) q.put.push({ what: "loot", id: "" });
  }
  // asides: tiny scenes, one for about three rooms, well apart
  const asides = Math.max(2, Math.round(D.rooms.filter(q => q.role !== "duct").length / 3));
  for (let i = 0; i < asides; i++) {
    const q = pick(
      D.rooms.filter(
        q => tailMay(q, "aside") && q.role !== "entry" && !q.put.some(p => p.what === "aside") && tailBig(q, 1.7, 1.2, false, D),
      ),
      q => -q.put.filter(p => p.what === "beat").length * 1.5 - (q.role === "way" ? 0.6 : 0),
    );
    if (q) q.put.push({ what: "aside", id: "" });
  }
  // the cut: where the feed comes in, off the way
  if (D.last) {
    const q = pick(
      D.rooms.filter(q => q.role !== "duct" && q.role !== "entry"),
      q => (D.main.includes(q.id) ? 0 : 1.6) + (q.role === "way" || q.role === "side" ? 0.8 : 0) - Math.abs(q.dist / top - 0.7),
    );
    if (q) q.put.push({ what: "cut", id: "" });
  }
  // every dead end has something in it
  for (const q of ends)
    if (!q.put.length) q.put.push(r.odds(0.5) ? { what: "loot", id: "" } : { what: "bottle", id: "b" + D.n + "_" + q.id });
  // air: a bottle about every third of the way
  const bottles = Math.max(1, Math.round(D.rooms.length / 6));
  for (let i = 0; i < bottles; i++) {
    const want = (i + 0.6) / bottles,
      q = pick(
        D.rooms.filter(q => q.role !== "duct" && q.role !== "entry" && !q.put.some(p => p.what === "bottle")),
        q => -Math.abs(q.dist / top - want) * 4 + (ends.includes(q) ? 0.5 : 0),
      );
    if (q) q.put.push({ what: "bottle", id: "b" + D.n + "_" + i });
  }
}
// where somebody lives, one lock may be shut by a person and not by a key: they stand in the room behind it. What would have been the key is then a thing of theirs, so the deck can be finished as before, and the second answer (a low way, or force) stays what it was
function tailKeeper(run, D, r) {
  if (!["strippers", "holdouts", "rival"].includes(run.company) || !r.odds(0.65)) return;
  const fits = d => {
    const L = d.lock, id = d.near === d.a ? d.b : d.a, q = D.rooms.find(v => v.id === id); // prettier-ignore
    return (
      L &&
      L.key &&
      (d.kind === "door" || d.kind === "gate") &&
      !["duct", "entry", "goal", "rest"].includes(q.role) &&
      q.id !== D.goal &&
      !q.torn &&
      !q.tags.includes("person") &&
      !q.put.some(p => p.what === "beat") &&
      Math.min(q.x1 - q.x0, q.z1 - q.z0) >= 1.9 &&
      tailBig(q, 0.7, 0.7, true, D) &&
      q
    );
  };
  const list = D.doors.filter(fits);
  if (!list.length) return;
  const d = r.pick(list), q = fits(d); // prettier-ignore
  d.lock.by = "person";
  for (const v of D.rooms) for (const p of v.put) if (p.id === d.lock.key) p.data.sort = "cup";
  q.put.push({ what: "keeper", id: "keep" + D.n, data: { door: d.id } });
  q.tags.push("person");
}
// who is here: the company puts its own people; without one, a few strippers where it is tense
function tailCompany(run, D, r) {
  const C = TAIL.company[run.company];
  const P = {
    run, deck: D, plan: D, rooms: D.rooms, doors: D.doors, main: D.main,
    // a foe in a room: d: { kind, round, later, spot }
    foe(q, id, d = {}) {
      const room = typeof q === "string" ? D.rooms.find(v => v.id === q) : q;
      if (!room || room.role === "duct") return null;
      const p = { what: "foe", id: id || "foe" + D.n + "_" + room.put.length, ...(d.spot && { spot: d.spot }), data: { kind: d.kind || "gunner", round: d.round || null, later: !!d.later, ...d.data } };
      room.put.push(p);
      return p;
    },
    // rooms fit for people, the tensest first
    hot: least => D.rooms.filter(v => v.heat >= (least ?? 0.5) && v.role !== "duct" && v.role !== "entry" && v.role !== "rest" && !v.tags.includes("person")).sort((a, b) => b.heat - a.heat),
    near: q => D.doors.filter(d => (d.a === q.id || d.b === q.id) && !d.lock && d.kind !== "crawl").map(d => D.rooms.find(v => v.id === (d.a === q.id ? d.b : d.a))),
  }; // prettier-ignore
  if (C && C.place) return void C.place(P, r);
  if (run.company && run.company !== "plain") return;
  const list = P.hot(0.45).filter(q => tailBig(q, 3, 2)),
    n = Math.min(list.length, 2 + run.reach + (D.rooms.length > 12 ? 1 : 0));
  for (let i = 0; i < n; i++) {
    const q = list[i];
    P.foe(q, "foe" + D.n + "_" + i, {
      kind: q.heat > 0.8 && !i && run.reach ? "hauler" : "gunner",
      round: r.odds(0.6)
        ? [
            q.id,
            ...P.near(q)
              .filter(v => v.role !== "entry" && v.role !== "duct")
              .slice(0, 1)
              .map(v => v.id),
          ]
        : null,
    });
  }
}

// ---------- a whole run ----------
// what may be drawn for a hull, a tale, a trouble: not what came last
function tailRunMake(seed, wish = {}) {
  const r = tailRnd(seed),
    kept = tailKept(),
    hulls = Object.keys(TAIL.hulls),
    hull =
      wish.hull ||
      r
        .fork("hull")
        .pick(
          hulls.filter(h => h !== kept.lastHull).length
            ? hulls.filter(h => h !== kept.lastHull)
            : hulls.length
              ? hulls
              : ["hauler"],
        ),
    H = TAIL.hulls[hull] || {},
    rt = r.fork("tale"),
    tales = Object.values(TAIL.tales).filter(t => t.hull === hull && !(kept.tales || {})[t.id]),
    tale = wish.tale !== undefined ? wish.tale : tales.length ? rt.pick(tales).id : null,
    T = TAIL.tales[tale] || {},
    want = T.want || {},
    truth = wish.truth || (T.truths ? rt.pick(Object.keys(T.truths)) : null),
    reach = wish.reach ?? 0;
  const run = {
    seed,
    hull,
    ship: wish.ship || T.ship || (H.names ? r.fork("ship").pick(H.names) : "nameless"),
    tale,
    truth,
    troubles: [],
    company: null,
    reach,
    decks: [],
    keys: {},
    done: {},
  };
  // troubles: at most two, never two that fight each other, never the last one again
  const rq = r.fork("trouble");
  if (wish.troubles) run.troubles = [...wish.troubles];
  else {
    const ids = rq.mix(
        Object.values(TAIL.troubles)
          .filter(
            t =>
              (!t.hulls || t.hulls.includes(hull)) &&
              !(want.not || []).includes(t.id) &&
              !(kept.lastTroubles || []).includes(t.id) &&
              !t.never,
          )
          .map(t => t.id),
      ),
      first = (want.troubles || []).filter(t => ids.includes(t));
    const a = first.length && rq.odds(0.6) ? rq.pick(first) : ids[0];
    if (a) run.troubles.push(a);
    const b = ids.find(t => t !== a && !tailFight(t, a));
    if (b && rq.odds(0.3 + 0.2 * reach)) run.troubles.push(b);
  }
  const co = Object.values(TAIL.company).filter(c => !want.company || want.company.includes(c.id));
  run.company =
    wish.company !== undefined ? wish.company : co.length ? r.fork("company").weigh(co.map(c => [c.id, c.weight || 1])) : "plain";
  const rd = r.fork("decks"),
    lim = want.decks || [1, Math.min(3, 1 + reach + (rd.odds(0.35) ? 1 : 0))],
    decks = wish.decks || clampT(rd.int(lim[0], lim[1]), 1, 3);
  // each deck: tries until one comes out well (always the same ones for the same seed)
  const beats = T.beats || [], rb = r.fork("torn open"); // prettier-ignore
  for (let again = 0; again < 9; again++) {
    run.decks = [];
    tailDecksMake(run, again ? r.fork("again" + again) : r, { decks, beats, want, reach });
    // (when a beat had no room big enough: other decks, the same tale)
    const tight = TAILP.why.tight || 0;
    tailBeats(run, r.fork("beats"));
    if ((TAILP.why.tight || 0) === tight) break;
  }
  for (const D of run.decks) {
    tailFillDeck(run, D, r.fork("fill" + D.n));
    // the troubles have their say in the plan (which rooms are without air...)
    for (const id of run.troubles)
      if (TAIL.troubles[id] && TAIL.troubles[id].plan) TAIL.troubles[id].plan(D, r.fork("trouble" + id + D.n), run);
    if (typeof tailAirPlan === "function") tailAirPlan(D, r.fork("air" + D.n), run);
    tailKeeper(run, D, r.fork("keeper" + D.n));
    tailCompany(run, D, r.fork("company" + D.n));
    delete D.took;
    // some open ways were never meant: the wall was cut or blown there
    for (const d of D.doors) if (d.kind === "arch" && d.w <= 2 && rb.odds(0.35)) d.kind = "breach";
  }
  return run;
}
// the bare decks of a run
function tailDecksMake(run, r, { decks, beats, want, reach }) {
  for (let n = 0; n < decks; n++) {
    const last = n === decks - 1,
      need = beats.filter((b, i) => (b.deck !== undefined ? Math.min(decks - 1, b.deck) : Math.min(decks - 1, Math.floor(((i + 0.5) / beats.length) * decks))) === n).flatMap(b => [].concat(b.room || []).slice(0, 1)).filter(k => TAIL.rooms[k]); // prettier-ignore
    const rs = r.fork("size" + n),
      [a, b] = want.rooms || [9 + Math.min(2, reach), decks > 1 ? 11 : 13 + (reach ? 1 : 0)];
    let D = null;
    const all = r.fork("deck" + n);
    for (let t = 0; t < 400 && !D; t++) {
      D = tailDeckTry(run, all.fork("try" + t), {
        n,
        last,
        need: t < 60 ? need : [],
        size: rs.int(a, b),
        locks: t < 120 ? rs.int(1, reach ? 3 : 2) : 1,
      });
      if (D && tailFaults(D).length) ((TAILP.why.faults = (TAILP.why.faults || 0) + 1), (D = null));
      // (a room the tale cannot do without must be there)
      if (D && t < 40 && need.some(k => !D.rooms.some(q => q.kind === k))) D = null;
    }
    if (!D) throw new Error("no plan for " + run.hull + " " + run.seed);
    tailHeat(D, reach);
    run.decks.push(D);
  }
}
// do two troubles spoil each other
const tailFight = (a, b) => !!a && !!b && ((TAIL.troubles[a].not || []).includes(b) || (TAIL.troubles[b].not || []).includes(a));

// ---------- is a deck sound? A list of what is wrong with it, empty when all is well. Used while making it, and by tools/tail.js ----------
function tailFaults(D) {
  const bad = [],
    R = Object.fromEntries(D.rooms.map(q => [q.id, q]));
  D.rooms.forEach((a, i) => {
    if (a.x1 - a.x0 < 1.45 || a.z1 - a.z0 < 1.45) bad.push("thin " + a.id);
    D.rooms.forEach(
      (b, j) =>
        j > i &&
        !(a.x0 >= b.x1 + 0.499 || a.x1 <= b.x0 - 0.499 || a.z0 >= b.z1 + 0.499 || a.z1 <= b.z0 - 0.499) &&
        bad.push("overlap " + a.id + " " + b.id),
    );
    for (const h of [[-4, -1.99, -0.01, 1.99], ...(D.link ? [[D.link.x, D.link.z - 1.99, D.link.x + 3.99, D.link.z + 1.99]] : [])]) if (a.x0 < h[2] && a.x1 > h[0] && a.z0 < h[3] && a.z1 > h[1]) bad.push("in the lock " + a.id); // prettier-ignore
  });
  for (const d of D.doors) {
    const a = R[d.a], b = R[d.b], s = a && b && tailShared(a, b, 1.4); // prettier-ignore
    if (!s || s.ax !== d.ax || Math.abs(s.line - d.line) > 0.01 || d.at - d.w / 2 < s.lo || d.at + d.w / 2 > s.hi)
      bad.push("door " + d.id);
  }
  const seen = {};
  for (const q of D.rooms)
    if ((seen[q.kind] = (seen[q.kind] || 0) + 1) > (tailKind(q.kind).most || 1)) bad.push("again " + q.kind);
  for (const how of ["keys", "other"]) {
    const got = tailSolve(D, how);
    if (!got.goal) bad.push("no goal by " + how);
    if (!got.home) bad.push("no way back by " + how);
    if (got.left) bad.push(got.left + " rooms shut by " + how);
  }
  return bad;
}
// walk a deck as you would: take what you find, open what you can. how: "keys" (only openers), "other" (only the second answers)
function tailSolve(D, how) {
  const in_ = new Set([D.entry]),
    keys = new Set(),
    open = new Set();
  let news = true, doors = 0; // prettier-ignore
  while (news) {
    news = false;
    for (const q of D.rooms)
      if (in_.has(q.id)) for (const p of q.put) if (p.what === "key" && !keys.has(p.id)) (keys.add(p.id), (news = true));
    for (const d of D.doors) {
      if (open.has(d.id) || (!in_.has(d.a) && !in_.has(d.b))) continue;
      const L = d.lock;
      let ok = !L;
      if (d.kind === "crawl" && how === "keys") ok = !!d.lock && false;
      else if (L && L.by === "far") ok = in_.has(d.near === d.a ? d.b : d.a);
      else if (L) ok = how === "keys" ? L.by === "jam" || (L.key && keys.has(L.key)) : L.other === "force";
      if (!ok) continue;
      open.add(d.id);
      doors++;
      if (!in_.has(d.a) || !in_.has(d.b)) (in_.add(d.a), in_.add(d.b));
      news = true;
    }
  }
  const left = D.rooms.filter(q => !in_.has(q.id) && q.role !== "duct").length;
  return { goal: in_.has(D.goal), home: D.doors.some(d => d.lock && d.lock.by === "far" && open.has(d.id)), left, doors };
}
