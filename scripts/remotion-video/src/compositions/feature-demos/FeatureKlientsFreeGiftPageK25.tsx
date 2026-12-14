// FeatureKlientsFreeGiftPageK25 — feature k25 — 1280x720, 891 frames @ 30fps, VOICE-SYNCED.
// archetype 2 zoom-in, mood dawn. Motion direction v2 (feature-motion skill, 2026-10-07).
//
// Zoom-in: one continuous recording of the feature's own page (shots/k25.json, 645
// frames covering b1-b4), with ONE camera that keeps pushing in — wide at b1, tight on
// the chat widget by b4 — while the text overlays stay unscaled on top so nothing is
// ever cropped. b5 has no video (gate 2): it cuts to the payoff, drawn.
//
// This feature's own commits genuinely prove these beats (unlike other features tonight
// where the given commits belonged elsewhere) — cabinet.mjs/chat.mjs/chatlang.mjs/
// chatlog.mjs/gen/chat.mjs/gen/prompts/chat-samtale.md are the real k25 files. No GitHub
// URL is on tonight's verified list, so the commits are named in the drawn mechanism
// (b3) rather than recorded as a diff.
//
// Beat → effect:
// b1  15-142  "Every free campaign page I sent out just sat there, silent."
//             cornerTags over the page, camera wide (scale 1.0).
// b2 151-305  "Price, gift details, how to download — only email, and a wait."
//             hubRouting (3 named questions -> one mailbox), camera easing in (~1.08-1.2).
// b3 314-425  "Now Claude runs a live chat right inside that same page."
//             handoffExplain, named with the real files (90bafed/b279809 — no GitHub
//             recording tonight). The recorded mouse click lands here (local frame 300).
// b4 434-660  "It answers from the firm's own facts... and gives a clear no, never a
//             made-up discount." featureMatrix, 2 behaviours compared, camera at its
//             tightest (scale 1.6) on the chat panel.
// b5 669-846  "I only get a Telegram ping when a visitor actually needs me, once every
//             fifteen minutes at most." Drawn — LogWindow plays chat.mjs answering
//             without a ping, then chatlog.mjs's real 15-minute throttle firing. Holds
//             to 891, no fade.
//
// Persistent element: the single continuous camera push (b1-b4) is the archetype itself —
// it is the one thing that is always moving, never resets, and is what makes this clip
// read as "zoom-in" on a single frame grab.

import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { MOODS, PaletteProvider, usePalette } from "./bright-theme";
import { fontFamily, seg } from "./bright-primitives";
import { MotionInsert, Arrive } from "./motion-primitives";
import { LiveWindow, LogWindow, type LogLine } from "./live-primitives";
import { tween, ease } from "../../components/effects/motion/grammar";
import shotsFile from "./shots/k25.json";

const B1 = 15;
const B2 = 151;
const B3 = 314;
const B4 = 434;
const B4_END = 660;
const B5 = 669;
const END = 891;

const ACCENT = "#2563EB"; // dawn's own accent.
const WIN = { x: 50, y: 60, w: 1180, h: 600 };

const sec = (frame: number, at: number, fps: number) => (frame - at) / fps;

