// smoke checks, section "core", part 7 of 13: run by tools/smoke.js (node drift-game/tools/smoke.js --only core)
// SMK carries smoke.js's helpers and the names earlier parts of this section made; a part gives later parts what they use.
module.exports = async SMK => {
  const { b, fails, check, pg, ev, shot, pb, one, ch, rg, sh } = SMK;
  // ---- the plumbing for the bigger game: events, stats, saving ----
  const pl = await ev(() => {
    resetRoom(0);
    ENEMIES.length = 0;
    sim(0.2);
    // events: a shot reaches a listener, and the market's people still hear it through the event
    const got = [];
    const off = on("shot", d => got.push(d.quiet));
    place(6, 22.5, Math.PI);
    renderWalk();
    S.mag = 5;
    shootWalk();
    off();
    shootWalk();
    const heard = PEOPLE.some(p => p.state !== "calm");
    // stats: a modifier changes your walking speed, and dropping it puts it back
    const speed = () => {
      resetRoom(0);
      ENEMIES.length = 0;
      place(3, 7.5, 0);
      sim(1.2, () => (keys.KeyW = true));
      keys.KeyW = false;
      return P.spd;
    };
    const w0 = speed();
    addMod("test", "walk", { mul: 1.5 });
    const w1 = speed();
    dropMods("test");
    const w2 = speed();
    // saving: credits, place and how the vendor feels come back after a load
    resetRoom(1);
    S.cr = 77;
    place(5, 9, 1);
    PEOPLE[0].disp = 12;
    saveGame();
    resetRoom(0);
    S.cr = 1;
    place(3, 3, 0);
    loadGame();
    return {
      events: got.length === 1,
      heard,
      w: [w0, w1, w2].map(v => +v.toFixed(2)),
      save: [S.cr, +P.x.toFixed(1), SETUP, PEOPLE[0].disp],
    };
  });
  check("events: listeners hear a shot; the market's people react through it", pl.events && pl.heard, pl);
  check(
    "stats: a modifier speeds you up, dropping it puts it back",
    pl.w[1] > pl.w[0] * 1.4 && Math.abs(pl.w[2] - pl.w[0]) < 0.01,
  );
  check("saving: credits, place, setup and feelings come back", pl.save.join() === "77,5,1,12");
  // ---- the real loop: keys through the page, pause, timing ----
  await ev(() => resetRoom(0));
  await pg.keyboard.down("KeyW");
  // the live loop runs on real frames: on a busy machine wait (up to 8 s) until you have moved, instead of a fixed half second
  await pg.waitForFunction(() => P.x > 2.7, null, { timeout: 8000 }).catch(() => {});
  await pg.keyboard.up("KeyW");
  check("keyboard moves you in the live loop", await ev(() => P.x > 2.7));
  await pg.keyboard.press("KeyP");
  await pg.waitForTimeout(100);
  check("pause opens", await ev(() => PAUSEO));
  const x0 = await ev(() => P.x);
  await pg.waitForTimeout(200);
  check("paused means frozen", (await ev(() => P.x)) === x0);
  await pg.keyboard.press("KeyP");
  // the wheel's light swings the short way round: from Inventory (left) to Skills (up) is a quarter turn
  const wedge = await ev(() => {
    openSuit(-1);
    hubAim("left");
    const a = HUB_AIM;
    hubAim("up");
    const turn = HUB_AIM - a;
    closeSuit();
    return turn;
  });
  check("the wheel's light turns the short way (left to up is +90°)", wedge === 90, wedge);
  // the compass: the quest step's mark sits right of the middle when its target is to your right, and shows how far
  const cmp = await ev(() => {
    const st = trackedStep(),
      to = st && st.where();
    if (!to) return null;
    const oa = P.a;
    P.a = Math.atan2(to.y - P.y, to.x - P.x) - 0.5; // look half a radian left of it: it should sit right of the middle
    compassTick();
    const m = document.querySelector("#compass .cMark.quest"),
      x = m && new DOMMatrix(getComputedStyle(m).transform).m41;
    P.a = oa;
    return { x, text: m && m.textContent, heads: document.querySelectorAll("#compass .cHead").length };
  });
  check(
    "compass: the quest mark is on the right side when the target is to your right, with its distance",
    cmp && cmp.x > 20 && /\d+ m/.test(cmp.text) && cmp.heads === 8,
    cmp,
  );
  // the suit menu: opens on I, freezes play, every tab draws, a skill changes a stat, Esc closes
  await pg.waitForTimeout(100);
  await pg.keyboard.press("KeyI");
  const sm = await ev(() => {
    const r = { open: MENUO, x: P.x, tabs: [] };
    for (let i = 0; i < SUIT_TABS.length; i++) {
      SUIT_TAB = i;
      renderSuit();
      r.tabs.push($("menu").querySelectorAll(".sDet, .eqWrap").length > 0);
    }
    // the Equipment screen: every category lists items with models, and carrying another variant changes your gun
    SUIT_TAB = 1;
    r.cats = ITEM_CATS.every(c => {
      EQ_CAT = c.id;
      renderSuit();
      return c.items().length > 0 && c.items().every(it => itemModel(it).g) && !!$("eqPrev");
    });
    // the top of the Inventory holds its four groups (Armory, Apparel, Med, Misc), never the other screens; Armory
    // holds weapons, armour and suits
    equipGroup("armory");
    const g1 = EQ_CAT;
    equipSide(1);
    renderSuit();
    r.groups =
      g1 === "weapons" &&
      EQ_CAT === "armour" &&
      [...$("menu").querySelectorAll('.sTabs [data-k^="g:"]')].map(b => b.textContent).join() === "Armory,Apparel,Med,Misc" &&
      !$("menu").querySelector('.sTabs [data-k^="tab:"]');
    EQ_CAT = "outfit";
    // gear: a suit goes on, takes a share of a hit after the armour, doesn't charge back, and sealant mends it
    const keepGear = JSON.stringify(GEAR_ST);
    wearGear("hullrunner");
    const sh = { dmg: 30, loc: "chest" };
    emit("youhurt", sh);
    const torn = GEAR_ST.ap.hullrunner;
    sim(6);
    const still = GEAR_ST.ap.hullrunner;
    sealSuit();
    r.gear =
      myLook().helmet === GEAR.hullrunner.look.helmet &&
      sh.dmg < 30 &&
      torn < 50 &&
      still === torn &&
      GEAR_ST.ap.hullrunner > torn;
    Object.assign(GEAR_ST, JSON.parse(keepGear));
    applyGear();
    // any outfit is yours to wear, and wearing one changes your body in play
    GEAR_ST.worn.suit = null;
    applyGear();
    const body0 = PVOX.plain.idle;
    wearGear("tithe");
    r.outfit = GEAR_ST.worn.outfit === "tithe" && PVOX.plain.idle !== body0 && myLook().suit === GEAR.tithe.look.suit;
    // helmets, arm and leg plates, chest armour and suits are all yours to wear, and each one changes your body in play
    const shape = () => PVOX.plain.idle,
      seen = new Set([shape()]);
    for (const id of ["shell", "gauntlets", "greaves", "vanguard"]) {
      wearGear(id);
      seen.add(shape());
    }
    wearGear("vanguard");
    const ap0 = S.ap / armorNow().dur,
      arm0 = [S.armor, S.ap];
    swapArmor(S.armor === "plate" ? "wrap" : "plate");
    seen.add(shape());
    r.armour = seen.size === 6 && myLook().helmet === GEAR.shell.look.helmet && Math.abs(S.ap / armorNow().dur - ap0) < 1e-6;
    wearArmor(arm0[0]);
    S.ap = arm0[1];
    Object.assign(GEAR_ST, JSON.parse(keepGear));
    applyGear();
    const [gt] = carriedGunTypes();
    equipVariant(gt, 3);
    r.equip = WPICK[gt] === 3;
    equipVariant(gt, 0);
    EQ_CAT = "weapons";
    SUIT_TAB = 4;
    renderSuit();
    const s0 = stat("critCh", 0);
    learnSkill("foc");
    r.skill = stat("critCh", 0) > s0; // Focus: more crits
    resetSkills();
    r.back = stat("critCh", 0) === s0;
    return r;
  });
  await pg.waitForTimeout(150);
  const smx = await ev(() => P.x);
  await pg.keyboard.press("KeyE"); // the next group on this screen (the log: active, then done); screens change only on the wheel
  const smTab = await ev(() => SUIT_TAB + ":" + LOG_GROUP);
  await ev(() => (LOG_GROUP = "active"));
  await pg.keyboard.press("Escape"); // back to the wheel
  const smHub = await ev(() => MENUO && SUIT_TAB === -1);
  await pg.keyboard.press("Escape"); // out
  check(
    "suit menu: opens on the wheel, freezes play, five tabs draw, skills change stats, Esc goes back then closes",
    sm.open &&
      sm.cats &&
      sm.outfit &&
      sm.armour &&
      sm.groups &&
      sm.gear &&
      sm.equip &&
      smHub &&
      smx === sm.x &&
      sm.tabs.every(Boolean) &&
      sm.tabs.length === 7 && // the five screens, Search (18e) and Chest (18g)
      sm.skill &&
      sm.back &&
      smTab === "4:done" &&
      !(await ev(() => MENUO)),
    { ...sm, smTab, smHub, smx },
  );
  // every gun has a sight line to aim along, a clear view along it, and its muzzle out in front of the grip
  const sg = await ev(() => {
    const bad = [];
    for (const t of Object.keys(WVARS))
      for (let i = 0; i < WVARS[t].length; i++) {
        const v = WVARS[t][i],
          m = gunModel(null, v.supp ? 1 : 0, t, v.glow, gunLook(t, i));
        if (!(m.eye > 22 && m.eye < 40 && m.muzF > 15 && m.args)) bad.push(v.n);
      }
    return bad;
  });
  check("every gun has a sight line and a muzzle in front", sg.length === 0, sg);
  // the spacewalk: out through the airlock, drift on after the jets stop, brake, bounce off the hull, grab and push off
  const ev2 = await ev(() => {
    const lock = CUR.things.find(t => t.n === "Airlock");
    lock.f();
    const out = MODE === "eva",
      run = (sec, k) => {
        for (const c of k) keys[c] = true;
        for (let i = 0; i < sec * 60; i++) updEVA(1 / 60);
        for (const c of k) keys[c] = false;
      };
    ES.yaw = -PI / 2; // facing away from the hull
    ES.pitch = 0;
    run(1, ["KeyW"]);
    const v1 = Math.hypot(ES.vx, ES.vy, ES.vz),
      f1 = ES.fuel;
    run(1, []);
    const v2 = Math.hypot(ES.vx, ES.vy, ES.vz);
    run(2, ["KeyX"]);
    const braked = Math.hypot(ES.vx, ES.vy, ES.vz);
    // fall onto the roof fast: pushed back out, bouncing off slower, and hurt
    const hp0 = S.hp;
    Object.assign(ES, { x: 10, y: 16, z: 3, vx: 0, vy: 0, vz: -6, grab: null });
    run(0.5, []);
    const bounce = { z: ES.z, vz: ES.vz, hurt: hp0 - S.hp };
    // hold on, then push off
    ES.vz = 0;
    ES.z = 2.6;
    evaGrab(evaNearest(ES.x, ES.y, ES.z));
    const held = Math.hypot(ES.vx, ES.vy, ES.vz) === 0;
    ES.pitch = 0.8;
    run(0.05, ["Space"]);
    const shove = Math.hypot(ES.vx, ES.vy, ES.vz);
    endEVA();
    S.hp = 100;
    return { out, v1, v2, fuel: f1 < 100, braked, bounce, held, shove, back: MODE === "walk" };
  });
  check(
    "spacewalk: airlock out, drift keeps going, X brakes, the hull bounces and hurts, grab and push off, back in",
    ev2.out &&
      ev2.v1 > 2 &&
      Math.abs(ev2.v2 - ev2.v1) < 0.01 &&
      ev2.fuel &&
      ev2.braked < 0.05 &&
      ev2.bounce.z >= 2.3 &&
      ev2.bounce.vz > 0 &&
      ev2.bounce.vz < 3 &&
      ev2.bounce.hurt > 0 &&
      ev2.held &&
      ev2.shove > 3 &&
      ev2.back,
    ev2,
  );
  // fighting on a spacewalk: raiders come, a round breaches one, bolts tear your suit (health untouched), sealant
  // holds a breach, and without it you die out there and the deck resets
  const ef = await ev(() => {
    resetRoom();
    GEAR_ST.ap = {};
    GEAR_ST.seal = 1;
    GEAR_ST.worn.suit = null;
    CUR.things.find(t => t.n === "Airlock").f();
    const suited = GEAR_ST.worn.suit === "hullrunner";
    const run = (sec, fn) => {
      for (let i = 0; i < sec * 60 && MODE === "eva"; i++) {
        TIME += 1 / 60;
        FDT = 1 / 60;
        fn && fn();
        updEVA(1 / 60);
      }
    };
    run(EVA_FIGHTS["hull-raid"].delay + 0.2);
    const came = EF.foes.length === 3;
    const e = EF.foes[0];
    Object.assign(e, { x: ES.x, y: ES.y - 3, z: ES.z, vx: 0, vy: 0, vz: 0 });
    let shots = 0;
    while (!e.dead && shots < 20) {
      evaRound([ES.x, ES.y, ES.z], [0, -1, 0], 34);
      shots++;
    }
    const hp0 = S.hp;
    for (let k = 0; k < 3; k++) evaYouHit(EVAF.boltDmg);
    const torn = suitAp("hullrunner") < 50 && S.hp === hp0;
    for (let k = 0; k < 20 && !(EF.breachT > 0); k++) evaYouHit(EVAF.boltDmg);
    const breached = EF.breachT > 0;
    EF.foes.forEach(f => (f.cd = 99));
    run(0.1, () => (keys.KeyF = true));
    keys.KeyF = false;
    run(EVAF.sealT + 0.1);
    const sealed = EF.breachT <= 0 && suitAp("hullrunner") > 0;
    for (let k = 0; k < 20 && !(EF.breachT > 0); k++) evaYouHit(EVAF.boltDmg);
    run(EVAF.breach + 3);
    return {
      suited,
      came,
      killed: e.dead && shots <= 4,
      torn,
      breached,
      sealed,
      died: MODE === "walk",
      fresh: !EF.done["hull-raid"],
    };
  });
  check(
    "spacewalk fight: raiders come, rounds breach them, bolts tear your suit not your health, sealant holds, a breach kills",
    Object.values(ef).every(Boolean),
    ef,
  );
  await ev(() => {
    GEAR_ST.ap = {};
    S.hp = 100;
  });
  // the Pilot tree (15j): with no perks you can't lock, quick boost, fire seekers or drop chaff; then the ship checks
  // below fly with every Pilot move (a test source, dropped after them)
  const pilot0 = await ev(() => {
    resetRoom();
    resetSkills();
    CUR.things.find(t => t.n === "Runner's helm").f();
    for (let i = 0; i < 30; i++) updFlight(1 / 60);
    SH.en = STRAIN.en;
    SH.evCd = 0;
    const v = SH.vx;
    dodgeShip(1);
    const noDodge = SH.vx === v && !(SH.evT > 0);
    SH.tgt = { x: SH.x + SH.B.f[0] * 50, y: SH.y + SH.B.f[1] * 50, z: SH.z + SH.B.f[2] * 50, B: SH.B, vx: 0, vy: 0, vz: 0 };
    rDown = true;
    for (let i = 0; i < 200; i++) lockTick(1 / 60);
    rDown = false;
    const noLock = SH.lock === 0,
      ch = SHIP_ST.chaff;
    dropChaff(SH, true);
    const noChaff = SHIP_ST.chaff === ch,
      inTree = TREE_BY.pilot.k.length >= 6;
    endFlight();
    SHIP_ST.ladder = 0;
    for (const k of ["shipLock", "shipDodge", "shipSeekers", "shipChaff", "shipPerfect"]) addMod("smoke-pilot", k, { add: 1 });
    return { noDodge, noLock, noChaff, inTree };
  });
  check("Pilot tree: no lock, quick boost or chaff until learned", Object.values(pilot0).every(Boolean), pilot0);
  // flying the runner: out from the helm, cutters come, your rounds hit one in front, theirs leave breaches that
  // stay through a save, a seeker needs a lock, the dock takes you back; then weld a breach on a spacewalk and pay
  // the crew for the rest
  const fl = await ev(() => {
    resetRoom();
    SHIP_ST.spots = [];
    SHIP_ST.seekers = SHIP.seekers;
    SF.try = "cutter-raid";
    delete SF.done["cutter-raid"];
    CUR.things.find(t => t.n === "Runner's helm").f();
    SF.try = null;
    const out = MODE === "ship";
    const run = (sec, fn) => {
      for (let i = 0; i < sec * 60 && MODE === "ship"; i++) {
        TIME += 1 / 60;
        FDT = 1 / 60;
        fn && fn();
        updFlight(1 / 60);
      }
    };
    run(SHIP_FIGHTS["cutter-raid"].delay + 0.2);
    const came = SF.foes.length === 3;
    const e = SF.foes[0];
    const put = () =>
      Object.assign(e, {
        x: SH.x + SH.B.f[0] * 30,
        y: SH.y + SH.B.f[1] * 30,
        z: SH.z + SH.B.f[2] * 30,
        vx: SH.vx,
        vy: SH.vy,
        vz: SH.vz,
        jinkCd: 9,
        cd: 9,
      });
    put();
    SH.tgt = e;
    const h0 = e.hull;
    run(0.5, () => {
      put();
      keys.KeyJ = true;
    });
    keys.KeyJ = false;
    const hit = e.hull < h0;
    const sk0 = SHIP_ST.seekers;
    SH.lock = 0;
    fireSeeker();
    const noLock = SHIP_ST.seekers === sk0;
    SHIP_ST.spots = []; // only these two hits (the fight's own bolts may have landed already)
    shipHit([0.5, 0.5, 0.4], 12);
    shipHit([0.6, 0.5, 0.4], 6);
    const breach = SHIP_ST.spots.length === 1 && shipHull() === SHIP.max - 18;
    SF.foes.forEach(f => (f.dead = true));
    Object.assign(SH, { x: SHIP.dock[0], y: SHIP.dock[1], z: SHIP.dock[2], vx: 0, vy: 0, vz: 0 });
    run(0.1, () => (SH.thr = 0));
    const canDock = !!promptCB;
    promptCB && promptCB();
    const docking = DKS.on; // the docking shot plays first (17m)
    run(dockEnd() + 0.2);
    const docked = docking && MODE === "walk";
    saveGame();
    SHIP_ST.spots = [];
    loadGame();
    const kept = SHIP_ST.spots.length === 1;
    // weld it on a spacewalk
    LEVEL.airlock.fight = null;
    CUR.things.find(t => t.n === "Airlock").f();
    const p = spotAt(SHIP_ST.spots[0]);
    Object.assign(ES, { x: p[0], y: p[1] - 0.9, z: p[2] + 0.6, vx: 0, vy: 0, vz: 0 });
    updEVA(1 / 60);
    promptCB();
    for (let i = 0; i < 60 * 4; i++) {
      TIME += 1 / 60;
      updEVA(1 / 60);
    }
    const welded = SHIP_ST.spots.length === 0;
    endEVA();
    LEVEL.airlock.fight = "hull-raid";
    shipHit([0, 0, 0], 40);
    S.cr = 100;
    crewRepair();
    return { out, came, hit, noLock, breach, kept, canDock, docked, welded, crew: SHIP_ST.spots.length === 0 && S.cr === 90 };
  });
  check(
    "flying: launch, cutters come, rounds hit, seekers need a lock, breaches stay through a save, dock, weld one, crew fixes the rest",
    Object.values(fl).every(Boolean),
    fl,
  );
  // boarding: the leader is crippled, not destroyed; alongside and slow, you board it and fight its crew on foot
  // with your own kit; the strongbox pays once; the lock takes you back to the runner with the fight won
  const brd = await ev(() => {
    const run = (sec, fn) => {
      for (let i = 0; i < sec * 60; i++) {
        if (i % 60 === 59 && window.gc) gc(); // native canvas memory grows unseen by the collector: collect each second
        TIME += 1 / 60;
        FDT = 1 / 60;
        fn && fn();
        MODES[MODE].upd(1 / 60);
      }
    };
    resetRoom();
    CUR.things.find(t => t.n === "Runner's helm").f();
    run(SHIP_FIGHTS["cutter-raid"].delay + 0.2);
    const lead = SF.foes.find(e => e.board);
    SF.foes.forEach(e => e !== lead && (e.dead = true));
    lead.wait = 0;
    hurtCutter(lead, 9999, [lead.x, lead.y, lead.z]);
    const hulk = lead.hulk && lead.dead;
    Object.assign(SH, { x: lead.x - 8, y: lead.y, z: lead.z, vx: 0, vy: 0, vz: 0 });
    S.cr = 7;
    run(0.1, () => (SH.thr = 0));
    promptCB && promptCB();
    run(dockEnd() + 0.2); // the runner settles over the hulk and the collar seals (17m)
    const inside = MODE === "walk" && LEVEL.id === "raider-cutter" && ENEMIES.length === 4 && S.cr === 7;
    CUR.things.find(t => t.n === "Strongbox").f();
    CUR.things.find(t => t.n === "Strongbox").f();
    const paid = S.cr === 7 + LEVEL.strongbox.cr;
    CUR.things.find(t => t.n === "The lock").f();
    const back = MODE === "ship" && LEVEL.id === "training" && SF.done["cutter-raid"] && lead.boarded;
    endFlight();
    return { hulk, inside, paid, back };
  });
  check(
    "boarding: a crippled cutter, its crew on foot with your kit, the strongbox once, back to the runner",
    Object.values(brd).every(Boolean),
    brd,
  );
  // locks both ways: a cutter with you in its nose builds a lock and fires tight; your dodge knocks it back and your
  // chaff wipes it; holding LT on a cutter in your cone builds yours; and the cutter fights it (turns, dodges, chaff)
  const lks = await ev(() => {
    const step = (sec, fn) => {
      for (let i = 0; i < sec * 60; i++) {
        if (i % 60 === 59 && window.gc) gc(); // native canvas memory grows unseen by the collector: collect each second
        TIME += 1 / 60;
        FDT = 1 / 60;
        fn && fn();
        MODES[MODE].upd(1 / 60);
      }
    };
    resetRoom();
    SHIP_ST.chaff = 6;
    CUR.things.find(t => t.n === "Runner's helm").f();
    step(SHIP_FIGHTS["cutter-raid"].delay + 0.2);
    const e = SF.foes[0];
    SF.foes.forEach(f => f !== e && (f.wait = 99));
    // it sits 60 m ahead of you, nose on you
    const put = () => {
      Object.assign(e, { x: SH.x + SH.B.f[0] * 60, y: SH.y + SH.B.f[1] * 60, z: SH.z + SH.B.f[2] * 60, vx: 0, vy: 0, vz: 0 });
      e.B = squareUp({ f: SH.B.f.map(v => -v), u: [0, 0, 1], r: [0, 0, 0] });
    };
    let peak = 0;
    keys.KeyW = true; // engines lit: a cold runner is slower to lock
    for (let i = 0; i < 300; i++) step(1 / 60, () => (put(), (e.cd = 9), (peak = Math.max(peak, e.lockOn)))); // guns quiet: only the lock
    keys.KeyW = false;
    const enemyLocks = peak >= 1;
    e.lockOn = 1;
    SH.evCd = 0;
    SH.en = STRAIN.en; // fresh: its bolts may have staggered you while it locked on
    SH.stagT = 0;
    dodgeShip(1);
    const dodged = e.lockOn <= 1 - SHIP.dodgeBreak + 0.01 && SH.evT > 0;
    e.lockOn = 1;
    dropChaff(SH, true);
    const chaffed = e.lockOn === 0;
    // your lock: build it on a cutter that holds still (skill 0: it doesn't fight it)
    e.skill = 0;
    SH.tgt = e;
    SH.lock = 0;
    rDown = true;
    step(SHIP.lockT * 1.6, () => (put(), (SH.vx = SH.vy = SH.vz = 0)));
    const youLock = SH.lock >= 1;
    // a skilled one shakes it
    e.skill = 1;
    e.chaff = 3;
    let shook = false;
    // (its decision to shake is a roll each moment: give it up to 20 s, so no one roll fails the check)
    for (let k = 0; k < 5 && !shook; k++)
      step(4, () => {
        SH.vx = SH.vy = SH.vz = 0;
        if (e.mode === "shake" || e.mode === "strafe" || e.chaff < 3) shook = true;
      });
    rDown = false;
    endFlight();
    return { enemyLocks, dodged, chaffed, youLock, shook };
  });
  check(
    "locks: a cutter locks you, a dodge knocks it back, chaff wipes it, you lock it, it fights your lock",
    Object.values(lks).every(Boolean),
    lks,
  );
  // hard fights (17i) and the space round you (17g, 17h): boosting burns energy and running dry chokes it; dodges cost
  // energy; enough hits stagger a cutter, which then takes more damage; a rock between you blocks a lock; a kill
  // breaks the ship into pieces; the planet is gone
  const hard = await ev(() => {
    resetRoom();
    CUR.things.find(t => t.n === "Runner's helm").f();
    SH.en = STRAIN.en;
    for (let i = 0; i < 400; i++) {
      TIME += 1 / 60;
      FDT = 1 / 60;
      keys.ShiftLeft = true;
      updFlight(1 / 60);
    }
    keys.ShiftLeft = false;
    const dry = SH.enOut && !SH.boost;
    SH.evCd = 0;
    const before = SH.vx;
    dodgeShip(1);
    const noDodge = SH.vx === before;
    const e = {
      M: SHIPS.cutter,
      x: SH.x + 30,
      y: SH.y,
      z: SH.z,
      vx: 0,
      vy: 0,
      vz: 0,
      B: basis3(0, 0),
      hull: 500,
      max: 500,
      skill: 0,
      wait: 0,
      mode: "attack",
      jx: [0, 0, 0],
      lockOn: 0,
      flash: 0,
      chaff: 0,
      seekers: 0,
    };
    SF.foes = [e];
    for (let i = 0; i < 12; i++) hurtCutter(e, 8, [e.x, e.y, e.z]);
    const staggered = e.stagT > 0,
      h = e.hull;
    hurtCutter(e, 10, [e.x, e.y, e.z]);
    const worse = Math.abs(h - e.hull - 10 * STRAIN.mul) < 0.01;
    const rock = FD.rocks.find(r => r.r > 4),
      blocked = !clearLine([rock.p[0] - rock.r - 5, rock.p[1], rock.p[2]], [rock.p[0] + rock.r + 5, rock.p[1], rock.p[2]]);
    e.hull = 1;
    e.stagT = 0;
    hurtCutter(e, 50, [e.x, e.y, e.z]);
    const pieces = WRECKS.length >= SHIPS.cutter.boxes.length;
    const noPlanet = typeof PLANET === "undefined";
    endFlight();
    return { dry, noDodge, staggered, worse, blocked, pieces, noPlanet };
  });
  check(
    "hard fights: boost runs dry, dodges need energy, hits stagger a cutter, rocks block locks, kills leave pieces, no planet",
    Object.values(hard).every(Boolean),
    hard,
  );
  // dodging at the helm (17c, 17i, 15e, 17k): LB / RB dodge, a left-stick click boosts, a bolt through a dodge is a
  // perfect dodge (EN back), with Perfect dodge time slows and the cannon fires faster until the slow ends; a gunship
  // charges and fires a ring of bolts
  const perfect = await ev(() => {
    resetRoom();
    CUR.things.find(t => t.n === "Runner's helm").f();
    for (let i = 0; i < 30; i++) updFlight(1 / 60);
    SH.en = STRAIN.en;
    SH.evCd = 0;
    const mode = MODE,
      v0 = [SH.vx, SH.vy, SH.vz],
      press = b => {
        PAD.pb = [];
        PAD.b = [];
        PAD.b[b] = 1;
        shipPad(0, 0, 0, 0);
        PAD.b = [];
      };
    press(4);
    const r = SH.B.r,
      left = (SH.vx - v0[0]) * r[0] + (SH.vy - v0[1]) * r[1] + (SH.vz - v0[2]) * r[2] < -10;
    press(10);
    const boostOn = SH.boostOn === true;
    SH.boostOn = false;
    SK.perk.counter = 1; // Counter (Pilot tree)
    AB.cd = {};
    SH.en = 50;
    const f = SH.B.f;
    slugHitsYou({ x: SH.x + r[0] * 3, y: SH.y + r[1] * 3, z: SH.z + r[2] * 3 }, [-r[0], -r[1], -r[2]], 6);
    const perfectOne = SH.perfect && SH.en > 50 && SH.evT >= STRAIN.perfectIfr,
      slow = SLOWMO.t > 0 && stat("shipFireCd", 1) < 1;
    SLOWMO.t = 0;
    emit("shiptick", { dt: 1 / 60 });
    const over = stat("shipFireCd", 1) === 1;
    delete SK.perk.counter;
    const e = {
      M: SHIPS.reaver,
      x: SH.x + f[0] * 80,
      y: SH.y + f[1] * 80,
      z: SH.z + f[2] * 80,
      vx: 0,
      vy: 0,
      vz: 0,
      B: basis3(0, 0),
      flash: 0,
      lockOn: 0,
      skill: 0.5,
    };
    const m = [e.x, e.y, e.z],
      gun = (t, p) => SHIP_TYPES[t].guns.find(g => g.p === p),
      count = fn => {
        const n0 = SLUGS.length;
        fn();
        return SLUGS.length - n0;
      };
    const rg = gun("reaver", "ring"),
      ring = count(() => PATTERNS.ring.fire(e, rg, m)) === 1 + rg.n[0] + rg.n[1];
    const wg = gun("cutter", "wall"),
      wall = count(() => PATTERNS.wall.fire(e, wg, m)) === wg.n ** 2 - wg.hole ** 2;
    const sg = gun("reaver", "spiral"),
      spiral =
        count(() => {
          for (let u = 0; u <= 1; u += 0.02) PATTERNS.spiral.run(e, sg, m, u, u - 0.02);
        }) > 20;
    endFlight();
    return { mode, left, boostOn, perfectOne: !!perfectOne, slow, over, ring, wall, spiral };
  });
  Object.assign(SMK, { pl, x0, fl, hard, perfect });
};
