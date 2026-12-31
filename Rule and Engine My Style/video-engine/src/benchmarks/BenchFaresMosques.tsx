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
  CornerSpotlightBackdrop,
  DirectionalBlurFilter,
  evalCamTrackRelative,
  FADE_TO_BLACK_FAST_SEC,
  FadeToBlack,
  FeatheredCutout,
  FONT_AR,
  FONT_QURAN,
  heavyEaseOut,
  lerp,
  PerWordBlurText,
  RadialZoomThroughCut,
  SELF_GLOW_BLUR_PX,
  SelfGlowWrapper,
  STUDIO_WHITE,
  VIDEO_HEIGHT,
  VIDEO_WIDTH,
  whipExp,
  WhiteCardFlashWipe,
} from "../engine";
import {
  DiagonalPropFlyIn,
  DocumentHighlightCard,
  HorizonStackReveal,
  PixelateRegionOverlay,
  PortraitQuoteSwapCard,
} from "./primitives/BenchmarkExtras";
import {
  CAM_TRACK_S01,
  CAM_TRACK_S02,
  CAM_TRACK_S03,
  CAM_TRACK_S04,
  CAM_TRACK_S05,
  CAM_TRACK_S06,
  CAM_TRACK_S07,
  CAM_TRACK_S08,
  CAM_TRACK_S09,
  CAM_TRACK_S10,
  CAM_TRACK_S11,
} from "./benchFaresMosquesPrimitives";

export const BENCH_FARES_MOSQUES_DURATION_FRAMES = 766;
export const BENCH_FARES_MOSQUES_FPS = 30;
const FADE_TO_BLACK_MOSQUES_FRAMES = Math.round(
  FADE_TO_BLACK_FAST_SEC * BENCH_FARES_MOSQUES_FPS
);

// Reference-specific palette constants sampled from FORENSIC_SPEC.md
const MOSQUES_COLORS = {
  yemenRed: "#CD0F26",
  yemenWhite: "#FFFFFF",
  yemenBlack: "#020202",
  ivoryText: "#FFFCE7",
  darkHeading: "#1A1A1A",
  docHighlightYellow: "#DAE07D",
  docHighlightCrimson: "#B74F63",
} as const;

const ASSET_BASE = "assets/bench_fares_mosques";
const asset = (name: string) => staticFile(`${ASSET_BASE}/${name}`);

// Clean crisp 3-band Yemen flag SVG/DOM (razor sharp even at 4.35x epic Z-dolly)
const YemenFlagGraphic: React.FC<{ style?: React.CSSProperties }> = ({ style }) => (
  <div
    style={{
      width: "100%",
      height: "100%",
      display: "flex",
      flexDirection: "column",
      overflow: "hidden",
      ...style,
    }}
  >
    <div style={{ flex: 1, backgroundColor: MOSQUES_COLORS.yemenRed }} />
    <div style={{ flex: 1, backgroundColor: MOSQUES_COLORS.yemenWhite }} />
    <div style={{ flex: 1, backgroundColor: MOSQUES_COLORS.yemenBlack }} />
  </div>
);

// Weapon pixelation regions inside militants_3.png (tightly locked over rifle barrels)
const MILITANTS_WEAPON_REGIONS = [
  { leftPct: 6, topPct: 28, widthPct: 9, heightPct: 24, rotateDeg: 2 },
  { leftPct: 45, topPct: 27, widthPct: 10, heightPct: 26, rotateDeg: 25 },
  { leftPct: 76, topPct: 19, widthPct: 11, heightPct: 30, rotateDeg: 18 },
];

// ============================================================================
// SHOT CONTENT COMPONENTS (kept pure so persistent backdrops ALWAYS sit outside
// whips & blur filters — ZERO black-flash frames!)
// ============================================================================

const ShotS00Cover: React.FC = () => (
  <AbsoluteFill>
    <CornerSpotlightBackdrop mode="charcoal" />
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: "33.5%",
        textAlign: "center",
        fontFamily: FONT_QURAN,
        fontWeight: 700,
        fontSize: 162,
        color: MOSQUES_COLORS.ivoryText,
        direction: "rtl",
        lineHeight: 1.15,
        textShadow: "0 10px 36px rgba(0,0,0,0.55)",
      }}
    >
      حقيقة الحوثي
    </div>
    <div
      style={{
        position: "absolute",
        left: "50%",
        top: "45.5%",
        transform: "translateX(-50%)",
        width: "96%",
        display: "flex",
        justifyContent: "center",
      }}
    >
      <FeatheredCutout src={asset("duo_leaders.png")} width="100%" bottomFeatherPct={24} />
    </div>
  </AbsoluteFill>
);

