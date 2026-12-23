// ===== items: what you carry, by category, each with a voxel model; and the suit menu's Equipment screen =====
// The Equipment screen (a tab in 18b-menu): category buttons along the top (Weapons, Armour, Aid, Gadgets, Ammo), a
// scrollable list of that category's items under them, and the picked item turning slowly as a large 3D render beside
// the list, with what it does and a button to equip or use it. Along the bottom, everything you wear now, each with a
// small render; picking one jumps to it. Moving the focus onto a category opens it, like moving onto a list entry
// picks it, so the pad never needs a second press to browse.
// Items are built from the game's own data (WVARS guns, ARMORS, stims, noise-makers, cells): ITEM_CATS lists them.
// An item: { id, n name, q short line, d what it does, mods (stat modifiers, 05b), model() voxels {X,Y,Z,g},
// worn (in use now), owned (you have it), act: [label, fn] or null }. Guns use their real models (gunModel, 04c);
// the rest have small models here (ITEM_MODELS). Until inventory exists (PLAN step 1), you own every variant of your two
// gun types and the armour you wear; the other armour shows what the stall sells.
let EQ_CAT = "weapons"; // the open category

// ---- small voxel models for things that aren't guns: x across, y front to back, z up; colours 16+ glow (like guns)
function voxModel(X, Y, Z, fn) {
  const g = new Uint8Array(X * Y * Z).fill(255);
  const box = (x0, x1, y0, y1, z0, z1, c) => {
    for (let z = Math.max(0, z0); z <= Math.min(Z - 1, z1); z++)
      for (let y = Math.max(0, y0); y <= Math.min(Y - 1, y1); y++)
        for (let x = Math.max(0, x0); x <= Math.min(X - 1, x1); x++) g[(z * Y + y) * X + x] = c;
  };
  const cyl = (cx, cy, r, z0, z1, c) => {
    for (let y = 0; y < Y; y++)
      for (let x = 0; x < X; x++) if ((x + 0.5 - cx) ** 2 + (y + 0.5 - cy) ** 2 <= r * r) box(x, x, y, y, z0, z1, c);
  };
  fn({ box, cyl, E: 255 });
  return { X, Y, Z, g };
}
// a torso piece, shaped by rounded slices from hips to shoulders: body colour, trim colour, how bulky (0 to 2), and
// a glowing strip or not. The front faces +y
function armourModel(c, t, bulk, glow) {
  const X = 30,
    Y = 18,
    Z = 32,
    cx = 15,
    cy = 9;
  return voxModel(X, Y, Z, ({ box }) => {
    for (let z = 0; z < 27; z++) {
      const f = z / 26,
        hw = 8.5 + bulk * 0.8 + (f < 0.35 ? -f * 2 : (f - 0.35) * 5.5), // half width: hips, a waist, a broad chest
        hd = 4 + bulk * 0.7 + (f > 0.4 && f < 0.85 ? 0.8 : 0), // half depth
        arm = z >= 15 && z <= 23; // the armholes cut into the sides
      for (let y = 0; y < Y; y++)
        for (let x = 0; x < X; x++) {
          const dx = (x + 0.5 - cx) / hw,
            dy = (y + 0.5 - cy) / hd;
          if (dx * dx + dy * dy > 1) continue;
          if (arm && Math.abs(x + 0.5 - cx) > hw - 2.2 - bulk * 0.3) continue;
          if (z >= 21 && Math.abs(x + 0.5 - cx) < 4.5 + (z - 21) * 0.4) continue; // the neck opening
          const band = z <= 1 || (z % (5 - bulk) === 0 && z > 3 && z < 20 && y > cy);
          box(x, x, y, y, z, z, band ? t : c);
        }
    }
    // shoulder straps
    for (const x0 of [cx - 9, cx + 4]) box(x0, x0 + 4, cy - 3, cy + 3, 25, 27 + bulk, t);
    // front plates on heavier pieces, and a light down the middle
    if (bulk)
      for (const [x0, x1] of [
        [cx - 7, cx - 2],
        [cx + 1, cx + 6],
      ])
        box(x0, x1, cy + 4 + bulk, cy + 5 + bulk, 8, 18, bulk > 1 ? 14 : c);
    if (glow) box(cx - 1, cx, cy + 5 + bulk, cy + 6 + bulk, 4, 18, glow);
  });
}
const ITEM_MODELS = {
  wrap: () => armourModel(14, 1, 0, 0),
  vest: () => armourModel(9, 15, 1, 0),
  plate: () => armourModel(13, 14, 2, 16 + 11),
  // an injector: white body, a green window, a red cap, a needle
  stim: () =>
    voxModel(10, 10, 26, ({ cyl, box }) => {
      cyl(5, 5, 3.6, 4, 19, 12);
      box(4, 5, 1, 1, 7, 16, 16 + 5);
      cyl(5, 5, 4.2, 19, 22, 2);
      cyl(5, 5, 4.2, 2, 4, 15);
      box(4, 5, 4, 5, 0, 1, 13);
      box(2, 7, 4, 5, 23, 24, 15);
    }),
  // a noise-maker: a flat puck with a yellow light and a short aerial
  decoy: () =>
    voxModel(18, 18, 14, ({ cyl, box }) => {
      cyl(9, 9, 8.5, 0, 4, 15);
      cyl(9, 9, 7, 5, 6, 14);
      cyl(9, 9, 3, 7, 7, 16 + 4);
      for (let i = 0; i < 6; i++) box(1 + i * 3, 1 + i * 3, 0, 0, 1, 3, 13); // grip ridges on one side
      box(13, 13, 13, 13, 6, 13, 13);
    }),
  // suit sealant: a squat orange canister with a nozzle and a hazard band
  seal: () =>
    voxModel(12, 12, 22, ({ cyl, box }) => {
      cyl(6, 6, 5, 0, 15, 3);
      for (let z = 4; z <= 7; z++) cyl(6, 6, 5.2, z, z, z & 1 ? 4 : 15); // the hazard band
      cyl(6, 6, 3, 16, 17, 15);
      cyl(6, 6, 1.5, 18, 21, 13);
      box(6, 9, 5, 6, 20, 21, 13);
    }),
  // charge packs (ammo): three batteries with cyan bands
  cells: () =>
    voxModel(22, 8, 16, ({ box }) => {
      for (const x of [1, 8, 15]) {
        box(x, x + 5, 1, 6, 0, 12, 15);
        box(x, x + 5, 0, 7, 4, 5, 16 + 11);
        box(x + 2, x + 3, 3, 4, 13, 14, 13);
      }
    }),
};

