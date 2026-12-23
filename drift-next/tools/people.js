// People, looked over and measured. NODE_PATH=$(npm root -g) node drift-next/tools/people.js CMD [OUT]
//   poses OUT          every pose from front, side and close by, evenly lit
//   walk OUT           a strip of a walk, a slow walk, a turn, sitting down
//   scene ID T0 T1 N OUT [view]   N frames of a scene's person between T0 and T1 seconds
//   check [SECONDS [story | PLACE]]  hands against what they touch, feet against the floor, sliding, bodies against furniture and each other
const { chromium } = require("playwright");
const path = require("path"),
  fs = require("fs");
const [cmd = "check", ...rest] = process.argv.slice(2);
(async () => {
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] }),
    p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  p.on("pageerror", e => console.log("ERR", e.message, e.stack));
  p.on("console", m => ["error", "warning", "log"].includes(m.type()) && console.log(m.text().slice(0, 600)));
  await p.addInitScript(() => (window.requestAnimationFrame = () => 0));
  await p.goto("file://" + path.resolve(__dirname, "../index.html"));
  await p.addScriptTag({ path: path.join(__dirname, "people-page.js") });
  const save = (name, url) => (fs.writeFileSync(name, Buffer.from(url.split(",")[1], "base64")), console.log(name));
  if (cmd === "poses") for (const [name, url] of await p.evaluate(() => T.poses())) save(`${rest[0]}-${name}.png`, url);
  if (cmd === "walk") for (const [name, url] of await p.evaluate(() => T.walks())) save(`${rest[0]}-${name}.png`, url);
  if (cmd === "scene") {
    const [who, t0, t1, n, out, view] = rest;
    save(out, await p.evaluate(([who, t0, t1, n, view]) => T.scene(who, +t0, +t1, +n, view), [who, t0, t1, n, view || "3q"]));
  }
  if (cmd === "check") console.log(await p.evaluate(([s, story, place]) => T.check(s, story, place), [+(rest[0] || 90), rest[1] === "story", rest[1] === "story" ? undefined : rest[1]]));
  if (cmd === "png") save(rest[1], await p.evaluate(fs.readFileSync(rest[0], "utf8")));
  if (cmd === "eval") console.log(await p.evaluate(rest[0]));
  await b.close();
})();
