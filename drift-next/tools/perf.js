// Our own time per frame, on the processor: node drift-next/tools/perf.js [--big] [--place ID] ["x,z,yaw" ...]
// It walks and turns a little at each spot, ticks the place as in play, and times only our scripts, waiting for the card outside the clock.
// --big: a made-up place at the limits (20,000 boxes, 60 lamps, 12 people of 15 limbs, 30 doors), to see what the engine itself can take.
// (The window is tiny so that the stand-in for a graphics card is quick; our own work does not depend on its size.)
// It cannot say how long a real graphics card needs: the machine that runs this has none. Instead it counts the card's work: shadow maps drawn
// a frame (512 x 512 points each) with the boxes in them, and at the end the points and shadow reads of each picture level.
const { chromium } = require("playwright");
const path = require("path");
const args = process.argv.slice(2),
  big = args.includes("--big") && !!args.splice(args.indexOf("--big"), 1),
  at = args.indexOf("--place"),
  place = at >= 0 ? args.splice(at, 2)[1] : null,
  FRAMES = 60;
// the made-up place: a hall 60 m long with 15 rooms on each side
function bigPlace() {
  window.sceneTick = () => {}; // (the real people stay at home)
  addPlace("perf-big", () => {
    const hall = new Room("hall", [0, 0, 60, 4]),
      rooms = [hall],
      movers = [],
      portals = [],
      fill = (r, n, x0, z0, x1, z1) => {
        r.box(x0, -0.2, z0, x1, 0, z1, 14, { kind: "deck" });
        r.box(x0, 2.6, z0, x1, 2.8, z1, 15);
        for (let i = r.list.length; i < n; i++) {
          const x = lerp(x0, x1, hash(i * 3.3 + x0)),
            z = hash(i * 1.7) < 0.5 ? z0 + 0.05 : z1 - 0.15,
            y = hash(i * 5.1 + z0) * 2.4,
            s = 0.02 + hash(i * 7.7) ** 3 * 0.5;
          r.box(x, y, z, x + s, y + s * 0.6, z + 0.1, i % 16, { solid: i % 5 === 0 });
        }
      };
    fill(hall, 5000, 0, 0, 60, 4);
    for (let i = 0; i < 15; i++) hall.lamp(2 + i * 4, 2.5, 2, { power: 5 });
    for (let i = 0; i < 30; i++) {
      const s = i % 2,
        x = (i >> 1) * 4,
        z = s ? 4.2 : -5.2,
        r = new Room("r" + i, [x, z, x + 4, z + 5]);
      fill(r, 500, x, z, x + 4, z + 5);
      r.lamp(x + 2, 2.4, z + 2.5, {});
      if (i % 2) r.lamp(x + 1, 1.2, z + 1, { reach: 2, c: [0.3, 0.7, 1] });
      r.sees = [hall];
      hall.sees.push(r);
      const d = new Mover("door" + i, hall, [x + 2, 0, s ? 4.1 : -0.1]);
      d.box(-0.5, 0, -0.03, 0.5, 2, 0.03, 3);
      d.open = i % 7 ? 0 : 1;
      movers.push(d);
      portals.push({ rooms: [hall, r], box: [x + 1.5, 0, s ? 4 : -0.2, x + 2.5, 2, s ? 4.2 : 0], door: d });
      rooms.push(r);
    }
    const t = { now: 0 };
    for (let p = 0; p < 12; p++)
      for (let k = 0; k < 15; k++) {
        const m = new Mover("p" + p + "." + k, hall, [4 + p * 4.5, k * 0.12, 1 + (p % 3)]);
        m.person = true;
        m.mat = matMove(...m.at);
        for (let i = 0; i < 6; i++) m.box(-0.1, i * 0.02, -0.1, 0.1, i * 0.02 + 0.02, 0.1, i, { solid: false, kind: "cloth" });
        m.tick = () => (m.mat[12] = m.at[0] + Math.sin(t.now + p) * 0.5);
        movers.push(m);
      }
    movers[0].tick = dt => (t.now += dt);
    return { name: "big", rooms, movers, portals, spawn: [2, 2, 0] };
  });
}
(async () => {
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--enable-precise-memory-info", "--js-flags=--expose-gc"] }), // prettier-ignore
    p = await b.newPage({ viewport: { width: 192, height: 108 } });
  p.on("pageerror", e => console.log("ERR", e.message));
  p.on("console", m => m.type() === "error" && console.log(m.text().slice(0, 300)));
  await p.addInitScript(() => (window.requestAnimationFrame = () => 0));
  await p.goto("file://" + path.resolve(__dirname, "../index.html"));
  if (big) await p.evaluate(`(${bigPlace})()`);
  const out = await p.evaluate(
    ([place, spots, FRAMES]) => {
      const res = { rows: [] },
        px = new Uint8Array(4),
        wait = () => gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
      DRAW.auto = false;
      let t0 = performance.now();
      if (place) (placeOpen(place), PLACE.ready && PLACE.ready());
      if (place) bodyPlace(...PLACE.spawn);
      res.open = place ? performance.now() - t0 : 0;
      res.boxes = PLACE.rooms.reduce((n, r) => n + r.list.length, 0) + PLACE.movers.reduce((n, m) => n + m.list.length, 0);
      res.lamps = PLACE.rooms.reduce((n, r) => n + r.lamps.length, 0);
      res.movers = PLACE.movers.length;
      res.rooms = PLACE.rooms.length;
      if (!spots.length) {
        spots.push([...PLACE.spawn]);
        for (const r of [...PLACE.rooms].sort((a, b) => b.list.length - a.list.length).slice(0, 4))
          for (const yaw of [0, 2.4]) spots.push([(r.bounds[0] + r.bounds[2]) / 2, (r.bounds[1] + r.bounds[3]) / 2, yaw]);
      }
      let calls = 0;
      const real = gl.drawArraysInstanced;
      gl.drawArraysInstanced = function (...a) {
        calls++;
        real.apply(gl, a);
      };
      // (a few frames first, so the browser has turned our scripts into fast code, as it has a second after you start)
      for (let i = 0; i < 80; i++) {
        if (i % 10 === 0) bodyPlace(...spots[(i / 10) % spots.length].slice(0, 3));
        tick(1 / 120);
        drawFrame(bodyCam(1), 0);
        if (i % 4 === 0) wait();
      }
      for (const s of spots) {
        bodyPlace(s[0], s[1], s[2]);
        const draw = [],
          play = [];
        drawFrame(bodyCam(1), 0);
        wait();
        if (window.gc) gc();
        const heap = performance.memory.usedJSHeapSize;
        calls = 0;
        let maps = 0,
          shades = 0;
        for (let i = 0; i < FRAMES; i++) {
          BODY.yaw += 0.01;
          const a = performance.now();
          tick(1 / 120);
          tick(1 / 120);
          const cam = bodyCam(1);
          const c = performance.now();
          drawFrame(cam, i / 60);
          const d = performance.now();
          play.push(c - a);
          draw.push(d - c);
          wait();
          maps += DRAW.made;
          shades += DRAW.shades;
        }
        const mid = v => [...v].sort((x, y) => x - y)[v.length >> 1],
          sum = draw.map((v, i) => v + play[i]);
        res.rows.push({ at: s.map(v => +v.toFixed(1)).join(","), draw: mid(draw), drawWorst: Math.max(...draw), play: mid(play), playWorst: Math.max(...play), all: mid(sum), worst: Math.max(...sum), calls: calls / FRAMES, maps: maps / FRAMES, shades: shades / FRAMES, boxes: DRAW.count, rooms: SEEN.length, kb: (performance.memory.usedJSHeapSize - heap) / 1024 / FRAMES }); // prettier-ignore
      }
      res.levels = LEVELS;
      res.error = gl.getError();
      return res;
    },
    [big ? "perf-big" : place, args.map(a => a.split(",").map(Number)), FRAMES],
  );
  console.log(`${out.boxes} boxes, ${out.lamps} lamps, ${out.movers} movers, ${out.rooms} rooms${out.open ? `; opening the place ${out.open.toFixed(0)} ms` : ""}${out.error ? "; GL ERROR " + out.error : ""}`); // prettier-ignore
  console.log("our ms per frame (middle / worst); draw calls, boxes and rooms drawn; memory per frame");
  for (const r of out.rows)
    console.log(`${r.at.padEnd(18)} draw ${r.draw.toFixed(2)} / ${r.drawWorst.toFixed(2)}  play ${r.play.toFixed(2)} / ${r.playWorst.toFixed(2)}  all ${r.all.toFixed(2)} / ${r.worst.toFixed(2)}  ${r.calls.toFixed(0)} calls  ${r.boxes} boxes  ${r.rooms} rooms  ${r.maps.toFixed(1)} maps of ${r.shades.toFixed(0)} boxes  ${r.kb.toFixed(1)} KB`); // prettier-ignore
  const worst = Math.max(...out.rows.map(r => r.worst)),
    mid = Math.max(...out.rows.map(r => r.all));
  console.log(
    `slowest spot ${mid.toFixed(2)} ms, worst frame ${worst.toFixed(2)} ms. Not measured: the graphics card's own time.`,
  );
  // the most work a level can ask of the card: every point lit by as many lamps as the level allows, each with a still and a moving shadow
  for (const [name, w, h, up] of [["computer 1920x1080", 1920, 1080, 2], ["iPhone 2532x1170", 2532, 1170, 3]]) // prettier-ignore
    console.log(`${name}: ` + out.levels.map((l, i) => { const n = Math.floor(w / (up + l.up)) * Math.floor(h / (up + l.up)); return `${i}: ${(n / 1e6).toFixed(2)}M points, ${((n * l.most * l.taps * 2) / 1e6).toFixed(0)}M shadow reads, ${l.live} maps`; }).join("; ")); // prettier-ignore
  await b.close();
})();
