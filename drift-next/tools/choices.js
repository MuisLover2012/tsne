// Every answer the story takes, and what comes of it. node tools/choices.js [--pics DIR] [--only hob,bar,lane,truth,whole]   NODE_PATH=$(npm root -g)
// Each part is played in the real loop without drawing; prints the facts of each branch and what is different in the places afterwards.
const { chromium } = require("playwright"), path = require("path"), fs = require("fs");
const args = process.argv.slice(2), arg = k => (args.includes(k) ? args[args.indexOf(k) + 1] : ""), pics = arg("--pics"), only = arg("--only"), want = k => !only || only.split(",").includes(k); // prettier-ignore
let bad = 0;
const say = (ok, what) => (ok || bad++, console.log((ok ? "PASS  " : "FAIL  ") + what));
function tools() {
  const P = PLAYTEST, T = (window.CT = {}); // prettier-ignore
  window.requestAnimationFrame = () => 0;
  T.step = P.step;
  // a new story, at this step in this place, as this one, with these facts and cells
  T.start = (place, step, facts = {}, cells = 3) => {
    HUD.end = false;
    if (TALK.on) ((TALK.done = null), talkShut());
    menuShut();
    $("hud").classList.add("live");
    mindsNew();
    WORLD.mem = {};
    WITH.on = false;
    MATE.on = false;
    Object.assign(QUEST, { on: true, step: "", dressed: true, cells, beats: [], busy: false, seated: false, calls: 0, said: 0 });
    BODY.pose = null;
    HANDS.wear = "day";
    ledgerIn(facts);
    (placeStart(place), place !== "berth-row" && ["shove", "vos"].forEach(k => delete KEPT[k]));
    BODY.pose = null;
    QUEST.beats.length = 0;
    CHANGES.place = null;
    questGo(step);
    PLAYING = true;
    P.step(0.3);
  };
  // answer by the first words of a choice; "" takes the first. Runs until the talk is over
  T.talk = (picks, secs = 60) => {
    const said = [];
    let node = null, n = 0; // prettier-ignore
    for (let t = 0; t < secs * 10; t++) {
      P.step(0.1);
      if (!TALK.on) { if (n && n >= picks.length) break; if (n && t > 40) break; continue; } // prettier-ignore
      if (TALK.node !== node) ((node = TALK.node), said.push(...node.say));
      if (!TALK.ready) { if (TALK.t > 0.1) TALK.t = 0.1; continue; } // prettier-ignore
      const w = picks[n++], i = w ? TALK.opts.findIndex(o => o[0].startsWith(w)) : 0; // prettier-ignore
      if (i < 0) return { stuck: `"${w}" is not offered: ${TALK.opts.map(o => o[0]).join(" / ")}`, said };
      talkPick(i);
    }
    return TALK.on ? { stuck: "the talk does not end at " + TALK.id, said } : { said };
  };
  T.facts = () => JSON.stringify(Object.fromEntries(Object.entries(LEDGER.facts).filter(([k]) => !/^(you\.|gear)/.test(k))));
  // how the places stand now for somebody who comes back
  T.after = () => {
    const F = { ...LEDGER.facts }, out = []; // prettier-ignore
    for (const id of ["berth-row", "well", "bar"]) {
      T.start(id, "free", { ...F }, QUEST.cells);
      WITH.on = false;
      const base = { hob: 1, ilse: 1, kesh: 1, newone: 0, ilseout: 0 };
      for (const k in base) { const p = choiceWho(k); if (p && +!p.hidden !== base[k]) out.push(`${id}: ${k} is ${p.hidden ? "gone" : "there"}`); } // prettier-ignore
      if (id === "berth-row") {
        if (spot("doorCell").locked) out.push("your door is locked");
        if (PLACE.movers.some(m => m.name === "mark:door")) out.push("a mark by your door");
      }
      const g = choiceWho("gorm");
      if (g && !/^(Not|Mind|Full|One|Behave yourself)/.test(g.lines[0])) out.push(`doorman: "${g.lines[0]}"`);
      if (id === "well") out.push(`guard: "${laneLine()}"`);
    }
    ledgerIn(F);
    return out;
  };
}
(async () => {
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] }),
    p = await b.newPage({ viewport: { width: 960, height: 540 } }), errors = []; // prettier-ignore
  p.on("pageerror", e => errors.push(e.message + (e.stack || "").split("\n")[1]));
  p.on("console", m => m.type() === "error" && errors.push(m.text().slice(0, 300)));
  await p.goto("file://" + path.resolve(__dirname, "../index.html"));
  await p.evaluate("(" + tools + ")()");
  const shot = async name => { if (!pics) return; fs.mkdirSync(pics, { recursive: true }); await p.evaluate(() => drawNow()); await p.screenshot({ path: `${pics}/${name}.png` }); }; // prettier-ignore
  const run = (f, a) => p.evaluate(f, a).catch(e => ({ stuck: e.message.split("\n").slice(0, 3).join(" ") }));
  const tell = async (name, r, after = true) => {
    say(!r.stuck, `${name}: ${r.stuck || r.facts}`);
    if (!r.stuck && after) console.log("        later: " + (r2 => r2.stuck || r2 || "as it was")(await run(() => (fact("bar.way") || factSet("bar.way", "talk"), CT.after().join("; ")))));
  };
  // ---- Hob ----
  const hob = (from, picks) => run(([from, picks]) => {
    CT.start("berth-row", "hob", from === "OWES" ? { "you.owes": "hob" } : from ? { "you.from": from } : {});
    const d = spot("doorCell"); Object.assign(d, { want: 1, open: 1 }); d.tick(0);
    bodyPlace(13.2, 4.5, -Math.PI / 2);
    const r = CT.talk(picks); CT.step(6);
    if (!r.stuck && QUEST.step !== "lift") r.stuck = "the story stays at " + QUEST.step;
    return { ...r, facts: CT.facts() + ` cells ${QUEST.cells}` };
  }, [from, picks]); // prettier-ignore
  if (want("hob")) {
    const J = ["I'll take it", "Take them"];
    for (const [n, from, k] of [["honest", "", ["I haven't", "Why are", "Where's", "Keep them"]], ["part of it", "", ["Take three", ...J]], ["bargain", "", ["One more", ...J]], ["thanks", "OWES", ["You let my", ...J]], ["sweet", "", ["You look", ...J]], ["threat", "", ["Knock here", "I'll go"]],
      ["silent", "", ["Say nothing", "Say nothing", "I'm not"]], ["silent, then for Ilse", "", ["Say nothing", "Leave her", ...J]], ["own way", "", ["I haven't", "No. I'll"]], ["hauler", "hauler", ["I carried", ...J]], ["fallen", "fallen", ["Thirty", "I'll go"]],
      ["guard", "guard", ["I wore", ...J]], ["thief", "thief", ["Feel", "I'll go"]], ["choir", "choir", ["Who is", ...J]], ["tinker", "tinker", ["Your heater", ...J]]]) await tell("Hob, " + n, await hob(from, k)); // prettier-ignore
    // (what a threat looks like in his body, and what you find later)
    await run(() => { CT.start("berth-row", "hob", { "you.from": "hauler" }); const d = spot("doorCell"); factSet("you.owes", "hob"); Object.assign(d, { want: 1, open: 1 }); d.tick(0); bodyPlace(13.2, 4.6, -Math.PI / 2); for (let i = 0; i < 90 && !TALK.ready; i++) (CT.step(0.1), TALK.on && (TALK.t = Math.min(TALK.t, 0.1))); CT.step(1); }); // prettier-ignore
    await shot("hob-answers");
    await run(() => { talkPick(TALK.opts.findIndex(o => o[0].startsWith("Knock here"))); CT.step(1); }); // prettier-ignore
    await shot("hob-threat");
    const walk = await run(() => { CT.start("berth-row", "hob"); const d = spot("doorCell"); Object.assign(d, { want: 1, open: 1 }); d.tick(0); bodyPlace(13.2, 4.6, -Math.PI / 2); CT.step(2); bodyPlace(17.4, 1.7, 0); CT.step(3); return { stuck: QUEST.step === "lift" && !TALK.on ? "" : "still at " + QUEST.step, facts: CT.facts() }; }); // prettier-ignore
    await tell("Hob, walk out on him", walk, false);
    await run(() => { CT.start("berth-row", "free", { "row.hob": "threat", "row.berth": "given", "row.putOut": "ilse", "walk.wanted": true, "bar.way": "threat", "row.hobFeels": "afraid", "row.rent": "waived" }, 8); CT.step(1); bodyPlace(12.7, 1.2, 1.75); BODY.pitch = -0.05; CT.step(0.5); }); // prettier-ignore
    await shot("row-given-and-mark");
    await run(() => { bodyPlace(13.4, 5.6, 0.7); BODY.pitch = -0.2; CT.step(0.5); }); // prettier-ignore
    await shot("row-newone");
  }
  // ---- the man ----
  const man = (facts, cells, picks, twice) => run(([facts, cells, picks, twice]) => {
    CT.start("bar", "bar", facts, cells); CT.step(1);
    const c = spot("man").chair; bodyPlace(...c.out, c.yaw); questSit();
    let r = CT.talk(picks); CT.step(5);
    if (twice && !r.stuck) { if (QUEST.step !== "bar") return { stuck: "did not get up: " + QUEST.step }; questSit(); r = CT.talk(twice); CT.step(5); }
    if (!r.stuck && QUEST.step !== "docks") r.stuck = "the story stays at " + QUEST.step;
    return { ...r, facts: CT.facts() + ` cells ${QUEST.cells}` };
  }, [facts, cells, picks, twice]); // prettier-ignore
  if (want("bar")) {
    const H = { "row.hob": "honest", "row.job": "taken" }, W = "All right"; // prettier-ignore
    for (const [n, f, c, k, t] of [["sent by Hob", H, 8, ["Hob sent", W]], ["his trust", { "row.job": "refused" }, 3, ["You haven't", "Who are"]], ["Brakka's word", { ...H, "bar.word": true }, 8, ["Brakka", W]], ["Kesh's marker, won at cards", { ...H, "bar.marker": true }, 8, ["Kesh's", W]],
      ["bought", H, 8, ["Four cells", W]], ["threat", H, 8, ["Slide", W]], ["opened first", H, 8, ["Open it", "It looked", "Hob sent", W]], ["not today, then back", H, 8, ["Not today"], ["You haven't", W]], ["stolen before", { ...H, "bar.way": "stolen" }, 8, null]]) { // prettier-ignore
      if (k) await tell("the man, " + n, await man(f, c, k, t), false);
      else await tell("the man, " + n, await run(f => { CT.start("bar", "bar", { ...f, "bar.way": undefined }, 8); CT.step(1); BARS.off = true; choiceWho("man").look_ = [2, 1.5, 9]; parcelGrab(); CT.step(2); const c = spot("man").chair; bodyPlace(...c.out, c.yaw); questSit(); const r = CT.talk(["I'm sorry"]); CT.step(5); return { stuck: r.stuck || (QUEST.step === "docks" ? "" : "at " + QUEST.step), facts: CT.facts() }; }, f), false); // prettier-ignore
    }
    const w = await run(() => { CT.start("bar", "bar", {}, 8); CT.step(1); bodyPlace(5.2, 2.9, -1.57); mindFeel("keeper", { trust: 20 }); keeperTalk(); CT.talk(["Who is"], 8); return CT.facts(); }); // prettier-ignore
    say(/bar.word/.test(w), "Brakka gives you her word when she trusts you: " + JSON.stringify(w));
    await run(() => { if (TALK.on) talkShut(); CT.start("bar", "bar", { "row.job": "taken" }, 8); CT.step(1); const c = spot("man").chair; bodyPlace(...c.out, c.yaw); questSit(); const go = w => { for (let i = 0; i < 200 && !TALK.ready; i++) (CT.step(0.1), TALK.on && (TALK.t = Math.min(TALK.t, 0.1))); if (w) (talkPick(TALK.opts.findIndex(o => o[0].startsWith(w))), CT.step(0.2)); }; go("Open it"); go(); CT.step(0.3); }); // prettier-ignore
    await shot("man-opened");
  }
  // ---- the lane ----
  const lane = (facts, picks, how) => run(([facts, picks, how]) => {
    CT.start("well", "docks", { "bar.way": "talk", "with.view": 2, ...facts }, 8);
    bodyPlace(21.5, -3.15, 0); CT.step(0.6); withHere(); CT.step(0.6);
    const go = (x, z, keys) => { const r = PLAYTEST.walk(x, z, keys, 14); return r === true || r; }, ends = () => fact("walk.check") || "";
    let r = {};
    if (how === "decoy" || how === "water") {
      if (how === "decoy") (go(24, -1.4), go(20, 0.6), laneDecoy()); else (go(25.2, -4.2), go(26.2, -5), go(27.6, -5.05), laneWater());
      r = CT.talk(picks); CT.step(how === "decoy" ? 7 : 3); window.CTHOLD = !!HANDS.hold;
      if (how === "water" && !HANDS.hold) r.stuck = "no can in your hand";
      go(24.5, -3.2); go(29.6, -3.25); go(31.2, -3.2);
    } else if (how === "sneak") {
      go(24, -1.1);
      for (let i = 0; i < 300 && !LANE.away; i++) CT.step(0.1);
      PLAYWITH.low = true; go(28.6, -1.25); go(31.2, -2.6); PLAYWITH.low = false;
    } else if (how === "ignore") { go(26.5, -3.2); go(31.2, -3.2); }
    else { PLAYTEST.walk(26, -3.2, "", 6); r = CT.talk(picks); if (!r.stuck && how === "back") { if (ends()) r.stuck = "it was settled though you turned away"; go(22, -3.2); CT.step(3); } go(29.6, -3.25); go(31.2, -3.2); }
    CT.step(5);
    if (!r.stuck && !ends()) r.stuck = `not past them: at ${BODY.x.toFixed(1)}, ${BODY.z.toFixed(1)}, ${TALK.on ? TALK.id : "no talk"}`;
    if (!r.stuck && HANDS.hold) r.stuck = "the can is still in your hand";
    const d = PLACE.doors.dock; if (!r.stuck && d.locked) r.stuck = "the docks' door is locked";
    return { ...r, facts: CT.facts() + ` cells ${QUEST.cells}` };
  }, [facts, picks, how]); // prettier-ignore
  if (want("lane")) {
    const few = arg("--few");
    for (const [n, f, k, h] of [["talk, his name", {}, ["Stove", "The hooded"]], ["talk, Hob's name", { "row.hob": "honest", "row.hobFeels": "warm" }, ["Stove", "Hob"]], ["bribe, Kesh's name", {}, ["3 cells", "Kesh"]], ["cheaper bribe (Hob warned you), empty line", { "row.hobWarned": true }, ["2 cells", "No name"]], ["talk, a made up name", {}, ["Stove", "Make"]], ["no name for free", {}, ["Stove", "You don't"]],
      ["Hob told on you", { "row.hobTold": true }, ["Stove", "Then ask", "Make"]], ["push through", {}, ["Push"]], ["walk past them", {}, [], "ignore"], ["guard", { "you.from": "guard" }, ["Fourth"]], ["choir", { "you.from": "choir" }, ["It is for", "No name"]], ["hauler", { "you.from": "hauler" }, ["Dock crew", "Make"]], ["fallen", { "you.from": "fallen" }, ["You will", "Make"]],
      ["send them to the traders", {}, ["She told"], "decoy"], ["carry water in", {}, ["I'll carry"], "water"], ["creep past", {}, [], "sneak"], ["turn round, then push", {}, ["Turn round"], "back"]].filter(r => !few || r[0].match(few))) await tell("the lane, " + n, await lane(f, k, h)); // prettier-ignore
    const at = async (name, f, a) => (await run(f, a), await shot(name));
    await at("lane-stop", () => { CT.start("well", "docks", { "bar.way": "talk" }, 8); bodyPlace(25.6, -3.3, 0); CT.step(0.4); withHere(); for (let i = 0; i < 90 && !TALK.ready; i++) CT.step(0.1); }); // prettier-ignore
    await at("lane-wait", () => { talkShut(); CT.start("well", "well", {}, 8); bodyPlace(24, -2.2, 0); for (let i = 0; i < 200 && !LANE.away; i++) CT.step(0.1); CT.step(1.5); }); // prettier-ignore
    await at("water", () => { CT.start("well", "docks", { "bar.way": "talk" }, 8); bodyPlace(27.5, -4.95, -1.2); CT.step(0.4); withHere(); laneWater(); CT.talk(["I'll carry"]); CT.step(2.5); BODY.yaw = 0; BODY.pitch = -0.35; bodyPlace(25.6, -3.3, 0); BODY.pitch = -0.4; CT.step(1); }); // prettier-ignore
    await at("counter", () => { CT.start("well", "well", {}, 8); bodyPlace(27.2, -3.9, -1.2); BODY.pitch = -0.2; CT.step(0.6); }); // prettier-ignore
    await at("ilse-out", () => { CT.start("well", "free", { "bar.way": "talk", "row.putOut": "ilse" }, 8); CT.step(1); bodyPlace(28.4, 6.4, -1.3); BODY.pitch = -0.3; CT.step(0.6); }); // prettier-ignore
    await at("peek", () => { CT.start("well", "docks", { "bar.way": "talk" }, 8); bodyPlace(10, 1.7, 0); CT.step(0.5); BODY.pitch = -0.9; CT.step(0.2); if (USE) usePress(); CT.step(2); }); // prettier-ignore
    say(await run(() => !!fact("bar.opened")), "looking down at your coat: you can look inside the package on your own");
  }
  // ---- the question, and who comes ----
  if (want("truth")) for (const [n, f, k] of [["the truth about the light", { "bar.opened": true, "with.view": 0 }, "Yes"], ["a lie", { "bar.opened": true, "row.hobFeels": "warm" }, "No"], ["keep it, wanted", { "walk.wanted": true, "walk.named": "false" }, "That's mine"], ["you named him, and say sorry", { "walk.named": "man", "with.view": -1 }, "I was"], ["you named him, and lie", { "walk.named": "man", "with.view": -1 }, "You heard"], ["a lie, opened, cold Hob", { "bar.opened": true, "row.hobFeels": "cold" }, "No"], ["say nothing and board", {}, null]]) // prettier-ignore
    await tell("his question, " + n, await run(([f, k]) => {
      CT.start("docks", "docks", { "bar.way": "talk", "with.view": 1, "walk.check": "talk", ...f }, 8);
      CT.step(1); bodyPlace(-22, 12.6, 0); CT.step(0.4); withHere(); docksMeet(choiceWho("man")); CT.step(0.4);
      const r = k ? CT.talk([k]) : (CT.step(2), TALK.on ? {} : { stuck: "he never asks" });
      for (const q of [[-8, 11.5], [-3.3, 9.6], [-3.3, 1], [-2.4, -0.3]]) PLAYTEST.walk(...q);
      CT.step(6);
      if (!r.stuck && QUEST.step !== "board") r.stuck = "not aboard: " + QUEST.step;
      return { ...r, facts: CT.facts() };
    }, [f, k]), false); // prettier-ignore
  say(!errors.length, "no errors from the page" + (errors.length ? ": " + [...new Set(errors)].slice(0, 6).join("\n        ") : ""));
  await b.close();
  process.exit(bad ? 1 : 0);
})();
