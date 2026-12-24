// Every skill tried once in the arena, by a machine: node drift-next/tools/skills.js [--only id,id]   (24-skills.js, 42-tree.js)
const { chromium } = require("playwright");
const path = require("path");
const only = process.argv.includes("--only") ? process.argv[process.argv.indexOf("--only") + 1].split(",") : null;
// runs in the page: a list of [ok, words]
function tries(only) {
  const T = PLAYTEST, B = BODY, out = [], r2 = v => +v.toFixed(2); // prettier-ignore
  PLAYING = true;
  const set = (foes, x, z, yaw, got = [], gun) => {
    T.hold();
    MOVE.leapHeld = false;
    PLAYWITH.low = false;
    FOES.noWaves = true;
    SKILLED.lent = false;
    SKILLED.got = Object.fromEntries(got.map(g => [g, true]));
    SKILLED.great = got.find(g => SKILL_AT[g].tier === 4) || "";
    GREAT.spent = {};
    GREAT.broken = {};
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
    if (gun) (gunTake(gun), T.step(0.9));
    return L;
  };
  const key = k => fightKey(k), shoot = () => (fightMouse(0, true), fightMouse(0, false), T.step(0.05)), PI = Math.PI; // prettier-ignore
  const face = f => ((B.yaw = Math.atan2(f.p.z - B.z, f.p.x - B.x)), (B.pitch = Math.atan2(1.2 - 1.62, Math.hypot(f.p.x - B.x, f.p.z - B.z)))); // prettier-ignore
  const TRY = {
    airstep() {
      const go = got => (set([], 4, 8.2, 0, got), T.hold("KeyW"), key("Space"), T.step(0.25), key("Space"));
      go([]);
      const none = MOVE.kind;
      go(["airstep"]);
      return [none !== "airdodge" && MOVE.kind === "airdodge", "a second press in the air dodges; without the skill it does nothing"];
    },
    through() {
      const [f] = set([[0, 6.2, 8.2, PI]], 5, 8.2, 0, ["through"]);
      foeWake(f);
      T.hold("KeyW");
      T.step(0.02);
      key("KeyQ");
      T.step(0.5);
      return [B.x > 6.5 && f.state === "stagger", `from 5 to ${r2(B.x)}, through the one at 6.2, who is ${f.state}`];
    },
    ghost() {
      const [f] = set([[0, 11, 8.2, PI]], 5, 8.2, 0, ["ghost"]);
      foeWake(f);
      T.hold("KeyD");
      T.step(0.05);
      key("KeyQ");
      T.hold();
      T.step(0.7);
      const a = Math.hypot(f.tx - 5, f.tz - 8.2), b = Math.hypot(f.tx - B.x, f.tz - B.z); // prettier-ignore
      return [a < 0.5 && b > 1, `they aim ${r2(a)} m from where you were, ${r2(b)} m from you`];
    },
    longslide() {
      const far = got => {
        set([], 1.2, 9.3, 0, got);
        T.hold("KeyW ShiftLeft");
        T.step(0.8);
        const x = B.x;
        key("KeyC");
        T.hold("KeyW ShiftLeft KeyC");
        T.step(1.5);
        return [B.x - x, FIGHT.breath];
      };
      const a = far([]), b = far(["longslide"]); // prettier-ignore
      return [b[0] > a[0] + 1.5 && b[1] > 1.9, `in 1.5 s: ${r2(a[0])} m before, ${r2(b[0])} m now, breath ${r2(b[1])}`];
    },
    storm() {
      const [f, g] = set([[0, 6.5, 8.2, PI], [1, 9.5, 8.2, PI]], 5, 8.2, 0, ["storm"]);
      (foeWake(f), foeWake(g));
      key("KeyT");
      T.hold("KeyW");
      let n = 0;
      for (let i = 0; i < 60 && B.x < 10.4; i++) ((n += moveDodge() ? 1 : 0), T.step(1 / 30));
      T.hold();
      const alive = !f.dead && !g.dead;
      key("KeyT");
      T.step(0.2);
      return [alive && f.dead && g.dead && FIGHT.breath < 0.1, `${n} free dodges, nobody falls until time comes back: then both do; breath ${r2(FIGHT.breath)}`];
    },
    brace() {
      set([], 5, 8, 0, ["brace"]);
      T.hold("KeyC");
      T.step(0.5);
      for (let i = 0; i < 4; i++) foeShot(8 + i, 0.8, 8, PI, 7, 0.8);
      T.step(1);
      return [FIGHT.hp === FIGHT.max && FIGHT.breath < 1.9, `four shots from the front: ${FIGHT.hp} marks left, breath ${r2(FIGHT.breath)}`];
    },
    kickoff() {
      set([], 4, 9, 0, ["kickoff"], "maul");
      B.pitch = -0.9;
      fightMouse(2, true);
      T.step(0.35);
      const load = GUN.load.maul, vy = B.vy; // prettier-ignore
      fightMouse(2, true);
      return [B.vy > vy + 2 && GUN.load.maul >= load, `again in the air: up from ${r2(vy)} to ${r2(B.vy)} m/s, rivets ${load} and ${GUN.load.maul}`];
    },
    freight() {
      const [f] = set([[0, 7, 8.2, PI]], 1.5, 8.2, 0, ["freight"]);
      T.hold("KeyW ShiftLeft");
      for (let i = 0; i < 50 && f.hp === f.K.hp; i++) (face(f), T.step(0.1)); // (they may walk away from you first)
      return [f.dead || f.state === "stagger", `ran into: ${f.state}, you at ${r2(B.x)}`];
    },
    meteor() {
      const [f, g] = set([[0, 8.5, 7.4, PI], [1, 9, 9.6, PI]], 4.5, 11.2, 0, ["meteor"]);
      B.yaw = Math.atan2(8.6 - 11.2, 8.6 - 4.5);
      B.pitch = -0.33;
      key("KeyT");
      let top = 0;
      for (let i = 0; i < 80; i++) (T.step(1 / 60), (top = Math.max(top, B.y)));
      return [top > 1.8 && (f.dead || f.state === "stagger") && (g.dead || g.state === "stagger") && GUN.load[GUN.id] === 0 && B.ground, `${r2(top)} m up, lands at ${r2(B.x)}, ${r2(B.z)}: ${f.state}, ${g.state}; the gun is empty`];
    },
    still() {
      const see = got => {
        const [f] = set([[1, 6, 8.2, PI / 2]], 6, 13.4, 0, got);
        T.hold("KeyC");
        let t = 0;
        for (; t < 12 && !f.awake; t += 1 / 30) T.step(1 / 30);
        return t;
      };
      const a = see([]), b = see(["still"]); // prettier-ignore
      return [a < 11 && b >= 11.9, `crouched in the light 5 m in front: seen after ${r2(a)} s; as part of the wall after ${b > 11.8 ? "never" : r2(b)}`];
    },
    big() {
      const [f] = set([[2, 6, 8, 0]], 5, 8, 0, ["big"]);
      T.step(0.1);
      key("KeyE");
      T.step(0.5);
      return [f.state === "held", `the big one: ${f.state}`];
    },
    hop() {
      const [f, g] = set([[0, 6, 8, 0], [1, 9, 8.6, 0]], 5, 8, 0, ["hop"]);
      T.step(0.1);
      key("KeyE");
      T.step(0.4);
      key("KeyE");
      T.step(0.5);
      face(g);
      T.step(0.1);
      key("KeyE");
      T.step(0.5);
      return [f.dead && g.state === "held", `the first is out in a breath, and you hold the next (${g.state})`];
    },
    gone() {
      const [f, g] = set([[0, 6, 8, 0], [1, 1.5, 11, 0]], 5, 8, 0, ["gone"]);
      T.step(0.1);
      key("KeyE");
      T.step(0.4);
      key("KeyE");
      T.step(3.4);
      const [x, z] = [f.p.pos[0], f.p.pos[2]];
      Object.assign(g, { wary: false, seen: 0 });
      bodyPlace(26, 14, 0);
      T.step(0.3);
      personPlace(g.p, x - 3, z, 0);
      T.step(1.5);
      return [f.dead && f.p.hidden && !g.wary, `whoever you choke is swallowed (${f.dead}, ${f.p.hidden}, ${f.vanish}), and one who walks by finds nothing (${g.wary}, ${g.found})`];
    },
    blind() {
      const L = set([[0, 7, 8, PI], [1, 9, 9, PI], [2, 10, 7.4, PI]], 4, 8, 0, ["blind"]);
      for (const f of L) foeWake(f);
      T.step(0.2);
      key("KeyT");
      T.step(0.4);
      const dark = lightAt(6, 1, 8, null), lost = L.every(f => !f.awake); // prettier-ignore
      let t = 0;
      for (; t < 7 && L.some(f => !f.dead) && GREAT.on; t += 1 / 60) {
        if (!GRAB.f && !GRAB.dash) for (const q of L) if (!q.dead) { face(q); break; } // prettier-ignore
        if (GRAB.next || GRAB.can || (GRAB.f && GRAB.in >= 1)) key("KeyE");
        T.step(1 / 60);
      }
      const n = L.filter(f => f.dead).length;
      if (GREAT.on) greatEnd();
      return [dark < 0.1 && lost && n >= 2 && lightAt(6, 1, 8, null) > 0.1, `dark (${r2(dark)}), nobody sees you, ${n} taken in ${r2(t)} s, then the lamps are back`];
    },
    see() {
      const [f] = set([[0, 9, 8, PI]], 4, 8, 0, ["see"], "needle");
      fightMouse(2, true);
      T.step(0.1);
      const g = LIGHTS.g, d = g && g.getImageData(0, 0, LIGHTS.el.width, LIGHTS.el.height).data; // prettier-ignore
      let n = 0;
      if (d) for (let i = 3; i < d.length; i += 4) n += d[i] > 40 ? 1 : 0;
      fightMouse(2, false);
      return [n > 60, `their bones shine through: ${n} points of light`];
    },
    keep() {
      const [f] = set([[0, 9, 8, PI]], 4, 8, 0, ["keep"], "needle");
      f.hp = 0.5;
      face(f);
      fightMouse(2, true);
      T.step(0.6);
      const was = FIGHT.breath;
      shoot();
      const r = [f.dead && FIGHT.breath > was + 0.2 && GUN.load.needle === 1, `breath ${r2(was)}, after the fall ${r2(FIGHT.breath)}`];
      fightMouse(2, false);
      return r;
    },
    chain() {
      const [f, g, h] = set([[0, 9, 8, PI], [1, 9, 11, PI], [3, 6, 11.6, PI]], 4, 8, 0, ["chain"], "needle");
      const hp = [g.hp, h.hp];
      face(f);
      fightMouse(2, true);
      T.step(0.15);
      shoot();
      fightMouse(2, false);
      return [g.hp < hp[0] && h.hp < hp[1], `one shot at the first: the second loses ${r2(hp[0] - g.hp)}, the third ${r2(hp[1] - h.hp)}`];
    },
    fuse() {
      const [f, g] = set([[0, 9, 8, PI], [1, 10, 9.4, PI]], 4, 8, 0, ["fuse"], "needle");
      foeWake(f, false);
      Object.assign(f, { state: "attack", shape: SHAPES.burst, t: 0.3, told: 0, slow: 1, charge: 0.8 });
      const hp = g.hp;
      face(f);
      fightMouse(2, true);
      f.charge = 0.8;
      T.step(0.03);
      f.charge = 0.8;
      shoot();
      fightMouse(2, false);
      return [g.dead || g.hp < hp, `the one beside loses ${r2(hp - g.hp)}`];
    },
    stop() {
      const L = set([[0, 9, 7, PI], [1, 9, 9, PI], [3, 10, 8, PI]], 4, 8, 0, ["stop"]);
      for (const f of L) foeWake(f);
      key("KeyT");
      T.step(0.2);
      const x = L[0].p.x;
      for (const f of L) (face(f), (GUN.rest = 0), T.step(0.05), shoot());
      const w = PACES.world, still = Math.abs(L[0].p.x - x) < 0.1; // prettier-ignore
      T.step(0.5);
      const n = L.filter(f => f.dead).length;
      return [still && n === 3 && FIGHT.hp === FIGHT.max - 1, `${n} fall at once; health ${FIGHT.hp}`];
    },
    giveback() {
      const [f] = set([[0, 10, 8, PI]], 4, 8, 0, ["giveback"], "gate");
      const hp = f.hp;
      for (let i = -1; i < 2; i++) foeShot(6.5, 1.4, 8 + i * 0.3, PI, 5, null);
      shoot();
      const n = FOES.shots.filter(s => s.on && s.mine).length;
      T.step(0.6);
      return [n === 3 && (f.dead || f.hp < hp), `${n} shots fly back, and hit`];
    },
    bowl() {
      // (they are awake and on their feet: up to three goes, for the one who steps aside)
      let hit, n; // prettier-ignore
      for (let go = 0; go < 3 && !(n >= 2 && hit.size === 3); go++) {
        const L = set([[0, 6, 8.2, PI], [1, 7.5, 8.2, PI], [3, 9, 8.2, PI]], 4, 8.2, 0, ["bowl"], "gate");
        hit = new Set();
        moveCharge();
        for (let i = 0; i < 70; i++) (T.step(1 / 60), L.forEach(f => (f.dead || f.state === "stagger") && hit.add(f)));
        n = MOVE.bowled.length;
      }
      return [hit.size === 3 && n >= 2, `${hit.size} in a row go down, ${n} of them run over`];
    },
    plate() {
      const [f] = set([[0, 9, 8.2, PI]], 3, 8.2, 0, ["plate"], "gate");
      foeAway(f);
      moveCharge();
      T.step(1);
      const x = PLATE.x, t = PLATE.t; // prettier-ignore
      let past = 0;
      for (const i of [0, 1, 2]) {
        foeShot(x + 2.5, 1.2, 8.2 + (i - 1) * 0.3, PI, 6, 1.2);
        for (let k = 0; k < 30; k++) (T.step(1 / 60), FOES.shots.some(s => s.on && s.x < x - 0.3) && past++);
      }
      return [t > 4 && !past, `it stands at x ${r2(x)} for ${r2(t)} s more; shots past it: ${past}`];
    },
    knock() {
      // (the crate at 3 to 5.4, 12.4 to 13.9: from its south side, 1.5 m deep)
      const go = got => { const [f] = set([[0, 4.2, 12, PI / 2]], 4.2, 14.4, -PI / 2, got, "gate"); const hp = f.hp; shoot(); T.step(0.3); return [hp - f.hp, f.dead, f.state]; }; // prettier-ignore
      const none = go([]), r = go(["knock"]); // prettier-ignore
      return [none[0] === 0 && (r[0] > 0 || r[1]), `without: ${none}; with it: ${r}`];
    },
    wall() {
      // the crate at 3 to 5.4, 12.4 to 13.9 is 2.3 m high
      const [f] = set([[0, 6.6, 13.2, 0]], 1.8, 13.2, 0, ["wall"]);
      B.pitch = 0;
      key("KeyT");
      T.step(1.2);
      return [B.x > 5.6 && f.dead && FIGHT.hp === FIGHT.max - 1 && WRECK.list.some(m => !m.hidden), `through the crate to x ${r2(B.x)}, y ${r2(B.y)}: whoever was behind it: ${f.state}; health ${FIGHT.hp}`];
    },
    voice() {
      const [f] = set([[0, 6, 8.2, -PI / 2]], 2, 9.3, 0, ["voice"]);
      B.yaw = 0.02;
      key("KeyX");
      T.step(1.5);
      const st = f.state, x = f.lx; // prettier-ignore
      T.step(2);
      return [st === "check" && x > 7, `they go to look (${st}) at x ${r2(x)}, ${r2(f.lz)}, seen ${r2(f.seen)}, ${f.ways}, awake ${f.awake}`];
    },
    feud() {
      const [f, g] = set([[0, 6, 6.6, 0.5], [1, 10.5, 9, PI]], 2.5, 8.2, 0, ["feud"]);
      (foeWake(f), foeWake(g));
      T.step(0.4);
      const hp = f.hp;
      face(f);
      key("KeyX");
      f.state = "stagger";
      f.t = -5;
      FIGHT.mercy = 9;
      let t = 0;
      for (; t < 6.8 && f.hp === hp && !f.dead; t += 1 / 60) T.step(1 / 60);
      return [f.hp < hp, `shot by their own after ${r2(t)} s`];
    },
    dark() {
      set([], 3, 8.4, 0, ["dark"]);
      const was = lightAt(5.6, 1, 8.4, null);
      T.look(5.6, 3.7, 8.4);
      key("KeyX");
      T.step(0.5);
      const now = lightAt(5.6, 1, 8.4, null);
      T.step(16);
      return [now < was * 0.35 && lightAt(5.6, 1, 8.4, null) > was * 0.8, `light on the floor ${r2(was)}, then ${r2(now)}, and later ${r2(lightAt(5.6, 1, 8.4, null))}`];
    },
    swap() {
      const [f] = set([[0, 9, 8.2, PI]], 4, 8.2, 0, ["iron", "swap"]);
      f.hp = 20;
      B.pitch = -0.06;
      key("KeyV");
      T.step(0.4);
      ironKey(false);
      const st = IRON.state, fx = f.p.x; // prettier-ignore
      key("KeyQ");
      T.step(0.05);
      return [st === "stuck" && Math.abs(B.x - fx) < 0.6 && f.p.x < 5, `you at ${r2(B.x)}, they at ${r2(f.p.x)}`];
    },
    mine() {
      const [f, g] = set([[0, 9, 7.4, PI], [1, 9, 9, PI]], 4, 8.2, 0, ["mine"]);
      (foeWake(f), foeWake(g));
      for (let i = 0; i < 5; i++) foeShot(8, 1.2, 7 + i * 0.5, PI, 5, null);
      key("KeyT");
      T.step(1.2);
      const n = FOES.shots.filter(s => s.on && s.ring).length, hp = FIGHT.hp; // prettier-ignore
      B.yaw = 0;
      GUN.rest = 0;
      shoot();
      T.step(0.7);
      return [n >= 12 &&  f.dead && g.dead && hp === FIGHT.max, `${n} circle you; then ${f.state} ${f.hp}, ${g.state} ${g.hp}; health ${FIGHT.hp}, on ${GREAT.on}, gun ${GUN.state}`];
    },
    unload() {
      const [f] = set([[0, 5.4, 8.2, 0]], 4, 8.2, 0, ["unload"]);
      key("KeyX");
      const got = f.empty;
      bodyPlace(9.5, 8.2, PI);
      foeWake(f);
      T.step(4);
      return [got && !FOES.shots.some(s => s.on) && FIGHT.hp === FIGHT.max, "their cell is gone: four seconds of fight, no shot"];
    },
    enough() {
      const [f, g] = set([[0, 9, 7.4, PI], [1, 9, 9, PI]], 4, 8.2, 0, ["enough"]);
      (foeWake(f), foeWake(g));
      f.hp -= 1;
      T.step(0.3);
      key("KeyT");
      T.step(3);
      return [f.yield > 0 && f.p.crouch > 0.4 && !g.dead && FIGHT.hp === FIGHT.max && !FOES.shots.some(s => s.on), `the hurt one kneels, the other holds (${g.state})`];
    },
    steamstep() {
      set([], 4, 8.2, 0, ["steamstep"]);
      const n = STEAM.all.length;
      T.hold("KeyD");
      key("KeyQ");
      T.step(0.3);
      return [STEAM.all.length === n + 1, "a dodge leaves a cloud"];
    },
    hostage() {
      const [f, g] = set([[0, 5, 8, 0], [1, 10.5, 8, PI]], 4, 8, 0, ["hostage"]);
      T.step(0.1);
      key("KeyE");
      foeWake(g);
      T.step(5);
      return [!FOES.shots.some(s => s.on) && f.state === "held" && FIGHT.hp === FIGHT.max, `five seconds, and the other never shoots (${g.state}, ${f.state}, health ${FIGHT.hp}, ${FOES.shots.filter(s => s.on).length} shots, turn ${FOES.turn})`];
    },
    doorfall() {
      const [f, g] = set([[0, 8.4, 8.2, PI], [1, 8.8, 9.6, PI]], 4, 8.2, 0, ["doorfall"], "gate");
      T.hold("KeyW ShiftLeft");
      T.step(0.3);
      key("Space");
      T.step(0.12);
      moveCharge();
      T.step(1);
      return [(f.dead || f.state === "stagger") && (g.dead || g.state === "stagger"), `charged out of the air: ${f.state}, and beside them ${g.state}`];
    },
    ironclock() {
      set([], 4, 14.8, 0, ["iron", "ironclock"]);
      key("KeyV");
      T.step(0.2);
      return [IRON.state !== "" && PACES.world < 0.4, `while it flies time goes at ${r2(PACES.world)}`];
    },
  };
  for (const id in TRY) {
    if (only && !only.includes(id)) continue;
    let r;
    try {
      r = TRY[id]();
    } catch (e) {
      r = [false, "FAULT " + e.message + (e.stack || "").split("\n")[1]];
    }
    out.push([!!r[0], `${id}: ${r[1]}`]);
  }
  return out;
}
// runs in the page: earning, forks, the ledger, undoing, the Talker's in talks
function rules() {
  const out = [], say = (ok, w) => out.push([!!ok, w]); // prettier-ignore
  SKILLED.lent = false;
  LEDGER.facts = { "you.from": "hauler" };
  say(skill("ram") && skillPoints() === 0, "a hauler begins with Boots first, and no spark");
  deed("runner", 7);
  say(skillPoints() === 1 && skillState("airstep") === "yes" && skillState("ghost") === "first", "six hits give a spark; the first tier is open, the third is not");
  skillLearn("airstep");
  SKILLED.relics = 30;
  say(skillState("wallkick") === "shut", "the other side of the fork is shut");
  say(skillState("storm") === "first" && skillState("steamstep") === "bridge", "the great skill and the bridges wait");
  for (const k of ["through", "ghost", "silent", "still", "hop", "drop"]) skillLearn(k);
  say(!SKILLED.got.drop, "a way your past opened has its shut side as well");
  say(skillLearn("steamstep") && skill("steamstep"), "with two of both, the bridge can be learned");
  say(skillStage() === 1 && skillState("storm") === "stage", "eight skills: Known; Storm needs Feared");
  say(skillLearn("iron") === "stage" && skillState("storm") === "yes" && FIGHT.most === 3, "nine: Feared");
  skillLearn("storm");
  say(greatNow() === "storm", "the great skill is on its key");
  QUEST.cells = 20;
  say(!skillUndo("airstep") && skillUndo("steamstep") && QUEST.cells === 14, "what others hang on can't be undone; the bridge can, for 6 cells");
  const kept = JSON.stringify(ledgerOut());
  LEDGER.facts = { "you.from": "thief" };
  say(skillCount() === 1 && skill("fingers") && canDo("steal"), "another game: another body, the thief's");
  ledgerIn(JSON.parse(kept));
  say(skill("storm") && !skill("steamstep") && skillCount() === 9, "and the saved one comes back as it was");
  for (const k of ["skittle", "giveback", "pull", "swap", "hang", "keep", "chain"]) skillLearn(k);
  say(skillStage() === 3 && skillState("wallkick") === "yes", `${skillCount()} skills: Unbound, and what was shut is open`);
  // a talk that misses
  skillsRead({ got: ["again"] });
  mindOf("kesh").pat = 100;
  const a = mindPush("kesh", "duty", { hard: 99 }), p = mindOf("kesh").pat, b = mindPush("kesh", "duty", { hard: 99 }), q = mindOf("kesh").pat; // prettier-ignore
  say(!a && p === 100 && !b && q < 100, `never mind that: the first miss is forgotten (patience ${p}), the second is not (${q})`);
  skillsRead({ got: ["sleeve"] });
  say(mindDid("caught", "kesh").length === 0 && !mindKnows("kesh", "caught") && (mindDid("caught", "kesh"), mindKnows("kesh", "caught")), "up your sleeve: the first time nobody knows, the second time they do");
  skillsRead(null);
  return out;
}
(async () => {
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] }),
    p = await b.newPage({ viewport: { width: 640, height: 360 } });
  let bad = 0;
  p.on("pageerror", e => (bad++, console.log("ERR", e.message)));
  p.on("console", m => m.type() === "error" && (bad++, console.log(m.text().slice(0, 400))));
  await p.addInitScript(() => (window.requestAnimationFrame = () => 0));
  await p.goto("file://" + path.resolve(__dirname, "../index.html") + "#place-arena");
  const L = [...(only ? [] : await p.evaluate(rules)), ...(await p.evaluate(tries, only))];
  for (const [ok, w] of L) (ok || bad++, console.log(ok ? "ok  " : "BAD ", w));
  console.log(bad ? `${bad} wrong` : "all well");
  await b.close();
  process.exit(bad ? 1 : 0);
})();