// ---- the categories and their items
const MOD_NAMES = {
  damage: "Damage",
  fireCd: "Time between shots",
  mag: "Magazine",
  reload: "Reload time",
  spread: "Spread",
  gunNoise: "Gun noise",
  pellets: "Pellets",
  ammo: "Spare packs",
  walk: "Walk speed",
  run: "Run speed",
  zoom: "Zoom",
  recoil: "Recoil",
  pierce: "Goes through",
  arc: "Arcs to the next guard",
  leech: "Heals you",
  burst: "Burst",
  semi: "One shot per pull",
  stealth: "Stealth",
  melee: "Punch damage",
  armorPierce: "Armour piercing",
  stamina: "Stamina",
  dodgeCd: "Dodge cooldown",
  stimHeal: "Stim healing",
};
// a list of stat modifiers in words: "Damage +35% · Magazine +6"
const modsText = mods =>
  Object.entries(mods || {})
    .map(([k, m]) => {
      const v = m.mul != null && m.mul !== 1 ? (m.mul > 1 ? "+" : "−") + Math.round(Math.abs(m.mul - 1) * 100) + "%" : "";
      const a = m.add ? (m.add > 0 ? "+" : "−") + Math.abs(+m.add.toFixed(2)) : "";
      return (MOD_NAMES[k] || k) + " " + (a || v);
    })
    .join(" · ");
