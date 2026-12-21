// FeatureLoginWallCheck — feature j68 — 1280x720, 1021 frames @ 30fps, VOICE-SYNCED.
// archetype 0 split-duel, mood mint. Motion direction v2 (feature-motion skill, 2026-10-07).
// Persistent element: a vertical divider splits the full canvas into chaos (left, the two
// burned recon runs) and order (right, the login-wall check) at every frame; each half carries
// its own short label, no centered headline. The divider slides left across the clip as the
// fix takes over, reaching its final position in b5.
// b1 (15-206)   titleTakeover over LiveBackdrop "page" — submit, then: account exists.
// b2 (206-387)  cardCounter over LiveBackdrop "commits" — two real applications, wasted.
// b3 (387-568)  handoffExplain over LiveBackdrop "actions" — blind refill -> check first.
// b4 (568-743)  statusFocus, no backdrop — guest checkout? already registered?
// b5 (743-1021) drawn result caption, no backdrop — caught before step one, cost was two.
import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { MOODS, PaletteProvider, usePalette } from "./bright-theme";
import { fontFamily } from "./bright-primitives";
import { MotionInsert, LiveBackdrop, Arrive, cut } from "./motion-primitives";
import { tween, ease, mix } from "../../components/effects/motion/grammar";
import shotsFile from "./shots/j68.json";

const B1 = 15;
const B2 = 206;
const B3 = 387;
const B4 = 568;
const B5 = 743;
const END = 1021;

const ACCENT = "#2FD9A1"; // mint's native #0B7A5A reads too dark on the plate; brightened for it
const STAGE = "#0E1C18";

type DuelStage = { from: number; x: number; left: string; right: string; rightDim?: boolean };

const STAGES: DuelStage[] = [
  { from: B1, x: 900, left: "SUBMIT, THEN FAIL", right: "—", rightDim: true },
  { from: B2, x: 800, left: "2 RUNS, WASTED", right: "—", rightDim: true },
  { from: B3, x: 560, left: "BLIND REFILL", right: "CHECK FIRST" },
  { from: B4, x: 420, left: "GUEST CHECKOUT?", right: "ALREADY REGISTERED?" },
  { from: B5, x: 220, left: "CAUGHT AT THE END", right: "CAUGHT AT STEP ONE" },
];

function stageAt(frame: number): { cur: DuelStage; prevX: number } {
  let idx = -1;
  for (let i = 0; i < STAGES.length; i++) {
    if (frame >= STAGES[i].from) idx = i;
  }
  const cur = idx >= 0 ? STAGES[idx] : STAGES[0];
  const prevX = idx > 0 ? STAGES[idx - 1].x : 1040;
  return { cur, prevX };
}

function duelX(frame: number, fps: number): number {
  const { cur, prevX } = stageAt(frame);
  const t = (frame - cur.from) / fps;
  const p = tween(t, 0, 0.9, ease.power2Out);
  return mix(p, prevX, cur.x);
}

/** Full-canvas chaos/order wash, split at the divider — renders first, under every beat. */
const DuelWash: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const P = usePalette();
  const x = duelX(frame, fps);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 0, top: 0, width: x, height: 720, background: P.dangerBg }} />
      <div
        style={{ position: "absolute", left: x, top: 0, width: 1280 - x, height: 720, background: P.successBg }}
      />
    </AbsoluteFill>
  );
};

/** The split-duel's own object: the moving divider line + a short label inside each half. */
const DuelDivider: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const P = usePalette();
  const { cur } = stageAt(frame);
  const x = duelX(frame, fps);

  const pillBase: React.CSSProperties = {
    position: "absolute",
    top: 40,
    padding: "10px 18px",
    borderRadius: 999,
    fontSize: 20,
    fontWeight: 800,
    letterSpacing: 1,
    fontFamily,
    color: "#FFFFFF",
    whiteSpace: "nowrap",
  };

  return (
    <AbsoluteFill>
      <div
        style={{
          position: "absolute",
          left: x - 3,
          top: 0,
          width: 6,
          height: 720,
          background: P.accent,
          boxShadow: `0 0 28px ${P.accent}`,
        }}
      />
      <div
        style={{
          ...pillBase,
          left: Math.max(24, x - 280),
          background: `${P.danger}CC`,
        }}
      >
        {cur.left}
      </div>
      <div
        style={{
          ...pillBase,
          left: Math.min(1280 - 300, x + 24),
          background: `${P.success}CC`,
          opacity: cur.rightDim ? 0.4 : 1,
        }}
      >
        {cur.right}
      </div>
    </AbsoluteFill>
  );
};

/** b4 supplement: statusFocus's own claim cards stay compact and land late for this
 * beat's window. Restated immediately as two verdict chips straddling the divider
 * (which rests near x=420 through this beat), clear of DuelDivider's top-40 pills. */
