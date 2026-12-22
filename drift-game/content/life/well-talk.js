// ===== Talk overheard in the Well: short conversations as barks over heads (js/18v-life.js, LIFE.md), and two people of the side
// quests (content/quests/intro-side.js): Dace, who owes Orrin, and Pim, who paid the noodle cook with a dead cell. The deck (top, y 23..27)
// is where the lift lets you out; the middle ring runs round at x 6..8 and 23..25; the plaza (bottom) is x 9..22, y 3..14.
(() => {
  const L = o => 'look "' + JSON.stringify({ belt: 14, ...o }).replace(/"/g, "'") + '"',
    COAT = { coat: true, collar: "high" };
  const look = {
    portA: L({ skin: 4, hair: 0, style: "bald", suit: 5, dark: 15, acc: 4, build: 2, beard: 0, bst: "stubble" }),
    portB: L({ skin: 12, hair: 15, style: "short", suit: 9, dark: 15, acc: 13 }),
    debtA: L({ skin: 3, hair: 13, style: "ponytail", suit: 14, dark: 0, acc: 12, ...COAT, brow: "thin" }),
    debtB: L({ skin: 13, hair: 8, style: "fringe", suit: 2, dark: 15, acc: 4 }),
    rumA: L({ skin: 4, hair: 15, style: "mohawk", suit: 7, dark: 15, acc: 10 }),
    rumB: L({ skin: 12, hair: 0, style: "buzz", suit: 15, dark: 14, acc: 3, ...COAT }),
    dace: L({ skin: 13, hair: 13, style: "long", suit: 1, dark: 15, acc: 11, ...COAT, beard: 13, bst: "stubble" }),
    wlA: L({ skin: 12, hair: 15, style: "short", suit: 6, dark: 15, acc: 3, ...COAT }),
    wlB: L({ skin: 3, hair: 0, style: "bun", suit: 13, dark: 14, acc: 11, brow: "thin" }),
    pim: L({ skin: 3, hair: 8, style: "fringe", suit: 15, dark: 14, acc: 4, build: 0, hood: 14, size: 0.78 }),
  };
  // the fleet: two porters on the deck by the lift; a ship went dark
  addLifeScene(`
scene dark "A ship gone dark"
cast pa = ${look.portA} at 6.6 25.6 face E name "Porter" voice deep pose cross chat wt-portA
cast pb = ${look.portB} at 7.5 25.4 face W name "Porter" voice mid chat wt-portB
0     pa feel tired .7
${talkLines(
  1,
  [
    ["pa", "Teller's Rest went dark last shift."],
    ["pb", "Dark how?"],
    ["pa", "Reactor coughed. Whole ring went cold. Eight thousand in coats, waiting on a tow."],
    ["pb", "Who's towing?"],
    ["pa", "Nobody. It drifts on beside us. Just colder."],
    ["pb", "We'll be picking it for parts in a year."],
    ["pa", "Less."],
  ],
  8,
)}
`);
  // the cloak: two by the Dry Cell's door, talking about the man inside before you meet him (the intro, js/18uc-meet.js).
  // They stand west of the door, off the way in and off the guide's walk later
  addLifeScene(`
scene cloaktalk "The cloak in the Dry Cell"
cast wa = ${look.wlA} at 12.7 4.4 face E name "Runner" voice low chat wt-cloakA
cast wb = ${look.wlB} at 13.6 4.4 face W name "Runner" voice woman chat wt-cloakB
0     wa feel tired .5
${talkLines(
  1,
  [
    ["wa", "The cloak's still in the Dry Cell. Third bell now."],
    ["wb", "Still asking for a runner with no crew?"],
    ["wa", "Still paying too much."],
    ["wb", "Then it's not a job. It's a hole."],
  ],
  8,
)}
`);
  // debts: on the middle ring, one sold her berth to the loan house and rents it back
  addLifeScene(`
scene berthsold "She sold her berth"
cast da = ${look.debtA} at 24.0 19.4 face SE name "Runner" voice woman chat wt-debtA
cast db = ${look.debtB} at 24.6 20.1 face NW name "Runner" voice high chat wt-debtB
0     da feel sad .6
${talkLines(
  1,
  [
    ["da", "Sold my berth."],
    ["db", "To who?"],
    ["da", "The loan house. They rent it back to me. By the month."],
    ["db", "That's not selling, that's..."],
    ["da", "I know what it is."],
    ["db", "!sigh"],
  ],
  8,
)}
`);
  // fusion: a rumour on the plaza, kept low
  addLifeScene(`
scene rumour "A light in the core"
cast ra = ${look.rumA} at 17.6 9.2 face E name "Runner" voice mid chat wt-rumA
cast rb = ${look.rumB} at 18.5 9.36 face W name "Runner" voice low pose cross chat wt-rumB
0     ra feel curious .7
0     rb feel wary .5
${talkLines(
  1,
  [
    ["ra", "Cousin's on a barge by the core ship. Says there's a new light down in the sphere."],
    ["rb", "A light."],
    ["ra", "Hot. Wrong colour. Nothing like a splitting core."],
    ["rb", "Fusion's a story. They tell it so you keep cranking."],
    ["ra", "Then why double the wardens on the core decks?"],
    ["rb", "...Keep your voice down."],
  ],
  8,
)}
`);
  // Dace by the parts shop, keeping an eye on the bar door (Orrin's thirty). The parts after the loop: `near` (you are close), and
  // one for each line of his talk (content/quests/intro-side.js); what comes of it is in content/life/side-orrin.js
  addLifeScene(`
scene dace "Dace keeps his head down"
cast dc = ${look.dace} at 21.3 10.2 face W name "Dace" voice low pose cross chat q-dace
0     dc feel wary .7
0     dc look at 16.0 2.3 0.7 over .6
6     say dc "...Don't look at me." for 2
9     dc glance at 14.0 10.0 0.6 for 1.2
14.0  part near
14.0  dc look at you over .6
14.5  dc lean back .5 over .7
15.6  part hello
15.6  dc look at you over .2
15.6  dc lean back .5 over .2
16.2  dc react scoff
17.0  dc lean straight over .8
17.0  dc look free over .5
18.0  part thirty
18.0  dc look at you over .3
18.6  dc react sigh
19.8  dc react shake
21.0  dc look at 21.0 8.0 0.4 over .6
21.0  dc touch R dc.chest flat over .6
22.6  dc release R over .6
22.8  dc look free over .7
24.0  dc react nod
24.8  part what
24.8  dc look at you over .2
24.9  dc react startle
25.2  dc pose shrug
25.4  dc lean in .7 over .4
26.6  dc pose idle
26.8  dc lean straight over .6
27.0  dc look at 16.0 2.3 0.7 over .5
28.4  dc look free over .4
28.6  dc lean in .5 over .6
29.6  dc pose deal
31.2  dc pose cross
31.2  dc lean straight over .6
31.4  part fine
31.4  dc look at you over .2
31.5  dc react sigh
33.0  dc look down over .6
34.0  dc look free over .6
35.0  part goon
35.0  dc look at you over .2
35.6  dc react nod
36.0  dc glance at 16.0 2.3 0.7 for 1.1
37.6  part wait
37.6  dc glance at 16.0 2.3 0.7 for 1.2
39.2  part
39.2  wait 0.05
`);
  // he only looks at you once you are close: then his weight goes to his back foot
  on("tick", () => {
    const L = LEVEL.id === "well" && lifeOf("dace");
    if (!L || L.hidden || L.state !== "run" || TALK.p) return;
    const d = Math.hypot(P.x - 21.3, P.y - 10.2),
      now = (L.next ? L.next.part : L.part) || null;
    if (d < 2.4 && !now) lifePart(L, "near");
    else if (d > 3 && now && now.name === "near") lifePart(L, null);
  });
  // Pim, a child, on the deck against the foot of the wall's frame on the plaza's west side, knees up, an empty bowl in his lap and a
  // finger going round inside it (the noodle cook's two bowls; his deals, content/life/side-bowls.js, start as he sits here)
  const BOWLS = (globalThis.BOWLS = globalThis.BOWLS || {});
  BOWLS.pim = `
cast pm = ${look.pim} at 9.17 9.07 face E name "Pim" voice high pose floor chat q-pim
cast eb = item bowl at 9.23 9.07 0.1
0     pm hold eb lap
0     pm feel tired .6
0     pm look down over .01`;
  // the finger round the inside of the bowl from t0, n turns
  const wipe = (t0, n) => {
    let out = `${t0} pm touch R eb top point over .5\n`;
    for (let i = 1; i <= n * 6; i++) {
      const a = (i / 6) * 2 * Math.PI;
      out += `${(t0 + 0.5 + i * 0.18).toFixed(2)} pm touch R ${(9.2325 + 0.008 * Math.cos(a)).toFixed(4)} ${(9.07 + 0.008 * Math.sin(a)).toFixed(4)} 0.128 point over .18\n`;
    }
    return out + `${(t0 + 0.8 + n * 6 * 0.18).toFixed(2)} pm release R over .6\n`;
  };
  addLifeScene(`
scene pim "Pim with an empty bowl"${BOWLS.pim}
${wipe(1, 3)}
5.6   pm look at 11.5 15.4 0.6 over .8
${talkLines(7.6, [["pm", "...Still hungry."]], 0)}
9.4   pm look down over .8
${wipe(9.8, 2)}
14    wait 0.1
14.2  part hello
14.25 pm hold eb hugged over .5
14.3  pm look free over .5
16.9  pm hold eb lap over .7
17.4  pm look down over .5
18.2  part
18.3  wait 0.05
`);
  if (typeof addChat === "function") {
    addChat("wt-portA", {
      text: "Mind the crate. It's heavier than your rent.",
      opts: [["Teller's Rest?", "A hull up the line. Was."]],
    });
    addChat("wt-portB", { text: "If you're hauling, we're full. If you're not, mind out.", opts: [["Just passing.", null]] });
    addChat("wt-cloakA", {
      text: "Not my business. Ask him yourself, if you're that kind of fool.",
      opts: [["Maybe I am.", null]],
    });
    addChat("wt-cloakB", { text: "I've said enough. Mind the door.", opts: [["Right.", null]] });
    addChat("wt-debtA", {
      text: "It's still my door. I just pay for it twice.",
      opts: [["Sorry.", "Don't be. Be careful who you owe."]],
    });
    addChat("wt-debtB", { text: "She'll be fine. Everyone says that. Nobody is.", opts: [["Right.", null]] });
    addChat("wt-rumA", {
      text: "You didn't hear it from me. You didn't hear anything.",
      opts: [["Fusion? Really?", "Something that makes the wardens nervous. That's enough for me."]],
    });
    addChat("wt-rumB", {
      text: "He talks. Talk gets people moved to the cranks.",
      opts: [["I'm not listening.", "Good. Keep it that way."]],
    });
  }
  addLife("well", [
    { scene: "dark", near: [7, 25.5, 9], loop: true },
    { scene: "cloaktalk", near: [13.1, 4.6, 9], loop: true },
    { scene: "berthsold", near: [24.3, 19.8, 8], loop: true },
    { scene: "rumour", near: [18, 9.3, 8], loop: true },
    { scene: "dace", always: true, loop: true, when: () => typeof questOf !== "function" || questOf("orrin").out !== "tipoff" },
    { scene: "pim", always: true, loop: true, when: () => !["let", "paid"].includes(questOf("bowls").out) },
  ]);
})();
