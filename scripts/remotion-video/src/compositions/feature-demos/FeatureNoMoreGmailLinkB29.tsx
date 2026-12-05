// FeatureNoMoreGmailLinkB29 — feature b29 — 1280x720, 1012 frames @ 30fps, VOICE-SYNCED.
// archetype 7 hero-number, mood sand. Motion direction v2 (feature-motion skill, 2026-10-07).
//
// A task link in Gmail could stop working overnight — Google rewrites it, and some
// phones block that rewritten page outright. There was no fix, because opening
// homework always meant trusting a fresh link to survive the trip. Boytasks is now
// a PWA: install it once, straight to the home screen — no inbox, no link, no
// redirect, just an icon and one tap, built from two manifest sizes (192 and 512
// pixels). None of tonight's 3 commits (71682b9, 7f66e93, 8dce723 — all Norwegian
// compound-word / child-history work) match any sentence here, so no commit is
// shown as evidence anywhere in this clip; the mechanism is drawn from the
// feature's own text instead.
//
// Beat → effect:
// b1 15-246   "a task link... Google rewrites it, and some phones block that page"
//             funnelAbsorption over the feature's own page (backdrop "page"). Hero: 4.
// b2 246-427  "there was no fix... trusting a fresh link to survive the trip"
//             copyCorrection, drawn. Hero stays 4, tone shifts to amber (risk).
// b3 427-601  "Boytasks is now a PWA — install it once, straight to the home screen"
//             handoffExplain over the feature's own page, scrolled to the install
//             section (backdrop "install"). Hero flips 4 -> 1.
// b4 601-777  "no inbox, no link, no redirect. Just an icon, and one tap"
//             pipelineFlow, drawn. Hero stays 1, tone turns success, checkmark.
// b5 777-1012 "two sizes, 192 and 512 pixels — one icon that always opens"
//             drawn: a LogWindow of the manifest facts (no feature page, no hub —
//             gate 2). Hero number lands on 2 and holds to the end.
//
// Persistent element: the hero number (archetype 7), top-left, fontSize=232,
// painted LAST in the tree so it always sits on top of any MotionInsert plate
// or LiveBackdrop recording beneath it.

import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { MOODS, PaletteProvider, usePalette } from "./bright-theme";
import { fontFamily } from "./bright-primitives";
import { MotionInsert, LiveBackdrop, cut } from "./motion-primitives";
import { tween, ease, punchScale } from "../../components/effects/motion/grammar";
import { LogWindow } from "./live-primitives";
import shotsFile from "./shots/b29.json";

const B1 = 15;
const B2 = 246;
const B3 = 427;
const B4 = 601;
const B5 = 777;
const END = 1012;

/** Warm gold tuned for readability on the dark plate (sand's own accent is too dark). */
const ACCENT = "#E8A657";
const STAGE = "#1E140A";

const sec = (frame: number, at: number, fps: number) => (frame - at) / fps;

type Tone = "danger" | "amber" | "accent" | "success";
const STAGES: { value: string; label: string; tone: Tone; mark?: boolean }[] = [
  { value: "4", label: "STEPS BEFORE OPENING", tone: "danger" },
  { value: "4", label: "ONE GAMBLE, EVERY TIME", tone: "amber" },
  { value: "1", label: "INSTALL, ONCE", tone: "accent" },
  { value: "1", label: "ONE TAP, NO LINK", tone: "success", mark: true },
  { value: "2", label: "ICON SIZES: 192 + 512", tone: "success" },
];
const BOUNDARIES = [B1, B2, B3, B4, B5];

const HeroNumber: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const P = usePalette();
  if (frame < B1) return null;

  const stageIdx = frame >= B5 ? 4 : frame >= B4 ? 3 : frame >= B3 ? 2 : frame >= B2 ? 1 : 0;
  const stage = STAGES[stageIdx];
  const changedAt = BOUNDARIES[stageIdx];
  const t = Math.max(sec(frame, changedAt, fps), 0);
  const scale = punchScale(t, 0);
  const tone = stage.tone === "danger" ? P.danger : stage.tone === "amber" ? P.amber : stage.tone === "accent" ? P.accent : P.success;

  return (
    <div style={{ position: "absolute", left: 40, top: 36, fontFamily }}>
      <div
        style={{
          position: "absolute",
          left: -16,
          top: -14,
          width: 248,
          height: 236,
          background: STAGE,
          borderRadius: 10,
          opacity: 0.86,
          boxShadow: "8px 8px 0 rgba(0,0,0,0.4)",
        }}
      />
      <div
        style={{
          position: "relative",
          fontSize: 232,
          fontWeight: 800,
          lineHeight: 1,
          color: tone,
          transform: `scale(${scale})`,
          transformOrigin: "left top",
        }}
      >
        {stage.value}
        {stage.mark && <span style={{ fontSize: 64, marginLeft: 8 }}>✓</span>}
      </div>
      <div style={{ position: "relative", marginTop: 4, fontSize: 16, fontWeight: 800, letterSpacing: 1.6, color: "#fff" }}>
        {stage.label}
      </div>
    </div>
  );
};

