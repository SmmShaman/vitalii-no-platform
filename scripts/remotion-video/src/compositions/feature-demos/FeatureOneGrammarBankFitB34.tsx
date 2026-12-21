// FeatureOneGrammarBankFitB34 — feature b34 — 1280x720, 900 frames @ 30fps, VOICE-SYNCED.
// archetype 1 timeline, mood sand. Motion direction v2 (feature-motion skill, 2026-10-07).
//
// Beat → effect (data only from the feature row, vo-b34.json):
// b1 15-205   "One shared grammar bank served every kid the exact same eighteen
//             sentences, no matter their grade."
//             cornerTags over the feature's own page (backdrop).
// b2 205-416  "A seventh grader retrying grammar got easy third-grade sentences,
//             while a third grader could land on the hard stuff."
//             groupedBars: the crossed mismatch, over the page scrolled further.
// b3 416-578  "So the bank split into three tiers in React — easy, mid, and hard."
//             handoffExplain: one bank/one difficulty → three tiers by grade. The
//             one tech name (React) sits in this beat's own narration.
// b4 578-720  "Each child's grade now picks the right tier automatically, every time."
//             pipelineFlow: grade read → tier matched → sentences served.
// b5 720-900  "The tiers are wide enough that the next grade change needs zero edits."
//             drawn: a LogWindow built from the feature's own numbers, holding to
//             the end at full brightness — never the feature page again.
//
// Persistent element: a timeline ribbon (archetype 1), b1 through b5 — five
// milestone nodes (ONE BANK / MISMATCH / 3 TIERS / AUTO-PICK / GRADE-PROOF) along
// a horizontal band, each lighting up when its beat starts, with a progress track
// filling node-to-node as the clip advances through the chronological story.

import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { MOODS, PaletteProvider, usePalette } from "./bright-theme";
import { fontFamily } from "./bright-primitives";
import { LogWindow, type LogLine } from "./live-primitives";
import { MotionInsert, LiveBackdrop, cut } from "./motion-primitives";
import { tween, ease, mix, punchScale } from "../../components/effects/motion/grammar";
import shotsFile from "./shots/b34.json";

const B1 = 15;
const B2 = 205;
const B3 = 416;
const B4 = 578;
const B5 = 720;
const END = 900;

/** Accent tuned for the dark stage (sand's #B4531F is too dark on a plate). */
const ACCENT = "#F08A4B";
const STAGE = "#1C1610";

// Timeline ribbon geometry (1280×720, below the effects' safe bottom at y≈587).
const LT = { x: 40, y: 606, w: 1200, h: 92 };
const NODE_X = [100, 370, 640, 910, 1180];
const NODE_Y = LT.y + 30;
const LABELS = ["ONE BANK", "MISMATCH", "3 TIERS", "AUTO-PICK", "GRADE-PROOF"];
const BEATS = [B1, B2, B3, B4, B5];

const sec = (frame: number, at: number, fps: number) => (frame - at) / fps;

const LOG_LINES: LogLine[] = [
  { text: "grammar_bank: 1 tier → 3 tiers (easy / mid / hard)", tone: "accent" },
  { text: "easy tier — 18 sentences, youngest grades", tone: "muted" },
  { text: "mid tier — 18 sentences, tense & agreement", tone: "muted" },
  { text: "hard tier — 18 sentences, subordinate clauses, passive voice", tone: "muted" },
  { text: "grade → tier picked automatically", tone: "success" },
  { text: "bands built wide: next grade bump = 0 code changes", tone: "success" },
];

/** b1 supplement: the clip never names the product. A one-line plate in the top
 * safe strip (above cornerTags' central box and its top corner tags at y=104). */
const ProductPlate: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const P = usePalette();
  if (frame < B1 || frame >= B2) return null;
  const t = sec(frame, B1, fps);
  const p = tween(t, 0.1, 0.3, ease.power3Out);
  return (
    <div
      style={{
        position: "absolute",
        left: 360,
        top: 18,
        width: 560,
        padding: "10px 24px",
        background: P.card,
        border: `2px solid ${P.border}`,
        borderRadius: 8,
        boxShadow: "5px 5px 0 rgba(0,0,0,0.4)",
        textAlign: "center",
        fontFamily,
        opacity: p,
        transform: `translateY(${(1 - p) * -14}px)`,
      }}
    >
      <div style={{ fontSize: 24, fontWeight: 800, letterSpacing: 1.5, color: P.accent }}>BOYTASKS</div>
      <div style={{ fontSize: 13, fontWeight: 600, color: P.muted, marginTop: 2 }}>
        screen time, earned by finishing school &amp; chore tasks
      </div>
    </div>
  );
};