/** The one camera move the whole clip rides: wide at b1, tight on the chat panel by b4. */
const ZoomStage: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const frame = useCurrentFrame();
  const scale = interpolate(frame, [B1, B2, B3, B4, B4_END], [1.0, 1.08, 1.2, 1.4, 1.6], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const ox = interpolate(frame, [B1, B2, B3, B4, B4_END], [0.5, 0.56, 0.64, 0.68, 0.7], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const oy = interpolate(frame, [B1, B2, B3, B4, B4_END], [0.5, 0.48, 0.45, 0.42, 0.4], {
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

const Inner: React.FC = () => {
  const frame = useCurrentFrame();
  const P = usePalette();

  const liveOp = seg(frame, B1, B1 + 16) * (1 - seg(frame, B4_END - 16, B4_END));

  const logLines: LogLine[] = [
    { t: "visitor", text: 'asks: "how do I download the files?"', tone: "muted" },
    { t: "chat.mjs", text: "answered from the gift's facts — no ping", tone: "success" },
    { t: "visitor", text: 'asks: "can you lower the price?"', tone: "muted" },
    { t: "chat.mjs", text: "needs a human → handoff flagged", tone: "accent" },
    { t: "throttle", text: "last ping 6 min ago — waiting", tone: "muted" },
    { t: "telegram", text: "ping sent — 15 min cooldown starts", tone: "success" },
  ];

  const captionAt = B5 + 150;
  const captionPop = tween(sec(frame, captionAt, 30), 0, 0.3, ease.power3Out);

  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, ${P.bgTop}, ${P.bgBottom})` }}>
      {frame < B4_END && (
        <ZoomStage>
          <LiveWindow
            file={shotsFile}
            shot="page"
            title="vitalii.no — Klient feature: free gift page"
            from={B1}
            hold={B4_END - B1}
            zoom={() => 1}
            focus={{ x: 0.5, y: 0.4 }}
            opacity={liveOp}
            win={WIN}
          />
        </ZoomStage>
      )}

      <MotionInsert
        effect="cornerTags"
        from={B1}
        dur={B2 - B1}
        accent={ACCENT}
        plate={0.72}
        data={{
          statement: "Sent, then silent",
          tags: ["No live chat", "No answers", "Just sat there"],
        }}
      />

      <MotionInsert
        effect="hubRouting"
        from={B2}
        dur={B3 - B2}
        accent={ACCENT}
        plate={0.7}
        data={{
          inputs: ["Price", "Gift details", "How to download"],
          hub: "Email only",
          output: "Then a wait",
        }}
      />
      {frame >= B2 + 15 && frame < B3 && (
        <Arrive at={B2 + 15} kind="wipe" box={{ x: 300, y: 40, w: 680, h: 64 }}>
          <div
            style={{
              position: "absolute",
              left: 300,
              top: 40,
              width: 680,
              height: 64,
              boxSizing: "border-box",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              background: "rgba(255,255,255,0.95)",
              border: `1px solid ${ACCENT}`,
              borderRadius: 10,
              fontFamily,
              fontSize: 22,
              fontWeight: 800,
              color: "#111827",
              textAlign: "center",
            }}
          >
            Then a wait
          </div>
        </Arrive>
      )}

      <MotionInsert
        effect="handoffExplain"
        from={B3}
        dur={B4 - B3}
        accent={ACCENT}
        plate={0.72}
        data={{
          from: "Only email, then a wait",
          to: "Claude chats live, on the page",
          fromLabel: "BEFORE",
          toLabel: "NOW",
          points: ["cabinet.mjs opens the chat widget", "chat.mjs runs the conversation with Claude"],
        }}
      />
      {frame >= B3 && frame < B4 && (
        <div
          style={{
            position: "absolute",
            left: 40,
            top: 40,
            fontFamily,
            fontSize: 13,
            fontWeight: 700,
            color: P.muted,
            background: P.chipBg,
            border: `1px solid ${P.border}`,
            borderRadius: 999,
            padding: "6px 14px",
            opacity: seg(frame, B3 + 6, B3 + 22),
          }}
        >
          Claude — the AI model that writes the replies
        </div>
      )}
      {frame >= B3 + 10 && frame < B3 + 70 && (
        <>
          <Arrive at={B3 + 10} kind="wipe" box={{ x: 560, y: 220, w: 620, h: 90 }}>
            <div
              style={{
                position: "absolute",
                left: 560,
                top: 220,
                width: 620,
                height: 90,
                boxSizing: "border-box",
                display: "flex",
                alignItems: "center",
                padding: "0 24px",
                background: "rgba(255,255,255,0.95)",
                border: `1px solid ${ACCENT}`,
                borderRadius: 10,
                fontFamily,
                fontSize: 20,
                fontWeight: 700,
                color: "#111827",
              }}
            >
              cabinet.mjs opens the chat widget
            </div>
          </Arrive>
          <Arrive at={B3 + 20} kind="wipe" box={{ x: 560, y: 330, w: 620, h: 90 }}>
            <div
              style={{
                position: "absolute",
                left: 560,
                top: 330,
                width: 620,
                height: 90,
                boxSizing: "border-box",
                display: "flex",
                alignItems: "center",
                padding: "0 24px",
                background: "rgba(255,255,255,0.95)",
                border: `1px solid ${ACCENT}`,
                borderRadius: 10,
                fontFamily,
                fontSize: 20,
                fontWeight: 700,
                color: "#111827",
              }}
            >
              chat.mjs runs the conversation with Claude
            </div>
          </Arrive>
        </>
      )}

      <MotionInsert
        effect="featureMatrix"
        from={B4}
        dur={B4_END - B4}
        accent={ACCENT}
        plate={0.7}
        data={{
          options: ["Generic bot", "Klient chat"],
          rows: [
            { label: "Knows the gift's exact facts", values: [false, true] },
            { label: "Invents a discount", values: [true, false] },
          ],
        }}
      />

      {/* b5 — the result: no video (gate 2), drawn — the throttle holds to the end */}
      {frame >= B5 && (
        <LogWindow
          lines={logLines}
          title="runner — chat worker"
          from={B5 + 20}
          every={14}
          opacity={seg(frame, B5, B5 + 16)}
          win={WIN}
        />
      )}
      {frame >= captionAt && (
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 60,
            width: 1280,
            textAlign: "center",
            fontFamily,
            transform: `scale(${captionPop})`,
          }}
        >
          <div style={{ fontSize: 30, fontWeight: 800, color: P.ink }}>One ping per visitor, at most every 15 minutes</div>
        </div>
      )}
    </AbsoluteFill>
  );
};

export const FeatureKlientsFreeGiftPageK25: React.FC = () => (
  <PaletteProvider value={MOODS.dawn}>
    <Inner />
  </PaletteProvider>
);
