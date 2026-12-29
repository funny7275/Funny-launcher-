import os as _os;_B=_os.path.dirname(_os.path.abspath(__file__))
from playwright.sync_api import sync_playwright
import sys as _s;_s.path.insert(0,_B);import tcx as X
O=_B+'/out/'; R=[]
def ok(n,c,i=''): R.append(bool(c)); print(('OK ' if c else 'NG ')+n+' '+str(i)[:220])
with sync_playwright() as p:
    b=p.chromium.launch(); ctx=b.new_context(viewport={'width':390,'height':844},has_touch=True,device_scale_factor=2)
    h=ctx.new_page(); errs=[]; h.on('pageerror',lambda e: errs.append(str(e.stack or e)[:300])); h.goto('http://127.0.0.1:8765/orbit.html'); h.wait_for_timeout(1000); E=h.evaluate
    def rect(js): return E("(()=>{const e=%s;if(!e)return null;const r=e.getBoundingClientRect();return [r.left,r.top,r.right,r.bottom]})()"%js)
    bd=rect("document.querySelector('#pages .it>.bd')"); ic=rect("document.querySelector('#pages .it>.bd').parentElement.querySelector('.ic')")
    ok('通知の数：アイコンの右上の角に重なる', bd and ic and -12<=bd[1]-ic[1]<=2 and bd[0]<ic[2] and bd[2]>ic[2], [bd,ic])
    E("OB.S.bdShape='dot';OB.S.bdCol='white';OB.S.bdPos='tl';OB.S.bdSize=120;ORBIT_N.on('notif')"); h.wait_for_timeout(300)
    bd=rect("document.querySelector('#pages .it>.bd')"); ok('点だけ・白・左上に変えられる', bd and bd[2]-bd[0]<16 and bd[0]<ic[0]+4 and 'rgb(255, 255, 255)' in E("getComputedStyle(document.querySelector('#pages .it>.bd')).backgroundColor"), bd)
    E("OB.S.bdShape='sq';OB.S.bdCol='blue';OB.S.bdPos='tr';OB.S.bdSize=100;OB.S.bdRing=1;ORBIT_N.on('notif')"); h.wait_for_timeout(300)
    ok('四角・青・ふち', E("getComputedStyle(document.querySelector('#pages .it>.bd')).borderRadius")=='6px' and 'rgb(10, 132, 255)' in E("getComputedStyle(document.querySelector('#pages .it>.bd')).backgroundColor") and 'rgba(255, 255, 255' in E("getComputedStyle(document.querySelector('#pages .it>.bd')).boxShadow"))
    E("OB.S.bdShape='pill';OB.S.bdCol='red';OB.S.bdRing=0;ORBIT_N.on('notif')"); h.screenshot(path=O+'b_badge.png')
    # スタック
    E("FX.addPart('stack')"); h.wait_for_timeout(600); E("FX.goPage(FX.CUR)"); h.wait_for_timeout(500)
    st="OB.S.pages.flat().find(x=>x&&x.t==='o'&&x.k==='stack')"; r=rect("OB.ELS.get('o:'+%s.oid)"%st); cx=(r[0]+r[2])/2-20; cy=(r[1]+r[3])/2
    i0=E(st+".i||0"); h.mouse.move(cx,cy); h.mouse.down()
    for i in range(1,9): h.mouse.move(cx,cy-i*10); h.wait_for_timeout(16)
    mid=E("document.querySelector('.stk>div').style.transform"); h.mouse.up(); h.wait_for_timeout(500)
    ok('スタックの上で上へ払う → 次の部品（指についてくる）', E(st+".i")==(i0+1)%3 and 'translateY' in mid, [E(st+".i"),mid])
    ok('そのときアプリ一覧は出ない', E("OB.DY.v")>.95, E("OB.DY.v"))
    h.mouse.move(cx,cy-30); h.mouse.down()
    for i in range(1,9): h.mouse.move(cx,cy-30+i*10); h.wait_for_timeout(16)
    h.mouse.up(); h.wait_for_timeout(500); ok('下へ払う → 前の部品に戻る（通知の一覧も出ない）', E(st+".i")==i0 and not E("!!document.querySelector('#ntp')"))
    h.mouse.move(cx,cy); h.mouse.down(); h.mouse.move(cx,cy-12); h.mouse.move(cx,cy-20); h.mouse.up(); h.wait_for_timeout(400); ok('少しだけ払った時は切り替えない', E(st+".i")==i0)
    E("FX.goPage(0)"); h.wait_for_timeout(500); h.mouse.move(200,560); h.mouse.down()
    for i in range(8): h.mouse.move(200,560-i*40); h.wait_for_timeout(12)
    h.mouse.up(); h.wait_for_timeout(600); ok('スタック以外で上へ払う → アプリ一覧（今まで通り）', E("OB.DY.v")<.2, E("OB.DY.v"))
    E("OB.drawer(false)"); h.wait_for_timeout(500)
    # 運ぶ
    E("window.__rip=0;window.__st=[];const r0=FXE.E.ripple;FXE.E.ripple=function(){__rip++;__st.push(new Error().stack.slice(0,500));return r0.apply(this,arguments)};0")
    a=rect("[...document.querySelectorAll('#pages .it')].find(e=>e._it&&e._it.t==='a').querySelector('.ic')"); ax=(a[0]+a[2])/2; ay=(a[1]+a[3])/2
    h.mouse.move(ax,ay); h.mouse.down(); h.wait_for_timeout(500)
    for i in range(1,13): h.mouse.move(ax+i*6,ay+i*14); h.wait_for_timeout(30)
    sl=rect("document.querySelector('#slot.on')"); icw=a[2]-a[0]
    ok('運ぶ時の印：アイコンと同じ大きさ・形', sl and abs((sl[2]-sl[0])-icw/0.9)<8 and abs((sl[3]-sl[1])-(sl[2]-sl[0]))<1 and E("document.querySelector('#slot').style.borderRadius")!='', [sl,icw,E("document.querySelector('#slot').style.borderRadius")])
    h.screenshot(path=O+'b_slot.png'); h.mouse.up(); h.wait_for_timeout(700)
    ok("置いた時：初期は波紋を出さない", E("__rip")==0, E("__st"))
    E("OB.S.dropFx='ripple'"); a=rect("[...document.querySelectorAll('#pages .it')].find(e=>e._it&&e._it.t==='a').querySelector('.ic')"); ax=(a[0]+a[2])/2; ay=(a[1]+a[3])/2
    h.mouse.move(ax,ay); h.mouse.down(); h.wait_for_timeout(500)
    for i in range(1,13): h.mouse.move(ax-i*6,ay+i*14); h.wait_for_timeout(30)
    mt=E("document.querySelector('#ghost').style.display+'|'+document.querySelector('#rm').className"); h.mouse.up(); h.wait_for_timeout(500); ok("「波紋」を選んだ時だけ波紋", E("__rip")>=1, [E("__rip"),mt,E("OB.S.amb"),a])
    ok('エラーなし', not errs, errs); b.close()
    # Studio
    b=p.chromium.launch(); q=b.new_page(viewport={'width':390,'height':844}); e3=[]; q.on('pageerror',lambda e: e3.append(str(e)[:300])); q.goto('http://127.0.0.1:8765/studio.html'); q.wait_for_timeout(1500)
    ok('Studio：数の形・色・大きさ・場所、置いた時、運ぶ時の印、スタックを払う', X.keys_in(q.evaluate,'notif',['bdShape','bdCol','bdSize','bdPos']) and X.keys_in(q.evaluate,'layout',['dropFx','slotSty']) and X.keys_in(q.evaluate,'widget',['stkSwipe']))
    q.evaluate("STUDIO.nav('notif')"); q.wait_for_timeout(500); ok('Studio：通知の板に「数の形」が出る', '数の形' in q.evaluate("document.querySelector('.cx-sh.on .cx-pg:last-child').textContent"))
    ok('Studio：エラーなし', not e3, e3); b.close()
print('RESULT',sum(R),'/',len(R))