const ShotS01Inner: React.FC<{ frame: number }> = ({ frame }) => {
  const cam = evalCamTrackRelative(frame, CAM_TRACK_S01, 50);

  // Saudi flag pops cleanly above dome (f0058..f0066)
  const flagP = interpolate(frame, [58, 65], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: heavyEaseOut,
  });
  const flagBlur = lerp(10, 0, flagP);

  // Opening mosque subtle drop-in (f0001..f0009)
  const mosqueIn = interpolate(frame, [1, 8], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: heavyEaseOut,
  });

  // Note: subtle ambient heat pulse on lower text glow during impact
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        transformOrigin: "50% 50%",
        transform: cam.css,
      }}
    >
      {/* Arabic RTL narrative line — word-by-word blur-in + glow on الله */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: "38.2%",
          display: "flex",
          justifyContent: "center",
          zIndex: 2,
        }}
      >
        <PerWordBlurText
          fontSize={72}
          fontWeight={700}
          color={MOSQUES_COLORS.ivoryText}
          glowColor="rgba(255,252,231,0.92)"
          glowBlur={26}
          gap={16}
          words={[
            { text: "الحوثي", atFrame: 5, revealFrames: 7, blurFromPx: 14, skewXDeg: -6 },
            { text: "استهدف", atFrame: 15, revealFrames: 7, blurFromPx: 14, skewXDeg: -6 },
            { text: "بيت", atFrame: 26, revealFrames: 6, blurFromPx: 12, skewXDeg: -6 },
            { text: "من", atFrame: 34, revealFrames: 6, blurFromPx: 12, skewXDeg: -6 },
            { text: "بيوت", atFrame: 40, revealFrames: 6, blurFromPx: 12, skewXDeg: -6 },
            {
              text: "الله",
              atFrame: 46,
              revealFrames: 9,
              blurFromPx: 18,
              skewXDeg: 0,
              dropYFromPx: -34,
              glow: true,
              fontSize: 78,
            },
          ]}
        />
      </div>

      {/* Ruined mosque anchored center-bottom (y=46.3%..70% @ f0050) */}
      <div
        style={{
          position: "absolute",
          left: "44%",
          top: "57.2%",
          width: "84%",
          transform: `translate(-50%, -50%) translate3d(0, ${lerp(36, 0, mosqueIn).toFixed(1)}px, 0) scale(${lerp(0.92, 1.0, mosqueIn).toFixed(3)})`,
          opacity: mosqueIn,
          zIndex: 3,
        }}
      >
        <Img
          src={asset("mosque_ruined.png")}
          style={{ width: "100%", height: "auto", display: "block" }}
        />
      </div>

      {/* Saudi flag pops above dome (f0058..f0079) */}
      {flagP > 0.01 && (
        <div
          style={{
            position: "absolute",
            left: "49.5%",
            top: "39.0%",
            width: "39%",
            transform: `translate(-50%, -50%) scale(${lerp(0.55, 1.0, flagP).toFixed(3)})`,
            opacity: flagP,
            filter: flagBlur > 0.35 ? `blur(${flagBlur.toFixed(1)}px)` : undefined,
            boxShadow: "0 14px 40px rgba(0,0,0,0.45)",
            zIndex: 5,
          }}
        >
          <Img
            src={asset("saudi_flag.png")}
            style={{ width: "100%", height: "auto", display: "block" }}
          />
        </div>
      )}

      {/* Missile flies diagonally down-left into dome (f0024..f0048) */}
      <DiagonalPropFlyIn
        src={asset("missile.png")}
        startFrame={24}
        endFrame={48}
        startXPct={104}
        startYPct={31}
        endXPct={66}
        endYPct={47.5}
        widthPx={310}
        assetNaturalAngleDeg={140}
        extraRotateDeg={2}
        motionBlurMax={7}
        style={{ zIndex: 4 }}
      />
    </div>
  );
};

