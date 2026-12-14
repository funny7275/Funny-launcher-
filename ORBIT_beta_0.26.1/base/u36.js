/* ── 0.28：長押しから編集へ・ホームの設定の板 ──
   ・空いた所を押し続けると、その間ホームが少しずつ沈む（何かが始まると分かる）。指を動かす／離すとバネで戻る
   ・編集に入る／出る：ホームの縮みをバネで動かす（途中で出ても今の大きさから戻る）。下の道具は1本のガラスの帯で、少しずつ遅れて上がる
   ・「変えたい物を押すと…」の案内は、上の「やめる」「選ぶ」と重ならない場所に出して、少しで消える
   ・ホームの設定の板：上の札（見た目・操作…）は「すべる印」。右上の「Studio で詳しく」で、今の札に合う Studio の画面へ直接行く（ob:stgo） */
/* 押し続けている間の沈み（CSS の scale を使い、編集の transform とは別に掛ける） */
const EDH={raf:0,t0:0,on:false,v:1};
function edHoldStop(back){cancelAnimationFrame(EDH.raf);EDH.raf=0;if(!EDH.on)return;EDH.on=false;if(!back){home.style.scale='';EDH.v=1;return}
  const from=EDH.v;home.animate([{scale:String(from)},{scale:'1'}],{duration:260,easing:'cubic-bezier(.2,.9,.34,1.16)'});home.style.scale='';EDH.v=1}
home.addEventListener('pointerdown',e=>{if(EDIT||DY.t===0||e.button>0||e.target.closest('.it,.hz,#dock,.cve,.w2e2'))return;if(S.ft&&S.ft.anim===0)return;
  EDH.on=true;EDH.t0=performance.now();const dur=gv('lpE',480);const step=now=>{if(!EDH.on)return;const p=Math.min(1,(now-EDH.t0)/dur),k=p*p*(3-2*p);EDH.v=1-.032*k;home.style.scale=EDH.v.toFixed(4);if(p<1&&!EDIT)EDH.raf=requestAnimationFrame(step)};EDH.raf=requestAnimationFrame(step)});
home.addEventListener('pointermove',e=>{if(EDH.on&&P&&Math.hypot(e.clientX-P.x,e.clientY-P.y)>9)edHoldStop(true)});
['pointerup','pointercancel'].forEach(t=>home.addEventListener(t,()=>{if(EDH.on&&!EDIT)edHoldStop(true)}));
/* 編集の出入りをバネで */
const EDS2={s:null,last:''};
function edScaleNow(){const m=/scale\(([\d.]+)\)/.exec(home.style.transform||'');return (m?+m[1]:1)*(EDH.on?EDH.v:1)}
{const s0=setEdit;setEdit=function(on){const was=!!EDIT,from=edScaleNow();const r=s0.apply(this,arguments);if(!!on===was)return r;
  edHoldStop(false);if(RM||RMSYS){return r}
  const to=on?.84:1;home.style.transition='none';
  if(!EDS2.s)EDS2.s=MS({on:p=>{if(EDS2.x)return;const w=home.style.transform;if(EDS2.last&&w!==EDS2.last){EDS2.x=1;EDS2.s.to(EDS2.s.v,{now:true});EDS2.x=0;EDS2.last='';return}const v=mlerp(EDS2.f,EDS2.t,p),s=v>.9995&&EDS2.t===1?'none':'scale('+v.toFixed(4)+')';home.style.transform=s;EDS2.last=home.style.transform},done:()=>{EDS2.last=''}});
  EDS2.f=from;EDS2.t=to;EDS2.last='';EDS2.s.to(0,{now:true});EDS2.last=home.style.transform;EDS2.s.to(1,{kf:.6});return r}}
/* 案内は少しで消える */
{const s0=setEdit;setEdit=function(on){const r=s0.apply(this,arguments);const t=$('#edit .tip');if(t){t.classList.remove('gone');clearTimeout(t._h);if(on)t._h=setTimeout(()=>t.classList.add('gone'),3200)}return r}}
/* ホームの設定の板：すべる印・Studio で詳しく */
const STGO=['home','gesture','backup','system'];
function stGoHome(cid,k){try{localStorage.setItem('ob:stgo',cid+(k?':'+k:''))}catch(_){}openStudio()}
{const s0=settings;settings=function(){const b=$('#sbox'),old=$('.stab .ind',b),from=old?{t:old.style.transform,w:old.style.width}:null;s0.apply(this,arguments);
  const bar=$('.stab',b);if(bar){if(!$('.ind',bar))bar.insertAdjacentHTML('afterbegin','<i class="ind"></i>');const on=$('button.on',bar),ind=$('.ind',bar);if(on&&ind){const t='translateX('+on.offsetLeft+'px)';if(from&&from.w){ind.style.transition='none';ind.style.transform=from.t;ind.style.width=from.w;ind.offsetWidth;ind.style.transition=''}ind.style.transform=t;ind.style.width=on.offsetWidth+'px'}}
  const h=$('h3',b);if(h&&!$('.stgo',h))h.insertAdjacentHTML('beforeend','<button class="stgo" data-stgo>Studio で詳しく</button>');
  /* 上の入口（構成・自動切り替え・動き・色）は 2×2 の札にまとめる（中身と押した時の動きはそのまま） */
  if(h&&$('#app').classList.contains('lg')){const q=$$('[data-laygo],[data-autogo],[data-mogo],[data-dygo]',b);if(q.length){let w=$('.qt',b);if(!w){w=el('<div class="qt"></div>');h.after(w)}q.forEach(n=>{const g=n.parentNode;w.appendChild(n);if(g&&g.classList&&g.classList.contains('grp')&&!g.children.length)g.remove()})}}}}
$('#sbox').addEventListener('click',e=>{const g=e.target.closest('[data-stgo]');if(!g)return;e.stopPropagation();vib(6);const tab=typeof STAB==='number'?STAB:0;closeSheet();stGoHome(STGO[tab]||'home')},true);
Object.assign(window.FX,{stGoHome,get EDH(){return EDH}});
