#!/usr/bin/env python3
"""
Per-frame affine/similarity camera tracker for Fares Engine (Law 9).

Tracks true camera motion between every consecutive frame pair (f -> f+1) inside
each shot segment, yielding immune-to-clipping cumulative scale[f], tx[f], ty[f],
per-frame velocity (dScale, dTx, dTy), and inlier/confidence metrics.

Uses OpenCV (Shi-Tomasi + PyrLK + estimateAffinePartial2D) when `cv2` is
installed, and falls back seamlessly to a pure NumPy/SciPy implementation
(FFT phase-correlation coarse shift + 3-level pyramidal Lucas-Kanade sparse
optical flow + forward-backward check + deterministic RANSAC similarity fit).

CLI:
    python scripts/extract_camera_track.py <video_path> <out_json> [--shots "0-104,105-211,..."]
    python scripts/extract_camera_track.py --self-test
"""

from __future__ import annotations

import argparse
import json
import math
import os
import subprocess
import sys
import time
from typing import List, Optional, Tuple

import numpy as np
from scipy.ndimage import gaussian_filter, map_coordinates, maximum_filter, sobel

try:
    import cv2  # type: ignore

    HAS_CV2 = True
except ImportError:
    cv2 = None
    HAS_CV2 = False


# ---------------------------------------------------------------------------
# Video decoding via ffprobe + ffmpeg rawvideo pipe (supports AV1/H.264/etc.)
# ---------------------------------------------------------------------------
def probe_video(video_path: str) -> Tuple[int, int, float, int]:
    cmd = [
        "ffprobe",
        "-v",
        "error",
        "-select_streams",
        "v:0",
        "-show_entries",
        "stream=width,height,r_frame_rate,nb_frames",
        "-of",
        "json",
        video_path,
    ]
    out = subprocess.check_output(cmd, text=True)
    info = json.loads(out)["streams"][0]
    w = int(info["width"])
    h = int(info["height"])
    num, den = info["r_frame_rate"].split("/")
    fps = float(num) / float(den)
    nb_frames = int(info.get("nb_frames", 0))
    return w, h, fps, nb_frames


def load_gray_frames(video_path: str, work_w: int, work_h: int) -> np.ndarray:
    cmd = [
        "ffmpeg",
        "-v",
        "error",
        "-i",
        video_path,
        "-vf",
        f"scale={work_w}:{work_h}:flags=area",
        "-f",
        "rawvideo",
        "-pix_fmt",
        "gray",
        "-",
    ]
    raw = subprocess.check_output(cmd)
    frame_bytes = work_w * work_h
    n_frames = len(raw) // frame_bytes
    arr = np.frombuffer(raw[: n_frames * frame_bytes], dtype=np.uint8)
    return arr.reshape((n_frames, work_h, work_w))


# ---------------------------------------------------------------------------
# Shared geometry: deterministic RANSAC isotropic similarity fit
# Model around image center (cx, cy):
#   p1 - c = s * (p0 - c) + t
# ---------------------------------------------------------------------------
def fit_similarity_ls(
    p0: np.ndarray, p1: np.ndarray, cx: float, cy: float
) -> Tuple[float, float, float]:
    """Closed-form isotropic similarity least-squares (no rotation)."""
    c = np.array([cx, cy], dtype=np.float64)
    q0 = p0 - c
    q1 = p1 - c
    m0 = q0.mean(axis=0)
    m1 = q1.mean(axis=0)
    d0 = q0 - m0
    d1 = q1 - m1
    denom = float(np.sum(d0 * d0))
    if denom < 1e-6:
        return 1.0, float(m1[0] - m0[0]), float(m1[1] - m0[1])
    s = float(np.sum(d0 * d1) / denom)
    s = float(np.clip(s, 0.75, 1.35))
    t = m1 - s * m0
    return s, float(t[0]), float(t[1])


