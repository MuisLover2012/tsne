// smoke checks, section "core", part 5 of 13: run by tools/smoke.js (node drift-game/tools/smoke.js --only core)
// SMK carries smoke.js's helpers and the names earlier parts of this section made; a part gives later parts what they use.
module.exports = async SMK => {
  const { b, check, ev, shot, one, pat, sp, sw } = SMK;
  // ---- bodies, callouts, going down ----
  const bd = await ev(() => {
    resetRoom(0);
    const e = ENEMIES[0];
    e.pat = null;
    e.x = e.hx = 21.5;
    e.y = e.hy = 6;
    e.fa = e.fa0 = 0;
    place(20.6, 6, 0);
    sim(0.05);
    addMod("test", "takedowns", { add: 1 }); // Quick takedown (15f): it lands at once
    keys.KeyQ = true; // takedown from behind
    sim(TAKEDOWN_HOLD + 0.1);
    keys.KeyQ = false;
    dropMods("test");
    sim(1); // the body settles
    place(e.x - 0.7, e.y, 0);
    sim(0.05);
    const x0 = e.x;
    const can = dragTarget() === e;
    toggleDrag(e);
    P.a = Math.PI;
    keys.KeyW = true;
    sim(1.5);
    keys.KeyW = false;
    const moved = x0 - e.x,
      gap = Math.hypot(e.x - P.x, e.y - P.y),
      slow = P.spd < 1.1;
    toggleDrag();
    return { can, moved: +moved.toFixed(2), gap: +gap.toFixed(2), slow, free: !P.drag };
  });
  check("drag a body out of sight, slowly", bd.can && bd.moved > 1 && bd.gap < 1 && bd.slow && bd.free, bd);
  check(
    "guards call out what they're doing",
    await ev(() => {
      resetRoom(0);
      const e = ENEMIES[0];
      place(17.5, 6.5, 0);
      spotted(e);
      return e.bark && e.bark.length > 3;
    }),
  );
  const dn = await ev(() => {
    resetRoom(0);
    ENEMIES = [];
    place(4.5, 5.5, 0);
    S.hp = 1;
    BOLTS.push({ x: 4.5, y: 5.5, z: EYE - 0.2, vx: 0.01, vy: 0, vz: 0, sx: 6, sy: 5.5 });
    sim(0.1);
    const down = P.down > 0;
    let lowest = 9;
    for (let i = 0; i < 60; i++) {
      sim(1 / 60);
      renderWalk();
      lowest = Math.min(lowest, CHt);
    }
    sim(1.2);
    return { down, lowest: +lowest.toFixed(2), reset: P.down <= 0 && S.hp === S.maxHp };
  });
  check("going down: the view sinks, then the room resets", dn.down && dn.lowest < 0.3 && dn.reset, dn);
  // ---- dynamic lights ----
  const dl = await ev(() => {
    resetRoom(0);
    const e = ENEMIES[0];
    e.pat = null;
    e.x = e.hx = 25.5;
    e.y = e.hy = 8.5;
    e.fa = e.fa0 = Math.PI;
    place(22.5, 8.5, 0); // three cells into its torch beam, in a dark patch
    sim(0.1);
    const inBeam = P.vis;
    e.fa = e.fa0 = 0; // it turns away
    sim(0.1);
    const outBeam = P.vis;
    // the gallery searchlight moves; the yard lamps black out and come back
    const sw = DLIGHTS.find(l => l.k === "sweep"),
      xs = [];
    const cyc = DLIGHTS.find(l => l.k === "cycle"),
      lv = new Set();
    place(16.5, 24.5, 0);
    sim(12, () => {
      xs.push(sw.x);
      lv.add(cyc.lv > 0.5 ? "on" : "off");
    });
    const alarmOff = DLIGHTS.filter(l => l.k === "alarm").every(l => !l.lv);
    stealthAlert("test");
    sim(0.3);
    const alarmOn = DLIGHTS.some(l => l.k === "alarm" && l.lv > 0.5);
    return {
      inBeam: +inBeam.toFixed(2),
      outBeam: +outBeam.toFixed(2),
      sweep: +(Math.max(...xs) - Math.min(...xs)).toFixed(1),
      cycle: [...lv],
      alarmOff,
      alarmOn,
    };
  });
  check("a guard's torch lights you up", dl.inBeam > dl.outBeam + 0.25, dl);
  check("the searchlight sweeps the gallery", dl.sweep > 8);
  check("the yard lamps black out and come back", dl.cycle.length === 2);
  check("alarm beacons flash only once the alarm is up", dl.alarmOff && dl.alarmOn);
  const big = await ev(() => {
    resetRoom(4);
    let maxStuck = 0,
      inside = 0;
    sim(20, () => {
      for (const e of ENEMIES) {
        if (e.dead) continue;
        maxStuck = Math.max(maxStuck, e.stuck || 0);
        if (solid(e.x, e.y) || propAt(e.x, e.y, 0.1)) inside++;
      }
    });
    return { n: ENEMIES.length, maxStuck: +maxStuck.toFixed(2), inside, name: SETUPS[4].name };
  });
  check("eight guards patrol the whole deck without sticking", big.n === 8 && big.maxStuck < 0.6 && big.inside === 0, big);
  // ---- the ranged stealth build: sneak shots, armour, quiet shots ----
  const sn = await ev(() => {
    WPICK.pistol = 1; // Hush-7, the suppressed sidearm
    wearWeapon();
    resetRoom(1);
    const [vel, rook] = ENEMIES;
    for (const e of ENEMIES) e.duties = e.pat = null;
    vel.x = vel.hx = 14.5;
    vel.y = vel.hy = 5;
    vel.fa = vel.fa0 = Math.PI; // far off, facing away
    rook.x = rook.hx = 26;
    rook.y = rook.hy = 8;
    rook.fa = rook.fa0 = 0;
    place(22, 8, 0);
    P.pitch = -6;
    sim(0.1);
    renderWalk();
    P.sp = 0;
    P.cd = 0;
    shootWalk();
    sim(0.3); // before the hurt guard shoots back (his gunfire carries, 13b FIGHT)
    const farQuiet = +vel.sus.toFixed(2);
    sim(1.7);
    return {
      oneShot: rook.dead,
      hp: Math.round(rook.hp),
      farQuiet,
      awareBody: +shotDamage(rook, false, false).toFixed(0),
      sneakBody: +shotDamage(rook, false, true).toFixed(0),
      restore: ((WPICK.pistol = 0), wearWeapon()),
    };
  });
  check(
    "a silenced sneak shot hits hard (2x) but doesn't kill outright",
    !sn.oneShot && sn.hp < 80 && Math.abs(sn.sneakBody - 2 * sn.awareBody) <= 1,
    sn,
  );
  check("a silenced shot doesn't alert a guard far off", sn.farQuiet < 0.05);
  const hv = await ev(() => {
    resetRoom(3);
    const b = ENEMIES.find(e => e.heavy);
    ENEMIES = [b];
    b.pat = null;
    b.x = b.hx = 22;
    b.y = b.hy = 24;
    b.fa = b.fa0 = 0;
    place(18, 24, 0);
    P.pitch = -6;
    sim(0.1);
    renderWalk();
    P.sp = 0;
    P.cd = 0;
    shootWalk();
    sim(0.1);
    return {
      alive: !b.dead,
      hp: Math.round(b.hp),
      sneakHead: Math.round(shotDamage(b, true, true)),
      searching: !!b.inv || b.aggro,
    };
  });
  check(
    "even a sneak headshot leaves a trooper standing (helmets)",
    await ev(() => {
      resetRoom(0);
      const e = ENEMIES[0];
      return shotDamage(e, true, true) < e.hp && shotDamage(e, true, false) * 3 >= e.hp;
    }),
  );
  check("a heavy's armour holds against a sneak shot", hv.alive && hv.hp < 230 && hv.sneakHead < 230 && hv.searching, hv);
  const qs = await ev(() => {
    resetRoom(0);
    const e = ENEMIES[0];
    e.pat = null;
    e.x = e.hx = 21.5;
    e.y = e.hy = 6;
    e.fa = e.fa0 = 0;
    place(19.6, 6, 0); // two cells behind it, in its plain view if it turned
    stealthNoise(P.x, P.y, 2.2, true);
    return { inv: !!e.inv, aggro: !!e.aggro };
  });
  check("a silenced shot up close: heard, checked out, but you're not spotted", qs.inv && !qs.aggro, qs);
  // ---- duties, focus, the radio ----
  const du = await ev(() => {
    resetRoom(1);
    const seen = new Set(),
      lines = new Set();
    sim(45, () => {
      for (const e of ENEMIES) {
        if (e.task) seen.add(e.name + ":" + e.task);
        if (e.bark && TIME < e.barkT) lines.add(e.bark);
      }
    });
    return { tasks: [...seen], talked: [...lines].some(l => TALK_LINES.some(p => p.includes(l))) };
  });
  check(
    "guards work their duties: console, rest, crates, talk",
    ["Rook:console", "Rook:rest", "Vel:inspect", "Vel:talk", "Rook:talk"].every(t => du.tasks.includes(t)) && du.talked,
    du,
  );
  const fo = await ev(() => {
    const meter = task => {
      resetRoom(0);
      const e = ENEMIES[0];
      e.pat = null;
      e.x = e.hx = 20.5;
      e.y = e.hy = 5.5;
      e.fa = e.fa0 = Math.PI;
      e.task = task;
      place(16.5, 5.5, 0);
      sim(0.5);
      return e.sus;
    };
    return { console: +meter("console").toFixed(2), watch: +meter("watch").toFixed(2) };
  });
  check("a guard busy at a console notices you slower than one on watch", fo.console < fo.watch * 0.7, fo);
  const rc = await ev(() => {
    resetRoom(1);
    const [vel, rook] = ENEMIES;
    sim(1);
    takedown(rook);
    RADIO.t = 0.05;
    let call = null,
      check = null;
    sim(8, () => {
      if (vel.bark && /respond/.test(vel.bark)) call = vel.bark;
      if (vel.bark && /Going to look/.test(vel.bark)) check = vel.inv && vel.inv.slice();
    });
    return { call, check: !!check, alarm: HOSTILE };
  });
  check("roll call: a silent guard is called, then checked on", !!rc.call && rc.check && !rc.alarm, rc);
  // ---- fair fights: warnings, settling aim, roles, reactions, flushing out ----
  const tl = await ev(() => {
    resetRoom(0);
    const e = ENEMIES[0];
    e.pat = null;
    e.x = e.hx = 21.5;
    e.y = e.hy = 6;
    e.fa = e.fa0 = Math.PI;
    place(17.5, 6, 0);
    spotted(e);
    let told = false,
      firstShot = -1;
    sim(4, t => {
      S.hp = S.maxHp;
      if (e.tell > 0) told = true;
      if (firstShot < 0 && BOLTS.length) firstShot = +t.toFixed(2);
    });
    const fresh = { ...e, aimT: 0, role: null },
      settled = { ...e, aimT: 3, role: null };
    P.ex = P.x;
    P.ey = P.y;
    P.a = Math.atan2(e.y - P.y, e.x - P.x); // looking right at it
    const r = { told, firstShot, fresh: +aimAcc(fresh).toFixed(2), settled: +aimAcc(settled).toFixed(2) };
    P.a += Math.PI; // turn your back: it's off-screen now
    r.offscreen = +aimAcc(settled).toFixed(2);
    return r;
  });
  check("a warning flare comes before the first burst", tl.told && tl.firstShot > 0.8, tl);
  check("aim starts off and settles; off-screen guards aim worse", tl.fresh <= 0.6 && tl.settled > 0.95 && tl.offscreen <= 0.75);
  const ro = await ev(() => {
    resetRoom(2);
    place(14.5, 13, -0.6);
    stealthAlert("test");
    sim(2, () => (S.hp = S.maxHp));
    const roles = ENEMIES.map(e => e.role).sort();
    // a round of yours that passes close by one makes it duck
    const e = ENEMIES[0];
    nearMiss(P.x, P.y, e.x + 0.3, e.y + 0.4, null);
    return { roles, ducked: e.under > 0 };
  });
  // by temper (13o): Rook (reckless) pushes, Sable (timid) hangs back, Vel (steady) fills the flank
  check("in a fight they take roles by temper: push, flank, hang back", ro.roles.join() === "flank,hang,push", ro);
  check("rounds passing close make a guard duck", ro.ducked);
  const cp = await ev(() => {
    resetRoom(1);
    place(3, 3, 0); // dug in, out of sight in the west room
    stealthAlert("test", [3, 3]); // they saw you go in here
    let rush = null;
    sim(18, () => {
      // (18 s: guards side-step at a walk now, and Rook, reckless, pushes from further off, so it takes a little longer)
      S.hp = S.maxHp;
      P.x = 3;
      P.y = 3;
      // someone comes for you: a rush, the cover plan's push, or a flanker who gets eyes on you
      const r = ENEMIES.find(e => !e.dead && (e.roleHold > TIME || Math.hypot(e.x - P.x, e.y - P.y) < 4));
      if (r && !rush) rush = r.name;
    });
    return { rush };
  });
  check("sit still in hiding during a fight and they come for you", !!cp.rush, cp);
  check(
    "pad aim assist slows the stick over a guard, not elsewhere",
    await ev(() => {
      resetRoom(0);
      const e = ENEMIES[0];
      e.pat = null;
      e.x = e.hx = 21.5;
      e.y = e.hy = 6;
      place(17, 6, 0);
      sim(0.05);
      PAD.on = true;
      PAD.last = TIME;
      const on = aimAssist(0.016);
      P.a = 1.2;
      P.aimT = null;
      const off = aimAssist(0.016);
      PAD.on = false;
      return on < 1 && off === 1;
    }),
  );
  Object.assign(SMK, { dn, big });
};
