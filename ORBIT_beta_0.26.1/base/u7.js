/* ── 0.10：ORBIT の部品（電池・音楽・予定・メモ・スタック）／スマートフォルダ／フォルダの近道／アイコンパック ──
   情報は本当に取れる物だけ出す。取れない時は「取れない理由」を出し、偽の値は出さない */
{const D0={ipack:'',oid:1,stackSec:0,smartN:8};regDef(D0);Object.keys(D0).forEach(k=>{if(S[k]==null)S[k]=D0[k]});FTDEF.fsc=1;if(S.ft.fsc==null)S.ft.fsc=1}
const SV={prev:'<svg viewBox="0 0 24 24"><path d="M7 6v12M18 6l-8 6 8 6z"/></svg>',next:'<svg viewBox="0 0 24 24"><path d="M17 6v12M6 6l8 6-8 6z"/></svg>',play:'<svg viewBox="0 0 24 24"><path d="M8 5l11 7-11 7z"/></svg>',pause:'<svg viewBox="0 0 24 24"><path d="M8 5h3v14H8zM14 5h3v14h-3z"/></svg>'};
/* ── スマートフォルダ：条件で集まる。手で入れたアプリは固定、手で出したアプリは二度と入れない ── */
const SMART={recent:'最近使った',freq:'よく使う',new:'新しく入れた'};
const smartName=r=>SMART[r]||(r.startsWith('cat:')?(CATN[+r.slice(4)]||'そのほか'):'フォルダ');
function ruleApps(r){const u=id=>S.use[id]||[0,0],vis=a=>!S.hidden.includes(a.id);
  if(r==='recent')return APPS.filter(a=>vis(a)&&u(a.id)[1]).sort((a,b)=>u(b.id)[1]-u(a.id)[1]);
  if(r==='freq')return APPS.filter(a=>vis(a)&&u(a.id)[0]).sort((a,b)=>u(b.id)[0]-u(a.id)[0]);
  if(r==='new')return APPS.filter(a=>vis(a)&&a.inst).sort((a,b)=>b.inst-a.inst);
  if(r.startsWith('cat:')){const c=+r.slice(4);return APPS.filter(a=>vis(a)&&a.cat===c).sort((a,b)=>a.name.localeCompare(b.name,'ja'))}return[]}
function smartSync(){const each=it=>{if(!it||it.t!=='f'||!it.auto)return;it.pin=it.pin||[];it.ex=it.ex||[];const last=it._l||[];
  it.apps.forEach(id=>{if(!last.includes(id)&&!it.pin.includes(id))it.pin.push(id)});
  last.forEach(id=>{if(!it.apps.includes(id)){if(it.pin.includes(id))it.pin=it.pin.filter(x=>x!==id);else if(!it.ex.includes(id))it.ex.push(id)}});
  const lim=it.auto.r==='recent'||it.auto.r==='freq',n=lim?(it.auto.n||S.smartN):1e4,au=ruleApps(it.auto.r).map(a=>a.id).filter(id=>!it.pin.includes(id)&&!it.ex.includes(id));
  it.apps=it.pin.filter(id=>BY[id]).concat(au).slice(0,Math.max(n,it.pin.length));it._l=it.apps.slice()};S.pages.forEach(p=>p.forEach(each));S.dock.forEach(each)}
{const r0=render;render=function(a,b){if(typeof APPS!=='undefined'&&APPS.length)smartSync();r0(a,b)}}
/* フォルダを開いた時：集め方の名札と、中のアプリの近道 */
const FSC=el('<div id="fsc"></div>');$('#fbox').appendChild(FSC);
{const d0=drawFolder;drawFolder=function(){if(FO&&FO.auto)smartSync();d0();if(!FO)return;let h='';if(FO.auto)h+='<p class="fs-n">自動で集めています：'+smartName(FO.auto.r)+(FO.apps.length?'':'（まだありません）')+'</p>';
  if(S.ft.fsc!==0){const L=[];FO.apps.slice(0,8).forEach(id=>{const a=BY[id];if(a)shortcuts(a).slice(0,2).forEach(s=>{if(L.length<6)L.push([a,s])})});if(L.length)h+='<p class="fs-h">近道</p>'+L.map(([a,s])=>'<button class="fs-r" data-fid="'+esc(a.id)+'" data-fsid="'+esc(s.id)+'"><i style="'+(IS_APK?'background:url('+iconUrl(a.nid)+') center/cover':icoBg(a))+'"></i><span>'+esc(s.label)+'</span><small>'+esc(a.name)+'</small></button>').join('')}FSC.innerHTML=h}}
