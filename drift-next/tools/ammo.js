// Rounds that run out (js/69c-ammo.js), tried by a machine: node drift-next/tools/ammo.js [--pics DIR]   (NODE_PATH=$(npm root -g))
const { chromium } = require("playwright");
const path = require("path");
const dir = process.argv.includes("--pics") ? process.argv[process.argv.indexOf("--pics") + 1] : null;
(async () => {
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
  const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  let bad = 0;
  const say = (ok, what, more) => (ok || bad++, console.log((ok ? "ok   " : "BAD  ") + what + (ok ? "" : "  " + JSON.stringify(more))));
  p.on("pageerror", e => say(false, "page: " + e.message));
  await p.addInitScript(() => (window.requestAnimationFrame = () => 0));
  await p.goto("file://" + path.resolve(__dirname, "../index.html"));
  await p.evaluate(() => {
    $("start").hidden = true;
    HUD.menu = null;
    PLAYING = true;
    window.saveWrite = () => {};
    window.S = t => PLAYTEST.step(t, 60);
    // the raid, with these guns, and this much in your pockets
    window.go = (guns, have = {}, place = "raid") => {
      LEDGER.facts = {};
      QUEST.on = true;
      for (const id of guns) gearGive(armThing(id), 1, { quiet: true });
      LEDGER.facts.rounds = { short: 0, long: 0, shell: 0, charge: 0, ...have };
      placeStart(place);
      S(0.1);
      FIGHT.max = FIGHT.hp = 99;
      GUN.up = 1;
    };
    window.pull = () => (fightMouse(0, true), S(0.05), fightMouse(0, false));
  });
  const on = (what, fn, ok) => p.evaluate(fn).then(r => say(ok(r), what, r), e => say(false, what, e.message.slice(0, 300))); // prettier-ignore

  await on("a new or old save starts with some of each", () => (delete LEDGER.facts.rounds, { ...ammoHave() }), r => r.short === 3 && r.charge === 2); // prettier-ignore
  await on("loading takes from your pockets only what the gun needs", () => { go(["tack"], { short: 2 }); GUN.load.tack = 3; gunReload(); S(1.6); return [GUN.load.tack, ammoLeft("tack")]; }, r => r[0] === 8 && r[1] === 27); // prettier-ignore
  await on("the last few: the gun is not full, and then there is nothing", () => { ammoHave().short = 3 / 16; GUN.load.tack = 0; gunReload(); S(1.6); const a = [GUN.load.tack, ammoLeft("tack")]; GUN.load.tack = 0; pull(); S(0.3); return [...a, GUN.state, GUN.load.tack]; }, r => r[0] === 3 && r[1] === 0 && r[2] === "ready" && r[3] === 0); // prettier-ignore
  await on("the screen says how many you carry, and says it when they are gone", () => { hudTick(0.1); const a = el("vgun").textContent; ammoHave().short = 2; hudTick(0.1); return [a, el("vgun").textContent]; }, r => /0Tack|0\D/.test(r[0]) && /32/.test(r[1])); // prettier-ignore
  await on("an empty gun still hits whoever stands before you", () => { ammoHave().short = 0; GUN.load.tack = 0; const f = FOES.list.find(f => !f.dead && !f.off && !f.K.fly) || FOES.list[0]; if (!f) return "nobody"; const x = BODY.x + 1.2, z = BODY.z; foeBack(f, x, z, Math.PI); f.wait = 9; f.shield = 0; const hp = f.hp; BODY.yaw = 0; BODY.pitch = 0; GUN.rest = 0; pull(); S(0.5); return [hp, f.hp, f.state]; }, r => r[1] < r[0]); // prettier-ignore
  await on("whoever falls leaves a tin; walk over it and it is yours", () => { const f = FOES.list.find(f => !f.dead && !f.off && !f.K.fly); foeBack(f, BODY.x + 3, BODY.z, Math.PI); foeHurt(f, 99, [1, 0, 0], [f.p.x, 1.2, f.p.z]); const t = AMMO.tins.find(t => t.on && !t.key), a = [!!t, ammoHave().short]; bodyPlace(t.x, t.z, 0); S(0.1); return [...a, ammoHave().short, t.on, t.y]; }, r => r[0] && r[2] > r[1] && !r[3]); // prettier-ignore
  await on("full pockets leave it lying", () => { ammoHave().short = 5; const t = AMMO.tins.find(t => !t.key && t.kind === "short"); Object.assign(t, { on: true, n: 0.5, x: BODY.x, y: BODY.y, z: BODY.z }); S(0.1); return [t.on, ammoHave().short]; }, r => r[0] && r[1] === 5); // prettier-ignore
  await on("sliding, with the skill, loads from your pockets too", () => { go(["tack"], { short: 1 }); return [ammoDraw("tack", 5), ammoLeft("tack")]; }, r => r[0] === 5 && r[1] === 11); // prettier-ignore
  await on("shells go in one by one, until they are gone", () => { go(["broom"]); ammoHave().shell = 3 / 6; GUN.load.broom = 1; gunReload(); S(4); return [GUN.load.broom, ammoLeft("broom")]; }, r => r[0] === 4 && r[1] === 0); // prettier-ignore
  await on("a place never opens on empty pockets, and after a fall you have two loads", () => { go(["rasp"], {}); const a = ammoHave().long; ammoHave().long = 0; fightAgain(); S(0.1); return [a, ammoHave().long]; }, r => r[0] === 1 && r[1] === 2); // prettier-ignore
  await on("what needs no rounds never asks for them", () => ["gyre", "echo", "swap", "still", "knife", "flash"].map(id => ammoLeft(id) === Infinity), r => r.every(Boolean)); // prettier-ignore
  await on("every other gun eats one of the four", () => Object.keys(GUNS).filter(id => !GUNS[id].slot && !["gyre", "echo", "swap", "still"].includes(id) && !AMMO_OF[id]), r => !r.length); // prettier-ignore
  await on("a gun that is new to you brings a tin", () => { go(["tack"], { short: 1 }); armGive("rasp"); return ammoHave().long; }, r => r === 1); // prettier-ignore
  await on("Hesk sells tins for the guns you have, two at a time", () => { factSet("story.gunShown"); ammoHave().short = 1; const L = SHOPS.hesk.extra().filter(r => r.thing.startsWith("rounds.")); L.find(r => r.thing === "rounds.short").got(); return [L.map(r => r.thing), ammoHave().short, shopPrice("hesk", "rounds.short"), gearHas("rounds.short") || 0]; }, r => r[0].length === 2 && r[1] === 3 && r[2] > 0 && r[2] < 6 && !r[3]); // prettier-ignore
  await on("the arena is endless", () => { placeStart("arena"); S(0.1); return [AMMO.on, ammoLeft("tack") === Infinity]; }, r => !r[0] && r[1]); // prettier-ignore
  await on("tins stand free on the floor, where you can come", () => { const out = []; for (const place in ROUNDS_AT) { if (!PLACES[place]) { out.push(place + ": no such place"); continue; } go(["tack", "rasp", "broom"], {}, place); for (const t of AMMO.tins) if (t.key) { const y = floorUnder(t.x, t.y + 0.3, t.z), hit = (stillAt(t.x, t.z) || []).some(s => t.x > s[0] - 0.05 && t.x < s[3] + 0.05 && t.z > s[2] - 0.05 && t.z < s[5] + 0.05 && s[1] < t.y + 0.08 && s[4] > t.y + 0.12); if ((y > -9 && Math.abs(y - t.y) > 0.08) || hit || !roomAt(t.x, t.y + 0.2, t.z)) out.push([t.key, t.y, y, hit]); } } return out; }, r => !r.length); // prettier-ignore
  if (dir)
    for (const [place, i] of [["raid", 0], ["raid", 1], ["raid", 2], ["bigship", 0], ["bigship", 1], ["bigship", 2], ["bigship", 3]]) {
      await p.evaluate(([place, i]) => { go(["tack", "rasp"], { short: 2 }, place); const t = AMMO.tins.find(t => t.key === place + i), a = [0, 1, 2, 3, 4, 5, 6, 7].map(k => k * 0.785).find(a => !stillAt(t.x + Math.cos(a) * 1.6, t.z + Math.sin(a) * 1.6)?.some(s => t.x + Math.cos(a) * 1.6 > s[0] - 0.3 && t.x + Math.cos(a) * 1.6 < s[3] + 0.3 && t.z + Math.sin(a) * 1.6 > s[2] - 0.3 && t.z + Math.sin(a) * 1.6 < s[5] + 0.3 && s[4] > t.y + 0.3 && s[1] < t.y + 1.6)) ?? 0; bodyPlace(t.x + Math.cos(a) * 1.6, t.z + Math.sin(a) * 1.6, a + Math.PI, t.y); BODY.pitch = -0.7; S(0.4); BODY.pitch = -0.7; el("hud").hidden = false; hudTick(0.1); PLAYTEST.draw(); }, [place, i]).catch(e => console.log(place, i, e.message.slice(0, 200))); // prettier-ignore
      await p.screenshot({ path: path.join(dir, `tin-${place}-${i}.png`) });
    }
  console.log(bad ? bad + " wrong" : "all well");
  await b.close();
  process.exit(bad ? 1 : 0);
})();
