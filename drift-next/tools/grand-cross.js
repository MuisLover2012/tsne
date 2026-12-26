// The crossing played through by code: node tools/grand-cross.js [part ...] [--pics DIR] (NODE_PATH=$(npm root -g)); parts: way knock air sweep nights fight ambush save
// way: the glide as it comes out of the flight, the talk, getting up, walking, his doings, lying down, the watches, the marks, the fight begins.
// knock air sweep: every end of my three jobs. nights: the three of nights.js: that they begin, and pass by themselves. save: a save in each watch.
const { chromium } = require("playwright"), fs = require("fs"), path = require("path"); // prettier-ignore
const A = process.argv.slice(2), at = A.indexOf("--pics"), pics = at >= 0 ? A.splice(at, 2)[1] : null, parts = A.length ? A : ["way", "knock", "air", "sweep", "nights", "fight", "ambush", "save"]; // prettier-ignore
if (pics) fs.mkdirSync(pics, { recursive: true });
let bad = 0;
const say = (ok, words) => (ok || bad++, console.log(`${ok ? "ok  " : "FAIL"} ${words}`));
const HELP = `
  document.getElementById("start").hidden = true;
  var H = HELM, st = (s, fps = 30) => PLAYTEST.step(s, fps), man = () => crossMan(), J = () => CROSS.job,
    live = () => PLACE.uses.filter(q => !(q.off && q.off()) && q.say),
    use = (w, second) => { const u = live().find(q => ((second ? q.say2 && q.say2() : q.say()) || "").includes(w)); if (!u) { ok(false, "no use '" + w + "' among: " + live().map(q => q.say() + (q.say2 ? " / " + q.say2() : "")).filter(Boolean).join(" | ")); return false; } (second ? u.go2 : u.go)(); return true; },
    till = (f, most = 60, fps = 20) => { for (let t = 0; t < most; t += 0.25) { if (f()) return true; st(0.25, fps); } return !!f(); },
    talk = (...words) => { for (const w of words) { till(() => !TALK.on || TALK.ready, 30); if (!TALK.on) return ok(false, "the talk was over before '" + w + "'"); if (TALK.opts.length > 4) ok(false, "more than three answers and a way out: " + TALK.opts.map(o => o[0]).join(" | ")); const i = TALK.opts.findIndex(o => o[0].includes(w)); if (i < 0) return ok(false, "no answer '" + w + "' among " + TALK.opts.map(o => o[0]).join(" | ")); talkPick(i); } till(() => !TALK.on, 30); },
    act = (w, most = 12) => { if (!till(() => STAGE.act && val(STAGE.act.say).includes(w), 12)) return ok(false, "nothing to do: '" + w + "' but " + (STAGE.act ? val(STAGE.act.say) : "none")); const a = STAGE.act; if (a.at) { const p = stageSpot(a.at, [0, 0, 0]); if (p[1] > -5) PLAYTEST.look(...p); } KEYS.KeyE = false; st(0.1); KEYS.KeyE = true; const did = till(() => STAGE.act !== a, most, 30); KEYS.KeyE = false; st(0.05); return did; },
    sleep = async () => { crossSleep(); if (!till(() => CROSS.lying && CROSS.lying.act, 8)) return ok(false, "no sleep"); await shot("bunk-lie" + CROSS.watch); act("Shut your"); till(() => !CROSS.sleeping && STAGE.fade > 0.95, 12); ok(BODY.pose && !PLACE.crossSlept.over.hidden, "you wake where you lay, a blanket over you"); st(1.5); await shot("bunk-wake" + CROSS.watch); PLAYTEST.look(-4.6, 0.5, -1.5); await shot("bunk-blanket" + CROSS.watch); crossGetUp(); till(() => !BODY.pose, 6); },
    shot = async n => { if (!PICS) return; for (let i = 0; i < 24; i++) { st(0.004); useLook(bodyCam(1)); drawNow(); } await save(n, cv.toDataURL("image/jpeg", 0.93)); };
`;
const PARTS = {
  way: `
    const f0 = Object.keys(LEDGER.facts);
    Object.assign(QUEST, { on: true, dressed: true, beats: [] }); factSet("story.packed", true); HANDS.wear = "day"; playGo();
    placeStart("lane"); sceneOpen(); questGo("board"); helmSit(true); st(0.5);
    ok(QUEST.step === "out", "sitting down at the helm: step " + QUEST.step);
    Object.assign(HELM.away, { k: "burn", t: 1, door: 1, jaw: 1 }); PLACE.kit.shutters(0); SPACE.ship.at[0] = -700; SPACE.ship.vel[0] = 300;
    ok(till(() => QUEST.step === "cross", 12), "the burn is over: step " + QUEST.step + ", watch " + CROSS.watch);
    helmRise(); st(1); ok(!H.on, "you may get up at once"); helmSit(); st(1);
    ok(till(() => TALK.on, 30), "he sits down beside you and talks: " + man().sitting);
    talk("What is in", "I don't know"); ok(till(() => fact("cross.talked"), 12), "the talk is over");
    await shot("glide");
    helmRise(); st(1); ok(!H.on, "you get up"); const s = [...SPACE.ship.at];
    ok(PLAYTEST.walk(-0.6, 0.1) === true && PLAYTEST.walk(-2.6, -0.2) === true && PLAYTEST.walk(-4.4, -0.2) === true, "you walk to the stern: " + BODY.x.toFixed(1));
    ok(Math.abs(SPACE.ship.at[0] - s[0]) < 1 && Math.abs(SPACE.ship.yaw) < 0.1, "she keeps the lane by herself");
    const did = new Set(); for (let i = 0; i < 240 && !J(); i++) { st(0.25, 20); did.add(CROSS.doing); }
    ok(!!J() && J().id === "knock", "the first job comes by itself: " + (J() && J().id) + ", he did " + [...did].join(" "));
    for (const j of CROSS_JOBS) factSet("cross.job." + j.id, fact("cross.job." + j.id) || "passed"); J().end("passed");
    did.clear(); for (let i = 0; i < 40; i++) (crossManDo(["mend", "table", "look", "sit"][i % 4]), st(9, 20), did.add([man().pos[0].toFixed(1), man().pos[2].toFixed(1), man().sitting].join(",")), i === 3 && (i = 99));
    ok(did.size === 4, "his places: " + [...did].join("  "));
    use("Sit down at the table"); st(3); await shot("table"); ok(!!CROSS.sat, "you sit at the table"); crossSitUp(); st(2); ok(!BODY.pose, "and up again");
    await sleep(); ok(CROSS.watch === 2 && !CROSS.sleeping && !BODY.pose && STAGE.fade > 0.95, "you lie down, and it is watch " + CROSS.watch);
    helmSit(true); ok(till(() => CROSS.watch === 3, 60), "you sit at the helm, and it is watch " + CROSS.watch);
    helmRise(); st(1); await sleep(); ok(CROSS.watch === 4 && !!CROSS.marks, "and then the marks are on the glass"); ok(stepNow().line().includes("helm"), "task: " + stepNow().line());
    helmSit(); await shot("marks"); ok(till(() => QUEST.step === "raid", 40), "the fight: step " + QUEST.step + ", raid " + H.raid + ", he sits: " + man().sitting);
    st(4); ok(H.wave === 1 && RAIDERS.some(e => e.on) && !H.away, "wave " + H.wave); ok(PLACE.space.things.every(t => !/NaN/.test(t.mat.join())), "space is whole");`,
  knock: `
    for (const how of ["packed", "rigged", "left", "passed"]) {
      LEDGER.facts = {}; if (how === "rigged") factSet("you.from", "tinker");
      crossTry("knock"); st(2);
      if (how === "passed") { ok(till(() => fact("cross.job.knock"), 100) && fact("cross.job.knock") === "passed" && !fact("cross.wall"), "knock: you let it be: passed"); continue; }
      bodyPlace(-1.25, -1, -1.6); use("Knock back"); st(5.5); await shot("knock-wall"); st(1); PLAYTEST.look(-1.5, 0.53, -2.05); act("Pull at"); st(2); use("Crawl in"); ok(till(() => J().d.shut, 12), "knock: in the wall"); await shot("knock-in");
      ok(BODY.x === CRAWL.x && !!CROSS.eye, "knock: your head is there"); use("Play the rec"); ok(till(() => J().d.s === "choose", 90), "knock: the strip, and who knocks");
      how === "packed" ? use("Wrap") : how === "rigged" ? use("Make it knock", true) : use("Leave it");
      ok(till(() => TALK.on, 20), "knock: he says what he made"); talk(how === "left" ? "helped them" : "Ask, next time");
      st(1); ok(fact("cross.job.knock") === how && fact("cross.wall") === how && !J() && !CROSS.eye && !BODY.pose, "knock: " + how + ", friend " + fact("cross.friend"));
    }`,
  air: `
    for (const how of ["mended", "alone", "quick", "carried", "bridge", "passed"]) {
      LEDGER.facts = {}; if (how === "bridge") factSet("you.from", "tinker");
      crossTry("air"); st(7);
      if (how === "passed") { ok(till(() => fact("cross.job.air"), 90) && fact("cross.heat") === "off" && fact("cross.burnt"), "air: you let it be: he burns his hands, the heat is off"); continue; }
      bodyPlace(-4.9, -0.5, 3); use("Open the air"); ok(till(() => J().d.s === "dark", 12), "air: one of two goes dark");
      await shot("air"); use(how === "bridge" ? "Take a little" : how === "alone" || how === "carried" ? "Switch off the front" : "Switch off the heat"); st(2);
      if (how === "carried") { ok(till(() => fact("cross.job.air"), 120), "air: you wait too long"); ok(fact("cross.job.air") === "carried" && fact("cross.guns") === "dark" && !BODY.pose && STAGE.fade > 0.9 && CROSS.dim > 0.9, "air: he carries you out of it"); continue; }
      use("Pull it out"); st(0.5); use("Knock it on"); st(1.6); use("Again"); st(1.6); use("Again"); st(1.6); ok(J().d.s === "home", "air: the soot is out");
      if (how === "mended" || how === "alone") { ok(till(() => J().d.sank && J().d.air < 0.75, 40), "air: he sinks down"); st(2); await shot("air-sinks"); use("Take the mask"); use(how === "alone" ? "Wear it" : "Put it on him", how === "alone"); st(3); }
      use("Push it back"); st(0.5); use("Start the fan"); st(5);
      if (how === "mended" || how === "alone") talk(how === "alone" ? "Say nothing" : "You needed it");
      st(2); const w = how === "bridge" ? "quick" : how; ok(fact("cross.job.air") === w && WATCH.fan === 1 && !J() && !SCENES.items.watchlamp.show && !HANDS.hold, "air: " + w + ", heat " + fact("cross.heat") + ", guns " + fact("cross.guns") + ", friend " + fact("cross.friend"));
    }`,
  sweep: `
    for (const how of ["dead", "cold", "caught", "hid", "early", "paid", "word", "rank", "lied", "holed", "helm", "slot", "silent", "cup"]) {
      LEDGER.facts = {}; factSet("cross.wall", "left"); if (how === "cold") factSet("cross.heat", "off"); if (how === "word") factSet("you.from", "guard"); if (how === "rank") factSet("you.from", "fallen"); QUEST.cells = 9;
      crossTry("sweep"); st(6); const dead = ["dead", "cold", "caught", "cup"].includes(how);
      if (dead) { bodyPlace(-4.9, -0.2, 3); use("Switch everything"); st(6); bodyPlace(-1.0, -0.9, 2.4); }
      if (how === "hid") { use("Hide him in the wall"); st(8); ok(man().hidden && WATCH.panel < 0.05, "sweep: he is in the wall"); }
      if (how === "hid") for (const [x, z] of [[-0.8, 0.3], [-1.32, -1.55]]) { crossTry("sweep"); st(3); bodyPlace(x, z, 0); st(3); use("Hide him in the wall"); ok(till(() => man().hidden && WATCH.panel < 0.05, 12), "sweep: and with you in his way at " + x + ", " + z); }
      if (how === "early") { use("wall"); st(8); use("Talk to them"); talk("One. Only me"); }
      if (how === "helm") helmSit(true); if (how === "slot") { use("Shut the shutter"); st(3); ok(WATCH.shut === 1, "sweep: the slats are down"); PLAYTEST.look(-2.35, 1.3, -2.1); await shot("sweep-slats"); }
      ok(till(() => J().d.s === "beam", 40), "sweep: the light comes");
      if (how === "caught") { ok(till(() => { if (WATCH.beam.lamps[0].on > 0.6) { BODY.x = -2.35; BODY.z = -0.9; BODY.vx = 0.6; const w = J().d; KEYS.KeyW = !KEYS.KeyW; } return J().d.caught; }, 40), "sweep: you move in the light, they see it"); KEYS.KeyW = false; }
      else if (how === "cup") { bodyPlace(-1.95, -1.0, -1.57); PLAYTEST.look(-1.97, 0.79, -1.93); await shot("sweep-cup"); act("Hold the cup", 14); ok(!WATCH.cupDown && (J().d.cup || 0) < 0.9, "sweep: the cup stays on the table: " + (J().d.cup || 0).toFixed(2)); }
      else { st(7); await shot("sweep-" + how); }
      if (!dead || how === "caught") { ok(till(() => J().d.s === "ask", 60), "sweep: they ask"); if (how === "silent") { ok(till(() => fact("cross.job.sweep"), 60) && fact("cross.job.sweep") === "seen" && fact("cross.seen") === 2, "sweep: nobody answers: " + fact("cross.job.sweep")); continue; } await shot("sweep-ask-" + how); H.on ? act("Answer") : use("Answer them"); ok(till(() => TALK.on, 4), "sweep: they talk"); if (how !== "early") talk(...{ caught: ["My brother"], hid: ["One. Only me"], paid: ["I'll pay you"], word: ["a guard too"], rank: ["my family"], lied: ["My brother"], holed: ["None of your"], helm: ["My brother"], slot: ["One. Only me"] }[how]); else talk("One. Only me"); }
      ok(till(() => fact("cross.job.sweep"), 80), "sweep: over");
      st(3); const w = { dead: "dead", cold: "dead", caught: "lied", early: "hid", helm: "lied", slot: "hid", cup: "dead" }[how] || how;
      ok(fact("cross.job.sweep") === w && !man().hidden && WATCH.beam.lamps.every(l => l.on === 0) && WATCH.beam.thing.hidden && CROSS.lightTo === 1, "sweep: " + how + ": " + fact("cross.job.sweep") + ", they counted " + fact("cross.seen") + (fact("cross.hole") ? ", a hole" : ""));
      if (H.on) (H.away.t = 0, helmRise(), st(1));
    }`,
  nights: `
    const mine = ["knock", "air", "sweep"], N = CROSS_JOBS.filter(j => !mine.includes(j.id));
    ok(N.length === 3, "nights has " + N.length + " jobs: " + N.map(j => j.id + " in watch " + j.watch).join(", "));
    for (const j of N) { LEDGER.facts = {}; crossTry(j.id); st(3); ok(J() && J().id === j.id, j.id + ": begins"); await shot("nights-" + j.id); ok(till(() => fact("cross.job." + j.id), 260), j.id + ": you let it be: " + fact("cross.job." + j.id)); st(2); ok(!J() && !BODY.pose && !STAGE.on, j.id + ": and the ship is yours again"); }`,
  fight: `
    for (const [lighter, guns, hole] of [[true, "", false], [false, "dark", true], [undefined, "", false]]) {
      LEDGER.facts = {}; if (lighter !== undefined) factSet("cross.lighter", lighter); if (guns) factSet("cross.guns", guns); if (hole) factSet("cross.hole", true); if (hole) factSet("cross.heat", "off");
      crossTry("marks"); ok(till(() => QUEST.step === "raid", 40), "marks, then the fight");
      st(0.5); ok(H.plates === (hole ? 4 : 5), "plates " + H.plates); if (hole) await shot("fight-frost");
      if (guns) { H.trig = true; st(2); ok(!H.trig && !SPSHOTS.some(s => s.on && s.mine), "the guns are dark"); ok(till(() => CROSS.dark <= 0, 30), "and come back"); H.trig = true; H.hits = 0; st(0.4); ok(SPSHOTS.some(s => s.on && s.mine), "they shoot"); H.trig = false; }
      st(3); for (const e of RAIDERS) e.on = false; H.plates = Math.max(3, H.plates); till(() => H.wave === 2, 12); ok(RAIDERS.filter(e => e.on).length === (lighter === true ? 1 : lighter === false ? 3 : 2), "second wave: " + RAIDERS.filter(e => e.on).map(e => e.kind).join(" "));
    }`,
  ambush: `
    // (flown to its end by the pilot of js/31, with what the voice and the case left you)
    for (const [warned, lighter] of [[true, true], [true, false], [true, undefined], [false, false]]) {
      LEDGER.facts = {}; if (warned) factSet("cross.warned", true); if (lighter !== undefined) factSet("cross.lighter", lighter);
      crossTry("marks"); ok(till(() => QUEST.step === "raid", 40), "warned " + warned + ", lighter " + lighter); const S = SPACE.ship, W = SPFIGHTS.first; let lost = 0, first = 0, seen = {}, t = 0;
      ok(W[0].far === (warned ? 360 : 250) && W[1].kinds.length === (lighter === true ? 1 : lighter === false ? 3 : 2), "they start at " + W[0].far + " m; " + W.map(w => w.kinds.join("+")).join(", "));
      for (; t < 400 && !H.won && QUEST.step === "raid"; t += 1 / 60) {
        const on = RAIDERS.filter(e => e.on); if (on.length && !first) first = len3(on[0].x - S.at[0], on[0].y - S.at[1], on[0].z - S.at[2]); seen[H.wave] = Math.max(seen[H.wave] || 0, on.length);
        PLAYTEST.hold(); if (H.dead) { H.trig = false; if (H.dead > 3.6) { PLAYTEST.hold("Space"); lost++; } PLAYTEST.step(0.2); t += 0.2; PLAYTEST.hold(); continue; }
        const d = HELMTEST.dodge(H, S); KEYS.KeyD = d.r > 0.3; KEYS.KeyA = d.r < -0.3; KEYS.KeyE = d.u > 0.3; KEYS.KeyQ = d.u < -0.3; KEYS.Space = d.dash; PLAYTEST.step(1 / 60);
      }
      PLAYTEST.hold(); H.trig = H.heavy = false; ok(H.won || QUEST.step !== "raid", "won in " + t.toFixed(0) + " s, lost " + lost + " times first, plates " + H.plates + ", first one seen at " + first.toFixed(0) + " m, ships by wave " + JSON.stringify(seen));
    }`,
  save: `
    for (const w of [1, 2, 3, "marks"]) {
      LEDGER.facts = {}; crossTry(w); st(3); BODY.yaw = 1; w === "marks" || bodyPlace(-2.4, -0.1, 1); st(1); saveNow(); const k = JSON.parse(localStorage.getItem(SAVE_KEY));
      ok(k.place === "lane" && k.quest.step === "cross", "saved in " + w);
      LEDGER.facts = {}; QUEST.on = false; placeOpen("ship"); ok(saveLoad(), "opened"); playGo(); st(2);
      ok(QUEST.step === "cross" && CROSS.watch === (w === "marks" ? 4 : w) && !!man() && (w === "marks" ? H.on : !H.on && Math.abs(BODY.x + 2.4) < 0.3), "back in watch " + CROSS.watch + (H.on ? ", at the helm" : ", standing at " + BODY.x.toFixed(1)));
      ok(PLACE.movers.filter(m => m.name === "shutter" && !m.hidden).length === 0 && PLACE.bay.bay.hidden, "plates up, the bay is gone");
      if (w === "marks") { ok(till(() => QUEST.step === "raid", 40), "and the fight comes"); st(5); saveNow(); ok(saveLoad(), "a save in the fight"); playGo(); st(1); ok(QUEST.step === "cross" && CROSS.watch === 4 && H.on, "begins again at the marks"); }
    }
    LEDGER.facts = {}; crossTry("knock"); st(4); saveNow(); ok(saveLoad(), "a save in the middle of a job"); playGo(); ok(till(() => J() && J().id === "knock", 60), "and it comes again");`,
};
(async () => {
  for (const part of parts) {
    const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
    const t0 = Date.now(), stop = setTimeout(() => (say(false, part + ": took too long"), b.close()), +(process.env.MOST || 540) * 1000); // prettier-ignore
    try {
      const p = await b.newPage({ viewport: { width: pics ? 960 : 480, height: pics ? 540 : 270 } });
      p.on("pageerror", e => say(false, e.message + (e.stack || "").split("\n")[1]));
      p.on("console", m => m.type() === "error" && say(false, m.text().slice(0, 300)));
      await p.addInitScript(() => (window.requestAnimationFrame = () => 0));
      await p.goto("file://" + path.resolve(__dirname, "../index.html") + "#place-ship");
      await p.exposeFunction("ok", say);
      await p.exposeFunction("save", (n, d) => fs.writeFileSync(`${pics}/${n}.jpg`, Buffer.from(d.split(",")[1], "base64")));
      console.log("-- " + part);
      await p.evaluate(`(async () => { var PICS = ${!!pics}; ${HELP} ${PARTS[part]} })()`);
    } catch (e) { say(false, part + ": " + e.message.slice(0, 500)); } // prettier-ignore
    clearTimeout(stop);
    await b.close().catch(() => 0);
    console.log(`   ${((Date.now() - t0) / 1000).toFixed(0)} s`);
  }
  console.log(bad ? `${bad} wrong` : "all well");
  process.exit(bad ? 1 : 0);
})();
