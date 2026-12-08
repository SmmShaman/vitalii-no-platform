// FeatureKlientsClientCardFollowsK13 — feature k13 — 1280x720, 961 frames @ 30fps, VOICE-SYNCED.
// archetype 7 hero number, mood mint. Motion direction v2 (feature-motion skill, 2026-10-07).
//
// Beat → effect (data only from the feature row, solution_en):
// b1 15-254   "built its own template email and queue firms in a fixed order"
//             cornerTags over the feature's own page (backdrop): the old-flow
//             statement + 3 facts (template, fixed order, settings tab).
// b2 254-355  "that whole auto-queue and template system is gone"
//             copyCorrection, dark stage: wrong (old system) struck out,
//             right (owner sends personally) stamped GONE.
// b3 355-599  "client card now follows six real stages"
//             drawn: six-chip grid (Analysis, Package, Cabinet, Letter,
//             Reaction, Client) — no catalog effect, since pipelineFlow
//             truncates to 5 steps and would misrepresent the real count.
// b4 599-747  "nothing moves to the next stage without the owner's approval"
//             handoffExplain, dark stage: no-gate → approval gate, checked
//             on the card, blocks the cabinet link until approved.
// b5 747-961  "one campaign, six honest stages, zero steps slip through"
//             drawn: LogWindow (7 real lines from solution_en) + closing
//             stat trio (1 campaign / 6 stages / 0 unapproved), holds to
//             the end at full brightness — never the feature page or hub.
//
// Persistent element: hero number panel (bottom-left, fontSize 200), alive
// b1 through b5, morphing 3 → 0 → 6 → 1 → 0 with the sentence it backs.

import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { MOODS, PaletteProvider, usePalette } from "./bright-theme";
import { fontFamily } from "./bright-primitives";
import { MotionInsert, LiveBackdrop, cut } from "./motion-primitives";
import { tween, ease, mix, punchScale } from "../../components/effects/motion/grammar";
import { LogWindow, type LogLine } from "./live-primitives";
import shotsFile from "./shots/k13.json";

const B1 = 15;
const B2 = 254;
const B3 = 355;
const B4 = 599;
const B5 = 747;
const END = 961;

/** mint's own accent (#0B7A5A) is too dark on the near-black MotionInsert plate. */
const ACCENT = "#3DDC97";
const STAGE = "#0E2A20";

const sec = (frame: number, at: number, fps: number) => (frame - at) / fps;

/** The hero number: one owner of the frame, alive b1 through b5. */
const HERO = { x: 24, y: 488, w: 244, h: 208 };

const HeroNumber: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const P = usePalette();
  if (frame < B1) return null;
  const bounds = [B1, B2, B3, B4, B5];
  const latest = bounds.filter((b) => frame >= b).pop() ?? B1;
  const sc = punchScale(sec(frame, latest, fps), 0);
  const value = frame < B2 ? "3" : frame < B3 ? "0" : frame < B4 ? "6" : frame < B5 ? "1" : "0";
  const label =
    frame < B2 ? "old artifacts" : frame < B3 ? "removed" : frame < B4 ? "real stages" : frame < B5 ? "approval gate" : "unapproved";
  return (
    <div
      style={{
        position: "absolute",
        left: HERO.x,
        top: HERO.y,
        width: HERO.w,
        height: HERO.h,
        background: P.ink,
        borderRadius: 10,
        boxShadow: "8px 8px 0 rgba(0,0,0,0.5)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        fontFamily,
      }}
    >
      <div style={{ fontSize: 200, fontWeight: 900, color: "#FFFFFF", lineHeight: 1, transform: `scale(${sc})` }}>{value}</div>
      <div style={{ fontSize: 15, fontWeight: 700, color: ACCENT, letterSpacing: 1.5, textTransform: "uppercase", marginTop: 2 }}>
        {label}
      </div>
    </div>
  );
};

/** b1 only: names the product as a plain small plate (blind-viewer rule). */
const ProductPlate: React.FC = () => {
  const frame = useCurrentFrame();
  if (frame < B1 || frame >= B2) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: 380,
        top: 10,
        width: 520,
        height: 42,
        background: "rgba(0,0,0,0.82)",
        borderRadius: 6,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        color: "#fff",
        fontSize: 18,
        fontWeight: 800,
        letterSpacing: 0.3,
        fontFamily,
      }}
    >
      Klient — map CRM for local businesses
    </div>
  );
};

