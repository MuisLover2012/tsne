// Difficulty check, the other side (about 40 s): node drift-game/tools/tactical.js [runs] [ambush]
// A careful player with the same hand-wobble as tools/rush.js, but aiming for helmets, fights the same three alerted guards from cover: it picks a spot
// that hides it when crouched but lets it see a guard when it stands, pops up to shoot (reloading guards first),
// ducks when a guard's visor flares or when it's low, and moves when a flanker can see it or a charge lands close.
// Playing well should usually win: aim for clearly more wins than tools/rush.js gets.
const { chromium } = require("playwright");
(async () => {
  const b = await chromium.launch();
  const pg = await b.newPage();
  pg.on("pageerror", e => console.log("ERR", e.message));
  await pg.addInitScript(() => {
    window.requestAnimationFrame = () => 0;
  });
  await pg.goto("file://" + require("path").resolve(__dirname, "../index.html"));
  await pg.waitForTimeout(500);
  await pg.evaluate(BOT); // define the bot in the page
  const N = +(process.argv[2] || 12);
  const AMBUSH = process.argv.includes("ambush");
  const runs = await pg.evaluate(
    ([N, AMBUSH]) => {
      const out = [];
      for (let seed = 1; seed <= N; seed++) {
        const r = tacticalRun(seed, AMBUSH);
        out.push({ seed, ...r, kills: ENEMIES.filter(e => e.dead).length });
      }
      return out;
    },
    [N, AMBUSH],
  );
  console.log(
    runs
      .map(
        r =>
          `${r.died ? "DIED" : r.kills === 3 ? "WON " : "ran out of time"} ${r.t}s kills ${r.kills} hp ${r.hp} moves ${r.moves}`,
      )
      .join("\n"),
  );
  const won = runs.filter(r => !r.died && r.kills === 3).length;
  console.log("won", won, "/", runs.length);
  await b.close();
})();
// ---- the bot, defined in the page ----
const BOT = () => {
  // can guard e see a body at (x, y), crouched or standing
  const seenBy = (e, x, y, crouched) => los(e.x, e.y, x, y) && !coverBetween(e.x, e.y, x, y, crouched ? 0.46 : 0.66);
  // pick a cover spot near you: hidden from every guard when crouched, with a guard to shoot at when standing
  function coverSpot(ambush) {
    let best = null,
      bs = 1e9;
    const live = ENEMIES.filter(e => !e.dead);
    for (let i = 0; i < 40; i++) {
      const a = Math.random() * 6.283,
        r = 0.3 + Math.random() * 4.5,
        x = P.x + Math.cos(a) * r,
        y = P.y + Math.sin(a) * r;
      if (!navFree(x, y) || !navLine(P.x, P.y, x, y)) continue;
      let sc = r * 0.6;
      let peek = 0;
      for (const e of live) {
        if (seenBy(e, x, y, true)) sc += 10;
        if (seenBy(e, x, y, false)) peek++;
        if (Math.hypot(e.x - x, e.y - y) < (ambush ? 3.5 : 2.5)) sc += 6;
      }
      // peek: a spot you can shoot from by standing up; ambush: out of every guard's sight even standing, so they
      // have to come round a corner to you
      if (ambush) sc += peek * 10;
      else if (!peek) sc += 5;
      for (const c of CHARGES) if (Math.hypot(c.x - x, c.y - y) < 2.8) sc += 20;
      if (sc < bs) {
        bs = sc;
        best = [x, y];
      }
    }
    return best;
  }
  // walk toward (x, y) while looking wherever you're looking: WASD from the direction relative to your view
  function walkTo(x, y, run) {
    const d = Math.hypot(x - P.x, y - P.y);
    keys.KeyW = keys.KeyS = keys.KeyA = keys.KeyD = false;
    if (d < 0.15) return true;
    const rel = angDiff(P.a, Math.atan2(y - P.y, x - P.x));
    if (Math.abs(rel) < 1.2) keys.KeyW = true;
    if (Math.abs(rel) > 1.95) keys.KeyS = true;
    if (rel > 0.4 && rel < 2.75) keys.KeyD = true;
    if (rel < -0.4 && rel > -2.75) keys.KeyA = true;
    keys.ShiftLeft = run && keys.KeyW && !keys.KeyA && !keys.KeyD && d > 2;
    return false;
  }
  // set up one fight: seeded luck (in window.__s, so a recorder can save and restore it), the three guards alerted
  window.tacticalStart = (seed, ambush) => {
    window.__s = seed * 7919;
    Math.random = () => (window.__s = (window.__s * 1664525 + 1013904223) >>> 0) / 4294967296;
    resetRoom(2);
    wearBuild("none"); // balance is checked on the base numbers
    P.x = 12;
    P.y = 5;
    P.a = 0;
    stealthAlert("x", [12, 5]);
    return { seed, ambush, t: 0, spot: null, mode: "move", modeT: 0, check: 0, moves: 0, last: null, react: 0 };
  };
  window.tacticalRun = (seed, ambush) => {
    const st = tacticalStart(seed, ambush);
    let r;
    while (!(r = tacticalStep(st)));
    return r;
  };
  // one frame of the careful player; returns the result when the fight's over, otherwise nothing
  window.tacticalStep = st => {
    let { t, spot, mode, modeT, check, moves, last, react } = st;
    const { seed, ambush } = st;
    const done = r => {
      for (const k of ["KeyW", "KeyS", "KeyA", "KeyD", "ShiftLeft", "KeyC", "KeyJ", "KeyR"]) keys[k] = false;
      return r;
    };
    {
      TIME += 1 / 60;
      if (P.down > 0) return done({ died: true, t: +t.toFixed(1), hp: 0, moves });
      const live = ENEMIES.filter(e => !e.dead);
      if (!live.length || t > 40) return done({ died: false, t: +t.toFixed(1), hp: S.hp, moves });
      modeT -= 1 / 60;
      const crouched = P.cr > 0.5,
        seers = live.filter(e => seenBy(e, P.x, P.y, true));
      // move when the spot is no good: two guards can see you down, a charge is close, or you're nearly dead and seen
      if ((check -= 1 / 60) <= 0) {
        check = 0.3;
        const bad =
          !spot ||
          seers.length >= 2 ||
          CHARGES.some(c => Math.hypot(c.x - P.x, c.y - P.y) < 2.8) ||
          (S.hp <= 34 && seers.length > 0);
        if (bad && mode !== "move") {
          spot = coverSpot(ambush);
          mode = "move";
          moves++;
        }
        if (!spot) spot = coverSpot(ambush);
      }
      // who can I shoot from where I am now: reloading first, then the most hurt, then the nearest
      const shootable = live
        .filter(e => seenBy(e, P.x, P.y, crouched))
        .sort(
          (a, b) =>
            (b.reload > 0) - (a.reload > 0) || a.hp - b.hp || Math.hypot(a.x - P.x, a.y - P.y) - Math.hypot(b.x - P.x, b.y - P.y),
        );
      const tg = shootable[0] || null,
        // duck at a flare from a guard that can see you, unless you're about to drop your target and have health to spare
        danger = live.some(e => e.tell > 0 && seenBy(e, P.x, P.y, crouched)) && (S.hp <= 51 || !tg || tg.hp > 45),
        exposed = live.some(e => seenBy(e, P.x, P.y, crouched));
      if (tg !== last) {
        last = tg;
        react = 0.25;
      }
      react -= 1 / 60;
      if (mode === "move") {
        keys.KeyC = false;
        // under fire with no shot: turn and sprint for it; otherwise move while fighting
        if (spot && exposed && !tg && Math.hypot(spot[0] - P.x, spot[1] - P.y) > 1)
          P.a += clamp(angDiff(P.a, Math.atan2(spot[1] - P.y, spot[0] - P.x)), -0.2, 0.2);
        if (spot && walkTo(spot[0], spot[1], !tg)) {
          mode = "hold";
          modeT = 0.3;
        }
      } else {
        keys.KeyW = keys.KeyS = keys.KeyA = keys.KeyD = keys.ShiftLeft = false;
        keys.KeyR = S.mag === 0 && P.rel <= 0 && S.res > 0;
        // down by default; up to look for a shot when nothing's flaring at you and you've rounds
        if (danger || S.mag === 0 || P.rel > 0 || modeT > 0) keys.KeyC = true;
        else if (!tg || ambush) keys.KeyC = false; // nothing in sight crouched: stand to peek (in an ambush, wait standing)
        if (danger) modeT = 0.35 + Math.random() * 0.3;
      }
      // look at the target (or toward the nearest guard), with a human wobble, and fire when on it
      const look = tg || live.sort((a, b) => Math.hypot(a.x - P.x, a.y - P.y) - Math.hypot(b.x - P.x, b.y - P.y))[0];
      const a =
        Math.atan2(look.y - P.y, look.x - P.x) +
        Math.sin(t * 3) * 0.02 +
        Math.sin(t * 7.3 + seed) * 0.035 +
        Math.sin(t * 2.1) * 0.02;
      if (!(mode === "move" && exposed && !tg)) P.a += clamp(angDiff(P.a, a), -4.5 / 60, 4.5 / 60);
      // aim for the helmet: tilt so the shot meets the target at head height, from your eye height, at its range
      const dl = Math.max(1, Math.hypot(look.x - P.x, look.y - P.y)),
        want = clamp(((0.72 - (EYE - 0.2 * P.cr)) * 180) / dl, -20, 60);
      P.pitch += clamp(want - P.pitch, -1.5, 1.5);
      keys.KeyJ = !!tg && react <= 0 && Math.abs(angDiff(P.a, a)) < 0.05;
      if (tg) renderWalk();
      updWalk(1 / 60);
    }
    Object.assign(st, { t: t + 1 / 60, spot, mode, modeT, check, moves, last, react });
  };
};
