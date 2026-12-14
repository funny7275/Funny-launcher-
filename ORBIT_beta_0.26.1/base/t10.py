import os as _os;_B=_os.path.dirname(_os.path.abspath(__file__))
from playwright.sync_api import sync_playwright
O=_B+'/out/'; R=[]
def ok(n,c,i=''): R.append(bool(c)); print(('OK ' if c else 'NG ')+n+' '+str(i)[:220])
MOCK="""window.__O=[];window.__M={on:true,pkg:'p1',app:'YT Music',title:'夜に駆ける・とても長い曲名のテスト',artist:'YOASOBI',playing:true,art:'a1',dur:261000,pos:60000,spd:1,at:1000,now:1000};
window.__N=[{key:'n1',pkg:'p0',app:'LINE',title:'田中',text:'了解です。明日よろしく',t:Date.now()-120000,clear:true},{key:'n2',pkg:'p0',app:'LINE',title:'母',text:'今日ごはんいる？',t:Date.now()-60000,clear:true},{key:'n3',pkg:'p2',app:'Gmail',title:'図書館',text:'予約の本が届きました',t:Date.now()-3600000,clear:true},{key:'n4',pkg:'p1',app:'YT Music',title:'再生中',text:'',t:Date.now(),clear:false,ongoing:true}];
window.OrbitNative={apps:()=>JSON.stringify(['LINE','YT Music','Gmail'].map((n,i)=>({id:'i'+i,pkg:'p'+i,name:n,cat:i}))),vibrate(){},battery:()=>'{"level":64,"charging":false}',showWallpaper(){},state:()=>JSON.stringify({home:'orbit',notif:true,cal:true,a11y:false}),notifGranted:()=>true,notifs:()=>JSON.stringify(__N),
openSettings(k){__O.push(k);return true},media:()=>JSON.stringify(__M),mediaCmd(c){__O.push('mc:'+c);if(c==='toggle')__M.playing=!__M.playing;return true},notifDismiss(k){__O.push('dis:'+k);__N=__N.filter(n=>n.key!==k);return true},notifOpen(k){__O.push('open:'+k);return true},notifClear(){__O.push('clr');__N=__N.filter(n=>!n.clear)},openNotifPanel(){__O.push('panel');return 'sb'},launch(id){__O.push('launch:'+id);return true},events:()=>'[]'};
localStorage.setItem('ob:s',JSON.stringify({onb:1,cols:4,rows:6,badge:1,permAskV:10}))"""
with sync_playwright() as p:
    b=p.chromium.launch(); ctx=b.new_context(viewport={'width':390,'height':844},has_touch=True,device_scale_factor=2)
    q=ctx.new_page(); errs=[]; q.on('pageerror',lambda e: errs.append(str(e.stack or e)[:300])); q.add_init_script(MOCK)
    q.goto('http://127.0.0.1:8765/orbit_apk.html'); q.wait_for_timeout(1200); Q=q.evaluate
    ok('下へ払うの初期：通知（ORBIT）に移る', Q("OB.S.down")=='notifs' and Q("OB.S.downV")==2, Q("OB.S.down"))
    Q("FX.addPart('music')"); q.wait_for_timeout(700)
    Q("window.__it=OB.S.pages.flat().find(x=>x&&x.t==='o'&&x.k==='music')"); mu="__it"
    def size(w,h): Q(mu+".w=%d;%s.h=%d;ORBIT_N.on('notif')"%(w,mu,h)); q.wait_for_timeout(400)
    def box(sel): return Q("(()=>{const e=document.querySelector('%s');if(!e)return null;const r=e.getBoundingClientRect();return [r.left,r.top,r.right,r.bottom]})()"%sel)
    def inside(sel):
        pl=box('.ow-music'); bs=Q("[...document.querySelectorAll('%s')].map(e=>{const r=e.getBoundingClientRect();return [r.left,r.top,r.right,r.bottom]})"%sel)
        return pl and bs and all(x[0]>=pl[0]-1 and x[2]<=pl[2]+1 and x[1]>=pl[1]-1 and x[3]<=pl[3]+1 for x in bs)
    t=Q("document.querySelector('.ow-music').textContent")
    ok('4×1：曲名・アーティストが出る', '夜に駆ける' in t and 'YOASOBI' in t, t)
    ok('4×1：3つのボタンが部品の中に収まる', inside('.ow-music button'))
    ok('進み具合の線', Q("!!document.querySelector('.ow-music .pg i')") and abs(float(Q("parseFloat(/scaleX\\(([\\d.]+)/.exec(document.querySelector('.ow-music .pg i').style.transform)[1])*100"))-23)<3, Q("document.querySelector('.ow-music .pg i').style.transform"))
    q.wait_for_timeout(400)
    ok('ジャケット絵が読めない時は音符の絵に替わる（ブラウザでは絵が無い）', Q("!!document.querySelector('.ow-music .art.na svg')"))
    q.screenshot(path=O+'m_4x1.png')
    size(2,2); t=Q("document.querySelector('.ow-music').textContent")
    ok('2×2：縦に並べる（曲名・アプリ名・ボタン）', Q("!!document.querySelector('.muS')") and '夜に駆ける' in t and 'YT Music' in t)
    ok('2×2：ボタンが部品の中に収まる', inside('.ow-music button'), [box('.ow-music'),Q("[...document.querySelectorAll('.ow-music button')].map(e=>e.getBoundingClientRect().right)")])
    ok('2×2：曲名が見える幅がある', (box('.muS .tx b') or [0,0,0,0])[2]-(box('.muS .tx b') or [0,0,0,0])[0]>80, box('.muS .tx b'))
    q.screenshot(path=O+'m_2x2.png')
    size(2,1); ok('2×1：曲名＋ボタン', Q("!!document.querySelector('.muT')") and inside('.ow-music button')); q.screenshot(path=O+'m_2x1.png')
    size(4,2); ok('4×2：大きい絵＋曲名＋ボタン', Q("!!document.querySelector('.muL')") and inside('.ow-music button')); q.screenshot(path=O+'m_4x2.png')
    # スタックの中（右に点がある）
    Q(mu+".k='stack';%s.ks=['music','batt'];%s.i=0;%s.w=2;%s.h=2;ORBIT_N.on('notif')"%(mu,mu,mu,mu)); q.wait_for_timeout(400)
    sd=box('.stk .sdots'); bt=Q("[...document.querySelectorAll('.stk button')].map(e=>e.getBoundingClientRect().right)")
    ok('スタック 2×2 の音楽：ボタンが右の点と重ならない', sd and bt and max(bt)<=sd[0]+2, [sd,bt]); q.screenshot(path=O+'m_stack.png')
    Q(mu+".k='music';delete %s.ks;%s.w=4;%s.h=1;ORBIT_N.on('notif')"%(mu,mu,mu)); q.wait_for_timeout(400)
    r=box('.ow-music [data-mc=toggle]'); q.mouse.click((r[0]+r[2])/2,(r[1]+r[3])/2); q.wait_for_timeout(100)
    ok('再生・一時停止：押してすぐ絵が変わり、命令が届く', 'mc:toggle' in Q("__O") and 'M8 5l11' in Q("document.querySelector('.ow-music [data-mc=toggle]').innerHTML"))
    q.wait_for_timeout(600)
    Q("__M={on:false};ORBIT_N.on('notif')"); q.wait_for_timeout(400); t=Q("document.querySelector('.ow-music').textContent")
    ok('止めた後：「再生していません・押すと YT Music を開きます」', '再生していません' in t and 'YT Music' in t, t)
    r=box('.ow-music'); q.mouse.click(r[0]+30,(r[1]+r[3])/2); q.wait_for_timeout(300); ok('止めた後に押す → 最後の音楽アプリを開く', any(x.startswith('launch:') for x in Q("__O")), Q("__O"))
    Q("__M={on:true,pkg:'p1',app:'YT Music',title:'夜に駆ける',artist:'YOASOBI',playing:true};ORBIT_N.on('notif')"); q.wait_for_timeout(300)
    # 通知の一覧
    Q("FX.doAct('notifs')"); q.wait_for_timeout(500)
    t=Q("document.querySelector('#ntp').textContent")
    ok('下へ払う → 通知の一覧（アプリごと・新しい順）', 'LINE' in t and '田中' in t and 'Gmail' in t and '図書館' in t, t[:120])
    ok('一覧の上に再生中の曲', Q("!!document.querySelector('#ntp .nmu .mu')"))
    q.screenshot(path=O+'n_panel.png')
    n=box('#ntp .ni[data-k=n3]'); q.mouse.move(n[0]+40,(n[1]+n[3])/2); q.mouse.down(); 
    for i in range(1,9): q.mouse.move(n[0]+40+i*20,(n[1]+n[3])/2); q.wait_for_timeout(16)
    q.mouse.up(); q.wait_for_timeout(500)
    ok('横に払う → その通知を消す', 'dis:n3' in Q("__O") and not Q("!!document.querySelector('#ntp .ni[data-k=n3]')"), Q("__O"))
    n=box('#ntp .ni[data-k=n1]'); q.mouse.click(n[0]+60,(n[1]+n[3])/2); q.wait_for_timeout(400)
    ok('押す → その通知の画面を開いて、一覧を閉じる', 'open:n1' in Q("__O") and not Q("document.querySelector('#ntp.on')"))
    q.wait_for_timeout(300); Q("FX.doAct('notifs')"); q.wait_for_timeout(400); Q("document.querySelector('#ntp [data-nx=clr]').click()"); q.wait_for_timeout(600)
    ok('すべて消す（再生中の曲の通知は上の曲の欄にまとめる）', 'clr' in Q("__O") and Q("document.querySelectorAll('#ntp .ni').length")==0 and Q("!!document.querySelector('#ntp .nmu')"))
    Q("ORBIT_N.back()"); q.wait_for_timeout(400); ok('戻るで閉じる', not Q("!!document.querySelector('#ntp')"))
    Q("FX.doAct('notifs')"); q.wait_for_timeout(400); Q("document.querySelector('#ntp [data-nx=sys]').click()"); q.wait_for_timeout(500)
    ok('「端末のパネル」→ 端末の通知パネルを頼む', 'panel' in Q("__O"))
    Q("OB.S.down='shade'"); Q("FX.permSheet()"); q.wait_for_timeout(300); ok('端末の通知パネルを選ぶと、許可の板にユーザー補助が並ぶ', 'ユーザー補助' in Q("document.querySelector('#perm').textContent")); Q("document.querySelector('#perm [data-pmx]').click()")
    ok('エラーなし', not errs, errs); b.close()
    b=p.chromium.launch(); ctx=b.new_context(viewport={'width':390,'height':844},has_touch=True); h=ctx.new_page(); e2=[]; h.on('pageerror',lambda e: e2.append(str(e)[:300])); h.goto('http://127.0.0.1:8765/orbit.html'); h.wait_for_timeout(900)
    h.evaluate("FX.doAct('notifs')"); h.wait_for_timeout(400); ok('ブラウザ：見本の通知で一覧が開く', '田中' in h.evaluate("document.querySelector('#ntp').textContent")); h.screenshot(path=O+'n_browser.png')
    ok('ブラウザ：エラーなし', not e2, e2); b.close()
print('RESULT',sum(R),'/',len(R))
