import React from "react";
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import {
  CameraImpulseBump,
  CameraZoomKeyframe,
  CamTrackPoint,
  heavyEaseOut,
  IMPULSE_BUMP_FRAMES_30,
  lerp,
  sanitizeSvgId,
  VIDEO_HEIGHT,
  VIDEO_WIDTH,
} from "./tokens";
import { DirectionalBlurFilter } from "./Transitions";

// ============================================================================
// ZOOM LANDING (1.65x -> 1.00x overshoot-free heavy ease-out landing)
// ============================================================================
export const ZoomLanding: React.FC<{
  id?: string;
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
  const uid = sanitizeSvgId(React.useId());
  const filterId = `zl_${id ? `${sanitizeSvgId(id)}_` : ""}${uid}`;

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
      filterId={filterId}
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
// Scales default bump frame width by fps / 30 while preserving explicit frames.
// ============================================================================
export const CameraImpulseBumps: React.FC<{
  id?: string;
  bumps: CameraImpulseBump[];
  style?: React.CSSProperties;
  children: React.ReactNode;
}> = ({ id, bumps, style, children }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const uid = sanitizeSvgId(React.useId());
  const filterId = `imp_${id ? `${sanitizeSvgId(id)}_` : ""}${uid}`;
  const defaultWidthFrames = Math.max(1, Math.round(IMPULSE_BUMP_FRAMES_30 * (fps / 30)));

  let offsetX = 0;
  let blurX = 0;
  let blurY = 0;

  for (const b of bumps) {
    const endFrame = b.endFrame ?? b.startFrame + defaultWidthFrames;
    const peakFrame =
      b.peakFrame ?? b.startFrame + Math.max(1, Math.round((endFrame - b.startFrame) * 0.5));

    if (frame >= endFrame) {
      offsetX += b.dxPx;
    } else if (frame > b.startFrame) {
      const pMove = interpolate(frame, [b.startFrame, endFrame], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
        easing: Easing.bezier(0.32, 0.0, 0.25, 1.0),
      });
      offsetX += b.dxPx * pMove;

      const bell =
        frame <= peakFrame
          ? interpolate(frame, [b.startFrame, peakFrame], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: Easing.in(Easing.quad),
            })
          : interpolate(frame, [peakFrame, endFrame], [1, 0], {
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
      filterId={filterId}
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
  impulseId,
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
