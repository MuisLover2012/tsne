// smoke checks, section "core", part 8 of 13: run by tools/smoke.js (node drift-game/tools/smoke.js --only core)
// SMK carries smoke.js's helpers and the names earlier parts of this section made; a part gives later parts what they use.
module.exports = async SMK => {
  const { path, heldOverlap, handGaps, b, check, ev, shot, mv, dg, one, pat, big, pl, x0, perfect } = SMK;
  check(
    "dodging at the helm: LB/RB dodge, stick click boosts, a bolt through a dodge is perfect, Counter slows time, gunship rings and spirals, walls with a hole",
    Object.values(perfect).every(Boolean),
    perfect,
  );
  // enemy variety (content/space/ship-types.js, ladder.js, 17k): every type's guns put bolts out, homing orbs turn,
  // flak bursts, mines slow down; the ladder starts at its lowest tier, climbs when you win, and past the top comes round
  // denser
  const variety = await ev(() => {
    resetRoom();
    SHIP_ST.ladder = 0;
    SF.done = {};
    CUR.things.find(t => t.n === "Runner's helm").f();
    const first = SF.on && SF.on.tier === 1;
    const fired = {};
    for (const T of Object.values(SHIP_TYPES)) {
      const e = {
        M: SHIPS[T.model],
        x: SH.x + 60,
        y: SH.y,
        z: SH.z,
        vx: 0,
        vy: 0,
        vz: 0,
        B: basis3(0, 0),
        flash: 0,
        lockOn: 1,
        skill: 0.5,
        turA: 0,
      };
      const n0 = SLUGS.length;
      for (const g of T.guns) {
        const P = PATTERNS[g.p];
        if (P.fire) P.fire(e, g, gunMuzzle(e, g));
        else for (let u = 0.02; u <= 1; u += 0.02) P.run(e, g, gunMuzzle(e, g), u, u - 0.02);
      }
      fired[T.id] = SLUGS.length - n0;
    }
    const all = Object.values(fired).every(n => n > 0),
      mine = SLUGS.find(s => s.tick === mineTick),
      flak = SLUGS.find(s => s.tick === flakTick),
      v0 = Math.hypot(mine.vx, mine.vy, mine.vz);
    for (let i = 0; i < 120; i++) updSlugs(1 / 60);
    const slows = !SLUGS.includes(mine) || Math.hypot(mine.vx, mine.vy, mine.vz) < v0 * 0.5,
      bursts = !SLUGS.includes(flak);
    endFlight();
    const L = Object.values(SHIP_FIGHTS).filter(f => f.tier).length;
    SHIP_ST.ladder = 1;
    const second = ladderFight() === "cutter-raid";
    SHIP_ST.ladder = L + 1;
    const top = ladderFight(),
      denser = SF.danger > 1;
    SHIP_ST.ladder = 0;
    SF.danger = 1;
    return { first, all, slows, bursts, second, top: !!SHIP_FIGHTS[top], denser, types: Object.keys(fired).length >= 6, fired };
  });
  check(
    "enemy variety: six ship types each fire their patterns, mines drift, flak bursts; the ladder climbs and comes round denser",
    Object.entries(variety).every(([k, v]) => k === "fired" || v),
    variety,
  );
  await ev(() => dropMods("smoke-pilot"));
  // moving in a suit (17j): a side jet leans the view, a grab brings your hand up, a raider's legs and aim move
  const suitMove = await ev(() => {
    resetRoom();
    startEVA();
    for (let i = 0; i < 60; i++) {
      TIME += 1 / 60;
      FDT = 1 / 60;
      keys.KeyD = true;
      updEVA(1 / 60);
    }
    keys.KeyD = false;
    const leans = Math.abs(ES.rollV) > 0.05;
    const nb = evaNearest(ES.x, ES.y, ES.z);
    evaGrab(nb);
    for (let i = 0; i < 40; i++) {
      TIME += 1 / 60;
      FDT = 1 / 60;
      updEVA(1 / 60);
    }
    const hand = ES.reachV > 0.8;
    renderEVA();
    const e = { look: RAIDER_LOOKS.scav, pitch: 0.3, thr: 1, lean: 0.2, seen: 1, tell: 0, dead: false },
      a = raiderPose(e);
    TIME += 0.2;
    const b = raiderPose(e),
      limbs = a.legL !== b.legL && Math.abs(a.aim) > 0.1;
    endEVA();
    return { leans, hand, limbs };
  });
  check(
    "moving in a suit: side jets lean the view, a grab brings your hand up, raiders' limbs move",
    Object.values(suitMove).every(Boolean),
    suitMove,
  );
  // your runner's deck: out in the open, slow, no fight: stand up and walk it; bunk, lockers, back to the helm
  const cab = await ev(() => {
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
    SF.try = "none"; // no fight
    CUR.things.find(t => t.n === "Runner's helm").f();
    step(3, () => (keys.KeyW = true));
    keys.KeyW = false;
    step(5, () => (keys.KeyS = true));
    keys.KeyS = false;
    const at = [SH.x, SH.y, SH.z];
    const offered = promptCB === standUp;
    offered && promptCB();
    const onDeck = MODE === "walk" && LEVEL.id === "runner";
    S.hp = 20;
    S.res = 0;
    CUR.things.find(t => t.n === "Bunk").f();
    CUR.things.find(t => t.n === "Lockers").f();
    const kit = S.hp === S.maxHp && S.res === CABIN.res;
    CUR.things.find(t => t.n === "Helm").f();
    const back = MODE === "ship" && LEVEL.id === "training" && Math.hypot(SH.x - at[0], SH.y - at[1], SH.z - at[2]) < 1;
    endFlight();
    SF.try = null;
    return { offered, onDeck, kit, back };
  });
  check(
    "your runner: slow down, stand up, walk the deck, bunk and lockers, sit back down where you were",
    Object.values(cab).every(Boolean),
    cab,
  );
  // Runner Seven (content/levels/runner.js): the bridge's glass looks out; the galley feeds you; the lock takes you out
  // round your own runner where it holds station and back in at the lock; the helm seats you behind the glass (17l)
  const r7 = await ev(() => {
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
    SF.try = "none";
    CUR.things.find(t => t.n === "Runner's helm").f();
    step(2);
    promptCB === standUp || step(4, () => (keys.KeyS = true));
    keys.KeyS = false;
    standUp();
    const r = { glass: !!CUR.view && LEVEL.glass.length > 5, rooms: LEVEL.rects.length >= 9 };
    S.hp = 40;
    CUR.things.find(t => t.n === "Galley").f();
    r.fed = S.hp === 65;
    const at = [SH.x, SH.y, SH.z];
    CUR.things.find(t => t.n === "Airlock").f();
    r.out = MODE === "eva" && ES.ship && Math.hypot(ES.x - at[0], ES.y - at[1], ES.z - at[2]) < 3;
    r.hull = EVA_BOXES.some(b => b.k === "runner" && Math.abs(b.a[0] - at[0]) < 5);
    [ES.x, ES.y, ES.z] = ES.hatch;
    step(0.1);
    promptCB && promptCB();
    r.back = MODE === "walk" && LEVEL.id === "runner" && P.x < 3 && !EVA_BOXES.some(b => b.k === "runner");
    CUR.things.find(t => t.n === "Helm").f();
    MODES.ship.draw(1 / 60);
    r.cockpit = SH.view === "cockpit" && HV.f !== null;
    SH.view = "chase";
    endFlight();
    SF.try = null;
    return r;
  });
  check(
    "Runner Seven: glass on the bridge, galley, spacewalk round her from the lock, the helm behind the glass",
    Object.values(r7).every(Boolean),
    r7,
  );
  // sounds are recipes in a table: every gun sound and footstep has one
  const sr = await ev(() =>
    ["gun", "gunL", "gunH", "gunE", "sgun", "egun", "clankW", "clankR", "clankS", "clankL"].filter(k => !SFX[k]),
  );
  check("every gun sound and footstep has a recipe", sr.length === 0, sr);
  // footsteps vary: each step's pitch is in range and never within 0.06 of the one before
  const fp = await ev(() => {
    const r = Array.from({ length: 200 }, stepPitch);
    return { lo: Math.min(...r), hi: Math.max(...r), near: r.slice(1).filter((v, i) => Math.abs(v - r[i]) < 0.06).length };
  });
  check("footsteps vary in pitch from step to step", fp.lo >= 0.84 && fp.hi <= 1.16 && fp.near === 0, fp);
  // picture detail: the frame is 320x180 times the chosen detail, and the view tips by the same angle at any detail
  const qd = await ev(() => ({ w: W, h: H, q: QUALITY, btn: $("bQual").textContent }));
  check("picture detail sets the render size", qd.w === 320 * qd.q && qd.h === 180 * qd.q && /Detail/.test(qd.btn), qd);
  // cutscenes (18m): the demo reads with no warnings, plays with the HUD hidden and the world still, a key twice skips
  // it, and you end up where the scene left you
  const cs = await ev(() => {
    resetRoom(SETUP_START);
    const warns = cutCheck("parcel").length,
      g = ENEMIES[0],
      gx = g.x;
    let ended = null;
    playScene("parcel", { done: s => (ended = s) });
    const hud = getComputedStyle($("hud")).display;
    sim(3);
    renderWalk();
    const mid = { t: CUT.t, still: g.x === gx, sub: $("cutSub").style.display };
    cutKey("Enter");
    cutKey("Enter");
    const r = { warns, hud, ...mid, ended, on: CUT.on, px: P.x, hudAfter: getComputedStyle($("hud")).display };
    playScene("parcel");
    sim(40);
    r.playedOut = !CUT.on;
    return r;
  });
  check(
    "a cutscene plays, holds the world, skips and ends",
    cs.warns === 0 &&
      cs.hud === "none" &&
      cs.t > 2.9 &&
      cs.still &&
      cs.ended === true &&
      !cs.on &&
      cs.px > 5 &&
      cs.px < 7.8 &&
      cs.hudAfter !== "none" &&
      cs.playedOut,
    cs,
  );
  // space cutscenes (18p): the flyby reads clean, the ship moves along its path, and the frame draws in space
  const fb = await ev(() => {
    resetRoom(SETUP_START);
    const warns = cutCheck("flyby").length;
    playScene("flyby");
    const a = actorAt(CUT.sc, "runner", 2),
      b = actorAt(CUT.sc, "runner", 8);
    CUT.t = 7;
    renderWalk();
    const r = { warns, moved: Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z), space: !!CUT.sc.space };
    cutEnd();
    return r;
  });
  check("a space cutscene flies a ship by", fb.warns === 0 && fb.space && fb.moved > 20, fb);
  // the opening's bar (13q, runners-deck): the scene reads clean, the big window shows the fleet and the Concord, the
  // stranger brings the package out from under the cloak, and a level with no glass builds no view
  const ob = await ev(() => {
    resetRoom(SETUP_START);
    const r = { plain: !CUR.view };
    r.warns = cutCheck("opening1").length;
    playScene("opening1");
    CUT.t = 9;
    renderWalk();
    r.view = !!CUR.view && CUR.view.seen > 50;
    r.held = ((actorAt(CUT.sc, "pkg", 45.9).pl || {}).now || {}).by === "hood"; // on his palm, out from under the cloak (18t)
    // the club's life (18m loop, 18r smoke): the horn player steps through his playing poses, smoke rises off a cigarette
    r.plays = new Set([0.1, 0.55, 1, 1.45].map(t => shownPose(actorAt(CUT.sc, "horn", t)))).size > 1;
    cutSeek(14);
    renderWalk();
    r.smoke = [...Array(FXC).keys()].some(i => FXLIST[FXT[i]] === FXK.wisp);
    CUT.stop = true; // end here, not on into opening2
    cutEnd();
    resetRoom(SETUP_START);
    r.after = !CUR.view;
    return r;
  });
  check("the opening bar shows the fleet through its window", ob.warns === 0 && ob.plain && ob.view && ob.held && ob.after, ob);
  // acting (03b-rig, 18t): a posed body bends and has real hands; in a hand-over every hand is on the thing's surface
  // (measured on the voxels: no gap, not sunk in), the thing changes hands, and a mood changes how a body stands; a
  // limp body hangs between two carriers' hands; the opening's touches measure on
  const ac = await ev(() => {
    resetRoom(SETUP_START);
    const r = {},
      m = voxPerson(LOOK, "idle", ARM_POSES.give, [0.5, 0.1, 0], {
        spine: [0.3, 0, 0.2],
        hands: [{ shape: "flat" }, { shape: "grip", wrap: 1.5 }],
      });
    r.hands = m.limbs.hands.length === 2 && m.limbs.hands.every(h => h.cells.length > 8);
    r.plain = !voxPerson(LOOK, "idle").limbs.hands;
    const dg = voxPerson(LOOK, "a+drag"); // a gameplay hold: gripping hands, still in the plain grid the holds are fitted in
    r.hold = dg.limbs.hands.length === 2 && dg.limbs.hands.every(h => h.cells.length > 8) && !dg.raw.px && dg.raw.X === VX;
    const n = addScene(`scene acttest "acting test"
cast you  = you  at 4.2 23.6 face E
cast pell = pell at 4.68 23.6 face W
cast pkg = prop package at 4.5 23.6 0
cast g1 = guard at 6.5 23.3 face W
cast g2 = guard at 7.6 23.9 face W
cast v  = guard at 7 23.6 face E
hide guards
hide people
0     pell hold pkg
0     pell feel sad
0.3   v knock toward W
0.5   pell give pkg to you over 2
3     you hold pkg under over .8
3     g1 carry v with g2 over 1.6
4.5   you put pkg down
6     end
`);
    const rows = actCheck(n);
    r.touches = rows.length;
    r.off = rows.filter(w => w.bad > 0.35).map(w => w.touch);
    const sc = compileScene(n),
      by = t => ((actorAt(sc, "pkg", t).pl || {}).now || {}).by;
    r.passed = by(0.4) === "pell" && by(2.6) === "you" && !by(5.9);
    r.down = (actorAt(sc, "pkg", 5.9).z || 0) < 0.05;
    r.mood =
      moodAt(actorAt(sc, "pell", 2), 2).lean > 0.1 &&
      actPose(sc, sc.actors.pell, actorAt(sc, "pell", 5), 5).act.rig.spine[0] > 0.1;
    r.limp =
      !!castBody(sc, "v", actorAt(sc, "v", 5.5), 5.5).m.limbs.warp && castBody(sc, "v", actorAt(sc, "v", 5.5), 5.5).oz > 0.2;
    const o1 = compileScene("opening1"),
      o3 = compileScene("opening3");
    r.opening = [...actTouches(o1, 45.9), ...actTouches(o3, 10), ...actTouches(o3, 47)].map(q => Math.max(q.gap, q.deep));
    return r;
  });
  check(
    "acting: hands measured on what they hold, a hand-over, a put-down, a mood, a limp carry, the opening's touches, gripping hands in gameplay holds",
    ac.hands &&
      ac.plain &&
      ac.hold &&
      ac.touches >= 9 &&
      !ac.off.length &&
      ac.passed &&
      ac.down &&
      ac.mood &&
      ac.limp &&
      ac.opening.length >= 7 &&
      ac.opening.every(v => v <= 4),
    ac,
  );
  check("the opening's club plays: a band in a loop, cigarette smoke", ob.plays && ob.smoke, ob);
  // the opening's second part (opening1b): it reads clean, the runner ends up sitting at the helm, the stranger beside him
  const oh = await ev(() => {
    resetRoom(SETUP_START);
    const r = { warns: cutCheck("opening1b").length };
    playScene("opening1b");
    const you = actorAt(CUT.sc, "you", 40),
      hood = actorAt(CUT.sc, "hood", 40);
    r.helm = you.pose.startsWith("sit") && Math.hypot(you.x - 26.75, you.y - 6.5) < 0.1;
    r.near = Math.hypot(hood.x - you.x, hood.y - you.y) < 2.6;
    CUT.stop = true;
    cutEnd();
    return r;
  });
  check("the opening goes aboard: the runner sits at the helm, the stranger stands by", oh.warns === 0 && oh.helm && oh.near, oh);
  // space fights in cutscenes (18s): the opening's ambush reads clean; bolts fly and hit; a blast takes the left drive
  // out (its engine dies, the pod comes loose); the runner goes dead and turns; the fleet and the Concord draw, no sun
  const sf = await ev(() => {
    resetRoom(SETUP_START);
    const warns = cutCheck("opening2").length;
    playScene("opening2");
    const sc = CUT.sc,
      bolts = fightBolts(sc),
      looks = shipLooks(sc, "runner", 35);
    CUT.t = 35;
    renderWalk();
    const r = {
      warns,
      bolts: bolts.length,
      hits: bolts.filter(b => b.mode === "hit").length,
      flak: bolts.filter(b => b.mode === "flak").length,
      before: enginePower(sc, "runner", 1, 34),
      after: enginePower(sc, "runner", 1, 37.2),
      loose: !!looks.skip,
      roll: shipAt(sc, "runner", 48).roll || 0,
      fx: FXC,
      world: !!(sc.fleet && sc.concord),
    };
    cutEnd(true);
    return r;
  });
  check(
    "a space fight in a cutscene: bolts hit, a blast kills a drive and tears it loose, the ship goes dead, the fleet draws",
    sf.warns === 0 &&
      sf.hits > 5 &&
      sf.flak > 5 &&
      sf.before === 1 &&
      sf.after === 0 &&
      sf.loose &&
      sf.roll > 0.2 &&
      sf.fx > 100 &&
      sf.world,
    sf,
  );
  // cutscene staging (18r): the boarding reads clean; the hit turns the light red, the breached door holds shut until
  // it's forced, the stranger lies limp and is then carried between two, the package ends up in a spacer's hands, the
  // louvres cover the closet shot; afterwards the deck's own light is back
  const bo = await ev(() => {
    resetRoom(SETUP_START);
    const warns = cutCheck("opening3").length,
      r = { warns };
    playScene("opening3");
    const sc = CUT.sc,
      at = (id, t) => actorAt(sc, id, t),
      door = DOORS[6 * MW + 3]; // the lock's inner door (content/levels/runner.js)
    cutSeek(2);
    renderWalk();
    r.lamp0 = sc.lamp;
    cutSeek(24.5);
    renderWalk();
    r.red = sc.red;
    cutSeek(25.5);
    renderWalk();
    r.shut = door.open;
    cutSeek(29.5);
    renderWalk();
    r.forced = door.open;
    r.down = !!at("stranger", 29.5).down;
    const lead = at("sp2", 50.3),
      body = at("stranger", 50.3);
    r.carried = Math.hypot(body.x - lead.x, body.y - lead.y) < 1.3 && body.x < 13.6;
    const pk = at("pkg", 46.3),
      sp4 = at("sp4", 46.3);
    r.held = Math.hypot(pk.x - sp4.x, pk.y - sp4.y) < 0.3 && pk.z > 0.3;
    cutSeek(37.3);
    renderWalk();
    let cov = 0;
    for (let y = 0; y < H; y++) cov += FXL.smoke[(y * W + (W >> 1)) * 4 + 3] > 0.9 ? 1 : 0;
    r.slats = cov / H; // the share of the frame's middle column behind a slat
    cutEnd(true);
    r.after = !CUT.lmBack && !DLIGHTS.some(l => l.k === "scene") && LEVEL.id !== "runner";
    return r;
  });
  check(
    "a cutscene stages a hit, a breach, a carry and a hiding place",
    bo.warns === 0 &&
      bo.lamp0 < 0.5 &&
      bo.red > 0.6 &&
      bo.shut === 0 &&
      bo.forced === 1 &&
      bo.down &&
      bo.carried &&
      bo.held &&
      bo.slats > 0.1 &&
      bo.slats < 0.5 &&
      bo.after,
    bo,
  );
  // killcams (18q): the last kill of a big fight plays slow with its own camera, stealth kills only every few times
  const kc = await ev(() => {
    resetRoom(SETUP_START);
    KC.off = false;
    addMod("test", "killcamChance", { add: 1e-9 }); // killcams come with a perk now; this one never rolls one itself
    const a = ENEMIES[0],
      r = {};
    HOSTILE = true;
    for (const o of ENEMIES) o.aggro = true;
    for (const o of ENEMIES) if (o !== a) o.dead = true;
    KC.downs = KILLCAM.group - 1;
    a.hp = 1;
    shotHitGuard(a, a.x, a.y, 0.7, 1, 0);
    r.last = KC.on && KC.how === "shot";
    r.slow = SLOWMO.t > 0 && SLOWMO.k < 0.5;
    const hp0 = S.hp;
    renderWalk(); // the killcam camera runs: you can't be hurt during it
    hurtYou(10, "test");
    r.safe = S.hp === hp0;
    const cam0 = [CX, CY];
    for (let i = 0; i < 30; i++) {
      FDT = 1 / 30;
      renderWalk();
    }
    r.moved = Math.hypot(CX - cam0[0], CY - cam0[1]) > 0.5;
    for (let i = 0; i < 60; i++) renderWalk();
    r.ended = !KC.on && !DLIGHTS.some(l => l.k === "killcam");
    resetRoom(SETUP_START);
    KC.count.quiet = 0;
    KC.next.quiet = 2;
    const b = ENEMIES[1]; // the room was rebuilt: new guards
    b.hp = 1;
    takedown(b);
    r.firstQuiet = KC.on;
    const c = ENEMIES[2];
    c.hp = 1;
    takedown(c);
    r.secondQuiet = KC.on && KC.how === "takedown";
    killCamEnd();
    // kills in a fight earn one every few too, not only the last
    resetRoom(SETUP_START);
    HOSTILE = true;
    for (const o of ENEMIES) o.aggro = true;
    KC.count.loud = 0;
    KC.next.loud = 2;
    const loud = [];
    for (const o of ENEMIES.slice(0, 2)) {
      o.hp = 1;
      shotHitGuard(o, o.x, o.y, 0.7, 1, 0);
      loud.push(KC.on);
      killCamEnd();
    }
    r.loud = loud;
    KC.off = true;
    dropMods("test");
    return r;
  });
  check(
    "a killcam plays the last kill of a fight, and every few stealth kills and fight kills; you can't be hit in it",
    kc.last && kc.safe && kc.moved && kc.slow && kc.ended && !kc.firstQuiet && kc.secondQuiet && kc.loud.join() === "false,true",
    kc,
  );
  // a guard side-stepping while it aims uses the side-step cycle and stays upright, not a forward walk sliding sideways
  const side = await ev(() => {
    resetRoom(SETUP_START);
    const e = ENEMIES[0];
    Object.assign(e, { aggro: true, st: "fight", lost: 0, mv: true, ph: 0.3, fa: 0, vx: 0, vy: 0.85 });
    const b = enemyBody(e),
      v = e.vox || EV;
    return { side: SIDE8.some(n => v[n] === b.m), lean: Math.hypot(...b.lean) };
  });
  check("a guard aiming while it moves sideways side-steps", side.side && side.lean < 0.01, side);
  // arms in proportion: a hanging hand reaches the middle of the thigh (hips at 24 voxels, knees at 13)
  const reach = await ev(() => {
    const g = EV.idle.raw;
    let low = 99;
    for (let z = 0; z < VZ; z++)
      for (let y = 0; y < VY; y++)
        for (let x = 0; x < VX; x++) if (Math.abs(x + 0.5 - PCX) / PSX > 5.6 && g.g[vi(x, y, z)] !== 255) low = Math.min(low, z);
    return { low: +(low / PS).toFixed(1) }; // in the body plan's voxels
  });
  check("arms are the right length: a hanging hand reaches the thigh", reach.low <= 21 && reach.low >= 15, reach);
  // people are sturdy and not too tall: shoulders wide against the height, and the head hit line where the helmet starts
  const build = await ev(() => {
    const g = EV.idle.raw.g;
    let top = 0,
      wide = 0;
    for (let z = 0; z < VZ; z++)
      for (let y = 0; y < VY; y++)
        for (let x = 0; x < VX; x++)
          if (g[vi(x, y, z)] !== 255) {
            top = Math.max(top, z);
            if (z > NECK_Z / VS - 8 && z < NECK_Z / VS - 2) wide = Math.max(wide, Math.abs(x + 0.5 - PCX));
          }
    return { tall: +((top + 1) * VS).toFixed(3), shoulders: +((2 * wide) / (top + 1)).toFixed(2), neck: +NECK_Z.toFixed(3) };
  });
  check("people are sturdy and a touch short", build.tall < 0.8 && build.shoulders > 0.27 && build.neck < 0.64, build);
  // guards aim a shouldered rifle: its barrel reaches out to RIFLE_MUZZLE, where their shots start
  const rifle = await ev(() => {
    const g = EV.aim.raw.g,
      [a, b, h] = RIFLE_MUZZLE,
      x = Math.floor(PCX + a * PSX),
      y = Math.floor(PCY + b * PSY) - 1,
      z = Math.floor(h * PS);
    let tip = 0;
    for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) if (g[vi(x + dx, y, z + dz)] !== 255) tip++;
    return { tip, out: +(b * VS * PSY).toFixed(3) };
  });
  check("guards aim a shouldered rifle that reaches out to its muzzle", rifle.tip > 0 && rifle.out > 0.2, rifle);
  // your pistol stance pushes the gun out in both hands: the model reaches 13 plan voxels in front of you
  const pist = await ev(() => {
    const r = (PVOX || (myLook(), PVOX)) && PVOX.armed.aim.raw,
      y0 = Math.ceil(PCY + 13 * PSY);
    let n = 0;
    for (let z = 0; z < VZ; z++) for (let y = y0; y < VY; y++) for (let x = 0; x < VX; x++) if (r.g[vi(x, y, z)] !== 255) n++;
    return { out: n };
  });
  check("your pistol stance pushes the gun out in both hands", pist.out > 20, pist);
  // a guard sprinting to cover drops into a slide: drawn in the slide pose, slowing to a stop near the spot
  const gs = await ev(() => {
    resetRoom(0);
    const e = ENEMIES[0];
    Object.assign(e, { aggro: true, st: "cover", pat: null, x: 21.5, y: 6, vx: -AI.run, vy: 0, fa: Math.PI, tx: 20, ty: 6 });
    HOSTILE = true;
    place(4, 4, 0);
    slideStart(e);
    const r = { started: e.slideT > 0, pose: enemyBody(e).m === (e.vox || EV).slide, x0: e.x };
    sim(0.9);
    r.gone = +(r.x0 - e.x).toFixed(2);
    r.done = !(e.slideT > 0);
    return r;
  });
  check(
    "a guard sprinting to cover slides in, in the slide pose",
    gs.started && gs.pose && gs.done && gs.gone > 0.6 && gs.gone < 2,
    gs,
  );
  // in a real fight: every shot leaves the muzzle of a raised gun, and no guard's body moves without its feet stepping
  const gun = await ev(() => {
    resetRoom(0);
    const g = ENEMIES[0];
    g.pat = null;
    g.x = g.hx = 21.5;
    g.y = g.hy = 6;
    g.fa = g.fa0 = Math.PI;
    place(17.5, 6, 0);
    spotted(g);
    const r = { shots: 0, down: 0, off: 0, slid: 0 },
      fire = fireBolt;
    fireBolt = (e, ...a) => {
      r.shots++;
      if (
        !aimsGun(e) ||
        !(e.up >= AI.raise) ||
        !/aim/i.test(Object.keys(e.vox || EV).find(k => (e.vox || EV)[k] === enemyBody(e).m) || "")
      )
        r.down++;
      const n = BOLTS.length;
      fire(e, ...a);
      const b = BOLTS[n],
        [mx, my, mz] = guardMuzzle(e);
      if (b && Math.hypot(b.x - mx, b.y - my, b.z - mz) > 0.01) r.off++;
    };
    const last = new Map(ENEMIES.map(e => [e, [e.x, e.y, e.ph]]));
    sim(6, () => {
      S.hp = S.maxHp;
      for (const e of ENEMIES) {
        const [x, y, ph] = last.get(e);
        if (!e.dead && !(e.kvx || e.kvy) && Math.hypot(e.x - x, e.y - y) > 0.002 && e.ph === ph) r.slid++;
        last.set(e, [e.x, e.y, e.ph]);
      }
    });
    fireBolt = fire;
    return r;
  });
  check(
    "guards fire only with the gun up, from its muzzle, and never slide",
    gun.shots > 0 && !gun.down && !gun.off && !gun.slid,
    gun,
  ); // struggles (13l): a takedown on a heavy turns into a struggle; mashing wins it, letting go gets you thrown off
  const st = await ev(() => {
    const run = mash => {
      resetRoom(SETUP_START);
      const e = ENEMIES.find(o => o.heavy);
      place(e.x - Math.cos(e.fa || 0) * 0.8, e.y - Math.sin(e.fa || 0) * 0.8, e.fa || 0);
      takedown(e);
      const started = GRAB.on && e.held && !e.dead;
      sim(0.5);
      // your arm is round their neck at its true length (the hand on their throat), and only that arm presses into
      // them: chest to back they touch, not overlap
      const inYou = heldOverlap(e),
        grip = handGaps(e)[1],
        arm = struggleBody().m.limbs.arms[1],
        len = Math.hypot(...arm[1].map((v, i) => v - arm[0][i])) + Math.hypot(...arm[2].map((v, i) => v - arm[1][i]));
      sim(6, i => {
        keys.KeyQ = mash && Math.floor(i * 30) % 2 === 0;
      });
      keys.KeyQ = false;
      return { started, inYou, grip, len, dead: e.dead, aggro: !!e.aggro, free: !GRAB.on && !e.held };
    };
    return { win: run(true), lose: run(false) };
  });
  check(
    "a heavy fights a takedown: mash to win it, or get thrown off",
    st.win.started &&
      st.win.inYou < 150 &&
      st.win.grip <= 0.02 &&
      Math.abs(st.win.len - 17.8) < 0.1 &&
      st.win.dead &&
      st.win.free &&
      st.lose.started &&
      !st.lose.dead &&
      st.lose.aggro &&
      st.lose.free,
    st,
  );
  Object.assign(SMK, { build, gun, st });
};
