// FeatureHittingBackMidBonusB26 — feature b26 — 1280x720, 994 frames @ 30fps, VOICE-SYNCED.
// archetype 2 zoom-in, mood slate. Motion direction v2 (feature-motion skill, 2026-10-07).
//
// Beat -> effect (data only from the feature row, no public commit URL verified tonight):
// b1 15-225   "score climbing, hits back by accident, round resets to zero"
//             quoteMarker over the feature's own page (backdrop "page"); carries the
//             one-line Boytasks product plate the viewer test requires.
// b2 225-391  "nothing about their progress changed, just left and came back"
//             keywordCaption over the features hub (backdrop "hub").
// b3 391-596  "a React setting now remembers which subject the round belongs to"
//             handoffExplain, dark stage (no public UI to record for this state).
// b4 596-814  "reopen the subject, resumes; switch subjects, starts clean"
//             pipelineFlow, dark stage. The one tech credit (TasksPage.tsx) lives here.
// b5 814-994  "leaving and coming back no longer costs a kid their score"
//             titleTakeover, dark stage; holds to the end, no fade.
//
// Persistent element (archetype 2, zoom-in): a lower-third mini "extra round" panel
// with three stat chips (SCORE / ROUND / WRONG). b1-b2 show it wide, all three chips
// equal size and dim-red (about to be lost). b3 flips all three to saved/green, still
// a wide view. At b4 the view hard-cuts (camera zoom, not a fade) into the ROUND chip
// alone, which keeps growing until by b5 it fills the lower third, with SCORE and
// WRONG riding along as small labelled pills inside it — the zoom-in archetype's
// "scale into one element until it fills the frame", and b5's closing result.

import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { MOODS, PaletteProvider, usePalette } from "./bright-theme";
import { fontFamily } from "./bright-primitives";
import { MotionInsert, LiveBackdrop, Arrive, cut } from "./motion-primitives";
import { tween, ease, punchScale } from "../../components/effects/motion/grammar";
import shotsFile from "./shots/b26.json";

const B1 = 15;
const B2 = 225;
const B3 = 391;
const B4 = 596;
const B5 = 814;
const END = 994;

/** Bright, readable on the dark plate — slate's own accent (#0E7490) is too dark there. */
const ACCENT = "#5EEAD4";
const STAGE = "#0B1420";

const sec = (frame: number, at: number, fps: number) => (frame - at) / fps;

// Lower-third geometry (1280x720, below the effects' safe bottom at y~587).
const LT = { x: 40, y: 606, w: 1200, h: 92 };
const PAD = 16;
const CHIP_W = (LT.w - PAD * 2 - 40) / 3;
const CHIP_H = 64;
const CHIP_Y = LT.y + 14;
const GAP = 20;
const chipX = (i: number) => LT.x + PAD + i * (CHIP_W + GAP);

const LABELS = ["SCORE", "ROUND", "WRONG"];

/** Viewer-test requirement: name the product once, plainly, in beat 1. */
const ProductPlate: React.FC = () => {
  const frame = useCurrentFrame();
  const P = usePalette();
  if (frame < B1 || frame >= B2) return null;
  const box = { x: 40, y: 40, w: 560, h: 56 };
  return (
    <Arrive at={B1 + 2} kind="wipe" box={box} dur={0.4}>
      <div
        style={{
          position: "absolute",
          left: box.x,
          top: box.y,
          width: box.w,
          height: box.h,
          display: "flex",
          alignItems: "center",
          gap: 10,
          padding: "0 14px",
          background: P.card,
          border: `2px solid ${P.border}`,
          borderRadius: 4,
          boxShadow: "4px 4px 0 rgba(0,0,0,0.5)",
          fontFamily,
        }}
      >
        <div style={{ fontSize: 15, fontWeight: 800, letterSpacing: 1, color: P.ink }}>BOYTASKS</div>
        <div style={{ fontSize: 12, fontWeight: 600, color: P.muted }}>kids finish tasks to unlock YouTube</div>
      </div>
    </Arrive>
  );
};

