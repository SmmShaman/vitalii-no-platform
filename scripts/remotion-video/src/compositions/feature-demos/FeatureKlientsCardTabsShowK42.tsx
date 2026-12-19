// FeatureKlientsCardTabsShowK42 — feature k42 — 1280x720, 1004 frames @ 30fps, VOICE-SYNCED.
// archetype 1 timeline ribbon, mood sand. Motion direction v2 (feature-motion skill, 2026-10-07).
//
// Beat → effect (data only from the feature row: steps.js maps job/scan/analysis
// state onto five tabs — Sources, Brand, Campaign, Production, Sales):
// b1 15-187   "six fixed steps, every client card" — cornerTags over the feature's
//             own page (backdrop). Ribbon shows six generic grey stamps, unlabelled.
// b2 187-349  "I opened every card myself, one click could restart finished work" —
//             keywordCaption over the page, scrolled further down.
// b3 349-627  "one JavaScript function reads progress into five tabs" — pipelineFlow,
//             with a LogWindow reading real steps.js vocabulary (no public log exists
//             for this product, so the lines are built from the five tab names and
//             the fit/analysis fields in the feature row). Ribbon morphs: six grey
//             stamps shrink away, five named tabs arrive left-to-right.
// b4 627-804  "each tab says done, running, or waiting on you" — copyCorrection
//             (checklist -> tracker). Ribbon: each tab gets its status chip.
// b5 804-1004 "a restart now asks first, one glance shows all five steps" —
//             titleTakeover, holds to the end. Ribbon settles into its final
//             labelled state and a small restart-confirm badge punches in.
//
// Persistent element: the timeline ribbon (archetype 1) in the y>=600 band,
// b1 through b5. Headline label sits bottom-left, small, never centered.

import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { MOODS, PaletteProvider, usePalette } from "./bright-theme";
import { fontFamily } from "./bright-primitives";
import { MotionInsert, LiveBackdrop, Arrive, cut } from "./motion-primitives";
import { tween, ease, punchScale } from "../../components/effects/motion/grammar";
import { LogWindow } from "./live-primitives";
import shotsFile from "./shots/k42.json";

const B1 = 15;
const B2 = 187;
const B3 = 349;
const B4 = 627;
const B5 = 804;
const END = 1004;

const ACCENT = "#F08A4B";
const STAGE = "#1C1610";

// Ribbon geometry (1280x720, below the effects' safe bottom at y~587).
const LT = { x: 40, y: 606, w: 1200, h: 92 };
const LINE_Y = LT.y + 46;

const OLD_X0 = 60;
const OLD_GAP = 170;
const TAB_X0 = 140;
const TAB_GAP = 206;
const TAB_W = 176;

const TABS = ["Sources", "Brand", "Campaign", "Production", "Sales"];
const STATES: Array<"done" | "running" | "you" | "todo"> = ["done", "done", "running", "you", "todo"];
const STATE_LABEL: Record<string, string> = { done: "DONE", running: "RUNNING", you: "WAITING ON YOU", todo: "NOT STARTED" };

const sec = (frame: number, at: number, fps: number) => (frame - at) / fps;

/** b1: names the product in a small, plain plate — never competes with the centred insert. */
const ProductPlate: React.FC = () => {
  const P = usePalette();
  if (true) {
    return (
      <Arrive at={B1 + 6} kind="wipe" box={{ x: 40, y: 28, w: 640, h: 40 }} dur={0.4}>
        <div style={{ position: "absolute", left: 40, top: 28, width: 640 }}>
          <div style={{ fontSize: 16, fontWeight: 700, color: P.ink, background: P.card, display: "inline-block", padding: "6px 12px", borderRadius: 3, boxShadow: "4px 4px 0 rgba(0,0,0,0.5)" }}>
            Klient — a CRM for finding and reaching local businesses across six Innlandet towns
          </div>
        </div>
      </Arrive>
    );
  }
  return null;
};

