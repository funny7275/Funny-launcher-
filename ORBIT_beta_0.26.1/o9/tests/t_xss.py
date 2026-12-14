"""ほかのアプリが決める文字（アプリ名・通知・ショートカット名・予定・曲名）に仕掛けを入れても動かないか"""
import re
from playwright.sync_api import sync_playwright
mock=re.search(r'MOCK = r"""(.*?)"""',open('/home/claude/o9/tests/t_v10.py').read(),re.S).group(1)
P='<img src=x onerror="window.__pwn=(window.__pwn||[]).concat(1)">'
X=mock.replace("['0:com.spotify.music/x.M','Spotify',1,0]","['0:com.evil/x.M','EVIL"+P.replace("'","\\'")+"',1,0]")
X+=f""";(()=>{{const P={P!r};const N=window.OrbitNative;N.notifGranted=()=>true;window.__st.notif=true;window.__st.cal=true;
N.notifs=()=>JSON.stringify([{{key:'k1',pkg:'com.evil',app:'EVIL'+P,title:'T'+P,text:'B'+P,t:Date.now(),clear:true}}]);
N.shortcuts=()=>JSON.stringify([{{id:'s',label:'S'+P}}]);N.events=()=>JSON.stringify([{{title:'E'+P,t:Date.now()+36e5}}]);
N.media=()=>JSON.stringify({{on:true,title:'M'+P,artist:'A'+P,playing:true,pkg:'com.evil'}});}})()"""
ev=lambda pg,js: pg.evaluate("js=>{const r=(0,eval)(js);return typeof r==='function'?null:r}",js)
with sync_playwright() as p:
    b=p.chromium.launch(); ctx=b.new_context(viewport={'width':390,'height':844}); ctx.add_init_script(X); pg=ctx.new_page(); errs=[]
    pg.on('pageerror',lambda e: errs.append(str(e)[:160])); pg.goto('file:///home/claude/o9/dist/orbit9_apk.html'); pg.wait_for_timeout(2500)
    ev(pg,"ORBIT_N.on('notif');ORBIT_N.on('perm')"); pg.wait_for_timeout(600)
    for js in ["openScreen('signal')","closeScreen(true);openScreen('galaxy')","closeScreen(true);openScreen('control')","closeScreen(true);openScreen('nexus')","closeScreen(true);openSearch()","SR&&SR.close();recentSheet()","L.closeAll();orbitApps()","L.closeAll();infoSheet()","L.closeAll();typeof appMenu==='function'&&appMenu(APPS.find(a=>/EVIL/.test(a.name)).id)"]:
        try: ev(pg,js)
        except Exception as e: print('skip',js[:30],str(e)[:80])
        pg.wait_for_timeout(700)
    print('pwn count (0 が正しい):', ev(pg,"(window.__pwn||[]).length"))
    print('evil name shown as text somewhere:', ev(pg,"document.body.innerText.includes('EVIL<img')||[...document.querySelectorAll('[aria-label]')].some(n=>n.getAttribute('aria-label').includes('<img'))"))
    # shade
    pg2=ctx.new_page(); pg2.add_init_script("""window.ShadeNative={state:()=>JSON.stringify({battery:{level:50},media:{on:true,title:'M'+%r,artist:'x',playing:true},events:[{title:'E'+%r,t:Date.now()+1e6}]}),notifs:()=>JSON.stringify([{key:'a',app:'A'+%r,title:'T'+%r,text:'B'+%r,t:Date.now(),clear:true}]),close(){},notifDismiss(){},notifOpen(){},notifClear(){},torch(){},bright(){},volume(){},ringer(){},dnd(){},rotate(){},media(){},settings(){},global(){},orbit(){},vibrate(){}}"""%(P,P,P,P,P))
    pg2.goto('file:///home/claude/o9/src/shade.html'); pg2.wait_for_timeout(300); pg2.evaluate("localStorage.setItem('o9:s',JSON.stringify({shade:{info:['date','battery','event','media'],tiles:['torch']}}));SHADE.open('left',36)"); pg2.wait_for_timeout(600)
    print('shade pwn (0):', pg2.evaluate("(window.__pwn||[]).length"))
    print('errs',errs[:3]); b.close()
