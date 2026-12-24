// FeatureAdminCanSwitchExplainerB103 — feature b103 — 1280x720, 964 frames @ 30fps, VOICE-SYNCED.
// archetype 7 hero-number, mood sand. Motion direction v2 (feature-motion skill, 2026-10-07).
//
// One hero number owns the frame start to finish, changing value and label on every
// beat boundary, ending on the feature's own real result (3 parts, one combined cost
// card) — never the feature page, never the hub. One editorial effect per voice beat
// behind it, chosen by what changes on screen; cuts not fades; a reading hold at the end.
//
// Beat -> effect (data only from the feature row, no invented numbers):
// b1  15-252   "the voice was hardcoded, nobody could see the cost"
//              cornerTags over the feature's own page (backdrop) — the only verified
//              URL used tonight. Hero number = 0 ("PARTS ADMIN CONTROLS").
// b2  261-403  "an admin card swaps the voice per language, no deploy"
//              copyCorrection (hardcoded in code -> admin switches, no deploy);
//              hero number steps to 1 ("VOICE — ADMIN SWITCH").
// b3  403-589  "every render tries one TTS engine first, falls back if it fails"
//              pipelineFlow (primary engine -> call fails -> fallback engine);
//              hero number steps to 2 ("TTS — AUTO FALLBACK").
// b4  589-786  "AI time, voice, and render minutes get logged instead of guessed"
//              funnelAbsorption (three cost inputs -> one tracked number);
//              hero number steps to 3 ("COST INPUTS TRACKED").
// b5  786-919  "one card now shows all three costs, added up, per video"
//              no catalog effect — a LogWindow (no runtime log kept on the VPS for
//              this project, so the lines are built from the feature's own parts)
//              carries the result alone; hero number holds at 3, relabeled to the
//              final result; holds to END.
//
// Persistent element: the hero number card (archetype 7), b1 through b5, always on
// top so it stays legible over whatever the beat's effect drew underneath it.

import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { MOODS, PaletteProvider, usePalette } from "./bright-theme";
import { fontFamily } from "./bright-primitives";
import { MotionInsert, LiveBackdrop, cut } from "./motion-primitives";
import { punchScale, tween, ease } from "../../components/effects/motion/grammar";
import { LogWindow, type LogLine } from "./live-primitives";
import shotsFile from "./shots/b103.json";

const B1 = 15;
const B2 = 261;
const B3 = 403;
const B4 = 589;
const B5 = 786;
const END = 964;

const ACCENT = "#C9712E";
const STAGE = "#17120B";
/** The hero-number card is a persistent panel too: it used to lie on top of every headline. */
const SIDEBAR = { x: 920, y: 110, w: 320, h: 500 };
/** Free rectangle beside the panel: everything else is laid out inside it. */
const STAGE_AREA = { x: 0, y: 0, w: 900, h: 720 };

const sec = (frame: number, at: number, fps: number) => (frame - at) / fps;

/** The hero-number card: one figure, one label, changing on every beat boundary. */
const HeroNumber: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const P = usePalette();
  if (frame < B1) return null;

  const stage = frame >= B5 ? 4 : frame >= B4 ? 3 : frame >= B3 ? 2 : frame >= B2 ? 1 : 0;
  const atStart = [B1, B2, B3, B4, B5][stage];
  const value = ["0", "1", "2", "3", "3"][stage];
  const label = [
    "PARTS ADMIN CONTROLS",
    "VOICE — ADMIN SWITCH",
    "TTS — AUTO FALLBACK",
    "COST INPUTS TRACKED",
    "COSTS, ONE CARD PER VIDEO",
  ][stage];
  const tone = stage === 0 ? P.danger : stage === 4 ? P.success : P.accent;
  const punch = punchScale(sec(frame, atStart, fps), 0);

  const { x: X, y: Y, w: W, h: H } = SIDEBAR;

  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1280, height: 720, fontFamily }}>
      <div
        style={{
          position: "absolute",
          left: X,
          top: Y,
          width: W,
          height: H,
          background: "rgba(14,11,7,0.94)",
          border: `2px solid ${tone}`,
          borderRadius: 8,
          boxShadow: "8px 8px 0 rgba(0,0,0,0.5)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <div
          style={{
            fontSize: 208,
            lineHeight: 1,
            fontWeight: 800,
            letterSpacing: -8,
            color: tone,
            fontVariantNumeric: "tabular-nums",
            transform: `scale(${punch})`,
          }}
        >
          {value}
        </div>
        <div
          style={{
            marginTop: 22,
            padding: "0 20px",
            fontSize: 22,
            lineHeight: 1.35,
            fontWeight: 700,
            letterSpacing: 2,
            color: "#D9C9AE",
            textAlign: "center",
          }}
        >
          {label}
        </div>
      </div>
    </div>
  );
};

/**
 * pipelineFlow (b3), funnelAbsorption (b4) and the result log (b5) all leave the
 * canvas mostly empty beside the HeroNumber card — a small labelled card per empty band, restating only that beat's own given
 * text, fills them without inventing facts. Kept clear of the hero card's box.
 */
