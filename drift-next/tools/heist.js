// The gun at Tamo's (CLEAR.md, scene 5): what tools/lived.js tamo does not play. Every way ends in pledgeGo(how), and what comes of it when you are up again;
// the trade screen's ways in; his kettle, his ears and eyes, the shutter and the guards; the gun the guards took; a save from before.
//   node drift-next/tools/heist.js [--only up,trade,kettle,hear,crawl,shout,again,save]
require("./fast.js");
const { chromium } = require("playwright"), path = require("path"); // prettier-ignore
const args = process.argv.slice(2), i = args.indexOf("--only"), only = i < 0 ? null : args[i + 1].split(","); // prettier-ignore
let bad = 0;
const say = (ok, what, more = "") => (ok || bad++, console.log((ok ? "ok    " : "FAULT ") + what, ok || more === "" ? "" : JSON.stringify(more)));
(async () => {
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] }),
    p = await b.newPage({ viewport: { width: 640, height: 360 } });
  p.on("pageerror", e => say(false, "page: " + e.message));
  p.on("console", m => ["error", "warning"].includes(m.type()) && !/GPU stall|GL Driver/.test(m.text()) && say(false, m.text().slice(0, 400)));
  await p.addInitScript(() => (window.requestAnimationFrame = () => 0));
  await p.goto("file://" + path.resolve(__dirname, "../index.html"));
  await p.evaluate(() => {
    cv.requestPointerLock = null;
    window.S = (t, f = 30) => PLAYTEST.step(t, f);
    // in the shop, after the chain has jammed (o.jam === false: before)
    window.fresh = (cells = 5, facts = {}, o = {}) => {
      if (TRADE.on) tradeShut(true);
      if (TALK.on) ((TALK.done = null), talkShut());
      PWELL.on = PLEDGE.on = false;
      ledgerIn({ "you.from": "hauler", "story.gunWanted": true, ...(o.jam === false ? {} : { "tamo.asked": true, "tamo.jam": true, "tamo.told": true }), ...facts });
      MINDS.st = {};
      Object.assign(LAW, { mode: "", soon: null, tell: null });
      playPart("well");
      QUEST.on = true; QUEST.step = "gun"; // prettier-ignore
      QUEST.cells = cells;
      bodyPlace(11.75, -7.75, -1.57, 0);
      S(1);
    };
    window.wait = (most, f) => { for (let i = 0; i < most * 5; i++) { if (f()) return true; S(0.2); } return !!f(); }; // prettier-ignore
    window.pickT = t => { wait(20, () => TALK.on && TALK.ready); const i = TALK.on ? TALK.opts.findIndex(o => o[0].includes(t)) : -1; if (i < 0) return "NOT THERE: " + (TALK.on ? TALK.opts.map(o => o[0]).join(" | ") : "no talk"); return (talkPick(i), S(0.5), ""); }; // prettier-ignore
    window.endTalk = () => wait(20, () => !TALK.on);
    window.row = n => { const u = PLACE.uses.find(u => u.name === n); return u && !(u.off && u.off()) ? val(u.say) || "" : ""; }; // prettier-ignore
  });
  const run = (f, a) => p.evaluate(f, a),
    want = k => !only || only.includes(k);
  if (want("up"))
    for (const [how, tamo, end, him] of [["bought", "helped", "friend", "friend"], ["bought", "left", "enemy", "robbed"], ["secret", "above", "even", "squeezed"], ["stolen", "above", "even", "missing"]]) {
      const r = await run(([how, tamo]) => {
        fresh();
        factSet("tamo.won", how);
        TAMO.gone = true;
        factSet("pledge.tamo", tamo); factSet("pledge.sethe", "friend"); PLEDGE.end = "yours"; // prettier-ignore
        pledgeArrived();
        PWELL.up && (PWELL.up.S.to = 1);
        S(2); bodyPlace(12.4, -13.2, 0, 0); S(3); // prettier-ignore
        const told = HEIST.mode; // (he does not shout at you for coming out of there)
        bodyPlace(11.75, -7.75, -1.57, 0); S(1); // prettier-ignore
        const s = choiceWho("sethe");
        return { end: fact("tamo.end"), him: fact("heist.tamo"), gun: fact("heist.gun"), way: fact("gun.way"), has: gearHas("tack"), told, mode: HEIST.mode, row: row("Tamo"), step: QUEST.step, sethe: !s.hidden && s.pos[2] < -6 };
      }, [how, tamo]); // prettier-ignore
      say(r.end === end && r.him === him && r.gun === how && r.has && r.told === "front" && r.row === "Talk" && r.step === "show" && r.sethe === (end !== "enemy"), `up again: ${how}, ${tamo}`, r);
    }
  if (want("trade")) {
    const r = await run(() => {
      const out = {};
      fresh(5, {}, { jam: false });
      out.early = SHOPS.tamo.extra().some(r => r.gun);
      fresh(34);
      tradeOpen("tamo", { want: "tack" });
      out.asks = tradeAsk();
      tradePut(TRADE.his.find(r => r.gun)); // (off, and on again)
      tradePut(TRADE.his.find(r => r.gun));
      TRADE.on.cells = tradeMost();
      tradeOffer();
      out.lead = wait(20, () => TAMO.lead >= 1);
      out.won = fact("tamo.won"); out.left = QUEST.cells; // prettier-ignore
      fresh(2, { "story.knows.secret": "hale" });
      out.piece = TRADE_KNOW.tamo.pieces().map(q => q.id).join();
      tradeOpen("tamo", { want: "tack" });
      TRADE.press = { on: { secret: true } };
      tradeTell(false);
      out.lead2 = wait(20, () => TAMO.lead >= 1);
      out.won2 = fact("tamo.won"); // prettier-ignore
      return out;
    });
    say(!r.early && r.asks === 30 && r.lead && r.won === "bought" && r.left === 4 && r.piece === "secret" && r.lead2 && r.won2 === "secret", "the trade screen: buy it there, or use the secret there", r);
  }
  if (want("kettle")) {
    const r = await run(() => {
      const out = {};
      fresh(5, {}, { jam: false });
      out.before = !wait(50, () => HEIST.mode !== "front");
      fresh();
      out.sings = wait(40, () => HEIST.mode === "kettle");
      out.knows = fact("story.knows.back");
      out.call = row("Tamo's hatch");
      PLACE.uses.find(u => u.name === "Tamo's hatch").go();
      out.back = wait(15, () => HEIST.mode === "front");
      out.again = wait(60, () => HEIST.mode === "kettle");
      out.self = wait(60, () => HEIST.mode === "front");
      return out;
    });
    say(r.before && r.sings && r.knows && r.call === "Call Tamo" && r.back && r.again && r.self, "his kettle: only once you need it, he can be called, and he comes back", r);
  }
  if (want("hear")) {
    const r = await run(() => {
      const go = low => {
        fresh();
        wait(40, () => HEIST.mode === "kettle");
        const L = [[14.45, -7.9], [14.45, -9.4], [13.65, -10.2], [13.65, -11.6], [12.6, -12.7], [11.75, -13.6]]; // prettier-ignore
        for (const [x, z] of L) for (let i = 0; i < 60 && len2(BODY.x - x, BODY.z - z) > 0.2; i++) (PLAYTEST.look(x, 1.4, z), PLAYTEST.hold("KeyW" + (low === "run" ? " ShiftLeft" : "")), S(0.1));
        PLAYTEST.hold();
        S(2);
        return [HEIST.mode, !!TAMO.act, +HEIST.sus.toFixed(2), +HEIST.seen.toFixed(2)].join(" ");
      };
      return { walk: go("walk"), run: go("run") };
    });
    say(/^kettle true/.test(r.walk) && !/^kettle/.test(r.run), "he does not hear you walk past his kettle, and he hears you run", r);
  }
  if (want("crawl")) {
    const r = await run(() => {
      fresh();
      bodyPlace(7.75, -4.9, -1.57, 0); S(0.5); // prettier-ignore
      const say = row("A loose plate");
      PLACE.uses.find(u => u.name === "A loose plate").go();
      S(1.5);
      bodyPlace(10.9, -12.6, 0, 0, 0); BODY.low = 1; PLAYTEST.look(11.7, 0.8, -12.7); // prettier-ignore
      PLAYTEST.hold("KeyC KeyW"); S(3); PLAYTEST.hold(); // prettier-ignore
      return { say, open: heistMover("vent").open, zone: heistZone(), mode: HEIST.mode };
    });
    say(r.say === "Slide it open" && r.open > 0.9 && r.zone === "back" && ["front", "go"].includes(r.mode), "the crawl way, from the Well into his back room", r);
  }
  if (want("shout")) {
    const r = await run(() => {
      const out = {};
      fresh();
      crimeDone("threat", { of: "tamo", seen: true }); // (a weapon pointed at him: js/69b-town.js)
      S(2);
      out.down = HEIST.down; out.mode = HEIST.mode; out.knock = row("Tamo's hatch"); out.law = !!(LAW.soon || LAW.mode); // prettier-ignore
      Object.assign(LAW, { mode: "", soon: null, tell: null });
      bodyPlace(17, 0.5, 0, 0);
      out.up = wait(100, () => HEIST.mode === "front" && !(LAW.soon || LAW.mode)); out.down2 = (S(3), HEIST.down); // prettier-ignore
      bodyPlace(11.75, -7.75, -1.57, 0); S(1); // prettier-ignore
      wait(60, () => row("Tamo"));
      PLACE.uses.find(u => u.name === "Tamo").go();
      wait(10, () => TALK.ready);
      out.words = TALK.node.say[0]; out.opts = TALK.opts.map(o => o[0]); // prettier-ignore
      return out;
    });
    say(r.down === 1 && r.mode === "shout" && r.knock === "Knock" && r.law && r.up && r.down2 === 0 && /remember/.test(r.words) && r.opts.length <= 4, "threatened: the shutter, the guards; later it is up again and the price is the same", r);
  }
  if (want("again")) {
    const r = await run(() => {
      const up = { "tamo.up": true, "tamo.won": "bought", "heist.gun": "bought", "gun.way": "bought", "pledge.gun": "yours" }, out = {}; // prettier-ignore
      const get = f => { fresh(34, up); heistAgain(); tamoAfter(); f(); return [fact("heist.gun"), gearHas("tack"), !!fact("heist.again"), QUEST.cells].join(); }; // prettier-ignore
      out.pay = get(() => { PLACE.uses.find(u => u.name === "Tamo").go(); out.no = pickT("Here are fifteen"); endTalk(); S(4); }); // prettier-ignore
      out.steal = get(() => { bodyPlace(12.5, -12.6, 2.2, 0); out.row = row("Your gun"); out.seen = !HEIST.gun.hidden; PLACE.uses.find(u => u.name === "Your gun").go(); S(1); }); // prettier-ignore
      return out;
    });
    say(r.pay === "bought,1,false,19" && r.steal === "stolen,1,false,34" && r.row === "Take it back" && r.seen, "the guards took it: he sells it again, or it lies on his desk", r);
  }
  if (want("save")) {
    const r = await run(() => {
      fresh(5, { "tamo.won": "force", "heist.tamo": "beaten", "tamo.shown": true });
      gearData().have.push({ id: "tackshell", n: 1, hot: "" });
      PLAYING = true;
      saveNow();
      const ok = saveLoad();
      bodyPlace(11.75, -13.6, -1.57, 0); S(2); // prettier-ignore
      return { ok, won: fact("tamo.won"), him: fact("heist.tamo"), bag: gearData().have.map(r => r.id).join(), act: !!TAMO.act, task: gunTask() };
    });
    say(r.ok && r.won === "stolen" && r.him === "even" && !/tackshell/.test(r.bag) && r.act && /lift/.test(r.task), "a save from before opens, and the way down is there", r);
  }
  console.log(bad ? bad + " faults" : "all well");
  await b.close();
  process.exit(bad ? 1 : 0);
})();
