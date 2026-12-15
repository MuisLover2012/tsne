// smoke checks, section "core", part 13 of 13: run by tools/smoke.js (node drift-game/tools/smoke.js --only core)
// SMK carries smoke.js's helpers and the names earlier parts of this section made; a part gives later parts what they use.
module.exports = async SMK => {
  const { path, b, errs, check, cc, ev, shot, one, rx, fl, build, gun, chest } = SMK;
  // ---- suit menu polish: armour as one rating on the wheel, models turn only with the right stick ----
  const mp = await ev(() => {
    openSuit(-1);
    const hub = $("menu").textContent.includes("Armor rating") && !$("menu").querySelector(".hBar b.ap");
    openSuit(1);
    previewLoop(1000);
    const a0 = PREV_A;
    previewLoop(1500);
    const still = PREV_A === a0;
    PAD.rx = 1;
    previewLoop(1600);
    const turned = PREV_A > a0;
    PAD.rx = 0;
    closeSuit();
    return { hub, still, turned };
  });
  check(
    "suit menu: armor rating number on the wheel; models stay still until the right stick turns them",
    mp.hub && mp.still && mp.turned,
    mp,
  );

  const sv = await ev(() => {
    // the wheel has no groups: Q and E there do nothing (they used to throw)
    openSuit();
    let wheel = true;
    try {
      suitKey({ code: "KeyE" });
      suitKey({ code: "KeyQ" });
    } catch (e) {
      wheel = false;
    }
    closeSuit();
    // a save made in your runner's cabin loads you back into the cabin, not onto another deck at its spot
    startFlight();
    SH.vx = SH.vy = SH.vz = 0;
    standUp();
    const cx = P.x,
      cy = P.y;
    saveGame();
    sitDown();
    endFlight();
    useLevel("training");
    resetRoom(0);
    loadGame();
    const cabin = LEVEL.id === "runner" && Math.abs(P.x - cx) < 0.01 && Math.abs(P.y - cy) < 0.01 && CB.from === "training";
    sitDown();
    endFlight();
    useLevel("training");
    resetRoom(0);
    // a chest first emptied after the save is full again when the save loads; quest flags from after it are gone
    delete CHESTS[LEVEL.id];
    saveGame();
    const had = levelChests()[1].length;
    levelChests()[1].length = 0;
    QF.later = 1;
    loadGame();
    const chest = had > 0 && levelChests()[1].length === had && !QF.later;
    // changing the detail keeps where you are in its own slot, not over your save
    const mine = localStorage.getItem(SAVE_KEY);
    P.x += 0.5;
    localStorage.setItem("drift.resume", JSON.stringify(saveData()));
    const own = localStorage.getItem(SAVE_KEY) === mine;
    localStorage.removeItem("drift.resume");
    return { wheel, cabin, chest, had, own };
  });
  check(
    "saving: the wheel's Q/E, a save in the cabin loads in the cabin, chests and quests as saved, detail keeps your save",
    sv.wheel && sv.cabin && sv.chest && sv.own,
    sv,
  );

  const gc = await ev(() => {
    // your footlocker holds every gun you don't carry: take one and it's your main gun, the old one goes back
    useLevel("training");
    resetRoom(0);
    const fl = LEVEL.chests.findIndex(c => c.guns),
      was = mainGunType();
    openChest(fl);
    const listed = chestSides()
        .c.filter(x => x.gun)
        .map(x => x.gun),
      pick = listed.find(t => t !== "pistol" && t !== "smg") || listed[0];
    chestMove("c:gun:" + pick);
    const now = mainGunType() === pick && gunKind() === pick && S.mag === MAGN(),
      back = chestSides().c.some(x => x.gun === was) && !chestSides().c.some(x => x.gun === pick);
    closeSuit();
    saveGame();
    WMAIN.t = null;
    wearWeapon();
    loadGame();
    const kept = mainGunType() === pick;
    // the old armoury is gone; Start over gives your build's gun back and mends your runner
    SHIP_ST.spots.push({ v: [0, 0, 0], dmg: 10 });
    startOver();
    const fresh = mainGunType() === (BUILDS[BUILD].gun || "pistol") && !SHIP_ST.spots.length;
    // a reset while flying brings you and your runner home: in the dock, the fight over
    startFlight();
    resetRoom();
    const home = MODE === "walk" && !SF.foes.length && !SF.on;
    return {
      types: listed.length,
      now,
      back,
      kept,
      fresh,
      home,
      armoury: !document.getElementById("armoury") && typeof openArmoury === "undefined",
    };
  });
  check(
    "gun chest: every gun in your footlocker, take one as your main gun, saved; no armoury; Start over and resets bring the runner home",
    gc.types && gc.now && gc.back && gc.kept && gc.fresh && gc.home && gc.armoury,
    gc,
  );

  const ms = await ev(() => {
    resetRoom(2);
    place(15, 8, 0);
    const t0 = performance.now();
    for (let i = 0; i < 30; i++) {
      updWalk(1 / 60);
      renderWalk();
      present();
    }
    return (performance.now() - t0) / 30;
  });
  check("frame time", ms < 30, { msPerFrame: +ms.toFixed(1) });
  await shot("hall");
  // ---- the controls screen (16a): from the pause menu, a drawn controller with a label for every button, and the keys
  const ctl = await ev(() => {
    const r = {};
    togglePause(true);
    $("bCtl").click();
    CTL.tab = "pad";
    drawControls();
    const n = PAD_SCHEME.left.length + PAD_SCHEME.right.length;
    r.pad =
      n === 16 &&
      $("ctlBox").querySelectorAll(".ctlCol p").length === n &&
      $("ctlBox").querySelectorAll(".lead path").length === n;
    r.list = $("ctlBox").offsetParent !== null && $("bResume").offsetParent === null;
    $("ctlBox").querySelector('[data-tab="keys"]').click();
    r.keys = $("ctlBox").querySelectorAll(".ctlKeys p").length === KEY_SCHEME.length;
    pauseBack(); // back leaves the controls first, then the pause menu
    r.back = PAUSEO && $("ctlBox").offsetParent === null && $("bResume").offsetParent !== null;
    pauseBack();
    r.closed = !PAUSEO;
    return r;
  });
  check(
    "controls screen: every pad button labelled on the drawing, the keys listed, back steps out",
    Object.values(ctl).every(Boolean),
    ctl,
  );
  check("no page errors", errs.length === 0, errs.slice(0, 3));
  await cc.close();
};
