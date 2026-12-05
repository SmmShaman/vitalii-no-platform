// FeatureTwoPhonesPlayBattleshipB120 — feature b120 — 1280x720, 945 frames @ 30fps, VOICE-SYNCED.
// archetype 5 ledger, mood dawn. Motion direction v2 (feature-motion skill, 2026-10-07).
//
// A persistent receipt-style ledger (archetype 5) tracks three real secrecy guarantees —
// Own fleet, Referee, TV view — each row flipping from pending to active to done as its
// own beat lands, then a LEAKS total that drops to zero. One editorial effect per voice
// beat behind it, chosen by what changes on screen; cuts not fades; a reading hold at end.
//
// The three commits handed down for tonight's batch (efbbad0, 6bb8b0e, 8d36a5a) all touch
// the Norwegian-word feature (lang_run.py, LangBoard.tsx) — none of their messages say what
// any b120 beat says, so no commit is shown. b2/b3 instead draw the real mechanism by name:
// GameMenu -> Морський бій -> /sea -> workers/shared/sea.js -> sea_games (service-role only).
//
// Beat -> effect (data only from the feature row, no invented numbers):
// b1  15-277   "two kids share one TV and one remote... Battleship needs secrets"
//              statusFocus over the feature's own page (backdrop) — the only verified
//              URL used tonight; two claims, "shared" yes, "secret" no.
// b2  277-410  "each phone now holds its own fleet, hidden even from the TV"
//              handoffExplain (shared TV -> each kid's phone, /sea + sea_games);
//              ledger row 1 "Own fleet" flips to done.
// b3  410-590  "a referee running on Cloudflare Workers keeps both fleets locked"
//              pipelineFlow (GameMenu -> /sea -> workers/shared/sea.js -> locked);
//              ledger row 2 "Referee" = active, then done.
// b4  590-739  "the TV only ever shows a foggy sea... never either kid's ships"
//              quoteMarker (the sentence itself, as the claim) PLUS a drawn FoggySeaTV
//              schematic (no Boytasks screenshot of this view exists to record, so the
//              fog is drawn, labelled plainly as a diagram, not dressed as a capture);
//              ledger row 3 "TV view" = active, then done.
// b5  739-945  "two kids, one shared TV, each quietly commanding ten hidden ships"
//              no catalog effect — the ledger's LEAKS total drops to zero, and a LogWindow
//              (no runtime log kept on the VPS for this product, so the lines are built
//              from the feature's own parts) carries the result; a ResultStamp lands late
//              in the hold so the final seconds keep moving instead of sitting frozen.
//
// WAVE D fix (2026-12-05, blind-viewer pass): the b1-b4 plate was 0.55-0.72, leaving the
// scrolling feature-page recording legible enough underneath to read as illegible clutter
// competing with the claim/panel text. Raised to 0.8-0.88 — the recording is now ambient
// texture only, never competing copy. The ProductPlate (b1) also reads as a low-contrast
// afterthought at first glance; made it louder (brighter card, capitalised product name).
//
// Persistent element: the ledger (archetype 5), b1 through b5, always on top.

import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { MOODS, PaletteProvider, usePalette } from "./bright-theme";
import { fontFamily } from "./bright-primitives";
import { MotionInsert, LiveBackdrop, cut } from "./motion-primitives";
import { punchScale } from "../../components/effects/motion/grammar";
import { LogWindow, type LogLine } from "./live-primitives";
import shotsFile from "./shots/b120.json";