// the two gun types you carry: your build's, and its sidearm
const carriedGunTypes = () => {
  const t = mainGunType();
  return [t, sidearmOf(t)];
};
// carry a variant of one of your gun types; it comes with a full magazine if it's the one in your hands
function equipVariant(t, i) {
  WPICK[t] = i;
  wearWeapon();
  if (gunKind() === t) {
    S.mag = MAGN();
    S.supp = WVARS[t][i].supp ? 1 : 0;
  }
  snd("draw");
}
// a body wearing a set of gear (slot to id), as raw voxels for the turning render
function personModel(worn, chest) {
  const o = { ...LOOK, you: true, belt: 15, ...gearLook(worn), cy: {} };
  if (chest !== undefined && o.plates) o.plates = { ...o.plates, chest };
  return voxPerson(o, "idle").raw;
}
const SLOT_NAMES = { outfit: "Outfit", head: "Helmet", arms: "Arm armour", legs: "Leg armour", suit: "Space suit" };
// the gear for one slot (18a): shown on your body, with the rest of what you wear (no suit over an outfit you look at)
const gearItems = slot => () =>
  Object.entries(GEAR)
    .filter(([, g]) => g.slot === slot)
    .map(([id, g]) => {
      const worn = GEAR_ST.worn[slot] === id && !(slot === "outfit" && P && P.disguise), // a uniform over it (18e)
        set = { ...GEAR_ST.worn, [slot]: id, ...(slot !== "suit" ? { suit: null } : {}) },
        acts = [worn ? (slot === "outfit" ? null : ["Take it off", () => wearGear(id)]) : ["Wear it", () => wearGear(id)]].filter(
          Boolean,
        );
      if (slot === "suit" && worn && suitAp(id) < g.ap && GEAR_ST.seal > 0)
        acts.push(["Seal it · " + GEAR_ST.seal + " left", sealSuit]);
      return {
        id,
        n: g.n,
        q: slot === "suit" ? Math.ceil(suitAp(id)) + " / " + g.ap + " integrity" : g.g || SLOT_NAMES[slot],
        d: g.d,
        mods: g.mods,
        stats: gearStats(id),
        mkey: "body:" + JSON.stringify(set),
        model: () => personModel(set),
        worn,
        owned: true,
        acts: acts.filter(Boolean),
      };
    });
