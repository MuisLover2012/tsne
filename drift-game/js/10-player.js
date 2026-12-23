// ===== you: how you look (for the gun hands and the third-person body) =====
// LOOK is also the base model every person starts from (people only list what differs): a small head, heavy brows,
// a set mouth and a stiff high collar
let LOOK = {
    skin: 4,
    glove: 14,
    hs: 0,
    hh: 0,
    fw: 0,
    chin: "round",
    eh: 0,
    ew: 0,
    eye: 0,
    imp: "none",
    nose: 1,
    mw: 0,
    ears: 1,
    brow: "thick",
    collar: "high",
    mark: "none",
    hair: 8,
    style: "short",
    beard: null,
    bst: "full",
    build: 1,
    suit: 9,
    acc: 4,
    dark: 8,
    coat: false,
    pack: null,
  },
  PVOX = null,
  TPV = false;
// how you look: the base LOOK with what you wear on top (outfit, head, arms, legs, space suit: 18a-gear, which loads
// later: the gun is put in your hands once before it has)
// (and a guard's uniform over it all while you wear one as a disguise, 13m)
const myLook = () => ({
  ...LOOK,
  you: true, // your own head (headCut, 03c)
  ...(typeof gearLook === "function" ? gearLook() : {}),
  ...(typeof P !== "undefined" && P && P.disguise ? P.disguise.look : {}),
});
// build your voxel body (plain and armed) and the gun in your hands
function buildPlayer() {
  const o = { belt: 15, ...myLook(), cy: {} }; // an outfit may have its own belt (pyjamas: a drawstring)
  PVOX = { plain: personSet(o), armed: personSet({ ...o, gun: 1 }) };
  wearWeapon(); // the gun in your hands, as the variant you carry (15a)
  if (TPV) warmBody();
}
// your body's moving frames, made ahead in spare time once it can be seen (third person)
function warmBody() {
  warmPoses(PVOX.plain, true);
  warmPoses(PVOX.armed, true, true);
}
// V (L3, clicking the left stick, on a pad): first or third person, to watch your own body move
function toggleView() {
  TPV = !TPV;
  if (TPV) warmBody();
  toast(TPV ? "Third person" : "First person", 1);
}
