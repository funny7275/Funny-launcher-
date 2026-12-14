from playwright.sync_api import sync_playwright
O='/home/claude/o10/out/'; R=[]
def ok(n,c,i=''): R.append(bool(c)); print(('OK ' if c else 'NG ')+n+' '+str(i)[:170])
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']); ctx=b.new_context(viewport={'width':390,'height':844},has_touch=True,device_scale_factor=2); pg=ctx.new_page(); errs=[]
    pg.on('pageerror',lambda e: errs.append(str(e.stack)[:300])); pg.on('console',lambda m: m.type=='error' and errs.append(m.text[:200]))
    pg.goto('file:///home/claude/o10/dist/orbit10.html'); pg.wait_for_timeout(1500); E=pg.evaluate
    n=E("Object.values(O10.SCH).reduce((a,g)=>a+g[1].length,0)"); ok('作り込める項目の数', n>=50, n)
    # 長押しで工房
    pg.mouse.move(195,523); pg.mouse.down(); pg.wait_for_timeout(650); pg.mouse.up(); pg.wait_for_timeout(900)
    ok('太陽を長押し → 工房（上にホームが小さく映る）', E("document.querySelector('#stu').classList.contains('on')") and E("O10.STU.v")>.9 and 'scale(0.5' in E("document.querySelector('#space').style.transform")); pg.screenshot(path=O+'s1.png')
    def tab(t): E("document.querySelector('#stu [data-tab=\"%s\"]').click()"%t); pg.wait_for_timeout(150)
    def seg(k,v): E("document.querySelector('#stu .seg [data-k=\"%s\"][data-v=\"%s\"]').click()"%(k,v)); pg.wait_for_timeout(200)
    tab('ck'); seg('ck.face','analog'); ok('時計：針の文字盤', E("getComputedStyle(document.querySelector('#clock .ana')).display")!='none' and E("getComputedStyle(document.querySelector('#clock .tm')).display")=='none')
    seg('ck.face','stack'); seg('ck.font','serif'); seg('ck.pos','c'); ok('時計：二段・明朝・中央', E("document.querySelector('#clock').className")=='f-stack p-c' and 'Mincho' in E("getComputedStyle(document.querySelector('#clock .tm')).fontFamily"))
    ok('「くわしく」の中は最初は隠れている', E("[...document.querySelectorAll('#stu .it')].filter(x=>x.style.display==='none').length")==6); E("document.querySelector('#stu .more').click()"); ok('…開くと全部', E("[...document.querySelectorAll('#stu .it')].filter(x=>x.style.display==='none').length")==0)
    tab('ob'); seg('ob.rings','3'); pg.wait_for_timeout(300); ok('軌道：輪を3つ', E("document.querySelectorAll('#orbs .orb:not(.in)').length")==3)
    seg('ob.form','spiral'); pg.wait_for_timeout(400); rs=E("O10.PL.filter(p=>p.kind==='pin').map(p=>{const m=p.e.style.transform.match(/translate3d\\(([-\\d.e]+)px, ([-\\d.e]+)px/);return Math.round(Math.hypot(+m[1],+m[2]/.78))})"); ok('軌道：渦（外へ行くほど遠い）', rs[-1]>rs[0]+40, rs); pg.screenshot(path=O+'s2.png')
    E("(()=>{const i=document.querySelector('#stu input[data-k=\"ob.spd\"]');i.value=8;i.dispatchEvent(new Event('input',{bubbles:true}))})()"); r0=E("O10.S.rot,0") ; a0=E("O10.PL[0].e.style.transform"); pg.wait_for_timeout(900); ok('軌道：ひとりでに回る', E("O10.PL[0].e.style.transform")!=a0)
    tab('ic'); seg('ic.shape','hex'); ok('アイコン：六角', 'polygon' in E("getComputedStyle(document.querySelector('.pl .ic')).clipPath"))
    E("(()=>{const i=document.querySelector('#stu input[data-k=\"ic.size\"]');i.value=62;i.dispatchEvent(new Event('input',{bubbles:true}))})()"); ok('アイコン：大きさ', E("document.querySelector('.pl:not(.now)').offsetWidth")==62)
    tab('sky'); seg('sky.theme','nebula'); seg('sky.mode','aurora'); ok('空：星雲＋オーロラ・灯りの色も変わる', E("getComputedStyle(document.documentElement).getPropertyValue('--ac').trim()")=='#FF9EDC'); pg.wait_for_timeout(300); pg.screenshot(path=O+'s3.png')
    tab('mo'); fx=[]
    for f in ['hole','ripple','comet','warp']:
        seg('mo.launch',f); pg.wait_for_timeout(250); fx.append(E("document.querySelector('#warp').classList.contains('on')")); 
        if f=='hole': pg.wait_for_timeout(250); hole=E("O10.COL.t"); pg.screenshot(path=O+'s4.png')
        if f=='ripple': rp=E("O10.RIP[2]")
        pg.wait_for_timeout(1700)
    ok('起動の演出4種：選ぶとその場で実演', all(fx) and hole==1 and rp>0, (fx,hole,rp)); ok('…実演のあと元に戻る', not E("document.querySelector('#warp').classList.contains('on')") and E("O10.COL.t")==0)
    seg('mo.depth','tilt'); pg.wait_for_timeout(350); ok('深さの移り方：傾く', 'rotateX' in E("document.querySelector('#sys').style.transform")); pg.wait_for_timeout(1200)
    tab('pre'); E("document.querySelector('#stu [data-pre=\"2\"]').click()"); pg.wait_for_timeout(700); ok('一式：ブラックホール', E("O10.C.mo.launch")=='hole' and E("O10.C.ob.form")=='spiral' and E("O10.C.ck.face")=='line'); pg.screenshot(path=O+'s5.png')
    c0=E("JSON.stringify(O10.C)"); E("document.querySelector('#stu [data-st=\"dice\"]').click()"); pg.wait_for_timeout(500); ok('さいころ', E("JSON.stringify(O10.C)")!=c0); pg.screenshot(path=O+'s6.png')
    E("document.querySelector('#stu [data-st=\"reset\"]').click()"); pg.wait_for_timeout(300)
    tab('ge'); seg('ge.dbl','now'); E("ORBIT_N.back()"); pg.wait_for_timeout(900); ok('戻るで工房が閉じる', E("O10.STU.t")==0)
    print(E("[document.elementFromPoint(40,330).id||document.elementFromPoint(40,330).className,O10.C.ge.dbl,O10.MODE]")); pg.mouse.click(40,330); pg.wait_for_timeout(120); pg.mouse.click(40,330); pg.wait_for_timeout(1300); ok('2回たたく → 割り当てた動作（いま）', abs(E("O10.Z.v")+1)<.05, E("O10.Z.v"))
    ok('いま：札が増えた（曲・明るさ・予定・メモ・タイマー）', E("document.querySelectorAll('#now .wg').length")==5 and E("!!document.querySelector('#now .memo')")); pg.screenshot(path=O+'s7.png')
    pg.mouse.move(195,600); pg.mouse.down(); [ (pg.mouse.move(195,600-i*45), pg.wait_for_timeout(16)) for i in range(1,11)]; pg.mouse.up(); pg.wait_for_timeout(1200); g=E("(()=>{const r=document.querySelector('#now [data-a=tm][data-c=go]').getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2,innerHeight]})()"); print(g); pg.mouse.click(g[0],g[1]); pg.wait_for_timeout(2200); ok('タイマーが進む', E("document.querySelector('#tmrv').textContent") in ('4:58','4:57'), E("document.querySelector('#tmrv').textContent"))
    pg.mouse.move(195,400); pg.mouse.down(); [ (pg.mouse.move(195,400+i*40), pg.wait_for_timeout(16)) for i in range(1,11)]; pg.mouse.up(); pg.wait_for_timeout(1200); nc=E("(()=>{const r=document.querySelector('#now .nc').getBoundingClientRect();return [r.left+60,r.top+r.height/2]})()"); pg.mouse.move(*nc); pg.mouse.down()
    for i in range(1,10): pg.mouse.move(nc[0]+i*22,nc[1]); pg.wait_for_timeout(16)
    pg.mouse.up(); pg.wait_for_timeout(700); ok('通知を横に払って消す', E("document.querySelectorAll('#now .nc').length")==2)
    print(E("[document.elementFromPoint(195,830).id,O10.Z.v,O10.Z.t]")); pg.mouse.click(195,830); pg.wait_for_timeout(1300); ok('下の帯でホームへ', abs(E("O10.Z.v"))<.05, E("[O10.Z.v,O10.Z.t]"))
    E("O10.studio('ga')"); pg.wait_for_timeout(500); seg('ga.style','list'); seg('ga.sort','use'); ok('銀河：一覧・よく使う順', E("document.querySelector('#app').classList.contains('gs-list')") and E("document.querySelectorAll('#idx b').length")==0)
    E("O10.C.hidden.push('天気');O10.apply()"); ok('隠したアプリは銀河に出ない', E("![...document.querySelectorAll('#gal .ga')].some(g=>g.dataset.id==='天気')"))
    ok('設定は保存される', E("JSON.parse(localStorage.getItem('o10:s')).c.ga.style")=='list')
    ok('誤り0', not errs, errs[:3]); b.close()
print('RESULT',sum(R),'/',len(R))
from PIL import Image
ims=[Image.open(O+n+'.png') for n in ['s1','s2','s3','s4','s5','s7']]; w=sum(i.width for i in ims); c=Image.new('RGB',(w,ims[0].height)); x=0
for i in ims: c.paste(i,(x,0)); x+=i.width
c.resize((w*30//100,ims[0].height*30//100)).save(O+'all2.png')
