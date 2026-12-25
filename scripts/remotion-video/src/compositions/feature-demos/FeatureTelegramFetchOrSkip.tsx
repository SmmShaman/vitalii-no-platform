// FeatureTelegramFetchOrSkip — feature v13 — 1280x720, 986 frames @ 30fps, VOICE-SYNCED.
// archetype 2 zoom-in, mood mint. Motion direction v2 (feature-motion skill, 2026-10-07).
// RE-SHOOT: narration kept exactly, picture rebuilt in bright v2 staging.
//
// Beat → effect (data only from the feature row and commit 8e5fc755):
// b1 15-209   "A two-line caption — and the system rewrote it into a full article,
//             as if it had read the real story." keywordCaption over a wide view of
//             the feature's own page. Portfolio & News Platform named in a small plate.
// b2 209-373  "Telegram posts skipped straight to rewriting. No one ever fetched what
//             they linked to." cornerTags over the same page, camera pushed in further.
// b3 373-542  "Now, anything under 400 characters stops first and fetches the real
//             article." handoffExplain over the real commit 8e5fc755 diff, zoomed to
//             one hunk — old state -> new state.
// b4 542-722  "Found it? Rewrite from that. Found nothing? Skip it — never publish a
//             thin rewrite." pipelineFlow over the same commit, pushed in deeper into
//             the decision branch.
// b5 722-986  "Telegram posts now fetch the real article first, same as RSS — the bar
//             is 400 characters." drawn verdict + LogWindow built from the feature's own
//             numbers (no runtime log exists for this path); holds to the end, no
//             feature page/hub (gate 2).
//
// Persistent archetype element: the camera itself (LiveBackdrop push-zoom growing beat
// by beat, archetype 2) plus a small fetch-or-skip gate track (y=606-698, safe-bottom
// band) whose four stops light up one by one and never go dark again.

import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { MOODS, PaletteProvider, usePalette } from "./bright-theme";
import { fontFamily } from "./bright-primitives";
import { MotionInsert, LiveBackdrop, Arrive, cut } from "./motion-primitives";
import { LogWindow } from "./live-primitives";
import { tween, ease, punchScale } from "../../components/effects/motion/grammar";
import shotsFile from "./shots/v13.json";

const B1 = 15;
const B2 = 209;
const B3 = 373;
const B4 = 542;
const B5 = 722;
const END = 986;

const ACCENT = "#14B8A6";
const STAGE = "#0B1F1C";

// Gate-track geometry (1280x720, below the effects' safe bottom at y~587).
const GT = { x: 40, y: 606, w: 1200, h: 92 };
const STOP_X = [60, 360, 700, 980];
const STOP_W = [260, 300, 260, 200];
const STOP_AT = [B1 + 10, B2 + 10, B3 + 10, B4 + 10];
const STOP_LABEL = ["CAPTION", "WALK LINKS", "FETCH ARTICLE", "REWRITE / SKIP"];

const sec = (frame: number, at: number, fps: number) => (frame - at) / fps;

