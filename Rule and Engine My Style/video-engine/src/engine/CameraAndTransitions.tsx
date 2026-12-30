import React from "react";
import {
  AbsoluteFill,
  Img,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import {
  band,
  CameraPose,
  CameraStation,
  COLORS,
  CRIMSON_BG,
  FLASH_SEC,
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
  const vel =
    Math.hypot(pose.x - prevPose.x, pose.y - prevPose.y) +
    Math.abs(pose.scale - prevPose.scale) * 260;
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
// ============================================================================
export const ProhibitionStamp: React.FC<{
  size?: number;
  progress: number;
  left?: number | string;
  top?: number | string;
  variant?: "filled" | "outlined";
  zIndex?: number;
}> = ({
  size = 165,
  progress,
  left = "50%",
  top = "12.7%",
  variant = "filled",
  zIndex = 20,
}) => {
  if (progress <= 0.05) return null;

  return (
    <div
      style={{
        position: "absolute",
        left,
        top,
        transform: `translate(-50%, -50%) scale(${(0.7 + 0.35 * progress).toFixed(3)})`,
        opacity: progress,
        zIndex,
        pointerEvents: "none",
      }}
    >
      {variant === "filled" ? (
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
// POP ASSET (Free-floating transparent PNG — ZERO boxes or frames!)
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
  zIndex = 16,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  if (t < at - 0.04) return null;
  const exitOp =
    fadeOutAt !== undefined ? 1 - prog(t, fadeOutAt, fadeOutAt + 0.18, softOut) : 1;
  if (exitOp < 0.01) return null;

  const p = spring({
    frame: Math.max(0, frame - Math.round(at * fps)),
    fps,
    config: SPRING_MID,
  });
  const op = prog(t, at, at + 0.18, softOut) * exitOp;
  const sc = 0.8 + 0.2 * p;
  const dy = (1 - p) * 28;

  return (
    <div
      style={{
        position: "absolute",
        left: center ? "50%" : left,
        right: center ? undefined : right,
        top,
        bottom,
        opacity: op,
        transform: `${center ? "translateX(-50%) " : ""}translateZ(var(--cam-pop-z, 0px)) translateY(${dy.toFixed(1)}px) scale(${sc.toFixed(3)}) rotate(${rotate}deg)`,
        filter: `drop-shadow(0 0 28px ${glow}) drop-shadow(0 22px 34px rgba(0,0,0,0.58))`,
        zIndex,
      }}
    >
      <Img src={staticFile(src)} style={{ height, width: "auto" }} />
    </div>
  );
};
