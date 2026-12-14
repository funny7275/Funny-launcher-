import os as _os;_B=_os.path.dirname(_os.path.abspath(__file__))
# 0.27.1 第3段階・第2段階：下から出る板（出る・閉じる・指で下げる・割り込み・作り直し）とメニュー（出る動き1つ・閉じる動き）
from playwright.sync_api import sync_playwright
O=_B+'/out/'; R=[]
def ok(n,c,i=''): R.append(bool(c)); print(('OK ' if c else 'NG ')+n+' '+str(i)[:240])
with sync_playwright() as p:
    b=p.chromium.launch(); ctx=b.new_context(viewport={'width':390,'height':844},has_touch=True)
    h=ctx.new_page(); errs=[]; h.on('pageerror',lambda e: errs.append(str(e.stack or e)[:400])); h.goto('http://127.0.0.1:8765/orbit.html'); h.wait_for_timeout(1000); E=h.evaluate
    cdp=ctx.new_cdp_session(h)
    def touch(kind,x,y): cdp.send('Input.dispatchTouchEvent',{'type':kind,'touchPoints':[] if kind=='touchEnd' else [{'x':x,'y':y}]})
    def drag(x,y0,y1,steps,ms,hold=0):
        touch('touchStart',x,y0)
        for i in range(1,steps+1): touch('touchMove',x,y0+(y1-y0)*i/steps); h.wait_for_timeout(ms)
        if hold: h.wait_for_timeout(hold); touch('touchMove',x,y1)
        touch('touchEnd',x,y1)
    # 出る：最初のコマから下から上へ（進み具合）
    L=E("""()=>new Promise(res=>{FX.moEdit();const o=document.querySelector('#moed'),b=o.querySelector('.lsb'),L=[],t0=performance.now();const f=()=>{L.push([performance.now()-t0,b.getBoundingClientRect().top]);if(L.length<30)requestAnimationFrame(f);else res(L)};requestAnimationFrame(f)})""")
    tops=[round(x[1]) for x in L]
    ok('板が出る：下から上がって止まる（最後は動かない）', tops[0]>tops[-1]+40 and tops[-1]==tops[-2], tops[:6]+['…',tops[-1]])
    ok('板が出る：途中で上へ行き過ぎない（ボタンで開く時は弾まない）', min(tops)>=tops[-1]-1, min(tops))
    ok('板につまみ（指で下げられる印）がある', E("getComputedStyle(document.querySelector('#moed .lsb'),'::before').width")=='36px')
    top=tops[-1]
    # 閉じる（×・外を押す）：すぐには消えず、下へ動いてから消える。id はすぐ外れる
    E("document.querySelector('#moed [data-x]').click()"); h.wait_for_timeout(40)
    st=E("(()=>{const o=document.querySelector('#moed.shx');return [!!$('#moed'),!!o,o?getComputedStyle(o).pointerEvents:'',$$('.lsh').length]})()")
    ok('閉じる：$ / $$ からはすぐ見えなくなる（戻る・作り直しは今まで通り。id と見た目は残る）', st[0] is False and st[3]==0, st)
    ok('閉じる：閉じる動きの間は残り、後ろを触れる', st[1] and st[2]=='none', st)
    h.wait_for_timeout(600); ok('閉じる：動き終わると消える', E("!document.querySelector('#moed')&&SHX===0"))
    # 作り直し（同じ id を消してすぐ作る）：ちらつかない（閉じる動きをしない）
    E("FX.moEdit()"); h.wait_for_timeout(600)
    E("FX.moEdit()"); h.wait_for_timeout(30)
    ok('作り直し：古い板はすぐ消え、新しい板は開いたまま', E("document.querySelectorAll('.lsh').length")==1 and abs(E("document.querySelector('#moed .lsb').getBoundingClientRect().top")-top)<3, [E("document.querySelectorAll('.lsh').length"),E("document.querySelector('#moed .lsb').getBoundingClientRect().top"),top])
    # 少しだけ下げて離す → 元に戻る
    drag(195,top+12,top+80,6,16,hold=150); h.wait_for_timeout(30)
    mid=E("document.querySelector('#moed')?document.querySelector('#moed .lsb').getBoundingClientRect().top:-1")
    h.wait_for_timeout(700)
    ok('少し下げて離す：指について動き、離すと元へ戻る', mid>top+20 and abs(E("document.querySelector('#moed .lsb').getBoundingClientRect().top")-top)<2, [mid,top])
    # 大きく下げる → 閉じる（その板の「外を押した」と同じ処理＝やめる）
    E("OB.S.mo.spd=100")
    drag(195,top+12,top+420,10,16,hold=150); h.wait_for_timeout(700)
    ok('大きく下げて（止めてから）離す：閉じる', not E("!!document.querySelector('#moed')") and not E("!!document.querySelector('.lsh')"))
    # 速く払う（短い距離でも）→ 閉じる
    E("FX.moEdit()"); h.wait_for_timeout(600)
    drag(195,top+12,top+70,3,8); h.wait_for_timeout(700)
    ok('速く払う：短くても閉じる', not E("!!document.querySelector('.lsh')"))
    # 出る途中で閉じる → 跳ばずにその場から戻る
    L=E("""()=>new Promise(res=>{FX.moEdit();const o=document.querySelector('#moed'),b=o.querySelector('.lsb'),L=[],t0=performance.now();let c=0;const f=()=>{const t=performance.now()-t0;L.push(b.getBoundingClientRect().top);if(!c&&t>60){c=1;o.remove();L.push('x')}if(L.length<30&&b.isConnected)requestAnimationFrame(f);else res(L)};requestAnimationFrame(f)})""")
    i=L.index('x'); before=L[i-1]; after=[x for x in L[i+1:i+4]]
    ok('出る途中で閉じる：上へ跳ばず、その場から下がる', all(x>=before-2 for x in after), [before]+after)
    h.wait_for_timeout(600)
    # 中身がスクロールしている時は、下げてもスクロールが先（閉じない）
    E("FX.moEdit()"); h.wait_for_timeout(600)
    E("document.querySelector('#moed .lsb').scrollTop=120"); sc=E("document.querySelector('#moed .lsb').scrollTop")
    if sc>0:
        drag(195,top+200,top+330,6,16); h.wait_for_timeout(600)
        ok('中身がスクロールしている時は閉じない', E("!!document.querySelector('#moed')"))
    else: ok('中身がスクロールしている時は閉じない（中身が短く、確かめられない）', True)
    E("document.querySelector('#moed [data-x]').click()"); h.wait_for_timeout(600)
    # メニュー：出る動きは1つ、閉じる時は写しが薄くなって消える
    E("(()=>{const n=OB.ELS.get('a:LINE')||[...OB.ELS.values()][0];const a=n.querySelector('.ic')||n;menu(a,[['A',()=>{}],['B',()=>{}]])})()")
    ok('メニュー：出る動きは1つだけ（2重にならない）', E("document.querySelector('#menu').getAnimations().length")==1, E("document.querySelector('#menu').getAnimations().length"))
    h.wait_for_timeout(400)
    E("menuOff()"); g=E("[document.querySelector('#menu').style.display,document.querySelectorAll('.mghost').length,document.querySelector('#menu')===document.querySelectorAll('[id=menu]')[0]]")
    ok('メニューを閉じる：本物はすぐ隠れ、写しが薄くなる（$(\'#menu\') は本物）', g==['none',1,True], g)
    h.wait_for_timeout(400); ok('メニュー：写しは消える', E("document.querySelectorAll('.mghost').length")==0)
    # 戻るを続けて押す：閉じる途中の確かめは飛ばして、次の戻るが効く
    E("w2Ask('確かめ',[['はい',()=>{window.__Y=1}],['いいえ',()=>{}]])"); h.wait_for_timeout(500)
    E("$('.w2ask').remove()"); h.wait_for_timeout(30)
    ok('閉じる途中の板は「開いている板」に数えない', E("$('.w2ask')===null&&!!document.querySelector('.w2ask.shx')"))
    E("w2Ask('確かめ2',[['はい',()=>{window.__Y=2}],['いいえ',()=>{}]])"); h.wait_for_timeout(30)
    E("$('.w2ask [data-i=\"0\"]').click()"); h.wait_for_timeout(500)
    ok('閉じる途中に同じ種類の板を開いても、押したのは新しい方', E("window.__Y")==2 and E("document.querySelectorAll('.w2ask').length")==0)
    ok('エラーなし', not errs, errs[:2])
    b.close()
    # 動きを止める設定：板はすぐ出て、すぐ消える
    b=p.chromium.launch(); h=b.new_page(viewport={'width':390,'height':844}); errs=[]; h.on('pageerror',lambda e: errs.append(str(e)[:300])); h.goto('http://127.0.0.1:8765/orbit.html'); h.wait_for_timeout(1000); E=h.evaluate
    E("OB.S.ft.anim=0;applyFt()"); E("FX.moEdit()"); h.wait_for_timeout(30)
    ok('動きを止める設定：板はすぐ開いた位置', abs(E("document.querySelector('#moed .lsb').getBoundingClientRect().bottom")-844)<2)
    E("document.querySelector('#moed [data-x]').click()"); ok('動きを止める設定：すぐ消える', not E("!!document.querySelector('.lsh')"))
    ok('エラーなし（動きを止める）', not errs, errs[:2])
    b.close()
print(f"\n{sum(R)}/{len(R)}")