const TimelineRibbon: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const P = usePalette();
  if (frame < B1) return null;

  let trackX = NODE_X[0];
  if (frame >= B5) {
    trackX = NODE_X[4];
  } else {
    for (let i = 0; i < BEATS.length - 1; i++) {
      const start = BEATS[i];
      const next = BEATS[i + 1];
      if (frame >= start && frame < next) {
        const t = tween(sec(frame, start, fps), 0, (next - start) / fps, ease.power2Out);
        trackX = mix(t, NODE_X[i], NODE_X[i + 1]);
        break;
      }
    }
  }

  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1280, height: 720, fontFamily }}>
      <div
        style={{
          position: "absolute",
          left: LT.x,
          top: LT.y,
          width: LT.w,
          height: LT.h,
          background: P.card,
          border: `2px solid ${P.border}`,
          borderRadius: 8,
          boxSizing: "border-box",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            position: "absolute",
            left: NODE_X[0] - LT.x,
            top: NODE_Y - LT.y,
            width: 3,
            height: 3,
            background: P.border,
          }}
        />
        <div
          style={{
            position: "absolute",
            left: NODE_X[0] - LT.x,
            top: NODE_Y - LT.y - 1.5,
            width: trackX - NODE_X[0],
            height: 3,
            background: P.accent,
          }}
        />
        {NODE_X.map((x, i) => {
          const active = frame >= BEATS[i];
          const punch = active ? punchScale(sec(frame, BEATS[i], fps), 0) : 1;
          return (
            <React.Fragment key={i}>
              <div
                style={{
                  position: "absolute",
                  left: x - LT.x - 8,
                  top: NODE_Y - LT.y - 8,
                  width: 16,
                  height: 16,
                  borderRadius: 8,
                  background: active ? P.accent : P.chipBg,
                  border: `2px solid ${active ? P.accent : P.border}`,
                  transform: `scale(${punch})`,
                  transformOrigin: "50% 50%",
                  boxSizing: "border-box",
                }}
              />
              <div
                style={{
                  position: "absolute",
                  left: x - LT.x - 70,
                  top: NODE_Y - LT.y + 16,
                  width: 140,
                  textAlign: "center",
                  fontSize: 12,
                  fontWeight: 800,
                  letterSpacing: 1.2,
                  color: active ? P.ink : P.muted,
                }}
              >
                {LABELS[i]}
              </div>
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};

/** b3 supplement: handoffExplain's camera move leaves a near-empty gap between the
 * "to" card arriving and its points list starting (pace() compresses both into this
 * beat's short window). Restated immediately, above the TimelineRibbon (LT.y=606). */
const B3_POINTS: string[] = [
  "Easy: youngest grades, basics",
  "Mid: tense and agreement",
  "Hard: subordinate clauses, passive voice",
];

const HandoffPointsRow: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const P = usePalette();
  if (frame < B3 || frame >= B4) return null;
  const t = sec(frame, B3, fps);
  const gap = 18;
  const chipW = (1200 - 2 * gap) / 3;
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1280, height: 720, fontFamily }}>
      {B3_POINTS.map((text, i) => {
        const p = tween(t, 0.3 + i * 0.18, 0.3, ease.power3Out);
        return (
          <div
            key={text}
            style={{
              position: "absolute",
              left: 40 + i * (chipW + gap),
              top: 290,
              width: chipW,
              height: 120,
              background: P.card,
              border: `2px solid ${P.successEdge}`,
              borderRadius: 6,
              boxShadow: "5px 5px 0 rgba(0,0,0,0.4)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: "0 16px",
              textAlign: "center",
              opacity: p,
              transform: `translateY(${(1 - p) * 16}px)`,
            }}
          >
            <div style={{ fontSize: 17, fontWeight: 700, color: P.ink }}>{text}</div>
          </div>
        );
      })}
    </div>
  );
};

/** b3 supplement: "in React" is only ever spoken, never shown. A slim plate in the
 * top safe strip (above handoffExplain's cards, which start at y=120) names the
 * real file/constants the backdrop already carries, dimmed, in the background
 * (TasksPage.tsx / EXTRA_GRAMMAR_EASY), plus a gloss line for the one tech term. */
const ReactProofPlate: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const P = usePalette();
  if (frame < B3 || frame >= B4) return null;
  const t = sec(frame, B3, fps);
  const p = tween(t, 0.1, 0.3, ease.power3Out);
  return (
    <div
      style={{
        position: "absolute",
        left: 60,
        top: 14,
        width: 1160,
        padding: "10px 28px",
        background: P.card,
        border: `2px solid ${P.border}`,
        borderRadius: 8,
        boxShadow: "5px 5px 0 rgba(0,0,0,0.4)",
        opacity: p,
        transform: `translateY(${(1 - p) * -14}px)`,
      }}
    >
      <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: 2, color: P.muted }}>REACT COMPONENT</div>
      <div
        style={{
          fontFamily: '"JetBrains Mono", "SFMono-Regular", Menlo, Consolas, monospace',
          fontSize: 21,
          fontWeight: 700,
          color: P.accent,
          marginTop: 3,
        }}
      >
        TasksPage.tsx → EXTRA_GRAMMAR_EASY / MID / HARD
      </div>
      <div style={{ fontSize: 12, fontWeight: 600, color: P.muted, marginTop: 3 }}>
        React — the UI library this screen is built with
      </div>
    </div>
  );
};

