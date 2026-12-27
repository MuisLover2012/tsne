// The composer: turns a song plan (style, chords, sections, players) into notes. No sound here; engine.js plays the notes.
// Works in a page (window.Composer) and in node (module.exports).
{
  const ROCK = typeof module !== "undefined" ? require("./rock.js") : window.RockBook,
    PLAYERS = typeof module !== "undefined" ? require("./players.js") : window.Players,
    SINGER = typeof module !== "undefined" ? require("./singer.js") : window.Singer;
  const PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const NAMES = ["C", "Db", "D", "Eb", "E", "F", "Gb", "G", "Ab", "A", "Bb", "B"];
  const QUAL = {
    "": [0, 4, 7],
    m: [0, 3, 7],
    5: [0, 7],
    6: [0, 4, 7, 9],
    m6: [0, 3, 7, 9],
    7: [0, 4, 7, 10],
    maj7: [0, 4, 7, 11],
    m7: [0, 3, 7, 10],
    sus2: [0, 2, 7],
    sus4: [0, 5, 7],
    "7sus4": [0, 5, 7, 10],
    add9: [0, 4, 7, 14],
    madd9: [0, 3, 7, 14],
    9: [0, 4, 7, 10, 14],
    maj9: [0, 4, 7, 11, 14],
    m9: [0, 3, 7, 10, 14],
    13: [0, 4, 7, 10, 21],
    "7b9": [0, 4, 7, 10, 13],
    "7#9": [0, 4, 7, 10, 15],
    dim: [0, 3, 6],
    dim7: [0, 3, 6, 9],
    m7b5: [0, 3, 6, 10],
    aug: [0, 4, 8],
    mmaj7: [0, 3, 7, 11],
  };
  const ALIAS = {
    M: "",
    maj: "",
    min: "m",
    "-": "m",
    M7: "maj7",
    "-7": "m7",
    min7: "m7",
    ø: "m7b5",
    "°": "dim",
    "+": "aug",
    sus: "sus4",
    69: "6",
    "6/9": "6",
    m11: "m9",
    11: "9",
    maj13: "maj9",
    m13: "m9",
    "7alt": "7#9",
    add2: "add9",
    madd2: "madd9",
  };
  const MODES = {
    major: [0, 2, 4, 5, 7, 9, 11],
    minor: [0, 2, 3, 5, 7, 8, 10],
    dorian: [0, 2, 3, 5, 7, 9, 10],
    mixolydian: [0, 2, 4, 5, 7, 9, 10],
    phrygian: [0, 1, 3, 5, 7, 8, 10],
    lydian: [0, 2, 4, 6, 7, 9, 11],
    harmonic: [0, 2, 3, 5, 7, 8, 11],
    blues: [0, 3, 5, 6, 7, 10],
  };
  const MODE_NAMES = {
    major: "major",
    minor: "minor",
    dorian: "dorian",
    mixolydian: "mixolydian",
    phrygian: "phrygian",
    lydian: "lydian",
    harmonic: "harmonic minor",
    blues: "blues",
  };
  const isMinor = m => ["minor", "dorian", "phrygian", "harmonic"].includes(m);

  // ---- small helpers
  const hash = (...a) => {
    let h = 2166136261;
    for (const c of a.join("|")) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
    return h >>> 0;
  };
  const rng = seed => {
    let a = seed >>> 0;
    const f = () => {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    f.pick = l => l[Math.floor(f() * l.length)];
    f.chance = p => f() < p;
    f.range = (a, b) => a + (b - a) * f();
    return f;
  };
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const mod = (a, n) => ((a % n) + n) % n;

  // ---- chords
  function parseChord(sym) {
    const m = /^([A-G])([#b]?)([^/]*)(?:\/([A-G])([#b]?))?$/.exec(String(sym).trim().replace("♭", "b").replace("♯", "#"));
    if (!m) return null;
    let q = m[3].replace(/[()]/g, "");
    q = ALIAS[q] ?? q;
    if (!(q in QUAL))
      q =
        q.startsWith("m") && !q.startsWith("maj")
          ? /7/.test(q)
            ? "m7"
            : "m"
          : /maj/.test(q)
            ? "maj7"
            : /7|9|13/.test(q)
              ? "7"
              : "";
    const acc = a => (a === "#" ? 1 : a === "b" ? -1 : 0),
      root = mod(PC[m[1]] + acc(m[2]), 12);
    return {
      root,
      q,
      iv: QUAL[q],
      pcs: QUAL[q].map(i => (root + i) % 12),
      bass: m[4] ? mod(PC[m[4]] + acc(m[5]), 12) : root,
      slash: !!m[4],
    };
  }
  const chordName = c => NAMES[c.root] + c.q + (c.slash ? "/" + NAMES[c.bass] : "");
  const transpose = (sym, by) => {
    const c = parseChord(sym);
    return chordName({ ...c, root: mod(c.root + by, 12), bass: mod(c.bass + by, 12) });
  };
  const transposeBar = (bar, by) =>
    bar
      .split("_")
      .map(s => transpose(s, by))
      .join("_");
  // The scale a tune may use over a chord: the song's scale, bent to the chord's own notes.
  function scaleOver(song, ch) {
    const base = MODES[song.mode].map(i => (i + song.key) % 12);
    if (song.mode === "blues") return base;
    const s = base.map(p => {
      if (ch.pcs.includes(p)) return p;
      const near = ch.pcs.find(c => !base.includes(c) && (mod(c - p, 12) === 1 || mod(p - c, 12) === 1));
      return near ?? p;
    });
    return [...new Set(s)];
  }

  // ---- voicings
  const STRINGS = [40, 45, 50, 55, 59, 64];
  // A chord shape a real hand can hold on a guitar: one note per string, frets within reach.
  function guitarShape(ch, prev) {
    let best = null;
    const need = ch.iv.length > 3 ? ch.iv.filter(i => i !== 7).map(i => (ch.root + i) % 12) : ch.pcs;
    for (let p = 0; p <= 8; p++)
      for (let first = 0; first < 3; first++) {
        const out = [];
        let low = -1,
          frets = 0;
        for (let s = first; s < 6; s++) {
          let got = -1;
          for (let f = p; f <= p + 3; f++) {
            const pc = (STRINGS[s] + f) % 12;
            if (s === first ? pc === ch.bass : ch.pcs.includes(pc)) {
              got = f;
              break;
            }
          }
          if (got < 0 && ch.pcs.includes(STRINGS[s] % 12) && s !== first) got = 0;
          if (s === first && got < 0) {
            low = -2;
            break;
          }
          if (got >= 0) {
            out.push(STRINGS[s] + got);
            if (got) frets++;
          }
        }
        if (low === -2 || out.length < 4) continue;
        const have = new Set(out.map(n => n % 12)),
          miss = need.filter(n => !have.has(n)).length;
        const cost =
          miss * 6 +
          p * 0.5 +
          first * 0.4 +
          (6 - out.length) * 0.5 +
          Math.max(0, frets - 4) * 0.8 +
          (prev ? Math.abs(out[out.length - 1] - prev[prev.length - 1]) * 0.25 : 0);
        if (!best || cost < best.cost) best = { cost, out };
      }
    return best ? best.out : spread(ch, 40, 5);
  }
  // Root, then chord notes stacked upward from lo.
  function spread(ch, lo, n) {
    const out = [lo + mod(ch.bass - lo, 12)];
    let m = out[0] + 5;
    while (out.length < n && m < 110) {
      if (ch.pcs.includes(m % 12) && m - out[out.length - 1] > 2) out.push(m);
      m++;
    }
    return out;
  }
  // The upper notes of a chord near a centre, moving as little as possible from the last chord.
  function lead(ch, centre, n, prev, rootless) {
    let iv = ch.iv.slice();
    if (rootless && iv.length > 3) iv = iv.filter(i => i !== 0 && i !== 7);
    if (iv.length > n) iv = iv.filter(i => i !== 7);
    if (iv.length > n) iv = iv.filter(i => i !== 0);
    const pcs = [...new Set(iv.map(i => (ch.root + i) % 12))];
    let best = null;
    for (let s = centre - 11; s <= centre + 1; s++) {
      if (!pcs.includes(mod(s, 12))) continue;
      const v = [s];
      let m = s + 1;
      while (v.length < n) {
        if (pcs.includes(m % 12)) v.push(m);
        m++;
      }
      const mid = v.reduce((a, b) => a + b) / n;
      let c = Math.abs(mid - centre) * 0.5;
      if (prev) for (let i = 0; i < n; i++) c += Math.abs(v[i] - (prev[i] ?? prev[prev.length - 1]));
      for (let i = 1; i < n; i++) if (v[i] - v[i - 1] === 1) c += 3;
      if (!best || c < best.c) best = { c, v };
    }
    return best.v;
  }

  // ---- progressions, written around C; one bar per word, two chords in a bar joined with _
  const PROGS = {
    folk: {
      major: ["C G Am F", "C F C G", "C Em F G", "F C G Am", "C C F C", "Am F C G", "C G/B Am F", "F G C C"],
      minor: ["Cm Ab Eb Bb", "Cm Bb Ab Bb", "Cm Fm Cm Gm", "Cm Eb Bb Fm", "Ab Bb Cm Cm", "Cm Cm Ab Bb"],
    },
    soft: {
      major: [
        "Cadd9 G/B Am7 Fmaj7",
        "Fmaj7 Cadd9 Dm7 Am7",
        "Cmaj7 Em7 Fmaj7 Fm6",
        "Am7 Fmaj7 Cadd9 Gsus4",
        "Fmaj7 G6 Em7 Am7",
        "Cmaj7 Cmaj7 Fmaj7 Fmaj7",
      ],
      minor: [
        "Cm9 Abmaj7 Ebmaj7 Bb6",
        "Cmadd9 Gm7 Abmaj7 Fm7",
        "Abmaj7 Bb6 Cm7 Cm7",
        "Fm9 Cm7 Abmaj7 Gm7",
        "Cmadd9 Cmadd9 Abmaj7 Bbsus4",
      ],
    },
    jazz: {
      major: [
        "Dm7 G7 Cmaj7 A7b9",
        "Cmaj7 Am7 Dm9 G13",
        "Fmaj7 Fm6 Em7 A7",
        "Em7 A7 Dm7 G7",
        "Cmaj9 F9 Em7 A7",
        "Dm9 G13 Em7_A7 Dm7_G7",
      ],
      minor: [
        "Cm9 Fm9 Dm7b5 G7b9",
        "Cm7 Abmaj7 Dm7b5 G7b9",
        "Fm9 Bb13 Ebmaj9 Abmaj7",
        "Cm6 Cm6 Fm7 G7#9",
        "Ab7 G7 Cm9 Cm9",
        "Cm9 Bbm7_Eb7 Abmaj7 Dm7b5_G7b9",
      ],
    },
    blues: {
      major: ["C7 C7 C7 C7 F7 F7 C7 C7 G7 F7 C7 G7", "C7 F7 C7 C7 F7 F7 C7 A7 Dm7 G7 C7 G7"],
      minor: ["Cm7 Cm7 Cm7 Cm7 Fm7 Fm7 Cm7 Cm7 Ab7 G7 Cm7 G7", "Cm7 Fm7 Cm7 Cm7 Fm7 Fm7 Cm7 Cm7 Ab7 G7 Cm7 Cm7"],
    },
    film: {
      major: ["C Am F G", "C G/B Am Fmaj7", "F C/E Dm G", "Am F C G", "C Eb F C", "C Fm C G"],
      minor: ["Cm Ab Fm G", "Cm Ab Eb Bb", "Cm Gm/Bb Ab Fm", "Cm Cm/Bb Ab G", "Ab Bb Cm Eb", "Cm Fm Ab G"],
    },
    tense: {
      major: ["C5 Db C5 Bbm", "C Db C Db"],
      minor: ["Cm Cm Db Cm", "Cm Cm Ab Gm", "Cm Ebm Cm Bm", "Cm Cm Fm6 Cm", "Cm Dbmaj7 Cm Cm"],
    },
    rock: {
      major: ["C Bb F C", "C F Am G", "C G F F", "Am F C G", "C Eb F C"],
      minor: ["Cm Bb Ab Bb", "Cm Ab Bb Cm", "Cm Eb Bb F", "Cm Ab Eb Bb", "Cm Fm Ab Bb"],
    },
    drone: {
      major: ["C C Fmaj7 C", "Csus2 Csus2 Fadd9 Csus2", "Cadd9 Cadd9 Cadd9 Bb"],
      minor: ["Cm Cm Bb Cm", "Cmadd9 Cmadd9 Abmaj7 Cmadd9", "Cm Cm Cm F", "Cm Eb Bb Cm"],
    },
    old: {
      major: ["C G7 C G7", "C F G7 C", "C Am Dm G7", "C E7 Am F_G7", "C C/E F G7", "C A7 D7 G7"],
      minor: ["Cm G7 Cm G7", "Cm Fm G7 Cm", "Cm Ab Fm G7", "Cm Fm Bb7 Eb", "Ab Eb G7 Cm", "Cm Cm D7 G7"],
    },
  };

  Object.assign(PROGS, ROCK.PROGS);

  // ---- styles. line-up rows: instrument, what it plays, from which energy it joins (0 to 1), volume, effects, sections (see rock.js)
  const STYLES = {
    fingerpicked: {
      name: "Fingerpicked guitar",
      group: "Quiet and acoustic",
      bpm: [72, 100],
      prog: "folk",
      room: 0.3,
      sets: [
        [
          ["steel", "pick", 0, 0.8],
          ["nylon", "melody", 0.4, 0.8],
          ["cello", "pad", 0.6, 0.4],
        ],
        [
          ["nylon", "pick", 0, 0.85],
          ["flute", "melody", 0.4, 0.6],
          ["dbass", "root", 0.55, 0.5],
        ],
        [
          ["steel", "pick", 0, 0.8],
          ["violin", "melody", 0.4, 0.6],
          ["ubass", "two", 0.5, 0.7],
        ],
      ],
    },
    sologuitar: {
      name: "One guitar, alone",
      group: "Quiet and acoustic",
      bpm: [60, 84],
      prog: "soft",
      room: 0.35,
      sets: [
        [
          ["nylon", "arp", 0, 0.75],
          ["nylon", "melody", 0.3, 0.95],
        ],
        [
          ["steel", "sparse", 0, 0.8],
          ["steel", "melody", 0.3, 0.9],
        ],
        [
          ["clean", "arp", 0, 0.7],
          ["clean", "melody", 0.35, 0.9],
        ],
      ],
    },
    quietpiano: {
      name: "Quiet piano",
      group: "Quiet and acoustic",
      bpm: [58, 80],
      prog: "soft",
      room: 0.45,
      warm: 0.45,
      sets: [
        [
          ["upright", "broken", 0, 0.7],
          ["upright", "melody", 0.25, 0.9],
        ],
        [
          ["grand", "ballad", 0, 0.7],
          ["grand", "melody", 0.25, 0.9],
          ["cello", "pad", 0.65, 0.35],
        ],
        [
          ["parlour", "arp", 0, 0.65],
          ["parlour", "melody", 0.3, 0.9],
        ],
      ],
    },
    folk: {
      name: "Campfire folk",
      group: "Quiet and acoustic",
      bpm: [84, 112],
      prog: "folk",
      room: 0.25,
      sets: [
        [
          ["steel", "strum", 0, 0.7],
          ["harmonica", "melody", 0.4, 0.5],
          ["ubass", "two", 0.35, 0.7],
          ["hand", "folk", 0.5, 0.5],
        ],
        [
          ["strumstick", "pick", 0, 0.7],
          ["steel", "strum", 0.35, 0.6],
          ["violin", "melody", 0.4, 0.55],
          ["ubass", "two", 0.4, 0.7],
        ],
      ],
    },
    lullaby: {
      name: "Lullaby",
      group: "Quiet and acoustic",
      bpm: [60, 78],
      meter: 3,
      prog: "folk",
      room: 0.4,
      modes: ["major"],
      sets: [
        [
          ["kalimba", "arp", 0, 0.7],
          ["glock", "melody", 0.35, 0.4],
          ["viola", "pad", 0.5, 0.35],
        ],
        [
          ["harp", "arp", 0, 0.7],
          ["recorder", "melody", 0.35, 0.5],
        ],
        [
          ["upright", "waltz", 0, 0.6],
          ["glock", "melody", 0.3, 0.4],
        ],
      ],
    },
    waltz: {
      name: "Slow waltz",
      group: "Quiet and acoustic",
      bpm: [84, 112],
      meter: 3,
      prog: "old",
      room: 0.4,
      sets: [
        [
          ["parlour", "waltz", 0, 0.7],
          ["violin", "melody", 0.35, 0.6],
          ["dbass", "root", 0.5, 0.5],
        ],
        [
          ["nylon", "waltz", 0, 0.8],
          ["clarinet", "melody", 0.35, 0.6],
          ["ubass", "root", 0.4, 0.6],
        ],
        [
          ["upright", "waltz", 0, 0.7],
          ["upright", "melody", 0.3, 0.9],
          ["violins", "pad", 0.65, 0.35],
        ],
      ],
    },
    latebar: {
      name: "Late-night bar jazz",
      group: "Bar and jazz",
      bpm: [58, 80],
      swing: 0.6,
      prog: "jazz",
      room: 0.35,
      warm: 0.35,
      sets: [
        [
          ["upright", "comp", 0, 0.65],
          ["sax", "melody", 0.35, 0.65],
          ["ubass", "two", 0.15, 0.8],
          ["brushes", "brush", 0.25, 0.5],
        ],
        [
          ["clean", "comp", 0, 0.6],
          ["mutetrumpet", "melody", 0.35, 0.5],
          ["ubass", "two", 0.15, 0.8],
          ["brushes", "brush", 0.3, 0.5],
        ],
        [
          ["grand", "comp", 0, 0.65],
          ["vibes", "melody", 0.35, 0.6],
          ["ubass", "walk", 0.3, 0.75],
          ["brushes", "brush", 0.25, 0.5],
        ],
      ],
    },
    swing: {
      name: "Swinging trio",
      group: "Bar and jazz",
      bpm: [118, 168],
      swing: 0.6,
      prog: "jazz",
      room: 0.25,
      busy: 0.6,
      sets: [
        [
          ["grand", "comp", 0, 0.6],
          ["grand", "melody", 0.3, 0.85],
          ["ubass", "walk", 0.1, 0.85],
          ["kit", "swing", 0.2, 0.5],
        ],
        [
          ["clean", "comp", 0, 0.6],
          ["clarinet", "melody", 0.3, 0.6],
          ["ubass", "walk", 0.1, 0.85],
          ["brushes", "swing", 0.2, 0.55],
        ],
        [
          ["vibes", "comp", 0, 0.5],
          ["sax", "melody", 0.3, 0.65],
          ["ubass", "walk", 0.1, 0.85],
          ["kit", "swing", 0.2, 0.5],
        ],
      ],
    },
    bossa: {
      name: "Bossa nova",
      group: "Bar and jazz",
      bpm: [112, 136],
      prog: "jazz",
      room: 0.25,
      sets: [
        [
          ["nylon", "bossa", 0, 0.8],
          ["flute", "melody", 0.35, 0.5],
          ["ubass", "two", 0.2, 0.75],
          ["hand", "bossa", 0.3, 0.4],
        ],
        [
          ["nylon", "bossa", 0, 0.8],
          ["sax", "melody", 0.35, 0.6],
          ["ubass", "two", 0.2, 0.75],
          ["brushes", "bossa", 0.3, 0.45],
        ],
        [
          ["nylon", "bossa", 0, 0.8],
          ["vibes", "melody", 0.35, 0.55],
          ["ubass", "two", 0.2, 0.75],
        ],
      ],
    },
    blues: {
      name: "Slow blues",
      group: "Bar and jazz",
      bpm: [62, 88],
      swing: 0.62,
      prog: "blues",
      mode: "blues",
      room: 0.3,
      warm: 0.3,
      sets: [
        [
          ["clean", "comp", 0, 0.6],
          ["emily", "melody", 0.3, 0.75],
          ["ubass", "walk", 0.15, 0.8],
          ["kit", "shuffle", 0.25, 0.5],
        ],
        [
          ["parlour", "comp", 0, 0.65],
          ["harmonica", "melody", 0.35, 0.5],
          ["ubass", "two", 0.15, 0.8],
          ["brushes", "shuffle", 0.3, 0.55],
        ],
        [
          ["steel", "pick", 0, 0.8],
          ["steel", "melody", 0.3, 0.9],
        ],
      ],
    },
    saloon: {
      name: "Old saloon piano",
      group: "Bar and jazz",
      bpm: [104, 144],
      prog: "old",
      modes: ["major"],
      room: 0.2,
      wear: 0.35,
      busy: 0.65,
      sets: [
        [
          ["parlour", "stride", 0, 0.7],
          ["parlour", "melody", 0.2, 0.9],
        ],
        [
          ["upright", "stride", 0, 0.7],
          ["upright", "melody", 0.2, 0.9],
          ["strumstick", "chop", 0.5, 0.5],
        ],
      ],
    },
    tango: {
      name: "Tango",
      group: "Bar and jazz",
      bpm: [108, 126],
      prog: "old",
      modes: ["harmonic"],
      room: 0.3,
      sets: [
        [
          ["parlour", "tango", 0, 0.7],
          ["violin", "melody", 0.3, 0.65],
          ["dbass", "two", 0.2, 0.6],
          ["violins", "stabs", 0.6, 0.4],
        ],
        [
          ["nylon", "tango", 0, 0.85],
          ["clarinet", "melody", 0.3, 0.6],
          ["ubass", "two", 0.2, 0.8],
        ],
      ],
    },
    lofi: {
      name: "Lo-fi beat",
      group: "Band",
      bpm: [70, 86],
      swing: 0.57,
      prog: "jazz",
      room: 0.2,
      warm: 0.7,
      wear: 0.6,
      sets: [
        [
          ["upright", "comp", 0, 0.65],
          ["vibes", "sprinkle", 0.4, 0.45],
          ["ubass", "groove", 0.25, 0.8],
          ["kit", "lofi", 0.3, 0.6],
        ],
        [
          ["clean", "arp", 0, 0.6],
          ["upright", "melody", 0.4, 0.65],
          ["ebass", "groove", 0.25, 0.75],
          ["kit", "lofi", 0.3, 0.6],
        ],
      ],
    },
    rock: {
      name: "Slow rock",
      group: "Band",
      bpm: [76, 104],
      prog: "rock",
      room: 0.3,
      sets: [
        [
          ["emily", "arp", 0, 0.65],
          ["clean", "strum", 0.5, 0.55],
          ["emily", "melody", 0.45, 0.6, { amp: "crunch", drive: 0.6, tone: 0.45, echo: 0.25 }],
          ["ebass", "drive", 0.3, 0.8],
          ["rock", "rock", 0.35, 0.65],
        ],
        [
          ["steel", "strum", 0, 0.7],
          ["emily", "melody", 0.45, 0.6, { amp: "crunch", drive: 0.6, tone: 0.45, echo: 0.25 }],
          ["ebass", "root", 0.3, 0.8],
          ["rock", "half", 0.35, 0.65],
          ["organ", "pad", 0.6, 0.3],
        ],
      ],
    },
    drivingrock: {
      name: "Driving rock",
      group: "Band",
      bpm: [122, 156],
      prog: "rock",
      room: 0.2,
      busy: 0.65,
      sets: [
        [
          ["emily", "power", 0, 0.62, { amp: "dist", drive: 0.4, tone: 0.5, double: true }],
          ["clean", "strum", 0.5, 0.5],
          ["emily", "melody", 0.5, 0.6, { amp: "dist", drive: 0.5, tone: 0.45, echo: 0.25 }],
          ["ebass", "drive", 0.2, 0.85],
          ["rock", "rock", 0.25, 0.7],
        ],
      ],
    },
    postrock: {
      name: "Slow build",
      group: "Band",
      bpm: [82, 108],
      prog: "soft",
      form: "build",
      room: 0.6,
      sets: [
        [
          ["clean", "arp", 0, 0.65],
          ["clean", "melody", 0.3, 0.8],
          ["ebass", "root", 0.4, 0.75],
          ["rock", "build", 0.5, 0.6],
          ["violins", "pad", 0.6, 0.4],
          ["emily", "wall", 0.82, 0.5, { amp: "dist", drive: 0.45, tone: 0.45, double: true, space: 0.4 }],
        ],
        [
          ["grand", "pulse", 0, 0.55],
          ["clean", "melody", 0.35, 0.8],
          ["cello", "pad", 0.45, 0.5],
          ["ebass", "drive", 0.55, 0.7],
          ["rock", "build", 0.55, 0.6],
        ],
      ],
    },
    soul: {
      name: "Warm soul",
      group: "Band",
      bpm: [66, 92],
      swing: 0.54,
      prog: "soft",
      room: 0.25,
      warm: 0.35,
      sets: [
        [
          ["grand", "ballad", 0, 0.65],
          ["clean", "chop", 0.4, 0.5],
          ["sax", "melody", 0.4, 0.6],
          ["ebass", "groove", 0.2, 0.8],
          ["kit", "soft", 0.25, 0.55],
          ["organ", "pad", 0.55, 0.25],
        ],
      ],
    },
    funk: {
      name: "Dusty funk",
      group: "Band",
      bpm: [92, 112],
      swing: 0.54,
      prog: "rock",
      modes: ["dorian"],
      room: 0.15,
      busy: 0.75,
      sets: [
        [
          ["clean", "chop", 0, 0.65],
          ["ebass", "groove", 0.1, 0.9],
          ["kit", "funk", 0.15, 0.65],
          ["trumpet", "stabs", 0.6, 0.4],
          ["sax", "melody", 0.45, 0.6],
        ],
        [
          ["clean", "chop", 0, 0.65],
          ["ubass", "groove", 0.1, 0.9],
          ["kit", "funk", 0.15, 0.6],
          ["vibes", "melody", 0.45, 0.6],
        ],
      ],
    },
    dub: {
      name: "Slow offbeat",
      group: "Band",
      bpm: [68, 80],
      prog: "rock",
      modes: ["minor", "dorian"],
      room: 0.5,
      warm: 0.4,
      sets: [
        [
          ["clean", "chop", 0, 0.6],
          ["ebass", "groove", 0.1, 0.95],
          ["kit", "onedrop", 0.2, 0.6],
          ["harmonica", "melody", 0.5, 0.45],
          ["organ", "chop", 0.4, 0.3],
        ],
      ],
    },
    strings: {
      name: "Slow strings",
      group: "Film and scenes",
      bpm: [54, 74],
      prog: "film",
      form: "build",
      room: 0.6,
      sets: [
        [
          ["cello", "pad", 0, 0.55],
          ["viola", "pad", 0.25, 0.45],
          ["violins", "melody", 0.4, 0.5],
          ["dbass", "root", 0.35, 0.5],
        ],
        [
          ["cello", "melody", 0.1, 0.65],
          ["viola", "pad", 0, 0.45],
          ["violins", "pad", 0.5, 0.4],
          ["dbass", "root", 0.3, 0.5],
          ["harp", "arp", 0.55, 0.5],
        ],
      ],
    },
    bigfilm: {
      name: "Big film score",
      group: "Film and scenes",
      bpm: [72, 100],
      prog: "film",
      form: "build",
      room: 0.6,
      sets: [
        [
          ["spic", "ostinato", 0, 0.6],
          ["cello", "pad", 0.25, 0.5],
          ["horn", "melody", 0.4, 0.55],
          ["violins", "counter", 0.6, 0.45],
          ["dbass", "root", 0.3, 0.55],
          ["orch", "epic", 0.45, 0.65],
          ["trombone", "pad", 0.8, 0.4],
        ],
        [
          ["grand", "pulse", 0, 0.5],
          ["violins", "melody", 0.4, 0.5],
          ["cello", "pad", 0.3, 0.5],
          ["horn", "counter", 0.65, 0.45],
          ["orch", "epic", 0.5, 0.6],
        ],
      ],
    },
    ambient: {
      name: "Drifting and still",
      group: "Film and scenes",
      bpm: [50, 64],
      prog: "drone",
      room: 0.85,
      warm: 0.45,
      sets: [
        [
          ["bowedvibes", "pad", 0, 0.45],
          ["upright", "sparse", 0.15, 0.7],
          ["glasses", "high", 0.45, 0.3],
          ["dbass", "drone", 0.3, 0.45],
        ],
        [
          ["glasses", "pad", 0, 0.4],
          ["clean", "sparse", 0.15, 0.7],
          ["cello", "drone", 0.3, 0.45],
          ["vibes", "sprinkle", 0.4, 0.4],
        ],
        [
          ["organ", "pad", 0, 0.35],
          ["grand", "sparse", 0.15, 0.7],
          ["viola", "high", 0.4, 0.3],
        ],
      ],
    },
    stealth: {
      name: "Sneaking",
      group: "Film and scenes",
      bpm: [84, 108],
      prog: "tense",
      modes: ["minor", "phrygian"],
      room: 0.4,
      sets: [
        [
          ["pizzlow", "sneak", 0, 0.8],
          ["ubass", "groove", 0.25, 0.7],
          ["clarinet", "melody", 0.5, 0.45],
          ["hand", "sneak", 0.35, 0.45],
          ["trem", "high", 0.6, 0.25],
        ],
        [
          ["ubass", "groove", 0, 0.85],
          ["marimba", "sneak", 0.2, 0.6],
          ["mutetrumpet", "melody", 0.5, 0.4],
          ["brushes", "sneak", 0.3, 0.5],
        ],
        [
          ["upright", "sneak", 0, 0.7],
          ["pizz", "sprinkle", 0.3, 0.5],
          ["dbass", "drone", 0.25, 0.5],
          ["orch", "heart", 0.4, 0.5],
        ],
      ],
    },
    dread: {
      name: "Something is wrong",
      group: "Film and scenes",
      bpm: [54, 70],
      prog: "tense",
      modes: ["phrygian", "minor"],
      room: 0.75,
      sets: [
        [
          ["dbass", "drone", 0, 0.6],
          ["trem", "high", 0.3, 0.3],
          ["upright", "sparse", 0.15, 0.65],
          ["orch", "heart", 0.35, 0.5],
          ["bowedvibes", "pad", 0.5, 0.4],
        ],
        [
          ["cello", "drone", 0, 0.55],
          ["glasses", "high", 0.25, 0.3],
          ["chimes", "sprinkle", 0.4, 0.35],
          ["orch", "heart", 0.45, 0.5],
        ],
      ],
    },
    chase: {
      name: "Chase",
      group: "Film and scenes",
      bpm: [132, 164],
      prog: "tense",
      modes: ["minor", "phrygian"],
      room: 0.35,
      busy: 0.8,
      sets: [
        [
          ["spic", "ostinato", 0, 0.75],
          ["dbass", "drive", 0.2, 0.6],
          ["hand", "tribal", 0.2, 0.65],
          ["horn", "melody", 0.5, 0.5],
          ["violins", "stabs", 0.6, 0.45],
          ["orch", "epic", 0.65, 0.6],
        ],
        [
          ["ubass", "drive", 0, 0.85],
          ["kit", "rock", 0.2, 0.6],
          ["grand", "ostinato", 0.3, 0.55],
          ["trumpet", "stabs", 0.55, 0.4],
          ["emily", "melody", 0.5, 0.7],
        ],
      ],
    },
    minimal: {
      name: "Patient patterns",
      group: "Film and scenes",
      bpm: [96, 124],
      prog: "soft",
      form: "build",
      room: 0.4,
      sets: [
        [
          ["grand", "ostinato", 0, 0.6],
          ["marimba", "arp", 0.25, 0.5],
          ["cello", "pad", 0.4, 0.45],
          ["violins", "high", 0.6, 0.3],
          ["vibes", "melody", 0.5, 0.5],
        ],
        [
          ["marimba", "ostinato", 0, 0.65],
          ["kalimba", "arp", 0.2, 0.55],
          ["clarinet", "melody", 0.45, 0.5],
          ["dbass", "root", 0.35, 0.5],
        ],
      ],
    },
    frontier: {
      name: "Empty frontier",
      group: "Places",
      bpm: [68, 92],
      prog: "rock",
      modes: ["minor", "dorian"],
      room: 0.6,
      sets: [
        [
          ["steel", "arp", 0, 0.7],
          ["clean", "melody", 0.35, 0.85],
          ["ubass", "root", 0.3, 0.75],
          ["hand", "train", 0.45, 0.45],
          ["violins", "pad", 0.6, 0.35],
        ],
        [
          ["nylon", "strum", 0, 0.7],
          ["harmonica", "melody", 0.35, 0.5],
          ["ubass", "two", 0.3, 0.75],
          ["hand", "train", 0.4, 0.45],
          ["trumpet", "counter", 0.65, 0.35],
        ],
      ],
    },
    market: {
      name: "Busy market",
      group: "Places",
      bpm: [100, 126],
      prog: "drone",
      modes: ["dorian", "phrygian"],
      room: 0.25,
      busy: 0.7,
      sets: [
        [
          ["dantranh", "melody", 0.25, 0.7],
          ["strumstick", "strum", 0, 0.6],
          ["ubass", "groove", 0.2, 0.75],
          ["hand", "tribal", 0.15, 0.6],
        ],
        [
          ["kalimba", "ostinato", 0, 0.7],
          ["recorder", "melody", 0.35, 0.5],
          ["marimba", "arp", 0.3, 0.5],
          ["ubass", "groove", 0.25, 0.75],
          ["hand", "tribal", 0.2, 0.6],
        ],
      ],
    },
    thumbpiano: {
      name: "Thumb piano patterns",
      group: "Places",
      bpm: [92, 116],
      meter: 6,
      prog: "drone",
      room: 0.3,
      busy: 0.6,
      sets: [
        [
          ["kalimba", "ostinato", 0, 0.75],
          ["marimba", "arp", 0.3, 0.5],
          ["ubass", "root", 0.3, 0.7],
          ["hand", "tribal", 0.25, 0.5],
          ["flute", "melody", 0.45, 0.45],
        ],
      ],
    },
    chapel: {
      name: "Small chapel",
      group: "Places",
      bpm: [58, 74],
      prog: "old",
      room: 0.75,
      sets: [
        [
          ["organ", "chords", 0, 0.5],
          ["organ", "melody", 0.35, 0.5],
          ["chimes", "sprinkle", 0.6, 0.3],
        ],
        [
          ["organ", "chords", 0, 0.5],
          ["cello", "melody", 0.35, 0.6],
          ["viola", "pad", 0.55, 0.35],
        ],
      ],
    },
    parlour: {
      name: "Old parlour music",
      group: "Places",
      bpm: [88, 120],
      prog: "old",
      room: 0.3,
      busy: 0.6,
      sets: [
        [
          ["harpsichord", "broken", 0, 0.5],
          ["violin", "melody", 0.3, 0.6],
          ["cello", "two", 0.3, 0.55],
        ],
        [
          ["harp", "arp", 0, 0.7],
          ["oboe", "melody", 0.3, 0.5],
          ["pizzlow", "two", 0.3, 0.65],
        ],
      ],
    },
    jig: {
      name: "Dance in six",
      group: "Places",
      bpm: [96, 118],
      meter: 6,
      prog: "folk",
      modes: ["dorian", "major", "mixolydian"],
      room: 0.25,
      busy: 0.85,
      sets: [
        [
          ["steel", "strum", 0, 0.65],
          ["violin", "melody", 0.2, 0.65],
          ["ubass", "two", 0.3, 0.75],
          ["hand", "folk", 0.3, 0.55],
        ],
        [
          ["strumstick", "strum", 0, 0.65],
          ["recorder", "melody", 0.2, 0.55],
          ["hand", "folk", 0.3, 0.55],
          ["ubass", "two", 0.35, 0.7],
        ],
      ],
    },
    march: {
      name: "Old march",
      group: "Places",
      bpm: [84, 108],
      prog: "old",
      room: 0.4,
      sets: [
        [
          ["trombone", "stabs", 0.2, 0.5],
          ["trumpet", "melody", 0.3, 0.5],
          ["dbass", "two", 0, 0.6],
          ["orch", "march", 0, 0.55],
          ["clarinet", "counter", 0.55, 0.4],
        ],
      ],
    },
  };
  Object.assign(STYLES, ROCK.STYLES);
  const MOODS = {
    calm: { name: "Calm", tempo: 0.94, mode: "major", e: -0.1, busy: -0.15 },
    lonely: { name: "Lonely", tempo: 0.88, mode: "minor", e: -0.18, busy: -0.25, room: 0.15 },
    tired: { name: "Tired", tempo: 0.84, mode: "minor", e: -0.12, busy: -0.2, warm: 0.2, wear: 0.2 },
    sad: { name: "Sad", tempo: 0.88, mode: "minor", e: -0.08, busy: -0.1 },
    warm: { name: "Warm", tempo: 1, mode: "major", e: 0, busy: 0, warm: 0.2 },
    hopeful: { name: "Hopeful", tempo: 1.04, mode: "major", e: 0.08, busy: 0.05 },
    playful: { name: "Playful", tempo: 1.1, mode: "major", e: 0.05, busy: 0.2 },
    romantic: { name: "Romantic", tempo: 0.92, mode: "major", e: 0, busy: 0, room: 0.08 },
    mysterious: { name: "Mysterious", tempo: 0.95, mode: "dorian", e: -0.05, busy: -0.1, room: 0.15 },
    eerie: { name: "Eerie", tempo: 0.85, mode: "phrygian", e: -0.1, busy: -0.2, room: 0.25 },
    tense: { name: "Tense", tempo: 1.05, mode: "minor", e: 0.08, busy: 0.1 },
    dark: { name: "Dark", tempo: 0.94, mode: "minor", e: 0.05, busy: 0 },
    proud: { name: "Proud", tempo: 1, mode: "major", e: 0.15, busy: 0.05 },
    urgent: { name: "Urgent", tempo: 1.14, mode: "minor", e: 0.18, busy: 0.25 },
  };
  const ROLES = {
    pick: ["Fingerpicking", "h"],
    strum: ["Strumming", "h"],
    arp: ["Rolling chords", "h"],
    broken: ["Broken chords", "h"],
    ballad: ["Ballad chords", "h"],
    chords: ["Held chords", "h"],
    comp: ["Jazz chords", "h"],
    waltz: ["Waltz chords", "h"],
    stride: ["Bass and chord, bouncing", "h"],
    bossa: ["Bossa chords", "h"],
    tango: ["Tango chords", "h"],
    chop: ["Short offbeats", "h"],
    pulse: ["Steady pulse", "h"],
    power: ["Driving fifths", "h"],
    sparse: ["A few notes, lots of air", "h"],
    ostinato: ["Repeating pattern", "h"],
    sneak: ["Tiptoe pattern", "h"],
    root: ["Long bass notes", "b"],
    two: ["Two-step bass", "b"],
    walk: ["Walking bass", "b"],
    drive: ["Driving bass", "b"],
    groove: ["Groovy bass", "b"],
    drone: ["One low held note", "b"],
    pad: ["Held background", "p"],
    high: ["One high held note", "p"],
    stabs: ["Short accents", "p"],
    melody: ["The tune", "m"],
    counter: ["Answers the tune", "m"],
    double: ["Doubles the tune", "m"],
    sprinkle: ["Sprinkled notes", "m"],
  };
  Object.assign(ROLES, ROCK.ROLES, {
    sing: ["Sings the words", "v"],
    harmony: ["Sings along, a third higher", "v"],
    oohs: ["Long oohs and aahs", "v"],
  });
  const GROOVES = {
    soft: "Soft beat",
    rock: "Rock beat",
    half: "Half-time beat",
    build: "Building beat",
    lofi: "Lazy beat",
    funk: "Funk beat",
    onedrop: "Offbeat drop",
    swing: "Swing",
    shuffle: "Shuffle",
    brush: "Brushed ballad",
    bossa: "Bossa beat",
    folk: "Stomp and shake",
    train: "Train beat",
    tribal: "Hand drum pattern",
    sneak: "Tiptoe beat",
    heart: "Slow heartbeat",
    march: "March",
    epic: "Big film drums",
    ...ROCK.GROOVES,
  };

  // ---- plan: choose everything that was not asked for
  // want: {style, mood, key, mode, bpm, meter, seconds, loop, energy, inst:[ids], no:[ids or families], only, seed, title, prompt}
  function plan(want = {}, cat) {
    const seed = want.seed ?? Math.floor(Math.random() * 1e9),
      r = rng(seed),
      style = STYLES[want.style] ? want.style : "quietpiano",
      S = STYLES[style],
      M = MOODS[want.mood];
    const meter = want.meter || S.meter || 4;
    let mode = want.mode;
    if (!MODES[mode]) {
      const ok = S.modes || (S.mode ? [S.mode] : null);
      mode = ok ? (M && ok.includes(M.mode) ? M.mode : r.pick(ok)) : M ? M.mode : r.pick(["major", "minor"]);
    }
    const key = want.key ?? r.pick(S.keys || [0, 2, 4, 5, 7, 9, 10]),
      bpm = clamp(Math.round(want.bpm || r.range(...S.bpm) * (M ? M.tempo : 1)), 40, 200);
    const base = clamp(0.55 + (S.push || 0) + (M ? M.e : 0) + ((want.energy ?? 0.5) - 0.5) * 0.7, 0.15, 0.95),
      secs = clamp(want.seconds || 90, 15, 360),
      loop = want.loop ?? false;
    let parts = r.pick(S.sets).map(p => ({ inst: p[0], role: p[1], from: p[2], vol: p[3], fx: p[4], in: p[5] }));
    parts = fitPlayers(parts, want, cat, r);
    const where = parts.map(p => p.in);
    const busy = clamp((S.busy ?? 0.45) + (M ? M.busy : 0) + ((want.energy ?? 0.5) - 0.5) * 0.3, 0.05, 0.95);
    parts = parts.map((p, i) => mkPart(p, i, seed, busy, cat));
    const song = {
      v: 1,
      title: want.title || nameIt(r, style, want.mood),
      prompt: want.prompt || "",
      style,
      mood: want.mood || "",
      key,
      mode,
      bpm,
      meter,
      swing: S.swing || 0.5,
      loop,
      seed,
      sections: [],
      parts,
      themes: {},
      room: clamp((S.room ?? 0.35) + (M?.room || 0), 0, 1),
      warm: clamp((S.warm ?? 0.15) + (M?.warm || 0), 0, 1),
      wear: clamp((S.wear ?? 0) + (M?.wear || 0), 0, 1),
      loud: S.loud || 0,
    };
    song.sections = planSections(song, S, base, secs, r);
    // players that belong to one kind of section only; a track without that section lets them in everywhere
    song.parts.forEach((p, i) => {
      if (!where[i]) return;
      if (!song.sections.some(s => where[i].includes(letterOf(s.name)))) return;
      for (const s of song.sections) {
        const L = letterOf(s.name);
        (s.on ??= {})[p.id] = L
          ? where[i].includes(L) && (s.energy >= p.from || where[i].length === 1)
          : s.name === "Intro" && where[i].includes("A");
      }
    });
    return song;
  }
  let nextId = 1;
  function mkPart(p, i, seed, busy, cat) {
    const c = cat?.[p.inst],
      low = c && (c.fam === "Basses" || p.inst === "dbass" || p.inst === "cello"),
      side = [-0.28, 0.3, -0.12, 0.16, 0.4, -0.42][i % 6];
    return {
      id: p.id || "p" + nextId++ + Math.floor(Math.random() * 1e6).toString(36),
      inst: p.inst,
      role: p.role,
      from: p.from ?? 0,
      vol: p.vol ?? 0.6,
      pan: p.pan ?? (low || p.role === "melody" || p.role === "sing" || c?.kit ? (p.role === "melody" ? 0.06 : 0) : side),
      busy: p.busy ?? busy,
      seed: p.seed ?? hash(seed, i, p.inst),
      fx: PLAYERS.cleanFx(p.fx),
      mute: false,
      solo: false,
    };
  }
  const DEFROLE = {
    Keys: "ballad",
    Guitars: "arp",
    Basses: "two",
    Strings: "pad",
    Plucked: "arp",
    Wind: "melody",
    Brass: "melody",
    "Bells and bars": "sprinkle",
    Drums: "soft",
    Singers: "sing",
  };
  // Make the line-up match the instruments that were asked for or ruled out.
  function fitPlayers(parts, want, cat, r) {
    if (!cat) return parts;
    const out = id => (want.no || []).some(n => n === id || n === cat[id]?.fam);
    parts = parts.filter(p => cat[p.inst] && !out(p.inst));
    const heavy = STYLES[want.style]?.heavy,
      // in a rock band "guitar", "bass" and "drums" mean the ones already on stage
      ask = (want.inst || []).filter(i => cat[i] && !(heavy && ["steel", "clean", "emily", "kit"].includes(i)));
    if (want.only && ask.length) {
      parts = ask.map((id, i) => ({
        inst: id,
        role: cat[id].kit
          ? grooveFor(want.style)
          : cat[id].fam === "Basses"
            ? "two"
            : i
              ? DEFROLE[cat[id].fam]
              : (parts.find(p => ROLES[p.role]?.[1] === "h")?.role ?? "arp"),
        from: cat[id].kit ? 0.3 : i ? 0.25 : 0,
        vol: cat[id].kit ? 0.55 : 0.7,
      }));
      if (!parts.some(p => p.role === "melody")) {
        const l =
          ask.find(id => ["Wind", "Brass"].includes(cat[id].fam)) || ask.find(id => !cat[id].kit && cat[id].fam !== "Basses");
        if (l) parts.push({ inst: l, role: "melody", from: 0.3, vol: 0.85 });
      }
      return parts;
    }
    for (const id of ask) {
      if (parts.some(p => p.inst === id)) continue;
      const c = cat[id];
      if (heavy && !["Basses", "Drums"].includes(c.fam)) {
        parts.push({ inst: id, role: ["Wind", "Brass"].includes(c.fam) ? "counter" : DEFROLE[c.fam], from: 0.3, vol: 0.5 });
        continue;
      }
      const same = parts.findIndex(p => cat[p.inst].fam === c.fam && !ask.includes(p.inst));
      if (same >= 0) {
        const old = parts[same].inst;
        parts.forEach(p => {
          if (p.inst === old) p.inst = id;
        });
        if (c.kit) parts[same].role = grooveFor(want.style);
        continue;
      }
      const mel = parts.find(p => p.role === "melody" && !ask.includes(p.inst));
      if (mel && ["Wind", "Brass", "Strings"].includes(c.fam)) {
        mel.inst = id;
        continue;
      }
      const har =
        ["Keys", "Guitars", "Plucked"].includes(c.fam) && parts.find(p => ROLES[p.role]?.[1] === "h" && !ask.includes(p.inst));
      if (har) {
        const old = har.inst;
        parts.forEach(p => {
          if (p.inst === old) p.inst = id;
        });
        continue;
      }
      parts.push({ inst: id, role: c.kit ? grooveFor(want.style) : DEFROLE[c.fam], from: 0.3, vol: c.kit ? 0.5 : 0.55 });
    }
    if (!parts.length) parts = [{ inst: "upright", role: "ballad", from: 0, vol: 0.7 }];
    return parts;
  }
  const grooveFor = style => {
    for (const s of STYLES[style]?.sets || []) for (const p of s) if (GROOVES[p[1]]) return p[1];
    return "soft";
  };
  const barBeats = song => (song.meter === 6 ? 3 : song.meter);
  const secsOf = song => (song.sections.reduce((a, s) => a + s.bars, 0) * barBeats(song) * 60) / song.bpm;

  function planSections(song, S, base, secs, r) {
    const minor = isMinor(song.mode) || (song.mode === "blues" && r.chance(0.4)),
      pool = PROGS[S.prog][minor ? "minor" : "major"].slice();
    const take = () =>
      pool.length ? pool.splice(Math.floor(r() * pool.length), 1)[0] : r.pick(PROGS[S.prog][minor ? "minor" : "major"]);
    const A = take(),
      B = take(),
      C = take(),
      size = S.prog === "blues" ? 12 : 8;
    let total = Math.max(4, Math.round((secs * song.bpm) / 60 / barBeats(song)));
    const list = [],
      add = (name, bars, e, prog) => list.push({ name, bars, energy: clamp(e, 0.05, 1), chords: fill(prog, bars, song.key) });
    const quietEnds = !song.loop && total >= 12,
      gap = S.gap || 0;
    let body = quietEnds ? total - 8 : total,
      n = Math.max(1, Math.round(body / size));
    const len = n === 1 && body < size ? Math.max(4, Math.round(body / 4) * 4) : size;
    if (quietEnds) add("Intro", 4, base - 0.3, A);
    const build = S.form === "build",
      shape = build ? ["A", "A", "B", "B", "A", "C", "B", "B"] : ["A", "B", "A", "C", "B", "A", "B", "B"];
    for (let i = 0; i < n; i++) {
      const L = n === 1 ? "A" : shape[i % shape.length],
        x = n > 1 ? i / (n - 1) : 0.5;
      const e = build
        ? base - 0.28 + x * 0.55
        : base + { A: -0.08 - gap * 1.6, B: 0.14 + gap, C: (S.heavy ? -0.02 : -0.2) - gap }[L] + (i === 0 ? -0.05 : 0) + x * 0.06;
      add({ A: "Verse", B: "Chorus", C: "Bridge" }[L], len, e, { A, B, C }[L]);
    }
    if (quietEnds) add("Ending", 4, base - 0.3, A);
    return list;
  }
  const fill = (prog, bars, key) => {
    const p = prog.trim().split(/\s+/);
    return Array.from({ length: bars }, (_, i) => transposeBar(p[i % p.length], key));
  };
  function nameIt(r, style, mood) {
    const a = [
      "Last light",
      "Loose bolts",
      "Slow water",
      "Empty chairs",
      "Long corridor",
      "Cold tea",
      "Night shift",
      "Rust",
      "Paper cups",
      "Half asleep",
      "Old signal",
      "Dust",
      "Closing time",
      "Spare parts",
      "The far window",
      "Quiet hours",
      "Borrowed coat",
      "Low battery",
      "Small repairs",
      "Nobody waiting",
    ];
    const b = ["", "", "", " in the hall", " again", " at the bar", ", second try", " below deck", " on the night line"];
    return r.pick(a) + r.pick(b);
  }

  // ---- the tune
  const CELLS = {
    // one bar of rhythm: [start, length] in quarter notes, from calm to busy
    4: [
      [
        [[0, 3]],
        [
          [0, 2],
          [2, 2],
        ],
        [[1, 3]],
        [[0, 4]],
      ],
      [
        [
          [0, 1.5],
          [1.5, 0.5],
          [2, 2],
        ],
        [
          [0, 1],
          [1, 1],
          [2, 2],
        ],
        [
          [0.5, 0.5],
          [1, 1],
          [2, 1.5],
        ],
        [
          [0, 2],
          [2, 1],
          [3, 1],
        ],
        [
          [1, 0.5],
          [1.5, 0.5],
          [2, 2],
        ],
      ],
      [
        [
          [0, 0.5],
          [0.5, 0.5],
          [1, 1],
          [2, 0.5],
          [2.5, 1],
        ],
        [
          [0, 0.75],
          [0.75, 0.25],
          [1, 0.5],
          [1.5, 0.5],
          [2, 1],
          [3, 0.5],
        ],
        [
          [0, 0.5],
          [0.5, 1],
          [1.5, 0.5],
          [2, 0.5],
          [2.5, 0.5],
          [3, 1],
        ],
        [
          [0.5, 0.5],
          [1, 0.5],
          [1.5, 1],
          [2.5, 0.5],
          [3, 1],
        ],
      ],
    ],
    3: [
      [
        [[0, 3]],
        [
          [0, 2],
          [2, 1],
        ],
      ],
      [
        [
          [0, 1],
          [1, 1],
          [2, 1],
        ],
        [
          [0, 1.5],
          [1.5, 0.5],
          [2, 1],
        ],
        [
          [0, 2],
          [2, 0.5],
          [2.5, 0.5],
        ],
      ],
      [
        [
          [0, 0.5],
          [0.5, 0.5],
          [1, 1],
          [2, 0.5],
          [2.5, 0.5],
        ],
        [
          [0, 1],
          [1, 0.5],
          [1.5, 0.5],
          [2, 1],
        ],
        [
          [0, 0.5],
          [0.5, 0.5],
          [1, 0.5],
          [1.5, 0.5],
          [2, 1],
        ],
      ],
    ],
  };
  function makeTheme(song, letter, busy, r) {
    const B = barBeats(song),
      bars = 4,
      notes = [];
    const pool =
      song.meter === 6
        ? [
            [
              [[0, 3]],
              [
                [0, 1.5],
                [1.5, 1.5],
              ],
            ],
            [
              [
                [0, 1],
                [1, 0.5],
                [1.5, 1.5],
              ],
              [
                [0, 1.5],
                [1.5, 1],
                [2.5, 0.5],
              ],
            ],
            [
              [
                [0, 0.5],
                [0.5, 0.5],
                [1, 0.5],
                [1.5, 1],
                [2.5, 0.5],
              ],
              [
                [0, 1],
                [1, 0.5],
                [1.5, 0.5],
                [2, 0.5],
                [2.5, 0.5],
              ],
              [
                [0, 0.5],
                [0.5, 0.5],
                [1, 0.5],
                [1.5, 0.5],
                [2, 0.5],
                [2.5, 0.5],
              ],
            ],
          ]
        : CELLS[B] || CELLS[4];
    const lv = () => clamp(Math.floor(busy * 3 + r.range(-0.5, 0.5)), 0, 2),
      pick = l => r.pick(pool[l]);
    const c1 = pick(lv()),
      c2 = pick(Math.max(0, lv() - 1)),
      c3 = r.chance(0.6) ? c1 : pick(lv()),
      end = pool[0][0],
      cells = [c1, c2, c3, end];
    let d = r.pick(letter === "B" ? [4, 4, 5, 7] : letter === "C" ? [2, 5] : [0, 2, 4, 4]),
      leap = 0;
    const shape1 = [];
    cells.forEach((cell, b) =>
      cell.forEach(([t, l], i) => {
        let deg;
        if (b === 2 && c3 === c1 && shape1[i] != null)
          deg = shape1[i] + r.pick([-1, 1, 1, 0]) * (i ? 1 : 1); // the opening again, answered a step away
        else {
          if (notes.length) {
            const up = b < 2 ? 0.58 : 0.36;
            if (leap) {
              d += -Math.sign(leap);
              leap = 0;
            } else {
              const x = r(),
                s = r.chance(up) ? 1 : -1;
              if (x < 0.1) {
              } else if (x < 0.72) d += s;
              else if (x < 0.92) d += 2 * s;
              else {
                leap = s * r.pick([3, 4]);
                d += leap;
              }
            }
          }
          d = clamp(d, -3, 9);
          deg = d;
        }
        if (b === 0) shape1[i] = deg;
        d = deg;
        notes.push([b * B + t, l, deg]);
      }),
    );
    notes[notes.length - 1][2] = letter === "B" ? r.pick([0, 2, 4]) : r.pick([1, 2, 4]);
    return { bars, notes };
  }
  const CENTRE = {
    grand: 74,
    upright: 74,
    parlour: 74,
    organ: 70,
    nylon: 69,
    steel: 69,
    clean: 69,
    emily: 69,
    strumstick: 67,
    violin: 76,
    violins: 76,
    viola: 67,
    cello: 57,
    flute: 78,
    clarinet: 70,
    oboe: 73,
    sax: 62,
    harmonica: 74,
    recorder: 74,
    horn: 58,
    mutetrumpet: 68,
    trumpet: 69,
    trombone: 53,
    vibes: 72,
    marimba: 72,
    glock: 91,
    chimes: 69,
    kalimba: 72,
    harp: 74,
    folkharp: 72,
    dantranh: 70,
    harpsichord: 72,
    glasses: 82,
    bowedvibes: 74,
    ubass: 43,
    ebass: 43,
    growl: 43,
    estac: 62,
    dbass: 43,
    pizz: 74,
    pizzlow: 57,
    spic: 57,
    trem: 76,
  };
  const degNote = (scale, tonic, deg) => {
    const n = scale.length;
    return tonic + scale[mod(deg, n)] + 12 * Math.floor(deg / n);
  };

  function tune(song, part, c, secs, cat) {
    const out = [],
      B = barBeats(song),
      centre = CENTRE[part.inst] ?? (c.lo + c.hi) / 2,
      seen = {};
    for (const s of secs) {
      const L = letterOf(s.name);
      if (!L) {
        if (s.name === "Ending" && s.on) endTune(song, s, out, centre, B);
        continue;
      }
      const given = song.themes?.[L],
        th = given?.notes?.length ? given : makeTheme(song, L, part.busy, rng(hash(song.seed, "theme", L, part.seed)));
      const nth = (seen[L] = (seen[L] || 0) + 1);
      if (!s.on) continue;
      const r = rng(hash(song.seed, part.seed, s.i, "vary")),
        tonicPc = song.key,
        tonic = centre - 3 - mod(centre - 3 - tonicPc, 12),
        scale0 = MODES[song.mode];
      const lift = s.energy > 0.72 && centre + 12 < c.hi - 4 && L === "B" && nth > 1 ? 7 : 0;
      let last = null;
      for (let start = 0; start < s.bars; start += th.bars) {
        const lastPhrase = start + th.bars >= s.bars,
          k = start / th.bars,
          rest = s.energy < 0.35 && k % 2 === 1 && r.chance(0.6);
        if (rest) continue;
        const N = th.notes.filter(n => n[0] < (s.bars - start) * B);
        N.forEach(([t, l, deg], i) => {
          const at = start * B + t,
            ch = chordAt(s, at, B),
            sc = scaleOver(song, ch),
            strong = l >= 1 || mod(t, B) === 0;
          let m =
            degNote(scale0, tonic, deg + (k % 2 && i > N.length / 2 && !given ? r.pick([0, 0, 1, -1]) : 0)) + (lift ? 12 : 0);
          if (i === N.length - 1 && lastPhrase) m = near(m, tones(ch).slice(0, 3));
          else if (strong) m = near(m, tones(ch), 2) ?? near(m, sc);
          else m = near(m, sc);
          while (m > c.hi - 1) m -= 12;
          while (m < c.lo) m += 12;
          if (last != null && m === last && !strong && r.chance(0.6)) m = near(m + r.pick([2, -2]), sc);
          const arc = Math.sin(Math.PI * clamp((t + l / 2) / (th.bars * B), 0, 1)),
            v = clamp(0.38 + s.energy * 0.32 + arc * 0.14 + (mod(t, B) === 0 ? 0.04 : 0) + r.range(-0.04, 0.04), 0.2, 0.98);
          // a small grace step now and then when the section comes back
          if (nth > 1 && l >= 1 && c.sus !== 1 && r.chance(0.18 * (part.busy + 0.4)))
            out.push({ t: s.t0 + at - 0.16, d: 0.2, m: near(m + 1.6, sc), v: v * 0.6 });
          out.push({ t: s.t0 + at, d: l * (c.sus ? 1.02 : 1.6), m, v });
          last = m;
        });
      }
    }
    return out;
  }
  function endTune(song, s, out, centre, B) {
    const ch = chordAt(s, (s.bars - 1) * B, B);
    out.push(
      { t: s.t0, d: B * 2, m: near(centre, tones(chordAt(s, 0, B))), v: 0.42 },
      { t: s.t0 + B * 2, d: B * 2.5, m: near(centre - 3, [tones(chordAt(s, B * 2, B))[0], ch.pcs[1] ?? ch.root]), v: 0.36 },
    );
  }
  const near = (m, pcs, max = 7) => {
    m = Math.round(m);
    for (let d = 0; d <= max; d++) {
      if (pcs.includes(mod(m - d, 12))) return m - d;
      if (pcs.includes(mod(m + d, 12))) return m + d;
    }
    return max < 7 ? null : m;
  };
  // Chord notes a tune can rest on. The root is left out of major-seventh chords, where it would grate against the seventh.
  const tones = ch => (ch.iv.includes(11) ? ch.pcs.slice(1) : ch.pcs);
  const wild = c => ["emily", "clean", "estac"].includes(c); // electric guitars, which can bend and shake a note
  const letterOf = n =>
    /chorus|hook|main/i.test(n) ? "B" : /bridge|break|middle/i.test(n) ? "C" : /intro|ending|outro|opening/i.test(n) ? null : "A";
  const chordAt = (s, beat, B) => {
    const b = clamp(Math.floor(beat / B), 0, s.bars - 1),
      cs = s.ch[b],
      i = Math.floor((beat - b * B) / (B / cs.length));
    return cs[clamp(i, 0, cs.length - 1)];
  };

  // ---- backing patterns. x: {t0, len, ch, next, i, bar, B, e, r, c, part, song, st (memory between bars), last (final bar of the song)}
  const isGtr = c => c.fam === "Guitars";
  const fit = (m, c) => {
    while (m < c.lo) m += 12;
    while (m > c.hi) m -= 12;
    return m;
  };
  function voice(x) {
    // low note first, then the rest upward
    if (isGtr(x.c)) return (x.st.v = guitarShape(x.ch, x.st.v));
    const up = (x.st.v = lead(x.ch, x.c.lo > 50 ? Math.max(66, x.c.lo + 10) : 62, 4, x.st.v)),
      lo = x.c.lo > 45 ? x.c.lo : 38;
    let b = lo + mod(x.ch.bass - lo, 12);
    if (b >= up[0]) b -= 12;
    return [fit(b, x.c), ...up];
  }
  const grid = (x, str, step, fn) => {
    const s = str.replace(/ /g, "");
    for (let i = 0; i < s.length && i * step < x.len - 0.01; i++) if (s[i] !== "-") fn(s[i], i * step, i);
  };
  const cut = (s, B) => (B === 4 ? s[0] : B === 3 ? s[1] : s[0] + s[0].slice(0, Math.round(s[0].length / 4) * (B - 4)));
  const vel = (x, a) => clamp((0.3 + x.e * 0.42) * a + x.r.range(-0.035, 0.035), 0.08, 1);
  // One stroke on a low string or strings. how: p power chord, m muted with the palm, c the whole chord, b bent up into the note.
  function stroke(x, o, t, d, semi, how, loud) {
    if (t >= x.len - 0.01) return;
    const bass = x.c.fam === "Basses",
      root = x.root ?? x.ch.root,
      base = bass
        ? BASS.low(x) + (x.root != null ? mod(root - x.ch.bass, 12) : 0)
        : x.c.lo + mod(root - x.c.lo, 12) + (x.c.lo < 34 ? 12 : 0),
      muted = how.includes("m"),
      ex = {
        ...(muted && !bass ? { q: 1, ...(wild(x.part.inst) ? { i: "estac" } : {}) } : {}),
        ...(how.includes("b") ? { b: -2 } : {}),
      },
      notes = bass
        ? [semi]
        : how.includes("c")
          ? voice(x).map(m => m - base + semi)
          : how.includes("p")
            ? [semi, semi + 7, semi + 12]
            : [semi];
    notes.forEach((k, i) => {
      const m = i ? base + k : fit(base + k, x.c);
      if (m <= x.c.hi && m >= x.c.lo) o(t + i * 0.005, muted ? Math.min(d, 0.3) : d, m, vel(x, loud * (muted ? 0.92 : 1)), ex);
    });
  }
  // A written line, played bar after bar over the chords. line: {bars, follow, notes: [[beat, length, half steps, how]]}
  function playLine(x, o, line) {
    const at = (x.bar % line.bars) * x.B + x.t,
      y = line.follow === "key" ? { ...x, root: x.song.key } : x;
    for (const [t, d, semi, how] of line.notes)
      if (t >= at - 0.01 && t < at + x.len - 0.01)
        stroke(
          y,
          o,
          Math.max(0, t - at),
          Math.min(d, line.follow === "key" ? d : at + x.len - t),
          semi,
          how,
          mod(t, 1) ? 0.9 : 1.02,
        );
  }
  const riffBook = {};
  // Reads a riff from the rock book into a line; the same song and section always gives the same riff, so guitars and bass agree.
  function theRiff(song, L) {
    const book = ROCK.RIFFS[STYLES[song.style]?.riffs] || ROCK.RIFFS.hard,
      no = hash(song.seed, "riff", L === "C" ? "C" : "A") % book.length,
      src = book[song.riff != null ? mod(song.riff + (L === "C"), book.length) : no];
    return (riffBook[src] ??= {
      bars: 2,
      follow: "chord",
      notes: src.split("|").flatMap((bar, b) => {
        const k = bar.trim().split(/\s+/),
          st = 4 / k.length,
          out = [];
        k.forEach((q, i) => {
          const m = /^(-?\d+)([pmb]*)$/.exec(q);
          if (!m) return;
          let n = 1;
          while (k[i + n] === ".") n++;
          out.push([b * 4 + i * st, n * st * (n > 1 ? 0.96 : 0.9), +m[1], m[2]]);
        });
        return out;
      }),
    });
  }
  function playRiff(x, o) {
    const l = theRiff(x.song, x.L);
    if (x.B === 4) return playLine(x, o, l);
    playLine(x, o, {
      ...l,
      notes: l.notes.map(([t, ...n]) => [Math.floor(t / 4) * x.B + mod(t, 4), ...n]).filter(n => n[0] < x.B * 2),
    }); // odd bars take the front of the riff
  }
  const H = {
    chords(x, o) {
      const v = voice(x),
        d = x.len * 1.03;
      v.forEach((m, i) => o(0 + i * 0.012, d, m, vel(x, i ? 0.85 : 1)));
    },
    ballad(x, o) {
      const v = voice(x),
        hi = v.slice(-3);
      o(0, x.len, v[0], vel(x, 1));
      if (v[0] + 12 < hi[0]) o(x.len >= 2 ? 1 : 0.5, x.len - 1, v[0] + 12, vel(x, 0.62));
      hi.forEach((m, i) => {
        o(0.012 * i, x.len / 2 + 0.3, m, vel(x, 0.72));
        if (x.len > 2 && x.e > 0.3) o(x.len / 2 + (x.st.sync ??= x.r.pick([0, 0.5])) + 0.01 * i, x.len / 2, m, vel(x, 0.58));
      });
    },
    broken(x, o) {
      const v = voice(x),
        pat = (x.st.pat ??= x.r.pick([
          [0, 2, 3, 2, 4, 2, 3, 2],
          [0, 2, 3, 4, 3, 2, 3, 2],
          [0, 1, 2, 3, 4, 3, 2, 1],
        ]));
      for (let i = 0; i * 0.5 < x.len - 0.01; i++)
        o(i * 0.5, i ? 1.4 : x.len, v[Math.min(v.length - 1, pat[i % 8])], vel(x, i ? 0.66 : 1));
    },
    arp(x, o) {
      const v = voice(x),
        fast = x.part.busy > 0.7 && x.song.bpm < 110,
        step = x.part.busy < 0.22 ? 1 : fast ? 0.25 : 0.5;
      let seq = (x.st.dir ??= x.r.pick(["up", "updown", "roll"]));
      const n = v.length,
        order =
          seq === "up"
            ? [...v.keys()]
            : seq === "updown"
              ? [...v.keys(), ...[...v.keys()].slice(1, -1).reverse()]
              : [0, 2, 3, n - 1, 3, 2, 1, 2].map(i => Math.min(i, n - 1));
      for (let i = 0; i * step < x.len - 0.01; i++)
        o(
          i * step,
          i ? Math.min(2, x.len - i * step + 0.4) : x.len,
          v[order[i % order.length]],
          vel(x, i === 0 ? 1 : i % 2 ? 0.6 : 0.72),
        );
    },
    pick(x, o) {
      const v = isGtr(x.c) ? voice(x) : voice(x),
        n = v.length,
        B = v[0],
        alt = v[1] ?? v[0],
        pats = {
          4: ["B-2b13b2", "P-2b31b2", "B32b1-b2", "P2b3B1b2"],
          3: ["B23b12", "P-2132", "B-3b2-"],
          5: ["B-2b13b2b1", "P-2b31b2b3"],
        };
      const p = (x.st.pat ??= x.r.pick(pats[x.B] || pats[4])),
        quiet = x.part.busy < 0.25;
      grid(x, p, 0.5, (k, t, i) => {
        if (quiet && i % 2 && x.r.chance(0.5)) return;
        const top = q => v[Math.max(1, n - q)],
          ring = x.len - t + 0.3;
        if (k === "B" || k === "P") o(t, ring, B, vel(x, 0.95));
        if (k === "b") o(t, ring, alt, vel(x, 0.78));
        if (k === "P") o(t + 0.01, ring, top(1), vel(x, 0.8));
        if (/[123]/.test(k)) o(t, ring, top(+k), vel(x, 0.68));
      });
    },
    strum(x, o) {
      const v = voice(x),
        low = ["D---D---", "D--UD---", "D---D-DU"],
        mid = ["D-DU-UDU", "D-D-DUDU", "D-DUD-DU"],
        six = ["D-UD-U", "D-DDUD", "DUDDUD"],
        three = ["D-D-D-", "D-DUDU", "D-DUD-"];
      const p = (x.st.pat ??=
          x.song.meter === 6 ? x.r.pick(six) : x.B === 3 ? x.r.pick(three) : x.r.pick(x.part.busy < 0.4 ? low : mid)),
        full = p.repeat(2),
        hits = [];
      grid(x, full, 0.5, (k, t) => hits.push([k, t]));
      hits.forEach(([k, t], h) => {
        const d = (hits[h + 1]?.[1] ?? x.len) - t + 0.06,
          set = k === "D" ? v : v.slice(-4).reverse(),
          beat = t % 1 === 0;
        set.forEach((m, i) =>
          o(
            t + (i * (k === "D" ? 0.016 : 0.012) * x.song.bpm) / 90,
            d,
            m,
            vel(x, (k === "D" ? (beat ? 0.82 : 0.66) : 0.5) * (1 - i * 0.03)),
          ),
        );
      });
    },
    waltz(x, o) {
      const v = voice(x);
      o(0, x.len, v[0], vel(x, 1));
      for (let b = 1; b < Math.round(x.len); b++) v.slice(-3).forEach((m, i) => o(b + i * 0.01, 0.8, m, vel(x, 0.6)));
    },
    stride(x, o) {
      const v = voice(x),
        fifth = fit(near(v[0] - 4, [(x.ch.root + 7) % 12]), x.c);
      for (let b = 0; b < x.len - 0.01; b++)
        if (b % 2 === 0) {
          const m = b % 4 ? fifth : v[0];
          o(b, 0.6, m, vel(x, 0.95));
          if (m - 12 >= x.c.lo && x.e > 0.5) o(b, 0.6, m - 12, vel(x, 0.7));
        } else v.slice(-3).forEach((m, i) => o(b + i * 0.006, 0.4, m, vel(x, 0.68)));
    },
    comp(x, o) {
      x.st.v = lead(x.ch, 63, isGtr(x.c) ? 3 : 4, x.st.v, true);
      const v = x.st.v,
        pats =
          x.B === 3
            ? [
                [[0, 2]],
                [
                  [0, 1],
                  [1.5, 1],
                ],
              ]
            : [
                [[0, 3]],
                [
                  [0, 1.4],
                  [2.5, 1.2],
                ],
                [
                  [0.5, 1],
                  [2.5, 1.2],
                ],
                [
                  [0, 0.4],
                  [1.5, 2],
                ],
                [
                  [1, 1],
                  [3.5, 0.9],
                ],
              ];
      const p = x.part.busy < 0.3 ? pats[0] : x.r.pick(pats.slice(x.part.busy > 0.6 ? 1 : 0));
      p.forEach(([t, d]) => {
        if (t < x.len) v.forEach((m, i) => o(t + i * 0.008, Math.min(d, x.len - t + 0.1), fit(m, x.c), vel(x, 0.74)));
      });
    },
    bossa(x, o) {
      const v = voice(x),
        top = v.slice(-3),
        a = [0, 1.5, 2.5],
        b = [0.5, 1.5, 3];
      (x.bar % 2 ? b : a).forEach(t => t < x.len && top.forEach((m, i) => o(t + i * 0.006, 0.7, m, vel(x, 0.72))));
      o(0, 1.4, v[0], vel(x, 0.9));
      if (x.len > 2) o(2, 1.8, v[1] < 55 ? v[1] : v[0], vel(x, 0.8));
    },
    tango(x, o) {
      const v = voice(x);
      [
        [0, 1],
        [1.5, 0.8],
        [2, 0.85],
        [3, 0.9],
      ].forEach(([t, a]) => {
        if (t < x.len) {
          if (t !== 1.5) o(t, 0.35, v[0], vel(x, a));
          v.slice(-3).forEach((m, i) => o(t + i * 0.005, 0.3, m, vel(x, a * 0.75)));
        }
      });
    },
    chop(x, o) {
      const v = voice(x).slice(-3),
        sixteen = x.part.busy > 0.65;
      if (sixteen)
        grid(
          x,
          cut(
            (x.st.pat ??= x.r.pick([
              ["--x-x--x--x-x-x-", "--x-x--x--x-"],
              ["x--x--x---x-x--x", "x--x--x---x-"],
            ])),
            x.B,
          ),
          0.25,
          (k, t) => v.forEach((m, i) => o(t + i * 0.004, 0.16, m, vel(x, t % 1 === 0.5 ? 0.8 : 0.6))),
        );
      else
        for (let b = 0.5; b < x.len; b++)
          v.forEach((m, i) =>
            o((x.song.style === "dub" ? b : b + 0.5 >= x.len ? b : b + 0.5) + i * 0.005, 0.22, m, vel(x, 0.74)),
          );
    },
    pulse(x, o) {
      const v = voice(x),
        up = v.slice(-3),
        n = Math.round(x.len * 2);
      for (let i = 0; i < n; i++)
        up.forEach((m, k) => {
          if (k === 2 || i % 2 === 0 || x.e > 0.5) o(i * 0.5, 0.55, m, vel(x, i % 4 === 0 ? 0.74 : 0.56));
        });
      o(0, x.len, v[0], vel(x, 0.9));
    },
    power(x, o) {
      const n = Math.round(x.len * 2);
      for (let i = 0; i < n; i++) stroke(x, o, i * 0.5, i % 4 === 3 ? 0.3 : 0.48, 0, "p", i % 2 ? 0.8 : 1);
    },
    riff(x, o) {
      // the riff in verses and bridges, open power chords in the chorus
      const verses = x.song.sections.some(s => letterOf(s.name) !== "B" && joins(x.part, s)); // a riff that only lives in the chorus stays a riff
      if (x.L === "B" && verses) return H[x.part.busy > 0.62 ? "slam" : "wall"](x, o);
      playRiff(x, o);
    },
    chug(x, o) {
      const pat = (x.st.pat ??= x.r.pick(["Xmmmxmmm", "XmmxmmXm", "X.mmX.mm", "XmmmXmXm"])),
        fast = x.song.bpm < 125 && x.part.busy > 0.5,
        step = fast ? 0.25 : 0.5;
      for (let i = 0; i * step < x.len - 0.01; i++) {
        const k = pat[Math.floor(x.t / step + i) % 8];
        if (k === "m") stroke(x, o, i * step, step * 0.8, 0, x.L === "B" ? "pm" : "m", 0.85);
        else if (k !== ".")
          stroke(x, o, i * step, step * (pat[(i + 1) % 8] === "." ? 1.9 : 0.95), 0, "p", k === "X" ? 1.05 : 0.95);
      }
    },
    slam(x, o) {
      // a loose arm: big strokes, choked scratches in between
      const pat = (x.st.pat ??= x.r.pick(["X--Xx-mmX-X-x-m-", "X---X-m-m-X-X-m-", "X-mX--X-m-X-X---", "X--m--X-X--mX-m-"]));
      const at = Math.round(x.t * 4),
        n = Math.round(x.len * 4);
      for (let i = 0; i < n; i++) {
        const k = pat[(at + i) % 16];
        if (k === "-") continue;
        let d = 1;
        while (i + d < n && pat[(at + i + d) % 16] === "-") d++;
        if (k === "m") stroke(x, o, i * 0.25, 0.18, 0, "pm", 0.7);
        else stroke(x, o, i * 0.25, d * 0.25 * 0.97, 0, "p", k === "X" ? 1.05 : 0.88);
      }
    },
    wall(x, o) {
      stroke(x, o, 0, x.len * 0.99, 0, "p", 1.05);
      if (x.len > 2 && x.part.busy > 0.4 && x.bar % 2) stroke(x, o, x.len - 0.5, 0.48, 0, "p", 0.85);
    },
    octaves(x, o) {
      const sc = scaleOver(x.song, x.ch),
        n = Math.round(x.len * 2);
      let m = x.st.m ?? 57;
      for (let i = 0; i < n; i++) {
        if (i % 4 === 0) m = near(clamp(m + x.r.pick([-3, -2, 0, 2, 3, 4]), 52, 66), i ? sc : x.ch.pcs);
        for (const k of [0, 12]) if (m + k <= x.c.hi) o(i * 0.5, 0.46, m + k, vel(x, i % 2 ? 0.8 : 1));
      }
      x.st.m = m;
    },
    shred(x, o) {
      const sc = scaleOver(x.song, x.ch),
        n = Math.round(x.len * 4),
        c = (CENTRE[x.part.inst] ?? 69) + 3;
      let m = near(x.st.m ?? c, x.ch.pcs);
      for (let i = 0; i < n; i++) {
        if (i && i % 4 === 0) m = near(clamp(m + x.r.pick([-3, -2, 0, 2, 3]), c - 8, c + 8), sc);
        o(i * 0.25, 0.23, fit(m, x.c), vel(x, i % 4 ? 0.8 : 0.98));
      }
      x.st.m = m;
    },
    sparse(x, o) {
      const v = voice(x);
      if (x.bar % 2 && x.r.chance(0.3)) return;
      o(0, x.len * 1.2, v[0], vel(x, 0.8));
      const k = x.part.busy < 0.3 ? 1 : 2;
      for (let i = 0; i < k; i++) {
        const t = x.r.pick([1, 1.5, 2, 2.5, 3]);
        if (t < x.len)
          o(
            t,
            x.len - t + 1.5,
            v[v.length - 1 - Math.floor(x.r() * 3)] + (x.r.chance(0.25) && v[v.length - 1] + 12 < x.c.hi ? 12 : 0),
            vel(x, 0.74),
          );
      }
    },
    ostinato(x, o) {
      x.st.v = lead(x.ch, clamp(CENTRE[x.part.inst] ?? 62, 48, 74), 3, x.st.v);
      const v = x.st.v.map(m => fit(m, x.c)),
        step = x.song.bpm > 128 || x.part.busy < 0.6 ? 0.5 : 0.25,
        p = (x.st.pat ??= x.r.pick([
          [0, 1, 2, 1],
          [0, 2, 1, 2],
          [2, 0, 1, 0, 2, 1, 0, 1],
          [0, 0, 2, 0, 1, 0, 2, 1],
        ]));
      for (let i = 0; i * step < x.len - 0.01; i++)
        o(i * step, step * 1.1, v[p[i % p.length]], vel(x, i % (1 / step) === 0 ? 0.84 : 0.58));
    },
    sneak(x, o) {
      const root = fit(48 + mod(x.ch.root - 48, 12), x.c),
        sc = scaleOver(x.song, x.ch),
        p = (x.st.pat ??= x.r.pick([
          ["x-x-x---x--x----", "x-x-x---x---"],
          ["x---x-x---x-x---", "x---x-x---x-"],
          ["x--x--x-----x-x-", "x--x--x---x-"],
        ])),
        w = (x.st.w ??= [0, 1, 2, -1, 3, 1]);
      let i = 0;
      grid(x, cut(p, x.B), 0.25, (k, t) => {
        const w1 = w[i % w.length];
        o(t, 0.3, fit(near(root + w1 * 2.2, i % 2 ? sc : x.ch.pcs), x.c), vel(x, i ? 0.66 : 0.9));
        i++;
      });
    },
  };
  const BASS = {
    low(x) {
      const b = x.c.lo + mod(x.ch.bass - x.c.lo, 12);
      return b < x.c.lo + 4 && b + 12 <= 48 && x.part.inst === "cello" ? b + 12 : b;
    },
    root(x, o) {
      const b = BASS.low(x);
      o(0, x.len * 1.02, b, vel(x, 1));
      if (x.part.busy > 0.55 && x.len > 2 && x.next) o(x.len - 0.5, 0.5, step(b, x), vel(x, 0.7));
    },
    two(x, o) {
      const b = BASS.low(x),
        f = fifthOf(b, x),
        half = x.B === 3 ? 0 : x.len / 2;
      o(0, half ? half * 0.92 : 1.4, b, vel(x, 1));
      if (half && x.len > 2) o(half, half * 0.85, f, vel(x, 0.85));
      if (x.B === 3 && x.song.meter === 6) o(1.5, 1.2, f, vel(x, 0.8));
      if (x.part.busy > 0.5 && x.r.chance(0.3) && x.next) o(x.len - 0.5, 0.45, step(b, x), vel(x, 0.7));
    },
    walk(x, o) {
      // chord notes on the strong beats, then a step that leads into the next chord
      const n = Math.round(x.len),
        sc = scaleOver(x.song, x.ch).concat(x.ch.pcs);
      let m = x.st.g != null ? near(x.st.g, [x.ch.bass]) : BASS.low(x);
      m = fit(m, { lo: x.c.lo, hi: 55 });
      const goal = x.next ? near(m * 0.4 + (x.c.lo + 14) * 0.6, [x.next.bass]) : m,
        dir = goal === m ? (x.r.chance(0.5) ? 1 : -1) : Math.sign(goal - m); // heads for the next chord but stays near the middle of the neck
      for (let i = 0; i < n; i++) {
        let k =
          i === 0
            ? m
            : i === n - 1 && x.next
              ? goal + (x.r.chance(0.6) ? -1 : 1)
              : i % 2 === 0
                ? near(x.st.b + dir * 3, x.ch.pcs)
                : near(x.st.b + dir * 2, sc);
        k = fit(k, { lo: x.c.lo, hi: 57 });
        o(i, 0.95, k, vel(x, i % 2 ? 0.86 : 0.95));
        if (x.r.chance(0.1 * x.part.busy)) o(i + 0.5, 0.3, k, vel(x, 0.5));
        x.st.b = k;
      }
      x.st.g = goal;
    },
    drive(x, o) {
      const b = BASS.low(x),
        n = Math.round(x.len * 2);
      for (let i = 0; i < n; i++)
        o(
          i * 0.5,
          0.46,
          i === n - 1 && x.next && x.part.busy > 0.5
            ? step(b, x)
            : i % 8 === 6 && x.part.busy > 0.6
              ? b + 12 <= 55
                ? b + 12
                : b
              : b,
          vel(x, i % 2 ? 0.74 : 0.95),
        );
    },
    groove(x, o) {
      const b = BASS.low(x),
        p = (x.st.pat ??= x.r.pick([
          ["x--x--o---x-o---", "x--x--o---x-"],
          ["x-----x-o--x--o-", "x-----x-o--x"],
          ["x--x----x-o--x--", "x--x----x-o-"],
          ["x------xx---o-x-", "x------xx-o-"],
        ])),
        hits = [];
      grid(x, cut(p, x.B), 0.25, (k, t) => hits.push([k, t]));
      hits.forEach(([k, t], i) =>
        o(
          t,
          Math.min(1.1, ((hits[i + 1]?.[1] ?? x.len) - t) * 0.85),
          k === "x" ? b : x.r.chance(0.5) ? fifthOf(b, x) : near(b + 10, x.ch.pcs),
          vel(x, t ? 0.82 : 1),
        ),
      );
    },
    riffbass(x, o) {
      if (x.L === "B") return BASS.drive(x, o);
      playRiff(x, o);
    },
    drone(x, o) {
      if (x.bar % 2 === 0 || !x.st.d) {
        x.st.d = 1;
        o(0, x.B * 2.05, fit(x.c.lo + mod(x.song.key - x.c.lo, 12), x.c), vel(x, 0.85));
      }
    },
  };
  const fifthOf = (b, x) => {
    const f = b + (x.ch.iv.includes(6) ? 6 : x.ch.iv.includes(8) ? 8 : 7);
    return f > 55 ? (f - 12 >= x.c.lo ? f - 12 : b) : f;
  };
  const step = (b, x) => {
    const g = near(b, [x.next.bass]);
    return fit(g + (x.r.chance(0.5) ? -1 : 1) * (x.r.chance(0.5) ? 1 : 2), x.c);
  };
  const PAD = {
    pad(x, o) {
      const n = ["cello", "viola", "trombone", "horn"].includes(x.part.inst) ? 2 : 3;
      x.st.v = lead(x.ch, clamp((CENTRE[x.part.inst] ?? 64) - 2, x.c.lo + 11, x.c.hi - 8), n, x.st.v);
      x.st.v.forEach(m => o(0, x.len * 1.04, fit(m, x.c), vel(x, 0.78)));
    },
    high(x, o) {
      if (x.bar % 2 && !x.half) return;
      const m = near(x.st.m ?? Math.min(x.c.hi - 5, (CENTRE[x.part.inst] ?? 76) + 8), [
        x.ch.pcs[2] ?? x.ch.root,
        x.ch.root,
        x.song.key,
      ]);
      x.st.m = m;
      o(0, x.B * 2.02, fit(m, x.c), vel(x, 0.7));
    },
    stabs(x, o) {
      x.st.v = lead(x.ch, CENTRE[x.part.inst] ?? 66, 3, x.st.v);
      const p = (x.st.pat ??= x.r.pick([
        [
          [0, 0.3],
          [1.5, 0.3],
        ],
        [
          [0.5, 0.3],
          [2.5, 0.3],
        ],
        [[0, 0.5]],
        [
          [1.5, 0.3],
          [2, 0.5],
        ],
      ]));
      if (x.bar % 2 && x.part.busy < 0.5) return;
      p.forEach(([t, d]) => t < x.len && x.st.v.forEach(m => o(t, d, fit(m, x.c), vel(x, 0.85))));
    },
  };
  const EXTRA = {
    sprinkle(x, o) {
      const top = clamp((CENTRE[x.part.inst] ?? 80) + 4, x.c.lo, x.c.hi),
        k = x.part.busy < 0.3 ? 1 : x.r.pick([1, 2, 3]);
      let t = x.r.pick([0.5, 1, 1.5, 2]);
      for (let i = 0; i < k && t < x.len; i++) {
        o(t, 2, fit(near(top + x.r.pick([-7, -4, 0, 3]), x.ch.pcs), x.c), vel(x, 0.66));
        t += x.r.pick([0.5, 1, 1.5]);
      }
    },
    counter(x, o) {
      const guide = [x.ch.pcs[1] ?? x.ch.root, x.ch.pcs[3] ?? x.ch.pcs[2] ?? x.ch.root],
        c = (CENTRE[x.part.inst] ?? 66) - 2,
        m = fit(near(x.st.m ?? c, guide), x.c);
      x.st.m = clamp(m, c - 7, c + 7);
      if (x.bar % 4 === 3 && x.len > 2) {
        const sc = scaleOver(x.song, x.ch);
        let q = m;
        o(0, 1.5, m, vel(x, 0.7));
        for (let i = 0; i < 3; i++) {
          q = fit(near(q + 2, sc), x.c);
          o(x.len - 1.5 + i * 0.5, 0.52, q, vel(x, 0.72));
        }
      } else o(0, x.len * 1.02, m, vel(x, 0.74));
    },
  };

  // A guitar solo: short phrases from the five-note scale, runs and bends, each one ending on a long shaken note of the chord.
  function solo(song, part, c, secs) {
    const out = [],
      B = barBeats(song),
      minor = isMinor(song.mode) || song.mode === "blues" || song.mode === "mixolydian",
      pent = (minor ? [0, 3, 5, 7, 10] : [0, 2, 4, 7, 9]).map(i => (i + song.key) % 12),
      mid = clamp((CENTRE[part.inst] ?? 70) + 3, c.lo + 8, c.hi - 8),
      notes = [];
    for (let m = Math.max(c.lo, mid - 10); m <= Math.min(c.hi - 1, mid + 13); m++) if (pent.includes(m % 12)) notes.push(m);
    const RUNS = [
      [0.5, 0.5, 0.5, 0.5, 1],
      [1.5, 0.5, 0.5, 0.5],
      [0.5, 0.5, 1, 0.5, 0.5],
      [0.25, 0.25, 0.25, 0.25, 0.5, 0.5, 1],
      [1 / 3, 1 / 3, 1 / 3, 1 / 3, 1 / 3, 1 / 3, 1],
      [0.25, 0.25, 0.25, 0.25, 0.25, 0.25, 0.25, 0.25, 0.5, 0.5],
    ];
    for (const s of secs) {
      if (!s.on) continue;
      const r = rng(hash(song.seed, part.seed, "solo", s.i));
      let at = Math.floor(notes.length / 2);
      for (let b = 0; b < s.bars; b += 2) {
        const bars = Math.min(2, s.bars - b),
          rise = b / Math.max(1, s.bars - 2),
          stop = bars * B - (bars > 1 ? 2 : 1);
        let t = r.pick([0, 0, 0.5]),
          dir = r.chance(0.6) ? 1 : -1;
        const v = () => clamp(0.55 + s.energy * 0.25 + rise * 0.12 + r.range(-0.05, 0.05), 0.3, 0.98);
        while (t < stop - 0.01) {
          const lvl = clamp(Math.floor(part.busy * 4 + rise * 2 + r.range(-1.5, 1.2)), 0, RUNS.length - 1);
          for (const d of RUNS[lvl]) {
            if (t >= stop - 0.01) break;
            if (r.chance(0.22)) dir = -dir;
            if (at <= 1) dir = 1;
            if (at >= notes.length - 2) dir = -1;
            at = clamp(at + dir * (r.chance(0.15) ? 2 : 1), 0, notes.length - 1);
            const big = d >= 1;
            out.push({
              t: s.t0 + b * B + t,
              d: d * 0.98,
              m: notes[at],
              v: v(),
              ...(big ? { b: -2, w: 0.7 } : r.chance(0.1) ? { b: -1 } : {}),
            });
            t += d;
          }
        }
        // the last note leans into the chord underneath and is left to sing
        const end = Math.min(stop + 0.0, bars * B - 0.5),
          ch = chordAt(s, b * B + end, B),
          good = [...ch.pcs, ...(ch.iv.length < 3 ? pent : [])],
          m = clamp(near(notes[at], good), c.lo, c.hi);
        at = notes.reduce((q, n, i) => (Math.abs(n - m) < Math.abs(notes[q] - m) ? i : q), 0);
        out.push({
          t: s.t0 + b * B + Math.max(t, end),
          d: Math.max(0.5, bars * B - Math.max(t, end) - 0.2),
          m,
          v: v(),
          b: r.chance(0.6) ? -2 : 0,
          w: 1,
        });
      }
    }
    return out.filter((n, i, a) => !i || n.t > a[i - 1].t);
  }

  // What a singer sings: the words of this kind of section on the tune of this kind of section. Notes of one line share a number, ph.
  function vocals(song, part, c, secs) {
    const out = [],
      B = barBeats(song),
      at = SINGER.VOICES[part.inst].at,
      hold = (t, d, m, v, ph, from, extra) =>
        out.push({ t, d, m: fit(m, c), v, ph, from, to: from, on: -1, big: true, w: 0, ...extra });
    if (part.role === "oohs") {
      let was = null;
      for (const s of secs) {
        if (!s.on) continue;
        const loud = letterOf(s.name) === "B";
        s.ch.forEach((cs, b) =>
          cs.forEach((ch, i) => {
            was = lead(ch, clamp(at + 4, c.lo + 6, c.hi - 8), 3, was);
            const len = B / cs.length;
            was.forEach((m, k) =>
              hold(
                s.t0 + b * B + i * len,
                len * 0.96,
                m,
                clamp(0.35 + s.energy * 0.35, 0.2, 0.9),
                `${s.i}.${b}.${i}.${k}`,
                loud ? "ah" : "oo",
              ),
            );
          }),
        );
      }
      return out;
    }
    const text = SINGER.read(song.lyrics || SINGER.words(rng(hash(song.seed, "words")))),
      first = song.parts.find(p => p.role === "sing") || part, // everybody sings the tune of the first singer
      seen = {},
      scale = MODES[song.mode],
      tonic = at - 2 - mod(at - 2 - song.key, 12);
    for (const s of secs) {
      const L = letterOf(s.name),
        blocks = L && text[L];
      if (!blocks?.length) continue;
      const nth = (seen[L] = (seen[L] ?? -1) + 1);
      if (!s.on) continue;
      const given = song.themes?.[L],
        th = given?.notes?.length ? given : makeTheme(song, L, 0.4, rng(hash(song.seed, "theme", L, first.seed))),
        round = th.bars * B,
        mean = th.notes.reduce((a, q) => a + q[2], 0) / th.notes.length,
        lift = !given && L === "B" && mean < 4 ? 2 : 0; // a chorus opens up
      SINGER.fit(blocks[nth % blocks.length], s.bars, B, song.bpm).forEach((l, k) => {
        const r = rng(hash(song.seed, first.seed, L, k, "sing"));
        let last = null,
          same = 0;
        l.notes.forEach((n, i) => {
          const here = mod(n.t, round),
            deg = th.notes.reduce((a, q) => (q[0] <= here + 0.01 ? q : a), th.notes[0])[2],
            ch = chordAt(s, n.t, B),
            sc = scaleOver(song, ch),
            // over a power chord a singer may choose the third, which the guitars leave out
            good = ch.iv.length < 3 ? [...ch.pcs, sc.find(q => [3, 4].includes(mod(q - ch.root, 12))) ?? ch.root] : tones(ch),
            end = i === l.notes.length - 1;
          let m = degNote(scale, tonic, deg + lift + (part.role === "harmony" ? 2 : 0));
          m =
            end || (n.big && n.d >= 1)
              ? near(m, good)
              : n.big && mod(n.t, 1) < 0.01
                ? (near(m, good, 2) ?? near(m, sc))
                : near(m, sc);
          // no big jumps inside a line, and never too long on one note
          if (last != null && Math.abs(m - last) > 7) m += m > last ? -12 : 12;
          while (m > c.hi) m -= 12;
          while (m < c.lo) m += 12;
          same = m === last ? same + 1 : 0;
          if (!end && (same > 1 || (same && r.chance(0.6))))
            m = near(m + (m > tonic + 9 || (m > tonic - 2 && r.chance(0.5)) ? -2 : 2), sc);
          last = m;
          const v = clamp(0.36 + s.energy * 0.42 + (n.big ? 0.06 : -0.03) + r.range(-0.03, 0.03), 0.2, 0.95);
          out.push({ ...n, t: s.t0 + n.t, m, v, ph: s.i + "." + k, ...(i ? {} : { words: l.words }) });
        });
      });
    }
    return out;
  }
  // Puts a singer in front of the band. The instrument that had the tune makes room: it answers, or waits for the part without words.
  function addSinger(song, cat, o = {}) {
    const S = STYLES[song.style],
      r = rng(hash(song.seed, "singer")),
      wild = ["metal", "punk", "industrial"].includes(song.style),
      quiet = !S.heavy || song.style === "unplugged",
      inst = SINGER.VOICES[o.inst]
        ? o.inst
        : wild
          ? "vrough"
          : S.heavy && !quiet
            ? r.pick(["vrough", "vworn"])
            : r.pick(["vworn", "vbright", "vlow"]),
      way = SINGER.WAYS[o.way] ? o.way : wild ? "shout" : quiet ? r.pick(["tale", "hush", "lilt"]) : "full",
      fx = wild
        ? { amp: "crunch", drive: 0.2, tone: 0.55, space: 0.2, echo: 0.2 }
        : quiet
          ? { space: 0.3 }
          : { space: 0.25, echo: 0.2, double: true };
    song.lyrics =
      o.lyrics || song.lyrics || SINGER.words(rng(hash(song.seed, "words")), !song.sections.some(s => letterOf(s.name) === "A"));
    const text = SINGER.read(song.lyrics),
      sung = s => !!text[letterOf(s.name)]?.length,
      free = song.sections.some(s => letterOf(s.name) && !sung(s));
    for (const p of song.parts) {
      if (p.role !== "melody" || cat[p.inst].voice) continue;
      if (free) for (const s of song.sections) (s.on ??= {})[p.id] = !sung(s) && joins(p, s);
      else Object.assign(p, { role: "counter", vol: p.vol * 0.6 });
    }
    const p = mkPart({ inst, role: "sing", from: 0, vol: quiet ? 0.42 : 0.8, fx }, song.parts.length, song.seed, 0.45, cat);
    p.pan = 0;
    p.way = way;
    song.parts.unshift(p);
    return p;
  }

  // ---- drums, 16 steps a bar (12 in three): X loud, x normal, o soft
  const G = {
    soft: {
      kick: ["X-------x-------", "X-----------"],
      rim: ["----x-------x---", "----x---x---"],
      hat: ["x-o-x-o-x-o-x-o-", "x-o-x-o-x-o-"],
    },
    rock: {
      kick: ["X-----x-X-x-----", "X-----x-----"],
      snare: ["----X-------X---", "----X---X---"],
      hat: ["x-o-x-o-x-o-x-o-", "x-o-x-o-x-o-"],
    },
    half: {
      kick: ["X-----x---x-----", "X---------x-"],
      snare: ["--------X-------", "------X-----"],
      hat: ["x-o-x-o-x-o-x-o-", "x-o-x-o-x-o-"],
    },
    build: {
      kick: ["X-------X-------", "X-----X-----"],
      tomlo: ["x-xxx-x-x-xxx-x-", "x-xxx-x-x-x-"],
      snare: ["------------x---", "--------x---"],
    },
    lofi: {
      kick: ["X------x--x-----", "X------x----"],
      snare: ["----x-------x--o", "----x---x--o"],
      hat: ["x-x-x-xox-x-x-x-", "x-x-x-xox-x-"],
    },
    funk: {
      kick: ["X-x---x---x--x--", "X-x---x---x-"],
      snare: ["----X--o-o--X--o", "----X--o-o-o"],
      hat: ["xoxoxoxoxoxoxoxo", "xoxoxoxoxoxo"],
    },
    onedrop: {
      kick: ["--------X-------", "------X-----"],
      rim: ["--------x--o--o-", "------x--o--"],
      hat: ["x-x-x-x-x-x-x-x-", "x-x-x-x-x-x-"],
    },
    swing: {
      ride: ["x---x-o-x---x-o-", "x---x-o-x-o-"],
      hatfoot: ["----x-------x---", "----x---x---"],
      kick: ["o-------o-------", "o-----------"],
      snare: ["------o-------o-", "------o-----"],
    },
    shuffle: {
      ride: ["x-o-x-o-x-o-x-o-", "x-o-x-o-x-o-"],
      hatfoot: ["----x-------x---", "----x---x---"],
      kick: ["X-------x-o-----", "X-------o---"],
      snare: ["----x-------x---", "----x---x---"],
    },
    brush: {
      stir: ["x-------x-------", "x-----x-----"],
      hatfoot: ["----x-------x---", "----x---x---"],
      kick: ["o---------------", "o-----------"],
      snare: ["------o-------o-", "------o-----"],
    },
    bossa: {
      kick: ["x-----oxx-----ox", "x-----oxx---"],
      rim: ["x-----x-----x---", "x-----x-----"],
      hat: ["xoxoxoxoxoxoxoxo", "xoxoxoxoxoxo"],
    },
    folk: {
      cajon: ["X-------x-x-----", "X-----x-----"],
      slap: ["----x-------x---", "----o-----o-"],
      hat: ["x-xox-xox-xox-xo", "x-x-x-x-x-x-"],
      hatopen: ["----x-------x---", "----x-----x-"],
    },
    train: {
      slap: ["o-oxo-oxo-oxo-ox", "o-oxo-oxo-ox"],
      cajon: ["X-------x-------", "X-----x-----"],
      hat: ["--x---x---x---x-", "--x---x---x-"],
    },
    tribal: {
      kick: ["X-----x-X---x---", "X-----x---x-"],
      tomhi: ["--x-xx--x-x-xx--", "--xx-x--xx-x"],
      tomlo: ["x--x--x---x---x-", "x--x--x--x--"],
      hat: ["x-x-x-x-x-x-x-x-", "x-x-x-x-x-x-"],
    },
    sneak: {
      hat: ["x---o-x---x---o-", "x---o-x---o-"],
      rim: ["------x-------o-", "------x-----"],
      kick: ["x---------x-----", "x-----------"],
    },
    heart: { kick: ["x-o-------------", "x-o---------"] },
    march: { snare: ["X-xxx-x-X-xxx-xx", "X-xxx-x-x-xx"], kick: ["X-------X-------", "X-----x-----"] },
    epic: {
      kick: ["X-----x-X-------", "X-----x-----"],
      tomlo: ["x---x-x-x---x-x-", "x---x-x-x-x-"],
      snare: ["----------o-o-oo", "------o-o-oo"],
    },
    ...ROCK.BEATS,
  };
  const PIECES = {
    hand: { rim: "slap", ride: "hat", hatfoot: "hat", stir: "hat", crash: "hatopen" },
    orch: { hat: "ride", hatfoot: "rim", stir: "ride", tomhi: "tomlo", slap: "rim", cajon: "kick", hatopen: "ride" },
    brushes: { slap: "rim", cajon: "kick", clap: "snare" },
    kit: { stir: "ride", slap: "snare", cajon: "kick", clap: "rim" },
    rock: { stir: "ride", hatfoot: "hat", slap: "snare", cajon: "kick", clap: "rim" },
  };
  function drums(song, part, c, secs) {
    const out = [],
      B = barBeats(song),
      g = G[part.role] || G.soft,
      map = PIECES[part.inst] || {},
      has = p => (c.p[p] ? p : c.p[map[p]] ? map[p] : null),
      spb = 60 / song.bpm;
    secs.forEach((s, si) => {
      if (!s.on) return;
      const quiet = s.energy < 0.42,
        r = rng(hash(song.seed, part.seed, s.name)),
        L = letterOf(s.name),
        own = part.beat && (!part.beat.in || part.beat.in.includes(L)) ? part.beat : null,
        beat = g.loud && L === "B" && s.energy > 0.6 ? { ...g, ...g.loud } : g,
        hard = !!g.loud || ["stoner", "stomp", "machine"].includes(part.role);
      for (let b = 0; b < s.bars; b++) {
        const t0 = s.t0 + b * B,
          lastBar = b === s.bars - 1,
          after = secs[si + 1] ?? (song.loop ? secs[0] : null), // a loop goes on with its own beginning
          fillBar = lastBar && after && s.energy > 0.45 && !["heart", "brush", "sneak", "march"].includes(part.role);
        if (b === 0 && s.energy > 0.62 && (si || song.loop) && has("crash") && part.role !== "heart")
          out.push({ t: t0, d: 4, p: has("crash"), v: 0.35 + s.energy * 0.3 });
        for (const [pc, pats] of Object.entries(own || beat)) {
          const p = pc !== "loud" && pc !== "in" && pats && has(pc);
          if (!p) continue;
          const bar = B * 4,
            str = own ? pats.slice((b * bar) % pats.length, ((b * bar) % pats.length) + bar) : cut(pats, B);
          [...str].forEach((k, i) => {
            if (k === "-") return;
            if (fillBar && i >= str.length - 6 && !["kick"].includes(pc)) return;
            if (quiet && k === "o" && pc !== "snare" && r.chance(0.6)) return;
            if (quiet && pc === "snare" && part.role === "rock" && has("rim"))
              return out.push({ t: t0 + i * 0.25, d: 1, p: has("rim"), v: 0.45 });
            if (part.busy < 0.3 && k === "o" && !own && r.chance(0.7)) return;
            out.push({
              t: t0 + i * 0.25,
              d: 1,
              p,
              v: clamp({ X: 0.92, x: 0.7, o: 0.34 }[k] * (0.5 + s.energy * 0.55) + r.range(-0.05, 0.05), 0.08, 1),
            });
          });
        }
        if (
          !own &&
          !hard &&
          part.busy > 0.55 &&
          r.chance(0.25) &&
          has("snare") &&
          !fillBar &&
          !["heart", "sneak"].includes(part.role)
        )
          out.push({ t: t0 + r.pick([1.75, 2.25, 3.25].filter(q => q < B)), d: 1, p: has("snare"), v: 0.22 });
        if (fillBar) {
          const seq = r.pick([
            ...(hard
              ? [
                  ["snare", "snare", "snare", "tomhi", "tomhi", "tomlo"],
                  ["snare", "tomhi", "tomlo", "snare", "tomhi", "tomlo"],
                ]
              : []),
            ["snare", "snare", "tomhi", "tomhi", "tomlo", "tomlo"],
            ["-", "tomhi", "-", "tomlo", "tomlo", "tomlo"],
            ["-", "-", "snare", "-", "snare", "snare"],
          ]);
          seq.forEach((q, i) => {
            const p = q !== "-" && has(q);
            if (p) out.push({ t: t0 + B - 1.5 + i * 0.25, d: 1, p, v: (hard ? 0.55 : 0.4) + i * 0.05 + s.energy * 0.15 });
          });
        }
        if (lastBar && after?.energy > s.energy + 0.05 && has("swell") && s.bars * B * spb > 5)
          out.push({ t: t0 + B - 4 / spb, d: 9, p: "swell", v: 0.3 + after.energy * 0.35 });
      }
    });
    return out;
  }

  // ---- song plan to notes
  const joins = (part, sec) => {
    const o = sec.on?.[part.id];
    return o ?? sec.energy + 0.001 >= part.from;
  };
  function layout(song) {
    let t = 0;
    const B = barBeats(song);
    return song.sections.map((s, i) => {
      const L = { ...s, i, t0: t, ch: s.chords.map(b => b.split("_").map(parseChord)), ov: s.on };
      t += s.bars * B;
      return L;
    });
  }
  // Returns {beats, bar, sections, parts: {id: notes}}; a note is {t, d, m or p, v} in quarter notes.
  function compose(song, cat) {
    const B = barBeats(song),
      base = layout(song),
      beats = song.sections.reduce((a, s) => a + s.bars * B, 0),
      parts = {};
    const swing = t => {
      const b = Math.floor(t),
        f = t - b,
        s = song.swing;
      return s > 0.5 && song.meter !== 6 ? b + (f <= 0.5 ? (f / 0.5) * s : s + ((f - 0.5) / 0.5) * (1 - s)) : t;
    };
    let leadNotes = null;
    const order = [...song.parts].sort((a, b) => (a.role === "double") - (b.role === "double"));
    for (const part of order) {
      const c = cat[part.inst];
      if (!c) {
        parts[part.id] = [];
        continue;
      }
      const secs = base.map(s => ({ ...s, on: joins(part, s) }));
      let notes = [];
      if (c.voice) notes = vocals(song, part, c, secs);
      const mine = s => part.line && (!part.line.in || part.line.in.includes(letterOf(s.name))); // sections with a line written for this player
      if (c.voice) {
      } else if (c.kit) notes = drums(song, part, c, secs);
      else if (part.role === "solo") notes = solo(song, part, c, secs);
      else if (part.role === "melody") {
        notes = tune(song, part, c, secs, cat);
        if (part.fx?.amp && wild(part.inst))
          for (const n of notes) if (n.d > 1.2) Object.assign(n, { w: 0.7, b: hash(song.seed, n.t) % 3 ? 0 : -2 });
        leadNotes ??= notes;
      } else if (part.role === "double")
        notes = (leadNotes || [])
          .filter(n => secs.some(s => s.on && n.t >= s.t0 - 0.2 && n.t < s.t0 + s.bars * B))
          .map(n => {
            let m = n.m;
            const ctr = CENTRE[part.inst] ?? 70;
            while (m > ctr + 9) m -= 12;
            while (m < ctr - 9) m += 12;
            return { ...n, m: fit(m, c), v: n.v * 0.85 };
          });
      const tunes = c.kit || c.voice || ["solo", "melody", "double"].includes(part.role);
      if (tunes && part.line && !c.kit)
        notes = notes.filter(n => !secs.some(s => mine(s) && n.t >= s.t0 - 0.2 && n.t < s.t0 + s.bars * B - 0.2));
      if (!tunes || (part.line && !c.kit)) {
        const fn = H[part.role] || BASS[part.role] || PAD[part.role] || EXTRA[part.role] || H.arp,
          mem = {};
        for (const s of secs) {
          const st = (mem[letterOf(s.name) || "A"] ??= {});
          if (!s.on || (tunes && !mine(s))) continue;
          for (let b = 0; b < s.bars; b++) {
            const cs = s.ch[b],
              len = B / cs.length;
            cs.forEach((ch, i) => {
              const next = cs[i + 1] ?? s.ch[b + 1]?.[0] ?? (secs[s.i + 1] ?? (song.loop ? secs[0] : null))?.ch[0][0],
                t0 = s.t0 + b * B + i * len,
                final = s.i === secs.length - 1 && b === s.bars - 1 && !song.loop;
              const x = {
                t0,
                len,
                ch,
                next,
                i,
                bar: b,
                half: i > 0,
                t: i * len,
                L: letterOf(s.name),
                B,
                e: s.energy,
                r: rng(hash(song.seed, part.seed, s.i, b, i)),
                c,
                part,
                song,
                st,
                last: final,
              };
              const o = (t, d, m, v, ex) => notes.push({ t: t0 + t, d, m: Math.round(m), v, ...ex });
              if (mine(s) && !final) playLine(x, o, part.line);
              else if (final && ["riff", "chug", "slam", "wall", "power"].includes(part.role)) {
                if (i === 0) stroke({ ...x, len: len * cs.length * 2 }, o, 0, len * cs.length * 1.6, 0, "p", 1.05);
              } else if (final && !BASS[part.role] && !PAD[part.role]) {
                if (i === 0) {
                  const v = EXTRA[part.role] ? lead(ch, clamp(CENTRE[part.inst] ?? 70, c.lo + 11, c.hi - 6), 1) : voice(x);
                  v.forEach((m, k) => o(k * 0.05, len * cs.length * 1.6, fit(m, c), vel(x, 0.7)));
                }
              } // one last chord, left to ring
              else if (final && BASS[part.role]) {
                if (i === 0) o(0, len * cs.length * 1.4, BASS.low(x), vel(x, 0.85));
              } else fn(x, o);
            });
          }
        }
      }
      const h = rng(hash(song.seed, part.seed, "feel")),
        late = c.kit ? 0 : 0.008;
      if (part.oct && !c.kit) for (const n of notes) n.m = fit(n.m + part.oct * 12, c);
      parts[part.id] = notes
        .filter(n => n.t < beats + 0.01)
        .map(n => ({
          ...n,
          t: Math.max(0, swing(Math.max(0, n.t)) + (n.t > 0.05 ? ((h() - 0.5) * 0.02 * song.bpm) / 90 + late : 0)),
        }))
        .sort((a, b) => a.t - b.t);
    }
    return { beats, bar: B, sections: base, parts };
  }
  // Beats to seconds; tracks that end get a gentle slowing over the last two bars.
  function clock(song, beats) {
    const spb = 60 / song.bpm,
      B = barBeats(song),
      from = song.loop ? Infinity : beats - 2 * B,
      k = 0.16 / (2 * B);
    const at = b => spb * (b <= from ? b : b + k * (b - from) ** 2);
    return {
      at,
      total: at(beats),
      back: t => {
        let lo = 0,
          hi = beats + 16;
        for (let i = 0; i < 30; i++) {
          const m = (lo + hi) / 2;
          at(m) < t ? (lo = m) : (hi = m);
        }
        return lo;
      },
    };
  }

  // ---- understanding a typed request without help
  const WORDS = {
    style: {
      fingerpicked: "fingerpick finger-pick fingerstyle folk guitar tokkel",
      sologuitar: "solo guitar|lone guitar|just a guitar|only guitar|one guitar|alleen gitaar",
      quietpiano: "quiet piano|soft piano|felt piano|sad piano|piano ballad|solo piano|only piano|rustige piano",
      folk: "campfire folk strum kampvuur country bluegrass",
      lullaby: "lullaby|music box|music-box|sleep|slaapliedje|baby",
      waltz: "waltz wals 3/4",
      latebar: "bar|late night|smoky|noir|lounge|jazz ballad|kroeg|cafe|closing time",
      swing: "swing|bebop|jazz|jazz trio|upbeat jazz|big band",
      bossa: "bossa|samba|latin|elevator|elevator music",
      blues: "blues bluesy",
      saloon: "saloon|ragtime|honky|honky tonk|honky-tonk|western bar",
      tango: "tango",
      lofi: "lofi lo-fi|chill beat|study beat|hip hop|hiphop",
      rock: "rock|slow rock",
      drivingrock: "fast rock|driving rock|driving",
      ...ROCK.WORDS,
      postrock: "post-rock|post rock|slow build|building up|crescendo",
      soul: "soul|rnb|r&b|gospel",
      funk: "funk funky groove",
      dub: "reggae dub ska",
      strings: "strings|orchestral|slow strings|adagio|strijkers|mournful|funeral",
      bigfilm: "epic|cinematic|film|trailer|heroic|boss|big orchestra|orchestra",
      ambient: "ambient|drifting|drift|space|floating|empty space|void|stillness|ruimte|zweven",
      stealth: "stealth sneak sneaking sneaky heist sluipen infiltrat tiptoe",
      dread: "horror|creepy|dread|scary|something is wrong|unsettling|uneasy|ominous|eng|griezelig",
      chase: "chase combat fight action battle pursuit achtervolging gevecht escape",
      minimal: "minimal|minimalist|patterns|repeating|clockwork|machinery|factory|working|work|routine",
      frontier: "western|frontier|desert|wasteland|cowboy|woestijn|dusty|road|wide open",
      market: "market bazaar markt crowded trader merchant shop",
      thumbpiano: "kalimba|thumb piano|mbira",
      chapel: "church chapel hymn organ kerk sacred",
      parlour: "baroque|renaissance|classical|klassiek|chamber music|court|harpsichord",
      jig: "jig|shanty|tavern|sea shanty|celtic|irish dance|pirate",
      march: "march|military|parade|mars|brass band",
    },
    mood: {
      lonely: "lonely alone lonesome eenzaam isolated empty nobody",
      tired: "tired weary worn exhausted moe decay decaying fading mundane slow decay",
      sad: "sad melancholy melancholic sorrow grief droevig verdrietig mournful",
      calm: "calm quiet peaceful gentle rustig soft relaxing still kalm",
      warm: "warm cozy cosy gezellig home comfortable friendly",
      hopeful: "hopeful hope uplifting hoopvol optimistic bright",
      playful: "playful funny fun cheerful happy vrolijk silly quirky blij",
      romantic: "romantic love liefde tender",
      mysterious: "mysterious mystery strange mysterieus curious",
      eerie: "eerie creepy haunting haunted spooky griezelig",
      tense: "tense tension suspense spannend nervous",
      dark: "dark donker grim bleak gloomy",
      proud: "proud triumphant heroic victory epic trots",
      urgent: "urgent frantic panic intense energetic",
    },
    inst: {
      grand: "grand piano|concert piano|vleugel",
      upright: "piano|upright piano|old piano",
      parlour: "parlour piano|parlor piano|honky-tonk piano|saloon piano",
      harpsichord: "harpsichord klavecimbel",
      organ: "organ orgel",
      nylon: "classical guitar|nylon|spanish guitar|klassieke gitaar",
      steel: "guitar|acoustic guitar|gitaar|akoestische gitaar|steel guitar",
      clean: "electric guitar|clean guitar|elektrische gitaar",
      emily: "rock guitar|lead guitar",
      strumstick: "banjo strumstick mandolin ukulele dulcimer",
      ubass: "upright bass|double bass|contrabas|standup bass|acoustic bass",
      growl: "growling bass|growly bass|dirty bass|metal bass",
      ebass: "bass guitar|electric bass|basgitaar",
      cello: "cello cellos",
      viola: "viola altviool",
      violins: "violins strings strijkers",
      violin: "violin fiddle viool",
      pizz: "pizzicato|plucked strings",
      harp: "harp",
      dantranh: "zither koto",
      kalimba: "kalimba|thumb piano",
      flute: "flute fluit",
      clarinet: "clarinet klarinet",
      oboe: "oboe hobo",
      sax: "sax saxophone saxofoon",
      harmonica: "harmonica mondharmonica",
      recorder: "recorder blokfluit tin whistle",
      horn: "french horn|horn|hoorn",
      mutetrumpet: "muted trumpet",
      trumpet: "trumpet trompet",
      trombone: "trombone",
      vibes: "vibraphone vibes",
      marimba: "marimba xylophone",
      glock: "glockenspiel|music box|music-box|bells",
      chimes: "chimes|tubular bells|church bells",
      glasses: "wine glasses|glass",
      brushes: "brushes|brushed drums",
      kit: "drums|drum kit|drumstel",
      hand: "hand drums|percussion|shaker|bongos|congas|cajon",
      orch: "timpani|orchestral drums|big drums|gong",
      rock: "rock drums",
    },
  };
  const FAMWORDS = {
    Drums: "drums|drum|percussion|beat|beats",
    Keys: "piano|keys",
    Guitars: "guitar|guitars",
    Basses: "bass",
    Strings: "strings",
    Brass: "brass",
    Wind: "wind|woodwinds",
    "Bells and bars": "bells",
  };
  function understand(text) {
    const s =
        " " +
        text
          .toLowerCase()
          .replace(/[.,;:!?()"]/g, " ")
          .replace(/\s+/g, " ") +
        " ",
      want = {},
      has = w => new RegExp("(^|[^a-z])" + w.replace(/[-/\\^$*+?.()|[\]{}]/g, "\\$&") + "(?![a-z])").test(s);
    const terms = str =>
      str.includes("|")
        ? str.split("|").flatMap(p => (p.split(" ").length > 1 && /^[a-z-]+( [a-z0-9/&-]+)+$/.test(p) ? [p] : [p]))
        : str.split(" ");
    const score = tab => {
      let best = null;
      for (const [k, str] of Object.entries(tab)) {
        let n = 0;
        for (const w of terms(str)) if (has(w)) n += 1 + w.split(" ").length * 0.6 + w.length * 0.02;
        if (tab[k] === ROCK.WORDS[k]) n *= 1.6; // naming a kind of rock says more than naming a guitar
        if (n && (!best || n > best.n)) best = { k, n };
      }
      return best?.k;
    };
    const no = [];
    const cleaned = s.replace(/(?:\bno|\bwithout(?: any)?|\bzonder|\bgeen) ([a-z-]+)/g, (m, w) => {
      for (const [f, str] of Object.entries(FAMWORDS)) if (str.split("|").includes(w)) no.push(f);
      for (const [k, str] of Object.entries(WORDS.inst)) if (terms(str).includes(w) && !no.length) no.push(k);
      return " ";
    });
    if (no.length) want.no = no;
    want.style = score(WORDS.style);
    // loud guitars without the name of a style
    if (
      /\b(heavy|loud|big|distorted) guitars?\b/.test(cleaned)
        ? !STYLES[want.style]?.heavy
        : /\b(distort\w*|riffs?|vervorm\w*)\b/.test(cleaned) && [undefined, "rock", "drivingrock"].includes(want.style)
    )
      want.style = "hardrock";
    want.mood = score(WORDS.mood);
    const found = [];
    let rest = cleaned;
    const all = Object.entries(WORDS.inst)
      .flatMap(([k, str]) => terms(str).map(w => [w, k]))
      .sort((a, b) => b[0].length - a[0].length);
    for (const [w, k] of all) {
      const re = new RegExp("(^|[^a-z])" + w + "(?![a-z])");
      const m = re.exec(rest);
      if (m) {
        found.push([m.index, k]);
        rest = rest.replace(re, "$1" + " ".repeat(w.length));
      }
    }
    if (found.length) want.inst = [...new Set(found.sort((a, b) => a[0] - b[0]).map(f => f[1]))];
    if (
      want.inst &&
      /\b(only|just|solo|alone|alleen|nothing but)\b/.test(s) &&
      !(STYLES[want.style]?.heavy && !/\b(only|just|alone|alleen)\b/.test(s))
    )
      want.only = true;
    if (!want.style && want.inst) {
      const f = want.inst[0];
      want.style =
        {
          steel: "fingerpicked",
          nylon: "fingerpicked",
          clean: "sologuitar",
          emily: "rock",
          grand: "quietpiano",
          upright: "quietpiano",
          parlour: "quietpiano",
          organ: "chapel",
          violins: "strings",
          cello: "strings",
          viola: "strings",
          violin: "waltz",
          sax: "latebar",
          mutetrumpet: "latebar",
          harp: "parlour",
          harpsichord: "parlour",
          kalimba: "thumbpiano",
          harmonica: "frontier",
        }[f] || "quietpiano";
    }
    let m;
    if ((m = /(\d{2,3}) ?bpm/.exec(s))) want.bpm = clamp(+m[1], 40, 200);
    else if (/\b(very slow|heel langzaam)\b/.test(s)) want.speed = 0.78;
    else if (/\b(slow|slowly|slower|langzaam|langzamer|trage?)\b/.test(s)) want.speed = 0.88;
    else if (/\b(very fast|heel snel)\b/.test(s)) want.speed = 1.3;
    else if (/\b(fast|faster|quick|snel|sneller|upbeat)\b/.test(s)) want.speed = 1.15;
    if ((m = /\b([a-g])( sharp| flat|#|b)? (major|minor|majeur|mineur)\b/.exec(s))) {
      want.key = mod(PC[m[1].toUpperCase()] + (/#|sharp/.test(m[2] || "") ? 1 : /b|flat/.test(m[2] || "") ? -1 : 0), 12);
      want.mode = /^maj/.test(m[3]) ? "major" : "minor";
    } else if (/\bminor\b/.test(s)) want.mode = "minor";
    else if (/\bmajor\b/.test(s)) want.mode = "major";
    else if (/\bdorian\b/.test(s)) want.mode = "dorian";
    if ((m = /(\d+(?:[.,]\d+)?) ?(minutes?|mins?|minuten|minuut)\b/.exec(s)))
      want.seconds = parseFloat(m[1].replace(",", ".")) * 60;
    else if ((m = /(\d+) ?(seconds?|secs?|seconden|s)\b/.exec(s))) want.seconds = +m[1];
    if (/\b(loop|loops|looping|seamless|background|achtergrond)\b/.test(s)) want.loop = true;
    if (/\b(intense|loud|big|powerful|energetic|huge|hard)\b/.test(s)) want.energy = 0.8;
    else if (/\b(quiet|soft|subtle|sparse|gentle|minimal|bare|rustig|zacht)\b/.test(s)) want.energy = 0.25;
    if (/\b(3\/4|waltz|wals)\b/.test(s)) want.meter = 3;
    else if (/\b6\/8\b/.test(s)) want.meter = 6;
    else if (/\b5\/4\b/.test(s)) want.meter = 5;
    const VOX =
      "(?:sing|sings|singer|singers|singing|sung|vocals?|vocalists?|voices?|lyrics|whispering|humming|mumbling|zanger|zangers|zangeres|zang|zingt|zingen|gezongen|stem|stemmen|songtekst)";
    if (new RegExp("\\b(?:no|without|without any|without a|zonder|geen) " + VOX + "\\b|\\binstrumental\\b").test(s))
      want.sing = false;
    else if (new RegExp("\\b" + VOX + "\\b").test(s)) {
      const is = w => new RegExp("\\b(?:" + w + ")\\b").test(s);
      want.sing = {
        inst: is("choir|crowd|everyone|everybody|together|sing along|neighbours|neighbors|gang|koor|samen")
          ? "vcrowd"
          : is("rough|raspy|hoarse|gravelly|scream|screaming|screams|shout|shouting|rauw|hees|schreeuw\\w*")
            ? "vrough"
            : is("child|kid|young|small|kind")
              ? "vsmall"
              : is("woman|female|girl|high|bright|vrouw|hoge?")
                ? "vbright"
                : is("deep|low|bass singer|diepe?|lage?")
                  ? "vlow"
                  : is("worn|old|tired|oude?|moe")
                    ? "vworn"
                    : undefined,
        way: is("scream|screaming|screams|shout|shouting|shouted|angry|schreeuw\\w*")
          ? "shout"
          : is("hum|hums|humming|neuri\\w*")
            ? "hum"
            : is("whisper|whispers|whispering|whispered|hushed|soft|softly|fluister\\w*")
              ? "hush"
              : is("talking|spoken|half talking|mumble|mumbling|mumbled|pratend")
                ? "tale"
                : undefined,
      };
    }
    for (const k in want) if (want[k] === undefined) delete want[k];
    return want;
  }
  function fromText(text, cat, extra = {}) {
    const w = { ...understand(text), ...extra, prompt: text };
    if (!w.bpm && w.speed) {
      const S = STYLES[w.style] || STYLES.quietpiano;
      w.bpm = Math.round(((S.bpm[0] + S.bpm[1]) / 2) * w.speed * (MOODS[w.mood] ? (1 + MOODS[w.mood].tempo) / 2 : 1));
    }
    const song = plan(w, cat);
    if (cat) PLAYERS.direct(song, text, cat, api);
    if (w.sing && cat) addSinger(song, cat, { ...w.sing, lyrics: extra.lyrics });
    const lead = song.parts.find(p => p.role === "melody" && p.fx.amp);
    if (/\bsolos?\b/i.test(text) && lead && !song.parts.some(p => p.role === "solo")) lead.role = "solo";
    return song;
  }

  // Checks a song plan that came from outside (Claude, a file) and repairs what it can. Throws when there is no usable music in it.
  function clean(raw, cat, old) {
    if (!raw || typeof raw !== "object") throw Error("That isn't a track.");
    const num = (x, a, b, d) => (Number.isFinite(+x) && x !== null && x !== "" ? clamp(+x, a, b) : d),
      keyNo = k => (typeof k === "string" ? parseChord(k)?.root : Number.isInteger(k) ? mod(k, 12) : undefined);
    const style = STYLES[raw.style] ? raw.style : old?.style || "quietpiano",
      S = STYLES[style],
      seed = num(raw.seed, 0, 2 ** 32, Math.floor(Math.random() * 1e9)),
      r = rng(seed);
    const mode = MODES[raw.mode]
        ? raw.mode
        : { aeolian: "minor", ionian: "major", "harmonic minor": "harmonic" }[raw.mode] || "minor",
      meter = [3, 4, 5, 6].includes(+raw.meter) ? +raw.meter : S.meter || 4,
      key = keyNo(raw.key) ?? 0;
    const song = {
      v: 1,
      title: String(raw.title || "Untitled").slice(0, 80),
      prompt: String(raw.prompt || "").slice(0, 2000),
      style,
      mood: MOODS[raw.mood] ? raw.mood : "",
      key,
      mode,
      bpm: Math.round(num(raw.bpm, 40, 200, 80)),
      meter,
      swing: num(raw.swing, 0.5, 0.7, S.swing || 0.5),
      loop: !!raw.loop,
      seed,
      sections: [],
      parts: [],
      themes: {},
      room: num(raw.room, 0, 1, S.room ?? 0.35),
      warm: num(raw.warm, 0, 1, S.warm ?? 0.15),
      wear: num(raw.wear, 0, 1, S.wear ?? 0),
      loud: num(raw.loud, 0, 1, S.loud ?? 0),
    };
    if (typeof raw.lyrics === "string" && raw.lyrics.trim()) song.lyrics = raw.lyrics.slice(0, 4000);
    if (Number.isFinite(raw.riff)) song.riff = Math.abs(Math.round(raw.riff));
    for (const s of (Array.isArray(raw.sections) ? raw.sections : []).slice(0, 24)) {
      const list = (Array.isArray(s.chords) ? s.chords : String(s.chords || "").split(/\s*\|\s*|\s+(?![^_]*_)/))
        .map(b =>
          String(b)
            .trim()
            .split(/[_\s]+/)
            .filter(q => parseChord(q))
            .slice(0, 4)
            .map(q => chordName(parseChord(q)))
            .join("_"),
        )
        .filter(Boolean);
      if (!list.length) continue;
      const bars = Math.round(num(s.bars, 1, 32, list.length));
      const sec = {
        name: String(s.name || "Verse").slice(0, 24),
        bars,
        energy: num(s.energy, 0.05, 1, 0.5),
        chords: Array.from({ length: bars }, (_, i) => list[i % list.length]),
      };
      if (s.on && typeof s.on === "object")
        sec.on = Object.fromEntries(
          Object.entries(s.on)
            .filter(([, v]) => typeof v === "boolean")
            .slice(0, 16),
        );
      song.sections.push(sec);
    }
    if (!song.sections.length) throw Error("The answer had no chords in it.");
    for (const [i, p] of (Array.isArray(raw.parts) ? raw.parts : []).slice(0, 10).entries()) {
      const c = cat[p.inst];
      if (!c) continue;
      const role = c.voice
          ? ROLES[p.role]?.[1] === "v"
            ? p.role
            : "sing"
          : c.kit
            ? GROOVES[p.role]
              ? p.role
              : grooveFor(style)
            : ROLES[p.role] && ROLES[p.role][1] !== "v"
              ? p.role
              : DEFROLE[c.fam],
        q = mkPart(
          {
            inst: p.inst,
            role,
            from: num(p.from, 0, 1, 0),
            vol: num(p.vol, 0, 1, 0.6),
            busy: num(p.busy, 0, 1, 0.45),
            pan: p.pan == null ? undefined : num(p.pan, -1, 1, 0),
            seed: p.seed == null ? undefined : num(p.seed, 0, 2 ** 32, 1),
            fx: p.fx,
            id: /^[\w-]{1,24}$/.test(p.id || "") ? p.id : undefined,
          },
          i,
          seed,
          0.45,
          cat,
        );
      q.mute = !!p.mute;
      q.solo = !!p.solo;
      if (Math.round(+p.oct) && !c.kit) q.oct = clamp(Math.round(+p.oct), -2, 2);
      if (c.voice) q.way = SINGER.WAYS[p.way] ? p.way : "full";
      const line = !c.kit && !c.voice && PLAYERS.cleanLine(p.line, barBeats(song)),
        beat = c.kit && PLAYERS.cleanBeat(p.beat, barBeats(song));
      if (line) q.line = line;
      if (beat) q.beat = beat;
      const where = PLAYERS.letters(p.in);
      if (where)
        for (const s of song.sections) {
          const L = letterOf(s.name);
          if (L) (s.on ??= {})[q.id] ??= where.includes(L);
        }
      song.parts.push(q);
    }
    if (!song.parts.length) throw Error("The answer had no instruments in it.");
    const B = barBeats(song);
    for (const L of ["A", "B", "C"]) {
      const th = raw.themes?.[L],
        list = Array.isArray(th) ? th : th?.notes;
      if (!Array.isArray(list)) continue;
      const notes = list
        .filter(n => Array.isArray(n) && n.length >= 3 && n.every(q => Number.isFinite(+q)))
        .map(n => [clamp(+n[0], 0, B * 8 - 0.25), clamp(+n[1], 0.2, 8), clamp(Math.round(+n[2]), -7, 14)])
        .filter((n, i, a) => a.findIndex(q => q[0] === n[0]) === i)
        .sort((a, b) => a[0] - b[0])
        .slice(0, 96);
      if (notes.length < 2) continue;
      const end = Math.max(...notes.map(n => n[0])),
        bars = end >= B * 4 ? 8 : end >= B * 2 ? 4 : 2;
      notes.forEach((n, i) => {
        const nx = notes[i + 1]?.[0] ?? bars * B;
        n[1] = Math.min(n[1], Math.max(0.2, nx - n[0]));
      });
      song.themes[L] = { bars, notes };
    }
    return song;
  }
  function setKey(song, key) {
    const by = mod(key - song.key, 12);
    if (by) {
      song.key = key;
      for (const s of song.sections) s.chords = s.chords.map(b => transposeBar(b, by));
    }
    return song;
  }

  const api = {
    NAMES,
    MODES,
    MODE_NAMES,
    STYLES,
    MOODS,
    ROLES,
    GROOVES,
    PROGS,
    CENTRE,
    plan,
    addSinger,
    fromText,
    understand,
    compose,
    clock,
    clean,
    setKey,
    parseChord,
    chordName,
    joins,
    barBeats,
    secsOf,
    mkPart,
    makeTheme,
    letterOf,
    grooveFor,
    DEFROLE,
    isMinor,
    hash,
    rng,
    fill,
  };
  if (typeof module !== "undefined") module.exports = api;
  else window.Composer = api;
}
