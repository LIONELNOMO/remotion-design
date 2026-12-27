"""Musique originale, bruitages et mix du spot Essebe v3 (35 s). Tout est synthétisé en local.

Lit studio/src/films/essebe-v3/reperes.json (plans et placement de la voix) et écrit :
  studio/public/essebe-v3/mix-v3.wav      le mix final, normalisé à -14 LUFS, crête vraie -1,5 dBTP
  studio/public/essebe-v3/musique-v3.wav  la musique seule
  studio/public/essebe-v3/bruitages-v3.wav les bruitages seuls
"""
from pathlib import Path
import json
import subprocess
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt, fftconvolve

ROOT = Path(__file__).resolve().parents[1]
PUBLIC = ROOT / "studio/public/essebe-v3"
REP = json.loads((ROOT / "studio/src/films/essebe-v3/reperes.json").read_text(encoding="utf-8"))
FFMPEG = str(ROOT / ".tools/ffmpeg-7.1.1-full_build-shared/bin/ffmpeg.exe")
SR = 48000
FPS = REP["fps"]
LENGTH = REP["duree"] / FPS
N = round(LENGTH * SR)
T = {k: (v[0] / FPS, v[1] / FPS) for k, v in REP["T"].items()}
rng = np.random.default_rng(31415)
t_all = np.arange(N) / SR


def buf():
    return np.zeros((N, 2))


def add(b, start, sig, pan=0.0, gain=1.0):
    i = round(start * SR)
    if sig.ndim == 1:
        g = np.array([np.sqrt((1 - pan) / 2), np.sqrt((1 + pan) / 2)]) * gain
        sig = sig[:, None] * g
    else:
        sig = sig * gain
    j0 = max(0, -i)
    i = max(0, i)
    n = min(len(sig) - j0, N - i)
    if n > 0:
        b[i:i + n] += sig[j0:j0 + n]


def hz(note):
    return 440 * 2 ** ((note - 69) / 12)


def band(x, lo, hi, order=2):
    return sosfilt(butter(order, [lo, hi], fs=SR, btype="bandpass", output="sos"), x)


def low(x, f, order=2):
    return sosfilt(butter(order, f, fs=SR, btype="lowpass", output="sos"), x)


def high(x, f, order=2):
    return sosfilt(butter(order, f, fs=SR, btype="highpass", output="sos"), x)


def reverb(x, seconds=2.4, mix=0.3, seed=1):
    """Réverbération à convolution : bruit décroissant, différent à gauche et à droite."""
    r = np.random.default_rng(seed)
    n = round(seconds * SR)
    t = np.arange(n) / SR
    env = np.exp(-t * 6.9 / seconds)
    ir = np.stack([low(r.normal(size=n), 7000) * env, low(r.normal(size=n), 7000) * env], axis=1)
    ir[: round(0.012 * SR)] = 0
    ir /= np.sqrt(np.sum(ir ** 2, axis=0))
    wet = np.stack([fftconvolve(x[:, c], ir[:, c])[: len(x)] for c in range(2)], axis=1)
    return x * (1 - mix) + wet * mix * 1.6


# ---------------------------------------------------------------- Musique (100 BPM, ré majeur, accords doux)

beat = 0.6
bar = 4 * beat
grid0 = T["onde"][0]  # le premier temps tombe sur l'impact de la goutte
music = buf()


def pad(note, dur, bright=0.0):
    t = np.arange(round(dur * SR)) / SR
    f = hz(note)
    env = np.minimum(1, t / 0.6) * np.minimum(1, (dur - t) / 0.9)
    x = sum(a * np.sin(2 * np.pi * f * m * t + p) for a, m, p in [(1, 1, 0), (.35, 1.003, 1), (.35, .997, 2), (.12 + bright, 2, .5), (.05 + bright / 2, 3, 1.5)])
    return x * env


