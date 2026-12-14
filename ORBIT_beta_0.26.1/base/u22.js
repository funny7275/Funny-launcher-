/* ── 0.20：配置と編集（第3弾 その1）──
   ・編集を「やめる」（入った時の配置に戻す）／「できた」
   ・複数選ぶ → まとめて運ぶ・ページへ移す・フォルダにする・外す
   ・置く先にアイコンがある時：よける／入れ替える／重ねるとフォルダ
   ・マス目：線／点、運んでいる時も出す
   ・ページ：複製・名前・ループ・インジケーター（点・線・数字・名前・なし／ドックの上・画面の上） */
{const D0={dropMode:'push',gridSt:'line',gridDrag:1,pgLoop:0,dotSt:'dots',dotPos:'dock',pgName:{}};Object.keys(D0).forEach(k=>{DEFS[k]=JSON.parse(JSON.stringify(D0[k]));if(S[k]==null)S[k]=JSON.parse(JSON.stringify(D0[k]))})}
const pgNm=i=>(S.pgName||{})[i]||'';
/* ---------- 置ける所を探す（そのページから先、無ければ新しいページ） ---------- */
function putFree(it,p0,after){const w=it.w||1,h=it.h||1;for(let p=Math.max(0,p0);p<S.pages.length;p++){const a=S.pages[p],st=p===p0&&after!=null?after:0,order=[];for(let i=st;i<a.length;i++)order.push(i);for(let i=0;i<st&&i<a.length;i++)order.push(i);for(const i of order){if(a[i])continue;if(w===1&&h===1){a[i]=it;return p}const t=a.slice();if(i%S.cols+w<=S.cols&&Math.floor(i/S.cols)+h<=rowsOf(p)&&placeBig(t,p,i,it)){S.pages[p]=t;return p}}}
  S.pages.push(cells(S.pages.length));const p=S.pages.length-1;if(w===1&&h===1){S.pages[p][0]=it;return p}const t=S.pages[p].slice();if(placeBig(t,p,0,it)){S.pages[p]=t;return p}S.pages.pop();return -1}
const takeOut=L=>{const set=new Set(L),keys=new Set(L.map(uid));S.pages=S.pages.map(p=>p.map(x=>x&&(set.has(x)||x.t==='s'&&keys.has(x.of))?null:x));S.dock=S.dock.filter(x=>!set.has(x))};
/* ---------- 編集に入った時の配置を覚える → 「やめる」で戻す ---------- */
let EDS=null;
const EDT=el('<div id="edtop"><button data-et="cancel">やめる</button><button data-et="sel">選ぶ</button></div>');$('#app').appendChild(EDT);
{const s0=setEdit;setEdit=function(on){if(on&&!EDIT)EDS={l:laySig(),pw:JSON.stringify(S.pwp||{}),pn:JSON.stringify(S.pgName||{})};if(!on){selEnd(true);EDS=on?EDS:null}s0(on);EDT.classList.toggle('on',!!on);gridDraw()}}
function edChanged(){return !!EDS&&(EDS.l!==laySig()||EDS.pn!==JSON.stringify(S.pgName||{})||EDS.pw!==JSON.stringify(S.pwp||{}))}
function edCancel(){if(!EDS){setEdit(false);return}if(!edChanged()){setEdit(false);toast('何も変えていません');return}
  w2Ask('編集をやめて、入った時の配置に戻しますか？',[['元に戻して終わる',()=>{const E=EDS,o=JSON.parse(E.l);HIST.push(laySig());HIST=HIST.slice(-10);REDO=[];S.pages=o.p;S.dock=o.d;S.pwp=JSON.parse(E.pw);S.pgName=JSON.parse(E.pn);prune();save();setEdit(false);render(true);goPage(Math.min(CUR,S.pages.length-1));if(typeof wpStyle==='function')wpStyle();histShow(true);toast('入った時の配置に戻しました（↶ でもう一度戻せます）')}],['続ける',()=>{}]])}
