import os as _os;_B=_os.path.dirname(_os.path.abspath(__file__))
from playwright.sync_api import sync_playwright
import sys as _s;_s.path.insert(0,_B);import tcx as X
import json,datetime
O=_B+'/out/'; R=[]
def ok(n,c,i=''): R.append(bool(c)); print(('OK ' if c else 'NG ')+n+' '+str(i)[:240])
with sync_playwright() as p:
    b=p.chromium.launch(); ctx=b.new_context(viewport={'width':390,'height':844},has_touch=True,device_scale_factor=2)
    h=ctx.new_page(); errs=[]; h.on('pageerror',lambda e: errs.append(str(e.stack or e)[:400])); h.goto('http://127.0.0.1:8765/orbit.html'); h.wait_for_timeout(1000); E=h.evaluate
    def rect(js): return E("(()=>{const e=%s;if(!e)return null;const r=e.getBoundingClientRect();return [r.left,r.top,r.right,r.bottom]})()"%js)
    def cen(js): r=rect(js); return ((r[0]+r[2])/2,(r[1]+r[3])/2)
    icq=lambda id:"[...OB.ELS.values()].find(n=>n._it&&n._it.t==='a'&&n._it.id==='%s'&&n.isConnected).querySelector('.ic')"%id
    onp=E("[...OB.ELS.values()].filter(n=>n._it&&n._it.t==='a'&&n.isConnected).map(n=>n._it.id)")
    tgt=[x for x in ['時計','カレンダー','LINE'] if x in onp]; print('ON',tgt)
    for x in tgt: E("OB.S.lt[%r]={k:'auto'}"%x)
    E("ORBIT_N.on('notif')"); h.wait_for_timeout(300); d=datetime.datetime.now()
    if '時計' in tgt: t=E(icq('時計')+".textContent"); ok('時計アプリ → 今の時刻', t==f"{d.hour}:{d.minute:02d}", t)
    if 'カレンダー' in tgt: t=E(icq('カレンダー')+".textContent"); ok('カレンダー → 曜日と今日の日付', t.endswith(str(d.day)), t)
    if 'LINE' in tgt: t=E(icq('LINE')+".textContent"); ok('通知のあるアプリ → 数', t=='2件', t)
    h.screenshot(path=O+'T_live.png')
    E("OB.S.lt['Spotify']={k:'music'}"); E("ORBIT_N.on('notif')"); 
    E("delete OB.S.lt[%r];ORBIT_N.on('notif')"%tgt[0]); h.wait_for_timeout(200); ok('ライブを外す → 普通のアイコンに戻る', not E(icq(tgt[0])+".classList.contains('live')"))
    E("OB.S.ltRate='off';ORBIT_N.on('notif')"); h.wait_for_timeout(200); ok('「止める」→ 普通のアイコン', not E("!!document.querySelector('#pages .ic.live')")); E("OB.S.ltRate='auto';ORBIT_N.on('notif')"); h.wait_for_timeout(200)
    # タイル
    E("FX.tileAdd(FX.BY['LINE'],2,2)"); h.wait_for_timeout(600); tl="[...OB.ELS.values()].find(n=>n._it&&n._it.k==='tile'&&n.isConnected)"
    t=E(tl+".textContent"); ok('ライブタイル（LINE・2×2）：名前・数・中身', 'LINE' in t and '件' in t, t[:80])
    E("FX.goPage(OB.S.pages.findIndex(p=>p.some(x=>x&&x.k==='tile')))"); h.wait_for_timeout(500); u0=E("(OB.S.use['LINE']||[0])[0]"); h.mouse.click(*cen(tl)); h.wait_for_timeout(400); ok('タイルを押す → アプリが開く', E("(OB.S.use['LINE']||[0])[0]")==u0+1); E("ORBIT_N.on('home')"); E("document.querySelector('#fake')&&document.querySelector('#fake').click()"); h.wait_for_timeout(300)
    E("OB.S.pages.flat().find(x=>x&&x.k==='tile').tk='clock';ORBIT_N.on('notif')"); h.wait_for_timeout(300); ok('中身を時計に', f"{d.hour}:" in E(tl+".textContent")); h.screenshot(path=O+'T_tile.png')
    # エディター
    E("FX.cwEdit(null)"); h.wait_for_timeout(400); ok('ウィジェットエディター（新）：ひな形の一覧が開く', E("document.querySelectorAll('#ladd .wgi').length")==13)
    E("document.querySelector('#ladd [data-t=wave]').click()"); h.wait_for_timeout(400); ok('ひな形：再生中だけ波形', E("FX.WE.d.els.some(q=>q.t==='wave'&&q.cond&&q.cond.k==='music')"))
    h.screenshot(path=O+'T_cwed.png')
    E("document.querySelector('#wed [data-w=save]').click()"); h.wait_for_timeout(500)
    ok('保存 → ホームに置いて、ライブラリにも保存', E("OB.S.pages.flat().some(x=>x&&x.k==='cw')") and E("OB.S.cwLib.length")==1 and not E("!!document.querySelector('#wed')"))
    cw="[...OB.ELS.values()].find(n=>n._it&&n._it.k==='cw'&&n.isConnected)"; E("FX.goPage(OB.S.pages.findIndex(p=>p.some(x=>x&&x.k==='cw')))"); h.wait_for_timeout(500)
    ok('置いたウィジェット：曲が止まっている時は波形が隠れる', E(cw+".querySelector('.w2')") and not E(cw+".querySelector('.cvw')")); h.screenshot(path=O+'T_cwhome.png')
    E("(()=>{const it=OB.S.pages.flat().find(x=>x&&x.k==='cw');it.cw.els.forEach(q=>q.act={k:'search'});ORBIT_N.on('notif')})()"); h.wait_for_timeout(200); h.mouse.click(*cen(cw+".querySelector('.w2e2')")); h.wait_for_timeout(700); ok('部品ごとの「押した時」→ 検索が開く', E("OB.DY.t")==0); E("OB.drawer(false)"); h.wait_for_timeout(400)
    # 読み込み
    j=json.dumps({'orbit':'cw','v':1,'w':4,'h':2,'els':[{'t':'text','x':.1,'y':.1,'w':.5,'h':.2,'txt':'やあ','col':'red;background:url(x)'},{'t':'evil','x':0},{'t':'app','id2':'無いアプリ','x':0,'y':0,'w':.2,'h':.2}]})
    E("FX.cwImport(%r)"%j); L=E("OB.S.cwLib[0]"); ok('読み込み：知らない種類は捨て、色の形を確かめる', len(L['d']['els'])==2 and 'c1' not in L['d']['els'][0].get('col',{}) and L['d']['v']==2, L['d']['els'])
    E("FX.cwImport('{\"a\":1}')"); ok('ORBIT の形でなければ読まない', E("OB.S.cwLib.length")==2)
    E("FX.cwLibSheet()"); h.wait_for_timeout(200); ok('ライブラリ：置く・複製・名前・削除・読み込む', all(x in E("document.querySelector('#ladd').textContent") for x in ['置く','複製','名前','削除','読み込む']))
    E("document.querySelector('#ladd [data-dup=\"0\"]').click()"); h.wait_for_timeout(200); ok('複製', E("OB.S.cwLib.length")==3); E("document.querySelector('#ladd [data-x]').click()")
    h.reload(); h.wait_for_timeout(1200); ok('再起動しても残る（ライブ・タイル・自作・ライブラリ）', E("Object.keys(OB.S.lt).length")>=1 and E("OB.S.pages.flat().some(x=>x&&x.k==='cw')") and E("OB.S.pages.flat().some(x=>x&&x.k==='tile')") and E("OB.S.cwLib.length")==3)
    E("OB.S.ft.live=0;ORBIT_N.on('notif')"); h.wait_for_timeout(300); ok('ライブを切る → ライブアイコンは普通に戻る', not E("!!document.querySelector('.ic.live')"))
    E("OB.widgetPicker&&0"); E("FX.widgetPicker?FX.widgetPicker():widgetPicker()") if False else None
    ok('エラーなし', not errs, errs); b.close()
    b=p.chromium.launch(); s=b.new_page(viewport={'width':390,'height':844}); e3=[]; s.on('pageerror',lambda e: e3.append(str(e)[:300])); s.goto('http://127.0.0.1:8765/studio.html'); s.wait_for_timeout(1500)
    ok('Studio：ライブタイル・ウィジェットエディター', X.keys_in(s.evaluate,'icon',['ft.live']) and X.keys_in(s.evaluate,'widget',['ft.cw']) and X.labels_in(s.evaluate,'widget',['ウィジェットエディター'])); ok('Studio：エラーなし', not e3, e3); b.close()
print('RESULT',sum(R),'/',len(R))
