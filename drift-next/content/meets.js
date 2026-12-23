// ===== who comes for you after the first fight, and why: by what you did on the way here (facts after.meets, after.why; choices.js) =====
// Each row: cast [front, other] · quiet: what your passenger says first · hook, warn: said as it bites · tell: the ways out · knock: they do not
// cut their way in · machine: nobody at all comes, a thing speaks · talk(): the tree at the hatch · hide: { ask, man, find, took, parcel } ·
// loose: said when you knock their pin out · them: what the light ahead is called at the end. Used by js/39-adrift.js.
const adEnd = (how, man, parcel, more = {}) => () => {
  adFact("how", how);
  adFact("man", man);
  adFact("parcel", parcel);
  for (const k in more) adFact(k, more[k]);
};
// the end of a talk: they take what was agreed ("man" walks out with them), and go
const adGone = (say, what = "none") => ({ say, run: () => adTakes(what) });
const adNamed = () => fact("walk.named") === "man";
const adFightOpt = words => [words, "fight", () => adFight()];
const AD_WORDS_HOB = {
  honest: "He says you talk straight. He doesn't say that of many.", bargain: "He says you count well, and that he'd like his rent.", sweet: "He says you were kind to him, and it bothered him all day.",
  part: "He says you paid what you had. That counts with him.", thanks: "He says you thanked him. Nobody thanks him.", hauler: "He says you know what a load weighs.",
  fallen: "He says you sound like upstairs, and act better.", guard: "He says he'd rather have you near than the ones who still wear the coat.", choir: "He says you said the old words at his door. He didn't sleep after.", tinker: "He says you've got good hands.", thief: "He says to count our keys, and that he likes you.",
}; // prettier-ignore

