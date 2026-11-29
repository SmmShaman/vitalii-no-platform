// FeatureForgotClockOutFixB115 — feature b115 — 1280x720, 958 frames @ 30fps, VOICE-SYNCED.
// archetype 1 timeline, mood sand. Motion direction v2 (feature-motion skill, 2026-10-07).
//
// b1 (15-214): live page + funnelAbsorption — a dead/forgotten phone, either way the
//   clock-out time comes out wrong. Product plate names Boytasks.
// b2 (214-447): timeline stamps "needs a laptop" — cornerTags — the old fix needed a
//   laptop, the TV was read-only.
// b3 (447-614): timeline stamps "TV remote edit" — handoffExplain — now the TV remote
//   edits the end time directly.
// b4 (614-747): timeline stamps "one-tap revert" — pipelineFlow — one more tap reverts to
//   the original GPS time.
// b5 (747-958): timeline stamps "tests pass" — ratioBars + LogWindow — 5 new tests, 62
//   days of lookback. Holds at full brightness to the final frame, no live page, no hub.
//
// Persistent archetype element: TimelineRibbon — a horizontal time band stretching the
// full width of the frame, five stamps landing left→right as each beat lands (phone dies
// → needs a laptop → TV remote edit → one-tap revert → tests pass). It is on screen from
// b1 to the final frame — the longest-lived, widest-reaching shape in the clip — with a
// small "WORK REPORT" headline bottom-left, never centered. Each MotionInsert effect
// paints its own content (plate=0, no base) above the band.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { MOODS, PaletteProvider, usePalette } from "./bright-theme";
import { fontFamily } from "./bright-primitives";
import { MotionInsert, LiveBackdrop, Arrive, cut } from "./motion-primitives";
import { LogWindow } from "./live-primitives";
import { punchScale } from "../../components/effects/motion/grammar";
import shotsFile from "./shots/b115.json";

const B1 = 15;
const B2 = 214;
const B3 = 447;
const B4 = 614;
const B5 = 747;
const END = 958;

const ACCENT = "#B4531F"; // sand accent

const sec = (frame: number, at: number, fps: number) => (frame - at) / fps;

// Timeline geometry (1280×720, full width, below the effects' safe area at y<580).
const LT = { x: 40, y: 592, w: 1200, h: 122 };
const LINE_Y = LT.y + 70;
const TRACK_X0 = 300;
const TRACK_X1 = 1190;
const STARTS = [B1, B2, B3, B4, B5];
const EVENTS = ["Phone dies", "Needs a laptop", "TV remote edit", "One-tap revert", "Tests pass"];
const stampX = (i: number) => TRACK_X0 + (i * (TRACK_X1 - TRACK_X0)) / (EVENTS.length - 1);

const ProductNamePlate: React.FC = () => {
  const P = usePalette();
  return (
    <Arrive at={B1 + 4} kind="wipe" box={{ x: 40, y: 40, w: 420, h: 56 }} dur={0.4}>
      <div
        style={{
          position: "absolute",
          left: 40,
          top: 40,
          width: 420,
          height: 56,
          borderRadius: 12,
          background: P.card,
          border: `2px solid ${P.accentEdge}`,
          display: "flex",
          alignItems: "center",
          padding: "0 18px",
          fontFamily,
          fontSize: 20,
          fontWeight: 700,
          color: P.ink,
        }}
      >
        Boytasks — edit a shift's end time from the TV
      </div>
    </Arrive>
  );
};