def ransac_similarity(
    p0: np.ndarray,
    p1: np.ndarray,
    cx: float,
    cy: float,
    thresh_px: float = 1.8,
    max_iters: int = 240,
    seed: int = 42,
) -> Tuple[float, float, float, np.ndarray]:
    """Deterministic RANSAC for isotropic similarity [scale, tx, ty] (4-DOF w/o rot)."""
    n = len(p0)
    if n < 3:
        return 1.0, 0.0, 0.0, np.zeros(n, dtype=bool)

    rng = np.random.default_rng(seed)
    c = np.array([cx, cy], dtype=np.float64)
    q0 = p0 - c
    q1 = p1 - c

    best_inliers = np.zeros(n, dtype=bool)
    best_count = -1
    best_err = 1e18

    # Fast vectorized pair sampling
    for _ in range(max_iters):
        idx = rng.choice(n, size=2, replace=False)
        a0, b0 = q0[idx[0]], q0[idx[1]]
        a1, b1 = q1[idx[0]], q1[idx[1]]
        dv0 = b0 - a0
        denom = float(np.dot(dv0, dv0))
        if denom < 16.0:  # Require points at least 4px apart
            continue
        s = float(np.dot(dv0, b1 - a1) / denom)
        if not (0.78 <= s <= 1.28):
            continue
        t = ((a1 + b1) - s * (a0 + b0)) * 0.5
        pred = s * q0 + t
        err = np.linalg.norm(pred - q1, axis=1)
        inl = err <= thresh_px
        cnt = int(inl.sum())
        if cnt > best_count or (cnt == best_count and float(err[inl].sum()) < best_err):
            best_count = cnt
            best_inliers = inl
            best_err = float(err[inl].sum()) if cnt > 0 else 1e18

    if best_count < 3:
        # Fallback: pure median translation with s=1.0
        diff = p1 - p0
        med = np.median(diff, axis=0)
        err = np.linalg.norm(diff - med, axis=1)
        inl = err <= max(thresh_px * 1.5, 3.0)
        return 1.0, float(med[0]), float(med[1]), inl

    # Two-pass LS refinement on inliers
    s, tx, ty = fit_similarity_ls(p0[best_inliers], p1[best_inliers], cx, cy)
    pred = s * q0 + np.array([tx, ty])
    err = np.linalg.norm(pred - q1, axis=1)
    inl2 = err <= thresh_px
    if int(inl2.sum()) >= 4:
        s, tx, ty = fit_similarity_ls(p0[inl2], p1[inl2], cx, cy)
        best_inliers = inl2

    return s, tx, ty, best_inliers