const LowerThird: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const P = usePalette();
  if (frame < B1) return null;

  const saved = frame >= B3; // b3: all three flip from "about to be lost" to "saved"
  const zoomed = frame >= B4; // b4: hard cut into the ROUND chip alone
  const final = frame >= B5; // b5: ROUND chip fills the lower third

  if (!zoomed) {
    return (
      <div style={{ position: "absolute", left: 0, top: 0, width: 1280, height: 720, fontFamily }}>
        <Arrive at={B1 + 4} kind="wipe" box={LT} dur={0.45}>
          <div
            style={{
              position: "absolute",
              left: LT.x,
              top: LT.y,
              width: LT.w,
              height: LT.h,
              background: P.card,
              borderRadius: 4,
              boxShadow: "6px 6px 0 rgba(0,0,0,0.55)",
            }}
          />
          <div style={{ position: "absolute", left: LT.x + 10, top: LT.y + 8, fontSize: 12, fontWeight: 800, letterSpacing: 2, color: P.muted }}>
            EXTRA ROUND
          </div>
        </Arrive>
        {LABELS.map((label, i) => {
          const tone = saved ? P.success : P.danger;
          const bg = saved ? P.successBg : P.dangerBg;
          const edge = saved ? P.successEdge : P.dangerEdge;
          return (
            <Arrive key={label} at={B1 + 24 + i * 10} kind="rise" box={{ x: chipX(i), y: CHIP_Y, w: CHIP_W, h: CHIP_H }}>
              <div
                style={{
                  position: "absolute",
                  left: chipX(i),
                  top: CHIP_Y,
                  width: CHIP_W,
                  height: CHIP_H,
                  background: bg,
                  border: `2px solid ${edge}`,
                  borderRadius: 4,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 4,
                }}
              >
                <div style={{ fontSize: 12, fontWeight: 800, letterSpacing: 1.6, color: tone }}>{label}</div>
                <div style={{ fontSize: 14, fontWeight: 700, color: P.ink }}>{saved ? "saved" : "lost on back"}</div>
              </div>
            </Arrive>
          );
        })}
      </div>
    );
  }

  // b4-b5: camera zooms into the ROUND chip; it grows until it fills the lower third.
  const growT = tween(sec(frame, B4, fps), 0, (B5 - B4 - 20) / fps, ease.power3InOut);
  const w = CHIP_W + growT * (LT.w - PAD * 2 - CHIP_W);
  const h = CHIP_H + growT * (LT.h - 28 - CHIP_H);
  const x = LT.x + PAD;
  const y = LT.y + 14 - growT * 6;
  const pop = punchScale(sec(frame, B4 + 6, fps), 0);

  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1280, height: 720, fontFamily }}>
      <div
        style={{
          position: "absolute",
          left: x,
          top: y,
          width: w,
          height: h,
          background: P.successBg,
          border: `2px solid ${P.successEdge}`,
          borderRadius: 4,
          boxShadow: "6px 6px 0 rgba(0,0,0,0.55)",
          transform: `scale(${pop})`,
          transformOrigin: "left center",
          display: "flex",
          alignItems: "center",
          padding: "0 20px",
          gap: 16,
          boxSizing: "border-box",
        }}
      >
        <div>
          <div style={{ fontSize: 13, fontWeight: 800, letterSpacing: 1.8, color: P.success }}>ROUND</div>
          <div style={{ fontSize: final ? 22 : 16, fontWeight: 800, color: P.ink, marginTop: 2 }}>
            {final ? "RESUMED exactly here" : "picking up where it stopped"}
          </div>
        </div>
        {final && (
          <div style={{ display: "flex", gap: 10, marginLeft: "auto" }}>
            {["SCORE kept", "WRONG kept"].map((t) => (
              <div
                key={t}
                style={{
                  background: P.card,
                  border: `2px solid ${P.successEdge}`,
                  borderRadius: 4,
                  padding: "6px 10px",
                  fontSize: 13,
                  fontWeight: 700,
                  color: P.ink,
                }}
              >
                {t}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

/** b3 supplement: handoffExplain's own "points" list lands only after this beat's
 * midpoint once pace() speeds it up for a beat this short. Sits between the effect's
 * safe bottom (~y587) and the lower-third bar (y>=606), full width — nothing else
 * draws there in b3 (LowerThird's chip row is at y>=606). */
const B3_POINTS: string[] = ["Keeps the current score", "Keeps the round number", "Keeps every wrong answer"];

const HandoffPointsRow: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const P = usePalette();
  if (frame < B3 || frame >= B4) return null;
  const t = sec(frame, B3, fps);
  const chipW = (1200 - 40) / 3;
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1280, height: 720, fontFamily }}>
      {B3_POINTS.map((text, i) => {
        const p = tween(t, 0.3 + i * 0.2, 0.3, ease.power3Out);
        return (
          <div
            key={text}
            style={{
              position: "absolute",
              left: 40 + i * (chipW + 20),
              top: 500,
              width: chipW,
              height: 86,
              background: P.card,
              border: `2px solid ${P.successEdge}`,
              borderRadius: 6,
              boxShadow: "5px 5px 0 rgba(0,0,0,0.4)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: "0 14px",
              textAlign: "center",
              opacity: p,
              transform: `translateY(${(1 - p) * 16}px)`,
            }}
          >
            <div style={{ fontSize: 15, fontWeight: 700, color: P.ink }}>{text}</div>
          </div>
        );
      })}
    </div>
  );
};

/** b4 supplement: pipelineFlow's own diagram sits small, top-left, leaving most of the
 * frame empty for a beat this length. Filled to the right of it (x>=420), clear of the
 * lower-third bar (y>=606). */
const PIPELINE_STEPS: string[] = ["Leave mid-round", "Reopen same subject", "Resumes exactly there"];

const PipelineFootnote: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const P = usePalette();
  if (frame < B4 || frame >= B5) return null;
  const t = sec(frame, B4, fps);
  const capP = tween(t, 0.15, 0.3, ease.power3Out);
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1280, height: 720, fontFamily }}>
      <div
        style={{
          position: "absolute",
          left: 420,
          top: 40,
          width: 780,
          opacity: capP,
          transform: `translateY(${(1 - capP) * -14}px)`,
        }}
      >
        <div
          style={{
            background: "rgba(0,0,0,0.72)",
            padding: "10px 24px",
            borderRadius: 8,
            color: "#fff",
            fontSize: 19,
            fontWeight: 800,
          }}
        >
          Switch subjects → starts clean
        </div>
      </div>
      {PIPELINE_STEPS.map((step, i) => {
        const p = tween(t, 0.3 + i * 0.22, 0.3, ease.power3Out);
        return (
          <div
            key={step}
            style={{
              position: "absolute",
              left: 420,
              top: 140 + i * 150,
              width: 780,
              height: 120,
              background: P.card,
              border: `2px solid ${P.successEdge}`,
              borderRadius: 8,
              boxShadow: "6px 6px 0 rgba(0,0,0,0.35)",
              display: "flex",
              alignItems: "center",
              gap: 18,
              padding: "0 28px",
              opacity: p,
              transform: `translateX(${(1 - p) * 24}px)`,
            }}
          >
            <div style={{ fontSize: 13, fontWeight: 800, letterSpacing: 2, color: P.muted, width: 28 }}>{`0${i + 1}`}</div>
            <div style={{ fontSize: 22, fontWeight: 700, color: P.ink }}>{step}</div>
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
      {/* b1 - the problem, over the feature's own page */}
      {cut(frame, B1, B2) === 1 && <LiveBackdrop file={shotsFile} shot="page" from={B1} hold={B2 - B1} />}
      <MotionInsert
        effect="quoteMarker"
        from={B1}
        dur={B2 - B1}
        accent={ACCENT}
        plate={0.7}
        data={{
          quote:
            "The score was climbing in extra-practice mode, then one accidental tap on the back button and the whole round was gone.",
          highlight: "one accidental tap",
          source: "Round reset to zero",
        }}
      />
      <ProductPlate />

      {/* b2 - nothing really changed, over the features hub */}
      {cut(frame, B2, B3) === 1 && <LiveBackdrop file={shotsFile} shot="hub" from={B2} hold={B3 - B2} />}
      <MotionInsert
        effect="keywordCaption"
        from={B2}
        dur={B3 - B2}
        accent={ACCENT}
        plate={0.7}
        data={{
          line1: "Nothing about their progress changed.",
          line2: "They just left the screen and came back.",
          keywords: ["Nothing changed", "left", "came back"],
        }}
      />

      {/* b3 - the fix: the round now remembers its subject */}
      <MotionInsert
        effect="handoffExplain"
        from={B3}
        dur={B4 - B3}
        accent={ACCENT}
        base={STAGE}
        data={{
          from: "Round forgets everything",
          to: "Round remembers its subject",
          points: ["Keeps the current score", "Keeps the round number", "Keeps every wrong answer"],
        }}
      />
      <HandoffPointsRow />

      {/* b4 - how it works, stage by stage; the one tech credit lives on this frame */}
      <MotionInsert
        effect="pipelineFlow"
        from={B4}
        dur={B5 - B4}
        accent={ACCENT}
        base={STAGE}
        data={{
          steps: ["Leave mid-round", "Reopen same subject", "Resumes exactly there"],
          result: "Switch subjects -> starts clean",
          system: "TasksPage.tsx",
        }}
      />
      <PipelineFootnote />

      {/* b5 - the verdict, holds to the end */}
      <MotionInsert
        effect="titleTakeover"
        from={B5}
        dur={END - B5}
        accent={ACCENT}
        base={STAGE}
        data={{
          title: "Score no longer wiped",
          kicker: "Leaving and coming back costs nothing",
        }}
      />

      <LowerThird />
    </AbsoluteFill>
  );
};

export const FeatureHittingBackMidBonusB26: React.FC = () => (
  <PaletteProvider value={MOODS.slate}>
    <Inner />
  </PaletteProvider>
);
