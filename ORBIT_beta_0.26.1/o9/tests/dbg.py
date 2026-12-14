import re,sys
src=open('tests/t_v10.py').read()
mock=re.search(r'MOCK = r"""(.*?)"""',src,re.S).group(1)
from playwright.sync_api import sync_playwright
ev=lambda pg,js: pg.evaluate("js=>{const r=(0,eval)(js);return typeof r==='function'?null:r}",js)
with sync_playwright() as p:
    b=p.chromium.launch(); ctx=b.new_context(viewport={'width':390,'height':844},has_touch=True); ctx.add_init_script(mock); pg=ctx.new_page()
    pg.on('pageerror',lambda e: print('ERR',str(e.stack)[:400])); pg.goto('file:///home/claude/o9/dist/orbit9_apk.html'); pg.wait_for_timeout(2200)
    ev(pg,"S.motion='off'")
    r=ev(pg,"const r=$('#face').getBoundingClientRect();[r.left,r.top,r.width,r.height]"); print(r)
    print(ev(pg,"(()=>{const e=document.elementFromPoint(%f,%f);return e.tagName+'#'+e.id+'.'+e.className+' / '+(e.closest('#face')?'in':'out')})()"%(r[0]+60,r[1]+60)))
    pg.mouse.move(r[0]+60,r[1]+60); pg.mouse.down(); pg.wait_for_timeout(650); pg.mouse.up(); pg.wait_for_timeout(300)
    print('sheets',ev(pg,"$$('.sheet').length+' '+L.items.length+' SC='+SC.cur"))
    ev(pg,"L.closeAll()")
    ev(pg,"openScreen('archive')"); pg.wait_for_timeout(600)
    ev(pg,"$('#scr .st2-cat[data-v=\"clock\"]').click()"); pg.wait_for_timeout(500)
    print(ev(pg,"SC.ui.cat+' '+L.items.length+' '+SC.cur"))
    print(ev(pg,"String(ORBIT_N.back())"), ev(pg,"String(SC.ui.cat)+' '+SC.cur+' '+!!$('#scr .st2-q input')"))
    b.close()
