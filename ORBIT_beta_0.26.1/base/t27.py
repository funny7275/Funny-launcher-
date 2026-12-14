import os as _os;_B=_os.path.dirname(_os.path.abspath(__file__))
# 0.27 第3段階・第1段階：フォルダの割り込み（途中で逆の操作をしても跳ばない）・動きを減らす・速度倍率
from playwright.sync_api import sync_playwright
O=_B+'/out/'; R=[]
def ok(n,c,i=''): R.append(bool(c)); print(('OK ' if c else 'NG ')+n+' '+str(i)[:240])
REC="""(o)=>new Promise(res=>{const bx=document.querySelector('#fbox'),it=OB.S.pages[0].find(x=>x&&x.fid===951),L=[],t0=performance.now();openFolder(it);let done=0;
  const fr=()=>{const t=performance.now()-t0;L.push([t,bx.getBoundingClientRect().width,getComputedStyle(document.querySelector('#fold')).display]);
    if(o.close!=null&&!done&&t>o.close){done=1;closeFolder();L.push(['close'])}
    if(o.reopen!=null&&done===1&&t>o.reopen){done=2;openFolder(it);L.push(['open'])}
    if(t<(o.end||700))requestAnimationFrame(fr);else res(L)};requestAnimationFrame(fr)})"""
def jumps(L):
    # 跳び＝逆の操作をした後に、反対向きへ動く量。0.26.1 では「閉じる」の直後に全開側へ 99px、「開き直す」の直後にアイコン大へ 244px 跳んでいた
    # バネは向きを変える前に勢いで少し進む（その量は1コマの長さで変わる）。開き直す側は、直前の1コマで動いていた量の 1.5倍（最低 12px）までを「勢い」とみなす
    # （0.26.1 の 244px は必ず超える）。閉じる側は 12px 固定。超えた分を返す。0 なら跳びなし
    out=[0]
    for i,x in enumerate(L):
        if x[0] in ('close','open'):
            pr=[y for y in L[:i] if not isinstance(y[0],str)]
            prev=pr[-1][1]; step=abs(pr[-1][1]-pr[-2][1]) if len(pr)>1 else 0; tol=12 if x[0]=='close' else max(12,1.5*step)  # 閉じる側は 12px 固定（0.26.1 の +58〜99px を必ず捕まえる）
            nxt=[]
            for y in L[i+1:]:
                if isinstance(y[0],str): break
                nxt.append(y)
            for y in nxt[:8]:
                if y[2]=='none': break
                d=y[1]-prev if x[0]=='close' else prev-y[1]
                out.append(max(0,d-tol))
    return out
