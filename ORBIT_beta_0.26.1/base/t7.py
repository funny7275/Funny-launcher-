import os as _os;_B=_os.path.dirname(_os.path.abspath(__file__))
from playwright.sync_api import sync_playwright
import sys as _s;_s.path.insert(0,_B);import tcx as X
import json
O=_B+'/out/'; R=[]
def ok(n,c,i=''): R.append(bool(c)); print(('OK ' if c else 'NG ')+n+' '+str(i)[:200])
MK="""(async(col)=>{const c=document.createElement('canvas');c.width=600;c.height=900;const g=c.getContext('2d');g.fillStyle=col;g.fillRect(0,0,600,900);const b=await new Promise(r=>c.toBlob(r,'image/png'));return (await FX.wpFromBlob(b)).id})"""
with sync_playwright() as p:
    b=p.chromium.launch(); ctx=b.new_context(viewport={'width':390,'height':844},has_touch=True,device_scale_factor=2); pg=ctx.new_page(); errs=[]
    pg.on('pageerror',lambda e: errs.append(str(e.stack or e)[:300]))
    # 0.7.0 の保存データを引き継げるか
    old={"cols":4,"rows":6,"isz":58,"labels":1,"badge":1,"clock":1,"down":"shade","lock":0,"fid":1,"pages":[[None]*8+[{"t":"a","id":"LINE"},{"t":"a","id":"YouTube"}]+[None]*6],"dock":[{"t":"a","id":"電話"}],"world":"deep","scenes":[],"found":{"shower":5},"wps":[],"wp":None}
    pg.add_init_script("if(!window.name){window.name='seeded';localStorage.setItem('ob:s',%r)}"%json.dumps(old))
    pg.goto('file://'+_B+'/dist/orbit.html'); pg.wait_for_timeout(900); E=pg.evaluate
    ok('0.7.0 の保存データをそのまま読める（配置・世界・見つけた物が残る）', E("OB.S.pages[0][8].id")=='LINE' and E("OB.S.world")=='deep' and E("OB.S.found.shower")==5 and E("OB.S.dockN")==5 and E("OB.S.ver")==8 and not errs, errs)
    lay=lambda: E("JSON.stringify([OB.S.pages,OB.S.dock])")
    # 取り消し・やり直し
    a0=lay(); r=E("(()=>{const r=OB.ELS.get('a:LINE').getBoundingClientRect();return [r.left+r.width/2,r.top+30]})()")
    def drag(fr,to):
        pg.mouse.move(*fr); pg.mouse.down(); pg.wait_for_timeout(450)
        for i in range(1,11): pg.mouse.move(fr[0]+(to[0]-fr[0])*i/10,fr[1]+(to[1]-fr[1])*i/10); pg.wait_for_timeout(25)
        pg.wait_for_timeout(250); pg.mouse.up(); pg.wait_for_timeout(600)
    drag(r,[r[0]+185,r[1]+117]); a1=lay(); r2=E("(()=>{const r=OB.ELS.get('a:YouTube').getBoundingClientRect();return [r.left+r.width/2,r.top+30]})()"); drag(r2,[r2[0]+92,r2[1]-117]); a2=lay()
    ok('2回動かす → 履歴が2つ', a0!=a1 and a1!=a2 and E("FX.HIST")==2, E("FX.HIST"))
    E("document.querySelector('#hist [data-h=u]').click()"); ok('元に戻す ×1', lay()==a1); E("document.querySelector('#hist [data-h=u]').click()"); ok('元に戻す ×2 → 最初の配置', lay()==a0)
    E("document.querySelector('#hist [data-h=r]').click()"); ok('やり直す', lay()==a1 and E("FX.REDO")==1); pg.screenshot(path=O+'h_hist.png')
    # マス目・微調整・名前
    e=E("(()=>{const p=OB.S.pages[0],i=p.indexOf(null),c=i%4,r=Math.floor(i/4)+2;return [10+(c+.5)*92.5,10+(r+.5)*117.3]})()"); pg.mouse.move(*e); pg.mouse.down(); pg.wait_for_timeout(700); pg.mouse.up(); pg.wait_for_timeout(400)
    ok('編集中はマス目が見える・取り消しが上に出る（0.29：上の帯）', E("document.querySelector('#gridv').classList.contains('on')") and E("document.querySelector('#cxtop').classList.contains('on')") and E("!document.querySelector('#cxtop [data-cxt=undo]').disabled")); pg.screenshot(path=O+'h_grid.png')
    E("document.querySelector('#cxtop [data-cxt=done]').click()"); pg.wait_for_timeout(400); ok('編集を出るとマス目は消える', not E("document.querySelector('#gridv').classList.contains('on')"))
    it="OB.S.pages[0].find(x=>x&&x.id==='YouTube')"
    E("FX.nudge(%s)"%it); [E("document.querySelector('#nudge [data-n=\"1,0\"]').click()") for _ in range(3)]; E("document.querySelector('#nudge [data-n=\"0,-1\"]').click()"); ok('位置の微調整：4px ずつ動く', E(it+".ox")==12 and E(it+".oy")==-4 and E("OB.ELS.get('a:YouTube').style.translate")=='12px -4px'); pg.screenshot(path=O+'h_nudge.png'); E("document.querySelector('#nudge [data-n=ok]').click()")
    pg.mouse.move(*E("(()=>{const r=OB.ELS.get('a:YouTube').getBoundingClientRect();return [r.left+r.width/2,r.top+30]})()")); pg.mouse.down(); pg.wait_for_timeout(450); pg.mouse.up(); pg.wait_for_timeout(200); mt=E("document.querySelector('#menu').textContent"); ok('長押しの一覧に「名前を変える」「位置を微調整」', '名前を変える' in mt and '位置を微調整' in mt, mt)
    E("[...document.querySelectorAll('#menu button')].find(b=>b.textContent.includes('名前を変える')).click()"); pg.wait_for_timeout(200); E("document.querySelector('#ask input').value='動画'"); E("document.querySelector('#ask [data-a=ok]').click()"); pg.wait_for_timeout(300); ok('名前を変える → ホームの表示だけ変わる', E("OB.ELS.get('a:YouTube').querySelector('em').textContent")=='動画' and E(it+".nm")=='動画')
    # フォルダ
    E("OB.S.pages[0][0]={t:'f',fid:99,name:'あそび',apps:['カメラ','時計']};OB.render&&0"); E("FX.applyFeel();document.querySelector('#hist [data-h=u]')&&0"); E("FX.pageAdd();FX.pageDel(1)"); pg.wait_for_timeout(300)
    f=E("(()=>{const n=OB.ELS.get('f:99');if(!n)return null;const r=n.getBoundingClientRect();return [r.left+r.width/2,r.top+30]})()"); ok('フォルダが描かれる', f is not None)
    pg.mouse.move(*f); pg.mouse.down(); pg.wait_for_timeout(450); pg.mouse.up(); pg.wait_for_timeout(200); E("[...document.querySelectorAll('#menu button')].find(b=>b.textContent.includes('色を変える')).click()"); pg.wait_for_timeout(300); print(E("JSON.stringify(OB.S.pages[0][0])"),E("document.querySelector('#menu').textContent")); ok('フォルダの色を変える', E("OB.S.pages[0][0].hue")==210 and E("OB.ELS.get('f:99').querySelector('.ic').style.background")!='')
    pg.mouse.click(*f); pg.wait_for_timeout(700); ok('フォルダを押す → アイコンの場所から開く', E("getComputedStyle(document.querySelector('#fold')).display")=='block'); pg.screenshot(path=O+'h_fold.png'); E("document.querySelector('#fold').click()"); pg.wait_for_timeout(300)
    # ドック
    E("FX.dockAdd(FX.BY['マップ'])"); ok('一覧からドックに追加', E("OB.S.dock.some(x=>x.id==='マップ')")); n=E("OB.S.dock.length");print("NNN",n,E("JSON.stringify(OB.S.dock)"))
    E("OB.S.dockN=%d"%n); E("FX.dockAdd(FX.BY['時計'])"); ok('数の上限を守る', E("OB.S.dock.length")==n)
    E("menuOff()"); pg.wait_for_timeout(200)
    for _ in range(3):
        if E("getComputedStyle(document.querySelector('#fold')).display")!='none': E("ORBIT_N.back()"); pg.wait_for_timeout(500)
    ok('0.29：フォルダとメニューを閉じてから', E("getComputedStyle(document.querySelector('#fold')).display")=='none')
    e=E("(()=>{const p=OB.S.pages[0],i=p.indexOf(null),c=i%4,r=Math.floor(i/4)+2;return [10+(c+.5)*92.5,10+(r+.5)*117.3]})()"); pg.mouse.move(*e); pg.mouse.down(); pg.wait_for_timeout(700); pg.mouse.up(); pg.wait_for_timeout(400); ok('0.29：空いた所を長押し → 編集の板', E("OB.EDIT") and E("FX.CXH.sh.open")); PG="document.querySelector('.cx-onhome .cx-pg:last-child').textContent"
    X.tgo(E,'dock'); pg.wait_for_timeout(450); t=E(PG); E("FX.CXH.back()"); pg.wait_for_timeout(350); X.tgo(E,'layout'); pg.wait_for_timeout(450); X.more(E); pg.wait_for_timeout(300); t+=E(PG); E("FX.CXH.back()"); pg.wait_for_timeout(350); X.tgo(E,'backup'); pg.wait_for_timeout(450); t+=E(PG)
    ok('ホームの設定（0.29：ドック・配置・控え）：ドック・余白・マス目・手動の控え', all(k in t for k in ['置ける数','ドックを出す','左右の余白','編集中にマス目','控えを取る']), t[:200])
    E("FX.CXH.back()"); pg.wait_for_timeout(350); X.tgo(E,'dock'); pg.wait_for_timeout(450)
    ch0=E("FX.G.ch"); X.sw(E,'dockOn'); pg.wait_for_timeout(300); ok('ドックを隠す → その分ホームが広がる', E("FX.G.ch")>ch0 and E("document.querySelector('#dockbg').style.opacity")=='0', '%.1f→%.1f'%(ch0,E("FX.G.ch")))
    X.sw(E,'dockOn'); pg.wait_for_timeout(300); ok('0.29：もう一度押すとドックが戻る', E("OB.S.dockOn")==1); E("FX.CXH.back()"); pg.wait_for_timeout(350); X.tgo(E,'layout'); pg.wait_for_timeout(450); X.seg(E,'padX',30); pg.wait_for_timeout(200); ok('左右の余白を変える', E("FX.G.padX")==30); X.seg(E,'padX',10); pg.wait_for_timeout(200)
    E("FX.CXH.back()"); pg.wait_for_timeout(350); X.tgo(E,'backup'); pg.wait_for_timeout(450)
    # 控え
    E("document.querySelector('.cx-onhome .cx-pg:last-child [data-bk=add]').click()"); pg.wait_for_timeout(200); ok('手動の控えを取る', E("FX.bk2().length")==1)
    keep=lay(); E("OB.S.pages[0]=OB.S.pages[0].map(()=>null);OB.S.world='night'"); E("document.querySelector('.cx-onhome .cx-pg:last-child [data-bk=\"go:0\"]').click()"); pg.wait_for_timeout(300); E("document.querySelector('#cxdlg [data-dl=\"0\"]').click()"); pg.wait_for_timeout(500); ok('控えから戻す（戻す前の状態も自動で控える）', lay()==keep and E("OB.S.world")=='deep' and E("FX.bk2().length")==2 and E("FX.bk2()[0].n")=='戻す前のホーム')
    bad=E("FX.restoreFrom(JSON.stringify({orbit:'base',s:{pages:[[{t:'a',id:'無いアプリ'}]],dock:'x'}}))"); ok('壊れた控えを読ませても、いまのホームは無事', bad==False and lay()==keep, bad)
    # 一覧
    E("OB.S.favs=['カメラ'];OB.S.dview='list'"); pg.mouse.move(200,400); pg.mouse.down()
    for i in range(8): pg.mouse.move(200,400-i*40); pg.wait_for_timeout(12)
    pg.mouse.up(); pg.wait_for_timeout(600); E("document.querySelector('#q input').dispatchEvent(new Event('input'))"); pg.wait_for_timeout(1700);ok('一覧：お気に入りが先頭・リスト表示', 'お気に入り' in E("document.querySelector('#dg').textContent")[:8] and E("document.querySelector('#dg').classList.contains('list')")); pg.screenshot(path=O+'h_list.png'); E("OB.S.dview='grid'")
    pg.mouse.move(200,180); pg.mouse.down()
    for i in range(8): pg.mouse.move(200,180+i*40); pg.wait_for_timeout(12)
    pg.mouse.up(); pg.wait_for_timeout(600)
    # ページごとの壁紙
    A=E(MK+"('#b03030')"); pg.wait_for_timeout(400); E("FX.pageAdd()"); pg.wait_for_timeout(500); cur=E("FX.CUR"); E("OB.S.pwp[%d]=OB.S.wp"%cur); B=E(MK+"('#3050b0')"); pg.wait_for_timeout(600)
    img=lambda: E("document.querySelector('#wp>div').style.backgroundImage"); E("FX.goPage(%d)"%cur); pg.wait_for_timeout(600); la=img(); E("FX.goPage(0)"); pg.wait_for_timeout(600); lb=img()
    print('DBG',cur,E("JSON.stringify([OB.S.pwp,OB.S.wp,OB.S.pages.length,OB.S.wps.map(w=>w.id)])"),A,B); ok('ページごとの壁紙：そのページだけ別の絵', E("OB.S.pwp[%d]"%cur)==A and E("OB.S.wp")==B and la!=lb, [len(la),len(lb)]); E("FX.pageDel(%d)"%cur); ok('そのページを消すと指定も消える', E("Object.keys(OB.S.pwp).length")==0)
    print('LS',E("(()=>{const v=localStorage.getItem('ob:s');let e='';try{localStorage.setItem('ob:s',JSON.stringify(OB.S))}catch(x){e=String(x)}return [v?v.length:null,v?v.includes('動画'):null,e,Object.keys(localStorage).map(k=>k+':'+localStorage.getItem(k).length).join(' ')]})()")); pre=E("JSON.stringify([%s,OB.S.pages[0][0],OB.S.dockN])"%it); pg.wait_for_timeout(400); pg.reload(); pg.wait_for_timeout(1000); E=pg.evaluate; print('PRE',pre,'POST',E("JSON.stringify([%s,OB.S.pages[0][0],OB.S.dockN])"%it)); ok('再読み込み：名前・微調整・フォルダの色・ドックの数が残る', E(it+".nm")=='動画' and E(it+".ox")==12 and E("OB.S.pages[0][0].hue")==210 and E("OB.S.dockN")==n)
    ok('エラーなし', not errs, errs); b.close()
print('RESULT',sum(R),'/',len(R))
