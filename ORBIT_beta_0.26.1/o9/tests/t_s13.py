"""はじまりの演出・初回セットアップ・案内・研究室の推しの残り（B4・S5・K8・場面で型が変わる）"""
from playwright.sync_api import sync_playwright
U = 'file:///home/claude/o9/dist/orbit9.html'
R = []
def ok(name, c, info=''):
    R.append((name, bool(c))); print(('OK ' if c else 'NG ') + name + ' ' + str(info)[:200])
ev = lambda pg, js: pg.evaluate("js=>{const r=(0,eval)(js);return typeof r==='function'?null:r}", js)
with sync_playwright() as p:
    b = p.chromium.launch(); ctx = b.new_context(viewport={'width': 390, 'height': 844}, has_touch=True); ctx.add_init_script("window.__ONB_TEST=1"); pg = ctx.new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e.stack)[:300])); pg.goto(U); pg.wait_for_timeout(2600)
    ok('初めて開くと、はじまりの演出', ev(pg, "!!$('#intro canvas')"))
    pg.wait_for_timeout(5600); ok('演出のあと、セットアップへ自然につながる', not ev(pg, "!!$('#intro')") and ev(pg, "!!$('#onb')") and ev(pg, "S.intro") == 'done')
    ok('セットアップ：8段', ev(pg, "$$('#onb .ob-dots i').length") == 8)
    ev(pg, "$('#onb .ob-next').click()"); pg.wait_for_timeout(500); ok('機能の説明（動く見本）', ev(pg, "!!$('#onb .ob-demo')") and ev(pg, "$$('#onb .ob-fd button').length") == 7)
    ev(pg, "$('#onb .ob-next').click()"); pg.wait_for_timeout(700)
    ok('形を選ぶ間は、ホームを上に小さく見せる', ev(pg, "$('#onb').classList.contains('peek') && !!$('#stage').style.scale"))
    ev(pg, "$('#onb [data-k=\"layout\"][data-v=\"arc\"]').click()"); pg.wait_for_timeout(400); ok('選ぶとその場でホームが変わる', ev(pg, "S.layout") == 'arc')
    ok('途中の段を保存（続きから）', ev(pg, "S.onb.step") == 2)
    pg.reload(); pg.wait_for_timeout(2600); ok('閉じて開き直すと、演出は出さず続きの段から', not ev(pg, "!!$('#intro')") and ev(pg, "ONB && ONB.step") == 2)
    ev(pg, "onbGo(3)"); pg.wait_for_timeout(400); ev(pg, "$('#onb [data-ac=\"#4DB4FF\"]').click()"); pg.wait_for_timeout(300); ok('色：合図の色がその場で', ev(pg, "S.accent") == '#4DB4FF')
    ev(pg, "onbGo(4)"); pg.wait_for_timeout(400); ev(pg, "$('#onb [data-k=\"h12\"]:not(.on)').click()"); pg.wait_for_timeout(300); ok('使いやすさ：12時間表示などを選べる', ev(pg, "!!$('#onb [data-k=\"h12\"].on')"))
    ev(pg, "onbGo(5)"); pg.wait_for_timeout(400); ok('ホームアプリの段：ブラウザの試作では飛ばすと説明', 'ブラウザ' in ev(pg, "$('#onb .ob-b').textContent"))
    ev(pg, "onbGo(7)"); pg.wait_for_timeout(400); ok('完了の段：選んだ形・色・ホームの状態', ev(pg, "$$('#onb .ob-sum>div').length") == 4)
    ev(pg, "$('#onb .ob-next').click()"); pg.wait_for_timeout(900); ok('使い始めるとホームへ（済みを残す）', not ev(pg, "!!$('#onb')") and ev(pg, "S.onb.done") == 1 and not ev(pg, "$('#stage').style.scale"))
    pg.reload(); pg.wait_for_timeout(2500); ok('済んだら次からは出ない', not ev(pg, "!!$('#onb')||!!$('#intro')"))
    ok('設定からもう一度・演出をもう一度・最初に戻す', all(ev(pg, "!!setBy('%s')" % k) for k in ('onb', 'intro', 'onbReset', 'gtry', 'coach')))
    ev(pg, "S.motion='off'")
    # B4
    r = ev(pg, "const r=$('#core').getBoundingClientRect();[r.left+r.width/2,r.top+r.height/2]"); pg.mouse.move(r[0], r[1]); pg.mouse.down(); pg.wait_for_timeout(700)
    ok('B4：中心を長押しすると衛星が開く', ev(pg, "$$('#b4 .b4-s').length") == 5)
    s = ev(pg, "const b=$('#b4 [data-b4=\"galaxy\"]').getBoundingClientRect();[b.left+24,b.top+24]"); pg.mouse.move(s[0], s[1], steps=5); pg.mouse.up(); pg.wait_for_timeout(700)
    ok('B4：すべらせて離すと決まる（GALAXY）', ev(pg, "SC.cur") == 'galaxy' and not ev(pg, "!!$('#b4')")); ev(pg, "closeScreen(true)"); pg.wait_for_timeout(400)
    # K8
    ev(pg, "S.clock.fin='particle';renderFace(false)"); pg.wait_for_timeout(500); ok('K8：粒子の数字（数字は粒で描く）', ev(pg, "!!$('#face .k8cv') && K8 && K8.P.length>50"), ev(pg, "K8&&K8.P.length"))
    ev(pg, "S.clock.fin='';renderFace(false)"); pg.wait_for_timeout(200); ok('K8：外すと消える', not ev(pg, "!!$('#face .k8cv')"))
    # S5
    ev(pg, "S.set.rngSty='well';openScreen('archive')"); pg.wait_for_timeout(500); ev(pg, "$('.ap-tabs [data-v=\"look\"]').click()"); pg.wait_for_timeout(400)
    ok('S5：つまみの線が曲がる', ev(pg, "$$('.rg.s5 .s5w path').length") >= 1); ev(pg, "closeScreen(true);S.set.rngSty='plain'"); pg.wait_for_timeout(400)
    # 場面で型が変わる
    l0 = ev(pg, "S.layout"); ev(pg, "setScene('sleep')"); pg.wait_for_timeout(500); ok('睡眠にすると静かな型へ', ev(pg, "S.layout") == 'quiet')
    ev(pg, "setScene('normal')"); pg.wait_for_timeout(500); ok('通常に戻すと元の型へ', ev(pg, "S.layout") == l0, (l0, ev(pg, "S.layout")))
    ok('誤り0', not errs, errs[:3])
    b.close()
print('RESULT', sum(1 for _, c in R if c), '/', len(R))
