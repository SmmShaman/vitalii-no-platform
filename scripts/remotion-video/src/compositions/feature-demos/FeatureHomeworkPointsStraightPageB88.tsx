// FeatureHomeworkPointsStraightPageB88 — feature b88 — 1280x720, 1074 frames @ 30fps, VOICE-SYNCED.
// archetype 2 zoom-in, mood sand. Motion direction v2 (feature-motion skill, 2026-10-07).
// REBUILT (2026-12-14): the previous draft staged this as archetype 4 (flow-map strip) by
// mistake. Fixed: the persistent element is now one continuous camera push — wide at b1,
// pushing further in through b2 and b3 across the feature's own recordings, until it
// hands off to the full-frame drawn result at b4 (the "beat 1 wide -> scales INTO one
// element until it fills the frame" rule in the archetype table).
//
// Boytasks — a screen-time and task system for the owner's three kids (YouTube access
// gated by finishing school and chore tasks first, run on Cloudflare Workers). This
// clip is about ONE feature of it: homework used to show a bare page number with no
// link to a chapter. No GitHub commit URL is verified for b88 (only the feature's own
// page + the features hub), so b4/b5 are drawn only — no commit diff is shown; b5's
// LogWindow lines come only from the feature's own data (real textbook filename from
// commit 96e37c8, and the VO's literal quoted result).
//
// Beat -> picture (data only from the feature row, no invented numbers):
// b1 15-261    "my son's weekly homework just said 's. 83, 84 and 85'"
//              titleTakeover over the feature's own page (backdrop, camera wide, scale 1.0).
// b2 270-445   "the app had no idea which chapter that was, couldn't teach toward class"
//              cornerTags: the claim + 3 facts, over the page scrolled further (camera
//              pushing in, ~scale 1.15).
// b3 454-677   "a Cloudflare Workers script reads his real textbook's contents"
//              pipelineFlow over the features hub (backdrop, camera at its tightest for
//              video, ~scale 1.4) — three steps, naming Cloudflare Workers once.
// b4 686-838   "every homework card now names the actual chapter, not a bare number"
//              DRAWN (no backdrop — no verified commit URL): the camera push lands here —
//              three homework cards fill the frame, flip from a page number to a chapter
//              name, check badges land.
// b5 847-1029  "tonight's card reads 'Kapittel 4: Brøk' — not 's. 83'"
//              DRAWN LogWindow, lines built only from the feature's own data (real
//              textbook file + the literal quoted result); holds to the end at full
//              brightness, no fade.
//
// Persistent element: the single continuous camera push (b1-b3, over the swapped
// recordings) is the archetype itself — it is the one thing that is always moving,
// never resets, and is what makes this clip read as "zoom-in" on the real product
// before handing off to the drawn payoff.

import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { MOODS, PaletteProvider, usePalette } from "./bright-theme";
import { Headline, IconCard, fontFamily } from "./bright-primitives";
import { MotionInsert, LiveBackdrop, Arrive, cut } from "./motion-primitives";
import { LogWindow, type LogLine } from "./live-primitives";
import { punchScale } from "../../components/effects/motion/grammar";
import shotsFile from "./shots/b88.json";

const B1 = 15;
const B2 = 270;
const B3 = 454;
const B4 = 686;
const B5 = 847;
const END = 1074;

/** Warm accent against sand's own tone so it reads on the dark stage plate. */
const ACCENT = "#C2762E";
const STAGE = "#1C140C";

const sec = (frame: number, at: number, fps: number) => (frame - at) / fps;

/** The one camera move the whole clip rides: wide at b1, pushing in through b3,
 * handing off to the full-frame drawn result at b4. */
const ZoomStage: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const frame = useCurrentFrame();
  const scale = interpolate(frame, [B1, B2, B3, B4], [1.0, 1.15, 1.4, 1.6], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const ox = interpolate(frame, [B1, B2, B3, B4], [0.5, 0.56, 0.64, 0.7], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const oy = interpolate(frame, [B1, B2, B3, B4], [0.5, 0.46, 0.42, 0.38], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        width: 1280,
        height: 720,
        transform: `scale(${scale})`,
        transformOrigin: `${ox * 100}% ${oy * 100}%`,
      }}
    >
      {children}
    </div>
  );
};

const CARD_W = 340;
const CARD_Y = 160;
const CARD_H = 460;

const CardFlip: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const P = usePalette();
  const items = [
    { x: 60, emoji: "📐" },
    { x: 470, emoji: "🔤" },
    { x: 880, emoji: "📖" },
  ];
  return (
    <>
      <Headline y={56} text="Every card names the chapter" accentColor={P.success} fontSize={34} />
      {items.map((it, i) => (
        <React.Fragment key={i}>
          <Arrive at={B4 + 4 + i * 10} kind="rise" box={{ x: it.x, y: CARD_Y, w: CARD_W, h: CARD_H }}>
            <div
              style={{
                position: "relative",
                left: it.x,
                top: CARD_Y,
                width: CARD_W,
                height: CARD_H,
                boxSizing: "border-box",
                background: P.card,
                border: `2px solid ${P.successEdge}`,
                borderRadius: 20,
                boxShadow: "0 12px 28px rgba(0,0,0,0.3)",
              }}
            >
              <IconCard x={(CARD_W - 230) / 2} y={137} w={230} emoji={it.emoji} title="Homework card" sub="chapter, not page" tone="success" />
            </div>
          </Arrive>
          {frame >= B4 + 24 + i * 10 && (
            <div
              style={{
                position: "absolute",
                left: it.x + CARD_W - 18,
                top: CARD_Y - 18,
                width: 36,
                height: 36,
                borderRadius: 18,
                background: P.success,
                color: "#fff",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 18,
                fontWeight: 800,
                transform: `scale(${punchScale(sec(frame, B4 + 24 + i * 10, fps), 0)})`,
              }}
            >
              ✓
            </div>
          )}
        </React.Fragment>
      ))}
    </>
  );
};

