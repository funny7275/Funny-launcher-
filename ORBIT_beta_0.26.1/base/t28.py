import os as _os;_B=_os.path.dirname(_os.path.abspath(__file__))
# 0.27.1 第3段階・第2段階：下から出る板（閉じる動き・割り込み・指で閉じる）・メニュー（出る動きは1つ・閉じる動き）・押した時
from playwright.sync_api import sync_playwright
R=[]
def ok(n,c,i=''): R.append(bool(c)); print(('OK ' if c else 'NG ')+n+' '+str(i)[:240])
# 板の上端の位置を毎コマ記録（o.close ミリ秒で「とじる」を押す）
REC="""(o)=>new Promise(res=>{const L=[],t0=performance.now();dynEdit();const n=document.querySelector('#ladd'),b=n.firstElementChild;let done=0;
  const fr=()=>{const t=performance.now()-t0;L.push([t,b.isConnected?b.getBoundingClientRect().top:null]);
    if(o.close!=null&&!done&&t>o.close){done=1;n.querySelector('[data-x]').click();L.push(['close',!!document.querySelector('#ladd'),document.querySelectorAll('.lsh').length])}
    if(t<(o.end||900))requestAnimationFrame(fr);else res(L)};requestAnimationFrame(fr)})"""
with sync_playwright() as p:
    b=p.chromium.launch(); ctx=b.new_context(viewport={'width':390,'height':844})
    h=ctx.new_page(); errs=[]; h.on('pageerror',lambda e: errs.append(str(e.stack or e)[:400])); h.goto('http://127.0.0.1:8765/orbit.html'); h.wait_for_timeout(1000); E=h.evaluate
    L=E(REC,{}); y=[x[1] for x in L]
    ok('板を開く：下から上へ動く（最初は下・最後は止まる）', y[0]>y[-1]+100 and abs(y[-1]-y[-2])<1, [round(y[0]),round(y[-1])])
    ok('板を開く：止まった後は transform が残らない（字がにじまない）', E("document.querySelector('#ladd>.lsb').style.transform")=='')
    ok('板を開く：出る動きが1つだけ（u16 の MO.in は止めた）', E("document.querySelector('#ladd>.lsb').getAnimations().length")==0)
    # 閉じる：その瞬間に「無い物」になり、動いてから消える
    E("document.querySelector('#ladd [data-x]').click()")
    ok('閉じる：押した瞬間に #ladd も .lsh も無くなる', E("!document.querySelector('#ladd')&&!document.querySelector('.lsh')"))
    ok('閉じる：見た目は残って下へ動く（即消えしない）', E("document.querySelectorAll('.lshx').length")==1)
    t1=E("document.querySelector('.lshx>.lsb').getBoundingClientRect().top"); h.wait_for_timeout(120); t2=E("(document.querySelector('.lshx>.lsb')||{getBoundingClientRect:()=>({top:9999})}).getBoundingClientRect().top")
    ok('閉じる：下へ動いている', t2>t1+5, [round(t1),round(t2)])
    ok('閉じる：閉じている間は後ろを触れる', E("!document.querySelector('.lshx')||getComputedStyle(document.querySelector('.lshx')).pointerEvents==='none'"))
    h.wait_for_timeout(900); ok('閉じる：最後は消える', E("document.querySelectorAll('.lshx,.lsh').length")==0)
    # 閉じてすぐ開き直す → 新しい板が見つかる
    E("dynEdit();document.querySelector('#ladd [data-x]').click();dynEdit()")
    ok('閉じてすぐ開く：$("#ladd") は新しい板', E("document.querySelector('#ladd').classList.contains('lsh')&&document.querySelectorAll('.lsh').length===1"))
    E("document.querySelector('#ladd [data-x]').click()"); h.wait_for_timeout(900)
    # 板に付いた他の印（.w2ask など）も、閉じた瞬間に外れる（戻るボタンが「まだ開いている」と間違えない）
    E("w2Ask('t',[['A',()=>{}],['B',()=>{}]])"); h.wait_for_timeout(300); E("document.querySelector('.w2ask').remove()")
    ok('閉じる：.w2ask などの印も、その瞬間に外れる', E("!document.querySelector('.w2ask')&&document.querySelectorAll('.lshx').length===1"))
    h.wait_for_timeout(900)
    # 割り込み：開く途中（60ms）で閉じる → 上へ跳ばず、その場から下へ
    L=E(REC,{'close':60}); i=next(k for k,x in enumerate(L) if x[0]=='close'); pre=[x[1] for x in L[:i]][-1]; post=[x[1] for x in L[i+1:] if x[1] is not None][:6]
    ok('開く途中で閉じる：上へ跳ばない', min(post)>pre-12, [round(pre)]+[round(v) for v in post])
    ok('開く途中で閉じる：最後は消える', L[-1][1] is None and E("document.querySelectorAll('.lshx,.lsh').length")==0)
    # 指で下げて閉じる（見出しの所をつかむ）
    E("dynEdit()"); h.wait_for_timeout(700)
    r=E("(()=>{const r=document.querySelector('#ladd>.lsb').getBoundingClientRect();return [r.left+r.width/2,r.top+14,r.height]})()")
    h.mouse.move(r[0],r[1]); h.mouse.down()
    for k in range(1,11): h.mouse.move(r[0],r[1]+k*20); h.wait_for_timeout(16)
    top=E("document.querySelector('#ladd>.lsb').getBoundingClientRect().top")
    ok('指で下げる：板が指についてくる（200px 下げて 180〜210px）', 180<=top-(r[1]-14)<=212, round(top-(r[1]-14)))
    h.mouse.up(); h.wait_for_timeout(900)
    ok('指を離す：閉じる', E("document.querySelectorAll('.lshx,.lsh').length")==0)
    # 少しだけゆっくり下げる → 戻る
    E("dynEdit()"); h.wait_for_timeout(700)
    r=E("(()=>{const r=document.querySelector('#ladd>.lsb').getBoundingClientRect();return [r.left+r.width/2,r.top+14]})()")
    h.mouse.move(r[0],r[1]); h.mouse.down()
    for k in range(1,7): h.mouse.move(r[0],r[1]+k*7); h.wait_for_timeout(40)
    h.wait_for_timeout(200); h.mouse.up(); h.wait_for_timeout(900)
    ok('少しだけ下げて離す：閉じずに戻る', E("!!document.querySelector('#ladd')&&document.querySelector('#ladd>.lsb').style.transform===''"))
    # 上へ引きすぎる → 少しだけ伸びる（6% まで）→ 戻る
    h.mouse.move(r[0],r[1]); h.mouse.down()
    for k in range(1,11): h.mouse.move(r[0],r[1]-k*20); h.wait_for_timeout(16)
    tf=E("document.querySelector('#ladd>.lsb').style.transform")
    import re; sy=float((re.search(r'scaleY\(([\d.]+)',tf) or [0,0])[1])
    ok('上へ引きすぎる：ゴムのように少しだけ伸びる', 1<sy<=1.061, tf)
    h.mouse.up(); h.wait_for_timeout(900)
    ok('上へ引いて離す：元に戻る', E("document.querySelector('#ladd>.lsb').style.transform")=='')
    # 中身の「とじる」は今まで通り押せる（つかんだ後の押し間違い止めが残らない）
    E("document.querySelector('#ladd [data-x]').click()"); h.wait_for_timeout(900)
    ok('つかんだ後でも、とじるボタンは効く', E("document.querySelectorAll('.lshx,.lsh').length")==0)
    # メニュー
    E("menu(document.querySelector('#home'),[['A',()=>{}],['B',()=>{}]])")
    ok('メニュー：出る動きは1つだけ', E("document.querySelector('#menu').getAnimations().length")==1)
    h.wait_for_timeout(400); E("menuOff()")
    ok('メニュー：閉じた瞬間に「閉じた」扱い', E("document.querySelector('#menu').style.display")=='none')
    ok('メニュー：見た目は短く残って消える（後ろは触れる）', E("(()=>{const m=document.querySelector('#menu');return getComputedStyle(m).display==='block'&&m.style.pointerEvents==='none'})()"))
    h.wait_for_timeout(400); ok('メニュー：最後は消える', E("getComputedStyle(document.querySelector('#menu')).display")=='none')
    E("menu(document.querySelector('#home'),[['A',()=>{}]]);menuOff();menu(document.querySelector('#home'),[['C',()=>{}]])"); h.wait_for_timeout(500)
    ok('メニュー：閉じる途中で開き直すと、開いたまま', E("(()=>{const m=document.querySelector('#menu');return getComputedStyle(m).display==='block'&&m.style.display==='block'&&m.textContent==='C'&&getComputedStyle(m).opacity==='1'})()"))
    E("menuOff()"); h.wait_for_timeout(400)
    # 押した時：押し込みは速く
    d=E("(()=>{const i=document.querySelector('.it .ic');i.closest('.it').classList.add('dn');const v=getComputedStyle(i).transitionDuration;i.closest('.it').classList.remove('dn');return [v,getComputedStyle(i).transitionDuration]})()")
    ok('押した時：押し込みは戻りより速い', float(d[0].split(',')[0].rstrip('s'))<float(d[1].split(',')[0].rstrip('s')), d)
    ok('エラーなし', not errs, errs[:2])
    b.close()
    # 端末の「動きを減らす」：板もメニューもすぐ出て・すぐ消える
    b=p.chromium.launch(); ctx=b.new_context(viewport={'width':390,'height':844},reduced_motion='reduce')
    h=ctx.new_page(); errs=[]; h.on('pageerror',lambda e: errs.append(str(e)[:300])); h.goto('http://127.0.0.1:8765/orbit.html'); h.wait_for_timeout(1000); E=h.evaluate
    E("dynEdit()"); h.wait_for_timeout(300)
    ok('動きを減らす：板は動かない（transform なし）', E("document.querySelector('#ladd>.lsb').style.transform")=='')
    E("document.querySelector('#ladd [data-x]').click()")
    ok('動きを減らす：閉じるとすぐ消える', E("document.querySelectorAll('.lshx,.lsh').length")==0)
    ok('動きを減らす：エラーなし', not errs, errs[:2])
    b.close()
print(f"\n{sum(R)}/{len(R)}")
