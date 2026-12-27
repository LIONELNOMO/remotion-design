"""Monte la voix du film et écrit les temps lus par les images.

    node sg.mjs python studio/src/films/ascensia/assembler-voix.py

Entrée : les prises de branding/ascensia-digital/voix/presentation/ (mp3 + .align.json, début réel de chaque mot).
Sortie : studio/public/ascensia/son/voix.mp3 et temps.ts. Pour changer une prise ou une respiration, modifier MONTAGE.
"""
import json, re, subprocess
from pathlib import Path
import numpy as np

ICI = Path(__file__).resolve().parent
RACINE = ICI.parents[3]
PRISES = RACINE / 'branding/ascensia-digital/voix/presentation'
SORTIE = RACINE / 'studio/public/ascensia/son/voix.mp3'
FF = str(RACINE / '.tools/ffmpeg-7.1.1-full_build-shared/bin/ffmpeg.exe')
SR = 44100
SONIE = -16.0  # LUFS

# clé, prise, silence avant (s), début et fin de l’extrait dans la prise (None = tout)
MONTAGE = [
    ('promesse', '01-promesse', 0.25, None, None),
    ('produit', '02-produit', 0.70, None, None),
    ('papier', '03-papier', 0.55, None, None),
    ('tournant', '04-tournant', 0.90, None, None),
    ('boost', '05-boost', 1.00, None, None),
    ('cahier', '06-cahier', 1.35, None, None),
    ('besoin', '07-engagement', 0.55, 0, 1.37),
    ('decrire', '07-engagement', 0.55, 1.37, 2.45),
    ('concevoir', '07-engagement', 0.55, 2.45, 4.44),
    ('utiliser', '07-engagement', 0.50, 4.44, 5.99),
    ('former', '07-engagement', 0.50, 5.99, 7.75),
    ('payer', '07-engagement', 0.60, 7.75, None),
    ('masterclass', '08-masterclass', 0.95, None, None),
    ('academie', '09-academie', 0.65, None, None),
    ('partenaire', '10-partenaire-b', 0.80, None, None),
    ('appel', '11-appel', 0.90, None, None),
    ('signature', '12-signature-b', 0.70, None, None),
]
FIN = 2.4  # secondes gardées après le dernier mot
# Les nombres et l’adresse s’affichent en un bloc : rang du mot dit pour chaque mot affiché.
BLOCS = {'appel': [0, 1, 2, 5, 8, 11, 12, 13, 14]}


def lire(prise):
    r = subprocess.run([FF, '-v', 'error', '-i', str(PRISES / f'{prise}.mp3'), '-af', 'highpass=f=70', '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True)
    return np.frombuffer(r.stdout, np.float32).copy()


def sonie(prise):
    r = subprocess.run([FF, '-hide_banner', '-nostats', '-i', str(PRISES / f'{prise}.mp3'), '-af', 'ebur128=framelog=quiet', '-f', 'null', '-'], capture_output=True, text=True, encoding='utf-8', errors='replace')
    return float(re.findall(r'I:\s+(-?[\d.]+) LUFS', r.stderr)[-1])


def bornes(x, seuil=-45):
    """Premier et dernier instant audibles."""
    h = SR // 100
    e = 20 * np.log10(np.sqrt(np.add.reduceat(x**2, np.arange(0, len(x), h)) / h) + 1e-7)
    v = np.where(e > seuil)[0]
    return v[0] / 100, (v[-1] + 1) / 100


cache, blocs, temps, t = {}, [], {}, 0.0
for cle, prise, avant, a, b in MONTAGE:
    if prise not in cache:
        cache[prise] = lire(prise) * 10 ** ((SONIE - sonie(prise)) / 20)
    son = cache[prise]
    a, b = a or 0.0, b or len(son) / SR
    extrait = son[int(a * SR):int(b * SR)].copy()
    d0, d1 = bornes(extrait)
    mots = [(m, s) for m, s, _ in json.loads((PRISES / f'{prise}.align.json').read_text(encoding='utf-8')) if re.search(r'\w', m) and a - 0.02 <= s < b]
    debut = t + avant
    decal = debut - d0
    dits = [max(debut, s - a + decal) for _, s in mots]
    dits[0] = debut
    fin = decal + d1
    temps[cle] = (debut, fin, [dits[i] for i in BLOCS[cle]] if cle in BLOCS else dits)
    # On garde un peu d’air autour du mot, avec des fondus courts pour éviter tout clic.
    i0, i1 = max(0, int((d0 - 0.04) * SR)), min(len(extrait), int((d1 + 0.10) * SR))
    morceau = extrait[i0:i1]
    f = min(int(0.02 * SR), len(morceau) // 4)
    morceau[:f] *= np.linspace(0, 1, f)
    morceau[-2 * f:] *= np.linspace(1, 0, 2 * f)
    blocs.append((int(round((decal + i0 / SR) * SR)), morceau))
    t = fin

duree = round((t + FIN) * 30) / 30
piste = np.zeros(int(duree * SR), np.float32)
for i, m in blocs:
    i = max(0, i)
    piste[i:i + len(m)] += m[: len(piste) - i]
SORTIE.parent.mkdir(parents=True, exist_ok=True)
subprocess.run([FF, '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-af', 'alimiter=limit=0.84:attack=3:release=60:level=disabled', '-ac', '2', '-b:a', '192k', str(SORTIE)], input=piste.tobytes(), check=True)

lignes = [f"  {c}: {{debut: {d:.2f}, fin: {f:.2f}, temps: [{', '.join(f'{x:.2f}' for x in m)}]}}," for c, (d, f, m) in temps.items()]
(ICI / 'temps.ts').write_text(
    '// Écrit par assembler-voix.py : temps réels de la voix, en secondes. Ne pas modifier à la main.\n'
    f'export const DUREE_S = {duree:.4f};\nexport const TEMPS = {{\n' + '\n'.join(lignes) + '\n};\n', encoding='utf-8')
print('\n'.join(lignes)); print('Durée', duree)