// ---- numbers for the stats panel. A stat row: [label, text, bar (0 to 1) or null]
const GUN_WT = { pistol: 1.1, cannon: 1.9, smg: 2.4, rifle: 3.6, sniper: 6.2, scatter: 3.8, heavy: 9.5, smart: 3.1 };
const ARMOR_WT = { wrap: 3, vest: 6, plate: 14 };
// a gun's own numbers, from its type and variant (before your build and skills)
function gunNumbers(t, i) {
  const ms = [WTYPES[t].mods, WVARS[t][i].mods],
    st = (k, b) => {
      let a = 0,
        m = 1;
      for (const x of ms) if (x[k]) ((a += x[k].add || 0), (m *= x[k].mul ?? 1));
      return (b + a) * m;
    },
    dmg = SHOT.body * st("damage", 1),
    rpm = 60 / st("fireCd", 0.26);
  return {
    dmg,
    rpm,
    dps: (dmg * rpm) / 60,
    mag: Math.round(st("mag", 12)),
    rel: st("reload", 1.25),
    acc: 1 / st("spread", 1),
    noise: st("gunNoise", 1),
    pel: Math.round(st("pellets", 1)),
  };
}
// the best of each number across every gun, so bars compare guns with each other
let GUN_MAX = null;
function gunMax() {
  if (GUN_MAX) return GUN_MAX;
  GUN_MAX = {};
  for (const t in WVARS)
    WVARS[t].forEach((v, i) => {
      const n = gunNumbers(t, i);
      for (const k in n) GUN_MAX[k] = Math.max(GUN_MAX[k] || 0, n[k]);
    });
  return GUN_MAX;
}
// the bars for a gun on the Inventory screen: [name, value, share of the best]
function gunStats(t, i) {
  const n = gunNumbers(t, i),
    M = gunMax();
  return [
    ["Damage", Math.round(n.dmg) + (n.pel > 1 ? " (" + n.pel + " pellets)" : ""), n.dmg / M.dmg],
    ["Fire rate", Math.round(n.rpm) + " a min", n.rpm / M.rpm],
    ["Damage a second", Math.round(n.dps), n.dps / M.dps],
    ["Magazine", n.mag, n.mag / M.mag],
    ["Reload", n.rel.toFixed(2) + " s", Math.min(1, 0.45 / n.rel)],
    ["Accuracy", "spread " + Math.round(100 / n.acc) + "%", n.acc / M.acc],
    ["Noise", Math.round(n.noise * 100) + "%", n.noise / M.noise],
    ["Handling", WHEFT[t].heft < 0.2 ? "quick" : WHEFT[t].heft < 0.5 ? "steady" : "sluggish", 1 - 0.85 * WHEFT[t].heft],
    ["Weight", GUN_WT[t] + " kg", null],
  ];
}
// a piece of gear's numbers: rating, durability, weight, value
function gearStats(id) {
  const g = GEAR[id],
    d = gearDur(id),
    suit = g.slot === "suit";
  if (!g.dur)
    return [
      ["Armour", "none: clothes don't protect", null],
      ["Weight", g.wt + " kg", null],
      ["Value", g.cr + " PC", null],
    ];
  return [
    !suit && ["Armour rating", Math.round(gearAr(id)) + (gearAr(id) < g.ar ? " of " + g.ar : ""), g.ar / 32],
    !suit && ["Stops of a hit there", Math.round(armorCut(gearAr(id)) * 100) + "%", armorCut(gearAr(id))],
    [suit ? "Integrity" : "Durability", Math.ceil(d) + " / " + g.dur, d / g.dur],
    suit && ["Takes first of each hit", Math.round(SUIT.share * 100) + "%", SUIT.share],
    suit && ["Repairs with", "Suit sealant only", null],
    ["Weight", g.wt + " kg", null],
    ["Value", g.cr + " PC", null],
  ].filter(Boolean);
}
// put on another chest piece from your locker: it keeps the share of durability the old one had (no free mend)
function swapArmor(k) {
  const share = armorNow().dur ? S.ap / armorNow().dur : 1;
  wearArmor(k);
  S.ap = ARMORS[k].dur * share;
  if (P) buildPlayer();
  snd("draw");
}
// chest armour: the body armour pieces (14-armor), drawn as chest plates on you
const chestItems = () =>
  ["wrap", "vest", "plate"].map(k => {
    const a = ARMORS[k];
    return {
      id: k,
      n: a.n,
      q: "rating " + a.ar,
      d:
        `A hit to the chest does ${Math.round(armorCut(a.ar) * 100)}% less damage while it's whole; it stops less as it wears.` +
        (S.armor === k ? ` Durability ${Math.ceil(S.ap)} of ${a.dur}.` : ""),
      mods: a.mods,
      stats: [
        ["Armour rating", a.ar, a.ar / 60],
        ["Stops of a chest hit", Math.round(armorCut(a.ar) * 100) + "%", armorCut(a.ar)],
        ["Durability", (S.armor === k ? Math.ceil(S.ap) + " / " : "") + a.dur, S.armor === k ? S.ap / a.dur : 1],
        ["Weight", ARMOR_WT[k] + " kg", null],
        ["Value", a.cr + " PC", null],
      ],
      mkey: "chest:" + k + JSON.stringify(GEAR_ST.worn),
      model: () => personModel({ ...GEAR_ST.worn, suit: null }, ARMOR_PLATE[k]),
      worn: S.armor === k,
      owned: true,
      acts: S.armor === k ? [] : [["Wear it", () => swapArmor(k)]],
    };
  });
