import React from "react";
import { AbsoluteFill } from "remotion";
import {
  BLUE_SPOTLIGHT_TL,
  CHARCOAL_STUDIO_BG,
  CREAM_BG,
  CRIMSON_BG,
  CRIMSON_SPOTLIGHT_BR,
  CRIMSON_STUDIO_BG,
  ESPRESSO_BG,
  lerp,
  STUDIO_WHITE,
  VIDEO_HEIGHT,
  VIDEO_WIDTH,
} from "./tokens";

// ============================================================================
// CORNER SPOTLIGHT BACKDROP (Default: "espresso", 0% grain, overscan-safe)
// ============================================================================
export const CornerSpotlightBackdrop: React.FC<{
  mode?: "blue" | "crimson" | "white" | "espresso" | "cream" | "charcoal" | "crimsonStudio";
  tintBlueProgress?: number;
  /** Darkened charcoal variant for outro frames (used when mode="charcoal"). */
  outro?: boolean;
  /** Backlight glow intensity 0.4..1.0 (used when mode="crimsonStudio"). */
  hotGlow?: number;
  spotScale?: number;
  spotShiftX?: number;
  spotShiftY?: number;
  style?: React.CSSProperties;
}> = ({
  mode = "espresso",
  tintBlueProgress = 0,
  outro = false,
  hotGlow = 1,
  spotScale = 1,
  spotShiftX = 0,
  spotShiftY = 0,
  style,
}) => {
  let background = ESPRESSO_BG;
  if (mode === "white") background = STUDIO_WHITE;
  else if (mode === "blue") background = BLUE_SPOTLIGHT_TL;
  else if (mode === "crimson") background = CRIMSON_SPOTLIGHT_BR;
  else if (mode === "cream") background = CREAM_BG;
  else if (mode === "charcoal") {
    background = outro
      ? "radial-gradient(ellipse 105% 78% at 32% 84%, #262626 0%, #1A1A1A 40%, #121212 76%, #080808 100%)"
      : CHARCOAL_STUDIO_BG;
  } else if (mode === "crimsonStudio") {
    const glowA = Math.min(1, Math.max(0.4, hotGlow));
    background =
      hotGlow === 1
        ? CRIMSON_STUDIO_BG
        : [
            `radial-gradient(ellipse 110% 52% at 38% 92%, rgba(227,1,1,${glowA.toFixed(2)}) 0%, rgba(213,1,2,${(glowA * 0.65).toFixed(2)}) 40%, rgba(140,0,1,0) 78%)`,
            `radial-gradient(ellipse 72% 62% at 96% 8%, #580000 0%, #6A0001 38%, rgba(140,0,1,0) 80%)`,
            `radial-gradient(ellipse 90% 80% at 14% 38%, #C50102 0%, #AA0102 36%, #8C0001 74%, #590000 100%)`,
          ].join(", ");
  } else if (mode === "espresso") {
    background = ESPRESSO_BG;
  }

  if (mode === "white" && tintBlueProgress > 0.005) {
    const r = Math.round(lerp(252, 197, tintBlueProgress));
    const g = Math.round(lerp(252, 224, tintBlueProgress));
    const b = Math.round(lerp(252, 248, tintBlueProgress));
    background = `rgb(${r}, ${g}, ${b})`;
  }

  const minOverscan = Math.max(
    1,
    1 + (Math.abs(spotShiftX) / (VIDEO_WIDTH / 2)) * 1.05,
    1 + (Math.abs(spotShiftY) / (VIDEO_HEIGHT / 2)) * 1.05
  );
  const safeScale = Math.max(spotScale, minOverscan);
  const hasMotion =
    Math.abs(safeScale - 1) > 0.001 ||
    Math.abs(spotShiftX) > 0.1 ||
    Math.abs(spotShiftY) > 0.1;

  return (
    <AbsoluteFill
      style={{
        background,
        pointerEvents: "none",
        transform: hasMotion
          ? `translate3d(${spotShiftX.toFixed(1)}px, ${spotShiftY.toFixed(1)}px, 0) scale(${safeScale.toFixed(4)})`
          : undefined,
        ...style,
      }}
    />
  );
};

// ============================================================================
// CRIMSON-ESPRESSO MOOD LAYER (Dramatic negation / shock backdrop)
// ============================================================================
export const CrimsonMoodLayer: React.FC<{
  opacity: number;
  zIndex?: number;
}> = ({ opacity, zIndex = 0 }) => {
  if (opacity <= 0.005) return null;
  return (
    <AbsoluteFill
      style={{
        background: CRIMSON_BG,
        opacity,
        zIndex,
        pointerEvents: "none",
      }}
    />
  );
};
