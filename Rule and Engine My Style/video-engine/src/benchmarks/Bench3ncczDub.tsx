import React from "react";
import {
  AbsoluteFill,
  Audio,
  Easing,
  Img,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import {
  AxisWhipSwap,
  CameraZoom,
  DirectionalBlurFilter,
  FONT_AR,
  FONT_QURAN,
  heavyEaseOut,
  KineticTrackText,
  lerp,
  ProhibitionStamp,
  SilhouetteMatchCut,
  VerticalCollapseWipe,
  VIDEO_HEIGHT,
  VIDEO_WIDTH,
  whipExp,
  ZoomLanding,
} from "../engine";
import { StackedEmphasisList } from "./primitives/BenchmarkExtras";
import { BenchPixelCursor } from "./bench3ncczPrimitives";

// ============================================================================
// 100% SANDBOXED 1:1 BENCHMARK CLONE V2 — Video by 3nccz [Dub].mkv
// 1080x1920 | 60fps | 1740 frames exact (29.000s)
// Approved & refactored to consume promoted primitives directly from ../engine.
// ============================================================================

export const BENCH_3NCCZ_DURATION_FRAMES = 1740;

const A = (name: string) => staticFile(`assets/bench_3nccz/${name}`);

const BLUE_BG = "#02589C";
const WHITE_BG = "#FDFDFD";

const WHITE_TEXT_SHADOW = "0 3px 10px rgba(0,0,0,0.28), 0 0 18px rgba(255,255,255,0.20)";
const BLOOM_WHITE_SHADOW =
  "0 0 22px rgba(255,255,255,0.92), 0 0 46px rgba(210,235,255,0.68), 0 2px 8px rgba(0,0,0,0.20)";

// ============================================================================
// S01, S02, S03 — COBALT BLUE (#02589C) — f0000..f0284
// ============================================================================

const Scene01And02: React.FC = () => {
  const frame = useCurrentFrame();

  // Exact registered crowd zoom curve (S01 -> S02 Zoom-Through + Recoil -> T02 Pull-Back)
  // S01 (f0000..f0048): 1.000 -> 1.044x
  // S02 (f0048..f0162): 1.044 -> 1.274 (f72) -> 1.523 (f81) -> 1.855 peak (f136) -> 1.608 (f162) + dx=+88
  // T02 (f0162..f0204): 1.608 -> 0.80x shifting right behind OTS man
  let crowdScale = 1.0;
  let crowdCx = 573;
  let crowdCy = 994;

  if (frame < 48) {
    crowdScale = interpolate(frame, [0, 12, 24, 36, 48], [1.0, 1.0, 1.011, 1.024, 1.044], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
  } else if (frame < 162) {
    crowdScale = interpolate(
      frame,
      [48, 60, 72, 81, 96, 108, 120, 136, 148, 162],
      [1.044, 1.103, 1.274, 1.523, 1.719, 1.803, 1.848, 1.855, 1.786, 1.608],
      { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
    );
    crowdCx = 573 + interpolate(frame, [48, 120, 136, 148, 162], [0, 12, 16, 36, 88], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    crowdCy = 994 + interpolate(frame, [48, 136, 162], [-2, 4, -4], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
  } else {
    // T02 tightened pull-back & shift right (matches larger crowd still settling at f0184)
    const p = interpolate(frame, [164, 206], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: heavyEaseOut,
    });
    crowdScale = lerp(1.608, 0.80, p);
    crowdCx = lerp(661, 752, p);
    crowdCy = lerp(990, 1068, p);
  }

  // S01/S02 Title "لو احتفلو كل العالم" (exact parallax 1.000 -> 1.075 at f0048, blasts up during S02)
  const titleVisible = frame < 96;
  let titleScale = 1.0;
  let titleCy = 599;
  if (frame < 48) {
    titleScale = interpolate(frame, [0, 12, 24, 36, 48], [1.0, 1.0, 1.013, 1.037, 1.075], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    titleCy = 599 + interpolate(frame, [0, 24, 36, 48], [0, -5, -13, -27], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
  } else {
    titleScale = interpolate(frame, [48, 60, 72, 92], [1.075, 1.171, 1.511, 2.35], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    titleCy = 572 + interpolate(frame, [48, 60, 72, 92], [0, -34, -154, -820], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
  }

  // S03 T02 OTS Back Man enters +4f later (f0170..f0204) with stronger X-blur matching f0184
  const otsP = interpolate(frame, [170, 204], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: whipExp,
  });
  const otsPPrev = interpolate(frame - 1, [170, 204], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: whipExp,
  });
  const otsX = lerp(-620, 0, otsP);
  const otsBlurX = Math.min(34, Math.abs(otsP - otsPPrev) * 440);

  // S03 T02 Text "لايجوز" whips from right +4f later (f0174..f0198) with heavy X-blur at f0184
  const s02TextP = interpolate(frame, [174, 198], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: whipExp,
  });
  const s02TextPPrev = interpolate(frame - 1, [174, 198], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: whipExp,
  });
  const s02TextX = lerp(480, 0, s02TextP);
  const s02TextBlurX = Math.min(36, Math.abs(s02TextP - s02TextPPrev) * 420);

  // Subtle horizontal text blur during T03 snap push-in
  const t03TextBlur = frame >= 244 && frame <= 253 ? 2.8 : frame >= 274 ? 2.2 : 0;

  const showMaahum = frame >= 244;
  const maahumP = interpolate(frame, [244, 256], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: heavyEaseOut,
  });

  const crowdW = 860 * crowdScale;
  const crowdH = 469 * crowdScale;

  // S03 T03 exact snap+recoil focus zoom anchored on (76.2%, 50.3%)
  // Registered keys: 1.000 (f224) -> 1.025 (f240) -> 1.158 (f248) -> 1.333 (f256) -> 1.369 (f268) -> 1.048 (f284)
  return (
    <AbsoluteFill style={{ backgroundColor: BLUE_BG, overflow: "hidden" }}>
      <CameraZoom
        originX="76.2%"
        originY="50.3%"
        keys={[
          { frame: 0, scale: 1.0 },
          { frame: 196, scale: 1.0 },
          { frame: 224, scale: 1.0 },
          { frame: 240, scale: 1.025, easing: Easing.out(Easing.quad) },
          { frame: 248, scale: 1.158, easing: Easing.inOut(Easing.quad) },
          { frame: 256, scale: 1.333, easing: Easing.out(Easing.quad) },
          { frame: 268, scale: 1.369, easing: Easing.out(Easing.quad) },
          { frame: 276, scale: 1.276, easing: Easing.in(Easing.quad) },
          { frame: 284, scale: 1.048, easing: Easing.in(Easing.cubic) },
        ]}
      >
        {/* S01/S02 Title */}
        {titleVisible && (
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: titleCy - 52,
              textAlign: "center",
              fontFamily: FONT_AR,
              fontWeight: 700,
              fontSize: 68,
              color: "#FDFDFF",
              textShadow: WHITE_TEXT_SHADOW,
              transform: `scale(${titleScale.toFixed(4)})`,
              transformOrigin: "50% 50%",
              direction: "rtl",
              whiteSpace: "nowrap",
            }}
          >
            لو احتفلو كل العالم
          </div>
        )}

        {/* 2027 Party Crowd (shared continuous element S01 -> S02 -> T02 -> S03) */}
        <Img
          src={A("crowd_newyear_2027.png")}
          style={{
            position: "absolute",
            left: crowdCx - crowdW / 2,
            top: crowdCy - crowdH / 2,
            width: crowdW,
            height: crowdH,
            objectFit: "contain",
          }}
        />

        {/* S03 OTS Back-Facing Man */}
        {frame >= 170 && (
          <DirectionalBlurFilter
            filterId="s02_ots_blur"
            blurX={otsBlurX}
            blurY={0}
            style={{
              position: "absolute",
              left: -26 + otsX,
              top: 740,
              width: 696,
              height: 1200,
            }}
          >
            <Img
              src={A("man_thobe_back_ots.png")}
              style={{ width: "100%", height: "100%", objectFit: "contain" }}
            />
          </DirectionalBlurFilter>
        )}

        {/* S03 Text Line: "لايجوز لك ان تحتفل" (shifted slightly higher to match f0184 ref) */}
        {frame >= 174 && (
          <DirectionalBlurFilter
            filterId="s02_txt_blur"
            blurX={Math.max(s02TextBlurX, t03TextBlur)}
            blurY={0}
            style={{
              position: "absolute",
              right: 92,
              top: frame < 200 ? 446 : 472,
              display: "flex",
              flexDirection: "row",
              justifyContent: "flex-start",
              alignItems: "baseline",
              gap: 18,
              direction: "rtl",
              whiteSpace: "nowrap",
              transform: `translateX(${s02TextX.toFixed(1)}px)`,
            }}
          >
            <span
              style={{
                fontFamily: FONT_AR,
                fontWeight: 700,
                fontSize: 78,
                color: "#FDFDFF",
                textShadow: WHITE_TEXT_SHADOW,
              }}
            >
              لايجوز
            </span>
            {frame >= 198 && (
              <span
                style={{
                  fontFamily: FONT_AR,
                  fontWeight: 700,
                  fontSize: 78,
                  color: "#FDFDFF",
                  textShadow: WHITE_TEXT_SHADOW,
                }}
              >
                لك
              </span>
            )}
            {frame >= 216 && (
              <span
                style={{
                  fontFamily: FONT_AR,
                  fontWeight: 700,
                  fontSize: 78,
                  color: "#FDFDFF",
                  textShadow: WHITE_TEXT_SHADOW,
                }}
              >
                ان
              </span>
            )}
            {frame >= 224 && (
              <span
                style={{
                  fontFamily: FONT_AR,
                  fontWeight: 700,
                  fontSize: 78,
                  color: "#FDFDFF",
                  textShadow: WHITE_TEXT_SHADOW,
                }}
              >
                تحتفل
              </span>
            )}
          </DirectionalBlurFilter>
        )}

        {/* S03 T03 Bloom Text: "معهم" */}
        {showMaahum && (
          <div
            style={{
              position: "absolute",
              left: 380,
              right: 260,
              top: 668,
              textAlign: "center",
              fontFamily: FONT_AR,
              fontWeight: 700,
              fontSize: 82,
              color: "#FCFCFF",
              textShadow: BLOOM_WHITE_SHADOW,
              opacity: maahumP,
              transform: `scale(${lerp(0.86, 1.0, maahumP).toFixed(3)})`,
              direction: "rtl",
            }}
          >
            معهم
          </div>
        )}
      </CameraZoom>
    </AbsoluteFill>
  );
};

// ============================================================================
// S04 — Kamuslim Front Man (f0285..f0386)
// Base artwork bbox was measured at zoomed-in peak (f0375 = 1.000x reference),
// so settled hold (f0308..f0330) sits at 0.801x (1/1.249), zooming UP to 1.000x!
// ============================================================================
const Scene03Kamuslim: React.FC = () => {
  return (
    <AxisWhipSwap
      id="t05_out"
      startFrame={386}
      endFrame={401}
      fromX={0}
      toX={-1180}
      blurMultiplier={0.28}
      maxBlur={40}
      style={{ backgroundColor: BLUE_BG }}
    >
      <ZoomLanding
        id="t04_kamuslim"
        startFrame={285}
        endFrame={308}
        scaleFrom={1.923}
        scaleTo={1.0}
        originX="50.1%"
        originY="50.1%"
        blurStrength={22}
      >
        <CameraZoom
          originX="38%"
          originY="50.3%"
          keys={[
            { frame: 285, scale: 0.801, x: 0, y: 0 },
            { frame: 308, scale: 0.801, x: 0, y: 0 },
            { frame: 316, scale: 0.789, x: 0, y: 2, easing: Easing.out(Easing.quad) },
            { frame: 330, scale: 0.801, x: 0, y: 0, easing: Easing.inOut(Easing.quad) },
            { frame: 345, scale: 0.858, x: 6, y: 0, easing: Easing.inOut(Easing.quad) },
            { frame: 360, scale: 0.974, x: 14, y: 0, easing: Easing.inOut(Easing.quad) },
            { frame: 375, scale: 1.0, x: 16, y: 0, easing: Easing.out(Easing.quad) },
            { frame: 386, scale: 0.988, x: 14, y: 0, easing: Easing.in(Easing.quad) },
          ]}
        >
          {/* Front-facing man in white thobe */}
          <Img
            src={A("man_thobe_front.png")}
            style={{
              position: "absolute",
              left: 486,
              top: 332,
              width: 467,
              height: 1442,
              objectFit: "contain",
            }}
          />

          {/* "كمسلم" label right of head with luminous white outer bloom */}
          <div
            style={{
              position: "absolute",
              left: 792,
              top: 416,
              fontFamily: FONT_AR,
              fontWeight: 700,
              fontSize: 64,
              color: "#FDFDFF",
              textShadow: BLOOM_WHITE_SHADOW,
              direction: "rtl",
              whiteSpace: "nowrap",
            }}
          >
            كمسلم
          </div>

          {/* Vertical Stacked Beat List left of torso: "ما / عندك / الا / عيدين" */}
          <StackedEmphasisList
            words={[
              { text: "ما", atFrame: 316 },
              { text: "عندك", atFrame: 327 },
              { text: "الا", atFrame: 339 },
              { text: "عيدين", atFrame: 356 },
            ]}
            fontFamily={FONT_QURAN}
            fontSize={106}
            color="#FDFDFF"
            rightX={525}
            topY={426}
            lineGap={122}
          />
        </CameraZoom>
      </ZoomLanding>
    </AxisWhipSwap>
  );
};

// ============================================================================
// S05 — Al-Fitr Beat (f0399..f0448)
// Micro zoom-out settle 1.105 (f399) -> 0.950 (f408..f426) + pre-whip right drift
// ============================================================================
const Scene04Alfitr: React.FC = () => {
  const frame = useCurrentFrame();
  const enterBlur = frame < 402 ? (402 - frame) * 4.5 : 0;

  return (
    <AxisWhipSwap
      id="t06_fitr_out"
      startFrame={426}
      endFrame={446}
      fromX={0}
      toX={1160}
      blurMultiplier={0.28}
      maxBlur={42}
    >
      <CameraZoom
        originX="50.4%"
        originY="50.0%"
        keys={[
          { frame: 399, scale: 1.105, x: 0, y: 0 },
          { frame: 400, scale: 1.046, x: 0, y: 0 },
          { frame: 402, scale: 1.0, x: 0, y: 0 },
          { frame: 408, scale: 0.95, x: 0, y: 0, easing: Easing.out(Easing.quad) },
          { frame: 414, scale: 0.95, x: 3, y: 0 },
          { frame: 420, scale: 0.95, x: 23, y: 0, easing: Easing.in(Easing.quad) },
          { frame: 426, scale: 0.949, x: 73, y: 2, easing: Easing.in(Easing.quad) },
        ]}
      >
        <DirectionalBlurFilter
          filterId="s04_fitr_in"
          blurX={enterBlur}
          blurY={0}
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <div
            style={{
              fontFamily: FONT_QURAN,
              fontWeight: 400,
              fontSize: 148,
              color: "#FDFDFF",
              textShadow: "0 0 8px rgba(255,255,255,0.18)",
              marginTop: -6,
              direction: "rtl",
            }}
          >
            الفطر
          </div>
        </DirectionalBlurFilter>
      </CameraZoom>
    </AxisWhipSwap>
  );
};

// ============================================================================
// S06 — Eid Sheep Visual (f0434..f0499)
// T06 delayed +5f (f0434..f0464, whipExp + high X-blur) matching f0442!
// T07 delayed +3f (f0483..f0499, whipExp) matching f0490!
// ============================================================================
const Scene05EidSheep: React.FC = () => {
  return (
    <AxisWhipSwap
      id="t07_sheep_down"
      startFrame={483}
      endFrame={498}
      fromY={0}
      toY={1380}
      easing={whipExp}
      blurMultiplier={0.34}
      maxBlur={46}
    >
      <CameraZoom
        originX="50%"
        originY="50%"
        keys={[
          { frame: 434, scale: 1.0, x: 0, y: 0 },
          { frame: 464, scale: 1.0, x: 0, y: 0 },
          { frame: 472, scale: 1.001, x: 2, y: 9 },
          { frame: 478, scale: 1.0, x: 2, y: 69, easing: Easing.in(Easing.quad) },
          { frame: 483, scale: 1.0, x: 2, y: 120, easing: Easing.in(Easing.quad) },
        ]}
      >
        <AxisWhipSwap
          id="t06_sheep_in"
          startFrame={432}
          endFrame={464}
          fromX={-1060}
          toX={0}
          easing={heavyEaseOut}
          blurMultiplier={0.44}
          maxBlur={48}
        >
          <Img
            src={A("man_eid_sheep.png")}
            style={{
              position: "absolute",
              left: 330,
              top: 580,
              width: 470,
              height: 778,
              objectFit: "contain",
            }}
          />
        </AxisWhipSwap>
      </CameraZoom>
    </AxisWhipSwap>
  );
};

// ============================================================================
// S07, S08, S09 — New Year Return -> Strobe -> Stickers -> 3D Prohibition Stamp
// ============================================================================
const Scene06And07StrobeAndStickers: React.FC = () => {
  const frame = useCurrentFrame();

  // S07 T07 tightened (+3f later, whipExp) + exact pull-back into strobe (1.000 -> 0.924)
  const crowd2027 = (
    <AxisWhipSwap
      id="t07_crowd_in"
      startFrame={486}
      endFrame={508}
      fromY={-1240}
      toY={0}
      easing={whipExp}
      blurMultiplier={0.34}
      maxBlur={46}
    >
      <CameraZoom
        originX="50.0%"
        originY="49.5%"
        keys={[
          { frame: 486, scale: 1.0, y: 0 },
          { frame: 508, scale: 1.0, y: 0 },
          { frame: 514, scale: 0.993, y: 0 },
          { frame: 520, scale: 0.971, y: 0 },
          { frame: 524, scale: 0.952, y: 0 },
          { frame: 527, scale: 0.924, y: 2, easing: Easing.in(Easing.quad) },
        ]}
      >
        <Img
          src={A("crowd_newyear_2027.png")}
          style={{
            position: "absolute",
            left: 142,
            top: 758,
            width: 864,
            height: 473,
            objectFit: "contain",
          }}
        />
      </CameraZoom>
    </AxisWhipSwap>
  );

  // S08 Exact registered Halloween zoom-out reveal (f0537..f0630)
  // 1.000 (f537) -> 0.917 (f546) -> 0.867 (f556) -> 0.743 (f570) -> 0.510 (f584) -> 0.483 (f598) -> 0.478 (f614..630)
  const halScaleBase = interpolate(
    frame,
    [537, 546, 556, 570, 584, 598, 614, 630],
    [1.0, 0.917, 0.867, 0.743, 0.51, 0.483, 0.478, 0.477],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const halDxBase = interpolate(
    frame,
    [537, 556, 570, 584, 598, 614, 628, 630],
    [0, -3, -7, -13, -13, -9, 11, 15],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const halDyBase = interpolate(
    frame,
    [537, 546, 556, 570, 584, 630],
    [0, -3.5, -5.5, -9.5, -19.5, -21.5],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  const t10p = interpolate(frame, [632, 650], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: whipExp,
  });

  const halScale = halScaleBase * lerp(1.0, 0.90, t10p);
  const halCx = 545 + halDxBase + t10p * 170;
  const halCy = 1000 + halDyBase - t10p * 24;
  const halW = 774 * halScale;
  const halH = 324 * halScale;

  // S09 gentle drift & exit drop after stamp slams down (f0660..f0709)
  const s09DriftScale = interpolate(frame, [660, 670, 709], [1.0, 0.993, 0.993], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const s09DriftX = interpolate(frame, [660, 670, 680, 709], [0, 15, 19, 15], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const s09ExitY = interpolate(frame, [680, 695, 709], [0, 12, 108], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.in(Easing.cubic),
  });

  const halloweenNode = (
    <div
      style={{
        position: "absolute",
        inset: 0,
        transform:
          frame >= 660
            ? `translate3d(${s09DriftX.toFixed(1)}px, ${s09ExitY.toFixed(1)}px, 0) scale(${s09DriftScale.toFixed(4)})`
            : undefined,
        transformOrigin: "67% 46%",
      }}
    >
      <Img
        src={A("crowd_halloween.png")}
        style={{
          position: "absolute",
          left: halCx - halW / 2,
          top: halCy - halH / 2,
          width: halW,
          height: halH,
          objectFit: "contain",
        }}
      />
    </div>
  );

  // T09 3 Holiday Stickers fly in diagonally from corners (f0558..f0598) + T10 cluster tightly right
  const stickerBlur = (start: number, end: number) => {
    const p = interpolate(frame, [start, end], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: heavyEaseOut,
    });
    const prev = interpolate(frame - 1, [start, end], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: heavyEaseOut,
    });
    return { p, vel: Math.abs(p - prev) };
  };

  const febIn = stickerBlur(558, 594);
  const momIn = stickerBlur(562, 596);
  const xmasIn = stickerBlur(564, 598);

  const febCx = lerp(lerp(-240, 181, febIn.p), 566, t10p);
  const febCy = lerp(lerp(180, 571, febIn.p), 776, t10p);
  const momCx = lerp(lerp(1320, 860, momIn.p), 864, t10p);
  const momCy = lerp(lerp(120, 422, momIn.p), 762, t10p);
  const xmasCx = lerp(lerp(1280, 716, xmasIn.p), 748, t10p);
  const xmasCy = lerp(lerp(1860, 1450, xmasIn.p), 988, t10p);

  const backManIn = interpolate(frame, [632, 656], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: heavyEaseOut,
  });
  const backManPrev = interpolate(frame - 1, [632, 656], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: heavyEaseOut,
  });
  const backManBlur = Math.min(20, Math.abs(backManIn - backManPrev) * 240);

  const postFlipOverlay = (
    <div
      style={{
        position: "absolute",
        inset: 0,
        transform:
          frame >= 660
            ? `translate3d(${s09DriftX.toFixed(1)}px, ${s09ExitY.toFixed(1)}px, 0) scale(${s09DriftScale.toFixed(4)})`
            : undefined,
        transformOrigin: "67% 46%",
      }}
    >
      {frame >= 558 && (
        <>
          <DirectionalBlurFilter
            filterId="stk_feb_blur"
            blurX={Math.min(18, febIn.vel * 220)}
            blurY={Math.min(18, febIn.vel * 180)}
            style={{
              position: "absolute",
              left: febCx - 140,
              top: febCy - 104,
              width: 281,
              height: 209,
              transform: `scale(${lerp(1.0, 0.86, t10p).toFixed(3)})`,
            }}
          >
            <Img src={A("sticker_feb14.png")} style={{ width: "100%", height: "100%", objectFit: "contain" }} />
          </DirectionalBlurFilter>

          <DirectionalBlurFilter
            filterId="stk_mom_blur"
            blurX={Math.min(18, momIn.vel * 220)}
            blurY={Math.min(18, momIn.vel * 180)}
            style={{
              position: "absolute",
              left: momCx - 126,
              top: momCy - 109,
              width: 252,
              height: 219,
              transform: `scale(${lerp(1.0, 0.88, t10p).toFixed(3)})`,
            }}
          >
            <Img
              src={A("sticker_mothers_day.png")}
              style={{ width: "100%", height: "100%", objectFit: "contain" }}
            />
          </DirectionalBlurFilter>

          <DirectionalBlurFilter
            filterId="stk_xmas_blur"
            blurX={Math.min(18, xmasIn.vel * 200)}
            blurY={Math.min(18, xmasIn.vel * 220)}
            style={{
              position: "absolute",
              left: xmasCx - 165,
              top: xmasCy - 146,
              width: 330,
              height: 293,
              transform: `scale(${lerp(1.0, 0.72, t10p).toFixed(3)})`,
            }}
          >
            <Img
              src={A("sticker_christmas_tree.png")}
              style={{ width: "100%", height: "100%", objectFit: "contain" }}
            />
          </DirectionalBlurFilter>
        </>
      )}

      {/* S09 Back-facing man left edge */}
      {frame >= 630 && (
        <DirectionalBlurFilter
          filterId="s08_backman_blur"
          blurX={backManBlur}
          blurY={0}
          style={{
            position: "absolute",
            left: lerp(-580, -278, backManIn),
            top: 891,
            width: 615,
            height: 1092,
          }}
        >
          <Img
            src={A("man_thobe_back_ots.png")}
            style={{ width: "100%", height: "100%", objectFit: "contain" }}
          />
        </DirectionalBlurFilter>
      )}

      {/* T10 Glossy 3D Red Prohibition Slam (exact measured 1.769 -> 1.000) */}
      <ProhibitionStamp
        variant="glossy3d"
        filterId="bench_prohib_slam"
        slamStartFrame={640}
        settleFrame={660}
        left={724}
        top={886}
        size={596}
        slamFromScale={1.769}
      />
    </div>
  );

  return (
    <SilhouetteMatchCut
      strobeStartFrame={528}
      sourceBg={BLUE_BG}
      targetBg={WHITE_BG}
      sourceNode={crowd2027}
      targetNode={halloweenNode}
      postFlipOverlay={postFlipOverlay}
    />
  );
};

