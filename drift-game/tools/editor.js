// Level editor check (about 10 s): node drift-game/tools/editor.js
// Opens editor.html and checks: no console errors; every level exports to text that evaluates back to the same data;
// the prompt box (prompt text, a fake claude answer with deliberate problems, change + undo), the stand-alone build over http;
// a moved prop; Play-test opens the game on the edited level (the moved prop is in PROPS) and O comes back to the editor.
const { chromium } = require("playwright");
const path = require("path"),
  fs = require("fs"),
  http = require("http"),
  { execFileSync } = require("child_process");
const URL = "file://" + path.resolve(__dirname, "../editor.html");
(async () => {
  const b = await chromium.launch();
  const pg = await b.newPage({ viewport: { width: 1400, height: 800 } });
  const errs = [],
    fails = [];
  pg.on("pageerror", e => errs.push(e.message));
  pg.on("console", m => m.type() === "error" && errs.push(m.text()));
  const check = (name, ok, info) => {
    console.log((ok ? "ok   " : "FAIL ") + name + (info !== undefined ? "  " + JSON.stringify(info) : ""));
    if (!ok) fails.push(name);
  };
  await pg.goto(URL);
  await pg.waitForTimeout(500);
  check(
    "opens with levels listed",
    await pg.evaluate(() => EDITOR.st.slots.length >= 4 && !!EDITOR.st.level),
    await pg.evaluate(() => EDITOR.st.slots),
  );

  // export every level, evaluate the text with a stub addLevel, compare with the original
  const bad = await pg.evaluate(() => {
    const out = [];
    for (const id of Object.keys(LEVELS)) {
      let got = null;
      new Function("addLevel", "PI", EDITOR.exportText(LEVELS[id]))(d => (got = d), Math.PI);
      if (!got || JSON.stringify(got) !== JSON.stringify(LEVELS[id])) out.push(id);
    }
    return out;
  });
  check("every level survives export and evaluates back to the same data", bad.length === 0, bad);

  // move a prop in a level that has some, and play-test it
  const pre = await pg.evaluate(() => {
    const slot = EDITOR.st.slots.find(s => (EDITOR.st.files[s].props || []).length > 2);
    EDITOR.openSlot(slot);
    const was = EDITOR.st.level.props[0].slice(0, 3);
    EDITOR.edit(l => (l.props[0][1] = Math.round((l.props[0][1] + 0.4) * 10) / 10));
    return { slot, was, now: EDITOR.st.level.props[0].slice(0, 3), draft: EDITOR.hasDraft(slot) };
  });
  check("a moved prop is kept as a draft", pre.draft && pre.now[1] !== pre.was[1], pre);
  await Promise.all([pg.waitForURL(/index\.html#play=editor/), pg.click("#playtest")]);
  await pg.waitForTimeout(800);
  const g = await pg.evaluate(
    pre => ({
      level: CUR.id === LEVEL.id && LEVEL.id === pre.slot,
      prop: PROPS.some(p => p.x === pre.now[1] && p.y === pre.now[2]),
      oldGone: !PROPS.some(p => p.x === pre.was[1] && p.y === pre.was[2] && p.m === pre.was[0]),
      hint: getComputedStyle($("playtest")).display !== "none",
      saveBlocked: (() => {
        const k = localStorage.getItem(SAVE_KEY);
        saveGame();
        return localStorage.getItem(SAVE_KEY) === k;
      })(),
    }),
    { ...pre, now: [pre.now[0], pre.now[1], pre.now[2]], was: pre.was },
  );
  check("Play-test opens the game on the edited level, hint shown, saving blocked", Object.values(g).every(Boolean), g);

  // O goes back to the editor with that level selected
  await Promise.all([pg.waitForURL(/editor\.html#level=/), pg.keyboard.press("KeyO")]);
  await pg.waitForTimeout(500);
  check(
    "O returns to the editor on the same level, draft kept",
    await pg.evaluate(s => EDITOR.st.slot === s && EDITOR.hasDraft(s), pre.slot),
  );

  // ---- the prompt: its text, then a fake claude.sample that answers with a level that has two deliberate problems ----
  const readme = fs.readFileSync(path.resolve(__dirname, "../content/README.md"), "utf8");
  const pt = await pg.evaluate(
    readme => ({
      text: EDITOR.promptText({ mode: "make", request: "a small bar", readme }),
      change: EDITOR.promptText({ mode: "change", request: "make it darker", level: EDITOR.editorLevelData(), readme }),
      fallback: EDITOR.promptText({ mode: "make", request: "x", readme: null }).includes("Level keys:"),
    }),
    readme,
  );
  check(
    "prompt text is under 120 KB with the format table and the prop list",
    pt.text.length < 120000 &&
      pt.change.length < 120000 &&
      pt.text.includes("| `rects` |") &&
      pt.text.includes("crateM ") &&
      pt.text.includes("generation ships") &&
      pt.fallback,
    { make: pt.text.length, change: pt.change.length },
  );
  const FAKE = () => {
    const made = {
      id: "Fake Bar",
      name: "Fake bar",
      w: 20,
      h: 12,
      rects: [[2, 2, 17, 9]],
      props: [
        ["crate", 4.5, 4.5, 0],
        ["barrel", 0.5, 5.5, 0],
        ["bogus", 5, 5, 0],
      ],
      lamps: [{ x: 8.5, y: 5.5, r: 5, i: 0.8, c: [255, 190, 120] }],
      work: { desk: { x: 6.5, y: 3.5, fa: 0, kind: "console", t: [5, 8] } },
      setups: [{ name: "One", foes: [{ name: "Ash", x: 8.5, y: 5.5, fa: 0, duties: ["desk", "gone"] }] }],
      spawn: [3.5, 5.5, 0],
    };
    window.claude = {
      use: async name =>
        name === "sample"
          ? {
              json: async (input, o) => {
                o.onText({ text: "{" });
                if (!input.includes("The current level:")) return made;
                const cur = JSON.parse(input.split("The current level:\n")[1].split("\n\nThe instruction")[0]);
                return { ...cur, name: "Darker", amb: 0.5 };
              },
            }
          : null,
    };
  };
  const pg2 = await b.newPage({ viewport: { width: 1400, height: 800 } });
  pg2.on("pageerror", e => errs.push(e.message));
  pg2.on("console", m => m.type() === "error" && errs.push(m.text()));
  await pg2.addInitScript(FAKE);
  await pg2.goto(URL);
  await pg2.waitForTimeout(500);
  await pg2.click("#openPrompt");
  await pg2.fill("#promptText", "a small bar with one guard");
  await pg2.click("#promptMake");
  await pg2.waitForFunction(() => document.querySelectorAll("#promptFixes li").length > 0);
  const made = await pg2.evaluate(() => ({
    slot: EDITOR.st.slot,
    props: EDITOR.st.level.props.map(p => p[0]),
    fixes: [...document.querySelectorAll("#promptFixes li")].map(l => l.textContent),
    duties: EDITOR.st.level.setups[0].foes[0].duties,
    lamps: EDITOR.st.level.lamps.length,
    history: document.querySelectorAll("#promptHistory li").length,
  }));
  check(
    "Make a new level loads the fake answer as a new draft level and lists the fixes",
    made.slot === "fake-bar" &&
      made.props.join() === "crate,barrel" &&
      made.fixes.some(f => /off a wall/.test(f)) &&
      made.fixes.some(f => /duty/.test(f)) &&
      made.duties.join() === "desk" &&
      made.lamps >= 3 &&
      made.history === 1,
    made,
  );
  await pg2.screenshot({ path: "/tmp/editor-prompt.png" });
  await Promise.all([pg2.waitForURL(/index\.html#play=editor/), pg2.click("#playtest")]);
  await pg2.waitForTimeout(800);
  check(
    "Play-test loads the prompted level in the game",
    await pg2.evaluate(() => LEVEL.id === "fake-bar" && PROPS.length === 2),
  );
  await pg2.goBack();
  await pg2.waitForTimeout(500);
  await pg2.click('.tabs button[data-tab="tabPrompt"]');
  await pg2.fill("#promptText", "make the hall darker");
  await pg2.click("#promptChange");
  await pg2.waitForFunction(() => EDITOR.st.level.name === "Darker");
  const undone = await pg2.evaluate(() => {
    const was = EDITOR.st.level.name;
    EDITOR.undo();
    return [was, EDITOR.st.level.name, EDITOR.st.level.id];
  });
  check(
    "Change this level replaces the level and one Undo brings the old one back",
    undone.join() === "Darker,Fake bar,fake-bar",
    undone,
  );

  // ---- the stand-alone build, served over http: Play-test goes to game.html and O comes back to editor.html ----
  const dir = "/home/user/editor-artifact";
  execFileSync("node", [path.resolve(__dirname, "editor-artifact.js"), dir], { stdio: "ignore" });
  const srv = http.createServer((q, r) => {
    const f = path.join(dir, decodeURIComponent(q.url.split(/[?#]/)[0]).replace(/\/$/, "/index.html"));
    fs.readFile(f, (e, d) =>
      e
        ? (r.writeHead(404), r.end())
        : (r.writeHead(200, {
            "Content-Type":
              { ".html": "text/html", ".js": "text/javascript", ".css": "text/css" }[path.extname(f)] || "text/plain",
          }),
          r.end(d)),
    );
  });
  await new Promise(ok => srv.listen(0, ok));
  const base = "http://localhost:" + srv.address().port + "/";
  const pg3 = await b.newPage({ viewport: { width: 1400, height: 800 } });
  pg3.on("pageerror", e => errs.push(e.message));
  pg3.on(
    "console",
    m =>
      m.type() === "error" &&
      !/fonts\.g|ERR_|Failed to load resource/.test(m.text() + (m.location().url || "")) &&
      errs.push(m.text()),
  );
  await pg3.goto(base + "index.html");
  await pg3.waitForTimeout(700);
  const art = await pg3.evaluate(async () => ({
    levels: EDITOR.st.slots.length,
    readme: (await (await fetch("content/README.md")).text()).includes("## The level format"),
    note: document.getElementById("promptNote").textContent,
  }));
  check(
    "stand-alone build opens, can fetch the level format, shows the no-prompting note",
    art.levels >= 4 && art.readme && /stand-alone/.test(art.note),
    art,
  );
  await Promise.all([pg3.waitForURL(/game\.html#play=editor/), pg3.click("#playtest")]);
  await pg3.waitForTimeout(800);
  check("stand-alone Play-test opens game.html on the level", await pg3.evaluate(() => CUR.id === LEVEL.id));
  await Promise.all([pg3.waitForURL(/index\.html#level=/), pg3.keyboard.press("KeyO")]);
  await pg3.waitForTimeout(500);
  check("O comes back to the editor page it left", await pg3.evaluate(() => !!EDITOR.st.level));
  await pg3.evaluate(() => (location.href = "editor.html"));
  await pg3.waitForTimeout(500);
  check("editor.html is in the build too", await pg3.evaluate(() => !!EDITOR.st.level));
  srv.close();
  check("no console errors", errs.length === 0, errs.slice(0, 3));
  console.log(fails.length ? "FAILED: " + fails.join(", ") : "PASS");
  await b.close();
  process.exit(fails.length ? 1 : 0);
})();