FSC.addEventListener('click',e=>{const b=e.target.closest('[data-fsid]');if(!b)return;e.stopPropagation();vib(8);const a=BY[b.dataset.fid];if(IS_APK)NJ('shortcut',a.nid,b.dataset.fsid);else toast(a.name+' ▸ '+$('span',b).textContent+'（アプリ版で開きます）');closeFolder()});
/* ── ORBIT の部品 ── */
const OWK={batt:['電池',2,1,'残りと充電中'],music:['音楽',4,1,'再生中の曲と操作'],cal:['予定',4,2,'次の予定3つ'],memo:['メモ',2,2,'ひとこと書いておく'],stack:['スタック',2,2,'部品を重ねて切り替える']};
const battNow=()=>IS_APK?NJ('battery'):FXE.batt;
const calOk=()=>IS_APK&&!!(NJ('state')||{}).cal;
const hm=t=>{const d=new Date(t),n=new Date(),same=d.toDateString()===n.toDateString(),tm=d.getHours()+':'+String(d.getMinutes()).padStart(2,'0');return same?tm:(d.getMonth()+1)+'/'+d.getDate()+' '+tm};
function owBody(k,it,w,h){
  if(k==='batt'){const b=battNow();if(!b||b.level==null||b.level<0)return '<div class="o0"><b>電池</b><span>この画面では読めません</span></div>';const L=Math.round(b.level),low=L<=20&&!b.charging;return '<div class="obt'+(low?' low':'')+'"><div class="ring" style="--v:'+L+'"><b>'+L+'<small>%</small></b></div>'+(w>1?'<div class="tx"><b>'+(b.charging?'充電中':'電池')+'</b><span>'+(b.charging?'つないでいます':low?'少なくなっています':'')+'</span></div>':'')+'</div>'}
  if(k==='music'){const m=IS_APK?NJ('media'):null;if(!m||!m.on)return '<div class="o0"><b>音楽</b><span>'+(IS_APK?(NJ('notifGranted')?'再生すると、ここに出ます':'通知へのアクセスを許可すると出ます'):'アプリ版で、再生中の曲が出ます')+'</span></div>';
    return '<div class="omu"><div class="tx"><b>'+esc(m.title||'（題名なし）')+'</b><span>'+esc(m.artist||'')+'</span></div><div class="ctl"><button data-mc="prev" aria-label="前へ">'+SV.prev+'</button><button data-mc="toggle" class="pp" aria-label="再生・一時停止">'+(m.playing?SV.pause:SV.play)+'</button><button data-mc="next" aria-label="次へ">'+SV.next+'</button></div></div>'}
  if(k==='cal'){if(!IS_APK)return '<div class="o0"><b>予定</b><span>アプリ版で、カレンダーの次の予定が出ます</span></div>';if(!calOk())return '<div class="o0" data-calp><b>予定</b><span>押すと、カレンダーを読む許可を頼みます</span></div>';
    const ev=(NJ('events',7,h>1?3:1)||[]).slice(0,h>1?3:1);if(!ev.length)return '<div class="o0"><b>予定</b><span>7日以内の予定はありません</span></div>';return '<div class="oca">'+ev.map(x=>'<div class="ev"><i>'+hm(x.t)+'</i><b>'+esc(x.title||'（無題）')+'</b></div>').join('')+'</div>'}
  if(k==='memo')return '<div class="ome">'+(it.txt?esc(it.txt).replace(/\n/g,'<br>'):'<span>押して書く</span>')+'</div>';return ''}
function owHtml(it){const w=it.w||2,h=it.h||1;if(it.k==='stack'){const ks=it.ks&&it.ks.length?it.ks:['batt'],i=(it.i||0)%ks.length;return '<div class="plate ow-'+ks[i]+' stk">'+owBody(ks[i],it,w,h)+'<div class="sdots" aria-label="次へ">'+ks.map((_,j)=>'<i class="'+(j===i?'on':'')+'"></i>').join('')+'</div></div>'}return '<div class="plate ow-'+it.k+'">'+owBody(it.k,it,w,h)+'</div>'}
function owSig(it){const k=it.k==='stack'?(it.ks||[])[(it.i||0)%((it.ks||[1]).length)]:it.k;let d='';if(k==='batt'){const b=battNow();d=b?b.level+'/'+b.charging:''}else if(k==='music'&&IS_APK)d=JSON.stringify(NJ('media'));else if(k==='cal'&&IS_APK)d=calOk()+'/'+new Date().getHours()+'/'+JSON.stringify((NJ('events',7,3)||[]).map(x=>x.t+x.title));return k+'|'+d+'|'+(it.i||0)}
{const t0=tileSig;tileSig=function(it){return it.t==='o'?owSig(it):t0(it)}}
function owTap(elm,it,e){const t=document.elementFromPoint(e.clientX,e.clientY)||elm,b=t.closest('[data-mc]');
  if(t.closest('.sdots')||(it.k==='stack'&&!b&&!t.closest('[data-calp]')&&(it.ks||[]).length>1&&e.clientX>elm.getBoundingClientRect().right-30)){vib(6);it.i=((it.i||0)+1)%Math.max(1,(it.ks||[]).length);save();render();return}
  if(b){vib(8);if(IS_APK){if(NJ('mediaCmd',b.dataset.mc)===false)toast('曲の操作が届きませんでした');setTimeout(()=>{MUV++;render()},2200)}return}
  if(t.closest('[data-calp]')){vib(8);NJ('requestCalendar');return}
  const k=it.k==='stack'?(it.ks||[])[(it.i||0)%((it.ks||[1]).length)]:it.k;vib(6);
  if(k==='memo'){memoEdit(it);return}if(k==='batt'){if(IS_APK)NJ('openSettings','battery');return}
  if(k==='music'&&IS_APK){const m=NJ('media'),a=m&&APPS.find(x=>x.pkg===m.pkg);if(a)launch(a,elm);return}
  if(k==='cal'){const a=APPS.find(x=>/calendar|カレンダー/i.test(x.pkg+x.name));if(a)launch(a,elm)}}
