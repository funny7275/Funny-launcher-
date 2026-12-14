#!/usr/bin/env python3
import os as _os;_B=_os.path.dirname(_os.path.dirname(_os.path.abspath(__file__)))
"""ORBIT 性能の基準計測（ブラウザでのシミュレーション。実機の値ではない）
使い方: python3 perf/bench.py <ラベル> [回数]
 - Chromium（Playwright）・390×844・2倍密度・タッチあり・CPU 4倍遅延（CDP Emulation.setCPUThrottlingRate）
 - アプリ版（orbit_apk.html）を http で開き、Android の橋はまね（呼ばれた回数を数える）
 - アプリ 262 個、Android のウィジェット 1 個、音楽（再生中）の部品 1 個、40 個入りのフォルダ 1 個"""
import json,sys,statistics as st,time,subprocess,os
from playwright.sync_api import sync_playwright
LABEL=sys.argv[1] if len(sys.argv)>1 else 'run'; N=int(sys.argv[2]) if len(sys.argv)>2 else 5
URL='http://127.0.0.1:8765/'; THR=4; IDLE=int(os.environ.get('IDLE','60'))
NAMES=['LINE','YT Music','Gmail','Spotify','時計','カレンダー','設定','カメラ','Chrome','マップ']+[f'{w} {i+1}' for i,w in zip(range(252),(['アプリ','ゲーム','Tool','メール','ショップ','ニュース','Photo','Bank','旅行','Music']*30))]
def state(full):
    pg=[None]*20; pg[8]={'t':'a','id':'時計'}; pg[9]={'t':'a','id':'カレンダー'}; pg[10]={'t':'a','id':'設定'}; pg[11]={'t':'a','id':'Spotify'}
    pg[12]={'t':'f','fid':1,'name':'たくさん','apps':NAMES[10:50]}
    if full:
        pg[0]={'t':'w','awid':7,'label':'時計','w':4,'h':2}
        pg[4]={'t':'o','k':'music','w':4,'h':2}
    return {'onb':1,'cols':4,'rows':6,'badge':1,'permAskV':10,'fid':2,'pages':[pg,[None]*24,[None]*24],'dock':[{'t':'a','id':'LINE'},{'t':'a','id':'Chrome'},{'t':'a','id':'カメラ'},{'t':'a','id':'Gmail'}]}
