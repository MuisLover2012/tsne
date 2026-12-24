// The space fight, played by scripted pilots at 60 steps a second: node drift-next/tools/flight.js [seeds] (NODE_PATH=$(npm root -g)), about 15 s.
// "dodge" (sees all) must win with 3 plates or more nearly always; "human" (looks 4 times a second, is wrong one time in four) and "novice" (swings
// blindly, dashes at half) must win some and lose some; "straight" (flies at them, never dodges) must lose. Then: no hit from outside your view, the
// three skills, a wreck as cover, and the buttons for thumbs with real touches at two phone sizes. --pics DIR: pictures of those
const { chromium } = require("playwright");
const args = process.argv.slice(2),
  pics = args.includes("--pics") ? args[args.indexOf("--pics") + 1] : null,
  seeds = (/^\d/.test(args[0] || "") ? args[0] : "7,21,99,5,1234,777,31,4242,88,1001").split(",").map(Number),
  url = "file://" + require("path").resolve(__dirname, "../index.html") + "#place-flight",
  bad = [],
  say = (ok, words) => (ok || bad.push(words), console.log(`${ok ? "ok  " : "FAIL"} ${words}`));
(async () => {
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] }),
    open = async o => {
      const p = await b.newPage(o);
      p.on("pageerror", e => say(false, e.message));
      p.on("console", m => m.type() === "error" && say(false, m.text().slice(0, 300)));
      await p.addInitScript(() => (window.requestAnimationFrame = () => 0));
      await p.goto(url);
      return p;
    },
    p = await open({ viewport: { width: 480, height: 270 } });
  // ---- the fight ----
  let turned = 0;
  for (const who of ["dodge", "human", "novice", "straight"]) {
    const a = await p.evaluate(([who, seeds]) => ((PLAYING = true), (HUD.menu = null), seeds.map(s => HELMTEST.play(who, 240, s))), [who, who === "straight" ? seeds.slice(0, 3) : seeds]),
      won = a.filter(o => o.end === "won"),
      n = a.length,
      good = { dodge: won.length >= n * 0.9 && won.filter(o => o.plates > 2).length >= n * 0.9, human: won.length > 0 && won.length < n, novice: won.length > 0 && won.length < n, straight: !won.length }[who]; // prettier-ignore
    turned = Math.max(turned, ...a.map(o => o.fair[1]));
    say(good || n < 6, `${who.padEnd(8)} won ${won.length} of ${n}; plates left ${a.map(o => o.plates).join(" ")}; ${Math.round(a.reduce((q, o) => q + o.secs, 0) / n)} s; ${Math.round(a.reduce((q, o) => q + o.past, 0) / n)} close passes`);
  }
  say(turned < 1.25, `every hit came from inside the view (the furthest ${Math.round(turned * 57)} degrees from its middle)`);
  // ---- what you learn ----
  const s = await p.evaluate(() => {
    const H = HELM, S = SPACE.ship, out = {}, step = (n, f) => { for (let i = 0; i < n; i++) (f && f(i), (time += 1 / 60), tick(1 / 60)); }; // prettier-ignore
    const fresh = () => (spFightAgain(), step(200), S.vel.fill(0)),
      e = () => RAIDERS.find(q => q.on),
      volley = (n, d) => { for (const q of SPSHOTS) q.on = false; for (let i = 0; i < n; i++) spShotNew(S.at[0] + SPAX.f[0] * d, S.at[1] + SPAX.f[1] * d + (i - n / 2) * 0.4, S.at[2] + SPAX.f[2] * d, -SPAX.f[0], -SPAX.f[1], -SPAX.f[2], 50, 0.95, SP_RGB.fan, false); }; // prettier-ignore
    const press = k => ((KEYS[k] = true), step(1), (KEYS[k] = false));
    const slow = () => { fresh(); volley(3, 14); step(2); press("Space"); let w = 1; step(20, () => (w = Math.min(w, H.world))); return w; }; // prettier-ignore
    SKILLED.lent = false;
    SKILLED.got = {};
    out.noBlink = slow();
    SKILLED.lent = true;
    out.blink = slow();
    fresh();
    H.lock = e();
    step(60);
    e().open = 0;
    for (let i = 0; i < 3; i++) e()["xyz"[i]] = S.at[i] + SPAX.f[i] * 70;
    volley(12, 24);
    const hull = (e().hull = 250), hits = H.hits; // prettier-ignore
    press("KeyR");
    step(30, () => (out.caught = Math.max(out.caught || 0, H.caught)));
    const hurt = H.hits - hits;
    step(60);
    out.net = [hull - Math.max(0, e() ? e().hull : 0), hurt];
    // boost along the wreck, then let go
    fresh();
    const h = PLACE.space.hits[1], l = len3(h.b[0] - h.a[0], h.b[1] - h.a[1], h.b[2] - h.a[2]), w = h.a.map((v, i) => (h.b[i] - v) / l); // prettier-ignore
    for (const q of RAIDERS) ((q.on = false), (q.thing.hidden = true));
    for (let i = 0; i < 3; i++) S.at[i] = h.a[i];
    S.at[1] += h.r + 20;
    H.aim[0] = Math.atan2(w[2], w[0]);
    H.aim[1] = Math.asin(w[1]);
    KEYS.KeyW = KEYS.ShiftLeft = true;
    step(80, () => (H.en = 100));
    KEYS.ShiftLeft = false;
    let v = 0;
    step(30, () => (v = Math.max(v, len3(...S.vel))));
    KEYS.KeyW = false;
    out.sling = v;
    // a wreck between you: it does not shoot
    fresh();
    const q = e(), m = h.a.map((x, i) => (x + h.b[i]) / 2); // prettier-ignore
    let shots = 0;
    for (const s of SPSHOTS) s.on = false;
    step(90, () => { S.at[0] = m[0]; S.at[1] = m[1]; S.at[2] = m[2] - 80; S.vel.fill(0); q.x = m[0]; q.y = m[1]; q.z = m[2] + 80; q.vx = q.vy = q.vz = 0; shots += SPSHOTS.filter(s => s.on && !s.mine).length; }); // prettier-ignore
    out.cover = shots;
    // eight close ones load the heavy shot
    fresh();
    H.charge = 0;
    for (let i = 0; i < 8; i++) helmCharge();
    H.en = 0;
    H.enT = 9;
    press("KeyK");
    step(4);
    out.full = [SPSHOTS.some(s => s.on && s.full), H.charge];
    SKILLED.lent = false;
    return out;
  });
  say(s.noBlink > 0.99 && s.blink < 0.3, `a dash at the last instant slows the world to ${s.blink.toFixed(2)} (not learned: ${s.noBlink.toFixed(2)})`);
  say(s.caught > 8 && s.net[0] > 30 && !s.net[1], `caught ${s.caught} shots of 12, gave them back: ${Math.round(s.net[0])} off its hull, ${s.net[1]} hits on you`);
  say(s.sling > 95, `flung off the wreck at ${Math.round(s.sling)} m a second (boost: 56)`);
  say(!s.cover, `with a wreck between, it does not shoot (${s.cover})`);
  say(s.full[0] && !s.full[1], "eight close passes load a heavy shot that costs nothing");
  // ---- from outside: V goes out and back; the shots go where the sight stands on the screen, in both; the fight itself does not change ----
  const v = await p.evaluate(() => {
    const H = HELM, S = SPACE.ship, out = { off: [] }, step = (n, f) => { for (let i = 0; i < n; i++) (f && f(i), (time += 1 / 60), tick(1 / 60)); }; // prettier-ignore
    const eyeTo = q => { const e = SPACE.eye, a = [0, 1, 2].map(i => q[i] - e[i]), l = len3(...a), f = SPACE.fwd, d = (a[0] * f[0] + a[1] * f[1] + a[2] * f[2]) / l; return [a.map(x => x / l), d]; }; // prettier-ignore
    const press = k => ((KEYS[k] = true), step(1), (KEYS[k] = false));
    SET.fly = 0;
    let jump = 0, was = null; // prettier-ignore
    for (const side of [0, 1]) {
      let most = 0;
      for (const [y, p] of [[0.5, 0.3], [-0.7, -0.2], [2.2, 0.1]]) { // prettier-ignore
        spFightAgain();
        H.t = -1e3;
        H.aim[0] = y;
        H.aim[1] = p;
        S.yaw = y;
        S.pitch = p;
        step(80);
        for (const s of SPSHOTS) s.on = false;
        H.trig = true;
        step(1);
        H.trig = false;
        const s = SPSHOTS.find(s => s.on && s.mine);
        // where it is when it has gone as far as the sight, seen from your eye
        let near = 1e9, at = null; // prettier-ignore
        for (let i = 0; i < 70 && s.on; i++) { const d = len3(s.x - H.sight[0], s.y - H.sight[1], s.z - H.sight[2]); if (d < near) ((near = d), (at = [s.x, s.y, s.z])); step(1); } // prettier-ignore
        drawNow();
        const a = eyeTo(at)[0], b = eyeTo(H.sight)[0]; // prettier-ignore
        most = Math.max(most, Math.acos(Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2])) * 57.3);
      }
      out.off.push(most);
      if (!side) { press("KeyV"); drawNow(); was = [...SPACE.eye]; step(70, () => { drawNow(); jump = Math.max(jump, len3(...SPACE.eye.map((v, i) => v - was[i]))); was = [...SPACE.eye]; }); out.out = CHASE.out && SET.fly; } // prettier-ignore
    }
    out.jump = jump;
    // (every second fight in a row starts from other leftovers, so each is played twice)
    // (and what you become on the way would change the next fight)
    GROW.wait = 1e9;
    const same = [0, 0, 1, 1].map(k => ((SET.fly = k), JSON.stringify(HELMTEST.play("human", 60, 99))));
    out.same = same[0] === same[2] && same[1] === same[3];
    press("KeyV");
    step(70);
    out.back = !CHASE.k && !SET.fly;
    return out;
  });
  say(v.out && v.back && v.jump < 2, `V: outside and in again, the eye moves at most ${v.jump.toFixed(2)} m in one frame`);
  say(v.off[0] < 0.7 && v.off[1] < 0.7, `the shots go to your sight: ${v.off[0].toFixed(2)} degrees off from the seat, ${v.off[1].toFixed(2)} from outside`);
  say(v.same, "a fight is the same from both");
  await p.close();
  // ---- thumbs ----
  for (const [w, h] of [[844, 390], [667, 375]]) { // prettier-ignore
    const c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 }),
      q = await c.newPage(),
      cdp = await c.newCDPSession(q);
    q.on("pageerror", e => say(false, e.message));
    await q.addInitScript(() => (window.requestAnimationFrame = () => 0));
    await q.goto(url);
    const touch = (type, pts) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: pts.map(([x, y, id]) => ({ x, y, id })) }),
      run = n => q.evaluate(n => { for (let i = 0; i < n; i++) ((time += 1 / 60), tick(1 / 60)); hudTick(1 / 60); }, n);
    await q.touchscreen.tap(w / 2, 4);
    await q.evaluate(() => (menuShut(), playFresh())); // (the menu's first row opens the character builder)
    await run(30);
    const few = await q.evaluate(() => [...document.querySelectorAll("#fthumbs button")].filter(b => b.offsetWidth).length);
    await q.evaluate(() => (SKILLED.lent = true));
    await run(200);
    const B = await q.evaluate(() => [...document.querySelectorAll("#thumbs button")].map(b => { const r = b.getBoundingClientRect(); return { id: b.dataset.id || b.id, x: r.x + r.width / 2, y: r.y + r.height / 2, r: r.width / 2, w: r.width, h: r.height, round: getComputedStyle(b).borderRadius.includes("50%") }; }).filter(b => b.w)); // prettier-ignore
    const over = [];
    B.forEach((a, i) => (a.x - a.w / 2 < 0 || a.x + a.w / 2 > w || a.y - a.h / 2 < 0 || a.y + a.h / 2 > h ? over.push(a.id + " off the screen") : 0, B.slice(i + 1).forEach(c => Math.hypot(a.x - c.x, a.y - c.y) < a.r + c.r + 1 && over.push(a.id + "/" + c.id))));
    say(!over.length && B.length === 10 && few <= 3, `${w}x${h}: ${few + 1} buttons in a quiet sky, ${B.length} at most in a fight, over ${Math.round((B.reduce((n, b) => n + b.w * b.h, 0) / w / h) * 1000) / 10}% of the window, none over another ${over.join(", ")}`);
    const at = id => B.find(b => b.id === id),
      stick = [w * 0.18, h * 0.7, 1],
      up = [w * 0.18, h * 0.7 - 50, 1],
      did = {};
    // the left thumb pushes on all the while; the right one taps each button in turn
    await touch("touchStart", [stick]);
    await touch("touchMove", [up]);
    await run(20);
    did.on = await q.evaluate(() => HELM.wish[0] > 0.5 && len3(...SPACE.ship.vel) > 10);
    await touch("touchEnd", []);
    for (const [id, test] of [["dash", "HELM.dashT >= 0"], ["heavy", "HELM.windT > 0 || HELM.hcd > 0"], ["lock", "!!HELM.lock"], ["net", "HELM.netT >= 0"], ["brake", "HELM.brakeT >= 0"], ["boost", "HELM.boosting"], ["view", "SET.fly === 1"], ["rise", "HELM.wish[2] > 0.5 && Math.abs(HELM.wish[0]) < 0.1"]]) { // prettier-ignore
      await touch("touchStart", [stick]);
      await touch("touchMove", [up]);
      await run(70);
      await q.evaluate(() => ((HELM.en = 100), (HELM.lock = null), (HELM.netRest = HELM.hcd = 0), RAIDERS.some(e => e.on) || (HELM.t = 3)));
      if (id === "rise") await q.evaluate(() => (HELM.lock = RAIDERS.find(e => e.on)));
      else await touch("touchStart", [up, [at(id).x, at(id).y, 2]]);
      await run(2);
      did[id] = await q.evaluate(test);
      await touch("touchEnd", []);
      await run(1);
    }
    const yaw = await q.evaluate(() => ((HELM.lock = null), HELM.aim[0]));
    await touch("touchStart", [stick]);
    await touch("touchMove", [up]);
    await touch("touchStart", [up, [w * 0.6, h * 0.35, 3]]);
    for (let i = 1; i < 5; i++) (await touch("touchMove", [up, [w * 0.6 + 15 * i, h * 0.35, 3]]), await run(2));
    await run(10);
    did.turn = await q.evaluate(y => Math.abs(HELM.aim[0] - y) > 0.1, yaw);
    if (pics) await q.evaluate(() => drawNow());
    if (pics) await q.screenshot({ path: `${pics}/thumbs-${w}.png` });
    await touch("touchEnd", []);
    await run(3);
    did.off = await q.evaluate(() => HELM.wish[0] === 0);
    const no = Object.keys(did).filter(k => !did[k]);
    say(!no.length, `${w}x${h}: real touches, one thumb flying: ${no.length ? "not working: " + no.join(", ") : Object.keys(did).length + " things all work"}`);
    await c.close();
  }
  await b.close();
  console.log(bad.length ? `${bad.length} FAILED` : "all well");
  process.exit(bad.length ? 1 : 0);
})();
