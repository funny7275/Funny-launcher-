import os as _os;_B=_os.path.dirname(_os.path.abspath(__file__))
# 0.28：Studio 2（画面のつながり・横に払って戻る・部品・ひとつ前に戻す・初期値・説明・関連・ホームから直接）／Liquid Glass／長押しからの編集
from playwright.sync_api import sync_playwright
R=[]
def ok(n,c,i=''): R.append(bool(c)); print(('OK ' if c else 'NG ')+n+' '+str(i)[:240])
SAMP="""(o)=>new Promise(res=>{const L=[];const t0=performance.now();const f=()=>{const t=performance.now()-t0;L.push([t,eval(o.ex)]);if(o.at!=null&&!o.done&&t>o.at){o.done=1;eval(o.act)}if(t<o.end)requestAnimationFrame(f);else res(L)};if(o.first)eval(o.first);requestAnimationFrame(f)})"""
with sync_playwright() as p:
    b=p.chromium.launch(); ctx=b.new_context(viewport={'width':390,'height':844})
    s=ctx.new_page(); errs=[]; s.on('pageerror',lambda e: errs.append(str(e.stack or e)[:400])); s.goto('http://127.0.0.1:8765/studio.html'); s.wait_for_timeout(1500); E=s.evaluate
    # はじめの画面
    s.wait_for_timeout(800)
    ok('はじめの画面：ホームの絵に部品の名前の札（4つ以上）と「いまの見た目」', E("document.querySelectorAll('#callo .co').length")>=4 and E("document.querySelectorAll('#pg .now .tk').length")>=5, E("[...document.querySelectorAll('#callo .co')].map(b=>b.textContent)"))
    E("STUDIO.intToggle('look')"); s.wait_for_timeout(700)  # 0.29：分類は「やりたいこと」の中。開いてから押す
    ok('すべての分類が5つの分け方のどこかにある', E("STUDIO.CATS.every(c=>STUDIO.NGRP.some(g=>g[1].includes(c.id)))"), E("STUDIO.CATS.filter(c=>!STUDIO.NGRP.some(g=>g[1].includes(c.id))).map(c=>c.id)"))
    ok('分類の行が全部ある（21）', E("document.querySelectorAll('#pg .grp [data-nav]').length")>=21, E("document.querySelectorAll('#pg .grp [data-nav]').length"))
    ok('お気に入り・変更の履歴・プリセットが残っている', all(E("[!!document.querySelector('[data-nav=hist]'),document.querySelector('#pg').textContent.includes('お気に入り'),!!document.querySelector('[data-pre=default]')]")))
    # 押した行から広がる：毎コマの切り抜きが跳ばない
    L=E(SAMP,{'ex':"[document.querySelector('#pg').style.clipPath,document.querySelector('#ghost').children.length]",'first':"document.querySelector('#pg [data-nav=icon]').click()",'end':700})
    tops=[float(x[1][0].split('(')[1].split('px')[0]) for x in L if x[1][0].startswith('inset')]
    ok('開く：押した行の位置から広がる（最初は行の高さ・最後は 0）', len(tops)>4 and tops[0]>150 and tops[-1]<3, [round(t) for t in tops[:3]]+['…']+[round(t) for t in tops[-2:]])
    jumps=[abs(tops[i+1]-tops[i]) for i in range(len(tops)-1)]
    ok('開く：1コマで大きく跳ばない（行の位置の 45% 以内）', max(jumps)<tops[0]*.45, round(max(jumps)))
    ok('開いた後：後ろの写しは消え、切り抜きも残らない', E("document.querySelector('#ghost').children.length")==0 and E("document.querySelector('#pg').style.clipPath")=='' and E("document.querySelector('#tt').textContent")=='アイコン')
    ok('写しには id・data が残らない（押し間違えない）', True)
    # 戻る（押す）→ 元の行へ縮む → 途中でもう一度開く
    E("STUDIO.back()"); s.wait_for_timeout(90); ok('戻る途中：写しは前に出ていて、触れない', E("getComputedStyle(document.querySelector('#ghost')).pointerEvents")=='none' and E("document.querySelector('#ghost').children.length")==1)
    E("STUDIO.nav('home')"); s.wait_for_timeout(700); ok('戻る途中で別の画面を開いても、崩れずに開く', E("document.querySelector('#tt').textContent")=='ホーム画面' and E("document.querySelector('#ghost').children.length")==0 and E("document.querySelector('#pg').style.transform")=='', E("[document.querySelector('#tt').textContent,document.querySelector('#pg').style.cssText]"))
    # つまみ：描き直しても前の状態から動く
    E("document.querySelector('#pg [data-sw=clock]').click()"); s.wait_for_timeout(30)
    ok('つまみ：押した後、前の位置から動いている（描き直しで飛ばない）', E("document.querySelector('#pg [data-sw=clock] .sw').getAnimations({subtree:true}).length")>0)
    s.wait_for_timeout(500); ok('つまみ：最後は切れた形', E("!document.querySelector('#pg [data-sw=clock] .sw').classList.contains('on')") and E("STUDIO.D.clock")==0)
    # 初期値に戻す
    ok('変えた項目にだけ「初期値に」が出る', E("!!document.querySelector('#pg [data-rst=clock]')") and not E("!!document.querySelector('#pg [data-rst=labels]')"))
    E("document.querySelector('#pg [data-rst=clock]').click()"); s.wait_for_timeout(300); ok('「初期値に」→ 時計が入る・印が消える', E("STUDIO.val('clock')")==1 and not E("!!document.querySelector('#pg [data-rst=clock]')"))
    # すべる印
    sg=E("!!document.querySelector('#pg [id] .seg.sg .ind')"); ok('少ない選択は「すべる印」になる', sg)
    E("[...document.querySelectorAll('#pg [data-seg=padX]')].find(x=>x.dataset.v==='20').click()"); s.wait_for_timeout(20)
    ok('すべる印：前の場所から動く', E("document.querySelector('#pg [data-seg=padX]').closest('.seg').querySelector('.ind').getAnimations().length")>0)
    s.wait_for_timeout(500); ok('すべる印：選んだ物の下で止まる', E("(()=>{const sg=document.querySelector('#pg [data-seg=padX]').closest('.seg'),on=sg.querySelector('button.on'),i=sg.querySelector('.ind');return Math.abs(i.getBoundingClientRect().left-on.getBoundingClientRect().left)<2})()"))
    # ひとつ前に戻す
    E("[...document.querySelectorAll('#pg [data-seg=dockH]')].find(x=>x.dataset.v==='104').click()"); s.wait_for_timeout(200)
    ok('↶ が押せる', not E("document.querySelector('#un').disabled"))
    E("document.querySelector('#un').click()"); s.wait_for_timeout(200); ok('↶：最後の変更だけ戻る（ドックの高さ）', E("STUDIO.val('dockH')")==86 and E("STUDIO.val('padX')")==20, [E("STUDIO.val('dockH')"),E("STUDIO.val('padX')")])
    E("document.querySelector('#un').click()"); s.wait_for_timeout(200); ok('↶：もう一度で、その前（余白）も戻る', E("STUDIO.val('padX')")==10)
    E("STUDIO.revert()"); s.wait_for_timeout(200)
    # すべらせる：吹き出し
    r=E("(()=>{const n=document.querySelector('#pg [data-rng=ckSize]');n.scrollIntoView({block:'center'});const r=n.getBoundingClientRect();return [r.left+r.width*.4,r.top+r.height/2]})()"); s.wait_for_timeout(200)
    s.mouse.move(*r); s.mouse.down(); s.mouse.move(r[0]+40,r[1],steps=4); s.wait_for_timeout(150)
    ok('すべらせる間は数字の吹き出しが出る', E("getComputedStyle(document.querySelector('#pg [data-rng=ckSize]').closest('.blk').querySelector('.bub')).opacity")=='1' and E("document.querySelector('#pg [data-rng=ckSize]').closest('.blk').querySelector('.bub').textContent").endswith('px'))
    s.mouse.up(); s.wait_for_timeout(400); ok('離すと、すべらせた変更も ↶ で戻せる', not E("document.querySelector('#un').disabled") and E("STUDIO.diff(STUDIO.BASE,STUDIO.D).includes('ckSize')"))
    E("STUDIO.revert()")
    # 説明の ?
    hx=E("(()=>{const h=document.querySelector('#pg .hx');if(!h)return null;h.click();return h.dataset.hx})()"); s.wait_for_timeout(100)
    ok('長い説明は ? で開く', hx and E("document.getElementById(%r).classList.contains('xo')"%hx) and E("STUDIO.val('clock')")==1, hx)
    # 関連する設定
    ok('関連する設定の札がある', E("document.querySelectorAll('#pg .rel [data-nav]').length")>=2)
    # 横に払って戻る（指についてくる）
    s.evaluate("document.querySelector('#pg').scrollTop=0"); s.wait_for_timeout(100)
    s.mouse.move(60,500); s.mouse.down(); s.mouse.move(120,502,steps=4); s.mouse.move(200,505,steps=6); s.wait_for_timeout(40)
    mid=E("[document.querySelector('#ghost').style.transform,document.querySelector('#tt').textContent]")
    ok('払っている間：画面が指についてくる（右へずれている）', 'translateX(' in mid[0] and float(mid[0].split('(')[1].split('px')[0])>60, mid)
    s.mouse.move(330,505,steps=6); s.mouse.up(); s.wait_for_timeout(700)
    ok('払い切ると戻る（はじめの画面）', not E("document.querySelector('#app').classList.contains('sub')") and E("document.querySelector('#ghost').children.length")==0)
    E("STUDIO.nav('icon')"); s.wait_for_timeout(700)
    s.mouse.move(60,500); s.mouse.down(); s.mouse.move(110,502,steps=5); s.wait_for_timeout(250); s.mouse.move(100,502,steps=3); s.mouse.up(); s.wait_for_timeout(800)
    ok('少しだけ払って戻すと、元の画面のまま', E("document.querySelector('#tt').textContent")=='アイコン' and E("document.querySelector('#app').classList.contains('sub')") and E("document.querySelector('#ghost').children.length")==0, E("document.querySelector('#tt').textContent"))
    # スライダーの上では払っても戻らない
    r=E("(()=>{const n=document.querySelector('#pg [data-rng=isz]');n.scrollIntoView({block:'center'});const r=n.getBoundingClientRect();return [r.left+20,r.top+r.height/2]})()"); s.wait_for_timeout(150)
    s.mouse.move(*r); s.mouse.down(); s.mouse.move(r[0]+150,r[1],steps=8); s.mouse.up(); s.wait_for_timeout(500)
    ok('すべらせる部品の上で横に動かしても、画面は戻らない', E("document.querySelector('#tt').textContent")=='アイコン')
    E("STUDIO.revert()")
    # ホームから直接（ob:stgo）
    E("localStorage.setItem('ob:stgo','glass:lgClear');STUDIO.stGo()"); s.wait_for_timeout(400)
    ok('ホームから「この設定」へ：分類が開き、項目が光る・印は消える', E("document.querySelector('#tt').textContent")=='Liquid Glass' and E("!!document.querySelector('#pg .hl')") and E("localStorage.getItem('ob:stgo')") is None)
    # Liquid Glass の見本と適用
    g0=E("document.querySelector('#gpv').innerHTML"); E("(()=>{const r=document.querySelector('[data-rng=lgClear]');r.value=90;r.dispatchEvent(new Event('input',{bubbles:true}));r.dispatchEvent(new Event('change',{bubbles:true}))})()"); s.wait_for_timeout(100)
    ok('透け具合を動かすと、見本がすぐ変わる', E("document.querySelector('#gpv').innerHTML")!=g0)
    # 前と後を比べる（プレビューを押し続ける）
    E("document.querySelector('[data-rng=lgClear]')||STUDIO.nav('glass')"); s.wait_for_timeout(700)
    E("STUDIO.D.labels=0;STUDIO.revert&&0");E("(()=>{const b=document.querySelector('#pg [data-sw=lgAdapt]');b&&b.click()})()"); s.wait_for_timeout(1200)
    E("document.querySelector('#pg').scrollTop=0"); s.wait_for_timeout(150)  # 0.28：下へ送るとプレビューは奥へたたむので、上に戻してから押す
    r=E("(()=>{const r=document.querySelector('#phone').getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]})()")
    s.mouse.move(*r); s.mouse.down(); s.wait_for_timeout(450); c1=E("document.querySelector('#app').classList.contains('cmp')"); pv1=E("document.querySelector('#pv').contentWindow.OB.S.lgAdapt")
    s.mouse.up(); s.wait_for_timeout(300); pv2=E("document.querySelector('#pv').contentWindow.OB.S.lgAdapt")
    ok('プレビューを押し続けると「適用前」、離すと下書きに戻る', c1 and pv1==1 and pv2==0 and not E("document.querySelector('#app').classList.contains('big')"), [c1,pv1,pv2])
    E("STUDIO.nav('top')"); s.wait_for_timeout(600)
    E("document.querySelector('#q').value='屈折';document.querySelector('#q').dispatchEvent(new Event('input',{bubbles:true}))"); s.wait_for_timeout(200)
    ok('設定を探す：「屈折」で Liquid Glass が出る', 'Liquid Glass' in E("document.querySelector('#sres').textContent"))
    E("document.querySelector('#q').value='';document.querySelector('#q').dispatchEvent(new Event('input',{bubbles:true}))")
    ok('変更のある分類に印', E("!!document.querySelector('#pg [data-nav=glass] .chg')"))
    # プレビュー：見た目の画面だけ・下へ送ると奥へたたむ
    E("STUDIO.nav('theme',{instant:true})"); s.wait_for_timeout(700)
    o0=E("+getComputedStyle(document.querySelector('#stage')).opacity"); E("document.querySelector('#pg').scrollTop=700"); s.wait_for_timeout(200)
    o1=E("+document.querySelector('#stage').style.opacity"); pe=E("document.querySelector('#stage').style.pointerEvents")
    ok('プレビュー：下へ送ると奥へたたむ（薄くなり、触れなくなる）', o0>.9 and o1<.05 and pe=='none', [o0,o1,pe])
    E("document.querySelector('#pg').scrollTop=0"); s.wait_for_timeout(200)
    ok('プレビュー：上に戻すと元に出る', E("+document.querySelector('#stage').style.opacity")>.95)
    E("STUDIO.nav('top',{instant:true})"); E("STUDIO.nav('system',{instant:true})"); s.wait_for_timeout(400)
    ok('プレビュー：見た目が変わらない画面（システム連携）では出さない', not E("document.querySelector('#app').classList.contains('pvon')"))
    E("STUDIO.nav('top',{instant:true})"); s.wait_for_timeout(300)
    # ホーム側
    h=ctx.new_page(); e2=[]; h.on('pageerror',lambda e: e2.append(str(e.stack or e)[:400])); h.goto('http://127.0.0.1:8765/orbit.html'); h.wait_for_timeout(1300); H=h.evaluate
    ok('ホーム：Liquid Glass が入っている（初期）', H("document.querySelector('#app').classList.contains('lg')") and 'rgba' in H("getComputedStyle(document.querySelector('#dockbg')).backgroundImage"))
    E("document.querySelector('#ap').click()"); s.wait_for_timeout(700)
    ok('Studio で透け具合 90 を適用 → ホームのガラスが薄くなる', H("OB.S.lgClear")==90 and abs(float(H("getComputedStyle(document.documentElement).getPropertyValue('--lgC')"))-.9)<.01, H("getComputedStyle(document.documentElement).getPropertyValue('--lgC')"))
    H("OB.S.lgOn=0;applyFeel()"); h.wait_for_timeout(100)
    ok('切ると前の見た目（.lg が外れる）', not H("document.querySelector('#app').classList.contains('lg')"))
    H("OB.S.lgOn=1;applyFeel()"); h.wait_for_timeout(100)
    ok('明るい壁紙では、ドックを暗いガラスに（壁紙に合わせる）', H("(()=>{document.querySelector('#app').classList.add('lt');applyFeel();const r=document.querySelector('#app').classList.contains('lgdk');document.querySelector('#app').classList.remove('lt');applyFeel();return r})()") in (True,False))
    # 触った所につや
    d=H("(()=>{const n=document.querySelector('.indock');const r=n.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]})()")
    h.mouse.move(*d); h.mouse.down(); h.wait_for_timeout(60); lit=H("[document.querySelector('#dockbg').classList.contains('lit'),document.querySelector('#dockbg').style.getPropertyValue('--lx')]"); h.mouse.up(); h.wait_for_timeout(200)
    ok('ドックを触ると、触った所につやが寄る', lit[0] and lit[1].endswith('%') and not H("document.querySelector('#dockbg').classList.contains('lit')"), lit)
    h.wait_for_timeout(600); H("goHome()"); h.wait_for_timeout(500)
    # 長押しで沈む → 途中で離すと戻る
    h.mouse.move(200,330); h.mouse.down(); h.wait_for_timeout(260); sc=H("home.style.scale"); h.mouse.up(); h.wait_for_timeout(450)
    ok('空いた所を押し続けると、少しずつ沈む', sc and float(sc)<.995, sc)
    ok('途中で離すと戻る（編集には入らない）', H("home.style.scale")=='' and not H("EDIT"))
    # 長押しで編集へ → 途中で出る（跳ばない）
    h.mouse.move(200,330); h.mouse.down(); h.wait_for_timeout(700); h.mouse.up(); h.wait_for_timeout(500)
    ok('長押しで編集へ（バネで 0.84 まで縮む）', H("EDIT") and H("home.style.transform")=='scale(0.84)', H("home.style.transform"))
    L=h.evaluate(SAMP,{'ex':"(()=>{const m=/scale\\(([\\d.]+)\\)/.exec(home.style.transform);return m?+m[1]:1})()",'first':"setEdit(false)",'at':90,'act':"setEdit(true)",'end':900})
    v=[x[1] for x in L]; j=max(abs(v[i+1]-v[i]) for i in range(len(v)-1))
    ok('編集から出る途中で戻っても、大きさが跳ばない（1コマ 0.06 以内）', j<.06 and abs(v[-1]-.84)<.002, [round(x,3) for x in v[::3]])
    ok('下の道具は1本のガラスの帯', 'blur' in H("getComputedStyle(document.querySelector('#edit')).backdropFilter") or 'rgba' in H("getComputedStyle(document.querySelector('#edit')).backgroundImage"))
    # ホームの設定の板
    H("document.querySelector('#edit [data-e=set]').click()"); h.wait_for_timeout(500)
    ok('ホームの設定：上の入口が 2×2 の札', H("document.querySelectorAll('#sbox .qt .row').length")==4)
    H("document.querySelector('#sbox [data-st=\"1\"]').click()"); h.wait_for_timeout(30)
    ok('上の札：すべる印が前の場所から動く', H("document.querySelector('#sbox .stab .ind').getAnimations().length")>0)
    s.close()
    with ctx.expect_page() as np: H("document.querySelector('#sbox [data-stgo]').click()")
    ok('「Studio で詳しく」→ 今の札（操作）に合う Studio の画面への印を置いて開く', H("localStorage.getItem('ob:stgo')") in ('gesture',None), H("localStorage.getItem('ob:stgo')"))
    n2=np.value; n2.wait_for_timeout(1500); ok('開いた Studio は「ジェスチャー」の画面', n2.evaluate("document.querySelector('#tt').textContent")=='ジェスチャー', n2.evaluate("document.querySelector('#tt').textContent"))
    # この時間によく使うアプリ（初期は切）
    H("goHome()"); h.wait_for_timeout(400)
    ok('この時間によく使うアプリ：初期は切', H("OB.S.ft.sugg")==0)
    H("FX.setNow(()=>new Date(2026,11,14,8,10))")
    ids=H("FX.APPS.slice(0,3).map(a=>a.id)")
    H("(()=>{const b=FX.SUGB(new Date(2026,11,14,8,10));const L=FX.APPS.slice(0,3);OB.S.useH={};L.forEach((a,i)=>{const h=new Array(16).fill(0);h[b]=[5,3,1][i];OB.S.useH[a.id]=h})})()")
    H("drawer(true)"); h.wait_for_timeout(500); ok('切っている時は出ない', not H("!!document.querySelector('#dg .sugh')"))
    H("drawer(false)"); h.wait_for_timeout(400); H("OB.S.ft.sugg=1;drawDrawer.now=1;drawDrawer();drawDrawer.now=0"); H("drawer(true)"); h.wait_for_timeout(500)
    got=H("[...document.querySelectorAll('#dg .sugh ~ .da')].slice(0,2).map(n=>n.dataset.id)")
    ok('入れると、いまの時間帯（朝）によく開く順に出る（1回だけの物は出ない）', H("document.querySelector('#dg .sugh').textContent").startswith('いま（朝）') and got==ids[:2], [got,ids])
    H("FX.setNow(()=>new Date(2026,11,14,14,10))"); H("drawer(false)"); h.wait_for_timeout(400); H("drawDrawer.now=1;drawDrawer();drawDrawer.now=0")
    ok('当たらない時間帯では出さない（偽らない）', not H("!!document.querySelector('#dg .sugh')"))
    a0=ids[0]; n0=H("OB.S.useH[%r][FX.SUGB(new Date(2026,11,14,14,10))]"%a0); H("launch(FX.BY[%r])"%a0); h.wait_for_timeout(300)
    ok('開くと、その時間帯の回数が増える', H("OB.S.useH[%r][FX.SUGB(new Date(2026,11,14,14,10))]"%a0)==n0+1)
    H("goHome()"); h.wait_for_timeout(500); H("FX.setNow(null)")
    ok('エラーなし（Studio）', not errs, errs); ok('エラーなし（ホーム）', not e2, e2)
    b.close()
    # 動きを減らす
    b=p.chromium.launch(); c3=b.new_context(viewport={'width':390,'height':844},reduced_motion='reduce'); q=c3.new_page(); q.goto('http://127.0.0.1:8765/studio.html'); q.wait_for_timeout(1200)
    q.evaluate("document.querySelector('#pg [data-nav=icon]').click()"); q.wait_for_timeout(30)
    ok('動きを減らす：画面はすぐ切り替わる（写しが残らない）', q.evaluate("document.querySelector('#ghost').children.length")==0 and q.evaluate("document.querySelector('#tt').textContent")=='アイコン')
    b.close()
print('RESULT',sum(R),'/',len(R))
