// smoke checks, section "intro", part 4 of 4: run by tools/smoke.js (node drift-game/tools/smoke.js --only intro)
// SMK carries smoke.js's helpers and the names earlier parts of this section made; a part gives later parts what they use.
module.exports = async SMK => {
  const { b, check, ic, ierrs, iv, start, door, dress, life, lift, well, lane, market, bar, walk, looks } = SMK;
    // ---- engine for the intro rework (Opus A): framed doors, double doors, per-area ceilings, life people in your way ----
    const eng = await iv(() => {
      const r = {};
      INTRO.on = false;
      addLevel({
        id: "enginetest", name: "Engine test", w: 20, h: 12,
        rects: [[1, 5, 14, 6], [3, 1, 5, 3], [16, 3, 18, 8]],
        doors: [[4, 4], [15, 5], [15, 6]],
        pairs: [[15, 5, 15, 6]],
        doorStyle: "frame",
        ceil: 1.4,
        ceils: [[3, 1, 5, 3, 1.2], [16, 3, 18, 8, 1.8]],
        lamps: [{ x: 4, y: 6, r: 4, i: 1.2, c: [255, 168, 92] }, { x: 17, y: 5.5, r: 5, i: 1.5, c: [255, 190, 120] }, { x: 4, y: 2, r: 3, i: 1, c: [255, 190, 120] }],
        setups: [{ name: "Engine test", foes: [] }],
        spawn: [2, 5.5, 0], walls: "berth", amb: 1.25, gain: 3, seed: 5, dress: 0, dust: 0,
      });
      introGo("enginetest");
      INTRO.lock = null;
      P.stop = 0;
      r.free = !CUT.on;
      const D = DOORS[4 * MW + 4], A = DOORS[5 * MW + 15], B = DOORS[6 * MW + 15];
      r.framed = CUR.dframe && D.ax === 1 && D.ub - D.ua < 0.5 && A.ub === 1 && B.ua === 0 && A.mate === B;
      const look = () => { Object.assign(P, { x: 4.5, y: 6.3, ex: 4.5, ey: 6.3, a: -Math.PI / 2, vx: 0, vy: 0 }); TIME = 100; renderWalk(); return FB.slice(); };
      D.hold = 0;
      sim(0.1);
      const shut = look();
      D.hold = 1;
      sim(0.1);
      const open = look(), row = (H * 0.55) | 0, c = row * W + (W >> 1), e = row * W + ((W * 0.08) | 0);
      r.leafMoves = shut[c] !== open[c] && shut[e] === open[e]; // the middle changes, the wall beside the door stays
      // only the door moves: the wall over its header stays; the leaf is a door panel of its own, not the wall's look
      const moved = y => shut[y * W + (W >> 1)] !== open[y * W + (W >> 1)];
      let top = row; // up the middle column from the leaf to its top edge: the rows over it (the header, the wall) stay put
      while (top > 0 && (moved(top - 1) || moved(top - 2) || moved(top - 3))) top--;
      r.top = top / H;
      r.headStays = DOOR.h > 0.85 && DOOR.h < 0.95 && top > H * 0.15 && ![4, 5, 6, 7, 8].some(k => moved(top - k));
      r.leafOwn = CUR.dtex[4 * MW + 4] === DOOR_LEAF["*"] && !Object.values(WTEX).includes(DOOR_LEAF.K) && DOOR_LEAF.L !== WTEX.L;
      // walking through: the opening lets you by, a jamb pushes you back into it
      Object.assign(P, { x: 4.5, y: 5.6, a: -Math.PI / 2, vx: 0, vy: 0 });
      keys.KeyW = true;
      sim(1.5);
      keys.KeyW = false;
      r.through = P.y < 3.8;
      Object.assign(P, { x: 4.1, y: 4.5, vx: 0, vy: 0 });
      sim(0.1);
      r.jamb = P.x > 4.25;
      delete D.hold;
      A.hold = 0.7;
      sim(0.1);
      r.pair = B.open === A.open && A.open > 0.6;
      r.ceils = ceilAt(4.5, 2) === 1.2 && ceilAt(17, 5) === 1.8 && ceilAt(8, 5) === 1.4;
      A.hold = 1;
      sim(0.1);
      Object.assign(P, { x: 12, y: 5.5, ex: 12, ey: 5.5, a: 0 }); // the lobby's higher ceiling through the open double door
      renderWalk();
      const withC = FB.slice(), ch = CUR.ch;
      CUR.ch = null;
      renderWalk();
      CUR.ch = ch;
      r.ceilDrawn = withC.some((v, i) => v !== FB[i]);
      // a life person stands in your way: you are pushed out of their circle
      introGo("berth-row");
      sim(0.2);
      const L = LIFE.list.find(L => !L.hidden && L.sc.order.some(id => !L.sc.actors[id].prop && !L.sc.actors[id].item));
      const id = L.sc.order.find(id => !L.sc.actors[id].prop && !L.sc.actors[id].item), s = actorAt(L.sc, id, L.t);
      Object.assign(P, { x: s.x + 0.05, y: s.y, vx: 0, vy: 0 });
      sim(0.1);
      const s2 = actorAt(L.sc, id, L.t);
      r.blocked = BLOCKERS.length > 0 && Math.hypot(P.x - s2.x, P.y - s2.y) > 0.35;
      return r;
    });
    check("engine: framed doors (only a door-panel leaf slides into its pocket, the wall over the header stays, jambs block), double doors move as one, per-area ceilings drawn, life people block you", Object.values(eng).every(Boolean), eng);
    // ---- engine, round 2 (Opus A): doors in alcoves with a real frame and a thick leaf, no streaks at pairs, ledges, furniture
    const eng2 = await iv(() => {
      const r = {};
      INTRO.on = false;
      introGo("enginetest");
      INTRO.lock = null;
      const D = DOORS[4 * MW + 4], B = DOORS[6 * MW + 15], kinds = () => [...DH_K.slice(0, DH_N)];
      D.hold = 0;
      Object.assign(P, { x: 4.5, y: 4.75, vx: 0, vy: 0 });
      sim(0.1);
      r.alcove = P.y > 4.8 && P.y < 4.9; // you stand in the door's alcove, against the shut leaf's wall
      doorHits(D, 0.5, -0.2, 0, 1, 0, 2, true);
      r.shutLeaf = kinds().includes(DHK.leaf) && kinds().includes(DHK.head);
      D.open = 1;
      doorHits(D, 0.5, -0.2, 0, 1, 0, 2, true);
      r.openPasses = !kinds().includes(DHK.leaf) && !kinds().includes(DHK.wall);
      doorHits(D, 0.25, -0.2, 0, 1, 0, 2, true);
      r.slab = kinds().includes(DHK.wall) && kinds().includes(DHK.jamb); // beside the opening: the frame, then the wall
      delete D.hold;
      B.open = 1;
      doorHits(B, 0, 0.3, 0.05, 1, 0, 2, true); // a ray crossing into a pair's half from its mate: no wall at the seam (the old streaks)
      r.noStreak = !kinds().includes(DHK.wall);
      r.dslot = !!WTEX.dslot;
      // a ledge a metre up stops you where floors have heights
      introGo("well");
      INTRO.lock = null;
      const fh = CUR.fh, ok = (x, y) => MAP[y][x] === "." && !(CUR.nowalk && CUR.nowalk[y * MW + x]) && spotFree(x + 0.5, y + 0.5, 0.3);
      let x0 = 0, y0 = 0;
      for (let y = 1; y < MH - 1 && !x0; y++)
        for (let x = 1; x < MW - 2 && !x0; x++)
          if (ok(x, y) && ok(x + 1, y) && ok(x + 2, y) && Math.abs(fh[y * MW + x] - fh[y * MW + x + 1]) < 0.1) ((x0 = x), (y0 = y));
      const i = y0 * MW + x0 + 1, keep = fh[i];
      fh[i] = fh[y0 * MW + x0] + 1;
      Object.assign(P, { x: x0 + 0.5, y: y0 + 0.5, a: 0, vx: 0, vy: 0 });
      keys.KeyW = true;
      sim(1);
      keys.KeyW = false;
      r.ledge = P.x < x0 + 1 - MOVE.r + 0.02;
      fh[i] = keep;
      // life people far off use their plain frames (a cheap body), near ones are acted
      const far = LIFE.list.find(L => !L.hidden && L.sc.rate && Math.hypot(L.at[0] - P.x, L.at[1] - P.y) > ACT.near + 3);
      r.lod = !far || far.sc.order.every(id => actModel(far.sc, id, far.t) === null);
      // furniture: no vault over the bar, small seats pushed past
      introGo("dry-cell");
      INTRO.lock = null;
      const bar = PROPS.find(p => p.m === "barRound");
      r.noVault = PROP_M.barRound.noVault && PROP_M.bed.noVault && PROPS.filter(p => p.m === "chairB").every(p => p.hx < 0);
      Object.assign(P, { x: bar.x - bar.hx - 0.3, y: bar.y, a: 0, vx: 0, vy: 0 });
      r.noVaultHere = vaultSpot() === null;
      // someone standing in a doorway doesn't stop you; pressed against someone a second, you squeeze past
      r.doorway = nearDoor(DOORS[Object.keys(DOORS)[0]].x + 0.5, DOORS[Object.keys(DOORS)[0]].y + 0.5);
      for (let k = 0; k < 70; k++) ((TIME += 1 / 60), slipPast());
      const slip = slipPast();
      TIME += 0.5;
      r.slip = slip && !slipPast();
      // per-area ceiling textures, and the hands flat on the table when leaning on it
      const cl = CCL.slice();
      ceilTextures({ ceilTex: [[0, 0, 1, 1, "lift"]], ceils: [[3, 1, 4, 2, 1.2, "room"]] }, cl, MW, MH);
      r.ceilTex = CEIL_SETS.lift.includes(cl[0]) && CEIL_SETS.room.includes(cl[MW + 3]) && cl[5 * MW + 9] === CCL[5 * MW + 9];
      r.leanTable = POSE_HANDS.leanTable[0] === PALM_DOWN && POSE_HANDS.leanTable[1] === PALM_DOWN;
      return r;
    });
    check("engine 2: doors in alcoves with a frame and a thick leaf, no pair streaks, ledges stop you, far life plain, no furniture vaults, doorways never jammed, ceilTex, leanTable", Object.values(eng2).every(Boolean), eng2);
    // the lift's panels lie flat on their walls, facing in (round 2 fix): thin, flush, at chest height; the rails run along the walls
    const flat = await iv(() => {
      const r = {};
      for (const lv of ["berth-row", "well"]) {
        introGo(lv);
        const [cx, cy] = LEVEL.lift.at,
          q = PROPS.find(q => q.m.startsWith("liftPanel") && Math.hypot(q.x - cx, q.y - cy) < 1.5),
          M = q.mm,
          f = [Math.cos(q.fa), Math.sin(q.fa)], // where its front looks
          wx = q.x - f[0] * 0.2, wy = q.y - f[1] * 0.2, // just behind it: the wall
          ex = Math.abs(f[0]) > 0.5, face = ex ? Math.round(q.x) : Math.round(q.y), gap = Math.abs((ex ? q.x : q.y) - face);
        r[lv + "Faces"] = solid(wx, wy) && !solid(q.x + f[0] * 0.3, q.y + f[1] * 0.3) && Math.abs(f[0] * f[1]) < 1e-6;
        r[lv + "Thin"] = M.Y * M.s <= 0.032 && Math.abs(gap - (M.Y * M.s) / 2) < 0.005; // its back on the wall
        const mid = q.z + (M.Z * M.s) / 2;
        r[lv + "Chest"] = mid > 0.5 && mid < 0.7;
        r[lv + "Rails"] = PROPS.filter(p => p.m === "handrail" && Math.hypot(p.x - cx, p.y - cy) < 1.5).every(p => solid(p.x - Math.cos(p.fa) * 0.1, p.y - Math.sin(p.fa) * 0.1));
      }
      introGo("berth-row");
      const L = PROPS.find(q => q.m === "liftPanel");
      r.lobby = !!L && !solid(L.x, L.y) && solid(L.x - Math.cos(L.fa) * 0.05, L.y - Math.sin(L.fa) * 0.05) && L.mm.Y * L.mm.s <= 0.032;
      return r;
    });
    check("lift panels lie flat on the wall facing into the car, thin and at chest height (the lobby's too); rails along the walls", Object.values(flat).every(Boolean), flat);
    const plan = await iv(() => {
      introGo("dry-cell");
      sim(0.2);
      const r = {},
        L = LEVELS["dry-cell"],
        P2 = m => L.props.filter(p => p[0].startsWith(m));
      const d = (a, b) => Math.hypot(a[1] - b[1], a[2] - b[2]);
      r.ring = P2("barRound").length === 4 && P2("barStool").length >= 4 && P2("backShelf").length === 1 && P2("lampRing").length === 1;
      r.tables = P2("tableR").length >= 4 && P2("tableR").length <= 5 && P2("chairB").every(c => P2("tableR").some(t => d(c, t) < 0.7));
      r.stage = P2("riser").length === 1 && P2("stoolHigh").length === 1 && d(P2("riser")[0], P2("stoolHigh")[0]) < 0.2 && P2("stoolHigh")[0][4] > 0.1;
      r.room = L.ceil === 1.5 && L.doorStyle === "frame" && L.glass.length >= 8 && L.doors.length === 2;
      const seated = ["sleeper", "cells", "smoker"];
      let n = 0;
      for (const q of LIFE.list.filter(q => seated.includes(q.id)))
        for (const a of Object.values(q.sc.cast)) {
          if (!/^sit/.test(a.opts.pose || "")) continue;
          n++;
          const c = P2("chairB").find(c => Math.hypot(c[1] - a.opts.at.x, c[2] - a.opts.at.y) < 0.06);
          const t = c && P2("tableR").find(t => d(c, t) < 0.7);
          if (!c || !t || Math.hypot(a.opts.at.x - t[1], a.opts.at.y - t[2]) > 0.55) r["bad " + a.id] = false; // on a chair that is pulled up to a table
        }
      r.seated = n >= 4;
      const st = L.market.stranger;
      r.stranger = Math.hypot(st.x - 8, st.y - 5.5) > 1.0 && Math.hypot(st.x - 8, st.y - 5.5) < 1.5; // standing at the counter's outer edge
      return r;
    });
    check("dry cell: a round counter with stools, round tables with chairs pulled in, seated people on them, a low stage with a high stool, 1.5 ceilings", Object.values(plan).every(Boolean), plan);
    // ---- Berth Row's wear (round 5, R): flat puddles, a sick flickering lamp, dumps only in corners; nobody in a life scene walks into a prop ----
    const rowWear = await iv(() => {
      introGo("berth-row");
      sim(0.2);
      const r = {},
        L = LEVELS["berth-row"];
      r.puddles = L.props.filter(p => p[0] === "puddle").length >= 3;
      r.dump = L.props.filter(p => ["scrapHeap", "cargoBox", "crateStack"].includes(p[0])).length >= 3;
      r.sick = L.lamps.some(l => l.fl && l.c && l.c[2] < 160);
      r.lane = (() => {
        for (let x = 2; x <= 31; x += 0.25) if (![7.5, 8, 8.5].some(y => !propAt(x, y, 0.2))) return false; // a free lane at every step down the hall
        return true;
      })();
      let hits = 0;
      for (const q of LIFE.list)
        for (const id of q.sc.order) {
          const a = q.sc.actors[id];
          if (a.prop || a.item || a.ship) continue;
          for (let t = 0; t <= q.dur; t += 0.25) {
            const s = actorAt(q.sc, id, t);
            if (s.vis && !s.down && propAt(s.x, s.y, 0.12)) hits++;
          }
        }
      r.scenesClear = hits === 0;
      return r;
    });
    check("berth row wear: puddles, dumped cargo and scrap, a sick flickering lamp, a free lane all down the hall, no life scene walks into a prop", Object.values(rowWear).every(Boolean), rowWear);
    const anim = await iv(() => {
      const r = {};
      // life walks turn into their way, round corners and to their end facing: no snap or jump from one frame to the next
      for (const lv of ["berth-row", "dry-cell"]) {
        introGo(lv);
        for (const L of LIFE.list)
          for (const id of L.sc.order) {
            let p = null;
            for (let t = 0; t <= L.dur; t += 1 / 60) {
              const s = actorAt(L.sc, id, t);
              if (p && !s.down && (Math.abs(angDiff(p.fa, s.fa)) > 0.25 || Math.hypot(s.x - p.x, s.y - p.y) > 0.2)) {
                r[`snap ${lv} ${L.id}.${id} at ${t.toFixed(2)}`] = false;
                break;
              }
              p = s;
            }
          }
      }
      // a held broom is shorter than the one holding it
      const br = STAGE_ITEMS.broom;
      r.broom = br.Z * br.s > 0.5 && br.Z * br.s < 0.7;
      // talking to someone perched at the bar: they stay facing the bar and turn head and chest; the barkeep turns his body
      INTRO.lock = null;
      const talkTo = (x, y, a, who) => {
        P.x = x;
        P.y = y;
        P.a = a;
        CHAT.t = -1;
        const f = chatFind();
        if (!f || f.id !== who) return null;
        const L = f.L,
          fa0 = actorAt(L.sc, who, L.t).fa;
        chatStart(f);
        sim(0.8);
        const fa1 = actorAt(L.sc, who, L.t).fa,
          T = ACT.turnTo;
        endTalk();
        sim(0.8);
        return { turned: Math.abs(angDiff(fa0, fa1)), head: !!(T && T.id === who && T.k > 0.9), after: Math.abs(angDiff(fa0, actorAt(L.sc, who, L.t).fa)) };
      };
      const bd = talkTo(5.9, 5.6, 0, "bd");
      r.perched = !!bd && bd.turned < 0.01 && bd.head && !ACT.turnTo;
      const kp = talkTo(8, 4.5, Math.PI / 2, "kp");
      r.keeper = !!kp && kp.turned > 1 && !kp.head && kp.after < 0.05; // turns round to you, and back after
      if (!r.perched) r.bd = bd;
      if (!r.keeper) r.kp = kp;
      return r;
    });
    check("life acting: walks turn without snaps, a held broom at a person's scale, people at a bar or table turn their head to talk", Object.values(anim).every(Boolean), anim);
    // ---- round 5, W: the wear kit for a ship in disarray (js/04g-grime.js, 04a-light broken lamps, 04e broken props, 05c drip and short) ----
    const wear = await iv(() => {
      const r = {};
      INTRO.on = false;
      useLevel("wear-test");
      resetRoom(0);
      KC.off = true;
      S.armed = false;
      // grime on a wall: the face's texture is a painted copy (its far copies too); on the floor: the cell's tile is a painted copy
      const wr = WEAR[1 * MW + 5],
        base = wallTex(5, 1, 1, 1),
        worn = wr && wornTex(base, wr, 2, 0);
      r.wall = !!worn && worn !== base && worn.c.some((c, i) => c !== base.c[i] || worn.s[i] !== base.s[i]) && worn.mc[3] !== base.mc[3];
      const pt = CFL[3 * MW + 5];
      r.floor = !Object.values(FLOOR_TEX).flat().includes(pt) && !FLT.flat().includes(pt) && pt.mc[0] === pt.c && pt.c.includes(0);
      r.kinds = ["stain", "rust", "scorch", "crack", "patch", "stripe", "dirt", "puddle", "oil"].every(k => GRIME_K[k]);
      return r;
    });
    check("wear: grime is painted into copies of the wall and floor textures, far copies included (all nine kinds)", Object.values(wear).every(Boolean), wear);
    // ---- the wear kit on every surface (js/04g-grime.js faces, risers, ceilings; js/04h-wear.js level `wear`, worn piers and rails) ----
    const wear2 = await iv(() => {
      const r = {};
      GRIME_TEX.clear(); // (a cache shared by all places: start empty, so the count below is this place's own)
      useLevel("wear-test");
      resetRoom(0);
      const g = WEAR[9 * MW + 11]?.grime || [], // a gallery's face (a raised floor cell), its riser at (7, 15), the pier
        st = WEAR[15 * MW + 7]?.grime || [];
      r.face = g.some(m => m.g.k === "stain" && m.face === 1) && wornTex(WTEX.uShutD, WEAR[9 * MW + 11], 1, 0) !== WTEX.uShutD;
      r.riser = st.some(m => m.g.k === "scorch" && m.f === -1); // a riser hangs from its top: keyed as drawWalls keys it
      r.ceil = !Object.values(CEIL_SETS).flat().concat(CEILS).includes(CCL[10 * MW + 5]);
      const auto = wearGrime(LEVEL),
        ks = new Set(auto.map(e => e.k + (e.at ? "F" : e.ceil ? "C" : "W")));
      r.auto = ["dirtW", "cornerW", "stainW", "rustW", "edgeF", "laneF", "edgeC"].every(k => ks.has(k));
      r.pieces = ["Ir", "Id", "Ip"].every(k => WTEX[k] && WTEX[k].up) && ["Rust", "Dent", "Chain", "Tape", "Bent"].every(h => PROP_M["wellRail" + h + 3]);
      r.placed = PROPS.some(p => p.m === "wellRailChain1") && PROPS.filter(p => /^wellRail/.test(p.m)).every(p => p.hx > 0);
      r.shared = GRIME_TEX.size < auto.length; // cells that paint alike share one copy
      r.optIn = !LEVELS.training.wear && wearGrime(LEVELS.training).length === 0; // a level without `wear` gets none
      return r;
    });
    check("wear kit: grime on gallery faces, risers and ceilings; a level's `wear` adds base grime from its map; worn piers and rails", Object.values(wear2).every(Boolean), wear2);
    const lamps = await iv(() => {
      const r = {},
        L = k => LAMPS.find(l => l.fl === k);
      const seen = { buzz: new Set(), flicker: new Set(), dying: new Set() };
      for (let t = 0; t < 30; t += 1 / 30) {
        TIME = 200 + t;
        updLight();
        for (const k in seen) seen[k].add(lampLevel(L(k)) < 0.5 ? "low" : "high");
      }
      r.faults = Object.values(seen).every(s => s.size === 2); // each one dips and comes back
      // a dying lamp is dark most of the time, a buzzing one lit most of the time
      let dark = 0, lit = 0;
      for (let t = 0; t < 30; t += 0.1) {
        TIME = 300 + t;
        updLight();
        dark += lampLevel(L("dying")) < 0.5;
        lit += lampLevel(L("buzz")) === 1;
      }
      r.dying = dark > 200;
      r.buzz = lit > 250;
      const dead = LAMPS.find(l => l.dead);
      r.dead = !!dead && !glowLamps().includes(dead) && lmAt(dead.x, dead.y) < lmAt(2.5, 3.5) - 0.3;
      r.oldFlicker = lampLevel({ fl: 1 }) === flick;
      return r;
    });
    check("wear: broken lamps buzz, flicker and die out of step; a dead lamp gives no light or glow", Object.values(lamps).every(Boolean), lamps);
    const kit = await iv(() => {
      const names = "panelOpen cableHang ductDent fanStopped screenCracked pipeRag lampHang crateDump trashPile tarp bucketLeak".split(" ");
      const r = {};
      for (const n of names) {
        const M = PROP_M[n];
        if (!M || !PROPS.some(p => p.m === n) || M.Z * M.s > 0.8 || M.X * M.s > 1.01) r[n] = false;
      }
      r.walls = ["cableHang", "ductDent", "fanStopped", "screenCracked", "pipeRag", "lampHang", "panelOpen"].every(n => PROP_M[n].thru);
      return r;
    });
    check("wear: the broken props are there at real scale, wall fittings walk-through", Object.values(kit).every(Boolean), kit);
    const fx = await iv(() => {
      const r = {};
      fxClear();
      const step = n => {
        for (let i = 0; i < n; i++) {
          TIME += 1 / 60;
          FDT = 1 / 60;
          updWalk(1 / 60);
        }
      };
      Object.assign(P, { x: 4, y: 3.5, vx: 0, vy: 0 });
      const d = LIFE.fx.find(f => f.k === "drip"),
        sh = LIFE.fx.find(f => f.k === "short");
      d.t = 0;
      sh.t = 99;
      step(1);
      const drops = () => [...FXT.slice(0, FXC)].filter(i => i === FXK.drop.id).length;
      r.drop = drops() === 1;
      d.t = 99;
      let splashed = false;
      for (let i = 0; i < 60 && !splashed; i++) (step(1), (splashed = [...FXT.slice(0, FXC)].includes(FXK.splash.id)));
      step(2);
      r.splash = splashed && drops() === 0; // and the drop is gone
      fxClear();
      sh.t = 0;
      let most = 0,
        flash = false;
      for (let i = 0; i < 50; i++) (step(1), (most = Math.max(most, FXC)), (flash ||= DLIGHTS.some(l => l.k === "flash")));
      r.short = flash && most >= 3 && sh.pops === 0; // its fit ran: sparks, a flash, every crack done
      return r;
    });
    check("wear: a drip lets a drop fall that splashes on the deck; a shorting panel throws fits of sparks", Object.values(fx).every(Boolean), fx);
    check("intro: no page errors", ierrs.length === 0, ierrs.slice(0, 3));
    await ic.close();
};
