import os as _os;_B=_os.path.dirname(_os.path.abspath(__file__))
from playwright.sync_api import sync_playwright
O=_B+'/out/'; R=[]
def ok(n,c,i=''): R.append(bool(c)); print(('OK ' if c else 'NG ')+n+' '+str(i)[:200])
MK="""(async(col,w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');const G=g.createLinearGradient(0,0,w,h);G.addColorStop(0,col[0]);G.addColorStop(1,col[1]);g.fillStyle=G;g.fillRect(0,0,w,h);g.fillStyle=col[2];g.beginPath();g.arc(w*.6,h*.4,w*.2,0,7);g.fill();const b=await new Promise(r=>c.toBlob(r,'image/png'));const e=await FX.wpFromBlob(b);return e})"""
with sync_playwright() as p:
    b=p.chromium.launch(); ctx=b.new_context(viewport={'width':390,'height':844},has_touch=True,device_scale_factor=2); pg=ctx.new_page(); errs=[]
    pg.on('pageerror',lambda e: errs.append(str(e.stack or e)[:300])); pg.goto('file://'+_B+'/dist/orbit.html'); pg.wait_for_timeout(900); E=pg.evaluate
    ok('試験中は案内を出さない（自動操作の時だけ）', not E("!!document.querySelector('#onb')"))
    e1=E(MK+"(['#ff8a3c','#ff4f6a','#ffd27a'],2400,3200)"); pg.wait_for_timeout(700)
    ok('画像を壁紙にする：縮めて端末内に保存', E("OB.S.wp")==e1['id'] and E("getComputedStyle(document.querySelector('#wp')).display")=='block' and 'data:image/jpeg' in E("document.querySelector('#wp>div').style.backgroundImage"), '%.2f hue=%s'%(e1['lum'],e1['hue']))
    ok('保存した絵は長辺1600まで', E("(async()=>{const u=await FX.IDB.get(OB.S.wp);const im=new Image();im.src=u;await im.decode();return Math.max(im.width,im.height)})()")==1600)
    ok('色を壁紙から拾う（橙〜赤）', e1['hue'] is not None and (e1['hue']<50 or e1['hue']>330) and E("OB.S.feel.hue")==e1['hue'], e1['hue'])
    pg.screenshot(path=O+'g_wp1.png')
    ok('自分の壁紙の時は、世界の物を描かない（実機で出た不具合）', E("FX.FXE.kind")=='' and E("document.querySelector('#tod').style.background") in ('none','none 0% 0% / auto repeat scroll padding-box border-box rgba(0, 0, 0, 0)'), E("FX.FXE.kind"))
    E("OB.S.world='night';FX.FXE.sync()"); E("FX.emptyTap({clientX:%f,clientY:%f,timeStamp:performance.now()+5000})"%(.66*390,.205*844)); pg.wait_for_timeout(150); ok('星座の場所を押しても反応しない', '座' not in E("FX.FXE.lbl.join()"), E("FX.FXE.lbl.join()"))
    E("OB.S.wpWorld=1;FX.FXE.sync()"); ok('0.30：遊びの演出が切なら「重ねる」でも出ない', E("FX.FXE.kind")!='night'); E("OB.S.ft.play=1;FX.FXE.sync()"); ok('「重ねる」を入れた時だけ世界が出る', E("FX.FXE.kind")=='night'); E("OB.S.wpWorld=0;FX.FXE.sync()")
    e2=E(MK+"(['#f4f6f2','#dfe8e0','#ffffff'],1200,2000)"); pg.wait_for_timeout(600); ok('明るい壁紙 → 字が濃くなる', E("document.querySelector('#app').classList.contains('lt')"), e2['lum']); pg.screenshot(path=O+'g_wp2.png')
    E("OB.S.wpDim=60;FX.changed('wpDim')"); ok('暗くすると白い字に戻る', not E("document.querySelector('#app').classList.contains('lt')")); E("OB.S.wpDim=10;FX.changed('wpDim')")
    E("OB.S.wpBlur=12;OB.S.wpz=150;OB.S.wpx=10;FX.changed('wpz')"); st=E("document.querySelector('#wp>div').style.cssText"); ok('拡大・位置・ぼかしが効く', 'scale(1.5)' in st and 'blur(12px)' in st, st[:120])
    E("FX.wpUse(%r)"%e1['id']); pg.wait_for_timeout(500); ok('壁紙ごとに調整を覚えている', E("OB.S.wpBlur")==0 and E("OB.S.wpz")==100); E("FX.wpUse(%r)"%e2['id']); ok('戻すと その壁紙の調整に戻る', E("OB.S.wpBlur")==12 and E("OB.S.wpz")==150)
    pg.mouse.move(200,330); pg.mouse.down(); pg.wait_for_timeout(700); pg.mouse.up(); pg.wait_for_timeout(300); E("FE.panel('bg')"); pg.wait_for_timeout(500); ok('背景の板：壁紙の一覧と調整が出る', E("document.querySelectorAll('#panel .wps [data-wpuse]').length")==3 and E("!!document.querySelector('#panel [data-k=wpBlur]')")); pg.screenshot(path=O+'g_panel.png')
    E("document.querySelector('#panel [data-wpfav]').click()"); ok('お気に入り', E("OB.S.wps.find(w=>w.id===OB.S.wp).fav")==1)
    E("document.querySelector('#panel .wps [data-wpuse=\"\"]').click()"); pg.wait_for_timeout(300); ok('「なし」→ 世界の背景に戻る', E("FX.FXE.kind")!='' and E("OB.S.wp")==None and E("getComputedStyle(document.querySelector('#wp')).display")=='none')
    E("FX.wpDel(%r)"%e1['id']); ok('消す → 端末内からも消える', E("OB.S.wps.length")==1 and E("(async()=>await FX.IDB.get(%r))()"%e1['id'])==None)
    E("FX.wpUse(%r)"%e2['id']); pg.reload(); pg.wait_for_timeout(1200); E=pg.evaluate; ok('再読み込みしても壁紙が残る', E("OB.S.wp")==e2['id'] and 'data:image' in E("document.querySelector('#wp>div').style.backgroundImage")); E("FX.wpUse('')")
    # ページ
    n=E("OB.S.pages.length"); E("FX.pageAdd();FX.pageAdd()"); ok('ページを足す', E("OB.S.pages.length")==n+2)
    E("OB.S.pages[%d][0]={t:'a',id:'YouTube2'};OB.S.pages[%d][0]=null"%(n,n)); E("OB.S.pages[%d][3]=OB.S.pages[0].find(Boolean)"%(n+1)); E("FX.pageMove(%d,-1)"%(n+1)); ok('ページを入れ替える', E("OB.S.pages[%d].some(Boolean)"%n) and not E("OB.S.pages[%d].some(Boolean)"%(n+1)))
    ok('1ページ目は動かせない・消せない', E("FX.pageMove(0,1)")==False and E("FX.pageDel(0)")==False and E("FX.pageMove(1,-1)")==False)
    E("FX.pageDel(%d)"%(n+1)); ok('ページを消す → 元に戻せる', E("OB.S.pages.length")==n+1 and E("document.querySelector('#hist').classList.contains('on')"))
    E("document.querySelector('#cxtop [data-cxt=done]')&&document.querySelector('#cxtop [data-cxt=done]').click()"); pg.wait_for_timeout(300)
    # 案内
    E("FX.onboard(true)"); pg.wait_for_timeout(400); ok('案内：1枚目', 'ようこそ' in E("document.querySelector('#onb').textContent")); pg.screenshot(path=O+'g_onb1.png')
    [E("document.querySelector('#onb [data-ob=next]').click()") for _ in range(5)]; pg.wait_for_timeout(300); E("document.querySelector('#onb [data-ob=\"w:deep\"]').click()"); pg.wait_for_timeout(1500); ok('案内：世界を選ぶと その場で変わる', E("OB.S.world")=='deep'); pg.screenshot(path=O+'g_onb2.png')
    E("FX.onboard(true)"); pg.wait_for_timeout(300); E("document.querySelector('#onb [data-ob=next]').click()"); pg.wait_for_timeout(200); ok('案内：使い方3つ', '上へ払う' in E("document.querySelector('#onb').textContent")); E("document.querySelector('#onb [data-ob=prev]').click();document.querySelector('#onb [data-ob=skip]').click()"); pg.wait_for_timeout(300)
    # 検索
    pg.mouse.move(200,400); pg.mouse.down()
    for i in range(8): pg.mouse.move(200,400-i*40); pg.wait_for_timeout(12)
    pg.mouse.up(); pg.wait_for_timeout(600)
    E("document.querySelector('#q input').value='天気 さいたま';document.querySelector('#q input').dispatchEvent(new Event('input'))"); pg.wait_for_timeout(150); ok('検索：ウェブで検索の行（アプリが無くても出る）', 'ウェブで検索' in E("document.querySelector('#dx').textContent") and 'Google' in E("document.querySelector('#dx').textContent"))
    with ctx.expect_page() as np: E("document.querySelector('#dx [data-web]').click()")
    u=np.value.url; ok('押すとブラウザで開く（ORBIT 自身は通信しない）', u.startswith('https://www.google.com/search?q=') or 'google' in u, u[:70]); np.value.close()
    E("document.querySelector('#q input').value='';document.querySelector('#q input').dispatchEvent(new Event('input'))"); ok('最近の検索が出る・消せる', '天気 さいたま' in E("document.querySelector('#dq').textContent") and (E("document.querySelector('#dq [data-sqclr]').click()") or True) and E("OB.S.sq.length")==0)
    E("OB.S.seng='off';document.querySelector('#q input').value='abc';document.querySelector('#q input').dispatchEvent(new Event('input'))"); ok('ウェブ検索を「使わない」にできる', 'ウェブで検索' not in E("document.querySelector('#dx').textContent"))
    ok('エラーなし', not errs, errs); b.close()
print('RESULT',sum(R),'/',len(R))
