// FeatureCheckerUsedRunAfterB113 — feature b113 — 1280x720, 844 frames @ 30fps, VOICE-SYNCED.
// archetype 7 hero-number, mood slate. Motion direction v2 (feature-motion skill, 2026-10-07).
//
// Boytasks used to check a whole lesson-card batch only after the builder had
// finished writing it; now the builder runs that same checker on its own
// output, inline, and fixes what it finds before it calls itself done. One
// editorial effect per sentence, a reading hold at the end of every beat,
// cuts not fades. No verified commit URL was supplied for this feature (three
// hashes only, no live links), so no commit is shown as evidence — the
// mechanism is drawn from the commit messages' own meaning instead.
//
// Beat → effect:
// b1 15-218   "checked only after it was fully built... redoing the whole batch"
//             pipelineFlow over the feature's own page (backdrop). Hero number: 2.
// b2 218-366  "wasted model calls and left a parent waiting longer, for nothing new"
//             costLedger, drawn. Hero number stays 2, tone shifts to amber (waste).
// b3 366-536  "the builder runs that very same check on its own work, before done"
//             handoffExplain, drawn. Hero number flips 2 -> 1.
// b4 536-646  "Claude catches its own mistake and fixes it on the spot"
//             timelineNodes, drawn. Hero number 1, tone turns success, checkmark.
// b5 646-844  "no more starting over... caught and corrected in the very pass"
//             drawn: a LogWindow of the self-check mechanism (no feature page,
//             no hub — gate 2). Hero number lands on 0 and holds to the end.
//
// Persistent element: the hero number (archetype 7), top-left, fontSize=232,
// painted LAST in the tree so it always sits on top of any MotionInsert plate
// or LiveBackdrop recording beneath it.

import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { MOODS, PaletteProvider, usePalette } from "./bright-theme";
import { fontFamily } from "./bright-primitives";
import { MotionInsert, LiveBackdrop, cut } from "./motion-primitives";
import { tween, ease, punchScale } from "../../components/effects/motion/grammar";
import { LogWindow } from "./live-primitives";
import shotsFile from "./shots/b113.json";

const B1 = 15;
const B2 = 218;
const B3 = 366;
const B4 = 536;
const B5 = 646;
const END = 844;

const ACCENT = "#2DD4BF";
const STAGE = "#101828";

const sec = (frame: number, at: number, fps: number) => (frame - at) / fps;

type Tone = "danger" | "amber" | "accent" | "success";
const STAGES: { value: string; label: string; tone: Tone; mark?: boolean }[] = [
  { value: "2", label: "SEPARATE PASSES", tone: "danger" },
  { value: "2", label: "WASTED, NOTHING NEW", tone: "amber" },
  { value: "1", label: "ONE PASS NOW", tone: "accent" },
  { value: "1", label: "FIXED ON THE SPOT", tone: "success", mark: true },
  { value: "0", label: "RESTARTS NEEDED", tone: "success" },
];
const BOUNDARIES = [B1, B2, B3, B4, B5];

const HeroNumber: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const P = usePalette();
  if (frame < B1) return null;

  const stageIdx = frame >= B5 ? 4 : frame >= B4 ? 3 : frame >= B3 ? 2 : frame >= B2 ? 1 : 0;
  const stage = STAGES[stageIdx];
  const changedAt = BOUNDARIES[stageIdx];
  const t = Math.max(sec(frame, changedAt, fps), 0);
  const scale = punchScale(t, 0);
  const tone = stage.tone === "danger" ? P.danger : stage.tone === "amber" ? P.amber : stage.tone === "accent" ? P.accent : P.success;

  return (
    <div style={{ position: "absolute", left: 40, top: 36, fontFamily }}>
      <div
        style={{
          position: "absolute",
          left: -16,
          top: -14,
          width: 248,
          height: 236,
          background: STAGE,
          borderRadius: 10,
          opacity: 0.86,
          boxShadow: "8px 8px 0 rgba(0,0,0,0.4)",
        }}
      />
      <div
        style={{
          position: "relative",
          fontSize: 232,
          fontWeight: 800,
          lineHeight: 1,
          color: tone,
          transform: `scale(${scale})`,
          transformOrigin: "left top",
        }}
      >
        {stage.value}
        {stage.mark && <span style={{ fontSize: 64, marginLeft: 8 }}>✓</span>}
      </div>
      <div style={{ position: "relative", marginTop: 4, fontSize: 16, fontWeight: 800, letterSpacing: 1.6, color: "#fff" }}>
        {stage.label}
      </div>
    </div>
  );
};

