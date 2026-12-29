/* ═══ 0.29：CX の見た目と触り心地（ホームと Studio で同じ部品）═══
   ・板（CX.sheet）：3段（のぞく・半分・全部）で止まる。指に付いてきて、離した速さで止まる段が決まる。下へ払うと閉じる
   ・中身が変わる時は、板の高さが新しい中身へ伸び縮みし、中身は入れ替わる（閉じて開き直さない）
   ・輪（CX.ring）：選んだ物を囲む光の輪。次の物を選ぶと、閉じずにそのまま形を変えて移る
   ・部品：つまみ／すべる印の区切り（印が液体のように伸びて移る）／すべらせる（指で相対的に動かす・端で伸びる・初期値の所で小さく震える）
   ・バネは1つ（CX.spr）。ホームではモーションエンジンの硬さと Android の速度倍率に従い、「動きを減らす」ではすぐ終わる */
(()=>{const C=CX,{T,TO,GRP,IT,svg,esc,v}=C;const H=()=>C.H;
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const rm=()=>!!(H()&&H().rm&&H().rm());
/* ── バネ（値1つ）。stiff/damp は host.springK で好みに。途中で行き先を変えても速さを引き継ぐ ── */
function spr(on,o){o=o||{};const s={v:o.v||0,vel:0,t:o.v||0,raf:0,pt:0};
 const step=ts=>{s.raf=0;const now=ts||performance.now();let dt=s.pt&&now-s.pt<80?(now-s.pt)/1000:1/60;s.pt=now;const sc=H()&&H().asc?H().asc():1;dt=Math.min(.05,dt/(sc>0?sc:1));
  const kk=s.k||o.k||(H()&&H().springK?H().springK():[320,30]),k=kk[0],c=kk[1];let n=Math.max(1,Math.ceil(dt/.006)),h=dt/n;while(n--){const a=k*(s.t-s.v)-c*s.vel;s.vel+=a*h;s.v+=s.vel*h}
  if(Math.abs(s.t-s.v)<(o.eps||.002)*(o.scale||1)&&Math.abs(s.vel)<.05*(o.scale||1)){s.v=s.t;s.vel=0}on(s.v,s);if(s.v!==s.t)s.raf=requestAnimationFrame(step);else{s.pt=0;o.done&&o.done(s.v)}};
 s.to=(t,op)=>{op=op||{};s.t=t;s.k=op.k||null;if(op.vel!=null)s.vel=op.vel;if(op.now||rm()){if(s.raf)cancelAnimationFrame(s.raf);s.raf=0;s.pt=0;s.v=t;s.vel=0;on(t,s);o.done&&o.done(t);return s}if(!s.raf){s.pt=0;s.raf=requestAnimationFrame(step)}return s};
 s.stop=()=>{if(s.raf)cancelAnimationFrame(s.raf);s.raf=0;s.pt=0;s.t=s.v;s.vel=0};return s}
const lerp=(a,b,p)=>a+(b-a)*p,cl=(x,a,b)=>x<a?a:x>b?b:x;
/* ═══ 部品の HTML ═══ */
const val=k=>v(k);
const optsOf=it=>typeof it.o==='function'?it.o():it.o;
const dOf=it=>typeof it.d==='function'?it.d():it.d;
const pct=(it,x)=>cl((x-it.min)/(it.max-it.min),0,1);
const ID=it=>it.tid+':'+it.i;
function sw(it,cls){const on=!!val(it.k),d=dOf(it);return '<button class="cx-row cx-sw'+(cls||'')+'" data-sw="'+it.k+'" data-it="'+ID(it)+'" role="switch" aria-checked="'+on+'"><span class="cx-tx"><b>'+esc(it.l)+'</b>'+(d?'<small>'+esc(d)+'</small>':'')+'</span><i class="cx-tg'+(on?' on':'')+'"><b></b></i></button>'}
function seg(it,big){const o=optsOf(it)||[],cur=val(it.k),mn=it.min?it.min():-1e9,d=dOf(it),many=o.length>4||o.some(x=>String(x[1]).length>6);
 const bt=o.map(([x,t])=>{const on=String(cur)===String(x);return '<button role="radio" aria-checked="'+on+'" data-seg="'+it.k+'" data-it="'+ID(it)+'" data-v="'+esc(JSON.stringify(x))+'" class="'+(on?'on':'')+'"'+(typeof x==='number'&&x<mn?' disabled':'')+'>'+esc(t)+'</button>'}).join('');
 return '<div class="cx-ctl'+(big?' big':'')+'" data-k="'+it.k+'"><div class="cx-lb"><b>'+esc(it.l)+'</b>'+(d?'<small>'+esc(d)+'</small>':'')+'</div>'+(many?'<div class="cx-chips" role="radiogroup">'+bt+'</div>':'<div class="cx-seg" role="radiogroup" style="--n:'+o.length+'"><i class="cx-lens"></i>'+bt+'</div>')+'</div>'}
function rng(it,big){const x=val(it.k),p=it.t==='hue'?x/359:pct(it,x),d=dOf(it),df=C.H.def(it.k),dp=df==null?-1:(it.t==='hue'?df/359:pct(it,df)),mn=it.t==='hue'?0:it.min,mx=it.t==='hue'?359:it.max;
 return '<div class="cx-ctl'+(big?' big':'')+'" data-k="'+it.k+'"><div class="cx-lb"><b>'+esc(it.l)+'</b>'+(d?'<small>'+esc(d)+'</small>':'')+'</div><div class="cx-sl'+(it.t==='hue'?' hue':'')+'" data-rng="'+it.k+'" data-it="'+ID(it)+'" role="slider" tabindex="0" aria-label="'+esc(it.l)+'" aria-valuemin="'+mn+'" aria-valuemax="'+mx+'" aria-valuenow="'+x+'" style="--p:'+p.toFixed(4)+(it.t==='hue'?';--hc:hsl('+x+' 82% 70%)':'')+'"><i class="cx-slf"></i>'+(dp>=0?'<i class="cx-sld" style="left:calc('+(dp*100).toFixed(2)+'% - 1px)"></i>':'')+'<output class="cx-slv">'+esc(it.t==='hue'?x:C.fmt(it,x))+'</output></div></div>'}
function act(it){const d=dOf(it),dis=it.dis&&it.dis(),vv=it.v?it.v():(it.a||'');return '<button class="cx-row cx-act'+(it.dng?' dng':'')+'" data-act="'+ID(it)+'"'+(dis?' disabled':'')+'><span class="cx-tx"><b>'+esc(it.l)+'</b>'+(d?'<small>'+esc(d)+'</small>':'')+'</span>'+(vv?'<span class="cx-vl">'+esc(vv)+'</span>':'')+svg('go','cx-chev')+'</button>'}
function item(it,big){if(!C.shown(it))return '';if(it.t==='col')return col(it);if(it.t==='sw')return sw(it);if(it.t==='seg')return seg(it,big);if(it.t==='rng'||it.t==='hue')return rng(it,big);if(it.t==='act')return act(it);if(it.t==='note')return '<p class="cx-note">'+it.h+'</p>';if(it.t==='x')return '<div class="cx-x" data-x="'+it.x+'">'+(X[it.x]?X[it.x](it):'')+'</div>';return ''}
/* 0.30：好きな色。見本・面（横＝あざやかさ、縦＝明るさ）・色あいの帯・番号 */
const hexOk=x=>{x=String(x||'').trim().replace(/^#?/,'#');if(/^#[0-9a-f]{3}$/i.test(x))x='#'+[...x.slice(1)].map(c=>c+c).join('');return /^#[0-9a-f]{6}$/i.test(x)?x.toLowerCase():null};
const toHsv=x=>{const n=parseInt(x.slice(1),16),r=(n>>16)/255,g=(n>>8&255)/255,b=(n&255)/255,mx=Math.max(r,g,b),d=mx-Math.min(r,g,b);let h=0;if(d)h=mx===r?((g-b)/d+6)%6:mx===g?(b-r)/d+2:(r-g)/d+4;return[Math.round(h*60),mx?d/mx:0,mx]};
const toHex=(h,s,b)=>{const f=n=>{const k=(n+h/60)%6;return Math.round(255*(b-b*s*Math.max(0,Math.min(k,4-k,1)))).toString(16).padStart(2,'0')};return '#'+f(5)+f(3)+f(1)};
const SWA=['#ffffff','#e9e4d8','#ffd166','#ff9f5a','#ff6b6b','#ff7eb6','#c79bff','#8ea2ff','#6cc4ff','#5fe0c6','#8ee06a','#17191f'];
function col(it){const x=hexOk(val(it.k))||'#ffffff',[h,s,b]=toHsv(x);return '<div class="cx-ctl cx-colw" data-k="'+it.k+'" data-nodrag style="--h:'+h+';--s:'+s+';--b:'+b+';--c:'+x+'"><div class="cx-lb"><b>'+esc(it.l)+'</b></div><div class="cx-swa">'+SWA.map(c=>'<button data-col="'+c+'" class="'+(c===x?'on':'')+'" style="background:'+c+'" aria-label="'+c+'"></button>').join('')+'</div><div class="cx-pad" data-pad="'+it.k+'" data-it="'+ID(it)+'" data-h="'+h+'" role="slider" tabindex="0" aria-label="あざやかさと明るさ" aria-valuetext="'+x+'"><i></i></div><div class="cx-hs" data-hs="'+it.k+'" role="slider" tabindex="0" aria-label="色あい" aria-valuemin="0" aria-valuemax="359" aria-valuenow="'+h+'"><i></i></div><button class="cx-hex" data-hex="'+it.k+'"><i></i><b>'+x.toUpperCase()+'</b><small>番号で入れる</small></button></div>'}
function colSet(w,it,x,h0){const[h1,s,b]=toHsv(x),pd=$('.cx-pad',w),h=h0!=null?h0:s?h1:+pd.dataset.h;pd.dataset.h=h;w.style.cssText='--h:'+h+';--s:'+s+';--b:'+b+';--c:'+x;pd.setAttribute('aria-valuetext',x);$('.cx-hs',w).setAttribute('aria-valuenow',h);$('.cx-hex b',w).textContent=x.toUpperCase();$$('[data-col]',w).forEach(n=>n.classList.toggle('on',n.dataset.col===x));C.setItem(it,x,{merge:'c:'+it.k})}
let CP=null;const cpMove=e=>{const{w,it,hue,r}=CP,p=cl((e.clientX-r.left)/r.width,0,1),q=cl((e.clientY-r.top)/r.height,0,1),st=getComputedStyle(w);if(hue)colSet(w,it,toHex(Math.round(p*359),Math.max(.02,+st.getPropertyValue('--s')||.7),Math.max(.12,+st.getPropertyValue('--b'))),Math.round(p*359));else colSet(w,it,toHex(+$('.cx-pad',w).dataset.h,p,1-q),+$('.cx-pad',w).dataset.h)};
document.addEventListener('pointerdown',e=>{const s=e.target.closest&&e.target.closest('.cx-pad,.cx-hs');if(!s||e.button>0)return;const w=s.closest('.cx-colw');CP={w,it:itOf($('.cx-pad',w)),hue:s.classList.contains('cx-hs'),r:s.getBoundingClientRect(),id:e.pointerId};try{s.setPointerCapture(e.pointerId)}catch(_){}e.preventDefault();s.classList.add('on');CP.s=s;cpMove(e)});
document.addEventListener('pointermove',e=>{if(CP&&e.pointerId===CP.id)cpMove(e)});
['pointerup','pointercancel'].forEach(t=>document.addEventListener(t,e=>{if(CP&&e.pointerId===CP.id){CP.s.classList.remove('on');CP=null}}));
document.addEventListener('keydown',e=>{const s=e.target.closest&&e.target.closest('.cx-pad,.cx-hs');if(!s||!/^Arrow/.test(e.key))return;e.preventDefault();const w=s.closest('.cx-colw'),st=getComputedStyle(w),pd=$('.cx-pad',w);let h=+pd.dataset.h,S1=+st.getPropertyValue('--s'),B=+st.getPropertyValue('--b');const d=/Right|Up/.test(e.key)?1:-1;if(s.classList.contains('cx-hs'))h=cl(h+d*5,0,359);else if(/Left|Right/.test(e.key))S1=cl(S1+d*.05,0,1);else B=cl(B+d*.05,0,1);colSet(w,itOf(pd),toHex(h,S1,B),h)});
/* 並べる：つまみと「押す」は細い線で区切った一覧に。区切り・すべらせるは間を空けて。箱には入れない */
function pack(list,big){let h='',run='';const fl=()=>{if(run){h+='<div class="cx-list">'+run+'</div>';run=''}};list.forEach(it=>{const s=item(it,big);if(!s)return;if(it.t==='sw'||it.t==='act')run+=s;else{fl();h+=s}});fl();return h}
/* ═══ 対象の中身 ═══ */
function target(tid,o){o=o||{};const t=T[tid];if(!t)return '';const ad=C.CXS().pref.adv||o.adv,quick=(t.quick||[]).map(k=>k==='grid'?t.items.find(it=>it.x==='grid'):t.items.find(it=>it.k===k)).filter(Boolean);
 const rest=t.items.filter(it=>!quick.includes(it)&&!it.adv),adv=t.items.filter(it=>it.adv&&C.shown(it)),ch=C.changedIn(tid),fav=C.favOn(tid);
 let h='<header class="cx-hd" data-tid="'+tid+'"><span class="cx-hgl">'+svg(tid)+'</span><div class="cx-ht"><h2>'+esc(o.title||t.n)+'</h2><small>'+esc(t.sum())+'</small></div><div class="cx-ha">'+
  '<button data-fav="'+tid+'" class="'+(fav?'on':'')+'" aria-label="お気に入り" aria-pressed="'+fav+'">'+svg('star')+'</button>'+(ch?'<button data-reset="'+tid+'" aria-label="この対象を初期値に">'+svg('reset')+'</button>':'')+'<button data-close aria-label="閉じる">'+svg(o.back?'back':'x')+'</button></div></header>';
 h+='<div class="cx-bd">';if(o.inst)h+=o.inst;
 h+='<div class="cx-quick">'+pack(quick,1)+'</div>'+(o.inst&&o.inst.includes('cx-peek')?'':'<i class="cx-peek"></i>');
 h+=pack(rest);
 if(adv.length)h+='<button class="cx-more'+(ad?' on':'')+'" data-more="'+tid+'" aria-expanded="'+!!ad+'"><span>もっと細かく</span><small>'+adv.length+'</small>'+svg('go','cx-chev')+'</button><div class="cx-adv'+(ad?' on':'')+'">'+(ad?pack(adv):'')+'</div>';
 if(t.rel&&t.rel.length)h+='<div class="cx-rel"><small>一緒に変えることが多い</small><div>'+t.rel.map(r=>T[r]?'<button data-tgo="'+r+'">'+svg(r)+esc(T[r].n)+'</button>':'').join('')+'</div></div>';
 if(o.foot)h+=o.foot;
 return h+'</div>'}
/* ═══ はじめの画面（目次）：探す・いまの状態を一文で・最近・お気に入り・対象の目次 ═══ */
function atlas(o){o=o||{};const d=C.CXS(),q=o.q||'';
 let h='<header class="cx-hd cx-hd0"><div class="cx-ht"><h2>'+esc(o.title||'変える')+'</h2><small>'+esc(o.sub||'触った物から、または ここから')+'</small></div><div class="cx-ha">'+(o.close?'<button data-close aria-label="閉じる">'+svg('x')+'</button>':'')+'</div></header><div class="cx-bd">';
 h+='<label class="cx-q">'+svg('search')+'<input data-cxq type="search" autocomplete="off" placeholder="何を変えますか（例：時計の字、ぼかし）" value="'+esc(q)+'" aria-label="設定を探す"></label><div class="cx-res">'+(q.trim()?results(q):'')+'</div><i class="cx-peek"></i>';
 if(q.trim())return h+'</div>';
 h+='<div class="cx-home">';
 const tok=(tid,txt,st)=>'<button data-tgo="'+tid+'"'+(st?' style="'+st+'"':'')+'>'+esc(txt)+'</button>';
 h+='<p class="cx-now">'+tok('layout',v('cols')+'×'+v('rows'))+'のマス目に、時計は'+(v('clock')?tok('clock',C.ckName(),"font-family:'ck-"+esc(v('ckFont'))+"',inherit"):tok('clock','なし'))+'。動きは'+tok('motion',v('ft.anim')?(C.MOPN[v('mo.pre')]||'自分で調整'):'切')+'、背景は'+tok('wall',C.H.S().wp?'自分の画像':C.wname(v('world')))+'</p>';
 const rec=d.rec.map(r=>IT.get(r.k)).filter(Boolean).filter((x,i,a)=>a.indexOf(x)===i).slice(0,4);
 if(rec.length)h+='<h3 class="cx-h">最近変えた</h3><div class="cx-chips cx-recent">'+rec.map(it=>'<button data-tgo="'+it.tid+'" data-hk="'+it.k+'">'+esc(it.l)+'<i>'+esc(C.show(it.k,v(it.k)))+'</i></button>').join('')+'</div>';
 const fav=d.fav.map(f=>T[f]?{tile:f}:IT.get(f)).filter(Boolean);
 if(fav.length){const ft=fav.filter(x=>x.tile),fi=fav.filter(x=>!x.tile);h+='<h3 class="cx-h">お気に入り</h3>'+(ft.length?'<div class="cx-tiles">'+ft.map(x=>tile(x.tile)).join('')+'</div>':'')+pack(fi)}
 GRP.forEach(([g,s],gi)=>{const ids=TO.filter(id=>T[id].g===gi&&!(T[id].hide&&T[id].hide()));if(!ids.length)return;h+='<h3 class="cx-h">'+g+(s?'<small>'+s+'</small>':'')+'</h3><div class="cx-tiles">'+ids.map(tile).join('')+'</div>'});
 h+='<h3 class="cx-h">見た目の一式<small>配置は変えません</small></h3><div class="cx-ps">'+C.PRESETS.map(([k,n,p])=>presetBtn('data-pre="'+k+'"',n,p)).join('')+'</div>';
 return h+'</div></div>'}
/* 目次の絵の色：探しやすいように、対象ごとに決まった色 */
const HUE={wall:150,clock:28,date:12,icon:215,folder:45,widget:265,dock:195,page:330,layout:175,glass:200,motion:285,haptic:8,drawer:215,search:190,gesture:255,pop:320,notif:4,auto:140,backup:205,preset:300,perf:95,privacy:160,system:130,feats:230,play:48,hist:35,about:220,mat:20};
function tile(id){const t=T[id],ch=C.changedIn(id);return '<button class="cx-tile" style="--th:'+(HUE[id]==null?215:HUE[id])+'" data-tgo="'+id+'"><span class="cx-tgl">'+svg(id)+(ch?'<i class="cx-dot" aria-label="初期値から変えています"></i>':'')+'</span><b>'+esc(t.n)+'</b><small>'+esc(t.sum())+'</small></button>'}
function presetBtn(attr,n,p){const w=(C.H.worlds()||[]).find(x=>x[0]===p.world)||(C.H.worlds()||[])[0]||['','',  '#111'],hue=(p.feel||{}).hue==null?214:p.feel.hue,on=C.presetOn(p);
 return '<button class="cx-pt'+(on?' on':'')+'" '+attr+'><span class="cx-sv" style="background:'+w[2]+'"><em style="font-family:\'ck-'+esc(p.ckFont||'outfit')+'\',inherit;font-weight:'+(p.ckWt||300)+'">12:45</em><i style="background:hsla('+hue+',70%,70%,.42)"></i></span><b>'+esc(n)+'</b></button>'}
function results(q){const r=C.search(q);if(!r.length)return '<p class="cx-empty">「'+esc(q)+'」に当たる設定はありません</p>';
 const tg=r.filter(x=>x.tid).slice(0,4),its=r.filter(x=>x.it).slice(0,18);let h='';
 if(tg.length)h+='<div class="cx-tiles">'+tg.map(x=>tile(x.tid)).join('')+'</div>';
 /* 結果はその場で変えられる部品。下に「どこにあるか」 */
 its.forEach(({it})=>{const s=item(it);if(!s)return;h+='<div class="cx-hit">'+s+(it.tid&&T[it.tid]?'<button class="cx-where" data-tgo="'+it.tid+'">'+svg(it.tid)+esc(T[it.tid].n)+svg('go','cx-chev')+'</button>':'')+'</div>'});return h}
/* ═══ 専用の部品（X） ═══ */
const X={
 fdtry:()=>'<button class="cx-cta" style="justify-content:center" data-demo="folder">フォルダを開いて見る</button>',
 world:()=>'<div class="cx-lb"><b>用意してある背景</b></div><div class="cx-wd">'+(C.H.worlds()||[]).map(([k,n,g])=>'<button data-world="'+k+'" class="'+(v('world')===k?'on':'')+'" style="background:'+g+'"><b>'+esc(n)+'</b></button>').join('')+'</div>',
 font:()=>{const F=C.H.fonts()||[],cur=F.find(f=>f[0]===v('ckFont'))||F[0]||['outfit','Outfit','Sans'],cats=[...new Set(F.map(f=>f[2]))],fc=C.CXS().pref.fc&&cats.includes(C.CXS().pref.fc)?C.CXS().pref.fc:cur[2],dt=new Date(),tm=dt.getHours()+':'+String(dt.getMinutes()).padStart(2,'0');
  return '<div class="cx-lb"><b>時計の字</b><small>'+esc(cur[1])+'・全 '+F.length+' 種</small></div><div class="cx-chips cx-fc">'+cats.map(c=>'<button data-fc="'+esc(c)+'" class="'+(fc===c?'on':'')+'">'+esc(c)+'</button>').join('')+'</div><div class="cx-fg">'+F.filter(f=>f[2]===fc).map(f=>'<button data-ckf="'+f[0]+'" class="'+(f[0]===cur[0]?'on':'')+'" aria-label="'+esc(f[1])+'"><b style="font-family:\'ck-'+f[0]+'\',inherit">'+tm+'</b><span>'+esc(f[1])+'</span></button>').join('')+'</div>'},
 mat:()=>'<div class="cx-lb"><b>素材</b><small>ドック・フォルダ・メニュー・つまみに同じ決まりで効きます</small></div><div class="cx-mat">'+Object.entries(C.MATN).map(([k,n])=>'<button data-seg="feel.mat" data-v="'+esc(JSON.stringify(k))+'" class="cx-m-'+k+(v('feel.mat')===k?' on':'')+'"><i></i><b>'+n+'</b></button>').join('')+'</div>',
 grid:()=>{const o=[[4,5],[4,6],[5,5],[5,6]],cc=v('cols'),rr=v('rows');return '<div class="cx-ctl big"><div class="cx-lb"><b>マス目</b><small>変えると、アイコンを並べ直します</small></div><div class="cx-grid">'+o.map(([c,r])=>'<button data-grid="'+c+'x'+r+'" class="'+(cc===c&&rr===r?'on':'')+'" aria-label="'+c+'×'+r+'"><i style="--c:'+c+';--r:'+r+'">'+'<s></s>'.repeat(c*r)+'</i><b>'+c+'×'+r+'</b></button>').join('')+'</div></div>'},
 matpre:()=>'<div class="cx-chips">'+Object.keys(C.FPRE).map(n=>'<button data-fpre="'+n+'" class="'+(Object.entries(C.FPRE[n]).every(([k,x])=>v('feel.'+k)===x)?'on':'')+'">'+n+'</button>').join('')+'<button data-fpre="?" aria-label="おまかせ">おまかせ</button></div>',
 glasspv:()=>'<div class="cx-gpv" style="'+gpvVars()+'"><i class="b1"></i><i class="b2"></i><div class="gm">ポップアップと操作…</div><div class="gd"><span></span><span></span><span></span><span></span></div></div>',
 demo:()=>'<div class="cx-lb"><b>動きを試す</b><small>'+(C.H.name==='home'?'このホームで、いまの設定のまま動きます':'上のプレビューで動きます')+'</small></div><div class="cx-chips">'+[['page','ページめくり'],['folder','フォルダ'],['drawer','アプリ一覧'],['scene','場面'],['tap','触れた反応']].filter(x=>x[0]!=='scene'||v('ft.play')).map(([k,t])=>'<button data-demo="'+k+'">'+t+'</button>').join('')+'</div>',
 ipack:()=>{const L=C.H.apk?(C.H.nv('iconPacks')||[]):null,cur=v('ipack')||'';if(!L)return '<div class="cx-lb"><b>アイコンパック</b><small>アプリ版で、入っているパックが出ます</small></div>';return '<div class="cx-lb"><b>アイコンパック</b><small>'+(L.length?'Nova などと同じ形式のパック':'入っているパックがありません')+'</small></div><div class="cx-chips">'+[['','使わない']].concat(L.map(p=>[p.pkg,p.label])).map(([k,n])=>'<button data-seg="ipack" data-v="'+esc(JSON.stringify(k))+'" class="'+(cur===k?'on':'')+'">'+esc(n)+'</button>').join('')+'</div>'},
 pages:()=>{const P=C.H.S().pages||[],nm=C.H.S().pgName||{},cur=C.H.page?C.H.page():0,ed=C.H.name==='home';
  return '<div class="cx-lb"><b>ページ</b><small>'+(ed?'押すとそのページへ。長押しせずに名前・複製・移動・消すができます':'並べ替え・消すはホームで')+'</small></div><div class="cx-pgs">'+P.map((p,i)=>{const n=(p||[]).filter(x=>x&&x.t!=='s').length;return '<div class="cx-pgi'+(i===cur?' on':'')+'"><button class="cx-pgt" data-pgo="'+i+'"><i>'+(i+1)+'</i><span><b>'+esc(nm[i]||(i===0?'はじめのページ':(i+1)+'ページ目'))+'</b><small>'+n+' 個</small></span></button>'+(ed?'<span class="cx-pga"><button data-pga="name:'+i+'" aria-label="名前">名前</button><button data-pga="dup:'+i+'">複製</button>'+(i>0?'<button data-pga="up:'+i+'" aria-label="前へ">↑</button>':'')+(i>0?'<button data-pga="del:'+i+'" class="dng">消す</button>':'')+'</span>':'')+'</div>'}).join('')+'</div>'+(ed?'<button class="cx-row cx-act" data-pga="add:0"><span class="cx-tx"><b>ページを足す</b></span>'+svg('plus','cx-chev')+'</button>':'<button class="cx-row cx-act" data-cmd="edit"><span class="cx-tx"><b>ホームでページを並べ替える</b></span>'+svg('go','cx-chev')+'</button>')},
 perm:it=>{const P=C.H.pst()||{},L={home:['標準のホームアプリ','ホームボタンで ORBIT に戻ります',P.home==='orbit','home'],notif:['通知へのアクセス','アイコンの数・札で通知を読む',P.notif,'notif-access'],usage:['使用状況へのアクセス','今後の自動整理用',P.usage,'usage'],cal:['カレンダー','次の予定',P.cal,'cal'],write:['システム設定の変更','明るさ・回転',P.write,'write-settings'],a11y:['ユーザー補助','「画面を消す」操作',P.a11y,'accessibility']};
  const ks=it.p==='all'?['home','notif','usage','cal','write','a11y']:[it.p];if(!C.H.apk)return '<div class="cx-list"><div class="cx-row"><span class="cx-tx"><b>'+L[ks[0]][0]+'</b><small>ブラウザ版では確かめられません</small></span></div></div>';
  return '<div class="cx-list">'+ks.map(k=>{const[l,d,ok,go]=L[k];return '<button class="cx-row cx-act" data-perm="'+go+'"><span class="cx-tx"><b>'+l+'</b><small>'+d+'</small></span><span class="cx-vl'+(ok?' ok':'')+'">'+(ok?'許可済み':'許可する')+'</span></button>'}).join('')+'</div>'},
 jump:()=>'<div class="cx-chips">'+[['wifi','Wi‑Fi'],['bt','Bluetooth'],['display','画面'],['sound','音'],['battery','電池'],['wallpaper','壁紙'],['main','Android の設定']].map(([k,l])=>'<button data-jump="'+k+'">'+l+'</button>').join('')+'</div>',
 rules:()=>{const A=C.H.S().auto||{rules:[]},R=A.rules||[];return '<div class="cx-lb"><b>切り替えの決まり</b><small>'+(R.length?R.length+' 個':'まだありません')+'</small></div>'+(R.length?'<ol class="cx-rules">'+R.map((r,i)=>'<li><span>'+esc(r.name||({time:'時刻',charge:'充電中'}[r.type]||'決まり'))+(r.on===0?'（休み）':'')+(r.from?'<small>'+esc(r.from+'〜'+r.to)+'</small>':'')+'</span><span class="cx-ra">'+(i?'<button data-rup="'+i+'" aria-label="上へ（先に見る）">↑</button>':'')+'<button data-rdel="'+i+'" class="dng">消す</button></span></li>').join('')+'</ol>':'')},
 backup:()=>{const l=C.bk2(),dl=(()=>{try{return JSON.parse(localStorage.getItem('ob:bk'))||[]}catch(_){return[]}})();const tm=t=>new Date(t).toLocaleString('ja-JP',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'});
  return '<button class="cx-cta" data-bk="add">'+svg('plus')+'いま控えを取る<small>ホームを丸ごと・5つまで</small></button>'+(l.length?'<div class="cx-bks">'+l.map((x,i)=>'<div class="cx-bki"><span class="cx-tx"><b>'+esc(x.n)+'</b><small>'+tm(x.at)+'</small></span><span class="cx-bka"><button data-bk="go:'+i+'" class="pri">戻す</button><button data-bk="nm:'+i+'">名前</button><button data-bk="dup:'+i+'">複製</button><button data-bk="del:'+i+'" class="dng">消す</button></span></div>').join('')+'</div>':'')+
   (dl.length?'<h3 class="cx-h">毎日の控え<small>配置だけ</small></h3><div class="cx-chips">'+dl.map((x,i)=>'<button data-bk="day:'+i+'">'+esc(x.d)+'</button>').join('')+'</div>':'')+
   '<h3 class="cx-h">ファイル</h3><div class="cx-list"><button class="cx-row cx-act" data-bk="out"><span class="cx-tx"><b>書き出す</b><small>配置・見た目・世界・場面・プリセット</small></span>'+svg('go','cx-chev')+'</button><button class="cx-row cx-act" data-bk="in"><span class="cx-tx"><b>ファイルから読み込む</b><small>いまのホームは自動で控えを取ってから入れ替えます</small></span>'+svg('go','cx-chev')+'</button></div><p class="cx-note">ウィジェットは端末ごとの番号なので、戻すと置き直しになります。</p>'},
 presets:()=>{const mine=C.H.S().presets||[];return '<div class="cx-ps cx-ps2">'+C.PRESETS.map(([k,n,p])=>presetBtn('data-pre="'+k+'"',n,p)).join('')+mine.map((m,i)=>presetBtn('data-mine="'+i+'"',m.name,m.v)).join('')+'<button class="cx-pt add" data-pre="+"><span class="cx-sv">'+svg('plus')+'</span><b>いまを保存</b></button></div><button class="cx-row cx-act" data-cmp><span class="cx-tx"><b>比べる</b><small>いまの設定と違う所だけを並べます</small></span>'+svg('go','cx-chev')+'</button><div class="cx-cmpw"></div>'},
 perfmode:()=>{const cur=C.perfOf();return '<div class="cx-lb"><b>モード</b><small>'+(cur==='custom'?'いまはカスタム。':'')+'指の操作への反応はどのモードでも同じ速さ</small></div><div class="cx-seg" style="--n:4"><i class="cx-lens"></i>'+Object.entries(C.PERF).map(([k,[n]])=>'<button data-perf="'+k+'" class="'+(cur===k?'on':'')+'">'+n+'</button>').join('')+'</div>'},
 feats:()=>C.FEATS.map(([g,l])=>'<h3 class="cx-h">'+g+'</h3><div class="cx-list">'+l.map(([p,n])=>sw({k:p,l:n,tid:'feats',i:p})).join('')+'</div>').join('')+'<p class="cx-note">切った機能の設定やデータは残ります。</p>',
 hist:()=>{const L=C.CXS().hist,tm=t=>{const d=new Date(t);return (d.getMonth()+1)+'/'+d.getDate()+' '+d.getHours()+':'+String(d.getMinutes()).padStart(2,'0')};if(!L.length)return '<p class="cx-empty">まだありません。ホームの編集や Studio で変えると、ここに残ります。</p>';
  return L.map((h,n)=>'<div class="cx-hs"><div class="cx-hsh"><b>'+tm(h.at)+'</b><small>'+(h.src==='home'?'ホーム':'Studio')+'・'+h.ch.length+' 件</small><button data-hu="'+n+'">この前に戻す</button></div><ul>'+h.ch.slice(0,8).map(c=>'<li><span>'+esc(C.labOf(c.k))+'</span><i>'+esc(C.show(c.k,c.f==null?C.H.def(c.k):c.f))+'</i>'+svg('go','cx-chev')+'<b>'+esc(C.show(c.k,c.t))+'</b></li>').join('')+(h.ch.length>8?'<li class="more">ほか '+(h.ch.length-8)+' 件</li>':'')+'</ul></div>').join('')},
 cxpref:()=>{const p=C.CXS().pref;return '<div class="cx-list">'+'<button class="cx-row cx-sw" data-pref="adv" role="switch" aria-checked="'+!!p.adv+'"><span class="cx-tx"><b>「もっと細かく」をいつも開く</b></span><i class="cx-tg'+(p.adv?' on':'')+'"><b></b></i></button>'+(C.H.name==='studio'?'<button class="cx-row cx-sw" data-pref="draft" role="switch" aria-checked="'+!!p.draft+'"><span class="cx-tx"><b>試し書き（まとめて適用）</b><small>入れると、Studio で変えた物は「適用」を押すまでホームに入りません</small></span><i class="cx-tg'+(p.draft?' on':'')+'"><b></b></i></button>':'')+'</div>'},
 crash:()=>{const c=C.H.apk?C.H.nv('lastCrash'):null;return '<div class="cx-lb"><b>困った時の記録</b><small>'+(c?'前に止まった時の記録があります':'止まった記録はありません')+'</small></div>'+(c?'<pre class="cx-pre">'+esc(String(c).slice(0,1600))+'</pre><div class="cx-chips"><button data-crash="copy">写す</button><button data-crash="clear">消す</button></div>':'')},
 aboutv:()=>{const i=C.H.apk?C.H.nv('info'):null;return '<div class="cx-list"><div class="cx-row"><span class="cx-tx"><b>ORBIT β</b><small>'+(i&&i.version?'版 '+esc(i.version):'ブラウザ版')+'・設定 2.0（CX）</small></span></div></div>'}};
function gpvVars(){const c=v('lgClear')/100,L=v('lgLight')/100;return '--c:'+c+';--L:'+(.35+L*1.25).toFixed(2)+';--hue:'+v('feel.hue')+';'+(v('lgOn')?'':'--off:1;')}
/* ═══ 描き直し：つまみ・印は「前の状態から」動く（描き直しても跳ばない） ═══ */
function snap(root){const m={};$$('.cx-seg',root).forEach((s,i)=>{const l=$('.cx-lens',s);if(l)m['s'+(s.closest('[data-k]')||{}).dataset?.k+i]=[l.style.transform,l.style.width]});return m}
function lensAll(root,prev,anim){favMark(root);$$('.cx-seg',root).forEach((s,i)=>{const on=$('button.on',s)||null,l=$('.cx-lens',s);if(!l)return;if(!on){l.style.opacity=0;return}l.style.opacity='';const key='s'+(s.closest('[data-k]')||{}).dataset?.k+i;
  const x=on.offsetLeft,w=on.offsetWidth;if(!w){requestAnimationFrame(()=>lensAll(s.parentNode,prev,false));return}
  const pv=prev&&prev[key];if(anim!==false&&pv&&pv[1]&&!rm()){const x0=parseFloat((/translateX\(([-\d.]+)px/.exec(pv[0])||[0,x])[1]),w0=parseFloat(pv[1]);lensMove(l,x0,w0,x,w)}else{l._s&&l._s.stop();l.style.transform='translateX('+x+'px)';l.style.width=w+'px'}})}
/* 印は液体のように：動く間だけ進む向きへ伸び、着くと縮む */
function lensMove(l,x0,w0,x1,w1){if(!l._s)l._s=spr((p,s)=>{const a=l._a;if(!a)return;const x=lerp(a[0],a[2],p),w=lerp(a[1],a[3],p),st=Math.min(1,Math.abs(s.vel)*.18)*Math.min(46,Math.abs(a[2]-a[0])*.5);l.style.transform='translateX('+(x-(a[2]<a[0]?st:0)).toFixed(1)+'px)';l.style.width=(w+st).toFixed(1)+'px'},{scale:1});
 l._a=[x0,w0,x1,w1];l._s.v=0;l._s.vel=0;l._s.to(1,{k:[420,30]})}
/* ═══ 触る ═══ */
/* お気に入り：設定の行を長押し → 目次のいちばん上に出る（もう一度長押しで外す）。印は小さな星 */
const rowKey=r=>r&&(r.dataset.k||r.dataset.sw);
function favMark(root){$$('.cx-ctl[data-k],.cx-row[data-sw]',root).forEach(r=>r.classList.toggle('cx-fv',C.favOn(rowKey(r))))}
function bind(root,ctl){/* ctl.go(tid) / ctl.close() / ctl.redraw() / ctl.more() */
 root.addEventListener('click',e=>{const t=e.target,c=s=>t.closest(s);let b;
  if(b=c('[data-sw]')){const it=itOf(b);const nv=v(b.dataset.sw)?0:1;C.H.vib(6);if(it&&it.set)C.setItem(it,nv);else C.put({[b.dataset.sw]:nv});tgl(b,!!nv);ctl.redraw&&ctl.redraw(it&&it.re?undefined:b);return}
  if(b=c('[data-seg]')){if(b.disabled)return;const it=itOf(b)||IT.get(b.dataset.seg)||{k:b.dataset.seg};const x=JSON.parse(b.dataset.v);C.H.vib(5);segPick(b);if(it.set)C.setItem(it,x);else C.put({[b.dataset.seg]:x});ctl.redraw&&ctl.redraw(it.re?undefined:b);return}
  if(b=c('[data-col]')){C.H.vib(5);const it=itOf(b.closest('.cx-ctl').querySelector('[data-pad]'));colSet(b.closest('.cx-ctl'),it,b.dataset.col);ctl.redraw&&ctl.redraw(b);return}
  if(b=c('[data-hex]')){const w=b.closest('.cx-ctl'),it=itOf(w.querySelector('[data-pad]'));C.H.vib(5);C.H.ask('色の番号','例：#FF8A3D',[['決める','p',x=>{const h=hexOk(x);if(h)colSet(w,it,h);else C.H.toast('6けたの番号（例：#FF8A3D）で入れてください')}],['やめる','q']],v(it.k));return}
  if(b=c('[data-tgo]')){C.H.vib(5);ctl.go(b.dataset.tgo,b);return}
  if(b=c('[data-close]')){C.H.vib(4);ctl.close();return}
  if(b=c('[data-fav]')){const on=C.favToggle(b.dataset.fav);C.H.vib(on?10:5);b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);if(on&&!rm())b.animate([{transform:'scale(1.35) rotate(-14deg)'},{transform:'none'}],{duration:420,easing:'cubic-bezier(.2,1.6,.4,1)'});return}
  if(b=c('[data-reset]')){const tid=b.dataset.reset,m=C.resetMap(tid);C.H.ask(T[tid].n+' を初期値にしますか？',Object.keys(m).map(C.labOf).slice(0,6).join('・')+(Object.keys(m).length>6?' ほか':'')+'。↶ で戻せます。',[['初期値にする','p',()=>{C.put(m,{batch:1});ctl.redraw&&ctl.redraw()}],['やめる','q']]);return}
  if(b=c('[data-more]')){C.H.vib(4);const a=b.nextElementSibling,on=!b.classList.contains('on');b.classList.toggle('on',on);b.setAttribute('aria-expanded',on);if(on){a.innerHTML=pack(T[b.dataset.more].items.filter(it=>it.adv&&C.shown(it)));lensAll(a,null,false)}grow(a,on);ctl.more&&ctl.more(on);return}
  if(b=c('[data-act]')){const it=itOf(b);if(!it||b.disabled)return;C.H.vib(6);if(it.run)C.RUN[it.run]();else if(it.cmd)C.H.cmd(it.cmd,b);setTimeout(()=>ctl.redraw&&ctl.redraw(),60);return}
  if(b=c('[data-grid]')){C.H.vib(6);const[cc,r]=b.dataset.grid.split('x').map(Number);C.put({cols:cc,rows:r});$$('[data-grid]',root).forEach(x=>x.classList.toggle('on',x===b));ctl.redraw&&ctl.redraw(b);return}
  if(b=c('[data-world]')){C.H.vib(6);C.put({world:b.dataset.world});$$('[data-world]',root).forEach(x=>x.classList.toggle('on',x===b));ctl.redraw&&ctl.redraw(b);return}
  if(b=c('[data-ckf]')){C.H.vib(5);C.put({ckFont:b.dataset.ckf},{merge:'ckFont'});$$('[data-ckf]',root).forEach(x=>x.classList.toggle('on',x===b));ctl.redraw&&ctl.redraw(b);return}
  if(b=c('[data-fc]')){C.CXS().pref.fc=b.dataset.fc;C.cxSave();const x=b.closest('.cx-x');if(x)x.innerHTML=X.font();return}
  if(b=c('[data-fpre]')){C.H.vib(7);const n=b.dataset.fpre,f=n==='?'?{mat:['glass','metal','ceramic','resin','paper','liquid','cloth'][Math.floor(Math.random()*7)],r:Math.round(Math.random()*100),dep:Math.round(Math.random()*180),hl:Math.round(Math.random()*180),grain:Math.round(Math.random()*90),k:50+Math.round(Math.random()*230),c:35+Math.round(Math.random()*180),sq:Math.round(Math.random()*260),hue:Math.round(Math.random()*359)}:C.FPRE[n];const m={};Object.entries(f).forEach(([k,x])=>m['feel.'+k]=x);C.put(m,{batch:1});ctl.redraw&&ctl.redraw();return}
  if(b=c('[data-perf]')){C.H.vib(8);C.put(Object.assign({},C.PERF[b.dataset.perf][1]),{batch:1});segPick(b);ctl.redraw&&ctl.redraw(b);return}
  if(b=c('[data-pre]')){C.H.vib(7);const k=b.dataset.pre;if(k==='+'){C.H.ask('いまの見た目を一式として保存','見た目と動きだけ（配置は含みません）。',[['保存','p',n=>{const vv={};C.PKEYS.forEach(p=>{const x=C.H.S()[p];if(x!==undefined)vv[p]=C.clone(x)});C.H.edit(o=>{o.presets=(o.presets||[]).concat([{name:n||'わたしの一式',at:Date.now(),v:vv}]).slice(-12)});ctl.redraw&&ctl.redraw()}],['やめる','q']],'わたしの一式');return}
   const p=C.PRESETS.find(x=>x[0]===k);if(p){C.applyPreset(p[2]);C.H.toast(p[1]+'（↶ で戻せます）');ctl.redraw&&ctl.redraw()}return}
  if(b=c('[data-mine]')){const i=+b.dataset.mine,m=(C.H.S().presets||[])[i];if(!m)return;C.H.vib(6);C.H.ask(m.name,'',[['この一式にする','p',()=>{C.applyPreset(m.v);ctl.redraw&&ctl.redraw()}],['名前を変える','',()=>C.H.ask('一式の名前','',[['決める','p',n=>{if(n)C.H.edit(o=>{o.presets[i].name=n});ctl.redraw&&ctl.redraw()}],['やめる','q']],m.name)],['消す','w',()=>{C.H.edit(o=>{o.presets.splice(i,1)});ctl.redraw&&ctl.redraw()}],['とじる','q']]);return}
  if(b=c('[data-cmp]')){const w=$('.cx-cmpw',root);if(w){w.innerHTML=cmpHtml(w.dataset.p||'');grow(w,true)}return}
  if(b=c('[data-cp]')){const w=b.closest('.cx-cmpw');w.dataset.p=b.dataset.cp;w.innerHTML=cmpHtml(b.dataset.cp);return}
  if(b=c('[data-cpa]')){const L=presetList(),x=L.find(y=>y[0]===b.dataset.cpa);if(x){C.applyPreset(x[2]);ctl.redraw&&ctl.redraw()}return}
  if(b=c('[data-demo]')){C.H.vib(5);C.H.demo(b.dataset.demo);return}
  if(b=c('[data-perm]')){C.H.vib(6);if(!C.H.apk)return;const k=b.dataset.perm;if(k==='home')C.H.nv('requestHome');else if(k==='cal')C.H.nv('requestCalendar');else C.H.nv('openSettings',k);return}
  if(b=c('[data-jump]')){C.H.vib(6);if(C.H.apk)C.H.nv('openSettings',b.dataset.jump);else C.H.toast('アプリ版で Android の設定が開きます');return}
  if(b=c('[data-pref]')){const p=C.CXS().pref,k=b.dataset.pref;p[k]=p[k]?0:1;C.cxSave();tgl(b,!!p[k]);C.emit('pref',k);return}
  if(b=c('[data-hu]')){const h=C.CXS().hist[+b.dataset.hu];if(!h)return;C.H.vib(8);const m={};h.ch.forEach(x=>m[x.k]=x.f==null?C.H.def(x.k):x.f);C.put(m,{batch:1});C.H.toast('その変更の前に戻しました（↶ で取り消せます）');ctl.redraw&&ctl.redraw();return}
  if(b=c('[data-crash]')){if(b.dataset.crash==='clear'){C.H.nv('clearCrash');ctl.redraw&&ctl.redraw()}else{const ok=C.H.nv('copy',String(C.H.nv('lastCrash')||''));C.H.toast(ok?'写しました':'写せませんでした')}return}
  if(b=c('[data-rdel],[data-rup]')){const A=C.clone(C.H.S().auto||{});A.rules=(A.rules||[]).slice();const i=+(b.dataset.rdel||b.dataset.rup);C.H.vib(6);if(b.dataset.rdel!=null){const r=A.rules[i];C.H.ask('この決まりを消しますか？',((r&&r.name)||'')+'（↶ で戻せます）',[['消す','w',()=>{A.rules.splice(i,1);C.put({auto:A});ctl.redraw&&ctl.redraw()}],['やめる','q']]);return}if(i>0){[A.rules[i-1],A.rules[i]]=[A.rules[i],A.rules[i-1]];C.put({auto:A});ctl.redraw&&ctl.redraw()}return}
  if(b=c('[data-bk]')){C.H.vib(6);C.H.backup(b.dataset.bk,()=>ctl.redraw&&ctl.redraw());return}
  if(b=c('[data-pga],[data-pgo]')){C.H.vib(6);C.H.pageAct(b.dataset.pga||('go:'+b.dataset.pgo),()=>ctl.redraw&&ctl.redraw());return}
  if(b=c('[data-cmd]')){C.H.vib(6);C.H.cmd(b.dataset.cmd,b);return}
 });
 root.addEventListener('input',e=>{const q=e.target.closest('[data-cxq]');if(!q)return;const r=$('.cx-res',root);ctl.query&&ctl.query(q.value);if(r){r.innerHTML=q.value.trim()?results(q.value):'';lensAll(r,null,false)}const hm=$('.cx-home',root);if(hm)hm.style.display=q.value.trim()?'none':''});
 /* すべらせる */
 root.addEventListener('pointerdown',e=>{const s=e.target.closest('.cx-sl');if(!s||e.button>0)return;slideStart(s,e)});
 let LP=null;root.addEventListener('pointerdown',e=>{const r=e.target.closest('.cx-ctl[data-k],.cx-row[data-sw]');if(!r||e.button>0||e.target.closest('.cx-sl,.cx-pad,.cx-hs'))return;const x=e.clientX,y=e.clientY;if(LP)clearTimeout(LP.t);
  LP={r,x,y,t:setTimeout(()=>{const k=rowKey(r);if(!k)return;const on=C.favToggle(k);LP.fired=1;C.H.vib(on?14:6);r.classList.toggle('cx-fv',on);if(!rm())r.animate([{transform:'scale(.98)'},{transform:'none'}],{duration:260,easing:'cubic-bezier(.2,1.4,.4,1)'});C.H.toast(on?'お気に入りに入れました（目次のいちばん上に出ます）':'お気に入りから外しました（もう一度長押しで戻せます）')},560)}});
 root.addEventListener('pointermove',e=>{if(LP&&!LP.fired&&Math.hypot(e.clientX-LP.x,e.clientY-LP.y)>8){clearTimeout(LP.t);LP=null}});
 ['pointerup','pointercancel'].forEach(t=>root.addEventListener(t,()=>{if(LP&&!LP.fired){clearTimeout(LP.t);LP=null}}));
 root.addEventListener('click',e=>{if(LP&&LP.fired){e.stopImmediatePropagation();e.preventDefault();LP=null}},true);
 root.addEventListener('contextmenu',e=>{if(e.target.closest('.cx-ctl[data-k],.cx-row[data-sw]'))e.preventDefault()});
 root.addEventListener('keydown',e=>{const s=e.target.closest('.cx-sl');if(!s)return;const it=itOf(s);if(!it)return;const st=it.t==='hue'?5:it.step,d=e.key==='ArrowRight'||e.key==='ArrowUp'?st:e.key==='ArrowLeft'||e.key==='ArrowDown'?-st:0;if(!d)return;e.preventDefault();const mn=it.t==='hue'?0:it.min,mx=it.t==='hue'?359:it.max;slSet(s,it,cl(+v(it.k)+d,mn,mx),{merge:'k:'+it.k})});
}
const itOf=b=>{const id=b.dataset.it||b.dataset.act;if(!id)return IT.get(b.dataset.sw||b.dataset.rng||b.dataset.seg);const[t,i]=id.split(':');return T[t]&&T[t].items[+i]||IT.get(b.dataset.sw||b.dataset.rng||b.dataset.seg)};
function tgl(b,on){b.setAttribute('aria-checked',on);const g=$('.cx-tg',b);if(g){g.classList.toggle('on',on);if(!rm())g.animate([{transform:'scale(.92)'},{transform:'scale(1.04)'},{transform:'none'}],{duration:360,easing:'cubic-bezier(.2,.9,.3,1.3)'})}}
function segPick(b){const s=b.parentNode;const prev=$('button.on',s);$$('button',s).forEach(x=>{x.classList.toggle('on',x===b);x.setAttribute('aria-checked',x===b)});const l=$('.cx-lens',s);if(l&&prev&&prev!==b&&!rm())lensMove(l,prev.offsetLeft,prev.offsetWidth,b.offsetLeft,b.offsetWidth);else if(l){l.style.transform='translateX('+b.offsetLeft+'px)';l.style.width=b.offsetWidth+'px'}if(!s.classList.contains('cx-seg')&&!rm())b.animate([{transform:'scale(.94)'},{transform:'none'}],{duration:260,easing:'cubic-bezier(.2,1.4,.4,1)'})}
/* 開く・閉じる（高さをバネで） */
function grow(n,on){if(rm()){n.classList.toggle('on',on);n.style.height='';return}const h0=n.offsetHeight;n.classList.toggle('on',on);n.style.height='';const h1=on?n.scrollHeight:0;n.style.overflow='hidden';n.style.height=h0+'px';const s=spr(x=>{n.style.height=Math.max(0,x).toFixed(1)+'px'},{v:h0,scale:100,done:()=>{n.style.height='';n.style.overflow=''}});s.to(h1,{k:[300,32]})}
/* すべらせる：指を置いた所からの「動いた量」で変える（細かく合わせやすい）。押しただけなら その位置へ。端では伸びて、離すと戻る */
let SL=null;
function slideStart(s,e){const it=itOf(s);if(!it)return;e.preventDefault();const r=s.getBoundingClientRect(),mn=it.t==='hue'?0:it.min,mx=it.t==='hue'?359:it.max;
 SL={s,it,x0:e.clientX,y0:e.clientY,v0:+v(it.k),w:r.width,left:r.left,mn,mx,moved:false,id:e.pointerId,df:C.H.def(it.k)};try{s.setPointerCapture(e.pointerId)}catch(_){}s.classList.add('on');C.emit('slide',true)}
function slSet(s,it,x,opt){const mn=it.t==='hue'?0:it.min,mx=it.t==='hue'?359:it.max,st=it.t==='hue'?1:it.step;x=Math.round((x-mn)/st)*st+mn;x=+cl(x,mn,mx).toFixed(4);
 if(x!==+v(it.k)){const old=+v(it.k);C.setItem(it,x,opt);const df=C.H.def(it.k);if(df!=null&&((old<df&&x>=df)||(old>df&&x<=df)))C.H.vib(4,1);else if((x===mn||x===mx)&&old!==x)C.H.vib(6,1)}
 const p=it.t==='hue'?x/359:pct(it,x);s.style.setProperty('--p',p.toFixed(4));if(it.t==='hue')s.style.setProperty('--hc','hsl('+x+' 82% 70%)');s.setAttribute('aria-valuenow',x);const o=$('.cx-slv',s);if(o)o.textContent=it.t==='hue'?x:C.fmt(it,x)}
document.addEventListener('pointermove',e=>{if(!SL||e.pointerId!==SL.id)return;const dx=e.clientX-SL.x0;if(!SL.moved&&Math.abs(dx)<4)return;SL.moved=true;
 const raw=SL.v0+dx/SL.w*(SL.mx-SL.mn);slSet(SL.s,SL.it,raw,{merge:'k:'+SL.it.k});
 /* 端を越えた分だけ伸ばす（√で弱く） */
 const over=raw<SL.mn?(raw-SL.mn)/(SL.mx-SL.mn)*SL.w:raw>SL.mx?(raw-SL.mx)/(SL.mx-SL.mn)*SL.w:0,st=Math.sign(over)*Math.sqrt(Math.abs(over))*2.2;SL.s.style.transform=st?'translateX('+(st*.5).toFixed(1)+'px) scaleX('+(1+Math.abs(st)/SL.w).toFixed(4)+')':'';SL.s.style.transformOrigin=over<0?'right':'left'});
const slEnd=e=>{if(!SL||e.pointerId!==SL.id)return;const S2=SL;SL=null;S2.s.classList.remove('on');C.emit('slide',false);
 if(!S2.moved&&e.type==='pointerup'){const p=cl((e.clientX-S2.left)/S2.w,0,1);slSet(S2.s,S2.it,S2.mn+p*(S2.mx-S2.mn),{merge:'k:'+S2.it.k})}
 if(S2.s.style.transform){const n=S2.s,t0=n.style.transform;n.style.transform='';if(!rm())n.animate([{transform:t0},{transform:'none'}],{duration:420,easing:'cubic-bezier(.2,1.5,.35,1)'})}C.emit('slideEnd',S2.it.k)};
document.addEventListener('pointerup',slEnd);document.addEventListener('pointercancel',slEnd);
const presetList=()=>C.PRESETS.map(([k,n,p])=>[k,n,p]).concat((C.H.S().presets||[]).map((m,i)=>['m'+i,m.name,m.v]));
function cmpHtml(pk){const L=presetList(),cur=pk&&L.find(x=>x[0]===pk);let h='<div class="cx-chips">'+L.map(([k,n])=>'<button data-cp="'+esc(k)+'" class="'+(cur&&cur[0]===k?'on':'')+'">'+esc(n)+'</button>').join('')+'</div>';
 if(!cur)return h+'<p class="cx-note">比べたい一式を選ぶと、いまと違う所だけが出ます。</p>';const f=C.flat(cur[2]),rows=Object.keys(f).filter(k=>!C.same(v(k),f[k]));
 return h+(rows.length?'<ul class="cx-cmp">'+rows.map(k=>'<li><span>'+esc(C.labOf(k))+'</span><i>'+esc(C.show(k,v(k)))+'</i>'+svg('go','cx-chev')+'<b>'+esc(C.show(k,f[k]))+'</b></li>').join('')+'</ul><button class="cx-cta" data-cpa="'+esc(cur[0])+'">この一式にする</button>':'<p class="cx-note">いまと同じです</p>')}
/* ═══ 板 ═══ host 側で detents()（{peek,half,full} 見える高さ px）・onClose・onMove(y の見える割合) を渡す */
function sheet(o){const el=document.createElement('div');el.className='cx-sh'+(o.cls?' '+o.cls:'');el.setAttribute('role','dialog');el.setAttribute('aria-label','設定');
 el.innerHTML='<div class="cx-grab" aria-hidden="true"><i></i></div><div class="cx-shc"></div>';(o.parent||document.body).appendChild(el);
 const box=$('.cx-shc',el);const st={det:'peek',vis:0,open:false,page:null};
 const full=()=>o.detents().full;
 const setVis=x=>{st.vis=x;const F=full();el.style.transform='translateY('+(F-x).toFixed(1)+'px)';el.style.height=F+'px';el.classList.toggle('full',x>=o.detents().full-2);o.onMove&&o.onMove(x,st)};
 const sp=spr(x=>setVis(x),{scale:100,done:()=>{if(!st.open){el.classList.remove('on');el.style.visibility='hidden';o.onClosed&&o.onClosed()}}});
 const detVal=d=>{const D=o.detents();if(d==='peek'){const pk=$('.cx-pg:last-child .cx-peek',box);if(pk){/* 出てくる途中の動き（transform）に左右されないよう、配置の位置で測る */let y=0,x=pk;while(x&&x!==el){y+=x.offsetTop;x=x.offsetParent}if(x!==el){const r=pk.getBoundingClientRect(),r0=el.getBoundingClientRect();y=r.top-r0.top}else{const bd=pk.closest('.cx-bd');if(bd)y-=bd.scrollTop}y+=18;return cl(y,D.peek*.7,D.half)}return D.peek}return D[d]};
 const api={el,box,st,
  snap:(d,op)=>{op=op||{};st.det=d;st.open=true;el.style.visibility='';el.classList.add('on');sp.to(detVal(d),{vel:op.vel!=null?op.vel:undefined,k:op.k||[260,30]});updTouch();return api},
  close:(op)=>{if(!st.open)return;st.open=false;sp.to(0,{vel:op&&op.vel,k:[300,34]});o.onClose&&o.onClose()},
  /* 中身を入れ替える：古い中身は少し沈んで消え、新しい中身は少し上から入る。板の高さは新しい中身の段へ */
  show:(html,op)=>{op=op||{};const old=$$('.cx-pg',box),pg=document.createElement('div');pg.className='cx-pg';pg.innerHTML=html;box.appendChild(pg);st.page=pg;lensAll(pg,op.prev,false);
   const dir=op.dir||0;if(old.length&&!rm()){old.forEach(x=>{x.classList.add('out');x.style.pointerEvents='none';x.animate([{opacity:1,transform:'none'},{opacity:0,transform:'translateX('+(-dir*24)+'px) scale(.985)'}],{duration:180,easing:'cubic-bezier(.4,0,1,1)',fill:'forwards'}).onfinish=()=>x.remove()});
    pg.animate([{opacity:0,transform:'translate('+(dir*30)+'px,'+(dir?0:10)+'px) scale(.99)'},{opacity:1,transform:'none'}],{duration:300,delay:40,easing:'cubic-bezier(.22,1,.36,1)',fill:'backwards'})}else old.forEach(x=>x.remove());
   if(st.open&&op.det!==false)api.snap(op.det||(st.det==='full'?'full':st.det==='half'?'half':'peek'));else if(op.det)api.snap(op.det);return pg},
  /* 同じ対象の中身だけ描き直す（スクロールと印の位置を保つ） */
  refresh:(html)=>{const pg=st.page;if(!pg)return;const bd=$('.cx-bd',pg),sy=bd?bd.scrollTop:0,prev=snap(pg),adv=$('.cx-more.on',pg);pg.innerHTML=html;if(adv){const m=$('.cx-more',pg);if(m&&!m.classList.contains('on')&&T[m.dataset.more]){m.classList.add('on');m.setAttribute('aria-expanded',true);const a2=m.nextElementSibling;a2.classList.add('on');a2.innerHTML=pack(T[m.dataset.more].items.filter(it=>it.adv&&!(it.apk&&!C.H.apk)))}}const bd2=$('.cx-bd',pg);if(bd2)bd2.scrollTop=sy;lensAll(pg,prev,true)},
  get det(){return st.det},get open(){return st.open},vis:()=>st.vis};
 /* 指で動かす */
 let P=null;
 const updTouch=()=>{const f=st.det==='full';el.classList.toggle('scroll',f)};
 el.addEventListener('pointerdown',e=>{if(e.button>0||!st.open)return;const t=e.target;if(t.closest('.cx-sl,input,textarea,.cx-fg,.cx-chips,.cx-wd,.cx-ps,[data-nodrag]'))return;const bd=t.closest('.cx-bd');P={x:e.clientX,y:e.clientY,t0:performance.now(),v0:st.vis,id:e.pointerId,hd:!bd,bd,st0:bd?bd.scrollTop:0,on:false,hist:[[performance.now(),e.clientY]]}},{passive:true});
 window.addEventListener('pointermove',e=>{if(!P||e.pointerId!==P.id)return;const dx=e.clientX-P.x,dy=e.clientY-P.y;P.hist.push([performance.now(),e.clientY]);if(P.hist.length>6)P.hist.shift();
  if(!P.on){if(Math.abs(dy)<7||Math.abs(dx)>Math.abs(dy))return;const f=st.det==='full';if(f&&!P.hd&&!(dy>0&&P.bd&&P.bd.scrollTop<=0))return;P.on=true;P.y=e.clientY;P.v0=st.vis;sp.stop();el.classList.add('drag');try{el.setPointerCapture(P.id)}catch(_){}}
  const D=o.detents();let x=P.v0-(e.clientY-P.y);if(x>D.full)x=D.full+Math.sqrt(x-D.full)*4;setVis(x)});
 const up=e=>{if(!P||e.pointerId!==P.id)return;const p=P;P=null;if(!p.on)return;el.classList.remove('drag');const h=p.hist,a=h[0],b=h[h.length-1],vel=b[0]>a[0]?-(b[1]-a[1])/(b[0]-a[0])*1000:0;/* px/s 上向き＋ */
  const D=o.detents(),proj=st.vis+vel*.12;if(proj<detVal('peek')*.55&&o.closable!==false){C.H.vib(4);api.close({vel});return}
  const ds=['peek','half','full'].filter(d=>o.dets?o.dets.includes(d):true);let best=ds[0],bd=1e9;ds.forEach(d=>{const dv=Math.abs(detVal(d)-proj);if(dv<bd){bd=dv;best=d}});if(best!==st.det)C.H.vib(4);st.det=best;sp.to(detVal(best),{vel,k:[260,28]});updTouch();o.onDet&&o.onDet(best)};
 window.addEventListener('pointerup',up);window.addEventListener('pointercancel',up);
 /* 板の上の方を押すと、段を1つ上げる（のぞいている時） */
 el.addEventListener('click',e=>{if(e.target.closest('.cx-grab')){api.snap(st.det==='peek'?'half':st.det==='half'?'full':'half');C.H.vib(4)}});
 return api}
/* ═══ 輪：選んだ物を囲む。次の物へは、閉じずに形を変えて移る ═══ */
function ring(parent){const el=document.createElement('div');el.className='cx-ring';el.innerHTML='<i></i><b class="cx-rlab"></b>';parent.appendChild(el);
 let cur=null,from=null,goal=null;const lab=$('.cx-rlab',el);
 const paint=p=>{if(!goal)return;const f=from||goal,r={};['x','y','w','h','rad'].forEach(k=>r[k]=lerp(f[k],goal[k],p));el.style.transform='translate('+r.x.toFixed(1)+'px,'+r.y.toFixed(1)+'px)';el.style.width=r.w.toFixed(1)+'px';el.style.height=r.h.toFixed(1)+'px';el.style.borderRadius=r.rad.toFixed(1)+'px';cur=r};
 const s=spr(p=>paint(p),{scale:1});
 return{el,to(rc,text,rad){const pad=7,g={x:rc.x-pad,y:rc.y-pad,w:rc.w+pad*2,h:rc.h+pad*2,rad:(rad==null?Math.min(28,Math.min(rc.w,rc.h)*.3):rad)+pad};const was=el.classList.contains('on');from=was&&cur?cur:{x:g.x+g.w*.08,y:g.y+g.h*.08,w:g.w*.84,h:g.h*.84,rad:g.rad};goal=g;if(text!=null){if(was&&lab.textContent!==text&&!rm())lab.animate([{opacity:.0,transform:'translateY(4px)'},{opacity:1,transform:'none'}],{duration:220,easing:'ease-out'});lab.textContent=text}el.classList.add('on');s.v=0;s.vel=0;s.to(1,{k:was?[300,27]:[380,24]})},
  follow(rc){/* 物が動いた時（ホームが縮む・ずれる）に輪も付いていく。動きは足さない */if(!goal)return;const pad=7;goal=Object.assign({},goal,{x:rc.x-pad,y:rc.y-pad,w:rc.w+pad*2,h:rc.h+pad*2});if(s.v===s.t)paint(1)},
  hide(){el.classList.remove('on');goal=null;cur=null},get on(){return el.classList.contains('on')}}}
/* ═══ 確かめる（どちらの入れ物でも同じ）：下から浮かぶガラスの札。buttons＝[[字,'p'|'w'|'q'|'',fn(入力)]] ═══ */
function dlg(h,p,bs,input){let d=$('#cxdlg');if(d)d.remove();d=document.createElement('div');d.id='cxdlg';d.setAttribute('role','dialog');d.setAttribute('aria-modal','true');
 d.innerHTML='<div class="cx-dl"><h3>'+esc(h)+'</h3>'+(p?'<p>'+esc(p)+'</p>':'')+(input!=null?'<input type="text" maxlength="24" value="'+esc(input)+'">':'')+'<div class="cx-dlb">'+bs.map((b,i)=>'<button class="'+(b[1]||'')+'" data-dl="'+i+'">'+esc(b[0])+'</button>').join('')+'</div></div>';
 (document.getElementById('app')||document.body).appendChild(d);const box=d.firstChild;if(!rm()){d.animate([{opacity:0},{opacity:1}],{duration:200});box.animate([{transform:'translateY(30px) scale(.96)',opacity:0},{transform:'none',opacity:1}],{duration:380,easing:'cubic-bezier(.2,1.2,.3,1)'})}
 const inp=$('input',d);if(inp)setTimeout(()=>{inp.focus();inp.select()},60);
 const close=()=>{if(rm()){d.remove();return}d.style.pointerEvents='none';d.animate([{opacity:1},{opacity:0}],{duration:160,fill:'forwards'}).onfinish=()=>d.remove()};
 d.addEventListener('click',e=>{const b=e.target.closest('[data-dl]');if(e.target===d){close();return}if(!b)return;const f=bs[+b.dataset.dl][2],val=inp?inp.value.trim():null;close();if(f)f(val)});return d}
const dlgClose=()=>{const d=$('#cxdlg');if(!d)return false;d.remove();return true};
Object.assign(C,{dlg,dlgClose,spr,lerp,cl,item,pack,target,atlas,results,tile,X,bind,sheet,ring,lensAll,snap,grow,tgl,segPick})})();
