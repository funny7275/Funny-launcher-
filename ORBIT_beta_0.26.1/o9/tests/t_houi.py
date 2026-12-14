"""0.11 方位の確かめ"""
import re
from playwright.sync_api import sync_playwright
mock=re.search(r'MOCK = r"""(.*?)"""',open('/home/claude/o9/tests/t_v10.py').read(),re.S).group(1)
R=[]; O='/home/claude/o9/tests/out/'
def ok(n,c,i=''): R.append(bool(c)); print(('OK ' if c else 'NG ')+n+' '+str(i)[:200])
ev=lambda pg,js: pg.evaluate("js=>{const r=(0,eval)(js);return typeof r==='function'?null:r}",js)
def swipe(pg,x0,y0,x1,y1):
    pg.mouse.move(x0,y0); pg.mouse.down()
    for i in range(1,9): pg.mouse.move(x0+(x1-x0)*i/8,y0+(y1-y0)*i/8); pg.wait_for_timeout(16)
    pg.mouse.up(); pg.wait_for_timeout(900)
with sync_playwright() as p:
    b=p.chromium.launch(); ctx=b.new_context(viewport={'width':390,'height':844},has_touch=True); ctx.add_init_script(mock); pg=ctx.new_page(); errs=[]
    pg.on('pageerror',lambda e: errs.append(str(e.stack)[:300])); pg.goto('file:///home/claude/o9/dist/orbit9_apk.html'); pg.wait_for_timeout(2500)
    ev(pg,"S.onb={step:0,done:1};S.learn={};S.set.help=1;hintsDraw()"); pg.wait_for_timeout(200)
    ok('ホーム：取っ手と「使い方」の札が無い', ev(pg,"getComputedStyle($('#handle')).display")=='none' and ev(pg,"!$('#helpp')||getComputedStyle($('#helpp')).display==='none'"))
    ok('目印が4つ', ev(pg,"$$('#houi .hh').length")==4); pg.screenshot(path=O+'h_home.png')
    swipe(pg,195,800,195,380); ok('下から上へ払う → すべてのアプリ', ev(pg,"SC.cur")=='galaxy', ev(pg,"SC.cur")); ok('…その目印が消える', ev(pg,"learned('galaxy')") ); ev(pg,"closeScreen(true)"); pg.wait_for_timeout(500)
    swipe(pg,300,430,80,430); ok('左へ払う → ウィジェット', ev(pg,"SC.cur")=='wface', ev(pg,"SC.cur")); pg.screenshot(path=O+'h_wface.png'); ev(pg,"closeScreen(true)"); pg.wait_for_timeout(500)
    swipe(pg,80,430,300,430); ok('右へ払う → いま（NEXUS）', ev(pg,"SC.cur")=='nexus', ev(pg,"SC.cur")); ev(pg,"closeScreen(true)"); pg.wait_for_timeout(500)
    swipe(pg,195,60,195,520); ok('上から引く → 空', ev(pg,"SC.cur") in ('signal','control'), ev(pg,"SC.cur")); pg.wait_for_timeout(300)
    ok('空に2面の切り替えがある', ev(pg,"$$('#scr .sky-tab button').length")==2 and ev(pg,"$('#scr .sky-tab .on').dataset.sky")==ev(pg,"SC.cur")); pg.screenshot(path=O+'h_sky1.png')
    other=ev(pg,"SKY[SC.cur]"); ev(pg,"$('#scr .sky-tab button:not(.on)').click()"); pg.wait_for_timeout(900); ok('押すともう1面へ', ev(pg,"SC.cur")==other and ev(pg,"$('#scr .sky-tab .on').dataset.sky")==other); pg.screenshot(path=O+'h_sky2.png')
    ev(pg,"closeScreen(true)"); pg.wait_for_timeout(700); ok('4つ使うと目印は全部消える', not ev(pg,"!!$('#houi')") or ev(pg,"$$('#houi .hh:not(.gone)').length")==0, ev(pg,"JSON.stringify(S.learn)"))
    ok('上の方から上へ払っても何も開かない（紛らわしい分かれ道をやめた）', ev(pg,"gAct('swUpTop')")=='none')
    ev(pg,"compass()"); pg.wait_for_timeout(900); ok('方位の板', '覚えるのはこれだけ' in ev(pg,"$$('.sheet').pop().textContent")); pg.screenshot(path=O+'h_compass.png'); ev(pg,"L.closeAll()"); pg.wait_for_timeout(600)
    ev(pg,"openScreen('archive')"); pg.wait_for_timeout(500); ok('設定：画面の型は「実験」として最後の方', ev(pg,"$$('#scr .st2-cat b').map(b=>b.textContent).slice(-2)[0]")=='画面の型（実験）')
    tot=0; vis=0
    for c in ev(pg,"ST2.map(c=>c[0]).filter(c=>c!=='screens')"):
        ev(pg,"st2Go(%r)"%c); pg.wait_for_timeout(120); a=ev(pg,"$$('#scr .st2-body [data-it]').length"); v=ev(pg,"$$('#scr .st2-body [data-it]').filter(n=>n.offsetParent).length"); tot+=a; vis+=v
        if c=='home': pg.wait_for_timeout(400); pg.screenshot(path=O+'h_set.png'); h=(a,v)
    ok('設定：最初に見える項目が半分以下', vis*2<=tot, (vis,tot)); ok('…ホームの部屋', h[1]<h[0] and h[1]>=3, h)
    ev(pg,"st2Go('home')"); pg.wait_for_timeout(200); ev(pg,"$('#scr .st2-more').click()"); pg.wait_for_timeout(300); ok('「くわしい設定」で全部出る', ev(pg,"$$('#scr .st2-body [data-it]').every(n=>n.offsetParent)"))
    ev(pg,"st2Go(null)"); pg.fill('#scr .st2-q input','きどう の かず'); pg.wait_for_timeout(200); pg.fill('#scr .st2-q input','軌道の数'); pg.wait_for_timeout(300)
    ev(pg,"arJump('orbn')"); pg.wait_for_timeout(500); ok('探して飛ぶと、くわしい設定の中でも見える', ev(pg,"!!($('#scr [data-it=\"orbn\"]')||{}).offsetParent"))
    ev(pg,"closeScreen(true)"); pg.wait_for_timeout(400)
    ev(pg,"S.onb={step:0,done:0};onbOpen(0)"); pg.wait_for_timeout(500); seq=[]
    for i in range(8):
        seq.append(ev(pg,"ONB?ONB.step:-1")); 
        if seq[-1]==-1: break
        ev(pg,"onbGo(ONB.step+1)"); pg.wait_for_timeout(600)
    ok('初回セットアップは6段', [s for s in seq if s>=0]==[0,2,3,5,6,7], seq)
    ok('誤り0', not errs, errs[:3]); b.close()
print('RESULT',sum(R),'/',len(R))
