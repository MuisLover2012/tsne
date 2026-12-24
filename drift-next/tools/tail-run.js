// The Scrap Tail, played from the chart to the shelf without a hand on it: every tale, every truth, every end; falling, coming home, letters, saving and loading, the asides, the rigs.
//   node drift-next/tools/tail-run.js                 all of it (some minutes)
//   node drift-next/tools/tail-run.js quiet           one tale        (also: "tug", "asides", "rigs", "talks")
//   node drift-next/tools/tail-run.js quiet locked    one truth of it
const { chromium } = require("playwright");
const path = require("path");
const [only, which] = process.argv.slice(2);
//   node drift-next/tools/tail-run.js pics OUTDIR tibb+coat:folk quiet:isa face:rusk ...   pictures of a beat of a tie or a tale (SEED: another ship; HULL, SIZE; AFTER: seconds they go about it first)
const SEED = +(process.env.SEED || 0); // (SEED=5: other ships)

// ---- how each end is reached: what you use (a RegExp on the prompt) and what you say (the beginning of the words). `also`: only with these truths ----
const U = re => ["use", re.source],
  S = (who, ...words) => ["talk", who, ...words],
  LOOK = ["look"], // look at, read and hear everything there is
  WAIT = s => ["wait", s],
  RUN = code => ["run", code], // (what you would have from earlier runs, or a move of your head)
  LURE = ["lure"], // walk on, stand still with your back to them, and ask to turn round
  TAGS = (stove, tap, suit) => [["stove", stove], ["tap", tap], ["suit", suit]].flatMap(([k, c]) => ["red", "blue", "white"].slice(0, ["red", "blue", "white"].indexOf(c) + 1).map((_, i) => U([new RegExp("a red tag on the " + k), new RegExp("the " + k + " blue"), new RegExp("the " + k + " white")][i]))).concat([U(/^Strike the pan/), U(/^Strike the pan/)]);
