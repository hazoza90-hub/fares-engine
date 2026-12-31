import React from "react";
import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import {
  band,
  CameraImpulseBump,
  CameraPose,
  CameraStation,
  CameraZoomKeyframe,
  CamTrackPoint,
  CharacterShadowMode,
  COLORS,
  CRIMSON_BG,
  FLASH_SEC,
  heavyEaseOut,
  IRIS_SEC,
  lerp,
  LIGHT_FLASH_BG,
  MAX_CAM_BLUR,
  midSmooth,
  OTS_SEC,
  PAN_SEC,
  ParallaxOrb,
  prog,
  softOut,
  SPRING_MID,
  VIDEO_HEIGHT,
  VIDEO_WIDTH,
  whipExp,
} from "./tokens";

// ============================================================================
// AMBIENT PARALLAX LAYER (0.45x camera speed -> tactile 3D AE depth feel)
// Warm radial sand-gold depth orbs + ultra-faint dot-grid across full 2D world
// ============================================================================
const DEFAULT_PARALLAX_ORBS: ParallaxOrb[] = [
  { x: 220, y: 420, r: 260, op: 0.08 },
  { x: 960, y: 1280, r: 340, op: 0.06 },
  { x: 1580, y: 140, r: 320, op: 0.09 },
  { x: 2100, y: 980, r: 280, op: 0.07 },
  { x: 640, y: -180, r: 220, op: 0.06 },
  { x: 2780, y: 620, r: 340, op: 0.07 },
  { x: 3520, y: 1120, r: 300, op: 0.08 },
  { x: 4250, y: 380, r: 360, op: 0.06 },
  { x: 5100, y: 920, r: 320, op: 0.08 },
  { x: 5980, y: 460, r: 350, op: 0.07 },
  { x: 6820, y: 1180, r: 310, op: 0.08 },
  { x: 7550, y: 540, r: 290, op: 0.06 },
];

/** @deprecated Legacy v1 ambient parallax layer. Use CameraZoom / AxisWhipSwap / CornerSpotlightBackdrop instead. */
export const AmbientParallaxLayer: React.FC<{
  camX: number;
  camY: number;
  scale: number;
  worldWidth?: number;
  worldHeight?: number;
  orbs?: ParallaxOrb[];
}> = ({
  camX,
  camY,
  scale,
  worldWidth = 9000,
  worldHeight = 4000,
  orbs = DEFAULT_PARALLAX_ORBS,
}) => {
  const px = -camX * 0.45;
  const py = -camY * 0.45;
  const pScale = 1 + (scale - 1) * 0.35;

  const gridW = worldWidth + 1000;
  const gridH = worldHeight + 1400;

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        transformOrigin: `${VIDEO_WIDTH / 2}px ${VIDEO_HEIGHT / 2}px`,
        transform: `scale(${pScale.toFixed(4)})`,
        pointerEvents: "none",
        zIndex: 1,
      }}
    >
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: worldWidth,
          height: worldHeight,
          transform: `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0px)`,
        }}
      >
        {orbs.map((o, i) => (
          <div
            key={i}
            style={{
              position: "absolute",
              left: o.x - o.r,
              top: o.y - o.r,
              width: o.r * 2,
              height: o.r * 2,
              borderRadius: "50%",
              background: `radial-gradient(circle, rgba(245,216,168,${o.op}) 0%, rgba(245,216,168,0) 70%)`,
            }}
          />
        ))}
        <svg
          width={gridW}
          height={gridH}
          style={{ position: "absolute", left: -500, top: -700, opacity: 0.055 }}
        >
          <defs>
            <pattern
              id="livingWorldDepthDots"
              width="120"
              height="120"
              patternUnits="userSpaceOnUse"
            >
              <circle cx="60" cy="60" r="2.2" fill="#F5D8A8" />
            </pattern>
          </defs>
          <rect width={gridW} height={gridH} fill="url(#livingWorldDepthDots)" />
        </svg>
      </div>
    </div>
  );
};

// ============================================================================
// LIVING CAMERA 2D (True 2D Open-World Camera: X + Y + Scale + Velocity Blur)
// Moves smoothly across 2D stations with ZERO vertical dividers.
// ============================================================================
/** @deprecated Legacy v1 2D open-world camera rig. Use CameraZoom / AxisWhipSwap / CornerSpotlightBackdrop instead. */
export const LivingCamera2D: React.FC<{
  pose: CameraPose;
  prevPose: CameraPose;
  canvasWidth?: number;
  canvasHeight?: number;
  maxBlur?: number;
  blurMultiplier?: number;
  zIndex?: number;
  children: React.ReactNode;
}> = ({
  pose,
  prevPose,
  canvasWidth = 9000,
  canvasHeight = 4000,
  maxBlur = MAX_CAM_BLUR,
  blurMultiplier = 0.055,
  zIndex = 5,
  children,
}) => {
  const { fps } = useVideoConfig();
  // Normalize per-frame deltas to 60fps baseline so 30fps Draft & 60fps Master match identically
  const fpsNorm = fps / 60;
  const vel =
    Math.hypot((pose.x - prevPose.x) * fpsNorm, (pose.y - prevPose.y) * fpsNorm) +
    Math.abs((pose.scale - prevPose.scale) * fpsNorm) * 260;
  const camBlur = Math.min(maxBlur, vel * blurMultiplier);

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        transformOrigin: `${VIDEO_WIDTH / 2}px ${VIDEO_HEIGHT / 2}px`,
        transform: `scale(${pose.scale.toFixed(4)})`,
        filter: camBlur > 0.25 ? `blur(${camBlur.toFixed(2)}px)` : undefined,
        zIndex,
      }}
    >
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: canvasWidth,
          height: canvasHeight,
          transform: `translate3d(${(-pose.x).toFixed(1)}px, ${(-pose.y).toFixed(1)}px, 0px)`,
        }}
      >
        {children}
      </div>
    </div>
  );
};

