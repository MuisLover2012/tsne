// ===== Life in the Well's shops: one or two worn people in each little room (content/levels/shop-*.js; played by js/18v-life.js, LIFE.md) =====
// Everyone is already there when you come in (`always`) and every scene loops. Each has a talk (`addChat`) that fits who they are.
(() => {
  const L = o => 'look "' + JSON.stringify({ belt: 14, ...o }).replace(/"/g, "'") + '"',
    COAT = { coat: true, collar: "high" };
  // one person standing or sitting at a spot, a small loop of work, and a mutter now and then
  // (who, shown name, look, where, facing, pose, voice, the lines said in turn, the scene's length)
  const one = (scene, title, who, name, look, at, face, pose, voice, lines, loop) => `
scene ${scene} "${title}"
cast ${who} = ${look} at ${at} face ${face} name "${name}" voice ${voice} pose ${pose} chat ${scene}-${who}
0     ${who} feel tired .8
${lines.map(([t, say]) => `${t}     say ${who} "${say}" for 2.4`).join("\n")}
${loop}     wait 0.1
`;
  const looks = {
    pell: L({ skin: 4, hair: 15, style: "buzz", suit: 11, dark: 15, acc: 22, ...COAT }),
    sef: L({ skin: 12, hair: 13, style: "short", suit: 13, dark: 15, acc: 27, hand: "rag", brow: "thin", ...COAT }),
    sick: L({ skin: 3, hair: 0, style: "bald", suit: 8, dark: 15, acc: 13 }),
    ysa: L({ skin: 13, hair: 12, style: "ponytail", suit: 14, dark: 15, acc: 22, ...COAT }),
    brug: L({ skin: 12, hair: 15, style: "buzz", suit: 15, dark: 14, acc: 2, build: 2, beard: 15, bst: "full", ...COAT }),
    kord: L({ skin: 3, hair: 13, style: "crest", suit: 2, dark: 15, acc: 18, brow: "thin", ...COAT }),
    hesk: L({ skin: 4, hair: 14, style: "long", suit: 9, dark: 15, acc: 23, hand: "rag", ...COAT }),
  };
  // the keeper's boy behind the hatch: a parcel from the ledge, its tag read, onto the shelf; the one that was waiting there back to the
  // ledge. The two parcels are alike, so the loop ends as it began. Once a round he glances at the door
  addLifeScene(`
scene pawnIn "The pawn shop"
cast pell = ${looks.pell} at 4.55 2.6 face S name "Tamo" voice low pose work chat pawnIn-pell
cast pc = item parcel at 4.62 2.88 0.43 face S hidden
cast pd = item parcel at 4.7 1.47 0.32 face S hidden
0     pc show
0     pd show
0     pell feel tired .8
1     pell take pc front over 1.5
3     say pell "Hold that. It's somebody's." for 2.4
3.2   pell hold pc high over 1.0
5.2   pell hold pc front over .8
6     pell walk to 4.55 1.62 face N over 2.2
8.4   pell put pc at 4.4 1.47 0.32 face N over 1.2
10    pell take pd front over 1.5
12    pell walk to 4.55 2.6 face S over 2.2
14.4  pell put pd at 4.62 2.88 0.43 face S over 1.2
15.8  say pell "Four shelves. Three owners. None coming." for 2.6
17    pell glance at 3.5 5.5 for 1.2
20    wait 0.1
`);
  addLifeScene(
    one(
      "clinicIn",
      "The clinic",
      "sef",
      "Sef",
      looks.sef,
      "5.05 2.9",
      "E",
      "work",
      "woman",
      [
        [3, "Breathe in. Hold. ...Out."],
        [10, "It's the filters. It's always the filters."],
      ],
      16,
    ),
  );
  // the patient waits by the scanner for Sef's verdict
  addLifeScene(`
scene clinicPatient "The patient"
cast pt = ${looks.sick} at 4.1 3.0 face E name "Patient" voice mid pose cross chat clinicPatient-pt
0     pt feel tense .7
6     pt react wince
13    wait 0.1
`);
  addLifeScene(
    one(
      "loanIn",
      "The loan sharks",
      "ysa",
      "Ysa",
      looks.ysa,
      "3.30 1.75",
      "S",
      "work",
      "woman",
      [
        [3, "Sign here. A mark is fine. A mark is legal."],
        [11, "Ten cells now. Eleven by the end of the week."],
      ],
      18,
    ),
  );
  // the heavy by the door: he is not there to talk
  addLifeScene(`
scene loanHeavy "The heavy"
cast bg = ${looks.brug} at 5.3 4.9 face W name "Brug" voice deep pose cross chat loanHeavy-bg
0     bg feel wary .7
5     say bg "Door's behind you. Use it." for 2.2
14    wait 0.1
`);
  addLifeScene(
    one(
      "debtIn",
      "The debt collector",
      "kord",
      "Kord",
      looks.kord,
      "2.20 1.78",
      "S",
      "work",
      "old",
      [
        [3, "Everything in here was a promise."],
        [11, "He paid. It was not enough. It never is."],
      ],
      18,
    ),
  );
  addLifeScene(
    one(
      "storeIn",
      "The store room",
      "hesk",
      "Hesk",
      looks.hesk,
      "3.50 2.0",
      "N",
      "work",
      "oldwoman",
      [
        [3, "Forty tins. There were forty-four."],
        [11, "Count it again. Count it twice."],
      ],
      18,
    ),
  );
  if (typeof addChat === "function") {
    const chats = {
      "pawnIn-pell": [
        "Nothing in here was meant to be sold. It just ended up that way.",
        [["What's the oldest thing?", "The console. Nobody knows what it does. It hums when it's cold."]],
      ],
      "clinicIn-sef": [
        "Sit if you can. Stand if you can't. No cells, no cot.",
        [["I'm fine.", "Everyone is. Until the lungs say otherwise."]],
      ],
      "clinicPatient-pt": [
        "She says the filters. I say it's my chest. We'll both be right.",
        [["Get well.", "That's a big word for this place."]],
      ],
      "loanIn-ysa": [
        "Easy terms. A tenth of everything, till it's paid.",
        [["And if I can't?", "Then Brug walks you to the lift. It's a short walk."]],
      ],
      "loanHeavy-bg": ["...", [["Fine.", null]]],
      "debtIn-kord": ["Name. Debt. Date. In that order.", [["I owe nothing.", "Everyone does. Some haven't been told."]]],
      "storeIn-hesk": [
        "Shelves are for stock. Stock is for selling. Don't lean.",
        [["Sorry.", "You'll be sorry if it's the tins."]],
      ],
    };
    for (const [id, [text, opts]] of Object.entries(chats)) addChat(id, { text, opts });
  }
  addLife("shop-pawn", [{ scene: "pawnIn", always: true, loop: true }]);
  addLife("shop-clinic", [
    { scene: "clinicIn", always: true, loop: true },
    { scene: "clinicPatient", always: true, loop: true },
  ]);
  addLife("shop-loan", [
    { scene: "loanIn", always: true, loop: true },
    { scene: "loanHeavy", always: true, loop: true },
  ]);
  addLife("shop-debt", [{ scene: "debtIn", always: true, loop: true }]);
  addLife("shop-store", [{ scene: "storeIn", always: true, loop: true }]);
})();
