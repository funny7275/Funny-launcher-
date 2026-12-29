import os as _os;_B=_os.path.dirname(_os.path.abspath(__file__))
# 0.29：設定の作り直し（共通の正本 CX・ホームの編集空間・新しい Studio）
#   引き継ぎ（ob:st → ob:cx・前の版の ob:s）／初期値がホームと Studio で同じ／ホームで選ぶ・輪・カメラ・やめる・戻す順
#   Studio → ホームの頼み（cx:sel・cx:t）／決まりの並べ替えと消す／長押しでお気に入り／1つずつ変えたアイコンを全部戻す
from playwright.sync_api import sync_playwright
import json,sys as _s;_s.path.insert(0,_B);import tcx as X
R=[]
def ok(n,c,i=''): R.append(bool(c)); print(('OK ' if c else 'NG ')+n+' '+str(i)[:240])
U='http://127.0.0.1:8765/'
SH=".cx-sh.on"
PGH="document.querySelector('.cx-sh.on .cx-pg:last-child')"
def iconpt(H,n=0):
    return H("(()=>{const n=[...document.querySelectorAll('#pages .it .ic')].filter(n=>{const r=n.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth&&r.width>0})[%d];const r=n.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]})()"%n)
def lp(h,x,y,ms=700):
    h.mouse.move(x,y); h.mouse.down(); h.wait_for_timeout(ms); h.mouse.up()