const RESULT_LINES: LogLine[] = [
  { t: "19:40", text: "scan homework note: s. 83, 84, 85", tone: "muted" },
  { t: "19:40", text: "textbook: matematikk4a_cappelen.json", tone: "accent" },
  { t: "19:40", text: "load chapter titles + grammar focus", tone: "accent" },
  { t: "19:40", text: "match pages 83-85 -> chapter", tone: "accent" },
  { t: "19:40", text: "before: card read 's. 83'", tone: "danger" },
  { t: "19:40", text: "after: card reads 'Kapittel 4: Brøk'", tone: "success" },
];

const Inner: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: STAGE }}>
      {/* b1 — the bare page number, over the feature's own page */}
      <ZoomStage>
        {cut(frame, B1, B2) === 1 && <LiveBackdrop file={shotsFile} shot="page" from={B1} hold={B2 - B1} />}
      </ZoomStage>
      <MotionInsert
        effect="titleTakeover"
        from={B1}
        dur={B2 - B1}
        accent={ACCENT}
        data={{ title: "Just a page number, no chapter", kicker: "Boytasks: homework note read 's. 83, 84, 85'" }}
      />

      {/* b2 — why that broke (problem_en) */}
      <ZoomStage>
        {cut(frame, B2, B3) === 1 && <LiveBackdrop file={shotsFile} shot="page2" from={B2} hold={B3 - B2} />}
      </ZoomStage>
      <MotionInsert
        effect="cornerTags"
        from={B2}
        dur={B3 - B2}
        accent={ACCENT}
        plate={0.7}
        data={{
          statement: "The app had no idea which chapter that was",
          tags: ["No page-to-chapter map", "Can't teach toward his class", "Just a bare number"],
        }}
      />

      {/* b3 — the fix, over the features hub */}
      <ZoomStage>
        {cut(frame, B3, B4) === 1 && <LiveBackdrop file={shotsFile} shot="hub" from={B3} hold={B4 - B3} />}
      </ZoomStage>
      <MotionInsert
        effect="pipelineFlow"
        from={B3}
        dur={B4 - B3}
        accent={ACCENT}
        plate={0.7}
        data={{
          steps: ["Read his real textbook's contents", "Pull chapter titles and grammar focus", "Match page numbers to a chapter"],
          result: "Homework card names the real chapter",
          system: "Cloudflare Workers",
        }}
      />
      {frame >= B3 && frame < B4 && (
        <>
          <Arrive at={B3 + 10} kind="wipe" box={{ x: 60, y: 60, w: 560, h: 60 }}>
            <div
              style={{
                position: "absolute",
                left: 60,
                top: 60,
                width: 560,
                height: 60,
                display: "flex",
                alignItems: "center",
                paddingLeft: 20,
                background: "rgba(255,255,255,0.95)",
                border: `1px solid ${ACCENT}`,
                borderRadius: 10,
                fontFamily,
                fontSize: 20,
                fontWeight: 700,
                color: STAGE,
              }}
            >
              📖 matematikk4a_cappelen.json
            </div>
          </Arrive>
          <Arrive at={B3 + 20} kind="wipe" box={{ x: 660, y: 600, w: 560, h: 60 }}>
            <div
              style={{
                position: "absolute",
                left: 660,
                top: 600,
                width: 560,
                height: 60,
                display: "flex",
                alignItems: "center",
                justifyContent: "flex-end",
                paddingRight: 20,
                background: "rgba(255,255,255,0.95)",
                border: `1px solid ${ACCENT}`,
                borderRadius: 10,
                fontFamily,
                fontSize: 20,
                fontWeight: 700,
                color: STAGE,
              }}
            >
              Chapter titles + grammar focus
            </div>
          </Arrive>
        </>
      )}

      {/* b4 — drawn only: no verified commit URL, so no diff is shown */}
      {frame >= B4 && frame < B5 && <CardFlip />}

      {/* b5 — drawn LogWindow, holds to the end at full brightness */}
      {frame >= B5 && (
        <LogWindow
          lines={RESULT_LINES}
          title="homework worker log"
          from={B5 + 10}
          every={16}
          opacity={1}
          win={{ x: 60, y: 80, w: 1160, h: 560 }}
        />
      )}
    </AbsoluteFill>
  );
};

export const FeatureHomeworkPointsStraightPageB88: React.FC = () => (
  <PaletteProvider value={MOODS.sand}>
    <Inner />
  </PaletteProvider>
);
