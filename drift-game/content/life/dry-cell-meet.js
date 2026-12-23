// ===== The man in the cloak at the Dry Cell: how he comes in, and what he does while you talk (js/18uc-meet.js picks and plays) =====
// He is not there when you come down. When the bar says so (event `barman`, 18uc) one of these plays him: `wait` he comes in from the
// vestibule to the counter beside you, `inside` he is standing at the counter as you come back from the back room, `gun` he is in the back
// room's door. Each script is built for the place you are at (`S`: where he ends up, facing, on a stool or not, where the package lies), ends at the gate `tuck` with his hand on the package, has a part for every line of his talk (INTRO_DATA.meet), and after the gate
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
  // on a stool he leans over his arm on the counter: every lean is taken from there
  const SAT = 0.45,
    seated = cue =>
      cue.replace(
        /^lean (straight|back|in)( [\d.]+)?/,
        (_, way, k) => `lean in ${n(way === "in" ? SAT + +k / 8 : way === "back" ? SAT - +k / 2 : SAT)}`,
      );
  // the talk's parts, from the time t0: each begins and ends as the gate finds him (hand on the package, looking free)
  function parts(S, t0) {
    const at = (f, r, z) => rel(S, f, r).join(" ") + " " + n(S.z + z - 0.5), // a point by him, at a height over the counter's
      door = "1.2 6.5 0.6",
      // a hand laid or pointed on what is in front of him: the counter's top, [forward, right] of him; or at a table the top
      // itself, [out to his left, back toward him] from its middle (the top is small: the counter's places would miss it)
      on = (f, r, side, back) => {
        if (!S.table) return at(f, r, 0.54);
        const d = Math.hypot(S.x - S.mid[0], S.y - S.mid[1]),
          ux = (S.x - S.mid[0]) / d,
          uy = (S.y - S.mid[1]) / d;
        return `${n(S.mid[0] - uy * side + ux * back)} ${n(S.mid[1] + ux * side + uy * back)} 0.346`;
      };
    const P = {
      hello: "0.1 look at pkg over .25|0.9 look at you over .7|2.2 react nod|3.6 look free over .3",
      yes: "0.2 react shake|1.1 touch R pkg top over .3|1.6 look at pkg over .4|2.8 look at you over .6|4.2 look free over .3",
      seat: "0.3 look at you-belt over .5|1.4 look free over .5|2.0 react nod",
      silent: "0.1 lean back .6 over .8|1.4 react nod|2.6 lean straight over .7",
      told: `0.2 glance at ${door} for 1.4|2.0 react scoff|3.2 look at you-feet over .5|4.2 look free over .4`,
      busy: `0.1 look at ${door} over .5|1.4 look free over .5|2.2 react nod`,
      paid: "0.2 react nod|1.2 look at you-belt over .6|2.5 lean back .5 over .6|3.5 lean straight over .5|3.5 look free over .4",
      handled:
        "0.3 look at you over .5|0.9 lean in .6 over .7|2.4 react shake|3.6 lean straight over .7|4.4 look at pkg over .4|5.2 look free over .4",
      job: `0.1 look at pkg over .3|0.2 touch L pkg top over .45|1.4 lean in .8 over .8|1.5 look at pkg over .5|3.4 glance at 3.0 6.0 0.5 for 1.1|3.5 lean straight over .8|4.5 look at you over .5|4.7 release L over .6|5.8 react nod`,
      more: "0.2 look at you over .4|0.5 react shrug",
      man: `0.3 react shrug|1.2 look at pkg over .4|2.4 look at you over .6|3.2 look free over .3`,
      why: `0.3 lean in .5 over .7|1.2 look at you-feet over .6|2.6 look at you over .7|3.9 glance at ${door} for 1.4|5.5 react nod|6.3 lean straight over .6`,
      inIt: "0.1 touch L pkg top over .25|0.4 look at pkg over .25|1.2 look at you over .4|2.0 release L over .5",
      wants: `0.1 look at 4.5 6.8 0.45 over .6|1.6 look at 6.0 5.2 0.45 over .9|2.8 lean in .8 over .7|2.8 look free over .5|5.2 react nod|5.7 lean straight over .7`,
      wantsNo: "0.1 react shake|1.0 look at pkg over .4|1.9 look free over .4|2.2 lean back .5 over .5|3.0 lean straight over .5",
      price: `0.3 look at pkg over .3|1.2 look at you over .5|2.0 react shake|3.6 lean back .8 over .7|3.7 feel curious .8 over .6|5.2 lean straight over .6|5.2 feel calm over .5|6.0 look free over .3`,
      half: `0.1 look at pkg over .3|0.3 touch L ${on(0.2, -0.16, 0.09, 0.07)} flat over .4|1.3 release L over .5|1.5 look at you over .5|2.6 react nod`,
      halfNo: "0.1 react shake|1.0 look at you-belt over .4|2.0 look free over .4",
      way: `0.3 look at pkg over .4|0.6 touch L ${on(0.18, -0.2, 0.1, 0.06)} point over .4|1.8 touch L ${on(0.22, -0.1, 0.06, 0.02)} point over .5|3.2 touch L ${on(0.2, -0.22, 0.12, 0.04)} point over .5|4.4 release L over .5|4.6 look at you over .5|5.8 react nod|6.8 lean back .5 over .6|7.6 lean straight over .5`,
      last: `0.2 look at ${door} over .6|1.6 lean back .6 over .7|3.0 look at you over .8|4.2 lean straight over .6|4.6 look free over .3`,
      ack: "0.2 react nod|1.3 look at pkg over .4|2.4 look at you over .5|3.0 look free over .3",
      ask: "0.2 look at pkg over .4|1.8 react nod|3.2 look at you over 1.0|4.4 lean in .7 over .9|6.2 feel curious .8 over .6|8.0 lean straight over 1.0|8.6 feel calm over .6|9.0 look free over .4",
      arm: `0.0 touch R ${at(0.09, -0.2, 0.7)} point over .45|1.0 look at you-belt over .5|1.8 touch R pkg top over .5|2.4 look at you over .5`,
      lie: "0.0 look at you-belt over .5|0.6 lean in .5 over 1.0|2.6 lean straight over .6|2.6 look at you over .7|3.6 react nod|4.2 look free over .3",
      lieNo: "0.1 look at you-belt over .4|0.9 react shake|2.0 look at you over .5|2.6 look free over .4",
      need: `0.2 look at pkg over .5|1.6 look at ${door} over .7|3.0 lean back .6 over .7|4.4 look at you over .9|5.6 lean straight over .6|6.4 look free over .4`,
      no: `0.2 react shake|1.2 look at ${door} over .5|2.4 touch L pkg top over .5|3.4 look at you over .5|4.2 release L over .5|4.8 look free over .4`,
      armNo: "0.0 look at you-feet over .5|0.9 look free over .7|1.8 react shake",
      wait: "0.0 look at pkg over .3|0.5 react shake for .8|1.4 look at you over .3|2.0 look free over .25",
      well: "0.0 look at pkg over .01|0.1 look at you over .7|0.6 feel curious 1 over .6|2.9 react nod|3.5 feel calm over .6|3.8 look free over .4",
      back: `0.1 lean in 1 over .7|0.2 look at you-belt over .5|2.7 react scoff|3.7 react nod|4.6 lean straight over .7|4.6 glance at ${door} for 1.1|5.5 look at you over .4|6.6 react nod|7.6 look free over .3`,
      backStolen: `0.1 lean in .6 over .5|0.2 look at you-belt over .4|1.1 lean back .8 over .25|1.1 react startle|2.0 look at 4.0 6.5 0.5 over .35|2.6 look at 9.8 4.6 0.5 over .45|3.1 look free over .35|3.2 touch L ${at(0.04, -0.3, 0.72)} flat over .4|3.8 touch L ${at(0.04, -0.3, 0.56)} flat over .3|3.9 lean in .8 over .6|4.9 release L over .5|5.8 glance at ${door} for 1.1|6.3 lean straight over .7|7.4 look at you over .4|8.2 look free over .3`,
    };
    const out = [];
    let t = t0;
    for (const name in P) {
      out.push(`${n(t)} part ${name}`);
      const cues = P[name].split("|").map(c => [parseFloat(c), c.slice(c.indexOf(" ") + 1)]);
      for (const [dt, cue] of cues) out.push(`${n(t + dt)} man ${S.perch ? seated(cue) : cue}`);
      t += cues.at(-1)[0] + 1.2;
    }
    out.push(`${n(t)} part`);
    return { text: out.join("\n"), end: t };
  }
  // the whole script: `pre` gets him there by time `t` (the gate), then the parts, then the tuck and a step back; 18u walks him on
  function scene(S, pre, t, start, extra = []) {
    const talk = parts(S, t + 0.1),
      e = talk.end + 0.1,
      back = [n(S.x - Math.cos(S.fa) * 0.3), n(S.y - Math.sin(S.fa) * 0.3)];
    return [
      "scene manin",
      `cast man = ${man} at ${start} name "Stranger" voice muffled`,
      `cast pkg = item package at ${S.pkg[0]} ${S.pkg[1]} ${S.z}`,
      ...extra,
      ...pre,
      `${n(t)} gate tuck`,
      talk.text,
      `${n(e)} man hold pkg cloak over 1.1`,
      S.perch ? `${n(e + 1.1)} man pose idle` : "",
      S.table ? "" : `${n(e + 1.15)} man walk to ${back.join(" ")} back speed 1.2`,
      `${n(e + 2.1)} wait 0.05`,
    ].join("\n");
  }
  // his hand goes down on the package
  const settle = (S, t) => [
    `${n(t)} man put pkg at ${S.pkg[0]} ${S.pkg[1]} ${S.z} over .9`,
    `${n(t + 1)} man touch R pkg top over .4`,
  ];
  return {
    around,
    // he is standing at the counter already, his hand on the package
    inside: S =>
      scene(
        S,
        [`0 man touch R pkg top over .01`, `0 man look at pkg over .01`, `0.9 man look free over .5`],
        1.6,
        `${S.x} ${S.y} face ${dirName(S.fa)}`,
      ),
    // he comes in from the vestibule: the door, his steps, he stands in its light and looks the room over, then comes round to you;
    // on a stool he steps back onto it and sits
    wait: S => {
      const face = `${n(S.x + Math.cos(S.fa))} ${n(S.y + Math.sin(S.fa))}`,
        by = S.perch ? meetOut(S) : [S.x, S.y],
        way = S.via ? [...around([4.3, 6.5], S.via[0]), ...S.via.slice(1), by] : around([4.3, 6.5], by),
        a = 6.0,
        b = a + walkLen([4.3, 6.5], way) / 1.05 + 0.4,
        c = b + (S.perch ? 0.8 : 0);
      return scene(
        S,
        [
          "0 sfx hatch vol 1 at 1.5 6.5",
          "0 door 1 6 open",
          "0 man hold pkg cloak over .01",
          "0.5 man walk to 3.0 6.5 speed .9 face E",
          "0.9 sfx clankW vol .5 at 2.0 6.5",
          "1.7 sfx clankW vol .5 at 2.8 6.5",
          "1.2 focus man for 5",
          "3.2 door 1 6 shut",
          "3.4 man react lookaround",
          "5.0 man react nod",
          `${a} man walk to ${path(way)} speed 1.05 face ${face}`,
          ...(S.perch ? [`${n(b)} man walk to ${S.x} ${S.y} speed 1.3 face ${face}`, `${n(b + 0.45)} man pose perch`] : []),
          `${n(c)} man hold pkg cradle over .5`,
          ...settle(S, c + 0.6),
          S.perch ? `${n(c + 1.2)} man lean in ${SAT} over 1` : "",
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
addLife("dry-cell", [{ scene: "manin", event: "manin", story: true, acted: true }]);
