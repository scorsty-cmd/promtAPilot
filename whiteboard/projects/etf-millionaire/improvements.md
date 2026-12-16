# Web Sihirbazı whiteboard — "3 ETFs That Can Make You a Millionaire" (16 Dec 2026)
New vs "Why Giant Companies Buy Back Their Own Stock":
- Engine v7: `ride(ref, pts)` — a dot and a live dollar counter sit on the tip of a growth curve while the hand draws it (count `{ref, val}` reads the value from the curve's height, so the number always matches the line).
- Engine v7: `follow(ref, pts, z)` — the camera follows the tip of that curve (the "camera follows the moving object" note from last time), then eases back.
- Engine v7: items are sorted by time before scheduling, so scenes.js can be written by layout instead of strict spoken order (no more 5 s lags); W() looks back 12 s.
- Engine v7: counters accept `t0` / `ease` (linear month counter), `growth()` helper in scenes.js (axes + rider + follow + area fill after the line).
- Chapter boards: 3-step ETF strip with labels (QQQ · VTI · SCHD), big ticker title, a hero doodle on each side of the title (last time's note).
- New looks: yellow highlighter swipes behind key words (layer 0, translucent), looping coin drops into a jar with a live month counter, rain loop + flickering lightning, spinning snowball cycle, floating "+$" from a coin pile, rising hearts.
- New characters: Dennis (27, side parting, green hoodie) and Melissa (29, bob, pink); seated pose with a chair.
- icons5.js: moon, star, lotto ball, candlestick monitor, mug + steam, chip, rain cloud, coin stack, 3-arrow cycle, paycheck, money tree, sun, shopping cart, dice, snail, finish line, ladder, building(w,h), heart, exit door, squeeze marks, jar fill shape.
- Audio: still no pen sound; new music bed (F–C–Dm–B♭, 84 BPM) at -36 LUFS; very soft coin clinks on every coin landing (fx bus -38 LUFS).
- End card starts ~1 s earlier with a 3-ETF recap; 3 s hold at the end.
- tools/debug.py prints page errors/lag warnings without rendering.
Next time: SCHD chapter title still ~1.5 s late (narration names it fast) — start chapter strips earlier or skip the sub line; try a true seated/lying pose for "relaxing" scenes; maybe one short 3D-ish "camera dolly" between chapters.
