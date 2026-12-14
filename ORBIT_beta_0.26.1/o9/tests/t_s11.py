"""ORBIT 9 総合進化：研究室の推しを本体へ（質感・開き方・時計・CONTROL・SIGNAL・ウィジェットの地・切り替え・演出・まとめ届け）"""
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
    # 質感
    ok('質感：黒曜・削り出し・光の管が選べる', all(k in ev(pg, "setBy('mat')[4]().map(x=>x[0]).join()") for k in ('obs', 'mill', 'pipe')))
    ev(pg, "change('x',()=>{S.planet.mat='pipe'},{silent:true})"); ok('質感：光の管 → 印が付く', ev(pg, "APP.classList.contains('mat-pipe')") and not ev(pg, "APP.classList.contains('mat-obs')"))
    # 開き方
    ok('開き方：6つ増えて11', ev(pg, "SCMV.length") == 11)
    bad = []
    for m in ['space', 'curtain', 'lens', 'warp', 'vortex', 'spin']:
        ev(pg, "S.scrFx=Object.assign({},S.scrFx,{nexus:{mv:'%s'}});openScreen('nexus')" % m); pg.wait_for_timeout(900)
        st = ev(pg, "const s=SC.el.style;[s.transform,s.opacity,s.clipPath]")
        if ev(pg, "SC.cur") != 'nexus' or (st[1] not in ('', '1') and float(st[1] or 1) < .95): bad.append((m, st))
        ev(pg, "SC.el._mv='%s';scSet(SC.el,50)" % m); half = ev(pg, "const s=SC.el.style;s.transform+'|'+s.opacity+'|'+s.clipPath")
        if half == ev(pg, "'none|1|'") : bad.append((m, 'half', half))
        ev(pg, "closeScreen(true)"); pg.wait_for_timeout(600)
    ok('開き方：6つとも開き切ると元の大きさ・途中は形が変わる', not bad, bad)
    ev(pg, "S.scrFx={}")
    # 時計
    ok('時計：ワープの動きが選べる', ev(pg, "TICKS.some(t=>t[0]==='warp') && !!TICKFX.warp"))
    ev(pg, "S.clock.fin='planet';renderFace(false)"); pg.wait_for_timeout(600); ok('時計：秒の惑星', ev(pg, "!!$('#face .ck-sp .sec')"))
    ev(pg, "S.clock.fin='eclipse';renderFace(false)"); ok('時計：日食（分の分だけ隠れる）', ev(pg, "!!$('#face .ck-ec .mn')"))
    ev(pg, "S.clock.fin='aurora';renderFace(false)"); ok('時計：オーロラ', ev(pg, "!!$('#face .ck-au')"))
    ev(pg, "S.clock.fin='';renderFace(false)"); ok('時計：飾りを外すと消える', ev(pg, "!$('#face .ck-x')"))
    # CONTROL
    ev(pg, "S.scr.control='const';openScreen('control')"); pg.wait_for_timeout(700)
    n0 = ev(pg, "$$('.cs-ln line').length"); ev(pg, "S.ctl.one=0;S.ctl.quiet=0"); ev(pg, "$('.cs-st[data-tile=\"names\"]').click()"); pg.wait_for_timeout(400); ev(pg, "$('.cs-st[data-tile=\"quiet\"]').click()"); pg.wait_for_timeout(400)
    ok('星座：入れると明るい星になり、線でつながる', ev(pg, "$$('.cs-st.on').length") >= 2 and ev(pg, "$$('.cs-ln line').length") >= 1, (n0, ev(pg, "$$('.cs-ln line').length")))
    ok('星座：端末の設定は点線の星', ev(pg, "$$('.cs-st.dv i.dash').length") >= 5)
    ev(pg, "$('.cs-st[data-tile=\"names\"]').click();$('.cs-st[data-tile=\"quiet\"]')&&0"); pg.wait_for_timeout(300); ev(pg, "S.ctl.quiet=0;S.planet.names=0;closeScreen(true)"); pg.wait_for_timeout(500)
    ev(pg, "S.scr.control='reactor';openScreen('control')"); pg.wait_for_timeout(700)
    r = ev(pg, "const r=$('.rc-core').getBoundingClientRect();[r.left+r.width/2,r.top+8]"); pg.mouse.move(r[0], r[1]); pg.mouse.down(); pg.mouse.up(); pg.wait_for_timeout(300)
    ok('炉心：上を押すと明るさが高く', ev(pg, "S.ctl.bright") >= 90, ev(pg, "S.ctl.bright"))
    r = ev(pg, "const r=$('.rc-core').getBoundingClientRect();[r.left+r.width/2,r.bottom-8]"); pg.mouse.move(r[0], r[1]); pg.mouse.down(); pg.mouse.up(); pg.wait_for_timeout(300)
    ok('炉心：下を押すと低く', ev(pg, "S.ctl.bright") <= 30, ev(pg, "S.ctl.bright")); ev(pg, "S.ctl.bright=100;applyLook();closeScreen(true)"); pg.wait_for_timeout(500)
    # SIGNAL
    ev(pg, "S.ctl.quiet=0;S.nt.items.forEach(n=>n.read=false);S.scr.signal='phase';SC.ui={};openScreen('signal')"); pg.wait_for_timeout(700)
    ok('満ち欠け：アプリの惑星が並ぶ', ev(pg, "$$('.ph-a').length") >= 3)
    ev(pg, "$$('.ph-a')[1].click()"); pg.wait_for_timeout(400); a1 = ev(pg, "$$('.ph-a')[1].dataset.ph")
    ok('満ち欠け：押すとそのアプリの通知だけ下に', ev(pg, "$$('.ph-l .sx-row').every(r=>r.textContent.includes('%s'))" % a1) and ev(pg, "$$('.ph-l .sx-row').length") >= 1)
    ev(pg, "closeScreen(true)"); pg.wait_for_timeout(400)
    u0 = ev(pg, "unreadAll()"); ev(pg, "const t=Date.now();S.nt.items.forEach(n=>{n.t=t-60000});S.ntDg={on:1,at:[(new Date().getHours()+23)%24]};emit('state')")
    # 便の時刻を「今より前」にすると、それ以後の通知は次の便まで待つ
    ev(pg, "S.ntDg={on:1,at:[new Date().getHours()]};S.nt.items.forEach(n=>{n.t=Date.now()-1000})"); u1 = ev(pg, "unreadAll()")
    ok('まとめ届け：入にすると次の便まで数に出さない', u0 > 0 and u1 == 0, (u0, u1))
    ev(pg, "S.ntPri=[S.nt.items[0].app]"); ok('まとめ届け：大事な通知はいつも通り', ev(pg, "unreadAll()") > 0); ev(pg, "S.ntPri=[]")
    ev(pg, "S.scr.signal='post';openScreen('signal')"); pg.wait_for_timeout(700); ok('便：次の便の時刻と待っている通知', ev(pg, "!!$('.po-hd b')") and ev(pg, "$$('.po-held').length") >= 1)
    ev(pg, "S.ntDg={on:0,at:[8,12,18,21]};closeScreen(true)"); pg.wait_for_timeout(400)
    ev(pg, "S.scr.signal='meteor';openScreen('signal')"); pg.wait_for_timeout(700); ok('流星：未読が流星に・アプリの惑星', ev(pg, "$$('.mt').length") >= 1 and ev(pg, "$$('.mt-p').length") >= 1); ev(pg, "closeScreen(true)"); pg.wait_for_timeout(400)
    # ウィジェットの地・切り替え・時間帯の空
    ok('ウィジェットの地：浮遊体・窓', 'float' in ev(pg, "setBy('wdbg')[4]().map(x=>x[0]).join()") and 'window' in ev(pg, "setBy('wdbg')[4]().map(x=>x[0]).join()"))
    ev(pg, "change('x',()=>{S.set.swSty='orbit'},{silent:true})"); ok('切り替えの形：軌道の惑星', ev(pg, "APP.classList.contains('sw-orbit')"))
    ok('時間帯の空：ホームの空が色づく', ev(pg, "!!$('#todsky') && $('#todsky').style.background.includes('radial')"))
    ev(pg, "change('x',()=>{S.set.tod=0},{silent:true})"); ok('時間帯の空：切ると消える', ev(pg, "!$('#todsky')"))
    # B8 点火
    ev(pg, "S.set.hold=1;window.__ok=0;ask('t','b','消す',()=>{window.__ok=1},true)"); pg.wait_for_timeout(400)
    ev(pg, "$('.dlg .lb.dan').click()"); pg.wait_for_timeout(300); ok('長押しで決める：ただ押すだけでは消さない', ev(pg, "window.__ok") == 0 and ev(pg, "!!$('.dlg')"))
    r = ev(pg, "const r=$('.dlg .lb.dan').getBoundingClientRect();[r.left+r.width/2,r.top+r.height/2]"); pg.mouse.move(r[0], r[1]); pg.mouse.down(); pg.wait_for_timeout(900); pg.mouse.up(); pg.wait_for_timeout(400)
    ok('長押しで決める：満ちるまで押すと決まる', ev(pg, "window.__ok") == 1)
    ev(pg, "S.set.hold=0")
    ok('ORBIT 7・8 の保存に触れない', not ev(pg, "window.__leg.length"), ev(pg, "window.__leg"))
    ok('誤り0', not errs, errs[:3])
    b.close()
print('RESULT', sum(1 for _, c in R if c), '/', len(R))
