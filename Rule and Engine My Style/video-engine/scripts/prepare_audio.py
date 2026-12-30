"""Smart silence trimming + 2-pass -14.0 LUFS normalization + faster-whisper timestamps.

By default, trims leading/trailing dead silence and interior silences longer than 0.35s
below -35 dB (leaving 0.15s natural breath) BEFORE 2-pass -14.0 LUFS normalization and
Whisper word-level timestamp extraction. Pass --no-trim-silence to disable trimming.

Bypasses PyAV completely on Python 3.14 by decoding via ffmpeg to 16kHz float32 numpy PCM.

Usage:
    python scripts/prepare_audio.py <input_audio> <out_wav> <out_json>
    python scripts/prepare_audio.py input.mp3 out.wav words.json --language ar --model small
    python scripts/prepare_audio.py input.mp3 out.wav words.json --no-trim-silence
"""

import argparse
import json
import os
import re
import subprocess
import sys
import tempfile
import numpy as np
from faster_whisper import WhisperModel

sys.stdout.reconfigure(encoding="utf-8")


def parse_loudnorm_json(stderr_text: str) -> dict:
    matches = re.findall(r"\{[^{}]*\"input_i\"[^{}]*\}", stderr_text, re.DOTALL)
    if not matches:
        raise RuntimeError(
            f"Could not parse ffmpeg loudnorm JSON from stderr:\n{stderr_text[-1200:]}"
        )
    return json.loads(matches[-1])


def probe_duration(path: str) -> float:
    proc = subprocess.run(
        [
            "ffprobe",
            "-v",
            "error",
            "-show_entries",
            "format=duration",
            "-of",
            "default=noprint_wrappers=1:nokey=1",
            path,
        ],
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
        text=True,
        check=True,
    )
    return float(proc.stdout.strip())


def trim_silence(
    input_audio: str,
    out_wav: str,
    threshold_db: float = -35.0,
    min_duration: float = 0.35,
    keep_silence: float = 0.15,
) -> tuple[float, float]:
    """Trim leading/trailing silence and interior silences longer than min_duration.

    Note: Uses `stop_silence` (FFmpeg 6+/7+/8+ replacement for legacy `leave_silence`).
    """
    os.makedirs(os.path.dirname(os.path.abspath(out_wav)), exist_ok=True)
    orig_dur = probe_duration(input_audio)
    af = (
        f"silenceremove=start_periods=1:start_duration=0.05:start_threshold={threshold_db}dB:"
        f"stop_periods=-1:stop_duration={min_duration}:stop_threshold={threshold_db}dB:"
        f"stop_silence={keep_silence},"
        f"areverse,silenceremove=start_periods=1:start_duration=0.05:"
        f"start_threshold={threshold_db}dB,areverse"
    )
    print(
        f"[1/4] Smart silence trimming (>{min_duration}s below {threshold_db}dB, "
        f"keep {keep_silence}s breath)...",
        flush=True,
    )
    subprocess.run(
        [
            "ffmpeg",
            "-y",
            "-i",
            input_audio,
            "-af",
            af,
            "-ar",
            "48000",
            "-ac",
            "2",
            "-c:a",
            "pcm_s16le",
            out_wav,
        ],
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
        check=True,
    )
    trimmed_dur = probe_duration(out_wav)
    print(
        f"      Duration: {orig_dur:.3f}s -> {trimmed_dur:.3f}s "
        f"(removed {orig_dur - trimmed_dur:.3f}s)",
        flush=True,
    )
    return orig_dur, trimmed_dur


def normalize_two_pass(
    input_audio: str, out_wav: str, target_lufs: float = -14.0
) -> dict:
    os.makedirs(os.path.dirname(os.path.abspath(out_wav)), exist_ok=True)

    # Pass 1: measure loudness
    pass1_cmd = [
        "ffmpeg",
        "-y",
        "-i",
        input_audio,
        "-af",
        f"loudnorm=I={target_lufs}:TP=-1.5:LRA=11:print_format=json",
        "-f",
        "null",
        "-",
    ]
    print(f"[2/4] Measuring loudness: {input_audio}", flush=True)
    p1 = subprocess.run(
        pass1_cmd,
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
        text=True,
        encoding="utf-8",
        errors="replace",
        check=True,
    )
    stats = parse_loudnorm_json(p1.stderr)
    print(
        f"      Measured I={stats['input_i']} LUFS, TP={stats['input_tp']} dBTP, "
        f"LRA={stats['input_lra']} LU",
        flush=True,
    )

    # Pass 2: linear loudness normalization -> 48kHz stereo PCM WAV
    af = (
        f"loudnorm=I={target_lufs}:TP=-1.5:LRA=11:"
        f"measured_I={stats['input_i']}:"
        f"measured_TP={stats['input_tp']}:"
        f"measured_LRA={stats['input_lra']}:"
        f"measured_thresh={stats['input_thresh']}:"
        f"offset={stats['target_offset']}:linear=true"
    )
    pass2_cmd = [
        "ffmpeg",
        "-y",
        "-i",
        input_audio,
        "-af",
        af,
        "-ar",
        "48000",
        "-ac",
        "2",
        "-c:a",
        "pcm_s16le",
        out_wav,
    ]
    print(f"[3/4] Writing normalized WAV ({target_lufs} LUFS, 48kHz stereo): {out_wav}", flush=True)
    subprocess.run(pass2_cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, check=True)
    return stats


