/**
 * FeatureReconGatedWake — feature j63 — 1280x720, 1002 frames @ 30fps, VOICE-SYNCED.
 * archetype 5 ledger, mood sand. Motion direction v2 (feature-motion skill).
 *
 * Voice-synced beat table (narration windows, do not shift):
 *  b1  15–244   problem: every form is re-learned from scratch, even a solved one
 *  b2  244–400  problem: that re-learning (recon) was the single most expensive thing it did
 *  b3  400–602  fix: a Node.js script checks a cache of already-solved sites first
 *  b4  602–782  fix: only a brand-new, explicitly-allowed site should trigger recon
 *  b5  782–1002 result: one check now spares a recon that used to cost 6.8M tokens — holds, no fade
 *
 * Beat → effect (data only from the feature row, no invented numbers):
 *  b1 funnelAbsorption over hub backdrop   — many repeated recon runs, one bad outcome
 *  b2 keywordCaption   over hub backdrop (same continuous shot as b1)
 *  b3 pipelineFlow     over page backdrop  — the cache-check step (one tech name: Node.js)
 *  b4 handoffExplain   over page backdrop (same continuous shot as b3) — old rule -> new rule
 *  b5 drawn (LogWindow)                    — the result, never the feature page or the hub
 *
 * Persistent element: the ledger (archetype 5) — a receipt card in the lower third. Row 1
 * ("Recon runs every form" / EXPENSIVE, red) is struck through at the b3 hand-off while row 2
 * ("Cache check first" / SKIPPED, green) appears; a small "new sites only" tag lands on row 2
 * at the b4 hand-off; a "6.8M tokens saved" stamp completes the receipt at b5. Product name
 * plate ("JobBot Norway") sits above the receipt from b1 onward. Single tech name in the
 * whole clip: Node.js (b3 pipelineFlow chip only).
 */
import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { MOODS, PaletteProvider, usePalette } from "./bright-theme";
import { fontFamily } from "./bright-primitives";
import { MotionInsert, LiveBackdrop, Arrive, cut } from "./motion-primitives";
import { LogWindow, type LogLine } from "./live-primitives";
import { tween, ease, punchScale } from "../../components/effects/motion/grammar";
import shotsFile from "./shots/j63.json";

const B1 = 15;
const B2 = 244;
const B3 = 400;
const B4 = 602;
const B5 = 782;
const END = 1002;

const ACCENT = "#B4531F";
const STAGE = "#1C140B";

// Lower third geometry (1280×720, below the effects' safe bottom at y≈587).
const LT = { x: 40, y: 606, w: 1200, h: 92 };
const ROW_X = LT.x + 18;
const ROW_W = 860;
const ROW1_Y = LT.y + 36;
const ROW2_Y = LT.y + 64;

const sec = (frame: number, at: number, fps: number) => (frame - at) / fps;

const LedgerRow: React.FC<{ y: number; label: string; value: string; tone: string; strike: number }> = ({
  y,
  label,
  value,
  tone,
  strike,
}) => (
  <div style={{ position: "absolute", left: ROW_X, top: y, width: ROW_W, display: "flex", alignItems: "baseline", gap: 8 }}>
    <span style={{ position: "relative", fontSize: 15, fontWeight: 700, whiteSpace: "nowrap" }}>
      {label}
      {strike > 0.004 && (
        <span style={{ position: "absolute", left: 0, top: "52%", height: 2, width: `${Math.min(1, strike) * 100}%`, background: tone }} />
      )}
    </span>
    <span style={{ flex: 1, borderBottom: "2px dotted #00000033", marginBottom: 4 }} />
    <span style={{ fontSize: 15, fontWeight: 800, color: tone, whiteSpace: "nowrap" }}>{value}</span>
  </div>
);

const Ledger: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const P = usePalette();
  if (frame < B1) return null;

  // b3 hand-off: row 1 is struck through, row 2 (the fix) appears.
  const hand = tween(sec(frame, B3 + 30, fps), 0, 0.6, ease.power3InOut);
  const isNew = frame >= B3 + 30;
  const tagIn = frame >= B4 + 20;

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
            border: `2px solid ${P.border}`,
            borderRadius: 4,
            boxShadow: "6px 6px 0 rgba(0,0,0,0.55)",
          }}
        />
        <div style={{ position: "absolute", left: ROW_X, top: LT.y + 10, fontSize: 12, fontWeight: 800, letterSpacing: 2.2, color: P.accent }}>
          JOBBOT NORWAY
        </div>
      </Arrive>

      {/* b1–b3: the recon cost row, struck through at the hand-off */}
      <Arrive at={B1 + 30} kind="wipe" box={{ x: ROW_X, y: ROW1_Y - 14, w: ROW_W, h: 26 }} dur={0.5}>
        <LedgerRow y={ROW1_Y} label="Recon runs every form" value="EXPENSIVE" tone={P.danger} strike={hand} />
      </Arrive>

      {/* b3: the fix row appears, with a caveat tag at the b4 hand-off */}
      {isNew && (
        <Arrive at={B3 + 30} kind="rise" box={{ x: ROW_X, y: ROW2_Y - 14, w: ROW_W, h: 26 }} dur={0.4}>
          <LedgerRow y={ROW2_Y} label="Cache check first" value="SKIPPED" tone={P.success} strike={0} />
          {tagIn && (
            <div
              style={{
                position: "absolute",
                left: ROW_X + 170,
                top: ROW2_Y - 2,
                padding: "2px 8px",
                background: P.accentBg,
                border: `1px solid ${P.accentEdge}`,
                borderRadius: 10,
                fontSize: 11,
                fontWeight: 700,
                color: P.accent,
              }}
            >
              new sites only
            </div>
          )}
        </Arrive>
      )}

      {/* b5: the savings stamp completes the receipt */}
      {frame >= B5 + 40 && (
        <div
          style={{
            position: "absolute",
            left: 960,
            top: LT.y + 10,
            width: 200,
            height: 72,
            borderRadius: 4,
            background: P.ink,
            color: "#fff",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            transform: `scale(${punchScale(sec(frame, B5 + 40, fps), 0)})`,
          }}
        >
          <div style={{ fontSize: 20, fontWeight: 800 }}>6.8M tokens</div>
          <div style={{ fontSize: 12, fontWeight: 700, letterSpacing: 1, opacity: 0.85 }}>SAVED</div>
        </div>
      )}
    </div>
  );
};

