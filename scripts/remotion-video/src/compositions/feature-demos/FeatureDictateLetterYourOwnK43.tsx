// FeatureDictateLetterYourOwnK43 — feature k43 — 1280x720, 889 frames @ 30fps, VOICE-SYNCED.
// archetype 2 zoom-in, mood dawn. Motion direction v2 (feature-motion skill, 2026-10-07).
// b1 (15-207)   funnelAbsorption over LiveBackdrop "hub" — every firm fed the same template.
// b2 (207-350)  drawn caption over LiveBackdrop "page" — it felt like a mailing, not a letter.
// b3 (350-551)  hubRouting over LiveBackdrop "page2" — voice -> speech recognition -> full letter.
// b4 (551-682)  statusFocus over LiveBackdrop "page3" — ad-rule check, retry once.
// b5 (682-889)  drawn LogWindow, no backdrop (gate 2) — restore button + two reviewers, held to end.
// Persistent element: a lower-third "ZOOM" readout that climbs 1.0x -> 2.4x and renames its
// target caption each beat, present across the whole y>=600 band from B1 to END.
import React from "react";
import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { MOODS, PaletteProvider, usePalette } from "./bright-theme";
import { fontFamily } from "./bright-primitives";
import { MotionInsert, LiveBackdrop, Arrive, cut } from "./motion-primitives";
import { LogWindow, type LogLine } from "./live-primitives";
import { mix } from "../../components/effects/motion/grammar";
import shotsFile from "./shots/k43.json";

const B1 = 15;
const B2 = 207;
const B3 = 350;
const B4 = 551;
const B5 = 682;
const END = 889;

const ACCENT = "#5B9BFF"; // dawn's native #2563EB reads muddy on the dark plate; brightened for it
const STAGE = "#11131C";

const LT = { x: 40, y: 606, w: 1200, h: 92 };

const ZOOM_STAGES = [
  { from: B1, mag: "1.0", label: "ZOOMING INTO", caption: "the outreach letter field" },
  { from: B2, mag: "1.3", label: "ZOOMING INTO", caption: "the fixed template text" },
  { from: B3, mag: "1.6", label: "ZOOMING INTO", caption: "the dictation step" },
  { from: B4, mag: "2.0", label: "ZOOMING INTO", caption: "the compliance check" },
  { from: B5, mag: "2.4", label: "FOCUSED ON", caption: "the review queue" },
];