const ShotS02Inner: React.FC<{ frame: number }> = ({ frame }) => {
  // Ref frame = 100 (s=0.5673), so f0081 starts zoomed in 1.76x, pulls back to 1.0x,
  // sweeps RIGHT (+177.6% cum_tx_pct), and explodes to 3.28x at f0128!
  const cam = evalCamTrackRelative(frame, CAM_TRACK_S02, 100);
  // Subtle directional blur proportional to horizontal velocity
  const camPrev = evalCamTrackRelative(Math.max(81, frame - 1), CAM_TRACK_S02, 100);
  const velX = Math.abs(cam.txPx - camPrev.txPx);
  const blurX = frame >= 127 ? 0 : Math.min(18, velX * 0.14);

  return (
    <DirectionalBlurFilter
      filterId="s02_pan_blur"
      blurX={blurX}
      blurY={0}
      style={{ position: "absolute", inset: 0 }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          transformOrigin: "50% 50%",
          transform: cam.css,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: "49.5%",
            transform: "translate(-50%, -50%)",
          }}
        >
          <PerWordBlurText
            fontSize={122}
            fontWeight={700}
            color={MOSQUES_COLORS.ivoryText}
            glowColor="rgba(255,252,231,0.75)"
            glowBlur={16}
            gap={28}
            words={[
              { text: "ولكن", atFrame: 81, revealFrames: 4, blurFromPx: 14, skewXDeg: -4 },
              { text: "هذا", atFrame: 92, revealFrames: 6, blurFromPx: 14, skewXDeg: -4 },
              { text: "مو", atFrame: 102, revealFrames: 5, blurFromPx: 12, skewXDeg: -4 },
              { text: "أول", atFrame: 108, revealFrames: 5, blurFromPx: 12, skewXDeg: -4 },
              { text: "مسجد", atFrame: 112, revealFrames: 6, blurFromPx: 16, skewXDeg: -4 },
            ]}
          />
        </div>
      </div>
    </DirectionalBlurFilter>
  );
};

const ShotS03Inner: React.FC<{ frame: number }> = ({ frame }) => {
  // TRUE per-frame 4.349x Z-dolly from camera_track.json anchored at f0131!
  const cam = evalCamTrackRelative(frame, CAM_TRACK_S03, 131);

  // Subtle calibrated downward horizon drop inside the 4.349x camera so
  // Yemen flag red band matches exact measured y: 44.4%(f131)->41.1%(f150)->61.1%(f190)->75.9%(f248)
  const flagDropPx = interpolate(
    frame,
    [131, 150, 190, 210, 248],
    [0, -4, 34, 48, 56],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.inOut(Easing.quad),
    }
  );

  // Base flag geometry at refFrame f0131 (width ~33% of 1080 = 356px -> fills 100% by f0190!)
  const flagW = 356;
  const flagH = 222;
  const flagTop = 852 + flagDropPx;

  // Mosque skyline erupts behind flag horizon at f0155!
  const mosqueRiseP = interpolate(frame, [154, 165], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: heavyEaseOut,
  });
  const mosqueW = 350;
  const mosqueH = Math.round(mosqueW * (208 / 608)); // exact natural aspect ratio
  const mosqueTop = flagTop - mosqueH + lerp(mosqueH * 0.88, 2, mosqueRiseP);

  // 3 militants erupt behind mosque skyline at f0206!
  const milRiseP = interpolate(frame, [205, 216], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: heavyEaseOut,
  });
  const milW = 264;
  const milH = Math.round(milW * (667 / 525));
  const milTop = flagTop - 196 + lerp(110, 0, milRiseP);

  return (
    <AbsoluteFill>
      {/* Pure #FCFCFC studio white canvas rides cleanly with S03 during T3 whip */}
      <AbsoluteFill style={{ backgroundColor: STUDIO_WHITE }} />

      {/* 4.349x EPIC Z-DOLLY camera group */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          transformOrigin: "50% 50%",
          transform: cam.css,
        }}
      >
        <HorizonStackReveal
          flagWidthPx={flagW}
          flagHeightPx={flagH}
          flagTopPx={flagTop}
          flagCenterXPx={VIDEO_WIDTH / 2}
          midgroundWidthPx={mosqueW}
          midgroundHeightPx={mosqueH}
          midgroundTopPx={mosqueTop}
          midgroundOpacity={mosqueRiseP > 0.01 ? 1 : 0}
          backgroundWidthPx={milW}
          backgroundHeightPx={milH}
          backgroundTopPx={milTop}
          backgroundOpacity={milRiseP > 0.01 ? 1 : 0}
          backgroundLayer={
            <div style={{ position: "relative", width: "100%", height: "100%" }}>
              <Img
                src={asset("militants_3.png")}
                style={{ width: "100%", height: "100%", objectFit: "contain", display: "block" }}
              />
              <PixelateRegionOverlay
                regions={MILITANTS_WEAPON_REGIONS}
                blockSizePx={5}
                opacity={0.1}
              />
            </div>
          }
          midgroundLayer={
            <Img
              src={asset("mosque_skyline.png")}
              style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
            />
          }
          foregroundLayer={<YemenFlagGraphic />}
        />
      </div>

      {/* Caption above militants (appears cleanly at f0217..f0252 in dark #1A1A1A) */}
      {frame >= 216 && (
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: "26.2%",
            display: "flex",
            justifyContent: "center",
            zIndex: 10,
            transform: `translate3d(0, ${interpolate(frame, [216, 252], [18, -14], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            }).toFixed(1)}px, 0)`,
          }}
        >
          <PerWordBlurText
            fontSize={86}
            fontWeight={700}
            color={MOSQUES_COLORS.darkHeading}
            glowBlur={0}
            gap={20}
            style={{ fontFamily: FONT_QURAN }}
            words={[
              { text: "وعشرات", atFrame: 216, revealFrames: 6, blurFromPx: 12, skewXDeg: -4 },
              { text: "الآلاف", atFrame: 224, revealFrames: 6, blurFromPx: 12, skewXDeg: -4 },
              { text: "من", atFrame: 232, revealFrames: 5, blurFromPx: 10, skewXDeg: -4 },
              { text: "القتلى", atFrame: 237, revealFrames: 6, blurFromPx: 12, skewXDeg: -4 },
            ]}
          />
        </div>
      )}
    </AbsoluteFill>
  );
};

