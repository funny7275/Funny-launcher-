/* ── 0.27：動きの共通の土台（品質向上 第3段階・第1段階）──
   ・MS：進み具合（0〜1）をバネで動かす小さな道具。途中で行き先を変えても、今の位置と速さから続く（割り込み・逆再生）
     バネの強さと弾みはページめくりと同じ（FK/FC＝モーションエンジンの速さ・弾み）。Android のアニメーション速度の倍率にも従う
   ・フォルダ：開く・閉じるを1本の進み具合で動かす。開く途中で閉じても跳ばない／閉じる途中で開き直しても瞬間移動しない
     箱は縦横同じ倍率で縮め（中身がつぶれない）、形は clip-path で切り出す。背景のぼかしは動かさず、暗さの層の透明度だけを変える
   ・動きを減らす（端末の設定 prefers-reduced-motion）：移動・拡大をやめ、透明度の短い変化だけ残す（状態は分かる） */
const RMSYS=!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);
if(RMSYS)document.documentElement.classList.add('rms');
/* すべての .animate() を1か所に通す：Android の「アニメーション速度」の倍率（ASC）／端末の「動きを減らす」
   ・倍率：時間と待ちを ASC 倍（0 なら止める）。MO.d は倍率を掛けないようにした（2重に掛けない）
   ・動きを減らす：移動・拡大・ぼかしを外し、透明度だけ残す。透明度も無い動きは止める
   ・本当の時間で進む物（音楽の進み具合など）は {real:true} で除外 */
{const A1=Element.prototype.animate,MV=['transform','translate','scale','rotate','filter','backdropFilter','clipPath','borderRadius'];
  Element.prototype.animate=function(k,o){if(o&&typeof o==='object'&&o.real)return A1.call(this,k,o);
    const asc=typeof ASC==='number'?ASC:1;if(typeof o==='number')o={duration:o};o=Object.assign({},o||{});
    if(asc!==1){if(typeof o.duration==='number')o.duration*=asc;if(o.delay)o.delay*=asc}
    if(RMSYS&&Array.isArray(k)){const has=k.some(f=>f&&f.opacity!=null);k=k.map(f=>{const g={};for(const p in f)if(MV.indexOf(p)<0)g[p]=f[p];return g});if(!has){o.duration=0;o.delay=0}else{o.duration=Math.min(o.duration||0,180);o.delay=0;o.easing='linear'}}
    return A1.call(this,k,o)}}
/* 進み具合のバネ。o.k / o.c はページのバネと同じ式（dt を 2.4 倍で進める所まで同じ） */
function MS(o){const st={v:o.v||0,vel:0,t:o.v||0,raf:0,pt:0,bounce:true};
  const step=ts=>{st.raf=0;const now=ts||performance.now();let dt=st.pt&&now-st.pt<70?Math.min(.02,(now-st.pt)/1000)*2.4:1/60;st.pt=now;
    const asc=typeof ASC==='number'&&ASC>0?ASC:1;dt/=asc;
    const kf=st.kf||o.kf||.55,k=FK()*kf,cc=FC()*Math.sqrt(kf),c=st.bounce?cc:Math.max(cc,2*Math.sqrt(k));
    /* 小さい時間に分けて計算（コマ落ちしても暴れない） */
    let n=Math.max(1,Math.ceil(dt/.008)),h=dt/n;while(n--){const a=k*(st.t-st.v)-c*st.vel;st.vel+=a*h;st.v+=st.vel*h}
    if(Math.abs(st.t-st.v)<(st.t===0?.012:.002)&&Math.abs(st.vel)<.08){st.v=st.t;st.vel=0}
    o.on(st.v,st);if(st.v!==st.t)st.raf=requestAnimationFrame(step);else{st.pt=0;o.done&&o.done(st.t)}};
  st.to=(t,opt)=>{st.t=t;st.bounce=!(opt&&opt.bounce===false);st.kf=opt&&opt.kf||0;if(opt&&opt.vel!=null)st.vel=opt.vel;if(opt&&opt.now){if(st.raf)cancelAnimationFrame(st.raf);st.raf=0;st.pt=0;st.v=t;st.vel=0;o.on(t,st);o.done&&o.done(t);return}if(!st.raf){st.pt=0;st.raf=requestAnimationFrame(step)}};
  /* 指で直接動かす時：バネを止めて、今の位置をそのまま置く */
  st.set=v=>{if(st.raf)cancelAnimationFrame(st.raf);st.raf=0;st.pt=0;st.v=st.t=v;st.vel=0;o.on(v,st)};
  return st}