// ============================================================================
// LIVING CAMERA 3D (True 2.5D / 3D Perspective Camera Rig — AE 3D Camera Feel!)
// - Real CSS 3D perspective (950px) + optical Z-dolly zoom from pose.scale
// - Dynamic velocity-coupled 3D banking (rotateY ±9.5°, rotateX ±5.5°)
// - Dramatic 3D Z-arc pull-out during station swoops (up to -230px)
// - Subtle continuous binocular 3D orbit (±2.6° yaw, ±1.1° pitch) so multi-plane
//   Z layers (Text +42px, PopAssets +60px, Characters 0px, BehindText -195px)
//   visibly separate in parallax even during zooms!
// ============================================================================
/** @deprecated Legacy v1 3D open-world camera rig. Use CameraZoom / AxisWhipSwap / CornerSpotlightBackdrop instead. */
export const LivingCamera3D: React.FC<{
  pose: CameraPose;
  prevPose: CameraPose;
  canvasWidth?: number;
  canvasHeight?: number;
  perspective?: number;
  maxBlur?: number;
  blurMultiplier?: number;
  bankStrengthY?: number;
  bankStrengthX?: number;
  maxRotY?: number;
  maxRotX?: number;
  zArcMax?: number;
  orbitYawDeg?: number;
  orbitPitchDeg?: number;
  zIndex?: number;
  children: React.ReactNode;
}> = ({
  pose,
  prevPose,
  canvasWidth = 9000,
  canvasHeight = 4000,
  perspective = 950,
  maxBlur = MAX_CAM_BLUR,
  blurMultiplier = 0.055,
  bankStrengthY = 0.24,
  bankStrengthX = 0.14,
  maxRotY = 9.5,
  maxRotX = 5.5,
  zArcMax = 230,
  orbitYawDeg = 2.6,
  orbitPitchDeg = 1.1,
  zIndex = 5,
  children,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  // Normalize per-frame deltas to 60fps baseline so 30fps Draft & 60fps Master match identically!
  const fpsNorm = fps / 60;
  const dx60 = (pose.x - prevPose.x) * fpsNorm;
  const dy60 = (pose.y - prevPose.y) * fpsNorm;
  const dScale60 = (pose.scale - prevPose.scale) * fpsNorm;
  const speed60 = Math.hypot(dx60, dy60);
  const vel = speed60 + Math.abs(dScale60) * 260;
  const camBlur = Math.min(maxBlur, vel * blurMultiplier);

  // Dynamic 3D camera banking during station swoops + subtle continuous binocular 3D orbit
  const bankY = Math.max(-maxRotY, Math.min(maxRotY, -dx60 * bankStrengthY));
  const bankX = Math.max(-maxRotX, Math.min(maxRotX, dy60 * bankStrengthX));
  const orbitY = Math.sin(t * 0.62) * orbitYawDeg;
  const orbitX = Math.cos(t * 0.44) * orbitPitchDeg;
  const rotY = bankY + orbitY;
  const rotX = bankX + orbitX;

  // True optical Z-dolly derived from pose.scale + 3D Z-arc pull-out during fast transitions!
  const clampedScale = Math.max(0.55, pose.scale);
  const zDolly = perspective * (1 - 1 / clampedScale);
  const zArc = -Math.min(zArcMax, speed60 * 4.4);
  const totalZ = zDolly + zArc;

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        perspective: `${perspective}px`,
        perspectiveOrigin: `${VIDEO_WIDTH / 2}px ${VIDEO_HEIGHT / 2}px`,
        filter: camBlur > 0.25 ? `blur(${camBlur.toFixed(2)}px)` : undefined,
        zIndex,
      }}
    >
      <style>{`.living-cam-3d-world > div, .living-cam-3d-world > div > div { transform-style: preserve-3d; }`}</style>
      <div
        className="living-cam-3d-world"
        style={
          {
            position: "absolute",
            top: 0,
            left: 0,
            width: canvasWidth,
            height: canvasHeight,
            transformStyle: "preserve-3d",
            transformOrigin: `${VIDEO_WIDTH / 2}px ${VIDEO_HEIGHT / 2}px`,
            transform: `translateZ(${totalZ.toFixed(1)}px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) translate3d(${(-pose.x).toFixed(1)}px, ${(-pose.y).toFixed(1)}px, 0px)`,
            "--cam-text-z": "42px",
            "--cam-behind-z": "-195px",
            "--cam-pop-z": "60px",
            "--cam-card-z": "75px",
          } as React.CSSProperties
        }
      >
        {children}
      </div>
    </div>
  );
};

// ============================================================================
// OPEN-WORLD CANVAS (Legacy linear helper kept for backward compatibility)
// ============================================================================
function evaluateCameraPos(
  t: number,
  stations: CameraStation[],
  panSec: number
): { x: number; y: number } {
  if (stations.length === 0) return { x: 0, y: 0 };
  let x = stations[0].x;
  let y = stations[0].y ?? 0;

  for (let i = 1; i < stations.length; i++) {
    const prev = stations[i - 1];
    const cur = stations[i];
    const p = prog(t, cur.startSec, cur.startSec + panSec, midSmooth);
    x += (cur.x - prev.x) * p;
    y += ((cur.y ?? 0) - (prev.y ?? 0)) * p;
  }

  return { x, y };
}

