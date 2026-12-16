/* ═══ 0.29：Studio 3 ─「探して開く」設定から「触って変える」設定へ ═══
   ・はじめの画面＝コントロールセンター：いまのホームが大きく映り、部品（時計・アイコン・フォルダ・ドック・ウィジェット・ページ・壁紙）に名前の札が付く
     ・ホームの絵の、変えたい所を押す（または札を押す）→ その部品にカメラが寄り、下から「その場の調整」が出る。変えるとすぐ絵に映る
     ・調整を開いたまま別の所を押すと、カメラがそちらへ移る。下へ引くと指についてきて閉じる（途中で戻しても跳ばない）
   ・下には「いまの見た目」（世界・素材・ガラス・時計の字・動き・軽さ）と、「やりたいこと」7つ（押すとその場で開き、中の画面が並ぶ）
   ・各画面は「章」に分け、上の目次で飛べる。くわしい設定は章ごとに畳む
   ・ホームの編集と同じ部品の名前。ホームの調整の板の「Studio で詳しく」から、ここの同じ部品が開く（ob:stgo = part:部品）
   ・ブラウザ版では使えない物（Android の設定へ飛ぶ・許可）は押せない形にして「アプリ版」と書く。アプリ版だけの設定の数を下に書く
   ・状態の正本は今まで通り（下書き D → 適用）。部品の調整も同じ項目の部品を使うので、画面ごとの値はいつも同じ */
const PIC={wall:'M4 5h16v14H4zM4 15l5-4 4 3 3-2 4 3',clock:'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM12 8v4l3 2',icon:'M8 4h8a4 4 0 0 1 4 4v8a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4V8a4 4 0 0 1 4-4z',folder:'M3 7h6.5l2 2H21v10H3z',dock:'M3 15h18v5H3zM7 17.5h.01M12 17.5h.01M17 17.5h.01',widget:'M4 4h7v7H4zM13 4h7v4h-7zM13 10h7v10h-7zM4 13h7v7H4z',page:'M7 12h.01M12 12h.01M17 12h.01',glass:G.glass,motion:'M4 16c3-8 5-8 8 0s5 8 8 0'};
/* ── フォルダの見た目：ホームにしか無かったので、Studio にも（値はホームと同じ S.fd）── */
{const c=catOf('folder');if(c&&!c.items.some(it=>it.k==='fd.bg')){c.items.splice(0,0,
  {k:'fd.bg',t:'seg',l:'フォルダの板',o:[['dark','濃い'],['light','明るい'],['tint','フォルダの色'],['mat','素材']],d:'すべてのフォルダに効きます',kw:'フォルダ 背景 板 見た目 色'},
  {k:'fd.op',t:'rng',l:'板の濃さ',min:30,max:100,step:2,u:'%',kw:'フォルダ 透明'},
  {k:'fd.rad',t:'rng',l:'角の丸み',min:8,max:44,step:1,u:'px',kw:'フォルダ 角丸'},
  {k:'fd.cols',t:'seg',l:'列の数',o:[[3,'3'],[4,'4'],[5,'5']],kw:'フォルダ 列'},
  {k:'fd.isz',t:'rng',l:'中のアイコンの大きさ',min:70,max:130,step:5,u:'%',adv:1,kw:'フォルダ アイコン'},
  {k:'fd.blur',t:'rng',l:'後ろのぼかし',min:0,max:30,step:1,u:'px',adv:1,d:'「板のぼかし」が入っている時だけ効きます',kw:'フォルダ ぼかし'},
  {k:'fd.lab',t:'sw',l:'中のアプリ名',adv:1},{k:'fd.line',t:'sw',l:'縁の線',adv:1},{k:'fd.nb',t:'sw',l:'上に「通知のあるアプリ」',adv:1})}
  ITK.clear();CATS.forEach(cc=>cc.items.forEach((x,j)=>{if(x.k&&x.t!=='note'&&!ITK.has(x.k))ITK.set(x.k,{c:cc,i:j,it:x})}));
  IDX.length=0;CATS.forEach(cc=>cc.items.forEach((x,j)=>{if(x.t==='note'||(x.apk&&!IS_APK))return;IDX.push({c:cc,i:j,l:x.l,s:(x.l+' '+(typeof x.d==='string'?x.d:'')+' '+(x.kw||'')+' '+cc.n).toLowerCase()})}));FEATS.forEach(([g,l])=>l.forEach(([p,n])=>IDX.push({c:null,p,l:n,s:(n+' 機能 on off オン オフ '+g).toLowerCase()})))}
/* ── 部品（ホームの u38 と同じ名前）── 章ごとに、その部品で変えられる物。@ で始まる物は専用の部品 */
const PARTS={
  clock:{n:'時計',cat:'home',sec:'時計',secs:[['字と大きさ',['@fonts','ckSize','ckWt','ckLs']],['表示',['clock','ckPos','ckDate','ckCol']]]},
  icon:{n:'アイコン',cat:'icon',secs:[['形と大きさ',['isz','ish']],['名前',['labels','lsz','txz']],['通知の数',['badge','bdShape','bdCol','bdPos']],['絵',['@ipack']]]},
  folder:{n:'フォルダ',cat:'folder',secs:[['見た目',['fd.bg','fd.op','fd.rad','fd.cols']],['開き方',['ft.folderAnim','ft.fsc','@demo:folder']]]},
  dock:{n:'ドック',cat:'home',sec:'ドック',secs:[['形',['dockOn','dockN','dockH','dockB','dockPg']],['板とガラス',['dockBg','dockOp','lgOn','lgClear','lgLight']]]},
  widget:{n:'ウィジェット',cat:'widget',secs:[['ウィジェット',['wFrameDef','stkSwipe','stackSec','ft.live','@cmd:widget']]]},
  page:{n:'ページと並び',cat:'home',sec:'並び',secs:[['並び',['@grid','padX','dropMode','lock']],['ページ',['pgLoop','dotSt','@demo:page']]]},
  wall:{n:'壁紙・背景',cat:'theme',secs:[['世界',['@worlds']],['色と光',['dyn','feel.hue','tod','amb']],['壁紙',['@cmd:panel:bg','wpMove','wpWorld']]]},
  glass:{n:'素材とガラス',cat:'glass',secs:[['素材',['feel.mat','feel.r','feel.sq']],['ガラス',['@glasspv','lgOn','lgClear','lgLight','lgRefr','blurFx']]]},
  motion:{n:'動き',cat:'anim',secs:[['試す',['@demo']],['動き',['mo.spd','mo.bounce','mo.from','ft.anim']]]}};
