// FeatureKlientsAgentsGradeEveryK10 — feature k10 — 1280x720, 954 frames @ 30fps, VOICE-SYNCED.
// archetype 4 flow-map, mood violet. Motion direction v2 (feature-motion skill, 2026-10-07).
//
// Klient — map-based CRM for local businesses in six Innlandet towns.
//
// Beat → effect (data only from the feature row, see vo-scripts/feature-vo/meta-k10.json):
// b1 15-237   "grabbed the first photos uploaded, couldn't tell sharp from blurry duplicate"
//             cornerTags over the feature's own page (the only verified live backdrop).
//             Lower third: the token lands on UPLOAD POOL, unlit — first‑come, no grading.
// b2 238-417  "an agent grades every photo one to five and flags duplicates"
//             statusFocus, dark stage. Lower third: token moves to GRADE + FLAG, lights up.
// b3 418-624  "a bit of Node.js runs the check fresh every time" (the one tech name + gloss)
//             LogWindow — the grader's own log lines, built only from the 1-5 scale and the
//             8→14 pool size described in the feature row, never invented numbers.
// b4 625-772  "each prompt now picks the right image generation style for the job"
//             hubRouting, dark stage. Lower third: token moves to STYLE MATCH, lights up.
// b5 772-954  "instead of the first eight uploads, now draws from up to fourteen"
//             ratioBars 8 vs 14, dark stage, holds to the end, no fade. Lower third: token
//             moves to 14 REFS, lights up — the clip ends on the drawn chart, not a live page.
//
// Persistent element: the flow-map lower third (archetype 4), four nodes, B1 through END.
import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { MOODS, PaletteProvider, usePalette } from "./bright-theme";
import { fontFamily } from "./bright-primitives";
import { MotionInsert, LiveBackdrop, Arrive, cut } from "./motion-primitives";
import { LogWindow } from "./live-primitives";
import { tween, ease, mix, punchScale } from "../../components/effects/motion/grammar";
import shotsFile from "./shots/k10.json";

const B1 = 15;
const B2 = 238;
const B3 = 418;
const B4 = 625;
const B5 = 772;
const END = 954;

const ACCENT = "#9A6BD6";
const STAGE = "#17121F";

// Lower third geometry (1280×720, below the effects' safe bottom).
const LT = { x: 40, y: 606, w: 1200, h: 92 };
const LINE_Y = LT.y + 50;
const NODE_W = 200;
const NODE_GAP = 20;
const NODE_X = [268, 268 + NODE_W + NODE_GAP, 268 + 2 * (NODE_W + NODE_GAP), 268 + 3 * (NODE_W + NODE_GAP)];
const NODES = [
  { label: "UPLOAD POOL", sub: "first 8 in" },
  { label: "GRADE + FLAG", sub: "1-5 scale" },
  { label: "STYLE MATCH", sub: "per prompt" },
  { label: "14 REFS", sub: "across all posts" },
];

const sec = (frame: number, at: number, fps: number) => (frame - at) / fps;

