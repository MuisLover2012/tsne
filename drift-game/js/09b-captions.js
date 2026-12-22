// ===== captions: a line of speech low on the screen, for what you hear but can't see being said =====
// say(who, text, o) puts a line in the queue: lines wait for each other, each types out with the speaker's mumble voice (02c) and
// stays long enough to read. For radios, for you yourself (o.you: shown, not voiced), for talk while you fly.
// People of a story scene (18v, `story: true`) who speak while out of your sight get the same caption for as long as you look
// away: turn to them and the line hops over to the bubble at their head (barkShow, 13b). So you never have to be held still,
// or have your head turned for you, to follow what is being said.
//   o: { voice: a name in VOICES, at: [x, y] where it is heard from, you, key: said only once (until the next reset), now: cuts in }
const CAPS = {
  q: [],
  on: null, // the line being said: { who, text, times, at, end }
  next: 0, // when the next one may start: a breath (`gap`) after the last
  gap: 0.35,
  stay: [1.3, 0.024], // after its last word a line stays: seconds, and more for each letter
  said: {},
};
// a line of speech, when its turn comes
function say(who, text, o = {}) {
  if (o.key && CAPS.said[o.key]) return;
  if (o.key) CAPS.said[o.key] = true;
  if (o.now) sayHush();
  CAPS.q.push({ who, text, o });
}
// whoever is talking stops, and nobody is waiting to
function sayHush() {
  CAPS.q.length = CAPS.next = 0;
  CAPS.on = null;
}
// nobody is talking or waiting to
const sayQuiet = () => !CAPS.on && !CAPS.q.length;
// start a line: its voice from where it is said (in your ear when it has no place), and when each letter shows
function sayStart({ who, text, o }) {
  const V = voiceFor({ id: who, name: who, voice: o.voice }),
    h = o.you ? null : liveVoice(o.at ? { x: o.at[0], y: o.at[1] } : { x: P.x, y: P.y }, text, V, 2),
    times = h ? h.plan.times : typeTimes(text, o.you ? 1.3 : V.rate);
  CAPS.on = { who, text, times, at: TIME, end: TIME + times[times.length - 1] + CAPS.stay[0] + CAPS.stay[1] * text.length };
}
// the part of a line that has been said by now
function saidSoFar(text, times, at) {
  const n = times.length ? times.findIndex(t => t > TIME - at) : -1;
  return n < 0 ? text : text.slice(0, Math.max(1, n - 1));
}
// every frame, in every mode: the next line when the last one is done
function sayTick() {
  const L = CAPS.on;
  document.body.classList.toggle("flying", MODE === "ship"); // (captions and prompts sit lower at the helm)
  if (L && TIME >= L.end) ((CAPS.on = null), (CAPS.next = L.end + CAPS.gap));
  if (!CAPS.on && CAPS.q.length && TIME >= CAPS.next) sayStart(CAPS.q.shift());
  const n = CAPS.on || CAPS.near; // (near: someone of a story scene who talks out of your sight, set by barkShow)
  put("cap", n ? `<b>${n.who}</b>${saidSoFar(n.text, n.times, n.at)}` : "", 1);
  $("cap").style.display = n ? "block" : "none";
}
// silence: a new room, another game
on("reset", () => {
  sayHush();
  CAPS.near = null;
  CAPS.said = {};
});