const PORD=['clock','widget','icon','folder','page','dock','wall'];
const findIt=k=>{for(const c of CATS)for(let i=0;i<c.items.length;i++){const it=c.items[i];if(it.t!=='note'&&(it.k===k||it.x===k||it.cmd===k))return{c,i,it}}return null};
/* ── やりたいこと（目的から）：分類を目的で束ねる。すべての分類がどこかに入る ── */
const INT=[['look','見た目を変える','壁紙・世界・色・素材・ガラス・時計の字・アイコン',G.theme,['theme','glass','fonts','icon']],
  ['home','ホームを整える','並び・ドック・ページ・フォルダ・構成',G.home,['home','folder','layout']],
  ['apps','アプリを探しやすく','アプリ一覧・検索・ポップアップとカバー',G.drawer,['drawer','search','apppop']],
  ['info','ウィジェットと知らせ','ウィジェット・ライブタイル・通知の数',G.widget,['widget','live','notif']],
  ['hand','操作を手になじませる','ジェスチャー・振動・自動切り替え',G.gesture,['gesture','haptic','auto']],
  ['motion','動きと軽さ','アニメーション・モーション・パフォーマンス',G.anim,['anim','perf']],
  ['manage','ORBIT を管理する','控え・プライバシー・連携・すべての機能・履歴',G.backup||G.adv,['backup','privacy','system','features','hist','adv']]];
NGRP.length=0;INT.forEach(x=>NGRP.push([x[1],x[4].filter(id=>catOf(id))]));
let OPENI=ST.oi||null;
/* ── はじめの画面 ── */
function nowRow(){const w=(WORLDS.find(x=>x[0]===val('world'))||WORLDS[0]),mo=val('mo.spd'),pf=perfOf();
  const tok=(act,lab,v,vis)=>'<button class="tk" '+act+'><span class="tv">'+(vis||'')+'</span><span class="tt"><small>'+lab+'</small><b>'+esc(v)+'</b></span></button>';
  return '<div class="now" role="list">'+tok('data-part="wall"','世界',w[1],'<i class="sw2" style="background:'+w[2]+'"></i>')+tok('data-part="glass"','素材',MATN[val('feel.mat')]||val('feel.mat'),'<i class="mt mt-'+esc(val('feel.mat'))+'"></i>')
   +tok('data-part="glass"','ガラス',val('lgOn')?'透け '+val('lgClear'):'切','<i class="gl2'+(val('lgOn')?'':' off')+'" style="--c:'+(val('lgClear')/100)+'"></i>')+tok('data-part="clock"','時計の字',ckName(),'<i class="ck2">12</i>')
   +tok('data-part="motion"','動き','速さ '+(mo==null?100:mo)+'%','<i class="mo2"></i>')+tok('data-nav="perf"','軽さ',pf==='custom'?'カスタム':PERF[pf][0],'<i class="pf2 pf-'+pf+'"></i>')+'</div>'}
function intents(){const ch=chgCats();return '<div class="ints">'+INT.map(([id,n,sub,ic,ids])=>{const on=OPENI===id,cs=ids.filter(x=>catOf(x)||PGN[x]!=null),hc=cs.some(x=>ch.has(x));
  return '<section class="in'+(on?' on':'')+'" data-int="'+id+'"><button class="ih2" data-into="'+id+'" aria-expanded="'+on+'"><span class="lens">'+svg(ic)+'</span><span class="tx"><b>'+n+(hc?'<i class="chg" aria-label="変更あり"></i>':'')+'</b><small>'+sub+'</small></span><span class="cv"></span></button>'
   +'<div class="isub"><div class="grp">'+cs.map(x=>{const c=catOf(x),s=c?c.sum():x==='features'?(()=>{const[a,b]=sumFeat();return a+' / '+b+' 入'})():x==='hist'?(ST.hist.length?ST.hist.length+' 回分':'まだありません'):x==='fonts'?ckName():'';return '<button class="row" data-nav="'+x+'"><span class="gl">'+svg(G[x]||G.feat||G.adv)+'</span>'+(ch.has(x)?'<i class="chg"></i>':'')+'<span class="tx"><b>'+esc(nameOf(x))+'</b><small>'+esc(s||'')+'</small></span><span class="go"></span></button>'}).join('')+'</div></div></section>'}).join('')+'</div>'}
