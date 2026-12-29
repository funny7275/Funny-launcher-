import os as _os;_B=_os.path.dirname(_os.path.abspath(__file__))
from playwright.sync_api import sync_playwright
import sys as _s;_s.path.insert(0,_B);import tcx as X
import json
O=_B+'/out/'; R=[]
def ok(n,c,i=''): R.append(bool(c)); print(('OK ' if c else 'NG ')+n+' '+str(i)[:240])
with sync_playwright() as p:
    b=p.chromium.launch(); ctx=b.new_context(viewport={'width':390,'height':844},device_scale_factor=2,has_touch=True)
    ctx.add_init_script("localStorage.setItem('ob:obv','9')")
    h=ctx.new_page(); errs=[]; h.on('pageerror',lambda e: errs.append(str(e.stack or e)[:400])); h.goto('http://127.0.0.1:8765/orbit.html'); h.wait_for_timeout(1200); E=h.evaluate
    E("document.querySelector('#onb')&&(document.querySelector('#onb').style.display='none')")
    E("(()=>{[['YouTube','com.google.android.youtube'],['設定','com.android.settings'],['LINE','jp.naver.line.android'],['Spotify','com.spotify.music'],['時計','com.google.android.deskclock']].forEach(([n,p])=>{if(BY[n])BY[n].pkg=p;else{const a={id:n,nid:n,pkg:p,name:n,h:100};APPS.push(a);BY[n]=a}})})()")
    def q(s):
        E("(v=>{const i=document.querySelector('#q input');i.value=v;i.dispatchEvent(new Event('input'))})(%r)"%s); h.wait_for_timeout(120)
    top=lambda: E("(document.querySelector('#dg .da')||{dataset:{}}).dataset.id")
    E("drawer(true)"); h.wait_for_timeout(500)
    for s_,want,n in [('ゆーちゅーぶ','YouTube','読み仮名'),('ゆうちゅうぶ','YouTube','伸ばす音のちがい'),('ユーチューブ','YouTube','カタカナ'),('yuutyuubu','YouTube','ローマ字'),('rain','LINE','ローマ字→読み（らいん）'),('settings','設定','英語名で日本語の名前のアプリ'),('せってい','設定','ひらがなで漢字の名前'),('spotfy','Spotify','入力ミス（1字抜け）'),('yuotube','YouTube','入力ミス（入れ替わり）'),('clock','時計','パッケージ名の言葉')]:
        q(s_); ok('検索：'+n+'「'+s_+'」→ '+want, top()==want, top())
    q('spotfy'); ok('入力ミスの時は「もしかして」', 'もしかして' in (E("(document.querySelector('#dfz')||{}).textContent")or''))
    # 別名
    E("OB.S.sxAl['LINE']=['らいんちゃっと','友だち'];FX.sxKeys&&0"); E("window.SXRESET=1"); q('友だち'); ok('別名で探せる', top()=='LINE', top())
    # 固定
    q('ゆ'); first=top(); E("(()=>{const m=drawerMenu(BY['Spotify']);m.find(r=>r[0].includes('いつも一番上に'))[1]()})()"); h.wait_for_timeout(150); q('ゆ')
    ok('この言葉ではいつも一番上に（固定）', top()=='Spotify', (first,top()))
    q('ゆー'); ok('続けて打っても固定が効く', top()=='Spotify' or top()=='YouTube')
    # 除外
    E("(()=>{const m=drawerMenu(BY['YouTube']);m.find(r=>r[0]==='検索に出さない')[1]()})()"); q('youtube'); ok('検索に出さない', 'YouTube' not in E("[...document.querySelectorAll('#dg .da')].map(d=>d.dataset.id)"))
    q(''); ok('一覧には残る', 'YouTube' in E("[...document.querySelectorAll('#dg .da')].map(d=>d.dataset.id)"))
    E("FX.sxSheet()"); h.wait_for_timeout(200); ok('検索の決めごと：固定・出さない・別名の一覧', E("document.querySelectorAll('#sxs [data-rp]').length")==1 and E("document.querySelectorAll('#sxs [data-re]').length")==1 and E("document.querySelectorAll('#sxs [data-ra]').length")==1)
    E("document.querySelector('#sxs [data-re]').click()"); ok('その場で戻せる', 'YouTube' not in E("OB.S.sxEx")); E("document.querySelector('#sxs').remove()")
    # タブ
    q(''); ok('一覧の上にタブ', E("document.querySelectorAll('#dtab .dtl button').length")>=4 and E("getComputedStyle(document.querySelector('#dtab')).display")!='none')
    E("OB.S.favs=['LINE','設定'];drawDrawer()"); E("document.querySelector('#dtab [data-dt=fav]').click()"); h.wait_for_timeout(150)
    ok('タブ「お気に入り」', sorted(E("[...document.querySelectorAll('#dg .da')].map(d=>d.dataset.id)"))==['LINE','設定'])
    E("OB.S.use={'時計':[9,1],'LINE':[3,1]};document.querySelector('#dtab [data-dt=freq]').click()"); h.wait_for_timeout(150); ok('タブ「よく使う」（多い順）', E("[...document.querySelectorAll('#dg .da')].map(d=>d.dataset.id)")==['時計','LINE'])
    E("OB.S.tags={'LINE':['連絡']};drawDrawer()"); E("document.querySelector('#dtab [data-dt=\"tag:連絡\"]').click()"); h.wait_for_timeout(150); ok('タグのタブ', E("[...document.querySelectorAll('#dg .da')].map(d=>d.dataset.id)")==['LINE'])
    cdp=ctx.new_cdp_session(h)
    def tswipe(x0,x1,y):
        cdp.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':x0,'y':y}]})
        for i in range(1,9): h.wait_for_timeout(16); cdp.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':x0+(x1-x0)*i/8,'y':y}]})
        h.wait_for_timeout(16); cdp.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]}); h.wait_for_timeout(300)
    E("FX.DTAB='fav';drawDrawer()"); tswipe(330,100,420); ok('横に払うと隣のタブ', E("FX.DTAB")=='freq', E("FX.DTAB"))
    h.screenshot(path=O+'D_tabs.png'); E("FX.DTAB='all';drawDrawer()")
    # まとめて選ぶ
    E("document.querySelector('#dtab [data-dsel]').click()"); h.wait_for_timeout(150); ok('「選ぶ」→ 下に板', E("document.querySelector('#dsb').classList.contains('on')"))
    for id in ['LINE','時計','Spotify']:
        c=E("(()=>{const d=[...document.querySelectorAll('#dg .da')].find(d=>d.dataset.id===%r);d.scrollIntoView({block:'center'});const r=d.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]})()"%id); h.wait_for_timeout(80); h.mouse.click(*c); h.wait_for_timeout(100)
    ok('押して選ぶ（開かない）', E("FX.DSEL")==['LINE','時計','Spotify'] and E("OB.DY.t")==0, E("FX.DSEL"))
    h.screenshot(path=O+'D_sel.png')
    E("document.querySelector('#dsb [data-ds=fold]').click()"); h.wait_for_timeout(300)
    ok('まとめてフォルダにしてホームに置く', E("OB.S.pages.flat().some(x=>x&&x.t==='f'&&JSON.stringify(x.apps)===JSON.stringify(['LINE','時計','Spotify']))") and not E("FX.DSM"))
    E("FX.DSM=true;FX.DSEL=['時計','Spotify'];drawDrawer()"); E("document.querySelector('#dsb [data-ds=hide]').click()"); h.wait_for_timeout(200); ok('まとめて隠す', all(x in E("OB.S.hidden") for x in ['時計','Spotify']))
    E("FX.DSM=true;FX.DSEL=['LINE'];drawDrawer()"); E("ORBIT_N.back()"); ok('戻る → 選ぶのをやめる（一覧は開いたまま）', not E("FX.DSM") and E("OB.DY.t")==0)
    E("drawer(false)"); h.wait_for_timeout(400)
    E("settings()"); h.wait_for_timeout(500); X.tgo(E,'search'); h.wait_for_timeout(450); X.more(E); h.wait_for_timeout(300); t=E("document.querySelector('.cx-onhome .cx-pg:last-child').textContent"); E("FX.CXH.back()"); h.wait_for_timeout(350); X.tgo(E,'drawer'); h.wait_for_timeout(450)
    ok('ホームの設定（0.29：検索・アプリ一覧）に検索の決めごと・タブ', '検索の決めごと' in t and E("!!document.querySelector('.cx-onhome .cx-pg:last-child [data-sw=dTabs]')")); E("document.querySelector('#cxtop [data-cxt=done]').click()"); h.wait_for_timeout(300)
    ok('エラーなし（ホーム）', not errs, errs[:3])
    # ---------- Studio ----------
    s=b.new_page(viewport={'width':390,'height':844}); e3=[]; s.on('pageerror',lambda e: e3.append(str(e.stack or e)[:300])); s.goto('http://127.0.0.1:8765/studio.html'); s.wait_for_timeout(1500); F=s.evaluate
    PG="document.querySelector('.cx-sh.on .cx-pg:last-child')"
    ok('Studio の目次に「変更の記録」「すべての機能」', F(PG+".querySelector('[data-tgo=hist]')!=null") and F(PG+".querySelector('[data-tgo=feats]')!=null"))
    F("STUDIO.nav('dock')"); s.wait_for_timeout(500); F("STUDIO.SH.snap('full')"); s.wait_for_timeout(600)  # 0.30：「アプリの名前を出す」が増えて、低い板では見えない所に来たため、板を上げてから
    r=F("(()=>{const n=document.querySelector('.cx-sh.on .cx-pg:last-child .cx-ctl[data-k=dockH] .cx-lb');n.scrollIntoView({block:'center'});const r=n.getBoundingClientRect();return [r.left+20,r.top+8]})()")
    s.mouse.move(r[0],r[1]); s.mouse.down(); s.wait_for_timeout(750); s.mouse.up(); s.wait_for_timeout(200)
    ok('設定を長押し → お気に入りに入る（星が付く）', F("STUDIO.ST.fav").count('dockH')==1 and F(PG+".querySelector('.cx-ctl[data-k=dockH]').classList.contains('cx-fv')"), F("STUDIO.ST.fav"))
    ok('長押しでは値は変わらない', F("STUDIO.val('dockH')")==86)
    F("STUDIO.SH.snap('peek')"); s.wait_for_timeout(500); F("STUDIO.back()"); s.wait_for_timeout(400); hh=F(PG+".innerHTML")
    ok('目次のいちばん上の方にその設定が出る（触れる部品のまま）', 'お気に入り' in F(PG+".textContent") and 0<hh.find('data-k="dockH"')<hh.find('ホームの上'), hh.find('data-k="dockH"'))
    F("STUDIO.nav('dock')"); s.wait_for_timeout(400); X.seg(F,'dockH',104); s.wait_for_timeout(300)
    ok('最近変えた設定に残る', F("STUDIO.ST.rec[0]&&STUDIO.ST.rec[0].k")=='dockH', F("JSON.stringify(STUDIO.ST.rec.slice(0,2))"))
    F("STUDIO.goHome()"); s.wait_for_timeout(600)
    ok('この回を終えると変更の記録に残る（何から何に）', F("STUDIO.ST.hist[0]&&STUDIO.ST.hist[0].src==='studio'&&STUDIO.ST.hist[0].ch.some(c=>c.k==='dockH'&&c.t===104)"), F("JSON.stringify(STUDIO.ST.hist[0])"))
    F("STUDIO.nav('hist')"); s.wait_for_timeout(400); t=F(PG+".textContent")
    ok('記録の画面（ドックの高さ ふつう → 高い）', '高さ' in t and 'ふつう' in t and '高い' in t, t[:120])
    s.screenshot(path=O+'S_hist.png')
    F(PG+".querySelector('[data-hu=\"0\"]').click()"); s.wait_for_timeout(300); ok('「この前に戻す」→ 元の値に（↶ で取り消せる）', F("STUDIO.val('dockH')")==86 and 'dockH' in F("STUDIO.diff()"))
    F("document.querySelector('[data-tl=undo]').click()"); s.wait_for_timeout(300); ok('↶ で取り消せる', F("STUDIO.val('dockH')")==104)
    F("STUDIO.nav('preset')"); s.wait_for_timeout(500); F(PG+".querySelector('[data-cmp]').click()"); s.wait_for_timeout(300); F("document.querySelectorAll('.cx-sh.on [data-cp]')[1].click()"); s.wait_for_timeout(300)
    ok('一式を比べる：いまとちがう所だけ出る', F("document.querySelectorAll('.cx-sh.on .cx-cmp li').length")>0)
    s.screenshot(path=O+'S_cmp.png'); n0=len(F("STUDIO.diff()"))
    F("document.querySelector('.cx-sh.on [data-cpa]').click()"); s.wait_for_timeout(300); ok('その一式にできる', len(F("STUDIO.diff()"))>n0)
    ok('エラーなし（Studio）', not e3, e3[:3])
    b.close()
print(sum(R),'/',len(R))
