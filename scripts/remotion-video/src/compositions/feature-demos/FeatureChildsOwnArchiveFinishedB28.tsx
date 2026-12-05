/**
 * FeatureChildsOwnArchiveFinishedB28 — feature b28 — 1280x720, 802 frames @ 30fps, VOICE-SYNCED.
 * archetype 4 flow-map, mood violet. Motion direction v2 (feature-motion skill).
 *
 * Voice-synced beat table (narration windows, do not shift):
 *  b1  15–188   problem: finished lessons vanished once the day rolled over
 *  b2  188–319  problem: no single subject, no older day
 *  b3  319–517  fix: HistoryPanel.tsx loads metadata first, exercises on open (Supabase)
 *  b4  517–653  fix: date-range query reaches past the old 30-day cutoff
 *  b5  653–802  result: full history, in two taps — holds to the end, no fade
 *
 * Beat → effect (data only from the feature row, no invented numbers):
 *  b1 cornerTags   over hub backdrop   — the problem, stated plainly
 *  b2 keywordCaption over hub backdrop — the two missing views named
 *  b3 pipelineFlow over page backdrop  — the two-step load (one tech name: Supabase)
 *  b4 copyCorrection over page backdrop (same continuous shot as b3, no restart)
 *  b5 drawn (LogWindow)                — the result, never the feature page or the hub
 *
 * Persistent element: the flow-map lower third (archetype 4) — a lesson token travels the
 * route from "Lesson" to a block that flips from "Gone at midnight" to "History Panel" at the
 * b3 hand-off, a branch node ("Any subject / Any date") arrives at b4, and a "2 taps" stamp
 * lands at b5. Product name plate ("Boytasks") sits above the first node from b1 onward.
 * Single tech name in the whole clip: Supabase (b3 pipelineFlow chip only).
 */
import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { MOODS, PaletteProvider, usePalette } from "./bright-theme";
import { fontFamily } from "./bright-primitives";
import { MotionInsert, LiveBackdrop, Arrive, cut } from "./motion-primitives";
import { LogWindow, type LogLine } from "./live-primitives";
import { tween, ease, mix, punchScale } from "../../components/effects/motion/grammar";
import shotsFile from "./shots/b28.json";

const B1 = 15;
const B2 = 188;
const B3 = 319;
const B4 = 517;
const B5 = 653;
const END = 802;

/** Accent tuned for the dark stage (violet's #5B37D4 reads muddy on near-black). */
const ACCENT = "#9B7EF0";
const STAGE = "#140F24";

// Lower third geometry (1280×720, below the effects' safe bottom at y≈587).
const LT = { x: 40, y: 606, w: 1200, h: 92 };
const LINE_Y = LT.y + 50;
const NODE_X = 70;
const NODE_W = 170;
const LINE_START = NODE_X + NODE_W + 18;
const LINE_END = 1150;
const BLOCK_X = LINE_START + 20;
const BLOCK_W_OLD = 300;
const BLOCK_W_NEW = 230;
const BRANCH_X = 800;

const sec = (frame: number, at: number, fps: number) => (frame - at) / fps;

const LowerThird: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const P = usePalette();
  if (frame < B1) return null;

  // b1-b2: the lesson token crawls the route toward the block.
  const crawl = tween(sec(frame, B1 + 30, fps), 0, (B3 - 10 - (B1 + 30)) / fps, ease.linear);
  // b3 hand-off: "Gone at midnight" flips to "History Panel".
  const hand = tween(sec(frame, B3 + 30, fps), 0, 0.6, ease.power3InOut);
  const isNew = frame >= B3 + 30;
  const blockW = mix(hand, BLOCK_W_OLD, BLOCK_W_NEW);
  const tone = isNew ? P.success : P.danger;
  const tokenX = isNew ? BLOCK_X + blockW - 12 : LINE_START + crawl * (BLOCK_X - LINE_START);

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
        <div style={{ position: "absolute", left: LT.x + 18, top: LT.y + 12, width: NODE_W }}>
          <div style={{ fontSize: 12, fontWeight: 800, letterSpacing: 2.2, color: P.accent }}>BOYTASKS</div>
          <div
            style={{
              marginTop: 6,
              padding: "8px 10px",
              background: P.accentBg,
              border: `2px solid ${P.accentEdge}`,
              borderRadius: 4,
              fontSize: 14,
              fontWeight: 700,
              color: P.ink,
            }}
          >
            Lesson
          </div>
        </div>
        <div style={{ position: "absolute", left: LINE_START, top: LINE_Y - 1, width: LINE_END - LINE_START, height: 2, background: P.border }} />
      </Arrive>

      {/* b1→b3: the token travels, and the block it reaches flips from the problem to the fix */}
      <Arrive at={B1 + 30} kind="wipe" box={{ x: BLOCK_X, y: LT.y + 14, w: BLOCK_W_OLD, h: 64 }} dur={0.5}>
        <div
          style={{
            position: "absolute",
            left: BLOCK_X,
            top: LT.y + 14,
            width: blockW,
            height: 64,
            background: isNew ? P.successBg : P.dangerBg,
            border: `2px solid ${isNew ? P.successEdge : P.dangerEdge}`,
            borderRadius: 4,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 13,
            fontWeight: 800,
            letterSpacing: 1.2,
            color: tone,
            whiteSpace: "nowrap",
          }}
        >
          {isNew ? "HISTORY PANEL" : "GONE AT MIDNIGHT"}
        </div>
        <div style={{ position: "absolute", left: tokenX - 8, top: LINE_Y - 8, width: 16, height: 16, borderRadius: 8, background: tone }} />
      </Arrive>

      {/* b4: a second route branches up to the new filters */}
      <Arrive at={B4 + 20} kind="rise" box={{ x: BRANCH_X, y: LT.y - 24, w: 300, h: 56 }}>
        <div style={{ position: "absolute", left: BLOCK_X + blockW - 2, top: LINE_Y - 1, width: BRANCH_X - (BLOCK_X + blockW) + 20, height: 2, background: P.accent }} />
        <div style={{ position: "absolute", left: BRANCH_X + 18, top: LINE_Y - 24, width: 2, height: 24, background: P.accent }} />
        <div
          style={{
            position: "absolute",
            left: BRANCH_X,
            top: LT.y - 30,
            width: 280,
            height: 50,
            background: P.accent,
            color: "#fff",
            borderRadius: 4,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 13,
            fontWeight: 800,
            letterSpacing: 0.6,
          }}
        >
          Any subject · Any date
        </div>
      </Arrive>

      {/* b5: the result stamp */}
      {frame >= B5 + 40 && (
        <div
          style={{
            position: "absolute",
            left: 980,
            top: LT.y + 14,
            width: 160,
            height: 64,
            borderRadius: 4,
            background: P.ink,
            color: "#fff",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 20,
            fontWeight: 800,
            transform: `scale(${punchScale(sec(frame, B5 + 40, fps), 0)})`,
          }}
        >
          2 taps
        </div>
      )}
    </div>
  );
};

