// Plays the three quiet jobs of the crossing (content/grand/nights.js), every end, one line each: ok or what is wrong.
// NODE_PATH=$(npm root -g) nice node tools/grand-nights.js [pot voice hums] [--only NAME] [--pics DIR] [--at "step:sec,step:sec"] [--size 640x360] [--from facts-json]
const { chromium } = require("playwright"), path = require("path"), fs = require("fs"); // prettier-ignore
const args = process.argv.slice(2), take = k => (args.includes(k) ? args.splice(args.indexOf(k), 2)[1] : null); // prettier-ignore
const only = take("--only"), pics = take("--pics"), at = (take("--at") || "").split(",").filter(Boolean), size = (take("--size") || "640x360").split("x").map(Number), more = JSON.parse(take("--from") || "{}"), halt = args.includes("stop") && args.splice(args.indexOf("stop"), 1); // prettier-ignore
// each run: job, facts before, the words to choose (first that matches), how to play it, how it must end
const RUNS = {
  "pot shared": { job: "pot", facts: { "you.from": "hauler", "you.why": "blame" }, salt: 9, pick: ["tastes of warm", "Whose is", "always was", "They wrote my", "The tin", "whole tin"], end: "shared", want: { "cross.salt": true, "cross.third": true } },
  "pot quiet": { job: "pot", facts: { "you.from": "choir" }, salt: 1.4, pick: ["described a root", "Say nothing", "Eat your", "The tin", "Say nothing"], end: "quiet", want: { "cross.salt": true }, his: true, skip: ["Take it"] },
  "pot idle": { job: "pot", skip: ["Tip", "Stir", "Taste", "Let the salt", "Hand him", "Eat", "Take it"], idle: true, pick: ["Say nothing"], end: "quiet", want: { "cross.salt": true } },
  "pot walks": { job: "pot", rise: "stir", end: "left" },
  "pot back": { job: "pot", rise: "stir", back: 6, salt: 9, pick: ["tastes of", "There's two", "The tin"], end: "shared" },
  "pot late": { job: "pot", rise: "tin", salt: 9, pick: ["tastes of", "There's two", "The tin"], end: "shared" },
  "pot left": { job: "pot", away: true, end: "left" },
  "hums open": { job: "hums", facts: { "story.gunHow": "stolen", "you.from": "thief", "you.why": "debt", "you.owes": "hob" }, pick: ["What did you hear", "What are you", "Say nothing more", "It said my name"], hum: "lid", end: "open" },
  "hums lid at once": { job: "hums", stand: "lid", pick: ["What is it"], end: "open" },
  "hums answer": { job: "hums", facts: { "story.gunHow": "bought", "you.from": "choir", "cross.salt": true, "cross.lighter": true }, pick: ["Say nothing", "What do you want", "Does he know", "Ask me", "I'm afraid"], end: "answer", want: { "cross.warned": true, "cross.told": "afraid" } },
  "hums wake": { job: "hums", stand: "wake", pick: ["To be put down", "And after"], end: "wake", want: { "cross.friend": 3 } },
  "hums cover": { job: "hums", pick: ["What did you", "Ask me", "That's not", "Say nothing more"], hum: "cover", end: "cover" },
  "hums still": { job: "hums", pick: ["What did you", "Say nothing more"], end: "left" },
  "hums left": { job: "hums", away: true, end: "left" },
  "voice in truth": { job: "voice", facts: { "you.from": "guard" }, pick: ["Who are you", "Lane guard", "I'm coming", "Let him answer", "He's going back", "What do I owe"], near: "look", end: "in", want: { "cross.lighter": true, "cross.ikka": "truth", "cross.voiceWas": "real" } },
  "voice in lied": { job: "voice", pick: ["What can you see", "I'm coming", "He's the cook", "Say nothing"], near: "round", fight: true, end: "in", want: { "cross.ikka": "lied" } },
  "voice his": { job: "voice", pick: ["I'm coming", "Let him", "Say nothing"], near: "idle", winch: "idle", end: "in" },
  "voice cut": { job: "voice", pick: ["I'm coming"], near: "line", winch: "cut", end: "left" },
  "voice called": { job: "voice", pick: ["You've said", "open band"], end: "called", want: { "cross.lighter": false } },
  "voice off": { job: "voice", pick: ["Say nothing"], end: "left" },
  "voice left": { job: "voice", pick: ["I'm coming"], near: "back", end: "left" },
  "voice no helm": { job: "voice", pick: ["I'm coming"], nohelm: true, end: "left" },
  "voice passed": { job: "voice", away: true, end: "left" },
  "voice caught": { job: "voice", facts: { "walk.named": "hob", "you.from": "tinker" }, pick: ["Listen to the noise", "I'm coming"], near: "line", end: "caught", want: { "cross.lighter": false, "cross.voiceWas": "bait" } },
  "voice idle bait": { job: "voice", facts: { "walk.named": "hob" }, pick: ["I'm coming"], near: "idle", lazy: true, end: "caught" },
  "voice sprung": { job: "voice", facts: { "walk.named": "man" }, pick: ["You've said", "I'm coming"], near: "wreck", found: "fire", end: "sprung", want: { "cross.lighter": true } },
  "voice slipped": { job: "voice", facts: { "story.noorTold": true }, pick: ["I'm coming"], near: "round", found: "leave", end: "slipped" },
}; // prettier-ignore
function tools() {
  cv.requestPointerLock = null;
  window.nightPlay = (r, name) => {
    LEDGER.facts = {};
    for (const k in r.facts || {}) factSet(k, r.facts[k]);
    crossTry(r.job);
    window.R = { r, name, log: [], seen: "", t: 0, picks: [...(r.pick || [])], told: new Set() };
  };
  // goes on until step:sec (a picture is wanted), the end, or `most` seconds
  window.nightOn = (stop, most = 400) => {
    const R = window.R, r = R.r; // prettier-ignore
    for (let i = 0; i < most * 10; i++) {
      PLAYTEST.step(0.1, 30);
      R.t += 0.1;
      const J = CROSS.job, d = J && J.d; // prettier-ignore
      if (J && d.step !== R.seen) ((R.seen = d.step), R.log.push(`${d.step}@${R.t.toFixed(0)}`));
      for (const b of HUD.bubbles) if (!R.told.has(b.text)) (R.told.add(b.text), r.words && R.log.push(`"${b.text}"`));
      if (fact("cross.job." + r.job)) return "end";
      if (stop && d && d.step === stop[0] && d.t >= stop[1]) return "at";
      if (stop && d && stop[0] !== d.step && R.log.some(l => l.startsWith(stop[0] + "@"))) return "past";
      if (r.away) continue;
      if (TALK.on && TALK.ready) {
        const say = R.picks.findIndex(p => TALK.opts.some(o => o[0].includes(p))), n = say < 0 ? 0 : TALK.opts.findIndex(o => o[0].includes(R.picks[say])); // prettier-ignore
        if (say >= 0) R.picks.splice(say, 1);
        R.log.push(`> ${TALK.opts[n][0]}`);
        talkPick(n);
      }
      if (!J) continue;
      nightBot(J, d, r);
    }
    return "stuck";
  };
  // the hands of the one who plays
  window.nightBot = (J, d, r) => {
    const go = (x, z, p) => (PLAYTEST.walk(x, z), PLAYTEST.look(...p), PLAYTEST.step(0.1), pressUse()), act = NIGHT.act && STAGE.act === NIGHT.act ? STAGE.act : null, say = act ? val(act.say) : ""; // prettier-ignore
    KEYS.KeyE = false;
    if (TALK.on) return;
    if (r.rise && d.step === r.rise && d.t > 3 && !R.rose && BODY.pose) { R.rose = R.t; nightRise(); return; } // prettier-ignore
    if (r.back && d.rose > r.back) { R.back = 1; go(-2.6, -0.6, [-2.3, 0.86, -1.75]); return; } // prettier-ignore
    if (d.rose !== undefined) return;
    if (J.st === "sign" && r.job === "pot" && d.step === "call" && d.t > 5) return go(-2.6, -0.6, [-2.45, 0.86, -1.7]);
    if (d.step === "cut" && NIGHT.press && !d.chop && d.at0 - d.k > 0.02) NIGHT.press();
    if (d.step === "fill" && NIGHT.press && !r.idle) NIGHT.press(!!r.his || d.mine > d.his);
    if (d.step === "tin" && NIGHT.press && !r.idle) NIGHT.press();
    if (act && r.job === "pot" && !(r.skip || []).some(w => say.includes(w)) && !(say.includes("Let the salt") && d.gone * 3 > r.salt)) KEYS.KeyE = !(R.t % 3 < 0.1);
    if (r.job === "hums") {
      const stand = [-2.6, -0.6];
      if (d.step === "call" && d.t > 17 && d.cloth && !d.carry && !r.stand) return go(...stand, [-2.375, 1.15, -1.7]);
      const want = d.step === "call" ? d.t > 12 && r.stand : d.step === "free" && r.hum;
      if (want && !d.lids && want !== "lid" && !d.carry && !BODY.pose) return want === "wake" ? go(1.0, -0.4, nightMan().head()) : go(-1.2, -1.1, NIGHT_HOOKS);
      if (want && want !== "lid" && BODY.pose) return void (BODY.pose.t > 2.4 && nightRise());
      if (want && (want === "lid" || d.carry)) { if (!BODY.pose && len2(BODY.x - stand[0], BODY.z + 0.95) > 0.35) PLAYTEST.walk(stand[0], -0.95); PLAYTEST.look(d.box.at[0], d.box.at[1] + 0.12, d.box.at[2]); KEYS.KeyE = !!act && !(R.t % 5 < 0.1); } // prettier-ignore
      if (d.step === "two" && act) (len2(BODY.x + 2.7, BODY.z + 0.95) > 0.35 && !BODY.pose && bodyPlace(-2.7, -0.95, -1.5), PLAYTEST.look(-2.52, 0.9, -1.76), (KEYS.KeyE = !(R.t % 3 < 0.1)));
    }
    if (r.job === "voice") {
      if (d.step === "call" && d.t > 6 && !HELM.on) go(1.65, 0.85, NIGHT_RADIO);
      if (d.step === "go" && !r.nohelm && !HELM.on && d.t > 1) helmSit();
      const aim = (a, k = 0.2) => { const H = HELM; H.mx = spTurn(Math.atan2(a[2], a[0]) - H.aim[0]) * k; H.my = (Math.asin(a[1] / len3(...a)) - H.aim[1]) * k; }; // prettier-ignore
      KEYS.KeyW = KEYS.KeyS = HELM.trig = false;
      if (d.step === "fly" && d.at) (aim(d.at), (KEYS.KeyW = true));
      if (d.step === "near") {
        const n = d.t > 4 ? r.near : "", W = [d.at[0] + 34, d.at[1] - 6, d.at[2] + 52]; // prettier-ignore
        if (n === "back") KEYS.KeyS = true;
        if (n === "wreck" && d.t > 6) aim([W[0] + 34, W[1], W[2] - 20]);
        if (n === "round" && !R.shot) ((R.shot = 1), (HELM.trig = true));
        if ((n === "line" || (n === "round" && R.shot) || (n === "look" && d.looked)) && act) KEYS.KeyE = true;
      }
      if (d.step === "found") { if (r.found === "leave") KEYS.KeyS = d.t > 5; else if (d.t > 5) { const M = d.boats.mat, S = SPACE.ship.at; aim([0, 1, 2].map(i => M[12 + i] + M[i] * -30 + M[4 + i] * 9 + M[8 + i] * -13 - S[i])); HELM.trig = d.t > 7 && Math.floor(d.t * 5) % 5 === 0; } } // prettier-ignore
      if (d.step === "trap") KEYS.KeyW = !!d.hooked && !r.lazy;
      if (d.step === "winch" && r.winch !== "idle") {
        if (HELM.on) ((HELM.away.t = 0), helmRise());
        else if (r.winch === "cut" && d.r > 0.3) go(0.5, 0.8, WINCH.cut);
        else { if (!R.at) ((R.at = 1), PLAYTEST.walk(1.0, 0.85)); PLAYTEST.look(1.15, 0.85, 1.3); if (!(BODY.z > 0.5)) bodyPlace(1.0, 0.85, 1.5); KEYS.KeyE = !!act && (r.fight ? true : d.pull < 0.8 && Math.sin(d.ta) < 0.5); } // prettier-ignore
      }
      if (d.step === "hatch" && !(r.winch === "idle") && (d.reach || !d.wheel) && !(d.bt > R.t)) ((d.bt = R.t + 1), go(-3.3, d.wheel ? 1.75 : 1.5, [-3.3, 1.12, 2.24]));
      if (d.step === "help" && d.t > 1.2 && !d.moved) ((d.moved = 1), bodyPlace(-2.9, 0.1, 2.6));
      if (d.step === "ikka" && !d.moved2) ((d.moved2 = 1), HELM.on ? ((HELM.away.t = 0), helmRise()) : 0, bodyPlace(-4.4, 0.55, -1.8));
      if (d.step === "off9" && r.fight && d.ask && !d.wheel9) go(-3.3, 1.5, [-3.3, 1.12, 2.24]);
      if (d.step === "off9" && d.open9 && !d.moved3 && r.fight) ((d.moved3 = 1), bodyPlace(-2.4, 0.3, 2.4));
    }
  };
  window.nightPic = () => (Array.from({ length: 24 }, () => (PLAYTEST.step(0.004), drawNow())), drawNow(), // (the light is worked out over many frames)
    cv.toDataURL("image/jpeg", 0.9));
}
(async () => {
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
  let bad = 0;
  try {
    const p = await b.newPage({ viewport: { width: size[0], height: size[1] } }), errs = []; // prettier-ignore
    p.on("pageerror", e => errs.push("ERR " + e.message));
    p.on("console", m => ["error", "warning"].includes(m.type()) && !/GL Driver/.test(m.text()) && errs.push(m.text().slice(0, 500)));
    await p.addInitScript(() => (window.requestAnimationFrame = () => 0));
    await p.goto("file://" + path.resolve(__dirname, "../index.html"));
    await p.waitForFunction(() => typeof crossTry === "function" && typeof PLACE === "object" && !!PLACE);
    await p.evaluate(tools);
    if (pics) fs.mkdirSync(pics, { recursive: true });
    for (const name in RUNS) {
      const r = { ...RUNS[name], facts: { ...RUNS[name].facts, ...more } };
      if ((only && !name.includes(only)) || (args.length && !args.includes(r.job))) continue;
      errs.length = 0;
      const t0 = Date.now();
      await p.evaluate(([r, name]) => nightPlay(r, name), [r, name]);
      let got = "";
      for (const a of at) {
        const [s, t] = a.split(":");
        got = await p.evaluate(q => nightOn(q), [s, +t]);
        if (got === "end" || got === "stuck") break;
        if (pics) fs.writeFileSync(`${pics}/${name.replace(/ /g, "-")}-${s}-${t}.jpg`, Buffer.from((await p.evaluate(() => nightPic())).split(",")[1], "base64"));
      }
      if (at.length && got === "at" && halt) { process.env.EVAL && console.log(JSON.stringify(await p.evaluate(process.env.EVAL))); console.log("stopped", await p.evaluate(() => window.R.log.join(" | ")), errs); continue; } // prettier-ignore
      if (got !== "end" && got !== "stuck") got = await p.evaluate(() => nightOn(null));
      const o = await p.evaluate(() => (PLAYTEST.step(4), { how: fact("cross.job." + R.r.job), t: R.t, log: R.log, facts: Object.fromEntries(Object.entries(LEDGER.facts).filter(([k]) => /^cross/.test(k))), left: (nightLingerDrop(), PLACE.movers.filter(m => /^(night |thing:n)/.test(m.name)).length), pose: !!BODY.pose, helm: HELM.on, J: !!NIGHT.J, people: PEOPLE.map(p => p.id) }));
      const wrong = [];
      if (got !== "end") wrong.push("stuck in " + (o.log.filter(l => l[0] !== ">").pop() || "?"));
      if (r.end && o.how !== r.end) wrong.push(`ended ${o.how}, not ${r.end}`);
      for (const k in r.want || {}) if (o.facts[k] !== r.want[k]) wrong.push(`${k} is ${o.facts[k]}`);
      if (o.left || o.J || o.people.length !== 1) wrong.push(`left behind: ${o.left} things, ${o.people}`);
      wrong.push(...new Set(errs));
      if (wrong.length) bad++;
      console.log(`${wrong.length ? "WRONG" : "ok   "} ${name}: ${o.how}, ${o.t.toFixed(0)} s, ${JSON.stringify(o.facts)} ${wrong.join("; ")} (${((Date.now() - t0) / 1000).toFixed(0)} s)`);
      if (process.env.LOG) console.log("   " + o.log.join(" | "));
    }
    // a save made in the middle of each job: it opens clean, and the job comes again and can be played to its end
    if (!at.length) for (const [name, step, sec] of [["pot shared", "cut", 3], ["pot quiet", "white", 6], ["voice in truth", "fly", 4], ["voice in truth", "winch", 5], ["voice in lied", "ikka", 6], ["voice in truth", "off9", 11], ["hums open", "open", 3]]) {
      if ((only && !name.includes(only)) || (args.length && !args.includes(RUNS[name].job))) continue;
      errs.length = 0;
      await p.evaluate(([r, name]) => nightPlay(r, name), [{ ...RUNS[name] }, name]);
      const got = await p.evaluate(q => nightOn(q), [step, sec]);
      const o = await p.evaluate(() => {
        saveNow();
        const ok = saveLoad();
        playGo();
        PLAYTEST.step(1);
        Object.assign(R, { rose: 0, back: 0, at: 0, shot: 0, picks: [...R.r.pick], seen: "", log: [] });
        const left = Object.keys(SCENES.items).filter(n => /^n[a-z]/.test(n)).length + PEOPLE.length - 1; // prettier-ignore
        return { ok, left, end: nightOn(null), how: fact("cross.job." + R.r.job), speed: CROSS.speed };
      });
      const good = got === "at" && o.ok && o.end === "end" && o.how === RUNS[name].end && !o.left && !errs.length;
      if (!good) bad++;
      console.log(`${good ? "ok   " : "WRONG"} save in ${name}, ${step}: ${JSON.stringify([got, o])} ${[...new Set(errs)].join("; ")}`);
    }
  } catch (e) { console.log("TOOL", e.message); bad = 1; } finally { await b.close(); } // prettier-ignore
  process.exit(bad ? 1 : 0);
})();
