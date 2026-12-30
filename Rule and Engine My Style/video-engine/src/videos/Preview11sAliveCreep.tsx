import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import {
  AmbientParallaxLayer,
  BehindHeroText,
  CameraPose,
  COLORS,
  ConnectedBilingualBlock,
  ESPRESSO_BG,
  FONT_AR,
  FONT_EN,
  LivingCamera2D,
  MasterAudioTrack,
  midSmooth,
  OrganicSfxLayer,
  PopAsset,
  prog,
  SfxCue,
  SideEditorialCallout,
  softOut,
} from "../engine";

// ============================================================================
// LIVING CAMERA 2D + CONTINUOUS ALIVE CREEP (~3.5%/s zoom + ~15px/s drift)
// Zero dead/static frames during wide shots or holds — smooth AE-style life!
// ============================================================================
function evalAliveCamera(t: number): CameraPose {
  let x = 0;
  let y = 0;
  let scale = 1.0;

  // --- BEAT 1 (0.00 -> 2.45s): Hero centered ---
  // Continuous Alive Creep during Beat 1 (~3.5%/s zoom + ~14px/s gentle drift right)
  const creep1 = prog(t, 0.0, 2.45, (v) => v);
  scale += creep1 * 0.085;
  x += creep1 * 34;

  // Accent Push-In on "الحرام" (1.96 -> 2.38s)
  const punchHaram = prog(t, 1.96, 2.38, midSmooth);
  scale += punchHaram * 0.16;
  y -= punchHaram * 45;

  // --- BEAT 2 (2.45 -> 6.15s): Reframe RIGHT to Golden Mask ---
  const toMask = prog(t, 2.45, 2.95, midSmooth);
  x += toMask * (240 - 34);
  y += toMask * 70;
  scale -= toMask * 0.15;

  // Continuous Alive Creep during Mask hold (2.95 -> 6.15s): +3.5%/s zoom + gentle diagonal drift toward Bank!
  const creep2 = prog(t, 2.95, 6.15, (v) => v);
  scale += creep2 * 0.11;
  x += creep2 * 48;
  y -= creep2 * 32;

  // Gentle reframe to balance Hero + Mask + Behind-Text (3.68 -> 4.20s)
  const wide1 = prog(t, 3.68, 4.20, midSmooth);
  x -= wide1 * 115;
  y -= wide1 * 15;
  scale -= wide1 * 0.07;

  // --- BEAT 3 (6.15 -> 11.00s): Diagonal 2D Glide to Bank Building ---
  const glideToBank = prog(t, 6.15, 6.72, midSmooth);
  x += glideToBank * (1320 - 173);
  y += glideToBank * (-360 - (-22));
  scale -= glideToBank * 0.135; // lands smoothly around ~1.00x wide on Bank

  // Continuous Alive Creep during Bank wide shot (6.72 -> 10.75s):
  // NEVER freezes! Smoothly creeps +3.6%/s zoom & drifts gently UP (-15px/s) toward the Billboard!
  const creep3 = prog(t, 6.72, 10.75, (v) => v);
  scale += creep3 * 0.145;
  y -= creep3 * 60;
  x += creep3 * 16;

  // Start of Accent Push-In directly onto Billboard at 10.75s
  const pushBillboard = prog(t, 10.75, 11.0, midSmooth);
  scale += pushBillboard * 0.22;
  y -= pushBillboard * 55;

  return { x, y, scale };
}

const SFX_CUES: SfxCue[] = [
  { atSec: 1.96, sfx: "cinema_boom", volume: 0.22, durationSec: 0.75 },
  { atSec: 2.45, sfx: "air_swipe", volume: 0.20, durationSec: 0.85 },
  { atSec: 6.15, sfx: "whoosh_deep", volume: 0.23, durationSec: 0.90 },
  { atSec: 10.75, sfx: "air_swipe", volume: 0.18, durationSec: 0.50 },
];

