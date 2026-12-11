// FeatureCheckerUsedRunAfterB113 — feature b113 — 1280x720, 844 frames @ 30fps, VOICE-SYNCED.
// archetype 0 split-duel, mood slate. Motion direction v2 (feature-motion skill, 2026-10-07).
//
// Split-duel strip: SEPARATE PASSES (chaos, 5 disconnected batch-card tokens) on the left
// vs SELF-CHECKED INLINE (order, the same 5 tokens wired to the builder's own check) on the
// right. A vertical divider sweeps left→right across the clip, flipping each token from
// chaos to order as it passes — the only mover the archetype needs.
//
// Beat → effect:
// b1 15-218   "checked only after it was fully built... redoing the whole batch"
//             cornerTags over the feature's own page (the only verified live backdrop).
// b2 218-366  "wasted model calls and left a parent waiting longer, for nothing new"
//             keywordCaption, drawn stage.
// b3 366-536  "the builder runs that very same check on its own work, before done"
//             handoffExplain, drawn stage.
// b4 536-646  "Claude catches its own mistake and fixes it on the spot"
//             pipelineFlow, drawn stage, names the one tech term with its gloss.
// b5 646-844  "no more starting over... caught and corrected in the very pass"
//             drawn: a LogWindow of the self-check mechanism (no feature page,
//             no hub — gate 2), holds to the end.
// No verified commit URL was supplied for this feature (three hashes only, no live links),
// so no commit is shown as evidence — the mechanism is drawn from the commit messages'
// own meaning instead.
//
// Persistent element: the split-duel strip (archetype 0), b1 through END.

import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { MOODS, PaletteProvider, usePalette } from "./bright-theme";
import { fontFamily } from "./bright-primitives";
import { MotionInsert, LiveBackdrop, Arrive, cut } from "./motion-primitives";
import { tween, ease } from "../../components/effects/motion/grammar";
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

// Split-duel strip geometry (1280×720, below the effects' safe bottom at y≈587).
const LT = { x: 40, y: 606, w: 1200, h: 92 };
const TOKENS = ["card 1", "card 2", "card 3", "card 4", "card 5"];
const TOKEN_W = 170;
const TOKEN_GAP = 20;
const TOKENS_X = LT.x + 190;
const HUB_X = LT.x + LT.w - 150;

const sec = (frame: number, at: number, fps: number) => (frame - at) / fps;

