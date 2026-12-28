// ===== Tamo: his talks, what he asks for the gun, what he hides, and Sethe, who lost it =====
// He stands at his counter in the middle of the Exchange (PAWN, content/well-shops.js), his wife Sunna at the taking-in counter a few steps away.
// THE GUN (CLEAR.md, scene 5): it is down in his store, in the locker. Thirty cells. Three ways, and they mix:
//   pay        he has it brought up, and Duna lays it on the counter ("bought")
//   the letter Veya, who rents the counter by the racks, writes to him. He keeps her letters in the pocket of a red coat, down among the coats. Put one before him ("secret")
//   take it    out of the locker, down there ("stolen": content/heist.js)
// `gunGot(how)` ends all three. Facts: GRAND-NOTES.md, "Tamo".

// ---------- what hangs everywhere here: one thing on a cord ----------
const TBITS = { iron: [0.28, 0.28, 0.32], tin: [0.46, 0.44, 0.42], brass: [0.6, 0.45, 0.2], hide: [0.36, 0.23, 0.15], bone: [0.55, 0.5, 0.4], rope: [0.34, 0.27, 0.18], red: [0.45, 0.19, 0.14], blue: [0.22, 0.28, 0.4], moss: [0.26, 0.3, 0.22], sand: [0.44, 0.37, 0.27] }; // prettier-ignore
// one thing on a cord from (x, y, z): `put` takes a box round that point. k: which; l: how long the cord is. All of it somebody's
const TKINDS = [
  // a coat on a bar
  (b, B, l, c) => (b(-0.2, -l - 0.02, -0.012, 0.2, -l, 0.012, B.iron), b(-0.17, -l - 0.5, -0.05, 0.17, -l - 0.02, 0.05, c, "cloth"), b(-0.25, -l - 0.4, -0.04, -0.17, -l - 0.04, 0.04, c, "cloth"), b(0.17, -l - 0.4, -0.04, 0.25, -l - 0.04, 0.04, c, "cloth"), b(-0.012, -l - 0.48, 0.05, 0.012, -l - 0.05, 0.056, B.iron)),
  // a pair of boots by their laces
  (b, B, l) => [-0.07, 0.07].forEach((x, i) => (b(x - 0.045, -l - 0.3 - i * 0.05, -0.05, x + 0.045, -l - 0.08 - i * 0.05, 0.05, B.hide, "rubber"), b(x - 0.045, -l - 0.38 - i * 0.05, -0.05, x + 0.045, -l - 0.3 - i * 0.05, 0.15, B.hide, "rubber"), b(x - 0.003, -l - 0.09 - i * 0.05, -0.003, x + 0.003, -l, 0.003, B.rope, "cloth"))),
  // a lamp nobody lights
  (b, B, l) => (b(-0.05, -l - 0.05, -0.05, 0.05, -l, 0.05, B.brass), b(-0.045, -l - 0.24, -0.045, 0.045, -l - 0.05, 0.045, [0.36, 0.4, 0.38], "glass"), b(-0.075, -l - 0.29, -0.075, 0.075, -l - 0.24, 0.075, B.brass)),
  // a kettle
  (b, B, l) => (b(-0.012, -l - 0.09, -0.08, 0.012, -l, 0.08, B.iron), b(-0.11, -l - 0.29, -0.11, 0.11, -l - 0.09, 0.11, B.tin), b(0.11, -l - 0.17, -0.02, 0.2, -l - 0.13, 0.02, B.tin), b(-0.06, -l - 0.09, -0.06, 0.06, -l - 0.065, 0.06, B.iron)),
  // a hull helmet, its glass out
  (b, B, l) => (b(-0.15, -l - 0.3, -0.15, 0.15, -l, 0.15, B.sand), b(-0.11, -l - 0.21, 0.15, 0.11, -l - 0.07, 0.157, [0.05, 0.06, 0.08], "rubber"), b(-0.17, -l - 0.34, -0.17, 0.17, -l - 0.3, 0.17, B.iron)),
  // a string box: a neck, a belly, three strings
  (b, B, l) => (b(-0.025, -l - 0.3, -0.015, 0.025, -l, 0.015, B.hide), b(-0.12, -l - 0.62, -0.05, 0.12, -l - 0.3, 0.05, [0.48, 0.3, 0.15]), b(-0.03, -l - 0.5, 0.05, 0.03, -l - 0.42, 0.054, [0.05, 0.04, 0.04], "rubber"), [-0.014, 0, 0.014].forEach(x => b(x - 0.0015, -l - 0.56, 0.055, x + 0.0015, -l - 0.02, 0.058, B.bone))),
  // a hand tool chest by one handle
  (b, B, l) => (b(-0.05, -l - 0.05, -0.012, 0.05, -l, 0.012, B.iron), b(-0.2, -l - 0.26, -0.1, 0.2, -l - 0.05, 0.1, B.red), b(-0.206, -l - 0.14, -0.106, 0.206, -l - 0.12, 0.106, B.iron)),
  // a crutch
  (b, B, l) => (b(-0.11, -l - 0.05, -0.02, 0.11, -l, 0.02, B.hide, "cloth"), b(-0.016, -l - 0.6, -0.014, 0.016, -l - 0.05, 0.014, B.bone), b(-0.07, -l - 0.3, -0.016, 0.07, -l - 0.27, 0.016, B.bone)),
  // a framed glass: you see yourself go by in it, nearly
  (b, B, l) => (b(-0.15, -l - 0.42, -0.014, 0.15, -l, 0.014, B.brass), b(-0.125, -l - 0.39, 0.014, 0.125, -l - 0.03, 0.018, [0.4, 0.47, 0.5], "glass")),
  // a fan from some wall
  (b, B, l) => (b(-0.17, -l - 0.36, -0.03, 0.17, -l - 0.33, 0.03, B.iron), b(-0.17, -l - 0.03, -0.03, 0.17, -l, 0.03, B.iron), b(-0.17, -l - 0.36, -0.03, -0.14, -l, 0.03, B.iron), b(0.14, -l - 0.36, -0.03, 0.17, -l, 0.03, B.iron), b(-0.13, -l - 0.21, -0.008, 0.13, -l - 0.15, 0.008, B.tin), b(-0.03, -l - 0.31, -0.012, 0.03, -l - 0.05, 0.012, B.tin)),
  // a coil of line
  (b, B, l) => (b(-0.13, -l - 0.34, -0.04, 0.13, -l - 0.27, 0.04, B.rope, "cloth"), b(-0.13, -l - 0.07, -0.04, 0.13, -l, 0.04, B.rope, "cloth"), b(-0.15, -l - 0.3, -0.04, -0.08, -l - 0.04, 0.04, B.rope, "cloth"), b(0.08, -l - 0.3, -0.04, 0.15, -l - 0.04, 0.04, B.rope, "cloth")),
  // a breather with its two cans
  (b, B, l) => (b(-0.08, -l - 0.16, -0.05, 0.08, -l, 0.07, B.moss, "rubber"), b(-0.13, -l - 0.22, 0, -0.05, -l - 0.12, 0.1, B.iron), b(0.05, -l - 0.22, 0, 0.13, -l - 0.12, 0.1, B.iron)),
]; // prettier-ignore
function tamoThing(room, at, k, l, seed) {
  const B = TBITS,
    cloth = [B.red, B.blue, B.moss, B.sand, B.hide, [0.3, 0.29, 0.33]][Math.floor(hash(seed * 1.7) * 5.99)],
    b = (x0, y0, z0, x1, y1, z1, c, kind = "steel") => room.box(at[0] + x0, at[1] + y0, at[2] + z0, at[0] + x1, at[1] + y1, at[2] + z1, c, { kind, solid: false, wear: 1 });
  b(-0.004, -l, -0.004, 0.004, 0, 0.004, B.rope, "cloth");
  TKINDS[k % TKINDS.length](b, B, l, cloth);
  // its ticket: a pale slip on a thread, on every one of them
  b(0.03, -l - 0.12, 0.062, 0.075, -l - 0.05, 0.064, [0.66, 0.6, 0.46], "cloth");
}

