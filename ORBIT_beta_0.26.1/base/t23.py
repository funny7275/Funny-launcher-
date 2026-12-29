import os as _os;_B=_os.path.dirname(_os.path.abspath(__file__))
from playwright.sync_api import sync_playwright
import sys as _s;_s.path.insert(0,_B);import tcx as X
import json
O=_B+'/out/'; R=[]
def ok(n,c,i=''): R.append(bool(c)); print(('OK ' if c else 'NG ')+n+' '+str(i)[:240])
with sync_playwright() as p:
    b=p.chromium.launch(); ctx=b.new_context(viewport={'width':390,'height':844},device_scale_factor=2)
    ctx.add_init_script("try{localStorage.setItem('ob:obv','9')}catch(_){}")
    h=ctx.new_page(); errs=[]; h.on('pageerror',lambda e: errs.append(str(e.stack or e)[:400])); h.goto('http://127.0.0.1:8765/orbit.html'); h.wait_for_timeout(1200); E=h.evaluate
    E("document.querySelector('#onb')&&(document.querySelector('#onb').style.display='none')")
    W=390; Hh=844
    ok('ジェスチャーの初期は今まで通り（ふつう）', E("FX.gsPre()")=='std' and E("OB.S.gs.lp")==380)
    def ctr(k): return E("(()=>{const r=OB.ELS.get(%r).querySelector('.ic').getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]})()"%k)
    menuOn="getComputedStyle(document.querySelector('#menu')).display!=='none'"
    # 長押しの時間
    E("OB.S.gs.lp=700"); c=ctr('a:YouTube'); h.mouse.move(*c); h.mouse.down(); h.wait_for_timeout(480); a=E(menuOn); h.wait_for_timeout(330); bb=E(menuOn); h.mouse.up(); E("menuOff()"); h.wait_for_timeout(200)
    ok('アイコンの長押し 700ms：0.48秒ではまだ出ない・0.8秒で出る', not a and bb, (a,bb))
    E("OB.S.gs.lp=250"); h.mouse.move(*c); h.mouse.down(); h.wait_for_timeout(320); a=E(menuOn); h.mouse.up(); E("menuOff()"); h.wait_for_timeout(200)
    ok('アイコンの長押し 250ms：0.32秒で出る', a); E("OB.S.gs.lp=380")
    # 2回押す
    ey=E("FX.G.top+FX.G.ch*1.4")
    E("OB.S.dtap='apps';OB.S.gs.dbl=200"); h.mouse.click(200,ey); h.wait_for_timeout(260); h.mouse.click(200,ey); h.wait_for_timeout(450)
    ok('2回押す間隔 200ms：0.26秒あけると「2回」にならない', E("OB.DY.t")!=0, E("OB.DY.t"))
    E("OB.S.gs.dbl=420"); h.wait_for_timeout(500); h.mouse.click(200,ey); h.wait_for_timeout(260); h.mouse.click(200,ey); h.wait_for_timeout(500)
    ok('2回押す間隔 420ms：0.26秒あけても「2回」で一覧が開く', E("OB.DY.t")==0, E("OB.DY.t")); E("drawer(false)"); h.wait_for_timeout(500); E("OB.S.dtap='none'")
    # ページをめくる距離
    E("(()=>{if(OB.S.pages.length<2){OB.S.pages.push(cells(1));OB.S.pages[1][0]={t:'a',id:'LINE',iid:55};save();render()}})()"); E("FX.goPage(0)"); h.wait_for_timeout(400)
    def swipe(x0,y0,x1,y1,steps=25,wait=14):
        h.mouse.move(x0,y0); h.mouse.down()
        for i in range(1,steps+1): h.mouse.move(x0+(x1-x0)*i/steps,y0+(y1-y0)*i/steps); h.wait_for_timeout(wait)
        h.wait_for_timeout(120); h.mouse.up(); h.wait_for_timeout(600)
    E("OB.S.gs.pgD=40;OB.S.gs.pgV=100"); swipe(300,ey,180,ey,30,20); ok('めくる距離 40%：ゆっくり 30% 払ってもめくれない', E("FX.CUR")==0, E("FX.CUR"))
    E("OB.S.gs.pgD=15"); swipe(300,ey,180,ey,30,20); ok('めくる距離 15%：同じ払い方でめくれる', E("FX.CUR")==1, E("FX.CUR")); E("FX.goPage(0)"); h.wait_for_timeout(500)
    # 角度
    E("OB.S.gs.pgD=22;OB.S.gs.pgV=45;OB.S.gs.ang=25"); swipe(300,ey+100,140,ey+20,20,14); r1=E("FX.CUR"); E("drawer(false)"); h.wait_for_timeout(500); E("FX.goPage(0)"); h.wait_for_timeout(400)
    E("OB.S.gs.ang=60"); swipe(300,ey+100,140,ey+20,20,14); r2=E("FX.CUR"); E("drawer(false)"); h.wait_for_timeout(400)
    ok('横と判断する角度：25°だと斜め27°は横にならない・60°なら横でめくれる', r1==0 and r2==1, (r1,r2)); E("FX.goPage(0)"); h.wait_for_timeout(400); E("OB.S.gs.ang=45")
    # 下へ払う距離
    E("OB.S.down='apps';OB.S.gs.dnD=150"); swipe(200,ey,200,ey+100,20,14); a=E("OB.DY.t"); E("OB.S.gs.dnD=60"); swipe(200,ey,200,ey+100,20,14); bb=E("OB.DY.t")
    ok('下へ払う距離 150px では 100px で何も起きない・60px なら起きる', a!=0 and bb==0, (a,bb)); E("drawer(false)"); h.wait_for_timeout(500); E("OB.S.down='notifs'")
    # 試す画面
    E("settings()"); h.wait_for_timeout(500); X.tgo(E,'gesture'); h.wait_for_timeout(450)
    ok('ホームの設定（0.29：ジェスチャー）に「ジェスチャーの感じ」', '感じを試して調整する' in E("document.querySelector('.cx-onhome .cx-pg:last-child').textContent"))
    X.act(E,'感じを試して調整する'); h.wait_for_timeout(700); ok('試す画面が開く', E("!!document.querySelector('#gts')") and not E("FX.CXH.sh.open"))
    pr=E("(()=>{const r=document.querySelector('#gts .gtp').getBoundingClientRect();return [r.left,r.top,r.width,r.height]})()"); px,py=pr[0]+pr[2]*.2,pr[1]+pr[3]*.3
    res=lambda: E("document.querySelector('#gts .gtr b').textContent")
    h.mouse.click(px,py); h.wait_for_timeout(100); ok('試す：押す', res()=='押す', res())
    h.wait_for_timeout(500); h.mouse.click(px,py); h.wait_for_timeout(120); h.mouse.click(px,py); h.wait_for_timeout(100); ok('試す：2回押す（何が起きるかも出る）', res().startswith('2回押す'), res())
    h.wait_for_timeout(500); h.mouse.click(px,py); h.wait_for_timeout(600); h.mouse.click(px,py); h.wait_for_timeout(100); ok('試す：遅い2回は「少し遅い」と間隔が出る', '少し遅い' in E("document.querySelector('#gts .gtr small').textContent"), E("document.querySelector('#gts .gtr small').textContent"))
    ic=E("(()=>{const r=document.querySelector('#gts .gti').getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]})()"); h.mouse.move(*ic); h.mouse.down(); h.wait_for_timeout(450); ok('試す：アイコンの長押し', res()=='アイコンの長押し', res()); h.mouse.up(); h.wait_for_timeout(100)
    h.mouse.move(pr[0]+10,py); h.mouse.down(); h.wait_for_timeout(600); ok('試す：空いた所の長押し → 編集', res()=='空いた所の長押し'); h.mouse.up()
    swipe(pr[0]+pr[2]*.9,py+40,pr[0]+pr[2]*.1,py+40,16,10); ok('試す：横へ払う → ページをめくる', 'ページをめくる' in res(), res())
    swipe(pr[0]+pr[2]*.6,py+40,pr[0]+pr[2]*.5,py+40,20,30); ok('試す：短くゆっくりは「足りない」とあと何px', '足りない' in res() and 'px' in E("document.querySelector('#gts .gtr small').textContent"), res())
    swipe(pr[0]+pr[2]*.5,pr[1]+pr[3]*.95,pr[0]+pr[2]*.5,pr[1]+pr[3]*.05,12,10); ok('試す：上へ払う → アプリ一覧', 'アプリ一覧' in res(), res())
    h.screenshot(path=O+'G_test.png')
    E("document.querySelector('#gts [data-gp=soft]').click()"); ok('「敏感」にする', E("OB.S.gs.lp")==300 and E("FX.gsPre()")=='soft')
    E("(()=>{const r=document.querySelector('#gts input[data-gk=lp]');r.value=460;r.dispatchEvent(new Event('input',{bubbles:true}))})()"); ok('スライダーで変える → 「自分で」', E("OB.S.gs.lp")==460 and E("document.querySelector('#gts .gtpre [disabled]').classList.contains('on')"))
    E("document.querySelector('#gts [data-gp=std]').click()"); E("ORBIT_N.back()"); ok('戻るで閉じる', not E("!!document.querySelector('#gts')"))
    # ---------- ドック ----------
    E("OB.S.dockH=104;OB.S.dockB=40;OB.S.dockM=28;save();geo();render(true)"); h.wait_for_timeout(200)
    r=E("(()=>{const r=document.querySelector('#dockbg').getBoundingClientRect();return [r.left,r.top,r.height,innerWidth-r.right]})()")
    ok('ドックの高さ・下からの位置・横の余白', abs(r[2]-104)<1 and abs(r[1]-(Hh-40-104))<1 and abs(r[0]-28)<1 and abs(r[3]-28)<1, r)
    y=E("(()=>{const n=OB.ELS.get(uid(OB.S.dock[0])).querySelector('.ic').getBoundingClientRect();return n.top+n.height/2})()"); ok('ドックのアイコンも板の真ん中', abs(y-(r[1]+52))<6, (y,r[1]+52))
    h.screenshot(path=O+'G_dock.png')
    E("OB.S.dockH=86;OB.S.dockB=18;OB.S.dockM=10;OB.S.dockN=4;OB.S.dockPg=2;(()=>{const ids=APPS.map(a=>a.id).filter(id=>!OB.S.dock.some(x=>x.id===id));while(OB.S.dock.length<6)OB.S.dock.push({t:'a',id:ids.shift(),iid:900+OB.S.dock.length})})();save();geo();render(true)"); h.wait_for_timeout(300)
    xs=E("OB.S.dock.map(x=>OB.ELS.get(uid(x)).getBoundingClientRect().left)")
    ok('ドック2ページ：5つ目からは2ページ目（右の外）', all(x<W for x in xs[:4]) and all(x>=W for x in xs[4:]), [round(x) for x in xs])
    ok('ドックのページの印', E("document.querySelectorAll('#dkd i').length")==2 and E("getComputedStyle(document.querySelector('#dkd')).display")!='none')
    dy=E("FX.G.dockY+FX.G.dockH/2"); cur=E("FX.CUR"); swipe(320,dy,120,dy,14,12)
    xs=E("OB.S.dock.map(x=>OB.ELS.get(uid(x)).getBoundingClientRect().left)")
    ok('ドックの上で横に払う → ドックの2ページ目', E("FX.DOCKP")==1 and all(0<=x<W for x in xs[4:]) and all(x<0 for x in xs[:4]), [round(x) for x in xs])
    ok('ホームのページはそのまま', E("FX.CUR")==cur); h.screenshot(path=O+'G_dock2.png')
    ok('2ページ目の印', E("document.querySelectorAll('#dkd i')[1].classList.contains('on')"))
    # 2ページ目に運んで入れる
    A=E("OB.S.pages[0].findIndex(x=>x&&x.t==='a')"); src=E("(()=>{const n=OB.ELS.get(uid(OB.S.pages[0][%d])).querySelector('.ic').getBoundingClientRect();return [n.left+n.width/2,n.top+n.height/2]})()"%A); mid=E("uid(OB.S.pages[0][%d])"%A)
    h.mouse.move(*src); h.mouse.down(); h.wait_for_timeout(500); h.mouse.move(src[0]+10,src[1]+10,steps=3); h.mouse.move(200,dy,steps=10); h.wait_for_timeout(400); h.mouse.move(201,dy); h.wait_for_timeout(150); h.mouse.up(); h.wait_for_timeout(500); E("menuOff()")
    k=E("OB.S.dock.map(x=>uid(x)).indexOf(%r)"%mid); ok('ドックの2ページ目に運んで入れる', k>=4, (k,E("OB.S.dock.length")))
    swipe(80,dy,300,dy,14,12); ok('右へ払うと1ページ目に戻る', E("FX.DOCKP")==0)
    E("FX.dockAdd?0:0"); n=E("OB.S.dock.length"); E("dockAdd(APPS.find(a=>!OB.S.dock.some(x=>x.id===a.id)))"); ok('ドックに置ける数はページ数ぶん（4×2）', E("OB.S.dock.length")==min(n+1,8))
    E("settings()"); h.wait_for_timeout(500); X.tgo(E,'dock'); h.wait_for_timeout(450)
    ok('ホームの設定（0.29：ドック）にドックの高さ・位置・余白・ページ', X.keys_in(E,'dock',['dockH','dockB','dockM','dockPg']) and all(E("!!document.querySelector('.cx-onhome .cx-pg:last-child [data-seg=%s]')"%k) or X.more(E) and E("!!document.querySelector('.cx-onhome .cx-pg:last-child [data-seg=%s]')"%k) for k in ['dockH','dockB','dockM','dockPg']))
    X.seg(E,'dockPg',1); h.wait_for_timeout(200); ok('置いている数より少なくはできない', E("OB.S.dockPg")==2)
    E("document.querySelector('#cxtop [data-cxt=done]').click()"); h.wait_for_timeout(300)
    ok('エラーなし', not errs, errs[:3])
    b.close()
print(sum(R),'/',len(R))
