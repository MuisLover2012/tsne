// smoke checks, section "core", part 3 of 13: run by tools/smoke.js (node drift-game/tools/smoke.js --only core)
// SMK carries smoke.js's helpers and the names earlier parts of this section made; a part gives later parts what they use.
module.exports = async SMK => {
  const { fails, check, ev, shot, mv, one, lk } = SMK;
  // ---- the guard: patrol ----
  const pat = await ev(() => {
    resetRoom(0);
    place(2.5, 7.5, Math.PI); // out of sight in the west room
    const e = ENEMIES[0],
      hit = new Set();
    let maxStuck = 0,
      maxTurn = 0,
      lastFa = e.fa;
    sim(40, () => {
      e.pat.forEach((p, i) => {
        if (Math.hypot(p[0] - e.x, p[1] - e.y) < 0.3) hit.add(i);
      });
      maxStuck = Math.max(maxStuck, e.stuck || 0);
      maxTurn = Math.max(maxTurn, Math.abs(angDiff(lastFa, e.fa)));
      lastFa = e.fa;
    });
    return { visited: hit.size, of: e.pat.length, maxStuck, maxTurn, sus: e.sus, st: e.st };
  });
  check("guard walks its whole patrol route", pat.visited === pat.of && pat.st === "patrol", pat);
  check("guard never gets stuck on the route", pat.maxStuck < 0.5);
  check("guard turns smoothly", pat.maxTurn < 0.2);
  // ---- spotting and the meter ----
  const sp = await ev(() => {
    resetRoom(0);
    const e = ENEMIES[0];
    e.pat = null;
    e.x = e.hx = 20.5;
    e.y = e.hy = 5.5;
    e.fa = e.fa0 = Math.PI;
    place(15.5, 5.5, 0); // five cells in front of it, standing, under a lamp
    let firstSus = -1,
      stare = false;
    sim(4, t => {
      if (firstSus < 0 && e.sus > 0.05) firstSus = t;
      if (e.sus > 0.25 && e.sus < 0.45 && !e.mv) stare = true;
      if (e.aggro) return false;
    });
    return { firstSus, stare, aggro: !!e.aggro, call: e.callT };
  });
  check("the meter fills when a guard sees you", sp.firstSus >= 0 && sp.firstSus < 0.5, sp);
  check("it stops to stare before it's sure", sp.stare);
  check("a full meter means spotted, and it calls it in", sp.aggro && sp.call > 0);
  // shooting the guard who is calling it in knocks the call back
  const kb = await ev(() => {
    const e = ENEMIES[0],
      c0 = e.callT;
    emit("hurt", { who: e });
    return { before: c0, after: e.callT };
  });
  check("hitting a guard mid-call knocks the call back", kb.after > kb.before, kb);
  const dk = await ev(() => {
    // the same five cells, standing, but in a dark patch: it doesn't make you out
    resetRoom(0);
    const e = ENEMIES[0];
    e.pat = null;
    e.x = e.hx = 25.5;
    e.y = e.hy = 8.5;
    e.fa = e.fa0 = Math.PI;
    place(20.5, 8.5, 0);
    sim(3);
    const dark = { sus: +e.sus.toFixed(2), vis: +P.vis.toFixed(2) };
    // fire once from there: the muzzle flash gives you away for a moment
    P.cd = 0;
    shootWalk();
    sim(1 / 60);
    return { ...dark, flashVis: +P.vis.toFixed(2) };
  });
  check("darkness hides you at a range where light gives you away", dk.sus < 0.05 && dk.vis < 0.4, dk);
  check("your muzzle flash lights you up", dk.flashVis > 0.7);
  const hid = await ev(() => {
    resetRoom(0);
    const e = ENEMIES[0];
    e.pat = null;
    e.x = e.hx = 21.5;
    e.y = e.hy = 12;
    e.fa = e.fa0 = -Math.PI / 2;
    // you crouch behind the low crate wall, the guard looks your way from the other side
    place(15, 8.9, Math.PI / 2);
    keys.KeyC = true;
    sim(3);
    keys.KeyC = false;
    return e.sus;
  });
  check("crouching behind low cover hides you", hid < 0.05, hid);
  // ---- fight and chase ----
  const ch = await ev(() => {
    resetRoom(0);
    const e = ENEMIES[0];
    place(17.5, 6.5, 0);
    spotted(e);
    let shots = 0;
    sim(3.5, () => {
      S.hp = S.maxHp; // keep you up: this is about the guard
      shots = Math.max(shots, BOLTS.length);
    });
    const fired = shots > 0 || e.burst !== 0;
    // you slip back through the door into the west room: it runs to where it last saw you
    place(6, 7.5, Math.PI);
    BOLTS = [];
    let reach = 9;
    let chased = false,
      st = new Set();
    sim(7, () => {
      S.hp = S.maxHp;
      st.add(e.st + (e.job ? ":" + e.job : ""));
      if ((e.st === "chase" && e.mv) || e.job === "hold") chased = true;
      if (e.lk) reach = Math.min(reach, Math.hypot(e.x - e.lk[0], e.y - e.lk[1]));
    });
    return { fired, chased, states: [...st], reach: +reach.toFixed(2), hp: S.hp };
  });
  check("a spotted guard shoots", ch.fired, ch);
  check("losing you, it chases or holds the angle on where you went", ch.chased);
  const hunt = await ev(() => {
    // still nowhere in sight: it hunts round there, then a lone guard goes back to searching (the call fails)
    const e = ENEMIES[0];
    place(2.5, 2.5, 0);
    let hunted = false;
    sim(12, () => {
      if (e.st === "hunt") hunted = true;
      if (HOSTILE) return false;
    });
    return { hunted, st: e.st, aggro: !!e.aggro, hostile: HOSTILE };
  });
  check("losing it: hunt, then the alarm or back to searching", hunt.hunted || hunt.hostile, hunt);
  // ---- hearing ----
  const nz = await ev(() => {
    resetRoom(0);
    const e = ENEMIES[0];
    e.pat = null;
    e.x = e.hx = 14.5;
    e.y = e.hy = 5;
    e.fa = e.fa0 = 0; // facing away, east
    S.supp = 0;
    place(6.5, 6.5, 0); // in the west room, behind the closed door
    P.crT = true; // crouched, so this is about hearing, not being seen
    P.cr = 1;
    P.cd = 0;
    shootWalk();
    const d0 = Math.hypot(e.x - 6.5, e.y - 6.5);
    sim(4, () => {
      P.x = 6.5;
      P.y = 6.5;
    });
    return { hostile: HOSTILE, aggro: !!e.aggro, closer: d0 - Math.hypot(e.x - 6.5, e.y - 6.5) };
  });
  check("a loud shot heard through a door raises the alarm at once, and they come", nz.hostile && nz.aggro && nz.closer > 2, nz);
  // ---- melee: a silent takedown from behind ----
  const td = await ev(() => {
    resetRoom(0);
    const e = ENEMIES[0];
    e.pat = null;
    e.x = e.hx = 21.5;
    e.y = e.hy = 6;
    e.fa = e.fa0 = 0;
    place(20.6, 6, 0);
    sim(0.1);
    addMod("test", "takedowns", { add: 1 }); // Quick takedown (15f): it lands at once
    const t = takedownTarget() === e;
    melee(); // a tap does nothing: takedowns need a hold
    const tap = e.dead;
    keys.KeyQ = true;
    sim(TAKEDOWN_HOLD + 0.1);
    keys.KeyQ = false;
    dropMods("test");
    return { t, tap, dead: e.dead, hostile: HOSTILE };
  });
  check("takedown from behind: a tap does nothing, holding strike does it", td.t && !td.tap && td.dead && !td.hostile, td);
  // ---- a heavy is too sturdy for one takedown; armour soaks hits and the stall patches it ----
  const tdh = await ev(() => {
    resetRoom(3);
    const e = ENEMIES.find(o => o.heavy);
    ENEMIES = [e];
    e.duties = null;
    e.pat = null;
    e.x = e.hx = 21.5;
    e.y = e.hy = 6;
    e.fa = e.fa0 = 0;
    place(20.6, 6, 0);
    sim(0.1);
    keys.KeyQ = true;
    sim(TAKEDOWN_HOLD + 0.1);
    keys.KeyQ = false;
    // a plain takedown can't take a heavy at all (only Quick takedown can, 15f)
    const heavy = { dead: e.dead, struggle: !!(GRAB.on && e.held), target: !!takedownTarget() };
    struggleEnd();
    resetRoom(0);
    // armour cuts a hit where it lands by rating / (rating + 100), wears a point, and armour piercing gets past it
    const hit = (loc, pierce) => {
        const h = { dmg: 20, how: "bolt", loc, pierce };
        emit("youhurt", h);
        return +h.dmg.toFixed(2);
      },
      ap0 = S.ap,
      vest = hit("chest"),
      worn = ap0 - S.ap,
      pierced = hit("chest", 0.5),
      bareHead = hit("head");
    S.ap = ap0;
    wearArmor("plate");
    const slow = stat("walk", MOVE.walk) < MOVE.walk,
      plate = hit("chest");
    wearArmor("none");
    const bare = hit("chest"),
      hp0 = S.hp;
    hurtYou(20, "bolt");
    wearArmor(START_ARMOR);
    return { heavy, vest, worn, pierced, bareHead, plate, slow, bare, hurt: hp0 - S.hp };
  });
  check(
    "a plain takedown can't take a heavy; armour cuts hits where they land, piercing gets past, plate slows you",
    !tdh.heavy.dead &&
      !tdh.heavy.struggle &&
      !tdh.heavy.target &&
      Math.abs(tdh.vest - 20 * (100 / 130)) < 0.05 &&
      tdh.worn === 1 &&
      tdh.pierced > tdh.vest &&
      tdh.bareHead === 20 &&
      Math.abs(tdh.plate - 12.5) < 0.05 &&
      tdh.slow &&
      tdh.bare === 20 &&
      tdh.hurt === 20,
    tdh,
  );
  // ---- a fight is heard: a scream draws those nearby, and a fight left going raises the alarm ----
  const fh = await ev(() => {
    resetRoom(1);
    const [vel, rook] = ENEMIES;
    for (const e of ENEMIES) e.duties = e.pat = null;
    vel.x = vel.hx = 21.5;
    vel.y = vel.hy = 6;
    vel.fa = vel.fa0 = 0;
    rook.x = rook.hx = 21.5;
    rook.y = rook.hy = 11;
    rook.fa = rook.fa0 = 0;
    place(20.6, 6, 0);
    sim(0.1);
    hurtFoe(vel, 20, 1, 0, 0, 0.2); // a punch that doesn't drop him
    const heard = (rook.sus || 0) >= 0.8 || rook.aggro;
    resetRoom(0);
    const e = ENEMIES[0];
    e.pat = null;
    e.x = e.hx = 21.5;
    e.y = e.hy = 6;
    spotted(e);
    e.callT = 99; // he never gets the call out
    place(3, 3, 0); // out of his sight
    sim(FIGHT.alarm + 0.5, () => (S.hp = S.maxHp));
    return { heard, alarm: HOSTILE };
  });
  check("a scream draws a guard nearby; a fight left going raises the alarm", fh.heard && fh.alarm, fh);
  // ---- run and gun: wall jumps, one dodge in the air, bolts passing through a dodge ----
  const rg = await ev(() => {
    resetRoom(0);
    ENEMIES = [];
    place(1.35, 5.5, 0); // the west wall just behind you
    P.jv = MOVE.jumpV;
    sim(0.15);
    P.vx = -1; // drifting into the wall
    tryJump();
    const kick = { vx: +P.vx.toFixed(2), jv: +P.jv.toFixed(2), n: P.wallN };
    tryJump(); // the same wall again: no
    const again = P.wallN;
    sim(0.05);
    P.dodgeCd = 0;
    P.dodgeReq = [0, 1];
    sim(0.05);
    const air1 = P.airDodged === 1 && P.ifr > 0;
    P.dodgeCd = 0;
    P.ifr = 0;
    P.dodgeReq = [0, -1];
    sim(0.05);
    const air2 = P.ifr > 0 ? "dodged twice" : "no second dodge";
    P.dodgeReq = null;
    let peak = 0;
    for (let i = 0; i < 4; i++) {
      P.wallLast = null; // wall after wall, as high as it goes
      P.wallN = 0;
      place(1.35, 5.5, 0);
      tryJump();
      sim(0.15, () => void (peak = Math.max(peak, EYE + P.jz)));
    }
    sim(1.5); // land
    const landed = P.jz === 0 && !P.airDodged && P.wallN === 0;
    // a bolt straight at you mid-dodge goes through
    P.ifr = MOVE.dodgeIfr;
    const hp0 = S.hp;
    BOLTS.push({ x: P.x - 0.6, y: P.y, z: EYE - 0.2, vx: 30, vy: 0, vz: 0, sx: P.x - 3, sy: P.y });
    sim(0.1);
    const hurt = hp0 - S.hp;
    // Dodge and Wall jump: more air moves (Perfect dodge's slow motion has its own check, "acrobatics:")
    SK.stat.ref = 4; // deep enough in Reflex for Wall jump
    learnSkill("bullet");
    learnSkill("dancer");
    const build = {
      walls: stat("wallJumps", MOVE.wallJumps),
      air: stat("airDodges", 1),
    };
    resetSkills();
    return { kick, again, air1, air2, landed, hurt, build, peak: +peak.toFixed(2), ceil: CUR.ceil };
  });
  check(
    "wall jump kicks you off a wall, once per wall; one dodge in the air; a dodge lets a bolt through",
    rg.kick.vx > 3 &&
      rg.kick.jv > 2 &&
      rg.kick.n === 1 &&
      rg.again === 1 &&
      rg.air1 &&
      rg.air2 === "no second dodge" &&
      rg.landed &&
      rg.hurt === 0 &&
      rg.peak < rg.ceil - 0.1 &&
      rg.build.walls === 5 &&
      rg.build.air === 2 &&
      rg,
  );
  Object.assign(SMK, { pat, sp, hid, ch, hunt, rg });
};