/** b2 only: the one tech-credibility caption in the whole clip. */
const TechCaption: React.FC = () => {
  const frame = useCurrentFrame();
  if (frame < B2 || frame >= B3) return null;
  return (
    <div
      style={{
        position: "absolute",
        right: 24,
        top: 16,
        padding: "6px 14px",
        background: "rgba(0,0,0,0.72)",
        borderRadius: 6,
        color: "#fff",
        fontSize: 13,
        fontWeight: 700,
        letterSpacing: 1,
        fontFamily,
      }}
    >
      Built in Node.js
    </div>
  );
};

/** b3: drawn six-chip grid — the real stage bar, no catalog effect. */
const STAGES = ["Analysis", "Package", "Cabinet", "Letter", "Reaction", "Client"];

const StageGrid: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const P = usePalette();
  if (frame < B3 || frame >= B4) return null;
  return (
    <>
      <div
        style={{
          position: "absolute",
          left: 300,
          top: 96,
          fontSize: 15,
          fontWeight: 800,
          letterSpacing: 2,
          color: P.muted,
          textTransform: "uppercase",
          fontFamily,
        }}
      >
        Stage bar — derived from real data
      </div>
      {STAGES.map((name, i) => {
        const col = i % 3;
        const row = Math.floor(i / 3);
        const x = 300 + col * 328;
        const y = 170 + row * 200;
        const t = sec(frame, B3, fps);
        const p = tween(t, 0.25 + i * 0.3, 0.3, ease.power3Out);
        return (
          <div
            key={name}
            style={{
              position: "absolute",
              left: x,
              top: y,
              width: 300,
              height: 170,
              background: P.card,
              border: `2px solid ${P.accentEdge}`,
              borderRadius: 8,
              boxShadow: "6px 6px 0 rgba(0,0,0,0.2)",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              opacity: p,
              transform: `scale(${mix(p, 0.86, 1)})`,
              fontFamily,
            }}
          >
            <div style={{ fontSize: 13, fontWeight: 800, color: P.muted, letterSpacing: 1.5 }}>{`0${i + 1}`}</div>
            <div style={{ fontSize: 32, fontWeight: 800, color: P.ink, marginTop: 6 }}>{name}</div>
          </div>
        );
      })}
    </>
  );
};

/** b4 supplement: handoffExplain's own cam-move + points land late and off to one
 * side at 1280x720 scale, leaving the top and bottom bands empty at the measured
 * midpoint. Two labelled before/after chips, drawn directly (no cam-move wait). */
const GATE_CHIPS: { tag: string; text: string; tone: "danger" | "success" }[] = [
  { tag: "BEFORE", text: "Stage flips the moment a reply lands", tone: "danger" },
  { tag: "AFTER", text: "Owner taps Approve before it moves", tone: "success" },
];

const GateFootnote: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const P = usePalette();
  if (frame < B4 || frame >= B5) return null;
  const t = sec(frame, B4, fps);
  const capP = tween(t, 0.15, 0.3, ease.power3Out);
  return (
    <>
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 40,
          width: 1280,
          display: "flex",
          justifyContent: "center",
          opacity: capP,
          transform: `translateY(${(1 - capP) * -14}px)`,
        }}
      >
        <div
          style={{
            background: "rgba(0,0,0,0.72)",
            padding: "10px 28px",
            borderRadius: 8,
            color: "#fff",
            fontSize: 20,
            fontWeight: 800,
            letterSpacing: 0.5,
            fontFamily,
          }}
        >
          Nothing moves to the next stage without the owner's OK
        </div>
      </div>
      {GATE_CHIPS.map((chip, i) => {
        const p = tween(t, 0.3 + i * 0.25, 0.3, ease.power3Out);
        const bg = chip.tone === "danger" ? P.dangerBg : P.successBg;
        const edge = chip.tone === "danger" ? P.dangerEdge : P.successEdge;
        return (
          <div
            key={chip.tag}
            style={{
              position: "absolute",
              left: 330 + i * 470,
              top: 548,
              width: 440,
              height: 132,
              background: bg,
              border: `2px solid ${edge}`,
              borderRadius: 8,
              boxShadow: "6px 6px 0 rgba(0,0,0,0.2)",
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              padding: "0 26px",
              opacity: p,
              transform: `translateY(${(1 - p) * 20}px)`,
              fontFamily,
            }}
          >
            <div style={{ fontSize: 13, fontWeight: 800, letterSpacing: 2, color: P.muted }}>{chip.tag}</div>
            <div style={{ fontSize: 24, fontWeight: 700, color: P.ink, marginTop: 4 }}>{chip.text}</div>
          </div>
        );
      })}
    </>
  );
};

