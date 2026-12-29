import os as _os;_B=_os.path.dirname(_os.path.abspath(__file__))
# 0.30：フォルダの中のメニューとページ式／時計・日付／ドックの名前／遊びの演出／動きの速さ／アプリを開く動き（アプリ版のまね）
from playwright.sync_api import sync_playwright
import json,sys as _s;_s.path.insert(0,_B);import tcx as X
R=[]
def ok(n,c,i=''): R.append(bool(c)); print(('OK ' if c else 'NG ')+n+' '+str(i)[:260])
U='http://127.0.0.1:8765/'
MOCK="""window.__O=[];const L=[...'ABCDEFGHIJKLMNOPQRST'].map((c,i)=>({id:'i'+i,pkg:'p'+i,name:c+'app',cat:0}));window.__L=L;
window.OrbitNative={apps:()=>JSON.stringify(window.__L),vibrate(){},battery:()=>'{"level":63,"charging":false}',state:()=>'{"home":"orbit"}',showWallpaper(){},notifGranted:()=>false,launchAs(...a){__O.push(['launchAs',...a]);return true},launch(...a){__O.push(['launch',...a]);return true},uninstall(i){__O.push(['uninstall',i])},appInfo(i){__O.push(['info',i])}};
if(!localStorage.getItem('ob:s'))localStorage.setItem('ob:s',JSON.stringify({onb:1,onbV:9,permAskV:10}))"""
MKF="""(n)=>{const g=OB.S.pages[0],i=Math.max(0,g.findIndex(x=>x&&x.t==='a')),f=g[i]={t:'f',fid:900,name:'F',apps:FX.APPS.slice(0,n).map(a=>a.id)};render();openFolder(f);return i}"""
def lp(h,sel,n=0):
    r=h.evaluate("([s,n])=>{const r=document.querySelectorAll(s)[n].getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]}",[sel,n]); h.mouse.move(*r); h.mouse.down(); h.wait_for_timeout(620); h.mouse.up(); h.wait_for_timeout(250)
