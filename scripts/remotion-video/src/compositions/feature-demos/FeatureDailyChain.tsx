// FeatureDailyChain — feature j66 — 1280x720, 913 frames @ 30fps, VOICE-SYNCED.
// archetype 6 sidebar, mood violet.
//
// Scanning, scoring, and queueing jobs used to run on three separate cron
// clocks that knew nothing about each other, so a job found in the morning
// could sit unscored for hours waiting on the wrong clock. A fixed 260px left
// column carries the running claim for the whole clip — brand plate on top,
// one headline that CUTS (never fades) to the next beat's claim, a five-dot
// progress tracker at the foot. The stage to its right is the only thing that
// changes, one catalog effect per beat, data taken verbatim from
// shots/j66.motion.json:
// b1  15-213  "three separate clocks that knew nothing about each other"
//             timelineNodes over LiveBackdrop shot="page"
// b2 213-375  "a job found at 9 a.m. could sit unscored for hours"
//             cornerTags over LiveBackdrop shot="hub"
// b3 375-528  "chained all three into one script, once a day"
//             pipelineFlow over LiveBackdrop shot="actions"
// b4 528-682  "if one stage fails, it logs the problem and keeps going"
//             handoffExplain, drawn only — no commit shown
// b5 682-913  "scanned, scored, and queued in one run — instead of six hours"
//             ratioBars, drawn only, holds to END (gate 2: never the feature
//             page or hub as the last beat)

import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { MOODS, PaletteProvider, usePalette } from "./bright-theme";
import { fontFamily } from "./bright-primitives";
import { MotionInsert, LiveBackdrop, Arrive, cut } from "./motion-primitives";
import shotsFile from "./shots/j66.json";
import motionFile from "./shots/j66.motion.json";

const B1 = 15;
const B2 = 213;
const B3 = 375;
const B4 = 528;
const B5 = 682;
const END = 913;

/** Brightened violet (mood default #5B37D4 reads muddy on the dark plate). */
const ACCENT = "#9B82FF";
const STAGE = "#140F2B";

type Beat = { beat: string; effect: string; backdrop: string | null; data: Record<string, unknown> };
const BEATS = (motionFile as { beats: Beat[] }).beats;
const dataFor = (id: string) => BEATS.find((b) => b.beat === id)!.data as Record<string, unknown>;

// Sidebar geometry (archetype 6) — full-height left column, stage to its right.
const SB = { x: 0, y: 0, w: 260, h: 720 };

const Sidebar: React.FC = () => {
  const frame = useCurrentFrame();
  const P = usePalette();
  if (frame < B1) return null;

  const dots = [B1, B2, B3, B4, B5];

  return (
    <>
      {/* Arrive's wipe clip-path is computed against the full composition
          frame (useVideoConfig), so it must be a direct child of the
          full-frame stage — nesting it inside the 260px-wide column div
          clips it to nothing. */}
      <Arrive at={B1 + 4} kind="wipe" box={SB} dur={0.45}>
        <div style={{ position: "absolute", left: 0, top: 0, width: SB.w, height: SB.h, background: P.card, borderRight: `2px solid ${P.border}` }} />
        <div style={{ position: "absolute", left: 26, top: 40, width: 210, fontSize: 14, fontWeight: 800, letterSpacing: 2, color: P.accent }}>
          JOBBOT NORWAY
        </div>
        <div style={{ position: "absolute", left: 26, top: 64, width: 210, fontSize: 12, fontWeight: 500, color: P.muted, lineHeight: 1.3 }}>
          Scan, score, and queue jobs on its own
        </div>
        <div style={{ position: "absolute", left: 26, top: 104, width: 208, height: 2, background: P.border }} />
      </Arrive>

      <div style={{ position: "absolute", left: 0, top: 0, width: 260, height: 720, fontFamily }}>
      {cut(frame, B1, B2) === 1 && (
        <div style={{ position: "absolute", left: 26, top: 150, width: 210 }}>
          <div style={{ fontSize: 26, fontWeight: 800, color: P.danger, lineHeight: 1.2 }}>Three clocks, no idea about each other</div>
          <div style={{ fontSize: 14, fontWeight: 600, color: P.muted, marginTop: 10 }}>Scan, score, queue — all on their own schedule</div>
        </div>
      )}
      {cut(frame, B2, B3) === 1 && (
        <div style={{ position: "absolute", left: 26, top: 150, width: 210 }}>
          <div style={{ fontSize: 28, fontWeight: 800, color: P.ink, lineHeight: 1.15 }}>Found at 9 a.m., scored past noon</div>
          <div style={{ fontSize: 14, fontWeight: 600, color: P.muted, marginTop: 10 }}>Stuck waiting on the wrong clock</div>
        </div>
      )}
      {cut(frame, B3, B4) === 1 && (
        <div style={{ position: "absolute", left: 26, top: 150, width: 210 }}>
          <div style={{ fontSize: 28, fontWeight: 800, color: P.accent, lineHeight: 1.15 }}>One script, once a day</div>
          <div style={{ fontSize: 14, fontWeight: 600, color: P.muted, marginTop: 10 }}>Scan, score, queue — chained back to back</div>
        </div>
      )}
      {cut(frame, B4, B5) === 1 && (
        <div style={{ position: "absolute", left: 26, top: 150, width: 210 }}>
          <div style={{ fontSize: 26, fontWeight: 800, color: P.ink, lineHeight: 1.2 }}>One stage fails, the rest keep going</div>
          <div style={{ fontSize: 14, fontWeight: 600, color: P.muted, marginTop: 10 }}>Logged, never blocking</div>
        </div>
      )}
      {cut(frame, B5, END) === 1 && (
        <div style={{ position: "absolute", left: 26, top: 150, width: 210 }}>
          <div style={{ fontSize: 30, fontWeight: 800, color: P.success, lineHeight: 1.15 }}>1 run, not 6 hours</div>
          <div style={{ fontSize: 14, fontWeight: 600, color: P.muted, marginTop: 10 }}>Scanned, scored, queued together</div>
        </div>
      )}

      <div style={{ position: "absolute", left: 26, top: 656, width: 210, display: "flex", gap: 12 }}>
        {dots.map((at, i) => (
          <div
            key={i}
            style={{
              width: 11,
              height: 11,
              borderRadius: "50%",
              background: frame >= at ? P.accent : "transparent",
              border: `2px solid ${frame >= at ? P.accent : P.border}`,
            }}
          />
        ))}
      </div>
      </div>
    </>
  );
};

