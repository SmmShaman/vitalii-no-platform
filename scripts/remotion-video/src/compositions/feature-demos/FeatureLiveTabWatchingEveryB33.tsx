// FeatureLiveTabWatchingEveryB33 — feature b33 — 1280x720, 861 frames @ 30fps, VOICE-SYNCED.
// archetype 0 split-duel, mood dawn. Motion direction v2 (feature-motion skill, 2026-10-07).
//
// Beat → effect (data only from the feature row, vo-b33.json):
// b1 15-229   "The only way to check on a kid mid-task used to be the end-of-day
//             log — by then, the moment was already over."
//             cornerTags over the feature's own page (backdrop).
// b2 229-388  "With three kids working at once, there was no way to tell who
//             was actually working."
//             statusFocus: three kids, three unclear verdicts.
// b3 388-559  "Now there's a live tab, backed by Supabase, open the whole time
//             a kid is working."
//             handoffExplain: end-of-day log → live tab. The one tech name
//             (Supabase) sits here with its own sentence.
// b4 559-731  "A green or gray dot shows who's active, and a feed scrolls
//             every answer as it lands."
//             pipelineFlow: task starts → dot turns green → answer lands.
// b5 731-861  "The whole thing refreshes every five seconds."
//             drawn: a LogWindow built from the feature's own numbers, holding
//             to the end at full brightness — never the feature page again.
//
// Persistent element: a full-canvas split duel (archetype 0) — the left half
// is the opaque "END-OF-DAY LOG" chaos panel, the right half is the live tab
// (the real recording through b1-b4, a drawn success panel from b5 on). A
// single divider slides left across the whole clip, shrinking the chaos panel
// and widening the live-tab side as the narration resolves — never a camera
// zoom, never a corner HUD.

import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { MOODS, PaletteProvider, usePalette } from "./bright-theme";
import { fontFamily } from "./bright-primitives";
import { LogWindow, type LogLine } from "./live-primitives";
import { MotionInsert, LiveBackdrop, cut } from "./motion-primitives";
import { tween, ease, mix } from "../../components/effects/motion/grammar";
import shotsFile from "./shots/b33.json";

const B1 = 15;
const B2 = 229;
const B3 = 388;
const B4 = 559;
const B5 = 731;
const END = 861;

/** Dawn's own accent (#2563EB) already reads clean on a dark navy stage. */
const ACCENT = "#2563EB";
const STAGE = "#0E1526";

// Divider x-position at each beat start — slides left as the live tab wins.
const DIVX_AT_BEAT = [920, 920, 900, 580, 420, 380];
const BEATS = [B1, B2, B3, B4, B5, END];

const sec = (frame: number, at: number, fps: number) => (frame - at) / fps;

const divXAt = (frame: number, fps: number): number => {
  if (frame <= B1) return DIVX_AT_BEAT[0];
  if (frame >= END) return DIVX_AT_BEAT[DIVX_AT_BEAT.length - 1];
  for (let i = 0; i < BEATS.length - 1; i++) {
    const start = BEATS[i];
    const next = BEATS[i + 1];
    if (frame >= start && frame < next) {
      const t = tween(sec(frame, start, fps), 0, (next - start) / fps, ease.power2Out);
      return mix(t, DIVX_AT_BEAT[i], DIVX_AT_BEAT[i + 1]);
    }
  }
  return DIVX_AT_BEAT[DIVX_AT_BEAT.length - 1];
};

const LOG_LINES: LogLine[] = [
  { text: "live_tab: polling every 5s while a kid works", tone: "accent" },
  { text: "kid 1 — green — last answer 2s ago", tone: "success" },
  { text: "kid 2 — gray — idle", tone: "muted" },
  { text: "kid 3 — green — last answer 4s ago", tone: "success" },
  { text: "feed: 3 answers in the last 30s", tone: "muted" },
  { text: "refresh interval: 5s, always on while working", tone: "success" },
];

