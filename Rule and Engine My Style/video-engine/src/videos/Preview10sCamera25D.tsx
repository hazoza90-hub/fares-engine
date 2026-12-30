import React from "react";
import { AbsoluteFill, Img, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import {
  BehindHeroText,
  COLORS,
  ConnectedBilingualBlock,
  ESPRESSO_BG,
  FONT_AR,
  FONT_EN,
  MasterAudioTrack,
  MAX_CAM_BLUR,
  midSmooth,
  OrganicSfxLayer,
  prog,
  SfxCue,
  SideEditorialCallout,
  softOut,
  SPRING_MID,
} from "../engine";

// ============================================================================
// TRUE 2.5D / 3D CAMERA POSE (X, Y, Z + Pitch rotX + Yaw rotY + Perspective!)
// Gives genuine After Effects 3D Camera feel: layers at different Z planes
// physically separate in parallax, with subtle camera banking during moves
// and soft ground contact shadows grounding characters into a single world!
// ============================================================================
type Camera3DPose = {
  x: number;
  y: number;
  z: number;      // +Z moves camera closer (true perspective zoom, NOT flat 2D scale!)
  rotY: number;   // Yaw banking in degrees (-5° .. +5°)
  rotX: number;   // Pitch tilt in degrees (-3° .. +3°)
};

const PERSPECTIVE_PX = 1200;

function evalCamera3D(t: number): Camera3DPose {
  let x = 0;
  let y = 0;
  let z = 0;
  let rotY = 0;
  let rotX = 0;

  // --- BEAT 1 (0.00 -> 2.40s): Hero centered + Zoom-Only Alive Creep in TRUE Z ---
  const creep1 = prog(t, 0.0, 1.84, (v) => v);
  z += creep1 * 75; // true Z dolly-in!

  // Accent 3D Push-In on "الحرام" (1.84 -> 2.28s) + subtle heroic tilt up
  const punchHaram = prog(t, 1.84, 2.28, midSmooth);
  z += punchHaram * 195;
  y -= punchHaram * 42;
  rotX += punchHaram * 2.2;

  // --- BEAT 2 (2.34 -> 5.98s): 3D Camera Pan + Yaw Bank RIGHT onto Golden Mask ---
  const toMask = prog(t, 2.34, 2.86, midSmooth);
  const bankMask = Math.sin(toMask * Math.PI); // peaks mid-move, settles cleanly!
  x += toMask * 255;
  y += toMask * 65;
  z -= toMask * 165;
  rotX -= toMask * 2.2;
  rotY += toMask * -3.8 + bankMask * -3.2; // true 3D camera yaw toward Mask!

  // Zoom-Only Alive Creep on Mask (2.86 -> 3.55s)
  const creep2a = prog(t, 2.86, 3.55, (v) => v);
  z += creep2a * 42;

  // Pull-back & subtle 3D orbit to frame Hero + Mask + Behind-Text (3.55 -> 4.08s)
  const wide1 = prog(t, 3.55, 4.08, midSmooth);
  x -= wide1 * 120;
  y -= wide1 * 25;
  z -= wide1 * 75;
  rotY += wide1 * 5.2; // orbits gently from -3.8° -> +1.4°!

  // Zoom-Only Alive Creep (4.08 -> 5.98s)
  const creep2b = prog(t, 4.08, 5.98, (v) => v);
  z += creep2b * 95;

  // --- BEAT 3 (5.98 -> 10.50s): DRAMATIC 3D DIAGONAL SWOOP UP-RIGHT TO BANK! ---
  const swoopBank = prog(t, 5.98, 6.62, midSmooth);
  const bankSwoop = Math.sin(swoopBank * Math.PI);
  x += swoopBank * (1320 - 135);
  y += swoopBank * (-360 - 0);
  z += swoopBank * (-220) - bankSwoop * 140; // slight dramatic 3D arc-out mid-swoop!
  rotY += swoopBank * (-1.4 - 2.6) + bankSwoop * -5.5;
  rotX += swoopBank * 1.2 + bankSwoop * 3.8;

  // Alive Z-Dolly Creep during Bank wide shot (6.62 -> 10.10s) — ZERO hold X/Y drift!
  const creep3 = prog(t, 6.62, 10.10, (v) => v);
  z += creep3 * 165;

  // Start of 3D Push-In straight into the Billboard (10.10 -> 10.50s)
  const pushBB = prog(t, 10.10, 10.50, midSmooth);
  z += pushBB * 240;
  y -= pushBB * 95;
  rotY += pushBB * 2.6; // levels dead-straight onto billboard!
  rotX += pushBB * 1.8;

  return { x, y, z, rotY, rotX };
}

const SFX_CUES: SfxCue[] = [
  { atSec: 1.84, sfx: "cinema_boom", volume: 0.22, durationSec: 0.75 },
  { atSec: 2.34, sfx: "air_swipe", volume: 0.20, durationSec: 0.85 },
  { atSec: 5.98, sfx: "whoosh_deep", volume: 0.24, durationSec: 0.95 },
  { atSec: 10.10, sfx: "air_swipe", volume: 0.18, durationSec: 0.50 },
];

// Ground contact shadow ellipse to anchor characters/buildings into the 3D floor plane
const GroundShadow: React.FC<{ width: number; left: number | string; bottom: number; center?: boolean }> = ({
  width,
  left,
  bottom,
  center = false,
}) => (
  <div
    style={{
      position: "absolute",
      left: center ? "50%" : left,
      bottom,
      width,
      height: 54,
      borderRadius: "50%",
      transform: `${center ? "translateX(-50%) " : ""}translateZ(-12px)`,
      background: "radial-gradient(ellipse at center, rgba(10,5,2,0.72) 0%, rgba(10,5,2,0.32) 48%, rgba(10,5,2,0) 75%)",
      filter: "blur(8px)",
      pointerEvents: "none",
    }}
  />
);

export const Preview10sCamera25D: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const prevT = Math.max(0, t - 1 / fps);

  const cam = evalCamera3D(t);
  const prevCam = evalCamera3D(prevT);
  const vel =
    Math.hypot(cam.x - prevCam.x, cam.y - prevCam.y, (cam.z - prevCam.z) * 0.75) +
    (Math.abs(cam.rotY - prevCam.rotY) + Math.abs(cam.rotX - prevCam.rotX)) * 18;
  const camBlur = Math.min(MAX_CAM_BLUR, vel * 0.05);

  const endFade = prog(t, 10.18, 10.5, softOut);
  const bbBankOp = prog(t, 10.12, 10.42, softOut);

  // Subtle Rack-Focus blur on Hero when camera orbits onto Foreground Golden Mask (2.45 -> 3.60s)
  const heroRackBlur =
    prog(t, 2.40, 2.85, softOut) * (1 - prog(t, 3.55, 3.98, softOut)) * 3.8;

  // Golden Mask spring entrance in 3D Z-foreground (+140px closer to camera!)
  const maskVisible = t >= 2.48;
  const maskP = maskVisible
    ? spring({ frame: Math.max(0, frame - Math.round(2.48 * fps)), fps, config: SPRING_MID })
    : 0;
  const maskOp = maskVisible
    ? prog(t, 2.48, 2.66, softOut) * (1 - prog(t, 6.45, 6.65, softOut))
    : 0;

  return (
    <AbsoluteFill style={{ background: ESPRESSO_BG, overflow: "hidden" }}>
      <MasterAudioTrack src="audio/new_riba_trimmed.wav" endAt={630} />
      <OrganicSfxLayer cues={SFX_CUES} />

      {/* =================================================================== */}
      {/* TRUE 3D CSS PERSPECTIVE STAGE (perspective: 1200px, preserve-3d!)   */}
      {/* Every plane sits at a real Z coordinate (-460px .. +160px) so Z     */}
      {/* dolly, X/Y pan, and rotX/rotY camera banking produce TRUE 2.5D/3D!  */}
      {/* =================================================================== */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          perspective: `${PERSPECTIVE_PX}px`,
          perspectiveOrigin: "540px 960px",
          filter: camBlur > 0.25 ? `blur(${camBlur.toFixed(2)}px)` : undefined,
        }}
      >
        {/* 3D Camera Rig (rotates around viewport center, then translates world by -cam.x, -cam.y, +cam.z) */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            transformStyle: "preserve-3d",
            transformOrigin: "540px 960px",
            transform: `translateZ(${cam.z.toFixed(1)}px) rotateX(${cam.rotX.toFixed(2)}deg) rotateY(${cam.rotY.toFixed(2)}deg) translate3d(${(-cam.x).toFixed(1)}px, ${(-cam.y).toFixed(1)}px, 0px)`,
          }}
        >
          {/* --------------------------------------------------------------- */}
          {/* DEEP BACKGROUND PLANE (Z = -460px -> true optical parallax!)    */}
          {/* --------------------------------------------------------------- */}
          <div
            style={{
              position: "absolute",
              left: -800,
              top: -900,
              width: 4400,
              height: 3600,
              transform: "translateZ(-460px) scale(1.42)",
              transformStyle: "preserve-3d",
              pointerEvents: "none",
            }}
          >
            {[
              { x: 980, y: 1250, r: 420, op: 0.11 },
              { x: 1760, y: 1900, r: 480, op: 0.08 },
              { x: 2450, y: 880, r: 460, op: 0.12 },
              { x: 3100, y: 1680, r: 400, op: 0.09 },
            ].map((o, i) => (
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
            <svg width="4400" height="3600" style={{ opacity: 0.075 }}>
              <defs>
                <pattern id="grid3d" width="140" height="140" patternUnits="userSpaceOnUse">
                  <circle cx="70" cy="70" r="2.6" fill="#F5D8A8" />
                </pattern>
              </defs>
              <rect width="4400" height="3600" fill="url(#grid3d)" />
            </svg>
          </div>

          {/* --------------------------------------------------------------- */}
          {/* STATION 1 (worldX = 0, worldY = 0) — MULTI-PLANE 3D DEPTH!      */}
          {/* --------------------------------------------------------------- */}
          <div
            style={{
              position: "absolute",
              left: 0,
              top: 0,
              width: 1480,
              height: 1920,
              transformStyle: "preserve-3d",
            }}
          >
            {/* MID-BACK PLANE (Z = -210px): Giant Behind-Hero Depth Typography */}
            <div
              style={{
                position: "absolute",
                inset: 0,
                transform: "translateZ(-210px)",
                transformStyle: "preserve-3d",
              }}
            >
              <BehindHeroText
                text="لطيف ظريف"
                subEn="NICE & PLEASANT"
                at={4.10}
                fadeOutAt={5.92}
                top={840}
                size={168}
                opacityMax={0.28}
              />
            </div>

            {/* HERO PLANE (Z = 0px) + Ground Contact Shadow */}
            <GroundShadow width={420} left={330} bottom={122} />
            <div
              style={{
                position: "absolute",
                left: 540,
                bottom: 140,
                transform: "translateX(-50%) translateZ(0px)",
                filter: `${heroRackBlur > 0.15 ? `blur(${heroRackBlur.toFixed(1)}px) ` : ""}drop-shadow(0 28px 44px rgba(0,0,0,0.62))`,
              }}
            >
              <Img src={staticFile("assets/hero_explaining.png")} style={{ height: 950, width: "auto" }} />
            </div>

            {/* FOREGROUND PLANE (Z = +135px): Golden Mask physically closer to camera! */}
            {maskOp > 0.01 && (
              <div
                style={{
                  position: "absolute",
                  left: 830,
                  bottom: 475,
                  opacity: maskOp,
                  transform: `translateZ(135px) translateY(${((1 - maskP) * 32).toFixed(1)}px) scale(${(0.76 + 0.14 * maskP).toFixed(3)}) rotate(6deg)`,
                  filter: "drop-shadow(0 0 32px rgba(245,216,168,0.42)) drop-shadow(0 26px 40px rgba(0,0,0,0.65))",
                }}
              >
                <Img src={staticFile("assets/icon_gold_mask.png")} style={{ height: 420, width: "auto" }} />
              </div>
            )}

            {/* FOREGROUND TEXT PLANE (Z = +65px): Floats physically in front of Hero! */}
            <div
              style={{
                position: "absolute",
                left: 0,
                top: 0,
                width: 1080,
                height: 1920,
                transform: "translateZ(65px)",
                transformStyle: "preserve-3d",
              }}
            >
              <ConnectedBilingualBlock
                top={565}
                fadeOutAt={2.28}
                enSize={25}
                enTokens={[
                  { text: "The first thing", at: 0.0 },
                  { text: "done by", at: 0.42 },
                  { text: "Satan", at: 0.58, gold: true },
                  { text: "to", at: 0.98 },
                  { text: "beautify", at: 1.42, gold: true },
                  { text: "HARAM", at: 1.84, neg: true },
                ]}
                arLines={[
                  [
                    { text: "فأول حاجة", at: 0.0, size: 48 },
                    { text: "عملها", at: 0.42, size: 46 },
                    { text: "الشيطان", at: 0.58, size: 58, gold: true },
                  ],
                  [
                    { text: "علشان", at: 0.98, size: 46 },
                    { text: "يزيّن", at: 1.42, size: 56, gold: true },
                    { text: "الحرام", at: 1.84, size: 66, neg: true },
                  ],
                ]}
              />
            </div>

            {/* FOREGROUND MASK CALLOUT (Z = +155px, right above the 3D foreground mask!) */}
            <div
              style={{
                position: "absolute",
                inset: 0,
                transform: "translateZ(155px)",
                transformStyle: "preserve-3d",
              }}
            >
              <SideEditorialCallout
                side="left"
                offsetX={765}
                top={755}
                at={2.56}
                fadeOutAt={3.48}
                enText="HE CHANGED ITS NAME"
                arWords={[
                  { text: "غيّر", at: 2.58, size: 62, gold: true },
                  { text: "اسمه", at: 2.94, size: 58 },
                ]}
              />
            </div>

            {/* FOREGROUND NICE/PLEASANT TEXT (Z = +70px) */}
            <div
              style={{
                position: "absolute",
                left: 135,
                top: 0,
                width: 1080,
                height: 1920,
                transform: "translateZ(70px)",
                transformStyle: "preserve-3d",
              }}
            >
              <ConnectedBilingualBlock
                top={565}
                fadeOutAt={5.95}
                enSize={24}
                enTokens={[
                  { text: "and gave it a", at: 3.55 },
                  { text: "nice, pleasant", at: 4.18, gold: true },
                  { text: "name", at: 3.94 },
                  { text: "loved by the soul!", at: 4.86, gold: true },
                ]}
                arLines={[
                  [
                    { text: "وجاب له", at: 3.55, size: 46 },
                    { text: "اسم", at: 3.94, size: 48 },
                    { text: "لطيف", at: 4.18, size: 56, gold: true },
                    { text: "ظريف", at: 4.42, size: 56, gold: true },
                  ],
                  [
                    { text: "تحبّه", at: 4.86, size: 48 },
                    { text: "النفس", at: 5.28, size: 58, gold: true },
                    { text: "كده!", at: 5.52, size: 46 },
                  ],
                ]}
              />
            </div>
          </div>

          {/* --------------------------------------------------------------- */}
          {/* STATION 2 (worldX = 1320, worldY = -360): 3D BANK BUILDING!     */}
          {/* --------------------------------------------------------------- */}
          <div
            style={{
              position: "absolute",
              left: 1320,
              top: -360,
              width: 1080,
              height: 1920,
              transformStyle: "preserve-3d",
            }}
          >
            {/* Bank Ground Contact Shadow */}
            <GroundShadow width={860} left="50%" bottom={218} center />

            {/* Real 2D Bank Building on Z = 0 Plane */}
            <div
              style={{
                position: "absolute",
                left: "50%",
                bottom: 245,
                width: 960,
                height: 933,
                transform: "translateX(-50%) translateZ(0px)",
                filter: "drop-shadow(0 30px 48px rgba(0,0,0,0.65))",
              }}
            >
              <Img
                src={staticFile("assets/scene_bank_building.png")}
                style={{ width: 960, height: 933, display: "block" }}
              />
              <div
                style={{
                  position: "absolute",
                  left: "25%",
                  top: "4.2%",
                  width: "50%",
                  height: "17.0%",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  direction: "rtl",
                }}
              >
                <div
                  style={{
                    fontFamily: FONT_AR,
                    fontWeight: 700,
                    fontSize: 31,
                    color: COLORS.darkText,
                    opacity: bbBankOp,
                  }}
                >
                  البنك الفلاني
                </div>
              </div>
            </div>

            {/* FOREGROUND CAPTION PLANE (Z = +90px): Floats with true 3D depth in front of Bank! */}
            <div
              style={{
                position: "absolute",
                inset: 0,
                transform: "translateZ(90px)",
                transformStyle: "preserve-3d",
              }}
            >
              <ConnectedBilingualBlock
                top={545}
                fadeOutAt={10.12}
                enSize={24}
                enTokens={[
                  { text: "Imagine walking down the street", at: 6.72 },
                  { text: "and seeing a huge billboard", at: 7.64, gold: true },
                  { text: "that says...", at: 9.88 },
                ]}
                arLines={[
                  [
                    { text: "لو إنت ماشي في الشارع", at: 6.72, size: 46 },
                    { text: "فلقيت يافطة كبيرة", at: 7.48, size: 50, gold: true },
                  ],
                  [{ text: "مكتوب عليها إيه؟", at: 9.88, size: 50 }],
                ]}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Subtle warm vignette framing the 3D viewport */}
      <AbsoluteFill
        style={{
          background: "radial-gradient(circle at 50% 50%, rgba(0,0,0,0) 58%, rgba(12,6,3,0.42) 100%)",
          pointerEvents: "none",
          zIndex: 80,
        }}
      />

      {endFade > 0.005 && (
        <AbsoluteFill
          style={{
            backgroundColor: COLORS.darkFade,
            opacity: endFade,
            zIndex: 90,
            pointerEvents: "none",
          }}
        />
      )}
    </AbsoluteFill>
  );
};
