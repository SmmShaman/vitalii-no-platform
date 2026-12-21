// FeatureTradeCardBeforeEveryK40 — feature k40 — 1280x720, 952 frames @ 30fps, VOICE-SYNCED.
// archetype 7 hero-number, mood mint. Motion direction v2 (feature-motion skill, 2026-10-07).
// b1 (15-251)   keywordCaption over LiveBackdrop "page" — one fixed example, wrong trade.
// b2 (251-415)  funnelAbsorption over LiveBackdrop "hub" — every business fed the same example.
// b3 (415-648)  hubRouting over LiveBackdrop "page2" — materials/tools/surroundings -> trade card.
// b4 (648-760)  drawn metaphor caption over LiveBackdrop "page3" — actor handed the right script.
// b5 (760-952)  handoffExplain, no backdrop (gate 2) — two paragraphs become three, held to end.
// Persistent element: a hero-number card (top-left) showing the required-paragraph count — "2"
// through b1-b4, hard-cuts to "3" exactly as b5's handoffExplain makes the same point, with a
// one-line reason underneath that changes every beat.
import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { MOODS, PaletteProvider, usePalette } from "./bright-theme";
import { fontFamily } from "./bright-primitives";
import { MotionInsert, LiveBackdrop, Arrive, cut } from "./motion-primitives";
import { tween, ease } from "../../components/effects/motion/grammar";
import shotsFile from "./shots/k40.json";

const B1 = 15;
const B2 = 251;
const B3 = 415;
const B4 = 648;
const B5 = 760;
const END = 952;

const ACCENT = "#2FD9A1"; // mint's native #0B7A5A reads too dark on the plate; brightened for it
const STAGE = "#0E1A16";
const OLD_COLOR = "#F5A623";

const HERO_BOX = { x: 40, y: 56, w: 460, h: 360 };

const HERO_STAGES = [
  { from: B1, digit: "2", caption: "one fixed example, wrong trade" },
  { from: B2, digit: "2", caption: "same example, every business" },
  { from: B3, digit: "2", caption: "before the new trade card" },
  { from: B4, digit: "2", caption: "before an individual script" },
  { from: B5, digit: "3", caption: "material, surroundings, light" },
];

const HeroNumber: React.FC = () => {
  const frame = useCurrentFrame();
  if (frame < B1 + 4) return null;

  let stage = HERO_STAGES[0];
  for (const s of HERO_STAGES) {
    if (frame >= s.from) stage = s;
  }
  const isNew = stage.digit === "3";

  return (
    <Arrive at={B1 + 4} kind="wipe" box={HERO_BOX}>
      <div
        style={{
          position: "absolute",
          left: HERO_BOX.x,
          top: HERO_BOX.y,
          width: HERO_BOX.w,
          height: HERO_BOX.h,
          borderRadius: 20,
          background: "rgba(10,18,16,0.88)",
          border: `1.5px solid ${isNew ? ACCENT : OLD_COLOR}66`,
          boxShadow: "0 18px 40px rgba(0,0,0,0.35)",
          padding: "20px 24px",
          display: "flex",
          flexDirection: "column",
          fontFamily,
        }}
      >
        <span style={{ fontSize: 18, letterSpacing: 2, color: "#9FE8C9", fontWeight: 700 }}>
          REQUIRED PARAGRAPHS
        </span>
        <span
          style={{
            fontSize: 220,
            fontWeight: 800,
            lineHeight: 1,
            marginTop: 8,
            color: isNew ? ACCENT : OLD_COLOR,
          }}
        >
          {stage.digit}
        </span>
        <span style={{ fontSize: 22, fontWeight: 600, color: "#DCEFE6", marginTop: 10 }}>
          {stage.caption}
        </span>
      </div>
    </Arrive>
  );
};

/** b5 supplement: handoffExplain on a flat stage has nothing else to anchor the frame —
 * its own points land late for this beat's window. Restated immediately on the right,
 * clear of HeroNumber's box (x:40-500, y:56-416). */
const B5_POINTS: string[] = [
  "Material — paragraph one",
  "Surroundings — paragraph two",
  "Light — the new third paragraph",
];

