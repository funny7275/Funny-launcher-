import os as _os;_B=_os.path.dirname(_os.path.abspath(__file__))
from playwright.sync_api import sync_playwright
import sys
O=_B+'/out/'
with sync_playwright() as p:
    b=p.chromium.launch(); ctx=b.new_context(viewport={'width':390,'height':844},has_touch=True,device_scale_factor=2); 
    h=ctx.new_page(); h.goto('file://'+_B+'/dist/orbit.html'); h.wait_for_timeout(900)
    pg=ctx.new_page(); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e.stack or e)[:400])); pg.on('console',lambda m: m.type=='error' and errs.append('console:'+m.text[:200]))
    pg.goto('file://'+_B+'/dist/studio.html'); pg.wait_for_timeout(1500); E=pg.evaluate
    pg.screenshot(path=O+'s_top.png'); pg.evaluate("document.querySelector('#pg').scrollTop=600"); pg.wait_for_timeout(200); pg.screenshot(path=O+'s_top2.png')
    pg.evaluate("document.querySelector('#pg').scrollTop=0"); E("STUDIO.nav('home')"); pg.wait_for_timeout(1800); pg.screenshot(path=O+'s_home.png')
    E("STUDIO.back()"); E("STUDIO.nav('anim')"); pg.wait_for_timeout(1200); pg.screenshot(path=O+'s_anim.png')
    E("STUDIO.back()"); E("STUDIO.nav('features')"); pg.wait_for_timeout(500); pg.screenshot(path=O+'s_feat.png')
    print('ready',E("STUDIO.PVREADY"),errs)
    b.close()
from PIL import Image
im=Image.new('RGB',(390*5,844))
for i,n in enumerate(['s_top','s_top2','s_home','s_anim','s_feat']): im.paste(Image.open(O+n+'.png').resize((390,844)),(390*i,0))
im.save(O+'combo_s.png')
