// FeatureRightsCleanAiRollV18 — feature v18 — 1280x720, 912 frames @ 30fps, VOICE-SYNCED.
// archetype 7 hero-number, mood mint. Motion direction v2 (feature-motion skill, 2026-10-07).
//
// One editorial effect per beat, over the real product as evidence where it fits,
// one owner of the frame, a reading hold at the end of every beat, cuts not fades.
//
// Beat → effect:
// b1 15-189   "one or two photos feels thin" — drawn, over the feature's own page.
//             The hero number starts dim on "1-2".
// b2 189-381  "pulling more off the web... exactly the risk already faced"
//             copyCorrection, over the hub — wrong idea corrected.
// b3 381-564  "gaps filled with pictures generated from the story's own people and places"
//             pipelineFlow, over the repo's commit history.
// b4 564-720  "Cloudflare Workers AI draws each frame for free" — the one tech
//             name in the clip. hubRouting, over the repo's Actions runs.
// b5 720-912  "up to four new frames a group, capped at twenty a night"
//             ratioBars 4 vs 20; holds to the end, no fade.
//
// Persistent element (archetype 7): a hero number, fontSize >= 200, that CUTS to
// a new value and label at every beat boundary — 1-2 -> 0 -> 100% -> $0 -> 20 —
// the number is the story, never static for more than one beat.

import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { MOODS, PaletteProvider, usePalette } from "./bright-theme";
import { fontFamily } from "./bright-primitives";
import { MotionInsert, LiveBackdrop, Arrive, cut } from "./motion-primitives";
import shotsFile from "./shots/v18.json";

const B1 = 15;
const B2 = 189;
const B3 = 381;
const B4 = 564;
const B5 = 720;
const END = 912;

const ACCENT = "#0F7A5C";
const STAGE = "#0B1A15";

type HeroState = { value: string; label: string; tone: "muted" | "danger" | "success" | "accent" };

const HERO: HeroState[] = [
  { value: "1-2", label: "photos per group today", tone: "danger" },
  { value: "0", label: "real photos downloaded", tone: "muted" },
  { value: "100%", label: "generated, never borrowed", tone: "accent" },
  { value: "$0", label: "Cloudflare Workers AI", tone: "accent" },
  { value: "20", label: "generated frames / night cap", tone: "success" },
];

const toneColor = (P: ReturnType<typeof usePalette>, tone: HeroState["tone"]) =>
  tone === "danger" ? P.danger : tone === "success" ? P.success : tone === "accent" ? P.accent : P.muted;

const HeroNumber: React.FC = () => {
  const frame = useCurrentFrame();
  const P = usePalette();
  if (frame < B1) return null;

  const idx = frame < B2 ? 0 : frame < B3 ? 1 : frame < B4 ? 2 : frame < B5 ? 3 : 4;
  const state = HERO[idx];
  const boundary = idx === 0 ? B1 : idx === 1 ? B2 : idx === 2 ? B3 : idx === 3 ? B4 : B5;

  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1280, height: 720, fontFamily }}>
      <Arrive at={boundary + 2} kind="punch" box={{ x: 160, y: 90, w: 960, h: 420 }} dur={0.4}>
        <div
          key={idx}
          style={{
            position: "absolute",
            left: 160,
            top: 90,
            width: 960,
            textAlign: "center",
            fontSize: 230,
            fontWeight: 800,
            lineHeight: 1,
            color: toneColor(P, state.tone),
          }}
        >
          {state.value}
        </div>
        <div
          style={{
            position: "absolute",
            left: 160,
            top: 340,
            width: 960,
            textAlign: "center",
            fontSize: 26,
            fontWeight: 700,
            color: P.ink,
            letterSpacing: 1,
          }}
        >
          {state.label}
        </div>
      </Arrive>

      <div style={{ position: "absolute", left: 36, top: 30, width: 320 }}>
        <div style={{ fontSize: 12, fontWeight: 800, letterSpacing: 2, color: P.accent }}>PORTFOLIO &amp; NEWS PLATFORM</div>
        <div style={{ fontSize: 13, color: P.muted, marginTop: 2 }}>vitalii.no — trilingual feature videos</div>
      </div>
    </div>
  );
};