const Ribbon: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const P = usePalette();
  if (frame < B1) return null;

  const newTabs = frame >= B3 + 36;
  const shrink = tween(sec(frame, B3 + 10, fps), 0, 0.4, ease.power3InOut);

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
            borderRadius: 4,
            boxShadow: "6px 6px 0 rgba(0,0,0,0.55)",
          }}
        />
        {/* the time band itself */}
        <div style={{ position: "absolute", left: LT.x + 14, top: LINE_Y, width: LT.w - 28, height: 2, background: P.border }} />
        {/* headline, bottom-left, small, never centred */}
        <div style={{ position: "absolute", left: LT.x + 14, top: LT.y + 10, fontSize: 12, fontWeight: 800, letterSpacing: 2, color: P.accent }}>
          CLIENT CARD
        </div>
      </Arrive>

      {/* old state: six generic grey stamps, unlabelled, b1-b2 */}
      {!newTabs &&
        [0, 1, 2, 3, 4, 5].map((i) => {
          const at = B1 + 24 + i * 10;
          if (frame < at) return null;
          const x = LT.x + OLD_X0 + i * OLD_GAP;
          const sc = (1 - shrink) * punchScale(sec(frame, at, fps), 0);
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: x - 15,
                top: LINE_Y - 15,
                width: 30,
                height: 30,
                borderRadius: 15,
                background: P.card,
                border: `2px solid ${P.muted}`,
                color: P.muted,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 13,
                fontWeight: 800,
                transform: `scale(${sc})`,
              }}
            >
              {i + 1}
            </div>
          );
        })}

      {/* new state: five named tabs, arriving left-to-right during b3, holding through b4-b5 */}
      {newTabs &&
        TABS.map((name, i) => {
          const at = B3 + 60 + i * 28;
          if (frame < at) return null;
          const x = LT.x + TAB_X0 + i * TAB_GAP;
          const state = STATES[i];
          const tone = state === "done" ? P.success : state === "running" ? P.accent : state === "you" ? P.danger : P.muted;
          const chipAt = B4 + 20 + i * 28;
          const showChip = frame >= chipAt;
          return (
            <Arrive key={name} at={at} kind="rise" box={{ x, y: LT.y + 12, w: TAB_W, h: 66 }}>
              <div
                style={{
                  position: "absolute",
                  left: x,
                  top: LT.y + 12,
                  width: TAB_W,
                  height: 66,
                  background: P.card,
                  border: `2px solid ${tone}`,
                  borderRadius: 4,
                  padding: "8px 12px",
                  boxSizing: "border-box",
                }}
              >
                <div style={{ fontSize: 14, fontWeight: 800, color: P.ink }}>{name}</div>
                {showChip && (
                  <div
                    style={{
                      marginTop: 6,
                      display: "inline-block",
                      fontSize: 11,
                      fontWeight: 800,
                      letterSpacing: 1,
                      color: "#fff",
                      background: tone,
                      padding: "3px 8px",
                      borderRadius: 3,
                      transform: `scale(${punchScale(sec(frame, chipAt, fps), 0)})`,
                    }}
                  >
                    {STATE_LABEL[state]}
                  </div>
                )}
              </div>
            </Arrive>
          );
        })}

      {/* b5: restart-confirm badge punches in near the ribbon, holds to the end */}
      {frame >= B5 + 90 && (
        <div
          style={{
            position: "absolute",
            left: LT.x + LT.w - 210,
            top: LT.y - 46,
            width: 200,
            height: 34,
            borderRadius: 3,
            background: P.ink,
            color: "#fff",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 13,
            fontWeight: 800,
            transform: `scale(${punchScale(sec(frame, B5 + 90, fps), 0)})`,
          }}
        >
          restart asks first ✓
        </div>
      )}
    </div>
  );
};

/** b4 filler: the three real states named by the beat, echoing the ribbon's own chip labels. */
const StatusLegend: React.FC = () => {
  const frame = useCurrentFrame();
  const P = usePalette();
  if (cut(frame, B4, B5) !== 1) return null;
  const items: Array<{ label: string; tone: string }> = [
    { label: "DONE", tone: P.success },
    { label: "RUNNING", tone: P.accent },
    { label: "WAITING ON YOU", tone: P.danger },
    { label: "NOT STARTED", tone: P.muted },
  ];
  return (
    <Arrive at={B4 + 20} kind="rise" box={{ x: 60, y: 470, w: 1160, h: 110 }}>
      <div
        style={{
          position: "absolute",
          left: 60,
          top: 470,
          width: 1160,
          height: 110,
          background: P.card,
          borderRadius: 4,
          boxShadow: "6px 6px 0 rgba(0,0,0,0.5)",
          display: "flex",
          alignItems: "center",
          padding: "0 30px",
          boxSizing: "border-box",
          fontFamily,
          gap: 28,
        }}
      >
        {items.map((it) => (
          <div key={it.label} style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ width: 14, height: 14, borderRadius: 7, background: it.tone }} />
            <div style={{ fontSize: 16, fontWeight: 800, color: P.ink, letterSpacing: 0.6 }}>{it.label}</div>
          </div>
        ))}
      </div>
    </Arrive>
  );
};