def pluck(note, dur=1.4, bright=0.0):
    t = np.arange(round(dur * SR)) / SR
    f = hz(note)
    env = (1 - np.exp(-t / 0.004)) * np.exp(-t / (0.32 + bright))
    x = np.sin(2 * np.pi * f * t) + .3 * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t / .15) + (.12 + bright) * np.sin(2 * np.pi * 3 * f * t) * np.exp(-t / .08)
    return x * env


def bell(note, dur=2.2):
    t = np.arange(round(dur * SR)) / SR
    f = hz(note)
    env = (1 - np.exp(-t / 0.002)) * np.exp(-t / 0.7)
    return (np.sin(2 * np.pi * f * t) + .45 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t / .3) + .2 * np.sin(2 * np.pi * f * 5.4 * t) * np.exp(-t / .12)) * env


def bass(note, dur):
    t = np.arange(round(dur * SR)) / SR
    f = hz(note)
    env = (1 - np.exp(-t / 0.01)) * np.exp(-t / 1.2) * np.minimum(1, (dur - t) / 0.1)
    return (np.sin(2 * np.pi * f * t) + .25 * np.sin(2 * np.pi * 2 * f * t)) * env


def kick():
    t = np.arange(round(0.45 * SR)) / SR
    f = 48 + 70 * np.exp(-t / 0.035)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.16) * (1 - np.exp(-t / 0.002))


def shaker(level=1.0):
    t = np.arange(round(0.09 * SR)) / SR
    return band(rng.normal(size=len(t)), 5000, 11000) * (1 - np.exp(-t / .006)) * np.exp(-t / .03) * level


def snap():
    t = np.arange(round(0.2 * SR)) / SR
    return (band(rng.normal(size=len(t)), 1200, 4500) * np.exp(-t / .035) + .4 * np.sin(2 * np.pi * 1800 * t) * np.exp(-t / .02)) * (1 - np.exp(-t / .001))


# Ré maj9, si min9, sol maj7(9), la sus4 : chaque accord tient une mesure.
CHORDS = [(38, [62, 66, 69, 73, 76]), (35, [59, 62, 66, 69, 73]), (31, [59, 62, 66, 69, 74]), (33, [57, 62, 64, 69, 71])]
ARP = [0, 2, 1, 3, 2, 4, 3, 1]

intro = buf()
# Ouverture : nappe qui monte depuis le grave, ouverte par un filtre jusqu'à l'impact.
x = sum(pad(n, grid0 + 1.2) for n in [50, 57, 62, 66]) * 0.075
env = np.linspace(0.15, 1, len(x)) ** 1.6
add(intro, 0, x * env)
music += intro

sections = []  # (début, fin, densité)
t_end_groove = T["fin"][0]
nbars = int(np.ceil((LENGTH - grid0) / bar))
for k in range(nbars):
    t0 = grid0 + k * bar
    root, notes = CHORDS[k % 4]
    final = t0 >= t_end_groove - 0.05
    dur = bar + 0.6 if not final else LENGTH - t0
    for j, n in enumerate(notes[:4]):
        add(music, t0 + j * .015, pad(n, dur, bright=.08 if t0 > T["serum"][0] else 0) * .021, [-.6, -.2, .2, .6][j])
    add(music, t0, bass(root, bar * .9) * .11)
    groove = T["remplir"][0] - 0.05 <= t0 < t_end_groove - 0.05
    rituel = T["nettoyage"][0] - 0.3 <= t0 < T["pilier"][0] - 0.3
    for b8 in range(8):
        tb = t0 + b8 * beat / 2
        if tb >= LENGTH - 0.3:
            break
        if tb >= t_end_groove - 0.02 and not final:
            break
        note = notes[ARP[b8] % len(notes)] + 12
        level = .028 if not groove else .036
        if final:
            level = .03 if b8 < 4 else 0
        if level:
            add(music, tb, pluck(note, bright=.1 if rituel else 0) * level, pan=(-.45 if b8 % 2 else .45))
        if groove:
            add(music, tb, shaker(.5 if rituel else 1) * .05, pan=.35 * (-1) ** b8)
            if b8 in (0, 4) and not rituel:
                add(music, tb, kick() * .32)
            if b8 == 0 and rituel:
                add(music, tb, kick() * .2)
            if b8 in (2, 6) and not rituel:
                add(music, tb, snap() * .07, pan=.1)
    # Cloches claires sur la gamme et sur « une peau qui rayonne ».
    if T["serum"][0] - .1 <= t0 < T["nettoyage"][0] or T["rayonne"][0] - 2.4 <= t0 < T["pilier"][0]:
        for j, n in enumerate([notes[-1] + 12, notes[2] + 24]):
            add(music, t0 + beat * (1.5 + j * 2), bell(n) * .022, pan=(.5 if j else -.5))