LABS="[...document.querySelectorAll('#menu button')].map(b=>(b.getAttribute('aria-label')||b.textContent).trim())"
with sync_playwright() as p:
    b=p.chromium.launch(); er=[]
    # ═══ 1. アプリ版のまね：フォルダの中の長押し・起動 ═══
    c=b.new_context(viewport={'width':390,'height':844},has_touch=True); c.add_init_script(MOCK); h=c.new_page(); h.on('pageerror',lambda e: er.append(str(e.stack or e)[:300])); h.goto(U+'orbit_apk.html'); h.wait_for_timeout(1300); H=h.evaluate
    H(MKF,10); h.wait_for_timeout(700); lp(h,'#fg .da .ic',4); m=H(LABS)
    ok('フォルダの中を長押し：アンインストール・情報・アイコン・出す・お気に入り・まとめて選ぶ', all(any(k in x for x in m) for k in ['アンインストール','アプリ情報','アイコンを変える','フォルダから出す','お気に入り','まとめて選ぶ']), m)
    al=H("(()=>[...['#menu','#fbox']].map(s=>{const m=getComputedStyle(document.querySelector(s)).backgroundColor.match(/[\\d.]+/g);return m[3]==null?1:+m[3]}))()"); ok('ぼかしを切っていても、メニューとフォルダの後ろが透けて字が重ならない', H("document.querySelector('#app').classList.contains('nb')") and min(al)>=.88, al)
    ok('アンインストールは「その他」に隠れない', H("(()=>{const x=[...document.querySelectorAll('#menu button')].find(b=>b.textContent.includes('アンインストール'));return x&&x.offsetHeight>0})()"))
    H("[...document.querySelectorAll('#menu button')].find(b=>b.textContent.includes('アンインストール')).click()"); h.wait_for_timeout(200)
    id5=H("FO.apps[4]"); ok('押すと、そのアプリを Android に頼む（確認は Android が出す）', H("__O.filter(x=>x[0]==='uninstall').map(x=>x[1]).join()")=='i4', H("__O"))
    H("__L.splice(__L.findIndex(a=>a.id==='i4'),1);ORBIT_N.on('apps')"); h.wait_for_timeout(500)
    ok('消えたら、開いたままのフォルダからも消える', H("!!FO&&document.querySelectorAll('#fg .da').length")==9, H("document.querySelectorAll('#fg .da').length"))
    n0=H("OB.S.pages.flat().filter(x=>x&&x.t==='a').length"); lp(h,'#fg .da .ic',0); H("[...document.querySelectorAll('#menu button')].find(b=>(b.getAttribute('aria-label')||b.textContent).includes('フォルダから出す')).click()"); h.wait_for_timeout(500)
    ok('フォルダから出す：フォルダから外れてホームに1つ増える', H("FO.apps.length")==8 and H("OB.S.pages.flat().filter(x=>x&&x.t==='a').length")==n0+1)
    lp(h,'#fg .da .ic',1); H("(()=>{const x=[...document.querySelectorAll('#menu button')].find(b=>b.textContent.includes('その他'));x&&x.click()})()"); h.wait_for_timeout(150); H("[...document.querySelectorAll('#menu button')].find(b=>b.textContent.includes('まとめて選ぶ')).click()"); h.wait_for_timeout(200)
    ok('まとめて選ぶ：押したアプリが選ばれた所から', H("document.querySelectorAll('#fg .da.fsel').length")==1); H("closeFolder()"); h.wait_for_timeout(500)
    # 起動
    H("__O.length=0"); H("(()=>{const e=[...OB.ELS.values()].find(e=>e._it.t==='a');FX.launch(FX.BY?FX.BY[e._it.id]:BY[e._it.id],e.querySelector('.ic'))})()"); o=H("__O")
    ok('アプリを開く：押したその場で Android に渡す（待たない）・動きの種類も渡す', len(o)==1 and o[0][0]=='launchAs' and o[0][-1]=='icon', o)
    ok('ORBIT の黒い板は重ねない（動きが2重にならない）', H("getComputedStyle(document.querySelector('#zoom')).display")=='none')
    H("(()=>{const e=[...OB.ELS.values()].find(e=>e._it.t==='a');FX.launch(BY[e._it.id],e.querySelector('.ic'))})()"); ok('続けて2回押しても1回だけ', len(H("__O"))==1)
    h.wait_for_timeout(450); s1=H("+document.querySelector('#home').style.scale"); ok('その間、ホームは少しだけ奥へ', .93<s1<.965, s1)
    H("ORBIT_N.on('resume')"); h.wait_for_timeout(900); ok('戻ると元の大きさ（残らない）', H("document.querySelector('#home').style.scale")=='' and not H("FX.AWY.on"))
    h.wait_for_timeout(300); H("FX.awayGo(true)"); h.wait_for_timeout(2100); ok('アプリが開かなかった時も、自分で元に戻る', H("document.querySelector('#home').style.scale")=='', H("document.querySelector('#home').style.scale"))
    H("OB.S.openFx='sys';__O.length=0;(()=>{const e=[...OB.ELS.values()].find(e=>e._it.t==='a');FX.launch(BY[e._it.id],e.querySelector('.ic'))})()"); h.wait_for_timeout(200); ok('「端末まかせ」：ホームは動かさない', H("__O[0][__O[0].length-1]")=='sys' and H("document.querySelector('#home').style.scale")=='')
    H("FX.CX.put({dtMore:'batt'})"); h.wait_for_timeout(400); ok('日付のとなりに電池（端末から取れた値だけ）', '63%' in H("document.querySelector('#clock span').textContent"), H("document.querySelector('#clock span').textContent"))
    c.close()
    # ═══ 2. フォルダのページ式 ═══
    c=b.new_context(viewport={'width':390,'height':844},has_touch=True); h=c.new_page(); h.on('pageerror',lambda e: er.append(str(e.stack or e)[:300])); h.goto(U+'orbit.html'); h.wait_for_timeout(1100); H=h.evaluate
    ok('初期はスクロール（前と同じ）', H("OB.S.fd.view")=='scroll' and H("OB.S.pgFx")=='flat' and not H("OB.S.dockLab") and H("OB.S.pinch")=='none')
    H(MKF,22); h.wait_for_timeout(600); ok('スクロール：点は出ない', H("document.querySelectorAll('#fdots button').length")==0)
    H("FX.CX.put({'fd.view':'page','fd.cols':3,'fd.rows':3})"); h.wait_for_timeout(300)
    g=H("(()=>{const g=document.querySelector('#fg');return [FX.FDP.n,g.clientWidth,g.scrollWidth,document.querySelectorAll('#fdots button').length]})()"); ok('ページ：22個を 3×3 で3ページ・端までちょうどめくれる', g[0]==3 and g[3]==3 and abs(g[2]-g[1]*3)<=2, g)
    vis="(()=>{const g=document.querySelector('#fg').getBoundingClientRect();return [...document.querySelectorAll('#fg .da')].filter(n=>{const r=n.getBoundingClientRect();return r.left>=g.left-1&&r.right<=g.right+1}).length})()"
    ok('1ページ目は9個', H(vis)==9, H(vis)); h.mouse.click(*H("(()=>{const r=document.querySelectorAll('#fdots button')[2].getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]})()")); h.wait_for_timeout(800)
    ok('点を押すと3ページ目（4個）・印も移る', H(vis)==4 and H("FX.FDP.cur")==2 and H("[...document.querySelectorAll('#fdots button')].findIndex(b=>b.classList.contains('on'))")==2, [H(vis),H("FX.FDP.cur")])
    H("drawFolder()"); h.wait_for_timeout(100); ok('描き直しても、見ているページのまま', H("FX.FDP.cur")==2)
    H("(()=>{const q=document.querySelector('#fq');q.value='line';q.dispatchEvent(new Event('input',{bubbles:true}))})()"); h.wait_for_timeout(200); ok('中を探すと1ページにまとまる', H("FX.FDP.n")==1 and H(vis)>=1, [H("FX.FDP.n"),H(vis)])
    H("(()=>{const q=document.querySelector('#fq');q.value='';q.dispatchEvent(new Event('input',{bubbles:true}))})()"); h.wait_for_timeout(200)
    # 並べ替え（端で次のページへ）
    r=H("(()=>{const r=document.querySelector('#fg .da .ic').getBoundingClientRect(),b=document.querySelector('#fbox').getBoundingClientRect();return [r.left+28,r.top+28,b.right-8]})()"); a0=H("FO.apps[0]"); h.mouse.move(r[0],r[1]); h.mouse.down(); h.wait_for_timeout(560)
    for i in range(1,11): h.mouse.move(r[0]+(r[2]-r[0])*i/10,r[1]); h.wait_for_timeout(16)
    h.wait_for_timeout(900); pg=H("FX.FDP.cur"); h.mouse.move(r[0]+90,r[1]); h.wait_for_timeout(60); h.mouse.move(r[0]+100,r[1]+4); h.wait_for_timeout(120); h.mouse.up(); h.wait_for_timeout(400); i1=H("a=>FO.apps.indexOf(a)",a0)
    ok('運んだまま端で待つと次のページへ・そこに置ける', pg>=1 and i1>=9, [pg,i1])
    H("FX.CX.put({'fd.view':'scroll'})"); h.wait_for_timeout(200); ok('スクロールに戻すと、置き方の指定も残らない', H("document.querySelector('#fg .da').style.gridColumn")=='' and not H("document.querySelector('#fbox').classList.contains('fd-page')"))
    H("closeFolder()"); h.wait_for_timeout(500)
    # ═══ 3. 時計と日付 ═══
    H("FX.setNow(()=>new Date(2026,11,29,21,5,0));tick()"); ck=lambda: H("document.querySelector('#clock b').textContent"); dt=lambda: H("document.querySelector('#clock span').textContent")
    ok('初期の書き方は前と同じ', ck()=='21:05' and dt()=='12月29日 火曜日', [ck(),dt()])
    H("FX.CX.put({ckH12:1,ckZero:1})"); h.wait_for_timeout(100); ok('12時間・頭に0', ck()=='09:05', ck())
    H("FX.CX.put({ckCol:'c',ckHex:'#ff8a3d',dtCol:'ck',dtSize:24})"); h.wait_for_timeout(100); st=H("[getComputedStyle(document.querySelector('#clock b')).color,getComputedStyle(document.querySelector('#clock span')).color,getComputedStyle(document.querySelector('#clock span')).fontSize]"); ok('時計を好きな色に・日付を同じ色と大きさに', st==['rgb(255, 138, 61)','rgb(255, 138, 61)','24px'], st)
    out={}
    for k in ['js','yr','wa','en','el','iso']: H("k=>FX.CX.put({dtFmt:k})",k); h.wait_for_timeout(60); out[k]=dt()
    ok('日付の書き方', out=={'js':'12/29（火）','yr':'2026年12月29日（火）','wa':'令和8年12月29日','en':'Tue, Dec 29','el':'Tuesday, December 29','iso':'2026.12.29'}, out)
    H("FX.CX.put({dtFmt:'x',dtTxt:'EEEE d'})"); h.wait_for_timeout(60); ok('自分で書く', dt()=='火曜日 29', dt())
    y=lambda s: H("s=>document.querySelector(s).getBoundingClientRect().top",s); H("FX.CX.put({dtPos:'above'})"); h.wait_for_timeout(60); ok('日付を時計の上に', y('#clock span')<y('#clock b'))
    H("FX.CX.put({ckAnim:'roll'})"); h.wait_for_timeout(60); H("FX.setNow(()=>new Date(2026,11,29,21,6,0));tick()"); ok('数字が回る：変わった数字だけ・読める字は同じ', ck()=='09:06' and H("document.querySelectorAll('#clock b .ch').length")==1, ck())
    H("OB.S.bg=2;OB.S.tod=0;applyFeel()"); ok('明るい背景でも、選んだ色が勝つ', H("getComputedStyle(document.querySelector('#clock b')).color")=='rgb(255, 138, 61)')
    H("FX.CX.put({ckCol:'w'})"); h.wait_for_timeout(100); ok('自動に戻すと、明るい背景で濃い字', H("getComputedStyle(document.querySelector('#clock b')).color")=='rgb(23, 33, 26)', H("getComputedStyle(document.querySelector('#clock b')).color")); H("OB.S.bg=0;OB.S.tod=1;applyFeel()")
    # 設定の画面：時計・日付を押し分ける／好きな色の面
    H("settings()"); h.wait_for_timeout(700); X.tgo(H,'date'); h.wait_for_timeout(500); ok('目次に日付がある', X.sel(H)=='date')
    ok('好きな色の面は「好きな色」を選んだ時だけ', not H("!!document.querySelector('.cx-onhome .cx-pg:last-child .cx-pad')")); X.seg(H,'dtCol','c'); h.wait_for_timeout(400); H("FX.CXH.sh.snap('full')"); h.wait_for_timeout(600)
    r=H("(()=>{const n=document.querySelector('.cx-onhome .cx-pg:last-child .cx-pad');if(!n)return null;n.scrollIntoView({block:'center'});const r=n.getBoundingClientRect();return [r.left,r.top,r.width,r.height]})()"); ok('選ぶと面が出る', r is not None, r)
    h2=H("OB.S.dtHex"); u0=H("FX.CX.UND.length"); h.mouse.move(r[0]+20,r[1]+20); h.mouse.down()
    for i in range(1,9): h.mouse.move(r[0]+20+(r[2]-60)*i/8,r[1]+20); h.wait_for_timeout(16)
    h.mouse.up(); h.wait_for_timeout(100); x1=H("OB.S.dtHex"); ok('指でなぞると色が変わる・取り消しは1回分', x1!=h2 and len(x1)==7 and H("FX.CX.UND.length")==u0+1, [h2,x1,H("FX.CX.UND.length")-u0])
    ok('ホームの日付がその色', H("(()=>{const c=getComputedStyle(document.querySelector('#clock span')).color.match(/\\d+/g).map(Number);return '#'+c.slice(0,3).map(x=>x.toString(16).padStart(2,'0')).join('')})()")==x1)
    H("document.querySelector('#cxtop [data-cxt=done]').click()"); h.wait_for_timeout(700)
    # ═══ 4. ドックの名前 ═══
    d0=H("[...document.querySelectorAll('#dock .it em')].filter(n=>n.offsetHeight>0).length"); H("FX.CX.put({dockLab:1})"); h.wait_for_timeout(400)
    q=H("(()=>{const d=document.querySelector('#dockbg').getBoundingClientRect();return [...document.querySelectorAll('#dock .it')].map(n=>{const e=n.querySelector('em').getBoundingClientRect(),i=n.querySelector('.ic').getBoundingClientRect();return e.height>0&&i.top>=d.top&&e.bottom<=d.bottom+1&&e.top>=i.bottom-1})})()"); ok('ドックの名前：初期は出ない・入れると板の中におさまる', d0==0 and len(q)>0 and all(q), [d0,q])
    H("FX.CX.put({labels:0})"); h.wait_for_timeout(300); ok('アイコンの名前を切っていても、ドックだけ出せる', H("[...document.querySelectorAll('#dock .it em')].every(n=>n.offsetHeight>0)") and H("[...document.querySelectorAll('#pages .it em')].every(n=>n.offsetHeight===0)")); H("FX.CX.put({labels:1})"); h.wait_for_timeout(200)
    # ═══ 5. ページ・動き ═══
    H("(()=>{S.pages.push(cells(1));S.pages[1][5]={t:'a',id:FX.APPS[3].id,iid:77};save();render(true)})()")
    for m in ['depth','wave','fade','small']:
        mid=H("m=>{S.pgFx=m;pgPut(W*.5);return [...OB.ELS.values()].some(e=>e.style.scale||e.style.translate||e.style.opacity)}",m); end=H("()=>{pgPut(0);return [...OB.ELS.values()].some(e=>e.style.scale||e.style.translate||e.style.opacity)}"); ok('めくる動き '+m+'：途中だけ効いて、止まると残らない', mid and not end,[mid,end])
    H("S.pgFx='flat';goPage(0)")
    t=H("""()=>{const run=hz=>{const o={v:0,t:1,vel:0};let n=0;while(Math.abs(1-o.v)>.02||Math.abs(o.vel)>.1){FX.spStep(o,FK(),FC(),1/hz);if(++n>2000)break}return n/hz};return [60,90,144].map(run)}"""); ok('ばねの速さが画面のコマ数で変わらない（60・90・144Hz の計算）', max(t)-min(t)<.03, t)
    # 離した指の速さと、離した直後の動きの速さがつながる
    H("goPage(0);render(true)"); h.wait_for_timeout(600); V=H("""()=>new Promise(res=>{const L=[];PX.v=PX.t=100;goPage(1,900);let t0=0,n=0;const f=t=>{L.push([t,PX.v]);if(++n<5)requestAnimationFrame(f);else res(L)};requestAnimationFrame(f)})"""); sp=(V[1][1]-V[0][1])/max(1,(V[1][0]-V[0][0]))*1000; ok('指で離した速さから続けて動き出す（900px/秒 → その2倍以内から加速）', 600<sp<2600, round(sp))
    h.wait_for_timeout(700)
    # ═══ 6. 遊びの演出 ═══
    ok('遊びの演出は初期は切：世界の星・相棒は出ない', H("OB.S.ft.play")==0 and H("(OB.S.pet=1,FX.FXE.sync(),FX.FXE.n)")==0, H("FX.FXE.n"))
    H("settings()"); h.wait_for_timeout(700); X.tgo(H,'play'); h.wait_for_timeout(500); n1=H("document.querySelectorAll('.cx-onhome .cx-pg:last-child [data-it],.cx-onhome .cx-pg:last-child [data-act]').length"); X.sw(H,'ft.play') if hasattr(X,'sw') else H("document.querySelector('.cx-onhome .cx-pg:last-child [data-sw=\"ft.play\"]').click()"); h.wait_for_timeout(600); n2=H("document.querySelectorAll('.cx-onhome .cx-pg:last-child [data-it],.cx-onhome .cx-pg:last-child [data-act]').length")
    ok('入れると、前の項目が全部戻る（消していない）・星も出る', n1==1 and n2>=12 and H("FX.FXE.n")>40, [n1,n2,H("FX.FXE.n")])
    ok('切の時は、設定を探しても出ない', H("(FX.CX.put({'ft.play':0}),FX.CX.search('相棒').filter(x=>x.it&&x.it.k==='pet').length)")==0)
    ok('手ざわり（素材）は目次に出さない・探せば出る', H("(FX.CX.H,!!FX.CX.T.mat.hide())") and H("FX.CX.search('素材').some(x=>x.tid==='mat'||x.it&&x.it.tid==='mat')"))
    H("document.querySelector('#cxtop [data-cxt=done]').click()"); h.wait_for_timeout(600)
    # ═══ 7. 前の版の保存・2本指 ═══
    H("(()=>{const s=JSON.parse(localStorage.getItem('ob:s'));delete s.ft.play;delete s.fd.view;delete s.fd.rows;delete s.dtFmt;s.fd.cols=4;s.pet=1;s.world='sea';localStorage.setItem('ob:s',JSON.stringify(s))})()"); h.evaluate("window.save=()=>{}"); h.reload(); h.wait_for_timeout(1200); H=h.evaluate
    ok('前の版の保存：新しい値だけ初期値で埋まり、前の値は残る', H("[S.fd.view,S.fd.rows,S.fd.cols,S.dtFmt,S.ft.play,S.pet].join()")=='scroll,4,4,jp,0,1', H("[S.fd.view,S.fd.rows,S.fd.cols,S.dtFmt,S.ft.play,S.pet].join()"))
    cd=c.new_cdp_session(h); tp=lambda t,pts: cd.send('Input.dispatchTouchEvent',{'type':t,'touchPoints':[{'x':x,'y':y_,'id':i} for i,(x,y_) in enumerate(pts)]})
    def pinch():
        tp('touchStart',[(80,300)]); tp('touchStart',[(80,300),(310,300)])
        for i in range(1,9): tp('touchMove',[(80+i*9,300),(310-i*9,300)]); h.wait_for_timeout(16)
        tp('touchEnd',[]); h.wait_for_timeout(700)
    pinch(); ok('2本の指：初期は何も起きない', not H("OB.EDIT") and H("DY.t")==1); H("S.pinch='edit'"); pinch(); ok('2本の指でつまむ → 編集', H("OB.EDIT"))
    ok('エラーなし', not er, er); b.close()
print('RESULT',sum(R),'/',len(R))
