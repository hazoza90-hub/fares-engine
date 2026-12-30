# Fares Engine

**Remotion 4.0.242** Arabic Islamic Da'wah motion-graphics studio for **«الدعوة إلى الله / CALLING TO ALLAH»**.

Built around the locked 2.5D/3D Espresso visual identity (`LivingCamera3D`, `1080×1920` 9:16, `60fps`, `H.264`, `-14.0 LUFS`, zero background music), reusable engine primitives, automated audio/asset scripts, and shared transparent PNG cutout library.

---

## Mandatory Reading Order (For AI Agents & Developers)

Before planning, generating assets, or editing code, read these three documents **in order**:

1. [`CHANNEL_STYLE_BIBLE.md`](CHANNEL_STYLE_BIBLE.md) — Locked visual identity, typography, camera physics, colors, and branding rules.
2. [`Rule and Engine My Style/AGENT_PRODUCTION_RULES.md`](Rule%20and%20Engine%20My%20Style/AGENT_PRODUCTION_RULES.md) — The 8 mandatory production steps, forbidden list, and permanent workflow rules.
3. [`Rule and Engine My Style/video-engine/README.md`](Rule%20and%20Engine%20My%20Style/video-engine/README.md) — Engine architecture, scripts, commands, and `src/engine` primitives.

---

## Quick Setup After `git clone`

```powershell
cd "Rule and Engine My Style/video-engine"
npm install
python scripts/sync_assets.py
```

Verify TypeScript types:

```powershell
npx tsc --noEmit
```

---

## Repository Layout

```text
Fares Engine/
├── README.md                          # You are here
├── CHANNEL_STYLE_BIBLE.md             # Master style bible
├── .gitignore
├── Assets/
│   ├── shared/                        # Tracked transparent PNG cutouts + channel branding
│   │   ├── branding/
│   │   ├── characters/
│   │   ├── hero/
│   │   ├── icons/
│   │   ├── logos_docs/
│   │   └── scenes/
│   └── videos/                        # Per-video asset folders (raw_flow & real_assets ignored)
├── sound Effect/
│   └── pro_sfx/                       # Tracked organic SFX WAVs synced to public/pro_sfx/
└── Rule and Engine My Style/
    ├── AGENT_PRODUCTION_RULES.md      # Mandatory 8-step production guide
    ├── CHANNEL_STYLE_BIBLE.md         # Copy of style bible
    └── video-engine/                  # Remotion 4.0.242 project
        ├── public/audio/              # Word-timestamp JSONs tracked; *.wav excluded
        ├── scripts/                   # prepare_audio, cutout_png, measure_surface, sync_assets, render_video
        └── src/                       # Locked engine/ primitives, branding/, videos/
```

---

## Media & Large Files Policy

To keep this repository fast and lean, the following are **excluded from Git** via `.gitignore`:

- `public/audio/*.wav` — Normalized voiceover audio files. **Supply these locally** when rendering videos (word-level `*_timestamps.json` files *are* tracked).
- Rendered video files (`*.mp4`, `*.mov`, `*.mkv`, `*.avi`, `*.mpeg`, `my style videos/`, `fares montag/`).
- Raw source downloads & un-cutouts (`Assets/videos/*/raw_flow/`, `Assets/videos/*/real_assets/`, `Assets/shared/**/*.jpg`).
- Synced build copies (`Rule and Engine My Style/video-engine/public/assets/` and `public/pro_sfx/`) — regenerated anytime with `python scripts/sync_assets.py`.
- Dependencies & caches (`**/node_modules/`, `**/cache/`, `__pycache__/`).

---

## GitHub Push Rule (CRITICAL)

> **NEVER run `git push` or push updates to GitHub automatically.**
> Only push when **explicitly ordered by the user**.