# Accord final qui résonne sous l'appel à l'action.
for j, n in enumerate([62, 66, 69, 74, 78]):
    add(music, T["fin"][0] + .02 * j, bell(n, 4.5) * .02, pan=[-.6, -.3, 0, .3, .6][j])

music = reverb(music, 2.6, .32, seed=4)

# ---------------------------------------------------------------- Bruitages

fx = buf()


def whoosh(start, dur, lo=300, hi=6000, level=.12, up=True, pan=0.0):
    n = round(dur * SR)
    t = np.arange(n) / SR
    noise = rng.normal(size=n)
    # Balayage de filtre : quatre bandes qui s'ouvrent dans le temps.
    out = np.zeros(n)
    for k in range(6):
        c0 = lo * (hi / lo) ** (k / 5)
        seg = band(noise, c0 * .7, min(c0 * 1.4, SR / 2 - 100))
        pos = k / 5 if up else 1 - k / 5
        out += seg * np.exp(-((t / dur - pos) ** 2) / .03)
    env = np.sin(np.pi * np.clip(t / dur, 0, 1)) ** 2
    if up:
        env *= np.minimum(1, (dur - t) / .02 + 0)  # finit net sur la coupe
    add(fx, start, out * env * level, pan)


def riser(start, end, level=.1):
    n = round((end - start) * SR)
    t = np.arange(n) / SR
    d = end - start
    out = np.zeros(n)
    for k in range(8):
        c0 = 200 * (9000 / 200) ** (k / 7)
        out += band(rng.normal(size=n), c0 * .8, min(c0 * 1.25, SR / 2 - 100)) * np.exp(-((t / d - k / 7) ** 2) / .02)
    tone = sum(np.sin(2 * np.pi * hz(62 + 12 * j) * t * (1 + .5 * t / d)) for j in range(3)) * .15
    env = (t / d) ** 2.2
    add(fx, start, (out + tone) * env * level)


def drop(start, level=.35):
    t = np.arange(round(.35 * SR)) / SR
    f = 380 + 1500 * np.exp(-t / .018)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / .06) * (1 - np.exp(-t / .001))
    x += .3 * np.sin(2 * np.pi * 2350 * t) * np.exp(-t / .09)
    add(fx, start, x * level, .05)


def boom(start, level=.45):
    t = np.arange(round(1.8 * SR)) / SR
    f = 42 + 30 * np.exp(-t / .08)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / .55) * (1 - np.exp(-t / .004))
    x += low(rng.normal(size=len(t)), 900) * np.exp(-t / .12) * .25
    add(fx, start, x * level)


