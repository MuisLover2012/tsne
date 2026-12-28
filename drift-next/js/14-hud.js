// ===== hud: the small prompt, what people say, choices, the line for what to do now, and the menus =====
// All words on the screen are elements of index.html; how they look is css/hud.css; the pieces of menus are 14b-ui
const HUD = { end: false, told: 0, line: "", idle: 0, bubbles: [], sel: 0, menu: null };
const TALK = { on: null, node: null, page: 0, t: 0, ready: false }; // the talk you are in
const ELS = {},
  el = id => (ELS[id] ||= document.getElementById(id));
// set an element's words only when they change (the browser then has nothing to do)
function hudText(e, html) {
  if (e.words === html) return;
  e.words = html;
  e.innerHTML = html;
}
const hudShow = (e, on) => e.hidden === !on || (e.hidden = !on);
// the name of the key that does it, for what you play with: keys, pad or thumbs
const hudKey = second => (PLAYWITH.now === "pad" ? padName(second ? "Y" : "X") : PLAYWITH.now === "touch" ? "" : second ? "F" : "E");
// whose or what it is: the use's own name, or the person who stands there
function hudName(u) {
  if (u.name !== undefined) return uiVal(u.name) || "";
  if (HUD.asked === u) return HUD.who;
  HUD.asked = u;
  HUD.who = "";
  const at = val(u.at);
  if (typeof bodyPeople === "function")
    for (const p of bodyPeople()) {
      const h = p.name && p.head && p.head();
      if (h && len3(h[0] - at[0], (h[1] - at[1]) / 2, h[2] - at[2]) < 0.45) HUD.who = p.name;
    }
  return HUD.who;
}
// the prompt for the thing you look at: its name, what is in it, and what you can do with it
function hudAsk(u) {
  const show = !!u && PLAYING && !TALK.on,
    say = show && u.say(),
    say2 = show && u.say2 && u.say2(),
    touch = PLAYWITH.now === "touch",
    name = show ? hudName(u) : "",
    more = show && u.holds && uiVal(u.holds),
    head = show && name ? `<strong>${name}${u.info ? `<i>${uiVal(u.info)}</i>` : ""}</strong>` : "";
  hudShow(el("ask"), show && (!touch || !!head));
  if (show)
    hudText(
      el("ask"),
      head +
        (more && more.length ? `<small>${more.slice(0, 5).join("<br>")}</small>` : "") +
        (touch
          ? ""
          : (say ? `<span><b>${hudKey()}</b>${say}</span>` : "") + (say2 ? `<span><b>${hudKey(1)}</b>${say2}</span>` : "")),
    );
  if (show && UI.look === 1) {
    const s = hudSpot(val(u.at));
    if (s) uiAt(el("ask"), clamp(s[0], innerWidth * 0.25, innerWidth * 0.72), clamp(s[1], innerHeight * 0.2, innerHeight * 0.7));
  }
  el("dot").className = show ? "on" : "";
  hudShow(el("tuse"), !!say && touch);
  hudShow(el("tuse2"), !!say2 && touch);
  if (say) hudText(el("tuse"), say);
  if (say2) hudText(el("tuse2"), say2);
}
// a line in passing, near the top
function hudTell(text, secs = 3.2) {
  hudText(el("tell"), text);
  hudShow(el("tell"), true);
  HUD.told = secs;
}
// what to do now, small in the corner; it comes up bright and then stays dim
function hudLine(text) {
  if (HUD.line === text) return;
  HUD.line = text;
  hudTodo();
}
// what you want for yourself, under what you were told to do ("": nothing)
function hudOwn(text) {
  if ((HUD.own || "") === text) return;
  HUD.own = text;
  hudTodo();
}
function hudTodo() {
  const own = HUD.own ? `<em>${HUD.own}</em>` : "";
  if (HUD.idleOf !== QUEST.step) ((HUD.idleOf = QUEST.step), (HUD.idle = 0)); // (the mark waits only when there is something new to do, not when the words change)
  hudText(el("todo"), (HUD.line || "") + own);
  hudShow(el("todo"), !!(HUD.line || own));
  el("todo").classList.remove("new");
  void el("todo").offsetWidth;
  el("todo").classList.add("new");
}
const SPOT = [0, 0, 0];
// a place in the world on the screen: SPOT = [x, y] in css pixels and how far it is, or null when it is behind you
function hudSpot(at, up = 0, cam = USE_CAM) {
  const E = handEyeAxes(cam),
    x = at[0] - E.p[0],
    y = at[1] + up - E.p[1],
    z = at[2] - E.p[2],
    deep = -(x * E.z[0] + y * E.z[1] + z * E.z[2]);
  if (deep < 0.05) return null;
  const k = innerHeight / 2 / Math.tan(cam.fov / 2) / deep;
  SPOT[0] = innerWidth / 2 + (x * E.x[0] + y * E.x[1] + z * E.x[2]) * k;
  SPOT[1] = innerHeight / 2 - (x * E.y[0] + y * E.y[1] + z * E.y[2]) * k;
  SPOT[2] = len3(x, y, z);
  return SPOT;
}
// somebody says something: a bubble over their head while you can see them, else words at the bottom with who and from where.
// person: one of PEOPLE, or { name, at: [x, y, z], voice, where } for a voice from behind a wall
// Who speaks while somebody else near you is still speaking waits for the end of that line (up to 4 s); now: true, a shout that waits for nobody.
// Returns how long it takes, the wait with it.
function say(person, text, secs, now) {
  const wait = now ? 0 : sayWait(person),
    len = (wait ? sayLong(person, text) : sayVoice(person, text)) || 0;
  for (const b of HUD.bubbles) if (b.person === person) (b.e.remove(), (b.gone = true)); // one line at a time from one mouth
  HUD.bubbles = HUD.bubbles.filter(b => !b.gone);
  const e = document.createElement("div");
  e.className = "bubble";
  e.textContent = text;
  el("bubbles").appendChild(e);
  e.hidden = true; // (until it has its place: 0, 0 is a corner of the screen)
  HUD.bubbles.push({ person, text, e, wait, busy: wait + len, t: wait + Math.max(secs || 0, len + 0.6, 1.2 + text.length * 0.045) });
  return wait + len;
}
const sayVoice = (p, text) => (typeof voiceSay === "function" ? voiceSay(text, p.head ? p.head() : p.at, p.voice, p.id || p.name) : 0);
const sayLong = (p, text) => (typeof mumblePlan === "function" ? mumblePlan(text, voiceOf(p.voice, p.id || p.name)).len : 0);
// how long `p` has to wait until nobody else near you is in the middle of a line. Far off, behind a talk of yours, or for longer than 4 s: not at all
function sayWait(p) {
  if (TALK.on || !hudNear(p)) return 0;
  let w = 0;
  for (const b of HUD.bubbles) if (!b.gone && !b.loud && b.person !== p && b.t > 0 && b.busy > w && hudNear(b.person)) w = b.busy;
  return w > 0.2 && w < 4 ? w + 0.2 : 0;
}
// do you hear them well?
function hudNear(p, far = 7) {
  const at = p.head ? p.head() : p.at;
  return !!at && len3(at[0] - BODY.x, at[1] - BODY.y - 1.5, at[2] - BODY.z) < far;
}
// does somebody else near you speak just now? (whoever has only small talk waits for them)
const hudSpeaking = (p, far = 5.5) =>
  HUD.bubbles.some(b => {
    const at = b.person.head ? b.person.head() : b.person.at;
    return !b.gone && b.t > 0.3 && b.person !== p && at && len2(at[0] - BODY.x, at[2] - BODY.z) < far && Math.abs(at[1] - BODY.y - 1.5) < 2;
  });
