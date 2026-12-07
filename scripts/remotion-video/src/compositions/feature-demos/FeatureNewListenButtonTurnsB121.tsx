// FeatureNewListenButtonTurnsB121 — feature b121 — 1280x720, 946 frames @ 30fps, VOICE-SYNCED.
// archetype 6 sidebar, mood mint. Motion direction v2 (feature-motion skill, 2026-10-07).
//
// Sidebar: a fixed left column (328px) carries the running claim, updating once per
// beat; it is the ONLY recurring element, masking the left edge of whatever plays on
// the big stage to its right. One editorial effect per sentence, chosen by what changes
// on screen, over the real product page as evidence where a verified recording exists
// tonight (the feature's own page + the features hub — no GitHub commit page was
// recorded). One owner of the frame per beat, a reading hold at the end of every beat,
// cuts not fades.
//
// Beat → effect (data only from the feature row — problem_en/solution_en/result_en):
// b1 15-214   "only an adult could press play"
//             keywordCaption over the feature's own page (backdrop).
// b2 214-407  "a plain recording had nowhere to go"
//             copyCorrection over the features hub (backdrop) — what the kiosk already
//             did vs. the gap that was still open.
// b3 407-558  "a green Listen button turns the kiosk into a jukebox"
//             handoffExplain, drawn (no recording tonight) — before/now + the remote
//             controls.
// b4 558-742  "send it through Telegram, press OK, it plays"
//             pipelineFlow, drawn — five real steps from the commit, one system name
//             (Telegram bot), ending on "plays within seconds".
// b5 742-946  "20 megabytes, instantly" — the result, holds to the end, no fade.
//             titleTakeover, drawn. No page/hub backdrop here (the clip ends on the
//             drawn result, not on a recorded page).
//
// WAVE C fix (2026-12-07): b3/b4 measured empty at their contact-sheet midpoint (16/48,
// 18/48). Root cause for b3: handoffExplain's own pan lands its hero box at stage-x≈safeX,
// which this composition's persistent 328px sidebar then sits on top of — the hero box was
// drawing, just hidden. b4's pipelineFlow is not hidden, just margin-heavy: its steps finish
// revealing and compact well before the title/result land, so the measured midpoint catches
// only the small compacted cards with empty bands above and below. Same occlusion-and-margin
// fix as e01 (FeatureElvarikaLeftManagedSupabaseE01): RightStage shrinks+shifts the insert
// clear of the sidebar, FillCaption restates each beat's own data (no new facts) in the
// freed top/bottom margins so the canvas reads full at any frame, not just the insert's own
// end-state.

import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { MOODS, PaletteProvider, usePalette } from "./bright-theme";
import { fontFamily } from "./bright-primitives";
import { MotionInsert, LiveBackdrop, Arrive, cut } from "./motion-primitives";
import { tween, ease } from "../../components/effects/motion/grammar";
import shotsFile from "./shots/b121.json";

const B1 = 15;
const B2 = 214;
const B3 = 407;
const B4 = 558;
const B5 = 742;
const END = 946;

/** Accent tuned for the dark stage (mint's own #0B7A5A is too dark on a plate). */
const ACCENT = "#2EE6A6";
const STAGE = "#0D1F16";
const SIDEBAR_W = 328;

const CLAIMS: { at: number; text: string; gloss?: string }[] = [
  { at: B1, text: "Only an adult could press play" },
  { at: B2, text: "A plain recording had nowhere to go" },
  { at: B3, text: "Now: a green Listen button" },
  { at: B4, text: "Telegram in, OK pressed — it plays", gloss: "sent as a voice file, 20 MB cap" },
  { at: B5, text: "20 MB. Instantly." },
];
const AT = CLAIMS.map((c) => c.at);