/** The archetype itself: a full 1280×720 divider duel, b1 through END. */
const SplitDuel: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const P = usePalette();
  if (frame < B1) return null;
  const divX = divXAt(frame, fps);
  const resolved = frame >= B5 + 40;

  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1280, height: 720, fontFamily }}>
      {/* chaos half — the old end-of-day log, opaque, shrinking as the divider slides left */}
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: divX,
          height: 720,
          boxSizing: "border-box",
          background: resolved ? "rgba(28,32,44,0.6)" : P.dangerBg,
          borderRight: `3px solid ${resolved ? P.border : P.dangerEdge}`,
        }}
      >
        <div style={{ position: "absolute", left: 48, top: 56, width: 300 }}>
          <div style={{ fontSize: 30, fontWeight: 800, color: resolved ? P.muted : P.danger, lineHeight: 1.15 }}>
            END-OF-DAY LOG
          </div>
          <div style={{ fontSize: 15, fontWeight: 600, color: P.muted, marginTop: 10 }}>
            {frame < B3 ? "The moment is already over by then" : "Three kids, one log, hours late"}
          </div>
        </div>

        {/* the log itself — flat entries, all timestamped hours after the fact,
            so the empty chaos half reads as the actual artifact it names */}
        {!resolved && frame >= B1 + 24 && (
          <div style={{ position: "absolute", left: 48, top: 170, width: Math.max(0, Math.min(290, divX - 70)) }}>
            {[
              "08:14 — Kid 1 started",
              "08:52 — Kid 1 done",
              "12:30 — Kid 2 started",
              "13:10 — Kid 2 done",
              "19:05 — Kid 3 started",
              "19:48 — Kid 3 done",
              "23:59 — log compiled",
            ].map((row, i) => (
              <div
                key={row}
                style={{
                  fontSize: 14,
                  fontWeight: 600,
                  color: P.muted,
                  opacity: frame >= B1 + 24 + i * 6 ? 0.85 : 0,
                  marginTop: i === 0 ? 0 : 10,
                  fontVariantNumeric: "tabular-nums",
                }}
              >
                {row}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* order half — the live tab: the real recording shows through b1-b4;
          drawn (never the feature page again) from b5 on, per gate 2 */}
      {resolved && (
        <div
          style={{
            position: "absolute",
            left: divX,
            top: 0,
            width: 1280 - divX,
            height: 720,
            background: P.successBg,
          }}
        />
      )}

      <div
        style={{
          position: "absolute",
          left: divX + 14,
          top: 56,
          padding: "8px 16px",
          background: P.card,
          border: `2px solid ${resolved ? P.successEdge : P.accentEdge}`,
          borderRadius: 6,
        }}
      >
        <div style={{ fontSize: 14, fontWeight: 800, letterSpacing: 1.4, color: resolved ? P.success : P.accent }}>
          LIVE TAB
        </div>
        <div style={{ fontSize: 12, fontWeight: 600, color: P.muted, marginTop: 2 }}>
          {frame < B3 ? "" : resolved ? "refresh: every 5s" : "backed by Supabase"}
        </div>
      </div>
    </div>
  );
};

const Inner: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: STAGE }}>
      {cut(frame, B1, B2) === 1 && <LiveBackdrop file={shotsFile} shot="page" from={B1} hold={B2 - B1} />}
      {cut(frame, B2, B3) === 1 && (
        <LiveBackdrop file={shotsFile} shot="page2" from={B2} hold={B3 - B2} focus={{ x: 0.5, y: 0.3 }} />
      )}
      {cut(frame, B3, B4) === 1 && (
        <LiveBackdrop file={shotsFile} shot="page3" from={B3} hold={B4 - B3} focus={{ x: 0.5, y: 0.3 }} />
      )}
      {cut(frame, B4, B5) === 1 && (
        <LiveBackdrop file={shotsFile} shot="page4" from={B4} hold={B5 - B4} focus={{ x: 0.5, y: 0.3 }} />
      )}

      <SplitDuel />

      <MotionInsert
        effect="cornerTags"
        from={B1}
        dur={B2 - B1}
        accent={ACCENT}
        plate={0.7}
        data={{
          statement: "The log arrives after the moment's gone",
          tags: ["End-of-day only", "No live view", "3 kids, 1 log"],
        }}
      />

      <MotionInsert
        effect="statusFocus"
        from={B2}
        dur={B3 - B2}
        accent={ACCENT}
        plate={0.7}
        data={{
          claims: [
            { text: "Kid 1 — working now?", verdict: "unclear" },
            { text: "Kid 2 — working now?", verdict: "unclear" },
            { text: "Kid 3 — working now?", verdict: "unclear" },
          ],
        }}
      />

      <MotionInsert
        effect="handoffExplain"
        from={B3}
        dur={B4 - B3}
        accent={ACCENT}
        plate={0.7}
        data={{
          from: "End-of-day log only",
          to: "Live tab, open while working",
          points: ["Backed by Supabase", "Open the whole time", "Updates as they work"],
        }}
      />

      <MotionInsert
        effect="pipelineFlow"
        from={B4}
        dur={B5 - B4}
        accent={ACCENT}
        plate={0.7}
        data={{
          steps: ["Kid starts a task", "Dot turns green", "Answer lands in the feed"],
          result: "Status + feed, live",
        }}
      />

      {frame >= B5 && <LogWindow lines={LOG_LINES} title="boytasks — live_tab.ts" from={B5} opacity={1} />}
    </AbsoluteFill>
  );
};

export const FeatureLiveTabWatchingEveryB33: React.FC = () => (
  <PaletteProvider value={MOODS.dawn}>
    <Inner />
  </PaletteProvider>
);
