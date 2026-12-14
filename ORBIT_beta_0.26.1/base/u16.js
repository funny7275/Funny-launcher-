/* ── 0.16：デザインと動き（第6段階）──
   ・モーションエンジン：速さ・弾み・慣性・移動距離・出始めの透明度・ぼかし・影・反応の強さ・粒子・広がり方 を1か所で持ち、
     ページ・フォルダ・一覧（もとのバネ）／板・一覧・ポップアップ・メニュー（触った所から広がる）／押した時の沈み に使う
   ・Android の「アニメーション速度」の倍率に合わせる（0 なら動きを止める）
   ・モーションエディター：見本を触りながら調整
   ・壁紙の色：壁紙（自分の画像・端末の壁紙・世界）から色を取り、さし色を合わせる。色は滑らかに変わる */
const MO0={pre:'supple',spd:100,bounce:25,inertia:50,dist:100,op:0,blur:0,shadow:50,press:50,fx:1,from:'touch'};
if(!S.mo){S.mo=JSON.parse(JSON.stringify(MO0));const k=S.feel&&S.feel.k||100,c=S.feel&&S.feel.c||100;S.mo.spd=Math.round(clamp(100*Math.sqrt(100/k),50,200)/5)*5;S.mo.bounce=Math.round(clamp((118-c)/.8,0,100)/5)*5;S.mo.press=50;if(S.mo.spd!==100||S.mo.bounce!==25)S.mo.pre=''}else S.mo=Object.assign({},MO0,S.mo);DEFS.mo=JSON.parse(JSON.stringify(MO0));
{const D0={dyn:'off',acc:'#7fb4ff',dynL:68,dynGlass:0};Object.keys(D0).forEach(k=>{DEFS[k]=D0[k];if(S[k]==null)S[k]=D0[k]})}
const MOP={supple:['しなやか',{spd:100,bounce:25,dist:100,op:0,blur:0}],snappy:['きびきび',{spd:72,bounce:8,dist:70,op:0,blur:0}],floaty:['ふわり',{spd:140,bounce:20,dist:130,op:0,blur:6}],bouncy:['よく弾む',{spd:110,bounce:80,dist:110,op:0,blur:0}],calm:['静か',{spd:90,bounce:0,dist:40,op:.3,blur:0}]};
let ASC=1,LPX=W/2,LPY=H/2;document.addEventListener('pointerdown',e=>{LPX=e.clientX;LPY=e.clientY},true);
const MO={get m(){return S.mo||MO0},d(ms){return RM?0:Math.round(ms*(this.m.spd/100))}/* 0.27：Android の倍率は .animate() の入口（u33）で掛ける */,e(){return spEase()[0]},
  /* 触った所（または指定の点）から広がって出る */
  in(el,o){if(!el||RM)return null;const m=this.m,r=el.getBoundingClientRect(),c=o&&o.at||(m.from==='touch'?{x:LPX,y:LPY}:{x:r.left+r.width/2,y:r.top+r.height/2}),ox=clamp(c.x-r.left,0,r.width),oy=clamp(c.y-r.top,0,r.height),s=o&&o.scale!=null?o.scale:Math.max(.55,1-.35*m.dist/100),dy=o&&o.dy!=null?o.dy*m.dist/100:0;
    el.style.transformOrigin=ox+'px '+oy+'px';const f=[{transform:'translateY('+dy+'px) scale('+s+')',opacity:m.op,filter:m.blur?'blur('+m.blur+'px)':'none'},{transform:'none',opacity:1,filter:'none'}];return el.animate(f,{duration:this.d(o&&o.ms||320),easing:this.e()})}};