with sync_playwright() as p:
    b=p.chromium.launch(); ctx=b.new_context(viewport={'width':390,'height':844},has_touch=True)
    h=ctx.new_page(); errs=[]; h.on('pageerror',lambda e: errs.append(str(e.stack or e)[:400])); h.goto('http://127.0.0.1:8765/orbit.html'); h.wait_for_timeout(1000); E=h.evaluate
    E("(()=>{const p=OB.S.pages[0],i=p.findIndex(x=>!x);p[i]={t:'f',fid:951,name:'F',apps:FX.APPS.slice(0,12).map(a=>a.id)};render()})()"); h.wait_for_timeout(400)
    L=E(REC,{}); h.wait_for_timeout(300); w=[x[1] for x in L]
    ok('開く：最初のコマから動き出す（止まったコマがない）', w[1]>w[0]+5, w[:4])
    ok('開く：アイコンの大きさから始まり、全部開く', w[0]<90 and abs(max(w)-w[-1])<6 and w[-1]>300, [w[0],max(w),w[-1]])
    E("closeFolder()"); h.wait_for_timeout(500)
    L=E(REC,{'close':70}); h.wait_for_timeout(300)
    j=jumps(L); ok('開く途中で閉じる：全開へ跳ばず、その場から戻る', max(j)==0, max(j))
    ok('開く途中で閉じる：最後は消える', L[-1][2]=='none')
    L=E(REC,{'close':260,'reopen':330}); h.wait_for_timeout(300)
    j=jumps(L); ok('閉じる途中で開き直す：アイコン大へ瞬間移動しない', max(j)==0, max(j))
    ok('閉じる途中で開き直す：開いたまま終わる', L[-1][2]=='block' and E("!!FO"))
    E("closeFolder()"); h.wait_for_timeout(500)
    # 5回続けて押す → 最後に押した状態で終わる
    E("(()=>{const it=OB.S.pages[0].find(x=>x&&x.fid===951);openFolder(it);closeFolder();openFolder(it);closeFolder();openFolder(it)})()"); h.wait_for_timeout(600)
    ok('続けて開く・閉じる：最後の操作（開く）で終わる', E("!!FO&&document.querySelector('#fold').style.display==='block'&&FST.v===1"))
    E("closeFolder()"); h.wait_for_timeout(30)
    ok('閉じ始めたら後ろを触れる（暗い層が指を止めない）', E("document.querySelector('#fold').style.pointerEvents")=='none')
    h.wait_for_timeout(500)
    ok('背景のぼかしは動かさない（暗さの層の透明度だけ）', E("getComputedStyle(document.querySelector('#fold')).backdropFilter")=='none' and E("getComputedStyle(document.querySelector('#fscrim')).backdropFilter").startswith('blur'))
    ok('最初の24個は content-visibility を使わない（開いた瞬間に中身が空で描かれない）', E("(()=>{const it=OB.S.pages[0].find(x=>x&&x.fid===951);openFolder(it);const c=getComputedStyle(document.querySelector('#fg>.da')).contentVisibility;closeFolder();return c})()")!='auto')
    h.wait_for_timeout(500)
    # 動きを止める設定（ORBIT 側）→ すぐ開く／すぐ閉じる
    E("OB.S.ft.anim=0;applyFt()"); E("openFolder(OB.S.pages[0].find(x=>x&&x.fid===951))"); h.wait_for_timeout(40)
    ok('動きを止める設定：すぐ開き切る', E("FST.v===1&&document.querySelector('#fold').style.display==='block'"))
    E("closeFolder()"); h.wait_for_timeout(40); ok('動きを止める設定：すぐ消える', E("document.querySelector('#fold').style.display")=='none')
    E("OB.S.ft.anim=1;applyFt()")
    # Android の「アニメーション速度」：すべての .animate() に倍率が掛かる（MO を通らない物も）
    d=E("(()=>{ASC=2;const n=document.createElement('i');document.body.appendChild(n);const a=n.animate([{opacity:0},{opacity:1}],{duration:200,delay:10}),b2=n.animate([{opacity:0},{opacity:1}],{duration:200,real:true}),m=n.animate([{opacity:0},{opacity:1}],{duration:FX.MO.d(100)});const r=[a.effect.getTiming().duration,a.effect.getTiming().delay,b2.effect.getTiming().duration,m.effect.getTiming().duration];ASC=0;const z=n.animate([{opacity:0},{opacity:1}],200);r.push(z.effect.getTiming().duration);ASC=1;n.remove();return r})()")
    ok('速度の倍率：直書きの時間にも掛かる（×2）・MO.d と2重にならない・本当の時間の物は除外・0 で止まる', d==[400,20,200,200,0], d)
    # 完了の知らせ（〜しました）は出さない
    T="(t)=>{const b=document.querySelector('#toast');b.style.opacity=0;b.textContent='';toast(t);return [b.style.opacity,b.textContent,b.classList.contains('mk')]}"
    ok('「〜しました」だけの知らせは出ない', E(T,'壁紙にしました')[0] in ('0',''))
    ok('説明がある時は説明だけ出る', E(T,'隠しました（並びの ⋯ から戻せます）')[1:]==['並びの ⋯ から戻せます',False])
    r=E(T,'書き出しました'); ok('画面に変化が出ない操作は小さな ✓ だけ', r[0]=='1' and r[1]=='' and r[2], r)
    ok('失敗の知らせはそのまま', E(T,'Android の壁紙を変えられませんでした')[1]=='Android の壁紙を変えられませんでした')
    ok('完了でない知らせはそのまま', E(T,'LINE ▸ 友だち追加')[1]=='LINE ▸ 友だち追加')
    ok('エラーなし', not errs, errs[:2])
    b.close()
    # 端末の「動きを減らす」：移動・拡大をやめ、透明度だけ
    b=p.chromium.launch(); ctx=b.new_context(viewport={'width':390,'height':844},has_touch=True,reduced_motion='reduce')
    h=ctx.new_page(); errs=[]; h.on('pageerror',lambda e: errs.append(str(e.stack or e)[:400])); h.goto('http://127.0.0.1:8765/orbit.html'); h.wait_for_timeout(1000); E=h.evaluate
    E("(()=>{const p=OB.S.pages[0],i=p.findIndex(x=>!x);p[i]={t:'f',fid:951,name:'F',apps:FX.APPS.slice(0,12).map(a=>a.id)};render()})()"); h.wait_for_timeout(400)
    L=E(REC,{'end':300}); w=[x[1] for x in L if not isinstance(x[0],str)]
    ok('動きを減らす：箱は大きさを変えず（透明度だけで出る）', min(w)>300, [min(w),max(w)])
    ok('動きを減らす：それでも開いた事は分かる（透明度が変わって出る）', E("document.documentElement.classList.contains('rms')") and E("+getComputedStyle(document.querySelector('#fbox')).opacity")>.99)
    d=E("(()=>{const n=document.createElement('i');document.body.appendChild(n);const a=n.animate([{opacity:0,transform:'scale(.5)'},{opacity:1,transform:'none'}],{duration:400}),k=a.effect.getKeyframes(),b2=n.animate([{transform:'translateX(9px)'},{transform:'none'}],300);const r=[k.some(x=>x.transform),a.effect.getTiming().duration<=180,b2.effect.getTiming().duration];n.remove();return r})()")
    ok('動きを減らす：移動・拡大は外し透明度は短く残す／透明度の無い動きは止める', d==[False,True,0], d)
    ok('動きを減らす：エラーなし', not errs, errs[:2])
    b.close()
    # 文字の大きさ（橋のまね：端末の倍率 1.3）
    b=p.chromium.launch(); ctx=b.new_context(viewport={'width':390,'height':844})
    ctx.add_init_script("window.__TZ=[];window.OrbitNative=new Proxy({fontScale:()=>1.3,textZoom:p=>window.__TZ.push(p),animScale:()=>1},{get:(t,k)=>k in t?t[k]:()=>null})")
    h=ctx.new_page(); errs=[]; h.on('pageerror',lambda e: errs.append(str(e)[:300])); h.goto('http://127.0.0.1:8765/orbit_apk.html'); h.wait_for_timeout(1200); E=h.evaluate
    ok('文字の大きさ：初期は ORBIT の大きさ（今まで通り 100%）', E("OB.S.txz")=='orbit' and E("window.__TZ.slice(-1)[0]")==100)
    E("OB.S.txz='sys';applyFeel()"); ok('「端末に合わせる」で端末の倍率（130%）になる', E("window.__TZ.slice(-1)[0]")==130)
    E("OB.S.txz='orbit';applyFeel()"); ok('戻すと 100%', E("window.__TZ.slice(-1)[0]")==100)
    s2=ctx.new_page(); s2.goto('http://127.0.0.1:8765/studio.html'); s2.wait_for_timeout(1500); s2.evaluate("document.querySelector('[data-nav=icon]').click()"); s2.wait_for_timeout(500)
    ok('Studio：アイコンの所に「文字の大きさ」があり、初期は ORBIT の大きさ', 'ORBIT の大きさ' in s2.evaluate("[...document.querySelectorAll('button.on')].map(x=>x.textContent).join()"))
    ok('Studio：分類の絵がすべてある（空の絵がない）', s2.evaluate("(()=>{document.querySelector('#bk')&&document.querySelector('#bk').click();return [...document.querySelectorAll('path')].every(x=>x.getAttribute('d')!=='undefined')})()"))
    ok('文字の大きさ：エラーなし', not errs, errs[:2])
    b.close()
print(f"\n{sum(R)}/{len(R)}")