INIT=r"""
(()=>{const W=window;const P=W.__P={raf:0,rafBy:{},ivAct:new Map(),ivFire:0,toFire:0,mut:0,lt:[],br:{},t:{}};
const tag=()=>{const s=(new Error().stack||'').split('\n')[3]||'';const m=/at (\S+)/.exec(s);return m?m[1]:'?'};
const rA=W.requestAnimationFrame;W.requestAnimationFrame=function(f){P.raf++;const k=tag();P.rafBy[k]=(P.rafBy[k]||0)+1;return rA.call(W,f)};
const sI=W.setInterval,cI=W.clearInterval,sT=W.setTimeout;
W.setInterval=function(f,ms,...a){const id=sI.call(W,function(){P.ivFire++;return f.apply(this,arguments)},ms,...a);P.ivAct.set(id,ms);return id};
W.clearInterval=function(id){P.ivAct.delete(id);return cI.call(W,id)};
W.setTimeout=function(f,ms,...a){return sT.call(W,typeof f==='function'?function(){P.toFire++;return f.apply(this,arguments)}:f,ms,...a)};
try{new PerformanceObserver(l=>{for(const e of l.getEntries())P.lt.push([Math.round(e.startTime),Math.round(e.duration)])}).observe({type:'longtask',buffered:true})}catch(e){}
const mark=(k,c)=>{if(P.t[k]==null&&c())P.t[k]=performance.now()};
const poll=()=>{try{mark('clock',()=>{const b=document.querySelector('#clock b');return b&&b.textContent.trim()});mark('icons',()=>window.OB&&OB.ELS&&OB.ELS.size>0&&[...OB.ELS.values()].some(n=>n.isConnected&&n.getBoundingClientRect().width>0))}catch(e){}if(P.t.clock==null||P.t.icons==null)rA.call(W,poll)};rA.call(W,poll);
document.addEventListener('DOMContentLoaded',()=>{new MutationObserver(m=>{P.mut+=m.length}).observe(document.documentElement,{subtree:true,childList:true,attributes:true,characterData:true})});
const M={on:true,pkg:'p1',app:'YT Music',title:'夜に駆ける',artist:'YOASOBI',playing:true,art:'p1~a1',dur:261000,pos:60000,spd:1,at:1000,now:1000};
const base={apps:()=>JSON.stringify(%NAMES%.map((n,i)=>({id:'i'+i,pkg:'p'+i,name:n,cat:i%8}))),battery:()=>'{"level":64,"charging":false}',state:()=>JSON.stringify({home:'orbit',notif:true,cal:true,a11y:false}),notifGranted:()=>true,notifs:()=>'[]',homeRole:()=>'orbit',
 media:()=>{M.now=1000+performance.now();M.at=1000;M.pos=60000;return JSON.stringify(M)},mediaCmd:()=>true,launch:()=>true,events:()=>'[]',widgetLayout:()=>true,widgetKeep:()=>true,animScale:()=>1,vibrate:()=>{},showWallpaper:()=>{},sysInfo:()=>'{}',conn:()=>'{"wifi":true,"bt":false}'};
W.OrbitNative=new Proxy(base,{get(t,k){if(typeof k!=='string')return undefined;return (...a)=>{P.br[k]=(P.br[k]||0)+1;return k in t?t[k](...a):null}}});
localStorage.setItem('ob:s',%STATE%);
})();
"""
def cdpm(c): return {x['name']:x['value'] for x in c.send('Performance.getMetrics')['metrics']}
def stat(v): v=[x for x in v if x is not None]; return {'avg':round(st.mean(v),1),'max':round(max(v),1),'n':len(v)} if v else None
OPS=r"""
window.__op=()=>{window.__F=[];window.__LT0=__P.lt.length;let l=performance.now();window.__run=true;(function f(t){if(!__run)return;__F.push(t-l);l=t;requestAnimationFrame(f)})(l)};
window.__opEnd=()=>{__run=false;const F=__F.slice(1);const lt=__P.lt.slice(__LT0);return {frames:F.length,drops:F.filter(x=>x>25).length,maxFrame:Math.round(Math.max(0,...F)),ltMs:lt.reduce((s,x)=>s+x[1],0)}};
window.__resp=(fn)=>new Promise(r=>{const t0=performance.now();fn();requestAnimationFrame(()=>requestAnimationFrame(()=>r(performance.now()-t0)))});0;
"""
def newpage(b,full=True,thr=THR):
    ctx=b.new_context(viewport={'width':390,'height':844},has_touch=True,device_scale_factor=2)
    ctx.add_init_script(INIT.replace('%NAMES%',json.dumps(NAMES,ensure_ascii=False)).replace('%STATE%',json.dumps(json.dumps(state(full),ensure_ascii=False),ensure_ascii=False)))
    ctx.route('**/icon/**',lambda r:r.fulfill(status=404,body='')); ctx.route('**/mart/**',lambda r:r.fulfill(status=404,body=''))
    pg=ctx.new_page(); c=ctx.new_cdp_session(pg); c.send('Performance.enable')
    if thr>1: c.send('Emulation.setCPUThrottlingRate',{'rate':thr})
    errs=[]; pg.on('pageerror',lambda e: errs.append(str(e.stack)[:600]))
    return ctx,pg,c,errs
def boot(b,thr):
    ctx,pg,c,errs=newpage(b,True,thr); out=[]
    for k in range(2):
        if k==0: pg.goto(URL+'orbit_apk.html')
        else: pg.reload()
        pg.wait_for_timeout(5000); E=pg.evaluate
        nav=E("(()=>{const n=performance.getEntriesByType('navigation')[0],p=performance.getEntriesByType('paint').find(x=>x.name==='first-contentful-paint');return {fcp:p?p.startTime:null,dcl:n.domContentLoadedEventEnd,load:n.loadEventEnd}})()")
        lt=E("__P.lt"); last=max([s+d for s,d in lt if s<5000]+[nav['dcl']])
        m=cdpm(c)
        out.append({'fcp':nav['fcp'],'dcl':nav['dcl'],'tti':last,'clock':E("__P.t.clock"),'icons':E("__P.t.icons"),'longest':max([d for s,d in lt]+[0]),'cpu5s':m['TaskDuration']*1000,'heapMB':m['JSHeapUsedSize']/1e6})
    ctx.close(); return out,errs