// ============================================================================
// S10 & S11 — Authority Lead-In ("الله قال") + Quran Card + Pixel Cursor
// ============================================================================

const Scene09And10AuthorityAndQuran: React.FC = () => {
  const frame = useCurrentFrame();

  // S10 "الله قال": Pure vertical glide-down settle (NO zoom!)
  // dy: -57 (f714) -> -19 (f720) -> 0 (f730) -> +5 (f740..f748)
  const aqBlur = frame < 714 ? (714 - frame) * 2.2 : 0;

  // S11 Quran Card
  const cardRising = frame >= 749 && frame < 1119;
  const cardCollapsing = frame >= 1119 && frame < 1130;

  const cardInner = (
    <div style={{ position: "relative", width: 820, height: 468 }}>
      <Img
        src={A("quran_card_furqan_25_72.png")}
        style={{ width: "100%", height: "100%", objectFit: "contain" }}
      />
    </div>
  );

  return (
    <AbsoluteFill style={{ backgroundColor: WHITE_BG }}>
      {/* S10 "الله قال" — pure vertical glide settle */}
      {frame >= 710 && frame < 774 && (
        <CameraZoom
          originX="50%"
          originY="50%"
          keys={[
            { frame: 710, scale: 1.0, y: -74 },
            { frame: 714, scale: 1.0, y: -57, easing: Easing.out(Easing.quad) },
            { frame: 720, scale: 1.0, y: -19, easing: Easing.out(Easing.quad) },
            { frame: 730, scale: 1.0, y: 1, easing: Easing.out(Easing.quad) },
            { frame: 740, scale: 1.0, y: 5, easing: Easing.out(Easing.quad) },
            { frame: 748, scale: 1.0, y: 5 },
          ]}
        >
          <DirectionalBlurFilter
            filterId="s09_aq_blur"
            blurX={0}
            blurY={aqBlur}
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: 874,
              textAlign: "center",
              fontFamily: FONT_AR,
              fontWeight: 700,
              fontSize: 92,
              color: "#000000",
              direction: "rtl",
            }}
          >
            الله قال
          </DirectionalBlurFilter>
        </CameraZoom>
      )}

      {/* S11 Quran Card rising (T12), target-anchored recitation zoom (62.6%, 50.3%!) */}
      {cardRising && (
        <AxisWhipSwap
          id="t12_quran_rise"
          startFrame={749}
          endFrame={784}
          fromY={1180}
          toY={0}
          easing={heavyEaseOut}
          blurMultiplier={0.28}
          maxBlur={34}
        >
          <CameraZoom
            originX="62.6%"
            originY="50.3%"
            keys={[
              { frame: 749, scale: 1.0, y: 47 },
              { frame: 780, scale: 1.0, y: 47 },
              { frame: 796, scale: 1.0, y: 0, easing: Easing.out(Easing.quad) },
              { frame: 848, scale: 1.007, y: 0 },
              { frame: 856, scale: 1.035, y: 0 },
              { frame: 864, scale: 1.148, y: 0 },
              { frame: 876, scale: 1.218, y: 0 },
              { frame: 888, scale: 1.229, y: 0 },
              { frame: 1119, scale: 1.229, y: 0 },
            ]}
          >
            <div
              style={{
                position: "absolute",
                left: 568 - 410,
                top: 962 - 234,
                width: 820,
                height: 468,
              }}
            >
              {cardInner}
            </div>
            {/* Pixel Hand Cursor renders above the card & zooms in lockstep */}
            <BenchPixelCursor src={A("pixel_hand_cursor.png")} />
          </CameraZoom>
        </AxisWhipSwap>
      )}

      {/* T14 Double-sided vertical clip collapse: clips BOTH card & 100%-opaque cursor cleanly! */}
      {cardCollapsing && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            transform: "scale(1.229)",
            transformOrigin: "62.6% 50.3%",
          }}
        >
          <VerticalCollapseWipe
            startFrame={1120}
            endFrame={1129}
            fullWidth={820}
            fullHeight={624}
            centerX={568}
            centerY={1040}
            borderRadius={22}
            topRatio={357 / 624}
            botRatio={156 / 624}
            easing={(t) => t}
            backgroundColor="transparent"
            boxShadow="none"
          >
            <div
              style={{
                position: "absolute",
                left: 0,
                top: 0,
                width: 820,
                height: 468,
                boxShadow: "0 10px 22px rgba(0,0,0,0.16)",
                borderRadius: 26,
                overflow: "hidden",
              }}
            >
              {cardInner}
            </div>
            {/* Full-opacity cursor clipped cleanly by the exact same bottom edge */}
            <Img
              src={A("pixel_hand_cursor.png")}
              style={{
                position: "absolute",
                left: 868 - 127 * 1.02 * 0.35 - (568 - 410),
                top: 1170 - 136 * 1.02 * 0.14 - (962 - 234),
                width: 127 * 1.02,
                height: 136 * 1.02,
                objectFit: "contain",
                imageRendering: "pixelated",
              }}
            />
          </VerticalCollapseWipe>
        </div>
      )}
    </AbsoluteFill>
  );
};

