"""Place les pulsations et les attaques d'un son sur la timeline Remotion."""
import argparse
import json
import math
import subprocess
from pathlib import Path

import librosa
import numpy as np


def analyse(signal, sr, fps):
    # Un pas de 5,8 ms à 22 050 Hz donne des repères plus fins qu’une image à 60 i/s.
    hop = 128
    strength = librosa.onset.onset_strength(y=signal, sr=sr, hop_length=hop)
    bpm, beats = librosa.beat.beat_track(onset_envelope=strength, sr=sr, hop_length=hop, units="time")
    attacks = librosa.onset.onset_detect(onset_envelope=strength, sr=sr, hop_length=hop, units="time")

    def points(times):
        return [{"s": round(float(t), 6), "frame": math.floor(t * fps + 0.5)} for t in times]

    return {
        "fps": fps,
        "duration_s": round(len(signal) / sr, 6),
        "bpm": round(float(np.asarray(bpm).item()), 2) if len(beats) >= 3 else None,
        "beats": points(beats),
        "onsets": points(attacks),
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("fichier", nargs="?", type=Path)
    parser.add_argument("--fps", type=float, default=30)
    parser.add_argument("--out", type=Path)
    parser.add_argument("--test", action="store_true")
    args = parser.parse_args()
    if not 0 < args.fps <= 240:
        parser.error("Indiquer une cadence entre 0 et 240 images/s.")

    sr = 22050
    if args.test:
        signal = librosa.clicks(times=np.arange(0.5, 8, 0.5), sr=sr, length=8 * sr)
        data = analyse(signal, sr, args.fps)
        assert len(data["beats"]) >= 10 and abs(data["bpm"] - 120) < 1, data
        print(f"Test 120 BPM réussi, tempo détecté {data['bpm']} BPM.")
        return

    if not args.fichier or not args.fichier.is_file():
        parser.error("Indiquer un fichier audio ou vidéo existant.")
    dest = args.out or Path("studio/out/rythme") / (args.fichier.stem + ".json")
    if dest.resolve() == args.fichier.resolve() or dest.suffix.lower() != ".json":
        parser.error("Choisir un fichier .json distinct du média source.")
    raw = subprocess.check_output([
        "ffmpeg", "-v", "error", "-nostdin", "-i", str(args.fichier.resolve()),
        "-map", "0:a:0", "-ac", "1", "-ar", str(sr), "-f", "f32le", "pipe:1",
    ])
    signal = np.frombuffer(raw, dtype="<f4")
    if not len(signal):
        parser.error("La piste audio est vide.")
    data = analyse(signal, sr, args.fps)
    dest.parent.mkdir(parents=True, exist_ok=True)
    dest.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"{dest} • {data['bpm'] or 'tempo indéterminé'} • {len(data['beats'])} pulsations")


if __name__ == "__main__":
    main()
