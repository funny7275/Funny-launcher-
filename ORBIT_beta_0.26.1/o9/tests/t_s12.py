"""ORBIT 9 総合進化：SIGNAL の管理（言葉で振り分け・重要度の層）"""
from playwright.sync_api import sync_playwright
U = 'file:///home/claude/o9/dist/orbit9.html'
R = []
def ok(name, c, info=''):
    R.append((name, bool(c))); print(('OK ' if c else 'NG ') + name + ' ' + str(info)[:200])
ev = lambda pg, js: pg.evaluate("js=>{const r=(0,eval)(js);return typeof r==='function'?null:r}", js)
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width': 390, 'height': 844}); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e))); pg.goto(U); pg.wait_for_timeout(1500)
    ev(pg, "S.ctl.quiet=0;S.nt.items.forEach(n=>{n.read=false;n.later=0;n.ruled=0});S.ntRules=[];emit('state')")
    u0 = ev(pg, "unreadAll()"); w = ev(pg, "S.nt.items[0].text.slice(0,3)"); app0 = ev(pg, "S.nt.items[0].app")
    ev(pg, "change('r',()=>{S.ntRules=[{w:%r,a:'mute'}]},{silent:true})" % w)
    ok('言葉で振り分け：「出さない」で数と一覧から消える', ev(pg, "unreadAll()") < u0 and ev(pg, "!ntLive().some(n=>n.id===S.nt.items[0].id)"), (u0, ev(pg, "unreadAll()")))
    ev(pg, "change('r',()=>{S.ntRules=[{w:%r,a:'pri'}]},{silent:true});S.ctl.quiet=1;emit('state')" % w)
    ok('言葉で振り分け：「大事にする」は静かな時でも数を出す', ev(pg, "unreadAll()") >= 1 and ev(pg, "isPri(S.nt.items[0])"))
    ev(pg, "S.ctl.quiet=0;change('r',()=>{S.ntRules=[{w:%r,a:'later'}]},{silent:true})" % w); pg.wait_for_timeout(200)
    ok('言葉で振り分け：「あとで」は1時間あとへ', ev(pg, "S.nt.items[0].later") > ev(pg, "Date.now()+3500000"))
    ev(pg, "rulesSheet()"); pg.wait_for_timeout(300); pg.fill('.rl-add input', 'テスト語'); ev(pg, "$('.rl-add [data-a=\"mute\"]').click()"); pg.wait_for_timeout(100); pg.fill('.rl-add input', 'テスト語'); ev(pg, "$('.rl-add [data-go]').click()"); pg.wait_for_timeout(300)
    ok('決まりの板から足せる', ev(pg, "S.ntRules.some(r=>r.w==='テスト語'&&r.a==='mute')"), ev(pg, "JSON.stringify(S.ntRules)")); ev(pg, "L.closeAll()"); pg.wait_for_timeout(200)
    ev(pg, "S.ntRules=[];S.nt.items.forEach(n=>{n.later=0;n.ruled=0});S.ntPri=[%r];S.scr.signal='layers';SC.ui={};openScreen('signal')" % app0); pg.wait_for_timeout(700)
    ok('重要度の層：3つの層', ev(pg, "$$('.ly-c').length") == 3)
    ok('重要度の層：大事な通知の層が前（重要）', ev(pg, "$('.ly-c.on').dataset.ly") == 'pri' and ev(pg, "$$('.ly-l .sx-row').every(r=>r.textContent.includes(%r))" % app0))
    ev(pg, "$('.ly-c[data-ly=\"mid\"]').click()"); pg.wait_for_timeout(400); ok('重要度の層：押した層が前に出る', ev(pg, "$('.ly-c.on').dataset.ly") == 'mid')
    ok('誤り0', not errs, errs[:3])
    b.close()
print('RESULT', sum(1 for _, c in R if c), '/', len(R))
