// smoke checks, section "speed": run by tools/smoke.js (node drift-game/tools/smoke.js --only speed)
// SMK carries smoke.js's helpers and the names earlier parts of this section made; a part gives later parts what they use.
module.exports = async SMK => {
  const { URL, ctx, check } = SMK;
    const sc = await ctx(),
      sp = await sc.newPage(),
      serrs = [];
    sp.on("pageerror", e => serrs.push(e.message));
    await sp.goto(URL + "#intro");
    await sp.waitForTimeout(700);
    const sv = f => sp.evaluate(f);
    // ---- smoke and speed (builder P): the intro's places cost about what the training deck does ----
    const speed = await sv(() => {
      // a place's frame: the quickest of a few frames at each of 4 ways from where you come in (the quickest is what the
      // place costs, whatever else the machine is busy with), summed
      const cost = id => {
        KC.off = true;
        INTRO.on = id !== "training";
        INTRO.lock = null;
        if (id === "training") (useLevel("training"), resetRoom(0));
        else introGo(id);
        S.armed = false;
        while (LAZY.length) warmModels(50);
        let sum = 0;
        for (let k = 0; k < 4; k++) {
          let best = 1e9;
          for (let i = 0; i < 12; i++) {
            if (i === 0 && window.gc) gc(); // each frame leaves native memory that only a collection frees: do it outside the timing
            TIME += 1 / 60;
            FDT = 1 / 60;
            Object.assign(P, { x: CUR.spawn[0], y: CUR.spawn[1], a: CUR.spawn[2] + (k * Math.PI) / 2, vx: 0, vy: 0 });
            const t0 = performance.now();
            updWalk(1 / 60);
            renderWalk();
            present();
            if (i > 3) best = Math.min(best, performance.now() - t0);
            mdx = mdy = 0;
          }
          sum += best;
        }
        return sum / 4;
      };
      const r = {}; // two rounds, each place keeps its quicker one
      for (let round = 0; round < 2; round++)
        for (const id of ["training", "berth-row", "well", "dry-cell", "docks"]) r[id] = Math.min(r[id] ?? 1e9, cost(id));
      // and the crowd's bodies: walking into the Well builds only the poses its people stand and walk in (their sets are lazy),
      // not some 35 each (before: 1,736 bodies and 1,700 models queued to mesh, a 2 s stall and a minute of slow frames)
      const vp = voxPerson;
      let built = 0;
      voxPerson = (...a) => (built++, vp(...a));
      const lazy0 = LAZY.length;
      introGo("well");
      voxPerson = vp;
      r.wellBodies = built;
      r.wellQueued = LAZY.length - lazy0;
      r.crowd = built < 200 && LAZY.length - lazy0 < 200;
      // and the cheap paths: clear air marches nothing, the warm wash is a table in the finish, not a layer
      introGo("berth-row");
      hazeClear();
      renderWalk();
      r.clearAir = HZBOX[4] === 0;
      washLight(0.4, STAGE.warm.hue);
      r.washTable = GPU ? true : POST.wash === WASHL; // (on the graphics card it still goes through the layer)
      present();
      r.washOff = POST.wash === null;
      introGo("dry-cell");
      r.window = !!CUR.view && CUR.view.sky.pc instanceof Uint16Array && !CUR.view.sky.px; // laid out by columns
      for (const k of ["training", "berth-row", "well", "dry-cell", "docks"]) r[k] = +r[k].toFixed(2);
      return r;
    });
    check(
      "intro speed: Berth Row, the Well, the Dry Cell and the docks each draw within 1.5x the training deck's frame; clear air, the warm wash and the fleet window take their cheap paths; the Well's crowd builds only the bodies it shows",
      ["berth-row", "well", "dry-cell", "docks"].every(k => speed[k] <= speed.training * 1.5) && speed.clearAir && speed.washTable && speed.washOff && speed.window && speed.crowd,
      speed,
    );
    // ---- no holes (engine round, E1): no pixel of a frame is left undrawn or given the wrong ceiling, in any intro place ----
    const holes = await sv(() => {
      // every pixel of a frame must be drawn this frame, and by the surface its ray meets: fill the picture with a value no
      // colour has, draw, and count what survives; and a pixel the row pass gave the level's ceiling must lie under a cell
      // that has that ceiling. Spots: cells spread over the place and cells within 2 of a door; doors shut, then half open
      const MAGIC = 65535,
        r = {};
      for (const id of ["training", "berth-row", "well", "dry-cell", "docks"]) {
        INTRO.on = id !== "training";
        INTRO.lock = null;
        if (id === "training") (useLevel("training"), resetRoom(0));
        else introGo(id);
        INTRO.lock = null;
        const walk = [],
          near = [],
          doors = Object.values(DOORS);
        for (let y = 0; y < MH; y++)
          for (let x = 0; x < MW; x++)
            if ((MAP[y][x] === "." || MAP[y][x] === "D") && !(CUR.nowalk && CUR.nowalk[y * MW + x]))
              (doors.some(d => Math.abs(d.x - x) + Math.abs(d.y - y) <= 2) ? near : walk).push([x, y]);
        const spots = near.filter((_, i) => i % Math.ceil(near.length / 30) === 0); // (up to 30 of them)
        for (let i = 0; i < 12; i++) spots.push(walk[Math.floor(((i + 0.5) / 12) * walk.length)]);
        let undrawn = 0,
          wrongCeil = 0,
          views = 0,
          at = null;
        for (const open of [0, 0.5]) {
          for (const d of doors) d.open = open;
          spots.forEach(([cx, cy], i) => {
            for (let k = 0; k < 4; k++) {
              const x = cx + [0.5, 0.25, 0.75][i % 3],
                y = cy + [0.5, 0.7, 0.3][i % 3];
              Object.assign(P, { x, y, ex: x, ey: y, a: ((k + (i % 2) / 2) * Math.PI) / 2 + 0.07, pitch: [0, -25, 20][(i + k) % 3], vx: 0, vy: 0 });
              FB.fill(MAGIC);
              renderWalk();
              views++;
              let bad = 0;
              const CE = (CUR.ceil || 1) - PF;
              for (let j = 0; j < W * H; j++) {
                if (FB[j] === MAGIC) (undrawn++, bad++);
                else if (CHV && !COVER[j] && j < HZ * W) {
                  // the level's ceiling, drawn by rows: where the ray meets that plane
                  const px = j % W,
                    cam = (2 * px) / W - 1,
                    rd = ((CE - CHt) * FV) / (HZ - ((j / W) | 0)),
                    fx = CX + rd * (DX + PX * cam),
                    fy = CY + rd * (DY + PY * cam);
                  let ok = false;
                  for (const [ox, oy] of [[0, 0], [0.05, 0], [-0.05, 0], [0, 0.05], [0, -0.05]]) {
                    const mx = Math.floor(fx + ox),
                      my = Math.floor(fy + oy);
                    if (mx >= 0 && my >= 0 && mx < MW && my < MH && Math.abs(CHV[my * MW + mx] - PF - CE) < 0.011) ok = true;
                  }
                  if (!ok) (wrongCeil++, bad++);
                }
              }
              if (bad && !at) at = [x, y, +P.a.toFixed(2), P.pitch, open];
            }
          });
        }
        for (const d of doors) d.open = 0;
        P.pitch = 0;
        r[id] = { views, undrawn, wrongCeil, at };
      }
      return r;
    });
    check(
      "no holes: in the training deck and every intro place, from spots all over and beside every door (shut and half open), each pixel is drawn this frame, and the level's ceiling only shows under cells that have it",
      Object.values(holes).every(h => h.views > 50 && h.undrawn === 0 && h.wrongCeil === 0),
      holes,
    );
    check("speed: no page errors", serrs.length === 0, serrs.slice(0, 3));
};
