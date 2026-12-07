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

      {/* b4 — the mechanism: Telegram in, Listen button lit, drawn */}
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