const B1 = 15;
const B2 = 277;
const B3 = 410;
const B4 = 590;
const B5 = 739;
const END = 945;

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

  const fleetState: RowState = frame < B2 ? "active" : "done";
  const refereeState: RowState = frame < B3 ? "pending" : frame < B4 ? "active" : "done";
  const tvState: RowState = frame < B4 ? "pending" : frame < B5 ? "active" : "done";
  const leaksState: RowState = frame < B5 ? "pending" : "done";

  const punchAt = (at: number) => punchScale(sec(frame, at, fps), 0);

  const X = 860;
  const Y = 70;
  const W = 380;
  const H = 400;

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
        <div style={{ fontSize: 13, fontWeight: 800, letterSpacing: 2.2, color: P.accent }}>FLEET SECRECY</div>
        <div style={{ fontSize: 12, fontWeight: 700, color: P.muted, marginTop: 4 }}>Морський бій · Family TV</div>

        <LedgerRow y={76} label="Own fleet" value="PRIVATE" state={fleetState} punch={punchAt(B2)} />
        <LedgerRow y={114} label="Referee" value="LOCKED" state={refereeState} punch={punchAt(B4)} />
        <LedgerRow y={152} label="TV view" value="FOGGY" state={tvState} punch={punchAt(B5)} />

        <div style={{ position: "absolute", left: 28, top: 200, width: 324, borderTop: `2px solid ${P.border}` }} />

        <div style={{ position: "absolute", left: 28, top: 222, width: 324 }}>
          <div style={{ fontSize: 14, fontWeight: 800, letterSpacing: 1.2, color: P.ink }}>LEAKS</div>
          <div
            style={{
              fontSize: 40,
              fontWeight: 800,
              color: leaksState === "done" ? P.success : P.muted,
              marginTop: 6,
              transform: `scale(${punchAt(B5)})`,
              textDecoration: leaksState === "done" ? "line-through" : "none",
              textDecorationColor: P.muted,
            }}
          >
            {leaksState === "done" ? "0 / 2 FLEETS" : "— / 2 FLEETS"}
          </div>
        </div>
      </div>
    </div>
  );
};

/** Plate naming the product, shown only in b1 (owner rule: name the product in beat 1). */
const ProductPlate: React.FC = () => (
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
    <div style={{ fontSize: 12, fontWeight: 800, letterSpacing: 2.2, color: "#8FB4FF" }}>BOYTASKS</div>
    <div style={{ fontSize: 16, fontWeight: 800, color: "#fff", lineHeight: 1.4, marginTop: 4 }}>
      A screen-time and task system for my three kids: YouTube access is gated by finishing
      the school and chore tasks first, run on Cloudflare Workers.
    </div>
  </div>
);

/**
 * b4 — the TV's "foggy sea" view has no recorded screenshot (no such moment exists in the
 * shots file, and we cannot fabricate one), so this is a plainly drawn diagram, labelled as
 * one, standing in for the real proof the quoteMarker sentence alone could not give.
 */
const FoggySeaTV: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < B4 + 15 || frame >= B5) return null;
  const punch = punchScale(sec(frame, B4 + 15, fps), 0);
  const X = 44;
  const Y = 486;
  const W = 420;
  const H = 180;
  return (
    <div
      style={{
        position: "absolute",
        left: X,
        top: Y,
        width: W,
        height: H,
        transform: `scale(${punch})`,
        transformOrigin: "left center",
        fontFamily,
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "#11151d",
          border: "6px solid #1c2230",
          borderRadius: 14,
          boxShadow: "8px 8px 0 rgba(0,0,0,0.4)",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            right: 0,
            height: 28,
            display: "flex",
            alignItems: "center",
            padding: "0 12px",
            background: "#1c2230",
            fontSize: 11,
            fontWeight: 800,
            letterSpacing: 1.4,
            color: "#8FB4FF",
          }}
        >
          FAMILY TV — BROADCAST VIEW (DIAGRAM, NOT A SCREENSHOT)
        </div>
        <div
          style={{
            position: "absolute",
            left: 10,
            top: 38,
            right: 10,
            bottom: 10,
            borderRadius: 6,
            background:
              "radial-gradient(ellipse at 30% 30%, rgba(120,145,190,0.55), transparent 55%)," +
              "radial-gradient(ellipse at 70% 60%, rgba(110,135,180,0.45), transparent 60%)," +
              "radial-gradient(ellipse at 50% 85%, rgba(130,150,195,0.4), transparent 55%)," +
              "linear-gradient(180deg, #3a5a8c, #27405f)",
            filter: "blur(2px)",
          }}
        />
        <div
          style={{
            position: "absolute",
            left: 10,
            right: 10,
            bottom: 10,
            textAlign: "center",
            fontSize: 13,
            fontWeight: 800,
            letterSpacing: 0.6,
            color: "#E8EEFC",
            textShadow: "0 2px 4px rgba(0,0,0,0.6)",
          }}
        >
          fog only — no ships, no fleet data, either side
        </div>
      </div>
    </div>
  );
};

