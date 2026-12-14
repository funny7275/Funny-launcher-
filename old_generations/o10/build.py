#!/usr/bin/env python3
"""ORBIT 10 を組み立てる： dist/orbit10.html（ブラウザ・試作ページ）と dist/orbit10_apk.html（APK 用：書体を中に・外へ出ない）"""
import os
H=os.path.dirname(os.path.abspath(__file__)); s=open(H+'/src.html',encoding='utf-8').read().replace('<!--STUDIO-->','<style>'+open(H+'/studio.css',encoding='utf-8').read()+'</style><script>'+open(H+'/studio.js',encoding='utf-8').read()+'</script>')
FL='<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Jost:wght@100;200;300;400;500&family=Barlow+Condensed:wght@100;200;300;400&family=Outfit:wght@100;200;300;400&family=Shippori+Mincho:wght@400;500&family=Zen+Kaku+Gothic+New:wght@400;500&display=swap">'
CSP="<meta http-equiv=\"Content-Security-Policy\" content=\"default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self' data:; connect-src 'self'; object-src 'none'; base-uri 'none'; form-action 'none'; frame-src 'none'\">"
os.makedirs(H+'/dist',exist_ok=True)
open(H+'/dist/orbit10.html','w',encoding='utf-8').write(s.replace('<!--FONTS-->',FL))
open(H+'/dist/orbit10_apk.html','w',encoding='utf-8').write(s.replace('<!--FONTS-->',CSP+'<style>'+open('/home/claude/o9/android/fonts/fonts.css',encoding='utf-8').read()+'</style>'))
print('built',len(s))