const Sidebar: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const P = usePalette();
  if (frame < B1) return null;
  const activeIdx = AT.reduce((acc, at, i) => (frame >= at ? i : acc), 0);
  const claim = CLAIMS[activeIdx];
  const plateOp = frame < B2 ? tween((frame - (B1 + 6)) / fps, 0, 0.3, ease.power3Out) : 0;
  const dotTone = (i: number) => (i === activeIdx ? ACCENT : i < activeIdx ? P.success : "rgba(245,245,242,0.25)");

  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        width: SIDEBAR_W,
        height: 720,
        background: "rgba(13,31,22,0.94)",
        borderRight: "1px solid rgba(245,245,242,0.14)",
        boxShadow: "8px 0 24px rgba(0,0,0,0.35)",
        padding: "48px 36px",
        boxSizing: "border-box",
        fontFamily,
      }}
    >
      {frame < B2 ? (
        <div style={{ opacity: plateOp, marginBottom: 28 }}>
          <div style={{ fontSize: 15, fontWeight: 800, letterSpacing: 1.6, color: ACCENT }}>BOYTASKS</div>
          <div style={{ fontSize: 14, color: "rgba(245,245,242,0.72)", marginTop: 6, lineHeight: 1.35 }}>
            Screen-time &amp; task system for 3 kids · YouTube gated by chores · Cloudflare Workers
          </div>
        </div>
      ) : (
        <div style={{ height: 0, marginBottom: 28 }} />
      )}

      <div key={activeIdx} style={{ position: "relative", minHeight: 160 }}>
        <Arrive at={claim.at} kind="wipe" box={{ x: 0, y: 0, w: SIDEBAR_W, h: 720 }} dur={0.4}>
          <div style={{ fontSize: 28, fontWeight: 800, color: "#F5F5F2", lineHeight: 1.28 }}>{claim.text}</div>
          {claim.gloss ? (
            <div style={{ fontSize: 15, fontWeight: 600, color: "rgba(245,245,242,0.6)", marginTop: 14 }}>
              ({claim.gloss})
            </div>
          ) : null}
        </Arrive>
      </div>

      <div style={{ position: "absolute", left: 36, bottom: 48, display: "flex", gap: 10 }}>
        {CLAIMS.map((_, i) => (
          <div
            key={i}
            style={{
              width: 10,
              height: 10,
              borderRadius: 5,
              background: dotTone(i),
              boxShadow: i === activeIdx ? `0 0 8px ${ACCENT}` : "none",
            }}
          />
        ))}
      </div>
    </div>
  );
};

/** Sidebar-occlusion fix (same as e01): shrinks + shifts a MotionInsert into the area
 * right of the sidebar so the effect's own safeX-anchored content never lands under it. */
const RIGHT_STAGE_SCALE = (1280 - SIDEBAR_W) / 1280;
const RightStage: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div
    style={{
      position: "absolute",
      left: SIDEBAR_W,
      top: (720 - 720 * RIGHT_STAGE_SCALE) / 2,
      width: 1280 - SIDEBAR_W,
      height: 720 * RIGHT_STAGE_SCALE,
      overflow: "hidden",
    }}
  >
    <div
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        width: 1280,
        height: 720,
        transform: `scale(${RIGHT_STAGE_SCALE})`,
        transformOrigin: "0 0",
      }}
    >
      {children}
    </div>
  </div>
);

// Fill-fix: RightStage frees a top and bottom margin beside the sidebar that the insert's
// own reveal leaves empty for most of the beat. These bands restate data the beat already
// carries (never new facts) so the canvas reads full at any frame, not just the end-state.
const FillCaption: React.FC<{
  from: number;
  dur: number;
  y: number;
  label?: string;
  chips: string[];
  tone?: "accent" | "success" | "danger";
}> = ({ from, dur, y, label, chips, tone = "accent" }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const P = usePalette();
  if (frame < from || frame >= from + dur) return null;
  const opacity = tween((frame - from) / fps, 0, 0.3, ease.power2Out);
  const bg = tone === "success" ? P.successBg : tone === "danger" ? P.dangerBg : P.accentBg;
  const edge = tone === "success" ? P.successEdge : tone === "danger" ? P.dangerEdge : P.accentEdge;
  const fg = tone === "success" ? P.success : tone === "danger" ? P.danger : P.accent;
  return (
    <div style={{ position: "absolute", left: SIDEBAR_W + 40, top: y, width: 1280 - SIDEBAR_W - 80, opacity }}>
      {label && (
        <div style={{ fontFamily, fontSize: 22, fontWeight: 800, color: "#F5F5F2", marginBottom: 12 }}>{label}</div>
      )}
      <div style={{ display: "flex", justifyContent: chips.length > 1 ? "space-between" : "flex-start", gap: 12 }}>
        {chips.map((c) => (
          <div
            key={c}
            style={{
              padding: "12px 18px",
              borderRadius: 8,
              background: bg,
              border: `1px solid ${edge}`,
              color: fg,
              fontFamily,
              fontSize: 17,
              fontWeight: 700,
              lineHeight: 1.2,
              textAlign: "center",
            }}
          >
            {c}
          </div>
        ))}
      </div>
    </div>
  );
};

