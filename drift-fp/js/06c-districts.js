// ===== districts: zoning tables and the generators that build the arms, the Loading Bay, the Core and your skiff =====
const SHIPS = ["freighter", "hauler", "lander", "lander", "hauler"];
const TREES = ["oak", "oak", "cypress", "blossom", "lanterntree"];
// --- the zones: what each district is, who lives there and how it is built ---
const ZK = {
  upper: {
    st: "stone",
    crowd: 46,
    who: ["Clerk", "Aide", "Delegate", "Guard", "Courier", "Herald"],
    lamp: 1.05,
    banner: "banner_b",
    sty: ["gilded", "ornate", "clean", "curtain"],
    names: [
      "Meridian Tower",
      "Concord Exchange",
      "Delegates' Residence",
      "Ministry of Air",
      "Ministry of Water",
      "Orun Building",
      "The Ledger",
      "Halvard Holdings",
      "Bureau of Seals",
      "Starwright Tower",
      "Tower of Oaths",
    ],
  },
  market: {
    st: "pave",
    crowd: 56,
    who: ["Shopper", "Trader", "Porter", "Hawker", "Spice seller", "Tinker"],
    lamp: 1,
    banner: "banner_r",
    sty: ["brick", "clean", "terrace", "grey"],
    names: [
      "Credit Exchange",
      "Grid Bazaar",
      "Union Stores",
      "Synth Arcade",
      "Lamp Stalls",
      "Filter Depot",
      "Chipworks",
      "Ration Mart",
    ],
  },
  res: {
    st: "pave",
    crowd: 58,
    who: ["Resident", "Parent", "Kid", "Commuter", "Pensioner", "Student"],
    lamp: 0.95,
    banner: "banner_g",
    sty: ["terrace", "grey", "brick", "terrace"],
    names: null,
  },
  garden: {
    st: "grass",
    crowd: 32,
    who: ["Tray tech", "Picker", "Ark worker", "Nutrient mixer", "Ration clerk"],
    lamp: 1.1,
    banner: "banner_g",
    sty: ["timber", "glass"],
    names: ["Grow Hall", "Nutrient Plant", "Seed Vault"],
  },
  slum: {
    st: "rust",
    crowd: 52,
    who: ["Squatter", "Scavenger", "Kid", "Unvoted", "Rag picker"],
    lamp: 0.7,
    flick: 0.4,
    banner: "banner_p",
    sty: ["slum", "rust"],
    names: ["Stack"],
  },
  night: {
    st: "neon",
    crowd: 52,
    night: 1,
    who: ["Reveller", "Bouncer", "Hustler", "Syndicate runner", "Dancer", "Fortune teller"],
    lamp: 0.65,
    banner: "banner_p",
    sty: ["neon", "neon", "curtain"],
    names: [
      "The Lantern",
      "Blue Hour",
      "Neon Rose",
      "Velvet Room",
      "The Drip",
      "Hotel Halcyon",
      "Club Zero",
      "The Moth",
      "Seventh Veil",
    ],
  },
  industry: {
    st: "rust",
    crowd: 34,
    who: ["Machinist", "Welder", "Hauler", "Union steward", "Smith"],
    lamp: 0.85,
    flick: 0.2,
    banner: "banner_r",
    sty: ["rust", "grey", "brick"],
    names: ["Recycler", "Smelter", "Pump hall", "Water works", "Air plant", "Press shop", "Forge", "Foundry"],
  },
  open: { st: "pave", crowd: 0, who: ["Surveyor"], lamp: 1, banner: "banner_g", sty: ["grey"], names: null },
  arena: {
    st: "stone",
    crowd: 44,
    who: ["Fight fan", "Bookie's runner", "Gladiator", "Drunk", "Noodle seller"],
    lamp: 0.95,
    banner: "banner_r",
    sty: ["stone", "timber", "rust"],
    names: ["The Rusted Chip", "Last Stand", "The Coolant Cup", "Sand Rat", "Blood Credit"],
  },
};
// The two arms are left empty for now, to be planned by hand. The old district plan is kept in backup/planned-city.html.
const ARMS = {
  sun: {
    n: "Sunward Arm",
    seed: 31,
    zones: [
      {
        id: "sunward",
        n: "Sunward Arm",
        kind: "open",
        fac: "commons",
        tag: "open deck, not yet built",
        d: "One of the two great tubes of the Concord, running sunward from the Core. Empty deck, waiting to be built.",
      },
    ],
  },
  dark: {
    n: "Darkward Arm",
    seed: 47,
    zones: [
      {
        id: "darkward",
        n: "Darkward Arm",
        kind: "open",
        fac: "commons",
        tag: "open deck, not yet built",
        d: "The other great tube, running darkward from the Core. Empty deck, waiting to be built.",
      },
    ],
  },
};
const ZBAY = {
  id: "bay",
  n: "Loading Bay",
  kind: "bay",
  fac: "guard",
  tag: "docks, your skiff",
  d: "The loading bay under the Concord: thousands of ships, customs drones, and yours among them.",
};
const ZCORE = {
  id: "core",
  n: "The Core",
  kind: "core",
  fac: "faith",
  tag: "reactor, temple, archive",
  d: "The reactor that powers the whole fleet. Whoever holds the Core holds the Concord.",
};
const STOPS = [
  { ...ZBAY, lvl: "bay" },
  { ...ZCORE, lvl: "core" },
].concat(...Object.entries(ARMS).map(([a, A]) => A.zones.map(z => ({ ...z, lvl: a, arm: A.n }))));
const ZONEDEF = Object.fromEntries(STOPS.map(s => [s.id, s]));
// --- shared generator pieces ---
function lvlBase(Wd, Hd, CE) {
  const N = Wd * Hd,
    map = [];
  for (let y = 0; y < Hd; y++) map.push(Array(Wd).fill("#"));
  const G = {
    Wd,
    Hd,
    CE,
    map,
    hgt: new Uint8Array(N).fill(CE),
    brg: new Float32Array(N),
    brt: new Float32Array(N),
    utex: new Uint8Array(N),
    ftex: new Uint8Array(N),
    nowalk: new Uint8Array(N),
    bix: new Int16Array(N).fill(-1),
    cat: Array(N).fill(""),
    rn: Array(N).fill(""),
    props: [],
    lamps: [],
    npcs: [],
    blds: [],
    stops: {},
    plazas: {},
    vox: [],
    nodes: [],
    extra: [],
  };
  G.open = (x, y, c, name) => {
    if (x < 1 || y < 1 || x >= Wd - 1 || y >= Hd - 1) return;
    const i = y * Wd + x;
    map[y][x] = ".";
    G.cat[i] = c;
    if (name != null) G.rn[i] = name;
    G.bix[i] = -1;
    G.hgt[i] = 0;
    G.brg[i] = 0;
    G.brt[i] = 0;
  };
  G.rect = (x0, y0, x1, y1, c, name) => {
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) G.open(x, y, c, name);
  };
  G.solid = (x, y, h, b, t) => {
    if (x < 1 || y < 1 || x >= Wd - 1 || y >= Hd - 1) return;
    const i = y * Wd + x;
    map[y][x] = t || "#";
    G.cat[i] = "";
    G.hgt[i] = h;
    G.bix[i] = b;
    G.brg[i] = 0;
    G.brt[i] = 0;
  };
  G.isOpen = (x, y) => x >= 0 && y >= 0 && x < Wd && y < Hd && map[y][x] === ".";
  G.slab = (x, y, z0, z1, u, f) => {
    const i = y * Wd + x;
    G.brg[i] = z0;
    G.brt[i] = z1;
    G.utex[i] = u || 0;
    G.ftex[i] = f || 0;
  };
  // a way in: a wall cell of the building next to open ground, the best kind of ground it can find
  const PREF = [
    "arcade",
    "portico",
    "boulevard",
    "square",
    "station",
    "avenue",
    "street",
    "plaza",
    "market",
    "grounds",
    "yard",
    "garden",
    "alley",
    "park",
    "path",
    "fields",
  ];
  G.door = b => {
    let best = [],
      bs = 99;
    for (let y = b.y0; y <= b.y1; y++)
      for (let x = b.x0; x <= b.x1; x++) {
        if (map[y][x] === "." || G.bix[y * Wd + x] !== b.id) continue;
        for (const [dx, dy] of [
          [0, 1],
          [0, -1],
          [1, 0],
          [-1, 0],
        ]) {
          if (!G.isOpen(x + dx, y + dy)) continue;
          const c = G.cat[(y + dy) * Wd + x + dx];
          let s = PREF.indexOf(c);
          if (s < 0) s = 50;
          const corner = (x === b.x0 || x === b.x1) && (y === b.y0 || y === b.y1);
          if (corner) s += 0.5;
          if (s < bs) {
            bs = s;
            best = [];
          }
          if (s === bs) best.push([x, y, dx, dy]);
        }
      }
    if (!best.length) return null;
    const e = best[(rnd() * best.length) | 0];
    map[e[1]][e[0]] = "E";
    b.ent = { x: e[0], y: e[1], dx: e[2], dy: e[3] };
    return b.ent;
  };
  G.bld = (x0, y0, x1, y1, o) => {
    const b = Object.assign({ id: G.blds.length, x0, y0, x1, y1 }, o);
    G.blds.push(b);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) G.solid(x, y, b.h, b.id);
    if (b.enter !== false && !b.later) G.door(b);
    return b;
  };
  G.canopy = (x0, y0, x1, y1, z) => {
    for (let y = y0; y <= y1; y++)
      for (let x = x0; x <= x1; x++) if (G.isOpen(x, y) && (x % 3 === 0 || y % 4 === 0)) G.slab(x, y, z, z + 0.25, 8, 1);
  };
  G.prop = (m, x, y, fa, keep) => {
    G.props.push({ m, x, y, fa: fa || 0, keep: keep ? 1 : 0 });
  };
  G.lamp = (x, y, r, i, fl) => G.lamps.push({ x, y, r: r || 4.5, i: i || 1, fl: fl || 0 });
  // props against walls, facing out, on a share of the open cells of the given categories
  G.wallProps = (cats, share, list, sd, lit) => {
    for (let y = 1; y < Hd - 1; y++)
      for (let x = 1; x < Wd - 1; x++) {
        const c = G.cat[y * Wd + x];
        if (!cats.includes(c) || hsh(x, y, sd) > share) continue;
        for (const [dx, dy] of [
          [0, -1],
          [0, 1],
          [-1, 0],
          [1, 0],
        ]) {
          if (map[y + dy][x + dx] !== "#") continue;
          const m = list(x, y),
            M = PROP_M[m],
            dep = M.Y * M.s;
          const p = {
            m,
            x: x + 0.5 + dx * (0.5 - dep / 2 - 0.04),
            y: y + 0.5 + dy * (0.5 - dep / 2 - 0.04),
            fa: Math.atan2(-dy, -dx),
          };
          G.props.push(p);
          if (lit && m === "lantern") G.lamps.push({ x: p.x, y: p.y, r: 4.5, i: lit(x) });
          break;
        }
      }
  };
  // the graph people walk: crossings of the given lanes, joined along clear lines
  G.graph = (xs, ys) => {
    const N = G.nodes;
    for (const y of ys) for (const x of xs) if (G.isOpen(x | 0, y | 0)) N.push({ x, y, n: [] });
    for (const [x, y] of G.extra) if (G.isOpen(x | 0, y | 0)) N.push({ x, y, n: [] });
    const clear = (a, b) => {
      const n = Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) * 2);
      for (let i = 1; i < n; i++) {
        const t = i / n,
          x = (a.x + (b.x - a.x) * t) | 0,
          y = (a.y + (b.y - a.y) * t) | 0;
        if (!G.isOpen(x, y) || G.nowalk[y * Wd + x]) return false;
      }
      return true;
    };
    for (const a of N) {
      let best = {};
      for (const b of N) {
        if (a === b) continue;
        const dx = b.x - a.x,
          dy = b.y - a.y;
        let k = null;
        if (Math.abs(dy) < 0.1) k = dx > 0 ? "e" : "w";
        else if (Math.abs(dx) < 0.1) k = dy > 0 ? "s" : "n";
        if (!k) continue;
        const d = Math.abs(dx) + Math.abs(dy);
        if (!best[k] || d < best[k].d) best[k] = { b, d };
      }
      for (const k in best) if (clear(a, best[k].b)) a.n.push(best[k].b);
    }
  };
  // people walking the graph: out and back along a random path
  G.walkers = (n, idp, where, who, sp) => {
    const N = G.nodes.filter(where);
    for (let i = 0; i < n && N.length; i++) {
      let a = N[(rnd() * N.length) | 0];
      if (!a.n.length) continue;
      const path = [a];
      let prev = null;
      for (let k = 0; k < 6 + ((rnd() * 10) | 0); k++) {
        const nx = a.n.filter(b => b !== prev);
        const b = nx.length ? nx[(rnd() * nx.length) | 0] : prev;
        if (!b) break;
        prev = a;
        a = b;
        path.push(a);
      }
      const off = (rnd() - 0.5) * 1.0,
        route = [];
      for (const q of path.concat(path.slice(1, -1).reverse())) {
        route.push({ to: [q.x + off, q.y + off] });
        if (rnd() < 0.12) route.push({ wait: 3 + rnd() * 6, face: rnd() * 6.28 });
      }
      const w = who(a),
        li = citizenLook((i * 7 + idp.length * 3) % 24),
        p0 = route[0].to;
      G.npcs.push({
        id: idp + i,
        cit: 1,
        name: w.n,
        zone: w.z,
        x: p0[0],
        y: p0[1],
        fa: 0,
        att: "busy",
        sp: sp || 0.55 + rnd() * 0.5,
        look: li.look,
        vox: li.vox,
        route: route.slice(1).concat([route[0]]),
        night: w.night,
      });
    }
  };
  G.post = (id, name, zone, x, y, fa, li) => {
    const v = typeof li === "object" ? li : citizenLook(li);
    G.npcs.push({
      id,
      cit: 1,
      name,
      zone,
      x,
      y,
      fa,
      att: "busy",
      sp: 0,
      look: v.look,
      vox: v.vox,
      route: [
        { wait: 1e9, face: fa },
        { wait: 6, face: fa + 0.6 },
        { wait: 1e9, face: fa },
      ],
      night: 0,
    });
  };
  G.tram = (id, x, y, fa, ax, ay, aa) => {
    G.props.push({ m: "tram2", x, y, fa, stop: id, keep: 1 });
    G.stops[id] = { x: ax, y: ay, a: aa };
  };
  G.finish = o => {
    const { Wd, Hd, map } = G;
    // the edge of the map: more buildings beyond, so the city doesn't end in a bare hull wall
    if (o.edge) {
      const ph = {};
      for (let y = 0; y < Hd; y++)
        for (let x = 0; x < Wd; x++) {
          const i = y * Wd + x;
          if (map[y][x] !== "#" || G.bix[i] !== -1) continue;
          if (x > 0 && y > 0 && x < Wd - 1 && y < Hd - 1) continue;
          const st = o.edge(x, y);
          if (!st) continue;
          if (!ph[st])
            ph[st] =
              G.blds.push({
                id: G.blds.length,
                h: G.CE,
                sty: st,
                kind: "edge",
                name: "",
                enter: false,
                x0: 0,
                y0: 0,
                x1: 0,
                y1: 0,
              }) - 1;
          G.bix[i] = ph[st];
        }
    }
    dressWalls(map, G.props, Wd, Hd, 0.07, (x, y) => {
      const c = G.cat[y * Wd + x];
      return c === "rail" || c === "platform" || c === "station" || (G.nowalk && G.nowalk[y * Wd + x]);
    });
    for (const p of G.props) {
      if (!fitProp(p)) continue;
    }
    const P2 = [];
    for (const p of G.props) {
      if (!p.mm) continue;
      if (!p.keep) {
        if (!G.isOpen(p.x | 0, p.y | 0)) continue;
        let bad = false;
        for (let y = (p.y | 0) - 1; y <= (p.y | 0) + 1 && !bad; y++)
          for (let x = (p.x | 0) - 1; x <= (p.x | 0) + 1; x++) if (map[y] && (map[y][x] === "E" || map[y][x] === "D")) bad = true;
        if (bad) continue;
        if (P2.some(q => Math.abs(q.x - p.x) < q.hx + p.hx + 0.05 && Math.abs(q.y - p.y) < q.hy + p.hy + 0.05)) continue;
        if (G.nodes.some(n => Math.abs(n.x - p.x) < p.hx + 0.45 && Math.abs(n.y - p.y) < p.hy + 0.45)) continue;
      }
      P2.push(p);
    }
    for (const n of G.npcs) {
      n.spr = n.vox.idle.por;
      n.pose = "idle";
      n.si = 0;
      n.t = rnd() * 4;
      n.attnT = 0;
      n.barkT = 2 + rnd() * 10;
      n.phase = 0;
      n.bub = null;
    }
    const rn = G.rn,
      bix = G.bix,
      blds = G.blds,
      CE = G.CE,
      ftex = G.ftex,
      utex = G.utex;
    // a building's wall: the door, the ground floor, the crown under the roof, and lit or dark windows in between
    const face = (t, B, mx, my, side, f, h) => {
      if (t === "E" && f === 0) return ENT[B.sty];
      if (f === 0) return GRD[B.sty][(mx * 3 + my * 5 + side) % GRD[B.sty].length];
      if (f === h - 1 && h > 2 && h < CE) return CROWN[B.sty];
      const zk = ZONEDEF[B.zone] && ZONEDEF[B.zone].kind,
        cut = S && (zk === "res" || zk === "slum") && B.id % 4 === ((S.clock / 60) | 0) % 4,
        P = cut ? 0.02 : S && isNight() ? 0.5 : 0.24,
        r1 = hsh(mx * 2 + side, my * 64 + f, B.id + 1),
        r2 = hsh(mx * 2 + side, my * 64 + f, B.id + 501);
      return FAC[B.sty][(r1 < P ? 1 : 0) | (r2 < P ? 2 : 0)][f & 1];
    };
    return Object.assign(
      {
        MW: Wd,
        MH: Hd,
        MAP: map,
        FLR: new Uint8Array(Wd * Hd),
        PROPS: P2,
        LAMPS: G.lamps,
        NPCS: G.npcs,
        HGT: G.hgt,
        BRG: G.brg,
        BRT: G.brt,
        nowalk: G.nowalk,
        ceil: CE,
        fog: 0.032,
        hiceil: HICEIL,
        fcat: G.cat,
        bix,
        blds,
        stops: G.stops,
        plazas: G.plazas,
        nodes: G.nodes,
        vox: G.vox,
        outdoor: 1,
        underTex: (mx, my) => {
          const i = my * Wd + mx,
            u = utex[i];
          return u ? UNDER[u] : bix[i] >= 0 ? SOFFIT : BRIDGEU;
        },
        tallTex: (t, mx, my, side, st, f, h) => {
          const i = my * Wd + mx,
            b = bix[i];
          if (t === "=") {
            const k = ftex[i];
            if (k === 1) return ROOFF;
            if (k >= 2 && k <= 5) return AWNF[k - 2];
            if (k === 6) return GATEF;
            if (b >= 0) return face("#", blds[b], mx, my, side, f, h);
            return BRIDGET;
          }
          if (t === "X") return b === -5 ? PILLAR : f === 0 && h <= 1 ? RAILT : COLT;
          if (t === "M") return MOUTHT;
          if (b === -2) return TIER[(mx * 7 + my * 3) % 3];
          if (b === -3) return REACT;
          if (b === -4) return VIADUCT;
          if (b < 0) return HULLT;
          return face(t, blds[b], mx, my, side, f, h);
        },
        region: (x, y) => {
          const i = clamp(y | 0, 0, Hd - 1) * Wd + clamp(x | 0, 0, Wd - 1),
            z = o.zoneAt(x, y),
            a = [];
          if (z.n !== o.n) a.push(z.n);
          if (rn[i]) a.push(rn[i]);
          return a.join(" · ") || o.n;
        },
      },
      o,
    );
  };
  return G;
}
// an arm: one great tube off the Core. The maglev runs in its cutting along the north wall with one station at the Core end;
// everything else is open deck under a ceiling forty-eight storeys up, with hull ribs every 24 tiles and survey marks every 8
const DECKF = [0, 1].map(k =>
  mk((x, y) => {
    if (x === 0 || y === 0) return [0, 0.12];
    if (k && ((x === 16 && Math.abs(y - 16) < 4) || (y === 16 && Math.abs(x - 16) < 4))) return [27, 0];
    return [14, fbase(x, y, 90 + k) * 0.5];
  }),
);
function genArm(aid) {
  const A = ARMS[aid],
    Z = A.zones[0];
  seed = A.seed * 131;
  const G = lvlBase(214, 64, 48),
    { Wd, Hd } = G,
    I = (x, y) => y * Wd + x;
  G.rect(1, 1, Wd - 2, 6, "rail", "The Spine Line");
  for (let y = 1; y <= 6; y++) for (let x = 1; x < Wd - 1; x++) G.nowalk[I(x, y)] = 1;
  for (let y = 7; y <= 8; y++) for (let x = 1; x < Wd - 1; x++) G.solid(x, y, 4, -4);
  G.rect(2, 9, Wd - 3, Hd - 3, "deck", "Open deck");
  // hull ribs: a pair of buttresses on each side wall every 24 tiles, lit at the foot
  for (let x = 12; x < Wd - 4; x += 24) {
    for (const y of [9, Hd - 3]) G.solid(x, y, 48, -5, "X");
    G.lamp(x + 0.5, 10, 6, 0.9);
    G.lamp(x + 0.5, Hd - 4, 6, 0.9);
  }
  // floodlights from the ceiling, on a wide grid
  for (let x = 8; x < Wd - 4; x += 12) for (let y = 18; y < Hd - 5; y += 12) G.lamp(x + 0.5, y + 0.5, 8, 1);
  // the station at the Core end: a platform with screen doors, open onto the deck
  const x0 = 4,
    x1 = 20,
    cx = (x0 + x1 + 1) / 2;
  G.rect(x0, 7, x1, 8, "platform", A.n + " Station · platform");
  G.rect(x0, 9, x1, 13, "station", A.n + " Station");
  G.rect(x0, 7, x1, 8, "platform", "Platform");
  for (let y = 7; y <= 13; y++) for (let x = x0; x <= x1; x++) G.slab(x, y, 6.4, 7, 1, 1);
  for (const x of [x0, x1]) G.solid(x, 13, 7, -5, "X");
  G.tram(Z.id, cx, 5.5, -PI / 2, cx - 2.5, 8.1, -PI / 2);
  for (let x = x0; x <= x1; x++) if ((x - x0) % 4 !== 2) G.props.push({ m: "psd", x: x + 0.5, y: 7.06, fa: PI / 2, keep: 1 });
  G.prop("stationsign", cx + 3.5, 7.4, PI / 2, 1);
  for (const x of [x0 + 2, x1 - 2]) G.prop("bench", x + 0.5, 8.5, -PI / 2, 1);
  for (let x = x0 + 1; x <= x1; x += 4) G.lamp(x + 0.5, 8, 4.5, 1.15);
  for (let k = 0; k < 3; k++) G.vox.push({ m: PROP_M.tram2, x: (k * Wd) / 3, y: 2.5, z: 0, fa: -PI / 2, sp: 7 });
  G.graph([10, 40, 70, 100, 130, 160, 190], [11, 30, 50]);
  const fl = [];
  for (let y = 0; y < Hd; y++)
    for (let x = 0; x < Wd; x++) {
      const c = G.cat[I(x, y)];
      fl.push(
        c === "rail"
          ? [null, MAGE, MAGB, MAGE, MAGE, MAGB, MAGE][y]
          : c === "platform"
            ? y === 7
              ? PLATF
              : MARBLE
            : c === "station"
              ? MARBLE
              : DECKF[x % 8 === 4 && y % 8 === 4 ? 1 : 0],
      );
    }
  const L = G.finish({
    id: aid,
    n: A.n,
    kind: "arm",
    CFL: fl,
    CCL: fl,
    zoneAt: () => Z,
    def: null,
    tick: dt => {
      for (const v of L.vox) {
        v.x += v.sp * dt;
        if (v.x > Wd + 8) v.x = -8;
      }
    },
  });
  return L;
}
// --- the loading bay: docking pads under a ceiling forty storeys up, open to space along one side; the tram terminal walled off behind ---
function genBay() {
  const ri = (a, b) => a + ((rnd() * (b - a + 1)) | 0),
    rpk = a => a[(rnd() * a.length) | 0];
  seed = 4242;
  const G = lvlBase(112, 66, 40),
    { Wd, Hd, CE, map } = G,
    I = (x, y) => y * Wd + x;
  G.rect(1, 2, Wd - 2, 52, "deck", "Docking deck");
  for (let x = 1; x < Wd - 1; x++) G.solid(x, 1, CE, -1, x % 12 === 6 ? "X" : "M");
  const pads = [];
  for (let r = 0; r < 3; r++)
    for (let c = 0; c < 9; c++) {
      const x0 = 4 + c * 12,
        y0 = 6 + r * 13;
      if (r === 2 && c === 0) continue;
      pads.push({ x0, y0, x1: x0 + 6, y1: y0 + 6, n: "Pad " + (r * 9 + c + 11) });
    }
  pads.push({ x0: 6, y0: 45, x1: 12, y1: 51, n: "Pad 7 · your skiff", mine: 1 });
  for (const p of pads) {
    for (let y = p.y0; y <= p.y1; y++)
      for (let x = p.x0; x <= p.x1; x++) {
        G.cat[I(x, y)] = y === p.y0 ? "padn" : y === p.y1 ? "pads" : x === p.x0 ? "padw" : x === p.x1 ? "pade" : "pad";
        G.rn[I(x, y)] = p.n;
      }
    const cx = (p.x0 + p.x1 + 1) / 2,
      cy = (p.y0 + p.y1 + 1) / 2;
    for (const [dx, dy] of [
      [-3.3, -3.3],
      [3.3, -3.3],
      [-3.3, 3.3],
      [3.3, 3.3],
    ])
      G.lamp(cx + dx, cy + dy, 5, 1.2);
    G.lamp(cx, cy, 6, 1);
    if (p.mine) G.prop("skiffx", cx, cy, PI / 2, 1);
    else if (rnd() < 0.82) G.prop(rpk(SHIPS), cx, cy, rpk([0, PI / 2, PI, -PI / 2]), 1);
  }
  G.bld(4, 32, 10, 37, { h: 9, sty: "rust", kind: "chrome", name: "The Scratched Door", zone: "bay" });
  G.lamp(10.5, 31.5, 2.5, 0.7); // Sable's hidden workshop behind an unmarked rust door, where pad 7's row has a gap
  // gantry pillars between the pads, walkways strung between them high up
  for (let r = 0; r < 3; r++)
    for (let c = 0; c <= 9; c++) {
      const x = c * 12 + 1,
        y = 9 + r * 13;
      if (x < 1 || x > Wd - 3) continue;
      G.solid(x, y, CE, -1, "X");
      G.solid(x + 1, y, CE, -1, "X");
    }
  for (let r = 0; r < 3; r++) {
    const y = 9 + r * 13;
    for (let x = 2; x < Wd - 2; x++) if (G.isOpen(x, y)) G.slab(x, y, 18 + r * 4, 18.6 + r * 4, 6);
  }
  for (let k = 0; k < 26; k++) {
    const x = ri(16, Wd - 4),
      y = ri(44, 51);
    G.prop(rpk(["cont", "cont", "cont2", "crate", "stack"]), x + 0.5, y + 0.5, rpk([0, PI / 2]));
  }
  // the Spine Line terminal: a wall with two great gates, a concourse under a roof, the platform and the tracks
  const T = G.bld(1, 53, Wd - 2, 53, { h: 14, sty: "ornate", kind: "station", name: "Spine Line Terminal", enter: false });
  for (const gx of [15, 58])
    for (let x = gx; x <= gx + 2; x++) {
      G.open(x, 53, "gate", "Terminal gate");
      G.bix[I(x, 53)] = T.id;
      G.slab(x, 53, 4.5, 14, 7);
      G.lamp(x + 0.5, 52.3, 3.5, 1.2);
    }
  G.rect(2, 54, Wd - 3, 58, "station", "Spine Line Terminal");
  G.rect(2, 59, Wd - 3, 60, "platform", "Spine Line Terminal · platform");
  G.rect(2, 61, Wd - 3, 64, "rail", "The Spine Line");
  for (let y = 61; y <= 64; y++) for (let x = 1; x < Wd - 1; x++) G.nowalk[I(x, y)] = 1;
  for (let y = 54; y <= 64; y++) for (let x = 2; x <= Wd - 3; x++) G.slab(x, y, 10.4, 11, 1, 1);
  for (let x = 8; x < Wd - 6; x += 10) for (const y of [56]) G.solid(x, y, 11, -5, "X");
  G.tram("bay", 40, 62.5, -PI / 2, 36.5, 60.2, PI / 2);
  for (let x = 3; x <= Wd - 4; x++) if (x % 4 !== 2) G.props.push({ m: "psd", x: x + 0.5, y: 60.94, fa: -PI / 2, keep: 1 });
  for (let t = 0, k = 0; t < 900 && k < 8; t++) {
    const x = 2 + ((hsh(t, 5, 11) * (Wd - 4)) | 0),
      y = 2 + ((hsh(t, 6, 11) * 50) | 0);
    if (G.isOpen(x, y) && G.cat[I(x, y)] === "deck")
      (G.props.push({ m: "loot", x: x + 0.5, y: y + 0.5, fa: t, key: "bay:" + x + ":" + y }), k++);
  }
  G.prop("jobboard", 20, 54.6, -PI / 2, 1);
  G.prop("stationsign", 44, 59.4, PI / 2, 1);
  G.prop("statue", 30, 56, PI / 2, 1);
  G.prop("fountain", 75, 56.5, 0, 1);
  for (const x of [20, 50, 68, 90]) G.prop("bench", x + 0.5, 58.5, PI / 2);
  for (const x of [24, 64, 96]) G.prop("kiosk", x + 0.5, 55, 0);
  for (const x of [12, 46, 84]) G.prop("console", x + 0.5, 54.4, PI / 2);
  for (let x = 6; x < Wd - 4; x += 8) G.lamp(x + 0.5, 57, 5, 1.15);
  for (let x = 6; x < Wd - 6; x += 10) G.lamp(x + 0.5, 3.5, 6, 0.8);
  for (let k = 0; k < 9; k++) {
    const m = PROP_M[rpk(["lander", "lander", "hauler", "freighter"])];
    G.vox.push({
      m,
      x: 6 + k * 12 + rnd() * 4,
      y: rnd() * 40,
      z: 8 + rnd() * 20,
      fa: 0,
      dir: rnd() < 0.5 ? 1 : -1,
      sp: 2 + rnd() * 3,
      y0: -8,
      y1: 30 + rnd() * 12,
    });
  }
  G.vox.push({ m: PROP_M.tram2, x: 0, y: 64.5, z: 0, fa: -PI / 2, sp: 6, tram: 1 });
  for (let k = 0; k < 6; k++)
    G.vox.push({
      m: PROP_M.drone,
      x: 8 + k * 17,
      y: 4 + rnd() * 40,
      z: 4 + rnd() * 4,
      fa: 0,
      dir: rnd() < 0.5 ? 1 : -1,
      sp: 1.5 + rnd() * 1.5,
      y0: 3,
      y1: 50,
    });
  const xs = [];
  for (let c = 0; c <= 9; c++) xs.push(c * 12 + 2.5);
  const ys = [4, 16, 29, 42, 51.5, 56];
  G.extra.push([16, 53.5], [59, 53.5]);
  G.graph(xs.filter(x => x < Wd - 2).concat([16, 59]), ys);
  G.walkers(
    46,
    "bay-",
    () => true,
    () => ({ n: rpk(["Dock worker", "Pilot", "Customs officer", "Traveller", "Cargo hand", "Guard"]), z: "bay", night: 0 }),
  );
  const fl = [];
  for (let y = 0; y < Hd; y++)
    for (let x = 0; x < Wd; x++) {
      const c = G.cat[I(x, y)],
        h = hsh(x, y, 61);
      fl.push(
        c === "padn"
          ? PADF[0]
          : c === "pads"
            ? PADF[1]
            : c === "padw"
              ? PADF[2]
              : c === "pade"
                ? PADF[3]
                : c === "station" || c === "gate"
                  ? MARBLE
                  : c === "platform"
                    ? y === 60
                      ? PLATFS
                      : MARBLE
                    : c === "rail"
                      ? [MAGE, MAGB, MAGE, MAGB][y - 61]
                      : FLT[0][(h * 4) | 0],
      );
    }
  // the platform edge faces the tracks to the south: flip it
  const L = G.finish({
    id: "bay",
    n: "Loading Bay",
    kind: "bay",
    CFL: fl,
    CCL: fl,
    skyp: BAYSKY,
    zoneAt: () => ZBAY,
    def: null,
    edge: (x, y) => (y > 53 ? "ornate" : null),
    skiff: { x: 9.5, y: 48.5, ex: 14.4, ey: 48.5, ea: 0 },
    tick: dt => {
      for (const v of L.vox) {
        if (v.tram) {
          v.x += v.sp * dt;
          if (v.x > Wd + 8) v.x = -8;
          continue;
        }
        v.y += v.dir * v.sp * dt;
        if (v.y > v.y1) {
          v.y = v.y1;
          v.dir = -1;
        }
        if (v.y < v.y0) {
          v.y = v.y0;
          v.dir = 1;
        }
        v.fa = v.dir > 0 ? 0 : PI;
      }
    },
  });
  L.plazas.bay = { x: 20, y: 50 };
  return L;
}
// --- the Core: the reactor column in a round hall, rings of walkway around it, the temple and the archive ---
function genCore() {
  const rpk = a => a[(rnd() * a.length) | 0];
  seed = 777;
  const G = lvlBase(72, 76, 36),
    { Wd, Hd, CE } = G,
    cx = 36,
    cy = 34,
    I = (x, y) => y * Wd + x;
  for (let y = 1; y < Hd - 1; y++)
    for (let x = 1; x < Wd - 1; x++) {
      const d = Math.hypot(x + 0.5 - cx, y + 0.5 - cy);
      if (d < 6.4) G.solid(x, y, CE, -3);
      else if (d < 9) G.open(x, y, "walk", "Reactor walk");
      else if (d < 9.7 && !(Math.abs(x + 0.5 - cx) < 1.5 || Math.abs(y + 0.5 - cy) < 1.5)) G.solid(x, y, 1, -1, "X");
      else if (d < 31) G.open(x, y, "hall", "Core hall");
    }
  G.bld(28, 4, 44, 9, { h: 14, sty: "jade", kind: "temple", name: "The Quiet Hall", zone: "core" });
  G.bld(5, 28, 10, 40, { h: 12, sty: "ornate", kind: "archive", name: "The Fleet Archive", zone: "core" });
  G.bld(61, 28, 66, 40, { h: 18, sty: "clean", kind: "office", name: "Reactor Control", zone: "core" });
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * PI * 2 + PI / 8,
      x = (cx + Math.cos(a) * 16) | 0,
      y = (cy + Math.sin(a) * 16) | 0;
    G.solid(x, y, CE, -5, "X");
  }
  for (let y = 1; y < Hd - 1; y++)
    for (let x = 1; x < Wd - 1; x++) {
      const d = Math.hypot(x + 0.5 - cx, y + 0.5 - cy);
      if (!G.isOpen(x, y)) continue;
      if (d >= 12 && d < 13) G.slab(x, y, 10, 10.6, 6);
      if (d >= 19 && d < 20) G.slab(x, y, 20, 20.6, 6);
    }
  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * PI * 2;
    G.prop("crystal", cx + Math.cos(a) * 10.6, cy + Math.sin(a) * 10.6, a);
    G.prop(k % 2 ? "statue" : "obelisk", cx + Math.cos(a + 0.5) * 24, cy + Math.sin(a + 0.5) * 24, a + PI, 1);
  }
  // the station, on the south side of the hall
  G.rect(24, 62, 48, 66, "station", "Core Station");
  G.rect(24, 67, 48, 68, "platform", "Core Station · platform");
  G.rect(1, 69, Wd - 2, 72, "rail", "The Spine Line");
  for (let y = 69; y <= 72; y++) for (let x = 1; x < Wd - 1; x++) G.nowalk[I(x, y)] = 1;
  for (let y = 62; y <= 72; y++) for (let x = 24; x <= 48; x++) if (G.isOpen(x, y)) G.slab(x, y, 8.4, 9, 1, 1);
  for (const x of [28, 44]) G.solid(x, 64, 9, -5, "X");
  G.tram("core", 36, 70.5, -PI / 2, 33, 68.2, PI / 2);
  for (let x = 25; x <= 47; x++) if (x % 4 !== 2) G.props.push({ m: "psd", x: x + 0.5, y: 68.94, fa: -PI / 2, keep: 1 });
  for (let t = 0, k = 0; t < 900 && k < 5; t++) {
    const x = 2 + ((hsh(t, 5, 12) * (Wd - 4)) | 0),
      y = 2 + ((hsh(t, 6, 12) * 60) | 0);
    if (G.isOpen(x, y) && G.cat[I(x, y)] === "hall")
      (G.props.push({ m: "loot", x: x + 0.5, y: y + 0.5, fa: t, key: "core:" + x + ":" + y }), k++);
  }
  G.prop("jobboard", 30, 62.6, -PI / 2, 1);
  G.prop("stationsign", 40, 67.4, PI / 2, 1);
  for (const x of [26, 46]) G.prop("bench", x + 0.5, 66.5, PI / 2);
  G.vox.push({ m: PROP_M.tram2, x: 0, y: 72.5, z: 0, fa: -PI / 2, sp: 6, tram: 1 });
  for (let k = 0; k < 12; k++) {
    const a = (k / 12) * PI * 2;
    G.lamp(cx + Math.cos(a) * 7.7, cy + Math.sin(a) * 7.7, 4, 1.3);
    G.lamp(cx + Math.cos(a) * 22, cy + Math.sin(a) * 22, 6, 0.9);
  }
  for (let x = 26; x <= 46; x += 5) G.lamp(x + 0.5, 65, 4.5, 1.1);
  const xs = [],
    ys = [];
  for (let v = 5.5; v < 70; v += 6) {
    xs.push(v);
    ys.push(v - 2);
  }
  ys.push(65);
  G.graph(xs, ys);
  G.walkers(
    34,
    "core-",
    () => true,
    () => ({ n: rpk(["Engineer", "Earthbound monk", "Pilgrim", "Archivist", "Traveller", "Guard"]), z: "core", night: 0 }),
    0.45,
  );
  const fl = [];
  for (let y = 0; y < Hd; y++)
    for (let x = 0; x < Wd; x++) {
      const c = G.cat[I(x, y)],
        h = hsh(x, y, 62);
      fl.push(
        c === "walk"
          ? FLT[1][0]
          : c === "station"
            ? MARBLE
            : c === "platform"
              ? y === 68
                ? PLATFS
                : MARBLE
              : c === "rail"
                ? [MAGE, MAGB, MAGE, MAGB][y - 69]
                : (Math.hypot(x + 0.5 - cx, y + 0.5 - cy) | 0) % 6 === 0
                  ? MOSAIC[2]
                  : FLT[0][(h * 4) | 0],
      );
    }
  const L = G.finish({
    id: "core",
    n: "The Core",
    kind: "core",
    CFL: fl,
    CCL: fl,
    zoneAt: () => ZCORE,
    def: null,
    tick: dt => {
      for (const v of L.vox) {
        v.x += v.sp * dt;
        if (v.x > Wd + 8) v.x = -8;
      }
    },
  });
  L.plazas.core = { x: cx + 12, y: cy };
  return L;
}
// --- your skiff: the old spire map, cut down to just the ship ---
function genSkiff() {
  const L0 = LEVELS.spire;
  const map = L0.MAP.map((r, y) => (y < 18 ? Array.from(r).map(() => "#") : Array.from(r)));
  return {
    id: "skiff",
    n: "Your skiff",
    kind: "skiff",
    MW: L0.MW,
    MH: L0.MH,
    MAP: map,
    FLR: L0.FLR,
    CFL: L0.CFL,
    CCL: L0.CCL,
    PROPS: L0.PROPS.filter(p => p.y >= 18),
    LAMPS: L0.LAMPS.filter(l => l.y >= 17.5),
    NPCS: [],
    region: () => "Your skiff",
  };
}
// build a place the first time you go there: map, light and dust
// places written as data: each file in content/places calls addPlace with its layout; getLevel builds it on first visit
const PLACE_DEFS = {};
function addPlace(def) {
  PLACE_DEFS[def.id] = def;
}
// build a place from its data: rooms carved out of solid wall, special tiles, props, lamps, things you can use, enemies
// (with facing, patrol route and extra fields), people, then extra fields copied onto the level as they are
function buildPlace(def) {
  const L = genDeck(def.id, def.w, def.h, def.rooms, k => {
    for (const [ch, cells] of Object.entries(def.tiles || {})) for (const [x, y] of cells) k.map[y][x] = ch;
    for (const [m, x, y, fa, o] of def.props || []) k.put(m, x, y, fa, o);
    for (const l of def.lamps || []) k.lamps.push({ fl: 0, ...l });
    for (const t of def.things || []) k.things.push(t);
    for (const e of def.enemies || []) {
      const f = mkFoe(e.x, e.y);
      f.fa = e.fa || 0;
      if (e.patrol) f.pat = e.patrol;
      Object.assign(f, e.o || {});
      k.enemies.push(f);
    }
    for (const n of def.people || []) k.npcs.push(n);
  });
  L.n = def.name;
  L.def = { id: def.id, n: def.name, d: def.about || "" };
  L.region = () => def.name;
  if (def.stealth) L.stealth = 1;
  if (def.spawn) L.spawn = def.spawn;
  return Object.assign(L, def.extra || {});
}
function getLevel(id) {
  if (LEVELS[id]) return LEVELS[id];
  const L = PLACE_DEFS[id]
    ? buildPlace(PLACE_DEFS[id])
    : id === "vigil"
      ? genVigil()
      : id === "skiff"
        ? genSkiff()
        : id === "bay"
          ? genBay()
          : id === "core"
            ? genCore()
            : ARMS[id]
              ? genArm(id)
              : genInside(id);
  const keep = { MW, MH, MAP, FLR, CFL, CCL, DOORS, PROPS, LAMPS, LMW, LMH, LMS, LMF, LM, DUST, NPCS, region };
  ({ MW, MH, MAP, PROPS, LAMPS } = L);
  DOORS = {};
  for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) if (MAP[y][x] === "D") DOORS[y * MW + x] = { x, y, open: 0 };
  L.DOORS = DOORS;
  bakeLight();
  Object.assign(L, { LMW, LMH, LMS, LMF, LM });
  seed = id.length * 31 + 7;
  makeDust(L.kind === "arm" ? 260 : L.kind === "skiff" ? 40 : 120);
  L.DUST = DUST;
  ({ MW, MH, MAP, FLR, CFL, CCL, DOORS, PROPS, LAMPS, LMW, LMH, LMS, LMF, LM, DUST, NPCS, region } = keep);
  // interiors are cheap to rebuild: keep only the last few
  if (id.startsWith("in:")) {
    const ins = Object.keys(LEVELS).filter(k => k.startsWith("in:") && LEVELS[k] !== CUR);
    while (ins.length > 8) delete LEVELS[ins.shift()];
  }
  return (LEVELS[id] = L);
}
// --- the Spine Line: one tram line from the bay through the Core and out along both arms ---
const tramNear = () =>
  PROPS.find(
    p => (p.m === "tram" || p.m === "tram2") && p.stop && Math.abs(P.x - p.x) < p.hx + 2.6 && Math.abs(P.y - p.y) < p.hy + 2.4,
  );