const ShotS04Inner: React.FC<{ frame: number }> = ({ frame }) => {
  const cam = evalCamTrackRelative(frame, CAM_TRACK_S04, 290);
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        transformOrigin: "50% 50%",
        transform: cam.css,
      }}
    >
      {/* Caption + Duo share the exact SAME camera transform group (zero drift!) */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "42.7%",
          transform: "translateX(-50%)",
          width: "84%",
          textAlign: "center",
          fontFamily: FONT_AR,
          fontWeight: 700,
          fontSize: 41,
          color: MOSQUES_COLORS.ivoryText,
          direction: "rtl",
          whiteSpace: "nowrap",
          textShadow: "0 4px 18px rgba(0,0,0,0.5)",
        }}
      >
        الحوثي يتبنى عقائد كفرية تجعلهم خارج ملة الإسلام
      </div>
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "46.8%",
          transform: "translateX(-50%)",
          width: "96%",
        }}
      >
        <FeatheredCutout src={asset("duo_leaders.png")} width="100%" bottomFeatherPct={24} />
      </div>
    </div>
  );
};

const ShotS05Inner: React.FC<{ frame: number }> = ({ frame }) => {
  const cam = evalCamTrackRelative(frame, CAM_TRACK_S05, 385);
  // Crisp settle blur right after T4 white card flash (f0369..f0373)
  const settleBlur = interpolate(frame, [369, 373], [7, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        transformOrigin: "50% 50%",
        transform: cam.css,
        filter: settleBlur > 0.3 ? `blur(${settleBlur.toFixed(1)}px)` : undefined,
      }}
    >
      <DocumentHighlightCard
        heading="كقولهم بخلق القرآن"
        headingTopPct={21.2}
        headingFontSize={80}
        headingFontFamily={FONT_QURAN}
        docSrc={asset("doc_s05.png")}
        cardTopPct={29.4}
        cardWidthPct={52.8}
        markers={[
          { xPct: 45, yPct: 33.4, wPct: 30.2, hPct: 3.3, atFrame: 374, durationFrames: 9, opacity: 0.38 },
          { xPct: 32, yPct: 74.5, wPct: 17.0, hPct: 3.2, atFrame: 382, durationFrames: 8, opacity: 0.35 },
        ]}
      />
    </div>
  );
};

