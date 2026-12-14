#!/usr/bin/env python3
import os as _os;_B=_os.path.dirname(_os.path.dirname(_os.path.abspath(__file__)))
"""変更前（A）と変更後（B）を交互に測る（同じ時間帯・同じ条件で比べるため）。ブラウザでのシミュレーション。実機の値ではない。
A = 0.25.1（http://127.0.0.1:8766/）  B = 0.26（http://127.0.0.1:8765/）"""
import sys,json,time,statistics as st
sys.path.insert(0,_B+'/perf')
import bench
from playwright.sync_api import sync_playwright
N=int(sys.argv[1]) if len(sys.argv)>1 else 5; IDLE=int(sys.argv[2]) if len(sys.argv)>2 else 60
U={'A':'http://127.0.0.1:8766/','B':'http://127.0.0.1:8765/'}
R={'A':{},'B':{}}
def add(lab,key,v):
    if v is None: return
    R[lab].setdefault(key,[]).append(v)
t0=time.time()
with sync_playwright() as p:
    b=p.chromium.launch(args=['--enable-precise-memory-info'])
    for k in range(N):
        for lab in ['A','B'] if k%2==0 else ['B','A']:
            bench.URL=U[lab]
            for thr in [1,4]:
                o,e=bench.boot(b,thr)
                for i,ph in enumerate(['first','second']):
                    for m,v in o[i].items(): add(lab,f'boot_x{thr}.{ph}.{m}',v)
            O=bench.ops(b)
            for op,r in O.items():
                if op=='errs': add(lab,'errs',len(r)); continue
                for m,v in r.items(): add(lab,f'op.{op}.{m}',v)
    for k in range(3):
        for lab in ['A','B'] if k%2==0 else ['B','A']:
            bench.URL=U[lab]
            for full in [False,True]:
                r,e=bench.idle(b,full,IDLE)
                for m,v in r.items():
                    if isinstance(v,(int,float)): add(lab,('idle_full.' if full else 'idle_plain.')+m,v)
                    else: R[lab]['idle_full.' if full else 'idle_plain.'+m]=v
    # Studio
    for k in range(N):
        for lab in ['A','B'] if k%2==0 else ['B','A']:
            ctx=b.new_context(viewport={'width':390,'height':844},has_touch=True,device_scale_factor=2); pg=ctx.new_page(); c=ctx.new_cdp_session(pg); c.send('Performance.enable'); c.send('Emulation.setCPUThrottlingRate',{'rate':4})
            pg.goto(U[lab]+'studio.html'); pg.wait_for_timeout(5000)
            nav=pg.evaluate("(()=>{const n=performance.getEntriesByType('navigation')[0],p=performance.getEntriesByType('paint').find(x=>x.name==='first-contentful-paint');return {fcp:p?p.startTime:null,dcl:n.domContentLoadedEventEnd,load:n.loadEventEnd}})()")
            m=bench.cdpm(c); nav['cpu5s']=m['TaskDuration']*1000
            for kk,v in nav.items(): add(lab,'studio.'+kk,v)
            ctx.close()
    # churn
    for lab in ['A','B']:
        bench.URL=U[lab]; ch,e=bench.churn(b); R[lab]['churn']=ch
    b.close()
out={lab:{k:({'avg':round(st.mean(v),1),'max':round(max(v),1),'n':len(v)} if isinstance(v,list) and v and isinstance(v[0],(int,float)) else v) for k,v in R[lab].items()} for lab in R}
out['env']={'kind':'ブラウザでのシミュレーション（実機ではない）','browser':'Chromium (Playwright) headless','viewport':'390x844 @2x','cpu':'boot は1倍と4倍、ほかは4倍遅延','order':'A と B を交互','runs':N,'idleRuns':3,'idleSec':IDLE}
out['secs']=round(time.time()-t0)
json.dump(out,open(_B+'/perf/out/ab_final.json','w'),ensure_ascii=False,indent=1); print('done',out['secs'])