function memoEdit(it){let m=$('#memo');if(m)m.remove();m=el('<div id="memo"><div><b>メモ</b><textarea maxlength="400" aria-label="メモ"></textarea><div class="seg"><button data-m="x">やめる</button><button data-m="ok" class="on">書く</button></div></div></div>');$('#app').appendChild(m);const ta=$('textarea',m);ta.value=it.txt||'';setTimeout(()=>ta.focus(),60);
  m.addEventListener('click',e=>{const b=e.target.closest('[data-m]');if(e.target===m||b){if(b&&b.dataset.m==='ok'){it.txt=ta.value.slice(0,400);save();render()}m.remove();wKick()}});wKick()}
/* 置く：その大きさが入る最初の場所（なければ新しいページ） */
function placeNew(it){UNDOL=laySig();let done=false;const w=it.w||1,h=it.h||1;
  const tryPage=p=>{const a=S.pages[p].slice();for(let i=0;i<a.length&&!done;i++){if(a[i])continue;const t=a.slice();if(w===1&&h===1){t[i]=it;S.pages[p]=t;CUR=p;done=true}else if(i%S.cols+w<=S.cols&&Math.floor(i/S.cols)+h<=rowsOf(p)&&placeBig(t,p,i,it)){S.pages[p]=t;CUR=p;done=true}}};
  for(let p=CUR;p<S.pages.length&&!done;p++)tryPage(p);for(let p=0;p<CUR&&!done;p++)tryPage(p);if(!done){S.pages.push(cells(S.pages.length));tryPage(S.pages.length-1)}if(!done){toast('置く場所が足りませんでした');return false}
  save();if(EDIT)setEdit(false);render();goPage(CUR);undoOffer();return true}
function addPart(k){const[n,w,h]=OWK[k],it={t:'o',oid:S.oid++,k,w:Math.min(w,S.cols),h};if(k==='stack'){it.ks=['batt','music','cal'];it.i=0}if(placeNew(it))toast(n+'を置きました。長押しで大きさ・中身を変えられます')}
function addSmart(r){const it={t:'f',fid:S.fid++,name:smartName(r),apps:[],auto:{r,n:S.smartN}};if(placeNew(it)){smartSync();render();toast('スマートフォルダ「'+it.name+'」を置きました')}}
/* 長押しの一覧 */
{const h0=homeMenu;homeMenu=function(it,t){if(it.t==='o'){const a=[];if(it.k==='stack'){Object.keys(OWK).filter(k=>k!=='stack').forEach(k=>a.push([((it.ks||[]).includes(k)?'✓ ':'　')+OWK[k][0],()=>{it.ks=(it.ks||[]).includes(k)?it.ks.filter(x=>x!==k):(it.ks||[]).concat(k);if(!it.ks.length)it.ks=['batt'];it.i=0;save();render()}]))}if(it.k==='memo'||(it.k==='stack'&&(it.ks||[]).includes('memo')))a.push(['メモを書く',()=>memoEdit(it)]);return a.concat([['大きさを変える',()=>sizeMode(it)],['ホームから外す',()=>removeItem(it)]])}
  const a=h0(it,t);if(it.t==='f'&&it.auto){const rs=Object.keys(SMART).concat([...new Set(APPS.map(x=>x.cat).filter(c=>c>=0&&c<CATN.length))].map(c=>'cat:'+c)),i=rs.indexOf(it.auto.r);a.unshift(['集め方：'+smartName(it.auto.r)+' → '+smartName(rs[(i+1)%rs.length]),()=>{UNDOL=laySig();it.auto.r=rs[(i+1)%rs.length];if(Object.values(SMART).concat(CATN).includes(it.name))it.name=smartName(it.auto.r);it._l=[];it.apps=it.pin||[];smartSync();save();render();undoOffer()}],['ふつうのフォルダにする',()=>{UNDOL=laySig();delete it.auto;delete it.pin;delete it.ex;delete it._l;save();render();undoOffer()}])}return a}}
