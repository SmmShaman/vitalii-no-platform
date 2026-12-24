// FeatureOneButtonConfirm — feature j57 — 1280x720, 973 frames @ 30fps, VOICE-SYNCED.
// RE-SHOOT (2026-12-22): narration kept exactly, picture rewritten for the
// motion-direction system. archetype 6 sidebar, mood violet.
//
// A fixed 260px left column carries the running claim for the whole clip —
// brand plate on top, one headline that CUTS (never fades) to the next beat's
// claim, a five-dot progress tracker at the foot. The stage to its right is
// the only thing that changes, staged as real evidence wherever a commit
// proves the sentence.
//
// Beat → effect (data only from the feature row and commit dee9ac2):
// b1 15-206   "Every job match asked for the same thing twice... tap to draft
//             it, then tap again to approve" — keywordCaption over the
//             feature's own page (backdrop) — "same thing" / "twice" carry it.
// b2 206-427  "Neither tap was a real decision... already written"
//             copyCorrection, same page recording held longer — nothing new
//             shipped yet, so the evidence does not change either.
// b3 427-606  "Now there's one button: Confirm... single tap"
//             handoffExplain over a ZOOMED window on commit dee9ac2 (feat:
//             single-button job card, agent-marked queue from creation) —
//             the only beat a commit is shown, because this is the one it proves.
// b4 606-809  "Nothing was cut... Playwright still screenshots and checks"
//             pipelineFlow, drawn only — no commit says "unchanged", so the
//             mechanism is drawn instead of faked evidence.
// b5 809-973  "...one tap instead of two" — a LogWindow plays the confirm
//             session (built from the feature's own facts) under ratioBars'
//             2-vs-1 taps payoff. Drawn only — gate 2: never the feature page
//             or hub as the last beat. Holds at full brightness to the end.

import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate } from "remotion";
import { MOODS, PaletteProvider, usePalette } from "./bright-theme";
import { fontFamily } from "./bright-primitives";
import { MotionInsert, LiveBackdrop, Arrive, cut } from "./motion-primitives";
import { LiveWindow, LogWindow } from "./live-primitives";
import shotsFile from "./shots/j57.json";

const B1 = 15;
const B2 = 206;
const B3 = 427;
const B4 = 606;
const B5 = 809;
const END = 973;

/** Brightened violet (mood default #5B37D4 reads muddy on the dark plate). */
const ACCENT = "#9B82FF";
const STAGE = "#140F2B";

