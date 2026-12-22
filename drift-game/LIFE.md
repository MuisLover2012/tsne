# Life: how to write little scenes that play in the world

People in a level can act out small scenes **while you keep control**: two runners argue and one shoves the other through a
door, someone pounds on a door, a line of people waits for the washroom. A life scene is the **same script as a cutscene**
(`CUTSCENES.md`, `ACTING.md`: cast, walks, poses, hands, moods, `say`, `door`, `sfx`) with a clock of its own, so any number
run at once, with no camera, letterbox or fade and without holding the world (`js/18v-life.js`). The bodies, hands and
touches are the cutscene engine's own (`compileScene`, `actorAt`, `castBody`).

## Writing one
Scripts are registered with `addLifeScene` (in `content/life/<level>.js`), and a level lists what starts each in `addLife`:

```js
addLifeScene(`
scene trade "A ration brick for a charge pack"
cast a = look "{'skin':12,'suit':14,'coat':true}" at 28.1 7.0 face E name "Runner" voice low
cast b = look "{'skin':3,'suit':13}" at 28.9 7.0 face W name "Runner" voice woman
cast brick = item brick at 28.1 7.0 0.45 hidden
0     a hold brick offer
1     say a "Two days of food for one charge?"
2.5   say b "It's a dead pack."
4     a give brick to b offer over 1.4
`);
addLife("berth-row", [
  { scene: "trade", near: [28.5, 7, 7] },          // starts when you come within 7 cells of (28.5, 7)
  { scene: "pound", near: [8.5, 7, 12], loop: true },
  { scene: "hobround", event: "hobround" },          // started by lifeStart("hobround") or emit("life", { name: "hobround" })
]);
```
and the level file says `life: "berth-row"`.

- **Starting:** `near: [x, y, r]` (you come within r cells), `always: true` (from the first frame), `event: "name"`
  (`lifeStart("name")`, or `emit("life", { name })`). Until it starts, the people stand where the cast lines put them.
- **Ending:** a scene plays once and stays as its last moment left it (people inside a room behind a shut door, the door shut).
  `loop: true` starts it over at its end: the script must finish where it began. Finished scenes are kept in the save.
- **When things change:** a `loop` scene with `after: "other"` (or a function that names one) does not go round again once `lifeTurn()` was called: it hurries to its
  end and goes on as that scene (an `event` one that begins just as the round one ends). The camp in the raiders' ship runs for the door that way.
- **Times:** use absolute times (`2.5 say ...`) rather than `>` chains: a life scene should be as long as it needs to be, and
  one that starts when you are 8 cells away must reach its point (a shove) while you are looking. Say lines `for` a time.
- **Doors:** `door X Y shut|open|auto [over D]` holds a door (a `hold` on `DOORS[key]`, 13a doorTick) and leaves it so when the
  scene ends. Doors held open at the start are the level's `holds: [[x, y, 0..1]]`.
- **Speech:** a `say` is a bark over the speaker's head and a mumble voice (02c) placed in the room, only when you are within
  `LIFE.ear` (9 cells). A speaker behind a door is heard muffled and not seen: cast them `hidden` with `voice muffled`.
  In a `story` scene your own lines and a radio's (`say radio "..." off`) are captions (09b): each stays until it can be read (1.3 s after its last
  word) and the next waits for it, so leave room between them; `now` cuts in on the one before (`say you "Down!" now`).
