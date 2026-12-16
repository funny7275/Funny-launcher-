import os as _os;_B=_os.path.dirname(_os.path.abspath(__file__))
# 0.29：触って変える設定（Studio のコントロールセンター・その場の調整・カメラ・章と目次・使える所／使えない所）／ホームの編集の部品の輪と板／ホームと Studio のつながり
import json
from playwright.sync_api import sync_playwright
R=[]
def ok(n,c,i=''): R.append(bool(c)); print(('OK ' if c else 'NG ')+n+' '+str(i)[:240])
U='http://127.0.0.1:8765/'
SAMP="""(o)=>new Promise(res=>{const L=[];const t0=performance.now();if(o.first)eval(o.first);const f=()=>{const t=performance.now()-t0;L.push([t,eval(o.ex)]);if(t<o.end)requestAnimationFrame(f);else res(L)};requestAnimationFrame(f)})"""
SC="(()=>{const m=/scale\\(([\\d.]+)\\)/.exec(document.querySelector('#phone').style.transform);return m?+m[1]:1})()"
with sync_playwright() as p:
    b=p.chromium.launch(); ctx=b.new_context(viewport={'width':390,'height':844})
    s=ctx.new_page(); errs=[]; s.on('pageerror',lambda e: errs.append(str(e.stack or e)[:400])); s.goto(U+'studio.html'); s.wait_for_timeout(2600); E=s.evaluate
    # ── はじめの画面
    ok('はじめの画面：いまのホームが大きく映る', E("document.querySelector('#app').classList.contains('hero')") and E("document.querySelector('#phone').getBoundingClientRect().width")>=160, E("document.querySelector('#phone').getBoundingClientRect().width"))
    labs=E("[...document.querySelectorAll('#callo .co')].map(b=>b.textContent)")
    ok('部品に名前の札（時計・アイコン・ドック・壁紙）', all(x in labs for x in ['時計','アイコン','ドック','壁紙']), labs)
    ok('いまの見た目：世界・素材・ガラス・時計の字・動き・軽さ', E("document.querySelectorAll('#pg .now .tk').length")==6)
    ok('やりたいこと 7 つ・すべての分類がどれかに入る', E("document.querySelectorAll('#pg .ints .in').length")==7 and E("STUDIO.CATS.every(c=>STUDIO.INT.some(x=>x[4].includes(c.id)))"), E("STUDIO.CATS.filter(c=>!STUDIO.INT.some(x=>x[4].includes(c.id))).map(c=>c.id)"))
    # ── 札を押す → その場の調整
    L=E(SAMP,{'first':"document.querySelector('#callo [data-part=dock]').click()",'ex':SC,'end':900})
    zs=[x[1] for x in L]
    ok('ドックの札 → 調整が出て、カメラがドックへ寄る', E("STUDIO.INS.on&&STUDIO.INS.p==='dock'") and zs[-1]>1.2 and E("document.querySelector('#insp .itx b').textContent")=='ドック', round(zs[-1],2))
    ok('寄る動き：1コマで大きく跳ばない', max(abs(zs[i+1]-zs[i]) for i in range(len(zs)-1))<(zs[-1]-1)*.4, round(max(abs(zs[i+1]-zs[i]) for i in range(len(zs)-1)),3))
    ok('選んだ部品に輪', E("document.querySelector('#pring').classList.contains('on')"))
    E("document.querySelector('#insp [data-seg=dockH][data-v=\"104\"]').click()"); s.wait_for_timeout(500)
    ok('調整で変える → 下書き・プレビューにすぐ映る・下の帯に件数', E("STUDIO.D.dockH")==104 and E("document.querySelector('#pv').contentWindow.OB.S.dockH")==104 and E("document.querySelector('#bar').classList.contains('on')"))
    ok('描き直しても調整は開いたまま・値が合う', E("document.querySelector('#insp [data-seg=dockH].on').dataset.v")=='104')
    # 全体（壁紙）を開いたまま、絵の時計を押す → カメラが移る（跳ばない）
    E("STUDIO.inspOpen('wall')"); s.wait_for_timeout(800)
    pt=E("(()=>{const r=STUDIO.PRT.clock,f=document.querySelector('#pv').getBoundingClientRect(),s=f.width/innerWidth;return [f.left+(r.x+r.w/2)*s,f.top+(r.y+r.h/2)*s]})()")
    z0=E(SC)
    s.mouse.click(*pt); L=E(SAMP,{'first':"0",'ex':SC,'end':800}); zs=[z0]+[x[1] for x in L]
    ok('開いたまま絵の時計を押す → 時計の調整・カメラが寄る', E("STUDIO.INS.p")=='clock' and E("document.querySelector('#insp .itx b').textContent")=='時計' and zs[-1]>z0, [round(z0,2),round(zs[-1],2),[round(x) for x in pt]])
    ok('カメラの移り：跳ばない', max(abs(zs[i+1]-zs[i]) for i in range(len(zs)-1))<max(.3,abs(zs[-1]-z0)*.4), round(max(abs(zs[i+1]-zs[i]) for i in range(len(zs)-1)),3))
    # 章（タブ）
    b0=E("document.querySelector('#insp .ibd').textContent")
    E("document.querySelector('#insp [data-isec=\"1\"]').click()"); s.wait_for_timeout(450)
    ok('調整の章を切り替える（印がすべる・中身が変わる）', E("document.querySelector('#insp [data-isec=\"1\"]').classList.contains('on')") and E("document.querySelector('#insp .ibd').textContent")!=b0 and E("parseFloat(getComputedStyle(document.querySelector('#insp .iind')).width)")>20)
    # 下へ引く：少しなら戻る、たくさんなら閉じる（指について動く）
    hr=E("(()=>{const r=document.querySelector('#insp .ihd').getBoundingClientRect();return [r.left+60,r.top+20]})()")
    s.mouse.move(*hr); s.mouse.down()
    for i in range(1,6): s.mouse.move(hr[0],hr[1]+i*12); s.wait_for_timeout(16)
    y1=E("document.querySelector('#insp').getBoundingClientRect().top"); s.mouse.up(); s.wait_for_timeout(600)
    ok('少し下げて離す → 戻る（指についていた）', E("STUDIO.INS.on") and y1>E("document.querySelector('#insp').getBoundingClientRect().top")+30, round(y1))
    s.mouse.move(*hr); s.mouse.down(); zz=[]
    for i in range(1,12): s.mouse.move(hr[0],hr[1]+i*30); s.wait_for_timeout(16); zz.append(E(SC))
    s.mouse.up(); s.wait_for_timeout(700)
    ok('大きく下げる → 閉じる・カメラも指に合わせて戻っていく', not E("STUDIO.INS.on") and E("document.querySelector('#phone').style.transform")=='' and zz[0]>=zz[-1], [round(zz[0],2),round(zz[-1],2)])
    # 割り込み：開く→すぐ閉じる→すぐ開く
    E("STUDIO.inspOpen('icon')"); s.wait_for_timeout(60); E("STUDIO.inspClose()"); s.wait_for_timeout(60); E("STUDIO.inspOpen('icon')"); s.wait_for_timeout(800)
    ok('開く途中で閉じて、また開いても崩れない', E("STUDIO.INS.on&&STUDIO.INS.p==='icon'") and E("document.querySelector('#insp').getBoundingClientRect().top")<500)
    ok('戻る（Android の戻る）で調整を閉じる', E("STUDIO.back()") and not E("STUDIO.INS.on")); s.wait_for_timeout(500)
    # すべての設定 → 章へ
    E("STUDIO.inspOpen('dock')"); s.wait_for_timeout(700); E("document.querySelector('#insp [data-iall]').click()"); s.wait_for_timeout(1200)
    ok('「すべての設定」→ ホーム画面の「ドック」の章へ', E("document.querySelector('#tt').textContent")=='ホーム画面' and E("document.querySelector('#pg .toc button.on').textContent")=='ドック', E("document.querySelector('#pg .toc button.on')&&document.querySelector('#pg .toc button.on').textContent"))
    # 章と目次
    E("document.querySelector('#pg .toc [data-toc=\"3\"]').click()"); s.wait_for_timeout(900)
    ok('目次を押す → その章へ・印が移る', E("document.querySelector('#pg .toc button.on').dataset.toc")=='3')
    ok('くわしい設定は章ごとに畳む', E("document.querySelectorAll('#pg .sec [data-adv]').length")>=2)
    E("STUDIO.back()"); s.wait_for_timeout(700)
    # やりたいこと：その場で開く
    E("STUDIO.intToggle('home')"); s.wait_for_timeout(600); h1=E("document.querySelector('[data-int=home] .isub').getBoundingClientRect().height")
    E("STUDIO.intToggle('home')"); s.wait_for_timeout(80); hm=E("document.querySelector('[data-int=home] .isub').getBoundingClientRect().height"); s.wait_for_timeout(600); h2=E("document.querySelector('[data-int=home] .isub').getBoundingClientRect().height")
    ok('やりたいこと：開く・閉じる（途中の高さを通る）', h1>100 and 0<hm<h1 and h2==0, [h1,hm,h2])
    # 使える所・使えない所（ブラウザ版）
    E("STUDIO.nav('system',{instant:true})"); s.wait_for_timeout(500)
    ok('ブラウザ版：Android の設定へ飛ぶ行は押せない形に「アプリ版」', E("[...document.querySelectorAll('[data-jump]')].every(b=>b.disabled&&b.textContent.includes('アプリ版'))"))
    E("STUDIO.back()"); s.wait_for_timeout(400); E("STUDIO.nav('theme',{instant:true})"); s.wait_for_timeout(500)
    ok('ブラウザ版：アプリ版だけの設定の数を書く', 'アプリ版だけの設定が' in E("document.querySelector('#pg').textContent"))
    E("STUDIO.back()"); s.wait_for_timeout(400)
    # フォルダの見た目（Studio に無かった）
    E("STUDIO.inspOpen('folder')"); s.wait_for_timeout(900)
    ok('フォルダを選ぶ → プレビューでフォルダが開く', E("!!document.querySelector('#pv').contentWindow.OB.FO||document.querySelector('#pv').contentWindow.document.querySelector('#fold').style.display==='block'"))
    E("[...document.querySelectorAll('#insp [data-seg]')].find(b=>b.dataset.seg==='fd.bg'&&b.dataset.v.includes('light')).click()"); s.wait_for_timeout(500)
    ok('フォルダの板 → 下書き・プレビューのフォルダに映る', E("STUDIO.D.fd.bg")=='light' and E("document.querySelector('#pv').contentWindow.document.querySelector('#fbox').classList.contains('fd-light')"))
    E("document.querySelector('#ap').click()"); s.wait_for_timeout(500)
    ok('適用 → 保存先にフォルダの板', json.loads(E("localStorage.getItem('ob:s')"))['fd']['bg']=='light')
    E("STUDIO.inspClose()"); s.wait_for_timeout(600)
    ok('閉じるとプレビューのフォルダも閉じる', E("document.querySelector('#pv').contentWindow.document.querySelector('#fold').style.display")!='block')
    # 探す：部品も出る
    E("document.querySelector('#q').value='ドック';document.querySelector('#q').dispatchEvent(new Event('input',{bubbles:true}))"); s.wait_for_timeout(300)
    ok('「ドック」で探す → 一番上に「ドック を、絵を見ながら変える」', E("document.querySelector('#sres [data-part]').dataset.part")=='dock')
    E("document.querySelector('#sres [data-part=dock]').click()"); s.wait_for_timeout(900)
    ok('押す → はじめの画面に戻ってドックの調整', E("STUDIO.INS.on&&STUDIO.INS.p==='dock'") and E("document.querySelector('#app').classList.contains('hero')"))
    E("STUDIO.inspClose()"); s.wait_for_timeout(500)
    # 探す順：名前に当たる物が先
    E("document.querySelector('#q').value='ぼかし';document.querySelector('#q').dispatchEvent(new Event('input',{bubbles:true}))"); s.wait_for_timeout(300)
    ok('探す順：名前に当たる・くわしくない物が先', 'ぼかし' in E("document.querySelector('#sres [data-goto] b').textContent"), E("document.querySelector('#sres [data-goto] b').textContent"))
    E("document.querySelector('#q').value='';document.querySelector('#q').dispatchEvent(new Event('input',{bubbles:true}))"); s.wait_for_timeout(300)
    # プレビューの中：部品の見分け
    fr=s.frames[1]
    got={k:fr.evaluate("(()=>{const r=FX.partsMap()['%s'];return r?FX.partAt(r.x+r.w/2,r.y+r.h/2).p:null})()"%k) for k in ['clock','icon','dock']}
    ok('プレビュー：点から部品を見分ける（時計・アイコン・ドック）', got=={'clock':'clock','icon':'icon','dock':'dock'}, got)
    ok('エラーなし（Studio）', not errs, errs[:2])
    # ── ホーム
    h=ctx.new_page(); e2=[]; h.on('pageerror',lambda e: e2.append(str(e.stack or e)[:400])); h.goto(U+'orbit.html'); h.wait_for_timeout(1400); H=h.evaluate
    ok('ホーム：適用した値が入っている（同じ保存先）', H("OB.S.dockH")==104 and H("OB.S.fd.bg")=='light')
    H("setEdit(true)"); h.wait_for_timeout(600)
    d=H("(()=>{const r=document.querySelector('#dockbg').getBoundingClientRect();return [r.left+12,r.top+r.height/2]})()")
    h.mouse.move(*d); h.mouse.down(); h.wait_for_timeout(200)
    ok('編集：指を置くと部品に輪と名前（ドック）', H("document.querySelector('#ptRing').classList.contains('on')") and H("document.querySelector('#ptRing b').textContent")=='ドック')
    h.mouse.up(); h.wait_for_timeout(800)
    ok('離す → ドックの調整の板・Studio への入口', H("FE.PANEL")=='dock' and H("!!document.querySelector('#panel [data-ptgo=dock]')"))
    H("document.querySelector('#panel [data-k=dockH][data-v=\"70\"]').click()"); h.wait_for_timeout(300)
    ok('板で変える → すぐ保存', json.loads(H("localStorage.getItem('ob:s')"))['dockH']==70)
    H("closePanel()"); h.wait_for_timeout(500)
    c=H("(()=>{const r=document.querySelector('#clock b').getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]})()")
    h.mouse.click(*c); h.wait_for_timeout(700)
    ok('時計を押す → 時計の板・輪', H("FE.PANEL")=='clock' and H("document.querySelector('#ptRing').dataset.p")=='clock')
    H("closePanel()"); H("setEdit(false)"); h.wait_for_timeout(500)
    H("settings()"); h.wait_for_timeout(500)
    ok('ホームの設定：その場で変える部品の入口が 7 つ', H("document.querySelectorAll('#sbox [data-hpart]').length")==7)
    H("document.querySelector('#sbox [data-hpart=dock]').click()"); h.wait_for_timeout(900)
    ok('部品を押す → 編集に入り、その部品の板', H("EDIT") and H("FE.PANEL")=='dock')
    # Studio と同期：Studio はホームの変更を読み直す
    s.wait_for_timeout(500)
    ok('Studio はホームで変えた値を読み直す', E("STUDIO.BASE.dockH")==70)
    with ctx.expect_page() as np: H("document.querySelector('#panel [data-ptgo]').click()")
    s2=np.value; s2.wait_for_timeout(3200)
    ok('「Studio で詳しく」→ Studio の同じ部品（ドック）が開く（開いていた Studio でも・新しく開いた Studio でも）', (s2.evaluate("STUDIO.INS.on&&STUDIO.INS.p==='dock'") or E("STUDIO.INS.on&&STUDIO.INS.p==='dock'")) and s2.evaluate("localStorage.getItem('ob:stgo')") is None)
    ok('エラーなし（ホーム）', not e2, e2[:2])
    # 動きを減らす
    c3=b.new_context(viewport={'width':390,'height':844},reduced_motion='reduce'); q=c3.new_page(); q.goto(U+'studio.html'); q.wait_for_timeout(2600)
    q.evaluate("STUDIO.inspOpen('dock')"); q.wait_for_timeout(60)
    ok('動きを減らす：調整はすぐ出る', q.evaluate("document.querySelector('#insp').getBoundingClientRect().top")<500, q.evaluate("document.querySelector('#insp').style.transform"))
    b.close()
print('RESULT',sum(R),'/',len(R))