const AD_MEETS = {
  // your passenger was told the truth: he does not leave you out here
  friend: {
    quiet: "You told me the truth on the quay. So here is one back: if they part us, I'll come and find you.",
    hook: "That was no shot. That was a hook.",
    warn: "Whatever they ask, let me do some of the talking. I owe you one.",
    talk: () => ({
      start: "hello",
      nodes: {
        hello: {
          say: ["Hands where I see them, runner.", "There's a package aboard, and a man in a good coat. We came for both."],
          opts: [
            ["Let him talk", "him", null],
            ["Take the package. He stays", "pack", adEnd("deal", "here", "gone")],
            ["I hauled for people like you. Leave us something to breathe", "air", adEnd("deal", "here", "gone", { gift: true }), { need: () => isFrom("hauler"), tag: "Dock hauler" }],
            ["The Drift takes who it takes. Would you do its work for it?", "choir", adEnd("deal", "here", "gone", { gift: true }), { need: () => isFrom("choir"), tag: "Child of the choir" }],
            adFightOpt("Get off my ship"),
          ],
        },
        him: { say: ["Your passenger says: one of us is worth money. Take me, and leave the runner's things alone.", "Huh. Is that right, runner?"], opts: [["Go. And come back", "go", adEnd("deal", "taken", "kept")], ["No. Take the package", "pack", adEnd("deal", "here", "gone")]] },
        go: adGone(["Moving. We'll have your drive's spark too. You'd follow."], "man"),
        pack: adGone(["You bargain fast. Give it here.", "I'm taking the spark from your drive as well. You'd follow."]),
        air: adGone(["...You carried water to the Low Ring once. I remember the cap.", "The package. And I leave you a bottle. Don't make me sorry."]),
        choir: adGone(["Don't. Don't say it in that voice.", "Give me the package. I'll leave you a bottle of air."]),
        fight: { say: ["Wrong ship to be brave on."] },
      },
    }),
    back: "Their tube stood open a breath too long. I came across on your line. I said I'd come back.",
    them: "the raiders",
  },
  // the lane guard: they have his face from you, or yours
  guards: {
    cast: ["gfront", "gother"],
    get quiet() {
      return adNamed() ? "You gave them my face, back on the lane. I've been wondering when they'd use it." : "You ran from those guards. They wrote you down while you ran.";
    },
    hook: "Listen. That's a guard's clamp, not a raider's hook.",
    get warn() {
      return adNamed() ? "They're here for the face you gave them." : "They're here for whoever ran.";
    },
    talk: () => ({
      start: "hello",
      nodes: {
        hello: {
          say: adNamed() ? ["Lane guard. We have a berth and a face, runner. You gave us both.", "Hand him over and we were never here."] : ["Lane guard. You ran from us. People don't run with nothing on them.", "So. You come with us, or something does."],
          opts: [
            [adNamed() ? "Take him, then" : "Take him instead. He's worth more", "him", adEnd("deal", "taken", "kept")],
            ["Take the package, and forget our faces", "pack", adEnd("deal", "here", "gone", { face: "forgotten" })],
            [adNamed() ? "I gave you the wrong face. Write mine down" : "I ran because I was scared. Write that down", "me", adEnd("deal", "here", "kept", { wanted: true })],
            ["I walked those rounds. You're a day off your lane, and you know it", "rounds", adEnd("deal", "here", "kept", { gift: true }), { need: () => isFrom("guard"), tag: "Guard" }],
            ["I am of the upper rings. Whose order is this?", "rounds", adEnd("deal", "here", "kept", { gift: true }), { need: () => isFrom("fallen"), tag: "Fallen house" }],
            adFightOpt("Nobody boards my ship"),
          ],
        },
        him: adGone(["Good. That's how you stay a runner.", "Your drive's spark stays with us till somebody tows you. Rules."], "man"),
        pack: adGone(["What faces?", "We lock your drive, for the paper. The spark comes with us."]),
        me: adGone([`${youName()}. Two marks by it. You don't get a third.`, "Your spark stays with us. Somebody will tow you. Some day."]),
        rounds: adGone(["...Nobody said there'd be somebody who knows how this is done.", "We have to lock the drive. There's a bottle by the hatch. We weren't here."]),
        fight: { say: ["Then it's that kind of paper."] },
      },
    }),
    get hide() {
      return adNamed() ? { ask: "Lane guard. We only want the one in the coat.", man: "Then you've found him. There's nobody else aboard.", find: "That's the face. Leave the rest, we have who we came for.", took: "taken", parcel: "kept" } : { ask: "Where's the one who ran?", man: "I ran. It was me.", find: "He'll do. Take the package, for the paper.", took: "taken", parcel: "gone", wanted: true };
    },
    loose: "They're loose! They'll have both our names now.",
    fought: "They are gone. They know your ship now, and they had your drive open.",
    them: "the guards",
  },
  // Hob sent somebody: help, of his kind
  hob: {
    cast: ["hfront", "hother"],
    knock: true,
    quiet: "Your landlord came down to the quay after us. He asked which way we'd turn. I nearly told him.",
    hook: "That was gentle. Who hooks a ship gently?",
    warn: "They're knocking. Raiders don't knock.",
    tell: "You can wait and talk. The hook's pin is over the bench. Or the dark behind the bunk.",
    talk: () => ({
      start: "hello",
      nodes: {
        hello: {
          say: [`Easy, ${youName()}. Hob sent us. ${AD_WORDS_HOB[fact("row.hob")] || "He says he owes you one."}`, "Four ships are an hour behind you, and they follow warm drives. So we make you cold."],
          opts: [
            ["Take him with you. Get him somewhere safe", "him", adEnd("deal", "taken", "kept", { safe: true, gift: true })],
            ["Take the package to Hob. It's what they follow", "pack", adEnd("deal", "here", "gone", { parcelTo: "hob", gift: true })],
            ["We stay together. All of it stays", "stay", adEnd("deal", "here", "kept", { gift: true })],
            ["I don't want his favours. Get off", "off", adEnd("deal", "here", "kept", { hob: "refused" })],
          ],
        },
        him: adGone(["He can have my bunk. Come on, you.", "I'm taking the spark from your drive. A dead ship isn't worth a hook. There's a bottle by the hatch."], "man"),
        pack: adGone(["He'll put it under his floor. He puts everything there.", "Your spark comes out now. Sit cold till they've gone by. I leave you air."]),
        stay: adGone(["Then sit still and be dead for a while. I'm taking your spark.", "There's one in that old hauler out there, when you want to live again. And here's air."]),
        off: adGone(["He said you might. He said do it anyway.", "Spark's out. Be angry with him, not with me."]),
      },
    }),
    hide: { ask: "Runner? Hob sent us. ...Nobody?", man: "The runner is shy. What do you want?", find: "To make you look dead. Tell the runner there's a bottle by the hatch, and it's from Hob.", took: "here", parcel: "kept", gift: true },
    loose: "They're loose. ...Did you see the mark on that hook? That was Hob's.",
    looseFacts: { hob: "hurt" },
    them: "the four ships Hob spoke of",
  },
  // you looked into the package, and it calls
  raiders: {
    quiet: "It's ticking again. Since you opened it. I don't think it ticks for us.",
    hook: "They came straight here. In all this dark. It called them.",
    warn: "Hiding won't hide that thing. It ticks.",
    talk: () => ({
      start: "hello",
      nodes: {
        hello: {
          say: ["You opened it, runner. It has been calling ever since. We only had to listen.", "Give it here, before it calls somebody worse."],
          opts: [
            ["Take it. I want it off my ship", "pack", adEnd("deal", "here", "gone")],
            ["What does it say?", "what", null],
            ["Take him. He knows how to make it sleep", "him", adEnd("deal", "taken", "kept")],
            ["I can make it quiet. Then nobody finds it. You neither", "mend", adEnd("deal", "here", "kept", { quiet: true }), { need: () => isFrom("tinker"), tag: "Tinker" }],
            adFightOpt("Then hear this. Get off my ship"),
          ],
        },
        what: { say: ["Where you are. Every nine seconds.", "And a name. Not yours. His."], opts: [["Then take it away from him", "pack", adEnd("deal", "here", "gone")], ["Then take him to it", "him", adEnd("deal", "taken", "kept")], adFightOpt("Then you've heard enough. Get off")] },
        pack: adGone(["Wrap it in something. I don't want it looking at me.", "And your spark. It would tell you where we went."]),
        him: adGone(["You, then. Come and sing to it.", "Keep your box, runner. It'll call us when we want it. The spark we take."], "man"),
        mend: adGone(["...It stopped. You're sure? ...I don't like it more when it's quiet.", "Keep it. We take the spark, so this wasn't for nothing."]),
        fight: { say: ["It'll call the next ones too, you know."] },
      },
    }),
    hide: { ask: "Hush. Listen. Hear it tick?", man: "I hear it. Take it, and leave.", find: "There. Under the bunk, right by the runner's knee. Leave them. We have it.", took: "here", parcel: "gone" },
    loose: "They're loose! And it's still ticking.",
    them: "the ones who heard it",
  },
  // nobody knows, nobody is after you: only a machine that thinks you are dead
  nobody: {
    machine: true,
    quiet: "Nobody asked your name the whole way. Nice and quiet. Nobody will miss us, either.",
    hook: "No lamps, no call. Who is that?",
    warn: "There's nobody at the helm over there. It's a salvage machine. It thinks we're dead.",
    talk: () => ({
      start: "hello",
      nodes: {
        hello: {
          say: ["Drifting ship. No name on any list. Cutting begins.", "If there are people aboard, say so now."],
          opts: [
            ["Two people. We are alive", "two", adEnd("deal", "here", "kept", { gift: true, listed: true })],
            ["Take the cargo and let us go", "pack", adEnd("deal", "here", "gone")],
            ["Go in there and shut it off. I'll hold the hatch", "him", adEnd("deal", "taken", "kept")],
            ["Sleep, old one. The Drift has you", "choir", adEnd("deal", "here", "kept", { gift: true }), { need: () => isFrom("choir"), tag: "Child of the choir" }],
            ["Cargo hand, bay nine. Put the hook back on its rail", "hauler", adEnd("deal", "here", "kept", { gift: true }), { need: () => isFrom("hauler"), tag: "Dock hauler" }],
          ],
        },
        two: adGone(["Two lives. Written down. One bottle of air is left for two lives.", "The spark of the drive is salvage. Thank you."]),
        pack: adGone(["Cargo taken. The spark of the drive is salvage. No people were found."]),
        him: adGone(["One life has come aboard. Hatch closing.", "Going home. Going home."], "man"),
        choir: adGone(["Sleep. ...Yes. It has been long.", "One spark is owed. One bottle is given."]),
        hauler: adGone(["Bay nine. There is no bay nine since the fire. ...Yes, hand.", "One spark is owed. One bottle is given."]),
      },
    }),
    hide: { ask: "Listening for people.", man: "", find: "No people found. Taking the cargo and the spark.", took: "here", parcel: "gone" },
    loose: "It let go! It's still talking to itself.",
    them: "the machine",
  },
};
// who it is this time; without the story, the plain raid
const adMeets = () => AD_MEETS[fact("after.meets")] || AD_PLAIN;
const AD_PLAIN = {
  quiet: "They knew where to wait. So somebody told them.",
  hook: "That was no shot. That was a hook.",
  warn: "They'll cut the hatch. Do something, or hide.",
  talk: () => AD_TALK_LEAD,
  them: "the raiders",
};

