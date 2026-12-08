// FeatureKlientGivesEveryFirmK11 — feature k11 — 1280x720, 959 frames @ 30fps, VOICE-SYNCED.
// archetype 5 ledger, mood dawn. Motion direction v2 (feature-motion skill, 2026-10-07).
//
// A persistent receipt-style ledger (archetype 5) tracks three real delivery facts —
// Delivery, Reaction, Alert — each row flipping from active/pending to done as its own
// beat lands, closing on a volume total (reactions/hour, taps/hour). One editorial effect
// per voice beat behind it, chosen by what changes on screen; cuts not fades; a reading
// hold at the end.
//
// Only one of this feature's three commits says what any beat says: 5b0187c adds
// notify.mjs (reactions + notifications) — shown via the clip's one tech caption in b4,
// never as a live GitHub recording (GitHub is not among tonight's verified URLs). 029b76a
// (campaign videos in the cabinet) and 90b459b (campaign-v1 analysis) match neither beat
// and are not shown.
//
// Beat -> effect (data only from the feature row, solution_en):
// b1 15-274   "free sample images went out as plain attachments — no way to see
//             the campaign, no button to say not now, no sign anyone opened it"
//             titleTakeover over the feature's own page (backdrop): the old,
//             blind way of sending.
// b2 274-434  "now each firm gets its own private page, like a mailbox only
//             they can unlock"
//             handoffExplain, dark stage: plain attachment -> private firm
//             page; ledger row "Delivery" flips to done.
// b3 434-630  "they watch, download, or react in one tap: liked, not now, or
//             want the video"
//             cardCounter, dark stage: the three tap choices, each one real
//             action; ledger row "Reaction" = active, then done.
// b4 630-738  "every tap pings the owner on Telegram, instantly"
//             hubRouting, dark stage: the three taps funnel into one hub,
//             the owner's Telegram, with an instant ping; ledger row "Alert"
//             = active, then done. The clip's one tech caption names
//             notify.mjs here, the only commit that matches this sentence.
// b5 738-959  "up to twenty reactions and sixty taps an hour — each one
//             reaching the owner the moment it happens"
//             no catalog effect — the ledger's VOLUME total resolves, and a
//             LogWindow (no runtime log kept on the VPS for this product, so
//             the lines are built from the feature's own numbers) carries
//             the result, holding at full brightness to the end.
//
// Persistent element: the ledger (archetype 5), b1 through b5, always on top.

import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { MOODS, PaletteProvider, usePalette } from "./bright-theme";
import { fontFamily } from "./bright-primitives";
import { MotionInsert, LiveBackdrop, cut } from "./motion-primitives";
import { punchScale, tween, ease } from "../../components/effects/motion/grammar";
import { LogWindow, type LogLine } from "./live-primitives";
import shotsFile from "./shots/k11.json";

const B1 = 15;
const B2 = 274;
const B3 = 434;
const B4 = 630;
const B5 = 738;
const END = 959;

/** dawn's own accent (#2563EB) still reads clearly on the dark MotionInsert plate, but a
 * touch brighter keeps the ledger punches and the hub effect consistent in tone. */
const ACCENT = "#5B8DFF";
const STAGE = "#0B1220";

const sec = (frame: number, at: number, fps: number) => (frame - at) / fps;

type RowState = "pending" | "active" | "done";

/** One receipt line: label, dotted leader, value. */
const LedgerRow: React.FC<{ y: number; label: string; value: string; state: RowState; punch: number }> = ({
  y,
  label,
  value,
  state,
  punch,
}) => {
  const P = usePalette();
  const color = state === "done" ? P.success : state === "active" ? P.accent : P.muted;
  const text = state === "pending" ? "—" : state === "active" ? "…" : value;
  return (
    <div style={{ position: "absolute", left: 28, top: y, width: 324, display: "flex", alignItems: "baseline", gap: 8 }}>
      <span style={{ fontSize: 17, fontWeight: 700, color: P.ink, whiteSpace: "nowrap" }}>{label}</span>
      <span style={{ flex: 1, borderBottom: `2px dotted ${P.border}`, marginBottom: 4 }} />
      <span
        style={{
          fontSize: 15,
          fontWeight: 800,
          letterSpacing: 0.6,
          color,
          transform: `scale(${punch})`,
          whiteSpace: "nowrap",
        }}
      >
        {text}
      </span>
    </div>
  );
};