def idle(b,full,secs):
    ctx,pg,c,errs=newpage(b,full); pg.goto(URL+'orbit_apk.html'); pg.wait_for_timeout(4000); E=pg.evaluate
    E("__P.raf=0;__P.rafBy={};__P.ivFire=0;__P.toFire=0;__P.mut=0;__P.br={};__P.lt=[]"); m0=cdpm(c); h0=m0['JSHeapUsedSize']
    pg.wait_for_timeout(secs*1000); m1=cdpm(c)
    r={'rafPerSec':E("__P.raf")/secs,'rafBy':E("Object.fromEntries(Object.entries(__P.rafBy).map(([k,v])=>[k,Math.round(v/%d)]))"%secs),'intervals':E("[...__P.ivAct.values()]"),'intervalFiresPerMin':E("__P.ivFire")*60/secs,'timeoutFiresPerMin':E("__P.toFire")*60/secs,
       'cpuMsPerSec':(m1['TaskDuration']-m0['TaskDuration'])*1000/secs,'scriptMsPerSec':(m1['ScriptDuration']-m0['ScriptDuration'])*1000/secs,'layoutsPerMin':(m1['LayoutCount']-m0['LayoutCount'])*60/secs,'styleRecalcsPerMin':(m1['RecalcStyleCount']-m0['RecalcStyleCount'])*60/secs,
       'domMutPerMin':E("__P.mut")*60/secs,'bridgePerMin':{k:round(v*60/secs) for k,v in E("__P.br").items()},'heapDeltaMB':(m1['JSHeapUsedSize']-h0)/1e6,'hbTasks':E("typeof HBT!=='undefined'?HBT.T.size:null"),'longtasks':len(E("__P.lt"))}
    ctx.close(); return r,errs
def drag(pg,x0,y0,x1,y1,n=12,hold=0,dt=16):
    pg.mouse.move(x0,y0); pg.mouse.down(); pg.wait_for_timeout(hold)
    for i in range(1,n+1): pg.mouse.move(x0+(x1-x0)*i/n,y0+(y1-y0)*i/n); pg.wait_for_timeout(dt)
    pg.mouse.up()
def ops(b):
    ctx,pg,c,errs=newpage(b,True); pg.goto(URL+'orbit_apk.html'); pg.wait_for_timeout(4000); E=pg.evaluate; E(OPS); R={}
    def run(name,act,wait=700):
        E("__op()"); x=act(); pg.wait_for_timeout(wait); r=E("__opEnd()")
        if isinstance(x,(int,float)): r['respMs']=x
        R[name]=r
    run('page_switch',lambda:[drag(pg,330,560,60,560),pg.wait_for_timeout(500),drag(pg,60,560,330,560)])
    run('drawer_open',lambda:drag(pg,195,700,195,150),900)
    def typ():
        t=[]
        for ch in ['y','o','u']:
            t.append(E("(()=>{const i=document.querySelector('#q input');const t0=performance.now();i.value+=%r;i.dispatchEvent(new Event('input',{bubbles:true}));return performance.now()-t0})()"%ch)); pg.wait_for_timeout(120)
        return max(t)
    run('search_type',typ)
    E("(()=>{const i=document.querySelector('#q input');i.value='';i.dispatchEvent(new Event('input',{bubbles:true}))})()"); pg.wait_for_timeout(400)
    run('filter_tab',lambda:E("__resp(()=>{const b=[...document.querySelectorAll('#dtab [data-dt]')].find(x=>x.dataset.dt==='freq')||document.querySelectorAll('#dtab button')[1];b&&b.click()})"))
    run('filter_back',lambda:E("__resp(()=>{const b=[...document.querySelectorAll('#dtab [data-dt]')].find(x=>x.dataset.dt==='all')||document.querySelectorAll('#dtab button')[0];b&&b.click()})"))
    def fling():
        for k in range(6): drag(pg,195,760,195,180,n=5,dt=12); pg.wait_for_timeout(160)
    run('drawer_fast_scroll',fling,800)
    run('back_home',lambda:E("__resp(()=>ORBIT_N.back())"),800)
    run('folder_open',lambda:E("__resp(()=>openFolder(OB.S.pages[0].find(x=>x&&x.t==='f')))"),700)
    def fscroll():
        for k in range(4): drag(pg,195,640,195,300,n=6,dt=14); pg.wait_for_timeout(150)
    run('folder_scroll',fscroll,600)
    E("ORBIT_N.back()"); pg.wait_for_timeout(500)
    run('widget_show',lambda:E("__resp(()=>{FX.addPart('batt')})"),700)
    run('settings_open',lambda:E("__resp(()=>settings())"),700)
    E("ORBIT_N.back()"); pg.wait_for_timeout(400)
    run('app_launch_return',lambda:E("__resp(()=>{ORBIT_N.on('pause');ORBIT_N.on('resume')})"),900)
    R['errs']=errs; ctx.close(); return R
