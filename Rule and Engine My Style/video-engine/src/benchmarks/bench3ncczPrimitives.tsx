import React from "react";
import { Easing, Img, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { DirectionalBlurFilter, lerp, prog, whipExp } from "../engine";

// ============================================================================
// BENCHMARK-ONLY ITEMS FOR 3NCCZ [DUB] 1:1 CLONE
// All approved general-purpose motion/blur/zoom/typography primitives have been
// permanently promoted to src/engine/ (tokens.ts, CameraAndTransitions.tsx,
// Typography.tsx). Only benchmark-specific assets remain here.
// ============================================================================

/**
 * BenchPixelCursor — Hollow black-outline retro pixel-hand pointer (T13a/b).
 * Hard-timed to the 3nccz reference Mushaf card line layout (f0796..f1129).
 */
export const BenchPixelCursor: React.FC<{
  src: string;
}> = ({ src }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Not visible until f0796 (13.267s)
  if (frame < 796) return null;

  // T13a Pop: f0796..f0812 (scales 0 -> 1.0)
  const pop = spring({
    frame: frame - 796,
    fps,
    config: { damping: 16, stiffness: 220, mass: 0.7 },
  });

  // Base resting position below Quran card (measured f0820: cx=536, cy=1486, size=127x139)
  let cx = 536;
  let cy = 1486;
  let scale = Math.max(0.01, Math.min(1.06, pop));
  let blurX = 0;
  let blurY = 0;

  // T13a Glide-to-Start: f0852..f0877 (moves diagonally up-right & scales up!)
  // Pointing under وَالَّذِينَ on line 1
  if (frame >= 852 && frame < 878) {
    const p = interpolate(frame, [852, 877], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: whipExp,
    });
    const pPrev = interpolate(frame - 1, [852, 877], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: whipExp,
    });
    cx = lerp(536, 920, p);
    cy = lerp(1486, 1094, p);
    scale = lerp(1.0, 1.19, p);
    blurX = Math.min(14, Math.abs(p - pPrev) * 180);
    blurY = Math.min(14, Math.abs(p - pPrev) * 180);
  } else if (frame >= 878 && frame < 1068) {
    // Line 1 smooth R->L word tracking synced to Whisper timestamps
    const keys: Array<[number, number]> = [
      [878, 920],
      [924, 830],
      [937, 772],
      [970, 640],
      [997, 535],
      [1020, 442],
      [1043, 356],
      [1068, 270],
    ];
    let x = keys[0][1];
    for (let i = 0; i < keys.length - 1; i++) {
      const [f0, x0] = keys[i];
      const [f1, x1] = keys[i + 1];
      if (frame >= f0 && frame <= f1) {
        const p = prog(frame, f0, f1, Easing.bezier(0.32, 0.0, 0.25, 1.0));
        x = lerp(x0, x1, p);
        break;
      }
      if (frame > f1) x = x1;
    }
    cx = x;
    cy = 1094;
    scale = 1.19;
  } else if (frame >= 1068 && frame < 1094) {
    // T13b Carriage Return: sweeps back right & slightly down to line 2 "كِرَامًا"
    const p = interpolate(frame, [1068, 1092], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: whipExp,
    });
    const pPrev = interpolate(frame - 1, [1068, 1092], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: whipExp,
    });
    cx = lerp(260, 868, p);
    cy = lerp(1094, 1170, p);
    scale = lerp(1.19, 1.02, p);
    blurX = Math.min(20, Math.abs(p - pPrev) * 260);
    blurY = Math.min(5, Math.abs(p - pPrev) * 40);
  } else if (frame >= 1094) {
    cx = 868;
    cy = 1170;
    scale = 1.02;
  }

  const w = 127 * scale;
  const h = 136 * scale;

  return (
    <DirectionalBlurFilter
      filterId="bench_pixel_cursor"
      blurX={blurX}
      blurY={blurY}
      style={{
        position: "absolute",
        left: cx - w * 0.35, // align index fingertip near cx
        top: cy - h * 0.14,  // align index fingertip near cy
        width: w,
        height: h,
        pointerEvents: "none",
      }}
    >
      <Img
        src={src}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "contain",
          imageRendering: "pixelated",
        }}
      />
    </DirectionalBlurFilter>
  );
};
