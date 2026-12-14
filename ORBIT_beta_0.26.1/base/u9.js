/* ── 0.10.2：通知と音楽 ──
   ・下へ払う「通知（ORBIT）」：ORBIT の中に通知の一覧を出す（端末によってクイック設定が開いてしまうため）
   ・「端末の通知パネル」：ユーザー補助が入っていれば「通知を開く」命令で頼む
   ・音楽の部品：大きさごとに並べ方を変える。ジャケット絵・進み具合・アプリ名 */
ACTS.notifs='通知（ORBIT）';ACTS.shade='端末の通知パネル';
{if((S.downV||0)<2){if(S.down==='search')S.down='notifs';S.downV=2;save()}DEFS.down='notifs'}
const NOTE='<svg viewBox="0 0 24 24"><path d="M9 18V6l10-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/></svg>';
let MUV=0;const MU=()=>muFix(IS_APK?NJ('media'):(window.MOCKMU||null));
const muApp=pkg=>pkg&&APPS.find(x=>x.pkg===pkg);
const rel=t=>{const s=(Date.now()-t)/1000;return s<60?'今':s<3600?Math.floor(s/60)+'分前':s<86400&&new Date(t).toDateString()===new Date().toDateString()?Math.floor(s/3600)+'時間前':hm(t)};
/* ---- 音楽 ---- */
function muPos(m){if(!(m.dur>0)||m.pos==null)return '';const p0=m.pos+(m.playing&&m.now&&m.at?(m.now-m.at)*(m.spd||1):0);return '<div class="pg" data-p0="'+Math.max(0,p0)+'" data-t0="'+Date.now()+'" data-d="'+m.dur+'" data-pl="'+(m.playing?(m.spd||1):0)+'"><i style="transform:scaleX('+Math.min(1,p0/m.dur).toFixed(4)+')"></i></div>'}
function muArt(m,cls){if(m.art)return '<img class="'+cls+'" src="/mart/?k='+encodeURIComponent(m.art)+'" alt="" onerror="this.outerHTML=\'<span class=&quot;'+cls+' na&quot;>'+NOTE.replace(/"/g,'&quot;')+'</span>\'">';const a=muApp(m.pkg);return a&&IS_APK?'<img class="'+cls+' ai" src="'+iconUrl(a.nid)+'" alt="">':'<span class="'+cls+' na">'+NOTE+'</span>'}
const muCtl=m=>'<div class="ctl"><button data-mc="prev" aria-label="前へ">'+SV.prev+'</button><button data-mc="toggle" class="pp" aria-label="'+(m.playing?'一時停止':'再生')+'">'+(m.playing?SV.pause:SV.play)+'</button><button data-mc="next" aria-label="次へ">'+SV.next+'</button></div>';
function musicBody(w,h){const m=MU();const L=w<=1?'I':w>=3?(h>=2?'L':'W'):(h>=2?'S':'T');
  if(!m||!m.on){const a=muApp(S.muPkg),msg=IS_APK?(NJ('notifGranted')?(a?'押すと '+esc(a.name)+' を開きます':'音楽アプリで再生すると出ます'):'押して、通知へのアクセスを許可'):'アプリ版で、再生中の曲が出ます';
    return '<div class="mu e mu'+L+'"><span class="art na">'+NOTE+'</span>'+(L==='I'?'':'<div class="tx"><b>再生していません</b><span>'+msg+'</span></div>')+'</div>'}
  if(m.pkg&&S.muPkg!==m.pkg&&!PREVIEW){S.muPkg=m.pkg;save()}
  const t='<b>'+esc(m.title||'（題名なし）')+'</b>',ar=m.artist?'<span>'+esc(m.artist)+'</span>':'',ap=m.app?'<small>'+esc(m.app)+'</small>':'';
  const bg=m.art?'<img class="bga" src="/mart/?k='+encodeURIComponent(m.art)+'" alt="" onerror="this.remove()">':'';
  if(L==='I')return '<div class="mu muI">'+bg+'<button data-mc="toggle" class="pp" aria-label="再生・一時停止">'+(m.playing?SV.pause:SV.play)+'</button></div>';
  if(L==='T')return '<div class="mu muT">'+bg+'<div class="tx">'+t+'</div>'+muCtl(m)+muPos(m)+'</div>';
  if(L==='S')return '<div class="mu muS">'+bg+'<div class="hd">'+muArt(m,'art')+ap+'</div><div class="tx">'+t+ar+'</div>'+muPos(m)+muCtl(m)+'</div>';
  if(L==='W')return '<div class="mu muW">'+bg+muArt(m,'art')+'<div class="tx">'+t+(ar||ap)+'</div>'+muCtl(m)+muPos(m)+'</div>';
  return '<div class="mu muL">'+bg+muArt(m,'art')+'<div class="rc"><div class="tx">'+ap+t+ar+'</div>'+muPos(m)+muCtl(m)+'</div></div>'}
{const b0=owBody;owBody=function(k,it,w,h){return k==='music'?musicBody(w,h):b0(k,it,w,h)}}
{const s0=owSig;owSig=function(it){const k=it.k==='stack'?(it.ks||[])[(it.i||0)%((it.ks||[1]).length)]:it.k;if(k!=='music')return s0(it);const m=MU()||{};return 'music|'+MUV+'|'+[m.on,m.title,m.artist,m.playing,m.art,m.dur,m.pkg].join('/')+'|'+(it.i||0)+'|'+(it.w||0)+'x'+(it.h||0)}}
{const t0=owTap;owTap=function(elm,it,e){const k=it.k==='stack'?(it.ks||[])[(it.i||0)%((it.ks||[1]).length)]:it.k,t=document.elementFromPoint(e.clientX,e.clientY)||elm;
  if(k==='music'&&!t.closest('.sdots')){const b=t.closest('[data-mc]');
    if(!b&&IS_APK&&NJ('notifGranted')){const m=MU();if(!m||!m.on){const a=muApp(S.muPkg);vib(6);if(a)launch(a,elm);else toast('音楽アプリで再生すると、ここに出ます');return}}}
  return t0(elm,it,e)}}
/* 進み具合は1秒ごとに線だけ動かす（描き直しはしない） */

/* ---- 通知の一覧（ORBIT） ---- */
let NTP=null;
function ntList(){return IS_APK?(NJ('notifs')||[]):(window.MOCKNT||NTS.map((n,i)=>({key:n.key||'k'+i,pkg:n.pkg,app:n.pkg,title:n.title||n.pkg,text:n.text||'',t:Date.now()-i*600000,clear:true})))}
function ntPanel(){if(IS_APK&&!NJ('notifGranted')){permSheet('notif');return}if(NTP)return;
  NTP=el('<div id="ntp"><div class="np" role="dialog" aria-label="通知"><div class="nh"><b>通知</b><small></small><span class="sp"></span><button data-nx="sys">端末のパネル</button><button data-nx="clr">すべて消す</button></div><div class="nl"></div><div class="ngrab" aria-hidden="true"><i></i></div></div></div>');
  $('#app').appendChild(NTP);ntDraw();requestAnimationFrame(()=>NTP&&NTP.classList.add('on'));wKick();
  NTP.addEventListener('click',ntClick);ntSwipe()}
function ntClose(){if(!NTP)return;const o=NTP;NTP=null;o.classList.remove('on');setTimeout(()=>{o.remove();wKick()},260)}
function ntDraw(){if(!NTP)return;const m=MU(),L=ntList().filter(n=>(n.title||n.text)&&!(m&&m.on&&n.pkg===m.pkg&&(n.ongoing||n.cat==='transport'))).sort((a,b)=>b.t-a.t),box=$('.nl',NTP),st=box.scrollTop;
  $('.nh small',NTP).textContent=L.length?L.length+'件':'';$('[data-nx="clr"]',NTP).style.display=L.some(n=>n.clear!==false)?'':'none';
  const G=[],by={};L.forEach(n=>{if(!by[n.pkg]){by[n.pkg]={pkg:n.pkg,app:n.app||n.pkg,a:[]};G.push(by[n.pkg])}by[n.pkg].a.push(n)});
  let h='';if(m&&m.on)h+='<div class="nmu ow-music">'+musicBody(4,1)+'</div>';
  h+=G.map(g=>{const a=muApp(g.pkg),ic=a&&IS_APK?'<img src="'+iconUrl(a.nid)+'" alt="">':'<span class="ni0">'+esc((g.app||'?').slice(0,1))+'</span>';
    return '<div class="ng"><div class="ngh">'+ic+'<b>'+esc(g.app)+'</b>'+(g.a.length>1?'<i>'+g.a.length+'</i>':'')+'</div>'+g.a.map(n=>'<div class="ni'+(n.clear===false?' fx':'')+'" data-k="'+esc(n.key)+'"><div class="nm"><b>'+esc(n.title||'')+'</b><i>'+rel(n.t)+'</i></div>'+(n.text?'<span>'+esc(n.text)+'</span>':'')+'</div>').join('')+'</div>'}).join('');
  if(!L.length)h+='<p class="n0">通知はありません</p>';
  box.innerHTML=h+'<p class="nhint">横に払うと消えます</p>';box.scrollTop=st}
function ntClick(e){const t=e.target;if(t===NTP){ntClose();return}
  const x=t.closest('[data-nx]');if(x){vib(8);if(x.dataset.nx==='clr'){if(IS_APK)NJ('notifClear');NTP.querySelectorAll('.ni:not(.fx)').forEach(n=>n.classList.add('gone'));setTimeout(ntDraw,350)}else{ntClose();setTimeout(()=>doAct('shade'),200)}return}
  const mc=t.closest('[data-mc]');if(mc){vib(8);if(mc.dataset.mc==='toggle'){const pl=mc.innerHTML.includes('M8 5h3');mc.innerHTML=pl?SV.play:SV.pause}if(IS_APK){if(NJ('mediaCmd',mc.dataset.mc)===false)toast('曲の操作が届きませんでした');setTimeout(ntDraw,2200)}return}
  if(t.closest('.nmu')){const m=MU(),a=m&&muApp(m.pkg);if(a){ntClose();launch(a,t.closest('.nmu'))}return}
  const n=t.closest('.ni');if(n&&!n._sw){vib(6);if(IS_APK)NJ('notifOpen',n.dataset.k);else toast('アプリ版では、その通知の画面が開きます');ntClose()}}
function ntSwipe(){const box=$('.nl',NTP),np=$('.np',NTP);let s=null;
  box.addEventListener('pointerdown',e=>{const n=e.target.closest('.ni');if(!n||n.classList.contains('fx'))return;s={n,x:e.clientX,y:e.clientY,dx:0,on:false};n._sw=false},{passive:true});
  box.addEventListener('pointermove',e=>{if(!s)return;const dx=e.clientX-s.x,dy=e.clientY-s.y;if(!s.on){if(Math.abs(dy)>10){s=null;return}if(Math.abs(dx)>12){s.on=true;s.n._sw=true;s.n.classList.add('drag');try{box.setPointerCapture(e.pointerId)}catch(_){}}}if(s&&s.on){s.dx=dx;s.n.style.transform='translateX('+dx+'px)';s.n.style.opacity=String(1-Math.min(.7,Math.abs(dx)/320))}},{passive:true});
  const up=()=>{if(!s)return;const n=s.n;n.classList.remove('drag');if(s.on){if(Math.abs(s.dx)>90){vib(10);n.style.transform='translateX('+(s.dx>0?120:-120)+'%)';n.style.opacity='0';n.classList.add('gone');if(IS_APK)NJ('notifDismiss',n.dataset.k);setTimeout(()=>{const g=n.closest('.ng');n.remove();if(g&&!$('.ni',g))g.remove();if(!$('.ni',NTP||document))ntDraw()},260)}else{n.style.transform='';n.style.opacity=''}setTimeout(()=>{n._sw=false},50)}s=null};
  box.addEventListener('pointerup',up);box.addEventListener('pointercancel',up);
  /* 上へ払うと閉じる（見出しとつまみ、または一番上までスクロールした一覧） */
  let u=null;np.addEventListener('touchstart',e=>{const t=e.target;u=(t.closest('.nh,.ngrab')||box.scrollTop<=0)&&!t.closest('button,.ni')?{y:e.touches[0].clientY}:(t.closest('.nh,.ngrab')?{y:e.touches[0].clientY}:null)},{passive:true});
  np.addEventListener('touchend',e=>{if(!u)return;const dy=e.changedTouches[0].clientY-u.y;u=null;if(dy<-60)ntClose()},{passive:true})}
{const d0=doAct;doAct=function(k){if(k==='notifs'){ntPanel();return}if(k==='shade'){if(!IS_APK){toast('アプリ版では、ここで端末の通知パネルが開きます');return}const r=NJ('openNotifPanel');if(r==='no')toast('この機種では開けませんでした');else if(r==='sb'&&!S.shadeTip&&!PREVIEW){S.shadeTip=1;save();setTimeout(()=>toast('クイック設定が開く時は、「ユーザー補助」を許可するか、下へ払うを「通知（ORBIT）」にしてください'),900)}return}return d0(k)}}
{const o0=ORBIT_N.on;ORBIT_N.on=function(t,j){const r=o0(t,j);if(t==='media'){MUV++;render();if(NTP)ntDraw()}if((t==='notif'||t==='resume')&&NTP)setTimeout(ntDraw,120);return r}}
{const b0=ORBIT_N.back;ORBIT_N.back=function(){if(NTP){ntClose();return true}return b0.call(ORBIT_N)}}
/* 許可の板：「端末の通知パネル」を選んでいる時はユーザー補助も並べる */
{const P0=PERMS;PERMS=function(){const L=P0();if((S.down==='shade'||S.dtap==='shade')&&!L.some(x=>x[0]==='a11y')){const st=IS_APK?(NJ('state')||{}):{};L.push(['a11y','ユーザー補助','「端末の通知パネル」を通知の側で開く',!!st.a11y,()=>NJ('openSettings','accessibility'),1])}return L}}
Object.assign(window.FX,{ntPanel,ntClose,musicBody,doAct:k=>doAct(k)});
