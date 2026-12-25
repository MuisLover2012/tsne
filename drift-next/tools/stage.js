// The director, tried out: node tools/stage.js. Skipping, talks in a scene, what is pressed, hurt and saved meanwhile, scenes that never end, walls, menus. One line for each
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
      const scene = o => ((log = []), stagePlay({ id: "try", shots: [{ t: 2, from: [2.1, 1.6, 8, 4, 1.4, 2] }, { t: 2, on: q, from: [2.1, 1.6, 8] }], beats: [[1, () => log.push("a")], [3.5, () => log.push("b")], [3.6, () => log.push("must"), true]], done: k => log.push(k ? "skipped" : "done"), ...o }));
      scene();
      const at = [BODY.x, BODY.z];
      go(2.5, "KeyW ShiftLeft");
      is("you stay where you are", len2(BODY.x - at[0], BODY.z - at[1]) < 0.01);
      is("shots follow one another", STAGE.i === 1);
      go(2);
      is("beats and done, in order", log.join() === "a,b,must,done", log.join());
      scene();
      go(1.6, "KeyE");
      is("a key held from before does not skip", !!STAGE.on);
      go(0.1);
      go(0.5, "KeyE");
      is("half a press does not skip", !!STAGE.on);
      go(0.1);
      go(0.8, "KeyE");
      is("holding E skips; what must happen happens", !STAGE.on && log.join() === "a,must,skipped", log.join());
      is("the key is spent", !KEYS.KeyE);
      go(1);
      is("the picture is back", STAGE.fade === 1 && STAGE.bars === 0 && !document.body.classList.contains("filmed"));
      scene();
      go(0.6);
      const hp = FIGHT.hp;
      is("nothing hurts you", !fightHurt(1, null, true) && FIGHT.hp === hp);
      STAGE.key = true;
      go(0.8);
      is("the button on a phone skips", !STAGE.on);
      STAGE.key = false;
      // a talk in a scene
      let ran = "";
      scene({ done: () => log.push("done") });
      go(0.3);
      talkOpen(q, { start: "a", nodes: { a: { say: ["One line."], opts: [["Yes", "b", () => (ran += "y")], ["No", "b"]] }, b: { say: ["Good."] } } }, () => (ran += "!")); // prettier-ignore
      go(8, "");
      is("the scene waits for the talk", !!STAGE.on && TALK.ready);
      press("KeyE");
      go(6);
      is("keys answer the talk; then it ends", ran === "y!" && !STAGE.on && !TALK.on, ran);
      // the talk's keys and nothing else
      scene();
      go(0.6);
      const items = HUD.menu;
      press("Tab");
      is("no bag in a scene", HUD.menu === items);
      playStop();
      const t = STAGE.t;
      is("the menu stops it", !PLAYING && getComputedStyle(document.getElementById("stage")).visibility === "hidden");
      playGo();
      go(0.2);
      is("and it goes on after", STAGE.on && STAGE.t > t && STAGE.t < t + 0.4);
      stageStop(true);
      // never stuck
      scene({ until: () => false });
      go(4 + 61);
      is("one that never ends is ended", !STAGE.on);
      scene();
      stagePlay({ id: "two", secs: 1, shots: [], free: true });
      is("a second scene ends the first", log.at(-1) === "skipped");
      go(0.3);
      const x = [BODY.x, BODY.z];
      go(0.5, "KeyS");
      is("a free one lets you walk", len2(BODY.x - x[0], BODY.z - x[1]) > 0.1);
      go(1);
      // a wall
      const w = PLACE.rooms.flatMap(r => r.list).find(b => b.solid && !b.turn && b.b[1] - b.a[1] > 2 && b.b[0] - b.a[0] > 0.2 && b.b[2] - b.a[2] > 0.2);
      stagePlay({ id: "wall", shots: [{ t: 1, from: [...w.a.map((v, i) => (v + w.b[i]) / 2), 0, 1, 0] }] });
      go(0.2);
      stageCam(bodyCam(1));
      stageStop();
      // walking by yourself, and saves
      let there = false;
      stagePlay({ id: "walk", secs: 9, shots: [{ t: 9, eyes: true }], until: () => there, tick: () => (there ||= stageWalk(x[0] + 0.8, x[1])) });
      go(2.5);
      is("you walk by yourself", there, [BODY.x - x[0], BODY.z - x[1]]);
      stageStop();
      go(0.5);
      is("and stand still after", len2(BODY.vx, BODY.vz) < 0.05);
      scene();
      playPart("bar");
      is("another part: nothing left of it", !STAGE.on && STAGE.bars === 0);
      return out;
    });
    for (const r of rows) console.log(r);
    console.log(warned.some(w => /inside a solid/.test(w)) ? "ok   a camera in a wall is told" : "BAD  no word about the wall", "|", warned.length, "words in all");
  } catch (e) {
    console.log("ERR", e.message.slice(0, 600));
  } finally {
    await b.close();
  }
})();