const ITEM_CATS = [
  { id: "outfit", n: "Outfits", items: () => [...uniformItems(), ...gearItems("outfit")()] }, // uniforms you took: 18e
  { id: "head", n: "Helmets", items: gearItems("head") },
  { id: "armour", n: "Chest armour", items: () => chestItems() },
  { id: "arms", n: "Arm armour", items: gearItems("arms") },
  { id: "legs", n: "Leg armour", items: gearItems("legs") },
  {
    id: "weapons",
    n: "Weapons",
    items: () =>
      carriedGunTypes().flatMap((t, slot) =>
        WVARS[t].map((v, i) => ({
          id: t + ":" + i,
          n: v.n,
          q: WTYPES[t].n + (slot ? " · sidearm" : ""),
          d: v.d,
          mods: { ...WTYPES[t].mods, ...v.mods },
          stats: gunStats(t, i),
          model: () => gunModel(null, v.supp ? 1 : 0, t, v.glow, gunLook(t, i)),
          worn: (WPICK[t] || 0) === i,
          owned: true,
          acts: (WPICK[t] || 0) === i ? [] : [["Carry it", () => equipVariant(t, i)]],
        })),
      ),
  },
  { id: "suit", n: "Space suits", items: gearItems("suit") },
  {
    id: "aid",
    n: "Med",
    items: () => [
      {
        id: "stim",
        n: "Stim",
        q: "×" + S.stims,
        d: `Heals ${STIM.heal} over ${STIM.time} s. F, or d-pad down, uses one in play.`,
        model: ITEM_MODELS.stim,
        worn: S.stims > 0,
        owned: S.stims > 0,
        acts: S.stims > 0 && S.hp < S.maxHp ? [["Use one", useStim]] : [],
      },
    ],
  },
  {
    id: "misc",
    n: "Misc",
    items: () => [
      {
        id: "decoy",
        n: "Noise-maker",
        q: "×" + S.decoys,
        d: "Throw one (G, or LB) and guards go to look at the sound. The console resets them.",
        model: ITEM_MODELS.decoy,
        worn: S.decoys > 0,
        owned: S.decoys > 0,
      },
      {
        id: "cells",
        n: "Charge packs",
        q: S.mag + " + " + S.res,
        d: "What every gun on the deck fires. Every guard carries some (search the body), and the stall sells them by the dozen.",
        model: ITEM_MODELS.cells,
        worn: true,
        owned: S.res > 0,
      },
      {
        id: "seal",
        n: "Suit sealant",
        q: "×" + GEAR_ST.seal,
        d: `Mends ${SUIT.seal} integrity of the space suit you wear. Scarce: the stall has ${GEAR_ST.stock} left, and a guard carries one only now and then.`,
        model: ITEM_MODELS.seal,
        worn: GEAR_ST.seal > 0,
        owned: GEAR_ST.seal > 0,
        acts: suitWorn() && suitAp(GEAR_ST.worn.suit) < suitWorn().ap && GEAR_ST.seal > 0 ? [["Seal your suit", sealSuit]] : [],
      },
    ],
  },
];
const itemCat = id => ITEM_CATS.find(c => c.id === id) || ITEM_CATS[0];
// what you wear now, slot by slot: [slot name, category, item id] (no id: empty)
function wornSlots() {
  const [t, s] = carriedGunTypes();
  const w = GEAR_ST.worn;
  return [
    ["Outfit", "outfit", P && P.disguise ? "uni:" + P.disguise.name : w.outfit],
    ["Helmet", "head", w.head],
    ["Chest", "armour", S.armor !== "none" ? S.armor : null],
    ["Arms", "arms", w.arms],
    ["Legs", "legs", w.legs],
    ["Suit", "suit", w.suit],
    ["Main gun", "weapons", t + ":" + (WPICK[t] || 0)],
    ["Sidearm", "weapons", s + ":" + (WPICK[s] || 0)],
    ["Gadget", "misc", "decoy"],
    ["Med", "aid", "stim"],
  ];
}