const ShotS06Inner: React.FC<{ frame: number }> = ({ frame }) => {
  const cam = evalCamTrackRelative(frame, CAM_TRACK_S06, 430);
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        transformOrigin: "50% 50%",
        transform: cam.css,
      }}
    >
      <DocumentHighlightCard
        heading="وإنكار صفات الله"
        headingTopPct={21.0}
        headingFontSize={86}
        headingFontFamily={FONT_QURAN}
        docSrc={asset("doc_s06.png")}
        cardTopPct={28.5}
        cardWidthPct={54.4}
        boxes={[
          { xPct: 0.5, yPct: 32.3, wPct: 33.2, hPct: 3.4, color: MOSQUES_COLORS.docHighlightYellow, atFrame: 423, durationFrames: 6 },
          { xPct: 57.5, yPct: 41.2, wPct: 26.2, hPct: 3.6, color: MOSQUES_COLORS.docHighlightYellow, atFrame: 426, durationFrames: 6 },
          { xPct: 50.4, yPct: 56.8, wPct: 16.5, hPct: 6.2, color: MOSQUES_COLORS.docHighlightCrimson, atFrame: 429, durationFrames: 6 },
          { xPct: 0.4, yPct: 57.8, wPct: 26.6, hPct: 8.6, color: MOSQUES_COLORS.docHighlightCrimson, atFrame: 432, durationFrames: 6 },
          { xPct: 30.8, yPct: 61.4, wPct: 10.8, hPct: 4.1, color: MOSQUES_COLORS.docHighlightCrimson, atFrame: 434, durationFrames: 6 },
        ]}
      />
    </div>
  );
};

const ShotS07Inner: React.FC<{ frame: number }> = ({ frame }) => {
  const cam = evalCamTrackRelative(frame, CAM_TRACK_S07, 470);
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        transformOrigin: "50% 50%",
        transform: cam.css,
      }}
    >
      <PortraitQuoteSwapCard
        heading="وإنكار عذاب القبر"
        headingTopPct={15.2}
        bgDocSrc={asset("doc_s06.png")}
        portraitSrc={asset("portrait_s07.png")}
        nameTitle="الشهيد القائد"
        nameLine="السيد حسين بدر الدين الحوثي"
        quote1="القرآن ينكر عذاب القبر، والقول به يهدف إلى شدّ الناس إلى عبادات، وإبعادهم عن عبادات لا يريد الظلمة أن ينطلق الناس فيها كالجهاد والأمر بالمعروف .."
        quote2="الشفاعة لأهل الكبائر والخروج من النار أفكار مغلوطة تحولت إلى عقائد تساعد على الجريمة والرذيلة!!"
        navyBannerColor="#0D1831"
        swapStartFrame={503}
        swapEndFrame={506}
      />
    </div>
  );
};

const ShotS08Inner: React.FC<{ frame: number }> = ({ frame }) => {
  const cam = evalCamTrackRelative(frame, CAM_TRACK_S08, 555);
  // T7 hard cut lands slightly zoomed + quick 3f deblur settle
  const landBlur = interpolate(frame, [538, 542], [6.5, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        transformOrigin: "50% 50%",
        transform: cam.css,
        filter: landBlur > 0.3 ? `blur(${landBlur.toFixed(1)}px)` : undefined,
      }}
    >
      <DocumentHighlightCard
        heading="ويسيئون للصحابة"
        headingTopPct={18.2}
        headingFontSize={88}
        headingFontFamily={FONT_QURAN}
        docSrc={asset("doc_s08.png")}
        cardTopPct={25.8}
        cardWidthPct={60.7}
        markers={[
          { xPct: 2.2, yPct: 55.4, wPct: 43.8, hPct: 3.1, atFrame: 540, durationFrames: 8, opacity: 0.42 },
          { xPct: 48.8, yPct: 57.6, wPct: 50.6, hPct: 3.9, atFrame: 545, durationFrames: 8, opacity: 0.42 },
          { xPct: 2.2, yPct: 63.3, wPct: 97.2, hPct: 5.5, atFrame: 550, durationFrames: 9, opacity: 0.42 },
        ]}
      />
    </div>
  );
};