const Zoom: React.FC = () => {
  const frame = useCurrentFrame();
  const P = usePalette();
  if (frame < B1 + 4) return null;

  let stage = ZOOM_STAGES[0];
  for (const s of ZOOM_STAGES) {
    if (frame >= s.from) stage = s;
  }
  const stageAge = frame - stage.from;
  const captionT = Math.min(1, Math.max(0, stageAge - 6) / 10);

  return (
    <Arrive at={B1 + 4} kind="wipe" box={LT}>
      <div
        style={{
          position: "absolute",
          left: LT.x,
          top: LT.y,
          width: LT.w,
          height: LT.h,
          borderRadius: 16,
          background: "rgba(8,10,16,0.82)",
          border: `1.5px solid ${ACCENT}55`,
          display: "flex",
          alignItems: "center",
          padding: "0 32px",
          gap: 24,
          fontFamily,
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", minWidth: 150 }}>
          <span style={{ fontSize: 15, letterSpacing: 2, color: "#8FA2C4", fontWeight: 700 }}>
            {stage.label}
          </span>
          <span style={{ fontSize: 40, fontWeight: 800, color: ACCENT, lineHeight: 1.1 }}>
            {stage.mag}×
          </span>
        </div>
        <div
          style={{
            width: 1,
            alignSelf: "stretch",
            margin: "10px 0",
            background: "rgba(255,255,255,0.18)",
          }}
        />
        <div
          style={{
            fontSize: 26,
            fontWeight: 600,
            color: "#F2F5FB",
            opacity: mix(captionT, 0, 1),
            transform: `translateY(${mix(captionT, 10, 0)}px)`,
          }}
        >
          {stage.caption}
        </div>
      </div>
    </Arrive>
  );
};

const CAPTION_LINES: LogLine[] = [
  { text: "dictation received — Norwegian, owner's voice", tone: "ink" },
  { text: "speech recognition -> draft letter text", tone: "ink" },
  { text: "AI rewrite worker: full letter, not the fixed template", tone: "accent" },
  { text: "check: subject contains \"reklame\" — required by Norwegian ad law", tone: "success" },
  { text: "check: no Ukrainian characters or foreign address leaked in", tone: "success" },
  { text: "retry #1 triggered — one field was incomplete", tone: "muted" },
  { text: "retry passed — letter complete", tone: "success" },
  { text: "reviewer 1 of 2 approved — reviewer 2 of 2 approved — ready to send", tone: "success" },
];

const Inner: React.FC = () => {
  const frame = useCurrentFrame();
  const P = usePalette();

  return (
    <AbsoluteFill style={{ background: P.bgTop, fontFamily }}>
      {cut(frame, B1, B2) === 1 && (
        <LiveBackdrop file={shotsFile} shot="hub" from={B1} hold={B2 - B1} push={0.05} />
      )}
      <MotionInsert
        effect="funnelAbsorption"
        from={B1}
        dur={B2 - B1}
        accent={ACCENT}
        plate={0.66}
        data={{
          inputs: ["Lillehammer Bakeri", "Gjøvik Elektro", "Hamar Taxi", "Elverum Byggvarer"],
          result: "Same letter, every time",
        }}
      />

      {cut(frame, B2, B3) === 1 && (
        <LiveBackdrop file={shotsFile} shot="page" from={B2} hold={B3 - B2} push={0.08} />
      )}
      <Sequence from={B2} durationInFrames={B3 - B2} layout="none">
        <Arrive at={B2 + 4} kind="wipe" box={{ x: 140, y: 420, w: 1000, h: 120 }}>
          <div
            style={{
              position: "absolute",
              left: 140,
              top: 420,
              width: 1000,
              padding: "24px 32px",
              borderRadius: 14,
              background: "rgba(8,8,8,0.72)",
            }}
          >
            <span style={{ fontSize: 34, fontWeight: 700, color: "#FFFFFF" }}>
              "It felt like a mailing — not something written for them."
            </span>
          </div>
        </Arrive>
      </Sequence>

      {cut(frame, B3, B4) === 1 && (
        <LiveBackdrop file={shotsFile} shot="page2" from={B3} hold={B4 - B3} push={0.11} />
      )}
      <MotionInsert
        effect="hubRouting"
        from={B3}
        dur={B4 - B3}
        accent={ACCENT}
        plate={0.66}
        data={{
          inputs: ["Owner's voice", "Speech recognition"],
          hub: "AI rewrite worker",
          output: "Full letter, not the template",
        }}
      />

      {cut(frame, B4, B5) === 1 && (
        <LiveBackdrop file={shotsFile} shot="page3" from={B4} hold={B5 - B4} push={0.14} />
      )}
      <MotionInsert
        effect="statusFocus"
        from={B4}
        dur={B5 - B4}
        accent={ACCENT}
        plate={0.66}
        data={{
          title: "Before it ever reaches the owner",
          claims: [
            { text: "Follows Norway's ad-email rules", verdict: "yes" },
            { text: "Retries once if something's off", verdict: "yes" },
          ],
        }}
      />

      {frame >= B5 && (
        <Sequence from={B5} durationInFrames={END - B5} layout="none">
          <AbsoluteFill style={{ background: STAGE }} />
          <LogWindow
            lines={CAPTION_LINES}
            title="rewrite worker log"
            from={B5 + 6}
            every={16}
            opacity={1}
            win={{ x: 150, y: 150, w: 980, h: 380 }}
          />
        </Sequence>
      )}

      <Zoom />
    </AbsoluteFill>
  );
};

export const FeatureDictateLetterYourOwnK43: React.FC = () => (
  <PaletteProvider value={MOODS.dawn}>
    <Inner />
  </PaletteProvider>
);
