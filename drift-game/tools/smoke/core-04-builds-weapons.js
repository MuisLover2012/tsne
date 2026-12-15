// smoke checks, section "core", part 4 of 13: run by tools/smoke.js (node drift-game/tools/smoke.js --only core)
// SMK carries smoke.js's helpers and the names earlier parts of this section made; a part gives later parts what they use.
module.exports = async SMK => {
  const { b, opened, check, pg, ev, shot, sl, pb, one, pat } = SMK;
  // ---- builds: every playstyle starts with its own kit and gun ----
  const bds = await ev(() => {
    const out = {};
    for (const k of Object.keys(BUILDS)) {
      pickBuild(k);
      out[k] = [S.maxHp, MAGN(), S.res, S.armor, +stat("fireCd", 0.26).toFixed(2), Math.round(stat("pellets", 1))];
    }
    const btns = document.querySelectorAll("#builds .bld, #bBuild").length,
      guns = new Set(Object.keys(BUILDS).map(k => BUILDS[k].gun || "pistol")).size;
    pickBuild("none");
    return { out, btns, guns };
  });
  check(
    "ten builds plus base, each with its own kit; no build picker on the start screen or pause menu",
    Object.keys(bds.out).length === 11 &&
      bds.btns === 0 &&
      bds.guns === 8 &&
      bds.out.juggernaut[3] === "plate" &&
      bds.out.breacher[5] === 8 &&
      bds.out.rifleman[1] === 30 &&
      bds.out.marksman[1] === 5,
    bds,
  );
  // ---- weapons: five variants of every type, each one fires; features do what they say ----
  const wp = await ev(() => {
    const bt = {
      pistol: "none",
      cannon: "gunslinger",
      smg: "runGun",
      rifle: "rifleman",
      sniper: "marksman",
      scatter: "breacher",
      heavy: "juggernaut",
      smart: "implant",
    };
    let fired = 0;
    const fire = () => {
      P.gun = 1;
      P.low = 0;
      P.rel = 0;
      P.cd = 0;
      P.trig = false;
      mouseDown = true;
      document.pointerLockElement || (keys.KeyJ = true);
    };
    const stop = () => {
      mouseDown = false;
      keys.KeyJ = false;
    };
    for (const [t, b] of Object.entries(bt)) {
      wearBuild(b);
      for (let i = 0; i < 5; i++) {
        pickWeapon(i);
        ENEMIES = [];
        const m0 = S.mag;
        fire();
        sim(0.05);
        stop();
        sim(0.3);
        if (S.mag < m0) fired++;
      }
    }
    // a three-round burst from one pull
    wearBuild("none");
    pickWeapon(2);
    ENEMIES = [];
    const b0 = S.mag;
    fire();
    sim(0.02);
    stop();
    sim(0.4);
    const burst = b0 - S.mag;
    // splash: a round into the wall by a guard hurts him
    wearBuild("gunslinger");
    pickWeapon(3);
    const e = ENEMIES[0];
    ENEMIES = [e];
    e.duties = e.pat = null;
    place(18, 6, 0);
    e.x = 22.2;
    e.y = 6.6;
    const hp0 = e.hp;
    splashAt(22.3, 6.2, 0.5, null);
    const splash = hp0 - e.hp;
    // leech heals, self-loading refills
    wearBuild("implant");
    pickWeapon(2);
    S.hp = 50;
    healLeech(40);
    const leech = S.hp - 50;
    pickWeapon(3);
    ENEMIES = [];
    S.mag = 0;
    sim(2);
    const selfLoad = S.mag;
    wearBuild("none");
    pickWeapon(0);
    return { fired, burst, splash: Math.round(splash), leech, selfLoad };
  });
  check(
    "40 weapons all fire; a burst gun fires three per pull; splash, leech and self-loading work",
    wp.fired === 40 && wp.burst === 3 && wp.splash > 0 && wp.leech === 12 && wp.selfLoad >= 2,
    wp,
  );
  // third person: running, jumping and sliding each show their own body; the walk has eight frames
  const tpp = await ev(() => {
    TPV = true;
    const v = PVOX.armed,
      seen = new Set();
    for (let k = 0; k < 16; k++) seen.add(bodyPose(v, k / 8, true, false, 0).m);
    const run = bodyPose(v, 0, true, false, 0, "run").m,
      out = { walk: seen.size, run: run === v.ra, jump: bodyPose(v, 0, true, false, 0, "jump").m === v.jump };
    const sl = P.slide;
    P.slide = 0.3;
    out.slide = playerBody().m === v.slide;
    P.slide = sl;
    TPV = false;
    return out;
  });
  check("third-person run, jump and slide poses", tpp.walk >= 5 && tpp.run && tpp.jump && tpp.slide, JSON.stringify(tpp));
  // crouch walking steps through its own frames instead of sliding in the kneel pose
  const cw = await ev(() => {
    const v = PVOX.plain,
      seen = new Set();
    for (let k = 0; k < 16; k++) seen.add(bodyPose(v, k / 8, true, false, 1).m);
    return { frames: seen.size, kneel: seen.has(v.crouch), still: bodyPose(v, 0, false, false, 1).m === v.crouch };
  });
  check("crouch walking has its own stepping frames", cw.frames >= 4 && !cw.kneel && cw.still, JSON.stringify(cw));
  // third person: empty hands give a centred orbit camera and the body turns to where you walk; a gun gives the
  // shoulder view and a reticle at the screen centre
  const orb = await ev(() => {
    const g0 = P.gun,
      vx = P.vx,
      vy = P.vy;
    TPV = true;
    P.gun = 0;
    P.tps = 0;
    P.vx = -Math.sin(P.a) * 2;
    P.vy = Math.cos(P.a) * 2;
    for (let k = 0; k < 60; k++) shoulderCam();
    const turned = Math.abs(Math.sin(P.bodyA - P.a)) > 0.9,
      side = Math.abs((CX - P.x) * -Math.sin(P.a) + (CY - P.y) * Math.cos(P.a));
    P.gun = 1;
    for (let k = 0; k < 60; k++) shoulderCam();
    const faces = Math.abs(Math.sin(P.bodyA - P.a)) < 0.01;
    FB.fill(5);
    drawCrosshair(P.a, 1);
    const cross = FB[(H / 2) * W + W / 2] === 12;
    Object.assign(P, { gun: g0, vx, vy });
    TPV = false;
    return { turned, centred: side < 0.02, faces, cross };
  });
  check(
    "third person: orbit with empty hands, shoulder and reticle with a gun",
    orb.turned && orb.centred && orb.faces && orb.cross,
    JSON.stringify(orb),
  );
  // all 40 gun models really differ in shape
  const ar = await ev(() => {
    const shapes = new Set();
    for (const t of Object.keys(WVARS))
      for (let i = 0; i < 5; i++) {
        const m = gunModel(LOOK, WVARS[t][i].supp ? 1 : 0, t, WVARS[t][i].glow, gunLook(t, i));
        let n = 0;
        for (const v of m.g) if (v !== 255) n++;
        shapes.add(t + ":" + n);
      }
    return { shapes: shapes.size };
  });
  check("all 40 gun models have their own shape", ar.shapes === 40, ar);
  // a gunshot turns the whole room; armour charges back; stims heal over time; guards can drop stims
  const hl = await ev(() => {
    resetRoom(SETUP_START);
    S.supp = 0;
    const [sx, sy] = [ENEMIES[0].x, ENEMIES[0].y + 0.5], // a shot fired among the seven
      far = ENEMIES.filter(e => Math.hypot(e.x - sx, e.y - sy) < FIGHT.gun);
    for (const e of far) e.fa = Math.atan2(e.y - sy, e.x - sx); // all facing away
    stealthNoise(sx, sy, FIGHT.gun, false);
    const turned = far.filter(e => e.aggro || Math.cos(e.fa - Math.atan2(sy - e.y, sx - e.x)) > 0.9).length;
    resetRoom(0);
    ENEMIES = [];
    // stamina: a long sprint runs it dry and leaves you winded; standing still fills it back
    keys.ShiftLeft = keys.KeyW = true;
    let ran = 0;
    const [x0, y0] = [P.x, P.y];
    for (let i = 0; i < 1200 && !P.winded; i++) {
      [P.x, P.y] = [x0, y0]; // back to the start each step: never reach a wall
      sim(1 / 60);
      if (P.run) ran += 1 / 60;
    }
    sim(0.5);
    const winded = P.winded && !P.run;
    keys.ShiftLeft = keys.KeyW = false;
    sim(6);
    const charged = winded && Math.abs(ran - MOVE.sprint) < 0.3 && P.stam === 1 && !P.winded;
    resetRoom(0);
    ENEMIES = [];
    S.hp = 40;
    const st0 = S.stims;
    useStim();
    const hp1 = S.hp;
    sim(2);
    const e = { x: P.x + 3, y: P.y, dead: true };
    ENEMIES = [e];
    for (let i = 0; i < 40; i++) emit("kill", { who: e, how: "shot" });
    return {
      turned,
      heard: far.length,
      charged,
      used: st0 - S.stims,
      hp1,
      hp2: Math.round(S.hp),
      drops: e.loot.find(l => l.k === "stim").n, // on the body, to search (18e)
    };
  });
  check(
    "an unsilenced shot turns everyone in earshot; sprinting uses stamina; a stim heals over time; guards drop stims",
    hl.turned === hl.heard && hl.heard > 3 && hl.charged && hl.used === 1 && hl.hp1 < 45 && hl.hp2 >= 79 && hl.drops > 3,
    hl,
  );
  // guards pass it on: a shout brings a partner close by, not one far off; a guard sees you from the corner of its eye
  const sh = await ev(() => {
    resetRoom(SETUP_START);
    const hears = (o, a) => Math.hypot(o.x - a.x, o.y - a.y) < (los(o.x, o.y, a.x, a.y) ? SHOUT.r : SHOUT.r * SHOUT.wall),
      a = ENEMIES.reduce((b, e) =>
        ENEMIES.filter(o => o !== e && hears(o, e)).length > ENEMIES.filter(o => o !== b && hears(o, b)).length ? e : b,
      ),
      rest = ENEMIES.filter(o => o !== a),
      near = rest.filter(o => hears(o, a)),
      far = rest.filter(o => Math.hypot(o.x - a.x, o.y - a.y) > SHOUT.r + 1);
    spotted(a);
    const out = {
      near: near.length,
      nearOn: near.filter(o => o.aggro || o.sus >= 0.9).length,
      far: far.length,
      farCalm: far.filter(o => !o.aggro && (o.sus || 0) < 0.5).length,
    };
    resetRoom(0);
    const e = ENEMIES[0];
    ENEMIES = [e];
    e.pat = null;
    e.duties = null;
    place(e.x + 2, e.y, 0);
    e.fa = e.fa0 = Math.atan2(P.y - e.y, P.x - e.x) + 1.7; // you're off to its side, past the cone
    e.sus = 0;
    sim(0.5);
    out.side = +e.sus.toFixed(2);
    return out;
  });
  check(
    "a shout brings guards close by but not far ones; a guard sees you from the corner of its eye",
    sh.near > 0 && sh.nearOn === sh.near && sh.farCalm === sh.far && sh.side > 0,
    sh,
  );
  // each gun kicks its own way; rail rounds go through guards; arc rounds jump to the next guard
  const kk = await ev(() => {
    const bt = { pistol: "none", smg: "runGun", rifle: "rifleman", sniper: "marksman", heavy: "juggernaut" },
      out = {};
    const rnd = Math.random;
    Math.random = () => 0.5; // the same kick every time, so only the pattern counts
    for (const [t, b] of Object.entries(bt)) {
      wearBuild(b);
      pickWeapon(0);
      S.mag = 99;
      P.ads = 0;
      P.cr = 0;
      P.pitch = 0;
      P.rk = 0;
      P.a = 0;
      P.lastShot = -9;
      const ups = [];
      for (let i = 0; i < 8; i++) {
        const p0 = P.pitch;
        P.cd = 0.08;
        fireKick();
        ups.push(P.pitch - p0);
        TIME += 0.08;
      }
      out[t] = { first: +ups[0].toFixed(1), last: +ups[7].toFixed(1), side: +P.a.toFixed(3) };
    }
    Math.random = rnd;
    wearBuild("marksman");
    pickWeapon(2); // Rail lance
    resetRoom(SETUP_START);
    const [a, b2, c] = ENEMIES;
    b2.x = a.x + 1.2;
    b2.y = a.y + 0.05;
    c.x = a.x - 1.2;
    c.y = a.y;
    out.los = [los(a.x, a.y, b2.x, b2.y), los(a.x, a.y, c.x, c.y)];
    const hb = b2.hp;
    emit("shot", { x: a.x - 2, y: a.y, hit: "enemy", who: a, ax: a.x - 2, ay: a.y, bx: a.x, by: a.y });
    out.pierced = b2.hp < hb;
    wearBuild("implant");
    pickWeapon(4); // Arc burst (this resets the room)
    const [a2, , c2] = ENEMIES;
    c2.x = a2.x - 1.2;
    c2.y = a2.y;
    const hc = c2.hp;
    emit("shot", { x: a2.x - 2, y: a2.y, hit: "enemy", who: a2, ax: a2.x - 2, ay: a2.y, bx: a2.x, by: a2.y });
    out.arced = c2.hp < hc;
    wearBuild("none");
    pickWeapon(0);
    return out;
  });
  check(
    "recoil: each gun its own pattern (a rifle climbs, a long rifle jumps, a compact gun stays low); rail rounds pierce; arc rounds jump",
    kk.rifle.last > kk.rifle.first * 1.5 &&
      kk.sniper.first > kk.smg.first * 5 &&
      kk.heavy.last > kk.heavy.first * 1.5 &&
      Math.abs(kk.rifle.side) > 0.01 &&
      kk.pierced &&
      kk.arced,
    kk,
  );
  // guards in a fight step side to side at a walk, stand a moment at each spot, and turn to run for cover
  const gm = await ev(() => {
    resetRoom(0);
    S.hp = S.maxHp = 9999;
    const g = ENEMIES[0];
    ENEMIES = [g];
    g.pat = null;
    g.duties = null;
    place(g.x + 3.5, g.y, Math.PI);
    spotted(g);
    let fast = 0,
      still = 0,
      n = 0,
      dodges = 0;
    sim(6, () => {
      for (const e of ENEMIES) {
        if (e.dead || e.st !== "fight" || !e.saw) continue;
        const v = Math.hypot(e.vx || 0, e.vy || 0);
        n++;
        if (e.dodgeT > 0 && !e.dodging) dodges++;
        e.dodging = e.dodgeT > 0;
        if (v > AI.strafe * 1.15 && !(e.dodgeT > -0.5)) fast++; // a dodge out of your sights is quick on purpose
        if (v < 0.1) still++;
      }
    });
    S.maxHp = 100;
    S.hp = 100;
    return { n, fast, still, dodges };
  });
  check("guards side-step at a walk and stand to fight", gm.n > 50 && gm.fast / gm.n < 0.05 && gm.still / gm.n > 0.08, gm); // keep your aim on a fighting guard and it steps out of the line (every time: you track it, so it can't sit still)
  const sights = await ev(() => {
    resetRoom(SETUP_START);
    const g = ENEMIES[0];
    ENEMIES = [g];
    Object.assign(g, { pat: null, duties: null, dodgeCd: 0 });
    place(g.x + 3.5, g.y, Math.PI);
    spotted(g);
    S.hp = S.maxHp = 9999;
    let dodged = false,
      moved = 0;
    const x0 = g.x,
      y0 = g.y;
    sim(2, () => {
      P.a = Math.atan2(g.y - P.y, g.x - P.x); // your aim stays on it
      if (g.dodgeT > 0) dodged = true;
      moved = Math.max(moved, Math.hypot(g.x - x0, g.y - y0));
    });
    S.maxHp = S.hp = 100;
    return { dodged, moved: +moved.toFixed(2), st: g.st };
  });
  check("a guard you keep in your sights dodges out of the line", sights.dodged && sights.moved > 0.5, sights);

  // a sidearm to swap to, each gun keeping its magazine; the pad moves round a menu and presses buttons
  const sw = await ev(() => {
    wearBuild("rifleman");
    resetRoom(0);
    S.mag = 7;
    const main = weaponNow().t;
    swapWeapon();
    const side = weaponNow().t,
      sideMag = S.mag;
    S.mag = 3;
    swapWeapon();
    const back = [weaponNow().t, S.mag];
    swapWeapon();
    const keep = S.mag;
    swapWeapon(0);
    // the pause menu with a pad
    togglePause(true);
    const btns = [...document.querySelectorAll("#pause button")];
    PAD.pb = [];
    PAD.b = [];
    padMenu(openMenu(), 0, 0, 0.016); // focus the first
    PAD.b[13] = true; // d-pad down (the pause menu is a column)
    padMenu(openMenu(), 0, 0, 0.016);
    const moved = btns.indexOf(document.querySelector(".padfocus"));
    PAD.pb = PAD.b;
    PAD.b = [];
    PAD.b[1] = true; // B: back out
    padMenu(openMenu(), 0, 0, 0.016);
    PAD.b = PAD.pb = [];
    wearBuild("none");
    pickWeapon(0);
    return { main, side, sideMag, back, keep, moved, closed: !PAUSEO };
  });
  check(
    "swap to a sidearm and back, each keeping its magazine; a pad moves round a menu and backs out",
    sw.main === "rifle" && sw.side === "pistol" && sw.back.join() === "rifle,7" && sw.keep === 3 && sw.moved === 1 && sw.closed,
    sw,
  );
  // pad: clicking the left stick switches to third person, View opens the suit menu
  const pv = await ev(() => {
    const real = navigator.getGamepads,
      btn = [],
      ax = [0, 0, 0, 0];
    navigator.getGamepads = () => [
      {
        connected: true,
        mapping: "standard",
        axes: ax,
        buttons: [...Array(17)].map((_, i) => ({ pressed: !!btn[i], value: btn[i] ? 1 : 0 })),
      },
    ];
    const tp0 = TPV;
    pollPad(0.016);
    btn[14] = true; // d-pad left, tapped: third person
    pollPad(0.016);
    btn[14] = false;
    pollPad(0.016);
    const third = TPV !== tp0;
    ax[1] = -0.5; // walking, then a left stick click: sprint, until the stick is let go
    pollPad(0.016);
    btn[10] = true;
    pollPad(0.016);
    btn[10] = false;
    pollPad(0.016);
    const sprint = !!keys.ShiftLeft;
    ax[1] = -1; // the stick pushed all the way no longer sprints by itself
    pollPad(0.016);
    ax[1] = 0;
    pollPad(0.016);
    const stop = !keys.ShiftLeft;
    ax[1] = -1;
    pollPad(0.016);
    const noAuto = !keys.ShiftLeft;
    ax[1] = 0;
    pollPad(0.016);
    btn[8] = true;
    pollPad(0.016);
    const suit = MENUO;
    btn[8] = false;
    pollPad(0.016);
    const rest = $("menu").querySelector(".padfocus")?.classList.contains("mid");
    ax[1] = -1; // stick up: Skills lights, nothing opens yet
    pollPad(0.016);
    const up = $("menu").querySelector(".padfocus")?.classList.contains("up") && SUIT_TAB === -1;
    btn[0] = true; // A opens it
    pollPad(0.016);
    const opened = SUIT_TAB === 2;
    btn[0] = false;
    ax[1] = 0;
    pollPad(0.016);
    const s0 = pickedOf(skillIds()); // on a screen: d-pad down picks the next entry, B goes back to the wheel
    btn[13] = true;
    pollPad(0.016);
    btn[13] = false;
    pollPad(0.016);
    const list = pickedOf(skillIds()) !== s0 && !!$("menu").querySelector(".sHint .pg");
    btn[1] = true;
    pollPad(0.016);
    btn[1] = false;
    const back = MENUO && SUIT_TAB === -1;
    closeSuit();
    // View opens it on a spacewalk and at the helm too
    const space = ["eva", "ship"].every(m => {
      const m0 = MODE;
      MODE = m;
      pollPad(0.016);
      btn[8] = true;
      pollPad(0.016);
      btn[8] = false;
      const ok = MENUO;
      closeSuit();
      pollPad(0.016);
      MODE = m0;
      return ok;
    });
    navigator.getGamepads = real;
    if (TPV !== tp0) toggleView();
    PAD.b = PAD.pb = [];
    return { third, sprint, stop, noAuto, suit, rest, up, opened, list, back, space };
  });
  check(
    "pad: d-pad left is third person, left stick click sprints, View opens the suit menu (walking, spacewalk, helm); the wheel follows the stick, A opens, d-pad walks the list, B back",
    Object.values(pv).every(Boolean),
    pv,
  );
  Object.assign(SMK, { sh, sw });
};
