// The page: typed requests, the arrangement view, the controls, saving. Music lives in composer.js, sound in engine.js.
{
  const C = window.Composer,
    P = window.Players,
    V = window.Singer,
    $ = id => document.getElementById(id),
    E = new MusicEngine("samples/web/"),
    mk = (t, o = {}, ...kids) => {
      const e = Object.assign(document.createElement(t), o);
      e.append(...kids);
      return e;
    };
  let song = null,
    comp = null,
    clock = null,
    past = [],
    future = [],
    cat = null,
    choice = { style: "latebar", mood: "tired" },
    busy = 0,
    asks = 0,
    lib = [],
    db = null,
    user = null,
    open = null, // the player whose prompt and effects are showing
    told = {}; // what the last request to each player did
  const IDEAS = [
    "Grunge with a rough, tired singer",
    "One guitar and someone humming in the kitchen",
    "Punk with the neighbours singing along, shouting",
    "Hard rock with heavy distortion and a guitar solo",
    "Slow grunge, quiet verses and a loud chorus",
    "Fuzzy desert rock with wah on the guitar",
    "Unplugged grunge, tired and late at night",
    "Industrial fight music, loop",
    "Slow and crushing, like the hull is about to give",
    "A tired piano in an empty bar, long after closing",
    "One guitar by a cold window, slow and lonely",
    "Sneaking past guards, plucked strings, no drums, loop",
    "Drifting outside the hull, almost silent",
    "A crowded market, thumb piano and hand drums, loop",
    "Chase through narrow corridors, fast",
    "Slow strings for a goodbye",
    "Saloon piano on a worn-out tape",
    "Warm soul for a friend's kitchen",
    "Harmonica and guitar, wide open and dusty",
    "Something is wrong on this deck",
    "Lo-fi beat for fixing machines, loop",
  ];
  const SOURCES = {
    "sgossner/VCSL": "Versilian Community Sample Library",
    "sgossner/VSCO-2-CE": "VSCO 2 Community Edition",
    "freepats/spanish-classical-guitar": "FreePats Spanish Classical Guitar",
    "sfzinstruments/karoryfer.shinyguitar": "Shinyguitar, Karoryfer",
    "sfzinstruments/karoryfer.black-and-green-guitars": "Black And Green Guitars, Karoryfer",
    "sfzinstruments/karoryfer.emilyguitar": "Emilyguitar, Karoryfer",
    "sfzinstruments/karoryfer.growlybass": "Growlybass, Karoryfer",
    "sfzinstruments/karoryfer.meatbass": "Meatbass, Karoryfer",
    "sfzinstruments/karoryfer.black-and-blue-basses": "Black And Blue Basses, Karoryfer",
    "sfzinstruments/virtuosity_drums": "Virtuosity Drums",
    "sfzinstruments/karoryfer.swirly-drums": "Swirly Drums, Karoryfer",
    "sfzinstruments/karoryfer.big-rusty-drums": "Big Rusty Drums, Karoryfer",
  };
  const copy = x => JSON.parse(JSON.stringify(x)),
    pct = x => Math.round(x * 100) + "%",
    mmss = s => Math.floor(s / 60) + ":" + String(Math.round(s % 60)).padStart(2, "0");
  const say = (id, t) => {
    $(id).textContent = t;
  };

  // ---- changing the song: every change goes through edit(), so undo always works
  function edit(fn, how = {}) {
    const next = copy(song);
    fn(next);
    set(next, how);
  }
  function set(next, how = {}) {
    if (song && !how.quiet) {
      past.push(JSON.stringify(song));
      if (past.length > 80) past.shift();
      future = [];
    }
    const at = E.pos(),
      was = clock;
    song = next;
    comp = C.compose(song, cat);
    clock = C.clock(song, comp.beats);
    sung = lines();
    show();
    remember();
    if (at != null) {
      if (how.mixOnly) {
        E.mix(song);
        E.live.song = song;
      } else start(how.restart ? 0 : clock.at(Math.min(was.back(at), comp.beats - 0.1)));
    }
  }
  const back = (from, to) => {
    if (!from.length) return;
    to.push(JSON.stringify(song));
    set(JSON.parse(from.pop()), { quiet: 1 });
  };
  const remember = () => {
    try {
      localStorage.setItem("mm-song", JSON.stringify(song));
    } catch {}
  };

  // ---- playing
  let startNo = 0;
  async function start(from = 0) {
    const no = ++startNo,
      s = song,
      n = comp,
      c = clock;
    E.stop();
    icon(true);
    try {
      await ready(n, s);
      if (no !== startNo) return;
      E.play(n, s, c, Math.min(from, c.total - 0.05), () => icon(false));
      E.setVolume((+$("volume").value) ** 1.5);
    } catch (e) {
      if (no === startNo) icon(false);
      say("how", e.message || "The instruments didn't load. Try again.");
    }
  }
  function halt() {
    startNo++;
    E.stop();
    icon(false);
    $("load").hidden = true;
  }
  let playing = false;
  const icon = on => {
    playing = on;
    $("playicon").setAttribute("d", on ? "M6 5h4v14H6zM14 5h4v14h-4z" : "M7 4l13 8-13 8z");
    $("play").setAttribute("aria-label", on ? "Stop" : "Play");
  };
  async function ready(n, s) {
    const box = $("load"),
      t = setTimeout(() => {
        box.hidden = false;
      }, 150);
    try {
      await E.prepare(n, s, p => {
        box.firstElementChild.style.width = pct(p);
        box.lastElementChild.textContent = "Bringing in the instruments: " + pct(p);
      });
    } finally {
      clearTimeout(t);
      box.hidden = true;
    }
  }
  function frame() {
    const h = $("head");
    if (h && clock) {
      const t = E.pos(),
        strip = document.querySelector(".strip");
      if (strip) {
        h.style.visibility = t == null ? "hidden" : "";
        follow(t);
        if (t != null) h.style.transform = `translateX(${(clock.back(t) / comp.beats) * strip.clientWidth}px)`;
      }
    }
    requestAnimationFrame(frame);
  }

  // ---- the words that are being sung, lighting up one by one
  let sung = [],
    shown = "";
  const singer = s => s?.parts.find(p => cat[p.inst].voice);
  function lines() {
    const p = song.parts.find(q => q.role === "sing" && cat[q.inst].voice),
      out = new Map();
    for (const n of (p && comp.parts[p.id]) || []) {
      if (n.words) out.set(n.ph, { words: n.words, at: [], t: clock.at(n.t) });
      const l = out.get(n.ph);
      if (!l) continue;
      l.at[n.w] ??= clock.at(n.t);
      l.end = clock.at(n.t + n.d);
    }
    return [...out.values()];
  }
  function follow(t) {
    const box = $("nowsung"),
      l = t == null ? null : (sung.findLast(q => q.t - 0.6 <= t && t < q.end + 0.8) ?? null),
      n = l ? l.at.filter(a => a <= t + 0.03).length : 0,
      key = l ? l.t + ":" + n : "";
    if (key === shown) return;
    shown = key;
    box.replaceChildren(
      ...(l ? [mk("b", { textContent: l.words.slice(0, n).join(" ") }), (n ? " " : "") + l.words.slice(n).join(" ")] : []),
    );
  }

  // ---- the arrangement view
  const opts = (list, on) => list.map(([v, t]) => mk("option", { value: v, textContent: t, selected: v === String(on) }));
  function instSelect(on) {
    const s = mk("select"),
      fams = {};
    for (const [k, c] of Object.entries(cat)) (fams[c.fam] ??= []).push([k, c.name]);
    for (const [f, l] of Object.entries(fams)) s.append(mk("optgroup", { label: f }, ...opts(l, on)));
    return s;
  }
  const FAMROLE = { h: "Chords", b: "Bass", p: "Background", m: "Tune", v: "Singing" };
  function roleSelect(p) {
    const s = mk("select", { className: "role" });
    if (cat[p.inst].kit) s.append(...opts(Object.entries(C.GROOVES), p.role));
    else
      for (const [f, label] of Object.entries(FAMROLE).filter(([k]) => (k === "v") === !!cat[p.inst].voice))
        s.append(
          mk(
            "optgroup",
            { label },
            ...opts(
              Object.entries(C.ROLES)
                .filter(r => r[1][1] === f)
                .map(([k, r]) => [k, r[0]]),
              p.role,
            ),
          ),
        );
    return s;
  }
  const ICON = {
    dice: '<svg viewBox="0 0 24 24"><path d="M4 12a8 8 0 0 1 14-5l2 2M20 4v5h-5M20 12a8 8 0 0 1-14 5l-2-2M4 20v-5h5"/></svg>',
    bin: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  };
  function show() {
    $("title").value = song.title;
    const total = (comp.beats * 60) / song.bpm;
    say(
      "facts",
      `${C.STYLES[song.style].name}${song.mood ? ", " + C.MOODS[song.mood].name.toLowerCase() : ""}. ${C.NAMES[song.key]} ${C.MODE_NAMES[song.mode]}, ${song.bpm} beats a minute, ${mmss(total)}${song.loop ? ", loops" : ""}.`,
    );
    $("undo").disabled = !past.length;
    $("redo").disabled = !future.length;
    const root = $("tracks"),
      focus = document.activeElement?.dataset?.f,
      ruler = mk("div", { className: "lane ruler" }, mk("span"), mk("div", { className: "cells" }));
    song.sections.forEach((s, i) => {
      const b = mk(
        "button",
        { textContent: s.name, title: s.chords.join("  ").replace(/_/g, " ") },
        mk("small", { textContent: s.chords.slice(0, 4).join(" ").replace(/_/g, " ") }),
      );
      b.style.flex = s.bars + " 1 0";
      b.onclick = () => {
        start(clock.at(comp.sections[i].t0));
      };
      ruler.lastChild.append(b);
    });
    root.replaceChildren(ruler);
    for (const p of song.parts) {
      const inst = instSelect(p.inst),
        role = roleSelect(p),
        name = cat[p.inst].name,
        mute = mk("button", { textContent: "Off", title: "Silence " + name }),
        solo = mk("button", { textContent: "Solo", title: "Hear only " + name }),
        dice = mk("button", { className: "dice", title: "Another idea for " + name, innerHTML: ICON.dice }),
        bin = mk("button", { className: "bin", title: "Take out " + name, innerHTML: ICON.bin }),
        more = mk("button", { textContent: "Prompt", title: "Tell " + name + " what to do, and set its effects" }),
        vol = mk("input", { type: "range", min: 0, max: 1, step: 0.01, value: p.vol });
      inst.setAttribute("aria-label", "Instrument");
      role.setAttribute("aria-label", "What " + name + " plays");
      vol.setAttribute("aria-label", "Volume of " + name);
      for (const b of [mute, solo, dice, bin, more]) b.setAttribute("aria-label", b.title);
      mute.setAttribute("aria-pressed", p.mute);
      solo.setAttribute("aria-pressed", p.solo);
      more.className = "more";
      more.setAttribute("aria-expanded", open === p.id);
      more.onclick = () => {
        open = open === p.id ? null : p.id;
        show();
        if (open) $("say-" + p.id)?.focus();
      };
      [inst, role, mute, solo, dice, vol, more].forEach((e, i) => (e.dataset.f = p.id + i));
      const me = s => s.parts.find(q => q.id === p.id);
      inst.onchange = () =>
        edit(s => {
          const q = me(s),
            was = cat[q.inst],
            now = cat[inst.value];
          q.inst = inst.value;
          delete q[now.kit ? "line" : "beat"];
          if (now.kit && !was.kit) q.role = C.grooveFor(s.style);
          else if ((was.kit && !now.kit) || !!was.voice !== !!now.voice) q.role = C.DEFROLE[now.fam];
          if (now.voice) {
            q.way ??= "full";
            s.lyrics ||= V.words(Math.random);
          }
        });
      role.onchange = () =>
        edit(s => {
          me(s).role = role.value;
          delete me(s).line;
          delete me(s).beat;
        });
      mute.onclick = () =>
        edit(
          s => {
            me(s).mute = !p.mute;
          },
          { mixOnly: 1 },
        );
      solo.onclick = () =>
        edit(
          s => {
            me(s).solo = !p.solo;
          },
          { mixOnly: 1 },
        );
      vol.oninput = () => {
        p.vol = +vol.value;
        E.mix(song);
      };
      vol.onchange = () => {
        const v = +vol.value;
        p.vol = v0;
        edit(
          s => {
            me(s).vol = v;
          },
          { mixOnly: 1 },
        );
      };
      const v0 = p.vol;
      dice.onclick = () =>
        edit(s => {
          const q = me(s);
          q.seed = Math.floor(Math.random() * 1e9);
          delete q.line;
          delete q.beat;
          if (["riff", "riffbass"].includes(q.role)) s.riff = Math.floor(Math.random() * 60);
          if (["melody", "sing"].includes(q.role)) s.themes = {};
        });
      bin.onclick = () =>
        edit(s => {
          s.parts = s.parts.filter(q => q.id !== p.id);
        });
      bin.disabled = song.parts.length < 2;
      inst.className = "inst";
      mute.className = "mute";
      solo.className = "solo";
      const cells = mk("div", { className: "cells" });
      song.sections.forEach((s, i) => {
        const on = C.joins(p, s),
          b = mk("button", { title: `${name} in ${s.name}: ${on ? "playing" : "silent"}` });
        b.setAttribute("aria-label", b.title);
        b.setAttribute("aria-pressed", on);
        b.dataset.f = p.id + "c" + i;
        b.style.flex = s.bars + " 1 0";
        b.onclick = () =>
          edit(q => {
            (q.sections[i].on ??= {})[p.id] = !on;
          });
        cells.append(b);
      });
      const cv = mk("canvas"),
        lane = mk(
          "div",
          { className: "lane" + (p.mute || (song.parts.some(q => q.solo) && !p.solo) ? " off" : "") },
          mk("div", { className: "who" }, inst, mute, solo, role, dice, bin),
          mk("div", { className: "strip" }, cells, cv),
        );
      const has = effectNames(p);
      lane.firstChild.append(vol, more);
      if (has) lane.firstChild.append(mk("p", { className: "has", textContent: has }));
      vol.className = "pvol";
      root.append(lane);
      if (open === p.id) root.append(panel(p, me));
      cv.player = p;
    }
    root.append(mk("div", { id: "head" }));
    const vox = !!singer(song);
    $("words").hidden = $("nowsung").hidden = !vox;
    $("addsinger").hidden = vox;
    if (document.activeElement !== $("lyrics")) $("lyrics").value = song.lyrics || "";
    if (focus) root.querySelector(`[data-f="${focus}"]`)?.focus({ preventScroll: true });
    draw();
    controls();
  }
  const effectNames = p =>
    [
      p.line || p.beat ? "Own part" : "",
      p.fx.amp ? P.AMPS[p.fx.amp] : "",
      ...Object.keys(P.FX)
        .filter(k => P.FX[k][2] && p.fx[k])
        .map(k => P.FX[k][0]),
      p.fx.double ? "Two takes" : "",
    ]
      .filter(Boolean)
      .join(", ");
  const QUICK = {
    Guitars: ["More distortion", "Palm-muted riff", "Add wah", "Play a solo", "Only in the chorus", "Clean with chorus"],
    Basses: ["Fuzz", "Follow the guitar riff", "Long notes", "Louder", "Clean"],
    Singers: [
      "Shouting",
      "Hushed",
      "Humming",
      "Half talking",
      "Everyone sings along",
      "Only oohs in the background",
      "Distorted",
    ],
    Drums: ["Double kick", "Half time", "Stomping toms", "Simpler", "Dirty", "Not in the verse"],
    other: ["Louder", "Add echo", "Old radio", "Distorted", "Only a few notes", "Only in the chorus"],
  };
  // Everything about one player: a request in words, quick requests, the amp and the effects.
  function panel(p, me) {
    const c = cat[p.inst],
      name = c.name.toLowerCase(),
      field = mk("input", {
        id: "say-" + p.id,
        maxLength: 500,
        autocomplete: "off",
        placeholder: c.voice
          ? "Whisper the verses, like you just woke up"
          : c.kit
            ? "Slow, heavy beat with lots of toms"
            : "Dirty riff that only plays in the chorus",
      }),
      go = mk("button", { className: "key", textContent: "Change it", disabled: !!told[p.id]?.busy }),
      form = mk(
        "form",
        {},
        mk("label", { htmlFor: field.id, textContent: "What should the " + name + " do?" }),
        mk(
          "div",
          { className: "row" },
          field,
          go,
          mk("span", { className: "told", role: "status", textContent: told[p.id]?.text || "" }),
        ),
      ),
      fx = p.fx,
      change = f => edit(s => f(me(s)));
    field.dataset.f = p.id + "say";
    form.onsubmit = e => {
      e.preventDefault();
      askPlayer(p.id, field.value);
    };
    const quick = mk("div", { className: "chips" });
    for (const t of QUICK[c.fam] || QUICK.other)
      quick.append(mk("button", { type: "button", textContent: t, onclick: () => askPlayer(p.id, t, true) }));
    const ways = mk("div", { className: "chips amps", role: "group" });
    ways.setAttribute("aria-label", "Way of singing");
    if (c.voice)
      for (const [k, w] of Object.entries(V.WAYS)) {
        const b = mk("button", { type: "button", textContent: w.name, onclick: () => change(q => (q.way = k)) });
        b.dataset.f = p.id + "way" + k;
        b.setAttribute("aria-pressed", p.way === k);
        ways.append(b);
      }
    const amps = mk("div", { className: "chips amps", role: "group" });
    amps.setAttribute("aria-label", "Amp");
    for (const [k, [label, sound]] of Object.entries(P.SOUNDS)) {
      const b = mk("button", { type: "button", textContent: label });
      b.dataset.f = p.id + "amp" + k;
      b.setAttribute("aria-pressed", (fx.amp || "clean") === k);
      b.onclick = () =>
        change(q => {
          const { amp, drive, tone, ...rest } = q.fx;
          q.fx = { ...rest, ...sound, ...(amp && sound.amp ? { drive, tone } : {}) };
        });
      amps.append(b);
    }
    const knobs = mk("div", { className: "knobs" });
    for (const [k, [label, hint, words]] of Object.entries(P.FX)) {
      if ((!words && !fx.amp) || (k === "octave" && c.kit)) continue;
      const r = mk("input", { type: "range", min: 0, max: 1, step: 0.05, value: fx[k] || 0 }),
        o = mk("output", { textContent: fx[k] ? pct(fx[k]) : words ? "off" : "0%" });
      r.dataset.f = p.id + "fx" + k;
      r.oninput = () => {
        o.textContent = +r.value || !words ? pct(+r.value) : "off";
      };
      r.onchange = () =>
        change(q => {
          if (+r.value || !words) q.fx[k] = +r.value;
          else delete q.fx[k];
        });
      knobs.append(mk("label", { title: hint }, label + " ", o, r));
    }
    const last = mk("div", { className: "row" });
    if (!c.kit) {
      const dbl = mk("input", { type: "checkbox", checked: !!fx.double }),
        oct = mk("select", {}, ...opts([["2", "Two octaves up"], ["1", "One octave up"], ["0", "As written"], ["-1", "One octave down"], ["-2", "Two octaves down"]], p.oct || 0)); // prettier-ignore
      dbl.dataset.f = p.id + "dbl";
      oct.dataset.f = p.id + "oct";
      dbl.onchange = () =>
        change(q => {
          if (dbl.checked) q.fx.double = true;
          else delete q.fx.double;
        });
      oct.onchange = () =>
        change(q => {
          q.oct = +oct.value;
        });
      last.append(
        mk("label", { className: "tick" }, dbl, " Two takes, left and right"),
        mk("label", { className: "oct" }, "Height ", oct),
      );
    }
    if (p.line || p.beat) {
      const b = mk("button", { type: "button", className: "ghost", textContent: "Drop its own part" });
      b.onclick = () =>
        change(q => {
          delete q.line;
          delete q.beat;
        });
      last.append(b);
    }
    const box = mk(
      "div",
      { className: "panel" },
      form,
      quick,
      ...(c.voice ? [mk("h4", { textContent: "Way of singing" }), ways] : []),
      mk("h4", { textContent: "Amp" }),
      amps,
      mk("h4", { textContent: "Effects" }),
      knobs,
      last,
    );
    return box;
  }
  function draw() {
    const dpr = Math.min(2, devicePixelRatio || 1);
    for (const cv of document.querySelectorAll(".strip canvas")) {
      const w = cv.clientWidth,
        h = cv.clientHeight,
        notes = comp.parts[cv.player.id] || [],
        c = cat[cv.player.inst];
      if (!w) continue;
      cv.width = w * dpr;
      cv.height = h * dpr;
      const g = cv.getContext("2d");
      g.scale(dpr, dpr);
      const x = t => (t / comp.beats) * w;
      const tune = ["melody", "counter", "double", "solo", "sing", "harmony", "oohs"].includes(cv.player.role),
        rows = c.kit ? Object.keys(c.p) : null;
      let lo = Infinity,
        hi = -Infinity;
      if (!rows) {
        for (const n of notes) {
          lo = Math.min(lo, n.m);
          hi = Math.max(hi, n.m);
        }
        if (hi - lo < 14) {
          const m = (hi + lo) / 2;
          lo = m - 7;
          hi = m + 7;
        }
      }
      for (const n of notes) {
        g.globalAlpha = 0.35 + n.v * 0.65;
        g.fillStyle = tune ? "#ff6b78" : "#f6efe2";
        const y = rows
          ? 8 + ((rows.length - 1 - rows.indexOf(n.p)) / Math.max(1, rows.length - 1)) * (h - 18)
          : 6 + ((hi - n.m) / (hi - lo)) * (h - 15);
        g.fillRect(x(n.t), y, rows ? 2 : Math.max(1.6, x(Math.min(n.d, comp.beats - n.t)) - 0.6), 3);
      }
    }
  }

  // ---- the controls below
  const SET = [
    ["bpm", v => v + " a minute"],
    ["swing", v => (v <= 0.505 ? "straight" : v < 0.58 ? "a little" : v < 0.64 ? "swung" : "heavy")],
    ["room", pct],
    ["warm", pct],
    ["wear", pct],
  ];
  const edge = s => /intro|opening|ending|outro/i.test(s.name); // sections that only make sense once
  function controls() {
    for (const [k, f] of SET) {
      $("s-" + k).value = song[k];
      say("o-" + k, f(+song[k]));
    }
    $("s-key").value = song.key;
    $("s-mode").value = song.mode;
    $("s-meter").value = song.meter;
    $("s-loop").checked = song.loop;
    say("looper", song.loop ? "Stop looping" : "Make it loop");
    $("join").hidden = !song.loop;
    $("trim").hidden = !song.loop || !song.sections.some(q => edge(q)) || song.sections.every(q => edge(q));
    const box = $("sections");
    if (
      box.contains(document.activeElement) &&
      document.activeElement.tagName === "INPUT" &&
      box.childElementCount === song.sections.length
    )
      return;
    box.replaceChildren(
      ...song.sections.map((s, i) => {
        const f = (label, el) => mk("label", {}, label, el),
          name = mk("input", { value: s.name, maxLength: 24 }),
          bars = mk("input", { type: "number", min: 1, max: 32, value: s.bars }),
          ch = mk("input", { value: s.chords.join(" "), spellcheck: false }),
          en = mk("input", { type: "range", min: 0.05, max: 1, step: 0.01, value: s.energy }),
          up = mk("button", { className: "ghost", textContent: "Earlier", disabled: !i }),
          dup = mk("button", { className: "ghost", textContent: "Repeat" }),
          del = mk("button", { className: "ghost", textContent: "Remove", disabled: song.sections.length < 2 });
        name.onchange = () =>
          edit(q => {
            q.sections[i].name = name.value.trim() || "Verse";
          });
        bars.onchange = () =>
          edit(q => {
            const z = q.sections[i],
              n = Math.min(32, Math.max(1, Math.round(+bars.value) || z.bars)),
              o = z.chords;
            z.bars = n;
            z.chords = Array.from({ length: n }, (_, k) => o[k % o.length]);
          });
        ch.onchange = () => {
          const l = ch.value
              .trim()
              .split(/[\s|]+/)
              .filter(Boolean),
            ok =
              l.length && l.length <= 32 && l.every(b => b.split("_").every(q => C.parseChord(q[0]?.toUpperCase() + q.slice(1))));
          ch.classList.toggle("wrong", !ok);
          if (ok)
            edit(q => {
              const z = q.sections[i],
                c = l.map(b =>
                  b
                    .split("_")
                    .slice(0, 4)
                    .map(k => C.chordName(C.parseChord(k[0].toUpperCase() + k.slice(1))))
                    .join("_"),
                );
              z.chords = c.length < z.bars ? Array.from({ length: z.bars }, (_, k) => c[k % c.length]) : c;
              z.bars = z.chords.length;
            });
        };
        en.onchange = () =>
          edit(q => {
            q.sections[i].energy = +en.value;
          });
        up.onclick = () =>
          edit(q => {
            q.sections.splice(i - 1, 0, q.sections.splice(i, 1)[0]);
          });
        dup.onclick = () =>
          edit(q => {
            q.sections.splice(i + 1, 0, copy(q.sections[i]));
          });
        del.onclick = () =>
          edit(q => {
            q.sections.splice(i, 1);
          });
        return mk(
          "div",
          { className: "sec" },
          f("Name", name),
          f("Bars", bars),
          f("Chords", ch),
          f("Energy", en),
          mk("div", { className: "row" }, up, dup, del),
        );
      }),
    );
  }
  function choices() {
    const groups = {};
    for (const [k, s] of Object.entries(C.STYLES)) (groups[s.group] ??= []).push([k, s.name]);
    $("styles").replaceChildren(
      ...Object.entries(groups).map(([g, l]) =>
        mk(
          "div",
          {},
          mk("h3", { textContent: g }),
          ...l.map(([k, n]) => {
            const b = mk("button", { textContent: n });
            b.setAttribute("aria-pressed", choice.style === k);
            b.onclick = () => {
              choice.style = k;
              choices();
              build();
            };
            return b;
          }),
        ),
      ),
    );
    $("moods").replaceChildren(
      ...[["", "Any"], ...Object.entries(C.MOODS).map(([k, m]) => [k, m.name])].map(([k, n]) => {
        const b = mk("button", { textContent: n });
        b.setAttribute("aria-pressed", (choice.mood || "") === k);
        b.onclick = () => {
          choice.mood = k;
          choices();
          build();
        };
        return b;
      }),
    );
  }
  function build() {
    const w = {
        style: choice.style,
        mood: choice.mood || undefined,
        seconds: +$("w-length").value,
        energy: +$("w-energy").value,
        loop: $("w-loop").checked,
      },
      i = $("w-inst").value;
    let s = C.plan(w, cat);
    if (i) {
      const m = s.parts.find(p => p.role === "melody");
      if (m) m.inst = i;
      else s.parts.push(C.mkPart({ inst: i, role: "melody", from: 0.2, vol: 0.7 }, 5, s.seed, 0.4, cat));
    }
    if ($("w-sing").checked) C.addSinger(s, cat);
    say("how", "");
    asks++;
    idle();
    set(s);
    start(0);
  }

  // ---- asking for music in words. Claude writes the plan when it can; the built-in composer does it otherwise
  function brief(text, now) {
    const inst = Object.entries(cat)
      .filter(([, c]) => !c.voice)
      .map(([k, c]) => `${k} (${c.name}${c.kit ? ", drums" : ""})`)
      .join(", ");
    return `You are a skilled composer and arranger writing music for a computer game called Drift. Its world is people living quiet, ordinary lives far from anywhere, while everything slowly wears out. The request below decides the music; only lean on that world when the request leaves room.
A program plays your plan with real recorded instruments. Answer with one JSON object and nothing else.

REQUEST: ${JSON.stringify(text)}
${now ? "CHANGE THIS EXISTING TRACK. Keep everything the request does not ask to change, including part ids, chords and themes:\n" + JSON.stringify(now) + "\n" : ""}
FORMAT
{"title": short plain title, "style": closest of [${Object.keys(C.STYLES).join(", ")}], "mood": one of [${Object.keys(C.MOODS).join(", ")}], "key": 0-11 (0=C), "mode": one of [${Object.keys(C.MODES).join(", ")}], "bpm": 40-200, "meter": 3|4|5|6 (6 means 6/8, three quarter notes a bar), "swing": 0.5 straight to 0.67 heavy, "loop": true only if asked for a loop or background music that repeats, "room": 0-1 echo, "warm": 0-1 darker tone, "wear": 0-1 wobbly old tape,
"sections": [{"name": "Intro|Verse|Chorus|Bridge|Ending", "bars": 2-16, "energy": 0.05-1, "chords": ["Am9","Fmaj7","C/E","Dm7_G7"]}],
"parts": [{"inst": id, "role": id, "from": 0-1, "vol": 0-1, "busy": 0-1, "fx": {...}, "in": "B", "line": {...}, "beat": {...}}],
"loud": 0 normal, 0.8 for rock and metal,
"lyrics": only with a singer, the words,
"themes": {"A": [[beat, length, step], ...], "B": [...], "C": [...]}}

RULES
- chords: one string per bar, as absolute chord names; join two chords in one bar with _. Allowed endings: m 7 maj7 m7 6 m6 9 maj9 m9 add9 madd9 sus2 sus4 7sus4 13 7b9 7#9 dim dim7 m7b5 aug 5, with /bass if wanted. If chords are fewer than bars they repeat.
- instruments: ${inst}.
- roles: ${Object.entries(C.ROLES)
      .filter(([, r]) => r[1] !== "v")
      .map(([k, r]) => k + " (" + r[0].toLowerCase() + ")")
      .join(", ")}. Drums use instead: ${Object.keys(C.GROOVES).join(", ")}.
${FXTEXT}
${SINGTEXT}
- Hard rock, grunge, metal, punk: use emily for electric guitars and ${"rock"} for drums, keep section energy 0.5-1, use power chords (C5, Eb5) for the low guitars, and give guitars an amp. One riff guitar (role riff or a line you write, dist/fuzz/heavy, double true), one lead, a bass (role riffbass follows the same built-in riff; if you write your own riff, give the bass the same line) and a drum beat of the same style. Grunge: clean guitar with chorus in the verse (in "AC"), distorted in the chorus (in "B").
- A part plays in a section when section energy >= its "from". Use that so players join and leave. 2 to 6 parts. Exactly one part has role melody unless the request wants no tune or has a riff, solo or singer instead. A solo piano or guitar needs two parts with the same instrument: one backing, one melody. vol: tune about 0.6-0.9, backing 0.5-0.75, held background 0.3-0.5, drums 0.45-0.65.
- themes are the tunes: A plays in verses, B in choruses, C in bridges. Times in quarter notes from the start of the theme; make each 4 bars (${"meter 4: beats 0-16, meter 3 or 6: 0-12, meter 5: 0-20"}). step counts scale steps from the key note (0 = key note, 2 = third, 4 = fifth, 7 = octave, negative = below); in blues mode the scale has six notes. Write a real melody: one clear short idea, repeated and answered, mostly small steps, a few leaps, breathing space, a high point, and long notes that belong to the chord of that moment. Match the rhythm to the tempo.
- Total length: ${/\d/.test(text) ? "what the request says, otherwise " : ""}about ${mmss(+$("w-length").value)} minutes. Seconds = bars x beats per bar x 60 / bpm.`;
  }
  const SINGTEXT = `- Singers: ${Object.entries(V.VOICES)
    .map(([k, v]) => `${k} (${v.name.toLowerCase()})`)
    .join(
      ", ",
    )}. Only when the request asks for singing, a voice, vocals or lyrics; otherwise leave them out. Their roles: sing (the words on the tune), harmony (same words a third higher), oohs (long background vowels). They also have "way": ${Object.entries(
    V.WAYS,
  )
    .map(([k, w]) => `${k} (${w.name.toLowerCase()})`)
    .join(
      ", ",
    )}. A singer takes the place of the role melody in every section with words; other tune instruments then only play where nobody sings.
- "lyrics": one string with a line break after every line and [Verse], [Chorus], [Bridge] above the parts. Second verses get their own [Verse]. The listener hears a dreamlike murmur with the vowels and rhythm of the words and reads the words along. For 8 bars write 4 lines of 5 to 9 syllables (slow songs) or up to 11 (fast ones). Plain, concrete, ordinary words with something unsaid under them; not clever, no big statements, few rhymes are fine. The people live on old ships far from anywhere and have never seen a planet: no sky, sun, rain, rivers, ground, roads, trees, birds or seasons.`;
  const FXTEXT = `- fx, all optional: "amp": crunch | dist | fuzz | heavy (leave out for a clean sound), with "drive" 0-1 and "tone" 0-1 (dark to bright); "double": true (two takes, left and right, for rhythm guitars); and 0-1 amounts for "wah", "chorus", "phaser", "trem", "echo", "space" (more room), "octave" (adds the octave below), "radio" (small broken speaker). Any instrument can have them, drums too. Use only what the request needs.
- "in": sections the part plays in, by letter: A verse, B chorus, C bridge, for example "AC". Leave out to play by energy.
- "line" (optional, not for drums): a part you write yourself instead of the role. {"bars": 1-4, "follow": "chord" (moves with the chords) or "key" (stays put), "in": letters or leave out for everywhere, "notes": [[beat, length, half steps above the low root, how], ...]}. how: "" single note, "p" power chord, "m" palm-muted note, "pm" palm-muted power chord, "c" the whole chord, "b" bent up into the note. Beats are quarter notes from the start of the line. Minor pentatonic is 0 3 5 7 10 12; -2 and 6 and 1 add dirt. Leave holes: a good riff is rhythm first.
- "beat" (optional, only for drums): your own pattern, 16 characters a bar in 4/4 (12 in 3/4 and 6/8, 20 in 5/4), 1-4 bars: {"kick": "X-----X-X-------", "snare": "----X-------X---", "hat": "x-x-x-x-x-x-x-x-"}. X loud, x normal, o soft, - silent. Pieces: kick snare rim hat hatopen ride crash tomhi tomlo.`;
  // The request to Claude for words only.
  function briefWords(about) {
    const parts = song.sections.map(s => `${s.name} (${s.bars} bars)`).join(", ");
    return `Write the words of a song for a computer game. Answer with one JSON object and nothing else: {"lyrics": "..."}.
ABOUT: ${about ? JSON.stringify(about) : "choose something small and ordinary"}
THE TRACK: "${song.title}", ${C.STYLES[song.style].name}${song.mood ? ", " + C.MOODS[song.mood].name.toLowerCase() : ""}, ${song.bpm} bpm. Its sections: ${parts}. Write one [Verse] for each verse, one [Chorus], and a [Bridge] only if there is one and singing suits it.
THE WORDS NOW, write different ones: ${JSON.stringify((song.lyrics || "").slice(0, 600))}
${SINGTEXT}`;
  }
  // The request to Claude for one player only.
  function briefPlayer(text, p) {
    const c = cat[p.inst],
      { seed, id, mute, solo, ...now } = p,
      table = c.kit ? Object.entries(C.GROOVES).map(([k, n]) => `${k} (${n.toLowerCase()})`) : Object.entries(C.ROLES).filter(([, r]) => (r[1] === "v") === !!c.voice).map(([k, r]) => `${k} (${r[0].toLowerCase()})`); // prettier-ignore
    return `You are a skilled ${c.kit ? "drummer" : "player and arranger"} in a band recording music for a computer game. A program plays the band with real recorded instruments. Change ONE player the way the request says, and keep everything it does not mention. Answer with one JSON object and nothing else.

THE TRACK: ${C.STYLES[song.style].name}, ${C.NAMES[song.key]} ${song.mode}, ${song.bpm} bpm, ${song.meter === 6 ? "6/8" : song.meter + "/4"}. Sections: ${song.sections.map(s => `${s.name} (energy ${s.energy.toFixed(2)}): ${s.chords.slice(0, 8).join(" ")}`).join("; ")}.
THE OTHERS: ${
      song.parts
        .filter(q => q.id !== p.id)
        .map(
          q =>
            `${cat[q.inst].name}, ${(C.ROLES[q.role]?.[0] || C.GROOVES[q.role]).toLowerCase()}${q.line ? ", line " + JSON.stringify(q.line.notes.slice(0, 40)) : ""}`,
        )
        .join("; ") || "nobody"
    }.
THIS PLAYER: ${c.name}, now ${JSON.stringify(now)}
REQUEST: ${JSON.stringify(text)}

FORMAT, leave out every field that stays the same: {"inst": id, "role": id, "vol": 0-1, "busy": 0-1, "from": 0-1 (joins at this section energy), "in": letters or "ABC" for everywhere, "oct": -2 to 2, "fx": {the full new set of effects}, ${c.voice ? '"way": way of singing, "lyrics": "the full new words, only if the request changes them", ' : ""}"line": {...} or null to drop it, "beat": {...} or null to drop it, "said": "what you changed, in at most eight simple words"}
- instruments: ${Object.entries(cat)
      .filter(([, q]) => !!q.kit === !!c.kit && !!q.voice === !!c.voice)
      .map(([k, q]) => `${k} (${q.name})`)
      .join(", ")}. Change it only if the request asks.
- roles: ${table.join(", ")}.
${FXTEXT}
${c.voice ? SINGTEXT + "\nThe words now:\n" + (song.lyrics || "none") + "\n" : ""}- If the request describes a rhythm, a riff or notes, write a line or beat. If a role already does it, use the role.`;
  }
  // Asks one player for something. Claude answers when it can; otherwise, and for the quick buttons, the words are read here.
  async function askPlayer(id, text, quick) {
    text = text.trim();
    if (!text || told[id]?.busy) return;
    const p = song.parts.find(q => q.id === id),
      tell = (t, busy) => {
        told[id] = { text: t, busy };
      };
    let next = null,
      said = "";
    if (sampler && !quick) {
      tell("Working on it…", true);
      show();
      const ac = new AbortController(),
        t = setTimeout(() => ac.abort(), 90000);
      try {
        const raw = await sampler.json(briefPlayer(text, p), { signal: ac.signal, cache: false });
        next = applyPlayer(id, raw);
        said = String(raw.said || "Changed.").slice(0, 90);
      } catch {
        next = null;
      } finally {
        clearTimeout(t);
      }
      if (!song.parts.some(q => q.id === id)) return;
    }
    if (!next) {
      next = copy(song);
      const did = P.tweak(next, id, text, cat, C);
      if (!did.length) {
        tell("I couldn't work that out. Try words like fuzz, riff, louder, only in the chorus.");
        show();
        return;
      }
      said = did.join(", ");
      said = said[0].toUpperCase() + said.slice(1) + ".";
    }
    tell(said);
    set(next);
    if (!playing) start(0);
  }
  // Puts Claude's answer for one player into a copy of the song, checked the same way as a whole track.
  function applyPlayer(id, raw) {
    if (!raw || typeof raw !== "object") throw Error("No answer.");
    const s = copy(song),
      p = s.parts.find(q => q.id === id),
      kit = cat[p.inst].kit;
    if (raw.inst && cat[raw.inst] && !!cat[raw.inst].kit === !!kit && !!cat[raw.inst].voice === !!cat[p.inst].voice)
      p.inst = raw.inst;
    for (const k of ["vol", "busy", "from", "oct"]) if (Number.isFinite(raw[k])) p[k] = raw[k];
    if (raw.role && raw.role !== p.role && (kit ? C.GROOVES : C.ROLES)[raw.role]) {
      p.role = raw.role;
      delete p.line;
      delete p.beat;
    }
    if (raw.fx && typeof raw.fx === "object") p.fx = raw.fx;
    if (V.WAYS[raw.way]) p.way = raw.way;
    if (cat[p.inst].voice && typeof raw.lyrics === "string" && raw.lyrics.trim()) s.lyrics = raw.lyrics;
    for (const k of ["line", "beat"])
      if (raw[k]) p[k] = raw[k];
      else if (raw[k] === null) delete p[k];
    if (typeof raw.in === "string") {
      for (const z of s.sections) if (z.on) delete z.on[id];
      p.in = raw.in;
      if (!P.letters(raw.in)) p.from = 0;
    }
    return C.clean(s, cat, song);
  }
  let sampler;
  const claude$ = window.claude?.use ? window.claude.use("sample").catch(() => null) : Promise.resolve(null);
  claude$.then(s => {
    sampler = s;
  });
  // Looping keeps the song as it is: only the slowing down and the last chord at the very end go, so the end runs into the start.
  const looping = on =>
    edit(s => {
      s.loop = on;
    });
  async function ask(text, change) {
    text = text.trim();
    if (!text) {
      $("prompt").focus();
      return;
    }
    // "make it loop" is a switch, not a rewrite: every note stays
    const plain =
      change &&
      text
        .toLowerCase()
        .replace(/[^a-z\s]/g, "")
        .trim();
    if (
      plain &&
      /^(please |can you |could you |maak |laat )*((make|let|have) )?((it|this|the|song|track|music|dit|het|nummer|liedje) )*(loop|loops|looping|loopen)( (it|this|the|song|track|music|perfectly|seamlessly|forever|please|without a gap|perfect))*$/.test(
        plain,
      )
    ) {
      asks++;
      idle();
      if (!song.loop) looping(true);
      say("how", "It loops now. Every section and player stayed the same.");
      $("prompt").value = "";
      return;
    }
    const no = ++asks;
    working(change ? "Reworking the track…" : "Writing the music…");
    let next = null,
      note = "";
    const slim = change
      ? (({ v, prompt, ...s }) => ({
          ...s,
          themes: Object.fromEntries(Object.entries(s.themes).map(([k, t]) => [k, t.notes])),
          parts: s.parts.map(({ seed, ...p }) => p),
        }))(copy(song))
      : null;
    if (sampler) {
      const ac = new AbortController(),
        t = setTimeout(() => ac.abort(), 120000);
      try {
        const raw = await sampler.json(brief(text, slim), { signal: ac.signal, cache: false });
        if (no !== asks) return;
        if (raw && change) {
          raw.seed ??= song.seed;
          for (const p of raw.parts || []) {
            const o = song.parts.find(q => q.id === p.id);
            if (o) p.seed = o.seed;
          }
        }
        next = C.clean({ ...raw, prompt: text }, cat, song);
        note = change ? "Changed." : "";
      } catch (e) {
        if (no !== asks) return;
        note =
          e?.code === "rate_limited"
            ? "Claude is busy, so the built-in composer made this one."
            : "The built-in composer made this one.";
      } finally {
        clearTimeout(t);
      }
    } else note = "The built-in composer made this one.";
    if (!next)
      next = change ? rework(text) : C.fromText(text, cat, C.understand(text).seconds ? {} : { seconds: +$("w-length").value });
    if (!next) {
      idle();
      say("how", "I couldn't work out what to change. Name an instrument, a speed, a mood or a key.");
      return;
    }
    idle();
    say("how", note);
    choice = { style: next.style, mood: next.mood };
    choices();
    set(next, { restart: 1 });
    start(0);
  }
  // Changes to the current track without Claude: speed, key, instruments, energy, length of the room.
  function rework(text) {
    const w = C.understand(text),
      s = copy(song);
    let hit = false;
    const did = () => {
      hit = true;
    };
    if (w.sing === false && singer(s) && s.parts.length > 1) {
      s.parts = s.parts.filter(p => !cat[p.inst].voice);
      return s;
    }
    if (w.sing && !singer(s)) {
      C.addSinger(s, cat, w.sing);
      return s;
    }
    // words about one kind of instrument, or about effects, change those players and leave the rest alone
    if (P.direct(s, text, cat, C).length) return s;
    if (/\b(more|less|add|no|without|remove|extra|meer|minder|geen)\b/i.test(text) && !w.inst && !w.no) {
      const got = s.parts
        .filter(p => cat[p.inst].fam === "Guitars")
        .flatMap(p => {
          const role = p.role,
            d = P.tweak(s, p.id, text, cat, C);
          p.role = role;
          return d;
        });
      if (got.length) return s;
    }
    if (w.style && w.style !== s.style && !w.inst) {
      const n = C.plan({ ...w, key: s.key, seconds: C.secsOf(s), loop: s.loop, title: s.title, prompt: text }, cat);
      return n;
    }
    if (w.bpm) {
      s.bpm = w.bpm;
      did();
    } else if (w.speed) {
      s.bpm = Math.round(Math.min(200, Math.max(40, s.bpm * w.speed)));
      did();
    }
    if (w.key != null) {
      C.setKey(s, w.key);
      did();
    }
    if (w.loop) {
      s.loop = true;
      did();
    }
    if (w.energy != null) {
      for (const q of s.sections) q.energy = Math.min(1, Math.max(0.05, q.energy + (w.energy > 0.5 ? 0.15 : -0.15)));
      did();
    }
    if (w.no) {
      const keep = s.parts.filter(p => !w.no.includes(p.inst) && !w.no.includes(cat[p.inst].fam));
      if (keep.length && keep.length < s.parts.length) {
        s.parts = keep;
        did();
      }
    }
    for (const i of w.inst || [])
      if (!s.parts.some(p => p.inst === i)) {
        const same = s.parts.find(p => cat[p.inst].fam === cat[i].fam);
        if (same) {
          const old = same.inst;
          s.parts.forEach(p => {
            if (p.inst === old) p.inst = i;
          });
        } else
          s.parts.push(
            C.mkPart(
              {
                inst: i,
                role: cat[i].kit
                  ? C.grooveFor(s.style)
                  : C.DEFROLE[cat[i].fam] === "melody" && s.parts.some(p => p.role === "melody")
                    ? "counter"
                    : C.DEFROLE[cat[i].fam],
                from: 0.3,
                vol: 0.55,
              },
              s.parts.length,
              s.seed,
              0.45,
              cat,
            ),
          );
        did();
      }
    if (w.mood && C.MOODS[w.mood]) {
      s.mood = w.mood;
      if (!w.speed && !w.bpm) s.bpm = Math.round(s.bpm * C.MOODS[w.mood].tempo);
      did();
    }
    return hit ? s : null;
  }
  const working = t => {
      busy = 1;
      say("how", t);
      $("make").disabled = $("change").disabled = true;
    },
    idle = () => {
      busy = 0;
      $("make").disabled = $("change").disabled = false;
    };

  // ---- saving
  let files;
  const dl$ = window.claude?.use ? window.claude.use("downloads").catch(() => null) : Promise.resolve(null);
  const local = !window.claude?.use;
  dl$.then(d => {
    files = d;
    if (!d && !local) say("saving", "Saving files works when you open this page while signed in to Claude.");
  });
  async function hand(name, blob) {
    if (files) return files.save({ filename: name, data: blob });
    if (local) {
      const a = mk("a", { href: URL.createObjectURL(blob), download: name });
      a.click();
      return;
    }
    throw Error("Saving files isn't available in this view.");
  }
  const slug = () =>
    song.title
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 50) || "track";
  let saveBusy = false;
  async function save(kind) {
    if (saveBusy) return;
    saveBusy = true;
    const s = copy(song),
      n = comp,
      c = clock,
      name = slug(),
      step = t => say("saving", t);
    for (const b of $("saves").querySelectorAll("button")) b.disabled = true;
    try {
      if (kind === "file") await hand(name + ".json", new Blob([JSON.stringify(s, null, 1)], { type: "application/json" }));
      else if (kind === "midi") await hand(name + ".mid", MusicEngine.midi(n, s, c, cat));
      else {
        step("Bringing in the instruments…");
        await ready(n, s);
        await new Promise(r => setTimeout(r, 30));
        if (kind === "stems") {
          const out = [];
          for (const [i, p] of s.parts.entries()) {
            step(`Recording player ${i + 1} of ${s.parts.length}…`);
            out.push([
              `${i + 1}-${cat[p.inst].name.toLowerCase().replace(/[^a-z]+/g, "-")}.wav`,
              MusicEngine.wav(await E.render(n, s, c, { stem: p.id })),
            ]);
          }
          await hand(name + "-players.zip", await MusicEngine.zip(out));
        } else {
          step("Recording…");
          const r = await E.render(n, s, c);
          await hand(
            name + (s.loop ? "-loop" : "") + "." + kind,
            kind === "wav" ? MusicEngine.wav(r) : await mp3(r, p => step("Making the MP3: " + pct(p))),
          );
        }
      }
      step("Saved.");
    } catch (e) {
      step(
        /declin|cancel|denied/i.test((e?.code || "") + (e?.message || ""))
          ? "Not saved."
          : "That didn't save. " + (e?.message || "Try again."),
      );
    } finally {
      saveBusy = false;
      for (const b of $("saves").querySelectorAll("button")) b.disabled = false;
    }
  }
  let lame;
  const loadLame = () =>
    (lame ??= new Promise((ok, no) => {
      const s = mk("script", { src: "lame.min.js" });
      s.onload = () => ok(window.lamejs);
      s.onerror = () => {
        lame = null;
        no(Error("The MP3 maker didn't load. WAV still works."));
      };
      document.head.append(s);
    }));
  async function mp3({ rate, ch }, tell) {
    const L = await loadLame(),
      enc = new L.Mp3Encoder(2, rate, 192),
      n = ch[0].length,
      out = [],
      i16 = (c, a, b) => {
        const o = new Int16Array(b - a);
        for (let i = a; i < b; i++) o[i - a] = Math.max(-32768, Math.min(32767, c[i] * 32767));
        return o;
      };
    for (let i = 0, k = 0; i < n; i += 1152, k++) {
      const e = Math.min(n, i + 1152),
        d = enc.encodeBuffer(i16(ch[0], i, e), i16(ch[1], i, e));
      if (d.length) out.push(d);
      if (k % 200 === 0) {
        tell(i / n);
        await new Promise(r => setTimeout(r));
      }
    }
    const d = enc.flush();
    if (d.length) out.push(d);
    return new Blob(out, { type: "audio/mpeg" });
  }

  // ---- my tracks: kept with the page, so they follow the person to other devices
  function library() {
    $("library").replaceChildren(
      ...lib.map(r => {
        const open = mk("button", { className: "ghost", textContent: "Open" }),
          del = mk("button", { className: "ghost", textContent: "Delete" });
        open.onclick = () => {
          try {
            const s = C.clean(JSON.parse(r.song), cat);
            halt();
            set(s);
            choice = { style: s.style, mood: s.mood };
            choices();
            scrollTo({ top: 0, behavior: "smooth" });
          } catch (e) {
            say("kept", e.message);
          }
        };
        let sure = false;
        del.onclick = async () => {
          if (!sure) {
            sure = true;
            del.textContent = "Really delete?";
            setTimeout(() => {
              sure = false;
              del.textContent = "Delete";
            }, 4000);
            return;
          }
          try {
            if (db) await db.doc("tracks/" + r.id).delete();
            lib = lib.filter(q => q.id !== r.id);
            if (!db) localStorage.setItem("mm-lib", JSON.stringify(lib));
            library();
          } catch {
            say("kept", "That didn't delete. Try again.");
          }
        };
        return mk(
          "div",
          {},
          mk("b", { textContent: r.title }),
          mk("span", { textContent: new Date(r.at).toLocaleDateString() }),
          open,
          del,
        );
      }),
    );
  }
  async function keep() {
    const r = {
      id: "t" + Date.now().toString(36) + Math.floor(Math.random() * 1e4).toString(36),
      title: song.title,
      at: Date.now(),
      song: JSON.stringify(song),
    };
    try {
      if (db) await db.doc("tracks/" + r.id).set({ title: r.title, at: r.at, song: r.song });
      if (!lib.some(q => q.id === r.id)) lib = [r, ...lib];
      if (!db) localStorage.setItem("mm-lib", JSON.stringify(lib));
      library();
      say("kept", "Kept.");
    } catch {
      say("kept", "That didn't save. You can still save a track file.");
    }
  }
  (window.claude?.use ? window.claude.use("db").catch(() => null) : Promise.resolve(null)).then(d => {
    db = d;
    if (!d) {
      try {
        lib = JSON.parse(localStorage.getItem("mm-lib")) || [];
      } catch {}
      if (cat) library();
      return;
    }
    d.collection("tracks").onSnapshot(
      q => {
        lib = q.docs
          .map(x => ({ id: x.id, ...x.data() }))
          .filter(x => typeof x.song === "string")
          .map(x => ({ ...x, title: String(x.title), at: +x.at || 0 }))
          .sort((a, b) => b.at - a.at);
        if (cat) library();
      },
      () => say("kept", "My tracks didn't load."),
    );
  });

  // ---- start
  async function boot(saved) {
    try {
      cat = await E.load();
    } catch (e) {
      say("facts", "The instruments didn't load. Reload the page to try again.");
      return;
    }
    $("s-key").append(
      ...opts(
        C.NAMES.map((n, i) => [String(i), n]),
        0,
      ),
    );
    $("s-mode").append(
      ...opts(
        Object.entries(C.MODE_NAMES).map(([k, n]) => [k, n[0].toUpperCase() + n.slice(1)]),
        "",
      ),
    );
    const li = instSelect("");
    $("w-inst").append(
      mk("option", { value: "", textContent: "Let the style decide", selected: true }),
      ...[...li.children].filter(g => g.label !== "Drums"),
    );
    $("w-inst").value = "";
    $("ideas").append(
      ...IDEAS.map(t => {
        const b = mk("button", { type: "button", textContent: t });
        b.onclick = () => {
          if (busy) return;
          $("prompt").value = t;
          ask(t);
        };
        return b;
      }),
    );
    const by = {};
    for (const c of Object.values(cat)) for (const s of [].concat(c.src)) (by[s] ??= []).push(c.name);
    $("sources").append(
      ...Object.entries(by).map(([r, l]) =>
        mk(
          "tr",
          {},
          mk("td", {}, mk("a", { href: "https://github.com/" + r, textContent: SOURCES[r] || r })),
          mk("td", { textContent: l.join(", ") }),
        ),
      ),
    );
    let first = null;
    const tryClean = x => {
      try {
        return x ? C.clean(typeof x === "string" ? JSON.parse(x) : x, cat) : null;
      } catch {
        return null;
      }
    };
    let st = null;
    try {
      st = localStorage.getItem("mm-song");
    } catch {}
    first =
      tryClean(saved?.song) ||
      tryClean(st) ||
      C.plan({ style: "latebar", mood: "tired", seed: 4417, title: "Last round", inst: ["upright"] }, cat);
    if (saved?.prompt) $("prompt").value = saved.prompt;
    choice = { style: first.style, mood: first.mood };
    choices();
    outs();
    set(first, { quiet: 1 });
    library();
    frame();
  }
  const outs = () => {
    say("o-length", mmss(+$("w-length").value));
    const e = +$("w-energy").value;
    say("o-energy", e < 0.3 ? "low" : e < 0.65 ? "medium" : "high");
  };
  $("w-length").oninput = $("w-energy").oninput = outs;
  $("build").onclick = build;
  $("ask").onsubmit = e => {
    e.preventDefault();
    if (!busy) ask($("prompt").value);
  };
  $("change").onclick = () => ask($("prompt").value, true);
  $("prompt").onkeydown = e => {
    if (e.key === "Enter" && !e.shiftKey && !e.isComposing) {
      e.preventDefault();
      $("ask").requestSubmit();
    }
  };
  $("play").onclick = () => (playing ? halt() : start(0));
  $("volume").oninput = () => E.setVolume((+$("volume").value) ** 1.5);
  $("undo").onclick = () => back(past, future);
  $("redo").onclick = () => back(future, past);
  $("title").onchange = () =>
    edit(
      s => {
        s.title = $("title").value.trim() || "Untitled";
      },
      { mixOnly: 1 },
    );
  $("addpart").onclick = () =>
    edit(s => {
      const pool = ["cello", "flute", "vibes", "harp", "steel", "horn", "ubass", "brushes", "clarinet", "glock"].filter(
          i => !s.parts.some(p => p.inst === i),
        ),
        i = pool[0] || "grand",
        c = cat[i];
      s.parts.push(
        C.mkPart(
          {
            inst: i,
            role: c.kit ? C.grooveFor(s.style) : C.DEFROLE[c.fam] === "melody" ? "counter" : C.DEFROLE[c.fam],
            from: 0,
            vol: 0.5,
          },
          s.parts.length,
          s.seed + s.parts.length,
          0.45,
          cat,
        ),
      );
    });
  $("addsinger").onclick = () => {
    edit(s => C.addSinger(s, cat));
    if (!playing) start(0);
  };
  $("lyrics").onchange = () => {
    const t = $("lyrics").value;
    edit(s => {
      s.lyrics = t.trim() ? t.slice(0, 4000) : V.words(Math.random);
    });
    $("lyrics").value = song.lyrics;
  };
  $("wordask").onsubmit = async e => {
    e.preventDefault();
    const about = $("about").value.trim(),
      btn = $("newwords");
    let words = null;
    say("worded", "");
    if (sampler) {
      btn.disabled = true;
      say("worded", "Writing…");
      const ac = new AbortController(),
        t = setTimeout(() => ac.abort(), 60000);
      try {
        const raw = await sampler.json(briefWords(about), { signal: ac.signal, cache: false });
        if (typeof raw?.lyrics === "string" && Object.values(V.read(raw.lyrics)).some(l => l.length))
          words = raw.lyrics.slice(0, 4000);
      } catch {}
      clearTimeout(t);
      btn.disabled = false;
    }
    say(
      "worded",
      words ? "" : about ? "Claude isn't available right now, so these are words I had ready. They are not about that." : "",
    );
    edit(s => {
      s.lyrics = words || V.words(Math.random);
    });
    $("lyrics").value = song.lyrics;
  };
  $("newtune").onclick = () =>
    edit(s => {
      s.themes = {};
      for (const p of s.parts) if (["m", "v"].includes(C.ROLES[p.role]?.[1])) p.seed = Math.floor(Math.random() * 1e9);
    });
  $("newall").onclick = () =>
    edit(s => {
      const t = {};
      for (const L of ["A", "B", "C"]) {
        const m = s.parts.find(p => p.role === "melody");
        t[L] = s.themes[L] || (m && C.makeTheme(s, L, m.busy, C.rng(C.hash(s.seed, "theme", L, m.seed))));
        if (!t[L]) delete t[L];
      }
      s.themes = t;
      for (const p of s.parts) if (C.ROLES[p.role]?.[1] !== "m") p.seed = Math.floor(Math.random() * 1e9);
    });
  for (const [k, f] of SET) {
    $("s-" + k).oninput = () => say("o-" + k, f(+$("s-" + k).value));
    $("s-" + k).onchange = () =>
      edit(s => {
        s[k] = +$("s-" + k).value;
      });
  }
  $("s-key").onchange = () => edit(s => C.setKey(s, +$("s-key").value));
  $("s-mode").onchange = () =>
    edit(s => {
      s.mode = $("s-mode").value;
    });
  $("s-meter").onchange = () =>
    edit(s => {
      s.meter = +$("s-meter").value;
      s.themes = {};
    });
  $("s-loop").onchange = () => looping($("s-loop").checked);
  $("looper").onclick = () => looping(!song.loop);
  $("trim").onclick = () =>
    edit(s => {
      s.sections = s.sections.filter(q => !edge(q));
    });
  $("join").onclick = () => start(Math.max(0, clock.total - 5));
  $("addsec").onclick = () =>
    edit(s => {
      const l = s.sections,
        end = /end/i.test(l[l.length - 1].name) ? l.length - 1 : l.length,
        z = copy(l[Math.max(0, end - 1)]);
      z.name = z.name === "Chorus" ? "Verse" : "Chorus";
      l.splice(end, 0, z);
    });
  for (const k of ["wav", "mp3", "stems", "midi", "file"]) $("x-" + k).onclick = () => save(k);
  $("keep").onclick = keep;
  $("open").onchange = async () => {
    const f = $("open").files[0];
    $("open").value = "";
    if (!f) return;
    try {
      const s = C.clean(JSON.parse(await f.text()), cat);
      halt();
      set(s);
      say("saving", "Opened.");
    } catch {
      say("saving", "That file isn't a track from this page.");
    }
  };
  addEventListener("keydown", e => {
    if (/INPUT|TEXTAREA|SELECT|BUTTON/.test(e.target.tagName) && !(e.target.type === "range" && e.key === " ")) {
      if (!(e.ctrlKey || e.metaKey)) return;
      if (e.target.type !== "range" && e.target.tagName !== "BUTTON" && e.target.tagName !== "SELECT") return;
    }
    if (e.key === " " && e.target.tagName !== "BUTTON") {
      e.preventDefault();
      playing ? halt() : start(0);
    }
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") {
      e.preventDefault();
      e.shiftKey ? back(future, past) : back(past, future);
    }
  });
  const ro = new ResizeObserver(() => comp && draw());
  ro.observe($("tracks"));
  const hot = window.claude?.hot;
  hot?.snapshot?.(() => ({ song, prompt: $("prompt").value }));
  hot?.ready ? hot.ready(boot) : boot(hot?.data);
}
