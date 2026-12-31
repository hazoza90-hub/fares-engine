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
  CameraImpulseBumps,
  CameraZoom,
  CharacterPoseSwap,
  CornerSpotlightBackdrop,
  DirectionalBlurFilter,
  evalCamTrackRelative,
  FadeToBlack,
  FONT_AR,
  heavyEaseOut,
  lerp,
  PerWordBlurText,
  PixelMosaicWipe,
  PixelSlitPortalReveal,
  RackFocusBackdrop,
  resolveCharacterShadow,
  SLAM_DRAMATIC,
  STUDIO_WHITE,
  ThoughtBubblePop,
  VerticalCollapseWipe,
  VIDEO_HEIGHT,
  VIDEO_WIDTH,
  whipExp,
  ZoomLanding,
} from "../engine";
import {
  CommentBubbleCard,
  ExclamationBloom,
  FramedMediaCardExpand,
  GlowPillMorph,
  PixelShatterOverlay,
  RadialAccusationRig,
} from "./primitives/BenchmarkExtras";
import {
  CAM_TRACK_S01_S02,
  CAM_TRACK_S03C,
  CAM_TRACK_S05,
  CAM_TRACK_S09,
  CAM_TRACK_S10A,
  CAM_TRACK_S10B,
  CAM_TRACK_S11,
  CAM_TRACK_T14B_S12,
} from "./benchFaresNiqabPrimitives";

export const BENCH_FARES_NIQAB_DURATION_FRAMES = 1024;
export const BENCH_FARES_NIQAB_FPS = 30;

const ASSET_BASE = "assets/bench_fares_niqab";
const asset = (name: string) => staticFile(`${ASSET_BASE}/${name}`);

// Piecewise linear/eased keyframe evaluator for exact measured pass4 tracks
function evalTrack(
  frame: number,
  keys: Array<[number, number]>,
  ease: (t: number) => number = Easing.inOut(Easing.quad)
): number {
  if (frame <= keys[0][0]) return keys[0][1];
  for (let i = 0; i < keys.length - 1; i++) {
    const [f0, v0] = keys[i];
    const [f1, v1] = keys[i + 1];
    if (frame <= f1) {
      const p = interpolate(frame, [f0, f1], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
        easing: ease,
      });
      return lerp(v0, v1, p);
    }
  }
  return keys[keys.length - 1][1];
}

// Helper to pick nearest even-numbered extracted phone frame
function phoneS06Src(frame: number): string {
  const clamped = Math.max(338, Math.min(380, frame));
  const even = Math.round(clamped / 2) * 2;
  return asset(`phone/s06_${String(even).padStart(4, "0")}.jpg`);
}

function phoneS07Src(frame: number): string {
  const clamped = Math.max(382, Math.min(498, frame));
  const even = Math.round(clamped / 2) * 2;
  return asset(`phone/s07_${String(even).padStart(4, "0")}.jpg`);
}

// Convert percentage coordinates (from FORENSIC_SPEC.md) to 1080x1920 px
const px = (pct: number) => (pct / 100) * VIDEO_WIDTH;
const py = (pct: number) => (pct / 100) * VIDEO_HEIGHT;

// Reusable S03c cross-constellation content (used in S03c AND blurred behind S04!)
const CommentConstellation: React.FC<{
  womanCx: number;
  womanCy: number;
  womanH: number;
  showExclamations: number;
  scale?: number;
}> = ({ womanCx, womanCy, womanH, showExclamations, scale = 1 }) => {
  return (
    <AbsoluteFill
      style={{
        transform: `scale(${scale.toFixed(4)})`,
        transformOrigin: "50% 56%",
      }}
    >
      {/* Top Comment #3 (2Hmo21d) */}
      <CommentBubbleCard
        avatarSrc={asset("avatar_3.png")}
        username="2Hmo21d"
        textAr="النقاب مكبرك"
        x={px(52)}
        y={py(38.0)}
        width={690}
      />
      {/* Left Comment #1 (41me122) */}
      <CommentBubbleCard
        avatarSrc={asset("avatar_1.png")}
        username="41me122"
        textAr="انتي كيف راح تتزوجي؟"
        x={px(-9)}
        y={py(62.2)}
        width={660}
      />
      {/* Right Comment #2 (mae311 verified) */}
      <CommentBubbleCard
        avatarSrc={asset("avatar_2.png")}
        username="mae311"
        verified
        textAr="لساتك صغيرة"
        x={px(101)}
        y={py(62.2)}
        width={640}
      />

      {/* Glowing Exclamation Badges above woman's head */}
      <ExclamationBloom
        count={showExclamations}
        x={womanCx}
        y={womanCy - womanH * 0.54}
        size={104}
      />

      {/* Woman Pose A centered under #3 */}
      <CharacterPoseSwap
        poseASrc={asset("woman_pose_a.png")}
        poseBSrc={asset("woman_pose_b.png")}
        pose="A"
        cx={womanCx}
        cy={womanCy}
        heightPx={womanH}
        shadowMode="directional"
      />
    </AbsoluteFill>
  );
};

// ============================================================================
// SHOT S00: 1-Frame Thumbnail Cover (f0000)
// ============================================================================
const ShotS00Cover: React.FC = () => (
  <AbsoluteFill>
    <CornerSpotlightBackdrop mode="blue" />
    <Img
      src={asset("bustup_avatar.png")}
      style={{
        position: "absolute",
        left: px(51.2),
        top: py(46.2),
        height: py(25.8),
        width: "auto",
        transform: "translate(-50%, -50%)",
        filter: resolveCharacterShadow("directional"),
      }}
    />
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: py(63.2),
        transform: "translateY(-50%)",
        textAlign: "center",
        fontFamily: FONT_AR,
        fontWeight: 700,
        fontSize: 108,
        color: "#FFFFFF",
        direction: "rtl",
        textShadow: "0 6px 24px rgba(0,25,75,0.45)",
      }}
    >
      النقاب يمنع الرزق؟
    </div>
  </AbsoluteFill>
);

