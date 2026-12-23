// ===== backgrounds: you are a runner; this is how you became one. What each can do lives where it is used: ask isFrom(id) =====
const BACKGROUNDS = {
  hauler: { name: "Dock hauler", say: "You carried freight until the lane cut your crew. Dock people know your face.", can: "Lift and shove what others can't. Dockers talk to you." },
  fallen: { name: "Fallen house", say: "You grew up in the upper rings. Then your family lost its name.", can: "You know how the rich talk and what they hide. The Row does not trust you." },
  guard: { name: "Walked-off guard", say: "You wore the lane guard's coat. One night you put it down and left.", can: "You know their rounds and their orders. Some of them know you." },
  thief: { name: "Row thief", say: "You ate from other people's pockets. One of them hired you instead.", can: "Quick hands and quiet feet. Shopkeepers watch you." },
  choir: { name: "Child of the choir", say: "The keepers of the Long Drift raised you. You stopped singing.", can: "Believers open their doors to you. You know the old words." },
  tinker: { name: "Tinker", say: "You mended old machines that nobody may touch. You got caught once.", can: "You can wake or break a machine. The faithful fear you." },
}; // prettier-ignore
