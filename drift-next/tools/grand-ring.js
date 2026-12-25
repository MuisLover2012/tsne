// The ring and her list, played by code: node tools/grand-ring.js [ring|people|weigh|weigh2|fell|wall|run|after|yard|places] ... (nothing: all). One line for each: ok, or what is wrong
// PICS=DIR also saves a few pictures of the 3D alone.
require("./fast.js");
const { chromium } = require("playwright"), path = require("path"), fs = require("fs"); // prettier-ignore
const want = process.argv.slice(2), dir = process.env.PICS; // prettier-ignore
// what every test has at hand, in the page
const kit = () => {
  window.T = {
    log: [],
    ok: (name, is, why = "") => T.log.push((is ? "ok    " : "WRONG ") + name + (is ? "" : ": " + (typeof why === "string" ? why : JSON.stringify(why)))),
    pics: {},
    pic: n => (T.want ? (T.pics[n] = PLAYTEST.draw()) : 0),
    step: s => PLAYTEST.step(s, 30),
    until: (f, s = 60) => { for (let i = 0; i < s * 5; i++) { if (f()) return true; T.step(0.2); } return false; }, // prettier-ignore
    // go on in a talk till there is a choice with these words, and take it
    pick: w => {
      for (let i = 0; i < 60 && TALK.on && !TALK.ready; i++) talkPick(0);
      if (!TALK.on) return false;
      const i = TALK.opts.findIndex(o => o[0].includes(w));
      if (i < 0) return (T.log.push(`WRONG no such choice: ${w} (there is: ${TALK.opts.map(o => o[0]).join(" | ")})`), false);
      return (talkPick(i), true);
    },
    end: () => { for (let i = 0; i < 60 && TALK.on && !TALK.ready; i++) talkPick(0); }, // prettier-ignore
    // her list, in the tug, without the Gather round it
    quota: o => {
      T.gather ||= PLACES.gather;
      delete PLACES.gather;
      for (const k in LEDGER.facts) if (/^(quota|ring|folk|break|tail|taken)\b/.test(k)) delete LEDGER.facts[k];
      LEDGER.facts.tail = undefined;
      factSet("grand.taken", true), factSet("taken.man", "sold");
      RING.bang = null;
      Object.entries(o || {}).forEach(([k, v]) => factSet(k, v));
      grandTry("quota");
      T.until(() => TALK.on, 6);
    },
    // a run that is over: this much in the bag, and her piece or not
    home: (i, o = {}) => {
      tailPick(i);
      T.step(0.3);
      const run = TAIL.run;
      run.got = { parts: o.parts ?? 17, cells: o.cells ?? 2, things: [] };
      if (o.piece !== false && run.quota) gearGive(run.quota.id, 1, { quiet: true });
      run.know = { x: 1 };
      Object.assign(TAILR, { stage: "out", over: false });
      tailHome(o.fell || "");
      if (!o.stay) bodyPlace(-3.95, -0.95, Math.PI);
      return run;
    },
    use: who => PLACE.uses.find(q => q.who === who),
    // hold a thing till it is done, as with the key down (two: the key F)
    hold: (who, secs, two) => {
      const u = T.use(who);
      if (!u || !(two ? u.say2 : u.say)()) return false;
      const a = val(u.at); // (from where you stand)
      PLAYTEST.look(a[0], a[1], a[2]);
      KEYS[two ? "KeyF" : "KeyE"] = true;
      two ? u.go2() : u.go();
      for (let i = 0; i < secs * 10 && QUOTA.work; i++) (PLAYTEST.look(...val(u.at)), T.step(0.1));
      KEYS.KeyE = KEYS.KeyF = false;
      T.step(0.1);
      return true;
    },
    // your bag stands under the hook: `out` handfuls out of it (or "swap"); then he comes and it hangs. `slate`: "told" "hid"
    weigh: (o = {}) => {
      if (!T.until(() => QUOTA.at === "tie", 10)) return T.ok("the bag stands there", false, QUOTA.at);
      bodyPlace(-3.75, -0.9, Math.PI);
      if (o.swap) T.hold("qbag", 3, true);
      for (let i = 0; i < (o.out || 0); i++) T.hold("qbag", 3);
      if (!T.until(() => QUOTA.at === "wait", 40)) return T.ok("Hadek comes to the hook", false, QUOTA.at);
      T.hold("qbag", 3);
      if (o.lift) ((KEYS.KeyE = true), PLAYTEST.look(...val(T.use("qbag").at)), T.use("qbag").go(), T.until(() => QUOTA.at === "read", 9), (KEYS.KeyE = false));
      if (o.back) (T.until(() => QUOTA.at === o.back && (o.back !== "held" || RING.state === 2), 45), T.hold("qbag", 3));
      if (T.until(() => QUOTA.at === "who" || QUOTA.at === "off" || quotaNow().stage !== "knock", 60) && QUOTA.at === "who") quotaWrote(o.slate || "hid");
    },
  };
};
const tests = {
  // the rule: far, back, late, deaf, the fork, the bang, a hold
  ring() {
    playPart("arena");
    for (const k in LEDGER.facts) if (/^ring\b/.test(k)) delete LEDGER.facts[k];
    FOES.list.length = 0;
    ringPut({ quiet: true });
    T.step(0.3);
    T.ok("asleep it says nothing", ringOn() && !RING.state && RING.near === 0);
    const x = BODY.x, z = BODY.z; // prettier-ignore
    const r = ringRule({ at: [x + 20, z], far: 10, say: "One." });
    T.step(1);
    T.ok("too far: it counts and says why", RING.state === 2 && RING.why === "far" && RING.over > 0.5, [RING.state, RING.why, RING.over]);
    r.at = [x, z];
    T.step(1.5);
    T.ok("back in reach: quiet again", RING.state === 0 && RING.over === 0, [RING.state, RING.over]);
    ringCalm();
    ringRule({ secs: 12 });
    T.step(0.5);
    const warn = RING.state;
    PLACE.ringDeaf = [{ at: [BODY.x, BODY.z], r: 3, why: "metal" }];
    T.step(0.4);
    const at = ringLeft();
    T.step(3);
    T.ok("in close metal nothing counts", warn === 1 && RING.state === 0 && ringLeft() > at - 0.1, [warn, RING.state, at, ringLeft()]);
    T.ok("and you have learnt it", ringKnows("metal"));
    PLACE.ringDeaf = null;
    factSet("ring.weak.note", true);
    T.step(3);
    const did = ringFork(), left = ringLeft(); // prettier-ignore
    T.step(8);
    T.ok("the second fork buys twelve breaths", did && Math.abs(ringLeft() - left) < 0.1 && !ringFork(), [did, left, ringLeft()]);
    T.step(4.5);
    ringSafe();
    const sx = BODY.x;
    T.until(() => RING.bang, 14);
    T.ok("at nought it goes", !!RING.bang, ringLeft());
    bodyPlace(BODY.x + 1, BODY.z, 0);
    T.step(5);
    T.ok("and you stand where you were, with time", !RING.bang && Math.abs(BODY.x - sx) < 0.2 && ringLeft() > 8 && fact("ring.bangs") === 1, [BODY.x, sx, ringLeft()]);
    ringCalm();
    let why = "";
    ringHold({ secs: 3, fail: w => ((why = w), true) });
    T.step(3.4);
    T.ok("a hold that ends your own way", why === "hold" && !RING.bang && !RING.rule, why);
    ringOff("dead");
    T.step(0.2);
    T.ok("dead iron: on, and dark", ringWorn() && !ringOn() && RING.lights === 0);
    ringPut({ quiet: true });
    ringOff("open");
    T.step(0.2);
    T.ok("off is off", !ringWorn() && RING.mine.every(m => m.hidden));
  },
  people() {
    playPart("tug");
    T.step(0.5);
    if (TALK.on) ((TALK.done = null), talkShut());
    T.ok("the Scrap Tail by itself: nobody wears one", PEOPLE.every(p => !p.ring));
    const p = tailWho("bett"), n = PEOPLE.length; // prettier-ignore
    ringOnPerson(p);
    bodyPlace(p.x + 1.2, p.z, Math.PI);
    T.step(0.5);
    T.ok("on somebody's neck, and it lights", p.ring.movers.some(m => !m.hidden) && RING.lights === 1, [RING.lights]);
    ringAllOut();
    T.step(0.1);
    T.ok("all go out at one moment", RING.lights === 0 && !p.ring.lit && PEOPLE.length === n);
  },
  // Hadek and his scale: every answer (`only`: these)
  weigh(only = ["true", "rust", "caught"]) {
    const ways = {
      true: [{ slate: "hid" }, () => tailKept().parts === 5 && fact("quota.brought").length === 1 && !fact("quota.short")],
      rust: [{ out: 1, slate: "told" }, () => fact("quota.short") > 0 && fact("quota.kept").includes("parts")],
      caught: [{ out: 3, back: "short" }, () => tailKept().parts === 5 && !fact("quota.short")],
      wrong: [{ out: 3, back: "held" }, () => fact("ring.debt") === 1 && !fact("ring.bangs") && !fact("quota.short")],
      swap: [{ swap: true }, () => fact("quota.kept").includes("piece") && !fact("quota.brought"), () => (tailKept().parts = 20)],
      thumb: [{ lift: true }, () => fact("quota.short") > 5, () => factSet("you.from", "thief")],
      caughtthumb: [{ lift: true }, () => !fact("quota.short") && tailKept().parts === 5],
    };
    for (const [id, [o, good, before]] of Object.entries(ways)) {
      if (!only.includes(id)) continue;
      const from = fact("you.from");
      T.quota();
      if (id === "true") {
        T.ok("Bett speaks first, with the ring", TALK.on && TALK.node.say[1].includes("scarf"));
        T.pic("bett");
        T.pick("What does she want"), T.pick("How does it work"), T.pick("look at the table"), T.end();
        T.ok("and Bett wears one", !!tailWho("bett").ring && !TALK.on);
      } else ((TALK.done = null), talkShut(), (tailKept().began = true));
      if (before) before();
      const run = T.home(0);
      T.weigh(o);
      const gone = T.until(() => quotaNow().stage === "free", 60);
      T.ok("weighed: " + id, !!run.quota && gone && quotaRuns() === 1 && good(), { quota: run.quota, gone, at: QUOTA.at, stage: quotaNow().stage, runs: quotaRuns(), parts: tailKept().parts, facts: Object.entries(LEDGER.facts).filter(([k]) => /^(quota|ring)/.test(k)) });
      factSet("you.from", from);
    }
  },
  weigh2: 0,
  // nothing at all, wound in on the line; and a save in the middle of it
  fell() {
    T.quota(), (TALK.done = null), talkShut(), (tailKept().began = true);
    T.home(0, { fell: "air", piece: false });
    T.ok("weighed: wound in with nothing", T.until(() => quotaNow().stage === "free", 120) && quotaRuns() === 1, [quotaNow(), QUOTA.at]);
    T.home(1);
    T.until(() => QUOTA.at === "walk", 20);
    const was = [quotaNow().stage, QUOTA.at, !!BODY.pose, QUEST.on, quotaRuns()];
    saveNow();
    was.push(saveRead(SAVE_KEY)?.ledger?.["quota.now"]);
    const ok = saveLoad();
    was.push({ ...quotaNow() }, QUOTA.at, QUEST.step, QUEST.on);
    playGo();
    T.ok("from a save in the middle he comes again", ok && PLACE.id === "tug" && T.until(() => QUOTA.at === "wait", 40), [ok, PLACE.id, QUOTA.at, quotaNow(), was]);
  },
  // Bett's wall, all four ways, to the end of the step
  wall() {
    for (const how of ["mine", "open", "steam", "bett"]) {
      T.quota(how === "steam" ? { "ring.weak.steam": true } : {});
      (TALK.done = null), talkShut(), (tailKept().began = true);
      factSet("quota.runs", 1);
      T.home(0);
      T.weigh();
      const on = T.until(() => QUOTA.count, 90);
      T.ok(`the wall (${how}): it counts on Bett`, on, [QUOTA.at, quotaNow().stage]);
      if (how === "mine") { bodyPlace(-6.3, 0.95, -1.9); T.step(5); const h = tailWho("bett").head(); PLAYTEST.look(h[0], h[1] - 0.15, h[2]); tailWho("bett").ring.t = 0; T.pic("count"); } // prettier-ignore
      if (how === "mine") (bodyPlace(-8.1, -0.95, 0), T.step(0.2));
      else bodyPlace(-9.75, -1.05, Math.PI);
      if (how === "open") for (const i of [0, 1, 2, 3]) T.hold("qbolt" + i, 3);
      if (how === "mine") T.hold("qbett", 6);
      if (how === "steam") T.hold("qkettle", 3);
      const did = how !== "bett" ? !QUOTA.count : T.until(() => !QUOTA.count, 40);
      if (how === "steam") (T.step(3), T.pic("steam"));
      const over = T.until(() => fact("quota.done"), 90);
      T.step(2);
      if (over) tailBettTalk();
      T.ok(`the wall (${how}): said, and he goes`, did && fact("quota.wall") === how && over, [did, fact("quota.wall"), over, QUOTA.at]);
      T.ok(`the wall (${how}): the coil`, (fact("quota.kept") || []).includes("coil") === (how === "steam"));
      T.pick("What happens now"), T.pick("come by"), T.end();
      T.ok(`the wall (${how}): nothing left hanging`, !RING.rule && !RING.bang && PEOPLE.every(p => !p.ring || !p.ring.fast));
    }
  },
  // the rule in every kind of hull: she can always reach what she asks for, her piece lies there, the line holds you further out
  async run() {
    T.quota();
    (TALK.done = null), talkShut(), (tailKept().began = true);
    let bad = [], n = 0, none = 0; // prettier-ignore
    for (const hull in TAIL.hulls)
      for (let s = 1; s <= 6; s++) {
        const c = { seed: 7919 * s + 13, hull, tale: null, ship: "Test", troubles: [], reach: s % 3 }; // prettier-ignore
        c.size = tailSizeOf(c.seed, { tale: null, reach: c.reach });
        const run = quotaFill(tailFill(tailRunFor(c.seed, tailWishOf(c))));
        n++;
        if (!run.quota) none++;
        else if (!run.decks[run.quota.deck].rooms.some(R => R.id === run.quota.room)) bad.push(hull + s);
      }
    T.ok(`her piece lies in the ship (${n} ships)`, !bad.length && none < n * 0.05, { bad, none });
    // out into one of them, on foot
    TAIL.run = null, (TAILR.stage = "home"); // prettier-ignore
    const c = tailChart()[0], run = quotaFill(tailFill(tailRunFor(c.seed, tailWishOf(c)))); // prettier-ignore
    Object.assign(run, { deck: 0, got: { parts: 0, cells: 0, things: [] }, rigs: [] });
    Object.assign(TAIL, { run }), (TAILR.stage = "out");
    tailGo(run, 0);
    playGo();
    for (const f of FOES.list) f.off = true;
    T.step(1);
    const r = RING.rule;
    T.ok("in a wreck the rule is on", !!r && r.id === "quota" && r.left > 500 && r.far > 20 && !RING.state, r && [r.left, r.far, RING.state]);
    T.pic("wreck");
    r.left = 400;
    T.step(0.2);
    saveNow();
    const back = saveLoad();
    playGo();
    for (const f of FOES.list) f.off = true;
    T.step(1);
    T.ok("a save in the wreck: the same ship, the same time left", back && /^tail/.test(PLACE.id) && !!RING.rule && Math.abs(ringLeft() - 399) < 4 && !!TAIL.run.quota, [back, PLACE.id, ringLeft(), TAIL.run && TAIL.run.quota]);
    tailFell("air");
    for (let i = 0; i < 60 && PLACE.id !== "tug"; i++) (T.step(0.25), await new Promise(r => setTimeout(r, 20)));
    T.step(0.5);
    T.ok("wound in: silent, and home", PLACE.id === "tug" && !RING.rule && quotaNow().stage === "knock", [PLACE.id, quotaNow()]);
  },
  // Drift on, after each end; and the ring stays where the end left it
  after() {
    for (const end of ["all", "alone", "word", "chair"]) {
      T.quota();
      (TALK.done = null), talkShut(), (tailKept().began = true);
      ringOff("open");
      factSet("break.end", end), factSet("break.free", true);
      tailBegin();
      const on = T.until(() => TALK.on, 6);
      T.ok(`Drift on (${end}): Bett has a word for it, no Hadek, no ring`, on && PLACE.id === "tug" && !ringOn() && !quotaHadek() && !quotaMoored(), [on, PLACE.id, ringOn()]);
      T.pick("And now?"), T.pick("the Tail"), T.pick("look at the table"), T.end();
      T.ok(`Drift on (${end}): once`, tailKept().after && !TALK.on && TAILR.charts.length === 3);
    }
  },
  // the way through her yard: come up in the car, over the quay into the tug and back, and at the end into the car again
  async yard() {
    const wait = async (f, s) => { for (let i = 0; i < s * 4; i++) { if (f()) return true; T.step(0.25); for (let k = 0; k < 9000 && WORLD.next && !WORLD.next.ready; k++) worldTick(1 / 60); } return false; }; // prettier-ignore
    T.quota();
    (TALK.done = null), talkShut();
    PLACES.gather = T.gather;
    grandTry("quota");
    T.ok("you come up in her yard", await wait(() => PLACE.id === "gather" && !WORLD.next?.wait, 60), PLACE.id);
    T.step(4);
    bodyPlace(-1.5, 0, Math.PI);
    T.step(0.5);
    const use = w => { const u = PLACE.uses.find(q => { try { return val(q.say) === w; } catch { return false; } }); return u && (u.go(), true); }, u = use("Aboard the Marrow"); // prettier-ignore
    T.ok("over the quay into the tug", await wait(() => PLACE.id === "tug", 60), [PLACE.id, u]);
    T.ok("and Bett speaks", await wait(() => TALK.on, 20), [BODY.x, BODY.z]);
    if (TALK.on) (TALK.done = null), talkShut();
    if (PLACE.id !== "tug") return;
    tailKept().began = true;
    bodyPlace(-1.5, 0, 0);
    T.step(0.5);
    use("Go out on the quay");
    T.ok("and back out onto the quay", await wait(() => PLACE.id === "gather", 60), PLACE.id);
    factSet("quota.runs", 2), factSet("quota.done", true);
    T.step(1);
    bodyPlace(66.3, 14, 0);
    T.ok("in the car the step is over", await wait(() => fact("grand.quota"), 8));
  },
  places() {
    const rows = PARTS.filter(p => /^grand:/.test(p[1])).map(p => p[1].slice(6));
    T.ok("a row in the menu for each chapter", GRAND.every(g => rows.includes(g[0])), rows);
  },
};
const src = f => (/^(async )?function/.test(f + "") ? f + "" : (f + "").replace(/^(async )?/, "$1function "));
tests.weigh2 = new Function("return (" + src(tests.weigh).replace(/only = \[.*?\]/, 'only = ["wrong", "swap", "thumb", "caughtthumb"]') + ")")();
(async () => {
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
  let bad = 0;
  try {
    for (const id of want.length ? want : Object.keys(tests)) {
      const p = await b.newPage({ viewport: { width: 640, height: 360 } });
      p.setDefaultTimeout(0);
      p.on("pageerror", e => console.log("fault", (e.stack || e.message).slice(0, 300)));
      p.on("console", m => (m.type() === "error" || (m.type() === "warning" && !/GL Driver/.test(m.text()))) && console.log("fault", m.text().slice(0, 500)));
      await p.addInitScript(() => (window.requestAnimationFrame = () => 0));
      await p.goto("file://" + path.resolve(__dirname, "../index.html"));
      await p.evaluate(kit);
      await p.evaluate(on => (T.want = on), !!dir);
      const out = await p.evaluate(`(async () => { try { await (${src(tests[id])})(); } catch (e) { T.log.push("WRONG " + e.stack.slice(0, 400)); } return { log: T.log, pics: T.pics }; })()`);
      for (const l of out.log) (console.log(l), l.startsWith("WRONG") && bad++);
      if (dir) for (const [n, u] of Object.entries(out.pics)) fs.writeFileSync(path.join(dir, `ring-${n}.png`), Buffer.from(u.split(",")[1], "base64"));
      await p.close();
    }
  } finally {
    await b.close();
  }
  console.log(bad ? `${bad} wrong` : "all well");
  process.exit(bad ? 1 : 0);
})();