/* 部品とウィジェットを選ぶ板（ORBIT の部品はブラウザでも置ける） */
widgetPicker=function(){let b=$('#wpick');if(!b){b=el('<div id="wpick"><div class="wb"><div class="ph"><b>置く物</b><button data-x>とじる</button></div><div class="wl"></div></div></div>');$('#app').appendChild(b);
   b.addEventListener('click',e=>{const t=e.target;if(t===b||t.closest('[data-x]')){b.style.display='none';wKick();return}let q;if(q=t.closest('[data-p]')){b.style.display='none';vib(8);NV.widgetAdd(q.dataset.p)}else if(q=t.closest('[data-o]')){b.style.display='none';vib(8);addPart(q.dataset.o)}else if(q=t.closest('[data-sf]')){b.style.display='none';vib(8);addSmart(q.dataset.sf)}})}
  const cats=[...new Set(APPS.map(x=>x.cat).filter(c=>c>=0&&c<CATN.length))];let h='<div class="wg2"><h4>ORBIT の部品</h4>'+Object.entries(OWK).map(([k,[n,w,hh,d]])=>'<button data-o="'+k+'"><span class="og og-'+k+'"></span><span>'+n+'<small>'+d+'</small></span><i>'+w+'×'+hh+'</i></button>').join('')+'</div>';
  h+='<div class="wg2"><h4>スマートフォルダ <small>条件で自動で集まる</small></h4>'+Object.keys(SMART).concat(cats.map(c=>'cat:'+c)).map(r=>'<button data-sf="'+r+'"><span class="og og-sf"></span><span>'+smartName(r)+'</span><i>1×1</i></button>').join('')+'</div>';
  if(IS_APK&&NV.widgetProviders){const P=NJ('widgetProviders')||[],by={};P.forEach(p=>(by[p.app]=by[p.app]||[]).push(p));h+='<div class="wg2"><h4>Android のウィジェット</h4></div>'+Object.keys(by).sort((a,c)=>a.localeCompare(c,'ja')).map(app=>'<div class="wg2"><h4>'+esc(app)+'</h4>'+by[app].map(p=>'<button data-p="'+esc(p.p)+'"><img loading="lazy" alt="" src="/wpreview/?p='+encodeURIComponent(p.p)+'"><span>'+esc(p.label)+'</span><i>'+Math.max(1,Math.ceil(p.w/G.cw))+'×'+Math.max(1,Math.ceil(p.h/G.ch))+'</i></button>').join('')+'</div>').join('')}
  else h+='<p class="note" style="padding:6px 4px">Android のウィジェットは、アプリ版で選べます。</p>';
  $('.wl',b).innerHTML=h;b.style.display='flex';$('.wb',b).animate([{transform:'translateY(100%)'},{transform:'none'}],{duration:300,easing:'cubic-bezier(.2,.9,.2,1)'});wKick()};
/* 新しくする：部品が見えている時だけ。スタックの自動めくり（本人が秒数を選んだ時だけ） */
const hasOw=()=>S.pages[CUR]&&S.pages[CUR].some(x=>x&&x.t==='o');let STK=0;
setInterval(()=>{if(!document.hidden&&!PAUSED&&!EDIT&&!DRAG&&hasOw()&&!PREVIEW)renderSoon()},20000);
setInterval(()=>{if(!S.stackSec||document.hidden||PAUSED||EDIT||DRAG)return;STK+=5;if(STK<S.stackSec)return;STK=0;let ch=false;(S.pages[CUR]||[]).forEach(x=>{if(x&&x.t==='o'&&x.k==='stack'&&(x.ks||[]).length>1){x.i=((x.i||0)+1)%x.ks.length;ch=true}});if(ch){if(!PREVIEW)save();render()}},5000);
{const o0=ORBIT_N.on;ORBIT_N.on=function(t,j){const r=o0(t,j);if(t==='notif'||t==='resume'||t==='perm')setTimeout(()=>{if(S.pages)render()},350);return r}}
/* アイコンパックが変わったら、絵を描き直す */
{const l0=loadState;loadState=function(o){const ip=S.ipack,r=l0(o);if(S.ipack!==ip){ELS.forEach(e=>{e._sig=''});render(true);drawDrawer();if(FO)drawFolder()}return r}}
Object.assign(window.FX,{addPart,addSmart,smartSync,ruleApps,owHtml,memoEdit,placeNew,iconUrl:n=>iconUrl(n),OWK});
