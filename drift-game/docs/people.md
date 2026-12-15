# Drift: the market's people

Part of the game's notes; the index of all notes is `README.md`. File names here are from `drift-game/`.

## The market's people (`js/13j-people.js`, talking in `js/13k-talk.js`)
**Their day.** Each person loops through tasks at named spots (`market`, `people` in `content/levels/training-deck.js`). Quay minds
the stall, restocks and sweeps. Dace watches the door, walks the floor and stops to chat with Pell. Pell buys a ration
brick, eats on the bench, chats with Dace and looks out the window. Paired tasks wait for the other person (a sale
needs Quay at the stall), and the two trade lines while they do it. Now and then each calls out to the room.

**Talking.** Press E on a calm person. The world holds still, the camera glides from your eye to a close-up over
their shoulder, and black bars slide in. Their words show in a panel with numbered answers (number keys, click, or
pad d-pad and A; Esc or B leaves). Quay sells charge packs, noise-makers and stims for power cells (you start with 40; shown
bottom right). Dace tells you about the market and the Unvoted. Pell talks about the berth they're saving for, and you
can give them power cells, which the others notice. What anyone says depends on how they feel about you.

**What they notice.** Gunshots (a silenced one only within 3 m), your gun pointed at them while you aim, rounds passing
close, and anyone being hurt or killed (seen, or heard screaming; a silent takedown only right beside them). They also
find bodies, guards' or their own, as they go about their day. Each person keeps how they feel about you (`disp`,
0 to 100) and how scared they are (`fear`). Harm to someone they're close to (`bonds`) counts two or three times over.

**How each one reacts.**
- **Pell** runs for the corner furthest from you, cowers there and screams for the warden, who comes running.
  Afterwards Pell backs away from you and won't talk while scared.
- **Quay** ducks when trouble starts. With you close and armed, or your gun on her, she puts her hands up and you can
  rob the till (60 power cells and some charge packs). Once you step away she runs to tell Dace. While robbed or scared she
  won't trade; give the power cells back and she'll calm down.
- **Dace** draws and checks out trouble. Keep a gun on her and she warns you once, then fights. She fights straight
  away if you hurt or kill anyone. After a robbery she walks up to settle it: give the till back, lie (it works as
  often as she trusted you), or refuse and fight. Fighting, she becomes a full guard with the whole combat AI, but
  she never raises the Unvoted's alarm.
- After about 20 quiet seconds they go back to their day. Their feelings about you stay.

**Attacking them.** They take everything a guard does: headshots, the ×2 sneak shot on someone going about their day,
strikes, silent takedowns from behind, dragging the body. They flinch when hit. Hurting one turns the others against
you, more so if they were close.