/* もとのバネ（ページ・フォルダ・一覧）に速さと弾みを写す */
function moApply(){const m=S.mo,d=document.documentElement.style;S.feel.k=Math.round(clamp(100*Math.pow(100/m.spd,2),25,400));S.feel.c=Math.round(clamp(118-.8*m.bounce,30,160));d.setProperty('--mo-sh',(m.shadow/100*.7).toFixed(2));d.setProperty('--mo-press',(1-.06*m.press/100).toFixed(3));d.setProperty('--mo-k',(m.spd/100*ASC).toFixed(2));applyFeel()}
{const a0=Element.prototype.animate;if(IS_APK&&NV.animScale){try{ASC=+NV.animScale();if(ASC===0)document.documentElement.classList.add('rm')}catch(_){}}}
/* 粒子（世界を触った時の光） */
{const t0=FXE.tap;FXE.tap=function(x,y){if(S.mo&&S.mo.fx===0)return false;return t0.call(FXE,x,y)}}
/* 慣性：払った勢いの効き方 */
{const g0=goPage;goPage=function(i,vel){return g0(i,vel!=null?vel*(.4+S.mo.inertia/83):vel)}}
{const d0=drawer;drawer=function(o,vel){return d0(o,vel!=null?vel*(.4+S.mo.inertia/83):vel)}}
/* 板（下から出る物）・メニュー・自動切り替えの札：触った所から */
new MutationObserver(L=>{L.forEach(r=>r.addedNodes.forEach(n=>{if(n.nodeType!==1)return;if(n.classList.contains('lsh')){const b=n.firstElementChild;if(b){b.style.animation='none';MO.in(b,{at:{x:LPX,y:H},scale:.96,dy:60,ms:340})}}else if(n.classList&&n.classList.contains('autry'))MO.in(n,{dy:20,scale:.9})}))}).observe($('#app'),{childList:true});
{const m0=menu;menu=function(a,items){const r=m0(a,items),M=$('#menu');if(M&&M.style.display!=='none'&&a&&a.getBoundingClientRect){const q=a.getBoundingClientRect();MO.in(M,{at:{x:q.left+q.width/2,y:q.top+q.height/2},scale:.6,ms:260})}return r}}
/* ========== モーションエディター ========== */
function moEdit(){let o=$('#moed');if(o)o.remove();const keep=JSON.parse(JSON.stringify(S.mo)),hap0=S.hap;o=el('<div id="moed" class="lsh"><div class="lsb"><h3>モーションエディター</h3><div class="most" aria-label="見本（押すと、そこから広がる）"><div class="mo-row">'+[0,1,2,3].map(i=>'<i></i>').join('')+'</div><div class="mo-ic"></div><div class="mo-slot"></div><p>押した所から板が広がります</p></div><div class="moc"></div><button class="pl" data-ok>決める</button><button class="pl q" data-reset>初期に戻す</button><button class="pl q" data-x>やめる</button></div></div>');$('#app').appendChild(o);
  const sl=(k,l,a,b,st,u,d)=>'<label class="lf">'+l+' <i>'+S.mo[k]+(u||'')+'</i><input type="range" min="'+a+'" max="'+b+'" step="'+st+'" value="'+S.mo[k]+'" data-mk="'+k+'">'+(d?'<small class="lfd">'+d+'</small>':'')+'</label>';
  const draw=()=>{const m=S.mo;$('.moc',o).innerHTML='<div class="seg wr">'+Object.keys(MOP).map(k=>'<button data-pre="'+k+'"'+(m.pre===k?' class="on"':'')+'>'+MOP[k][0]+'</button>').join('')+'</div>'+
    sl('spd','速さ（大きいほどゆっくり）',50,200,5,'%')+sl('bounce','弾み',0,100,5,'','0 で弾まない。ページ・フォルダ・一覧もこのバネで動きます')+sl('inertia','慣性',0,100,5,'','払った勢いがどれだけ残るか')+sl('dist','移動距離',0,200,10,'%','板やメニューが出る時に動く量')+sl('op','出始めの透明度',0,.8,.1,'','0 で透明から')+sl('blur','ぼかし',0,12,1,'px','出る時にぼけから合う。重い時は 0 に')+sl('shadow','影',0,100,5,'%')+sl('press','押した時の沈み',0,100,5,'%')+
    '<div class="lf">触った時の手ごたえ（振動）<div class="seg">'+[[0,'なし'],[1,'弱'],[2,'中'],[3,'強']].map(([v,n])=>'<button data-hap="'+v+'"'+((S.hap==null?2:S.hap)===v?' class="on"':'')+'>'+n+'</button>').join('')+'</div></div>'+
    '<div class="lf">広がり方<div class="seg"><button data-from="touch"'+(m.from==='touch'?' class="on"':'')+'>触った所から</button><button data-from="center"'+(m.from!=='touch'?' class="on"':'')+'>真ん中から</button></div></div><label class="lf ck"><input type="checkbox" data-fx'+(m.fx?' checked':'')+'> 粒子（世界を触った時の光）</label><p class="pd">Android の「アニメーション速度」：'+(ASC===1?'標準':ASC===0?'オフ（動きを止めています）':'×'+ASC)+'。この倍率にも合わせます。</p>'};
  let T=0;const play=at=>{const st=$('.most',o);if(!st)return;const rows=[...st.querySelectorAll('.mo-row i')];rows.forEach((n,i)=>!RM&&n.animate([{transform:'translateX('+(-30*S.mo.dist/100)+'px)',opacity:S.mo.op},{transform:'none',opacity:1}],{duration:MO.d(300),delay:i*50,easing:MO.e(),fill:'backwards'}));const ic=$('.mo-ic',st),sl2=$('.mo-slot',st);if(!RM)ic.animate([{transform:'translate(0,0)'},{transform:'translate('+(sl2.offsetLeft-ic.offsetLeft)+'px,'+(sl2.offsetTop-ic.offsetTop)+'px)'}],{duration:MO.d(420),easing:MO.e(),fill:'forwards'});
    let c=$('.mo-card',st);if(c)c.remove();c=el('<div class="mo-card">板</div>');st.appendChild(c);MO.in(c,{at:at||{x:st.getBoundingClientRect().left+40,y:st.getBoundingClientRect().top+40},ms:360})};
  const upd=()=>{moApply();clearTimeout(T);T=setTimeout(()=>play(),180)};draw();setTimeout(()=>play(),350);
  o.addEventListener('input',e=>{const k=e.target.dataset.mk;if(!k)return;S.mo[k]=+e.target.value;S.mo.pre='';e.target.parentNode.querySelector('i').textContent=S.mo[k]+({spd:'%',dist:'%',shadow:'%',press:'%',blur:'px'}[k]||'');upd();o.querySelectorAll('[data-pre]').forEach(b=>b.classList.remove('on'))});
  o.addEventListener('change',e=>{if(e.target.dataset.fx!=null){S.mo.fx=e.target.checked?1:0}});
  o.addEventListener('pointerdown',e=>{const st=e.target.closest('.most');if(st)play({x:e.clientX,y:e.clientY})});
  o.addEventListener('click',e=>{const t=e.target,b=t.closest('button');if(t===o||t.closest('[data-x]')){S.mo=keep;S.hap=hap0;moApply();o.remove();return}if(!b)return;const d=b.dataset;
    if(d.pre){Object.assign(S.mo,MOP[d.pre][1],{pre:d.pre});draw();upd()}else if(d.hap!=null){S.hap=+d.hap;vib(14);draw()}else if(d.from){S.mo.from=d.from;draw();upd()}else if(d.reset!=null){S.mo=JSON.parse(JSON.stringify(MO0));S.hap=2;draw();upd()}else if(d.ok!=null){save();o.remove();toast('動きを決めました')}})}
