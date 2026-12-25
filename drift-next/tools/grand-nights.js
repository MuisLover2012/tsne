// Plays the three quiet jobs of the crossing (content/grand/nights.js), every end, one line each: ok or what is wrong.
// NODE_PATH=$(npm root -g) nice node tools/grand-nights.js [pot voice hums] [--only NAME] [--pics DIR] [--at "step:sec,step:sec"] [--size 640x360] [--from facts-json]
const { chromium } = require("playwright"), path = require("path"), fs = require("fs"); // prettier-ignore
const args = process.argv.slice(2), take = k => (args.includes(k) ? args.splice(args.indexOf(k), 2)[1] : null); // prettier-ignore
const only = take("--only"), pics = take("--pics"), at = (take("--at") || "").split(",").filter(Boolean), size = (take("--size") || "640x360").split("x").map(Number), more = JSON.parse(take("--from") || "{}"), halt = args.includes("stop") && args.splice(args.indexOf("stop"), 1); // prettier-ignore
// each run: job, facts before, the words to choose (first that matches), how to play it, how it must end
const RUNS = {
  "pot shared": { job: "pot", say: ["true:"], facts: { "you.from": "hauler", "you.why": "blame" }, pick: ["tastes of warm", "All of it", "Whose is", "always was", "They wrote my", "The tin", "whole tin", "Take it"], end: "shared", want: { "cross.salt": true, "cross.third": true } },
  "pot quiet": { job: "pot", facts: { "you.from": "choir" }, pick: ["described a root", "Half", "Say nothing", "Eat your", "The tin", "Say nothing", "You keep it"], end: "quiet", want: { "cross.salt": true }, his: true },
  "pot left": { job: "pot", away: true, end: "left" },
  "hums open": { job: "hums", facts: { "story.gunHow": "stolen", "you.from": "thief", "you.why": "debt", "you.owes": "hob" }, pick: ["What did you hear", "What are you", "Open the lid", "It said my name"], end: "open" },
  "hums answer": { job: "hums", facts: { "story.gunHow": "bought", "you.from": "choir", "cross.salt": true, "cross.lighter": true }, pick: ["Say nothing", "What do you want", "Does he know", "Ask me", "I'm afraid"], end: "answer", want: { "cross.warned": true, "cross.told": "afraid" } },
  "hums wake": { job: "hums", pick: ["Wake him", "To be put down", "Put your hand"], end: "wake", want: { "cross.friend": 3 } },
  "hums cover": { job: "hums", pick: ["What did you", "Ask me", "That's not", "Lay a cloth"], end: "cover" },
  "hums left": { job: "hums", away: true, end: "left" },
  "voice in truth": { job: "voice", facts: { "you.from": "guard" }, pick: ["Who are you", "Lane guard", "I'm coming", "Hold the lamp", "Throw the line", "Let him answer", "He's going back", "What do I owe"], end: "in", want: { "cross.lighter": true, "cross.ikka": "truth", "cross.voiceWas": "real" } },
  "voice in lied": { job: "voice", pick: ["What can you see", "I'm coming", "Put a round", "He's the cook", "Say nothing"], end: "in", want: { "cross.ikka": "lied" } },
  "voice called": { job: "voice", pick: ["You've said", "open band"], end: "called", want: { "cross.lighter": false } },
  "voice left": { job: "voice", pick: ["I'm coming", "Back away"], end: "left" },
  "voice passed": { job: "voice", away: true, end: "left" },
  "voice caught": { job: "voice", facts: { "walk.named": "hob", "you.from": "tinker" }, pick: ["Listen to the noise", "I'm coming", "Throw the line"], end: "caught", want: { "cross.lighter": false, "cross.voiceWas": "bait" } },
  "voice sprung": { job: "voice", facts: { "walk.named": "man" }, pick: ["You've said", "I'm coming", "Hold the lamp", "Turn the lamp", "Fire"], end: "sprung", want: { "cross.lighter": true } },
  "voice slipped": { job: "voice", facts: { "story.noorTold": true }, pick: ["I'm coming", "Put a round", "Leave"], end: "slipped" },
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
    if (TALK.on || stageHolds()) return;
    if (J.st === "sign" && r.job === "pot" && d.step === "call" && d.t > 5) return PLAYTEST.walk(-2.6, -0.6), PLAYTEST.look(-2.45, 0.86, -1.7), PLAYTEST.step(0.1), pressUse();
    if (d.step === "cut" && NIGHT.press && !d.chop && d.at0 - d.k > 0.02) NIGHT.press();
    if (NIGHT.hand) NIGHT.hand(0.1, 0.05);
    if (d.step === "fill" && NIGHT.press) NIGHT.press(!!r.his || d.mine > d.his);
    if (d.step === "tin" && NIGHT.press) NIGHT.press();
    if (r.job === "hums" && d.step === "call" && d.t > 17 && d.cloth) PLAYTEST.walk(-2.6, -0.6), PLAYTEST.look(-2.375, 0.92, -1.7), PLAYTEST.step(0.1), pressUse();
    if (r.job === "voice") {
      const go = (x, z, p) => (PLAYTEST.walk(x, z), PLAYTEST.look(...p), PLAYTEST.step(0.1), pressUse()); // prettier-ignore
      if (d.step === "call" && d.t > 6 && !HELM.on) go(1.65, 0.85, NIGHT_RADIO);
      if (d.step === "fly" && d.at) { const H = HELM, a = d.at; H.mx = spTurn(Math.atan2(a[2], a[0]) - H.aim[0]) * 0.2; H.my = (Math.asin(a[1] / len3(...a)) - H.aim[1]) * 0.2; d.V ||= [0, 0, 0]; KEYS.KeyW = true; } else if (d.step !== "trap") KEYS.KeyW = false; // prettier-ignore
      if (d.step === "trap") KEYS.KeyW = !!d.hooked && !r.lazy;
      if (d.step === "hatch" && (d.reach || !d.wheel) && !(d.bt > R.t)) ((d.bt = R.t + 1), go(-3.3, d.wheel ? 1.75 : 1.5, [-3.3, 1.12, 2.24]));
      if (d.step === "help" && d.t > 1.2 && !d.moved) ((d.moved = 1), bodyPlace(-2.9, 0.1, 2.6));
      if (d.step === "ikka" && !d.moved2) ((d.moved2 = 1), bodyPlace(-4.4, 0.55, -1.8));
    }
  };
  window.nightPic = () => (drawNow(), cv.toDataURL("image/jpeg", 0.9));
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
        for (const [i, c] of JSON.parse(process.env.CAMS || "[]").entries()) {
          await p.evaluate(c => { for (const q of NIGHT_PICTURE) c.forEach((v, i) => (q[i] = v)); PLAYTEST.step(0.07); }, c); // prettier-ignore
          fs.writeFileSync(`${pics}/cam${i}.jpg`, Buffer.from((await p.evaluate(() => nightPic())).split(",")[1], "base64"));
        }
        if (pics) fs.writeFileSync(`${pics}/${name.replace(/ /g, "-")}-${s}-${t}.jpg`, Buffer.from((await p.evaluate(() => nightPic())).split(",")[1], "base64"));
      }
      if (at.length && got === "at" && halt) { process.env.EVAL && console.log(JSON.stringify(await p.evaluate(process.env.EVAL))); console.log("stopped", await p.evaluate(() => window.R.log.join(" | ")), errs); continue; } // prettier-ignore
      if (got !== "end" && got !== "stuck") got = await p.evaluate(() => nightOn(null));
      const o = await p.evaluate(() => (PLAYTEST.step(4), { how: fact("cross.job." + R.r.job), t: R.t, log: R.log, facts: Object.fromEntries(Object.entries(LEDGER.facts).filter(([k]) => /^cross/.test(k))), left: PLACE.movers.filter(m => /^(night |thing:n)/.test(m.name)).length, pose: !!BODY.pose, helm: HELM.on, J: !!NIGHT.J, people: PEOPLE.map(p => p.id) }));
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
    // the two films, skipped at once; and what the making of things costs in one frame
    if (!at.length) for (const [name, step] of [["pot shared", "eat"], ["voice in truth", "reel"]]) {
      if ((only && !name.includes(only)) || (args.length && !args.includes(RUNS[name].job))) continue;
      errs.length = 0;
      await p.evaluate(([r, name]) => nightPlay(r, name), [{ ...RUNS[name] }, name]);
      const o = await p.evaluate(step => {
        const run = nightRun, own = nightRiver; let worst = 0, river = 0, n = 0; // prettier-ignore
        nightRun = (...a) => { const t = performance.now(), m = !!NIGHT.making; run(...a); if (m) (n++, (R.ms ||= []).push(+(performance.now() - t).toFixed(1)), (worst = Math.max(worst, performance.now() - t))); }; // prettier-ignore
        nightOn([step, 0]);
        let skipped = false;
        const bot = nightBot;
        nightBot = (...a) => (STAGE.on && !STAGE.on.free && STAGE.t > 0.5 && ((skipped = true), stageStop(true)), bot(...a));
        const end = nightOn(null);
        nightBot = bot;
        nightRun = run;
        const t = performance.now();
        for (let i = 0; i < 50; i++) ((SPRITES.n = 0), own(i, 1));
        river = (performance.now() - t) / 50;
        return { end, skipped, how: fact("cross.job." + R.r.job), worst: +worst.toFixed(1), river: +river.toFixed(2), n, ms: R.ms.join(" ") };
      }, step);
      const good = o.end === "end" && o.skipped && o.how === RUNS[name].end && !errs.length;
      if (!good) bad++;
      console.log(`${good ? "ok   " : "WRONG"} skip in ${name}: ${JSON.stringify(o)} ${[...new Set(errs)].join("; ")}`);
    }
    // a save made in the middle of each job: it opens clean, and the job comes again and can be played to its end
    if (!at.length) for (const [name, step, sec] of [["pot shared", "cut", 3], ["pot quiet", "white", 6], ["voice in truth", "fly", 4], ["voice in lied", "ikka", 6], ["hums open", "open", 5]]) {
      if ((only && !name.includes(only)) || (args.length && !args.includes(RUNS[name].job))) continue;
      errs.length = 0;
      await p.evaluate(([r, name]) => nightPlay(r, name), [{ ...RUNS[name] }, name]);
      const got = await p.evaluate(q => nightOn(q), [step, sec]);
      const o = await p.evaluate(() => {
        saveNow();
        const ok = saveLoad();
        playGo();
        PLAYTEST.step(1);
        Object.assign(R, { picks: [...R.r.pick], seen: "", log: [] });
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
