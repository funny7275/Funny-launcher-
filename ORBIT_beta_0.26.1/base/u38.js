/* ── 0.29：触って選ぶ（ホームの「部品」を、Studio とホームの編集で同じ名前・同じ考えで扱う）──
   ・部品：壁紙・背景（wall）／時計（clock）／アイコン（icon）／フォルダ（folder）／ドック（dock）／ウィジェット（widget）／ページの印（page）
   ・Studio のプレビュー（?preview=1）：Studio から「この点は何？」と聞かれたら、部品の名前と場所を返す（保存はしない）
   ・ホームの編集：指を置いた所の部品に輪と名前が出る → 離すとその部品の調整が下から出る。調整の板から「Studio で詳しく」で、Studio の同じ部品へ */
const HPN={wall:'壁紙・背景',clock:'時計',icon:'アイコン',folder:'フォルダ',dock:'ドック',widget:'ウィジェット',page:'ページ'};
function partAt(x,y){let n=null;try{n=document.elementFromPoint(x,y)}catch(_){}
  if(!n)return{p:'wall',el:null};
  const ck=n.closest&&n.closest('#clock');if(ck&&S.clock)return{p:'clock',el:ck};
  {const d=$('#dots');if(d&&d.offsetParent){const r=d.getBoundingClientRect();if(r.width&&y>=r.top-14&&y<=r.bottom+14&&x>=r.left&&x<=r.right&&!(n.closest&&n.closest('.it')))return{p:'page',el:d}}}
  const it=n.closest&&n.closest('.it');
  if(it&&it.closest('#dock'))return{p:'dock',el:$('#dockbg')&&$('#dockbg').getBoundingClientRect().width?$('#dockbg'):$('#dock')};
  if(it&&it._it){const t=it._it.t;return{p:t==='f'?'folder':(t==='w'||t==='o')?'widget':'icon',el:t==='a'||t==='f'?($('.ic',it)||it):it}}
  if(n.closest&&n.closest('#dockbg,#dock'))return{p:'dock',el:$('#dockbg').getBoundingClientRect().width?$('#dockbg'):$('#dock')};
  /* 時計の文字の周り（すき間）も時計として拾う */
  const c=$('#clock');if(S.clock&&c&&c.offsetParent){const r=c.getBoundingClientRect();if(r.width&&x>=r.left-8&&x<=r.right+8&&y>=r.top-8&&y<=r.bottom+8)return{p:'clock',el:c}}
  return{p:'wall',el:null}}
const rectOf=el=>{if(!el)return{x:0,y:0,w:innerWidth,h:innerHeight};const r=el.getBoundingClientRect();return{x:Math.round(r.left),y:Math.round(r.top),w:Math.round(r.width),h:Math.round(r.height)}};
/* 今の画面に見えている、部品ごとの代表の場所（Studio の「名前の札」用） */
function partsMap(){const o={},vis=n=>{if(!n)return false;const r=n.getBoundingClientRect();return r.width>2&&r.height>2&&r.bottom>0&&r.top<innerHeight&&r.right>0&&r.left<innerWidth};
  const c=$('#clock b')||$('#clock');if(S.clock&&vis(c))o.clock=rectOf(c);
  const d=$('#dockbg');if(vis(d))o.dock=rectOf(d);else if(vis($('#dock')))o.dock=rectOf($('#dock'));
  for(const n of $$('#pages .it')){if(!vis(n)||!n._it)continue;const t=n._it.t,k=t==='f'?'folder':(t==='w'||t==='o')?'widget':'icon';if(!o[k])o[k]=rectOf(k==='widget'?n:($('.ic',n)||n))}
  if(vis($('#dots')))o.page=rectOf($('#dots'));o.wall=rectOf(null);return o}
if(PREVIEW){
  /* Studio で「フォルダ」を選んだ間は、フォルダを開いたままにして見た目を映す */
  {const d0=demo;demo=function(d){if(d==='fopen'){let f=null;S.pages.forEach(p=>p.forEach(x=>{if(!f&&x&&x.t==='f')f=x}));if(!f&&typeof APPS!=='undefined'&&APPS.length)f={t:'f',fid:-7,name:'見本のフォルダ',hue:S.feel.hue,apps:APPS.slice(0,9).map(x=>x.id).filter(id=>BY[id])};if(f&&!FO)openFolder(f);return}if(d==='fclose'){if(FO)closeFolder();return}return d0(d)}}
  {const l0=loadState;loadState=function(o){const r=l0(o);if(typeof fdApply==='function')fdApply();if(FO&&typeof drawFolder==='function')drawFolder();return r}}}
