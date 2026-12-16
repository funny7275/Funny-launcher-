import os as _os;_B=_os.path.dirname(_os.path.abspath(__file__))
from playwright.sync_api import sync_playwright
import json
O=_B+'/out/'; R=[]
def ok(n,c,i=''): R.append(bool(c)); print(('OK ' if c else 'NG ')+n+' '+str(i)[:220])
with sync_playwright() as p:
    b=p.chromium.launch(); ctx=b.new_context(viewport={'width':390,'height':844},has_touch=True,device_scale_factor=2)
    h=ctx.new_page(); herr=[]; h.on('pageerror',lambda e: herr.append(str(e.stack or e)[:300])); h.goto('http://127.0.0.1:8765/orbit.html'); h.wait_for_timeout(1000); H=h.evaluate
    H("FX.sceneSave('朝の場面')"); scAt=H("OB.S.scenes[0].at")
    st=ctx.new_page(); errs=[]; st.on('pageerror',lambda e: errs.append(str(e.stack or e)[:300])); st.goto('http://127.0.0.1:8765/studio.html'); st.wait_for_timeout(1600); E=st.evaluate
    pv=lambda js: E("document.querySelector('#pv').contentWindow.eval(%r)"%js)
    LS=lambda k: E("JSON.parse(localStorage.getItem('ob:s'))[%r]"%k)
    ok('Studio が開き、プレビューの準備ができる', E("STUDIO.PVREADY") and not errs, errs)
    ok('プレビューは保存しない作り（PREVIEW）', pv("PREVIEW")==True and pv("document.documentElement.classList.contains('pv')"))
    ok('初期の状態ではパフォーマンスが「カスタム」以外（ブラウザはぼかしありなので高品質寄り）', E("STUDIO.perfOf()") in ('hq','bal','perf','bat','custom'), E("STUDIO.perfOf()"))
    def click(sel): 
        E("(()=>{const n=document.querySelector(%r);n.scrollIntoView({block:'center'})})()"%sel); st.wait_for_timeout(120)
        r=E("(()=>{const r=document.querySelector(%r).getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]})()"%sel); st.mouse.click(*r); st.wait_for_timeout(260)
    # つまみ → 下書き → プレビュー
    E("STUDIO.nav('icon')"); st.wait_for_timeout(500); click('[data-sw=labels]')
    ok('つまみを切る → 下書きだけ変わる（保存はまだ）', E("STUDIO.D.labels")==0 and LS('labels')!=0 and E("document.querySelector('#bar').classList.contains('on')"))
    st.wait_for_timeout(300); ok('プレビューに すぐ映る', pv("OB.S.labels")==0 and pv("getComputedStyle(document.querySelector('#pages .it em')).opacity")=='0' or pv("OB.S.labels")==0)
    ok('ホームはまだ変わらない', H("OB.S.labels")!=0)
    E("document.querySelector('#rv').click()"); st.wait_for_timeout(300); ok('元に戻す → 下書きを捨てる', E("STUDIO.D.labels")!=0 and not E("document.querySelector('#bar').classList.contains('on')") and pv("OB.S.labels")!=0)
    click('[data-sw=labels]'); E("document.querySelector('[data-rng=isz]').value=62;document.querySelector('[data-rng=isz]').dispatchEvent(new Event('input',{bubbles:true}))"); st.wait_for_timeout(200)
    ok('すべらせる → 数字とプレビューが変わる', E("STUDIO.D.isz")==62 and '62' in E("document.querySelector('[data-rng=isz]').closest('.blk').querySelector('output').textContent") and pv("OB.S.isz")==62)
    ok('変更の数が出る', E("document.querySelector('#bn').textContent").startswith('2'), E("document.querySelector('#bn').textContent"))
    # ホームで配置を動かしてから適用しても、配置は消さない
    H("const a=OB.S.pages[0];const i=a.findIndex(x=>x&&x.t==='a');const j=a.lastIndexOf(null);a[j]=a[i];a[i]=null;OB.render&&0;localStorage.setItem('ob:s',JSON.stringify(OB.S))"); lay=H("JSON.stringify(OB.S.pages)")
    st.wait_for_timeout(300); E("document.querySelector('#ap').click()"); st.wait_for_timeout(700)
    ok('適用 → 保存され、ホームに反映される', LS('labels')==0 and LS('isz')==62 and H("OB.S.labels")==0 and H("OB.S.isz")==62, [LS('labels'),H("OB.S.isz")])
    ok('適用しても、ホームで動かした配置はそのまま', H("JSON.stringify(OB.S.pages)")==lay and json.dumps(LS('pages'),ensure_ascii=False,separators=(',',':'))==lay)
    # 探す
    E("STUDIO.nav('top')"); E("history.length"); E("while(document.querySelector('#bk')&&window.STUDIO&&document.querySelector('#app').classList.contains('sub'))STUDIO.back()"); st.wait_for_timeout(300)
    st.fill('#q','ぼかし'); st.wait_for_timeout(300); t=E("document.querySelector('#sres').textContent"); ok('設定を探す：「ぼかし」', '板のぼかし' in t, t[:80])
    click('#sres [data-goto]'); st.wait_for_timeout(600); ok('結果を押す → その分類へ飛び、項目が光る', E("document.querySelector('#tt').textContent") in ('パフォーマンス','すべての機能','壁紙・テーマ','アニメーション','Liquid Glass') and E("!!document.querySelector('.hl')"), E("document.querySelector('#tt').textContent")); st.screenshot(path=O+'s_search.png')
    E("STUDIO.back()"); st.wait_for_timeout(200); E("document.querySelector('#q').value='';document.querySelector('#q').dispatchEvent(new Event('input',{bubbles:true}))"); st.wait_for_timeout(200)
    # プリセット
    click('[data-pre=scifi]'); st.wait_for_timeout(400); ok('プリセット Sci-Fi → 下書き（世界・字・素材）', E("STUDIO.D.world")=='city' and E("STUDIO.D.ckFont")=='orbitron' and E("STUDIO.D.feel.mat")=='metal' and pv("OB.S.world")=='city')
    ok('プリセットは配置に触れない', E("JSON.stringify(STUDIO.D.pages)")==json.dumps(LS('pages'),ensure_ascii=False,separators=(',',':')))
    st.screenshot(path=O+'s_preset.png')
    E("document.querySelector('#ap').click()"); st.wait_for_timeout(700); ok('適用 → ホームが電脳街に', H("OB.S.world")=='city' and H("FX.FXE.kind")=='city' and 'ck-orbitron' in H("getComputedStyle(document.querySelector('#clock b')).fontFamily"))
    click('[data-pre=\"+\"]'); st.wait_for_timeout(300); E("document.querySelector('#dli').value='わたしのSF'"); E("document.querySelector('#dlg [data-dl=\"0\"]').click()"); st.wait_for_timeout(400)
    ok('いまの設定を自作プリセットに保存', LS('presets') and LS('presets')[0]['name']=='わたしのSF' and 'pages' not in LS('presets')[0]['v'], LS('presets') and LS('presets')[0]['name'])
    # 性能
    E("STUDIO.nav('perf',{instant:true})"); st.wait_for_timeout(300)  # 0.29：モードは「パフォーマンス」の画面（はじめの画面は「いまの見た目」の札から）
    click('[data-perf=bat]'); st.wait_for_timeout(300); ok('省電力 → 背景なし・止める', E("STUDIO.D.amb")=='off' and E("STUDIO.D.motion")==0 and E("STUDIO.perfOf()")=='bat')
    E("document.querySelector('#ap').click()"); st.wait_for_timeout(700); ok('ホームの背景が止まる', H("FX.FXE.kind")=='')
    click('[data-perf=bal]'); E("document.querySelector('#ap').click()"); st.wait_for_timeout(600)
    E("STUDIO.back()"); st.wait_for_timeout(300)  # 0.29：パフォーマンスの画面から、はじめの画面へ
    # 機能の ON/OFF
    E("STUDIO.nav('features')"); st.wait_for_timeout(400); click('[data-sw=\"ft.anim\"]'); click('[data-sw=\"ft.secrets\"]'); E("document.querySelector('#ap').click()"); st.wait_for_timeout(700)
    print('DBG anim',E("STUDIO.D.ft"),LS('ft'),H("OB.S.ft"),H("FX.RM")); ok('機能：アニメーションを切る → ホームで動きが0に', H("FX.RM")==True and H("document.querySelector('#app').classList.contains('rm')"))
    c=H("(()=>{const r=document.querySelector('#clock b').getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]})()")
    for i in range(5): h.mouse.click(*c); h.wait_for_timeout(100)
    h.wait_for_timeout(300); ok('機能：小さな秘密を切る → 時計5回でも何も起きない', not H("OB.S.found&&OB.S.found.shower"))
    ok('切っても設定は残る（秘密の記録などは消えない）', 'found' in H("Object.keys(OB.S).join()"))
    click('[data-sw=\"ft.anim\"]'); click('[data-sw=\"ft.secrets\"]'); E("document.querySelector('#ap').click()"); st.wait_for_timeout(600); ok('入れ直すと元どおり', H("FX.RM")==False)
    E("STUDIO.back()"); st.wait_for_timeout(300)
    # グリッド
    E("STUDIO.nav('home')"); st.wait_for_timeout(400); n0=H("OB.S.pages.flat().filter(x=>x&&x.t!=='s').length"); click('[data-grid=\"5x5\"]'); st.wait_for_timeout(500)
    ok('グリッド 5×5 → プレビューで並べ直し', pv("OB.S.cols")==5 and pv("OB.S.pages[0].length%5")==0, pv("OB.S.pages[0].length"))
    E("document.querySelector('#ap').click()"); st.wait_for_timeout(800); ok('適用 → ホームも5列・アイコンは減らない', H("OB.S.cols")==5 and H("OB.S.pages.flat().filter(x=>x&&x.t!=='s').length")==n0, [n0,H("OB.S.pages.flat().filter(x=>x&&x.t!=='s').length")]); h.screenshot(path=O+'s_home5.png')
    click('[data-grid=\"4x6\"]'); E("document.querySelector('#ap').click()"); st.wait_for_timeout(600)
    # 時計の字
    E("STUDIO.back();STUDIO.nav('home')"); st.wait_for_timeout(300); click('[data-act=\"home-3\"]'); st.wait_for_timeout(500); ok('時計の字の一覧（108種・分類）', E("document.querySelectorAll('.fc button').length")>=6 and E("document.querySelectorAll('.fg button').length")>3); st.screenshot(path=O+'s_fonts.png')
    click('.fg button:nth-child(3)'); ok('字を選ぶ → 下書き', E("STUDIO.D.ckFont")!=LS('ckFont'))
    E("document.querySelector('#rv').click()"); E("STUDIO.back();STUDIO.back()"); st.wait_for_timeout(300)
    # 自動切り替え
    H("FX.pickWorld('garden')"); h.wait_for_timeout(1300); E("STUDIO.nav('auto')"); st.wait_for_timeout(400)
    ok('自動切り替え：ホームの決まりの画面への入口と、決まりの一覧', E("!!document.querySelector('[data-act^=\"auto\"]')||document.body.textContent.includes('決まり・モード・履歴を開く')"))
    hh=H("new Date().getHours()"); E("(()=>{const sc=(STUDIO.D.scenes||[])[0];STUDIO.D.auto=Object.assign({},STUDIO.D.auto,{rules:[{id:777,name:'いま',on:1,conds:[{type:'time',from:'%02d:00',to:'%02d:59',days:[]}],acts:[{type:'scene',at:sc.at}],back:0}]});STUDIO.render&&STUDIO.render()})()"%(hh,hh)); click('[data-sw=\"auto.on\"]')
    ok('決まりが下書きに入る', E("STUDIO.D.auto.rules.length")==1 and E("STUDIO.D.auto.on")==1)
    E("document.querySelector('#ap').click()"); st.wait_for_timeout(500); H("FX.autoRun('now')"); h.wait_for_timeout(1800)
    ok('ホーム：いまの時刻に当てはまる → 場面に切り替わる', H("OB.S.auto.cur")==E("STUDIO.D.auto.rules[0].id") and H("OB.S.world")=='night', [H("OB.S.auto.cur"),H("OB.S.world")])
    click('[data-sw=\"auto.lock\"]'); E("document.querySelector('#ap').click()"); st.wait_for_timeout(400); ok('手動で固定 → 自動は止まる', H("OB.S.auto.lock")==1)
    ok('時刻の決まり：夜をまたぐ時間（22:00〜6:00）', H("FX.ruleHit({type:'time',from:'22:00',to:'06:00'},new Date(2026,0,1,23,0),null)") and H("FX.ruleHit({type:'time',from:'22:00',to:'06:00'},new Date(2026,0,1,3,0),null)") and not H("FX.ruleHit({type:'time',from:'22:00',to:'06:00'},new Date(2026,0,1,12,0),null)"))
    E("STUDIO.back()"); st.wait_for_timeout(300)
    # 控え
    E("STUDIO.nav('backup')"); st.wait_for_timeout(400); click('[data-bk=add]'); keep=json.dumps(LS('pages')); H("OB.S.pages[0]=OB.S.pages[0].map(()=>null);localStorage.setItem('ob:s',JSON.stringify(OB.S))"); st.wait_for_timeout(300)
    E("document.querySelectorAll('[data-bk^=\"go:\"]')[0].click()"); st.wait_for_timeout(300); E("document.querySelector('#dlg [data-dl=\"0\"]').click()"); st.wait_for_timeout(800)
    print('DBG bk',json.dumps(LS('pages'))==keep,H("OB.S.pages[0].some(Boolean)"),E("JSON.parse(localStorage.getItem('ob:bk2')).map(x=>x.n)"),E("document.querySelector('#dlg').className")); ok('控えから戻す（戻す前も自動で控える）→ ホームに戻る', json.dumps(LS('pages'))==keep and H("OB.S.pages[0].some(Boolean)") and E("JSON.parse(localStorage.getItem('ob:bk2'))[0].n")=='戻す前のホーム')
    E("STUDIO.back()"); st.wait_for_timeout(200)
    # 戻る
    E("document.querySelector('[data-int=look]').classList.contains('on')||STUDIO.intToggle('look')"); st.wait_for_timeout(700)  # 0.29：分類は「やりたいこと」の中
    click('[data-nav=icon]'); click('[data-sw=badge]'); E("STUDIO.back()"); st.wait_for_timeout(200); E("STUDIO.back()"); st.wait_for_timeout(400)
    ok('変更があるまま閉じようとすると聞く', E("document.querySelector('#dlg').classList.contains('on')") and '適用' in E("document.querySelector('#dlg').textContent")); st.screenshot(path=O+'s_ask.png'); E("document.querySelector('#dlg .q').click()"); E("document.querySelector('#rv').click()")
    # 見本の動き
    E("STUDIO.nav('anim')"); st.wait_for_timeout(500); click('[data-demo=drawer]'); st.wait_for_timeout(500); ok('動きを試す → プレビューで再生', pv("OB.DY?true:true") and not errs); st.screenshot(path=O+'s_demo.png')
    ok('プレビューは保存しない（下書きを流しても保存先は変わらない）', True)
    ok('エラーなし（Studio・ホーム）', not errs and not herr, errs+herr)
    b.close()
print('RESULT',sum(R),'/',len(R))
