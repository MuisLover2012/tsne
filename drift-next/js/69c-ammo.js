// ===== ammo: rounds run out. What you carry besides what is in your gun, finding more, buying more, and what an empty gun is still good for =====
// Four kinds; every gun eats one of them, and what needs none winds itself, swallows shots, or is a relic. Counted in loads (1 = a tin of its kind), so
// that a tin is worth the same in every gun that takes it. Kept in the ledger: LEDGER.facts.rounds = { short, long, shell, charge }.
// Endless where you only try things (the arena, the test room): there AMMO.on is false.
const AMMO_KINDS = {
  short: { name: "short rounds", most: 5, c: [0.62, 0.42, 0.17], guns: ["tack", "clerk", "warrant", "sparrow", "stitch", "skip", "hush"] },
  long: { name: "long rounds", most: 4, c: [0.36, 0.55, 0.56], guns: ["rasp", "marcher", "dray", "elder", "longhand", "widow", "anvil", "needle", "maul"] },
  shell: { name: "shells", most: 4, c: [0.68, 0.2, 0.13], guns: ["gate", "broom", "thresher", "lob"] },
  charge: { name: "charges", most: 3, c: [0.42, 0.42, 0.5], guns: ["torch", "arc", "tie"] },
}; // prettier-ignore
// how many shots a tin holds, where that is not one filling of the gun. A good shot puts somebody down with a third to a half of a tin, in every gun
const AMMO_TIN = { tack: 16, clerk: 21, skip: 16, sparrow: 40, hush: 7, needle: 4, maul: 30, gate: 8, lob: 9, tie: 8, torch: 30 };
const AMMO = { on: false, force: false, tins: [], start: null, told: 0, dry: 0 };
const AMMO_OF = {};
for (const k in AMMO_KINDS) for (const id of AMMO_KINDS[k].guns) AMMO_OF[id] = k;
// tins that stand about: place: [[kind, loads, x, y, z]]. What you took once stays gone (fact "rounds.got")
const ROUNDS_AT = {
  raid: [["shell", 1, 7.9, 0.02, 2.75], ["short", 1, 2.65, 0.02, 19.25], ["short", 1, 12.75, 2.82, 2.35]], // prettier-ignore
  bigship: [["long", 1, 56.7, 0.02, 23.3], ["shell", 1, 13.95, 0.02, 4.75], ["short", 1, 14.45, 0.02, 20.3], ["long", 1, 40.2, 0.02, 1.8]], // prettier-ignore
}; // prettier-ignore

const ammoTin = id => AMMO_TIN[id] || (GUNS[id] || {}).load || 1;
// what you carry, in loads. Somebody from an old save starts with a fair pocketful
const ammoHave = () => (LEDGER.facts.rounds ||= { short: 3, long: 3, shell: 3, charge: 2 });
// does this gun run out here?
const ammoCounts = id => AMMO.on && !!AMMO_OF[id];
// shots left for a gun besides those in it
const ammoLeft = id => (ammoCounts(id) ? Math.floor(ammoHave()[AMMO_OF[id]] * ammoTin(id) + 1e-6) : Infinity);
// take up to n shots for a gun out of your pockets; gives how many there were
function ammoDraw(id, n) {
  if (!ammoCounts(id)) return n;
  const H = ammoHave(), k = AMMO_OF[id], got = Math.min(Math.ceil(n), ammoLeft(id)); // prettier-ignore
  H[k] = Math.max(0, H[k] - got / ammoTin(id));
  return Math.min(n, got);
}
// loads of a kind into your pockets; gives how much of it fitted
function ammoAdd(kind, loads) {
  const H = ammoHave(), was = H[kind]; // (what is over stays where it was)
  H[kind] = Math.min(AMMO_KINDS[kind].most, was + loads);
  return Math.max(0, H[kind] - was);
}
// the guns that are yours, wherever you are
const ammoGuns = () => (FIGHT.on && GUN.have ? GUN.have : Object.keys(AMMO_OF).filter(id => gearHas(armThing(id)))).filter(id => AMMO_OF[id]);
// the kind you have least of, of those your guns eat (the two at your belt first)
function ammoWanted() {
  const belt = FIGHT.on ? GUN.belt.filter(id => AMMO_OF[id]) : [],
    H = ammoHave(),
    L = [...new Set((belt.length ? belt : ammoGuns()).map(id => AMMO_OF[id]))];
  return L.sort((a, b) => H[a] / AMMO_KINDS[a].most - H[b] / AMMO_KINDS[b].most)[0] || "";
}
// never fewer than this many loads for the guns at your belt: you scrape together what lies about
function ammoFloor(least) {
  const H = ammoHave();
  for (const id of GUN.belt) if (AMMO_OF[id]) H[AMMO_OF[id]] = Math.max(H[AMMO_OF[id]], least);
}
// how many shots that is for the gun you would use it in
function ammoWords(kind, loads) {
  const id = [GUN.id, ...(GUN.belt || []), ...ammoGuns()].find(q => AMMO_OF[q] === kind) || AMMO_KINDS[kind].guns[0],
    n = Math.max(1, Math.round(loads * ammoTin(id)));
  return `${n} ${n === 1 ? AMMO_KINDS[kind].name.replace(/s$/, "") : AMMO_KINDS[kind].name}`;
}
// found: into your pockets, with a sound and a short line. False when they are full
function ammoFind(kind, loads) {
  const got = ammoAdd(kind, loads);
  if (got < 0.04) return false;
  sfx("ammoTin", null, 0.9);
  uiFound(ammoWords(kind, got), null);
  return true;
}

