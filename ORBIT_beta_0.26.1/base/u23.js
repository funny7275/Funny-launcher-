/* ── 0.21：アイコンの個別設定（第3弾 その2）──
   アプリごと（ホーム・一覧・フォルダで同じ）に：絵（いつもの・元の絵・別のパック・パックの中から選ぶ・写真・文字）／
   形・背景・絵の大きさ・縁・影・白黒。全体のアイコンパックを変えても、個別に決めた物はそのまま。
   パックに絵が無いアプリを一覧で確かめて、その場で選べる。 */
{const D0={icx:{}};Object.keys(D0).forEach(k=>{DEFS[k]=JSON.parse(JSON.stringify(D0[k]));if(S[k]==null)S[k]=JSON.parse(JSON.stringify(D0[k]))})}
const ICIMG={};
const ICSHP={g:['全体と同じ',''],sq:['角丸','28%'],sl:['大きめの角丸','38%'],ro:['小さい角丸','14%'],ci:['丸','50%'],dr:['しずく','50% 50% 50% 14%'],no:['四角','0']};
const ICSH={g:'全体と同じ',none:'なし',soft:'やわらか',strong:'くっきり',glow:'光る'};
const ICSW=['#ffffff','#1b1e26','#f4f1ea','#ffd166','#ff8a80','#ffb3d9','#c3a6ff','#8ecbff','#7be0c3','#a5d6a7','#3a3f55','#0d1b2a'];
const icxOf=a=>a&&S.icx&&S.icx[a.id]||null;
const icxClean=x=>{Object.keys(x).forEach(k=>{if(x[k]===''||x[k]==null||x[k]==='g'&&(k==='shp'||k==='sh'))delete x[k]});if(x.sc==100)delete x.sc;if(!x.bw)delete x.bc;return x};
let NIDA=null,NIDM={};const byNid=n=>{if(NIDA!==APPS){NIDA=APPS;NIDM={};APPS.forEach(a=>NIDM[a.nid]=a)}return NIDM[n]};
/* 絵の住所 */
{const u0=iconUrl;iconUrl=nid=>{const a=byNid(nid),x=icxOf(a);if(x){const e=encodeURIComponent;if(x.src==='orig')return '/icon/?id='+e(nid);if(x.src==='pk'&&x.pk)return '/icon/?id='+e(nid)+'&pk='+e(x.pk);if(x.src==='dr'&&x.pk&&x.dr)return '/icon/?pk='+e(x.pk)+'&dr='+e(x.dr);if(x.src==='img'&&ICIMG[x.img])return ICIMG[x.img]}return u0(nid)}}
/* 中身（絵か文字） */
{const i0=icoIn;icoIn=a=>{const x=icxOf(a);if(x){if(x.src==='txt'&&x.txt)return '<b class="ictx" style="color:'+(x.tc||'#16181c')+'">'+esc([...x.txt].slice(0,2).join(''))+'</b>';if(x.src==='img'&&ICIMG[x.img])return '<img alt="" draggable="false" src="'+ICIMG[x.img]+'">'}return i0(a)}}
/* 見た目（.ic の style に足す） */
const icxCss=x=>{let s='';if(!x)return s;if(x.shp&&ICSHP[x.shp]&&ICSHP[x.shp][1])s+='--ish:'+ICSHP[x.shp][1]+';border-radius:'+ICSHP[x.shp][1]+';';
  if(x.bg==='glass')s+='background:rgba(255,255,255,.22);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);';else if(x.bg==='none')s+='background:transparent;';else if(x.bg&&/^#[0-9a-f]{6}$/i.test(x.bg))s+='background:'+x.bg+';';
  if(x.sc&&x.sc!=100)s+='--ics:'+(Math.max(50,Math.min(140,+x.sc))/100)+';';if(x.bw)s+='--icbw:'+(+x.bw)+'px;--icbc:'+(/^#[0-9a-f]{6}$/i.test(x.bc||'')?x.bc:'#ffffff')+';';
  if(x.sh==='none')s+='box-shadow:none;';else if(x.sh==='soft')s+='box-shadow:0 4px 14px rgba(0,0,0,.22);';else if(x.sh==='strong')s+='box-shadow:0 9px 24px rgba(0,0,0,.6);';else if(x.sh==='glow')s+='box-shadow:0 0 18px 3px '+(/^#[0-9a-f]{6}$/i.test(x.bc||'')?x.bc:'var(--ac)')+';';
  if(x.mono)s+='filter:grayscale(1) contrast(1.05);';return s};
{const b0=icoBg;icoBg=a=>{const x=icxOf(a);if(!x)return b0(a);let s=b0(a);if(x.src==='img'||x.src==='txt'&&x.bg)s='';else if(x.bg)s='';return s+(s&&!/;$/.test(s)?';':'')+icxCss(x)}}
function icxRefresh(){ELS.forEach(e=>{e._sig=''});render(true);drawDrawer();if(FO)drawFolder();const p=$('#icx .icp');if(p&&ICXA)p.innerHTML=icxPrev(ICXA)}
function icxImgs(){const ks=new Set(Object.values(S.icx||{}).map(x=>x.img).filter(Boolean));let n=0;ks.forEach(k=>{if(ICIMG[k])return;n++;IDB.get(k).then(v=>{if(v){ICIMG[k]=typeof v==='string'?v:URL.createObjectURL(v);icxRefresh()}})})}
setTimeout(icxImgs,50);
/* ---------- 1つのアイコンを変える板 ---------- */
let ICXA=null,ICXT='src',ICXPK='',ICXQ='',ICXN=120;
const icxPrev=a=>{const x=icxOf(a)||{},st=icoBg(a),one=(cls,lab)=>'<div class="icpv '+cls+'"><span class="ic" style="'+st+'">'+icoIn(a)+'</span>'+(lab?'<em>'+esc(a.name)+'</em>':'')+'</div>';return one('big',1)+'<div class="icpd">'+one('on-d')+one('on-l')+one('on-w')+'</div>'};
function icxEdit(a){if(!a)return;ICXA=a;ICXT='src';ICXQ='';ICXN=120;$('#icx')&&$('#icx').remove();const o=el('<div class="lsh" id="icx"><div class="lsb"><div class="icxh"><b>アイコンを変える</b><small>'+esc(a.name)+'・ホーム・一覧・フォルダで同じ</small><button data-x="close" aria-label="閉じる">✕</button></div><div class="icp"></div><div class="seg icxt"></div><div class="icxb"></div><div class="icxf"><button data-x="reset">このアプリを元に戻す</button><button data-x="close" class="pri">できた</button></div></div></div>');$('#app').appendChild(o);
  o.addEventListener('click',icxClick);o.addEventListener('input',icxInput);o.addEventListener('change',icxInput);icxDraw()}
function icxDraw(){const o=$('#icx');if(!o)return;const a=ICXA,x=icxOf(a)||{};$('.icp',o).innerHTML=icxPrev(a);
  $('.icxt',o).innerHTML=[['src','絵'],['look','形と背景'],['fx','縁・影・白黒']].map(([k,n])=>'<button data-tab="'+k+'"'+(ICXT===k?' class="on"':'')+'>'+n+'</button>').join('');
  const seg=(f,opts,cur)=>'<div class="seg wr">'+opts.map(([k,n])=>'<button data-f="'+f+'" data-v="'+esc(k)+'"'+(String(cur)===String(k)?' class="on"':'')+'>'+n+'</button>').join('')+'</div>',sw=(f,cur,extra)=>'<div class="icsw">'+(extra||'')+ICSW.map(c=>'<button data-f="'+f+'" data-v="'+c+'" style="background:'+c+'"'+(cur===c?' class="on"':'')+'></button>').join('')+'<label class="iccp"><input type="color" data-fi="'+f+'" value="'+(/^#[0-9a-f]{6}$/i.test(cur||'')?cur:'#ffffff')+'"></label></div>';
  let h='';const src=x.src||'',packs=IS_APK?(NJ('iconPacks')||[]):[];
  if(ICXT==='src'){h='<p class="ich">どの絵にするか</p>'+seg('src',[['','いつもの'],['orig','元の絵'],['pk','別のパック'],['dr','パックの中から選ぶ'],['img','写真'],['txt','文字']],src);
    if(src===''&&S.ipack)h+='<p class="icn">いまは全体のアイコンパック（'+esc((packs.find(p=>p.pkg===S.ipack)||{}).label||S.ipack)+'）の絵です。</p>';
    if(src==='orig')h+='<p class="icn">アイコンパックを使っていても、このアプリだけはアプリ本来の絵にします。</p>';
    if(src==='pk'||src==='dr'){if(!IS_APK)h+='<p class="icn">アイコンパックはアプリ版で使えます。</p>';else if(!packs.length)h+='<p class="icn">アイコンパックが入っていません。Play ストアで「アイコンパック」を入れると選べます。</p>';else h+='<p class="ich">パック</p>'+seg('pk',packs.map(p=>[p.pkg,p.label]),x.pk||'')}
    if(src==='dr'&&IS_APK&&x.pk){if(ICXPK!==x.pk){ICXPK=x.pk;ICXL=null}if(!ICXL){ICXL=NJ('packDrawables',x.pk)||[];if(typeof ICXL==='string')ICXL=[]}const sug=icxSuggest(a,ICXL),q=ICXQ.trim().toLowerCase().replace(/\s+/g,'_'),L=q?ICXL.filter(n=>n.includes(q)):sug.concat(ICXL.filter(n=>!sug.includes(n)));
      h+='<input class="icq" type="search" placeholder="絵の名前で探す（英語）" value="'+esc(ICXQ)+'"><p class="icn">'+ICXL.length+' 個'+(sug.length&&!q?'・このアプリに近そうな物を先に':'')+'</p><div class="icg">'+L.slice(0,ICXN).map(n=>'<button data-dr="'+esc(n)+'"'+(x.dr===n?' class="on"':'')+'><img loading="lazy" alt="" src="/icon/?pk='+encodeURIComponent(x.pk)+'&dr='+encodeURIComponent(n)+'"><i>'+esc(n.replace(/_/g,' '))+'</i></button>').join('')+'</div>'+(L.length>ICXN?'<button class="pl" data-x="more">もっと見る（あと '+(L.length-ICXN)+'）</button>':'')}
    if(src==='img')h+='<button class="pl" data-x="pick">'+(x.img?'写真を選び直す':'写真を選ぶ')+'</button><p class="icn">真ん中を四角く切り取って使います。形（角丸・丸など）は「形と背景」で。</p>';
    if(src==='txt')h+='<p class="ich">文字（2文字まで・絵文字も可）</p><input class="ictxi" maxlength="4" value="'+esc(x.txt||[...a.name][0]||'')+'"><p class="ich">文字の色</p>'+sw('tc',x.tc||'#16181c')}
  else if(ICXT==='look'){h='<p class="ich">形</p>'+seg('shp',Object.entries(ICSHP).map(([k,v])=>[k,v[0]]),x.shp||'g')+'<p class="ich">背景（絵の後ろの板）</p>'+sw('bg',x.bg||'','<button data-f="bg" data-v=""'+(!x.bg?' class="on"':'')+' class="t">いつも</button><button data-f="bg" data-v="none"'+(x.bg==='none'?' class="on"':'')+' class="t">なし</button><button data-f="bg" data-v="glass"'+(x.bg==='glass'?' class="on"':'')+' class="t">ガラス</button>')+
      '<p class="ich">絵の大きさ <b>'+(x.sc||100)+'%</b></p><input type="range" data-fi="sc" min="50" max="140" step="5" value="'+(x.sc||100)+'"><p class="icn">背景を付けた時は 70〜85% くらいにすると、板の中に絵が収まって見えます。</p>'}
  else{h='<p class="ich">縁 <b>'+(x.bw||0)+'px</b></p><input type="range" data-fi="bw" min="0" max="5" step=".5" value="'+(x.bw||0)+'">'+(x.bw||x.sh==='glow'?'<p class="ich">縁・光の色</p>'+sw('bc',x.bc||'#ffffff'):'')+'<p class="ich">影</p>'+seg('sh',Object.entries(ICSH),x.sh||'g')+'<label class="icck"><input type="checkbox" data-fc="mono"'+(x.mono?' checked':'')+'> 白黒にする</label>'}
  const sc=$('.icxb',o).scrollTop;$('.icxb',o).innerHTML=h;$('.icxb',o).scrollTop=sc}
let ICXL=null;
function icxSuggest(a,L){const w=new Set((a.pkg||'').toLowerCase().split(/[^a-z0-9]+/).filter(s=>s.length>2&&!['com','android','app','apps','google','mobile','org','net','jp','co'].includes(s)).concat((a.name||'').toLowerCase().split(/[^a-z0-9]+/).filter(s=>s.length>2)));if(!w.size)return[];return L.filter(n=>[...w].some(t=>n.includes(t))).slice(0,40)}
function icxSet(f,v){const a=ICXA;S.icx=S.icx||{};const x=Object.assign({},S.icx[a.id]||{});x[f]=v;if(f==='src'){if(v==='pk'||v==='dr'){const P=IS_APK?(NJ('iconPacks')||[]):[];if(!x.pk&&P.length)x.pk=(P.find(p=>p.pkg===S.ipack)||P[0]).pkg}if(v==='txt'&&!x.txt)x.txt=[...a.name][0]||'?';if(v==='txt'&&!x.bg)x.bg='#ffffff'}icxClean(x);if(Object.keys(x).length)S.icx[a.id]=x;else delete S.icx[a.id];save();icxRefresh()}
function icxClick(e){const t=e.target,o=$('#icx');if(t===o){o.remove();ICXA=null;return}const b=t.closest('button');if(!b)return;const d=b.dataset;vib(4);
  if(d.x==='close'){o.remove();ICXA=null;return}if(d.x==='reset'){delete S.icx[ICXA.id];save();icxRefresh();icxDraw();toast('このアプリのアイコンを元に戻しました');return}if(d.x==='more'){ICXN+=120;icxDraw();return}if(d.x==='pick'){icxPick();return}
  if(d.tab){ICXT=d.tab;icxDraw();$('#icx .icxb').scrollTop=0;return}if(d.dr){icxSet('dr',d.dr);icxDraw();return}if(d.f){icxSet(d.f,d.v);icxDraw()}}
function icxInput(e){const t=e.target;if(t.classList.contains('icq')){if(e.type!=='input')return;ICXQ=t.value;ICXN=120;clearTimeout(icxInput.t);icxInput.t=setTimeout(()=>{icxDraw();const q=$('#icx .icq');if(q){q.focus();q.selectionStart=q.selectionEnd=q.value.length}},250);return}
  if(t.classList.contains('ictxi')){if(e.type==='input')icxSet('txt',t.value.trim().slice(0,4));return}
  if(t.dataset.fi){const f=t.dataset.fi,v=t.type==='range'?+t.value:t.value;if(e.type==='input'){icxSet(f,v);const b=t.previousElementSibling&&t.previousElementSibling.querySelector('b');if(b)b.textContent=v+(f==='sc'?'%':'px')}else icxDraw();return}
  if(t.dataset.fc&&e.type==='change'){icxSet(t.dataset.fc,t.checked?1:0);icxDraw()}}
function icxPick(){const i=document.createElement('input');i.type='file';i.accept='image/*';i.onchange=()=>{const f=i.files[0];if(!f)return;if(f.size>25e6){toast('大きすぎる画像です');return}const u=URL.createObjectURL(f),im=new Image();im.onload=()=>{const s=Math.min(im.width,im.height),c=document.createElement('canvas');c.width=c.height=192;c.getContext('2d').drawImage(im,(im.width-s)/2,(im.height-s)/2,s,s,0,0,192,192);URL.revokeObjectURL(u);icxPutImg(c.toDataURL('image/png'))};im.onerror=()=>{URL.revokeObjectURL(u);toast('この画像は読めませんでした')};im.src=u};i.click()}
function icxPutImg(durl){const a=ICXA;if(!a||!/^data:image\/(png|jpeg|webp);base64,/.test(durl))return;const old=(S.icx[a.id]||{}).img,k='ic:'+Date.now().toString(36);IDB.put(k,durl).then(()=>{ICIMG[k]=durl;if(old&&old!==k){IDB.del(old);delete ICIMG[old]}icxSet('img',k);if(!S.icx[a.id]||S.icx[a.id].src!=='img')icxSet('src','img');icxDraw();toast('写真にしました')})}
/* ---------- メニューに足す ---------- */
{const h0=homeMenu;homeMenu=function(it,t){const a=h0(it,t);if(it.t==='a'&&BY[it.id]){const i=a.findIndex(r=>r[0]==='名前を変える');a.splice(i<0?a.length:i+1,0,['アイコンを変える…',()=>icxEdit(BY[it.id])])}return a}}
{const m0=drawerMenu;drawerMenu=function(a){const l=m0(a),i=l.findIndex(r=>r[0]==='一覧から隠す');l.splice(i<0?l.length:i,0,['アイコンを変える…',()=>icxEdit(a)]);return l}}
/* ---------- パックに絵が無いアプリ ---------- */
function icxMissing(){if(!IS_APK||!S.ipack){toast(IS_APK?'全体のアイコンパックを使っていません（Studio →「アイコンパック」）':'アイコンパックはアプリ版で使えます');return null}const ids=APPS.map(a=>a.nid);const m=new Set(NJ('packMissing',S.ipack,JSON.stringify(ids))||[]);return APPS.filter(a=>m.has(a.nid))}
function icxMissSheet(){const L=icxMissing();if(!L)return;const done=a=>{const x=icxOf(a);return x&&x.src&&x.src!=='pk'?1:0};$('#icm')&&$('#icm').remove();
  const o=el('<div class="lsh" id="icm"><div class="lsb"><h3>パックに絵が無いアプリ（'+L.length+'）</h3><p class="icn">このアプリたちは、アイコンパックに絵が無いので元の絵のままです。押すと、パックの中から近い絵を選んだり、形や背景をそろえたりできます。</p>'+(L.length?'<div class="icml">'+L.map(a=>'<button data-id="'+esc(a.id)+'"><span class="ic" style="'+icoBg(a)+'">'+icoIn(a)+'</span><b>'+esc(a.name)+'</b><i>'+(done(a)?'変えた':'選ぶ')+'</i></button>').join('')+'</div>':'<p>全部のアプリに絵があります。</p>')+'<button class="pl q" data-x="close">閉じる</button></div></div>');
  $('#app').appendChild(o);o.addEventListener('click',e=>{if(e.target===o||e.target.closest('[data-x=close]')){o.remove();return}const b=e.target.closest('[data-id]');if(b){const a=BY[b.dataset.id];icxEdit(a);ICXT='src';if(!icxOf(a)){S.icx[a.id]={src:'dr',pk:S.ipack};save();icxRefresh()}icxDraw()}})}
/* ホームの設定「見た目」に1つ足す */
{const s0=settings;settings=function(){s0();const b=$('#sbox');if(b.querySelector('.u23'))b.querySelector('.u23').remove();const n=Object.keys(S.icx||{}).filter(k=>BY[k]).length,g=el('<div class="grp u23"><button class="row" data-u23="miss"><span>アイコンパックに無いアプリを確かめる<small>'+(S.ipack?'無いアプリの絵をその場で選べます':'全体のアイコンパックを使う時に')+'</small></span></button><div class="row"><span>アイコンを1つずつ変える<small>アイコンを長押し →「アイコンを変える…」。いま '+n+' 個</small></span></div>'+(n?'<button class="row" data-u23="all"><span>1つずつ変えたアイコンを全部元に戻す</span></button>':'')+'</div>');
  const ref=[...b.querySelectorAll('.grp')].find(x=>x.textContent.includes('アイコンの大きさ'));if(ref)ref.after(g);else b.appendChild(g);g.style.display=(typeof STAB!=='undefined'?STAB:0)===0?'':'none'}}
$('#sbox').addEventListener('click',e=>{const b=e.target.closest('[data-u23]');if(!b)return;e.stopPropagation();vib(6);if(b.dataset.u23==='miss')icxMissSheet();else w2Ask('1つずつ変えたアイコンを全部元に戻しますか？',[['元に戻す',()=>{const ks=Object.values(S.icx).map(x=>x.img).filter(Boolean);ks.forEach(k=>IDB.del(k));S.icx={};save();icxRefresh();settings();toast('元に戻しました')}],['やめる',()=>{}]])},true);
/* 全体のパックを変えた時のひと言（個別はそのまま） */
{const l0=loadState;loadState=function(o){const ip=S.ipack,r=l0(o);if(S.ipack!==ip){const n=Object.keys(S.icx||{}).length;if(n)setTimeout(()=>toast('1つずつ変えたアイコン '+n+' 個は、そのままです'),600)}return r}}
{const b0=ORBIT_N.back;ORBIT_N.back=function(){const a=$('#icx')||$('#icm');if(a){a.remove();if(a.id==='icx')ICXA=null;return true}return b0.call(ORBIT_N)}}
Object.assign(window.FX,{icxEdit,icxSet,icxPutImg,icxMissing,icxMissSheet,icxSuggest,icxRefresh,ICIMG});
/* スライダーの色の付いた所を、いまの値に合わせる（どの画面のスライダーも） */
const rgFill=t=>{const mn=+t.min||0,mx=t.max===''?100:+t.max,v=+t.value;t.style.setProperty('--p',(mx>mn?Math.max(0,Math.min(100,(v-mn)/(mx-mn)*100)):50)+'%')};
document.addEventListener('input',e=>{if(e.target.type==='range')rgFill(e.target)},true);
{let q=0;new MutationObserver(()=>{if(q)return;q=requestAnimationFrame(()=>{q=0;document.querySelectorAll('input[type=range]').forEach(t=>{if(t.dataset.rgv!==t.value+'|'+t.min+'|'+t.max){t.dataset.rgv=t.value+'|'+t.min+'|'+t.max;rgFill(t)}})})}).observe(document.body,{childList:true,subtree:true})}
