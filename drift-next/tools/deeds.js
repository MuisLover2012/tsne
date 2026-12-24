// Every deed done once by a machine, to see that the game notices it: node drift-next/tools/deeds.js [--only id,id]   (60-deeds.js)
const { chromium } = require("playwright");
const path = require("path");
const only = process.argv.includes("--only") ? process.argv[process.argv.indexOf("--only") + 1].split(",") : null;
// runs in the page: { deed: [noticed, words] }
function tries(only) {
  const T = PLAYTEST, B = BODY, PI = Math.PI, out = []; // prettier-ignore
  PLAYING = true;
  const key = k => fightKey(k);
  const clear = () => ((LEDGER.facts.deeds = {}), (DEED.quiet.length = 0));
  // the arena with these foes in it: [which, x, z, yaw, awake]
  const set = (foes, x, z, yaw, gun = "tack", got = []) => {
    T.hold();
    MOVE.leapHeld = PLAYWITH.low = false;
    FOES.noWaves = true;
    SKILLED.lent = false;
    SKILLED.got = Object.fromEntries(got.map(g => [SKILL_WITH[g] || g, true]));
    placeStart("arena");
    T.step(0.05);
    GUN.have = Object.keys(GUNS);
    for (const f of FOES.list) if (!foes.some(q => FOES.list[q[0]] === f)) foeAway(f);
    const L = foes.map(([n, fx, fz, fy, up]) => {
      const f = FOES.list[n];
      if (f.dead) foeBack(f, fx, fz, fy);
      Object.assign(f, { awake: false, state: "idle", wary: false, seen: 0, way0: null, home: [fx, fz, fy], hp: f.K.hp });
      personPlace(f.p, fx, fz, fy);
      if (up) foeWake(f, false);
      return f;
    });
    bodyPlace(x, z, yaw);
    B.pitch = 0;
    gunTake(gun);
    T.step(0.9);
    clear();
    Object.assign(DEED, { woke: false, F: deedFight() });
    mend();
    return L;
  };
  const face = f => (
    (B.yaw = Math.atan2(f.p.z - B.z, f.p.x - B.x)),
    (B.pitch = Math.atan2(1.2 - 1.62, Math.hypot(f.p.x - B.x, f.p.z - B.z)))
  );
  const still = f => ((f.K = { ...f.K, poise: 99 }), (f.wait = 9));
  const D = v3(1, 0, 0); // prettier-ignore
  // one of them falls by the gun in your hand / by what else
  const shootDown = f => (
    (f.hp = 0.1),
    (GUN.state = "ready"),
    (GUN.rest = 0),
    (GUN.load[GUN.id] = Math.max(1, GUN.load[GUN.id])),
    face(f),
    gunFire(gunNow())
  );
  const blow = (f, how, n = 99) => deedBy(how, () => foeHurt(f, n, D, f.p.neck.p, false))();
  const quietOne = f => (
    bodyPlace(f.p.x - 0.8 * Math.cos(f.p.yaw), f.p.z - 0.8 * Math.sin(f.p.yaw), f.p.yaw),
    T.step(0.05),
    grabTake(f),
    T.step(0.35),
    fightUse(),
    T.step(1.8)
  );
  const three = [[0, 7, 7, PI, 1], [1, 8, 8.2, PI, 1], [2, 9, 9.5, PI, 1]]; // prettier-ignore
  const mend = () => ((FIGHT.hp = FIGHT.max), (FIGHT.down = 0));
  const winBy = (how, foes = three, gun) => {
    const L = set(foes, 4, 8.2, 0, gun);
    T.step(0.05);
    for (const f of L) how ? blow(f, how) : shootDown(f);
    return () => T.step(1.2);
  };
  const DO = {
    late: () => (set([[0, 9, 8, PI, 1]], 4, 8.2, 0), T.step(0.05), [0, 0, 0].forEach(() => ((PACES.rest = 0), slowStart()))),
    airhit: () => (f => ((B.ground = false), (MOVE.air = 0.3), blow(f, "gun", 0.5)))(set([[0, 9, 8, PI, 1]], 4, 8.2, 0)[0]),
    slidehit: () => (f => ((DEED.slidT = DEED.t), blow(f, "gun", 0.5)))(set([[0, 9, 8, PI, 1]], 4, 8.2, 0)[0]),
    clean: () => winBy("gun")(),
    behind: () => (f => ((f.p.yaw = 0), blow(f, "gun", 0.5)))(set([[0, 9, 8, 0, 1]], 4, 8.2, 0)[0]),
    crossed: () => {
      const [f] = set([[0, 9, 8, PI, 1]], 1.2, 8.2, 0);
      still(f);
      T.step(0.05);
      roundBy(FOES.shots[0]);
      roundBy(FOES.shots[0]);
      bodyPlace(B.x + 12.4, B.z, 0);
      T.step(0.03);
    },
    theirs: () => {
      const [f] = set([[0, 9, 8, PI, 1]], 4, 12, 0);
      still(f);
      const s = foeShot(f.p.x - 0.8, 1.1, f.p.z, 0, 10, 1.1);
      s.lost = 9;
      s.t = 0.4;
      T.step(0.12);
    },
    fled: () => {
      const [f] = set([[0, 9, 8, PI, 1]], 4, 8.2, 0);
      still(f);
      T.step(0.05);
      fightHurt(3.5, null, true);
      foeLose(f);
      foeAway(f);
      f.dead = false;
      f.off = false; // (he stands somewhere, and looks for you)
      for (let i = 0; i < 70; i++) ((f.awake = false), deedTick(0.1));
      foeAway(f);
    },
    vanish: () => DO.fled(),
    far: () => (f => ((B.x = f.p.x - 17), blow(f, "gun")))(set([[0, 9, 8, PI, 1]], 4, 8.2, 0)[0]),
    twoinone: () => {
      const L = set([[0, 8, 8.2, PI, 1], [1, 9.2, 8.2, PI, 1]], 4, 8.2, 0, "needle"); // prettier-ignore
      L.forEach((f, i) => (personPlace(f.p, 8 + i * 1.2, 8.2, PI), (f.hp = 0.1)));
      bodyPlace(4, 8.2, 0);
      B.pitch = -0.06;
      T.step(0.01);
      gunFire(gunNow());
      return `${GUN.id}: ${L.map(f => [f.hp, f.dead, f.p.x.toFixed(1), f.p.z.toFixed(1)])}`;
    },
    peek: () => (f => ((f.line = true), (f.hidT = DEED.t - 0.2), blow(f, "gun", 0.5)))(set([[0, 9, 8, PI, 1]], 4, 8.2, 0)[0]),
    oneload: () => winBy("")(),
    straight: () => winBy(""),
    lampout: () => {
      const [f] = set([[0, 9, 8, PI, 1]], 4, 8.2, 0);
      const l = DRAW.lamps.find(q => (q.face || (q.faces && q.faces[0])) && q.fail !== "broken" && q.power > 0);
      T.step(0.05);
      lampBreak(l, l.face || l.faces[0]);
      foeLose(f);
    },
    dry: () => {
      const L = set(three, 4, 8.2, 0);
      T.step(0.05);
      shootDown(L[0]);
      GUN.load[GUN.id] = 0;
      T.step(0.1);
      mend();
      blow(L[1], "gun");
      blow(L[2], "gun");
      T.step(1.2);
    },
    bowls: () => {
      const [f, g] = set([[0, 6, 8, 0, 0], [1, 7.4, 8, PI, 1]], 5.2, 8, 0); // prettier-ignore
      still(g);
      grabTake(f);
      T.step(0.4);
      face(g);
      grabThrow();
      T.step(0.6);
    },
    shield: () => {
      const [f] = set([[0, 6, 8, 0, 0]], 5.2, 8, 0);
      grabTake(f);
      T.step(0.4);
      heldHit(f, D, f.p.neck.p);
    },
    uncover: () => {
      const [f] = set([[0, 9, 8, PI, 1]], 4, 8.2, 0);
      const u = PLACE.rooms.flatMap(r => r.units || []).find(u => !u.broken);
      personPlace(f.p, u.hi[0] + 0.5, (u.lo[2] + u.hi[2]) / 2, PI);
      f.awake = true;
      crateBreak(u, D, 2);
    },
    hands: () => winBy("hand", three.slice(0, 2))(),
    three: () => winBy("gun"),
    open: () => {
      const L = set(three, 4, 8.2, 0);
      T.step(0.05);
      fightHurt(0.5, null, true);
      for (const f of L) blow(f, "gun");
      T.step(1.2);
    },
    big: () => blow(set([[2, 5, 8.2, PI, 1]], 4, 8.2, 0)[0], "hand"),
    last: () => {
      const L = set(three, 4, 8.2, 0);
      T.step(0.05);
      fightHurt(FIGHT.hp - 1, null, true);
      for (const f of L) blow(f, "gun");
      T.step(1.2);
    },
    never: () => grabTake(set([[0, 6, 8, 0, 0]], 5.2, 8, 0)[0]),
    two: () => set([[0, 6, 8, 0, 0], [1, 9, 8, 0, 0]], 5.2, 8, 0).forEach(quietOne), // prettier-ignore
    ghosts: () => set([[0, 6, 8, 0, 0], [1, 9, 8, 0, 0], [3, 12, 9, 0, 0]], 5.2, 8, 0, "tack", ["big"]).forEach(quietOne), // prettier-ignore
    pass: () => {
      const [f] = set([[0, 6, 8.2, PI, 0]], 3.4, 8.2, 0);
      SNEAK.light = 1;
      f.see = true;
      deedTick(0.02);
      bodyPlace(14, 8.2, 0);
      deedTick(0.02);
    },
    pocket: () => (set([], 4, 8, 0), delete LEDGER.facts["who.took.zz"], factSet("who.took.zz")),
    unseen: () => {
      set([[0, 14, 8, 0, 0], [1, 14, 9, 0, 0]], 4, 8.2, 0); // prettier-ignore
      Object.assign(DEED, { guards: 2, woke: false, took: true });
      placeStart("berth-row");
      T.step(0.05);
    },
    hunter: () => (f => ((f.state = "search"), grabTake(f)))(set([[0, 6, 8, 0, 0]], 5.2, 8, 0)[0]),
    words: () => (
      set([], 4, 8, 0),
      Object.assign(mindOf("tess"), { trust: 99, anger: 0, fear: 0, pat: 100 }),
      ["pride", "greed", "loyal", "calm", "plain"].forEach(w => mindPush("tess", w))
    ),
    scared: () => (
      set([], 4, 8, 0),
      Object.assign(mindOf("tess"), { trust: 50, anger: 0, fear: 100, pat: 100 }),
      mindPush("tess", "threat")
    ),
    calmed: () => (set([], 4, 8, 0), deedNote("words", { ok: true, way: "pride", anger: 70 })),
    kind: () => (set([], 4, 8, 0), delete LEDGER.facts["law.kind.zz"], factAdd("law.kind.zz")),
    lawtalk: () => (set([], 4, 8, 0), delete LEDGER.facts["law.once.zz"], factSet("law.once.zz")),
    spared: () => (f => ((f.yield = 1), T.step(0.05)))(set([[0, 9, 8, PI, 1]], 4, 8.2, 0)[0]),
    low: () => {
      set([], 4, 8, 0);
      placeStart("well");
      T.step(0.1);
      clear();
      QUEST.cells = 60;
      tradeOpen("tamo", { want: "tack" });
      TRADE.on.k = 0.1;
      const s = dealSum(TRADE.on);
      TRADE.on.cells = Math.max(0, TRADE.on.cells + s.gap);
      const n = TRADE.on.his.length;
      tradeOffer();
      return `${n} thing bought`;
    },
    callback: () => {
      const D = {
        his: [],
        mine: [],
        pat: 5,
        n: 0,
        used: {},
        k: 1,
        tell: "hurry",
        seed: 1,
        trade: { falls: { leave: 1 }, tells: ["hurry", "proud"] },
      };
      dealMove(D, "leave");
    },
    cheat: () => mindDid("called", "kesh"),
    bluff: () => deedNote("pot", { you: true, n: 12, poor: cardsPoor([{ r: 2, s: 0 }, { r: 7, s: 1 }, { r: 9, s: 2 }, { r: 11, s: 3 }, { r: 13, s: 0 }]) }), // prettier-ignore
    sellback: () => {
      placeStart("well");
      clear();
      tradeOpen("tamo", {});
      Object.assign(TRADE.on, { mine: [{ thing: "ring", hot: "tamo", most: 1, base: 1 }] });
      try { tradeDone({ deal: true }); } catch {} // prettier-ignore
    },
    bribe: () => factAdd("law.bribed"),
    nojob: () => dare("job"),
    cellout: () => crimeDone("breakout", { seen: false }),
    ironback: () => {
      const [f] = set([[0, 9, 8, PI, 1]], 4, 8.2, 0);
      IRON.state = "back";
      ironHurt(f, 1, 0);
    },
    fooled: () => (set([[0, 9, 8, PI, 0]], 4, 8.2, 0), lean("throw.fool")),
    blinded: () => (f => ((f.blind = 2), blow(f, "gun")))(set([[0, 9, 8, PI, 1]], 4, 8.2, 0)[0]),
    flings: () => (
      set([[0, 9, 8, PI, 1]], 4, 8.2, 0),
      (ARMS.stock.flash = ARMS.stock.steam = 3),
      gunTake("flash"),
      T.step(0.6),
      gunFire(gunNow()),
      T.step(0.3),
      gunTake("steam"),
      T.step(0.6),
      gunFire(gunNow()),
      T.step(0.3),
      `${GUN.id} ${GUN.state} ${DEED.F.flung} ${DEED.F.on}`
    ),
    noshot: () => winBy("hand", three.slice(0, 2))(),
    burst: () => winBy("throw", three.slice(0, 2)),
    grazes: () => (toLane(), [...Array(10)].forEach(helmCharge)),
    ownshot: () => (toLane(), shotAt({ dmg: PILOT.net.dmg, seek: raider() })),
    other: () => (toLane(), (HELM.lock = DEED.lock = raider(0)), shotAt({ dmg: 9 }, raider(1))),
    noheavy: () => skyWon(),
    whole: () => skyWon(),
    offship: () => (delete LEDGER.facts["big.ren"], factSet("big.ren", "beaten")),
    breath: () => {
      const tick = { vac: ADR.vac, air: ADR.air, on: ADR.on };
      Object.assign(ADR, { vac: true, air: 0.05, on: PLACE });
      DEED.air = 0.05;
      ADR.vac = false;
      if (DEED.air < 0.12 && !ADR.vac && ADR.on) deedNote("air");
      Object.assign(ADR, tick);
      DEED.air = 1;
    },
  };
  const toLane = () => {
    if (PLACE.id !== "lane") (placeStart("lane"), T.step(0.1), helmSit(true));
    spFightStart("first");
    clear();
  };
  const raider = (n = 0) => (RAIDERS[n] && RAIDERS[n].on ? RAIDERS[n] : raiderNew("scout", 0, 60 + n * 9, 200));
  const shotAt = (s, e = raider()) => raiderHurt(e, { x: 0, y: 0, z: 0, vx: 1, vy: 0, vz: 0, dmg: 0, ...s, ...(e.hull = 0.1) && {} }); // prettier-ignore
  const skyWon = () => {
    toLane();
    HELM.wave = SPFIGHTS.first.length;
    for (const e of RAIDERS) e.on = false;
    spFightTick(0.1);
  };
  for (const id in GREAT_DEEDS) {
    if (only && !only.includes(id)) continue;
    clear();
    try {
      if (!DO[id]) throw Error("nobody tries it");
      const more = DO[id]();
      out.push([!!deedGot()[id], id, (typeof more === "string" ? more + "; " : "") + Object.keys(deedGot()).join(" ")]);
    } catch (e) {
      out.push([false, id, String(e.stack).slice(0, 260)]);
    }
  }
  if (!only) {
    // the rule: once in a place, three times in all; not in the test room; it is saved
    clear();
    const at = PLACE.id, n = () => (deedGot().never || []).length, said = []; // prettier-ignore
    onDeed((id, d, k) => said.push(id + k));
    for (const p of ["a", "a", "b", "c", "d", "d"]) ((PLACE.id = p), deedDone("never"), said.push(n()));
    PLACE.id = at;
    out.push([said.join(" ") === "never1 1 1 never2 2 never3 3 3 3", "the rule", "in a, a, b, c, d, d: " + said.join(" ")]);
    clear();
    SKILLED.lent = true;
    dare("job");
    out.push([!deedGot().nojob, "with all skills lent it does not count", ""]);
    SKILLED.lent = false;
    deedDone("clean");
    const kept = JSON.stringify(ledgerOut().deeds);
    ledgerIn({});
    const none = Object.keys(deedGot()).length;
    ledgerIn({ deeds: JSON.parse(kept) });
    out.push([!none && deedGot().clean.length === 1, "it is saved, and a new game begins without", ""]);
    // a fight in which nothing special happens gives nothing
    const [f] = set([[0, 9, 8, PI, 1]], 4, 8.2, 0);
    T.step(0.1);
    fightHurt(0.5, null, true);
    f.line = true;
    f.hidT = -9;
    blow(f, "gun", 1);
    const L = Object.keys(deedGot());
    out.push([!L.length, "a plain hit is no deed", L.join(" ")]);
  }
  return out;
}
(async () => {
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] }),
    p = await b.newPage({ viewport: { width: 320, height: 180 } }),
    bad = [];
  p.on("pageerror", e => bad.push(e.message));
  await p.addInitScript(() => (window.requestAnimationFrame = () => 0));
  await p.goto("file://" + path.join(__dirname, "..", "index.html"));
  const out = await p.evaluate(tries, only);
  for (const [ok, id, say] of out) console.log(`${ok ? "ok  " : "BAD "} ${id.padEnd(10)} ${say}`);
  for (const m of new Set(bad)) console.log("BAD  page: " + m);
  const n = out.filter(o => !o[0]).length + new Set(bad).size;
  console.log(n ? `${n} wrong of ${out.length}` : `all ${out.length} well`);
  await b.close();
  process.exit(n ? 1 : 0);
})();