def scintille(start, dur, level=.05, base=72, seed=0, montee=True):
    """Pluie de petites notes très aiguës : un scintillement qui accompagne la lumière."""
    r = np.random.default_rng(seed)
    n = max(3, int(dur * 14))
    gamme = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24]
    for k in range(n):
        u = k / (n - 1)
        tk = start + u * dur + r.uniform(-.02, .02)
        idx = int(u * (len(gamme) - 1)) if montee else r.integers(len(gamme))
        note = base + 12 + gamme[idx]
        tt = np.arange(round(.5 * SR)) / SR
        x = (np.sin(2 * np.pi * hz(note) * tt) + .3 * np.sin(2 * np.pi * hz(note) * 2.01 * tt)) * np.exp(-tt / .14) * (1 - np.exp(-tt / .002))
        add(fx, tk, x * level * (.6 + .4 * np.sin(np.pi * u)), pan=r.uniform(-.7, .7))


def ping(start, note=96, level=.04, pan=0.0):
    tt = np.arange(round(.6 * SR)) / SR
    x = (np.sin(2 * np.pi * hz(note) * tt) + .25 * np.sin(2 * np.pi * hz(note) * 2.76 * tt) * np.exp(-tt / .05)) * np.exp(-tt / .18) * (1 - np.exp(-tt / .001))
    add(fx, start, x * level, pan)


def thud(start, level=.3):
    t = np.arange(round(.5 * SR)) / SR
    f = 70 + 60 * np.exp(-t / .03)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / .09) * (1 - np.exp(-t / .002))
    x += band(rng.normal(size=len(t)), 300, 2500) * np.exp(-t / .025) * .35  # le plastique du sac
    add(fx, start, x * level)


f = lambda frame: frame / FPS  # noqa: E731

riser(0.0, T["onde"][0] - 0.02, level=.15)
ping(f(14), 93, .035, .4)
ping(f(26), 98, .025, -.4)
ping(T["goutte"][0] + 13 / FPS, 91, .03)
drop(T["onde"][0] - 0.01)
boom(T["onde"][0])
scintille(T["onde"][0] + .2, 1.3, .045, base=74, seed=2)
for fr, nt, pn in [(97, 96, .4), (109, 91, -.5), (127, 98, -.3)]:
    ping(f(fr), nt, .03, pn)
# Le sac se remplit puis la caméra plonge dedans.
whoosh(T["remplir"][1] - 14 / FPS, 14 / FPS + .02, 250, 7000, .16, up=True)
whoosh(T["sac"][0] + 6 / FPS, .5, 1500, 9000, .07, up=True, pan=.3)  # reflet sur le plastique
for b in (T["creme"][0], T["lotion"][0], T["gommage"][0], T["mousse"][0]):
    whoosh(b - .2, .36, 400, 5000, .06, up=True, pan=.2 * (-1) ** int(b * 10))
# Le rituel.
whoosh(f(REP["T"]["nettoyage"][0]) - .25, .4, 200, 2500, .07)
ping(f(REP["T"]["serumPeau"][0] + 20), 93, .03)
scintille(T["rayonne"][0], 1.6, .04, base=79, seed=7)
whoosh(T["pilier"][0] - .25, .32, 300, 6000, .08)
whoosh(T["gamme"][0] - .2, .3, 500, 6000, .05, pan=-.3)
# Le sac tombe sur le podium, se pose, un reflet le traverse.
whoosh(T["fin"][0] - .05, .32, 1200, 200, .09, up=False)
thud(f(REP["T"]["fin"][0] + 8))
scintille(f(REP["T"]["fin"][0] + 34), .9, .035, base=81, seed=11)
# Le numéro WhatsApp apparaît pendant « WhatsApp » (même repère que Film.tsx).
mots_fin = [m["f"] for m in REP["mots"] if m["phrase"] == REP["mots"][-1]["phrase"]]
ping(f(mots_fin[2] + 8 + 10), 98, .03, .35)
fx = reverb(fx, 1.6, .22, seed=9)

# ---------------------------------------------------------------- Ambiance du stand sous les plans vidéo


