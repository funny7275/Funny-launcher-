"""APK の中の動き（ネイティブの代わりの見本 OrbitNative を入れて、HTML 側のつながりを確かめる）
   本物の Android の動き（起動・通知・ウィジェットの表示）は実機でしか確かめられない"""
from playwright.sync_api import sync_playwright
U = 'file:///home/claude/o9/dist/orbit9.html'
R = []
def ok(name, c, info=''):
    R.append((name, bool(c))); print(('OK ' if c else 'NG ') + name + ' ' + str(info)[:220])
MOCK = r"""
window.__calls = [];
const rec = (n, a) => window.__calls.push([n, ...a]);
const APPS = [['0:com.google.android.dialer/com.android.dialer.main.impl.MainActivity','電話',-1,1],['0:com.google.android.apps.messaging/com.google.android.apps.messaging.ui.ConversationListActivity','メッセージ',4,1],
 ['0:com.android.camera/com.android.camera.CameraActivity','カメラ',3,1],['0:com.android.chrome/com.google.android.apps.chrome.Main','Chrome',-1,1],['0:jp.naver.line.android/jp.naver.line.android.activity.SplashActivity','LINE',4,0],
 ['0:com.spotify.music/com.spotify.music.MainActivity','Spotify',1,0],['0:com.example.game/com.example.game.Main','パズル',0,0],['0:com.google.android.youtube/com.google.android.youtube.app.honeycomb.Shell','YouTube',2,0],
 ['10:com.microsoft.teams/com.microsoft.teams.Main','Teams',7,0],['0:com.android.settings/com.android.settings.Settings','設定',-1,1]];
window.__notifGranted = false; window.__notifs = [];
window.OrbitNative = {
 info(){ return JSON.stringify({app:'0.9.0 (debug)',sdk:36,android:'16',maker:'nubia',model:'NX809J',debug:true}) },
 state(){ return JSON.stringify({home:'other',notif:window.__notifGranted,usage:true,shortcuts:false}) },
 homeRole(){ return window.__home || 'other' }, requestHome(){ rec('requestHome',[]) },
 apps(){ return JSON.stringify(APPS.map(([id,name,cat,sys])=>({id,name,pkg:id.split(':')[1].split('/')[0],cat,sys:!!sys,work:id.startsWith('10:'),inst:1700000000000,upd:1760000000000,ver:'1.0'}))) },
 launch(id,x,y,w,h){ rec('launch',[id]); return true }, appInfo(id){ rec('appInfo',[id]); return true }, uninstall(id){ rec('uninstall',[id]); return true },
 shortcuts(id){ return JSON.stringify(id.includes('line') ? [{sid:'s1',label:'トークを始める',rank:0}] : []) }, shortcut(id,sid){ rec('shortcut',[id,sid]); return true },
 notifGranted(){ return window.__notifGranted }, notifs(){ return JSON.stringify(window.__notifs) }, notifDismiss(k){ rec('notifDismiss',[k]); return true }, notifOpen(k){ rec('notifOpen',[k]); return true },
 usageGrantedJs(){ return true }, usage(d){ const day={'jp.naver.line.android':3600000,'com.spotify.music':1200000}; return JSON.stringify({granted:true,days:Array.from({length:d},()=>day),last:{}}) },
 battery(){ return JSON.stringify({level:57,charging:false,temp:30}) }, vibrate(ms){ rec('vibrate',[ms]) }, keepScreen(o){ rec('keepScreen',[o]) }, copy(t){ rec('copy',[t]); return true },
 expandShade(){ rec('expandShade',[]); return true }, showWallpaper(o){ rec('showWallpaper',[o]) }, openSettings(k){ rec('openSettings',[k]); return true },
 saveText(n,t){ rec('saveText',[n,t.length]) }, openText(){ rec('openText',[]) },
 widgetProviders(){ return JSON.stringify([{p:'0:com.android.deskclock/com.android.alarmclock.DigitalAppWidgetProvider',label:'デジタル時計',app:'時計',pkg:'com.android.deskclock',w:250,h:110,rw:3,cfg:false}]) },
 widgetAdd(p){ rec('widgetAdd',[p]) }, widgetLayout(j,i,s){ rec('widgetLayout',[j,i,s]) }, widgetRemove(i){ rec('widgetRemove',[i]) }, widgetKeep(j){ rec('widgetKeep',[j]) },
 torch(o){ rec('torch',[o]); return true }, log(m){} };
"""
ev = lambda pg, js: pg.evaluate("js=>{const r=(0,eval)(js);return typeof r==='function'?null:r}", js)
calls = lambda pg, n: ev(pg, "window.__calls.filter(c=>c[0]==='%s')" % n)
with sync_playwright() as p:
    b = p.chromium.launch(); ctx = b.new_context(viewport={'width': 390, 'height': 844}, has_touch=True); ctx.add_init_script(MOCK); pg = ctx.new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e.stack)[:300])); pg.goto(U); pg.wait_for_timeout(2000)
    ev(pg, "S.motion='off';saveS()")
    ok('APK として動いている', ev(pg, "IS_APK && APP.classList.contains('apk')"))
    ok('本物のアプリ一覧に置き換わる（見本は消える）', ev(pg, "APPS.filter(a=>a.real).length") == 10 and not ev(pg, "APPS.some(a=>a.sample)"))
    ok('カテゴリ：ゲーム・SNS・エンタメ・仕事を Android の種類と名前から', ev(pg, "[appBy('0:com.example.game/com.example.game.Main').cat,appBy('0:jp.naver.line.android/jp.naver.line.android.activity.SplashActivity').cat,appBy('0:com.google.android.youtube/com.google.android.youtube.app.honeycomb.Shell').cat,appBy('10:com.microsoft.teams/com.microsoft.teams.Main').cat].join()") == 'ゲーム,SNS,エンタメ,仕事')
    ok('初めての並び：電話・メッセージ・カメラ・ブラウザが前', ev(pg, "S.order.slice(1,5).map(id=>appBy(id).role).join()") == '電話,メッセージ,カメラ,ブラウザ', ev(pg, "S.order.slice(0,6)"))
    ok('ドックも本物に', ev(pg, "S.dock.length") == 4 and ev(pg, "S.dock.every(id=>appBy(id)&&appBy(id).real)"))
    ok('仕事用プロファイルのアプリも並ぶ', ev(pg, "appBy('10:com.microsoft.teams/com.microsoft.teams.Main').work"))
    ok('アイコン：本物の絵を読む', '/icon/?id=' in ev(pg, "appIco(APPS.find(a=>a.real))"))
    ev(pg, "S.icoReal='line'"); ok('アイコン：ORBIT の線画（分かるアプリ）', '<svg' in ev(pg, "appIco(appBy(S.dock[0]))")); ev(pg, "S.icoReal='color'")
    # 起動
    lid = ev(pg, "APPS.find(a=>a.pkg==='jp.naver.line.android').id"); ev(pg, "launch(%r)" % lid); pg.wait_for_timeout(500)
    ok('起動：本物のアプリを開く（Android へ）', any(c[1] == lid for c in calls(pg, 'launch')), calls(pg, 'launch'))
    ok('起動：「ここに本物が開きます」の見本の文は出さない', not ev(pg, "!!$('#appv p')"))
    ev(pg, "ORBIT_N.on('resume', JSON.stringify({home:'other',notif:false,usage:true}))"); pg.wait_for_timeout(700)
    ok('戻ってきたら軌道へ帰る（開いた絵を閉じる）', not ev(pg, "!!AV"))
    # アプリの詳細
    ev(pg, "appDetail(%r)" % lid); pg.wait_for_timeout(400)
    ok('詳細：ショートカットが並ぶ', ev(pg, "!!$('.sheet [data-sc]')"))
    ev(pg, "$('.sheet [data-d=\"info\"]').click()"); pg.wait_for_timeout(200); ok('詳細：アプリ情報 → Android の画面', len(calls(pg, 'appInfo')) == 1)
    ev(pg, "appDetail(%r)" % lid); pg.wait_for_timeout(300); ev(pg, "$$('.sheet').pop().querySelector('[data-d=\"unins\"]').click()"); pg.wait_for_timeout(200); ok('詳細：アンインストール → Android の確認画面', len(calls(pg, 'uninstall')) == 1)
    ev(pg, "L.closeAll()"); pg.wait_for_timeout(300)
    # 戻る・ホーム
    ev(pg, "openScreen('galaxy')"); pg.wait_for_timeout(500); ev(pg, "ORBIT_N.back()"); pg.wait_for_timeout(500); ok('戻るボタン：開いている画面を閉じる', not ev(pg, "SC.cur"))
    ok('戻るボタン：ホームでは何もしない（終わらない）', ev(pg, "ORBIT_N.back()") is False)
    ev(pg, "openScreen('signal');sheet('<b>x</b>',()=>{})"); pg.wait_for_timeout(500); ev(pg, "ORBIT_N.on('home')"); pg.wait_for_timeout(600); ok('ホームボタン：全部閉じてホームへ', not ev(pg, "SC.cur") and ev(pg, "L.items.length") == 0)
    # 通知
    ev(pg, "openScreen('signal')"); pg.wait_for_timeout(500); ok('通知の許可がない時：見本は出さず、許可の案内', ev(pg, "!!$('#scr .pm-card')") and ev(pg, "S.nt.items.filter(n=>n.sample).length") == 0)
    ev(pg, "closeScreen(true)"); pg.wait_for_timeout(400)
    ev(pg, "window.__notifGranted=true;window.__notifs=[{key:'0|jp.naver.line.android|1|null|10001',pkg:'jp.naver.line.android',user:0,app:'LINE',title:'田中',text:'了解です',t:Date.now()-60000,ongoing:false,clear:true,open:true},{key:'0|com.spotify.music|2|null|10002',pkg:'com.spotify.music',user:0,app:'Spotify',title:'再生中',text:'曲',t:Date.now()-120000,ongoing:true,clear:false,open:true}];ORBIT_N.on('notif')"); pg.wait_for_timeout(300)
    ok('通知：本物の通知が並ぶ', ev(pg, "S.nt.items.filter(n=>n.real).length") == 2)
    ok('通知：アプリの惑星に数（バッジ）', ev(pg, "unreadOf(%r)" % lid) == 1)
    ev(pg, "ntDel([S.nt.items.find(n=>n.pkg==='jp.naver.line.android').id])"); ok('通知：SIGNAL で消すと端末の通知も消す', len(calls(pg, 'notifDismiss')) == 1)
    ev(pg, "ntDel([S.nt.items.find(n=>n.pkg==='com.spotify.music').id])"); ok('通知：消せない通知（再生中など）は端末から消さない', len(calls(pg, 'notifDismiss')) == 1)
    ev(pg, "ntOpen(S.nt.items.find(n=>n.key)||{key:'0|com.spotify.music|2|null|10002',open:true,app:'x'})"); ok('通知：押すとその通知を開く', len(calls(pg, 'notifOpen')) == 1)
    ev(pg, "window.__notifs=[];ORBIT_N.on('notif')"); pg.wait_for_timeout(200); ok('通知：消えた通知は履歴に（数には出さない）', ev(pg, "S.nt.items.some(n=>n.gone)") and ev(pg, "unreadAll()") == 0)
    # 使用状況・電池
    ev(pg, "usageSheet()"); pg.wait_for_timeout(400); ok('使い方：Android の使っていた時間', '1時間' in ev(pg, "$$('.sheet').pop().textContent")); ev(pg, "L.closeAll()")
    ok('電池：Android から', ev(pg, "BAT.v && BAT.v.level") == 57)
    # CONTROL の端末の設定
    ev(pg, "tileToggle('wifi')"); ok('CONTROL：Wi-Fi → Android の Wi-Fi の板', ['openSettings', 'wifi'] in calls(pg, 'openSettings'))
    ev(pg, "tileToggle('torch')"); ok('CONTROL：ライトは直接', len(calls(pg, 'torch')) == 1)
    # 書き出し
    ev(pg, "arExport()"); ok('書き出し：保存する場所を選ぶ画面へ（Android）', len(calls(pg, 'saveText')) == 1)
    # ウィジェット
    ev(pg, "awPicker()"); pg.wait_for_timeout(400); ev(pg, "$('.sheet [data-p]').click()"); pg.wait_for_timeout(300); ok('ウィジェット：Android のウィジェットを選ぶ', len(calls(pg, 'widgetAdd')) == 1)
    ev(pg, "ORBIT_N.on('widget', JSON.stringify({ok:true,awid:41,label:'デジタル時計',w:250,h:110}))"); pg.wait_for_timeout(600)
    ok('ウィジェット：置けたらホームに（編集の状態）', ev(pg, "S.hw.some(x=>x.k==='aw:41')") and ev(pg, "APP.classList.contains('hw-edit')"))
    ev(pg, "hwEdit(false)"); pg.wait_for_timeout(800)
    lay = calls(pg, 'widgetLayout'); last = lay[-1] if lay else None
    ok('ウィジェット：場所と大きさを Android に教える（触れる状態で）', last and '"awid":41' in last[1] and last[2] is True and last[3] is True, last)
    ev(pg, "openScreen('galaxy')"); pg.wait_for_timeout(900); last = calls(pg, 'widgetLayout')[-1]
    ok('ウィジェット：画面を開いている間は隠す', last[3] is False, last); ev(pg, "closeScreen(true)"); pg.wait_for_timeout(800)
    ev(pg, "ORBIT_N.on('widget-long', JSON.stringify({awid:41}))"); pg.wait_for_timeout(300); ok('ウィジェット：長押しで編集へ', ev(pg, "APP.classList.contains('hw-edit')")); ev(pg, "hwEdit(false)")
    # ホームアプリ
    ev(pg, "homeSheet()"); pg.wait_for_timeout(300); ev(pg, "$('.sheet [data-h=\"set\"]').click()"); pg.wait_for_timeout(200); ok('ホームアプリにする → Android の標準の画面', len(calls(pg, 'requestHome')) == 1)
    # 初回セットアップの「ホームアプリ」の段：設定できたら次へ
    ev(pg, "onbOpen(5)"); pg.wait_for_timeout(500); ev(pg, "$('#onb [data-hm=\"set\"]').click()"); ev(pg, "window.__home='orbit';ORBIT_N.on('home-role', null)"); pg.wait_for_timeout(1400)
    ok('セットアップ：ホームアプリになったら次の段へ', ev(pg, "ONB && ONB.step") == 6, ev(pg, "ONB && ONB.step"))
    ok('セットアップ：許可は1つずつ説明（何のため・許可すると・しないと）', ev(pg, "$$('#onb .ob-pm').length") == 2 and ev(pg, "$$('#onb .ob-pm dt').length") == 6)
    ev(pg, "onbGo(7)"); pg.wait_for_timeout(500); ev(pg, "$('#onb .ob-next').click()"); pg.wait_for_timeout(900); ok('セットアップ：終わると済みを残す', ev(pg, "S.onb.done") == 1 and not ev(pg, "!!$('#onb')"))
    # 静かな UI（38章）
    ev(pg, "$('#toast').innerHTML='';change('軌道を回しました',()=>{})"); ok('操作の「〜しました」は出さない', not ev(pg, "$('#toast').textContent"))
    ev(pg, "change('「x」を消しました',()=>{})"); ok('消した時だけ、短く「戻す」を出す', '戻す' in ev(pg, "$('#toast').textContent"))
    ok('誤り0', not errs, errs[:3])
    b.close()
print('RESULT', sum(1 for _, c in R if c), '/', len(R))