const mlerp=(a,b,p)=>a+(b-a)*p,cl01=x=>x<0?0:x>1?1:x;
/* ========== フォルダ ==========
   u17 の openFolder/closeFolder は fOpen/fClose を呼ぶだけにした（後の版の包み直し u18・u27 はそのまま効く） */
var FST=null,FGEO=null;
{const f=$('#fold');if(f&&!$('#fscrim'))f.insertBefore(el('<div id="fscrim"></div>'),f.firstChild)}
const fRad=(n,w)=>{if(!n)return w*.28;const v=getComputedStyle(n).borderTopLeftRadius||'';return v.indexOf('%')>0?parseFloat(v)/100*w:parseFloat(v)||w*.28};
/* 箱の形を進み具合 p から描く（transform と clip-path と透明度だけ） */
function fPaint(p){const g=FGEO,bx=$('#fbox'),sc=$('#fscrim'),fg=$('#fg'),fn=$('#fname');if(!bx)return;
  if(sc)sc.style.opacity=cl01(p).toFixed(3);
  if(!g){bx.style.transform='';bx.style.clipPath='';bx.style.opacity='';return}
  if(g.fade){bx.style.opacity=cl01(p).toFixed(3);bx.style.transform='';bx.style.clipPath='';if(fg)fg.style.opacity='';if(fn)fn.style.opacity='';return}
  /* 見える所（clip）は上寄り＝名前と並びの所から広がる。見える所の真ん中がアイコンの真ん中から箱の真ん中へまっすぐ動くよう、ずれの分を足す */
  const q=cl01(p),s=mlerp(g.s0,1,p),vh=mlerp(g.h0,g.h,q),ex=Math.max(0,g.h-vh),it=ex*.1,ib=ex-it,o=(it-ib)/2,dx=g.dx*(1-p),dy=g.dy*(1-p)-o*s;
  bx.style.transform='translate(-50%,-50%) translate('+dx.toFixed(2)+'px,'+dy.toFixed(2)+'px) scale('+s.toFixed(4)+')';
  if(p>=.999)bx.style.clipPath='';else bx.style.clipPath='inset('+it.toFixed(2)+'px 0px '+ib.toFixed(2)+'px 0px round '+mlerp(g.r0,g.r1,q).toFixed(2)+'px)';
  bx.style.opacity=cl01(p/.18).toFixed(3);
  const c=cl01((p-.28)/.5).toFixed(3);if(fg)fg.style.opacity=c;if(fn)fn.style.opacity=c}
/* 箱とアイコンの位置関係を測る（開き始め／閉じ始めの1回だけ） */
function fMeasure(it){const bx=$('#fbox');const t0=bx.style.transform,c0=bx.style.clipPath;bx.style.transform='translate(-50%,-50%)';bx.style.clipPath='';
  const b=bx.getBoundingClientRect(),r=foldIcRect(it)||FFROM;bx.style.transform=t0;bx.style.clipPath=c0;
  if(RM||RMSYS||S.ft.folderAnim===0||!r||!b.width)return{fade:true};
  const n=ELS.get(uid(it)),ic=n&&($('.ic',n)||n),s0=Math.max(.08,r.width/b.width);
  return{s0,dx:r.left+r.width/2-(b.left+b.width/2),dy:r.top+r.height/2-(b.top+b.height/2),h:b.height,h0:Math.min(b.height,r.height/s0),r0:fRad(ic,r.width)/s0,r1:parseFloat(getComputedStyle(bx).borderTopLeftRadius)||30}}