if(PREVIEW){addEventListener('message',e=>{const m=e.data||{};if(m.t==='pick'){const r=partAt(m.x,m.y);try{parent.postMessage({t:'picked',id:m.id,p:r.p,r:rectOf(r.el)},'*')}catch(_){}}else if(m.t==='parts'){try{parent.postMessage({t:'parts',id:m.id,parts:partsMap()},'*')}catch(_){}}})}
/* ── ホームの編集 ── */
if(!PREVIEW){
  /* 部品ごとの調整（0.2 の「その場編集」の板を、部品ごとに揃える。値の名前は Studio と同じ） */
  PN.dock=['ドック',[['dockBg','ドックの板','sw'],['dockH','高さ','seg',[[70,'低い'],[86,'ふつう'],[104,'高い']]],['dockB','位置（下から）','seg',[[6,'下につける'],[18,'ふつう'],[40,'浮かせる'],[72,'もっと上']]],['dockOp','板の濃さ','seg',[[0,'なし'],[50,'うすい'],[100,'ふつう']]],['lgOn','Liquid Glass','sw'],['lgClear','ガラスの透け具合','rng',0,100,5]]];
  PN.widget=['ウィジェット',[['wFrameDef','新しく置くウィジェットに素材の枠','sw'],['stkSwipe','スタックを上下に払って切り替える','sw'],['stackSec','スタックを自動でめくる','seg',[[0,'めくらない'],[10,'10秒'],[30,'30秒'],[60,'1分']]]]];
  PN.page=['ページ',[['pgLoop','ページをループする','sw'],['dotSt','ページの印','seg',[['dots','点'],['line','線'],['num','数字'],['name','名前'],['none','なし']]],['gridShow','編集中にマス目を見せる','sw'],['lock','配置をロック','sw']]];
  /* 板の上に「どの部品か」と Studio への入口 */
  const PIC={wall:'M4 5h16v14H4zM4 15l5-4 4 3 3-2 4 3',clock:'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM12 8v4l3 2',icon:'M8 4h8a4 4 0 0 1 4 4v8a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4V8a4 4 0 0 1 4-4z',folder:'M3 7h6.5l2 2H21v10H3z',dock:'M3 15h18v5H3zM7 17.5h.01M12 17.5h.01M17 17.5h.01',widget:'M4 4h7v7H4zM13 4h7v4h-7zM13 10h7v10h-7zM4 13h7v7H4z',page:'M8 12h.01M12 12h.01M16 12h.01',feel:'M12 3l8 4.5v9L12 21l-8-4.5v-9z'};
  const P2K={clock:'clock',icon:'icon',dock:'dock',bg:'wall',world:'wall',widget:'widget',page:'page',feel:'glass'};PIC.glass=PIC.feel;
  let PTN=null,PTEL=null;
  const ring=()=>{let r=$('#ptRing');if(!r){r=el('<div id="ptRing" aria-hidden="true"><b></b></div>');$('#app').appendChild(r)}return r};
  function ringTo(el,p,on){const r=ring();if(!on||!el){r.classList.remove('on');return}const b=el.getBoundingClientRect?el.getBoundingClientRect():el;r.style.left=(b.left-6)+'px';r.style.top=(b.top-6)+'px';r.style.width=(b.width+12)+'px';r.style.height=(b.height+12)+'px';r.style.setProperty('--rr',p==='icon'||p==='folder'?'26%':p==='dock'?'34px':'22px');$('b',r).textContent=HPN[p]||'';r.classList.toggle('up',!PANEL&&b.top>innerHeight*.5);r.classList.add('on');r.dataset.p=p}
  /* 指を置いた所の部品を、離す前から見せる */
  document.addEventListener('pointerdown',e=>{if(!EDIT||PANEL||SELM||e.target.closest('#edit,#edtop,#selbar,#panel,.lsh,#menu,#sheet'))return;const h=partAt(e.clientX,e.clientY);if(h.p==='wall'){ringTo(null);return}ringTo(h.el,h.p,true)},true);
  ['pointerup','pointercancel'].forEach(t=>document.addEventListener(t,()=>{if(!PANEL)setTimeout(()=>{if(!PANEL)ringTo(null)},160)},true));
  document.addEventListener('pointermove',e=>{const r=$('#ptRing');if(r&&r.classList.contains('on')&&!PANEL&&DRAG)ringTo(null)},true);
  /* 押した部品の調整を出す（フォルダは見た目の板、ウィジェットとページの印は新しい板） */
  {const t0=editTap;editTap=function(e){if(SELM||PANEL)return t0(e);const h=partAt(e.clientX,e.clientY);PTEL=h.el;PTN=h.p;
    if(h.p==='folder'){const it=h.el&&h.el.closest('.it');if(it&&it._it){vib(6);openFolder(it._it);setTimeout(()=>{if(typeof fdEdit==='function')fdEdit()},260);return}}
    if(h.p==='widget'||h.p==='page'||h.p==='dock'||h.p==='clock'||h.p==='icon'){vib(6);panel(h.p);return}
    return t0(e)}}
  /* 板の見出し：部品の絵・名前・「Studio で詳しく」 */
  {const p0=panel;panel=function(kind){p0(kind);const p=$('#panel'),hd=$('.ph',p);if(!hd)return;let ic=$('.pti',hd);if(!ic){ic=el('<i class="pti" aria-hidden="true"></i>');hd.insertBefore(ic,hd.firstChild)}ic.innerHTML='<svg viewBox="0 0 24 24"><path d="'+(PIC[P2K[kind]]||PIC.feel)+'"/></svg>';
    let g=$('[data-ptgo]',hd);if(!g){g=el('<button class="ptgo" data-ptgo>Studio で詳しく</button>');hd.insertBefore(g,$('[data-p]',hd))}g.dataset.ptgo=P2K[kind]||'';g.style.display=P2K[kind]?'':'none';
    const pk=P2K[kind];setTimeout(()=>{if(PANEL!==kind)return;let n=pk==='dock'?$('#dockbg'):pk==='clock'?$('#clock b'):pk==='page'?$('#dots'):(pk==='icon'||pk==='widget')&&PTEL&&PTEL.isConnected?PTEL:null;if(n&&n.getBoundingClientRect().width)ringTo(n,pk,true);else ringTo(null)},380)}}
  {const c0=closePanel;closePanel=function(){const r=c0();ringTo(null);return r}}
  document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-ptgo]');if(!b)return;e.stopPropagation();vib(8);try{localStorage.setItem('ob:stgo','part:'+b.dataset.ptgo)}catch(_){}openStudio()},true);
  {const s0=setEdit;setEdit=function(on){s0(on);if(!on)ringTo(null)}}
  /* ホームの設定の板にも、同じ部品の入口（押すと編集に入り、その部品の調整が出る）*/
  const HP=[['clock','時計'],['icon','アイコン'],['dock','ドック'],['bg','壁紙'],['page','ページ'],['widget','ウィジェット'],['feel','手ざわり']];
  {const t0=settings;settings=function(){t0();const b=$('#sbox');if(!b||$('.hprt',b))return;const r=el('<div class="hprt"><p>その場で変える<small>ホームを見ながら</small></p><div>'+HP.map(([k,n])=>'<button data-hpart="'+k+'"><i><svg viewBox="0 0 24 24"><path d="'+(PIC[P2K[k]]||PIC.feel)+'"/></svg></i>'+n+'</button>').join('')+'</div></div>');const st=$('.qt',b)||$('.stab',b);b.insertBefore(r,st||b.children[1]||null)}}
  $('#sbox').addEventListener('click',e=>{const b=e.target.closest('[data-hpart]');if(!b)return;e.stopPropagation();vib(6);const k=b.dataset.hpart;closeSheet();setEdit(true);setTimeout(()=>{panel(k);const el2=k==='dock'?$('#dockbg'):k==='clock'?$('#clock b'):k==='page'?$('#dots'):null;PTEL=null},360)},true);
}
Object.assign(window.FX,{partAt,partsMap,HPN});