// b3 (handoffExplain) and b4 (pipelineFlow) both leave row0 (y0-120) empty above
// their own content, and a band clear on the right in row4 (y480-600) below it —
// a small labelled card per empty band, restating that beat's own given text,
// fills them without inventing facts.
const FillBand: React.FC<{ from: number; box: { x: number; y: number; w: number; h: number }; text: string; sub?: string }> = ({
  from,
  box,
  text,
  sub,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const P = usePalette();
  if (frame < from) return null;
  const t = tween(sec(frame, from, fps), 0, 0.35, ease.power3Out);
  return (
    <div
      style={{
        position: "absolute",
        left: box.x,
        top: box.y,
        width: box.w,
        height: box.h,
        background: P.card,
        border: `2px solid ${ACCENT}`,
        borderRadius: 6,
        boxShadow: "6px 6px 0 rgba(0,0,0,0.5)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        opacity: t,
        fontFamily,
      }}
    >
      <div style={{ fontSize: 20, fontWeight: 800, color: P.ink, letterSpacing: 0.4, textAlign: "center" }}>{text}</div>
      {sub && <div style={{ fontSize: 12, fontWeight: 700, color: "#9CA8BD", marginTop: 4, letterSpacing: 1 }}>{sub}</div>}
    </div>
  );
};

const SplitDuelStrip: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const P = usePalette();
  if (frame < B1) return null;

  // Divider stays left through b1-b2 (still fully chaos, the cost compounding),
  // sweeps right across b3-b4 as the builder adds the self-check, settles fully
  // right by b5 — the result, zero restarts.
  const progress = frame < B2 ? 0 : tween(sec(frame, B2, fps), 0, (B5 - B2) / fps, ease.power3InOut);
  const dividerX = LT.x + 20 + progress * (LT.w - 40);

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
        <div style={{ position: "absolute", left: LT.x + 16, top: LT.y + 10, fontSize: 12, fontWeight: 800, letterSpacing: 2, color: P.accent }}>
          BOYTASKS
        </div>
        <div style={{ position: "absolute", left: LT.x + 16, top: LT.y + 70, fontSize: 12, fontWeight: 700, color: P.danger }}>
          SEPARATE PASSES
        </div>
        <div style={{ position: "absolute", left: HUB_X - 46, top: LT.y + 70, fontSize: 12, fontWeight: 700, color: P.success }}>
          SELF-CHECKED INLINE
        </div>
      </Arrive>

      {/* the 5 batch-card tokens — flip from chaos (dashed/gray) to order (lit/wired) as the divider passes */}
      {TOKENS.map((name, i) => {
        const x = TOKENS_X + i * (TOKEN_W + TOKEN_GAP) * 0.78;
        const flipAt = (i + 0.5) / TOKENS.length;
        const lit = progress > flipAt;
        return (
          <Arrive key={name} at={B1 + 24 + i * 6} kind="rise" box={{ x, y: LT.y + 20, w: TOKEN_W * 0.78, h: 56 }}>
            <div
              style={{
                position: "absolute",
                left: x,
                top: LT.y + 20,
                width: TOKEN_W * 0.78,
                height: 56,
                borderRadius: 4,
                background: lit ? P.successBg : P.dangerBg,
                border: `2px ${lit ? "solid" : "dashed"} ${lit ? P.successEdge : P.dangerEdge}`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 13,
                fontWeight: 800,
                color: lit ? P.success : P.danger,
                textTransform: "uppercase",
              }}
            >
              {name}
            </div>
            {lit && (
              <div
                style={{
                  position: "absolute",
                  left: x + TOKEN_W * 0.39,
                  top: LT.y + 48,
                  width: Math.max(0, HUB_X - (x + TOKEN_W * 0.39)),
                  height: 2,
                  background: P.successEdge,
                }}
              />
            )}
          </Arrive>
        );
      })}

      {/* the self-check node, right edge — lights up once the first card wires in */}
      <Arrive at={B3} kind="punch" box={{ x: HUB_X, y: LT.y + 16, w: 110, h: 64 }}>
        <div
          style={{
            position: "absolute",
            left: HUB_X,
            top: LT.y + 16,
            width: 110,
            height: 64,
            borderRadius: 4,
            background: progress > 0.1 ? P.success : P.card,
            border: `2px solid ${progress > 0.1 ? P.success : P.border}`,
            color: progress > 0.1 ? "#fff" : P.muted,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 12,
            fontWeight: 800,
            textAlign: "center",
            padding: "0 8px",
            boxSizing: "border-box",
          }}
        >
          self-check
        </div>
      </Arrive>

      {/* divider — the only continuous mover, sweeping chaos → order */}
      <div
        style={{
          position: "absolute",
          left: dividerX,
          top: LT.y + 6,
          width: 4,
          height: LT.h - 12,
          background: P.ink,
        }}
      />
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
        effect="cornerTags"
        from={B1}
        dur={B2 - B1}
        accent={ACCENT}
        plate={0.7}
        data={{
          statement: "Checked only after the batch was built",
          tags: ["Planner writes cards", "Builder writes cards", "Checker runs last", "One miss = redo all"],
        }}
      />

      {/* b2 — the cost of that order, drawn */}
      <MotionInsert
        effect="keywordCaption"
        from={B2}
        dur={B3 - B2}
        accent={ACCENT}
        plate={0.7}
        data={{
          line1: "Wasted model calls",
          line2: "longer wait, nothing new",
          keywords: ["wasted calls"],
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
          fromLabel: "BEFORE",
          toLabel: "NOW",
          points: ["Same checker reused", "Runs inline, mid-build", "Catches it before done"],
        }}
      />
      <FillBand from={B3 + 40} box={{ x: 140, y: 32, w: 420, h: 68 }} text="BEFORE → NOW" />
      <FillBand from={B3 + 55} box={{ x: 520, y: 522, w: 420, h: 68 }} text="Catches it before done" />

      {/* b4 — caught and fixed in the same pass, the one tech name with its gloss */}
      <MotionInsert
        effect="pipelineFlow"
        from={B4}
        dur={B5 - B4}
        accent={ACCENT}
        plate={0.7}
        data={{
          steps: ["Builder finishes draft", "Builder runs the checker", "Fixes flagged issue"],
          result: "Fixed before reporting done",
          system: "Claude — the AI writing the card",
        }}
      />
      <FillBand from={B4 + 40} box={{ x: 140, y: 32, w: 420, h: 68 }} text="Claude — the AI writing the card" />
      <FillBand from={B4 + 55} box={{ x: 520, y: 522, w: 420, h: 68 }} text="Fixed before reporting done" />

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

      <SplitDuelStrip />
    </AbsoluteFill>
  );
};

export const FeatureCheckerUsedRunAfterB113: React.FC = () => (
  <PaletteProvider value={MOODS.slate}>
    <Inner />
  </PaletteProvider>
);
