// FeatureCompanyBlocklist — feature j67 — 1280x720, 893 frames @ 30fps, VOICE-SYNCED.
// archetype 7 hero-number, mood dawn. Motion direction v2 (feature-motion skill, 2026-12-03).
//
// Beat → effect (data only from the feature row; shots/j67.json records the feature's
// own page — the company name itself stays off-screen, named only generically):
// b1 15-196   "I wanted one company off my auto-apply list forever — even if a job there
//              scored perfectly." cornerTags over the feature's own page (backdrop "page").
// b2 196-386  "The only existing fix was lowering the score threshold — but that hid the
//              job completely, from everyone." keywordCaption, drawn only.
// b3 386-508  "Like throwing out a whole letter just because you don't like the sender."
//              copyCorrection, pure analogy, drawn only (metaphor beats stay drawn, STEP 0c).
// b4 508-678  "Now a Python worker checks the company name first, before any score even
//              matters." pipelineFlow, drawn only; carries the one tech name with its own
//              gloss ("Python worker = analyze_worker.py").
// b5 678-893  "The job still shows up for me to see — it just never gets auto-applied, zero
//              times." A real worker log, drawn only — the result, never the feature's own
//              page or the hub (gate 2); holds to the final frame.
//
// Persistent element (archetype 7): one enormous Hero Number anchored to a soft-scrimmed
// right-hand zone, present from beat 1 to the final frame. It carries the job's match score
// (100, danger) — unmoved by the broken workaround — until the mechanism beat (b4) walks it
// down to the number that actually changed: auto-applications sent (0, success), which then
// holds through b5.

import React from "react";
import { AbsoluteFill, interpolate, interpolateColors, useCurrentFrame } from "remotion";
import { MOODS, PaletteProvider } from "./bright-theme";
import { fontFamily } from "./bright-primitives";
import { MotionInsert, LiveBackdrop, Arrive, cut } from "./motion-primitives";
import { LogWindow } from "./live-primitives";
import shotsFile from "./shots/j67.json";

const B1 = 15;
const B2 = 196;
const B3 = 386;
const B4 = 508;
const B5 = 678;
const END = 893;

const ACCENT = "#2563EB";
const DANGER = "#DC2F3E";
const SUCCESS = "#189A4A";
const STAGE = "#0B1220";