/** Archetype 1 — a horizontal time band across the full width, stamps land left→right. */
const TimelineRibbon: React.FC = () => {
  const frame = useCurrentFrame();
  const P = usePalette();
  if (frame < B1) return null;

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
            borderRadius: 18,
            border: `2px solid ${P.border}`,
            boxShadow: "0 18px 36px rgba(0,0,0,0.16)",
          }}
        />
        <div style={{ position: "absolute", left: LT.x + 24, top: LT.y + 18, width: 240 }}>
          <div style={{ fontSize: 13, fontWeight: 800, letterSpacing: 2.4, color: P.accent }}>WORK REPORT</div>
          <div style={{ fontSize: 16, fontWeight: 700, color: P.ink, marginTop: 4, lineHeight: 1.2 }}>
            Clock-out
            <br />
            fix timeline
          </div>
        </div>
        <div
          style={{
            position: "absolute",
            left: TRACK_X0 - 10,
            top: LINE_Y - 1,
            width: TRACK_X1 - TRACK_X0 + 20,
            height: 3,
            background: P.border,
          }}
        />
      </Arrive>

      {EVENTS.map((label, i) => {
        const x = stampX(i);
        const landAt = STARTS[i] + 4;
        const landed = frame >= landAt;
        const isLast = i === EVENTS.length - 1;
        const tone = !landed ? P.muted : isLast ? P.success : P.accent;
        return (
          <Arrive key={label} at={landAt} kind="punch" box={{ x: x - 50, y: LINE_Y - 16, w: 100, h: 32 }} dur={0.3}>
            <div style={{ position: "absolute", left: x - 50, top: LT.y + 20, width: 100, textAlign: "center" }}>
              <div
                style={{
                  width: 22,
                  height: 22,
                  borderRadius: 11,
                  margin: "0 auto",
                  background: landed ? tone : "transparent",
                  border: `3px solid ${tone}`,
                  position: "absolute",
                  left: 39,
                  top: LINE_Y - LT.y - 29,
                  transform: landed ? `scale(${punchScale(sec(frame, landAt, 30), 0)})` : "scale(1)",
                }}
              />
              <div
                style={{
                  position: "absolute",
                  top: LINE_Y - LT.y + 4,
                  left: 0,
                  width: 100,
                  fontSize: 13,
                  fontWeight: 700,
                  color: landed ? P.ink : P.muted,
                }}
              >
                {label}
              </div>
            </div>
          </Arrive>
        );
      })}
    </div>
  );
};

const Inner: React.FC = () => {
  const frame = useCurrentFrame();
  const P = usePalette();

  return (
    <AbsoluteFill style={{ background: `linear-gradient(135deg, ${P.bgTop}, ${P.bgBottom})` }}>
      {cut(frame, B1, B2) === 1 && <LiveBackdrop file={shotsFile} shot="page" from={B1} hold={B2 - B1} />}
      <MotionInsert
        effect="funnelAbsorption"
        from={B1}
        dur={B2 - B1}
        accent={ACCENT}
        data={{ inputs: ["Phone dies mid-shift", "Forgotten in a bag"], result: "Clock-out time comes out wrong" }}
      />
      {cut(frame, B1, B2) === 1 && <ProductNamePlate />}

      <TimelineRibbon />

      <MotionInsert
        effect="cornerTags"
        from={B2}
        dur={B3 - B2}
        accent={ACCENT}
        plate={0}
        data={{ statement: "No way to fix it from the couch", tags: ["Needs a laptop", "Admin panel login", "TV was read-only"] }}
      />

      <MotionInsert
        effect="handoffExplain"
        from={B3}
        dur={B4 - B3}
        accent={ACCENT}
        plate={0}
        data={{
          from: "Laptop + admin login",
          to: "TV remote, direct edit",
          points: ["No login needed", "No laptop needed", "Edits the end time directly"],
        }}
      />

      <MotionInsert
        effect="pipelineFlow"
        from={B4}
        dur={B5 - B4}
        accent={ACCENT}
        plate={0}
        data={{ steps: ["Edit end time", "Tap once more", "Revert to original GPS time"], result: "Always recoverable", system: "One-click undo" }}
      />

      <MotionInsert
        effect="ratioBars"
        from={B5}
        dur={END - B5}
        accent={ACCENT}
        plate={0}
        data={{ a: { label: "New tests", value: 5 }, b: { label: "Days checked back", value: 62 } }}
      />

      {frame >= B5 + 20 && (
        <LogWindow
          title="work-report"
          from={B5 + 20}
          every={16}
          opacity={1}
          win={{ x: 160, y: 400, w: 620, h: 150 }}
          fontSize={18}
          lines={[
            { t: "01", text: "edit_requires_login: false", tone: "success" },
            { t: "02", text: "laptop_required: false", tone: "success" },
            { t: "03", text: "tests_added: 5", tone: "accent" },
            { t: "04", text: "lookback_days: 62", tone: "ink" },
          ]}
        />
      )}
    </AbsoluteFill>
  );
};

export const FeatureForgotClockOutFixB115: React.FC = () => (
  <PaletteProvider value={MOODS.sand}>
    <Inner />
  </PaletteProvider>
);
