import os as _os;_B=_os.path.dirname(_os.path.abspath(__file__))
# 0.29：作り直した Studio（舞台＋同じ板）。前の t8 と同じ事を、新しい作りで確かめる
#   変える → 舞台にすぐ映る → ホームの保存とホームに入る（配置は消さない）／試し書きの時だけ「適用」まで入らない
from playwright.sync_api import sync_playwright
import json,sys as _s;_s.path.insert(0,_B);import tcx as X
O=_B+'/out/'; R=[]
def ok(n,c,i=''): R.append(bool(c)); print(('OK ' if c else 'NG ')+n+' '+str(i)[:220])
with sync_playwright() as p:
    b=p.chromium.launch(); ctx=b.new_context(viewport={'width':390,'height':844},has_touch=True,device_scale_factor=2)
    h=ctx.new_page(); herr=[]; h.on('pageerror',lambda e: herr.append(str(e.stack or e)[:300])); h.goto('http://127.0.0.1:8765/orbit.html'); h.wait_for_timeout(1000); H=h.evaluate
    H("FX.sceneSave('朝の場面')"); scAt=H("OB.S.scenes[0].at")
    st=ctx.new_page(); errs=[]; st.on('pageerror',lambda e: errs.append(str(e.stack or e)[:300])); st.goto('http://127.0.0.1:8765/studio.html'); st.wait_for_timeout(1800); E=st.evaluate
    pv=lambda js: E("document.querySelector('#pv').contentWindow.eval(%r)"%js)
    LS=lambda k: E("JSON.parse(localStorage.getItem('ob:s'))[%r]"%k)
    PG="document.querySelector('.cx-sh.on .cx-pg:last-child')"
    ok('Studio が開き、舞台（本物のホーム）の準備ができる', E("STUDIO.PVREADY") and not errs, errs)
    ok('舞台は保存しない作り（PREVIEW）', pv("PREVIEW")==True and pv("document.documentElement.classList.contains('pv')"))
    ok('前の Studio の形（分類の札・長い一覧・下の適用の帯）は無い', E("!document.querySelector('#pg,#bar,.cat,.grp')") and E("!!document.querySelector('#phone #pv')") and E("!!document.querySelector('.cx-sh.on')"))
    ok('初めは目次（探す・いまの一文・まとまり）', E(PG+".querySelector('[data-cxq]')!=null") and E(PG+".querySelector('.cx-now')!=null") and E(PG+".querySelectorAll('[data-tgo]').length")>=20)
    ok('初期の状態ではパフォーマンスが分かる', E("STUDIO.perfOf()") in ('hq','bal','perf','bat','custom'), E("STUDIO.perfOf()"))
    # つまみ → 舞台 → 保存とホーム
    E("STUDIO.nav('icon')"); st.wait_for_timeout(500); X.sw(E,'labels'); st.wait_for_timeout(120)
    ok('つまみを切る → 舞台に すぐ映る', E("STUDIO.val('labels')")==0 and pv("FX.CX.v('labels')")==0)
    st.wait_for_timeout(600); h.wait_for_timeout(300)
    ok('少し置いてホームの保存とホームに入る（「適用」は要らない）', LS('labels')==0 and H("OB.S.labels")==0 and E("STUDIO.PEND.size")==0)
    ok('上の帯に「この回の変更 1」', '1' in E("document.querySelector('[data-tl=cmp]').textContent") and not E("document.querySelector('[data-tl=undo]').disabled"))
    E("document.querySelector('[data-tl=undo]').click()"); st.wait_for_timeout(700); h.wait_for_timeout(200)
    ok('↶ → 舞台・保存・ホームが全部戻る', E("STUDIO.val('labels')")!=0 and pv("FX.CX.v('labels')")!=0 and LS('labels')!=0 and H("OB.S.labels")!=0)
    E("document.querySelector('[data-tl=redo]').click()"); st.wait_for_timeout(200); ok('↷ でやり直す', E("STUDIO.val('labels')")==0)
    v=X.slide(E,'isz',62); st.wait_for_timeout(250)
    ok('すべらせる → 数字と舞台が変わる', E("STUDIO.val('isz')")==62 and '62' in E(PG+".querySelector('[data-rng=isz] output').textContent") and pv("FX.CX.v('isz')")==62, v)
    ok('変更の数が出る（2件）', '2' in E("document.querySelector('[data-tl=cmp]').textContent"), E("document.querySelector('[data-tl=cmp]').textContent"))
    # ホームで配置を動かしてから変えても、配置は消さない
    H("const a=OB.S.pages[0];const i=a.findIndex(x=>x&&x.t==='a');const j=a.lastIndexOf(null);a[j]=a[i];a[i]=null;localStorage.setItem('ob:s',JSON.stringify(OB.S))"); lay=H("JSON.stringify(OB.S.pages)")
    st.wait_for_timeout(300); ok('ホームで動かした配置を Studio が読み直す', json.dumps(E("STUDIO.D.pages"),ensure_ascii=False,separators=(',',':'))==lay)
    X.seg(E,'ish','ci'); st.wait_for_timeout(800); h.wait_for_timeout(300)
    ok('変えると保存とホームに入る', LS('ish')=='ci' and LS('isz')==62 and H("OB.S.ish")=='ci' and H("OB.S.isz")==62, [LS('ish'),H("OB.S.isz")])
    ok('変えても、ホームで動かした配置はそのまま', H("JSON.stringify(OB.S.pages)")==lay and json.dumps(LS('pages'),ensure_ascii=False,separators=(',',':'))==lay)
    # 比べる（押し続ける）
    E("STUDIO.cmpOn()"); st.wait_for_timeout(300); ok('比べる：Studio を開いた時の姿を舞台に映す', pv("FX.CX.v('isz')")!=62 and E("document.querySelector('#app').classList.contains('cmp')"))
    E("STUDIO.cmpOff()"); st.wait_for_timeout(300); ok('離すと今の姿', pv("FX.CX.v('isz')")==62 and LS('isz')==62)
    # 舞台の物を押す → 輪とその物の設定
    pt=E("(()=>{const f=document.querySelector('#pv'),r=f.getBoundingClientRect(),d=f.contentDocument.querySelector('#dock').getBoundingClientRect(),s=r.width/innerWidth;return [r.left+(d.left+d.width/2)*s,r.top+(d.top+d.height/2)*s]})()")
    st.mouse.click(*pt); st.wait_for_timeout(700)
    ok('舞台のドックを押す → 板がドックに・舞台に輪', E("STUDIO.SEL&&STUDIO.SEL.tid")=='dock' and E(PG+".querySelector('.cx-hd[data-tid=dock]')!=null") and pv("FX.CXH.ring.el.classList.contains('on')"))
    pt=E("(()=>{const f=document.querySelector('#pv'),r=f.getBoundingClientRect(),d=f.contentDocument.querySelector('#clock b').getBoundingClientRect(),s=r.width/innerWidth;return [r.left+(d.left+d.width/2)*s,r.top+(d.top+d.height/2)*s]})()")
    st.mouse.click(*pt); st.wait_for_timeout(700); ok('時計を押す → 時計に移る', E("STUDIO.SEL.tid")=='clock')
    st.screenshot(path=O+'s_clock.png')
    # 時計の字
    ok('時計の字の一覧（108種・分類）', E("document.querySelectorAll('.cx-sh.on [data-fc]').length")>=6 and E("document.querySelectorAll('.cx-sh.on [data-ckf]').length")>3)
    f0=E("STUDIO.val('ckFont')"); E("document.querySelectorAll('.cx-sh.on [data-ckf]')[2].click()"); st.wait_for_timeout(700); ok('字を選ぶ → 舞台とホームの保存', E("STUDIO.val('ckFont')")!=f0 and pv("FX.CX.v('ckFont')")==E("STUDIO.val('ckFont')") and LS('ckFont')==E("STUDIO.val('ckFont')"))
    E("document.querySelector('[data-tl=undo]').click()"); st.wait_for_timeout(600)
    # 探す
    E("STUDIO.back()"); st.wait_for_timeout(400); ok('戻る → 目次', E("STUDIO.SEL")==None and E(PG+".querySelector('[data-cxq]')!=null"))
    E("(()=>{const i=document.querySelector('.cx-sh.on [data-cxq]');i.value='ぼかし';i.dispatchEvent(new Event('input',{bubbles:true}))})()"); st.wait_for_timeout(400)
    t=E(PG+".querySelector('.cx-res').textContent"); ok('設定を探す：「ぼかし」→ その場で触れる部品', 'ぼかし' in t and E(PG+".querySelectorAll('.cx-res [data-sw],.cx-res [data-seg],.cx-res [data-rng]').length")>0, t[:80])
    E(PG+".querySelector('.cx-res [data-tgo]').click()"); st.wait_for_timeout(600); ok('結果の「どこ」を押す → その対象へ', E("STUDIO.SEL")!=None, E("JSON.stringify(STUDIO.SEL)"))
    E("STUDIO.back()"); st.wait_for_timeout(300)
    # 一式
    E("STUDIO.nav('preset')"); st.wait_for_timeout(500); E(PG+".querySelector('[data-pre=scifi]').click()"); st.wait_for_timeout(800); h.wait_for_timeout(1500)
    ok('一式 Sci-Fi（世界・字・素材）→ 舞台とホーム', E("STUDIO.val('world')")=='city' and E("STUDIO.val('ckFont')")=='orbitron' and E("STUDIO.val('feel.mat')")=='metal' and pv("FX.CX.v('world')")=='city' and H("OB.S.world")=='city' and 'ck-orbitron' in H("getComputedStyle(document.querySelector('#clock b')).fontFamily"))
    ok('一式は配置に触れない', json.dumps(LS('pages'),ensure_ascii=False,separators=(',',':'))==lay)
    st.screenshot(path=O+'s_preset.png')
    E(PG+".querySelector('[data-pre=\"+\"]').click()"); st.wait_for_timeout(300); E("document.querySelector('#cxdlg input').value='わたしのSF'"); E("document.querySelector('#cxdlg [data-dl=\"0\"]').click()"); st.wait_for_timeout(400)
    ok('いまの設定を自作の一式に保存', LS('presets') and LS('presets')[-1]['name']=='わたしのSF' and 'pages' not in LS('presets')[-1]['v'], LS('presets') and LS('presets')[-1]['name'])
    # 軽さ
    E("STUDIO.nav('perf')"); st.wait_for_timeout(500); E(PG+".querySelector('[data-perf=bat]').click()"); st.wait_for_timeout(700); h.wait_for_timeout(300)
    ok('省電力 → 背景なし・止める', E("STUDIO.val('amb')")=='off' and E("STUDIO.val('motion')")==0 and E("STUDIO.perfOf()")=='bat')
    ok('ホームの背景が止まる', H("FX.FXE.kind")=='')
    E(PG+".querySelector('[data-perf=bal]').click()"); st.wait_for_timeout(600)
    # すべての機能
    E("STUDIO.nav('feats')"); st.wait_for_timeout(500); X.sw(E,'ft.anim'); X.sw(E,'ft.secrets'); st.wait_for_timeout(800); h.wait_for_timeout(300)
    ok('機能：アニメーションを切る → ホームで動きが0に', H("FX.RM")==True and H("document.querySelector('#app').classList.contains('rm')"))
    c=H("(()=>{const r=document.querySelector('#clock b').getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]})()")
    for i in range(5): h.mouse.click(*c); h.wait_for_timeout(100)
    h.wait_for_timeout(300); ok('機能：小さな秘密を切る → 時計5回でも何も起きない', not H("OB.S.found&&OB.S.found.shower"))
    ok('切っても設定は残る（秘密の記録などは消えない）', 'found' in H("Object.keys(OB.S).join()"))
    X.sw(E,'ft.anim'); X.sw(E,'ft.secrets'); st.wait_for_timeout(800); h.wait_for_timeout(300); ok('入れ直すと元どおり', H("FX.RM")==False)
    # マス目
    E("STUDIO.nav('layout')"); st.wait_for_timeout(500); n0=H("OB.S.pages.flat().filter(x=>x&&x.t!=='s').length"); E(PG+".querySelector('[data-grid=\"5x5\"]').click()"); st.wait_for_timeout(500)
    ok('マス目 5×5 → 舞台で並べ直し', pv("OB.S.cols")==5 and pv("OB.S.pages[0].length%5")==0, pv("OB.S.pages[0].length"))
    st.wait_for_timeout(500); h.wait_for_timeout(500); ok('ホームも5列・アイコンは減らない', H("OB.S.cols")==5 and H("OB.S.pages.flat().filter(x=>x&&x.t!=='s').length")==n0, [n0,H("OB.S.pages.flat().filter(x=>x&&x.t!=='s').length")]); h.screenshot(path=O+'s_home5.png')
    E(PG+".querySelector('[data-grid=\"4x6\"]').click()"); st.wait_for_timeout(700)
    # 自動切り替え
    H("FX.pickWorld('garden')"); h.wait_for_timeout(1300); st.wait_for_timeout(300); E("STUDIO.nav('auto')"); st.wait_for_timeout(500)
    ok('自動切り替え：ホームの決まりの画面への入口と、決まりの一覧', '決まり・モード・履歴を開く' in E(PG+".textContent"))
    hh=H("new Date().getHours()"); E("CX.put({auto:Object.assign({},CX.v('auto')||{},{rules:[{id:777,name:'いま',on:1,conds:[{type:'time',from:'%02d:00',to:'%02d:59',days:[]}],acts:[{type:'scene',at:%d}],back:0}]})})"%(hh,hh,scAt)); st.wait_for_timeout(200); X.sw(E,'auto.on'); st.wait_for_timeout(800)
    ok('決まりが入る', E("STUDIO.D.auto.rules.length")==1 and E("STUDIO.val('auto.on')")==1 and LS('auto')['on']==1)
    h.wait_for_timeout(300); H("FX.autoRun('now')"); h.wait_for_timeout(1800)
    ok('ホーム：いまの時刻に当てはまる → 場面に切り替わる', H("OB.S.auto.cur")==777 and H("OB.S.world")=='night', [H("OB.S.auto.cur"),H("OB.S.world")])
    st.wait_for_timeout(300); X.sw(E,'auto.lock'); st.wait_for_timeout(800); h.wait_for_timeout(300); ok('手動で固定 → 自動は止まる', H("OB.S.auto.lock")==1)
    ok('時刻の決まり：夜をまたぐ時間（22:00〜6:00）', H("FX.ruleHit({type:'time',from:'22:00',to:'06:00'},new Date(2026,0,1,23,0),null)") and H("FX.ruleHit({type:'time',from:'22:00',to:'06:00'},new Date(2026,0,1,3,0),null)") and not H("FX.ruleHit({type:'time',from:'22:00',to:'06:00'},new Date(2026,0,1,12,0),null)"))
    # 控え
    E("STUDIO.nav('backup')"); st.wait_for_timeout(500); E(PG+".querySelector('[data-bk=add]').click()"); st.wait_for_timeout(300); keep=json.dumps(LS('pages')); H("OB.S.pages[0]=OB.S.pages[0].map(()=>null);localStorage.setItem('ob:s',JSON.stringify(OB.S))"); st.wait_for_timeout(300)
    E("document.querySelectorAll('.cx-sh.on [data-bk^=\"go:\"]')[0].click()"); st.wait_for_timeout(300); E("document.querySelector('#cxdlg [data-dl=\"0\"]').click()"); st.wait_for_timeout(900)
    ok('控えから戻す（戻す前も自動で控える）→ ホームに戻る', json.dumps(LS('pages'))==keep and H("OB.S.pages[0].some(Boolean)") and E("JSON.parse(localStorage.getItem('ob:bk2'))[0].n")=='戻す前のホーム')
    # 試し書き（前の「下書き→適用」が好きな人向け）
    E("STUDIO.nav('about')"); st.wait_for_timeout(500); E(PG+".querySelector('[data-pref=draft]').click()"); st.wait_for_timeout(200)
    E("STUDIO.nav('icon')"); st.wait_for_timeout(500); b0=LS('badge'); X.sw(E,'badge'); st.wait_for_timeout(700)
    ok('試し書き：舞台には映るが、ホームにはまだ入らない', pv("FX.CX.v('badge')")==E("STUDIO.val('badge')") and LS('badge')==b0 and E("STUDIO.PEND.size")==1)
    ok('上の帯が「適用」になる', '適用' in E("document.querySelector('[data-tl=cmp]').textContent"))
    E("STUDIO.back()"); st.wait_for_timeout(300); E("STUDIO.SH.snap('peek')"); st.wait_for_timeout(300); E("STUDIO.back()"); st.wait_for_timeout(400)
    ok('試し書きがあるまま閉じようとすると聞く', E("!!document.querySelector('#cxdlg')") and '適用' in E("document.querySelector('#cxdlg').textContent")); st.screenshot(path=O+'s_ask.png'); E("document.querySelector('#cxdlg .q').click()"); st.wait_for_timeout(300)
    box=E("(()=>{const r=document.querySelector('[data-tl=cmp]').getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]})()"); st.mouse.click(*box); st.wait_for_timeout(400)
    ok('「適用」を押す → ホームに入る', LS('badge')!=b0 and E("STUDIO.PEND.size")==0)
    E("STUDIO.nav('about')"); st.wait_for_timeout(500); E(PG+".querySelector('[data-pref=draft]').click()"); st.wait_for_timeout(200)
    # 見本の動き・ホームから Studio の対象へ
    E("STUDIO.nav('motion')"); st.wait_for_timeout(500); E(PG+".querySelector('[data-demo=drawer]').click()"); st.wait_for_timeout(600); ok('動きを試す → 舞台で再生', pv("OB.DY.t")<1 and not errs); st.screenshot(path=O+'s_demo.png')
    H("localStorage.setItem('ob:stgo','glass')"); st.wait_for_timeout(600); ok('ホームから「Studio で」→ その対象が開く（ob:stgo）', E("STUDIO.SEL&&STUDIO.SEL.tid")=='glass' and E("localStorage.getItem('ob:stgo')")==None)
    H("localStorage.setItem('ob:stgo','anim:spd')"); st.wait_for_timeout(600); ok('前の版の「分類:項目」も読める', E("STUDIO.SEL&&STUDIO.SEL.tid") in ('motion','wall','play'), E("JSON.stringify(STUDIO.SEL)"))
    # 変更の記録
    n=E("CX.sesEnd('studio')"); ok('この回は「変更の記録」に Studio として残る', n>0 and E("JSON.parse(localStorage.getItem('ob:cx')).hist[0].src")=='studio')
    ok('エラーなし（Studio・ホーム）', not errs and not herr, errs+herr)
    b.close()
print('RESULT',sum(R),'/',len(R))