// ---- drawing a model turning: surface voxels only, each with a sideways normal for light, kept per model
const VOXPTS = new WeakMap();
function voxPoints(m) {
  let p = VOXPTS.get(m);
  if (p) return p;
  const { X, Y, Z, g } = m,
    at = (x, y, z) => (x < 0 || y < 0 || z < 0 || x >= X || y >= Y || z >= Z ? 255 : g[(z * Y + y) * X + x]);
  let x0 = X,
    x1 = 0,
    y0 = Y,
    y1 = 0,
    z0 = Z,
    z1 = 0;
  const list = [];
  for (let z = 0; z < Z; z++)
    for (let y = 0; y < Y; y++)
      for (let x = 0; x < X; x++) {
        const v = at(x, y, z);
        if (v === 255) continue;
        if (at(x + 1, y, z) !== 255 && at(x - 1, y, z) !== 255 && at(x, y + 1, z) !== 255 && at(x, y - 1, z) !== 255)
          if (at(x, y, z + 1) !== 255 && at(x, y, z - 1) !== 255) continue; // inside: never seen
        // a smooth normal: the direction of the empty space round it (a 5-voxel window), so curves light evenly
        let ex = 0,
          ey = 0,
          ez = 0;
        for (let dz = -2; dz <= 2; dz++)
          for (let dy = -2; dy <= 2; dy++)
            for (let dx = -2; dx <= 2; dx++)
              if (at(x + dx, y + dy, z + dz) === 255) {
                ex += dx;
                ey += dy;
                ez += dz;
              }
        const nl = Math.hypot(ex, ey, ez) || 1,
          up = ez / nl;
        ex /= nl;
        ey /= nl;
        list.push([x, y, z, v, ex, ey, up]);
        x0 = Math.min(x0, x);
        x1 = Math.max(x1, x);
        y0 = Math.min(y0, y);
        y1 = Math.max(y1, y);
        z0 = Math.min(z0, z);
        z1 = Math.max(z1, z);
      }
  const cx = (x0 + x1) / 2,
    cy = (y0 + y1) / 2,
    cz = (z0 + z1) / 2;
  let r = 1;
  for (const q of list) {
    q[0] -= cx;
    q[1] -= cy;
    q[2] -= cz;
    r = Math.max(r, Math.hypot(q[0], q[1]));
  }
  p = { list, r, h: z1 - z0 + 1 };
  VOXPTS.set(m, p);
  return p;
}
const RGB = PAL.map(h => [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]);
// draw a model turned by angle a, seen a little from above, filling the canvas; light from the upper left front. `o` may
// set its own scale and centre instead (k: pixels per voxel, x, y: where the model's middle goes), the tilt, and dim the light
function drawVoxTurn(cv, m, a, o = {}) {
  const c = cv.getContext("2d"),
    { list, r, h } = voxPoints(m),
    ca = Math.cos(a),
    sa = Math.sin(a),
    tilt = o.tilt ?? 0.38,
    k = o.k ?? Math.min((cv.width * 0.86) / (2 * r), (cv.height * 0.8) / (h + 2 * r * tilt)),
    W2 = o.x ?? cv.width / 2,
    H2 = o.y ?? cv.height / 2,
    dim = o.dim ?? 1,
    pts = list.map(([x, y, z, v, ex, ey, up]) => {
      const rx = x * ca - y * sa,
        ry = x * sa + y * ca,
        nx = ex * ca - ey * sa,
        ny = ex * sa + ey * ca,
        light = 0.68 + 0.42 * Math.max(0, up) + 0.4 * Math.max(0, -0.5 * nx + 0.7 * ny) - 0.12 * Math.max(0, -up),
        lit = v >= 16 && v < 32 ? 1.45 : light * dim,
        [cr, cg, cb] = v < 32 ? RGB[v & 15] : FLESH.rgb[v - 32];
      return [
        ry,
        z,
        W2 + rx * k,
        H2 - z * k + ry * k * tilt,
        `rgb(${Math.min(255, cr * lit) | 0},${Math.min(255, cg * lit) | 0},${Math.min(255, cb * lit) | 0})`,
      ];
    });
  pts.sort((p, q) => p[0] - q[0] || p[1] - q[1]); // far first, then low to high
  c.clearRect(0, 0, cv.width, cv.height);
  const s = Math.ceil(k) + 1;
  for (const p of pts) {
    c.fillStyle = p[4];
    c.fillRect(Math.floor(p[2] - k / 2), Math.floor(p[3] - k / 2), s, s);
  }
}
// the large preview stays still until you turn it: the right stick left and right, or dragging it with the mouse
let PREV = null,
  PREV_A = 0.6, // the angle it's turned to, kept when you pick something else
  PREV_T = 0;