function fState(){if(FST)return FST;FST=MS({kf:.55,on:fPaint,done:t=>{const f=$('#fold');if(t===0&&!FO){f.style.display='none';f.style.pointerEvents='';FGEO=null;fPaint(0)}else if(t===1){const bx=$('#fbox');bx.style.clipPath='';bx.style.transform='';bx.style.opacity='';$('#fg').style.opacity='';$('#fname').style.opacity=''}}});return FST}
function fOpen(it){const bx=$('#fbox'),f=$('#fold'),st=fState();if(FANIM){FANIM.forEach(a=>a.cancel());FANIM=null}bx.getAnimations().forEach(a=>a.cancel());f.getAnimations().forEach(a=>a.cancel());
  const same=FO===null&&FGEO&&FGEO.it===it&&f.style.display==='block'&&st.v>0;/* 閉じる途中で同じフォルダを開き直す */
  FO=it;$('#fname').value=it.name||'フォルダ';drawFolder();f.style.display='block';f.style.pointerEvents='';bx.style.setProperty('--fh',it.hue!=null?it.hue:S.feel.hue);
  if(!same){FFROM=foldIcRect(it);FGEO=fMeasure(it);FGEO.it=it;st.to(0,{now:true});fPaint(0)}
  if(ASC===0){st.to(1,{now:true});return}
  if(FGEO.fade&&(RM||ASC===0)){st.to(1,{now:true});return}
  st.to(1)}
function fClose(){if(!FO)return false;const it=FO;FO=null;menuOff();const bx=$('#fbox'),f=$('#fold'),st=fState();if(FANIM){FANIM.forEach(a=>a.cancel());FANIM=null}bx.getAnimations().forEach(a=>a.cancel());
  f.style.pointerEvents='none';/* 閉じ始めたら後ろを触れる */
  if(RM&&!RMSYS||ASC===0||!FGEO){FGEO=FGEO||{fade:true};st.to(0,{now:true});return true}
  /* アイコンの場所が変わっていたら（ページが動いた等）行き先だけ測り直す。今の進み具合はそのまま */
  if(!FGEO.fade){const r=foldIcRect(it);if(r){const g=fMeasure(it);if(!g.fade){g.it=it;FGEO=g;fPaint(st.v)}}}
  st.to(0,{bounce:false,kf:.85});return true}

/* ========== 完了の知らせ（〜しました）を出さない（本人の判断 2026-12-14） ==========
   ・「〜しました」だけの知らせは出さない。後ろに説明（戻し方・注意）がある時は、説明だけ出す
   ・写した・書き出した・保存した・控えを取った など、画面に変化が出ない物だけ、小さな ✓ を一瞬出す
   ・失敗・できない時の知らせはそのまま */
function quietMsg(t){t=String(t==null?'':t);if(!/ました/.test(t)||/ませんでした|できません|失敗/.test(t))return{show:t};
  const m=/^(.*?ました)\s*[。、]?\s*[（(]?\s*(.*?)\s*[)）]?\s*$/.exec(t);let r=m?m[2].replace(/^[。、\s]+/,''):'';if(r&&/ました$/.test(r)&&r.length<14)r='';
  return r?{show:r}:/写し|書き出し|保存|コピー|控え|ライブラリ/.test(t)?{mark:1}:{none:1}}
{const t0=toast;toast=function(t){const q=quietMsg(t),b=$('#toast');if(!b)return t0(t);b.classList.remove('mk');
  if(q.none)return;if(q.mark){t0('');b.classList.add('mk');b.innerHTML='<svg viewBox="0 0 24 24" aria-label="できました"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';clearTimeout(toast.t);toast.t=setTimeout(()=>{b.style.opacity=0},900);return}
  return t0(q.show)}}

/* ========== 文字の大きさ：ORBIT の大きさ（今まで通り・初期）／端末に合わせる（本人の判断 2026-12-14） ==========
   端末に合わせる時は、Android の「フォントサイズ」の倍率を WebView の文字の大きさにする（字だけが変わり、マス目の大きさは変わらない） */
