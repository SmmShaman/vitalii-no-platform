// FeatureKlientsAnalysisPicksOneK12 — feature k12 — 1280x720, 1034 frames @ 30fps, VOICE-SYNCED.
// archetype 6 sidebar, mood sand. Motion direction v2 (feature-motion skill, 2026-10-07).
//
// Beat → effect (data only from the feature row, solution_en):
// b1 15-207   "a firm used to get seven random images with no story — and had
//             to invent what to even say about them"
//             titleTakeover over the feature's own page (backdrop): old-flow
//             statement, no story behind the images.
// b2 207-445  "a new pipeline, built in Node.js, studies the real product and
//             picks exactly one campaign worth running"
//             funnelAbsorption, dark stage: real product data + one selling
//             period + up to 4 candidates narrow into 1 chosen campaign.
// b3 445-648  "it writes the posts too — pitch, Norwegian text, and
//             translation — so nothing's left blank"
//             cardCounter, dark stage: pitch / Norwegian text / Ukrainian
//             text, each filled — plus the ONE tech caption of the whole
//             clip, naming the real file behind it.
// b4 648-800  "if there's nothing real to sell, it stops, instead of faking
//             a campaign"
//             handoffExplain, dark stage: always-forces-a-campaign (before)
//             -> stops with no real angle (after), with the two real guards.
// b5 800-1034 "seven scattered images are now one real campaign, with its
//             own name, goal, and finished posts"
//             drawn: LogWindow (real lines from solution_en) + closing stat
//             trio (7 old images / 1 campaign / 0 blank posts), holds to the
//             end at full brightness — never the feature page or hub.
//
// Persistent element: sidebar (archetype 6) — fixed 330px-wide opaque left
// column, alive for the whole clip. Carries the product-name plate (b1
// only) and one running claim per beat. Every MotionInsert effect is wrapped
// in StageBox, which rescales the full 1280x720 canvas it expects down to
// the 950px stage region to the right of the sidebar, so no catalog effect
// can ever draw under the sidebar.

import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { MOODS, PaletteProvider, usePalette } from "./bright-theme";
import { fontFamily } from "./bright-primitives";
import { MotionInsert, LiveBackdrop, cut } from "./motion-primitives";
import { punchScale } from "../../components/effects/motion/grammar";
import { LogWindow, type LogLine } from "./live-primitives";
import shotsFile from "./shots/k12.json";

const B1 = 15;
const B2 = 207;
const B3 = 445;
const B4 = 648;
const B5 = 800;
const END = 1034;

/** sand's own accent (#B4531F) is too dark on the near-black MotionInsert plate. */
const ACCENT = "#F08A4B";
const STAGE = "#1C1610";

const SIDEBAR_W = 330;
const STAGE_X = SIDEBAR_W;
const STAGE_W = 1280 - SIDEBAR_W;

const sec = (frame: number, at: number, fps: number) => (frame - at) / fps;

/** Rescales a full 1280x720 MotionInsert output into the 950px stage region,
 * so catalog effects (authored edge-to-edge) never land under the sidebar. */
const StageBox: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div style={{ position: "absolute", left: STAGE_X, top: 0, width: STAGE_W, height: 720, overflow: "hidden" }}>
    <div
      style={{
        position: "absolute",
        left: (STAGE_W - 1280) / 2,
        top: 0,
        width: 1280,
        height: 720,
        transform: `scale(${STAGE_W / 1280})`,
        transformOrigin: "50% 50%",
      }}
    >
      {children}
    </div>
  </div>
);

const CLAIMS = [
  "Seven images, no story",
  "One real campaign, chosen",
  "Posts written, nothing blank",
  "No angle? It stops",
  "1 campaign, fully built",
];

/** The persistent archetype-6 element: opaque sidebar, alive for the whole clip. */
const Sidebar: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const P = usePalette();
  const bounds = [B1, B2, B3, B4, B5];
  const idx = bounds.filter((b) => frame >= b).length - 1;
  const at = bounds[Math.max(idx, 0)];
  const claim = CLAIMS[Math.max(idx, 0)];
  const sc = punchScale(sec(frame, at, fps), 0);
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        width: SIDEBAR_W,
        height: 720,
        background: P.ink,
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        padding: "0 28px",
        fontFamily,
        boxShadow: "6px 0 24px rgba(0,0,0,0.35)",
      }}
    >
      {frame >= B1 && frame < B2 && (
        <div
          style={{
            position: "absolute",
            top: 24,
            left: 28,
            right: 28,
            fontSize: 13,
            fontWeight: 700,
            color: "#FFFFFF",
            background: "rgba(0,0,0,0.3)",
            borderRadius: 6,
            padding: "8px 10px",
            lineHeight: 1.35,
          }}
        >
          Klient — map CRM for local businesses
        </div>
      )}
      {frame >= B1 && (
        <div
          key={claim}
          style={{
            fontSize: 30,
            fontWeight: 800,
            color: "#FFFFFF",
            lineHeight: 1.25,
            transform: `scale(${sc})`,
          }}
        >
          {claim}
        </div>
      )}
      <div style={{ position: "absolute", bottom: 28, left: 28, display: "flex", gap: 8 }}>
        {bounds.map((b, i) => (
          <div
            key={b}
            style={{
              width: 10,
              height: 10,
              borderRadius: 5,
              background: frame >= b ? ACCENT : "rgba(255,255,255,0.25)",
            }}
          />
        ))}
      </div>
    </div>
  );
};

