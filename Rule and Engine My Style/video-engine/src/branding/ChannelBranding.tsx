import React from "react";
import { AbsoluteFill } from "remotion";
import { COLORS, ESPRESSO_BG, FONT_EN, FONT_QURAN } from "../engine";

// ============================================================================
// CHANNEL BRANDING IDENTITY — OPTION C (LUXURY TYPOGRAPHY)
// "الدعوة إلى الله" / "CALLING TO ALLAH"
// Dark Espresso (#442B1D -> #21140D) + Warm Sand Gold (#F5D8A8) + Cream (#FAF5EE)
// 100% Vector-Crisp Arabic Calligraphy (Amiri Bold) + Inter Semibold!
// ============================================================================

const GoldOrnamentDivider: React.FC<{ width: number }> = ({ width }) => (
  <svg width={width} height="28" viewBox="0 0 420 28" fill="none">
    <defs>
      <linearGradient id="goldLineL" x1="0" y1="14" x2="180" y2="14" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#F5D8A8" stopOpacity="0" />
        <stop offset="100%" stopColor="#F5D8A8" stopOpacity="0.95" />
      </linearGradient>
      <linearGradient id="goldLineR" x1="240" y1="14" x2="420" y2="14" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#F5D8A8" stopOpacity="0.95" />
        <stop offset="100%" stopColor="#F5D8A8" stopOpacity="0" />
      </linearGradient>
    </defs>
    <line x1="0" y1="14" x2="182" y2="14" stroke="url(#goldLineL)" strokeWidth="2.5" strokeLinecap="round" />
    <line x1="238" y1="14" x2="420" y2="14" stroke="url(#goldLineR)" strokeWidth="2.5" strokeLinecap="round" />
    {/* Classic 8-point Islamic geometric star center */}
    <g transform="translate(210, 14)">
      <rect x="-7" y="-7" width="14" height="14" fill="#F5D8A8" transform="rotate(45)" />
      <rect x="-7" y="-7" width="14" height="14" fill="#F5D8A8" opacity="0.85" />
      <circle cx="0" cy="0" r="3" fill="#2C1B12" />
    </g>
  </svg>
);

const SubtleIslamicArchHalo: React.FC<{ size: number; opacity?: number }> = ({ size, opacity = 0.16 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 1000 1000"
    style={{
      position: "absolute",
      left: "50%",
      top: "50%",
      transform: "translate(-50%, -50%)",
      opacity,
      pointerEvents: "none",
    }}
  >
    <defs>
      <radialGradient id="warmHalo" cx="50%" cy="48%" r="50%">
        <stop offset="0%" stopColor="#F5D8A8" stopOpacity="0.45" />
        <stop offset="55%" stopColor="#C9A25B" stopOpacity="0.12" />
        <stop offset="100%" stopColor="#442B1D" stopOpacity="0" />
      </radialGradient>
    </defs>
    <circle cx="500" cy="500" r="460" fill="url(#warmHalo)" />
    <circle cx="500" cy="500" r="415" fill="none" stroke="#F5D8A8" strokeWidth="1.5" strokeDasharray="6 10" opacity="0.55" />
    {/* Subtle 8-pointed star watermark behind typography */}
    <g transform="translate(500,500)" opacity="0.22">
      <rect x="-235" y="-235" width="470" height="470" fill="none" stroke="#F5D8A8" strokeWidth="2" />
      <rect x="-235" y="-235" width="470" height="470" fill="none" stroke="#F5D8A8" strokeWidth="2" transform="rotate(45)" />
    </g>
  </svg>
);

// 1. SQUARE 1:1 (2048x2048) — YouTube / Instagram / TikTok / WhatsApp Avatar
export const ChannelLogoSquare: React.FC = () => {
  return (
    <AbsoluteFill
      style={{
        background: ESPRESSO_BG,
        alignItems: "center",
        justifyContent: "center",
        overflow: "hidden",
      }}
    >
      <SubtleIslamicArchHalo size={1850} opacity={0.28} />

      {/* Inner luxury double frame (safe inside both square & auto-cropped circle!) */}
      <div
        style={{
          position: "absolute",
          inset: 110,
          borderRadius: 68,
          border: "2.5px solid rgba(245,216,168,0.28)",
          pointerEvents: "none",
        }}
      />

      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 34,
          zIndex: 10,
          padding: "0 120px",
        }}
      >
        {/* Top subtle crest star */}
        <svg width="64" height="64" viewBox="0 0 64 64">
          <g transform="translate(32,32)">
            <rect x="-13" y="-13" width="26" height="26" fill="none" stroke="#F5D8A8" strokeWidth="2.5" />
            <rect x="-13" y="-13" width="26" height="26" fill="none" stroke="#F5D8A8" strokeWidth="2.5" transform="rotate(45)" />
            <circle cx="0" cy="0" r="5" fill="#F5D8A8" />
          </g>
        </svg>

        {/* Main Arabic Calligraphy Title */}
        <div
          style={{
            fontFamily: FONT_QURAN,
            fontWeight: 700,
            fontSize: 255,
            lineHeight: 1.28,
            direction: "rtl",
            textAlign: "center",
            background: "linear-gradient(180deg, #FFF7E8 0%, #F5D8A8 52%, #C99B52 100%)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            filter: "drop-shadow(0 14px 36px rgba(0,0,0,0.68)) drop-shadow(0 0 42px rgba(245,216,168,0.28))",
            whiteSpace: "nowrap",
          }}
        >
          الدعوة إلى الله
        </div>

        <GoldOrnamentDivider width={740} />

        {/* English Subtitle */}
        <div
          style={{
            fontFamily: FONT_EN,
            fontWeight: 600,
            fontSize: 56,
            letterSpacing: "14px",
            color: COLORS.creamText,
            opacity: 0.9,
            textTransform: "uppercase",
            textShadow: "0 6px 20px rgba(0,0,0,0.6)",
          }}
        >
          CALLING TO ALLAH
        </div>
      </div>

      {/* Soft cinematic vignette */}
      <AbsoluteFill
        style={{
          background: "radial-gradient(circle at 50% 50%, rgba(0,0,0,0) 55%, rgba(12,6,3,0.48) 100%)",
          pointerEvents: "none",
        }}
      />
    </AbsoluteFill>
  );
};

