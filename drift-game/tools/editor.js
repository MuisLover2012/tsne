// Level editor check (about 10 s): node drift-game/tools/editor.js
// Opens editor.html and checks: no console errors; every level exports to text that evaluates back to the same data;
// a moved prop; Play-test opens the game on the edited level (the moved prop is in PROPS) and O comes back to the editor.
const { chromium } = require("playwright");
const path = require("path");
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
  check("no console errors", errs.length === 0, errs.slice(0, 3));
  console.log(fails.length ? "FAILED: " + fails.join(", ") : "PASS");
  await b.close();
  process.exit(fails.length ? 1 : 0);
})();
