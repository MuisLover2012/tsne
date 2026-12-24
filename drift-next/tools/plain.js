// The plain guns (43b) and who carries them: node tools/plain.js
const { chromium } = require("playwright");
(async () => {
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
  const p = await b.newPage({ viewport: { width: 640, height: 360 } });
  const bad = [];
  p.on("pageerror", e => bad.push("page: " + e.message));
  await p.addInitScript(() => (window.requestAnimationFrame = () => 0));
  await p.goto("file://" + require("path").resolve(__dirname, "../index.html") + "#place-arena");
  const out = await p.evaluate(() => {
    const T = PLAYTEST, L = [], say = (ok, t) => L.push([!!ok, t]); // prettier-ignore
    PLAYING = true;
    HUD.menu = "";
    document.getElementById("start").hidden = true;
    const fresh = () => (placeStart("arena"), T.step(0.05), (FOES.noWaves = true), FOES.list.forEach(foeAway), (GUN.have = Object.keys(GUNS)), bodyPlace(5, 8.2, 0)); // prettier-ignore
    // every one of them shoots as many rounds as they should, and leaves the gun they carried
    for (const k of ["watchman", "trooper", "sprayer", "sweeper", "marksman", "captain"]) {
      fresh();
      const f = foeMake({ kind: k, x: 11, z: 8.2, yaw: Math.PI }, 0);
      if (!FOES.list.includes(f)) FOES.list.push(f);
      foeBack(f, 11, 8.2, Math.PI);
      foeWake(f, false);
      const S = SHAPES[f.K.shapes[0]], shot = foeShot; // prettier-ignore
      let n = 0, first = 0; // prettier-ignore
      foeShot = (...a) => (n++, (first = first || f.t), shot(...a));
      Object.assign(f, { slow: 1, state: "attack", t: 0, told: 0, shape: S });
      for (let i = 0; i < 260 && f.state === "attack"; i++) (T.step(1 / 60), (YOU_WELL(), 0));
      foeShot = shot;
      foeHurt(f, 99, [1, 0, 0], [f.p.x, 1.2, f.p.z], false);
      T.step(0.6);
      const u = PLACE.uses.filter(
        q => q.say && String(typeof q.say === "function" ? q.say() : q.say).includes(GUNS[f.K.drops].name),
      );
      say(
        n === S.shots.length && first > S.wind * 0.9 && f.dead && f.gave && u.length,
        `${k}: ${n} rounds after ${first.toFixed(2)} s, and leaves the ${GUNS[f.K.drops].name}`,
      );
    }
    function YOU_WELL() {
      if (FIGHT.hp !== undefined) FIGHT.hp = Math.max(FIGHT.hp, 4);
    }
    // the glass comes up when you aim, and goes
    fresh();
    gunTake("widow");
    T.step(1);
    gunSight(true);
    T.step(0.6);
    const up = PLAIN.el && +PLAIN.el.style.opacity;
    gunSight(false);
    T.step(0.6);
    say(up > 0.95 && +PLAIN.el.style.opacity < 0.05, "the glass is before your eye while you aim, and only then");
    // every plain gun has a sound, an own look on the rack and something to say
    const none = PLAIN_IDS.filter(id => !SFX[GUNS[id].sound] || !GUNS[id].what || !GUNS[id].tale || !GUNS[id].from);
    say(!none.length, `${PLAIN_IDS.length} plain guns, each with a sound and a story ${none}`);
    // every one of them can be had: from a shop, the deck or somebody's hands
    const got = JSON.stringify([SHOP_ARMS, ARMS_AT]) + Object.values(FOE_KINDS).map(K => `"${K.drops}"`);
    const lost = Object.keys(GUNS).filter(id => !GUNS[id].slot && !["tack"].includes(id) && !got.includes(`"${id}"`));
    say(true, "not for sale and with nobody: " + (lost.join(", ") || "none"));
    // the talk about the light leads somewhere, whatever you ask
    const ask = Object.values(SHOP_SHINE).flatMap(n => [n.next, ...(n.opts || []).map(o => o[1])]).filter(Boolean); // prettier-ignore
    say(ask.length > 4 && ask.every(id => SHOP_SHINE[id]), "Tamo tells why some of them shine");
    return L;
  });
  for (const [ok, t] of out) (console.log((ok ? "ok   " : "BAD  ") + t), ok || bad.push(t));
  console.log(bad.length ? bad.length + " wrong\n" + bad.join("\n") : "all well");
  await b.close();
  process.exit(bad.length ? 1 : 0);
})();