topPage=function(){const srch='<div class="srch">'+svg(G.search)+'<input id="q" type="search" placeholder="設定を探す（例：時計の字、ガラス、ドック）" value="'+esc(QRY)+'" autocomplete="off" aria-label="設定を探す"></div>';
  if(QRY.trim())return srch+'<div id="sres">'+results()+'</div>';
  const fav=ST.fav.map(itemByFid).filter(Boolean),rec=ST.rec.map(r=>ITK.get(r.k)).filter(Boolean).filter((x,i,a)=>a.indexOf(x)===i).slice(0,8),mine=D.presets||[];
  let h='<p class="cch">'+(ST.pv===0?'右上の電話の印で、いまのホームを出せます':'<b>ホームの絵の、変えたい所を押す</b>とその場で変えられます')+'</p>';
  h+='<h2>いまの見た目</h2>'+nowRow()+srch;
  h+='<h2>やりたいこと</h2>'+intents();
  if(rec.length)h+='<h2>最近変えた</h2><div class="chips">'+rec.map(({c,i,it})=>'<button data-goto="'+c.id+':'+i+'">'+esc(it.l)+'<i>'+esc(showV(it.k,val(it.k)))+'</i></button>').join('')+'</div>';
  h+='<h2>お気に入り <small>設定を長押しすると入ります</small></h2>'+(fav.length?packIt(fav):'<p class="note" style="margin-top:0">よく変える設定を長押しすると、ここにまとまります</p>');
  h+='<h2>プリセット <button class="cmpb" data-cmp>比べる</button> <small>見た目と動きだけ。配置は変えません</small></h2><div class="ps">'+PRESETS.map(([k,nn,v])=>'<button class="pt'+(presetOn(v)?' on':'')+'" data-pre="'+k+'"><b>'+esc(nn)+'</b></button>').join('')+mine.map((m,i)=>'<button class="pt" data-mine="'+i+'"><b>'+esc(m.name)+'</b></button>').join('')+'<button class="pt add" data-pre="+"><b>＋ いまの設定</b></button></div>';
  return h+'<p class="foot">変えた物は下書きです。「適用」でホームに入ります<br>'+(IS_APK?(PST.home==='orbit'?'ORBIT は標準のホームです':'ORBIT はまだ標準のホームではありません'):'ブラウザ版：Android の機能はアプリ版で使えます')+'</p>'};
/* 部品も探せる（「ドック」→ ドックをその場で変える） */
/* 探す順：名前に当たる物 → 説明に当たる物。くわしい設定は後ろ */
function results0(){const q=nrm(QRY.trim()),sc=x=>{const l=nrm(x.l||''),it=x.c&&x.c.items[x.i];return (l.startsWith(q)?0:l.includes(q)?1:3)+(it&&it.adv?1.5:0)+(x.c?0:.5)};const r=IDX.filter(x=>nrm(x.s).includes(q)).map((x,o)=>[x,sc(x),o]).sort((a,b)=>a[1]-b[1]||a[2]-b[2]).slice(0,30).map(a=>a[0]);if(!r.length)return '<div class="empty">「'+esc(QRY)+'」に当たる設定はありません</div>';return '<div class="grp sr">'+r.map(x=>x.c?'<button class="row" data-goto="'+x.c.id+':'+x.i+'"><span class="gl">'+svg(G[x.c.id])+'</span><span class="tx"><b>'+esc(x.l)+'</b><small class="crumb">'+x.c.n+'</small></span><span class="go"></span></button>':rowSw(x.p,x.l,'すべての機能')).join('')+'</div>'}
{const r0=results0;results=function(){const q=nrm(QRY.trim()),hit=Object.entries(PARTS).filter(([k,p])=>nrm(p.n+' '+(HPN2[k]||'')).includes(q));
  return (hit.length?'<div class="grp sr pr">'+hit.map(([k,p])=>'<button class="row" data-part="'+k+'"><span class="gl">'+svg(PIC[k])+'</span><span class="tx"><b>'+esc(p.n)+' を、絵を見ながら変える</b><small class="crumb">はじめの画面のホームの絵</small></span><span class="go"></span></button>').join('')+'</div>':'')+r0()}}
const HPN2={clock:'とけい 時刻 日付 字 フォント',icon:'あいこん 形 名前',folder:'ふぉるだ',dock:'どっく 下',widget:'うぃじぇっと スタック',page:'ぺーじ グリッド マス 並び',wall:'かべがみ 世界 背景 色',glass:'がらす 素材 透明 liquid',motion:'うごき アニメーション 速さ'};
/* ── プレビュー：はじめの画面では大きく（ヒーロー）。電話の絵を押すと部品を選ぶ ── */
const HERO={s:.47,on:false};
{const s0=stage;stage=function(){s0();const p=NAV[NAV.length-1],a=$('#app'),hero=p==='top'&&ST.pv!==0&&!QRY.trim();a.classList.toggle('hero',hero);a.classList.toggle('cc',p==='top');HERO.on=hero;
  if(hero){a.classList.remove('big');a.classList.add('pvon');const H=Math.round(Math.min(VH*.54,480)),ph=H-30,s=ph/VH;HERO.s=s;a.style.setProperty('--stH',H+'px');a.style.setProperty('--phW',Math.round(VW*s)+'px');a.style.setProperty('--phH',ph+'px');const f=$('#pv');f.style.width=VW+'px';f.style.height=VH+'px';f.style.transform='scale('+s+')';partsSoon()}
  else if(INS.on&&p!=='top')inspClose(true);
  calloutDraw();stFold()}}
