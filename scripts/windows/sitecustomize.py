"""Déclare les DLL privées de TorchCodec pour les commandes audio de sg.mjs."""
import os
from pathlib import Path

root = Path(__file__).resolve().parents[2]
if os.name == "nt":
    _dll_handles = [os.add_dll_directory(str(folder)) for folder in (
        root / ".tools/ffmpeg-7.1.1-full_build-shared/bin",
        root / ".venv/Lib/site-packages/torch/lib",
    ) if folder.is_dir()]
