# Video Engine (`video-engine`)

Permanent **Remotion 4.0.242** studio for **«الدعوة إلى الله / CALLING TO ALLAH»** — isolated Espresso studio stage (`CornerSpotlightBackdrop`), bold Fares Cinema camera & transition grammar, kinetic Arabic-first typography, `1080×1920 @ 60fps` (`H.264`, `-14.0 LUFS`, zero music/chimes).

> **Required reading:** [`..\..\CHANNEL_STYLE_BIBLE.md`](..\..\CHANNEL_STYLE_BIBLE.md) (single source of truth) and [`..\AGENT_PRODUCTION_RULES.md`](..\AGENT_PRODUCTION_RULES.md) (8-step pipeline & hard bans).

## Folder Layout

```text
video-engine/
├── package.json              # Locked Remotion 4.0.242 + React 18.3.1 + TS 5.6.3
├── tsconfig.json
├── remotion.config.ts        # yuv420p, h264, Chrome executable
├── public/
│   ├── assets/               # Synced from Assets/shared/ by scripts/sync_assets.py
│   ├── pro_sfx/              # Synced from sound Effect/pro_sfx/
│   └── audio/                # Normalized -14.0 LUFS WAVs + Whisper timestamp JSONs
├── scripts/
│   ├── prepare_audio.py      # Smart silence trim + 2-pass -14.0 LUFS WAV + Whisper JSON
│   ├── cutout_png.py         # #00FFFF background remover (+ --fix-steam)
│   ├── measure_surface.py    # Pixel & % bbox measurement for blank AI surfaces
│   ├── sync_assets.py        # Sync Assets/shared/*.png (+ optional video slug) + pro_sfx
│   ├── extract_camera_track.py # Per-frame affine camera tracker for reference forensics
│   └── render_video.ps1      # QA still, 30fps Draft, patch splice, 60fps Master + ffprobe
└── src/
    ├── index.ts
    ├── Root.tsx              # Composition registrations
    ├── branding/             # Official channel branding components
    ├── engine/               # Modular reusable primitives (import from "../engine")
    │   ├── index.ts
    │   ├── tokens.ts         # Locked palette, fonts, curves, physics presets & types
    │   ├── Backdrop.tsx      # CornerSpotlightBackdrop, RackFocusBackdrop, mood layers
    │   ├── Camera.tsx        # CameraZoom, ZoomLanding, CameraImpulseBumps, track playback
    │   ├── Transitions.tsx   # AxisWhipSwap, DirectionalBlurFilter, wipes, cuts, iris, flash
    │   ├── Characters.tsx    # CharacterPoseSwap, FeatheredCutout, SelfGlowWrapper, props/cards
    │   ├── Typography.tsx    # PerWordBlurText, KineticTrackText, borderless QuranCard
    │   └── AudioLayer.tsx    # MasterAudioTrack, OrganicSfxLayer
    ├── videos/               # Active channel compositions
    │   ├── Video01HobAlshahawat.tsx
    │   ├── Video02TazyinAlharam.tsx
    │   └── Video03AlaayadSharia.tsx
    └── benchmarks/           # Forensic reference clones (benchmark-only modes)
        ├── Bench3ncczDub.tsx
        ├── BenchFaresMosques.tsx
        └── BenchFaresNiqab.tsx
```

## Notes on Backdrop & Transition Safety

- Default channel backdrop modes in `CornerSpotlightBackdrop`: **`espresso`**, **`crimson`**, and **`cream`** (100% borderless Warm Cream for Quran/Hadith/explanation).
- Benchmark modes (`blue`, `charcoal`, `crimsonStudio`, `white`) are **quarantined for benchmarks or explicit user requests only**.
- Always keep `CornerSpotlightBackdrop` **outside** every whip/blur wrapper.
- Every `AxisWhipSwap` requires **`9–24f @ 30fps` (`18–48f @ 60fps`) overlap** on the same axis.

## Core Commands

```powershell
# 1. Audio prep (smart silence trim + -14.0 LUFS 48kHz stereo + Whisper timestamps)
python scripts/prepare_audio.py "<input_audio>" "public/audio/<slug>.wav" "public/audio/<slug>_timestamps.json"

# 2. Cut out #00FFFF directly into Assets/shared/ (--fix-steam for glass/steam)
python scripts/cutout_png.py "<raw_img>" "..\..\Assets\shared\<bucket>\<name>.png"

# 3. Measure blank AI surface before printing Arabic text in code
python scripts/measure_surface.py "<png_path>" --max-y-ratio 0.35

# 4. Sync Assets/shared/ PNGs + pro_sfx into public/ (preserves public/audio/)
python scripts/sync_assets.py
python scripts/sync_assets.py --clean

# 5. Typecheck
npx tsc --noEmit

# 6. QA still
.\scripts\render_video.ps1 -CompId <CompId> -StillFrame <frame>

# 7. Fast Draft (486x864 @ 30fps, --scale=0.45, JPEG ultrafast)
.\scripts\render_video.ps1 -CompId <CompId30fps> -Draft

# 8. Frame-range preview & single-scene patch
.\scripts\render_video.ps1 -CompId <CompId> -Frames "1200-1800" -OutPath "<clip>.mp4"
.\scripts\render_video.ps1 -CompId <CompId> -Frames "1200-1800" -PatchBaseVideo "<old_final>.mp4" -OutPath "<new_final>.mp4"

# 9. Final Master (1080x1920 @ 60fps PNG) -> move approved file to my style videos/<NN_slug>/
.\scripts\render_video.ps1 -CompId <CompId> -OutPath "C:\Users\hazoz\OneDrive\Desktop\Social Media\Fares Engine\my style videos\<NN_slug>\<name>.mp4"
```
