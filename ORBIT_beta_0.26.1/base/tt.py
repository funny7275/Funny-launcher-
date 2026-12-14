import os as _os;_B=_os.path.dirname(_os.path.abspath(__file__))
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_context(viewport={'width':390,'height':844}).new_page(); errs=[]
    pg.on('pageerror',lambda e: errs.append(str(e.stack or e)[:600])); pg.goto('file://'+_B+'/dist/studio.html'); pg.wait_for_timeout(1200); print(errs)
