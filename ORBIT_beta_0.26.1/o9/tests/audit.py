"""Skill の決まりでの点検（見本の Android 入りのブラウザ）：名前の無いボタン・小さすぎる押す所・止まらない描画の繰り返し・重い処理"""
import re,json
from playwright.sync_api import sync_playwright
mock=re.search(r'MOCK = r"""(.*?)"""',open('/home/claude/o9/tests/t_v10.py').read(),re.S).group(1)
ev=lambda pg,js: pg.evaluate("js=>{const r=(0,eval)(js);return typeof r==='function'?null:r}",js)
AUD=r"""(()=>{const out={noname:[],small:[]};const vis=n=>{const r=n.getBoundingClientRect();if(r.width<2||r.height<2)return null;const cs=getComputedStyle(n);if(cs.visibility==='hidden'||+cs.opacity===0||cs.pointerEvents==='none')return null;if(r.bottom<0||r.top>innerHeight)return null;return r};
document.querySelectorAll('button,a[href],[role=button],input,select,textarea,[tabindex]:not([tabindex="-1"])').forEach(n=>{const r=vis(n);if(!r)return;if(n.closest('[aria-hidden="true"],[inert]'))return;const name=(n.getAttribute('aria-label')||n.getAttribute('title')||n.textContent||n.value||n.placeholder||(n.labels&&n.labels[0]&&n.labels[0].textContent)||'').trim();const id=(n.id?'#'+n.id:'')+'.'+[...n.classList].slice(0,2).join('.')+(n.dataset&&Object.keys(n.dataset).length?'['+Object.entries(n.dataset).slice(0,1).map(e=>e.join('=')).join()+']':'');if(!name)out.noname.push(id);const tw=Math.max(r.width,0),th=Math.max(r.height,0);if((tw<40||th<40)&&n.tagName!=='INPUT')out.small.push(id+' '+Math.round(tw)+'x'+Math.round(th))});
out.noname=[...new Set(out.noname)];out.small=[...new Set(out.small)];return out})()"""
with sync_playwright() as p:
    b=p.chromium.launch(); ctx=b.new_context(viewport={'width':390,'height':844},has_touch=True); ctx.add_init_script(mock+"""
    ;(()=>{const r0=requestAnimationFrame.bind(window);window.__raf=0;window.requestAnimationFrame=f=>{window.__raf++;return r0(f)};window.__lt=[];try{new PerformanceObserver(l=>l.getEntries().forEach(e=>window.__lt.push(Math.round(e.duration)))).observe({type:'longtask',buffered:true})}catch(e){}})()""")
    pg=ctx.new_page(); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)[:200]))
    pg.goto('file:///home/claude/o9/dist/orbit9_apk.html'); pg.wait_for_timeout(3000)
    print('boot long tasks(ms):', ev(pg,"__lt.slice(0,12)"))
    ev(pg,"__raf=0"); pg.wait_for_timeout(2000); print('idle home rAF/s:', ev(pg,"__raf")/2)
    ev(pg,"Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});Object.defineProperty(document,'visibilityState',{configurable:true,get:()=>'hidden'});document.dispatchEvent(new Event('visibilitychange'));ORBIT_N.on('pause')")
    ev(pg,"__raf=0"); pg.wait_for_timeout(2000); print('hidden/paused rAF/s:', ev(pg,"__raf")/2)
    ev(pg,"delete document.hidden;delete document.visibilityState;document.dispatchEvent(new Event('visibilitychange'));ORBIT_N.on('resume')"); pg.wait_for_timeout(500)
    timers=ev(pg,"(()=>{let n=0;const s=setInterval(()=>{},1e6);clearInterval(s);return s})()"); print('timer ids so far:',timers)
    res={}
    res['home']=ev(pg,AUD)
    ev(pg,"openScreen('archive')"); pg.wait_for_timeout(900); res['settings']=ev(pg,AUD)
    ev(pg,"st2Go('look')"); pg.wait_for_timeout(700); res['settings/look']=ev(pg,AUD); ev(pg,"closeScreen(true)"); pg.wait_for_timeout(500)
    ev(pg,"openSearch()"); pg.wait_for_timeout(600); res['search']=ev(pg,AUD); ev(pg,"SR.close()"); pg.wait_for_timeout(400)
    ev(pg,"openScreen('control')"); pg.wait_for_timeout(800); res['control']=ev(pg,AUD); ev(pg,"closeScreen(true)"); pg.wait_for_timeout(400)
    ev(pg,"orbitApps()"); pg.wait_for_timeout(700); res['orbitApps']=ev(pg,AUD); ev(pg,"L.closeAll()")
    pg.keyboard.press('Escape')
    for k,v in res.items(): print(k,'noname',len(v['noname']),v['noname'][:8],'| small',len(v['small']),v['small'][:8])
    print('errs',errs[:3]); b.close()
