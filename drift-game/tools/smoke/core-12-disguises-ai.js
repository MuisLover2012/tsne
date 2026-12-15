// smoke checks, section "core", part 12 of 13: run by tools/smoke.js (node drift-game/tools/smoke.js --only core)
// SMK carries smoke.js's helpers and the names earlier parts of this section made; a part gives later parts what they use.
module.exports = async SMK => {
  const { path, b, fails, check, ev, one, lk, pat, hunt, big, solo, day, gun, st } = SMK;
  // ---- disguises (13m): take a uniform, hide a body, get questioned, get seen through ----
  const dz = await ev(() => {
    const r = {},
      byName = n => ENEMIES.find(e => e.name === n),
      hold = (e, x, y, fa) =>
        Object.assign(e, { x, y, hx: x, hy: y, fa, fa0: fa, duties: null, pat: null, task: null, path: null });
    resetRoom(2); // Vel, Rook, Sable
    const vel = byName("Vel"),
      rook = byName("Rook"),
      sable = byName("Sable");
    hold(rook, 26, 3, Math.PI);
    hold(sable, 27, 14, -2.4);
    hold(vel, 15, 6, Math.PI);
    place(16, 6, Math.PI);
    takedown(vel);
    sim(0.6);
    place(vel.x + 0.8, vel.y, Math.PI);
    sim(0.05);
    // E by the body searches it: the Search screen lists its uniform and cells; taking them empties the body
    r.searchPrompt = $("prompt").textContent.includes("Search the body");
    promptCB && promptCB();
    r.search = MENUO && SUIT_TAB === SEARCH_TAB && $("menu").textContent.includes("Vel's uniform");
    const res0 = S.res;
    SUIT_TABS[SEARCH_TAB].all();
    renderSuit();
    r.took = vel.stripped && !bodyItems(vel).length && S.res === res0 + BODY_LOOT.cells && !P.disguise;
    r.empty = $("menu").textContent.includes("Nothing left");
    closeSuit();
    // the uniform waits in Apparel: wearing it from there is the disguise
    const uni = itemCat("outfit")
      .items()
      .find(x => x.id === "uni:Vel");
    uni.acts[0][1]();
    r.uniform = !!P.disguise && myLook().visor === EO.visor;
    // hide the body: drag it to the cargo bin in the corner
    P.drag = vel;
    place(14.9, 1.9, 0);
    vel.x = 15.5;
    vel.y = 1.9;
    sim(0.1);
    r.prompt = $("prompt").textContent.includes("Hide the body");
    promptCB && promptCB();
    r.hidden = vel.hidden && !P.drag;
    // in the uniform: walking past Rook at 6 cells in plain view, in light, doesn't give you away
    place(20, 3, 0);
    sim(3, () => (P.vis = 1));
    r.past = +rook.sus.toFixed(2);
    r.passed = !rook.aggro && rook.sus < 0.3;
    // hanging about in his face: he walks up and asks, and the talk opens
    place(24.6, 3, 0);
    sim(8, () => (P.vis = 1) && !TALK.p);
    r.asked = TALK.p === rook && !rook.aggro;
    const rnd = Math.random;
    Math.random = () => 0.01; // the bluff works
    talkPick(0);
    r.pass = TALK.node === "pass" && rook.cleared > TIME && !rook.aggro;
    endTalk();
    sim(0.1);
    // a second time, the bluff fails: he sees through it and the fight is on
    rook.cleared = 0;
    rook.sus = 0;
    disguiseAsk(rook);
    sim(2, () => !TALK.p);
    Math.random = () => 0.99;
    talkPick(0);
    talkPick(0);
    Math.random = rnd;
    r.blown = rook.aggro && P.disguise.blown && !TALK.p;
    // your own clothes from Apparel take the uniform off
    wearGear(GEAR_ST.worn.outfit);
    r.off = !P.disguise && itemCat("outfit").items()[0].acts[0][0] === "Wear it";
    // without a uniform, the same spot in his face is spotted at once
    resetRoom(2);
    hold(byName("Rook"), 26, 3, Math.PI);
    place(24.6, 3, 0);
    sim(1.5, () => (P.vis = 1));
    r.plain = byName("Rook").aggro;
    r.reset = !P.disguise;
    return r;
  });
  check(
    "looting: E searches a body, take its cells and uniform (gone from the body), wear it from Apparel, hide the body",
    dz.searchPrompt && dz.search && dz.took && dz.empty && dz.uniform && dz.prompt && dz.hidden,
    dz,
  );
  check(
    "disguise: walk past unseen, linger and get questioned, a bluff can pass or blow it",
    dz.passed && dz.asked && dz.pass && dz.blown && dz.off && dz.plain && dz.reset,
    dz,
  );
  // ---- the long alert (13n): a body found alerts the finder's net only, they carry it off, stand down a day later ----
  const na = await ev(() => {
    const r = {},
      byName = n => ENEMIES.find(e => e.name === n);
    resetRoom(4); // the whole deck: hall and yard nets
    const vel = byName("Vel"),
      rook = byName("Rook");
    Object.assign(vel, { dead: true, hp: 0, dieT: 1, x: 22, y: 8 });
    Object.assign(rook, { x: 22, y: 5.5, fa: Math.PI / 2, duties: null, hx: 22, hy: 5.5, fa0: Math.PI / 2, task: null });
    place(3, 3, 0);
    sim(1);
    r.found = !!NETS.hall && !NETS.yard;
    r.hallDrawn = ENEMIES.filter(e => e.net === "hall" && !e.dead).every(e => e.drawn && aimsGun(e));
    r.yardCalm = ENEMIES.filter(e => e.net === "yard").every(e => !e.drawn);
    sim(45, () => (S.hp = S.maxHp));
    r.collected = vel.hidden && vel.collected;
    r.stillOn = !!NETS.hall && NETS.hall.clearAt > CLOCK.m;
    r.hud = $("stealth").textContent.includes("HALL NET ON ALERT");
    CLOCK.m += 24 * 60;
    sim(0.1);
    r.down = !NETS.hall && !rook.drawn;
    r.clock = /DAY \d+ · \d\d:\d\d/.test(clockText());
    resetRoom(SETUP_START);
    return r;
  });
  check(
    "a found body puts the finder's net on a long alert: guns out, the body carried off, stand down after a day",
    na.found && na.hallDrawn && na.yardCalm && na.collected && na.stillOn && na.down && na.clock,
    na,
  );
  // ---- tempers and rank (13o): roles from temper, a rabble shouts, a drilled squad takes orders ----
  const tp = await ev(() => {
    const r = {};
    resetRoom(6); // scavengers
    place(3, 7.5, 0);
    goHostile("test", [20, 8]);
    ROLE_CLOCK = 0;
    roleTick(0.1);
    r.scav = ENEMIES.map(e => e.temper + ":" + e.role);
    r.rabble = squadShooters() > AI.shooters && rankAim(ENEMIES[1]) < 0.9;
    resetRoom(7); // elite
    place(3, 7.5, 0);
    goHostile("test", [20, 8]);
    ROLE_CLOCK = 0;
    roleTick(0.1);
    const lead = ENEMIES.find(e => e.name === "Captain Oru");
    r.elite = ENEMIES.map(e => e.temper + ":" + e.role);
    r.orders = lead.bark;
    r.drilled = squadShooters() === AI.shooters && rankAim(lead) > 1.05;
    resetRoom(SETUP_START);
    return r;
  });
  check(
    "tempers pick roles; a rabble all fire, badly; a drilled squad's leader gives orders",
    tp.scav.every(s => !s.startsWith("reckless") || s.endsWith("push")) &&
      tp.scav.some(s => s === "timid:hang") &&
      tp.rabble &&
      tp.elite.includes("tactical:flank") &&
      /, (flank|cover|push|hold)/.test(tp.orders || "") &&
      tp.drilled,
    tp,
  );
  // ---- AI fixes: a drilled squad answers orders with the alarm up, hunting starts where you were lost, thick smoke
  // hides you from guards already after you (not from a thermal sight), and a guard fighting you skips the roll call ----
  const af = await ev(() => {
    const r = {};
    // whether the squad's jobs change at the first roll call is luck (a squad that keeps its jobs gives no orders to answer): try up
    // to six different rolls; some roll must show the order and the answer
    for (let k = 0; k < 6 && !r.copy; k++) {
      if (window.__seed) __seed(100 + k);
      resetRoom(7); // elite
      place(3, 7.5, 0);
      goHostile("test", [20, 8]);
      ROLE_CLOCK = 0;
      roleTick(0.1);
      sim(6, () => {
        place(3, 7.5, 0);
        r.copy = r.copy || ENEMIES.some(e => e.bark === "Copy.");
        return !r.copy;
      });
    }
    resetRoom(SETUP_START);
    goHostile("test", [10, 6]);
    const e = ENEMIES[0],
      CH = EYE;
    GROUND.on = false;
    Object.assign(e, { st: "chase", chaseTo: [e.x, e.y], tx: e.x + 4, ty: e.y, lost: 3, job: null });
    fightTick(e, 9, false, 1 / 60, CH);
    r.hunt = e.st === "hunt" && e.tx == null;
    // you in plain view, then a thick cloud between you
    place(e.x + 4, e.y, Math.PI);
    [P.ex, P.ey] = [P.x, P.y];
    e.fa = 0;
    e.thermal = false;
    r.seen = aiSees(e, 4, CH);
    for (let x = 1.2; x < 2.9; x += 0.25) for (let y = -0.5; y <= 0.5; y += 0.25) hazeAdd(e.x + x, e.y + y, 3); // a smoke bomb's cloud
    r.smoke = !aiSees(e, 4, CH);
    e.thermal = true;
    r.thermal = aiSees(e, 4, CH);
    resetRoom(SETUP_START);
    return r;
  });
  check(
    "AI: squad orders answered in an alarm, hunt starts where you were lost, smoke hides you in a fight (not from thermal)",
    af.copy && af.hunt && af.seen && af.smoke && af.thermal,
    af,
  );
  // ---- sem's calls on the AI: the alarm is rough and wears off, roll call by net, a shield makes them hold fire, and
  // a bribe in power cells costs more for rank and a bigger team ----
  const sc = await ev(() => {
    const r = {};
    resetRoom(SETUP_START);
    place(4.5, 5.5, 0);
    goHostile("test", [30, 25]); // called in far from you
    r.rough = ENEMIES.filter(e => Math.hypot(e.lk[0] - 30, e.lk[1] - 25) > 0.3).length >= ENEMIES.length - 2;
    sim(ALARM.calm + 3, () => (INF.vanishT = 99)); // nobody sees you all that time
    r.calm = !HOSTILE && ENEMIES.every(e => e.dead || (!e.aggro && e.drawn));
    INF.vanishT = 0;
    resetRoom(SETUP_START);
    RADIO.t = 0;
    const nets = new Set();
    sim(10, () =>
      ENEMIES.forEach(e => e.bark && / Clear| here| report| quiet| still| Bored| moving/.test(e.bark) && nets.add(e.net)),
    );
    r.nets = [...nets];
    resetRoom(SETUP_START);
    const [a, b] = ENEMIES;
    Object.assign(a, { x: 10, y: 5.5, temper: "steady", st: "fight" });
    Object.assign(b, { x: 11.5, y: 5.5, shield: true });
    place(12.2, 5.5, Math.PI);
    let held = 0;
    for (let i = 0; i < 40; i++) held += holdFire(a, 12.2, 5.5, 0.1) ? 1 : 0;
    r.held = held; // about 2.5 s of 4 s
    b.shield = false;
    const t = { rank: 0.2, net: "solo" },
      big = { rank: 0.9, heavy: true, net: "hall" };
    r.cost = [bribeCost(t), bribeCost(big)];
    resetRoom(SETUP_START);
    return r;
  });
  check(
    "alarm: rough guess, stands down when unseen; roll call one net; shield holds fire a while; bribe scales",
    sc.rough && sc.calm && sc.nets.length === 1 && sc.held > 15 && sc.held < 35 && sc.cost[1] > sc.cost[0] * 2,
    sc,
  );
  // ---- hotheads (13o): stand in Grell's face and he swings; Saro draws; the wrong word starts it too ----
  const hh = await ev(() => {
    const r = {};
    resetRoom(0);
    const grell = PEOPLE.find(p => p.id === "grell"),
      saro = PEOPLE.find(p => p.id === "saro");
    place(grell.x - 0.9, grell.y, 0);
    const hp0 = S.hp;
    sim(7, () => place(grell.x - 0.9, grell.y, 0));
    r.brawl = grell.state === "brawl" || S.hp < hp0;
    r.hit = S.hp < hp0;
    r.dace = !PEOPLE.find(p => p.id === "dace").enemy; // a fistfight doesn't turn the warden on you
    S.hp = S.maxHp;
    // beat him down and he gives up
    grell.hp = 40;
    sim(0.2);
    r.gaveUp = grell.state === "calm";
    // the wrong word to Saro, who carries a gun
    place(saro.x + 1.2, saro.y, Math.PI);
    startTalk(saro);
    const i = TALK.opts.findIndex(o => o[0].startsWith("What's your problem"));
    talkPick(i);
    talkPick(1);
    r.saro = !!saro.enemy && !TALK.p;
    resetRoom(SETUP_START);
    return r;
  });
  check(
    "hotheads: too close and Grell swings, Saro draws at the wrong word",
    hh.brawl && hh.hit && hh.dace && hh.gaveUp && hh.saro,
    hh,
  );
  // ---- ship wings (13o): each cutter gets a job by temper, the reckless break late ----
  const wing = await ev(() => {
    const foes = [
      { temper: "reckless", rank: 0.3 },
      { temper: "steady", rank: 0.5 },
      { temper: "timid", rank: 0.8 },
    ];
    wingRoles(foes);
    return { roles: foes.map(e => e.srole), late: shipBreak(foes[0]) < shipBreak(foes[1]) };
  });
  check("ship wings: push, flank and stand off by temper", wing.roles.join() === "push,flank,hang" && wing.late, wing);

  // ---- mumble speech (02c): a sound per vowel group, punctuation sets the tune, the line types out in step ----
  const mum = await ev(() => {
    const V = voiceFor({ voice: "mid", name: "test" }),
      ask = mumblePlan("Are you lost?", V),
      say = mumblePlan("Are you lost.", V),
      corp = voiceFor({ name: "Vel", temper: "steady" }, "mid", true),
      quay = PEOPLE.find(p => p.id === "quay") || { role: "vendor", name: "Quay" };
    // a crowd: only two are heard at once, chatter further off is silent, and talking to someone hushes the rest
    VOICE_CAP.on = [];
    const near = i => ({ x: P.x + 1 + i, y: P.y, name: "c" + i }),
      heard = [0, 1, 2].map(i => !!liveVoice(near(i), "Anyone seen the shift lead?", V, 1)),
      far = !!liveVoice({ x: P.x + 11, y: P.y, name: "far" }, "Quiet night.", V, 0);
    startTalk(quay);
    const hushed = VOICE_CAP.on.length === 1 && VOICE_CAP.on[0].prio === 2,
      typed0 = $("dlgText").textContent.length;
    talkSkip();
    const full = $("dlgText").textContent.length;
    endTalk();
    return {
      syl: mumblePlan("Hold it there", V).syl.length,
      rises: ask.syl.at(-1).f1 > ask.syl.at(-1).f0 && say.syl.at(-1).f1 < say.syl.at(-1).f0,
      comma: mumblePlan("Hold, it", V).len > mumblePlan("Hold it", V).len,
      same: JSON.stringify(mumblePlan("Hold it", V).syl) === JSON.stringify(mumblePlan("Hold it", V).syl),
      corp: corp.accent === "corp" && !!corp.helm,
      market: voiceFor(quay).accent,
      typed0,
      full,
      heard: heard.join(),
      far,
      hushed,
    };
  });
  check(
    "mumble speech: one sound per syllable, questions rise, commas pause, lines repeat, accents, typewriter, two voices at most",
    mum.syl === 3 &&
      mum.rises &&
      mum.comma &&
      mum.same &&
      mum.corp &&
      mum.market === "market" &&
      mum.typed0 < 3 &&
      mum.full > 10 &&
      mum.heard === "true,true,false" &&
      !mum.far &&
      mum.hushed,
    mum,
  );
};
