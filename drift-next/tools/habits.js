// Do players who play differently become different? Four habits (gunner, brawler, runner, talker) fight in the arena by themselves, and what they have become is laid side by side:
// node drift-next/tools/habits.js [habits] [fights 8] [seeds 1,2] [ROOT: another copy of the game, to compare with]   (NODE_PATH=$(npm root -g)), about 10 s a run. Numbers: 24a (GROW), 61
const { chromium } = require("playwright");
const path = require("path"),
  args = process.argv.slice(2),
  habits = (args[0] || "gunner,brawler,runner,talker").split(","),
  rounds = +args[1] || 8,
  seeds = (args[2] || "1,2").split(",").map(Number),
  ROOT = path.resolve(args[3] || path.join(__dirname, "..")),
  all = [];
function story({ habit, rounds, seed }) {
  let SD = seed * 7919 + 13;
  Math.random = () => {
    SD = (SD + 0x6d2b79f5) | 0;
    let t = Math.imul(SD ^ (SD >>> 15), 1 | SD);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const T = PLAYTEST,
    B = BODY,
    GUNOF = {
      gunner: ["rasp", "maul"],
      brawler: ["hammer", "knife"],
      runner: ["tack", "tack"],
      sneaky: ["tack", "tack"],
      talker: ["tack", "tack"],
    }[habit];
  window.saveWrite = () => {};
  menuShut();
  PLAYING = true;
  T.hold();
  LEDGER.facts = {};
  skillsRead({});
  SKILLED.lent = false;
  ARMS.said = {};
  const log = [],
    seen = new Set();
  let clock = 0,
    deaths = 0;
  const note = n => {
    for (const k in SKILLED.got)
      if (!seen.has(k))
        (seen.add(k),
          log.push([
            n,
            Math.round(clock),
            SKILL_AT[k].name +
              (SKILL_AT[k].arm
                ? "*"
                : SKILL_AT[k].tier === 3
                  ? "+"
                  : SKILL_AT[k].tier === 4
                    ? "!!"
                    : SKILL_AT[k].tier === 2
                      ? " II"
                      : ""),
          ]));
  };
  const step = s => (T.step(s), (clock += s));
  for (let r = 1; r <= rounds; r++) {
    for (let tries = 0; tries < 3; tries++) {
      placeStart("arena");
      step(0.1);
      const big = r <= 2; // raid and the big ship: a crew; after that decks with two or three
      FOES.noWaves = !big;
      GUN.have = ["tack", ...GUNOF, "flash", "steam"];
      if (habit === "talker") GUN.have = ["tack"];
      if (GUNOF[0] !== "tack") (gunTake(GUNOF[0]), step(0.7));
      if (!big && FOES.list[2]) foeAway(FOES.list[2]);
      let t = 0,
        side = 1,
        turn = 0,
        next = 0,
        told = 0,
        jump = 0,
        swap = 0;
      const most = habit === "sneaky" ? 100 : 80;
      for (; t < most && !FIGHT.down && !(FIGHT.won > 0.2); t += 1 / 30) {
        let best = null,
          bd = 1e9,
          up = 0;
        for (const f of FOES.list) {
          if (f.dead || f.off || f.state === "held") continue;
          if (f.awake) up++;
          const d = Math.hypot(f.p.x - B.x, f.p.z - B.z) + (f.see || !f.awake ? 0 : 6);
          if (d < bd) ((bd = d), (best = f));
        }
        if (GRAB.f) {
          T.hold();
          if (GRAB.in > 0.6) fightUse();
          step(1 / 30);
          continue;
        }
        if (!best) {
          step(1 / 30);
          continue;
        }
        const g = GUNS[GUN.id],
          blade = g.slot === "hand",
          p = best.p,
          d = Math.hypot(p.x - B.x, p.z - B.z),
          yaw = Math.atan2(p.z - B.z, p.x - B.x),
          pitch = Math.atan2(p.pelvis.p[1] + 0.32 - (B.y + 1.62 - 0.64 * B.low), d);
        let want = yaw + Math.sin(t * 2.3) * 0.045 + Math.sin(t * 5.1) * 0.03;
        const quiet = habit === "sneaky" && !up;
        let keys = [];
        PLAYWITH.low = false;
        if (quiet) {
          // to a spot behind him, crouched
          const bx = p.x - Math.cos(p.yaw) * 1.0,
            bz = p.z - Math.sin(p.yaw) * 1.0,
            dd = Math.hypot(bx - B.x, bz - B.z),
            front = Math.abs(turnTo(p.yaw, Math.atan2(B.z - p.z, B.x - p.x))) < 1.6;
          PLAYWITH.low = true;
          let tx = bx,
            tz = bz;
          if (front && d < 4) {
            const s2 = Math.sign(turnTo(p.yaw, Math.atan2(B.z - p.z, B.x - p.x))) || 1;
            tx = p.x + Math.cos(p.yaw + 1.9 * s2) * 2;
            tz = p.z + Math.sin(p.yaw + 1.9 * s2) * 2;
          }
          want = dd < 0.6 || GRAB.can ? yaw : Math.atan2(tz - B.z, tx - B.x);
          keys = ["KeyW"];
          B.yaw += Math.max(-0.25, Math.min(0.25, turnTo(B.yaw, want)));
          B.pitch = 0;
          if (GRAB.can) fightKey("KeyE");
        } else {
          B.yaw += Math.max(-0.2, Math.min(0.2, turnTo(B.yaw, want)));
          B.pitch += Math.max(-0.2, Math.min(0.2, pitch - B.pitch));
          const on = Math.abs(turnTo(B.yaw, yaw)) < 0.09 && best.see;
          if ((turn -= 1 / 30) < 0) ((turn = 0.7 + Math.random()), (side = Math.random() < 0.5 ? -1 : 1));
          const near = { gunner: 6, brawler: 1.5, runner: 3, sneaky: 5, talker: 6 }[habit],
            far = { gunner: 11, brawler: 1.6, runner: 5, sneaky: 8, talker: 10 }[habit];
          keys = [side > 0 ? "KeyD" : "KeyA"];
          if (d < near) keys.push("KeyS");
          else if (!best.see || d > far) keys.push("KeyW");
          if (habit === "brawler" || habit === "runner") keys.push("ShiftLeft");
          if (GRAB.can && (habit === "brawler" || habit === "sneaky")) fightKey("KeyE");
          if (blade) {
            if (d < 1.9 && on && GUN.rest <= 0) (fightMouse(0, true), fightMouse(0, false));
          } else if (g.auto || g.own) GUN.firing = on;
          else if (on && GUN.rest <= 0 && Math.random() < 0.25) (fightMouse(0, true), fightMouse(0, false));
          if (habit === "runner") {
            if (B.ground && (jump -= 1 / 30) < 0)
              ((jump = 1.6 + Math.random()), inputRead(), fightKey(Math.random() < 0.5 ? "Space" : "KeyC"));
            else if (!B.ground && MOVE.air > 0.2 && Math.random() < 0.05)
              (inputRead(), fightKey(Math.random() < 0.6 ? "KeyQ" : "Space"));
          }
          if (habit === "sneaky" && (told -= 1 / 30) < 0 && up && d < 9) {
            told = 9;
            ARMS.stock.steam = 3;
            gunTake("steam");
            step(0.5);
            fightMouse(0, true);
            fightMouse(0, false);
            step(0.4);
            gunTake("tack");
          }
          const pit = (x, z) => x > 11.4 && x < 14.8 && z > 4.1,
            c = Math.cos(B.yaw),
            q = Math.sin(B.yaw);
          if (pit(B.x - q * side * 1.9, B.z + c * side * 1.9)) ((side = -side), (keys[0] = side > 0 ? "KeyD" : "KeyA"));
          next -= 1 / 30;
          if (next < 0 && dangerSoon(0.36, 0.2)) {
            inputRead();
            if (moveDodge()) next = 0.15;
          }
        }
        T.hold(keys.join(" "));
        step(1 / 30);
      }
      T.hold();
      GUN.firing = false;
      PLAYWITH.low = false;
      if (!FIGHT.down) break;
      deaths++;
    }
    // the walk on: a minute and a half of quiet, with nobody there
    const rest = FOES.list.some(f => f.awake && !f.dead);
    if (rest) placeStart("arena");
    for (const f of FOES.list) if (!f.dead) f.off = true;
    // the talker has a word with two people on the way, and buys something
    if (habit === "talker") {
      step(3);
      lean("speak.kind");
      step(1);
      lean(r % 2 ? "speak.kind" : "speak.threat");
      lean("speak.lies", 0.5);
      lean("speak.lies", 0.5);
    }
    for (let i = 0; i < 90; i++) {
      step(1);
      note(r);
    }
  }
  let ready = 0;
  for (let id; ready < 30 && (id = growNext()); ready++) skillLearn(id);
  const leans = Object.entries(SKILLED.lean)
    .filter(e => e[1] > 0)
    .sort((a, b) => b[1] - a[1])
    .map(e => e[0] + " " + e[1].toFixed(1))
    .join(", ");
  return {
    ready,
    habit,
    deaths,
    log,
    lean: leans,
    deeds: Object.entries(deedGot())
      .map(([k, v]) => k + v.length)
      .join(" "),
  };
}
(async () => {
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
  for (const habit of habits)
    for (const seed of seeds) {
      const p = await b.newPage({ viewport: { width: 640, height: 360 } });
      p.on("pageerror", e => console.log("ERR", e.message));
      await p.addInitScript(() => (window.requestAnimationFrame = () => 0));
      await p.goto("file://" + ROOT + "/index.html");
      await p.waitForTimeout(1500);
      const t0 = Date.now(),
        r = await p.evaluate(story, { habit, rounds, seed });
      all.push({ habit, seed, got: r.log.map(l => [l[0], l[2]]) });
      console.log(
        `\n== ${habit}: ${r.log.length} changes, +${r.ready} waiting, deaths ${r.deaths}, ${((Date.now() - t0) / 1000).toFixed(0)} s real`,
      );
      let was = 0;
      console.log("  clock " + r.log.map(l => l[1]).join(" "));
      for (const n of new Set(r.log.map(l => l[0])))
        console.log(
          `  fight ${n}: ${r.log
            .filter(l => l[0] === n)
            .map(l => l[2])
            .join(" | ")}`,
        );
      console.log("  lean: " + r.lean + "\n  deeds: " + r.deeds);
      await p.close();
    }
  await b.close();
  const H = [...new Set(all.map(r => r.habit))], S = r => new Set(r.got.map(g => g[1])), av = L => (L.length ? L.reduce((a, b) => a + b, 0) / L.length : 0); // prettier-ignore
  const shared = (a, b) => (n => n / (S(a).size + S(b).size - n || 1))([...S(a)].filter(x => S(b).has(x)).length);
  const pair = (a, b) => av(all.filter(r => r.habit === a).flatMap(x => all.filter(r => r.habit === b && r !== x).map(y => shared(x, y)))); // prettier-ignore
  console.log("\nhow much of what they became is the same (1: all of it)");
  for (const a of H) console.log("  " + a.padEnd(8) + H.map(b => `${b} ${pair(a, b).toFixed(2)}`).join("  "));
  if (H.length < 2) return;
  const mean = av(H.flatMap((a, i) => H.slice(0, i).map(b => pair(a, b)))), first = Math.max(...all.map(r => (r.got[0] || [99])[0])), ok = mean < 0.3 && first <= 2; // prettier-ignore
  console.log(
    `${ok ? "ok  " : "FAIL"} two different players share ${mean.toFixed(2)} (at most 0.30); the first change came by fight ${first} (at most 2)`,
  );
  process.exit(ok ? 0 : 1);
})();