const Stop: React.FC<{ at: number; x: number; w: number; label: string }> = ({ at, x, w, label }) => {
  const frame = useCurrentFrame();
  const P = usePalette();
  const { fps } = useVideoConfig();
  if (frame < at) return null;
  const p = tween(sec(frame, at, fps), 0, 0.3, ease.power3Out);
  return (
    <div style={{ position: "absolute", left: x, top: GT.y + 14, width: w, opacity: p }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <div
          style={{
            width: 18,
            height: 18,
            borderRadius: "50%",
            background: P.accent,
            flexShrink: 0,
            transform: `scale(${punchScale(sec(frame, at, fps), 0)})`,
          }}
        />
        <div style={{ fontSize: 13, fontWeight: 700, color: P.ink, letterSpacing: 0.5, lineHeight: 1.2 }}>{label}</div>
      </div>
    </div>
  );
};

const GateTrack: React.FC = () => {
  const frame = useCurrentFrame();
  const P = usePalette();
  if (frame < B1) return null;
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1280, height: 720, fontFamily }}>
      <Arrive at={B1 + 4} kind="wipe" box={GT} dur={0.45}>
        <div
          style={{
            position: "absolute",
            left: GT.x,
            top: GT.y,
            width: GT.w,
            height: GT.h,
            background: P.card,
            borderRadius: 4,
            boxShadow: "6px 6px 0 rgba(0,0,0,0.3)",
          }}
        />
        <div style={{ position: "absolute", left: GT.x + 14, top: GT.y - 20, fontSize: 12, fontWeight: 800, letterSpacing: 2, color: P.accent }}>
          FETCH-OR-SKIP GATE · 400 CHAR THRESHOLD
        </div>
      </Arrive>
      {STOP_X.map((x, i) => (
        <Stop key={STOP_LABEL[i]} at={STOP_AT[i]} x={GT.x + x - 20} w={STOP_W[i]} label={STOP_LABEL[i]} />
      ))}
    </div>
  );
};

/** Small product plate, b1 only — the viewer-test "name it in beat 1" rule. */
const ProductPlate: React.FC = () => {
  const frame = useCurrentFrame();
  const P = usePalette();
  if (frame < B1 || frame >= B2) return null;
  const box = { x: 40, y: 606 - 118, w: 460, h: 100 };
  return (
    <Arrive at={B1 + 10} kind="rise" box={box}>
      <div
        style={{
          position: "absolute",
          left: box.x,
          top: box.y,
          width: box.w,
          height: box.h,
          background: P.card,
          border: `2px solid ${P.accentEdge}`,
          borderRadius: 6,
          padding: "14px 18px",
          fontFamily,
          boxShadow: "4px 4px 0 rgba(0,0,0,0.25)",
        }}
      >
        <div style={{ fontSize: 15, fontWeight: 800, color: P.accent, letterSpacing: 0.5 }}>Portfolio &amp; News Platform</div>
        <div style={{ fontSize: 12, fontWeight: 600, color: P.muted, marginTop: 4, lineHeight: 1.35 }}>
          My own site's content pipeline — collects tech news, writes trilingual stories about its own commits
        </div>
      </div>
    </Arrive>
  );
};

/** b5 — the drawn verdict stamp, holds to the end (no feature page/hub on the last beat). */
const VerdictStamp: React.FC = () => {
  const frame = useCurrentFrame();
  const P = usePalette();
  const { fps } = useVideoConfig();
  if (frame < B5) return null;
  const p = tween(sec(frame, B5 + 10, fps), 0, 0.35, ease.power3Out);
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 580, height: 606, display: "flex", alignItems: "center", justifyContent: "center", fontFamily }}>
      <div
        style={{
          padding: "28px 56px",
          border: `6px solid ${P.success}`,
          borderRadius: 10,
          color: P.success,
          fontSize: 48,
          fontWeight: 900,
          letterSpacing: 3,
          transform: `scale(${punchScale(sec(frame, B5 + 10, fps), 0)}) rotate(-4deg)`,
          opacity: p,
          background: "rgba(255,255,255,0.04)",
        }}
      >
        FETCH OR SKIP
      </div>
    </div>
  );
};

/** b5's left half was otherwise empty once the stamp moved clear of the LogWindow —
 * restate the gate's own threshold, already named in the GateTrack header. */
const ThresholdNote: React.FC = () => {
  const frame = useCurrentFrame();
  const P = usePalette();
  const { fps } = useVideoConfig();
  if (frame < B5 + 60) return null;
  const p = tween(sec(frame, B5 + 60, fps), 0, 0.3, ease.power3Out);
  return (
    <div style={{ position: "absolute", left: 60, top: 420, width: 460, opacity: p, fontFamily }}>
      <div
        style={{
          padding: "18px 24px",
          background: "rgba(255,255,255,0.06)",
          border: `2px solid ${P.accentEdge}`,
          borderRadius: 6,
        }}
      >
        <div style={{ fontSize: 14, fontWeight: 700, color: P.ink, lineHeight: 1.4 }}>
          Telegram now fetches first, same gate as RSS — 400 characters is the bar
        </div>
      </div>
    </div>
  );
};

