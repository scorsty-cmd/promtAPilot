# Whiteboard engine (Web Sihirbazı)

Hand-drawn whiteboard explainer engine used for the Web Sihirbazı English money videos.
Every frame is a pure function of `t` (Canvas2D, rendered headless with Playwright + Chrome).

## Files
- `engine.js` – stroke/text/fill items, `focus()` camera push-ins, rolling number counters (`T` with `count`), `maxW` auto-fit text, timing solver (anchors drawings to spoken words), camera pans, eraser wipes, drawn hand + eraser, paper texture, `exportSched()` for audio.
- `icons2.js` … `icons7.js` – extra doodles added per video (import the newest, icons7.js, to get all of them).
- `lib.js` – doodle library (incl. `walkFrames`/`walkAnim` walk cycle): shapes, arrows, marks (sweat, !, ?, zz), the recurring character `guy()` (blue shirt, red tie) and ~50 icons.
- `film.html` – 1920×1080 film page. `reel.html` – 1080×1920 Reel (pen-following crop, word-by-word captions, end card).
- `projects/<name>/scenes.js` – the storyboard of one video (word-time anchors). `audio.py` – voice + pen scribble + eraser + whoosh + chapter chime + Karplus-Strong guitar, -14 LUFS, saves stems. `caps.json` – caption chunks. `improvements.md` – what was new and what to try next (READ FIRST).
- `tools/render.py` – `stills|sched|video <page> ...` (serve root = folder that contains `whiteboard/`). `tools/tr.py` – faster-whisper word timestamps. `tools/sheet.py` – contact sheet. `tools/debug.py <page>` – page errors + timing-lag warnings without rendering.
- `fonts/shantell.ttf` – Shantell Sans (OFL).

## Workflow
1. `python3 tools/tr.py <voice files>` → word times (or a project `prep.py` that also inserts pauses before chapters, see invest-2027). 2. Copy a project folder, write `scenes.js` with anchors. 3. `render.py stills` → check sheets, fix. 4. `render.py sched` → `audio.py`. 5. Render parts in parallel, concat `-c copy`, mux audio.

## Engine v7 (Dec 2026, ETF video)
`ride()`/`follow()`/`polyAt()` for curves with a riding counter and a camera that follows the tip; items auto-sorted by time before scheduling. See projects/etf-millionaire/improvements.md.

## Engine v8 (Dec 2026, market-crash video)
`shake()`, `alarm()`, dolly pans (`opt.dip`), `count.colf`, `free: true` items (pop in on cue without squeezing the hand's queue). See projects/market-crash/improvements.md.

## Engine v9 (Dec 2026, minimalist-money video)
`hud()` screen-space overlays (CASH KEPT meter), `anim.blur`, `anim.sx`, `every()` repeating motion. See projects/minimalist-money/improvements.md.

## Engine v10 (Dec 2026, average-american video)
`O()` painted objects / living actors + `art.js` (main character `person()`, houses, SUV, phone, iceberg…), attention camera, gradient fills. Run `tools/scan.py PAGE .1` before rendering. See projects/average-american/improvements.md.
