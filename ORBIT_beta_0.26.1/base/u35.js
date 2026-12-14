/* ── 0.28：Liquid Glass（デザインの決まり ds.css と lg.css を動かす所）──
   ・設定：lgOn（Liquid Glass・初期 入）／lgClear（透け具合 0〜100）／lgLight（光 0〜100）／lgRefr（屈折 0 なし・1 弱・2 強）／lgAdapt（壁紙に合わせる）
   ・壁紙に合わせる：壁紙の明るさ（wpLum・明るい背景の印 .lt）を見て、明るい時はガラスを少し濃く・光を控えめに、ドックは暗い色に
     色味はさし色（壁紙から選んだ時は壁紙の色）をほんの少しだけ混ぜる
   ・屈折：背景のぼかしが入っている時だけ（.nb でない時）。ぼかしを切っていると何もしない（重くしない）
   ・触った所につやが寄る：ドック・メニュー・札・フォルダの絵。指を離すと元の位置へ戻る（transform を使わないので軽い） */
{const D0={lgOn:1,lgClear:50,lgLight:60,lgRefr:1,lgAdapt:1};regDef(D0);Object.keys(D0).forEach(k=>{if(S[k]==null)S[k]=D0[k]})}
const LGSVG=(()=>{const n=document.createElementNS('http://www.w3.org/2000/svg','svg');n.setAttribute('width','0');n.setAttribute('height','0');n.setAttribute('aria-hidden','true');n.style.position='absolute';
  /* 縁で強く・まん中では動かない地図（R＝横・G＝縦、128 が動かない） */
  const map="data:image/svg+xml,"+encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' width='100' height='100' preserveAspectRatio='none'><defs><linearGradient id='x'><stop offset='0' stop-color='#f00'/><stop offset='.16' stop-color='#800000'/><stop offset='.84' stop-color='#800000'/><stop offset='1' stop-color='#000'/></linearGradient><linearGradient id='y' x2='0' y2='1'><stop offset='0' stop-color='#0f0'/><stop offset='.2' stop-color='#008000'/><stop offset='.8' stop-color='#008000'/><stop offset='1' stop-color='#000'/></linearGradient></defs><rect width='100' height='100' fill='url(#x)'/><rect width='100' height='100' fill='url(#y)' style='mix-blend-mode:screen'/></svg>");
  n.innerHTML='<filter id="lgR" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB"><feImage href="'+map+'" x="0" y="0" width="100%" height="100%" preserveAspectRatio="none" result="m"/><feDisplacementMap in="SourceGraphic" in2="m" scale="10" xChannelSelector="R" yChannelSelector="G"/></filter>';
  document.body.appendChild(n);return n})();
function lgLum(){let l=null;try{if(typeof wpLum==='function')l=wpLum()}catch(_){}if(l==null)l=$('#app').classList.contains('lt')?.72:.22;return l}
function lgApply(){const a=$('#app'),r=document.documentElement.style,on=S.lgOn!==0;a.classList.toggle('lg',on);if(!on){a.classList.remove('lgr','lgdk');return}
  const lum=S.lgAdapt?lgLum():.22,bright=S.lgAdapt&&lum>.6;
  let c=clamp(S.lgClear,0,100)/100,L=.35+clamp(S.lgLight,0,100)/100*1.25;
  if(bright){c*=.7;L*=.75}
  r.setProperty('--lgC',c.toFixed(3));r.setProperty('--lgL',L.toFixed(3));r.setProperty('--lgL0',L.toFixed(3));r.setProperty('--lgB',Math.round(12+(1-c)*16)+'px');
  /* ガラスの地の色：ほぼ無彩色の濃い灰に、さし色を少しだけ */
  const h=(S.feel&&S.feel.hue)||214,rgb=hsl2rgb(h,.16,bright?.13:.1);r.setProperty('--lgT',rgb.join(','));
  a.classList.toggle('lgdk',bright);a.classList.toggle('lgr',(S.lgRefr|0)>0);
  const dm=LGSVG.querySelector('feDisplacementMap');if(dm)dm.setAttribute('scale',String([0,10,22][S.lgRefr|0]||0))}
function hsl2rgb(h,s,l){const k=n=>(n+h/30)%12,a=s*Math.min(l,1-l),f=n=>l-a*Math.max(-1,Math.min(k(n)-3,Math.min(9-k(n),1)));return [f(0),f(8),f(4)].map(v=>Math.round(v*255))}
{const a0=applyFeel;applyFeel=function(){const r=a0.apply(this,arguments);lgApply();return r}}
/* 触った所につやが寄る */
{const SUR='#menu,.plate,.fo .ic';let lit=null,ltT=0;
  const off=()=>{if(!lit)return;const n=lit;lit=null;clearTimeout(ltT);ltT=setTimeout(()=>{n.classList.remove('lit');n.style.removeProperty('--lx');n.style.removeProperty('--ly')},60)};
  document.addEventListener('pointerdown',e=>{if(!$('#app').classList.contains('lg'))return;let n=e.target.closest&&e.target.closest(SUR);
    if(!n){const d=$('#dockbg');if(d&&e.target.closest&&e.target.closest('.indock')){n=d}}
    if(!n)return;const b=n.getBoundingClientRect();if(!b.width)return;clearTimeout(ltT);if(lit&&lit!==n){lit.classList.remove('lit')}
    n.classList.add('lgt','lit');n.style.setProperty('--lx',Math.round((e.clientX-b.left)/b.width*100)+'%');n.style.setProperty('--ly',Math.round((e.clientY-b.top)/b.height*100-30)+'%');lit=n},{passive:true,capture:true});
  ['pointerup','pointercancel'].forEach(t=>document.addEventListener(t,off,{passive:true,capture:true}))}
lgApply();
