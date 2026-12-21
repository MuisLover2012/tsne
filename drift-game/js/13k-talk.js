// ===== talking to people: the world holds still and the camera glides in to their face =====
// E on a calm person (13j) opens a talk. The camera leaves your eye and settles on a head-and-shoulders close-up over
// your shoulder, black bars slide in, and their words show in a panel with numbered answers (number keys or click; pad up/down
// and A; Esc or B to leave). What they say depends on who they are, how they feel about you (disp, fear) and what has
// happened: a robbed vendor won't trade, the warden comes to settle a robbery, a scared citizen won't talk.
const TALK = { p: null, k: 0, node: null, sel: 0 };
const SHOP = [
  { n: "Charge packs ×12", cr: 10, buy: () => (S.res += 12) },
  { n: "Noise-maker", cr: 15, buy: () => S.decoys++ },
  { n: "Stim (heals 40, F to use)", cr: 12, buy: () => S.stims++ },
];
// what a shop item costs you: Speech and the Haggler perk lower it (stat "price")
const priceOf = it => Math.max(1, Math.round(it.cr * stat("price", 1)));
// what a person says at a given point in the talk: { text, opts: [[answer, action]] }; an action returns the next node
// (or nothing to end the talk)
function talkNode(p, node) {
  if (p.talk) return p.talk(p, node); // someone with their own talk: a guard questioning your disguise (13m), a hothead (13o)
  const bye = ["Leave.", () => null];
  if (p.role === "vendor") {
    if (node === "surrender")
      return {
        text: "Take it! Take the till, just don't shoot!",
        opts: [
          ["Rob the till.", () => void robTill(p)],
          [
            "Easy. Nobody's getting hurt.",
            () => {
              p.state = "calm";
              p.fear = Math.max(0, p.fear - 0.3);
              return "calmed";
            },
          ],
          bye,
        ],
      };
    if (node === "calmed") return { text: "...Then put that thing away before you scare off my trade.", opts: [bye] };
    if (p.robbed)
      return {
        text: "You've got some nerve, coming back here.",
        opts: [
          S.cr >= p.robbed && [
            "Here. Your power cells back.",
            () => {
              returnTill(p);
              return "returned";
            },
          ],
          bye,
        ].filter(Boolean),
      };
    if (node === "returned")
      return { text: "...Huh. Didn't expect that. Don't make me regret letting you near my stall.", opts: [bye] };
    if (p.disp < 25) return { text: "I don't sell to people who wave guns in my market. Go.", opts: [bye] };
    if (node === "trade")
      return {
        text: "Slow. The Unvoted scare off half my buyers. I'm saving for the stall next door; two stalls, and I can hire help.",
        opts: [["Back to business.", () => "hello"], bye],
      };
    return {
      text:
        (node === "sold" ? "Pleasure. Anything else? " : "Mother Quay's stall. Charge packs, noise-makers, stims. ") +
        "You have " +
        S.cr +
        " PC.",
      opts: [
        ...SHOP.map(it => [
          it.n + " — " + priceOf(it) + " PC",
          () => {
            const cr = priceOf(it),
              no = S.cr < cr ? "Not enough power cells" : it.ok && !it.ok() ? "You don't need that" : null;
            if (no) {
              toast(no, 1.4);
              return "hello";
            }
            S.cr -= cr;
            it.buy();
            emit("buy", { item: it.n, cr });
            p.disp = Math.min(100, p.disp + 3);
            sfx("tink");
            return "sold";
          },
        ]),
        ["How's trade?", () => "trade"],
        bye,
      ],
    };
  }
  if (p.role === "guard") {
    const q = PEOPLE.find(o => o.role === "vendor");
    if (node === "confront")
      return {
        text: "Mother Quay says you emptied her till. " + (q ? q.robbed : 0) + " power cells. Hand it back. Now.",
        opts: [
          S.cr >= (q ? q.robbed : 0) && [
            "Fine. Here.",
            () => {
              returnTill(q);
              p.state = "calm";
              p.disp = 20;
              return "warned";
            },
          ],
          [
            "Wasn't me.",
            () => {
              if (Math.random() * 100 < p.disp + stat("persuade", 0)) {
                p.state = "calm";
                p.disp = Math.max(0, p.disp - 20);
                return "doubt";
              }
              turnHostile(p, "Liar. Hands where I can see them!");
            },
          ],
          ["Make me.", () => void turnHostile(p, "Have it your way.")],
        ].filter(Boolean),
      };
    if (node === "warned") return { text: "Good. Once. You get once. Next time I don't ask.", opts: [bye] };
    if (node === "doubt") return { text: "...Maybe she's wrong. Maybe. I'll be watching you.", opts: [bye] };
    if (node === "place")
      return {
        text: "The market. Last free stalls on this deck. East of here is the Unvoted's hall; they don't come in, and I don't go out.",
        opts: [["Who are the Unvoted?", () => "unvoted"], bye],
      };
    if (node === "unvoted")
      return {
        text: "Deck crews who stopped taking orders. Armed, organised, and paid by someone. I'd go quiet in there, if I were stupid enough to go.",
        opts: [bye],
      };
    return {
      text:
        p.disp < 30
          ? "I've got my eye on you. Keep that gun down."
          : "Warden Dace, deck watch. Trouble stays out of this market while I'm on.",
      opts: [["What is this place?", () => "place"], bye],
    };
  }
  // the citizen
  if (p.fear > 0.5 || p.disp < 25) return { text: "P-please. I don't want trouble.", opts: [bye] };
  if (node === "goal")
    return {
      text:
        "Three more shifts and I've saved enough for a berth on the next hauler out. " +
        (p.gift ? "Thanks to you, maybe two." : "Somewhere with a sky."),
      opts: [
        S.cr >= 10 && [
          "Here, 10 power cells for the berth.",
          () => {
            S.cr -= 10;
            p.gift = (p.gift || 0) + 10;
            p.disp = Math.min(100, p.disp + 20);
            // the others see it, and like you better for it
            for (const o of PEOPLE)
              if (o !== p && !o.dead && los(o.x, o.y, p.x, p.y)) o.disp = Math.min(100, o.disp + 8 * (1 + (o.bonds.pell || 0)));
            return "thanks";
          },
        ],
        bye,
      ].filter(Boolean),
    };
  if (node === "thanks") return { text: "I... thank you. Truly. Not many on this deck would.", opts: [bye] };
  if (node === "warden")
    return { text: "Dace? She looks after this market. Looks after me, too.", opts: [["Back to the berth.", () => "goal"], bye] };
  return {
    text: "Pell. Just waiting out my last shifts.",
    opts: [["Last shifts?", () => "goal"], ["The warden?", () => "warden"], bye],
  };
}
// give the vendor her till back: she and the warden calm down, and the robbery is closed
function returnTill(q) {
  if (!q || !q.robbed) return;
  S.cr -= q.robbed;
  q.robbed = 0;
  q.reported = false;
  q.disp = 30;
  if (q.state !== "calm") settle(q, "...Thank you.");
}
// start talking to p (node picks where the talk opens)
function startTalk(p, node) {
  emit("talk", { who: p });
  TALK.p = p;
  document.body.classList.add("talking"); // the fight's read-outs step aside (css/screens.css)
  p.path = null;
  p.vx = p.vy = 0;
  p.mv = false;
  P.vx = P.vy = P.spd = 0;
  if (p.state === "calm" && !node) {
    // a calm person stops what they're doing to talk; the task timer waits
    p.act = "idle";
  }
  S.armed && P.ads > 0.5 && (P.ads = 0);
  mouseDown = rDown = false;
  freeMouse();
  setPrompt(null);
  $("toast").style.display = "none";
  showTalk(node || (p.state === "surrender" ? "surrender" : "hello"));
}
// show a node, or end the talk if there is none
function showTalk(node) {
  const p = TALK.p;
  if (!node || !p || p.dead || p.enemy) return endTalk();
  const n = talkNode(p, node);
  TALK.node = node;
  TALK.opts = n.opts;
  TALK.sel = 0;
  $("dlgName").textContent = p.name;
  talkSay(p, n.text);
  $("dlgOpts").innerHTML = n.opts.map((o, i) => `<li data-i="${i}"><b>${i + 1}</b> ${o[0]}</li>`).join("");
  $("dlgOpts").style.visibility = "hidden"; // the answers wait until the line has been said
  TALK.shown = false;
  $("dlg").style.display = "block";
  talkSel(0);
  talkType();
}
// what they say types out in the box in step with their mumble voice (02c-mumble), heard from where they stand
function talkSay(p, text) {
  if (TALK.say && TALK.say.v) TALK.say.v.stop();
  const V = voiceFor(p, "mid", p.role === "guard" || ENEMIES.includes(p)),
    v = liveVoice(p, text, V, 2);
  TALK.say = { text, v, times: v ? v.plan.times : typeTimes(text, V.rate), t0: performance.now() / 1000, n: -1 };
  talkType();
}
// show as much of the line as the typewriter has reached
function talkType() {
  const s = TALK.say;
  if (!s) return;
  if (s.n < s.text.length) {
    const t = performance.now() / 1000 - s.t0;
    let n = s.times.findIndex(x => x > t);
    n = n < 0 ? s.text.length : Math.max(0, n - 1);
    if (n !== s.n) $("dlgText").textContent = s.text.slice(0, (s.n = n));
  }
  if (s.n >= s.text.length) talkShowOpts();
}
// the answers appear once the whole line is out
function talkShowOpts() {
  if (TALK.shown) return;
  TALK.shown = true;
  $("dlgOpts").style.visibility = "visible";
}
// skip to the end of the line: all of it shows and the voice stops, as there are no letters left to say
function talkSkip() {
  const s = TALK.say;
  if (!s || s.n >= s.text.length) return false;
  if (s.v) s.v.stop();
  $("dlgText").textContent = s.text;
  s.n = s.text.length;
  talkShowOpts();
  return true;
}
// pick answer i
function talkPick(i) {
  const o = TALK.opts && TALK.opts[i];
  if (!o) return;
  talkSkip();
  sfx("tink", 0.4);
  showTalk(o[1]());
}
// move the highlighted answer (pad)
function talkSel(i) {
  const n = TALK.opts.length;
  TALK.sel = (i + n) % n;
  [...$("dlgOpts").children].forEach((li, k) => {
    li.classList.toggle("on", k === TALK.sel);
    if (k === TALK.sel) li.scrollIntoView({ block: "nearest" }); // a long list (a shop) scrolls to keep it in view
  });
}
// end a talk: the panel goes, the camera comes back
function endTalk() {
  talkSkip();
  TALK.p = null;
  document.body.classList.remove("talking");
  $("dlg").style.display = "none";
  if (cv.requestPointerLock && !padOn()) cv.requestPointerLock();
}
// while talking the world waits; only the person turns to face you
function talkFace(dt) {
  const p = TALK.p;
  turnTo(p, Math.atan2(P.y - p.y, P.x - p.x), 4, dt);
  talkType();
  emit("talking", { who: p, dt });
}
// the dialogue camera: ease from your eye to an over-the-shoulder close-up of the person (cam: x, y, a, h, zm)
function talkCam(cam) {
  TALK.k = clamp(TALK.k + (TALK.p ? 1 : -1) * FDT * 2.6, 0, 1);
  if (TALK.p) TALK.last = TALK.p;
  const n = TALK.last,
    t = TALK.k * TALK.k * (3 - 2 * TALK.k);
  if (!n || t <= 0) return 0;
  let ux = P.x - n.x,
    uy = P.y - n.y;
  const ul = Math.hypot(ux, uy) || 1;
  ux /= ul;
  uy /= ul;
  // sit a little off-axis like a film over-the-shoulder, and back off if a wall is in the way
  let d = 1.05,
    qx = n.x + ux * d,
    qy = n.y + uy * d;
  for (; d > 0.45; d -= 0.05) {
    qx = n.x + ux * d - uy * 0.2;
    qy = n.y + uy * d + ux * 0.2;
    if (!solid(qx, qy) && !propAt(qx, qy, 0.05)) break;
    qx = n.x + ux * d + uy * 0.2;
    qy = n.y + uy * d - ux * 0.2;
    if (!solid(qx, qy) && !propAt(qx, qy, 0.05)) break;
  }
  const qa = Math.atan2(n.y - qy, n.x - qx);
  cam.x += (qx - cam.x) * t;
  cam.y += (qy - cam.y) * t;
  cam.a += angDiff(cam.a, qa) * t;
  cam.h += (0.68 - cam.h) * t;
  cam.zm += (Math.max(0.75, (1.4 * d) / 1.05) - cam.zm) * t;
  return t;
}
// black bars top and bottom while talking
function talkBars(t) {
  if (!t && !TALK.bar) return;
  TALK.bar = t;
  const r = cvRect(),
    h = Math.round(t * r.height * 0.11) + "px";
  for (const [id, y] of [
    ["barT", r.top],
    ["barB", r.bottom],
  ]) {
    const s = $(id).style;
    s.display = t > 0 ? "block" : "none";
    s.left = r.left + "px";
    s.width = r.width + "px";
    s.height = h;
    s.top = id === "barT" ? y + "px" : "";
    s.bottom = id === "barB" ? innerHeight - y + "px" : "";
  }
}
// keys while talking: number keys answer, arrows choose, Enter or E picks, Esc leaves. Returns true if the key was used
function talkKey(code) {
  if (!TALK.p) return false;
  if (code === "Escape" || code === "Tab") endTalk();
  else if (/^Digit[1-9]$/.test(code))
    TALK.shown ? talkPick(+code[5] - 1) : talkSkip(); // before the answers show, a number only finishes the line
  else if (code === "ArrowUp" || code === "KeyW") talkSel(TALK.sel - 1);
  else if (code === "ArrowDown" || code === "KeyS") talkSel(TALK.sel + 1);
  else if (code === "Enter" || code === "KeyE" || code === "Space") talkSkip() || talkPick(TALK.sel);
  return true;
}
// the pad while talking: d-pad or stick to choose, A to pick, B to leave
function talkPad() {
  if (pressed(12)) talkSel(TALK.sel - 1);
  if (pressed(13)) talkSel(TALK.sel + 1);
  if (pressed(0)) talkSkip() || talkPick(TALK.sel);
  else if (pressed(1)) endTalk();
}
$("dlgOpts").addEventListener("click", e => {
  const li = e.target.closest("li");
  if (li) talkPick(+li.dataset.i);
});
