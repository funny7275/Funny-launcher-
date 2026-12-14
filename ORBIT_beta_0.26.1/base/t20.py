import os as _os;_B=_os.path.dirname(_os.path.abspath(__file__))
from playwright.sync_api import sync_playwright
import json
O=_B+'/out/'; R=[]
def ok(n,c,i=''): R.append(bool(c)); print(('OK ' if c else 'NG ')+n+' '+str(i)[:240])
with sync_playwright() as p:
    b=p.chromium.launch(); ctx=b.new_context(viewport={'width':390,'height':844},has_touch=True,device_scale_factor=2)
    ctx.add_init_script("try{localStorage.setItem('ob:obv','9')}catch(_){}")
    h=ctx.new_page(); errs=[]; h.on('pageerror',lambda e: errs.append(str(e.stack or e)[:400])); h.goto('http://127.0.0.1:8765/orbit.html'); h.wait_for_timeout(1200); E=h.evaluate
    E("document.querySelector('#onb')&&(document.querySelector('#onb').style.display='none')")
    # 前の形（v1）のウィジェットが新しい形に移る
    E("(()=>{const p=OB.S.pages[0],i=p.findIndex(x=>!x);p[i]={t:'o',oid:9901,k:'cw',w:4,h:2,cw:{v:1,nid:3,els:[{id:1,t:'clock',x:.05,y:.1,w:.6,h:.5,fs:40,col:'#ffcc00'},{id:2,t:'batt',x:.7,y:.1,w:.25,h:.3,fs:14}]}};save();render()})()"); h.wait_for_timeout(400)
    it=E("JSON.stringify(OB.S.pages[0].find(x=>x&&x.oid===9901).cw)"); d=json.loads(it)
    ok('前の形（0.14）のウィジェットが新しい形に移る', d['v']==2 and len(d['els'])==2 and d['els'][0]['t']=='text' and d['els'][0]['txt']=='{time}', it[:200])
    ok('ホームで新しい描き方（縮めて表示）', E("!!document.querySelector('.w2wrap .w2')"))
    # ギャラリー
    E("FX.w2Edit(null)"); h.wait_for_timeout(400)
    ok('作る：ひな形が13種・大きさを選べる', E("document.querySelectorAll('#ladd .wgi').length")==13 and E("document.querySelectorAll('#ladd [data-sz]').length")==7)
    E("document.querySelector('#ladd [data-sz=\"2x2\"]').click()"); h.wait_for_timeout(200)
    r=E("(()=>{const w=document.querySelector('#ladd [data-t=clock] .w2wrap').getBoundingClientRect();return w.width/w.height})()"); ok('大きさを変えると見本も変わる（2×2）', 0.6<r<1.6, r)
    E("document.querySelector('#ladd [data-sz=\"4x2\"]').click()"); h.wait_for_timeout(100)
    E("document.querySelector('#ladd [data-t=clock]').click()"); h.wait_for_timeout(500)
    ok('エディターが開く（絵・道具・7つのタブ）', E("!!document.querySelector('#wed .wbox')") and E("document.querySelectorAll('#wed [data-tab]').length")==7)
    h.screenshot(path=O+'W1_open.png')
    def ctr(i):
        return E("(()=>{const q=FX.WE.d.els[%d],r=document.querySelector('#wed .wbox').getBoundingClientRect(),z=FX.WE.z;return [r.left+(q.x+q.w/2)*z,r.top+(q.y+q.h/2)*z]})()"%i)
    # 押して選ぶ
    c=ctr(0); h.mouse.click(c[0],c[1]); h.wait_for_timeout(200)
    ok('部品を押す → 選ばれて枠とつまみ8つ', E("FX.WE.sel.length")==1 and E("document.querySelectorAll('#wed .wsb i').length")==8)
    # 動かす
    x0=E("FX.WE.d.els[0].x"); h.mouse.move(c[0],c[1]); h.mouse.down(); h.mouse.move(c[0]+20,c[1]+3,steps=4); h.mouse.move(c[0]+40,c[1]+6,steps=4); h.mouse.up(); h.wait_for_timeout(200)
    x1=E("FX.WE.d.els[0].x"); ok('指で動かす', x1>x0+15, (x0,x1))
    # 中央に吸い付く
    E("(()=>{const q=FX.WE.d.els[0];q.x=Math.round(FX.WE.d.dw/2-q.w/2)+20;})()"); E("FX.WE.sel=[FX.WE.d.els[0].id]")
    c=ctr(0); z=E("FX.WE.z"); h.mouse.move(c[0],c[1]); h.mouse.down(); h.mouse.move(c[0]-10*z,c[1],steps=3); h.mouse.move(c[0]-17*z,c[1],steps=3)
    g=E("document.querySelectorAll('#wed .wsel .wgl').length"); h.mouse.up(); h.wait_for_timeout(150)
    q=json.loads(E("JSON.stringify(FX.WE.d.els[0])")); dw=E("FX.WE.d.dw")
    ox=E("FX.WE.d.els[1].x"); ok('真ん中・他の部品の端に吸い付いて線が出る', g>=1 and (abs(q['x']+q['w']/2-dw/2)<=1 or q['x']==ox), (g,q['x'],q['w'],dw,ox))
    # つまみで大きさ
    w0=E("FX.WE.d.els[0].w"); hd=E("(()=>{const r=document.querySelector('#wed .wsb i.h-e').getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]})()")
    h.mouse.move(hd[0],hd[1]); h.mouse.down(); h.mouse.move(hd[0]-30,hd[1],steps=5); h.mouse.up(); h.wait_for_timeout(150)
    ok('右のつまみで幅を変える', E("FX.WE.d.els[0].w")<w0-15, (w0,E("FX.WE.d.els[0].w")))
    # 元に戻す
    E("document.querySelector('#wed [data-w=undo]').click()"); h.wait_for_timeout(100)
    ok('元に戻す（↶）', abs(E("FX.WE.d.els[0].w")-w0)<=1)
    E("document.querySelector('#wed [data-w=redo]').click()"); h.wait_for_timeout(100); ok('やり直す（↷）', E("FX.WE.d.els[0].w")<w0-15, (w0,E("FX.WE.d.els[0].w"),E("FX.WE.fut.length"),E("FX.WE.hist.length")))
    # 配置タブ：数字で
    E("document.querySelector('#wed [data-tab=pos]').click()"); h.wait_for_timeout(100)
    h.fill("#wed input[data-f=x]","12"); h.wait_for_timeout(100); ok('配置：X を数字で入れる', E("FX.WE.d.els[0].x")==12)
    E("document.querySelector('#wed [data-step=\"y:1\"]').click()"); y=E("FX.WE.d.els[0].y"); E("document.querySelector('#wed [data-step=\"y:1\"]').click()"); ok('＋で1つずつ', E("FX.WE.d.els[0].y")==y+1)
    E("document.querySelector('#wed [data-aw=cx]').click()"); q=json.loads(E("JSON.stringify(FX.WE.d.els[0])")); ok('ウィジェットの中央に揃える', abs(q['x']+q['w']/2-dw/2)<=1)
    E("document.querySelector('#wed input[data-n10]').click()"); x=E("FX.WE.d.els[0].x"); E("document.querySelector('#wed [data-nd=\"1:0\"]').click()"); ok('10px ずつ動かす', E("FX.WE.d.els[0].x")==x+10)
    # 見た目
    E("document.querySelector('#wed [data-tab=look]').click()"); h.wait_for_timeout(100)
    ok('見た目：字体を選べる（110種以上）', E("document.querySelectorAll('#wed select.wfont option').length")>100)
    h.select_option("#wed select.wfont","orbitron"); h.wait_for_timeout(100); ok('字体を変える → 絵に出る', E("FX.WE.d.els[0].font")=='orbitron' and 'ck-orbitron' in E("document.querySelector('#wed .w2e2 .w2t').style.fontFamily"))
    E("document.querySelector('#wed [data-sf=\"col.type\"][data-v=\\'\"grad\"\\']').click()"); h.wait_for_timeout(100)
    ok('文字をグラデーションにできる', 'linear-gradient' in E("document.querySelector('#wed .w2e2 .w2t').style.background"))
    E("document.querySelector('#wed [data-fc=\"sh.on\"]').click()"); h.wait_for_timeout(100); ok('影を付ける', 'drop-shadow' in E("document.querySelector('#wed .w2e2 .w2t').style.filter"))
    h.screenshot(path=O+'W2_look.png')
    # 中身：データの式
    E("document.querySelector('#wed [data-tab=data]').click()"); h.wait_for_timeout(100)
    h.fill("#wed textarea","{hour}時"); h.wait_for_timeout(100)
    import datetime
    ok('中身：{ } の式がすぐ出る', E("document.querySelector('#wed .wprev b').textContent").endswith('時') and '{' not in E("document.querySelector('#wed .wcv .w2e2').textContent"), E("document.querySelector('#wed .wprev b').textContent"))
    E("document.querySelector('#wed [data-tok=\"{batt}\"]').click()"); ok('札を押すと式が入る', '{batt}' in E("FX.WE.d.els[0].txt"), E("FX.WE.d.els[0].txt"))
    ok('式の札は6組（時刻・日付・音楽・予定・通知・端末）', E("document.querySelectorAll('#wed .wtk').length")==6)
    h.screenshot(path=O+'W3_data.png')
    # 足す
    n0=E("FX.WE.d.els.length"); E("document.querySelector('#wed [data-w=add]').click()"); h.wait_for_timeout(200)
    ok('足す：部品の一覧', E("document.querySelectorAll('#ladd .wadd button').length")>=20)
    E("document.querySelector('#ladd [data-k=ring]').click()"); h.wait_for_timeout(200)
    ok('輪の進み具合を足す → 選ばれて見た目タブ', E("FX.WE.d.els.length")==n0+1 and E("FX.WE.tab")=='look' and E("!!document.querySelector('#wed .w2r')"))
    E("document.querySelector('#wed [data-tab=data]').click()"); E("document.querySelector('#wed [data-sf=src][data-v=\\'\"day\"\\']').click()"); ok('何の進み具合か選べる（1日）', E("FX.WE.d.els.at(-1).src")=='day')
    # 条件・押した時
    E("document.querySelector('#wed [data-tab=cond]').click()"); E("document.querySelector('#wed [data-cond=music]').click()"); ok('条件：曲の再生中だけ', E("FX.WE.d.els.at(-1).cond.k")=='music')
    E("document.querySelector('#wed [data-tab=act]').click()"); E("document.querySelector('#wed [data-act=app]').click()"); h.wait_for_timeout(100)
    aid=E("APPS[1].id"); h.select_option("#wed select[data-f=\"act.id\"]",aid); ok('押した時：アプリを開く', E("FX.WE.d.els.at(-1).act.id")==aid)
    # レイヤー：まとめて
    E("document.querySelector('#wed [data-tab=layer]').click()"); h.wait_for_timeout(100)
    ok('レイヤー一覧（上が手前）', E("document.querySelectorAll('#wed .wlr').length")==E("FX.WE.d.els.length") and E("+document.querySelector('#wed .wlr').dataset.lid")==E("FX.WE.d.els.at(-1).id"))
    E("FX.WE.d.els.forEach(q=>{const c=document.querySelector('#wed [data-lpk=\"'+q.id+'\"]');if(!c.checked)c.click()})"); h.wait_for_timeout(100)
    ok('印を付けて複数選ぶ → 揃える板が出る', E("FX.WE.sel.length")==E("FX.WE.d.els.length") and E("!!document.querySelector('#wed [data-al=l]')"))
    E("document.querySelector('#wed [data-al=l]').click()"); ok('左に揃える', len(set(E("FX.WE.d.els.map(q=>q.x)")))==1)
    E("document.querySelector('#wed [data-grp=\"1\"]').click()"); ok('グループにする', len(set(E("FX.WE.d.els.map(q=>q.grp)")))==1 and E("FX.WE.d.els[0].grp")>0)
    E("document.querySelector('#wed [data-ll]').click()"); ok('鍵をかける', E("FX.WE.d.els.at(-1).lock")==1)
    E("document.querySelector('#wed [data-lv]').click()"); ok('隠す（編集中は薄く見える）', E("FX.WE.d.els.at(-1).hide")==1 and E("document.querySelectorAll('#wed .w2e2.hid').length")==1)
    E("document.querySelector('#wed [data-lv]').click()")
    # 全体
    E("FX.WE.sel=[]"); E("document.querySelector('#wed [data-tab=all]').click()"); h.wait_for_timeout(100)
    E("document.querySelector('#wed [data-sf=\"bg.type\"][data-v=\\'\"grad\"\\']').click()"); ok('全体：背景をグラデーションに', 'linear-gradient' in E("document.querySelector('#wed .wcv .w2').style.background"))
    dw0=E("FX.WE.d.dw"); w0=E("FX.WE.d.els[0].w"); E("document.querySelector('#wed [data-wsz=\"2x2\"]').click()"); h.wait_for_timeout(100)
    ok('大きさを2×2に → 中身も合わせて縮む', E("FX.WE.d.dw")<dw0*0.7 and E("FX.WE.d.els[0].w")<w0*0.7, (dw0,E("FX.WE.d.dw")))
    E("document.querySelector('#wed [data-wsz=\"4x2\"]').click()")
    h.screenshot(path=O+'W4_all.png')
    # 保存
    n=E("OB.S.pages.flat().filter(x=>x&&x.k==='cw').length"); L=E("OB.S.cwLib.length")
    E("document.querySelector('#wed [data-w=save]').click()"); h.wait_for_timeout(500)
    ok('保存 → ホームに置かれ、ライブラリにも入る', E("OB.S.pages.flat().filter(x=>x&&x.k==='cw').length")==n+1 and E("OB.S.cwLib.length")==L+1 and not E("!!document.querySelector('#wed')"))
    h.screenshot(path=O+'W5_home.png')
    # 条件：再生中だけの部品はホームでは出ない
    it=E("OB.S.pages.flat().filter(x=>x&&x.k==='cw').at(-1).oid")
    ok('ホーム：曲が止まっている時は「再生中だけ」の部品が出ない', E("(()=>{const it=OB.S.pages.flat().find(x=>x&&x.oid===%d);const n=document.querySelector('[data-e=\"'+it.cw.els.at(-1).id+'\"]');return !n})()"%it))
    # 書き出し → 読み込み
    j=E("(()=>{const it=OB.S.pages.flat().find(x=>x&&x.oid===%d);return JSON.stringify({orbit:'cw',v:2,w:it.w,h:it.h,d:it.cw})})()"%it)
    r=E("(j)=>{const r=FX.w2Parse(j);return r&&r.d.els.length}",j); ok('書き出した物を読み込める', r==json.loads(j)['d'] and r or r==len(json.loads(j)['d']['els']), r)
    bad=json.dumps({'orbit':'cw','v':2,'w':4,'h':2,'d':{'dw':300,'dh':150,'bg':{'type':'solid','c1':'url(javascript:alert(1))'},'els':[{'t':'text','txt':'<img src=x onerror=alert(1)>','x':0,'y':0,'w':100,'h':40,'col':{'type':'solid','c1':'red;background:url(x)'}},{'t':'evil'}]}})
    r=json.loads(E("(j)=>JSON.stringify(FX.w2Parse(j).d)",bad))
    ok('変な中身は読み込まない（色・種類を確かめる）', len(r['els'])==1 and 'c1' not in r['els'][0].get('col',{}) and 'c1' not in r['bg'], r)
    html=E("(j)=>FX.w2html(FX.w2Parse(j).d)",bad); ok('文字は文字のまま（命令として動かない）', '<img' not in html and '&lt;img' in html)
    # ホームから編集
    E("(()=>{const it=OB.S.pages.flat().find(x=>x&&x.oid===%d);FX.w2Edit(it)})()"%it); h.wait_for_timeout(400)
    ok('置いた物をもう一度編集できる', E("FX.WE&&FX.WE.it&&FX.WE.it.oid")==it)
    c=ctr(0); h.mouse.click(c[0],c[1]); E("document.querySelector('#wed [data-w=del]').click()")
    E("ORBIT_N.back()"); h.wait_for_timeout(200); ok('戻る：変えていたら確かめる', E("!!document.querySelector('.w2ask')"))
    # 0.27.1：板は閉じる動きの後で消える。待ちを 100→400ms（閉じる動きの分）
    E("ORBIT_N.back()"); h.wait_for_timeout(400); ok('戻る：確かめを閉じる', not E("!!document.querySelector('.w2ask')") and E("!!document.querySelector('#wed')"))
    E("ORBIT_N.back()"); h.wait_for_timeout(100); E("document.querySelector('.w2ask [data-i=\"0\"]').click()"); h.wait_for_timeout(400)
    ok('保存せずに閉じる → 元のまま', not E("!!document.querySelector('#wed')") and E("OB.S.pages.flat().find(x=>x&&x.oid===%d).cw.els.length"%it)==len(json.loads(j)['d']['els']))
    # 長押しメニュー
    m=E("(()=>{const it=OB.S.pages.flat().find(x=>x&&x.oid===%d);return homeMenu(it,document.body).map(r=>r[0])})()"%it); ok('長押しメニューに「このウィジェットを編集」', 'このウィジェットを編集' in m, m)
    ok('エラーなし', not errs, errs[:3])
    b.close()
print(sum(R),'/',len(R))
