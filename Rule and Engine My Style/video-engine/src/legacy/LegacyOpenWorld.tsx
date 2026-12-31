import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { sanitizeSvgId, VIDEO_HEIGHT, VIDEO_WIDTH } from "../engine";

// ============================================================================
// LEGACY v1 OPEN-WORLD RIGS (Isolated for Video 01, 02, 03 compatibility only)
// DO NOT USE for new videos — use CameraZoom / AxisWhipSwap /
// CornerSpotlightBackdrop from "../engine" instead.
// ============================================================================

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

export const MAX_CAM_BLUR = 7;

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

// ============================================================================
// AMBIENT PARALLAX LAYER (0.45x camera speed -> tactile 3D AE depth feel)
// Warm radial sand-gold depth orbs + ultra-faint dot-grid across full 2D world
// ============================================================================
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
  const patternId = `livingWorldDepthDots_${sanitizeSvgId(React.useId())}`;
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
              id={patternId}
              width="120"
              height="120"
              patternUnits="userSpaceOnUse"
            >
              <circle cx="60" cy="60" r="2.2" fill="#F5D8A8" />
            </pattern>
          </defs>
          <rect width={gridW} height={gridH} fill={`url(#${patternId})`} />
        </svg>
      </div>
    </div>
  );
};

// ============================================================================
// LIVING CAMERA 2D (True 2D Open-World Camera: X + Y + Scale + Velocity Blur)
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
// LIVING CAMERA 3D (True 2.5D / 3D Perspective Camera Rig — AE 3D Camera Feel)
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

  const fpsNorm = fps / 60;
  const dx60 = (pose.x - prevPose.x) * fpsNorm;
  const dy60 = (pose.y - prevPose.y) * fpsNorm;
  const dScale60 = (pose.scale - prevPose.scale) * fpsNorm;
  const speed60 = Math.hypot(dx60, dy60);
  const vel = speed60 + Math.abs(dScale60) * 260;
  const camBlur = Math.min(maxBlur, vel * blurMultiplier);

  const bankY = Math.max(-maxRotY, Math.min(maxRotY, -dx60 * bankStrengthY));
  const bankX = Math.max(-maxRotX, Math.min(maxRotX, dy60 * bankStrengthX));
  const orbitY = Math.sin(t * 0.62) * orbitYawDeg;
  const orbitX = Math.cos(t * 0.44) * orbitPitchDeg;
  const rotY = bankY + orbitY;
  const rotX = bankX + orbitX;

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
