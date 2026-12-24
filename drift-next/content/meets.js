// ===== who comes for you after the first fight, and why: by what you did on the way here (facts after.meets, after.why; choices.js) =====
// Each row: cast [front, other, the one in the lock] and their lines. Used by js/39b-fall.js.
const adNamed = () => fact("walk.named") === "man";
// lost: instead of come, when the raiders shot you down
// quiet: he says it when the sky is empty · big: as her eye opens · come, take, loose: what the one in front says in your hold · them: what you call them
const AD_MEETS = {
  // he was told the truth
  friend: {
    quiet: "You told me the truth on the quay. So here is one back. I'm glad it's you.",
    big: "They don't send that for a package. Whatever happens now, do what I say.",
    come: "One seat warm. One man standing. Who flew her?",
    take: "Straight back. They said he'd stand like that. Bring him, and what he's holding.",
    loose: "Let go of her. She's scrap, she just hasn't heard.",
    them: "the big ship",
  },
  // the lane guard: they have his face from you, or yours
  guards: {
    cast: ["gfront", "gother", "gfront"],
    get quiet() {
      return adNamed() ? "You gave them my face, back on the lane. I've been wondering when they'd use it." : "You ran from those guards. They wrote you down while you ran.";
    },
    big: "Guards don't own a thing like that. Somebody lent it to them.",
    get come() {
      return adNamed() ? "That's the face. Just as it was told to us, on the lane." : "Lane guard. Somebody ran from us today. Which of you was it?";
    },
    take: "He's on the paper, the thing is on the paper. Nobody else is. Bring him.",
    loose: "Cut her loose. She never made the end of the lane. Write that.",
    them: "the guards, and whoever lends them that ship",
  },
  // Hob arranged this ship, and somebody asked Hob
  hob: {
    cast: ["hfront", "hother", "gfront"],
    quiet: "Your landlord stood on the quay when we left. He looked at us the way you look at a bill.",
    big: "That was waiting. It knew the hour. Who knew the hour?",
    come: "Hob said two would fly. I count one.",
    take: "Hob's been paid, and he's sorry. He said to say so. Come on, sir.",
    loose: "Leave the ship. Hob asked that much for the runner. If there's still a runner.",
    them: "the ones who paid Hob",
  },
  // you looked into the package, and it calls
  raiders: {
    quiet: "It's ticking again. Since you opened it. I don't think it ticks for us.",
    big: "It was calling. All this time, it was calling that.",
    come: "Hush. Hear it? Under his coat. It's glad to see us.",
    take: "Carefully. It wakes up when you shout. Bring him with it, it's used to him.",
    loose: "Leave the wreck. Nothing in it ticks any more.",
    them: "the ones who heard it",
  },
  // nobody named you, nobody named him
  nobody: {
    cast: ["gfront", "lead", "grab"],
    quiet: "Nobody asked your name the whole way. Nice and quiet. I don't like it.",
    big: "No call. No lamps for us. They don't even want to be paid.",
    come: "Four small ships gone, for this? Where's the runner?",
    lost: "One small ship did this? They'll want paying double. Where's the runner?",
    take: "No name. He'll have one by tonight. Bring him.",
    loose: "Nobody aboard. Let her drift.",
    them: "the big ship",
  },
};
const AD_PLAIN = { ...AD_MEETS.friend, quiet: "They knew where to wait. So somebody told them." };
// who it is this time; without the story, the plain one
const adMeets = () => AD_MEETS[fact("after.meets")] || AD_PLAIN;

// ----- the last minute: after them, or home -----
const AD_LAST = {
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
  const M = adMeets(), f = adFact, named = fact("walk.named"), safe = [], not = [], know = [], open = []; // prettier-ignore
  not.push(fact("fall.trust") === "no" ? "The man in the coat. He gave himself up, and he didn't even trust you" : "The man in the coat. He gave himself up so that they wouldn't find you");
  not.push(`The package. It went with him, to ${M.them}`);
  safe.push("You. They think the runner is dead");
  if (fact("fall.downed")) open.push("The raiders shot you down and then left. Somebody paid them to hold you there");
  if (named === "hob") not.push("Hob. You gave the guards his name");
  else if (fact("row.hobFeels") === "warm") safe.push("Hob. He thinks well of you");
  if (named === "kesh") not.push("Kesh. You gave the guards that name");
  if (fact("row.putOut") === "ilse" && !fact("row.ilseHelped")) not.push("Ilse. She lost her berth so that you could keep yours");
  else if (fact("row.ilseHelped") || fact("row.ilsePaid")) safe.push("Ilse. You paid so that she could stay");
  if (fact("walk.wanted")) know.push("The guards");
  if (f("homeAs") === "name") know.push("The quay. By tonight, all of the row");
  if (fact("fall.gave")) open.push(fact("fall.gave") === "ring" ? "His ring, in your pocket. It opens a door on that ship" : "The key to the package, in your pocket. They have the package, and you have the key");
  if (fact("fall.hob")) open.push("Hob's mark was on the door plate. He bought that ship. For whom?");
  if (fact("fall.bag")) open.push("A list of cold rings. Berth Row is next on it");
  if (f("tin") === "taken") open.push("A dead runner's tin. A picture of three people, and berth 12");
  return [["Safe", safe], ["Not safe", not], ["Who knows you live", know.length ? know : ["Nobody"]], ["Still open", open]].filter(q => q[1].length); // prettier-ignore
}