# ---------------------------------------------------------------------------
# Pure NumPy/SciPy backend: Shi-Tomasi + FFT Coarse Shift + Pyramidal LK
# ---------------------------------------------------------------------------
def build_pyramid(img_f: np.ndarray, levels: int = 3) -> List[np.ndarray]:
    pyr = [img_f]
    cur = img_f
    for _ in range(levels - 1):
        blur = gaussian_filter(cur, sigma=1.0)
        # Ensure clean 2x downsample
        h, w = blur.shape
        h2, w2 = (h // 2) * 2, (w // 2) * 2
        cur = blur[:h2:2, :w2:2]
        pyr.append(cur)
    return pyr


def phase_corr_shift(a: np.ndarray, b: np.ndarray) -> Tuple[float, float, float]:
    """Coarse translation (tx, ty) of b relative to a using high-pass phase corr."""
    ha = a - gaussian_filter(a, sigma=4.0)
    hb = b - gaussian_filter(b, sigma=4.0)
    h, w = ha.shape
    win = np.outer(np.hanning(h), np.hanning(w))
    fa = np.fft.rfft2(ha * win)
    fb = np.fft.rfft2(hb * win)
    cross = fb * np.conj(fa)
    mag = np.abs(cross)
    corr = np.fft.irfft2(cross / (mag + 1e-6), s=(h, w))
    iy, ix = np.unravel_index(np.argmax(corr), corr.shape)
    peak = float(corr[iy, ix])
    ty = iy if iy <= h // 2 else iy - h
    tx = ix if ix <= w // 2 else ix - w
    return float(tx), float(ty), peak


def detect_shi_tomasi(
    img_f: np.ndarray,
    max_corners: int = 320,
    min_dist: int = 9,
    border_frac: float = 0.04,
) -> np.ndarray:
    """Detect well-distributed Shi-Tomasi corners avoiding clipped outer borders."""
    h, w = img_f.shape
    gx = sobel(img_f, axis=1) / 8.0
    gy = sobel(img_f, axis=0) / 8.0
    sxx = gaussian_filter(gx * gx, sigma=1.4)
    syy = gaussian_filter(gy * gy, sigma=1.4)
    sxy = gaussian_filter(gx * gy, sigma=1.4)

    # Exact smaller eigenvalue of 2x2 structure tensor
    tr = sxx + syy
    disc = np.sqrt(np.maximum((sxx - syy) ** 2 + 4.0 * sxy * sxy, 0.0))
    resp = 0.5 * (tr - disc)

    # Suppress outer border to avoid screen-edge clipping bias
    bx = max(8, int(w * border_frac))
    by = max(8, int(h * border_frac))
    resp[:by, :] = 0.0
    resp[-by:, :] = 0.0
    resp[:, :bx] = 0.0
    resp[:, -bx:] = 0.0

    # Also detect strong edge-gradient points if corners are sparse (e.g. clean text)
    max_val = float(resp.max())
    if max_val < 1e-4:
        return np.zeros((0, 2), dtype=np.float64)

    local_max = resp == maximum_filter(resp, size=min_dist)
    thresh = max(max_val * 0.015, 0.8)
    ys, xs = np.where(local_max & (resp > thresh))
    if len(xs) == 0:
        return np.zeros((0, 2), dtype=np.float64)

    scores = resp[ys, xs]
    order = np.argsort(scores)[::-1][:max_corners]
    pts = np.stack([xs[order], ys[order]], axis=1).astype(np.float64)
    return pts


def lk_track_level(
    img0: np.ndarray,
    img1: np.ndarray,
    pts0: np.ndarray,
    init_pts1: np.ndarray,
    win_half: int = 7,
    iters: int = 6,
) -> Tuple[np.ndarray, np.ndarray]:
    """Vectorized patch-based Lucas-Kanade refinement at one pyramid level."""
    n = len(pts0)
    if n == 0:
        return init_pts1.copy(), np.zeros(0, dtype=bool)

    h, w = img0.shape
    gx = sobel(img0, axis=1) / 8.0
    gy = sobel(img0, axis=0) / 8.0

    offs = np.arange(-win_half, win_half + 1, dtype=np.float64)
    ox, oy = np.meshgrid(offs, offs)
    ox = ox.ravel()
    oy = oy.ravel()
    m = len(ox)

    # Sample template patches and gradients once
    sx = pts0[:, 0:1] + ox[None, :]  # (n, m)
    sy = pts0[:, 1:2] + oy[None, :]
    t0 = map_coordinates(img0, [sy.ravel(), sx.ravel()], order=1, mode="nearest").reshape(n, m)
    ix = map_coordinates(gx, [sy.ravel(), sx.ravel()], order=1, mode="nearest").reshape(n, m)
    iy = map_coordinates(gy, [sy.ravel(), sx.ravel()], order=1, mode="nearest").reshape(n, m)

    # Structure matrix G = sum([ix, iy]^T [ix, iy])
    gxx = np.sum(ix * ix, axis=1)
    gyy = np.sum(iy * iy, axis=1)
    gxy = np.sum(ix * iy, axis=1)
    det = gxx * gyy - gxy * gxy
    valid = (det > 1.0) & (pts0[:, 0] >= 2) & (pts0[:, 0] <= w - 3) & (pts0[:, 1] >= 2) & (pts0[:, 1] <= h - 3)

    pts1 = init_pts1.copy()
    safe_det = np.where(valid, det, 1.0)

    for _ in range(iters):
        tx = pts1[:, 0:1] + ox[None, :]
        ty = pts1[:, 1:2] + oy[None, :]
        i1 = map_coordinates(img1, [ty.ravel(), tx.ravel()], order=1, mode="nearest").reshape(n, m)
        it = i1 - t0
        bx = -np.sum(ix * it, axis=1)
        by = -np.sum(iy * it, axis=1)
        dx = (gyy * bx - gxy * by) / safe_det
        dy = (-gxy * bx + gxx * by) / safe_det
        dx = np.where(valid, np.clip(dx, -6.0, 6.0), 0.0)
        dy = np.where(valid, np.clip(dy, -6.0, 6.0), 0.0)
        pts1[:, 0] += dx
        pts1[:, 1] += dy

    # Check bounds and residual similarity
    inb = (
        valid
        & (pts1[:, 0] >= 2)
        & (pts1[:, 0] <= w - 3)
        & (pts1[:, 1] >= 2)
        & (pts1[:, 1] <= h - 3)
    )
    tx = pts1[:, 0:1] + ox[None, :]
    ty = pts1[:, 1:2] + oy[None, :]
    i1_final = map_coordinates(img1, [ty.ravel(), tx.ravel()], order=1, mode="nearest").reshape(n, m)
    sad = np.mean(np.abs(i1_final - t0), axis=1)
    good = inb & (sad < 28.0)
    return pts1, good


def pyr_lk_track(
    pyr0: List[np.ndarray],
    pyr1: List[np.ndarray],
    pts0: np.ndarray,
    init_shift: Tuple[float, float] = (0.0, 0.0),
    win_half: int = 7,
) -> Tuple[np.ndarray, np.ndarray]:
    levels = len(pyr0)
    pts1 = pts0.copy()
    pts1[:, 0] += init_shift[0]
    pts1[:, 1] += init_shift[1]
    alive = np.ones(len(pts0), dtype=bool)
    for lvl in range(levels - 1, -1, -1):
        sc = float(2**lvl)
        p0_l = pts0 / sc
        p1_l = pts1 / sc
        p1_new, ok = lk_track_level(pyr0[lvl], pyr1[lvl], p0_l, p1_l, win_half=win_half, iters=6)
        pts1 = p1_new * sc
        alive &= ok
    return pts1, alive


def track_pair_numpy(
    g0: np.ndarray,
    g1: np.ndarray,
    seed: int = 0,
) -> dict:
    h, w = g0.shape
    cx, cy = w * 0.5, h * 0.5
    f0 = g0.astype(np.float64)
    f1 = g1.astype(np.float64)

    # Check if frames are virtually identical (skip heavy math)
    mad = float(np.mean(np.abs(f1 - f0)))
    if mad < 0.05:
        return {
            "s": 1.0,
            "tx": 0.0,
            "ty": 0.0,
            "inliers": 0,
            "total_tracks": 0,
            "inlier_ratio": 1.0,
            "confidence": 1.0,
            "mad": mad,
            "method": "numpy_static",
        }

    # Edge-enhanced channel reduces radial spotlight drift bias
    p0_pts = detect_shi_tomasi(f0, max_corners=340, min_dist=9, border_frac=0.04)
    if len(p0_pts) < 6:
        return {
            "s": 1.0,
            "tx": 0.0,
            "ty": 0.0,
            "inliers": 0,
            "total_tracks": int(len(p0_pts)),
            "inlier_ratio": 0.0,
            "confidence": 0.0,
            "mad": mad,
            "method": "numpy_low_features",
        }

    pyr0 = build_pyramid(f0, levels=4)
    pyr1 = build_pyramid(f1, levels=4)

    # Coarse translation hint at pyramid level 2 for fast whip-pans
    l2_tx, l2_ty, peak = phase_corr_shift(pyr0[2], pyr1[2])
    init_shift = (l2_tx * 4.0, l2_ty * 4.0) if peak > 0.06 else (0.0, 0.0)

    # Try BOTH zero-init and coarse-init; pick whichever has more FB-consistent tracks
    def run_fb(shift: Tuple[float, float]) -> Tuple[np.ndarray, np.ndarray, np.ndarray]:
        p1_fwd, ok_fwd = pyr_lk_track(pyr0, pyr1, p0_pts, init_shift=shift, win_half=7)
        p0_bwd, ok_bwd = pyr_lk_track(pyr1, pyr0, p1_fwd, init_shift=(-shift[0], -shift[1]), win_half=7)
        fb_err = np.linalg.norm(p0_bwd - p0_pts, axis=1)
        keep = ok_fwd & ok_bwd & (fb_err < 1.6)
        return p0_pts[keep], p1_fwd[keep], keep

    a0, a1, _ = run_fb((0.0, 0.0))
    if init_shift != (0.0, 0.0) and (abs(init_shift[0]) > 4.0 or abs(init_shift[1]) > 4.0):
        b0, b1, _ = run_fb(init_shift)
        if len(b0) > len(a0):
            good0, good1 = b0, b1
        else:
            good0, good1 = a0, a1
    else:
        good0, good1 = a0, a1

    total_tracks = len(good0)
    if total_tracks < 4:
        # Fallback pure phase correlation
        s, tx, ty = 1.0, init_shift[0], init_shift[1]
        return {
            "s": s,
            "tx": tx,
            "ty": ty,
            "inliers": 0,
            "total_tracks": total_tracks,
            "inlier_ratio": 0.0,
            "confidence": float(np.clip(peak, 0.0, 1.0) * 0.4),
            "mad": mad,
            "method": "numpy_phase_fallback",
        }

    s, tx, ty, inl = ransac_similarity(good0, good1, cx, cy, thresh_px=1.6, max_iters=260, seed=seed)
    n_inl = int(inl.sum())
    ratio = n_inl / max(1, total_tracks)
    conf = float(np.clip((n_inl / 40.0) * 0.6 + ratio * 0.4, 0.0, 1.0))

    return {
        "s": float(s),
        "tx": float(tx),
        "ty": float(ty),
        "inliers": n_inl,
        "total_tracks": total_tracks,
        "inlier_ratio": float(round(ratio, 4)),
        "confidence": float(round(conf, 4)),
        "mad": float(round(mad, 4)),
        "method": "numpy_pyrlk_ransac",
    }


# ---------------------------------------------------------------------------
# OpenCV backend (used automatically when cv2 is installed)
# ---------------------------------------------------------------------------
def track_pair_cv2(g0: np.ndarray, g1: np.ndarray) -> dict:
    h, w = g0.shape
    cx, cy = w * 0.5, h * 0.5
    mad = float(np.mean(np.abs(g1.astype(np.float32) - g0.astype(np.float32))))
    if mad < 0.05:
        return {
            "s": 1.0,
            "tx": 0.0,
            "ty": 0.0,
            "inliers": 0,
            "total_tracks": 0,
            "inlier_ratio": 1.0,
            "confidence": 1.0,
            "mad": mad,
            "method": "cv2_static",
        }

    mask = np.zeros_like(g0)
    bx, by = max(8, int(w * 0.04)), max(8, int(h * 0.04))
    mask[by : h - by, bx : w - bx] = 255
    p0 = cv2.goodFeaturesToTrack(g0, maxCorners=400, qualityLevel=0.015, minDistance=9, mask=mask)
    if p0 is None or len(p0) < 6:
        return {
            "s": 1.0,
            "tx": 0.0,
            "ty": 0.0,
            "inliers": 0,
            "total_tracks": 0,
            "inlier_ratio": 0.0,
            "confidence": 0.0,
            "mad": mad,
            "method": "cv2_low_features",
        }
    lk_params = dict(
        winSize=(21, 21),
        maxLevel=4,
        criteria=(cv2.TERM_CRITERIA_EPS | cv2.TERM_CRITERIA_COUNT, 30, 0.01),
    )
    p1, st1, _ = cv2.calcOpticalFlowPyrLK(g0, g1, p0, None, **lk_params)
    p0r, st2, _ = cv2.calcOpticalFlowPyrLK(g1, g0, p1, None, **lk_params)
    fb = np.linalg.norm((p0 - p0r).reshape(-1, 2), axis=1)
    keep = (st1.ravel() == 1) & (st2.ravel() == 1) & (fb < 1.5)
    good0 = p0[keep].reshape(-1, 2).astype(np.float64)
    good1 = p1[keep].reshape(-1, 2).astype(np.float64)
    if len(good0) < 4:
        return {
            "s": 1.0,
            "tx": 0.0,
            "ty": 0.0,
            "inliers": 0,
            "total_tracks": len(good0),
            "inlier_ratio": 0.0,
            "confidence": 0.0,
            "mad": mad,
            "method": "cv2_insufficient_tracks",
        }

    # Estimate partial 2D affine centered at (cx, cy)
    mat, inliers = cv2.estimateAffinePartial2D(
        good0 - [cx, cy],
        good1 - [cx, cy],
        method=cv2.RANSAC,
        ransacReprojThreshold=1.6,
        maxIters=1000,
    )
    if mat is None or inliers is None:
        return {
            "s": 1.0,
            "tx": 0.0,
            "ty": 0.0,
            "inliers": 0,
            "total_tracks": len(good0),
            "inlier_ratio": 0.0,
            "confidence": 0.0,
            "mad": mad,
            "method": "cv2_ransac_fail",
        }
    s = float(np.sqrt(mat[0, 0] ** 2 + mat[1, 0] ** 2))
    tx = float(mat[0, 2])
    ty = float(mat[1, 2])
    n_inl = int(inliers.sum())
    ratio = n_inl / max(1, len(good0))
    conf = float(np.clip((n_inl / 50.0) * 0.6 + ratio * 0.4, 0.0, 1.0))
    return {
        "s": float(np.clip(s, 0.75, 1.35)),
        "tx": tx,
        "ty": ty,
        "inliers": n_inl,
        "total_tracks": len(good0),
        "inlier_ratio": float(round(ratio, 4)),
        "confidence": float(round(conf, 4)),
        "mad": float(round(mad, 4)),
        "method": "cv2_pyrlk_affine",
    }


def parse_shots(shots_str: Optional[str], total_frames: int) -> List[Tuple[int, int]]:
    if not shots_str:
        return [(0, total_frames - 1)]
    segs: List[Tuple[int, int]] = []
    for part in shots_str.split(","):
        part = part.strip()
        if not part:
            continue
        a, b = part.split("-")
        s, e = max(0, int(a)), min(total_frames - 1, int(b))
        if e >= s:
            segs.append((s, e))
    return segs


def self_test() -> int:
    """Verify exact recovery of known similarity warp (scale, tx, ty)."""
    h, w = 540, 304
    rng = np.random.default_rng(123)
    img0 = np.full((h, w), 80.0, dtype=np.float64)
    # Draw crisp random rectangles & crosses (simulating vector graphics + text)
    for _ in range(45):
        x0 = int(rng.integers(15, w - 55))
        y0 = int(rng.integers(15, h - 55))
        rw = int(rng.integers(16, 48))
        rh = int(rng.integers(12, 42))
        val = float(rng.choice([15, 220, 245, 35]))
        img0[y0 : y0 + rh, x0 : x0 + rw] = val
    img0 = gaussian_filter(img0, sigma=0.6)

    true_s, true_tx, true_ty = 1.045, 11.5, -7.25
    cx, cy = w * 0.5, h * 0.5
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float64)
    src_x = (xx - cx - true_tx) / true_s + cx
    src_y = (yy - cy - true_ty) / true_s + cy
    img1 = map_coordinates(img0, [src_y, src_x], order=1, mode="nearest")

    g0 = np.clip(img0, 0, 255).astype(np.uint8)
    g1 = np.clip(img1, 0, 255).astype(np.uint8)
    res = track_pair_cv2(g0, g1) if HAS_CV2 else track_pair_numpy(g0, g1, seed=1)
    print(f"[SELF-TEST] Backend: {'cv2' if HAS_CV2 else 'numpy/scipy'}")
    print(f"  True: s={true_s:.5f} tx={true_tx:+.3f} ty={true_ty:+.3f}")
    print(f"  Est : s={res['s']:.5f} tx={res['tx']:+.3f} ty={res['ty']:+.3f} (inl={res['inliers']}/{res['total_tracks']}, conf={res['confidence']})")
    ok = (
        abs(res["s"] - true_s) < 0.004
        and abs(res["tx"] - true_tx) < 0.6
        and abs(res["ty"] - true_ty) < 0.6
    )
    print(f"  Result: {'PASS' if ok else 'FAIL'}")
    return 0 if ok else 1