/* 部品の場所をプレビューに聞く */
let PRT=null,PQ={},PQN=0,PST2=0;
function pvAsk(m){return new Promise(res=>{if(!PVREADY){res(null);return}const id=++PQN;PQ[id]=res;try{$('#pv').contentWindow.postMessage(Object.assign({id},m),'*')}catch(_){delete PQ[id];res(null)}setTimeout(()=>{if(PQ[id]){delete PQ[id];res(null)}},3000)})}
addEventListener('message',e=>{const m=e.data||{};if((m.t==='picked'||m.t==='parts')&&PQ[m.id]){const f=PQ[m.id];delete PQ[m.id];f(m)}if(m.t==='ready')partsSoon()});
function partsSoon(){clearTimeout(PST2);PST2=setTimeout(async()=>{if(!HERO.on)return;const r=await pvAsk({t:'parts'});if(r&&r.parts){PRT=r.parts;calloutDraw()}else if(PVREADY&&!PRT)partsSoon()},260)}
{const s0=send;send=function(){s0();if(HERO.on)partsSoon()}}
/* 名前の札と線：電話の左右に並べ、線で部品を指す */
function calloutDraw(){let L=$('#callo');if(!L){L=document.createElement('div');L.id='callo';$('#stage').appendChild(L)}
  if(!HERO.on||!PRT||INS.on){L.classList.remove('on');return}
  const st=$('#stage').getBoundingClientRect(),ph=$('#phone'),pr={l:ph.offsetLeft,t:ph.offsetTop,w:ph.offsetWidth,h:ph.offsetHeight},s=HERO.s,pts=[];
  PORD.forEach(k=>{let r=PRT[k];if(!r)return;if(k==='wall')r={x:VW*.62,y:VH*.36,w:0,h:0};const cx=pr.l+(r.x+r.w/2)*s,cy=pr.t+(r.y+r.h/2)*s,side=k==='wall'||k==='widget'||((r.x+r.w/2)>VW*.5&&k!=='dock')?'r':'l';pts.push({k,cx,cy,side})});
  const lay=side=>{const a=pts.filter(p=>p.side===side).sort((x,y)=>x.cy-y.cy);let last=-1e9;a.forEach(p=>{p.ly=Math.max(p.cy,last+30);last=p.ly});const over=last-(pr.t+pr.h-6);if(over>0)a.forEach(p=>p.ly-=over)};lay('l');lay('r');
  const W=st.width,H=st.height;let svgH='<svg class="cl" width="'+W+'" height="'+H+'" aria-hidden="true">',bt='';
  pts.forEach((p,i)=>{const lx=p.side==='l'?pr.l-12:pr.l+pr.w+12,ex=p.side==='l'?Math.max(pr.l+4,p.cx-2):Math.min(pr.l+pr.w-4,p.cx+2);
    svgH+='<path d="M'+lx+' '+p.ly+' L'+(p.side==='l'?pr.l+2:pr.l+pr.w-2)+' '+p.ly+' L'+ex+' '+p.cy+'" style="--d:'+(i*40)+'ms"/><circle cx="'+p.cx+'" cy="'+p.cy+'" r="2.6" style="--d:'+(i*40)+'ms"/>';
    bt+='<button class="co '+p.side+'" data-part="'+p.k+'" style="top:'+(p.ly-14)+'px;'+(p.side==='l'?'right:'+(W-lx)+'px':'left:'+lx+'px')+';--d:'+(i*40)+'ms">'+esc(k2n(p.k))+'</button>'});
  L.innerHTML=svgH+'</svg>'+bt;requestAnimationFrame(()=>L.classList.add('on'))}
const k2n=k=>({wall:'壁紙',clock:'時計',icon:'アイコン',folder:'フォルダ',dock:'ドック',widget:'ウィジェット',page:'ページ'}[k]||PARTS[k].n);
/* ── その場の調整（インスペクター）── */
const INS={on:false,p:null,r:null,sec:0,sh:null,cam:{a:{x:0,y:0,z:1},b:{x:0,y:0,z:1},k:0},cs:null};
function inspEl(){let o=$('#insp');if(o)return o;o=document.createElement('div');o.id='insp';o.setAttribute('role','dialog');o.innerHTML='<div class="igrab" aria-hidden="true"></div><div class="ihd"><span class="iic"></span><div class="itx"><b></b><small></small></div><button class="iall" data-iall>すべての設定</button><button class="ix" data-ix aria-label="閉じる"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div><div class="itabs" role="tablist"></div><div class="ibd"></div>';$('#app').appendChild(o);return o}
function camOf(p,r){const insH=Math.round(VH*.5),hb=$('#hd').getBoundingClientRect().bottom,top=hb+6,bot=VH-insH-8,aH=bot-top,cy=(top+bot)/2,ph=$('#phone'),f=$('#pv');
  const st=$('#stage').getBoundingClientRect(),rl=st.left+ph.offsetLeft,rt=st.top+ph.offsetTop,pw=ph.offsetWidth,phh=ph.offsetHeight,s=HERO.s;
  let z,cx0,cy0;if(!r||p==='wall'||p==='glass'||p==='motion'){z=Math.min(1,aH*.94/phh);cx0=pw/2;cy0=phh/2}
  else{const w=Math.max(r.w*s,18),h=Math.max(r.h*s,14);z=clamp(Math.min(aH*.5/h,VW*.74/w),1,2.6);cx0=(r.x+r.w/2)*s;cy0=(r.y+r.h/2)*s;
   /* 寄りすぎて電話の外が見えすぎないように、端を少し内へ */
   const half=VW/2/z;cx0=clamp(cx0,Math.min(half*.55,pw/2),Math.max(pw-half*.55,pw/2))}
  return{x:VW/2-rl-z*cx0,y:cy-rt-z*cy0,z}}
function camSet(c){const ph=$('#phone');ph.style.transformOrigin='0 0';ph.style.transform=c.z===1&&!c.x&&!c.y?'':'translate('+c.x.toFixed(1)+'px,'+c.y.toFixed(1)+'px) scale('+c.z.toFixed(4)+')';ph.style.setProperty('--z',c.z.toFixed(3))}
const cmix=(a,b,k)=>({x:lerp(a.x,b.x,k),y:lerp(a.y,b.y,k),z:lerp(a.z,b.z,k)});
function camNow(){const c=INS.cam;return cmix(c.a,c.b,c.k)}
function ringDraw(){let g=$('#pring');const ph=$('#phone');if(!g){g=document.createElement('div');g.id='pring';ph.appendChild(g)}const r=INS.r,p=INS.p;if(!INS.on||!r||p==='wall'||p==='glass'||p==='motion'){g.classList.remove('on');return}const s=HERO.s,pd=4;g.style.left=(r.x*s-pd)+'px';g.style.top=(r.y*s-pd)+'px';g.style.width=(r.w*s+pd*2)+'px';g.style.height=(r.h*s+pd*2)+'px';g.style.setProperty('--rr',p==='icon'||p==='folder'?'28%':'9px');g.classList.add('on')}
function inspBody(){const P=PARTS[INS.p],o=inspEl();if(!P)return;const sec=P.secs[INS.sec]||P.secs[0];let h='',grp='';const fl=()=>{if(grp){h+='<div class="grp">'+grp+'</div>';grp=''}};
  sec[1].forEach(k=>{if(k[0]==='@'){fl();const[a,b]=k.slice(1).split(/:(.+)/);
     if(a==='fonts')h+='<div class="grp"><button class="row" data-nav="fonts"><span class="tx"><b>時計の字</b><small>108 種から選ぶ</small></span><span class="vl d">'+esc(ckName())+'</span><span class="go"></span></button></div>';
     else if(a==='demo'){if(b){h+='<div class="grp"><button class="row" data-demo="'+b+'"><span class="tx"><b>'+(b==='folder'?'フォルダを開いて見る':'ページをめくって見る')+'</b><small>上の絵で、いまの下書きのまま動きます</small></span><span class="vl">再生</span></button></div>'}else h+=X.demo()}
     else if(a==='cmd'){const f=findIt(b);if(f)h+='<div class="grp">'+item(f.it,f.c.id+'-'+f.i)+'</div>'}
     else if(X[a])h+=X[a]({});return}
   const f=findIt(k);if(!f)return;const s=item(f.it,f.c.id+'-'+f.i);if(!s)return;if(f.it.t==='x'){fl();h+=s}else grp+=s});fl();
  const bd=$('.ibd',o),keep=bd.scrollTop;bd.innerHTML=h.replace(/ id="i([a-z]+-\d+)"/g,' id="n$1" data-ii="$1"');bd.scrollTop=keep;decoIn(bd)}