const B4_CLAIMS: { text: string; verdict: "yes" | "no" }[] = [
  { text: "Can submit as a guest?", verdict: "no" },
  { text: "Account already registered?", verdict: "yes" },
];

const StatusFootnote: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const P = usePalette();
  if (frame < B4 || frame >= B5) return null;
  const t = (frame - B4) / fps;
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1280, height: 720, fontFamily }}>
      {B4_CLAIMS.map((claim, i) => {
        const p = tween(t, 0.25 + i * 0.22, 0.32, ease.power3Out);
        const isNo = claim.verdict === "no";
        return (
          <div
            key={claim.text}
            style={{
              position: "absolute",
              left: i === 0 ? 100 : 460,
              top: 300,
              width: 300,
              padding: "20px 26px",
              borderRadius: 10,
              background: P.card,
              border: `2px solid ${isNo ? P.dangerEdge : P.successEdge}`,
              boxShadow: "6px 6px 0 rgba(0,0,0,0.4)",
              opacity: p,
              transform: `translateY(${(1 - p) * 20}px)`,
            }}
          >
            <div style={{ fontSize: 17, fontWeight: 700, color: P.ink }}>{claim.text}</div>
            <div
              style={{
                marginTop: 10,
                fontSize: 24,
                fontWeight: 800,
                color: isNo ? P.danger : P.success,
                letterSpacing: 1,
              }}
            >
              {isNo ? "NO" : "YES"}
            </div>
          </div>
        );
      })}
    </div>
  );
};

const Inner: React.FC = () => {
  const frame = useCurrentFrame();
  const P = usePalette();

  return (
    <AbsoluteFill style={{ background: P.bgTop, fontFamily }}>
      <DuelWash />

      {cut(frame, B1, B2) === 1 && (
        <LiveBackdrop file={shotsFile} shot="page" from={B1} hold={B2 - B1} push={0.06} />
      )}
      <MotionInsert
        effect="titleTakeover"
        from={B1}
        dur={B2 - B1}
        accent={ACCENT}
        plate={0.66}
        data={{
          title: "Submit, then: account exists",
          kicker: "One login wall away from losing a finished application",
        }}
      />

      {cut(frame, B2, B3) === 1 && (
        <LiveBackdrop file={shotsFile} shot="commits" from={B2} hold={B3 - B2} push={0.06} />
      )}
      <MotionInsert
        effect="cardCounter"
        from={B2}
        dur={B3 - B2}
        accent={ACCENT}
        plate={0.7}
        data={{
          cards: [
            { label: "Storebrand", value: 1 },
            { label: "Europris", value: 1 },
          ],
          unit: "recon run",
          totalLabel: "Wasted",
          countLabel: "applications",
          summary: "2 applications, all work lost at the last click",
        }}
      />

      {cut(frame, B3, B4) === 1 && (
        <LiveBackdrop file={shotsFile} shot="actions" from={B3} hold={B4 - B3} push={0.06} />
      )}
      <MotionInsert
        effect="handoffExplain"
        from={B3}
        dur={B4 - B3}
        accent={ACCENT}
        plate={0.7}
        data={{
          from: "Full recon, then fill, blind",
          to: "Check for a login wall first",
          points: [
            "Skyvern reads the form before anything else",
            "A login wall means stop and check",
            "No wall means continue automatically",
          ],
        }}
      />

      {frame >= B4 && frame < B5 && (
        <MotionInsert
          effect="statusFocus"
          from={B4}
          dur={B5 - B4}
          accent={ACCENT}
          plate={0.7}
          base={STAGE}
          data={{
            claims: [
              { text: "Can submit as a guest?", verdict: "no" },
              { text: "Account already registered?", verdict: "yes" },
            ],
          }}
        />
      )}
      <StatusFootnote />

      {frame >= B5 && (
        <>
          <AbsoluteFill style={{ background: STAGE }} />
          <Arrive at={B5 + 4} kind="wipe" box={{ x: 300, y: 310, w: 680, h: 140 }}>
            <div
              style={{
                position: "absolute",
                left: 300,
                top: 310,
                width: 680,
                padding: "26px 34px",
                borderRadius: 14,
                background: "rgba(8,8,8,0.72)",
              }}
            >
              <span style={{ fontSize: 30, fontWeight: 700, color: "#FFFFFF" }}>
                Applications burned before this fix: 2
              </span>
            </div>
          </Arrive>
        </>
      )}

      <DuelDivider />
    </AbsoluteFill>
  );
};

export const FeatureLoginWallCheck: React.FC = () => (
  <PaletteProvider value={MOODS.mint}>
    <Inner />
  </PaletteProvider>
);
