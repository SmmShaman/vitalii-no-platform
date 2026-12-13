// FeatureParentsCouldntSeeBonusB23 — feature b23 — 1280x720, 924 frames @ 30fps, VOICE-SYNCED.
// archetype 7 hero-number, mood violet. Motion direction v2 (feature-motion skill, 2026-10-07).
//
// A 240px figure owns a top band across the whole frame from beat 1: a "?" standing
// in for the number the parent can't see, resolving into "6" the moment the admin
// dashboard queries Supabase directly. Every beat builds evidence under that figure.
//
// Beat → effect (data only from the feature row, no invented numbers):
// b1 15-190   "unlocked YouTube time, no idea why" — keywordCaption over the feature's
//             own page (backdrop). Hero figure: "?", muted — "Mystery number".
// b2 190-390  "bonus quiz graded behind the scenes, admin page only showed homework" —
//             cornerTags over the features hub (backdrop). Hero figure stays "?".
// b3 390-516  "a report card with the elective quietly left off" (metaphor, drawn — no
//             live recording for a pure analogy): a report card with one row blanked.
// b4 516-717  "admin dashboard queries Supabase directly: a bonus card per child" (drawn
//             — the admin panel isn't a public URL): a LogWindow reveals the query, and
//             the hero figure resolves "?" -> "6" at this exact beat.
// b5 717-924  "unlocks after six correct answers — and now so do I" — copyCorrection,
//             drawn (no backdrop, keeps the ending off the feature page/hub); holds to
//             the end, no fade. Hero figure: "6", violet, label resolved.
//
// Persistent element: the hero-number band (archetype 7), b1 through the end.

import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { MOODS, PaletteProvider, usePalette, cardShadow } from "./bright-theme";
import { fontFamily } from "./bright-primitives";
import { MotionInsert, LiveBackdrop, Arrive, cut } from "./motion-primitives";
import { LogWindow, type ShotsFile } from "./live-primitives";
import { tween, ease, punchScale } from "../../components/effects/motion/grammar";
import shotsFile from "./shots/b23.json";

const B1 = 15;
const B2 = 190;
const B3 = 390;
const B4 = 516;
const B5 = 717;
const END = 924;

const ACCENT = "#8B5CF6";
const STAGE = "#0A1420";
const HERO_BG = "#060B13";

const sec = (frame: number, at: number, fps: number) => (frame - at) / fps;

const HERO: { label: string; tone: "muted" | "danger" | "success" }[] = [];

/** Persistent hero-number band (archetype 7) — owns the top of the frame, b1 through the end. */
const HeroNumber: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const P = usePalette();
  if (frame < B1) return null;

  const resolved = frame >= B4;
  const sc = resolved && frame < B4 + 24 ? punchScale(sec(frame, B4, fps), 0) : 1;
  const labelOp = tween(sec(frame, Math.max(B1, frame >= B4 ? B4 : B1), fps), 0, 0.3, ease.power3Out);

  let label = "Mystery number";
  let tone: "muted" | "danger" | "success" = "muted";
  if (frame >= B5) {
    label = "Unlocks the reward — now visible";
    tone = "success";
  } else if (frame >= B4) {
    label = "Six correct answers";
    tone = "success";
  } else if (frame >= B3) {
    label = "Left off the report card";
    tone = "danger";
  } else if (frame >= B2) {
    label = "Still hidden from the admin page";
    tone = "danger";
  }

  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        width: 1280,
        height: 300,
        background: HERO_BG,
        borderBottom: `2px solid ${P.border}`,
        fontFamily,
      }}
    >
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 10,
          width: 1280,
          textAlign: "center",
          fontSize: 240,
          fontWeight: 900,
          lineHeight: 1,
          color: resolved ? P.accent : "rgba(255,255,255,0.3)",
          transform: `scale(${resolved ? sc : 1})`,
          textShadow: resolved ? `0 0 40px ${P.accent}66` : "none",
        }}
      >
        {resolved ? "6" : "?"}
      </div>
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 254,
          width: 1280,
          textAlign: "center",
          fontSize: 17,
          fontWeight: 800,
          letterSpacing: 1.4,
          opacity: labelOp,
          color: tone === "danger" ? P.danger : tone === "success" ? P.success : P.muted,
        }}
      >
        {label.toUpperCase()}
      </div>
    </div>
  );
};