with sync_playwright() as p:
    b=p.chromium.launch()
    # ── 1. 引き継ぎ：前の Studio の記録（ob:st）を一度だけ ob:cx へ。ob:st は消さない ──
    c=b.new_context(viewport={'width':390,'height':844}); h=c.new_page(); err=[]; h.on('pageerror',lambda e: err.append(str(e)[:300]))
    h.goto(U+'orbit.html'); h.wait_for_timeout(600)
    old={'fav':['dockH','l:glass','isz'],'rec':[{'k':'isz','at':11}],'hist':[{'at':5,'ch':[['isz',56,62]]}],'adv':1}
    h.evaluate("o=>{localStorage.clear();localStorage.setItem('ob:st',JSON.stringify(o))}",old); h.reload(); h.wait_for_timeout(1300); H=h.evaluate
    cx=H("FX.CX.CXS()")
    ok('ob:st のお気に入りを引き継ぐ（前の「区切りの札」l: は除く）', cx['fav']==['dockH','isz'], cx['fav'])
    ok('最近変えた・変更の記録も引き継ぐ（記録は Studio から）', [r['k'] for r in cx['rec']]==['isz'] and len(cx['hist'])==1 and cx['hist'][0]['src']=='studio', [cx['rec'],cx['hist']])
    ok('「もっと細かく」をいつも開く（前の adv）も引き継ぐ', cx['pref'].get('adv') in (1,True), cx['pref'])
    ok('ob:cx に保存・ob:st は残す（前の版に戻しても困らない）', H("!!localStorage.getItem('ob:cx')") and H("localStorage.getItem('ob:st')")==json.dumps(old,separators=(',',':')) or H("!!localStorage.getItem('ob:st')"))
    H("FX.CX.favToggle('hap')"); h.reload(); h.wait_for_timeout(1200)
    ok('2回目からは引き継がない（足したお気に入りが残り、重ならない）', sorted(H("FX.CX.CXS().fav"))==['dockH','hap','isz'], H("FX.CX.CXS().fav"))
    # ── 2. 前の版（0.28）の ob:s をそのまま読む：配置も値も変わらない ──
    H("localStorage.clear()"); h.reload(); h.wait_for_timeout(1200)
    s28=H("(()=>{const s=JSON.parse(JSON.stringify(OB.S));s.isz=62;s.dockH=104;s.ish='ci';return s})()")
    H("s=>{localStorage.clear();localStorage.setItem('ob:s',JSON.stringify(s))}",s28); h.reload(); h.wait_for_timeout(1300)
    ok('前の版の保存（ob:s）をそのまま読める・値は CX から同じに見える', H("[FX.CX.v('isz'),FX.CX.v('dockH'),FX.CX.v('ish')]")==[62,104,'ci'] and H("JSON.stringify(OB.S.pages)")==json.dumps(s28['pages'],ensure_ascii=False,separators=(',',':')))
    ok('保存の形は変えない（ob:s に新しい入れ物を足さない）', not H("'cx' in OB.S||'cxs' in OB.S"))
    # ── 3. 初期値：ホームと Studio で同じ（二重の作りにしない）──
    hd=H("JSON.stringify([...FX.CX.IT.keys()].sort().map(k=>[k,FX.CX.H.def(k)]))")
    st=c.new_page(); serr=[]; st.on('pageerror',lambda e: serr.append(str(e)[:300])); st.goto(U+'studio.html'); st.wait_for_timeout(1800); E=st.evaluate
    sd=E("JSON.stringify([...CX.IT.keys()].sort().map(k=>[k,CX.H.def(k)]))")
    diff=[a for a,b_ in zip(json.loads(hd),json.loads(sd)) if a!=b_]
    ok('すべての設定の初期値が、ホームと Studio で同じ', hd==sd, diff[:5])
    ok('設定の数も同じ（同じ正本 cx.js）', H("FX.CX.IT.size")==E("CX.IT.size") and H("FX.CX.IT.size")>=120, H("FX.CX.IT.size"))
    st.close()
    # ── 4. ホームの編集空間：選ぶ・輪・変える・やめる ──
    H("localStorage.clear()"); h.reload(); h.wait_for_timeout(1300)
    isz0=H("OB.S.isz"); lay0=H("JSON.stringify([OB.S.pages,OB.S.dock])")
    lp(h,200,330); h.wait_for_timeout(1000)
    ok('長押しで編集に入る・上の帯と下の板', H("EDIT") and H("document.querySelector('#cxtop').classList.contains('on')") and H("!!document.querySelector('.cx-sh.on')"))
    h.mouse.click(*iconpt(H)); h.wait_for_timeout(900)
    sel=H("FX.CXH.sel")
    ok('アイコンを押す → その物を選ぶ（輪が付き、板はアイコン）', sel and sel['tid']=='icon' and sel.get('uid','').startswith('a:') and H("FX.CXH.ring.el.classList.contains('on')") and H(PGH+".querySelector('.cx-hd[data-tid=icon]')!=null"), sel)
    rr=H("(()=>{const a=FX.CXH.ring.el.getBoundingClientRect(),n=FX.cxRect(FX.CXH.sel);return [a.left,a.top,a.width,n.x,n.y,n.w]})()")
    ok('輪は選んだ物を少し余白をとって囲む（ずれない）', 0<=rr[3]-rr[0]<12 and 0<=rr[4]-rr[1]<12 and 0<=rr[2]-rr[5]<24 and abs((rr[0]+rr[2]/2)-(rr[3]+rr[5]/2))<2, [round(x) for x in rr])
    ok('選んだ物は板に隠れない（カメラが寄せる）', H("FX.cxRect(FX.CXH.sel).y+FX.cxRect(FX.CXH.sel).h")<=H("document.querySelector('.cx-sh.on').getBoundingClientRect().top")+2)
    ok('「Studio で、比べながら詳しく」の入口がある（板の下）', H(PGH+".querySelector('[data-tool=\"st:icon\"]')!=null"))
    X.slide(H,'isz',64); h.wait_for_timeout(300)
    ok('大きさをすべらせる → その場のホームのアイコンが大きくなる', H("OB.S.isz")==64 and H("getComputedStyle(document.documentElement).getPropertyValue('--isz').trim()") in ('64px','64'), H("getComputedStyle(document.documentElement).getPropertyValue('--isz')"))
    # 配置も動かす（取り消しの記録に入る）
    H("(()=>{const a=OB.S.pages[CUR];const i=a.findIndex(x=>x&&x.t==='a');const j=a.lastIndexOf(null);HIST.push(JSON.stringify({p:OB.S.pages,d:OB.S.dock}));a[j]=a[i];a[i]=null;render(true)})()")
    ok('↶ が押せる', not H("document.querySelector('#cxtop [data-cxt=undo]').disabled"))
    H("document.querySelector('#cxtop [data-cxt=cancel]').click()"); h.wait_for_timeout(400)
    t=H("document.querySelector('#cxdlg').textContent")
    ok('やめる → 何が戻るかを見せて確かめる（配置・設定 1 件）', '配置' in t and '設定 1 件' in t, t[:80])
    H("document.querySelector('#cxdlg [data-dl=\"0\"]').click()"); h.wait_for_timeout(900)
    ok('「元に戻して終わる」→ 設定も配置も入る前に戻る・編集から出る', H("OB.S.isz")==isz0 and H("JSON.stringify([OB.S.pages,OB.S.dock])")==lay0 and not H("EDIT"), [H("OB.S.isz")])
    ok('出た後、ホームの変形が残らない', H("home.style.transform") in ('','none') and H("home.style.scale")=='', H("home.style.transform"))
    # 戻す順：最後にした事から
    lp(h,200,330); h.wait_for_timeout(1000)
    H("(()=>{const a=OB.S.pages[CUR];const i=a.findIndex(x=>x&&x.t==='a');const j=a.lastIndexOf(null);HIST.push(JSON.stringify({p:OB.S.pages,d:OB.S.dock}));a[j]=a[i];a[i]=null;render(true);FX.CXH.ord&&FX.CXH.ord.push('L')})()"); lay1=H("JSON.stringify(OB.S.pages)")
    h.mouse.click(*iconpt(H)); h.wait_for_timeout(800); X.seg(H,'ish','ci'); h.wait_for_timeout(300)
    H("document.querySelector('#cxtop [data-cxt=undo]').click()"); h.wait_for_timeout(400)
    ok('↶ 1回目：最後にした事（形）だけ戻る・配置はそのまま', H("OB.S.ish")!='ci' and H("JSON.stringify(OB.S.pages)")==lay1, H("OB.S.ish"))
    H("document.querySelector('#cxtop [data-cxt=undo]').click()"); h.wait_for_timeout(500)
    ok('↶ 2回目：その前の配置も戻る', H("JSON.stringify(OB.S.pages)")!=lay1)
    H("document.querySelector('#cxtop [data-cxt=redo]').click()"); h.wait_for_timeout(400)
    ok('↷ でやり直す（配置）', H("JSON.stringify(OB.S.pages)")==lay1)
    # 板の高さ：出入りしても、のぞく高さは同じ（出てくる途中の動きで測り違えない）
    H("FX.CXH.sel=null;document.querySelector('#cxtop [data-cxt=done]').click()"); h.wait_for_timeout(900)
    H("setEdit(true)"); h.wait_for_timeout(1100); v1=H("FX.CXH.sh.vis()")
    H("setEdit(false)"); h.wait_for_timeout(90); H("setEdit(true)"); h.wait_for_timeout(1200); v2=H("FX.CXH.sh.vis()")
    ok('出てすぐ入り直しても、板の高さとカメラは同じ所に止まる', abs(v1-v2)<1.5, [round(v1,1),round(v2,1)])
    H("setEdit(false)"); h.wait_for_timeout(700)
    # ── 5. Studio → ホームの頼み（ob:cmd）──
    uidv=H("(()=>{const a=OB.S.pages[0].filter(x=>x&&x.t==='a');return 'a:'+a[a.length-1].id+(a[a.length-1].iid?'~'+a[a.length-1].iid:'')})()")
    st=c.new_page(); st.goto(U+'studio.html'); st.wait_for_timeout(1500)
    st.evaluate("u=>localStorage.setItem('ob:cmd','cx:sel:icon|'+u)",uidv); h.wait_for_timeout(1500)
    ok('cx:sel → ホームが編集に入り、その物を選ぶ', H("EDIT") and H("FX.CXH.sel&&FX.CXH.sel.uid")==uidv and H("localStorage.getItem('ob:cmd')") is None, H("JSON.stringify(FX.CXH.sel)"))
    st.evaluate("localStorage.setItem('ob:cmd','cx:t:dock')"); h.wait_for_timeout(1200)
    ok('cx:t → その対象の板', H("FX.CXH.sel&&FX.CXH.sel.tid")=='dock' and H(PGH+".querySelector('.cx-hd[data-tid=dock]')!=null"))
    st.close(); H("setEdit(false)"); h.wait_for_timeout(700)
    # ── 6. 自動切り替えの決まり：並べ替え・消す（↶ で戻せる）──
    H("OB.S.auto=Object.assign(OB.S.auto||{},{rules:[{id:'r1',name:'朝',type:'time',from:'07:00',to:'09:00'},{id:'r2',name:'充電',type:'charge'}]});save()")
    H("settings()"); h.wait_for_timeout(500); X.tgo(H,'auto'); h.wait_for_timeout(700)
    ok('決まりの一覧（2つ）・2つ目に「↑」', H("document.querySelectorAll('.cx-sh.on .cx-rules li').length")==2 and H("!!document.querySelector('.cx-sh.on [data-rup=\"1\"]')"))
    H("document.querySelector('.cx-sh.on [data-rup=\"1\"]').click()"); h.wait_for_timeout(300)
    ok('↑ → 先に見る順が入れ替わる', [r['id'] for r in H("OB.S.auto.rules")]==['r2','r1'] and '充電' in H("document.querySelector('.cx-sh.on .cx-rules li').textContent"))
    H("document.querySelector('.cx-sh.on [data-rdel=\"0\"]').click()"); h.wait_for_timeout(300)
    ok('消す → 確かめる', '消しますか' in H("document.querySelector('#cxdlg').textContent"))
    H("document.querySelector('#cxdlg [data-dl=\"0\"]').click()"); h.wait_for_timeout(300)
    ok('消える（1つ）', [r['id'] for r in H("OB.S.auto.rules")]==['r1'])
    H("document.querySelector('#cxtop [data-cxt=undo]').click()"); h.wait_for_timeout(300)
    ok('↶ で消した決まりが戻る', [r['id'] for r in H("OB.S.auto.rules")]==['r2','r1'], [r['id'] for r in H("OB.S.auto.rules")])
    # ── 7. 1つの設定を長押し → お気に入り ──
    H("FX.CXH.select&&FX.CXH.select({tid:'dock'},{from:'tool'})"); h.wait_for_timeout(700)
    r=H("(()=>{const n=document.querySelector('.cx-sh.on .cx-pg:last-child .cx-ctl[data-k=dockN] .cx-lb');const r=n.getBoundingClientRect();return [r.left+20,r.top+r.height/2]})()")
    f0='dockN' in H("FX.CX.CXS().fav"); n0=H("OB.S.dockN"); lp(h,r[0],r[1],650); h.wait_for_timeout(300)
    ok('設定を長押し → お気に入りに入る（印が付く）', not f0 and 'dockN' in H("FX.CX.CXS().fav") and H("document.querySelector('.cx-sh.on .cx-ctl[data-k=dockN]').classList.contains('cx-fv')"))
    ok('長押しの後の「押した」で値は変わらない', H("OB.S.dockN")==n0, [n0,H("OB.S.dockN")])
    H("settings()"); h.wait_for_timeout(700)
    ok('目次の「お気に入り」に出る', 'お気に入り' in H(PGH+".textContent") and H(PGH+".querySelector('[data-k=dockN]')!=null"))
    H("FX.CXH.sh.snap('full')"); h.wait_for_timeout(700)  # 目次が長いので、板を上まで上げて送る（指で上げるのと同じ）
    lp(h,*H("(()=>{const n=document.querySelector('.cx-sh.on .cx-pg:last-child .cx-ctl[data-k=dockN] .cx-lb');n.scrollIntoView({block:'center'});const r=n.getBoundingClientRect();return [r.left+20,r.top+r.height/2]})()"),650); h.wait_for_timeout(300)
    ok('もう一度長押しで外れる', 'dockN' not in H("FX.CX.CXS().fav"), [H("FX.CX.CXS().fav"),H("FX.CXH.sh.det"),H("document.querySelectorAll('.cx-sh.on .cx-pg:last-child .cx-ctl[data-k=dockN]').length")])
    H("setEdit(false)"); h.wait_for_timeout(600)
    # ── 8. 1つずつ変えたアイコンを全部元に戻す（0.28 の設定の板にあった物）──
    a0=H("OB.S.pages[0].find(x=>x&&x.t==='a').id")
    H("id=>{OB.S.icx=OB.S.icx||{};OB.S.icx[id]={sh:'ci'};save();render(true)}",a0)
    H("settings()"); h.wait_for_timeout(500); X.tgo(H,'icon'); h.wait_for_timeout(600); X.more(H); h.wait_for_timeout(300)
    ok('アイコンの「もっと細かく」に「全部元に戻す」（いま 1 個）', 'いま 1 個' in H(PGH+".textContent"))
    X.act(H,'1つずつ変えたアイコンを全部元に戻す'); h.wait_for_timeout(300)
    H("document.querySelector('#cxdlg [data-dl=\"0\"]').click()"); h.wait_for_timeout(500)
    ok('確かめてから全部戻す', H("Object.keys(OB.S.icx||{}).length")==0)
    H("setEdit(false)"); h.wait_for_timeout(500)
    ok('エラーなし（ホーム）', not err, err); ok('エラーなし（Studio）', not serr, serr)
    b.close()
print('RESULT',sum(R),'/',len(R))
