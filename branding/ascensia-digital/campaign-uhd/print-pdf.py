"""Pack the vector-text Chromium PDFs at their intended physical sizes."""
from pathlib import Path
import json
import fitz

root = Path(__file__).resolve().parent
specs = json.loads((root / 'sources' / 'manifest.json').read_text(encoding='utf-8'))
mm = 72 / 25.4
flyers = fitz.open()
cards = fitz.open()
report = []
for spec in specs:
    source = fitz.open(root / 'review' / (spec['name'] + '-source.pdf'))
    target = cards if spec['name'].startswith('carte-') else flyers
    page = target.new_page(width=spec['mm'][0]*mm, height=spec['mm'][1]*mm)
    page.show_pdf_page(page.rect, source, 0)
    text = page.get_text()
    assert '699 598 514' in text or spec['name'].endswith('recto')
    assert 'direction@ascensia-digital.online' in text or spec['name'].endswith('recto')
    assert 'ascencia-digital.online' in text
    assert 'TIC' in text
    report.append({'name':spec['name'], 'size_mm':spec['mm'], 'text_extractable':bool(text.strip())})
    source.close()
flyers.set_metadata({'title':'Ascensia Digital — Trois flyers','author':'Ascensia Digital'})
cards.set_metadata({'title':'Ascensia Digital — Carte de visite 90 × 55 mm','author':'Ascensia Digital'})
flyers.save(root / 'exports' / 'ascensia-digital-3-flyers.pdf', garbage=4, deflate=True)
cards.save(root / 'exports' / 'ascensia-digital-carte-90x55mm.pdf', garbage=4, deflate=True)
flyers.close()
cards.close()
(root / 'review' / 'verification-pdf.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf-8')
print(json.dumps(report,ensure_ascii=False))
