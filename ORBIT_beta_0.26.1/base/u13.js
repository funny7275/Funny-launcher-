/* ── 0.13：検索の進化（第3段階）と、索引の分かりやすさ ──
   ・索引：なぞると文字が指の所で大きく膨らみ（周りも少し）、色で今の文字が分かる。その文字のアプリだけを照らし、ほかは沈める（離して少しの間残る）
   ・検索：アプリ・設定・連絡先・予定・メモ・フォルダ・部品・単位と通貨の換算・タグ。種類で絞る札。一番合うアプリには、その場で出来る操作を並べる */
S.ft=Object.assign({sppl:1,scal:1,smemo:1,sconv:1,sfold:1},S.ft);if(!S.tags)S.tags={};if(!S.fx)S.fx={};
/* ========== 索引 ========== */
let DGRP={},IDXT=0,IDXK='';
{const d0=drawDrawer;drawDrawer=function(){d0();DGRP={};if(!DIDX.innerHTML)return;let seen=!$('#dg .dh');$('#dg').querySelectorAll(':scope>*').forEach(n=>{if(n.classList.contains('dh')){if(/すべて/.test(n.textContent))seen=true;return}if(!seen)return;const a=BY[n.dataset&&n.dataset.id];if(!a)return;const k=kanaRow([...a.name][0]||'#');(DGRP[k]=DGRP[k]||[]).push(n)});idxClear(true)}}
function idxLight(k){if(IDXK===k)return;IDXK=k;const g=$('#dg'),L=DGRP[k]||[];g.classList.add('idxon');g.querySelectorAll('.idxhit').forEach(n=>n.classList.remove('idxhit'));L.forEach((n,i)=>{n.classList.add('idxhit');if(!RM)$('.ic',n).animate([{transform:'scale(1)'},{transform:'scale(1.12)'},{transform:'scale(1)'}],{duration:360,delay:Math.min(i,10)*28,easing:'cubic-bezier(.2,1.4,.4,1)'})});DBUB.innerHTML='<b>'+k+'</b><small>'+L.length+'</small>'}
function idxClear(now){clearTimeout(IDXT);const f=()=>{IDXK='';const g=$('#dg');g.classList.remove('idxon');g.querySelectorAll('.idxhit').forEach(n=>n.classList.remove('idxhit'))};if(now)f();else IDXT=setTimeout(f,1800)}
function idxEye(y){const L=[...DIDX.children];let best=null,bd=1e9;L.forEach(n=>{const r=n.getBoundingClientRect(),d=Math.abs(r.top+r.height/2-y),f=Math.max(0,1-d/60);n.style.transform=f?'translateX('+(-f*18).toFixed(1)+'px) scale('+(1+f*.9).toFixed(2)+')':'';if(d<bd){bd=d;best=n}});L.forEach(n=>n.classList.toggle('cur',n===best))}
DIDX.addEventListener('pointerdown',e=>{clearTimeout(IDXT);DIDX.classList.add('act');idxEye(e.clientY);if(DIDX._k)idxLight(DIDX._k)});
DIDX.addEventListener('pointermove',e=>{if(!DIDX._on)return;idxEye(e.clientY);if(DIDX._k)idxLight(DIDX._k);DBUB.style.top=clamp(e.clientY-28,60,H-80)+'px'});
const idxEnd=()=>{DIDX.classList.remove('act');[...DIDX.children].forEach(n=>{n.style.transform='';n.classList.remove('cur')});DIDX._k='';idxClear(false)};DIDX.addEventListener('pointerup',idxEnd);DIDX.addEventListener('pointercancel',idxEnd);
$('#dl').addEventListener('pointerdown',e=>{if(IDXK&&!DIDX._on)idxClear(true)},true);
/* ========== 検索 ========== */
const DS=el('<div id="ds"></div>');$('#dl').insertBefore(DS,$('#dg'));let SXF='all';
const tagsAll=()=>{const s={};Object.values(S.tags||{}).forEach(l=>l.forEach(t=>s[t]=(s[t]||0)+1));return Object.keys(s).sort((a,b)=>s[b]-s[a]||a.localeCompare(b,'ja'))};
const tagsOf=id=>(S.tags||{})[id]||[];
/* 単位と通貨 */
const UN=[['km','len',1000],['cm','len',.01],['mm','len',.001],['m','len',1],['キロメートル','len',1000],['センチ','len',.01],['ミリ','len',.001],['メートル','len',1],['インチ','len',.0254],['inch','len',.0254],['in','len',.0254],['フィート','len',.3048],['ft','len',.3048],['マイル','len',1609.344],['mile','len',1609.344],['mi','len',1609.344],['ヤード','len',.9144],['yd','len',.9144],
  ['kg','w',1],['キロ','w',1],['mg','w',1e-6],['g','w',.001],['グラム','w',.001],['トン','w',1000],['t','w',1000],['lbs','w',.45359237],['lb','w',.45359237],['ポンド','w',.45359237],['oz','w',.0283495],['オンス','w',.0283495],
  ['ml','v',.001],['mL','v',.001],['cc','v',.001],['リットル','v',1],['l','v',1],['L','v',1],['ガロン','v',3.785411784],['gal','v',3.785411784],
  ['km/h','sp',1/3.6],['キロ毎時','sp',1/3.6],['m/s','sp',1],['mph','sp',.44704],['ノット','sp',.514444],
  ['TB','dat',1e12],['GB','dat',1e9],['MB','dat',1e6],['KB','dat',1e3],['kB','dat',1e3],
  ['℃','tmp','C'],['°C','tmp','C'],['度','tmp','C'],['摂氏','tmp','C'],['℉','tmp','F'],['°F','tmp','F'],['華氏','tmp','F'],
  ['円','cur','JPY'],['¥','cur','JPY'],['yen','cur','JPY'],['ドル','cur','USD'],['$','cur','USD'],['usd','cur','USD'],['ユーロ','cur','EUR'],['€','cur','EUR'],['eur','cur','EUR'],['元','cur','CNY'],['人民元','cur','CNY'],['ウォン','cur','KRW'],['英ポンド','cur','GBP'],['gbp','cur','GBP']].sort((a,b)=>b[0].length-a[0].length);
