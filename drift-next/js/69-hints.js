// ===== hints: a key named the first time you need it, one line each, once in a story (fact `hint.NAME`). Called from questTick (15). Test: tools/who.js =====
// keys: the line; pad: the same for a controller ("" when 14d said it already). With thumbs the buttons carry their own names, so nothing is said.
// when: is it needed now? Looked at a few times a second, never while you talk, trade, play cards or read another line
const HINTS = {
  // (the two that everything else needs, only for who stands still and doesn't seem to know)
  walk: { keys: "W A S D: walk. Move the mouse to look round", pad: "Left stick: walk. Right stick: look round", when: () => hintStill() && QUEST.step === "dress" },
  use: { keys: "E: use what the dot is on", pad: "{X}: use what the dot is on", when: () => ["dress", "knock"].includes(QUEST.step) && fact("hint.walk") && !!USE && HINT.on > 3 },
  know: { keys: "J: what you know, and what you are on", pad: "", when: () => fact("story.gunWanted") && storyKnown().length > 0 },
  bag: { keys: "Tab: what you carry", pad: "{VIEW}: what you carry", when: () => HINT.found },
  dodge: { keys: "Q: dodge, the way you are walking", pad: "", when: () => hintArmed() && FOES.list.some(f => !f.dead && !f.off && f.awake && f.see) },
  load: { keys: "R: load", pad: "", when: () => hintArmed() && GUN.state === "ready" && GUN.load[GUN.id] <= gunNow().load / 4 },
  shoot: { keys: "Left mouse: shoot. Right mouse: aim", pad: "", when: () => hintArmed() && GUN.state === "ready" },
};
const HINT = { t: 0, found: false, names: Object.keys(HINTS) };
// in a fight's place with a gun that takes rounds in your hand
const hintArmed = () => FIGHT.on && !FIGHT.down && !!GUN.id && !!gunNow().reload && gunNow().slot !== "throw";
// you have not moved for a few seconds since the story began
function hintStill() {
  const at = BODY.x + BODY.z;
  HINT.still = at === HINT.at ? (HINT.still || 0) + 0.25 : 0;
  HINT.at = at;
  return HINT.still > 3.5;
}
function hintTick(dt) {
  if ((HINT.t -= dt) > 0) return;
  HINT.t = 0.25;
  HINT.on = USE && !ACT ? (HINT.on || 0) + 0.25 : 0; // (how long something has been at the dot, unused)
  if (PLAYWITH.now === "touch" || TALK.on || TRADE.on || CARDS.on || HELM.on || HUD.told > 0 || HUD.menu || BODY.pose) return;
  for (const k of HINT.names) {
    const h = HINTS[k];
    if (fact("hint." + k) || !h.when()) continue;
    factSet("hint." + k);
    const text = PLAYWITH.now === "pad" ? padSay(h.pad) : h.keys;
    if (text) return hudTell(text, 4.5);
  }
}
// a thing you found, by any road, asks for your bag
{
  const found = uiFound;
  uiFound = (...a) => ((HINT.found = true), found(...a));
}