// ============================================================================
// S12 — Tafsir Statement (f1126..f1248)
// Rise settle + rightward tracking + pre-whip zoom surge (1.000 -> 1.169)
// ============================================================================
const Scene11Tafsir: React.FC = () => {
  return (
    <AxisWhipSwap
      id="t15_tafsir_whip"
      startFrame={1239}
      endFrame={1248}
      fromX={0}
      toX={-1480}
      easing={Easing.in(Easing.cubic)}
      blurMultiplier={0.55}
      maxBlur={58}
    >
      <CameraZoom
        originX="50%"
        originY="50.4%"
        keys={[
          { frame: 1126, scale: 1.0, y: 46 },
          { frame: 1132, scale: 1.0, y: 42.5 },
          { frame: 1148, scale: 1.0, y: 0, easing: Easing.out(Easing.quad) },
          { frame: 1168, scale: 1.0, y: 0 },
          { frame: 1190, scale: 1.03, y: 2.5, easing: Easing.inOut(Easing.quad) },
          { frame: 1200, scale: 1.06, y: 6, easing: Easing.inOut(Easing.quad) },
          { frame: 1239, scale: 1.12, y: 10 },
        ]}
      >
        <KineticTrackText
          words={[
            { text: "ومن", atFrame: 1126, shiftRightPx: 0 },
            { text: "تفسيرات", atFrame: 1132, shiftRightPx: 40 },
            { text: "السلف", atFrame: 1162, shiftRightPx: 80 },
            { text: "للزور", atFrame: 1188, shiftRightPx: 115 },
          ]}
          fontFamily={FONT_AR}
          fontSize={68}
          color="#055D84"
          centerY={1020}
          driftStartFrame={1128}
          driftEndFrame={1239}
          driftPx={140}
        />
      </CameraZoom>
    </AxisWhipSwap>
  );
};