// place mover m: turned by yaw, then tipped by a (over its x) and b (over its z), its zero at p
function tamoMat(m, p, yaw, a = 0, b = 0) {
  const q = quatTurn([a, yaw, b]);
  for (let i = 0; i < 3; i++) {
    const v = quatPut(q, [+(i === 0), +(i === 1), +(i === 2)]);
    for (let j = 0; j < 3; j++) m.mat[i * 4 + j] = v[j];
    m.mat[12 + i] = m.at[i] = p[i];
  }
  m.mat[15] = 1;
}

SFX.tamorail = k => [0, 0.07].forEach((t, i) => (k.tone("triangle", 210 - i * 60, 120, 0.09, 0.13, t), k.nz(0.05, 1900 - i * 700, 800, 0.12, "bandpass", 2, t)));
// ---------- what he says about the gun ----------
const TPRICE = 30, THALF = 15; // prettier-ignore
// what he asks now: more when you were caught down there; half for a gun he bought off the guards
const tamoPrice = () => (fact("tamo.up") ? THALF : TPRICE + (fact("heist.mad") ? 10 : 0));
const tamoCells = () => ({ 15: "Fifteen", 25: "Twenty-five", 30: "Thirty", 40: "Forty" })[tamoPrice()] + " cells";
const tamoWants = () => typeof gunAsk === "function" && gunAsk(); // you are after a gun
const hasLetter = () => !!fact("heist.letter");
function tamoTalk() {
  const p = HEIST.p, again = !!fact("tamo.up"), n = tamoPrice(), mad = fact("heist.mad"); // prettier-ignore
  let then = null;
  const go = f => () => (then = f);
  // (at most three answers, a threat, and one to leave)
  const ways = [...firstFew(3, [
    [`Here are ${tamoCells().toLowerCase()}`, "pay", go(() => tamoDeal("bought")), { need: () => QUEST.cells >= n }],
    ["I found this letter in a red coat", "press", go(() => tamoDeal("secret")), { need: hasLetter }],
    askOnce("rumour", "I heard you hide letters", "rumour", null, { need: () => !!fact("story.knows.secret") && !hasLetter() }),
    askOnce("less", "I don't have that much", "less", null, { need: () => QUEST.cells < n && !again }),
    askOnce("fist", "Give me the gun, or I break your fingers", "fist", go(() => crimeDone("threat", { of: "tamo", seen: true }))),
    askOnce("see", "Can I go down and look at it?", "see", null, { need: () => !hasLetter() && !again && QUEST.cells < n }),
  ]), ["Let me think about it", "think"]]; // prettier-ignore
  PUT_ONCE.clear();
  shopStop(p);
  factSet("shop.tamo.met");
  talkOpen(
    p,
    {
      start: again ? "again" : fact("tamo.asked") ? "back" : "hi",
      nodes: {
        hi: {
          say: ["I'm Tamo. Everything on this ship is bought and sold here.", "What do you need?"],
          opts: [["I need a gun", "gun"], ["Show me what you have", null, go(() => tradeOpen("tamo", {}))], ["Nothing now", null]],
        },
        gun: { run: () => (storyKnow("pawn", "eyes"), storyKnow("price", "eyes"), factSet("tamo.asked", true)), say: ["I have one. It's in the locker, down in my store.", "Thirty cells, and it's yours."], opts: ways },
        back: { say: [mad ? `You were in my store. For you it's ${tamoCells().toLowerCase()} now.` : `The gun is still here. ${tamoCells()}.`], opts: ways },
        less: { run: () => storyKnow("poker", "tamo"), say: ["Then sell me something. Or win cells at cards, in the bar.", "Kesh lends them too. No cells, no gun."], opts: ways },
        see: { run: () => storyKnow("back", "tamo"), say: ["No. Only my own people go down there. You know them by the apron."], opts: ways },
        rumour: { say: ["Letters? What letters?", "Show me one, or be quiet about it."], opts: ways },
        fist: { say: ["You? In front of all these people?"], next: null },
        think: { say: ["Take your time. It isn't going anywhere."], next: null },
        pay: { say: ["Good. Duna! Bring the gun up!"], next: null },
        press: { say: ["Not so loud! My wife is standing right there.", "Take the gun. And give me that letter."], next: null },
        again: { say: [fact("heist.again") === "lost" ? "Your gun came back to me. Everything does." : "The guards took your gun, and I bought it from them.", "Fifteen cells, and you have it back."], opts: ways },
      },
    },
    () => {
      shopGoOn(p);
      if (then) then();
    },
  ); // prettier-ignore
}
// it is a deal: the gun comes up. how: "bought" or "secret". (The trade screen may call it too)
function tamoDeal(how, paid = how === "bought" ? tamoPrice() : 0) {
  factSet("tamo.won", how);
  factSet("heist.paid", paid);
  factSet("heist.mad", false);
  if (how === "secret") (factSet("heist.letter", false), factSet("heist.letterGiven", true), mindDid("held", "tamo"));
  if (paid) shopPay("tamo", paid, () => heistFetch());
  else worldAfter(0.6, heistFetch);
}
// it is yours, and how: "bought", "secret" or "stolen" (other files read `gun.way`)
function gunGot(how) {
  factSet("tamo.won", how);
  factSet("tamo.up", true);
  factSet("heist.again", false);
  factSet("heist.gun", how);
  factSet("gun.way", { bought: "bought", secret: "blackmail", stolen: "stolen" }[how] || "bought");
  factSet("heist.tamo", { bought: "even", secret: "squeezed", stolen: "missing" }[how] || "even");
  factSet("tamo.end", how === "bought" ? "friend" : how === "secret" || HEIST.mode === "shout" ? "enemy" : "even");
  gearGive("tack", 1, how === "stolen" ? { hot: "tamo" } : {});
  folkTook("tack", HEIST.apron);
  sfx("pickup", null, 0.8);
  const step = stepNow();
  hudLine((step && val(step.line)) || "");
}
// what he says when you come back to him, once
function tamoHello() {
  if (!fact("tamo.up") || fact("tamo.greeted")) return "";
  factSet("tamo.greeted", true);
  if (fact("heist.gun") === "stolen") return fact("heist.caught") ? "You have some nerve. Buy something, or go." : "Somebody emptied my locker. Did you see anybody?";
  return fact("heist.gun") === "secret" ? "Not a word to Sunna. What do you need?" : "You have your gun. Do you want to buy something too?"; // prettier-ignore
}
const tamoAsks = () => []; // (what else you can ask him: content/well-shops.js)
const tamoAnswers = () => ({});