/* 調整の中の部品も、Studio の画面と同じ仕上げ（すべる印・吹き出し・初期値・説明） */
function decoIn(root){$$('.seg[role=radiogroup]',root).forEach(sg=>{const bs=$$('button',sg);if(bs.length>4||bs.length<2||bs.some(b=>b.textContent.length>7)||bs.reduce((a,b)=>a+b.textContent.length,0)>18)return;sg.classList.add('sg');sg.insertAdjacentHTML('afterbegin','<i class="ind" aria-hidden="true"></i>');segInd(sg)});
  $$('[data-ii]',root).forEach(n=>{const id=n.dataset.ii,j=id.lastIndexOf('-'),cc=catOf(id.slice(0,j)),it=cc&&cc.items[+id.slice(j+1)];if(!it)return;
   if(it.k&&/^(sw|seg|rng)$/.test(it.t)){const d=defOf(it.k);if(d!==undefined&&JSON.stringify(val(it.k))!==JSON.stringify(d)){const b=$('.tx b,.lb b',n);if(b)b.insertAdjacentHTML('beforeend','<span class="rst" data-rst="'+esc(it.k)+'" role="button" aria-label="初期値に戻す">初期値に</span>')}}
   const sm=$('.tx small,.lb small',n);if(sm&&sm.textContent.length>44)sm.classList.add('xd1');
   if(it.t==='rng'){const r=$('input[type=range]',n);if(r){n.insertAdjacentHTML('beforeend','<span class="bub"></span>');bubSet(r)}}})}
function inspHead(){const P=PARTS[INS.p],o=inspEl();$('.iic',o).innerHTML=svg(PIC[INS.p]);$('.itx b',o).textContent=P.n;const c=catOf(P.cat);$('.itx small',o).textContent=INS.p==='glass'?(val('lgOn')?'Liquid Glass・透け '+val('lgClear'):'Liquid Glass は切'):c?c.sum():'';
  $('.iall',o).textContent='すべての設定';$('.iall',o).setAttribute('aria-label',(c?c.n:'')+' のすべての設定');const tb=$('.itabs',o);tb.innerHTML=P.secs.length>1?P.secs.map((s,i)=>'<button role="tab" aria-selected="'+(i===INS.sec)+'" data-isec="'+i+'" class="'+(i===INS.sec?'on':'')+'">'+esc(s[0])+'</button>').join('')+'<i class="iind"></i>':'';tb.style.display=P.secs.length>1?'':'none';itabInd(true)}
function itabInd(now){const tb=$('#insp .itabs'),on=tb&&$('button.on',tb),ind=tb&&$('.iind',tb);if(!on||!ind)return;if(now)ind.style.transition='none';ind.style.width=on.offsetWidth+'px';ind.style.transform='translateX('+on.offsetLeft+'px)';if(now){ind.offsetWidth;ind.style.transition=''}}
function sheetSet(p){const o=inspEl(),q=clamp(p,0,1);o.style.transform='translateY('+((1-p)*100).toFixed(2)+'%)';$('#pgw').style.opacity=(1-Math.min(1,q*1.6)).toFixed(3);$('#app').style.setProperty('--ip',q.toFixed(3));if(!INS.cs||!INS.cs.busy){INS.cam.k=q;camSet(camNow())}}
async function inspOpen(p,o){o=o||{};if(!PARTS[p])return;if(!HERO.on){if(NAV.length>1||QRY){QRY='';fxEnd();NAV=['top'];draw();$('#pg').scrollTop=0}if(!HERO.on){nav(PARTS[p].cat);return}}
  let r=o.r||null;if(!r&&PRT&&PRT[p])r=PRT[p];
  const pg=$('#pg');if(pg.scrollTop>0){pg.scrollTop=0;stFold()}
  const was=INS.on;INS.p=p;INS.r=r;INS.sec=0;const el=inspEl();inspHead();inspBody();$('#app').classList.add('insp');el.setAttribute('aria-label',PARTS[p].n+' の調整');calloutDraw();
  const to=camOf(p,r);vib(6);
  if(was){/* 開いたまま別の部品へ：カメラだけ移す */const from=camNow();INS.cam={a:from,b:to,k:0};if(INS.cs)INS.cs.stop();INS.cs=SPR(k=>{INS.cam.k=k;camSet(camNow())},300,.86);INS.cs.set(0);INS.cs.to(1,()=>{INS.cam={a:{x:0,y:0,z:1},b:to,k:1};INS.cs=null});ringDraw();
   const bd=$('#insp .ibd');if(!RMS)bd.animate([{opacity:0,transform:'translateY(10px)'},{opacity:1,transform:'none'}],{duration:260,easing:'cubic-bezier(.22,1,.36,1)'});
   if(p==='folder')pvDemo('fopen');else pvDemo('fclose');return}
  INS.on=true;INS.cam={a:{x:0,y:0,z:1},b:to,k:0};if(!INS.sh)INS.sh=SPR(sheetSet,330,.88);INS.sh.to(1);ringDraw();if(p==='folder')setTimeout(()=>pvDemo('fopen'),120);
  history.pushState&&0}
