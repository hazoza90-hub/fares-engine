import React from "react";
import {
  AbsoluteFill,
  Easing,
  Img,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import {
  AmbientParallaxLayer,
  band,
  BehindHeroText,
  CameraPose,
  CircularIrisWipe,
  COLORS,
  ConnectedBilingualBlock,
  CREAM_BG,
  CrimsonMoodLayer,
  FONT_AR,
  FONT_EN,
  lerp,
  LivingCamera3D,
  MasterAudioTrack,
  midSmooth,
  OrganicSfxLayer,
  OverTheShoulderHero,
  ParallaxOrb,
  prog,
  QuranCard,
  QuranWord,
  SfxCue,
  SideEditorialCallout,
  softOut,
} from "../engine";

// ============================================================================
// VIDEO 04: أبواب النعيم في الدنيا (04_abwab_alnaeim) — DIRECTOR-GRADE FULL
// 75.50s (4530 frames @ 60fps / 2265 frames @ 30fps, 1080×1920)
// Audio: public/audio/video04_clean.wav (74.700s, -14.07 LUFS, baked whooshes!)
//
// SFX Law:
//   - video04_clean.wav ALREADY has baked-in transition whooshes/pops!
//   - ONLY 2 subtle iris_organic cues (vol 0.16, 0.65s) at 20.65s & 30.10s.
//   - ZERO whoosh / pop_deep / stamp cues!
//
// 10-Station 3D Open-World Map (horizontal Δx = 1950px, vertical Δy = 2200px):
//   S1  (    0,    0): Worship Checklist → Comfort → 10%/90% Reveal (0.00–10.60s)
//   S2  ( 1950,    0): Parting Veil + Motes → Exploding Bliss Meter (10.60–20.55s)
//   S3  ( 1950, 2200): [Cream Iris] Ripples → 2-Beat Quote → Hadith (20.65–30.68s)
//   S4  (    0, 2200): Unseen Realm Spectrum + OTS                  (30.70–34.45s)
//   S5  (-1950, 2200): Small Comfort Frame + 3-Step Routine         (34.50–40.60s)
//   S6  (-1950, 4400): Scale-Contrast Dialogue + Rising Tower       (40.65–48.75s)
//   S7  (    0, 4400): 3-Step Growth Ladder → Look-Back Split       (48.80–55.65s)
//   S8  ( 1950, 4400): Amber Worldly → Crimson Urgency Meter + OTS  (55.70–60.85s)
//   S9  ( 1950, 6600): Kinetic 4-Doors Unlock Portal (١•٢•٣•٤)      (60.90–68.15s)
//   S10 (    0, 6600): Grand Finale Golden Doors + 4 Unlocked Pills (68.20–75.50s)
// ============================================================================

export const VIDEO04_DURATION_FRAMES = 4530; // 75.50s @ 60fps

const PALETTE = {
  espressoBg:
    "radial-gradient(circle at 48% 42%, #2B1F18 0%, #1D1511 54%, #140F0D 100%)",
  espressoDeep: "#140F0D",
  espressoMid: "#1D1511",
  cream: "#F4EEE4",
  creamSoft: "rgba(244, 238, 228, 0.80)",
  gold: "#D99B43",
  goldLight: "#F5D8A8",
  goldGlow: "rgba(217, 155, 67, 0.55)",
  bronze: "#9A5B22",
  crimson: "#D23434",
  crimsonGlow: "rgba(210, 52, 52, 0.65)",
  olive: "#5B6B4F",
  emeraldGold: "#6F8B5E",
} as const;

const easeOutCubic = Easing.bezier(0.22, 1, 0.36, 1);
const easeInOutQuart = Easing.bezier(0.76, 0, 0.24, 1);
const linear = (v: number) => v;

const ESPRESSO_WORLD_ORBS: ParallaxOrb[] = [
  { x: 240, y: 460, r: 300, op: 0.08 },
  { x: 930, y: 1280, r: 350, op: 0.06 },
  { x: 1400, y: 920, r: 280, op: 0.05 },
  { x: 2220, y: 520, r: 360, op: 0.1 },
  { x: 2740, y: 1280, r: 330, op: 0.08 },
  { x: 240, y: 2560, r: 340, op: 0.08 },
  { x: 920, y: 3420, r: 320, op: 0.07 },
  { x: -1690, y: 2640, r: 340, op: 0.08 },
  { x: -1170, y: 3560, r: 310, op: 0.07 },
  { x: -1670, y: 4880, r: 350, op: 0.08 },
  { x: -1070, y: 5640, r: 320, op: 0.07 },
  { x: 260, y: 4860, r: 340, op: 0.09 },
  { x: 940, y: 5680, r: 310, op: 0.07 },
  { x: 2230, y: 4820, r: 350, op: 0.08 },
  { x: 2790, y: 5720, r: 310, op: 0.07 },
  { x: 2270, y: 7060, r: 340, op: 0.08 },
  { x: 2810, y: 7860, r: 320, op: 0.07 },
  { x: 320, y: 7060, r: 360, op: 0.09 },
  { x: 880, y: 7880, r: 330, op: 0.08 },
];

const CREAM_WORLD_ORBS: ParallaxOrb[] = [
  { x: 2290, y: 2720, r: 320, op: 0.09 },
  { x: 2870, y: 3620, r: 350, op: 0.08 },
  { x: 3570, y: 2760, r: 340, op: 0.09 },
];

// Exact Prophetic Hadith word timestamps from video04_clean_timestamps.json
const HADITH_WORDS: QuranWord[] = [
  { text: "إِنَّ", startSec: 28.3, endSec: 28.56 },
  { text: "طِيبَ", startSec: 28.56, endSec: 28.74 },
  { text: "النَّفْسِ", startSec: 28.74, endSec: 29.26 },
  { text: "مِنَ", startSec: 29.26, endSec: 29.38 },
  { text: "النَّعِيمِ", startSec: 29.38, endSec: 29.84 },
];

// ONLY 2 subtle iris_organic SFX cues (audio already has baked-in whooshes!)
const VIDEO04_SFX: SfxCue[] = [
  { atSec: 20.65, sfx: "iris_organic", volume: 0.16, durationSec: 0.65 },
  { atSec: 30.1, sfx: "iris_organic", volume: 0.16, durationSec: 0.65 },
];

// ============================================================================
// C0-CONTINUOUS CAMERA CHOREOGRAPHY (glide + ZOOM-ONLY creep!)
// ============================================================================
function makeCamOps(initial: CameraPose, t: number) {
  let { x, y, scale } = initial;
  const glide = (
    a: number,
    b: number,
    nx: number,
    ny: number,
    ns: number,
    ease: (v: number) => number = midSmooth
  ) => {
    const p = prog(t, a, b, ease);
    if (p > 0) {
      x = lerp(x, nx, p);
      y = lerp(y, ny, p);
      scale = lerp(scale, ns, p);
    }
  };
  // ZOOM-ONLY continuous alive creep (NEVER drifts x or y!)
  const creep = (a: number, b: number, rate: number) => {
    const p = prog(t, a, b, linear);
    if (p > 0) {
      scale += p * (b - a) * rate;
    }
  };
  return { glide, creep, getPose: (): CameraPose => ({ x, y, scale }) };
}

function evalEspressoCamera(t: number): CameraPose {
  const c = makeCamOps({ x: 0, y: 0, scale: 1.0 }, t);

  // S1 (0, 0) — EXACT approved Director Preview choreography
  c.creep(0.0, 1.8, 0.015);
  c.creep(1.8, 3.55, 0.012);
  c.creep(3.55, 4.95, 0.005);
  c.glide(4.95, 5.65, 0, -6, 1.06, easeOutCubic);
  c.creep(5.65, 8.1, 0.002);
  c.glide(8.1, 9.6, 0, 10, 0.94, easeInOutQuart); // Signature Pull-Back Reveal!
  c.creep(9.6, 10.52, 0.014);

  // S2 (1950, 0) — EXACT approved Director Preview choreography
  c.glide(10.52, 11.15, 1950, 0, 1.0, midSmooth);
  c.creep(11.15, 14.95, 0.009);
  c.glide(14.95, 15.55, 1950, 0, 0.985, easeOutCubic);
  c.creep(15.55, 18.5, 0.01);
  c.glide(18.55, 20.28, 1945, -14, 1.075, easeOutCubic);
  c.creep(20.28, 20.65, 0.006);

  // Silently pre-position under Warm Cream Iris (20.65 -> 30.68s) to S4 (0, 2200)
  c.glide(25.0, 25.6, 0, 2200, 1.0, midSmooth);

  // S4 (0, 2200): Unseen Realm Spectrum + OTS [Δy=+2200px]
  c.creep(30.68, 32.0, 0.014);
  c.glide(32.0, 32.5, 0, 2192, 1.055, easeOutCubic);
  c.creep(32.5, 34.42, 0.012);

  // S5 (-1950, 2200): Small Comfort Frame + 3-Step Routine [Δx=-1950px]
  c.glide(34.42, 34.95, -1950, 2200, 1.0, midSmooth);
  c.creep(34.95, 36.25, 0.014);
  c.glide(36.25, 36.75, -1950, 2194, 1.05, easeOutCubic);
  c.creep(36.75, 37.55, 0.01);
  c.glide(37.55, 38.05, -1950, 2200, 1.01, easeOutCubic);
  c.creep(38.05, 40.55, 0.012);

  // S6 (-1950, 4400): Interactive Scale-Contrast Dialogue [Δy=+2200px]
  c.glide(40.55, 41.08, -1950, 4400, 1.0, midSmooth);
  c.creep(41.08, 43.55, 0.01);
  c.glide(43.55, 44.12, -1950, 4390, 1.06, easeOutCubic); // Tower Rise!
  c.creep(44.12, 44.95, 0.006);
  c.glide(44.95, 45.45, -1950, 4400, 1.005, easeOutCubic); // Reaction Reframe
  c.creep(45.45, 47.78, 0.01);
  c.glide(47.78, 48.22, -1950, 4392, 1.055, easeOutCubic); // "لأ إنت ممكن!"
  c.creep(48.22, 48.74, 0.008);

  // S7 (0, 4400): Growth Ladder → Look-Back Split [Δx=+1950px]
  c.glide(48.74, 49.26, 0, 4400, 1.0, midSmooth);
  c.creep(49.26, 51.35, 0.012);
  c.glide(51.35, 51.85, 0, 4392, 1.055, easeOutCubic);
  c.creep(51.85, 52.75, 0.008);
  c.glide(52.75, 53.28, 0, 4400, 0.99, easeOutCubic); // Pull slightly to show desk vs tower
  c.creep(53.28, 55.64, 0.014);

  // S8 (1950, 4400): Amber Worldly → Crimson Urgency OTS [Δx=+1950px]
  c.glide(55.64, 56.16, 1950, 4400, 1.0, midSmooth);
  c.creep(56.16, 58.35, 0.012);
  c.glide(58.35, 58.85, 1950, 4392, 1.06, easeOutCubic);
  c.creep(58.85, 60.84, 0.012);

  // S9 (1950, 6600): Kinetic 4-Doors Unlock Portal [Δy=+2200px]
  c.glide(60.84, 61.3, 1950, 6600, 1.0, midSmooth);
  c.creep(61.3, 62.18, 0.018);
  c.glide(62.18, 62.55, 1950, 6594, 1.035, easeOutCubic);
  c.creep(62.55, 63.54, 0.016);
  c.glide(63.54, 63.92, 1950, 6600, 1.0, easeOutCubic);
  c.creep(63.92, 66.16, 0.015);
  c.glide(66.16, 66.55, 1950, 6594, 1.04, easeOutCubic);
  c.creep(66.55, 68.14, 0.012);

  // S10 (0, 6600): Grand Finale Golden Doors [Δx=-1950px]
  c.glide(68.14, 68.68, 0, 6600, 1.0, midSmooth);
  c.creep(68.68, 70.92, 0.012);
  c.glide(70.92, 71.45, 0, 6590, 1.055, easeOutCubic); // Safe scale so doors & pills stay unclipped!
  c.creep(71.45, 75.5, 0.008);

  return c.getPose();
}

function evalCreamCamera(t: number): CameraPose {
  const c = makeCamOps({ x: 1950, y: 2200, scale: 1.0 }, t);
  c.creep(20.65, 24.22, 0.012);
  c.glide(24.22, 24.72, 1950, 2192, 1.045, easeOutCubic);
  c.creep(24.72, 28.0, 0.01);
  return c.getPose();
}

// ============================================================================
// SHARED REUSABLE VISUAL PRIMITIVES
// ============================================================================
const AliveCharacter: React.FC<{
  src: string;
  height: number;
  t: number;
  phase?: number;
  swayDeg?: number;
  opacity?: number;
  extraTransform?: string;
  glowColor?: string;
  shadowColor?: string;
  shadowBlur?: number;
  style?: React.CSSProperties;
}> = ({
  src,
  height,
  t,
  phase = 0,
  swayDeg = 1.15,
  opacity = 1,
  extraTransform = "",
  glowColor,
  shadowColor = "rgba(0,0,0,0.68)",
  shadowBlur = 40,
  style,
}) => {
  if (opacity <= 0.005) return null;
  const breath = 1 + 0.006 * (1 - Math.cos(t * 2.35 + phase));
  const sway = Math.sin(t * 1.1 + phase) * swayDeg;

  return (
    <div
      style={{
        position: "absolute",
        opacity,
        transformOrigin: "bottom center",
        transform: `${extraTransform} rotate(${sway.toFixed(2)}deg) scaleY(${breath.toFixed(4)})`,
        filter: glowColor
          ? `drop-shadow(0 0 34px ${glowColor}) drop-shadow(0 26px ${shadowBlur}px ${shadowColor})`
          : `drop-shadow(0 26px ${shadowBlur}px ${shadowColor})`,
        pointerEvents: "none",
        ...style,
      }}
    >
      <div
        style={{
          position: "absolute",
          left: "12%",
          right: "12%",
          bottom: -8,
          height: 22,
          borderRadius: "50%",
          background:
            shadowColor === "rgba(0,0,0,0.68)"
              ? "rgba(0,0,0,0.52)"
              : "rgba(42,25,16,0.20)",
          filter: "blur(10px)",
          zIndex: -1,
        }}
      />
      <Img src={staticFile(src)} style={{ height, width: "auto", display: "block" }} />
    </div>
  );
};

const MOTES = [
  { x: 14, size: 8, speed: 78, delay: 0.0, op: 0.9, yOffset: 0.12 },
  { x: 26, size: 6, speed: 94, delay: 0.4, op: 0.72, yOffset: 0.45 },
  { x: 38, size: 10, speed: 62, delay: 0.8, op: 0.95, yOffset: 0.72 },
  { x: 48, size: 7, speed: 98, delay: 0.2, op: 0.78, yOffset: 0.28 },
  { x: 58, size: 11, speed: 68, delay: 1.1, op: 0.92, yOffset: 0.58 },
  { x: 70, size: 6, speed: 84, delay: 0.6, op: 0.68, yOffset: 0.84 },
  { x: 82, size: 9, speed: 70, delay: 1.3, op: 0.86, yOffset: 0.36 },
  { x: 20, size: 7, speed: 82, delay: 1.5, op: 0.76, yOffset: 0.65 },
  { x: 33, size: 5, speed: 104, delay: 0.9, op: 0.65, yOffset: 0.18 },
  { x: 53, size: 8, speed: 76, delay: 1.7, op: 0.84, yOffset: 0.9 },
  { x: 65, size: 7, speed: 88, delay: 0.3, op: 0.74, yOffset: 0.5 },
  { x: 76, size: 10, speed: 64, delay: 1.0, op: 0.92, yOffset: 0.06 },
];

const GoldenMotesField: React.FC<{
  t: number;
  startSec: number;
  height: number;
  intensity: number;
}> = ({ t, startSec, height, intensity }) => {
  if (intensity <= 0.01) return null;
  const elapsed = Math.max(0, t - startSec);

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
        opacity: intensity,
      }}
    >
      {MOTES.map((m, i) => {
        const span = height + 80;
        const cyc = (m.yOffset * span + (elapsed + m.delay) * m.speed) % span;
        const y = height + 40 - cyc;
        const driftX = Math.sin(elapsed * 1.4 + i * 1.3) * 14;
        const lifeFade =
          Math.min(1, cyc / 90) * Math.min(1, (span - cyc) / 110);
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: `${m.x}%`,
              top: y,
              width: m.size,
              height: m.size,
              borderRadius: "50%",
              background:
                "radial-gradient(circle, #FFF8E6 0%, #F5D8A8 48%, rgba(217,155,67,0) 100%)",
              boxShadow: `0 0 ${m.size * 2.8}px rgba(245,216,168,0.92)`,
              transform: `translateX(${driftX.toFixed(1)}px)`,
              opacity: lifeFade * m.op,
            }}
          />
        );
      })}
    </div>
  );
};