const RESULT_LINES: LogLine[] = [
  { text: "opening HistoryPanel.tsx", tone: "muted" },
  { text: "loading day + subject metadata...", tone: "muted" },
  { text: "lessons no longer vanish at midnight", tone: "success" },
  { text: "filter: Усі · math · reading · english · grammar · bonus", tone: "ink" },
  { text: "'Усе' now reaches past 30 days", tone: "success" },
  { text: "most recent day auto-opens", tone: "ink" },
  { text: "result: full history, in two taps", tone: "success" },
];

const ResultHeader: React.FC = () => {
  const P = usePalette();
  return (
    <div style={{ position: "absolute", left: 60, top: 70, width: 1160 }}>
      <div style={{ fontSize: 14, fontWeight: 800, letterSpacing: 2.4, color: P.accent }}>RESULT</div>
      <div style={{ fontSize: 26, fontWeight: 800, color: P.ink, marginTop: 6, lineHeight: 1.3, maxWidth: 1000 }}>
        A parent can pull up a child&apos;s full history, for one subject, in two taps.
      </div>
    </div>
  );
};

const Inner: React.FC = () => {
  const frame = useCurrentFrame();
  const P = usePalette();
  return (
    <AbsoluteFill style={{ background: STAGE }}>
      {/* b1+b2 — one continuous recording of the hub (generic context); hold spans both beats */}
      {cut(frame, B1, B3) === 1 && <LiveBackdrop file={shotsFile} shot="hub" from={B1} hold={B3 - B1} />}
      <MotionInsert
        effect="cornerTags"
        from={B1}
        dur={B2 - B1}
        accent={ACCENT}
        plate={0.6}
        data={{
          statement: "Finished lessons vanished the moment the day rolled over",
          tags: ["No answer record kept", "No older date view", "One fixed time window", "Every single day"],
        }}
      />

      {/* b2 — the problem: no subject, no older day (same hub shot continues under it) */}
      <MotionInsert
        effect="keywordCaption"
        from={B2}
        dur={B3 - B2}
        accent={ACCENT}
        plate={0.6}
        data={{
          line1: "No way to see one subject.",
          line2: "No way to see an older day.",
          keywords: ["subject", "older", "day"],
        }}
      />

      {/* b3+b4 — the fix, over ONE continuous recording of the feature's own page */}
      {frame >= B3 && frame < B5 && <LiveBackdrop file={shotsFile} shot="page" from={B3} hold={B5 - B3} />}
      <MotionInsert
        effect="pipelineFlow"
        from={B3}
        dur={B4 - B3}
        accent={ACCENT}
        plate={0.7}
        data={{
          steps: ["Day opens", "Metadata loads first", "Exercises load on tap"],
          result: "Keeps the load light",
          system: "Supabase",
        }}
      />
      <MotionInsert
        effect="copyCorrection"
        from={B4}
        dur={B5 - B4}
        accent={ACCENT}
        plate={0.7}
        data={{
          wrong: "'Усе' used to stop at 30 days",
          right: "Now 'Усе' reaches further back",
        }}
      />

      {/* b5 — the result, drawn: never the feature page or the hub again, holds to the end */}
      {frame >= B5 && (
        <>
          <ResultHeader />
          <LogWindow lines={RESULT_LINES} title="archive" from={B5 + 10} every={14} opacity={1} />
        </>
      )}

      <LowerThird />
    </AbsoluteFill>
  );
};

export const FeatureChildsOwnArchiveFinishedB28: React.FC = () => (
  <PaletteProvider value={MOODS.violet}>
    <Inner />
  </PaletteProvider>
);
