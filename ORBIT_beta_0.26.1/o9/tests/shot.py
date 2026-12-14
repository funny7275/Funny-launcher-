import sys
from playwright.sync_api import sync_playwright
O='/tmp/claude-0/-home-claude/0d8a89f5-72bc-5367-9437-ecd045cd645a/scratchpad/'
ev=lambda pg,js: pg.evaluate("js=>{const r=(0,eval)(js);return typeof r==='function'?null:r}",js)
steps=[("openScreen('archive')",'a'),("st2Go('home')",'b'),("st2Go('shade')",'c'),("st2Go('screens')",'d'),("closeScreen(true);setTimeout(orbitApps,400)",'e'),("L.closeAll();setTimeout(infoSheet,300)",'f'),("L.closeAll();setTimeout(helpSheet,300)",'g')]
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':390,'height':844}); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e.stack)[:300]))
    pg.goto('file:///home/claude/o9/dist/orbit9.html'); pg.wait_for_timeout(1800)
    for js,n in steps:
        ev(pg,js); pg.wait_for_timeout(1100); pg.screenshot(path=O+n+'.png')
    print(errs)
from PIL import Image
ims=[Image.open(O+n+'.png') for _,n in steps]; W=sum(i.width for i in ims); c=Image.new('RGB',(W,844)); x=0
for i in ims: c.paste(i,(x,0)); x+=i.width
c.resize((W*45//100,844*45//100)).save(O+'all.png')
