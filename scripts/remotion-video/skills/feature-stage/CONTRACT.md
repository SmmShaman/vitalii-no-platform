# Contract: the acted stage (shots/<id>.stage.json), as built

For whoever maintains the kit. The agent that writes stage files reads only SKILL.md.

- `src/compositions/feature-demos/stage-kit.tsx`: `<StageClip spec vo/>` and `planStage(spec, vo)`; parts in `stage-kit/`.
- `tools/check-stage.cjs <id> [--spec path] [--vo path]`: runs the same `planStage`. Exit 0 fine, 1 problems, 2 could not run.
- One persistent world per clip: a beat changes state, it never swaps a slide. The spec says who, what, when; the kit owns
  every coordinate, size, colour, easing. The state at frame f is a pure function of the plan.

## Where things live
| file | holds |
|---|---|
| `vocab.tsx` | every prop kind, verb, person act, screen view as data. The planner and the checker follow it |
| `plan.tsx` | simulates the acts in time order: position, hands, reach, seats, camera, bubbles; writes the problems |
| `people.tsx` | puppets: two-bone limbs, walk phase from distance, moods as blended vectors, `joints()` shared with held things |
| `props.tsx`, `screens.tsx`, `sets.tsx` | the drawings |
| `util.tsx` | anchors, key tracks, daylight ramps, palettes |

New prop = one entry in `PROPS` + one drawing in `DRAW_PROP`. New verb = one entry in `verbs`. Then update the lists in SKILL.md by hand.

## Where the build differs from the first draft of this contract
- `rewind` takes `keep: [prop ids]`: the new or changed prop survives with its current state. It lasts 46 frames; the old take plays backwards.
- Start is `on` (word, `word#2` = second occurrence) or `t` (0..1). Acts that last take `until`, same notation.
- `clock spin(to)` and `ticket count(to)` start from the current value, there is no `from`. `time` is also an act.
- `door` state `handle: "yes" | "no"`. `sit` takes `at` (`on` is the timing word).
- `cast.at` may be a prop id (beside it, or on its seat) or "off". `props.at` may be "on:<desk, table, tv>".
- `cards` became `queue` (letters on legs, first at the anchor, f2..f5). `aside` (since 26.12) makes the first letter jump to a prop; its landing point is worked out in `propAt`.
- Added: camera `wake`/`doze`, screens `timer`/`count`/`dim`, `gauge.limit`, sink, plant, letter, towel, film, key, parcel, mug,
  sofa, chair, desk, table; people `work`, `dry`, `read`, `dress`.

## Invariants worth keeping
- Words in the world are drawn only at 20 px or more on the frame, else as bars; things half out of the frame show bars too.
- Below y 640 is the strip for title, captions and the rewind badge. Bubbles stay above it.
- Beam behind people, brackets in front of them. Actors stand in front of floor props, so standing in front of one is a problem.
- React keys of siblings must be unique strings: a duplicate key once left old eyes on the face in renders, while stills looked right.