// ---------- tins: small, with a stripe in the colour of their kind ----------
function ammoTinMake(kind, x, y, z, yaw = 0) {
  const m = new Mover("tin:" + kind, roomAt(x, y + 0.2, z) || PLACE.rooms[0], [x, y, z]),
    c = AMMO_KINDS[kind].c;
  m.box(-0.085, 0, -0.055, 0.085, 0.085, 0.055, [0.2, 0.2, 0.22], { wear: 1 });
  m.box(-0.088, 0.03, -0.058, 0.088, 0.058, 0.058, c, { glow: 0.3, lampless: true });
  m.box(-0.09, 0.085, -0.06, 0.09, 0.1, 0.06, [0.33, 0.32, 0.31], { wear: 1 });
  m.box(-0.03, 0.1, -0.008, 0.03, 0.115, 0.008, [0.14, 0.14, 0.16]);
  m.mat = matMove(x, y, z);
  const C = Math.cos(yaw), S = Math.sin(yaw); // prettier-ignore
  Object.assign(m.mat, { 0: C, 2: S, 8: -S, 10: C });
  PLACE.movers.push(m);
  return m;
}
// the tins of a place, and a few for those who will fall: made when it opens, so that none is made in the middle of a fight
function ammoLay() {
  AMMO.tins = [];
  if (!AMMO.on) return;
  const got = fact("rounds.got") || {};
  (ROUNDS_AT[PLACE.id] || []).forEach(([kind, n, x, y, z], i) => {
    const key = PLACE.id + i;
    if (!got[key]) AMMO.tins.push({ kind, n, x, y, z, key, on: true, m: ammoTinMake(kind, x, y, z, i * 1.7 + 0.4) });
  });
  for (const kind in AMMO_KINDS)
    for (let i = 0; i < 3; i++) {
      const m = ammoTinMake(kind, 0, -90, 0, i * 2.1 + 0.6);
      m.hidden = true;
      AMMO.tins.push({ kind, n: 0, x: 0, y: -90, z: 0, on: false, m });
    }
}
// somebody fell: what their gun ate, if you have one that eats it too; else something for the gun you have least for. Those without a gun carry little
function ammoFallen(f) {
  if (!AMMO.on || f.K.fly || f.tinned) return;
  f.tinned = true;
  const theirs = f.K.gun && AMMO_OF[f.K.drops], kind = theirs && ammoGuns().some(id => AMMO_OF[id] === theirs) ? theirs : ammoWanted(); // prettier-ignore
  if (!kind) return;
  const T = AMMO.tins.find(t => !t.on && !t.key && t.kind === kind) || AMMO.tins.find(t => !t.key && t.kind === kind); // (all lie about: the first of them moves here)
  if (!T) return;
  const a = Math.atan2(BODY.z - f.p.z, BODY.x - f.p.x) + 0.5, x = f.p.x + Math.cos(a) * 0.45, z = f.p.z + Math.sin(a) * 0.45, under = floorUnder(x, f.p.pelvis.p[1], z), y = under > f.p.pelvis.p[1] - 2 ? under : Math.abs(BODY.y - f.p.pelvis.p[1]) < 1.6 ? BODY.y : 0; // prettier-ignore
  Object.assign(T, { n: f.K.gun ? 0.5 : 0.25, x, y, z, on: true });
  Object.assign(T.m.mat, { 12: x, 13: y, 14: z });
  Object.assign(T.m, { at: [x, y, z], room: roomAt(x, y + 0.2, z) || PLACE.rooms[0], hidden: false });
}
// you walk over a tin: what fits goes with you, the rest stays
function ammoTick() {
  for (const t of AMMO.tins) {
    if (!t.on || Math.abs(t.y - BODY.y) > 1.3 || len2(t.x - BODY.x, t.z - BODY.z) > 1.25) continue;
    const room = AMMO_KINDS[t.kind].most - ammoHave()[t.kind],
      n = Math.min(t.n, room);
    if (n < 0.04 || !ammoFind(t.kind, n)) continue;
    if ((t.n -= n) > 0.04) continue;
    t.on = false;
    t.m.hidden = true;
    if (t.key) factSet("rounds.got", { ...(fact("rounds.got") || {}), [t.key]: 1 });
  }
}