/** b5 filler: the restart confirm dialog the ribbon badge only refers to in short. */
const RestartPreview: React.FC = () => {
  const frame = useCurrentFrame();
  const P = usePalette();
  if (frame < B5) return null;
  return (
    <Arrive at={B5 + 20} kind="rise" box={{ x: 60, y: 470, w: 560, h: 120 }}>
      <div
        style={{
          position: "absolute",
          left: 60,
          top: 470,
          width: 560,
          height: 120,
          background: P.card,
          borderRadius: 4,
          boxShadow: "6px 6px 0 rgba(0,0,0,0.5)",
          padding: "16px 22px",
          boxSizing: "border-box",
          fontFamily,
        }}
      >
        <div style={{ fontSize: 15, fontWeight: 800, color: P.accent, letterSpacing: 1 }}>RESTART CAMPAIGN?</div>
        <div style={{ fontSize: 15, fontWeight: 700, color: P.ink, marginTop: 8 }}>This will erase all progress on this card</div>
        <div style={{ display: "flex", gap: 12, marginTop: 12 }}>
          <div style={{ fontSize: 13, fontWeight: 800, color: "#fff", background: P.muted, padding: "6px 14px", borderRadius: 3 }}>CANCEL</div>
          <div style={{ fontSize: 13, fontWeight: 800, color: "#fff", background: P.danger, padding: "6px 14px", borderRadius: 3 }}>CONFIRM</div>
        </div>
      </div>
    </Arrive>
  );
};

const Inner: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: STAGE }}>
      {/* b1 — six fixed steps, every card, over the feature's own page */}
      {cut(frame, B1, B2) === 1 && <LiveBackdrop file={shotsFile} shot="page" from={B1} hold={B2 - B1} />}
      <MotionInsert
        effect="cornerTags"
        from={B1}
        dur={B2 - B1}
        accent={ACCENT}
        plate={0.7}
        data={{
          statement: "Six fixed steps, every client card",
          tags: ["Same six, every time", "No real status", "Manual card check", "Wrong state shown"],
        }}
      />
      <ProductPlate />

      {/* b2 — had to open every card myself; one click could restart finished work */}
      {cut(frame, B2, B3) === 1 && <LiveBackdrop file={shotsFile} shot="page2" from={B2} hold={B3 - B2} />}
      <MotionInsert
        effect="keywordCaption"
        from={B2}
        dur={B3 - B2}
        accent={ACCENT}
        plate={0.7}
        data={{
          line1: "I opened every card myself",
          line2: "one click could restart finished work",
          keywords: ["myself", "restart"],
        }}
      />

      {/* b3 — one function reads progress into five tabs; drawn, no public log for this product */}
      {cut(frame, B3, B4) === 1 && (
        <LogWindow
          title="steps.js"
          opacity={1}
          from={B3 + 6}
          every={30}
          fontSize={20}
          lines={[
            { t: "firm", text: "fit_score=82 analysis=done", tone: "muted" },
            { text: "Sources: done", tone: "success" },
            { text: "Brand: done", tone: "success" },
            { text: "Campaign: running", tone: "accent" },
            { text: "Production: waiting_on_you", tone: "danger" },
            { text: "Sales: not_started", tone: "muted" },
          ]}
        />
      )}
      <MotionInsert
        effect="pipelineFlow"
        from={B3}
        dur={B4 - B3}
        accent={ACCENT}
        plate={0.7}
        data={{
          steps: TABS,
          result: "One function, steps.js",
          system: "steps.js",
        }}
      />

      {/* b4 — a checklist becomes a shipping tracker */}
      <MotionInsert
        effect="copyCorrection"
        from={B4}
        dur={B5 - B4}
        accent={ACCENT}
        plate={0.7}
        data={{ wrong: "A fixed checklist", right: "A live shipping tracker", label: "Now" }}
      />
      <StatusLegend />

      {/* b5 — restart asks first, one glance shows all five steps; holds to the end */}
      <MotionInsert
        effect="titleTakeover"
        from={B5}
        dur={END - B5}
        accent={ACCENT}
        plate={0.7}
        data={{ title: "Restart now asks first", kicker: "One glance, five real steps" }}
      />
      <RestartPreview />

      <Ribbon />
    </AbsoluteFill>
  );
};

export const FeatureKlientsCardTabsShowK42: React.FC = () => (
  <PaletteProvider value={MOODS.sand}>
    <Inner />
  </PaletteProvider>
);
