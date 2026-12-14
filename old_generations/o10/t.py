import sys
from playwright.sync_api import sync_playwright
O='/home/claude/o10/out/'; R=[]
def ok(n,c,i=''): R.append(bool(c)); print(('OK ' if c else 'NG ')+n+' '+str(i)[:160])
def drag(pg,x0,y0,x1,y1,n=10):
    pg.mouse.move(x0,y0); pg.mouse.down()
    for i in range(1,n+1): pg.mouse.move(x0+(x1-x0)*i/n,y0+(y1-y0)*i/n); pg.wait_for_timeout(16)
    pg.mouse.up()
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']); ctx=b.new_context(viewport={'width':390,'height':844},has_touch=True,device_scale_factor=2); pg=ctx.new_page(); errs=[]
    pg.on('pageerror',lambda e: errs.append(str(e.stack)[:300])); pg.on('console',lambda m: m.type=='error' and errs.append(m.text[:200]))
    pg.goto('file:///home/claude/o10/dist/orbit10.html'); pg.wait_for_timeout(1500)
    ok('WebGL の空が動いている', pg.evaluate("O10.SKY.ok")); ok('惑星 8＋いまの3つ', pg.evaluate("O10.PL.length")==11)
    pg.screenshot(path=O+'1home.png')
    drag(pg,195,300,195,120); pg.wait_for_timeout(300); pg.screenshot(path=O+'2mid.png'); pg.wait_for_timeout(1100)
    ok('上へ払う → 銀河（深さ 1）', abs(pg.evaluate("O10.Z.v")-1)<.05, pg.evaluate("O10.Z.v")); pg.screenshot(path=O+'3gal.png')
    drag(pg,150,600,150,300); pg.wait_for_timeout(700); y1=pg.evaluate("document.querySelector('#gal .ct').style.transform"); ok('銀河の中は滑って進む', 'translate3d(0px, 0px' not in y1, y1)
    pg.mouse.move(374,500); pg.mouse.down(); pg.wait_for_timeout(100); pg.screenshot(path=O+'4idx.png'); pg.mouse.up()
    pg.evaluate("document.querySelector('#gal .vp')"); 
    pg.wait_for_timeout(900); drag(pg,150,300,150,720); pg.wait_for_timeout(1200); drag(pg,150,300,150,720) if pg.evaluate('O10.Z.t')==1 else None
    pg.wait_for_timeout(1300); ok('一番上からさらに引くとホームへ戻る', abs(pg.evaluate("O10.Z.v"))<.05, pg.evaluate("O10.Z.v"))
    drag(pg,195,250,195,480); pg.wait_for_timeout(1400); ok('下へ払う → いま（深さ -1）', abs(pg.evaluate("O10.Z.v")+1)<.05, pg.evaluate("O10.Z.v")); pg.screenshot(path=O+'5now.png')
    ok('通知が3つ・切り替え4つ', pg.evaluate("document.querySelectorAll('#now .nc').length")==3 and pg.evaluate("document.querySelectorAll('#now .q').length")==4)
    pg.mouse.click(70,700) if False else None
    drag(pg,195,822,195,480); pg.wait_for_timeout(1400); ok('上へ払うとホームへ', abs(pg.evaluate("O10.Z.v"))<.05, pg.evaluate("O10.Z.v"))
    r0=pg.evaluate("O10.S.rot"); drag(pg,300,560,120,600); pg.wait_for_timeout(900); ok('横になぞると軌道が回る', abs(pg.evaluate("O10.S.rot")-r0)>.3)
    pg.mouse.click(195,536); pg.wait_for_timeout(900); ok('太陽を押す → 探す', pg.evaluate("O10.MODE")=='find'); pg.screenshot(path=O+'6find0.png')
    pg.keyboard.type('か'); pg.wait_for_timeout(1200); names=pg.evaluate("Object.values(O10.FB).filter(b=>!b.out).map(b=>b.a.name)"); ok('「か」で合うアプリが集まる', set(names)=={'カメラ','カレンダー'}, names); pg.screenshot(path=O+'7find.png')
    pg.keyboard.press('Enter'); pg.wait_for_timeout(900); ok('Enter で一番上が開く', pg.evaluate("document.querySelector('#fake b').textContent") in ('カメラ','カレンダー') and pg.evaluate("getComputedStyle(document.querySelector('#fake')).display")=='flex'); pg.screenshot(path=O+'8app.png')
    pg.evaluate("ORBIT_N.back()"); pg.wait_for_timeout(900); ok('戻るでホームへ', pg.evaluate("!document.querySelector('#warp').classList.contains('on')") and pg.evaluate("O10.MODE")=='home')
    pl=pg.evaluate("(()=>{const r=O10.PL.filter(p=>p.kind==='pin').map(p=>p.e.getBoundingClientRect()).sort((a,b)=>b.top-a.top)[0];return [r.left+r.width/2,r.top+r.height/2]})()")
    pg.mouse.move(*pl); pg.mouse.down(); pg.wait_for_timeout(600); print(pl, pg.evaluate("[document.elementFromPoint(%f,%f).className, O10.MODE, O10.Z.v, document.querySelector('#warp').className, getComputedStyle(document.querySelector('#space')).pointerEvents]"%tuple(pl))); pg.mouse.up(); pg.wait_for_timeout(500); ok('長押し → 月', pg.evaluate("document.querySelectorAll('#moons.on .mn').length")==3); pg.screenshot(path=O+'9moons.png')
    n0=pg.evaluate("O10.S.pins.length"); pg.evaluate("document.querySelector('#moons .mn').click()"); pg.wait_for_timeout(300); ok('軌道から外せる', pg.evaluate("O10.S.pins.length")==n0-1)
    ok('目印は使った分だけ消えた', pg.evaluate("document.querySelectorAll('#hint span').length")==0, pg.evaluate("JSON.stringify(O10.S.learn)"))
    ok('誤り0', not errs, errs[:3]); b.close()
print('RESULT',sum(R),'/',len(R))
from PIL import Image
ims=[Image.open(O+n+'.png') for n in ['1home','3gal','5now','7find']]; w=sum(i.width for i in ims); c=Image.new('RGB',(w,ims[0].height)); x=0
for i in ims: c.paste(i,(x,0)); x+=i.width
c.resize((w*45//100,ims[0].height*45//100)).save(O+'all.png')
