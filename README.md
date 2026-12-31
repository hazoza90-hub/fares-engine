# Fares Engine

**Remotion 4.0.242** Arabic Islamic Da'wah motion-graphics studio for **«الدعوة إلى الله / CALLING TO ALLAH»**.

Built around the locked isolated Espresso studio stage (`CornerSpotlightBackdrop`, `1080×1920` 9:16, `60fps`, `H.264`, `-14.0 LUFS`, zero music/chimes), reusable modular engine primitives, automated audio/asset scripts, and a shared 100% faceless transparent PNG library.

---

## Mandatory Reading Order (For AI Agents & Developers)

Before planning, generating assets, or editing code, read these three documents **in order**:

1. [`CHANNEL_STYLE_BIBLE.md`](CHANNEL_STYLE_BIBLE.md) — Single source of truth for visual identity, palette, framing, typography, pacing grammar, and audio rules.
2. [`Rule and Engine My Style/AGENT_PRODUCTION_RULES.md`](Rule%20and%20Engine%20My%20Style/AGENT_PRODUCTION_RULES.md) — The 8-step production pipeline, exact render commands, and hard bans.
3. [`Rule and Engine My Style/video-engine/README.md`](Rule%20and%20Engine%20My%20Style/video-engine/README.md) — Modular engine architecture, scripts, and CLI commands.

---

## Quick Setup After `git clone`

```powershell
cd "Rule and Engine My Style/video-engine"
npm install
python scripts/sync_assets.py
npx tsc --noEmit
```

---

## Repository Layout

```text
Fares Engine/
├── README.md                          # You are here
├── CHANNEL_STYLE_BIBLE.md             # Single source of truth (visual bible + external brief)
├── .gitignore
├── Assets/
│   ├── shared/                        # Tracked transparent PNG cutouts + channel branding
│   │   ├── branding/
│   │   ├── characters/
│   │   ├── hero/
│   │   ├── icons/
│   │   ├── logos_docs/
│   │   └── scenes/
│   └── videos/                        # Per-video raw archives (raw_flow & real_assets ignored)
├── sound Effect/
│   └── pro_sfx/                       # Tracked organic SFX WAVs synced to public/pro_sfx/
└── Rule and Engine My Style/
    ├── AGENT_PRODUCTION_RULES.md      # Lean 8-step production guide & hard bans
    ├── FORENSIC_REVERSE_ENGINEERING_PROTOCOL.md
    └── video-engine/                  # Remotion 4.0.242 project
        ├── public/audio/              # Word-timestamp JSONs tracked; *.wav excluded
        ├── scripts/                   # prepare_audio, cutout_png, measure_surface, sync_assets, render_video
        └── src/                       # Modular engine/, branding/, videos/, benchmarks/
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

## GitHub Push Rule

> **NEVER run `git push` automatically.** Only push when **explicitly ordered by the user**.
