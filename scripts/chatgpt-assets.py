# Prépare les images du spot ChatGPT Pro (studio/public/chatgpt). Les originaux restent dans Livraisons/chatgpt.
# Série du 16/12 (2e livraison, nette, vraie transparence) : plus de nettoyage à faire, les détourages sont copiés tels quels.
#  - D1 (3840 × 2160) est ramené à 1920 × 1080 : il est flouté dans le film, la 4K ne ferait que ralentir le rendu.
#  - Contrôle : les PNG détourés doivent être en RGBA et les feuilles O1/O2 sans trou dans le papier.
# Lancer depuis la racine : node sg.mjs python scripts/chatgpt-assets.py
import os
import shutil
import numpy as np
from PIL import Image

SRC = 'Livraisons/chatgpt/Assets/Nouveaux'
DST = 'studio/public/chatgpt'

DETOURES = [
    'P1-A-Etudiant-decu', 'P1-B-Etudiant-fier',
    'P2-A-Stagiaire-perplexe', 'P2-B-Stagiaire-fiere',
    'P3-A-Emploi-attend', 'P3-B-Emploi-decroche',
    'P4-A-Commercante-ennui', 'P4-B-Commercante-ravie',
    'O1-Feuille-froissee', 'O2-Feuille-lisse', 'O3-Feutre-rouge',
]

os.makedirs(DST, exist_ok=True)

for nom in DETOURES:
    chemin = os.path.join(SRC, nom + '.png')
    im = Image.open(chemin)
    if im.mode != 'RGBA':
        raise SystemExit(f'{nom} : pas de transparence ({im.mode})')
    shutil.copyfile(chemin, os.path.join(DST, nom + '.png'))
    print(f'{nom:28s} {im.size[0]} × {im.size[1]} copié')

for nom in ['O1-Feuille-froissee', 'O2-Feuille-lisse']:
    a = np.array(Image.open(os.path.join(SRC, nom + '.png')))[..., 3]
    ys, xs = np.where(a > 20)
    x0, y0, x1, y1 = xs.min(), ys.min(), xs.max(), ys.max()
    trous = (a[y0 + 5:y1 - 5, x0 + 5:x1 - 5] < 250).mean()
    print(f'{nom:28s} papier {x0},{y0} -> {x1},{y1}, trous {trous:.2%}')

d1 = Image.open(os.path.join(SRC, 'D1-Chambre-nuit.png')).convert('RGB')
d1.resize((1920, 1080), Image.LANCZOS).save(os.path.join(DST, 'D1-Chambre-nuit.png'), optimize=True)
print(f'D1-Chambre-nuit              {d1.size[0]} × {d1.size[1]} -> 1920 × 1080')