/** b3 only: the one tech-credibility caption in the whole clip. */
const TechCaption: React.FC = () => {
  const frame = useCurrentFrame();
  if (frame < B3 || frame >= B4) return null;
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
      runner/agents.mjs — campaign-v1 analysis
    </div>
  );
};

/** b5: drawn LogWindow (real facts from solution_en) + closing stat trio. */
const LOG_LINES: LogLine[] = [
  { t: "scan", text: "up to 4 candidate campaigns considered", tone: "muted" },
  { t: "pick", text: "1 campaign selected: real goal, real product", tone: "accent" },
  { t: "write", text: "pitch + brief generated by 7-role review", tone: "accent" },
  { t: "write", text: "Norwegian post text drafted", tone: "success" },
  { t: "write", text: "Ukrainian translation drafted", tone: "success" },
  { t: "check", text: "fact guard: no invented claims pass", tone: "success" },
  { t: "check", text: "reviewer approves before it ships", tone: "success" },
];

const StatTrio: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const P = usePalette();
  const stats: [string, string][] = [
    ["7", "OLD IMAGES"],
    ["1", "CAMPAIGN"],
    ["0", "BLANK POSTS"],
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
              left: STAGE_X + 20 + i * 300,
              top: 500,
              width: 270,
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
            <div style={{ fontSize: 52, fontWeight: 900, color: P.success }}>{n}</div>
            <div style={{ fontSize: 13, fontWeight: 800, letterSpacing: 2, color: P.muted, marginTop: 4 }}>{label}</div>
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
        title="klient — analysis worker"
        from={B5 + 10}
        every={16}
        opacity={1}
        win={{ x: STAGE_X + 20, y: 40, w: STAGE_W - 40, h: 420 }}
        fontSize={18}
      />
      <StatTrio />
    </>
  );
};

const Inner: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: STAGE }}>
      {/* b1 — the old flow, over the feature's own page, confined to the stage region */}
      {cut(frame, B1, B2) === 1 && (
        <div style={{ position: "absolute", left: STAGE_X, top: 0, width: STAGE_W, height: 720, overflow: "hidden" }}>
          <div style={{ position: "absolute", left: -STAGE_X, top: 0, width: 1280, height: 720 }}>
            <LiveBackdrop file={shotsFile} shot="page" from={B1} hold={B2 - B1} />
          </div>
        </div>
      )}
      <StageBox>
        <MotionInsert
          effect="titleTakeover"
          from={B1}
          dur={B2 - B1}
          accent={ACCENT}
          plate={0.6}
          data={{ title: "Seven images. No story.", kicker: "OLD FLOW" }}
        />
      </StageBox>

      {/* b2 — the funnel: real data narrows to one campaign */}
      <StageBox>
        <MotionInsert
          effect="funnelAbsorption"
          from={B2}
          dur={B3 - B2}
          accent={ACCENT}
          base={STAGE}
          data={{
            inputs: ["Real product data", "One selling period", "Up to 4 candidates"],
            result: "1 chosen campaign",
          }}
        />
      </StageBox>

      {/* b3 — the posts it writes, nothing left blank */}
      <StageBox>
        <MotionInsert
          effect="cardCounter"
          from={B3}
          dur={B4 - B3}
          accent={ACCENT}
          base={STAGE}
          data={{
            cards: [
              { label: "Pitch", value: 1 },
              { label: "Norwegian text", value: 1 },
              { label: "Ukrainian text", value: 1 },
            ],
            unit: "post",
            totalLabel: "Nothing left blank",
          }}
        />
      </StageBox>

      {/* b4 — the guard: stops rather than fakes a campaign */}
      <StageBox>
        <MotionInsert
          effect="handoffExplain"
          from={B4}
          dur={B5 - B4}
          accent={ACCENT}
          base={STAGE}
          data={{
            from: "Always forces a campaign",
            to: "Stops with no real angle",
            fromLabel: "BEFORE",
            toLabel: "AFTER",
            points: ["No product photo -> stop", "Dead channel -> stop"],
          }}
        />
      </StageBox>

      {/* b5 — the result, drawn, holds to the end */}
      <ResultPanel />

      <TechCaption />
      <Sidebar />
    </AbsoluteFill>
  );
};

export const FeatureKlientsAnalysisPicksOneK12: React.FC = () => (
  <PaletteProvider value={MOODS.sand}>
    <Inner />
  </PaletteProvider>
);
