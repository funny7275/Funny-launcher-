import os as _os;_B=_os.path.dirname(_os.path.abspath(__file__))
from playwright.sync_api import sync_playwright
import sys as _s;_s.path.insert(0,_B);import tcx as X
O=_B+'/out/'; R=[]
def ok(n,c,i=''): R.append(bool(c)); print(('OK ' if c else 'NG ')+n+' '+str(i)[:240])
with sync_playwright() as p:
    b=p.chromium.launch(); ctx=b.new_context(viewport={'width':390,'height':844},has_touch=True,device_scale_factor=2)
    h=ctx.new_page(); errs=[]; h.on('pageerror',lambda e: errs.append(str(e.stack or e)[:400])); h.goto('http://127.0.0.1:8765/orbit.html'); h.wait_for_timeout(1000); E=h.evaluate
    def rect(js): return E("(()=>{const e=%s;if(!e)return null;const r=e.getBoundingClientRect();return [r.left,r.top,r.right,r.bottom]})()"%js)
    def q(s): E("(()=>{const i=document.querySelector('#q input');i.value=%r;i.dispatchEvent(new Event('input',{bubbles:true}))})()"%s); h.wait_for_timeout(250)
    E("OB.drawer(true)"); h.wait_for_timeout(700)
    r=rect("[...document.querySelectorAll('#didx i')].find(i=>i.dataset.k==='カ'||i.dataset.k==='か')"); h.mouse.move(r[0]+5,(r[1]+r[3])/2); h.mouse.down(); h.wait_for_timeout(250)
    hits=E("[...document.querySelectorAll('#dg .da.idxhit')].map(n=>n.textContent)"); ok('索引を押す → その文字のアプリだけ照らし、ほかは沈める', E("document.querySelector('#dg').classList.contains('idxon')") and len(hits)>=2 and all(E('FX.kanaRow(%r)'%x[1])=='か' for x in hits), hits)
    ok('押している文字は色が変わり、指の所で膨らむ', E("!!document.querySelector('#didx i.cur')") and 'scale' in E("document.querySelector('#didx i.cur').style.transform") and E("document.querySelector('#didx').classList.contains('act')"))
    ok('吹き出しに文字と数', E("document.querySelector('#dbub b').textContent")=='か' and E("document.querySelector('#dbub small').textContent")==str(len(hits)), E("document.querySelector('#dbub').textContent"))
    h.screenshot(path=O+'S_idx.png')
    r2=rect("[...document.querySelectorAll('#didx i')].find(i=>i.dataset.k==='Y')"); h.mouse.move(r2[0]+5,(r2[1]+r2[3])/2); h.wait_for_timeout(200); ok('なぞって別の文字へ → 照らす所も移る', all(x[0] in 'Yy' for x in E("[...document.querySelectorAll('#dg .da.idxhit')].map(n=>n.textContent)")))
    h.mouse.up(); h.wait_for_timeout(300); ok('離しても少しの間は照らしたまま', E("document.querySelector('#dg').classList.contains('idxon')")); h.wait_for_timeout(1800); ok('しばらくすると元に戻る', not E("document.querySelector('#dg').classList.contains('idxon')"))
    # 換算
    q('5km'); t=E("document.querySelector('#ds').textContent"); ok('「5km」→ m と ft', '5,000 m' in t and 'mi' in t, t)
    q('70℉'); t=E("document.querySelector('#ds').textContent"); ok('「70℉」→ 21.1 ℃', '21.1 ℃' in t, t)
    q('100ドル 円'); t=E("document.querySelector('#ds').textContent"); ok('「100ドル 円」：レートが無い時は入れてもらう（作り話の数は出さない）', 'レートは自分で入れます' in t, t)
    E("OB.S.fx.USD=150;0"); q('100ドル 円'); t=E("document.querySelector('#ds').textContent"); ok('レートを入れると「15,000 円」', '15,000 円' in t, t)
    q('3000円 ドル'); ok('円 → ドル も', '20 ドル' in E("document.querySelector('#ds').textContent"))
    # タグ
    E("FX.tagEdit(FX.BY['LINE'])"); h.wait_for_timeout(200); E("document.querySelector('#ladd [data-t=学校]').click();document.querySelector('#ladd [data-t=毎日]').click();document.querySelector('#ladd [data-ok]').click()")
    E("FX.tagEdit(FX.BY['カレンダー'])"); h.wait_for_timeout(200); E("document.querySelector('#ladd [data-t=学校]').click();document.querySelector('#ladd [data-ok]').click()"); h.wait_for_timeout(200)
    ok('タグを付ける（保存）', '"LINE":["学校","毎日"]' in E("localStorage.getItem('ob:s')"))
    q('#学校'); A=E("[...document.querySelectorAll('#ds .sxa .da')].map(n=>n.dataset.id)"); ok('「#学校」→ そのタグのアプリ', sorted(A)==['LINE','カレンダー'], A)
    q('#学校 #毎'); A=E("[...document.querySelectorAll('#ds .sxa .da')].map(n=>n.dataset.id)"); ok('「#学校 #毎」→ 2つ合わせて絞る（途中まででも）', A==['LINE'], A)
    q(''); ok('何も打っていない時はタグの札', '#学校' in E("document.querySelector('#ds').textContent")); E("document.querySelector('#ds [data-tag=学校]').click()"); h.wait_for_timeout(250); ok('札を押す → そのタグで探す', E("document.querySelector('#q input').value")=='#学校 ')
    # 一番合うアプリ
    q('line'); ok('一番合うアプリに、その場の操作', all(x in E("document.querySelector('#ds .sxb').textContent") for x in ['開く','アプリ情報','ホームに置く','お気に入り','タグ']))
    f0='LINE' in E("OB.S.favs"); E("document.querySelector('#ds [data-xa=fav]').click()"); h.wait_for_timeout(200); ok('その場でお気に入り', ('LINE' in E("OB.S.favs"))!=f0)
    q('設定 wi-fi'); ok('「設定 wi-fi」→ Wi‑Fi の設定', E("!!document.querySelector('#dx [data-set=wifi]')"))
    # メモ・フォルダ
    E("OB.S.pages[0].push({t:'o',oid:9001,k:'memo',w:2,h:2,txt:'牛乳とパンを買う'});E=0"); q('牛乳'); ok('メモを探す', '牛乳とパンを買う' in E("document.querySelector('#dx').textContent"))
    E("(()=>{const p=OB.S.pages[0],i=p.findIndex(x=>!x);p[i]={t:'f',fid:880,name:'ゲーム箱',apps:['カメラ','時計']}})()"); q('ゲーム箱'); ok('フォルダを探す', E("!!document.querySelector('#dx [data-fold]')"))
    E("document.querySelector('#dx [data-fold]').click()"); h.wait_for_timeout(900); ok('押す → アプリ一覧が閉じて、そのフォルダが開く', E("OB.DY.t")==1 and E("getComputedStyle(document.querySelector('#fold')).display")=='block'); E("ORBIT_N.back()"); h.wait_for_timeout(300)
    E("OB.drawer(true)"); h.wait_for_timeout(500); q('カ'); n=E("document.querySelectorAll('#ds .sxf button').length"); ok('種類が2つ以上 → 絞る札', n>=3, n)
    E("[...document.querySelectorAll('#ds .sxf button')].find(b=>b.textContent==='設定').click()"); h.wait_for_timeout(150); ok('「設定」で絞る → アプリは隠れる', E("document.querySelector('#dg').style.display")=='none' and E("[...document.querySelectorAll('#dx .sr')].some(r=>r.style.display!=='none')")); h.screenshot(path=O+'S_filter.png')
    ok('エラーなし', not errs, errs); b.close()
    # 端末のまね：連絡先・予定
    MOCK="""window.__O=[];window.__g=false;window.OrbitNative={apps:()=>JSON.stringify(['LINE','電話','カレンダー'].map((n,i)=>({id:'i'+i,pkg:'p'+i,name:n,cat:i}))),vibrate(){},battery:()=>'{"level":64}',showWallpaper(){},state:()=>JSON.stringify({home:'orbit',notif:true,cal:true}),notifGranted:()=>true,notifs:()=>'[]',events:()=>'[]',calendarGranted:()=>true,
    contacts:(q,n)=>__g?JSON.stringify([{id:5,key:'k5',name:'田中 太郎',tel:'09012345678'}]):'null',requestContacts(){__O.push('req');__g=true},openContact(id,k){__O.push('ct:'+id+':'+k);return true},dial(t){__O.push('tel:'+t);return true},eventsFind:(q,n)=>JSON.stringify([{id:77,title:'田中さんと面談',t:Date.now()+86400000,allDay:false,where:'301'}]),openEvent(id){__O.push('ev:'+id);return true},openSettings(){return true}};
    localStorage.setItem('ob:s',JSON.stringify({onb:1,permAskV:10}))"""
    b=p.chromium.launch(); c2=b.new_context(viewport={'width':390,'height':844}); g=c2.new_page(); e2=[]; g.on('pageerror',lambda e: e2.append(str(e)[:300])); g.add_init_script(MOCK); g.goto('http://127.0.0.1:8765/orbit_apk.html'); g.wait_for_timeout(1200); G=g.evaluate
    G("OB.drawer(true)"); g.wait_for_timeout(500); G("(()=>{const i=document.querySelector('#q input');i.value='田中';i.dispatchEvent(new Event('input',{bubbles:true}))})()"); g.wait_for_timeout(300)
    t=G("document.querySelector('#dx').textContent"); ok('端末：予定を題名で探す', '田中さんと面談' in t, t[:120]); ok('端末：連絡先は許可を頼む行（許可前は何も読まない）', G("!!document.querySelector('[data-pplask]')"))
    G("document.querySelector('[data-pplask]').click()"); g.wait_for_timeout(100); G("ORBIT_N.on('perm')"); g.wait_for_timeout(300)
    ok('端末：許可の後は連絡先が出る', '田中 太郎' in G("document.querySelector('#dx').textContent") and 'req' in G("__O"))
    G("document.querySelector('[data-ct]').click();document.querySelector('[data-tel]').click();document.querySelector('[data-ev]').click()"); ok('端末：押すと連絡先・📞は電話の画面・予定はカレンダー', G("__O")[-3:]==['ct:5:k5','tel:09012345678','ev:77'], G("__O"))
    ok('端末：エラーなし', not e2, e2); b.close()
    b=p.chromium.launch(); s=b.new_page(viewport={'width':390,'height':844}); e3=[]; s.on('pageerror',lambda e: e3.append(str(e)[:300])); s.goto('http://127.0.0.1:8765/studio.html'); s.wait_for_timeout(1500)
    ok('Studio：検索に連絡先・予定・換算・タグ', X.keys_in(s.evaluate,'search',['ft.sppl','ft.scal','ft.sconv','ft.tags']) and X.labels_in(s.evaluate,'search',['連絡先','カレンダーの予定','単位・通貨の換算','タグ'])); ok('Studio：エラーなし', not e3, e3); b.close()
print('RESULT',sum(R),'/',len(R))
