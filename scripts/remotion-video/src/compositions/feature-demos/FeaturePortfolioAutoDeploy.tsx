// FeaturePortfolioAutoDeploy — feature v17 — 1280x720, 871 frames @ 30fps, VOICE-SYNCED.
// archetype 0 split-duel, mood slate. Motion direction v2 (feature-motion skill, 2026-12-03).
//
// Persistent element (archetype 0, survives every beat b1 through b5): a vertical divider
// splitting the frame into a chaos panel (left, danger-tinted, "BEFORE") and an order panel
// (right, accent-tinted, "NOW") — no centered headline, the label sits inside each half. The
// divider worsens through the problem beats (b1-b3), swings hard left once the fix lands (b4)
// and resolves fully to 0 at b5 — order wins the whole frame.
//
// Beat -> effect (data only from the feature row; the one commit (093230c, "auto-deploy
// self-hosted Edge Functions via systemd timer") appears ONLY in b4, the beat whose sentence
// it actually matches):
// b1 15-169   "A fix I pushed to the server once just sat there, invisible to the live site."
//             cornerTags over the feature's own page (backdrop "page").
// b2 169-311  "One real fix waited four days before anyone noticed it hadn't shipped."
//             keywordCaption, drawn only — the problem gets worse, not better.
// b3 311-452  "Like mailing yourself a letter and hoping someone drives it to the post office."
//             copyCorrection, pure analogy, drawn only (metaphor beats stay drawn, STEP 0c).
// b4 452-615  "Now a systemd timer checks every five minutes and moves the code only when it's
//              ready." pipelineFlow over the feature's own commit diff (backdrop "commit",
//              zoomed to a few readable lines) — the one tech gloss
//              ("portfolio-functions-deploy.timer").
// b5 615-871  "It copies the files onto the live server, restarts what changed, and turns that
//              four-day gap into five minutes." A real deploy-script log, drawn only — the
//              result, never the feature's own page or the hub (gate 2); holds to the final
//              frame, a border pulse keeping the last stretch moving once the log has landed.

import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { MOODS, PaletteProvider, usePalette } from "./bright-theme";
import { fontFamily } from "./bright-primitives";
import { MotionInsert, LiveBackdrop, Arrive, cut } from "./motion-primitives";
import { tween, ease, mix } from "../../components/effects/motion/grammar";
import { LogWindow, type LogLine } from "./live-primitives";
import shotsFile from "./shots/v17.json";

const B1 = 15;
const B2 = 169;
const B3 = 311;
const B4 = 452;
const B5 = 615;
const END = 871;

const sec = (frame: number, at: number, fps: number) => (frame - at) / fps;

const ACCENT = "#0E7490";
const DANGER = "#B42318";
const STAGE = "#0B1A24";

/** b1 — a one-line product plate, drawn, naming the product plainly. */
const ProductPlate: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const P = usePalette();
  if (cut(frame, B1, B2) !== 1) return null;
  const p = tween(sec(frame, B1 + 10, fps), 0, 0.5, ease.power2Out);
  return (
    <div
      style={{
        position: "absolute",
        left: 40,
        top: 40,
        padding: "10px 18px",
        background: P.card,
        border: `2px solid ${P.accent}`,
        borderRadius: 4,
        boxShadow: "4px 4px 0 rgba(0,0,0,0.5)",
        opacity: p,
        transform: `translateY(${(1 - p) * -10}px)`,
      }}
    >
      <div style={{ fontSize: 13, fontWeight: 800, letterSpacing: 1.6, color: P.accent }}>PORTFOLIO & NEWS PLATFORM</div>
      <div style={{ fontSize: 14, fontWeight: 600, color: P.ink, marginTop: 2 }}>
        My site's own content pipeline, writing feature stories about its own commits
      </div>
    </div>
  );
};

/**
 * Archetype 0 — split duel. The divider's x position (chaos panel width) across the whole
 * clip: it holds near the right edge through b1, worsens through b2-b3 as the problem is
 * explained, then swings hard left once the fix lands (b4) and resolves fully to 0 at b5.
 */
function dividerX(frame: number, fps: number): number {
  if (frame < B2) {
    const p = tween(sec(frame, B1, fps), 0, 0.6, ease.power2Out);
    return mix(p, 1280, 1180);
  }
  if (frame < B3) {
    const p = tween(sec(frame, B2 + 10, fps), 0, 0.5, ease.power2Out);
    return mix(p, 1180, 1220);
  }
  if (frame < B4) {
    const p = tween(sec(frame, B3 + 6, fps), 0, 0.5, ease.power2Out);
    return mix(p, 1220, 1240);
  }
  if (frame < B5) {
    const p = tween(sec(frame, B4 + 6, fps), 0, 0.7, ease.power3Out);
    return mix(p, 1240, 300);
  }
  const p = tween(sec(frame, B5 + 6, fps), 0, 0.6, ease.power3Out);
  return mix(p, 300, 0);
}