const WAYS = {
  prisoner: {
    booth: [LOOK, S("booth", "How many are in", "Who shut", "What was the boy", "Show me", "What does the horn", "What does he say", "Let me"), U(/^Open the booth/), U(/^Open the booth/), WAIT(8)],
    cell: [LOOK, S("cell", "How many are in", "Who shut", "What was the boy", "Show me", "Let me"), U(/^Open cell 6/), U(/^Open cell 6/), WAIT(8)],
    both: [LOOK, U(/fuse in the board/), U(/^Open cell 6/), U(/^Open cell 6/), WAIT(4), U(/^Open the booth/), U(/^Open the booth/), WAIT(8)],
    shut: [LOOK, S("booth", "Let me"), S("cell", "I'm not opening", "(Go home")],
  },
  quiet: {
    out: [LOOK, S("isa", "Hello", "You took a fuel", "Come with me", "It smells"), U(/^Take the pump/), WAIT(6)],
    together: { also: ["two"], do: [LOOK, S("teo", "What happened", "Is there a pump", "Stay warm"), S("isa", "Hello", "Somebody lives forward", "I found Orlo", "Come and tell"), WAIT(8)] },
    secret: [LOOK, U(/^Take the worn pump/), S("isa", "Hello", "I never saw", "It was empty")],
    rod: [U(/^Take the fuel rod/), U(/^Take the fuel rod/), WAIT(9)],
    pump: [U(/^Take the good pump/), U(/^Take the good pump/), WAIT(4)],
  },
  sleep: {
    named: { by: Object.fromEntries([["cantor", "One.", "It was you", "You sang"], ["mother", "Thirty-one.", "It was Oda", "You can stop"], ["warden", "Thirty-eight.", "It was the warden", "He had three"]].map(([t, n, who, then]) => [t, [LOOK, S("emrin", n), S("emrin", "Who are you", "How many", "Somebody changed", who, then), WAIT(20)]])) },
    wrong: { by: Object.fromEntries([["cantor", "One.", "It was Oda"], ["mother", "Thirty-one.", "It was the warden"], ["warden", "Thirty-eight.", "It was you"]].map(([t, n, who]) => [t, [LOOK, S("emrin", "Forty-one."), S("emrin", n), S("emrin", "Somebody changed", who), WAIT(3)]])) },
    amen: [["from", "choir"], S("emrin", "(Say nothing"), WAIT(7), S("emrin", "Twelve.", "(Sing the answer", "Let me walk"), S("emrin", "I'll lie down", "(Lie down"), WAIT(8)],
    out: [["from", "choir"], S("emrin", "(Sing the answer", "Sing me", "Come with me"), WAIT(20)],
  },
  ration: {
    yes: [LOOK, S("sel", "What makes", "What do you grow", "Later"), S("sel", "About your", "Yes. It's all", "Yes. It's dead")],
    no: [S("sel", "No. It's alive", "Yes. They still"), WAIT(16)],
    seed: [LOOK, S("sel", "What makes", "You fed four", "I've seen the mooring", "It was sawn", "Later"), S("sel", "About your", "Some of it")],
    water: [U(/^Turn the valve/), U(/^Turn the valve/), WAIT(4)],
    owned: { by: { knife: [LOOK, S("sel", "What makes", "I've seen the mooring", "With a small", "A garden knife", "And then", "They're alive", "Come and tell"), WAIT(16)] } },
  },
  lampnine: {
    table: { by: Object.fromEntries([["false", "It was a false"], ["true", "The alarm was right"], ["paid", "There was no alarm"]].map(([t, w]) => [t, [LOOK, S("wenna", "What are you", "What happened", "That's a good", "I'll let"), S("halla", "Those spoons", "What do you need", "What's it about", w, "Nothing"), S("wenna", "Here are your", "I'll let"), S("brod", "What do you need", "Here's a lamp", "Nothing"), S("halla", "Here's your", "Come and eat", "Nothing"), S("brod", "Halla is coming", "Nothing"), S("wenna", "They're both"), WAIT(30)]])) },
    kept: [S("wenna", "What are you", "I'll let"), U(/^Take the lamp glass/), U(/^Take the lamp glass/)],
    fight: [S("halla", "Brod says", "He did"), WAIT(14)],
    bell: [S("halla", "Nothing"), U(/^Pull the big bell/), U(/^Pull the big bell/), WAIT(12)],
  },
  longbreath: {
    dead: [LOOK, S("marl", "Why do", "What happens", "Where do I"), U(/^Lie down/), WAIT(60)],
    paid: [RUN("tailKept().parts = 20"), LOOK, S("marl", "What happens", "I'll talk"), WAIT(34), S("okko", "What do you look", "They're dead", "Here."), WAIT(6)],
    told: [S("marl", "What happens", "I'll talk"), WAIT(34), S("okko", "What if one", "They're not", "They're alive"), WAIT(10)],
    "told:seen": [S("marl", "What happens", "Where do I"), U(/^Lie down/), WAIT(24), RUN("BODY.yaw += 0.8"), WAIT(1), RUN("BODY.yaw -= 0.9; BODY.pitch += 0.4"), WAIT(1), RUN("BODY.yaw += 0.8"), WAIT(9)],
    up: { by: Object.fromEntries([["struck", "If thirty-one", "Then let him"], ["owed", "Give the money", "I've eaten"], ["cough", "The last cross", "I've breathed"]].map(([t, a, b]) => [t, [LOOK, S("marl", "Why do", "What happens", a, b), WAIT(34), S("okko", "(Loud.)"), WAIT(22)]])) },
  },
  evenhand: {
    fair: [LOOK, S("ruta", "What do you want", "And if I gave", "Keep them", "Who are the wet"), S("tarik", "What do you want", "Is that what", "You're wearing"), ...TAGS("blue", "red", "white"), WAIT(26)],
    all: { by: { ruta: [S("ruta", "What do you want", "And if I gave", "All right"), S("tarik", "What about"), ...TAGS("red", "red", "red"), WAIT(30)], tarik: [S("tarik", "What do you want", "And if I gave", "All right"), S("ruta", "What about"), ...TAGS("red", "red", "red"), WAIT(30)], both: [S("ruta", "Whose"), S("tarik", "Whose"), ...TAGS("blue", "blue", "blue"), WAIT(30)] } },
    half: [S("ruta", "What do you want", "I see"), S("tarik", "What do you want", "I see"), ...TAGS("red", "blue", "white"), WAIT(20)],
    line: { by: { ruta: [LOOK, S("tarik", "You drew", "I won't say"), WAIT(24)], tarik: [LOOK, S("ruta", "That stamp", "I won't say"), WAIT(24)], both: [LOOK, S("ruta", "You've got the same", "Then neither"), WAIT(24)] } },
    "all:out": { by: { ruta: [LOOK, S("tarik", "You drew", "The ship isn't", "Come. I'll"), WAIT(14)], tarik: [LOOK, S("ruta", "That stamp", "The ship isn't", "Come. I'll"), WAIT(14)] } },
  },
  hindmost: {
    come: [LOOK, LURE, S("shade", "Come home"), WAIT(12)],
    keep: [LURE, S("shade", "I'll look")],
    "keep:said": [LOOK, LURE, S("shade", "Then go on"), WAIT(12)],
    off: [LURE, S("shade", "Stop it"), WAIT(8)],
    gave: { by: {
      pup: [LOOK, LURE, RUN("tailRigTake('ear')"), S("shade", "Where do", "What do you want", "(Give them"), WAIT(12)],
      clerk: [LOOK, LURE, RUN("QUEST.cells = 5"), S("shade", "Who pays", "What do you write", "What do you want", "Here. Three"), WAIT(12)],
      widow: [LOOK, LURE, S("shade", "Who are you", "There's a man", "The left one", "It has held", "Hold on"), WAIT(45)],
    } },
    "gave:bag": { by: { widow: [LOOK, U(/^Take his bag/), LURE, S("shade", "Who are you", "There's a man", "The left one", "Very", "Here. It's"), WAIT(45)] } },
  },
  again: {
    gave: { by: { nest: [RUN("tailKept().parts = 30"), LOOK, S("late", "How did", "(Put")], owner: [RUN("tailKept().parts = 30"), LOOK, S("late", "What was in", "It was me", "Here.")], mate: [RUN("tailKept().parts = 30"), LOOK, S("late", "Who was he", "What are you", "I took", "Yes", "I haven't got")] } },
    said: { by: { nest: [LOOK, S("late", "Who do you", "It was me")], owner: [LOOK, S("late", "What was in", "It was me", "I thought")], mate: [LOOK, S("late", "What are you", "I took", "Not for", "It works")] } },
    hid: { by: { nest: [LOOK, S("late", "How did", "Whoever it")], owner: [LOOK, S("late", "What was in", "Who took", "I hope")], mate: [LOOK, S("late", "What are you", "I never")] } },
    "gave:tool": { by: { mate: [RUN("tailKept().kept = [TAIL.run.past.kit]"), S("late", "What are you", "I took", "Yes", "It's yours")] } },
  },
  ninth: {
    poured: [LOOK, S("jorn", "How many", "Why don't", "I'll talk"), S("brisa", "What's in", "What did", "There's a man", "Owed to", "He's standing"), WAIT(3)],
    measured: [LOOK, S("brisa", "What's in", "Thank you"), S("jorn", "How far", "It's one cup", "Then take"), WAIT(3)],
    taken: [S("brisa", "What's in", "Thank you"), U(/^Take the jars/), U(/^Take the jars/), WAIT(4)],
    told: { by: Object.fromEntries([["kept", "She sold it"], ["well", "The tank was"], ["made", "Nobody took"]].map(([t, w]) => [t, [LOOK, S("brisa", "What's in", "Why do", ...[["She sold it"], ["The tank was"], ["Nobody took"]].map(q => q[0]).filter(q => q !== w), w, "What will"), WAIT(3)]])) }, // prettier-ignore
  },
  bottom: {
    left: [LOOK, S("soma", "What's in", "Who painted", "Do you live", "I'll leave it"), WAIT(3)],
    told: { by: { brother: [LOOK, U(/^Send the water/), WAIT(18), U(/^Look at the man/), S("soma", "I've been", "Your brother", "He rang")], things: [LOOK, U(/^Send the water/), WAIT(18), U(/^Send the water/), WAIT(18), U(/^Look at the tins/), S("soma", "I've been", "They're all")], nothing: [LOOK, U(/^Send the water/), WAIT(18), U(/^Send the water/), WAIT(18), U(/^Read what's/), S("soma", "I've been", "There's nobody")] } }, // prettier-ignore
    "told:mild": { by: { brother: [U(/^Send the water/), WAIT(18), U(/^Look at the man/), S("soma", "I've been", "Your brother", "He never")] } },
    lied: { by: { brother: [U(/^Send the water/), WAIT(18), U(/^Look at the man/), S("soma", "I've been", "There's nothing")], things: [U(/^Send the water/), WAIT(18), U(/^Send the water/), WAIT(18), U(/^Look at the tins/), S("soma", "I've been", "There's nothing")], nothing: [U(/^Send the water/), WAIT(18), U(/^Send the water/), WAIT(18), U(/^Read what's/), S("soma", "I've been", "There's something")] } }, // prettier-ignore
    took: { by: { things: [U(/^Send the water/), WAIT(18), U(/^Send the water/), WAIT(18), U(/^Look at the tins/), U(/^Take the tins/), U(/^Take the tins/)] } },
  },
  sixhundred: {
    turn: [LOOK, ...[1, 2, 3, 4, 5, 6].flatMap(i => [S("orm", i > 1 ? "I'll take a turn" : "(Take the other"), WAIT(10)]), WAIT(6)],
    cut: [U(/^Pull the pin/), U(/^Pull the pin/), WAIT(20)],
    knock: { also: ["grown"], do: [LOOK, S("hedda", "He's turning", "Why don't", "Come with me"), WAIT(25)] },
    told: { by: { grown: [LOOK, S("hedda", "I'll say nothing"), S("orm", "I've met Hedda", "She's well"), WAIT(25)], knows: [LOOK, S("orm", "The berth is empty", "Then why", "She's dead"), WAIT(4)], blind: [LOOK, S("orm", "There's a note", "(Play it", "You kept"), WAIT(4)] } },
  },
};

(async () => {
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] }),
    bad = [],
    t0 = Date.now();
  let n = 0;
  const page = async (hash = "") => {
    const p = await b.newPage({ viewport: { width: 320, height: 180 } });
    p.on("pageerror", e => bad.push("page: " + e.stack.slice(0, 300)));
    p.on("console", m => m.type() === "error" && bad.push("console: " + m.text().slice(0, 300)));
    await p.addInitScript(() => (window.requestAnimationFrame = () => 0));
    if (process.env.MAPS) (await p.addInitScript(() => (window.MAPS = 1)), p.on("console", m => m.type() === "warning" && console.log(m.text().slice(0, 9000))));
    await p.goto("file://" + path.resolve(__dirname, "../index.html") + hash);
    await p.evaluate(TEST);
    return p;
  };
  const ok = (name, r) => {
    n++;
    const wrong = [].concat(r || []);
    console.log((wrong.length ? "BAD  " : "ok   ") + name + (wrong.length ? "\n       " + wrong.join("\n       ") : ""));
    bad.push(...wrong.map(w => name + ": " + w));
  };
  let p = await page();
  if (only === "pics") {
    await p.setViewportSize({ width: 640, height: 400 });
    require("fs").mkdirSync(which, { recursive: true });
    for (const [i, w] of process.argv.slice(4).entries()) {
      const views = await p.evaluate(a => TT.pose(...a), [w, SEED + 11, process.env.HULL, process.env.SIZE, +(process.env.AFTER || 3)]);
      if (typeof views === "string") { console.log(w + ": " + views); continue; } // prettier-ignore
      for (let v = 0; v < views; v++) {
        const url = await p.evaluate(v => TT.view(v), v);
        require("fs").writeFileSync(path.join(which, `${String(i).padStart(2, "0")}-${w.replace(/\W/g, "_")}-${v}.jpg`), Buffer.from(url.split(",")[1], "base64"));
      }
    }
    if (bad.length) console.log(bad.join("\n"));
    return b.close();
  }
  const plan = await p.evaluate(() => Object.values(TAIL.tales).map(t => ({ id: t.id, hull: t.hull, truths: Object.keys(t.truths), ends: Object.keys(t.ends) })));

  // 1. the tug: how it begins, the chart, going out by the lock, falling, coming home, saving and loading
  if (!only || only === "tug") for (const [name, r] of Object.entries(await p.evaluate(() => TT.tug()))) ok("tug: " + name, r);

  // 2. every tale with every truth to every end
  for (const t of plan) {
    if (only && only !== t.id) continue;
    for (const e of t.ends) if (!(WAYS[t.id] || {})[e]) ok(`${t.id}: a way to "${e}"`, "none is written in this test");
    for (const truth of t.truths) {
      if (which && which !== truth) continue;
      for (const [name, way] of Object.entries(WAYS[t.id] || {})) {
        const end = name.split(":")[0]; // ("told:seen": another way to the same end)
        if (way.by && !way.by[truth]) continue;
        if (way.also && !way.also.includes(truth)) continue;
        await p.close();
        p = await page();
        ok(`${t.id} / ${truth} -> ${name}`, await p.evaluate(a => TT.play(...a), [t.id, truth, end, way.by ? way.by[truth] : way.do || way, SEED + [...(t.id + truth + name)].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 99991, 7)]));
      }
    }
  }
  // 3. everything anybody can say, with everything known and nothing known, as every kind of person
  if (!only || only === "talks" || plan.some(t => t.id === only)) ok("talks", await p.evaluate(o => TT.talks(o), plan.some(t => t.id === only) ? only : null));
  if (!only || only === "asides") ok("asides", await p.evaluate(() => TT.asides()));
  if (!only || only === "knots") for (const [name, r] of Object.entries(await p.evaluate(a => TT.knots(...a), [which, SEED]))) ok("knot: " + name, r);
  if (!only || only === "forty") { const r = await p.evaluate(s => TT.forty(s), SEED); console.log(r.list.join("\n")); ok("forty runs on one save", r.wrong); } // prettier-ignore
  if (!only || only === "rigs") for (const [name, r] of Object.entries(await p.evaluate(() => TT.rigs()))) ok("rig: " + name, r);
  if (!only || only === "company") for (const [name, r] of Object.entries(await p.evaluate(() => TT.company()))) ok("company: " + name, r);
  await b.close();
  console.log(`${n} looked at in ${Math.round((Date.now() - t0) / 1000)} s, ${bad.length ? bad.length + " wrong:\n" + [...new Set(bad)].join("\n") : "all well"}`);
  process.exit(bad.length ? 1 : 0);
})();

// ---- this part runs in the page ----
function TEST() {
  const TT = (window.TT = { wrong: [] });
  const step = (s, fps = 20) => ((PLAYING = true), PLAYTEST.step(s, fps));
  // a clean slate, and a person with a past
  TT.fresh = (from = "hauler") => {
    for (const k of Object.keys(LEDGER.facts)) if (/^tail/.test(k)) delete LEDGER.facts[k];
    LEDGER.facts.gear = undefined;
    factSet("you.from", from);
    QUEST.on = false;
    TAIL.run = null;
    TAILT.of = null;
    Object.assign(TAILR, { stage: "home", place: null, apart: true, over: false, haul: 0 });
    tailKept().began = true;
  };
  // a hull of this tale, and you in its first room
  TT.aboard = (tale, truth, seed, o = {}) => {
    const D = TAIL.tales[tale];
    TAIL.run = null;
    const run = tailFill(tailRunFor(seed, { hull: D ? D.hull : o.hull, tale: D ? tale : null, truth, ship: D ? D.ship : "Test", troubles: [], company: o.company || "nobody", reach: o.reach || 0 }));
    Object.assign(run, { deck: 0, got: { parts: 0, cells: 0, things: [] }, rigs: o.rigs || [] });
    TAIL.run = run;
    TAILT.of = null;
    tailGo(run, 0);
    tailArrive();
    step(1);
    return run;
  };
  const text = u => { try { return val(u.say) || ""; } catch (e) { TT.wrong.push("a prompt breaks: " + e.message); return ""; } }; // prettier-ignore
  // can you get near enough to a thing? (all doors taken as open)
  const near = u => {
    const at = val(u.at), far = (u.near || 1.6) - 0.1, S = TT.can; // prettier-ignore
    for (let a = 0; a < 24; a++) for (let d = 0.3; d <= far; d += 0.2) if (S(at[0] + Math.cos(a * 0.262) * d, at[2] + Math.sin(a * 0.262) * d)) return true; // prettier-ignore
    return false;
  };
  // the floor you can come to from the lock, by the net the others walk on
  TT.flood = () => {
    const W = TAIL.W;
    for (let i = 0; i < 100 && !W.navOk; i++) step(0.1);
    // (what has grown shut can be torn open or burnt: open it. Only once the net is there: it is mended as things go)
    if (typeof TAIL_GROWN !== "undefined") for (const b of [...TAIL_GROWN.list]) if (b.W === W && !b.gone) tailGrownGone(b);
    for (const u of [...PLACE.uses]) for (let i = 0; i < 4 && /^(Tear it open|Pull again)/.test(text(u)); i++) u.go();
    step(0.2);
    const N = W.nav, seen = new Uint8Array(N.w * N.h), q = [], doors = Object.values(W.doors); // prettier-ignore
    const old = Uint8Array.from(N.ok);
    for (const D of doors) tailNavDoor(W, D, true);
    const cell = (x, z) => { const i = Math.floor((x - N.x) / NAV_S), j = Math.floor((z - N.z) / NAV_S); return i < 0 || j < 0 || i >= N.w || j >= N.h ? -1 : j * N.w + i; }; // prettier-ignore
    for (let r = 0; r < 3 && !q.length; r += 0.1) for (let a = 0; a < 12 && !q.length; a++) { const c = cell(1.8 + Math.cos(a) * r, Math.sin(a) * r); if (c >= 0 && N.ok[c]) q.push(c); } // prettier-ignore
    q.forEach(c => (seen[c] = 1));
    while (q.length) {
      const c = q.pop(), i = c % N.w; // prettier-ignore
      for (const [d, k] of [[1, i < N.w - 1], [-1, i > 0], [N.w, true], [-N.w, true]]) if (k && N.ok[c + d] && !seen[c + d]) ((seen[c + d] = 1), q.push(c + d)); // prettier-ignore
    }
    N.ok.set(old);
    TT.can = (x, z) => { const c = cell(x, z); return c >= 0 && !!seen[c]; }; // prettier-ignore
    TT.map = () => { const out = []; for (let j = 0; j < N.h; j++) { let l = ""; for (let i = 0; i < N.w; i++) { const x = N.x + (i + 0.5) * NAV_S, z = N.z + (j + 0.5) * NAV_S, u = PLACE.uses.find(q => !q.door && text(q) && len2(val(q.at)[0] - x, val(q.at)[2] - z) < NAV_S * 0.6); l += u ? (near(u) ? "u" : "X") : seen[j * N.w + i] ? "." : N.ok[j * N.w + i] ? "?" : tailInside(W, x, z) ? "#" : " "; } out.push(l); } return out.join("\n") + "\n" + W.plan.rooms.map(q => q.id + " " + q.role + "/" + q.kind + " " + [q.x0, q.z0, q.x1, q.z1].map(v => v.toFixed(1))).join("; ") + "\n" + W.plan.doors.map(d => `${d.a}-${d.b} ${d.kind}${d.lock ? "*" : ""}`).join(", "); }; // prettier-ignore
    return seen.reduce((n, v) => n + v, 0);
  };
  // (the net is coarse: before calling a spot shut off, feel for it with your own width, from the nearest floor that is open)
  const feel = u => {
    const at = val(u.at), far = (u.near || 1.6) - 0.1, G = 0.1, key = (x, z) => Math.round(x / G) + "," + Math.round(z / G), seen = new Set(), q = []; // prettier-ignore
    for (let a = 0; a < 24; a++) for (let d = 0.3; d <= far; d += 0.1) { const x = Math.round((at[0] + Math.cos(a * 0.262) * d) / G) * G, z = Math.round((at[2] + Math.sin(a * 0.262) * d) / G) * G; if (!seen.has(key(x, z)) && standAt(x, z, BODY.r)) (seen.add(key(x, z)), q.push([x, z])); } // prettier-ignore
    for (let n = 0; q.length && n < 6000; n++) {
      const [x, z] = q.shift();
      if (TT.can(x, z)) return true;
      for (const [a, b] of [[G, 0], [-G, 0], [0, G], [0, -G]]) if (!seen.has(key(x + a, z + b)) && standAt(x + a, z + b, BODY.r)) (seen.add(key(x + a, z + b)), q.push([x + a, z + b])); // prettier-ignore
    }
    return false;
  };
  const stand = u => { const at = val(u.at); for (let d = 0.6; d < (u.near || 1.6); d += 0.2) for (let a = 0; a < 16; a++) { const x = at[0] + Math.cos(a * 0.393) * d, z = at[2] + Math.sin(a * 0.393) * d; if (standAt(x, z, 0.24)) return (bodyPlace(x, z, Math.atan2(at[2] - z, at[0] - x)), true); } return false; }; // prettier-ignore
  const LOOKS = /^(Look(?! at the (hinge|needle))|Read|Count|Play|Hear|Listen|Feel|Open the (book|tin|letter))/;
  // look at everything of the tale on this deck
  TT.look = () => {
    for (let round = 0; round < 2; round++)
      for (const u of [...PLACE.uses]) {
        if (u.door || u.who || !LOOKS.test(text(u))) continue;
        stand(u);
        u.go();
        for (let i = 0; i < 40 && TAILT.plays.length; i++) step(1.5, 10);
        if (TALK.on) TT.say([]);
      }
  };
  // say these things, one after the other; then end it
  TT.say = words => {
    const left = [...words];
    for (let i = 0; i < 120 && TALK.on; i++) {
      if (!TALK.ready) { talkNext(); continue; } // prettier-ignore
      let k = left.length ? TALK.opts.findIndex(o => o[0].startsWith(left[0])) : -1;
      if (left.length && k < 0) return (talkShut(), `"${left[0]}" cannot be said here; there is: ${TALK.opts.map(o => o[0]).join(" / ")}`);
      if (k < 0) k = TALK.opts.findIndex(o => !o[1]);
      if (k < 0) return void talkShut();
      left.shift();
      talkPick(k);
    }
    return left.length ? `the talk ended before "${left[0]}"` : "";
  };
  // somebody walks behind you: go through a few rooms, stand still, and let them come. Then look round once too early, and do it again
  TT.lure = () => {
    const f = { p: { x: BODY.x, z: BODY.z }, body: { r: 0.27 }, way: new Float32Array(128), ways: 0, wayI: 0 }, R = TAIL.W.plan.rooms.filter(q => q.role !== "duct").sort((a, b) => a.dist - b.dist), who = () => PEOPLE.find(q => q.id === "shade" && q.feet); // prettier-ignore
    for (const D of Object.values(TAIL.W.doors)) if (D.kind !== "crawl") tailNavDoor(TAIL.W, D, true); // (the test's own flood has put them back)
    bodyPlace(1.6, 0, 0);
    for (let k = 0; k < 60 && who().hidden; k++) {
      const q = R[Math.min(R.length - 1, 3 + k)] || R[0];
      f.p = { x: BODY.x, z: BODY.z };
      if (!navWay(f, (q.x0 + q.x1) / 2, (q.z0 + q.z1) / 2)) continue;
      for (let i = 0; i < f.ways; i++) (bodyPlace(f.way[i * 2], f.way[i * 2 + 1], BODY.yaw), (BODY.yaw = Math.atan2(f.way[i * 2 + 1] - BODY.z || 0, f.way[i * 2] - BODY.x || 1)), step(0.35));
    }
    if (who().hidden) return "nobody comes in behind you";
    for (let k = 0; k < 90 && !TALK.on; k++) {
      const p = who();
      if (k === 20) BODY.yaw = Math.atan2(p.z - BODY.z, p.x - BODY.x);
      else if (k > 22 || k < 20) BODY.yaw = Math.atan2(BODY.z - p.z, BODY.x - p.x);
      step(1, 10);
    }
    if (!TALK.on) return `they never speak (${len2(who().x - BODY.x, who().z - BODY.z).toFixed(1)} m off, shy ${TAIL.run.mind.shy})`;
    const e = TT.say(["I won't", "How long", "May I"]);
    step(2);
    return e;
  };
  // one tale, played to one end, and what comes of it
  TT.play = (tale, truth, end, way, seed) => {
    const W = (TT.wrong = []);
    TT.fresh();
    const run = TT.aboard(tale, truth, seed);
    if (run.truth !== truth) W.push("another truth: " + run.truth);
    const beats = new Set();
    const decks = run.decks.length;
    // (on more decks: go where the thing is)
    const seek = fn => { for (let i = 0; i < decks; i++) { const r = fn(); if (r) return r; if (decks > 1) (tailGo(run, (run.deck + 1) % decks), step(0.8)); } return null; }; // prettier-ignore
    for (let i = 0; i < decks; i++) {
      if (run.deck !== i) (tailGo(run, i), step(0.8));
      for (const [id, L] of Object.entries(TAILT.at || {})) if (L.K.W === TAIL.W) beats.add(id);
      TT.flood();
      for (const u of PLACE.uses) if (u.beat && text(u) && !near(u) && !feel(u)) (W.push(`deck ${i}: cannot get near "${text(u)}"`), window.MAPS && !TT.shown && console.warn((TT.shown = TT.map())));
    }
    for (const q of TAIL.tales[tale].beats) if (!beats.has(q.id)) W.push(`beat "${q.id}" was not built`);
    for (const s of way) {
      if (s[0] === "look") for (let i = 0; i < decks; i++) (TT.look(), decks > 1 && (tailGo(run, (run.deck + 1) % decks), step(0.6)));
      if (s[0] === "wait") step(s[1]);
      if (s[0] === "from") factSet("you.from", s[1]);
      if (s[0] === "use") {
        const re = new RegExp(s[1]), u = seek(() => PLACE.uses.find(q => re.test(text(q)))); // prettier-ignore
        if (!u) W.push(`nothing says ${s[1]}`);
        else (stand(u), u.go(), step(0.5));
      }
      if (s[0] === "talk") {
        const who = seek(() => PEOPLE.find(q => q.id === s[1] && q.feet && !q.hidden));
        if (!who) { W.push(`${s[1]} is not there`); continue; } // prettier-ignore
        tailTalk(s[1]);
        if (!TALK.on) W.push(`${s[1]} does not talk`);
        const e = TT.say(s.slice(2));
        if (e) W.push(`${s[1]}: ${e}`);
        step(0.5);
      }
      if (s[0] === "run") (new Function(s[1])(), step(0.1));
      if (s[0] === "lure") { const e = TT.lure(); if (e) W.push(e); } // prettier-ignore
    }
    // home, by the lock
    if (run.deck) (tailGo(run, 0), step(0.6));
    tailGoing();
    placeStart("tug");
    bodyPlace(-1.5, 0, Math.PI);
    tailHome();
    step(1);
    const K = tailKept(), e = K.tales[tale]; // prettier-ignore
    if (!e || e.end !== end) W.push(`ended as ${e ? e.end || "open" : "nothing"}`);
    if (fact(`tail.${tale}.end`) !== end) W.push("its fact is not set");
    if (!K.pages.includes(tale)) W.push("no page of the Count");
    // what comes of it: something, within the next four runs, and all of it can be said
    let seen = 0;
    for (let r = 0; r < 5; r++) {
      const rows = tailAfter();
      seen += rows.length;
      for (const { row, e: q } of rows) for (const k of ["bett", "radio"]) if (row[k] !== undefined && /undefined|\[object/.test(String(tailVal(row[k], q)))) W.push(`${row.id}: broken words`);
      tailDeliver();
      placeStart("tug");
      step(0.4);
      for (const g of tailGuests()) if (!PEOPLE.some(q => q.name === (g.name || FOLK[g.who].name) && q.feet)) W.push(`${g.who} is not aboard`);
      if (r < 1) (tailBettTalk(), TT.say(["Later"]));
      while ((K.post || []).length) (tailPostRead(), TT.say(["Put it"]));
      K.runs++;
    }
    if (!seen) W.push("nothing ever comes of it");
    return [...new Set(W)];
  };
  // every line of every talk: no loose ends, no empty words, whatever you know and whoever you are
  TT.talks = only => {
    const W = (TT.wrong = []);
    let lines = 0;
    for (const D of Object.values(TAIL.tales)) {
      if (only && D.id !== only) continue;
      for (const truth in D.truths) {
        TT.fresh();
        const run = TT.aboard(D.id, truth, 5);
        const all = {};
        for (const m of String(D.beats.map(b => b.build).join("\n") + JSON.stringify(D.notes) + (D.knows || "")).matchAll(/(?:see|tape|learn)\(\s*"(\w+)"/g)) all[m[1]] = true;
        for (const know of [{}, all, { ...all, ...Object.fromEntries((D.notes || []).filter(q => typeof q[0] === "string").map(q => [q[0], true])) }]) for (const from of ["hauler", "fallen", "guard", "thief", "choir", "tinker"]) for (const p of D.people || []) {
          Object.assign(run, { know: { ...know }, end: undefined });
          factSet("you.from", from);
          const T = tailTelling(run), tree = p.talk(T);
          if (!tree) continue;
          if (!tree.nodes[tree.start]) W.push(`${D.id}/${p.id}: begins nowhere (${tree.start})`);
          for (const [id, q] of Object.entries(tree.nodes)) {
            for (const w of q.say) if (typeof w !== "string" || !w || /undefined|NaN|\[object/.test(w)) W.push(`${D.id}/${p.id}/${id}: "${w}"`); else lines++;
            for (const o of q.opts || []) if (!o[0] || (o[1] && !tree.nodes[o[1]])) W.push(`${D.id}/${p.id}/${id}: "${o[0]}" leads nowhere (${o[1]})`);
            if (q.opts && !q.opts.some(o => !o[3] || !o[3].need)) W.push(`${D.id}/${p.id}/${id}: there may be nothing to say`);
            if (q.next && !tree.nodes[q.next]) W.push(`${D.id}/${p.id}/${id}: next leads nowhere`);
          }
        }
        for (const n of D.notes || []) if (typeof n[1] !== "function" && !n[1]) W.push(`${D.id}: an empty note`);
        Object.assign(run, { know: all });
        if (tailNotes().some(q => !q || /undefined/.test(q))) W.push(`${D.id}: a broken note`);
      }
    }
    console.log(lines + " lines");
    return [...new Set(W)];
  };
  // the tug
  TT.tug = async () => {
    const R = {}, part = async (name, fn) => { TT.wrong = []; try { const r = await fn(); if (r) TT.wrong.push(...[].concat(r)); } catch (e) { TT.wrong.push(e.stack.slice(0, 300)); } R[name] = [...TT.wrong]; }; // prettier-ignore
    for (const [name, f] of Object.entries({ nothing: {}, "with him": { "adrift.man": "here", "adrift.step": "end" }, taken: { "adrift.man": "taken", "adrift.next": "after" }, dead: { "adrift.man": "dead" } }))
      await part("Bett's first words, " + name, () => {
        TT.fresh();
        for (const k of Object.keys(LEDGER.facts)) if (/^adrift\./.test(k)) delete LEDGER.facts[k];
        for (const k in f) factSet(k, f[k]);
        tailKept().began = false;
        placeStart("tug");
        step(3);
        if (!TALK.on) return "they say nothing";
        const e = TT.say(["Who are you", "What do I owe", "And if I fall"]);
        return e || (tailKept().began ? "" : "it has not begun");
      });
    await part("out by the lock, home by the lock", () => {
      TT.fresh();
      placeStart("tug");
      step(1);
      if (TAILR.charts.length !== 3) return TAILR.charts.length + " hulls on the table";
      if (new Set(TAILR.charts.map(q => q.c.hull)).size < 3) TT.wrong.push("two of the same hull");
      // (the ships were drawn ahead, and they are the same ones)
      step(22);
      for (const [i, q] of TAILR.charts.entries()) if (!TAIL_AHEAD.got[i]) TT.wrong.push("ship " + i + " was not drawn ahead"); else if (["seed", "hull", "tale", "ship"].some(k => (k === "seed" ? q.c.seed : tailWishOf(q.c)[k]) !== TAIL_AHEAD.got[i][k] && !(k === "seed" && (TAIL_AHEAD.got[i].seed - q.c.seed) % 104729 === 0))) TT.wrong.push("ship " + i + " is another one when it is drawn ahead");
      TAILR.charts[0].u.go();
      TAILR.charts[0].u.go();
      if (!TAIL.run) return "no run";
      step(27);
      if (TAILR.stage !== "there") return "still " + TAILR.stage;
      bodyPlace(-1.2, 0, 0);
      const go = PLACE.uses.find(q => /^Go aboard/.test(text(q)));
      if (!go) return "the lock says nothing";
      go.go();
      for (let i = 0; i < 40 && TAILR.stage !== "out"; i++) step(0.5);
      if (TAILR.stage !== "out") return "not aboard";
      step(1);
      tailGet({ parts: 5 }, true);
      bodyPlace(-1.8, 0, Math.PI);
      const home = PLACE.uses.find(q => /^Go home/.test(text(q)));
      if (!home) return "no way home";
      home.go();
      for (let i = 0; i < 40 && PLACE.id !== "tug"; i++) step(0.5);
      step(1);
      if (PLACE.id !== "tug") return "not home";
      if (tailKept().parts !== 5 || TAIL.run || TAILR.stage !== "home") return "the bag was not emptied";
    });
    await part("a save in the middle of a hull", () => {
      TT.fresh();
      QUEST.on = true;
      QUEST.step = "tail";
      const run = TT.aboard("quiet", "loyal", 77);
      TT.look();
      tailDone("rod", true);
      const know = Object.keys(run.know).length, seed = run.seed, folk = PEOPLE.filter(q => q.feet).map(q => q.id).sort().join(); // prettier-ignore
      saveNow();
      TT.fresh();
      if (!saveLoad()) return "it does not load";
      step(1);
      if (!TAIL.run || TAIL.run.seed !== seed) return "another run";
      if (Object.keys(TAIL.run.know).length !== know) TT.wrong.push("you forgot things");
      if (!/^tail/.test(PLACE.id)) TT.wrong.push("in " + PLACE.id);
      const now = PEOPLE.filter(q => q.feet).map(q => q.id).sort().join(); // prettier-ignore
      if (now !== folk) TT.wrong.push(`aboard were ${folk}, now ${now}`);
      if (!tailDone("rod")) TT.wrong.push("the rod is back");
      QUEST.on = false;
    });
    await part("a save in the middle of a knot, and home after it", () => {
      TT.fresh();
      Object.assign(tailKept(), { knots: null });
      QUEST.on = true;
      QUEST.step = "tail";
      TT.aboard("knot:osla+sign", null, 77, { hull: "hauler" });
      TT.look();
      TT.look();
      tailTalk("knot");
      TT.say([TAIL_KNOTS.ties["osla+sign"].ask, TAIL_KNOTS.ties["osla+sign"].opts[0][0]]);
      const was = JSON.stringify([TAIL.run.know, TAIL.run.mind, TAIL.run.hull, TAIL.run.size]); // prettier-ignore
      saveNow();
      TT.fresh();
      if (!saveLoad()) return "it does not load";
      step(1);
      if (JSON.stringify([TAIL.run.know, TAIL.run.mind, TAIL.run.hull, TAIL.run.size]) !== was) return "it comes back otherwise: " + was;
      if (!TAIL.run.mind.ends || TAIL.run.mind.ends.tie !== "lived") return "what you decided is not there";
      tailGoing();
      placeStart("tug");
      tailHome();
      saveNow();
      const kept = JSON.stringify(tailKept().knots);
      if (!saveLoad() || JSON.stringify(tailKept().knots) !== kept || !/osla\+sign/.test(kept)) return "it is not kept";
      QUEST.on = false;
    });
    // Bett has something new after every run, for longer than fifteen; the wall, the ledge and the pages keep up with it
    await part("twenty-four runs, and Bett says something new each time", () => {
      TT.fresh();
      const K = tailKept(), said = new Set(), asked = [], ids = Object.keys(TAIL.tales); // prettier-ignore
      Object.assign(K, { runs: 0, falls: 0, pages: [], heard: [], words: [], seen: {}, tales: {}, home: [], log: "" });
      placeStart("tug");
      step(1);
      for (let n = 0; n < 24; n++) {
        const id = n % 2 && n / 2 < ids.length ? ids[(n - 1) / 2] : null;
        TAIL.run = { ship: "Test", hull: Object.keys(TAIL.hulls)[n % 6], tale: null, company: "nobody", decks: [1, 2], done: n % 5 ? {} : { "foe:a": 1, "kit:k": "ear" }, got: { parts: n * 2, cells: 0, things: [] }, rigs: [], know: {} };
        if (id) (K.tales[id] = { end: Object.keys(TAIL.tales[id].ends)[0], truth: Object.keys(TAIL.tales[id].truths)[0], run: K.runs, mind: {}, had: {} }), K.pages.push(id);
        factSet("tail.cuts", n >> 2);
        TAILR.stage = "out";
        tailHome(n % 7 === 6 ? "air" : "");
        step(0.5);
        tailBettTalk();
        if (!TALK.on) return "Bett says nothing after run " + n;
        const words = TALK.on.nodes.a.say.slice(1), fresh = words.filter(w => !said.has(w)); // prettier-ignore
        for (const [k, v] of Object.entries(TALK.on.nodes)) for (const w of v.say) if (typeof w !== "string" || !w || /undefined|NaN/.test(w)) TT.wrong.push(`run ${n}, ${k}: "${w}"`);
        for (const v of Object.values(TALK.on.nodes)) for (const o of v.opts || []) if (o[1] && !TALK.on.nodes[o[1]]) TT.wrong.push(`run ${n}: "${o[0]}" leads nowhere`);
        if (n && !fresh.length) TT.wrong.push(`nothing new after run ${n}`);
        words.forEach(w => said.add(w));
        const o = TALK.on.nodes.a.opts, c = o.find(q => q[1] === "count"); // prettier-ignore
        if (/^said_/.test(o[0][1])) (o[0][2](), asked.push(o[0][1]));
        if (c) (c[2](), asked.push("count:" + K.heard[K.heard.length - 1]));
        TALK.done = null;
        talkShut();
        (K.words || []).length = 0;
      }
      if (asked.filter(q => /^count/.test(q)).length < 7) TT.wrong.push("the pages lead to only: " + asked.join(" "));
      if (TAILR.marks.ids.length !== ids.length) TT.wrong.push(TAILR.marks.ids.length + " things on the ledge");
      if (TAILR.sheets.filter(m => !m.hidden).length !== ids.length) TT.wrong.push("not all pages hang");
      for (const u of PLACE.uses.filter(q => /ledge|the pages/.test(text(q)))) { const at = val(u.at), z = at[2] > 0 ? 1.6 : -1.5; if (![-0.3, 0, 0.3, 0.5].some(k => standAt(at[0] + k, z, 0.24) && useSees([at[0] + k, 1.6, z], at) && len3(k, 1.6 - at[1], z - at[2]) < u.near)) TT.wrong.push("cannot get near: " + text(u)); } // prettier-ignore
      return "";
    });
    // each of those you may meet again: there, on the floor, with something to say and something in their hands
    for (const id of Object.keys(TAIL_FACES)) await part("met again: " + id, () => {
      TT.fresh();
      const K = tailKept(), mk = (end, truth) => ({ end, truth, run: 0, mind: {}, had: {} }); // prettier-ignore
      Object.assign(K, { runs: 9, met: Object.keys(TAIL_FACES).filter(q => q !== id), shade: 9, tales: { prisoner: mk("booth", "cell"), quiet: mk("out", "two"), longbreath: mk("up", "owed"), evenhand: mk("line", "both"), again: mk("gave", "mate"), hindmost: mk("gave", "pup"), lampnine: mk("table", "true") } });
      if (tailFaceDue(K) !== id) return "is never due";
      const run = tailFill(tailRunFor(301, { hull: "hauler", tale: null, ship: "Test", troubles: [], company: "nobody", reach: 0 })), i = run.decks.findIndex(D => D.rooms.some(q => q.put.some(p => p.id === "face"))); // prettier-ignore
      if (i < 0) return "found no room";
      Object.assign(run, { deck: i, got: { parts: 9, cells: 0, things: [] }, rigs: [] });
      TAIL.run = run;
      TAILT.of = null;
      TAILR.stage = "out";
      tailGo(run, i);
      step(1);
      TT.flood();
      const p = PEOPLE.find(q => q.id === "face" && q.feet), u = PLACE.uses.find(q => q.who === "face"); // prettier-ignore
      if (!p || !u) return "is not there";
      if (!near(u)) return "you cannot get near";
      stand(u);
      step(1);
      if (!TAIL.run.mind.hailed) TT.wrong.push(`does not call out: ${len2(p.x - BODY.x, p.z - BODY.z).toFixed(1)} m, sees ${useSees([p.x, 1.6, p.z], [BODY.x, 1.4, BODY.z])}, ${p.hidden}, ${JSON.stringify(TAIL.run.mind)}`);
      for (let k = 0; k < 2; k++) {
        u.go();
        step(0.3);
        const N = TALK.on.nodes;
        if (TALK.on.start !== undefined && TALK.on.start !== "ab"[k]) TT.wrong.push("begins at " + TALK.on.start);
        for (const [n, v] of Object.entries(N)) { for (const w of v.say) if (!w || /undefined/.test(w)) TT.wrong.push(`${n}: "${w}"`); for (const o of v.opts || []) if (o[1] && !N[o[1]]) TT.wrong.push(`"${o[0]}" leads nowhere`); if (v.run) v.run(); } // prettier-ignore
        TALK.done = null;
        talkShut();
        step(0.3);
      }
      if (tailFaceDue(K) === id) TT.wrong.push("comes twice");
    });
    await part("falling, and she comes round again", async () => {
      TT.fresh();
      TT.aboard("quiet", "two", 9);
      tailLearn("orlo");
      tailGet({ parts: 9 }, true);
      tailFell("fight");
      if (PLAYTEST.now) await 0;
      await new Promise(r => setTimeout(r, 1300));
      step(1);
      const K = tailKept(), t = K.tales.quiet; // prettier-ignore
      if (PLACE.id !== "tug") return "you wake in " + PLACE.id;
      if (K.parts) TT.wrong.push("you kept what was in the bag");
      if (!t || !t.open || !t.know.orlo) return "you forgot what you knew";
      const again = tailChart().find(c => c.tale === "quiet");
      if (!again) return "she does not come round";
      const run = tailFill(tailRunFor(again.seed, { hull: again.hull, tale: "quiet", ship: again.ship, troubles: [], reach: 0, company: "nobody" }));
      if (run.truth !== "two" || run.back !== 1 || !run.know.orlo) TT.wrong.push("she is another ship now");
    });
    return R;
  };
  // each company in two ships: they are there, they do what they do for three minutes, and what they say holds
  TT.company = () => {
    const R = {};
    for (const id of Object.keys(TAIL.company)) for (const [hull, reach] of [["hauler", 0], ["crank", 2]]) {
      TT.wrong = [];
      try {
        TT.fresh();
        const run = TT.aboard(null, null, 31 + reach, { hull, company: id, reach }), said = new Set(); // prettier-ignore
        step(6);
        const deck = run.decks.length - 1;
        const n = id === "nobody" ? 0 : id === "rival" ? 1 : 2, q = TAIL.W.plan.rooms.find(v => v.id === TAIL.plan.entry); // prettier-ignore
        if (id === "holdouts" && deck) (tailGo(run, deck), step(6));
        bodyPlace(q.x0 + 1, 0, 0);
        const all = () => (id === "rival" ? PEOPLE.filter(v => v.id === "tove" && v.feet) : FOES.list.filter(f => !f.off)); // prettier-ignore
        if (n ? all().length < n : FOES.list.length) TT.wrong.push(`${all().length} people are here`);
        for (let i = 0; i < 180 && !FIGHT.down; i++) { step(1, 15); for (const h of HUD.bubbles) if (h.t > 0 && h.text) said.add(h.text); } // prettier-ignore
        if (id === "rival" && !(run.rival || {}).got) TT.wrong.push("she finds nothing in three minutes");
        if (id === "holdouts" && FOES.list.some(f => f.awake)) TT.wrong.push("they fight you for nothing");
        // talk to them
        const u = PLACE.uses.find(v => v.who && /^(hold0|tove)/.test(v.who) && !(v.off && v.off()));
        if (["rival", "holdouts"].includes(id)) { if (!u) { if (!(run.rival || {}).gone) TT.wrong.push("nobody to talk to"); } else { u.go(); if (!TALK.on) TT.wrong.push("they say nothing"); for (const v of Object.values(TALK.on ? TALK.on.nodes : {})) { for (const w of v.say) if (!w || /undefined/.test(w)) TT.wrong.push(`"${w}"`); for (const o of v.opts || []) if (o[1] && !TALK.on.nodes[o[1]]) TT.wrong.push(`${o[0]} leads nowhere`); } const e = TT.say(id === "rival" ? ["Halves", "Who are you", "Go on"] : ["Is there anything", "How long", "I'll leave"]); if (e) TT.wrong.push(e); } } // prettier-ignore
        // strippers: one falls, and the count finds it out
        if (id === "strippers" && !FIGHT.down) { const f = FOES.list.find(v => !v.dead); if (f) { foeFall(f, [1, 0, 0], 1, false); for (let i = 0; i < 90; i++) step(1, 15); if (FOES.list.some(v => !v.dead) && !f.told2 && !FOES.list.some(v => v.awake)) TT.wrong.push("nobody misses the one who fell"); } } // prettier-ignore
        tailGoing();
        placeStart("tug");
        tailHome();
        step(0.5);
      } catch (e) { TT.wrong.push(e.stack.slice(0, 400)); } // prettier-ignore
      R[`${id} in a ${hull}`] = [...new Set(TT.wrong)];
    }
    return R;
  };
  // each aside, in a room it may be in: does it fit, can you come to it, does everything in it work, and does it stay as you left it?
  TT.asides = shots => {
    const W = (TT.wrong = []), left = new Set(Object.keys(TAIL.asides).filter(k => TAIL.asides[k].sign !== 2)), all = left.size; // prettier-ignore
    if (all < 24) W.push(`only ${all} asides`);
    const hulls = Object.keys(TAIL.hulls);
    for (let n = 0; n < 40 && left.size; n++) {
      TT.fresh();
      const hull = hulls[n % hulls.length], run = tailFill(tailRunFor(700 + n, { hull, tale: null, ship: "Test", troubles: [], company: "nobody", reach: 0 }));
      for (const D of run.decks) for (const R of D.rooms) for (const put of R.put || []) if (put.what === "aside") {
        const w = R.x1 - R.x0, d = R.z1 - R.z0, id = [...left].find(k => { const A = TAIL.asides[k]; return !run["has:" + k] && tailRoomIs(R, A.rooms) && !(A.not || []).includes(hull) && (!A.hulls || A.hulls.includes(hull)) && Math.min(w, d) > A.size[1] + 1.3 && Math.max(w, d) > A.size[0] + 0.6; }); // prettier-ignore
        if (id) ((put.id = id), (run["has:" + id] = 1));
      }
      Object.assign(run, { deck: 0, got: { parts: 0, cells: 0, things: [] }, rigs: [] });
      TAIL.run = run;
      TAILT.of = null;
      for (let i = 0; i < run.decks.length; i++) {
        TAILT.asideAt = {};
        tailGo(run, i);
        step(0.8);
        TT.flood();
        const mine = Object.entries(TAILT.asideAt).filter(([k]) => left.has(k));
        for (const [k, L] of mine) {
          if (!L) { (TT.nofit ||= {})[k] = (TT.nofit[k] || 0) + 1; continue; } // (no room left between the furniture: allowed, now and then)
          left.delete(k);
          const us = L.uses || [];
          if (!us.length) W.push(`${k}: nothing to look at`);
          for (const u of us) if (text(u) && !near(u) && !feel(u)) W.push(`${k} in ${L.K.room.kind}: cannot get near "${text(u)}"`);
          if (shots) shots(k, L);
          let words = 0;
          for (let round = 0; round < 3; round++) for (const u of us) if (text(u)) { stand(u); u.go(); step(0.2); words++; for (let t = 0; t < 5 && TAILB.busy; t++) step(1); } // prettier-ignore
          if (L.ext && !L.floor) { const f = { N: [L.x - L.w / 2, L.z, L.x + L.w / 2, L.z + L.d], S: [L.x - L.w / 2, L.z - L.d, L.x + L.w / 2, L.z], W: [L.x, L.z - L.w / 2, L.x + L.d, L.z + L.w / 2], E: [L.x - L.d, L.z - L.w / 2, L.x, L.z + L.w / 2] }[L.side], o = Math.max(f[0] - L.ext[0], f[1] - L.ext[1], L.ext[2] - f[2], L.ext[3] - f[3]); if (o > 0.08) W.push(`${k}: stands ${o.toFixed(2)} m outside its size`); } // prettier-ignore
        }
        if (mine.length) (tailGo(run, i), step(0.5)); // (built again, with what you did to it)
      }
    }
    for (const k of left) W.push(`${k}: found no room in 40 ships (${(TT.nofit || {})[k] || 0} times too full)`);
    return W;
  };
  // stand before a beat ("tibb+coat:folk", "quiet:isa", "face:rusk"), for a picture: from the front and from the side
  TT.pose = (what, seed, hull, size, after) => {
    TT.fresh();
    const [a, beat] = what.split(":"), K = tailKept(), face = a === "face", tale = face ? null : a.includes("+") ? "knot:" + a : a, D = TAIL.tales[tale]; // prettier-ignore
    if (!face && !D) return "no such tale";
    if (face) Object.assign(K, { runs: 9, met: Object.keys(TAIL_FACES).filter(q => q !== beat), shade: 9, tales: Object.fromEntries(Object.keys(TAIL.tales).map(t => [t, { end: ({ prisoner: "booth", quiet: "out", longbreath: "up", evenhand: "line", again: "gave", hindmost: "gave", lampnine: "table" })[t] || "x", truth: ({ prisoner: "cell", quiet: "two", longbreath: "owed", evenhand: "both", again: "mate", hindmost: "pup" })[t] || "x", run: 0, mind: {}, had: {} }])) }); // prettier-ignore
    const run = tailFill(tailRunFor(seed, { hull: hull || (D && D.hull) || "hauler", tale, ship: "Test", troubles: [], company: "nobody", reach: 0, size })), id = face ? "face" : beat; // prettier-ignore
    Object.assign(run, { deck: 0, got: { parts: 0, cells: 0, things: [] }, rigs: [] });
    TAIL.run = run;
    TAILT.of = null;
    for (let i = 0; i < run.decks.length; i++) {
      tailGo(run, i);
      step(0.6);
      const who = PEOPLE.find(q => (q.id === (face ? "face" : beat) || (beat === "folk" && q.id === "knot")) && q.feet), at = who ? [who.x, who.seat ? 0.9 : 1.2, who.z] : (L => L && L.at(0, 0.8, 0.5))((TAILT.at || {})[beat]); // prettier-ignore
      if (!at) continue;
      step(after, 20);
      FIGHT.on = false;
      const O = who ? [who.x, who.z] : [at[0], at[2]], spots = []; // prettier-ignore
      for (let k = 0; k < 32; k++) for (const m of [2.3, 1.8, 1.4]) { const x = O[0] + Math.cos(k * 0.196) * m, z = O[1] + Math.sin(k * 0.196) * m; if (standAt(x, z, 0.24) && useSees([x, 1.6, z], [O[0], who ? 1.3 : at[1] + 0.2, O[1]])) { spots.push([x, z, k * 0.196]); break; } } // prettier-ignore
      if (!spots.length) return "no place to stand";
      const s0 = spots[Math.floor(spots.length / 2)], s1 = spots.reduce((b, s) => (Math.abs(Math.abs(Math.atan2(Math.sin(s[2] - s0[2]), Math.cos(s[2] - s0[2]))) - 1.2) < Math.abs(Math.abs(Math.atan2(Math.sin(b[2] - s0[2]), Math.cos(b[2] - s0[2]))) - 1.2) ? s : b)); // prettier-ignore
      TT.view = v => { const s = v ? s1 : s0; PLAYING = true; bodyPlace(s[0], s[1], Math.atan2(at[2] - s[1], at[0] - s[0])); PLAYTEST.look(at[0], at[1], at[2]); step(0.15, 30); document.getElementById("start").hidden = true; PLAYTEST.look(at[0], at[1], at[2]); drawNow(); drawNow(); return cv.toDataURL("image/jpeg", 0.88); }; // prettier-ignore
      return 2;
    }
    return "not built";
  };
  // every tie of the knots: built, reached, each thing you can decide in it, and what comes of that
  TT.knots = (only, seed = 0) => {
    const R = {}, hulls = Object.keys(TAIL.hulls), ties = Object.values(TAIL_KNOTS.ties); // prettier-ignore
    let n = 0;
    for (const d of ties) {
      n++;
      if (only && !d.id.includes(only)) continue;
      const P = TAIL_KNOTS.folk[d.folk], F = TAIL_KNOTS.finds[d.find], finds = Object.keys(F.ends).filter(k => !F.ends[k].only || F.ends[k].only.includes(d.form)); // prettier-ignore
      const D = TAIL.tales["knot:" + d.id], fits = hulls.filter(h => !(F.not || []).includes(h) && !(d.not || []).includes(h)); // prettier-ignore
      for (let v = 0; v < Math.max(d.opts.length, finds.length); v++) {
        const W = (TT.wrong = []), opt = d.opts[v % d.opts.length], find = finds[v % finds.length], hull = fits[(n * 3 + v) % fits.length], size = ["middle", "small", "big"][(n + v) % 3], o = d.id + " " + opt[1] + "/" + find; // prettier-ignore
        try {
          TT.fresh();
          Object.assign(tailKept(), { knots: null, runs: 5, now: null, home: [], post: [], words: [], heard: [] });
          const run = tailFill(tailRunFor(900 + n * 37 + v * 7 + seed * 1013, { hull, tale: "knot:" + d.id, ship: "Test", troubles: [], company: "nobody", reach: 0, size }));
          Object.assign(run, { deck: 0, got: { parts: 0, cells: 9, things: [] }, rigs: [] });
          TAIL.run = run;
          TAILT.of = null;
          const beats = new Set(), seek = fn => { for (let i = 0; i < run.decks.length; i++) { const r = fn(); if (r) return r; if (run.decks.length > 1) (tailGo(run, (run.deck + 1) % run.decks.length), step(0.6)); } return null; }; // prettier-ignore
          for (let i = 0; i < run.decks.length; i++) {
            tailGo(run, i);
            step(0.6);
            for (const [id, L] of Object.entries(TAILT.at || {})) if (L.K.W === TAIL.W) beats.add(id);
            TT.flood();
            for (const u of PLACE.uses) if (u.beat && text(u) && !near(u) && !feel(u)) W.push(`${hull}: cannot get near "${text(u)}"`);
          }
          for (const q of D.beats) if (!q.spare && !beats.has(q.id)) W.push(`${hull} ${size}: beat "${q.id}" was not built`);
          for (let i = 0; i < run.decks.length; i++) (TT.look(), run.decks.length > 1 && (tailGo(run, (run.deck + 1) % run.decks.length), step(0.6)));
          for (const k of ["first", "heart", "thing"]) if (!run.know[k] && beats.has(k)) W.push("you do not learn " + k);
          // the thing itself: do what can be done with it. (Which deeds may be done must not shut every answer out)
          const early = v % 2, deed = () => { step(2); const w = tailVal(F.ends[find].do, d), u = seek(() => PLACE.uses.find(q => q.beat && (text(q) === w || (q.say2 && val(q.say2) === w)))); if (!u) return W.push(`nothing says "${w}"`); stand(u); text(u) === w ? u.go() : u.go2(); if (run.mind.ends.find !== find) W.push("the deed is not kept"); }; // prettier-ignore
          if (early) deed();
          const who = seek(() => PEOPLE.find(q => q.id === "knot" && q.feet));
          if (!who) W.push("they are not there");
          else {
            const u = PLACE.uses.find(q => q.who === "knot");
            if (!u || !stand(u) || !(near(u) || feel(u))) W.push(`${hull}: you cannot get near them`);
            tailTalk("knot");
            const can = !opt[4] || opt[4](run.mind.ends), w = can ? opt : d.opts.find(q => !q[4] || q[4](run.mind.ends)); // prettier-ignore
            const e = TT.say([...P.asks.map(q => q[0]), d.ask, w[0], P.deal[0], P.deal[2][v % P.deal[2].length][0]]);
            if (e) W.push(e);
            step(0.3);
            tailTalk("knot");
            if (TALK.on && TALK.opts.some(q => q[0] === d.ask)) W.push("they can be asked twice");
            const all = Object.values(TALK.on ? TALK.on.nodes : {}).flatMap(q => [...q.say, ...(q.opts || []).map(z => z[0])]);
            for (const w of all) if (typeof w !== "string" || !w || /undefined|\[object/.test(w)) W.push("broken words: " + w);
            talkShut();
          }
          if (!early) deed();
          if (tailNotes().some(q => !q || /undefined/.test(q))) W.push("a broken note");
          if (!tailNotes().includes(d.both)) W.push("what they say together is not in your notes");
          if (run.deck) (tailGo(run, 0), step(0.4));
          tailGoing();
          placeStart("tug");
          bodyPlace(-1.5, 0, Math.PI);
          tailHome();
          step(0.4);
          const K = tailKept();
          if (!K.knots.seen.includes(d.id) || !K.knots.folk[d.folk].deal) W.push("it is not kept");
          if (Object.keys(K.tales).some(k => /^knot/.test(k)) || K.pages.some(k => /^knot/.test(k))) W.push("it counts as a tale");
          let came = 0;
          for (let r = 0; r < 5; r++) {
            for (const { row } of tailAfter()) (came++, ["bett", "radio"].forEach(k => row[k] !== undefined && /undefined|\[object/.test(String(tailVal(row[k], {}))) && W.push("broken words: " + row.id)));
            tailDeliver();
            if (r < 1) (tailBettTalk(), TT.say(["Later"]));
            while ((K.post || []).length) (tailPostRead(), TT.say(["Put it"]));
            K.runs++;
          }
          if (!came && !K.knots.folk[d.folk].next.length) W.push("nothing comes of it");
        } catch (e) { W.push(e.stack.slice(0, 400)); } // prettier-ignore
        R[`${o} (${hull}, ${size})`] = [...new Set(W)];
      }
    }
    return R;
  };
  // forty runs in a row on one save, taken off the chart as somebody might who plays: what was each about?
  TT.forty = seed => {
    TT.wrong = [];
    TT.fresh();
    const list = [], ties = [], tales = [], folk = {}; // prettier-ignore
    LEDGER.facts.tail = undefined;
    let K = tailKept();
    Object.assign(K, { seed: 4242 + seed * 77, began: true });
    const r = tailRnd(99 + seed), count = {}; // prettier-ignore
    placeStart("tug");
    for (let n = 0; n < 40; n++) {
      const rows = tailChart(), was = new Set(tailAfter().map(q => q.key)); // prettier-ignore
      for (const c of rows) if (!c.tale && !c.face && !c.knot && tailCompanyOf(c) !== "holdouts") TT.wrong.push(`run ${n + 1}: ${c.ship} has nothing in it`);
      const c = r.pick(rows), run = tailFill(tailRunFor(c.seed, tailWishOf(c))), T = TAIL.tales[run.tale], d = tailKnotOf(run); // prettier-ignore
      if (run.miss) TT.wrong.push(`run ${n + 1}: ${run.miss} beats of ${run.tale} found no room (${run.hull}, ${run.size})`);
      Object.assign(run, { deck: 0, got: { parts: 3 + r.int(0, 5), cells: 0, things: [] }, rigs: run.rigs || [] });
      TAIL.run = run;
      TAILT.of = null;
      TAILR.stage = "out";
      tailTelling(run);
      Object.assign(K, { lastHull: run.hull, lastCompany: run.company, lastTroubles: run.troubles });
      const asides = run.decks.flatMap(D => D.rooms.flatMap(q => (q.put || []).filter(p => p.what === "aside" && p.id).map(p => p.id))); // prettier-ignore
      let about = "";
      if (new Set(asides).size < asides.length) TT.wrong.push(`run ${n + 1}: the same small scene twice in one ship`);
      if (c.face) { const who = asides.includes("face") && tailFaceDue(K); about = "MET AGAIN: " + (who || "nobody was put there"); if (who) (K.met ||= []).push(who); else TT.wrong.push(`run ${n + 1}: nobody was put there`); } // prettier-ignore
      else if (d) {
        const N = run.mind, a = r.pick(d.opts), E = (N.ends = {}); // prettier-ignore
        if (r() < 0.7) E.find = r.pick(Object.keys(TAIL_KNOTS.finds[d.find].ends).filter(k => !(q => q.only && !q.only.includes(d.form))(TAIL_KNOTS.finds[d.find].ends[k])));
        if (r() < 0.85) E.tie = (a[4] && !a[4](E) ? d.opts[0] : a)[1];
        if (!N.had.deal && r() < 0.7) E.deal = r.pick(TAIL_KNOTS.folk[d.folk].deal[2])[1];
        Object.assign(run.know, { first: true, heart: true, thing: true, folk: true, asked: true });
        about = `knot: ${d.both}  [${d.id}, ${N.n ? "met " + N.n + "x before" : "new"}: ${[E.tie, E.find, E.deal].filter(Boolean).join(", ")}]`;
        if (ties.includes(d.id)) TT.wrong.push(`run ${n + 1}: ${d.id} again, after ${n - ties.lastIndexOf(d.id)} runs`);
        ties.push(d.id);
        (folk[d.folk] ||= []).push(n);
      } else if (T) {
        const e = r.pick(Object.keys(T.ends));
        tailEnd(e);
        about = `TALE ${T.id} (${T.name}): ${run.truth} -> ${e}`;
        if (tales.includes(T.id)) TT.wrong.push(`run ${n + 1}: ${T.id} twice`);
        tales.push(T.id);
      } else about = "people live there (" + run.company + ")" + (asides.length ? ", and " + asides.join(", ") : "");
      // (what a player does on the way: a box, a dead man's rig, and the signs of somebody behind you)
      if (run.tale !== "again") for (const D of run.decks) for (const q of D.rooms) for (const v of q.put || []) if (v.id && /^(loot|kit)/.test(v.id) && r() < 0.5) run.done[v.what + ":" + v.id] = v.what === "kit" ? (v.data.rigs || [])[0] || 1 : 1; // prettier-ignore
      for (const id of asides) if (/^shade/.test(id) && r() < 0.6) K.shade = Math.max(K.shade || 0, +id.slice(5) + 1);
      placeStart("tug");
      TAILR.stage = "out";
      tailHome();
      step(0.1);
      const news = tailAfter().filter(q => !was.has(q.key)).map(q => Object.keys(q.row).filter(k => /^(bett|letter|radio|guest|gift)$/.test(k)).join("+") + " from " + q.tale.replace("knot:", "")); // prettier-ignore
      tailDeliver();
      while ((K.post || []).length) (tailPostRead(), TT.say(["Put it"]));
      list.push(`  ${String(n + 1).padStart(2)}. ${run.ship}, ${run.hull}, ${run.size}: ${about}${asides.length && !c.face && (d || T) ? "\n        also: " + asides.join(", ") : ""}${news.length ? "\n        then: " + news.join("; ") : ""}`);
      const kind = c.face ? "faces" : d ? "knots" : T ? "tales" : "people"; count[kind] = (count[kind] || 0) + 1; // prettier-ignore
      if (K.runs !== n + 1) TT.wrong.push(`run ${n + 1} was not counted`);
      // a save now and then, and on from what it holds
      if (n % 10 === 9) { const a = JSON.stringify(tailKept().knots), b = JSON.stringify(tailChart()); LEDGER.facts.tail = JSON.parse(JSON.stringify(LEDGER.facts.tail)); if (JSON.stringify(tailKept().knots) !== a || JSON.stringify(tailChart()) !== b) TT.wrong.push("a save changes the chart"); K = tailKept(); } // prettier-ignore
    }
    for (const [k, v] of Object.entries(folk)) for (let i = 1; i < v.length; i++) if (v[i] - v[i - 1] < 3) TT.wrong.push(`${k} after ${v[i] - v[i - 1]} runs again`);
    list.push("  " + JSON.stringify(count) + ", " + new Set(ties).size + " ties, " + JSON.stringify(Object.fromEntries(Object.entries(folk).map(([k, v]) => [k, v.length]))));
    return { list, wrong: [...new Set(TT.wrong)] };
  };
  // each rig, in the hand and at work
  TT.rigs = () => {
    const R = {};
    const front = m => [BODY.x + Math.cos(BODY.yaw) * m, BODY.z + Math.sin(BODY.yaw) * m];
    // the middle of the biggest room, looking along its longest side
    const hall = () => { const q = [...TAIL.W.plan.rooms].filter(v => v.role !== "duct").sort((a, b) => (b.x1 - b.x0) * (b.z1 - b.z0) - (a.x1 - a.x0) * (a.z1 - a.z0))[0]; let best = null, most = 0; for (let x = q.x0 + 1; x < q.x1 - 1; x += 0.5) for (let z = q.z0 + 1; z < q.z1 - 1; z += 0.5) for (const yaw of [0, Math.PI / 2, Math.PI, -Math.PI / 2]) { if (!standAt(x, z, 0.3)) continue; const l = useRay([x, 1, z], [Math.cos(yaw), 0, Math.sin(yaw)], 9); if (l > most) ((most = l), (best = [x, z, yaw])); } bodyPlace(...best); BODY.pitch = 0; step(0.2); return q; }; // prettier-ignore
    const foe = (m, calm = true) => { let f = null; const [x, z] = front(m); tailFoeAt(tailRoomOf(x, z).id, "gunner", { spot: [x, z, 0], calm, then: q => (f = q) }); for (let i = 0; i < 60 && !f; i++) step(0.1); return f; }; // prettier-ignore
    const door = lock => { const D = Object.values(TAIL.W.doors).find(q => q.m && q.kind !== "crawl" && !!q.lock === lock && [-1, 1].some(s => standAt(q.d.ax ? q.x + s : q.x, q.d.ax ? q.z : q.z + s, 0.24))); if (!D) return null; const s = [-1, 1].find(k => standAt(D.d.ax ? D.x + k : D.x, D.d.ax ? D.z : D.z + k, 0.24)); doorSet(D.m, false); bodyPlace(D.d.ax ? D.x + s : D.x, D.d.ax ? D.z : D.z + s, D.d.ax ? (s > 0 ? Math.PI : 0) : s > 0 ? -Math.PI / 2 : Math.PI / 2); step(0.2); return D; }; // prettier-ignore
    const use = () => tailRigUse(0);
    const checks = {
      arm: () => { const u = PLACE.uses.find(q => /^Take the/.test(text(q)) && [4, 5, 3, 2.6].some(m => { const at = val(q.at); for (let a = 0; a < 24; a++) { const x = at[0] + Math.cos(a * 0.262) * m, z = at[2] + Math.sin(a * 0.262) * m; if (!standAt(x, z, 0.24) || !useSees([x, 1.6, z], at)) continue; bodyPlace(x, z, 0); step(0.1); PLAYTEST.look(...at); return true; } return false; })); if (!u) return "nothing to reach for"; const was = text(u); use(); step(0.6); return text(u) === was ? `it did not take: ${was}` : ""; }, // prettier-ignore
      plaster: () => { const D = door(false); if (!D) return "no door"; use(); step(0.3); return D.lock && D.m.want === 0 ? "" : "the door is not stuck"; },
      ear: () => { hall(); foe(3); use(); step(0.2); return [...document.querySelectorAll("#tailears i")].some(e => e.style.display === "block") ? "" : "nobody is heard"; },
      voice: () => { hall(); const f = foe(5); if (!f) return "no foe"; f.p.yaw = BODY.yaw; use(); step(2, 30); return f.seen > 0.1 || f.heard ? "" : "nobody hears it"; },
      kick: () => { hall(); const [x, z] = [BODY.x, BODY.z]; use(); step(0.8, 60); return len2(BODY.x - x, BODY.z - z) > 1.8 ? "" : "you went " + len2(BODY.x - x, BODY.z - z).toFixed(2) + " m"; }, // prettier-ignore
      dark: () => { const q = hall(), s = q.power ?? 0; tailPower(s, true); use(); const off = !TAIL.W.power[s]; step(16); return off && TAIL.W.power[s] ? "" : `power ${off ? "went" : "stayed"}, then ${TAIL.W.power[s]}`; }, // prettier-ignore
      foam: () => { hall(); const p = front(1.25); use(); return !standAt(...p, 0.2) ? "" : "you can walk through it"; },
      line: () => { hall(); const [x, z, yaw] = [BODY.x, BODY.z, BODY.yaw]; use(); PLAYTEST.hold("KeyW"); step(1.4, 30); PLAYTEST.hold(); const far = len2(BODY.x - x, BODY.z - z); use(); step(1.2, 30); return far > 1.5 && len2(BODY.x - x, BODY.z - z) < 0.6 ? "" : `out ${far.toFixed(1)} m, back to ${len2(BODY.x - x, BODY.z - z).toFixed(1)} m`; }, // prettier-ignore
      torch: () => { const D = door(true); if (!D) return "no lock here"; use(); step(4.5); return D.lock ? "it is still locked" : ""; }, // prettier-ignore
      tag: () => { hall(); return TAIL.W.notices.reduce((k, fn) => k * fn({ p: BODY }, 6), 1) < 0.3 ? "" : "they see you as well as ever"; },
      spark: () => { const q = hall(), s = q.power ?? 0; const f = foe(1.5); if (!f) return "no foe"; PLAYTEST.look(f.p.x, 1.2, f.p.z); use(); if (!f.dead && f.state !== "stagger") TT.wrong.push(`the man stays up (${f.state}, ${len2(f.p.x - BODY.x, f.p.z - BODY.z).toFixed(1)} m)`); FOES.list.forEach(v => foeAway(v)); tailPower(s, false); BODY.pitch = -1.2; use(); return TAIL.W.power[s] ? "" : "no light"; }, // prettier-ignore
      felt: () => { const n = NOISE.run; tailRigsOff(); const w = NOISE.run; return n < 2 && w > 5 ? "" : `run ${n}, off ${w}`; },
      fan: () => { hall(); use(); step(2); return ""; },
      tar: () => { hall(); BODY.pitch = -0.5; use(); step(0.5); return TAILRIG.tar.length ? "" : "no tar"; },
      echo: () => { hall(); const [x, z] = [BODY.x, BODY.z]; PLAYTEST.hold("KeyW"); step(1.6, 30); PLAYTEST.hold("KeyS"); step(1.6, 30); PLAYTEST.hold("KeyW"); step(1.6, 30); PLAYTEST.hold(); const f = foe(4); if (!f) return "no foe"; f.p.yaw = BODY.yaw; f.heard = 0; f.seen = 0; bodyPlace(x, z, BODY.yaw); use(); step(7, 30); return TAILRIG.echo ? "it walks for ever" : f.seen > 0.05 || f.heard || f.state === "check" ? "" : `nobody hears it (${f.state} ${f.seen})`; }, // prettier-ignore
      thread: () => { const D = door(false); if (!D) return "no door"; doorSet(D.m, true); step(1.5); use(); if (!(TAILRIG.lines || []).length) return "it does not hang"; const f = foe(1.2); if (!f) return "no foe"; f.p.x = D.x; f.p.z = D.z; step(0.1, 30); return !TAILRIG.lines.length && f.state === "stagger" ? "" : `he walks on (${f.state})`; }, // prettier-ignore
      shroud: () => { hall(); const see = () => TAIL.W.notices.reduce((k, fn) => k * fn({ p: BODY }, 6), 1), a = see(); PLAYTEST.hold("KeyC"); step(2, 30); const b = see(); PLAYTEST.hold(); return a > 0.5 && b < 0.05 ? "" : `seen ${a}, under it ${b}`; }, // prettier-ignore
      lens: () => { hall(); use(); step(0.3); return ""; },
    };
    for (const id of Object.keys(TAIL.rigs)) {
      TT.wrong = [];
      try {
        for (const k of ["trail", "back", "dark"]) TAILRIG[k] = null;
        TT.fresh();
        TT.aboard(null, null, id === "torch" ? 4 : 12, { hull: "hauler" });
        for (const D of Object.values(TAIL.W.doors)) D.lock && id === "torch" && 0;
        tailRigTake(id);
        const e = checks[id] ? checks[id]() : "no check is written for it";
        if (e) TT.wrong.push(e);
        step(1);
        tailRigsOff();
      } catch (e) { TT.wrong.push(e.stack.slice(0, 400)); } // prettier-ignore
      R[id] = [...TT.wrong];
    }
    return R;
  };
}
