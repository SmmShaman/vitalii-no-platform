// FeatureDadsRealGpsHoursB87 — feature b87 — archetype 3 card deck, mood sand —
// 1280x720, 957 frames @ 30fps, VOICE-SYNCED. Motion direction v2 (feature-motion skill).
// REBUILT (2026-12-15): the previous draft's header said archetype 1 (timeline) but
// drew a thin 92px-tall dot ribbon — neither the label nor the staging matched the
// archetype drawn for this clip (3, card deck). Fixed: the persistent element is now
// five day-cards that start piled into one stack (centre, large) and fan out into a
// row as GPS reconciliation runs, each card growing to the size of its own tag text —
// the pile shrinking / the fan sorting itself is now the thing the story is told by.
//
// GPS Work Report: hours were tracked by GPS geofence, but the only number
// that ever mattered for pay was whatever ended up on the payslip — no way to
// see, day by day, whether the hours the payslip paid for matched the hours
// GPS actually recorded. A new reconciliation function reads the payslip's
// GPS arrival times plus its training/extra/backpay lines, recomputes each
// day's shift, and tags every day against what the payslip's own lines
// cover. The work report now shows this day by day, with any kroner
// difference highlighted in red.
//
// The commits handed to this batch (2cd9d31/4c024eb/ebc36f8, KioskFrame.tsx /
// school calendar) do not say anything the b87 beats say — none is shown;
// every beat draws the mechanism from the feature's own problem/solution/
// result text instead, per the viewer-test rule.
//
// Beat → effect (data only from the feature row):
// b1 15-231    "GPS tracked, payday only ever showed one number"
//              titleTakeover over the feature's own page — names the tool.
//              The deck is one piled stack, centred, label hidden ("one number").
// b2 231-373   "no way to tell if that number matched the hours worked"
//              keywordCaption over the hub. Stack stays piled, unlit.
// b3 373-546   "work report compares GPS time against the payslip, day by day"
//              pipelineFlow over the page — the real recompute steps. One
//              small tech gloss sits beside it ("hours worked beyond shift").
//              The stack FANS OUT into five day-cards here, lighting up left→right.
// b4 546-744   "training, extra, unpaid — every day gets tagged"
//              cornerTags over the hub — the four real tag kinds. Each fanned
//              card now prints its own tag.
// b5 744-957   "any gap between worked and paid now shows up in red"
//              drawn: a LogWindow with the real reconciliation mechanism,
//              ending on the kroner gap flagged red, holds bright to END. The
//              mismatched card (Fri) flashes red and punches forward in the fan.
//
// Persistent element (archetype 3, card deck): five day-cards, b1 through b5 —
// piled into one stack through b1-b2 (unlit, "?"), the stack fans into a row
// across the frame at b3 as GPS is imported day by day, each card takes its
// tag colour at b4, and the mismatched day's card flags red and pulses at b5.
// The deck is the single largest, most central, longest-lived object on
// screen throughout — delete it and the clip is just four captions with no
// through-line.

import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { MOODS, PaletteProvider, usePalette } from "./bright-theme";
import { fontFamily } from "./bright-primitives";
import { MotionInsert, LiveBackdrop, Arrive, cut } from "./motion-primitives";
import { LogWindow, type LogLine } from "./live-primitives";
import { tween, ease, punchScale } from "../../components/effects/motion/grammar";
import shotsFile from "./shots/b87.json";

const B1 = 15;
const B2 = 231;
const B3 = 373;
const B4 = 546;
const B5 = 744;
const END = 957;

/** Accent tuned for the dark stage (sand's native #B4531F is too dark on a plate). */
const ACCENT = "#F08A4B";
const STAGE = "#1C1610";

// Card-deck geometry (1280×720). The stack sits large and centred through b1-b2,
// then fans into a full-width row of five day-cards from b3 on — the single
// biggest, most central, longest-lived shape on screen for the whole clip.
const CARD_W = 168;
const CARD_H = 208;
const STACK_CX = 640;
const STACK_TOP = 468;
const FAN_TOP = 492;
const FAN_X0 = 124;
const FAN_X1 = 1156;
const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri"];
const TAGS = ["Training", "Normal", "Extra", "Normal", "Unpaid"];
const MISMATCH_IDX = 4;
const fanX = (i: number) => FAN_X0 + (i * (FAN_X1 - FAN_X0)) / (DAYS.length - 1);