const ShotS09Inner: React.FC<{ frame: number }> = ({ frame }) => {
  const cam = evalCamTrackRelative(frame, CAM_TRACK_S09, 600);
  // Subtle glow breathe so window motion energy stays vibrantly alive
  const glowPulse = 0.85 + Math.sin((frame - 583) * 0.24) * 0.12;
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        transformOrigin: "50% 50%",
        transform: cam.css,
      }}
    >
      {/* Centered Yemen flag with color-matched dual-band outer halo (~50px @1080w) */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "40.0%",
          width: "33.7%",
          height: "12.6%",
          transform: "translateX(-50%)",
        }}
      >
        <SelfGlowWrapper
          selfGlowBlurPx={SELF_GLOW_BLUR_PX}
          glowOpacity={glowPulse}
          glowScale={1.08}
          style={{ width: "100%", height: "100%" }}
        >
          <div
            style={{
              width: "100%",
              height: "100%",
              boxShadow: "0 12px 32px rgba(0,0,0,0.4)",
            }}
          >
            <YemenFlagGraphic />
          </div>
        </SelfGlowWrapper>
      </div>

      {/* Prayer caption below glowing flag */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: "56.0%",
          textAlign: "center",
          fontFamily: FONT_QURAN,
          fontWeight: 700,
          fontSize: 78,
          color: MOSQUES_COLORS.ivoryText,
          direction: "rtl",
          whiteSpace: "nowrap",
          textShadow: "0 6px 26px rgba(0,0,0,0.52)",
        }}
      >
        فنسأل الله أن يحفظ أهل اليمن
      </div>
    </div>
  );
};

const ShotS10Inner: React.FC<{ frame: number }> = ({ frame }) => {
  const cam = evalCamTrackRelative(frame, CAM_TRACK_S10, 660);
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        transformOrigin: "50% 50%",
        transform: cam.css,
      }}
    >
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: "26.4%",
          textAlign: "center",
          fontFamily: FONT_QURAN,
          fontWeight: 700,
          fontSize: 76,
          color: MOSQUES_COLORS.ivoryText,
          direction: "rtl",
          whiteSpace: "nowrap",
          textShadow: "0 6px 26px rgba(0,0,0,0.55)",
        }}
      >
        ويخلصهم من هذا التنظيم المجرم
      </div>

      {/* Full-body 3 standing militants + parent-locked weapon pixelation */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "33.5%",
          width: "92%",
          transform: "translateX(-50%)",
        }}
      >
        <div style={{ position: "relative", width: "100%" }}>
          <Img
            src={asset("militants_3.png")}
            style={{ width: "100%", height: "auto", display: "block" }}
          />
          <PixelateRegionOverlay
            regions={MILITANTS_WEAPON_REGIONS}
            blockSizePx={16}
            opacity={0.1}
          />
        </div>
      </div>
    </div>
  );
};

const ShotS11Inner: React.FC<{ frame: number }> = ({ frame }) => {
  const cam = evalCamTrackRelative(frame, CAM_TRACK_S11, 735);
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        transformOrigin: "50% 50%",
        transform: cam.css,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: "43.6%",
          textAlign: "center",
          fontFamily: FONT_QURAN,
          fontWeight: 700,
          fontSize: 122,
          color: MOSQUES_COLORS.ivoryText,
          direction: "rtl",
          whiteSpace: "nowrap",
          textShadow: "0 8px 34px rgba(0,0,0,0.62)",
        }}
      >
        واللهُ المستعان
      </div>
    </div>
  );
};