const LowerThird: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const P = usePalette();
  if (frame < B1) return null;

  const litCount = frame >= B5 ? 4 : frame >= B4 ? 3 : frame >= B2 ? 2 : 1;

  const centerX = (i: number) => NODE_X[i] + NODE_W / 2;
  let tokenX = centerX(0);
  if (frame >= B2 - 24 && frame < B2) {
    const p = tween(sec(frame, B2 - 24, fps), 0, 24 / fps, ease.power3Out);
    tokenX = mix(p, centerX(0), centerX(1));
  } else if (frame >= B2 && frame < B4) {
    tokenX = centerX(1);
  } else if (frame >= B4 - 24 && frame < B4) {
    const p = tween(sec(frame, B4 - 24, fps), 0, 24 / fps, ease.power3Out);
    tokenX = mix(p, centerX(1), centerX(2));
  } else if (frame >= B4 && frame < B5) {
    tokenX = centerX(2);
  } else if (frame >= B5 - 24 && frame < B5) {
    const p = tween(sec(frame, B5 - 24, fps), 0, 24 / fps, ease.power3Out);
    tokenX = mix(p, centerX(2), centerX(3));
  } else if (frame >= B5) {
    tokenX = centerX(3);
  }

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
        <div style={{ position: "absolute", left: LT.x + 22, top: LT.y + 16, width: 190 }}>
          <div style={{ fontSize: 13, fontWeight: 800, letterSpacing: 2.4, color: P.accent }}>KLIENT</div>
          <div style={{ fontSize: 15, fontWeight: 700, color: P.ink, marginTop: 4, lineHeight: 1.2 }}>
            CRM for local
            <br />
            businesses, 6 towns
          </div>
        </div>
        <div style={{ position: "absolute", left: NODE_X[0] - 22, top: LINE_Y - 1, width: 960, height: 2, background: P.border }} />
      </Arrive>

      {NODES.map((n, i) => {
        const lit = i < litCount;
        return (
          <Arrive key={i} at={B1 + 20 + i * 2} kind="rise" box={{ x: NODE_X[i], y: LT.y + 14, w: NODE_W, h: 64 }}>
            <div
              style={{
                position: "absolute",
                left: NODE_X[i],
                top: LT.y + 14,
                width: NODE_W,
                height: 64,
                background: lit ? P.successBg : P.card,
                border: lit ? `2px solid ${P.successEdge}` : `2px dashed ${P.muted}`,
                borderRadius: 4,
                padding: "8px 12px",
                boxSizing: "border-box",
              }}
            >
              <div style={{ fontSize: 12, fontWeight: 800, letterSpacing: 1.4, color: lit ? P.success : P.muted }}>
                {n.label}
              </div>
              <div style={{ fontSize: 14, fontWeight: 700, marginTop: 4, color: P.ink }}>{n.sub}</div>
            </div>
          </Arrive>
        );
      })}

      {/* the token riding the route */}
      <div
        style={{
          position: "absolute",
          left: tokenX - 9,
          top: LINE_Y - 9,
          width: 18,
          height: 18,
          borderRadius: 9,
          background: P.accent,
          boxShadow: `0 0 0 4px ${P.accentBg}`,
        }}
      />

      {/* b3: the one tech-credibility tag, with its gloss */}
      {frame >= B3 && frame < B4 && (
        <div
          style={{
            position: "absolute",
            left: NODE_X[1],
            top: LT.y - 30,
            fontSize: 14,
            fontWeight: 800,
            color: "#fff",
            background: P.ink,
            padding: "6px 12px",
            borderRadius: 4,
            transform: `scale(${punchScale(sec(frame, B3, fps), 0)})`,
          }}
        >
          Node.js — the code that runs the check
        </div>
      )}
    </div>
  );
};

