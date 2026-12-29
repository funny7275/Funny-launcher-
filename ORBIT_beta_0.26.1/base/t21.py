import os as _os;_B=_os.path.dirname(_os.path.abspath(__file__))
from playwright.sync_api import sync_playwright
import sys as _s;_s.path.insert(0,_B);import tcx as X
import json
O=_B+'/out/'; R=[]
def ok(n,c,i=''): R.append(bool(c)); print(('OK ' if c else 'NG ')+n+' '+str(i)[:240])
with sync_playwright() as p:
    b=p.chromium.launch(); ctx=b.new_context(viewport={'width':390,'height':844},has_touch=True,device_scale_factor=2)
    ctx.add_init_script("try{localStorage.setItem('ob:obv','9')}catch(_){}")
    h=ctx.new_page(); errs=[]; h.on('pageerror',lambda e: errs.append(str(e.stack or e)[:400])); h.goto('http://127.0.0.1:8765/orbit.html'); h.wait_for_timeout(1200); E=h.evaluate
    E("document.querySelector('#onb')&&(document.querySelector('#onb').style.display='none')")
    sig=lambda: E("laySig()")
    def cell(i,pg=None):  # 画面上のマスの中心（編集中の縮みも入れる）
        return E("""(i=>{const p=FX.CUR,off=p===0&&OB.S.clock?2:0,c=i%%OB.S.cols,r=Math.floor(i/OB.S.cols);const x=FX.G.padX+(c+.5)*FX.G.cw,y=FX.G.top+(r+off+.42)*FX.G.ch,hr=document.querySelector('#home').getBoundingClientRect();return [hr.left+x*hr.width/innerWidth,hr.top+y*hr.height/innerHeight]})(%d)"""%i)
    def drag(a,bb,hold=500):
        h.mouse.move(a[0],a[1]); h.mouse.down(); h.wait_for_timeout(hold); h.mouse.move(a[0]+12,a[1]+4,steps=3); h.mouse.move((a[0]+bb[0])/2,(a[1]+bb[1])/2,steps=6); h.mouse.move(bb[0],bb[1],steps=6); h.wait_for_timeout(350); h.mouse.move(bb[0]+1,bb[1],steps=1); h.wait_for_timeout(150); h.mouse.up(); h.wait_for_timeout(450); E("menuOff()")
    pg0=json.loads(E("JSON.stringify(OB.S.pages[0].map(x=>x?(x.id||x.t):null))")); apps=[i for i,x in enumerate(pg0) if x and x not in ('f','o','w','s')]
    # ---------- 編集をやめる ----------
    s0=sig(); E("setEdit(true)"); h.wait_for_timeout(350)
    ok('編集に入ると上に「やめる」「選ぶ」', E("document.querySelector('#edtop').classList.contains('on')"))
    E("removeItem(OB.S.pages[0][%d])"%apps[0]); h.wait_for_timeout(200); ok('（編集中に1つ外す）', sig()!=s0)
    E("document.querySelector('#edtop [data-et=cancel]').click()"); h.wait_for_timeout(200); ok('やめる → 確かめが出る', E("!!document.querySelector('.w2ask')"))
    E("document.querySelector('.w2ask [data-i=\"0\"]').click()"); h.wait_for_timeout(400)
    ok('「元に戻して終わる」→ 入った時の配置', sig()==s0 and not E("OB.EDIT"))
    E("document.querySelector('#hist [data-h=u]').click()"); h.wait_for_timeout(200); ok('やめた事も ↶ で戻せる', sig()!=s0); E("document.querySelector('#hist [data-h=r]').click()"); h.wait_for_timeout(200)
    E("setEdit(true)"); E("document.querySelector('#edtop [data-et=cancel]').click()"); h.wait_for_timeout(200); ok('何も変えていなければ確かめずに終わる', not E("OB.EDIT") and not E("!!document.querySelector('.w2ask')"))
    E("setEdit(true)"); E("removeItem(OB.S.pages[0][%d])"%apps[0]); E("document.querySelector('#cxtop [data-cxt=done]').click()"); h.wait_for_timeout(300); ok('「できた」は変えたまま残る', sig()!=s0); E("document.querySelector('#hist [data-h=u]').click()"); h.wait_for_timeout(300)
    # ---------- 選ぶ ----------
    E("setEdit(true)"); h.wait_for_timeout(350); E("document.querySelector('#edtop [data-et=sel]').click()"); h.wait_for_timeout(250)
    ok('選ぶ：下に選ぶ板・編集の板は隠れる', E("document.querySelector('#selbar').classList.contains('on')") and E("document.querySelector('#app').classList.contains('selm')"))
    pg0=json.loads(E("JSON.stringify(OB.S.pages[0].map(x=>x?(x.id||x.t):null))")); apps=[i for i,x in enumerate(pg0) if x and x not in ('f','o','w','s')]
    for i in apps[:3]:
        c=E("(()=>{const n=OB.ELS.get(uid(OB.S.pages[0][%d])).getBoundingClientRect();return [n.left+n.width/2,n.top+n.height/2]})()"%i); h.mouse.click(c[0],c[1]); h.wait_for_timeout(150)
    ok('押して3つ選ぶ（印が付く）', E("FX.SEL.length")==3 and E("document.querySelectorAll('.it.msel').length")==3, E("FX.SEL.length"))
    h.screenshot(path=O+'E_sel.png')
    c=E("(()=>{const n=OB.ELS.get(uid(OB.S.pages[0][%d])).getBoundingClientRect();return [n.left+n.width/2,n.top+n.height/2]})()"%apps[2]); h.mouse.click(c[0],c[1]); h.wait_for_timeout(150); ok('もう一度押すと外れる', E("FX.SEL.length")==2)
    ids=E("FX.SEL.map(x=>x.id)"); n0=E("OB.S.pages.length")
    E("FX.selMove(OB.S.pages.length)"); h.wait_for_timeout(400)
    ok('ページへ移す（新しいページ）', E("OB.S.pages.length")==n0+1 and sorted(E("OB.S.pages.at(-1).filter(Boolean).map(x=>x.id)"))==sorted(ids) and E("FX.CUR")==n0, E("OB.S.pages.at(-1).filter(Boolean).map(x=>x.id)"))
    ok('移したら選ぶのは終わる', not E("FX.SELM"))
    E("document.querySelector('#hist [data-h=u]').click()"); h.wait_for_timeout(300); ok('↶ で戻せる', E("OB.S.pages.length")==n0)
    E("FX.goPage(0)"); E("FX.selStart()"); E("document.querySelector('#selbar [data-sb=all]').click()"); ok('このページを全部選ぶ', E("FX.SEL.length")==E("OB.S.pages[0].filter(x=>x&&x.t!=='s').length"))
    E("FX.selEnd();FX.selStart()")
    E("(()=>{const a=OB.S.pages[0].filter(x=>x&&x.t==='a').slice(0,3);a.forEach(x=>FX.SEL.push(x))})()"); fids=E("FX.SEL.map(x=>x.id)")
    E("FX.selFold()"); h.wait_for_timeout(300); f=E("JSON.stringify(OB.S.pages.flat().find(x=>x&&x.t==='f'&&x.apps.length===3&&x.apps.includes(%r)))"%fids[0])
    ok('選んだ3つをフォルダにする', f and sorted(json.loads(f)['apps'])==sorted(fids), f)
    E("document.querySelector('#hist [data-h=u]').click()"); h.wait_for_timeout(300)
    E("FX.selStart()"); E("FX.SEL.push(OB.S.pages[0].find(x=>x&&x.t==='a'))"); k=E("OB.S.pages.flat().filter(Boolean).length"); E("FX.selRm()"); h.wait_for_timeout(200)
    ok('選んだ物をホームから外す', E("OB.S.pages.flat().filter(Boolean).length")==k-1); E("document.querySelector('#hist [data-h=u]').click()"); h.wait_for_timeout(300)
    E("FX.selStart()"); E("ORBIT_N.back()"); ok('戻る → 選ぶのをやめる（編集は続く）', not E("FX.SELM") and E("OB.EDIT"))
    # ---------- まとめて運ぶ ----------
    E("FX.selStart()"); pg0=E("OB.S.pages[0].map(x=>x?(x.t==='a'?1:2):0)"); A=[i for i,x in enumerate(pg0) if x==1]; empty=[i for i,x in enumerate(pg0) if x==0]
    E("FX.SEL.push(OB.S.pages[0][%d],OB.S.pages[0][%d])"%(A[0],A[1])); E("render()"); h.wait_for_timeout(200); mv=E("FX.SEL.map(x=>uid(x))")
    tgt=empty[0]; drag(cell(A[0]),cell(tgt))
    pos=E("(()=>{const r={};OB.S.pages[0].forEach((x,i)=>{if(x&&x.t!=='s')r[uid(x)]=i});return r})()")
    ok('選んだ2つをまとめて運ぶ → 並んで置かれる', pos.get(mv[0])==tgt and pos.get(mv[1]) is not None and abs(pos[mv[1]]-tgt)<=2, (tgt,pos.get(mv[0]),pos.get(mv[1])))
    h.screenshot(path=O+'E_grp.png'); E("FX.selEnd()"); E("setEdit(false)"); h.wait_for_timeout(350)
    # ---------- 置く先にアイコンがある時 ----------
    E("OB.S.dropMode='swap'"); pg0=E("OB.S.pages[0].map(x=>x?(x.t==='a'?1:2):0)"); A=[i for i,x in enumerate(pg0) if x==1]
    a,bq=E("uid(OB.S.pages[0][%d])"%A[0]),E("uid(OB.S.pages[0][%d])"%A[-1]); drag(cell(A[0]),cell(A[-1]))
    ok('入れ替える：置いた所のアイコンと場所を交換', E("uid(OB.S.pages[0][%d])"%A[-1])==a and E("uid(OB.S.pages[0][%d])"%A[0])==bq, (E("uid(OB.S.pages[0][%d])"%A[-1]),E("uid(OB.S.pages[0][%d])"%A[0])))
    E("OB.S.dropMode='folder'"); pg0=E("OB.S.pages[0].map(x=>x?(x.t==='a'?1:2):0)"); A=[i for i,x in enumerate(pg0) if x==1]
    c2=cell(A[1]); drag(cell(A[0]),[c2[0]+E("FX.G.cw")*.32,c2[1]])
    ok('重ねてフォルダ：マスの端に重ねてもフォルダ', E("OB.S.pages[0][%d]&&OB.S.pages[0][%d].t"%(A[1],A[1]))=='f')
    E("document.querySelector('#hist [data-h=u]').click()"); h.wait_for_timeout(300); E("OB.S.dropMode='push'")
    # ---------- マス目 ----------
    E("OB.S.gridSt='dot';setEdit(true)"); h.wait_for_timeout(300); ok('マス目：点にできる', E("document.querySelector('#gridv').classList.contains('dot')") and E("document.querySelector('#gridv').classList.contains('on')")); E("setEdit(false)"); h.wait_for_timeout(300)
    pg0=E("OB.S.pages[0].map(x=>x?(x.t==='a'?1:2):0)"); A=[i for i,x in enumerate(pg0) if x==1]; a0=cell(A[0])
    h.mouse.move(a0[0],a0[1]); h.mouse.down(); h.wait_for_timeout(500); h.mouse.move(a0[0]+30,a0[1]+30,steps=5); h.wait_for_timeout(100)
    ok('運んでいる間もマス目が出る（編集の外でも）', E("document.querySelector('#gridv').classList.contains('on')") and E("!!DRAG")); h.mouse.up(); h.wait_for_timeout(400); E("menuOff()")
    ok('置いたらマス目は消える', not E("document.querySelector('#gridv').classList.contains('on')")); E("OB.S.gridSt='line'")
    # ---------- ページ ----------
    E("(()=>{if(OB.S.pages.length<2){OB.S.pages.push(cells(1));OB.S.pages[1][0]={t:'a',id:OB.S.pages[0].find(x=>x&&x.t==='a').id,iid:999};save();render()}})()"); h.wait_for_timeout(200)
    n=E("OB.S.pages.length"); before=E("OB.S.pages[1].filter(x=>x&&x.t!=='s').length")
    E("OB.S.pgName={1:'仕事'}"); E("FX.pageDup(1)"); h.wait_for_timeout(300)
    ok('ページを複製（中身もいっしょ）', E("OB.S.pages.length")==n+1 and E("OB.S.pages[2].filter(x=>x&&x.t!=='s').length")==before and E("FX.CUR")==2)
    ok('複製したアイコンは別物（同じアプリを2つ置ける）', E("uid(OB.S.pages[2].find(Boolean))")!=E("uid(OB.S.pages[1].find(Boolean))"))
    ok('名前も「（コピー）」で付く', E("OB.S.pgName[2]")=='仕事（コピー）' and E("OB.S.pgName[1]")=='仕事')
    E("(()=>{const p=OB.S.pages[0],i=p.findIndex(x=>!x);p[i]={t:'w',awid:777,label:'x',w:1,h:1}})()"); m=E("OB.S.pages.length"); E("FX.pageDup(0)"); h.wait_for_timeout(300)
    ok('1ページ目（時計あり）も複製できる・Android のウィジェットは外して知らせる', E("OB.S.pages.length")==m+1 and not E("OB.S.pages[1].some(x=>x&&x.t==='w')") and 'ウィジェット' in E("document.querySelector('#toast')?document.querySelector('#toast').textContent:''"), E("document.querySelector('#toast')?document.querySelector('#toast').textContent:''"))
    ok('名前は後ろにずれる', E("OB.S.pgName[2]")=='仕事' and E("OB.S.pgName[3]")=='仕事（コピー）', E("JSON.stringify(OB.S.pgName)"))
    E("FX.pageMove(2,1)"); ok('ページを入れ替えると名前も一緒', E("OB.S.pgName[3]")=='仕事' and E("OB.S.pgName[2]")=='仕事（コピー）')
    E("FX.pageDel(2)"); ok('ページを消すと名前も詰まる', E("OB.S.pgName[2]")=='仕事' and E("OB.S.pgName[3]") is None, E("JSON.stringify(OB.S.pgName)"))
    # インジケーター
    E("OB.S.dotSt='num';FX.goPage(1)"); h.wait_for_timeout(200); ok('ページの印：数字', E("document.querySelector('#dots').textContent").strip()=='2 / '+str(E("OB.S.pages.length")))
    E("OB.S.dotSt='name';FX.goPage(2)"); h.wait_for_timeout(200); ok('ページの印：名前', '仕事' in E("document.querySelector('#dots').textContent")); h.screenshot(path=O+'E_name.png')
    E("OB.S.dotSt='line';FX.dotsDraw()"); ok('ページの印：線', E("document.querySelector('#dots').classList.contains('ds-line')") and E("document.querySelectorAll('#dots i').length")==E("OB.S.pages.length"))
    E("OB.S.dotPos='top';FX.dotsDraw()"); ok('印を画面の上に', E("document.querySelector('#dots').getBoundingClientRect().top")<60); h.screenshot(path=O+'E_top.png')
    E("OB.S.dotSt='none';FX.dotsDraw()"); ok('印なし', E("getComputedStyle(document.querySelector('#dots')).visibility")=='hidden'); E("OB.S.dotSt='dots';OB.S.dotPos='dock';FX.dotsDraw()")
    # ループ
    last=E("OB.S.pages.length-1"); E("FX.goPage(%d)"%last); h.wait_for_timeout(500); E("OB.S.pgLoop=1")
    y=E("FX.G.top+FX.G.ch*0.2"); h.mouse.move(300,y); h.mouse.down(); h.mouse.move(200,y,steps=5); h.mouse.move(80,y,steps=5); h.mouse.up(); h.wait_for_timeout(700)
    ok('ループ：最後のページから左へ払う → 1ページ目', E("FX.CUR")==0, E("FX.CUR"))
    h.mouse.move(80,y); h.mouse.down(); h.mouse.move(200,y,steps=5); h.mouse.move(320,y,steps=5); h.mouse.up(); h.wait_for_timeout(700)
    ok('ループ：1ページ目から右へ払う → 最後のページ', E("FX.CUR")==last, E("FX.CUR"))
    E("OB.S.pgLoop=0;FX.goPage(%d)"%last); h.wait_for_timeout(300); E("FX.goPage(%d)"%(last+1)); ok('ループを切ると最後で止まる', E("FX.CUR")==last)
    # 設定画面
    E("settings()"); h.wait_for_timeout(500); ok('設定（0.29：編集の板の目次が半分まで）', E("OB.EDIT") and E("FX.CXH.sh.open") and E("FX.CXH.sh.det")=='half' and X.sel(E)==None)
    X.tgo(E,'page'); h.wait_for_timeout(500)
    ok('設定：ページごとに「名前」「複製」', E("document.querySelectorAll('.cx-onhome .cx-pg:last-child [data-pga^=name]').length")==E("OB.S.pages.length") and E("document.querySelectorAll('.cx-onhome .cx-pg:last-child [data-pga^=dup]').length")==E("OB.S.pages.length"))
    ok('設定：名前が見える', '仕事' in E("document.querySelector('.cx-onhome .cx-pg:last-child').textContent"))
    X.sw(E,'pgLoop'); h.wait_for_timeout(150); ok('設定：ループ', E("OB.S.pgLoop")==1)
    X.seg(E,'dotSt','num'); h.wait_for_timeout(150); ok('設定：印の形がすぐ変わる', E("document.querySelector('#dots').classList.contains('ds-num')"))
    E("FX.CXH.back()"); h.wait_for_timeout(350); X.tgo(E,'layout'); h.wait_for_timeout(500); X.seg(E,'dropMode','push'); h.wait_for_timeout(150); m1=E("OB.S.dropMode"); X.seg(E,'dropMode','swap'); h.wait_for_timeout(150); ok('設定：置く先にアイコンがある時を選ぶ', m1=='push' and E("OB.S.dropMode")=='swap')
    h.screenshot(path=O+'E_set.png'); E("document.querySelector('#cxtop [data-cxt=done]').click()"); h.wait_for_timeout(300)
    ok('エラーなし', not errs, errs[:3])
    b.close()
print(sum(R),'/',len(R))
