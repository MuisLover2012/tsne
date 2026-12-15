// ===== text options: every line of text over the game sits on a small pane of liquid glass, and can be bigger.
// Three settings, kept in localStorage drift.text and changed from the pause menu: size, how strong the glass behind
// the text is, and the look (a slanted hologram, or flat). They only set CSS variables and classes on <body>: the
// look itself is the "text you can read" section at the end of css/style.css
const TEXT_SIZES = [
  ["Small", 1],
  ["Medium", 1.2],
  ["Large", 1.45],
  ["Huge", 1.75],
];
const TEXT_GLASS = [
  ["Off", 0],
  ["Light", 0.38],
  ["Medium", 0.58],
  ["Strong", 0.82],
];
const TEXT_LOOKS = ["Hologram", "Flat"];
const TEXT = { size: 1, glass: 2, look: 0 };
// read the saved choice (bad or missing values fall back to the defaults)
function textLoad() {
  let d = {};
  try {
    d = JSON.parse(localStorage.getItem("drift.text")) || {};
  } catch (e) {}
  for (const [k, n] of [
    ["size", TEXT_SIZES.length],
    ["glass", TEXT_GLASS.length],
    ["look", TEXT_LOOKS.length],
  ])
    if (Number.isInteger(d[k]) && d[k] >= 0 && d[k] < n) TEXT[k] = d[k];
}
// put the settings on the page and the pause menu's buttons, and keep them
function textApply() {
  const s = document.body.style;
  s.setProperty("--tS", TEXT_SIZES[TEXT.size][1]);
  s.setProperty("--tA", TEXT_GLASS[TEXT.glass][1]);
  document.body.classList.toggle("tGlass", TEXT.glass > 0);
  document.body.classList.toggle("tHolo", TEXT.look === 0);
  $("bTxtSize").textContent = "Size: " + TEXT_SIZES[TEXT.size][0];
  $("bTxtGlass").textContent = "Backing: " + TEXT_GLASS[TEXT.glass][0];
  $("bTxtLook").textContent = "Look: " + TEXT_LOOKS[TEXT.look];
  try {
    localStorage.setItem("drift.text", JSON.stringify(TEXT));
  } catch (e) {}
}
// one setting on to its next choice, wrapping round
function textNext(k, n) {
  TEXT[k] = (TEXT[k] + 1) % n;
  textApply();
  snd("blip");
}
$("bTxtSize").onclick = () => textNext("size", TEXT_SIZES.length);
$("bTxtGlass").onclick = () => textNext("glass", TEXT_GLASS.length);
$("bTxtLook").onclick = () => textNext("look", TEXT_LOOKS.length);
textLoad();
textApply();