/** b5: drawn LogWindow (real numbers from solution_en) + closing stat trio. */
const LOG_LINES: LogLine[] = [
  { t: "REMOVED", text: "auto-built template email generator", tone: "danger" },
  { t: "REMOVED", text: "fixed send queue + category-priority sort", tone: "danger" },
  { t: "REMOVED", text: "samples section, settings tab", tone: "danger" },
  { t: "STAGES", text: "Analysis -> Package -> Cabinet -> Letter -> Reaction -> Client", tone: "accent" },
  { t: "ADDED", text: "approval gate field on every campaign package", tone: "success" },
  { t: "GATE", text: "must pass before the cabinet link can send", tone: "success" },
  { t: "QUEUE", text: "starts empty — firm added only once the letter is sent", tone: "muted" },
];

const StatTrio: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const P = usePalette();
  const stats: [string, string][] = [
    ["1", "CAMPAIGN"],
    ["6", "STAGES"],
    ["0", "UNAPPROVED"],
  ];
  return (
    <>
      {stats.map(([n, label], i) => {
        const at = B5 + 128 + i * 15;
        if (frame < at) return null;
        const sc = punchScale(sec(frame, at, fps), 0);
        return (
          <div
            key={label}
            style={{
              position: "absolute",
              left: 300 + i * 320,
              top: 500,
              width: 290,
              height: 140,
              background: P.card,
              border: `2px solid ${P.successEdge}`,
              borderRadius: 8,
              boxShadow: "6px 6px 0 rgba(0,0,0,0.2)",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              transform: `scale(${sc})`,
              fontFamily,
            }}
          >
            <div style={{ fontSize: 56, fontWeight: 900, color: P.success }}>{n}</div>
            <div style={{ fontSize: 14, fontWeight: 800, letterSpacing: 2, color: P.muted, marginTop: 4 }}>{label}</div>
          </div>
        );
      })}
    </>
  );
};

const ResultPanel: React.FC = () => {
  const frame = useCurrentFrame();
  if (frame < B5 || frame >= END) return null;
  return (
    <>
      <LogWindow
        lines={LOG_LINES}
        title="klient — campaign worker"
        from={B5 + 10}
        every={16}
        opacity={1}
        win={{ x: 300, y: 40, w: 956, h: 420 }}
        fontSize={19}
      />
      <StatTrio />
    </>
  );
};

const Inner: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: STAGE }}>
      {/* b1 — the old flow, over the feature's own page */}
      {cut(frame, B1, B2) === 1 && <LiveBackdrop file={shotsFile} shot="page" from={B1} hold={B2 - B1} />}
      <MotionInsert
        effect="cornerTags"
        from={B1}
        dur={B2 - B1}
        accent={ACCENT}
        plate={0.7}
        data={{
          statement: "Old flow: template email + fixed send order",
          tags: ["Auto-built template", "Fixed send order", "Settings tab"],
        }}
      />

      {/* b2 — that system is gone, dark stage */}
      <MotionInsert
        effect="copyCorrection"
        from={B2}
        dur={B3 - B2}
        accent={ACCENT}
        plate={0.7}
        data={{
          wrong: "Auto-template + fixed queue + settings tab",
          right: "Owner writes & sends the first letter personally",
          label: "NOW",
        }}
      />

      {/* b3 — the real six-stage bar, drawn */}
      <StageGrid />

      {/* b4 — the approval gate, dark stage */}
      <MotionInsert
        effect="handoffExplain"
        from={B4}
        dur={B5 - B4}
        accent={ACCENT}
        plate={0.7}
        data={{
          from: "Stage change",
          to: "Approval gate",
          fromLabel: "BEFORE",
          toLabel: "AFTER",
          points: ["Checked right on the client card", "Must pass before cabinet link can send"],
        }}
      />
      <GateFootnote />

      {/* b5 — the result, drawn, holds to the end */}
      <ResultPanel />

      <ProductPlate />
      <TechCaption />
      <HeroNumber />
    </AbsoluteFill>
  );
};

export const FeatureKlientsClientCardFollowsK13: React.FC = () => (
  <PaletteProvider value={MOODS.mint}>
    <Inner />
  </PaletteProvider>
);
