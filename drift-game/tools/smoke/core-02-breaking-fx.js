// smoke checks, section "core", part 2 of 13: run by tools/smoke.js (node drift-game/tools/smoke.js --only core)
// SMK carries smoke.js's helpers and the names earlier parts of this section made; a part gives later parts what they use.
module.exports = async SMK => {
  const { check, ev, shot } = SMK;
  // ---- breaking things (13p-break) ----
  const bk = await ev(() => {
    resetRoom(0);
    ENEMIES = [];
    const c = PROPS.find(p => p.m === "crate" && p.x === 3 && p.y === 3);
    place(3, 4.9, -Math.PI / 2);
    P.pitch = -25;
    sim(0.05);
    let shots = 0;
    while (!c.gone && shots < 8) {
      P.sp = 0;
      P.cd = 0;
      renderWalk();
      shootWalk();
      sim(0.15);
      shots++;
    }
    const holes = c.g ? c.g.filter(v => v === 255).length : 0;
    sim(3);
    const pieces = DEBRIS.length,
      still = DEBRIS.every(d => d.rest),
      free = navFree(3, 3);
    resetRoom(0);
    return { shots, gone: c.gone, holes, pieces, still, free, back: !PROPS.some(p => p.gone) && DEBRIS.length === 0 };
  });
  check(
    "shot cover gets holes, then falls apart into pieces that come to rest; guards can walk there; the console puts it back",
    bk.shots >= 2 && bk.shots <= 4 && bk.gone && bk.holes > 0 && bk.pieces >= 3 && bk.still && bk.free && bk.back,
    bk,
  );
  const hd = await ev(() => {
    resetRoom(0);
    ENEMIES = [];
    const rounds = m => {
      const p = PROPS.find(p => p.m === m && !p.gone);
      let n = 0,
        wear = [];
      while (!p.gone && n < 200) {
        hitProp(p, p.x, p.y - p.hy, p.h * 0.5, 0, 1, SHOT.body, "you");
        n++;
        if (p.wear !== wear[wear.length - 1]) wear.push(p.wear);
      }
      return { n, wear: wear.length };
    };
    const r = {
      crate: rounds("crate").n,
      stack: rounds("stack").n,
      barrier: rounds("barrier"),
      every: PROPS.every(p => !!hardness(p).hp),
    };
    resetRoom(0);
    return r;
  });
  check(
    "every voxel object has a hardness: a crate takes 3 rounds, a stack 7, heavy cover about two magazines and wears in stages",
    hd.crate === 3 && hd.stack === 7 && hd.barrier.n >= 40 && hd.barrier.n <= 50 && hd.barrier.wear === 3 && hd.every,
    hd,
  );
  const pb = await ev(() => {
    let r0;
    resetRoom(0);
    const q = PILLARS.find(q => q.x === 24 && q.y === 21),
      e = ENEMIES[0];
    Object.assign(e, { x: 24.5, y: 22.6 }); // a guard standing right by it, unaware
    ENEMIES = [e];
    // a heavy metal fitting right by it, and heavy cover a little further off
    const box = PROPS.find(p => hardness(p).mat === "metal" && hardness(p).hp >= 600),
      wall = PROPS.find(p => p.m === "barrier");
    Object.assign(box, { x: 23.6, y: 22.6 });
    Object.assign(wall, { x: 25.9, y: 22.4 });
    place(30, 24, 0);
    let shots = 0;
    while (!(q.armed > 0) && shots < 80) {
      hitPillar(24.5, 21.99, SHOT.body, "you", 0.6, 0, -1); // all into one spot on its south face
      shots++;
    }
    const armed = q.armed > 0 && MAP[21][24] === "#";
    r0 = { marks: WEAR[21 * MW + 24].marks.length };
    sim(0.4);
    const standing = MAP[21][24] === "#";
    sim(2.5);
    const r = {
      shots,
      armed,
      standing,
      open: MAP[21][24] === ".",
      pieces: DEBRIS.length,
      guard: e.dead,
      hp: S.hp,
      walk: navFree(24.5, 21.5),
      ...r0,
      after: !WEAR[21 * MW + 24],
      box: box.m + (box.gone ? " gone" : " standing"),
      wall: wall.gone ? "gone" : Math.round(wall.hp ?? hardness(wall).hp),
    };
    resetRoom(0);
    r.back = MAP[21][24] === "#" && PILLARS.every(q => q.hp === PILLAR.hp);
    return r;
  });
  check(
    "a pillar takes more than heavy cover (53 rounds), vents, then blows apart: the guard by it goes down, the floor opens, you're safe out of reach, reset brings it back; its scars go when it does; heavy fittings right by it are torn apart, heavy cover is badly hurt",
    pb.shots === 53 &&
      pb.armed &&
      pb.standing &&
      pb.open &&
      pb.pieces >= 10 &&
      pb.guard &&
      pb.hp === 100 &&
      pb.walk &&
      pb.back &&
      pb.marks === 1 &&
      pb.after &&
      pb.box.endsWith("gone") &&
      pb.wall !== "gone" &&
      pb.wall < 900,
    pb,
  );
  const scar = await ev(() => {
    resetRoom(0);
    const q = PILLARS.find(q => q.x === 24 && q.y === 21),
      wr = () => WEAR[21 * MW + 24],
      leaks = () => {
        fxClear();
        let n = 0;
        for (let i = 0; i < 600; i++) {
          pillarLeak(q, 1 / 60);
          n += FXC;
          fxClear();
        }
        return n;
      };
    // one round low on the left of its south face, as you face it from the south
    hitPillar(24.25, 21.99, SHOT.body, "you", 0.5, 0, -1);
    const m = wr().marks[0],
      base = wallTex(24, 21, 1, -1),
      tex = wornTex(base, wr(), m.face, 0),
      at = (t, u, v) => t.c[v * 64 + u] !== base.c[v * 64 + u] || t.s[v * 64 + u] !== base.s[v * 64 + u],
      one = {
        face: m.face,
        u: m.u,
        v: m.v,
        here: at(tex, m.u, m.v),
        far: at(tex, (m.u + 32) & 63, (m.v + 32) & 63),
        leak: leaks(),
      };
    hitPillar(24.27, 21.99, SHOT.body, "you", 0.52, 0, -1); // a second into the same spot deepens it, but doesn't leak yet
    const two = { n: wr().marks[0].n, leak: leaks() };
    hitPillar(24.27, 21.99, SHOT.body, "you", 0.52, 0, -1); // the third starts a thin leak
    const three = leaks();
    for (let i = 0; i < 3; i++) hitPillar(24.25, 21.99, SHOT.body, "you", 0.5, 0, -1);
    const six = leaks();
    hitPillar(24.75, 21.99, SHOT.body, "you", 1.3, 0, -1); // one high on the right is a mark of its own, a storey up
    const other = wr().marks[1];
    resetRoom(0);
    return { one, two, three, six, marks: other && [other.u, other.v, other.f], gone: !wr() };
  });
  check(
    "a round scars a pillar right where it hits (only there); more rounds there deepen it, the third leaks steam, then it jets; reset clears it",
    scar.one.face === 2 &&
      scar.one.u === 47 &&
      scar.one.v === 32 &&
      scar.one.here &&
      !scar.one.far &&
      scar.one.leak === 0 &&
      scar.two.n === 2 &&
      scar.two.leak === 0 &&
      scar.three > 0 &&
      scar.six > scar.three * 3 &&
      scar.marks &&
      scar.marks[0] === 15 &&
      scar.marks[2] === 1 &&
      scar.gone,
    scar,
  );
  // ---- particles (05c-fx): the runner's exhaust burns longer and brighter on boost than at idle, and shows on screen ----
  const plume = await ev(() => {
    const run = (boost, thrust) => {
      startFlight();
      SF.on = null;
      keys.KeyW = thrust;
      keys.ShiftLeft = boost;
      for (let i = 0; i < 90; i++) updFlight(1 / 60);
      keys.KeyW = keys.ShiftLeft = false;
      let far = 0;
      for (let i = 0; i < FXC; i++) {
        const o = i * 6;
        far = Math.max(far, -((FXP[o] - SH.x) * SH.B.f[0] + (FXP[o + 1] - SH.y) * SH.B.f[1] + (FXP[o + 2] - SH.z) * SH.B.f[2]));
      }
      renderFlight();
      const lit = FXL.n;
      present();
      return { n: FXC, far: +far.toFixed(1), lit };
    };
    const r = { idle: run(false, false), boost: run(true, true) };
    endFlight();
    return r;
  });
  check(
    "ship exhaust: a short dim plume at idle, a long one on boost, drawn soft over the frame",
    plume.idle.n > 0 && plume.boost.n > plume.idle.n * 4 && plume.boost.far > plume.idle.far * 3 && plume.boost.lit > 500,
    plume,
  );
  // a guard shot dead lies flat on the deck, not tipped past flat into it (the killing hit's flinch fades)
  const lie = await ev(() => {
    resetRoom(0);
    const e = ENEMIES[0];
    hurtFoe(e, 9999, 1, 0, 2, 0.4);
    sim(1.5);
    const bd = enemyBody(e),
      lo = voxLowest(bd.m, bd.fa, bd.lean) + bd.oz;
    resetRoom(0);
    return { tip: +Math.hypot(...bd.lean).toFixed(2), lowest: +lo.toFixed(3) };
  });
  check("a guard shot dead lies flat on the deck, not sunk into it", lie.lowest > -0.03 && lie.tip < 1.6, lie);
  // haze (05d): a leaking pillar's steam hangs in the air, spreads, thins out again, and hides you from a guard
  const hz = await ev(() => {
    resetRoom(0);
    ENEMIES = [];
    const q = PILLARS.find(q => q.x === 24 && q.y === 21);
    for (let i = 0; i < 6; i++) hitPillar(24.25, 21.99, SHOT.body, "you", 0.5, 0, -1); // a scar torn through: it jets steam
    sim(8);
    const at = d =>
      hazeAt(q.x + 0.5 + d, q.y + 0.5) +
      hazeAt(q.x + 0.5 - d, q.y + 0.5) +
      hazeAt(q.x + 0.5, q.y + 0.5 + d) +
      hazeAt(q.x + 0.5, q.y + 0.5 - d);
    const near = at(1),
      wide = at(3),
      sight = hazeSight(q.x - 2.5, q.y + 0.5, q.x + 3.5, q.y + 0.5);
    WEAR[q.y * MW + q.x].marks.length = 0; // the leak stops
    sim(40);
    const later = at(1);
    resetRoom(0);
    return {
      near: +near.toFixed(2),
      wide: +wide.toFixed(2),
      sight: +sight.toFixed(2),
      later: +later.toFixed(3),
      clear: hazeAt(q.x + 1.5, q.y + 0.5),
    };
  });
  check(
    "a leaking pillar fills the air round it with steam that spreads, hides you, and thins out once it stops",
    hz.near > 0.5 && hz.wide > 0.02 && hz.sight < 0.6 && hz.later < hz.near * 0.3 && hz.clear === 0,
    hz,
  );
  // every effect is on the one engine: your casings, blood and chips, suit jets
  const one = await ev(() => {
    const kinds = () => new Set(Array.from(FXT.slice(0, FXC), t => FXLIST[t].draw + ":" + (FXLIST[t].front ? "front" : "")));
    resetRoom(0);
    fxClear();
    ejectCasing();
    burst(P.x + 1, P.y, 0.5, 6, [2, 1]);
    const deck = [...kinds()];
    fxClear();
    evaPuff(1, 0, 0, false);
    const eva = [...kinds()];
    fxClear();
    return { deck, eva, old: typeof WPARTS + typeof SPARKS + typeof EVA_PARTS };
  });
  check(
    "casings, blood and suit jets are particles on the one engine; the old lists are gone",
    one.deck.includes("solid:front") &&
      one.deck.includes("solid:") &&
      one.eva.includes("smoke:") &&
      one.old === "undefined".repeat(3),
    one,
  );
  const cu = await ev(() => {
    resetRoom(0);
    const q = PILLARS.find(q => q.x === 23 && q.y === 11),
      e = ENEMIES[0];
    Object.assign(e, { x: 19.5, y: 7.6, fa: 0, hazards: 1 }); // a guard that always thinks of it, across the hall
    ENEMIES = [e];
    place(22.6, 12.2, -Math.PI / 2);
    stealthAlert("test", [P.x, P.y]);
    let hurt = 0;
    sim(150, () => {
      // (stops once the pillar blows; the limit is long because which rounds hit the pillar is luck)
      if (S.hp < 100) hurt += 100 - S.hp;
      S.hp = 100;
      if (q.hp <= -1e9) return false;
    });
    const r = { blown: q.hp <= -1e9, by: q.by && q.by.name, left: Math.round(q.hp), half: PILLAR.hp / 2, hurt };
    resetRoom(0);
    return r;
  });
  check("a guard fighting you shoots the pillar you stand by", (cu.blown && cu.by === "Vel") || cu.left <= cu.half, cu);
  // ---- look ----
  const lk = await ev(() => {
    place(4.5, 5.5, 0);
    mdx = 100;
    sim(1 / 60);
    const turned = P.a;
    sim(0.5);
    const after = P.a;
    PAD.yaw = 0;
    return { turned, drift: after - turned };
  });
  check("mouse look is direct and doesn't drift", Math.abs(lk.turned - 0.25) < 0.001 && lk.drift === 0, lk);
  check(
    "stick dead zone and curve",
    await ev(() => {
      const r0 = stick(0.12, 0.05, PAD.dzLook),
        r1 = stick(0.2, 0, PAD.dzLook),
        r2 = stick(1, 0, PAD.dzLook);
      return r0[2] === 0 && r1[2] > 0 && r1[2] < 0.15 && r2[2] === 1 && lookCurve(0.5) < 0.5 * lookCurve(1);
    }),
  );
  Object.assign(SMK, { pb, one, lk });
};
