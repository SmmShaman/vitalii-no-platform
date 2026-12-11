// FeatureKlientsIdentityGateCatchesK17 — feature k17 — 1280x720, 834 frames @ 30fps, VOICE-SYNCED.
// archetype 3 card-deck, mood sand. Motion direction v2 (feature-motion skill, 2026-10-07).
//
// Klient — map-based CRM for local businesses in six Innlandet towns.
//
// Beat → effect (data only from the feature row, see vo-scripts/feature-vo/meta-k17.json):
// b1 15-235   "listed name didn't match who actually ran the business ... about to be billed"
//             quoteMarker over the feature's own page (the only verified live backdrop tonight).
// b2 235-412  "Klient now cross-checks the name against the firm's own website and the registry"
//             pipelineFlow over the features hub (second verified live backdrop).
// b3 412-555  "a real mismatch holds the case until a human renames or releases it"
//             handoffExplain, dark stage, paired with a static commit card for 011dc2c
//             ("identity gate - check CRM name vs site/brreg ... (state held)" matches this beat).
// b4 555-684  "a second check scores every firm before any paid work begins"
//             LogWindow only (no runtime log exists for this product — lines are built only
//             from the mechanism and the 60-point threshold given in the feature row).
// b5 684-834  "that score must clear 60 before the work can start"
//             targetOverrun, dark stage, holds to the end, no fade, paired with a static commit
//             card for d2a6552 ("firm selection funnel ... strategist fit score gating").
//             Commit 4b6a3ce (cabinet-link) matches none of these sentences and is not shown.
//
// Persistent element: the card-deck lower third (archetype 3), a stack of 5 beat cards, B1 through END.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { MOODS, PaletteProvider, usePalette } from "./bright-theme";
import { fontFamily } from "./bright-primitives";
import { MotionInsert, LiveBackdrop, Arrive, cut } from "./motion-primitives";
import { LogWindow } from "./live-primitives";
import shotsFile from "./shots/k17.json";

const B1 = 15;
const B2 = 235;
const B3 = 412;
const B4 = 555;
const B5 = 684;
const END = 834;

const ACCENT = "#C06A28";
const STAGE = "#241A10";

// Lower third geometry (1280×720, below the effects' safe bottom).
const LT = { x: 40, y: 606, w: 1200, h: 92 };
const CARD_W = 220;
const CARD_GAP = 16;
const CARD_X = Array.from({ length: 5 }, (_, i) => 268 + i * (CARD_W + CARD_GAP));
const CARDS = [
  { label: "Name on file", sub: "about to be billed" },
  { label: "Cross-check", sub: "site + registry" },
  { label: "Mismatch held", sub: "human decides" },
  { label: "Fit score", sub: "scores every firm" },
  { label: "Score ≥ 60", sub: "work can start" },
];
const BOUNDARIES = [B1, B2, B3, B4, B5];

const COMMIT_BOX = { x: 290, y: 60, w: 700, h: 64 };

// b3 (handoffExplain)'s points enter late in the beat (per the shared effect's own pacing) and
// b5 (targetOverrun) leaves a band clear beside the gauge — a small card per gap, restating that
// beat's own given text, fills them without inventing facts.
const FillBand: React.FC<{ from: number; box: { x: number; y: number; w: number; h: number }; text: string }> = ({ from, box, text }) => {
  const frame = useCurrentFrame();
  const P = usePalette();
  if (frame < from) return null;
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
        alignItems: "center",
        justifyContent: "center",
        fontFamily,
        padding: "0 20px",
        boxSizing: "border-box",
      }}
    >
      <div style={{ fontSize: 22, fontWeight: 700, color: P.ink, lineHeight: 1.5, whiteSpace: "pre-line", textAlign: "center" }}>
        {text}
      </div>
    </div>
  );
};

const LowerThird: React.FC = () => {
  const frame = useCurrentFrame();
  const P = usePalette();
  if (frame < B1) return null;

  let activeIndex = 0;
  for (let i = 0; i < BOUNDARIES.length; i++) {
    if (frame >= BOUNDARIES[i]) activeIndex = i;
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
            Identity gate
            <br />
            before billing
          </div>
        </div>
      </Arrive>

      {CARDS.map((c, i) => {
        const active = i === activeIndex;
        const done = i < activeIndex;
        return (
          <Arrive key={i} at={BOUNDARIES[i] + 4} kind="rise" box={{ x: CARD_X[i], y: LT.y + 14, w: CARD_W, h: 64 }}>
            <div
              style={{
                position: "absolute",
                left: CARD_X[i],
                top: LT.y + 14,
                width: CARD_W,
                height: 64,
                background: active ? P.accentBg : done ? P.successBg : P.card,
                border: active ? `2px solid ${P.accent}` : done ? `2px solid ${P.successEdge}` : `2px dashed ${P.muted}`,
                borderRadius: 4,
                padding: "8px 12px",
                boxSizing: "border-box",
              }}
            >
              <div
                style={{
                  fontSize: 12,
                  fontWeight: 800,
                  letterSpacing: 1.2,
                  color: active ? P.accent : done ? P.success : P.muted,
                }}
              >
                {c.label}
              </div>
              <div style={{ fontSize: 14, fontWeight: 700, marginTop: 4, color: P.ink }}>{c.sub}</div>
            </div>
          </Arrive>
        );
      })}
    </div>
  );
};