const RESULT_LINES: LogLine[] = [
  { text: "form seen -> checking site cache...", tone: "muted" },
  { text: "site already solved -> recon skipped", tone: "success" },
  { text: "no allow flag -> full agent not woken", tone: "ink" },
  { text: "one cache check replaces full recon", tone: "ink" },
  { text: "recon on an unseen site used to cost 6.8M tokens", tone: "danger" },
  { text: "result: one check now spares that cost", tone: "success" },
];

const ResultHeader: React.FC = () => {
  const P = usePalette();
  return (
    <div style={{ position: "absolute", left: 60, top: 70, width: 1160 }}>
      <div style={{ fontSize: 14, fontWeight: 800, letterSpacing: 2.4, color: P.accent }}>RESULT</div>
      <div style={{ fontSize: 26, fontWeight: 800, color: P.ink, marginTop: 6, lineHeight: 1.3, maxWidth: 1000 }}>
        One cache check now spares a recon that used to cost 6.8 million tokens.
      </div>
    </div>
  );
};

// b5 late hold: a second real stat (from the feature row, not invented) lands
// well after the log settles so the last seconds keep moving.
const StatBand: React.FC<{ at: number }> = ({ at }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const P = usePalette();
  if (frame < at) return null;
  const p = punchScale(sec(frame, at, fps), 0);
  return (
    <div style={{ position: "absolute", left: 60, top: 158, display: "flex", gap: 10, transform: `scale(${p})`, transformOrigin: "0% 50%" }}>
      {["3 sites measured", "all in one day"].map((label) => (
        <div
          key={label}
          style={{
            padding: "4px 12px",
            background: P.accentBg,
            border: `1px solid ${P.accentEdge}`,
            borderRadius: 999,
            fontSize: 13,
            fontWeight: 800,
            color: P.accent,
            whiteSpace: "nowrap",
          }}
        >
          {label}
        </div>
      ))}
    </div>
  );
};

const Inner: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: STAGE }}>
      {/* b1+b2 — one continuous recording of the hub (generic context); hold spans both beats */}
      {cut(frame, B1, B3) === 1 && <LiveBackdrop file={shotsFile} shot="hub" from={B1} hold={B3 - B1} />}
      <MotionInsert
        effect="funnelAbsorption"
        from={B1}
        dur={B2 - B1}
        accent={ACCENT}
        plate={0.88}
        data={{
          inputs: ["Form #1", "Form #50", "Form #100"],
          result: "Re-learned from scratch, every time",
        }}
      />

      {/* b2 — the problem: recon was the single most expensive thing it did (same hub shot continues) */}
      <MotionInsert
        effect="keywordCaption"
        from={B2}
        dur={B3 - B2}
        accent={ACCENT}
        plate={0.88}
        data={{
          line1: "Recon was the single",
          line2: "most expensive thing it did",
          keywords: ["recon", "most expensive"],
        }}
      />

      {/* b3+b4 — the fix, over ONE continuous recording of the feature's own page */}
      {frame >= B3 && frame < B5 && <LiveBackdrop file={shotsFile} shot="page" from={B3} hold={B5 - B3} />}
      <MotionInsert
        effect="pipelineFlow"
        from={B3}
        dur={B4 - B3}
        accent={ACCENT}
        plate={0.88}
        data={{
          steps: ["Form seen", "Check site cache", "Wake full agent only if new"],
          result: "Skips recon on already-solved sites",
          system: "Node.js",
        }}
      />
      <MotionInsert
        effect="handoffExplain"
        from={B4}
        dur={B5 - B4}
        accent={ACCENT}
        plate={0.88}
        data={{
          from: "Recon always ran",
          to: "Recon only if new + allowed",
          points: ["Skips every known site", "Needs an explicit allow flag"],
        }}
      />

      {/* b5 — the result, drawn: never the feature page or the hub again, holds to the end */}
      {frame >= B5 && (
        <>
          <ResultHeader />
          <StatBand at={B5 + 170} />
          <LogWindow lines={RESULT_LINES} title="jobbot-worker" from={B5 + 10} every={14} opacity={1} />
        </>
      )}

      <Ledger />
    </AbsoluteFill>
  );
};

export const FeatureReconGatedWake: React.FC = () => (
  <PaletteProvider value={MOODS.sand}>
    <Inner />
  </PaletteProvider>
);
