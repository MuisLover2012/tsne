// One player at a time: the effects a player can use, lines and beats written for them, and typed requests meant for just one instrument.
{
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x)),
    copy = x => JSON.parse(JSON.stringify(x));
  const AMPS = { crunch: "Crunch", dist: "Distortion", fuzz: "Fuzz", heavy: "High gain" };
  // name, what the slider does, typed words (English and Dutch), amount when only the word is given
  const FX = {
    drive: ["Drive", "How hard the amp is pushed"],
    tone: ["Tone", "Dark to bright"],
    wah: ["Wah", "A filter that opens and closes with the beat", "wah|wah-wah|wahwah|wah wah", 0.7],
    chorus: ["Chorus", "Watery and wide", "chorus effect|chorus pedal|chorusy|chorus|watery|underwater|shimmer|shimmering", 0.6],
    phaser: ["Phaser", "A slow swirl", "phaser|phase|swirl|swirly|swirling|flanger|psychedelic|jet", 0.6],
    trem: ["Tremolo", "The volume shakes in time", "tremolo|trembling|shaking|pulsing|flutter", 0.6],
    echo: ["Echo", "Repeats in time with the music", "echo|echoes|echoing|delay|repeats", 0.5],
    space: ["Space", "Further away, more room", "reverb|space|spacious|far away|distant|cathedral|hall|galm|ruimte|room", 0.6],
    octave: [
      "Octave down",
      "Adds the same note an octave lower",
      "octave down|octaver|sub octave|octave pedal|thicker|fatter|thick|fat",
      0.6,
    ],
    radio: [
      "Old radio",
      "Thin and broken, like a small speaker",
      "radio|telephone|megaphone|tinny|small speaker|walkie|broken speaker|lo-fi|lofi",
      0.6,
    ],
  };
  const SOUNDS = {
    clean: ["Clean", {}],
    crunch: ["Crunch", { amp: "crunch", drive: 0.5, tone: 0.5 }],
    dist: ["Distortion", { amp: "dist", drive: 0.55, tone: 0.5 }],
    fuzz: ["Fuzz", { amp: "fuzz", drive: 0.6, tone: 0.45 }],
    heavy: ["High gain", { amp: "heavy", drive: 0.6, tone: 0.55 }],
  };
  function cleanFx(raw) {
    if (!raw || typeof raw !== "object") return {};
    const out = {},
      amp = { distortion: "dist", overdrive: "crunch", highgain: "heavy", metal: "heavy" }[raw.amp] || raw.amp;
    if (AMPS[amp]) {
      out.amp = amp;
      for (const k of ["drive", "tone"]) out[k] = Number.isFinite(+raw[k]) && raw[k] != null ? clamp(+raw[k], 0, 1) : 0.5;
    }
    for (const k in FX) if (FX[k][2] && +raw[k] > 0.01) out[k] = clamp(+raw[k], 0, 1);
    if (raw.double) out.double = true;
    return out;
  }
  // A line written for one player: [[beat, length, half steps above the chord or key, how], ...]
  function cleanLine(raw, B) {
    if (!raw || !Array.isArray(raw.notes)) return;
    const notes = raw.notes
      .filter(n => Array.isArray(n) && n.length >= 3 && n.slice(0, 3).every(q => q !== null && Number.isFinite(+q)))
      .map(n => [
        clamp(+n[0], 0, B * 8 - 0.05),
        clamp(+n[1], 0.05, B * 4),
        clamp(Math.round(+n[2]), -24, 36),
        String(n[3] || "").replace(/[^pmbc]/g, ""),
      ])
      .sort((a, b) => a[0] - b[0])
      .slice(0, 160);
    if (!notes.length) return;
    const need = Math.floor(notes.at(-1)[0] / B) + 1,
      ask = Math.round(+raw.bars) || need;
    return {
      bars: clamp(Math.max(ask, need), 1, 8),
      follow: raw.follow === "key" ? "key" : "chord",
      in: letters(raw.in),
      notes,
    };
  }
  const PIECES = [
    "kick",
    "snare",
    "rim",
    "hat",
    "hatopen",
    "hatfoot",
    "ride",
    "crash",
    "tomhi",
    "tomlo",
    "clap",
    "slap",
    "cajon",
    "stir",
  ];
  function cleanBeat(raw, B) {
    if (!raw || typeof raw !== "object") return;
    const steps = B * 4,
      out = {};
    for (const p of PIECES) {
      const s = typeof raw[p] === "string" ? raw[p].replace(/[^Xxo-]/g, "").slice(0, steps * 4) : "";
      if (/[Xxo]/.test(s)) out[p] = s.padEnd(Math.ceil(s.length / steps) * steps, "-");
    }
    return Object.keys(out).length ? { ...out, in: letters(raw.in) } : undefined;
  }
  const letters = s => {
    const l = [
      ...new Set(
        String(s || "")
          .toUpperCase()
          .match(/[ABC]/g) || [],
      ),
    ]
      .sort()
      .join("");
    return l === "ABC" ? "" : l;
  };

  // ---- typed requests, understood without help
  const re = w =>
    new RegExp(
      "(?:^|[^a-z])(?:" +
        w
          .split("|")
          .sort((a, b) => b.length - a.length)
          .join("|") +
        ")(?![a-z])",
    );
  const NO = "(?:no|without|without any|remove the|remove|take off the|take off|drop the|turn off the|turn off|zonder|geen)",
    LESS = "(?:less|a little less|not so much|too much|minder)",
    MORE = "(?:more|extra|a lot of|lots of|loads of|heavy|full|max|very|super|really|way more|meer|veel)",
    BIT = "(?:a bit of|a little|a little bit of|a touch of|slight|slightly|subtle|some|light|a bit|beetje|een beetje)";
  // How much of a thing the words ask for: 0 none, or a new amount based on what is there now.
  function amount(s, words, now, plain) {
    const list = words
        .split("|")
        .sort((a, b) => b.length - a.length)
        .join("|"),
      find = pre => new RegExp("(?:^|[^a-z])" + pre + " (?:of the |of |the |any )?(?:" + list + ")(?![a-z])").test(s);
    if (!re(words).test(s)) return null;
    if (find(NO)) return 0;
    if (find(LESS)) return Math.max(0, (now || plain) - 0.3);
    if (find(BIT)) return now ? Math.min(1, now + 0.15) : plain * 0.5;
    if (find(MORE)) return Math.min(1, Math.max((now || 0) + 0.3, 0.8));
    return Math.max(now || 0, plain);
  }
  const PLAY = [
    ["chug", "chug|chugs|chugging|palm mute|palm-mute|palm muted|palm-muted|palm muting|muted"],
    ["riff", "riff|riffs|riffing"],
    ["wall", "ringing chords|big chords|wall of sound|let ring|long power chords|held power chords"],
    ["power", "power chords|power chord|fifths"],
    ["slam", "loose chords|sloppy|slam|slamming|bashing"],
    ["octaves", "octaves"],
    ["shred", "tremolo picking|fast picking|shred|shredding"],
    ["solo", "solo|soloing|guitar solo|wail|wailing"],
    ["pick", "fingerpick|fingerpicking|finger picking|picking|tokkel"],
    ["strum", "strum|strums|strumming"],
    ["arp", "arpeggio|arpeggios|rolling|single notes|one note at a time"],
    ["pad", "hold|held|long notes|pad|background|achtergrond"],
    ["sparse", "sparse|only a few notes|few notes"],
    ["stabs", "stabs|accents|short hits"],
    ["melody", "melody|tune|lead line|the lead|melodie"],
    ["counter", "answer|answers|counter melody|countermelody"],
  ];
  const BASSPLAY = [
    ["riffbass", "riff|follow the riff|follow the guitar|follows the guitar|with the guitar"],
    ["walk", "walk|walking"],
    ["groove", "groove|groovy|funky|bouncy"],
    ["drive", "drive|driving|eighths|eighth notes|fast|steady|pumping"],
    ["root", "long notes|hold|held|slow|simple|root notes"],
    ["drone", "drone|one note"],
    ["two", "two-step|country"],
  ];
  const VOICEPLAY = [
    ["oohs", "ooh|oohs|aah|aahs|backing|background|achtergrond|choir pad"],
    ["harmony", "harmony|harmonies|second voice|tweede stem"],
    ["sing", "sing the words|lyrics|words|lead|songtekst"],
  ];
  const WAY = [
    ["shout", "shout|shouts|shouting|shouted|scream|screams|screaming|yell|yelling|angry|angrier|schreeuw|schreeuwen|boos"],
    ["hush", "whisper|whispers|whispering|whispered|hushed|softly|breathy|intimate|fluister|fluisteren|fluisterend"],
    ["hum", "hum|hums|humming|mouth closed|neurie|neurien"],
    ["tale", "talk|talks|talking|spoken|speaking|speak|mumble|mumbling|half talking|storyteller|praten|pratend"],
    ["lilt", "playful|light|lilting|cheerful|happy|vrolijk|speels"],
    ["full", "full voice|full|normal|belt|belting|powerful|strong|krachtig"],
  ];
  const BEATPLAY = [
    ["metal", "double kick|double bass|metal|blast"],
    ["punk", "punk|fast beat"],
    ["sludge", "crushing|sludge|doom|slow and heavy"],
    ["grunge", "grunge|loose"],
    ["stomp", "stomp|stomping|toms"],
    ["machine", "machine|industrial|robot|robotic|four on the floor"],
    ["stoner", "desert|rolling|stoner"],
    ["hard", "hard rock|hard|big rock|heavy|harder"],
    ["half", "half time|half-time|slower|laid back"],
    ["shuffle", "shuffle"],
    ["swing", "swing|jazz|jazzy"],
    ["brush", "brushes|brushed"],
    ["funk", "funk|funky"],
    ["train", "train"],
    ["march", "march|marching|military"],
    ["heart", "heartbeat"],
    ["lofi", "lazy|lofi|lo-fi"],
    ["soft", "soft|gentle|quiet beat|simple"],
    ["rock", "rock"],
  ];
  const WHEN = [
    ["B", "chorus|choruses|refrein|refreinen|loud parts|loud part"],
    ["A", "verse|verses|couplet|coupletten|quiet parts|quiet part"],
    ["C", "bridge|bridges|middle|brug"],
  ];
  // Changes one player from typed words. Edits the song it is given; returns what it understood, for example ["fuzz", "louder"].
  function tweak(song, id, text, cat, C) {
    const p = song.parts.find(q => q.id === id),
      did = [];
    if (!p) return did;
    let s =
      " " +
      text
        .toLowerCase()
        .replace(/[.,;:!?()"]/g, " ")
        .replace(/\s+/g, " ") +
      " ";
    // where it plays first, because "chorus" is also an effect
    const spots = WHEN.filter(
      ([, w]) =>
        new RegExp("(?:in|during|for|until|till|from|tijdens|bij) (?:the |de |het |every |each )?(?:" + w + ")(?![a-z])").test(
          s,
        ) || new RegExp("(?:only|just|alleen) (?:the )?(?:" + w + ")(?![a-z])").test(s),
    );
    if (spots.length) {
      const say = spots.map(q => q[0]).join(""),
        not = /(?:not|silent|quiet|out|stop|stops|except|no|niet|leave it out) (?:playing )?(?:in|during|for|tijdens) /.test(s);
      for (const sec of song.sections) {
        const L = C.letterOf(sec.name);
        if (L) (sec.on ??= {})[id] = say.includes(L) !== not;
      }
      did.push(not ? "sits out there" : "plays only there");
      for (const [, w] of spots)
        s = s.replace(
          new RegExp(
            "(?:in|during|for|until|till|from|tijdens|bij|only|just|alleen) (?:the |de |het |every |each )?(?:" +
              w +
              ")(?![a-z])",
            "g",
          ),
          " ",
        );
    } else if (/(?:whole|entire|all the time|everywhere|the whole song|throughout|from the start|overal)/.test(s)) {
      for (const sec of song.sections) (sec.on ??= {})[id] = true;
      did.push("plays all the way through");
    }
    const c = cat[p.inst],
      fx = (p.fx = { ...p.fx }),
      was = fx.amp;
    // another instrument
    const want = C.understand(s).inst?.filter(i => i !== p.inst && !c.voice && !!cat[i]?.kit === !!c.kit);
    if (
      want?.length &&
      /(?:replace|swap|change|switch|make it|use|turn|instead|become|play it on|vervang|verander|maak)/.test(s)
    ) {
      p.inst = want[0];
      did.push(cat[p.inst].name.toLowerCase());
    }
    if (c.voice) {
      const way = WAY.find(([, w]) => re(w).test(s));
      if (way) {
        p.way = way[0];
        did.push(
          {
            shout: "shouting",
            hush: "hushed",
            hum: "humming",
            tale: "half talking",
            lilt: "light and playful",
            full: "full voice",
          }[way[0]],
        );
        s = s.replace(re(way[1]), " ");
      }
      const who = [["vcrowd", "crowd|choir|everyone|everybody|neighbours|koor"], ["vrough", "rough|raspy|hoarse|gravelly|rauw|hees"], ["vworn", "worn|old|tired|oud|moe"], ["vsmall", "child|kid|young|small"], ["vbright", "woman|female|bright|vrouw"], ["vlow", "deep|deeper|man|diep"]].find(([, w]) => re(w).test(s)); // prettier-ignore
      if (who && who[0] !== p.inst) {
        p.inst = who[0];
        did.push(cat[p.inst].name.toLowerCase());
        s = s.replace(re(who[1]), " ");
      }
    }
    // the amp
    const drive = (words, amp) => {
      const a = amount(s, words, was === amp || (was && amp === "dist") ? fx.drive : 0, 0.6);
      if (a == null) return false;
      if (a === 0) {
        for (const k of ["amp", "drive", "tone"]) delete fx[k];
        did.push("clean");
      } else {
        fx.amp = amp === "dist" && was && was !== "crunch" ? was : amp;
        fx.drive = c.kit ? a * 0.4 : a; // drums fall apart quickly
        fx.tone ??= 0.5;
        did.push(AMPS[fx.amp].toLowerCase());
      }
      return true;
    };
    drive("fuzz|fuzzy|fuzzed", "fuzz") ||
      drive("high gain|high-gain|metal sound|metal tone|brutal", "heavy") ||
      drive("crunch|crunchy|overdrive|overdriven|gritty|grit|bluesy", "crunch") ||
      drive(
        "distortion|distorted|distort|dirty|dirt|grungy|grunge|heavy|heavier|harder|rough|vervormd|vervorming|aggressive|angry|nasty",
        "dist",
      );
    if (re("clean|cleaner|acoustic sound|schoon").test(s) && !did.includes("clean")) {
      for (const k of ["amp", "drive", "tone", "radio"]) delete fx[k];
      did.push("clean");
    }
    for (const k in FX) {
      if (!FX[k][2]) continue;
      if (k === "trem" && /tremolo picking/.test(s)) continue;
      const a = amount(s, FX[k][2], fx[k], FX[k][3]);
      if (a == null) continue;
      if (a < 0.02) delete fx[k];
      else fx[k] = a;
      did.push(a < 0.02 ? "no " + FX[k][0].toLowerCase() : FX[k][0].toLowerCase());
    }
    if (/(?:dry|no effects|without effects|remove (?:all )?(?:the )?effects|geen effecten)/.test(s)) {
      p.fx = {};
      did.push("no effects");
    }
    const f = p.fx;
    if (re("brighter|bright|sharper|sharp|trebly|treble|helder").test(s)) {
      if (!f.amp) Object.assign(f, { amp: "crunch", drive: 0.1, tone: 0.6 });
      f.tone = Math.min(1, f.tone + 0.25);
      did.push("brighter");
    } else if (re("darker|dark|warmer|warm|duller|muffled|bassy|donker|donkerder").test(s)) {
      if (!f.amp) Object.assign(f, { amp: "crunch", drive: 0.1, tone: 0.4 });
      f.tone = Math.max(0, f.tone - 0.25);
      did.push("darker");
    }
    if (
      !c.kit &&
      re("double|doubled|double track|double tracked|double-tracked|wide|wider|both sides|two guitars|stereo|breed|breder").test(
        s,
      )
    ) {
      const no = new RegExp(NO + " (?:the )?(?:doubl|wide|stereo)").test(s) || /not (?:so )?(?:wide|doubled)/.test(s);
      if (no) delete f.double;
      else f.double = true;
      did.push(no ? "one take" : "doubled, left and right");
    }
    // how loud, how high, how busy
    const loud = /(?:much|way|a lot|veel) (?:louder|quieter|softer|harder|zachter)/.test(s) ? 0.3 : 0.15;
    if (re("louder|turn up|turn it up|more volume|in front|luider|harder zetten").test(s)) {
      p.vol = Math.min(1, p.vol + loud);
      p.mute = false;
      did.push("louder");
    } else if (
      re("quieter|softer|turn down|turn it down|less volume|less loud|not so loud|too loud|in the back|zachter").test(s)
    ) {
      p.vol = Math.max(0.08, p.vol - loud);
      did.push("quieter");
    }
    if (!c.kit && re("higher|octave up|an octave higher|hoger").test(s)) {
      p.oct = Math.min(2, (p.oct || 0) + 1);
      did.push("an octave higher");
    } else if (!c.kit && re("lower|octave lower|an octave lower|deeper|lager").test(s)) {
      p.oct = Math.max(-2, (p.oct || 0) - 1);
      did.push("an octave lower");
    }
    if (re("busier|busy|more notes|faster|drukker|more active|wilder|crazy|crazier").test(s)) {
      p.busy = Math.min(1, p.busy + 0.3);
      did.push("busier");
    } else if (re("simpler|simple|fewer notes|less notes|less busy|calmer|rustiger|minimal|slower").test(s)) {
      p.busy = Math.max(0, p.busy - 0.3);
      did.push("simpler");
    }
    if (re("left|links").test(s)) ((p.pan = -0.6), did.push("to the left"));
    else if (re("right|rechts").test(s)) ((p.pan = 0.6), did.push("to the right"));
    else if (re("centre|center|midden").test(s)) ((p.pan = 0), did.push("in the centre"));
    // what it plays
    const now = cat[p.inst],
      table = now.voice ? VOICEPLAY : now.kit ? BEATPLAY : now.fam === "Basses" ? BASSPLAY : PLAY,
      hit = table.find(([, w]) => re(w).test(s) && !new RegExp(NO + " (?:" + w + ")(?![a-z])").test(s));
    if (hit && hit[0] !== p.role && !(now.kit && hit[0] === "soft" && did.includes("simpler"))) {
      p.role = hit[0];
      delete p.line;
      delete p.beat;
      if (
        ["riff", "chug", "solo", "slam"].includes(hit[0]) &&
        ["emily", "clean", "estac"].includes(p.inst) &&
        !p.fx.amp &&
        !did.includes("clean")
      ) {
        Object.assign(p.fx, SOUNDS.dist[1]); // these only make sense through an amp
        did.push("distortion");
      }
      did.push((C.ROLES[hit[0]]?.[0] || C.GROOVES[hit[0]]).toLowerCase());
    }
    if (
      re("different|another|new idea|something else|again|change it up|new|anders|opnieuw|nieuw|nieuwe").test(s) &&
      !did.length
    ) {
      p.seed = Math.floor(Math.random() * 1e9);
      delete p.line;
      delete p.beat;
      if (p.role === "melody") song.themes = {};
      did.push("a new idea");
    }
    return [...new Set(did)];
  }
  // Words for one family of instruments inside a request for the whole track: "fuzzy bass, wah on the guitar".
  const WHO = [
    ["Guitars", "guitar|guitars|gitaar|gitaren"],
    ["Basses", "bass|bas"],
    ["Singers", "singer|singers|vocals|vocal|vocalist|voice|voices|zanger|zang|stem"],
    ["Drums", "drums|drum|drummer|beat|drumstel"],
    ["Keys", "piano|organ|keys|orgel"],
    ["Strings", "strings|violin|violins|cello|viola|strijkers|viool"],
    ["Brass", "trumpet|trombone|horn|brass|trompet"],
    ["Wind", "flute|sax|saxophone|clarinet|harmonica|fluit"],
  ];
  function direct(song, text, cat, C) {
    const did = [];
    for (const bit of text.toLowerCase().split(/[,.;\n]|\band\b|\bwith\b|\bbut\b|\ben\b|\bmet\b|\bmaar\b/)) {
      const who = WHO.filter(([, w]) => re(w).test(" " + bit + " "));
      if (who.length !== 1) continue;
      const rest = bit.replace(re(who[0][1]), " "),
        list = song.parts.filter(p => cat[p.inst].fam === who[0][0]),
        solo = /\b(lead|solo)\b/.test(bit),
        lead = list.filter(p => ["solo", "melody"].includes(p.role)),
        aim = solo && lead.length ? lead : list;
      if (solo && lead.length && !/\b(effect|echo|wah|fuzz|louder|quieter)/.test(bit)) continue;
      for (const p of aim) {
        const role = p.role,
          got = tweak(song, p.id, rest, cat, C);
        if (aim.length > 1 && got.length) p.role = role; // several guitars keep their own jobs
        did.push(...got);
      }
    }
    return [...new Set(did)];
  }

  const api = { AMPS, FX, SOUNDS, cleanFx, cleanLine, cleanBeat, letters, tweak, direct, copy };
  if (typeof module !== "undefined") module.exports = api;
  else window.Players = api;
}
