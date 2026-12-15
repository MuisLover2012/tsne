// smoke checks, section "lift": run by tools/smoke.js (node drift-game/tools/smoke.js --only lift)
// SMK carries smoke.js's helpers and the names earlier parts of this section made; a part gives later parts what they use.
module.exports = async SMK => {
  const { URL, b, opened, ctx, check, section } = SMK;
    // ---- the rework's lift, talk and flow (content/lift-car.js, 18w-chat, 18u, 09-ui) ----
    // the rides draw hundreds of frames and build the Well again and again, which fills a page with gigabytes: the section runs on
    // three fresh pages, one for each group of checks
    let rc, rp;
    const rerrs = [],
      rv = f => rp.evaluate(f),
      openLift = async () => {
        if (rc) await rc.close();
        rc = await ctx();
        rp = await rc.newPage();
        rp.on("pageerror", e => rerrs.push(e.message));
        await rp.goto(URL + "#intro");
        await rp.waitForTimeout(700);
        await rv(() => {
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
          sim(6);
        });
      };
    await openLift();
    const hud = await rv(() => {
      const r = {};
      sim(0.2);
      updHud(1 / 60);
      r.bare = $("hud").textContent === "" && $("ammo").textContent === "" && $("cr").textContent === "";
      S.cr += 5;
      sim(0.2);
      updHud(1 / 60);
      r.cells = $("cr").textContent.includes("8 PC") && $("hud").textContent === "";
      for (let i = 0; i < 300; i++) updHud(1 / 60);
      r.fades = $("cr").textContent === "";
      INTRO.on = false;
      updHud(1 / 60);
      r.normal = $("hud").textContent.includes("HEALTH"); // outside the intro the combat HUD is back
      INTRO.on = true;
      S.armed = true;
      P.gun = 1;
      introGo("berth-row");
      r.noGun = !S.armed && P.gun === 0;
      return r;
    });
    check("intro: no combat HUD (cells show when they change), and a level change leaves you unarmed with the gun down", Object.values(hud).every(Boolean), hud);
    const esc = await rv(() => {
      const r = {};
      sim(0.1);
      P.x = 8.5;
      P.y = 10.2;
      P.a = -Math.PI / 2;
      sim(0.3);
      promptCB();
      sim(1.4);
      talkKey("Escape");
      sim(0.3);
      r.talkOffer = $("prompt").style.display === "block" && $("prompt").textContent.includes("Talk to Hob") && !$("prompt").textContent.includes("open it");
      promptCB();
      sim(0.1);
      r.again = !!TALK.p && TALK.p.id === "hob";
      return r;
    });
    check("intro: Esc in Hob's talk leaves 'Talk to Hob' at the open door, not 'open it'", Object.values(esc).every(Boolean), esc);
    const open1 = await rv(() => {
      const r = {};
      endTalk();
      sim(0.2);
      INTRO.step = 1;
      INTRO.opened = false;
      INTRO.lock = null;
      INTRO.dressed = false;
      INTRO.hint = true;
      INTRO.said = 0; // the first call names him
      introCall(true);
      P.x = 8.5;
      P.y = 10.0;
      sim(0.3);
      r.voice = $("introvoice").style.display === "block" && $("introvoice").textContent.includes("It's Hob");
      r.hint = $("introhint").style.display === "block" && $("introhint").textContent.includes("open the door");
      INTRO.opened = true;
      INTRO.hint = false;
      introNote("hint", null);
      introNote("voice", null);
      INTRO.step = 2;
      P.x = 9.1;
      P.y = 10.4;
      P.a = Math.PI;
      sim(0.3);
      r.locker = $("prompt").textContent.includes("Get dressed");
      return r;
    });
    check("intro: Hob calls through the door (his name, the rent), a first-time hint says E, and the locker prompt says Get dressed", Object.values(open1).every(Boolean), open1);
    const empty = await rv(() => {
      const r = {};
      INTRO.on = true;
      openSuit(1);
      r.cats = ITEM_CATS.every(c => c.items().length === 1 && c.items()[0].id === "none");
      r.slots = wornSlots().every(w => !w[2]);
      r.text = !/Skitter|Warden|Hush|Vest|Charge packs/.test($("menu").textContent);
      closeSuit();
      return r;
    });
    check("intro: the suit menu is empty in the intro (no weapons, armour, gear or quick slots)", Object.values(empty).every(Boolean), empty);
    const grog = await rv(() => {
      const r = {},
        pour = CHATS["dc-keep"]().opts[0][2];
      S.cr = 3;
      r.short = /Grog's 5/.test(pour()) && S.cr === 3;
      S.cr = 8;
      r.paid = pour() === null && S.cr === 3;
      return r;
    });
    check("intro: a chat answer can run an action: the Dry Cell keeper takes 5 cells for grog (and says so when you are short)", Object.values(grog).every(Boolean), grog);
    // ---- bug sweep (round 3, B): fixes found by playing the intro through ----
    const nofight = await rv(() => {
      const r = {},
        key = code => dispatchEvent(new KeyboardEvent("keydown", { code })) || dispatchEvent(new KeyboardEvent("keyup", { code }));
      INTRO.on = true;
      INTRO.lock = null;
      S.armed = false;
      THROWN.length = 0;
      for (const k of ["KeyH", "Tab", "Digit1", "Digit2", "KeyT", "KeyG", "KeyN"]) key(k);
      sim(0.5);
      r.noGun = !S.armed && P.gun === 0 && !/Sidearm|Main|Warden|Skitter/.test($("toast").textContent);
      r.noThrows = THROWN.length === 0;
      r.noFists = melee() === null && takedownTarget() === null;
      return r;
    });
    check("intro: no gun, throws, stims or fists in the intro (H, Tab, 1, 2, T, G, N, Q do nothing)", Object.values(nofight).every(Boolean), nofight);
    const words = await rv(() => {
      const r = {};
      Object.assign(INTRO, { on: true, step: 3, dressed: true, lock: null, met: false, waited: true }); // he is there (not late)
      introQuest(true);
      introGo("berth-row");
      r.row = stepText(trackedStep()).includes("end of the row");
      introGo("well");
      r.well = !/end of the row/.test(stepText(trackedStep())) && /Well/.test(stepText(trackedStep()));
      INTRO.step = 3;
      introGo("dry-cell");
      r.barToast = $("toast").style.display !== "none" && $("toast").textContent.includes("Meet the man");
      const st = personById(LEVEL.meet.who);
      P.x = st.x - 1.2;
      P.y = st.y;
      P.a = 0;
      sim(0.3);
      r.talk = TALK.p === st && $("prompt").style.display === "none"; // he speaks as you come near: no "Talk to Stranger" under his line
      endTalk();
      return r;
    });
    check("intro: the quest line fits where you are (no 'lift at the end of the row' in the Well), the bar names the next step, no prompt under a talk", Object.values(words).every(Boolean), words);
    const storey = await rv(() => {
      introGo("well");
      if (!CUR.fh) return { flat: true };
      const at = (x, y) => CUR.fh[(y | 0) * MW + (x | 0)];
      for (const L of LIFE.list)
        for (const id of L.sc.order) {
          const a = L.sc.actors[id],
            q = actorAt(L.sc, id, L.t);
          if (a.prop || a.item || !q.vis) continue;
          for (let k = 0; k < 24; k++) {
            const x = q.x + Math.cos(k / 3.82) * 1.2,
              y = q.y + Math.sin(k / 3.82) * 1.2;
            if (!spotFree(x, y, 0.28) || Math.abs(at(x, y) - at(q.x, q.y)) <= 1) continue;
            P.x = x;
            P.y = y;
            P.a = Math.atan2(q.y - y, q.x - x);
            return { tried: L.id + "/" + id, none: !chatFind() && !personInFront(1.6) };
          }
        }
      return { none: true };
    });
    check("intro: no 'Talk to' a person a storey above or below you in the Well", storey.flat || storey.none, storey);
    const fresh = await rv(() => {
      Object.assign(INTRO, { on: true, step: 1, dressed: false, lock: null, opened: true });
      introGo("berth-row");
      saveGame();
      INTRO.on = false; // as a fresh page: the room is remade before the intro's part of the save is back
      personById("hob").talk = null;
      loadGame();
      const h = personById("hob");
      return { talk: h.talk === introHobTalk, shut: !INTRO.opened, step: INTRO.step === 1 };
    });
    check("intro: a save loaded on a fresh page gives Hob his talk back (not a stranger's line) and your door shut", Object.values(fresh).every(Boolean), fresh);
    const metAgain = await rv(() => {
      introGo("dry-cell");
      INTRO.met = true;
      const t = introMeetTalk();
      INTRO.met = false;
      return { other: t.text !== introMeetTalk().text && t.opts.length === 1 };
    });
    check("intro: once met, the man at the bar has a line for after (not his first line again)", metAgain.other, metAgain);
    const outDoor = await rv(() => {
      introGo("dry-cell");
      const t = CUR.things.find(t => t.n === "The Well");
      return { out: !!t && t.a() === "go out" };
    });
    check("intro: the Dry Cell's door back to the Well says 'go out', not 'go in'", outDoor.out, outDoor);
    const hobChat = await rv(() => ({ chat: (LIFE_CHAT.hobround || {}).hob === "row-hob" && !!CHATS["row-hob"] }));
    check("intro: Hob on his round after the cells has his own word for you (not a stranger's brush-off)", hobChat.chat, hobChat);
    const unseen = await rv(() => {
      introGo("dry-cell");
      const st = personById(LEVEL.meet.who),
        was = [st.hidden, INTRO.met];
      INTRO.met = true; // no meeting trigger
      Object.assign(P, { x: st.x - 1, y: st.y, a: 0 });
      st.hidden = true;
      const r = { none: personInFront(1.6) !== st };
      [st.hidden, INTRO.met] = was;
      r.seen = personInFront(1.6) === st;
      return r;
    });
    check("people: someone hidden is never 'in front of you' (no 'Talk to' a person who isn't there)", unseen.none && unseen.seen, unseen);
    const cut = await rv(() => {
      const r = {},
        R = { v: 0.5 };
      Object.assign(INTRO, { on: true, step: 1, lock: null, paid: false });
      introGo("berth-row");
      INTRO.ride = R;
      transitHum(R, true);
      r.hummed = !!(R.hum && R.hum.out);
      loadGame(); // a load in the middle of a ride
      r.hushed = !INTRO.ride && !!R.hum.dead;
      Object.assign(INTRO, { step: 1, lock: "cells", paid: false });
      const c0 = S.cr;
      playScene(INTRO_DATA.cellsScene);
      cutEnd(true); // skipped at once, before his hand reached yours
      r.paid = S.cr === c0 + INTRO_DATA.cells.give && INTRO.step === 2;
      return r;
    });
    check("intro: a load mid-ride stops the lift's hum; skipping Hob's hand-over still gives you the 5 cells", Object.values(cut).every(Boolean), cut);
    const car = await rv(() => {
      const r = {},
        key = c => JSON.stringify([c.props.map(p => [p[0], p[4] ?? 0]).sort(), c.rects.map(q => q[2] - q[0] + 1), c.doors.length, c.lamps.length]);
      const cars = ["N", "E", "S", "W"].map(f => liftCar({ x: 4, y: 4, face: f }));
      r.same = cars.every(c => key(c) === key(cars[0]));
      r.pair = cars.every(c => c.pairs.length === 1 && c.doors.length === 2 && Math.abs(c.doors[0][0] - c.doors[1][0]) + Math.abs(c.doors[0][1] - c.doors[1][1]) === 1);
      r.arrive = cars.every((c, i) => Math.abs(Math.hypot(c.lift.arrive[0] - 5, c.lift.arrive[1] - 5) - 0.1) < 0.01);
      r.panel = cars.every(c => !!c.lift.panel && c.lift.verb === "go down");
      return r;
    });
    check("lift car: four faces give one identical car (same props, size, lamps, a door pair, the same spot)", Object.values(car).every(Boolean), car);
    await openLift();
    const ride = await rv(() => {
      const r = {},
        fades = [];
      if (TALK.p) endTalk();
      INTRO.on = true;
      INTRO.step = 3;
      INTRO.dressed = true;
      INTRO.lock = null;
      introFade(0);
      introGo("lift-test");
      const A = LEVEL.lift.arrive;
      P.x = A[0];
      P.y = A[1];
      P.a = A[2] - 0.4; // you have turned a little, toward the panel
      S.cr = 8;
      sim(0.4);
      r.prompt = $("prompt").textContent.includes("go down");
      const a0 = LEVEL.lift.arrive[2],
        rel = [P.x - A[0], P.y - A[1]];
      promptCB();
      let swapped = null,
        before = null,
        diff = -1,
        swapAt = -1;
      const ms = [],
        ups = [], // the update alone (the lift's own work)
        shot = () => Uint32Array.from(U32);
      for (let i = 0; i < 12 * 60 || ((INTRO.ride || INTRO.arrive) && i < 90 * 60); i++) {
        // (12 s at least; on a slow machine the build takes more frames, so it runs until the doors have opened)
        if (i % 60 === 0 && window.gc) gc(); // (outside the timing, like the speed check's)
        const id = LEVEL.id,
          t0 = performance.now();
        sim(1 / 60);
        ups.push(performance.now() - t0);
        renderWalk();
        present();
        ms.push(performance.now() - t0);
        fades.push(INTRO.fade);
        if (LEVEL.id !== id) {
          // the frame that built the next level: the car stood still, so the picture should be the one before
          swapAt = i;
          const now = shot();
          let n = 0;
          for (let k = 0; k < now.length; k += 7) for (const sh of [0, 8, 16]) n += Math.abs(((now[k] >> sh) & 255) - ((before[k] >> sh) & 255));
          diff = n / ((now.length / 7) * 3); // the mean difference of a colour channel (two frames in a row differ by about 1)
        }
        if (swapped === null && LEVEL.id === "lift-test-b") swapped = liftDoors().every(d => d.open < 0.1);
        before = shot();
      }
      const med = [...ms].sort((a, b) => a - b)[ms.length >> 1];
      // no frame of the ride is long, the swap's included: the lift's own work is the update (the swap's builds only the map and the
      // light round the car), timed against the median frame so a busy machine does not fail it; one frame may be slow for the
      // machine's own reasons (a garbage collection). The drawing is the renderer's (its spikes are not the ride's)
      const second = a => [...a].sort((p, q) => q - p)[1];
      r.noHitch = second(ups) < Math.max(50, med * 3) && ups[swapAt] < Math.max(50, med * 3);
      r.swapStill = swapAt > 0 && diff < 5; // the swap frame looks like the frame before it
      r.info = [+Math.max(...ms).toFixed(1), +med.toFixed(1), +ups[swapAt].toFixed(1), swapAt, +diff.toFixed(2)];
      const B = LEVEL.lift.arrive;
      r.swapShut = swapped === true;
      r.never = Math.max(...fades) === 0; // no black, no blink
      r.there = LEVEL.id === "lift-test-b" && !INTRO.ride && !INTRO.arrive;
      const dr = Math.hypot(P.x - B[0], P.y - B[1]);
      r.spot = Math.abs(dr - Math.hypot(...rel)) < 0.02 && Math.abs(angDiff(P.a, B[2] - 0.4)) < 0.02; // the same place and eye in the same car
      r.open = liftDoors().every(d => d.open > 0.9);
      r.keeps = S.cr === 8 && !S.armed;
      r.back = $("prompt").textContent.includes("go up");
      return r;
    });
    check("lift: doors shut together, the next level loads behind them, you stand in the same place of the same car, no blink, no long frame (the swap frame looks like the one before it), doors open", Object.values(ride).every(Boolean), ride);
    // the ride from Berth Row to the next place, drawn frame by frame as a player who has stood in the row a while sees it
    await openLift();
    const heavy = await rv(() => {
      const r = {};
      if (TALK.p) endTalk();
      INTRO.on = true;
      INTRO.step = 3;
      INTRO.dressed = true;
      INTRO.lock = null;
      introFade(0);
      introGo("berth-row");
      S.armed = false;
      while (LAZY.length) warmModels(50); // the row's models are made by now
      const A = LEVEL.lift.arrive,
        to = LEVEL.lift.to;
      [P.x, P.y, P.a] = A;
      sim(0.3);
      promptCB();
      const R0 = INTRO.ride,
        up = [],
        all = [],
        v = [],
        eye = [],
        door = [],
        lamp = [],
        lv = [];
      let swapAt = -1,
        n = 0;
      while ((INTRO.ride || INTRO.arrive) && n++ < 60 * 20) {
        if (n % 60 === 1 && window.gc) gc();
        const id = LEVEL.id,
          t0 = performance.now();
        sim(1 / 60);
        const t1 = performance.now();
        renderWalk();
        present();
        up.push(t1 - t0);
        all.push(performance.now() - t0);
        if (LEVEL.id !== id) swapAt = up.length - 1;
        const R = INTRO.ride;
        v.push(R ? R.v : 0);
        eye.push(P.vz);
        door.push(liftDoors()[0].open);
        lamp.push(R ? R.lamp : null);
        lv.push(Math.max(0, ...DLIGHTS.filter(l => l.k === "shaft").map(l => l.lv)));
      }
      const med = a => [...a].sort((p, q) => p - q)[a.length >> 1];
      r.arrived = LEVEL.id === to && swapAt > 0 && !INTRO.ride && !INTRO.arrive;
      // no stall: the swap builds the map and the light round the car only; the rest of the light, the nav grid and the people's
      // models are made over the next frames, behind the still, shut doors (before: the swap frame's update took 100 to 200 ms)
      // (times against the median frame, so a busy machine does not fail it; one frame may be slow for the machine's own reasons)
      const second = a => [...a].sort((p, q) => q - p)[1];
      r.noStall = second(up) < Math.max(50, med(all) * 3);
      r.swapLight = !BAKE && NAVLATE >= MH; // and all of it was done before the doors opened
      // the swap's own work, timed alone (the best of three): building the next place with its light round the car only is a
      // fraction of a whole build
      const best = f => Math.min(...[0, 1, 2].map(() => ((f.t0 = performance.now()), f(), performance.now() - f.t0)));
      const near = best(() => {
          BUILD_NEAR = [...LEVELS[to].lift.at, 2.5];
          introGo(to);
          BUILD_NEAR = null;
        }),
        whole = best(() => introGo(to));
      while (!buildMore(1e9));
      r.swapCheap = near < Math.max(25, whole * 0.6);
      r.info = {
        maxUpdate: +Math.max(...up).toFixed(1),
        swapUpdate: +up[swapAt].toFixed(1),
        swapFrame: +all[swapAt].toFixed(1),
        medFrame: +med(all).toFixed(1),
        swapBuild: +near.toFixed(1),
        wholeBuild: +whole.toFixed(1),
      };
      return { r, v, eye, door, lamp, lv, vc: R0.vc, swapAt };
    });
    check("lift: Berth Row to the next place, every frame drawn: no frame's update stalls, not even the swap's (the light and nav grid are finished over the next frames before the doors open)", Object.values(heavy.r).every(Boolean), heavy.r);
    {
      // eased: the car's speed, your eye and the doors change by small steps each frame; the car sags as the brake lets go and bobs
      // back after the stop; the shaft's lamps pass the gap at the car's speed and are dark when it stops
      const { v, eye, door, lamp, lv, vc, swapAt } = heavy,
        step = a => Math.max(...a.slice(1).map((x, i) => Math.abs(x - a[i]))),
        e = {};
      e.speed = Math.max(...v) > 0.99 && step(v) < 0.025 && v[0] === 0 && v[v.length - 1] === 0;
      e.sagAndBob = Math.min(...v) < -0.01;
      const give = Math.max(...eye.map(Math.abs));
      e.knees = give > 0.004 && give < 0.03 && step(eye) < 0.002;
      e.doors = door[0] > 0.98 && step(door) < 0.03 && door[door.length - 1] > 0.99;
      const rate = [];
      for (let i = 1; i < v.length; i++) if (v[i] > 0.3 && lamp[i] !== null && lamp[i - 1] !== null) rate.push(Math.abs(lamp[i] - lamp[i - 1]) / (v[i] * vc));
      e.lampsAtSpeed = rate.length > 30 && rate.every(q => Math.abs(q * 60 - 1) < 0.08);
      e.darkAtStop = lv[swapAt] < 0.01;
      e.info = { maxStep: +step(v).toFixed(4), give: +give.toFixed(4), doorStep: +step(door).toFixed(3) };
      check("lift: eased motion: the car gathers speed and slows on S-curves (no jump), sags and bobs on its ropes, your knees give, the doors ease, the gap's lamps pass at its speed", Object.values(e).every(Boolean), e);
    }
    await openLift();
    const chat = await rv(() => {
      const r = {};
      introGo("berth-row");
      INTRO.on = false;
      INTRO.lock = null;
      addChat("t-ketch", {
        text: "Rent's up again.",
        opts: [
          ["Up how much?", "Two cells."],
          ["Who owns the row?", { text: "Hob.", opts: [["Right.", null]] }],
        ],
      });
      addLifeScene(`
scene chattest "chat test"
cast ketch = look "{'skin':3,'hair':15}" at 14.5 7 face W name "Ketch" chat t-ketch
cast dara = look "{'skin':4,'hair':0}" at 16.5 7.4 face E name "Dara"
0 wait 1
`);
      addLife("chattest", [{ scene: "chattest", always: true }]);
      const life0 = LEVEL.life;
      LEVEL.life = "chattest";
      lifeInit();
      window.life0 = life0;
      r.parsed = LIFE_CHAT.chattest && LIFE_CHAT.chattest.ketch === "t-ketch" && !!LIFE.list[0].sc.actors.ketch;
      P.x = 15.6;
      P.y = 7;
      P.a = Math.PI;
      P.pitch = 0;
      sim(0.5);
      r.offer = $("prompt").textContent.includes("Talk to Ketch");
      const t0 = LIFE.list[0].t;
      promptCB();
      sim(0.6);
      r.talks = !!TALK.p && TALK.p.name === "Ketch" && $("dlgOpts").style.visibility === "hidden"; // no answers yet
      talkSkip();
      r.answers = $("dlgOpts").style.visibility === "visible" && TALK.opts.length === 2;
      sim(1);
      r.paused = LIFE.list[0].t === t0;
      talkPick(0);
      talkSkip();
      r.reply = TALK.say.text === "Two cells." && TALK.opts.length === 1 && TALK.opts[0][0] === "Who owns the row?"; // the used answer is gone
      talkPick(0);
      talkSkip();
      r.deeper = TALK.say.text === "Hob." && TALK.opts[0][0] === "Right.";
      talkPick(0);
      r.ends = !TALK.p;
      sim(0.5);
      r.goesOn = LIFE.list[0].t > t0;
      P.x = 15.6;
      P.y = 7.4;
      P.a = 0;
      sim(0.5);
      r.busy = $("prompt").textContent.includes("Talk to Dara");
      promptCB();
      sim(0.3);
      r.brush = !TALK.p && LIFE.speakers.some(s => s.name === "Dara" && s.bark);
      LEVEL.life = window.life0;
      return r;
    });
    check("chat: `chat ID` on a cast line, E talks, answers wait for the line, the scene pauses, replies drop used answers, others brush you off", Object.values(chat).every(Boolean), chat);
    const kept = await rv(() => {
      const r = {};
      INTRO.on = true;
      introGo("berth-row");
      const L = lifeOf("shove");
      lifeStart("shove");
      L.t = L.dur;
      L.state = "done";
      emit("lifedone", { name: "shove" });
      introGo("lift-test");
      introGo("berth-row");
      r.done = lifeOf("shove").state === "done";
      return r;
    });
    check("intro: a life scene that finished stays finished when you come back to its level", Object.values(kept).every(Boolean), kept);
    check("lift/chat: no page errors", rerrs.length === 0, rerrs.slice(0, 3));
    await rc.close();
};