function inspClose(now){if(!INS.on)return false;INS.on=false;pvDemo('fclose');const fin=()=>{if(INS.on)return;$('#app').classList.remove('insp');$('#pgw').style.opacity='';$('#phone').style.transform='';calloutDraw();ringDraw()};
  INS.cam={a:{x:0,y:0,z:1},b:camNow(),k:1};if(INS.cs){INS.cs.stop();INS.cs=null}ringDraw();
  if(now||RMS){INS.sh&&INS.sh.set(0);fin();return true}INS.sh.to(0,fin);return true}
function pvDemo(d){if(PVREADY)try{$('#pv').contentWindow.postMessage({t:'demo',d},'*')}catch(_){}}
/* 描き直したら、開いている調整も描き直す（値はいつも同じ D から） */
{const d0=draw;draw=function(k){d0(k);if(INS.on){const sw={};$$('#insp [data-sw]').forEach(b=>{const s=$('.sw',b);if(s)sw[b.dataset.sw]=s.classList.contains('on')});const ind={};$$('#insp .seg.sg').forEach(sg=>{const i=$('.ind',sg),b=$('button',sg);if(i&&b)ind[b.dataset.seg]={t:i.style.transform,w:i.style.width}});
   inspHead();inspBody();
   $$('#insp [data-sw]').forEach(b=>{const s=$('.sw',b),o=sw[b.dataset.sw];if(s&&o!=null&&s.classList.contains('on')!==o){s.style.transition='none';s.classList.toggle('on',o);s.offsetWidth;s.style.transition='';s.classList.toggle('on',!o)}});
   $$('#insp .seg.sg').forEach(sg=>{const b=$('button',sg),o=b&&ind[b.dataset.seg];if(o&&o.w)segInd(sg,o)})}}}
/* 押す */
document.addEventListener('click',e=>{const t=e.target;let b;
  if(b=t.closest('[data-part]')){e.stopPropagation();e.preventDefault();const k=b.dataset.part;if(QRY){QRY='';draw()}inspOpen(k);return}
  if(b=t.closest('[data-into]')){e.stopPropagation();intToggle(b.dataset.into);return}
  if(t.closest('[data-ix]')){e.stopPropagation();vib(5);inspClose();return}
  if(t.closest('[data-iall]')){e.stopPropagation();vib(5);const P=PARTS[INS.p];inspClose(true);nav(P.cat,{});if(P.sec)setTimeout(()=>secGo(P.sec),80);return}
  if(b=t.closest('[data-isec]')){e.stopPropagation();vib(4);INS.sec=+b.dataset.isec;$$('#insp .itabs button').forEach(x=>{const on=x===b;x.classList.toggle('on',on);x.setAttribute('aria-selected',on)});itabInd();const bd=$('#insp .ibd');bd.scrollTop=0;inspBody();if(!RMS)bd.animate([{opacity:0},{opacity:1}],{duration:200});return}
  if(HERO.on&&t.closest('#phone')){e.stopPropagation();e.preventDefault();pickAt(e.clientX,e.clientY);return}
  if(INS.on&&!t.closest('#insp,#bar,#dlg,#hd,#tst')){e.stopPropagation();inspClose();return}},true);
async function pickAt(x,y){const f=$('#pv').getBoundingClientRect(),sc=f.width/VW,ix=(x-f.left)/sc,iy=(y-f.top)/sc;if(ix<0||iy<0||ix>VW||iy>VH)return;const r=await pvAsk({t:'pick',x:ix,y:iy});if(!r)return;inspOpen(r.p,{r:r.r})}
/* 下へ引いて閉じる（指についてくる・途中で戻しても跳ばない） */
{let st=null;document.addEventListener('pointerdown',e=>{if(!INS.on||e.button>0)return;const o=$('#insp');if(!o||!o.contains(e.target))return;const bd=$('.ibd',o);if(e.target.closest('input,.seg,.wd,.ps,.chips,.itabs')&&!e.target.closest('.ihd,.igrab'))return;if(bd.contains(e.target)&&bd.scrollTop>0)return;st={y:e.clientY,x:e.clientX,id:e.pointerId,on:false,vy:0,ly:e.clientY,lt:e.timeStamp,H:o.getBoundingClientRect().height}},true);
  document.addEventListener('pointermove',e=>{if(!st||e.pointerId!==st.id)return;const dy=e.clientY-st.y;if(!st.on){if(Math.abs(e.clientX-st.x)>12&&Math.abs(e.clientX-st.x)>Math.abs(dy)){st=null;return}if(dy>8){st.on=true;INS.sh.stop()}else return}
   const dt=Math.max(1,e.timeStamp-st.lt);st.vy=.7*st.vy+.3*((e.clientY-st.ly)/dt);st.ly=e.clientY;st.lt=e.timeStamp;const p=dy<0?1+(-dy/st.H)*.08/(1+(-dy/st.H)):1-dy/st.H;INS.sh.set(p);e.preventDefault()},{capture:true,passive:false});
  const up=e=>{if(!st||e.pointerId!==st.id)return;const s=st;st=null;if(!s.on)return;const x=INS.sh.x;if(s.vy>.5||x<.62)inspClose();else INS.sh.to(1,null,-s.vy*1000/s.H)};['pointerup','pointercancel'].forEach(k=>document.addEventListener(k,up,true));
  document.addEventListener('click',e=>{if(st&&st.on){e.stopPropagation();e.preventDefault()}},true)}
