# Drift: sound

Part of the game's notes; the index of all notes is `README.md`. File names here are from `drift-game/`.

## How places sound (`js/02b-acoustics.js`, how to use it in `SOUND.md`)
Nothing is tuned per room. Every sound in the world is put together from what made it, the place it's heard in (worked
out from the walls' material and the room's size, from the level's rects) and where it happened (distance, side, and
whether a wall is in the way). A level lists its areas under `acoustics.zones` (the training deck: steel hull, grating in
the south corridor, a padded gallery on matting, a booming cargo bay in the yard, a wood-panelled shop and a dirt garden).
Floors that sound different get their own look (`FLOOR_TEX` in 04-floors). Out on a spacewalk there's no air: shots
are silent and only strikes on the hull close by are felt as a dull knock. Footsteps (yours and guards') go through two
high-pass filters at `STEP_HP` (130 Hz, 02-audio) so the boot thud and its echoes don't build into a low drone on headphones.

## How people talk (`js/02c-mumble.js`, how to use it in `SOUND.md`)
Nobody's voice is recorded. Each line is turned into mumble speech as it types out: a buzz through three vowel bands,
one sound per group of vowels, the rhythm from the typewriter (commas and stops pause) and the tune from the punctuation
(a question rises, "!" starts high, "..." trails off, CAPITALS shout). Each part of the station has its own tongue: the
corp guards' clipped, flat drill-speak through gritty helmet speakers that click on and hiss off, the market's sing-song
drawl, the dockhands' low creaking grumble. Who someone is shifts their voice: size, age, temper (the reckless fast and
loud, the timid high and breathy) and drill (drilled guards speak flat). Barks type out over heads in step; in the talk
box, Enter/E/Space shows the whole line at once and the voice stops.
