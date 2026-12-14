"""0.10.1 動きの道具箱の確かめ（見本の Android を入れたブラウザ）"""
import re
from playwright.sync_api import sync_playwright
O='/home/claude/o9/tests/out/'; import os; os.makedirs(O,exist_ok=True)
mock=re.search(r'MOCK = r"""(.*?)"""',open('/home/claude/o9/tests/t_v10.py').read(),re.S).group(1)
R=[]
def ok(n,c,i=''): R.append(bool(c)); print(('OK ' if c else 'NG ')+n+' '+str(i)[:200])
ev=lambda pg,js: pg.evaluate("js=>{const r=(0,eval)(js);return typeof r==='function'?null:r}",js)
with sync_playwright() as p:
    b=p.chromium.launch(); ctx=b.new_context(viewport={'width':390,'height':844},has_touch=True); ctx.add_init_script(mock); pg=ctx.new_page(); errs=[]
    pg.on('pageerror',lambda e: errs.append(str(e.stack)[:300])); pg.goto('file:///home/claude/o9/dist/orbit9_apk.html'); pg.wait_for_timeout(2200)
    ev(pg,"S.motion='normal'")
    ok('道具箱がある・入っている', ev(pg,"typeof MK==='object'&&MK.on()"))
    ev(pg,"openScreen('archive')"); pg.wait_for_timeout(60)
    ok('設定の一覧：行がずれて現れる', ev(pg,"$$('#scr .st2-cat').filter(n=>n.getAnimations().length).length")>=6, ev(pg,"$$('#scr .st2-cat').filter(n=>n.getAnimations().length).length"))
    ok('設定の一覧：絵が線で描かれる', ev(pg,"$$('#scr .st2-cat svg path').filter(n=>n.getAnimations().length).length")>=4)
    pg.screenshot(path=O+'mk_set.png'); pg.wait_for_timeout(900)
    ok('…終わると元どおり（残らない）', ev(pg,"$$('#scr .st2-cat').filter(n=>n.getAnimations().length).length")==0)
    ev(pg,"closeScreen(true)"); pg.wait_for_timeout(400)
    ev(pg,"orbitApps()"); pg.wait_for_timeout(700); k=ev(pg,"$$('.oa-on .oa-r')[2].querySelector('b').textContent"); ev(pg,"$('.oa-on [data-off]').click()"); pg.wait_for_timeout(80)
    ok('軌道のアプリ：外すと残りの行が滑る', ev(pg,"$$('.oa-r').filter(n=>n.getAnimations().length).length")>=1, k)
    pg.screenshot(path=O+'mk_oa.png'); ev(pg,"L.closeAll()"); pg.wait_for_timeout(500)
    ev(pg,"launch('LINE')"); pg.wait_for_timeout(120); ok('起動：粒が出る', ev(pg,"MK._p.length")>0, ev(pg,"MK._p.length")); pg.screenshot(path=O+'mk_burst.png')
    pg.wait_for_timeout(1200); ok('…粒は消えて止まる', ev(pg,"MK._p.length")==0 and ev(pg,"MK._run")==0); ev(pg,"ORBIT_N.on('resume')"); pg.wait_for_timeout(500)
    ok('電池の数字に印がある', ev(pg,"($('#face [data-num=\"bat\"]')||{}).textContent")=='57')
    ev(pg,"const n=document.createElement('b');document.body.appendChild(n);window.__n=n;MK.num(n,10);MK.num(n,90)"); pg.wait_for_timeout(120); mid=int(ev(pg,"__n.textContent")); pg.wait_for_timeout(1500)
    ok('数の追いかけ：途中の数を通って着く', 10<mid<90 and ev(pg,"__n.textContent")=='90', mid)
    ev(pg,"S.set.fx=0"); ev(pg,"MK.burst(100,100)"); ok('「追加の動き」を切ると出ない', ev(pg,"MK._p.length")==0 and not ev(pg,"MK.on()")); ev(pg,"S.set.fx=1")
    ev(pg,"S.motion='off'"); ok('動きを止める設定でも出ない', not ev(pg,"MK.on()"))
    ok('設定に項目がある', ev(pg,"SETS.some(r=>r[1]==='fx')"))
    ok('誤り0', not errs, errs[:3]); b.close()
print('RESULT',sum(R),'/',len(R))