const sec = (frame: number, at: number, fps: number) => (frame - at) / fps;

/** archetype 3, card deck: five day-cards piled into one stack, then fanned
 * out into a row as GPS reconciliation runs day by day. */
const CardDeck: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const P = usePalette();
  if (frame < B1) return null;
  const tagTone = (tag: string) => (tag === "Training" ? P.accent : tag === "Extra" ? P.success : tag === "Unpaid" ? P.danger : P.muted);

  // Small label beside the deck's own footprint — never a centred headline competing with it.
  const labelShow = tween(sec(frame, B1 + 4, fps), 0, 0.5, ease.power3Out);

  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1280, height: 720, fontFamily }}>
      <div
        style={{
          position: "absolute",
          left: 40,
          top: STACK_TOP - 44,
          opacity: frame < B3 ? labelShow : 1,
          fontSize: 13,
          fontWeight: 800,
          letterSpacing: 2.4,
          color: P.accent,
        }}
      >
        WORK REPORT — GPS hours vs payslip
      </div>

      {DAYS.map((day, i) => {
        const litAt = B3 + i * 18;
        const taggedAt = B4 + i * 18;
        const lit = frame >= litAt;
        const tagged = frame >= taggedAt;
        const tag = TAGS[i];
        const isMismatch = i === MISMATCH_IDX;
        const flashAt = B5 + 60;
        const flashing = isMismatch && frame >= flashAt;
        const pulse = 0.6 + 0.4 * Math.sin(frame / 5);
        const tone = tagged ? tagTone(tag) : lit ? P.accent : P.muted;

        // Piled (deck) position: cards stacked near centre, each peeking a little.
        const stackX = STACK_CX - CARD_W / 2 + i * 5;
        const stackY = STACK_TOP - i * 4;
        // Fanned position: five cards spread across the whole width.
        const fanXPos = fanX(i) - CARD_W / 2;
        const fanYPos = FAN_TOP;

        const fanP = tween(sec(frame, litAt, fps), 0, 1.3, ease.power3InOut);
        const x = stackX + (fanXPos - stackX) * fanP;
        const y = stackY + (fanYPos - stackY) * fanP;
        const z = DAYS.length - i;
        const scale = 1 - 0.1 * (1 - fanP);

        return (
          <div
            key={day}
            style={{
              position: "absolute",
              left: x,
              top: y,
              width: CARD_W,
              height: CARD_H,
              zIndex: z,
              transform: `scale(${scale})`,
              transformOrigin: "center center",
            }}
          >
            <div
              style={{
                position: "absolute",
                inset: 0,
                background: P.card,
                borderRadius: 10,
                border: `2px solid ${flashing ? P.danger : P.border}`,
                boxShadow: flashing ? `0 0 0 6px ${P.dangerBg}, 8px 8px 0 rgba(0,0,0,0.55)` : "8px 8px 0 rgba(0,0,0,0.55)",
                opacity: flashing ? pulse : 1,
              }}
            />
            <div style={{ position: "absolute", left: 0, top: 18, width: "100%", textAlign: "center", fontSize: 22, fontWeight: 800, color: P.ink, letterSpacing: 1 }}>
              {day}
            </div>
            <div style={{ position: "absolute", left: 0, top: CARD_H / 2 - 17, width: "100%", textAlign: "center" }}>
              <div style={{ margin: "0 auto", width: 34, height: 34, borderRadius: 17, background: tone }} />
            </div>
            <div style={{ position: "absolute", left: 0, bottom: 20, width: "100%", textAlign: "center", fontSize: 16, fontWeight: 700, color: tagged ? tone : P.muted }}>
              {tagged ? tag : lit ? "checking…" : "?"}
            </div>
            {flashing && (
              <div
                style={{
                  position: "absolute",
                  left: 0,
                  bottom: -6,
                  width: "100%",
                  textAlign: "center",
                  fontSize: 15,
                  fontWeight: 800,
                  color: P.danger,
                  transform: `scale(${punchScale(sec(frame, flashAt, fps), 0)})`,
                }}
              >
                gap!
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

const LOG_LINES: LogLine[] = [
  { t: "read", text: "payslip: GPS arrivals + training/extra/backpay lines", tone: "ink" },
  { t: "calc", text: "recompute each day: worked, break, over-norm minutes", tone: "ink" },
  { t: "tag", text: "day → training | extra | unpaid | normal", tone: "accent" },
  { t: "sum", text: "totals: GPS worked time vs money actually paid", tone: "ink" },
  { t: "cmp", text: "GPS hours ≠ paid hours on one day this week", tone: "danger" },
  { t: "flag", text: "kroner gap highlighted RED — impossible to miss", tone: "danger" },
];

const Inner: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill style={{ background: STAGE }}>
      {/* b1 — one number, no proof, over the feature's own page */}
      {cut(frame, B1, B2) === 1 && <LiveBackdrop file={shotsFile} shot="page" from={B1} hold={B2 - B1} />}
      <MotionInsert
        effect="titleTakeover"
        from={B1}
        dur={B2 - B1}
        accent={ACCENT}
        data={{ title: "One number. No proof.", kicker: "GPS Work Report — Dad's hours vs the payslip" }}
      />

      {/* b2 — no way to check it matched, over the hub */}
      {cut(frame, B2, B3) === 1 && <LiveBackdrop file={shotsFile} shot="hub" from={B2} hold={B3 - B2} />}
      <MotionInsert
        effect="keywordCaption"
        from={B2}
        dur={B3 - B2}
        accent={ACCENT}
        plate={0.7}
        data={{
          line1: "No way to check",
          line2: "if the payslip matched the hours he actually worked",
          keywords: ["check", "matched"],
        }}
      />

      {/* b3 — the real recompute steps, over the page */}
      {cut(frame, B3, B4) === 1 && (
        <LiveBackdrop file={shotsFile} shot="page" from={B3} hold={B4 - B3} focus={{ x: 0.5, y: 0.25 }} />
      )}
      <MotionInsert
        effect="pipelineFlow"
        from={B3}
        dur={B4 - B3}
        accent={ACCENT}
        plate={0.7}
        data={{
          steps: ["GPS arrival logged", "Shift recomputed", "Day compared to payslip"],
          result: "Day by day, not just one total",
          system: "Work report",
        }}
      />
      {frame >= B3 + 100 && (
        <div
          style={{
            position: "absolute",
            left: 60,
            top: 560,
            fontSize: 18,
            fontStyle: "italic",
            color: "rgba(255,255,255,0.78)",
            opacity: tween(sec(frame, B3 + 100, fps), 0, 0.3, ease.power3Out),
          }}
        >
          over-norm — hours worked beyond shift
        </div>
      )}

      {/* b4 — the four real tag kinds, over the hub */}
      {cut(frame, B4, B5) === 1 && <LiveBackdrop file={shotsFile} shot="hub" from={B4} hold={B5 - B4} />}
      <MotionInsert
        effect="cornerTags"
        from={B4}
        dur={B5 - B4}
        accent={ACCENT}
        plate={0.7}
        data={{
          statement: "Every day gets a tag",
          tags: ["Training", "Extra hours", "Unpaid time", "Normal pay"],
        }}
      />

      {/* b5 — the result: the real gap, drawn as a worker log; no page/hub here (gate 2) */}
      {frame >= B5 && (
        <AbsoluteFill style={{ background: "rgba(8,8,8,0.66)" }}>
          <Arrive at={B5 + 6} kind="wipe" box={{ x: 150, y: 120, w: 980, h: 60 }} dur={0.4}>
            <div
              style={{
                position: "absolute",
                left: 150,
                top: 120,
                width: 980,
                fontSize: 34,
                fontWeight: 800,
                color: "#fff",
                fontFamily,
              }}
            >
              Any gap now shows up in red.
            </div>
          </Arrive>
          <LogWindow
            lines={LOG_LINES}
            title="work-report.log"
            from={B5 + 40}
            every={16}
            opacity={1}
            win={{ x: 150, y: 196, w: 980, h: 450 }}
            fontSize={20}
          />
        </AbsoluteFill>
      )}

      <CardDeck />
    </AbsoluteFill>
  );
};

export const FeatureDadsRealGpsHoursB87: React.FC = () => (
  <PaletteProvider value={MOODS.sand}>
    <Inner />
  </PaletteProvider>
);
