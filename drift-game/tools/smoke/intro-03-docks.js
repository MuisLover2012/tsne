// smoke checks, section "intro", part 3 of 4: run by tools/smoke.js (node drift-game/tools/smoke.js --only intro)
// SMK carries smoke.js's helpers and the names earlier parts of this section made; a part gives later parts what they use.
module.exports = async SMK => {
  const { URL, b, check, ic, iv, start, door, life, lift, save, well, lane, docks, bar } = SMK;
    // ---- the docks (content/levels/docks.js, content/life/docks.js, js/04f-docks.js, js/13r-dockships.js) ----
    const dock = await iv(() => {
      const r = {},
        G = DOCKS_GEO,
        fh = (x, y) => CUR.fh[y * MW + x];
      INTRO.on = false;
      introGo("docks");
      // a long hallway that goes down one floor by a stair, under its own ceiling, from a lock like the Well's
      r.hall = G.hall.x1 - G.hall.x0 >= 28 && fh(6, 21) === 5.5 && fh(30, 21) === 4 && [17, 18, 19, 20, 21, 22].every((x, i) => Math.abs(fh(x, 21) - (5.25 - i * 0.25)) < 1e-6);
      r.lock = !!DOORS[21 * MW + 4] && MAP[21][1] === "g" && CUR.ch[21 * MW + 3] < CUR.ch[21 * MW + 8] && LEVEL.exits[0].to === "well" && LEVELS.well.exits.some(e => e.to === "docks" && e.in);
      // the bay: a quay, a gulf four cells deep you cannot walk into, three bridges over it with girder sides, rails on every drop
      const gulf = (x, y) => fh(x, y) === 0 && CUR.nowalk[y * MW + x];
      r.gulf = gulf(44, 5) && gulf(44, 15) && gulf(44, 28) && gulf(44, 38) && G.gulf.x1 - G.gulf.x0 >= 5;
      r.bridges = G.bridges.length === 3 && G.bridges.every(b => fh(44, b.y0) === 4 && !CUR.nowalk[b.y0 * MW + 44] && CUR.faces[b.y0 * MW + 44] === "j");
      r.rails = PROPS.filter(p => /^wellRail/.test(p.m)).length >= 30;
      // the glass wall looks out on three big ships moored alongside, bigger hulls further out, the fleet's lights; no planet
      const V = LEVEL.view,
        near = V.layers.reduce((a, b) => (a.d < b.d ? a : b));
      r.glass = LEVEL.tiles.f.length >= 25 && LEVEL.tiles.a.length === 7 && !!CUR.view && WTEX.f.mc && WTEX.a.up === WTEX.f.up;
      r.ships = near.ships.length === 3 && near.ships.every(q => !!VIEW_HULLS[q[3]] && q[2] > 1) && V.layers.length >= 4 && !V.concord && V.stars > 100;
      // you can walk from the lock down the hall, over the middle bridge to the collar; the rail stops you at the gulf
      Object.assign(P, { x: LEVEL.arrive[0], y: LEVEL.arrive[1], a: 0, vx: 0, vy: 0 });
      keys.KeyW = true;
      sim(30);
      r.walk = P.x > 50 && Math.abs(P.y - 21.5) < 0.6 ? true : [P.x, P.y];
      Object.assign(P, { x: 39.5, y: 28.5, a: 0, vx: 0, vy: 0 });
      sim(3);
      keys.KeyW = false;
      r.railed = P.x < 41 ? true : P.x;
      // life: 8 scenes, 15+ people, all with a talk, the porters cross the bridge with their packs, no hands out of reach
      sim(2);
      const cast = LIFE.list.flatMap(L => L.sc.order.filter(id => !L.sc.actors[id].item && !L.sc.actors[id].prop).map(id => [L.id, id]));
      r.life = LIFE.list.length >= 8 && cast.length >= 15 && cast.every(([s, id]) => CHATS[(LIFE_CHAT[s] || {})[id]]) ? true : cast.length;
      const po = LIFE.list.find(L => L.id === "porters"),
        a0 = actorAt(po.sc, "portA", 1),
        a1 = actorAt(po.sc, "portA", 12);
      r.porters = po.state === "run" && a0.x < 41 && a1.x > 44 && Math.abs(a1.y - 20.55) < 0.2;
      r.noWarns = LIFE.list.every(q => cutCheck(q.sc.name, undefined, q.sc).filter(w => !/off screen|behind a wall|camera/.test(w.m)).length === 0);
      return r;
    });
    check("docks: a lock and a long hallway down one floor by a stair, a bay with a quay, a railed gulf and three girder bridges to airlock collars, a glass wall onto three moored ships and the fleet (no planet), crews and cargo going aboard with talks", Object.values(dock).every(v => v === true), dock);
    // the docks have gone to rot (DISARRAY.md): dead and failing lamps leave the hall in pools of light, its walls and floors
    // are dirty, leaks drip and steam, cargo was dumped; nothing of it stands in the hall's middle lane or on the quay's walking line
    const rot = await iv(() => {
      const r = {},
        G = DOCKS_GEO,
        hall = LEVEL.lamps.filter(l => l.y === 21.5 && l.x > 5 && l.x < 33 && l.z === G.hall.ceil && !l.dead),
        lit = x => LMS[((21.5 * LR) | 0) * LMW + (((x + 0.5) * LR) | 0)] + LMF[((21.5 * LR) | 0) * LMW + (((x + 0.5) * LR) | 0)];
      r.lamps = hall.length === 5 && hall.filter(l => l.fl).length === 2 && LEVEL.lamps.filter(l => l.fl).length <= 4;
      r.pools = lit(19) > lit(16) * 1.5 && lit(6) > lit(10) * 1.3 && lit(32) > lit(28) * 1.3; // light, dark, light
      r.walls = ["dG", "dX", "dS", "dP", "wS", "wP"].every(k => WTEX[k] && WTEX[k].wa && LEVEL.tiles[k].length > 0) && MAP[19][8] === "dS" && MAP[23][12] === "dP";
      r.floors = ["dockG", "dockO", "dockR", "dockM", "dockL", "dockLh"].every(k => FLOOR_TEX[k] && FLOORS[k]) && floorAt(13.5, 21.5) === "dockL" && floorAt(7.5, 21.5) === "dockF" && floorAt(36.5, 5.5) === "dockO";
      r.broken = ["dockPostDead", "hoodLampDead", "dockCables", "dockPanel", "dockDrum", "dockPool", "bucket", "scrapHeap", "pipeRag", "lampHang", "crateDump"].every(m => PROPS.some(p => p.m === m)) && LEVEL.lamps.some(l => l.dead) && LEVEL.grime.length >= 5;
      r.leaks = LEVEL.fx.filter(f => f.k === "drip").length >= 3 && LEVEL.fx.some(f => f.k === "steam") && LEVEL.fx.filter(f => f.k === "sparks").length === 1;
      // the ways stay clear: no standing prop within 0.45 of the hall's axis or the quay's walking line
      const solid = PROPS.filter(p => p.hx > 0 && !/^wellRail/.test(p.m));
      r.clear = !solid.some(p => (p.x < 41 && Math.abs(p.y - 21.5) < 0.45 + p.hy) || (Math.abs(p.x - G.quayX) < 0.45 + p.hx && p.y > 3 && p.y < 41));
      return r;
    });
    check("docks rot: of the hall's lamps two are dead and two failing (pools of light with dark between), grimy, streaked and patched walls, stained floors with the lane's line dead in places, dead lamp posts, hanging cables, an open panel, drips and steam, dumped cargo; the hall's lane and the quay's walking line stay clear", Object.values(rot).every(v => v === true), rot);
    // ---- the walk with the man from the bar to the docks, and the intro's end there (js/18u-intro.js introDocks...) ----
    const walk = await iv(() => {
      const r = {};
      INTRO.on = true;
      introQuest(true);
      INTRO.step = 6;
      INTRO.met = true;
      INTRO.docks = 1;
      INTRO.manLv = 1;
      introGo("well");
      Object.assign(P, { x: LEVEL.arrive[0], y: LEVEL.arrive[1], a: LEVEL.arrive[2] });
      const G = LEVEL.guide,
        gate = DOORS[G.gate[1] * MW + G.gate[0]],
        said = new Set();
      // follow him at a few cells: across the plaza, up the stair, along the deck and the corridor to the gate
      const follow = (secs, stop) =>
        sim(secs, () => {
          const m = INTRO.man;
          if (!m || INTRO.lock || stop()) return (keys.KeyW = false);
          if (m.bark) said.add(m.bark);
          P.a = Math.atan2(m.y - P.y, m.x - P.x);
          keys.KeyW = Math.hypot(m.x - P.x, m.y - P.y) > 1.8;
        });
      r.starts = !!INTRO.man && INTRO.man.state === "lead" && gate.hold === 0 && lifeOf("dockgate").hidden && lifeOf("dockpass").state === "run";
      // he waits when you stay behind, and calls
      sim(9);
      r.waits = Math.hypot(INTRO.man.x - G.from[0], INTRO.man.y - G.from[1]) < INTRO_DATA.docks.far + 1.5 && Math.hypot(INTRO.man.vx, INTRO.man.vy) < 0.2 ? true : [INTRO.man.x, INTRO.man.y];
      follow(60, () => INTRO.guide.there);
      keys.KeyW = false;
      r.led = INTRO.guide.there && INTRO.man.x > 42 && gate.hold === 1 ? true : [INTRO.man.x, INTRO.man.y, gate.hold];
      r.talks = G.says.every(q => said.has(q[3])) ? true : [...said];
      // the save keeps the walk
      const sv = SAVERS.introdocks.save();
      r.saved = sv.on === 1 && sv.lv === 1;
      // through the gate and the lock to the docks: he is ahead in the hallway
      Object.assign(P, { x: 39.5, y: 25.5, a: 0, vx: 0, vy: 0 });
      keys.KeyW = true;
      sim(6, () => LEVEL.id !== "docks");
      keys.KeyW = false;
      sim(1.5);
      r.through = LEVEL.id === "docks" && INTRO.manLv === 2 && !!INTRO.man && INTRO.man.x > P.x ? true : LEVEL.id;
      follow(60, () => INTRO.guide.there);
      // on the quay beside him: his last line, then the card, then you are free and the quest is done
      follow(8, () => false);
      r.card = INTRO.lock === "card" && INTRO.docks === 2 && said.has(INTRO_DATA.docks.end.line) ? true : [INTRO.lock, INTRO.docks, INTRO.man && INTRO.man.x, P.x];
      sim(1.2);
      r.title = $("cutTitle").textContent === "To be continued" && $("cutTitle").style.display === "flex";
      sim(5);
      r.free = !INTRO.lock && $("cutTitle").style.display === "none" && QUEST_LOG[0].steps.every(q => q.done());
      r.stays = INTRO.man.talk().text === INTRO_DATA.docks.end.after;
      // back up to the Well: the lock, the gate standing open, the man not there
      const ex = CUR.things.find(t => t.n === "The Well");
      Object.assign(P, { x: ex.x + 1, y: ex.y, a: Math.PI });
      ex.f();
      sim(2.5);
      r.back = LEVEL.id === "well" && P.x > 42 && DOORS[25 * MW + 41].hold === 1 && !INTRO.man;
      INTRO.docks = 0;
      INTRO.on = false;
      introQuest(false);
      introGo("well");
      r.shutAgain = DOORS[25 * MW + 41].hold === 0;
      return r;
    });
    check("intro: after the meeting the man leads you across the Well (waits for you, says his lines), the docks gate opens for him, through the lock and down the hallway to the dock; there his last line and the To be continued card; the save keeps it; the way back up is open", Object.values(walk).every(v => v === true), walk);
    check("intro: the Dry Cell loads, the compass moves on to the man, coming close makes him say his line, the card shows and you are free; the door leads back", Object.values(bar).every(v => (Array.isArray(v) ? !v.length : v)), bar);
    // ---- round 4, Q: the man is late; side jobs while you wait (content/quests/intro-side.js); talk overheard (content/life/*-talk.js) ----
    const side = await iv(() => {
      const R = { wait: {}, orrin: {}, bowls: {}, cards: {}, talk: {} };
      // run a chat by its answers (js/18w-chat.js chatTalk on a stand-in), as E and the talk panel would
      const talk = (id, picks) => {
        const sp = { chatDef: CHATS[id]() };
        let t = chatTalk(sp, "hello");
        const said = [t.text];
        for (const k of picks) {
          const o = t.opts.find(o => o[0] === k);
          if (!o) return said.concat("missing answer: " + k);
          const n = o[1]();
          if (n === null) break;
          t = chatTalk(sp, n);
          said.push(t.text);
        }
        return said;
      };
      const fresh = () => {
        for (const k in QS) delete QS[k];
        questLog();
        S.cr = 8;
      };
      const W = R.wait;
      fresh();
      introHalt();
      Object.assign(INTRO, { on: true, step: 3, met: false, waited: false, waitT: 0, doneAt: null });
      introQuest(true);
      introGo("dry-cell");
      const st = personById("stranger");
      W.late = INTRO.step === 5 && st.hidden && introWaiting() && /^Wait for the man/.test(stepText(QUEST_LOG[0].steps[3]));
      W.keeper = /late/.test(talk("dc-keep", [])[0]);
      [P.x, P.y] = [6, 3.5];
      sim(20);
      W.stillLate = st.hidden && !INTRO.waited;
      // Orrin: carry his word to Dace, bring Dace's ten back: three ways to end it
      const O = R.orrin;
      O.start = /Two for your legs/.test(talk("dc-drinker", ["What turn?", "I'll tell him."]).pop()) && questOf("orrin").at === 1 && S.cr === 10;
      O.inLog = QUEST_LOG.some(q => q.side && q.n === "Orrin's thirty");
      introGo("well");
      O.daceMarked = !!lifeSpot("dace", "dc");
      talk("q-dace", ["Orrin. He wants his thirty.", "I'll take it to him."]);
      O.ten = questOf("orrin").at === 2 && S.cr === 20;
      introGo("dry-cell");
      [P.x, P.y] = [6, 3.5];
      talk("dc-drinker", ["He sent ten. Here."]);
      O.straight = questOf("orrin").out === "straight" && S.cr === 10 && /Straight runner/.test(talk("dc-drinker", [])[0]);
      // he comes a few seconds after a side job ends: through the door, to the counter, and he has heard about it
      const man = personById("stranger"); // the bar was made afresh
      sim(12);
      W.walksIn = INTRO.waited && man.hidden && lifeOf("strangerin").state === "run";
      sim(20);
      W.atCounter = !man.hidden && lifeOf("strangerin").hidden && Math.hypot(man.x - 8.9, man.y - 6.4) < 0.3;
      W.comment = /^You're the runner, yeah\? Heard you carried Orrin's word/.test(introMeetTalk().text);
      fresh();
      talk("dc-drinker", ["What turn?", "I'll tell him."]);
      talk("q-dace", ["Orrin. He wants his thirty.", "I'll take it to him."]);
      talk("dc-drinker", ["He says he's broke. Nothing."]);
      O.pocket = questOf("orrin").out === "pocket" && S.cr === 20;
      fresh();
      talk("dc-drinker", ["What turn?", "I'll tell him."]);
      talk("q-dace", ["Pay, he says, or he tells the collectors about the cargo straps.", "Five. I never found you."]);
      O.tipoff = questOf("orrin").out === "tipoff" && S.cr === 15 && /Someone warned him/.test(talk("dc-drinker", [])[0]);
      introGo("well");
      O.daceGone = lifeOf("dace").hidden;
      // Tamsa's two bowls: shake Pim down, pay for him, or let him go
      const B = R.bowls;
      fresh();
      talk("well-cook", ["What boy?", "I'll talk to him."]);
      talk("q-pim", ["Give me two cells for the cook.", "(Take it.)"]);
      talk("well-cook", ["Here. Two, from Pim."]);
      B.took = questOf("bowls").out === "took" && S.cr === 8 && /nothing left/.test(talk("q-pim", [])[0]);
      fresh();
      talk("well-cook", ["What boy?", "I'll pay his two."]);
      B.paid = questOf("bowls").out === "paid" && S.cr === 6 && /Thanks, runner/.test(talk("q-pim", [])[0]);
      fresh();
      talk("well-cook", ["What boy?", "I'll talk to him."]);
      talk("q-pim", ["Run. She's coming."]);
      B.let = questOf("bowls").out === "let" && /gone/.test(talk("well-cook", [])[0]);
      introGo("well");
      B.pimGone = lifeOf("pim").hidden;
      // Kesh's high card: lose fair, cheat, or call the card under his wrist; the keeper hears about the cheat
      const C = R.cards;
      fresh();
      talk("q-kesh", ["Deal me in."]);
      C.lost = questOf("cards").out === "lost" && S.cr === 6;
      fresh();
      const ch = talk("q-kesh", ["Deal me in. (Palm a card.)"]);
      C.cheat = questOf("cards").out === "cheat" && S.cr === 12 && /quick hands/.test(talk("dc-keep", [])[0]);
      C.once = ch.length === 2; // a deed done ends the talk: no second hand
      fresh();
      talk("q-kesh", ["There's a card under your wrist."]);
      C.called = questOf("cards").out === "called" && S.cr === 10;
      fresh();
      S.cr = 1;
      C.broke = /two/.test(talk("q-kesh", ["Deal me in."]).pop()) && !questOf("cards").out && S.cr === 1;
      C.saved = (() => {
        questSet("cards", 0, "called");
        const d = saveData();
        fresh();
        applySave(d);
        return questOf("cards").out === "called";
      })();
      // overheard talk: the new scenes are in each place, loop, say their lines and pass the cutscene checker
      const T = R.talk;
      for (const [lv, ids] of [
        ["berth-row", ["rentdoor", "convoy"]],
        ["well", ["dark", "berthsold", "rumour"]],
        ["dry-cell", ["badrun", "kesh"]],
      ]) {
        introGo(lv);
        T[lv] = ids.every(id => {
          const L = lifeOf(id);
          return L && L.loop && L.sc.says.length >= 2 && !cutCheck(id, undefined, L.sc).filter(w => !/off screen|behind a wall|camera/.test(w.m)).length;
        });
      }
      fresh();
      INTRO.waited = true;
      return R;
    });
    for (const [k, what] of [
      ["wait", "the man is late: you are told to wait, he is not at the counter, a side job ends and he walks in to the counter, and he has heard of it"],
      ["orrin", "side job Orrin's thirty: carry the word to Dace, then hand over his ten, pocket it, or sell Orrin out (Dace leaves)"],
      ["bowls", "side job Two bowls short: shake Pim down for Tamsa, pay for him, or let him run (he leaves)"],
      ["cards", "side job High card: lose to Kesh fair, cheat him (the keeper hears), or call his card; once only; saved"],
      ["talk", "overheard talk: new conversations in Berth Row, the Well and the Dry Cell, looping, checked"],
    ])
      check("intro: " + what, Object.values(side[k]).every(Boolean), side[k]);
    const looks = await iv(() => {
      const r = {},
        w = LEVELS["berth-row"].people.find(p => p.id === "hob").wear;
      r.bald = w.style === "monk" && w.hair !== undefined; // bald on top, a fringe of hair round the sides and back
      r.belly = w.belly > 0 && w.build === 2; // a heavy man
      r.default = !("belly" in LOOK) && !LOOK.belly; // nobody else changes
      r.builds =
        typeof voxPerson === "function" &&
        !!voxPerson({ ...LOOK, ...w }, "stand") &&
        !!voxPerson({ ...LOOK, ...w, belly: 0 }, "stand");
      return r;
    });
    check(
      "hob: bald on top with side hair, a belly (data, default off), his look builds",
      Object.values(looks).every(Boolean),
      looks,
    );
    const tune = await iv(() => {
      const r = {};
      INTRO.on = false;
      introGo("dry-cell");
      P.x = 11.4;
      P.y = 8.2;
      P.a = -Math.PI / 2;
      sim(1);
      const mu = LIFE.list.find(L => L.id === "musician");
      r.plays = !!mu && !!mu.mus && mu.mus.loops >= 1; // a looping tune is laid ahead
      r.tune = !!TUNES.tired && TUNES.tired.bars.length === 0; // one instrument alone
      const near = mu.mus.vol;
      P.x = 2.6;
      P.y = 6.5;
      sim(1);
      r.louderNear = near > mu.mus.vol * 1.8 && mu.mus.vol > 0;
      introGo("well");
      sim(0.1);
      r.stopped = !mu.mus; // leaving the room stops it
      [P.x, P.y] = LEVEL.arrive; // just outside the bar door, in the Well
      sim(1);
      const leak = LIFE.list.find(L => L.id === "barhorn");
      r.leaks = !!leak && !!leak.mus && leak.sc.music.muffled; // faint and dull outside the door
      return r;
    });
    check(
      "life music: the musician's tune loops from his crate, louder near, stops when you leave; the Well hears it dull through the door",
      Object.values(tune).every(Boolean),
      tune,
    );
    {
      // the interior props (js/04e-interior.js): every agreed name exists, at real scale (1 cell = 2.2 m), wall things have no footprint
      const mp = await ic.newPage(),
        merrs = [];
      mp.on("pageerror", e => merrs.push(e.message));
      await mp.goto(URL);
      await mp.waitForTimeout(400);
      const pr = await mp.evaluate(() => {
        const names =
            "bed desk deskLamp wallShelf chairS armchair rug locker wardrobe toiletT basinT mirrorCab towelRail binS noticeBoard rib ventRound pipeRun doorPlate liftPanel handrail stripLamp barRound barStool backShelf tableR chairB riser stoolHigh micStand stall crateStack bench2 counterShop shutter signBox parapet column lampRing planterDead drainGrate".split(
              " ",
            ),
          h = n => PROP_M[n].Z * PROP_M[n].s * 2.2, // metres tall
          p = { m: "rug", x: 3, y: 3, fa: 0 },
          q = { m: "bed", x: 3, y: 3, fa: 0 };
        fitProp(p);
        fitProp(q);
        return {
          all: names.filter(n => !PROP_M[n]),
          bed: Math.abs(h("bed") - 0.9) < 0.1 && Math.abs(PROP_M.bed.X * PROP_M.bed.s * 2.2 - 2) < 0.1,
          desk: Math.abs(h("desk") - 0.75) < 0.05,
          locker: Math.abs(h("locker") - 1.9) < 0.1,
          chair: h("chairS") > 0.8 && h("chairS") < 0.9,
          rugFree: p.hx < 0 && q.hx > 0, // a rug blocks no one, a bed does
          oldRiser: PROP_M.riserWide.X > 100 && PROP_M.riser.X === 64,
          sets: !!(
            WV.room &&
            WV.bath &&
            WV.corr &&
            WV.liftcar &&
            WV.well &&
            WV.bar &&
            WTEX.w &&
            WTEX.s &&
            WTEX.l &&
            FLOOR_TEX.corrA &&
            CEIL_SETS.lift
          ),
        };
      });
      check(
        "interior props: every agreed prop exists at real scale, rugs and wall fittings block no one, the material sets are there",
        Object.values(pr).every(v => (Array.isArray(v) ? !v.length : v)) && !merrs.length,
        { pr, merrs },
      );
      await mp.close();
    }
    check("life music: the musician's tune loops from his crate, louder near, stops when you leave; the Well hears it dull through the door", Object.values(tune).every(Boolean), tune);
  Object.assign(SMK, { walk, looks });
};
