from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':390,'height':844}); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e.stack)[:300])); pg.on('console', lambda m: m.type=='error' and errs.append(m.text[:200]))
    pg.goto('file:///home/claude/o9/dist/orbit9.html'); pg.wait_for_timeout(2500); print('errors', errs[:5]); print(pg.evaluate("VER+' '+APPS.length"))
