/* ── 0.25.1：音楽のチカチカ（一時停止中に特にひどい）──
   原因（実機の報告から推測。端末では未確認）
   ・一時停止中は「再生中」のセッションが無く、Android 側が先頭のセッションを返していた。先頭は入れ替わるので、Spotify と別のアプリの間を行き来していた → Java 側で直す（最後に再生していたアプリを選び続ける）
   ・ジャケット絵の札に、アプリが絵を送り直すたびに変わる番号が入っていた → Java 側で直す（同じ絵なら同じ札）
   ・絵の読み込みに失敗すると音符に変わり、次の描き直しでまた絵に戻る、を繰り返していた → 絵は先に読んで確かめてから出す。失敗した札は二度と試さない
   ・新しい絵に替える時、古い絵を一度消していた → 新しい絵が読み終わってから入れ替える
   ・同じ再生情報を、描き直しのたびに何十回も Android に聞いていた → 0.3 秒だけ覚えておく（知らせが来たら捨てる） */
/* ---------- 同じ再生情報を何度も聞かない ---------- */
let MUC={t:0,tj:0,v:null};
{const n0=NJ;NJ=(f,...a)=>{if(f==='media'&&IS_APK&&!a.length){const n=performance.now();if(MUC.v!==null&&n-MUC.t<300){const v=MUC.v;return v&&v.now?Object.assign({},v,{now:v.now+(Date.now()-MUC.tj)}):v}const v=n0(f);MUC={t:n,tj:Date.now(),v:v||null};return v}if(f==='mediaCmd')MUC.t=0;return n0(f,...a)}}
{const o0=ORBIT_N.on;ORBIT_N.on=function(t,j){if(t==='media'||t==='notif'||t==='resume')MUC.t=0;return o0(t,j)}}
/* ---------- ジャケット絵は確かめてから出す ---------- */
const MART=new Map();let MARTOK=null,MARTQ=0;
const martKick=()=>{if(MARTQ)return;MARTQ=setTimeout(()=>{MARTQ=0;MUV++;try{render()}catch(_){}if(typeof NTP!=='undefined'&&NTP&&typeof ntDraw==='function')ntDraw()},30)};
{const f0=muFix;muFix=function(m){m=f0(m);if(!m||!m.on||!m.art)return m;const k=m.art,st=MART.get(k);
  if(st==='ok'){MARTOK={pkg:m.pkg,k};return m}
  if(st==='bad')return Object.assign({},m,{art:'',artBad:1});
  if(!st){MART.set(k,'ld');if(MART.size>40)MART.delete(MART.keys().next().value);const im=new Image();im.onload=()=>{MART.set(k,im.naturalWidth>0?'ok':'bad');martKick()};im.onerror=()=>{MART.set(k,'bad');martKick()};im.src='/mart/?k='+encodeURIComponent(k)}
  return Object.assign({},m,{art:MARTOK&&MARTOK.pkg===m.pkg?MARTOK.k:''})}}
/* ---------- 画像を替える時、読み終わるまで古い絵を出しておく ---------- */
morphKids=function(a,b){if(typeof b==='string'){const t=document.createElement('template');t.innerHTML=b;b=t.content}const A=[...a.childNodes],B=[...b.childNodes];
  for(let i=0;i<B.length;i++){const x=A[i],y=B[i];if(!x){a.appendChild(y);continue}
    if(x.nodeType===1&&y.nodeType===1&&x.nodeName==='IMG'&&y.nodeName==='IMG'&&!x.hasAttribute('data-img')&&x.getAttribute('src')!==y.getAttribute('src')){const ns=y.getAttribute('src')||'';
      if(!ns||x.dataset.pend===ns)continue;const im=new Image();im.src=ns;if(im.complete&&im.naturalWidth){a.replaceChild(y,x);continue}
      x.dataset.pend=ns;const sw=()=>{if(x.isConnected&&x.dataset.pend===ns&&x.parentNode)x.parentNode.replaceChild(y,x)};im.onload=sw;im.onerror=sw;continue}
    if(x.nodeType!==y.nodeType||x.nodeName!==y.nodeName){a.replaceChild(y,x);continue}
    if(x.nodeType!==1){if(x.nodeValue!==y.nodeValue)x.nodeValue=y.nodeValue;continue}morphNode(x,y)}
  for(let i=A.length-1;i>=B.length;i--)if(A[i].parentNode===a)a.removeChild(A[i])};
/* 読めなかった絵は、これまでどおり音符を出す（毎回読み直さない） */
{const a0=muArt;muArt=function(m,cls){if(m&&m.artBad&&!m.art)return '<span class="'+cls+' na">'+NOTE+'</span>';return a0(m,cls)}}