def studio(b):
    out=[]
    for k in range(N):
        ctx=b.new_context(viewport={'width':390,'height':844},has_touch=True,device_scale_factor=2); pg=ctx.new_page(); c=ctx.new_cdp_session(pg); c.send('Performance.enable'); c.send('Emulation.setCPUThrottlingRate',{'rate':THR})
        pg.goto(URL+'studio.html'); pg.wait_for_timeout(5000)
        nav=pg.evaluate("(()=>{const n=performance.getEntriesByType('navigation')[0],p=performance.getEntriesByType('paint').find(x=>x.name==='first-contentful-paint');return {fcp:p?p.startTime:null,load:n.loadEventEnd}})()")
        m=cdpm(c); nav['cpu5s']=m['TaskDuration']*1000; nav['heapMB']=m['JSHeapUsedSize']/1e6; nav['frames']=len(pg.frames); out.append(nav); ctx.close()
    return out
def churn(b):
    ctx,pg,c,errs=newpage(b,True); pg.goto(URL+'orbit_apk.html'); pg.wait_for_timeout(4000); E=pg.evaluate
    c.send('HeapProfiler.enable'); res=[]
    for rnd in range(4):
        for k in range(5):
            drag(pg,195,700,195,150); pg.wait_for_timeout(500); E("ORBIT_N.back()"); pg.wait_for_timeout(300)
            E("openFolder(OB.S.pages[0].find(x=>x&&x.t==='f'))"); pg.wait_for_timeout(400); E("ORBIT_N.back()"); pg.wait_for_timeout(300)
            E("settings()"); pg.wait_for_timeout(300); E("ORBIT_N.back()"); pg.wait_for_timeout(300)
            pg.mouse.move(195,420); pg.mouse.down(); pg.wait_for_timeout(800); pg.mouse.up(); pg.wait_for_timeout(400); E("ORBIT_N.back()"); pg.wait_for_timeout(400)
        c.send('HeapProfiler.collectGarbage'); m=cdpm(c)
        res.append({'heapMB':round(m['JSHeapUsedSize']/1e6,2),'nodes':m['Nodes'],'listeners':m['JSEventListeners'],'intervals':E("__P.ivAct.size"),'dom':E("document.getElementsByTagName('*').length")})
    ctx.close(); return res,errs
if __name__=='__main__':
    t0=time.time(); R={'label':LABEL,'env':{'kind':'ブラウザでのシミュレーション（実機ではない）','browser':'Chromium (Playwright) headless','viewport':'390x844 @2x','cpu':'4倍遅延（boot は 1倍も）','runs':N}}
    with sync_playwright() as p:
        b=p.chromium.launch(args=['--enable-precise-memory-info'])
        for thr in [1,4]:
            A=[]; errs=[]
            for k in range(N): o,e=boot(b,thr); A.append(o); errs+=e
            R[f'boot_x{thr}']={ph:{m:stat([a[i][m] for a in A]) for m in A[0][0]} for i,ph in enumerate(['first','second'])}; R[f'boot_x{thr}_errs']=errs[:3]
        for full in [False,True]:
            I=[]; 
            for k in range(3): r,e=idle(b,full,IDLE); I.append(r)
            key='idle_full' if full else 'idle_plain'
            R[key]={m:(stat([x[m] for x in I]) if isinstance(I[0][m],(int,float)) else I[-1][m]) for m in I[0]}
        O=[ops(b) for k in range(N)]
        R['ops']={op:{m:stat([o[op].get(m) for o in O]) for m in O[0][op]} for op in O[0] if op!='errs'}; R['ops_errs']=O[0]['errs'][:3]
        R['studio']={m:stat([s[m] for s in studio(b)]) for m in ['fcp','load','cpu5s','heapMB','frames']}
        R['churn'],ce=churn(b); R['churn_errs']=ce[:3]
        b.close()
    R['secs']=round(time.time()-t0)
    os.makedirs(_B+'/perf/out',exist_ok=True)
    open(_B+f'/perf/out/{LABEL}.json','w').write(json.dumps(R,ensure_ascii=False,indent=1))
    print('done',R['secs'])
