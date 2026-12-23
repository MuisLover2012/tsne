// The raid, the dark, the walk outside and the way back, played by a script with real keys: node drift-next/tools/adrift.js (NODE_PATH=$(npm root -g)), about 40 s.
// Every way through the raid (fight, hide, give the package, give the man, cut the line, do nothing), then one whole way to the end card; running out of air; a save made
// in every step; the time of a frame. --pics DIR: six pictures at 1600x900. --story: from the last seconds of the space fight in place "lane" too
const { chromium } = require("playwright"), fs = require("fs"), path = require("path"); // prettier-ignore
const args = process.argv.slice(2), pics = args.includes("--pics") ? args[args.indexOf("--pics") + 1] : null, bad = []; // prettier-ignore
const say = (ok, words) => (ok || bad.push(words), console.log(`${ok ? "ok  " : "FAIL"} ${words}`));
// ---- what the script knows how to do (in the page) ----
const HELP = () => {
  window.T = {
    s: (n, f) => { for (let i = 0; i < n * 60; i++) { if (f && f(i)) return true; PLAYTEST.step(1 / 60); } return false; }, // prettier-ignore
    look: at => { const e = bodyCam(1).eye; BODY.yaw = Math.atan2(at[2] - e[2], at[0] - e[0]); BODY.pitch = Math.atan2(at[1] - e[1], Math.hypot(at[0] - e[0], at[2] - e[2])); useLook(bodyCam(1)); }, // prettier-ignore
    // fly your eyes to a spot, as a player would: look, push, stop
    fly: (x, y, z, near = 0.35, most = 40) => {
      let ok = false;
      T.s(most, () => {
        const e = bodyCam(1).eye, d = [x - e[0], y - e[1], z - e[2]], l = Math.hypot(...d), v = ADR.v, close = (v[0] * d[0] + v[1] * d[1] + v[2] * d[2]) / l, side = Math.hypot(...v) - close; // prettier-ignore
        BODY.yaw = Math.atan2(d[2], d[0]);
        BODY.pitch = Math.asin(d[1] / l);
        if (l < near) return (ok = true);
        PLAYTEST.hold(close > Math.max(0.4, l * 0.8) || side > 0.8 ? "KeyC" : "KeyW");
      });
      PLAYTEST.hold("KeyC");
      T.s(1);
      PLAYTEST.hold();
      return ok || [BODY.x, BODY.y + 1.66, BODY.z].map(v => +v.toFixed(2));
    },
    // look at a thing and use it, if its words are there
    use: (at, words, wait = 1.4, second) => {
      T.look(at);
      if (!USE || !(second ? USE.say2() : USE.say()).includes(words)) return `no "${words}" (${USE ? USE.say() : "nothing"})`;
      pressUse(second);
      T.s(wait, () => !ACT);
      T.s(0.3);
      return true;
    },
    talk: (...picks) => { for (const w of picks) { T.s(14, () => TALK.ready || !TALK.on); const i = TALK.on ? TALK.opts.findIndex(o => o[0].includes(w)) : -1; if (i < 0) return "no choice " + w; talkPick(i); } return T.s(20, () => !TALK.on); }, // prettier-ignore
    fresh: (id = "adrift", facts = {}) => { QUEST.on = false; LEDGER.facts = { ...facts }; HUD.end = false; if (TALK.on) ((TALK.done = null), talkShut()); placeStart(id); menuShut(); PLAYING = true; PLAYTEST.hold(); T.s(0.3); }, // prettier-ignore
    end: () => [ADR.step, fact("adrift.man"), fact("adrift.parcel"), fact("adrift.how")].join(" "),
    // fight both: careful (back when an arm goes up, strike when they stand open), or only striking
    brawl: careful => {
      T.s(70, () => {
        const near = f => Math.hypot(f.p.pos[0] - BODY.x, f.p.pos[2] - BODY.z), all = ADR.foes.filter(q => !q.gone).sort((a, b) => near(a) - near(b)), up = all.find(f => f.wind > 0); // prettier-ignore
        const f = (careful && up) || all.find(q => careful && q.tired > 0.2) || all[0];
        if (!f || ADR.won) return true;
        T.look(f.p.head());
        const slow = up && up.wind < up.wound0 - 0.25; // (a person needs a quarter of a second to see it)
        if (up && !(up.seen > 0)) up.wound0 = up.wind;
        if (up) up.seen = 1;
        for (const q of all) if (q !== up) q.seen = 0;
        PLAYTEST.hold(!careful ? "" : slow ? (BODY.x > -0.9 || BODY.x < -5 ? "KeyD" : "KeyS") : f.tired > 0.3 && near(f) > 1.5 ? "KeyW" : "");
        if (USE && USE.say() === "Hit" && (!careful || f.tired > 0.2)) pressUse();
      });
      PLAYTEST.hold();
    },
    toHook: () => { T.s(8); ADR.t = 59; T.s(3, () => ADR.step === "hook"); T.s(1); return ADR.step; }, // prettier-ignore
  };
};
(async () => {
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] }),
    p = await b.newPage({ viewport: pics ? { width: 1600, height: 900 } : { width: 640, height: 360 } }),
    run = f => p.evaluate(f),
    shot = async name => { if (pics) { const u = await run(() => { drawNow(); drawNow(); return cv.toDataURL("image/png"); }); fs.writeFileSync(path.join(pics, name + ".png"), Buffer.from(u.split(",")[1], "base64")); } }; // prettier-ignore
  p.on("pageerror", e => say(false, e.message));
  p.on("console", m => m.type() === "error" && say(false, m.text().slice(0, 500)));
  await p.addInitScript(() => (window.requestAnimationFrame = () => 0));
  await p.goto("file://" + path.resolve(__dirname, "../index.html") + "#place-adrift");
  await run(HELP);
  // ---- the ways through the raid ----
  const ways = {
    pack: [() => (T.fresh(), T.toHook(), PLAYTEST.walk(-2.2, 0.1), T.s(30, () => TALK.on), T.talk("Take the package"), T.s(20, () => ADR.step === "dark"), T.end()), "dark here gone deal"],
    him: [() => (T.fresh(), T.toHook(), PLAYTEST.walk(-2.2, 0.1), T.s(30, () => TALK.on), T.talk("Take him"), T.s(20, () => ADR.step === "dark"), T.end()), "dark taken kept deal"],
    hide: [() => (T.fresh(), T.toHook(), PLAYTEST.walk(-3.9, 0.1), T.use([-4.0, 0.7, -1.2], "Hide"), T.s(50, () => ADR.step === "dark"), T.end()), "dark taken gone hide"],
    cut: [() => { T.fresh(); T.toHook(); PLAYTEST.walk(-2.15, 0.95, "", 5); const a = T.use(PLACE.adrift.wrench.at, "Take the wrench"); for (let i = 0; i < 3; i++) window.pinned = T.use([-1.75, 1.98, 0.35], "pin", 1.6); T.s(20, () => ADR.step === "dark"); return T.end() + (a === true ? "" : a) + (pinned === true ? "" : pinned); }, "dark here kept cut"], // prettier-ignore
    fight: [() => {
      T.fresh(); T.toHook(); PLAYTEST.walk(-2.15, 0.95, "", 5); T.use(PLACE.adrift.wrench.at, "Take the wrench"); PLAYTEST.walk(-1.4, 0.1);
      T.s(30, () => ADR.foes.length);
      T.brawl(true);
      T.s(20, () => ADR.step === "dark");
      return T.end() + " hits " + ADR.hits;
    }, "dark here kept fight"], // prettier-ignore
    mash: [() => { T.fresh(); T.toHook(); PLAYTEST.walk(-2.15, 0.95, "", 5); T.use(PLACE.adrift.wrench.at, "Take the wrench"); PLAYTEST.walk(-1.4, 0.1); T.s(30, () => ADR.foes.length); T.brawl(false); T.s(20, () => ADR.step === "dark"); return T.end() + " hits " + ADR.hits; }, "dark taken gone fight"], // (striking without a look at their arms loses) prettier-ignore
    beaten: [() => (T.fresh(), T.toHook(), T.s(30, () => TALK.on), T.talk("Get off my ship"), T.s(60, () => ADR.step === "dark"), T.end()), "dark taken gone fight"],
  };
  for (const w in ways) { const r = await run(ways[w][0]); say(r.startsWith(ways[w][1]), `raid, ${w.padEnd(6)}: ${r}`); } // prettier-ignore
  // ---- one whole way ----
  const go = async (name, f, want = true) => { const r = await run(f); say(JSON.stringify(r) === JSON.stringify(want), `${name}: ${JSON.stringify(r)}`); }; // prettier-ignore
  await run(() => (T.fresh(), T.s(10), T.look([-1.85, 1.35, 0.55])));
  if (pics) await run(() => (PLAYTEST.at(-3.45, -0.15), T.s(3), T.look([-1.95, 1.3, 0.5]), PLAYTEST.step(0.4)));
  await shot("cabin");
  await go("talk in the quiet minute", () => (PLAYTEST.walk(-3.1, 0.3, "", 6), T.use(adMan("man").head(), "Talk"), T.talk("What is in", "you go where", "No. You came")));
  await go("the raid", () => (T.s(60, () => ADR.step === "hook"), PLAYTEST.walk(-2.2, 0.1), T.s(30, () => TALK.on), T.talk("Take him"), T.s(20, () => ADR.step === "dark")));
  await run(() => (T.s(3), T.look([-1, 1.3, 0.3])));
  await shot("dark");
  await go("the burnt cell comes out", () => (T.fly(-1.1, 1.5, 0.9), T.use(PLACE.adrift.burnt.at, "burnt cell")));
  await go("the good cell", () => (T.s(1), T.use(PLACE.adrift.fresh.at, "Take the cell")));
  await go("goes in", () => (T.fly(-1.1, 1.5, 1.0), T.use([-0.35, 1.46, 1.05], "Put the cell")));
  await go("the switch", () => T.use([-0.38, 1.5, 1.34], "switch"));
  await go("the filter", () => (T.fly(-4.2, 1.5, 0.9), T.use(PLACE.adrift.filter.at, "filter")));
  await go("the crank", () => [0, 1, 2].map(() => (T.s(1.3), T.use([-4.28, 1.24, 1.72], "crank"))), [true, true, true]);
  await go("the dead spark", () => (T.fly(-4.9, 1.4, 0.0), T.use(PLACE.adrift.dead.at, "spark", 2.2)));
  await go("the suit on its hook", () => (T.s(2), T.fly(-1.2, 1.5, -0.9), T.look([-0.45, 1.1, -1.11]), PLAYTEST.step(0.1), !PLACE.adrift.suit.hidden));
  await shot("hang");
  await go("your arms go in", () => (T.use([-0.48, 1.3, -1.11], "suit", 1.0), T.s(1.35), T.look([-0.4, 1.2, -0.7]), PLAYTEST.step(0.1), [-1, 1].every(s => HANDS.arms[s].k > 0.5)), true);
  await shot("suit");
  await go("is on", () => (T.s(6), ADR.step), "suited");
  await go("the hatch opens", () => (T.fly(-2.7, 1.5, 0.9), T.use([-2.48, 1.34, 1.86], "air out"), T.s(6), ADR.step), "outside");
  await go("out of the hatch", () => (T.fly(-3.3, 1.2, 1.2), T.fly(-3.3, 1.3, 4.5)));
  await run(() => (T.fly(-6.3, 2.2, 8.2), T.look([-2.6, 0.9, 19]), PLAYTEST.step(0.5)));
  await shot("outside");
  await go("across to the wreck", () => T.fly(-3.4, 0.7, 14.5));
  await go("into the bay", () => T.fly(-3.4, 0.6, 19.2));
  await run(() => (T.look([-7.6, 0.6, 19.9]), PLAYTEST.step(0.3)));
  await shot("wreck");
  await go("the cockpit", () => (T.fly(-0.6, 0.1, 19.7), T.fly(2.3, 0.6, 20.5), T.use(PLACE.adrift.tin.at, "tin")));
  await go("the bottle", () => (T.fly(1.5, 0.6, 21), T.use(PLACE.adrift.bottle.at, "air")));
  await go("the spark of the wreck", () => (T.fly(1.6, 0.2, 19.7), T.fly(-0.6, 0.1, 19.7), T.fly(-6.9, 0.6, 19.6), T.use(PLACE.adrift.spark.at, "spark")));
  await go("the sentry wakes and shoots", () => { let n = 0; T.s(8, () => (ADR.sentry.bolt && n++, n > 3)); return n > 3 && ADR.sentry.on; });
  await go("out past it", () => (T.fly(-3.4, 0.5, 19.4), T.fly(-3.4, 0.6, 14)));
  await go("home to the hatch", () => (T.fly(-3.3, 1.2, 5), T.fly(-3.2, 1.1, 3.3), T.use([-2.3, 1.05, 2.8], "Pull yourself in"), T.s(7), ADR.step), "back");
  await go("the spark goes in", () => (T.fly(-4.9, 1.4, 0.0), T.use([-5.76, 0.95, 0.05], "Put the spark")));
  await go("the drive catches", () => T.use([-5.78, 1.55, 0.05], "switch"));
  await run(() => (T.s(2.6), T.look([-3.2, 1.2, 0.6]), PLAYTEST.step(0.5)));
  await shot("back");
  await go("weight again, on your feet", () => (T.s(4), [ADR.step, ADR.float, Math.abs(BODY.y) < 0.02, PLACE.adrift.floats.filter(f => !f.rest).length]), ["where", 0, true, 0]);
  await go("the helm, and a choice", () => (PLAYTEST.walk(-1, 0), PLAYTEST.walk(0.3, 0.85), window.sat = T.use([0.9, 0.9, 0], "helm"), T.s(4), sat === true ? T.talk("After them") : sat));
  await go("the end card", () => (T.s(14, () => TALK.on), T.talk("Say nothing"), T.s(14, () => !PLAYING), [HUD.menu, fact("adrift.next"), ADR.go]), ["end", "after", "end"]);
  // ---- fair air ----
  await go("no air: you come round where you were", () => { T.fresh("outside"); ADR.air = 0.01; T.s(14, () => ADR.air > 0.9); T.s(4); return [ADR.step, ADR.black > 0.9, BODY.z < 3]; }, ["outside", true, true]);
  // ---- the other ending, and what backgrounds bring ----
  await go("your friend here, and home", () => { T.fresh(); for (const [f, v] of [["man", "here"], ["parcel", "kept"], ["fuse", 3], ["pump", 2], ["dead", true], ["seated", true]]) adFact(f, v); adGo("where"); T.s(2); const m = !adMan("man").hidden; PLAYTEST.at(-1, 0); PLAYTEST.walk(0.3, 0.85); const u = T.use([0.65, 1.3, 0], "helm"); T.s(4); const w = u === true ? T.talk("Home. You") : u; T.s(14, () => TALK.on); T.talk("Nobody. Scrap"); T.s(14, () => !PLAYING); return [m, u, w, HUD.menu, fact("adrift.next")]; }, [true, true, true, "end", "home"]); // prettier-ignore
  await go("a tinker needs no wrench for the pin", () => { T.fresh(); LEDGER.facts["you.from"] = "tinker"; T.toHook(); PLAYTEST.walk(-2.15, 0.75, "", 5); for (let i = 0; i < 3; i++) window.pinned = T.use([-1.75, 1.98, 0.35], "pin", 1.6); T.s(20, () => ADR.step === "dark"); return [pinned, T.end()]; }, [true, "dark here kept cut"]); // prettier-ignore
  await go("a thief keeps the package in hiding", () => { T.fresh(); LEDGER.facts["you.from"] = "thief"; T.toHook(); PLAYTEST.walk(-3.9, 0.1); T.use([-4.0, 0.7, -1.2], "Hide"); T.s(50, () => ADR.step === "dark"); return T.end(); }, "dark taken kept hide"); // prettier-ignore
  // ---- who comes, by what you did (content/meets.js): each way out of each, then both last scenes ----
  const meets = {
    friend: { facts: { "with.truth": "told" }, talks: { "Let him talk|Go. And come back": "dark taken kept deal", "Let him talk|No. Take the": "dark here gone deal" } },
    guards: { facts: { "walk.named": "man" }, talks: { "Take him, then": "dark taken kept deal", "Take the package": "dark here gone deal", "wrong face": "dark here kept deal", "I walked those rounds~guard": "dark here kept deal", "I am of the upper~fallen": "dark here kept deal" }, hide: "dark taken kept hide" },
    hob: { facts: { "row.hob": "honest", "row.hobFeels": "warm" }, talks: { "Take him with you": "dark taken kept deal", "Take the package to Hob": "dark here gone deal", "We stay together": "dark here kept deal", "his favours": "dark here kept deal" }, hide: "dark here kept hide" },
    raiders: { facts: { "bar.opened": true }, talks: { "Take it. I want": "dark here gone deal", "What does it say|take him to it": "dark taken kept deal", "make it quiet~tinker": "dark here kept deal" }, hide: "dark here gone hide" },
    nobody: { facts: {}, talks: { "Two people": "dark here kept deal", "Go in there": "dark taken kept deal", "Sleep, old~choir": "dark here kept deal", "Cargo hand~hauler": "dark here kept deal" }, hide: "dark here gone hide" },
    "": { facts: {}, talks: { "I hauled for~hauler": "dark here gone deal", "The Drift takes~choir": "dark here gone deal" } },
  }; // prettier-ignore
  for (const id in meets) {
    const M = meets[id];
    for (const t in M.talks) {
      const [words, from] = t.split("~"), facts = { ...M.facts, "after.meets": id, ...(from ? { "you.from": from } : {}) }; // prettier-ignore
      const r = await p.evaluate(([facts, picks]) => { T.fresh("adrift", facts); T.toHook(); PLAYTEST.walk(-2.2, 0.1); T.s(30, () => TALK.on); const k = T.talk(...picks); T.s(25, () => ADR.step === "dark"); return T.end() + (k === true ? "" : k); }, [facts, words.split("|")]); // prettier-ignore
      say(r === M.talks[t], `${id || "plain"}, "${t}": ${r}`);
      if (from) say(await run(() => !!fact("adrift.gift") || isFrom("tinker")), `   and it brings the ${from} something`);
      if (t === "Take him, then" || t === "Two people" || t === "Take him with you") say(true, "   sum: " + JSON.stringify(await run(() => adSum())));
    }
    if (M.hide) { const r = await p.evaluate(f => { T.fresh("adrift", f); T.toHook(); PLAYTEST.walk(-3.9, 0.1); T.use([-4.0, 0.7, -1.2], "Hide"); T.s(50, () => ADR.step === "dark"); return T.end(); }, { ...M.facts, "after.meets": id }); say(r === M.hide, `${id}, hiding: ${r}`); } // prettier-ignore
  }
  for (const [from, words] of [["guard", "The lane guard let them"], ["fallen", "You talk like the upper"]]) say(await p.evaluate(([from, w]) => { T.fresh("adrift", { "you.from": from }); T.s(9); PLAYTEST.walk(-3.1, 0.3, "", 6); return T.use(adMan("man").head(), "Talk") === true && T.talk(w, "I carry the") === true && fact("adrift.word") === "no"; }, [from, words]), `quiet talk, ${from}`); // prettier-ignore
  await go("the choir's words for the dead runner", () => { T.fresh("outside", { "you.from": "choir" }); T.fly(-3.4, 0.7, 14.5); T.fly(-3.4, 0.6, 19.2); T.fly(-0.6, 0.1, 19.7); T.fly(2.3, 0.6, 20.5); return [T.use(PLACE.adrift.tin.at, "old words", 1.4, true), fact("adrift.tin")]; }, [true, "left"]); // prettier-ignore
  await go("he comes back for you", () => { T.fresh("adrift", { "after.meets": "friend", "adrift.man": "taken", "adrift.parcel": "kept", "adrift.fuse": 3, "adrift.pump": 2, "adrift.dead": true }); adGo("back"); T.s(2.5); const m = adMan("man"); return [m.hidden, fact("adrift.man"), m.seat !== undefined || !!m.sitting, HUD.bubbles.some(b => b.person === m)]; }, [false, "here", true, true]); // prettier-ignore
  // ---- a save in each step comes back to it ----
  await go("saves", () => ADSTEPS.slice(1).map(id => { T.fresh("adrift"); QUEST.on = true; for (const [f, v, n] of [["man", "taken", 2], ["parcel", "gone", 2], ["fuse", 3, 3], ["pump", 2, 3], ["dead", true, 3]]) if (ADSTEPS.indexOf(id) >= n) adFact(f, v); questGo("ad-" + id); T.s(2); BODY.pose = null; saveNow(); LEDGER.facts = {}; QUEST.on = false; const ok = saveLoad(); PLAYING = true; T.s(2); return ok && ADR.step === id && (id === "back" ? adHas(PLACE.adrift.spark) : true); }), [true, true, true, true, true, true, true]); // prettier-ignore
  // ---- from the seat of the space fight, without a cut ----
  await go("from the fight into the quiet minute", () => {
    LEDGER.facts = {}; placeStart("lane"); QUEST.on = true; menuShut(); PLAYING = true; QUEST.step = "raid"; T.s(0.5); helmSit(true); HELM.away = null; for (const k of ["berth"]) PLACE.kit.shutters(0); SPACE.ship.at.set([40, 3, -20]); HELM.raid = "first"; HELM.t = 90; HELM.won = 90; HELM.wave = 9; HELM.plates = 3; T.s(0.2); // prettier-ignore
    const at = [...SPACE.ship.at]; let worst = 0;
    T.s(40, () => { worst = Math.max(worst, WORLD.swap); return PLACE.id === "adrift"; });
    T.s(0.1);
    return [PLACE.id, ADR.step, HELM.on, Math.hypot(...at.map((v, i) => v - SPACE.ship.at[i])) < 40, HELM.plates, QUEST.step];
  }, ["adrift", "quiet", true, true, 3, "ad-quiet"]); // prettier-ignore
  // ---- how long a frame's own work takes (this machine draws without a graphics card: only our share counts) ----
  const ms = await run(() => {
    const out = {};
    for (const [n, f] of [["cabin", () => T.fresh()], ["outside", () => (T.fresh("outside"), T.fly(-3.3, 1.3, 8))], ["wreck", () => T.fly(-3.4, 0.6, 19)]]) {
      f();
      const a = [];
      for (let i = 0; i < 90; i++) { const t = performance.now(); time += 1 / 60; tick(1 / 60); const m = performance.now(); drawNow(); a.push([m - t, performance.now() - m, DRAW.count, DRAW.calls]); } // prettier-ignore
      const mid = k => a.map(v => v[k]).sort((x, y) => x - y)[45];
      out[n] = `${mid(0).toFixed(1)} ms play, ${mid(1).toFixed(1)} ms sending the picture, ${mid(2)} boxes, ${mid(3)} calls`;
    }
    return out;
  });
  for (const k in ms) console.log("     " + k.padEnd(8) + ms[k]);
  console.log(bad.length ? `${bad.length} FAULTS` : "all well");
  await b.close();
  process.exit(bad.length ? 1 : 0);
})();