// ---------- Sethe Varn, who stands by the awning and looks at his shop; and her two ----------
Object.assign(HAIR, { salt: [0.42, 0.39, 0.37] });
// (what is left of a lane guard: the grey under-jacket the coat went over, paler where the badge was cut off)
FOLK.sethe = { voice: "woman", name: "Sethe Varn", look: { h: 1.79, fat: -0.55, broad: 1.03, fem: true, build: 1, skin: 12, hair: HAIR.salt, style: "buzz", chin: "strong", nose: "broken", brow: "thick", gaunt: 0.55, wide: 0.98, top: "jacket", suit: [0.29, 0.31, 0.36], patch: [0.42, 0.43, 0.46], under: DYE.ink, dark: DYE.ink, side: 1, marks: ["cheek"], gait: "firm" }, lines: null }; // prettier-ignore
FOLK.bren = { voice: "deep", name: "Bren", look: { h: 1.94, fat: 0.25, broad: 1.2, build: 2, skin: 3, hair: HAIR.brown, style: "curls", chin: "round", nose: "broad", beard: "short", wide: 1.08, gaunt: 0.3, top: "overall", suit: DYE.umber, patch: DYE.slate, under: DYE.ash, dark: DYE.mud, side: -1, knees: true, pushed: true, gait: "tired" }, lines: null }; // prettier-ignore
FOLK.mott = { voice: "high", name: "Mott", look: { h: 1.67, fat: -0.9, broad: 0.86, build: 0, skin: 13, hair: HAIR.black, style: "twists", chin: "pointed", nose: "small", gaunt: 0.5, top: "wrap", suit: DYE.moss, patch: DYE.rust, under: DYE.sand, dark: DYE.ink, side: 1, scarf: DYE.ash }, lines: null }; // prettier-ignore
addMind("sethe", { greed: 10, pride: 82, nerve: 78, temper: 48, loyal: 88, trust: 30 });
lifeMore("well", () => {
  const shop = [21, 1.5, -6];
  return {
    people: [
      { id: "sethe", ...FOLK.sethe, x: 10.75, z: -2.15, yaw: -0.4, stance: { width: 0.17, toe: 0.2, stoop: -0.03 } },
      { id: "bren", ...FOLK.bren, x: 9.75, z: -1.35, yaw: -1.0, stance: { width: 0.18, stoop: 0.1 } },
      { id: "mott", ...FOLK.mott, x: 10.15, z: -0.62, yaw: -1.9, stance: { on: -1, shift: 0.05, free: [0.03, 0.06], heel: 0.2 } },
    ],
    scenes: {
      sethe: { auto: true, loop: true, acts: { sethe: [["look", shop], ["wait", 7], ["look", [18, 1.4, -1.5]], ["wait", 2]] } },
      bren: { auto: true, loop: true, acts: { bren: [["look", shop], ["wait", 5], ["look", () => choiceWho("mott").neck.p], ["wait", 2.4]] } },
      mott: { auto: true, loop: true, acts: { mott: [["look", [13.4, 1.2, 5.6]], ["wait", 5.5], ["look", "you"], ["wait", 2]] } }, // (it smells of food over there)
    },
  };
}); // prettier-ignore
const sayBack = (id, text) => { const p = choiceWho(id); p.lookWas = p.look_; p.look_ = "you"; p.lookBack = 3.5; p.nod = 1; say(p, text, 3); }; // prettier-ignore
change("well", () => true, () => {
  const row = (id, name, near, go) => ({ name, near, at: () => (choiceWho(id) ? choiceWho(id).neck.p : [0, -50, 0]), say: () => (TALK.on || !choiceWho(id) || choiceWho(id).hidden ? "" : "Talk"), go }); // prettier-ignore
  PLACE.uses.push(row("sethe", "Sethe", 2.4, setheTalk), row("bren", "Bren", 2.1, () => sayBack("bren", "I'm with her. She'll find us something to eat.")), row("mott", "Mott", 1.9, () => sayBack("mott", "I'm Mott. I'm hungry. That's all."))); // prettier-ignore
}); // prettier-ignore
// she knows his house: she stood guard at that stair
function setheTalk() {
  if (fact("tamo.up")) return sayBack("sethe", fact("tamo.sethe") ? "So you have my gun now. Keep it clean." : "Tamo sold my gun. I saw it go."); // prettier-ignore
  const p = choiceWho("sethe"),
    asks = [
      askOnce("buy", "Why don't you buy it back?", "buy"),
      askOnce("in", "Could somebody just take it?", "in", null, { need: tamoWants }),
      askOnce("who", "Who works down there?", "who", null, { need: () => PUT_ONCE.has("in") }),
      ["Good luck", null],
    ];
  PUT_ONCE.clear();
  delete SCENES.actors.sethe; // (she looks at you, not at his shop)
  personLook(p, "you");
  factSet("tamo.hers", true);
  if (tamoWants()) storyKnow("pawn", "sethe");
  talkOpen(
    p,
    {
      start: fact("tamo.sethe") ? "again" : "a",
      nodes: {
        a: { run: () => factSet("tamo.sethe", "met"), say: ["I'm Sethe. I was a guard here, until I lost my gun.", "Tamo has it now. I can't pay what he asks."], opts: asks },
        again: { say: ["Still here. Still looking at his shop."], opts: asks },
        buy: { say: ["With what? They threw me out. My friends and I haven't eaten today."], opts: asks },
        in: { run: () => storyKnow("back", "sethe"), say: ["Nobody looks at an apron and a box. They only look at faces up close.", "Or make Tamo leave his counter. Somebody is always angry at his scale."], opts: asks },
        who: { run: () => factSet("tamo.workers", true), say: ["Ilo is afraid of everything. Grell does anything for cells.", "Duna is the one to fear. She runs straight to Tamo."], opts: asks },
      },
    },
    () => (personLook(p, null), sceneStart("sethe")),
  ); // prettier-ignore
}

// ---------- in the story: what you know ----------
JOBS.gun.notes.push(
  [() => fact("tamo.hers"), "It was Sethe's gun. She was a guard, and they threw her out for losing it."],
  [() => fact("tamo.workers"), "Down in the store: Ilo is afraid of everything, Grell does anything for cells, and Duna runs straight to Tamo."],
  [() => fact("heist.letterRead"), "Veya writes letters to Tamo. His wife Sunna, who takes in the goods, doesn't know."],
); // prettier-ignore
