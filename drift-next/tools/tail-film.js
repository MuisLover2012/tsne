// A walk through a deck of the Scrap Tail as you would see it: from the way in to the goal, doors opened, as pictures (frames for a clip).
//   node drift-next/tools/tail-film.js OUTDIR SEED HULL [SECONDS] [FPS] [SIZE] [FROM: share of the way skipped]     then: ffmpeg -framerate FPS -i OUTDIR/%04d.jpg clip.mp4
const { chromium } = require("playwright");
const path = require("path"), fs = require("fs"); // prettier-ignore
const [out, seed, hull, secs = "8", fps = "20", size = "960x540", from = "0"] = process.argv.slice(2);
(async () => {
  const [w, h] = size.split("x").map(Number),
    b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] }),
    p = await b.newPage({ viewport: { width: w, height: h } });
  p.on("pageerror", e => console.log("ERR", e.stack.slice(0, 400)));
  p.on("console", m => m.type() === "error" && console.log(m.text().slice(0, 400)));
  await p.addInitScript(() => (window.requestAnimationFrame = () => 0));
  await p.goto("file://" + path.resolve(__dirname, "../index.html"));
  fs.mkdirSync(out, { recursive: true });
  const info = await p.evaluate(
    ([seed, hull]) => {
      const run = tailRunMake(+seed, { hull });
      tailGo(run, 0);
      document.getElementById("start").hidden = true;
      PLAYING = true;
      const W = TAIL.W, P = W.plan, goal = P.rooms.find(r => r.role === "goal") || P.rooms.reduce((a, r) => (r.dist > a.dist ? r : a)); // prettier-ignore
      // rooms from the way in to the goal, by the fewest doors
      const back = { [P.entry]: null }, q = [P.entry]; // prettier-ignore
      while (q.length) {
        const r = q.shift();
        for (const d of P.doors) if (d.kind !== "crawl" && (d.a === r || d.b === r)) { const o = d.a === r ? d.b : d.a; if (!(o in back)) ((back[o] = [r, d]), q.push(o)); } // prettier-ignore
      }
      const legs = [];
      for (let r = goal.id; back[r]; r = back[r][0]) legs.unshift(back[r][1]);
      FOES.list.forEach(f => (f.K = { ...f.K }));
      const pts = [];
      let at = P.entry;
      for (const d of legs) {
        const o = d.a === at ? d.b : d.a, near = W.kits[at].doors.find(q => q.door.id === d.id), far = W.kits[o].doors.find(q => q.door.id === d.id); // prettier-ignore
        if (near) pts.push([near.inX, near.inZ]);
        if (far) pts.push([far.inX, far.inZ]);
        at = o;
      }
      const g = W.kits[goal.id].anywhere && W.kits[goal.id].anywhere();
      pts.push(g ? [g.x ?? g[0], g.z ?? g[1]] : [(goal.x0 + goal.x1) / 2, (goal.z0 + goal.z1) / 2]);
      if (hull === "crank") for (const n of new Set(P.rooms.map(r => r.power))) callSafe("power", tailPower, n, true); // (as after a turn at the crank)
      window.TOUR = { pts, i: 0, yaw: 0, stuck: 0 };
      bodyPlace(0.95, 0, 0);
      return { ship: run.ship, tale: run.tale, truth: run.truth, troubles: run.troubles, company: run.company, rooms: P.rooms.length, legs: legs.length };
    },
    [seed, hull],
  );
  console.log(JSON.stringify(info));
  await p.evaluate(() => PLAYTEST.step(3, 20)); // (who lives here is made)
  const n = +secs * +fps, skip = +from; // prettier-ignore
  for (let i = -Math.round(n * (skip / Math.max(0.01, 1 - skip))); i < n; i++) {
    const url = await p.evaluate(
      ([DT, draw]) => {
       const steps = Math.max(1, Math.round(DT * 20)), dt = DT / steps; // prettier-ignore
       for (let s = 0; s < steps; s++) {
        const K = TOUR, W = TAIL.W, t = K.pts[K.i]; // prettier-ignore
        for (const d of W.plan.doors) { const [x, z] = d.ax ? [d.line, d.at] : [d.at, d.line]; if (len2(x - BODY.x, z - BODY.z) < 3.2) callSafe("open", tailOpen, d.id); } // prettier-ignore
        // (held up too long: on to the next point)
        if (t && (K.stuck = len2(BODY.x - (K.lx ?? 1e3), BODY.z - (K.lz ?? 0)) < 0.25 ? K.stuck + dt : ((K.lx = BODY.x), (K.lz = BODY.z), 0)) > 1.6) (bodyPlace(t[0], t[1], K.yaw), (K.stuck = 0), (K.jumps = (K.jumps || 0) + 1));
        if (t) {
          if (len2(t[0] - BODY.x, t[1] - BODY.z) < 0.45) (K.i++, (K.way = []));
          else {
            K.fake ||= { way: new Float32Array(128), ways: 0, wayI: 0 };
            // the foes' own way-finding, for you
            Object.assign(K.fake, { p: { x: BODY.x, z: BODY.z }, body: { r: 0.27 } });
            if ((K.again = (K.again || 0) - dt) < 0) ((K.again = 0.4), callSafe("way", navWay, K.fake, t[0], t[1]), (K.fake.wayI = 0));
            const f = K.fake; let gx = t[0], gz = t[1]; // prettier-ignore
            if (f.ways) {
              while (f.wayI < f.ways - 1 && len2(f.way[f.wayI * 2] - BODY.x, f.way[f.wayI * 2 + 1] - BODY.z) < 0.6) f.wayI++;
              ((gx = f.way[f.wayI * 2]), (gz = f.way[f.wayI * 2 + 1]));
            }
            const yaw = Math.atan2(gz - BODY.z, gx - BODY.x);
            K.yaw += clamp(turnTo(K.yaw, yaw), -2.4 * dt, 2.4 * dt);
            BODY.yaw = K.yaw + Math.sin((K.t = (K.t || 0) + dt) * 0.7) * 0.1;
            BODY.pitch = 0.02 + Math.sin(K.t * 0.45) * 0.05;
            const off = Math.abs(turnTo(K.yaw, yaw));
            KEYS.KeyW = off < 0.7;
          }
        } else KEYS.KeyW = false;
        FIGHT.hp = FIGHT.max;
        TAIL.air && (TAIL.air.left = Math.max(TAIL.air.left, 200));
        PLAYTEST.step(dt, Math.round(1 / dt));
       }
        if (!draw) return null;
        const cam = bodyCam(1);
        useLook(cam);
        drawFrame(cam, TOUR.t || 0);
        return cv.toDataURL("image/jpeg", 0.9);
      },
      [1 / +fps, i >= 0],
    );
    if (url) fs.writeFileSync(path.join(out, String(i).padStart(4, "0") + ".jpg"), Buffer.from(url.split(",")[1], "base64"));
  }
  console.log(hull, "came to point", ...(await p.evaluate(() => [TOUR.i, "of", TOUR.pts.length, "jumps", TOUR.jumps || 0])));
  await b.close();
})();
