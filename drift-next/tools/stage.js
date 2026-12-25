// The director, tried out: node tools/stage.js. You walk through it, beats that wait, what your hands do, what drags you, talks, menus. One line for each
require("./fast.js");
const { chromium } = require("playwright"), path = require("path"); // prettier-ignore
(async () => {
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
  try {
    const p = await b.newPage({ viewport: { width: 640, height: 360 } }), warned = []; // prettier-ignore
    p.on("pageerror", e => console.log("ERR", e.message));
    p.on("console", m => ((m.type() === "warning" && /^stage/.test(m.text()) && warned.push(m.text())), m.type() === "error" && console.log("ERR", m.text().slice(0, 300))));
    await p.addInitScript(() => (window.requestAnimationFrame = () => 0));
    await p.goto("file://" + path.resolve(__dirname, "../index.html"), { timeout: 120000 });
    const rows = await p.evaluate(() => {
      const out = [], is = (what, ok, more = "") => out.push(`${ok ? "ok  " : "BAD "} ${what} ${ok ? "" : more}`); // prettier-ignore
      const go = (secs, keys = "") => { for (let t = 0; t < secs; t += 1 / 60) { for (const k of keys.split(" ")) if (k) KEYS[k] = true; time += 1 / 60; tick(1 / 60); if (Math.random() < 0.05) stageCam(bodyCam(1)); } for (const k of keys.split(" ")) if (k) KEYS[k] = false; }; // prettier-ignore
      const press = c => (dispatchEvent(new KeyboardEvent("keydown", { code: c })), dispatchEvent(new KeyboardEvent("keyup", { code: c })));
      playPart("bar");
      const q = PEOPLE.find(p => p.head && !p.hidden);
      let log = [];
      const scene = o => ((log = []), stagePlay({ id: "try", beats: [[1, () => log.push("a")], [3.5, () => log.push("b")], [3.6, () => log.push("must"), 1]], done: s => log.push(s ? "broken" : "done"), ...o })); // prettier-ignore
      scene();
      let at = [BODY.x, BODY.z];
      go(1.5, "KeyW");
      go(0.5, "KeyS");
      is("you walk while it runs", STAGE.on && len2(BODY.x - at[0], BODY.z - at[1]) > 0.1);
      is("no camera, no bars, nothing holds you", !STAGE.cam && STAGE.bars === 0 && !stageHolds());
      go(1, "KeyE");
      is("E does not break it off", !!STAGE.on);
      go(2);
      is("beats and done, in order", !STAGE.on && log.join() === "a,b,must,done", log.join());
      scene();
      go(1.2);
      stageStop(true);
      is("broken off: what must happen happens", log.join() === "a,must,broken", log.join());
      // beats that wait for you
      let near = false;
      scene({ beats: [[0.2, () => log.push("near"), 0, { when: () => near, most: 30 }], [0.4, () => log.push("after")]] });
      go(2);
      is("a beat waits for you, and the next behind it", log.join() === "", log.join());
      near = true;
      go(0.6);
      is("and goes when you are there", log.join() === "near,after,done", log.join());
      scene({ beats: [[0.1, () => log.push("yes"), 0, { when: () => false, most: 1, else: () => log.push("else") }]] });
      go(2);
      is("not for ever", log[0] === "else", log.join());
      // what your own hands do
      let did = null;
      stageAct({ say: "Hold it", secs: 1, done: k => (did = k) });
      go(0.5, "KeyE");
      go(0.1);
      is("half a hold is not enough", did === null && !!STAGE.act);
      go(1.4, "KeyE");
      is("held: done by you", !!did && !STAGE.act);
      did = null;
      stageAct({ say: "Hold it", secs: 1, most: 1.5, done: k => (did = k) });
      go(2);
      is("not held: it goes on without you", did !== null && !did && !STAGE.act);
      at = [BODY.x, BODY.z];
      stageGrip({ to: () => [0.5, 0], slow: 0, most: 1 });
      go(0.8, "KeyW");
      is("something drags you", BODY.x - at[0] > 0.1, BODY.x - at[0]);
      go(0.6);
      is("and lets go", !STAGE.grip);
      // a talk in it
      let ran = "";
      scene();
      go(0.3);
      talkOpen(q, { start: "a", nodes: { a: { say: ["One line."], opts: [["Yes", "b", () => (ran += "y")], ["No", "b"]] }, b: { say: ["Good."] } } }, () => (ran += "!")); // prettier-ignore
      go(8);
      press("KeyE");
      go(6);
      is("keys answer a talk in it", ran === "y!" && !TALK.on, ran);
      scene();
      go(0.4);
      const t = STAGE.t;
      playStop();
      is("the menu stops it", !PLAYING);
      playGo();
      go(0.2);
      is("and it goes on after", STAGE.on && STAGE.t > t && STAGE.t < t + 0.4);
      scene();
      stagePlay({ id: "two", secs: 1 });
      is("a second one ends the first", log.at(-1) === "broken");
      scene();
      playPart("bar");
      is("another part: nothing left of it", !STAGE.on && !STAGE.act && !STAGE.grip);
      stagePlay({ id: "old", shots: [{ t: 1, from: [0, 1, 0, 1, 1, 1] }] });
      return out;
    });
    for (const r of rows) console.log(r);
console.log(warned.some(w => /still a film/.test(w)) ? "ok   a camera shot is told on" : "BAD  no word about a film");
  } catch (e) {
    console.log("ERR", e.message.slice(0, 600));
  } finally {
    await b.close();
  }
})();