// ---------- an empty gun ----------
SWINGS.butt = [[0, 0, 0, 0, 0, 0, 0], [0.2, 0.03, 0.03, -0.09, 0.2, -0.12, 0.1], [0.36, -0.06, 0.02, 0.09, -0.25, 0.2, 0.25], [0.5, -0.06, 0.01, 0.08, -0.3, 0.2, 0.25], [1, 0, 0, 0, 0, 0, 0]]; // prettier-ignore
// nothing left for it: whoever stands before you gets the gun itself; else it clicks, and you hear once what to do
function ammoDry() {
  GUN.asked = 0;
  GUN.rest = 0.45;
  if (FOES.list.some(f => !f.dead && !f.off && f.state !== "held" && !f.K.fly && len2(f.p.x - BODY.x, f.p.z - BODY.z) < 1.9 && armOff(f.p.x, f.p.z) < 0.8)) {
    armSwing("butt", 0.6, 0.35, () => armReach(1.9, 0.8, f => (foeHurt(f, 0.8, AR, AS, false), !f.dead && foeStagger(f, AR, 0.9), sfx("slam", AS, 0.5)), 1)); // prettier-ignore
    return;
  }
  GUN.firing = false;
  sfx("noBreath", null, 0.5);
  if (AMMO.dry > 0) return;
  AMMO.dry = 9;
  const other = GUN.belt.find(id => id && id !== GUN.id && (GUN.load[id] > 0 || ammoLeft(id) > 0));
  hudTell(`No more ${AMMO_KINDS[AMMO_OF[GUN.id]].name}. ${other ? `The ${GUNS[other].name} still has some.` : GUN.arm ? `You still have the ${GUNS[GUN.arm].name}.` : "Hit them with it, or take theirs."}`, 3.4); // prettier-ignore
}
// what the screen says beside the shots in your gun
function ammoSay(id) {
  if (!ammoCounts(id)) return "";
  const n = ammoLeft(id);
  return `<i class="left${n < 1 ? " none" : ""}">${n < 1 ? "No more" : n}</i>`;
}

