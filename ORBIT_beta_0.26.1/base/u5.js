/* ── 0.8.1：実機の結果を受けた直し ── ウィジェットが縮む（feel.js の remark）／ウィジェットを編集・一覧・板の上に出さない／毎コマの位置読み取りをやめる／触っている間は背景を描かない／ぼかしを初期オフ／編集中は隣のページを見せない／設定を4つに分ける ── */
{if(S.blurFx==null)S.blurFx=IS_APK?0:1}
/* ウィジェットの場所は計算で出す（画面の読み取りをしない）。動いている間だけ回す */
let WIDLE=0;
wSync=function(){WRAF=0;if(!IS_APK||!NV.widgetLayout)return;const R=[];let any=false;for(let p=0;p<S.pages.length;p++){const pg=S.pages[p];for(let i=0;i<pg.length;i++){const x=pg[i];if(!x||x.t!=='w')continue;any=true;if(x.err)continue;const pd=Math.max(0,Math.min(30,+x.pad||0)),c=cellXY(p,i),X=c.x-PX.v+5+(x.ox||0)+pd,w=G.cw*(x.w||1)-10-pd*2;if(X+w<-4||X>W+4)continue;R.push({awid:x.awid,z:+x.z||0,x:Math.round(X),y:Math.round(c.y+4+(x.oy||0)+pd),w:Math.round(w),h:Math.round(G.ch*(x.h||1)-8-pd*2)})}}R.sort((a,b)=>a.z-b.z);
  if(!any&&!WSIG)return;const sh=$('#sheet'),fo=$('#fold'),zo=$('#zoom'),wp=$('#wpick');const show=!EDIT&&!DRAG&&!SZ&&DY.v>.97&&!(typeof PANEL!=='undefined'&&PANEL)&&!(sh&&sh.style.display==='block')&&!(fo&&fo.style.display==='block')&&!(zo&&zo.style.display==='block')&&!(wp&&wp.style.display==='flex')&&!$('#ask')&&!$('#onb')&&!$('#perm')&&!$('#memo')&&!$('#ntp')&&!/lay-/.test(document.documentElement.className)&&!$('.lsh')&&!$('.fl')&&!$('#cwed')&&!$('#wed')&&!$('#gts')&&!$('#selbar.on')&&!NB.classList.contains('on')&&$('#menu').style.display!=='block'&&!document.hidden;
  const sig=JSON.stringify(R)+show;if(sig!==WSIG){WSIG=sig;WIDLE=0;NV.widgetLayout(JSON.stringify(show?R:[]),show,show)}else WIDLE++;if(any&&WIDLE<40)WRAF=requestAnimationFrame(wSync);else if(!any)WSIG=''};
/* 0.26：前は 0.6 秒ごとに「40コマ回す」を入れ直していたので、ウィジェットがあると実際は毎コマ回っていた。今は触った時・ページを変えた時だけ40コマ回し、ほかは1秒に1回だけ位置と表示を確かめる（変わっていればその時に回す） */
{const k=()=>{WIDLE=0;wKick()};['pointerdown','pointermove','pointerup','pointercancel'].forEach(t=>addEventListener(t,k,true));setInterval(()=>{if(!WRAF&&!document.hidden&&IS_APK)wSync()},1000);const g0=goPage;goPage=function(i,v){g0(i,v);k()}}
/* ぼかし（重い）を切れるように。アプリ版の初期は切 */
{const a0=applyFeel;applyFeel=function(){a0();$('#app').classList.toggle('nb',!S.blurFx)}}
{const d=Object.getOwnPropertyDescriptor(PN.world,1),g0=d.get;Object.defineProperty(PN.world,1,{configurable:true,get(){const a=g0();if(OPEN.perf){const i=a.findIndex(r=>r[0]==='q');a.splice(i+1,0,['blurFx','板のぼかし（切ると軽い）','sw'])}return a}})}
/* 編集中：取り消しの場所をホームの外（上）に */
{const h0=histShow;histShow=function(k){h0(k);if(EDIT)setTimeout(()=>{const r=home.getBoundingClientRect();HB.style.top=Math.max(2,r.top-34)+'px'},380);else HB.style.top=''}}
/* ホームの設定を4つに分ける */
let STAB=0;const TABS=[['見た目',['グリッド','アイコンの大きさ','名前','通知の数','時計','ドック','余白','マス目']],['操作',['下へ払う','2回押す','ロック','ホームアプリ','通知へのアクセス','下スワイプ']],['ページと控え',['ページ','控え','書き出','読み込']],['このアプリ',['使い方','最初に戻す','初期','版']]];
{const s0=settings;settings=function(){s0();const b=$('#sbox');let bar=$('.stab',b);if(!bar){bar=el('<div class="stab"></div>');b.insertBefore(bar,b.firstElementChild&&b.firstElementChild.tagName==='H3'?b.firstElementChild.nextSibling:b.firstChild)}bar.innerHTML=TABS.map((t,i)=>'<button data-st="'+i+'" class="'+(i===STAB?'on':'')+'">'+t[0]+'</button>').join('');
  $$('.grp',b).forEach(g=>{const tx=g.textContent;let k=3;for(let i=0;i<TABS.length;i++)if(TABS[i][1].some(w=>tx.includes(w))){k=i;break}if(g.classList.contains('u3')&&tx.includes('ページ目'))k=2;if(g.classList.contains('u2')&&tx.includes('毎日'))k=2;if(g.classList.contains('u2')&&tx.includes('下へ払う'))k=1;if(g.classList.contains('u4')&&tx.includes('手動'))k=2;g.style.display=g.style.display==='none'&&!g.dataset.tb?'none':(g.dataset.tb='1',k===STAB?'':'none')})}}
$('#sbox').addEventListener('click',e=>{const b=e.target.closest('[data-st]');if(!b)return;e.stopPropagation();STAB=+b.dataset.st;vib(5);settings();$('#sbox').scrollTop=0},true);
applyFeel();
Object.assign(window.FX,{get STAB(){return STAB}});