// ============================================================================
// S13 — Holiday Collage 2026 (f1248..f1316)
// T15 exact HARD-SNAP oversized zoom-out landing: 1.778 (f1248) -> 1.000 (f1264)
// ZERO horizontal fly-in! Pre-whip left shift f1264..f1283 (-82px).
// ============================================================================
const Scene12Collage2026: React.FC = () => {
  return (
    <AxisWhipSwap
      id="t16_collage_out"
      startFrame={1284}
      endFrame={1316}
      fromX={0}
      toX={-1320}
      blurMultiplier={0.34}
      maxBlur={48}
    >
      <CameraZoom
        originX="51.2%"
        originY="51.0%"
        keys={[
          { frame: 1248, scale: 1.778, x: -2, y: -14 },
          { frame: 1252, scale: 1.247, x: -2, y: -6, easing: Easing.out(Easing.quad) },
          { frame: 1256, scale: 1.073, x: 0, y: -2, easing: Easing.out(Easing.quad) },
          { frame: 1260, scale: 1.008, x: 0, y: 0, easing: Easing.out(Easing.quad) },
          { frame: 1264, scale: 1.0, x: 0, y: 0 },
          { frame: 1272, scale: 1.0, x: -14, y: 0, easing: Easing.in(Easing.quad) },
          { frame: 1283, scale: 1.0, x: -82, y: 0, easing: Easing.in(Easing.quad) },
        ]}
      >
        <Img
          src={A("collage_holidays_2026.png")}
          style={{
            position: "absolute",
            left: 78,
            top: 654,
            width: 968,
            height: 640,
            objectFit: "contain",
          }}
        />
      </CameraZoom>
    </AxisWhipSwap>
  );
};