EDT.addEventListener('click',e=>{const b=e.target.closest('[data-et]');if(!b)return;vib(6);if(b.dataset.et==='cancel')edCancel();else if(SELM)selEnd();else selStart()});
/* ---------- 複数選ぶ ---------- */
let SELM=false,SEL=[];
const SB=el('<div id="selbar"><p><b>0</b> 個を選んでいます<small>アイコンを押して選ぶ・長押しで、選んだ物をまとめて運べます</small></p><div><button data-sb="page">ページへ移す</button><button data-sb="fold">フォルダにする</button><button data-sb="all">このページを全部</button><button data-sb="rm" class="dng">外す</button><button data-sb="end" class="pri">終わる</button></div></div>');$('#app').appendChild(SB);
function selStart(){SELM=true;SEL=[];$('#app').classList.add('selm');EDT.querySelector('[data-et=sel]').textContent='選ぶのをやめる';selDraw()}
function selEnd(quiet){SELM=false;SEL=[];$('#app').classList.remove('selm');const b=EDT.querySelector('[data-et=sel]');if(b)b.textContent='選ぶ';selDraw()}
function selDraw(){ELS.forEach(n=>n.classList.toggle('msel',SELM&&SEL.includes(n._it)));SB.classList.toggle('on',SELM);$('b',SB).textContent=SEL.length;SB.querySelectorAll('[data-sb=page],[data-sb=fold],[data-sb=rm]').forEach(b=>b.disabled=!SEL.length);SB.querySelector('[data-sb=fold]').disabled=SEL.filter(x=>x.t==='a').length<2}
{const r0=render;render=function(a,b){r0(a,b);if(SELM){SEL=SEL.filter(x=>S.pages.some(p=>p.includes(x))||S.dock.includes(x));selDraw()}}}
{const t0=editTap;editTap=function(e){if(!SELM)return t0(e);let hit=null;for(const n of ELS.values()){const r=n.getBoundingClientRect();if(r.width&&e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom){hit=n;break}}if(!hit)return;const it=hit._it;vib(5);SEL=SEL.includes(it)?SEL.filter(x=>x!==it):SEL.concat(it);selDraw();if(!RM&&SEL.includes(it))(hit.querySelector('.ic')||hit).animate([{scale:'.86'},{scale:'1'}],{duration:220,easing:'cubic-bezier(.2,1.6,.4,1)'})}}
function selMove(p){if(!SEL.length)return;UNDOL=laySig();const L=SEL.slice();takeOut(L);const isNew=p>=S.pages.length;if(isNew)S.pages.push(cells(S.pages.length));let miss=0,to=p;L.forEach(it=>{const q=putFree(it,p);if(q<0)miss++;else to=Math.min(to,q)});prune();save();render();goPage(Math.min(p,S.pages.length-1));undoOffer();toast((L.length-miss)+' 個を'+(p+1)+'ページ目'+(isNew?'（新しいページ）':'')+'へ移しました'+(miss?'（'+miss+' 個は置けませんでした）':''));selEnd()}
function selFold(){const A=SEL.filter(x=>x.t==='a');if(A.length<2)return;UNDOL=laySig();const f={t:'f',fid:S.fid++,name:'フォルダ',apps:[...new Set(A.map(x=>x.id))]};let done=false;S.pages=S.pages.map(p=>p.map(x=>{if(x===A[0]){done=true;return f}return x}));if(!done)S.dock=S.dock.map(x=>x===A[0]?f:x);takeOut(A.slice(1));prune();save();render();undoOffer();toast(f.apps.length+' 個をフォルダにしました');selEnd()}
function selRm(){if(!SEL.length)return;UNDOL=laySig();const n=SEL.length;takeOut(SEL.slice());prune();save();render();goPage(Math.min(CUR,S.pages.length-1));undoOffer();toast(n+' 個をホームから外しました（アプリ自体は消えません）');selEnd()}
SB.addEventListener('click',e=>{const b=e.target.closest('[data-sb]');if(!b||b.disabled)return;vib(6);const k=b.dataset.sb;
  if(k==='end')selEnd();else if(k==='rm')selRm();else if(k==='fold')selFold();else if(k==='all'){S.pages[CUR].forEach(x=>{if(x&&x.t!=='s'&&!SEL.includes(x))SEL.push(x)});selDraw()}
  else if(k==='page')menu(b,S.pages.map((_,i)=>[(i===CUR?'✓ ':'')+(i+1)+'ページ目'+(pgNm(i)?'「'+pgNm(i)+'」':''),()=>selMove(i)]).concat([['＋ 新しいページ',()=>selMove(S.pages.length)]]))});
