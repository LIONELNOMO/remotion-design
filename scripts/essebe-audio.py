"""Musique, bruitages et mix originaux du spot Essebe. Exécution locale."""
from pathlib import Path
import json
import subprocess
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt, resample_poly
from math import gcd

ROOT = Path(__file__).resolve().parents[1]
PUBLIC = ROOT / "studio/public/essebe-v1"
VOICE = PUBLIC / "voix"
SPEC = ROOT / "studio/src/films/essebe/voix.json"
FFMPEG = ROOT / ".tools/ffmpeg-7.1.1-full_build-shared/bin/ffmpeg.exe"
SR, LENGTH = 44100, 26
N = SR * LENGTH
time = np.arange(N) / SR
rng = np.random.default_rng(72617)
music = np.zeros((N, 2), dtype=np.float64)
fx = np.zeros_like(music)

def hz(note):
    return 440 * 2 ** ((note - 69) / 12)

def add(buf, start, signal, pan=0):
    i = max(0, round(start * SR))
    n = min(len(signal), len(buf) - i)
    if n <= 0:
        return
    gains = np.array([np.sqrt((1-pan)/2), np.sqrt((1+pan)/2)])
    buf[i:i+n] += signal[:n, None] * gains

def tone(note, duration, kind):
    t = np.arange(round(duration * SR)) / SR
    f = hz(note)
    if kind == "pad":
        env = np.minimum(1, t / .45) * np.minimum(1, (duration-t) / .65)
        a = (np.sin(2*np.pi*f*t) + .22*np.sin(2*np.pi*f*1.002*t)
             + .12*np.sin(2*np.pi*2*f*t)) * env
    elif kind == "bass":
        env = (1-np.exp(-t/.018))*np.exp(-t/1.1)*np.minimum(1,(duration-t)/.12)
        a = (np.sin(2*np.pi*f*t)+.19*np.sin(2*np.pi*2*f*t))*env
    else:
        env = (1-np.exp(-t/.008))*np.exp(-t/0.43)*np.minimum(1,(duration-t)/.08)
        a = (np.sin(2*np.pi*f*t)+.32*np.sin(2*np.pi*2*f*t)
             +.10*np.sin(2*np.pi*3*f*t))*env
    return a

beat = 60/96
chords = [(50, [62,66,69,73]), (47, [59,62,66,69]),
          (43, [59,62,66,69]), (45, [57,61,64,71])]
melody = [78, 73, 69, 73, 74, 71, 66, 69, 71, 66, 62, 66, 69, 64, 61, 64]
for bar in range(11):
    start = bar * 4 * beat
    bass, notes = chords[bar % 4]
    for j, note in enumerate(notes):
        add(music, start+j*.018, .019*tone(note, 2.85, "pad"), [-.6,-.2,.2,.6][j])
    add(music, start+.04, .065*tone(bass, 1.8, "bass"), 0)
    add(music, start+2*beat+.04, .038*tone(bass+7, 1.15, "bass"), 0)
    for k in range(4):
        t0 = start + (k+.5)*beat
        add(music, t0, .035*tone(melody[(bar*4+k) % len(melody)], 1.2, "pluck"), (-1)**k*.42)
    for k in range(8):
        t = np.arange(round(.075*SR))/SR
        noise = sosfilt(butter(2, [4800,9000], fs=SR, btype="bandpass", output="sos"), rng.normal(size=len(t)))
        env = (1-np.exp(-t/.005))*np.exp(-t/.022)
        add(music, start+k*beat/2, noise*env*.012, (-1)**k*.5)

def swish(at, duration=.55, level=.11):
    t = np.arange(round(duration*SR))/SR
    noise = sosfilt(butter(2, [650,5000], fs=SR, btype="bandpass", output="sos"), rng.normal(size=len(t)))
    env = np.sin(np.pi*t/duration)**2
    add(fx, at, noise*env*level, .15)

def tap(at, note=73):
    t = np.arange(round(.36*SR))/SR
    sig = (np.sin(2*np.pi*hz(note)*t)+.22*np.sin(2*np.pi*hz(note)*2.01*t))
    sig *= (1-np.exp(-t/.008))*np.exp(-t/.08)*.055
    add(fx, at, sig, -.12)

for at in [2.72, 6.76, 10.78, 15.83, 19.83]:
    swish(at)
for at in [0.12, 3.1, 7.05, 20.12]:
    tap(at)

def read_audio(path):
    rate, data = wavfile.read(path)
    if np.issubdtype(data.dtype, np.integer):
        data = data.astype(np.float64) / (2 ** (8 * data.dtype.itemsize - 1))
    else:
        data = data.astype(np.float64)
    if data.ndim == 2:
        data = data.mean(axis=1)
    g = gcd(rate, SR)
    return resample_poly(data, SR//g, rate//g)

speech = np.zeros((N, 2))
lines = json.loads(SPEC.read_text(encoding="utf-8"))
for i, line in enumerate(lines):
    data = read_audio(VOICE / f"phrase-{i+1:02d}.wav")
    peak = np.max(np.abs(data))
    if peak:
        data *= .76 / peak
    t0 = round(line["at"]*SR)
    n = min(len(data), N-t0)
    speech[t0:t0+n] += data[:n, None]
    print(f"Voix {i+1}: {line['at']:.2f}–{line['at']+len(data)/SR:.2f} s")

# Le niveau de la musique baisse doucement pendant les phrases.
duck = np.ones(N)
for line, path in zip(lines, sorted(VOICE.glob("phrase-*.wav"))):
    duration = len(read_audio(path))/SR
    start, end = line["at"], line["at"]+duration
    env = np.clip((time-start+.18)/.18, 0, 1) * np.clip((end+.35-time)/.35, 0, 1)
    duck = np.minimum(duck, 1-.47*env)
fade = np.minimum(1,time/.22)*np.minimum(1,(LENGTH-time)/.65)
music *= fade[:, None]
fx *= fade[:, None]

# Garder une présence discrète du stand durant l’extrait vidéo.
raw = subprocess.check_output([
    str(FFMPEG), "-v", "error", "-ss", "5.4", "-t", "5",
    "-i", str(PUBLIC/"stand.mp4"), "-vn", "-ac", "1", "-ar", str(SR),
    "-f", "f32le", "-"
])
amb = np.frombuffer(raw, dtype="<f4").astype(np.float64)
ambient = np.zeros_like(music)
if len(amb):
    t = np.arange(len(amb))/SR
    amb *= np.minimum(1,t/.2)*np.minimum(1,(len(amb)/SR-t)/.25)
    peak = np.max(np.abs(amb))
    if peak:
        amb *= .032/peak
    i = 11*SR
    n = min(len(amb), N-i)
    ambient[i:i+n] = amb[:n, None]

mix = speech + music*duck[:, None] + fx + ambient
gain = min(1.0, .88 / max(1e-9, np.max(np.abs(mix))))
def save(name, data):
    wavfile.write(PUBLIC/name, SR, np.clip(data, -.999, .999).astype(np.float32))
save("musique-originale.wav", music)
save("bruitages.wav", fx)
save("mix.wav", mix*gain)
print(f"Mix {LENGTH} s, crête {np.max(np.abs(mix*gain)):.3f}")
