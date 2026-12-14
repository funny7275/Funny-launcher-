"""0.10 の確認（見本の Android を入れたブラウザ）。本物の端末の動きは実機でしか確かめられない"""
from playwright.sync_api import sync_playwright
O='/tmp/claude-0/-home-claude/0d8a89f5-72bc-5367-9437-ecd045cd645a/scratchpad/'
R=[]
def ok(n,c,i=''): R.append(bool(c)); print(('OK ' if c else 'NG ')+n+' '+str(i)[:200])
MOCK = r"""
window.__calls=[]; const rec=(n,a)=>window.__calls.push([n,...a]); window.__st={home:'other',notif:false,usage:true,shortcuts:false,cal:false,write:false,a11y:false,batopt:false,shade:true};
const AP=[['0:com.google.android.dialer/x.Main','電話',-1,1],['0:com.google.android.apps.messaging/x.M','メッセージ',4,1],['0:com.android.camera/x.C','カメラ',3,1],['0:com.android.chrome/x.Main','Chrome',-1,1],['0:jp.naver.line.android/x.S','LINE',4,0],['0:com.spotify.music/x.M','Spotify',1,0],['0:dev.jaimin.auraorbit/dev.jaimin.auraorbit.LiveActivity','Aura Orbit',-1,0],['0:com.android.settings/com.android.settings.Settings','設定',-1,1],['10:com.android.chrome/x.Main','Chrome',-1,1]];
window.OrbitNative={ info(){return JSON.stringify({app:'0.10.0',sdk:36,android:'16',maker:'nubia',model:'NX809J'})}, state(){return JSON.stringify(window.__st)}, homeRole(){return 'other'}, requestHome(){rec('requestHome',[])},
 apps(){return JSON.stringify(AP.map(([id,name,cat,sys])=>({id,name,pkg:id.split(':')[1].split('/')[0],cat,sys:!!sys,work:id.startsWith('10:'),inst:1,upd:2,ver:'1'})))},
 launch(id){rec('launch',[id]);return true}, appInfo(id){rec('appInfo',[id]);return true}, uninstall(id){rec('uninstall',[id]);return true}, shortcuts(){return '[]'}, shortcut(){return true},
 notifGranted(){return window.__st.notif}, notifs(){return '[]'}, notifDismiss(){return true}, notifOpen(){return true}, usageGrantedJs(){return true},
 usage(d){return JSON.stringify({granted:true,days:[{}],last:{'jp.naver.line.android':5,'com.spotify.music':9}})}, battery(){return JSON.stringify({level:57,charging:false})}, vibrate(){}, keepScreen(){}, copy(){return true}, expandShade(){return true}, showWallpaper(){},
 openSettings(k){rec('openSettings',[k]);return true}, saveText(){}, openText(){}, widgetProviders(){return '[]'}, widgetAdd(){}, widgetLayout(){}, widgetRemove(){}, widgetKeep(){}, torch(){return true}, log(){},
 requestCalendar(){rec('requestCalendar',[])}, events(){return JSON.stringify(window.__st.cal?[{title:'歯医者',t:Date.now()+3600000,end:0,where:''}]:[])}, nextAlarm(){return 0}, media(){return JSON.stringify({on:true,title:'曲名',artist:'歌手',playing:true,pkg:'com.spotify.music'})}, mediaCmd(c){rec('mediaCmd',[c]);return true},
 quick(){return JSON.stringify({canWrite:false,dnd:false,rotate:false})}, setBright(){return false}, setVolume(){}, setRinger(){return true}, setDnd(v){rec('setDnd',[v]);return true}, setRotate(){return false}, global(w){rec('global',[w]);return window.__st.a11y}, shadeSet(v){rec('shadeSet',[v])}, shadeOpen(){return false} };
"""
ev=lambda pg,js: pg.evaluate("js=>{const r=(0,eval)(js);return typeof r==='function'?null:r}",js)
calls=lambda pg,n: ev(pg,"window.__calls.filter(c=>c[0]==='%s')"%n)
with sync_playwright() as p:
    b=p.chromium.launch(); ctx=b.new_context(viewport={'width':390,'height':844},has_touch=True); ctx.add_init_script(MOCK); pg=ctx.new_page(); errs=[]
    pg.on('pageerror',lambda e: errs.append(str(e.stack)[:300])); pg.goto('file:///home/claude/o9/dist/orbit9_apk.html'); pg.wait_for_timeout(2200)
    ev(pg,"S.motion='off'")
    ok('アプリの id は画面に出せる名前（0:com.… ではない）', ev(pg,"APPS.filter(a=>a.real).every(a=>!/^\\d+:/.test(a.id))") and ev(pg,"!!appBy('Aura Orbit')"), ev(pg,"APPS.map(a=>a.id).join()"))
    ok('同じ名前のアプリ（仕事用）は別の id', ev(pg,"!!appBy('Chrome（仕事用）')"))
    ev(pg,"S.recent=['Aura Orbit','設定']"); ok('NEXUS の「さっきの続き」は名前で出る', ev(pg,"contList().filter(x=>x.kind==='app').map(x=>x.title).join()")=='Aura Orbit,設定')
    ev(pg,"launch('LINE')"); pg.wait_for_timeout(400); ok('起動は Android 側の本当の名前で', calls(pg,'launch') and calls(pg,'launch')[0][1].startswith('0:jp.naver.line'), calls(pg,'launch')); ev(pg,"ORBIT_N.on('resume')"); pg.wait_for_timeout(500)
    ok('時計：見本の予定（ゼミ）を出さない', 'ゼミ' not in ev(pg,"$('#face').textContent") and '次の予定' not in ev(pg,"$('#face').textContent"))
    ev(pg,"window.__st.cal=true;ORBIT_N.on('perm')"); pg.wait_for_timeout(300); ok('時計：カレンダーを許可すると本物の予定', '歯医者' in ev(pg,"$('#face').textContent"))
    r=ev(pg,"const r=$('#face .ck').getBoundingClientRect();[r.left+r.width/2,r.top+r.height/2]"); pg.mouse.move(r[0],r[1]); pg.mouse.down(); pg.wait_for_timeout(650); pg.mouse.up(); pg.wait_for_timeout(300)
    print(ev(pg,"$$('.sheet').length+' L='+L.items.length+' SC='+SC.cur+' AV='+!!AV+' txt='+(($$('.sheet').pop()||{}).textContent||'').slice(0,40)")); ok('時計を長押し → 情報を選ぶ板', '時計のそばの情報' in ev(pg,"($$('.sheet').pop()||{}).textContent||''")); ev(pg,"L.closeAll()"); pg.wait_for_timeout(300)
    # キーボード
    ev(pg,"openSearch()"); pg.wait_for_timeout(500); ev(pg,"ORBIT_N.on('ime',JSON.stringify({h:300}))"); pg.wait_for_timeout(200)
    ok('検索：キーボードの高さだけ欄が上がる（画面は縮まない）', ev(pg,"parseFloat($('#search .fld').style.bottom)")>=300 and ev(pg,"HM.s")>0.99, (ev(pg,"$('#search .fld').style.bottom"),ev(pg,"HM.s")))
    ev(pg,"ORBIT_N.on('ime',JSON.stringify({h:0}));SR.close()"); pg.wait_for_timeout(300)
    # 軌道に乗せる
    cap=ev(pg,"orbitCap()"); ev(pg,"orbitApps()"); pg.wait_for_timeout(400); n0=ev(pg,"$$('.oa-on .oa-r').length")
    ok('軌道に乗せるアプリ：いま軌道にある物が並ぶ', n0>=1, (cap,n0))
    first=ev(pg,"homeIds()[1]"); ev(pg,"$('.oa-on [data-off]').click()"); pg.wait_for_timeout(400)
    ok('外すと軌道から外れる（一覧の後ろへ）', ev(pg,"homeIds().indexOf(%r)"%first)!=1, ev(pg,"homeIds().slice(0,4)"))
    ev(pg,"L.closeAll()"); pg.wait_for_timeout(300)
    # 設定
    ev(pg,"openScreen('archive')"); pg.wait_for_timeout(600); ok('設定：最初は部屋の一覧と検索', ev(pg,"$$('#scr .st2-cat').length")>=12 and ev(pg,"!!$('#scr .st2-q input')"))
    ev(pg,"$('#scr .st2-cat[data-v=\"clock\"]').click()"); pg.wait_for_timeout(500); ok('設定：部屋に入ると、その部屋の項目だけ', ev(pg,"SC.ui.cat")=='clock' and ev(pg,"$$('#scr .st2-sec').length")>=2)
    ok('戻るボタン：部屋 → 一覧 → 閉じる', ev(pg,"ORBIT_N.back()") is True and ev(pg,"SC.ui.cat")==None and ev(pg,"SC.cur")=='archive')
    tot=ev(pg,"(()=>{const by=st2Of();return Object.values(by).reduce((a,l)=>a+l.length,0)})()"); allsec=ev(pg,"st2Sections().length"); ok('設定：前の項目は1つも無くしていない', tot==allsec, (tot,allsec))
    pg.fill('#scr .st2-q input','どっく'); pg.wait_for_timeout(300); ok('設定：ひらがなで探せる', ev(pg,"!!$('#scr .st2-body [data-it=\"dockOn\"]')"))
    ev(pg,"arJump('dockOn')"); pg.wait_for_timeout(400); ok('探した項目へ飛ぶ（その部屋が開く）', ev(pg,"SC.ui.cat")=='apps' and ev(pg,"!!$('#scr [data-it=\"dockOn\"]')"), ev(pg,"SC.ui.cat"))
    ev(pg,"$('#scr [data-it=\"dockOn\"] .ap-sw, #scr [data-it=\"dockOn\"]').click()"); pg.wait_for_timeout(500); ok('設定を変えても同じ部屋に居る', ev(pg,"SC.ui.cat")=='apps' and ev(pg,"SC.cur")=='archive')
    ev(pg,"st2Go('shade')"); pg.wait_for_timeout(400); ok('上から引く幕の部屋：入れる案内', ev(pg,"!!$('#scr [data-v10=\"shon\"]')")); ev(pg,"$('#scr [data-v10=\"shon\"]').click()"); ok('…ユーザー補助の設定を開く', ['openSettings','accessibility'] in calls(pg,'openSettings'))
    ev(pg,"closeScreen(true)"); pg.wait_for_timeout(400)
    # 許可
    ev(pg,"onbOpen(6)"); pg.wait_for_timeout(600); ok('セットアップの許可：6種類を1つずつ', ev(pg,"$$('#onb .ob-pm').length")==6)
    ev(pg,"$('#onb .ob-pm.open [data-pg]').click()"); ok('…開く', len(calls(pg,'openSettings'))>=2)
    ev(pg,"window.__st.notif=true;ORBIT_N.on('perm')"); pg.wait_for_timeout(300); ok('許可が入って戻ると、同じ段のまま次の許可が開いている', ev(pg,"ONB&&ONB.step")==6 and ev(pg,"$('#onb .ob-pm.open').dataset.pk")!='notif-access' and ev(pg,"$('#onb .ob-pm[data-pk=\"notif-access\"]').classList.contains('ok')"), ev(pg,"$('#onb .ob-pm.open')&&$('#onb .ob-pm.open').dataset.pk"))
    ev(pg,"onbLater()"); pg.wait_for_timeout(500)
    # CONTROL
    ev(pg,"openScreen('control')"); pg.wait_for_timeout(700); ok('CONTROL：再生中の曲が本物', '曲名' in ev(pg,"($('#scr .ct-mu')||{}).textContent||''"), ev(pg,"SC.cur+' '+S.scr.control"))
    ok('CONTROL：「アプリ版で」の文を出さない', 'アプリ版で' not in ev(pg,"$('#scr').textContent"))
    ev(pg,"closeScreen(true)"); pg.wait_for_timeout(400)
    ev(pg,"recentSheet()"); pg.wait_for_timeout(300); ok('最近のアプリ：Android の記録の新しい順', ev(pg,"$$('.sheet [data-rc]').map(b=>b.dataset.rc).slice(0,2).join()")=='Spotify,LINE'); ev(pg,"L.closeAll()")
    ev(pg,"gSet('dbl','lock');gFire('dbl')"); ok('画面を消す：ORBIT の幕が無い時は案内', len(calls(pg,'global'))==1)
    ok('誤り0', not errs, errs[:3])
    pg.screenshot(path=O+'home_apk.png')
    # 幕
    pg2=ctx.new_page(); pg2.add_init_script("""window.ShadeNative={state:()=>JSON.stringify({battery:{level:71,charging:false,temp:31},canWrite:true,bright:40,rotate:false,volume:60,ringer:0,dnd:false,torch:false,notif:true,alarm:Date.now()+3e7,media:{on:true,title:'曲名',artist:'歌手',playing:true},events:[{title:'歯医者',t:Date.now()+36e5}]}),notifs:()=>JSON.stringify([{key:'a',app:'LINE',title:'田中',text:'了解です。明日よろしく',t:Date.now()-6e4,clear:true},{key:'b',app:'Gallery',title:'From your gallery',text:'思い出',t:Date.now()-4e5,clear:true}]),close(){},notifDismiss(){return true},notifOpen(){},notifClear(){},torch(){return true},bright(){return true},volume(){},ringer(){return true},dnd(){return true},rotate(){return true},media(){return true},settings(){},global(){},orbit(){},vibrate(){}}""")
    e2=[]; pg2.on('pageerror',lambda e: e2.append(str(e.stack)[:300])); pg2.goto('file:///home/claude/o9/src/shade.html'); pg2.wait_for_timeout(500)
    pg2.evaluate("localStorage.setItem('o9:s',JSON.stringify({accent:'#E9A54B',shade:{info:['date','battery','alarm','event','media'],tiles:['torch','dnd','ringer','rotate','wifi','bt','lock','orbit']}}));SHADE.open('left',36)"); pg2.wait_for_timeout(700); pg2.screenshot(path=O+'shade1.png')
    ok('幕：通知が並ぶ・切り替えは1段', pg2.evaluate("document.querySelectorAll('.n').length")==2 and pg2.evaluate("getComputedStyle(document.querySelectorAll('.t')[5]).display")=='none')
    pg2.evaluate("document.querySelector('#more').click()"); pg2.wait_for_timeout(400); pg2.screenshot(path=O+'shade2.png')
    ok('幕：もう一段で切り替え全部と明るさ・音量', pg2.evaluate("getComputedStyle(document.querySelectorAll('.t')[5]).display")!='none' and pg2.evaluate("!!document.querySelector('#br')"))
    ok('幕：誤り0', not e2, e2[:2])
    b.close()
print('RESULT',sum(R),'/',len(R))
from PIL import Image
ims=[Image.open(O+n+'.png') for n in ['home_apk','shade1','shade2']]; W=sum(i.width for i in ims); c=Image.new('RGB',(W,844)); x=0
for i in ims: c.paste(i,(x,0)); x+=i.width
c.resize((W*6//10,844*6//10)).save(O+'all.png')
