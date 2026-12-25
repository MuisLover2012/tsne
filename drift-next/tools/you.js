// How your own body moves, measured and filmed. NODE_PATH=$(npm root -g) node drift-next/tools/you.js CMD ...     (GAME=folder: another copy)
//   measure [name,name] [fps]     what your eyes, legs and hands do, one line each (names: YOU_DO in tools/you-page.js), all at 60 a second, or fps
//   curve name [fps] [every]      your eyes frame by frame: seconds, ahead, aside, up (cm), pitch, roll, fov (degrees)
//   strip OUT name [deg] [t0] [dt] [n] [first|third|side]   pictures on one sheet, looking down so many degrees
//   frames DIR script [first|third] [deg]   every other frame of a script at 60 a second, for a film
const { chromium } = require("playwright"), path = require("path"), fs = require("fs"); // prettier-ignore
const [cmd = "measure", ...a] = process.argv.slice(2);
(async () => {
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] }),
    p = await b.newPage({ viewport: { width: 640, height: 360 } });
  p.on("pageerror", e => console.log("ERR", e.message, e.stack));
  p.on("console", m => ["error", "log"].includes(m.type()) && console.log(m.text().slice(0, 900)));
  await p.addInitScript(() => (window.requestAnimationFrame = () => 0));
  await p.goto("file://" + path.resolve(process.env.GAME || path.join(__dirname, ".."), "index.html") + "#place-arena");
  await p.addScriptTag({ path: path.join(__dirname, "you-page.js") });
  const save = (name, url) => (fs.mkdirSync(path.dirname(name), { recursive: true }), fs.writeFileSync(name, Buffer.from(url.split(",")[1], "base64")));
  if (cmd === "measure") console.log(await p.evaluate(([n, f]) => Y.measure(n, f), [a[0] || "all", +(a[1] || 60)]));
  else if (cmd === "curve") console.log(await p.evaluate(([n, f, e]) => Y.curve(n, f, e), [a[0], +(a[1] || 60), +(a[2] || 2)]));
  else if (cmd === "strip")
    (save(a[0], await p.evaluate(q => Y.strip(...q), [a[1], +(a[2] || 0), +(a[3] || 0.5), +(a[4] || 0.08), +(a[5] || 12), a[6] || "first"])), console.log(a[0]));
  else if (cmd === "eval") console.log(await p.evaluate(fs.existsSync(a[0]) ? fs.readFileSync(a[0], "utf8") : a[0]));
  else if (cmd === "frames") {
    let n = 0;
    const last = await p.evaluate(q => Y.filmBegin(...q), [a[1], a[2] || "first", +(a[3] || 0)]);
    for (; n < last; n++) save(`${a[0]}/${String(n).padStart(4, "0")}.png`, await p.evaluate(() => Y.filmNext()));
    console.log(n + " pictures in " + a[0]);
  }
  await b.close();
})();