const ProductPlate: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < B1 || frame >= B2) return null;
  const opacity = tween(sec(frame, B1, fps), 0, 0.3, ease.power3Out);

  return (
    <div
      style={{
        position: "absolute",
        left: 300,
        top: 626,
        width: 940,
        height: 76,
        fontFamily,
        opacity,
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "rgba(8,8,8,0.72)",
          borderRadius: 6,
          border: "1px solid rgba(255,255,255,0.18)",
        }}
      />
      <div style={{ position: "absolute", left: 18, top: 10, fontSize: 16, fontWeight: 800, color: "#fff" }}>
        Boytasks — a screen-time &amp; task app for my three kids
      </div>
      <div style={{ position: "absolute", left: 18, top: 38, fontSize: 13, fontWeight: 600, color: ACCENT }}>
        PWA = installs like a real app
      </div>
    </div>
  );
};

const Inner: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: STAGE }}>
      {/* b1 — the old way: a link that could break overnight, over the feature's own page */}
      {cut(frame, B1, B2) === 1 && <LiveBackdrop file={shotsFile} shot="page" from={B1} hold={B2 - B1} />}
      <MotionInsert
        effect="funnelAbsorption"
        from={B1}
        dur={B2 - B1}
        accent={ACCENT}
        plate={0.6}
        data={{
          inputs: ["Gmail inbox link", "Google rewrites the link", "Phone blocks the rewritten page"],
          result: "Task never opens",
        }}
      />

      {/* b2 — no fix existed, drawn */}
      <MotionInsert
        effect="copyCorrection"
        from={B2}
        dur={B3 - B2}
        accent={ACCENT}
        base={STAGE}
        data={{
          wrong: "A fresh link will always survive the trip",
          right: "No fix existed — every open was a gamble",
          label: "The old assumption",
        }}
      />

      {/* b3 — the fix: install once, straight to the home screen */}
      {cut(frame, B3, B4) === 1 && (
        <LiveBackdrop file={shotsFile} shot="install" from={B3} hold={B4 - B3} focus={{ x: 0.5, y: 0.3 }} />
      )}
      <MotionInsert
        effect="handoffExplain"
        from={B3}
        dur={B4 - B3}
        accent={ACCENT}
        plate={0.6}
        data={{
          from: "Open a fresh link every time",
          to: "Install once, home screen icon",
          points: ["No Gmail needed", "No rewrite left to break"],
        }}
      />

      {/* b4 — no inbox, no link, no redirect: just an icon and one tap */}
      <MotionInsert
        effect="pipelineFlow"
        from={B4}
        dur={B5 - B4}
        accent={ACCENT}
        base={STAGE}
        data={{
          steps: ["No inbox", "No link", "No redirect"],
          result: "Just an icon, one tap",
          system: "Boytasks PWA",
        }}
      />

      {/* b5 — two manifest sizes, one icon that always opens (no feature page, no hub) */}
      {frame >= B5 && (
        <LogWindow
          from={B5 + 6}
          every={13}
          win={{ x: 110, y: 130, w: 1060, h: 430 }}
          opacity={tween(sec(Math.max(frame, B5), B5, 30), 0, 0.3, ease.power3Out)}
          title="manifest.json"
          lines={[
            { t: "manifest", text: "display: standalone", tone: "muted" },
            { t: "icon", text: "icon 192×192 added", tone: "accent" },
            { t: "icon", text: "icon 512×512 added", tone: "accent" },
            { t: "install", text: "start_url: / — installed to home screen", tone: "accent" },
            { t: "open", text: "no inbox, no link, no redirect", tone: "success" },
            { t: "result", text: "one tap always opens Boytasks", tone: "success" },
          ]}
        />
      )}

      <ProductPlate />
      <HeroNumber />
    </AbsoluteFill>
  );
};

export const FeatureNoMoreGmailLinkB29: React.FC = () => (
  <PaletteProvider value={MOODS.sand}>
    <Inner />
  </PaletteProvider>
);
