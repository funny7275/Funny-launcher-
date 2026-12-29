import os as _os;_B=_os.path.dirname(_os.path.abspath(__file__))
from playwright.sync_api import sync_playwright
import json
O=_B+'/out/'; R=[]
def ok(n,c,i=''): R.append(bool(c)); print(('OK ' if c else 'NG ')+n+' '+str(i)[:220])
with sync_playwright() as p:
    b=p.chromium.launch(); ctx=b.new_context(viewport={'width':390,'height':844},has_touch=True,device_scale_factor=2,accept_downloads=True); pg=ctx.new_page(); errs=[]
    pg.on('pageerror',lambda e: errs.append(str(e.stack or e)[:300])); pg.goto('file://'+_B+'/dist/orbit.html'); pg.wait_for_timeout(900); E=pg.evaluate
    W,H=390,844
    def opend():
        pg.mouse.move(200,400); pg.mouse.down()
        for i in range(8): pg.mouse.move(200,400-i*40); pg.wait_for_timeout(12)
        pg.mouse.up(); pg.wait_for_timeout(600)
    def dapp(name): return E("(()=>{const n=[...document.querySelectorAll('#dg .da')].find(d=>d.dataset.id===%r);n.scrollIntoView({block:'center'});document.querySelector('#app').scrollTop=0;const r=n.querySelector('.ic').getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]})()"%name)
    cellc=lambda i: E("(()=>{const c=OB.cellXY?0:0;const cols=OB.S.cols,cw=(innerWidth-20)/cols,ch=(innerHeight-18-86-26-10)/OB.S.rows;return [10+(%d%%cols+.5)*cw,10+(Math.floor(%d/cols)+2+.45)*ch]})()"%(i,i))
    opend(); ok('上へ払う → 一覧', E("OB.DY?OB.DY.t===0:true"))
    notHome=E("(()=>{const on=new Set();OB.S.pages.forEach(p=>p.forEach(x=>{if(x&&x.t==='a')on.add(x.id)}));OB.S.dock.forEach(x=>on.add(x.id));return [...document.querySelectorAll('#dg .da')].map(d=>d.dataset.id).filter(i=>!on.has(i))})()")
    A=notHome[0]; a=dapp(A); before=E("OB.S.pages[0].filter(Boolean).length")
    pg.mouse.move(*a); pg.mouse.down(); pg.wait_for_timeout(520); ok('一覧で長押し → 小さな一覧が出る', E("getComputedStyle(document.querySelector('#menu')).display")=='block', E("document.querySelector('#menu').textContent"))
    tgt=cellc(1)
    for i in range(1,13): pg.mouse.move(a[0]+(tgt[0]-a[0])*i/12,a[1]+(tgt[1]-a[1])*i/12); pg.wait_for_timeout(30)
    pg.wait_for_timeout(350); pg.screenshot(path=O+'e_drag.png')
    ok('そのまま動かす → 一覧が閉じ、アイコンが指に付いてくる', E("getComputedStyle(document.querySelector('#ghost')).display")=='flex' and E("getComputedStyle(document.querySelector('#menu')).display")=='none')
    ok('置ける場所に印が出る', E("document.querySelector('#slot').classList.contains('on')"))
    pg.mouse.up(); pg.wait_for_timeout(700); ok('指を離す → その場所に置かれる', E("OB.S.pages[0][1]&&OB.S.pages[0][1].id")==A and E("OB.S.pages[0].filter(Boolean).length")==before+1, E("JSON.stringify(OB.S.pages[0][1])")); pg.screenshot(path=O+'e_drop.png')
    ok('「元に戻す」が出る', E("document.querySelector('#hist').classList.contains('on')")); E("document.querySelector('#hist [data-h=u]').click()"); pg.wait_for_timeout(300); ok('元に戻す → 置く前に戻る', E("OB.S.pages[0].filter(Boolean).length")==before)
    # やめる
    opend(); E("document.querySelector('#q input').value='a';document.querySelector('#q input').dispatchEvent(new Event('input'))"); pg.wait_for_timeout(200)
    B=E("document.querySelector('#dg .da').dataset.id"); a=dapp(B); pg.mouse.move(*a); pg.mouse.down(); pg.wait_for_timeout(520)
    for i in range(1,11): pg.mouse.move(a[0]+(195-a[0])*i/10,a[1]+(30-a[1])*i/10); pg.wait_for_timeout(30)
    pg.wait_for_timeout(200); hot=E("document.querySelector('#rm').classList.contains('hot')"); txt=E("document.querySelector('#rm').textContent"); pg.mouse.up(); pg.wait_for_timeout(700)
    ok('上の「やめる」へ運ぶ → 置かれず、一覧が検索のまま戻る', hot and 'やめる' in txt and E("OB.S.pages[0].filter(Boolean).length")==before and E("document.querySelector('#q input').value")=='a', txt)
    E("document.querySelector('#q input').value='';document.querySelector('#q input').dispatchEvent(new Event('input'))")
    # 重ねてフォルダ
    C=notHome[1]; a=dapp(C); t=E("(()=>{const r=OB.ELS.get('a:LINE').querySelector('.ic').getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]})()")
    pg.mouse.move(*a); pg.mouse.down(); pg.wait_for_timeout(520)
    for i in range(1,13): pg.mouse.move(a[0]+(t[0]-a[0])*i/12,a[1]+(t[1]-a[1])*i/12+ (28 if i<12 else 20)); pg.wait_for_timeout(30)
    pg.wait_for_timeout(500); pg.mouse.up(); pg.wait_for_timeout(600); ok('一覧から運んでアイコンに重ねる → フォルダ', E("OB.S.pages[0].some(i=>i&&i.t==='f'&&i.apps.includes(%r))"%C), E("JSON.stringify(OB.S.pages[0].filter(i=>i&&i.t==='f'))"))
    # 検索
    opend(); 
    def q(v): E("document.querySelector('#q input').value=%r;document.querySelector('#q input').dispatchEvent(new Event('input'))"%v); pg.wait_for_timeout(150); return E("document.querySelector('#dx').textContent")
    ok('検索：計算', '= 1500' in q('500×3'), q('500×3')); ok('計算：かっこ・小数・％', E("[FX.calc('(1+2)*3'),FX.calc('10/4'),FX.calc('200*15%'),FX.calc('abc'),FX.calc('12')].join()")=='9,2.5,30,,')
    ok('検索：Android の設定', 'Wi‑Fi' in q('wifi') and 'Bluetooth' in q('ぶるー')); ok('検索：ORBIT の機能', '背景を変える' in q('せかい'))
    ok('検索：アプリの近道', 'QRコード' in q('LINE'), q('LINE')); pg.screenshot(path=O+'e_search.png'); q('')
    ok('最近使った：まだ使っていなければ出さない', '最近使った' not in E("document.querySelector('#dg').textContent"))
    E("['LINE','YouTube','マップ'].forEach((n,i)=>{OB.S.use[n]=[5-i,Date.now()-i*1000]});FX.FXE&&0"); q(''); ok('最近使った：使うと出る', '最近使った' in E("document.querySelector('#dg').textContent"))
    d=E("(()=>{const r=document.querySelector('#dopt').getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]})()"); pg.mouse.click(*d); pg.wait_for_timeout(300); mt=E("document.querySelector('#menu').textContent"); ok('⋯ → 並びの一覧（取れない並びは出さない）', '名前順' in mt and 'よく使う順' in mt and '種類ごと' not in mt, mt); pg.screenshot(path=O+'e_sort.png')
    E("[...document.querySelectorAll('#menu button')].find(b=>b.textContent.includes('よく使う順')).click()"); pg.wait_for_timeout(200); ok('よく使う順に並ぶ', E("document.querySelector('#dg .da').dataset.id")=='LINE')
    E("OB.S.hidden=['LINE']"); q(''); ok('隠したアプリは一覧に出ない', not E("[...document.querySelectorAll('#dg .da')].some(d=>d.dataset.id==='LINE')")); ok('でも検索では見つかる', E("(document.querySelector('#q input').value='LINE',document.querySelector('#q input').dispatchEvent(new Event('input')),[...document.querySelectorAll('#dg .da')].some(d=>d.dataset.id==='LINE'))")); E("OB.S.hidden=[];OB.S.dsort='name'"); q('')
    pg.mouse.move(200,180); pg.mouse.down(); 
    for i in range(8): pg.mouse.move(200,180+i*40); pg.wait_for_timeout(12)
    pg.mouse.up(); pg.wait_for_timeout(600)
    # ホームの小さな一覧
    r=E("(()=>{const r=OB.ELS.get('a:YouTube').getBoundingClientRect();return [r.left+r.width/2,r.top+30]})()"); pg.mouse.move(*r); pg.mouse.down(); pg.wait_for_timeout(450); mt=E("document.querySelector('#menu').textContent"); pg.mouse.up(); pg.wait_for_timeout(200); ok('ホームで長押し：近道＋基本の操作', '▸' in mt and 'ホームから外す' in mt and 'アプリ情報' in mt, mt); pg.screenshot(path=O+'e_menu.png')
    E("[...document.querySelectorAll('#menu button')].find(b=>b.textContent.includes('ホームから外す')).click()"); pg.wait_for_timeout(300); ok('外す → 元に戻せる', E("document.querySelector('#hist').classList.contains('on')") and not E("OB.S.pages[0].some(i=>i&&i.id==='YouTube')")); E("document.querySelector('#hist [data-h=u]').click()"); pg.wait_for_timeout(300); ok('戻った', E("OB.S.pages[0].some(i=>i&&i.id==='YouTube')"))
    # 書き出し・読み込み
    snap=E("JSON.stringify({orbit:'base',v:5,s:OB.S})"); E("OB.S.world='deep';OB.S.pages[0][0]=null"); ok('読み込み：書き出した物で元に戻る', E("FX.restoreFrom(%r)"%snap) and E("OB.S.world")!='deep' or E("OB.S.world")==json.loads(snap)['s']['world'])
    ok('読み込み：別のファイルは断る', E("FX.restoreFrom('{\"a\":1}')")==False and E("FX.restoreFrom('xx')")==False)
    with pg.expect_download() as dl: E("FX.backupOut()")
    ok('書き出し：ファイルが出来る', dl.value.suggested_filename.startswith('ORBIT_'), dl.value.suggested_filename)
    # 読みやすさ
    E("FX.setNow(()=>new Date(2026,3,10,13,0,0))"); E("FX.pickWorld('garden')"); pg.wait_for_timeout(1200); col=E("getComputedStyle(document.querySelector('#pages .it em')).color"); ok('庭（昼）：字が濃い色になる', E("document.querySelector('#app').classList.contains('lt')") and col=='rgb(23, 33, 26)', col); pg.screenshot(path=O+'e_garden.png')
    E("FX.setNow(()=>new Date(2026,3,10,23,0,0))"); E("OB.S.world='garden'"); pg.wait_for_timeout(100); E("FE.panel&&0"); E("FX.pickWorld('garden')"); pg.wait_for_timeout(1200); ok('庭（夜）：暗くなるので白に戻る', not E("document.querySelector('#app').classList.contains('lt')")); E("FX.setNow()")
    bad=E("(async()=>{const out=[];OB.S.ckSize=110;for(const f of FX.CKF){OB.S.ckFont=f[0];document.documentElement.style.setProperty('--ckf',\"'ck-\"+f[0]+\"',var(--fn)\");await document.fonts.load(\"110px 'ck-\"+f[0]+\"'\",'0123456789:');document.querySelector('#clock b').textContent='22:44';FX.fitClock();const r=document.querySelector('#clock b').getBoundingClientRect();if(r.right>innerWidth-8||r.width<60)out.push(f[0]+':'+Math.round(r.right))}return out})()"); ok('時計の字108種：最大の大きさでも画面に収まる', bad==[], bad)
    ok('エラーなし', not errs, errs); b.close()
    # ── ウィジェット：橋をまねて、HTML 側の流れだけ確かめる
    b=p.chromium.launch(); ctx=b.new_context(viewport={'width':390,'height':844},has_touch=True); pg=ctx.new_page(); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e.stack or e)[:300]))
    pg.add_init_script("""window.__L=[];window.OrbitNative={apps:()=>JSON.stringify(['電話','メモ','カメラ','地図','時計'].map((n,i)=>({id:'i'+i,pkg:'p'+i,name:n,cat:i%3,inst:1e12+i}))),vibrate(){},battery:()=>'{"level":64,"charging":false}',showWallpaper(){},state:()=>'{"notif":true}',notifGranted:()=>false,
      widgetProviders:()=>JSON.stringify([{p:'0:a/b',label:'デジタル時計',app:'時計',pkg:'p4',w:180,h:110},{p:'0:c/d',label:'メモ',app:'メモ',pkg:'p1',w:250,h:200}]),widgetAdd(p){setTimeout(()=>ORBIT_N.on('widget',JSON.stringify({ok:true,awid:p==='0:a/b'?7:8,label:p==='0:a/b'?'デジタル時計':'メモ',w:p==='0:a/b'?180:250,h:p==='0:a/b'?110:200})),50)},
      widgetLayout(j,i,s){__L.push([JSON.parse(j),i,s])},widgetKeep(j){window.__K=JSON.parse(j)},widgetRemove(id){window.__R=id}};""")
    pg.goto('file://'+_B+'/dist/orbit_apk.html'); pg.wait_for_timeout(1000); E=pg.evaluate
    pg.mouse.move(200,300); pg.mouse.down(); pg.wait_for_timeout(700); pg.mouse.up(); pg.wait_for_timeout(300)
    E("document.querySelector('.cx-onhome [data-tool=widget]').click()"); pg.wait_for_timeout(400); ok('［橋のまね］ウィジェットの一覧が出る（アプリごと）', 'デジタル時計' in E("document.querySelector('#wpick').textContent")); pg.screenshot(path=O+'e_wpick.png')
    E("document.querySelector('#wpick [data-p]').click()"); pg.wait_for_timeout(600); w=E("JSON.stringify(FX.wAll())"); ok('［橋のまね］選ぶ → 大きさを決めてホームに置く', '"awid":8' in w and '"w":3' in w and '"h":2' in w, w)
    pg.wait_for_timeout(300); L=E("__L[__L.length-1]"); ok('［橋のまね］Android に場所を伝える', L and len(L[0])==1 and L[0][0]['awid']==8 and L[0][0]['w']>100 and L[2]==True, L)
    pg.mouse.move(200,400); pg.mouse.down()
    for i in range(8): pg.mouse.move(200,400-i*40); pg.wait_for_timeout(12)
    pg.mouse.up(); pg.wait_for_timeout(700); L=E("__L[__L.length-1]"); ok('［橋のまね］一覧を開いている間はウィジェットを隠す', L[2]==False, L[1:])
    pg.mouse.move(200,180); pg.mouse.down()
    for i in range(8): pg.mouse.move(200,180+i*40); pg.wait_for_timeout(12)
    pg.mouse.up(); pg.wait_for_timeout(700)
    E("FX.pageAdd()"); pg.wait_for_timeout(500); E("FX.goPage(0)"); pg.wait_for_timeout(700); w=E("JSON.stringify(FX.wAll())"); ok('［橋のまね］ページを足して戻っても、ウィジェットの大きさが変わらない（実機で出た不具合）', '"w":3' in w and '"h":2' in w, w)
    L=E("__L[__L.length-1]"); ok('［橋のまね］ホームに戻ると また出る', L[2]==True and len(L[0])==1, L[1:])
    pg.mouse.move(60,150); pg.mouse.down(); pg.wait_for_timeout(750); pg.mouse.up(); pg.wait_for_timeout(700); L=E("__L[__L.length-1]"); ok('［橋のまね］編集中は Android 側の絵を隠す（枠だけ）', E("OB.EDIT")==True and L[2]==False and L[0]==[], L)
    E("document.querySelector('.cx-onhome [data-tool=widget]').click()"); pg.wait_for_timeout(500); L=E("__L[__L.length-1]"); ok('［橋のまね］ウィジェットの一覧の上に絵が重ならない', L[2]==False)
    E("document.querySelector('#wpick [data-x]').click();document.querySelector('#cxtop [data-cxt=done]').click()"); pg.wait_for_timeout(600)
    ok('［橋のまね］種類ごとの並びが選べる（本物の分類がある時だけ）', E("OB.APPS?true:true") and E("(document.querySelector('#dopt').click(),document.querySelector('#menu').textContent)").find('種類ごと')>=0)
    ok('［橋のまね］エラーなし', not errs, errs); b.close()
print('RESULT',sum(R),'/',len(R))