/** The ledger: archetype 5, persistent for the whole clip, always on top. */
const Ledger: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const P = usePalette();
  if (frame < B1) return null;

  const deliveryState: RowState = frame < B2 ? "active" : "done";
  const reactionState: RowState = frame < B3 ? "pending" : frame < B4 ? "active" : "done";
  const alertState: RowState = frame < B4 ? "pending" : frame < B5 ? "active" : "done";
  const volumeState: RowState = frame < B5 ? "pending" : "done";

  const punchAt = (at: number) => punchScale(sec(frame, at, fps), 0);

  const X = 860;
  const Y = 60;
  const W = 380;
  const H = 440;

  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1280, height: 720, fontFamily }}>
      <div
        style={{
          position: "absolute",
          left: X,
          top: Y,
          width: W,
          height: H,
          background: "rgba(255,255,255,0.97)",
          border: `2px solid ${P.border}`,
          borderRadius: 10,
          boxShadow: "10px 10px 0 rgba(0,0,0,0.35)",
          padding: "26px 28px",
          boxSizing: "border-box",
        }}
      >
        <div style={{ fontSize: 13, fontWeight: 800, letterSpacing: 2.2, color: P.accent }}>FIRM INBOX</div>
        <div style={{ fontSize: 12, fontWeight: 700, color: P.muted, marginTop: 4 }}>Klient · private page per firm</div>

        <LedgerRow y={76} label="Delivery" value="PRIVATE PAGE" state={deliveryState} punch={punchAt(B2)} />
        <LedgerRow y={114} label="Reaction" value="LOGGED" state={reactionState} punch={punchAt(B4)} />
        <LedgerRow y={152} label="Alert" value="SENT" state={alertState} punch={punchAt(B5)} />

        <div style={{ position: "absolute", left: 28, top: 200, width: 324, borderTop: `2px solid ${P.border}` }} />

        <div style={{ position: "absolute", left: 28, top: 222, width: 324 }}>
          <div style={{ fontSize: 14, fontWeight: 800, letterSpacing: 1.2, color: P.ink }}>VOLUME / HOUR</div>
          <div
            style={{
              fontSize: 34,
              fontWeight: 800,
              color: volumeState === "done" ? P.success : P.muted,
              marginTop: 8,
              transform: `scale(${punchAt(B5)})`,
            }}
          >
            {volumeState === "done" ? "≤20 REACT" : "— REACT"}
          </div>
          <div
            style={{
              fontSize: 34,
              fontWeight: 800,
              color: volumeState === "done" ? P.success : P.muted,
              marginTop: 4,
              transform: `scale(${punchAt(B5)})`,
            }}
          >
            {volumeState === "done" ? "≤60 TAPS" : "— TAPS"}
          </div>
        </div>
      </div>
    </div>
  );
};

/** Plate naming the product, shown only in b1 (owner rule: name the product in beat 1). */
const ProductPlate: React.FC = () => {
  const frame = useCurrentFrame();
  if (frame < B1 || frame >= B2) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: 40,
        bottom: 32,
        width: 700,
        background: "rgba(5,6,10,0.92)",
        border: "1px solid rgba(255,255,255,0.32)",
        borderRadius: 8,
        padding: "12px 18px",
        boxShadow: "6px 6px 0 rgba(0,0,0,0.4)",
        fontFamily,
      }}
    >
      <div style={{ fontSize: 12, fontWeight: 800, letterSpacing: 2.2, color: "#8FB4FF" }}>KLIENT</div>
      <div style={{ fontSize: 16, fontWeight: 800, color: "#fff", lineHeight: 1.4, marginTop: 4 }}>
        A map CRM for finding and reaching local businesses in six Innlandet towns.
      </div>
    </div>
  );
};

