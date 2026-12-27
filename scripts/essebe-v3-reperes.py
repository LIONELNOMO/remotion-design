"""Repères du spot Essebe v3 (35 s) : plans, placement de la voix, mots datés et sous-titres.

Lit la transcription WhisperX de la voix (studio/out/voix/essebe-voix.json), remplace les mots mal reconnus par le
texte exact du script, puis écrit studio/src/films/essebe-v3/reperes.json, lu par Film.tsx et par essebe-v3-audio.py.
"""
from pathlib import Path
import json

ROOT = Path(__file__).resolve().parents[1]
FPS = 30
DUREE = 1050  # 35 s

# Texte exact de la voix, phrase par phrase. sous_titre=False : l'image écrit déjà la phrase (logo, fin).
PHRASES = [
    ("Essebe. Advanced Cosmetics.", False),
    ("Retrouvez-nous au stand Essebe.", True),
    ("Nos conseillères vous accueillent", True),
    ("et composent votre sélection.", True),
    ("Des sérums,", True),
    ("des crèmes et des masques,", True),
    ("des lotions,", True),
    ("des savons et des gommages.", True),
    ("Nettoyez,", True),
    ("appliquez votre sérum,", True),
    ("hydratez,", True),
    ("visage et corps,", True),
    ("pour une peau qui rayonne.", True),
    ("Toute la gamme vous attend au stand.", True),
    ("Vous repartez avec vos soins,", True),
    ("et nos conseils.", True),
    ("Venez découvrir Essebe.", True),
    ("Écrivez-nous sur WhatsApp pour connaître les produits disponibles.", False),
]

# La voix est posée en deux parties : tout jusqu'à « Venez découvrir Essebe. », puis l'appel final un peu plus tard,
# quand le sac s'est posé sur le podium.
COUPURE = 26.96  # secondes dans le fichier de voix
PARTIES = [
    {"de": 0.0, "a": COUPURE, "film": 83},
    {"de": COUPURE, "a": 30.2, "film": 904},
]

# Plans, en images depuis l'origine. Les coupes tombent sur les mots (voir mots[].f).
T = {
    "colonne": [0, 42], "goutte": [42, 75], "onde": [75, 156], "comptoir": [156, 229], "remplir": [229, 312],
    "sac": [312, 330], "serum": [318, 359], "creme": [359, 404], "lotion": [404, 434], "gommage": [434, 462],
    "mousse": [462, 491], "nettoyage": [491, 524], "serumPeau": [524, 570], "cremeMains": [570, 601],
    "lotionCorps": [601, 644], "rayonne": [644, 698], "pilier": [698, 722], "gamme": [722, 756],
    "remise": [756, 841], "sourire": [841, 888], "fin": [888, 1050],
}


def film_frame(t):
    for p in PARTIES:
        if p["de"] <= t < p["a"]:
            return round((t - p["de"]) * FPS) + p["film"]
    raise ValueError(t)


def main():
    data = json.loads((ROOT / "studio/out/voix/essebe-voix.json").read_text(encoding="utf-8"))
    reconnus = [w for s in data["segments"] for w in s.get("words", []) if "start" in w]
    mots = []
    for i, (texte, sous_titre) in enumerate(PHRASES):
        for w in texte.split():
            mots.append({"w": w, "phrase": i})
    if len(reconnus) < len(mots):
        raise SystemExit(f"{len(reconnus)} mots reconnus pour {len(mots)} attendus")
    for m, r in zip(mots, reconnus):
        m["t"] = round(r["start"], 3)
        m["f"] = film_frame(r["start"])
    sous_titres = []
    for i, (texte, sous_titre) in enumerate(PHRASES):
        ms = [m for m in mots if m["phrase"] == i]
        if not sous_titre:
            continue
        debut = ms[0]["f"] - 2
        sous_titres.append({"text": texte, "from": debut, "times": [m["f"] - debut for m in ms]})
    # Chaque sous-titre tient jusqu'au suivant, ou 14 images après son dernier mot s'il y a un silence ou un changement d'acte.
    for k, c in enumerate(sous_titres):
        fin_mots = c["from"] + c["times"][-1] + 14
        suivant = sous_titres[k + 1]["from"] if k + 1 < len(sous_titres) else DUREE
        c["to"] = min(suivant, max(fin_mots, c["from"] + c["times"][-1] + 8)) if suivant - fin_mots > 20 else suivant
    out = {"fps": FPS, "duree": DUREE, "voix": {"fichier": "voix-jessica.mp3", "parties": PARTIES},
           "T": T, "mots": mots, "sousTitres": sous_titres}
    dest = ROOT / "studio/src/films/essebe-v3/reperes.json"
    dest.write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding="utf-8")
    for c in sous_titres:
        print(f"{c['from']:5d}-{c['to']:5d}  {c['text']}")
    print("mots clés :", {m["w"]: m["f"] for m in mots if m["w"] in ("Essebe.", "Advanced", "Des", "Nettoyez,", "Écrivez-nous")})


if __name__ == "__main__":
    main()