function openTram() {
  const t = tramNear(),
    here = t && t.stop;
  say(
    { name: "Spine Line", spr: portraitTram },
    "The Spine Line runs from the Loading Bay up through the Core and out along both arms. Where to?",
    STOPS.filter(s => s.id !== here)
      .map(s => ({
        t: (s.arm && s.arm !== s.n ? s.arm.split(" ")[0] + " · " : "") + s.n + " · " + s.tag,
        act: () => {
          close();
          rideTram(s.id);
        },
      }))
      .concat([bye("Stay here.")]),
  );
}
function rideTram(id) {
  const s = ZONEDEF[id];
  MODE = "tram";
  TRAM = { to: s, t: 0, skip: 0, dur: s.lvl === CUR.id ? 2 : 3.6 };
  setPrompt(null);
  snd("door");
  $("zcap").style.display = "block";
  $("zcap").textContent = "SPINE LINE · NEXT STOP: " + s.n.toUpperCase();
}
function updTram(dt) {
  TRAM.t += dt;
  if (keys.KeyE || keys.Space || keys.Enter) TRAM.skip = 1;
  if (TRAM.t < TRAM.dur && !(TRAM.skip && TRAM.t > 0.4)) return;
  const s = TRAM.to,
    L = getLevel(s.lvl),
    p = L.stops[s.id];
  TRAM = null;
  $("zcap").style.display = "none";
  useLevel(L);
  goWalk(p.x, p.y, p.a);
  S.clock += s.lvl === CUR.id ? 4 : 10;
  snd("door");
  toast(s.n + "<br><small>" + s.d + "</small>", 3.5);
}
