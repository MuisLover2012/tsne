// smoke checks, section "core", part 1 of 13: run by tools/smoke.js (node drift-game/tools/smoke.js --only core)
// SMK carries smoke.js's helpers and the names earlier parts of this section made; a part gives later parts what they use.
module.exports = async SMK => {
  const { path, clipOf, heldOverlap, handGaps, URL, SHOTS, ctx, errs, check } = SMK;
  const cc = await ctx(1280, 720);
  const pg = await cc.newPage();
  pg.on("pageerror", e => errs.push(e.message + " " + (e.stack || "").split("\n")[1]));
  const ev = (f, a) => pg.evaluate(f, a);
  const shot = async n => {
    if (!SHOTS) return;
    await ev(() => {
      renderWalk();
      stealthIcons();
      updHud(0);
      present();
    });
    await pg.screenshot({ path: "/tmp/core-" + n + ".png" });
  };
  await pg.goto(URL);
  await pg.waitForTimeout(800);
  await pg.evaluate(`window.clipOf = ${clipOf}; window.heldOverlap = ${heldOverlap}; window.handGaps = ${handGaps}`);
  // helpers inside the page: sim(seconds, fn) steps the game at 60 fps, calling fn(t) first each step (to hold keys)
  await ev(() => {
    window.sim = (sec, fn) => {
      for (let i = 0; i < sec * 60; i++) {
        // the game makes small canvases as it goes: their memory is native and the garbage collector does not see it grow, so a long
        // run piles up gigabytes. Collect once a second of game time (only in a run of a second or more)
        if (i % 60 === 59 && window.gc) gc();
        TIME += 1 / 60;
        FDT = 1 / 60;
        if (fn && fn(i / 60) === false) break;
        updWalk(1 / 60);
        mdx = mdy = 0;
      }
    };
    window.place = (x, y, a) => {
      P.x = x;
      P.y = y;
      P.a = a;
      P.vx = P.vy = 0;
    };

    wearBuild("none"); // checks use the base numbers; the build has its own check
    KC.off = true; // no killcams slowing other checks down; the killcam has its own check
  });
  check(
    "starts in the training room",
    await ev(() => MODE === "walk" && CUR.id === "training" && ENEMIES.length === 7 && !HOSTILE && S.armed),
  );
  check("footsteps have no low drone: they pass a high-pass", await ev(() => STEP_HP >= 100 && typeof highCut === "function"));
  check(
    "no start card; Start over puts you back at level 1 with unlimited points; Learn everything learns it all",
    await ev(() => {
      SK.lv = 5;
      SK.free = false;
      learnSkill("ref");
      startOver();
      const fresh = !document.getElementById("clickplay") && SK.lv === 1 && SK.free && !Object.keys(SK.stat).length;
      learnAll(); // test mode's "Learn everything": every stat at 10, every perk at its top
      const all = STATS.every(s => SK.stat[s.id] === 10) && TREES.every(T => T.k.every(k => rankOf(k.id) === k.max));
      resetSkills();
      return fresh && all;
    }),
  );
  check("the deck has high ceilings", await ev(() => CUR.ceil > 1.3));
  check(
    "levels are data: the deck is built from its file in content/levels",
    await ev(() => LEVEL === LEVELS.training && MW === LEVEL.w && MAP.length === LEVEL.h && SETUPS === LEVEL.setups),
  );
  await shot("start");
  // ---- moving ----
  const mv = await ev(() => {
    place(2.5, 5.5, 0);
    const r = {};
    keys.KeyW = true;
    sim(0.1);
    r.early = P.spd; // still speeding up
    sim(0.5);
    r.walk = P.spd;
    keys.ShiftLeft = true;
    sim(0.6);
    r.run = P.spd;
    keys.ShiftLeft = false;
    keys.KeyW = false;
    sim(0.25);
    r.stop = P.spd;
    keys.KeyC = true;
    keys.KeyW = true;
    sim(0.6);
    r.crouch = P.spd;
    r.eye = P.cr;
    keys.KeyC = keys.KeyW = false;
    sim(0.5);
    r.stand = P.cr;
    return r;
  });
  check("accelerates instead of snapping", mv.early > 0.3 && mv.early < 2, mv);
  check("walk speed", Math.abs(mv.walk - 2.1) < 0.15);
  check("sprint is faster", mv.run > 3.3);
  check("stops quickly when you let go", mv.stop < 0.3);
  check("crouch is slower and lower", mv.crouch < 1.2 && mv.eye > 0.9 && mv.stand < 0.1);
  // you start from zero: full health, no dodge, slide, wall jumps or killcams, clumsy hands; perks give them back
  const zero = await ev(() => {
    resetRoom();
    const hp = S.maxHp;
    place(4.5, 5.5, 0);
    sim(0.3);
    P.dodgeReq = [0, 1];
    sim(0.25);
    const noDodge = Math.abs(P.y - 5.5) < 0.05;
    place(1.6, 5.5, 0);
    keys.KeyW = keys.ShiftLeft = true;
    sim(0.7);
    keys.KeyC = true;
    sim(1 / 60);
    const noSlide = !(P.slide > 0);
    keys.KeyW = keys.ShiftLeft = keys.KeyC = false;
    sim(1);
    const locked = stat("wallJumps", MOVE.wallJumps) === 0 && stat("airDodges", 1) === 0 && stat("killcamChance", 0) === 0;
    const clumsy = stat("aimSpeed", 10) < 10 && stat("recoil", 1) > 1 && stat("reload", 1.25) > 1.25;
    learnSkill("ref"); // the root needs a point in its stat
    learnSkill("bullet");
    const dodgeBack = stat("dodges", 1) >= 1;
    resetSkills();
    dropMods("start"); // the checks below try every move: they play a seasoned drifter
    resetRoom();
    return { hp, noDodge, noSlide, locked, clumsy, dodgeBack, hpAfter: S.maxHp };
  });
  check(
    "you start from zero: 100 health, no dodge, slide, wall jumps or killcams, clumsy hands; Dodge gives the dodge",
    zero.hp === 100 && zero.noDodge && zero.noSlide && zero.locked && zero.clumsy && zero.dodgeBack && zero.hpAfter === 100,
    zero,
  );
  const sl = await ev(() => {
    place(1.6, 5.5, 0);
    keys.KeyW = keys.ShiftLeft = true;
    sim(0.7);
    const before = P.spd;
    keys.KeyC = true;
    sim(1 / 60);
    const slide = P.slide > 0,
      boost = P.spd;
    sim(0.3);
    const low = P.cr;
    keys.KeyW = keys.ShiftLeft = keys.KeyC = false;
    sim(1);
    return { before, slide, boost, low, after: P.cr };
  });
  check("crouch while sprinting slides", sl.slide && sl.boost > sl.before && sl.low > 0.8, sl);
  const dg = await ev(() => {
    place(4.5, 5.5, 0);
    sim(0.6);
    P.dodgeReq = [0, 1];
    sim(0.25);
    const y1 = P.y;
    P.dodgeReq = [0, 1];
    sim(1 / 60);
    const again = P.dodgeT > 0 && P.dodgeCd > 0.6;
    return { moved: y1 - 5.5, again };
  });
  check("dodge moves you sideways fast, with a cooldown", dg.moved > 0.7 && !dg.again, dg);
  // ---- jumping ----
  const jp = await ev(() => {
    resetRoom(0);
    ENEMIES = [];
    place(2.2, 5.5, 0);
    keys.KeyW = keys.ShiftLeft = true;
    sim(0.6);
    const x0 = P.x;
    tryJump();
    let top = 0,
      air = 0,
      again = false,
      pressed = false;
    sim(1, () => {
      top = Math.max(top, P.jz);
      if (P.jz > 0) air += 1 / 60;
      if (P.jz > 0.2 && P.jv > 0 && !pressed) {
        pressed = true;
        tryJump(); // no jumping again in mid-air (it's remembered only for a moment, long gone by landing)
        again = P.jv > 2;
      }
      if (P.jz <= 0 && air > 0) return false;
    });
    const dist = P.x - x0,
      dip = P.dip,
      thud = P.landT > 0;
    keys.KeyW = keys.ShiftLeft = false;
    return { top: +top.toFixed(2), air: +air.toFixed(2), dist: +dist.toFixed(2), dip: +dip.toFixed(2), thud, again };
  });
  check("jump: up and down, carrying your run, no double jump", jp.top > 0.35 && jp.air > 0.45 && jp.dist > 1.5 && !jp.again, jp);
  check("landing dips the view and makes a thud", jp.dip > 0.3 && jp.thud);
  // ---- feel: buffering, camera kicks, gun inertia, hit-stop ----
  const fe = await ev(() => {
    resetRoom(0);
    ENEMIES = [];
    place(3, 5.5, 0);
    sim(0.3);
    tryJump();
    // press jump again just before landing: you go straight back up
    let early = false,
      bounced = false,
      landed = 0;
    sim(1.2, () => {
      if (!early && P.jv < 0 && P.jz < 0.08) {
        early = true;
        tryJump();
      }
      if (early && P.jz === 0) landed++;
      if (early && P.jv > 2 && landed < 3) bounced = true;
    });
    keys.KeyW = keys.ShiftLeft = true;
    sim(0.8);
    const runFov = P.fov;
    keys.KeyW = keys.ShiftLeft = false;
    keys.KeyX = true;
    sim(0.5);
    const leanRoll = P.roll;
    keys.KeyX = false;
    sim(1);
    mdx = 120;
    sim(1 / 60);
    const gunLag = Math.abs(P.gx);
    sim(1);
    return {
      bounced,
      runFov: +runFov.toFixed(2),
      leanRoll: +leanRoll.toFixed(1),
      gunLag: +gunLag.toFixed(4),
      settled: Math.abs(P.gx) < 0.002,
    };
  });
  check("a jump pressed just before landing still happens", fe.bounced, fe);
  check("sprinting widens the view; leaning tilts it", fe.runFov < 0.96 && fe.leanRoll > 3);
  check("the gun lags a fast turn, then settles", fe.gunLag > 0.004 && fe.settled);
  // ---- collision ----
  const col = await ev(() => {
    // straight into the west wall: stop at your radius from it
    let wy = 2.5;
    while (propAt(1.6, wy, 0.45) && wy < 8.5) wy += 0.25; // a stretch of west wall with nothing hung on it
    place(2.5, wy, Math.PI);
    keys.KeyW = true;
    sim(1.5);
    const stopX = P.x;
    // diagonally into the north wall: slide along it, not stick
    place(3.5, 1.6, -Math.PI / 2 + 0.6);
    sim(1);
    const slideX = P.x - 3.5,
      wallY = P.y;
    keys.KeyW = false;
    // run into the corner by the console and the crate: never inside anything
    let inside = 0;
    place(2.5, 2.5, -2.4);
    keys.KeyW = keys.ShiftLeft = true;
    sim(1.5, () => {
      if (solid(P.x, P.y) || propAt(P.x, P.y, 0.15)) inside++;
    });
    keys.KeyW = keys.ShiftLeft = false;
    return { stopX, slideX, wallY, inside };
  });
  check("walls stop you at your radius", Math.abs(col.stopX - 1.22) < 0.03, col);
  check("you slide along walls", col.slideX > 0.6 && col.wallY > 1.2 && col.wallY < 1.25);
  check("never inside walls or props", col.inside === 0);
  // ---- vault and lean ----
  const vt = await ev(() => {
    resetRoom(0);
    ENEMIES = [];
    place(15.2, 8.85, Math.PI / 2); // facing the low crate wall
    sim(0.05);
    const can = !!vaultSpot();
    startVault(vaultSpot());
    let inside = 0;
    sim(0.7, () => {
      if (!P.vault && propAt(P.x, P.y, 0.15)) inside++;
    });
    const over = P.y;
    place(20.5, 3.05, -Math.PI / 2); // facing a head-high stack
    sim(0.05);
    return { can, over, inside, tall: !!vaultSpot() };
  });
  check("vault over low cover", vt.can && vt.over > 10 && vt.inside === 0, vt);
  check("no vaulting over tall cover", !vt.tall);
  const ln = await ev(() => {
    place(4.5, 5.5, 0);
    keys.KeyX = true;
    sim(0.5);
    const open = P.leanOff;
    place(8.7, 7.5, -Math.PI / 2); // a wall just to your right
    sim(0.5);
    const wall = P.leanOff,
      eyeIn = solid(P.ex, P.ey);
    keys.KeyX = false;
    sim(0.5);
    return { open: +open.toFixed(2), wall: +wall.toFixed(2), eyeIn, back: +P.leanOff.toFixed(2) };
  });
  check("lean moves your eye out, never into a wall", ln.open > 0.3 && ln.wall < 0.2 && !ln.eyeIn && ln.back < 0.02, ln);
  // ---- the noise-maker and the lamps ----
  const dc = await ev(() => {
    resetRoom(0);
    const e = ENEMIES[0];
    e.pat = null;
    e.x = e.hx = 21.5;
    e.y = e.hy = 6;
    e.fa = e.fa0 = 0; // facing away
    place(15.5, 6, 0);
    P.crT = true; // crouched: guards see further now, and this check is about the noise, not being seen
    P.cr = 1;
    throwDecoy();
    let landed = null;
    sim(1.5, () => {
      if (!landed && e.inv) landed = e.inv.slice();
    });
    return { left: S.decoys, landed, aggro: !!e.aggro, far: landed && Math.hypot(landed[0] - P.x, landed[1] - P.y) };
  });
  check("a thrown noise-maker draws a guard to where it lands", dc.left === 2 && !!dc.landed && !dc.aggro && dc.far > 1, dc);
  const lp = await ev(() => {
    resetRoom(0);
    ENEMIES = [];
    const before = lmAt(16.5, 4.5);
    place(16.5, 5.8, -Math.PI / 2); // a step back from under it: the view tips up to 95 at most
    P.pitch = 95;
    sim(0.05);
    renderWalk();
    P.sp = 0;
    P.cd = 0;
    shootWalk();
    const off = LAMPS.filter(l => l.off).length,
      after = lmAt(16.5, 4.5);
    resetRoom(0);
    return { off, before: +before.toFixed(2), after: +after.toFixed(2), back: LAMPS.every(l => !l.off) };
  });
  check("shoot a lamp out: that pool of light goes dark", lp.off === 1 && lp.after < lp.before - 0.1, lp);
  check("the console brings the lamps back", lp.back);
  Object.assign(SMK, { cc, pg, ev, shot, mv, zero, sl, dg, dc });
};
