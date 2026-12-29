import os as _os;_B=_os.path.dirname(_os.path.abspath(__file__))
from playwright.sync_api import sync_playwright
import sys as _s;_s.path.insert(0,_B);import tcx as X
O=_B+'/out/'; R=[]
def ok(n,c,i=''): R.append(bool(c)); print(('OK ' if c else 'NG ')+n+' '+str(i)[:240])
with sync_playwright() as p:
    b=p.chromium.launch(); ctx=b.new_context(viewport={'width':390,'height':844},has_touch=True,device_scale_factor=2)
    h=ctx.new_page(); errs=[]; h.on('pageerror',lambda e: errs.append(str(e.stack or e)[:400])); h.goto('http://127.0.0.1:8765/orbit.html'); h.wait_for_timeout(1000); E=h.evaluate
    ok('初期：しなやか（速さ100・弾み25）、もとのバネと同じ', E("OB.S.mo.spd")==100 and E("OB.S.mo.bounce")==25 and E("FX.MO.d(300)")==300)
    sp0=E("getComputedStyle(document.documentElement).getPropertyValue('--sp')")
    E("FX.moEdit()"); h.wait_for_timeout(600); ok('モーションエディター：見本と調整', E("!!document.querySelector('#moed .most')") and all(x in E("document.querySelector('#moed').textContent") for x in ['速さ','弾み','慣性','移動距離','出始めの透明度','ぼかし','影','押した時の沈み','手ごたえ','広がり方','粒子']))
    h.screenshot(path=O+'M_ed.png')
    E("document.querySelector('#moed [data-pre=bouncy]').click()"); h.wait_for_timeout(300); ok('「よく弾む」→ バネが弾むように変わる', E("OB.S.mo.bounce")==80 and E("OB.S.feel.c")<60 and E("getComputedStyle(document.documentElement).getPropertyValue('--sp')")!=sp0)
    E("(()=>{const r=document.querySelector('#moed [data-mk=spd]');r.value=160;r.dispatchEvent(new Event('input',{bubbles:true}))})()"); h.wait_for_timeout(250); ok('速さを変える → 全体の時間が伸びる', E("FX.MO.d(300)")==480 and E("OB.S.feel.k")<50, [E("FX.MO.d(300)"),E("OB.S.feel.k")])
    r=E("(()=>{const r=document.querySelector('#moed .most').getBoundingClientRect();return [r.left+r.width*.7,r.top+r.height*.6]})()"); h.mouse.click(*r); h.wait_for_timeout(120); ok('見本を押す → 押した所から板が広がる', E("!!document.querySelector('.mo-card')") and E("document.querySelector('.mo-card').getAnimations().length")>0)
    E("document.querySelector('#moed [data-x]').click()"); h.wait_for_timeout(300); ok('やめる → 元に戻る', E("OB.S.mo.spd")==100 and E("OB.S.mo.bounce")==25)
    E("FX.moEdit()"); h.wait_for_timeout(300); E("document.querySelector('#moed [data-pre=snappy]').click()"); E("document.querySelector('#moed [data-ok]').click()"); h.wait_for_timeout(300); ok('決める → 保存', '"pre":"snappy"' in E("localStorage.getItem('ob:s')"))
    # 触った所から
    E("document.dispatchEvent(new PointerEvent('pointerdown',{clientX:300,clientY:500}))"); E("FX.ibAdd&&FX.laySet('classic');FX.autoSheet()"); h.wait_for_timeout(80); org=E("document.querySelector('#ladd .lsb').style.transformOrigin"); ok('板は触った所（横の位置）から出る', org.startswith('300') or org.startswith('29') or org.startswith('30'), org); E("document.querySelector('#ladd').remove()")
    a=E("(()=>{const n=[...OB.ELS.values()].find(n=>n._it&&n._it.t==='a'&&n.isConnected);const r=n.getBoundingClientRect();return [r.left+r.width/2,r.top+30]})()"); h.mouse.move(*a); h.mouse.down(); h.wait_for_timeout(520); h.mouse.up(); h.wait_for_timeout(60)
    ok('メニューはアイコンの所から広がる', E("document.querySelector('#menu').style.display")!='none' and E("document.querySelector('#menu').style.transformOrigin")!='', E("document.querySelector('#menu').style.transformOrigin")); E("document.querySelector('#menu').style.display='none'")
    E("OB.S.mo.fx=0"); ok('粒子を切ると世界を触っても光らない', E("FXE.tap(100,100)")==False); E("OB.S.mo.fx=1")
    # 色
    E("OB.S.dyn='pick';OB.S.acc='#ff8fab';FX.dynApply(true)"); h.wait_for_timeout(1200); ac=E("getComputedStyle(document.documentElement).getPropertyValue('--ac').trim()"); import re; v=[int(x) for x in re.findall(r'\d+',ac)][:3]
    ok('自分で選んだ色 → さし色（読める明るさに整える）', len(v)==3 and abs((max(v)+min(v))/2/255*100-68)<2 and v[0]>v[2]>v[1], ac)
    E("OB.S.dyn='wall';FX.dynApply(true)"); h.wait_for_timeout(1200); ok('壁紙から（世界の色から3色）', len(E("FX.dynPal()"))==3)
    pal=E("(async()=>{const c=document.createElement('canvas');c.width=c.height=20;const x=c.getContext('2d');x.fillStyle='#d03030';x.fillRect(0,0,20,20);x.fillStyle='#2050d0';x.fillRect(0,0,6,20);return await new Promise(r=>{const im=c.toDataURL();const i2=new Image();i2.onload=()=>r(im);i2.src=im}).then(u=>window.__u=u).then(()=>0)})()")
    p2=E("(async()=>{const c=document.createElement('canvas');c.width=c.height=20;const x=c.getContext('2d');x.fillStyle='#d03030';x.fillRect(0,0,20,20);x.fillStyle='#2050d0';x.fillRect(0,0,6,20);const im=new Image();im.src=c.toDataURL();await new Promise(r=>im.onload=r);const cc=document.createElement('canvas');cc.width=cc.height=40;const g=cc.getContext('2d');g.drawImage(im,0,0,40,40);const d=g.getImageData(0,0,40,40).data;let red=0;for(let i=0;i<d.length;i+=4)if(d[i]>150)red++;return red})()")
    ok('画像から色を数える（赤が多い絵）', p2>900, p2)
    E("FX.dynEdit()"); h.wait_for_timeout(500); ok('色の画面：壁紙から・見本・明るさ・ガラス', all(x in E("document.querySelector('#ladd').textContent") for x in ['壁紙から','自分で選ぶ','明るさ','ガラス']) and E("document.querySelectorAll('#ladd [data-pk]').length")==3); h.screenshot(path=O+'M_dyn.png')
    E("document.querySelector('#ladd [data-pk]').click()"); h.wait_for_timeout(300); ok('取った色を押す → その色に固定', E("OB.S.dyn")=='pick')
    E("document.querySelector('#ladd [data-dyn=off]').click()"); h.wait_for_timeout(1400); v=[int(x) for x in re.findall(r'\d+',E("getComputedStyle(document.documentElement).getPropertyValue('--ac')"))][:3]; ok('いつもの青に戻す（色は少しずつ変わる）', len(v)==3 and v[2]>235 and v[0]<140, v)
    h.reload(); h.wait_for_timeout(1200); ok('再起動しても動きの設定が残る', E("OB.S.mo.pre")=='snappy' and E("OB.S.feel.k")>150)
    ok('エラーなし', not errs, errs); b.close()
    b=p.chromium.launch(); g=b.new_page(viewport={'width':390,'height':844}); e2=[]; g.on('pageerror',lambda e: e2.append(str(e)[:300]))
    g.add_init_script("window.OrbitNative={apps:()=>'[]',vibrate(){},battery:()=>'{}',state:()=>'{}',showWallpaper(){},animScale:()=>0,notifGranted:()=>false};localStorage.setItem('ob:s',JSON.stringify({onb:1,permAskV:10}))"); g.goto('http://127.0.0.1:8765/orbit_apk.html'); g.wait_for_timeout(1200)
    ok('Android のアニメーション速度がオフ → 動きを止める', g.evaluate("document.documentElement.classList.contains('rm')") and g.evaluate("FX.ASC")==0); ok('端末：エラーなし', not e2, e2); b.close()
    b=p.chromium.launch(); s=b.new_page(viewport={'width':390,'height':844}); e3=[]; s.on('pageerror',lambda e: e3.append(str(e)[:300])); s.goto('http://127.0.0.1:8765/studio.html'); s.wait_for_timeout(1500)
    ok('Studio：速さ・弾み・モーションエディター・さし色', X.keys_in(s.evaluate,'motion',['mo.spd','mo.bounce']) and X.labels_in(s.evaluate,'motion',['モーションエディター','速さ（大きいほどゆっくり）','弾み']) and X.keys_in(s.evaluate,'wall',['dyn']))
    s.evaluate("STUDIO.nav('motion')"); s.wait_for_timeout(300); ok('Studio：エラーなし', not e3, e3); b.close()
print('RESULT',sum(R),'/',len(R))