/* 戻るで閉じる */
{const b0=back;back=function(o){if(INS.on){inspClose();return true}return b0(o)};window.ORBIT_N.back=back;window.STUDIO.back=o=>back(o)}
/* ── やりたいこと：その場で開く（高さはバネ。開いている途中で閉じても跳ばない）── */
function intToggle(id){vib(5);const was=OPENI;OPENI=was===id?null:id;ST.oi=OPENI;stSave();
  [[was,0],[OPENI,1]].forEach(([k,on])=>{if(!k)return;const sec=$('#pg [data-int="'+k+'"]');if(!sec)return;const sub=$('.isub',sec),inner=sub.firstElementChild;sec.classList.toggle('on',!!on);$('.ih2',sec).setAttribute('aria-expanded',!!on);
   /* 高さは今の値から動かす（開く途中で閉じても、その位置から戻る） */
   const cur=sub.getBoundingClientRect().height,to=on?inner.scrollHeight:0;sub.style.transition='none';sub.style.height=cur+'px';sub.offsetWidth;sub.style.transition='';sub.style.height=to+'px';
   clearTimeout(sub._t);sub._t=setTimeout(()=>{if(sec.classList.contains('on'))sub.style.height='auto'},RMS?0:460)});
  if(OPENI)setTimeout(()=>{const sec=$('#pg [data-int="'+OPENI+'"]');if(!sec)return;const pg=$('#pg'),r=sec.getBoundingClientRect(),wr=$('#pgw').getBoundingClientRect(),need=r.top+sec.scrollHeight-(wr.bottom-110);if(need>0)pg.scrollBy({top:Math.min(need+20,r.top-wr.top-10),behavior:RMS?'auto':'smooth'})},200)}
document.addEventListener('click',e=>{const b=e.target.closest('.avb[data-perm]');if(!b)return;e.stopPropagation();e.preventDefault();vib(6);if(IS_APK){const k=b.dataset.perm;if(k==='cal')NV.requestCalendar();else NV.openSettings(k)}},true);
/* ── 各画面：章に分け、上の目次で飛ぶ。くわしい設定は章ごと ── */
const SECT={
  home:[['並び',['grid','padX','dropMode','lock']],['時計',['clock','l:時計の字','ckSize','ckWt','ckPos','ckDate','ckLs','ckCol']],['ドック',['dockOn','dockN','dockBg','dockOp','dockH','dockB','dockM','dockPg']],['ページ',['pgLoop','dotSt','dotPos','homePg']],['編集',['gridShow','gridSt','gridDrag','edit']]],
  theme:[['色',['dyn','dyn:edit','dynL','feel.hue','bg','bgHue']],['世界',['worlds','tod','pet','petForm','season','wx']],['素材',['feel.mat','feel.r','feel.dep','feel.hl','feel.grain']],['壁紙と背景',['panel:bg','wall','wpWorld','wpMove','amb']]],
  anim:[['基本',['ft.anim','demo','mo:edit','mo.spd','mo.bounce','mo.from']],['細かく',['mo.inertia','mo.dist','mo.op','mo.blur','mo.shadow','mo.fx','feel.sq']],['ホームの動き',['ft.folderAnim','dropFx','slotSty']],['場面と背景',['tr','trSpd','spd','trHue','trGrain']]],
  search:[['探す物',['ft.calc','ft.sconv','ft.scs','ft.sets','ft.sppl','ft.scal','ft.smemo','ft.sfold','ft.tags']],['ウェブと履歴',['seng','ft.hist','l:検索の履歴を消す']],['結果',['ft.sact']]],
  drawer:[['表示',['dview','dcols','dPos','dsort','ft.dIndex']],['上に出す物',['ft.recent','ft.sugg','ft.fav','ft.newapps']],['そのほか',['dFocus','l:隠したアプリを戻す']]],
  folder:[['見た目',['fd.bg','fd.op','fd.rad','fd.cols','fd.isz','fd.blur','fd.lab','fd.line','fd.nb']],['開き方と中身',['ft.folderAnim','ft.fsc','dHideFolder','smartN','widget']]],
  icon:[['形と大きさ',['isz','ish']],['名前と文字',['labels','lsz','txz']],['通知の数',['badge']],['絵',['ipack']]],
  notif:[['通知の数',['badge','bdShape','bdCol','bdSize','bdPos','bdRing']],['許可',['perm','l:ORBIT のアプリ情報を開く']]],
  apppop:[['役目',['ft.pop','ft.cover','ft.shutter']],['板',['popSz','popDir','popBg','popOp','popRad']]],
  glass:[['ガラス',['glasspv','lgOn','lgClear','lgLight','lgAdapt']],['屈折とぼかし',['lgRefr','blurFx']]],
  perf:[['モード',['perfmode']],['1つずつ',['q','blurFx','motion','wpMove','tilt','eco']]]};
const kOf=it=>it.k||it.x||it.cmd||('l:'+it.l);
{const b0=body;body=function(cat){const S2=SECT[cat.id];if(!S2)return b0(cat)+availNote(cat);
  const items=cat.items.map((it,i)=>[it,cat.id+'-'+i]),used=new Set(),secs=S2.map(([n,ks])=>[n,ks.map(k=>items.find(([it])=>kOf(it)===k)).filter(Boolean)]);secs.forEach(s=>s[1].forEach(x=>used.add(x)));
  const rest=items.filter(x=>!used.has(x)&&x[0].t!=='note');if(rest.length)secs.push(['そのほか',rest]);
  const notes=items.filter(x=>x[0].t==='note');
  const pack=list=>{let h='',grp='';const fl=()=>{if(grp){h+='<div class="grp">'+grp+'</div>';grp=''}};list.forEach(([it,ci])=>{const s=item(it,ci);if(!s)return;if(it.t==='note'||it.t==='x'){fl();h+=s.startsWith('<p')?s:'<div style="margin-top:10px">'+s+'</div>'}else grp+=s});fl();return h};
  const vis=secs.map(([n,l])=>[n,l.filter(([it])=>!(it.apk&&!IS_APK))]).filter(([n,l])=>l.length);
  let h='<nav class="toc" aria-label="この画面の章">'+vis.map(([n],i)=>'<button data-toc="'+i+'"'+(i?'':' class="on"')+'>'+esc(n)+'</button>').join('')+'</nav>';
  vis.forEach(([n,l],i)=>{const bs=l.filter(([it])=>!it.adv),ad=l.filter(([it])=>it.adv),key=cat.id+':'+i,open=OPENADV[key]||ST.adv;
   h+='<section class="sec" data-sec="'+i+'"><h3>'+esc(n)+'</h3>'+pack(bs)+(ad.length?'<button class="adv'+(open?' on':'')+'" data-adv="'+key+'" aria-expanded="'+!!open+'">くわしく（'+ad.length+'）<i></i></button>'+(open?pack(ad):''):'')+'</section>'});
  if(notes.length)h+='<div class="notes">'+notes.map(([it,ci])=>item(it,ci)).join('')+'</div>';
  return h+availNote(cat)}}