// ============================================================================
// S14 — Proud Man (f1292..f1414)
// Base artwork bbox was measured at zoomed-in peak (f1389 = 1.000x reference),
// so settled whip-in (f1312..f1330) sits at 0.726x (1/1.378), zooming UP to
// 1.000x (exact +37.8% head-anchored focus zoom!) keeping shoes & head inside frame.
// ============================================================================
const Scene13ProudMan: React.FC = () => {
  const frame = useCurrentFrame();

  const txtP = interpolate(frame, [1346, 1358], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: heavyEaseOut,
  });

  return (
    <AxisWhipSwap
      id="t17_man_out"
      startFrame={1390}
      endFrame={1414}
      fromX={0}
      toX={-1240}
      blurMultiplier={0.34}
      maxBlur={46}
    >
      <AxisWhipSwap
        id="t16_man_in"
        startFrame={1292}
        endFrame={1320}
        fromX={1160}
        toX={0}
        easing={heavyEaseOut}
        blurMultiplier={0.34}
        maxBlur={48}
      >
        <CameraZoom
          originX="48%"
          originY="48%"
          keys={[
            { frame: 1312, scale: 0.726, x: 18, y: 0 },
            { frame: 1316, scale: 0.726, x: 0, y: 0 },
            { frame: 1320, scale: 0.726, x: -12, y: 0 },
            { frame: 1330, scale: 0.73, x: -20, y: 0 },
            { frame: 1344, scale: 0.747, x: -16, y: 4, easing: Easing.inOut(Easing.quad) },
            { frame: 1352, scale: 0.78, x: -10, y: 8, easing: Easing.inOut(Easing.quad) },
            { frame: 1360, scale: 0.923, x: 12, y: 12, easing: Easing.inOut(Easing.quad) },
            { frame: 1372, scale: 0.978, x: 22, y: 14, easing: Easing.out(Easing.quad) },
            { frame: 1380, scale: 0.992, x: 24, y: 14, easing: Easing.out(Easing.quad) },
            { frame: 1389, scale: 1.0, x: 22, y: 14, easing: Easing.out(Easing.quad) },
          ]}
        >
          <Img
            src={A("man_thobe_front.png")}
            style={{
              position: "absolute",
              left: 545 - 186,
              top: 568,
              width: 373,
              height: 1152,
              objectFit: "contain",
            }}
          />

          {/* "اعتز بدينك" pure black left of head */}
          {frame >= 1346 && (
            <div
              style={{
                position: "absolute",
                left: 110,
                right: 650,
                top: 718,
                textAlign: "right",
                fontFamily: FONT_AR,
                fontWeight: 700,
                fontSize: 56,
                color: "#000000",
                opacity: txtP,
                transform: `translateX(${lerp(-24, 0, txtP).toFixed(1)}px)`,
                direction: "rtl",
                whiteSpace: "nowrap",
              }}
            >
              اعتز بدينك
            </div>
          )}
        </CameraZoom>
      </AxisWhipSwap>
    </AxisWhipSwap>
  );
};

