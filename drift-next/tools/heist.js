// The gun at Tamo's (CLEAR.md, scene 5): every way to get it, played with real steps and keys, and what comes of being seen.
//   node drift-next/tools/heist.js [--only stairs,crew,buy,letter,apron,bodo,crate,ilo,grell,duna,tamsin,stop,grab,run,shout,again,save] [--pics DIR]
require("./fast.js");
const { chromium } = require("playwright"), path = require("path"), fs = require("fs"); // prettier-ignore
const args = process.argv.slice(2), arg = k => (args.includes(k) ? args[args.indexOf(k) + 1] : null), only = arg("--only") && arg("--only").split(","), pics = arg("--pics"); // prettier-ignore
let bad = 0;
const say = (ok, what, more = "") => (ok || bad++, console.log((ok ? "ok    " : "FAULT ") + what, (ok && !args.includes("--all")) || more === "" ? "" : JSON.stringify(more)));
(async () => {
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] }),
    p = await b.newPage({ viewport: { width: 960, height: 540 } });
  p.on("pageerror", e => say(false, "page: " + e.message + (e.stack || "").slice(0, 300)));
  p.on("console", m => ["error", "warning"].includes(m.type()) && !/GPU stall|GL Driver/.test(m.text()) && say(false, m.text().slice(0, 400)));
  let shots = 0;
  await p.exposeFunction("keep", (n, url) => pics && fs.writeFileSync(path.join(pics, String(shots++).padStart(2, "0") + "-" + n + ".jpg"), Buffer.from(url.split(",")[1], "base64")));
  await p.addInitScript(() => (window.requestAnimationFrame = () => 0));
  await p.goto("file://" + path.resolve(__dirname, "../index.html"));
  await p.evaluate(pics => {
    cv.requestPointerLock = null;
    window.S = (t, f = 30) => PLAYTEST.step(t, f);
    window.fresh = (cells = 5, facts = {}, at = [23.6, -10.75, -1.57]) => {
      if (TRADE.on) tradeShut(true);
      if (TALK.on) ((TALK.done = null), talkShut());
      ledgerIn({ "you.from": "hauler", "story.gunWanted": true, "tamo.asked": true, "story.knows.pawn": "eyes", ...facts });
      MINDS.st = {};
      Object.assign(LAW, { mode: "", soon: null, tell: null });
      playPart("well");
      QUEST.on = true; QUEST.step = "gun"; // prettier-ignore
      QUEST.cells = cells;
      bodyPlace(at[0], at[1], at[2], 0);
      S(1);
    };
    window.wait = (most, f) => { for (let i = 0; i < most * 5; i++) { if (f()) return true; S(0.2); } return !!f(); }; // prettier-ignore
    window.pickT = t => { wait(20, () => TALK.on && TALK.ready); const i = TALK.on ? TALK.opts.findIndex(o => o[0].includes(t)) : -1; if (i < 0) return "NOT THERE: " + (TALK.on ? TALK.opts.map(o => o[0]).join(" | ") : "no talk"); return (talkPick(i), S(0.5), ""); }; // prettier-ignore
    window.endTalk = () => wait(20, () => !TALK.on);
    window.use = n => PLACE.uses.find(u => u.name === n && !(u.off && u.off()) && val(u.say) && len2(val(u.at)[0] - BODY.x, val(u.at)[2] - BODY.z) < u.near + 0.2);
    window.row = n => { const u = use(n); return u ? val(u.say) : ""; }; // prettier-ignore
    window.go = n => { const u = use(n); if (!u) return "no " + n; u.go(); S(0.3); return ""; }; // prettier-ignore
    window.walk = (pts, keys = "", most = 9) => { for (const [x, z] of pts) if (PLAYTEST.walk(x, z, keys, most) !== true) return `stuck at ${BODY.x.toFixed(2)},${BODY.y.toFixed(2)},${BODY.z.toFixed(2)} on the way to ${x},${z}`; return ""; }; // prettier-ignore
    window.pic = async (n, yaw, pitch = 0) => { if (!pics) return; if (yaw !== undefined) (BODY.yaw = yaw), (BODY.pitch = pitch); const cam = bodyCam(1); useLook(cam); drawFrame(cam, 0); await keep(n, cv.toDataURL("image/jpeg", 0.85)); }; // prettier-ignore
    window.GODOWN = [[21.4, -19.2], [22.9, -19.25], ...STAIRDOWN.slice(2)]; window.GOUP = [...STAIRDOWN].reverse(); // prettier-ignore
    window.crew = () => STORE_CREW.map(id => { const q = HEIST.crew[id]; return `${id} ${q.x.toFixed(1)},${(q.base || 0).toFixed(1)},${q.z.toFixed(1)}`; }); // prettier-ignore
    window.away = (...ids) => ids.forEach(id => (HEIST.quiet[id] = true)); // (this one looks the other way: for the test of another)
  }, !!pics); // prettier-ignore
  const run = (f, a) => p.evaluate(f, a), want = k => !only || only.includes(k); // prettier-ignore
  if (want("stairs")) {
    const r = await run(async () => {
      const o = {};
      fresh();
      away(...STORE_CREW);
      HEIST.mode = "busy";
      bodyPlace(21.4, -19.2, 0, 0);
      S(0.3);
      o.gate = go("The gate");
      o.down = walk(GODOWN); o.y = BODY.y; S(1.5); o.shut = HEIST.gate.open; await pic("foot", -1.9); // prettier-ignore
      walk([[24.7, -21.8]]); o.up = walk(GOUP.slice(0, -2)); o.gate2 = go("The gate"); S(0.8); o.out = walk([[21.2, -19.2]]); o.y2 = BODY.y; // prettier-ignore
      return o;
    });
    say(!r.gate && !r.down && Math.abs(r.y + 3.6) < 0.05 && r.shut < 0.05 && !r.up && !r.out && Math.abs(r.y2) < 0.05, "down the round stair and up again", r);
  }
  if (want("crew")) {
    const r = await run(async () => {
      fresh(5, {}, [26.4, -12.6, -1.9]);
      const far = {}, floor = {}, stuck = {}, last = {}; // prettier-ignore
      for (let t = 0; t < 200; t++) {
        S(1);
        if (t % 20 === 0) await pic("crew" + t);
        for (const id of STORE_CREW) {
          const q = HEIST.crew[id];
          far[id] = Math.max(far[id] || 0, len2(q.x - (last[id] ||= [q.x, q.z])[0], q.z - last[id][1]));
          const g = PLACE.ground(q.x, q.z);
          floor[id] = Math.max(floor[id] || 0, Math.abs((q.base || 0) - g));
        }
      }
      return { far, floor, now: crew() };
    });
    say(r.far.ilo > 2 && r.far.grell > 3 && r.far.duna > 5 && r.far.tamsin > 20 && Object.values(r.floor).every(v => v < 0.3), "the four of them go about their work, up and down the stair", r);
  }
  const got = how => `fact("heist.gun") === "${how}" && gearHas("tack") && QUEST.step === "show"`;
  if (want("buy")) {
    const r = await run(async () => {
      fresh(34);
      const o = { row: row("Tamo") };
      go("Tamo"); o.no = pickT("Here are thirty"); endTalk(); // prettier-ignore
      let t = 0;
      while (!row("Your gun") && t++ < 60) (S(1), t % 6 === 0 && (await pic("fetch" + t, -1.57, -0.15)));
      o.t = t; await pic("laid", -1.7, -0.4); S(4); o.no2 = go("Your gun"); S(2); // prettier-ignore
      return { ...o, gun: fact("heist.gun"), has: gearHas("tack"), step: QUEST.step, cells: QUEST.cells, end: fact("tamo.end"), mode: HEIST.mode, way: fact("gun.way") };
    });
    say(r.gun === "bought" && r.has && r.step === "show" && r.cells === 4 && r.end === "friend" && r.t > 8 && r.t < 39, "paid: Duna brings it up, he lays it before you", r);
  }
  if (want("apron")) {
    const r = await run(async () => {
      const o = {};
      fresh(5, {}, [13.3, -9.3, -1.57]);
      await pic("pegs", -1.57, 0);
      o.apron = go("Aprons");
      walk([[13.6, -8.2], [16, -7.6], [21.7, -8.2], [21.5, -14.6], [20.3, -14.9]]); // prettier-ignore
      o.box = go("Boxes for the store"); S(1); await pic("box", 1.2, -0.25); // prettier-ignore
      o.way = walk([[21.3, -16.5], [21.3, -19.2]]); await pic("gate", 0, -0.2); wait(9, () => row("The gate")); o.gate = go("The gate"); S(0.7); // prettier-ignore
      o.down = walk(GODOWN); await pic("in", -1.9); // prettier-ignore
      o.across = walk([[25.4, -23.3], [28.2, -22.6]]); o.put = go("The table"); await pic("put", 1.57, -0.4); // prettier-ignore
      o.eyes = JSON.stringify(HEIST.eyes);
      o.on = walk([[29.4, -23.6], [29.6, -27]]); await pic("corner", -1.3); o.duna = wait(70, () => HEIST.crew.duna.z > -28.5 && HEIST.crew.duna.x < 25); o.on2 = walk([[29.8, -31.4], [29.85, -34.4], [27.9, -35.5]]); // prettier-ignore
      o.mode = HEIST.mode; o.quiet = Object.keys(HEIST.quiet).join(); await pic("locker", -1.57, -0.1); // prettier-ignore
      BODY.yaw = -1.57; BODY.pitch = -0.2; PLAYTEST.hold("KeyE"); o.open = wait(9, () => HEIST.under.locker.open > 0.95); PLAYTEST.hold(); await pic("open", -1.57, -0.15); // prettier-ignore
      o.take = go("Your gun"); S(1); // prettier-ignore
      o.back = walk([[29.85, -34.4], [29.8, -31.4], [29.4, -23.6], [25.2, -23], [24.7, -21.8]]); o.up = walk(GOUP.slice(0, -2)); go("The gate"); S(0.8); o.out = walk([[21.2, -19.2], [21.7, -10.5]]); // prettier-ignore
      return { ...o, caught: fact("heist.caught"), gun: fact("heist.gun"), has: gearHas("tack"), step: QUEST.step, mode2: HEIST.mode, law: LAW.mode, crew: crew(), quiet2: Object.keys(HEIST.quiet).join(), seenBy: fact("heist.seenBy") };
    });
    say(!r.gate && r.gun === "stolen" && r.has && r.step === "show" && !r.caught && !r.law && !r.out, "in an apron with a box: down, the locker, up, and nobody knows", r);
  }
  if (want("crate")) {
    const r = await run(async () => {
      const o = {};
      fresh(5, {}, [21.3, -17.1, 3.3]);
      o.row = row("The big crate"); o.go = go("The big crate"); // prettier-ignore
      o.ride = wait(25, () => HEIST.ride && HEIST.ride.stage === "carry"); o.hid = bodyHidden(24, -18); await pic("carried"); // prettier-ignore
      PLAYING = true;
      const kept = JSON.stringify(localStorage); saveNow(); o.nosave = JSON.stringify(localStorage) === kept; // prettier-ignore
      o.there = wait(45, () => HEIST.ride && HEIST.ride.stage === "there"); S(9); o.waits = !!(HEIST.ride && BODY.pose && BODY.pose.up); await pic("there"); // (you choose when) // prettier-ignore
      pressUse(); o.out = wait(8, () => !HEIST.ride); S(0.5); // prettier-ignore
      o.y = BODY.y; o.low = BODY.low; o.pose = !!BODY.pose; o.again = row("The big crate"); await pic("out"); // prettier-ignore
      away(...STORE_CREW);
      S(30);
      o.men = ["dag", "kest"].map(id => !!(SCENES.actors[id] && SCENES.actors[id].loop)); o.mode = HEIST.mode; o.caught = fact("heist.caught"); o.cart = !!(HEIST.carting && HEIST.carting.cart); // prettier-ignore
      // one of the two goes down on the way: you are put out beside it
      fresh(5, {}, [21.3, -17.1, 3.3]);
      go("The big crate"); wait(25, () => HEIST.ride.stage === "carry"); PEOPLE.find(q => q.id === "dag").hidden = true; o.hurt = wait(8, () => !HEIST.ride); S(0.5); o.hurtAt = [BODY.y, !!BODY.pose]; PEOPLE.find(q => q.id === "dag").hidden = false; // prettier-ignore
      // the alarm while they carry you: they set it down and run, you climb out
      fresh(5, {}, [21.3, -17.1, 3.3]);
      go("The big crate"); wait(25, () => HEIST.ride.stage === "carry"); heistAlarm(null); o.down = wait(30, () => HEIST.ride && HEIST.ride.stage === "there"); S(2); pressUse(); o.out2 = wait(8, () => !HEIST.ride); o.at2 = [BODY.x, BODY.y, BODY.z]; // prettier-ignore
      // a save from before, loaded in the middle of the ride
      fresh(5, {}, [21.3, -17.1, 3.3]);
      saveNow(); go("The big crate"); wait(25, () => HEIST.ride.stage === "carry"); o.load = saveLoad(); S(2); o.loaded = [!HEIST.ride, !BODY.pose, BODY.y, row("The big crate")]; o.kest = !!(SCENES.actors.kest && SCENES.actors.kest.loop); // prettier-ignore
      return o;
    });
    say(r.row === "Climb in" && !r.go && r.ride && r.hid && r.nosave && r.there && r.waits && r.out && Math.abs(r.y + 3.6) < 0.05 && r.low > 0.9 && !r.pose && !r.again && r.men.every(Boolean) && r.mode === "front" && !r.caught && !r.cart && r.hurt && !r.hurtAt[1] && r.down && r.out2 && r.load && r.loaded[0] && r.loaded[1] && Math.abs(r.loaded[2]) < 0.05 && r.loaded[3] === "Climb in" && r.kest, "in the big crate: carried down, you climb out when you choose, and nothing leaves you stuck", r);
  }
  if (want("bodo")) {
    const r = await run(async () => {
      const o = {};
      fresh(5, {}, [25.6, -15.6, 2]);
      o.talk = go("Bodo"); o.no = pickT("Make him weigh"); endTalk(); // prettier-ignore
      o.away = wait(30, () => HEIST.mode === "away"); await pic("away", 1.9); // prettier-ignore
      walk([[26.2, -16.4], [21.5, -16.4], [21.4, -19.2]]); o.gate = go("The gate"); S(0.7); o.t0 = HEIST.t; o.down = walk(GODOWN); // prettier-ignore
      o.mode = HEIST.mode; o.back = wait(70, () => HEIST.mode === "front"); o.tamo = [HEIST.p.x, HEIST.p.z]; S(12); o.bodo = [choiceWho("bodo").x, choiceWho("bodo").z]; // prettier-ignore
      return o;
    });
    say(!r.no && r.away && !r.gate && !r.down && r.back && Math.abs(r.tamo[0] - 24) < 0.3 && Math.abs(r.bodo[0] - 24.98) < 0.3, "Bodo and the scale: Tamo leaves his counter, and comes back", r);
  }
  if (want("letter")) {
    const r = await run(async () => {
      const o = {};
      fresh(5, { "story.knows.secret": "hale" }, [22.9, -28.2, 3.14]);
      away(...STORE_CREW);
      o.way = walk([[17.2, -28.4]]); BODY.yaw = -1.57; S(0.3); await pic("coat", -1.57, 0); o.take = go("A red coat"); S(1.5); await pic("letter"); // prettier-ignore
      o.no = pickT("Put it in"); endTalk(); o.again = row("A red coat"); // prettier-ignore
      bodyPlace(23.6, -10.75, -1.57, 0); HEIST.quiet = {}; S(1); go("Tamo"); o.no2 = pickT("I found this letter"); endTalk(); // prettier-ignore
      o.laid = wait(45, () => row("Your gun")); S(4); go("Your gun"); S(1); // prettier-ignore
      return { ...o, gun: fact("heist.gun"), way: fact("gun.way"), has: gearHas("tack"), cells: QUEST.cells, end: fact("tamo.end") };
    });
    say(!r.take && !r.no && !r.no2 && r.laid && r.gun === "secret" && r.has && r.cells === 5 && r.end === "enemy", "the letter from the red coat: he gives you the gun for it", r);
  }
  for (const [id, x, z, yaw] of [["ilo", 19.6, -32.9, -2.4], ["grell", 25.4, -28, 0.8], ["duna", 29.9, -32.9, 2.6], ["tamsin", 27.6, -23.6, 0.8]]) if (want(id)) {
    const r = await run(async ([id, x, z, yaw]) => {
      const o = {};
      fresh(12, {}, [x, z, yaw]);
      away(...STORE_CREW.filter(q => q !== id));
      const q = HEIST.crew[id];
      q.yaw = q.face = Math.atan2(BODY.z - q.z, BODY.x - q.x); // (they happen to turn round)
      o.seen = wait(12, () => HEIST.quiet[id]); await pic(id, Math.atan2(q.z - BODY.z, q.x - BODY.x), 0); // prettier-ignore
      if (id === "grell") { o.no = pickT("Here are five"); endTalk(); S(3); return { ...o, cells: QUEST.cells, mode: HEIST.mode }; } // prettier-ignore
      S(1.5); o.fought = TOWNGUN.foes.some(D => D.p.id === id); await pic(id + "2", Math.atan2(q.z - BODY.z, q.x - BODY.x), 0); // prettier-ignore
      o.shout = wait(35, () => HEIST.mode === "shout"); o.at = [q.x.toFixed(1), (q.base || 0).toFixed(1), q.z.toFixed(1)]; // prettier-ignore
      o.law = wait(12, () => LAW.mode || LAW.soon); o.down = wait(40, () => LAW.men.some(m => m.base < -3)); await pic(id + "3"); // prettier-ignore
      return { ...o, caught: fact("heist.caught"), mad: fact("heist.mad") };
    }, [id, x, z, yaw]); // prettier-ignore
    if (id === "ilo") say(r.seen && r.shout && r.caught === 1 && r.law, "Ilo sees you: he freezes, and then he screams for Tamo", r);
    else if (id === "grell") say(r.seen && !r.no && r.cells === 7 && r.mode === "front", "Grell sees you: five cells, and he saw nobody", r);
    else if (id === "tamsin") say(r.seen && r.shout && r.caught === 1 && r.law && r.fought, "Tamsin sees you: she comes at you with a bar, and Tamo hears of it", r);
    else say(r.seen && r.shout && r.caught === 1 && r.law && r.down, `${id} sees you: Tamo hears of it, and the guards come down the stair`, r);
  }
  if (want("stop")) {
    const r = await run(() => {
      const o = {}, q = (fresh(5, {}, [29.9, -32.9, 2.6]), HEIST.crew.duna); // prettier-ignore
      away("ilo", "grell", "tamsin");
      q.yaw = q.face = Math.atan2(BODY.z - q.z, BODY.x - q.x);
      wait(9, () => q.reacts === "tell" && q.path); bodyPlace(q.x + 0.9, q.z, 3.1); S(0.2); o.go = go("Duna"); o.no = pickT("4 cells"); endTalk(); S(28); // prettier-ignore
      return { ...o, mode: HEIST.mode, cells: QUEST.cells, caught: fact("heist.caught") };
    });
    say(!r.go && !r.no && r.mode === "front" && r.cells === 1 && !r.caught, "Duna runs to tell: caught up with, and talked out of it", r);
  }
  if (want("grab")) {
    const r = await run(() => {
      const o = {};
      fresh(5, {}, [27.6, -35.3, -1.57]);
      away(...STORE_CREW);
      HEIST.under.locker.to = 1; S(1); o.take = go("Your gun"); S(0.2); o.up = [FIGHT.on, GUN.id, GUN.up]; // prettier-ignore
      const n = GUN.load.tack; fightMouse(0, true); S(0.1); fightMouse(0, false); S(0.4); o.shot = n - GUN.load.tack; S(2); o.fell = FIGHT.down || FIGHT.hp < FIGHT.max; // prettier-ignore
      fightKey("Digit1"); S(0.5); o.away = !FIGHT.on; fightMouse(0, true); fightMouse(0, false); S(0.3); o.again = FIGHT.on && GUN.id; // prettier-ignore
      return o;
    });
    say(!r.take && r.up[0] && r.up[1] === "tack" && r.up[2] === 1 && r.shot === 1 && !r.fell && r.away && r.again === "tack", "the gun is up the moment you take it, it shoots, and a click draws it again", r);
  }
  if (want("run")) {
    const r = await run(() => {
      const o = { near: 99 }, dist = () => Math.min(...LAW.men.map(m => len2(m.x - BODY.x, m.z - BODY.z))); // prettier-ignore
      fresh(5, {}, [20, -3, 3]);
      lawKnow("theft", 5); lawGuardsCome(null, 1, true); S(1.6); o.first = dist(); // prettier-ignore
      for (const [x, z] of [[12, 4], [8, 8], [8, -5]]) (PLAYTEST.walk(x, z, "ShiftLeft", 6), (o.ran ||= LAW.mode === "run"), (o.near = Math.min(o.near, dist())));
      o.end = wait(12, () => LAW.mode === "stop");
      // a fight down in the store: up the stair, and they come after you
      fresh(5, {}, [24.7, -23, 2]); gearGive("tack", 1); away(...STORE_CREW); // prettier-ignore
      LAW.men = lawMen(); LAW.men.forEach((m, i) => (delete SCENES.actors[m.id], Object.assign(m, { stairs: true, x: 26 + i, z: -27, base: UNDER.y, path: null }))); LAW.mode = "come"; folkDraw("tack"); S(0.1); lawFight(); S(0.3); // prettier-ignore
      o.deep = FOES.list.every(f => Math.abs(f.p.base - UNDER.y) < 0.01); walk(GOUP, "ShiftLeft", 3); o.up = wait(15, () => LAW.men.some(m => m.base > -1)); // prettier-ignore
      return o;
    });
    say(r.ran && r.near < r.first - 2 && r.end && r.deep && r.up, "you run: the guards run after you, and up the stair", r);
  }
  if (want("shout")) {
    const r = await run(async () => {
      const o = {};
      fresh(5, {}, [24.7, -23, 2]);
      heistAlarm(null);
      S(8);
      // the way out: past them, or in the coats until they give up
      o.hide = walk([[22.5, -23], [19, -25.5]]) || walk([[18.8, -26.8]], "", 4); BODY.yaw = 0; await pic("hide", 0.3); // prettier-ignore
      o.hid = bodyHidden(24, -24); o.gone = wait(90, () => !LAW.mode && !LAW.soon); o.stopped = TALK.on; // prettier-ignore
      o.out = walk([[19, -25.5], [22.5, -23], [24.7, -21.8]]) || walk(GOUP.slice(0, -2)); go("The gate"); S(0.8); o.out2 = walk([[21.2, -19.2], [21.4, -8]]); o.front = wait(30, () => HEIST.mode === "front"); // prettier-ignore
      bodyPlace(23.6, -10.75, -1.57, 0); S(1); go("Tamo"); wait(9, () => TALK.ready); o.words = TALK.node && TALK.node.say[0]; // prettier-ignore
      return o;
    });
    say(r.hid && r.gone && !r.out && !r.out2 && r.front && /Forty/i.test(r.words || ""), "caught: the coats hide you, they give up, and his price is up", r);
  }
  if (want("again")) {
    const r = await run(() => {
      const up = { "tamo.up": true, "tamo.won": "bought", "heist.gun": "bought", "gun.way": "bought" }, o = {}; // prettier-ignore
      fresh(34, up); o.lost = fact("heist.again"); go("Tamo"); o.no = pickT("Here are fifteen"); endTalk(); o.laid = wait(45, () => row("Your gun")); S(4); go("Your gun"); S(1); // prettier-ignore
      return { ...o, gun: fact("heist.gun"), has: gearHas("tack"), cells: QUEST.cells };
    });
    say(r.lost && !r.no && r.laid && r.gun === "bought" && r.has && r.cells === 19, "the gun was lost: he has it again, for half", r);
  }
  if (want("save"))
    for (const [name, facts, place, at] of [["in the pledge", { "tamo.won": "force", "heist.tamo": "beaten", "tamo.jam": true }, "pledge", [5, 5, 0, 0, 0]], ["in his old back room", { "tamo.jam": true, "tamo.half": true }, "well", [12, -13.5, 0, 0, 0]], ["paid, not taken", { "tamo.won": "bought" }, "well", [11.7, -7.7, 0, 0, 0]]]) {
      const r = await run(([facts, place, at]) => {
        fresh(5, facts);
        gearData().have.push({ id: "tackshell", n: 1, hot: "" });
        PLAYING = true;
        saveNow();
        const key = Object.keys(localStorage).find(k => { try { return JSON.parse(localStorage[k]).ledger; } catch { return 0; } }), s = key && JSON.parse(localStorage[key]); // prettier-ignore
        if (s) ((s.place = place), (s.at = at), (localStorage[key] = JSON.stringify(s)));
        const ok = saveLoad();
        S(3);
        return { key, ok, id: PLACE.id, x: BODY.x, y: BODY.y, z: BODY.z, won: fact("tamo.won"), him: fact("heist.tamo"), bag: gearData().have.map(r => r.id).join(), task: gunTask(), gun: !!row("Your gun") || !!SCENES.items.tackgun.show };
      }, [facts, place, at]); // prettier-ignore
      say(r.key && r.ok && r.id === "well" && Math.abs(r.y) < 0.1 && !/tackshell/.test(r.bag) && (name[0] === "p" ? r.gun : !r.won), "a save from before, " + name, r);
    }
  console.log(bad ? bad + " faults" : "all well");
  await b.close();
  process.exit(bad ? 1 : 0);
})();
