import os as _os;_B=_os.path.dirname(_os.path.abspath(__file__))
from playwright.sync_api import sync_playwright
import sys
O=_B+'/out/'
with sync_playwright() as p:
    b=p.chromium.launch(); ctx=b.new_context(viewport={'width':390,'height':844},has_touch=True,device_scale_factor=1.5); pg=ctx.new_page(); errs=[]
    pg.on('pageerror',lambda e: errs.append(str(e.stack or e)[:400])); pg.goto('file://'+_B+'/dist/orbit.html'); pg.wait_for_timeout(900); E=pg.evaluate
    E("OB.S.pet=1;OB.S.petAuto=1;OB.S.amb='rich'")
    for w,h in [('night',22),('deep',13),('garden',10),('city',21),('base',14),('plain',9)]:
        E("FX.setNow(()=>new Date(2026,10,16,%d,5,20))"%h); E("FX.pickWorld(%r)"%w); pg.wait_for_timeout(2600)
        if w=='base': pg.mouse.click(390*.5,844*.49+20); pg.wait_for_timeout(700)
        pg.screenshot(path=O+'w_%s.png'%w)
    print(errs)
    b.close()