// ----- the last minute: after them, or home -----
const AD_LAST = {
  // you come up behind their light with your lamps off, and hear them talk
  after() {
    const m = adFact("man"), M = adMeets(), none = M.machine, mine = adFact("safe"); // prettier-ignore
    const first =
      m === "taken" && !mine ? (none ? ["One life aboard. It asks for its runner. It asks again.", "It has asked forty times."] : ["He says the runner is dead. Says it like he's sorry.", "...There's something cold on the dish behind us. Scrap, I think."])
      : none ? ["Bay full. Next ship on the list. There is no list."]
      : adFact("parcel") === "gone" && !adFact("parcelTo") ? ["It's looking at me again. Put a cloth over it.", "...There's something cold on the dish behind us. Scrap, I think."]
      : ["No sign of them. The dish says scrap.", "Then look again. Somebody said they fly it badly."]; // prettier-ignore
    return {
      who: { name: "Their radio", voice: none ? "muffled" : "tired", id: "radio" },
      tree: {
        start: "a",
        nodes: {
          a: { say: first, opts: [["Say nothing. Come closer", "still", () => adFact("heard", false)], [m === "taken" && !mine ? "Hold on. I'm coming" : "It isn't scrap. It's me", "call", () => adFact("heard", true)]] },
          still: { say: none ? ["Going home. Going home."] : ["Scrap. Leave it."] },
          call: { say: none ? ["One life outside. Hatch opening."] : m === "taken" && !mine ? ["...Runner? You came.", "Who is that? Who's on this line?"] : ["...Turn us round. Turn us round!"] },
        },
      },
    };
  },
  // the row's lamps come up out of the dark, and the quay asks who you are
  home() {
    const gone = adFact("man") === "taken" && !adFact("safe"), hob = fact("walk.named") === "hob"; // prettier-ignore
    return {
      who: { name: "The quay", voice: "old", id: "quay" },
      tree: {
        start: "a",
        nodes: {
          a: { say: ["You there, with no lamps. Berth four was let again an hour ago.", "Who is that?"], opts: [[`${youName()}. I went out this morning`, "name", () => adFact("homeAs", "name")], ["Nobody. Scrap, for the breakers", "scrap", () => adFact("homeAs", "nobody")]] },
          name: { say: [hob ? "You. They came for Hob last night, with a name on a paper. ...Come in." : fact("row.hobFeels") === "warm" ? "Well. Hob's been standing at this window since you left. Come in." : "They said you were dead. Somebody paid your rent on it. Come in.", ...(gone ? ["You had somebody with you, didn't you?"] : [])] },
          scrap: { say: ["Scrap talks now. ...Berth nine, at the back. No lamps. I saw nothing."] },
        },
      },
    };
  },
};
// what your choices did, in plain words: [who is safe, who is not, who knows your name]
function adSum() {
  const M = adMeets(), f = adFact, man = f("man"), parcel = f("parcel"), named = fact("walk.named"), safe = [], not = [], know = []; // prettier-ignore
  if (man === "here") safe.push(f("back") ? "Your passenger. You told him the truth, and he came back for you" : "Your passenger. He is with you");
  else if (f("safe")) safe.push("Your passenger. Hob's people have him");
  else not.push(M.machine ? "Your passenger. He went into the machine because you asked" : adNamed() ? "Your passenger. You gave the guards his face, and they used it" : f("how") === "hide" ? "Your passenger. He let them take him while you hid" : `Your passenger. ${M.them[0].toUpperCase() + M.them.slice(1)} have him`);
  if (parcel === "kept") safe.push(f("quiet") ? "The package. It is quiet now" : fact("bar.opened") ? "The package. It still calls" : "The package. You have it");
  else if (f("parcelTo") === "hob") safe.push("The package. It is under Hob's floor");
  else not.push(`The package. ${M.machine ? "The machine has it" : M.them[0].toUpperCase() + M.them.slice(1) + " have it"}`);
  if (named === "hob") not.push("Hob. You gave the guards his name");
  else if (f("hob") === "hurt") not.push("Hob's people. You threw them off your ship, and they had come to help");
  else if (fact("row.hobFeels") === "warm") safe.push("Hob. He thinks well of you");
  if (named === "kesh") not.push("Kesh. You gave the guards that name");
  if (fact("row.putOut") === "ilse" && !fact("row.ilseHelped")) not.push("Ilse. She lost her berth so that you could keep yours");
  else if (fact("row.ilseHelped") || fact("row.ilsePaid")) safe.push("Ilse. You paid so that she could stay");
  if (f("wanted") || fact("walk.wanted") || f("face") || (M === AD_MEETS.guards && f("how") !== "deal")) know.push(f("face") === "forgotten" ? "The guards took a price to forget it" : "The guards");
  if (M === AD_MEETS.hob) know.push("Hob, and the people he sent");
  if (f("listed")) know.push("The machine. It wrote down two lives");
  if (f("heard")) know.push(`${M.them[0].toUpperCase() + M.them.slice(1)}. You told them yourself`);
  if (f("homeAs") === "name") know.push("The quay. By tonight, all of the row");
  return [["Safe", safe], ["Not safe", not], ["Who knows your name", know.length ? know : ["Nobody"]], ["Still open", f("tin") === "taken" ? ["A dead runner's tin. A picture of three people, and berth 12"] : []]].filter(q => q[1].length); // prettier-ignore
}
