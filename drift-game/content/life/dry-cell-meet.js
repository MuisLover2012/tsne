// ===== The man in the cloak at the Dry Cell: how he comes in, and what he does while you talk (js/18uc-meet.js picks and plays) =====
// He is not there when you come down. When the bar says so (event `barman`, 18uc) one of these plays him: `wait` he comes in from the
// vestibule to the counter beside you, `inside` he is standing at the counter as you come back from the back room, `gun` he is in the back
// room's door. Each script is built for the place you are at (`S`: where he ends up, facing, where the package lies), ends at the gate `tuck` with his hand on the package, has a part for every line of his talk (INTRO_DATA.meet), and after the gate
// he takes the package under his cloak and steps clear of the counter.
const MEET_SCENES = (() => {
  const L = o => 'look "' + JSON.stringify({ belt: 14, ...o }).replace(/"/g, "'") + '"';
  // his own look (his `wear` in content/levels/dry-cell.js)
  const man = L({
    suit: 14,
    dark: 0,
    cowl: 15,
    acc: 15,
    coat: true,
    mask: "wrap",
    maskc: 15,
    belt: 0,
    skin: 13,
    glove: 0,
    clasp: 4,
  });
  const n = v => +v.toFixed(3),
    RING = [8, 5.5], // the counter's middle
    ARC = 1.62; // how far out from it he walks round
  // the points to walk from a to b, round the counter when it is in the way
  function around(a, b) {
    const ang = p => Math.atan2(p[1] - RING[1], p[0] - RING[0]),
      from = ang(a),
      turn = angDiff(from, ang(b)),
      steps = Math.ceil(Math.abs(turn) / 0.5),
      pts = [];
    for (let i = 0; i <= steps; i++) {
      const t = from + (turn * i) / (steps || 1);
      pts.push([n(RING[0] + Math.cos(t) * ARC), n(RING[1] + Math.sin(t) * ARC)]);
    }
    return [...pts, b];
  }
  const walkLen = (a, pts) =>
      pts.reduce((s, p, i) => s + Math.hypot(p[0] - (pts[i - 1] || a)[0], p[1] - (pts[i - 1] || a)[1]), 0),
    path = pts => pts.map(p => p.join(" ")).join(", ");
  // a place [forward, right] of him, as he ends up
  const rel = (S, f, r) => [n(S.x + Math.cos(S.fa) * f - Math.sin(S.fa) * r), n(S.y + Math.sin(S.fa) * f + Math.cos(S.fa) * r)];
  // the talk's parts, from the time t0: each begins and ends as the gate finds him (hand on the package, looking free)
  function parts(S, t0) {
    const at = (f, r, z) => rel(S, f, r).join(" ") + " " + n(S.z + z - 0.5), // a point by him, at a height over the counter's
      door = "1.2 6.5 0.6";
    const P = {
      hello: [
        [0.1, "man look at pkg over .25"],
        [0.85, "man look at you over .7"],
        [1.6, "man look free over .3"],
      ],
      asking: [
        [0.3, "man look at pkg over .3"],
        [0.9, `man touch R ${at(0.24, 0, 0.62)} flat over .35`],
        [1.6, "man touch R pkg top over .25"],
        [1.9, "man look free over .4"],
        [2.5, "man react shrug"],
      ],
      alone: [
        [0.1, "man look at you-feet over .7"],
        [1.3, "man look at you over 1.1"],
        [2.6, "man lean back .7 over .7"],
        [3.3, "man lean straight over .5"],
        [3.3, "man look free over .4"],
      ],
      why: [
        [0.8, `man glance at ${door} for 1.5`],
        [3.6, "man react nod"],
        [4.5, "man look free over .3"],
      ],
      whyHob: [
        [0.3, "man react scoff"],
        [1.3, `man glance at ${door} for 1.5`],
        [4.0, "man react nod"],
        [5.0, "man look free over .3"],
      ],
      job: [
        [0.1, "man look at pkg over .3"],
        [0.2, "man touch L pkg top over .45"],
        [1.4, "man lean in .8 over .8"],
        [1.5, "man look down over .5"],
        [3.4, `man glance at 3.0 6.0 0.5 for 1.1`],
        [3.5, "man lean straight over .8"],
        [4.5, "man look free over .35"],
        [4.7, "man release L over .6"],
      ],
      price: [
        [2.0, "man react shake"],
        [3.6, "man lean back .8 over .7"],
        [3.7, "man feel curious .8 over .6"],
        [5.2, "man lean straight over .6"],
        [5.2, "man feel calm over .5"],
      ],
      who: [
        [0.1, "man look at 4.5 6.8 0.45 over .6"],
        [1.4, "man look at 6.0 5.2 0.45 over .9"],
        [2.6, "man lean in .8 over .7"],
        [2.6, "man look free over .5"],
        [5.2, "man react nod"],
        [5.6, "man lean straight over .7"],
      ],
      whoNo: [
        [0.1, "man react shake"],
        [1.0, "man look at pkg over .4"],
        [1.7, "man look free over .4"],
      ],
      inIt: [
        [0.1, "man touch L pkg top over .25"],
        [1.3, "man release L over .5"],
      ],
      arm: [
        [0.0, `man touch R ${at(0.064, -0.2, 0.7)} point over .45`],
        [1.0, "man look at you-belt over .5"],
        [1.8, "man touch R pkg top over .5"],
        [2.2, "man look free over .4"],
        [3.3, "man lean left .7 over .4"],
        [3.4, "man react wince"],
        [4.3, "man lean straight over .6"],
        [4.5, "man look at pkg over .6"],
        [5.7, "man look free over .4"],
      ],
      armNo: [
        [0.0, "man look at you-feet over .5"],
        [0.9, "man look free over .7"],
        [1.8, "man react shake"],
      ],
      wait: [
        [0.0, "man look at pkg over .3"],
        [0.5, "man react shake for .8"],
        [1.4, "man look at you over .3"],
        [2.0, "man look free over .25"],
      ],
      well: [
        [0.0, "man look at pkg over .01"],
        [0.1, "man look at you over .7"],
        [0.6, "man feel curious 1 over .6"],
        [2.9, "man react nod"],
        [3.5, "man feel calm over .6"],
        [3.8, "man look free over .4"],
      ],
      back: [
        [0.1, "man lean in 1 over .7"],
        [0.2, "man look at you-belt over .5"],
        [2.7, "man react scoff"],
        [3.7, "man react nod"],
        [4.6, "man lean straight over .7"],
        [4.6, `man glance at ${door} for 1.1`],
        [5.5, "man look free over .3"],
      ],
      backStolen: [
        [0.1, "man lean in .6 over .5"],
        [0.2, "man look at you-belt over .4"],
        [1.1, "man lean back .8 over .25"],
        [1.1, "man react startle"],
        [2.0, "man look at 4.0 6.5 0.5 over .35"],
        [2.6, "man look at 9.8 4.6 0.5 over .45"],
        [3.1, "man look free over .35"],
        [3.2, `man touch L ${at(0.04, -0.3, 0.72)} flat over .4`],
        [3.8, `man touch L ${at(0.04, -0.3, 0.56)} flat over .3`],
        [3.9, "man lean in .8 over .6"],
        [4.9, "man release L over .5"],
        [5.8, `man glance at ${door} for 1.1`],
        [6.3, "man lean straight over .7"],
      ],
    };
    const out = [];
    let t = t0;
    for (const name in P) {
      out.push(`${n(t)} part ${name}`);
      for (const [dt, cue] of P[name]) out.push(`${n(t + dt)} ${cue}`);
      t += P[name].at(-1)[0] + 1.2;
    }
    out.push(`${n(t)} part`);
    return { text: out.join("\n"), end: t };
  }
  // the whole script: `pre` gets him there by time `t` (the gate), then the parts, then the tuck and the step off
  function scene(S, pre, t, start) {
    const talk = parts(S, t + 0.1),
      e = talk.end + 0.1,
      // a step back from the counter first, then round it and clear
      back = [n(S.x - Math.cos(S.fa) * 0.4), n(S.y - Math.sin(S.fa) * 0.4)],
      off = around(back, [6.25, 6.6]),
      go = e + 1.7 + 0.8,
      clear = S.table
        ? []
        : [`${n(e + 1.7)} man walk to ${back.join(" ")} back speed .6`, `${n(go)} man walk to ${path(off)} speed 1.3 face W`];
    return [
      "scene manin",
      `cast man = ${man} at ${start} name "Stranger" voice muffled`,
      `cast pkg = item package at ${S.pkg[0]} ${S.pkg[1]} ${S.z}`,
      ...pre,
      `${n(t)} gate tuck`,
      talk.text,
      `${n(e)} man hold pkg cloak over 1.1`,
      ...clear,
      `${n(S.table ? e + 2 : go + walkLen(back, off) / 1.3 + 0.4)} wait 0.05`,
    ].join("\n");
  }
  // his hand goes down on the package
  const settle = (S, t) => [
    `${n(t)} man put pkg at ${S.pkg[0]} ${S.pkg[1]} ${S.z} over .9`,
    `${n(t + 1)} man touch R pkg top over .4`,
  ];
  return {
    // he is standing at the counter already, his hand on the package
    inside: S =>
      scene(
        S,
        [`0 man touch R pkg top over .01`, `0 man look at you over .01`, `0.9 man look free over .5`],
        1.6,
        `${S.x} ${S.y} face ${dirName(S.fa)}`,
      ),
    // he comes in from the vestibule, stands and looks the room over, comes round to you and sets it down
    wait: S => {
      const way = around([4.3, 6.5], [S.x, S.y]),
        a = 4.6,
        c = a + walkLen([4.3, 6.5], way) / 1.05 + 0.9;
      return scene(
        S,
        [
          "0 door 1 6 open",
          "0 man hold pkg cloak over .01",
          "0.5 man walk to 3.0 6.5, 4.3 6.5 speed 1.0 face E",
          "1.2 focus man for 5",
          "3.0 man react lookaround",
          "3.6 door 1 6 shut",
          `${a} man walk to ${path(way)} speed 1.05 face ${n(S.x + Math.cos(S.fa))} ${n(S.y + Math.sin(S.fa))}`,
          `${n(c)} man hold pkg cradle over .5`,
          ...settle(S, c + 0.6),
          `${n(c + 2.2)} man look free over .4`,
        ],
        c + 2.8,
        "1.4 6.5 face E",
      );
    },
    // the back room's door: he stands in it, says whose you are, and when you are out he takes you to the table by the window
    gun: S => {
      const way = [
          [12.7, 7.45],
          [11.6, 6.9],
          [11.2, 6.0],
          [10.2, 4.2],
          [8.0, 3.3],
          [6.6, 2.75],
          [S.x, S.y],
        ],
        t = 3.2 + walkLen([13.5, 7.5], way) / 1.2 + 0.4;
      return scene(
        S,
        [
          "0 man hold pkg cloak over .01",
          "0 man walk to 13.5 7.5 speed .8 face E", // up to the doorway, in the light of it
          "1.0 emit manready",
          '1.1 say man "That one\'s mine." for 1.6',
          "3.0 gate out",
          `3.2 man walk to ${path(way)} speed 1.2 face ${n(S.x + Math.cos(S.fa))} ${n(S.y + Math.sin(S.fa))}`,
          `${n(t)} man hold pkg cradle over .5`,
          ...settle(S, t + 0.6),
          `${n(t + 2.2)} man look free over .4`,
        ],
        t + 2.8,
        "11.9 7.0 face E",
      );
    },
  };
  // the compass name of a facing, for a cast line
  function dirName(fa) {
    return ["E", "SE", "S", "SW", "W", "NW", "N", "NE"][(Math.round(fa / (PI / 4)) + 8) % 8];
  }
})();
// a scene of each kind stands in the level from the start (compiled as the room is built); 18uc rebuilds it for where you are
addLifeScene(MEET_SCENES.inside({ x: 8.82, y: 6.32, fa: -2.356, z: 0.5, pkg: [8.64, 6.14] }));
addLife("dry-cell", [{ scene: "manin", event: "manin", story: true, acted: true, swing: { man: [-112, 50, 0.045] } }]);