// ============================================================================
// SHOTS S01 + S02: TRUE 2.31x Per-Frame Camera Track + Parent-Locked Bubble
// Exact frames: f0001..f0113 (driven directly by CAM_TRACK_S01_S02 from f0001!)
// ============================================================================
const ShotsS01S02: React.FC = () => {
  const frame = useCurrentFrame();

  // Exact per-frame similarity camera track (s: 1.000 -> 2.312x, whip left -28.4% @ f0066-68!)
  const cam = evalCamTrackRelative(Math.min(frame, 104), CAM_TRACK_S01_S02, 1);

  // Anchor coordinates in TRUE f0001 world space (unclipped!).
  // Projected at f0060 (s=2.304, tx=+16.80%, ty=+16.62%):
  //   woman y0=48.7%, y1=106.1% (cropped mid-calf!), eye cx=66.3%
  //   bubble cx=41.2%, cy=39.7%, w=46.9%, h=19.9%
  const womanCx0 = px(51.56);
  const womanCy0 = py(54.68);
  const womanH0 = py(24.91);

  const cloudW0 = px(20.4);
  const cloudH0 = py(8.64);
  const bubbleRelX0 = -px(12.66); // world x=38.9% -> screen x=41.2% @ f0060
  const bubbleRelY0 = -py(16.38); // world y=38.3% -> screen y=39.7% @ f0060
  const midHeightY0 = womanCy0 + bubbleRelY0;

  // Text Line 1 ("أي امرأة انتقبت"): crisp after rapid 5f settle, blurs out at f0062..67
  const line1Op = interpolate(frame, [62, 67], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const line1Blur = interpolate(frame, [62, 67], [0, 12], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Both text lines sit directly to the RIGHT of the bubble in f0001 world space!
  // Because the entire world scales 2.31x and whips -28.4% left at f0066-68,
  // Line 2 sits cleanly beside the bubble across f0068..f0104 (bubble left edge clips off-screen!).
  const textX0 = womanCx0 + bubbleRelX0 + cloudW0 * 0.5 + px(1.2);

  return (
    <AxisWhipSwap
      id="t03a_out"
      startFrame={104}
      endFrame={113}
      direction="left"
      mode="out"
      distance={1180}
      easing={whipExp}
      blurMultiplier={0.28}
      maxBlur={42}
    >
      {/* TRUE per-frame similarity camera world (NO backdrop inside AxisWhipSwap!) */}
      <AbsoluteFill
        style={{
          transform: cam.css,
          transformOrigin: "50% 50%",
        }}
      >
        {/* Text Line 1: أي امرأة انتقبت */}
        {line1Op > 0.01 && (
          <div
            style={{
              position: "absolute",
              left: textX0,
              top: midHeightY0,
              transform: "translateY(-50%)",
              opacity: line1Op,
              filter: line1Blur > 0.3 ? `blur(${line1Blur.toFixed(1)}px)` : undefined,
            }}
          >
            <PerWordBlurText
              fontSize={31}
              gap={6}
              words={[
                { text: "أي", atFrame: 6, revealFrames: 5, blurFromPx: 5, skewXDeg: -6, slideXFromPx: -9 },
                { text: "امرأة", atFrame: 12, revealFrames: 5, blurFromPx: 5, skewXDeg: -6, slideXFromPx: -9 },
                { text: "انتقبت", atFrame: 20, revealFrames: 5, blurFromPx: 5, skewXDeg: -6, slideXFromPx: -9 },
              ]}
            />
          </div>
        )}

        {/* Text Line 2: مر عليها هذا الكلام (f0064+) — exact same mid-height right of bubble */}
        {frame >= 64 && (
          <div
            style={{
              position: "absolute",
              left: textX0,
              top: midHeightY0,
              transform: "translateY(-50%)",
              display: "flex",
              justifyContent: "flex-start",
            }}
          >
            <PerWordBlurText
              fontSize={29}
              gap={6}
              words={[
                { text: "مر", atFrame: 64, revealFrames: 5, blurFromPx: 6, skewXDeg: -5 },
                { text: "عليها", atFrame: 68, revealFrames: 5, blurFromPx: 6, skewXDeg: -5 },
                { text: "هذا", atFrame: 73, revealFrames: 5, blurFromPx: 6, skewXDeg: -5 },
                { text: "الكلام", atFrame: 78, revealFrames: 5, blurFromPx: 6, skewXDeg: -5 },
              ]}
            />
          </div>
        )}

        {/* PARENT-CHILD LOCKED UNIT: Woman + Thought Bubble + Pixel Shatter move as ONE! */}
        <div
          style={{
            position: "absolute",
            left: womanCx0,
            top: womanCy0,
            width: 0,
            height: 0,
            pointerEvents: "none",
          }}
        >
          <ThoughtBubblePop
            dot1Frame={32}
            dot2Frame={34}
            cloudFrame={36}
            iconSrc={asset("mini_niqab.png")}
            x={bubbleRelX0}
            y={bubbleRelY0}
            cloudWidth={cloudW0}
            cloudHeight={cloudH0}
            hideAtFrame={106}
          />

          <PixelShatterOverlay
            startFrame={102}
            endFrame={108}
            x={bubbleRelX0 - cloudW0 * 0.55}
            y={bubbleRelY0 - cloudH0 * 0.55}
            width={cloudW0 * 1.15}
            height={cloudH0 * 1.25}
            tileSize={12}
            colors={["#037AFA", "#4EA4FF", "#FFFFFF", "#0251A8"]}
          />

          {/* Woman Pose A (Upright, looking UP-LEFT toward her thought bubble) */}
          <CharacterPoseSwap
            poseASrc={asset("woman_pose_a.png")}
            poseBSrc={asset("woman_pose_b.png")}
            pose="A"
            flipX={false}
            cx={0}
            cy={0}
            heightPx={womanH0}
            shadowMode="directional"
          />
        </div>
      </AbsoluteFill>
    </AxisWhipSwap>
  );
};

// ============================================================================
// SHOTS S03a / S03b / S03c + T04 RACK FOCUS (f0105..f0211)
// Connected 2D world comment sequence + Pose B swap + 0.73x pull-back + blink
// ============================================================================
const ShotsS03: React.FC = () => {
  const frame = useCurrentFrame();

  // S03a: f0105..f0142 (Comment #1 left, Pose B bowed facing LEFT, 1!)
  if (frame < 142) {
    const cx = evalTrack(frame, [
      [105, 63.2],
      [114, 78.5],
      [130, 81.5],
      [142, 75.6],
    ]);
    const h = evalTrack(frame, [
      [105, 53.0],
      [126, 58.8],
      [142, 60.8],
    ]);
    const c1Scale = evalTrack(frame, [
      [105, 0.94],
      [142, 1.06],
    ]);
    const c1X = evalTrack(frame, [
      [105, 36.5],
      [142, 31.5],
    ]);
    return (
      <AxisWhipSwap
        id="t03a_in"
        startFrame={105}
        endFrame={113}
        direction="left"
        mode="in"
        distance={1180}
        easing={whipExp}
        blurMultiplier={0.28}
        maxBlur={42}
      >
        {/* Backdrop lives OUTSIDE AxisWhipSwap in root BenchFaresNiqab (ZERO black flash!) */}
        <CommentBubbleCard
          avatarSrc={asset("avatar_1.png")}
          username="41me122"
          textAr="انتي كيف راح تتزوجي؟"
          x={px(c1X)}
          y={py(45.6)}
          width={685}
          scale={c1Scale}
        />
        <ExclamationBloom
          count={1}
          x={px(cx)}
          y={py(71 - h * 0.56)}
          size={112}
          appearFrame={108}
        />
        {/* Pose B (bowed head, facing LEFT toward Comment #1!) */}
        <CharacterPoseSwap
          poseASrc={asset("woman_pose_a.png")}
          poseBSrc={asset("woman_pose_b.png")}
          pose="B"
          flipX={false}
          cx={px(cx)}
          cy={py(71.5)}
          heightPx={py(h)}
          shadowMode="directional"
        />
      </AxisWhipSwap>
    );
  }

  // S03b: f0142..f0172 (Whip-pan left, Comment #2 right, Pose B MIRRORED facing RIGHT, 2!)
  if (frame < 172) {
    const cx = evalTrack(frame, [
      [142, 75.7],
      [150, 32.5],
      [162, 29.8],
      [172, 32.4],
    ], whipExp);
    const h = evalTrack(frame, [
      [142, 60.8],
      [155, 58.0],
      [172, 55.5],
    ]);
    const panShift = evalTrack(frame, [
      [142, 0],
      [150, 1],
    ], whipExp);
    const c2Scale = evalTrack(frame, [
      [142, 0.96],
      [172, 1.07],
    ]);
    const blurVel =
      frame >= 142 && frame <= 151
        ? interpolate(frame, [142, 145, 151], [0, 36, 0], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          })
        : 0;

    return (
      <DirectionalBlurFilter filterId="t03b_blur" blurX={blurVel} blurY={0}>
        {/* Backdrop lives OUTSIDE DirectionalBlurFilter in root BenchFaresNiqab (kills f0143-150 black!) */}
        {/* Outgoing Comment #1 swept off left edge */}
        {panShift < 0.99 && (
          <CommentBubbleCard
            avatarSrc={asset("avatar_1.png")}
            username="41me122"
            textAr="انتي كيف راح تتزوجي؟"
            x={lerp(px(34.5), -px(38), panShift)}
            y={py(45.6)}
            width={685}
          />
        )}
        {/* Incoming Comment #2 right */}
        <CommentBubbleCard
          avatarSrc={asset("avatar_2.png")}
          username="mae311"
          verified
          textAr="لساتك صغيرة"
          x={lerp(px(122), px(72.5), panShift)}
          y={py(46.2)}
          width={640}
          scale={c2Scale}
        />
        <ExclamationBloom
          count={2}
          x={px(cx)}
          y={py(71 - h * 0.56)}
          size={108}
        />
        {/* Fix #2a: Pose B MIRRORED horizontally (flipX=true) -> looking RIGHT at Comment #2! */}
        <CharacterPoseSwap
          poseASrc={asset("woman_pose_a.png")}
          poseBSrc={asset("woman_pose_b.png")}
          pose="B"
          flipX={true}
          cx={px(cx)}
          cy={py(71.5)}
          heightPx={py(h)}
          shadowMode="directional"
        />
      </DirectionalBlurFilter>
    );
  }

  // S03c + T04: f0172..f0211 (TRUE per-frame pull-back 1.000 -> 0.681x from CAM_TRACK_S03C!)
  const camS03c = evalCamTrackRelative(frame, CAM_TRACK_S03C, 185);
  const whipYBlur =
    frame >= 172 && frame <= 180
      ? interpolate(frame, [172, 174, 180], [0, 34, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 0;

  return (
    <RackFocusBackdrop
      blurStartFrame={203}
      blurEndFrame={210}
      maxBlurPx={24}
      blinkFrame={211}
      blinkOpacity={0.58}
    >
      <DirectionalBlurFilter
        filterId="t03c_blur"
        blurX={0}
        blurY={whipYBlur}
        style={{
          position: "absolute",
          inset: 0,
          transform: camS03c.css,
          transformOrigin: "50% 50%",
        }}
      >
        {/* Backdrop lives OUTSIDE DirectionalBlurFilter in root BenchFaresNiqab (kills f0172-174 black!) */}
        <CommentConstellation
          womanCx={px(50.4)}
          womanCy={py(86.0)}
          womanH={py(54.5)}
          showExclamations={3}
          scale={1.0}
        />
      </DirectionalBlurFilter>
    </RackFocusBackdrop>
  );
};

// ============================================================================
// SHOT S04: Sharp Mini-Niqab 2.88x -> 1.00x Slam over Blurred Bokeh (f0212..f0293)
// ============================================================================
const ShotS04RackFocus: React.FC = () => {
  const frame = useCurrentFrame();

  // Gentle living float-grow after 8f slam landing (h: 18.3% -> 30.0%)
  const floatGrow = evalTrack(
    frame,
    [
      [220, 1.0],
      [255, 1.28],
      [288, 1.66],
    ],
    Easing.inOut(Easing.quad)
  );
  const floatY = evalTrack(
    frame,
    [
      [220, 0],
      [288, 42],
    ],
    Easing.inOut(Easing.sin)
  );
  const bokehScale = evalTrack(
    frame,
    [
      [212, 1.04],
      [288, 1.22],
    ],
    Easing.inOut(Easing.quad)
  );

  return (
    <AbsoluteFill>
      {/* Heavily blurred cross-shaped comment constellation (living bokeh drift!) */}
      <AbsoluteFill
        style={{
          filter: "blur(24px)",
          transform: `scale(${bokehScale.toFixed(4)}) translateY(${evalTrack(frame, [[212, 0], [288, -28]]).toFixed(1)}px)`,
        }}
      >
        <CornerSpotlightBackdrop mode="blue" />
        <CommentConstellation
          womanCx={px(50.4)}
          womanCy={py(79.5)}
          womanH={py(41.3)}
          showExclamations={3}
          scale={0.98}
        />
      </AbsoluteFill>

      {/* Text: أصبحت تصد عن الرزق */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: py(38.1),
          transform: "translateY(-50%)",
          display: "flex",
          justifyContent: "center",
        }}
      >
        <PerWordBlurText
          fontSize={86}
          gap={20}
          words={[
            { text: "أصبحت", atFrame: 232, revealFrames: 6, blurFromPx: 18, skewXDeg: -4 },
            { text: "تصد", atFrame: 254, revealFrames: 6, blurFromPx: 18, skewXDeg: -4 },
            { text: "عن", atFrame: 264, revealFrames: 5, blurFromPx: 18, skewXDeg: -4 },
            { text: "الرزق", atFrame: 269, revealFrames: 6, blurFromPx: 18, skewXDeg: -4 },
          ]}
        />
      </div>

      {/* Sharp foreground mini-niqab slamming in 2.88x -> 1.00x (f0212..f0220) + impact vertical smear */}
      <DirectionalBlurFilter
        filterId="s04_impact_smear"
        blurX={frame === 212 ? 12 : frame === 213 ? 4 : 0}
        blurY={frame === 212 ? 32 : frame === 213 ? 14 : frame === 214 ? 4 : 0}
        style={{ position: "absolute", inset: 0 }}
      >
        <ZoomLanding
          id="s04_slam"
          startFrame={212}
          endFrame={220}
          scaleFrom={SLAM_DRAMATIC}
          scaleTo={1.0}
          originX="50%"
          originY="44%"
          blurStrength={120}
        >
          <Img
            src={asset("mini_niqab.png")}
            style={{
              position: "absolute",
              left: px(50),
              top: evalTrack(frame, [[212, py(41.5)], [220, py(56.5)]], heavyEaseOut) + floatY,
              height: py(18.5) * floatGrow,
              width: "auto",
              transform: "translate(-50%, -50%)",
              filter: "drop-shadow(0 18px 34px rgba(0,15,45,0.45))",
            }}
          />
        </ZoomLanding>
      </DirectionalBlurFilter>
    </AbsoluteFill>
  );
};

// ============================================================================
// SHOTS S05 + T07 + S06 + T08 + S07 + T09 (f0282..f0498)
// Crimson spotlight -> Pixel mosaic wipe -> Pixel slit portal -> Phone video -> White collapse
// ============================================================================
const ShotsS05ToS07: React.FC = () => {
  const frame = useCurrentFrame();

  // TRUE per-frame exponential zoom & pan on S05 red text from CAM_TRACK_S05!
  // Verified sub-0.5% agreement: abs 1.17x (f289) -> 1.87x (f310) -> 2.044x (f328)!
  const camS05 = evalCamTrackRelative(Math.min(frame, 328), CAM_TRACK_S05, 310);
  const s05ExtraDriftX =
    frame > 328
      ? evalTrack(
          frame,
          [
            [328, 0],
            [339, 285],
            [380, 355],
          ],
          Easing.inOut(Easing.quad)
        )
      : 0;
  const s05TextScale = camS05.scale;
  const s05DriftX = camS05.txPx + s05ExtraDriftX;
  const crimsonSpotScale = evalTrack(frame, [
    [288, 1.0],
    [332, 1.16],
  ]);
  const crimsonSpotShiftX = evalTrack(frame, [
    [288, 0],
    [332, -36],
  ]);
  const crimsonSpotShiftY = evalTrack(frame, [
    [288, 0],
    [332, -24],
  ]);

  // S07 letterbox video scale (h: 33.7% -> 26.5%)
  const bandScale = evalTrack(
    frame,
    [
      [392, 1.0],
      [488, 0.80],
    ],
    Easing.inOut(Easing.sin)
  );

  return (
    <AbsoluteFill>
      {/* Crimson BR Spotlight layer with active subtle zoom/pan */}
      <CornerSpotlightBackdrop
        mode="crimson"
        spotScale={crimsonSpotScale}
        spotShiftX={crimsonSpotShiftX}
        spotShiftY={crimsonSpotShiftY}
      />

      {/* Centered Arabic lead-in: أولم يعلموا أن الله عز وجل قال — ACTIVE CONTINUOUS ZOOM! */}
      {frame >= 288 && frame < 386 && (
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: py(49.4),
            transform: `translate(${s05DriftX.toFixed(1)}px, -50%) scale(${s05TextScale.toFixed(4)})`,
            transformOrigin: "50% 50%",
            textAlign: "center",
            fontFamily: FONT_AR,
            fontWeight: 700,
            fontSize: 68,
            color: "#FFFFFF",
            direction: "rtl",
            whiteSpace: "nowrap",
            textShadow: "0 0 18px rgba(255,255,255,0.22), 0 4px 20px rgba(45,0,0,0.45)",
          }}
        >
          أولم يعلموا أن الله عز وجل قال
        </div>
      )}

      {/* T07 -> S06: Center-Out Vertical Pixel-Slit Portal revealing live Tarteel phone card */}
      {frame >= 328 && frame < 380 && (
        <PixelSlitPortalReveal
          startFrame={328}
          endFrame={339}
          finalWidthPx={Math.round(VIDEO_WIDTH * 0.704)}
          finalHeightPx={Math.round(VIDEO_HEIGHT * 0.669)}
          centerX={px(47.7)}
          centerY={py(49.8)}
        >
          <CameraZoom
            keys={[
              { frame: 339, scale: 1.0 },
              { frame: 380, scale: 1.08 },
            ]}
          >
            <Img
              src={phoneS06Src(frame)}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                transform: "scale(1.10)",
              }}
            />
          </CameraZoom>
        </PixelSlitPortalReveal>
      )}

      {/* T08 -> S07: Card expands cleanly onto pure #FCFCFC white */}
      {frame >= 380 && frame < 488 && (
        <FramedMediaCardExpand
          expandStartFrame={380}
          expandEndFrame={392}
          cardWidth={Math.round(VIDEO_WIDTH * 0.704)}
          cardHeight={Math.round(VIDEO_HEIGHT * 0.669)}
          cardCenterX={px(47.7)}
          cardCenterY={py(49.8)}
          bandHeight={Math.round(py(33.7) * bandScale)}
          bandCenterY={py(51.0)}
        >
          <Img
            src={
              frame < 382
                ? phoneS06Src(frame)
                : frame <= 390
                  ? asset(`phone/t08_${String(Math.round(Math.max(382, Math.min(390, frame)) / 2) * 2).padStart(4, "0")}.jpg`)
                  : phoneS07Src(frame)
            }
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
            }}
          />
        </FramedMediaCardExpand>
      )}

      {/* T09: Symmetric Midline Vertical Collapse Wipe (reusing src/engine/VerticalCollapseWipe!) */}
      {frame >= 488 && frame < 498 && (
        <AbsoluteFill style={{ backgroundColor: STUDIO_WHITE }}>
          <VerticalCollapseWipe
            startFrame={488}
            endFrame={498}
            preset="midline"
            fullWidth={VIDEO_WIDTH}
            fullHeight={Math.round(py(33.7) * 0.80)}
            centerX={VIDEO_WIDTH / 2}
            centerY={py(51.0)}
            easing={Easing.in(Easing.cubic)}
          >
            <Img
              src={phoneS07Src(frame)}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
              }}
            />
          </VerticalCollapseWipe>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

