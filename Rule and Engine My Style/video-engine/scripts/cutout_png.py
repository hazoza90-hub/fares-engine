"""Cut out #00FFFF cyan backgrounds from 2D cartoon assets into crisp RGBA PNGs.

Usage:
    python scripts/cutout_png.py <src_img> <dst_png> [<src_img2> <dst_png2> ...]
    python scripts/cutout_png.py --fix-steam <src_img> <dst_png>
    python scripts/cutout_png.py --pad 12 --fix-steam <src_img> <dst_png>
"""

import argparse
import os
import numpy as np
from PIL import Image
from scipy import ndimage


def cutout_cyan_to_png(
    src_path: str,
    dst_path: str,
    pad: int = 12,
    fix_steam: bool = False,
) -> None:
    img = Image.open(src_path).convert("RGBA")
    arr = np.array(img, dtype=np.float32)
    h, w, _ = arr.shape

    # Sample border pixels to find exact background RGB (handles slight generator variance)
    border = np.concatenate(
        [
            arr[0, :, :3],
            arr[-1, :, :3],
            arr[:, 0, :3],
            arr[:, -1, :3],
        ],
        axis=0,
    )
    bg_rgb = np.median(border, axis=0)

    rgb = arr[:, :, :3]
    dist = np.linalg.norm(rgb - bg_rgb[None, None, :], axis=2)

    # Remove both exterior background AND any enclosed pure-cyan holes (e.g. between arm and torso)
    bg_candidate = dist < 82.0
    pure_cyan_hole = (
        (rgb[:, :, 1] > 185) & (rgb[:, :, 2] > 185) & (rgb[:, :, 0] < 105)
    )
    labeled, _ = ndimage.label(bg_candidate)
    border_labels = set(
        np.unique(
            np.concatenate(
                [labeled[0, :], labeled[-1, :], labeled[:, 0], labeled[:, -1]]
            )
        )
    )
    border_labels.discard(0)
    exterior_bg = np.isin(labeled, list(border_labels)) | pure_cyan_hole

    # Build smooth anti-aliased alpha around the exterior background boundary
    near_bg = ndimage.binary_dilation(exterior_bg, iterations=2) & (~exterior_bg)

    alpha = np.full((h, w), 255.0, dtype=np.float32)
    alpha[exterior_bg] = 0.0

    # Smooth feather & cyan-despill on the 2px boundary band
    edge_dist = dist[near_bg]
    edge_alpha = np.clip((edge_dist - 42.0) / 72.0, 0.0, 1.0) * 255.0
    alpha[near_bg] = edge_alpha

    out = arr.copy()
    r, g, b = out[:, :, 0], out[:, :, 1], out[:, :, 2]
    cyan_excess = near_bg & ((g - r) > 25) & ((b - r) > 25)
    # Darken edge slightly toward the black ink outline to kill any cyan halo
    out[cyan_excess, 0] *= 0.45
    out[cyan_excess, 1] *= 0.25
    out[cyan_excess, 2] *= 0.25

    steam_fixed = 0
    if fix_steam:
        # Neutralize residual cyan tint inside translucent steam wisps and glass highlights
        # by shifting bright cyan-tinted pixels toward soft warm cream (#F4EEE4).
        opaque_mask = alpha > 20
        lum = 0.299 * out[:, :, 0] + 0.587 * out[:, :, 1] + 0.114 * out[:, :, 2]
        cyan_cast = (out[:, :, 2] - out[:, :, 0] > 8.0) | (
            out[:, :, 1] - out[:, :, 0] > 8.0
        )
        steam_mask = opaque_mask & cyan_cast & (lum > 110.0)
        steam_fixed = int(np.count_nonzero(steam_mask))

        if steam_fixed > 0:
            # Blend strength scales with how strongly cyan exceeds red
            excess = np.maximum(
                out[steam_mask, 2] - out[steam_mask, 0],
                out[steam_mask, 1] - out[steam_mask, 0],
            )
            strength = np.clip(excess / 42.0, 0.35, 1.0)
            target_lum = np.clip(lum[steam_mask] * 1.03, 0.0, 248.0)
            # Warm cream chromaticity ratio from #F4EEE4 (244, 238, 228)
            warm_r = np.clip(target_lum * (244.0 / 238.0), 0.0, 252.0)
            warm_g = np.clip(target_lum * 1.0, 0.0, 246.0)
            warm_b = np.clip(target_lum * (228.0 / 238.0), 0.0, 236.0)

            out[steam_mask, 0] = (
                out[steam_mask, 0] * (1.0 - strength) + warm_r * strength
            )
            out[steam_mask, 1] = (
                out[steam_mask, 1] * (1.0 - strength) + warm_g * strength
            )
            out[steam_mask, 2] = (
                out[steam_mask, 2] * (1.0 - strength) + warm_b * strength
            )

            # Soften alpha slightly on heavy cyan wisps near the outer edge
            outer_halo = ndimage.binary_dilation(exterior_bg, iterations=5) & steam_mask
            halo_excess = np.maximum(
                arr[outer_halo, 2] - arr[outer_halo, 0],
                arr[outer_halo, 1] - arr[outer_halo, 0],
            )
            fade = np.clip(1.0 - (halo_excess - 35.0) / 140.0, 0.45, 1.0)
            alpha[outer_halo] *= fade

    out[:, :, 3] = alpha

    # Auto-crop to non-transparent bounding box with clean padding
    ys, xs = np.where(alpha > 12)
    if len(ys) > 0:
        y0 = max(0, int(ys.min()) - pad)
        y1 = min(h, int(ys.max()) + pad + 1)
        x0 = max(0, int(xs.min()) - pad)
        x1 = min(w, int(xs.max()) + pad + 1)
        out = out[y0:y1, x0:x1]

    parent = os.path.dirname(os.path.abspath(dst_path))
    os.makedirs(parent, exist_ok=True)
    Image.fromarray(np.clip(out, 0, 255).astype(np.uint8), "RGBA").save(
        dst_path, "PNG"
    )
    extra = f" | fix-steam neutralized {steam_fixed} px" if fix_steam else ""
    print(f"Cutout saved: {dst_path} ({out.shape[1]}x{out.shape[0]}){extra}")


def main() -> None:
    parser = argparse.ArgumentParser(
        description="Remove #00FFFF cyan background from 2D assets."
    )
    parser.add_argument(
        "--pad", type=int, default=12, help="Padding pixels after auto-crop."
    )
    parser.add_argument(
        "--fix-steam",
        action="store_true",
        help="Neutralize cyan tint on steam/glass and warm it to soft cream (#F4EEE4).",
    )
    parser.add_argument(
        "pairs",
        nargs="+",
        help="Pairs of <src_image> <dst_png> paths.",
    )
    args = parser.parse_args()

    if len(args.pairs) % 2 != 0:
        parser.error("Provide an even number of paths: <src> <dst> [<src> <dst> ...].")

    for i in range(0, len(args.pairs), 2):
        cutout_cyan_to_png(
            args.pairs[i], args.pairs[i + 1], pad=args.pad, fix_steam=args.fix_steam
        )


if __name__ == "__main__":
    main()