/** @deprecated Legacy v1 open-world canvas wrapper. Use CameraZoom / AxisWhipSwap / CornerSpotlightBackdrop instead. */
export const OpenWorldCanvas: React.FC<{
  stations: CameraStation[];
  panSec?: number;
  scale?: number;
  canvasWidth?: number;
  canvasHeight?: number;
  blurMultiplier?: number;
  maxBlur?: number;
  children: React.ReactNode;
}> = ({
  stations,
  panSec = PAN_SEC,
  scale = 1,
  canvasWidth,
  canvasHeight = VIDEO_HEIGHT,
  blurMultiplier = 0.055,
  maxBlur = MAX_CAM_BLUR,
  children,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const prevT = Math.max(0, t - 1 / fps);

  const cur = evaluateCameraPos(t, stations, panSec);
  const prev = evaluateCameraPos(prevT, stations, panSec);
  const vel = Math.hypot(cur.x - prev.x, cur.y - prev.y);
  const camBlur = Math.min(maxBlur, vel * blurMultiplier);

  const maxStationX = stations.reduce((m, s) => Math.max(m, s.x), 0);
  const resolvedWidth = canvasWidth ?? Math.max(VIDEO_WIDTH, maxStationX + 2000);

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        transformOrigin: `${VIDEO_WIDTH / 2}px ${VIDEO_HEIGHT / 2}px`,
        transform: `scale(${scale.toFixed(4)})`,
        filter: camBlur > 0.25 ? `blur(${camBlur.toFixed(2)}px)` : undefined,
      }}
    >
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: resolvedWidth,
          height: canvasHeight,
          transform: `translate3d(${(-cur.x).toFixed(1)}px, ${(-cur.y).toFixed(1)}px, 0px)`,
        }}
      >
        {children}
      </div>
    </div>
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