// ============================================================================
// MAIN COMPOSITION: BenchFaresMosques (1080x1920 @ 30fps, 766 exact frames)
// ============================================================================
export const BenchFaresMosques: React.FC = () => {
  const frame = useCurrentFrame();

  // Persistent backdrop selection OUTSIDE all whips & blurs -> ZERO black flashes!
  const isCrimsonBg = frame >= 1 && frame <= 130;
  const isWhiteBg = frame >= 131 && frame <= 252;
  const isOutroBg = frame >= 713;

  // Dynamic hot crimson glow pulse between S01 and S02
  const crimsonGlow =
    frame <= 79
      ? interpolate(frame, [1, 50, 79], [0.78, 1.0, 0.92], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : interpolate(frame, [81, 100, 130], [0.85, 1.0, 0.95], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });

  return (
    <AbsoluteFill style={{ backgroundColor: "#141414", overflow: "hidden" }}>
      {/* Reference audio locked 1:1 to timeline */}
      <Audio src={staticFile("audio/bench_fares_mosques.wav")} />

      {/* ================================================================
          PERSISTENT STUDIO BACKDROPS (Strictly behind whips & blur FX!)
          ================================================================ */}
      {isCrimsonBg && (
        <CornerSpotlightBackdrop mode="crimsonStudio" hotGlow={crimsonGlow} />
      )}
      {isWhiteBg && <AbsoluteFill style={{ backgroundColor: STUDIO_WHITE }} />}
      {!isCrimsonBg && !isWhiteBg && frame >= 1 && (
        <CornerSpotlightBackdrop mode="charcoal" outro={isOutroBg} />
      )}

      {/* ================================================================
          S00: Cover / Thumbnail Frame (f0000)
          ================================================================ */}
      {frame === 0 && <ShotS00Cover />}

      {/* ================================================================
          S01 + T1 Radial Zoom-Through Out (f0001..f0080)
          ================================================================ */}
      {frame >= 1 && frame <= 80 && (
        <RadialZoomThroughCut
          mode="out"
          startFrame={78}
          endFrame={80}
          maxScale={2.2}
          maxBlurPx={16}
          echoCount={4}
        >
          <ShotS01Inner frame={frame} />
        </RadialZoomThroughCut>
      )}

      {/* ================================================================
          S02 + T1 In (f0081..f0082) + T2 Explosive Zoom-Through Out (f0127..f0130)
          ================================================================ */}
      {frame >= 81 && frame <= 130 && (
        <RadialZoomThroughCut
          mode={frame <= 82 ? "in" : "out"}
          startFrame={frame <= 82 ? 81 : 126}
          endFrame={frame <= 82 ? 82 : 130}
          maxScale={3.1}
          maxBlurPx={22}
          echoCount={5}
        >
          <ShotS02Inner frame={frame} />
        </RadialZoomThroughCut>
      )}

      {/* ================================================================
          S03 + T2 Deblur Settle (f0131..f0132) + T3 Vertical Whip UP Out (f0253..f0277)
          ================================================================ */}
      {frame >= 131 && frame <= 277 && (
        <AxisWhipSwap
          id="t3_s03_out"
          startFrame={253}
          endFrame={277}
          direction="up"
          mode="out"
          distance={VIDEO_HEIGHT + 80}
          easing={whipExp}
          blurMultiplier={0.28}
          maxBlur={42}
        >
          <RadialZoomThroughCut
            mode="in"
            startFrame={131}
            endFrame={133}
            maxScale={1.25}
            maxBlurPx={12}
            echoCount={3}
          >
            <ShotS03Inner frame={frame} />
          </RadialZoomThroughCut>
        </AxisWhipSwap>
      )}

      {/* ================================================================
          S04: T3 Vertical Whip UP In (f0253..f0277) -> Hold (f0278..f0366) -> T4 Out (f0367..f0369)
          ================================================================ */}
      {frame >= 253 && frame <= 369 && (
        <AxisWhipSwap
          id="t3_s04_in"
          startFrame={253}
          endFrame={277}
          direction="up"
          mode="in"
          distance={VIDEO_HEIGHT + 80}
          easing={whipExp}
          blurMultiplier={0.28}
          maxBlur={42}
        >
          <AxisWhipSwap
            id="t4_s04_out"
            startFrame={366}
            endFrame={369}
            direction="right"
            mode="out"
            distance={260}
            easing={Easing.in(Easing.cubic)}
            blurMultiplier={0.25}
            maxBlur={24}
          >
            <ShotS04Inner frame={frame} />
          </AxisWhipSwap>
        </AxisWhipSwap>
      )}

      {/* ================================================================
          S05: T4 White-Card Flash In (f0368..f0369) -> Hold (f0370..f0402) -> T5 Whip RIGHT Out (f0403..f0418)
          ================================================================ */}
      {frame >= 369 && frame <= 418 && (
        <AxisWhipSwap
          id="t5_s05_out"
          startFrame={403}
          endFrame={418}
          direction="right"
          mode="out"
          distance={VIDEO_WIDTH + 160}
          easing={whipExp}
          blurMultiplier={0.3}
          maxBlur={42}
        >
          <ShotS05Inner frame={frame} />
        </AxisWhipSwap>
      )}

      {/* Signature T4 1f solid white placeholder card wipe at EXACT f0368! */}
      <WhiteCardFlashWipe
        flashFrame={368}
        durationFrames={2}
        leftPct={17.5}
        topPct={24.5}
        widthPct={64.5}
        heightPct={50.5}
      />

      {/* ================================================================
          S06: T5 Whip RIGHT In (f0403..f0418) -> Hold (f0419..f0446) -> T6 Hard Cut
          ================================================================ */}
      {frame >= 403 && frame <= 446 && (
        <AxisWhipSwap
          id="t5_s06_in"
          startFrame={403}
          endFrame={418}
          direction="right"
          mode="in"
          distance={VIDEO_WIDTH + 160}
          easing={whipExp}
          blurMultiplier={0.3}
          maxBlur={42}
        >
          <ShotS06Inner frame={frame} />
        </AxisWhipSwap>
      )}

      {/* ================================================================
          S07a+b: Portrait Quote Card w/ Mid-Shot Color->B&W Swap (f0447..f0537)
          ================================================================ */}
      {frame >= 447 && frame <= 537 && <ShotS07Inner frame={frame} />}

      {/* ================================================================
          S08: T7 Hard Cut -> Hold (f0538..f0569) -> T8 Vertical Whip UP Out (f0570..f0582)
          ================================================================ */}
      {frame >= 538 && frame <= 582 && (
        <AxisWhipSwap
          id="t8_s08_out"
          startFrame={570}
          endFrame={582}
          direction="up"
          mode="out"
          distance={VIDEO_HEIGHT * 0.9}
          easing={whipExp}
          blurMultiplier={0.28}
          maxBlur={40}
        >
          <ShotS08Inner frame={frame} />
        </AxisWhipSwap>
      )}

      {/* ================================================================
          S09: T8 Vertical Whip UP In (f0570..f0582) -> Hold (f0583..f0623) -> T9 Whip LEFT Out (f0624..f0636)
          ================================================================ */}
      {frame >= 570 && frame <= 636 && (
        <AxisWhipSwap
          id="t8_s09_in"
          startFrame={570}
          endFrame={582}
          direction="up"
          mode="in"
          distance={VIDEO_HEIGHT * 0.9}
          easing={whipExp}
          blurMultiplier={0.28}
          maxBlur={40}
        >
          <AxisWhipSwap
            id="t9_s09_out"
            startFrame={624}
            endFrame={636}
            direction="left"
            mode="out"
            distance={VIDEO_WIDTH + 160}
            easing={whipExp}
            blurMultiplier={0.3}
            maxBlur={42}
          >
            <ShotS09Inner frame={frame} />
          </AxisWhipSwap>
        </AxisWhipSwap>
      )}

      {/* ================================================================
          S10: T9 Whip LEFT In (f0624..f0636) -> Hold (f0637..f0712) -> T10 Whip LEFT Out (f0713..f0723)
          ================================================================ */}
      {frame >= 624 && frame <= 723 && (
        <AxisWhipSwap
          id="t9_s10_in"
          startFrame={624}
          endFrame={636}
          direction="left"
          mode="in"
          distance={VIDEO_WIDTH + 160}
          easing={whipExp}
          blurMultiplier={0.3}
          maxBlur={42}
        >
          <AxisWhipSwap
            id="t10_s10_out"
            startFrame={713}
            endFrame={723}
            direction="left"
            mode="out"
            distance={VIDEO_WIDTH + 160}
            easing={whipExp}
            blurMultiplier={0.3}
            maxBlur={42}
          >
            <ShotS10Inner frame={frame} />
          </AxisWhipSwap>
        </AxisWhipSwap>
      )}

      {/* ================================================================
          S11: T10 Whip LEFT In (f0713..f0723) -> Landing (f0724..f0765)
          ================================================================ */}
      {frame >= 713 && (
        <AxisWhipSwap
          id="t10_s11_in"
          startFrame={713}
          endFrame={723}
          direction="left"
          mode="in"
          distance={VIDEO_WIDTH + 160}
          easing={whipExp}
          blurMultiplier={0.3}
          maxBlur={42}
        >
          <ShotS11Inner frame={frame} />
        </AxisWhipSwap>
      )}

      {/* Exact 20f (0.667s) Linear Fade-to-Black Outro: f0741 -> f0761, hold black f0761..f0765 */}
      <FadeToBlack
        startFrame={741}
        endFrame={741 + FADE_TO_BLACK_MOSQUES_FRAMES}
      />
    </AbsoluteFill>
  );
};
