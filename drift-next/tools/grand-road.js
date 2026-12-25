// The joints of the big quests in one page: from the line in the dark to the end card. Every chapter is opened by the one before it (never by hand), played a
// little, saved and opened again in the middle, and then said to be over by its own grandDone. Each chapter's own test plays its inside.
// NODE_PATH=$(npm root -g) node tools/grand-road.js
require("./fast.js");
const { chromium } = require("playwright"), path = require("path"); // prettier-ignore
const NEXT = ["taken", "gather", "lung", "quota", "eye", "breakout"];
(async () => {
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
  let bad = 0;
  try {
    const p = await b.newPage({ viewport: { width: 640, height: 360 } }), errs = []; // prettier-ignore
    p.on("pageerror", e => errs.push("ERR " + e.message));
    p.on("console", m => ["error", "warning"].includes(m.type()) && !/GL Driver|GPU stall/.test(m.text()) && errs.push(m.text().slice(0, 300)));
    await p.addInitScript(() => (window.requestAnimationFrame = () => 0));
    p.setDefaultTimeout(200000);
    await p.goto("file://" + path.resolve(__dirname, "../index.html"));
    await p.waitForFunction(() => typeof grandTry === "function" && typeof PLACE === "object" && !!PLACE);
    await p.evaluate(() => {
      cv.requestPointerLock = null;
      // go on for `secs`: films are skipped, the first answer is given
      window.roadOn = secs => {
        for (let i = 0; i < secs * 10; i++) {
          PLAYTEST.step(0.1);
          if (STAGE.on && STAGE.t > 0.4 && !TALK.on) stageStop(true);
          if (TALK.on && TALK.ready) talkPick(0);
          else if (TALK.on && TALK.page >= 0 && !TALK.node.opts) talkNext();
        }
        return { step: QUEST.step, place: PLACE.id, x: +BODY.x.toFixed(1), y: +BODY.y.toFixed(1), z: +BODY.z.toFixed(1), task: QUEST.line || "", film: STAGE.on && STAGE.on.id, talk: !!TALK.on, down: !!FIGHT.down, heap: Math.round((performance.memory || {}).usedJSHeapSize / 1e6), boxes: PLACE.rooms.length };
      };
      for (const k of ["fall.choice", "adrift.next"]) factSet(k, "after");
      factSet("big.end", "out");
      factSet("big.man", "with");
      grandTry("taken");
    });
    for (const id of NEXT) {
      const t0 = Date.now(), wrong = []; // prettier-ignore
      const a = await p.evaluate(() => roadOn(25));
      if (a.step !== id) wrong.push(`the step is ${a.step}`);
      const s = await p.evaluate(() => (saveNow(), saveLoad()));
      await p.evaluate(() => playGo());
      const c = await p.evaluate(() => roadOn(12));
      if (!s && id !== "taken") wrong.push("the save does not open"); // (nothing is saved in the first film: a page as new has none to open)
      if (c.step !== id && NEXT.indexOf(c.step) < NEXT.indexOf(id)) wrong.push(`after the save the step is ${c.step}`);
      await p.evaluate(() => { const c = document.createElement("canvas"); drawNow(); }); // prettier-ignore
      wrong.push(...new Set(errs.splice(0)));
      if (wrong.length) bad++;
      console.log(`${wrong.length ? "WRONG" : "ok   "} ${id}: ${JSON.stringify(a)} | opened again: ${JSON.stringify(c)} ${wrong.join("; ")} (${((Date.now() - t0) / 1000).toFixed(0)} s)`);
      await p.evaluate(id => { if (STAGE.on) ((STAGE.on.done = null), stageStop(true)); if (TALK.on) ((TALK.done = null), talkShut()); grandDone(id); }, id); // prettier-ignore
    }
    const e = await p.evaluate(() => roadOn(30));
    const ok = !NEXT.includes(e.step);
    if (!ok || errs.length) bad++;
    console.log(`${ok && !errs.length ? "ok   " : "WRONG"} the end: ${JSON.stringify(e)} ${errs.join("; ")}`);
  } catch (e) { console.log("TOOL", e.message.slice(0, 600)); bad = 1; } finally { await b.close(); } // prettier-ignore
  process.exit(bad ? 1 : 0);
})();