/** b5 only — ratioBars draws a small centered band; this fills the rest of the frame. */
const NightlyCapPanel: React.FC = () => {
  const frame = useCurrentFrame();
  const P = usePalette();
  if (frame < B5) return null;

  return (
    <>
      <Arrive at={B5 + 4} kind="wipe" box={{ x: 40, y: 400, w: 1200, h: 280 }} dur={0.45}>
        <div
          style={{
            position: "absolute",
            left: 40,
            top: 400,
            width: 1200,
            height: 280,
            borderRadius: 16,
            background: P.card,
            border: `2px solid ${P.accentEdge}`,
            padding: "28px 40px",
            fontFamily,
          }}
        >
          <div style={{ fontSize: 15, fontWeight: 800, letterSpacing: 2.4, color: P.accent }}>NIGHTLY GENERATION CAP</div>
          <div style={{ fontSize: 22, fontWeight: 700, color: P.ink, marginTop: 10, lineHeight: 1.4 }}>
            Up to 4 new frames a group — hard stop at 20 a night
          </div>
        </div>
      </Arrive>
      <Arrive at={B5 + 6} kind="punch" box={{ x: 940, y: 30, w: 300, h: 56 }} dur={0.3}>
        <div
          style={{
            position: "absolute",
            left: 940,
            top: 30,
            width: 300,
            height: 56,
            borderRadius: 10,
            background: P.accent,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontFamily,
            fontSize: 15,
            fontWeight: 800,
            color: P.bgTop,
            textAlign: "center",
            padding: "0 12px",
          }}
        >
          Resets every night at 00:00
        </div>
      </Arrive>
    </>
  );
};

const Inner: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: STAGE }}>
      {/* b1 — thin groups, over the feature's own page */}
      {cut(frame, B1, B2) === 1 && <LiveBackdrop file={shotsFile} shot="page" from={B1} hold={B2 - B1} />}
      <MotionInsert
        effect="cornerTags"
        from={B1}
        dur={B2 - B1}
        accent={ACCENT}
        plate={0.5}
        data={{
          statement: "One or two photos feels thin",
          tags: ["Thin photo groups", "Reader scrolls past", "Needs more visual weight"],
        }}
      />

      {/* b2 — the obvious fix corrected into the real risk, over the hub */}
      {cut(frame, B2, B3) === 1 && <LiveBackdrop file={shotsFile} shot="hub" from={B2} hold={B3 - B2} />}
      <MotionInsert
        effect="copyCorrection"
        from={B2}
        dur={B3 - B2}
        accent={ACCENT}
        plate={0.5}
        data={{
          wrong: "Download real press photos",
          right: "Same copyright risk the site already defends against",
          label: "Risk",
        }}
      />

      {/* b3 — the fix: generated from the story's own people and places */}
      {cut(frame, B3, B4) === 1 && <LiveBackdrop file={shotsFile} shot="commits" from={B3} hold={B4 - B3} />}
      <MotionInsert
        effect="pipelineFlow"
        from={B3}
        dur={B4 - B3}
        accent={ACCENT}
        plate={0.35}
        data={{
          steps: ["Story's own people & places", "AI image generation", "Fills the gap"],
          result: "Never borrowed",
        }}
      />

      {/* b4 — the one tech name in the clip, over the real Actions runs */}
      {cut(frame, B4, B5) === 1 && <LiveBackdrop file={shotsFile} shot="actions" from={B4} hold={B5 - B4} />}
      <MotionInsert
        effect="hubRouting"
        from={B4}
        dur={B5 - B4}
        accent={ACCENT}
        plate={0.5}
        data={{
          inputs: ["Story people", "Story places"],
          hub: "Cloudflare Workers AI",
          output: "Generated frame → R2 storage",
        }}
      />

      {/* b5 — the numbers, holds to the end, no fade */}
      <NightlyCapPanel />
      <MotionInsert
        effect="ratioBars"
        from={B5}
        dur={END - B5}
        accent={ACCENT}
        plate={0.5}
        data={{
          a: { label: "per group", value: 4 },
          b: { label: "per night cap", value: 20 },
          unit: "frames",
        }}
      />

      <HeroNumber />
    </AbsoluteFill>
  );
};

export const FeatureRightsCleanAiRollV18: React.FC = () => (
  <PaletteProvider value={MOODS.mint}>
    <Inner />
  </PaletteProvider>
);
