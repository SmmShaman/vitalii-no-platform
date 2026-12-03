// FeatureLiveTabWatchingEveryB33 — feature b33 — 1280x720, 861 frames @ 30fps, VOICE-SYNCED.
// archetype 2 zoom-in, mood dawn. Motion direction v2 (feature-motion skill, 2026-10-07).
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
// Persistent element: a continuous camera zoom-in (archetype 2) — the live
// backdrop scales up frame by frame across the whole clip, chasing the detail
// that matters, with a small "LIVE VIEW" zoom readout in the corner ticking
// up beat by beat and surviving b1 through b5.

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

const ZOOM_AT_BEAT = [1.0, 1.3, 1.6, 1.95, 2.3, 2.5];
const BEATS = [B1, B2, B3, B4, B5, END];
const FOCUS_ORIGIN = "60% 40%";

const sec = (frame: number, at: number, fps: number) => (frame - at) / fps;

const zoomAt = (frame: number, fps: number): number => {
  if (frame <= B1) return ZOOM_AT_BEAT[0];
  if (frame >= END) return ZOOM_AT_BEAT[ZOOM_AT_BEAT.length - 1];
  for (let i = 0; i < BEATS.length - 1; i++) {
    const start = BEATS[i];
    const next = BEATS[i + 1];
    if (frame >= start && frame < next) {
      const t = tween(sec(frame, start, fps), 0, (next - start) / fps, ease.power2Out);
      return mix(t, ZOOM_AT_BEAT[i], ZOOM_AT_BEAT[i + 1]);
    }
  }
  return ZOOM_AT_BEAT[ZOOM_AT_BEAT.length - 1];
};

const LOG_LINES: LogLine[] = [
  { text: "live_tab: polling every 5s while a kid works", tone: "accent" },
  { text: "kid 1 — green — last answer 2s ago", tone: "success" },
  { text: "kid 2 — gray — idle", tone: "muted" },
  { text: "kid 3 — green — last answer 4s ago", tone: "success" },
  { text: "feed: 3 answers in the last 30s", tone: "muted" },
  { text: "refresh interval: 5s, always on while working", tone: "success" },
];

const ZoomHud: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const P = usePalette();
  if (frame < B1) return null;
  const zoom = zoomAt(frame, fps);
  return (
    <div
      style={{
        position: "absolute",
        right: 40,
        top: 40,
        width: 190,
        height: 78,
        background: P.card,
        border: `2px solid ${P.border}`,
        borderRadius: 8,
        boxSizing: "border-box",
        padding: "10px 16px",
        fontFamily,
      }}
    >
      <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: 1.4, color: P.muted }}>LIVE VIEW</div>
      <div style={{ fontSize: 32, fontWeight: 800, color: P.ink, lineHeight: 1.1 }}>{zoom.toFixed(1)}×</div>
    </div>
  );
};

const ZoomedBackdrop: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < B1) return null;
  const zoom = zoomAt(frame, fps);
  return (
    <div style={{ position: "absolute", inset: 0, transform: `scale(${zoom})`, transformOrigin: FOCUS_ORIGIN }}>
      {children}
    </div>
  );
};

const Inner: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: STAGE }}>
      <ZoomedBackdrop>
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
      </ZoomedBackdrop>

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

      <ZoomHud />
    </AbsoluteFill>
  );
};

export const FeatureLiveTabWatchingEveryB33: React.FC = () => (
  <PaletteProvider value={MOODS.dawn}>
    <Inner />
  </PaletteProvider>
);