/** b4 supplement: pipelineFlow's own diagram lands small and late for this beat's
 * window. The same 3 steps + result restated as a compact row, above the ribbon. */
const PIPELINE_STEPS: string[] = ["Read the child's grade", "Match grade to tier", "Serve those 18 sentences"];

const PipelineFootnote: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const P = usePalette();
  if (frame < B4 || frame >= B5) return null;
  const t = sec(frame, B4, fps);
  const capP = tween(t, 0.15, 0.3, ease.power3Out);
  const gap = 18;
  const chipW = (1200 - 2 * gap) / 3;
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1280, height: 720, fontFamily }}>
      <div
        style={{
          position: "absolute",
          left: 40,
          top: 60,
          width: 1200,
          opacity: capP,
          transform: `translateY(${(1 - capP) * -14}px)`,
        }}
      >
        <div
          style={{
            background: "rgba(0,0,0,0.6)",
            padding: "10px 24px",
            borderRadius: 8,
            color: "#fff",
            fontSize: 19,
            fontWeight: 800,
            display: "inline-block",
          }}
        >
          Right difficulty, automatically
        </div>
      </div>
      {PIPELINE_STEPS.map((step, i) => {
        const p = tween(t, 0.32 + i * 0.18, 0.3, ease.power3Out);
        return (
          <div
            key={step}
            style={{
              position: "absolute",
              left: 40 + i * (chipW + gap),
              top: 170,
              width: chipW,
              height: 220,
              background: P.card,
              border: `2px solid ${P.successEdge}`,
              borderRadius: 8,
              boxShadow: "6px 6px 0 rgba(0,0,0,0.35)",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: 10,
              padding: "0 16px",
              textAlign: "center",
              opacity: p,
              transform: `translateY(${(1 - p) * 20}px)`,
            }}
          >
            <div style={{ fontSize: 13, fontWeight: 800, letterSpacing: 2, color: P.muted }}>{`0${i + 1}`}</div>
            <div style={{ fontSize: 18, fontWeight: 700, color: P.ink }}>{step}</div>
          </div>
        );
      })}
    </div>
  );
};

const Inner: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: STAGE }}>
      {cut(frame, B1, B2) === 1 && <LiveBackdrop file={shotsFile} shot="page" from={B1} hold={B2 - B1} />}
      <MotionInsert
        effect="cornerTags"
        from={B1}
        dur={B2 - B1}
        accent={ACCENT}
        plate={0.7}
        data={{
          statement: "Same 18 sentences for everyone",
          tags: ["One bank", "Every grade", "18 sentences", "No matching"],
        }}
      />
      <ProductPlate />

      {cut(frame, B2, B3) === 1 && (
        <LiveBackdrop file={shotsFile} shot="page2" from={B2} hold={B3 - B2} focus={{ x: 0.5, y: 0.3 }} />
      )}
      <MotionInsert
        effect="ratioBars"
        from={B2}
        dur={B3 - B2}
        accent={ACCENT}
        plate={0.7}
        data={{
          title: "Grade didn't change what came up",
          unit: "of 18",
          a: { label: "3rd grader could get Q#", value: 7 },
          b: { label: "7th grader could get Q#", value: 3 },
          caption: "same random pool",
        }}
      />

      {cut(frame, B3, B4) === 1 && (
        <LiveBackdrop file={shotsFile} shot="page3" from={B3} hold={B4 - B3} focus={{ x: 0.5, y: 0.3 }} />
      )}
      <MotionInsert
        effect="handoffExplain"
        from={B3}
        dur={B4 - B3}
        accent={ACCENT}
        plate={0.7}
        data={{
          from: "One bank, one difficulty",
          to: "Three tiers by grade",
          points: [
            "Easy: youngest grades, basics",
            "Mid: tense and agreement",
            "Hard: subordinate clauses, passive voice",
          ],
        }}
      />
      <HandoffPointsRow />
      <ReactProofPlate />

      {cut(frame, B4, B5) === 1 && (
        <LiveBackdrop file={shotsFile} shot="page4" from={B4} hold={B5 - B4} focus={{ x: 0.5, y: 0.3 }} />
      )}
      <MotionInsert
        effect="pipelineFlow"
        from={B4}
        dur={B5 - B4}
        accent={ACCENT}
        plate={0.7}
        data={{
          steps: ["Read the child's grade", "Match grade to tier", "Serve those 18 sentences"],
          result: "Right difficulty, automatically",
        }}
      />
      <PipelineFootnote />

      {frame >= B5 && <LogWindow lines={LOG_LINES} title="boytasks — grammar_bank.ts" from={B5} opacity={1} />}

      <TimelineRibbon />
    </AbsoluteFill>
  );
};

export const FeatureOneGrammarBankFitB34: React.FC = () => (
  <PaletteProvider value={MOODS.sand}>
    <Inner />
  </PaletteProvider>
);
