import os as _os;_B=_os.path.dirname(_os.path.abspath(__file__))
from playwright.sync_api import sync_playwright
O=_B+'/out/'; R=[]
def ok(n,c,i=''): R.append(bool(c)); print(('OK ' if c else 'NG ')+n+' '+str(i)[:170])
with sync_playwright() as p:
    b=p.chromium.launch(); ctx=b.new_context(viewport={'width':390,'height':844},has_touch=True,device_scale_factor=2); pg=ctx.new_page(); errs=[]
    pg.on('pageerror',lambda e: errs.append(str(e.stack)[:300])); pg.goto('file://'+_B+'/dist/orbit.html'); pg.wait_for_timeout(900); E=pg.evaluate
    def drag(x0,y0,x1,y1,n=10,hold=0,end=120):
        pg.mouse.move(x0,y0); pg.mouse.down(); pg.wait_for_timeout(hold)
        for i in range(1,n+1): pg.mouse.move(x0+(x1-x0)*i/n,y0+(y1-y0)*i/n); pg.wait_for_timeout(16)
        pg.wait_for_timeout(end); pg.mouse.up()
    pos=lambda k: E("(()=>{const K=%r,e=OB.ELS.get(K)||([...OB.ELS.entries()].find(([k,n])=>k.startsWith(K+'~')&&n.isConnected)||[])[1];if(!e)return null;const r=e.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2-8]})()"%k)
    ok('最初のホーム：ドック4つ＋アイコン8つ＋時計', E("OB.S.dock.length")==4 and E("OB.S.pages[0].filter(Boolean).length")==8 and E("getComputedStyle(document.querySelector('#clock')).display")!='none'); pg.screenshot(path=O+'1.png')
    x,y=pos('a:設定'); pg.mouse.click(x,y); pg.wait_for_timeout(600); ok('押すと開く', E("document.querySelector('#fake b').textContent")=='設定' and E("document.querySelector('#fake').style.display")=='flex'); E("ORBIT_N.back()"); pg.wait_for_timeout(500)
    drag(195,500,195,200); pg.wait_for_timeout(700); ok('上へ払う → アプリ一覧', E("OB.DY.t")==0 and E("document.querySelectorAll('#dg .da').length")==32); pg.screenshot(path=O+'2.png')
    pg.fill('#q input','か'); pg.wait_for_timeout(200); ok('検索', E("[...document.querySelectorAll('#dg .da')].map(d=>d.dataset.id).slice(0,2).join()")=='カメラ,カレンダー', E("[...document.querySelectorAll('#dg .da')].map(d=>d.dataset.id).join()")); pg.fill('#q input',''); pg.wait_for_timeout(200)
    r=E("(()=>{const r=document.querySelector('#dg .da[data-id=\"メモ\"]').getBoundingClientRect();return [r.left+r.width/2,r.top+25]})()"); pg.mouse.move(*r); pg.mouse.down(); pg.wait_for_timeout(600); pg.mouse.up(); pg.wait_for_timeout(250)
    ok('一覧で長押し → 小さな一覧', 'ホームに追加' in E("document.querySelector('#menu').textContent")); pg.screenshot(path=O+'3.png'); E("[...document.querySelectorAll('#menu button')].find(b=>b.textContent.includes('ホームに追加')).click()"); pg.wait_for_timeout(700)
    ok('ホームに追加される・一覧は閉じる', E("OB.S.pages[0].some(i=>i&&i.id==='メモ')") and E("OB.DY.t")==1)
    # 並べ替え
    a=pos('a:設定'); t=pos('a:時計'); before=E("OB.S.pages[0].map(i=>i?i.id:0).join()")
    drag(a[0],a[1],t[0]-40,t[1],n=12,hold=500); pg.wait_for_timeout(500); after=E("OB.S.pages[0].map(i=>i?i.id:0).join()"); ok('長押しして動かす → ほかがよけて並び替わる', before!=after and E("OB.S.pages[0].filter(Boolean).length")==9, after)
    # フォルダ
    a=pos('a:メモ'); t=pos('a:LINE'); drag(a[0],a[1],t[0],t[1],n=12,hold=500,end=350); pg.wait_for_timeout(500); ok('重ねるとフォルダ', E("OB.S.pages[0].some(i=>i&&i.t==='f'&&i.apps.length===2)"), E("JSON.stringify(OB.S.pages[0].filter(Boolean).filter(i=>i.t==='f'))")); pg.screenshot(path=O+'4.png')
    fk=E("'f:'+OB.S.pages[0].find(i=>i&&i.t==='f').fid"); x,y=pos(fk); pg.mouse.click(x,y); pg.wait_for_timeout(500); ok('フォルダを開く', E("document.querySelector('#fold').style.display")=='block' and E("document.querySelectorAll('#fg .da').length")==2); pg.screenshot(path=O+'5.png'); E("ORBIT_N.back()"); pg.wait_for_timeout(300)
    # ドックへ
    a=pos('a:YouTube'); drag(a[0],a[1],195,770,n=12,hold=500); pg.wait_for_timeout(500); ok('ドックへ入れられる（5つまで）', E("OB.S.dock.length")==5)
    a=pos('a:マップ'); drag(a[0],a[1],195,770,n=12,hold=500); pg.wait_for_timeout(500); ok('6つ目は入らず元の場所に残る', E("OB.S.dock.length")==5 and E("OB.S.pages[0].some(i=>i&&i.id==='マップ')"))
    # ページ
    a=pos('a:マップ'); pg.mouse.move(*a); pg.mouse.down(); pg.wait_for_timeout(500)
    for i in range(1,11): pg.mouse.move(a[0]+(385-a[0])*i/10,a[1]); pg.wait_for_timeout(16)
    pg.wait_for_timeout(800); pg.mouse.move(200,400); pg.wait_for_timeout(200); pg.mouse.up(); pg.wait_for_timeout(600)
    ok('端で止めると次のページへ運べる', E("OB.S.pages.length")==2 and E("OB.S.pages[1].some(i=>i&&i.id==='マップ')") and E("OB.CUR")==1, E("[OB.S.pages.length,OB.CUR]")); pg.screenshot(path=O+'6.png')
    drag(100,400,330,400); pg.wait_for_timeout(600); ok('左右に払うとページが変わる', E("OB.CUR")==0)
    # 外す
    a=pos('a:カレンダー'); drag(a[0],a[1],195,40,n=12,hold=500); pg.wait_for_timeout(500); ok('上の「外す」へ運ぶとホームから消える', not E("OB.S.pages[0].some(i=>i&&i.id==='カレンダー')"))
    # 長押しの一覧
    a=pos('a:時計'); pg.mouse.move(*a); pg.mouse.down(); pg.wait_for_timeout(600); pg.mouse.up(); pg.wait_for_timeout(200); ok('長押しで離すと一覧（外す・アプリ情報）', 'ホームから外す' in E("document.querySelector('#menu').textContent")); E("ORBIT_N.back()")
    # 編集と設定
    pg.mouse.move(195,330); pg.mouse.down(); pg.wait_for_timeout(700); pg.mouse.up(); pg.wait_for_timeout(400); ok('空いた所を長押し → 編集', E("OB.EDIT")); pg.screenshot(path=O+'7.png')
    ok('編集の板（0.29：設定はここから）', E("document.querySelector('#app').classList.contains('cxed')&&document.querySelector('.cx-onhome.on [data-tgo=layout]')!=null"))
    E("document.querySelector('.cx-onhome [data-tgo=layout]').click()"); pg.wait_for_timeout(500); ok('ホームの設定（配置）', E("document.querySelector('.cx-onhome .cx-hd[data-tid=layout]')!=null")); pg.screenshot(path=O+'8.png')
    E("document.querySelector('.cx-onhome [data-grid=\"5x6\"]').click()"); pg.wait_for_timeout(400); ok('グリッド 5×6 にしても何も失わない', E("OB.S.cols")==5 and E("OB.S.pages.flat().filter(Boolean).length")==E("OB.ELS.size")-5, E("[OB.S.pages.flat().filter(Boolean).length,OB.ELS.size]"))
    E("ORBIT_N.back()"); pg.wait_for_timeout(300); pg.screenshot(path=O+'9.png')
    pg.reload(); pg.wait_for_timeout(800); ok('再読み込みしても配置が残る', E("OB.S.cols")==5 and E("OB.S.dock.length")==5)
    ok('誤り0', not errs, errs[:3]); b.close()
print('RESULT',sum(R),'/',len(R))
from PIL import Image
ims=[Image.open(O+n+'.png') for n in ['1','2','4','5','7','8']]; w=sum(i.width for i in ims); c=Image.new('RGB',(w,ims[0].height)); x=0
for i in ims: c.paste(i,(x,0)); x+=i.width
c.resize((w*30//100,ims[0].height*30//100)).save(O+'all.png')
