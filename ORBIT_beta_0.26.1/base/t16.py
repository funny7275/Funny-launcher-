import os as _os;_B=_os.path.dirname(_os.path.abspath(__file__))
from playwright.sync_api import sync_playwright
import json
O=_B+'/out/'; R=[]
def ok(n,c,i=''): R.append(bool(c)); print(('OK ' if c else 'NG ')+n+' '+str(i)[:240])
MOCK="""window.__O=[];window.__C={head:false,bt:false,wifi:true};window.__B={level:80,charging:false};
window.OrbitNative={apps:()=>JSON.stringify([['ゲームA',0],['LINE',4],['音楽',1],['メモ',7]].map(([n,c],i)=>({id:'i'+i,pkg:'p'+i,name:n,cat:c}))),vibrate(){},battery:()=>JSON.stringify(__B),showWallpaper(){},state:()=>JSON.stringify({home:'orbit',notif:true,cal:true}),notifGranted:()=>true,notifs:()=>'[]',events:()=>'[]',calendarGranted:()=>true,
conn:()=>JSON.stringify(__C),eventNow:()=>'{}',launch(id){__O.push('launch:'+id);return true},openSettings(){return true},media:()=>'{}'};
if(!localStorage.getItem('ob:s'))localStorage.setItem('ob:s',JSON.stringify({onb:1,permAskV:10,auto:{on:1,lock:0,cur:null,rules:[{id:5,type:'time',from:'07:00',to:'08:00',days:[1],scene:1}]}}))"""
with sync_playwright() as p:
    b=p.chromium.launch(); ctx=b.new_context(viewport={'width':390,'height':844},has_touch=True,device_scale_factor=2)
    h=ctx.new_page(); errs=[]; h.on('pageerror',lambda e: errs.append(str(e.stack or e)[:400])); h.add_init_script(MOCK); h.goto('http://127.0.0.1:8765/orbit_apk.html'); h.wait_for_timeout(1300); E=h.evaluate
    r0=E("OB.S.auto.rules[0]"); ok('前の決まり（時刻→場面）を新しい形に移す', r0['conds'][0]['type']=='time' and r0['conds'][0]['days']==[1] and r0['acts'][0]['type']=='scene', r0)
    E("OB.S.auto.rules=[];OB.S.auto.on=1;OB.S.auto.lastAt=0;0")
    E("OB.S.auto.rules.push({id:11,name:'イヤホンで音楽',on:1,conds:[{type:'head'}],acts:[{type:'layout',v:'info'},{type:'ibopen',k:'music'}],back:1});0")
    E("FX.autoRun('now')"); h.wait_for_timeout(300); ok('条件に合わない時は何もしない', E("OB.S.layout")!='info' and not E("OB.S.auto.cur"))
    mo0=E("JSON.stringify(FX.INF.groups.flatMap(g=>g.blocks).filter(b=>b.k==='music').map(b=>b.open))")
    E("__C.head=true;ORBIT_N.on('conn')"); h.wait_for_timeout(1400)
    ok('イヤホンをつなぐ → 構成がインフォメーション・音楽ブロックが開く', E("OB.S.layout")=='info' and E("FX.INF.groups.flatMap(g=>g.blocks).filter(b=>b.k==='music').every(b=>b.open)") and E("OB.S.auto.cur")==11)
    ok('履歴に残る', 'イヤホンで音楽' in E("OB.S.auto.log[0].x"))
    E("OB.S.auto.lastAt=0;__C.head=false;ORBIT_N.on('conn')"); h.wait_for_timeout(1400)
    ok('外す → 元に戻す（構成・ブロック）', E("OB.S.layout")!='info' and E("JSON.stringify(FX.INF.groups.flatMap(g=>g.blocks).filter(b=>b.k==='music').map(b=>b.open))")==mo0 and not E("OB.S.auto.cur"))
    E("OB.S.auto.lastAt=Date.now();__C.head=true;FX.autoRun('conn')"); h.wait_for_timeout(300); ok('続けて切り替えない間隔の間は待つ', E("OB.S.layout")!='info')
    E("OB.S.auto.lastAt=0;0"); h.mouse.click(5,300); E("FX.autoRun('conn')"); h.wait_for_timeout(300); ok('指で触った直後は待つ', E("OB.S.layout")!='info')
    E("OB.S.auto.lock=1;OB.S.auto.lastAt=0;FX.autoRun('now')"); h.wait_for_timeout(300); ok('固定中は切り替えない', E("OB.S.layout")!='info'); E("OB.S.auto.lock=0;OB.S.auto.pauseUntil=Date.now()+60000;FX.autoRun('now')"); h.wait_for_timeout(300); ok('一時停止中は切り替えない', E("OB.S.layout")!='info'); E("OB.S.auto.pauseUntil=0;0")
    # アプリを開いた後
    E("OB.S.pages.push(OB.S.pages[0].map(()=>null));LTOUCH=0;OB.S.auto.rules=[{id:12,name:'ゲームの後',on:1,conds:[{type:'app',cat:0,min:30}],acts:[{type:'page',n:1}],back:1}];OB.S.auto.cur=null;OB.S.auto.lastAt=0;0"); E("FX.goPage(0)"); h.wait_for_timeout(400)
    E("OB.launch?0:0"); E("FX.BY&&0"); E("(()=>{const a=FX.BY['ゲームA'];launch(a)})()"); h.wait_for_timeout(300); E("document.querySelector('#fake')&&document.querySelector('#fake').click();ORBIT_N.on('home');LTOUCH=0;ORBIT_N.on('resume')"); h.wait_for_timeout(1500)
    ok('ゲームを開いて戻る → ゲームのページ（2ページ目）', E("FX.CUR")==1, E("FX.CUR"))
    # Wi-Fi・電池
    x=E("FX.cHit({type:'wifi',v:0},{now:new Date(),batt:__B,conn:{wifi:true}})"); y=E("FX.cHit({type:'low'},{now:new Date(),batt:{level:15,charging:false},conn:{}})"); z=E("FX.cHit({type:'time',from:'00:00',to:'23:59',days:[(new Date().getDay()+1)%7]},{now:new Date(),batt:null,conn:{}})")
    ok('Wi‑Fi につながっていない・電池20%以下・曜日違い の判定', x==False and y==True and z==False, [x,y,z])
    # 画面
    E("FX.autoSheet()"); h.wait_for_timeout(300); t=E("document.querySelector('#ladd').textContent")
    ok('自動切り替えの画面：決まり・ひな形・モード・間隔・履歴', all(s in t for s in ['決まり','ひな形','モード（場面）','続けて切り替えない間隔','履歴','最後の切り替えを元に戻す']))
    h.screenshot(path=O+'A_sheet.png')
    E("document.querySelector('[data-tpl=\"0\"]').click()"); h.wait_for_timeout(300); ok('ひな形から作る画面', 'イヤホンをつないでいる' in E("document.querySelector('#ruled').textContent"))
    E("document.querySelector('#ruled [data-cadd=time]').click()"); h.wait_for_timeout(100); E("document.querySelector('#ruled [data-cd=\"1:1\"]').click()"); h.wait_for_timeout(100)
    ok('条件を足す（時刻・曜日）', 'かつ' in E("document.querySelector('#ruled').textContent")); h.screenshot(path=O+'A_rule.png')
    E("document.querySelector('#ruled [data-try]').click()"); h.wait_for_timeout(900); ok('いま試す → 動きを見せて「元に戻して続ける」', E("!!document.querySelector('.autry')") and E("FX.INF.groups.flatMap(g=>g.blocks).filter(b=>b.k==='music').every(b=>b.open)"))
    E("document.querySelector('.autry button').click()"); h.wait_for_timeout(500); ok('元に戻して編集に戻る', not E("!!document.querySelector('.autry')") and E("document.querySelector('#ruled').style.visibility")=='')
    E("document.querySelector('#ruled [data-ok]').click()"); h.wait_for_timeout(300); ok('保存（説明つき）', E("OB.S.auto.rules.length")==2 and 'イヤホン' in E("OB.S.auto.rules[1].desc"))
    E("document.querySelector('#ladd [data-rup=\"1\"]').click()"); h.wait_for_timeout(100); ok('優先順を上げる', E("OB.S.auto.rules[0].name")=='イヤホンをつないだら音楽')
    E("document.querySelector('#ladd [data-x]').click()"); h.wait_for_timeout(300)
    E("OB.S.auto.cur=12;OB.S.auto.prev={page:0,layout:'classic'};FX.autoUndo()"); h.wait_for_timeout(500); ok('最後の切り替えを元に戻す → 30分は自動で切り替えない', E("FX.CUR")==0 and E("OB.S.auto.pauseUntil")>E("Date.now()")+25*60000)
    h.reload(); h.wait_for_timeout(1200); ok('再起動しても決まりと履歴が残る', E("OB.S.auto.rules.length")==2 and E("OB.S.auto.log.length")>=3)
    ok('エラーなし', not errs, errs); b.close()
    b=p.chromium.launch(); s=b.new_page(viewport={'width':390,'height':844}); e3=[]; s.on('pageerror',lambda e: e3.append(str(e)[:300])); s.goto('http://127.0.0.1:8765/studio.html'); s.wait_for_timeout(1500)
    ok('Studio：自動切り替えに入口と説明', '決まり・モード・履歴を開く' in s.evaluate("document.body.textContent") or '自動切り替え' in s.evaluate("document.body.textContent")); ok('Studio：エラーなし', not e3, e3); b.close()
print('RESULT',sum(R),'/',len(R))
