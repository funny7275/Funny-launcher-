#!/usr/bin/env python3
"""ORBIT 9 を1枚の HTML に組み立てる。  python3 build.py → dist/orbit9.html（ブラウザ・試作）と dist/orbit9_apk.html（APK 用：書体を中に入れる）
src/orbit.css・orbit.js は 0.9.0 までの全部をまとめた土台。その後の追加は src/5x_*.js・r9*.css に書く。"""
import os,glob
H=os.path.dirname(os.path.abspath(__file__)); S=H+'/src/'
rd=lambda p: open(p,encoding='utf-8').read()
css=rd(S+'orbit.css')+''.join(rd(f) for f in sorted(glob.glob(S+'r9*.css')))
js=rd(S+'orbit.js')
boot_i=js.rfind('/*BOOT*/')
extra=''.join('\n'+rd(f) for f in sorted(glob.glob(S+'[5-9][0-9]_*.js')))
FL='<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Jost:wght@100;200;300;400;500&family=Barlow+Condensed:wght@100;200;300;400&family=Outfit:wght@100;200;300;400&family=Shippori+Mincho:wght@400;500&family=Zen+Kaku+Gothic+New:wght@300;400;500;700&display=swap">'
def page(fonts): return rd(S+'head.html')+fonts+'<style>'+css+'</style></head><body>'+rd(S+'body.html')+'<script>'+js+extra+'</script></body></html>'
os.makedirs(H+'/dist',exist_ok=True)
web=page(FL); open(H+'/dist/orbit9.html','w',encoding='utf-8').write(web); open(H+'/dist/orbit9_artifact.html','w',encoding='utf-8').write(web)
CSP='<meta http-equiv="Content-Security-Policy" content="default-src \'self\'; script-src \'self\' \'unsafe-inline\'; style-src \'self\' \'unsafe-inline\'; img-src \'self\' data: blob:; font-src \'self\' data:; media-src \'self\' data: blob:; connect-src \'self\'; object-src \'none\'; base-uri \'none\'; form-action \'none\'; frame-src \'none\'">'  # APK 用だけ：外へ出ない・外の物を読まない（addyosmani/security-and-hardening「Set security headers」）
open(H+'/dist/orbit9_apk.html','w',encoding='utf-8').write(page(CSP+'<style>'+rd(H+'/android/fonts/fonts.css')+'</style>'))
print('built',len(web))
