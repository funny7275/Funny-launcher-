"""ORBIT 9 総合進化 後半（モード・大事な通知・使い方・今日の軌跡・いまの輪・テーマ・設定の拡張・書き出しの壁紙）"""
from playwright.sync_api import sync_playwright
U = 'file:///home/claude/o9/dist/orbit9.html'
R = []
def ok(name, c, info=''):
    R.append((name, bool(c))); print(('OK ' if c else 'NG ') + name + ' ' + str(info)[:200])
GUARD = """(()=>{const P=Storage.prototype,g=P.getItem,s=P.setItem;window.__leg=[];P.getItem=function(k){if(this===localStorage&&!String(k).startsWith('o9:'))window.__leg.push('get:'+k);return g.call(this,k)};P.setItem=function(k,v){if(this===localStorage&&!String(k).startsWith('o9:'))window.__leg.push('set:'+k);return s.call(this,k,v)}})();"""
ev = lambda pg, js: pg.evaluate("js=>{const r=(0,eval)(js);return typeof r==='function'?null:r}", js)
with sync_playwright() as p:
    b = p.chromium.launch(); ctx = b.new_context(viewport={'width': 390, 'height': 844}, has_touch=True); ctx.add_init_script(GUARD); pg = ctx.new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e))); pg.goto(U); pg.wait_for_timeout(1600)
    ev(pg, "S.motion='off';saveS()")
    # ---- モード ----
    ok('場面にゲーム・勉強・仕事が増えた（8つ）', ev(pg, "SCENES.length") == 8)
    n0 = ev(pg, "homeIds().length"); ev(pg, "setScene('study')"); pg.wait_for_timeout(400)
    ok('勉強：ホームが学習とツールだけになる', ev(pg, "homeIds().every(id=>['学習','ツール'].includes(appBy(id).cat)||id==='ORBIT 設定')") and ev(pg, "homeIds().length") < n0, (n0, ev(pg, "homeIds().length")))
    ok('勉強：通知の数を隠す・上にモードの印', ev(pg, "S.ctl.quiet") == 1 and ev(pg, "!!$('#modechip')"))
    ok('GALAXY は全部のまま', ev(pg, "gxApps().length") >= n0)
    ev(pg, "sysAdd();S.modeX.game={cats:null,sys:S.sys.list[1].id};setScene('game')"); pg.wait_for_timeout(600)
    ok('ゲーム：決めた星系へ移る', ev(pg, "S.sys.cur") == 1)
    ev(pg, "setScene('normal')"); pg.wait_for_timeout(300); ok('通常に戻すと印が消える', ev(pg, "!$('#modechip')") and ev(pg, "homeIds().length") >= n0 - 1)
    ev(pg, "S.modeX.sleep={auto:[0,24]};S.modeAutoDone=null;modeAuto()"); pg.wait_for_timeout(300); ok('自動の時間：入る時間なら自動でその場面に', ev(pg, "S.ctl.scene") == 'sleep')
    ev(pg, "S.modeX.sleep={auto:null};modeAuto()"); pg.wait_for_timeout(300); ok('自動の時間：外れたら自動で通常に', ev(pg, "S.ctl.scene") == 'normal')
    ev(pg, "modeSheet('work')"); pg.wait_for_timeout(300); ok('モードの決まりを編集できる', ev(pg, "$$('.sheet [data-cat]').length") >= 7); ev(pg, "L.closeAll()"); pg.wait_for_timeout(200)
    # ---- 大事な通知 ----
    ev(pg, "S.ctl.quiet=1;S.ntPri=[];S.nt.items.forEach(n=>n.read=false);emit('state')"); a = ev(pg, "unreadAll()")
    app = ev(pg, "S.nt.items[0].app"); ev(pg, "S.ntPri=['%s'];emit('state')" % app); b2 = ev(pg, "unreadAll()")
    ok('大事な通知：静かな時でも選んだアプリの数は出る', a == 0 and b2 > 0 and ev(pg, "unreadOf('%s')" % app) > 0, (a, b2))
    ev(pg, "S.ctl.quiet=0;S.ntPri=[]")
    # ---- 使い方・軌跡・いまの輪 ----
    ev(pg, "S.useh=[];const h=Date.now();for(let d=0;d<7;d++)for(let i=0;i<6;i++)S.useh.push([h-d*864e5-i*6e5,['LINE','カメラ','LINE','マップ','LINE','カメラ'][i]]);saveS();emit('state')"); pg.wait_for_timeout(300)
    st = ev(pg, "const s=useStats(7);[s.per.join(),s.app[0][0],s.n]"); ok('使い方：7日・よく開くアプリ・回数（本物の記録）', st[1] == 'LINE' and st[2] == 42, st)
    ev(pg, "usageSheet()"); pg.wait_for_timeout(300); ok('使い方：棒グラフが出る', ev(pg, "$$('.us-bars span').length") == 7); ev(pg, "L.closeAll()"); pg.wait_for_timeout(200)
    ev(pg, "openScreen('timeline')"); pg.wait_for_timeout(500); ok('今日の軌跡：開いたアプリが時間の線に', ev(pg, "$$('.tl-i.k-app').length") >= 6); ev(pg, "closeScreen(true)"); pg.wait_for_timeout(300)
    ok('いまの輪：この時間によく開く3つ', ev(pg, "ctxPick().join()") == 'LINE,カメラ,マップ' and ev(pg, "$$('#ctxr .ctx-s').length") == 3, ev(pg, "ctxPick()"))
    ev(pg, "S.useh=S.useh.slice(0,8);emit('state')"); ok('いまの輪：記録が少ない時は出さない', ev(pg, "!$('#ctxr')"))
    # ---- テーマ ----
    ev(pg, "themeApply(THEMES[1])"); ok('テーマ：色・地・壁紙をまとめて', ev(pg, "S.accent") == '#5EC2E8' and ev(pg, "S.tone") == 'night' and ev(pg, "$('#wall').dataset.t") == 'color')
    ev(pg, "H.back(H.st.length)"); pg.wait_for_timeout(200); ok('テーマ：戻すで元通り', ev(pg, "S.accent") != '#5EC2E8')
    # ---- 設定の拡張 ----
    ev(pg, "change('テスト1',()=>{S.set.lp=600},{silent:true})")
    ev(pg, "histSheet()"); pg.wait_for_timeout(300); ok('変えた事の履歴が並ぶ', ev(pg, "$$('.sheet [data-tok]').length") >= 1); ev(pg, "L.closeAll()")
    ok('保存の内訳：設定の大きさを数える', ev(pg, "storeParts().s[1]") > 1000)
    ok('許可の一覧：アプリ版で要る物は点線', ev(pg, "PERMS.filter(p=>p[3]).length") >= 5)
    ok('記録（ログ）：起動が残る', ev(pg, "LOGS.some(l=>l[1]==='起動')"))
    ok('比べ表：HTML版とアプリ版', ev(pg, "CMP.length") >= 20)
    ev(pg, "S.exp.fx=0;setScene('focus')"); pg.wait_for_timeout(200); ok('試しの機能：派手な演出を切ると大きな文字を出さない', ev(pg, "!$('.md-fx')")); ev(pg, "S.exp.fx=1;setScene('normal')")
    ev(pg, "openScreen('archive')"); pg.wait_for_timeout(500); ev(pg, "$('.ap-tabs [data-v=\"save\"]').click()"); pg.wait_for_timeout(400)
    ok('設定の保存の部屋に「調べる」「ORBIT について」', ev(pg, "!!$('[data-it=\"hist\"]')&&!!$('[data-it=\"cmp\"]')"), ev(pg, "$$('[data-it]').map(e=>e.dataset.it).join()"))
    ev(pg, "closeScreen(true)"); pg.wait_for_timeout(300)
    # ---- 書き出しの壁紙 ----
    ev(pg, "localStorage.setItem(WPK(S.sys.list[0].id),'data:image/jpeg;base64,AAAA');S.set.bkWall=1")
    ok('書き出し：壁紙の写真も入る（設定が入の時）', ev(pg, "Object.keys(wpAll()).length") == 1)
    ok('ORBIT 7・8 の保存に触れない', not ev(pg, "window.__leg.length"), ev(pg, "window.__leg"))
    ok('誤り0', not errs, errs[:3])
    b.close()
print('RESULT', sum(1 for _, c in R if c), '/', len(R))
