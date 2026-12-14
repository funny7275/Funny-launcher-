import os as _os;_B=_os.path.dirname(_os.path.abspath(__file__))
from playwright.sync_api import sync_playwright
import json
O=_B+'/out/'; R=[]
def ok(n,c,i=''): R.append(bool(c)); print(('OK ' if c else 'NG ')+n+' '+str(i)[:220])
with sync_playwright() as p:
    b=p.chromium.launch(); ctx=b.new_context(viewport={'width':390,'height':844},has_touch=True,device_scale_factor=2)
    h=ctx.new_page(); errs=[]; h.on('pageerror',lambda e: errs.append(str(e.stack or e)[:300])); h.goto('http://127.0.0.1:8765/orbit.html'); h.wait_for_timeout(1000); E=h.evaluate
    def hold(x,y,ms=700): h.mouse.move(x,y); h.mouse.down(); h.wait_for_timeout(ms); h.mouse.up(); h.wait_for_timeout(350)
    e=E("(()=>{const p=OB.S.pages[0],i=p.lastIndexOf(null),c=i%4,r=Math.floor(i/4)+2;return [10+(c+.5)*92.5,10+(r+.5)*117.3]})()")
    hold(*e); E("document.querySelector('#edit [data-e=widget]').click()"); h.wait_for_timeout(500)
    t=E("document.querySelector('#wpick').textContent"); ok('置く物の板：ORBIT の部品とスマートフォルダ（ブラウザでも）', 'ORBIT の部品' in t and 'スマートフォルダ' in t and 'メモ' in t, t[:90]); h.screenshot(path=O+'p_pick.png')
    E("document.querySelector('#wpick [data-o=batt]').click()"); h.wait_for_timeout(500)
    ok('電池を置く → 2×1 の部品', E("OB.S.pages.flat().some(x=>x&&x.t==='o'&&x.k==='batt'&&x.w===2&&x.h===1)"))
    E("FX.addPart('memo');FX.addPart('stack');FX.addPart('music');FX.addPart('cal')"); h.wait_for_timeout(600)
    ok('メモ・スタック・音楽・予定を置く', E("OB.S.pages.flat().filter(x=>x&&x.t==='o').length")==5)
    ok('音楽・予定：ブラウザでは「アプリ版で出ます」と正直に出す', 'アプリ版で、再生中の曲' in E("document.querySelector('.ow-music').textContent") and 'アプリ版で、カレンダー' in E("document.querySelector('.ow-cal').textContent"))
    memo=E("OB.S.pages.flat().find(x=>x&&x.t==='o'&&x.k==='memo')")
    E("FX.memoEdit(OB.S.pages.flat().find(x=>x&&x.t==='o'&&x.k==='memo'))"); h.wait_for_timeout(200); E("document.querySelector('#memo textarea').value='牛乳を買う\\n7時';document.querySelector('#memo [data-m=ok]').click()"); h.wait_for_timeout(300)
    ok('メモを書く → 部品に出る・保存', '牛乳を買う' in E("document.querySelector('.ow-memo').textContent") and '牛乳' in E("localStorage.getItem('ob:s')"))
    stk="OB.S.pages.flat().find(x=>x&&x.t==='o'&&x.k==='stack')"; ok('スタック：3つ重ねて、1つ目を表示', E(stk+".ks.length")==3 and E("document.querySelectorAll('.stk .sdots i').length")==3)
    for pg in range(len(E("OB.S.pages"))):
        if E("OB.S.pages[%d].some(x=>x&&x.t==='o'&&x.k==='stack')"%pg): E("FX.goPage(%d)"%pg); break
    h.wait_for_timeout(700); r=E("(()=>{const n=document.querySelector('.stk .sdots').getBoundingClientRect();return [n.left+n.width/2,n.top+n.height/2]})()"); h.mouse.click(*r); h.wait_for_timeout(400)
    ok('スタック：右の点を押すと次へ', E(stk+".i")==1, E(stk+".i")); h.screenshot(path=O+'p_parts.png')
    # 長押しの一覧
    n=E("(()=>{const r=OB.ELS.get('o:'+%s.oid).getBoundingClientRect();return [r.left+r.width/2-30,r.top+r.height/2]})()"%stk); h.mouse.move(*n); h.mouse.down(); h.wait_for_timeout(500); h.mouse.up(); h.wait_for_timeout(250); mt=E("document.querySelector('#menu').textContent")
    ok('スタックの長押し：中身を選ぶ・大きさ・外す', '✓ 電池' in mt and 'メモ' in mt and '大きさを変える' in mt, mt); E("[...document.querySelectorAll('#menu button')].find(b=>b.textContent.includes('メモ')&&!b.textContent.includes('書く')).click()"); h.wait_for_timeout(300)
    ok('スタックにメモを足す', 'memo' in E(stk+".ks"))
    # スマートフォルダ
    E("FX.goPage(0)"); E("['LINE','YouTube','マップ','カメラ'].forEach((n,i)=>{OB.S.use[n]=[10-i,Date.now()-i*60000]})"); E("FX.addSmart('freq')"); h.wait_for_timeout(500)
    sf="OB.S.pages.flat().find(x=>x&&x.t==='f'&&x.auto)"; ok('スマートフォルダ「よく使う」：使った回数の順に集まる', E(sf+".apps.slice(0,4).join()")=='LINE,YouTube,マップ,カメラ', E(sf+".apps"))
    E("OB.S.use['時計']=[99,Date.now()]"); E("FX.smartSync()"); ok('使うと入れ替わる', E(sf+".apps[0]")=='時計')
    E(sf+".apps.push('設定')"); E("FX.smartSync()"); ok('手で入れたアプリは固定（先頭に残る）', E(sf+".pin.includes('設定')") and E(sf+".apps[0]")=='設定')
    E("(()=>{const f=%s;f.apps=f.apps.filter(x=>x!=='LINE')})()"%sf); E("FX.smartSync()"); ok('手で出したアプリは二度と入らない', not E(sf+".apps.includes('LINE')") and E(sf+".ex.includes('LINE')"))
    E("FX.addSmart('new')"); ok('中身が空でもスマートフォルダは消えない', E("OB.S.pages.flat().filter(x=>x&&x.t==='f'&&x.auto).length")==2)
    fs=E("(()=>{for(let p=0;p<OB.S.pages.length;p++){const i=OB.S.pages[p].findIndex(x=>x&&x.t==='f'&&x.auto&&x.auto.r==='freq');if(i>=0)return p}})()"); E("FX.goPage(%d)"%fs); h.wait_for_timeout(600)
    f=E("(()=>{const r=OB.ELS.get('f:'+%s.fid).getBoundingClientRect();return [r.left+r.width/2,r.top+30]})()"%sf); h.mouse.click(*f); h.wait_for_timeout(700)
    t=E("document.querySelector('#fbox').textContent"); ok('開くと「自動で集めています」と近道が出る', '自動で集めています：よく使う' in t and '近道' in t, t[:120]); h.screenshot(path=O+'p_smart.png')
    E("document.querySelector('#fsc [data-fsid]').click()"); h.wait_for_timeout(450); ok('近道を押す → 実行してフォルダを閉じる（ブラウザでは知らせだけ）', E("getComputedStyle(document.querySelector('#fold')).display")=='none')
    h.mouse.move(*f); h.mouse.down(); h.wait_for_timeout(500); h.mouse.up(); h.wait_for_timeout(250); mt=E("document.querySelector('#menu').textContent"); ok('スマートフォルダの長押し：集め方を変える・ふつうのフォルダに', '集め方' in mt and 'ふつうのフォルダにする' in mt, mt[:80])
    E("[...document.querySelectorAll('#menu button')].find(b=>b.textContent.includes('集め方')).click()"); h.wait_for_timeout(300); ok('集め方を変える', E(sf+".auto.r")!='freq', E(sf+".auto.r"))
    E("OB.S.use={}");E("for(let i=0;i<14;i++){const a={id:'game'+i,nid:'g'+i,pkg:'g'+i,name:'ゲーム'+i,cat:0,h:i*20};FX.APPS.push(a);FX.BY[a.id]=a}")
    E("FX.addSmart('cat:0')"); h.wait_for_timeout(300); ok('種類ごとのスマートフォルダは8個で止まらず、全部集める（実機で出た不具合）', E("OB.S.pages.flat().find(x=>x&&x.t==='f'&&x.auto&&x.auto.r==='cat:0').apps.length")>=14, E("OB.S.pages.flat().find(x=>x&&x.t==='f'&&x.auto&&x.auto.r==='cat:0').apps.length"))
    ok('下へ払う：初期は「通知（ORBIT）」（端末の通知パネルは選んだ時だけ）', E("OB.S.down")=='notifs')
    # 保存と読み直し
    h.reload(); h.wait_for_timeout(1200); E=h.evaluate; ok('再読み込みしても部品・メモ・スマートフォルダが残る', E("OB.S.pages.flat().filter(x=>x&&x.t==='o').length")==5 and E("OB.S.pages.flat().filter(x=>x&&x.t==='f'&&x.auto).length")>=2 and '牛乳' in E("JSON.stringify(OB.S)"))
    # アイコンの住所
    ok('アイコンパック：絵の住所にパックが付く', E("(OB.S.ipack='x.pack',FX.iconUrl('0:a/b'))")=='/icon/?id=0%3Aa%2Fb&pk=x.pack' and E("(OB.S.ipack='',FX.iconUrl('0:a/b'))")=='/icon/?id=0%3Aa%2Fb')
    # Studio
    st=ctx.new_page(); st.on('pageerror',lambda e: errs.append('studio:'+str(e)[:300])); st.goto('http://127.0.0.1:8765/studio.html'); st.wait_for_timeout(1500); S2=st.evaluate
    S2("STUDIO.nav('folder')"); st.wait_for_timeout(500); t=S2("document.querySelector('#pg').textContent"); ok('Studio：フォルダに近道・スマートフォルダの数', 'フォルダの中にアプリの近道' in t and '出す数' in t)
    S2("document.querySelector('[data-sw=\"ft.fsc\"]').click()"); S2("document.querySelector('#ap').click()"); st.wait_for_timeout(600); ok('近道を切る → ホームに反映', E("OB.S.ft.fsc")==0)
    S2("STUDIO.back();STUDIO.nav('widget')"); st.wait_for_timeout(400); S2("document.querySelector('[data-seg=stackSec][data-v=\"10\"]').click()"); S2("document.querySelector('#ap').click()"); st.wait_for_timeout(600); ok('スタックの自動めくり 10秒 → ホームに反映', E("OB.S.stackSec")==10)
    S2("STUDIO.back();STUDIO.nav('icon')"); st.wait_for_timeout(400); ok('Studio：アイコンパック（ブラウザでは案内）', 'アイコンパック' in S2("document.querySelector('#pg').textContent")); st.screenshot(path=O+'p_studio.png')
    # 橋のまね：権限をこちらから頼む
    b2=p.chromium.launch(); c2=b2.new_context(viewport={'width':390,'height':844},has_touch=True); q=c2.new_page(); e2=[]; q.on('pageerror',lambda e: e2.append(str(e)[:300]))
    q.add_init_script("""window.__O=[];window.OrbitNative={apps:()=>JSON.stringify(['電話','メモ','カメラ'].map((n,i)=>({id:'i'+i,pkg:'p'+i,name:n,cat:i}))),vibrate(){},battery:()=>'{"level":64,"charging":false}',showWallpaper(){},state:()=>JSON.stringify({home:'other',notif:false,cal:false}),notifGranted:()=>false,openSettings(k){__O.push(k);return true},requestCalendar(){__O.push('cal')},requestHome(){__O.push('home')},media:()=>'{"on":false}'};localStorage.setItem('ob:s',JSON.stringify({onb:1,cols:4,rows:6,badge:0}))""")
    q.goto('http://127.0.0.1:8765/orbit_apk.html'); q.wait_for_timeout(1200); Q=q.evaluate
    Q("FX.addPart('music')"); q.wait_for_timeout(900); ok('［橋のまね］音楽を置く → 通知へのアクセスを頼む板が出る', Q("!!document.querySelector('#perm')") and '制限付き設定' in Q("document.querySelector('#perm').textContent")); q.screenshot(path=O+'p_perm.png')
    Q("document.querySelector('#perm [data-pm=notif]').click()"); ok('［橋のまね］「許可する」→ Android の通知へのアクセス画面', 'notif-access' in Q("__O"))
    Q("document.querySelector('#perm [data-pm=info]').click()"); ok('［橋のまね］アプリ情報を開ける（制限付き設定の解除用）', 'orbit' in Q("__O"))
    Q("document.querySelector('#perm [data-pmx]').click()"); Q("FX.addPart('cal')"); q.wait_for_timeout(800); ok('［橋のまね］予定を置く → カレンダーの許可を頼む', 'cal' in Q("__O"), [Q("__O"),e2,Q("document.querySelector('#toast')&&document.querySelector('#toast').textContent")])
    ok('［橋のまね］エラーなし', not e2, e2); b2.close()
    ok('エラーなし', not errs, errs); b.close()
print('RESULT',sum(R),'/',len(R))
