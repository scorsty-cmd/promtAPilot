# Web Sihirbazı whiteboard — "Why Markets Crash So Fast (and How Long Recovery Takes)" (19 Dec 2026)
New vs "3 ETFs That Can Make You a Millionaire":
- Engine v8: `shake(t0, dur, amp)` — decaying camera shake on crash moments (red screen, ice cracking, "plummets", the 2020 drop). Each shake also exports a `thud` sfx cue.
- Engine v8: `alarm(t0, dur, n)` — red edge flash that pulses n times (hook "greens yield to red", "the red screen", the panic loop). Exports an `alarm` sfx cue.
- Engine v8: dolly pans — `board(..., 'pan', t, { dip: .42, panDur: 1.6 })` pulls the camera far back between boards (the "3D-ish camera dolly" note from last time). Used twice (into the red screen, into the panic loop).
- Engine v8: `count.colf(v, k)` — a counter changes colour by value (tickers flip green → red as they cross 0, a fortune turns red as it melts).
- Engine v8: `free: true` on S/T/F — the item pops in exactly on its cue, outside the hand's queue. Fixes the old problem where labels written during a long rider line squeezed the line (SELL tags, chart date labels, "4–5 MONTHS").
- Chapter boards: strip + kicker + title start ~0.7 s earlier (last time's "chapter title late" note); title maxW 1200 with heroes pushed to the edges (x≈190 / 1730) so long titles never collide.
- scenes.js helpers: `rider()` (generic version of growth(): any line, any value/format), `jag()` seeded jagged lines, `walker()` tiny walking people (crowd rushing a narrow exit), `balance()` scale whose beam + pans tilt together (emotion vs reason, market finding a new balance), bubble that inflates the whole section and pops on "fracture", balloon "risk appetite" cut by scissors and flying away, puppet strings ("fear pulls the strings"), pendulum euphoria ↔ fear, needle sweeping into the red zone then bursting.
- icons6.js: crack (seeded branching), tomb, balloon, virus, bandage, pendulum, thought bubble, ice slab, steering wheel, seesaw, bedrock, sign, warning triangle, speed lines, face (shock/greed/calm), candles(n, seed, down, H), bank2, podium.
- Audio: still no pen sound; new tense bed (Am–F–C–E, 76 BPM) at -36 LUFS; soft low thuds under shakes and a faint two-tone swell under red flashes (fx bus -38 LUFS).
- Reel: progress bar under the captions (retention), cut = the 3 causes section (120.2–192.5).
Next time: end card still lags ~2 s behind "until we meet again" (start the end card earlier or drop the recap tiles); try a true lying pose; the pendulum's pivot bar rotates with the rod — split it into two items.