def transcribe_words(
    wav_path: str, out_json: str, model_name: str = "small", language: str = "ar"
) -> None:
    os.makedirs(os.path.dirname(os.path.abspath(out_json)), exist_ok=True)

    # Decode to 16kHz mono float32 PCM via ffmpeg to avoid PyAV issues on Python 3.14
    cmd = [
        "ffmpeg",
        "-v",
        "error",
        "-i",
        wav_path,
        "-f",
        "f32le",
        "-acodec",
        "pcm_f32le",
        "-ac",
        "1",
        "-ar",
        "16000",
        "-",
    ]
    proc = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, check=True)
    audio = np.frombuffer(proc.stdout, dtype=np.float32)
    duration = len(audio) / 16000.0
    print(f"[4/4] Transcribing {duration:.3f}s with faster-whisper '{model_name}'...", flush=True)

    try:
        model = WhisperModel(
            model_name, device="cpu", compute_type="int8", local_files_only=True
        )
    except Exception:
        print(
            f"      Model '{model_name}' not cached locally; downloading...",
            flush=True,
        )
        model = WhisperModel(model_name, device="cpu", compute_type="int8")

    segments_iter, info = model.transcribe(
        audio,
        language=language,
        word_timestamps=True,
        vad_filter=False,
    )

    segments = []
    all_words = []
    for seg in segments_iter:
        words = []
        if seg.words:
            for w in seg.words:
                wd = {
                    "word": w.word,
                    "start": round(float(w.start), 3),
                    "end": round(float(w.end), 3),
                    "probability": round(float(w.probability), 4),
                }
                words.append(wd)
                all_words.append(wd)
        seg_dict = {
            "id": seg.id,
            "start": round(float(seg.start), 3),
            "end": round(float(seg.end), 3),
            "text": seg.text.strip(),
            "words": words,
        }
        segments.append(seg_dict)
        print(f"      {seg_dict['start']:.2f} -> {seg_dict['end']:.2f}: {seg_dict['text']}")

    payload = {
        "source_wav": os.path.abspath(wav_path),
        "language": info.language,
        "language_probability": round(float(info.language_probability), 4),
        "duration": round(float(info.duration), 6),
        "model": model_name,
        "segments": segments,
        "words": all_words,
    }
    with open(out_json, "w", encoding="utf-8") as f:
        json.dump(payload, f, ensure_ascii=False, indent=2)

    print(f"Done! Saved {len(segments)} segments and {len(all_words)} words -> {out_json}")


def main() -> None:
    parser = argparse.ArgumentParser(
        description="Smart silence trimming + 2-pass -14.0 LUFS normalization + faster-whisper word timestamps."
    )
    parser.add_argument("input_audio", help="Input audio/video file path.")
    parser.add_argument("out_wav", help="Output normalized 48kHz stereo WAV path.")
    parser.add_argument("out_json", help="Output word-level timestamps JSON path.")
    parser.add_argument("--language", default="ar", help="Whisper language code (default: ar).")
    parser.add_argument("--model", default="small", help="faster-whisper model (default: small).")
    parser.add_argument("--lufs", type=float, default=-14.0, help="Target LUFS (default: -14.0).")
    parser.add_argument(
        "--no-trim-silence",
        action="store_true",
        help="Disable default smart FFmpeg silenceremove pre-pass.",
    )
    parser.add_argument(
        "--silence-db",
        type=float,
        default=-35.0,
        help="Silence threshold in dB (default: -35.0).",
    )
    parser.add_argument(
        "--silence-min",
        type=float,
        default=0.35,
        help="Minimum interior silence duration in seconds to trim (default: 0.35).",
    )
    parser.add_argument(
        "--silence-keep",
        type=float,
        default=0.15,
        help="Natural breath duration in seconds kept on trimmed pauses (default: 0.15).",
    )
    args = parser.parse_args()

    if not os.path.isfile(args.input_audio):
        parser.error(f"Input audio not found: {args.input_audio}")

    if args.no_trim_silence:
        print("[1/4] Smart silence trimming skipped (--no-trim-silence).", flush=True)
        normalize_two_pass(args.input_audio, args.out_wav, target_lufs=args.lufs)
    else:
        with tempfile.TemporaryDirectory(prefix="prepare_audio_") as tmp_dir:
            trimmed_wav = os.path.join(tmp_dir, "trimmed.wav")
            trim_silence(
                args.input_audio,
                trimmed_wav,
                threshold_db=args.silence_db,
                min_duration=args.silence_min,
                keep_silence=args.silence_keep,
            )
            normalize_two_pass(trimmed_wav, args.out_wav, target_lufs=args.lufs)

    transcribe_words(args.out_wav, args.out_json, model_name=args.model, language=args.language)


if __name__ == "__main__":
    main()
