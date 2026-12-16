#!/usr/bin/env python3
"""0.28（0.29 で画面を足した）：画面の一覧（Screenbench の考え方を、今ある Playwright で）。
ホームと Studio の主な画面を同じ大きさで撮り、1枚の HTML に並べる → 画面ごとに決まり（角丸・文字・ガラス）がそろっているかを見る。
使い方：base/dist を http://127.0.0.1:8765/ で出してから  python3 perf/sheet.py [出力フォルダ]（別の場所は ORBIT_URL=…）
ブラウザ（Chromium・390×844）での見た目。実機の画面ではない。"""
import os,sys
from playwright.sync_api import sync_playwright
B=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
O=sys.argv[1] if len(sys.argv)>1 else B+'/out/sheet'
os.makedirs(O,exist_ok=True)
U=os.environ.get('ORBIT_URL','http://127.0.0.1:8765/')
H=[('ホーム',None),
   ('アイコンの長押し',"(()=>{const n=document.querySelector('#pages .it');const r=n.getBoundingClientRect();menu(n.querySelector('.ic'),homeMenu(OB.S.pages[0].find(x=>x&&x.t==='a'),n))})()"),
   ('アプリ一覧',"drawer(true)"),
   ('検索',"drawer(true);setTimeout(()=>{const i=document.querySelector('#q input');i.value='カ';i.dispatchEvent(new Event('input',{bubbles:true}))},350)"),
   ('編集',"setEdit(true)"),
   ('ホームの設定',"setEdit(true);setTimeout(()=>document.querySelector('#edit [data-e=set]').click(),400)"),
   ('下から出る板（色）',"dynEdit()"),
   ('手ざわりの板',"setEdit(true);setTimeout(()=>panel('feel'),400)"),
   ('編集：ドックを押した所',"setEdit(true);setTimeout(()=>{const r=document.querySelector('#dockbg').getBoundingClientRect();editTap({clientX:r.left+12,clientY:r.top+r.height/2,target:document.querySelector('#dockbg')})},400)"),
   ('ホームの設定（その場で変える）',"settings()")]
S=[('Studio はじめ',None),('Studio やりたいこと',"STUDIO.intToggle('look');STUDIO.intToggle('home');document.querySelector('#pg').scrollTop=420"),
   ('Studio ドックを選んだ所',"STUDIO.inspOpen('dock')"),('Studio 時計を選んだ所',"STUDIO.inspOpen('clock')"),('Studio フォルダを選んだ所',"STUDIO.inspOpen('folder')"),
   ('Studio ガラスを選んだ所',"STUDIO.inspOpen('glass')"),('Studio 端末（ブラウザ版）',"STUDIO.nav('system',{instant:true})"),('Studio 下へ送った所',"document.querySelector('#pg').scrollTop=900"),('Studio ホーム画面',"STUDIO.nav('home',{instant:true})"),
   ('Studio Liquid Glass',"STUDIO.nav('glass',{instant:true})"),('Studio アニメーション',"STUDIO.nav('anim',{instant:true})"),
   ('Studio 検索',"(()=>{const q=document.querySelector('#q');q.value='ドック';q.dispatchEvent(new Event('input',{bubbles:true}))})()"),
   ('Studio すべての機能',"STUDIO.nav('features',{instant:true})"),('Studio 確認の板',"document.querySelector('[data-pre=\"+\"]').click()")]
shots=[]
with sync_playwright() as p:
    b=p.chromium.launch()
    for lab,js in H:
        c=b.new_context(viewport={'width':390,'height':844}); h=c.new_page(); h.goto(U+'orbit.html'); h.wait_for_timeout(1300)
        if js: h.evaluate(js); h.wait_for_timeout(1100)
        f='h%02d.png'%len(shots); h.screenshot(path=O+'/'+f); shots.append((lab,f)); c.close()
    for lab,js in S:
        c=b.new_context(viewport={'width':390,'height':844}); h=c.new_page(); h.goto(U+'studio.html'); h.wait_for_timeout(1500)
        if js: h.evaluate(js); h.wait_for_timeout(900)
        f='s%02d.png'%len(shots); h.screenshot(path=O+'/'+f); shots.append((lab,f)); c.close()
    b.close()
html='<!doctype html><meta charset=utf-8><title>ORBIT 画面の一覧</title><style>body{margin:0;padding:24px;background:#111;color:#ddd;font:13px system-ui}h1{font-size:16px;font-weight:500}div{display:grid;grid-template-columns:repeat(auto-fill,200px);gap:18px}figure{margin:0}img{width:200px;border-radius:14px;box-shadow:0 0 0 1px #333}figcaption{margin-top:6px;color:#aaa}</style><h1>ORBIT 画面の一覧（ブラウザ・390×844）</h1><div>'+''.join('<figure><img src="%s"><figcaption>%s</figcaption></figure>'%(f,l) for l,f in shots)+'</div>'
open(O+'/index.html','w',encoding='utf-8').write(html)
print('sheet',O+'/index.html',len(shots))