const CURN={JPY:'円',USD:'ドル',EUR:'ユーロ',CNY:'元',KRW:'ウォン',GBP:'英ポンド'},UNN={len:['m','cm','km','ft','in','mi'],w:['kg','g','lb'],v:['l','ml','gal'],sp:['km/h','mph','m/s'],dat:['MB','GB'],tmp:['℃','℉']};
const unitAt=s=>{const l=s.toLowerCase();return UN.find(u=>l.startsWith(u[0].toLowerCase()))||null};
const fmtN=v=>{const a=Math.abs(v);return a>=1e9||a<1e-3&&v!==0?v.toPrecision(4):(+v.toFixed(a<1?4:a<10?3:a<1000?2:1)).toLocaleString('ja-JP',{maximumFractionDigits:4})};
const DEFT={km:['m','mi'],m:['cm','ft'],cm:['mm','in'],mm:['cm','in'],in:['cm'],ft:['m','cm'],mi:['km'],yd:['m'],kg:['g','lb'],g:['kg','oz'],lb:['kg'],oz:['g'],l:['ml','gal'],ml:['l'],gal:['l'],'km/h':['m/s','mph'],mph:['km/h'],'m/s':['km/h'],GB:['MB','TB'],MB:['GB','KB'],TB:['GB'],KB:['MB']};
function conv(raw){const s=raw.replace(/[０-９．，]/g,c=>String.fromCharCode(c.charCodeAt(0)-65248)).replace(/\s+/g,' ').trim();const m=/^(-?[\d.,]+)\s*(.+)$/.exec(s);if(!m)return null;const v=parseFloat(m[1].replace(/,/g,''));if(isNaN(v))return null;
  const u1=unitAt(m[2].trim());if(!u1)return null;let rest=m[2].trim().slice(u1[0].length).replace(/^\s*(は|を|→|->|to|in|から|で|=)?\s*/i,'');let u2=rest?unitAt(rest):null;if(rest&&!u2)return null;if(u2&&rest.slice(u2[0].length).replace(/\s*(に|で|は|へ|\?|？)?\s*$/,''))return null;if(u2&&u2[1]!==u1[1])return null;
  const dim=u1[1],out=[];
  if(dim==='tmp'){const c=u1[2]==='C'?v:(v-32)*5/9;(u2?[u2]:[UN.find(u=>u[0]===(u1[2]==='C'?'℉':'℃'))]).forEach(t=>out.push([(+(t[2]==='C'?c:c*9/5+32).toFixed(1)).toLocaleString('ja-JP'),t[0]==='度'||t[0]==='摂氏'?'℃':t[0]==='華氏'?'℉':t[0]]));return{v,u:u1[0],out}}
  if(dim==='cur'){const rate=k=>k==='JPY'?1:(S.fx[k]||0),a=u1[2],b=u2?u2[2]:(a==='JPY'?'USD':'JPY');if(!rate(a)||!rate(b))return{v,u:u1[0],need:a==='JPY'?b:a};return{v,u:u1[0],out:[[fmtN(v*rate(a)/rate(b)),CURN[b]]],cur:1}}
  const can=Object.keys(DEFT).find(x=>{const u=UN.find(y=>y[0]===x);return u&&u[1]===dim&&u[2]===u1[2]})||u1[0],base=v*u1[2],tg=u2?[u2]:(DEFT[can]||UNN[dim].filter(x=>x!==can)).slice(0,2).map(x=>UN.find(u=>u[0]===x));tg.forEach(t=>out.push([fmtN(base/t[2]),t[0]]));return{v,u:u1[0],out}}
