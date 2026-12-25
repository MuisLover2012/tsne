// How people walk, filmed and measured. NODE_PATH=$(npm root -g) node drift-next/tools/walk.js CMD ...
//   film SCENARIO OUT [who] [view] [t0] [dt] [n]   a strip of someone walking (scenarios in tools/walk-page.js: side, turn, door, circle, ...)
//   measure [who,who]     steady speeds and every scenario: how the hips are thrown about, knees that snap or shake, feet off their legs, foot
//                         slide, crossing, step length, turning, starts, stops. Ends with PASS or FAIL (and exit code 1) against AIMS
//   gaits OUT | third OUT | faces OUT
const { chromium } = require("playwright");
const path = require("path"),
  fs = require("fs");
const [cmd = "measure", ...rest] = process.argv.slice(2);
(async () => {
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] }),
    p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  p.on("pageerror", e => console.log("ERR", e.message, e.stack));
  p.on("console", m => ["error", "warning", "log"].includes(m.type()) && !/GPU stall/.test(m.text()) && console.log(m.text().slice(0, 900)));
  await p.addInitScript(() => (window.requestAnimationFrame = () => 0));
  await p.goto("file://" + path.resolve(process.env.GAME || path.join(__dirname, ".."), "index.html"));
  await p.addScriptTag({ path: path.join(__dirname, "walk-page.js") });
  const save = (name, url) => (
    fs.mkdirSync(path.dirname(name), { recursive: true }),
    fs.writeFileSync(name, Buffer.from(url.split(",")[1], "base64")),
    console.log(name)
  );
  if (cmd === "measure") {
    const said = await p.evaluate(w => W.measure(w), rest[0] || "man");
    console.log(said);
    if (/^FAIL/m.test(said)) process.exitCode = 1;
  }
  else if (cmd === "eval") console.log(await p.evaluate(fs.existsSync(rest[0]) ? fs.readFileSync(rest[0], "utf8") : rest[0]));
  else if (cmd === "film")
    save(
      rest[1],
      await p.evaluate(
        a => W.film(...a),
        [rest[0], rest[2] || "man", rest[3] || "side", +(rest[4] || 1), +(rest[5] || 0.1), +(rest[6] || 16)],
      ),
    );
  else save(rest[0], await p.evaluate(([c, a]) => W[c](...a), [cmd, rest.slice(1)]));
  await b.close();
})();