const CommitEvidence: React.FC<{ from: number; dur: number; hash: string; text: string }> = ({
  from,
  dur,
  hash,
  text,
}) => {
  const frame = useCurrentFrame();
  const P = usePalette();
  if (frame < from + 40 || frame >= from + dur) return null;
  return (
    <Arrive at={from + 40} kind="wipe" box={COMMIT_BOX} dur={0.4}>
      <div
        style={{
          position: "absolute",
          left: COMMIT_BOX.x,
          top: COMMIT_BOX.y,
          width: COMMIT_BOX.w,
          height: COMMIT_BOX.h,
          background: P.card,
          borderRadius: 4,
          border: `2px solid ${ACCENT}`,
          boxShadow: "6px 6px 0 rgba(0,0,0,0.5)",
          boxSizing: "border-box",
          padding: "10px 20px",
          fontFamily,
        }}
      >
        <div
          style={{
            fontSize: 13,
            fontWeight: 800,
            letterSpacing: 1.2,
            color: ACCENT,
            fontFamily: '"JetBrains Mono", Menlo, Consolas, monospace',
          }}
        >
          COMMIT {hash}
        </div>
        <div style={{ fontSize: 15, color: P.ink, marginTop: 6, lineHeight: 1.35 }}>{text}</div>
      </div>
    </Arrive>
  );
};

const Inner: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: STAGE }}>
      {/* b1 — the wrong name on file, over the feature's own page */}
      {cut(frame, B1, B2) === 1 && <LiveBackdrop file={shotsFile} shot="page" from={B1} hold={B2 - B1} />}
      <MotionInsert
        effect="quoteMarker"
        from={B1}
        dur={B2 - B1}
        accent={ACCENT}
        plate={0.7}
        data={{
          quote: "Firm on file: Nordlys Elektro AS — about to be treated as fact and billed.",
          highlight: "about to be treated as fact and billed",
          source: "pre-check firm record",
        }}
      />

      {/* b2 — the cross-check, over the features hub */}
      {cut(frame, B2, B3) === 1 && <LiveBackdrop file={shotsFile} shot="hub" from={B2} hold={B3 - B2} />}
      <MotionInsert
        effect="pipelineFlow"
        from={B2}
        dur={B3 - B2}
        accent={ACCENT}
        plate={0.7}
        data={{
          steps: ["Read listed name", "Check firm website", "Check national registry"],
          result: "Name cross-checked",
          system: "Klient identity gate",
        }}
      />

      {/* b3 — mismatch held for a human, dark stage, with matching commit evidence */}
      {frame >= B3 && frame < B4 && (
        <AbsoluteFill style={{ background: STAGE }}>
          <MotionInsert
            effect="handoffExplain"
            from={B3}
            dur={B4 - B3}
            accent={ACCENT}
            base={STAGE}
            data={{
              from: "Mismatch found",
              to: "Held for human review",
              points: ["Case paused, not billed", "Human renames or releases", "No auto-proceed on mismatch"],
            }}
          />
          <CommitEvidence
            from={B3}
            dur={B4 - B3}
            hash="011dc2c"
            text="identity gate — check CRM name vs site/brreg before billing (state held)"
          />
          <FillBand
            from={B3 + 40}
            box={{ x: 560, y: 210, w: 600, h: 260 }}
            text={"Case paused, not billed\nHuman renames or releases\nNo auto-proceed on mismatch"}
          />
        </AbsoluteFill>
      )}

      {/* b4 — the scoring gate running, dark stage, LogWindow only (no runtime log for this product) */}
      {frame >= B4 && frame < B5 && (
        <AbsoluteFill style={{ background: STAGE }}>
          <LogWindow
            title="firm-fit-score.ts"
            from={B4}
            every={16}
            opacity={1}
            win={{ x: 150, y: 170, w: 980, h: 420 }}
            lines={[
              { t: "#1", text: "cross-check result -> fit score input", tone: "accent" },
              { t: "#2", text: "scoring every candidate firm", tone: "muted" },
              { t: "#3", text: "threshold set to 60 pts", tone: "accent" },
              { t: "#4", text: "score below 60 -> held, not billed", tone: "danger" },
              { t: "#5", text: "score at or above 60 -> cleared", tone: "success" },
            ]}
          />
        </AbsoluteFill>
      )}

      {/* b5 — the score clears the gate, dark stage, holds to the end, no fade, with matching commit evidence */}
      <MotionInsert
        effect="targetOverrun"
        from={B5}
        dur={END - B5}
        accent={ACCENT}
        base={STAGE}
        data={{ label: "Firm fit score", value: 72, target: 60, unit: "pts" }}
      />
      {frame >= B5 && (
        <CommitEvidence
          from={B5}
          dur={END - B5}
          hash="d2a6552"
          text="firm selection funnel — strategist fit score gating before paid work"
        />
      )}
      {frame >= B5 && (
        <FillBand from={B5 + 40} box={{ x: 560, y: 490, w: 600, h: 90 }} text="Score ≥ 60 — work can start" />
      )}

      <LowerThird />
    </AbsoluteFill>
  );
};

export const FeatureKlientsIdentityGateCatchesK17: React.FC = () => (
  <PaletteProvider value={MOODS.sand}>
    <Inner />
  </PaletteProvider>
);