/* 探す */
const nh=s=>norm(s).replace(/[-‐‑‒–—]/g,'');const toks=q=>q.split(/\s+/).filter(Boolean);
function memosAll(){const L=[];S.pages.forEach((p,pi)=>p.forEach(x=>{if(x&&x.t==='o'&&x.k==='memo'&&x.txt)L.push({txt:x.txt,obj:x,where:'ホーム '+(pi+1)+'ページ'})}));if(S.info)S.info.groups.forEach(g=>g.blocks.forEach(b=>{if(b.k==='memo'&&b.txt)L.push({txt:b.txt,obj:b,where:'インフォメーション'})}));Object.keys(S.ax||{}).forEach(id=>{const c=S.ax[id];if(c.memo&&BY[id])L.push({txt:c.memo,obj:null,id,where:BY[id].name+' のシャッター'})});return L}
function foldersAll(){const L=[];S.pages.forEach((p,pi)=>p.forEach(x=>{if(x&&x.t==='f')L.push({it:x,p:pi})}));(S.dock||[]).forEach(x=>{if(x&&x.t==='f')L.push({it:x,p:-1})});return L}
const PARTN={batt:'電池',music:'音楽',cal:'予定',memo:'メモ',stack:'スタック'};
let MEMOS=[],FOLDS=[];
function sxRow(k,inner,attrs){return '<button class="sr sx" data-k="'+k+'" '+attrs+'>'+inner+'</button>'}
{const d0=drawDrawer;drawDrawer=function(){const raw=$('#q input').value.trim();d0();DS.innerHTML='';MEMOS=[];FOLDS=[];
  if(!raw){const T=tagsAll();if(T.length&&S.ft.tags!==0)DS.innerHTML='<div class="sxt"><span>タグ</span>'+T.slice(0,16).map(t=>'<button data-tag="'+esc(t)+'">#'+esc(t)+'</button>').join('')+'</div>';SXF='all';sxFilter();return}
  const tk=toks(raw),tagT=tk.filter(t=>t[0]==='#'||t[0]==='＃').map(t=>t.slice(1)),word=tk.filter(t=>t[0]!=='#'&&t[0]!=='＃'),nq=norm(word.join(' '));let top='',rows='';
  /* タグ */
  if(tagT.length){const T=tagsAll(),ms=tagT.map(t=>t?T.filter(x=>norm(x).startsWith(norm(t))):[]);const A=APPS.filter(a=>ms.every(m=>m.some(t=>tagsOf(a.id).includes(t)))&&(!nq||norm(a.name).includes(nq)));
    top+='<div class="sxh">タグ '+ms.map((m,i)=>'<b>#'+esc(m[0]||tagT[i])+'</b>').join(' ')+(ms.some(m=>m.length>1)?'<small>（'+ms.flatMap(m=>m.slice(1)).slice(0,4).map(t=>'#'+esc(t)).join(' ')+' も）</small>':'')+'</div>'+(A.length?'<div class="iap sxa" data-k="app">'+A.map(a=>'<div class="da" data-id="'+esc(a.id)+'">'+icoH(a)+'<em>'+esc(a.name)+'</em></div>').join('')+'</div>':'<p class="i0 sxn">そのタグのアプリはありません。一覧でアプリを長押し →「タグ…」で付けられます</p>');
    $('#dg').innerHTML='';$('#none').style.display='none';drawDrawer.top=A[0]}
  /* 一番合うアプリ：その場で出来る事 */
  if(!tagT.length){const f=$('#dg .da');drawDrawer.top=f?BY[f.dataset.id]:undefined}const a0=drawDrawer.top;if(a0&&!tagT.length&&S.ft.sact!==0){const sc=shortcuts(a0),f=(S.favs||[]).includes(a0.id);top+='<div class="sxb" data-k="app"><div class="sxbh">'+icoH(a0)+'<b>'+esc(a0.name)+'</b>'+(tagsOf(a0.id).length?'<i>'+tagsOf(a0.id).map(t=>'#'+esc(t)).join(' ')+'</i>':'')+'</div><div class="sxbc"><button data-xa="open" class="on">開く</button><button data-xa="info">アプリ情報</button>'+(sc.length?'<button data-xa="sc">ショートカット '+sc.length+'</button>':'')+'<button data-xa="home">ホームに置く</button><button data-xa="fav">'+(f?'★ お気に入り':'☆ お気に入り')+'</button><button data-xa="tag">タグ</button>'+(S.ft.pop!==0?'<button data-xa="pop">操作の設定</button>':'')+'</div></div>'}
  /* 換算 */
  if(S.ft.sconv!==0){const c=conv(raw);if(c){if(c.need)top+=sxRow('conv','<b>'+esc(raw)+'</b><span>1 '+CURN[c.need]+' が何円かを入れると換算できます（ORBIT はネットにつながらないので、レートは自分で入れます）</span>','data-fx="'+c.need+'"');else top+=sxRow('conv','<b>'+c.out.map(o=>esc(o[0])+' '+esc(o[1])).join('　')+'</b><span>'+esc(fmtN(c.v)+' '+c.u)+' の換算'+(c.cur?'（1 '+Object.keys(S.fx).filter(k=>S.fx[k]).map(k=>CURN[k]+' = '+S.fx[k]+' 円').join('・')+'。押すとレートを直せます）':'（押すと写します）')+'</span>',c.cur?'data-fx="'+(c.u&&UN.find(u=>u[0]===c.u)[2]==='JPY'?'USD':UN.find(u=>u[0]===c.u)[2])+'"':'data-copy="'+esc(c.out[0][0].replace(/,/g,''))+'"')}}
  if(nq){
    /* 言葉をまたぐ：「設定 wi-fi」「ブラウザ シークレット」 */
    if(word.length>1){const w2=word.filter(t=>t!=='設定'&&t!=='せってい');SETS.filter(s=>S.ft.sets!==0&&w2.every(t=>nh(s[0]+' '+s[1]).includes(nh(t)))&&!DX.querySelector('[data-set="'+s[2]+'"]')).slice(0,3).forEach(s=>rows+='<button class="sr" data-set="'+s[2]+'"><b>'+s[0]+'</b><span>Android の設定</span></button>');
      const ap=APPS.find(a=>norm(a.name).includes(norm(word[0])));if(ap&&S.ft.scs!==0){const rest=word.slice(1).map(norm);shortcuts(ap).filter(s=>rest.every(t=>norm(s.label).includes(t))).slice(0,3).forEach(s=>rows+='<button class="sr" data-sc="'+esc(ap.id)+'" data-sid="'+esc(s.id)+'"><b>'+esc(ap.name)+' ▸ '+esc(s.label)+'</b><span>ショートカット</span></button>')}}
    /* フォルダ */
    if(S.ft.sfold!==0){FOLDS=foldersAll().filter(f=>norm(f.it.name||'').includes(nq)||f.it.apps.some(id=>BY[id]&&norm(BY[id].name).includes(nq))).slice(0,3);FOLDS.forEach((f,i)=>rows+=sxRow('fold','<b>📁 '+esc(f.it.name||'フォルダ')+'</b><span>'+(f.p<0?'ドック':'ホーム '+(f.p+1)+'ページ')+'・'+f.it.apps.filter(id=>BY[id]).slice(0,4).map(id=>esc(BY[id].name)).join('、')+'</span>','data-fold="'+i+'"'))}
    /* 部品 */
    Object.keys(PARTN).forEach(k=>{if(norm(PARTN[k]+' ウィジェット 部品').includes(nq)&&nq.length>=2)rows+=sxRow('wid','<b>ORBIT の部品「'+PARTN[k]+'」をホームに置く</b><span>ウィジェット</span>','data-part="'+k+'"')});if(/ウィジェット|うぃじぇっと|widget/.test(raw))rows+=sxRow('wid','<b>ウィジェットを選ぶ</b><span>Android のウィジェット・ORBIT の部品・スマートフォルダ</span>','data-wpick="1"');
    /* メモ */
    if(S.ft.smemo!==0){MEMOS=memosAll().filter(m=>norm(m.txt).includes(nq)).slice(0,4);MEMOS.forEach((m,i)=>rows+=sxRow('memo','<b>'+esc(m.txt.replace(/\s+/g,' ').slice(0,40))+'</b><span>メモ・'+esc(m.where)+'</span>','data-memo="'+i+'"'))}
    /* 予定 */
    if(S.ft.scal!==0&&IS_APK&&calOk()){[].concat(NJ('eventsFind',word.join(' '),4)||[]).forEach(ev=>{const d=new Date(ev.t);rows+=sxRow('cal','<b>'+esc(ev.title||'（無題）')+'</b><span>予定・'+(d.getMonth()+1)+'/'+d.getDate()+'（'+'日月火水木金土'[d.getDay()]+'）'+(ev.allDay?'終日':hm(ev.t))+(ev.where?'・'+esc(ev.where):'')+'</span>','data-ev="'+ev.id+'"')})}
    /* 連絡先 */
    if(S.ft.sppl!==0&&IS_APK&&NV.contacts){const C=NJ('contacts',word.join(' '),4);if(C===null||C==='null'){if(!S.pplAsk)rows+=sxRow('ppl','<b>連絡先も探す</b><span>押すと、連絡先を読む許可を頼みます（検索に出すだけで、外には送りません）</span>','data-pplask="1"')}else if(Array.isArray(C))C.forEach(c=>rows+='<div class="sr sx sxp" data-k="ppl"><button data-ct="'+c.id+'" data-key="'+esc(c.key||'')+'"><b>'+esc(c.name)+'</b><span>連絡先'+(c.tel?'・'+esc(c.tel):'')+'</span></button>'+(c.tel?'<button class="sxd" data-tel="'+esc(c.tel)+'" aria-label="電話の画面を開く">📞</button>':'')+'</div>')}}
  DS.innerHTML=top;if(rows)DX.insertAdjacentHTML('afterbegin',rows);if(top||rows)$('#none').style.display='none';
  /* 種類で絞る札（2種類以上ある時） */
  const kinds=new Set();if($('#dg .da'))kinds.add('app');DX.querySelectorAll('.sr').forEach(r=>kinds.add(sxKind(r)));DS.querySelectorAll('[data-k]').forEach(r=>kinds.add(r.dataset.k));kinds.delete('etc');
  if(kinds.size>=2){const N={app:'アプリ',set:'設定',ppl:'連絡先',cal:'予定',memo:'メモ',fold:'フォルダ',conv:'換算',wid:'部品'};DS.insertAdjacentHTML('afterbegin','<div class="sxf">'+['all',...Object.keys(N).filter(k=>kinds.has(k))].map(k=>'<button data-sxf="'+k+'"'+(SXF===k?' class="on"':'')+'>'+(k==='all'?'すべて':N[k])+'</button>').join('')+'</div>')}else SXF='all';
  sxFilter();if(!RM&&DS.firstChild)DS.animate([{opacity:.4},{opacity:1}],{duration:160})}}
