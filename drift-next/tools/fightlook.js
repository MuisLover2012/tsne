// How a fight on foot looks: NODE_PATH=$(npm root -g) node drift-next/tools/fightlook.js CMD ... (the page side: tools/fightlook-page.js; GAME=folder: another copy)
//   measure [seeds] [who|who]        jitter, turns, jumps of body, gun and hands, who is inside what; per kind
//   strip OUT '{"who":"One shooter","view":[0,3.4,1],"t0":1,"dt":0.1,"n":16}'   a strip of a seeded fight (view: [foe, far, side, high] or "eyes")
//   falls | fall OUT '{"name":"wall behind"}'     bodies: numbers, or a strip
//   wins [seeds] [who|who] [gun]     how often the bot wins, for comparing two copies
//   film DIR '{...,"secs":8}'        frames as jpg, every second step (then ffmpeg -r 30)
//   eval CODE|FILE [OUT.png]
const { chromium } = require("playwright");
const path = require("path"), fs = require("fs"); // prettier-ignore
const [cmd = "measure", ...rest] = process.argv.slice(2);
const GROUPS = ["Three shooters", "The big one with the bar", "Two behind plates", "Two with knives", "The sniper", "A captain and two of the watch", "A team with a plan"];
(async () => {
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] }),
    small = ["measure", "wins", "falls"].includes(cmd),
    p = await b.newPage({ viewport: small ? { width: 160, height: 90 } : { width: +(process.env.W || 640), height: +(process.env.H || 360) } });
  p.on("pageerror", e => console.log("ERR", e.message, (e.stack || "").slice(0, 400)));
  p.on("console", m => m.type() === "error" && console.log(m.text().slice(0, 600)));
  await p.addInitScript(() => (window.requestAnimationFrame = () => 0));
  await p.goto("file://" + path.resolve(process.env.GAME || path.join(__dirname, ".."), "index.html"));
  await p.addScriptTag({ path: path.join(__dirname, "fightlook-page.js") });
  await p.evaluate(() => (DRAW.auto = false));
  const save = (name, url) => (fs.mkdirSync(path.dirname(name), { recursive: true }), fs.writeFileSync(name, Buffer.from(url.split(",")[1], "base64")), console.log(name)); // prettier-ignore
  const table = o => { const K = Object.keys(o), R = Object.keys(Object.values(o)[0]); console.log(["".padEnd(16), ...K.map(k => k.padStart(13))].join("")); for (const r of R) console.log([r.padEnd(16), ...K.map(k => String(o[k][r]).padStart(13))].join("")); }; // prettier-ignore
  if (cmd === "measure") {
    const seeds = +(rest[0] || 2), who = rest[1] ? rest[1].split("|") : GROUPS; // prettier-ignore
    table(await p.evaluate(([who, seeds]) => { const runs = []; for (const w of who) for (let s = 1; s <= seeds; s++) runs.push(FL.measure({ who: w, s, secs: 20 })); return FL.sum(runs); }, [who, seeds])); // prettier-ignore
  } else if (cmd === "wins") {
    const seeds = +(rest[0] || 10), who = rest[1] ? rest[1].split("|") : ["Three shooters", "The big one with the bar", "A mixed group", "A captain and two of the watch", "A team with a plan"]; // prettier-ignore
    let W = 0, N = 0; // prettier-ignore
    for (const w of who) {
      const R = await p.evaluate(([w, n, gun]) => Array.from({ length: n }, (_, i) => FL.win({ who: w, s: i + 1, gun })), [w, seeds, rest[2] || "tack"]);
      const won = R.filter(r => r.won), mean = k => (R.reduce((a, r) => a + r[k], 0) / R.length).toFixed(1); // prettier-ignore
      ((W += won.length), (N += R.length));
      console.log(`${w.padEnd(34)} won ${won.length}, lost ${R.filter(r => r.lost).length} of ${R.length}; ${mean("t")} s, hurt ${mean("hits")} times, ${mean("marks")} marks lost, ${(R.reduce((a, r) => a + r.marks, 0) / R.reduce((a, r) => a + r.t, 0) * 60).toFixed(1)} a minute`);
    }
    console.log(`all: won ${W} of ${N}`);
  } else if (cmd === "falls") console.table(await p.evaluate(o => FL.falls(o), rest[0] ? JSON.parse(rest[0]) : {}));
  else if (cmd === "strip" || cmd === "fall") save(rest[0], await p.evaluate(([c, o]) => (c === "fall" ? FL.fallStrip(o) : FL.strip(o)), [cmd, JSON.parse(rest[1] || "{}")]));
  else if (cmd === "film") {
    const o = JSON.parse(rest[1] || "{}");
    fs.mkdirSync(rest[0], { recursive: true });
    await p.evaluate(o => { FL.begin(o.who, o.s || 1); FL.EYE.eye = FL.EYE.at = null; if (o.gun) (armGive(o.gun), PLAYTEST.step(0.8)); for (let i = 0; i < (o.t0 || 0) * 60; i++) (FL.play(o.how, o.gun), PLAYTEST.step(1 / 60), (FIGHT.hp = 5)); }, o); // prettier-ignore
    for (let i = 0; i < (o.secs || 8) * 30; i++) {
      const url = await p.evaluate(o => { for (let k = 0; k < 2; k++) (FL.play(o.how, o.gun), PLAYTEST.step(1 / 60), (FIGHT.hp = 5), Array.isArray(o.view) && FL.outside(...o.view)); FL.look(o.view); return cv.toDataURL("image/jpeg", 0.85); }, o); // prettier-ignore
      fs.writeFileSync(path.join(rest[0], String(i).padStart(4, "0") + ".jpg"), Buffer.from(url.split(",")[1], "base64"));
    }
  } else {
    const r = await p.evaluate(fs.existsSync(rest[0]) ? fs.readFileSync(rest[0], "utf8") : rest[0]);
    rest[1] ? save(rest[1], r) : console.log(typeof r === "object" ? JSON.stringify(r, null, 1) : r);
  }
  await b.close();
})();
