"""0.10.2 Skill 点検の直しの確かめ"""
import re
from playwright.sync_api import sync_playwright
mock=re.search(r'MOCK = r"""(.*?)"""',open('/home/claude/o9/tests/t_v10.py').read(),re.S).group(1)
R=[]
def ok(n,c,i=''): R.append(bool(c)); print(('OK ' if c else 'NG ')+n+' '+str(i)[:200])
ev=lambda pg,js: pg.evaluate("js=>{const r=(0,eval)(js);return typeof r==='function'?null:r}",js)
with sync_playwright() as p:
    b=p.chromium.launch(); ctx=b.new_context(viewport={'width':390,'height':844},has_touch=True); ctx.add_init_script(mock+";window.OrbitNative.lastCrash=()=>window.__crash||'';window.OrbitNative.clearCrash=()=>{window.__crash=''};window.OrbitNative.copy=t=>{window.__copied=t;return true}")
    pg=ctx.new_page(); errs=[]; csp=[]
    pg.on('pageerror',lambda e: errs.append(str(e)[:200])); pg.on('console',lambda m: ('Content Security' in m.text or 'Refused' in m.text) and csp.append(m.text[:160]))
    pg.goto('file:///home/claude/o9/dist/orbit9_apk.html'); pg.wait_for_timeout(2500)
    ok('CSP の下で起動する（誤り0・拒否0）', not errs and not csp, (errs[:2],csp[:2]))
    ok('ホームの後ろは隠れていない（何も開いていない時）', ev(pg,"!$('#stage').hasAttribute('aria-hidden')"))
    ev(pg,"openScreen('archive')"); pg.wait_for_timeout(500); ok('設定を開くと後ろのホームを読ませない', ev(pg,"$('#stage').getAttribute('aria-hidden')")=='true')
    pg.keyboard.press('Escape'); pg.wait_for_timeout(500); ok('Esc で閉じる', ev(pg,"SC.cur")==None, ev(pg,"SC.cur")); ok('…閉じたら後ろが戻る', ev(pg,"!$('#stage').hasAttribute('aria-hidden')"))
    ev(pg,"orbitApps()"); pg.wait_for_timeout(500); ok('板は「ダイアログ」と名乗る（名前つき）', ev(pg,"(()=>{const p=$$('#ovl .sheet').pop();return p.getAttribute('role')==='dialog'&&!!document.getElementById(p.getAttribute('aria-labelledby'))})()"))
    ok('…板に読み上げが移る', ev(pg,"document.activeElement===$$('#ovl .sheet').pop()"))
    pg.keyboard.press('Escape'); pg.wait_for_timeout(1200); ok('Esc で板が閉じる', ev(pg,"L.items.length")==0 and ev(pg,"$$('#ovl .sheet').length")==0)
    ok('後ろのホームのぼかしをやめた', ev(pg,"document.body.classList.add('recede');APP.classList.add('recede');getComputedStyle($('#face')).filter")=='none'); ev(pg,"document.body.classList.remove('recede');APP.classList.remove('recede')")
    ok('transition: all が無い', ev(pg,"[...document.styleSheets].flatMap(s=>[...s.cssRules]).filter(r=>r.style&&/(^|,)\\s*all\\b/.test(r.style.transitionProperty)).length")==0)
    ok('星の押せる所が広い（48px 以上）', ev(pg,"(()=>{const n=$('#stage .pl:not(.park)');const s=getComputedStyle(n,'::before');return n.getBoundingClientRect().width+parseFloat(s.left)*-2})()")>=48)
    ev(pg,"setTimeout(()=>{null.x},0)"); pg.wait_for_timeout(200); ok('画面の誤りが記録に残る', len(ev(pg,"ELOG.get()"))==1, ev(pg,"ELOG.get()"))
    ev(pg,"window.__crash='1763000000000\\n0.10.2\\njava.lang.NullPointerException\\ncom.fanny.orbit9.Apps.list:42'")
    ev(pg,"openScreen('archive')"); pg.wait_for_timeout(400); pg.fill('#scr .st2-q input','ふぐあい'); pg.wait_for_timeout(300)
    ok('設定の検索で「不具合の記録」が出る', ev(pg,"!!$('#scr [data-it=\"elog\"]')"))
    ev(pg,"$('#scr [data-it=\"elog\"]').click()"); pg.wait_for_timeout(500)
    ok('…押すと記録の板（落ちた記録あり）', 'あり' in ev(pg,"($$('.sheet').pop()||{}).textContent||''"))
    ev(pg,"$('.sheet [data-el=\"copy\"]').click()"); ok('写すと端末の写しへ', 'NullPointerException' in (ev(pg,"window.__copied")or'') and 'Cannot read' in ev(pg,"window.__copied"))
    ev(pg,"$('.sheet [data-el=\"clr\"]').click()"); ok('消すと空になる', ev(pg,"ELOG.get().length")==0 and ev(pg,"window.__crash")=='')
    pg.screenshot(path='/home/claude/o9/tests/out/elog.png')
    ok('誤り0', not [e for e in errs if 'reading' not in e], errs[:3]); b.close()
print('RESULT',sum(R),'/',len(R))
