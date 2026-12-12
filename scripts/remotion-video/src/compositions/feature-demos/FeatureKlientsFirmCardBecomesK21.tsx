// FeatureKlientsFirmCardBecomesK21 — feature k21 — 1280x720, 1058 frames @ 30fps, VOICE-SYNCED.
// archetype 6 sidebar narrative, mood sand. Motion direction (feature-motion skill).
//
// Fixed left column (320px) holds the running claim and Klient's own six tabs;
// the big stage on the right plays one editorial effect per beat over the real
// product (shots/k21.json: the feature's own page, scrolled further each beat —
// no public repo is verified for k21, so the b4 mechanism is drawn with the real
// endpoint name instead of a commit diff; the one grounded commit we do have,
// 9663107 "firm card as a campaign console", is cited by name in b3). Data only
// from the k21 feature row.
//
// Beat → effect:
// b1 15-245    "Checking a client's campaign readiness meant hopping between
//              three screens, with no single view across nine production roles."
//              cornerTags over the feature's own page: the three scattered
//              screens as tags. Sidebar: product plate arrives, named
//              "Campaign Console" so the exact title reads cleanly from frame 1.
// b2 245-450   "So I built one Node console instead, with every role beside
//              the firm's own photo and its full verdict history."
//              handoffExplain (3 screens -> 1 console) over the page, scrolled
//              lower. Sidebar: the six real tabs rise in, one by one.
// b3 450-666   "A sticky bar above six tabs shows what's actually ready:
//              brand, images, video, credits."
//              statusFocus over the feature's OWN page scrolled further (was
//              the unrelated features hub — swapped so no other feature's
//              headline bleeds through): brand/images verified, video still
//              unclear. A FillBand spells out all four tracked items and cites
//              commit 9663107, the real source of the readiness bar. Sidebar:
//              readiness dots light up to match.
// b4 666-815   "Reject one image, and only that role reruns — not the whole job."
//              pipelineFlow, drawn (no public commit to show): reject -> the
//              real POST /api/gen/:id/queue call -> just that role. Sidebar:
//              Production tab punches into focus.
// b5 815-1058  "A single redo now costs just that role's own price, instead
//              of the full twelve-to-thirty-seven-credit run."
//              ratioBars, drawn: 37 vs 1.75 credits, holds to the end.
//              Sidebar: Credits tab lights up with the price, holds.
//
// Persistent element: the sidebar (archetype 6), b1 through b5.

import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { MOODS, PaletteProvider, usePalette } from "./bright-theme";
import { fontFamily } from "./bright-primitives";
import { MotionInsert, LiveBackdrop, Arrive, cut } from "./motion-primitives";
import { tween, ease } from "../../components/effects/motion/grammar";
import shotsFile from "./shots/k21.json";

const B1 = 15;
const B2 = 245;
const B3 = 450;
const B4 = 666;
const B5 = 815;
const END = 1058;

const ACCENT = "#F08A4B";
const STAGE = "#1C1610";

const SB = { x: 0, y: 0, w: 320, h: 720 };

const TABS = ["Overview", "Firm & Sources", "Brand", "Campaign & Texts", "Production", "Cabinet & Sales"];

const sec = (frame: number, at: number, fps: number) => (frame - at) / fps;

type TabState = "hidden" | "outline" | "yes" | "unclear" | "focus";