/** b4/b5 fill helper — a single verbatim-text chip, entering once and holding
 * for the rest of the beat, placed clear of the sidebar (x>=300) and clear of
 * the catalog effect's own centered/camera-panned content. */
const FillChip: React.FC<{ at: number; x: number; y: number; w: number; text: string }> = ({ at, x, y, w, text }) => {
  const box = { x, y, w, h: 64 };
  return (
    <Arrive at={at} kind="rise" box={box}>
      <div
        style={{
          position: "absolute",
          left: x,
          top: y,
          width: w,
          padding: "12px 18px",
          background: "rgba(10,8,24,0.78)",
          border: `1.5px solid ${ACCENT}`,
          borderRadius: 4,
          fontFamily,
          fontSize: 15,
          fontWeight: 700,
          color: "#EDEBFF",
          lineHeight: 1.3,
        }}
      >
        {text}
      </div>
    </Arrive>
  );
};

const Inner: React.FC = () => {
  const frame = useCurrentFrame();
  const b4 = dataFor("b4") as { points: string[] };
  const b5 = dataFor("b5") as { a: { label: string; value: number }; b: { label: string; value: number }; caption: string };
  return (
    <AbsoluteFill style={{ background: STAGE }}>
      {/* b1 — three clocks that know nothing about each other, over the feature's own page */}
      {cut(frame, B1, B2) === 1 && <LiveBackdrop file={shotsFile} shot="page" from={B1} hold={B2 - B1} />}
      <MotionInsert effect="timelineNodes" from={B1} dur={B2 - B1} accent={ACCENT} plate={0.7} data={dataFor("b1")} />

      {/* b2 — a job found at 9 a.m. sits unscored for hours, over the features hub */}
      {cut(frame, B2, B3) === 1 && <LiveBackdrop file={shotsFile} shot="hub" from={B2} hold={B3 - B2} />}
      <MotionInsert effect="cornerTags" from={B2} dur={B3 - B2} accent={ACCENT} plate={0.7} data={dataFor("b2")} />

      {/* b3 — chained into one script, once a day, over the GitHub Actions runs.
          Plate lowered from 0.7 so the live "actions" recording reads through
          clearly instead of sitting almost black (Wave C fill fix). */}
      {cut(frame, B3, B4) === 1 && <LiveBackdrop file={shotsFile} shot="actions" from={B3} hold={B4 - B3} />}
      <MotionInsert effect="pipelineFlow" from={B3} dur={B4 - B3} accent={ACCENT} plate={0.42} data={dataFor("b3")} />

      {/* b4 — one stage fails, the rest keep going. Drawn only — no commit shown.
          HandoffExplain's own points sit far right and only appear in the back
          half of the beat; two early verbatim chips (its own points[0]/points[2])
          fill the otherwise-empty stage from the start (Wave C fill fix). */}
      <MotionInsert effect="handoffExplain" from={B4} dur={B5 - B4} accent={ACCENT} plate={0.6} base={STAGE} data={dataFor("b4")} />
      {cut(frame, B4, B5) === 1 && (
        <>
          <FillChip at={B4 + 10} x={300} y={560} w={420} text={b4.points[0]} />
          <FillChip at={B4 + 24} x={760} y={560} w={420} text={b4.points[2]} />
        </>
      )}

      {/* b5 — the payoff: 360 minutes down to 1. Drawn only, gate 2: never the
          feature page or hub as the last beat. Holds at full brightness to END.
          RatioBars itself only draws a centered column; two verbatim chips
          (its own a/b labels) anchor the top corners so the full width reads
          as filled, not just the middle (Wave C fill fix). */}
      <MotionInsert effect="ratioBars" from={B5} dur={END - B5} accent={ACCENT} plate={0.4} base={STAGE} data={dataFor("b5")} />
      {frame >= B5 && (
        <>
          <FillChip at={B5 + 10} x={300} y={100} w={360} text={b5.a.label} />
          <FillChip at={B5 + 24} x={900} y={580} w={330} text={b5.caption} />
        </>
      )}

      <Sidebar />
    </AbsoluteFill>
  );
};

export const FeatureDailyChain: React.FC = () => (
  <PaletteProvider value={MOODS.violet}>
    <Inner />
  </PaletteProvider>
);