const FillBand: React.FC<{ from: number; until?: number; box: { x: number; y: number; w: number; h: number }; text: string; sub?: string }> = ({
  from,
  until = Infinity,
  box,
  text,
  sub,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < from || frame >= until) return null;
  const t = tween(sec(frame, from, fps), 0, 0.35, ease.power3Out);
  return (
    <div
      style={{
        position: "absolute",
        left: box.x,
        top: box.y,
        width: box.w,
        height: box.h,
        background: "rgba(14,11,7,0.9)",
        border: `2px solid ${ACCENT}`,
        borderRadius: 6,
        boxShadow: "6px 6px 0 rgba(0,0,0,0.5)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        opacity: t,
        fontFamily,
      }}
    >
      <div style={{ fontSize: 20, fontWeight: 800, color: "#F5EFE4", letterSpacing: 0.4, textAlign: "center" }}>{text}</div>
      {sub && <div style={{ fontSize: 12, fontWeight: 700, color: "#D9C9AE", marginTop: 4, letterSpacing: 1, textAlign: "center" }}>{sub}</div>}
    </div>
  );
};

/** Built from the feature's own parts — no runtime log kept on the VPS for this project. */
const RESULT_LOG: LogLine[] = [
  { t: "01", text: "render start: engine = primary TTS", tone: "muted" },
  { t: "02", text: "ai_time: logged", tone: "accent" },
  { t: "03", text: "voice_generation: logged", tone: "accent" },
  { t: "04", text: "render_minutes: logged", tone: "accent" },
  { t: "05", text: "cost_total: computed per video", tone: "success" },
  { t: "06", text: "admin_card: shows combined total", tone: "success" },
];

const Inner: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: STAGE }}>
      {/* b1 — the problem, over the feature's own page (the only verified URL tonight) */}
      {cut(frame, B1, B2) === 1 && <LiveBackdrop area={STAGE_AREA} file={shotsFile} shot="page" from={B1} hold={B2 - B1} />}
      <MotionInsert area={STAGE_AREA}
        effect="cornerTags"
        from={B1}
        dur={B2 - B1}
        accent={ACCENT}
        plate={0.72}
        data={{
          statement: "Hardcoded voice, no cost visibility",
          tags: ["Change needs a deploy", "No per-video cost"],
        }}
      />

      {/* b2 — the fix: an admin card swaps the voice, no deploy */}
      <MotionInsert area={STAGE_AREA}
        effect="copyCorrection"
        from={B2}
        dur={B3 - B2}
        accent={ACCENT}
        data={{
          wrong: "Voice hardcoded in code",
          right: "Admin switches voice, no deploy",
          label: "Voice settings",
        }}
      />

      {/* b3 — the fallback chain: primary engine -> call fails -> fallback engine */}
      <MotionInsert area={STAGE_AREA}
        effect="pipelineFlow"
        from={B3}
        dur={B4 - B3}
        accent={ACCENT}
        data={{
          steps: ["Primary TTS engine", "Call fails", "Fallback engine"],
          result: "Line still spoken",
          system: "TTS fallback chain",
        }}
      />
      <FillBand from={B3 + 40} until={B4} box={{ x: 40, y: 40, w: 840, h: 70 }} text="TTS fallback chain" />
      <FillBand from={B3 + 55} until={B4} box={{ x: 40, y: 560, w: 840, h: 90 }} text="Line still spoken" />

      {/* b4 — three cost inputs funnel into one tracked number */}
      <MotionInsert area={STAGE_AREA}
        effect="funnelAbsorption"
        zoom={0.85}
        from={B4}
        dur={B5 - B4}
        accent={ACCENT}
        data={{
          inputs: ["AI time", "Voice generation", "Render minutes"],
          result: "One cost number, per video",
        }}
      />
      <FillBand from={B4 + 55} until={B5} box={{ x: 40, y: 580, w: 840, h: 90 }} text="AI time + Voice generation + Render minutes" />

      {/* b5 — the verified result, carried by the log alone; holds to the end, no fade */}
      {frame >= B5 && (
        <LogWindow
          lines={RESULT_LOG}
          title="explain-render"
          from={B5 + 10}
          every={28}
          opacity={1}
          win={{ x: 40, y: 150, w: 840, h: 420 }}
          fontSize={22}
        />
      )}
      {frame >= B5 && (
        <>
          <FillBand
            from={B5 + 20}
            box={{ x: 40, y: 30, w: 840, h: 90 }}
            text="AI time + Voice generation + Render minutes"
            sub="cost_total: computed per video"
          />
          <FillBand
            from={B5 + 35}
            box={{ x: 40, y: 600, w: 840, h: 90 }}
            text="Admin card shows combined total"
            sub="one card, per video"
          />
        </>
      )}

      <HeroNumber />
    </AbsoluteFill>
  );
};

export const FeatureAdminCanSwitchExplainerB103: React.FC = () => (
  <PaletteProvider value={MOODS.sand}>
    <Inner />
  </PaletteProvider>
);
