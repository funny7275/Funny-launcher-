#!/usr/bin/env python3
"""0.28（0.29 で新しい編集と Studio に合わせた）：画面の一覧（Screenbench の考え方を、今ある Playwright で）。
ホームと Studio の主な画面を同じ大きさで撮り、1枚の HTML に並べる → 画面ごとに決まり（角丸・文字・ガラス）がそろっているかを見る。
使い方：base/dist を http://127.0.0.1:8765/ で出してから  python3 perf/sheet.py [出力フォルダ]（別の場所は ORBIT_URL=…）
ブラウザ（Chromium・390×844）での見た目。実機の画面ではない。"""
import os,sys
from playwright.sync_api import sync_playwright
B=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
O=sys.argv[1] if len(sys.argv)>1 else B+'/out/sheet'
os.makedirs(O,exist_ok=True)
U=os.environ.get('ORBIT_URL','http://127.0.0.1:8765/')
# 0.29：前の版（0.28）と同じ「場面」を、新しい作りで撮る（左右に並べて比べられるように、並び・数は前と同じ＋新しい場面）
#   3つ目の値は、撮る前に指で押す場所（[x,y] を返す JS）
TAPICON="(()=>{const n=document.querySelector('#pages .it .ic');const r=n.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]})()"
H=[('ホーム',None,None),
   ('アイコンの長押し',"(()=>{const n=document.querySelector('#pages .it');const r=n.getBoundingClientRect();menu(n.querySelector('.ic'),homeMenu(OB.S.pages[0].find(x=>x&&x.t==='a'),n))})()",None),
   ('アプリ一覧',"drawer(true)",None),
   ('検索',"drawer(true);setTimeout(()=>{const i=document.querySelector('#q input');i.value='カ';i.dispatchEvent(new Event('input',{bubbles:true}))},350)",None),
   ('編集',"setEdit(true)",None),
   ('ホームの設定',"settings()",None),
   ('下から出る板（色）',"dynEdit()",None),
   ('手ざわり（編集の中で）',"settings();setTimeout(()=>document.querySelector('.cx-sh.on .cx-pg:last-child .cx-tile[data-tgo=mat]').click(),500)",None),
   ('編集：アイコンを押した所',"setEdit(true)",TAPICON),
   ('編集：板を半分まで',"setEdit(true);setTimeout(()=>FX.CXH.sh.snap('half'),300)",None)]
Q="(()=>{const i=document.querySelector('.cx-sh.on [data-cxq]');i.value='ドック';i.dispatchEvent(new Event('input',{bubbles:true}))})()"
S=[('Studio はじめ',None,None),('Studio 下へ送った所',"STUDIO.SH.snap('half')",None),('Studio ホーム画面',"STUDIO.nav('layout')",None),
   ('Studio Liquid Glass',"STUDIO.nav('glass')",None),('Studio アニメーション',"STUDIO.nav('motion')",None),
   ('Studio 検索',"STUDIO.SH.snap('half');setTimeout(()=>"+Q+",300)",None),
   ('Studio すべての機能',"STUDIO.nav('feats')",None),('Studio 確認の板',"STUDIO.nav('preset');setTimeout(()=>document.querySelector('.cx-sh.on [data-pre=\"+\"]').click(),500)",None),
   ('Studio 舞台の時計を押した所',None,"(()=>{const f=document.querySelector('#pv'),r=f.getBoundingClientRect(),d=f.contentDocument.querySelector('#clock b').getBoundingClientRect(),s=r.width/innerWidth;return [r.left+(d.left+d.width/2)*s,r.top+(d.top+d.height/2)*s]})()"),
   ('Studio 変更あり（↶・変更の数）',"STUDIO.nav('icon');setTimeout(()=>{const b=document.querySelector('.cx-sh.on [data-sw=labels]');b&&b.click()},500)",None)]
shots=[]
with sync_playwright() as p:
    b=p.chromium.launch()
    for lab,js,tap in H:
        c=b.new_context(viewport={'width':390,'height':844}); h=c.new_page(); h.goto(U+'orbit.html'); h.wait_for_timeout(1300)
        if js: h.evaluate(js); h.wait_for_timeout(1100)
        if tap: h.mouse.click(*h.evaluate(tap)); h.wait_for_timeout(900)
        f='h%02d.png'%len(shots); h.screenshot(path=O+'/'+f); shots.append((lab,f)); c.close()
    for lab,js,tap in S:
        c=b.new_context(viewport={'width':390,'height':844}); h=c.new_page(); h.goto(U+'studio.html'); h.wait_for_timeout(1800)
        if js: h.evaluate(js); h.wait_for_timeout(1100)
        if tap: h.mouse.click(*h.evaluate(tap)); h.wait_for_timeout(900)
        f='s%02d.png'%len(shots); h.screenshot(path=O+'/'+f); shots.append((lab,f)); c.close()
    b.close()
html='<!doctype html><meta charset=utf-8><title>ORBIT 画面の一覧</title><style>body{margin:0;padding:24px;background:#111;color:#ddd;font:13px system-ui}h1{font-size:16px;font-weight:500}div{display:grid;grid-template-columns:repeat(auto-fill,200px);gap:18px}figure{margin:0}img{width:200px;border-radius:14px;box-shadow:0 0 0 1px #333}figcaption{margin-top:6px;color:#aaa}</style><h1>ORBIT 0.28 画面の一覧（ブラウザ・390×844）</h1><div>'+''.join('<figure><img src="%s"><figcaption>%s</figcaption></figure>'%(f,l) for l,f in shots)+'</div>'
open(O+'/index.html','w',encoding='utf-8').write(html)
print('sheet',O+'/index.html',len(shots))