// 2. CIRCULAR PROFILE BADGE (2048x2048) — Crisp Double Gold Ring + Transparent Outside
export const ChannelLogoCircle: React.FC = () => {
  return (
    <AbsoluteFill
      style={{
        backgroundColor: "transparent",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <div
        style={{
          width: 1940,
          height: 1940,
          borderRadius: "50%",
          background: ESPRESSO_BG,
          position: "relative",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          overflow: "hidden",
          boxShadow: "0 24px 60px rgba(0,0,0,0.55)",
          border: "14px solid #F5D8A8",
        }}
      >
        <SubtleIslamicArchHalo size={1780} opacity={0.30} />

        {/* Delicate inner gold ring */}
        <div
          style={{
            position: "absolute",
            inset: 38,
            borderRadius: "50%",
            border: "3px solid rgba(245,216,168,0.45)",
            pointerEvents: "none",
          }}
        />

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 28,
            zIndex: 10,
            marginTop: -12,
          }}
        >
          <svg width="60" height="60" viewBox="0 0 64 64">
            <g transform="translate(32,32)">
              <rect x="-12" y="-12" width="24" height="24" fill="none" stroke="#F5D8A8" strokeWidth="2.5" />
              <rect x="-12" y="-12" width="24" height="24" fill="none" stroke="#F5D8A8" strokeWidth="2.5" transform="rotate(45)" />
              <circle cx="0" cy="0" r="4.5" fill="#F5D8A8" />
            </g>
          </svg>

          <div
            style={{
              fontFamily: FONT_QURAN,
              fontWeight: 700,
              fontSize: 238,
              lineHeight: 1.28,
              direction: "rtl",
              textAlign: "center",
              background: "linear-gradient(180deg, #FFF7E8 0%, #F5D8A8 52%, #C99B52 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              filter: "drop-shadow(0 12px 32px rgba(0,0,0,0.68)) drop-shadow(0 0 40px rgba(245,216,168,0.3))",
              whiteSpace: "nowrap",
            }}
          >
            الدعوة إلى الله
          </div>

          <GoldOrnamentDivider width={680} />

          <div
            style={{
              fontFamily: FONT_EN,
              fontWeight: 600,
              fontSize: 50,
              letterSpacing: "13px",
              color: COLORS.creamText,
              opacity: 0.92,
              textTransform: "uppercase",
              textShadow: "0 6px 20px rgba(0,0,0,0.6)",
            }}
          >
            CALLING TO ALLAH
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// 3. WIDESCREEN BANNER 16:9 (2560x1440) — YouTube / Social Channel Cover (Mobile & Desktop Safe Zone!)
export const ChannelBanner16x9: React.FC = () => {
  return (
    <AbsoluteFill
      style={{
        background: ESPRESSO_BG,
        alignItems: "center",
        justifyContent: "center",
        overflow: "hidden",
      }}
    >
      <SubtleIslamicArchHalo size={1550} opacity={0.26} />

      {/* Subtle architectural dot texture */}
      <svg width="2560" height="1440" style={{ position: "absolute", inset: 0, opacity: 0.05 }}>
        <defs>
          <pattern id="bannerDots" width="90" height="90" patternUnits="userSpaceOnUse">
            <circle cx="45" cy="45" r="2" fill="#F5D8A8" />
          </pattern>
        </defs>
        <rect width="2560" height="1440" fill="url(#bannerDots)" />
      </svg>

      {/* Clean horizontal accent borders framing the YouTube safe-zone band */}
      <div
        style={{
          position: "absolute",
          left: 160,
          right: 160,
          top: 90,
          bottom: 90,
          border: "2px solid rgba(245,216,168,0.20)",
          borderRadius: 36,
          pointerEvents: "none",
        }}
      />

      {/* Centered Safe-Zone Block (fits inside YouTube's 1546x423 mobile+desktop safe area!) */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 20,
          zIndex: 10,
        }}
      >
        <div
          style={{
            fontFamily: FONT_QURAN,
            fontWeight: 700,
            fontSize: 196,
            lineHeight: 1.24,
            direction: "rtl",
            textAlign: "center",
            background: "linear-gradient(180deg, #FFF7E8 0%, #F5D8A8 52%, #C99B52 100%)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            filter: "drop-shadow(0 12px 32px rgba(0,0,0,0.68)) drop-shadow(0 0 42px rgba(245,216,168,0.32))",
            whiteSpace: "nowrap",
          }}
        >
          الدعوة إلى الله
        </div>

        <GoldOrnamentDivider width={660} />

        <div
          style={{
            fontFamily: FONT_EN,
            fontWeight: 600,
            fontSize: 42,
            letterSpacing: "14px",
            color: COLORS.creamText,
            opacity: 0.92,
            textTransform: "uppercase",
            textShadow: "0 5px 18px rgba(0,0,0,0.6)",
          }}
        >
          CALLING TO ALLAH
        </div>
      </div>

      <AbsoluteFill
        style={{
          background: "radial-gradient(circle at 50% 50%, rgba(0,0,0,0) 52%, rgba(12,6,3,0.52) 100%)",
          pointerEvents: "none",
        }}
      />
    </AbsoluteFill>
  );
};