// turn the preview a frame, while its canvas is on screen
function previewLoop(now) {
  if (!PREV || !PREV.cv.isConnected) return void (PREV = null);
  const dt = Math.min(0.1, (now - (PREV_T || now)) / 1000);
  PREV_T = now;
  PREV_A += (PAD.rx || 0) * 3 * dt;
  if (PREV.a !== PREV_A) drawVoxTurn(PREV.cv, PREV.m, (PREV.a = PREV_A) + PREV.side); // drawn again only when it turns
  requestAnimationFrame(previewLoop);
}
// drag a preview with the mouse to turn it
addEventListener("mousemove", e => {
  if (PREV && e.buttons & 1 && e.target === PREV.cv) PREV_A += e.movementX * 0.012;
});
// start turning an item's model in a canvas (models are built once per item and kept)
const MODEL_CACHE = {};
// an item's model, built once
function itemModel(it) {
  return (MODEL_CACHE[it.mkey || it.id] ??= it.model());
}
// start turning an item's model in a canvas
function showPreview(cv, it) {
  if (!cv || !it) return;
  const on = !!PREV;
  const m = itemModel(it);
  PREV = { cv, m, side: m.Y > m.Z * 1.5 ? 0.55 : 0 }; // long things (guns) start turned further, to show their side
  if (!on) requestAnimationFrame(previewLoop);
}

