"""Measure the exact bounding box of a blank light/cream surface inside a PNG asset.

Used before printing Arabic typography in code over AI-drawn billboards, label tags, or books.

Usage:
    python scripts/measure_surface.py <png_path> [--max-y-ratio 0.35] [--json]
"""

import argparse
import json
import os
import numpy as np
from PIL import Image
from scipy import ndimage


def measure_light_surface(
    png_path: str,
    max_y_ratio: float = 0.35,
    min_brightness: float = 185.0,
    max_chroma: float = 70.0,
    safe_inset_px: int = 8,
) -> dict:
    img = Image.open(png_path).convert("RGBA")
    arr = np.array(img, dtype=np.float32)
    h, w, _ = arr.shape

    r, g, b, a = arr[:, :, 0], arr[:, :, 1], arr[:, :, 2], arr[:, :, 3]
    mean_rgb = (r + g + b) / 3.0
    chroma = np.maximum(np.maximum(r, g), b) - np.minimum(np.minimum(r, g), b)

    y_limit = max(1, min(h, int(round(h * max_y_ratio))))
    mask = np.zeros((h, w), dtype=bool)
    mask[:y_limit, :] = (
        (a[:y_limit, :] > 180.0)
        & (mean_rgb[:y_limit, :] >= min_brightness)
        & (chroma[:y_limit, :] <= max_chroma)
        & (r[:y_limit, :] >= b[:y_limit, :] - 8.0)
    )

    labeled, num = ndimage.label(mask)
    if num == 0:
        raise RuntimeError(
            f"No contiguous light/cream surface found in {png_path} (y < {max_y_ratio:.2f}*H)."
        )

    sizes = ndimage.sum(mask, labeled, index=np.arange(1, num + 1))
    best_label = int(np.argmax(sizes)) + 1
    comp = labeled == best_label

    ys, xs = np.where(comp)
    x0, x1 = int(xs.min()), int(xs.max())
    y0, y1 = int(ys.min()), int(ys.max())
    bw = x1 - x0 + 1
    bh = y1 - y0 + 1

    # Inner safe box eroded away from dark ink outlines
    sx0 = min(x1, x0 + safe_inset_px)
    sx1 = max(x0, x1 - safe_inset_px)
    sy0 = min(y1, y0 + safe_inset_px)
    sy1 = max(y0, y1 - safe_inset_px)
    sw = max(1, sx1 - sx0 + 1)
    sh = max(1, sy1 - sy0 + 1)

    def pct(val: float, denom: float) -> float:
        return round((val / denom) * 100.0, 2)

    return {
        "file": os.path.abspath(png_path),
        "image_size_px": {"width": w, "height": h},
        "max_y_ratio": max_y_ratio,
        "component_area_px": int(sizes[best_label - 1]),
        "bbox_px": {"x0": x0, "y0": y0, "x1": x1, "y1": y1, "width": bw, "height": bh},
        "bbox_pct": {
            "left": pct(x0, w),
            "top": pct(y0, h),
            "width": pct(bw, w),
            "height": pct(bh, h),
            "right": pct(x1 + 1, w),
            "bottom": pct(y1 + 1, h),
            "center_x": pct(x0 + bw / 2.0, w),
            "center_y": pct(y0 + bh / 2.0, h),
        },
        "safe_box_pct": {
            "left": pct(sx0, w),
            "top": pct(sy0, h),
            "width": pct(sw, w),
            "height": pct(sh, h),
        },
    }


def main() -> None:
    parser = argparse.ArgumentParser(
        description="Measure contiguous light/cream surface bounding box in pixels and %."
    )
    parser.add_argument("png_path", help="Path to PNG asset.")
    parser.add_argument(
        "--max-y-ratio",
        type=float,
        default=0.35,
        help="Search only top fraction of image height (default: 0.35; use 1.0 for centered tags/books).",
    )
    parser.add_argument(
        "--min-brightness",
        type=float,
        default=185.0,
        help="Minimum mean RGB brightness (default: 185).",
    )
    parser.add_argument(
        "--max-chroma",
        type=float,
        default=70.0,
        help="Maximum RGB channel spread (default: 70).",
    )
    parser.add_argument(
        "--safe-inset",
        type=int,
        default=8,
        help="Inset pixels for recommended inner safe box (default: 8).",
    )
    parser.add_argument("--json", action="store_true", help="Output raw JSON.")
    args = parser.parse_args()

    res = measure_light_surface(
        args.png_path,
        max_y_ratio=args.max_y_ratio,
        min_brightness=args.min_brightness,
        max_chroma=args.max_chroma,
        safe_inset_px=args.safe_inset,
    )

    if args.json:
        print(json.dumps(res, indent=2))
        return

    iw = res["image_size_px"]["width"]
    ih = res["image_size_px"]["height"]
    px = res["bbox_px"]
    pc = res["bbox_pct"]
    sf = res["safe_box_pct"]
    print(f"Surface measurement: {res['file']} ({iw}x{ih}px, max_y_ratio={res['max_y_ratio']})")
    print(f"  Area      : {res['component_area_px']} px")
    print(f"  BBox (px) : x={px['x0']}..{px['x1']} ({px['width']}px), y={px['y0']}..{px['y1']} ({px['height']}px)")
    print(f"  BBox (%)  : left={pc['left']}%, top={pc['top']}%, width={pc['width']}%, height={pc['height']}%")
    print(f"  Range (%) : x={pc['left']}%..{pc['right']}%, y={pc['top']}%..{pc['bottom']}% | center=({pc['center_x']}%, {pc['center_y']}%)")
    print(f"  Safe CSS  : left: \"{sf['left']}%\", top: \"{sf['top']}%\", width: \"{sf['width']}%\", height: \"{sf['height']}%\"")


if __name__ == "__main__":
    main()
