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

// Optional forensic spotlight palette tokens (alongside Warm Espresso/Cream defaults)
export const BLUE_SPOTLIGHT_TL =
  "radial-gradient(ellipse 98% 82% at 12% 10%, #037AFA 0%, #026DE0 32%, #0362C8 56%, #024C9D 100%)";

export const CRIMSON_SPOTLIGHT_BR =
  "radial-gradient(ellipse 96% 84% at 92% 88%, #B80102 0%, #A90304 34%, #88080A 64%, #670E0E 100%)";

export const STUDIO_WHITE = "#FCFCFC";

// Optional studio backdrop tokens from fares_ref_3_mosques (alongside Warm Espresso/Cream defaults)
export const CHARCOAL_STUDIO_BG =
  "radial-gradient(ellipse 105% 78% at 32% 84%, #353535 0%, #272727 40%, #212121 76%, #161616 100%)";

export const CRIMSON_STUDIO_BG = [
  "radial-gradient(ellipse 110% 52% at 38% 92%, rgba(227,1,1,1.00) 0%, rgba(213,1,2,0.65) 40%, rgba(140,0,1,0) 78%)",
  "radial-gradient(ellipse 72% 62% at 96% 8%, #580000 0%, #6A0001 38%, rgba(140,0,1,0) 80%)",
  "radial-gradient(ellipse 90% 80% at 14% 38%, #C50102 0%, #AA0102 36%, #8C0001 74%, #590000 100%)",
].join(", ");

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

/** @deprecated Legacy v1 open-world camera pan duration. Use CameraZoom / AxisWhipSwap / CornerSpotlightBackdrop instead. */
export const PAN_SEC = 0.50;
export const OTS_SEC = 0.55;
export const IRIS_SEC = 0.58;
export const FLASH_SEC = 0.38;
export const WORD_FADE_SEC = 0.16;
export const WHIP_SEC = 0.36;
export const SILHOUETTE_STROBE_SEC = 0.15;
/** @deprecated Legacy v1 open-world camera blur cap. Use CameraZoom / AxisWhipSwap / CornerSpotlightBackdrop instead. */
export const MAX_CAM_BLUR = 7;

// ============================================================================
// NAMED PHYSICS PRESETS (Exact measured values from approved benchmarks)
// ============================================================================
/** Medium slam scale multiplier (measured in 3nccz benchmark). */
export const SLAM_MEDIUM = 1.65;
/** Dramatic slam scale multiplier (measured in fares_ref_1_niqab S04). */
export const SLAM_DRAMATIC = 2.88;
/** Fast whip transition duration alias (= WHIP_SEC, 0.36s). */
export const WHIP_SNAP_SEC = WHIP_SEC;
/** Cinematic whip-pan duration (23f @ 30fps, measured in fares_ref_1_niqab T14b). */
export const WHIP_CINEMATIC_SEC = 0.77;
/** Rhythmic beat-synced camera impact bump duration (~0.267s at 30fps). */
export const IMPULSE_BUMP_FRAMES_30 = 8;
/** Rack-focus DoF bokeh blur (>11x sharpness drop, fares_ref_1_niqab S03c->S04). */
export const RACK_FOCUS_BLUR_PX = 16;
/** Linear fade-to-black outro duration (22f @ 30fps, fares_ref_1_niqab T15). */
export const FADE_TO_BLACK_SEC = 0.733;
/** Fast linear fade-to-black outro duration (20f @ 30fps, fares_ref_3_mosques S11). */
export const FADE_TO_BLACK_FAST_SEC = 0.667;
/** Cumulative epic Z-dolly zoom preset (measured in fares_ref_3_mosques S03: 1.000x -> 4.349x). */
export const ZOOM_EPIC_DOLLY = 4.35;
/** Default bottom alpha feather percentage for cutout blends (fares_ref_3_mosques S04). */
export const BOTTOM_FEATHER_DEFAULT_PCT = 22;
/** Default Gaussian blur radius (px @1080w) for color-matched self-glow halos (fares_ref_3_mosques S09). */
export const SELF_GLOW_BLUR_PX = 50;

export const midSmooth = Easing.bezier(0.38, 0.0, 0.28, 1.0);
export const gentleSin = Easing.inOut(Easing.sin);
export const softOut = Easing.bezier(0.22, 0.08, 0.22, 1.0);
/** Aggressive overshoot-free whip curve (promoted from 3nccz benchmark). */
export const whipExp = Easing.bezier(0.76, 0.0, 0.24, 1.0);
/** Heavy ease-out deceleration landing curve, 0% overshoot (promoted from 3nccz benchmark). */
export const heavyEaseOut = Easing.bezier(0.16, 1.0, 0.30, 1.0);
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

export interface CameraZoomKeyframe {
  frame: number;
  scale: number;
  x?: number;
  y?: number;
  easing?: (t: number) => number;
}

export interface CameraImpulseBump {
  startFrame: number;
  peakFrame: number;
  endFrame: number;
  /** Persistent horizontal delta (px @1080p) added across startFrame -> endFrame. */
  dxPx: number;
  /** Transient blur peak (SVG stdDeviation X @1080p). */
  blurPeak: number;
}

/** Per-frame affine/similarity camera track tuple: [frame, cum_scale, cum_tx_pct, cum_ty_pct]. */
export type CamTrackPoint = [number, number, number, number];
/** Backward-compatible alias for CamTrackPoint. */
export type CamTrackSample = CamTrackPoint;

export type CharacterShadowMode = "glow" | "directional" | "none";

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
  | "warm_chime"
  | "whip_fast"
  | "heavy_slam"
  | "soft_pop"
  | "card_slide"
  | "strobe_hit"
  | "pixel_materialize"
  | "niqab_sub_boom"
  | "niqab_sub_swell"
  | "niqab_sub_whoosh";

export type SfxCue = {
  atSec: number;
  sfx: SfxName;
  volume?: number;
  durationSec?: number;
};
