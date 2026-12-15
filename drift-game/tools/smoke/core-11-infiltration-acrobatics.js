// smoke checks, section "core", part 11 of 13: run by tools/smoke.js (node drift-game/tools/smoke.js --only core)
// SMK carries smoke.js's helpers and the names earlier parts of this section made; a part gives later parts what they use.
module.exports = async SMK => {
  const { clipOf, heldOverlap, handGaps, b, check, ev, shot, dg, dc, one, sp, perfect, gun, st } = SMK;
  // ---- infiltration (15f): crouch run, running grab, smoke screen, vanish, smoke bombs
  const inf = await ev(() => {
    const r = {};
    resetRoom(2);
    resetSkills();
    const e = ENEMIES.find(o => !o.dead);
    // Crouch run: sprint while crouched to move fast and low
    r.noCrun = !(stat("crouchRun", 0) > 0);
    SK.perk.takedown = SK.perk.crouchrun = SK.perk.rungrab = SK.perk.smoke = SK.perk.vanish = 1;
    applySkills();
    r.crun = stat("crouchRun", 0) > 0;
    // Running grab: by a body while crouch running, E throws it over your shoulder
    Object.assign(e, { dead: true, dieT: 1 });
    P.crun = true;
    const q = { who: e, n: "", act: null };
    emit("bodyprompt", q);
    r.grab = !!q.act;
    q.act && q.act();
    emit("tick", { dt: 1 / 60 });
    r.carry = P.carry && P.drag === e && e.lift > 0;
    // seen from behind, the body lies across your shoulders, not through your chest (a hand's worth of contact at most)
    const tpv = TPV;
    TPV = true;
    P.tpd = 1.5;
    emit("tick", { dt: 1 / 60 });
    r.inYou = heldOverlap(e);
    r.onShoulders = r.inYou !== null && r.inYou < 30;
    r.armRound = handGaps(e)[1] <= 0.02; // your right hand is on its legs
    keys.KeyC = true; // crouched, the body comes down with your shoulder and the hand stays on it
    sim(0.6);
    r.carryLow = P.cr > 0.9 && handGaps(e)[1] <= 0.02 && heldOverlap(e) < 30;
    keys.KeyC = false;
    sim(0.6);
    // dragging instead: a hand on each ankle, its shoulders on the deck
    carryDrop(e);
    P.crun = false;
    toggleDrag(e);
    sim(0.3);
    const dg = handGaps(e),
      pts = bodyPoints(enemyBody(e));
    let low = 9;
    for (let i = 2; i < pts.length; i += 3) low = Math.min(low, pts[i]);
    r.dragGrip = dg[0] <= 0.02 && dg[1] <= 0.02 && Math.abs(low) < 0.03;
    keys.KeyC = true; // crouched: the same grip, lower
    sim(0.6);
    const dc = handGaps(e);
    r.dragLow = P.cr > 0.9 && dc[0] <= 0.02 && dc[1] <= 0.02;
    keys.KeyC = false;
    sim(0.6);
    toggleDrag(e);
    sim(0.05);
    r.laidDown = !e.drape && !e.lift;
    runGrab(e);
    r.inYou = String(r.inYou);
    TPV = tpv;
    carryDrop(e);
    P.crun = false;
    // Smoke bombs: you carry a couple, and throwing one uses it
    const n0 = S.smokes;
    throwSmoke();
    r.bomb = n0 > 0 && S.smokes === n0 - 1;
    // Vanish: a takedown and you're invisible for a few seconds
    emit("kill", { who: e, how: "takedown" });
    emit("tick", { dt: 1 / 60 });
    r.vanish = P.unseen === 2;
    emit("tick", { dt: INFIL.vanish.len + 0.1 });
    r.back = P.unseen === 0;
    resetSkills();
    resetRoom(2);
    return r;
  });
  check(
    "infiltration: crouch run, running grab (the body over your shoulder, your arm round its legs), dragging by the ankles, smoke bombs, vanish after a takedown",
    Object.values(inf).every(Boolean),
    inf,
  );
  // ---- limbs never stretch: arms and legs keep one length in every pose ----
  const limb = await ev(() => {
    const d = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]),
      poses = [...new Set([...Object.keys(POSE_STRIDE), ...Object.keys(POSE_SIDE), ...Object.keys(ARM_POSES)])],
      more = ["idle", "aim", "rp", "jump", "slide", "crouch", "half", "crouchP", "crouchRP", "hang", "sit", "ra+carry", "a+drag"],
      bad = [];
    for (const p of [...poses, ...more]) {
      const L = voxPerson(EO, p).limbs;
      for (const a of L.arms)
        if (Math.abs(d(a[0], a[1]) - ARM_LEN[0]) > 0.1 || Math.abs(d(a[1], a[2]) - ARM_LEN[1]) > 0.1) bad.push(p + " arm");
      for (const a of L.legs)
        if (Math.abs(d(a[0], a[1]) - LEG_LEN[0]) > 0.1 || Math.abs(d(a[1], a[2]) - LEG_LEN[1]) > 0.1) bad.push(p + " leg");
    }
    return { poses: poses.length + more.length, bad };
  });
  check("arms and legs keep their length in every pose", limb.poses > 60 && !limb.bad.length, limb);
  // ---- acrobatics (15e): dodge, slide shot, dodge reload, wall jump, wall grab, wall run, perfect dodge, gun swap
  const acro = await ev(() => {
    const r = {};
    resetRoom(0);
    ENEMIES = [];
    resetSkills();
    // a bolt that flies through where you stand
    const bolt = () => BOLTS.push({ x: P.x - 0.5, y: P.y, z: EYE - 0.2, vx: 12, vy: 0, vz: 0, sx: P.x - 3, sy: P.y });
    // Dodge: a hefty cooldown, and a bolt through a normal dodge does not slow time
    SK.perk.bullet = 1;
    applySkills();
    r.dodgeCd = stat("dodgeCd", MOVE.dodgeCd) > 1.3;
    place(5, 5, 0);
    SLOWMO.t = 0;
    P.ifr = 0.3;
    const hp0 = S.hp;
    bolt();
    sim(0.1);
    r.noSlow = SLOWMO.t <= 0 && S.hp === hp0;
    // Slide shot: a slide no longer lowers the gun or spreads your rounds
    const slideSpread = () => {
      place(5, 5, 0);
      P.vx = 4;
      P.slide = 0.6;
      sim(0.15);
      return { sp: P.sp, low: P.low };
    };
    const plain = slideSpread();
    SK.perk.slide = SK.perk.slideshot = 1;
    applySkills();
    const shot = slideSpread();
    r.slideShot = shot.sp < plain.sp * 0.5 && shot.low < 0.35 && plain.low > 0.35;
    // Dodge reload: a slide while reloading finishes it
    SK.perk.quickhands = 1;
    applySkills();
    P.rel = 1;
    emit("slide", {});
    r.slideReload = P.rel < 0.05;
    // Wall jump: two wall jumps and an air dodge
    const walls0 = stat("wallJumps", MOVE.wallJumps),
      air0 = stat("airDodges", 1);
    SK.perk.dancer = 1;
    applySkills();
    r.dancer = stat("wallJumps", MOVE.wallJumps) === walls0 + 2 && stat("airDodges", 1) === air0 + 1;
    // Wall grab: jump at the wall pushing into it, hang, slip down after a while, kick off
    SK.perk.wallgrab = 1;
    applySkills();
    place(1.35, 5.5, Math.PI);
    P.jz = 0.35;
    P.jv = 0;
    sim(0.1, () => void (keys.KeyW = true));
    keys.KeyW = false;
    r.hang = !!P.wall && P.wall.kind === "hang";
    // your body (third person) while you hang: its hands on the wall, nothing through it
    TPV = true;
    P.tpd = 1;
    const hc = clipOf();
    r.hangFits = hc.inWall === 0 && hc.gap < 0.04;
    const z0 = P.jz;
    sim(2);
    r.held = !!P.wall && Math.abs(P.jz - z0) < 0.01;
    sim(0.8);
    r.slipped = !!P.wall && P.jz < z0 - 0.08;
    tryJump();
    sim(1 / 60);
    r.kickOff = !P.wall && P.vx > 2;
    r.hangPose = bodyPose(PVOX.armed, 0, false, false, 0, "hang").m === PVOX.armed.hang;
    sim(1.5);
    // Wall run: sprinting along the wall in mid-air runs on it, the view tipped, for a moment
    SK.perk.wallrun = 1;
    applySkills();
    place(3, 9.65, 0); // along the south wall
    P.vx = 3.7;
    P.jz = 0.2;
    P.jv = 1;
    // the body really runs on the wall: stride frames change, the feet stay on the wall's face, nothing goes
    // through the wall, and it tips out from the wall (not into it)
    const strides = new Set(),
      step0 = P.step;
    let runClip = 0,
      runGap = 0;
    sim(0.3, () => {
      keys.ShiftLeft = keys.KeyW = true;
      if (!P.wall) return;
      P.tpd = 1;
      const c = clipOf();
      strides.add(playerBody().m);
      runClip += c.inWall + c.under;
      runGap = Math.max(runGap, c.gap);
    });
    r.wallRun = !!P.wall && P.wall.kind === "wallrun" && Math.abs(P.wallTilt) > 1 && P.jz > 0.1 && P.x > 3.8;
    const rb = playerBody();
    r.runPose = strides.size >= 3 && P.step - step0 > 1 && runClip === 0 && runGap < 0.07 && rb.lean[1] < -0.2;
    r.runDbg = [strides.size, +(P.step - step0).toFixed(2), runClip, runGap, +rb.lean[1].toFixed(2)];
    sim(1, () => void (keys.ShiftLeft = keys.KeyW = true));
    keys.ShiftLeft = keys.KeyW = false;
    r.runEnds = !P.wall;
    sim(1);
    // a dodge throws the body into it: a lunge frame leaning that way, and a leaning body's feet stay on the deck
    place(5, 5, 0);
    P.dodgeT = MOVE.dodgeT;
    P.vy = 5;
    P.tpd = 1;
    const db = playerBody(),
      dc = clipOf();
    r.dodgePose = db.lean[1] > 0.25 && dc.under === 0 && dc.sink < 0.004;
    P.dodgeT = 0;
    TPV = false;
    sim(0.5);
    // the Slide perk alone gives a short moment of i-frames; Perfect dodge makes it longer
    SK.perk.slide = 1;
    applySkills();
    P.ifr = 0;
    emit("slide", {});
    r.slideOwn = Math.abs(P.ifr - ACRO.slideIfr) < 1e-6;
    // Perfect dodge: a slide gives i-frames; a bolt inside them slows time, a little less for you, and gives a moment
    // of i-frames to hit back in; then a cooldown
    SK.perk.timeslip = 1;
    applySkills();
    place(5, 5, 0);
    P.ifr = 0;
    P.dodgeCd = 1;
    emit("slide", {});
    r.slideIfr = P.ifr > 0.1;
    // the moves chain: a slide readies the dodge, a dodge readies the slide and the wall run
    P.slideCd = 1;
    ACR.ran = true;
    emit("dodge", {});
    r.chain = P.dodgeCd === 0 && P.slideCd === 0 && !ACR.ran;
    bolt();
    sim(0.1);
    r.safe = P.ifr > ACRO.slip.safe - 0.15; // the slow's i-frames, less the little game time gone since
    r.slow = SLOWMO.t > 0 && SLOWMO.src === "focus" && timeScale(0.3) < 0.6 && youTime() > 1.2;
    SLOWMO.t = 0;
    timeScale(0);
    sim(0.05);
    r.selfBack = stat("focusSelf", 0) === 0;
    P.ifr = 0.3;
    bolt();
    sim(0.1);
    r.cooldown = SLOWMO.t <= 0;
    // Reflex: guns come up quicker
    place(5, 5, 0);
    SK.stat.ref = 10;
    applySkills();
    // Reflex makes a dodge's i-frames longer: 0.4 s at 0, about 0.52 s at 10
    r.dodgeIfr = stat("dodgeIfr", MOVE.dodgeIfr) > 0.5 && MOVE.dodgeIfr === 0.4;
    P.gun = 0.35;
    S.armed = true;
    sim(0.1);
    r.swap = stat("swap", 0.33) < 0.2 && P.gun > 0.85;
    resetSkills();
    resetRoom(0);
    return r;
  });
  // ---- stats scale their own tree's moves (content/skills.js STATS): Reflex the dodge and the wall, Body the shield
  // and the ram, Endurance the bandage and the reserve, Nerve the false trail, Focus the room tag
  const scale = await ev(() => {
    const read = () => ({
      dodge: stat("dodgeCd", 1),
      run: stat("wallRunLen", 1),
      hang: stat("wallHold", 1),
      shield: stat("shieldHold", 1),
      ram: stat("ramDown", 1),
      patch: stat("patchHeal", 1),
      reserve: stat("reserveCost", 1),
      trace: stat("traceLen", 1),
      tag: stat("tagCd", 1),
    });
    resetSkills();
    const a = read();
    for (const st of STATS) while (learnSkill(st.id));
    const b = read(),
      near = (x, y) => Math.abs(x - y) < 1e-6;
    resetSkills();
    return {
      ok:
        near(b.dodge / a.dodge, 0.4) &&
        near(b.run, 1.5) &&
        near(b.hang, 1.5) &&
        near(b.shield, 1.5) &&
        near(b.ram, 1.5) &&
        near(b.patch, 1.5) &&
        near(b.reserve, 0.5) &&
        near(b.trace, 1.8) &&
        near(b.tag, 0.6),
      a,
      b,
    };
  });
  check("stats scale their moves: dodge cooldown 60% shorter at Reflex 10, wall run, shield, bandage, room tag", scale.ok, scale);
  check(
    "acrobatics: dodge cooldown and no slow, slide shot, slide reload, wall jumps, wall grab, wall run, perfect dodge, quick swap",
    Object.values(acro).every(Boolean),
    acro,
  );

  // ---- chests (18g): open one by E, take what's in it, store what you carry ----
  const chest = await ev(() => {
    const r = {};
    resetRoom(0);
    place(32, 29.4, Math.PI / 2);
    sim(0.05);
    r.prompt = $("prompt").textContent.includes("Supply chest");
    promptCB && promptCB();
    r.open = MENUO && SUIT_TAB === CHEST_TAB && $("menu").textContent.includes("Charge packs");
    const res0 = S.res,
      st0 = S.stims;
    SUIT_TABS[CHEST_TAB].all();
    renderSuit();
    r.took = S.res === res0 + 24 && S.stims === st0 + 1 && !levelChests()[1].length && $("menu").textContent.includes("Empty");
    SUIT_SEL[CHEST_TAB] = "y:stim";
    SUIT_TABS[CHEST_TAB].move();
    r.stored = S.stims === 0 && levelChests()[1].some(x => x.k === "stim" && x.n === st0 + 1);
    closeSuit();
    resetRoom(0);
    r.kept = levelChests()[1].length === 1; // a reset of the room leaves the chest as it was
    r.saved = JSON.parse(JSON.stringify(saveData())).parts.chests[LEVEL.id][1][0].n === st0 + 1;
    return r;
  });
  check(
    "chests: E opens one, take everything, store a stim, it stays through a reset and saves",
    Object.values(chest).every(Boolean),
    chest,
  );
  Object.assign(SMK, { chest });
};