def main() -> int:
    parser = argparse.ArgumentParser(description="Per-frame affine/similarity camera tracker (Law 9).")
    parser.add_argument("video_path", nargs="?", help="Input video file path")
    parser.add_argument("out_json", nargs="?", help="Output JSON path")
    parser.add_argument("--shots", default=None, help='Comma-separated inclusive frame segments, e.g. "0-104,105-211"')
    parser.add_argument("--scale-width", type=int, default=380, help="Working width for tracking (default: 380)")
    parser.add_argument("--self-test", action="store_true", help="Run synthetic similarity accuracy test")
    args = parser.parse_args()

    if args.self_test:
        return self_test()

    if not args.video_path or not args.out_json:
        parser.error("video_path and out_json are required unless --self-test is passed.")

    t0 = time.time()
    src_w, src_h, fps, _ = probe_video(args.video_path)
    work_w = min(src_w, args.scale_width)
    work_h = int(round(src_h * work_w / src_w))
    px_to_src = src_w / float(work_w)

    print(f"[extract_camera_track] Video: {args.video_path} ({src_w}x{src_h} @ {fps:.3f}fps)")
    print(f"[extract_camera_track] Backend: {'OpenCV (cv2)' if HAS_CV2 else 'Pure NumPy/SciPy (PyrLK+RANSAC)'}")
    print(f"[extract_camera_track] Working res: {work_w}x{work_h} (px->src scale={px_to_src:.3f})")

    frames = load_gray_frames(args.video_path, work_w, work_h)
    n_frames = len(frames)
    shots = parse_shots(args.shots, n_frames)
    print(f"[extract_camera_track] Loaded {n_frames} frames; tracking {len(shots)} shot segment(s).")

    shot_results = []
    for idx, (s_f, e_f) in enumerate(shots):
        cum_scale = 1.0
        cum_tx = 0.0
        cum_ty = 0.0
        records = [
            {
                "f": s_f,
                "step_scale": 1.0,
                "step_tx_px": 0.0,
                "step_ty_px": 0.0,
                "cum_scale": 1.0,
                "cum_tx_px": 0.0,
                "cum_ty_px": 0.0,
                "cum_tx_pct": 0.0,
                "cum_ty_pct": 0.0,
                "dScale": 0.0,
                "dTx_pct": 0.0,
                "dTy_pct": 0.0,
                "inliers": 0,
                "total_tracks": 0,
                "inlier_ratio": 1.0,
                "confidence": 1.0,
                "method": "anchor",
            }
        ]
        prev_scale, prev_tx_pct, prev_ty_pct = 1.0, 0.0, 0.0

        for f in range(s_f, e_f):
            if HAS_CV2:
                step = track_pair_cv2(frames[f], frames[f + 1])
            else:
                step = track_pair_numpy(frames[f], frames[f + 1], seed=f + 1)

            st_s = step["s"]
            st_tx_src = step["tx"] * px_to_src
            st_ty_src = step["ty"] * px_to_src

            # Guard against single-frame low-confidence glitches (e.g., hard cut/word flash)
            if step["confidence"] < 0.12:
                eff_s, eff_tx, eff_ty = 1.0, 0.0, 0.0
            else:
                eff_s, eff_tx, eff_ty = st_s, st_tx_src, st_ty_src

            # Compose cumulative similarity around center:
            # p_{f+1} = s_step * p_f + t_step = (s_step * s_cum) * p_0 + (s_step * t_cum + t_step)
            cum_scale = eff_s * cum_scale
            cum_tx = eff_s * cum_tx + eff_tx
            cum_ty = eff_s * cum_ty + eff_ty

            cum_tx_pct = (cum_tx / src_w) * 100.0
            cum_ty_pct = (cum_ty / src_h) * 100.0

            records.append(
                {
                    "f": f + 1,
                    "step_scale": round(eff_s, 6),
                    "step_tx_px": round(eff_tx, 3),
                    "step_ty_px": round(eff_ty, 3),
                    "cum_scale": round(cum_scale, 5),
                    "cum_tx_px": round(cum_tx, 2),
                    "cum_ty_px": round(cum_ty, 2),
                    "cum_tx_pct": round(cum_tx_pct, 4),
                    "cum_ty_pct": round(cum_ty_pct, 4),
                    "dScale": round(cum_scale - prev_scale, 6),
                    "dTx_pct": round(cum_tx_pct - prev_tx_pct, 4),
                    "dTy_pct": round(cum_ty_pct - prev_ty_pct, 4),
                    "inliers": step["inliers"],
                    "total_tracks": step["total_tracks"],
                    "inlier_ratio": step["inlier_ratio"],
                    "confidence": step["confidence"],
                    "method": step["method"],
                }
            )
            prev_scale, prev_tx_pct, prev_ty_pct = cum_scale, cum_tx_pct, cum_ty_pct

        scales = [r["cum_scale"] for r in records]
        confs = [r["confidence"] for r in records[1:]] or [1.0]
        summary = {
            "shot_index": idx,
            "start_frame": s_f,
            "end_frame": e_f,
            "duration_frames": e_f - s_f + 1,
            "min_scale": round(min(scales), 4),
            "max_scale": round(max(scales), 4),
            "end_scale": round(scales[-1], 4),
            "zoom_ratio": round(max(scales) / max(1e-6, min(scales)), 4),
            "mean_confidence": round(float(np.mean(confs)), 3),
            "frames": records,
        }
        shot_results.append(summary)
        print(
            f"  Shot {idx:02d} [f{s_f:04d}-f{e_f:04d}]: "
            f"scale {min(scales):.3f}..{max(scales):.3f} (end={scales[-1]:.3f}, ratio={summary['zoom_ratio']:.3f}x), "
            f"mean_conf={summary['mean_confidence']:.3f}"
        )

    out_payload = {
        "video_path": os.path.abspath(args.video_path),
        "width": src_w,
        "height": src_h,
        "fps": round(fps, 4),
        "total_frames": n_frames,
        "backend": "cv2" if HAS_CV2 else "numpy_scipy_pyrlk_ransac",
        "work_width": work_w,
        "work_height": work_h,
        "shots": shot_results,
    }
    os.makedirs(os.path.dirname(os.path.abspath(args.out_json)), exist_ok=True)
    with open(args.out_json, "w", encoding="utf-8") as fp:
        json.dump(out_payload, fp, indent=2)

    elapsed = time.time() - t0
    print(f"[extract_camera_track] Saved {args.out_json} in {elapsed:.1f}s")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