def ambiance(film_start, film_end, src_start, level=.05):
    d = film_end - film_start
    raw = subprocess.check_output([FFMPEG, "-v", "error", "-ss", f"{src_start}", "-t", f"{d}", "-i",
                                   str(PUBLIC / "stand.mp4"), "-vn", "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"])
    a = np.frombuffer(raw, dtype="<f4").astype(np.float64)
    if not len(a):
        return
    tt = np.arange(len(a)) / SR
    a = high(a, 150) * np.minimum(1, tt / .12) * np.minimum(1, (len(a) / SR - tt) / .15)
    a *= level / max(1e-9, np.sqrt(np.mean(a ** 2)))
    add(amb, film_start, a)


amb = buf()
ambiance(*T["remplir"], 0.0)
ambiance(*T["pilier"], 2.6)
ambiance(*T["remise"], 5.3)
ambiance(*T["sourire"], 10.0)
amb *= .5

# ---------------------------------------------------------------- Voix


def decode(path):
    raw = subprocess.check_output([FFMPEG, "-v", "error", "-i", str(path), "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"])
    return np.frombuffer(raw, dtype="<f4").astype(np.float64)


v = decode(PUBLIC / REP["voix"]["fichier"])
v = high(v, 80)
voice = buf()
for p in REP["voix"]["parties"]:
    seg = v[round(p["de"] * SR): round(p["a"] * SR)].copy()
    tt = np.arange(len(seg)) / SR
    seg *= np.minimum(1, tt / .01) * np.minimum(1, (len(seg) / SR - tt) / .05)
    add(voice, p["film"] / FPS, seg)
voice /= max(1e-9, np.max(np.abs(voice)))
voice *= .8

# La musique et l'ambiance s'effacent sous la voix (enveloppe lissée).
energie = np.abs(voice[:, 0])
win = round(.25 * SR)
lisse = np.convolve(energie, np.ones(win) / win, mode="same")
actif = np.clip(lisse / (np.percentile(lisse[lisse > 0], 60) + 1e-9), 0, 1)
actif = np.convolve(actif, np.ones(win) / win, mode="same")
duck = 1 - .5 * np.clip(actif, 0, 1)
fade = np.minimum(1, t_all / .05) * np.minimum(1, (LENGTH - t_all) / .9)
music *= (duck * fade)[:, None]
amb *= duck[:, None]
fx *= fade[:, None]

mix = voice + music * 1.0 + fx * 1.0 + amb


def save(path, data):
    wavfile.write(path, SR, np.clip(data, -.999, .999).astype(np.float32))


pre = ROOT / ".cache/essebe-v3/mix-brut.wav"
pre.parent.mkdir(parents=True, exist_ok=True)
save(pre, mix / max(1e-9, np.max(np.abs(mix))) * .9)
save(PUBLIC / "musique-v3.wav", music / max(1e-9, np.max(np.abs(music))) * .8)
save(PUBLIC / "bruitages-v3.wav", fx / max(1e-9, np.max(np.abs(fx))) * .8)

# Normalisation en deux passes : -14 LUFS intégrés, crête vraie -1,5 dBTP.
mesure = subprocess.run([FFMPEG, "-hide_banner", "-i", str(pre), "-af", "loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json", "-f", "null", "-"],
                        capture_output=True, text=True).stderr
debut = mesure.rindex("{")
m = json.loads(mesure[debut:mesure.index("}", debut) + 1])
filtre = (f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={m['input_i']}:measured_TP={m['input_tp']}:"
          f"measured_LRA={m['input_lra']}:measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true")
subprocess.run([FFMPEG, "-v", "error", "-y", "-i", str(pre), "-af", filtre, "-ar", str(SR), "-c:a", "pcm_s16le",
                str(PUBLIC / "mix-v3.wav")], check=True)
print(f"Mix {LENGTH:.2f} s : entrée {m['input_i']} LUFS -> -14 LUFS ; voix posée à "
      + ", ".join(f"{p['film'] / FPS:.2f} s" for p in REP["voix"]["parties"]))
