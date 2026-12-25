// Gunfire, fire, and enemies who work together: node drift-next/tools/squad.js [--pics DIR]
// The rounds (49b): fast, stopped by what you hide behind, better aimed the longer they see you. The Torch. The squad (49): cover, going round, calls.
const { chromium } = require("playwright");
const path = require("path");
const at = process.argv.indexOf("--pics"), pics = at > 0 && process.argv[at + 1]; // prettier-ignore

// runs in the page
function helpers() {
  window.T = PLAYTEST;
  window.team = who => {
    Object.assign(TRY, { who: TRY_WHO.findIndex(w => w[0] === who), mood: 0, safe: 1, skills: 0 });
    tryBegin();
    T.hold();
  };
  window.eyeOn = (f, h = 1.2) => {
    const d = len2(f.p.x - BODY.x, f.p.z - BODY.z);
    BODY.yaw = Math.atan2(f.p.z - BODY.z, f.p.x - BODY.x);
    BODY.pitch = Math.atan2(h - 1.66, d);
  };
  // one of a kind, awake, at x, z; you at 4, 8
  window.one = (kind, x, z) => {
    T.hold();
    GUN.firing = false;
    PLAYING = true;
    placeStart("arena");
    T.step(0.05);
    FOES.noWaves = true;
    GUN.have = Object.keys(GUNS);
    for (const f of FOES.list) if (!f.off) foeAway(f);
    let f = FOES.list.find(q => q.off && q.kind === kind);
    f ? foeBack(f, x, z, Math.PI) : (f = foeMake({ kind, x, z, yaw: Math.PI }));
    bodyPlace(4, 8, 0);
    T.step(0.05);
    foeWake(f, false);
    return f;
  };
}
const tests = {
  "a round is fast": () => {
    const f = one("gunner", 13, 8);
    let v = 0, t = 0; // prettier-ignore
    for (; t < 8 && !v; t += 1 / 60)
      (T.step(1 / 60), (v = Math.max(0, ...FOES.shots.filter(s => s.on && s.round).map(s => len3(s.vx, s.vy, s.vz)))));
    return [v > 40 && v < 60, `the first after ${t.toFixed(1)} s, ${v.toFixed(0)} m a second`];
  },
  "they learn where you are": () => {
    const f = one("gunner", 11, 8), chance = () => roundChance(f, 7); // prettier-ignore
    f.see = f.awake = true;
    f.sure = 0;
    const a = chance();
    f.sure = 1;
    const b = chance();
    BODY.vx = 3.7;
    const c = chance();
    BODY.vx = 0;
    f.hip = SHAPES.pair;
    return [
      a < 0.3 && b > 0.5 && c < b * 0.6 && chance() < b,
      `at first ${a.toFixed(2)}, seen for long ${b.toFixed(2)}, while you run ${c.toFixed(2)}, while he walks ${chance().toFixed(2)}`,
    ];
  },
  "a wall between you stops every round": () => {
    const f = one("gunner", 11, 8);
    BREAK.on = false; // (crates wear away: that is tools/break.js)
    let n = 0;
    for (let k = 0; k < 400 && n < 12; k++) {
      const a = [2 + Math.random() * 26, 2 + Math.random() * 12], b = [2 + Math.random() * 26, 2 + Math.random() * 12], d = len2(b[0] - a[0], b[1] - a[1]); // prettier-ignore
      if (d < 3 || d > 12 || !navOk(...a) || !navOk(...b)) continue;
      if ([0.4, 0.8, 1.2, 1.6].some(h => stillRay([a[0], h, a[1]], [(b[0] - a[0]) / d, 0, (b[1] - a[1]) / d], d) > d - 0.9))
        continue;
      n++;
      bodyPlace(...b, 0);
      for (let i = 0; i < 4; i++) {
        const e = Math.atan2(b[1] - a[1], b[0] - a[0]);
        Object.assign(foeShot(a[0], 0.6 + i * 0.3, a[1], e, 46, null, 0), { round: true, hurt: 0.3 });
        for (let q = 0; q < 6; q++) foeShotsTick(1 / 20);
      }
    }
    const hp = FIGHT.max;
    BREAK.on = true;
    return [n > 5 && FIGHT.hp === hp, `${n * 4} rounds into cover, ${hp - FIGHT.hp} marks lost`];
  },
  "stay on one spot and they find you": () => {
    const f = one("gunner", 11, 8), at = secs => { bodyPlace(5, 8, 0); ROUNDS.stood = secs; BODY.vx = BODY.vz = 0; f.see = f.awake = true; f.sure = 1; return roundChance(f, 6); }; // prettier-ignore
    const a = at(0), b = at(5);
    return [b > a * 1.3 && b < 0.93, `one round in ${(1 / a).toFixed(1)} at first, one in ${(1 / b).toFixed(1)} after five seconds`];
  },
  "a plate runs at you, and one step aside is enough": () => {
    const hit = side => {
      const f = one("warden", 9.4, 8);
      bodyPlace(5.2, 8, 0);
      Object.assign(FIGHT, { hp: 5, mercy: 0, breath: 2, down: 0 });
      Object.assign(f, { awake: true, see: true, state: "go", t: 9, ramT: 0 });
      FOES.turn = 0;
      let ran = 0;
      for (let t = 0; t < 4 && f.state !== "attack"; t += 1 / 60) PLAYTEST.step(1 / 60);
      const wind = f.blow === BLOWS.ram;
      for (; f.state === "attack" && f.t < 1.9; ) {
        if (side && f.t > 0.85 && !ran) (PLAYTEST.hold("KeyD"), PLAYTEST.step(1 / 60), moveDodge(), (ran = 1));
        PLAYTEST.step(1 / 60);
      }
      PLAYTEST.hold();
      return [wind, FIGHT.hp];
    };
    const a = hit(false), b = hit(true); // prettier-ignore
    return [a[0] && b[0] && a[1] < 5 && b[1] === 5, `stood still: ${5 - a[1]} lost, dodged: ${5 - b[1]}`];
  },
  "behind their backs you can cross": () => {
    const f = one("gunner", 11, 8);
    bodyPlace(5, 8, 0);
    Object.assign(f, { awake: true, see: false, spies: 0 });
    SQ.shotT = FOES.t;
    SQ.seenT = FOES.t - 3;
    const to = Math.PI, was = f.p.yaw; // prettier-ignore
    f.p.yaw = 0;
    let back = false, front = 0;
    for (let i = 0; i < 20; i++) back ||= squadSpots(f, 6, to, 0.12);
    f.p.yaw = Math.PI;
    while (front < 40 && !squadSpots(f, 6, to, 0.12)) front++;
    f.p.yaw = was;
    return [!back && front > 2 && front < 25, `never behind him, after ${(front * 0.12).toFixed(1)} s before him`];
  },
  "the last one down is the end of it": () => {
    one("gunner", 11, 8);
    const L = FOES.list.filter(f => !f.K.fly).slice(0, 2);
    L.forEach((f, i) => (foeBack(f, 10, 6 + i * 3, Math.PI), (f.awake = false), foeWake(f, false)));
    Object.assign(FIGHT, { hp: 3.4, breath: 0 });
    FIGHTEND.fell = 0;
    foeFall(L[0], [1, 0, 0], 1, false);
    foesTick(0.01);
    const mid = FIGHT.breath;
    foeFall(L[1], [1, 0, 0], 1, false);
    foesTick(0.01);
    return [mid < 1 && FIGHT.breath === FIGHT.most && FIGHT.hp === 4, `your breath is back, 3.4 marks are ${FIGHT.hp}`];
  },
  "part of a mark comes back": () => {
    one("gunner", 20, 12);
    FOES.list.forEach(f => f.off || foeAway(f));
    fightHurt(0.4, null, true);
    const a = FIGHT.hp;
    T.step(3);
    const b = FIGHT.hp;
    T.step(4);
    const c = FIGHT.hp;
    fightHurt(1, null, true);
    T.step(8);
    return [
      a < 4.7 && b === a && c === 5 && FIGHT.hp === 4,
      `${a.toFixed(1)}, after 3 s ${b.toFixed(1)}, then ${c}; a whole mark stays lost`,
    ];
  },
  "looking along the gun": () => {
    one("gunner", 20, 12);
    FOES.list.forEach(f => f.off || foeAway(f));
    gunTake("rasp");
    T.step(0.8);
    const wide = aim => {
      let s = 0;
      for (let i = 0; i < 60; i++) {
        GUN.aim = aim;
        GUN.load.rasp = 30;
        BODY.yaw = BODY.pitch = 0;
        gunFire(GUNS.rasp);
        s += Math.hypot(SHOT[1], SHOT[2]);
      }
      return s / 60;
    };
    const hip = wide(0), eye = wide(1); // prettier-ignore
    T.step(0.5);
    fightMouse(2, true);
    T.step(0.5);
    const up = GUN.aim, z = GUN.G.p.slice(); // prettier-ignore
    T.hold("KeyW ShiftLeft");
    T.step(1);
    const v = len2(BODY.vx, BODY.vz);
    T.hold();
    fightMouse(2, false);
    T.step(0.5);
    return [
      eye < hip * 0.3 && up > 0.95 && GUN.aim < 0.05 && v < 1.6,
      `it strays ${(eye * 1000).toFixed(0)} instead of ${(hip * 1000).toFixed(0)} mm a metre, you walk ${v.toFixed(1)} m a second`,
    ];
  },
  "the Torch sets them alight": () => {
    const h = one("hauler", 7.4, 8);
    gunTake("torch");
    T.step(0.7);
    GUN.firing = true;
    let t = 0;
    for (; t < 3 && !(h.alight > 0); t += 1 / 60) (eyeOn(h), T.step(1 / 60));
    for (let i = 0; i < 20; i++) (eyeOn(h), T.step(1 / 60));
    const n = ROUNDS.flames.filter(q => q.on).length;
    GUN.firing = false;
    const hp = h.hp;
    bodyPlace(1.5, 3, 0);
    T.step(2);
    return [
      t < 0.5 && n > 10 && h.hp < hp - 1,
      `after ${t.toFixed(2)} s, ${n} tongues in the air; two seconds later it has cost another ${(hp - h.hp).toFixed(1)}`,
    ];
  },
  "who shoots takes cover, and ducks behind it": () => {
    team("A team with a plan");
    bodyPlace(9.2, 5.4, 0);
    let low = 9, hid = 0, go = 0, all = 0; // prettier-ignore
    for (let i = 0; i < 60 * 25; i++) {
      T.step(1 / 60);
      FIGHT.hp = 5;
      for (const f of FOES.list)
        if (f.K.gun && !f.dead)
          ((all += 1), f.cover && f.state !== "go" && hid++, f.hip && go++, f.cover && (low = Math.min(low, f.p.head()[1])));
    }
    return [
      hid > all * 0.15 && low < 1.3 && go > 0,
      `behind something ${((hid / all) * 100).toFixed(0)}% of the time, heads down to ${low.toFixed(2)} m, shooting on the move ${((go / all) * 100).toFixed(0)}%`,
    ];
  },
  "they go round you, and say so": () => {
    team("A team with a plan");
    SQ.log = [];
    bodyPlace(9.2, 5.4, 0);
    let jobs = new Set(), wide = 0; // prettier-ignore
    for (let i = 0; i < 60 * 40; i++) {
      if (i === 60 * 12) FOES.list.filter(f => !f.dead)[0].hp = 0.1;
      if (i === 60 * 13) foeHurt(FOES.list.filter(f => !f.dead)[0], 9, [1, 0, 0], [0, 1, 0]);
      T.step(1 / 60);
      FIGHT.hp = 5;
      const g = FOES.list.filter(f => !f.dead && f.see && f.K.gun);
      for (const f of FOES.list) f.job && jobs.add(f.job);
      if (g.length > 1)
        wide = Math.max(
          wide,
          Math.abs(turnTo(Math.atan2(g[0].p.z - BODY.z, g[0].p.x - BODY.x), Math.atan2(g[1].p.z - BODY.z, g[1].p.x - BODY.x))),
        );
    }
    const said = new Set(SQ.log.map(q => q[2]));
    return [
      jobs.has("flank") && jobs.has("pin") && wide > 1.1 && said.size > 2,
      `${[...jobs]}; ${((wide * 180) / Math.PI).toFixed(0)} degrees between two who see you; called: ${[...said]}`,
    ];
  },
  "out of sight they come and look, and search when they lose you": () => {
    team("A team with a plan");
    SQ.log = [];
    bodyPlace(9.2, 5.4, 0);
    T.step(4);
    const hide = bodyHidden, see = seesYou, seen = new Set(); // prettier-ignore
    bodyHidden = () => true;
    seesYou = () => false;
    for (let i = 0; i < 60 * 16; i++) (T.step(1 / 60), seen.add(SQ.phase), FOES.list.forEach(f => seen.add(f.state)));
    bodyHidden = hide;
    seesYou = see;
    return [
      seen.has("dig") && seen.has("search") && !FOES.list.some(f => f.awake),
      `${[...seen]}; called: ${[...new Set(SQ.log.map(q => q[2]))]}`,
    ];
  },
};
(async () => {
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] }),
    p = await b.newPage({ viewport: pics ? { width: 1280, height: 720 } : { width: 320, height: 180 } });
  let bad = 0;
  p.on("pageerror", e => (bad++, console.log("BAD  " + e.message, (e.stack || "").slice(0, 300))));
  await p.addInitScript(() => (window.requestAnimationFrame = () => 0));
  await p.goto("file://" + path.join(__dirname, "../index.html"));
  await p.evaluate(helpers);
  for (const name in tests) {
    const [ok, words] = await p.evaluate(tests[name]);
    ok || bad++;
    console.log(`${ok ? "ok  " : "BAD "} ${name}: ${words}`);
  }
  const shot = async n => {
    await p.evaluate(() => (hudTell("", 0.01), (frameDt = 0.001), hudTick(0.02), [1, 2, 3, 4].forEach(() => drawNow())));
    await p.waitForTimeout(250);
    await p.screenshot({ path: path.join(pics, n + ".png") });
  };
  if (pics) {
    await p.evaluate(() => {
      team("A team with a plan");
      bodyPlace(9.2, 5.4, 0);
      for (let i = 0; i < 900; i++) {
        const g = FOES.list.find(f => f.K.gun && f.see && (f.state === "attack" || f.hip));
        eyeOn(g || FOES.list[0]);
        T.step(1 / 60);
        FIGHT.hp = 5;
        if (g && g.charge > 0.6 && FOES.shots.some(s => s.on && s.round && s.t > 0.05)) break;
      }
    });
    await shot("gunfight");
    await p.evaluate(() => {
      armGive("torch");
      T.step(0.9);
      const f = FOES.list.find(q => !q.dead);
      bodyPlace(f.p.x - 3.1, f.p.z, 0);
      GUN.firing = true;
      for (let i = 0; i < 26; i++) (eyeOn(f), T.step(1 / 60), (f.hp = Math.max(f.hp, 2)));
    });
    await shot("torch");
  }
  await b.close();
  console.log(bad ? `${bad} wrong` : "all well");
  process.exit(bad ? 1 : 0);
})();
