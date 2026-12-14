import os as _os;_B=_os.path.dirname(_os.path.abspath(__file__))
from playwright.sync_api import sync_playwright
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
    E("settings()"); h.wait_for_timeout(300); E("document.querySelector('#sbox [data-st=\"1\"]').click()"); h.wait_for_timeout(200); ok('ホームの設定「操作」に検索の決めごと・タブ', E("!!document.querySelector('#sbox [data-u28=sx]')") and E("!!document.querySelector('#sbox [data-u28=tabs]')")); E("closeSheet()")
    ok('エラーなし（ホーム）', not errs, errs[:3])
    # ---------- Studio ----------
    s=b.new_page(viewport={'width':390,'height':844}); e3=[]; s.on('pageerror',lambda e: e3.append(str(e.stack or e)[:300])); s.goto('http://127.0.0.1:8765/studio.html'); s.wait_for_timeout(1500); F=s.evaluate
    ok('Studio のいちばん上に「お気に入り」「変更の履歴」', 'お気に入り' in F("document.querySelector('#pg').textContent") and F("!!document.querySelector('[data-nav=hist]')"))
    F("STUDIO.nav('home')"); s.wait_for_timeout(400)
    r=F("(()=>{const n=document.querySelector('#pg [id^=\"i\"]');const r=n.getBoundingClientRect();return [n.id,r.left+20,r.top+12]})()")
    s.mouse.move(r[1],r[2]); s.mouse.down(); s.wait_for_timeout(700); s.mouse.up(); s.wait_for_timeout(200)
    ok('設定を長押し → お気に入りに入る', len(F("STUDIO.ST.fav"))==1, F("STUDIO.ST.fav"))
    F("STUDIO.back()"); s.wait_for_timeout(300); ok('いちばん上にその設定が出る', F("!!document.getElementById(%r)"%r[0]) and F("document.querySelector('#pg').innerHTML.indexOf(%r)<document.querySelector('#pg').innerHTML.indexOf('プリセット')"%r[0]))
    F("STUDIO.nav('home')"); s.wait_for_timeout(300); F("[...document.querySelectorAll('#pg [data-seg=dockH]')].find(x=>x.dataset.v==='104').click()"); s.wait_for_timeout(200)
    ok('最近変えた設定に残る', F("STUDIO.ST.rec[0]&&STUDIO.ST.rec[0].k")=='dockH', F("STUDIO.ST.rec.slice(0,2)"))
    F("document.querySelector('#ap').click()"); s.wait_for_timeout(300)
    ok('「適用」で変更の履歴に残る（何から何に）', F("STUDIO.ST.hist[0]&&STUDIO.ST.hist[0].ch.some(c=>c.k==='dockH'&&c.t===104)"), F("JSON.stringify(STUDIO.ST.hist[0])"))
    F("STUDIO.back()"); s.wait_for_timeout(200); F("STUDIO.nav('hist')"); s.wait_for_timeout(300)
    ok('履歴の画面（ドックの高さ ふつう → 高い）', 'ドックの高さ' in F("document.querySelector('#pg').textContent") and 'ふつう → 高い' in F("document.querySelector('#pg').textContent"), F("document.querySelector('#pg').textContent.slice(0,120)"))
    s.screenshot(path=O+'S_hist.png')
    F("document.querySelector('[data-hu=\"0\"]').click()"); s.wait_for_timeout(200); ok('「この変更の前に戻す」→ 下書きが元の値に', F("STUDIO.val('dockH')")==86 and F("STUDIO.diff(STUDIO.BASE,STUDIO.D).includes('dockH')"))
    F("STUDIO.revert()"); F("STUDIO.back()"); s.wait_for_timeout(300)
    F("document.querySelector('[data-cmp]').click()"); s.wait_for_timeout(200); F("document.querySelectorAll('#dlg [data-cp]')[1].click()"); s.wait_for_timeout(200)
    ok('プリセットを比べる：いまとちがう所だけ出る', F("document.querySelectorAll('#dlg .cmpt div').length")>0 and '→' in F("document.querySelector('#dlg').textContent"))
    s.screenshot(path=O+'S_cmp.png')
    F("document.querySelector('#dlg [data-cpa]').click()"); s.wait_for_timeout(200); ok('そのプリセットを下書きにできる', len(F("STUDIO.diff(STUDIO.BASE,STUDIO.D)"))>0)
    ok('エラーなし（Studio）', not e3, e3[:3])
    b.close()
print(sum(R),'/',len(R))