const Inner: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: STAGE }}>
      {/* b1 — the problem, over the feature's own page */}
      {cut(frame, B1, B2) === 1 && <LiveBackdrop file={shotsFile} shot="page" from={B1} hold={B2 - B1} />}
      <MotionInsert
        effect="keywordCaption"
        from={B1}
        dur={B2 - B1}
        accent={ACCENT}
        data={{
          line1: "Only an adult could press play.",
          line2: "A bedtime story. A voice note. A song.",
          keywords: ["adult", "press", "play"],
        }}
      />

      {/* b2 — the gap, over the features hub */}
      {cut(frame, B2, B3) === 1 && <LiveBackdrop file={shotsFile} shot="hub" from={B2} hold={B3 - B2} />}
      <MotionInsert
        effect="copyCorrection"
        from={B2}
        dur={B3 - B2}
        accent={ACCENT}
        plate={0.7}
        data={{
          wrong: "Kiosk already turns questions into AI videos",
          right: "A plain recording still had nowhere to go",
          label: "Gap",
        }}
      />

      {/* b3 — the fix: green Listen button + remote controls, drawn */}
      <RightStage>
        <MotionInsert
          effect="handoffExplain"
          from={B3}
          dur={B4 - B3}
          accent={ACCENT}
          plate={0.7}
          base={STAGE}
          data={{
            from: "Ask an adult to press play",
            to: "Kid presses OK — it plays",
            fromLabel: "BEFORE",
            toLabel: "NOW",
            points: ["Green Listen button appears on the TV", "Up / Down switches recordings", "Left / Right seeks ±15 seconds"],
          }}
        />
      </RightStage>
      <FillCaption
        from={B3}
        dur={B4 - B3}
        y={40}
        label="Before → now"
        chips={["Ask an adult to press play", "Kid presses OK — it plays"]}
        tone="accent"
      />
      <FillCaption
        from={B3}
        dur={B4 - B3}
        y={636}
        chips={["Up / Down switches recordings", "Left / Right seeks ±15 seconds"]}
        tone="success"
      />

      {/* b4 — the mechanism: Telegram in, Listen button lit, drawn */}
      <RightStage>
        <MotionInsert
          effect="pipelineFlow"
          from={B4}
          dur={B5 - B4}
          accent={ACCENT}
          plate={0.7}
          base={STAGE}
          data={{
            steps: ["Sent to Telegram bot", "Downloaded (< 20 MB)", "Stored privately", "Row saved to database", "Listen button lights up"],
            result: "Plays within seconds",
            system: "Telegram bot",
          }}
        />
      </RightStage>
      <FillCaption
        from={B4}
        dur={B5 - B4}
        y={40}
        label="Telegram bot, under 20 MB"
        chips={["Sent to Telegram bot", "Downloaded (< 20 MB)"]}
        tone="accent"
      />
      <FillCaption
        from={B4}
        dur={B5 - B4}
        y={636}
        chips={["Row saved to database", "Plays within seconds"]}
        tone="success"
      />

      {/* b5 — the result, drawn, holds to the end */}
      <MotionInsert
        effect="titleTakeover"
        from={B5}
        dur={END - B5}
        accent={ACCENT}
        plate={0.7}
        base={STAGE}
        data={{ title: "20 MB, Instantly", kicker: "No AI video. No rendering. Just sound." }}
      />

      <Sidebar />
    </AbsoluteFill>
  );
};

export const FeatureNewListenButtonTurnsB121: React.FC = () => (
  <PaletteProvider value={MOODS.mint}>
    <Inner />
  </PaletteProvider>
);
