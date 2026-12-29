import os as _os;_B=_os.path.dirname(_os.path.abspath(__file__))
from playwright.sync_api import sync_playwright
import sys as _s;_s.path.insert(0,_B);import tcx as X
O=_B+'/out/'; R=[]
def ok(n,c,i=''): R.append(bool(c)); print(('OK ' if c else 'NG ')+n+' '+str(i)[:240])
with sync_playwright() as p:
    b=p.chromium.launch(); ctx=b.new_context(viewport={'width':390,'height':844},has_touch=True,device_scale_factor=2)
    h=ctx.new_page(); errs=[]; h.on('pageerror',lambda e: errs.append(str(e.stack or e)[:400])); h.goto('http://127.0.0.1:8765/orbit.html'); h.wait_for_timeout(1000); E=h.evaluate
    def rect(js): return E("(()=>{const e=%s;if(!e)return null;const r=e.getBoundingClientRect();return [r.left,r.top,r.right,r.bottom]})()"%js)
    def cen(js): r=rect(js); return ((r[0]+r[2])/2,(r[1]+r[3])/2)
    def swipe(c,dy,n=8):
        h.mouse.move(*c); h.mouse.down()
        for i in range(1,n+1): h.mouse.move(c[0],c[1]+dy*i/n); h.wait_for_timeout(16)
        h.mouse.up(); h.wait_for_timeout(450)
    apps=E("[...OB.ELS.values()].filter(n=>n._it&&n._it.t==='a'&&n.closest('#pages')&&n.getBoundingClientRect().left>0&&n.getBoundingClientRect().left<380&&n.getBoundingClientRect().top>200).map(n=>n._it.id)")
    A,B2=apps[0],apps[1]; ic=lambda id:"[...OB.ELS.values()].find(n=>n._it&&n._it.t==='a'&&n._it.id==='%s'&&n.closest('#pages')).querySelector('.ic')"%id
    E("OB.S.ax[%r]={tap:'launch',up:'pop',down:'shutter',dbl:'',sh:'auto',pop:{np:1,nt:1,sc:1,apps:[%r]}};ORBIT_N.on('notif')"%(A,B2)); h.wait_for_timeout(300)
    ok('操作を決めたアイコンに小さな印', E("[...OB.ELS.values()].find(n=>n._it&&n._it.id===%r).classList.contains('ax')"%A))
    swipe(cen(ic(A)),-70); ok('アイコンを上へ払う → ポップアップ（アプリ一覧は出ない）', E("!!document.querySelector('#pop')") and E("OB.DY.v")>.95, E("OB.DY.v"))
    t=E("document.querySelector('#pop').textContent"); ok('ポップアップの中身：名前・開く・関連アプリ', A in t and '開く' in t and B2 in t, t[:100]); h.screenshot(path=O+'P_pop.png')
    pr=rect("document.querySelector('#pop .flb')"); ir=rect(ic(A)); print("DBG",E("(()=>{const b=document.querySelector('#pop .flb'),c=getComputedStyle(b);return [b.style.bottom,c.transform,b.parentElement.clientHeight,b.parentElement.getBoundingClientRect().top,innerHeight]})()")); ok('アイコンのすぐ上か下に出る', pr and (abs(pr[3]-ir[1])<22 or abs(pr[1]-ir[3])<22), [pr,ir])
    h.mouse.click(10,10); h.wait_for_timeout(400); ok('外を押すと閉じる', not E("!!document.querySelector('#pop')"))
    swipe(cen(ic(A)),70); ok('下へ払う → シャッター（通知の一覧も出ない）', E("!!document.querySelector('#shut')") and not E("!!document.querySelector('#ntp')")); h.screenshot(path=O+'P_shut.png')
    E("ORBIT_N.back()"); h.wait_for_timeout(300); ok('戻るで閉じる', not E("!!document.querySelector('#shut')"))
    swipe(cen(ic(B2)),-120); ok('決めていないアイコンで上へ払う → アプリ一覧（今まで通り）', E("OB.DY.t")==0); E("OB.drawer(false)"); h.wait_for_timeout(600)
    u0=E("(OB.S.use[%r]||[0])[0]"%A); h.mouse.click(*cen(ic(A))); h.wait_for_timeout(500); ok('押す → 開く（いつも通り）', E("(OB.S.use[%r]||[0])[0]"%A)==u0+1); E("ORBIT_N.on('home')"); E("document.querySelector('#fake')&&document.querySelector('#fake').click()"); h.wait_for_timeout(500)
    E("OB.S.ax[%r].dbl='shutter'"%A); c=cen(ic(A)); h.mouse.click(*c); h.wait_for_timeout(80); h.mouse.click(*c); h.wait_for_timeout(450); ok('2回押す → シャッター（開かない）', E("!!document.querySelector('#shut')") and E("(OB.S.use[%r]||[0])[0]"%A)==u0+1); E("ORBIT_N.back()"); h.wait_for_timeout(300)
    # 設定画面
    E("FX.axEdit(OB.ELS&&FX.BY[%r])"%B2); h.wait_for_timeout(300); E("document.querySelector('#ladd [data-pre=cover]').click()"); E("document.querySelector('#ladd [data-down=shutter]').click()")
    E("document.querySelector('#ladd [data-try=pop]').click()"); h.wait_for_timeout(400); ok('設定画面の「試す」→ その場でポップアップ', E("!!document.querySelector('#pop')") and E("document.querySelector('#ladd').style.visibility")=='hidden')
    h.mouse.click(10,10); h.wait_for_timeout(500); ok('閉じると設定画面に戻る', E("document.querySelector('#ladd').style.visibility")=='' and not OB if False else E("document.querySelector('#ladd').style.visibility")=='')
    E("document.querySelector('#ladd [data-ok]').click()"); h.wait_for_timeout(200); ok('決める → 保存（カバー型＋下はシャッター）', E("JSON.stringify(OB.S.ax[%r])"%B2).count('"up":"pop"')==1 and '"down":"shutter"' in E("localStorage.getItem('ob:s')"))
    # 長押しの一覧
    c=cen(ic(B2)); h.mouse.move(*c); h.mouse.down(); h.wait_for_timeout(500); h.mouse.up(); h.wait_for_timeout(250); mt=E("document.querySelector('#menu').textContent"); ok('長押し：「ポップアップと操作…」「ポップアップを開く」', 'ポップアップと操作' in mt and 'ポップアップを開く' in mt, mt[:120]); E("document.querySelector('#menu').style.display='none'")
    # カバー（フォルダ）
    E("(()=>{const p=OB.S.pages[FX.CUR],i=p.findIndex(x=>x&&x.t==='a'&&x.id!==%r&&x.id!==%r);p[i]={t:'f',fid:777,name:'まとめ',apps:[p[i].id,%r]}})();ORBIT_N.on('notif')"%(A,B2,'時計')); h.wait_for_timeout(400)
    fsel="[...OB.ELS.values()].find(n=>n._it&&n._it.t==='f'&&n._it.fid===777).querySelector('.ic')"; cov=E("OB.S.pages[FX.CUR].find(x=>x&&x.fid===777).apps[0]")
    E("OB.S.pages[FX.CUR].find(x=>x&&x.fid===777).cover=%r;ORBIT_N.on('notif')"%cov); h.wait_for_timeout(300); u1=E("(OB.S.use[%r]||[0])[0]"%cov)
    h.mouse.click(*cen(fsel)); h.wait_for_timeout(400); ok('カバー：フォルダを押す → 決めたアプリが開く', E("(OB.S.use[%r]||[0])[0]"%cov)==u1+1 and E("getComputedStyle(document.querySelector('#fold')).display")=='none'); E("ORBIT_N.on('home')"); E("document.querySelector('#fake')&&document.querySelector('#fake').click()"); h.wait_for_timeout(400)
    swipe(cen(fsel),-60); ok('カバー：払う → フォルダが開く', E("getComputedStyle(document.querySelector('#fold')).display")=='block'); E("ORBIT_N.back()"); h.wait_for_timeout(300)
    # アプリ一覧
    E("OB.drawer(true)"); h.wait_for_timeout(700); n=E("document.querySelectorAll('#didx i').length"); ok('アプリ一覧：右に索引', n>3, n); h.screenshot(path=O+'P_idx.png')
    last=rect("document.querySelector('#didx i:last-child')"); h.mouse.move(last[0]+5,last[1]+3); h.mouse.down(); h.wait_for_timeout(100); st=E("document.querySelector('#dl').scrollTop"); bub=E("document.querySelector('#dbub').textContent"); h.mouse.up()
    ok('索引をなぞる → その文字の所へ飛ぶ', st>40 and bub!='', [st,bub])
    E("document.querySelector('#dl').scrollTop=40"); E("OB.drawer(false)"); h.wait_for_timeout(500); E("OB.drawer(true)"); h.wait_for_timeout(500); ok('閉じて開いても前の位置', E("document.querySelector('#dl').scrollTop")>=38, E("document.querySelector('#dl').scrollTop"))
    E("OB.drawer(false)"); h.wait_for_timeout(400); E("FX.catSet(FX.BY[%r],0)"%A); h.reload(); h.wait_for_timeout(1200); ok('種類の手直しは保存され、自動の分類で戻らない', E("FX.BY[%r].cat"%A)==0 and E("OB.S.catX[%r]"%A)==0)
    ok('再起動後もアプリごとの操作が残る', E("OB.S.ax[%r].up"%A)=='pop')
    E("OB.S.ft.pop=0"); swipe(cen(ic(A)),-120); ok('ポップアップを切ると、払ってもポップアップは出ない（アプリ一覧）', not E("!!document.querySelector('#pop')") and E("OB.DY.t")==0)
    ok('エラーなし', not errs, errs); b.close()
    b=p.chromium.launch(); q=b.new_page(viewport={'width':390,'height':844}); e3=[]; q.on('pageerror',lambda e: e3.append(str(e)[:300])); q.goto('http://127.0.0.1:8765/studio.html'); q.wait_for_timeout(1500)
    t=q.evaluate("document.body.textContent"); q.evaluate("STUDIO.nav('pop')"); q.wait_for_timeout(500); t=q.evaluate("document.querySelector('.cx-sh.on .cx-pg:last-child').textContent"); ok('Studio：ポップアップ・シャッター（板）とカバー（0.29：フォルダの所）', all(x in t for x in ['ポップアップ','シャッター']) and X.keys_in(q.evaluate,'pop',['ft.pop','ft.shutter']) and X.keys_in(q.evaluate,'folder',['ft.cover']), t[:120]); ok('Studio：エラーなし', not e3, e3); b.close()
print('RESULT',sum(R),'/',len(R))
