// ===== talking to people: the view and your feet stay yours =====
// E on a calm person (13j) opens a talk, or they speak to you first. Nothing is taken from you: you look where you like and walk
// about, the world goes on. They stop what they are doing, keep facing you and move as they speak (13t; the people of a scene: 18w).
// What they say types out low on the screen in step with their mumble voice (02c-mumble), then your answers show under it: the wheel
// or up and down picks one out, E says it, 1 to 9 says one at once (the pad: up, down, A). Your own words stand there for a breath
// before they answer. Look away from them and E is for whatever you face; walk off, or let trouble start, and the talk is over
// (someone of the story takes it up again where it was). What they say depends on who they are, how they feel about you (disp,
// fear) and what has happened: a robbed vendor won't trade, the warden comes to settle a robbery, a scared citizen won't talk.
const TALK = {
  p: null, // who you are talking to
  from: "", // the state they were in as it began (13j), and whether the alarm was up already
  hot: false,
  node: null, // where the talk is, its answers, the one picked out, and whether they show yet
  opts: [],
  sel: 0,
  shown: false,
  say: null, // the line being said: { text, act, you, V, times, lip, t0, t1, n, v }
  you: "", // your words, until their answer starts
  left: null, // who you walked off on, and where the talk was: { who, node }
  k: 0, // how far the view leans in, 0 to 1
  lean: 0.14, // that much closer, while you look at them
  face: null, // whose face it leans in on: they stand out from the room a little, that much lighter (shades), with a rim of light (18r)
  lit: 0.35,
  rim: 0.75,
  reach: 3.4, // cells: further off than this the talk is over, or half that and out of their sight
  breath: [0.35, 0.022, 1.3], // how long your own words stand: seconds, more for each letter, at most
  stay: [1.1, 0.024], // a line that asks nothing of you stays this long, and more for each letter; then they let you go
  gone: ["...Right.", "Fine. Go.", "Talking to myself, then."], // what they say when you walk off in the middle of it
  off: false, // you look away from them: the answers dim
  learn: 3, // the keys stand under the talk until you have answered this many times
};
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
        (p.gift ? "Thanks to you, maybe two." : "Somewhere with a window."),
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
// start talking to p (node picks where the talk opens): they stop what they are doing, you stop nothing
function startTalk(p, node = "hello") {
  const L = TALK.left;
  if (TALK.p) endTalk();
  emit("talk", { who: p });
  if (L && L.who === p && p.story && node === "hello") node = L.node; // you walked off in the middle: they go on from there
  Object.assign(TALK, { p, face: p, from: p.state, hot: HOSTILE, you: "", left: null });
  document.body.classList.add("talking"); // the fight's read-outs step aside (css/screens.css)
  p.path = null;
  p.vx = p.vy = 0;
  p.mv = false;
  mouseDown = rDown = false; // your gun goes down with the first word (13-walk gunTick)
  setPrompt(null);
  $("toast").style.display = "none";
  showTalk(node === "hello" && p.state === "surrender" ? "surrender" : node);
}
// show a node, or end the talk if there is none
function showTalk(node) {
  const p = TALK.p;
  if (!node || !p || p.dead || p.enemy) return endTalk();
  const n = talkNode(p, node);
  if (TALK.p !== p) return; // what was said ended the talk (they snapped and came at you, 18wd)
  Object.assign(TALK, { node, opts: n.opts, sel: 0, shown: false });
  talkSay(p, n.text);
  emit("talkline", { who: p, part: n.part || node, at: TALK.say.t0 });
  put(
    "dlgOpts",
    n.opts
      .map((o, i) => `<li data-i="${i}"${o.dim ? ' class="dim"' : ""}><b>${i + 1}</b> ${o[0]}${readBarHtml(o[2])}</li>`)
      .join(""),
    1,
  );
  put("dlgRead", mindTells(p)); // their tells, as well as you read them (18wd)
  $("dlgOpts").classList.toggle("many", n.opts.length > 5); // a shop's long list stands in two rows (css)
  $("dlgOpts").style.visibility = "hidden"; // the answers wait until the line has been said
  $("dlgKeys").style.cssText = TALK.learn > 0 ? "visibility: hidden" : "display: none";
  $("dlg").style.display = "flex";
  talkSel(0);
}
// their next line, once your own words have stood there for a breath. "{shrug} No idea.": what they do with it (18w), not said
function talkSay(p, line) {
  if (TALK.say && TALK.say.v) TALK.say.v.stop();
  const [, act, text] = line.match(/^(?:\{([\w ]+)\}\s*)?([^]*)$/),
    V = voiceFor(p, "mid", p.role === "guard" || ENEMIES.includes(p)),
    { times, syl } = mumblePlan(text, V),
    you = TALK.you,
    t0 = TIME + (you ? Math.min(TALK.breath[2], TALK.breath[0] + TALK.breath[1] * you.length) : 0);
  TALK.you = "";
  // (lip: when the mouth opens, a moment after the voice is asked for, 02b liveVoice)
  TALK.say = {
    text,
    act,
    you,
    V,
    times,
    lip: syl.map(y => t0 + 0.08 + y.t),
    t0,
    t1: t0 + times[times.length - 1],
    n: -1,
    v: null,
  };
  talkType();
}
// your words, then as much of theirs as has been said; when it is out, the answers
function talkType() {
  const s = TALK.say;
  if (!s || !TALK.p) return;
  const wait = TIME < s.t0 || handing(); // your own words first, or your hands (13x: with nothing said there is nothing to read)
  $("dlgSaid").style.visibility = wait && !s.you ? "hidden" : "";
  if (wait) return void (put("dlgName", "You"), put("dlgText", s.you));
  if (s.n < 0) s.v = liveVoice(TALK.p, s.text, s.V, 2);
  if (s.n < s.text.length) s.n = lettersOut(s.text, s.times, s.t0);
  put("dlgName", TALK.p.name);
  put("dlgText", typed(s.text, s.n), 1);
  if (s.n >= s.text.length) talkShowOpts();
}
// nothing to answer but "Leave.": they let you go by themselves
const talkOver = () => TALK.opts.length === 1 && TALK.opts[0][0] === "Leave.";
// the answers appear once the whole line is out
function talkShowOpts() {
  if (TALK.shown) return;
  TALK.shown = true;
  if (talkOver()) return;
  $("dlgOpts").style.visibility = "visible";
  put(
    "dlgKeys",
    padOn()
      ? "D-pad chooses · A says it · walk away to end the talk"
      : "Wheel or 1-9 chooses · E says it · walk away to end the talk",
  );
  $("dlgKeys").style.visibility = "visible";
}
// skip to the end of the line: all of it shows and the voice stops, as there are no letters left to say
function talkSkip() {
  const s = TALK.say;
  if (handing()) return true;
  if (!s || s.n >= s.text.length) return false;
  if (s.v) s.v.stop();
  Object.assign(s, { t0: Math.min(s.t0, TIME), t1: TIME, n: s.text.length });
  talkType();
  return true;
}
// say answer i: "(Nod.)" and a price behind it are not words of yours
function talkPick(i) {
  const o = TALK.opts[i];
  if (!o || !TALK.p) return;
  talkSkip();
  TALK.learn--;
  sfx("tink", 0.4);
  const you = /^\(|^Leave\./.test(o[0]) ? "" : o[0].replace(/\s+[—(]\s*\d.*$/, "");
  TALK.you = you;
  showTalk(o[1]());
  if (!TALK.p && you) say("You", you, { you: true });
}
// move the highlighted answer
function talkSel(i) {
  const n = TALK.opts.length;
  TALK.sel = (i + n) % n;
  [...$("dlgOpts").children].forEach((li, k) => {
    li.classList.toggle("on", k === TALK.sel);
    if (k === TALK.sel) li.scrollIntoView({ block: "nearest" }); // a long list (a shop) scrolls to keep it in view
  });
}
// the talk is over: the words go, they go on with their day
function endTalk() {
  const { p: who, say: s } = TALK;
  if (!who) return;
  if (s && s.v && TIME < s.t1) s.v.stop();
  Object.assign(TALK, { p: null, say: null, shown: false });
  document.body.classList.remove("talking");
  $("dlg").style.display = "none";
  emit("talkend", { who });
}
// you walk off in the middle of it: they are left with it, and may say so
function talkLeave() {
  const { p, node } = TALK,
    open = !talkOver();
  endTalk();
  TALK.left = { who: p, node };
  if (open) bark(p, p.gone || TALK.gone[textSeed(p.name) % TALK.gone.length], 1);
}
// are you looking their way? Then E answers them, else it is for whatever you face
function talkFacing() {
  const dx = TALK.p.x - P.x,
    dy = TALK.p.y - P.y;
  return dx * Math.cos(P.a) + dy * Math.sin(P.a) > 0.5 * Math.hypot(dx, dy);
}
// what ends a talk on their side: one of these (13j) since it began
const TALK_ENDS = ["flee", "cower", "report", "alarmed", "brawl", "fight", "surrender"];
// each frame of a talk (13a): they keep facing you, the line types on, and it ends when you walk off, when trouble starts, or when
// there is nothing left to say. Someone who has come to settle something with you keeps after you instead (13j, 13m)
function talkStep(dt) {
  const p = TALK.p,
    d = Math.hypot(p.x - P.x, p.y - P.y),
    s = TALK.say;
  if (handing()) ((s.t0 += dt), (s.t1 += dt), (s.lip = s.lip.map(t => t + dt))); // they speak when your hands are done (13x)
  turnTo(p, Math.atan2(P.y - p.y, P.x - p.x), 4, dt);
  talkType();
  if (TALK.off === talkFacing()) $("dlgOpts").classList.toggle("off", (TALK.off = !TALK.off));
  if (p.dead || p.enemy || (HOSTILE && !TALK.hot) || (p.state !== TALK.from && TALK_ENDS.includes(p.state))) return endTalk();
  if (TALK.shown && talkOver() && TIME > s.t1 + TALK.stay[0] + TALK.stay[1] * s.text.length) return endTalk();
  if (p.state === "confront" || p.ask) return;
  if (d > TALK.reach || (d > TALK.reach / 2 && !(p.chatDef && p.chatDef.through) && !los(p.x, p.y, P.x, P.y))) talkLeave(); // (through: said through a shut door)
}
on("youhurt", () => TALK.p && endTalk());
// while you talk the view leans in on them, a little, as far as you look their way (how much of cam's zoom: 13-walkview)
function talkLean() {
  const p = TALK.p,
    c = p ? Math.cos(P.a - Math.atan2(p.y - P.y, p.x - P.x)) : 0;
  TALK.k += (clamp((c - 0.8) / 0.15, 0, 1) - TALK.k) * Math.min(1, FDT * 2.2);
  return 1 + TALK.lean * TALK.k;
}
// draw someone's body m (draw does it): the one you talk to stands out from the room, as far as the view leans in on them
function talkFace(p, m, draw) {
  if (!p || p !== TALK.face || TALK.k < 0.02) return draw();
  const was = [m.dk, VMARK];
  m.dk = -TALK.lit * TALK.k;
  VMARK = 2; // (the rim light finds them by it)
  const r = draw();
  [m.dk, VMARK] = was;
  return r;
}
// keys while you talk: true if the talk took it (the rest is yours: walk, look, jump, crouch)
function talkKey(code) {
  if (!TALK.p) return false;
  if (code === "KeyE" && promptCB && !talkFacing()) return false;
  if (/^Digit[1-9]$/.test(code))
    TALK.shown ? talkPick(+code[5] - 1) : talkSkip(); // before the answers show, a number only finishes the line
  else if (code === "ArrowUp") talkSel(TALK.sel - 1);
  else if (code === "ArrowDown") talkSel(TALK.sel + 1);
  else if (code === "KeyE" || code === "Enter") talkSkip() || talkPick(TALK.sel);
  else if (code === "Tab") talkLeave();
  else return false;
  return true;
}
// the pad while you talk (the sticks still walk and look): the cross picks out, A says it (or uses what you face), B leaves
function talkPad() {
  if (pressed(12)) talkSel(TALK.sel - 1);
  if (pressed(13)) talkSel(TALK.sel + 1);
  if (pressed(0)) promptCB && !talkFacing() ? promptCB() : talkSkip() || talkPick(TALK.sel);
  else if (pressed(1)) talkLeave();
  if (pressed(9)) togglePause(true);
}
// the wheel picks out an answer: a notch each (a touchpad sends many small ones: they add up)
const WHEEL = { sum: 0, at: 0 };
addEventListener(
  "wheel",
  e => {
    if (!TALK.p || !TALK.shown || PAUSEO || MENUO) return;
    if (TIME - WHEEL.at > 0.25) WHEEL.sum = 0;
    WHEEL.at = TIME;
    WHEEL.sum += e.deltaMode ? e.deltaY * 40 : e.deltaY;
    if (Math.abs(WHEEL.sum) < 40) return;
    talkSel(TALK.sel + Math.sign(WHEEL.sum));
    WHEEL.sum = 0;
  },
  { passive: true },
);
$("dlgOpts").addEventListener("click", e => {
  const li = e.target.closest("li");
  if (li) talkPick(+li.dataset.i);
});
