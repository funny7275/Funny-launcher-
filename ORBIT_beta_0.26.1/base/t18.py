import os as _os;_B=_os.path.dirname(_os.path.abspath(__file__))
from playwright.sync_api import sync_playwright
O=_B+'/out/'; R=[]
def ok(n,c,i=''): R.append(bool(c)); print(('OK ' if c else 'NG ')+n+' '+str(i)[:240])
with sync_playwright() as p:
    b=p.chromium.launch(); ctx=b.new_context(viewport={'width':390,'height':844},has_touch=True,device_scale_factor=2)
    h=ctx.new_page(); errs=[]; h.on('pageerror',lambda e: errs.append(str(e.stack or e)[:400])); h.goto('http://127.0.0.1:8765/orbit.html'); h.wait_for_timeout(1000); E=h.evaluate
    def rect(js): return E("(()=>{const e=%s;if(!e)return null;const r=e.getBoundingClientRect();return [r.left,r.top,r.right,r.bottom]})()"%js)
    cnt=lambda id:E("OB.S.pages.flat().concat(OB.S.dock).filter(x=>x&&x.t==='a'&&x.id===%r).length"%id)
    els=lambda id:E("[...OB.ELS.values()].filter(n=>n.isConnected&&n._it&&n._it.t==='a'&&n._it.id===%r).length"%id)
    c0=cnt('YouTube'); E("addHome(FX.BY['YouTube'])"); h.wait_for_timeout(700); E("addHome(FX.BY['YouTube'])"); h.wait_for_timeout(700)
    ok('同じアプリを何個でも置ける（ホームに追加）', cnt('YouTube')==c0+2, cnt('YouTube'))
    E("FX.goPage(0)"); h.wait_for_timeout(300); ok('それぞれ別のアイコンとして描かれる', E("new Set([...OB.ELS.keys()].filter(k=>k.startsWith('a:YouTube'))).size")==c0+2)
    # 一覧から運ぶ
    E("FX.goPage(0)"); h.wait_for_timeout(300); n0=cnt('LINE'); E("OB.drawer(true)"); h.wait_for_timeout(700)
    d=rect("[...document.querySelectorAll('#dg .da')].find(n=>n.dataset.id==='LINE')"); h.mouse.move(d[0]+30,d[1]+30); h.mouse.down(); h.wait_for_timeout(520)
    for i in range(1,16): h.mouse.move(d[0]+30-i*4,d[1]+30-i*16); h.wait_for_timeout(30)
    h.wait_for_timeout(600)
    for i in range(1,10): h.mouse.move(60+i*2,360+i*4); h.wait_for_timeout(30)
    h.mouse.up(); h.wait_for_timeout(700); ok('一覧から運ぶ → 置いてある物は動かさず、もう1つ増える', cnt('LINE')==n0+1, [n0,cnt('LINE')])
    # 1つだけのフォルダが戻った時も重ならない
    E("(()=>{const p=OB.S.pages[0],i=p.findIndex(x=>!x);p[i]={t:'f',fid:991,name:'x',apps:['YouTube']};})();ORBIT_N.on('notif')"); h.wait_for_timeout(300); E("prune();ORBIT_N.on('notif')"); h.wait_for_timeout(300)
    ok('1つだけのフォルダがアイコンに戻っても、別の札で区別', E("(()=>{const k=[...OB.S.pages.flat(),...OB.S.dock].filter(x=>x&&x.t==='a').map(x=>'a:'+x.id+(x.iid?'~'+x.iid:''));return k.length===new Set(k).size})()"))
    # フォルダ
    E("(()=>{const p=OB.S.pages[0],i=p.findIndex(x=>!x);p[i]={t:'f',fid:992,name:'あそび',apps:['カメラ','時計','マップ']}})();ORBIT_N.on('notif')"); h.wait_for_timeout(400)
    fi="[...OB.ELS.values()].find(n=>n._it&&n._it.fid===992).querySelector('.ic')"; fr=rect(fi); fc=((fr[0]+fr[2])/2,(fr[1]+fr[3])/2)
    h.mouse.click(*fc); h.wait_for_timeout(16)
    # 0.27：開閉は進み具合のバネ（u33）。進み具合 0 の時に「見えている所（clip の内側）」の真ん中がアイコンの真ん中にある事を確かめる
    st=E("""(()=>{const t0=performance.now();FST.to(0,{now:true});const bx=document.querySelector('#fbox'),r=bx.getBoundingClientRect(),m=/inset\\(([\\d.]+)px 0px ([\\d.]+)px/.exec(bx.style.clipPath)||[0,0,0],s=r.width/bx.offsetWidth,top=r.top+(+m[1])*s,bot=r.bottom-(+m[2])*s;FST.to(1);return new Promise(res=>{const f=()=>{if(FST.v>=.98||performance.now()-t0>1000)res([r.left+r.width/2,(top+bot)/2,performance.now()-t0]);else requestAnimationFrame(f)};requestAnimationFrame(f)})})()""")
    ok('フォルダは押したアイコンの所から広がる', abs(st[0]-fc[0])<4 and abs(st[1]-fc[1])<4, [st,fc]); ok('速い（0.26秒以内にほぼ開き終わる）', st[2]<=260, st[2])
    h.wait_for_timeout(400); br=rect("document.querySelector('#fbox')"); ok('開き終わると真ん中', abs((br[0]+br[2])/2-195)<3)
    E("closeFolder()"); h.wait_for_timeout(30); m=E("[FST.t,FST.v]"); ok('閉じる時はアイコンへ戻る動き', m[0]==0 and 0<m[1]<1 and E("document.querySelector('#fold').style.display")=='block', m)
    h.wait_for_timeout(260); ok('閉じ終わると消える', E("document.querySelector('#fold').style.display")=='none')
    h.mouse.click(*fc); h.wait_for_timeout(60); E("closeFolder()"); h.wait_for_timeout(40); h.mouse.click(*fc); h.wait_for_timeout(450); br=rect("document.querySelector('#fbox')")
    ok('開く・閉じるの途中で押しても崩れない', E("document.querySelector('#fold').style.display")=='block' and abs((br[0]+br[2])/2-195)<3 and E("FO&&FO.fid")==992)
    E("ORBIT_N.back()"); h.wait_for_timeout(300)
    ok('エラーなし', not errs, errs); b.close()
    MOCK="""window.__O=[];window.OrbitNative={apps:()=>JSON.stringify([{id:'i0',pkg:'p0',name:'A',cat:0}]),vibrate(){},battery:()=>'{}',state:()=>'{}',showWallpaper(){},notifGranted:()=>false,setSysWallpaper(u,w){__O.push([u.slice(0,22),w])}};localStorage.setItem('ob:s',JSON.stringify({onb:1,permAskV:10}))"""
    b=p.chromium.launch(); g=b.new_page(viewport={'width':390,'height':844}); e2=[]; g.on('pageerror',lambda e: e2.append(str(e)[:300])); g.add_init_script(MOCK); g.goto('http://127.0.0.1:8765/orbit_apk.html'); g.wait_for_timeout(1200); G=g.evaluate
    G("FX.sysWpAsk()"); g.wait_for_timeout(200); ok('端末：Android の壁紙もそろえるか聞く（ホームだけ・両方・そろえない）', all(x in G("document.querySelector('#ladd').textContent") for x in ['ホーム画面だけ','両方','そろえない']))
    G("document.querySelector('#ladd [data-w=\"3\"]').click()"); g.wait_for_timeout(800); o=G("__O"); ok('端末：選ぶと、いまの背景を1枚の絵にして両方に', len(o)==1 and o[0][0].startswith('data:image/jpeg') and o[0][1]==3 and G("OB.S.sysWp")=='both', o)
    G("ORBIT_N.on('syswp','{\"ok\":true}')"); ok('端末：エラーなし', not e2, e2); b.close()
print('RESULT',sum(R),'/',len(R))
