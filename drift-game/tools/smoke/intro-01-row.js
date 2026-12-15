// smoke checks, section "intro", part 1 of 4: run by tools/smoke.js (node drift-game/tools/smoke.js --only intro)
// SMK carries smoke.js's helpers and the names earlier parts of this section made; a part gives later parts what they use.
module.exports = async SMK => {
  const { URL, opened, ctx, check } = SMK;
    const ic = await ctx(),
      ip = await ic.newPage(),
      ierrs = [];
    ip.on("pageerror", e => ierrs.push(e.message));
    await ip.goto(URL + "#intro");
    await ip.waitForTimeout(700);
    await ip.evaluate(() => {
      window.sim = (sec, fn) => {
        for (let i = 0; i < sec * 60; i++) {
          if (i % 60 === 59 && window.gc) gc(); // native canvas memory grows unseen by the collector: collect each second
          TIME += 1 / 60;
          FDT = 1 / 60;
          if (fn && fn(i / 60) === false) break;
          updWalk(1 / 60);
          mdx = mdy = 0;
        }
      };
    });
    const iv = f => ip.evaluate(f);
    const start = await iv(() => ({
      on: INTRO.on && LEVEL.id === "berth-row" && INTRO.lock === "wake",
      black: $("cutFade").style.opacity === "1",
      bare: !S.armed && S.cr === INTRO_DATA.cells.start && GEAR_ST.worn.outfit === "undershirt",
      quest: QUEST_LOG[0].id === "job" && QUEST_LOG[0].steps.length === 5, // (the last: follow the man to the docks)
      people: !!personById("hob"),
    }));
    check(
      "intro: #intro starts in the bunk of Berth 31, black, in your undershirt, with its quest",
      Object.values(start).every(Boolean),
      start,
    );
    const wake = await iv(() => {
      let knocks = 0;
      const was = window.sfx;
      window.sfx = (k, ...r) => (k === "knock" && knocks++, was(k, ...r));
      sim(6);
      window.sfx = was;
      return { free: !INTRO.lock, clear: $("cutFade").style.display === "none", knocks, prompt: levelThing() === null && true };
    });
    check(
      "intro: three knocks, the picture comes up, you stand and have control",
      wake.free && wake.clear && wake.knocks >= 3,
      wake,
    );
    const door = await iv(() => {
      const r = {};
      P.x = 8.5;
      P.y = 10.2;
      P.a = -Math.PI / 2;
      sim(0.3);
      r.prompt = $("prompt").textContent.includes("open it");
      promptCB();
      sim(1.4);
      r.talk = !!TALK.p && TALK.p.id === "hob";
      r.early = TALK.shown === false || TALK.say.n >= TALK.say.text.length; // no answers before the line is out
      talkSkip();
      r.opener = TALK.say.text === "Rent. You're late again. Same payment as last time." && TALK.opts.length === 1;
      talkPick(0);
      talkSkip();
      r.hello = TALK.opts.length === 1 && TALK.opts[0][0] === "Why are you helping me?" && TALK.say.text.startsWith("Listen, I like you's");
      talkPick(0);
      talkSkip();
      r.why = TALK.node === "why" && TALK.say.text.startsWith("I know it's rough out here, kid.");
      talkPick(0);
      talkSkip();
      r.where = TALK.node === "where" && TALK.say.text.includes("get dressed first");
      const before = S.cr;
      talkPick(0);
      r.cutscene = CUT.on && CUT.sc.name === "hobcells";
      sim(16);
      r.cells = S.cr - before;
      r.done = !CUT.on && INTRO.step === 2;
      r.warns = cutCheck("hobcells").length;
      return r;
    });
    check(
      "intro: the door asks to be opened, Hob's talk has the one answer, and he hands over 5 cells",
      door.prompt && door.talk && door.hello && door.why && door.where && door.cutscene && door.cells === 5 && door.done && !door.warns,
      door,
    );
    check("intro: the door asks to be opened, Hob's talk has the one answer, and he hands over 5 cells", door.prompt && door.talk && door.early && door.opener && door.hello && door.why && door.where && door.cutscene && door.cells === 5 && door.done && !door.warns, door);
    const dress = await iv(() => {
      const r = {};
      P.x = 8.5;
      P.y = 10.0;
      P.a = -Math.PI / 2;
      sim(1);
      r.shut = DOORS[9 * MW + 8].open < 0.1;
      promptCB();
      r.notLike = $("toast").textContent.startsWith("Not like this.");
      r.undressed = GEAR_ST.worn.outfit === "undershirt";
      const l0 = JSON.stringify(myLook());
      P.x = 9.1;
      P.y = 10.4;
      P.a = Math.PI;
      sim(0.2);
      r.closet = $("prompt").textContent.includes("Get dressed");
      promptCB();
      sim(2);
      r.dressed = INTRO.dressed && INTRO.step === 3 && GEAR_ST.worn.outfit === "deckhand" && JSON.stringify(myLook()) !== l0;
      P.x = 8.5;
      P.y = 10.0;
      P.a = -Math.PI / 2;
      sim(1);
      r.opens = DOORS[9 * MW + 8].open > 0.9;
      const st = trackedStep();
      r.marked = stepText(st).startsWith("Go down to the bar") && !!st.where();
      return r;
    });
    check(
      "intro: the door will not open until you are dressed (Not like this.); the closet changes your look; then it opens; the compass marks the bar",
      Object.values(dress).every(Boolean),
      dress,
    );
    const life = await iv(() => {
      const r = {};
      const people = new Set(),
        scenes = new Set();
      for (const L of LIFE.list)
        for (const id of L.sc.order) {
          const a = L.sc.actors[id];
          if (!a.prop && !a.item && L.sc.cast[id].opts.hidden === undefined) (people.add(L.id + id), scenes.add(L.id));
        }
      r.people = people.size;
      r.scenes = scenes.size;
      r.rooms = LEVEL.holds.length;
      // the shove: walk up, two runners argue, one shoves the other into his room, follows, the door shuts
      P.x = 13.5;
      P.y = 8.3;
      P.a = 0;
      sim(1);
      r.started = lifeOf("shove").state === "run";
      let touched = 0,
        acted = 0;
      sim(24, () => {
        const L = lifeOf("shove");
        if (L.t > 4.6 && L.t < 5.0 && touched === 0) touched = actorAt(L.sc, "venn", L.t).y < 6.9 ? 1 : 0;
        // the push is acted: Tarn's hands on Venn's chest, Venn thrown back on backward steps still facing him, then his hand on the frame
        if (L.t > 4.28 && L.t < 4.4 && !acted) {
          const v = actorAt(L.sc, "venn", L.t),
            push = actorAt(L.sc, "tarn", 4.08).hands,
            grip = actorAt(L.sc, "venn", 4.9).hands;
          acted =
            push && push.L.now.tgt && push.R.now.tgt && push.R.now.tgt.part === "chest" && v.mv && v.back &&
            Math.abs(angDiff(v.fa, Math.PI / 2)) < 0.3 && grip && grip.R.now.tgt && !!grip.R.now.tgt.n
              ? 1
              : 2;
        }
      });
      r.acted = acted === 1;
      const L = lifeOf("shove"),
        t = actorAt(L.sc, "tarn", L.t),
        v = actorAt(L.sc, "venn", L.t);
      r.inside = t.y < 5 && v.y < 5 && lifeOf("shove").state === "done";
      r.pushed = touched === 1;
      r.doorShut = DOORS[6 * MW + 17].hold === 0 && DOORS[6 * MW + 17].open < 0.05;
      // the lines were barked (and heard) while you were near
      r.spoke = LIFE.speakers.some(s => s.bark);
      // the other scenes run: loops wrap, the steam leak and sparks put particles up
      sim(3);
      r.fx = FXC > 0;
      r.noWarns = LIFE.list.every(
        q => cutCheck(q.sc.name, undefined, q.sc).filter(w => !/off screen|behind a wall|camera/.test(w.m)).length === 0,
      );
      return r;
    });
    check(
      "intro: Berth Row has 8+ people in 6+ scenes; the shove runs (push, stagger into the room, door shuts, shouting)",
      life.people >= 8 &&
        life.scenes >= 6 &&
        life.started &&
        life.inside &&
        life.pushed &&
        life.acted &&
        life.doorShut &&
        life.spoke &&
        life.fx,
      life,
    );
    // a life scene's focus cue (18v-focus): looking away as the shove starts, your view is drawn round to it and held softly
    // (closer in, the rest of the place hushed, its people acted every frame); a hard flick of the mouse breaks free and it
    // stops pulling; left alone it lets go after `focus off` (the door shut)
    const focus = await iv(() => {
      const r = {},
        L = lifeOf("shove"),
        mid = () => Math.atan2((actorAt(L.sc, "tarn", L.t).y + actorAt(L.sc, "venn", L.t).y) / 2 - P.y, 17.5 - P.x);
      P.x = 22.4;
      P.y = 8.6;
      P.a = Math.PI - 0.8;
      lifeStart("shove");
      sim(6, () => L.t < 4.3);
      r.turned = Math.abs(angDiff(P.a, mid())) < 0.35 && ATTN.w > 0.5;
      r.closer = P.fov > 1.1 && L.sc.vip && lifeHush(lifeOf("dice")) < 0.8;
      mdx = 300;
      sim(1 / 60);
      const a0 = P.a;
      sim(0.5);
      r.broke = ATTN.free && Math.abs(P.a - a0) < 0.01;
      lifeStart("shove");
      P.a = Math.PI - 0.8;
      sim(14, () => L.t < 9.6);
      r.letGo = ATTN.w < 0.15 && Math.abs(P.fovK - 1) < 0.03;
      L.t = L.dur;
      sim(0.1);
      return r;
    });
    check("life: a focus cue draws your view to the shove and holds it softly; a hard flick breaks free; it lets go when the door shuts", Object.values(focus).every(Boolean), focus);
    const bdoors = await iv(() => {
      const r = {},
        berth = [];
      for (const dx of [2, 5, 8, 11, 14, 17, 20, 23, 26]) for (const y of [6, 9]) berth.push(y * MW + dx);
      r.real = berth.every(k => DOORS[k] && MAP[(k / MW) | 0][k % MW] === "D" && CUR.dtex[k]);
      r.shutByDefault = [2, 8, 11, 23].every(dx => LEVEL.holds.some(h => h[0] === dx && h[1] === 6 && h[2] === 0));
      // E on a locked door: Locked.; E on an unlocked one slides it open, and it shuts again when you leave
      P.x = 8.5;
      P.y = 7.5;
      P.a = -Math.PI / 2;
      sim(0.3);
      r.lockedPrompt = $("prompt").textContent.includes("Door");
      promptCB();
      r.locked = $("toast").textContent === "Locked." && DOORS[6 * MW + 8].open < 0.1;
      P.x = 23.5;
      P.y = 7.5;
      P.a = -Math.PI / 2;
      sim(0.3);
      r.freePrompt = $("prompt").textContent.includes("open it");
      promptCB();
      sim(0.9);
      r.opened = DOORS[6 * MW + 23].open > 0.9;
      P.x = 30;
      P.y = 8;
      sim(1.2);
      r.closed = DOORS[6 * MW + 23].open < 0.1;
      // a door that opens by itself: someone looks out of the first berth, then goes back in and it shuts
      P.x = 4.6;
      P.y = 8.0;
      P.a = -Math.PI / 2;
      lifeStart("peek");
      let max = 0;
      sim(23, () => void (max = Math.max(max, DOORS[6 * MW + 2].open)));
      r.lifeOpens = max > 0.9 && DOORS[6 * MW + 2].open < 0.1;
      return r;
    });
    check(
      "intro: every berth door is a real sliding door (shut ones held shut); locked ones say Locked., unlocked ones open with E; life scenes open and shut theirs",
      Object.values(bdoors).every(Boolean),
      bdoors,
    );
    const lift = await iv(() => {
      const r = {};
      const L0 = LEVEL.lift;
      [P.x, P.y, P.a] = L0.arrive;
      sim(0.4);
      r.prompt = $("prompt").textContent.includes("Lift panel");
      promptCB && promptCB();
      sim(1.5);
      r.shut = DOORS[L0.door[1] * MW + L0.door[0]].open < 0.05 && !!INTRO.ride;
      const pit = P.pitch;
      sim(0.5);
      r.sways = Math.abs(P.pitch - pit) > 0.01; // the car rocks the view gently
      r.lamps = DLIGHTS.some(l => l.k === "shaft" && l.lv > 0.05) || (sim(0.4), DLIGHTS.some(l => l.k === "shaft" && l.lv > 0.05)); // lamps slide past
      const x = P.x;
      sim(1.5);
      r.still = Math.abs(P.x - x) < 0.01;
      for (let k = 0; k < 9 && INTRO.ride; k++) sim(10, () => !!INTRO.ride); // the next level is built behind the shut doors in 5 ms slices of real time, so a slow machine needs more frames: wait for it
      r.arrived = LEVEL.id === "well" && !INTRO.ride;
      r.keeps = S.cr === 8 && INTRO.dressed;
      sim(3);
      r.open = DOORS[LEVEL.lift.door[1] * MW + LEVEL.lift.door[0]].open > 0.9;
      return r;
    });
    check("intro: the lift: press the panel, doors shut, a heavy ride, doors open on the well (and you keep your things)", Object.values(lift).every(Boolean), lift);
    const unarmed = await iv(() => ({ well: LEVEL.id === "well", unarmed: S.armed === false, wide: LEVEL.lift.doors.length >= 2 && liftDoors().length >= 2 }));
    check("intro: you arrive in the Well unarmed, through a wide lift", Object.values(unarmed).every(Boolean), unarmed);
    const save = await iv(() => {
      saveGame();
      INTRO.step = 1;
      INTRO.dressed = false;
      loadGame();
      return { step: INTRO.step === 3 && INTRO.dressed, quest: QUEST_LOG[0].id === "job", level: LEVEL.id === "well" };
    });
    check("intro: your place in the intro is in the save", Object.values(save).every(Boolean), save);
    // ---- the Well (content/levels/well.js, content/life/well.js) and level exits (18u) ----
    const well = await iv(() => {
      const r = {};
      INTRO.on = false;
      introGo("well");
      const G = WELL_GEO, fh = (x, y) => CUR.fh[(y | 0) * MW + (x | 0)];
      r.size = LEVEL.w >= 30 && LEVEL.ceil >= 6;
      r.lift = !!DOORS[LEVEL.lift.door[1] * MW + LEVEL.lift.door[0]] && LEVEL.lift.look && LEVEL.doorStyle === "frame" && LEVEL.lift.verb === "go up";
      r.shops = ["hall", "store", "loan", "debt", "clinic"].every(k => G.unit[k]) && Object.keys(G.shops).length >= 10;
      const bd = G.barDoor;
      r.doors = !!DOORS[Math.floor(bd.y) * MW + Math.floor(bd.x)] && Object.keys(DOORS).length >= 4; // the Dry Cell's pair, the lift's pair (the Hiring Hall is an open bay now)
      r.floorh = LEVEL.floorh.length === LEVEL.h && Math.max(...LEVEL.floorh.flat()) === 3 && Math.min(...LEVEL.floorh.flat()) === 0 && !!CUR.fh;
      // the plan's pieces: stalls, benches, the lamp ring, a pier every 4 cells along each gallery, few props
      r.dress = G.stalls.length >= 3 && PROPS.filter(p => p.m === "bench2").length >= 4 && PROPS.some(p => /^lampRing/.test(p.m));
      r.rhythm = G.piers.every(([x, y]) => MAP[y][x][0] === "I" && MAP[y][G.W - 1 - x][0] === "I") && G.piers.filter(q => q[0] === 5).every((q, i, a) => !i || q[1] - a[i - 1][1] === 4) && PROPS.length <= 260;
      r.chats = typeof addChat !== "function" || LIFE.list.every(L => L.sc.order.every(id => { const a = L.sc.actors[id]; return a.item || a.prop || a.hidden || (LIFE_CHAT[L.sc.name] || {})[id]; }));
      let people = 0;
      for (const L of LIFE.list) if (!L.event) for (const id of L.sc.order) { const a = L.sc.actors[id]; if (a && !a.item && !a.prop && !a.hidden) people++; } // (not the docks warden's second scene, `dockpass`: the same man)
      r.people = people >= 25 && people <= 55 ? true : people;
      // ONE way down, on the axis from the lift to the bar: every step along it is a step you can walk (0.25 or less), 3 down to 0
      let worst = 0, mono = true;
      for (let y = 27; y > 3; y--) { const d = fh(16, y) - fh(16, y - 1); worst = Math.max(worst, d); if (d < 0) mono = false; }
      r.stair = mono && worst <= 0.26 && fh(16, 27) === 3 && fh(16, 3) === 0 && fh(16, 16) === 1.5;
      // every edge where the floor drops more than a step has a rail, and stops you; the stair is the only way between floors
      let edges = 0;
      for (let y = 1; y < MH - 1; y++)
        for (let x = 1; x < MW - 1; x++)
          for (const [ax, ay] of [[1, 0], [0, 1]])
            if (MAP[y][x] === "." && MAP[y + ay][x + ax] === "." && Math.abs(fh(x, y) - fh(x + ax, y + ay)) > MOVE.stepH) edges++;
      const railed = PROPS.reduce((n, p) => n + (/^wellRail[A-Za-z]*\d$/.test(p.m) ? +p.m.slice(-1) : 0), 0); // (worn ones too, 04h)
      r.rails = edges > 60 && railed === edges ? true : [edges, railed];
      Object.assign(P, { x: 10.5, y: 23.6, a: -Math.PI / 2, vx: 0, vy: 0 }); // on the deck, walking at the rail
      keys.KeyW = true; sim(1.5); keys.KeyW = false;
      r.stops = P.y > 23.1 && fh(P.x, P.y) === 3;
      // built from floors, walls and rails only: no parapet tiles (what drew badly in the old hall)
      r.plain = !MAP.some(row => row.includes("R")) && CUR.step === "S";
      // the arrival: from the top of the stair you see down it, over every step, to the Dry Cell's door
      {
        const sx0 = 16, sy0 = 23.5, eye = 3.6, tx = bd.x, ty = bd.y + 0.6, tz = 0.5;
        let clear = true;
        for (let q = 0.02; q < 0.98 && clear; q += 0.005) {
          const x = sx0 + (tx - sx0) * q, y = sy0 + (ty - sy0) * q, z = eye + (tz - eye) * q;
          if (MAP[y | 0][x | 0] !== "." || fh(x, y) > z) clear = false;
        }
        r.arrival = clear && Math.abs(LEVEL.spawn[0] - bd.x) < 0.01; // and the lift stands on the same axis as the door
      }
      // life scenes run near you
      Object.assign(P, { x: 16, y: 17, a: 0 });
      sim(5);
      r.running = LIFE.list.filter(L => L.state === "run").length >= 3;
      // the quest points at the bar door while you are in the Well
      INTRO.on = true; INTRO.step = 3; INTRO.dressed = true; introQuest(true);
      const w = QUEST_LOG.find(q => q.id === "job").steps[2].where();
      r.where = !!w && Math.abs(w.x - bd.x) < 1 && Math.abs(w.y - bd.y) < 1;
      INTRO.on = false; introQuest(false);
      return r;
    });
    check("well: a stepped atrium with a lift, five units and the bar on one axis, real doors, floors 3 / 1.5 / 0, one stair of walkable steps, a rail on every drop, piers every 4 cells, stalls, benches, a lamp ring, 25-55 people who talk, the bar seen from the stair's top, life running, the quest marks the bar", Object.values(well).every(v => v === true), well);
  Object.assign(SMK, { ic, ierrs, iv, start, door, dress, life, lift, save, well });
};