/* ========== 壁紙の色 ========== */
const hex2hsl=h=>{const n=parseInt(h.slice(1),16),r=(n>>16&255)/255,g=(n>>8&255)/255,b=(n&255)/255,mx=Math.max(r,g,b),mn=Math.min(r,g,b),l=(mx+mn)/2;let s=0,hh=0;if(mx!==mn){const d=mx-mn;s=l>.5?d/(2-mx-mn):d/(mx+mn);hh=mx===r?(g-b)/d+(g<b?6:0):mx===g?(b-r)/d+2:(r-g)/d+4;hh*=60}return[hh,s*100,l*100]};
const hsl2hex=(h,s,l)=>{s/=100;l/=100;const k=n=>(n+h/30)%12,a=s*Math.min(l,1-l),f=n=>l-a*Math.max(-1,Math.min(k(n)-3,Math.min(9-k(n),1)));return '#'+[f(0),f(8),f(4)].map(x=>Math.round(x*255).toString(16).padStart(2,'0')).join('')};
/* 文字が読める明るさに整える */
const tune=hx=>{const[h,s]=hex2hsl(hx);return hsl2hex(h,Math.max(45,Math.min(90,s)),S.dynL||68)};
let DPAL=[],DSRC='';
function palFromImg(url){return new Promise(res=>{const im=new Image();im.crossOrigin='anonymous';im.onload=()=>{try{const c=document.createElement('canvas');c.width=c.height=40;const x=c.getContext('2d');x.drawImage(im,0,0,40,40);const d=x.getImageData(0,0,40,40).data,B={};for(let i=0;i<d.length;i+=4){const hx='#'+[d[i],d[i+1],d[i+2]].map(v=>v.toString(16).padStart(2,'0')).join(''),[h,s,l]=hex2hsl(hx);if(l<12||l>92)continue;const k=Math.round(h/20)%18;const w=(s/100)*(1-Math.abs(l-55)/55);B[k]=B[k]||{w:0,h:0,s:0,n:0};B[k].w+=w;B[k].h+=h;B[k].s+=s;B[k].n++}
      res(Object.values(B).sort((a,b)=>b.w-a.w).slice(0,5).map(b=>hsl2hex(b.h/b.n,b.s/b.n,60)))}catch(_){res([])}};im.onerror=()=>res([]);im.src=url})}
