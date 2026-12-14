/* ── 0.26：性能（第2段階 第2グループ：起動）──
   ・アプリ一覧は起動の間に4回も丸ごと作り直していた（閉じていて見えないのに）→ 閉じている間の作り直しは「後でまとめて1回」にする。
     手が空いた時（最長1.5秒後）か、一覧を開こうとした時（指が触れた時・開く命令）に作る。一覧の中身・並び・検索は同じ */
let DDIRTY=false,DDQ=0;
const ddIdle=f=>window.requestIdleCallback?requestIdleCallback(f,{timeout:1500}):setTimeout(f,300);
const ddClosed=()=>DY.t===1&&DY.v>.999&&!(typeof DSM!=='undefined'&&DSM);
{const d0=drawDrawer;drawDrawer=function(){if(ddClosed()&&!drawDrawer.now){DDIRTY=true;if(!DDQ)DDQ=ddIdle(()=>{DDQ=0;ddFlush()});return}DDIRTY=false;return d0.apply(this,arguments)}}
function ddFlush(){if(!DDIRTY)return;DDIRTY=false;drawDrawer.now=1;try{drawDrawer()}finally{drawDrawer.now=0}}
{const o0=drawer;drawer=function(open,v){if(open)ddFlush();return o0.apply(this,arguments)}}
addEventListener('pointerdown',()=>{if(DDIRTY)ddFlush()},true);
/* ・時計の字（108種・約0.4MB）は、前は起動のたびに全部を読み込んでから画面を出していた → 起動では「今使っている字」だけを先に入れ（前回の起動で覚えた分）、
     全部の字は最初の絵が出て手が空いた時に読む。字の種類は1つも減らしていない。初めての起動（覚えた分が無い時）だけ、一瞬ふつうの字で出てから替わる */
const CKC_KEY='ob:ckc';
{const c=(()=>{try{return JSON.parse(localStorage.getItem(CKC_KEY)||'null')}catch(_){return null}})();if(c&&c.css){const st=document.createElement('style');st.id='ckc';st.textContent=c.css;document.head.appendChild(st)}}
let CKALL=false;
function ckUsed(){const K=new Set();if(S.ckFont)K.add('ck-'+S.ckFont);document.querySelectorAll('[style*="ck-"]').forEach(n=>{const m=(n.getAttribute('style')||'').match(/ck-[a-z0-9-]+/g);if(m)m.forEach(x=>K.add(x))});return K}
function ckRemember(){try{const K=ckUsed();let css='';for(const sh of document.styleSheets){if(!sh.href||!/ckf\/all\.css/.test(sh.href))continue;for(const r of sh.cssRules){if(r.type===5){const f=(r.style.getPropertyValue('font-family')||'').replace(/['"]/g,'').trim();if(K.has(f))css+=r.cssText+'\n'}}}if(css)localStorage.setItem(CKC_KEY,JSON.stringify({k:[...K].sort().join(','),css}))}catch(_){}}
function ckAll(){if(CKALL)return;CKALL=true;const l=document.createElement('link');l.rel='stylesheet';l.href='ckf/all.css';l.onload=()=>{ckRemember();try{fitClock()}catch(_){}};document.head.appendChild(l)}
addEventListener('load',()=>setTimeout(()=>ddIdle(ckAll),0));
/* 字を替えた時・部品に字を使った時は、覚える分を更新する */
{const a0=applyFeel;applyFeel=function(){const r=a0.apply(this,arguments);if(CKALL){const K=[...ckUsed()].sort().join(',');let c=null;try{c=JSON.parse(localStorage.getItem(CKC_KEY)||'null')}catch(_){}if(!c||c.k!==K)setTimeout(ckRemember,300)}return r}}
