// smoke checks, section "editor": run by tools/smoke.js (node drift-game/tools/smoke.js --only editor)
// SMK carries smoke.js's helpers and the names earlier parts of this section made; a part gives later parts what they use.
module.exports = async SMK => {
  const { URL, ctx, check } = SMK;
  // the editor's Play-test (19-main): index.html#play=editor plays the level kept in localStorage, and never touches the real save
  {
    const lc = await ctx();
    await lc.addInitScript(() => {
      if (location.hash !== "#play=editor") return;
      const level = {
        id: "smoke-edit",
        name: "Smoke edit",
        w: 12,
        h: 8,
        rects: [[1, 1, 10, 6]],
        spawn: [2.5, 3.5, 0],
        air: { fog: 0.2, dens: 0.08, fc: [16, 20, 34], hi: 0.3, lc: [255, 196, 140] },
        amb: 2,
        gain: 2,
        props: [["crate", 6.5, 3.5, 0]],
      };
      localStorage.setItem("drift.editor.play", JSON.stringify({ level, setup: 0, slot: "smoke-edit" }));
    });
    const lp = await lc.newPage();
    const lerrs = [];
    lp.on("pageerror", e => lerrs.push(e.message));
    await lp.goto(URL + "#play=editor");
    await lp.waitForTimeout(600);
    const pt = await lp.evaluate(() => {
      const before = localStorage.getItem(SAVE_KEY);
      saveGame();
      return {
        level: CUR.id === "smoke-edit" && LEVEL.id === "smoke-edit",
        spawn: Math.abs(P.x - 2.5) < 0.1 && Math.abs(P.y - 3.5) < 0.1,
        prop: PROPS.length === 1 && ENEMIES.length === 0,
        hint: getComputedStyle($("playtest")).display !== "none",
        saveKept: localStorage.getItem(SAVE_KEY) === before,
      };
    });
    check(
      "play-test: the editor's level is the one in play, you at its spawn, no guards, saving is blocked",
      Object.values(pt).every(Boolean) && !lerrs.length,
      { ...pt, lerrs },
    );
    await lc.close();
  }
};
