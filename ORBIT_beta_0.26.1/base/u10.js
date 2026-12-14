/* ── 0.10.3：実機の結果を受けた直し ──
   ・スタック：部品の上で上下に払うと切り替え（アプリ一覧は出さない）
   ・通知の数：アイコンの角に寄せる。形・色・大きさ・場所・ふちを選べる
   ・運ぶ時の印：アイコンと同じ形・速く追う。置いた時の波紋は初期で出さない（選べる） */
{const D0={bdShape:'pill',bdCol:'red',bdSize:100,bdPos:'tr',bdRing:0,dropFx:'settle',slotSty:'icon',stkSwipe:1};Object.keys(D0).forEach(k=>{DEFS[k]=D0[k];if(S[k]==null)S[k]=D0[k]})}
/* ---- 通知の数 ---- */
const BDC={red:['#ff3b30','#fff'],orange:['#ff9500','#fff'],ac:['var(--ac)','#fff'],blue:['#0a84ff','#fff'],green:['#30d158','#06210f'],white:['#fff','#111']};
let BDK='';
function bdApply(){const k=[S.bdShape,S.bdCol,S.bdSize,S.bdPos,S.bdRing].join('|');if(k===BDK)return;BDK=k;const r=document.documentElement,c=BDC[S.bdCol]||BDC.red;r.style.setProperty('--bdc',c[0]);r.style.setProperty('--bdt',c[1]);r.style.setProperty('--bds',String((S.bdSize||100)/100));['pill','sq','dot'].forEach(x=>r.classList.toggle('bd-'+x,(S.bdShape||'pill')===x));r.classList.toggle('bd-tl',S.bdPos==='tl');r.classList.toggle('bd-ring',!!S.bdRing)}
function bdPlace(){document.querySelectorAll('.it>.bd').forEach(b=>{const ic=b.parentElement.querySelector('.ic');if(!ic)return;const t=ic.offsetTop;if(b._t!==t){b._t=t;b.style.setProperty('--ict',t+'px')}})}
{const r0=render;render=function(a,b){r0(a,b);bdApply();bdPlace()}}
/* ---- 運ぶ時の印（アイコンと同じ形） ---- */
let SG=null;
function slotGeo(){if(SG)return SG;const ic=document.querySelector('#pages .it:not(.big):not(.wd):not(.ow) .ic');SG=ic?{t:ic.offsetTop,l:ic.offsetLeft,w:ic.offsetWidth,r:getComputedStyle(ic).borderRadius}:{t:20,l:(G.cw-56)/2,w:56,r:'28%'};return SG}
slotShow=function(D){const m=D&&/^c(\d+):(\d+)$/.exec(D.tk||'');if(S.slotSty==='none'||!m||!D.M){SLOT.classList.remove('on');return}const p=+m[1],it=D.it,w=it.w||1,h=it.h||1;let i=+m[2];const pg=D.M.pages[p]||[],at=pg.indexOf(it);if(at>=0)i=at;const c=cellXY(p,i);
  if(w>1||h>1||it.t==='w'||it.t==='o'){SLOT.style.transform='translate3d('+(c.x-p*W+6)+'px,'+(c.y+4)+'px,0)';SLOT.style.width=(G.cw*w-12)+'px';SLOT.style.height=(G.ch*h-8)+'px';SLOT.style.borderRadius='22px'}
  else{const g=slotGeo();SLOT.style.transform='translate3d('+(c.x-p*W+g.l)+'px,'+(c.y+g.t)+'px,0)';SLOT.style.width=SLOT.style.height=g.w+'px';SLOT.style.borderRadius=g.r}
  SLOT.classList.add('on')};
{const s0=startDrag;startDrag=function(elm,e){SG=null;s0(elm,e)}}
/* ---- 置いた時 ---- */
{const e0=endDrag;endDrag=function(){const D=DRAG;e0();if(!D||D.tk==='rm'||RM)return;const n=ELS.get(uid(D.it));if(!n||!n.isConnected)return;const t=$('.ic',n)||$('.plate',n)||n,dl=Math.round(spEase()[1]*.55);
  if(S.dropFx==='pop')t.animate([{scale:'1'},{scale:'1.12'},{scale:'.96'},{scale:'1'}],{duration:440,easing:'ease-out',delay:dl});
  else if(S.dropFx==='glow')t.animate([{boxShadow:'0 0 0 0 rgba(255,255,255,0)'},{boxShadow:'0 0 0 3px rgba(255,255,255,.8),0 0 20px 4px rgba(255,255,255,.35)'},{boxShadow:'0 0 0 0 rgba(255,255,255,0)'}],{duration:760,easing:'ease-out',delay:dl})}}
/* ---- スタック：上下に払って切り替え ---- */
function stkCan(elm){const it=elm&&elm._it;return !!(S.stkSwipe!==0&&!EDIT&&it&&it.t==='o'&&it.k==='stack'&&(it.ks||[]).length>1)}
const stkKids=elm=>{const pl=elm&&elm.querySelector('.plate');return pl?[...pl.children].filter(c=>!c.classList.contains('sdots')):[]};
function stkMove(elm,dy){const v=Math.max(-56,Math.min(56,dy*.5));stkKids(elm).forEach(c=>{c.style.transition='none';c.style.transform='translateY('+v+'px)';c.style.opacity=String(1-Math.abs(v)/80)})}
function stkEnd(elm,dy){const it=elm._it,K=stkKids(elm);
  if(Math.abs(dy)<34){K.forEach(c=>{c.style.transition='transform .25s cubic-bezier(.2,.9,.2,1),opacity .25s';c.style.transform='';c.style.opacity=''});return}
  vib(8);const n=it.ks.length,dir=dy<0?1:-1;it.i=(((it.i||0)+dir)%n+n)%n;if(!PREVIEW)save();STK=0;render();
  const e2=ELS.get(uid(it));if(e2&&!RM)stkKids(e2).forEach(c=>c.animate([{transform:'translateY('+(dir*34)+'px)',opacity:0},{transform:'none',opacity:1}],{duration:260,easing:'cubic-bezier(.2,.9,.2,1)'}))}
Object.assign(window.FX,{bdApply,stkCan,stkEnd});
