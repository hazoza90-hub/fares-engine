import { Easing, interpolate } from "remotion";
import { loadFont as loadIbmArabic } from "@remotion/google-fonts/IBMPlexSansArabic";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { loadFont as loadAmiri } from "@remotion/google-fonts/Amiri";

// ============================================================================
// LOCKED TYPOGRAPHY LOADERS
// ============================================================================
export const { fontFamily: FONT_AR } = loadIbmArabic("normal", {
  weights: ["600", "700"],
  subsets: ["arabic"],
});

export const { fontFamily: FONT_EN } = loadInter("normal", {
  weights: ["600", "700"],
  subsets: ["latin"],
});

export const { fontFamily: FONT_QURAN } = loadAmiri("normal", {
  weights: ["400", "700"],
  subsets: ["arabic"],
});

// ============================================================================
// LOCKED COLOR SYSTEM & GRADIENTS (CHANNEL_STYLE_BIBLE)
// ============================================================================
export const ESPRESSO_BG =
  "radial-gradient(circle at 50% 42%, #442B1D 0%, #2C1B12 58%, #21140D 100%)";

export const CRIMSON_BG =
  "radial-gradient(circle at 50% 42%, #6E1616 0%, #3A0B0B 58%, #1B0505 100%)";

export const CREAM_BG =
  "radial-gradient(circle at 50% 42%, #F4EEE4 0%, #E7DFD2 62%, #DCD2C3 100%)";

export const LIGHT_FLASH_BG =
  "radial-gradient(circle at 50% 45%, #FFF8EA 0%, #F5D8A8 55%, rgba(245,216,168,0) 100%)";

export const COLORS = {
  creamText: "#FAF5EE",
  creamTextSoft: "rgba(250,245,238,0.88)",
  gold: "#F5D8A8",
  goldBorder: "#C9A25B",
  goldBorderSoft: "rgba(201,162,91,0.55)",
  crimson: "#D23434",
  crimsonGlow: "rgba(210,52,52,0.85)",
  goldGlow: "rgba(245,216,168,0.62)",
  darkText: "#2A1910",
  darkTextSub: "#442B1D",
  bronzeText: "#8A5A36",
  bronzeActive: "#9A5B22",
  bronzeSoft: "#6E4B32",
  greenBadge: "#2E7D4F",
  darkFade: "#120A06",
} as const;

// ============================================================================
// LOCKED VIDEO FORMAT & GOLDEN-MIDDLE PHYSICS
// ============================================================================
export const VIDEO_WIDTH = 1080;
export const VIDEO_HEIGHT = 1920;
export const VIDEO_FPS = 60;

export const PAN_SEC = 0.50;
export const OTS_SEC = 0.55;
export const IRIS_SEC = 0.58;
export const FLASH_SEC = 0.38;
export const WORD_FADE_SEC = 0.16;
export const MAX_CAM_BLUR = 7;

export const midSmooth = Easing.bezier(0.38, 0.0, 0.28, 1.0);
export const gentleSin = Easing.inOut(Easing.sin);
export const softOut = Easing.bezier(0.22, 0.08, 0.22, 1.0);
export const SPRING_MID = { damping: 18, stiffness: 175, mass: 0.78 };

// ============================================================================
// MATH & TIMING HELPERS
// ============================================================================
export function prog(
  t: number,
  start: number,
  end: number,
  ease: (input: number) => number = midSmooth
): number {
  return interpolate(t, [start, end], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: ease,
  });
}

export function lerp(a: number, b: number, p: number): number {
  return a + (b - a) * p;
}

export function band(
  t: number,
  inStart: number,
  inEnd: number,
  outStart: number,
  outEnd: number
): number {
  return (
    prog(t, inStart, inEnd, softOut) *
    (1 - prog(t, outStart, outEnd, softOut))
  );
}

// ============================================================================
// SHARED DATA TYPES
// ============================================================================
export type ArToken = {
  text: string;
  at: number;
  size?: number;
  gold?: boolean;
  neg?: boolean;
  strike?: boolean;
};

export type EnToken = {
  text: string;
  at: number;
  gold?: boolean;
  neg?: boolean;
};

export type QuranWord = {
  text: string;
  startSec: number;
  endSec: number;
};

export type InfoCardItem = {
  titleAr: string;
  titleEn: string;
  bodyAr: string;
  meta?: string;
  footerEn?: string;
};

export type CameraStation = {
  startSec: number;
  x: number;
  y?: number;
};

export type CameraPose = {
  x: number;
  y: number;
  scale: number;
};

export type ParallaxOrb = {
  x: number;
  y: number;
  r: number;
  op: number;
};

export type SfxName =
  | "whoosh_deep"
  | "air_swipe"
  | "wood_pop"
  | "cinema_boom"
  | "iris_organic"
  | "warm_chime";

export type SfxCue = {
  atSec: number;
  sfx: SfxName;
  volume?: number;
  durationSec?: number;
};
