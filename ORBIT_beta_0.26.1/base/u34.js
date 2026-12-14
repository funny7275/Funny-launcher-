/* ── 0.27.1：下から出る板・メニュー・押した時（品質向上 第3段階・第2段階）──
   参考：guanmo-ai/ui-moments（MIT）の interaction.mjs の考え方（割り込める減衰バネ・端のゴム・押す/戻すを分ける）。コードは写さず ORBIT の MS で作った
   ・板（.lsh）：開く／閉じるを1本の進み具合（MS）で動かす。閉じる時も下へ動いて消える（今までは即消え）
     指で下げると 1:1 でついてきて、離した速さか下げた量で閉じる／戻る。上へ引きすぎるとゴムのように少しだけ伸びる
     閉じ始めた板は、すぐに「無い物」として扱う（id と .lsh を外す）ので、同じ id の新しい板とぶつからない
   ・メニュー：出る動きを1つに（今までは2つ重なっていた）。閉じる時も短く消える
   ・押した時：押し込みは速く、戻りはバネ（今までは行きも戻りも同じ弾むカーブ） */
{
const LSHC=el('<style id="u34css">'+
  '.lshx{position:absolute;inset:0;z-index:62;display:flex;align-items:flex-end;pointer-events:none!important}'+
  '.lsh>.lsb{position:relative}.lsh>.lsb::before{content:"";position:absolute;left:50%;top:7px;width:36px;height:4px;margin-left:-18px;border-radius:2px;background:currentColor;opacity:.2;pointer-events:none}'+
  /* 押した時：押し込みは速く（モーションエンジンの速さに比例）、離すと今までのバネで戻る */
  '.it.dn .ic,.da.dn .ic,.it.dn .plate{transition-duration:calc(var(--spd)*.22);transition-timing-function:cubic-bezier(.2,.8,.2,1)}'+
  '</style>');
document.head.appendChild(LSHC);
/* 閉じる途中の板にも、今までの見た目が効くように：.lsh と #id の決まりを写す（.lshx・[data-lid="id"]） */
const lshCopy=(re,to)=>{const out=LSHC.sheet;const walk=L=>{for(const r of L){if(r.cssRules&&!r.selectorText){walk(r.cssRules);continue}
  if(r.selectorText&&re.test(r.selectorText)){try{out.insertRule(r.cssText.replace(r.selectorText,r.selectorText.replace(new RegExp(re.source,'g'),to)),out.cssRules.length)}catch(_){}}}};
  for(const s of document.styleSheets){if(s.ownerNode===LSHC)continue;let L;try{L=s.cssRules}catch(_){continue}walk(L)}};
lshCopy(/\.lsh(?![\w-])/,'.lshx');
const LIDS=new Set();
const lshId=id=>{if(LIDS.has(id))return;LIDS.add(id);lshCopy(new RegExp('#'+id.replace(/[^\w-]/g,'')+'(?![\\w-])'),'[data-lid="'+id+'"]')};
const LCLS=new Set();
const lshCls=c=>{if(LCLS.has(c))return;LCLS.add(c);lshCopy(new RegExp('\\.'+c.replace(/[^\w-]/g,'')+'(?![\\w-])'),'[data-lcls~="'+c+'"]')};
const rmReal=Element.prototype.remove;
var LSHS=new WeakMap();
function lshPaint(s,p){const b=s.b,n=s.n,HH=s.h+40;
  if(p>=1&&!s.g&&p<1.0005){b.style.transform='';b.style.opacity='';n.style.background=s.bg1;return}
  if(p>1){b.style.transformOrigin='50% 100%';b.style.transform='scaleY('+(1+Math.min(.06,(p-1)*HH/Math.max(1,s.h))).toFixed(4)+')'}
  else{b.style.transformOrigin=s.ox+'px 100%';b.style.transform='translate3d(0,'+((1-p)*HH).toFixed(2)+'px,0) scale('+(1-(1-cl01(p))*.03).toFixed(4)+')'}
  b.style.opacity=s.op<1?mlerp(s.op,1,cl01(p*3)).toFixed(3):'';
  n.style.background='rgba('+s.rgb+','+(s.a0*cl01(p)).toFixed(3)+')'}
function lshOpen(n){const b=n.firstElementChild;if(!b||!b.classList.contains('lsb')||LSHS.has(n))return;
  b.getAnimations().forEach(a=>a.cancel());b.style.animation='none';n.style.animation='none';
  const c=(getComputedStyle(n).backgroundColor.match(/[\d.]+/g)||[0,0,0,0]).map(Number);
  const s={n,b,rgb:c.slice(0,3).join(','),a0:c.length>3?c[3]:1,bg1:'',ox:clamp(LPX,0,W),h:b.offsetHeight||300,op:MO.m.op||0,g:null};LSHS.set(n,s);
  n.remove=function(){lshClose(n)};
  lshDrag(s);
  if(RM||ASC===0){s.st=null;return}
  if(RMSYS){n.animate([{opacity:0},{opacity:1}],{duration:160});return}
  s.st=MS({kf:.7,on:p=>lshPaint(s,p),done:t=>{if(t===0&&s.closing)rmReal.call(n);else if(t===1)lshPaint(s,1)}});
  s.st.to(0,{now:true});s.st.to(1,{bounce:false})}
function lshClose(n,vel){const s=LSHS.get(n);if(!s||s.closing||!n.isConnected){rmReal.call(n);return}
  s.closing=true;s.g=null;const id=n.id;if(id){lshId(id);n.dataset.lid=id;n.removeAttribute('id')}
  n.classList.remove('lsh');n.classList.add('lshx');
  /* 板に付いた他の印（例：.w2ask）も外す（$('.w2ask') で「開いている」と見られないように）。見た目は [data-lcls~=…] で続ける */
  const cs=[...n.classList].filter(c=>c!=='lshx'&&c!=='lite');if(cs.length){cs.forEach(c=>{lshCls(c);n.classList.remove(c)});n.dataset.lcls=cs.join(' ')}
  if(!s.st||RM||ASC===0){rmReal.call(n);return}
  s.h=s.b.offsetHeight||s.h;s.st.to(0,{bounce:false,kf:.85,vel:vel});
  setTimeout(()=>{if(n.isConnected)rmReal.call(n)},1500*(ASC||1))}
/* 指で下げて閉じる。見出しの所（上 44px）はいつでも、中身はいちばん上までスクロールしている時に下へ引いた時だけ */
function lshDrag(s){const b=s.b,n=s.n,NO='input,textarea,select,canvas,[contenteditable],[data-nodrag],.nodrag';
  const can=(g,dx,dy)=>Math.abs(dy)>=Math.abs(dx)*1.2&&(g.hd||(dy>0&&b.scrollTop<=0));
  b.addEventListener('pointerdown',e=>{if(s.closing||!s.st||!e.isPrimary||e.button>0||e.target.closest(NO))return;
    s.g={x:e.clientX,y:e.clientY,id:e.pointerId,hd:e.clientY-b.getBoundingClientRect().top<44,on:false,smp:[[e.timeStamp,e.clientY]]};
    /* 指が板の外へ出ても追う（押す前から捕まえると中のボタンが押せなくなるので、window で聞く） */
    addEventListener('pointermove',mv,true);addEventListener('pointerup',end,true);addEventListener('pointercancel',end,true)});
  const off=()=>{removeEventListener('pointermove',mv,true);removeEventListener('pointerup',end,true);removeEventListener('pointercancel',end,true)};
  const mv=e=>{const g=s.g;if(g&&e.pointerId!==g.id)return;if(!g||s.closing){off();return}const dx=e.clientX-g.x,dy=e.clientY-g.y;
    if(!g.on){if(Math.abs(dy)<8&&Math.abs(dx)<8)return;if(!can(g,dx,dy)){s.g=null;off();return}
      g.on=true;g.y0=e.clientY;g.p0=Math.min(1,s.st.v);s.h=b.offsetHeight||s.h;try{b.setPointerCapture(e.pointerId)}catch(_){}}
    const HH=s.h+40;let y=e.clientY-g.y0+(1-g.p0)*HH;if(y<0){const ex=y*.35;y=ex/(1+Math.abs(ex)/20)}
    s.st.to(1-y/HH,{now:true});g.smp.push([e.timeStamp,e.clientY]);while(g.smp.length>2&&e.timeStamp-g.smp[0][0]>90)g.smp.shift()};
  const end=e=>{const g=s.g;if(g&&e.pointerId!==g.id)return;off();s.g=null;if(!g||!g.on||s.closing)return;s.sup=1;setTimeout(()=>{s.sup=0},0);
    const a=g.smp[0],z=g.smp[g.smp.length-1],dt=Math.max(1,z[0]-a[0]),v=e.type==='pointercancel'?0:(z[1]-a[1])/dt,HH=s.h+40,dist=(1-s.st.v)*HH;
    const vp=-v*1000/HH/2.4*(ASC||1);/* 指の速さ（px/ms）→ 進み具合の速さ（MS の時間の進め方に合わせる） */
    if((v>.35&&dist>12)||dist>Math.min(160,s.h*.3)){vib(6);lshClose(n,Math.min(0,vp))}else s.st.to(1,{bounce:false,vel:vp})};
  b.addEventListener('click',e=>{if(s.sup){e.stopPropagation();e.preventDefault();s.sup=0}},true);
  /* 指で触った時：ブラウザのスクロールに取られる前に止める（下へ引いて閉じる時だけ） */
  b.addEventListener('touchmove',e=>{const g=s.g,t=e.touches[0];if(!g||!t||!e.cancelable)return;if(g.on||can(g,t.clientX-g.x,t.clientY-g.y)&&Math.abs(t.clientY-g.y)>=4)e.preventDefault()},{passive:false})}
/* u16 の「出る動き」（MO.in）は、ここで1本の進み具合に置き換える（MutationObserver は作られた順に呼ばれる＝u16 の後） */
new MutationObserver(L=>{L.forEach(r=>r.addedNodes.forEach(n=>{if(n.nodeType===1&&n.classList.contains('lsh'))lshOpen(n)}))}).observe($('#app'),{childList:true});
$$('#app>.lsh').forEach(lshOpen);

/* ========== メニュー ==========
   出る：src（弾むカーブ）と u16（MO.in）の2つが重なっていた → MO.in の1つだけ（触ったアイコンから・0.9 から・モーションエンジンの値）
   閉じる：今までは即消え → 短く薄くなって消える。閉じ始めたら「閉じた」扱い（style.display は 'none' を返す） */
{const M=$('#menu');if(M){let logical=null,out=null;
  Object.defineProperty(M.style,'display',{configurable:true,get(){return logical!=null?logical:this.getPropertyValue('display')},
    set(v){if(v==='none'){if(logical==='none')return;if(this.getPropertyValue('display')==='block'&&!RM&&ASC!==0&&!PREVIEW){logical='none';M.style.pointerEvents='none';M.getAnimations().forEach(a=>a.cancel());
        out=M.animate([{opacity:1,transform:'none'},{opacity:0,transform:'scale(.96)'}],{duration:MO.d(130),easing:'cubic-bezier(.4,0,1,1)'});
        const o=out;o.onfinish=()=>{if(out!==o)return;out=null;logical=null;M.style.setProperty('display','none');M.style.pointerEvents=''};return}}
      if(out){const o=out;out=null;o.onfinish=null;o.cancel();M.style.pointerEvents=''}logical=null;this.setProperty('display',v)}});
  const m0=menu;menu=function(a){const r=m0.apply(this,arguments);if(M.style.display!=='none'){M.getAnimations().forEach(x=>x.cancel());
    if(a&&a.getBoundingClientRect){const q=a.getBoundingClientRect();MO.in(M,{at:{x:q.left+q.width/2,y:q.top+q.height/2},scale:.9,ms:220})}}return r}}}
}
