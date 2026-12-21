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
  // Sef dresses the patient's arm (one hand holds the wrist, the other sweeps a cloth along the forearm) while the patient, seated on
  // a chair, looks away at the cots. Sef glances at the door once a round
  addLifeScene(`
scene clinicIn "The clinic"
cast sef = ${looks.sef} at 4.1 3.3 face W name "Sef" voice woman pose idle chat clinicIn-sef
cast pt = ${looks.sick} at 3.75 3.3 face S name "Patient" voice mid pose sit chat clinicPatient-pt
0     sef feel tired .8
0     pt feel tense .7
0     pt look at 1.5 4.6
1     sef touch L pt.wristL flat over 1.2
1.2   sef touch R pt.armL flat over 1.2
3     say sef "Breathe in. Hold. ...Out." for 2.4
5     sef touch R pt.wristL flat over 2.0
6     pt react wince
7.5   sef touch R pt.armL flat over 2.0
10    say sef "It's the filters. It's always the filters." for 2.6
12    sef glance at 3.5 5.5 for 1.2
14    sef touch R pt.wristL flat over 1.5
16    wait 0.1
`);
  // Ysa on her dais writes in the ledger, looks up at the door and says her piece, and writes again. Brug by the door has nothing to say
  // and turns his head: to the door, to the desk, to the door
  addLifeScene(`
scene loanIn "The loan sharks"
cast ysa = ${looks.ysa} at 3.3 1.5 face S name "Ysa" voice woman pose idle chat loanIn-ysa
cast led = item ledger at 3.3 1.5 0.6 hidden
cast bg = ${looks.brug} at 5.3 4.9 face W name "Brug" voice deep pose cross chat loanHeavy-bg
0     led show
0     ysa feel calm .8
0     ysa hold led front
0     bg feel wary .7
1     ysa look down
3     bg look at 3.5 5.6 over .6
5     ysa look at 3.5 5.5 over .6
5.6   say ysa "Sign here. A mark is fine. A mark is legal." for 3.0
7     bg look at 3.4 2.0 over .8
9.5   ysa look down over .6
11    say bg "Door's behind you. Use it." for 2.2
11.5  bg look at 3.5 5.6 over .6
13    say ysa "Ten cells now. Eleven by the end of the week." for 3.0
15    bg look at 4.3 4.9 over .8
18    wait 0.1
`);
  // Kord counts the stacks and writes it in his book: at the desk with the ledger open, to the west stack to look it over and count aloud,
  // back to write it down, and a look up at the door once a round
  addLifeScene(`
scene debtIn "The debt collector"
cast kord = ${looks.kord} at 2.4 1.8 face N name "Kord" voice old pose idle chat debtIn-kord
cast led = item ledger at 2.4 1.8 0.5 hidden
0     led show
0     kord feel tired .8
0     kord hold led front
1     kord look down
3     say kord "Everything in here was a promise." for 2.6
6     kord look at 1.5 3.3 over .6
6.2   kord walk to 2.2 2.55 face W over 2.0
8.4   say kord "Four boxes. Eleven chairs. One bed." for 2.6
11    kord look at 2.2 2.55
11.5  kord walk to 2.4 1.8 face N over 2.0
13.6  kord look at 2.5 6.5 over .6
14.2  say kord "He paid. It was not enough. It never is." for 3.0
17.5  kord look down over .6
20    wait 0.1
`);
  // Hesk moves a pile of tins one by one along the rack, counting aloud, and back again: two tins here, so the round ends as it began
  addLifeScene(`
scene storeIn "The store room"
cast hesk = ${looks.hesk} at 4.15 1.62 face N name "Hesk" voice oldwoman pose idle chat storeIn-hesk
cast t1 = item tin at 3.95 1.47 0.32 face N hidden
cast t2 = item tin at 4.05 1.47 0.32 face N hidden
0     t1 show
0     t2 show
0     hesk feel tired .8
1     hesk take t1 offer over 1.2
2.4   say hesk "One." for 1
3     hesk put t1 at 4.3 1.47 0.32 face N over 1.0
4.5   hesk take t2 offer over 1.2
5.9   say hesk "Two." for 1
6.5   hesk put t2 at 4.4 1.47 0.32 face N over 1.0
8     say hesk "Forty tins. There were forty-four." for 2.8
11    hesk take t1 offer over 1.2
12.4  hesk put t1 at 3.95 1.47 0.32 face N over 1.0
14    hesk take t2 offer over 1.2
15.4  hesk put t2 at 4.05 1.47 0.32 face N over 1.0
17    hesk look at 3.5 5.5 over .6
17.6  say hesk "Count it again. Count it twice." for 2.6
20.5  hesk look at 4.2 1.4 over .6
22    wait 0.1
`);
  if (typeof addChat === "function") {
    const chats = {
      "pawnIn-pell": [
        "Nothing in here was meant to be sold. It just ended up that way.",
        [
          ["What's the oldest thing?", "The console. Nobody knows what it does. It hums when it's cold."],
          ["That hull suit is mine.", "Tag thirty-one. It was. Thirty cells and it is again. Not before."],
        ],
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
  addLife("shop-clinic", [{ scene: "clinicIn", always: true, loop: true }]);
  addLife("shop-loan", [{ scene: "loanIn", always: true, loop: true }]);
  addLife("shop-debt", [{ scene: "debtIn", always: true, loop: true }]);
  addLife("shop-store", [{ scene: "storeIn", always: true, loop: true }]);
})();