const ProductPlate: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < B1 || frame >= B2) return null;
  const opacity = tween(sec(frame, B1, fps), 0, 0.3, ease.power3Out);

  return (
    <div
      style={{
        position: "absolute",
        left: 300,
        top: 626,
        width: 940,
        height: 76,
        fontFamily,
        opacity,
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "rgba(8,8,8,0.72)",
          borderRadius: 6,
          border: "1px solid rgba(255,255,255,0.18)",
        }}
      />
      <div style={{ position: "absolute", left: 18, top: 10, fontSize: 16, fontWeight: 800, color: "#fff" }}>
        Boytasks — a screen-time &amp; task app for my three kids
      </div>
      <div style={{ position: "absolute", left: 18, top: 38, fontSize: 13, fontWeight: 600, color: ACCENT }}>
        Cloudflare Workers — serverless hosting
      </div>
    </div>
  );
};

const Inner: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: STAGE }}>
      {/* b1 — the old way, over the feature's own page */}
      {cut(frame, B1, B2) === 1 && <LiveBackdrop file={shotsFile} shot="page" from={B1} hold={B2 - B1} />}
      <MotionInsert
        effect="pipelineFlow"
        from={B1}
        dur={B2 - B1}
        accent={ACCENT}
        plate={0.6}
        data={{
          steps: ["Planner writes cards", "Builder writes the code", "Checker runs last, alone"],
          result: "One miss means redoing the whole batch",
          system: "Boytasks",
        }}
      />

      {/* b2 — the cost of that order, drawn */}
      <MotionInsert
        effect="costLedger"
        from={B2}
        dur={B3 - B2}
        accent={ACCENT}
        base={STAGE}
        data={{
          title: "Cost of checking last",
          unit: "pass",
          lines: [
            { label: "Build pass", value: 1 },
            { label: "Checker pass (separate)", value: 1 },
          ],
          totalLabel: "2 passes, nothing new",
        }}
      />

      {/* b3 — the fix: builder runs the checker on itself */}
      <MotionInsert
        effect="handoffExplain"
        from={B3}
        dur={B4 - B3}
        accent={ACCENT}
        base={STAGE}
        data={{
          from: "Checker runs after, alone",
          to: "Builder runs it on itself",
          points: ["Same checker reused", "Runs inline, mid-build", "Catches it before done"],
        }}
      />

      {/* b4 — caught and fixed in the same pass */}
      <MotionInsert
        effect="timelineNodes"
        from={B4}
        dur={B5 - B4}
        accent={ACCENT}
        base={STAGE}
        data={{
          nodes: [
            { date: "build", label: "Card written" },
            { date: "check", label: "Self-check runs" },
            { date: "fix", label: "Mistake fixed" },
            { date: "done", label: "Reported done" },
          ],
          activeIndex: 2,
        }}
      />

      {/* b5 — no more restarts: the mechanism, drawn (no feature page, no hub) */}
      {frame >= B5 && (
        <LogWindow
          from={B5 + 6}
          every={13}
          win={{ x: 110, y: 130, w: 1060, h: 430 }}
          opacity={tween(sec(Math.max(frame, B5), B5, 30), 0, 0.3, ease.power3Out)}
          title="self-check, inline"
          lines={[
            { t: "build", text: "card.build() — draft written", tone: "muted" },
            { t: "check", text: "card.selfCheck() — same checker, inline", tone: "accent" },
            { t: "found", text: "mismatch found: step order", tone: "danger" },
            { t: "fix", text: "card.fix() — correction applied in-pass", tone: "accent" },
            { t: "check", text: "card.selfCheck() — passes", tone: "success" },
            { t: "done", text: "status: done, no restart", tone: "success" },
          ]}
        />
      )}

      <ProductPlate />
      <HeroNumber />
    </AbsoluteFill>
  );
};

export const FeatureCheckerUsedRunAfterB113: React.FC = () => (
  <PaletteProvider value={MOODS.slate}>
    <Inner />
  </PaletteProvider>
);
