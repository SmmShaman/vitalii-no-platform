---
name: feature-motion
description: Make a vitalii.no feature clip (1280×720, voice-synced) by writing ONE content file, shots/<id>.scene.json. Use when planning, writing or fixing a feature clip.
---

# feature-motion: write the content, the kit draws it

You write `src/compositions/feature-demos/shots/<id>.scene.json`, plus `shots/<id>.json` when a scene
plays a recording. The kit owns every position, size, colour and time: no TSX, no Root.tsx, no render.
This file is all you need to read. Then run, until it prints nothing:

`node tools/check-scene.cjs <id>`  (each line names a field and the fix; exit 2 = the check broke, report it)

```json
{"id": "b25", "product": {"name": "Boytasks", "gloss": "kids finish tasks to unlock YouTube"},
 "layout": "rail", "mood": "dawn",
 "beats": [
  {"beat": "b1", "claim": "A quick pass could run all night", "scene": "live", "shot": "remote",
   "note": "One tap opens the TV with no tasks done"},
  {"beat": "b2", "claim": "Nobody checked the meter", "scene": "statement",
   "text": "Like a parking meter that never expired after the car left", "mark": "never expired"},
  {"beat": "b3", "claim": "Now it ends by itself", "scene": "compare",
   "before": {"label": "Before", "text": "Up to 12 hours"}, "after": {"label": "Now", "text": "60 minutes at most"}},
  {"beat": "b4", "claim": "Two signals guard the lock", "scene": "effect", "effect": "hubRouting",
   "data": {"inputs": ["Kid seen on camera", "TV stops answering"], "hub": "One small Worker", "output": "The TV locks"}},
  {"beat": "b5", "claim": "Twelve times shorter", "scene": "number",
   "value": 60, "unit": "minutes", "from": "12 h", "label": "is the longest a parent pass can last"}]}
```

- `beats`: the beats of `vo-scripts/feature-vo/vo-<id>.json`, same names and order.
- `product`: name ≤ 22 characters, gloss ≤ 60: what it does for a person, in plain words.
- `claim` ≤ 40: the beat's point, always on screen. Not a copy of the scene's text.
- `layout`: `band` (claim bar below), `rail` (dark column left), `railRight` (coloured column right), `hero`
  (dark frame, claim on top). `mood`: `dawn`, `sand`, `slate`, `mint`, `violet`.
  Use what the task gives.

## Which scene: what does the sentence say?

| The sentence says… | Scene, or `effect` by name |
|---|---|
| what the product is or does, and it has a public page | `live` (the real page) |
| what the program did, and there are log lines | `log` (the real lines) |
| it was X, now it is Y | `compare`; with 2–3 consequences: `handoffExplain` |
| one number is the point | `number` (`from` = the old value); a percentage: `percentRing` |
| a feeling, an analogy ("like a…"), a verdict | `statement` with `mark` |
| several checks, parts, steps, reasons | `list` |
| a cause and its proof | `split` |
| a wrong phrase corrected | `copyCorrection` |
| one claim with 2–4 short facts around it | `cornerTags` |
| several sources into one place, out to results | `hubRouting` |
| 3–4 stages with an outcome | `pipelineFlow` (`band`, `hero` only), else `list` |
| A against B on one number / on 2–3 numbers | `ratioBars` / `groupedBars` |
| 2–5 values / 3–8 points in time | `sequentialBars` / `lineTrend` |
| parts of one whole, in percent | `compositionStrip` |
| a result against a limit or goal | `targetOverrun` |
| costs summed | `costLedger` |
| dated steps | `timelineNodes` |
| claims that pass, fail or are unclear | `statusFocus` |
| options against abilities | `featureMatrix` |
| a real person's exact words | `quoteMarker` |
| the story in 2–5 words (first or last beat) | `titleTakeover` |

At least 3 different scenes in a clip, no effect twice, no scene (except `effect`) twice in a row.
Prefer effects not in the task's `Recent effects`.

## Scene fields (numbers = maximum characters, `?` = optional)

- `live`: `shot` (a name in shots/<id>.json), `note?` 80.
- `log`: `title` 36, `lines` 3–8 of `{"t?": 8, "text": 70, "tone?": "ink|muted|danger|success|accent"}`.
- `statement`: `text` 90, `sub?` 90, `mark?` 30 (an exact part of `text`, gets underlined).
- `compare`: `before` and `after` = `{"label": 18, "text": 36}`, `points?` 1–3 of 36.
- `number`: `value` (number, or text of 8), `unit?` 12, `from?` 8, `label` 70. A plain number counts up.
- `list`: `title?` 40, `items` 2–5 texts of 48.
- `split`: `left`, `right`: each a `live`, `log`, `statement`, `number` or `list` without `claim`,
  texts about half as long.