const Inner: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: STAGE }}>
      {/* b1 — the problem: thin captions rewritten as full articles, over a wide view of the page */}
      {cut(frame, B1, B2) === 1 && (
        <LiveBackdrop file={shotsFile} shot="page" from={B1} hold={B2 - B1} push={0.06} focus={{ x: 0.5, y: 0.3 }} />
      )}
      <MotionInsert
        effect="keywordCaption"
        from={B1}
        dur={B2 - B1}
        accent={ACCENT}
        plate={0.7}
        data={{
          line1: "A two-line caption got rewritten into a full article",
          line2: "as if the system had read the real story",
          keywords: ["two-line caption", "full article"],
        }}
      />
      <ProductPlate />

      {/* b2 — no independent check existed before this: links never fetched */}
      {cut(frame, B2, B3) === 1 && (
        <LiveBackdrop file={shotsFile} shot="page" from={B2} hold={B3 - B2} push={0.14} focus={{ x: 0.5, y: 0.55 }} />
      )}
      <MotionInsert
        effect="cornerTags"
        from={B2}
        dur={B3 - B2}
        accent={ACCENT}
        plate={0.72}
        data={{
          statement: "No one fetched what it linked to",
          tags: ["Links never opened", "No length check", "Still published"],
        }}
      />

      {/* b3 — the fix: under 400 chars, fetch the real article first, over the real commit */}
      {cut(frame, B3, B4) === 1 && (
        <LiveBackdrop file={shotsFile} shot="commit1" from={B3} hold={B4 - B3} push={0.22} focus={{ x: 0.5, y: 0.42 }} />
      )}
      <MotionInsert
        effect="handoffExplain"
        from={B3}
        dur={B4 - B3}
        accent={ACCENT}
        plate={0.7}
        data={{
          from: "Rewrite the caption",
          to: "Fetch the real article",
          fromLabel: "BEFORE",
          toLabel: "NOW",
          points: ["Triggers under 400 characters", "Walks the post's own links", "First real article wins"],
        }}
      />

      {/* b4 — the decision: found it, rewrite; found nothing, skip — never a thin rewrite */}
      {cut(frame, B4, B5) === 1 && (
        <LiveBackdrop file={shotsFile} shot="commit1" from={B4} hold={B5 - B4} push={0.3} focus={{ x: 0.5, y: 0.6 }} />
      )}
      <MotionInsert
        effect="pipelineFlow"
        from={B4}
        dur={B5 - B4}
        accent={ACCENT}
        plate={0.72}
        data={{
          steps: ["Under 400 characters", "Walk the post's links", "Real article found?"],
          results: ["Rewrite from it", "Skip the post"],
        }}
      />

      {/* b5 — the result: Telegram now fetches first, same gate as RSS. Holds to the end. */}
      <VerdictStamp />
      <ThresholdNote />
      {frame >= B5 + 40 && (
        <LogWindow
          lines={[
            { t: "01", text: "Telegram post under 400 characters", tone: "accent" },
            { t: "02", text: "Post's own links opened, not ignored", tone: "success" },
            { t: "03", text: "First real article found", tone: "success" },
            { t: "04", text: "Rewrite built from the real article", tone: "success" },
            { t: "05", text: "No real article found -> marked 'skipped'", tone: "muted" },
          ]}
          title="article-fetch.ts"
          from={B5 + 40}
          every={14}
          opacity={1}
          win={{ x: 640, y: 180, w: 580, h: 300 }}
          fontSize={20}
        />
      )}

      <GateTrack />
    </AbsoluteFill>
  );
};

export const FeatureTelegramFetchOrSkip: React.FC = () => (
  <PaletteProvider value={MOODS.mint}>
    <Inner />
  </PaletteProvider>
);
