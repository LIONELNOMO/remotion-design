"""Recolor the approved transparent logo into 12 flat two-ink variants."""
from pathlib import Path
import json
import zipfile

import numpy as np
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent
BRAND = ROOT.parent
SOURCE = BRAND / 'final' / 'ascensia-digital-logo-transparent-v1.png'
FONTS = BRAND / 'campaign-uhd' / 'assets' / 'fonts'
OUT = ROOT / 'logos'
OUT.mkdir(parents=True, exist_ok=True)

# First ink covers the wordmark and main symbol. Second ink covers the rising stroke.
PALETTES = [
    ('soleil-corail', 'Soleil corail', '#54291F', '#F16A42'),
    ('terre-cuite', 'Terre cuite', '#38251F', '#C75C3C'),
    ('rose-bordeaux', 'Rose bordeaux', '#512237', '#F16B4E'),
    ('or-cacao', 'Or cacao', '#3D2A20', '#D99830'),
    ('prune-rose', 'Prune rose', '#48234F', '#E55D9B'),
    ('violet-lilas', 'Violet lilas', '#342364', '#9665DA'),
    ('bleu-cobalt', 'Bleu cobalt', '#163578', '#3379EC'),
    ('lagon', 'Lagon', '#103C52', '#12B7A4'),
    ('foret-lime', 'Forêt lime', '#194A36', '#83B832'),
    ('sauge-cuivre', 'Sauge cuivre', '#294A42', '#C67848'),
    ('marine-or', 'Marine or', '#172E50', '#E0A638'),
    ('graphite-rouge', 'Graphite rouge', '#272C36', '#D84638'),
]

def rgb(hex_color):
    return tuple(bytes.fromhex(hex_color.lstrip('#')))

src = np.array(Image.open(SOURCE).convert('RGBA'))
alpha = src[:, :, 3].astype(np.float32)
colors = src[:, :, :3].astype(np.float32)
# The source has navy and turquoise inks. Assign each pixel to its closest ink.
navy = np.array([12, 42, 54], dtype=np.float32)
teal = np.array([10, 169, 156], dtype=np.float32)
accent = ((colors - teal) ** 2).sum(axis=2) < ((colors - navy) ** 2).sum(axis=2)
# Remove near-transparent specks and make the interior fully opaque, retaining edge antialiasing.
alpha = np.clip((alpha - 10) * 255 / 238, 0, 255).round().astype(np.uint8)
bbox = Image.fromarray(alpha).getbbox()
if bbox is None:
    raise ValueError('Logo transparent vide')

logos = []
for index, (slug, label, main, highlight) in enumerate(PALETTES, 1):
    pixels = np.empty(src.shape, dtype=np.uint8)
    pixels[:, :, :3] = rgb(main)
    pixels[accent, :3] = rgb(highlight)
    pixels[:, :, 3] = alpha
    pixels[alpha == 0, :3] = 0
    logo = Image.fromarray(pixels)
    logo = logo.crop(bbox)
    # Equal transparent padding on each side of every export.
    padded = Image.new('RGBA', (logo.width + 80, logo.height + 80))
    padded.alpha_composite(logo, (40, 40))
    padded.save(OUT / f'{index:02d}-{slug}.png', optimize=True)
    logos.append(padded)

bold = lambda size: ImageFont.truetype(str(FONTS / 'Outfit-Bold.ttf'), size)
regular = lambda size: ImageFont.truetype(str(FONTS / 'WorkSans-Regular.ttf'), size)
W, H = 3600, 2850
board = Image.new('RGB', (W, H), '#EDECE7')
draw = ImageDraw.Draw(board)
draw.text((90, 40), 'Ascensia Digital', font=bold(77), fill='#222B32')
draw.text((94, 135), '12 propositions de couleurs en aplats', font=regular(34), fill='#526064')

margin, gap, top, row_gap = 90, 36, 215, 30
cell_w = (W - 2 * margin - 2 * gap) // 3
cell_h = 610
for i, ((slug, label, main, highlight), logo) in enumerate(zip(PALETTES, logos)):
    col, row = i % 3, i // 3
    x = margin + col * (cell_w + gap)
    y = top + row * (cell_h + row_gap)
    draw.rounded_rectangle((x, y, x + cell_w, y + cell_h), radius=24, fill='#FFFDFA', outline='#D9D9D2', width=2)
    draw.text((x + 36, y + 24), f'{i+1:02d}  {label}', font=bold(43), fill='#242C30')
    display = logo.copy()
    display.thumbnail((cell_w - 70, 320), Image.Resampling.LANCZOS)
    lx = x + (cell_w - display.width) // 2
    ly = y + 100 + (320 - display.height) // 2
    board.paste(display, (lx, ly), display)
    for j, (ink, caption) in enumerate(((main, 'Principal'), (highlight, 'Accent'))):
        sx = x + 36 + j * ((cell_w - 72) // 2)
        sy = y + 460
        draw.rounded_rectangle((sx, sy, sx + 48, sy + 48), radius=10, fill=ink)
        draw.text((sx + 60, sy - 2), caption, font=regular(25), fill='#586265')
        draw.text((sx + 60, sy + 27), ink, font=bold(30), fill='#222B32')
board.save(ROOT / 'comparaison-12-palettes.png', optimize=True)

metadata = [{'numero': i, 'nom': label, 'principal': main, 'accent': highlight}
            for i, (_, label, main, highlight) in enumerate(PALETTES, 1)]
(ROOT / 'palettes.json').write_text(json.dumps(metadata, ensure_ascii=False, indent=2), encoding='utf-8')
with zipfile.ZipFile(ROOT / 'ascensia-12-logos-transparents.zip', 'w', zipfile.ZIP_DEFLATED) as archive:
    for file in sorted(OUT.glob('*.png')):
        archive.write(file, 'logos/' + file.name)
    archive.write(ROOT / 'palettes.json', 'palettes.json')
print(f'{len(logos)} logos PNG transparents et planche {W} × {H} créés.')
