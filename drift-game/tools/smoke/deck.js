// smoke checks, section "deck": run by tools/smoke.js (node drift-game/tools/smoke.js --only deck)
// SMK carries smoke.js's helpers and the names earlier parts of this section made; a part gives later parts what they use.
module.exports = async SMK => {
  const { URL, ctx, check } = SMK;
    const dc = await ctx(),
      dp = await dc.newPage();
    await dp.goto(URL + "#deck");
    await dp.waitForTimeout(500);
    check(
      "intro: #deck, and a headless start, go to the training deck",
      await dp.evaluate(() => LEVEL.id === "training" && !INTRO.on),
    );
    // Start over in the main game brings the start screen back: Demo room goes to the training deck, Main game to a fresh intro
    const back = await dp.evaluate(() => {
      introStart();
      togglePause(true);
      $("bReset").click();
      const pick = STARTPICK && $("startPick").style.display === "flex";
      $("bDemo").click();
      const demo = LEVEL.id === "training" && !INTRO.on && !STARTPICK;
      togglePause(true);
      $("bReset").click();
      $("bMain").click();
      return { pick, demo, main: LEVEL.id === "berth-row" && INTRO.on && INTRO.step === 1 };
    });
    check("Start over brings back the start screen: Main game or Demo room", Object.values(back).every(Boolean), back);
    await dc.close();
};