// ============================================================================
// STATION 1: APPROVED DAILY WORSHIP CHECKLIST (0.00 -> 5.38s)
// ============================================================================
const DailyWorshipCard: React.FC<{ t: number; frame: number; fps: number }> = ({
  t,
  frame,
  fps,
}) => {
  const exitP = prog(t, 4.92, 5.38, easeInOutQuart);
  if (exitP >= 0.999 || t > 5.45) return null;

  const enterSpring = spring({
    frame: Math.max(0, frame - Math.round(0.08 * fps)),
    fps,
    config: { damping: 16, stiffness: 145, mass: 0.9 },
  });
  const enterOp = prog(t, 0.05, 0.35, softOut);
  const op = enterOp * (1 - exitP);

  const tx = (1 - enterSpring) * -140 - exitP * 280;
  const ry = (1 - enterSpring) * 16 - exitP * 14;

  const r1On = prog(t, 1.8, 2.28, easeOutCubic);
  const r1CheckDraw = prog(t, 1.9, 2.42, easeOutCubic);
  const r1IconSpring = spring({
    frame: Math.max(0, frame - Math.round(1.85 * fps)),
    fps,
    config: { damping: 12, stiffness: 210, mass: 0.7 },
  });
  const r1GlowDim = lerp(1, 0.72, prog(t, 3.6, 4.0, softOut));

  const r2Lock = prog(t, 3.6, 3.92, easeOutCubic);
  const r2XDraw1 = prog(t, 3.66, 3.84, easeOutCubic);
  const r2XDraw2 = prog(t, 3.8, 3.98, easeOutCubic);
  const shakeDt = t - 3.66;
  const r2Shake =
    shakeDt >= 0 && shakeDt <= 0.14
      ? Math.sin(shakeDt * 95) * 8 * (1 - shakeDt / 0.14)
      : 0;

  return (
    <div
      style={{
        position: "absolute",
        left: 92,
        top: 675,
        width: 572,
        opacity: op,
        transform: `translateZ(36px) translateX(${tx.toFixed(1)}px) rotateY(${ry.toFixed(2)}deg)`,
        transformStyle: "preserve-3d",
        zIndex: 20,
      }}
    >
      <div
        style={{
          position: "relative",
          borderRadius: 28,
          background:
            "linear-gradient(165deg, rgba(39, 28, 22, 0.90) 0%, rgba(20, 15, 13, 0.94) 100%)",
          border: "1.5px solid rgba(217, 155, 67, 0.34)",
          boxShadow:
            "0 28px 60px rgba(0,0,0,0.68), inset 0 1px 0 rgba(245,216,168,0.22)",
          backdropFilter: "blur(18px)",
          padding: "30px 28px 26px",
          display: "flex",
          flexDirection: "column",
          gap: 20,
          overflow: "hidden",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 34,
            right: 34,
            height: 2,
            background: `linear-gradient(90deg, transparent, ${PALETTE.gold}, transparent)`,
            opacity: 0.72,
          }}
        />
        <div
          style={{
            display: "flex",
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
            borderBottom: "1px solid rgba(244,238,228,0.10)",
            paddingBottom: 16,
          }}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
            <span
              style={{
                fontFamily: FONT_EN,
                fontWeight: 700,
                fontSize: 15,
                letterSpacing: "2.4px",
                color: PALETTE.gold,
                textTransform: "uppercase",
              }}
            >
              DAILY WORSHIP
            </span>
            <span
              style={{
                fontFamily: FONT_EN,
                fontWeight: 600,
                fontSize: 13,
                color: "rgba(244,238,228,0.48)",
              }}
            >
              Habit Check
            </span>
          </div>
          <span
            style={{
              fontFamily: FONT_AR,
              fontWeight: 700,
              fontSize: 34,
              color: PALETTE.cream,
              lineHeight: 1.1,
              direction: "rtl",
            }}
          >
            جدول يومه
          </span>
        </div>

        {/* ROW 1: صلاة الفجر */}
        <div
          style={{
            position: "relative",
            borderRadius: 20,
            padding: "16px 18px",
            display: "flex",
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 14,
            background:
              r1On > 0.01
                ? `linear-gradient(135deg, rgba(111,139,94,${(0.32 * r1On).toFixed(3)}) 0%, rgba(217,155,67,${(0.18 * r1On).toFixed(3)}) 100%)`
                : "rgba(244,238,228,0.04)",
            border:
              r1On > 0.01
                ? `1.5px solid rgba(154, 189, 122, ${(0.25 + 0.6 * r1On * r1GlowDim).toFixed(3)})`
                : "1.5px solid rgba(244,238,228,0.12)",
            boxShadow:
              r1On > 0.01
                ? `0 0 ${(28 * r1On * r1GlowDim).toFixed(1)}px rgba(111,139,94,${(0.42 * r1On * r1GlowDim).toFixed(3)}), inset 0 1px 0 rgba(245,216,168,${(0.26 * r1On).toFixed(3)})`
                : "none",
          }}
        >
          <div
            style={{
              width: 56,
              height: 56,
              borderRadius: "50%",
              flexShrink: 0,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              background:
                r1On > 0.01
                  ? `linear-gradient(135deg, rgba(111,139,94,${(0.95 * r1On).toFixed(3)}), rgba(217,155,67,${(0.85 * r1On).toFixed(3)}))`
                  : "rgba(244,238,228,0.05)",
              border:
                r1On > 0.01
                  ? `2px solid rgba(245,216,168,${(0.85 * r1On).toFixed(3)})`
                  : "2px dashed rgba(244,238,228,0.28)",
              boxShadow:
                r1On > 0.01
                  ? `0 0 ${(20 * r1On * r1GlowDim).toFixed(1)}px rgba(217,155,67,0.5)`
                  : "none",
            }}
          >
            <svg width="30" height="30" viewBox="0 0 30 30">
              <path
                d="M 6 15.5 L 12.2 21.5 L 24.5 8.5"
                fill="none"
                stroke="#FAF5EE"
                strokeWidth="3.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray="30"
                strokeDashoffset={((1 - r1CheckDraw) * 30).toFixed(2)}
                style={{ opacity: r1CheckDraw > 0.02 ? 1 : 0 }}
              />
            </svg>
          </div>
          <div
            style={{
              flex: 1,
              display: "flex",
              flexDirection: "column",
              alignItems: "flex-end",
              direction: "rtl",
              gap: 2,
            }}
          >
            <span
              style={{
                fontFamily: FONT_AR,
                fontWeight: 700,
                fontSize: 34,
                color: r1On > 0.35 ? PALETTE.goldLight : PALETTE.cream,
                lineHeight: 1.15,
              }}
            >
              صلاة الفجر
            </span>
            <span
              style={{
                fontFamily: FONT_EN,
                fontWeight: 600,
                fontSize: 13,
                letterSpacing: "1.2px",
                color:
                  r1On > 0.35
                    ? "rgba(245,216,168,0.88)"
                    : "rgba(244,238,228,0.50)",
                direction: "ltr",
              }}
            >
              {r1On > 0.4 ? "FAJR • IN MOSQUE ✓" : "FAJR PRAYER"}
            </span>
          </div>
          <div
            style={{
              width: 82,
              height: 82,
              borderRadius: 16,
              flexShrink: 0,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              background:
                r1On > 0.01
                  ? `rgba(217,155,67,${(0.14 * r1On).toFixed(3)})`
                  : "rgba(244,238,228,0.03)",
              border: "1px solid rgba(244,238,228,0.08)",
            }}
          >
            <Img
              src={staticFile("assets/icon_mosque_fajr.png")}
              style={{
                height: 70,
                width: "auto",
                opacity: lerp(0.28, 1.0, r1On),
                filter:
                  r1On > 0.01
                    ? `grayscale(${((1 - r1On) * 100).toFixed(0)}%) drop-shadow(0 0 12px rgba(217,155,67,${(0.45 * r1On).toFixed(2)}))`
                    : "grayscale(100%)",
                transform: `scale(${(0.76 + 0.32 * r1IconSpring).toFixed(3)}) rotate(${((1 - r1IconSpring) * -10 + r1On * Math.sin(t * 2.5) * 2.5).toFixed(2)}deg)`,
              }}
            />
          </div>
        </div>

        {/* ROW 2: قيام الليل */}
        <div
          style={{
            position: "relative",
            borderRadius: 20,
            padding: "16px 18px",
            display: "flex",
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 14,
            opacity: lerp(1, 0.56, r2Lock),
            transform: `translateX(${r2Shake.toFixed(1)}px)`,
            background:
              r2Lock > 0.01
                ? `rgba(82, 20, 20, ${(0.34 * r2Lock).toFixed(3)})`
                : "rgba(244,238,228,0.04)",
            border:
              r2Lock > 0.01
                ? `1.5px solid rgba(210, 52, 52, ${(0.25 + 0.65 * r2Lock).toFixed(3)})`
                : "1.5px solid rgba(244,238,228,0.12)",
            boxShadow:
              r2Lock > 0.01
                ? `0 0 ${(22 * r2Lock).toFixed(1)}px rgba(210,52,52,${(0.32 * r2Lock).toFixed(3)})`
                : "none",
          }}
        >
          <div
            style={{
              width: 56,
              height: 56,
              borderRadius: "50%",
              flexShrink: 0,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              background:
                r2Lock > 0.01
                  ? `rgba(210,52,52,${(0.92 * r2Lock).toFixed(3)})`
                  : "rgba(244,238,228,0.05)",
              border:
                r2Lock > 0.01
                  ? `2px solid rgba(255,190,190,${(0.65 * r2Lock).toFixed(3)})`
                  : "2px dashed rgba(244,238,228,0.28)",
            }}
          >
            <svg width="26" height="26" viewBox="0 0 26 26">
              <line
                x1="6"
                y1="6"
                x2="20"
                y2="20"
                stroke="#FAF5EE"
                strokeWidth="3.6"
                strokeLinecap="round"
                strokeDasharray="20"
                strokeDashoffset={((1 - r2XDraw1) * 20).toFixed(2)}
                style={{ opacity: r2XDraw1 > 0.02 ? 1 : 0 }}
              />
              <line
                x1="20"
                y1="6"
                x2="6"
                y2="20"
                stroke="#FAF5EE"
                strokeWidth="3.6"
                strokeLinecap="round"
                strokeDasharray="20"
                strokeDashoffset={((1 - r2XDraw2) * 20).toFixed(2)}
                style={{ opacity: r2XDraw2 > 0.02 ? 1 : 0 }}
              />
            </svg>
          </div>
          <div
            style={{
              flex: 1,
              display: "flex",
              flexDirection: "column",
              alignItems: "flex-end",
              direction: "rtl",
              gap: 2,
            }}
          >
            <span
              style={{
                fontFamily: FONT_AR,
                fontWeight: 700,
                fontSize: 34,
                color: PALETTE.cream,
                lineHeight: 1.15,
                textDecoration: r2Lock > 0.55 ? "line-through" : "none",
                textDecorationColor: "rgba(210,52,52,0.85)",
                textDecorationThickness: "3px",
              }}
            >
              قيام الليل
            </span>
            <span
              style={{
                fontFamily: FONT_EN,
                fontWeight: 600,
                fontSize: 13,
                letterSpacing: "1.2px",
                color:
                  r2Lock > 0.4
                    ? "rgba(255,165,165,0.9)"
                    : "rgba(244,238,228,0.50)",
                direction: "ltr",
              }}
            >
              {r2Lock > 0.4 ? "QIYAM • MISSED ✗" : "NIGHT PRAYER"}
            </span>
          </div>
          <div
            style={{
              width: 82,
              height: 82,
              borderRadius: 16,
              flexShrink: 0,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              background: "rgba(244,238,228,0.03)",
              border: "1px solid rgba(244,238,228,0.08)",
            }}
          >
            <Img
              src={staticFile("assets/icon_prayer_mat_night.png")}
              style={{
                height: 60,
                width: "auto",
                opacity: lerp(0.68, 0.5, r2Lock),
                filter: `grayscale(${lerp(20, 100, r2Lock).toFixed(0)}%) brightness(${lerp(0.98, 0.82, r2Lock).toFixed(2)})`,
              }}
            />
          </div>
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
            paddingTop: 6,
          }}
        >
          <div style={{ display: "flex", flexDirection: "row", gap: 10 }}>
            <div
              style={{
                width: 34,
                height: 6,
                borderRadius: 3,
                background:
                  r1On > 0.2 ? PALETTE.emeraldGold : "rgba(244,238,228,0.16)",
              }}
            />
            <div
              style={{
                width: 34,
                height: 6,
                borderRadius: 3,
                background:
                  r2Lock > 0.2 ? PALETTE.crimson : "rgba(244,238,228,0.16)",
              }}
            />
          </div>
          <span
            style={{
              fontFamily: FONT_EN,
              fontWeight: 600,
              fontSize: 13,
              letterSpacing: "1.4px",
              color:
                r2Lock > 0.4
                  ? "rgba(255,155,155,0.85)"
                  : r1On > 0.4
                    ? PALETTE.goldLight
                    : "rgba(244,238,228,0.42)",
            }}
          >
            {r2Lock > 0.4 ? "1 / 2 KEPT" : r1On > 0.4 ? "FAJR ACTIVE" : "STATUS"}
          </span>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// STATION 1: APPROVED MORPHING COMFORT GAUGE -> 10%/90% BLISS SCALE