const sxKind=r=>r.dataset.k||(r.dataset.set!=null?'set':r.dataset.sc!=null?'app':'etc');
function sxFilter(){const f=SXF;$('#dg').style.display=f==='all'||f==='app'?'':'none';DX.querySelectorAll('.sr').forEach(r=>{const k=sxKind(r);r.style.display=f==='all'||k===f?'':'none'});DS.querySelectorAll('.sxb,.sx,.sxa,.sxh,.sxn').forEach(r=>{const k=r.dataset.k||'app';r.style.display=f==='all'||k===f?'':'none'})}
/* 押した時 */
DS.addEventListener('click',e=>{const t=e.target,b=t.closest('button');if(!b)return;vib(6);const d=b.dataset;
  if(d.tag!=null){const i=$('#q input');i.value='#'+d.tag+' ';i.dispatchEvent(new Event('input',{bubbles:true}));i.focus();return}
  if(d.sxf){SXF=d.sxf;DS.querySelectorAll('[data-sxf]').forEach(x=>x.classList.toggle('on',x===b));sxFilter();return}
  const a0=drawDrawer.top;if(d.xa&&a0){const x=d.xa;if(x==='open')launch(a0,$('.sxbh .ic',DS));else if(x==='info')info(a0);else if(x==='sc')menu(b,scItems(a0,8));else if(x==='home'){addHome(a0);drawer(false)}else if(x==='fav'){const l=S.favs||(S.favs=[]),i=l.indexOf(a0.id);if(i<0)l.push(a0.id);else l.splice(i,1);save();drawDrawer();toast(i<0?'お気に入りにしました':'お気に入りから外しました')}else if(x==='tag')tagEdit(a0);else if(x==='pop'){drawer(false);setTimeout(()=>axEdit(a0),280)}return}
  if(d.fx){fxAsk(d.fx);return}if(d.copy!=null){try{navigator.clipboard.writeText(d.copy)}catch(_){}toast(d.copy+' を写しました')}});