// ============================================================================
// S15 — Warning + Silence Hold (f1396..f1666)
// Continuous slow push-in + vertical lift as line 2 appears:
// 0.870, y=+83.5 (f1476) -> 1.000 (f1500) -> 1.030, y=-20.5 (f1610) -> y=-38.5 (f1623)
// T18 tightened to exact vertical curve (at f1644: ~-500px up matching original!)
// ============================================================================
const Scene14Tanbatah: React.FC = () => {
  const frame = useCurrentFrame();
  const showLine2 = frame >= 1476;
  const line2P = interpolate(frame, [1476, 1488], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: heavyEaseOut,
  });

  // Exact T18 vertical displacement matching original probe:
  // f1632=-80, f1636=-138, f1640=-244, f1644=-500, f1648=-780, f1656=-980, f1664=-1180
  const t18Y = interpolate(
    frame,
    [1628, 1632, 1636, 1640, 1644, 1648, 1652, 1656, 1664],
    [0, -80, -138, -244, -500, -780, -900, -980, -1180],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const t18PrevY = interpolate(
    frame - 1,
    [1628, 1632, 1636, 1640, 1644, 1648, 1652, 1656, 1664],
    [0, -80, -138, -244, -500, -780, -900, -980, -1180],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const t18BlurY = Math.min(28, Math.abs(t18Y - t18PrevY) * 0.34);

  return (
    <DirectionalBlurFilter
      filterId="t18_tanbatah_up"
      blurX={0}
      blurY={t18BlurY}
      style={{
        position: "absolute",
        inset: 0,
        transform: `translate3d(0, ${t18Y.toFixed(1)}px, 0)`,
      }}
    >
      <CameraZoom
        originX="46.4%"
        originY="74.2%"
        keys={[
          { frame: 1396, scale: 0.87, y: 83.5 },
          { frame: 1476, scale: 0.87, y: 83.5 },
          { frame: 1492, scale: 0.983, y: 11.5, easing: Easing.out(Easing.quad) },
          { frame: 1500, scale: 1.0, y: 0, easing: Easing.out(Easing.quad) },
          { frame: 1540, scale: 1.024, y: -20.5, easing: Easing.out(Easing.quad) },
          { frame: 1610, scale: 1.03, y: -20.5 },
          { frame: 1623, scale: 1.025, y: -38.5, easing: Easing.in(Easing.quad) },
        ]}
      >
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: 735,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 0,
            direction: "rtl",
          }}
        >
          <div
            style={{
              fontFamily: FONT_AR,
              fontWeight: 700,
              fontSize: 66,
              lineHeight: 1.18,
              color: "#065B9C",
            }}
          >
            ولا تنبطح لهم
          </div>
          {showLine2 && (
            <div
              style={{
                fontFamily: FONT_AR,
                fontWeight: 700,
                fontSize: 66,
                lineHeight: 1.18,
                color: "#065B9C",
                opacity: line2P,
                transform: `translateY(${lerp(18, 0, line2P).toFixed(1)}px)`,
              }}
            >
              وتعصي ربك
            </div>
          )}
        </div>
      </CameraZoom>
    </DirectionalBlurFilter>
  );
};