// ---------- in the shops: tins for the guns you have ----------
for (const [kind, name, say] of [
  ["short", "Short rounds", "For pistols and light guns. Two tins."],
  ["long", "Long rounds", "For rifles and heavy guns. Two tins."],
  ["shell", "Shells", "Shot, and bigger things. Two tins."],
  ["charge", "Charges", "Fuel, sparks and cord. Two tins."],
])
  addThing("rounds." + kind, {
    name, say, kind: "tools", worth: { short: 2, long: 3, shell: 3, charge: 4 }[kind], bulk: 1, rounds: kind, grip: ["rod", 0.03, 0],
    make: m => {
      m.box(-0.085, 0, -0.055, 0.085, 0.085, 0.055, [0.2, 0.2, 0.22], {});
      m.box(-0.088, 0.03, -0.058, 0.088, 0.058, 0.058, AMMO_KINDS[kind].c, {});
      m.box(-0.09, 0.085, -0.06, 0.09, 0.1, 0.06, [0.33, 0.32, 0.31], {});
      return m;
    },
  }); // prettier-ignore
for (const id in SHOP_ARMS) {
  const S = SHOPS[id],
    was = S.extra;
  S.extra = () => [
    ...(was ? was() : []),
    ...(shopArmsOpen()
      ? [...new Set(ammoGuns().map(g => AMMO_OF[g]))]
          .filter(k => ammoHave()[k] < AMMO_KINDS[k].most - 0.5)
          .map(k => ({
            thing: "rounds." + k,
            note: `You have ${Math.floor(ammoHave()[k] * 10) / 10} of ${AMMO_KINDS[k].most} tins`,
            got: () => ammoFind(k, 2),
          }))
      : []),
  ];
}

// ---------- where it takes hold of the rest ----------
{
  const load = gunReload, open = armsOpen, fall = foeFall, tick = gunsTick, again = fightAgain, give = armGive, found = tailGet, lift = boxLift; // prettier-ignore
  gunReload = () => {
    if (ammoCounts(GUN.id) && ammoLeft(GUN.id) < 1) {
      if (GUN.state === "ready" && GUN.rest <= 0 && GUN.load[GUN.id] < 1) ammoDry();
      return;
    }
    load();
  };
  armsOpen = () => {
    open();
    AMMO.on = AMMO.force || (PLACE.arms !== false && PLACE.id !== "arena");
    AMMO.dry = 0;
    if (AMMO.on) (ammoFloor(1), (AMMO.start = { ...ammoHave() }));
    ammoLay();
  };
  // up again: with what you had when you came in, and at least two loads
  fightAgain = () => {
    const S = AMMO.start, H = ammoHave(); // prettier-ignore
    if (AMMO.on && S) for (const k in S) H[k] = Math.max(H[k], S[k]);
    if (AMMO.on) ammoFloor(2);
    again();
  };
  foeFall = (f, ...r) => {
    const was = f.dead;
    fall(f, ...r);
    if (!was && f.dead) ammoFallen(f);
  };
  // (a gun that is new to you comes with a tin of what it eats)
  armGive = (id, n, o) => {
    const mine = !AMMO_OF[id] || armHas(id) || gearHas(armThing(id));
    give(id, n, o);
    if (!mine) ammoAdd(AMMO_OF[id], 1);
  };
  gunsTick = (dt, mine) => {
    tick(dt, mine);
    AMMO.dry = Math.max(0, AMMO.dry - dt);
    if (AMMO.on && FIGHT.on && !FIGHT.down) ammoTick();
  };
  // on the wrecks: who packed cells packed rounds beside them
  tailGet = (d, quiet) => {
    const r = found(d, quiet), k = d.cells && ammoWanted(); // prettier-ignore
    if (k) ammoFind(k, 1);
    return r;
  };
  // some boxes that are nobody's have a few at the bottom
  boxLift = B => {
    const fresh = !((gearData().boxes || {})[B.key] || {}).seen;
    lift(B);
    const k = fresh && !B.owner && !B.holds && hash(B.at[0] * 5.1 + B.at[2] * 2.3) < 0.4 && ammoWanted();
    if (k) ammoFind(k, 0.6);
  };
}
Object.assign(SFX, {
  // a tin into your pocket: it clinks, and it is full of small things
  ammoTin: k => {
    k.tone("triangle", 860, 820, 0.09, 0.2);
    [0.03, 0.07, 0.1].forEach((t, i) => k.nz(0.02, 3000 - i * 400, 1500, 0.2, "bandpass", 2, t));
  },
});
