"""Sync unified shared channel assets, optional video-specific assets, and organic SFX into video-engine/public/.

Usage:
    python scripts/sync_assets.py
    python scripts/sync_assets.py --clean
    python scripts/sync_assets.py 02_tazyin_alharam_riba
"""

import argparse
import os
import shutil
import sys

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
ENGINE_DIR = os.path.dirname(SCRIPT_DIR)
PUBLIC_DIR = os.path.join(ENGINE_DIR, "public")
SOCIAL_ROOT = os.path.abspath(os.path.join(ENGINE_DIR, "..", ".."))

SHARED_SUBDIRS = ("hero", "characters", "icons", "scenes", "logos_docs")
VIDEO_SUBDIRS = ("icons", "scenes", "real_assets")
ASSET_EXTS = {".png"}
SFX_EXTS = {".wav", ".mp3", ".ogg"}


def copy_if_changed(src: str, dst: str) -> bool:
    if os.path.isfile(dst):
        s_stat = os.stat(src)
        d_stat = os.stat(dst)
        if s_stat.st_size == d_stat.st_size and int(s_stat.st_mtime) == int(d_stat.st_mtime):
            return False
    shutil.copy2(src, dst)
    return True


def sync_flat_dir(src_dir: str, dst_dir: str, exts: set[str], seen: dict[str, str], label: str) -> tuple[int, int]:
    copied = 0
    total = 0
    if not os.path.isdir(src_dir):
        return (0, 0)

    os.makedirs(dst_dir, exist_ok=True)
    for name in sorted(os.listdir(src_dir)):
        src = os.path.join(src_dir, name)
        if not os.path.isfile(src):
            continue
        if os.path.splitext(name)[1].lower() not in exts:
            continue
        total += 1
        if name in seen:
            print(f"  [OVERRIDE] {name}: {label} overrides {seen[name]}")
        seen[name] = label
        if copy_if_changed(src, os.path.join(dst_dir, name)):
            copied += 1
    return (total, copied)


def main() -> None:
    parser = argparse.ArgumentParser(
        description=(
            "Sync unified Assets/shared/{hero,characters,icons,scenes,logos_docs} PNGs, "
            "optional Assets/videos/<slug> PNGs, and sound Effect/pro_sfx into public/."
        )
    )
    parser.add_argument(
        "video_slug",
        nargs="?",
        default=None,
        help="Optional folder name under Assets/videos/ (e.g. 02_tazyin_alharam_riba) to layer extra PNGs on top.",
    )
    parser.add_argument(
        "--clean",
        action="store_true",
        help="Remove existing public/assets before syncing (leaves public/audio untouched).",
    )
    args = parser.parse_args()

    shared_root = os.path.join(SOCIAL_ROOT, "Assets", "shared")
    sfx_root = os.path.join(SOCIAL_ROOT, "sound Effect", "pro_sfx")

    video_root = None
    if args.video_slug:
        video_root = os.path.join(SOCIAL_ROOT, "Assets", "videos", args.video_slug)
        if not os.path.isdir(video_root):
            print(f"ERROR: Video asset directory not found: {video_root}", file=sys.stderr)
            sys.exit(1)

    dst_assets = os.path.join(PUBLIC_DIR, "assets")
    dst_sfx = os.path.join(PUBLIC_DIR, "pro_sfx")
    os.makedirs(os.path.join(PUBLIC_DIR, "audio"), exist_ok=True)

    if args.clean and os.path.isdir(dst_assets):
        shutil.rmtree(dst_assets)
    os.makedirs(dst_assets, exist_ok=True)
    os.makedirs(dst_sfx, exist_ok=True)

    seen_assets: dict[str, str] = {}
    total_assets = 0
    copied_assets = 0

    print(f"Syncing unified Assets/shared library" + (f" + video slug: {args.video_slug}" if args.video_slug else ""))
    print(f"  Source root: {SOCIAL_ROOT}")
    print(f"  Target pub : {PUBLIC_DIR}")

    for sub in SHARED_SUBDIRS:
        label = f"shared/{sub}"
        t, c = sync_flat_dir(
            os.path.join(shared_root, sub),
            dst_assets,
            ASSET_EXTS,
            seen_assets,
            label,
        )
        print(f"  {label:<20}: {t:3d} PNGs ({c:3d} copied/updated)")
        total_assets += t
        copied_assets += c

    if video_root is not None:
        for sub in VIDEO_SUBDIRS:
            label = f"videos/{args.video_slug}/{sub}"
            t, c = sync_flat_dir(
                os.path.join(video_root, sub),
                dst_assets,
                ASSET_EXTS,
                seen_assets,
                label,
            )
            if t > 0:
                print(f"  {label:<20}: {t:3d} PNGs ({c:3d} copied/updated)")
            total_assets += t
            copied_assets += c

        # Also pick up any PNG assets placed directly in Assets/videos/<slug>/
        label = f"videos/{args.video_slug}"
        t, c = sync_flat_dir(
            video_root,
            dst_assets,
            ASSET_EXTS,
            seen_assets,
            label,
        )
        if t > 0:
            print(f"  {label:<20}: {t:3d} PNGs ({c:3d} copied/updated)")
        total_assets += t
        copied_assets += c

    seen_sfx: dict[str, str] = {}
    total_sfx, copied_sfx = sync_flat_dir(
        sfx_root, dst_sfx, SFX_EXTS, seen_sfx, "sound Effect/pro_sfx"
    )

    print(f"Synced assets : {total_assets} total PNGs ({copied_assets} copied/updated) -> {dst_assets}")
    print(f"Synced pro_sfx: {total_sfx} total ({copied_sfx} copied/updated) -> {dst_sfx}")
    print(f"Audio folder  : preserved at {os.path.join(PUBLIC_DIR, 'audio')}")


if __name__ == "__main__":
    main()