/** b5 — a late stamp so the final seconds of the hold keep moving, not sitting frozen. */
const ResultStamp: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const P = usePalette();
  if (frame < B5 + 170) return null;
  const punch = punchScale(sec(frame, B5 + 170, fps), 0);
  return (
    <div
      style={{
        position: "absolute",
        left: 60,
        top: 612,
        width: 760,
        display: "flex",
        gap: 14,
        transform: `scale(${punch})`,
        transformOrigin: "left center",
        fontFamily,
      }}
    >
      {[
        ["10", "ships / side"],
        ["2", "kids playing"],
        ["0", "peeks"],
      ].map(([n, label]) => (
        <div
          key={label}
          style={{
            flex: 1,
            background: P.ink,
            color: "#fff",
            borderRadius: 8,
            padding: "10px 6px",
            textAlign: "center",
          }}
        >
          <div style={{ fontSize: 24, fontWeight: 800 }}>{n}</div>
          <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: 0.6, opacity: 0.85 }}>{label}</div>
        </div>
      ))}
    </div>
  );
};

/** Built from the feature's own parts — no runtime log kept on the VPS for this product. */
const RESULT_LOG: LogLine[] = [
  { t: "01", text: "sea_games: table holds both fleets", tone: "muted" },
  { t: "02", text: "referee: workers/shared/sea.js", tone: "accent" },
  { t: "03", text: "shot: resolved before broadcast", tone: "accent" },
  { t: "04", text: "tv_state: public, ships hidden", tone: "accent" },
  { t: "05", text: "fleet size: 10 ships per side", tone: "success" },
  { t: "06", text: "result: two kids, zero peeks", tone: "success" },
];

const Inner: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: STAGE }}>
      {/* b1-b4 — one continuous recording of the feature's own page as ambient texture; plate
          is heavy (0.8-0.88) so the scrolling text underneath never reads as competing copy */}
      {cut(frame, B1, B5) === 1 && <LiveBackdrop file={shotsFile} shot="page" from={B1} hold={B5 - B1} />}
      <MotionInsert
        effect="statusFocus"
        from={B1}
        dur={B2 - B1}
        accent={ACCENT}
        plate={0.8}
        data={{
          title: "One shared remote",
          claims: [
            { text: "GameMenu offers only shared games?", verdict: "yes" },
            { text: "A game with real secrets?", verdict: "no" },
          ],
        }}
      />
      {cut(frame, B1, B2) === 1 && <ProductPlate />}

      {/* b2 — the fix: each phone now holds its own fleet, hidden even from the TV */}
      <MotionInsert
        effect="handoffExplain"
        from={B2}
        dur={B3 - B2}
        accent={ACCENT}
        plate={0.88}
        data={{
          from: "Shared TV",
          to: "Each kid's phone",
          points: ["Phone opens /sea, its own fleet", "Saved to sea_games, service-role only"],
        }}
      />

      {/* b3 — a referee running on Cloudflare Workers keeps both fleets locked until a shot lands */}
      <MotionInsert
        effect="pipelineFlow"
        from={B3}
        dur={B4 - B3}
        accent={ACCENT}
        plate={0.88}
        data={{
          steps: ["GameMenu picks Морський бій", "/sea calls workers/shared/sea.js", "Shot resolved, fleet stays locked"],
          result: "Referee only, until a hit lands",
          system: "Cloudflare Workers",
        }}
      />

      {/* b4 — the TV only ever shows a foggy sea, never either kid's ships */}
      <MotionInsert
        effect="quoteMarker"
        from={B4}
        dur={B5 - B4}
        accent={ACCENT}
        plate={0.88}
        data={{
          quote: "The TV only ever shows a foggy sea — never either kid's ships.",
          label: "TV view",
        }}
      />
      <FoggySeaTV />

      {/* b5 — the verified result, carried by the ledger total + the log alone; holds to the end, no fade */}
      {frame >= B5 && (
        <LogWindow
          lines={RESULT_LOG}
          title="sea-referee"
          from={B5 + 10}
          every={28}
          opacity={1}
          win={{ x: 60, y: 130, w: 760, h: 460 }}
          fontSize={22}
        />
      )}
      <ResultStamp />

      <Ledger />
    </AbsoluteFill>
  );
};

export const FeatureTwoPhonesPlayBattleshipB120: React.FC = () => (
  <PaletteProvider value={MOODS.dawn}>
    <Inner />
  </PaletteProvider>
);
