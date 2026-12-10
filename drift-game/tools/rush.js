// Difficulty check (about 30 s): node drift-game/tools/rush.js
// A reckless player with decent aim sets off the alarm and charges the three guards in the hall, shooting whoever is
// nearest and in sight, 12 times with different luck. A plan-less rush should usually die: aim for 7 or more deaths
// out of 12. It also prints where the guards' bolts ended up and what held their fire.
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
  // node rush.js [runs] [noplan] [build=runGun] [level=20] [setup=3]: how many charges (default 12); noplan switches
  // off the cover plans, to compare; build and level try a build with its skills spent for that level (15b testLevel)
  const arg = k => (process.argv.find(a => a.startsWith(k + "=")) || "").slice(k.length + 1),
    N = +(process.argv[2] || 12),
    NOPLAN = process.argv.includes("noplan"),
    BLD = arg("build") || "none",
    LVL = +arg("level") || 0,
    SETUP = +arg("setup") || 2;
  const runs = await pg.evaluate(
    ([N, NOPLAN, BLD, LVL, SETUP]) => {
      if (NOPLAN) planTick = () => {};
      const out = [],
        ST = {},
        WHY = {};
      let shots = 0;
      const fb = fireBolt;
      fireBolt = (...a) => {
        shots++;
        return fb(...a);
      };
      for (let seed = 1; seed <= N; seed++) {
        let s = seed * 7919;
        Math.random = () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
        wearBuild(BLD); // balance is checked on the base numbers unless a build is asked for
        if (LVL) testLevel(LVL);
        else resetSkills();
        resetRoom(SETUP);
        P.x = 12;
        P.y = 5;
        P.a = 0;
        stealthAlert("x", [12, 5]);
        let t = 0,
          died = false,
          hits = 0,
          last = null,
          react = 0;
        const hp0 = S.hp;
        for (; t < 25; t += 1 / 60) {
          TIME += 1 / 60;
          if (P.down > 0) {
            died = true;
            break;
          }
          // nearest visible guard
          let tg = null,
            bd = 99;
          for (const e of ENEMIES) {
            if (e.dead) continue;
            const d = Math.hypot(e.x - P.x, e.y - P.y);
            if (d < bd && los(P.x, P.y, e.x, e.y)) {
              bd = d;
              tg = e;
            }
          }
          if (tg !== last) {
            last = tg;
            react = 0.25;
          } // a quarter second to react to a new target
          react -= 1 / 60;
          const goal = tg || ENEMIES.find(e => !e.dead);
          if (!goal) break;
          const a =
            Math.atan2(goal.y - P.y, goal.x - P.x) +
            Math.sin(t * 3) * 0.02 +
            Math.sin(t * 7.3 + seed) * 0.035 +
            Math.sin(t * 2.1) * 0.02;
          P.a += clamp(angDiff(P.a, a), -4.5 / 60, 4.5 / 60);
          keys.KeyW = bd > 2.2;
          keys.ShiftLeft = bd > 4;
          keys.KeyJ = !!tg && react <= 0 && Math.abs(angDiff(P.a, a)) < 0.05;
          if (S.mag === 0 && P.rel <= 0) keys.KeyR = true;
          else keys.KeyR = false;
          P.pitch += clamp(-4 - P.pitch, -60 / 60, 60 / 60); // pulls recoil back down at a human pace
          if (tg) renderWalk(); // the shot leaves from the camera
          const hp = S.hp,
            before = BOLTS.slice();
          updWalk(1 / 60);
          for (const b of before)
            if (!BOLTS.includes(b)) {
              const nx = b.x + b.vx / 60,
                ny = b.y + b.vy / 60,
                nz = b.z + b.vz / 60;
              const r =
                S.hp < hp
                  ? "you"
                  : solid(nx, ny)
                    ? "wall"
                    : nz < 0
                      ? "floor"
                      : nz > 1.4
                        ? "ceil"
                        : propHit(nx, ny, nz)
                          ? "prop"
                          : "other";
              WHY["bolt:" + r] = (WHY["bolt:" + r] || 0) + 1;
              if (r === "prop" || r === "floor") {
                const k = "z0:" + (b.z0 || 0).toFixed(1);
              }
            }
          if (S.hp < hp) hits++;
          for (const e of ENEMIES)
            if (!e.dead) {
              const see = aiSees(e, Math.hypot(P.x - e.x, P.y - e.y), EYE - 0.2 * P.cr);
              const k = e.st + (see ? "+see" : "");
              ST[k] = (ST[k] || 0) + 1 / 60;
              if (see && e.st === "fight") {
                const w =
                  e.reload > 0
                    ? "reload"
                    : e.under > 0
                      ? "under"
                      : e.stag > 0
                        ? "stag"
                        : e.cd > 0
                          ? "cd"
                          : e.tell > 0
                            ? "tell"
                            : Math.abs(angDiff(e.fa, Math.atan2(P.ey - e.y, P.ex - e.x))) > 0.3
                              ? "facing"
                              : "ready";
                WHY[w] = (WHY[w] || 0) + 1 / 60;
              }
            }
        }
        keys.KeyJ = false;
        keys.KeyW = keys.ShiftLeft = keys.KeyR = false;
        out.push({ seed, died, t: +t.toFixed(1), kills: ENEMIES.filter(e => e.dead).length, hits });
      }
      for (const k in ST) ST[k] = +ST[k].toFixed(1);
      for (const k in WHY) WHY[k] = +WHY[k].toFixed(1);
      out.push({ shots, ST, WHY });
      return out;
    },
    [N, NOPLAN, BLD, LVL, SETUP],
  );
  console.log(JSON.stringify(runs.pop()));
  console.log(runs.map(r => `${r.died ? "DIED" : "lived"} ${r.t}s kills ${r.kills} hits ${r.hits}`).join("\n"));
  console.log("died", runs.filter(r => r.died).length, "/", runs.length);
  await b.close();
})();
