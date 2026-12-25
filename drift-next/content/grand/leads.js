// ===== leads: your own trail under her orders. Toll says where you go; these say why you would want to. Each find points at the next (js/85-leads.js runs them) =====
// A lead: { id, cue: () => it has begun, done: () => you have it, line: () => the words under the task ("" where you can do nothing about it), note, found: for the page of what you know }
// The first one that has begun, isn't done and has something to say is what stands under your task. None of them is ever in the way: who follows her orders alone gets through as well
const leadAt = (...steps) => steps.includes(QUEST.step),
  leadIn = id => !!PLACE && PLACE.id === id,
  leadSefa = () => leadIn("lung") && typeof LUNG === "object" && !!LUNG.s && !!LUNG.s.home && !LUNG.s.end;
const LEADS = [
  {
    id: "maker",
    cue: () => !!fact("lead.maker") || !!fact("grand.gather"),
    done: () => !!fact("folk.said.ammet.how"),
    line: () => (leadIn("gather") ? "Ammet made the ring. She sits behind door 4" : ""),
    note: "Ammet made it, Hadek says. Behind door 4. Whoever put it together knows how it comes apart.",
    found: "Ammet made it. A reed in it listens to the mast. As long as it hears that, it's happy.",
  },
  {
    id: "deaf",
    cue: () => !!fact("folk.said.ammet.how"),
    done: () => ringKnows("steam"),
    line: () => (leadIn("gather") && leadAt("gather") ? "Somewhere here it hears nothing. See where Oru goes when the lamps are out" : ""),
    note: "There's a place where it hears nothing. Ammet won't say where by day. Oru goes there, when the lamps are out.",
    found: "In steam, behind iron, it hears nothing. There you can say what you like.",
  },
  {
    id: "door5",
    cue: () => !!fact("grand.gather") || ringKnows("steam"),
    done: () => !!fact("lead.look"),
    line: () => (leadSefa() ? "Sefa was here before all the rings. Ask her what they listen to, where Toll can't hear" : leadIn("gather") && !leadAt("gather") ? "Oru hears what stands behind door 5. Ask him" : ""),
    note: "The rings listen to a mast. If it's quiet, are they all quiet? Somebody old enough might know.",
    found: "One mast goes, and every ring goes with it. Unless there's a second. From inside nobody can see the roof. From the Long Look you could.",
  },
  {
    id: "list",
    cue: () => !!fact("lead.look") && !!fact("grand.lung"),
    done: () => !!fact("quota.done"),
    line: () => (leadAt("quota") ? "Her list first. The car only goes to the Long Look when it's full" : ""),
    note: "The car goes to the Long Look when her list is full, and not a day before. So it's your list as well, now.",
    found: "Her list is full. The long line is open.",
  },
  {
    id: "note",
    cue: () => !!fact("quota.done"),
    done: () => ringKnows("note") || !!fact("grand.quota"),
    line: () => (!leadIn("gather") ? "" : fact("folk.said.ammet.note") ? "It listens for the sound of the little door handle on Toll's wall. Ask her about it" : "Ammet wants a word before you go. Door 4"),
    note: () => (fact("folk.said.ammet.note") ? "The note is the little door handle on Toll's wall. She takes it down every night." : "Ammet wants a word, before the car goes."),
    found: () => (ringKnows("note") ? "The note is a door handle, all she had left of a door. Strike it back, and for a few breaths a ring hears only you." : ""),
  },
  {
    id: "look",
    cue: () => !!fact("grand.quota"),
    done: () => ringKnows("mast"),
    line: () => (!leadIn("eye") ? "" : fact("lead.look") ? "One mast, or two? This glass can see her roof" : "This glass could see everybody. Her yard too"),
    note: "Toll wants the lens. Before it goes: it can still look at her own roof.",
    found: "One mast on her yard. No second. Break it, and no ring has anything to hear.",
  },
  {
    id: "ways",
    cue: () => !!fact("grand.eye") && ringKnows("mast"),
    done: () => !!fact("break.ways") || !!fact("grand.breakout"),
    line: () => (leadIn("gather") && leadAt("breakout") ? "There's only the one mast. Tell Oru: he counts the ways out" : ""),
    note: "Only the one mast. Oru has counted every way out of here. He never had anybody to tell.",
    found: "The mast, the steam, her word, her chair. Four ways.",
  },
];
// What is said to you in passing, so that a lead begins with somebody and not with a line on the glass. Once each.
// { id, when, who: whose mouth ("toll": in your ring; "near": whoever stands closest), words, near: how close (m), then }
const LEAD_TELLS = [
  {
    id: "maker",
    when: () => leadAt("gather") && GATHER.beat === "work" && GATHER.job && (GATHER.job.on || GATHER.job.n > 0 || GATHER.job.t > 12),
    who: "hadek",
    near: 20,
    words: ["If it rubs, go to Ammet. Door four. She made it. Don't thank her."],
    then: () => factSet("lead.maker"),
  },
  {
    // the first piece makes the next one needed
    id: "ribs",
    when: () => leadAt("quota") && !fact("quota.done") && leadHome(),
    who: "toll",
    words: () =>
      fact("lung.end") === "left"
        ? ["So she won't breathe yet. Then we do her bones. A thing can have bones before it has breath.", "Two ships, runner. Bett has the list, and the boat."]
        : ["Hear that? She breathes, and now her ribs move. They were never made to move.", "I want weight on them. Two ships. Bett has the list, and the boat."],
  },
  {
    id: "longline",
    when: () => leadAt("quota") && !fact("quota.done") && !!fact("lead.look") && !!fact("lead.told.ribs") && leadHome(),
    who: "toll",
    words: ["When the list is full I open the long line. The one to the Long Look. Not before, or it takes the wall with it."],
  },
  {
    // and the second makes room for the third
    id: "glass",
    when: () => leadAt("quota") && !!fact("quota.done") && leadHome(),
    who: "toll",
    words: ["That's her ribs. They'd hold a glass now. Last week they'd have cracked it.", "The Long Look has a lens in her head as wide as a table. With that, she sees where she's going.", "The car's ready. And don't turn it on my yard, please. I haven't tidied."],
  },
  {
    id: "ammet",
    when: () => leadAt("quota") && !!fact("quota.done") && !!fact("lead.told.glass") && !fact("folk.said.ammet.note"),
    who: "near",
    near: 9,
    words: ["Ammet wants you, before you go. Door four. She wouldn't say what about."],
  },
];
// you stand in the Gather, and nothing of hers is being lifted, given or looked at
const leadHome = () => leadIn("gather") && (GATHER.shown || !!fact("quota.done")) && !GATHER.hang && !GATHER.give && !GATHER.look;
