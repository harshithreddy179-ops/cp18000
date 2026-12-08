"""Print the handbook HTML (from build_pdf.mjs) to PDF with headless Chrome.
Usage: python3 scripts/print_pdf.py /tmp/handbook.html public/handbook.pdf"""
import sys
from playwright.sync_api import sync_playwright

src, out = sys.argv[1], sys.argv[2]
footer = ('<div style="width:100%;font-family:Arial,sans-serif;font-size:8px;color:#7f889b;'
          'padding:0 18mm;display:flex;justify-content:space-between">'
          '<span>The 1800 Handbook</span><span class="pageNumber"></span></div>')
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-proxy-server', '--allow-file-access-from-files'])
    pg = b.new_page()
    pg.goto('file://' + src, wait_until='load')
    pg.evaluate('document.fonts.ready')
    pg.wait_for_timeout(800)
    pg.pdf(path=out, format='A4', print_background=True, display_header_footer=True,
           header_template='<div></div>', footer_template=footer,
           margin={'top': '18mm', 'bottom': '20mm', 'left': '18mm', 'right': '18mm'})
    b.close()
print('wrote', out)