const HandoffFootnote: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < B5 || frame >= END) return null;
  const t = (frame - B5) / fps;
  const capP = tween(t, 0.2, 0.3, ease.power3Out);
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1280, height: 720, fontFamily }}>
      <div
        style={{
          position: "absolute",
          left: 540,
          top: 440,
          width: 700,
          opacity: capP,
          transform: `translateY(${(1 - capP) * -14}px)`,
        }}
      >
        <div
          style={{
            background: "rgba(8,8,8,0.72)",
            padding: "10px 24px",
            borderRadius: 8,
            color: "#FFFFFF",
            fontSize: 20,
            fontWeight: 800,
            display: "inline-block",
          }}
        >
          2 paragraphs → 3 paragraphs
        </div>
      </div>
      {B5_POINTS.map((text, i) => {
        const p = tween(t, 0.4 + i * 0.2, 0.3, ease.power3Out);
        return (
          <div
            key={text}
            style={{
              position: "absolute",
              left: 540,
              top: 500 + i * 60,
              width: 700,
              padding: "10px 20px",
              borderRadius: 8,
              background: "rgba(8,8,8,0.6)",
              opacity: p,
              transform: `translateX(${(1 - p) * 24}px)`,
            }}
          >
            <span style={{ fontSize: 18, fontWeight: 700, color: "#DCEFE6" }}>{text}</span>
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
      {cut(frame, B1, B2) === 1 && (
        <LiveBackdrop file={shotsFile} shot="page" from={B1} hold={B2 - B1} push={0.06} />
      )}
      <MotionInsert
        effect="keywordCaption"
        from={B1}
        dur={B2 - B1}
        accent={ACCENT}
        plate={0.66}
        data={{
          line1: "Written like a goldsmith's workbench",
          line2: "graver's grip, bench glint — someone else's trade",
          keywords: ["goldsmith's workbench", "someone else's trade"],
        }}
      />

      {cut(frame, B2, B3) === 1 && (
        <LiveBackdrop file={shotsFile} shot="hub" from={B2} hold={B3 - B2} push={0.06} />
      )}
      <MotionInsert
        effect="funnelAbsorption"
        from={B2}
        dur={B3 - B2}
        accent={ACCENT}
        plate={0.7}
        data={{
          inputs: ["Ski-repair shop", "Bakery", "Electrician", "Taxi firm"],
          result: "One jeweller's example, every time",
        }}
      />

      {cut(frame, B3, B4) === 1 && (
        <LiveBackdrop file={shotsFile} shot="page2" from={B3} hold={B4 - B3} push={0.06} />
      )}
      <MotionInsert
        effect="hubRouting"
        from={B3}
        dur={B4 - B3}
        accent={ACCENT}
        plate={0.7}
        data={{
          inputs: ["Materials", "Tools", "Surroundings"],
          hub: "Trade card",
          output: "Photo prompt",
        }}
      />

      {cut(frame, B4, B5) === 1 && (
        <LiveBackdrop file={shotsFile} shot="page3" from={B4} hold={B5 - B4} push={0.06} />
      )}
      {frame >= B4 && frame < B5 && (
        <Arrive at={B4 + 4} kind="wipe" box={{ x: 560, y: 470, w: 660, h: 150 }}>
          <div
            style={{
              position: "absolute",
              left: 560,
              top: 470,
              width: 660,
              padding: "24px 32px",
              borderRadius: 14,
              background: "rgba(8,8,8,0.72)",
            }}
          >
            <span style={{ fontSize: 30, fontWeight: 700, color: "#FFFFFF" }}>
              It's like handing an actor the right script — before every scene.
            </span>
          </div>
        </Arrive>
      )}

      {frame >= B5 && (
        <MotionInsert
          effect="handoffExplain"
          from={B5}
          dur={END - B5}
          accent={ACCENT}
          plate={0.7}
          base={STAGE}
          data={{
            from: "Two required paragraphs",
            to: "Three required paragraphs",
            fromLabel: "BEFORE",
            toLabel: "NOW",
            points: [
              "Material — paragraph one",
              "Surroundings — paragraph two",
              "Light — the new third paragraph",
            ],
          }}
        />
      )}
      <HandoffFootnote />

      <HeroNumber />
    </AbsoluteFill>
  );
};

export const FeatureTradeCardBeforeEveryK40: React.FC = () => (
  <PaletteProvider value={MOODS.mint}>
    <Inner />
  </PaletteProvider>
);
