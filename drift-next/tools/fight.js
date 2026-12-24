// The fighting, tried by a machine: node drift-next/tools/fight.js            two bots fight in the arena at 60 steps a second: one dodges and shoots and
// must win, one stands still and must lose; then what a fight costs in time. --shots DIR "code" ...: run code, take a picture after each
const { chromium } = require("playwright");
const path = require("path"),
  fs = require("fs");
const args = process.argv.slice(2),
  shots = args[0] === "--shots" ? args.slice(1) : null;
// runs in the page: plays a fight to its end. how: "dodge" or "still"; gun: which gun
function bot({ how, gun, most }) {
  const T = PLAYTEST,
    B = BODY;
  PLAYING = true;
  T.hold();
  placeStart("arena");
  T.step(0.1);
  FOES.noWaves = true;
  GUN.have = Object.keys(GUNS);
  const G = GUNS[gun], blade = G.slot === "hand", thrown = G.slot === "throw", relic = gun === "swap" || gun === "still", held = G.auto || G.own; // prettier-ignore
  if (blade || thrown) FIGHT.breath = FIGHT.most;
  if (gun !== "tack") (gunTake(gun), T.step(0.7));
  let told = 0;
  if (how === "still") for (const f of FOES.list) f.off || foeWake(f, false);
  const times = [];
  let t = 0,
    next = 0,
    side = 1,
    turn = 0;
  for (; t < most && !FIGHT.down && !(FIGHT.won > 0.2); t += 1 / 60) {
    // the nearest one it can see, else the nearest
    let best = null,
      bd = 1e9;
    for (const f of FOES.list) {
      if (f.dead) continue;
      const d = Math.hypot(f.p.x - B.x, f.p.z - B.z) + (f.see ? 0 : 12);
      if (d < bd) ((bd = d), (best = f));
    }
    if (best) {
      const p = best.p,
        at = [p.x, p.pelvis.p[1] + 0.32, p.z],
        yaw = Math.atan2(at[2] - B.z, at[0] - B.x),
        d = Math.hypot(at[0] - B.x, at[2] - B.z),
        pitch = Math.atan2(at[1] - (B.y + 1.62 - 0.64 * B.low), d);
      // (a hand's speed: at most 6 radians a second)
      // (and it is not steady: it wanders some 4 degrees round the target)
      const wx = Math.sin(t * 2.3) * 0.05 + Math.sin(t * 5.1 + 1) * 0.035,
        wy = Math.sin(t * 1.9 + 2) * 0.03 + Math.sin(t * 4.3) * 0.02;
      B.yaw += Math.max(-0.1, Math.min(0.1, turnTo(B.yaw, yaw + wx)));
      B.pitch += Math.max(-0.1, Math.min(0.1, pitch + wy - B.pitch));
      const on = Math.abs(turnTo(B.yaw, yaw)) < 0.09 && best.see;
      if (thrown && GUN.id !== gun && ARMS.stock[gun] > 0 && bd < 11 && GUN.state === "ready" && (told -= 1 / 60) < 0) ((told = 4), gunTake(gun));
      // (a relic: a shot now and then, the Tack in between; what hangs in the air is sent back)
      if (relic) {
        if (GUN.id !== gun && GUN.load[gun] >= 0 && bd < 11 && GUN.state === "ready" && (told -= 1 / 60) < 0) ((told = 2.5), gunTake(gun));
        else if (GUN.id === gun && GUN.state === "ready" && GUN.rest <= 0 && (gun === "still" ? ARMS.zones.some(z => z.age > 1) : GUN.load[gun] < GUNS[gun].load)) {
          if (gun === "still") (fightMouse(2, true), T.step(0.02), fightMouse(2, false));
          if (GUN.load[gun] < 1) GUN.state === "ready" && gunReload();
          else gunTake("tack");
        }
      }
      if (blade) {
        // up close: in for the blow, off again while they strike
        if (d < 1.9 && on && GUN.rest <= 0) (fightMouse(0, true), fightMouse(0, false));
      } else if (held) GUN.firing = on && how === "dodge";
      else if (on && how === "dodge" && GUN.rest <= 0 && Math.random() < 0.12) (fightMouse(0, true), fightMouse(0, false));
      if (how === "dodge") {
        if ((turn -= 1 / 60) < 0) ((turn = 0.7 + Math.random()), (side = Math.random() < 0.5 ? -1 : 1));
        const near = blade ? bd < 1.5 || (best.blow && bd < 2.6 && !best.open) : bd < (gun === "torch" ? 2.8 : gun === "arc" ? 3.4 : 4.5),
          keys = [side > 0 ? "KeyD" : "KeyA"];
        if (near) keys.push("KeyS");
        else if (!best.see || bd > (blade ? 1.6 : { torch: 5, arc: 6, gate: 6, gyre: 7 }[gun] || 9)) keys.push("KeyW");
        if (gun === "gyre" || blade) keys.push("ShiftLeft");
        const pit = (x, z) => x > 11.4 && x < 14.8 && z > 4.1;
        const c = Math.cos(B.yaw), q = Math.sin(B.yaw), s = side; // prettier-ignore
        if (pit(B.x - q * s * 1.9, B.z + c * s * 1.9)) ((side = -side), (keys[0] = side > 0 ? "KeyD" : "KeyA"));
        if (keys[1] === "KeyW" && pit(B.x + c * 1.6, B.z + q * 1.6)) keys[1] = B.z > 5 ? "ShiftLeft" : "KeyW";
        T.hold(keys.join(" "));
        next -= 1 / 60;
        if (next < 0 && dangerSoon(0.36, 0.2)) (inputRead(), moveDodge() && (next = 0.12));
      }
    }
    const a = performance.now();
    T.step(1 / 60);
    times.push(performance.now() - a);
  }
  times.sort((a, b) => a - b);
  const r = { how, gun, won: FIGHT.won > 0, lost: !!FIGHT.down, secs: +t.toFixed(1), hp: FIGHT.hp, ...FIGHT.stats, left: FOES.live, middle: +times[times.length >> 1].toFixed(2), slow99: +times[Math.floor(times.length * 0.99)].toFixed(2) };
  T.hold();
  GUN.firing = false;
  return r;
}
// runs in the page: the moves one by one, in numbers
function moves() {
  const T = PLAYTEST,
    B = BODY,
    out = {};
  PLAYING = true;
  const from = (x, z, yaw) => {
    placeStart("arena");
    T.hold();
    T.step(0.05);
    for (const f of FOES.list) f.p.hidden = true;
    FOES.list = [];
    PEOPLE.length = 0;
    bodyPlace(x, z, yaw);
    T.step(0.4);
  };
  const far = (x, z) => +Math.hypot(B.x - x, B.z - z).toFixed(2);
  from(3, 8.2, 0);
  T.hold("KeyD");
  T.step(0.02);
  let [x, z] = [B.x, B.z];
  fightKey("KeyQ");
  T.hold();
  let safe = 0;
  for (let i = 0; i < 40; i++) (T.step(1 / 60), (safe += MOVE.safe > 0 ? 1 / 60 : 0));
  out.dodge = { m: far(x, z), safe: +safe.toFixed(2), breath: +FIGHT.breath.toFixed(1) };
  // over the gap: running, and leaping at its edge
  from(7, 14, 0);
  T.hold("KeyW ShiftLeft");
  let top = 0;
  for (let i = 0; i < 200 && B.x < 16; i++) (B.x > 11.55 && B.ground && !out.gap && (fightKey("Space"), (out.gap = {})), T.step(1 / 60), (top = Math.max(top, B.y)));
  out.gap = { over: B.x > 14.3 && B.y > -0.1, up: +top.toFixed(2), hp: FIGHT.hp };
  // into the gap: one mark, and back at its edge
  from(9, 14, 0);
  T.hold("KeyW");
  for (let i = 0; i < 300 && FIGHT.hp > 4; i++) T.step(1 / 60);
  T.hold();
  T.step(0.5);
  out.pit = { hp: FIGHT.hp, y: +B.y.toFixed(2), x: +B.x.toFixed(1) };
  // a slide
  from(2, 9.3, 0);
  T.hold("KeyW ShiftLeft");
  T.step(0.9);
  [x, z] = [B.x, B.z];
  fightKey("KeyC");
  T.hold("KeyW ShiftLeft KeyC");
  T.step(0.25);
  const low = B.low;
  T.step(0.55);
  out.slide = { m: far(x, z), low: +low.toFixed(2) };
  // the Maul's push: straight down from standing, then away in the air
  from(9, 8.2, 0);
  GUN.have.push("maul");
  gunTake("maul");
  T.step(0.8);
  [x, z] = [B.x, B.z];
  B.pitch = -0.6;
  fightMouse(2, true);
  top = 0;
  for (let i = 0; i < 90; i++) (T.step(1 / 60), (top = Math.max(top, B.y)));
  out.push = { m: far(x, z), up: +top.toFixed(2) };
  return out;
}
// runs in the page: noticing, hiding, holding, and each skill once. A list of [ok, words]
function sneak() {
  const T = PLAYTEST,
    B = BODY,
    out = [],
    say = (ok, w) => out.push([!!ok, w]),
    r2 = v => +v.toFixed(2);
  PLAYING = true;
  // the arena with only the foes asked for: [[which, x, z, yaw], ...], you at (x, z)
  const set = (foes, x, z, yaw, got = []) => {
    T.hold();
    FOES.noWaves = true;
    SKILLED.lent = false;
    SKILLED.got = {};
    for (const g of got) SKILLED.got[SKILL_WITH[g] || g] = true;
    placeStart("arena");
    T.step(0.05);
    GUN.have = Object.keys(GUNS);
    for (const f of FOES.list) if (!foes.some(q => FOES.list[q[0]] === f)) foeAway(f);
    const L = foes.map(([n, fx, fz, fy]) => {
      const f = FOES.list[n];
      if (f.dead) (foeBack(f, fx, fz, fy), Object.assign(f, { awake: false, state: "idle", wary: false }));
      f.way0 = null;
      f.home = [fx, fz, fy];
      personPlace(f.p, fx, fz, fy);
      return f;
    });
    bodyPlace(x, z, yaw);
    B.pitch = 0;
    return L;
  };
  // how long until they have seen you, standing `d` metres in front of them (at most 20 s)
  const seenIn = (keys, dark, cloud) => {
    const [f] = set([[1, 6, 8.2, Math.PI / 2]], 6, 13.4, 0);
    if (dark) for (const l of PLACE.rooms[0].lamps) l.on = 0;
    if (cloud) STEAM.all.push({ at: [6, 0.1, 11], r: 1.7, thick: 1, life: 99, seed: 1, lit: [] });
    T.hold(keys);
    let t = 0,
      head = 0;
    for (; t < 20 && !f.awake; t += 1 / 60) (T.step(1 / 60), !head && f.p.look_ && (head = t));
    T.hold();
    return [r2(t), r2(head)];
  };
  const open = seenIn(""), low = seenIn("KeyC"), dark = seenIn("KeyC", true), steam = seenIn("", false, true); // prettier-ignore
  say(open[0] > 0.8 && open[0] < 4 && open[1] < open[0] * 0.6, `5 m in front, in the light: the head turns after ${open[1]} s, seen after ${open[0]} s`);
  say(low[0] > open[0] * 1.6, `crouched: ${low[0]} s; crouched in the dark: ${dark[0]} s; behind steam: ${steam[0]} s (20: never)`);
  say(dark[0] > low[0] * 1.6 && steam[0] >= 19.9, "the dark hides you, and steam does so wholly");
  // noise: past someone's back, 3 m away
  const loud = (keys, got) => {
    const [f] = set([[1, 6, 8, -Math.PI / 2]], 1.5, 11, 0, got);
    T.hold(keys);
    let top = 0;
    for (let i = 0; i < 150; i++) (T.step(1 / 60), (top = Math.max(top, f.seen)));
    T.hold();
    return r2(top);
  };
  const run = loud("KeyW ShiftLeft"), walk = loud("KeyW"), soft = loud("KeyW KeyC"), silent = loud("KeyW ShiftLeft", ["silent"]); // prettier-ignore
  say(run > 0.7 && soft === 0 && silent === 0, `running 3 m behind a back: noticed ${run}, walking ${walk}, crouching ${soft}, running on soft soles ${silent}`);
  // lost, searched for, given up, not forgotten
  {
    const [f] = set([[1, 6, 8, 0]], 9, 8, Math.PI);
    foeWake(f);
    T.step(0.3);
    bodyPlace(27.2, 13.2, 0);
    let t = 0,
      searched = 0;
    for (; t < 45 && f.state !== "idle"; t += 0.1) (T.step(0.1), f.state === "search" && (searched += 0.1));
    say(searched > 3 && f.wary, `lost: searches ${searched.toFixed(0)} s, and stays wary (${f.state} after ${t.toFixed(0)} s)`);
  }
  // a body on the floor is found, and the others hear of it
  {
    const [f, g, h] = set([[0, 6, 8, 0], [1, 1.5, 8, 0], [3, 1.5, 3, Math.PI]], 25, 15, 0);
    T.step(0.2);
    foeFall(f, [1, 0, 0], 0.5, false);
    T.step(2.5);
    say(f.found && g.wary && h.wary, "a body is found by who sees it, and the others are told");
  }
  // the quiet way in, in the arena as it is: crouched through the steam to the one at the edge, nobody wakes; and running the same way
  const quiet = keys => {
    T.hold();
    SKILLED.got = {};
    FOES.noWaves = true;
    placeStart("arena");
    T.step(0.1);
    let t = 0,
      woke = 0;
    for (const [x, z] of [[2.2, 10], [2.4, 11], [6.2, 11.4], [6.6, 13.6], [9.7, 13.6]]) { // prettier-ignore
      T.hold(keys);
      for (let i = 0; i < 1500 && Math.hypot(x - B.x, z - B.z) > 0.25 && !GRAB.can; i++) {
        B.yaw = Math.atan2(z - B.z, x - B.x);
        T.step(1 / 60);
        t += 1 / 60;
        woke = Math.max(woke, FOES.list.filter(f => f.awake).length);
      }
    }
    T.hold();
    const f = FOES.list[0],
      can = !!GRAB.can;
    if (can) (pressTest("KeyE"), T.step(0.4), pressTest("KeyE"), T.step(2));
    return { t: t.toFixed(0), woke: Math.max(woke, FOES.list.filter(f => f.awake).length), took: f.dead, x: r2(B.x), z: r2(B.z) };
  };
  const q1 = quiet("KeyW KeyC"), q2 = quiet("KeyW ShiftLeft"); // prettier-ignore
  say(q1.took && !q1.woke, `the quiet way in: crouched to the first one in ${q1.t} s, taken, ${q1.woke} awake (at ${q1.x}, ${q1.z}); running the same way wakes ${q2.woke}`);
  // from behind: take, how the bodies fit, choke
  const near = (a, b, c, d) => {
    let m = 9;
    for (let i = 0; i <= 12; i++) for (let j = 0; j <= 12; j++) m = Math.min(m, Math.hypot(...[0, 1, 2].map(k => a[k] + ((b[k] - a[k]) * i) / 12 - c[k] - ((d[k] - c[k]) * j) / 12)));
    return m;
  };
  {
    const [f] = set([[0, 6, 8, 0]], 5, 8, 0);
    T.step(0.1);
    const can = !!GRAB.can;
    pressTest("KeyE");
    let deep = 0;
    const parts = [-9, -9, -9, -9, 0];
    for (let i = 0; i < 90; i++) {
      T.step(1 / 60);
      if (i === 40) T.hold("KeyW");
      if (i < 24) continue;
      // how deep things lie in each other: your trunk in theirs, your forearm in their neck and chest
      const p = f.p,
        N = p.neck.p,
        top = [N[0], N[1] + 0.12, N[2]],
        mine = 0.14 + 0.13 - near([B.x, 0.95, B.z], [B.x, 1.4, B.z], p.pelvis.p, N);
      // (the arm as it is drawn: elbow to wrist, and up to the shoulder; their neck, their head, their trunk)
      const h = HANDS.arms[-1],
        el = h.frames.fore.p,
        wr = h.last.f.p,
        head = [0.1, 0.2].map(v => [0, 1, 2].map(k => N[k] + p.neck.y[k] * v));
      parts[0] = Math.max(parts[0], mine);
      parts[1] = Math.max(parts[1], 0.036 + 0.055 - near(el, wr, N, top));
      parts[2] = Math.max(parts[2], 0.036 + 0.095 - near(el, wr, head[0], head[1]));
      parts[3] = Math.max(parts[3], 0.036 + 0.1 - near(el, wr, p.pelvis.p, p.chest.p));
      parts[4] = Math.max(parts[4], h.short);
      deep = Math.max(...parts.slice(0, 4));
    }
    T.hold();
    const held = f.state === "held";
    pressTest("KeyE");
    let t = 0;
    for (; t < 4 && !f.dead; t += 1 / 60) T.step(1 / 60);
    say(can && held && f.dead && deep < 0.04, `held from behind, walked with, choked in ${t.toFixed(1)} s; deepest overlap ${(Math.max(0, deep) * 100).toFixed(1)} cm (cm, below 0: apart; trunks, arm in neck, in head, in chest, arm too short: ${parts.map(v => (v * 100).toFixed(1)).join(", ")})`);
  }
  {
    const [f, g] = set([[0, 6, 8, 0], [1, 9.3, 8, 0]], 5, 8, 0);
    T.step(0.1);
    pressTest("KeyE");
    T.step(0.5);
    fightMouse(2, true);
    T.step(0.7);
    say(f.dead && (g.state === "stagger" || g.dead), "thrown: they knock down who they meet");
  }
  {
    const [f] = set([[0, 6, 8, 0]], 5, 8, 0);
    T.step(0.1);
    pressTest("KeyE");
    T.step(0.5);
    for (let i = 0; i < 3; i++) foeShot(9, 1.2, 7.9, Math.PI, 7, null);
    T.step(0.6);
    say(FIGHT.hp === 5 && GRAB.hp <= f.K.hp - 3, "used as cover: three shots meet them, none meets you");
  }
  // ---- each skill ----
  {
    set([], 3, 15.2, 0, ["wallkick"]);
    T.step(0.2);
    T.hold("KeyW ShiftLeft");
    B.yaw = 0.5;
    T.step(0.45);
    fightKey("Space");
    T.step(0.3);
    const vz = B.vz;
    fightKey("Space");
    say(B.vz < -2 && B.vy > 4, `wall kick: from ${r2(vz)} to ${r2(B.vz)} m/s away from the wall, and up again`);
  }
  {
    set([], 2, 9.3, 0, ["slideload"]);
    GUN.load.tack = 0;
    T.hold("KeyW ShiftLeft");
    T.step(0.7);
    fightKey("KeyC");
    say(GUN.load.tack === 8, "a slide loads the gun");
  }
  {
    set([], 4, 8.2, 0, ["storm"]);
    T.step(0.1);
    T.hold("KeyW");
    fightKey("KeyT");
    fightKey("Space");
    T.step(0.15);
    let n = 0,
      air = 0;
    for (let i = 0; i < 150 && !B.ground; i++) ((n += moveDodge() ? 1 : 0), (B.yaw += 0.02), T.step(1 / 60), (air += 1 / 60));
    say(n >= 4 && FIGHT.breath > 1.5, `storm: ${n} dodges in the air, ${air.toFixed(1)} s off the ground, for no breath`);
  }
  {
    const [f] = set([[2, 8.5, 8.2, Math.PI]], 2, 8.2, 0, ["ram"]);
    T.hold("KeyW ShiftLeft");
    for (let i = 0; i < 200 && B.x < 6; i++) T.step(1 / 60);
    fightKey("KeyC");
    let hit = false;
    for (let i = 0; i < 50; i++) (T.step(1 / 60), (hit ||= f.state === "stagger"));
    say(hit, "boots first: a slide takes the big one's legs away");
  }
  {
    const [f, g] = set([[0, 6.5, 8.2, 0], [1, 4.6, 9.2, 0]], 5, 8.2, 0, ["drop"]);
    foeShot(5.5, 1, 7, 0, 0.1, null);
    fightKey("Space");
    T.step(0.3);
    fightKey("KeyC");
    T.step(0.35);
    say(f.state === "stagger" && g.state === "stagger" && !FOES.shots.some(s => s.on), "hammer: both beside where you land reel, and the shot is out");
  }
  {
    set([], 5, 8.2, 0, ["ride"]);
    gunTake("maul");
    T.step(0.8);
    fightKey("Space");
    T.hold("Space");
    let air = 0,
      top = 0;
    for (let i = 0; i < 400; i++) (T.step(1 / 60), !B.ground && (air += 1 / 60), (top = Math.max(top, B.y)));
    say(air > 3 && top > 1.5 && GUN.load.maul === 0, `ride the pressure: ${air.toFixed(1)} s in the air on one drum, ${r2(top)} m up`);
  }
  {
    const [f] = set([[0, 9, 8, Math.PI]], 4, 8, 0, ["cloud"]);
    foeWake(f);
    T.step(0.5);
    fightKey("KeyG");
    T.step(3.5);
    say(!f.awake && f.state === "search", `your own steam: they lose you (${f.state})`);
  }
  {
    const [f, g, h] = set([[0, 5, 8, 0], [1, 8.5, 9, 0], [2, 10.4, 6.8, 0]], 4, 8, 0, ["big", "hop"]);
    T.step(0.1);
    let t = 0;
    for (; t < 6 && !(f.dead && g.dead && h.dead); t += 1 / 60) {
      const n = GRAB.next || GRAB.can;
      if (!GRAB.f && !GRAB.dash) for (const q of [f, g, h]) if (!q.dead) { B.yaw = Math.atan2(q.p.z - B.z, q.p.x - B.x); break; } // prettier-ignore
      if (n || (GRAB.f && GRAB.in >= 1)) pressTest("KeyE");
      T.step(1 / 60);
    }
    say(f.dead && g.dead && h.dead, `one after another: three, the big one too, in ${t.toFixed(1)} s`);
  }
  {
    const [f] = set([[0, 9, 8, Math.PI]], 4, 8, 0, ["turn"]);
    gunTake("needle");
    T.step(0.9);
    foeWake(f);
    const hp = f.hp;
    for (let i = -1; i < 2; i++) foeShot(7, 1.4, 8 + i * 0.6, Math.PI, 5, null);
    B.yaw = 0.35; // (past them: the needle itself hits nobody)
    B.yaw = 0.16;
    B.pitch = 0;
    fightMouse(2, true);
    T.step(0.1);
    const world = PACES.world;
    fightMouse(0, true);
    fightMouse(0, false);
    T.step(0.05);
    const n = FOES.shots.filter(s => s.on && s.mine).length;
    fightMouse(2, false);
    T.step(0.8);
    say(n >= 2 && world < 0.5 && (f.dead || f.hp < hp), `turned round: ${n} of their shots fly back (time at ${r2(world)})`);
  }
  {
    set([], 5, 8, 0, ["hang"]);
    gunTake("needle");
    T.step(0.8);
    const fall = hang => {
      fightKey("Space");
      T.step(0.3);
      if (hang) fightMouse(2, true);
      let t = 0;
      for (; t < 6 && !B.ground; t += 1 / 60) T.step(1 / 60);
      fightMouse(2, false);
      T.step(2.5);
      return t;
    };
    const a = fall(false), b = fall(true); // prettier-ignore
    say(b > a * 3, `hang: ${b.toFixed(1)} s in the air instead of ${a.toFixed(1)}`);
  }
  for (const got of [[], ["door"]]) {
    set([], 4, 8, 0, got);
    gunTake("gate");
    T.step(0.8);
    for (let i = -1; i < 2; i++) foeShot(8, 1.2, 8 + i * 0.12, Math.PI, 6, null);
    moveCharge();
    T.step(0.6);
    say(got.length ? FIGHT.hp === 5 : FIGHT.hp < 5, got.length ? "behind the plate: the same charge, nothing gets through" : "a charge into shots without the skill hurts");
  }
  {
    const [f, g] = set([[0, 7, 8, Math.PI], [1, 9, 8, Math.PI]], 4, 8, 0, ["skittle"]);
    gunTake("gate");
    T.step(0.8);
    const load = GUN.load.gate;
    moveCharge();
    let both = false;
    for (let i = 0; i < 60; i++) (T.step(1 / 60), (both ||= (f.dead || f.state === "stagger") && (g.dead || g.state === "stagger")));
    say(both && GUN.load.gate === load, `skittles: the charge fires by itself, one flies into the other; loads left ${GUN.load.gate}`);
  }
  {
    set([], 4, 8, 0);
    gunTake("gate");
    T.step(0.8);
    for (let i = -2; i < 3; i++) foeShot(7, 1.5, 8 + i * 0.25, Math.PI, 5, null);
    fightMouse(0, true);
    fightMouse(0, false);
    T.step(0.05);
    say(!FOES.shots.some(s => s.on), "the Gate's blast sweeps five shots away");
  }
  {
    const [f] = set([[2, 7, 8, Math.PI]], 4, 8, 0, ["iron"]);
    foeWake(f);
    const hp = f.hp;
    f.open = true;
    B.pitch = -0.1;
    fightKey("KeyV");
    T.step(0.35);
    const one = f.hp,
      st = IRON.state;
    ironKey(false);
    fightKey("KeyV");
    ironKey(false);
    T.step(0.6);
    say(one < hp && f.hp < hp && IRON.state === "", `the iron: ${st} in them (${r2(hp - one)}), called back into your hand`);
  }
  {
    const [f] = set([[0, 9, 8, Math.PI]], 4, 8, 0, ["iron", "pull"]);
    f.hp = 9;
    B.pitch = -0.05;
    fightKey("KeyV");
    T.step(0.4);
    ironKey(false);
    fightKey("KeyV");
    let d = 9;
    for (let i = 0; i < 60; i++) (T.step(1 / 60), (d = Math.min(d, Math.hypot(f.p.x - B.x, f.p.z - B.z))));
    ironKey(false);
    const x = B.x;
    set([], 8, 14, 0, ["iron", "pull"]);
    B.pitch = -0.13;
    fightKey("KeyV");
    T.step(0.9);
    const far = IRON.state;
    ironKey(false);
    fightKey("KeyV");
    T.step(1.3);
    say(d < 2.4, `on the line: from 5 m to ${r2(d)} m from you`);
    say(B.x > 13.5, `and you over the gap to where it sits: x 8 to ${r2(B.x)}`);
  }
  SKILLED.got = {};
  FOES.noWaves = false;
  T.hold();
  return out;
}
// runs in the page: every weapon fired, loaded, and its own trick measured. A list of [ok, words]
function arms() {
  const T = PLAYTEST, B = BODY, out = [], r1 = v => +v.toFixed(1); // prettier-ignore
  const say = (ok, w) => out.push([!!ok, w]);
  PLAYING = true;
  const set = (id, foes, x = 4, z = 8, yaw = 0) => {
    T.hold();
    GUN.firing = ARMS.way = false;
    FOES.noWaves = true;
    placeStart("arena");
    T.step(0.05);
    GUN.have = Object.keys(GUNS);
    for (const q of GUN.have) ARMS.stock[q] = 5;
    for (const f of FOES.list) if (!f.off) foeAway(f);
    const L = foes.map(([k, fx, fz, fy, wake]) => {
      let f = FOES.list.find(q => q.off && q.kind === k);
      f ? foeBack(f, fx, fz, fy) : (f = foeMake({ kind: k, x: fx, z: fz, yaw: fy }));
      Object.assign(f, { awake: false, state: "idle", wary: false, way0: null, home: [fx, fz, fy] });
      if (wake) Object.assign(f, { awake: true, state: "stagger", t: 0, wait: 30, wary: true, hurt: 0 });
      return f;
    });
    bodyPlace(x, z, yaw);
    B.pitch = -0.06;
    GUN.belt = [null, null];
    GUN.id = null;
    GUN.state = "ready";
    armsBelt(id);
    GUN.id = id;
    gunKit(id);
    GUN.up = 1;
    GUN.load[id] = GUNS[id].load;
    T.step(0.05);
    return L;
  };
  const still = f => ((f.t = 0), (f.wait = 30), (f.state = "stagger")),
    shoot = (secs = 0.06) => (fightMouse(0, true), T.step(secs), fightMouse(0, false)),
    trick = (secs = 0.06) => (fightMouse(2, true), T.step(secs), fightMouse(2, false)),
    lost = f => r1(f.K.hp - f.hp);
  // fired and loaded
  for (const id in GUNS) {
    set(id, []);
    const g = GUNS[id], was = GUN.load[id]; // prettier-ignore
    if (id === "gyre") T.hold("KeyW ShiftLeft"), T.step(0.3);
    shoot(g.own ? 0.4 : 0.5);
    T.hold();
    if (g.slot === "hand") { say(GUN.load[id] === 1 && !!g.lay, `${g.name}: a swing of ${g.gap} s`); continue; } // prettier-ignore
    const now = GUN.load[id];
    if (g.slot !== "throw") GUN.load[id] = 0;
    GUN.state = GUN.state === "swap" ? "ready" : GUN.state;
    gunReload();
    let n = 0, far = 0, a = [...HANDS.arms[-1].last.f.p]; // prettier-ignore
    for (; n < 400 && GUN.state === "reload"; n++) {
      T.step(1 / 60);
      const E = bodyCam(1);
      handsPlace(E);
      const p = HANDS.arms[-1].last.f.p;
      far += Math.hypot(p[0] - a[0], p[1] - a[1], p[2] - a[2]);
      a = [...p];
    }
    say(now < was || g.free || g.slot === "throw", `${g.name}: fired (${r1(was)} to ${r1(now)}), loaded again in ${r1(n / 60)} s to ${r1(GUN.load[id])}, the left hand went ${r1(far)} m`);
  }
  // what is special about each
  {
    // round a corner: he stands behind the crate's edge; off the south wall
    const [f] = set("skip", [["gunner", 9, 8.6, Math.PI, 1]], 4, 12, 0);
    for (let a = 0.4; a < 1.5 && !ARMS.jumped; a += 0.01) {
      B.yaw = a;
      armSkipGo(GUNS.skip, (p, q, hit, n) => hit && n && (ARMS.jumped = n));
    }
    shoot();
    say(f.hp < f.K.hp && ARMS.jumped > 0, `Skip: hits off the wall (${ARMS.jumped} jump), ${lost(f)} instead of 0.8`);
  }
  {
    const [f, g] = set("hush", [["gunner", 9, 8, 0], ["gunner", 9.5, 10.5, 0]]);
    shoot(0.1);
    T.step(0.3);
    const a = f.dead && !g.awake;
    GUN.rest = 0;
    B.yaw = 0.9;
    trick();
    T.step(1.2);
    say(a && g.state !== "idle" && !g.awake, `Hush: one falls, the one 2.5 m off does not wake (${g.state} after the rattle)`);
  }
  {
    set("lob", []);
    B.pitch = -1.3;
    shoot();
    let top = 0;
    for (let i = 0; i < 90; i++) (T.step(1 / 60), i === 8 && armBurstAll("ball"), (top = Math.max(top, B.y)));
    const hp = FIGHT.hp;
    const [f, g] = set("lob", [["warden", 9, 8, Math.PI, 1], ["gunner", 9.6, 9, Math.PI, 1]]);
    B.pitch = -0.1;
    shoot();
    T.step(1.6);
    say(top > 1.1 && hp === 5 && f.hp < f.K.hp && g.hp < g.K.hp, `Lob: the floor throws you ${r1(top)} m up unhurt; its burst takes ${lost(f)} behind a plate, ${lost(g)} beside him`);
  }
  {
    set("gyre", [], 3, 14, 0);
    GUN.load.gyre = 0;
    T.hold("KeyW ShiftLeft");
    T.step(1.1);
    const run = GUN.load.gyre;
    T.hold();
    T.step(1.5);
    const rest = GUN.load.gyre;
    GUN.load.gyre = 40;
    const x = B.x;
    trick(0.7);
    say(run > 9 && rest < run - 3 && B.x - x > 3, `Gyre: a second of running winds ${r1(run)}, standing leaves ${r1(rest)}; all of it at once: ${r1(B.x - x)} m`);
  }
  {
    const [f, g] = set("tie", [["gunner", 8, 6.4, Math.PI, 1], ["gunner", 8, 9.8, Math.PI, 1]]);
    const d0 = Math.hypot(f.p.x - g.p.x, f.p.z - g.p.z);
    for (const q of [f, g]) ((B.yaw = Math.atan2(q.p.z - B.z, q.p.x - B.x)), T.step(0.45), shoot());
    let d = 9;
    for (let i = 0; i < 60; i++) (T.step(1 / 60), (d = Math.min(d, Math.hypot(f.p.x - g.p.x, f.p.z - g.p.z))));
    say(d < 1.4 && f.hp < 3 && g.hp < 3, `Tie: two who stood ${r1(d0)} m apart end ${r1(d)} m apart, ${lost(f)} and ${lost(g)} hurt`);
  }
  {
    const [f] = set("torch", [["warden", 8, 8, Math.PI, 1]], 5, 8);
    f.state = "think"; f.wait = 99; // prettier-ignore
    let t = 0;
    GUN.firing = true;
    for (; t < 4 && f.shield; t += 1 / 60) (f.state = "think"), (f.wait = 99), (f.open = false), T.step(1 / 60);
    const a = t, hp = f.hp; // prettier-ignore
    for (; t < 8 && !f.dead; t += 1 / 60) (still(f), T.step(1 / 60));
    GUN.firing = false;
    say(a < 2 && f.dead, `Torch: through a plate in ${r1(a)} s, the one behind it (${hp}) down after ${r1(t)} s; ${r1(GUN.load.torch)} left`);
    const [g] = set("torch", [["gunner", 7.3, 8, Math.PI, 1]], 5, 8);
    trick();
    T.step(1.5);
    say(g.hp < g.K.hp, `Torch: spatter burns on the floor: ${lost(g)} in 1.5 s, ${ARMS.fires.length} fires`);
  }
  {
    const L = set("arc", [["gunner", 8, 8, Math.PI, 1], ["warden", 9.5, 10, Math.PI, 1], ["gunner", 8.5, 5.6, Math.PI, 1]]);
    shoot();
    say(ARMS.leapt === 3 && L.every(f => f.hp < f.K.hp), `Arc: leaps through ${ARMS.leapt}, round the plate: ${L.map(lost)}`);
    const [f] = set("arc", [["gunner", 5.6, 8, Math.PI, 1]]);
    for (let i = 0; i < 5; i++) foeShot(5.5, 1.2, 7 + i * 0.4, Math.PI, 3, null);
    trick();
    say(f.hp < f.K.hp && !FOES.shots.some(s => s.on), `Arc: into the floor: ${lost(f)} hurt, their shots out`);
  }
  {
    const [f] = set("echo", [["gunner", 10, 8, Math.PI, 1]]);
    GUN.load.echo = 0;
    for (let i = 0; i < 6; i++) foeShot(6, 1.2, 8 + (i % 2 ? 1 : -1) * 0.5, Math.PI, 6, null);
    T.step(0.7);
    const n = GUN.load.echo, hp = FIGHT.hp; // prettier-ignore
    B.pitch = -0.05;
    trick();
    T.step(0.8);
    say(n >= 5 && hp === 5 && f.dead, `Echo: ${n} of 6 that just missed are yours; given back at once they fell him (${hp} ${r1(f.hp)})`);
  }
  {
    const [f] = set("swap", [["warden", 10, 9.5, Math.PI, 1]]);
    B.yaw = Math.atan2(1.5, 6);
    T.step(0.02);
    shoot();
    const a = Math.hypot(B.x - 10, B.z - 9.5), b = Math.hypot(f.p.x - 4, f.p.z - 8); // prettier-ignore
    GUN.rest = 0;
    T.step(0.5);
    trick();
    T.hold("KeyS");
    T.step(0.8);
    T.hold();
    trick();
    say(a < 0.8 && b < 0.8 && !f.shield && Math.hypot(B.x - 10, B.z - 9.5) < 1.2, `Swap: you stand ${r1(a)} m from where he stood, he ${r1(b)} m from where you did, his plate gone; the mark brings you back`);
  }
  {
    const [f] = set("still", [["gunner", 11, 8, Math.PI, 1]]);
    for (let i = 0; i < 7; i++) foeShot(8.4, 1.3, 7.1 + i * 0.3, Math.PI, 6, null);
    shoot();
    T.step(1.5);
    const n = FOES.shots.filter(s => s.on && !s.mine).length;
    trick();
    T.step(1);
    say(n === 7 && FIGHT.hp === 5 && f.dead, `Still: ${n} shots hang in the air for 1.5 s; let go, ${ARMS.sent} fly back and he falls`);
  }
  {
    const [f, g] = set("knife", [["warden", 5.1, 8, 0], ["gunner", 9, 10, 0]]);
    shoot(0.4);
    say(f.dead && !g.awake, "Knife: from behind one is enough, plate or not, and nobody hears");
    const [h] = set("knife", [["gunner", 8, 8, Math.PI, 1]]);
    B.pitch = -0.1;
    T.step(0.02);
    trick(0.7);
    const gone = GUN.load.knife === 0, hp = h.hp; // prettier-ignore
    bodyPlace(7.4, 8, 0);
    T.step(0.3);
    say(gone && hp < h.K.hp && GUN.load.knife === 1, `Knife: thrown, ${lost(h)} hurt; back when you walk up to it`);
  }
  {
    const [f] = set("baton", [["hauler", 5.6, 8, Math.PI, 1]]);
    shoot(0.4);
    const a = f.state === "stagger" && f.wait < 2;
    const [g] = set("baton", [["hauler", 5.7, 8, Math.PI, 1]]);
    Object.assign(g, { state: "attack", t: 0.86, blow: BLOWS.sweep, hitDone: false, swung: false, lock: Math.PI, open: false });
    trick(0.02);
    T.step(0.3);
    say(a && FIGHT.hp === 5 && g.state === "stagger", `Baton: a touch and the big one reels; a blow met in time costs him ${lost(g)}, you nothing`);
  }
  {
    const [f] = set("hammer", [["warden", 5.8, 8, Math.PI, 1]]);
    f.state = "think"; f.wait = 99; // prettier-ignore
    shoot(0.7);
    say(!f.shield && f.hp < f.K.hp, `Breaker: through the plate, ${lost(f)}`);
    const [g] = set("hammer", [["gunner", 9, 8, Math.PI, 1]]);
    for (let i = 0; i < 3; i++) foeShot(5.6, 1.35, 8, Math.PI, 7, null);
    fightMouse(2, true);
    T.step(0.8);
    say(FIGHT.hp === 5 && g.hp < g.K.hp, `Breaker: bats their shots back: ${lost(g)}`);
  }
  {
    const [f] = set("iron", [["warden", 5.8, 8, Math.PI, 1]]);
    f.state = "think"; f.wait = 99; // prettier-ignore
    shoot(0.4);
    say(!f.shield, "Iron: the plate comes off");
    set("iron", []);
    T.step(0.3);
    trick(0.3);
    const o = IRON.state;
    T.step(0.8);
    if (IRON.state) trick(0.1);
    for (let i = 0; i < 12 && IRON.state; i++) T.step(0.3);
    say(o && !IRON.state, `Iron: out on its line (${o}), and back`);
  }
  {
    const [f] = set("flash", [["gunner", 9, 8, Math.PI, 1]]);
    still(f);
    B.pitch = -0.5;
    shoot(0.4);
    B.yaw = Math.PI;
    T.step(1.15);
    const a = f.blind > 1, me = ARMS.dazzle; // prettier-ignore
    set("flash", []);
    B.pitch = -0.35;
    shoot(0.4);
    T.step(1);
    say(a && me === 0 && ARMS.dazzle > 0, `Flash: he sees nothing for 3 s; you, looking away, are fine (looking: ${r1(ARMS.dazzle)})`);
  }
  {
    const [f] = set("steam", [["gunner", 9, 8, Math.PI, 1]]);
    f.state = "think"; f.wait = 9; // prettier-ignore
    trick();
    T.step(1.2);
    say(!f.see && STEAM.all.some(s => s.life < 99), "Kettle: at your feet, and he does not see you any more");
  }
  {
    const [f] = set("magnet", [["warden", 10.5, 8, Math.PI, 1]]);
    B.pitch = -0.25;
    shoot(0.4);
    T.step(1.2);
    const x = 10.5;
    for (let i = 0; i < 9; i++) foeShot(10, 1.2, 6.8 + i * 0.3, Math.PI, 6, null);
    for (let i = 0; i < 90; i++) (still(f), T.step(1 / 60));
    const e = ARMS.fly.find(q => q.id === "magnet");
    say(e && e.ate >= 6 && FIGHT.hp === 5 && Math.abs(f.p.x - x) > 0.4, `Magnet: drinks ${e && e.ate} of 9 shots, drags the plate ${r1(Math.abs(f.p.x - x))} m`);
  }
  {
    const [f] = set("limpet", [["hauler", 9, 8, Math.PI, 1]]);
    B.pitch = -0.02;
    shoot(1.1);
    const on = ARMS.fly.some(q => q.foe === f);
    still(f);
    GUN.state = "ready";
    gunTrick();
    T.step(0.2);
    say(on && lost(f) > 4, `Limpet: sits on the big one, and takes ${lost(f)} when you say so`);
  }
  // what they drop is yours to take; two guns and what makes room
  {
    const [f] = set("tack", [["breacher", 5.2, 8, Math.PI, 1]]);
    GUN.have = ["tack", "maul"];
    GUN.belt = ["tack", "maul"];
    foeFall(f, [1, 0, 0], 1, false);
    T.step(1.5);
    const u = PLACE.uses.find(q => q.floor && !q.off() && /Gate/.test(q.say()) && val(q.at)[1] > -1);
    say(u && Math.hypot(u.at()[0] - 5.2, u.at()[2] - 8) < 2.5, "a fallen breacher lies there with his Gate: " + (u && u.say()));
    if (u) u.go();
    T.step(0.8);
    say(GUN.id === "gate" && GUN.belt.join() === "gate,maul" && GUN.have.includes("tack"), `taken: ${GUN.belt}, the Tack is in your bag`);
  }
  T.hold();
  return out;
}
// thumbs: real touches on two sizes of phone. Do the buttons keep apart, does a drag on Shoot aim, does the left thumb walk meanwhile
async function thumbs(b, say, pics) {
  for (const [w, h] of [[844, 390], [667, 375]]) { // prettier-ignore
    const c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 }),
      p = await c.newPage(),
      cdp = await c.newCDPSession(p),
      touch = (type, ...pts) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: pts.map(([x, y, id]) => ({ x, y, id, radiusX: 12, radiusY: 12, force: 1 })) }).then(() => p.waitForTimeout(type === "touchMove" ? 40 : 5)),
      go = secs => p.evaluate(s => PLAYTEST.step(s), secs);
    p.on("pageerror", e => say(false, "ERR " + e.message));
    await p.addInitScript(() => (window.requestAnimationFrame = () => 0));
    await p.goto("file://" + path.resolve(__dirname, "../index.html") + "#place-arena");
    await p.evaluate(() => ((document.getElementById("start").hidden = true), (HUD.menu = null), (PLAYING = true), settingsApply(), $("hud").classList.add("live"), (FOES.noWaves = true), PLAYTEST.step(0.1)));
    await touch("touchStart", [w * 0.5, h * 0.3, 9]);
    await touch("touchEnd");
    // everything there can be at once: all skills, all guns, someone to grab
    const boxes = await p.evaluate(() => {
      SKILLED.lent = true;
      GUN.have = Object.keys(GUNS);
      GUN.id = "needle";
      GRAB.can = FOES.list[0];
      PLAYWITH.now = "touch";
      fightHud();
      hudShow($("tuse"), true);
      $("tuse").textContent = "Take the Needle";
      return [...document.querySelectorAll("#fbtn button, #tuse, #tlow, #tpause, #fight .hp")].filter(e => e.offsetParent && !e.hidden).map(e => ((r = e.getBoundingClientRect()), { n: e.textContent || "marks", x: r.x, y: r.y, w: r.width, h: r.height, round: e.closest("#fbtn") }));
      var r;
    });
    const bad = [];
    for (let i = 0; i < boxes.length; i++) {
      const a = boxes[i];
      if (a.x < 0 || a.y < 0 || a.x + a.w > w || a.y + a.h > h) bad.push(a.n + " off the screen");
      for (const o of boxes.slice(i + 1)) {
        // (round ones by their middles, others by their corners)
        const gx = Math.max(a.x - o.x - o.w, o.x - a.x - a.w), gy = Math.max(a.y - o.y - o.h, o.y - a.y - a.h), // prettier-ignore
          gap = a.round && o.round ? Math.hypot(a.x + a.w / 2 - o.x - o.w / 2, a.y + a.h / 2 - o.y - o.h / 2) - (a.w + o.w) / 2 : Math.max(gx, gy);
        if (gap < 3) bad.push(`${a.n} on ${o.n} (${gap.toFixed(0)})`);
      }
    }
    say(!bad.length, `${w}x${h}: ${boxes.length} buttons and marks, ${bad.join(", ") || "none touch each other"}`);
    if (pics) (await p.evaluate(() => (drawNow(), drawNow())), await p.screenshot({ path: path.join(pics, `touch-${w}.png`) }));
    // the Maul: left thumb walks, right thumb shoots and drags
    await p.evaluate(() => ((SKILLED.lent = false), hudShow($("tuse"), false), GUN.id = "tack", gunTake("maul"), PLAYTEST.step(0.7), (window.A = { x: BODY.x, z: BODY.z, yaw: BODY.yaw, load: GUN.load.maul })));
    const s = boxes.find(q => q.n === "Shoot"),
      sx = s.x + s.w / 2,
      sy = s.y + s.h / 2;
    await touch("touchStart", [120, h - 110, 1]);
    await touch("touchMove", [120, h - 160, 1]);
    await touch("touchStart", [120, h - 160, 1], [sx, sy, 2]);
    await go(0.6);
    for (let i = 1; i <= 8; i++) (await touch("touchMove", [120, h - 160, 1], [sx - i * 10, sy - i * 2, 2]), await go(0.05));
    const mid = await p.evaluate(() => ({ yaw: BODY.yaw - A.yaw, went: Math.hypot(BODY.x - A.x, BODY.z - A.z), shots: A.load - GUN.load.maul, firing: GUN.firing }));
    await touch("touchEnd", [sx - 80, sy - 16, 2]);
    await go(0.1);
    const end = await p.evaluate(() => GUN.firing);
    await touch("touchEnd");
    say(mid.yaw < -0.2 && mid.went > 0.8 && mid.shots > 3 && mid.firing && !end, `${w}x${h}: a drag on Shoot turns ${mid.yaw.toFixed(2)}, ${mid.shots} shots meanwhile, the left thumb walks ${mid.went.toFixed(1)} m, letting go stops the gun`);
    // the other buttons, each pressed for real
    const tap = async n => {
      const q = await p.evaluate(n => ((r = [...document.querySelectorAll("#fbtn button, #tlow")].find(e => e.textContent === n).getBoundingClientRect()), [r.x + r.width / 2, r.y + r.height / 2]), n);
      await touch("touchStart", [q[0], q[1], 3]);
      const v = await p.evaluate(() => (PLAYTEST.step(0.05), { kind: MOVE.kind, y: BODY.vy, state: GUN.state, next: GUN.next, blast: GUN.blast > 0 }));
      await touch("touchEnd");
      await go(1.2);
      return v;
    };
    const d = await tap("Dodge"), l = await tap("Leap"), g = await tap("Blast"), n = await tap("Load"), k = await tap("Gun"); // prettier-ignore
    say(d.kind === "dodge" && l.y > 3 && g.blast && n.state === "reload" && k.next && k.next !== "maul", `${w}x${h}: Dodge, Leap, Blast, Load and Gun do what they say`);
    // aim help: one who stands a little beside the middle
    const help = await p.evaluate(() => {
      const f = FOES.list[0];
      Object.assign(FIGHT, { down: 0, hp: 5 });
      bodyPlace(5, 8, 0);
      f.way0 = null;
      f.home = [9, 8.5, 0];
      for (const g of FOES.list) g !== f && !g.off && foeAway(g);
      if (f.dead) foeBack(f, 9, 8.5, 0);
      personPlace(f.p, 9, 8.5, 0);
      Object.assign(f, { awake: true, state: "stagger", t: 0, wait: 30, hp: 99 });
      gunTake("tack");
      PLAYTEST.step(0.6);
      const go = now => ((PLAYWITH.now = now), (BODY.yaw = HELP.yaw = HELP.mine = 0), (GUN.firing = true), PLAYTEST.step(0.25), (GUN.firing = false), BODY.yaw);
      return [go("touch"), go("keys")];
    });
    say(help[0] > 0.04 && help[0] < 0.2 && Math.abs(help[1]) < 0.001, `aim help on touch: ${help[0].toFixed(2)} of 0.12 in a quarter second; with a mouse ${help[1].toFixed(2)}`);
    const fit = await p.evaluate(() => {
      const out = [];
      playStop("skills");
      treePick("airstep");
      const r = q => TREE.el.querySelector(q).getBoundingClientRect();
      out.push(["skills", Math.round(r(".acts").bottom), 0, 44]); // (more of it: tools/skills.js)
      return out;
    });
    say(fit.every(f => f[1] < h || f[2] > 0), `${w}x${h}: the skill screens fit or scroll: ${fit.map(f => `${f[0]} ends at ${f[1]}, rows at least ${f[3]} high`).join("; ")}`);
    if (pics) (await p.evaluate(() => (menuOpen("skills"), drawNow())), await p.screenshot({ path: path.join(pics, `skills-${w}.png`) }));
    await c.close();
  }
}
// runs in the page: the waves, one after another, everyone felled at once
function waves() {
  const T = PLAYTEST,
    out = [];
  FOES.noWaves = false;
  PLAYING = true;
  placeStart("arena");
  T.step(0.1);
  let t = 0;
  while (t < 60 && !FIGHT.won) {
    const L = FOES.list.filter(f => !f.dead);
    if (L.length) (out.push(L.map(f => f.kind[0]).join("") + "@" + Math.min(...L.map(f => Math.hypot(f.p.x - BODY.x, f.p.z - BODY.z))).toFixed(0) + "m"), L.forEach(f => foeFall(f, [1, 0, 0], 2, false)));
    let slow = 0;
    for (let i = 0; i < 30; i++) {
      const a = performance.now();
      T.step(1 / 60);
      slow = Math.max(slow, performance.now() - a);
    }
    waves.slow = Math.max(waves.slow || 0, slow);
    t += 0.5;
  }
  return [out, t, +waves.slow.toFixed(1), !!FIGHT.won];
}
(async () => {
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--enable-precise-memory-info", "--js-flags=--expose-gc"] }),
    p = await b.newPage({ viewport: { width: shots ? 1600 : 640, height: shots ? 900 : 360 } });
  let bad = 0;
  p.on("pageerror", e => (bad++, console.log("ERR", e.message)));
  p.on("console", m => m.type() === "error" && (bad++, console.log(m.text().slice(0, 500))));
  await p.addInitScript(() => (window.requestAnimationFrame = () => 0));
  await p.goto("file://" + path.resolve(__dirname, "../index.html") + "#place-arena");
  await p.evaluate(() => ((document.getElementById("start").hidden = true), (HUD.menu = null), (DRAW.auto = false), (PLAYING = true), (settingsApply()), $("hud").classList.add("live")));
  if (shots) {
    const [dir, ...codes] = shots;
    fs.mkdirSync(dir, { recursive: true });
    let i = 0;
    for (const c of codes) {
      const v = await p.evaluate(c => { const r = eval(c); fightHud(); drawNow(); return typeof r === "object" ? JSON.stringify(r) : r; }, c); // prettier-ignore
      if (v !== undefined) console.log(i, v);
      await p.evaluate(() => drawNow());
      await p.screenshot({ path: path.join(dir, `${i++}.png`) });
    }
  } else {
    const say = (ok, what) => (console.log((ok ? "ok   " : "BAD  ") + what), ok || bad++);
    const show = r => `${r.gun}, ${r.how}: ${r.won ? "won" : r.lost ? "lost" : "neither"} in ${r.secs} s, ${r.hits} hurt, ${r.dodges} dodges, ${r.slow} slow, ${r.shots} shots, ${r.left} left; script ${r.middle} ms a step (99 of 100 under ${r.slow99})`;
    await p.evaluate(() => {
      window.pressTest = c => fightKey(c);
      // (nothing done here is kept)
      window.saveWrite = () => {};
    });
    const only = ["--arms", "--bots"].some(a => args.includes(a)); // (--arms: each weapon and its quirk; --bots: a bot wins with each)
    if (!args.includes("--fights") && !only) for (const [ok, w] of await p.evaluate(sneak)) say(ok, w);
    if (!args.includes("--bots") && !args.includes("--sneak") && !args.includes("--fights")) for (const [ok, w] of await p.evaluate(arms)) say(ok, w);
    if (args.includes("--arms")) return (await b.close(), process.exit(bad ? 1 : 0));
    if (!args.includes("--fights") && !only) {
      await thumbs(b, say, args.includes("--pics") ? args[args.indexOf("--pics") + 1] : null);
      const w = await p.evaluate(waves);
      say(w[3] && w[0].length === 4, `waves: ${w[0].join(", ")}; the slowest step ${w[2]} ms`);
    }
    if (args.includes("--sneak")) return (await b.close(), process.exit(bad ? 1 : 0));
    const m = await p.evaluate(moves);
    say(m.dodge.m > 1.2 && m.dodge.m < 2.2 && m.dodge.safe > 0.18, `dodge ${m.dodge.m} m, nothing touches you for ${m.dodge.safe} s`);
    say(m.gap.over && m.gap.hp === 5, `a running leap gets over the gap, ${m.gap.up} m high`);
    say(m.pit.hp === 4 && m.pit.y > -0.05, `falling in costs one mark and puts you back at x ${m.pit.x}`);
    say(m.slide.m > 2.5 && m.slide.low > 0.9, `slide ${m.slide.m} m, low at once (${m.slide.low})`);
    say(m.push.m > 2, `the Maul's pressure throws you ${m.push.m} m back, ${m.push.up} m up`);
    let won = 0;
    if (args.includes("--bots")) {
      for (const gun of process.env.BOTS ? process.env.BOTS.split(" ") : await p.evaluate(() => Object.keys(GUNS))) {
        let r;
        for (let n = 0; n < 4; n++) {
          r = await p.evaluate(bot, { how: "dodge", gun, most: 90 });
          if (r.won) break;
        }
        say(r.won, show(r));
      }
      return (await b.close(), process.exit(bad ? 1 : 0));
    }
    for (const gun of ["tack", "tack", "maul", "maul"]) {
      const r = await p.evaluate(bot, { how: "dodge", gun, most: 90 });
      won += r.won ? 1 : 0;
      console.log("     " + show(r));
    }
    say(won >= 3, `the dodging bot won ${won} of 4`);
    const r = await p.evaluate(bot, { how: "still", gun: "tack", most: 90 });
    say(r.lost, show(r));
    // memory made per step in a fight
    const kb = await p.evaluate(() => {
      placeStart("arena");
      PLAYTEST.step(3);
      const a = performance.memory.usedJSHeapSize;
      for (let i = 0; i < 300; i++) ((FIGHT.hp = 5), PLAYTEST.step(1 / 60));
      return (performance.memory.usedJSHeapSize - a) / 300 / 1024;
    });
    console.log(`     about ${kb.toFixed(1)} KB of memory a step (below 0: it was swept)`);
  }
  await b.close();
  process.exit(bad ? 1 : 0);
})();