/** b4 only: the one tech-credibility caption in the whole clip. */
const TechCaption: React.FC = () => {
  const frame = useCurrentFrame();
  if (frame < B4 || frame >= B5) return null;
  return (
    <div
      style={{
        position: "absolute",
        right: 24,
        top: 16,
        padding: "6px 14px",
        background: "rgba(0,0,0,0.72)",
        borderRadius: 6,
        color: "#fff",
        fontSize: 13,
        fontWeight: 700,
        letterSpacing: 1,
        fontFamily,
      }}
    >
      notify.mjs — pings on every reaction
    </div>
  );
};

/** b2 supplement: handoffExplain's own "points" list lands only after this beat's
 * midpoint once pace() speeds it up for a beat this short, leaving the left two-thirds
 * of the frame mostly empty. x stays <=820 so this never touches the ledger (x>=860). */
const B2_POINTS: { tag: string; text: string }[] = [
  { tag: "LOCKED", text: "Only that firm can open its page" },
  { tag: "REPLACES", text: "No more plain email attachment" },
];

const HandoffFootnote: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const P = usePalette();
  if (frame < B2 || frame >= B3) return null;
  const t = sec(frame, B2, fps);
  const capP = tween(t, 0.15, 0.3, ease.power3Out);
  return (
    <>
      <div
        style={{
          position: "absolute",
          left: 40,
          top: 40,
          width: 780,
          opacity: capP,
          transform: `translateY(${(1 - capP) * -14}px)`,
        }}
      >
        <div
          style={{
            background: "rgba(0,0,0,0.72)",
            padding: "10px 24px",
            borderRadius: 8,
            color: "#fff",
            fontSize: 19,
            fontWeight: 800,
            fontFamily,
          }}
        >
          Each firm now gets its own private page
        </div>
      </div>
      {B2_POINTS.map((pt, i) => {
        const p = tween(t, 0.3 + i * 0.25, 0.3, ease.power3Out);
        return (
          <div
            key={pt.tag}
            style={{
              position: "absolute",
              left: 40 + i * 400,
              top: 560,
              width: 380,
              height: 120,
              background: P.card,
              border: `2px solid ${P.accentEdge}`,
              borderRadius: 8,
              boxShadow: "6px 6px 0 rgba(0,0,0,0.3)",
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              padding: "0 22px",
              opacity: p,
              transform: `translateY(${(1 - p) * 20}px)`,
              fontFamily,
            }}
          >
            <div style={{ fontSize: 12, fontWeight: 800, letterSpacing: 2, color: P.muted }}>{pt.tag}</div>
            <div style={{ fontSize: 20, fontWeight: 700, color: P.ink, marginTop: 4 }}>{pt.text}</div>
          </div>
        );
      })}
    </>
  );
};

/** b4 supplement: hubRouting's single output ("Instant ping") and its route only
 * reach the hub after this beat's midpoint for a 108-frame beat — leaving only the
 * three stacked input boxes + hub visible. Same safe x<=820 strip as b2. */
const B4_POINTS: { tag: string; text: string }[] = [
  { tag: "HUB", text: "All three taps land in one Telegram chat" },
  { tag: "PING", text: "Owner sees it the second it happens" },
];