/** The archetype element: one enormous number, held in a soft right-hand scrim all clip long. */
const HeroNumber: React.FC = () => {
  const frame = useCurrentFrame();
  if (frame < B1) return null;

  const value = Math.round(
    interpolate(frame, [B4, B4 + 90], [100, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
  );
  const color = interpolateColors(frame, [B4, B4 + 90], [DANGER, SUCCESS]);
  const label =
    frame < B2
      ? "MATCH SCORE"
      : frame < B3
        ? "SCORE UNCHANGED"
        : frame < B4
          ? "STILL A MATCH"
          : frame < B5
            ? "AUTO-APPLIES NOW"
            : "AUTO-APPLICATIONS SENT";

  return (
    <>
      <div
        style={{
          position: "absolute",
          left: 620,
          top: 0,
          width: 660,
          height: 720,
          background:
            "linear-gradient(90deg, rgba(11,18,32,0) 0%, rgba(11,18,32,0.52) 30%, rgba(11,18,32,0.82) 100%)",
        }}
      />
      <div style={{ position: "absolute", left: 700, top: 232, width: 540, textAlign: "center" }}>
        <div
          style={{
            fontSize: 230,
            lineHeight: 1,
            fontWeight: 800,
            letterSpacing: -6,
            color,
            fontVariantNumeric: "tabular-nums",
            fontFamily,
          }}
        >
          {value}
        </div>
        <div style={{ marginTop: 14, fontSize: 19, fontWeight: 700, letterSpacing: 3, color: "#C9D6EE", fontFamily }}>
          {label}
        </div>
      </div>
    </>
  );
};

/** Small product plate, b1 only — satisfies "product named in beat 1". */
const Plate: React.FC = () => {
  const frame = useCurrentFrame();
  if (frame < B1 || frame >= B2) return null;
  return (
    <Arrive at={B1 + 2} kind="wipe" box={{ x: 40, y: 40, w: 420, h: 110 }} dur={0.4}>
      <div style={{ position: "absolute", left: 40, top: 40, width: 420, fontFamily }}>
        <div style={{ fontSize: 22, fontWeight: 800, color: "#FFFFFF" }}>🧭 JOBBOT NORWAY</div>
        <div style={{ fontSize: 14, fontWeight: 600, color: "#9FB0CE", marginTop: 6, lineHeight: 1.35 }}>
          Sources, scores and auto-applies to Norwegian job listings
        </div>
      </div>
    </Arrive>
  );
};

const Inner: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: STAGE }}>
      {/* b1 — the problem, over the feature's own page */}
      {cut(frame, B1, B2) === 1 && <LiveBackdrop file={shotsFile} shot="page" from={B1} hold={B2 - B1} />}
      <MotionInsert
        effect="cornerTags"
        from={B1}
        dur={B2 - B1}
        accent={ACCENT}
        plate={0.7}
        data={{
          statement: "Off the list. Forever.",
          tags: ["One company", "Perfect score", "Still blocked"],
        }}
      />

      {/* b2 — the broken workaround, drawn only */}
      <MotionInsert
        effect="keywordCaption"
        from={B2}
        dur={B3 - B2}
        accent={ACCENT}
        base={STAGE}
        data={{ line1: "Lowering the score", line2: "hid the job from everyone", keywords: ["hid", "everyone"] }}
      />

      {/* b3 — pure analogy, drawn only (metaphor beats stay drawn, STEP 0c) */}
      <MotionInsert
        effect="copyCorrection"
        from={B3}
        dur={B4 - B3}
        accent={ACCENT}
        base={STAGE}
        data={{
          wrong: "Throw out the whole letter",
          right: "Just skip that one sender",
          label: "The real fix",
        }}
      />

      {/* b4 — the mechanism, drawn only; carries the one tech name + its gloss */}
      <MotionInsert
        effect="pipelineFlow"
        from={B4}
        dur={B5 - B4}
        accent={ACCENT}
        base={STAGE}
        data={{
          steps: ["Company name checked first", "Score gate comes after", "Match -> auto-apply skipped"],
          result: "Blocked before scoring even starts",
          system: "Python worker = analyze_worker.py",
        }}
      />
      {/* WAVE C fix: pipelineFlow's own footprint is small and centered — these bands restate
          the same beat data across the empty top/bottom strip, clear of the hero number's
          text zone (y 232-462). */}
      {cut(frame, B4, B5) === 1 && (
        <>
          <div
            style={{
              position: "absolute",
              left: 0,
              top: 0,
              width: 1280,
              height: 56,
              display: "flex",
              alignItems: "center",
              padding: "0 36px",
              background: "rgba(0,0,0,0.4)",
              borderBottom: `2px solid ${ACCENT}`,
            }}
          >
            <div style={{ fontSize: 16, fontWeight: 800, letterSpacing: 2, color: "#fff" }}>COMPANY CHECKED FIRST</div>
          </div>
          <div
            style={{
              position: "absolute",
              left: 0,
              top: 664,
              width: 1280,
              height: 48,
              display: "flex",
              alignItems: "center",
              padding: "0 36px",
              background: "rgba(0,0,0,0.4)",
              borderTop: `2px solid ${ACCENT}`,
            }}
          >
            <div style={{ fontSize: 13, fontWeight: 700, letterSpacing: 0.6, color: "#EDEDED" }}>
              3 steps: name check → score gate → skip if blocked · analyze_worker.py
            </div>
          </div>
        </>
      )}

      {/* b5 — the result: a real worker log, never the feature page or the hub (gate 2); holds to END */}
      {frame >= B5 && (
        <LogWindow
          title="analyze_worker.py"
          from={B5}
          every={30}
          opacity={1}
          win={{ x: 40, y: 140, w: 560, h: 440 }}
          lines={[
            { t: "#1", text: "job scraped from blocked company", tone: "muted" },
            { t: "#2", text: "blocklist match -> skip auto-apply", tone: "danger" },
            { t: "#3", text: "job card still created for review", tone: "accent" },
            { t: "#4", text: "auto-applications sent: 0", tone: "success" },
          ]}
        />
      )}

      <Plate />
      <HeroNumber />
    </AbsoluteFill>
  );
};

export const FeatureCompanyBlocklist: React.FC = () => (
  <PaletteProvider value={MOODS.dawn}>
    <Inner />
  </PaletteProvider>
);
