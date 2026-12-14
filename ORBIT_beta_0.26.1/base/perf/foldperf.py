# フォルダ開閉の重さ：CPU 4倍遅延で、開く→閉じるを5回。コマの間隔（rAF）が 34ms を超えた数（コマ落ち）と、一番長い間隔。旧と新を交互に
# 使い方：base/dist を 8765、比べる前の版の dist を 8766 で http.server にして流す
from playwright.sync_api import sync_playwright
import json,statistics
R={8765:[],8766:[]}
with sync_playwright() as p:
    b=p.chromium.launch()
    for rnd in range(3):
        for port in (8766,8765):
            ctx=b.new_context(viewport={'width':390,'height':844},has_touch=True); h=ctx.new_page(); h.goto(f'http://127.0.0.1:{port}/orbit.html'); h.wait_for_timeout(1500)
            cdp=ctx.new_cdp_session(h); cdp.send('Emulation.setCPUThrottlingRate',{'rate':4})
            h.evaluate("(()=>{const p=OB.S.pages[0],i=p.findIndex(x=>!x);p[i]={t:'f',fid:961,name:'F',apps:FX.APPS.slice(0,40).map(a=>a.id)};render()})()"); h.wait_for_timeout(800)
            r=h.evaluate("""()=>new Promise(res=>{const it=OB.S.pages[0].find(x=>x&&x.fid===961),G=[];let last=performance.now(),n=0,t0=last;
              const f=t=>{G.push(t-last);last=t;if(t-t0<5*1100)requestAnimationFrame(f);else res(G)};requestAnimationFrame(f);
              const cyc=()=>{openFolder(it);setTimeout(()=>{closeFolder();if(++n<5)setTimeout(cyc,550)},550)};cyc()})""")
            R[port].append([sum(1 for g in r if g>34),round(max(r)),round(statistics.mean(r),1)])
            ctx.close()
    b.close()
print(json.dumps({'old_0.26.1':R[8766],'new_0.27.0':R[8765]}))