- `effect`: `effect`, `data`. Only these effects and fields exist here: where the task's catalog differs, this table wins.
  No word over 12 letters.

| effect | data (a/b = limit in band, hero / in the rails) |
|---|---|
| `titleTakeover` | `title` 28, `kicker?` 40 |
| `copyCorrection` | `wrong` 26/18, `right` 26/18, `label?` 16 |
| `quoteMarker` | `quote` 110, `highlight?` 40, `source?` 44 |
| `cornerTags` | `statement` 32/44, `tags` 2–4 of 20 |
| `handoffExplain` | `from` 28, `to` 28, `points` 2–3 of 36 |
| `hubRouting` | `inputs` 2–5 of 20, `hub` 18, `output?` 20 or `outputs?` 1–4 of 20 |
| `pipelineFlow` | `steps` 3–4 of 16, `result?` 20 or `results?` 1–3 of 20, `system?` 20 |
| `ratioBars` | `a`, `b` = `{"label": 18, "value": >0}`, `title?` 34/26, `unit?` 8, `caption?` 18 |
| `groupedBars` | `series` 2 of 16, `metrics` 2 (rails 2–3) of `{"label": 24, "unit?": 8, "a": n, "b": n}` |
| `sequentialBars` | `items` 2–5 of `{"label": 14, "value": n}`, `title?` 32/26, `unit?` 8 |
| `lineTrend` | `points` 3–8 of `{"label": 8, "value": n}`, `title?` 34/26 (name the unit here), `conclusion?` 56 |
| `compositionStrip` | `items` 2–4 of `{"label": 18, "value": percent}`, `title?` 34/26 |
| `targetOverrun` | `label` 36/26, `value` n, `target` >0, `unit?` 8, `targetLabel?` 22 |
| `percentRing` | `value` 0–100, `label` 48/30, `threshold?` 0–100, `notes?` 1–2 (rails 1) of 60 |
| `costLedger` | `lines` 2–4 of `{"label": 30, "value": n}`, `title?` 34/26, `unit?` 10, `totalLabel?` 18 |
| `timelineNodes` | `nodes` 3–5 (rails 3–4) of `{"date": 8/6, "label": 32}`, `activeIndex?` from 0 |
| `statusFocus` | `claims` 2–3 of `{"text": 38, "verdict": "yes\|unclear\|no"}`, `title?` 32 |
| `featureMatrix` | `options` 2–3 (rails 2) of 14, `rows` 2–4 of `{"label": 18, "values": [text 16 or true/false]}` |

## Recordings: `shots/<id>.json`

```json
{"id": "b25", "viewport": {"width": 860, "height": 500}, "dsf": 1.25, "shots": [
 {"name": "remote", "url": "https://kids.vitalii.no/remote", "frames": 295,
  "scroll": [[0, 0], [294, 460]], "mouse": [[0, 430, 200], [294, 430, 320]], "clicks": [120]}]}
```

- Only URLs verified in the task. One viewport for the file (a wrong one makes the page tiny):
  rails 860×500; `band`, `hero` 960×360; in a `split` 560×360 (rails, with a note: 540×270).
- `frames` = the beat's length. `scroll` = `[frame, y]`, `mouse` = `[frame, x, y]`; the last keyframe is at most `frames` − 1.
- On github.com keep the mouse below y = 90.

## Script rules (a stranger must understand the clip)

1. b1 says in plain words what the product is and for whom.
2. A public page exists → at least one `live` of the product itself. The last beat never plays the feature's own
   article or the hub `/features`: end on the product, the result or the number.
3. The picture shows what the voice says at that moment, with the SAME numbers and names. Voice says "sixty" → 60 is
   on screen in that beat.
4. Only facts from the feature text, its commits and the given log lines. No fact → another scene. Never invent a value, date or quote.
5. Every tech term gets a gloss of up to five words the first time ("Worker, a small cloud program"), or stays out.
6. English only. Translate foreign log lines and button names.
7. Too long? Rewrite shorter, do not abbreviate.

## Repairing an old hand-placed clip

Only without a `.scene.json`: a panel that stays on screen is a constant `SIDEBAR = {x, y, w, h}`; every `MotionInsert`,
`LiveBackdrop` (`area`), `LiveWindow`, `LogWindow` (`win`) gets the free rectangle beside it. Check: `node tools/check-motion.cjs <file.tsx>`.
