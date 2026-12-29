import os as _os;_B=_os.path.dirname(_os.path.abspath(__file__))
from playwright.sync_api import sync_playwright
import sys as _s;_s.path.insert(0,_B);import tcx as X
O=_B+'/out/'; R=[]
def ok(n,c,i=''): R.append(bool(c)); print(('OK ' if c else 'NG ')+n+' '+str(i)[:170])
with sync_playwright() as p:
    b=p.chromium.launch(); ctx=b.new_context(viewport={'width':390,'height':844},has_touch=True,device_scale_factor=2); pg=ctx.new_page(); errs=[]
    pg.on('pageerror',lambda e: errs.append(str(e.stack or e)[:300])); pg.goto('file://'+_B+'/dist/orbit.html'); pg.wait_for_timeout(900); E=pg.evaluate
    rect=lambda k: E("(()=>{const r=OB.ELS.get(%r).getBoundingClientRect();return [r.left,r.top,r.width,r.height]})()"%k)
    def hold(x,y,ms=600): pg.mouse.move(x,y); pg.mouse.down(); pg.wait_for_timeout(ms); pg.mouse.up(); pg.wait_for_timeout(250)
    r=rect('a:LINE'); hold(r[0]+r[2]/2,r[1]+30); ok('長押しの一覧に「大きさを変える」', '大きさを変える' in E("document.querySelector('#menu').textContent"))
    E("[...document.querySelectorAll('#menu button')].find(b=>b.textContent.includes('大きさを変える')).click()"); pg.wait_for_timeout(300); ok('つまみが出る', E("!!document.querySelector('.it .hz')"))
    h=E("(()=>{const r=document.querySelector('.hz').getBoundingClientRect();return [r.left+15,r.top+15]})()"); pg.mouse.move(*h); pg.mouse.down()
    for i in range(1,9): pg.mouse.move(h[0]+i*12,h[1]); pg.wait_for_timeout(20)
    pg.wait_for_timeout(200); ok('横へ引く → 2マス。隣はよける', E("OB.S.pages[0].find(i=>i&&i.id==='LINE').w")==2 and E("OB.S.pages[0].filter(i=>i&&i.t==='a').length")==8, E("OB.S.pages[0].map(i=>i?(i.t==='s'?'s':i.id):0).slice(-8).join()")); pg.screenshot(path=O+'b1.png')
    ok('札に最新の通知が出る', '田中' in E("OB.ELS.get('a:LINE').textContent"))
    for i in range(1,9): pg.mouse.move(h[0]+96,h[1]+i*-14); pg.wait_for_timeout(20)
    pg.mouse.up(); pg.wait_for_timeout(300)
    # 縦へ：上には伸びないので、下方向へ引き直す（LINE は下から2段目）
    h=E("(()=>{const r=document.querySelector('.hz').getBoundingClientRect();return [r.left+15,r.top+15]})()"); pg.mouse.move(*h); pg.mouse.down()
    for i in range(1,9): pg.mouse.move(h[0],h[1]+i*12); pg.wait_for_timeout(20)
    pg.mouse.up(); pg.wait_for_timeout(400); it=E("JSON.stringify(OB.S.pages[0].find(i=>i&&i.id==='LINE'))"); ok('下へ引く → 2×2。下の段のアイコンは空いた所へ', '"h":2' in it and E("OB.S.pages[0].filter(i=>i&&i.t==='a').length")==8, it); pg.screenshot(path=O+'b2.png')
    ok('2×2 の札：通知2件＋近道', E("OB.ELS.get('a:LINE').querySelectorAll('.rw').length")==3, E("OB.ELS.get('a:LINE').textContent"))
    pg.mouse.click(200,300); pg.wait_for_timeout(300); ok('ほかを押すと、つまみが消える', not E("!!document.querySelector('.hz')"))
    rw=E("(()=>{const r=OB.ELS.get('a:LINE').querySelector('[data-s]').getBoundingClientRect();return [r.left+30,r.top+12]})()"); pg.mouse.click(*rw); pg.wait_for_timeout(300); ok('札の中の近道を押せる', 'LINE ▸' in E("document.querySelector('#toast').textContent"), E("document.querySelector('#toast').textContent"))
    # 大きい札を動かす
    r=rect('a:LINE'); pg.mouse.move(r[0]+40,r[1]+30); pg.mouse.down(); pg.wait_for_timeout(520)
    for i in range(1,11): pg.mouse.move(r[0]+40,r[1]+30-i*30); pg.wait_for_timeout(16)
    pg.wait_for_timeout(200); pg.mouse.up(); pg.wait_for_timeout(500); idx=E("OB.S.pages[0].findIndex(i=>i&&i.id==='LINE')"); ok('大きい札も長押しで動かせる', idx<8 and E("OB.S.pages[0].filter(i=>i&&i.t==='s').length")==3, idx)
    # その場編集
    e=E("(()=>{const p=OB.S.pages[0],i=p.lastIndexOf(null),c=i%4,r=Math.floor(i/4)+2;return [10+(c+.5)*92.5,10+(r+.5)*117.3]})()"); hold(e[0],e[1],700); ok('空いた所を長押し → 編集', E("OB.EDIT"), e)
    c=E("(()=>{const r=document.querySelector('#clock b').getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]})()"); pg.mouse.click(*c); pg.wait_for_timeout(600); ok('編集中に時計を押す → 時計の調整（板が時計になる）', X.sel(E)=='clock' and E("!!document.querySelector('.cx-onhome .cx-pg:last-child .cx-hd[data-tid=clock]')")); pg.screenshot(path=O+'b3.png')
    X.slide(E,'ckSize',96); pg.wait_for_timeout(200); ok('大きさを動かすと、上のホームがすぐ変わる', E("getComputedStyle(document.querySelector('#clock b')).fontSize")=='96px', E("getComputedStyle(document.querySelector('#clock b')).fontSize"))
    X.seg(E,'ckPos','c'); pg.wait_for_timeout(200); ok('位置：中央', E("getComputedStyle(document.querySelector('#clock')).textAlign")=='center')
    E("ORBIT_N.back()"); pg.wait_for_timeout(500); ok('戻ると編集に戻る（選ぶのをやめる）', E("OB.EDIT") and X.sel(E)==None)
    r=rect('a:設定'); pg.mouse.click(r[0]+r[2]/2,r[1]+r[3]/2); pg.wait_for_timeout(500); ok('アイコンを押す → アイコンの調整', X.sel(E)=='icon' and E("FX.CXH.sel.uid")=='a:設定'); X.seg(E,'ish','ci'); pg.wait_for_timeout(200); ok('形：丸', E("getComputedStyle(OB.ELS.get('a:設定').querySelector('.ic')).borderRadius")=='50%')
    E("ORBIT_N.back()"); pg.wait_for_timeout(400); d=E("(()=>{const r=document.querySelector('#dockbg').getBoundingClientRect();return [r.left+8,r.top+6]})()"); pg.mouse.click(*d); pg.wait_for_timeout(400); ok('ドックを押す → ドックの調整', X.sel(E)=='dock')
    E("ORBIT_N.back()"); pg.wait_for_timeout(400); w=X.wallpt(E); pg.mouse.click(*w); pg.wait_for_timeout(400); ok('背景を押す → 背景の調整', X.sel(E)=='wall', w); X.more(E); pg.wait_for_timeout(300); X.seg(E,'bg',4); pg.wait_for_timeout(200); ok('背景が変わる', 'radial-gradient' in E("document.querySelector('#app').style.background")); pg.screenshot(path=O+'b4.png')
    E("ORBIT_N.back()"); pg.wait_for_timeout(400); E("FX.CXH.sh.snap('peek')"); pg.wait_for_timeout(300); X.tgo(E,'mat'); pg.wait_for_timeout(500); ok('手ざわり', X.sel(E)=='mat')
    sp0=E("getComputedStyle(document.documentElement).getPropertyValue('--sp')"); shots=[]
    for n in ['しっとり','かちっ','ぷるぷる','さらり']:
        E("document.querySelector('.cx-onhome [data-fpre=\"%s\"]').click()"%n); pg.wait_for_timeout(450); pg.screenshot(path=O+'f_%s.png'%n)
    ok('一式で素材が変わる（紙）', E("document.querySelector('#app').classList.contains('m-paper')") and E("getComputedStyle(document.querySelector('#menu')).color")=='rgb(26, 27, 30)')
    E("document.querySelector('.cx-onhome [data-fpre=\"ぷるぷる\"]').click()"); pg.wait_for_timeout(200); sp1=E("getComputedStyle(document.documentElement).getPropertyValue('--sp')"); ok('弾み・粘りが動きの曲線に効く（行き過ぎて戻る）', sp1!=sp0 and any(float(x)>1.02 for x in sp1.strip()[7:-1].split(',')), sp1[:60])
    E("ORBIT_N.back();ORBIT_N.back()"); pg.wait_for_timeout(500); ok('戻る2回でふつうのホームへ', not E("OB.EDIT")); pg.screenshot(path=O+'b5.png')
    pg.reload(); pg.wait_for_timeout(800); ok('再読み込みしても残る', E("OB.S.feel.mat")=='glass' and E("OB.S.ckSize")==96 and E("OB.S.pages[0].find(i=>i&&i.id==='LINE').w")==2)
    ok('誤り0', not errs, errs[:3]); b.close()
print('RESULT',sum(R),'/',len(R))
from PIL import Image
ims=[Image.open(O+n+'.png') for n in ['b2','b3','f_しっとり','f_かちっ','f_さらり','b5']]; w=sum(i.width for i in ims); c=Image.new('RGB',(w,ims[0].height)); x=0
for i in ims: c.paste(i,(x,0)); x+=i.width
c.resize((w*30//100,ims[0].height*30//100)).save(O+'all2.png')
