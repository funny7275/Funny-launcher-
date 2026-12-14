from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_context(viewport={'width':390,'height':844},has_touch=True,device_scale_factor=2).new_page(); errs=[]
    pg.on('pageerror',lambda e: errs.append(str(e.stack)[:300]))
    pg.goto('file:///home/claude/rebirth/index.html'); pg.wait_for_timeout(900); E=pg.evaluate
    print('cons',E("document.querySelectorAll('.cc').length"),'feat',E("document.querySelectorAll('#ft tr').length-1"))
    shots=[]
    for k in 'TSWCBND':
        E("document.querySelector('#p%s').scrollIntoView({inline:'center',block:'center'})"%k); pg.wait_for_timeout(350)
        if k=='S':
            r=E("(()=>{const r=document.querySelector('#pS').getBoundingClientRect();return [r.left+125,r.top+330]})()"); pg.mouse.move(*r); pg.mouse.down(); pg.wait_for_timeout(250); pg.mouse.move(r[0]+50,r[1]-10); pg.wait_for_timeout(250)
            print('stroke',E("document.querySelector('#pS .say').textContent")); pg.screenshot(path='c_S.png'); pg.mouse.up(); pg.wait_for_timeout(300); print(E("document.querySelector('#pS .say').textContent"))
        else: pg.screenshot(path='c_%s.png'%k)
        for t in range(1,4):
            E("document.querySelectorAll('#p%s + .tabs4 button')[%d].click()"%(k,t)); pg.wait_for_timeout(120)
        if k=='T': pg.screenshot(path='c_Te.png')
    E("document.querySelector('#ft').scrollIntoView({block:'start'})"); pg.wait_for_timeout(300); pg.screenshot(path='c_ft.png')
    print('errs',errs[:3]); b.close()
from PIL import Image
ims=[Image.open('c_%s.png'%n) for n in ['T','S','W','C','D','ft']]; w=sum(i.width for i in ims); c=Image.new('RGB',(w,ims[0].height)); x=0
for i in ims: c.paste(i,(x,0)); x+=i.width
c.resize((w*30//100,ims[0].height*30//100)).save('all2.png')
