// ===== mixes: what two habits make together. Data only; what each does: 62-mixes.js. Test: tools/skills.js =====
// of: the two ways (24a: WAYS) that have to have gone far enough, both of them (GROW.mix). It stands with the move of the first.
const MIXES = {
  rain: { of: ["leap.aim", "throw.at"], name: "Rain", say: "What you throw from the air comes down as three. (Not your knives: you have to pick those up.)" },
  spring: { of: ["leap.wall", "run.into"], name: "The wall throws you", say: "Kick off a wall into somebody, and they fly." },
  corner: { of: ["leap.wall", "shoot.far"], name: "From up there", say: "Kick off a wall with a gun in your hand and all goes slow for a moment. Time enough to aim." },
  nofloor: { of: ["leap.wall", "dodge.air"], name: "No need for a floor", say: "Every wall you kick off gives you a breath back." },
  above: { of: ["leap.down", "grab.hide"], name: "Out of the ceiling", say: "Come down on somebody who doesn't know you are there, and they are out before you stand. Nobody hears it." },
  weight: { of: ["leap.down", "run.heavy"], name: "All that iron", say: "Come down with a heavy gun in your arms, and whoever stands close goes over." },
  takeoff: { of: ["leap.aim", "grab.row"], name: "Up off them", key: "leap", say: "Jump while you hold somebody: they go down, and you go up. Higher than you ever could." },
  behindyou: { of: ["dodge.close", "grab.row"], name: "Already behind you", key: "use", say: "Dodge up to somebody and you can take hold of them, whatever they see or do." },
  gift: { of: ["dodge.close", "throw.steam"], name: "Dust in the eyes", say: "Whoever you dodge past sees nothing for a while." },
  riposte: { of: ["dodge.late", "shoot.answer"], name: "Your turn", say: "Dodge at the last instant and shoot: every shot round you turns and goes home." },
  airturn: { of: ["dodge.air", "shoot.answer"], name: "Not up here", say: "Dodge in the air, and the shots close to you go back where they came from." },
  under: { of: ["run.slide", "shoot.through"], name: "Under all of it", say: "Shoot while you slide and you take their legs. Plates and shields don't help them." },
  trail: { of: ["run.slide", "throw.steam"], name: "Brakes on fire", say: "Where you begin a slide, a cloud stays behind." },
  outofsteam: { of: ["run.into", "throw.steam"], name: "Something in the steam", say: "Run into somebody out of a cloud, and they don't get up." },
  headcount: { of: ["shoot.far", "crouch.behind"], name: "Head count", key: "voice", say: "Come into a room where nobody knows you are there, and press once. Until the fight is over you see every one of them, through walls and steam." },
  bowling: { of: ["run.into", "endure.close"], name: "One takes the next", say: "Put somebody down close by, and whoever stands next to them stumbles." },
  loud: { of: ["run.heavy", "speak.threat"], name: "They feel it in their teeth", say: "Shoot a heavy gun close to people, and they lose what they were aiming at." },
  hush: { of: ["crouch.behind", "throw.at"], name: "Nobody threw that", say: "What you throw at somebody who doesn't know you are there puts them out at once." },
  echoes: { of: ["crouch.behind", "throw.fool"], name: "Somebody else's feet", say: "While nobody is after you, what they hear of you they hear somewhere else: where you look." },
  belong: { of: ["crouch.light", "speak.kind"], name: "You work here", say: "Walk, don't run, and they take much longer to see that you shouldn't be here." },
  waitforit: { of: ["crouch.cover", "shoot.answer"], name: "Wait for it", say: "Sit behind something for a moment. With your next shot everything goes slow." },
  loot: { of: ["grab.open", "shoot.through"], name: "Their gun does it too", say: "While you hold somebody with a gun, yours never runs empty." },
  bang: { of: ["grab.open", "throw.steam"], name: "Something in their coat", say: "Throw somebody you hold, and a flash goes off among the others." },
  rested: { of: ["grab.hide", "endure.hide"], name: "Sit with them a while", say: "Put somebody out with nobody noticing, and you get a mark of health back." },
  nothingleft: { of: ["endure.low", "dodge.late"], name: "Nothing left to lose", say: "On your last mark of health, dodging costs no breath." },
  lastround: { of: ["endure.low", "shoot.far"], name: "The last one counts", say: "The last round in your gun goes through everybody in its way, and hits like four." },
  playdead: { of: ["endure.low", "speak.lies"], name: "Lie there", key: "low", say: "On your last mark, crouch and don't move: they believe you are done, and look away. Once in a fight." },
  steamheal: { of: ["endure.hide", "throw.steam"], name: "Good warm steam", say: "Stay in a cloud where nobody sees you, and you get a mark of health and all your breath back." },
  wrongway: { of: ["speak.lies", "throw.fool"], name: "They went that way", say: "Whoever loses you is sure they saw you go the other way." },
  samebody: { of: ["ship.late", "dodge.late"], name: "She moves like you", say: "Dash with her just before a shot lands: it costs nothing, and she can do it again at once." },
  drinks: { of: ["ship.fire", "endure.low"], name: "She drinks it", say: "When her coils are full of their shots, a bit of her closes up again." },
}; // prettier-ignore
for (const id in MIXES) {
  const M = MIXES[id];
  SKILL_AT[id] = Object.assign(M, { id, way: M.of[0].split(".")[0], tier: 3 });
  WAYS[M.way].skills.push(M);
}