export const Preview11sAliveCreep: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const prevT = Math.max(0, t - 1 / fps);

  const cam = evalAliveCamera(t);
  const prevCam = evalAliveCamera(prevT);
  const endFade = prog(t, 10.72, 11.0, softOut);
  const bbBankOp = prog(t, 10.80, 10.98, softOut);

  return (
    <AbsoluteFill style={{ background: ESPRESSO_BG, overflow: "hidden" }}>
      <MasterAudioTrack src="audio/new_riba_full_78s.wav" endAt={660} />
      <OrganicSfxLayer cues={SFX_CUES} />

      <AmbientParallaxLayer camX={cam.x} camY={cam.y} scale={cam.scale} worldWidth={4000} worldHeight={3000} />

      <LivingCamera2D pose={cam} prevPose={prevCam} canvasWidth={3200} canvasHeight={2600}>
        {/* STATION 1 (worldX = 0, worldY = 0) */}
        <div style={{ position: "absolute", left: 0, top: 0, width: 1480, height: 1920 }}>
          <BehindHeroText
            text="لطيف ظريف"
            subEn="NICE & PLEASANT"
            at={4.28}
            fadeOutAt={6.05}
            top={860}
            size={145}
            opacityMax={0.25}
          />

          <div
            style={{
              position: "absolute",
              left: 540,
              bottom: 140,
              transform: "translateX(-50%)",
              filter: "drop-shadow(0 28px 42px rgba(0,0,0,0.62))",
              zIndex: 14,
            }}
          >
            <Img src={staticFile("assets/hero_explaining.png")} style={{ height: 950, width: "auto" }} />
          </div>

          <PopAsset
            src="assets/icon_gold_mask.png"
            at={2.60}
            fadeOutAt={6.40}
            height={420}
            left={865}
            bottom={470}
            rotate={6}
            glow="rgba(245,216,168,0.38)"
            zIndex={15}
          />

          {/* Beat 1 dead-center over Hero */}
          <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920 }}>
            <ConnectedBilingualBlock
              top={555}
              fadeOutAt={2.40}
              enSize={26}
              enTokens={[
                { text: "The first thing", at: 0.0 },
                { text: "done by", at: 0.44 },
                { text: "Satan", at: 0.60, gold: true },
                { text: "to", at: 1.02 },
                { text: "beautify", at: 1.50, gold: true },
                { text: "HARAM", at: 1.98, neg: true },
              ]}
              arLines={[
                [
                  { text: "فأول حاجة", at: 0.0, size: 50 },
                  { text: "عملها", at: 0.44, size: 48 },
                  { text: "الشيطان", at: 0.60, size: 60, gold: true },
                ],
                [
                  { text: "علشان", at: 1.02, size: 48 },
                  { text: "يزيّن", at: 1.50, size: 58, gold: true },
                  { text: "الحرام", at: 1.98, size: 68, neg: true },
                ],
              ]}
            />
          </div>

          <SideEditorialCallout
            side="left"
            offsetX={810}
            top={760}
            at={2.68}
            fadeOutAt={3.64}
            enText="HE CHANGED ITS NAME"
            arWords={[
              { text: "غيّر", at: 2.70, size: 68, gold: true },
              { text: "اسمه", at: 3.06, size: 64 },
            ]}
          />

          <div style={{ position: "absolute", left: 140, top: 0, width: 1080, height: 1920 }}>
            <ConnectedBilingualBlock
              top={565}
              fadeOutAt={6.12}
              enSize={25}
              enTokens={[
                { text: "and gave it a", at: 3.72 },
                { text: "nice, pleasant", at: 4.34, gold: true },
                { text: "name", at: 4.10 },
                { text: "loved by the soul!", at: 5.02, gold: true },
              ]}
              arLines={[
                [
                  { text: "وجاب له", at: 3.72, size: 48 },
                  { text: "اسم", at: 4.10, size: 50 },
                  { text: "لطيف", at: 4.34, size: 58, gold: true },
                  { text: "ظريف", at: 4.58, size: 58, gold: true },
                ],
                [
                  { text: "تحبّه", at: 5.02, size: 50 },
                  { text: "النفس", at: 5.44, size: 60, gold: true },
                  { text: "كده!", at: 5.68, size: 48 },
                ],
              ]}
            />
          </div>
        </div>

        {/* STATION 2 (worldX = 1320, worldY = -360): Bank Building */}
        <div style={{ position: "absolute", left: 1320, top: -360, width: 1080, height: 1920 }}>
          <div
            style={{
              position: "absolute",
              left: "50%",
              bottom: 245,
              width: 960,
              height: 933,
              transform: "translateX(-50%)",
              filter: "drop-shadow(0 30px 48px rgba(0,0,0,0.62))",
              zIndex: 10,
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

          <ConnectedBilingualBlock
            top={525}
            fadeOutAt={10.68}
            enSize={25}
            enTokens={[
              { text: "Imagine walking down the street", at: 6.88 },
              { text: "and seeing a huge billboard", at: 7.80, gold: true },
              { text: "that says...", at: 10.08 },
            ]}
            arLines={[
              [
                { text: "لو إنت ماشي في الشارع", at: 6.88, size: 48 },
                { text: "فلقيت يافطة كبيرة", at: 7.64, size: 52, gold: true },
              ],
              [{ text: "مكتوب عليها إيه؟", at: 10.08, size: 52 }],
            ]}
          />
        </div>
      </LivingCamera2D>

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
