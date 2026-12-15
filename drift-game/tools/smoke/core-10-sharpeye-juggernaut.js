// smoke checks, section "core", part 10 of 13: run by tools/smoke.js (node drift-game/tools/smoke.js --only core)
// SMK carries smoke.js's helpers and the names earlier parts of this section made; a part gives later parts what they use.
module.exports = async SMK => {
  const { heldOverlap, handGaps, b, check, ev, shot, one, ch, gun, tough } = SMK;
  // ---- sharp eye (15h): tag, see bullet drop, tag the room, sight lines, weak spots, shoot through
  const eye = await ev(() => {
    const r = {};
    resetRoom(2);
    resetSkills();
    const live = ENEMIES.filter(o => !o.dead && !o.hidden),
      e = live[0];
    // stand where you can see the guard, looking at it
    for (const [ox, oy] of [
      [-2, 0],
      [2, 0],
      [0, -2],
      [0, 2],
      [-1.2, 0],
      [1.2, 0],
      [0, -1.2],
      [0, 1.2],
    ]) {
      if (solid(e.x + ox, e.y + oy)) continue;
      place(e.x + ox, e.y + oy, Math.atan2(-oy, -ox));
      sim(0.02);
      if (los(P.ex, P.ey, e.x, e.y)) break;
    }
    P.a = Math.atan2(e.y - P.y, e.x - P.x);
    const red = () => {
      renderWalk();
      let n = 0;
      for (let i = 0; i < FB.length; i++) n += FB[i] === 2 || FB[i] === 3 || FB[i] === 4;
      return n;
    };
    // Tag: nothing without the perk; with it the guard you aim at is tagged and glows
    emit("tagkey", {});
    r.needsPerk = !SE.tags.size;
    const n0 = red();
    SK.perk.tag = 1;
    applySkills();
    emit("tagkey", {});
    r.tag = SE.tags.has(e) && red() > n0;
    // See bullet drop: aiming shows where the round lands, and how far
    SK.perk.bulletdrop = 1;
    applySkills();
    Object.assign(P, { ads: 1, gun: 1, rel: 0 });
    S.armed = true;
    SE.mark = null;
    renderWalk();
    r.drop = !!SE.mark && SE.mark.t > 0.2 && SE.mark.t < 14;
    P.ads = 0;
    // Sight lines: a tagged guard's view cone is drawn
    const n1 = red();
    SK.perk.roomtag = 1;
    SK.perk.sightlines = 1;
    applySkills();
    r.sight = red() > n1 + 20 && e.cone > 0;
    // Tag the room: two taps tag everyone in the room; then it recharges; rank 2 reaches the whole place
    SE.tags.clear();
    SE.tapT = -9;
    emit("tagkey", {});
    emit("tagkey", {});
    const cells = roomCells(P.x, P.y),
      inRoom = live.filter(o => cells.has((o.y | 0) * MW + (o.x | 0)));
    r.room = inRoom.length > 0 && inRoom.every(o => SE.tags.has(o)) && !!SE.pulse && AB.cd.roomtag > TIME;
    SE.tapT = -9;
    emit("tagkey", {});
    r.cooldown = !roomPulse();
    SK.perk.roomtag = 2;
    AB.cd.roomtag = 0;
    r.place = roomPulse() && live.every(o => SE.tags.has(o));
    // Weak spots: a head hit is a crit half the time; chances never add up (Focus 30% and a 25% perk: still 30%)
    SK.stat.foc = 10;
    applySkills();
    addMod("test", "critCh", { add: 0.25 });
    r.highest = Math.abs(statBest("critCh", 0) - 0.3) < 1e-9;
    dropMods("test");
    const roll = loc => {
      const R = { who: e, loc, ch: statBest("critCh", 0), mul: 1.5, kill: 0, dmg: 1, crit: false };
      emit("shotroll", R);
      return R;
    };
    r.noWeak = roll("head").ch === 0.3;
    SK.perk.weakspot = 1;
    applySkills();
    r.weak = roll("head").ch === 0.5 && roll("back").ch === 0.5 && roll("chest").ch === 0.3 && roll("head").mul === 1.5;
    SK.perk.deadly = 1;
    applySkills();
    const d = roll("head");
    r.deadly = d.mul === 3 && d.kill > 0 && roll("legs").kill === 0;
    // fair: a tough enemy is never killed outright, and a weak spot only counts on someone you tagged
    e.heavy = true;
    r.noOneShot = roll("head").kill === 0 && roll("head").mul === 3;
    e.heavy = false;
    SE.tags.delete(e);
    r.needsTag = roll("head").ch === 0.3;
    SE.tags.add(e);
    // Shoot through: a round stopped by a wall carries on to a tagged guard behind it, a little weaker
    const thru = () => {
      const h = { kind: "wall", who: null, t: 0.5, zAt: () => 1, dx: 1, dy: 0 };
      h.body = (kind, o) => o === e && 1.2 < h.t && ([h.kind, h.who, h.t] = [kind, o, 1.2]);
      emit("trace", h);
      return h;
    };
    r.noThru = thru().kind === "wall";
    SK.perk.through = 1;
    applySkills();
    r.thru = thru().who === e && roll("chest").dmg === 0.75;
    SE.tags.delete(e);
    r.untagged = thru().kind === "wall";
    SK.stat.foc = 0;
    resetSkills();
    resetRoom(2);
    r.cleared = !SE.tags.size;
    return r;
  });
  check(
    "sharp eye: tag through walls, bullet drop marker, tag the room (cooldown, rank 2), sight lines, weak spots (highest crit wins), deadly, shoot through",
    Object.values(eye).every(Boolean),
    eye,
  );

  // ---- Juggernaut (15g): lean brace, killcam streaks, battering ram, human shield, heavy guns, intimidation, carry
  const jg = await ev(() => {
    const r = {};
    resetRoom(2);
    resetSkills();
    const foes = () => ENEMIES.filter(o => !o.dead && !o.heavy);
    // Lean: leaning out beside a wall braces you (more armour, less damage)
    SK.perk.lean = 1;
    applySkills();
    const free = [P.x, P.y, P.a];
    let wx = 1.5;
    while (!solid(wx - 1, 3.5) && wx < MW - 1) wx++; // stand by a wall
    place(wx - 0.6, 3.5, 0);
    const ar0 = stat("armorRating", 1);
    P.lean = 1;
    emit("tick", { dt: 1 / 60 });
    r.lean = stat("armorRating", 1) > ar0 && stat("dmgTaken", 1) < 1;
    P.lean = 0;
    emit("tick", { dt: 1 / 60 });
    r.leanOff = stat("armorRating", 1) === ar0;
    // with a pad, aiming while pressed up against the edge of tall cover leans you round it by itself; facing a flat
    // wall, or not aiming, you stay put
    const pad0 = [PAD.on, PAD.last, PAD.ads];
    Object.assign(PAD, { on: true, last: TIME, ads: true });
    const flat = autoLean();
    let edge = 0,
      idle = 0;
    for (const p of PROPS.filter(q => !q.gone && q.h > EYE)) {
      if (edge) break;
      for (const sd of [1, -1]) {
        place(p.x - p.hx - 0.3, p.y + sd * (p.hy - 0.03), 0);
        const way = autoLean();
        if (!way) continue;
        PAD.ads = false;
        idle = autoLean();
        PAD.ads = true;
        for (let i = 0; i < 40; i++) leanTick(1 / 60);
        edge = Math.abs(P.lean) > 0.9 && Math.sign(P.lean) === way && way === sd ? way : 0;
        P.lean = 0;
        break;
      }
    }
    [PAD.on, PAD.last, PAD.ads] = pad0;
    r.autoLean = flat === 0 && edge !== 0 && idle === 0;
    place(...free);
    // Battering ram: a charged guard goes over and gets up again; a heavy only staggers
    SK.perk.ram = 1;
    applySkills();
    const e = foes()[0];
    place(e.x - 0.4, e.y, 0);
    P.run = true;
    emit("tick", { dt: 1 / 60 });
    P.run = false;
    emit("tick", { dt: 0.3 });
    r.ramDown = !!e.tip && Math.abs(e.tip[0]) > 1.2;
    for (let i = 0; i < 20; i++) emit("tick", { dt: 0.1 });
    r.ramUp = !e.tip;
    const h = ENEMIES.find(o => o.heavy && !o.dead);
    if (h) {
      AB.cd.charge = 0;
      place(h.x - 0.4, h.y, 0);
      P.run = true;
      emit("tick", { dt: 1 / 60 });
      P.run = false;
      r.heavyStays = !h.tip && h.stag > 0;
    }
    // ... and sprinting it bursts through a crate (never a pillar or anything explosive)
    const c = PROPS.find(p => !p.gone && p.m === "crate");
    place(c.x - c.hx - 0.5, c.y, 0);
    P.run = true;
    P.spd = 3;
    P.vx = 3;
    emit("tick", { dt: 1 / 60 });
    r.ramCrate = c.gone;
    P.run = false;
    P.spd = P.vx = 0;
    // Human shield: E by a guard in a fight grabs it; a bolt hits it, not you; E shoves it onto the deck
    resetRoom(2);
    SK.perk.ram = 1;
    SK.perk.shield = 1;
    applySkills();
    const g = foes()[0];
    goHostile();
    g.aggro = true;
    place(g.x - 0.7, g.y, 0);
    sim(0.05);
    const walk0 = stat("walk", 1); // your pace before (armour may already slow it)
    promptCB && promptCB();
    sim(0.2);
    const me0 = S.hp,
      tpv0 = TPV;
    TPV = true; // your arm is really round them: the hand on their chest
    P.tpd = 1.45;
    sim(0.05);
    r.shieldGrip = handGaps(g)[0] <= 0.02;
    TPV = tpv0;
    BOLTS.push({ x: g.x + 1.5, y: g.y, z: 0.45, vx: -14, vy: 0, vz: 0, sx: g.x + 3, sy: g.y });
    sim(0.25);
    r.shield = g.held && S.hp < me0 && S.hp > me0 - BOLT_DMG && !!P.poseM && stat("walk", 1) < walk0; // half gets through
    // held against you but not through you (only your forearm and their hands on it touch)
    const tpv = TPV;
    TPV = true;
    P.tpd = 1.45;
    sim(0.05);
    r.inYou = heldOverlap(g);
    r.shieldFit = r.inYou < 60;
    r.inYou = String(r.inYou);
    TPV = tpv;
    promptCB && promptCB();
    r.shove = !g.held && !!g.tip && !P.poseM && stat("walk", 1) === walk0;
    // after five rounds the shield bursts into pieces and nothing is left of it
    const g2 = foes()[1],
      bit0 = DEBRIS[DEBRIS.length - 1];
    S.hp = S.maxHp;
    shieldGrab(g2);
    sim(0.2);
    for (let i = 0; i < JUGG.shield.hits; i++)
      emit("shieldhit", { who: g2, bolt: { x: g2.x + 0.2, y: g2.y, z: 0.45, vx: -14, vy: 0 } });
    sim(0.1);
    r.shieldBreak = g2.dead && g2.hidden && !JG.shield && DEBRIS[DEBRIS.length - 1] !== bit0 && S.hp > 0;
    // Killcam: four kills inside a minute earn one, and rounds pass through you after it; Killcam chain: every two
    resetRoom(2);
    resetSkills();
    SK.perk.lean = SK.perk.killcam = 1;
    applySkills();
    KC.off = false;
    const kill = o => (o.dead = true) && emit("kill", { who: o, how: "shot" }) === undefined && (o.dead = false); // counted, then up again
    for (let i = 0; i < 3; i++) kill(ENEMIES[0]);
    const five = KC.on;
    kill(ENEMIES[0]);
    r.killcam = !five && KC.on;
    killCamEnd();
    emit("tick", { dt: 1 / 60 });
    r.untouch = P.ifr > 0.5;
    resetRoom(2);
    SK.perk.intimidate = SK.perk.killchain = 1;
    applySkills();
    kill(ENEMIES[0]);
    const one = KC.on;
    kill(ENEMIES[0]);
    r.chain = !one && KC.on;
    killCamEnd();
    KC.off = true;
    // Intimidation: three quick kills in a fight and the guards near you panic (timid, hanging back, wild shots)
    resetRoom(2);
    goHostile();
    const near = foes().sort((a, b) => Math.hypot(a.x - P.x, a.y - P.y) - Math.hypot(b.x - P.x, b.y - P.y));
    place(near[0].x - 1, near[0].y, 0);
    for (let i = 0; i < 3; i++) kill(near[0]);
    const left = near.slice(1).filter(o => Math.hypot(o.x - P.x, o.y - P.y) < JUGG.scare.r);
    emit("tick", { dt: 1 / 60 });
    r.scare = left.length > 0 && left.every(o => o.panicT > TIME && o.temper === "timid" && o.aimT === 0);
    // Heavy but quick, Walking reload: a machine gun slows you and your turn, and its reload slows you more
    resetRoom(2);
    resetSkills();
    wearBuild("juggernaut");
    const slow = () => (emit("tick", { dt: 1 / 60 }), [stat("walk", 1), stat("turn", 1)]);
    const [w0, t0] = slow();
    P.rel = 1;
    const [w1] = slow();
    SK.perk.lean = SK.perk.heavyfast = SK.perk.walkload = 1;
    applySkills();
    skillLive();
    const [w2, t2] = slow();
    P.rel = 0;
    r.heavy = w0 < 1 && t0 < 1 && w1 < w0 && w2 >= w0 / JUGG.heavy.walk - 1e-6 && t2 === 1; // the gun's weight is lifted
    // Body's carry: more spare rounds and stims in the kit
    wearBuild("none");
    resetSkills();
    resetRoom(2);
    const res0 = S.res;
    SK.stat.body = 10;
    applySkills();
    resetRoom(2);
    r.carry = S.res > res0 * 1.9;
    resetSkills();
    resetRoom(2);
    return r;
  });
  check(
    "juggernaut: lean brace, battering ram knocks guards over and bursts crates, human shield, killcam streak and chain, intimidation, heavy guns, carry",
    Object.values(jg).every(Boolean),
    jg,
  );
};