if(S.txz==null)S.txz='orbit';DEFS.txz='orbit';
function applyTxz(){if(!IS_APK||PREVIEW||!NV||!NV.textZoom)return;let p=100;if(S.txz==='sys'){try{p=Math.round((+NV.fontScale()||1)*100)}catch(_){p=100}}if(applyTxz.p===p)return;applyTxz.p=p;try{NV.textZoom(p)}catch(_){}}
{const a0=applyFeel;applyFeel=function(){a0();applyTxz()}}
applyTxz();

/* ========== 下から出る板（.lsh / .lsb）：第2段階 ==========
   ・出る／閉じる／指で下げる を1本の進み具合（MS）で動かす。出る途中でつかめる・閉じる途中で… は後ろを触れる
   ・閉じる時：どこで .remove() されても、閉じる動きをしてから本当に消す（閉じ始めに .shx を付け、$ / $$ から見えなくするので、戻る・作り直しは今まで通り）
   ・指で下げる：板の中身が一番上までスクロールしている時だけ。速く払う（0.11px/ms 超）か、高さの35%を超えたら閉じる
     閉じる時は、その板の「外を押した時」と同じ処理を呼ぶ（やめる＝元に戻す、などの決まりを守る）。外を押しても閉じない板は元に戻る
   ・作り直し（同じ id の板を消してすぐ作る）は動かさずに入れ替える
   ・触った横位置から広がる（モーションエンジンの「広がり方」）・出始めの透明度・移動距離 はそのまま効く */
const SHR0=Element.prototype.remove;
const shBg=n=>{const m=/rgba?\(([^)]+)\)/.exec(getComputedStyle(n).backgroundColor||'');if(!m)return[0,0,0,0];const a=m[1].split(',').map(x=>+x);return[a[0],a[1],a[2],a.length>3?a[3]:1]};
function shPaint(n,p){const h=n._sh;if(!h)return;const b=h.b,q=cl01(p),m=S.mo||{};
  n.style.backgroundColor='rgba('+h.bg[0]+','+h.bg[1]+','+h.bg[2]+','+(h.bg[3]*q).toFixed(3)+')';
  if(h.fade){b.style.opacity=q.toFixed(3);return}
  const y=(1-p)*h.tr,sc=h.drag||p>=1?1:1-.04*(1-q);
  b.style.transform=p===1&&!h.drag?'':'translate3d(0,'+y.toFixed(2)+'px,0)'+(sc<1?' scale('+sc.toFixed(4)+')':'');
  const op=m.op||0;b.style.opacity=op>0||h.closing?mlerp(h.closing?0:op,1,cl01(p*2.5)).toFixed(3):''}
function shOpen(n){const b=n.querySelector(':scope>.lsb')||n.firstElementChild;if(!b||n._sh)return;n.style.animation='none';b.style.animation='none';
  const id=n.id;let from=0;
  /* 同じ id の板を作り直した → 前の板はすぐ消して、続きの位置から */
  if(id)document.querySelectorAll('.lsh.shx').forEach(o=>{if(o.id===id&&o._sh&&performance.now()-o._sh.t0<60){from=o._sh.st.v;shGone(o)}});
  const h=n._sh={b,bg:shBg(n),t0:0,fade:RMSYS,closing:false,drag:false};
  if(RM||ASC===0){h.st=MS({on:()=>{}});h.st.v=1;return}
  const r=b.getBoundingClientRect(),m=S.mo||{};h.tr=Math.max(80,r.height*Math.min(1,Math.max(.25,(m.dist==null?100:m.dist)/100)));
  b.style.transformOrigin=(m.from==='touch'?clamp(LPX-r.left,0,r.width):r.width/2)+'px 100%';
  h.st=MS({kf:.6,on:p=>shPaint(n,p),done:t=>{if(t===0&&h.closing)shGone(n);else if(t===1){b.style.transform='';b.style.opacity=''}}});
  shDrag(n);if(from>=.98){h.st.set(1);return}
  h.st.set(from);h.st.to(1,{bounce:false})}