/* 選んだ物をまとめて運ぶ：選んだアイコンを長押しして動かすと、ほかの選んだ物も付いてくる */
{const s0=startDrag;startDrag=function(elm,e){s0(elm,e);const D=DRAG;if(!D)return;if(SELM&&SEL.includes(D.it)&&SEL.length>1){const grp=SEL.filter(x=>x!==D.it&&x.t!=='w'&&!((x.w||1)>1||(x.h||1)>1)&&x.t!=='o');if(grp.length){D.grp=grp;const set=new Set(grp);D.base.pages=D.base.pages.map(p=>p.map(x=>set.has(x)?null:x));D.base.dock=D.base.dock.filter(x=>!set.has(x));const g=$('#ghost');g.insertAdjacentHTML('beforeend','<b class="gcnt">'+(grp.length+1)+'</b>');D.tk='';moveDrag(e)}}gridDraw()}}
{const m0=moveDrag;moveDrag=function(e){m0(e);const D=DRAG;if(D&&D.grp)D.grp.forEach(x=>{const n=ELS.get(uid(x));if(n)n.style.visibility='hidden'})}}
{const e0=endDrag;endDrag=function(){const D=DRAG;e0();if(D&&D.grp){const G2=D.grp;if(D.tk==='rm'){}else if(D.tk==='full'){}else if(D.into){const t=S.pages.flat().concat(S.dock).find(x=>x&&x.t==='f'&&(x===D.into||x.apps&&x.apps.includes(D.it.id)&&x.apps.includes(D.into.id||'')));G2.forEach(x=>{if(x.t==='a'&&t)t.apps.includes(x.id)||t.apps.push(x.id);else putFree(x,CUR)})}else{let p=-1,i=-1;S.pages.forEach((pg,q)=>{const k=pg.indexOf(D.it);if(k>=0){p=q;i=k}});G2.forEach(x=>{if(p>=0)putFree(x,p,i+1);else putFree(x,CUR)})}
    ELS.forEach(n=>n.style.visibility='');prune();save();render();if(D.tk==='rm')toast((G2.length+1)+' 個をホームから外しました');selDraw()}gridDraw()}}
/* ---------- マス目：線／点。運んでいる時も ---------- */
gridDraw=(g0=>function(){const show=S.gridShow&&(EDIT||DRAG&&S.gridDrag);if(show&&!EDIT){const ed=EDIT;EDIT=true;g0();EDIT=ed}else g0();GV.classList.toggle('on',!!show);GV.classList.toggle('dot',S.gridSt==='dot')})(gridDraw);
/* ---------- ページ：複製・名前 ---------- */
function pageDup(i){if(i<0||i>=S.pages.length)return false;UNDOL=laySig();const src=S.pages[i].filter(x=>x&&x.t!=='s'),cp=x=>{const y=JSON.parse(JSON.stringify(x));if(y.t==='a')y.iid=(S.iidN=(S.iidN||1)+1);if(y.t==='f')y.fid=S.fid++;if(y.t==='o')y.oid=S.oid++;return y};let skip=0;const n=i+1;S.pages.splice(n,0,cells(n));
  const sameLen=S.pages[i].length===S.pages[n].length;if(sameLen)S.pages[i].forEach((x,k)=>{if(!x||x.t==='s')return;if(x.t==='w'){skip++;return}S.pages[n][k]=cp(x)});else src.forEach(x=>{if(x.t==='w'){skip++;return}const y=cp(x);if(putFree(y,n)!==n){takeOut([y]);skip++}});
  remark(S.pages);const sh=(o,cpv)=>{const r={};Object.keys(o||{}).forEach(k=>{k=+k;if(k<n)r[k]=o[k];else r[k+1]=o[k]});if(cpv!=null)r[n]=cpv;return r};S.pgName=sh(S.pgName,pgNm(i)?pgNm(i)+'（コピー）':undefined);if(S.pgName[n]===undefined)delete S.pgName[n];S.pwp=sh(S.pwp);if(S.homePg>=n)S.homePg++;
  save();render();goPage(n);undoOffer();toast((i+1)+'ページ目を複製しました'+(skip?'（Android のウィジェット '+skip+' 個は複製できないので外しました）':''));return true}
