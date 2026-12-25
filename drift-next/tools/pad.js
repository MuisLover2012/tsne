// The controller: every button on foot, in a fight, adrift and in the ship: node drift-next/tools/pad.js [--pics DIR] (NODE_PATH=$(npm root -g)), about a minute
const { chromium } = require("playwright"), path = require("path"); // prettier-ignore
const args = process.argv.slice(2), pics = args.includes("--pics") ? args[args.indexOf("--pics") + 1] : null; // prettier-ignore
let bad = 0;
const say = (ok, words, more) => (ok || bad++, console.log(`${ok ? "ok   " : "FAULT"} ${words}`, ok ? "" : JSON.stringify(more)));
(async () => {
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] }), p = await b.newPage({ viewport: { width: 1280, height: 720 } }); // prettier-ignore
  p.on("pageerror", e => say(false, "page: " + e.message));
  p.on("console", m => m.type() === "error" && say(false, m.text().slice(0, 400)));
  await p.addInitScript(() => (window.requestAnimationFrame = () => 0));
  await p.goto("file://" + path.resolve(__dirname, "../index.html"));
  const shot = async n => { if (!pics) return; await p.evaluate(() => { drawNow(); drawNow(); }); await p.screenshot({ path: `${pics}/${n}.png` }); }; // prettier-ignore
  await p.evaluate(() => {
    cv.requestPointerLock = null;
    window.PAD = { id: "Xbox Wireless Controller (STANDARD GAMEPAD Vendor: 045e)", connected: true, mapping: "standard", axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false })) };
    Object.defineProperty(navigator, "getGamepads", { value: () => [PAD], configurable: true });
    PLAYWITH.padSeen = true;
    // the world goes on with the pad read every frame, as in the game
    window.S = t => { for (let i = 0; i < t * 60; i++) (padRead(1 / 60), PLAYTEST.step(1 / 60, 60)); }; // prettier-ignore
    window.stick = (x, y) => ((PAD.axes[0] = x), (PAD.axes[1] = y));
    window.press = (n, t = 0.05) => { const b = PAD.buttons[PAD_AT[n]]; b.pressed = true; S(t); b.pressed = false; S(0.034); }; // prettier-ignore
    menuOpen("start");
    press("UP");
  });
  let r = await p.evaluate(() => ({ now: PLAYWITH.now, foot: el("mfoot").textContent, row: HUD.rows.some(q => q[0] === "Controls") }));
  say(r.now === "pad" && /X use/.test(r.foot) && r.row, "the menu speaks of the controller as soon as you touch it", r);
  await p.evaluate(() => menuOpen("controls"));
  await shot("controls-pad");
  r = await p.evaluate(() => {
    const w = () => el("mfoot").textContent, one = w();
    padKind((PAD.id = "DualSense Wireless Controller (STANDARD GAMEPAD Vendor: 054c Product: 0ce6)"));
    menuOpen("controls");
    const box = el("mfoot").getBoundingClientRect();
    return { one: one.includes("LB"), two: w().includes("L1") && w().includes("○"), low: Math.round(box.bottom) };
  });
  say(r.one && r.two, "the Controls page names the buttons of the controller you hold", r);
  await shot("controls-playstation");
  r = await p.evaluate(() => (press("B"), [HUD.menu, (menuOpen("controls"), press("A"), PADS.show), (press("B"), HUD.menu)]));
  say(r[0] === "start" && r[1] !== "", "back out of it, and the keyboard's list", r);
  // ---- on foot, no fight ----
  r = await p.evaluate(() => {
    playPart("well"), playGo(), S(1.5);
    const o = { hint: el("tell").textContent };
    press("B"), S(0.5), (o.low = BODY.low), press("B"), S(0.6), (o.up = BODY.low);
    stick(0, -1), S(0.7), (o.walk = len2(BODY.vx, BODY.vz)), press("L3"), S(0.7), (o.run = len2(BODY.vx, BODY.vz));
    press("B"), S(0.5), (o.crouched = BODY.low), press("L3"), S(0.5), (o.again = [BODY.low, INPUT.run]);
    stick(0, 0), S(0.3), (o.still = INPUT.run);
    PLAYWITH.now = "pad";
    o.key = [hudKey(), hudKey(1), menuKey()];
    let used = []; const was = usePress; usePress = s => used.push(!!s); press("X"), press("Y"), (usePress = was), (o.used = used);
    press("VIEW"), (o.view = HUD.menu), press("B"), (o.back = HUD.menu);
    press("MENU"), (o.menu = HUD.menu), press("B");
    return o;
  });
  say(r.low > 0.9 && r.up < 0.1, "B: you crouch and stay down; again: up", r);
  say(r.run > r.walk * 1.25 && r.again[0] < 0.2 && r.again[1] && !r.still, "a click on the left stick: you run until you stop; from a crouch you get up for it", r);
  say(r.used.join() === "false,true" && r.key.join() === "□,△,✕", "X uses, Y does the second thing, and the words say so", r);
  say(r.view === "items" && !r.back && r.menu === "pause", "View: your things, Menu: pause", r);
  say(/○ crouch/.test(r.hint), "the first time it tells you what is where", r.hint);
  // ---- in a fight ----
  r = await p.evaluate(() => {
    Object.assign(TRY, { who: 0, mood: 1, safe: 1 }), tryBegin(), playGo(), S(2), GUN.have.includes("rasp") || GUN.have.push("rasp"), (GUN.belt = ["tack", "rasp"]), S(1);
    const o = {};
    press("B"), S(0.5), (o.low = [BODY.low, MOVE.kind]);
    press("A"), (o.jump = [MOVE.air > 0 || BODY.vy > 0, PLAYWITH.low]), S(1.2);
    press("LB"), (o.dodge = MOVE.kind), S(1.5);
    const g = GUN.id, l = GUN.load[g];
    press("RT"), S(0.4), (o.shot = GUN.load[g] < l), (USE = null), press("X"), (o.load = GUN.state), S(2.5);
    PAD.buttons[6].pressed = true, S(0.5), (o.aim = [GUN.ads, GUN.aim]), PAD.buttons[6].pressed = false, S(0.4);
    press("Y"), S(1), (o.gun = [g, GUN.id]);
    stick(0, -1), S(0.3), press("L3"), S(0.45), (o.v = len2(BODY.vx, BODY.vz)), press("B"), (o.slide = MOVE.kind), S(1.6), (o.after = [BODY.low, MOVE.kind]), stick(0, 0);
    press("B"), S(0.6), (o.up = BODY.low);
    return o;
  });
  say(r.low[0] > 0.9 && r.low[1] === "" && r.up < 0.1, "a fight: B crouches, and does not dodge", r);
  say(r.jump[0] && !r.jump[1] && r.dodge === "dodge", "A jumps (and gets you up), LB dodges", r);
  say(r.shot && r.load !== "ready" && r.gun[0] !== r.gun[1], "the triggers shoot and aim, X reloads, Y takes the next weapon", r);
  say(r.slide === "slide" && r.after[0] > 0.9 && r.after[1] === "", "B while you run: a slide, and you end it low", r);
  r = await p.evaluate(() => {
    const o = {}, leap = askBody, use = usePress, all = FOES.list; let did = "";
    (askBody = k => (did += k)), (usePress = () => (did += "talk"));
    const who = { neck: { p: [BODY.x + 1, 1.5, BODY.z] } };
    const see = at => (USE = { at, say: () => "Talk", go() {} });
    (FOES.list = []), PEOPLE.push(who);
    const tap = f => ((did = ""), f(), padFight(Object.assign([], { 0: true }), i => i === 0, 0.016), did);
    o.talk = tap(() => see(who.neck.p)), (o.thing = tap(() => see([0, -50, 0]))), (o.none = tap(() => (USE = null)));
    (FOES.list = [{ awake: true }]);
    o.after = tap(() => see(who.neck.p));
    (FOES.list = all), PEOPLE.pop(), (askBody = leap), (usePress = use), (USE = null);
    press("VIEW"), (o.view = HUD.menu), press("B"), S(0.2);
    (GROW.card = { id: "", t: 0, len: 9 }), padThings(), (o.grown = HUD.menu), (GROW.card = null), press("B");
    return o;
  });
  say(r.talk === "talk" && r.thing === "leap" && r.none === "leap" && r.after === "leap", "A: talks to who you look at while it is quiet; else it jumps", r);
  say(r.view === "items" && r.grown === "skills", "View: your things here too; a skill that just grew: the skills", r);
  await p.evaluate(() => (press("B"), S(0.4)));
  await shot("fight-crouched");
  // ---- in the ship, and adrift ----
  r = await p.evaluate(() => {
    playPart("flight"), playGo(), S(3);
    const o = { on: HELM.on }, dash = HELM.dashT;
    PAD.buttons[0].pressed = true, S(0.02), (o.dash = HELM.dashT >= 0 && dash < 0), PAD.buttons[0].pressed = false, S(1);
    press("B"), (o.turn = HELM.brakeT >= 0), (o.low = PLAYWITH.low), (o.still = HELM.on);
    return o;
  });
  say(r.on && r.dash && r.turn && !r.low && r.still, "the ship: A dashes, B turns round, and neither does anything to your body", r);
  r = await p.evaluate(() => {
    playPart("ship"), playGo(), S(2);
    helmSit(true), S(1);
    const on = HELM.on;
    press("VIEW"), S(2.5);
    return { on, off: HELM.on, chase: CHASE.k };
  });
  say(r.on && !r.off, "View gets you up from the helm", r);
  r = await p.evaluate(() => {
    playPart("outside"), playGo(), S(2);
    const o = { f: ADR.float, y: BODY.y };
    PAD.buttons[0].pressed = true, (o.up = 0); for (let i = 0; i < 20; i++) (S(0.05), (o.up = Math.max(o.up, BODY.y - o.y))); PAD.buttons[0].pressed = false;
    stick(0, -1), S(0.5), stick(0, 0), S(0.02), (o.go = Math.hypot(...ADR.v)), press("B"), S(1.2), (o.stop = Math.hypot(...ADR.v)), (o.low = PLAYWITH.low);
    return o;
  });
  say(r.f && r.up > 0.1 && r.stop < r.go * 0.4 && !r.low, "adrift: A takes you up, B stops you", r);
  await b.close();
  console.log(bad ? `${bad} wrong` : "all well");
  process.exit(bad ? 1 : 0);
})();
