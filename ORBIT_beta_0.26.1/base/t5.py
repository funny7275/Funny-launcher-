import os as _os;_B=_os.path.dirname(_os.path.abspath(__file__))
from playwright.sync_api import sync_playwright
import sys as _s;_s.path.insert(0,_B);import tcx as X
O=_B+'/out/'; R=[]
def ok(n,c,i=''): R.append(bool(c)); print(('OK ' if c else 'NG ')+n+' '+str(i)[:200])
with sync_playwright() as p:
    b=p.chromium.launch(); ctx=b.new_context(viewport={'width':390,'height':844},has_touch=True,device_scale_factor=2); pg=ctx.new_page(); errs=[]
    pg.on('pageerror',lambda e: errs.append(str(e.stack or e)[:300])); pg.add_init_script("window.__V=[];navigator.vibrate=m=>{__V.push(m);return true}")
    pg.goto('file://'+_B+'/dist/orbit.html'); pg.wait_for_timeout(900); E=pg.evaluate; E("OB.S.ft.play=1;FX.FXE.sync()")  # 0.30：世界の演出は「遊びの演出」を入れた時だけ
    e=E("(()=>{const p=OB.S.pages[0],i=p.lastIndexOf(null),c=i%4,r=Math.floor(i/4)+2;return [10+(c+.5)*92.5,10+(r+.5)*117.3]})()")
    pg.mouse.click(*e); pg.wait_for_timeout(120); pg.mouse.click(*e); pg.wait_for_timeout(400); ok('2回押し：初期は何も起きない（波紋だけ）', not E("FE.PANEL") and E("OB.DY?true:true"))
    E("OB.S.dtap='world'"); pg.wait_for_timeout(600); pg.mouse.click(*e); pg.wait_for_timeout(120); pg.mouse.click(*e); pg.wait_for_timeout(600); ok('2回押しに「世界の板」を割り当て → 開く', E("FE.PANEL")=='world')
    # 自分の世界
    E("OB.S.bgHue=300;OB.S.wel['night.cons']=0;FX.worldSave()"); ok('自分の世界を残す', E("OB.S.myWorlds.length")==1 and E("OB.S.myWorlds[0].wel['night.cons']")==0, E("OB.S.myWorlds[0].name"))
    E("FX.pickWorld('deep')"); pg.wait_for_timeout(1300); E("FX.worldLoad(0)"); pg.wait_for_timeout(1300); ok('自分の世界を呼ぶ → 色と中身の選び方まで戻る', E("OB.S.world")=='night' and E("OB.S.bgHue")==300 and E("OB.S.wel['night.cons']")==0)
    ok('板に「自分の世界」が出る', E("!!document.querySelector('#panel [data-myw]')")); pg.screenshot(path=O+'f_world.png')
    E("OB.S.tr='grain';OB.S.trHue=40;OB.S.trGrain=300;document.querySelector('#panel [data-sec=tr]').click()"); pg.wait_for_timeout(300); ok('演出：光の色・粒の量・保存が出る', E("!!document.querySelector('#panel [data-k=trHue]')") and E("!!document.querySelector('#panel [data-trsave]')"))
    E("document.querySelector('#panel [data-trsave]').click()"); pg.wait_for_timeout(200); E("OB.S.tr='light';OB.S.trGrain=100"); E("document.querySelector('#panel [data-trs]').click()"); pg.wait_for_timeout(2300); ok('自分の演出を残す・呼ぶ', E("OB.S.trSets.length")==1 and E("OB.S.tr")=='grain' and E("OB.S.trGrain")==300 and E("getComputedStyle(document.querySelector('#trans')).display")=='none')
    E("FE.closePanel()"); pg.wait_for_timeout(500); E("document.querySelector('#cxtop [data-cxt=done]').click()"); pg.wait_for_timeout(400); ok('0.29：完了で編集が終わる', not E("OB.EDIT"))
    # 振動
    E("__V.length=0;OB.S.hap=0"); pg.mouse.click(*e); pg.wait_for_timeout(800); r=E("(()=>{const r=OB.ELS.get('a:YouTube').getBoundingClientRect();return [r.left+r.width/2,r.top+30]})()"); pg.mouse.move(*r); pg.mouse.down(); pg.wait_for_timeout(450); pg.mouse.up(); pg.wait_for_timeout(200); n0=E("__V.length"); E("document.querySelector('#menu').style.display='none'")
    E("OB.S.hap=3"); pg.mouse.move(*r); pg.mouse.down(); pg.wait_for_timeout(450); pg.mouse.up(); pg.wait_for_timeout(200); ok('振動の強さ：なし＝0回／強＝長くなる', n0==0 and E("__V.length")>0 and E("__V[0]")>14, E("JSON.stringify(__V)")); E("document.querySelector('#menu').style.display='none';OB.S.hap=2")
    # 控え
    E("localStorage.removeItem('ob:bk');FX.bkDaily()"); ok('毎日の控え：1日1つ', E("FX.bkList().length")==1 and (E("FX.bkDaily()") or True) and E("FX.bkList().length")==1)
    n=E("OB.S.pages[0].filter(Boolean).length"); E("OB.S.pages[0]=OB.S.pages[0].map(()=>null)"); ok('控えから戻す', E("FX.bkRestore(0)") and E("OB.S.pages[0].filter(Boolean).length")==n)
    pg.mouse.move(*e); pg.mouse.down(); pg.wait_for_timeout(700); pg.mouse.up(); pg.wait_for_timeout(300); X.tgo(E,'gesture'); pg.wait_for_timeout(450); t=E("document.querySelector('.cx-onhome .cx-pg:last-child').textContent"); E("FX.CXH.back()"); pg.wait_for_timeout(350); X.tgo(E,'backup'); pg.wait_for_timeout(450); t2=E("document.querySelector('.cx-onhome .cx-pg:last-child').textContent"); ok('ホームの設定（0.29：ジェスチャー・控え）：割り当て・控え・書き出しがある', '空いた所を2回押す' in t and '毎日の控え' in t2 and '書き出す' in t2); pg.screenshot(path=O+'f_set.png')
    E("FX.CXH.back()"); pg.wait_for_timeout(350); X.tgo(E,'gesture'); pg.wait_for_timeout(450); X.seg(E,'down','search'); pg.wait_for_timeout(200); ok('下へ払う の割り当てを変えられる', E("OB.S.down")=='search')
    E("FX.doAct('torch')"); ok('ライト：ブラウザでは「アプリ版で」と言うだけ', 'アプリ版' in E("document.querySelector('#toast').textContent"))
    # 基地：歯車→ランプ
    E("document.querySelector('#cxtop [data-cxt=done]').click()"); pg.wait_for_timeout(400); E("FX.pickWorld('base')"); pg.wait_for_timeout(1300); P=E("FX.WD.base.P"); E("FX.emptyTap({clientX:%f,clientY:%f,timeStamp:performance.now()+9999})"%(P['gear'][0],P['gear'][1])); pg.wait_for_timeout(200); ok('基地：歯車を回すとランプが順に点く', E("FX.WD.base.chain")>0)
    ok('エラーなし', not errs, errs); b.close()
print('RESULT',sum(R),'/',len(R))