function pageName(i){ask((i+1)+'ページ目の名前（空にすると消えます）',pgNm(i),v=>{v=(v||'').trim().slice(0,16);if(v)S.pgName[i]=v;else delete S.pgName[i];save();dotsDraw();if(settings.open)settings()})}
{const d0=pageDel;pageDel=function(i){const ok=d0(i);if(ok){const r={};Object.keys(S.pgName||{}).forEach(k=>{k=+k;if(k<i)r[k]=S.pgName[k];else if(k>i)r[k-1]=S.pgName[k]});S.pgName=r;save();dotsDraw()}return ok}}
{const m0=pageMove;pageMove=function(i,d){const ok=m0(i,d);if(ok){const j=i+d,a=S.pgName[i],b=S.pgName[j];if(b)S.pgName[i]=b;else delete S.pgName[i];if(a)S.pgName[j]=a;else delete S.pgName[j];save();dotsDraw()}return ok}}
/* ---------- ページのループ ---------- */
{const g0=goPage;goPage=function(i,v){const n=S.pages.length;if(S.pgLoop&&!DRAG&&n>1&&typeof i==='number'){if(i<0)i=n-1;else if(i>n-1)i=0}g0(i,v);dotsDraw()}}
/* ---------- インジケーター ---------- */
let DOTK='';
function dotsDraw(){const d=$('#dots');if(!d)return;const n=S.pages.length,st=S.dotSt||'dots',k=[st,n,CUR,S.dotPos,JSON.stringify(S.pgName||{})].join('|');d.className='ds-'+st+' dp-'+(S.dotPos||'dock');d.style.visibility=n>1&&st!=='none'||st==='name'&&pgNm(CUR)?'':'hidden';if(S.dotPos==='top')d.style.top='calc(env(safe-area-inset-top) + 6px)';else d.style.top=(G.dockY-18)+'px';if(k===DOTK)return;DOTK=k;
  if(st==='num')d.innerHTML='<span>'+(CUR+1)+' / '+n+'</span>';else if(st==='name')d.innerHTML='<span>'+esc(pgNm(CUR)||(CUR+1)+'ページ目')+'</span><div>'+S.pages.map((_,i)=>'<i class="'+(i===CUR?'on':'')+'"></i>').join('')+'</div>';else d.innerHTML=S.pages.map((_,i)=>'<i class="'+(i===CUR?'on':'')+'"></i>').join('')}
{const r0=render;render=function(a,b){r0(a,b);DOTK='';dotsDraw()}}
/* ---------- ホームの設定（ページの所）に足す ---------- */
{const s0=settings;settings=function(){s0();const b=$('#sbox');b.querySelectorAll('.pgr').forEach((r,i)=>{if(r.querySelector('[data-pg2]'))return;const sp=r.querySelector('span small');if(sp&&pgNm(i))sp.insertAdjacentHTML('beforebegin','<i class="pgn">「'+esc(pgNm(i))+'」</i>');let g=r.querySelector('.pgb');if(!g){g=el('<span class="pgb"></span>');r.appendChild(g)}g.insertAdjacentHTML('afterbegin','<button data-pg2="name:'+i+'">名前</button><button data-pg2="dup:'+i+'">複製</button>')});
  const grp=b.querySelector('.grp.u3');if(grp&&!grp.querySelector('.u22')){const seg=(k,o)=>'<div class="seg u22">'+o.map(([v,t])=>'<button data-k2="'+k+'" data-v="'+v+'" class="'+(String(S[k])===String(v)?'on':'')+'">'+t+'</button>').join('')+'</div>';
    grp.insertAdjacentHTML('beforeend','<button class="row u22" data-sw2="pgLoop"><span>ページをループする<small>最後のページの次は最初のページ</small></span><span class="tg'+(S.pgLoop?' on':'')+'"></span></button><div class="row u22"><span>ページの印</span></div>'+seg('dotSt',[['dots','点'],['line','線'],['num','数字'],['name','名前'],['none','なし']])+'<div class="row u22"><span>印の場所</span></div>'+seg('dotPos',[['dock','ドックの上'],['top','画面の上']])+'<div class="row u22"><span>置く先にアイコンがある時</span></div>'+seg('dropMode',[['push','よける'],['swap','入れ替える'],['folder','重ねてフォルダ']])+'<div class="row u22"><span>マス目</span></div>'+seg('gridSt',[['line','線'],['dot','点']]))}}}
$('#sbox').addEventListener('click',e=>{const b=e.target.closest('[data-pg2],[data-k2],[data-sw2]');if(!b)return;e.stopPropagation();vib(6);const d=b.dataset;if(d.pg2){const[k,i]=d.pg2.split(':');if(k==='name'){pageName(+i);return}pageDup(+i)}else if(d.k2){S[d.k2]=d.v;if(d.k2==='dropMode')toast({push:'よける：重ねて少し待つとフォルダ',swap:'入れ替える：置いた所のアイコンと場所を交換',folder:'重ねるとすぐフォルダ（よけない）'}[d.v])}else if(d.sw2){S[d.sw2]=S[d.sw2]?0:1}save();DOTK='';dotsDraw();gridDraw();settings()},true);
{const b0=ORBIT_N.back;ORBIT_N.back=function(){if(SELM&&!$('#menu[style*="block"]')&&!$('.w2ask')){selEnd();return true}return b0.call(ORBIT_N)}}
Object.assign(window.FX,{pageDup,pageName,selStart,selEnd,selMove,selFold,selRm,edCancel,putFree,dotsDraw});Object.defineProperty(window.FX,'SEL',{get:()=>SEL,configurable:true});Object.defineProperty(window.FX,'SELM',{get:()=>SELM,configurable:true});