DX.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||!b.closest('.sx,.sxp'))return;e.stopImmediatePropagation();vib(6);const d=b.dataset;
  if(d.fold!=null){const f=FOLDS[+d.fold];drawer(false);setTimeout(()=>{if(f.p>=0&&f.p!==CUR)goPage(f.p);setTimeout(()=>openFolder(f.it),f.p>=0&&f.p!==CUR?380:0)},280);return}
  if(d.part){drawer(false);setTimeout(()=>addPart(d.part),280);return}if(d.wpick){drawer(false);setTimeout(()=>widgetPicker(),280);return}
  if(d.memo!=null){const m=MEMOS[+d.memo];drawer(false);setTimeout(()=>{if(m.obj)memoEdit(m.obj);else if(m.id)shutOpen(null,BY[m.id])},280);return}
  if(d.ev){if(!NJ('openEvent',d.ev))toast('カレンダーで開けませんでした');return}
  if(d.pplask){S.pplAsk=1;save();NJ('requestContacts');return}
  if(d.ct){if(!NJ('openContact',d.ct,d.key))toast('連絡先を開けませんでした');return}if(d.tel){NJ('dial',d.tel);return}
  if(d.fx){fxAsk(d.fx);return}if(d.copy!=null){try{navigator.clipboard.writeText(d.copy)}catch(_){}toast(d.copy+' を写しました')}},true);
