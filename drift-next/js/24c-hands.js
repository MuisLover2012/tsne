// ===== hands: what each weapon becomes when you use it a lot. Data only; what each does: 63-hands.js. Test: tools/skills.js =====
// A weapon is a way of its own ("arms.tack"): its skills come one after another, at HANDSTEP. use: what you do with it, in words.
const HANDSTEP = [5, 13, 22];
const HANDS_ON = {
  tack: { name: "the Tack", skills: [
    ["tackTwo", "Two for one", "Pull once, and it shoots twice. The second one costs nothing."],
    ["tackIn", "It was always there", "Take the Tack in your hand and it is ready at once, and full."],
    ["tackHead", "Between the eyes", "Hit a head, and the round is back in the gun."] ] },
  maul: { name: "the Maul", skills: [
    ["maulCalm", "It doesn't kick any more", "Walk or stand, and the Maul stays where you hold it."],
    ["maulSpin", "Keep it turning", "The wheel turns before you pull. No waiting for the first shot."],
    ["maulNail", "Riveted", "Keep hitting somebody, and they are nailed where they stand."] ] },
  gate: { name: "the Gate", skills: [
    ["gateOne", "Shells between your fingers", "Put somebody down with it, and one load is back in."],
    ["gateWide", "Everybody out", "Whoever the blast touches from close by goes over, plate or not."],
    ["gateJump", "The floor kicks back", "Shoot at your feet and you fly."] ] },
  needle: { name: "the Needle", skills: [
    ["needleHold", "Quiet lungs", "You hold your breath for twice as long."],
    ["needleLow", "Your hands do it by themselves", "Crouch, and the next needle is in twice as fast."],
    ["needleWall", "What wall?", "It goes through a wall as well, into who stands behind it."] ] },
  clerk: { name: "the Clerk", skills: [
    ["clerkDraw", "Out of the sleeve", "The first round after you take it in your hand hits like four."],
    ["clerkSoft", "Excuse me", "Nobody hears it who isn't standing next to it."] ] },
  warrant: { name: "the Warrant", skills: [
    ["warrantStop", "Stop right there", "Hit somebody's legs, and they go down on them."],
    ["warrantLoad", "You never look down", "Every dodge puts four rounds back in it."] ] },
  elder: { name: "the Elder", skills: [
    ["elderFan", "Your other hand on the hammer", "Hold the trigger, and all six go before anybody has said a word."],
    ["elderLast", "The last word", "The sixth round throws whoever it hits, and the others forget what they were aiming at."] ] },
  sparrow: { name: "the Sparrow", skills: [
    ["sparrowFly", "On the wing", "In the air it never runs empty."],
    ["sparrowDown", "Keep your heads down", "Shoot past people, and they don't dare to shoot back."] ] },
  stitch: { name: "the Stitch", skills: [
    ["stitchRun", "Sewing on the run", "While you run or slide, every round goes straight."],
    ["stitchBack", "Pull the thread back", "Put somebody down with it, and half the box is full again."] ] },
  marcher: { name: "the Marcher", skills: [
    ["marchThree", "All in step", "All three rounds in one person, and they go over."],
    ["marchOn", "Don't stop now", "When two of the three hit, the next three come at once."] ] },
  dray: { name: "the Dray", skills: [
    ["drayRow", "And whoever is behind you", "The round goes through the first one, into the next."],
    ["drayStand", "Feet in the deck", "Crouch, and it doesn't kick at all."] ] },
  broom: { name: "the Broom", skills: [
    ["broomTwo", "Two at a time", "You load two shells for every one."],
    ["broomDodge", "Sweep and step", "Dodge, and the next shell is in. No pumping."] ] },
  thresher: { name: "the Thresher", skills: [
    ["threshBack", "Back. Back. Back", "Every blast pushes them a step away from you."],
    ["threshChaff", "Chaff", "The shot sweeps theirs out of the air."] ] },
  longhand: { name: "the Longhand", skills: [
    ["longMark", "Underlined", "Whoever you hit, you go on seeing, through walls and steam."],
    ["longFull", "Full stop", "Hit a head, and the round is back and the next one goes at once."] ] },
  widow: { name: "the Widow", skills: [
    ["widowBreath", "Between two heartbeats", "Look through the glass, and time slows as long as you have breath."],
    ["widowNext", "Who was with them?", "Put somebody down, and the next round is in at once."] ] },
  anvil: { name: "the Anvil", skills: [
    ["anvilWall", "There is no cover", "It goes through walls."],
    ["anvilDeck", "Everybody felt that", "Whoever stands near the one you hit goes over as well."] ] },
  skip: { name: "the Skip", skills: [
    ["skipMore", "It knows the room", "The balls jump on and on, off nearly twice as many walls."],
    ["skipFind", "It comes looking", "Off a wall, a ball turns to whoever is nearest."] ] },
  hush: { name: "the Hush", skills: [
    ["hushFast", "One breath, three needles", "It shoots as fast as you can press."],
    ["hushSoft", "Only sleeping", "Whoever never knew and falls to it: the others walk past them."] ] },
  lob: { name: "the Lob", skills: [
    ["lobRide", "Ride it", "Your own burst throws you higher, and you get all your breath back."],
    ["lobThree", "And little ones", "Where it bursts, three small ones burst after it."] ] },
  gyre: { name: "the Gyre", skills: [
    ["gyreKeep", "It remembers", "Stand still, and the wheel keeps what you gave it."],
    ["gyreShock", "Somebody has to stop it", "Where your rush on the wheel ends, everybody near goes over."] ] },
  tie: { name: "the Tie", skills: [
    ["tieFly", "Pull yourself", "The line in a wall and the other button: you fly to it."],
    ["tieGun", "Untied", "Whoever it pulls loses the cell out of their gun."] ] },
  rasp: { name: "the Rasp", skills: [
    ["raspCalm", "It stays down", "Look along it and it doesn't climb at all. From the hip only half."],
    ["raspGlow", "Red hot", "The last rounds in the box set people alight."] ] },
  torch: { name: "the Torch", skills: [
    ["torchWind", "Nothing gets through", "While it burns, their shots burn up in front of you."],
    ["torchLeap", "It jumps over", "Whoever burns sets fire to who stands next to them."] ] },
  arc: { name: "the Arc", skills: [
    ["arcDead", "Dead fingers", "Whoever it touches can't shoot for a while."],
    ["arcBack", "All the way round", "Let it leap to three or more, and the load comes back to you."] ] },
  echo: { name: "the Echo", skills: [
    ["echoEar", "It hears more", "It swallows shots that pass much further from you."],
    ["echoSlow", "Listen to this", "Give back four or more at once, and all goes slow."] ] },
  swap: { name: "the Swap", skills: [
    ["swapSick", "That was not where I was", "Whoever you change places with sees nothing for a while."],
    ["swapFree", "And back again", "Put somebody down soon after, and the shot was free."] ] },
  still: { name: "the Still", skills: [
    ["stillRest", "Room to breathe", "Stand where things stand still, and your breath is full."],
    ["stillThrow", "And them too", "Let go, and the people who hang there fly along."] ] },
  knife: { name: "the Knife", skills: [
    ["knifeBack", "It knows the way home", "Throw it, and a moment later it is back in your hand."],
    ["knifeReel", "Through the ribs", "Stab whoever reels, and the one nearest to them reels too."] ] },
  baton: { name: "the Baton", skills: [
    ["batonJump", "Pass it on", "Touch one, and whoever stands close reels as well."],
    ["batonLong", "Come on, then", "You can hold it up much longer before a blow lands."] ] },
  hammer: { name: "the Breaker", skills: [
    ["hammerRound", "Let it swing", "Your blow goes all the way round you."],
    ["hammerQuake", "The deck remembers", "Every blow shakes the floor, not only one from the air."] ] },
  iron: { name: "the Iron", skills: [
    ["ironGun", "I'll take that", "Hook somebody, and the cell comes out of their gun."],
    ["ironSwing", "Come here. No, there", "Who you hook flies past you, into whoever is in the way."] ] },
  flash: { name: "the Flash", use: "throw the Flash", skills: [
    ["flashTouch", "Now", "It goes off the moment it touches anything."],
    ["flashGrab", "Take my hand", "You can take hold of anybody who is blind, from any side."] ] },
  steam: { name: "the Kettle", use: "throw the Kettle", skills: [
    ["steamBig", "Let it boil", "The cloud is wider, and stays much longer."],
    ["steamScald", "Not for them", "In your cloud it is too hot for whoever is after you."] ] },
  magnet: { name: "the Magnet", use: "throw the Magnet", skills: [
    ["magnetGun", "Everything loose", "It pulls the cells out of the guns near it."],
    ["magnetBack", "And out again", "When it stops, all it drank flies back at them."] ] },
  limpet: { name: "the Limpet", use: "throw the Limpet", skills: [
    ["limpetStep", "Mind your feet", "Lying there, it goes off by itself when one of them comes close."],
    ["limpetPull", "Gather round", "Just before it bursts, it pulls everybody to it."] ] },
}; // prettier-ignore
WAYS.arms = { name: "Weapons", ways: {}, skills: [] };
for (const arm in HANDS_ON) {
  const H = HANDS_ON[arm], id = "arms." + arm; // prettier-ignore
  LEANS[id] = { id, move: "arms", arm, lean: H.use || "use " + H.name };
  H.skills = H.skills.map(([k, name, say], i) => ({
    id: k, name, say, arm, way: "arms", tier: Math.min(2, i + 1), step: i + 1, at: HANDSTEP[i], from: HANDSTEP[i - 1] || 0, lean: id, on: i ? H.skills[i - 1][0] : undefined,
  })); // prettier-ignore
  for (const k of H.skills) (WAYS.arms.skills.push(k), (SKILL_AT[k.id] = k));
  LEANS[id].first = H.skills[0];
  WAYS.arms.ways[arm] = LEANS[id];
}