/** b3 — metaphor, drawn: a report card with the elective quietly left off. */
const ReportCardMetaphor: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const P = usePalette();
  const at = B3 + 10;
  const blankAt = B3 + 60;
  const blankOp = frame >= blankAt ? tween(sec(frame, blankAt, fps), 0, 0.3, ease.power3Out) : 0;
  const rows = ["Math", "Reading", "Science", "Bonus quiz"];

  return (
    <AbsoluteFill style={{ background: STAGE, top: 300 }}>
      {frame >= at && (
        <div
          style={{
            position: "absolute",
            left: 390,
            top: 40,
            width: 500,
            height: 330,
            background: "#fff",
            borderRadius: 10,
            boxShadow: cardShadow,
            padding: 28,
            boxSizing: "border-box",
            opacity: tween(sec(frame, at, fps), 0, 0.3, ease.power3Out),
          }}
        >
          <div style={{ fontSize: 13, fontWeight: 800, letterSpacing: 1.8, color: P.muted }}>REPORT CARD</div>
          {rows.map((r, i) => {
            const isBonus = r === "Bonus quiz";
            return (
              <div
                key={r}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  marginTop: 20,
                  paddingBottom: 10,
                  borderBottom: "1px solid #E7EAF0",
                }}
              >
                <div style={{ fontSize: 16, fontWeight: 700, color: isBonus ? P.danger : P.ink, opacity: isBonus ? 1 - blankOp : 1 }}>
                  {r}
                </div>
                <div style={{ fontSize: 16, fontWeight: 700, color: P.success, opacity: isBonus ? 1 - blankOp : 1 }}>
                  {i === 3 ? "✓" : "✓"}
                </div>
                {isBonus && blankOp > 0.05 && (
                  <div style={{ position: "absolute", left: 28, right: 28, fontSize: 14, fontWeight: 800, color: P.danger, opacity: blankOp }}>
                    — quietly left off —
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
      <div style={{ position: "absolute", left: 420, top: 410, fontSize: 15, fontWeight: 700, color: P.muted }}>
        The elective nobody mentioned.
      </div>
    </AbsoluteFill>
  );
};

/** b4 — drawn: the admin dashboard querying Supabase directly, no public admin panel to record. */
const SupabaseQueryLog: React.FC = () => {
  const frame = useCurrentFrame();
  const P = usePalette();
  // Local coords: this component renders inside an AbsoluteFill shifted `top: 300`
  // (the hero band owns 0-300), so y is measured from THAT origin, not the canvas
  // top — win.y=360 previously pushed the window to global y=660-960, off-canvas,
  // which is what left the large empty gap under the hero number in beat 4.
  const win = { x: 210, y: 56, w: 860, h: 330 };
  return (
    <AbsoluteFill style={{ background: STAGE, top: 300 }}>
      {frame >= B4 + 4 && (
        <div style={{ position: "absolute", left: win.x, top: win.y - 44, fontSize: 15, fontWeight: 800, letterSpacing: 1.6, color: P.muted }}>
          BOYTASKS ADMIN — DIRECT SUPABASE QUERY
        </div>
      )}
      <LogWindow
        title="admin_dashboard.ts"
        from={B4 + 10}
        every={18}
        opacity={1}
        win={win}
        lines={[
          { t: "01", text: "SELECT bonus_quiz WHERE child_id = ...", tone: "accent" },
          { t: "02", text: "child: Oliver -> 6/6 correct -> done", tone: "success" },
          { t: "03", text: "child: Max -> 4/6 correct -> pending", tone: "muted" },
          { t: "04", text: "child: Theo -> 0/6 correct -> pending", tone: "muted" },
          { t: "05", text: "render: one bonus card per child", tone: "accent" },
        ]}
      />
    </AbsoluteFill>
  );
};

const Inner: React.FC = () => {
  const frame = useCurrentFrame();
  const file = shotsFile as ShotsFile;
  return (
    <AbsoluteFill style={{ background: STAGE }}>
      {/* b1 — the problem, over the feature's own page */}
      {cut(frame, B1, B2) === 1 && <LiveBackdrop file={file} shot="page" from={B1} hold={B2 - B1} />}
      <MotionInsert
        effect="keywordCaption"
        from={B1}
        dur={B2 - B1}
        accent={ACCENT}
        data={{ line1: "My kid unlocked YouTube time.", line2: "I had no idea why.", keywords: ["no idea why"] }}
      />

      {/* b2 — hidden behind the admin page, over the features hub */}
      {cut(frame, B2, B3) === 1 && <LiveBackdrop file={file} shot="hub" from={B2} hold={B3 - B2} />}
      <MotionInsert
        effect="cornerTags"
        from={B2}
        dur={B3 - B2}
        accent={ACCENT}
        plate={0.7}
        data={{ statement: "Admin page hid the bonus quiz.", tags: ["Graded in secret", "Homework only shown"] }}
      />

      {/* b3 — metaphor, drawn */}
      {cut(frame, B3, B4) === 1 && <ReportCardMetaphor />}

      {/* b4 — the dashboard querying Supabase directly, drawn (no public admin panel) */}
      {cut(frame, B4, B5) === 1 && <SupabaseQueryLog />}

      {/* b5 — the result, drawn, holds to the end, no fade */}
      <MotionInsert
        effect="copyCorrection"
        from={B5}
        dur={END - B5}
        accent={ACCENT}
        data={{
          wrong: "Hidden from the admin page",
          right: "Six correct answers — visible now",
          label: "Per child, done or pending",
        }}
      />

      <HeroNumber />
    </AbsoluteFill>
  );
};

export const FeatureParentsCouldntSeeBonusB23: React.FC = () => (
  <PaletteProvider value={MOODS.violet}>
    <Inner />
  </PaletteProvider>
);
