// smoke checks, section "intro", part 2 of 4: run by tools/smoke.js (node drift-game/tools/smoke.js --only intro)
// SMK carries smoke.js's helpers and the names earlier parts of this section made; a part gives later parts what they use.
module.exports = async SMK => {
  const { b, check, iv, start, door, life, lift, well } = SMK;
    // ---- the Well reads as clean architecture (content/levels/well.js, js/04d-berth.js, the far copies in 13-world) ----
    const clean = await iv(() => {
      const r = {};
      INTRO.on = false;
      introGo("well");
      // no lettering: no neon or lettered sign anywhere in the Well; the units and the bar are marked by their light
      r.noLetters = !PROPS.some(p => /^neon|^signBox/.test(p.m)) && !WTEX.A.up.c.some(c => c >= 16);
      // lined up: one world-aligned concrete look for every plain wall, and two floor looks (the slab, the stair's treads) besides the lift's
      const fl = new Set();
      for (let y = 0; y < 28; y++) for (let x = 0; x < MW; x++) if (MAP[y][x] === ".") fl.add(CFL[y * MW + x]);
      r.lined = WV.well.every(t => t.wa) && WTEX.w.wa && WTEX.uLoanD.up === WTEX.w && fl.size >= 3; // the slab, the treads, the lane to the docks (and the plaza's painted stains)
      // far copies: every texture has 64, 32, 16 and 8; the 16 copy of the Well's concrete keeps its joints whole (a full row and
      // column) and has no lone specks of another colour
      const c3 = WTEX.w.c3;
      let row = true, specks = 0;
      for (let i = 0; i < 16; i++) row = row && c3[i] === 15 && c3[i * 16] === 15;
      for (let y = 1; y < 16; y++) for (let x = 1; x < 16; x++) if (c3[y * 16 + x] !== 14) specks++;
      r.far = WTEX.w.mc.length === 4 && FLT[0][0].ms[3].length === 64 && row && specks === 0;
      // a unit's front is the face of the terrace over it (`faces`): from the market terrace, the loan sharks' door is drawn
      // under the top gallery's edge, its lit transom glowing
      Object.assign(P, { x: 7.5, y: 20.5, ex: 7.5, ey: 20.5, a: Math.PI, vx: 0, vy: 0 });
      renderWalk();
      let lit = 0; // the transom's glowing texels in the middle column (a glow keeps its colour 3 at any light)
      for (let y = 0; y < HZ; y++) if (FB[y * W + (W >> 1)] >= XE) lit++;
      r.faces = !!CUR.faces && WTEX[CUR.faces[20 * MW + 4]] === WTEX.uLoanD && lit >= 2;
      // lit by its lamps: a lamp over every bay's door on both floors, pools on a dark ground, lamplight amber
      r.lit = LEVEL.lamps.length >= 60 && LEVEL.amb >= 1.5 && LEVEL.warm > 0 && CUR.litz === LEVEL.ceil;
      return r;
    });
    check("well clean: no neon lettering; the units and the bar are marked by their light", clean.noLetters, clean);
    check("well clean: one world-aligned hull plate for every plain wall, one slab and one tread look on the floors", clean.lined, clean);
    check("far copies: textures have 16 and 8 copies that keep the Well's joints whole and drop lone specks", clean.far, clean);
    check("faces: a terrace's face takes a unit's front (level key `faces`), plain concrete above its first storey", clean.faces, clean);
    check("well clean: a lamp over every bay, pools of amber light on a dark ground, walls lit to the roof (`litz`)", clean.lit, clean);
    // ---- far floor lines: the lit teal lane from the lift runs on down the docks corridor, not cut off a few cells ahead
    // (floors take a copy along x and along y apart: 04-surfaces ripMaps, 13-world drawFloors / planeSpan) ----
    const lane = await iv(() => {
      INTRO.on = false;
      introGo("well");
      const far = [];
      for (const x of [17.6, 19.1, 21.3]) {
        Object.assign(P, { x, y: 25.5, ex: x, ey: 25.5, a: 0, pitch: 0, vx: 0, vy: 0 });
        renderWalk();
        let d = 0; // the farthest lit floor pixel in the middle columns, in cells ahead
        for (let y = Math.ceil(HZ) + 1; y < H; y++)
          for (let c = (W >> 1) - 2; c <= (W >> 1) + 2; c++) if (FB[y * W + c] >= XE) d = Math.max(d, (CHt * FV) / (y - HZ));
        far.push(+d.toFixed(1));
      }
      const R = FLOOR_TEX.dockF[0].rip || ripMaps(FLOOR_TEX.dockF[0]);
      return { far, reach: far.every(d => d > 10), keep: R.c[12].includes(27) && !!R.f[15] }; // squeezed along the lane it stays lit; squeezed both ways it dithers in
    });
    check("far floor lines: the Well's lit lane runs on 10+ cells ahead of you wherever you stand on it, and the floor's far copies keep it", lane.reach && lane.keep, lane);
    // ---- the Well's market floor: the bar is one front among many (content/levels/well.js, content/life/well.js) ----
    const market = await iv(() => {
      const r = {};
      INTRO.on = false;
      introGo("well");
      const G = WELL_GEO, SH = G.shops, ids = Object.keys(SH).filter(k => SH[k].n);
      // ten trades on the plaza besides the bar: wall fronts and bays with their own looks, a galley bay with a counter, four stalls in two rows
      r.trades = ["noodle", "water", "repair", "parts", "suits", "pawn", "board", "broth", "packs", "cloth", "ration"].every(k => SH[k]) ? true : ids;
      r.fronts = WTEX[CUR.faces[4 * MW + 8]] === WTEX.uWatD && WTEX[CUR.faces[12 * MW + 7]] === WTEX.uRepD && WTEX[CUR.faces[12 * MW + 24]] === WTEX.uPartD && WTEX[CUR.faces[16 * MW + 11]] === WTEX.uFoodW && MAP[2][10] === "q" && MAP[2][9] === "p";
      r.stalls = G.stalls.length === 4 && G.stalls.every(s => PROPS.some(p => /^stall/.test(p.m) && Math.hypot(p.x - s.x, p.y - s.y) < 0.1)) && new Set(PROPS.filter(p => /^stall/.test(p.m)).map(p => p.m)).size >= 4;
      r.goods = ["bayRoof", "potStove", "waterTank", "workbench", "scrapHeap", "barStool", "noticeBoard"].every(m => PROPS.some(p => p.m === m));
      // every trade has a lamp of its own within reach, and the plaza's lamps come in many colours (the bar's amber is one of them)
      const near = (x, y, d) => LEVEL.lamps.filter(l => Math.hypot(l.x - x, l.y - y) < d);
      r.lit = ids.every(k => near(SH[k].x, SH[k].y, 1.6).length > 0);
      r.colours = new Set(LEVEL.lamps.filter(l => l.y < 15 && l.x > 8 && l.x < 24 && l.hang).map(l => l.c.join())).size >= 8;
      // people work them: someone stands within reach of at least nine of the trades, and each has a talk
      const folk = [];
      for (const L of LIFE.list) for (const id of L.sc.order) { const a = L.sc.actors[id]; if (a && !a.item && !a.prop && !a.hidden) folk.push(actorAt(L.sc, id, 0.01)); }
      const manned = ids.filter(k => folk.some(f => Math.hypot(f.x - SH[k].x, f.y - SH[k].y) < 1.7));
      r.manned = manned.length >= 9 ? true : manned;
      // the axis from the stair's foot to the bar stays clear, and the bar's door is still where the quest points
      let clear = true;
      for (let y = 9.5; y > 3.2; y -= 0.25) for (const x of [15.2, 16, 16.8]) if (PROPS.some(p => p.hx > 0 && Math.abs(p.x - x) < p.hx + 0.2 && Math.abs(p.y - y) < p.hy + 0.2)) clear = false;
      r.axis = clear;
      // you can walk the west lane behind the stalls, from the water kiosk to the repair shop
      Object.assign(P, { x: 10.6, y: 5, a: Math.PI / 2, vx: 0, vy: 0 });
      keys.KeyW = true; sim(4); keys.KeyW = false;
      r.lane = P.y > 10 ? true : [P.x, P.y];
      return r;
    });
    check("well market: ten trades round the plaza besides the bar (noodle counter, water kiosk, repair shop, parts, suit patcher, pawn counter, job boards, four stalls), each with its own front, light, goods and people; the axis to the bar stays clear", Object.values(market).every(v => v === true), market);
    // ---- round 4: the Well is a ship's hall, not a mall (content/levels/well.js, content/life/well.js, js/04d-berth.js) ----
    const station = await iv(() => {
      const r = {};
      INTRO.on = false;
      introGo("well");
      const G = WELL_GEO, fh = (x, y) => CUR.fh[y * MW + x];
      // no drain (it read as a waste pit) on the plaza
      r.noDrain = !PROPS.some(p => p.m === "drainGrate");
      // every shop with a keeper is a bay: three open cells at the level of the floor before it, a counter at its mouth, a roof
      // of plate (the plaza's, cut into a terrace) or a low ceiling of its own (the top galleries', cut into the outer wall)
      const bays = Object.entries(G.bays);
      r.bays = bays.length === 5 && bays.every(([, b]) => b.cells.length === 3 && b.cells.every(([x, y]) => MAP[y][x] === "." && fh(x, y) === b.h));
      r.roofed = bays.every(([, b]) => b.cells.every(([x, y]) => (b.ceil ? CUR.ch[y * MW + x] === b.h + b.ceil : PROPS.some(p => p.m === "bayRoof" && (p.x | 0) === x && (p.y | 0) === y))));
      r.counters = bays.every(([, b]) => PROPS.some(p => p.m === "counterShop" && b.cells.some(([x, y]) => Math.hypot(p.x - x - 0.5, p.y - y - 0.5) < 0.75)));
      // the keepers stand inside (the clerk, the store keeper, the cook, the fixer, the parts trader), their customers outside;
      // each stall keeper stands in her booth
      const at = id => { for (const L of LIFE.list) if (L.sc.actors[id]) return actorAt(L.sc, id, 0.01); };
      const inBay = (b, id) => { const f = at(id); return !!f && G.bays[b].cells.some(([x, y]) => (f.x | 0) === x && (f.y | 0) === y); };
      const keepers = { hall: "clerk", store: "kp", noodle: "ck", repair: "tk", parts: "tr" };
      r.inside = Object.entries(keepers).every(([b, id]) => inBay(b, id)) ? true : Object.entries(keepers).filter(([b, id]) => !inBay(b, id)).map(v => v[1]);
      r.outside = [["hall", "q1"], ["store", "by"], ["noodle", "et"], ["parts", "pb"]].every(([b, id]) => at(id) && !inBay(b, id));
      r.booths = ["ka", "kb", "kc", "kr"].every((id, i) => { const f = at(id), st = G.stalls[[0, 1, 2, 3][i]]; return f && Math.hypot(f.x - st.x, f.y - st.y) < 0.3; });
      // you can walk into a bay through the open end of its mouth (a room, not a picture): the repair shop's
      Object.assign(P, { x: 9.6, y: 12.9, a: Math.PI, vx: 0, vy: 0 });
      keys.KeyW = true; sim(1.5); keys.KeyW = false;
      r.walkIn = P.x < 8.9 ? true : [P.x, P.y];
      // a ship's structure: the piers are braced steel frames (tile I), a girder crosses the hall on every pair, the walls are
      // hull plate with a rib on each cell edge and a pipe run, no cloth awnings anywhere, hazard strips at the stair heads
      r.frames = G.piers.every(([x, y]) => MAP[y][x][0] === "I" && MAP[y][G.W - 1 - x][0] === "I") && !!WTEX.I.up;
      r.girders = PROPS.filter(p => p.m === "girder4" && p.z + fh(p.x | 0, p.y | 0) > 6).length === 25;
      r.plate = WTEX.w.wa && WV.well.length > 1 && WV.well.every(t => t.wa);
      r.noCloth = !PROPS.some(p => /^awning/.test(p.m)) && !PROP_M.awning2;
      r.hazard = PROPS.filter(p => p.m === "hazardStrip").length >= 8;
      return r;
    });
    check("well, a station: no drain on the plaza; the shops with a keeper are bays (roofed, a counter at the mouth) with the keeper inside and the customers outside, stall keepers in their booths; you can walk into a bay; truss piers, roof girders, hull plate, hazard strips, no awnings", Object.values(station).every(v => v === true), station);
    // the Dry Cell: nothing loose on the floor that isn't furniture, the hull's pipes run through it
    const barTidy = await iv(() => {
      INTRO.on = false;
      introGo("dry-cell");
      return { noScrap: PROPS.filter(p => p.m === "scrap").length <= 1, // one: the broken stool's seat (round 5)
 pipes: PROPS.filter(p => p.m === "pipeRun").length >= 6 };
    });
    check("dry cell: no scrap heap on the bar's floor (but the one broken stool); a pipe run along its south wall", barTidy.noScrap && barTidy.pipes, barTidy);
    // Berth Row: the hall's west end is a sealed bulkhead (tile F), hazard strips before it and on the lift's sill; the walls keep their looks
    const rowEnd = await iv(() => {
      INTRO.on = false;
      introGo("berth-row");
      const hz = PROPS.filter(p => p.m === "hazardStrip");
      return { bulkhead: MAP[7][0] === "F" && MAP[8][0] === "F" && !!WTEX.F, strips: hz.filter(p => p.x < 2).length === 2 && hz.filter(p => p.x > 31).length === 2 };
    });
    check("berth row: a sealed bulkhead at the hall's west end, hazard strips before it and on the lift's sill", rowEnd.bulkhead && rowEnd.strips, rowEnd);
    // ---- the way to the docks: a cargo corridor off the deck that ends in the shut docks gate ----
    const docks = await iv(() => {
      const r = {};
      INTRO.on = false;
      introGo("well");
      const D = WELL_GEO.dock, fh = (x, y) => CUR.fh[y * MW + x];
      let open = true;
      for (let x = D.x0; x <= D.x1; x++) for (let y = D.y0; y <= D.y1; y++) if (MAP[y][x] !== "." || fh(x, y) !== 3) open = false;
      r.corridor = open && D.x1 - D.x0 >= 8 && D.y1 - D.y0 === 2; // long, three cells wide (cargo), level with the deck
      // its own lower ceiling (and the lift car's): per-cell ceilings on these cells only, the hall keeps its roof
      r.ceils = !!CUR.ch && CUR.ch[25 * MW + 35] === 5 && CUR.ch[25 * MW + 20] === LEVEL.ceil && Math.abs(CUR.ch[29 * MW + 15] - 4.2) < 0.01;
      // marked by colour: the banded wall, the lit lane on the floor from the lift, cold lamps; pipes, trolleys and cargo in it
      r.signs = MAP[D.y0 - 1][35] === "d" && MAP[D.y1 + 1][35] === "d" && CFL[25 * MW + 35] === FLOOR_TEX.dockF[0] && CFL[25 * MW + 20] === FLOOR_TEX.dockF[0] && LEVEL.lamps.filter(l => l.x > 30 && l.c[2] > l.c[0]).length >= 3;
      r.cargo = PROPS.filter(p => p.m === "trolley").length >= 2 && PROPS.filter(p => p.m === "pipeRun").length >= 8 && PROPS.some(p => p.m === "cargoBox" && p.x > 30);
      // the gate at its end is shut: wall cells with the gate's look, and walking at it stops you
      const GD = DOORS[25 * MW + D.x1 + 1];
      r.gate = [D.y0, D.y1].every(y => MAP[y][D.x1 + 1] === "g") && !!WTEX.g.up && !!GD && GD.hold === 0; // leaves either side of a held door
      Object.assign(P, { x: 27.5, y: 25.5, a: 0, vx: 0, vy: 0 });
      keys.KeyW = true; sim(2.5); r.enter = P.x > 31 ? true : P.x;
      sim(6); keys.KeyW = false;
      r.shut = P.x > 38 && P.x < D.x1 + 1.5 && LEVEL.id === "well" ? true : P.x;
      // a warden stands before it and turns you back, with a talk
      const L = LIFE.list.find(l => l.id === "dockgate"), w = L && actorAt(L.sc, "dg", 0.01);
      r.warden = !!w && Math.hypot(w.x - D.gate[0], w.y - D.gate[1]) < 2 && L.state === "run" && /closed/i.test((CHATS[(LIFE_CHAT.dockgate || {}).dg] || {}).text || "");
      // people come out of it: the dynamo hands start their walk inside the corridor
      const dy = LIFE.list.find(l => l.id === "dynamo"), d1 = actorAt(dy.sc, "d1", 0.01), d1b = actorAt(dy.sc, "d1", 30);
      r.passing = d1.x > D.x0 && d1b.x < D.x0;
      return r;
    });
    check("well docks: a cargo corridor off the deck under its own low ceiling, marked by its colour (banded walls, a lit lane from the lift), pipes, trolleys and cargo, people coming out of it; at its end the docks gate with a door in it, shut, and a warden who turns you back", Object.values(docks).every(v => v === true), docks);
    const exit = await iv(() => {
      const r = {};
      if (!LEVELS["dry-cell"])
        addLevel({ id: "dry-cell", name: "Stub", w: 8, h: 8, rects: [[1, 1, 6, 6]], spawn: [1.5, 1.5, 0], arrive: [4.5, 4.5, 1], air: { fog: 0.2, dens: 0.1, fc: [20, 24, 36], hi: 0.3, hr: 0.3, lc: [255, 168, 92] }, amb: 1, gain: 2, setups: [{ name: "x", foes: [] }] });
      introGo("well");
      const A = LEVELS["dry-cell"].arrive || LEVELS["dry-cell"].spawn;
      const o = WELL_GEO.barDoor.out;
      P.x = WELL_GEO.barDoor.x + (o[0] - WELL_GEO.barDoor.x) * 0.55; P.y = WELL_GEO.barDoor.y + (o[1] - WELL_GEO.barDoor.y) * 0.55; P.a = o[2] + Math.PI;
      sim(0.3);
      r.prompt = $("prompt").textContent.includes("The Dry Cell");
      promptCB();
      sim(2.2);
      r.loaded = LEVEL.id === "dry-cell" && Math.hypot(P.x - A[0], P.y - A[1]) < 0.3;
      r.clear = INTRO.fade < 0.05;
      introGo("well");
      return r;
    });
    // floor heights: your floor falls down the stair, the renderer draws it, people stand on it; other levels stay flat
    const fhs = await iv(() => {
      const r = {};
      INTRO.on = false;
      introGo("well");
      const hAt = (x, y) => {
        P.x = P.ex = x;
        P.y = P.ey = y;
        renderWalk();
        return [PF, FHV === CUR.fh];
      };
      const a = hAt(16, 24.5), b = hAt(16, 16.5), c = hAt(16, 6.5);
      r.falls = a[0] === 3 && b[0] === 1.5 && c[0] === 0;
      r.on = a[1] && b[1];
      // walking down the stair the eye moves smoothly (the floor is steps; the eye ramps over them)
      let worst = 0, last = null;
      FHV = CUR.fh;
      for (let y = 23.5; y > 9; y -= 0.25) {
        const h = fhAt(16, y);
        if (last !== null) worst = Math.max(worst, Math.abs(h - last));
        last = h;
      }
      r.smooth = worst < 0.1;
      // over the rail the floor below is a storey lower, and a floor is flat right up to a ledge (no ramp into the drop or the wall)
      r.shaft = fhAt(6.5, 16.5) === fhAt(3.5, 16.5) - 1.5;
      r.ledge = fhAt(4.95, 16.5) === 3 && fhAt(5.05, 16.5) === 1.5;
      // a person on the deck is lifted by the difference between the floors
      PF = fhAt(16, 6.5);
      r.lift = FHO(16, 24.5) === 3;
      useLevel("training");
      resetRoom(4);
      renderWalk();
      r.flat = FHV === null && PF === 0 && !CUR.fh && FHO(5, 5) === 0;
      return r;
    });
    check("floor heights: the floor under you falls down the stair, smooth, flat up to each ledge, the floor past a rail a storey lower, anything standing higher is lifted; the training deck stays flat", Object.values(fhs).every(Boolean), fhs);
    // the Well's wear (round 5): dead and flickering lamps, a leak with a bucket, dumps; the life scenes' people never walk through a prop
    const wellWear = await iv(() => {
      introGo("well");
      const r = {},
        P0 = LEVEL.props.filter(q => ["bucketLeak", "crateDump", "tarp", "trashPile", "barrel", "cable"].includes(q[0]));
      r.lamps = LEVEL.lamps.some(l => l.fl) && LEVEL.fx.some(f => f.k === "drip");
      r.props = P0.length >= 8 && LEVEL.props.some(q => q[0] === "bucketLeak");
      r.clear = true;
      for (const L of LIFE.list)
        for (const id of L.sc.order) {
          const a = L.sc.actors[id];
          if (a.prop || a.ship) continue;
          for (let t = 0; t <= L.dur; t += 0.5) {
            const s = actorAt(L.sc, id, t);
            if (s && s.vis && P0.some(q => Math.hypot(s.x - q[1], s.y - q[2]) < 0.45)) r.clear = false;
          }
        }
      return r;
    });
    check("well wear: lamps flicker, a drip leaks, props lie about, and no life scene walks through them", Object.values(wellWear).every(Boolean), wellWear);
    // round 7: the wear shows from across the hall
    const wellRot = await iv(() => {
      introGo("well");
      const r = {},
        G = LEVEL.grime,
        on = (x, y) => WEAR[y * MW + x] && (WEAR[y * MW + x].grime || []).length > 0;
      r.heavy = G.length >= 150 && G.filter(g => g.k === "streaks").length >= 40 && G.filter(g => g.k === "walk").length >= 10;
      r.strong = G.filter(g => g.a >= 1).length >= 80; // given a strength of their own, to show from the far side
      r.faces = MAP[10][8] === "." && on(8, 10) && on(23, 4) && on(21, 15); // paint on the galleries' faces (open cells), the burnt unit, the landing's face
      r.piers = on(5, 6) && on(26, 14) && on(12, 2);
      r.rails = ["wellRailTape1", "wellRailChain1", "wellRailBent1"].every(m => PROPS.some(p => p.m === m && p.hx > 0)) && PROPS.some(p => /^wellRailRust/.test(p.m));
      r.cables = PROPS.filter(p => p.m === "trussCable").length >= 4;
      r.lamps = LEVEL.lamps.filter(l => l.fl || l.dead).length >= 11;
      r.burnt = CUR.faces[4 * MW + 23] === "uShutD" && !LEVEL.lamps.some(l => Math.hypot(l.x - 22.2, l.y - 4.5) < 0.3);
      r.leak = PROPS.some(p => p.m === "pipeRag" && p.y > 10 && p.y < 11) && LEVEL.fx.filter(f => f.k === "drip").length >= 2 && G.some(g => g.k === "puddle" && g.at[1] > 10 && g.at[1] < 11);
      r.screen = PROPS.some(p => p.m === "screenCracked");
      // nothing solid of the new junk on the axis from the stair to the bar or on the lit lane
      r.axis = !PROPS.some(p => p.hx > 0 && !/^wellRail|^wellPost|^hazard/.test(p.m) && p.x > 14.7 && p.x < 17.3 && p.y > 3 && p.y < 9.5);
      return r;
    });
    check("well rot: heavy run-off on the walls, gallery faces and piers, walked lines on the floors, broken and worn rails, cables off the trusses, more dead lamps, a burnt unit, a leak with its puddle, a dead screen; the axis stays clear", Object.values(wellRot).every(Boolean), wellRot);
    check("well: E on the Dry Cell's door fades out and loads that level at its arrive", Object.values(exit).every(Boolean), exit);
    const bar = await iv(() => {
      const r = {};
      r.warns = [];
      INTRO.on = true; // the Well checks above switch the intro and its quest off
      introQuest(true);
      INTRO.step = 3;
      INTRO.met = false;
      INTRO.waited = true; // he is already there (the wait for him is checked below)
      introGo("dry-cell");
      const A = LEVEL.arrive;
      Object.assign(P, { x: A[0], y: A[1], a: A[2] });
      sim(0.5);
      r.loaded = LEVEL.id === "dry-cell" && LEVEL.exits[0].to === "well" && INTRO.step === 5;
      r.exit = !!CUR.things.find(t => t.n === "The Well");
      r.quest = QUEST_LOG[0].steps[2].done() && !QUEST_LOG[0].steps[3].done() && stepText(trackedStep()) === "Meet the man at the bar" && !!trackedStep().where();
      r.people = LIFE.list.length >= 6 && LIFE.list.every(q => (q.loop && q.state === "run") || q.event); // all but the man's walk in (round 4)
      r.noWarns = LIFE.list.every(q => cutCheck(q.sc.name, undefined, q.sc).filter(w => !/off screen|behind a wall|camera/.test(w.m)).length === 0);
      const st = personById("stranger");
      r.stranger = !!st && st.wear && st.wear.cowl === 15;
      // walking up to him starts the talk by itself, with his one line, then the card, then you are free
      P.x = 9.5;
      P.y = 7.6;
      P.a = Math.atan2(st.y - P.y, st.x - P.x);
      sim(10, () => {
        if (TALK.p) return false;
        P.x += Math.cos(P.a) * 0.03;
        P.y += Math.sin(P.a) * 0.03;
      });
      r.talk = !!TALK.p && TALK.p.id === "stranger" && TALK.say.text === "You're the runner, yeah?";
      talkPick(0);
      sim(1.5);
      // no card here now: he says to walk with him, the quest moves on to following him, he goes to the door and out
      r.card = !INTRO.lock && INTRO.met && INTRO.docks === 1 && QUEST_LOG[0].steps[3].done() && trackedStep().t === INTRO_DATA.docks.step;
      sim(1.2);
      r.go = st.bark === INTRO_DATA.docks.go;
      Object.assign(P, { x: 4.6, y: 6.5 }); // you follow (left behind, he would wait for you)
      sim(14);
      r.free = !INTRO.lock && $("cutTitle").style.display !== "flex" && $("cutFade").style.display === "none" && !personById("stranger") && INTRO.manLv === 1;
      // and the door out leads back to the Well, arriving where its level says
      const ex = CUR.things.find(t => t.n === "The Well");
      P.x = ex.x + 1;
      P.y = ex.y;
      P.a = Math.PI;
      sim(0.3);
      ex.f();
      sim(2.5);
      r.back = LEVEL.id === "well" && !INTRO.lock && !!INTRO.man && INTRO.man === personById("stranger"); // he waits outside
      INTRO.docks = 0; // (the checks after this one are of the intro before the walk)
      introGo("well");
      return r;
    });
    check("intro: the Dry Cell loads, the compass moves on to the man, coming close makes him say his line, then he says to walk with him and goes out (no card here), you are free; the door leads back and he waits outside", Object.values(bar).every(v => (Array.isArray(v) ? !v.length : v)), bar);
    // the Dry Cell's wear (round 5): the leak's pool, the heap and the empties are there, and the paths and scene marks stay clear
    const dryWear = await iv(() => {
      introGo("dry-cell");
      const ms = LEVEL.props.map(p => p[0]);
      const marks = [[2.6, 6.5], [4.6, 6.5], [6.5, 6.5], [9.5, 7.6], [10.8, 5.9], [8, 3.4], [6.6, 4.4], [11.6, 6.4], [9.2, 8.2], [11, 8]];
      return {
        wear: ["scrap", "crateStack", "crateDump", "trashPile", "pipeRag", "bucketLeak"].every(m => ms.includes(m)) && LEVEL.grime.length >= 6 && LEVEL.lamps.some(l => l.fl),
        clear: marks.every(([x, y]) => spotFree(x, y, 0.28)),
      };
    });
    check("intro: the Dry Cell is worn (a leak and bucket, stains, a dump, a failing lamp) and its paths and scene marks stay clear", Object.values(dryWear).every(Boolean), dryWear);
  Object.assign(SMK, { lane, market, docks, bar });
};