// ============================================================================
// SHOT S08: Pure #FCFCFC White + Pose B Bowed + 4 Pointing Hands (f0497..f0588)
// ============================================================================
const ShotS08WhiteHands: React.FC = () => {
  const frame = useCurrentFrame();

  // Exact measured white-hands woman track (cx: 76.4% -> 53.1% -> 57.2%, h: 42.8% -> 53.0%)
  const cxPct = evalTrack(frame, [
    [497, 76.4],
    [508, 53.1],
    [555, 55.2],
    [582, 57.2],
  ], heavyEaseOut);
  const hPct = evalTrack(frame, [
    [497, 42.8],
    [582, 53.0],
  ]);

  // Pre-shift cool blue tint (#FCFCFC -> #C5E0F8) during f0578..f0582
  const tintBlueP = interpolate(frame, [578, 582], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // T10 blur out during f0581..f0588 (keep backdrop solid & opacity=1 underneath S09 fade-in!)
  const outFade = interpolate(frame, [581, 588], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const outBlur = outFade * 16;

  return (
    <AbsoluteFill>
      {/* White backdrop OUTSIDE AxisWhipSwap (kills f0498-502 black flash 100%!) */}
      <CornerSpotlightBackdrop mode="white" tintBlueProgress={tintBlueP} />
      <AxisWhipSwap
        id="t09_hands_in"
        startFrame={497}
        endFrame={506}
        direction="left"
        mode="in"
        distance={960}
        easing={whipExp}
        blurMultiplier={0.22}
        maxBlur={34}
        style={{
          filter: outBlur > 0.3 ? `blur(${outBlur.toFixed(1)}px)` : undefined,
        }}
      >
        <RadialAccusationRig
        startFrame={502}
        endFrame={582}
        emojiSrc={asset("thinking_emoji.png")}
        emojiXPct={50.5}
        emojiYPct={19.8}
        hands={[
          {
            src: asset("hand_tl.png"),
            label: "لن تتزوجي",
            xPct: 14.8,
            yPct: 35.0,
            widthPct: 33,
            labelOffsetXPct: 5.6,
            labelOffsetYPct: -3.2,
            labelRotateDeg: 32,
            driftDirX: 1,
          },
          {
            src: asset("hand_bl.png"),
            label: "البسيه بعدين",
            xPct: 16.5,
            yPct: 66.5,
            widthPct: 36,
            labelOffsetXPct: 0.5,
            labelOffsetYPct: -6.3,
            labelRotateDeg: -13,
            driftDirX: 1,
          },
          {
            src: asset("hand_tr.png"),
            label: "النقاب مكبرك",
            xPct: 86.2,
            yPct: 34.8,
            widthPct: 31,
            labelOffsetXPct: -4.1,
            labelOffsetYPct: -3.2,
            labelRotateDeg: -32,
            driftDirX: -1,
          },
          {
            src: asset("hand_br.png"),
            label: "كأنك أم",
            xPct: 87.2,
            yPct: 66.8,
            widthPct: 28,
            labelOffsetXPct: 2.8,
            labelOffsetYPct: -6.4,
            labelRotateDeg: 31,
            driftDirX: -1,
          },
        ]}
      />

      {/* Woman Pose B (Bowed Head!) with ZERO shadow on pure flat white (Δ=0.00!) */}
      <CharacterPoseSwap
        poseASrc={asset("woman_pose_a.png")}
        poseBSrc={asset("woman_pose_b.png")}
        pose="B"
        cx={px(cxPct)}
        cy={py(55.5)}
        heightPx={py(hPct)}
        shadowMode="none"
      />
      </AxisWhipSwap>
    </AbsoluteFill>
  );
};

// ============================================================================
// SHOTS S09 + S10a + S10b (f0584..f0820)
// V3: TRUE per-frame similarity tracks (CAM_TRACK_S09, S10A, S10B)!
// Exact beat-synced gaze flips in S10b -> RIGHT @ f0779, LEFT @ f0800!
// ============================================================================
const ShotsS09S10: React.FC = () => {
  const frame = useCurrentFrame();

  // T10 smooth blue reveal over solid S08 white (zero black bleed!)
  const inOp = interpolate(frame, [581, 588], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Select TRUE per-frame camera transform & anchor geometry per sub-shot
  const isS09 = frame <= 693;
  const isS10a = frame >= 694 && frame <= 775;

  const cam = isS09
    ? evalCamTrackRelative(frame, CAM_TRACK_S09, 650)
    : isS10a
      ? evalCamTrackRelative(frame, CAM_TRACK_S10A, 745)
      : evalCamTrackRelative(frame, CAM_TRACK_S10B, 776);

  // Anchor geometries measured directly from Original reference frames:
  // - S09  @ f0650: woman crown y0=60.8%, cx=78.5%, cy=90.5% (cropped cleanly below clock — zero overlap!)
  // - S10a @ f0745: woman y=[36.5..82.9%], cx=51.2%, h=46.5% (100% unclipped)
  // - S10b @ f0776: woman y=[34.3..88.2%], cx=49.1%, h=54.0%
  const womanAnchor = isS09
    ? { cx: px(78.5), cy: py(90.5), h: py(60.0) }
    : isS10a
      ? { cx: px(51.2), cy: py(59.7), h: py(46.5) }
      : { cx: px(49.1), cy: py(61.3), h: py(54.0) };

  // Continuous living spotlight drift across S09 -> S10b (zero dead backdrop!)
  const bgScale = evalTrack(frame, [
    [584, 1.0],
    [634, 1.12],
    [675, 1.04],
    [705, 1.10],
    [776, 1.18],
    [820, 1.24],
  ]);
  const bgShiftX = evalTrack(frame, [
    [584, 0],
    [634, -46],
    [675, 22],
    [705, -18],
    [776, 16],
    [820, -28],
  ]);
  const bgShiftY = evalTrack(frame, [
    [584, 0],
    [634, -24],
    [694, 28],
    [760, -14],
    [820, 18],
  ]);

  // Exact per-beat gaze direction in S10a/S10b
  const womanPose: "A" | "B" = frame >= 779 ? "B" : "A";
  const womanFlipX = frame >= 779 && frame < 800;

  // Blur-only impulse bursts (CAM_TRACK_S10B already carries exact -12.7% / +15.9% X-snaps!)
  const fg = (
    <AbsoluteFill style={{ opacity: frame < 588 ? inOp : 1 }}>
      <AbsoluteFill
        style={{
          transform: cam.css,
          transformOrigin: "50% 50%",
        }}
      >
        {/* S09: GlowPillMorph inside TRUE camera world (pill -> clock morph -> float exit!) */}
        <GlowPillMorph
          appearFrame={584}
          word2Frame={604}
          word3Frame={618}
          morphStartFrame={632}
          morphPeakFrame={634}
          morphEndFrame={640}
          exitStartFrame={693}
          exitEndFrame={701}
          centerXKeys={[
            [584, px(44.5)],
            [634, px(46.0)],
            [650, px(47.2)],
            [693, px(46.0)],
          ]}
          centerYKeys={[
            [584, py(40.0)],
            [636, py(46.0)],
            [650, py(47.5)],
            [693, py(46.5)],
          ]}
          scaleKeys={[
            [584, 0.96],
            [634, 1.02],
            [650, 1.12],
            [693, 1.10],
          ]}
          words={["طاعة", "والزواج", "رزق"]}
          textColor="#0A64C4"
        />

        {/* S09 Clock Caption: نفسه نفس باقي الأرزاق (f0656+) */}
        {frame >= 656 && frame < 701 && (
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: py(31.2),
              transform: "translateY(-50%)",
              display: "flex",
              justifyContent: "center",
              opacity: interpolate(frame, [693, 701], [1, 0], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              }),
            }}
          >
            <PerWordBlurText
              fontSize={74}
              gap={18}
              words={[
                { text: "نفسه", atFrame: 656, revealFrames: 6, blurFromPx: 14 },
                { text: "نفس", atFrame: 664, revealFrames: 6, blurFromPx: 14 },
                { text: "باقي", atFrame: 672, revealFrames: 6, blurFromPx: 14 },
                { text: "الأرزاق", atFrame: 680, revealFrames: 6, blurFromPx: 14 },
              ]}
            />
          </div>
        )}

        {/* S10a/b Top line: راح تتزوج سواء */}
        {frame >= 756 && (
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: py(27.0),
              transform: "translateY(-50%)",
              display: "flex",
              justifyContent: "center",
            }}
          >
            <PerWordBlurText
              fontSize={78}
              gap={20}
              glowBlur={24}
              words={[
                { text: "راح", atFrame: 756, revealFrames: 5, glow: true },
                { text: "تتزوج", atFrame: 760, revealFrames: 5, glow: true },
                { text: "سواء", atFrame: 765, revealFrames: 5, glow: true },
              ]}
            />
          </div>
        )}

        {/* S10b Right glowing word: تحجبت (f0778+) */}
        {frame >= 778 && (
          <div
            style={{
              position: "absolute",
              left: px(78),
              top: py(38.0),
              transform: "translate(-50%, -50%)",
            }}
          >
            <PerWordBlurText
              fontSize={76}
              glowBlur={26}
              words={[{ text: "تحجبت", atFrame: 778, revealFrames: 5, glow: true }]}
            />
          </div>
        )}

        {/* S10b Left glowing word: أم لا (f0798+) */}
        {frame >= 798 && (
          <div
            style={{
              position: "absolute",
              left: px(22),
              top: py(38.0),
              transform: "translate(-50%, -50%)",
            }}
          >
            <PerWordBlurText
              fontSize={76}
              glowBlur={26}
              words={[
                { text: "أم", atFrame: 798, revealFrames: 5, glow: true },
                { text: "لا", atFrame: 800, revealFrames: 5, glow: true },
              ]}
            />
          </div>
        )}

        {/* Woman with EXACT beat-synced gaze swaps! */}
        <CharacterPoseSwap
          poseASrc={asset("woman_pose_a.png")}
          poseBSrc={asset("woman_pose_b.png")}
          pose={womanPose}
          flipX={womanFlipX}
          cx={womanAnchor.cx}
          cy={womanAnchor.cy}
          heightPx={womanAnchor.h}
          shadowMode="directional"
        />
      </AbsoluteFill>
    </AbsoluteFill>
  );

  // Wrap foreground ONLY with CameraImpulseBumps (blur-only; X-snaps driven by CAM_TRACK_S10B!)
  return (
    <AbsoluteFill>
      <CornerSpotlightBackdrop
        mode="blue"
        spotScale={bgScale}
        spotShiftX={bgShiftX}
        spotShiftY={bgShiftY}
        style={{ opacity: frame < 588 ? inOp : 1 }}
      />
      <CameraImpulseBumps
        id="t13_bumps"
        bumps={[
          {
            startFrame: 776,
            peakFrame: 780,
            endFrame: 786,
            dxPx: 0,
            blurPeak: 11,
          },
          {
            startFrame: 796,
            peakFrame: 800,
            endFrame: 808,
            dxPx: 0,
            blurPeak: 11,
          },
        ]}
      >
        {fg}
      </CameraImpulseBumps>
    </AbsoluteFill>
  );
};