// ============================================================================
// CIRCULAR IRIS WIPE (0.58s locked — ONLY for Quran/Hadith & Cream<->Espresso)
// ============================================================================
export const CircularIrisWipe: React.FC<{
  startSec: number;
  durationSec?: number;
  originX?: string;
  originY?: string;
  mode?: "open" | "close";
  background?: string;
  zIndex?: number;
  children: React.ReactNode;
}> = ({
  startSec,
  durationSec = IRIS_SEC,
  originX = "50%",
  originY = "50%",
  mode = "open",
  background,
  zIndex = 20,
  children,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  if (mode === "open" && t < startSec) return null;

  const p = prog(t, startSec, startSec + durationSec, midSmooth);
  const radius = mode === "open" ? p * 155 : (1 - p) * 155;
  const done = t >= startSec + durationSec + 0.02;

  if (mode === "close" && done) return null;

  return (
    <AbsoluteFill
      style={{
        background,
        clipPath:
          mode === "open" && done
            ? undefined
            : `circle(${radius.toFixed(1)}% at ${originX} ${originY})`,
        zIndex,
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

// ============================================================================
// LIGHT FLASH REVEAL (0.38s locked warm gold/white transition flash)
// ============================================================================
export const LightFlashReveal: React.FC<{
  startSec: number;
  durationSec?: number;
  peakOpacity?: number;
  zIndex?: number;
}> = ({
  startSec,
  durationSec = FLASH_SEC,
  peakOpacity = 0.85,
  zIndex = 80,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  const inEnd = startSec + durationSec * 0.42;
  const outStart = startSec + durationSec * 0.5;
  const outEnd = startSec + durationSec;
  const op = band(t, startSec, inEnd, outStart, outEnd) * peakOpacity;

  if (op <= 0.005) return null;

  return (
    <AbsoluteFill
      style={{
        background: LIGHT_FLASH_BG,
        opacity: op,
        zIndex,
        pointerEvents: "none",
      }}
    />
  );
};

// ============================================================================
// OVER-THE-SHOULDER HERO (0.55s locked foreground OTS entrance)
// Pass either `progress` (0..1) or `startSec`/`endSec`.
// ============================================================================
export const OverTheShoulderHero: React.FC<{
  src?: string;
  progress?: number;
  startSec?: number;
  endSec?: number;
  otsSec?: number;
  height?: number;
  fromX?: number;
  toX?: number;
  bottom?: number;
  zIndex?: number;
}> = ({
  src = "assets/hero_back_ots.png",
  progress,
  startSec,
  endSec,
  otsSec = OTS_SEC,
  height = 900,
  fromX = -360,
  toX = -25,
  bottom = 0,
  zIndex = 22,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  let p = progress ?? 0;
  if (progress === undefined && startSec !== undefined) {
    if (endSec !== undefined) {
      p = band(t, startSec, startSec + otsSec, endSec - otsSec, endSec);
    } else {
      p = prog(t, startSec, startSec + otsSec, midSmooth);
    }
  }

  if (p <= 0.01) return null;

  return (
    <div
      style={{
        position: "absolute",
        left: lerp(fromX, toX, p),
        bottom,
        opacity: p,
        filter: "drop-shadow(0 28px 46px rgba(0,0,0,0.72))",
        zIndex,
        pointerEvents: "none",
      }}
    >
      <Img src={staticFile(src)} style={{ height, width: "auto" }} />
    </div>
  );
};

// ============================================================================
// PROHIBITION STAMP (Vector red prohibition circle + slash)
// Supports classic ("filled" | "classic" | "outlined") and beveled "glossy3d".
// ============================================================================
export const ProhibitionStamp: React.FC<{
  size?: number;
  progress?: number;
  left?: number | string;
  top?: number | string;
  variant?: "filled" | "outlined" | "classic" | "glossy3d";
  slamFromScale?: number;
  slamStartFrame?: number;
  settleFrame?: number;
  aspectY?: number;
  blurStrength?: number;
  filterId?: string;
  zIndex?: number;
}> = ({
  size = 165,
  progress,
  left = "50%",
  top = "12.7%",
  variant = "filled",
  slamFromScale,
  slamStartFrame,
  settleFrame,
  aspectY = 0.88,
  blurStrength = 85,
  filterId = "prohib_glossy3d_slam",
  zIndex = 20,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const useSlamFrames =
    slamStartFrame !== undefined && settleFrame !== undefined;

  if (useSlamFrames && frame < slamStartFrame) return null;

  let p = progress ?? 1;
  let slamBlur = 0;

  if (useSlamFrames) {
    const fpsNorm = fps / 60;
    p = interpolate(frame, [slamStartFrame, settleFrame], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: heavyEaseOut,
    });
    const pPrev = interpolate(frame - 1, [slamStartFrame, settleFrame], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: heavyEaseOut,
    });
    const vel = Math.abs(p - pPrev) * fpsNorm;
    const impactFrames = Math.max(1, Math.round(5 * fpsNorm));
    slamBlur =
      variant === "glossy3d"
        ? frame < slamStartFrame + impactFrames
          ? Math.max(8, vel * (blurStrength + 10))
          : Math.min(18, vel * blurStrength)
        : 0;
  }

  const resolvedOp = useSlamFrames
    ? Math.min(1, (frame - slamStartFrame + 1) / Math.max(1, Math.round(3 * (fps / 60))))
    : p;

  if (!useSlamFrames && p <= 0.05) return null;

  const isGlossy = variant === "glossy3d";
  const resolvedScale =
    slamFromScale !== undefined
      ? lerp(slamFromScale, 1.0, p)
      : isGlossy
        ? lerp(1.65, 1.0, p)
        : 0.7 + 0.35 * p;

  if (isGlossy) {
    const gradId = (name: string) => `${filterId}_${name}`;
    return (
      <DirectionalBlurFilter
        filterId={filterId}
        blurX={slamBlur}
        blurY={slamBlur}
        style={{
          position: "absolute",
          left,
          top,
          width: size,
          height: size,
          opacity: resolvedOp,
          transform: `translate(-50%, -50%) scale(${resolvedScale.toFixed(4)}) scale(1, ${aspectY})`,
          transformOrigin: "50% 50%",
          zIndex,
          pointerEvents: "none",
        }}
      >
        <svg viewBox="0 0 240 240" width={size} height={size} style={{ overflow: "visible" }}>
          <defs>
            <linearGradient id={gradId("core")} x1="20%" y1="10%" x2="85%" y2="92%">
              <stop offset="0%" stopColor="#F14E2A" />
              <stop offset="28%" stopColor="#E74020" />
              <stop offset="65%" stopColor="#DE2A05" />
              <stop offset="100%" stopColor="#B81E00" />
            </linearGradient>
            <linearGradient id={gradId("spec")} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FFD2C4" stopOpacity="0.88" />
              <stop offset="45%" stopColor="#FF7C5A" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#E74020" stopOpacity="0" />
            </linearGradient>
            <linearGradient id={gradId("rim")} x1="15%" y1="15%" x2="90%" y2="95%">
              <stop offset="0%" stopColor="#FF5F3A" />
              <stop offset="55%" stopColor="#C02100" />
              <stop offset="100%" stopColor="#7C1100" />
            </linearGradient>
            <filter id={gradId("shadow")} x="-25%" y="-25%" width="150%" height="150%">
              <feDropShadow dx="4" dy="8" stdDeviation="7" floodColor="#3A0A00" floodOpacity="0.34" />
            </filter>
            <mask id={gradId("mask")}>
              <rect width="240" height="240" fill="black" />
              <circle cx="120" cy="120" r="102" fill="white" />
              <circle cx="120" cy="120" r="76" fill="black" />
              <g transform="rotate(42 120 120)">
                <rect x="26" y="106" width="188" height="28" rx="6" fill="white" />
              </g>
            </mask>
          </defs>

          <g filter={`url(#${gradId("shadow")})`}>
            <g transform="translate(2, 5)" mask={`url(#${gradId("mask")})`}>
              <rect width="240" height="240" fill="#8D1400" />
            </g>
            <g mask={`url(#${gradId("mask")})`}>
              <rect width="240" height="240" fill={`url(#${gradId("core")})`} />
              <circle
                cx="120"
                cy="120"
                r="102"
                fill="none"
                stroke={`url(#${gradId("rim")})`}
                strokeWidth="6"
              />
              <circle
                cx="120"
                cy="120"
                r="76"
                fill="none"
                stroke="#8C1500"
                strokeWidth="5"
                opacity="0.55"
              />
              <path
                d="M 42 84 A 86 86 0 0 1 164 36"
                fill="none"
                stroke={`url(#${gradId("spec")})`}
                strokeWidth="10"
                strokeLinecap="round"
              />
              <g transform="rotate(42 120 120)">
                <rect
                  x="34"
                  y="108"
                  width="172"
                  height="9"
                  rx="4.5"
                  fill={`url(#${gradId("spec")})`}
                />
              </g>
            </g>
          </g>
        </svg>
      </DirectionalBlurFilter>
    );
  }

  const isOutlined = variant === "outlined";

  return (
    <div
      style={{
        position: "absolute",
        left,
        top,
        transform: `translate(-50%, -50%) scale(${resolvedScale.toFixed(3)})`,
        opacity: resolvedOp,
        zIndex,
        pointerEvents: "none",
      }}
    >
      {!isOutlined ? (
        <svg width={size} height={size} viewBox="0 0 120 120">
          <circle
            cx="60"
            cy="60"
            r="48"
            fill="rgba(210,52,52,0.18)"
            stroke={COLORS.crimson}
            strokeWidth="12"
          />
          <line
            x1="26"
            y1="26"
            x2="94"
            y2="94"
            stroke={COLORS.crimson}
            strokeWidth="12"
            strokeLinecap="round"
          />
        </svg>
      ) : (
        <svg width={size} height={size} viewBox="0 0 200 200">
          <circle
            cx="100"
            cy="100"
            r="80"
            fill="none"
            stroke="#1C120C"
            strokeWidth="26"
          />
          <line
            x1="44"
            y1="44"
            x2="156"
            y2="156"
            stroke="#1C120C"
            strokeWidth="26"
            strokeLinecap="round"
          />
          <circle
            cx="100"
            cy="100"
            r="80"
            fill="none"
            stroke={COLORS.crimson}
            strokeWidth="18"
          />
          <line
            x1="44"
            y1="44"
            x2="156"
            y2="156"
            stroke={COLORS.crimson}
            strokeWidth="18"
            strokeLinecap="round"
          />
        </svg>
      )}
    </div>
  );
};

// ============================================================================
// ============================================================================
// CHARACTER SHADOW MODE HELPER
// ============================================================================
export function resolveCharacterShadow(mode: CharacterShadowMode): string | undefined {
  if (mode === "none") return undefined;
  if (mode === "directional") {
    return "drop-shadow(7px 11px 22px rgba(0,0,0,0.26))";
  }
  return "drop-shadow(0 0 28px rgba(255,255,255,0.42)) drop-shadow(8px 12px 24px rgba(0,0,0,0.3))";
}

// ============================================================================
// POP ASSET (Free-floating transparent PNG — ZERO boxes or frames!)
// Optional corner fly-in props (fromX, fromY, blurStrength) default to no-op.
// Optional shadowMode ("glow" | "directional" | "none") defaults to "glow".
// ============================================================================
export const PopAsset: React.FC<{
  src: string;
  at: number;
  fadeOutAt?: number;
  height: number;
  left?: number | string;
  right?: number;
  top?: number;
  bottom?: number;
  center?: boolean;
  rotate?: number;
  glow?: string;
  shadowMode?: CharacterShadowMode;
  fromX?: number;
  fromY?: number;
  blurStrength?: number;
  /** Optional soft bottom alpha linear-gradient fade percentage (0..100). */
  bottomFeatherPct?: number;
  /** Optional color-matched outer halo blur radius (px @1080w) rendered behind crisp asset. */
  selfGlowBlurPx?: number;
  zIndex?: number;
}> = ({
  src,
  at,
  fadeOutAt,
  height,
  left,
  right,
  top,
  bottom,
  center = false,
  rotate = 0,
  glow = "rgba(245,216,168,0.22)",
  shadowMode = "glow",
  fromX = 0,
  fromY = 0,
  blurStrength = 0,
  bottomFeatherPct,
  selfGlowBlurPx = 0,
  zIndex = 16,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  if (t < at - 0.04) return null;
  const exitOp =
    fadeOutAt !== undefined ? 1 - prog(t, fadeOutAt, fadeOutAt + 0.18, softOut) : 1;
  if (exitOp < 0.01) return null;

  const hasFlyIn = fromX !== 0 || fromY !== 0;
  const p = spring({
    frame: Math.max(0, frame - Math.round(at * fps)),
    fps,
    config: SPRING_MID,
  });
  const op = prog(t, at, at + 0.18, softOut) * exitOp;
  const sc = hasFlyIn ? lerp(0.92, 1.0, p) : 0.8 + 0.2 * p;
  const dx = hasFlyIn ? lerp(fromX, 0, p) : 0;
  const dy = hasFlyIn ? lerp(fromY, 0, p) : (1 - p) * 28;

  const dropFilter =
    shadowMode === "none"
      ? undefined
      : shadowMode === "directional"
        ? resolveCharacterShadow("directional")
        : `drop-shadow(0 0 28px ${glow}) drop-shadow(0 22px 34px rgba(0,0,0,0.58))`;
  const innerStyle: React.CSSProperties = {
    position: "absolute",
    left: center ? "50%" : left,
    right: center ? undefined : right,
    top,
    bottom,
    opacity: op,
    transform: `${center ? "translateX(-50%) " : ""}translateZ(var(--cam-pop-z, 0px))${hasFlyIn ? ` translateX(${dx.toFixed(1)}px)` : ""} translateY(${dy.toFixed(1)}px) scale(${sc.toFixed(3)}) rotate(${rotate}deg)`,
    filter: dropFilter,
    zIndex,
  };

  const resolvedMask =
    bottomFeatherPct !== undefined && bottomFeatherPct > 0
      ? `linear-gradient(to bottom, #000000 0%, #000000 ${Math.max(0, 100 - bottomFeatherPct)}%, transparent 100%)`
      : undefined;
  const imgMaskStyle: React.CSSProperties = resolvedMask
    ? { WebkitMaskImage: resolvedMask, maskImage: resolvedMask }
    : {};

  const renderAssetImg = (extraFilter?: string) => {
    const imgFilter = extraFilter;
    if (selfGlowBlurPx > 0) {
      return (
        <div style={{ position: "relative", display: "inline-block" }}>
          <Img
            aria-hidden
            src={staticFile(src)}
            style={{
              position: "absolute",
              inset: 0,
              height,
              width: "auto",
              filter: `blur(${selfGlowBlurPx}px) saturate(1.25)`,
              opacity: 0.85,
              transform: "scale(1.06)",
              pointerEvents: "none",
              ...imgMaskStyle,
            }}
          />
          <Img
            src={staticFile(src)}
            style={{
              position: "relative",
              height,
              width: "auto",
              filter: imgFilter,
              ...imgMaskStyle,
            }}
          />
        </div>
      );
    }
    return (
      <Img
        src={staticFile(src)}
        style={{ height, width: "auto", filter: imgFilter, ...imgMaskStyle }}
      />
    );
  };

  if (hasFlyIn && blurStrength > 0) {
    const pPrev = spring({
      frame: Math.max(0, frame - 1 - Math.round(at * fps)),
      fps,
      config: SPRING_MID,
    });
    const fpsNorm = fps / 60;
    const vx = Math.abs((fromX * (p - pPrev)) * fpsNorm);
    const vy = Math.abs((fromY * (p - pPrev)) * fpsNorm);
    const safeId = `pop_${src.replace(/[^a-zA-Z0-9]/g, "_")}_${Math.round(at * 100)}`;

    return (
      <DirectionalBlurFilter
        filterId={safeId}
        blurX={Math.min(24, vx * blurStrength)}
        blurY={Math.min(24, vy * blurStrength)}
        style={innerStyle}
      >
        {renderAssetImg(dropFilter)}
      </DirectionalBlurFilter>
    );
  }

  return <div style={innerStyle}>{renderAssetImg()}</div>;
};

// ============================================================================
// DIRECTIONAL BLUR FILTER (SVG feGaussianBlur decoupled stdDeviation="x y")
// True X-only horizontal whip smears & Y-only vertical push smears.
// ============================================================================
export const DirectionalBlurFilter: React.FC<{
  filterId: string;
  blurX: number;
  blurY: number;
  style?: React.CSSProperties;
  children: React.ReactNode;
}> = ({ filterId, blurX, blurY, style, children }) => {
  const sx = Math.max(0, Number.isFinite(blurX) ? blurX : 0);
  const sy = Math.max(0, Number.isFinite(blurY) ? blurY : 0);
  const active = sx >= 0.35 || sy >= 0.35;

  return (
    <>
      {active && (
        <svg
          width={0}
          height={0}
          style={{ position: "absolute", width: 0, height: 0, pointerEvents: "none" }}
        >
          <defs>
            <filter
              id={filterId}
              x="-60%"
              y="-60%"
              width="220%"
              height="220%"
              colorInterpolationFilters="sRGB"
            >
              <feGaussianBlur stdDeviation={`${sx.toFixed(2)} ${sy.toFixed(2)}`} />
            </filter>
          </defs>
        </svg>
      )}
      <div
        style={{
          ...style,
          filter: active ? `url(#${filterId})` : style?.filter,
        }}
      >
        {children}
      </div>
    </>
  );
};

// ============================================================================
// AXIS WHIP SWAP (Directional whip slide with velocity-coupled X or Y blur)
// Supports `direction="left|right|up|down"` + `mode="in|out"` OR explicit from/to.
// ============================================================================
export type WhipDirection = "left" | "right" | "up" | "down";

export const AxisWhipSwap: React.FC<{
  id: string;
  startFrame: number;
  endFrame: number;
  direction?: WhipDirection;
  mode?: "in" | "out";
  distance?: number;
  fromX?: number;
  fromY?: number;
  toX?: number;
  toY?: number;
  easing?: (t: number) => number;
  blurMultiplier?: number;
  maxBlur?: number;
  /** Optional solid flash card wipe color (e.g. "#FCFCFC" for T4 white card flash). */
  flashCardColor?: string;
  /** Optional flash card duration in frames (defaults to 1f @ 30fps). */
  flashCardFrames?: number;
  style?: React.CSSProperties;
  children: React.ReactNode;
}> = ({
  id,
  startFrame,
  endFrame,
  direction,
  mode = "out",
  distance,
  fromX,
  fromY,
  toX,
  toY,
  easing = whipExp,
  blurMultiplier = 0.24,
  maxBlur = 42,
  flashCardColor,
  flashCardFrames,
  style,
  children,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const isHorizontal = direction === "left" || direction === "right";
  const autoDist = distance ?? (isHorizontal ? VIDEO_WIDTH + 120 : Math.round(VIDEO_HEIGHT * 0.72));

  let fx = fromX ?? 0;
  let fy = fromY ?? 0;
  let tx = toX ?? 0;
  let ty = toY ?? 0;

  if (direction && fromX === undefined && fromY === undefined && toX === undefined && toY === undefined) {
    if (direction === "left") {
      fx = mode === "in" ? autoDist : 0;
      tx = mode === "in" ? 0 : -autoDist;
    } else if (direction === "right") {
      fx = mode === "in" ? -autoDist : 0;
      tx = mode === "in" ? 0 : autoDist;
    } else if (direction === "up") {
      fy = mode === "in" ? autoDist : 0;
      ty = mode === "in" ? 0 : -autoDist;
    } else if (direction === "down") {
      fy = mode === "in" ? -autoDist : 0;
      ty = mode === "in" ? 0 : autoDist;
    }
  }

  const p = interpolate(frame, [startFrame, endFrame], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing,
  });
  const pPrev = interpolate(frame - 1, [startFrame, endFrame], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing,
  });

  const fpsNorm = fps / 60;
  const x = lerp(fx, tx, p);
  const y = lerp(fy, ty, p);
  const vx = Math.abs(lerp(fx, tx, p) - lerp(fx, tx, pPrev)) * fpsNorm;
  const vy = Math.abs(lerp(fy, ty, p) - lerp(fy, ty, pPrev)) * fpsNorm;
  const blurX = Math.min(maxBlur, vx * blurMultiplier);
  const blurY = Math.min(maxBlur, vy * blurMultiplier);

  const resolvedFlashFrames = flashCardFrames ?? Math.max(1, Math.round(fps / 30));
  const showFlashCard =
    flashCardColor !== undefined &&
    frame >= startFrame &&
    frame < startFrame + resolvedFlashFrames;

  const content = (
    <DirectionalBlurFilter
      filterId={`aw_${id}`}
      blurX={blurX}
      blurY={blurY}
      style={{
        position: "absolute",
        inset: 0,
        transform: `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`,
        ...style,
      }}
    >
      {children}
    </DirectionalBlurFilter>
  );

  if (!flashCardColor) return content;

  const flashP = (frame - startFrame) / Math.max(1, resolvedFlashFrames);
  const flashOp = flashP === 0 ? 1 : lerp(0.92, 0.0, flashP);

  return (
    <>
      {content}
      {showFlashCard && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundColor: flashCardColor,
            opacity: flashOp,
            pointerEvents: "none",
            zIndex: 50,
          }}
        />
      )}
    </>
  );
};

// ============================================================================
// SILHOUETTE MATCH CUT (FPS-aware 4f matte -> 2f flash -> 3f target matte -> flip)
// Total strobe duration stays ~SILHOUETTE_STROBE_SEC (0.15s) at both 30fps & 60fps.
// ============================================================================
export const SilhouetteMatchCut: React.FC<{
  strobeStartFrame: number;
  sourceNode: React.ReactNode;
  targetNode: React.ReactNode;
  sourceBg?: string;
  targetBg?: string;
  postFlipOverlay?: React.ReactNode;
}> = ({
  strobeStartFrame,
  sourceNode,
  targetNode,
  sourceBg = "#02589C",
  targetBg = "#FDFDFD",
  postFlipOverlay,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const fScale = fps / 60;
  const matteAEnd = Math.max(1, Math.round(4 * fScale));
  const flashAEnd = matteAEnd + Math.max(1, Math.round(2 * fScale));
  const matteBEnd = flashAEnd + Math.max(1, Math.round(3 * fScale));
  const rel = frame - strobeStartFrame;

  if (rel < 0) {
    return (
      <div style={{ position: "absolute", inset: 0, backgroundColor: sourceBg }}>
        {sourceNode}
      </div>
    );
  }
  if (rel < matteAEnd) {
    return (
      <div style={{ position: "absolute", inset: 0, backgroundColor: sourceBg }}>
        <div
          style={{
            position: "absolute",
            inset: 0,
            filter: "brightness(0) invert(1)",
          }}
        >
          {sourceNode}
        </div>
      </div>
    );
  }
  if (rel < flashAEnd) {
    return (
      <div style={{ position: "absolute", inset: 0, backgroundColor: sourceBg }}>
        {sourceNode}
      </div>
    );
  }
  if (rel < matteBEnd) {
    return (
      <div style={{ position: "absolute", inset: 0, backgroundColor: sourceBg }}>
        <div
          style={{
            position: "absolute",
            inset: 0,
            filter: "brightness(0) invert(1)",
          }}
        >
          {targetNode}
        </div>
      </div>
    );
  }
  return (
    <div style={{ position: "absolute", inset: 0, backgroundColor: targetBg }}>
      {targetNode}
      {postFlipOverlay}
    </div>
  );
};

// ============================================================================
// VERTICAL COLLAPSE WIPE
// preset="topDown" (default): 12f top-down clip keeping bottom rounded corners.
// preset="midline": symmetric collapse (topRatio=0.5, botRatio=0.5, boxShadow="none").
// ============================================================================
export const VerticalCollapseWipe: React.FC<{
  startFrame: number;
  endFrame?: number;
  fullWidth: number;
  fullHeight: number;
  centerX: number;
  centerY: number;
  preset?: "topDown" | "midline";
  borderRadius?: number;
  topRatio?: number;
  botRatio?: number;
  easing?: (t: number) => number;
  backgroundColor?: string;
  boxShadow?: string;
  children: React.ReactNode;
}> = ({
  startFrame,
  endFrame,
  fullWidth,
  fullHeight,
  centerX,
  centerY,
  preset = "topDown",
  borderRadius,
  topRatio,
  botRatio,
  easing = Easing.bezier(0.35, 0.0, 0.72, 0.65),
  backgroundColor,
  boxShadow,
  children,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const resolvedEnd = endFrame ?? startFrame + Math.max(1, Math.round(12 * (fps / 60)));

  if (frame >= resolvedEnd) return null;

  const isMidline = preset === "midline";
  const resolvedBorderRadius = borderRadius ?? (isMidline ? 0 : 26);
  const resolvedTopRatio = topRatio ?? (isMidline ? 0.5 : 0.72);
  const resolvedBotRatio = botRatio ?? (isMidline ? 0.5 : 0.28);
  const resolvedBg = backgroundColor ?? (isMidline ? "transparent" : "#F9EFE2");

  const p = interpolate(frame, [startFrame, resolvedEnd], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing,
  });

  const topInset = fullHeight * resolvedTopRatio * p;
  const botInset = fullHeight * resolvedBotRatio * p;
  const currentH = Math.max(0, fullHeight - topInset - botInset);
  const currentTop = centerY - fullHeight / 2 + topInset;

  if (currentH <= 2) return null;

  const resolvedShadow =
    boxShadow !== undefined
      ? boxShadow
      : isMidline
        ? "none"
        : p > 0.02
          ? "0 6px 14px rgba(0,0,0,0.16), 0 0 0 1px rgba(180,165,148,0.45) inset"
          : "0 10px 22px rgba(0,0,0,0.15)";

  return (
    <div
      style={{
        position: "absolute",
        left: centerX - fullWidth / 2,
        top: currentTop,
        width: fullWidth,
        height: currentH,
        overflow: "hidden",
        borderRadius:
          p > 0.02
            ? `0 0 ${resolvedBorderRadius}px ${resolvedBorderRadius}px`
            : `${resolvedBorderRadius}px`,
        boxShadow: resolvedShadow,
        backgroundColor: p > 0.02 ? resolvedBg : "transparent",
      }}
    >
      <div
        style={{
          position: "absolute",
          left: 0,
          top: -topInset,
          width: fullWidth,
          height: fullHeight,
        }}
      >
        {children}
      </div>
    </div>
  );
};

// ============================================================================
// ZOOM LANDING (1.65x -> 1.00x overshoot-free heavy ease-out landing)
// ============================================================================
export const ZoomLanding: React.FC<{
  id: string;
  startFrame: number;
  endFrame: number;
  scaleFrom?: number;
  scaleTo?: number;
  originX?: string;
  originY?: string;
  blurStrength?: number;
  style?: React.CSSProperties;
  children: React.ReactNode;
}> = ({
  id,
  startFrame,
  endFrame,
  scaleFrom = 1.65,
  scaleTo = 1.0,
  originX = "50%",
  originY = "50%",
  blurStrength = 0,
  style,
  children,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = interpolate(frame, [startFrame, endFrame], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: heavyEaseOut,
  });
  const pPrev = interpolate(frame - 1, [startFrame, endFrame], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: heavyEaseOut,
  });
  const sc = lerp(scaleFrom, scaleTo, p);
  const vel = Math.abs(p - pPrev) * (fps / 60);
  const blur = Math.min(24, vel * blurStrength);

  return (
    <DirectionalBlurFilter
      filterId={`zl_${id}`}
      blurX={blur}
      blurY={blur}
      style={{
        position: "absolute",
        inset: 0,
        transform: `scale(${sc.toFixed(4)})`,
        transformOrigin: `${originX} ${originY}`,
        ...style,
      }}
    >
      {children}
    </DirectionalBlurFilter>
  );
};

// ============================================================================
// CAMERA IMPULSE BUMPS (Beat-synced X-snap + blur bursts)
// Matches rhythmic 8f camera impact bumps (e.g. fares_ref_1_niqab S10b).
// ============================================================================
export const CameraImpulseBumps: React.FC<{
  id: string;
  bumps: CameraImpulseBump[];
  style?: React.CSSProperties;
  children: React.ReactNode;
}> = ({ id, bumps, style, children }) => {
  const frame = useCurrentFrame();

  let offsetX = 0;
  let blurX = 0;
  let blurY = 0;

  for (const b of bumps) {
    if (frame >= b.endFrame) {
      offsetX += b.dxPx;
    } else if (frame > b.startFrame) {
      const pMove = interpolate(frame, [b.startFrame, b.endFrame], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
        easing: Easing.bezier(0.32, 0.0, 0.25, 1.0),
      });
      offsetX += b.dxPx * pMove;

      const bell =
        frame <= b.peakFrame
          ? interpolate(frame, [b.startFrame, b.peakFrame], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: Easing.in(Easing.quad),
            })
          : interpolate(frame, [b.peakFrame, b.endFrame], [1, 0], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: Easing.out(Easing.quad),
            });
      blurX = Math.max(blurX, b.blurPeak * bell);
      blurY = Math.max(blurY, b.blurPeak * 0.24 * bell);
    }
  }

  return (
    <DirectionalBlurFilter
      filterId={`imp_${id}`}
      blurX={blurX}
      blurY={blurY}
      style={{
        position: "absolute",
        inset: 0,
        transform: `translate3d(${offsetX.toFixed(1)}px, 0, 0)`,
        ...style,
      }}
    >
      {children}
    </DirectionalBlurFilter>
  );
};

