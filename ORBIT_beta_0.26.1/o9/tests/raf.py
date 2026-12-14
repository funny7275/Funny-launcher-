import re
from playwright.sync_api import sync_playwright
mock=re.search(r'MOCK = r"""(.*?)"""',open('/home/claude/o9/tests/t_v10.py').read(),re.S).group(1)
ev=lambda pg,js: pg.evaluate("js=>{const r=(0,eval)(js);return typeof r==='function'?null:r}",js)
with sync_playwright() as p:
    b=p.chromium.launch(); ctx=b.new_context(viewport={'width':390,'height':844}); ctx.add_init_script(mock+""";(()=>{const r0=requestAnimationFrame.bind(window);window.__rs={};window.__on=0;window.requestAnimationFrame=f=>{if(window.__on){const s=(new Error().stack.split('\\n')[2]||'').replace(/.*orbit9_apk.html:/,'L').trim();window.__rs[s]=(window.__rs[s]||0)+1}return r0(f)}})()""")
    pg=ctx.new_page(); pg.goto('file:///home/claude/o9/dist/orbit9_apk.html'); pg.wait_for_timeout(3000)
    for name,js in [('home',''),('settings open',"openScreen('archive')"),('sheet open',"closeScreen(true);setTimeout(()=>orbitApps(),400)"),('orbit stopped',"L.closeAll();S.orbspd=0;S.motion='normal'"),('motion off',"S.motion='off'")]:
        if js: ev(pg,js); pg.wait_for_timeout(1200)
        ev(pg,"__rs={};__on=1"); pg.wait_for_timeout(2000); r=ev(pg,"__on=0,__rs")
        print(name, sorted(((v//2,k) for k,v in r.items()),reverse=True)[:5])
    b.close()