// ============================================================================
const ComfortToBlissScale: React.FC<{ t: number; frame: number; fps: number }> = ({
  t,
  frame,
  fps,
}) => {
  if (t < 4.95 || t > 11.4) return null;

  const enterSpring = spring({
    frame: Math.max(0, frame - Math.round(5.04 * fps)),
    fps,
    config: { damping: 16, stiffness: 155, mass: 0.85 },
  });
  const enterOp = prog(t, 5.02, 5.34, softOut);
  const comfortFill = prog(t, 5.3, 7.1, easeOutCubic);
  const comfortPct = Math.round(comfortFill * 100);
  const reveal = prog(t, 8.1, 9.48, easeInOutQuart);
  const revealPulse = 0.72 + 0.28 * Math.sin(Math.max(0, t - 8.7) * 5.2);
  const badgePop = spring({
    frame: Math.max(0, frame - Math.round(8.62 * fps)),
    fps,
    config: { damping: 14, stiffness: 185, mass: 0.8 },
  });
  const badgeOp = prog(t, 8.55, 8.95, softOut);

  const bottomY = lerp(1385, 1485, reveal);
  const chamberH = lerp(390, 910, reveal);
  const chamberW = lerp(176, 206, reveal);
  const topY = bottomY - chamberH;
  const centerX = lerp(330, 325, reveal);
  const fillFraction = lerp(comfortFill, 0.12, reveal);
  const fillH = Math.max(0, chamberH * fillFraction);
  const tickLevels = [0.2, 0.35, 0.5, 0.65, 0.8, 0.92];
  const comfortTitleOp = 1 - prog(t, 8.12, 8.52, softOut);
  const blissTitleOp = prog(t, 8.45, 8.92, softOut);

  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        width: 1080,
        height: 1920,
        opacity: enterOp,
        transform: `translateZ(var(--cam-card-z, 0px)) translateY(${((1 - enterSpring) * 44).toFixed(1)}px)`,
        zIndex: 21,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          position: "absolute",
          left: centerX - 230,
          width: 460,
          top: topY - 82,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 3,
        }}
      >
        <div
          style={{
            position: "absolute",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            opacity: comfortTitleOp,
          }}
        >
          <span
            style={{
              fontFamily: FONT_EN,
              fontWeight: 700,
              fontSize: 16,
              letterSpacing: "2.4px",
              color: "#A8C090",
            }}
          >
            COMFORT
          </span>
          <span
            style={{
              fontFamily: FONT_AR,
              fontWeight: 700,
              fontSize: 34,
              color: PALETTE.cream,
              direction: "rtl",
            }}
          >
            مستوى الراحة
          </span>
        </div>
        <div
          style={{
            position: "absolute",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            opacity: blissTitleOp,
          }}
        >
          <span
            style={{
              fontFamily: FONT_EN,
              fontWeight: 700,
              fontSize: 15,
              letterSpacing: "2.4px",
              color: PALETTE.gold,
            }}
          >
            FULL BLISS SCALE
          </span>
          <span
            style={{
              fontFamily: FONT_AR,
              fontWeight: 700,
              fontSize: 31,
              color: PALETTE.goldLight,
              direction: "rtl",
              textShadow: `0 0 22px ${PALETTE.goldGlow}`,
            }}
          >
            النعيم الكامل 100%
          </span>
        </div>
      </div>

      <div
        style={{
          position: "absolute",
          left: centerX - chamberW / 2,
          top: topY,
          width: chamberW,
          height: chamberH,
          borderRadius: 34,
          background:
            reveal > 0.1
              ? `linear-gradient(180deg, rgba(217,155,67,${(0.08 * reveal).toFixed(3)}) 0%, rgba(28,20,16,0.92) 48%, rgba(20,15,13,0.96) 100%)`
              : "rgba(26, 19, 15, 0.90)",
          border:
            reveal > 0.1
              ? `2px solid rgba(217,155,67,${lerp(0.36, 0.72, reveal).toFixed(3)})`
              : "2px solid rgba(140,163,116,0.42)",
          boxShadow:
            reveal > 0.1
              ? `0 28px 64px rgba(0,0,0,0.72), 0 0 ${(38 * reveal * revealPulse).toFixed(1)}px rgba(217,155,67,0.22), inset 0 1px 0 rgba(245,216,168,0.26)`
              : "0 24px 56px rgba(0,0,0,0.68), inset 0 1px 0 rgba(244,238,228,0.16)",
          overflow: "hidden",
        }}
      >
        {[0.25, 0.5, 0.75].map((lvl, idx) => (
          <div
            key={`c-${idx}`}
            style={{
              position: "absolute",
              left: 16,
              right: 16,
              bottom: `${(lvl * 100).toFixed(1)}%`,
              borderTop: "1px solid rgba(255,248,230,0.22)",
              opacity: (1 - reveal) * 0.7,
              zIndex: 3,
              pointerEvents: "none",
            }}
          />
        ))}
        {tickLevels.map((lvl, idx) => (
          <div
            key={idx}
            style={{
              position: "absolute",
              left: 16,
              right: 16,
              bottom: `${(lvl * 100).toFixed(1)}%`,
              borderTop: "1.5px dashed rgba(217,155,67,0.34)",
              opacity: reveal * 0.85,
            }}
          >
            <span
              style={{
                position: "absolute",
                right: 0,
                top: -20,
                fontFamily: FONT_EN,
                fontWeight: 700,
                fontSize: 12,
                color: "rgba(245,216,168,0.48)",
                fontVariantNumeric: "tabular-nums",
                opacity:
                  Math.abs(lvl - 0.5) < 0.05 || Math.abs(lvl - 0.65) < 0.05
                    ? 0
                    : 1,
              }}
            >
              {Math.round(lvl * 100)}%
            </span>
          </div>
        ))}
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: 42,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 10,
            opacity: reveal * 0.48,
            transform: `translateY(${(-((t * 36) % 24)).toFixed(1)}px)`,
          }}
        >
          {[0, 1, 2].map((i) => (
            <svg key={i} width="32" height="18" viewBox="0 0 32 18">
              <path
                d="M 4 14 L 16 4 L 28 14"
                fill="none"
                stroke={PALETTE.goldLight}
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity={0.3 + i * 0.25}
              />
            </svg>
          ))}
        </div>
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: 0,
            bottom: fillH,
            backgroundImage:
              "repeating-linear-gradient(-45deg, rgba(217,155,67,0.045) 0px, rgba(217,155,67,0.045) 8px, transparent 8px, transparent 22px)",
            opacity: reveal,
          }}
        />
        <div
          style={{
            position: "absolute",
            left: 8,
            right: 8,
            bottom: 8,
            height: Math.max(0, fillH - 12),
            borderRadius: 24,
            background:
              reveal > 0.4
                ? "linear-gradient(180deg, #D99B43 0%, #6F8B5E 45%, #5B6B4F 100%)"
                : "linear-gradient(180deg, #D99B43 0%, #8CA374 46%, #5B6B4F 100%)",
            boxShadow:
              "0 0 28px rgba(140,163,116,0.42), inset 0 2px 0 rgba(255,248,230,0.45)",
          }}
        >
          <div
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              height: 14,
              borderRadius: "24px 24px 0 0",
              background:
                "linear-gradient(180deg, rgba(255,248,225,0.52) 0%, rgba(255,248,225,0) 100%)",
            }}
          />
        </div>
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            bottom: fillH,
            borderTop: `2.5px dashed rgba(210, 52, 52, ${reveal.toFixed(3)})`,
            boxShadow:
              reveal > 0.2 ? "0 0 14px rgba(210,52,52,0.75)" : "none",
          }}
        />
      </div>

      <div
        style={{
          position: "absolute",
          left: centerX - 180,
          width: 360,
          top: bottomY + 22,
          display: "flex",
          justifyContent: "center",
          opacity: 1 - prog(t, 8.2, 8.6, softOut),
        }}
      >
        <div
          style={{
            padding: "10px 24px",
            borderRadius: 999,
            background:
              comfortPct >= 98
                ? "linear-gradient(135deg, rgba(111,139,94,0.92), rgba(154,128,62,0.88))"
                : "rgba(32, 24, 19, 0.90)",
            border:
              comfortPct >= 98
                ? "1.5px solid rgba(245,216,168,0.75)"
                : "1.5px solid rgba(140,163,116,0.45)",
            boxShadow:
              comfortPct >= 98
                ? "0 12px 30px rgba(0,0,0,0.55), 0 0 26px rgba(140,163,116,0.48)"
                : "0 10px 24px rgba(0,0,0,0.45)",
            display: "flex",
            flexDirection: "row",
            alignItems: "center",
            gap: 12,
            direction: "rtl",
          }}
        >
          <span
            style={{
              fontFamily: FONT_EN,
              fontWeight: 700,
              fontSize: 28,
              color: "#FAF5EE",
              fontVariantNumeric: "tabular-nums",
              direction: "ltr",
            }}
          >
            {comfortPct}%
          </span>
          <span
            style={{
              fontFamily: FONT_AR,
              fontWeight: 700,
              fontSize: 26,
              color: "#FAF5EE",
            }}
          >
            {comfortPct >= 98 ? "مستريح ✓" : "يرتاح..."}
          </span>
        </div>
      </div>

      <div
        style={{
          position: "absolute",
          left: centerX + chamberW / 2 + 20,
          bottom: 1920 - bottomY + 18,
          opacity: prog(t, 8.65, 9.05, softOut),
          transform: `translateX(${((1 - prog(t, 8.65, 9.05, easeOutCubic)) * -18).toFixed(1)}px)`,
          display: "flex",
          flexDirection: "row",
          alignItems: "center",
          gap: 8,
        }}
      >
        <div style={{ width: 24, height: 2, background: PALETTE.crimson }} />
        <div
          style={{
            padding: "8px 18px",
            borderRadius: 14,
            background: "rgba(210, 52, 52, 0.90)",
            border: "1.5px solid rgba(255,210,210,0.55)",
            boxShadow: `0 8px 24px rgba(0,0,0,0.55), 0 0 22px ${PALETTE.crimsonGlow}`,
            direction: "rtl",
            display: "flex",
            alignItems: "center",
            gap: 6,
          }}
        >
          <span
            style={{
              fontFamily: FONT_AR,
              fontWeight: 700,
              fontSize: 28,
              color: "#FAF5EE",
              whiteSpace: "nowrap",
            }}
          >
            10% فقط!
          </span>
        </div>
      </div>

      <div
        style={{
          position: "absolute",
          left: centerX - 180,
          width: 360,
          top: topY + chamberH * 0.36,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          opacity: badgeOp,
          transform: `scale(${(0.76 + 0.24 * badgePop + (revealPulse - 0.86) * 0.14).toFixed(3)})`,
        }}
      >
        <div
          style={{
            padding: "16px 24px",
            borderRadius: 22,
            background:
              "linear-gradient(150deg, rgba(44, 28, 16, 0.94) 0%, rgba(24, 16, 12, 0.96) 100%)",
            border: `2px solid ${PALETTE.gold}`,
            boxShadow: `0 18px 42px rgba(0,0,0,0.72), 0 0 ${(34 * revealPulse).toFixed(1)}px rgba(217,155,67,0.52)`,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 4,
          }}
        >
          <span
            style={{
              fontFamily: FONT_AR,
              fontWeight: 700,
              fontSize: 38,
              color: PALETTE.goldLight,
              direction: "rtl",
              lineHeight: 1.15,
              whiteSpace: "nowrap",
              textShadow: `0 0 22px ${PALETTE.goldGlow}`,
            }}
          >
            90% نعيم غايب!
          </span>
          <span
            style={{
              fontFamily: FONT_EN,
              fontWeight: 700,
              fontSize: 13,
              letterSpacing: "1.8px",
              color: PALETTE.gold,
              whiteSpace: "nowrap",
            }}
          >
            THE BLISS HE DOESN&apos;T SEE
          </span>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// STATION 2: APPROVED PARTING VEIL DOORS + RADIANT PRAYER MAT
// ============================================================================
const PartingVeilAndPrayerMat: React.FC<{ t: number }> = ({ t }) => {
  if (t < 10.4 || t > 21.5) return null;

  const partOpen = prog(t, 11.0, 12.6, easeInOutQuart);
  const beamGlow = prog(t, 11.05, 12.55, easeOutCubic);
  const meterShift = prog(t, 14.95, 15.62, easeInOutQuart);
  const archFrameOp = 1 - prog(t, 14.95, 15.48, softOut);
  const matRise = prog(t, 11.15, 12.55, easeOutCubic);
  const matFloatY = Math.sin(Math.max(0, t - 11.0) * 2.2) * 9;
  const matPulse = 0.85 + 0.15 * Math.sin(Math.max(0, t - 11.0) * 3.1);

  const portalLeft = lerp(96, 286, meterShift);
  const portalTop = lerp(695, 760, meterShift);
  const portalW = lerp(494, 345, meterShift);
  const portalH = lerp(740, 620, meterShift);

  return (
    <div
      style={{
        position: "absolute",
        left: portalLeft,
        top: portalTop,
        width: portalW,
        height: portalH,
        zIndex: 17,
      }}
    >
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "52%",
          width: lerp(640, 520, meterShift),
          height: lerp(640, 520, meterShift),
          borderRadius: "50%",
          transform: `translate(-50%, -50%) scale(${(0.92 + 0.1 * matPulse).toFixed(3)})`,
          background:
            "radial-gradient(circle, rgba(245,216,168,0.44) 0%, rgba(217,155,67,0.22) 38%, rgba(217,155,67,0) 72%)",
          opacity: beamGlow,
          pointerEvents: "none",
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          borderRadius: "250px 250px 26px 26px",
          overflow: archFrameOp > 0.05 ? "hidden" : "visible",
          border:
            archFrameOp > 0.05
              ? `2px solid rgba(217,155,67,${(0.55 * archFrameOp).toFixed(3)})`
              : "none",
          boxShadow:
            archFrameOp > 0.05
              ? `0 26px 62px rgba(0,0,0,0.68), 0 0 ${(44 * beamGlow * archFrameOp).toFixed(1)}px rgba(217,155,67,0.30)`
              : "none",
          background:
            archFrameOp > 0.05
              ? `radial-gradient(circle at 50% 42%, rgba(245,202,118,${(0.36 * beamGlow * archFrameOp).toFixed(3)}) 0%, rgba(196,126,44,${(0.28 * beamGlow * archFrameOp).toFixed(3)}) 46%, rgba(44,28,16,${(0.86 * archFrameOp).toFixed(3)}) 88%, rgba(20,15,13,${(0.94 * archFrameOp).toFixed(3)}) 100%)`
              : "transparent",
        }}
      >
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: -20,
            bottom: 0,
            width: `${lerp(4, 88, beamGlow).toFixed(1)}%`,
            transform: "translateX(-50%)",
            background:
              "linear-gradient(180deg, rgba(255,246,216,0.38) 0%, rgba(217,155,67,0.22) 55%, rgba(217,155,67,0.03) 100%)",
            filter: "blur(18px)",
            opacity: lerp(1, 0.52, meterShift),
          }}
        />
        <div
          style={{
            position: "absolute",
            left: "12%",
            right: "12%",
            bottom: 36,
            height: 60,
            borderRadius: "50%",
            background:
              "radial-gradient(ellipse, rgba(245,216,168,0.42) 0%, rgba(217,155,67,0) 72%)",
            opacity: beamGlow,
          }}
        />
        <GoldenMotesField
          t={t}
          startSec={11.0}
          height={portalH}
          intensity={beamGlow}
        />
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: "52%",
            transform: `translate(-50%, -50%) translateY(${((1 - matRise) * 65 + matFloatY).toFixed(1)}px) scale(${(lerp(0.82, 1.0, matRise) * lerp(1.0, 0.9, meterShift)).toFixed(3)})`,
            opacity: prog(t, 11.08, 11.7, softOut),
            filter: `drop-shadow(0 0 ${(28 * matPulse).toFixed(0)}px rgba(245,216,168,0.52)) drop-shadow(0 24px 36px rgba(0,0,0,0.62))`,
          }}
        >
          <Img
            src={staticFile("assets/icon_prayer_mat_night.png")}
            style={{ height: 315, width: "auto", display: "block" }}
          />
        </div>

        {archFrameOp > 0.02 && partOpen < 0.995 && (
          <>
            <div
              style={{
                position: "absolute",
                left: 0,
                top: 0,
                width: "50%",
                height: "100%",
                transform: `translateX(${(-partOpen * 96).toFixed(2)}%)`,
                background:
                  "linear-gradient(90deg, rgba(16,12,10,0.97) 0%, rgba(30,22,18,0.94) 84%, rgba(56,38,24,0.92) 100%)",
                borderRight: `2px solid rgba(217,155,67,${(0.75 * (1 - partOpen * 0.4)).toFixed(3)})`,
                boxShadow: "inset -18px 0 36px rgba(0,0,0,0.55)",
                opacity: archFrameOp,
              }}
            >
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  backgroundImage:
                    "repeating-linear-gradient(90deg, rgba(245,216,168,0.04) 0px, rgba(245,216,168,0.04) 2px, transparent 2px, transparent 34px)",
                }}
              />
              <div
                style={{
                  position: "absolute",
                  right: 18,
                  top: "52%",
                  width: 6,
                  height: 68,
                  borderRadius: 4,
                  background: `linear-gradient(180deg, ${PALETTE.goldLight}, ${PALETTE.bronze})`,
                  boxShadow: "0 0 12px rgba(217,155,67,0.55)",
                }}
              />
            </div>
            <div
              style={{
                position: "absolute",
                right: 0,
                top: 0,
                width: "50%",
                height: "100%",
                transform: `translateX(${(partOpen * 96).toFixed(2)}%)`,
                background:
                  "linear-gradient(270deg, rgba(16,12,10,0.97) 0%, rgba(30,22,18,0.94) 84%, rgba(56,38,24,0.92) 100%)",
                borderLeft: `2px solid rgba(217,155,67,${(0.75 * (1 - partOpen * 0.4)).toFixed(3)})`,
                boxShadow: "inset 18px 0 36px rgba(0,0,0,0.55)",
                opacity: archFrameOp,
              }}
            >
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  backgroundImage:
                    "repeating-linear-gradient(90deg, rgba(245,216,168,0.04) 0px, rgba(245,216,168,0.04) 2px, transparent 2px, transparent 34px)",
                }}
              />
              <div
                style={{
                  position: "absolute",
                  left: 18,
                  top: "52%",
                  width: 6,
                  height: 68,
                  borderRadius: 4,
                  background: `linear-gradient(180deg, ${PALETTE.goldLight}, ${PALETTE.bronze})`,
                  boxShadow: "0 0 12px rgba(217,155,67,0.55)",
                }}
              />
            </div>
          </>
        )}

        {archFrameOp > 0.02 && t < 11.6 && (
          <div
            style={{
              position: "absolute",
              left: "50%",
              top: 0,
              bottom: 0,
              width: 10,
              transform: "translateX(-50%)",
              background:
                "linear-gradient(180deg, rgba(255,248,220,0) 0%, rgba(255,232,168,0.95) 50%, rgba(255,248,220,0) 100%)",
              filter: "blur(6px)",
              opacity: band(t, 10.75, 11.05, 11.2, 11.58),
            }}
          />
        )}
      </div>
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: -56,
          display: "flex",
          justifyContent: "center",
          opacity: prog(t, 11.65, 12.15, softOut) * archFrameOp,
        }}
      >
        <div
          style={{
            padding: "8px 22px",
            borderRadius: 999,
            background: "rgba(28, 20, 15, 0.90)",
            border: "1.5px solid rgba(217,155,67,0.55)",
            boxShadow: "0 10px 26px rgba(0,0,0,0.55)",
            fontFamily: FONT_EN,
            fontWeight: 700,
            fontSize: 14,
            letterSpacing: "2px",
            color: PALETTE.goldLight,
          }}
        >
          DOOR OF QIYAM • OPENED
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// STATION 2: APPROVED EXPLODING BLISS METER (10% ---> 100%)
// ============================================================================
const ExplodingBlissMeter: React.FC<{ t: number; frame: number; fps: number }> = ({
  t,
  frame,
  fps,
}) => {
  if (t < 14.95 || t > 21.5) return null;

  const enterSpring = spring({
    frame: Math.max(0, frame - Math.round(15.0 * fps)),
    fps,
    config: { damping: 16, stiffness: 150, mass: 0.85 },
  });
  const enterOp = prog(t, 14.98, 15.32, softOut);
  const rocket = prog(t, 15.2, 17.7, easeInOutQuart);
  const pct = Math.round(lerp(10, 100, rocket));
  const fillFrac = lerp(0.12, 1.0, rocket);

  const ringElapsed = Math.max(0, t - 17.15);
  const ring1 = (ringElapsed % 1.35) / 1.35;
  const ringActive = prog(t, 17.05, 17.42, softOut);
  const finaleShift = prog(t, 18.55, 20.1, easeOutCubic);
  const meterLeft = lerp(104, 134, finaleShift);
  const meterTop = lerp(650, 668, finaleShift);
  const meterW = 148;
  const meterH = 800;

  return (
    <div
      style={{
        position: "absolute",
        left: meterLeft,
        top: meterTop,
        width: meterW,
        height: meterH,
        opacity: enterOp,
        transform: `translateZ(30px) translateX(${((1 - enterSpring) * -120).toFixed(1)}px) scale(${lerp(1, 0.94, finaleShift).toFixed(3)})`,
        transformOrigin: "center center",
        zIndex: 22,
        pointerEvents: "none",
      }}
    >
      {ringActive > 0.01 && (
        <>
          <div
            style={{
              position: "absolute",
              left: "50%",
              top: 0,
              width: 90 + ring1 * 210,
              height: 90 + ring1 * 210,
              borderRadius: "50%",
              transform: "translate(-50%, -50%)",
              border: `3px solid rgba(245,216,168,${((1 - ring1) * 0.85 * ringActive).toFixed(3)})`,
              boxShadow: `0 0 28px rgba(217,155,67,${((1 - ring1) * 0.65 * ringActive).toFixed(3)})`,
            }}
          />
          <div
            style={{
              position: "absolute",
              left: "50%",
              top: 0,
              width: 140,
              height: 140,
              borderRadius: "50%",
              transform: "translate(-50%, -50%)",
              background:
                "radial-gradient(circle, rgba(255,245,204,0.68) 0%, rgba(217,155,67,0.28) 42%, rgba(217,155,67,0) 74%)",
              opacity: ringActive,
            }}
          />
        </>
      )}
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: -66,
          transform: `translateX(-50%) scale(${(1 + ringActive * 0.08 * Math.sin(t * 7)).toFixed(3)})`,
          padding: "8px 18px",
          borderRadius: 999,
          background:
            pct >= 98
              ? "linear-gradient(135deg, #D99B43 0%, #9A5B22 100%)"
              : "rgba(30,22,16,0.92)",
          border: `1.5px solid ${pct >= 98 ? "#FFF2D2" : PALETTE.gold}`,
          boxShadow:
            pct >= 98
              ? "0 0 28px rgba(245,216,168,0.68), 0 10px 26px rgba(0,0,0,0.58)"
              : "0 10px 24px rgba(0,0,0,0.55)",
          whiteSpace: "nowrap",
        }}
      >
        <span
          style={{
            fontFamily: FONT_EN,
            fontWeight: 700,
            fontSize: 28,
            color: "#FAF5EE",
            fontVariantNumeric: "tabular-nums",
          }}
        >
          {pct}%
        </span>
      </div>
      <div
        style={{
          position: "absolute",
          inset: 0,
          borderRadius: 34,
          background: "rgba(22, 16, 13, 0.92)",
          border: `2px solid rgba(217,155,67,${lerp(0.45, 0.95, rocket).toFixed(3)})`,
          boxShadow: `0 26px 56px rgba(0,0,0,0.72), 0 0 ${(48 * rocket).toFixed(1)}px rgba(217,155,67,${(0.38 * rocket).toFixed(3)})`,
          overflow: "hidden",
        }}
      >
        {[0.25, 0.5, 0.75].map((lvl, i) => (
          <div
            key={i}
            style={{
              position: "absolute",
              left: 16,
              right: 16,
              bottom: `${lvl * 100}%`,
              borderTop: "1.5px dashed rgba(245,216,168,0.22)",
            }}
          />
        ))}
        <div
          style={{
            position: "absolute",
            left: 8,
            right: 8,
            bottom: 8,
            height: Math.max(24, (meterH - 16) * fillFrac),
            borderRadius: 26,
            background:
              "linear-gradient(180deg, #FFF2C8 0%, #F5D8A8 18%, #D99B43 56%, #9A5B22 100%)",
            boxShadow:
              "0 0 36px rgba(245,216,168,0.62), inset 0 2px 0 rgba(255,255,255,0.65)",
          }}
        >
          <div
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              height: 22,
              borderRadius: "26px 26px 0 0",
              background:
                "linear-gradient(180deg, rgba(255,255,255,0.75) 0%, rgba(255,255,255,0) 100%)",
            }}
          />
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          left: "50%",
          bottom: -52,
          transform: "translateX(-50%)",
          whiteSpace: "nowrap",
        }}
      >
        <span
          style={{
            fontFamily: FONT_AR,
            fontWeight: 700,
            fontSize: 25,
            color: PALETTE.goldLight,
            direction: "rtl",
            textShadow: `0 0 18px ${PALETTE.goldGlow}`,
          }}
        >
          النعيم الحقيقي
        </span>
      </div>
    </div>
  );
};

