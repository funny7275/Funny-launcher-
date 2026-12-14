# フォルダの開閉と割り込みをコマごとに記録（ブラウザでのまね）。base/dist で http.server 8765 を先に起動

from playwright.sync_api import sync_playwright
import json,sys
with sync_playwright() as p:
    b=p.chromium.launch(); ctx=b.new_context(viewport={'width':390,'height':844},has_touch=True)
    h=ctx.new_page(); h.goto('http://127.0.0.1:8765/orbit.html'); h.wait_for_timeout(1200); E=h.evaluate
    E("(()=>{const p=OB.S.pages[0],i=p.findIndex(x=>!x);p[i]={t:'f',fid:901,name:'F',apps:FX.APPS.slice(0,12).map(a=>a.id)};render()})()"); h.wait_for_timeout(400)
    rec="""(mode)=>new Promise(res=>{const bx=document.querySelector('#fbox'),f=document.querySelector('#fold'),it=OB.S.pages[0].find(x=>x&&x.fid===901),L=[];const t0=performance.now();
      openFolder(it);let closed=false;
      const fr=()=>{const t=performance.now()-t0,r=bx.getBoundingClientRect();L.push([Math.round(t),Math.round(r.width),+getComputedStyle(bx).opacity,+getComputedStyle(f).opacity, getComputedStyle(f).display]);
        if(mode==='interrupt'&&!closed&&t>70){closed=true;closeFolder()}
        if(mode==='reopen'&&!closed&&t>300){closed=true;closeFolder();setTimeout(()=>openFolder(it),50)}
        if(t<700)requestAnimationFrame(fr);else{closeFolder();res(L)}};requestAnimationFrame(fr)})"""
    for m in ['open','interrupt','reopen']:
        L=E(rec,m); h.wait_for_timeout(600)
        print('==',m); print(' '.join(f"{t}:{w}/{o:.2f}/{fo:.2f}{'' if d=='block' else 'X'}" for t,w,o,fo,d in L[:40]))
    b.close()