// ============================================================================
// PER-FRAME CAMERA TRACK EVALUATOR (Relative to an anchor refFrame)
// Works directly with output from scripts/extract_camera_track.py.
// ============================================================================
export function evalCamTrackRelative(
  frame: number,
  samples: CamTrackPoint[],
  refFrame: number
): { scale: number; txPx: number; tyPx: number; css: string } {
  const sampleAt = (f: number): [number, number, number] => {
    if (f <= samples[0][0]) return [samples[0][1], samples[0][2], samples[0][3]];
    const last = samples[samples.length - 1];
    if (f >= last[0]) return [last[1], last[2], last[3]];
    for (let i = 0; i < samples.length - 1; i++) {
      const a = samples[i];
      const b = samples[i + 1];
      if (f <= b[0]) {
        const t = (f - a[0]) / Math.max(1, b[0] - a[0]);
        return [
          a[1] + (b[1] - a[1]) * t,
          a[2] + (b[2] - a[2]) * t,
          a[3] + (b[3] - a[3]) * t,
        ];
      }
    }
    return [last[1], last[2], last[3]];
  };

  const [refS, refTx, refTy] = sampleAt(refFrame);
  const [s, tx, ty] = sampleAt(frame);
  const relS = s / Math.max(1e-4, refS);
  const txPx = ((tx - relS * refTx) / 100) * VIDEO_WIDTH;
  const tyPx = ((ty - relS * refTy) / 100) * VIDEO_HEIGHT;
  return {
    scale: relS,
    txPx,
    tyPx,
    css: `translate3d(${txPx.toFixed(1)}px, ${tyPx.toFixed(1)}px, 0) scale(${relS.toFixed(4)})`,
  };
}