// ============================================================================
// STATION 3 (WARM CREAM): CONCENTRIC RIPPLES + 2-BEAT DIALOGUE QUOTE EXCHANGE
// ============================================================================
const SerenityRipplesAndPill: React.FC<{ t: number; frame: number; fps: number }> = ({
  t,
  frame,
  fps,
}) => {
  const op = band(t, 20.72, 21.15, 24.0, 24.34);
  if (op <= 0.005) return null;

  const pop = spring({
    frame: Math.max(0, frame - Math.round(20.9 * fps)),
    fps,
    config: { damping: 16, stiffness: 145, mass: 0.9 },
  });
  const elapsed = Math.max(0, t - 20.7);

  return (
    <div
      style={{
        position: "absolute",
        left: 72,
        top: 660,
        width: 530,
        height: 440,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        opacity: op,
        transform: `translateZ(30px) scale(${(0.88 + 0.12 * pop).toFixed(3)})`,
        zIndex: 20,
        pointerEvents: "none",
      }}
    >
      {/* Concentric expanding bronze ripple rings */}
      {[0, 0.33, 0.66].map((offset, i) => {
        const phase = (elapsed * 0.48 + offset) % 1;
        const size = 160 + phase * 330;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              width: size,
              height: size,
              borderRadius: "50%",
              border: `2px solid rgba(154, 91, 34, ${((1 - phase) * 0.42).toFixed(3)})`,
              background: `radial-gradient(circle, rgba(217,155,67,${((1 - phase) * 0.08).toFixed(3)}) 0%, rgba(217,155,67,0) 70%)`,
            }}
          />
        );
      })}

      {/* Editorial concept pill */}
      <div
        style={{
          position: "relative",
          padding: "26px 34px",
          borderRadius: 28,
          background:
            "linear-gradient(160deg, rgba(255,251,244,0.92) 0%, rgba(235,224,207,0.90) 100%)",
          border: "2px solid rgba(154,91,34,0.45)",
          boxShadow:
            "0 22px 48px rgba(42,25,16,0.16), inset 0 1px 0 rgba(255,255,255,0.85)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 10,
        }}
      >
        <div
          style={{
            width: 58,
            height: 3,
            borderRadius: 2,
            background: "linear-gradient(90deg, transparent, #9A5B22, transparent)",
          }}
        />
        <span
          style={{
            fontFamily: FONT_AR,
            fontWeight: 700,
            fontSize: 48,
            color: COLORS.bronzeActive,
            direction: "rtl",
            lineHeight: 1.15,
            whiteSpace: "nowrap",
          }}
        >
          طِيبُ النَّفْسِ
        </span>
        <span
          style={{
            fontFamily: FONT_EN,
            fontWeight: 700,
            fontSize: 15,
            letterSpacing: "2.4px",
            color: COLORS.bronzeText,
            textTransform: "uppercase",
            whiteSpace: "nowrap",
          }}
        >
          SERENITY OF THE SOUL
        </span>
      </div>
    </div>
  );
};

const CreamDialogueExchange: React.FC<{ t: number; frame: number; fps: number }> = ({
  t,
  frame,
  fps,
}) => {
  const op = band(t, 24.3, 24.6, 27.78, 28.0);
  if (op <= 0.005) return null;

  const q1Pop = spring({
    frame: Math.max(0, frame - Math.round(24.75 * fps)),
    fps,
    config: { damping: 15, stiffness: 155, mass: 0.85 },
  });
  const q1Op = prog(t, 24.7, 25.05, softOut);

  const lineDraw = prog(t, 26.25, 26.75, easeOutCubic);

  const q2Pop = spring({
    frame: Math.max(0, frame - Math.round(26.8 * fps)),
    fps,
    config: { damping: 13, stiffness: 185, mass: 0.78 },
  });
  const q2Op = prog(t, 26.76, 27.06, softOut);

  return (
    <div
      style={{
        position: "absolute",
        left: 74,
        top: 675,
        width: 525,
        display: "flex",
        flexDirection: "column",
        alignItems: "stretch",
        gap: 0,
        opacity: op,
        transform: "translateZ(34px)",
        zIndex: 21,
        pointerEvents: "none",
      }}
    >
      {/* Beat 1: Companion's Bronze Quote Pill */}
      <div
        dir="rtl"
        style={{
          alignSelf: "flex-start",
          padding: "18px 26px",
          borderRadius: "28px 28px 28px 8px",
          background:
            "linear-gradient(155deg, rgba(154,91,34,0.94) 0%, rgba(110,62,22,0.96) 100%)",
          border: "1.5px solid rgba(245,216,168,0.55)",
          boxShadow: "0 20px 44px rgba(42,25,16,0.24)",
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-end",
          gap: 6,
          opacity: q1Op,
          transform: `translateX(${((1 - q1Pop) * -45).toFixed(1)}px) scale(${(0.9 + 0.1 * q1Pop).toFixed(3)})`,
        }}
      >
        <span
          style={{
            fontFamily: FONT_EN,
            fontWeight: 700,
            fontSize: 13,
            letterSpacing: "2px",
            color: "rgba(245,216,168,0.88)",
            alignSelf: "flex-start",
            direction: "ltr",
          }}
        >
          الصحابي • COMPANION
        </span>
        <span
          style={{
            fontFamily: FONT_AR,
            fontWeight: 700,
            fontSize: 36,
            color: "#FAF5EE",
            direction: "rtl",
            lineHeight: 1.2,
            whiteSpace: "nowrap",
          }}
        >
          «أَرَاكَ طَيِّبَ النَّفْسِ»
        </span>
      </div>

      {/* Connecting thread */}
      <div style={{ height: 74, position: "relative", width: "100%" }}>
        <svg
          width="525"
          height="74"
          viewBox="0 0 525 74"
          style={{ position: "absolute", inset: 0 }}
        >
          <path
            d="M 190 0 C 190 42, 340 32, 340 74"
            fill="none"
            stroke="#9A5B22"
            strokeWidth="3"
            strokeDasharray="185"
            strokeDashoffset={((1 - lineDraw) * 185).toFixed(1)}
            opacity="0.65"
          />
        </svg>
      </div>

      {/* Beat 2: Prophet's ﷺ Golden-Accent Response Pill */}
      <div
        style={{
          alignSelf: "flex-end",
          padding: "20px 38px",
          borderRadius: "28px 28px 8px 28px",
          background:
            "linear-gradient(145deg, #D99B43 0%, #B77723 100%)",
          border: "2px solid #FFF2D2",
          boxShadow:
            "0 22px 48px rgba(154,91,34,0.34), 0 0 34px rgba(217,155,67,0.42)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 4,
          opacity: q2Op,
          transform: `translateY(${((1 - q2Pop) * 26).toFixed(1)}px) scale(${(0.84 + 0.16 * q2Pop).toFixed(3)})`,
        }}
      >
        <span
          style={{
            fontFamily: FONT_EN,
            fontWeight: 700,
            fontSize: 13,
            letterSpacing: "2px",
            color: "#FFF8E6",
          }}
        >
          النبي ﷺ • REPLY
        </span>
        <span
          style={{
            fontFamily: FONT_AR,
            fontWeight: 700,
            fontSize: 52,
            color: "#FFFFFF",
            direction: "rtl",
            lineHeight: 1.1,
          }}
        >
          «نَعَمْ»
        </span>
      </div>
    </div>
  );
};

