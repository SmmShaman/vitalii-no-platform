# feature-factory — the nightly clip factory (mirror)

The LIVE copy runs on the Contabo VPS: `/root/feature-demos/factory.py`, started by
`feature-factory.timer` at 01:00 CEST (log: `/root/feature-demos/factory.log`).
This directory is a mirror committed for review and history; after editing here,
`scp` the file to the VPS and run `python3 factory.py --plan` there to see the
night's picks without waking the agent.

Rules it implements: `CLAUDE.md` (project root) and `docs/feature-demos-pipeline.md`.

Since the evening of 2026-12-25 a clip starts from a scenario and is acted on a stage: see "New clips are acted
episodes" in `docs/feature-demos-pipeline.md`. The paragraph below is the state of that morning.

Since 2026-12-25 the agent writes content (`shots/<id>.scene.json`) and the host generates the
composition; `python3 factory.py --only=<id> --no-publish` runs the whole chain for one feature
without touching R2, the database or the live clip and leaves the mp4 in
`/root/feature-demos/compare/`.
