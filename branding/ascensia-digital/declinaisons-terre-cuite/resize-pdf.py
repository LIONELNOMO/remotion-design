"""Place a Chromium PDF page at its intended physical trim size."""
import sys
import fitz

source, destination, width_mm, height_mm = sys.argv[1:]
with fitz.open(source) as src:
    doc = fitz.open()
    page = doc.new_page(width=float(width_mm)*72/25.4, height=float(height_mm)*72/25.4)
    page.show_pdf_page(page.rect, src, 0)
    doc.save(destination, garbage=4, deflate=True)
    doc.close()