function fxAsk(k){ask('1 '+CURN[k]+' は何円？（今日のレートを入れてください）',S.fx[k]?String(S.fx[k]):'',v=>{const n=parseFloat(String(v).replace(/[０-９．]/g,c=>String.fromCharCode(c.charCodeAt(0)-65248)));if(n>0){S.fx[k]=n;S.fxAt=Date.now();save();drawDrawer();toast('1 '+CURN[k]+' = '+n+' 円 にしました')}})}
/* タグ */
function tagEdit(a){let o=$('#ladd');if(o)o.remove();const mine=new Set(tagsOf(a.id));o=el('<div id="ladd" class="lsh"><div class="lsb"><h3>'+esc(a.name)+' のタグ</h3><p class="pd">検索で「#タグ」と打つと、そのタグのアプリが出ます。「#学校 #毎日」のように2つ合わせて絞れます。</p><div class="sxt tg"></div><form class="tgf"><input class="lq" maxlength="16" placeholder="新しいタグ（例：学校）" aria-label="新しいタグ"></form><button class="pl" data-ok>決める</button><button class="pl q" data-x>やめる</button></div></div>');$('#app').appendChild(o);
  const SUG=['毎日','学校','ゲーム','音楽','作業','写真','連絡','買い物','趣味','すぐ開く'];const draw=()=>{const all=[...new Set([...mine,...tagsAll(),...SUG])];$('.tg',o).innerHTML=all.map(t=>'<button data-t="'+esc(t)+'"'+(mine.has(t)?' class="on"':'')+'>#'+esc(t)+'</button>').join('')};draw();
  $('.tgf',o).addEventListener('submit',e=>{e.preventDefault();const i=$('input',e.target),v=i.value.trim().replace(/^[#＃]/,'').replace(/\s+/g,'');if(v){mine.add(v);i.value='';draw()}});
  o.addEventListener('click',e=>{const t=e.target;if(t===o||t.closest('[data-x]')){o.remove();return}const b=t.closest('[data-t]');if(b){vib(5);const v=b.dataset.t;mine.has(v)?mine.delete(v):mine.add(v);b.classList.toggle('on')}if(t.closest('[data-ok]')){if(!S.tags)S.tags={};if(mine.size)S.tags[a.id]=[...mine];else delete S.tags[a.id];save();o.remove();drawDrawer();toast('タグを決めました')}})}
{const d0=drawerMenu;drawerMenu=function(a){const l=d0(a);l.push(['タグ…'+(tagsOf(a.id).length?'（'+tagsOf(a.id).map(t=>'#'+t).join(' ')+'）':''),()=>tagEdit(a)]);return l}}
{const h0=homeMenu;homeMenu=function(it,t){const a=h0(it,t);if(it.t==='a'&&BY[it.id])a.splice(Math.min(2,a.length),0,['タグ…',()=>tagEdit(BY[it.id])]);return a}}
{const o0=ORBIT_N.on;ORBIT_N.on=function(t,j){const r=o0(t,j);if(t==='perm'&&$('#q input').value.trim())drawDrawer();return r}}
Object.assign(window.FX,{conv,tagEdit,idxLight,fxAsk,kindFilter:k=>{SXF=k;sxFilter()}});
