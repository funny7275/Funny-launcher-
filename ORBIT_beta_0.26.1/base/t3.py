import os as _os;_B=_os.path.dirname(_os.path.abspath(__file__))
from playwright.sync_api import sync_playwright
import sys as _s;_s.path.insert(0,_B);import tcx as X
O=_B+'/out/'; R=[]
def ok(n,c,i=''): R.append(bool(c)); print(('OK ' if c else 'NG ')+n+' '+str(i)[:200])
with sync_playwright() as p:
    b=p.chromium.launch(); ctx=b.new_context(viewport={'width':390,'height':844},has_touch=True,device_scale_factor=2); pg=ctx.new_page(); errs=[]
    pg.on('pageerror',lambda e: errs.append(str(e.stack or e)[:300])); pg.goto('file://'+_B+'/dist/orbit.html'); pg.wait_for_timeout(900); E=pg.evaluate; E("OB.S.ft.play=1;save()")  # 0.30：世界の演出・相棒・秘密は「遊びの演出」を入れた時だけ
    pg.wait_for_timeout(300)
    def hold(x,y,ms=700): pg.mouse.move(x,y); pg.mouse.down(); pg.wait_for_timeout(ms); pg.mouse.up(); pg.wait_for_timeout(300)
    empty=lambda: E("(()=>{const p=OB.S.pages[0],i=p.lastIndexOf(null),c=i%4,r=Math.floor(i/4)+2;return [10+(c+.5)*92.5,10+(r+.5)*117.3]})()")
    def tap(sel):
        E("(()=>{const el=document.querySelector(%r),s=document.querySelector('#panel .pb');const r=el.getBoundingClientRect(),q=s.getBoundingClientRect();s.scrollTop+=r.top-q.top-q.height/2;document.querySelector('#app').scrollTop=0})()"%sel); pg.wait_for_timeout(180)
        r=E("(()=>{const r=document.querySelector(%r).getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]})()"%sel); pg.mouse.click(*r); pg.wait_for_timeout(380)
    night=lambda h=22,mo=10,d=16,mi=5: E("FX.setNow(()=>new Date(2026,%d,%d,%d,%d,20))"%(mo,d,h,mi))
    W,H=390,844
    # ── ふだん
    night(); ok('ふだん：夜空が動いている（星の数）', E("FX.FXE.kind")=='night' and E("FX.FXE.n")>40, E("FX.FXE.n"))
    ok('ふだんのホームに帯は出ていない', not E("OB.EDIT") and not E("document.querySelector('#edit').classList.contains('on')"))
    e=empty(); pg.mouse.click(*e); pg.wait_for_timeout(100); ok('空いた所を押す → 何も開かない（波紋は0.23で無くした）', not (E("FX.FXE.rp") or 0) and not E("OB.EDIT"))
    # ── 夜空
    pg.mouse.click(.66*W,.205*H); pg.wait_for_timeout(250); ok('夜空：星座の星に触れる → 線が光り、名前が出る', '輪の座' in E("FX.FXE.lbl.join()") and E("!!OB.S.found['cons-ring']"), E("FX.FXE.lbl.join()")); pg.screenshot(path=O+'d_cons.png')
    pg.mouse.click(.80*W,.125*H); pg.wait_for_timeout(200); ok('夜空：月に触れる → 本当の月齢', '月齢' in E("FX.FXE.lbl.join()"), E("FX.FXE.lbl.join()")+' phase=%.3f'%E("FX.SKY.moon()"))
    E("FX.setNow(()=>new Date(2026,10,24,22,0,0))"); ph=E("FX.SKY.moon()"); ok('月齢の計算：2026/11/24 は満月付近', abs(ph-.5)<.04, ph)
    pg.mouse.click(.80*W,.125*H); pg.wait_for_timeout(200); ok('満月の夜に月へ触れる → 暈', E("!!OB.S.found.fullmoon"))
    night(0,10,17,20); pg.wait_for_timeout(300); ok('0時台：真夜中の光が出る', E("!!OB.S.found.aurora")); pg.screenshot(path=O+'d_aurora.png')
    night(); c=E("(()=>{const r=document.querySelector('#clock b').getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]})()")
    for i in range(5): pg.mouse.click(*c); pg.wait_for_timeout(110)
    ok('時計を5回押しても流星群は出ない（0.23で無くした）', not E("OB.S.found.shower"))
    for i in range(3): pg.mouse.click(e[0]+3,e[1]-60); pg.wait_for_timeout(120)
    ok('同じ所を3回押しても波の花は出ない（0.23で無くした）', not E("!!OB.S.found.triple")); 
    night(11,10,16,11); ok('ぞろ目の時刻（11:11）→ 時計が光る', E("document.querySelector('#clock b').classList.contains('zo')") and E("!!OB.S.found.zorome")); night()
    # ── 板
    hold(*e); ok('0.29：編集の板が出る', E("document.querySelector('.cx-onhome.on')!=null")); X.tgo(E,'play'); pg.wait_for_timeout(450); ok('0.30：遊びの演出 → 「世界の中身」', X.sel(E)=='play' and X.act(E,'世界の中身')); pg.wait_for_timeout(600)
    ok('世界の板：基本は4項目＋見出し（くわしくは閉じている）', E("FE.PANEL")=='world' and E("document.querySelectorAll('#panel .sec').length")>=5 and E("document.querySelectorAll('#panel .sec.on').length")==0, E("document.querySelectorAll('#panel .pi').length")); pg.screenshot(path=O+'d_panel.png')
    tap('#panel [data-world=deep]'); pg.wait_for_timeout(1500); ok('深海へ（演出つき）→ 素材は液体', E("OB.S.world")=='deep' and E("OB.S.feel.mat")=='liquid' and 'm-liquid' in E("document.querySelector('#app').className"))
    tap('#panel [data-sec=els]'); ok('「中身を選ぶ」を開く → 深海の要素8個', E("document.querySelectorAll('#panel [data-k^=\"wel.\"]').length")==8)
    n0=E("FX.FXE.n"); tap('#panel [data-k=\"wel.jelly\"]'); ok('くらげを切る → 保存される', E("OB.S.wel['deep.jelly']")==0)
    pg.screenshot(path=O+'d_els.png')
    E("FE.closePanel()"); pg.wait_for_timeout(350); ok('0.29：閉じると編集の板に戻る', E("document.querySelector('.cx-onhome.on')!=null") and X.sel(E)=='play'); E("document.querySelector('#cxtop [data-cxt=done]').click()"); pg.wait_for_timeout(500)
    l=E("[FX.WD.deep.lan.x,FX.WD.deep.lan.y]"); E("FX.emptyTap({clientX:%f,clientY:%f,timeStamp:performance.now()})"%tuple(l)); pg.wait_for_timeout(200); ok('深海の夜：灯りに触れる → 正体', E("!!OB.S.found.lantern"), l)
    E("FX.pickWorld('garden')"); pg.wait_for_timeout(1300); night(13,3,10); ok('庭：4月は春', E("FX.SKY.sea()")==0)
    bg=E("[FX.WD.garden.bug.x,FX.WD.garden.bug.y]"); E("FX.emptyTap({clientX:%f,clientY:%f,timeStamp:performance.now()})"%tuple(bg)); pg.wait_for_timeout(150); ok('庭：ちょうに触れる → 逃げる', E("FX.WD.garden.bug.flee")>0 and E("!!OB.S.found.butterfly"))
    E("OB.S.wel['garden.plant']=1"); pg.mouse.click(200,300); pg.wait_for_timeout(1100); ok('庭：花を植える（真下の地面）', E("OB.S.flowers.length")==1 and E("!!OB.S.found.bloom")); pg.screenshot(path=O+'d_garden.png')
    night(21,6,10); pg.wait_for_timeout(300); ok('庭：夏の夜はほたる', E("!!OB.S.found.firefly")); pg.screenshot(path=O+'d_firefly.png')
    night(21); E("FX.pickWorld('city')"); pg.wait_for_timeout(1300); a=E("FX.WD.city.ant()")
    for i in range(3): pg.mouse.click(*a); pg.wait_for_timeout(150)
    ok('電脳街：アンテナの先を3回 → ひみつの通信', E("!!OB.S.found.signal") and E("FX.WD.city.sg.show")>0, a); pg.wait_for_timeout(1500); pg.screenshot(path=O+'d_city.png')
    sg=E("(()=>{const s=FX.WD.city.signs[0];return [s.b.x+s.b.w/2,s.y,s.h]})()"); pg.mouse.click(sg[0],sg[1]); pg.wait_for_timeout(150); ok('電脳街：看板の色が変わる', E("FX.WD.city.signs[0].h")!=sg[2])
    E("FX.pickWorld('base')"); pg.wait_for_timeout(1300); P=E("FX.WD.base.P")
    pg.mouse.click(P['gear'][0],P['gear'][1]); pg.wait_for_timeout(120); ok('秘密基地：歯車に触れる → 勢いで回る', E("FX.WD.base.av")>3, E("FX.WD.base.av"))
    l0=E("OB.S.lamps[0]"); pg.mouse.click(P['lamp'][0],P['lamp'][1]); pg.wait_for_timeout(120); ok('秘密基地：ランプの色が変わって保存', E("OB.S.lamps[0]")!=l0)
    pg.mouse.click(P['hatch'][0]+30,P['hatch'][1]+20); pg.wait_for_timeout(700); ok('秘密基地：隠し扉が開く', E("FX.WD.base.hat.o")>.8 and E("!!OB.S.found.hatch")); pg.screenshot(path=O+'d_base.png')
    pg.mouse.click(P['g1'][0],P['g1'][1]); pg.wait_for_timeout(150); ok('計器に触れる → 読めた値だけを出す', ('電池' in E("FX.FXE.lbl.join()")), E("FX.FXE.lbl.join()"))
    E("FX.pickWorld('plain')"); pg.wait_for_timeout(1300); ok('世界を一巡り（6つ）', E("!!OB.S.found.traveler")); ok('静か：粒は5個以下', E("FX.FXE.n")<=5, E("FX.FXE.n"))
    # ── 相棒
    E("OB.S.pet=1;FX.FXE.sync()"); pg.wait_for_timeout(700); pp=E("[FX.PET.p.px,FX.PET.p.py]"); ok('相棒が描かれる', pp[0] is not None, pp)
    fr=E("(()=>{const p=FX.PET.p,pgs=OB.S.pages[0];let hit=false;pgs.forEach((it,i)=>{if(it){const c=i%4,r=Math.floor(i/4)+2,x=10+(c+.5)*92.5,y=10+(r+.5)*117.3;if(Math.abs(x-p.tx)<40&&Math.abs(y-p.ty)<50)hit=true}});return hit})()"); ok('相棒はアイコンの無いマスを選ぶ', not fr)
    pg.mouse.click(*pp); pg.wait_for_timeout(150); ok('相棒を押す → 跳ねて喜ぶ', E("FX.PET.p.hop")>0 and E("FX.PET.p.joy")>0)
    night(2); pg.wait_for_timeout(1200); ok('夜中は寝る', E("FX.PET.p.st")=='sleep', E("FX.PET.p.st")); night(14)
    pg.wait_for_timeout(600); ok('朝になると起きる', E("FX.PET.p.st")!='sleep', E("FX.PET.p.st"))
    E("OB.S.petAuto=1"); forms=[E("(OB.S.world=%r,FX.PET.form())"%w) for w in ['night','deep','garden','city','plain']]; ok('世界ごとに姿が変わる', forms==['star','jelly','kodama','mech','orb'], forms); E("OB.S.world='plain';OB.S.petAuto=0")
    # ── 場面・演出
    E("FX.pickWorld('night')"); pg.wait_for_timeout(1300); E("FX.sceneSave('夜')"); E("FX.pickWorld('garden')"); pg.wait_for_timeout(1200)
    E("OB.S.tr='grain'"); E("FX.sceneApply(0)"); pg.wait_for_timeout(350); mid=E("getComputedStyle(document.querySelector('#trans')).display"); pg.screenshot(path=O+'d_trans.png'); pg.wait_for_timeout(1600)
    ok('場面の切替：演出が出て、終わると消える', mid=='block' and E("getComputedStyle(document.querySelector('#trans')).display")=='none' and E("OB.S.world")=='night')
    for st in ['light','depth','curtain']:
        E("OB.S.tr=%r"%st); E("FX.sceneApply(0)"); pg.wait_for_timeout(2000)
    ok('演出4種とも終わった後に画面が残らない', E("getComputedStyle(document.querySelector('#trans')).display")=='none' and E("getComputedStyle(document.querySelector('#pages')).opacity")=='1')
    ok('ひとつ前に戻せる', E("!!FX.UNDO"))
    E("FX.sampleApply(5)"); pg.wait_for_timeout(2000); ok('見本「司令室」：配置はそのまま・世界と字だけ変わる', E("OB.S.world")=='base' and E("OB.S.ckFont")=='dseg7' and E("OB.S.pages[0].filter(i=>i).length")>=8); pg.screenshot(path=O+'d_sample.png')
    # ── 時計の字
    ok('時計の字：100種以上を同梱', E("FX.CKF.length")>=100, E("FX.CKF.length"))
    ld=E("(async()=>{await document.fonts.load(\"40px 'ck-dseg7'\",'12:34');await document.fonts.load(\"40px 'ck-bungee-shade'\",'12:34');return document.fonts.check(\"40px 'ck-dseg7'\",'12:34')&&document.fonts.check(\"40px 'ck-bungee-shade'\",'12:34')})()"); ok('字が実際に読み込まれる（通信なし・埋め込み）', ld)
    ok('時計に適用されている', 'ck-dseg7' in E("getComputedStyle(document.querySelector('#clock b')).fontFamily"))
    hold(*e); c=E("(()=>{const r=document.querySelector('#clock b').getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]})()"); pg.mouse.click(*c); pg.wait_for_timeout(500); ok('編集中に時計を押す → 字を選ぶ一覧', X.sel(E)=='clock' and E("document.querySelectorAll('.cx-onhome [data-ckf]').length")>5, E("document.querySelectorAll('.cx-onhome [data-ckf]').length")); pg.wait_for_timeout(400); pg.screenshot(path=O+'d_font.png')
    print(E("[...document.querySelectorAll('.cx-onhome [data-fc]')].map(x=>x.dataset.fc).join('|')")); E("document.querySelector('.cx-onhome [data-fc=\"遊び\"]').click()"); pg.wait_for_timeout(300); E("document.querySelector('.cx-onhome [data-ckf=monoton]').click()"); pg.wait_for_timeout(300); ok('字を選ぶ → すぐ変わる・保存', E("OB.S.ckFont")=='monoton' and 'ck-monoton' in E("getComputedStyle(document.querySelector('#clock b')).fontFamily")); pg.wait_for_timeout(300); pg.screenshot(path=O+'d_font2.png')
    E("document.querySelector('#cxtop [data-cxt=done]').click()"); pg.wait_for_timeout(400)
    # ── 軽さ
    E("OB.S.amb='off';FX.FXE.sync()"); ok('動きの量 なし → 何も描かない', E("FX.FXE.kind")=='' )
    E("OB.S.amb='std';OB.S.motion=0;FX.FXE.sync()"); pg.wait_for_timeout(300); t1=E("FX.FXE.T"); pg.wait_for_timeout(500); ok('動かす を切る → 静止画（時間が進まない）', E("FX.FXE.T")==t1, t1); E("OB.S.motion=1;FX.FXE.sync()")
    t1=E("FX.FXE.T"); pg.wait_for_timeout(400); ok('戻すと動く', E("FX.FXE.T")>t1)
    ok('描画の負担（1コマ）', E("FX.FXE.cost")<8, '%.2f ms'%E("FX.FXE.cost"))
    pg.reload(); pg.wait_for_timeout(900); ok('再読み込みしても残る（世界・字・場面・見つけた物・花）', E("OB.S.world")=='base' and E("OB.S.ckFont")=='monoton' and E("OB.S.scenes.length")==1 and E("Object.keys(OB.S.found).length")>=14 and E("OB.S.flowers.length")==1, E("Object.keys(OB.S.found).length"))
    ok('エラーなし', not errs, errs)
    b.close()
print('RESULT',sum(R),'/',len(R))