function availNote(cat){if(IS_APK)return '';const n=cat.items.filter(it=>it.apk).length;return n?'<p class="avn"><b>アプリ版だけの設定が '+n+' 個</b>あります（'+cat.items.filter(it=>it.apk).map(it=>esc(it.l)).join('・')+'）。ブラウザ版では出していません</p>':''}
function secGo(name){const i=$$('#pg .sec h3').findIndex(h=>h.textContent===name);const s=$('#pg [data-sec="'+i+'"]');if(!s)return;const pg=$('#pg'),off=s.getBoundingClientRect().top-$('#pgw').getBoundingClientRect().top-56;pg.scrollBy({top:off,behavior:RMS?'auto':'smooth'})}
document.addEventListener('click',e=>{const b=e.target.closest('[data-toc]');if(!b)return;e.stopPropagation();vib(4);const s=$('#pg [data-sec="'+b.dataset.toc+'"]');if(!s)return;const pg=$('#pg'),off=s.getBoundingClientRect().top-$('#pgw').getBoundingClientRect().top-56;pg.scrollBy({top:off,behavior:RMS?'auto':'smooth'})},true);
/* 目次：いま見ている章に印 */
$('#pg').addEventListener('scroll',()=>{const toc=$('#pg .toc');if(!toc)return;const top=$('#pgw').getBoundingClientRect().top+90;let cur=0;$$('#pg .sec').forEach((s,i)=>{if(s.getBoundingClientRect().top<top)cur=i});const bs=$$('button',toc);bs.forEach((b,i)=>b.classList.toggle('on',i===cur));const on=bs[cur];if(on&&toc.dataset.c!==String(cur)){toc.dataset.c=cur;toc.scrollTo({left:on.offsetLeft-20,behavior:RMS?'auto':'smooth'})}},{passive:true});
/* ── 使える所・使えない所 ── ブラウザ版では Android の設定へ飛ぶ行を押せない形に。許可が要る物は印 */
{const j0=X.jump;X.jump=()=>{const h=j0();return IS_APK?h:h.replace(/<button class="row" data-jump="[a-z]+"/g,m=>m.replace('class="row"','class="row na" disabled aria-disabled="true"')).replace(/<span class="go"><\/span>/g,'<span class="avb">アプリ版</span>')}}
const NEED={badge:'notif','ft.scal':'cal'};
{const i0=item;item=function(it,ci){let s=i0(it,ci);if(!s||!it.k||!NEED[it.k])return s;const k=NEED[it.k],ok=IS_APK&&(k==='notif'?PST.notif:PST.cal),lab=IS_APK?(ok?'':'許可が要る'):'アプリ版で許可';if(!lab)return s;return s.replace(/(<b>[^<]*)(<\/b>)/,'$1<span class="avb'+(IS_APK?' w':'')+'"'+(IS_APK?' data-perm="'+(k==='notif'?'notif-access':'cal')+'"':'')+'>'+lab+'</span>$2')}}
/* ── 立ち上がり：ホームの絵が下から上がり、札と線が順に出る ── */
function intro(){if(RMS)return;const ph=$('#phone');if(HERO.on&&ph)ph.animate([{transform:'translateY(40px) scale(.9)',opacity:0},{transform:'none',opacity:1}],{duration:620,easing:'cubic-bezier(.22,1,.36,1)'});
  $$('#pg .now .tk,#pg .ints .in').forEach((n,i)=>n.animate([{transform:'translateY(14px)',opacity:0},{transform:'none',opacity:1}],{duration:460,delay:120+i*35,easing:'cubic-bezier(.22,1,.36,1)',fill:'backwards'}))}
/* ── ホームから「この部品」へ（ob:stgo = part:dock など）── */
{const g0=stGo;stGo=function(){let g=null;try{g=localStorage.getItem('ob:stgo')}catch(_){}if(!g||!/^part:/.test(g))return g0();try{localStorage.removeItem('ob:stgo')}catch(_){}const p=g.slice(5);closeDlg();QRY='';fxEnd();if(INS.on)inspClose(true);NAV=['top'];draw();$('#pg').scrollTop=0;const go=()=>inspOpen(PARTS[p]?p:'wall');if(PVREADY&&PRT)go();else{let n=0;const w=setInterval(()=>{if((PVREADY&&PRT)||++n>25){clearInterval(w);go()}},120)}return true}}
{const o0=window.ORBIT_N.on;window.ORBIT_N.on=function(t,j){o0.call(this,t,j);if(t==='resume')stGo()}}
addEventListener('storage',e=>{if(e.key==='ob:stgo'&&e.newValue)stGo()});
addEventListener('resize',()=>{if(INS.on){const to=camOf(INS.p,INS.r);INS.cam={a:{x:0,y:0,z:1},b:to,k:1};camSet(to)}});
Object.defineProperty(window.STUDIO,"PRT",{get:()=>PRT});Object.assign(window.STUDIO,{partsSoon,calloutDraw,pvAsk,PARTS,INT,inspOpen,inspClose,INS,HERO,intToggle,secGo,pickAt});
if(!stGo())draw();intro();