// where a call comes from, for who hears it but does not see who calls
function hudSide(at) {
  const a = turnTo(BODY.yaw, Math.atan2(at[2] - BODY.z, at[0] - BODY.x));
  return Math.abs(a) < 0.6 ? "Ahead" : Math.abs(a) > 2.3 ? "Behind you" : a > 0 ? "Right" : "Left";
}
// put the bubbles where the heads are; the nearest one you cannot see goes to the bottom line
function hudBubbles(dt) {
  let low = null;
  for (const b of HUD.bubbles) {
    b.t -= dt;
    b.busy -= dt;
    if (b.wait > 0 && (b.wait -= dt) <= 0 && b.t > 0) sayVoice(b.person, b.text); // (its turn has come)
    if (b.wait > 0 && b.t > 0) continue;
    if (b.t <= 0) (b.e.remove(), (b.gone = true));
    else {
      const at = b.person.head ? b.person.head() : b.person.at,
        far = len3(at[0] - USE_CAM.eye[0], at[1] - USE_CAM.eye[1], at[2] - USE_CAM.eye[2]),
        wall = b.person.where !== undefined, // a voice from behind something, that the story wants you to hear
        clear =
          !wall &&
          !TALK.on &&
          far < (b.loud ? 22 : 9) && // (in a talk you only hear the others: their words would hang over his head)
          useSees(USE_CAM.eye, at),
        s = clear && hudSpot(at, 0.24),
        seen = s && s[0] > 40 && s[0] < innerWidth - 40 && s[1] > 30 && s[1] < innerHeight * 0.8;
      hudShow(b.e, !!seen);
      // (never over the edge of the screen; its size is measured once, when it is first seen)
      if (seen && !b.w) ((b.w = b.e.offsetWidth), (b.h = b.e.offsetHeight));
      const top = seen && !el("todo").hidden && s[0] - b.w / 2 < innerWidth * 0.5 ? innerHeight * 0.13 : 8; // (not over the line of what to do)
      if (seen) b.e.style.transform = `translate(${Math.round(clamp(s[0], b.w / 2 + 8, innerWidth - b.w / 2 - 8))}px, ${Math.round(Math.max(s[1], b.h + top))}px) translate(-50%, -100%)`;
      else if (wall || (clear && far < 5) || (b.loud && far < 20 && !(low && low.where !== undefined))) low = b; // (talk from behind a wall that is not yours to hear is only heard, not read)
    }
  }
  for (let i = HUD.bubbles.length; i--; ) if (HUD.bubbles[i].gone) HUD.bubbles.splice(i, 1);
  if (TALK.on) return;
  hudShow(el("said"), !!low);
  if (low) hudText(el("said"), low.loud ? `<i>${hudSide(low.person.head())}</i>${low.text}` : `<i>${low.person.name || ""}${low.person.where ? ", " + low.person.where : ""}</i>${low.text}`);
}
// ---- talks: { start, nodes: { id: { say: [lines], opts: [[words, next]], next, part, run, quiet: seconds before the first line } } }. Choices stand small at the bottom ----
function talkOpen(person, tree, done) {
  Object.assign(TALK, { on: tree, person, done });
  for (const b of HUD.bubbles) if (b.person !== person) b.t = 0; // (who spoke round you stops: now it is you two)
  for (const l of (typeof SOUND === "object" && SOUND.live) || []) if (l.id !== person.id) l.stop();
  if (person.head) bodyGaze(person.head, 2.2, 0, -0.32, 3.2); // your eyes go to his face, just over the middle
  hudShow(el("talk"), true);
  talkGo(tree.start);
}
function talkGo(id) {
  const n = id && TALK.on.nodes[id];
  if (!n) return talkShut();
  Object.assign(TALK, { node: n, id, page: -1, ready: false });
  if (TALK.on.part) TALK.on.part(n.part || id);
  if (n.run) n.run();
  if (n.quiet) return void ((TALK.t = n.quiet), hudShow(el("said"), false)); // (nobody says anything for a moment)
  talkNext();
}
// the next line, or the choices when he has said it all
function talkNext() {
  const n = TALK.node;
  if (TALK.page < n.say.length - 1) {
    const text = val(n.say[++TALK.page]), // (words that hang on what is true: a function)
      p = TALK.person,
      len = typeof voiceSay === "function" ? voiceSay(text, p.head ? p.head() : p.at, p.voice, p.id) || 0 : 0;
    TALK.t = Math.max(len + 0.35, 0.8 + text.length * 0.05);
    hudShow(el("said"), true);
    hudText(el("said"), `<i>${p.name}</i>${text}`);
    uiHook("line", p.name, text, false);
    if (TALK.page === n.say.length - 1 && n.opts) talkChoices(n.opts);
    return;
  }
  if (!n.opts) return talkGo(n.next);
}
// a choice: [words, next, run, { need: () => is it there at all, tag: "why you can say this" }]
function talkChoices(all) {
  const opts = (TALK.opts = all.filter(o => !o[3] || !o[3].need || o[3].need()));
  TALK.ready = true;
  HUD.sel = 0;
  hudShow(el("opts"), true);
  hudText(
    el("opts"),
    opts
      .map(
        ([w, , , x], i) =>
          `<button data-i="${i}" class="${UI.seen.has(talkKey(w)) ? "old" : ""}" style="--i:${i}"><b>${i + 1}</b><span>${w}</span>${x && x.tag ? `<em class="tag">${x.tag}</em>` : ""}</button>`,
      )
      .join("") +
      "<!--" +
      TALK.id +
      "-->",
  );
  talkMark();
  uiHook("choices", opts);
}
const talkKey = w => (TALK.person.id || TALK.person.name || "") + ":" + w; // (what you said to whom: then it stands dimmer)
function talkMark() {
  [...el("opts").children].forEach((b, i) => b.classList.toggle("on", i === HUD.sel));
}
// pick a choice
function talkPick(i) {
  if (!TALK.on) return;
  if (!TALK.ready) return talkNext(); // (a press skips on to his next line)
  const o = TALK.opts[i];
  if (!o) return;
  hudShow(el("opts"), false);
  TALK.ready = false;
  sfx("switch", null, 0.25);
  UI.seen.add(talkKey(o[0]));
  uiHook("line", "", o[0], true);
  if (o[2]) o[2]();
  talkGo(o[1]);
}
function talkTurn(d) {
  if (!TALK.ready) return;
  HUD.sel = (HUD.sel + d + TALK.opts.length) % TALK.opts.length;
  talkMark();
}
function talkShut() {
  const done = TALK.done;
  Object.assign(TALK, { on: null, node: null, ready: false });
  for (const id of ["talk", "said", "opts"]) hudShow(el(id), false);
  uiHook("talkOff");
  if (done) done();
}
// every frame: clocks, bubbles, the mark
function hudTick(dt) {
  if (HUD.told > 0 && (HUD.told -= dt) <= 0) hudShow(el("tell"), false);
  hudBubbles(dt);
  if (TALK.on && !TALK.ready && (TALK.t -= dt) <= 0) talkNext();
  HUD.idle += dt;
  hudShow(el("cells"), QUEST.cells !== undefined && QUEST.showCells > 0);
  if (QUEST.showCells > 0) ((QUEST.showCells -= dt), hudText(el("cells"), `<i></i>${uiCells(QUEST.cells)}`));
  uiTick(dt);
  const at = HUD.idle > 5 && !TALK.on && !HUD.end && questMark(); // only when you have been looking for a while
  let s = at && hudSpot(at);
  if (at && !s) {
    const x = (at[0] - USE_CAM.eye[0]) * EYE.x[0] + (at[2] - USE_CAM.eye[2]) * EYE.x[2];
    s = SPOT; // behind you: at the side to turn to
    s[0] = x > 0 ? 1e5 : -1e5;
    s[1] = innerHeight / 2;
  }
  hudShow(el("mark"), !!s);
  if (s) el("mark").style.transform = `translate(${Math.round(clamp(s[0], 24, innerWidth - 24))}px, ${Math.round(clamp(s[1], 60, innerHeight - 130))}px)`; // prettier-ignore
}
// ---- menus: start, pause, settings, the end card ----
// what you can set: [name, key in SET, choices [[words, value]]]
const SETTINGS = [
  ["Picture", "pic", [["Film", 1080], ["Fine pixels", 540], ["Pixels", 360], ["Chunky", 240]]], // prettier-ignore
  ["Motion blur", "smear", [["Off", 0], ["Soft", 0.5], ["Full", 1]]], // prettier-ignore
  ["Brightness", "bright", [["Darker", 0.85], ["As made", 1], ["Lighter", 1.2], ["Light", 1.45]]], // prettier-ignore
  ["Sound", "vol", [["Off", 0], ["Low", 0.35], ["Middle", 0.65], ["Full", 1]]], // prettier-ignore
  ["Looking", "look", [["Slow", 0.6], ["Normal", 1], ["Quick", 1.5], ["Fast", 2.2]]], // prettier-ignore
  ["Up and down", "flip", [["Normal", 0], ["Turned round", 1]]], // prettier-ignore
  ["Words", "text", [["Small", 0.88], ["Normal", 1], ["Large", 1.25], ["Largest", 1.5]]], // prettier-ignore
  ["Bodies", "gore", [["Come apart", 1], ["Stay whole", 0]]], // prettier-ignore
  ["Head movement", "bob", [["Normal", 1], ["Little", 0.4], ["None", 0]]], // prettier-ignore
];
const SET = { pic: PHONE ? 360 : 1080, picNew: 0, smear: 0.5, bright: 1, vol: 0.65, look: 1, flip: 0, text: 1, bob: 1, gore: 1, ui: 13 };
// make the settings count
function settingsApply() {
  if (DRAW.h !== SET.pic) ((DRAW.h = SET.pic), gl && DRAW.main && drawSize());
  cv.style.filter = SET.bright === 1 ? "" : `brightness(${SET.bright})`;
  if (typeof soundVolume === "function") soundVolume(SET.vol);
  document.documentElement.style.setProperty("--size", SET.text);
  WALK.bob = 0.014 * SET.bob;
  // one look for all (13); an older save may name one that is gone. #ui=1 to 3: the plain ones, to compare
  const asked = (location.hash.match(/ui=([1-3])\b/) || [])[1];
  if (!UI.set) ((UI.set = true), (SET.ui = +asked || 13));
  if (UI.look !== SET.ui || !UI.on) ((UI.on = true), uiLook(SET.ui));
}
// the parts you can step into by themselves, apart from the story: [name, place, how to play it]
const PARTS = [
  ["The Well", "well", "WASD walk · mouse look · Shift run"],
  ["The bar and the card table", "bar", "WASD walk · E sit down at the card table · 1 to 5 choose"],
  [
    "A fight",
    "arena",
    "Mouse shoot · right mouse the gun's trick · Q dodge · Space leap · Shift + C slide · E grab from behind · 1 to 4 guns · K skills",
  ],
  ["Flying and a space fight", "flight", "WASD and mouse fly · Space dash · mouse buttons shoot"],
  ["The docks, and out into the lane", "docks", "WASD walk · mouse look · E shut the hatch, take the helm · then W flies"],
  ["Your ship", "ship", "WASD walk · E take the helm · F get up"],
];
const MENUS = {
  parts: () => [
    ["Try a part", "New places in the making. Your story is kept."],
    [
      ...PARTS.map(([w, id]) => [w, () => playPart(id)]),
      PARTS.some(p => p[1] === PLACE.id) && !QUEST.on
        ? ["Back to the story", () => playStory()]
        : ["Back", () => menuOpen("start")],
    ],
    "",
  ],
  start: () => [
    ["DRIFT", (saveHas() && saveSays()) || "You are behind with the rent. Hob, your landlord, knows a job that pays it."],
    saveHas()
      ? [["Go on", () => playGo()], ["Start over", () => openingBegin()], ["Try a part", () => menuOpen("parts")], ["Settings", () => menuOpen("set")]] // prettier-ignore
      : [["Start", () => openingBegin()], ["Try a part", () => menuOpen("parts")], ["Settings", () => menuOpen("set")]], // prettier-ignore
    PLAYWITH.now === "touch"
      ? "Left thumb walks, right thumb looks."
      : "WASD walk · mouse look · E use · F knock · Shift run · C crouch · Esc pause",
  ],
  pause: () =>
    !QUEST.on && PLACE.id !== "berth-row"
      ? [
          ["Paused", ""],
          [
            ["Go on", () => playGo()],
            ["Again from the start", () => playPart(PLACE.id)],
            ["Try another part", () => menuOpen("parts")],
            ["Start over", () => menuOpen("sure")],
            ["Settings", () => menuOpen("set")],
          ],
          PLAYWITH.now === "touch" ? "" : (PARTS.find(p => p[1] === PLACE.id) || [])[2] || "",
        ]
      : [
          ["Paused", HUD.line || ""],
          [["Go on", () => playGo()], ["Settings", () => menuOpen("set")], ["Start over", () => menuOpen("sure")]], // prettier-ignore
          PLAYWITH.now === "touch" ? "" : "WASD walk · mouse look · E use · F knock · Shift run · C crouch",
        ],
  sure: () => [
    ["Start over?", "You make your character again, and the story begins from the start."],
    [["Keep playing", () => playGo()], ["Start over", () => openingBegin()]], // prettier-ignore
    "",
  ],
  end: () => [
    ["To be continued", "The Well is below. The lift goes no further for now."],
    [["Walk round the row", () => questStay()], ["Start over", () => openingBegin()]], // prettier-ignore
    "",
  ],
  set: () => [
    ["Settings", ""],
    [
      ...SETTINGS.map(([n, k, c]) => {
        const i = Math.max(0, c.findIndex(o => o[1] === SET[k])); // prettier-ignore
        return [`${n}<em>${c[i][0]}</em>`, d => ((SET[k] = c[(i + (d || 1) + c.length) % c.length][1]), settingsApply(), saveSettings(), menuOpen("set", 1)), 1]; // prettier-ignore
      }),
      ["Back", () => menuOpen(HUD.back || "pause")],
    ],
    "",
  ],
};
// show a menu; keep: stay on the same row
function menuOpen(id, keep) {
  if (id === "set" && HUD.menu !== "set") HUD.back = HUD.menu;
  if (id === "start") UI.playing = false;
  if (!keep) HUD.sel = 0;
  HUD.menu = id;
  const [head, rows, foot, page] = MENUS[id]();
  HUD.sel = clamp(HUD.sel, 0, Math.max(0, rows.length - 1));
  HUD.rows = rows;
  const m = el("start");
  m.className = id;
  m.hidden = false;
  hudText(el("mhead"), `<h1>${head[0]}</h1><p>${head[1]}</p>`);
  hudText(el("mrows"), rows.map(([w, , t], i) => `<button data-i="${i}"${t ? ' class="turns"' : ""}>${w}</button>`).join(""));
  hudText(el("mfoot"), foot && foot.split(" · ").map((w, i, a) => `<span>${w}${i < a.length - 1 ? " ·" : ""}</span>`).join(" ")); // (a key and what it does stay on one line)
  uiMenu(page);
  menuMark();
}
function menuMark() {
  [...el("mrows").children].forEach((b, i) => {
    b.classList.toggle("on", i === HUD.sel);
    if (i === HUD.sel && b.scrollIntoView) b.scrollIntoView({ block: "nearest" });
  });
  uiSide();
  uiHook("mark");
}
function menuTurn(d) {
  if (!HUD.rows.length) return;
  HUD.sel = (HUD.sel + d + HUD.rows.length) % HUD.rows.length;
  menuMark();
}
// press a row; d: -1 or 1 for the one before or after in a setting
function menuPick(i = HUD.sel, d) {
  const r = HUD.rows[i];
  if (!r || (d && !r[2])) return;
  HUD.sel = i;
  sfx("switch", null, 0.25);
  r[1](d);
}
function menuShut() {
  HUD.menu = null;
  UI.page = UI.thing = UI.model = null;
  el("start").hidden = true;
  wristOff();
  document.documentElement.classList.remove("inmenu");
  uiHook("menuOff");
}