// ============================================================================
// SHOTS S11 + T14b (23f Whip-Pan Right) + S12 (f0821..f1023)
// V3: TRUE per-frame 4-phase compound track (CAM_TRACK_S11) + CAM_TRACK_T14B_S12!
// ============================================================================
const ShotsS11S12: React.FC = () => {
  const frame = useCurrentFrame();

  // Exact per-frame similarity camera across S11 (anchor f0930!)
  const camS11 = evalCamTrackRelative(Math.min(frame, 966), CAM_TRACK_S11, 930);
  // Exact per-frame T14b whip-pan right + S12 settle (f0967 -> f1016, tx: 0% -> -68.4%!)
  const camT14 =
    frame >= 967
      ? evalCamTrackRelative(frame, CAM_TRACK_T14B_S12, 967)
      : { scale: 1, txPx: 0, tyPx: 0, css: "" };

  // Living spotlight zoom/pan across S11 -> S12
  const bgScale = evalTrack(frame, [
    [821, 1.04],
    [880, 1.0],
    [920, 1.14],
    [966, 1.2],
    [995, 1.08],
  ]);
  const bgShiftX = evalTrack(frame, [
    [821, 0],
    [880, 28],
    [940, -34],
    [966, -58],
    [989, 26],
  ]);

  // Measured sharpness drop 494.6 (f0962) -> 47.4 (f0973, 10.4x drop!) -> 287.2 (f0989)
  const whipBlurX =
    frame >= 966 && frame <= 989
      ? interpolate(frame, [966, 973, 978, 989], [0, 32, 10, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 0;

  return (
    <AbsoluteFill>
      <CornerSpotlightBackdrop
        mode="blue"
        spotScale={bgScale}
        spotShiftX={bgShiftX}
      />

      <DirectionalBlurFilter
        filterId="t14b_whip"
        blurX={whipBlurX}
        blurY={0}
        style={{
          position: "absolute",
          inset: 0,
          transform: `translate3d(${camT14.txPx.toFixed(1)}px, 0, 0)`,
        }}
      >
        {/* S11 World driven by TRUE CAM_TRACK_S11 (anchor f0930 matching Original pixel-for-pixel!) */}
        <AbsoluteFill
          style={{
            transform: camS11.css,
            transformOrigin: "50% 50%",
          }}
        >
          {/* S11 Two-Line Sentence — bold 86% width at f0930 (931px @1080)! */}
          {frame < 986 && (
            <div
              style={{
                position: "absolute",
                left: px(3),
                width: px(84),
                top: py(43.2),
                transform: "translateY(-50%)",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 22,
              }}
            >
              <PerWordBlurText
                fontSize={92}
                gap={18}
                words={[
                  { text: "قد", atFrame: 848, revealFrames: 6, blurFromPx: 14, dropYFromPx: -18 },
                  { text: "يكون", atFrame: 854, revealFrames: 6, blurFromPx: 14, dropYFromPx: -18 },
                  { text: "سبب", atFrame: 862, revealFrames: 6, blurFromPx: 14, dropYFromPx: -18 },
                  { text: "أن", atFrame: 870, revealFrames: 6, blurFromPx: 14, dropYFromPx: -18 },
                  { text: "الله", atFrame: 875, revealFrames: 6, blurFromPx: 14, dropYFromPx: -18 },
                ]}
              />
              <PerWordBlurText
                fontSize={92}
                gap={18}
                words={[
                  { text: "يرزقها", atFrame: 882, revealFrames: 6, blurFromPx: 14, dropYFromPx: -18 },
                  { text: "الرجل", atFrame: 894, revealFrames: 6, blurFromPx: 14, dropYFromPx: -18 },
                  { text: "الصالح", atFrame: 904, revealFrames: 6, blurFromPx: 14, dropYFromPx: -18 },
                ]}
              />
            </div>
          )}

          {/* Bust-up Avatar pushed boldly half-clipped at right edge (cx=101.5% @ f0930!) */}
          <Img
            src={asset("bustup_avatar.png")}
            style={{
              position: "absolute",
              left: px(101.5),
              top: py(43.2),
              height: py(25.0),
              width: "auto",
              transform: "translate(-50%, -50%)",
              filter: resolveCharacterShadow("directional"),
            }}
          />

          {/* S12 Outro Text sitting right of avatar inside connected 2D world */}
          <div
            style={{
              position: "absolute",
              left: px(108),
              top: py(46.2),
              transform: "translateY(-50%)",
              fontFamily: FONT_AR,
              fontWeight: 700,
              fontSize: 80,
              color: "#FFFFFF",
              direction: "rtl",
              whiteSpace: "nowrap",
              textShadow: "0 4px 20px rgba(0,25,65,0.38)",
            }}
          >
            والله المستعان
          </div>
        </AbsoluteFill>
      </DirectionalBlurFilter>
    </AbsoluteFill>
  );
};

// ============================================================================
// MAIN COMPOSITION: BenchFaresNiqab (1024 exact frames @ 30fps = 34.133s)
// ============================================================================
export const BenchFaresNiqab: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill style={{ backgroundColor: "#000000", overflow: "hidden" }}>
      {/* Original dry Arabic voiceover + sub-bass SFX track (zero music bed!) */}
      <Audio src={staticFile("audio/bench_fares_niqab.wav")} />

      {/* S00: 1-frame cover thumbnail */}
      {frame === 0 && <ShotS00Cover />}

      {/* Shared rock-solid blue spotlight behind S01..S03c (kills ALL black flashes in t03a/t03b/t03c!) */}
      {frame >= 1 && frame <= 211 && (
        <CornerSpotlightBackdrop
          mode="blue"
          spotScale={evalTrack(frame, [
            [1, 1.0],
            [60, 1.09],
            [106, 1.15],
            [142, 1.1],
            [172, 1.04],
            [211, 1.0],
          ])}
          spotShiftX={evalTrack(frame, [
            [1, 0],
            [53, 24],
            [106, -38],
            [142, -32],
            [172, 28],
            [211, 0],
          ])}
          spotShiftY={evalTrack(frame, [
            [1, 0],
            [172, -18],
            [211, 22],
          ])}
        />
      )}

      {/* S01 + S02: TRUE 2.31x push-in + thought bubble + T03a whip-out */}
      {frame >= 1 && frame <= 113 && <ShotsS01S02 />}

      {/* S03a / S03b / S03c + T04 rack-focus + f0211 blink */}
      {frame >= 105 && frame <= 211 && <ShotsS03 />}

      {/* S04: Mini-niqab 2.88x -> 1.00x slam over bokeh */}
      {frame >= 212 && frame < 293 && <ShotS04RackFocus />}

      {/* T06 (f0282-293) PixelMosaicWipe dissolving Blue S04 into Crimson S05 -> S07 -> T09 */}
      {frame >= 282 && frame < 498 && (
        <PixelMosaicWipe
          startFrame={282}
          endFrame={293}
          tileSize={28}
          direction="ltr"
          accentColor="#037AFA"
        >
          <ShotsS05ToS07 />
        </PixelMosaicWipe>
      )}

      {/* S08: Pure #FCFCFC white + Pose B bowed + 4 pointing hands (f0497..f0588) */}
      {frame >= 497 && frame <= 588 && <ShotS08WhiteHands />}

      {/* S09 + S10a + S10b: GlowPillMorph -> ticking clock -> dual 8f blur-bumps */}
      {frame >= 581 && frame <= 820 && <ShotsS09S10 />}

      {/* S11 + T14b (23f whip-pan right) + S12 */}
      {frame >= 821 && <ShotsS11S12 />}

      {/* T15: Linear Fade-to-Black (f0991 -> f1016, pure black f1016..f1023) */}
      <FadeToBlack startFrame={991} endFrame={1016} />
    </AbsoluteFill>
  );
};
