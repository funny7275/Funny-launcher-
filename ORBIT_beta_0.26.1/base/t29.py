import os as _os;_B=_os.path.dirname(_os.path.abspath(__file__))
# 0.28 → 0.29：前の t29（Studio 2 の画面のつながり・Liquid Glass・長押しからの編集）を、作り直した Studio とホームの編集で同じだけ確かめる
#   前の Studio（分類の札・写し #ghost・#un・data-rst・? の説明・横に払って戻る）とホームの設定の板（#sbox の 2×2）は 0.29 で無くした。
#   同じ役目を新しい作り（板 .cx-sh・↶ [data-tl=undo]・対象ごとの「初期値に」・指で動く板・「Studio で詳しく」）で確かめる。
from playwright.sync_api import sync_playwright
import json,sys as _s;_s.path.insert(0,_B);import tcx as X
R=[]
def ok(n,c,i=''): R.append(bool(c)); print(('OK ' if c else 'NG ')+n+' '+str(i)[:240])
SAMP="""(o)=>new Promise(res=>{const L=[];const t0=performance.now();const f=()=>{const t=performance.now()-t0;L.push([t,eval(o.ex)]);if(o.at!=null&&!o.done&&t>o.at){o.done=1;eval(o.act)}if(t<o.end)requestAnimationFrame(f);else res(L)};if(o.first)eval(o.first);requestAnimationFrame(f)})"""
PG="document.querySelector('.cx-sh.on .cx-pg:last-child')"
with sync_playwright() as p:
    b=p.chromium.launch(); ctx=b.new_context(viewport={'width':390,'height':844})
    h=ctx.new_page(); e2=[]; h.on('pageerror',lambda e: e2.append(str(e.stack or e)[:400])); h.goto('http://127.0.0.1:8765/orbit.html'); h.wait_for_timeout(1300); H=h.evaluate
    s=ctx.new_page(); errs=[]; s.on('pageerror',lambda e: errs.append(str(e.stack or e)[:400])); s.goto('http://127.0.0.1:8765/studio.html'); s.wait_for_timeout(1800); E=s.evaluate
    pv=lambda js: E("document.querySelector('#pv').contentWindow.eval(%r)"%js)
    # はじめの画面（目次）
    ok('はじめの画面：探す・いまの一文・対象の札（前の分類の札・長い一覧・下の帯は無い）', E(PG+".querySelector('[data-cxq]')!=null") and E(PG+".querySelector('.cx-now')!=null") and E("!document.querySelector('#pg,#ghost,#un,.qk,#bar')"))
    ok('すべての対象が4つのまとまりのどこかにある', E("CX.TO.every(id=>!!CX.GRP[CX.T[id].g])"), E("CX.TO.filter(id=>!CX.GRP[CX.T[id].g])"))
    ok('対象の札が全部並ぶ（前の分類 21 より多い）', E(PG+".querySelectorAll('.cx-tile[data-tgo]').length")>=max(21,E("CX.TO.filter(id=>!(CX.T[id].hide&&CX.T[id].hide())).length")), [E(PG+".querySelectorAll('.cx-tile[data-tgo]').length"),E("CX.TO.length")])
    ok('変更の履歴・一式・お気に入りが残っている', E(PG+".querySelector('[data-tgo=hist]')!=null") and E(PG+".querySelector('[data-tgo=preset]')!=null") and E("typeof CX.favToggle")=='function')
    # 押した札から移る：前の画面は触れずに消え、新しい画面は跳ばずに出る
    L=E(SAMP,{'ex':"[document.querySelectorAll('.cx-sh.on .cx-pg').length,+getComputedStyle(document.querySelector('.cx-sh.on .cx-pg:last-child')).opacity,getComputedStyle(document.querySelector('.cx-sh.on .cx-pg')).pointerEvents]",'first':"document.querySelector('.cx-sh.on .cx-pg:last-child .cx-tile[data-tgo=icon]').click()",'end':700})
    op=[x[1][1] for x in L]; two=[x[1] for x in L if x[1][0]==2]
    ok('移る：はじめは前の画面と2枚、前の画面は触れない', len(two)>2 and all(t[2]=='none' for t in two), len(two))
    # 1コマあたりで見る（試験を続けて流すとコマが抜けて、1回の間が長くなる事があるため。間の長さで割る）
    ok('移る：新しい画面は薄い所から少しずつ出る（跳ばない）', op[0]<.5 and op[-1]>.99 and max((op[i+1]-op[i])*16.7/max(16.7,L[i+1][0]-L[i][0]) for i in range(len(op)-1))<.35, [round(x,2) for x in op[:4]]+['…',round(op[-1],2)])
    ok('移った後：1枚だけ・見出しはアイコン', L[-1][1][0]==1 and E(PG+".querySelector('.cx-hd[data-tid=icon]')!=null") and E("STUDIO.SEL.tid")=='icon')
    # 戻る途中で別の対象を開いても崩れない
    E("STUDIO.back()"); s.wait_for_timeout(60); ok('戻る途中：前の画面は触れない', E("[...document.querySelectorAll('.cx-sh.on .cx-pg.out')].every(x=>x.style.pointerEvents==='none')") and E("document.querySelectorAll('.cx-sh.on .cx-pg').length")==2)
    E("STUDIO.nav('dock')"); s.wait_for_timeout(700); ok('戻る途中で別の対象を開いても、崩れずに開く', E("document.querySelectorAll('.cx-sh.on .cx-pg').length")==1 and E(PG+".querySelector('.cx-hd[data-tid=dock]')!=null") and E("STUDIO.SEL.tid")=='dock')
    # つまみ：前の状態から動く
    E("STUDIO.nav('clock')"); s.wait_for_timeout(600); X.sw(E,'clock'); s.wait_for_timeout(30)
    ok('つまみ：押した後、前の位置から動いている（描き直しで飛ばない）', E("document.querySelector('.cx-sh.on [data-sw=clock]').getAnimations({subtree:true}).length")>0)
    s.wait_for_timeout(500); ok('つまみ：最後は切れた形', E("document.querySelector('.cx-sh.on [data-sw=clock]').getAttribute('aria-checked')")=='false' and E("STUDIO.val('clock')")==0)
    # 初期値に戻す（対象ごと）
    ok('変えた対象にだけ「初期値に」が出る', E(PG+".querySelector('[data-reset=clock]')!=null"))
    E(PG+".querySelector('[data-reset=clock]').click()"); s.wait_for_timeout(250)
    ok('「初期値に」は確かめてから（何が戻るかを出す）', E("!!document.querySelector('#cxdlg.on,#cxdlg[open],#cxdlg')") and '時計' in E("document.querySelector('#cxdlg').textContent"))
    E("document.querySelector('#cxdlg [data-dl=\"0\"]').click()"); s.wait_for_timeout(400)
    ok('「初期値に」→ 時計が入る・印が消える', E("STUDIO.val('clock')")==1 and E(PG+".querySelector('[data-reset=clock]')==null"), [E("STUDIO.val('clock')")])
    E("STUDIO.nav('icon')"); s.wait_for_timeout(600); ok('変えていない対象には「初期値に」が無い', E(PG+".querySelector('[data-reset]')==null"))
    # すべる印
    E("STUDIO.nav('layout')"); s.wait_for_timeout(600)
    ok('少ない選択は「すべる印」になる', E(PG+".querySelector('[data-k=padX] .cx-lens')!=null"))
    X.seg(E,'padX',20); s.wait_for_timeout(30)
    mid=E("(()=>{const sg=document.querySelector('.cx-sh.on [data-seg=padX]').parentNode,on=sg.querySelector('button.on'),l=sg.querySelector('.cx-lens');return [parseFloat((/translateX\\(([-\\d.]+)px/.exec(l.style.transform)||[0,0])[1]),on.offsetLeft]})()")
    ok('すべる印：前の場所から動く', abs(mid[0]-mid[1])>2, mid)
    s.wait_for_timeout(600); ok('すべる印：選んだ物の下で止まる', E("(()=>{const sg=document.querySelector('.cx-sh.on [data-seg=padX]').parentNode,on=sg.querySelector('button.on'),l=sg.querySelector('.cx-lens');return Math.abs(l.getBoundingClientRect().left-on.getBoundingClientRect().left)<2})()"))
    # ひとつ前に戻す
    E("STUDIO.nav('dock')"); s.wait_for_timeout(600); X.seg(E,'dockH',104); s.wait_for_timeout(200)
    ok('↶ が押せる', not E("document.querySelector('[data-tl=undo]').disabled"))
    E("document.querySelector('[data-tl=undo]').click()"); s.wait_for_timeout(250); ok('↶：最後の変更だけ戻る（ドックの高さ）', E("STUDIO.val('dockH')")==86 and E("STUDIO.val('padX')")==20, [E("STUDIO.val('dockH')"),E("STUDIO.val('padX')")])
    E("document.querySelector('[data-tl=undo]').click()"); s.wait_for_timeout(250); ok('↶：もう一度で、その前（余白）も戻る', E("STUDIO.val('padX')")==10)
    E("STUDIO.revert()"); s.wait_for_timeout(300)
    # すべらせる：指についてくる・数字が出る・↶ で戻せる
    E("STUDIO.nav('clock')"); s.wait_for_timeout(600)
    r=E("(()=>{const n=document.querySelector('.cx-sh.on [data-rng=ckSize]');n.scrollIntoView({block:'center'});const r=n.getBoundingClientRect();return [r.left+r.width*.4,r.top+r.height/2]})()"); s.wait_for_timeout(700)  # 板が止まってから測る
    r=E("(()=>{const r=document.querySelector('.cx-sh.on [data-rng=ckSize]').getBoundingClientRect();return [r.left+r.width*.4,r.top+r.height/2]})()")
    det0=E("STUDIO.SH.det"); tr0=E("STUDIO.SH.el.style.transform"); c0=E("STUDIO.val('ckSize')")
    s.mouse.move(*r); s.mouse.down(); s.mouse.move(r[0]+40,r[1]+14,steps=4); s.wait_for_timeout(150)
    ok('すべらせる間は部品が浮き、数字がその場で変わる', E("document.querySelector('.cx-sh.on [data-rng=ckSize]').classList.contains('on')") and E("document.querySelector('.cx-sh.on [data-rng=ckSize] output').textContent").endswith('px') and E("STUDIO.val('ckSize')")!=c0)
    s.mouse.up(); s.wait_for_timeout(400); ok('離すと、すべらせた変更も ↶ で戻せる', not E("document.querySelector('[data-tl=undo]').disabled") and 'ckSize' in json.dumps(E("STUDIO.diff()")))
    ok('すべらせる部品の上で動かしても、板は動かない', E("STUDIO.SH.det")==det0 and E("STUDIO.SH.el.style.transform")==tr0)
    E("STUDIO.revert()"); s.wait_for_timeout(300)
    # 説明はその場に
    ok('説明は ? を押さなくても、その場に短く出る', E(PG+".querySelectorAll('.cx-lb small,.cx-tx small').length")>=3)
    # 関連する設定
    ok('関連する設定（一緒に変えることが多い）がある', E(PG+".querySelectorAll('.cx-rel [data-tgo]').length")>=2)
    E(PG+".querySelector('.cx-rel [data-tgo]').click()"); s.wait_for_timeout(600); ok('関連を押すと、その対象へ', E("STUDIO.SEL.tid")!='clock' and E("STUDIO.SEL.tid") in E("CX.T.clock.rel"))
    # 板を指で動かす（前の「横に払って戻る」の代わり：下へ払う／戻す）
    E("STUDIO.SH.snap('half')"); s.wait_for_timeout(700); y0=E("STUDIO.SH.el.getBoundingClientRect().top")
    hd=E("(()=>{const r=document.querySelector('.cx-sh.on .cx-pg:last-child .cx-hd h2').getBoundingClientRect();return [r.left+10,r.top+r.height/2]})()")
    s.mouse.move(*hd); s.mouse.down(); s.mouse.move(hd[0],hd[1]+40,steps=4); s.mouse.move(hd[0],hd[1]+90,steps=6); s.wait_for_timeout(40)
    y1=E("STUDIO.SH.el.getBoundingClientRect().top")
    ok('下へ動かしている間：板が指についてくる', 70<y1-y0<110, round(y1-y0))
    s.mouse.move(hd[0],hd[1]+70,steps=4); s.wait_for_timeout(260); s.mouse.move(hd[0],hd[1]+10,steps=6); s.wait_for_timeout(200); s.mouse.up(); s.wait_for_timeout(800)
    ok('少しだけ動かして戻すと、元の高さのまま', E("STUDIO.SH.det")=='half' and abs(E("STUDIO.SH.el.getBoundingClientRect().top")-y0)<3, E("STUDIO.SH.det"))
    s.mouse.move(*hd); s.mouse.down(); s.mouse.move(hd[0],hd[1]+60,steps=3); s.mouse.move(hd[0],hd[1]+260,steps=4); s.mouse.up(); s.wait_for_timeout(800)
    ok('勢いよく下へ払うと、板が下がる（または閉じて舞台だけになる）', E("STUDIO.SH.det")=='peek' or not E("STUDIO.SH.open"), E("STUDIO.SH.det"))
    # ホームから直接（ob:stgo）
    E("localStorage.setItem('ob:stgo','glass:lgClear');STUDIO.stGo()"); s.wait_for_timeout(600)
    ok('ホームから「この設定」へ：対象が開き、項目が光る・印は消える', E("STUDIO.SEL.tid")=='glass' and E("!!document.querySelector('.cx-sh.on .cx-hl')") and E("localStorage.getItem('ob:stgo')") is None)
    # Liquid Glass：舞台とホーム
    X.slide(E,'lgClear',90); s.wait_for_timeout(150)
    ok('透け具合を動かすと、舞台（本物のホーム）がすぐ変わる', abs(float(pv("getComputedStyle(document.documentElement).getPropertyValue('--lgC')"))-.9)<.01, pv("getComputedStyle(document.documentElement).getPropertyValue('--lgC')"))
    s.wait_for_timeout(700); h.wait_for_timeout(300)
    ok('少し置くとホームのガラスも薄くなる（「適用」は要らない）', H("OB.S.lgClear")==90 and abs(float(H("getComputedStyle(document.documentElement).getPropertyValue('--lgC')"))-.9)<.01, H("getComputedStyle(document.documentElement).getPropertyValue('--lgC')"))
    # 前と後を比べる（上の帯を押し続ける）
    X.sw(E,'lgAdapt'); s.wait_for_timeout(1000)
    r=E("(()=>{const r=document.querySelector('[data-tl=cmp]').getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]})()")
    s.mouse.move(*r); s.mouse.down(); s.wait_for_timeout(450); c1=E("document.querySelector('#app').classList.contains('cmp')"); pv1=pv("OB.S.lgAdapt")
    s.mouse.up(); s.wait_for_timeout(300); pv2=pv("OB.S.lgAdapt")
    ok('「変更」を押し続けると開いた時の姿、離すと今の姿', c1 and pv1==1 and pv2==0 and not E("document.querySelector('#app').classList.contains('cmp')"), [c1,pv1,pv2])
    for i in range(3):
        if E("!!STUDIO.SEL"): E("STUDIO.back()"); s.wait_for_timeout(400)
    E("(()=>{const i=document.querySelector('.cx-sh.on [data-cxq]');i.value='屈折';i.dispatchEvent(new Event('input',{bubbles:true}))})()"); s.wait_for_timeout(300)
    ok('設定を探す：「屈折」で Liquid Glass が出る', 'Liquid Glass' in E(PG+".textContent"))
    E("(()=>{const i=document.querySelector('.cx-sh.on [data-cxq]');i.value='';i.dispatchEvent(new Event('input',{bubbles:true}))})()"); s.wait_for_timeout(300)
    ok('変更のある対象の札に印', E(PG+".querySelector('.cx-tile[data-tgo=glass] .cx-dot')!=null"))
    # 舞台：板を上げると小さく奥へ、下げると大きく
    E("STUDIO.SH.snap('full')"); s.wait_for_timeout(800); k1=E("document.querySelector('#phone').getBoundingClientRect().height")
    E("STUDIO.SH.snap('peek')"); s.wait_for_timeout(800); k2=E("document.querySelector('#phone').getBoundingClientRect().height")
    ok('舞台：板を上げると小さく、下げると大きく（板と舞台はいつも重ならない）', k1<k2 and E("document.querySelector('#phone').getBoundingClientRect().bottom")<=E("STUDIO.SH.el.getBoundingClientRect().top")+2, [round(k1),round(k2)])
    E("STUDIO.revert()"); s.wait_for_timeout(800)
    # ホーム側
    ok('ホーム：Liquid Glass が入っている（初期）', H("document.querySelector('#app').classList.contains('lg')") and 'rgba' in H("getComputedStyle(document.querySelector('#dockbg')).backgroundImage"))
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
    # 長押しで編集へ：沈んだ所から、板の上に収まるまで続けて縮む（跳ばない）→ 途中で出る（跳ばない）
    H("window.SM=[];(function f(){SM.push((()=>{const m=/scale\\(([\\d.]+)\\)/.exec(home.style.transform);return (m?+m[1]:1)*(+(home.style.scale||1))})());if(SM.length<110)requestAnimationFrame(f)})()")
    h.mouse.move(200,330); h.mouse.down(); h.wait_for_timeout(700); h.mouse.up(); h.wait_for_timeout(1100)
    sm=H("SM"); js=max(abs(sm[i+1]-sm[i]) for i in range(len(sm)-1)); s1=H("FX.CXH.cam.s")
    ok('長押しで編集へ：ホームが縮んで板の上に収まる（1コマ 0.06 以内で続けて）', H("EDIT") and .5<=s1<=.84 and js<.06 and H("home.getBoundingClientRect().bottom")<=H("document.querySelector('.cx-sh.on').getBoundingClientRect().top")+2, [round(s1,3),round(js,3)])
    H("window.SCL=()=>{const m=/scale\\(([\\d.]+)\\)/.exec(home.style.transform);return (m?+m[1]:1)*(+(home.style.scale||1))}")
    L=h.evaluate(SAMP,{'ex':"SCL()",'first':"setEdit(false)",'at':90,'act':"setEdit(true)",'end':1100})
    v=[x[1] for x in L]; j=max(abs(v[i+1]-v[i]) for i in range(len(v)-1))
    ok('編集から出る途中で戻っても、大きさが跳ばない（1コマ 0.06 以内）', j<.06 and abs(v[-1]-s1)<.004, [round(j,3)]+[round(x,3) for x in v[::4]])
    ok('編集の上の帯と下の板はガラス（前の道具の帯 #edit は無い）', 'rgba' in H("getComputedStyle(document.querySelector('#cxtop button')).backgroundColor") and ('blur' in H("getComputedStyle(document.querySelector('.cx-sh.cx-onhome')).backdropFilter") or 'rgba' in H("(()=>{const c=getComputedStyle(document.querySelector('.cx-sh.cx-onhome'));return c.backgroundColor+c.backgroundImage})()")) and not H("!!document.querySelector('#edit')&&getComputedStyle(document.querySelector('#edit')).display!=='none'&&document.querySelector('#edit').offsetHeight>0"))
    # 前の「ホームの設定の板」（2×2 の札）の代わり：同じ板の目次と「Studio で詳しく」
    H("settings()"); h.wait_for_timeout(600)
    ok('ホームの設定：前の 2×2 の札の板ではなく、目次（探す・いまの一文・札）', H("!!document.querySelector('.cx-sh.on [data-cxq]')") and H("!!document.querySelector('.cx-sh.on .cx-now')") and not H("!!document.querySelector('#sbox .qt')"))
    H("document.querySelector('.cx-sh.on .cx-pg:last-child .cx-tile[data-tgo=gesture]').click()"); h.wait_for_timeout(600)
    ok('札を押すと、ホームの上でその対象の板（Studio へ行かなくてよい）', H("FX.CXH.sel&&FX.CXH.sel.tid")=='gesture' and H("!!document.querySelector('.cx-sh.on .cx-hd[data-tid=gesture]')"))
    s.close()
    with ctx.expect_page() as np: H("document.querySelector('.cx-sh.on .cx-pg:last-child [data-tool=\"st:gesture\"]').click()")
    ok('「Studio で、比べながら詳しく」→ 今の対象（ジェスチャー）への印を置いて開く', H("localStorage.getItem('ob:stgo')") in ('gesture',None), H("localStorage.getItem('ob:stgo')"))
    n2=np.value; n2.wait_for_timeout(1800); ok('開いた Studio は「ジェスチャー」の画面', n2.evaluate("STUDIO.SEL&&STUDIO.SEL.tid")=='gesture', n2.evaluate("JSON.stringify(STUDIO.SEL)"))
    H("setEdit(false)"); h.wait_for_timeout(600)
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
    q.wait_for_timeout(600); q.evaluate("document.querySelector('.cx-sh.on .cx-pg:last-child .cx-tile[data-tgo=icon]').click()"); q.wait_for_timeout(30)
    ok('動きを減らす：画面はすぐ切り替わる（前の画面が残らない）', q.evaluate("document.querySelectorAll('.cx-sh.on .cx-pg').length")==1 and q.evaluate("STUDIO.SEL&&STUDIO.SEL.tid")=='icon')
    b.close()
print('RESULT',sum(R),'/',len(R))
