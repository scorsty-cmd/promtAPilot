# Web Sihirbazı whiteboard — "Why Giant Companies Buy Back Their Own Stock" (13 Dec 2026)
New vs "4 Investments for 2027":
- Engine v6: `along(pts, t0, dur)` path-follow anim (coins pocket→pocket, $ and share certificates flying company↔market, roller-coaster cart tilting with the track, magnifier sweeping a report).
- Engine v6: `pop(x, y)` spring-in with overshoot for stamps/numbers (`stamp()` helper in scenes.js), and `fadeAt(t0, to, d, dy)` to fade/drift items out (20 bought-back shares, the 5-slice pie, SELL arrows).
- lib.js guy(): `glasses`, `hair: 'side' | 'bob'`, `tie: false`, `noLegs` (characters sitting behind a table). Three-character boardroom; recurring CEO (glasses, grey suit) and a woman investor.
- icons4.js: factory, smoke puff, pants with pockets, safe, flame, newspaper, target, cart, crowd, pie + slice, table, gauge needle, down arrow, magnifier, chartDown.
- Looping ambient motion: chimney smoke, spinning gear, flickering flame, ringing alarm, gauge needle swing.
- Share grid 10×10 → 80 with live counter, EPS $1.00 → $1.25 counter with camera push-in.
- Audio: still no pen sound; new music bed (D–A–Bm–G, 80 BPM) at -36 LUFS.
- reel.html: end-card line is a URL param (`x1`), no more hard-coded text.
- prep.py: segment list built from cut points + one pause constant; `words_on_timeline()` shared with caps.py.
Next time: give chapter boards their own small hero doodle beside the title; try a slow "camera follows the moving object" focus for along() moves; end card still slightly crowded — start it 1 s earlier.