const Inner: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: STAGE }}>
      {/* b1 — the problem, over the feature's own page (the only verified live backdrop) */}
      {cut(frame, B1, B2) === 1 && <LiveBackdrop file={shotsFile} shot="page" from={B1} hold={B2 - B1} />}
      <MotionInsert
        effect="cornerTags"
        from={B1}
        dur={B2 - B1}
        accent={ACCENT}
        plate={0.7}
        data={{
          statement: "Picked blind, first photos in",
          tags: ["Blurry shots not caught", "Same plate on IG + FB", "Only the first 8 uploads"],
        }}
      />
      {/* WAVE D fix: a clear product-plate + backdrop caption, placed above/below the
          cornerTags corner slots (top tags start at y:104, bottom tags end by y:520) so
          nothing collides. Answers "what is this product" and "what page is this". */}
      {cut(frame, B1, B2) === 1 && (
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
              background: "rgba(0,0,0,0.5)",
              borderBottom: `2px solid ${ACCENT}`,
            }}
          >
            <div style={{ fontSize: 16, fontWeight: 800, letterSpacing: 2, color: "#fff" }}>
              KLIENT — CRM THAT FINDS &amp; TRACKS LOCAL BUSINESSES, 6 TOWNS
            </div>
          </div>
          <div
            style={{
              position: "absolute",
              left: 0,
              top: 540,
              width: 1280,
              height: 56,
              display: "flex",
              alignItems: "center",
              padding: "0 36px",
              background: "rgba(0,0,0,0.5)",
              borderTop: `2px solid ${ACCENT}`,
            }}
          >
            <div style={{ fontSize: 13, fontWeight: 700, letterSpacing: 0.6, color: "#EDEDED" }}>
              Live on Klient's own page · these photos become each business's AI marketing images
            </div>
          </div>
        </>
      )}

      {/* b2 — the grading agent, dark stage */}
      <MotionInsert
        effect="statusFocus"
        from={B2}
        dur={B3 - B2}
        accent={ACCENT}
        base={STAGE}
        data={{
          title: "Grading every photo",
          claims: [
            { text: "Sharp product shot", verdict: "yes" },
            { text: "Blurry duplicate", verdict: "no" },
            { text: "Borderline angle", verdict: "unclear" },
          ],
        }}
      />
      {/* WAVE C fix: statusFocus's own footprint is small and centered — these bands restate
          the same claims across the empty top strip and the gap above the lower third. */}
      {cut(frame, B2, B3) === 1 && (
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
            <div style={{ fontSize: 16, fontWeight: 800, letterSpacing: 2, color: "#fff" }}>GRADING EVERY PHOTO</div>
          </div>
          <div
            style={{
              position: "absolute",
              left: 0,
              top: 540,
              width: 1280,
              height: 56,
              display: "flex",
              alignItems: "center",
              padding: "0 36px",
              background: "rgba(0,0,0,0.4)",
              borderTop: `2px solid ${ACCENT}`,
            }}
          >
            <div style={{ fontSize: 13, fontWeight: 700, letterSpacing: 0.6, color: "#EDEDED" }}>
              3 claims checked each pass — scored 1 to 5, duplicates flagged
            </div>
          </div>
        </>
      )}

      {/* b3 — the product running: the grader's own log, dark stage */}
      {frame >= B3 && frame < B4 && (
        <AbsoluteFill style={{ background: STAGE }}>
          <LogWindow
            title="photo-grader.js"
            from={B3}
            every={16}
            opacity={1}
            win={{ x: 150, y: 170, w: 980, h: 420 }}
            lines={[
              { t: "#1", text: "photo_14.jpg -> score 5/5", tone: "success" },
              { t: "#2", text: "photo_09.jpg -> score 2/5 (excluded)", tone: "danger" },
              { t: "#3", text: "photo_11.jpg -> DUPLICATE of photo_04", tone: "danger" },
              { t: "#4", text: "photo_06.jpg -> score 4/5", tone: "success" },
              { t: "#5", text: "14 photos checked, 3 excluded", tone: "muted" },
            ]}
          />
        </AbsoluteFill>
      )}

      {/* b4 — the style picker, dark stage */}
      <MotionInsert
        effect="hubRouting"
        from={B4}
        dur={B5 - B4}
        accent={ACCENT}
        base={STAGE}
        data={{
          hub: "Style picker",
          inputs: ["Product shot", "Team photo", "Interior shot"],
          outputs: ["Style A", "Style B", "Style C"],
        }}
      />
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
            <div style={{ fontSize: 16, fontWeight: 800, letterSpacing: 2, color: "#fff" }}>
              STYLE PICKER — ONE LOOK PER AI-IMAGE PROMPT
            </div>
          </div>
          <div
            style={{
              position: "absolute",
              left: 0,
              top: 540,
              width: 1280,
              height: 56,
              display: "flex",
              alignItems: "center",
              padding: "0 36px",
              background: "rgba(0,0,0,0.4)",
              borderTop: `2px solid ${ACCENT}`,
            }}
          >
            <div style={{ fontSize: 13, fontWeight: 700, letterSpacing: 0.6, color: "#EDEDED" }}>
              3 photo types routed → 3 image styles, matched automatically
            </div>
          </div>
        </>
      )}

      {/* b5 — the result, drawn, holds to the end, no fade */}
      <MotionInsert
        effect="ratioBars"
        from={B5}
        dur={END - B5}
        accent={ACCENT}
        base={STAGE}
        data={{
          title: "Reference photos per analysis",
          a: { label: "Before", value: 8 },
          b: { label: "Now", value: 14 },
          unit: "photos",
          caption: "x1.8 more choice",
        }}
      />
      {frame >= B5 && (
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
            <div style={{ fontSize: 16, fontWeight: 800, letterSpacing: 2, color: "#fff" }}>
              REFERENCE PHOTOS PER ANALYSIS
            </div>
          </div>
          <div
            style={{
              position: "absolute",
              left: 0,
              top: 540,
              width: 1280,
              height: 56,
              display: "flex",
              alignItems: "center",
              padding: "0 36px",
              background: "rgba(0,0,0,0.4)",
              borderTop: `2px solid ${ACCENT}`,
            }}
          >
            <div style={{ fontSize: 13, fontWeight: 700, letterSpacing: 0.6, color: "#EDEDED" }}>
              8 → 14 photos per analysis · x1.8 more choice
            </div>
          </div>
        </>
      )}

      <LowerThird />
    </AbsoluteFill>
  );
};

export const FeatureKlientsAgentsGradeEveryK10: React.FC = () => (
  <PaletteProvider value={MOODS.violet}>
    <Inner />
  </PaletteProvider>
);