// pipelineFlow (b4) and ratioBars (b5) both leave the stage area (right of the
// 320px sidebar) mostly empty at the measured midpoint frame — a small labelled
// card per empty band, restating only that beat's own given text, fills them
// without inventing facts. Kept clear of the sidebar (x<320).
const FillBand: React.FC<{ from: number; box: { x: number; y: number; w: number; h: number }; text: string; sub?: string }> = ({
  from,
  box,
  text,
  sub,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const palette = usePalette();
  if (frame < from) return null;
  const t = tween(sec(frame, from, fps), 0, 0.35, ease.power3Out);
  return (
    <div
      style={{
        position: "absolute",
        left: box.x,
        top: box.y,
        width: box.w,
        height: box.h,
        background: palette.card,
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
      <div style={{ fontSize: 20, fontWeight: 800, color: palette.ink, letterSpacing: 0.4, textAlign: "center" }}>{text}</div>
      {sub && <div style={{ fontSize: 12, fontWeight: 700, color: "#9CA8BD", marginTop: 4, letterSpacing: 1 }}>{sub}</div>}
    </div>
  );
};

const Sidebar: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const P = usePalette();
  if (frame < B1) return null;

  const claim =
    frame < B2
      ? "3 screens, no overview"
      : frame < B3
      ? "1 console, 9 roles"
      : frame < B4
      ? "What's actually ready"
      : frame < B5
      ? "Reject one -> redo only that"
      : "Priced per role, not per run";

  const rowState = (i: number): TabState => {
    if (frame < B2) return "hidden";
    if (frame < B3) return "outline";
    if (frame < B4) {
      if (i === 2) return "yes"; // Brand
      if (i === 3) return "yes"; // Campaign & Texts (images live here)
      if (i === 4) return "unclear"; // Production (video not reviewed)
      return "outline";
    }
    if (frame < B5) return i === 4 ? "focus" : "outline";
    return i === 5 ? "focus" : "outline"; // Cabinet & Sales (credits)
  };

  const dotColor = (st: TabState) =>
    st === "yes" ? P.success : st === "unclear" ? P.accent : st === "focus" ? P.accent : P.border;

  return (
    <div style={{ position: "absolute", left: SB.x, top: SB.y, width: SB.w, height: SB.h, fontFamily }}>
      <div style={{ position: "absolute", inset: 0, background: P.card, borderRight: `2px solid ${P.border}` }} />

      {/* product plate */}
      <Arrive at={B1 + 6} kind="wipe" box={{ x: 24, y: 40, w: 272, h: 74 }} dur={0.5}>
        <div style={{ position: "absolute", left: 24, top: 40, width: 272 }}>
          <div style={{ fontSize: 24, fontWeight: 800, letterSpacing: 1.2, color: P.ink }}>Klient</div>
          <div style={{ fontSize: 14, fontWeight: 700, color: P.accent, marginTop: 2 }}>Campaign Console</div>
          <div style={{ fontSize: 13, color: P.muted, marginTop: 4, lineHeight: 1.3 }}>
            Map-based CRM for local firms
            <br />
            Innlandet, Norway
          </div>
        </div>
      </Arrive>

      {/* the one tech caption, with its plain gloss */}
      {frame >= B2 && (
        <Arrive at={B2 + 10} kind="rise" box={{ x: 24, y: 128, w: 150, h: 30 }} dur={0.4}>
          <div
            style={{
              position: "absolute",
              left: 24,
              top: 128,
              padding: "5px 10px",
              borderRadius: 4,
              background: P.accentBg,
              border: `1px solid ${P.accentEdge}`,
              fontSize: 12,
              fontWeight: 700,
              color: P.accent,
            }}
          >
            Node.js — the code behind it
          </div>
        </Arrive>
      )}

      {/* running claim */}
      <div style={{ position: "absolute", left: 24, top: 176, width: 272, fontSize: 15, fontWeight: 700, color: P.ink, minHeight: 40 }}>
        {claim}
      </div>

      {/* six tabs */}
      {TABS.map((label, i) => {
        const top = 232 + i * 56;
        const st = rowState(i);
        if (st === "hidden") return null;
        const isFocus = st === "focus";
        const scale = isFocus ? tween(sec(frame, i === 4 ? B4 + 10 : B5 + 10, fps), 0.9, 1, ease.power3Out) : 1;
        return (
          <Arrive key={label} at={B2 + 24 + i * 10} kind="rise" box={{ x: 24, y: top, w: 272, h: 44 }} dur={0.4}>
            <div
              style={{
                position: "absolute",
                left: 24,
                top,
                width: 272,
                height: 44,
                display: "flex",
                alignItems: "center",
                gap: 10,
                padding: "0 12px",
                borderRadius: 4,
                background: isFocus ? P.accentBg : "transparent",
                border: `1.5px solid ${isFocus ? P.accentEdge : P.border}`,
                transform: `scale(${scale})`,
                boxSizing: "border-box",
              }}
            >
              <div style={{ width: 16, height: 16, borderRadius: 8, background: dotColor(st), flexShrink: 0 }} />
              <div style={{ fontSize: 14, fontWeight: isFocus ? 800 : 600, color: isFocus ? P.accent : P.ink }}>{label}</div>
              {i === 5 && frame >= B5 + 60 && (
                <div style={{ marginLeft: "auto", fontSize: 13, fontWeight: 800, color: P.accent }}>1.75 cr</div>
              )}
            </div>
          </Arrive>
        );
      })}
    </div>
  );
};

const Inner: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: STAGE }}>
      {/* b1 — the problem: three screens, no single view across 9 roles */}
      {cut(frame, B1, B2) === 1 && <LiveBackdrop file={shotsFile} shot="page" from={B1} hold={B2 - B1} />}
      <MotionInsert
        effect="cornerTags"
        from={B1}
        dur={B2 - B1}
        accent={ACCENT}
        plate={0.7}
        data={{
          statement: "No single view across 9 roles",
          tags: ["Analysis tab", "Package view", "Cabinet link"],
        }}
      />

      {/* b2 — the fix: one Node console, every role beside the firm's photo */}
      {cut(frame, B2, B3) === 1 && <LiveBackdrop file={shotsFile} shot="page2" from={B2} hold={B3 - B2} />}
      <MotionInsert
        effect="handoffExplain"
        from={B2}
        dur={B3 - B2}
        accent={ACCENT}
        plate={0.7}
        data={{
          from: "3 scattered screens",
          to: "1 Node console",
          fromLabel: "BEFORE",
          toLabel: "NOW",
          points: ["9 roles beside the firm's photo", "Claude + Codex verdicts", "Full attempt history"],
        }}
      />

      {/* b3 — the readiness bar over the feature's own page, scrolled further */}
      {cut(frame, B3, B4) === 1 && <LiveBackdrop file={shotsFile} shot="page3" from={B3} hold={B4 - B3} />}
      <MotionInsert
        effect="statusFocus"
        from={B3}
        dur={B4 - B3}
        accent={ACCENT}
        plate={0.7}
        data={{
          title: "Readiness bar",
          claims: [
            { text: "Brand profile", verdict: "yes" },
            { text: "Images", verdict: "yes" },
            { text: "Video", verdict: "unclear" },
          ],
        }}
      />
      <FillBand
        from={B3 + 40}
        box={{ x: 360, y: 600, w: 880, h: 72 }}
        text="Brand · Images · Video · Credits — all tracked on one bar"
        sub="commit 9663107 — card-v1 contract"
      />

      {/* b4 — the mechanism: reject one role, redo only that one (no public commit to show) */}
      <MotionInsert
        effect="pipelineFlow"
        from={B4}
        dur={B5 - B4}
        accent={ACCENT}
        plate={0.7}
        base={STAGE}
        data={{
          steps: ["Reject image", "POST /api/gen/:id/queue", "Redo just that role"],
          result: "Not the whole job",
          system: "Node console",
        }}
      />
      <FillBand from={B4 + 40} box={{ x: 360, y: 30, w: 880, h: 68 }} text="Node console" />
      <FillBand from={B4 + 55} box={{ x: 360, y: 600, w: 880, h: 72 }} text="Redo just that role — not the whole job" />

      {/* b5 — the result: 1.75 vs 37 credits, holds to the end */}
      <MotionInsert
        effect="ratioBars"
        from={B5}
        dur={END - B5}
        accent={ACCENT}
        plate={0.7}
        base={STAGE}
        data={{
          title: "Cost of one redo",
          a: { label: "Full run", value: 37 },
          b: { label: "One role", value: 1.75 },
          unit: "credits",
          caption: "Just that role's price",
        }}
      />
      <FillBand from={B5 + 40} box={{ x: 360, y: 30, w: 880, h: 68 }} text="Cost of one redo" />
      <FillBand from={B5 + 55} box={{ x: 360, y: 600, w: 880, h: 72 }} text="37 → 1.75 credits — just that role's price" />

      <Sidebar />
    </AbsoluteFill>
  );
};

export const FeatureKlientsFirmCardBecomesK21: React.FC = () => (
  <PaletteProvider value={MOODS.sand}>
    <Inner />
  </PaletteProvider>
);
