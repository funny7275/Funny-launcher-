import re,json
from playwright.sync_api import sync_playwright
mock=re.search(r'MOCK = r"""(.*?)"""',open('/home/claude/o9/tests/t_v10.py').read(),re.S).group(1)
ev=lambda pg,js: pg.evaluate("js=>{const r=(0,eval)(js);return typeof r==='function'?null:r}",js)
with sync_playwright() as p:
    b=p.chromium.launch(); ctx=b.new_context(viewport={'width':390,'height':844},has_touch=True); ctx.add_init_script(mock); pg=ctx.new_page(); pg.goto('file:///home/claude/o9/dist/orbit9_apk.html'); pg.wait_for_timeout(2500)
    print('SETS',ev(pg,"SETS.length"), ev(pg,"JSON.stringify(SETS.reduce((m,r)=>(m[r[0]]=(m[r[0]]||0)+1,m),{}))"))
    print('settings sections',ev(pg,"st2Sections().length"), 'cats',ev(pg,"JSON.stringify(Object.entries(st2Of()).map(([k,v])=>[k,v.length]))"))
    print('screens',ev(pg,"typeof SCREENS!=='undefined'?JSON.stringify(Object.keys(SCREENS)):''"))
    print('S.scr',ev(pg,"JSON.stringify(S.scr)"))
    print('GACT',ev(pg,"JSON.stringify(Object.keys(GACT))"))
    print('S.gest',ev(pg,"JSON.stringify(S.gest||S.g||null)"))
    print('B4A',ev(pg,"typeof B4A!=='undefined'?JSON.stringify(B4A.map(x=>x.slice(0,2))):''"))
    print('MODES',ev(pg,"typeof MODE0!=='undefined'?JSON.stringify(Object.keys(MODE0)):''"))
    print('S keys',ev(pg,"JSON.stringify(Object.keys(S))"))
    print('S.set',ev(pg,"JSON.stringify(S.set)"))
    print('home children', ev(pg,"[...document.querySelectorAll('#app > *, #stage > *')].filter(n=>{const r=n.getBoundingClientRect();return r.width>4&&getComputedStyle(n).display!=='none'&&+getComputedStyle(n).opacity>0}).map(n=>n.tagName+'#'+n.id+'.'+[...n.classList].slice(0,2).join('.')).join(' | ')"))
    print('layouts',ev(pg,"typeof LAYOUTS!=='undefined'?JSON.stringify(Object.keys(LAYOUTS)):S.layout"))
    print('systems',ev(pg,"JSON.stringify((S.sys||S.systems||[]).length)"), ev(pg,"S.layout+' '+S.tone+' '+S.mat"))
    pg.screenshot(path='tests/out/inv_home.png')
    for s in ['signal','galaxy','control','nexus','peek','lab','archive']:
        try:
            ev(pg,"closeScreen(true)"); pg.wait_for_timeout(350); ev(pg,"openScreen('%s')"%s); pg.wait_for_timeout(900); print(s, ev(pg,"SC.cur"), len(ev(pg,"$('#scr').innerText")), ev(pg,"$$('#scr button').length")); pg.screenshot(path='tests/out/inv_%s.png'%s)
        except Exception as e: print(s,'x',str(e)[:80])
    b.close()
