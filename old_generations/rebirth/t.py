from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_context(viewport={'width':390,'height':844},has_touch=True,device_scale_factor=2).new_page(); errs=[]
    pg.on('pageerror',lambda e: errs.append(str(e.stack)[:300])); pg.on('console',lambda m: m.type=='error' and 'font' not in m.text.lower() and 'ERR_' not in m.text and errs.append(m.text[:200]))
    pg.goto('file:///home/claude/rebirth/index.html'); pg.wait_for_timeout(900); E=pg.evaluate
    print('cons',E("document.querySelectorAll('.cc').length"),'ctl',E("document.querySelectorAll('#ctl input').length"))
    E("document.querySelector('#pE').scrollIntoView({inline:'center',block:'center'})"); pg.wait_for_timeout(500)
    r=E("(()=>{const r=document.querySelector('#pE .tl.s1').getBoundingClientRect();return [r.left+10,r.top+10]})()"); pg.mouse.click(*r); pg.wait_for_timeout(700); print('tile grown', E("document.querySelectorAll('#pE .tl.s2').length")); pg.screenshot(path='e.png')
    E("document.querySelector('#stage').scrollIntoView({block:'start'})"); pg.wait_for_timeout(300)
    r=E("(()=>{const r=document.querySelector('#tg').getBoundingClientRect();return [r.left+30,r.top+34]})()"); pg.mouse.move(*r); pg.mouse.down()
    for i in range(1,9): pg.mouse.move(r[0]+i*9,r[1]); pg.wait_for_timeout(16)
    pg.mouse.up(); pg.wait_for_timeout(600); print('toggle', E("document.querySelector('#tg').getAttribute('aria-checked')")); pg.screenshot(path='lab1.png')
    r=E("(()=>{const r=document.querySelector('#sl').getBoundingClientRect();return [r.left+r.width*.72,r.top+28]})()"); pg.mouse.click(*r); pg.wait_for_timeout(600); print('slider', E("document.querySelector('#sl').getAttribute('aria-valuenow')"))
    for m in ['metal','ceramic','paper']:
        E("document.querySelector('[data-mat=%s]').click()"%m); pg.wait_for_timeout(250); E("document.querySelector('#stage').scrollIntoView({block:'start'})"); pg.wait_for_timeout(150); pg.screenshot(path='lab_%s.png'%m)
    E("document.querySelector('[data-pre=\"ぷるぷる\"]').click()"); print('preset', E("RB.P.sq"), 'bg', E("getComputedStyle(document.querySelector('#tg .th')).backgroundImage")[:40])
    print('errs',errs[:3]); b.close()
from PIL import Image
ims=[Image.open(n) for n in ['e.png','lab1.png','lab_metal.png','lab_ceramic.png','lab_paper.png']]; w=sum(i.width for i in ims); c=Image.new('RGB',(w,ims[0].height)); x=0
for i in ims: c.paste(i,(x,0)); x+=i.width
c.resize((w*30//100,ims[0].height*30//100)).save('all.png')