- **Sounds:** `sfx NAME [vol V] [at X Y]` plays from the scene's anchor (its `near` point, else its first person), louder when you are near, or from X Y placed by the room's own hearing (a cutter at the far lock).
- **Staging:** a scene that uses `lights`, `air`, `lamp`, `sparks`, `smoke`, `breach`, `blast`, `boots` or a `torch` is staged like a cutscene (`lifeStage`, 18v: the red light and wash, sparks, smoke, torch beams, the hit's flash). Its light stays as it ended when the scene is over; while it runs it clears the level's particles every frame, so keep one staged scene at a time. `hit` throws everyone standing and flashes (the camera shake is yours: a hold does it). `held: true` on the level's `addLife` entry: you are held in place while it plays, so it never waits for you.
- **Gates:** `T gate NAME [for D]` stops the scene's clock at T until the game opens it (`lifeGo(sceneId, NAME)`, which emits `lifegate { scene, name, timeout }`) or D seconds have passed. A scene that waits for the player to do something (the walk aboard waits for you to open her hatch: `gate hatch`) uses one; everything after it is clocked from the opening.
- **Closets:** `door closet open|shut` works in life scenes too.
- **Music:** `music TUNE at X Y [vol V] [muffled]` loops one of the cutscene tunes (`TUNES` in `js/18o-cutsound.js`: `smoky`, a band;
  `tired`, one slow horn alone) from that spot while the scene runs (`lifeMusic`, laid a loop at a time a little ahead). It is louder
  near the spot, panned by where it is from you, quieter and dull behind a wall, and gone beyond 22 cells or when you leave the room.
  `vol` scales it (a bar's background: .6); `muffled` always plays it dull, for a tune heard through a door from the next room: put a
  scene with no one in it (a hidden item in the cast) in that room's life, `near` the door (the Well's `barhorn` does this for the Dry Cell).
- **Story scenes** (`story: true` on the `addLife` entry): a scene that is for you, while you walk, look or fly as you like. A line said
  while its speaker is out of your sight shows as a caption low on the screen (js/09b-captions.js) and hops to their head when you look at them;
  `say you "..."` is your own line (cast `you` hidden: `cast you = look "{'suit':14}" at X Y hidden name "You"`), always a caption, not voiced; the
  scene's place goes with its first person (so they are drawn and heard wherever they lead); no "Talk to" on them unless they have a `chat`.
  `acted: true`: its people are worked out as often as a cutscene's, for a fast scene close by (the boarding); others are spread over frames.
  `flat: true`: its people stay on the deck whatever lies in the cells they are in (drawn things, like the wreck, raise those cells for walking).
  `ear: 40`: how far its talk carries. `skip: true`: the scene keeps up with you: a stretch between two gates you have both opened already is left
  out. `L.pace` (set by the game) runs its clock faster when you are far ahead. Never gate a scene on where you look, only on what you do.
- **Touch:** `touch`, `give`, `hold`, `release` as in `ACTING.md`. Throw someone back (a shove) with a backward walk and a
  reaction at the same moment: `venn react stumble` and `venn walk to 17.5 6.34 back ease stumble over .75` (real steps, arms
  flailing); the one who shoves puts both hands on the chest (`touch both venn.chest flat`), leans in behind them, lets go as the
  other goes, and follows through a step (`walk ... hold give`, so the arms come back from the push). Berth Row's `shove`.
- **Turning:** a walk in a life scene never snaps round (`walkFacing`, js/18t-cutact.js): they turn into its first leg before
  their steps start (a big turn waits up to 0.45 s, then they catch up), round its corners, and turn to its `face` after it.
  Give a big `face` an `over` (`face E over .8`). A loop must end where and as it began (place, facing, pose), or it jumps.
- **Overheard talk:** `${talkLines(1, [["a", "Hob been round?"], ["b", "Twice."], ["b", "!laugh"]], 8)}` writes the say lines of a
  conversation timed to be read (15 letters a second, a breath between, `!cue` is a `react`) and the scene's end 8 s after the last line. Put a
  place's extra talk in `content/life/<level>-talk.js`; a second `addLife` for a level adds to its list.
- **Talking to them:** someone standing turns to you and back after; someone seated, perched, low or with their hands on
  something (`actAnchored`: a bar, a table, a panel) stays put and turns head and chest (`ACT.turnTo`). Their mouth and hands go with
  what they say. A line may begin with what they do as they say it: `"{shrug} Never seen it."`, `"{wary lookaround} Not here."` (the reactions and
  moods of `ACTING.md`).
- **Waiting is alive:** while a scene's clock stands still (at a gate, before its start, after its end, during a talk) its people breathe, sway and
  blink (`sc.idle`), and one stopped in the middle of a walk draws in their feet. So a gate is a fine place to leave someone.
- **Sitting at a table:** put the chair and the sitter on the same spot, pulled right in: the chair's middle about 0.1
  cell (a seat's depth) past the table's edge (0.24 from a Dry Cell `tableR`'s middle, 0.38 from a club `rtable`, 0.4 from
  the end of a `desk`), facing the table's middle. Then the `table`, `rest` and `lips` arms put the forearms on the top.
  Further back and the hands hang in the air in front of the table. Smoke checks it for the Dry Cell and Berth Row.
- **People from the level:** `cast hob = hob ...` takes a person of the level's `people` (their look and voice); `look "{...}"`
  makes anyone else (see "How people look" in the README).
- Hands are checked: `cutCheck(name, undefined, sc)` runs the cutscene checker on a compiled life scene (smoke does).

## A talk acted line by line: parts
For someone who matters, the scene says what they do for each line of the talk. Put the parts right after the gate where they wait for you:

```
21.8  gate tuck
21.9  part hello                   the name of the talk's node (INTRO_DATA.meet.nodes), or of a chat (`part: "hello"` next to its text)
22.0  man look at pkg over .3      each part starts at the pose the gate leaves them in, facing you by themselves
22.8  man look at you over .8      `you` is a place: your eyes. `look free` gives the look back to the talk (at you)
24.6  part job
...
60.2  part                         no name: the end of the parts; from here the scene goes on once the gate opens
60.3  man hold pkg cradle over .8
```
- A part plays from its first moment as the line starts and waits at its end until you answer; then the next part starts there, or it is back
  at the gate. Parts are not played in the order they stand, so **each one must begin and end just as the gate finds everyone**: same place, pose, hands,
  look (`look free`), mood. A part cut short by a quick answer hurries to its end (0.15 s at least), so the hands still come home.
- The mouth and the small moves of the hands go with the words by themselves, in a part too: a part needs no `say`. A node without a part
  gets only that (and the line's tags).
- The person who talks is found by `CHAT` (`chatWith(person, scene, castId)`, 18w).
- **Something changes hands in a talk:** the answer calls `handGive`, `handTake` or `handShow` (13x) and your own hands do it; the next line and the
  next part wait for the touch by themselves.

- **A scene that goes round** (a loop without a gate) can have parts too: put them after its end, then a `part` with no name and `wait 0.05`. They are played
  from wherever the loop is and it goes on from there; the jump is eased (`lifeHop`, 18wb), so begin a part in about the loop's own pose, in the same place.
- `part NAME then OTHER`: it leaves them in the middle of something (a hand held out); the part OTHER goes on from there, whatever is said next.
- **What you chose, played out** (cells paid, a gun taken, a card turned): a deal, `js/18wb-deals.js`; watch it with `tools/deal.js`.

## A thing you take yourself
A gate named `take-ID` waits with someone holding out the thing `ID` of the cast (`hob hold cells offer`, then `34.60 gate take-cells`): in reach
of it the prompt offers "Take ..." (`TAKE_WORDS`, 18v), your hand goes there (`handTake`), and the gate opens at the touch. Hide the thing 0.01 s
after the gate; it is in your hand from then on. What it is worth is the story's to add: listen to `on("lifegate", ...)`.

## Focus: "look at this"
`focus ID [ID ...] [for D] [slow K] [zoom Z] [near R]` draws your eye to a beat that matters (the shove): your view eases round toward
the middle of those people and holds there softly, the view closes in a little on far ones (`zoom`, default .14, scaled by how far
they are), the rest of the place hushes (other scenes' talk is not barked, their sounds and music go quieter: `lifeHush`) and time
slows a touch (`slow`, default .85; 1 for none). It is never a cut: it only adds a gentle turn to your own looking, so you keep walking
and a small move of the mouse is drawn back. A hard flick (or the stick) breaks free and it stops pulling at once. It takes hold only
within `near` cells (12) of something of it you can see, and lets go at `focus off`, after `for D`, or at the scene's end; put the
`focus off` where the beat ends (the shove: when the door has shut). While it holds, that scene's people are acted every frame
outside the life's build budget, like a cutscene's (`sc.vip`, 18t actModel). Code: `js/18v-focus.js` (`ATTN`).

## Also in this file: the level's decay
`fx` in a level: `{ k: "steam", x, y, z, dir, rate, speed, haze }` (a leak with real steam and haze), `{ k: "sparks", x, y, z, dir,
every: [min, max], n }` (a bursting panel, with a light flash), `{ k: "short", x, y, z, dir, every }` (a shorting panel: fits of
cracks with sparks, a blue-white flash and a zap), `{ k: "drip", x, y, z, every }` (a drop falls from z and splashes, with a plip). They run only
within 16 cells of you.

## From code
`lifeStart(id)`, `lifeOf(id)` (`.state`: wait, run, done; `.t`), `LIFE.list`, `LIFE.speakers`, `lifeInit()` (after every room
reset). Events: `lifedone { name }` when a scene ends, `lifeat { scene, name }`
when its clock reaches a shut gate (they are waiting for you), `lifegate` when one opens. Draw hooks: `lifeShadows`, `lifeDraw` (13-walk `drawBodies`).