var SHX=0;/* 閉じる動きの途中の板の数（$ が見る） */
function shGone(n){if(n._sh&&n._sh.closing&&!n._sh.gone){n._sh.gone=true;SHX=Math.max(0,SHX-1);if(n._sh.st&&n._sh.st.raf)cancelAnimationFrame(n._sh.st.raf)}SHR0.call(n)}
function shClose(n,vel){const h=n._sh;if(!h||h.closing)return;h.closing=true;h.t0=performance.now();n.classList.add('shx');SHX++;/* id とクラスは残す（見た目の決まりが外れない）。$ / $$ からは見えなくなる */
  n.style.pointerEvents='none';if(document.activeElement&&n.contains(document.activeElement))document.activeElement.blur();
  if(RM||ASC===0||!h.st||!h.st.to){shGone(n);return}
  h.st.to(0,{bounce:false,kf:.9,vel:vel})}
Element.prototype.remove=function(){const h=this._sh;if(h&&!h.gone&&this.isConnected&&this.classList&&this.classList.contains('lsh')){if(!h.closing)shClose(this);return}/* 閉じる途中にもう一度消されても、動きはそのまま */return SHR0.call(this)};
/* 指で下げて閉じる（touch で受ける：スクロールに取られないよう、動き始めで止める） */
function shDrag(n){const h=n._sh,b=h.b;if(!b||h.fade)return;let y0=0,x0=0,on=false,ys=0,smp=[],t0=0;
  const blocked=t=>t.closest&&t.closest('input[type=range],textarea,[data-nodrag],.noswipe,canvas');
  b.addEventListener('touchstart',e=>{if(e.touches.length!==1||h.closing||blocked(e.target)){y0=null;return}const t=e.touches[0];y0=t.clientY;x0=t.clientX;on=false;smp=[[performance.now(),y0]];t0=b.scrollTop},{passive:true});
  b.addEventListener('touchmove',e=>{if(y0==null||h.closing)return;const t=e.touches[0],dy=t.clientY-y0,dx=t.clientX-x0,now=performance.now();smp.push([now,t.clientY]);if(smp.length>12)smp.shift();
    if(!on){if(dy>8&&Math.abs(dy)>Math.abs(dx)*1.2&&b.scrollTop<=0&&t0<=0){on=true;h.drag=true;ys=t.clientY;h.st.set(h.st.v)}else return}
    e.preventDefault();let d=t.clientY-ys;if(d<0)d=-Math.pow(-d,.7);/* 上へは抵抗 */h.st.set(1-d/h.tr)},{passive:false});
  const end=()=>{if(y0==null)return;y0=null;if(!on)return;on=false;h.drag=false;const now=performance.now(),w=smp.filter(x=>now-x[0]<=100),a=w[0],z=w[w.length-1],v=w.length>1&&z[0]>a[0]?(z[1]-a[1])/(z[0]-a[0]):0;/* 離す前 0.1 秒の速さ px/ms、下向きが正。止めてから離すと 0 */
    const pv=-v*1000/h.tr/2.4;/* 進み具合の速さ（MS の単位） */
    if(v>.11||h.st.v<.65){n.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true}));if(!h.closing){h.st.to(1,{vel:pv})}else h.st.to(0,{bounce:false,kf:.9,vel:Math.min(pv,0)})}
    else h.st.to(1,{vel:pv})};
  b.addEventListener('touchend',end);b.addEventListener('touchcancel',end)}
/* ========== メニュー（長押しなど）：出る動きは1つ（u16 の触った所から）、閉じる時は写しを薄くしてから消す ========== */
function menuGhost(){const M=$('#menu');if(!M||M.style.display!=='block'||RM||ASC===0)return;const g=M.cloneNode(true);g.classList.add('mghost');/* id は残す（見た目は #menu の決まり）。本物より後ろに置くので $('#menu') は本物を返す */
  g.style.pointerEvents='none';M.parentNode.insertBefore(g,M.nextSibling);M.getAnimations().forEach(a=>a.cancel());
  const a=g.animate([{opacity:1,transform:'none'},{opacity:0,transform:'scale(.96)'}],{duration:MO.d(140),easing:'cubic-bezier(.23,1,.32,1)'});a.onfinish=a.oncancel=()=>SHR0.call(g)}
