// the page side of tools/people.js
const T = (() => {
  const cam = (eye, at, fov = 0.75) => {
    const d = [at[0] - eye[0], at[1] - eye[1], at[2] - eye[2]];
    return { eye, yaw: Math.atan2(d[2], d[0]), pitch: Math.atan2(d[1], Math.hypot(d[0], d[2])), fov };
  };
  // a sheet of pictures: cells w x h, cut from the middle of the frame
  const sheet = (cols, rows, w, h) => {
    const c = document.createElement("canvas");
    c.width = cols * w;
    c.height = rows * h;
    const g = c.getContext("2d");
    let n = 0;
    return {
      add(cm, label) {
        drawFrame(cm, 0);
        const x = (n % cols) * w,
          y = Math.floor(n / cols) * h,
          s = cv.height / h;
        g.drawImage(cv, (cv.width - w * s) / 2, 0, w * s, cv.height, x, y, w, h);
        g.fillStyle = "#e8dcc4";
        g.font = "13px monospace";
        g.fillText(label || "", x + 6, y + 15);
        n++;
      },
      url: () => c.toDataURL("image/png"),
    };
  };
  const stageOpen = () => {
    if (PLACE.id !== "people-test") placeOpen("people-test");
    SCENES.place = PLACE;
    SCENES.actors = {};
    SCENES.items = {};
    peopleClear();
    PLACE.movers = PLACE.movers.filter(m => !m.name.startsWith("furn"));
    peopleObstacles();
    bodyPlace(30, 30, 0);
  };
  const run = (secs, fn) => {
    for (let t = 0; t < secs; t += 1 / 60) {
      for (const p of PEOPLE) (personMove(p, 1 / 60), personPose(p, 1 / 60));
      itemsStep(1 / 60);
      fn && fn(t);
    }
  };
  const make = (id, x = 0, z = 0, yaw = Math.PI / 2) => personMake({ id, ...FOLK[id], x, z, yaw });
  const chair = (h, z) => {
    const m = furnitureMake({ kind: "stool", x: 0, z, h, w: 0.34, d: 0.3 }, 9);
    m.room = PLACE.rooms[0];
  };
  const POSES = {
    stand: p => {},
    walk: p => personWalk(p, [[0, 3]], 0.95),
    sit: p => personSit(p, { x: 0, z: -0.34 * p.k, h: 0.42, yaw: Math.PI / 2 }),
    floor: p => (personSit(p, { x: 0, z: -0.5 * p.k, h: 0.04, yaw: Math.PI / 2 }), armLap(p, 0), armLap(p, 1)),
    crouch: p => (p.crouchWant = 1),
    lean: p => (p.leanWant = 0.45),
    reach: p => armTouch(p, 1, [-0.15, 1.3, 0.5], [0, 0, 1], 0.8, 0.05, "palm"),
    "reach up": p => armTouch(p, 0, [0.3, 1.9, 0.25], [0, 0, 1], 0.8, 0.05, "palm"),
    point: p => armHold(p, 1, [-0.3, 0.3, 0.55], [0, 0, 1], [1, 0, 0], 0.7, 0.8),
    cross: p => (armHold(p, 1, [0.07, 0.13, 0.19], [1, 0.25, -0.1], [0, 0, -1], 0.7, 0.3), armHold(p, 0, [-0.08, 0.08, 0.22], [-1, 0.2, -0.1], [0, 0, -1], 0.7, 0.3)),
    "open palms": p => (armHold(p, 0, [0.28, 0.12, 0.34], [0, 0, 1], [0, 1, 0], 0.7, 0), armHold(p, 1, [-0.28, 0.12, 0.34], [0, 0, 1], [0, 1, 0], 0.7, 1)),
    "look left": p => personLook(p, [3, 1.5, 0.5]),
  };
  return {
    cam,
    poses() {
      const out = [];
      stageOpen();
      // everyone in a row, from the front
      const ids = Object.keys(FOLK);
      let s = sheet(1, 1, 1280, 720);
      ids.forEach((id, i) => make(id, (i - (ids.length - 1) / 2) * 0.68, 0));
      run(1);
      s.add(cam([0, 1.15, 5.3], [0, 0.88, 0], 0.62));
      out.push(["line", s.url()]);
      // faces
      s = sheet(5, 2, 256, 300);
      for (const p of PEOPLE) {
        const h = p.head();
        for (const q of PEOPLE) q.hidden = q !== p;
        run(0.02);
        s.add(cam([h[0] + 0.28, h[1] - 0.08, 0.85], [h[0], h[1] - 0.15, 0], 0.62), p.id);
      }
      out.push(["faces", s.url()]);
      for (const [who, list] of [["ketch", Object.keys(POSES).slice(0, 6)], ["maret", Object.keys(POSES).slice(6)]]) {
        s = sheet(6, 3, 213, 320);
        const rows = [[], [], []];
        for (const name of list) {
          stageOpen();
          const p = make(who);
          if (name === "sit") chair(0.42, -0.34 * p.k);
          POSES[name](p);
          run(name === "walk" ? 1.3 : 2.4);
          const z = p.pos[2],
            y = name === "floor" ? 0.55 : 0.9;
          rows[0].push([cam([0, 1.2, z + 2.6], [0, y, z], 0.72), name + " front", p.id, name]);
          rows[1].push([cam([2.6, 1.2, z], [0, y, z], 0.72), name + " side", p.id, name]);
          rows[2].push([cam([0.7, 1.55, z + 0.95], [0, name === "floor" ? 0.55 : name === "sit" ? 0.9 : 1.2, z - 0.1], 0.75), name + " close", p.id, name]);
          // draw this pose's three views now, into their places
          rows[0][rows[0].length - 1].push(shot(rows[0][rows[0].length - 1][0]));
          rows[1][rows[1].length - 1].push(shot(rows[1][rows[1].length - 1][0]));
          rows[2][rows[2].length - 1].push(shot(rows[2][rows[2].length - 1][0]));
        }
        const c = document.createElement("canvas");
        c.width = 6 * 300;
        c.height = 3 * 420;
        const g = c.getContext("2d");
        rows.forEach((r, j) =>
          r.forEach((q, i) => {
            g.drawImage(q[4], i * 300, j * 420);
            g.fillStyle = "#e8dcc4";
            g.font = "14px monospace";
            g.fillText(q[1], i * 300 + 6, j * 420 + 16);
          }),
        );
        out.push(["poses-" + who, c.toDataURL()]);
      }
      return out;
    },
    walks() {
      const out = [];
      const strip = (name, who, setup, times, view) => {
        stageOpen();
        const p = make(who, 0, 0);
        if (name === "sit") chair(0.42, -0.34 * p.k);
        setup(p);
        const s = sheet(times.length > 8 ? Math.ceil(times.length / 2) : times.length, times.length > 8 ? 2 : 1, 200, 360);
        let k = 0;
        run(times[times.length - 1] + 0.02, t => {
          if (k < times.length && t >= times[k]) {
            s.add(view(p), times[k].toFixed(2));
            k++;
          }
        });
        out.push([name, s.url()]);
      };
      const side = p => cam([2.7, 1.1, p.pos[2]], [0, 0.85, p.pos[2]], 0.72);
      const seq = (a, d, n) => Array.from({ length: n }, (_, i) => a + i * d);
      strip("walk", "w1", p => personWalk(p, [[0, 4]], 0.95), seq(1.0, 0.09, 14), side);
      strip("start", "w1", p => personWalk(p, [[0, 4]], 0.95), seq(0, 0.14, 12), side);
      strip("stop", "w1", p => personWalk(p, [[0, 1.4]], 0.95), seq(1.0, 0.14, 12), side);
      strip("slow", "hob", p => personWalk(p, [[0, 4]], 0.55), seq(1.0, 0.13, 14), side);
      strip("turn", "w1", p => (p.face = -Math.PI / 2), seq(0, 0.12, 12), () => cam([0.8, 1.4, 2.6], [0, 0.8, 0], 0.72));
      strip("sit", "ilse", p => personSit(p, { x: 0, z: -0.34 * p.k, h: 0.42, yaw: Math.PI / 2 }), seq(0, 0.2, 10), () => cam([2.6, 1.1, -0.2], [0, 0.75, -0.2], 0.72));
      return out;
    },
    // frames of one person in the hall
    scene(who, t0, t1, n, view) {
      placeOpen("berth-row");
      bodyPlace(11, 7.5, -Math.PI / 2);
      sceneTick(1 / 60);
      const times = Array.from({ length: n }, (_, i) => t0 + ((t1 - t0) * i) / Math.max(1, n - 1)),
        cols = n > 4 ? Math.ceil(n / 2) : n,
        s = sheet(cols, n > 4 ? 2 : 1, 1280 / cols < 320 ? 320 : 1280 / cols, 420);
      let t = 0;
      for (const at of times) {
        while (t < at) (sceneTick(1 / 60), (t += 1 / 60));
        const p = PEOPLE.find(q => q.id === who),
          [x, , z] = p.pos,
          in_ = z < 1.7 ? 1 : -1,
          face = Math.cos(p.yaw),
          along = view === "w" ? -1 : view === "e" ? 1 : face > 0.3 ? 1 : -1;
        let eye = view === "side" ? [x + 1.7, 1.3, z + in_ * 0.25] : view === "close" ? [x + along * 0.85, 1.35, z + in_ * 0.8] : [x + along * 1.3, 1.45, z + in_ * 1.45];
        const ty = p.sit > 0.5 ? (p.seat.h < 0.2 ? 0.4 : 0.7) : 1.0;
        if (view && view.includes(",")) {
          // "dx,dy,dz[,height]": looked at from that offset, at the person's middle or that height
          const [dx, dy, dz, h] = view.split(",").map(Number);
          s.add(cam([x + dx, dy, z + dz], [x, h || ty, z], 0.72), at.toFixed(2));
        } else s.add(cam(eye, [x, ty, z], view === "close" ? 0.72 : 0.78), at.toFixed(2));
      }
      return s.url();
    },
    check(secs, story, place = "berth-row") {
      placeOpen(place);
      const home = place === "berth-row";
      // with "story": you are dressed and out in the hall, so Vos gets up and goes
      if (story) ((QUEST.on = QUEST.dressed = true), bodyPlace(22.2, 1.7, 0));
      else bodyPlace(...(home ? [11, 7.5, -Math.PI / 2] : PLACE.spawn));
      sceneTick(1 / 60);
      const worst = {},
        note = (k, v, t) => {
          if (!worst[k] || v > worst[k].v) worst[k] = { v, t: +t.toFixed(1), n: worst[k] ? worst[k].n : 0 };
          worst[k].n++;
        },
        solids = [];
      for (const r of PLACE.rooms) for (const b of r.list) if (b.solid) solids.push([...boxTurn(b).lo, ...b.hi, r.name]);
      for (const m of PLACE.movers) if (m.name.startsWith("furn")) for (const b of m.list) if (b.solid) solids.push([b.a[0] + m.at[0], b.a[1], b.a[2] + m.at[2], b.b[0] + m.at[0], b.b[1], b.b[2] + m.at[2], m.name]); // prettier-ignore
      const samples = m => {
        if (m.pts) return m.pts;
        const seen = new Map();
        for (const b of m.list)
          for (const i of [0, 1, 0.5]) for (const j of [0, 1, 0.5]) for (const k of [0, 1, 0.5]) {
            if ((i === 0.5) + (j === 0.5) + (k === 0.5) === 1 || (i === 0.5) + (j === 0.5) + (k === 0.5) === 2) continue;
            const q = [lerp(b.a[0], b.b[0], i), lerp(b.a[1], b.b[1], j), lerp(b.a[2], b.b[2], k)];
            seen.set(q.map(v => Math.round(v * 70)).join(), q);
          }
        return (m.pts = [...seen.values()]);
      };
      const W = (m, q) => [0, 1, 2].map(i => m.mat[i] * q[0] + m.mat[4 + i] * q[1] + m.mat[8 + i] * q[2] + m.mat[12 + i]);
      // how deep a world point lies in one of a mover's boxes
      const inMover = (m, w) => {
        const d = [w[0] - m.mat[12], w[1] - m.mat[13], w[2] - m.mat[14]],
          l = [0, 4, 8].map(c => d[0] * m.mat[c] + d[1] * m.mat[c + 1] + d[2] * m.mat[c + 2]);
        let best = 0;
        for (const b of m.list) best = Math.max(best, Math.min(l[0] - b.a[0], b.b[0] - l[0], l[1] - b.a[1], b.b[1] - l[1], l[2] - b.a[2], b.b[2] - l[2]));
        return best;
      };
      const planted = {},
        last = {};
      let t = 0,
        frames = 0,
        steps = 0,
        cost = 0;
      const touches = {};
      while (t < secs) {
        const t0 = performance.now();
        sceneTick(1 / 60);
        if (home) PLACE.doors.S4.tick(1 / 60);
        cost += performance.now() - t0;
        t += 1 / 60;
        frames++;
        for (const p of PEOPLE) {
          p.feet.forEach((f, i) => {
            const m = p.parts.foot[i],
              key = p.id + i,
              ball = W(m, [0, -BONE.ankle * p.k, BONE.ball * p.k]);
            if (f.swing === 0 && p.sit < 0.01) {
              if (!planted[key]) (planted[key] = ball), steps++;
              else if (f.heel >= 0) note("slide " + p.id, Math.hypot(ball[0] - planted[key][0], ball[2] - planted[key][2]), t);
              note("sole off floor " + p.id, Math.abs(Math.min(ball[1], W(m, [0, -BONE.ankle * p.k, -0.055 * p.k])[1]) - f.gy), t);
            } else planted[key] = null;
          });
          for (const a of p.arms)
            if (a.kind === "world" || a.kind === "lap") {
              if (a.t >= 1) {
                note("hand off target " + p.id + " " + (a.side > 0 ? "L" : "R"), a.err, t);
                touches[p.id] = (touches[p.id] || 0) + 1;
              }
            }
          if (last[p.id]) note("moved in one frame " + p.id, Math.hypot(p.pos[0] - last[p.id][0], p.pos[2] - last[p.id][1]), t);
          last[p.id] = [p.pos[0], p.pos[2]];
        }
        if (frames % 15) continue;
        for (const p of PEOPLE) {
          if (p.hidden) continue;
          const parts = p.movers.filter(m => !m.hidden && m.part !== "eyes" && m.part !== "iris");
          const near = solids.filter(s => s[0] < p.pos[0] + 1.3 && s[3] > p.pos[0] - 1.3 && s[2] < p.pos[2] + 1.3 && s[5] > p.pos[2] - 1.3);
          for (const m of parts) {
            const cx = m.mat[12], cy = m.mat[13], cz = m.mat[14],
              close = near.filter(s => s[0] < cx + 0.55 && s[3] > cx - 0.55 && s[2] < cz + 0.55 && s[5] > cz - 0.55 && s[1] < cy + 0.55 && s[4] > cy - 0.55);
            if (close.length)
            for (const q of samples(m)) {
              const w = W(m, q);
              for (const s of close) {
                const d = Math.min(w[0] - s[0], s[3] - w[0], w[1] - s[1], s[4] - w[1], w[2] - s[2], s[5] - w[2]);
                if (d > 0.025) note(`in ${s[6]}: ${p.id} ${m.part.replace(/\.\d/, "")}`, d, t);
              }
            }
          }
          // own arms into own trunk and legs
          const body = parts.filter(m => /chest|pelvis|head|thigh|skirt/.test(m.part));
          for (const m of parts.filter(m => /hand|forearm/.test(m.part)))
            for (const q of samples(m)) {
              const w = W(m, q);
              for (const o of body) {
                if (Math.hypot(w[0] - o.mat[12], w[1] - o.mat[13], w[2] - o.mat[14]) > 0.6) continue;
                const d = inMover(o, w);
                if (d > 0.025) note(`self: ${p.id} ${m.part.replace(/\.\d/, "")} in ${o.part}`, d, t);
              }
            }
          for (const q of PEOPLE) {
            if (q === p || q.hidden || Math.hypot(q.pos[0] - p.pos[0], q.pos[2] - p.pos[2]) > 1) continue;
            for (const m of parts)
              for (const pt of samples(m)) {
                const w = W(m, pt);
                for (const o of q.movers) if (!o.hidden && Math.hypot(w[0] - o.mat[12], w[1] - o.mat[13], w[2] - o.mat[14]) < 0.55) {
                  const d = inMover(o, w);
                  if (d > 0.025) note(`person: ${p.id} in ${q.id}`, d, t);
                }
              }
          }
        }
      }
      const rows = Object.entries(worst).filter(([k, v]) => !/moved|slide|sole|hand/.test(k) || true).sort((a, b) => a[0].localeCompare(b[0]));
      const over = k => (/slide/.test(k) ? 0.02 : /sole/.test(k) ? 0.02 : /moved/.test(k) ? 0.04 : 0.04);
      return [
        `${secs}s, ${PEOPLE.length} people, ${steps} footfalls, sceneTick ${(cost / frames).toFixed(3)} ms a frame`,
        "OVER THE LIMIT:",
        ...rows.filter(([k, v]) => v.v > over(k)).map(([k, v]) => `  ${k}: ${(v.v * 100).toFixed(1)} cm at ${v.t}s (${v.n} samples)`),
        "worst hands / slide / floor:",
        ...rows.filter(([k]) => /hand|slide|sole|moved/.test(k)).map(([k, v]) => `  ${k}: ${(v.v * 100).toFixed(2)} cm`),
        "touching samples: " + JSON.stringify(touches),
      ].join("\n");
    },
  };
  function shot(cm) {
    drawFrame(cm, 0);
    const c = document.createElement("canvas");
    c.width = 300;
    c.height = 420;
    const s = cv.height / 420;
    c.getContext("2d").drawImage(cv, (cv.width - 300 * s) / 2, 0, 300 * s, cv.height, 0, 0, 300, 420);
    return c;
  }
})();