async function dynPal(){if(WPON){const n=[...$('#wp').querySelectorAll('*')].find(x=>/url\(/.test(getComputedStyle(x).backgroundImage)),m=n&&/url\("?(.*?)"?\)/.exec(getComputedStyle(n).backgroundImage);DSRC='壁紙の画像';if(m)return palFromImg(m[1])}
  if(S.wall&&IS_APK&&NV.wallColors){DSRC='端末の壁紙';const l=NJ('wallColors');if(Array.isArray(l)&&l.length)return l}
  DSRC='世界';const h=S.feel.hue||214;return [hsl2hex(h,70,62),hsl2hex((h+30)%360,65,62),hsl2hex((h+180)%360,60,62)]}
let DYT=0;
function dynApply(now){clearTimeout(DYT);DYT=setTimeout(async()=>{const r=document.documentElement.style;if(S.dyn==='off'){r.removeProperty('--ac');r.removeProperty('--ac-ink');if(S.dynGlass)applyFeel();return}
  let ac=S.acc||'#7fb4ff';if(S.dyn==='wall'){DPAL=await dynPal();if(DPAL.length)ac=tune(DPAL[0])}else ac=tune(ac);r.setProperty('--ac',ac);const[,,l]=hex2hsl(ac);r.setProperty('--ac-ink',l>55?'#111':'#fff');if(S.dynGlass){const[h]=hex2hsl(ac);r.setProperty('--hue',Math.round(h))}},now?0:250)}
{const f0=applyFeel;applyFeel=function(){f0();if(S.dyn&&S.dyn!=='off')dynApply()}}
{const g0=goPage;goPage=function(i,v){const r=g0(i,v);if(S.dyn==='wall'&&S.pwp&&Object.keys(S.pwp).length)setTimeout(()=>dynApply(),450);return r}}
function dynEdit(){let o=$('#ladd');if(o)o.remove();o=el('<div id="ladd" class="lsh"><div class="lsb"><h3>色</h3><div class="dynb"></div><button class="pl q" data-x>とじる</button></div></div>');$('#app').appendChild(o);
  const draw=async()=>{const P=S.dyn==='wall'?await dynPal():DPAL,cur=getComputedStyle(document.documentElement).getPropertyValue('--ac').trim();$('.dynb',o).innerHTML='<div class="seg"><button data-dyn="wall"'+(S.dyn==='wall'?' class="on"':'')+'>壁紙から</button><button data-dyn="pick"'+(S.dyn==='pick'?' class="on"':'')+'>自分で選ぶ</button><button data-dyn="off"'+(S.dyn==='off'?' class="on"':'')+'>手ざわりの色</button></div>'+
    '<div class="dyns"><span class="dynnow" style="background:'+cur+'"></span><div><b>さし色</b><small>'+(S.dyn==='wall'?DSRC+'から':S.dyn==='pick'?'選んだ色':'初期の色')+'</small></div></div>'+
    (S.dyn==='wall'?'<p class="pd">'+DSRC+'から取った色（押すとその色に固定）</p><div class="cvsw">'+P.map(c=>'<button data-pk="'+c+'" style="background:'+tune(c)+'"></button>').join('')+'</div>':'')+
    (S.dyn==='pick'?'<div class="cvsw">'+['#7fb4ff','#8affc1','#ffd166','#ff8fab','#c9a7ff','#5ee0e6','#ffa45c','#b6e35a'].map(c=>'<button data-pk="'+c+'" style="background:'+c+'"'+(S.acc===c?' class="on"':'')+'></button>').join('')+'<label class="cvpick">他の色<input type="color" value="'+(S.acc||'#7fb4ff')+'" data-pc></label></div>':'')+
    (S.dyn!=='off'?'<label class="lf">明るさ（読みやすさ） <i>'+S.dynL+'</i><input type="range" min="55" max="80" value="'+S.dynL+'" data-dl></label><label class="lf ck"><input type="checkbox" data-dg'+(S.dynGlass?' checked':'')+'> ガラスの色合いも合わせる</label>':'')+'<p class="pd">色は少しずつ変わります。ページごとの壁紙では、ページを変えると合わせ直します。</p>'};draw();
  o.addEventListener('input',e=>{if(e.target.dataset.dl!=null){S.dynL=+e.target.value;e.target.parentNode.querySelector('i').textContent=S.dynL;save();dynApply(true)}else if(e.target.dataset.pc!=null){S.acc=e.target.value;S.dyn='pick';save();dynApply(true)}});
  o.addEventListener('change',e=>{if(e.target.dataset.dg!=null){S.dynGlass=e.target.checked?1:0;save();if(!S.dynGlass)applyFeel();dynApply(true)}});
  o.addEventListener('click',e=>{const t=e.target;if(t===o||t.closest('[data-x]')){o.remove();return}const b=t.closest('button');if(!b)return;vib(5);if(b.dataset.dyn){S.dyn=b.dataset.dyn;save();dynApply(true);setTimeout(draw,60)}else if(b.dataset.pk){S.acc=b.dataset.pk;S.dyn='pick';save();dynApply(true);setTimeout(draw,60)}})}
/* 入口 */
{const s0=settings;settings=function(){s0();const b=$('#sbox');if(b&&!$('[data-mogo]',b)){const r=el('<div class="grp"><button class="row" data-mogo><span>動き（モーションエディター）<small>'+(MOP[S.mo.pre]?MOP[S.mo.pre][0]:'自分で調整')+'・速さ '+S.mo.spd+'%・弾み '+S.mo.bounce+'</small></span></button><button class="row" data-dygo><span>色（壁紙に合わせる）<small>'+({wall:'壁紙から',pick:'自分で選んだ色',off:'手ざわりの色'}[S.dyn]||'')+'</small></span></button></div>');b.insertBefore(r,b.children[3]||null)}}}
$('#sbox').addEventListener('click',e=>{const m=e.target.closest('[data-mogo],[data-dygo]');if(m){e.stopPropagation();closeSheet();setTimeout(m.dataset.mogo!=null?moEdit:dynEdit,250)}},true);
{const c0=runCmd;runCmd=function(){let c=null;try{c=localStorage.getItem('ob:cmd')}catch(_){}if(c==='mo:edit'||c==='dyn:edit'){try{localStorage.removeItem('ob:cmd')}catch(_){}setTimeout(c==='mo:edit'?moEdit:dynEdit,300);return}return c0()}}
{const b0=ORBIT_N.back;ORBIT_N.back=function(){const m=$('#moed');if(m){m.querySelector('[data-x]').click();return true}return b0.call(ORBIT_N)}}
{const l0=loadState;loadState=function(j){l0(j);if(!S.mo)S.mo=JSON.parse(JSON.stringify(MO0));moApply();dynApply(true)}}
moApply();dynApply(true);
Object.assign(window.FX,{MO,moApply,moEdit,dynEdit,dynApply,dynPal,tune,hex2hsl});Object.defineProperty(window.FX,'ASC',{get:()=>ASC});