// ============================================================================
// STATION 4: UNSEEN REALM HORIZONTAL SPECTRUM BAR (30.70 -> 34.45s)
// ============================================================================
const UnseenRealmSpectrum: React.FC<{ t: number; frame: number; fps: number }> = ({
  t,
  frame,
  fps,
}) => {
  const op = band(t, 30.52, 30.92, 34.18, 34.48);
  if (op <= 0.005) return null;

  const enter = spring({
    frame: Math.max(0, frame - Math.round(30.6 * fps)),
    fps,
    config: { damping: 16, stiffness: 145, mass: 0.9 },
  });
  const revealWave = prog(t, 31.35, 32.85, easeOutCubic);
  const pulse = 0.8 + 0.2 * Math.sin(t * 4.2);

  // Dynamic sine wave path for mysterious unseen feelings on the left 74%
  const wavePoints: string[] = [];
  for (let i = 0; i <= 28; i++) {
    const px = (i / 28) * 580;
    const py =
      38 +
      Math.sin(i * 0.62 - t * 4.6) * 16 +
      Math.cos(i * 1.15 - t * 2.9) * 7;
    wavePoints.push(`${i === 0 ? "M" : "L"} ${px.toFixed(1)} ${py.toFixed(1)}`);
  }
  const wavePath = wavePoints.join(" ");

  return (
    <div
      style={{
        position: "absolute",
        left: 92,
        right: 92,
        top: 615,
        opacity: op,
        transform: `translateZ(36px) translateY(${((1 - enter) * 34).toFixed(1)}px)`,
        zIndex: 20,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          borderRadius: 28,
          background:
            "linear-gradient(165deg, rgba(39,28,22,0.92) 0%, rgba(20,15,13,0.95) 100%)",
          border: "1.5px solid rgba(217,155,67,0.38)",
          boxShadow:
            "0 26px 56px rgba(0,0,0,0.68), inset 0 1px 0 rgba(245,216,168,0.20)",
          padding: "24px 28px 26px",
          display: "flex",
          flexDirection: "column",
          gap: 16,
        }}
      >
        {/* Header */}
        <div
          style={{
            display: "flex",
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <span
            style={{
              fontFamily: FONT_EN,
              fontWeight: 700,
              fontSize: 15,
              letterSpacing: "2.4px",
              color: PALETTE.gold,
            }}
          >
            UNSEEN REALM
          </span>
          <span
            style={{
              fontFamily: FONT_AR,
              fontWeight: 700,
              fontSize: 32,
              color: PALETTE.cream,
              direction: "rtl",
            }}
          >
            عالم المشاعر
          </span>
        </div>

        {/* Horizontal Spectrum Bar: Unseen (left 74%) | Dashed Veil | Known (right 26%) */}
        <div
          style={{
            position: "relative",
            height: 82,
            borderRadius: 18,
            background: "rgba(18,12,9,0.90)",
            border: "1.5px solid rgba(244,238,228,0.12)",
            overflow: "hidden",
            display: "flex",
            flexDirection: "row",
          }}
        >
          {/* Left 74%: Glowing Golden Unseen Wave */}
          <div
            style={{
              position: "relative",
              width: "74%",
              height: "100%",
              background: `linear-gradient(90deg, rgba(217,155,67,${(0.32 * pulse * revealWave).toFixed(3)}) 0%, rgba(154,91,34,${(0.20 * revealWave).toFixed(3)}) 85%, rgba(217,155,67,0.06) 100%)`,
              overflow: "hidden",
            }}
          >
            <svg
              width="590"
              height="82"
              viewBox="0 0 580 76"
              preserveAspectRatio="none"
              style={{
                position: "absolute",
                inset: 0,
                width: "100%",
                height: "100%",
                opacity: lerp(0.25, 0.95, revealWave),
              }}
            >
              <path
                d={wavePath}
                fill="none"
                stroke={PALETTE.goldLight}
                strokeWidth="3.5"
                strokeLinecap="round"
                style={{
                  filter: "drop-shadow(0 0 10px rgba(217,155,67,0.9))",
                }}
              />
              <path
                d={wavePath}
                fill="none"
                stroke={PALETTE.gold}
                strokeWidth="9"
                opacity="0.22"
              />
            </svg>
            <div
              style={{
                position: "absolute",
                left: 18,
                top: 10,
                padding: "3px 12px",
                borderRadius: 999,
                background: "rgba(217,155,67,0.22)",
                border: "1px solid rgba(245,216,168,0.45)",
                fontFamily: FONT_EN,
                fontWeight: 700,
                fontSize: 11,
                letterSpacing: "1.6px",
                color: PALETTE.goldLight,
              }}
            >
              ??? UNKNOWN
            </div>
          </div>

          {/* Dashed Veil Divider */}
          <div
            style={{
              width: 3,
              height: "100%",
              borderLeft: "2.5px dashed rgba(245,216,168,0.72)",
              boxShadow: "0 0 16px rgba(217,155,67,0.55)",
              zIndex: 4,
            }}
          />

          {/* Right 26%: Small Known Slice */}
          <div
            style={{
              width: "26%",
              height: "100%",
              background:
                "linear-gradient(135deg, rgba(111,139,94,0.42) 0%, rgba(91,107,79,0.28) 100%)",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: 2,
            }}
          >
            <span
              style={{
                fontFamily: FONT_EN,
                fontWeight: 700,
                fontSize: 13,
                letterSpacing: "1.8px",
                color: "#C4D6B2",
              }}
            >
              KNOWN
            </span>
            <span
              style={{
                fontFamily: FONT_AR,
                fontWeight: 700,
                fontSize: 22,
                color: PALETTE.cream,
                direction: "rtl",
              }}
            >
              اللي نعرفه
            </span>
          </div>
        </div>

        {/* Bottom Caption Row */}
        <div
          style={{
            display: "flex",
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
            direction: "rtl",
          }}
        >
          <span
            style={{
              fontFamily: FONT_AR,
              fontWeight: 700,
              fontSize: 27,
              color: PALETTE.goldLight,
              textShadow: `0 0 18px ${PALETTE.goldGlow}`,
              opacity: prog(t, 32.1, 32.6, softOut),
            }}
          >
            مشاعر ما نعرفش عنها حاجة!
          </span>
          <span
            style={{
              fontFamily: FONT_EN,
              fontWeight: 600,
              fontSize: 13,
              color: "rgba(244,238,228,0.52)",
              direction: "ltr",
            }}
          >
            BEYOND THE VEIL
          </span>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// STATION 5: 3-STEP KINETIC ROUTINE TIMELINE (34.50 -> 40.60s)
// ============================================================================
const ROUTINE_STEPS = [
  { at: 35.4, time: "08:00 ص", ar: "الشغل", en: "MORNING WORK" },
  { at: 37.2, time: "05:00 م", ar: "راجع مبسوط", en: "HEADING HOME" },
  { at: 38.6, time: "الغدا", ar: "مبسوط ومرضي ✓", en: "LUNCH • CONTENT" },
];

const RoutineTimelineCard: React.FC<{ t: number; frame: number; fps: number }> = ({
  t,
  frame,
  fps,
}) => {
  const op = band(t, 34.58, 34.95, 40.28, 40.62);
  if (op <= 0.005) return null;

  const enter = spring({
    frame: Math.max(0, frame - Math.round(34.62 * fps)),
    fps,
    config: { damping: 16, stiffness: 145, mass: 0.9 },
  });

  const lineProg = prog(t, 35.4, 38.8, easeOutCubic);

  return (
    <div
      style={{
        position: "absolute",
        left: 74,
        top: 660,
        width: 472,
        opacity: op,
        transform: `translateZ(34px) translateX(${((1 - enter) * -55).toFixed(1)}px)`,
        zIndex: 20,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          borderRadius: 28,
          background:
            "linear-gradient(165deg, rgba(39,28,22,0.90) 0%, rgba(20,15,13,0.94) 100%)",
          border: "1.5px solid rgba(217,155,67,0.34)",
          boxShadow: "0 26px 56px rgba(0,0,0,0.68)",
          padding: "24px 24px 26px",
          display: "flex",
          flexDirection: "column",
          gap: 18,
          position: "relative",
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
            borderBottom: "1px solid rgba(244,238,228,0.10)",
            paddingBottom: 12,
          }}
        >
          <span
            style={{
              fontFamily: FONT_EN,
              fontWeight: 700,
              fontSize: 13,
              letterSpacing: "2px",
              color: PALETTE.gold,
            }}
          >
            DAILY ROUTINE
          </span>
          <span
            style={{
              fontFamily: FONT_AR,
              fontWeight: 700,
              fontSize: 28,
              color: PALETTE.cream,
              direction: "rtl",
            }}
          >
            يومه المتكرر
          </span>
        </div>

        {/* Vertical Timeline Steps */}
        <div
          style={{
            position: "relative",
            display: "flex",
            flexDirection: "column",
            gap: 20,
            paddingRight: 26,
          }}
        >
          {/* Vertical Progress Rail */}
          <div
            style={{
              position: "absolute",
              right: 8,
              top: 24,
              bottom: 24,
              width: 3,
              borderRadius: 2,
              background: "rgba(244,238,228,0.12)",
            }}
          >
            <div
              style={{
                width: "100%",
                height: `${(lineProg * 100).toFixed(1)}%`,
                borderRadius: 2,
                background: `linear-gradient(180deg, ${PALETTE.goldLight}, ${PALETTE.emeraldGold})`,
                boxShadow: "0 0 12px rgba(217,155,67,0.55)",
              }}
            />
          </div>

          {ROUTINE_STEPS.map((s, i) => {
            const on = prog(t, s.at, s.at + 0.36, easeOutCubic);
            const pop = spring({
              frame: Math.max(0, frame - Math.round(s.at * fps)),
              fps,
              config: { damping: 14, stiffness: 180, mass: 0.78 },
            });
            const isLast = i === 2;
            return (
              <div
                key={i}
                style={{
                  position: "relative",
                  borderRadius: 18,
                  padding: "14px 16px",
                  background:
                    on > 0.05
                      ? isLast
                        ? `linear-gradient(135deg, rgba(111,139,94,${(0.36 * on).toFixed(3)}) 0%, rgba(217,155,67,${(0.18 * on).toFixed(3)}) 100%)`
                        : `rgba(217,155,67,${(0.16 * on).toFixed(3)})`
                      : "rgba(244,238,228,0.04)",
                  border:
                    on > 0.05
                      ? `1.5px solid rgba(217,155,67,${(0.24 + 0.56 * on).toFixed(3)})`
                      : "1.5px solid rgba(244,238,228,0.10)",
                  transform: `scale(${(0.95 + 0.05 * pop).toFixed(3)})`,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "flex-end",
                  direction: "rtl",
                  gap: 3,
                }}
              >
                {/* Node dot on right rail */}
                <div
                  style={{
                    position: "absolute",
                    right: -28,
                    top: "50%",
                    transform: "translateY(-50%)",
                    width: 18,
                    height: 18,
                    borderRadius: "50%",
                    background:
                      on > 0.2 ? (isLast ? "#9ABD7A" : PALETTE.gold) : "#2C1F18",
                    border: `2.5px solid ${on > 0.2 ? "#FFF2D2" : "rgba(244,238,228,0.28)"}`,
                    boxShadow:
                      on > 0.2 ? "0 0 16px rgba(217,155,67,0.72)" : "none",
                  }}
                />
                <div
                  style={{
                    width: "100%",
                    display: "flex",
                    flexDirection: "row",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <span
                    style={{
                      fontFamily: FONT_AR,
                      fontWeight: 700,
                      fontSize: 22,
                      color: on > 0.2 ? PALETTE.goldLight : "rgba(244,238,228,0.45)",
                    }}
                  >
                    {s.time}
                  </span>
                  <span
                    style={{
                      fontFamily: FONT_EN,
                      fontWeight: 700,
                      fontSize: 11,
                      letterSpacing: "1.4px",
                      color: on > 0.2 ? "rgba(245,216,168,0.8)" : "rgba(244,238,228,0.34)",
                      direction: "ltr",
                    }}
                  >
                    {s.en}
                  </span>
                </div>
                <span
                  style={{
                    fontFamily: FONT_AR,
                    fontWeight: 700,
                    fontSize: 31,
                    color: on > 0.2 ? PALETTE.cream : "rgba(244,238,228,0.42)",
                    lineHeight: 1.15,
                  }}
                >
                  {s.ar}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// STATION 6: SCALE-CONTRAST DIALOGUE + RISING COMPANY TOWER (40.65 -> 48.75s)
// ============================================================================
const ScaleContrastDialogueElements: React.FC<{
  t: number;
  frame: number;
  fps: number;
}> = ({ t, frame, fps }) => {
  if (t < 40.5 || t > 49.0) return null;

  // Mini office desk + "موظف" pill shrinks and slides down-left at 43.50s
  const shrinkP = prog(t, 43.45, 44.3, easeInOutQuart);
  const deskEnter = prog(t, 40.75, 41.18, easeOutCubic);

  // Company tower rises dramatically at 43.55 -> 44.45s
  const towerRise = prog(t, 43.55, 44.45, easeOutCubic);
  const towerGlowPulse = 0.8 + 0.2 * Math.sin(Math.max(0, t - 47.8) * 6.0);
  const finalBoost = prog(t, 47.8, 48.2, easeOutCubic);

  // Contrast pill "موظّف ⟶ صاحب الشركة"
  const contrastOp = band(t, 43.6, 43.95, 45.0, 45.25);

  // Hesitant reaction pill «أنا؟!» above Friend
  const anaOp = band(t, 45.15, 45.45, 47.62, 47.88);
  const anaPop = spring({
    frame: Math.max(0, frame - Math.round(45.2 * fps)),
    fps,
    config: { damping: 12, stiffness: 195, mass: 0.72 },
  });

  // Bold golden badge "لأ.. إنت ممكن!" beside Hero
  const momkenOp = prog(t, 47.82, 48.08, softOut);
  const momkenPop = spring({
    frame: Math.max(0, frame - Math.round(47.85 * fps)),
    fps,
    config: { damping: 12, stiffness: 210, mass: 0.72 },
  });

  return (
    <>
      {/* Shrinking "موظف" Pill + Mini Office Desk */}
      <div
        style={{
          position: "absolute",
          left: lerp(395, 295, shrinkP),
          top: lerp(965, 1345, shrinkP),
          width: 280,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 10,
          opacity: deskEnter * lerp(1.0, 0.42, shrinkP),
          transform: `translateZ(20px) scale(${lerp(1.0, 0.56, shrinkP).toFixed(3)})`,
          filter: shrinkP > 0.2 ? `grayscale(${(shrinkP * 75).toFixed(0)}%)` : undefined,
          zIndex: 13,
          pointerEvents: "none",
        }}
      >
        <div
          style={{
            padding: "6px 20px",
            borderRadius: 999,
            background: "rgba(38,28,22,0.92)",
            border: "1.5px solid rgba(244,238,228,0.28)",
            fontFamily: FONT_AR,
            fontWeight: 700,
            fontSize: 28,
            color: PALETTE.cream,
            direction: "rtl",
          }}
        >
          موظّف
        </div>
        <Img
          src={staticFile("assets/icon_office_desk.png")}
          style={{
            height: 190,
            width: "auto",
            filter: "drop-shadow(0 18px 28px rgba(0,0,0,0.58))",
          }}
        />
      </div>

      {/* Golden Elevation Lines + Rising Company Building */}
      {towerRise > 0.01 && (
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: 610,
            width: 420,
            height: 465,
            transform: "translateX(-50%) translateZ(12px)",
            zIndex: 11,
            pointerEvents: "none",
          }}
        >
          {/* Vertical golden elevation lines */}
          {[14, 32, 68, 86].map((pctX, i) => (
            <div
              key={i}
              style={{
                position: "absolute",
                left: `${pctX}%`,
                bottom: 0,
                width: 2,
                height: `${(towerRise * (i % 2 === 0 ? 85 : 100)).toFixed(1)}%`,
                background: `linear-gradient(180deg, rgba(245,216,168,0) 0%, rgba(217,155,67,${(0.45 + 0.3 * finalBoost).toFixed(2)}) 65%, rgba(245,216,168,0) 100%)`,
              }}
            />
          ))}
          <div
            style={{
              position: "absolute",
              left: "50%",
              bottom: 0,
              transform: `translateX(-50%) translateY(${((1 - towerRise) * 140).toFixed(1)}px) scale(${lerp(0.76, 1.0 + finalBoost * 0.06, towerRise).toFixed(3)})`,
              opacity: towerRise,
              filter: `drop-shadow(0 0 ${(28 + finalBoost * 24 * towerGlowPulse).toFixed(0)}px rgba(245,216,168,${(0.38 + finalBoost * 0.34).toFixed(2)})) drop-shadow(0 28px 36px rgba(0,0,0,0.65))`,
            }}
          >
            <Img
              src={staticFile("assets/icon_company_building.png")}
              style={{ height: 445, width: "auto", display: "block" }}
            />
          </div>
        </div>
      )}

      {/* Animated Pill: «موظّف ⟶ صاحب الشركة» */}
      {contrastOp > 0.01 && (
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: 525,
            transform: "translateX(-50%) translateZ(42px)",
            opacity: contrastOp,
            zIndex: 25,
            pointerEvents: "none",
          }}
        >
          <div
            style={{
              padding: "10px 26px",
              borderRadius: 999,
              background:
                "linear-gradient(135deg, rgba(38,26,18,0.95) 0%, rgba(20,14,10,0.96) 100%)",
              border: `1.5px solid ${PALETTE.gold}`,
              boxShadow: `0 12px 28px rgba(0,0,0,0.65), 0 0 24px ${PALETTE.goldGlow}`,
              display: "flex",
              flexDirection: "row",
              alignItems: "center",
              gap: 14,
              direction: "rtl",
              whiteSpace: "nowrap",
            }}
          >
            <span
              style={{
                fontFamily: FONT_AR,
                fontWeight: 700,
                fontSize: 28,
                color: "rgba(244,238,228,0.58)",
                textDecoration: "line-through",
              }}
            >
              موظّف
            </span>
            <span
              style={{
                fontFamily: FONT_EN,
                fontWeight: 700,
                fontSize: 26,
                color: PALETTE.gold,
              }}
            >
              ←
            </span>
            <span
              style={{
                fontFamily: FONT_AR,
                fontWeight: 700,
                fontSize: 32,
                color: PALETTE.goldLight,
              }}
            >
              صاحب الشركة
            </span>
          </div>
        </div>
      )}

      {/* Reaction Pill «أنا؟!» above Shocked Friend */}
      {anaOp > 0.01 && (
        <div
          style={{
            position: "absolute",
            left: 118,
            top: 805,
            opacity: anaOp,
            transform: `translateZ(46px) scale(${(0.75 + 0.25 * anaPop).toFixed(3)}) rotate(${(Math.sin(t * 9) * 3).toFixed(2)}deg)`,
            zIndex: 25,
            pointerEvents: "none",
          }}
        >
          <div
            dir="rtl"
            style={{
              padding: "12px 28px",
              borderRadius: "24px 24px 24px 6px",
              background: "rgba(42,24,18,0.94)",
              border: "2px solid rgba(245,216,168,0.75)",
              boxShadow: "0 16px 36px rgba(0,0,0,0.68)",
              display: "flex",
              direction: "rtl",
              alignItems: "center",
            }}
          >
            <span
              style={{
                fontFamily: FONT_AR,
                fontWeight: 700,
                fontSize: 42,
                color: PALETTE.goldLight,
                direction: "rtl",
              }}
            >
              «أنا؟!»
            </span>
          </div>
        </div>
      )}

      {/* Bold Golden Badge «لأ.. إنت ممكن!» beside Hero */}
      {momkenOp > 0.01 && (
        <div
          style={{
            position: "absolute",
            right: 88,
            top: 765,
            opacity: momkenOp,
            transform: `translateZ(48px) scale(${(0.78 + 0.22 * momkenPop + 0.05 * Math.sin(t * 10)).toFixed(3)})`,
            zIndex: 26,
            pointerEvents: "none",
          }}
        >
          <div
            dir="rtl"
            style={{
              padding: "14px 30px",
              borderRadius: "26px 26px 6px 26px",
              background: "linear-gradient(135deg, #D99B43 0%, #9A5B22 100%)",
              border: "2px solid #FFF2D2",
              boxShadow:
                "0 18px 40px rgba(0,0,0,0.65), 0 0 36px rgba(245,216,168,0.65)",
              display: "flex",
              flexDirection: "row",
              direction: "rtl",
              alignItems: "center",
              gap: 10,
              whiteSpace: "nowrap",
            }}
          >
            {["لأ..", "إنت", "ممكن!"].map((w, i) => (
              <span
                key={i}
                style={{
                  fontFamily: FONT_AR,
                  fontWeight: 700,
                  fontSize: 38,
                  color: "#FFFFFF",
                  display: "inline-block",
                }}
              >
                {w}
              </span>
            ))}
          </div>
        </div>
      )}
    </>
  );
};

// ============================================================================
// STATION 7: 3-STEP GROWTH LADDER -> LOOK-BACK SPLIT CONTRAST (48.80 -> 55.65s)
// ============================================================================
const GROWTH_STEPS = [
  { at: 48.85, num: "١", ar: "علّمه", en: "MENTORED" },
  { at: 50.2, num: "٢", ar: "فتح التجارة", en: "TRADE OPENED" },
  { at: 51.4, num: "٣", ar: "صاحب الشركة", en: "OWNER" },
];

const GrowthLadderAndSplit: React.FC<{
  t: number;
  frame: number;
  fps: number;
}> = ({ t, frame, fps }) => {
  if (t < 48.65 || t > 55.85) return null;

  const ladderOp = band(t, 48.78, 49.08, 52.52, 52.84);
  const trajDraw = prog(t, 48.85, 51.9, easeOutCubic);

  // Beat 2: Look-Back Split Contrast
  const splitOp = prog(t, 52.8, 53.25, softOut);
  const arrowDraw = prog(t, 53.05, 53.95, easeOutCubic);

  const towerPop = spring({
    frame: Math.max(0, frame - Math.round(48.9 * fps)),
    fps,
    config: { damping: 16, stiffness: 145, mass: 0.9 },
  });
  const towerScale = lerp(0.84, 1.0, towerPop) + splitOp * 0.08;

  return (
    <>
      {/* Beat 1: 3-Step Animated Growth Ladder (left column) */}
      {ladderOp > 0.01 && (
        <div
          style={{
            position: "absolute",
            left: 68,
            top: 635,
            width: 315,
            height: 550,
            opacity: ladderOp,
            transform: "translateZ(34px)",
            zIndex: 22,
            pointerEvents: "none",
          }}
        >
          {/* SVG upward trajectory line drawing via strokeDashoffset */}
          <svg
            width="315"
            height="550"
            viewBox="0 0 315 550"
            style={{ position: "absolute", inset: 0, zIndex: 1 }}
          >
            <path
              d="M 105 470 C 130 390, 148 345, 162 300 C 175 255, 182 195, 186 140"
              fill="none"
              stroke={PALETTE.gold}
              strokeWidth="4"
              strokeLinecap="round"
              strokeDasharray="380"
              strokeDashoffset={((1 - trajDraw) * 380).toFixed(1)}
              style={{ filter: "drop-shadow(0 0 10px rgba(217,155,67,0.85))" }}
            />
          </svg>

          {GROWTH_STEPS.map((s, i) => {
            const on = prog(t, s.at, s.at + 0.35, easeOutCubic);
            const pop = spring({
              frame: Math.max(0, frame - Math.round(s.at * fps)),
              fps,
              config: { damping: 14, stiffness: 185, mass: 0.78 },
            });
            // Staircase positions climbing upward from bottom-left -> top-right!
            const bottomPx = 45 + i * 165;
            const leftPx = i * 28;
            return (
              <div
                key={i}
                style={{
                  position: "absolute",
                  left: leftPx,
                  bottom: bottomPx,
                  width: 248,
                  padding: "14px 18px",
                  borderRadius: 20,
                  background:
                    i === 2
                      ? "linear-gradient(135deg, rgba(217,155,67,0.92), rgba(154,91,34,0.92))"
                      : "linear-gradient(155deg, rgba(39,28,22,0.94), rgba(20,15,13,0.96))",
                  border:
                    i === 2
                      ? "2px solid #FFF2D2"
                      : `1.5px solid rgba(217,155,67,${(0.28 + 0.55 * on).toFixed(2)})`,
                  boxShadow:
                    on > 0.2
                      ? "0 16px 34px rgba(0,0,0,0.62), 0 0 24px rgba(217,155,67,0.34)"
                      : "none",
                  opacity: lerp(0.15, 1.0, on),
                  transform: `scale(${(0.84 + 0.16 * pop).toFixed(3)})`,
                  display: "flex",
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "space-between",
                  direction: "rtl",
                  gap: 10,
                  zIndex: 3,
                }}
              >
                <div
                  style={{
                    width: 42,
                    height: 42,
                    borderRadius: "50%",
                    flexShrink: 0,
                    background: i === 2 ? "#FFF2D2" : "rgba(217,155,67,0.22)",
                    border: `1.5px solid ${i === 2 ? "#FFFFFF" : PALETTE.gold}`,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontFamily: FONT_AR,
                    fontWeight: 700,
                    fontSize: 24,
                    color: i === 2 ? "#2A1910" : PALETTE.goldLight,
                  }}
                >
                  {s.num}
                </div>
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "flex-start",
                  }}
                >
                  <span
                    style={{
                      fontFamily: FONT_AR,
                      fontWeight: 700,
                      fontSize: 27,
                      color: i === 2 ? "#FFFFFF" : PALETTE.cream,
                      whiteSpace: "nowrap",
                    }}
                  >
                    {s.ar}
                  </span>
                  <span
                    style={{
                      fontFamily: FONT_EN,
                      fontWeight: 700,
                      fontSize: 10,
                      letterSpacing: "1.4px",
                      color: i === 2 ? "#FFF8E6" : PALETTE.gold,
                      direction: "ltr",
                    }}
                  >
                    {s.en}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Beat 2: Look-Back Split Contrast — Tiny Desaturated Old Desk Box + Dashed Upward Arrow */}
      {splitOp > 0.01 && (
        <div
          style={{
            position: "absolute",
            left: 68,
            top: 980,
            width: 340,
            height: 440,
            opacity: splitOp,
            transform: "translateZ(26px)",
            zIndex: 20,
            pointerEvents: "none",
          }}
        >
          {/* Dashed upward arrow from small old desk box toward huge glowing tower */}
          <svg
            width="340"
            height="440"
            viewBox="0 0 340 440"
            style={{ position: "absolute", inset: 0 }}
          >
            <path
              d="M 122 250 C 125 135, 195 75, 290 52"
              fill="none"
              stroke={PALETTE.goldLight}
              strokeWidth="3.5"
              strokeDasharray="10 10"
              strokeDashoffset={((1 - arrowDraw) * 280).toFixed(1)}
              opacity="0.9"
            />
            {arrowDraw > 0.8 && (
              <polygon
                points="286,38 308,48 290,64"
                fill={PALETTE.goldLight}
                opacity={(arrowDraw - 0.8) * 5}
              />
            )}
          </svg>

          {/* Tiny desaturated old desk box */}
          <div
            style={{
              position: "absolute",
              left: 0,
              bottom: 0,
              width: 230,
              padding: "16px 14px",
              borderRadius: 20,
              background: "rgba(22,18,16,0.92)",
              border: "1.5px dashed rgba(244,238,228,0.34)",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 10,
            }}
          >
            <Img
              src={staticFile("assets/icon_office_desk.png")}
              style={{
                height: 118,
                width: "auto",
                filter: "grayscale(92%) brightness(0.72)",
                opacity: 0.78,
              }}
            />
            <span
              style={{
                fontFamily: FONT_AR,
                fontWeight: 700,
                fontSize: 22,
                color: "rgba(244,238,228,0.72)",
                direction: "rtl",
              }}
            >
              الوضع القديم
            </span>
          </div>
        </div>
      )}

      {/* Prominent Glowing Company Tower */}
      <div
        style={{
          position: "absolute",
          left: lerp(355, 325, splitOp),
          bottom: 220,
          transformOrigin: "bottom center",
          transform: `translateZ(18px) scale(${towerScale.toFixed(3)})`,
          filter: `drop-shadow(0 0 ${(26 + splitOp * 32).toFixed(0)}px rgba(245,216,168,${(0.32 + splitOp * 0.28).toFixed(2)})) drop-shadow(0 28px 38px rgba(0,0,0,0.65))`,
          zIndex: 15,
          pointerEvents: "none",
        }}
      >
        {splitOp > 0.15 && (
          <div
            style={{
              position: "absolute",
              left: "50%",
              top: -54,
              transform: "translateX(-50%)",
              padding: "6px 20px",
              borderRadius: 999,
              background: "linear-gradient(135deg, #D99B43, #9A5B22)",
              border: "1.5px solid #FFF2D2",
              boxShadow: "0 0 24px rgba(245,216,168,0.58)",
              fontFamily: FONT_AR,
              fontWeight: 700,
              fontSize: 24,
              color: "#FFFFFF",
              direction: "rtl",
              whiteSpace: "nowrap",
              opacity: splitOp,
            }}
          >
            صاحب الشركة ★
          </div>
        )}
        <Img
          src={staticFile("assets/icon_company_building.png")}
          style={{ height: 505, width: "auto", display: "block" }}
        />
      </div>
    </>
  );
};

// ============================================================================
// STATION 8: AMBER WORLDLY TAG -> CRIMSON URGENCY ALERT METER (55.70 -> 60.85s)
// ============================================================================
const WorldlyVsCrimsonUrgency: React.FC<{
  t: number;
  frame: number;
  fps: number;
}> = ({ t, frame, fps }) => {
  const op = band(t, 55.75, 56.12, 60.55, 60.88);
  if (op <= 0.005) return null;

  // Phase 1: Amber tag "أهل الدنيا" slides in, then dims & slides left at 57.50s
  const shiftOut = prog(t, 57.45, 58.15, easeInOutQuart);

  // Phase 2: Crimson urgency alert meter rises
  const alertIn = prog(t, 57.55, 58.1, easeOutCubic);
  const meterFill = prog(t, 57.75, 60.1, easeOutCubic);
  const alertPulse = 0.72 + 0.28 * Math.sin(t * 7.5);
  const alertPop = spring({
    frame: Math.max(0, frame - Math.round(57.6 * fps)),
    fps,
    config: { damping: 14, stiffness: 185, mass: 0.8 },
  });

  return (
    <div
      style={{
        position: "absolute",
        left: 96,
        right: 96,
        top: 635,
        height: 255,
        opacity: op,
        transform: "translateZ(36px)",
        zIndex: 22,
        pointerEvents: "none",
      }}
    >
      {/* Amber Tag: أهل الدنيا */}
      <div
        style={{
          position: "absolute",
          left: lerp(250, 0, shiftOut),
          top: lerp(70, 0, shiftOut),
          transform: `scale(${lerp(1.0, 0.78, shiftOut).toFixed(3)})`,
          opacity: lerp(1.0, 0.58, shiftOut),
          padding: "14px 30px",
          borderRadius: 999,
          background:
            "linear-gradient(135deg, rgba(217,155,67,0.34), rgba(154,91,34,0.28))",
          border: "1.5px solid rgba(217,155,67,0.68)",
          boxShadow: "0 14px 32px rgba(0,0,0,0.48)",
          display: "flex",
          flexDirection: "row",
          alignItems: "center",
          gap: 12,
          direction: "rtl",
        }}
      >
        <span
          style={{
            fontFamily: FONT_AR,
            fontWeight: 700,
            fontSize: 34,
            color: PALETTE.goldLight,
            whiteSpace: "nowrap",
          }}
        >
          أهل الدنيا
        </span>
        <span
          style={{
            fontFamily: FONT_EN,
            fontWeight: 700,
            fontSize: 13,
            letterSpacing: "1.6px",
            color: PALETTE.gold,
            direction: "ltr",
          }}
        >
          WORLDLY
        </span>
      </div>

      {/* Crimson Urgency Alert Meter: طاعات مغبون فيها! */}
      {alertIn > 0.01 && (
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            bottom: 0,
            padding: "22px 26px",
            borderRadius: 24,
            background:
              "linear-gradient(155deg, rgba(64,14,14,0.94) 0%, rgba(28,7,7,0.96) 100%)",
            border: `2px solid rgba(210,52,52,${(0.55 + 0.45 * alertPulse).toFixed(2)})`,
            boxShadow: `0 24px 52px rgba(0,0,0,0.72), 0 0 ${(34 * alertPulse).toFixed(0)}px rgba(210,52,52,0.52)`,
            opacity: alertIn,
            transform: `translateY(${((1 - alertIn) * 32).toFixed(1)}px) scale(${(0.92 + 0.08 * alertPop).toFixed(3)})`,
            display: "flex",
            flexDirection: "column",
            gap: 14,
          }}
        >
          <div
            style={{
              display: "flex",
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <span
              style={{
                fontFamily: FONT_EN,
                fontWeight: 700,
                fontSize: 14,
                letterSpacing: "2px",
                color: "#FFAEAE",
              }}
            >
              MISSED OBEDIENCES
            </span>
            <span
              style={{
                fontFamily: FONT_AR,
                fontWeight: 700,
                fontSize: 36,
                color: "#FFFFFF",
                direction: "rtl",
                textShadow: `0 0 22px ${PALETTE.crimsonGlow}`,
              }}
            >
              طاعات مغبون فيها!
            </span>
          </div>

          {/* Pulsing Crimson Alert Bar */}
          <div
            style={{
              position: "relative",
              height: 26,
              borderRadius: 999,
              background: "rgba(255,255,255,0.08)",
              overflow: "hidden",
              border: "1px solid rgba(255,180,180,0.28)",
            }}
          >
            <div
              style={{
                position: "absolute",
                right: 0,
                top: 0,
                bottom: 0,
                width: `${(meterFill * 86).toFixed(1)}%`,
                borderRadius: 999,
                background:
                  "linear-gradient(270deg, #D23434 0%, #E0533C 62%, #D99B43 100%)",
                boxShadow: "0 0 24px rgba(210,52,52,0.8)",
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
};

// ============================================================================
// STATION 9: KINETIC 4-DOORS UNLOCK SEQUENCE (60.90 -> 68.15s)
// ============================================================================
const FOUR_DOORS = [
  {
    idx: 0,
    num: "١",
    start: 60.9,
    end: 62.18,
    labelAr: "تطلب العلم",
    labelEn: "SEEK KNOWLEDGE",
    asset: "assets/scene_quran_circle.png",
    height: 315,
    isPendulum: false,
  },
  {
    idx: 1,
    num: "٢",
    start: 62.24,
    end: 63.54,
    labelAr: "تحفظ القرآن",
    labelEn: "MEMORIZE QURAN",
    asset: "assets/icon_open_mushaf.png",
    height: 370,
    isPendulum: false,
  },
  {
    idx: 2,
    num: "٣",
    start: 63.6,
    end: 66.16,
    labelAr: "أوراد الذكر",
    labelEn: "DAILY DHIKR",
    asset: "assets/icon_tasbih_beads.png",
    height: 455,
    isPendulum: true,
  },
  {
    idx: 3,
    num: "٤",
    start: 66.22,
    end: 68.12,
    labelAr: "تطعم فقراء",
    labelEn: "FEED THE POOR",
    asset: "assets/icon_charity_food.png",
    height: 280,
    isPendulum: false,
  },
];

const FourDoorsUnlockPortal: React.FC<{ t: number; frame: number; fps: number }> = ({
  t,
  frame,
  fps,
}) => {
  if (t < 60.75 || t > 68.4) return null;

  const activeDoor =
    t >= 66.22 ? 3 : t >= 63.6 ? 2 : t >= 62.24 ? 1 : 0;
  const cur = FOUR_DOORS[activeDoor];

  const doorPop = spring({
    frame: Math.max(0, frame - Math.round(cur.start * fps)),
    fps,
    config: { damping: 14, stiffness: 175, mass: 0.8 },
  });
  const doorOp = band(t, cur.start, cur.start + 0.22, cur.end - 0.14, cur.end + 0.04);
  const pendulumDeg = cur.isPendulum
    ? Math.sin((t - cur.start) * 3.4) * 3.5
    : 0;

  return (
    <>
      {/* 4-Slot Golden Progress Header (١ • ٢ • ٣ • ٤) */}
      <div
        style={{
          position: "absolute",
          left: 110,
          right: 110,
          top: 520,
          display: "flex",
          flexDirection: "row",
          direction: "rtl",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 14,
          zIndex: 26,
          pointerEvents: "none",
        }}
      >
        {FOUR_DOORS.map((d) => {
          const unlocked = d.idx <= activeDoor;
          const isCurrent = d.idx === activeDoor;
          return (
            <div
              key={d.idx}
              style={{
                flex: 1,
                padding: "12px 10px",
                borderRadius: 18,
                background: isCurrent
                  ? "linear-gradient(135deg, #D99B43 0%, #9A5B22 100%)"
                  : unlocked
                    ? "rgba(217,155,67,0.28)"
                    : "rgba(244,238,228,0.06)",
                border: isCurrent
                  ? "2px solid #FFF2D2"
                  : unlocked
                    ? "1.5px solid rgba(217,155,67,0.72)"
                    : "1.5px solid rgba(244,238,228,0.16)",
                boxShadow: isCurrent
                  ? "0 0 28px rgba(245,216,168,0.58), 0 12px 24px rgba(0,0,0,0.55)"
                  : "none",
                transform: `scale(${isCurrent ? 1.07 : 0.96})`,
                display: "flex",
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "center",
                gap: 8,
              }}
            >
              <span
                style={{
                  fontFamily: FONT_AR,
                  fontWeight: 700,
                  fontSize: 28,
                  color: isCurrent
                    ? "#FFFFFF"
                    : unlocked
                      ? PALETTE.goldLight
                      : "rgba(244,238,228,0.40)",
                }}
              >
                {d.num}
              </span>
              {d.idx < activeDoor && (
                <span
                  style={{
                    fontFamily: FONT_EN,
                    fontWeight: 700,
                    fontSize: 16,
                    color: PALETTE.goldLight,
                  }}
                >
                  ✓
                </span>
              )}
            </div>
          );
        })}
      </div>

      {/* Glowing Arched Portal */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: 635,
          width: 630,
          height: 700,
          transform: "translateX(-50%) translateZ(20px)",
          borderRadius: "315px 315px 34px 34px",
          border: "2.5px solid rgba(217,155,67,0.72)",
          background:
            "radial-gradient(circle at 50% 45%, rgba(245,206,128,0.28) 0%, rgba(164,104,36,0.18) 46%, rgba(28,19,14,0.92) 86%, rgba(18,12,9,0.96) 100%)",
          boxShadow:
            "0 30px 72px rgba(0,0,0,0.72), 0 0 56px rgba(217,155,67,0.28), inset 0 1px 0 rgba(255,246,216,0.45)",
          overflow: "hidden",
          zIndex: 15,
          pointerEvents: "none",
        }}
      >
        <GoldenMotesField
          t={t}
          startSec={60.9}
          height={700}
          intensity={0.85}
        />

        {/* Active Unlocked Door Prop */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            paddingBottom: 60,
            opacity: doorOp,
          }}
        >
          <div
            style={{
              transformOrigin: cur.isPendulum ? "top center" : "center center",
              transform: `scale(${(0.78 + 0.22 * doorPop).toFixed(3)}) rotate(${pendulumDeg.toFixed(2)}deg)`,
              filter:
                "drop-shadow(0 0 34px rgba(245,216,168,0.48)) drop-shadow(0 24px 34px rgba(0,0,0,0.62))",
            }}
          >
            <Img
              src={staticFile(cur.asset)}
              style={{ height: cur.height, width: "auto", display: "block" }}
            />
          </div>
        </div>

        {/* Bottom Door Title Ribbon inside Portal */}
        <div
          style={{
            position: "absolute",
            left: "50%",
            bottom: 34,
            transform: "translateX(-50%)",
            opacity: doorOp,
            padding: "10px 28px",
            borderRadius: 999,
            background: "rgba(22,15,11,0.92)",
            border: `1.5px solid ${PALETTE.gold}`,
            boxShadow: "0 12px 26px rgba(0,0,0,0.62)",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 2,
            whiteSpace: "nowrap",
          }}
        >
          <span
            style={{
              fontFamily: FONT_AR,
              fontWeight: 700,
              fontSize: 34,
              color: PALETTE.goldLight,
              direction: "rtl",
            }}
          >
            {cur.num}. {cur.labelAr}
          </span>
          <span
            style={{
              fontFamily: FONT_EN,
              fontWeight: 700,
              fontSize: 12,
              letterSpacing: "2px",
              color: PALETTE.gold,
            }}
          >
            {cur.labelEn}
          </span>
        </div>
      </div>
    </>
  );
};

// ============================================================================
// STATION 10: 4 UNLOCKED GOLDEN MINI-PILLS ABOVE GOLDEN DOORS (68.20 -> 75.50s)
// ============================================================================
const FINALE_PILLS = [
  { label: "العلم", at: 68.38 },
  { label: "القرآن", at: 68.54 },
  { label: "الذكر", at: 68.7 },
  { label: "الإطعام", at: 68.86 },
];

const FinaleUnlockedPills: React.FC<{ t: number; frame: number; fps: number }> = ({
  t,
  frame,
  fps,
}) => {
  if (t < 68.25) return null;

  return (
    <div
      style={{
        position: "absolute",
        left: 95,
        width: 458,
        top: 895,
        display: "flex",
        flexDirection: "row",
        flexWrap: "wrap",
        direction: "rtl",
        justifyContent: "center",
        gap: 14,
        transform: "translateZ(30px)",
        zIndex: 22,
        pointerEvents: "none",
      }}
    >
      {FINALE_PILLS.map((p, i) => {
        const pop = spring({
          frame: Math.max(0, frame - Math.round(p.at * fps)),
          fps,
          config: { damping: 14, stiffness: 185, mass: 0.78 },
        });
        const op = prog(t, p.at, p.at + 0.24, softOut);
        return (
          <div
            key={i}
            style={{
              width: 210,
              padding: "11px 18px",
              borderRadius: 999,
              background:
                "linear-gradient(135deg, rgba(217,155,67,0.92), rgba(154,91,34,0.92))",
              border: "1.5px solid #FFF2D2",
              boxShadow:
                "0 12px 28px rgba(0,0,0,0.58), 0 0 24px rgba(245,216,168,0.44)",
              opacity: op,
              transform: `scale(${(0.75 + 0.25 * pop).toFixed(3)}) translateY(${((1 - pop) * 18).toFixed(1)}px)`,
              display: "flex",
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "center",
              gap: 10,
              direction: "rtl",
            }}
          >
            <span
              style={{
                fontFamily: FONT_AR,
                fontWeight: 700,
                fontSize: 28,
                color: "#FFFFFF",
              }}
            >
              {p.label}
            </span>
            <span
              style={{
                fontFamily: FONT_EN,
                fontWeight: 700,
                fontSize: 18,
                color: "#FFF2D2",
              }}
            >
              ✓
            </span>
          </div>
        );
      })}
    </div>
  );
};

// ============================================================================
// MAIN COMPOSITION: VIDEO 04 — أبواب النعيم في الدنيا (DIRECTOR-GRADE FULL)
// ============================================================================
export const Video04AbwabAlnaeim: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const prevT = Math.max(0, t - 1 / fps);

  const cam = evalEspressoCamera(t);
  const prevCam = evalEspressoCamera(prevT);
  const creamCam = evalCreamCamera(t);
  const prevCreamCam = evalCreamCamera(prevT);

  // S1 approved hero swap + comfort halo
  const heroSwapS1 = prog(t, 4.92, 5.42, easeOutCubic);
  const comfortHaloOp = band(t, 5.15, 5.8, 8.1, 8.7);
  const comfortHaloPulse = 0.92 + 0.08 * Math.sin(t * 2.8);

  // S2 golden rim glow + finale vignette (strictly bounded to Beat 2.3!)
  const s2RimGlow =
    prog(t, 11.0, 12.6, easeOutCubic) * 0.72 +
    prog(t, 18.55, 20.1, easeOutCubic) * 0.28;
  const s2FinaleVignette = band(t, 18.55, 20.0, 20.6, 21.15);

  // S6 reactive subtle tilt on shocked friend when «أنا؟!» pops
  const friendTiltS6 =
    band(t, 45.15, 45.45, 47.6, 47.9) * (Math.sin(t * 8) * 1.4 - 2.0);

  // S8 Crimson Mood Layer (gentle warm -> intense crimson at 57.50s)
  const crimsonOp =
    band(t, 55.7, 56.25, 60.65, 61.15) *
    lerp(0.35, 1.0, prog(t, 57.45, 58.1, easeOutCubic));

  // OTS foreground hero progress curves
  const otsS4 = band(t, 30.65, 31.12, 34.02, 34.44);
  const otsS8 = band(t, 55.82, 56.34, 60.45, 60.86);

  // S10 radiant breath behind golden doors
  const doorsGlowPulse = 0.86 + 0.14 * Math.sin(Math.max(0, t - 68.2) * 2.8);

  // Clean dark fade-out right after audio ends (74.700s)
  const endFade = prog(t, 74.8, 75.45, softOut);

  return (
    <AbsoluteFill style={{ background: PALETTE.espressoBg, overflow: "hidden" }}>
      {/* MASTER NORMALIZED AUDIO (-14.07 LUFS, 74.700s, baked-in whooshes!) */}
      <MasterAudioTrack
        src="audio/video04_clean.wav"
        volume={1.0}
        endAt={Math.round(75.5 * fps)}
      />

      {/* ONLY 2 subtle iris_organic cues (ZERO whoosh/pop_deep/stamp!) */}
      <OrganicSfxLayer cues={VIDEO04_SFX} />

      {/* =================================================================== */}
      {/* MAIN CONTINUOUS ESPRESSO 3D OPEN-WORLD                              */}
      {/* =================================================================== */}
      <AbsoluteFill style={{ background: PALETTE.espressoBg, zIndex: 5 }}>
        <CrimsonMoodLayer opacity={crimsonOp} zIndex={0} />

        <AmbientParallaxLayer
          camX={cam.x}
          camY={cam.y}
          scale={cam.scale}
          worldWidth={5600}
          worldHeight={9200}
          orbs={ESPRESSO_WORLD_ORBS}
        />

        <LivingCamera3D
          pose={cam}
          prevPose={prevCam}
          canvasWidth={5600}
          canvasHeight={9200}
          perspective={950}
          orbitYawDeg={2.0}
          orbitPitchDeg={0.85}
          zIndex={5}
        >
          {/* ============================================================== */}
          {/* S1 (0, 0): APPROVED CHECKLIST → COMFORT → 10%/90% REVEAL       */}
          {/* ============================================================== */}
          <div
            style={{
              position: "absolute",
              left: 0,
              top: 0,
              width: 1080,
              height: 1920,
            }}
          >
            <ConnectedBilingualBlock
              top={265}
              fadeOutAt={4.72}
              enSize={22}
              enTokens={[
                { text: "A Muslim who doesn't pray", at: 0.05 },
                { text: "Qiyam al-Layl —", at: 0.72, gold: true },
                { text: "yet prays Fajr at the mosque.", at: 1.98 },
              ]}
              arLines={[
                [
                  { text: "في واحد", at: 0.0, size: 46 },
                  { text: "ما بيصليش", at: 0.52, size: 46, neg: true },
                  { text: "قيام ليل —", at: 0.8, size: 48, gold: true },
                ],
                [
                  { text: "مسلم وبيصلي", at: 1.98, size: 46 },
                  { text: "الفجر في المسجد.", at: 2.88, size: 48, gold: true },
                ],
              ]}
            />
            <ConnectedBilingualBlock
              top={268}
              fadeOutAt={7.92}
              enSize={22}
              enTokens={[
                { text: "Feels like life is running smoothly —", at: 5.05 },
                { text: "and mentally at ease.", at: 7.05, gold: true },
              ]}
              arLines={[
                [
                  { text: "وحاسس إن الدنيا", at: 5.15, size: 44 },
                  { text: "ماشية معاه كويس", at: 6.1, size: 46, gold: true },
                ],
                [
                  { text: "— ونفسياً", at: 7.08, size: 46 },
                  { text: "مستريح.", at: 7.46, size: 50, gold: true },
                ],
              ]}
            />
            <ConnectedBilingualBlock
              top={268}
              fadeOutAt={10.45}
              enSize={23}
              enTokens={[
                { text: "Assumes because life looks fine,", at: 8.2 },
                { text: "he isn't losing anything!", at: 9.35, gold: true },
              ]}
              arLines={[
                [
                  { text: "بيظن إنه", at: 8.25, size: 50 },
                  { text: "مش خسران!", at: 9.38, size: 54, neg: true },
                ],
              ]}
            />

            <DailyWorshipCard t={t} frame={frame} fps={fps} />
            <ComfortToBlissScale t={t} frame={frame} fps={fps} />

            {comfortHaloOp > 0.01 && (
              <div
                style={{
                  position: "absolute",
                  right: -5,
                  bottom: 510,
                  width: 530,
                  height: 530,
                  borderRadius: "50%",
                  transform: `scale(${comfortHaloPulse.toFixed(3)})`,
                  opacity: comfortHaloOp,
                  background:
                    "radial-gradient(circle, rgba(140,163,116,0.22) 0%, rgba(217,155,67,0.12) 48%, rgba(217,155,67,0) 74%)",
                  border: "1.5px solid rgba(168,192,144,0.26)",
                  boxShadow: "0 0 60px rgba(140,163,116,0.18)",
                  pointerEvents: "none",
                  zIndex: 8,
                }}
              >
                <div
                  style={{
                    position: "absolute",
                    inset: 52,
                    borderRadius: "50%",
                    border: "1px dashed rgba(245,216,168,0.24)",
                  }}
                />
              </div>
            )}

            <AliveCharacter
              src="assets/hero_thinking.png"
              height={920}
              t={t}
              opacity={1 - heroSwapS1}
              extraTransform={`translateX(${(heroSwapS1 * 36).toFixed(1)}px)`}
              glowColor="rgba(217,155,67,0.18)"
              style={{ right: 76, bottom: 205, zIndex: 13 }}
            />
            <AliveCharacter
              src="assets/hero_neutral.png"
              height={850}
              t={t}
              phase={1.1}
              opacity={heroSwapS1}
              extraTransform={`translateX(${((1 - heroSwapS1) * 42).toFixed(1)}px)`}
              glowColor={
                comfortHaloOp > 0.1
                  ? "rgba(168,192,144,0.28)"
                  : "rgba(217,155,67,0.14)"
              }
              style={{ right: 60, bottom: 215, zIndex: 13 }}
            />
          </div>

          {/* ============================================================== */}
          {/* S2 (1950, 0): APPROVED PARTING VEIL + EXPLODING BLISS METER    */}
          {/* ============================================================== */}
          <div
            style={{
              position: "absolute",
              left: 1950,
              top: 0,
              width: 1080,
              height: 1920,
            }}
          >
            <BehindHeroText
              text="النعيم!"
              at={15.1}
              fadeOutAt={20.28}
              top={645}
              size={235}
              color={PALETTE.goldLight}
              opacityMax={0.3}
            />
            <div
              style={{
                position: "absolute",
                right: -20,
                bottom: 360,
                width: 620,
                height: 820,
                borderRadius: "50%",
                background:
                  "radial-gradient(circle, rgba(245,216,168,0.34) 0%, rgba(217,155,67,0.14) 44%, rgba(217,155,67,0) 74%)",
                opacity: s2RimGlow,
                pointerEvents: "none",
                zIndex: 7,
              }}
            />

            <ConnectedBilingualBlock
              top={265}
              fadeOutAt={14.78}
              enSize={22}
              enTokens={[
                { text: "When the door of", at: 11.06 },
                { text: "Qiyam", at: 12.6, gold: true },
                { text: "opens — the prayer he kept away from...", at: 13.3 },
              ]}
              arLines={[
                [
                  { text: "لما بيُفتح له في", at: 11.06, size: 46 },
                  { text: "عبادة القيام", at: 12.44, size: 48, gold: true },
                ],
                [
                  { text: "— اللي كان", at: 13.28, size: 46 },
                  { text: "بعيد عنه...", at: 13.82, size: 48, gold: true },
                ],
              ]}
            />
            <ConnectedBilingualBlock
              top={265}
              fadeOutAt={18.38}
              enSize={22}
              enTokens={[
                { text: "He says: What is this?!", at: 15.14 },
                { text: "How did I waste this bliss?", at: 16.9, gold: true },
              ]}
              arLines={[
                [
                  { text: "بيقول:", at: 15.14, size: 46 },
                  { text: "إيه ده!", at: 15.66, size: 54, gold: true },
                ],
                [
                  { text: "أنا كنت مضيّع", at: 16.84, size: 44 },
                  { text: "النعيم ده إزاي؟", at: 17.54, size: 46, gold: true },
                ],
              ]}
            />
            <ConnectedBilingualBlock
              top={272}
              fadeOutAt={20.42}
              enSize={23}
              enTokens={[
                { text: "Bliss of this world", at: 18.6, gold: true },
                { text: "before the Hereafter!", at: 19.35 },
              ]}
              arLines={[
                [{ text: "نعيم الدنيا", at: 18.65, size: 56, gold: true }],
                [{ text: "قبل الآخرة!", at: 19.35, size: 54 }],
              ]}
            />

            <PartingVeilAndPrayerMat t={t} />
            <ExplodingBlissMeter t={t} frame={frame} fps={fps} />

            <AliveCharacter
              src="assets/hero_explaining.png"
              height={895}
              t={t}
              phase={2.2}
              swayDeg={1.2}
              glowColor={`rgba(245,216,168,${(0.2 + 0.28 * s2RimGlow).toFixed(3)})`}
              style={{ right: 68, bottom: 205, zIndex: 14 }}
            />
          </div>

          {/* ============================================================== */}
          {/* S4 (0, 2200): UNSEEN REALM SPECTRUM + OTS [Δy=+2200px]         */}
          {/* ============================================================== */}
          <div
            style={{
              position: "absolute",
              left: 0,
              top: 2200,
              width: 1080,
              height: 1920,
            }}
          >
            <BehindHeroText
              text="مشاعر"
              at={30.72}
              fadeOutAt={34.2}
              top={835}
              size={220}
              opacityMax={0.22}
            />

            <SideEditorialCallout
              side="right"
              offsetX={125}
              top={295}
              at={30.72}
              fadeOutAt={34.22}
              maxWidth={560}
              enText="FEELINGS WE KNOW NOTHING ABOUT"
              arWords={[
                { text: "في ناس عايشة", at: 30.68, size: 46 },
                { text: "مشاعر", at: 31.7, size: 54, gold: true },
                { text: "في الدنيا", at: 32.18, size: 48 },
                { text: "إحنا ما نعرفش", at: 33.14, size: 44, neg: true },
                { text: "عنها حاجة!", at: 33.64, size: 48, gold: true },
              ]}
            />

            <UnseenRealmSpectrum t={t} frame={frame} fps={fps} />

            <AliveCharacter
              src="assets/hero_neutral.png"
              height={840}
              t={t}
              phase={0.7}
              swayDeg={1.0}
              extraTransform={`translateX(${(otsS4 * 40).toFixed(1)}px) scale(${lerp(1.0, 0.92, otsS4).toFixed(3)})`}
              glowColor="rgba(217,155,67,0.20)"
              style={{
                right: 60,
                bottom: 205,
                filter: `blur(${(otsS4 * 1.1).toFixed(1)}px) drop-shadow(0 28px 38px rgba(0,0,0,0.62))`,
                zIndex: 12,
              }}
            />
          </div>

          {/* ============================================================== */}
          {/* S5 (-1950, 2200): SMALL COMFORT FRAME + 3-STEP ROUTINE         */}
          {/* ============================================================== */}
          <div
            style={{
              position: "absolute",
              left: -1950,
              top: 2200,
              width: 1080,
              height: 1920,
            }}
          >
            <BehindHeroText
              text="موظّف"
              at={35.2}
              fadeOutAt={40.28}
              top={885}
              size={215}
              opacityMax={0.14}
            />

            <ConnectedBilingualBlock
              top={265}
              fadeOutAt={36.94}
              enSize={22}
              enTokens={[
                { text: "A man lives happy and content —", at: 34.52 },
                { text: "an employee", at: 36.22, gold: true },
                { text: "heading to work...", at: 36.56 },
              ]}
              arLines={[
                [{ text: "في واحد عايش حياته", at: 34.52, size: 46 }],
                [
                  { text: "مبسوط ومرضي —", at: 35.62, size: 48, gold: true },
                  { text: "موظّف!", at: 36.22, size: 50, gold: true },
                ],
              ]}
            />

            <ConnectedBilingualBlock
              top={265}
              fadeOutAt={40.32}
              enSize={22}
              enTokens={[
                { text: "Going in the morning, returning", at: 37.16 },
                { text: "with lunch —", at: 38.68 },
                { text: "so happy!", at: 39.56, gold: true },
              ]}
              arLines={[
                [{ text: "بيروح الصبح وراجع", at: 37.16, size: 46 }],
                [
                  { text: "يجيب الغدا", at: 38.68, size: 46 },
                  { text: "ومبسوط جداً!", at: 39.56, size: 50, gold: true },
                ],
              ]}
            />

            <RoutineTimelineCard t={t} frame={frame} fps={fps} />

            {/* Subtle Dashed "Small Comfort Frame" around Friend + Office Desk */}
            <div
              style={{
                position: "absolute",
                right: 64,
                bottom: 205,
                width: 416,
                height: 855,
                borderRadius: 30,
                border: "2px dashed rgba(217,155,67,0.44)",
                background:
                  "linear-gradient(180deg, rgba(217,155,67,0.06) 0%, rgba(20,15,13,0.48) 100%)",
                boxShadow: "inset 0 0 40px rgba(0,0,0,0.45)",
                zIndex: 10,
                pointerEvents: "none",
              }}
            >
              <div
                style={{
                  position: "absolute",
                  left: "50%",
                  top: -22,
                  transform: "translateX(-50%)",
                  padding: "5px 18px",
                  borderRadius: 999,
                  background: "rgba(32,24,18,0.96)",
                  border: "1.5px solid rgba(217,155,67,0.55)",
                  fontFamily: FONT_EN,
                  fontWeight: 700,
                  fontSize: 11,
                  letterSpacing: "1.6px",
                  color: PALETTE.goldLight,
                  whiteSpace: "nowrap",
                }}
              >
                SMALL COMFORT ZONE
              </div>
            </div>

            <AliveCharacter
              src="assets/friend_olive_explaining.png"
              height={700}
              t={t}
              phase={1.8}
              swayDeg={1.25}
              glowColor="rgba(217,155,67,0.16)"
              style={{ right: 116, bottom: 295, zIndex: 13 }}
            />

            <div
              style={{
                position: "absolute",
                right: 102,
                bottom: 222,
                transform: "translateZ(22px)",
                filter:
                  "drop-shadow(0 0 22px rgba(245,216,168,0.18)) drop-shadow(0 22px 30px rgba(0,0,0,0.62))",
                zIndex: 16,
                pointerEvents: "none",
              }}
            >
              <Img
                src={staticFile("assets/icon_office_desk.png")}
                style={{ height: 280, width: "auto", display: "block" }}
              />
            </div>
          </div>

          {/* ============================================================== */}
          {/* S6 (-1950, 4400): SCALE-CONTRAST DIALOGUE + RISING TOWER       */}
          {/* ============================================================== */}
          <div
            style={{
              position: "absolute",
              left: -1950,
              top: 4400,
              width: 1080,
              height: 1920,
            }}
          >
            <ConnectedBilingualBlock
              top={260}
              fadeOutAt={44.62}
              enSize={22}
              enTokens={[
                { text: "Someone told him:", at: 40.96 },
                { text: "Why stay an employee?", at: 42.88 },
                { text: "You can become", at: 43.66 },
                { text: "the company owner!", at: 44.18, gold: true },
              ]}
              arLines={[
                [
                  { text: "فجه واحد قاله:", at: 40.86, size: 44 },
                  { text: "ليه تشتغل موظف؟", at: 42.88, size: 46 },
                ],
                [
                  { text: "ده إنت ممكن تبقى", at: 43.66, size: 46 },
                  { text: "صاحب الشركة!", at: 44.18, size: 52, gold: true },
                ],
              ]}
            />
            <ConnectedBilingualBlock
              top={265}
              fadeOutAt={48.58}
              enSize={22}
              enTokens={[
                { text: "He said: Me?", at: 44.9 },
                { text: "I can't thank you enough...", at: 46.38 },
                { text: "He replied: No, you truly can!", at: 47.96, gold: true },
              ]}
              arLines={[
                [{ text: "قاله: أنا؟", at: 44.9, size: 48, gold: true }],
                [{ text: "مش عارف أشكرك إزاي..", at: 46.38, size: 44 }],
                [
                  { text: "قاله:", at: 47.96, size: 46 },
                  { text: "لأ إنت ممكن!", at: 48.2, size: 54, gold: true },
                ],
              ]}
            />

            <ScaleContrastDialogueElements t={t} frame={frame} fps={fps} />

            {/* Shocked Friend on LEFT (left >= 75 for safe hand margin!) */}
            <AliveCharacter
              src="assets/friend_olive_shocked.png"
              height={750}
              t={t}
              phase={0.5}
              swayDeg={0.85}
              extraTransform={`rotate(${friendTiltS6.toFixed(2)}deg)`}
              glowColor="rgba(217,155,67,0.14)"
              style={{ left: 82, bottom: 215, zIndex: 14 }}
            />

            {/* Hero Explaining on RIGHT */}
            <AliveCharacter
              src="assets/hero_explaining.png"
              height={790}
              t={t}
              phase={1.9}
              swayDeg={1.0}
              glowColor="rgba(245,216,168,0.22)"
              style={{ right: 68, bottom: 210, zIndex: 14 }}
            />
          </div>

          {/* ============================================================== */}
          {/* S7 (0, 4400): 3-STEP GROWTH LADDER → LOOK-BACK SPLIT           */}
          {/* ============================================================== */}
          <div
            style={{
              position: "absolute",
              left: 0,
              top: 4400,
              width: 1080,
              height: 1920,
            }}
          >
            <BehindHeroText
              text="صاحب الشركة"
              at={49.4}
              fadeOutAt={55.45}
              top={655}
              size={142}
              opacityMax={0.14}
            />

            <ConnectedBilingualBlock
              top={265}
              fadeOutAt={52.58}
              enSize={22}
              enTokens={[
                { text: "He taught him, launched his trade,", at: 49.42 },
                { text: "and he became", at: 51.54 },
                { text: "the company owner!", at: 51.72, gold: true },
              ]}
              arLines={[
                [
                  { text: "خده وعلّمه", at: 49.42, size: 48 },
                  { text: "وفتح التجارة", at: 50.88, size: 48, gold: true },
                ],
                [
                  { text: "وبقى", at: 51.62, size: 48 },
                  { text: "صاحب الشركة...", at: 51.72, size: 54, gold: true },
                ],
              ]}
            />
            <ConnectedBilingualBlock
              top={265}
              fadeOutAt={55.48}
              enSize={22}
              enTokens={[
                { text: "Later he asked himself:", at: 52.82 },
                { text: "How was I satisfied", at: 53.68, gold: true },
                { text: "with where I used to be?", at: 54.48 },
              ]}
              arLines={[
                [{ text: "فبعد فترة قال:", at: 52.82, size: 46 }],
                [{ text: "هو أنا إزاي كنت راضي", at: 53.48, size: 46, gold: true }],
                [{ text: "بالوضع اللي كنت فيه ده؟", at: 54.48, size: 46 }],
              ]}
            />

            <GrowthLadderAndSplit t={t} frame={frame} fps={fps} />

            <AliveCharacter
              src="assets/hero_explaining.png"
              height={835}
              t={t}
              phase={2.5}
              swayDeg={1.0}
              glowColor="rgba(245,216,168,0.22)"
              style={{ right: 48, bottom: 205, zIndex: 14 }}
            />
          </div>

          {/* ============================================================== */}
          {/* S8 (1950, 4400): AMBER WORLDLY → CRIMSON URGENCY + OTS         */}
          {/* ============================================================== */}
          <div
            style={{
              position: "absolute",
              left: 1950,
              top: 4400,
              width: 1080,
              height: 1920,
            }}
          >
            <BehindHeroText
              text="مغبون"
              at={58.6}
              fadeOutAt={60.68}
              top={825}
              size={225}
              color={COLORS.crimson}
              opacityMax={0.3}
            />

            <SideEditorialCallout
              side="right"
              offsetX={125}
              top={295}
              at={55.82}
              fadeOutAt={60.68}
              maxWidth={560}
              enText="OBEDIENCES YOU ARE MISSING OUT ON"
              arWords={[
                { text: "هنا ده", at: 55.72, size: 42 },
                { text: "أهل الدنيا!", at: 56.48, size: 48, gold: true },
                { text: "لكن تخيّل إن في", at: 57.54, size: 42 },
                { text: "طاعات", at: 58.58, size: 50, gold: true },
                { text: "إنت مغبون فيها", at: 59.66, size: 44, neg: true },
                { text: "ومضيّعها!", at: 60.32, size: 48, gold: true },
              ]}
            />

            <WorldlyVsCrimsonUrgency t={t} frame={frame} fps={fps} />

            <AliveCharacter
              src="assets/hero_thinking.png"
              height={840}
              t={t}
              phase={1.3}
              swayDeg={0.85}
              extraTransform={`translateX(${(otsS8 * 38).toFixed(1)}px) scale(${lerp(1.0, 0.92, otsS8).toFixed(3)})`}
              glowColor="rgba(210,52,52,0.22)"
              style={{
                right: 68,
                bottom: 205,
                filter: `blur(${(otsS8 * 1.2).toFixed(1)}px) drop-shadow(0 28px 38px rgba(0,0,0,0.64))`,
                zIndex: 12,
              }}
            />
          </div>

          {/* ============================================================== */}
          {/* S9 (1950, 6600): KINETIC 4-DOORS UNLOCK SEQUENCE               */}
          {/* ============================================================== */}
          <div
            style={{
              position: "absolute",
              left: 1950,
              top: 6600,
              width: 1080,
              height: 1920,
            }}
          >
            <div
              style={{
                position: "absolute",
                left: "50%",
                top: 990,
                width: 820,
                height: 820,
                transform: "translate(-50%, -50%)",
                borderRadius: "50%",
                background:
                  "radial-gradient(circle, rgba(245,216,168,0.26) 0%, rgba(245,216,168,0) 70%)",
                pointerEvents: "none",
                zIndex: 4,
              }}
            />

            <ConnectedBilingualBlock
              top={290}
              fadeOutAt={62.02}
              enSize={25}
              enTokens={[
                { text: "Imagine you could", at: 60.92 },
                { text: "seek sacred knowledge!", at: 61.46, gold: true },
              ]}
              arLines={[
                [
                  { text: "تخيّل إنك ممكن", at: 60.92, size: 48 },
                  { text: "تطلب العلم!", at: 61.46, size: 54, gold: true },
                ],
              ]}
            />
            <ConnectedBilingualBlock
              top={290}
              fadeOutAt={63.38}
              enSize={25}
              enTokens={[
                { text: "Imagine you could", at: 62.24 },
                { text: "memorize the Quran!", at: 62.94, gold: true },
              ]}
              arLines={[
                [
                  { text: "تخيّل إنك ممكن", at: 62.24, size: 48 },
                  { text: "تحفظ القرآن!", at: 62.94, size: 54, gold: true },
                ],
              ]}
            />
            <ConnectedBilingualBlock
              top={275}
              fadeOutAt={66.0}
              enSize={24}
              enTokens={[
                { text: "Imagine having daily", at: 63.62 },
                { text: "litanies of remembrance!", at: 65.16, gold: true },
              ]}
              arLines={[
                [{ text: "تخيّل إنك ممكن يبقى ليك", at: 63.62, size: 45 }],
                [
                  { text: "أوراد في الذكر", at: 65.16, size: 52, gold: true },
                  { text: "في اليوم!", at: 65.88, size: 48 },
                ],
              ]}
            />
            <ConnectedBilingualBlock
              top={290}
              fadeOutAt={67.98}
              enSize={25}
              enTokens={[
                { text: "Imagine you could", at: 66.24 },
                { text: "feed the poor!", at: 67.16, gold: true },
              ]}
              arLines={[
                [
                  { text: "تخيّل إنك ممكن", at: 66.24, size: 48 },
                  { text: "تطعم فقراء!", at: 67.16, size: 54, gold: true },
                ],
              ]}
            />

            <FourDoorsUnlockPortal t={t} frame={frame} fps={fps} />
          </div>

          {/* ============================================================== */}
          {/* S10 (0, 6600): GRAND FINALE GOLDEN DOORS + 4 UNLOCKED PILLS    */}
          {/* ============================================================== */}
          <div
            style={{
              position: "absolute",
              left: 0,
              top: 6600,
              width: 1080,
              height: 1920,
            }}
          >
            {/* Warm Golden Aura behind Golden Doors */}
            <div
              style={{
                position: "absolute",
                left: 325,
                top: 1320,
                width: 780,
                height: 780,
                transform: `translate(-50%, -50%) scale(${(0.95 + 0.07 * doorsGlowPulse).toFixed(3)})`,
                borderRadius: "50%",
                background:
                  "radial-gradient(circle, rgba(255,212,126,0.38) 0%, rgba(201,150,62,0.16) 46%, rgba(245,216,168,0) 74%)",
                opacity: doorsGlowPulse,
                pointerEvents: "none",
                zIndex: 4,
              }}
            />

            {/* Rising Golden Light Motes Field around Doors */}
            <div
              style={{
                position: "absolute",
                left: 55,
                top: 900,
                width: 540,
                height: 760,
                pointerEvents: "none",
                zIndex: 13,
              }}
            >
              <GoldenMotesField
                t={t}
                startSec={68.2}
                height={760}
                intensity={prog(t, 68.2, 69.0, softOut)}
              />
            </div>

            <BehindHeroText
              text="أبواب النعيم"
              at={68.35}
              fadeOutAt={75.2}
              top={635}
              size={148}
              opacityMax={0.26}
            />

            <ConnectedBilingualBlock
              top={265}
              fadeOutAt={70.72}
              enSize={23}
              enTokens={[
                { text: "The doors of bliss in this world", at: 68.22 },
                { text: "are immense —", at: 69.82, gold: true },
                { text: "yet we are wasting them!", at: 70.44 },
              ]}
              arLines={[
                [
                  { text: "أبواب النعيم في الدنيا", at: 68.22, size: 48, gold: true },
                  { text: "عظيمة —", at: 70.44, size: 50 },
                ],
                [{ text: "لكن إحنا اللي مضيّعينها!", at: 70.52, size: 46 }],
              ]}
            />
            <ConnectedBilingualBlock
              top={265}
              fadeOutAt={75.25}
              enSize={23}
              enTokens={[
                { text: "We are truly losing out...", at: 71.0, gold: true },
                { text: "so many doors of obedience", at: 72.66 },
                { text: "we leave wasted!", at: 73.96 },
              ]}
              arLines={[
                [{ text: "إحنا مغبونين...", at: 70.98, size: 54, neg: true }],
                [
                  { text: "في أبواب كتير", at: 72.66, size: 46 },
                  { text: "في الطاعات", at: 73.66, size: 46 },
                ],
                [{ text: "مضيّعينها!", at: 74.06, size: 54, gold: true }],
              ]}
            />

            <FinaleUnlockedPills t={t} frame={frame} fps={fps} />

            {/* Golden Doors cleanly framed (left: 95, height: 540, bottom: 265) */}
            <div
              style={{
                position: "absolute",
                left: 95,
                bottom: 265,
                transform: `translateZ(18px) scale(${(0.92 + 0.08 * prog(t, 68.25, 68.9, easeOutCubic)).toFixed(3)})`,
                transformOrigin: "bottom center",
                filter: `drop-shadow(0 0 ${(32 * doorsGlowPulse).toFixed(0)}px rgba(255,212,126,0.46)) drop-shadow(0 28px 40px rgba(0,0,0,0.68))`,
                opacity: prog(t, 68.22, 68.6, softOut),
                zIndex: 14,
                pointerEvents: "none",
              }}
            >
              <Img
                src={staticFile("assets/icon_golden_doors.png")}
                style={{ height: 540, width: "auto", display: "block" }}
              />
            </div>

            {/* Hero Explaining on RIGHT (alive breathing!) */}
            <AliveCharacter
              src="assets/hero_explaining.png"
              height={870}
              t={t}
              phase={3.1}
              swayDeg={1.1}
              glowColor="rgba(245,216,168,0.28)"
              style={{ right: 52, bottom: 200, zIndex: 15 }}
            />
          </div>
        </LivingCamera3D>

        {/* Screen-space OTS Foreground Heroes (S4 & S8) */}
        <OverTheShoulderHero
          progress={otsS4}
          height={960}
          fromX={-520}
          toX={-30}
        />
        <OverTheShoulderHero
          progress={otsS8}
          height={960}
          fromX={-520}
          toX={-30}
        />
      </AbsoluteFill>

      {/* Subtle Warm Vignette + Beat 2.3 Heroic Gold Rim */}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(circle at 50% 48%, rgba(0,0,0,0) 48%, rgba(16,10,6,0.48) 100%)",
          pointerEvents: "none",
          zIndex: 30,
        }}
      />
      {s2FinaleVignette > 0.01 && (
        <AbsoluteFill
          style={{
            background:
              "radial-gradient(circle at 50% 50%, rgba(217,155,67,0) 44%, rgba(217,155,67,0.22) 86%, rgba(154,91,34,0.34) 100%)",
            opacity: s2FinaleVignette,
            pointerEvents: "none",
            zIndex: 31,
          }}
        />
      )}

      {/* =================================================================== */}
      {/* WARM CREAM CIRCULAR IRIS WIPE (20.65 -> 30.68s, zIndex=40)          */}
      {/*   20.65 -> 24.20s: Concentric Ripples + طِيبُ النَّفْسِ Concept Pill  */}
      {/*   24.30 -> 27.95s: 2-Beat Dialogue Quote Exchange                   */}
      {/*   28.00 -> 30.68s: Borderless Hadith QuranCard                      */}
      {/* =================================================================== */}
      {t >= 20.65 && t < 30.72 && (
        <CircularIrisWipe
          mode="open"
          startSec={20.65}
          durationSec={0.58}
          zIndex={40}
        >
          <CircularIrisWipe
            mode="close"
            startSec={30.1}
            durationSec={0.58}
            background={CREAM_BG}
            zIndex={40}
          >
            {t < 28.0 ? (
              <AbsoluteFill style={{ background: CREAM_BG }}>
                <AmbientParallaxLayer
                  camX={creamCam.x}
                  camY={creamCam.y}
                  scale={creamCam.scale}
                  worldWidth={4000}
                  worldHeight={4400}
                  orbs={CREAM_WORLD_ORBS}
                />

                <LivingCamera3D
                  pose={creamCam}
                  prevPose={prevCreamCam}
                  canvasWidth={4000}
                  canvasHeight={4400}
                  perspective={950}
                  orbitYawDeg={1.6}
                  orbitPitchDeg={0.65}
                  zIndex={5}
                >
                  <div
                    style={{
                      position: "absolute",
                      left: 1950,
                      top: 2200,
                      width: 1080,
                      height: 1920,
                    }}
                  >
                    <BehindHeroText
                      text="طِيب النفس"
                      at={21.15}
                      fadeOutAt={24.08}
                      top={640}
                      size={165}
                      color={COLORS.bronzeSoft}
                      opacityMax={0.09}
                    />

                    {/* Beat 1 (20.65 -> 24.20s) */}
                    <ConnectedBilingualBlock
                      top={268}
                      fadeOutAt={24.08}
                      darkBg={false}
                      enSize={22}
                      enTokens={[
                        { text: "There is something called", at: 20.72 },
                        { text: "serenity of the soul!", at: 21.52, gold: true },
                        { text: "The Prophet ﷺ woke with trace of ghusl...", at: 22.36 },
                      ]}
                      arLines={[
                        [
                          { text: "يا جماعة", at: 20.72, size: 44 },
                          { text: "في حاجة اسمها", at: 21.06, size: 44 },
                        ],
                        [
                          { text: "طِيب النفس!", at: 21.52, size: 50, gold: true },
                          { text: "استيقظ النبي ﷺ", at: 21.96, size: 42 },
                        ],
                        [{ text: "وعليه أثر غُسل...", at: 23.14, size: 44, gold: true }],
                      ]}
                    />

                    {/* Beat 2 (24.30 -> 27.95s) */}
                    <ConnectedBilingualBlock
                      top={272}
                      fadeOutAt={27.76}
                      darkBg={false}
                      enSize={23}
                      enTokens={[
                        { text: "A Companion told him:", at: 24.32 },
                        { text: "I see your soul serene!", at: 25.28, gold: true },
                        { text: "He ﷺ replied: Yes...", at: 26.7, gold: true },
                      ]}
                      arLines={[
                        [{ text: "فقال له الصحابي:", at: 24.32, size: 46 }],
                        [
                          { text: "أراك طيّب النفس!", at: 25.28, size: 52, gold: true },
                          { text: "قال ﷺ: نعم...", at: 27.46, size: 48 },
                        ],
                      ]}
                    />

                    <SerenityRipplesAndPill t={t} frame={frame} fps={fps} />
                    <CreamDialogueExchange t={t} frame={frame} fps={fps} />

                    <AliveCharacter
                      src="assets/hero_explaining.png"
                      height={875}
                      t={t}
                      phase={1.5}
                      swayDeg={1.0}
                      shadowColor="rgba(42,25,16,0.28)"
                      shadowBlur={32}
                      style={{ right: 56, bottom: 195, zIndex: 13 }}
                    />
                  </div>
                </LivingCamera3D>
              </AbsoluteFill>
            ) : (
              <QuranCard
                surahLabel="حديث نبوي شريف • قَالَ ﷺ"
                words={HADITH_WORDS}
                translationEn="“Indeed, serenity of the soul is part of bliss.”"
                startSec={28.0}
                endSec={30.68}
                fontSize={74}
                zIndex={10}
              />
            )}
          </CircularIrisWipe>
        </CircularIrisWipe>
      )}

      {/* Clean dark fade-out right after narration ends */}
      {endFade > 0.005 && (
        <AbsoluteFill
          style={{
            backgroundColor: COLORS.darkFade,
            opacity: endFade,
            zIndex: 95,
            pointerEvents: "none",
          }}
        />
      )}
    </AbsoluteFill>
  );
};