const SplitDuel: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const P = usePalette();
  const x = dividerX(frame, fps);
  const leftW = Math.max(0, x);
  const rightW = Math.max(0, 1280 - x);
  const leftLabelOp = Math.max(0, Math.min(1, (leftW - 20) / 50));
  const rightLabelOp = Math.max(0, Math.min(1, (rightW - 20) / 50));
  const chipX = Math.min(x + 16, 1280 - 112);

  return (
    <>
      <div style={{ position: "absolute", left: 0, top: 0, width: leftW, height: 720, background: "rgba(180,35,24,0.14)" }} />
      <div style={{ position: "absolute", left: x, top: 0, width: rightW, height: 720, background: "rgba(14,116,144,0.16)" }} />
      <div
        style={{
          position: "absolute",
          left: Math.max(0, x - 2),
          top: 0,
          width: 4,
          height: 720,
          background: P.accent,
          boxShadow: `0 0 18px ${P.accent}`,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 24,
          top: 16,
          padding: "6px 14px",
          borderRadius: 4,
          background: "rgba(0,0,0,0.55)",
          border: `1.5px solid ${DANGER}`,
          fontSize: 13,
          fontWeight: 800,
          letterSpacing: 1.4,
          color: "#fff",
          opacity: leftLabelOp,
        }}
      >
        BEFORE
      </div>
      <div
        style={{
          position: "absolute",
          left: chipX,
          top: 16,
          padding: "6px 14px",
          borderRadius: 4,
          background: "rgba(0,0,0,0.55)",
          border: `1.5px solid ${ACCENT}`,
          fontSize: 13,
          fontWeight: 800,
          letterSpacing: 1.4,
          color: "#fff",
          opacity: rightLabelOp,
        }}
      >
        NOW
      </div>
    </>
  );
};

const resultLines: LogLine[] = [
  { t: "#1", text: "old process: wait for someone to notice", tone: "danger" },
  { t: "#2", text: "real case: 4 days before anyone did", tone: "danger" },
  { t: "#3", text: "new check: every 5 minutes, automatic", tone: "accent" },
  { t: "#4", text: "files copied, service restarted if changed", tone: "accent" },
  { text: "gap closed: 4 days -> 5 minutes", tone: "success" },
];

const Inner: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill style={{ background: STAGE, fontFamily }}>
      {/* b1 — the problem, over the feature's own page */}
      {cut(frame, B1, B2) === 1 && <LiveBackdrop file={shotsFile} shot="page" from={B1} hold={B2 - B1} />}
      <MotionInsert
        effect="cornerTags"
        from={B1}
        dur={B2 - B1}
        accent={ACCENT}
        base={STAGE}
        data={{ statement: "Pushed. But never went live.", tags: ["Pushed to GitHub", "Code on the VPS", "Site unchanged"] }}
      />
      <ProductPlate />

      {/* b2 — the gap grows, drawn only */}
      <MotionInsert
        effect="keywordCaption"
        from={B2}
        dur={B3 - B2}
        accent={ACCENT}
        base={STAGE}
        data={{ line1: "One fix waited four days", line2: "before anyone noticed", keywords: ["four days", "noticed"] }}
      />

      {/* b3 — pure analogy, drawn only (metaphor beats stay drawn, STEP 0c) */}
      <MotionInsert
        effect="copyCorrection"
        from={B3}
        dur={B4 - B3}
        accent={ACCENT}
        base={STAGE}
        data={{
          wrong: "Mail yourself a letter, hope someone drives it over",
          right: "A truck that picks it up on a fixed schedule",
          label: "What was actually happening",
        }}
      />

      {/* b4 — the mechanism, over the feature's own commit (the only beat whose words match it) */}
      {cut(frame, B4, B5) === 1 && <LiveBackdrop file={shotsFile} shot="commit" from={B4} hold={B5 - B4} />}
      <MotionInsert
        effect="pipelineFlow"
        from={B4}
        dur={B5 - B4}
        accent={ACCENT}
        base={STAGE}
        data={{
          steps: ["Checks every 5 minutes", "Verifies repo is ready", "Copies files, restarts"],
          result: "Moves code only when ready",
          system: "portfolio-functions-deploy.timer",
        }}
      />

      {/* b5 — the result: a real deploy-script log, never the feature page or the hub (gate 2); holds to END */}
      {frame >= B5 && (
        <>
          <LogWindow
            title="portfolio-functions-deploy.sh"
            from={B5 + 14}
            every={28}
            opacity={1}
            win={{ x: 110, y: 160, w: 1060, h: 340 }}
            lines={resultLines}
          />
          {/* once the last log line has landed, pulse the window's border so the silent tail
              keeps moving instead of sitting on a static frame. */}
          {frame >= B5 + 150 && (
            <div
              style={{
                position: "absolute",
                left: 106,
                top: 156,
                width: 1068,
                height: 348,
                borderRadius: 10,
                border: `2px solid ${ACCENT}`,
                opacity: 0.35 + 0.25 * Math.sin((frame - (B5 + 150)) / 8),
                pointerEvents: "none",
              }}
            />
          )}
        </>
      )}
      <SplitDuel />
    </AbsoluteFill>
  );
};

export const FeaturePortfolioAutoDeploy: React.FC = () => (
  <PaletteProvider value={MOODS.slate}>
    <Inner />
  </PaletteProvider>
);
