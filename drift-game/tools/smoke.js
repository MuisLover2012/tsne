// One quick check of the training room (about 15 s): node drift-game/tools/smoke.js
// Loads the page, then runs the game's own update in fast steps (sim) to test moving, colliding, patrols, spotting,
// chasing, hearing, cover and groups of guards. Prints PASS or the failures. Add a check when you add a feature.
// Screenshots: pass --shots to save them in /tmp (core-*.png).
const { chromium } = require("playwright");
const path = require("path");
const { clipOf, heldOverlap, handGaps } = require("./clip.js");
const URL = "file://" + path.resolve(__dirname, "../index.html");
const SHOTS = process.argv.includes("--shots");
// Sections (each in its own browser context, closed when done, so memory is freed): core gpu editor intro lift speed deck.
//   --only intro,lift   run just those sections        --list   print the section names
//   --timing            print the elapsed seconds before each check
//   --until "text"      stop a section right after the first check whose name contains the text (quick tries)
const SECTIONS = ["core", "gpu", "editor", "intro", "lift", "speed", "deck"];
const argAfter = f => {
  const i = process.argv.indexOf(f);
  return i > 0 ? process.argv[i + 1] : null;
};
const ONLY = argAfter("--only") ? argAfter("--only").split(",") : null;
const UNTIL = argAfter("--until");
const NOSEED = process.argv.includes("--noseed");
const TIMING = process.argv.includes("--timing"); // a seconds stamp before each check, to see where the time goes
const T0 = Date.now();
if (process.argv.includes("--list") || (ONLY && ONLY.some(o => !SECTIONS.includes(o)))) {
  console.log("sections: " + SECTIONS.join(" "));
  process.exit(ONLY ? 1 : 0);
}
const want = name => !ONLY || ONLY.includes(name);
class Stop extends Error {}
// every page gets the same seeded Math.random (so a check does the same thing every run) and a window.gc to free the heap
const SEED_JS = () => {
  window.__seed = n => {
    let a = (0x9e3779b9 ^ Math.imul(n + 1, 0x85ebca6b)) | 0;
    Math.random = () => {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };
  window.__seed(0);
};
// a number from a check's name: after each check every page's random numbers start again from it, so what one check draws never
// shifts what the next one gets (adding or changing a check leaves the others' luck alone)
const seedOf = name => [...name].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) | 0, 7);
(async () => {
  const b = await chromium.launch({ args: ["--js-flags=--expose-gc"] });
  // a fresh context with the seeded random; its pages are the caller's to close
  const opened = [];
  const ctx = async (w = 640, h = 360, init) => {
    const c = await b.newContext({ viewport: { width: w, height: h } });
    opened.push(c);
    if (!NOSEED) await c.addInitScript(SEED_JS);
    if (init) await c.addInitScript(init);
    return c;
  };
  const errs = [],
    fails = [];
  const check = (name, ok, info) => {
    console.log((TIMING ? "[" + ((Date.now() - T0) / 1000).toFixed(0) + "s] " : "") + (ok ? "ok   " : "FAIL ") + name + (info !== undefined ? "  " + JSON.stringify(info) : ""));
    if (!ok) fails.push(name);
    if (!NOSEED) for (const c of opened) for (const p of c.pages()) p.evaluate(n => window.__seed && __seed(n), seedOf(name)).catch(() => {});
    for (const c of opened) for (const p of c.pages()) p.evaluate(() => window.gc && gc()).catch(() => {}); // free garbage between checks
    if (UNTIL && name.includes(UNTIL)) throw new Stop();
  };
  if (TIMING)
    setInterval(async () => {
      // every 20 s: each open page's live JS heap (MB) and the whole browser's memory, to see what grows
      for (const c of opened)
        for (const p of c.pages()) {
          const m = await p.evaluate(() => Math.round(performance.memory.usedJSHeapSize / 1048576)).catch(() => -1);
          console.log("      [heap " + m + " MB, page " + p.url().slice(-12) + "]");
        }
    }, 20000).unref();
  // runs one section if wanted; a Stop (from --until) ends just that section
  const section = async (name, fn) => {
    if (!want(name)) return;
    try {
      await fn();
    } catch (e) {
      if (!(e instanceof Stop)) throw e;
      console.log("(stopped after --until " + JSON.stringify(UNTIL) + " in " + name + ")");
    } finally {
      while (opened.length) await opened.pop().close().catch(() => {}); // a section leaves no page behind
    }
  };
  // each section's checks live in tools/smoke/NAME.js, run in the order given; a section's parts share one object (SMK) that
  // starts with the helpers above (to add checks: put them in the part they belong to, or add a part and name it here)
  const SMK = { chromium, path, clipOf, heldOverlap, handGaps, URL, SHOTS, SECTIONS, argAfter, ONLY, UNTIL, NOSEED, TIMING, T0, want, Stop, SEED_JS, seedOf, b, opened, ctx, errs, fails, check, section };
  const parts = files => async () => {
    const shared = { ...SMK };
    for (const f of files) await require("./smoke/" + f + ".js")(shared);
  };
  // ---- core: the training room and everything that shares its page ----
  await section("core", parts(["core-01-moving", "core-02-breaking-fx", "core-03-guards", "core-04-builds-weapons", "core-05-bodies-lights-duties", "core-06-cover-groups-people", "core-07-menus-space", "core-08-ships-cutscenes-bodies", "core-09-tough", "core-10-sharpeye-juggernaut", "core-11-infiltration-acrobatics", "core-12-disguises-ai", "core-13-menu-controls"]));
  await section("gpu", parts(["gpu"]));
  await section("editor", parts(["editor"]));
  // ---- the playable intro (18u, 18v): the bunk, Hob's knock, the dressed door, the row's life, the lift to the Well ----
  await section("intro", parts(["intro-01-row", "intro-02-well", "intro-03-docks", "intro-04-engine-wear"]));
  await section("lift", parts(["lift"]));
  // the speed check has its own fresh page: after the intro's checks the first page holds gigabytes the frames then add to
  await section("speed", parts(["speed"]));
  await section("deck", parts(["deck"]));
  console.log(fails.length ? "FAILED: " + fails.join(", ") : "PASS");
  await b.close();
  process.exit(fails.length ? 1 : 0);
})();
