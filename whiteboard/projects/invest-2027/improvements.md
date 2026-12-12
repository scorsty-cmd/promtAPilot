# Web Sihirbazı whiteboard — "4 Investments for 2027" (12 Dec 2026)
New vs "Rich Dad Poor Dad: 4 Lessons":
- prep.py: voice is re-timed with ~1–2 s of breathing room before each chapter title (cuts only in the recordings' digital silence), so the eraser wipe never runs over speech; words.json is built on that new timeline.
- Engine: `focus()` camera push-ins on key numbers ($90,000, $700,000, 10–15 year crossover, WEALTH), auto-limited so they never overlap a pan or erase.
- Engine: rolling number counters (`T(..., {count})`): $0 → $90,000, and $25 → $700,000 counted on an exponential curve so it feels like growth.
- Engine: `maxW` auto-fit text — labels shrink to fit their tiles/stamps instead of spilling out.
- lib.js: walk cycle (`walkFrames` + `walkAnim`) — the character walks "the long run"; head-turn frames for the confused hook character; waving end-card character.
- Multi-part animations (outline + fill + detail) now run on one absolute clock (`anim(_, t)`), so rolling snowballs and walkers stay in sync.
- icons3.js: crypto coin (generic B, no logo), ETF basket, wallet, keys, brick wall, network, rocket, price tag, credit card, drop, sparkle, hourglass, piggy.
- Audio: pen sound removed completely; music bed rewritten (Em–C–G–D, 76 BPM) and kept barely audible (-36 LUFS, ducked under voice); soft eraser/whoosh/chime at -38 LUFS.
Next time: per-chapter hero illustration that keeps growing across boards; a few faster "pop-in" stamps for numbers; try a second character for contrast scenes; plan the end card so nothing lags (draw the character first).