// ============================================================================
// S16 — Finale Callout ("والله المستعان") (f1628..f1739)
// Locked 1.000x scale with exact T18 vertical curve + long 56f glide settle!
// At f1644: dy=+478px matching original bot_blk y=1414..1608!
// ============================================================================
const Scene15Finale: React.FC = () => {
  const frame = useCurrentFrame();

  const t18Y = interpolate(
    frame,
    [1628, 1632, 1636, 1640, 1644, 1648, 1652, 1656, 1658, 1660, 1663, 1680],
    [980, 918, 862, 756, 478, 180, 86, 39, 25, 13, 5, -1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const t18PrevY = interpolate(
    frame - 1,
    [1628, 1632, 1636, 1640, 1644, 1648, 1652, 1656, 1658, 1660, 1663, 1680],
    [980, 918, 862, 756, 478, 180, 86, 39, 25, 13, 5, -1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const t18BlurY = Math.min(28, Math.abs(t18Y - t18PrevY) * 0.34);

  return (
    <DirectionalBlurFilter
      filterId="t18_finale_in"
      blurX={0}
      blurY={t18BlurY}
      style={{
        position: "absolute",
        inset: 0,
        transform: `translate3d(0, ${t18Y.toFixed(1)}px, 0)`,
      }}
    >
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 902,
          textAlign: "center",
          fontFamily: FONT_QURAN,
          fontWeight: 400,
          fontSize: 138,
          color: "#000000",
          direction: "rtl",
          whiteSpace: "nowrap",
        }}
      >
        واللّٰه المستعان
      </div>
    </DirectionalBlurFilter>
  );
};

// ============================================================================
// MAIN COMPOSITION
// ============================================================================
export const Bench3ncczDub: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill
      style={{
        width: VIDEO_WIDTH,
        height: VIDEO_HEIGHT,
        backgroundColor: frame < 537 ? BLUE_BG : WHITE_BG,
        overflow: "hidden",
      }}
    >
      {/* Synchronized reference audio */}
      <Audio src={staticFile("audio/bench_3nccz_dub.wav")} />

      {/* ACT I: COBALT BLUE (#02589C) */}
      {frame < 285 && <Scene01And02 />}
      {frame >= 285 && frame < 401 && <Scene03Kamuslim />}
      {frame >= 399 && frame < 448 && <Scene04Alfitr />}
      {frame >= 486 && frame < 710 && <Scene06And07StrobeAndStickers />}
      {/* Scene05 renders ABOVE Scene06's blue container so sheep falls visibly during T07 */}
      {frame >= 432 && frame < 500 && <Scene05EidSheep />}

      {/* ACT II: PURE WHITE (#FDFDFD) */}
      {/* T14: Scene11 ("ومن") renders BEHIND collapsing Quran card */}
      {frame >= 1126 && frame < 1250 && <Scene11Tafsir />}
      {frame >= 710 && frame < 1131 && <Scene09And10AuthorityAndQuran />}
      {frame >= 1248 && frame < 1318 && <Scene12Collage2026 />}
      {/* T17: S14 sits behind S13 as S13 whips left */}
      {frame >= 1396 && frame < 1666 && <Scene14Tanbatah />}
      {frame >= 1292 && frame < 1416 && <Scene13ProudMan />}
      {frame >= 1628 && <Scene15Finale />}
    </AbsoluteFill>
  );
};