// ---- the Equipment screen (drawn by the menu, 18b)
// the groups along its top, each with the categories inside it (picked with left and right, shown as short names)
// Armory: what you fight in (guns, armour, the space suit); Apparel: what you wear to look the part (outfits and
// uniforms taken from bodies, 18e); Med: what heals you; Misc: the rest
const EQ_GROUPS = [
  { id: "armory", n: "Armory", cats: ["weapons", "armour", "head", "arms", "legs", "suit"] },
  { id: "apparel", n: "Apparel", cats: ["outfit"] },
  { id: "med", n: "Med", cats: ["aid"] },
  { id: "misc", n: "Misc", cats: ["misc"] },
];
const EQ_SHORT = { weapons: "Weapons", head: "Helmet", armour: "Chest", arms: "Arms", legs: "Legs", suit: "Suit" };
// the group the open category sits in
const eqGroup = () => EQ_GROUPS.find(g => g.cats.includes(EQ_CAT)) || EQ_GROUPS[0];
// draw the Inventory screen's open category
function equipDraw() {
  const cat = itemCat(EQ_CAT),
    items = cat.items(),
    it = items.find(x => x.id === pickedOf(items.map(x => x.id))),
    worn = wornSlots();
  return (
    `<div class="eqWrap"><div class="eqLeft">` +
    (eqGroup().cats.length > 1
      ? `<nav class="eqCats">` +
        eqGroup()
          .cats.map(c => sBtn("c:" + c, EQ_SHORT[c], "eqCat" + (c === cat.id ? " on" : "")))
          .join("") +
        `</nav>`
      : "") +
    `<div class="eqList">` +
    items
      .map(x =>
        sBtn(
          "i:" + x.id,
          `<span>${x.n}</span><small>${x.q}</small>${x.worn && x.owned ? "<em>worn</em>" : !x.owned ? "<em>—</em>" : ""}`,
          "sItem" + (x === it ? " on" : "") + (x.owned ? "" : " empty"),
        ),
      )
      .join("") +
    `</div></div><div class="eqRight"><canvas id="eqPrev" width="700" height="600"></canvas>` +
    `<div class="eqInfo"><h3>${it.n}</h3><small>${it.q}</small><p>${it.d}</p>` +
    (it.stats
      ? `<table class="eqStats">${it.stats
          .map(
            ([l, v, b]) =>
              `<tr><td>${l}</td><td>${b != null ? `<i><b style="width:${Math.round(Math.max(0.02, Math.min(1, b)) * 100)}%"></b></i>` : ""}</td><td>${v}</td></tr>`,
          )
          .join("")}</table>`
      : "") +
    (it.mods && Object.keys(it.mods).length ? `<p class="eqMods">${modsText(it.mods)}</p>` : "") +
    (it.acts || []).map((a, i) => sBtn("act:" + i, a[0], "btn" + (i ? "" : " alt"))).join("") +
    `</div></div></div><div class="eqWorn">` +
    worn
      .map(
        ([n, c, id]) =>
          `<button class="eqSlot${id ? "" : " empty"}" data-k="w:${c}:${id || ""}">${id ? `<canvas width="140" height="80" data-c="${c}" data-id="${id}"></canvas>` : "<i></i>"}<small>${n}</small></button>`,
      )
      .join("") +
    `</div>`
  );
}
// after drawing: the big model turns, the worn strip gets its small still renders
function equipAfter() {
  const items = itemCat(EQ_CAT).items();
  showPreview(
    $("eqPrev"),
    items.find(x => x.id === pickedOf(items.map(x => x.id))),
  );
  for (const cv of document.querySelectorAll(".eqSlot canvas")) {
    const it = itemCat(cv.dataset.c)
      .items()
      .find(x => x.id === cv.dataset.id);
    if (it) drawVoxTurn(cv, itemModel(it), 0.6);
  }
}
// a click or A on a category or on something you wear; true when it was one of those
function equipClick(k) {
  if (k.startsWith("act:")) equipAct(+k.slice(4));
  else if (k.startsWith("c:")) EQ_CAT = k.slice(2);
  else if (k.startsWith("w:")) {
    const [, c, id] = k.split(":");
    EQ_CAT = c;
    if (id) SUIT_SEL[SUIT_TAB] = k.slice(k.indexOf(":", 2) + 1);
  } else return false;
  return true;
}
// the focus moving onto a category opens it
function equipFocus(k) {
  if (!k.startsWith("c:") || EQ_CAT === k.slice(2)) return false;
  EQ_CAT = k.slice(2);
  return true;
}
// left or right with a pad or the arrows: the category before or after this one in the group (false: only one)
function equipSide(d) {
  const cats = eqGroup().cats,
    i = cats.indexOf(EQ_CAT);
  if (cats.length < 2) return false;
  EQ_CAT = cats[(i + d + cats.length) % cats.length];
  for (const x of $("menu").querySelectorAll(".padfocus")) x.classList.remove("padfocus");
  return true;
}
// open a group along the top: its first category
function equipGroup(id) {
  EQ_CAT = EQ_GROUPS.find(g => g.id === id).cats[0];
}
// a button under the picked item: equip it, buy it, use it
function equipAct(n) {
  const items = itemCat(EQ_CAT).items(),
    it = items.find(x => x.id === pickedOf(items.map(x => x.id))),
    a = it && it.acts && it.acts[n];
  if (a) a[1]();
}