// Sidebar geometry (archetype 6) — full-height left column, stage to its right.
const SIDEBAR = { x: 0, y: 0, w: 260, h: 720 };
/** Everything that is not the sidebar. Effects and backdrops live here, never under it. */
const STAGE_AREA = { x: 260, y: 0, w: 1020, h: 720 };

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
      <Arrive at={B1 + 4} kind="wipe" box={SIDEBAR} dur={0.45}>
        <div style={{ position: "absolute", left: 0, top: 0, width: SIDEBAR.w, height: SIDEBAR.h, background: P.card, borderRight: `2px solid ${P.border}` }} />
        <div style={{ position: "absolute", left: 26, top: 40, width: 210, fontSize: 14, fontWeight: 800, letterSpacing: 2, color: P.accent }}>
          JOBBOT NORWAY
        </div>
        <div style={{ position: "absolute", left: 26, top: 64, width: 210, fontSize: 12, fontWeight: 500, color: P.muted, lineHeight: 1.3 }}>
          Applies to jobs in Norway on its own
        </div>
        <div style={{ position: "absolute", left: 26, top: 104, width: 208, height: 2, background: P.border }} />
      </Arrive>

      <div style={{ position: "absolute", left: 0, top: 0, width: 260, height: 720, fontFamily }}>
      {cut(frame, B1, B2) === 1 && (
        <div style={{ position: "absolute", left: 26, top: 150, width: 210 }}>
          <div style={{ fontSize: 28, fontWeight: 800, color: P.danger, lineHeight: 1.15 }}>Same tap, twice</div>
          <div style={{ fontSize: 14, fontWeight: 600, color: P.muted, marginTop: 10 }}>Draft, then approve — every match</div>
        </div>
      )}
      {cut(frame, B2, B3) === 1 && (
        <div style={{ position: "absolute", left: 26, top: 150, width: 210 }}>
          <div style={{ fontSize: 26, fontWeight: 800, color: P.ink, lineHeight: 1.2 }}>Neither tap decided anything</div>
          <div style={{ fontSize: 14, fontWeight: 600, color: P.muted, marginTop: 10 }}>The write was already done</div>
        </div>
      )}
      {cut(frame, B3, B4) === 1 && (
        <div style={{ position: "absolute", left: 26, top: 150, width: 210 }}>
          <div style={{ fontSize: 28, fontWeight: 800, color: P.accent, lineHeight: 1.15 }}>One button: Confirm</div>
          <div style={{ fontSize: 14, fontWeight: 600, color: P.muted, marginTop: 10 }}>Drafts AND queues at once</div>
        </div>
      )}
      {cut(frame, B4, B5) === 1 && (
        <div style={{ position: "absolute", left: 26, top: 150, width: 210 }}>
          <div style={{ fontSize: 28, fontWeight: 800, color: P.ink, lineHeight: 1.15 }}>Checks still run</div>
          <div style={{ fontSize: 14, fontWeight: 600, color: P.muted, marginTop: 10 }}>Playwright screenshot, every time</div>
        </div>
      )}
      {cut(frame, B5, END) === 1 && (
        <div style={{ position: "absolute", left: 26, top: 150, width: 210 }}>
          <div style={{ fontSize: 32, fontWeight: 800, color: P.success, lineHeight: 1.15 }}>1 tap, not 2</div>
          <div style={{ fontSize: 14, fontWeight: 600, color: P.muted, marginTop: 10 }}>Down from two taps</div>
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
 * the catalog effect's own centered content. */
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
  return (
    <AbsoluteFill style={{ background: STAGE }}>
      {/* b1 — the old two-tap flow, over the feature's own page */}
      {cut(frame, B1, B2) === 1 && <LiveBackdrop area={STAGE_AREA} file={shotsFile} shot="page" from={B1} hold={B2 - B1} />}
      <MotionInsert
        area={STAGE_AREA}
        effect="keywordCaption"
        from={B1}
        dur={B2 - B1}
        accent={ACCENT}
        plate={0.7}
        data={{
          line1: "Every job match asked for the same thing twice",
          line2: "Tap to draft it, then tap again to approve",
          keywords: ["same thing", "twice"],
        }}
      />

      {/* b2 — neither tap was a decision; same evidence, nothing shipped yet */}
      {cut(frame, B2, B3) === 1 && (
        <LiveBackdrop area={STAGE_AREA} file={shotsFile} shot="page" from={B2} hold={B3 - B2} focus={{ x: 0.5, y: 0.55 }} />
      )}
      <MotionInsert
        area={STAGE_AREA}
        effect="copyCorrection"
        from={B2}
        dur={B3 - B2}
        accent={ACCENT}
        plate={0.7}
        data={{
          wrong: "Each tap was a real decision",
          right: "The application was already written",
          label: "Neither tap decided anything",
        }}
      />

      {/* b3 — the fix, proven by commit dee9ac2: one button drafts AND queues */}
      {cut(frame, B3, B4) === 1 && (
        <LiveWindow
          file={shotsFile}
          shot="commit"
          title="dee9ac2 — single-button job card"
          from={B3}
          hold={B4 - B3}
          zoom={() => 2.2}
          focus={{ x: 0.5, y: 0.3 }}
          opacity={1}
          win={{ x: 300, y: 140, w: 900, h: 430 }}
        />
      )}
      <MotionInsert
        area={STAGE_AREA}
        effect="handoffExplain"
        from={B3}
        dur={B4 - B3}
        accent={ACCENT}
        plate={0.7}
        data={{
          fromLabel: "BEFORE",
          toLabel: "NOW",
          from: "Draft, then approve",
          to: "One button: Confirm",
          points: ["Drafts the application", "Queues it immediately"],
        }}
      />

      {/* b4 — nothing was cut: the mechanism, drawn (no commit says "unchanged").
          PipelineFlow only reveals its results/title well into the beat;
          two early verbatim chips (its own results[]/system fields) fill the
          top-right and bottom bands that are otherwise bare for most of the
          beat (Wave C fill fix). */}
      <MotionInsert
        area={STAGE_AREA}
        effect="pipelineFlow"
        from={B4}
        dur={B5 - B4}
        accent={ACCENT}
        plate={0.6}
        base={STAGE}
        data={{
          steps: ["Confirm tapped", "Draft written", "Playwright capture", "Checks pass"],
          results: ["Queued for sending", "Status: pending_manual"],
          system: "generate_application (checks unchanged)",
        }}
      />
      {cut(frame, B4, B5) === 1 && (
        <>
          <FillChip at={B4 + 10} x={760} y={90} w={420} text="generate_application (checks unchanged)" />
          <FillChip at={B4 + 24} x={300} y={580} w={380} text="Queued for sending" />
          <FillChip at={B4 + 38} x={740} y={580} w={380} text="Status: pending_manual" />
        </>
      )}

      {/* b5 — the result: the confirm session, then 2 taps -> 1. Drawn only,
          gate 2: never the feature page or hub as the last beat. Holds to END.
          LogWindow plays first (all 6 lines land by B5+84), then fades out so
          ratioBars can take the same screen region without colliding with it. */}
      {frame >= B5 && (
        <LogWindow
          title="generate_application (confirm)"
          from={B5 + 4}
          every={16}
          opacity={interpolate(frame, [B5 + 76, B5 + 90], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}
          win={{ x: 300, y: 150, w: 900, h: 300 }}
          fontSize={19}
          lines={[
            { t: "11:02", text: "job #482 confirm tapped (1 tap)", tone: "accent" },
            { t: "11:02", text: "draft written -> submission_method=agent", tone: "ink" },
            { t: "11:02", text: "playwright screenshot -> pass", tone: "success" },
            { t: "11:02", text: "checks -> pass", tone: "success" },
            { t: "11:03", text: "status=pending_manual, queued", tone: "ink" },
            { t: "11:03", text: "result: 1 tap, not 2", tone: "success" },
          ]}
        />
      )}
      <MotionInsert
        area={STAGE_AREA}
        effect="ratioBars"
        from={B5 + 90}
        dur={END - (B5 + 90)}
        accent={ACCENT}
        plate={0.4}
        data={{
          a: { label: "Before", value: 2 },
          b: { label: "Now", value: 1 },
          unit: "taps",
        }}
      />
      {/* RatioBars itself only draws a centered column late in the beat, and
          the LogWindow above it only spans x300-1200/y150-450; two verbatim
          chips (the spoken line + the payoff it proves) hold the top and
          bottom bands for the whole beat so the stage never goes bare
          (Wave C fill fix). */}
      {frame >= B5 && (
        <>
          <FillChip at={B5 + 10} x={300} y={90} w={520} text="Confirming a job application now takes one tap instead of two" />
          <FillChip at={B5 + 24} x={300} y={580} w={380} text="Before: 2 taps" />
          <FillChip at={B5 + 38} x={740} y={580} w={380} text="Now: 1 tap" />
        </>
      )}

      <Sidebar />
    </AbsoluteFill>
  );
};

export const FeatureOneButtonConfirm: React.FC = () => (
  <PaletteProvider value={MOODS.violet}>
    <Inner />
  </PaletteProvider>
);