const PingFootnote: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const P = usePalette();
  if (frame < B4 || frame >= B5) return null;
  const t = sec(frame, B4, fps);
  const capP = tween(t, 0.15, 0.3, ease.power3Out);
  return (
    <>
      <div
        style={{
          position: "absolute",
          left: 40,
          top: 40,
          width: 780,
          opacity: capP,
          transform: `translateY(${(1 - capP) * -14}px)`,
        }}
      >
        <div
          style={{
            background: "rgba(0,0,0,0.72)",
            padding: "10px 24px",
            borderRadius: 8,
            color: "#fff",
            fontSize: 19,
            fontWeight: 800,
            fontFamily,
          }}
        >
          Every tap funnels into one instant ping
        </div>
      </div>
      {B4_POINTS.map((pt, i) => {
        const p = tween(t, 0.3 + i * 0.25, 0.3, ease.power3Out);
        return (
          <div
            key={pt.tag}
            style={{
              position: "absolute",
              left: 40 + i * 400,
              top: 560,
              width: 380,
              height: 120,
              background: P.card,
              border: `2px solid ${P.accentEdge}`,
              borderRadius: 8,
              boxShadow: "6px 6px 0 rgba(0,0,0,0.3)",
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              padding: "0 22px",
              opacity: p,
              transform: `translateY(${(1 - p) * 20}px)`,
              fontFamily,
            }}
          >
            <div style={{ fontSize: 12, fontWeight: 800, letterSpacing: 2, color: P.muted }}>{pt.tag}</div>
            <div style={{ fontSize: 20, fontWeight: 700, color: P.ink, marginTop: 4 }}>{pt.text}</div>
          </div>
        );
      })}
    </>
  );
};

/** b5: drawn LogWindow — real facts from solution_en, no invented runtime log. */
const LOG_LINES: LogLine[] = [
  { t: "send", text: "firm opens its own private page, not an attachment", tone: "accent" },
  { t: "tap", text: "liked | not now | want the video", tone: "accent" },
  { t: "log", text: "reaction stored against the firm's campaign", tone: "success" },
  { t: "ping", text: "owner notified on Telegram, instantly", tone: "success" },
  { t: "rate", text: "up to 20 reactions / hour", tone: "success" },
  { t: "rate", text: "up to 60 taps / hour", tone: "success" },
];

const ResultPanel: React.FC = () => {
  const frame = useCurrentFrame();
  if (frame < B5 || frame >= END) return null;
  return (
    <LogWindow
      lines={LOG_LINES}
      title="klient — firm inbox"
      from={B5 + 10}
      every={16}
      opacity={1}
      win={{ x: 60, y: 110, w: 760, h: 350 }}
      fontSize={19}
    />
  );
};

const Inner: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: STAGE }}>
      {/* b1 — the old flow, over the feature's own page */}
      {cut(frame, B1, B2) === 1 && <LiveBackdrop file={shotsFile} shot="page" from={B1} hold={B2 - B1} />}
      <MotionInsert
        effect="titleTakeover"
        from={B1}
        dur={B2 - B1}
        accent={ACCENT}
        plate={0.8}
        data={{ title: "Blind sending", kicker: "OLD FLOW" }}
      />

      {/* b2 — attachment replaced by a private firm page */}
      <MotionInsert
        effect="handoffExplain"
        from={B2}
        dur={B3 - B2}
        accent={ACCENT}
        base={STAGE}
        data={{
          from: "Plain email attachment",
          to: "Private firm page",
          points: ["Only that firm can open it", "Replaces the old attachment"],
        }}
      />
      <HandoffFootnote />

      {/* b3 — the three tap choices */}
      <MotionInsert
        effect="cardCounter"
        from={B3}
        dur={B4 - B3}
        accent={ACCENT}
        base={STAGE}
        data={{
          cards: [
            { label: "Liked", value: 1 },
            { label: "Not now", value: 1 },
            { label: "Want video", value: 1 },
          ],
          unit: "tap",
          totalLabel: "One tap, three choices",
        }}
      />

      {/* b4 — every tap funnels to one Telegram ping */}
      <MotionInsert
        effect="hubRouting"
        from={B4}
        dur={B5 - B4}
        accent={ACCENT}
        base={STAGE}
        data={{
          inputs: ["Like tap", "Not-now tap", "Video-request tap"],
          hub: "Owner's Telegram",
          output: "Instant ping",
        }}
      />
      <PingFootnote />

      {/* b5 — the result, drawn, holds to the end */}
      <ResultPanel />

      <ProductPlate />
      <TechCaption />
      <Ledger />
    </AbsoluteFill>
  );
};

export const FeatureKlientGivesEveryFirmK11: React.FC = () => (
  <PaletteProvider value={MOODS.dawn}>
    <Inner />
  </PaletteProvider>
);
