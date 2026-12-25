// Every skill tried once in the arena, by a machine: node drift-next/tools/skills.js [--only id,id] [--part 1]   (24-skills.js, 42-tree.js)
const { chromium } = require("playwright");
const path = require("path");
const only = process.argv.includes("--only") ? process.argv[process.argv.indexOf("--only") + 1].split(",") : null;
const part = process.argv.includes("--part") ? +process.argv[process.argv.indexOf("--part") + 1] : 0; // (1, 2, 3: a third of them, to run beside each other)
// runs in the page: a list of [ok, words]
function tries({ only, part }) {
  const T = PLAYTEST, B = BODY, out = [], r2 = v => +v.toFixed(2); // prettier-ignore
  PLAYING = true;
  const set = (foes, x, z, yaw, got = [], gun) => {
    T.hold();
    MOVE.leapHeld = false;
    PLAYWITH.low = false;
    FOES.noWaves = true;
    SKILLED.lent = false;
    got = got.map(g => SKILL_WITH[g] || g);
    SKILLED.got = Object.fromEntries(got.map(g => [g, true]));
    SKILLED.great = got.find(g => SKILL_AT[g].tier === 4) || "";
    SKILLED.off = {};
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
  // one of them, awake and strong, at (x, z), and you at 5 with a weapon; ab: the same thing without and with a skill
  const one = (got, gun, x, z = 8.2) => {
    const L = set([[0, x, z, PI]], 5, 8.2, 0, got, gun);
    for (const f of L) (foeWake(f, false), (f.wait = 99), (f.hp = 50), (f.empty = false), (f.blind = 0), (f.alight = 0));
    if (x < 7)
      (foeBack(L[0], x, z, PI),
        foeWake(L[0], false),
        Object.assign(L[0], { wait: 99, hp: 50, empty: false, blind: 0, alight: 0 }));
    face(L[0]);
    return L;
  };
  const ab = (id, go, ok, words) => {
    const a = go([]), b = go([id]); // prettier-ignore
    return [ok(a, b), words(a, b) + (ok(a, b) ? "" : "  RAW " + JSON.stringify([a, b]))];
  };
  const TRY = {
    airstep() {
      const go = got => (set([], 4, 8.2, 0, got), T.hold("KeyW"), key("Space"), T.step(0.25), key("Space"));
      go([]);
      const none = MOVE.kind;
      go(["airstep"]);
      return [
        none !== "airdodge" && MOVE.kind === "airdodge",
        "a second press in the air dodges; without the skill it does nothing",
      ];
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
      const [f, g] = set(
        [
          [0, 6.5, 8.2, PI],
          [1, 9.5, 8.2, PI],
        ],
        5,
        8.2,
        0,
        ["storm"],
      );
      (foeWake(f), foeWake(g));
      key("KeyT");
      T.hold("KeyW");
      let n = 0;
      for (let i = 0; i < 60 && B.x < 10.4; i++) ((n += moveDodge() ? 1 : 0), T.step(1 / 30));
      T.hold();
      const alive = !f.dead && !g.dead;
      key("KeyT");
      T.step(0.2);
      return [
        alive && f.dead && g.dead && FIGHT.breath < 0.1,
        `${n} free dodges, nobody falls until time comes back: then both do; breath ${r2(FIGHT.breath)}`,
      ];
    },
    brace() {
      set([], 5, 8, 0, ["brace"]);
      T.hold("KeyC");
      T.step(0.5);
      for (let i = 0; i < 4; i++) foeShot(8 + i, 0.8, 8, PI, 7, 0.8);
      T.step(1);
      return [
        FIGHT.hp === FIGHT.max && FIGHT.breath < 1.9,
        `four shots from the front: ${FIGHT.hp} marks left, breath ${r2(FIGHT.breath)}`,
      ];
    },
    kickoff() {
      set([], 4, 9, 0, ["kickoff"], "maul");
      B.pitch = -0.9;
      fightMouse(2, true);
      T.step(0.35);
      const load = GUN.load.maul, vy = B.vy; // prettier-ignore
      fightMouse(2, true);
      return [
        B.vy > vy + 2 && GUN.load.maul >= load,
        `again in the air: up from ${r2(vy)} to ${r2(B.vy)} m/s, rivets ${load} and ${GUN.load.maul}`,
      ];
    },
    freight() {
      const [f] = set([[0, 7, 8.2, PI]], 1.5, 8.2, 0, ["freight"]);
      T.hold("KeyW ShiftLeft");
      for (let i = 0; i < 50 && f.hp === f.K.hp; i++) (face(f), T.step(0.1)); // (they may walk away from you first)
      return [f.dead || f.state === "stagger", `ran into: ${f.state}, you at ${r2(B.x)}`];
    },
    meteor() {
      const [f, g] = set(
        [
          [0, 8.5, 7.4, PI],
          [1, 9, 9.6, PI],
        ],
        4.5,
        11.2,
        0,
        ["meteor"],
      );
      B.yaw = Math.atan2(8.6 - 11.2, 8.6 - 4.5);
      B.pitch = -0.33;
      key("KeyT");
      let top = 0;
      for (let i = 0; i < 80; i++) (T.step(1 / 60), (top = Math.max(top, B.y)));
      return [
        top > 1.8 && (f.dead || f.state === "stagger") && (g.dead || g.state === "stagger") && GUN.load[GUN.id] === 0 && B.ground,
        `${r2(top)} m up, lands at ${r2(B.x)}, ${r2(B.z)}: ${f.state}, ${g.state}; the gun is empty`,
      ];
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
      return [
        a < 11 && b >= 11.9,
        `crouched in the light 5 m in front: seen after ${r2(a)} s; as part of the wall after ${b > 11.8 ? "never" : r2(b)}`,
      ];
    },
    big() {
      const [f] = set([[2, 6, 8, 0]], 5, 8, 0, ["big"]);
      T.step(0.1);
      key("KeyE");
      T.step(0.5);
      return [f.state === "held", `the big one: ${f.state}`];
    },
    hop() {
      const [f, g] = set(
        [
          [0, 6, 8, 0],
          [1, 9, 8.6, 0],
        ],
        5,
        8,
        0,
        ["hop"],
      );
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
      const [f, g] = set(
        [
          [0, 6, 8, 0],
          [1, 1.5, 11, 0],
        ],
        5,
        8,
        0,
        ["gone"],
      );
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
      return [
        f.dead && f.p.hidden && !g.wary,
        `whoever you choke is swallowed (${f.dead}, ${f.p.hidden}, ${f.vanish}), and one who walks by finds nothing (${g.wary}, ${g.found})`,
      ];
    },
    blind() {
      const L = set(
        [
          [0, 7, 8, PI],
          [1, 9, 9, PI],
          [2, 10, 7.4, PI],
        ],
        4,
        8,
        0,
        ["blind"],
      );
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
      return [
        dark < 0.1 && lost && n >= 2 && lightAt(6, 1, 8, null) > 0.1,
        `dark (${r2(dark)}), nobody sees you, ${n} taken in ${r2(t)} s, then the lamps are back`,
      ];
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
      const r = [
        f.dead && FIGHT.breath > was + 0.2 && GUN.load.needle === 1,
        `breath ${r2(was)}, after the fall ${r2(FIGHT.breath)}`,
      ];
      fightMouse(2, false);
      return r;
    },
    chain() {
      const [f, g, h] = set(
        [
          [0, 9, 8, PI],
          [1, 9, 11, PI],
          [3, 6, 11.6, PI],
        ],
        4,
        8,
        0,
        ["chain"],
        "needle",
      );
      const hp = [g.hp, h.hp];
      face(f);
      fightMouse(2, true);
      T.step(0.15);
      shoot();
      fightMouse(2, false);
      return [
        g.hp < hp[0] && h.hp < hp[1],
        `one shot at the first: the second loses ${r2(hp[0] - g.hp)}, the third ${r2(hp[1] - h.hp)}`,
      ];
    },
    fuse() {
      const [f, g] = set(
        [
          [0, 9, 8, PI],
          [1, 10, 9.4, PI],
        ],
        4,
        8,
        0,
        ["fuse"],
        "needle",
      );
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
      const L = set(
        [
          [0, 9, 7, PI],
          [1, 9, 9, PI],
          [3, 10, 8, PI],
        ],
        4,
        8,
        0,
        ["stop"],
      );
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
        const L = set(
          [
            [0, 6, 8.2, PI],
            [1, 7.5, 8.2, PI],
            [3, 9, 8.2, PI],
          ],
          4,
          8.2,
          0,
          ["bowl"],
          "gate",
        );
        hit = new Set();
        const own = L.map(f => f.K);
        for (const f of L) f.K = { ...f.K, pace: 0.01 }; // (nobody steps aside)
        moveCharge();
        for (let i = 0; i < 70; i++) (T.step(1 / 60), L.forEach(f => (f.dead || f.state === "stagger") && hit.add(f)));
        n = MOVE.bowled.length;
        L.forEach((f, i) => (f.K = own[i]));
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
      return [
        B.x > 5.6 && f.dead && FIGHT.hp === FIGHT.max - 1 && WRECK.list.some(m => !m.hidden),
        `through the crate to x ${r2(B.x)}, y ${r2(B.y)}: whoever was behind it: ${f.state}; health ${FIGHT.hp}`,
      ];
    },
    voice() {
      const [f] = set([[0, 6, 8.2, -PI / 2]], 2, 9.3, 0, ["voice"]);
      B.yaw = 0.02;
      key("KeyX");
      T.step(1.5);
      const st = f.state, x = f.lx; // prettier-ignore
      T.step(2);
      return [
        st === "check" && x > 7,
        `they go to look (${st}) at x ${r2(x)}, ${r2(f.lz)}, seen ${r2(f.seen)}, ${f.ways}, awake ${f.awake}`,
      ];
    },
    feud() {
      const [f, g] = set(
        [
          [0, 6, 6.6, 0.5],
          [1, 10.5, 9, PI],
        ],
        2.5,
        8.2,
        0,
        ["feud"],
      );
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
      return [
        now < was * 0.35 && lightAt(5.6, 1, 8.4, null) > was * 0.8,
        `light on the floor ${r2(was)}, then ${r2(now)}, and later ${r2(lightAt(5.6, 1, 8.4, null))}`,
      ];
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
      const [f, g] = set(
        [
          [0, 9, 7.4, PI],
          [1, 9, 9, PI],
        ],
        4,
        8.2,
        0,
        ["mine"],
      );
      (foeWake(f), foeWake(g));
      for (let i = 0; i < 5; i++) foeShot(8, 1.2, 7 + i * 0.5, PI, 5, null);
      key("KeyT");
      T.step(1.2);
      const n = FOES.shots.filter(s => s.on && s.ring).length, hp = FIGHT.hp; // prettier-ignore
      B.yaw = 0;
      GUN.rest = 0;
      shoot();
      T.step(0.7);
      return [
        n >= 12 && f.dead && g.dead && hp === FIGHT.max,
        `${n} circle you; then ${f.state} ${f.hp}, ${g.state} ${g.hp}; health ${FIGHT.hp}, on ${GREAT.on}, gun ${GUN.state}`,
      ];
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
      const [f, g] = set(
        [
          [0, 9, 7.4, PI],
          [1, 9, 9, PI],
        ],
        4,
        8.2,
        0,
        ["enough"],
      );
      (foeWake(f), foeWake(g));
      f.hp -= 1;
      T.step(0.3);
      key("KeyT");
      T.step(3);
      return [
        f.yield > 0 && f.p.crouch > 0.4 && !g.dead && FIGHT.hp === FIGHT.max && !FOES.shots.some(s => s.on),
        `the hurt one kneels, the other holds (${g.state})`,
      ];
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
      const [f, g] = set(
        [
          [0, 5, 8, 0],
          [1, 10.5, 8, PI],
        ],
        4,
        8,
        0,
        ["hostage"],
      );
      T.step(0.1);
      key("KeyE");
      foeWake(g);
      T.step(5);
      return [
        !FOES.shots.some(s => s.on) && f.state === "held" && FIGHT.hp === FIGHT.max,
        `five seconds, and the other never shoots (${g.state}, ${f.state}, health ${FIGHT.hp}, ${FOES.shots.filter(s => s.on).length} shots, turn ${FOES.turn})`,
      ];
    },
    doorfall() {
      const [f, g] = set(
        [
          [0, 8.4, 8.2, PI],
          [1, 8.8, 9.6, PI],
        ],
        4,
        8.2,
        0,
        ["doorfall"],
        "gate",
      );
      T.hold("KeyW ShiftLeft");
      T.step(0.3);
      key("Space");
      T.step(0.12);
      moveCharge();
      T.step(1);
      return [
        (f.dead || f.state === "stagger") && (g.dead || g.state === "stagger"),
        `charged out of the air: ${f.state}, and beside them ${g.state}`,
      ];
    },
    ironclock() {
      set([], 4, 14.8, 0, ["iron", "ironclock"]);
      key("KeyV");
      T.step(0.2);
      return [IRON.state !== "" && PACES.world < 0.4, `while it flies time goes at ${r2(PACES.world)}`];
    },
    // ---- what 61-changes brings ----
    airtwo() {
      const go = got => { set([], 2, 8.2, 0, got); FIGHT.breath = FIGHT.most = 4; T.hold("KeyW"); key("Space"); T.step(0.2); let n = 0; for (let i = 0; i < 8; i++) { const k = MOVE.kind; if (k !== "airdodge" && moveDodge()) n++; T.step(0.05); } return n; }; // prettier-ignore
      const a = go(["airstep"]), b = go(["airstep", "airtwo"]); // prettier-ignore
      return [a === 1 && b === 2, `dodges before you land: ${a}, then ${b}`];
    },
    passcell() {
      const [f] = set([[0, 6.2, 8.2, PI]], 5, 8.2, 0, ["through", "passcell"]);
      foeWake(f);
      T.hold("KeyW");
      T.step(0.02);
      key("KeyQ");
      T.step(0.5);
      return [f.empty === true, `their gun is ${f.empty ? "empty" : "loaded"}`];
    },
    wallrun() {
      const go = got => { set([], 2.6, 14.32, 0, got); T.hold("KeyW ShiftLeft"); T.step(0.25); key("Space"); let air = 0; for (let i = 0; i < 60; i++) (T.step(1 / 30), (air += B.ground ? 0 : 1 / 30)); return [air, B.x]; }; // prettier-ignore
      const a = go([]), b = go(["wallkick", "wallrun"]); // prettier-ignore
      return [b[0] > a[0] + 0.25, `along the crate: ${r2(a[0])} s in the air without it, ${r2(b[0])} s with it`];
    },
    bounce() {
      const [f] = set([[0, 6, 8.2, PI]], 5, 8.2, 0, ["drop", "bounce"]);
      foeWake(f);
      key("Space");
      T.step(0.3);
      moveDrop();
      let up = 0;
      for (let i = 0; i < 30; i++) (T.step(1 / 30), (up = Math.max(up, i > 10 ? B.y : 0)));
      return [up > 0.7, `after the Hammer you go up again, to ${r2(up)} m`];
    },
    aloft() {
      const [f] = set([[0, 9, 8.2, PI]], 4, 8.2, 0, ["hang", "aloft"]);
      foeWake(f);
      key("Space");
      T.step(0.45);
      const was = B.vy;
      foeHurt(f, 99, [1, 0, 0], f.p.chest.p, false, true);
      return [B.vy > 4 && was < 1, `up at ${r2(was)}, and after a kill at ${r2(B.vy)}`];
    },
    runload() {
      const go = got => { set([], 2, 8.2, 0, got); GUN.load.tack = 1; T.hold("KeyW"); T.step(0.3); gunReload(); let t = 0; while (GUN.load.tack < 2 && t < 4) (T.step(1 / 30), (t += 1 / 30)); return t; }; // prettier-ignore
      const a = go([]), b = go(["runload"]); // prettier-ignore
      return [b < a * 0.62, `loaded after ${r2(a)} s, and after ${r2(b)} s`];
    },
    runbrace() {
      const go = got => { set([], 2, 8.2, 0, got, "maul"); T.hold("KeyW ShiftLeft"); T.step(0.5); for (let i = 0; i < 3; i++) foeShot(B.x + 3 + i, 1, B.z, PI, 9, 1); T.step(0.6); return FIGHT.hp; }; // prettier-ignore
      const a = go([]), b = go(["runload", "runbrace"]); // prettier-ignore
      return [a < 5 && b === 5, `running at three shots: health ${a}, then ${b}`];
    },
    silent() {
      const go = got => { set([], 2, 8.2, 0, got); T.hold("KeyC"); T.step(0.5); T.hold("KeyC KeyW ShiftLeft"); T.step(1); return [Math.hypot(B.vx, B.vz), SNEAK.loud, B.low]; }; // prettier-ignore
      const a = go([]), b = go(["silent"]); // prettier-ignore
      return [
        a[0] < 1.1 && b[0] > 1.7 && b[2] > 0.9 && b[1] < 2,
        `crouched, with Shift: ${r2(a[0])} m/s, then ${r2(b[0])} m/s, heard at ${r2(b[1])} m`,
      ];
    },
    creep() {
      set([], 4, 8.2, 0, ["still", "creep"]);
      T.hold("KeyC");
      T.step(1.2);
      T.hold("KeyC KeyW");
      T.step(1.5);
      return [STILL.k === 1 && B.x > 4.8, `you creep to ${r2(B.x)}, and are still part of the wall (${STILL.k})`];
    },
    peek() {
      // the low crate: whatever stands before you; first find one you can look over or past
      const go = got => { const [f] = set([[0, 4.2, 8.4, PI / 2]], 4.2, 14.6, -PI / 2, got); foeWake(f); f.wait = 99; T.hold("KeyC"); T.step(1); gunAim(); return [PEEK.near, PEEK.k, PEEK.x, PEEK.y, EYEP[0]]; }; // prettier-ignore
      const a = go([]), b = go(["peek"]); // prettier-ignore
      set([], 3.3, 14.6, -PI / 2, ["peek"]);
      T.hold("KeyC");
      T.step(1);
      fightHurt(1, null);
      const hp = FIGHT.hp;
      return [
        a[0] && !a[1] && hp === 4.5 && PEEK.k > 0.9 && PEEK.x < -0.3,
        `behind the crate: near ${a[0]}; at its corner you lean ${r2(PEEK.x)} m aside; a hit costs ${5 - hp}; ${b.map(v => +v)}`,
      ];
    },
    front() {
      const go = got => { const [f] = set([[0, 5.1, 8.2, PI]], 4, 8.2, 0, got); foeWake(f); f.wait = 9; T.step(0.1); key("KeyE"); T.step(0.4); return f.state; }; // prettier-ignore
      const a = go([]), b = go(["front"]); // prettier-ignore
      return [a !== "held" && b === "held", `awake and before you: ${a}, then ${b}`];
    },
    vanish() {
      const [f, g] = set([[0, 5, 8.2, 0], [1, 9, 8.2, PI]], 4, 8.2, 0, ["gone", "vanish"]); // prettier-ignore
      T.step(0.05);
      key("KeyE");
      T.step(0.4);
      foeWake(g);
      g.wait = 99;
      key("KeyE");
      T.step(1.7);
      const free = !g.awake && f.dead;
      T.step(2);
      return [free && !g.awake, `one falls, the other ${g.awake ? "still sees you" : "looks for you: " + g.state}`];
    },
    necks() {
      const L = set([[0, 6, 8.2, PI], [1, 9, 7.4, PI], [2, 11, 9, PI]], 3, 8.2, 0, ["necks"]); // prettier-ignore
      for (const f of L) (foeWake(f), (f.wait = 99));
      T.step(0.05);
      key("KeyT");
      for (let i = 0; i < 24 && GREAT.on; i++) {
        const f = L.find(q => !q.dead && q.state !== "held");
        if (f && !GRAB.f && GRAB.dash <= 0) (face(f), T.step(0.04), GRAB.next && key("KeyE"));
        T.step(0.25);
      }
      const n = L.filter(f => f.dead).length;
      GREAT.on && greatEnd();
      return [n === 3 && FIGHT.breath < 0.5, `${n} of three, wide awake; breath afterwards ${r2(FIGHT.breath)}`];
    },
    mark() {
      const [f] = set([[0, 9, 8.2, PI]], 4, 8.2, 0, ["mark"]);
      face(f);
      T.step(0.7);
      const m = f.marked;
      B.yaw = 2;
      T.step(3);
      return [m > 10 && f.marked > 10 && MARKED.n === 1, `marked for ${r2(f.marked)} s more`];
    },
    nowhere() {
      const go = got => { const [f, g] = set([[0, 9, 8.2, 0], [1, 9, 10.4, 0]], 4, 8.2, 0, got, "maul"); face(f); f.hp = 0.1; shoot(); T.step(0.1); fightMouse(0, true); T.step(0.6); fightMouse(0, false); T.step(0.4); return [f.dead, g.awake]; }; // prettier-ignore
      const a = go([]), b = go(["mark", "nowhere"]); // prettier-ignore
      return [a[0] && a[1] && b[0] && !b[1], `one falls; the one beside him wakes: ${a[1]}, then ${b[1]}`];
    },
    pierce() {
      const go = got => { const [f] = set([[0, 4.2, 12, PI / 2]], 4.2, 14.4, -PI / 2, got); face(f); const hp = f.hp; shoot(); T.step(0.2); return hp - f.hp; }; // prettier-ignore
      const a = go([]), b = go(["pierce"]); // prettier-ignore
      return [a === 0 && b > 0, `through the crate: ${r2(a)}, then ${r2(b)}`];
    },
    chain2() {
      const [f, g] = set([[0, 8, 8.2, PI], [1, 10, 9.6, PI]], 4, 8.2, 0, ["chain"]); // prettier-ignore
      f.hp = 0.1;
      const hp = g.hp;
      face(f);
      shoot();
      return [f.dead && g.hp < hp, `the pistol: one falls, and the next loses ${r2(hp - g.hp)}`];
    },
    turn() {
      const [f] = set([[0, 9, 8.2, PI]], 4, 8.2, 0, ["turn"]);
      foeWake(f);
      const s = foeShot(6, 1.2, 8.4, PI, 9, 1.2);
      face(f);
      gunFire(gunNow());
      return [s.mine && s.vx > 0, "their shot goes back"];
    },
    fuse2() {
      const [f, g] = set([[0, 9, 8, PI], [1, 10, 9.4, PI]], 4, 8, 0, ["fuse"]); // prettier-ignore
      foeWake(f, false);
      const hp = g.hp;
      face(f);
      f.charge = 0.8;
      gunFire(gunNow());
      return [g.dead || g.hp < hp, `with the pistol: the one beside loses ${r2(hp - g.hp)}`];
    },
    fear() {
      const [f, g] = set([[0, 7, 8, PI], [1, 9, 9.4, PI]], 4, 8.2, 0, ["fear"]); // prettier-ignore
      (foeWake(f), foeWake(g));
      T.step(0.4);
      g.wait = 0;
      foeHurt(f, 99, [1, 0, 0], f.p.chest.p, false, true);
      return [g.wait > 1.5, `the other waits ${r2(g.wait)} s`];
    },
    bargain() {
      set([], 4, 8.2, 0, ["bargain"]);
      return [dealNew({ trade: { tells: ["a"] }, seed: 0, k: 1 }).k <= 0.35, "their first price is near their last"];
    },
    lastbreath() {
      const go = got => { const [f] = set([[0, 9, 8.2, PI]], 4, 8.2, 0, got); foeWake(f); f.wait = 99; T.step(0.05); fightHurt(9, null); const a = [FIGHT.down > 0, FIGHT.hp]; T.step(2.6); fightHurt(9, null); a.push(FIGHT.down > 0); return a; }; // prettier-ignore
      const a = go([]), b = go(["lastbreath"]); // prettier-ignore
      return [
        a[0] && !b[0] && b[1] === 1 && b[2],
        `a blow that ends you: down ${a[0]}, then ${b[0]} with ${b[1]} left; the second time: ${b[2]}`,
      ];
    },
    adrenaline() {
      set([], 4, 8.2, 0, ["adrenaline"]);
      FIGHT.hp = 1;
      FIGHT.breath = 0;
      FIGHT.calm = 9;
      T.step(0.5);
      return [
        FIGHT.breath > 0.7 && loadPace() === 2,
        `breath after half a second: ${r2(FIGHT.breath)}; loading ${loadPace()} times as fast`,
      ];
    },
    take() {
      const [f] = set([[0, 5.5, 8.2, PI]], 4, 8.2, 0, ["take", "blood"]);
      foeWake(f);
      FIGHT.hp = 2;
      foeHurt(f, 99, [1, 0, 0], f.p.chest.p, false, true);
      const hp = FIGHT.hp;
      fightHurt(1, null);
      const first = FIGHT.hp;
      T.step(0.6);
      fightHurt(1, null);
      return [
        hp === 3 && first === 3 && FIGHT.hp === 2,
        `health 2, then ${hp}; the next hit leaves ${first}, the one after ${FIGHT.hp}`,
      ];
    },
    bandage() {
      set([], 4, 8.2, 0, ["bandage"]);
      FIGHT.hp = 2;
      T.hold("KeyC");
      T.step(3.4);
      return [FIGHT.hp >= 3, `crouched for three seconds: health 2, then ${FIGHT.hp}`];
    },
    secondwind() {
      const [f] = set([[0, 9, 8.2, PI]], 4, 8.2, 0, ["bandage", "secondwind"]);
      foeWake(f);
      FIGHT.hp = 1;
      GUN.load.tack = 0;
      foeLose(f);
      return [
        FIGHT.hp === FIGHT.max && GUN.load.tack === GUNS.tack.load,
        `they lose you: health ${FIGHT.hp}, ${GUN.load.tack} in the gun`,
      ];
    },
    nothing() {
      set([], 4, 8.2, 0, ["nothing"]);
      key("KeyT");
      for (let i = 0; i < 6; i++) (fightHurt(1, null), T.step(0.2));
      const hp = FIGHT.hp;
      T.step(5);
      return [hp === 5 && FIGHT.hp === 1, `six blows: health ${hp}; afterwards ${FIGHT.hp}`];
    },
    // ---- the mixes (62-mixes.js): each with it and without ----
    rain() {
      const go = got => (set([], 4, 8.2, 0, got), key("Space"), T.step(0.2), armFling("limpet", 11, 0.2), ARMS.fly.filter(e => e.on && e.id === "limpet").length); // prettier-ignore
      const no = go([]), yes = go(["rain"]); // prettier-ignore
      set([], 4, 8.2, 0, ["rain"]);
      armFling("limpet", 11, 0.2);
      const floor = ARMS.fly.filter(e => e.on).length;
      return [no === 1 && yes === 3 && floor === 1, `${yes} come down, ${no} without it, ${floor} from the floor`];
    },
    spring() {
      const go = got => {
        const [f] = set([[0, 5, 1.5, PI]], 4, 1.4, 0, got);
        foeWake(f, false);
        const hp = f.hp;
        Object.assign(MOVE, { nx: 1, nz: 0, air: 0.3 });
        B.y = 0.3;
        B.ground = false;
        wallKick();
        T.step(0.4);
        return hp - f.hp;
      };
      const no = go([]), yes = go(["spring"]); // prettier-ignore
      return [no === 0 && yes >= 3, `off the wall into somebody: ${r2(yes)} off them, ${r2(no)} without it`];
    },
    corner() {
      const go = got => {
        const [f] = set([[0, 9, 8, PI]], 4, 8.2, 0, got);
        foeWake(f, false);
        Object.assign(MOVE, { nx: 1, nz: 0 });
        PACES.slow = PACES.rest = 0;
        wallKick();
        return PACES.slow;
      };
      const no = go([]), yes = go(["corner"]); // prettier-ignore
      return [no === 0 && yes > 0.3, `slow for ${r2(yes)} s after the wall`];
    },
    nofloor() {
      const go = got => (set([], 4, 8.2, 0, got), (FIGHT.breath = 0), Object.assign(MOVE, { nx: 1, nz: 0 }), wallKick(), FIGHT.breath); // prettier-ignore
      return [go([]) === 0 && go(["nofloor"]) === 1, "a wall gives a breath back"];
    },
    above() {
      const go = got => {
        const [f, g] = set([[0, 5.6, 8.2, 0], [1, 9, 11, 0]], 5, 8.2, 0, got); // prettier-ignore
        MOVE.air = 0.5;
        mixLand(0.5);
        T.step(0.2);
        return [f.dead, g.awake];
      };
      const no = go([]), yes = go(["above"]); // prettier-ignore
      return [!no[0] && yes[0] && !yes[1], `landed on: ${yes[0]}, the other knows: ${yes[1]}`];
    },
    weight() {
      const go = got => {
        const [f] = set([[0, 6.3, 8.2, PI]], 5, 8.2, 0, got, "maul");
        foeWake(f, false);
        f.wait = 9;
        const seen = [];
        key("Space");
        for (let i = 0; i < 24; i++) (T.step(0.05), seen.push(f.state));
        return seen.includes("stagger") ? "stagger" : f.state;
      };
      const no = go([]), yes = go(["weight"]); // prettier-ignore
      return [no !== "stagger" && yes === "stagger", `a jump with the Maul beside somebody: ${yes}, without it ${no}`];
    },
    takeoff() {
      const go = got => {
        const [f] = set([[0, 6, 8.2, 0]], 5, 8.2, 0, got);
        T.step(0.1);
        key("KeyE");
        T.step(0.9);
        key("Space");
        return [f.dead, B.vy];
      };
      const no = go([]), yes = go(["takeoff"]); // prettier-ignore
      return [!no[0] && yes[0] && yes[1] > 5.5, `they fall, and you go up with ${r2(yes[1])} m/s (${r2(no[1])} without it)`];
    },
    behindyou() {
      const go = got => {
        const [f] = set([[0, 7.5, 8.2, PI]], 5, 8.2, 0, got);
        foeWake(f, false);
        f.wait = 9;
        T.hold("KeyW");
        T.step(0.03);
        key("KeyQ");
        T.hold();
        T.step(0.33);
        bodyPlace(f.p.x - 1.1, f.p.z, 0);
        T.step(0.04);
        key("KeyE");
        return GRAB.f === f;
      };
      return [!go([]) && go(["behindyou"]), "after a dodge you take somebody who looks at you"];
    },
    gift() {
      const go = got => {
        const [f] = set([[0, 6.8, 9.2, PI]], 5, 8.2, 0, got);
        foeWake(f, false);
        T.hold("KeyW");
        T.step(0.03);
        key("KeyQ");
        T.step(0.3);
        return f.blind || 0;
      };
      const yes = go(["gift"]);
      return [!(go([]) > 0) && yes > 2, `blind for another ${r2(yes)} s`];
    },
    riposte() {
      const go = got => {
        const [f] = set([[0, 12, 8.2, PI]], 5, 8.2, 0, got);
        foeWake(f, false);
        f.wait = 9;
        for (let i = 0; i < 5; i++) foeShot(8 + i * 0.3, 1.2, 7 + i * 0.6, -1, 0, null);
        MIX.late = 2;
        shoot();
        return FOES.shots.filter(s => s.on && s.mine).length;
      };
      const no = go([]), yes = go(["riposte"]); // prettier-ignore
      return [no === 0 && yes >= 4, `${yes} of 5 shots go home`];
    },
    airturn() {
      const go = got => {
        const [f] = set([[0, 12, 8.2, PI]], 5, 8.2, 0, ["airstep", ...got]);
        foeWake(f, false);
        f.wait = 9;
        key("Space");
        T.step(0.25);
        for (let i = 0; i < 4; i++) foeShot(7.4 + i * 0.3, 1.4, 8.2, -1, 0, null);
        key("Space");
        return FOES.shots.filter(s => s.on && s.mine).length;
      };
      const no = go([]), yes = go(["airturn"]); // prettier-ignore
      return [no === 0 && yes >= 3, `${yes} of 4 shots turn round`];
    },
    under() {
      const go = got => {
        const [f] = set([[0, 9, 8.2, PI]], 4, 8.2, 0, got);
        foeWake(f, false);
        f.wait = 9;
        f.hp = f.K.hp = 30;
        MOVE.kind = "slide";
        FIRED.on = true;
        deedBy("gun", () => foeHurt(f, 1, D, [9, 1, 8.2], false))();
        FIRED.on = false;
        return f.state;
      };
      const D = [1, 0, 0], no = go([]), yes = go(["under"]); // prettier-ignore
      return [no !== "stagger" && yes === "stagger", `shot from a slide: ${yes}, without it ${no}`];
    },
    trail() {
      const go = got => {
        set([], 2, 9.3, 0, got);
        const n = STEAM.all.length;
        T.hold("KeyW ShiftLeft");
        T.step(0.8);
        key("KeyC");
        T.step(0.1);
        return STEAM.all.length - n;
      };
      return [go([]) === 0 && go(["trail"]) === 1, "a cloud where the slide began"];
    },
    outofsteam() {
      const go = got => {
        const [f] = set([[0, 6.2, 9.3, PI]], 4, 9.3, 0, got);
        foeWake(f, false);
        STEAM.all.push({ at: [5, 0.1, 9.3], r: 2.5, thick: 1, life: 5, seed: 1, lit: [] });
        T.hold("KeyW ShiftLeft");
        T.step(0.9);
        return f.dead;
      };
      return [!go([]) && [1, 2, 3].some(() => go(["outofsteam"])), "run into out of a cloud: they stay down"];
    },
    headcount() {
      const go = (got, awake) => {
        const L = set([[0, 9, 8.2, 0], [1, 12, 5, 0], [3, 16, 9, 0]], 4, 8.2, 0, got); // prettier-ignore
        if (awake) foeWake(L[1], false);
        key("KeyX");
        const at = L.filter(f => f.marked === Infinity).length;
        T.step(20);
        LIGHTS.was = false;
        return [at, L.filter(f => f.dead || f.marked === Infinity).length, MARKED.n > 0, L.some(f => f.awake) && !awake];
      };
      const no = go([]), yes = go(["headcount"]), late = go(["headcount"], true); // prettier-ignore
      return [
        !no[0] && yes[0] === 3 && yes[1] === 3 && yes[2] && !late[0],
        `one press: ${yes[0]} counted, after 20 s still ${yes[1]}; when one knows you are there ${late[0]}; without it ${no[0]}`,
      ];
    },
    bowling() {
      const go = got => {
        const [f, g] = set([[0, 6, 8.2, PI], [1, 7, 9.2, PI]], 5, 8.2, 0, got); // prettier-ignore
        (foeWake(f, false), foeWake(g, false));
        foeHurt(f, 99, [1, 0, 0], [6, 1.2, 8.2], false);
        return g.state;
      };
      const no = go([]), yes = go(["bowling"]); // prettier-ignore
      return [no !== "stagger" && yes === "stagger", `who stands next to it: ${yes}, without it ${no}`];
    },
    loud() {
      const go = got => {
        const [f] = set([[0, 8, 11, PI]], 5, 8.2, 0, got, "maul");
        foeWake(f, false);
        f.charge = 0.5;
        f.wait = 0.1;
        gunFire(gunNow());
        return f.charge;
      };
      return [go([]) > 0.4 && go(["loud"]) === 0, "a heavy shot close by: they lose what they aimed at"];
    },
    hush() {
      const go = got => {
        const [f] = set([[0, 8, 8.2, 0]], 5, 8.2, 0, got);
        f.hp = f.K.hp;
        deedBy("throw", () => foeHurt(f, 0.5, [1, 0, 0], [8, 1.2, 8.2], false))();
        return f.dead;
      };
      return [!go([]) && go(["hush"]), "thrown at somebody who doesn't know: out at once"];
    },
    echoes() {
      const go = got => {
        const [f] = set([[0, 6, 12, PI / 2]], 4, 8.2, 0, got);
        noiseMake(B.x, B.z, 12);
        return Math.hypot(f.lx - B.x, f.lz - B.z);
      };
      const no = go([]), yes = go(["echoes"]); // prettier-ignore
      return [no < 0.1 && yes > 3, `they hear you ${r2(yes)} m from where you are`];
    },
    belong() {
      const go = got => {
        const [f] = set([[0, 9.5, 8.2, PI]], 4, 8.2, 0, got);
        let t = 0;
        for (; t < 12 && !f.awake; t += 0.1) T.step(0.1);
        return t;
      };
      const no = go([]), yes = go(["belong"]); // prettier-ignore
      return [yes > no * 2, `seen after ${r2(yes)} s, without it ${r2(no)} s`];
    },
    waitforit() {
      const go = got => {
        const [f] = set([[0, 9, 8, PI]], 5, 8.2, 0, got);
        foeWake(f, false);
        MIX.cover = 1.5;
        PACES.slow = 0;
        shoot();
        return PACES.slow;
      };
      return [go([]) === 0 && go(["waitforit"]) > 0.3, "the first shot from behind something: all goes slow"];
    },
    loot() {
      const go = got => {
        const [f] = set([[0, 6, 8.2, 0]], 5, 8.2, 0, got, "tack");
        f.K = { ...f.K, gun: true };
        T.step(0.1);
        key("KeyE");
        T.step(0.9);
        GUN.load.tack = 1;
        gunFire(gunNow());
        gunFire(gunNow());
        return [GUN.load.tack, GRAB.f === f];
      };
      const no = go([]), yes = go(["loot"]); // prettier-ignore
      return [no[0] <= 0 && yes[0] === 1 && yes[1], `rounds left: ${yes[0]}, without it ${no[0]}`];
    },
    bang() {
      const go = got => {
        const [f, g] = set([[0, 6, 8.2, 0], [1, 9, 9.5, PI]], 5, 8.2, 0, got); // prettier-ignore
        T.step(0.1);
        key("KeyE");
        T.step(0.95);
        foeWake(g, false);
        grabThrow();
        return [f.dead, g.blind || 0];
      };
      const no = go([]), yes = go(["bang"]); // prettier-ignore
      return [yes[0] && !(no[1] > 0) && yes[1] > 2, `thrown among them: blind for ${r2(yes[1])} s`];
    },
    rested() {
      const go = got => {
        set([[0, 6, 8.2, 0]], 5, 8.2, 0, got);
        T.step(0.1);
        FIGHT.hp = 2;
        key("KeyE");
        T.step(0.4);
        key("KeyE");
        T.step(2.5);
        return FIGHT.hp;
      };
      const no = go([]), yes = go(["rested"]); // prettier-ignore
      return [yes === no + 1, `health ${no} without it, ${yes} with it`];
    },
    nothingleft() {
      const go = got => (set([], 4, 8.2, 0, got), (FIGHT.hp = 1), (FIGHT.breath = 1), key("KeyQ"), [MOVE.kind, FIGHT.breath]);
      const no = go([]), yes = go(["nothingleft"]); // prettier-ignore
      return [no[1] === 0 && yes[0] === "dodge" && yes[1] === 1, "a dodge on your last mark costs nothing"];
    },
    lastround() {
      const go = got => {
        const L = set([[0, 8, 8.2, PI], [1, 11, 8.2, PI]], 5, 8.2, 0, got, "tack"); // prettier-ignore
        for (const f of L) (foeWake(f, false), (f.wait = 9), (f.hp = 20));
        face(L[0]);
        GUN.load.tack = 1;
        gunFire(gunNow());
        return L.map(f => 20 - f.hp);
      };
      const no = go([]), yes = go(["lastround"]); // prettier-ignore
      return [yes[0] > no[0] * 2.5 && no[1] === 0 && yes[1] > 0, `the first loses ${r2(yes[0])}, the one behind ${r2(yes[1])}; without it ${r2(no[0])}, ${r2(no[1])}`]; // prettier-ignore
    },
    playdead() {
      const go = got => {
        const [f] = set([[0, 14, 8.2, PI]], 4, 8.2, 0, got);
        foeWake(f, false);
        f.wait = 99;
        FIGHT.hp = 1;
        FIGHT.mercy = 9;
        T.hold("KeyC");
        T.step(1.9);
        const lost = !f.awake;
        T.hold();
        return [lost, FIGHT.hp];
      };
      return [!go([])[0] && go(["playdead"])[0], "crouched and still on the last mark: they look away"];
    },
    steamheal() {
      const go = got => {
        set([], 5, 8.2, 0, got);
        FIGHT.hp = 2;
        STEAM.all.push({ at: [5, 0.1, 8.2], r: 2.5, thick: 1, life: 6, seed: 1, lit: [] });
        T.step(2.4);
        return FIGHT.hp;
      };
      return [go([]) === 2 && go(["steamheal"]) === 3, "in a cloud, unseen: a mark comes back"];
    },
    wrongway() {
      const go = got => {
        const [f] = set([[0, 9, 9, PI]], 5, 8.2, 0, got);
        foeWake(f, false);
        foeLose(f);
        return Math.hypot(f.lx - B.x, f.lz - B.z);
      };
      const no = go([]), yes = go(["wrongway"]); // prettier-ignore
      return [no < 1 && yes > 5, `they look ${r2(yes)} m from you, without it ${r2(no)} m`];
    },
    samebody() {
      const go = got => {
        set([], 5, 8, 0, got);
        placeStart("lane");
        T.step(0.1);
        helmSit(true);
        spFightStart("first");
        HELM.away = null;
        Object.assign(HELM, { dashT: -1, dashWait: 0, en: 100, dead: 0 });
        const S = SPACE.ship.at;
        spShotNew(S[0] + 12, S[1], S[2], -1, 0, 0, 60, 0.6, SP_HEAVY, false);
        for (const s of SPSHOTS) if (s.on) s.white = 1;
        const late = helmLate();
        helmDash();
        return [late, HELM.en];
      };
      const no = go([]), yes = go(["samebody"]); // prettier-ignore
      return [yes[0] && no[1] < 100 && yes[1] === 100, `a late dash leaves her ${yes[1]} of 100, without it ${no[1]}`];
    },
    drinks() {
      const go = got => {
        set([], 5, 8, 0, got);
        placeStart("lane");
        T.step(0.1);
        helmSit(true);
        spFightStart("first");
        Object.assign(HELM, { charge: 0, plates: 3, dead: 0 });
        for (let i = 0; i < 12; i++) helmCharge();
        return HELM.plates;
      };
      return [go([]) === 3 && go(["drinks"]) === 4, "full coils close one plate"];
    },
    deadship() {
      SKILLED.got = { deadship: true };
      placeStart("lane");
      T.step(0.1);
      helmSit(true);
      spFightStart("first");
      HELM.away = null;
      Object.assign(RAIDERS[0], { on: true, x: SPACE.ship.at[0] + 90, y: SPACE.ship.at[1], z: SPACE.ship.at[2] });
      HELM.near = RAIDERS[0];
      const S = SPACE.ship;
      let n = 0;
      for (let i = 0; i < 6; i++) if (spShotNew(S.at[0] + 40 + i * 4, S.at[1], S.at[2], -1, 0, 0, 60, 0.6, SP_HEAVY, false)) n++;
      HELM.darkRest = 0;
      helmDead();
      for (let i = 0; i < 30; i++) (pilotTick(1 / 30), 0);
      const hang = SPSHOTS.filter(s => s.on && s.dark).length;
      for (let i = 0; i < 120; i++) pilotTick(1 / 30);
      return [
        n === 6 && hang >= 6 && SPSHOTS.some(s => s.on && s.mine && s.seek) && HELM.driftT > 0,
        `${hang} shots hang in the dark, then ${SPSHOTS.filter(s => s.on && s.mine).length} go home`,
      ];
    },
    // ---- the weapons (24c, 63): each without and with its skill ----
    tackTwo: () =>
      ab(
        "tackTwo",
        got => {
          const [f] = one(got, "tack", 10);
          shoot();
          T.step(0.3);
          return [r2(50 - f.hp), GUN.load.tack];
        },
        (a, b) => b[0] > a[0] * 1.6 && b[1] === a[1],
        (a, b) => `one pull hurts ${a[0]}, now ${b[0]}; rounds left ${a[1]} and ${b[1]}`,
      ),
    tackIn: () =>
      ab(
        "tackIn",
        got => {
          one(got, "maul", 10);
          GUN.load.tack = 1;
          gunTake("tack");
          let t = 0;
          while (t < 1 && !(GUN.id === "tack" && GUN.state === "ready")) (T.step(1 / 60), (t += 1 / 60));
          return [r2(t), GUN.load.tack];
        },
        (a, b) => b[0] < a[0] - 0.05 && a[1] === 1 && b[1] === 8,
        (a, b) => `ready after ${a[0]} s with ${a[1]}, now ${b[0]} s with ${b[1]}`,
      ),
    tackHead: () =>
      ab(
        "tackHead",
        got => {
          const [f] = one(got, "tack", 8);
          GUN.load.tack = 5;
          foeHurt(f, 1, [1, 0, 0], [f.p.x, 1.6, f.p.z], true);
          return GUN.load.tack;
        },
        (a, b) => a === 5 && b === 6,
        (a, b) => `after a head: ${a} rounds, now ${b}`,
      ),
    maulCalm: () =>
      ab(
        "maulCalm",
        got => {
          one(got, "maul", 11);
          B.pitch = 0;
          T.hold("KeyD");
          let most = 0;
          fightMouse(0, true);
          for (let i = 0; i < 40; i++) (T.step(1 / 40), (most = Math.max(most, GUN.back)));
          fightMouse(0, false);
          return most;
        },
        (a, b) => b < a * 0.35,
        (a, b) => `the kick while you walk: ${(a * 100).toFixed(1)} cm, now ${(b * 100).toFixed(1)}`,
      ),
    maulSpin: () =>
      ab(
        "maulSpin",
        got => {
          one(got, "maul", 11);
          GUN.spin = 0;
          const n = GUN.load.maul;
          let t = 0;
          fightMouse(0, true);
          while (t < 1 && GUN.load.maul === n) (T.step(1 / 60), (t += 1 / 60));
          fightMouse(0, false);
          return r2(t);
        },
        (a, b) => b < 0.06 && a > 0.2,
        (a, b) => `first shot after ${a} s, now ${b}`,
      ),
    maulNail: () =>
      ab(
        "maulNail",
        got => {
          const [f] = one(got, "maul", 9);
          f.wait = 0.1;
          f.K.poise > 9 || (f.hurt = -99);
          for (let i = 0; i < 6; i++) foeHurt(f, 0.1, [1, 0, 0], [f.p.x, 1.2, f.p.z], false);
          return f.wait;
        },
        (a, b) => b > 1.8 && b > a,
        (a, b) => `six hits: they do nothing for ${r2(a)} s, now ${r2(b)}`,
      ),
    gateOne: () =>
      ab(
        "gateOne",
        got => {
          const [f] = one(got, "gate", 7);
          GUN.load.gate = 1;
          f.hp = 1;
          foeHurt(f, 5, [1, 0, 0], [f.p.x, 1.2, f.p.z], false);
          return f.dead ? GUN.load.gate : -1;
        },
        (a, b) => a === 1 && b === 2,
        (a, b) => `somebody down: ${a} load, now ${b}`,
      ),
    gateWide: () =>
      ab(
        "gateWide",
        got => {
          const [f] = one(got, "gate", 8);
          shoot();
          return r2(Math.hypot(f.kickX || 0, f.kickZ || 0));
        },
        (a, b) => b > 3.5 && b > a * 1.5,
        (a, b) => `close by they are thrown at ${a} m/s, now ${b}`,
      ),
    gateJump: () =>
      ab(
        "gateJump",
        got => {
          one(got, "gate", 11);
          B.pitch = -1.3;
          shoot();
          let y = 0;
          for (let i = 0; i < 40; i++) (T.step(1 / 40), (y = Math.max(y, B.y)));
          return y;
        },
        (a, b) => b > a + 0.9,
        (a, b) => `a shot at your feet lifts you ${r2(a)} m, now ${r2(b)}`,
      ),
    needleHold: () =>
      ab(
        "needleHold",
        got => {
          one(got, "needle", 11);
          breathHold(true);
          let t = 0;
          while (t < 15 && GUN.held) (T.step(0.05), (t += 0.05));
          return r2(t);
        },
        (a, b) => b > a * 1.7,
        (a, b) => `you hold it ${a} s, now ${b}`,
      ),
    needleLow: () =>
      ab(
        "needleLow",
        got => {
          one(got, "needle", 11);
          T.hold("KeyC");
          T.step(0.5);
          shoot();
          let t = 0;
          while (t < 6 && GUN.load.needle < 1) (T.step(0.05), (t += 0.05));
          return r2(t);
        },
        (a, b) => b < a * 0.7,
        (a, b) => `crouched, the next one after ${a} s, now ${b}`,
      ),
    needleWall: () =>
      ab(
        "needleWall",
        got => {
          const [f] = one(got, "needle", 14);
          const ray = useRay;
          useRay = (o, d, l) => (o === EYEP ? Math.min(l, 3) : l - 3.5); // (half a metre of wall, at three metres)
          shoot();
          useRay = ray;
          return r2(50 - f.hp);
        },
        (a, b) => a === 0 && b >= 4,
        (a, b) => `behind a wall: hurt ${a}, now ${b}`,
      ),
    skipMore: () =>
      ab(
        "skipMore",
        got => (one(got, "skip", 11), GUNS.skip.jumps),
        (a, b) => b > a + 2,
        (a, b) => `off ${a} walls, now ${b}`,
      ),
    skipFind: () =>
      ab(
        "skipFind",
        got => {
          one(got, "skip", 11, 11);
          const d = [0, 0, -1];
          skipTurn([5, 1.2, 8.2], d);
          return r2(d[0]);
        },
        (a, b) => a === 0 && b > 0.7,
        (a, b) => `off a wall it goes ${a} towards them, now ${b}`,
      ),
    hushFast: () =>
      ab(
        "hushFast",
        got => {
          const [f] = one(got, "hush", 11);
          f.awake = false;
          let t = 0;
          while (t < 4 && GUN.load.hush > 0) ((fightMouse(0, true), fightMouse(0, false)), T.step(1 / 30), (t += 1 / 30));
          return r2(t);
        },
        (a, b) => b < a * 0.75,
        (a, b) => `three bolts in ${a} s, now ${b}`,
      ),
    hushSoft: () =>
      ab(
        "hushSoft",
        got => {
          const [f] = one(got, "hush", 9);
          f.awake = false;
          f.found = false;
          f.hp = 0.5;
          foeHurt(f, 3, [1, 0, 0], [f.p.x, 1.2, f.p.z], false);
          return f.dead && !!f.found;
        },
        (a, b) => !a && b,
        () => "nobody stops at who lies there",
      ),
    lobRide: () =>
      ab(
        "lobRide",
        got => {
          one(got, "lob", 11);
          FIGHT.breath = 0.5;
          armBurst(B.x, 0.1, B.z, 2.5, 3.2, 9);
          return [r2(B.vy), r2(FIGHT.breath)];
        },
        (a, b) => b[0] > a[0] * 1.2 && b[1] === r2(FIGHT.most),
        (a, b) => `up at ${a[0]} m/s with ${a[1]} breath, now ${b[0]} with ${b[1]}`,
      ),
    lobThree: () =>
      ab(
        "lobThree",
        got => {
          const [f] = one(got, "lob", 11);
          armBurst(8.6, 0.4, 8.2, 2.5, 3.2, 9);
          const n = GRIPS.later.length;
          T.step(0.6);
          return [n, r2(50 - f.hp), GRIPS.later.length];
        },
        (a, b) => a[0] === 0 && b[0] === 3 && b[2] === 0,
        (a, b) => `${b[0]} small ones after it; hurt ${a[1]}, now ${b[1]}`,
      ),
    gyreKeep: () =>
      ab(
        "gyreKeep",
        got => {
          one(got, "gyre", 11);
          GUN.load.gyre = 30;
          T.step(2);
          return r2(GUN.load.gyre);
        },
        (a, b) => a < 25 && b === 30,
        (a, b) => `standing two seconds: ${a} left, now ${b}`,
      ),
    gyreShock: () =>
      ab(
        "gyreShock",
        got => {
          const [f] = one(got, "gyre", 12, 10.4);
          GUN.load.gyre = 40;
          B.yaw = 0;
          let hit = false;
          fightMouse(2, true);
          fightMouse(2, false);
          for (let i = 0; i < 60; i++)
            (T.step(1 / 60), (hit ||= f.state === "stagger"), f.p.x - B.x < 1.2 && (f.p.x = B.x + 1.8));
          return [hit, r2(B.x)];
        },
        (a, b) => !a[0] && b[0],
        (a, b) => `who stands beside where the rush ends goes over (you came to ${b[1]})`,
      ),
    tieFly: () =>
      ab(
        "tieFly",
        got => {
          one(got, "tie", 14, 11);
          B.yaw = 0;
          ARMS.tie = { a: { f: null, at: [12, 2.4, 8.2] }, b: null, t: 0 };
          armTiePull();
          let x = B.x;
          for (let i = 0; i < 40; i++) (T.step(1 / 40), (x = Math.max(x, B.x)));
          return r2(x);
        },
        (a, b) => a < 5.3 && b > 8.5,
        (a, b) => `the line pulls you from 5 to ${a}, now to ${b}`,
      ),
    tieGun: () =>
      ab(
        "tieGun",
        got => {
          const [f] = one(got, "tie", 9);
          ARMS.tie = { a: { f, at: [9, 1.2, 8.2] }, b: null, t: 0 };
          armTiePull();
          return !!f.empty;
        },
        (a, b) => !a && b,
        () => "their cell is out",
      ),
    raspCalm: () =>
      ab(
        "raspCalm",
        got => {
          one(got, "rasp", 11);
          GUN.ads = true;
          T.step(0.4);
          const p = B.pitch;
          fightMouse(0, true);
          T.step(1);
          fightMouse(0, false);
          GUN.ads = false;
          return B.pitch - p;
        },
        (a, b) => a > 0.03 && Math.abs(b) < 0.005,
        (a, b) => `a second of fire climbs ${r2(a)}, now ${r2(b)}`,
      ),
    raspGlow: () =>
      ab(
        "raspGlow",
        got => {
          const [f] = one(got, "rasp", 7);
          GUN.load.rasp = 5;
          fightMouse(0, true);
          T.step(0.3);
          fightMouse(0, false);
          return f.alight > 0;
        },
        (a, b) => !a && b,
        () => "the last rounds set them alight",
      ),
    torchWind: () =>
      ab(
        "torchWind",
        got => {
          one(got, "torch", 14, 11);
          B.yaw = B.pitch = 0;
          fightMouse(0, true);
          T.step(0.5);
          FIGHT.hp = FIGHT.max;
          for (let i = 0; i < 5; i++) foeShot(12, 1.5, 8.2, PI, 9);
          T.step(0.9);
          const n = FIGHT.max - FIGHT.hp;
          fightMouse(0, false);
          return n;
        },
        (a, b) => a > 0 && b === 0,
        (a, b) => `five shots while it burns: hit ${a} times, now ${b}`,
      ),
    torchLeap: () =>
      ab(
        "torchLeap",
        got => {
          const [f, g] = set([[0, 9, 8.2, PI], [1, 9.8, 9.2, PI]], 5, 8.2, 0, got, "torch"); // prettier-ignore
          for (const q of [f, g]) (foeWake(q, false), (q.wait = 9), (q.hp = 50));
          fireOn(f, 3);
          T.step(0.7);
          return g.alight > 0;
        },
        (a, b) => !a && b,
        () => "it goes over to who stands beside them",
      ),
    arcDead: () =>
      ab(
        "arcDead",
        got => {
          const [f] = one(got, "arc", 8);
          f.wait = 0.1;
          f.charge = 0.5;
          foeHurt(f, 0.1, [1, 0, 0], [8, 1.2, 8.2], false, true);
          return [f.charge, r2(f.wait)];
        },
        (a, b) => a[0] > 0.4 && b[0] === 0 && b[1] >= 2,
        (a, b) => `they aim on (${a[0]}); now they stop for ${b[1]} s`,
      ),
    arcBack: () =>
      ab(
        "arcBack",
        got => {
          const L = set([[0, 9, 8.2, PI], [1, 10.5, 9.2, PI], [2, 11.5, 7.6, PI]], 5, 8.2, 0, got, "arc"); // prettier-ignore
          for (const q of L) (foeWake(q, false), (q.wait = 9), (q.hp = 50));
          face(L[0]);
          const n = GUN.load.arc;
          shoot();
          return [ARMS.leapt, n - GUN.load.arc];
        },
        (a, b) => a[0] > 2 && a[1] === 1 && b[1] === 0,
        (a, b) => `it leaps to ${b[0]}: costs ${a[1]}, now ${b[1]}`,
      ),
    echoEar: () =>
      ab(
        "echoEar",
        got => {
          one(got, "echo", 14, 11);
          GUN.load.echo = 0;
          for (let i = 0; i < 3; i++) foeShot(9 + i * 0.5, 1.4, 10, PI, 9);
          T.step(1.2);
          return Math.floor(GUN.load.echo);
        },
        (a, b) => b > a && b >= 3,
        (a, b) => `three shots pass at 1.8 m: it holds ${a}, now ${b}`,
      ),
    echoSlow: () =>
      ab(
        "echoSlow",
        got => {
          one(got, "echo", 11);
          GUN.load.echo = 5;
          PACES.slow = 0;
          armEchoAll();
          T.step(0.02);
          return r2(PACES.slow);
        },
        (a, b) => b > a,
        (a, b) => `slow for ${a}, now ${b}`,
      ),
    swapSick: () =>
      ab(
        "swapSick",
        got => {
          const [f] = one(got, "swap", 10);
          shoot();
          return [r2(B.x), r2(f.blind || 0)];
        },
        (a, b) => b[0] > 9 && a[1] === 0 && b[1] > 2,
        (a, b) => `you stand at ${b[0]}; they are blind for ${b[1]} s`,
      ),
    swapFree: () =>
      ab(
        "swapFree",
        got => {
          const [f] = one(got, "swap", 10);
          const n = GUN.load.swap;
          shoot();
          f.hp = 0.5;
          deedBy("hand", () => foeHurt(f, 9, [1, 0, 0], [f.p.x, 1.2, f.p.z], false))();
          return n - GUN.load.swap;
        },
        (a, b) => a === 1 && b === 0,
        (a, b) => `the change costs ${a} shot, now ${b}`,
      ),
    stillRest: () =>
      ab(
        "stillRest",
        got => {
          one(got, "still", 11);
          ARMS.zones.push({ x: B.x, y: 1, z: B.z, r: 2.6, t: 6, age: 0 });
          FIGHT.breath = 0.2;
          T.step(0.05);
          return r2(FIGHT.breath);
        },
        (a, b) => a < 1 && b === r2(FIGHT.most),
        (a, b) => `breath ${a}, now ${b}`,
      ),
    stillThrow: () =>
      ab(
        "stillThrow",
        got => {
          const [f] = one(got, "still", 9);
          ARMS.zones.push({ x: 9, y: 1.2, z: 8.2, r: 2.6, t: 6, age: 0 });
          armLetGo();
          return [r2(50 - f.hp), r2(f.kickX || 0)];
        },
        (a, b) => a[0] === 0 && b[0] > 0 && b[1] > 4,
        (a, b) => `they fly at ${b[1]} m/s and are hurt ${b[0]}`,
      ),
    knifeBack: () =>
      ab(
        "knifeBack",
        got => {
          one(got, "knife", 14, 11);
          B.yaw = 0;
          armKnifeThrow();
          T.step(0.35);
          const gone = GUN.load.knife;
          T.step(2);
          return [gone, GUN.load.knife];
        },
        (a, b) => a[0] === 0 && a[1] === 0 && b[0] === 0 && b[1] === 1,
        () => "thrown; two seconds later it is back in your hand",
      ),
    knifeReel: () =>
      ab(
        "knifeReel",
        got => {
          const L = set([[0, 6, 8.2, PI], [1, 7.5, 10.2, PI], [2, 8, 12, PI]], 5, 8.2, 0, got, "knife"); // prettier-ignore
          [[6, 8.2], [7.5, 10.2], [8, 12]].forEach(([x, z], i) => (foeBack(L[i], x, z, PI), foeWake(L[i], false), (L[i].wait = 99))); // prettier-ignore
          foeStagger(L[0], [1, 0, 0], 0);
          face(L[0]);
          shoot();
          T.step(0.4);
          return [L[0].dead, L[1].state === "stagger", L[2].state === "stagger"];
        },
        (a, b) => a[0] && !a[1] && b[0] && b[1] && !b[2],
        () => "who reeled is down, and the nearest one reels; the third does not",
      ),
    batonJump: () =>
      ab(
        "batonJump",
        got => {
          const [f, g] = set([[0, 6.2, 8.2, PI], [1, 7.8, 9.4, PI]], 5, 8.2, 0, got, "baton"); // prettier-ignore
          for (const q of [f, g])
            (foeBack(q, q === f ? 6.2 : 7.8, q === f ? 8.2 : 9.4, PI), foeWake(q, false), (q.wait = 9), (q.hp = 50));
          shoot();
          let hit = false;
          for (let i = 0; i < 20; i++) (T.step(1 / 40), (hit ||= g.state === "stagger"));
          return [r2(50 - f.hp), hit];
        },
        (a, b) => a[0] > 0 && !a[1] && b[1],
        (a, b) => `one is hurt ${b[0]}, and who stands near reels`,
      ),
    batonLong: () =>
      ab(
        "batonLong",
        got => {
          one(got, "baton", 11);
          armGuard("baton", 0.32);
          return r2(ARMS.guard.t);
        },
        (a, b) => b > a * 2,
        (a, b) => `held up ${a} s, now ${b}`,
      ),
    hammerRound: () =>
      ab(
        "hammerRound",
        got => {
          const [f] = one(got, "hammer", 3.6);
          B.yaw = 0;
          shoot();
          T.step(0.9);
          return r2(50 - f.hp);
        },
        (a, b) => a === 0 && b > 2,
        (a, b) => `who stands behind you: hurt ${a}, now ${b}`,
      ),
    hammerQuake: () =>
      ab(
        "hammerQuake",
        got => {
          const [f] = one(got, "hammer", 6.4, 10.4);
          B.yaw = 0;
          shoot();
          T.step(0.9);
          return r2(50 - f.hp);
        },
        (a, b) => a === 0 && b > 0,
        (a, b) => `who stands beside it: hurt ${a}, now ${b}`,
      ),
    ironGun: () =>
      ab(
        "ironGun",
        got => {
          const [f] = one(got, "iron", 6.6);
          shoot();
          T.step(0.5);
          return [!!f.empty, r2(50 - f.hp)];
        },
        (a, b) => a[1] > 0 && !a[0] && b[0],
        () => "hooked: the cell is out of their gun",
      ),
    ironSwing: () =>
      ab(
        "ironSwing",
        got => {
          const [f] = one(got, "iron", 6.6);
          shoot();
          let v = 0;
          for (let i = 0; i < 20; i++) (T.step(1 / 40), (v = Math.min(v, f.kickX || 0)));
          return -r2(v);
        },
        (a, b) => b > a * 3,
        (a, b) => `they come at ${a} m/s, now ${b}`,
      ),
    flashTouch: () =>
      ab(
        "flashTouch",
        got => {
          one(got, "flash", 14, 11);
          B.yaw = 0;
          B.pitch = -0.9;
          const e = armFling("flash", 11, 0, true);
          let t = 0;
          while (e.on && t < 2) (T.step(1 / 60), (t += 1 / 60));
          return r2(t);
        },
        (a, b) => a > 0.7 && b < 0.4,
        (a, b) => `at the floor in front of you: off after ${a} s, now ${b}`,
      ),
    flashGrab: () =>
      ab(
        "flashGrab",
        got => {
          const [f] = one(got, "flash", 6.1);
          f.blind = 3;
          f.state = "stand";
          return !!grabCan(f);
        },
        (a, b) => !a && b,
        () => "blind and looking your way: you can take hold of them",
      ),
    steamBig: () =>
      ab(
        "steamBig",
        got => (one(got, "steam", 11), armSteam(9, 0, 8.2), [STEAM.all.at(-1).r, STEAM.all.at(-1).life]),
        (a, b) => b[0] > a[0] + 1 && b[1] > a[1] + 5,
        (a, b) => `${a[0]} m for ${a[1]} s, now ${b[0]} m for ${b[1]} s`,
      ),
    steamScald: () =>
      ab(
        "steamScald",
        got => {
          const [f] = one(got, "steam", 9);
          armSteam(9, 0, 8.2);
          T.step(3);
          return r2(50 - f.hp);
        },
        (a, b) => a === 0 && b > 0.9,
        (a, b) => `three seconds in it: hurt ${a}, now ${b}`,
      ),
    magnetGun: () =>
      ab(
        "magnetGun",
        got => {
          const [f] = one(got, "magnet", 9);
          Object.assign(armFling("magnet", 1, 0, true), { rest: true, x: 8, y: 0.1, z: 8.2, vx: 0, vy: 0, vz: 0 });
          T.step(0.1);
          return !!f.empty;
        },
        (a, b) => !a && b,
        () => "their cell comes to it",
      ),
    magnetBack: () =>
      ab(
        "magnetBack",
        got => {
          const [f] = one(got, "magnet", 10);
          const e = Object.assign(armFling("magnet", 1, 0, true), {
            rest: true,
            x: 7,
            y: 0.1,
            z: 8.2,
            vx: 0,
            vy: 0,
            vz: 0,
            ate: 6,
            t: 7.9,
          });
          T.step(0.5);
          return [e.on, r2(50 - f.hp)];
        },
        (a, b) => !a[0] && a[1] === 0 && b[1] > 0,
        (a, b) => `it drank six and stops: hurt ${a[1]}, now ${b[1]}`,
      ),
    limpetStep: () =>
      ab(
        "limpetStep",
        got => {
          const [f] = one(got, "limpet", 9);
          const e = Object.assign(armFling("limpet", 1, 0, true), {
            rest: true,
            x: 8.4,
            y: 0.1,
            z: 8.2,
            vx: 0,
            vy: 0,
            vz: 0,
            t: 1,
          });
          T.step(0.5);
          return [e.on, r2(50 - f.hp)];
        },
        (a, b) => a[0] && !b[0] && b[1] > 0,
        (a, b) => `somebody beside it: it lies there; now it bursts and hurts ${b[1]}`,
      ),
    limpetPull: () =>
      ab(
        "limpetPull",
        got => {
          const [f] = one(got, "limpet", 10);
          armBurst(f.p.x - 4.4, 0.4, f.p.z, 3, 6, 5);
          T.step(0.5);
          return r2(50 - f.hp);
        },
        (a, b) => a === 0 && b > 0,
        (a, b) => `4.4 m away: hurt ${a}, now ${b}`,
      ),
    // ---- the plain guns (43b, 64) ----
    clerkDraw: () =>
      ab(
        "clerkDraw",
        got => {
          const [f] = one(got, "clerk", 9);
          const a = (shoot(), 50 - f.hp);
          T.step(0.3);
          shoot();
          return [r2(a), r2(50 - f.hp - a)];
        },
        (a, b) => b[0] > a[0] * 3 && b[1] < b[0],
        (a, b) => `the first round hurts ${a[0]}, now ${b[0]}; the second ${b[1]}`,
      ),
    clerkSoft: () =>
      ab(
        "clerkSoft",
        got => {
          one(got, "clerk", 11);
          const hear = foesHear;
          let far = 0;
          foesHear = (x, z, r) => (far = Math.max(far, r));
          shoot();
          foesHear = hear;
          return far;
        },
        (a, b) => a > 8 && b < 4,
        (a, b) => `heard at ${a} m, now ${b}`,
      ),
    warrantStop: () =>
      ab(
        "warrantStop",
        got => {
          const [f] = one(got, "warrant", 9);
          foeHurt(f, 0.1, [1, 0, 0], [f.p.x, 0.5, f.p.z], false);
          return f.state;
        },
        (a, b) => a !== "stagger" && b === "stagger",
        (a, b) => `hit in the leg: ${a}, now ${b}`,
      ),
    warrantLoad: () =>
      ab(
        "warrantLoad",
        got => {
          one(got, "warrant", 11);
          GUN.load.warrant = 3;
          T.hold("KeyD");
          T.step(0.02);
          moveDodge();
          return GUN.load.warrant;
        },
        (a, b) => a === 3 && b === 7,
        (a, b) => `after a dodge ${a} rounds, now ${b}`,
      ),
    elderFan: () =>
      ab(
        "elderFan",
        got => {
          one(got, "elder", 11);
          fightMouse(0, true);
          T.step(0.9);
          fightMouse(0, false);
          return 6 - GUN.load.elder;
        },
        (a, b) => a === 1 && b >= 5,
        (a, b) => `the trigger held for 0.9 s: ${a} shot, now ${b}`,
      ),
    elderLast: () =>
      ab(
        "elderLast",
        got => {
          const [f] = one(got, "elder", 9);
          GUN.load.elder = 1;
          shoot();
          return r2(Math.hypot(f.kickX || 0, f.kickZ || 0));
        },
        (a, b) => b > 4 && b > a * 1.5,
        (a, b) => `the last round throws at ${a} m/s, now ${b}`,
      ),
    sparrowFly: () =>
      ab(
        "sparrowFly",
        got => {
          one(got, "sparrow", 11);
          key("Space");
          T.step(0.1);
          fightMouse(0, true);
          T.step(0.25);
          fightMouse(0, false);
          return 22 - GUN.load.sparrow;
        },
        (a, b) => a > 2 && b === 0,
        (a, b) => `a burst in the air costs ${a} rounds, now ${b}`,
      ),
    sparrowDown: () =>
      ab(
        "sparrowDown",
        got => {
          const [f] = one(got, "sparrow", 11);
          f.charge = 0.5;
          f.wait = 0.1;
          B.yaw += 0.1;
          gunFire(gunNow());
          return [r2(50 - f.hp), f.charge < 0.4];
        },
        (a, b) => a[0] === 0 && !a[1] && b[0] === 0 && b[1],
        () => "shot past them: they stop aiming",
      ),
    stitchRun: () =>
      ab(
        "stitchRun",
        got => {
          one(got, "stitch", 11);
          BODY.pace = 1.6;
          return gunSteady();
        },
        (a, b) => !a && b,
        () => "running, it lies still in your hands",
      ),
    stitchBack: () =>
      ab(
        "stitchBack",
        got => {
          const [f] = one(got, "stitch", 9);
          GUN.load.stitch = 4;
          f.hp = 0.1;
          foeHurt(f, 5, [1, 0, 0], [f.p.x, 1.2, f.p.z], false);
          return GUN.load.stitch;
        },
        (a, b) => a === 4 && b === 21,
        (a, b) => `somebody down: ${a} rounds, now ${b}`,
      ),
    marchThree: () =>
      ab(
        "marchThree",
        got => {
          const [f] = one(got, "marcher", 9);
          f.hurt = -99;
          shoot();
          let hit = 0;
          for (let i = 0; i < 12; i++) (T.step(1 / 60), (hit = Math.max(hit, Math.hypot(f.kickX || 0, f.kickZ || 0))));
          return [r2(50 - f.hp), r2(hit)];
        },
        (a, b) => a[0] > 2.7 && b[1] > 4 && b[1] > a[1] * 1.8,
        (a, b) => `three rounds hurt ${b[0]} and throw at ${b[1]} m/s (before ${a[1]})`,
      ),
    marchOn: () =>
      ab(
        "marchOn",
        got => {
          const [f] = one(got, "marcher", 9);
          fightMouse(0, true);
          for (let i = 0; i < 60; i++) (face(f), (GUN.asked = 0.1), T.step(1 / 60));
          fightMouse(0, false);
          return 24 - GUN.load.marcher;
        },
        (a, b) => b >= a + 2, // (your aim climbs, so one of the bursts misses)
        (a, b) => `rounds in a second: ${a}, now ${b}`,
      ),
    drayRow: () =>
      ab(
        "drayRow",
        got => {
          const [f, g] = set([[0, 8, 8.2, PI], [1, 10, 8.2, PI]], 5, 8.2, 0, got, "dray"); // prettier-ignore
          for (const q of [f, g]) (foeBack(q, q === f ? 8 : 10, 8.2, PI), foeWake(q, false), (q.wait = 99), (q.hp = 50));
          face(f);
          B.pitch = -0.12;
          shoot();
          return [r2(50 - f.hp), r2(50 - g.hp)];
        },
        (a, b) => a[0] > 0 && a[1] === 0 && b[0] > 0 && b[1] > 0,
        (a, b) => `two in a row: hurt ${b[0]} and ${b[1]}`,
      ),
    drayStand: () =>
      ab(
        "drayStand",
        got => {
          one(got, "dray", 11);
          T.hold("KeyC");
          T.step(0.5);
          fightMouse(0, true);
          fightMouse(0, false);
          let k = 0;
          for (let i = 0; i < 12; i++) (T.step(1 / 60), (k = Math.max(k, GUN.back)));
          return k;
        },
        (a, b) => b < a * 0.35,
        (a, b) => `the kick: ${(a * 100).toFixed(1)} cm, now ${(b * 100).toFixed(1)}`,
      ),
    broomTwo: () =>
      ab(
        "broomTwo",
        got => {
          one(got, "broom", 11);
          GUN.load.broom = 0;
          gunReload();
          let t = 0;
          while (t < 6 && GUN.load.broom < 6) (T.step(1 / 60), (t += 1 / 60));
          return r2(t);
        },
        (a, b) => a < 5 && b < a * 0.7,
        (a, b) => `six shells in ${a} s, now ${b}`,
      ),
    broomDodge: () =>
      ab(
        "broomDodge",
        got => {
          one(got, "broom", 11);
          shoot();
          T.hold("KeyD");
          T.step(0.02);
          moveDodge();
          return r2(GUN.rest);
        },
        (a, b) => a > 0.4 && b === 0,
        (a, b) => `after shot and dodge you wait ${a} s, now ${b}`,
      ),
    threshBack: () =>
      ab(
        "threshBack",
        got => {
          const [f] = one(got, "thresher", 8.5);
          f.hurt = -99;
          face(f);
          gunFire(gunNow());
          return f.state;
        },
        (a, b) => a !== "stagger" && b === "stagger",
        (a, b) => `one blast: ${a}, now ${b}`,
      ),
    threshChaff: () =>
      ab(
        "threshChaff",
        got => {
          one(got, "thresher", 14, 11);
          B.yaw = B.pitch = 0;
          for (let i = 0; i < 5; i++) foeShot(8 + i * 0.2, 1.5, 8.2, PI, 1, 0);
          gunFire(gunNow());
          return FOES.shots.filter(s => s.on && !s.mine).length;
        },
        (a, b) => a >= 4 && b === 0,
        (a, b) => `of five shots ${a} still fly, now ${b}`,
      ),
    longMark: () =>
      ab(
        "longMark",
        got => {
          const [f] = one(got, "longhand", 11);
          f.marked = 0;
          gunSight(true);
          T.step(0.5);
          face(f);
          shoot();
          gunSight(false);
          return [r2(50 - f.hp), r2(f.marked || 0)];
        },
        (a, b) => a[0] > 2 && !a[1] && b[1] > 10,
        (a, b) => `hit, and seen for ${b[1]} s`,
      ),
    longFull: () =>
      ab(
        "longFull",
        got => {
          const [f] = one(got, "longhand", 11);
          GUN.load.longhand = 5;
          foeHurt(f, 1, [1, 0, 0], [f.p.x, 1.6, f.p.z], true);
          return GUN.load.longhand;
        },
        (a, b) => a === 5 && b === 6,
        (a, b) => `after a head: ${a} rounds, now ${b}`,
      ),
    widowBreath: () =>
      ab(
        "widowBreath",
        got => {
          one(got, "widow", 11);
          FIGHT.breath = FIGHT.most;
          gunSight(true);
          T.step(0.6);
          const w = PACES.world;
          gunSight(false);
          T.step(0.3);
          return [r2(w), PACES.hold];
        },
        (a, b) => a[0] > 0.9 && b[0] < 0.6 && !b[1],
        (a, b) => `behind the glass the world goes at ${a[0]}, now ${b[0]}`,
      ),
    widowNext: () =>
      ab(
        "widowNext",
        got => {
          const [f] = one(got, "widow", 11);
          f.hp = 1;
          gunSight(true);
          T.step(0.5);
          face(f);
          shoot();
          gunSight(false);
          return [f.dead, r2(GUN.rest)];
        },
        (a, b) => a[0] && b[0] && a[1] > 0.7 && b[1] < 0.1,
        (a, b) => `somebody down: you wait ${a[1]} s, now ${b[1]}`,
      ),
    anvilWall: () =>
      ab(
        "anvilWall",
        got => {
          const [f] = one(got, "anvil", 14);
          const ray = useRay;
          useRay = (o, d, l) => (o === EYEP ? Math.min(l, 3) : l - 3.5);
          shoot();
          useRay = ray;
          return r2(50 - f.hp);
        },
        (a, b) => a === 0 && b >= 8,
        (a, b) => `behind a wall: hurt ${a}, now ${b}`,
      ),
    anvilDeck: () =>
      ab(
        "anvilDeck",
        got => {
          const [f, g] = set([[0, 9, 8.2, PI], [1, 10, 10, PI]], 5, 8.2, 0, got, "anvil"); // prettier-ignore
          for (const q of [f, g])
            (foeBack(q, q === f ? 9 : 10, q === f ? 8.2 : 10, PI), foeWake(q, false), (q.wait = 99), (q.hp = 50));
          face(f);
          gunSight(true);
          T.step(0.5);
          face(f);
          shoot();
          gunSight(false);
          return [r2(50 - f.hp), g.state];
        },
        (a, b) => a[0] > 7 && a[1] !== "stagger" && b[1] === "stagger",
        (a, b) => `who stands near them: ${a[1]}, now ${b[1]}`,
      ),
    // ---- what a kind of weapon brings (24d, 64b): with any weapon of that kind ----
    handDraw: () =>
      ab(
        "handDraw",
        got => {
          one(got, "maul", 12);
          PACES.slow = PACES.rest = 0;
          gunTake("elder");
          T.step(0.1);
          return PACES.slow > 0;
        },
        (a, b) => !a && b,
        (a, b) => `time slows as the Elder comes up: ${a}, now ${b}`,
      ),
    handStep: () =>
      ab(
        "handStep",
        got => {
          const [f] = one(got, "warrant", 12);
          B.yaw = 0.3;
          B.pitch = 0;
          T.hold("KeyA");
          T.step(0.02);
          moveDodge();
          T.step(0.45);
          T.hold();
          B.yaw = Math.atan2(f.p.z - B.z, f.p.x - B.x) + 0.3;
          const yaw = B.yaw;
          gunFire(gunNow());
          return [r2(50 - f.hp), Math.abs(B.yaw - yaw) < 0.03];
        },
        (a, b) => a[0] === 0 && b[0] > 1.5 && b[1],
        (a, b) => `17 degrees off after a dodge: ${a[0]} hurt, now ${b[0]} (a head), and you still look the same way`,
      ),
    handEach: () =>
      ab(
        "handEach",
        got => {
          const L = set([[0, 9, 7, PI], [1, 9, 9.6, PI]], 5, 8.2, 0, got, "warrant"); // prettier-ignore
          for (const f of L) (foeWake(f, false), (f.wait = 99), (f.hp = 50));
          GUN.load.warrant = 10;
          for (let i = 0; i < 6; i++) (face(L[i % 2]), gunFire(gunNow()));
          return GUN.load.warrant;
        },
        (a, b) => a === 4 && b === 9,
        (a, b) => `six rounds, each at the other one: ${a} left, now ${b}`,
      ),
    fastFree: () =>
      ab(
        "fastFree",
        got => {
          one(got, "stitch", 12);
          FIGHT.breath = 2;
          fightMouse(0, true);
          T.hold("KeyD");
          T.step(0.2);
          moveDodge();
          const left = FIGHT.breath;
          fightMouse(0, false);
          return [r2(left), MOVE.kind];
        },
        (a, b) => a[0] < 1.1 && b[0] > 1.9 && b[1] === "dodge",
        (a, b) => `breath after a dodge while you shoot: ${a[0]}, now ${b[0]}`,
      ),
    fastPick: () =>
      ab(
        "fastPick",
        got => {
          const [f] = one(got, "sparrow", 9);
          for (let i = 0; i < 12; i++) foeHurt(f, 0.1, [1, 0, 0], [f.p.x, 1.2, f.p.z], false);
          return !!f.empty;
        },
        (a, b) => !a && b,
        (a, b) => `twelve hits, their gun is empty: ${a}, now ${b}`,
      ),
    fastWarm: () =>
      ab(
        "fastWarm",
        got => {
          const [f] = one(got, "stitch", 9);
          GUN.load.stitch = 20;
          foeFall(f, [1, 0, 0], 1, false);
          foeWake(FOES.list[1], false);
          B.pitch = 0.4;
          fightMouse(0, true);
          T.step(1);
          fightMouse(0, false);
          return GUN.load.stitch;
        },
        (a, b) => a < 12 && b >= 19,
        (a, b) => `a second of shooting after somebody fell, from 20: ${a} left, now ${b}`,
      ),
    rifleRed: () =>
      ab(
        "rifleRed",
        got => {
          const L = set([[0, 10, 8.2, PI], [1, 10.6, 9.4, PI]], 5, 8.2, 0, got, "dray"); // prettier-ignore
          for (const f of L) (foeWake(f, false), (f.wait = 99), (f.hp = 50));
          GUN.load.dray = 1;
          gunReload();
          T.step(2.2);
          personPlace(L[0].p, 10, 8.2, PI);
          personPlace(L[1].p, 10.6, 9.4, PI);
          T.step(0.02);
          GUN.aim = 1;
          face(L[0]);
          gunFire(gunNow());
          const first = r2(50 - L[1].hp);
          GUN.aim = 1;
          face(L[0]);
          gunFire(gunNow());
          return [first, r2(50 - L[1].hp), GUN.load.dray];
        },
        (a, b) => a[0] === 0 && b[0] > 0.3 && b[1] === b[0],
        (a, b) => `who stands beside the one you hit is hurt ${a[0]}, now ${b[0]}; by the second round no more`,
      ),
    rifleSure: () =>
      ab(
        "rifleSure",
        got => {
          const [f] = one(got, "marcher", 11);
          f.hurt = -99;
          gunSight(true);
          T.step(1.3);
          face(f);
          gunFire(gunNow());
          const s = f.state;
          gunSight(false);
          return s;
        },
        (a, b) => a !== "stagger" && b === "stagger",
        (a, b) => `after a moment of aiming: ${a}, now ${b}`,
      ),
    rifleBack: () =>
      ab(
        "rifleBack",
        got => {
          one(got, "rasp", 14);
          GUN.load.rasp = 3;
          gunTake("tack");
          T.step(3.6);
          return GUN.load.rasp;
        },
        (a, b) => a === 3 && b === 30,
        (a, b) => `the Rasp after three seconds on your back: ${a}, now ${b}`,
      ),
    farSee: () =>
      ab(
        "farSee",
        got => {
          const [f] = one(got, "longhand", 14);
          f.marked = 0;
          gunSight(true);
          T.step(0.6);
          const m = f.marked > 0;
          gunSight(false);
          T.step(1);
          return [m, f.marked > 0];
        },
        (a, b) => !a[0] && b[0] && !b[1],
        () => "you see them through everything while you aim, and no longer",
      ),
    farGone: () =>
      ab(
        "farGone",
        got => {
          const [f] = one(got, "widow", 14);
          T.hold("KeyC");
          T.step(0.5);
          B.pitch = 0.5;
          gunFire(gunNow());
          return [f.awake && f.state !== "search" ? f.state : f.state, USED.vanish > 0];
        },
        (a, b) => !a[1] && b[1],
        (a, b) => `after a shot from a crouch they are at "${a[0]}", now at "${b[0]}"`,
      ),
    farMiss: () =>
      ab(
        "farMiss",
        got => {
          const [f] = one(got, "longhand", 10);
          B.yaw = 0.75;
          B.pitch = 0;
          gunAim();
          const wall = useRay(EYEP, AIMD, 80), x = EYEP[0] + AIMD[0] * wall, z = EYEP[2] + AIMD[2] * wall; // prettier-ignore
          personPlace(f.p, x - 2.5, z - 1.5, PI);
          T.step(0.02);
          B.yaw = 0.75;
          GUN.aim = 1;
          gunFire(gunNow());
          return [r2(50 - f.hp), r2(wall)];
        },
        (a, b) => a[0] === 0 && b[0] > 1,
        (a, b) => `into a wall at ${a[1]} m: ${a[0]} hurt, now ${b[0]}`,
      ),
    shotBlind: () =>
      ab(
        "shotBlind",
        got => {
          const L = set([[0, 7.6, 7.2, PI], [1, 12, 8.2, PI]], 5, 8.2, 0, got, "broom"); // prettier-ignore
          for (const f of L) (foeWake(f, false), (f.wait = 99), (f.hp = 50), (f.blind = 0));
          B.pitch = 0.5;
          gunFire(gunNow());
          return L.map(f => f.blind > 0);
        },
        (a, b) => !a[0] && b[0] && !b[1],
        () => "the one close by sees nothing, the one far off does",
      ),
    shotRun: () =>
      ab(
        "shotRun",
        got => {
          set([], 3, 8.2, 0, got, "thresher");
          GUN.load.thresher = 5;
          T.hold("KeyW ShiftLeft");
          T.step(2);
          T.hold();
          return GUN.load.thresher;
        },
        (a, b) => a === 5 && b >= 7,
        (a, b) => `two seconds of running: ${a} shells, now ${b}`,
      ),
    shotLump: () =>
      ab(
        "shotLump",
        got => {
          const [f] = one(got, "gate", 21);
          T.hold("KeyC");
          T.step(0.6);
          f.hurt = -99;
          gunAim();
          const p = f.p.chest.p;
          B.yaw = Math.atan2(p[2] - EYEP[2], p[0] - EYEP[0]);
          B.pitch = Math.atan2(p[1] - EYEP[1], Math.hypot(p[0] - EYEP[0], p[2] - EYEP[2]));
          gunFire(gunNow());
          return [r2(50 - f.hp), f.state];
        },
        (a, b) => a[0] === 0 && b[0] > 2 && b[1] === "stagger",
        (a, b) => `the Gate at 16 m from a crouch: ${a[0]} hurt, now ${b[0]} and over they go`,
      ),
    heavyOff: () =>
      ab(
        "heavyOff",
        got => {
          const [f] = one(got, "maul", 6.2);
          f.hurt = -99;
          B.pitch = 0.9;
          fightMouse(0, true);
          T.step(0.1);
          fightMouse(0, false);
          return f.state;
        },
        (a, b) => a !== "stagger" && b === "stagger",
        (a, b) => `who stands against you while you shoot: ${a}, now ${b}`,
      ),
    heavyLight: () =>
      ab(
        "heavyLight",
        got => {
          one(got, "maul", 14);
          gunTake("tack");
          T.step(0.8);
          FIGHT.breath = 2;
          T.hold("KeyD");
          T.step(0.02);
          moveDodge();
          return r2(FIGHT.breath);
        },
        (a, b) => a < 1.1 && b > 1.9,
        (a, b) => `the Maul away, and a dodge leaves you ${a} breath, now ${b}`,
      ),
    heavyLast: () =>
      ab(
        "heavyLast",
        got => {
          const [f] = one(got, "arc", 8);
          f.hurt = -99;
          B.yaw = PI;
          GUN.load.arc = 1;
          T.step(0.02);
          gunFire(gunNow());
          T.step(0.03);
          return f.state;
        },
        (a, b) => a !== "stagger" && b === "stagger",
        (a, b) => `the last of the Arc, shot the other way: ${a}, now ${b}`,
      ),
    closeStep: () =>
      ab(
        "closeStep",
        got => {
          const [f] = one(got, "baton", 9);
          shoot();
          T.step(0.5);
          return [r2(9 - B.x), f.state];
        },
        (a, b) => a[0] > 3.8 && b[0] < 2 && b[1] === "stagger",
        (a, b) => `four metres off you strike: you stand ${a[0]} m away, now ${b[0]}, and they are hit`,
      ),
    closeSwat: () =>
      ab(
        "closeSwat",
        got => {
          one(got, "iron", 14, 11);
          B.yaw = B.pitch = 0;
          for (let i = 0; i < 4; i++) foeShot(6.6 + i * 0.1, 1.5, 8.2, PI, 0.5, 0);
          shoot();
          return FOES.shots.filter(s => s.on && !s.mine).length;
        },
        (a, b) => a >= 3 && b === 0,
        (a, b) => `of four shots ${a} still fly, now ${b}`,
      ),
    closeLoad: () =>
      ab(
        "closeLoad",
        got => {
          one(got, "warrant", 6.4);
          GUN.load.warrant = 2;
          gunTake("knife");
          T.step(0.8);
          for (let i = 0; i < 24; i++) {
            personPlace(FOES.list[0].p, 6.3, 8.2, PI); // (they stand still for it)
            face(FOES.list[0]);
            i || shoot();
            T.step(1 / 60);
          }
          return GUN.load.warrant;
        },
        (a, b) => a === 2 && b === 5,
        (a, b) => `one stab, and the Warrant at your belt has ${a} rounds, now ${b}`,
      ),
  };
  for (const id in TRY) {
    if (only ? !only.includes(id) : part && Object.keys(TRY).indexOf(id) % 3 !== part - 1) continue;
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
// runs in the page: leaning, changing, room, letting go, the ledger, the Talker's in talks
function rules() {
  const out = [], say = (ok, w) => out.push([!!ok, w]), T = PLAYTEST; // prettier-ignore
  // (as if you went on to another place each time: one change for each quiet moment)
  const quiet = s => { for (let t = 0; t < s; t += 0.25) (GROW.wait <= 0.3 && (GROW.had = null), growTick(0.25)); }; // prettier-ignore
  PLAYING = true;
  HUD.menu = "";
  SKILLED.lent = false;
  FOES.noWaves = true;
  placeStart("arena");
  T.step(0.05);
  SKILLED.lent = false;
  LEDGER.facts = { "you.from": "hauler" };
  say(skill("ram") && skill("door") && skillCount() === 1, "a hauler begins with Boots first, and what comes with it");
  for (const f of FOES.list) foeAway(f);
  // a fight: what you did most in it grows, when it is over
  USED.was = true;
  for (let i = 0; i < 9; i++) (lean("dodge.air"), lean("dodge.late"), i < 4 && lean("crouch.cover"));
  lean("shoot.answer");
  say(!leanOf("dodge.air"), "in the fight itself nothing changes yet");
  leanRest();
  say(
    leanOf("dodge.air") === GROW.give[0] &&
      leanOf("crouch.cover") === GROW.give[1] &&
      leanOf("dodge.late") === GROW.give[2] &&
      leanOf("shoot.answer") <= GROW.rest,
    "what you did more than others do grows most, what happens to everybody hardly",
  );
  say(
    skillState("airstep") === "soon" && !skill("airstep"),
    "one fight can be enough, but it does not come in the middle of things",
  );
  USED.was = false;
  SKILLED.lean = { "run.into": 5, "dodge.air": 5 };
  // a yes is not a deed: Not yet has to be earned
  dare("job");
  dare("taken");
  deedDone("nojob");
  leanBy("endure.low", 9);
  say(leanOf("endure.low") === 4 && skillState("lastbreath") === "leans", "whatever you say yes to, Not yet waits for a fight");
  USED.was = true;
  leanBy("endure.low", 2);
  USED.was = false;
  say(skillState("lastbreath") === "soon", "and there you can earn it");
  SKILLED.lean = { "run.into": 5, "dodge.air": 5 };
  LEANS["ship.fire"] && (lean("ship.fire", 0.25), say(leanOf("ship.fire") === 0.5, "out in space each use counts twice"));
  GROW.wait = 0;
  GROW.card = null;
  const f = FOES.list[0];
  foeBack(f, 11, 8.2, 0);
  f.awake = true;
  quiet(4);
  say(!skill("airstep"), "nothing changes while somebody is after you");
  foeAway(f);
  quiet(4);
  say(
    skill("airstep") && GROW.card && /step on nothing/i.test(GROW.el.textContent),
    "a quiet moment: the dodge has changed, and a card says so",
  );
  quiet(50);
  leanBy("dodge.air", 9);
  leanBy("dodge.late", 5);
  quiet(2);
  say(skill("airtwo") && !skill("ghost"), "further the same way: it goes deeper. One change at a time");
  GROW.card = null;
  GROW.wait = 0;
  for (let i = 0; i < 90; i++) growTick(1);
  say(!skill("ghost"), "in the same quiet moment no second one comes");
  quiet(50);
  say(skill("ghost"), "and then the second way");
  leanBy("dodge.close", 5);
  quiet(50);
  say(skill("through"), "a third way too: there is no limit to it");
  say(skillState("storm") === "leans" && !skill("storm"), "Storm waits until both have gone far");
  leanBy("dodge.air", 9);
  leanBy("dodge.late", 14);
  quiet(130);
  say(!skill("storm"), "and until you did something worth telling with it");
  LEDGER.facts.deeds = { late: ["arena"] };
  quiet(50);
  say(skill("steamstep") && skill("storm") && greatNow() === "storm", "then it comes, and is on its key");
  say(skillStage() === 1 && FIGHT.most === 3, `${skillCount()} changes: ${stageNow().name}, with ${FIGHT.most} breaths`);
  skillDrop("ghost");
  say(
    !skill("ghost") && !skill("steamstep") && skill("airtwo") && leanOf("dodge.late") < 0,
    "let one go: what grew from it goes too",
  );
  leanBy("throw.steam", 9);
  leanBy("dodge.close", 4);
  say(growSoon()[0] === "cloud" || growSoon().includes("gift"), "you can feel it coming");
  quiet(90);
  say(skill("gift"), "two habits together make something of their own");
  skillDrop("gift");
  quiet(60);
  say(!skill("gift") && skillState("gift") === "off", "let go, it does not come again");
  const kept = JSON.stringify(ledgerOut());
  LEDGER.facts = { "you.from": "thief" };
  say(skillCount() === 1 && skill("silent") && canDo("steal"), "another game: another body, the thief's");
  ledgerIn(JSON.parse(kept));
  say(skill("through") && !skill("steamstep") && leanOf("dodge.air") > 14, "and the saved one comes back as it was");
  // a save from when skills were bought
  skillsRead({
    got: ["ram", "ride", "doorfall", "again"],
    free: ["ram"],
    deeds: { talker: 10, runner: 30, pilot: 0 },
    dares: [],
    relics: 2,
    great: "",
    told: 2,
  });
  say(
    skill("ride") &&
      skill("hang") &&
      skill("doorfall") &&
      skill("drop") &&
      skill("face") &&
      leanOf("speak.kind") >= 9 &&
      leanOf("dodge.late") > 4,
    "an old save: every skill has its place in the moves",
  );
  SKILLED.lean = {};
  leanBy("throw.at", 1);
  leanBy("grab.row", 0.5);
  const R = THINGS.eye.use.filter(u => /Use it up/.test(u.say) && u.when());
  say(
    R.length === 2 && /throw things/.test(R[0].say) && /take two/.test(R[1].say),
    "a relic asks which of your two habits it is for",
  );
  R[0].go();
  say(
    leanOf("throw.at") === 7 &&
      leanOf("grab.row") === 0.5 &&
      shopPays("tamo", "eye") === 1 &&
      !THINGS.eye.use.some(u => /Use it up/.test(u.say || "") && u.when && u.when()),
    "that one goes a long way on, and then it is cold and worth one",
  );
  SKILLED.lent = true;
  leanBy("throw.at", 3);
  SKILLED.lent = false;
  say(leanOf("throw.at") === 7, "with everything lent to you nothing counts");
  for (const id in SKILL_AT)
    if (!SKILL_AT[id].say || (!SKILL_AT[id].of && !SKILL_AT[id].arm && (!ICONS[id] || !DEMOS[id])))
      say(false, id + " has no words, sign or scene");
  for (const id in LEANS)
    if (
      !LEANS[id].arm &&
      !Object.values(DEED_LEANS).flat().includes(id) &&
      !["dodge.air", "leap.wall", "leap.down", "ship.wreck"].includes(id)
    )
      say(false, "no deed leans " + id);
  for (const id in GREAT_DEEDS) if (!DEED_LEANS[id] && id !== "nojob") say(false, `the deed ${id} leans nothing`);
  for (const id in DEED_LEANS) for (const w of DEED_LEANS[id]) if (!LEANS[w]) say(false, "no such way: " + w);
  // a weapon changes in your hands (24c, 63)
  skillsRead(null);
  for (const arm in GUNS) if (!HANDS_ON[arm] || HANDS_ON[arm].skills.length < 2) say(false, arm + " never changes in your hands");
  for (const arm in HANDS_ON) if (!GUNS[arm] || !ARM_SIGNS[arm]) say(false, arm + " is no weapon, or has no sign");
  for (const id in GUNS) if (!KIND_OF[id] && !GUNS[id].rare && GUNS[id].slot !== "throw") say(false, id + " is of no kind");
  for (const kind in KINDS_ON) if (KINDS_ON[kind].guns.some(g => !GUNS[g]) || !ARM_SIGNS[kind]) say(false, kind + " has a weapon that is none, or no sign"); // prettier-ignore
  placeStart("arena");
  T.step(0.05);
  const h = FOES.list[0];
  foeBack(h, 9, 8.2, Math.PI);
  h.awake = true;
  GUN.id = "tack";
  for (let i = 0; i < 40; i++) ((h.hp = 50), foeHurt(h, 0.1, [1, 0, 0], [9, 1.2, 8.2], false));
  say(leanOf("arms.tack") === 2 && !leanOf("arms.maul"), "hits with the Tack teach your hands the Tack, two a fight at most");
  say(leanOf("kinds.pistols") === 2 && !leanOf("kinds.heavy"), "and all handguns with it");
  foeAway(h);
  leanBy("arms.tack", 4);
  quiet(50);
  say(skill("tackTwo") && !skill("tackIn"), "and then it changes: the first of its own");
  leanBy("arms.tack", 20);
  quiet(90);
  say(skill("tackIn") && skill("tackHead"), "the second, and the third");
  skillDrop("tackTwo");
  say(!skill("tackIn") && !skill("tackHead"), "let the first go, and the rest goes with it");
  leanBy("kinds.pistols", 4);
  quiet(50);
  say(
    skill("handDraw") && !skill("handStep") && /handguns/.test(GROW.el.textContent),
    "a kind of weapon changes too, and the card says which",
  );
  skillsRead({ got: [], lean: { "arms.widow": 9, "arms.needle": 3 } });
  say(leanOf("kinds.snipers") === 12, "an older save: what you learned from each weapon counts for its kind");
  // a talk that misses
  skillsRead({ got: ["again"] });
  mindOf("kesh").pat = 100;
  const a = mindPush("kesh", "duty", { hard: 99 }), p = mindOf("kesh").pat, b = mindPush("kesh", "duty", { hard: 99 }), q = mindOf("kesh").pat; // prettier-ignore
  say(!a && p === 100 && !b && q < 100, `never mind that: the first miss is forgotten (patience ${p}), the second is not (${q})`);
  skillsRead({ got: ["sleeve"] });
  say(
    mindDid("caught", "kesh").length === 0 &&
      !mindKnows("kesh", "caught") &&
      (mindDid("caught", "kesh"), mindKnows("kesh", "caught")),
    "up your sleeve: the first time nobody knows, the second time they do",
  );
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
  const L = [...(only || part > 1 ? [] : await p.evaluate(rules)), ...(await p.evaluate(tries, { only, part }))];
  for (const [ok, w] of L) (ok || bad++, console.log(ok ? "ok  " : "BAD ", w));
  console.log(bad ? `${bad} wrong` : "all well");
  await b.close();
  process.exit(bad ? 1 : 0);
})();
