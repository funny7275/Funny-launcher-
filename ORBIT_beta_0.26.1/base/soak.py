import os as _os;_B=_os.path.dirname(_os.path.abspath(__file__))
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(args=['--enable-precise-memory-info','--js-flags=--expose-gc']); pg=b.new_context(viewport={'width':390,'height':844},device_scale_factor=2).new_page(); errs=[]
    pg.on('pageerror',lambda e: errs.append(str(e)[:300])); pg.goto('file://'+_B+'/dist/orbit.html'); pg.wait_for_timeout(900); E=pg.evaluate
    E("OB.S.pet=1;OB.S.amb='rich';OB.S.tr='none'"); m=[]; cost={}
    for rnd in range(4):
        for w in ['night','deep','garden','city','base','plain']:
            E("FX.pickWorld(%r)"%w); pg.wait_for_timeout(2500)
            for i in range(6): E("FX.emptyTap({clientX:%d,clientY:%d,timeStamp:performance.now()})"%(60+i*50,200+i*40))
            cost[w]=round(E("FX.FXE.cost"),2)
        E("gc()"); m.append(round(E("performance.memory.usedJSHeapSize")/1e6,2))
    print('heap MB per round',m,'cost ms',cost,'ql',E("FX.FXE.ql"),errs)
    # 小さい画面・大きい画面
    for vw,vh in [(320,640),(412,915),(600,960)]:
        pg.set_viewport_size({'width':vw,'height':vh}); pg.wait_for_timeout(600); E("FX.pickWorld('base')"); pg.wait_for_timeout(500); print(vw,vh,E("JSON.stringify(Object.fromEntries(Object.entries(FX.WD.base.P).map(([k,v])=>[k,v.slice(0,2).map(Math.round)])))"), E("FX.WD.city.y0"))
    b.close()
