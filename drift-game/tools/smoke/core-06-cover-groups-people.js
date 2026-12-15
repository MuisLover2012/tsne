// smoke checks, section "core", part 6 of 13: run by tools/smoke.js (node drift-game/tools/smoke.js --only core)
// SMK carries smoke.js's helpers and the names earlier parts of this section made; a part gives later parts what they use.
module.exports = async SMK => {
  const { check, ev, shot, one, sp } = SMK;
  // ---- digging you out of cover ----
  // you hide: behind two crates (the guards to the north see the floor there but not you), or in the walled west room
  const hideAt = (setup, sec, x = 20.9, y = 14.4) =>
    ev(
      ([setup, sec, x, y]) => {
        resetRoom(setup);
        place(x, y, -Math.PI / 2);
        keys.KeyC = true;
        stealthAlert("test", [x, y]);
        const jobs = [];
        let thrown = false;
        sim(sec, () => {
          S.hp = S.maxHp;
          P.x = x;
          P.y = y;
          for (const e of ENEMIES) if (e.job && !jobs.includes(e.name + ":" + e.job)) jobs.push(e.name + ":" + e.job);
          if (CHARGES.length) thrown = true;
        });
        keys.KeyC = false;
        return { jobs, thrown };
      },
      [setup, sec, x, y],
    );
  const tm = await hideAt(1, 9, 5, 2.5); // two guards, you in the west room past the closed door
  check(
    "two guards dig you out of cover: one pins, one flanks",
    tm.jobs.some(j => j.endsWith(":pin")) && tm.jobs.some(j => j.endsWith(":flank")),
    tm,
  );
  check(
    "three guards: pin, flank and push",
    await ev(() => {
      resetRoom(2);
      stealthAlert("test", [20.9, 14.4]);
      Object.assign(GROUND, { on: true, t0: TIME, x: 20.9, y: 14.4, thrown: 0 });
      givePlanJobs(fighters());
      return (
        ENEMIES.map(e => e.job)
          .sort()
          .join() === "flank,pin,push"
      );
    }),
  );
  const solo = await hideAt(0, 12);
  check("alone, a guard holds the angle, then works round", solo.jobs[0] === "Vel:hold" && solo.jobs.includes("Vel:flank"), solo);
  check("a pulse charge comes to flush you out", solo.thrown);
  const bl = await ev(() => {
    resetRoom(0);
    ENEMIES = [];
    place(10, 5, 0);
    const hit = d => {
      S.hp = S.maxHp;
      blast({ x: P.x + d, y: P.y });
      return S.maxHp - S.hp;
    };
    const near = hit(0.8),
      mid = hit(2),
      far = hit(3);
    place(4.5, 5.5, 0);
    S.hp = S.maxHp;
    blast({ x: 11.5, y: 5 }); // the other side of the door
    return { near, mid, far, wall: S.maxHp - S.hp };
  });
  check(
    "a charge hurts close, less further off, not at all past a wall",
    bl.near > bl.mid && bl.mid > 0 && bl.far === 0 && bl.wall === 0,
    bl,
  );
  // ---- groups ----
  const gr = await ev(() => {
    resetRoom(2);
    const n = ENEMIES.length;
    place(14.5, 13, -0.6);
    stealthAlert("test");
    let minGap = 9,
      maxStuck = 0,
      inside = 0,
      shooting = 0;
    sim(12, () => {
      const L = ENEMIES.filter(e => !e.dead);
      for (let i = 0; i < L.length; i++) {
        for (let j = i + 1; j < L.length; j++) minGap = Math.min(minGap, Math.hypot(L[i].x - L[j].x, L[i].y - L[j].y));
        maxStuck = Math.max(maxStuck, L[i].stuck || 0);
        if (solid(L[i].x, L[i].y) || propAt(L[i].x, L[i].y, 0.1)) inside++;
      }
      shooting = Math.max(shooting, L.filter(e => e.burst > 0).length);
      S.hp = S.maxHp; // keep you up
    });
    const spread = ENEMIES.map(e => Math.atan2(e.y - P.y, e.x - P.x));
    return { n, minGap: +minGap.toFixed(2), maxStuck: +maxStuck.toFixed(2), inside, shooting, spread };
  });
  check("the console's three-guard setup", gr.n === 3, gr);
  check("guards keep apart", gr.minGap > 0.35);
  check("guards don't get stuck or inside things", gr.maxStuck < 1.2 && gr.inside === 0);
  check("at most three fire at once", gr.shooting <= 3);
  await shot("group");
  check(
    "console cycles the setups",
    await ev(() => {
      resetRoom(0);
      place(2.4, 7.5, Math.PI);
      sim(0.05);
      const u = levelThing();
      if (!u) return false;
      u.f();
      return SETUP === 1 && ENEMIES.length === 2 && SETUPS.length === 8;
    }),
  );
  // ---- the market's people (13j, 13k): their day, talking, how they react to you and to each other ----
  const day = await ev(() => {
    resetRoom(0);
    ENEMIES.length = 0; // just the market folk
    place(40, 4, 0);
    const seen = {},
      stuck = {};
    let inside = 0,
      sale = false,
      chat = false;
    sim(90, () => {
      S.hp = S.maxHp;
      for (const p of PEOPLE) {
        (seen[p.id] = seen[p.id] || new Set()).add(p.ti);
        stuck[p.id] = Math.max(stuck[p.id] || 0, p.stuck || 0);
        if (solid(p.x, p.y)) inside++;
        if (p.act === "buy" && p.beat != null) sale = true;
        if (p.act === "chat" && p.beat != null) chat = true;
      }
    });
    return { tasks: PEOPLE.map(p => seen[p.id].size), stuck, inside, sale, chat, states: PEOPLE.map(p => p.state) };
  });
  check(
    "people go through their day: tasks, a sale, a chat",
    day.tasks.every(n => n >= 3) && day.sale && day.chat && day.inside === 0 && day.states.every(s => s === "calm"),
    day,
  );
  await ev(() => {
    resetRoom(0);
    ENEMIES.length = 0;
    place(3.5, 18.5, -Math.PI / 2);
    sim(0.2);
  });
  await shot("market");
  const tk = await ev(() => {
    const q = PEOPLE[0],
      can = talkTarget() === q;
    promptCB && promptCB();
    for (let i = 0; i < 60; i++) {
      FDT = 1 / 60;
      sim(1 / 60);
      renderWalk();
    }
    const cam = { h: CHt, k: TALK.k, x: CX, open: $("dlg").style.display === "block" },
      x0 = P.x,
      cr0 = S.cr,
      res0 = S.res;
    sim(1);
    const frozen = P.x === x0;
    talkPick(TALK.opts.findIndex(o => o[0].startsWith("Charge packs")));
    return { can, cam, frozen, paid: cr0 - S.cr, cells: S.res - res0, who: TALK.p && TALK.p.id };
  });
  await shot("talk");
  check(
    "talk: E opens it, the camera glides in to a close-up, the world waits",
    tk.can && tk.cam.k === 1 && tk.cam.h < 0.75 && tk.cam.open && tk.frozen,
    tk,
  );
  check("the vendor sells you charge packs", tk.paid === 10 && tk.cells === 12 && tk.who === "quay");
  const rx = await ev(() => {
    talkKey("Escape");
    resetRoom(0);
    ENEMIES.length = 0;
    sim(0.3);
    const [q, d, c] = PEOPLE;
    place(6, 22.5, Math.atan2(q.y - 22.5, q.x - 6));
    peopleEvent("shot", P.x, P.y, null, false); // a loud shot fired in the market
    sim(0.2);
    const after = { c: c.state, q: q.state, d: d.state };
    // a silenced shot far away goes unheard
    resetRoom(0);
    ENEMIES.length = 0;
    sim(0.3);
    peopleEvent("shot", 40, 4, null, true);
    const quiet = PEOPLE.every(p => p.state === "calm");
    // point the gun at the vendor: hands up. Rob her, walk off: she runs to the warden, who comes for you
    const [q2, d2] = PEOPLE;
    place(q2.x + 1.5, q2.y + 1.2, Math.atan2(-1.2, -1.5));
    S.armed = true;
    rDown = true;
    sim(1);
    const hands = q2.state;
    rDown = false;
    sim(0.5);
    startTalk(q2);
    const node = TALK.node;
    talkPick(0);
    const robbed = q2.robbed;
    place(5.5, 29, -Math.PI / 2);
    let reported = false,
      confront = false;
    sim(30, () => {
      S.hp = S.maxHp;
      if (q2.state === "report") reported = true;
      if (TALK.p === d2) return !(confront = true);
    });
    const opts = TALK.opts ? TALK.opts.map(o => o[0]) : [];
    talkPick(opts.indexOf("Make me."));
    return { after, quiet, hands, node, robbed, reported, confront, opts, war: !!d2.enemy && d2.enemy.aggro };
  });
  check(
    "a loud shot: the citizen runs, the vendor ducks, the warden draws and checks",
    rx.after.c === "flee" && rx.after.q === "cower" && rx.after.d === "alarmed" && rx.quiet,
    rx,
  );
  check(
    "gun on the vendor: hands up, and you can rob the till",
    rx.hands === "surrender" && rx.node === "surrender" && rx.robbed > 0,
  );
  check("robbed, she tells the warden, who comes to settle it; refuse and she fights", rx.reported && rx.confront && rx.war);
  const co = await ev(() => {
    resetRoom(0);
    ENEMIES.length = 0;
    sim(0.3);
    const [q, d, c] = PEOPLE;
    place(c.x + 1.2, c.y, Math.PI);
    const d0 = q.disp;
    hurtPerson(c, 34, -1, 0);
    sim(0.1);
    const fight = !!d.enemy,
      hurtDrop = d0 - q.disp,
      fled = c.state;
    let fired = 0;
    sim(5, () => {
      S.hp = S.maxHp;
      fired = Math.max(fired, BOLTS.length);
    });
    // the warden falls: the vendor, who liked her, is shaken more than by a stranger's death
    d.enemy.hp = 1;
    const q0 = q.disp;
    hurtFoe(d.enemy, 50, 1, 0, 0, 0);
    sim(0.2);
    return { fight, hurtDrop, fled, fired, dDead: d.dead, killDrop: q0 - q.disp, qState: q.state };
  });
  check("hurt the citizen: the warden turns on you and fights", co.fight && co.fled === "flee" && co.fired > 0, co);
  check("people feel harm to those close to them", co.hurtDrop >= 20 && co.dDead && co.killDrop > 0);
  const atk = await ev(() => {
    // people take the same attacks as guards: a silent takedown from behind, sneak shots, dragging the body
    resetRoom(0);
    ENEMIES.length = 0;
    sim(0.3);
    const [q, d, c] = PEOPLE;
    c.x = 4.5;
    c.y = 27.5;
    c.fa = 0;
    c.tasks = [{ at: "round2", act: "look", t: [99, 99] }]; // stand still, back to you
    c.ti = 0;
    q.x = d.x = 40;
    q.y = d.y = 4; // the others far off, out of sight
    d.x = 41;
    place(3.6, 27.5, 0);
    sim(0.05);
    const tdOk = takedownTarget() === c;
    promptCB && promptCB(); // E or A talks, even from behind
    const talks = !!TALK.p && !c.dead;
    if (TALK.p) endTalk();
    keys.KeyQ = true;
    sim(TAKEDOWN_HOLD + 0.1);
    keys.KeyQ = false;
    const down = c.dead && talks,
      dDisp = d.disp;
    sim(1);
    place(c.x - 0.7, c.y, 0); // step up to the body
    sim(0.05);
    const drag = dragTarget() === c;
    // the warden walks over and finds the body
    d.x = 4.5;
    d.y = 24;
    d.fa = Math.PI / 2;
    sim(0.1);
    const found = d.state,
      grief = dDisp - d.disp;
    // a sneak shot on the vendor, unaware, back turned
    resetRoom(0);
    ENEMIES.length = 0;
    sim(0.3);
    const q2 = PEOPLE[0];
    for (const o of PEOPLE.slice(1)) [o.x, o.y] = [40 + o.hp / 100, 4];
    q2.x = 3;
    q2.y = 21.8;
    q2.fa = -Math.PI / 2;
    place(3, 24.5, -Math.PI / 2);
    P.pitch = 0;
    sim(1 / 60);
    renderWalk();
    const hp0 = q2.hp;
    P.sp = 0;
    S.mag = 5;
    shootWalk();
    return { tdOk, down, drag, found, grief, sneak: hp0 - q2.hp, crit: P.crit > 0 };
  });
  check("take a person down from behind, quietly, and drag the body", atk.tdOk && atk.down && atk.drag, atk);
  check("the warden finds the body and mourns a friend", atk.found === "alarmed" && atk.grief > 20);
  check("a sneak shot on someone going about their day hits for double", atk.sneak >= 60 && atk.crit);
  Object.assign(SMK, { solo, day, rx });
};
