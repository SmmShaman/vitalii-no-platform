/**
 * PhotoCredit — small author line for the picture on screen (owner rule, 2026-12-27).
 * Bottom right, under the identity bar and above the frame edge.
 */
import React from "react";
import { useVideoConfig } from "remotion";
import { typography } from "../design-system";

/** Credits for these pictures, without repeats ('' when none needs one). */
export function creditFor(
  srcs: (string | undefined)[],
  credits: Record<string, string> | undefined,
): string {
  if (!credits) return "";
  const found = srcs
    .filter((s): s is string => !!s)
    .map((s) => credits[decodeURIComponent(s.split("/").pop() || "")])
    .filter(Boolean);
  return [...new Set(found)].join(" · ");
}

export const PhotoCredit: React.FC<{ text: string }> = ({ text }) => {
  const { width, height } = useVideoConfig();
  if (!text) return null;
  const isVertical = height > width;
  return (
    <div
      style={{
        position: "absolute",
        bottom: isVertical ? 150 : 22,
        right: isVertical ? 40 : 36,
        maxWidth: isVertical ? "88%" : "70%",
        zIndex: 25,
        padding: "4px 12px",
        borderRadius: 6,
        background: "rgba(0,0,0,0.55)",
        color: "rgba(255,255,255,0.88)",
        fontFamily: typography.fontFamily.primary,
        fontSize: 22,
        lineHeight: 1.25,
        textAlign: "right",
      }}
    >
      {`Foto: ${text}`}
    </div>
  );
};
