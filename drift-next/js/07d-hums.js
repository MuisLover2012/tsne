// ===== voices, another way: hums (chosen with voiceWay("hums"); the shape of a way: VOICE_WAYS in 07-sound) =====
// Nobody babbles along. A line opens with one short sound without words that carries the mood ("hm.", "mm-hm", "huh?", a sigh), and the
// rest you read in quiet. A long line may get one more, smaller, at a later sentence. Each sound is worked out here sample by sample:
// a throat that opens and closes, air that rushes only while it is open, and a nose and a mouth it passes through

// what a sentence feels like: the first that fits, from the top. Each name is a row of HUMS
const HUM_MOODS = [
  ["laugh", /\b(ha|hah|haha|heh|funny|joke)\b/i],
  ["hey", /^(hey|oi|stop|wait|you there|careful|watch it)\b/i],
  ["ask", /\?/],
  ["yes", /^(yes|yeah|aye|sure|fine|good|right|all right|alright|okay|deal|done|thanks|thank you|of course|agreed)\b/i],
  ["greet", /^(hello|hi|evening|morning|welcome|ah|oh|there you are|look who)\b/i],
  ["tut", /\b(late again|two days|i told you|told you|again and again|how many times)\b/i],
  ["no", /^(no|not|nah|never|nothing|nobody|don't|can't|won't|wrong|forget it)\b/i],
  ["no", /^(but|and|i) (i )?(can't|won't|don't|never|am not)\b/i],
  ["sad", /\b(sorry|dead|died|gone|lost|alone|buried|cried|miss (him|her|them|you)|used to|no more|asleep)\b/i],
  ["tired", /\b(tired|sleep|long (day|night|shift)|enough|too (much|old|late)|every (day|night)|still)\b/i],
  ["grumble", /\b(rent|owe|owes|debt|pay|late|trouble|damn|hell|mind your|go away|get out|move|leave)\b/i],
  ["yes", /\b(like you|friend|glad|proud|well done|good (man|girl|lad|work)|thanks|welcome|still in one piece)\b/i],
  ["no", /\b(can't|won't|don't|never|nobody|not (for|my|yours|like|today))\b/i],
  ["grumble", /\b(cells?|price|costs?|count|again|broken|leaks?|guards?)\b.*\.$/i],
  ["think", /\.\.\.|…|^(well|maybe|perhaps|let me|listen|look|so|see)\b/i],
  ["hey", /!/],
  ["plain", /./],
];
// The sounds of each mood, a few of each. A sound is [mouth shape, points...]; a point is
// [time (s), pitch (half tones from the person's own), voice 0-1, air 0-1, how open the mouth is 0-1 (0: a closed-mouth hum)]
const HUMS = {
  plain: [
    ["uh", [0, 0.5, 0, 0.15, 0], [0.06, 1.5, 0.9, 0.1, 0], [0.16, 0.5, 1, 0.06, 0], [0.3, -2.5, 0.45, 0.1, 0], [0.44, -3.5, 0, 0.06, 0]],
    ["uh", [0, -1, 0, 0.05, 0], [0.09, 0, 0.8, 0.05, 0], [0.22, 1.2, 1, 0.05, 0], [0.38, -1.5, 0.5, 0.08, 0], [0.54, -2.5, 0, 0.06, 0]],
    ["uh", [0, 0, 0, 0.45, 0], [0.07, 0.5, 0.15, 0.5, 0], [0.15, 0.5, 0.95, 0.12, 0], [0.27, -1.5, 0.6, 0.1, 0], [0.42, -3, 0, 0.12, 0]],
    [
      "uh",
      [0, -0.5, 0, 0.05, 0],
      [0.07, 0, 0.9, 0.05, 0],
      [0.18, -0.5, 0.95, 0.05, 0],
      [0.26, -1.5, 0.4, 0.15, 0],
      [0.38, -2.5, 0, 0.1, 0],
    ],
    ["uh", [0, 2, 0, 0.08, 0], [0.08, 2.5, 0.85, 0.06, 0], [0.24, -1, 0.95, 0.05, 0], [0.36, -1.2, 0.6, 0.08, 0], [0.5, -2, 0, 0.08, 0]],
    ["ah", [0, 0, 0, 0.08, 0], [0.07, 0.8, 0.85, 0.06, 0], [0.17, 1, 1, 0.1, 0.25], [0.3, -1.5, 0.6, 0.12, 0.3], [0.46, -3, 0, 0.1, 0.2]],
    ["uh", [0, 0, 0, 0.1, 0.3], [0.06, 1, 0.8, 0.12, 0.4], [0.15, 0.5, 1, 0.08, 0.2], [0.24, -0.5, 0.8, 0.06, 0], [0.46, -3, 0, 0.06, 0]],
  ],
  yes: [
    // mm-hm: down, a breath through the nose, and up
    [
      "uh",
      [0, 0, 0, 0.05, 0],
      [0.06, 0.5, 0.85, 0.05, 0],
      [0.15, -0.8, 0.7, 0.1, 0],
      [0.22, -0.5, 0.1, 0.4, 0],
      [0.29, 2.5, 0.9, 0.2, 0],
      [0.4, 3.2, 0.75, 0.08, 0],
      [0.58, 2, 0, 0.08, 0],
    ],
    [
      "uh",
      [0, 2, 0, 0.05, 0],
      [0.06, 2.2, 0.8, 0.05, 0],
      [0.15, 1, 0.6, 0.12, 0],
      [0.22, 0, 0.1, 0.4, 0],
      [0.3, 0, 1, 0.18, 0],
      [0.42, -1.8, 0.6, 0.08, 0],
      [0.6, -3, 0, 0.08, 0],
    ],
    ["ah", [0, 0, 0, 0.1, 0], [0.07, 0.5, 0.8, 0.08, 0], [0.18, 2.5, 1, 0.08, 0], [0.32, 0, 0.7, 0.08, 0], [0.52, -2.5, 0, 0.08, 0]],
  ],
  ask: [
    // huh? hm? eh? They all climb at the end
    [
      "uh",
      [0, -1, 0, 0.4, 0.6],
      [0.06, -1, 0.35, 0.5, 0.7],
      [0.13, -0.5, 1, 0.2, 0.8],
      [0.24, 2, 0.9, 0.12, 0.7],
      [0.35, 5.5, 0.55, 0.15, 0.45],
      [0.45, 6.5, 0, 0.15, 0.3],
    ],
    [
      "uh",
      [0, -0.5, 0, 0.12, 0],
      [0.07, -1, 0.85, 0.08, 0],
      [0.18, -0.5, 1, 0.06, 0],
      [0.32, 3.5, 0.8, 0.08, 0],
      [0.42, 6, 0.4, 0.1, 0],
      [0.52, 6.5, 0, 0.08, 0],
    ],
    [
      "eh",
      [0, 0, 0, 0.08, 0.35],
      [0.06, -0.5, 0.8, 0.1, 0.6],
      [0.14, 0.5, 1, 0.1, 0.65],
      [0.26, 4, 0.8, 0.12, 0.6],
      [0.34, 6, 0.4, 0.14, 0.45],
      [0.43, 6.5, 0, 0.1, 0.3],
    ],
  ],
  no: [
    // mm-mm: high, stop, low
    [
      "uh",
      [0, 2.5, 0, 0.04, 0],
      [0.05, 3, 0.95, 0.04, 0],
      [0.13, 2, 0.8, 0.04, 0],
      [0.19, 0.5, 0.03, 0.05, 0],
      [0.25, 0, 0.9, 0.05, 0],
      [0.36, -1.5, 0.7, 0.06, 0],
      [0.54, -3.5, 0, 0.08, 0],
    ],
    [
      "uh",
      [0, 1.5, 0, 0.1, 0.35],
      [0.05, 2, 0.9, 0.08, 0.5],
      [0.13, 1, 0.75, 0.05, 0.35],
      [0.19, 0, 0.03, 0.1, 0.2],
      [0.26, -0.5, 0.9, 0.15, 0.55],
      [0.38, -2.5, 0.6, 0.12, 0.45],
      [0.52, -4, 0, 0.1, 0.3],
    ],
    ["uh", [0, 0, 0, 0.55, 0], [0.08, 0, 0.05, 0.6, 0], [0.16, 0, 0.9, 0.12, 0], [0.26, -1.5, 0.75, 0.08, 0], [0.42, -4, 0, 0.1, 0]],
  ],
  hey: [
    // hey! ha! hm! Quick and firm, and over
    [
      "eh",
      [0, 0, 0, 0.4, 0.6],
      [0.05, 1.5, 0.5, 0.45, 0.75],
      [0.11, 4, 1, 0.12, 0.9],
      [0.2, 4.5, 0.95, 0.08, 0.7],
      [0.32, 0.5, 0.5, 0.1, 0.45],
      [0.44, -2, 0, 0.1, 0.3],
    ],
    ["ah", [0, 1, 0, 0.2, 0.4], [0.05, 3, 0.8, 0.2, 0.75], [0.12, 4.5, 1, 0.1, 0.85], [0.22, 2, 0.8, 0.1, 0.7], [0.4, -2, 0, 0.12, 0.4]],
    ["uh", [0, 1, 0, 0.3, 0], [0.06, 2.5, 0.8, 0.25, 0], [0.13, 3, 1, 0.08, 0.05], [0.22, 0, 0.7, 0.08, 0], [0.36, -3, 0, 0.12, 0]],
  ],
  greet: [
    [
      "ah",
      [0, -1, 0, 0.08, 0],
      [0.07, 0, 0.7, 0.08, 0.1],
      [0.18, 3, 1, 0.1, 0.8],
      [0.32, 2, 0.85, 0.1, 0.8],
      [0.48, -1.5, 0.4, 0.14, 0.6],
      [0.64, -3, 0, 0.12, 0.4],
    ],
    ["uh", [0, 0, 0, 0.05, 0], [0.08, 1, 0.8, 0.05, 0], [0.2, 4, 1, 0.05, 0], [0.36, 1, 0.7, 0.07, 0], [0.56, -1.5, 0, 0.08, 0]],
    [
      "oh",
      [0, 0, 0, 0.12, 0.5],
      [0.07, 2, 0.8, 0.12, 0.7],
      [0.18, 3.5, 1, 0.1, 0.75],
      [0.34, 0, 0.6, 0.12, 0.6],
      [0.52, -2.5, 0, 0.12, 0.35],
    ],
  ],
  laugh: [
    // two or three soft breaths with a little voice in each; the first is the highest
    [
      "ah",
      [0, 1, 0, 0.4, 0.5],
      [0.05, 3.5, 0.75, 0.35, 0.75],
      [0.11, 3, 0.9, 0.2, 0.75],
      [0.18, 1, 0.08, 0.5, 0.6],
      [0.25, 1.5, 0.75, 0.3, 0.7],
      [0.33, 0, 0.06, 0.45, 0.55],
      [0.41, -0.5, 0.5, 0.28, 0.6],
      [0.5, -2, 0.05, 0.3, 0.5],
      [0.66, -3, 0, 0, 0.4],
    ],
    [
      "uh",
      [0, 0, 0, 0.5, 0],
      [0.06, 1.5, 0.6, 0.4, 0],
      [0.12, 2, 0.9, 0.15, 0],
      [0.19, 0.5, 0.08, 0.55, 0],
      [0.27, 0.5, 0.8, 0.25, 0],
      [0.37, -1.5, 0.1, 0.5, 0],
      [0.56, -2, 0, 0, 0],
    ],
    [
      "ah",
      [0, 0, 0, 0.45, 0.6],
      [0.06, 2, 0.7, 0.4, 0.75],
      [0.14, 2.5, 1, 0.18, 0.8],
      [0.25, 0, 0.3, 0.4, 0.65],
      [0.42, -2, 0.05, 0.35, 0.45],
      [0.6, -3, 0, 0, 0.3],
    ],
  ],
  sad: [
    // voice that sinks and turns to breath
    [
      "ah",
      [0, 1, 0, 0.3, 0.3],
      [0.1, 3, 0.65, 0.3, 0.6],
      [0.24, 2.2, 0.85, 0.22, 0.65],
      [0.45, -1.5, 0.5, 0.35, 0.55],
      [0.64, -4, 0.12, 0.35, 0.4],
      [0.88, -5, 0, 0, 0.3],
    ],
    [
      "uh",
      [0, 1, 0, 0.12, 0],
      [0.12, 2.2, 0.8, 0.08, 0],
      [0.28, 1, 0.9, 0.08, 0],
      [0.5, -2.5, 0.45, 0.2, 0],
      [0.66, -4, 0.1, 0.3, 0],
      [0.86, -5, 0, 0, 0],
    ],
    [
      "oh",
      [0, 0, 0, 0.2, 0.3],
      [0.1, 1.5, 0.7, 0.2, 0.55],
      [0.24, 0.5, 0.85, 0.18, 0.55],
      [0.48, -3, 0.4, 0.3, 0.4],
      [0.76, -4.5, 0, 0, 0.2],
    ],
  ],
  tired: [
    // a breath out, with hardly any voice in it
    [
      "uh",
      [0, 0, 0, 0.1, 0.2],
      [0.12, 1, 0.35, 0.6, 0.45],
      [0.25, 0, 0.45, 0.5, 0.45],
      [0.45, -2.5, 0.22, 0.42, 0.35],
      [0.8, -4, 0, 0, 0.25],
    ],
    ["uh", [0, 0, 0, 0.6, 0], [0.12, 0, 0.05, 0.75, 0], [0.24, 0, 0.7, 0.3, 0], [0.4, -2, 0.55, 0.15, 0], [0.62, -4, 0, 0.08, 0]],
    [
      "uh",
      [0, 1, 0, 0.1, 0],
      [0.1, 1.2, 0.75, 0.08, 0],
      [0.26, -0.5, 0.75, 0.12, 0.05],
      [0.4, -2.5, 0.25, 0.5, 0.15],
      [0.74, -4, 0, 0, 0.15],
    ],
  ],
  grumble: [
    // low in the chest, and it rolls
    [
      "uh",
      [0, -2, 0, 0.1, 0],
      [0.07, -1, 0.85, 0.06, 0],
      [0.18, -2.5, 0.6, 0.06, 0],
      [0.29, -1.5, 1, 0.06, 0],
      [0.46, -3.5, 0.6, 0.08, 0],
      [0.66, -4.5, 0, 0.1, 0],
    ],
    ["uh", [0, 0, 0, 0.35, 0], [0.08, 0, 0.7, 0.25, 0], [0.18, -0.5, 1, 0.08, 0.08], [0.36, -3, 0.65, 0.08, 0], [0.56, -4, 0, 0.1, 0]],
    [
      "oh",
      [0, -2, 0, 0.1, 0.1],
      [0.08, -1.5, 0.8, 0.08, 0.3],
      [0.2, -1, 1, 0.08, 0.25],
      [0.34, -3, 0.7, 0.08, 0.05],
      [0.58, -4.5, 0, 0.08, 0],
    ],
  ],
  think: [
    [
      "uh",
      [0, 0, 0, 0.05, 0],
      [0.1, 0.3, 0.8, 0.04, 0],
      [0.26, -0.5, 1, 0.04, 0],
      [0.46, -1, 0.85, 0.05, 0],
      [0.62, -0.3, 0.4, 0.07, 0],
      [0.8, -0.8, 0, 0.06, 0],
    ],
    [
      "uh",
      [0, 1, 0, 0.05, 0],
      [0.1, 1.5, 0.85, 0.05, 0],
      [0.25, -1.5, 0.9, 0.05, 0],
      [0.42, -1, 0.9, 0.05, 0],
      [0.55, 0.8, 0.5, 0.07, 0],
      [0.72, 0.5, 0, 0.06, 0],
    ],
    [
      "uh",
      [0, 0, 0, 0.08, 0.4],
      [0.08, 0.3, 0.85, 0.08, 0.5],
      [0.24, -0.5, 1, 0.06, 0.35],
      [0.36, -1, 0.9, 0.05, 0],
      [0.54, -1.5, 0.5, 0.06, 0],
      [0.7, -2, 0, 0.06, 0],
    ],
  ],
  tut: [
    // the tongue lets go of the gum (`tap`, seconds), then a short hum or a breath down the nose
    [
      "uh",
      [0, 0, 0, 0, 0],
      [0.2, 0, 0, 0, 0],
      [0.27, 0.5, 0.85, 0.1, 0],
      [0.38, -0.5, 0.9, 0.06, 0],
      [0.52, -3, 0.4, 0.1, 0],
      [0.68, -4, 0, 0.1, 0],
    ],
    ["uh", [0, 1, 0, 0.1, 0], [0.07, 2, 0.9, 0.05, 0], [0.17, 1, 0.9, 0.05, 0], [0.34, -2.5, 0.75, 0.06, 0], [0.56, -4, 0, 0.1, 0]],
    ["uh", [0, 0, 0, 0.6, 0], [0.1, 0, 0.05, 0.7, 0], [0.2, 0.5, 0.9, 0.15, 0], [0.36, -2, 0.6, 0.08, 0], [0.54, -3.5, 0, 0.1, 0]],
  ],
};
HUMS.tut[0].tap = 0.03;
// how loud each mood is against the plain hum, and how much of a push there is in the voice (more push: a brighter, firmer throat)
const HUM_FORCE = {
  hey: [1.12, 1],
  ask: [1, 0.4],
  laugh: [1, 0.4],
  greet: [1, 0.35],
  yes: [0.95, 0.25],
  no: [1.05, 0.5],
  grumble: [1.05, 0.45],
  tut: [0.95, 0.3],
  plain: [0.95, 0.25],
  think: [0.9, 0.2],
  sad: [0.85, 0.05],
  tired: [0.75, 0],
};
const HUM_RATE = 24000; // samples a second: nothing in a hum is higher than 5 kHz
// what a sentence feels like
const humMood = text => HUM_MOODS.find(([, r]) => r.test(text.trim()))?.[0] || "plain";
// which sounds a line gets, and when: one at the start, and in a long line one more, small, at a later sentence that feels different
function humPlan(text, V) {
  const read = mumblePlan(text, V).len,
    parts = text.match(/[^.?!…]+[.?!…]*["')]*/g) || [text],
    h = [...text].reduce((n, c) => (n * 33 + c.charCodeAt(0)) % 9973, V.seed),
    one = (part, i, t) => {
      const mood = humMood(part),
        row = HUMS[mood];
      return { t, mood, hum: row[Math.floor(hash(h + i * 17) * row.length)], small: i ? 1 : 0 };
    },
    // (a word or two that say nothing yet: the sentence after them has the feeling)
    first = parts[1] && humMood(parts[0]) === "plain" && parts[0].trim().split(" ").length < 4 ? parts[1] : parts[0],
    say = [one(first, 0, 0)],
    slow = clamp(1 / V.rate, 0.85, 1.2),
    long = s => s.hum[s.hum.length - 1][0] * slow + 0.1;
  let best = null,
    before = parts[0];
  for (let i = 1; i < parts.length && text.split(" ").length >= 9; i++) {
    const s = one(parts[i], i, mumblePlan(before, V).len - 0.15);
    before += parts[i];
    // not on top of the first, and not in the last breath of the line
    if (s.t < long(say[0]) + 0.6 || s.t + long(s) > read + 0.5) continue;
    if (s.mood === "plain" && read < 5) continue;
    if (!best || (best.mood === say[0].mood && s.mood !== say[0].mood)) best = s;
  }
  if (best) say.push(best);
  const last = say[say.length - 1];
  return { say, slow, len: Math.max(read, last.t + long(last)) };
}
// one sound, worked out: samples at HUM_RATE. The person is in V, the sound in s (one of humPlan's)
function humMake(s, V, slow) {
  const R = HUM_RATE,
    [shape, ...pts] = s.hum,
    push = HUM_FORCE[s.mood][1] * (s.small ? 0.5 : 1),
    big = clamp((1.02 - V.tract) / 0.12, 0, 1), // a heavy body: a wide low chest, and slower
    time = slow * (1 + big * 0.12) * (s.small ? 0.85 : 1),
    secs = pts[pts.length - 1][0] * time + 0.09,
    N = Math.ceil(secs * R),
    out = new Float32Array(N),
    // a lively voice moves further, a dry one stays flat; a small sound moves less
    reach = clamp(V.sing, 0.5, 1.35) * (s.small ? 0.75 : 1),
    dry = clamp(1.05 - V.sing, 0, 0.5), // (a dry voice also sits lower and ends in a creak)
    f0 = V.f * (1 - dry * 0.25),
    rough = V.gravel,
    vowel = VOWELS[shape],
    at = pts[0].slice(1),
    mid = pts[0].slice(1),
    pi = Math.PI;
  let k = 0,
    ph = 1, // where in the throat's cycle, 0 to 1
    T = 200, // this cycle's length, in samples
    open = 0.6, // how much of it the throat stands open
    amp = 1,
    odd = 0,
    was = 0, // the flow of air a sample ago
    tilt = 0,
    soft = 0,
    low1 = 0,
    air1 = 0,
    air2 = 0,
    drift = 0,
    patch = 0.5,
    seed = (V.seed * 7919 + Math.floor(Math.random() * 1e6)) | 1,
    power = 0;
  const rnd = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) | 0), seed / 2147483648); // -1 to 1
  // rings of the nose and the mouth: [a, b, c, y1, y2]
  const ring = () => new Float64Array(5),
    tune = (r, f, w) => {
      const e = Math.exp((-pi * w) / R);
      r[2] = -e * e;
      r[1] = 2 * e * Math.cos((2 * pi * f) / R);
      r[0] = 1 - r[1] - r[2];
    },
    n1 = ring(),
    n2 = ring(),
    n3 = ring(),
    m1 = ring(),
    m2 = ring(),
    m3 = ring(),
    m4 = ring(),
    chest = ring(),
    hole = ring(),
    L = V.tract;
  // closed mouth: one strong low ring, a gap near 900 Hz that the shut mouth swallows, and weak ones above it
  tune(n1, 255 * L, 75 + big * 15);
  tune(n2, 1050 * L, 190);
  tune(n3, 2150 * L, 300);
  tune(hole, 880 * L, 130);
  tune(chest, 125 + 25 * (1 - big), 110);
  tune(m4, 3400 * L, 380);
  const go = (r, x) => {
    const y = r[0] * x + r[1] * r[3] + r[2] * r[4];
    r[4] = r[3];
    r[3] = y;
    return y;
  };
  let h1 = 0,
    h2 = 0,
    tf = 0.1,
    lip = 0,
    fold = 1;
  for (let i = 0; i < N; i++) {
    // 750 times a second: where pitch, voice, air and mouth are now, all of it gliding
    if (i % 32 === 0) {
      const t = i / R / time;
      while (k < pts.length - 2 && t >= pts[k + 1][0]) k++;
      const a = pts[k],
        b = pts[k + 1],
        u = clamp((t - a[0]) / (b[0] - a[0]), 0, 1);
      for (let j = 0; j < 4; j++) {
        const to = t > b[0] && j > 0 && j < 3 ? 0 : a[j + 1] + (b[j + 1] - a[j + 1]) * u;
        mid[j] += (to - mid[j]) * 0.13;
        at[j] += (mid[j] - at[j]) * 0.13;
      }
      drift += rnd() * 0.05 - drift * 0.02;
      patch += rnd() * 0.12 - (patch - 0.5) * 0.02;
      lip = at[3];
      // the lips part: the mouth's first ring climbs from the hum's to the vowel's
      const o = Math.sqrt(lip);
      tune(m1, (270 + (vowel[0] - 270) * o) * L, 70 + 60 * at[2] + 30 * big);
      tune(m2, (1000 + (vowel[1] - 1000) * o) * L, 110 + 50 * at[2]);
      tune(m3, (2150 + (vowel[2] - 2150) * o) * L, 200);
      fold = clamp((at[3] - 0.02) / 0.2, 0, 1);
      tf = 1 - Math.exp((-2 * pi * (1300 + push * 900 * at[1] + 500 * lip) * (1 - big * 0.15)) / R);
    }
    // a new cycle of the throat: no two are quite as long or as strong, and in a hoarse one every other is weaker
    ph += 1 / T;
    if (ph >= 1) {
      ph -= 1;
      odd = 1 - odd;
      const low = clamp((-1.5 - at[0]) / 4, 0, 1),
        creak = clamp(rough * clamp(patch, 0.2, 1) * 1.1 + low * (0.12 + dry * 0.7), 0, 0.85),
        tremble = 0.006 * Math.sin((i / R) * 33 + V.seed) * (1 + rough * 2 + Math.max(0, V.sing - 1) * 3),
        f = f0 * 2 ** ((at[0] * reach) / 12) * (1 + drift * 0.03 + tremble + rnd() * (0.006 + creak * 0.018));
      T = (R / f) * (1 + creak * 0.03 * (odd ? 1 : -1));
      amp = (1 + rnd() * (0.03 + creak * 0.1)) * (1 - creak * 0.3 * odd);
      open = clamp(0.62 + V.breath * 0.3 - push * 0.14, 0.45, 0.85);
    }
    // the air through it: a slow swell, a quicker fall, then shut
    const p = ph / open,
      flow = p < 0.66 ? 0.5 - 0.5 * Math.cos((pi * p) / 0.66) : p < 1 ? Math.cos((pi / 2) * ((p - 0.66) / 0.34)) : 0,
      buzz = (flow - was) * T * 0.16 * amp * at[1];
    was = flow;
    tilt += (buzz - tilt) * tf;
    soft += (tilt - soft) * 0.7;
    // breath: soft noise, stronger while the throat stands open
    air1 += (rnd() - air1) * 0.3;
    air2 += (air1 - air2) * 0.3;
    const wind = air2 * (at[2] * (0.35 + V.breath) + at[1] * (V.breath * 0.12 + rough * 0.22)) * (at[1] > 0.1 ? 0.45 + 0.8 * flow : 0.65),
      // (a real throat has more above 300 Hz than this round one: lifted, most of all behind closed lips, where little gets out)
      bright = ((low1 += (soft - low1) * 0.34), low1 + (soft - low1) * (9 - 4 * fold)),
      x = bright + wind;
    // through the nose, and through the mouth as far as it is open
    let y = 0;
    if (fold < 1) {
      const a = go(n1, x * 0.62),
        cut = (a - hole[1] * h1 - hole[2] * h2) / hole[0];
      h2 = h1;
      h1 = a;
      y = go(n3, go(n2, cut)) * (1 - fold);
    } else go(n1, x * 0.62);
    if (fold > 0) y += go(m4, go(m3, go(m2, go(m1, x)))) * fold * (0.55 + 0.45 * lip);
    y += go(chest, soft) * (0.08 + 0.14 * big);
    out[i] = y;
    power += y * y;
  }
  // the tap of a tut: the tongue lets go, a small round pop in the mouth
  if (s.hum.tap) {
    const a = Math.floor(s.hum.tap * R),
      r1 = ring(),
      r2 = ring(),
      top = Math.sqrt(power / N) * 1.7;
    tune(r1, 1150 * L, 260);
    tune(r2, 1900 * L, 500);
    for (let i = 0; i < R * 0.06; i++) {
      const t = i / R,
        e = Math.min(1, t / 0.003) * Math.exp(-t / 0.009);
      out[a + i] += top * (go(r1, rnd() * e * 2) + 0.25 * go(r2, rnd() * e * 2));
    }
  }
  // all people equally loud, whatever their throat: measured over the part that sounds
  const loud = (0.094 * HUM_FORCE[s.mood][0] * (s.small ? 0.6 : 1)) / Math.sqrt(power / (N * 0.6) || 1),
    fade = R * 0.05;
  for (let i = 0; i < N; i++) out[i] *= loud * Math.min(1, i / 120, (N - 1 - i) / fade);
  return out;
}
VOICE_WAYS.hums = {
  plan: (text, V) => humPlan(text, V),
  // hand the sounds over. The second is worked out a moment later, so that a line starts light, and left out for people in the background
  play({ C, V, P, t0, aside, out }) {
    const stop = [],
      hand = s => {
        const data = humMake(s, V, P.slow),
          src = C.createBufferSource();
        src.buffer = C.createBuffer(1, data.length, HUM_RATE);
        src.buffer.copyToChannel(data, 0);
        src.connect(out);
        src.start(t0 + s.t);
        stop.push(src);
      };
    hand(P.say[0]);
    if (P.say[1] && aside <= 0.5) C.startRendering ? hand(P.say[1]) : setTimeout(hand, 80, P.say[1]);
    return { stop, end: t0 + P.len };
  },
};
// the first few sounds are slow to work out (the browser is still learning the code): a few unheard ones while the game loads
function humWarm(n = 6) {
  humMake({ mood: "greet", hum: HUMS.greet[0], small: 1 }, { ...VOICE_BASE, seed: n }, 1);
  if (n > 1) setTimeout(humWarm, 60, n - 1);
}
VOICE_WAYS.hums.ready = () => void humWarm(); // (only once somebody chooses this way)