// ============================================================================
// CAMERA ZOOM (Multi-keyframe living camera zoom wrapper with transformOrigin)
// Supports slow continuous push-in, target-anchored focus zoom, gentle pull-back,
// recoil, vertical reframe, and opt-in beat-synced impulseBumps without going static.
// ============================================================================
export const CameraZoom: React.FC<{
  keys: CameraZoomKeyframe[];
  originX?: string;
  originY?: string;
  /** Optional subtle living breathe amplitude (fraction of scale, e.g. 0.004). */
  breatheAmp?: number;
  /** Period of subtle breathe in frames at 60fps baseline (default 180 = 3s). */
  breathePeriod?: number;
  /** Opt-in beat-synced camera X-snap blur-bumps (no extra wrapper when omitted). */
  impulseBumps?: CameraImpulseBump[];
  /** Optional filter id prefix when impulseBumps is active. */
  impulseId?: string;
  style?: React.CSSProperties;
  children: React.ReactNode;
}> = ({
  keys,
  originX = "50%",
  originY = "50%",
  breatheAmp = 0,
  breathePeriod = 180,
  impulseBumps,
  impulseId = "cam_zoom",
  style,
  children,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  if (!keys || keys.length === 0) return <>{children}</>;

  let scale = keys[0].scale;
  let x = keys[0].x ?? 0;
  let y = keys[0].y ?? 0;

  if (frame <= keys[0].frame) {
    scale = keys[0].scale;
    x = keys[0].x ?? 0;
    y = keys[0].y ?? 0;
  } else if (frame >= keys[keys.length - 1].frame) {
    const last = keys[keys.length - 1];
    scale = last.scale;
    x = last.x ?? 0;
    y = last.y ?? 0;
  } else {
    for (let i = 0; i < keys.length - 1; i++) {
      const k0 = keys[i];
      const k1 = keys[i + 1];
      if (frame >= k0.frame && frame <= k1.frame) {
        const p = interpolate(frame, [k0.frame, k1.frame], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: k1.easing ?? Easing.inOut(Easing.quad),
        });
        scale = lerp(k0.scale, k1.scale, p);
        x = lerp(k0.x ?? 0, k1.x ?? 0, p);
        y = lerp(k0.y ?? 0, k1.y ?? 0, p);
        break;
      }
    }
  }

  if (breatheAmp > 0) {
    const resolvedPeriod = Math.max(1, breathePeriod * (fps / 60));
    scale *= 1 + Math.sin((frame / resolvedPeriod) * Math.PI * 2) * breatheAmp;
  }

  const content = (
    <div
      style={{
        position: "absolute",
        inset: 0,
        transform: `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) scale(${scale.toFixed(4)})`,
        transformOrigin: `${originX} ${originY}`,
        ...style,
      }}
    >
      {children}
    </div>
  );

  if (impulseBumps && impulseBumps.length > 0) {
    return (
      <CameraImpulseBumps id={impulseId} bumps={impulseBumps}>
        {content}
      </CameraImpulseBumps>
    );
  }

  return content;
};
