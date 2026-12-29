/* ── 0.24：フォルダ・壁紙・スタック・ライブアイコン・音楽のチカチカ ──
   ・フォルダの中で「選ぶ」→ まとめてホームに出す／フォルダから外す／別のフォルダへ。スマートフォルダから外したアプリは、更新しても戻らない（アプリの名前が変わっても）
   ・フォルダの中でアプリを長押しして動かすと並べ替え
   ・横長の壁紙はページめくりと連動（ページが少なければ大きく、多ければ少しずつ）。縦長は固定。固定／連動を選べる
   ・スタックに入れられる物を増やす（時計・次のアラーム・端末・通知・よく使うアプリ・進み具合・月・自作ウィジェット）
   ・ライブアイコンをアプリごとに：再生中のアプリはジャケット、時計アプリはタイマーの残り、天気アプリは気温と降水確率、ナビは残りの距離…（そのアプリの通知から読む）
   ・音楽のチカチカ：描き直しで画像を読み直していた／押した後に古い状態で描き直していた／アプリ側で二重に切り替わっていた → 直す。再生バーをなめらかに */
/* ---------- 描き直しで中身を作り直さない（画像を読み直さない＝チカチカしない） ---------- */
function morphNode(a,b){const A=a.attributes,B=b.attributes;for(let i=A.length-1;i>=0;i--){const n=A[i].name;if(!b.hasAttribute(n)){if(n==='src'&&a.hasAttribute('data-img'))continue;a.removeAttribute(n)}}for(let i=0;i<B.length;i++){const n=B[i].name,v=B[i].value;if(a.getAttribute(n)!==v)a.setAttribute(n,v)}morphKids(a,b)}
function morphKids(a,b){if(typeof b==='string'){const t=document.createElement('template');t.innerHTML=b;b=t.content}const A=[...a.childNodes],B=[...b.childNodes];
  for(let i=0;i<B.length;i++){const x=A[i],y=B[i];if(!x){a.appendChild(y);continue}
    if(x.nodeType!==y.nodeType||x.nodeName!==y.nodeName||x.nodeType===1&&x.nodeName==='IMG'&&!x.hasAttribute('data-img')&&x.getAttribute('src')!==y.getAttribute('src')){a.replaceChild(y,x);continue}
    if(x.nodeType!==1){if(x.nodeValue!==y.nodeValue)x.nodeValue=y.nodeValue;continue}morphNode(x,y)}
  for(let i=A.length-1;i>=B.length;i--)if(A[i].parentNode===a)a.removeChild(A[i])}
const ltKey=h=>String(h).replace(/style="[^"]*"/g,'').replace(/\s*\bon\b\s*/g,' ').replace(/\s+/g,' ').replace(/ "/g,'"');
/* 押した直後は、押した後の状態で描く（アプリの返事が遅くても元に戻って見えない） */
let MUOPT=null;
function muFix(m){if(!m||!MUOPT)return m;if(Date.now()>MUOPT.until){MUOPT=null;return m}if(MUOPT.pkg&&m.pkg!==MUOPT.pkg)return m;if(MUOPT.skip){if(m.title!==MUOPT.title)MUOPT=null;return m}if(!!m.playing===MUOPT.playing){MUOPT=null;return m}return Object.assign({},m,{playing:MUOPT.playing})}
{const n0=NJ;NJ=(f,...a)=>{if(f==='mediaCmd'){const m=MU();if(m&&m.on){if(a[0]==='toggle')MUOPT={pkg:m.pkg,playing:!m.playing,until:Date.now()+2600};else MUOPT={pkg:m.pkg,skip:1,title:m.title,until:Date.now()+2600}}const r=n0(f,...a);setTimeout(()=>{MUV++;render()},0);return r}return n0(f,...a)}}
/* 再生バー：毎フレームなめらかに（再生中の物がある時だけ回す） */
/* 0.26：前は毎コマ JS で線の長さを書き換えていた（再生中は1分に約2300回の書き換え）。
   今は「今の位置から終わりまで」を1本の動きとしてブラウザに渡す（描画側で動くので、JS もスタイルの計算も毎コマ走らない）。見た目は同じ */
function pgSync(){document.querySelectorAll('.pg[data-pl]').forEach(g=>{const i=g.firstElementChild;if(!i)return;const k=g.dataset.p0+'|'+g.dataset.t0+'|'+g.dataset.pl+'|'+g.dataset.d;if(g._k===k)return;g._k=k;if(g._a){g._a.cancel();g._a=null}
  const s=+g.dataset.pl,d=+g.dataset.d;if(!(s>0&&d>0)||!i.animate)return;const p=+g.dataset.p0+(Date.now()- +g.dataset.t0)*s,f=Math.min(1,Math.max(0,p/d)),rem=(d-p)/s;if(rem<=0)return;
  g._a=i.animate([{transform:'scaleX('+f.toFixed(4)+')'},{transform:'scaleX(1)'}],{duration:rem,easing:'linear',fill:'forwards',real:true})})}
{let q=0;const go=()=>{q=0;pgSync()};new MutationObserver(()=>{if(!q)q=requestAnimationFrame(go)}).observe(document.documentElement,{subtree:true,childList:true,attributes:true,attributeFilter:['data-p0','data-t0','data-pl','data-d']});document.addEventListener('visibilitychange',()=>{if(!document.hidden){document.querySelectorAll('.pg[data-pl]').forEach(g=>g._k='');pgSync()}})}
/* ---------- 壁紙：ページめくりと連動 ---------- */
{const D0={wpMove:'auto'};Object.keys(D0).forEach(k=>{DEFS[k]=D0[k];if(S[k]==null)S[k]=D0[k]})}
const WPAR={};let WPU='',WPL=null,WPLK='';
function wpLinkCalc(){const d=WPE.firstChild;if(!d)return;const m=/url\("?(.*?)"?\)$/.exec(d.style.backgroundImage||''),u=m?m[1]:'';if(u!==WPU){WPU=u;if(u&&WPAR[u]==null){WPAR[u]=0;const im=new Image();im.onload=()=>{WPAR[u]=im.naturalWidth/Math.max(1,im.naturalHeight);WPLK='';if(typeof wpKick==='function')wpKick()};im.src=u}}
  const ar=WPAR[u]||0,r0=W/H,own=S.wp&&wpId()===S.wp,mode=(S.wpMove||'auto')==='auto'&&S.wpPar?'link':(S.wpMove||'auto')/* 0.27：古い「ページめくりで壁紙が動く」(wpPar)を入れると、自動の時もいつも連動 */,key=[u.length,ar,W,H,mode,own,S.pages.length].join('|');if(key===WPLK)return;WPLK=key;
  let k=0;if(own&&ar>r0*1.03&&mode!=='fixed'){const base=Math.pow(Math.min(1,(ar-r0)/(1.6-r0)),1.2);k=mode==='link'?base:(ar>=1.2?base:0)}
  if(!k){WPL=null;d.style.left=d.style.width=d.style.right=d.style.backgroundSize=d.style.translate='';return}const sw=H*ar,range=sw-W;WPL={T:range*k,last:null};d.style.right='auto';d.style.left=((W-sw)/2).toFixed(1)+'px';d.style.width=sw.toFixed(1)+'px';d.style.backgroundSize='100% 100%'}
/* 0.26：前は毎コマ回り続けていた。ページが動いている間・指が触れている間・壁紙が替わった時だけ回し、止まって30コマで休む */
let WPR=0,WPI=0,WPTR=false;
function wpLoop(){WPR=0;if(document.hidden||!WPON){WPI=0;return}wpLinkCalc();let mv=false;if(WPL){const n=S.pages.length,p=n>1?clamp(PX.v/((n-1)*W),0,1):.5,dx=WPL.T*(.5-p);if(WPL.last===null||Math.abs(dx-WPL.last)>.3){WPL.last=dx;WPE.firstChild.style.translate=dx.toFixed(1)+'px 0';mv=true}}
  WPI=mv?0:WPI+1;if(WPL&&(WPTR||WPI<30))WPR=requestAnimationFrame(wpLoop)}
const wpKick=()=>{WPI=0;if(!WPR&&!document.hidden&&WPON)WPR=requestAnimationFrame(wpLoop)};
addEventListener('pointerdown',()=>{WPTR=true;wpKick()},true);addEventListener('pointermove',()=>{if(WPTR)wpKick()},true);['pointerup','pointercancel'].forEach(t=>addEventListener(t,()=>{WPTR=false;wpKick()},true));
addEventListener('resize',wpKick);document.addEventListener('visibilitychange',wpKick);
{const s0=spring;spring=function(ts){const r=s0(ts);wpKick();return r}}{const g0=goPage;goPage=function(i,v){const r=g0(i,v);wpKick();return r}}{const w0=wpStyle;wpStyle=function(){const r=w0.apply(this,arguments);wpKick();return r}}{const r0=render;render=function(){const r=r0.apply(this,arguments);wpKick();return r}}
wpKick();
/* 設定の切り替え（ページをめくった時の壁紙）など、合図の無い変化は1秒に1回だけ確かめる（変わっていればその時だけ回す） */
setInterval(()=>{if(!WPR&&WPON&&!document.hidden){WPI=29;wpLoop()}},1000);
addEventListener('resize',()=>{WPLK=''});
{const d=Object.getOwnPropertyDescriptor(PN.bg,1);Object.defineProperty(PN.bg,1,{configurable:true,get(){const L=d.get?d.get.call(PN.bg):d.value;return S.wp?L.concat([['wpMove','ページをめくった時の壁紙','seg',[['auto','自動（横長だけ動く）'],['link','いつも連動'],['fixed','動かさない']]]]):L}})}
/* ---------- フォルダ：選ぶ・外す・並べ替え ---------- */
{const s0=smartSync;smartSync=function(){s0();const each=it=>{if(!it||it.t!=='f'||!it.auto||!(it.exk||[]).length)return;const n=it.apps.length;it.apps=it.apps.filter(id=>!BY[id]||(it.pin||[]).includes(id)||!it.exk.includes(BY[id].pkg));if(it.apps.length!==n)it._l=it.apps.slice()};S.pages.forEach(p=>p.forEach(each));S.dock.forEach(each)}}
let FSM=false,FSEL=[];
const FSB=el('<button id="fselb" aria-label="選ぶ">選ぶ</button>'),FBAR=el('<div id="fsb"><p><b>0</b> 個を選んでいます</p><div><button data-fb="home">ホームに出す</button><button data-fb="out" class="dng">フォルダから外す</button><button data-fb="move">別のフォルダへ</button><button data-fb="all">全部</button><button data-fb="end" class="pri">終わる</button></div></div>');
$('#fbox').appendChild(FSB);$('#fbox').appendChild(FBAR);
function fsDraw(){$('#fbox').classList.toggle('fsm',FSM);FSB.textContent=FSM?'やめる':'選ぶ';$('b',FBAR).textContent=FSEL.length;FBAR.querySelectorAll('[data-fb=home],[data-fb=out],[data-fb=move]').forEach(b=>b.disabled=!FSEL.length);$$('#fg .da').forEach(d=>d.classList.toggle('fsel',FSM&&FSEL.includes(d.dataset.id)))}
function fsSet(on){FSM=on;FSEL=[];fsDraw()}
{const d0=drawFolder;drawFolder=function(){d0();if(FO)fsDraw()}}
{const o0=openFolder;openFolder=function(it){FSM=false;FSEL=[];const r=o0(it);fsDraw();return r}}
{const c0=closeFolder;closeFolder=function(){FSM=false;FSEL=[];$('#fbox').classList.remove('fsm');return c0()}}
FSB.addEventListener('click',e=>{e.stopPropagation();vib(5);fsSet(!FSM)});
['pointerdown','pointerup','click'].forEach(t=>$('#fold').addEventListener(t,e=>{if(!FSM||!FO)return;if(e.target.closest('#fsb,#fselb,#fname,#fq,#fnb'))return;e.stopPropagation();if(t==='pointerup'){const d=e.target.closest('#fg .da');if(d){vib(5);const id=d.dataset.id;FSEL=FSEL.includes(id)?FSEL.filter(x=>x!==id):FSEL.concat(id);fsDraw()}}},true));
function fsExclude(f,ids){if(!f.auto)return;f.ex=[...new Set((f.ex||[]).concat(ids))];f.exk=[...new Set((f.exk||[]).concat(ids.map(id=>BY[id]&&BY[id].pkg).filter(Boolean)))];f.pin=(f.pin||[]).filter(id=>!ids.includes(id))}
function fsAfter(f,msg){prune();save();render();undoOffer();const still=S.pages.flat().concat(S.dock).includes(f)&&f.t==='f';if(still){FSM=false;FSEL=[];drawFolder()}else closeFolder();toast(msg)}
FBAR.addEventListener('click',e=>{const b=e.target.closest('[data-fb]');if(!b||b.disabled||!FO)return;e.stopPropagation();vib(6);const k=b.dataset.fb,f=FO,ids=FSEL.slice();
  if(k==='end'){fsSet(false);return}if(k==='all'){FSEL=[...$$('#fg .da')].map(d=>d.dataset.id);fsDraw();return}
  if(k==='home'){UNDOL=laySig();f.apps=f.apps.filter(id=>!ids.includes(id));fsExclude(f,ids);let miss=0;ids.forEach(id=>{const it={t:'a',id,iid:(S.iidN=(S.iidN||1)+1)};if(putFree(it,CUR)<0)miss++});fsAfter(f,(ids.length-miss)+' 個をホームに出しました'+(f.auto?'（このフォルダにはもう入りません）':''));return}
  if(k==='out'){UNDOL=laySig();f.apps=f.apps.filter(id=>!ids.includes(id));fsExclude(f,ids);fsAfter(f,ids.length+' 個をフォルダから外しました'+(f.auto?'。アプリを更新しても戻りません（フォルダの長押しで戻せます）':'（アプリ一覧には残ります）'));return}
  if(k==='move'){const L=S.pages.flat().concat(S.dock).filter(x=>x&&x.t==='f'&&x!==f&&!x.auto);if(!L.length){toast('ほかのフォルダがありません');return}menu(b,L.map(x=>[esc(x.name||'フォルダ')+'（'+x.apps.length+'）',()=>{UNDOL=laySig();x.apps=[...new Set(x.apps.concat(ids))];f.apps=f.apps.filter(id=>!ids.includes(id));fsExclude(f,ids);fsAfter(f,ids.length+' 個を「'+(x.name||'フォルダ')+'」へ移しました')}]))}});
/* スマートフォルダ：外したアプリを戻す */
{const h0=homeMenu;homeMenu=function(it,t){const a=h0(it,t);if(it.t==='f'&&it.auto&&(it.ex||[]).length)a.push(['外したアプリ（'+it.ex.filter(id=>BY[id]).length+'）を見る…',()=>fsExSheet(it)]);return a}}
function fsExSheet(f){$('#fex')&&$('#fex').remove();const L=(f.ex||[]).filter(id=>BY[id]);const o=el('<div class="lsh" id="fex"><div class="lsb"><h3>外したアプリ</h3><p class="icn">「'+esc(f.name||'フォルダ')+'」から外したアプリです。戻すと、また自動で入るようになります。</p><div class="icml">'+(L.length?L.map(id=>'<button data-id="'+esc(id)+'"><span class="ic" style="'+icoBg(BY[id])+'">'+icoIn(BY[id])+'</span><b>'+esc(BY[id].name)+'</b><i>戻す</i></button>').join(''):'<p>ありません</p>')+'</div><button class="pl q" data-x>とじる</button></div></div>');$('#app').appendChild(o);
  o.addEventListener('click',e=>{if(e.target===o||e.target.closest('[data-x]')){o.remove();return}const b=e.target.closest('[data-id]');if(!b)return;vib(6);const id=b.dataset.id,pk=BY[id]&&BY[id].pkg;f.ex=(f.ex||[]).filter(x=>x!==id);f.exk=(f.exk||[]).filter(x=>x!==pk);f._l=(f._l||[]).filter(x=>x!==id);save();render();b.remove();toast(BY[id].name+' を戻しました')})}
/* フォルダの中で長押しして動かす → 並べ替え */
{const f=$('#fold');let FD=null,GH=null;const LP=()=>gv('lp',380)+40;
  f.addEventListener('pointerdown',e=>{if(FSM||!FO)return;const d=e.target.closest('#fg .da');FD=d?{d,x:e.clientX,y:e.clientY,t:e.timeStamp,id:e.pointerId}:null});
  f.addEventListener('touchmove',e=>{if(FD&&(FD.drag||e.timeStamp-FD.t>LP())&&e.cancelable)e.preventDefault()},{passive:false});
  f.addEventListener('pointermove',e=>{if(!FD||e.pointerId!==FD.id)return;const dist=Math.hypot(e.clientX-FD.x,e.clientY-FD.y);if(!FD.drag){if(e.timeStamp-FD.t<LP()){if(dist>8)FD=null;return}if(dist<10)return;if(($('#fq')||{}).value){toast('探している間は並べ替えられません');FD=null;return}
      FD.drag=1;menuOff();vib(10);try{f.setPointerCapture(e.pointerId)}catch(_){}const ic=FD.d.querySelector('.ic'),r=ic.getBoundingClientRect();GH=ic.cloneNode(true);GH.id='fgh';GH.style.cssText='width:'+r.width+'px;height:'+r.height+'px';$('#app').appendChild(GH);FD.w=r.width;FD.d.classList.add('fdrag')}
    GH.style.transform='translate3d('+(e.clientX-FD.w/2)+'px,'+(e.clientY-FD.w/2)+'px,0) scale(1.15)';const tg=document.elementFromPoint(e.clientX,e.clientY),t=tg&&tg.closest('#fg .da');if(!t||t===FD.d)return;const g=$('#fg'),L=[...g.children],R=new Map(L.map(n=>[n,n.getBoundingClientRect()])),tr=t.getBoundingClientRect(),before=e.clientX<tr.left+tr.width/2;
    const ref=before?t:t.nextSibling;if(ref===FD.d||ref===FD.d.nextSibling&&!before)return;g.insertBefore(FD.d,ref);fdLay();L.forEach(n=>{const a=R.get(n),b=n.getBoundingClientRect();if(a&&(a.left!==b.left||a.top!==b.top)&&n!==FD.d)n.animate([{transform:'translate('+(a.left-b.left)+'px,'+(a.top-b.top)+'px)'},{transform:'none'}],{duration:200,easing:'cubic-bezier(.2,.9,.2,1)'})})});
  const end=e=>{if(!FD)return;const D=FD;FD=null;if(!D.drag)return;e.stopPropagation();if(GH){GH.remove();GH=null}D.d.classList.remove('fdrag');const ord=[...$$('#fg .da')].map(d=>d.dataset.id),f2=FO;if(!f2)return;f2.apps=ord.filter(id=>f2.apps.includes(id)).concat(f2.apps.filter(id=>!ord.includes(id)));if(f2.auto){f2.pin=f2.apps.slice();f2._l=f2.apps.slice()}save();render();drawFolder();vib(6)};
  f.addEventListener('pointerup',end,true);f.addEventListener('pointercancel',end,true)}
/* ---------- スタックに入れられる物 ---------- */
Object.assign(OWK,{clock:['時計',2,1,'時刻と日付・次のアラーム'],alarm:['次のアラーム',2,1,'鳴る時刻と、あと何時間'],sys:['端末',2,1,'空き容量・メモリ・電池'],ntl:['新しい通知',4,2,'届いた通知を3つ'],fapps:['よく使うアプリ',4,1,'よく使う順に並ぶ'],prog:['進み具合',4,1,'今日・今週・今月・今年'],moon:['月',2,1,'満ち欠けと月齢']});
const owT=()=>{const d=new Date();return d.getHours()+':'+two(d.getMinutes())};
const OW2={clock:(it,w,h)=>{const d=new Date(),al=IS_APK?ltCache('alarm',60000,()=>NJ('nextAlarm')):(window.MOCKALARM||0);return '<div class="o2 o2ck"><b class="ckf">'+owT()+'</b><span>'+(d.getMonth()+1)+'月'+d.getDate()+'日（'+'日月火水木金土'[d.getDay()]+'）</span>'+(al>Date.now()&&h>=1?'<small>⏰ '+hm(al)+'</small>':'')+'</div>'},
  alarm:()=>{const t=IS_APK?ltCache('alarm',60000,()=>NJ('nextAlarm')):(window.MOCKALARM||0);if(!(t>Date.now()))return '<div class="o2 o2e">アラームはありません</div>';const m=Math.round((t-Date.now())/60000);return '<div class="o2 o2al"><small>次のアラーム</small><b>'+hm(t)+'</b><span>あと'+(m<60?m+'分':Math.floor(m/60)+'時間'+(m%60?m%60+'分':''))+'</span></div>'},
  sys:()=>{const v=IS_APK?ltCache('sys',60000,()=>NJ('sysInfo')):(window.MOCKSYS||null),b=battNow()||{};const row=(l,p,t)=>'<div class="o2r"><span>'+l+'</span><i><u style="width:'+Math.round(p*100)+'%"></u></i><b>'+t+'</b></div>';return '<div class="o2 o2sy">'+(v&&v.stTotal?row('空き容量',1-v.stFree/v.stTotal,(v.stFree/1e9).toFixed(0)+'GB'):'')+(v&&v.memTotal?row('メモリ',1-v.memFree/v.memTotal,Math.round((1-v.memFree/v.memTotal)*100)+'%'):'')+(b.level>=0?row('電池',b.level/100,b.level+'%'):'')+(!v&&!(b.level>=0)?'<p class="o2e">アプリ版で出ます</p>':'')+'</div>'},
  ntl:(it,w,h)=>{const L=ntList().filter(n=>(n.title||n.text)&&!n.ongoing).sort((a,b)=>b.t-a.t).slice(0,h>=2?3:1);return '<div class="o2 o2nt">'+(L.length?L.map(n=>{const a=muApp(n.pkg);return '<div>'+(a?'<span class="ic" style="'+icoBg(a)+'">'+icoIn(a)+'</span>':'')+'<p><b>'+esc(n.title||n.app||'')+'</b>'+esc(n.text||'')+'</p></div>'}).join(''):'<p class="o2e">新しい通知はありません</p>')+'</div>'},
  fapps:(it,w)=>{const u=id=>(S.use[id]||[0])[0];const L=APPS.filter(a=>!S.hidden.includes(a.id)).sort((a,b)=>u(b.id)-u(a.id)).slice(0,Math.max(3,w*2));return '<div class="o2 o2ap">'+L.map(a=>'<button data-app="'+esc(a.id)+'"><span class="ic" style="'+icoBg(a)+'">'+icoIn(a)+'</span></button>').join('')+'</div>'},
  prog:()=>{const d=new Date(),y=d.getFullYear(),dd=(d.getHours()*60+d.getMinutes())/1440,wk=(((d.getDay()+6)%7)+dd)/7,mo=(d.getDate()-1+dd)/new Date(y,d.getMonth()+1,0).getDate(),yr=(d-new Date(y,0,1))/(new Date(y+1,0,1)-new Date(y,0,1));const r=(l,p)=>'<div class="o2r"><span>'+l+'</span><i><u style="width:'+(p*100).toFixed(1)+'%"></u></i><b>'+Math.floor(p*100)+'%</b></div>';return '<div class="o2 o2sy">'+r('今日',dd)+r('今週',wk)+r('今月',mo)+r('今年',yr)+'</div>'},
  moon:()=>{const p=moonAge(new Date()),nm=p<.03||p>.97?'新月':p<.22?'三日月':p<.28?'上弦':p<.47?'十三夜':p<.53?'満月':p<.72?'寝待月':p<.78?'下弦':'有明月';return '<div class="o2 o2mo">'+moonSvg(p)+'<div><b>'+nm+'</b><span>月齢 '+(p*29.53).toFixed(1)+'</span></div></div>'}};
{const b0=owBody;owBody=function(k,it,w,h){if(OW2[k])return OW2[k](it,w,h);if(/^lib:/.test(k)){const L=(S.cwLib||[]).find(x=>'lib:'+x.id===k);if(!L)return '<div class="o2 o2e">自作ウィジェットが見つかりません</div>';return b0('cw',{t:'o',k:'cw',cw:L.d,w,h,oid:-1},w,h)}return b0(k,it,w,h)}}
{const s0=owSig;owSig=function(it){const k=it.k==='stack'?(it.ks||[])[(it.i||0)%((it.ks||[1]).length)]:it.k;if(OW2[k]||/^lib:/.test(k||''))return k+'|'+liveSig()+'|'+ntCount()+'|'+(it.i||0)+'|'+(it.w||0)+'x'+(it.h||0)+'|'+(k==='fapps'?JSON.stringify(S.use).length:'');return s0(it)}}
{const t0=owTap;owTap=function(elm,it,e){const k=it.k==='stack'?(it.ks||[])[(it.i||0)%((it.ks||[1]).length)]:it.k;if(OW2[k]){const t=document.elementFromPoint(e.clientX,e.clientY)||elm,b=t.closest('[data-app]');if(it.k==='stack'&&(t.closest('.sdots')||e.clientX>elm.getBoundingClientRect().right-30))return t0(elm,it,e);vib(6);if(b&&BY[b.dataset.app]){launch(BY[b.dataset.app],b);return}if(k==='ntl'){doAct('notifs');return}if(k==='clock'||k==='alarm'){const a=APPS.find(x=>/deskclock|clock|時計/i.test(x.pkg+x.name));if(a)launch(a,elm);return}return}return t0(elm,it,e)}}
/* ---------- ライブアイコン：アプリごとの中身 ---------- */
{const D0={ltAll:0};Object.keys(D0).forEach(k=>{DEFS[k]=D0[k];if(S[k]==null)S[k]=D0[k]})}
Object.assign(LTN,{smart:'アプリに合わせる',timer:'タイマー・ストップウォッチ',weather:'天気（通知から）',feed:'アプリの通知から'});
const ntOfA=a=>ltCache('nt',1500,()=>ntList()).filter(n=>n.pkg===a.pkg).sort((x,y)=>(y.ongoing?1:0)-(x.ongoing?1:0)||y.t-x.t);
const APPT=a=>{const s=((a.pkg||'')+' '+(a.name||'')).toLowerCase();return /deskclock|\bclock\b|時計|アラーム|alarm/.test(s)?'clock':/weather|天気|tenki|ウェザー/.test(s)?'weather':/maps|navi|ナビ|地図|waze/.test(s)?'nav':/spotify|music|ミュージック|音楽|youtube|podcast|radiko|amazon.*mp3|prime.*music|line.*music|awa/.test(s)?'media':/download|store|playstore|vending|update/.test(s)?'prog':/fit|health|歩|step|ヘルス/.test(s)?'fit':''};
const WXI=t=>/雷/.test(t)?'⚡':/雪/.test(t)?'❄':/雨|rain|shower/i.test(t)?'☂':/曇|くもり|cloud/i.test(t)?'☁':/霧|fog/i.test(t)?'🌫':/晴|sun|clear|fine/i.test(t)?'☀':'';
const LT3={
  timer:a=>{const n=ntOfA(a).find(x=>x.ongoing&&/\d{1,2}:\d{2}/.test((x.title||'')+' '+(x.text||'')));if(!n)return null;const s=(n.title||'')+' '+(n.text||''),t=/(\d{1,2}:\d{2}(?::\d{2})?)/.exec(s)[1],sw=/ストップウォッチ|stopwatch/i.test(s);return '<div class="lti ltti"><small>'+(sw?'⏱':'⏳')+'</small><b>'+t+'</b></div>'},
  weather:a=>{const L=ntOfA(a);for(const n of L){const s=(n.title||'')+' '+(n.text||''),tm=/(-?\d{1,2}(?:\.\d)?)\s*(?:°|℃|度)/.exec(s);if(!tm)continue;const pr=/(?:降水|雨|rain|precip)[^\d]{0,8}(\d{1,3})\s*%/i.exec(s)||/(\d{1,3})\s*%/.exec(s);return '<div class="lti ltwx"><i>'+(WXI(s)||'🌡')+'</i><b>'+Math.round(+tm[1])+'°</b>'+(pr?'<small>☂'+pr[1]+'%</small>':'')+'</div>'}return null},
  feed:a=>{const n=ntOfA(a).find(x=>x.ongoing&&((x.title||'')+(x.text||'')).trim())||null;if(!n)return null;const s=(n.title||'')+' '+(n.text||''),m=/(\d+(?:\.\d+)?\s*(?:km|m|分|%|歩|件))/.exec(s);if(!m)return null;return '<div class="lti ltfd"><b>'+esc(m[1].replace(/\s+/g,''))+'</b><small>'+esc((n.title||'').slice(0,5))+'</small></div>'},
  smart:a=>{const m=ltCache('mu',800,()=>MU());if(m&&m.on&&m.pkg===a.pkg)return ltRun(a,'music');const t=APPT(a);if(t==='clock')return LT3.timer(a)||null;if(t==='weather')return LT3.weather(a);if(t==='nav'||t==='prog'||t==='fit')return LT3.feed(a);return null}};
const ltRun=(a,k)=>{const o=S.lt[a.id];S.lt[a.id]={k};let h=null;try{h=ltIcon(a)}catch(_){}if(o)S.lt[a.id]=o;else delete S.lt[a.id];return h};
{const k0=ltKind;ltKind=function(a,k){if(k&&k!=='auto')return k;const m=ltCache('mu',800,()=>MU()),t=APPT(a);if(m&&m.on&&m.pkg===a.pkg)return 'music';if(t==='clock'&&LT3.timer(a))return 'timer';if(t==='weather')return 'weather';if(t==='nav'||t==='prog'||t==='fit')return 'feed';if(t==='media')return 'music';return k0(a,k)}}
{const l0=ltIcon;ltIcon=function(a){const c=(S.lt||{})[a.id];if(!c){if(S.ltAll&&ltOn()&&!ltRun.busy){ltRun.busy=1;let h=null;try{h=LT3.smart(a)}catch(_){}ltRun.busy=0;return h}return null}if(!ltOn())return null;const k=ltKind(a,c.k);if(LT3[k])return LT3[k](a);return l0(a)}}
LTALL.splice(1,0,'smart');LTALL.push('timer','weather','feed');Object.assign(LTNEED,{smart:'情報がある時だけ変わります',timer:'時計アプリでタイマーを動かすと出ます',weather:'天気アプリの通知に気温があると出ます',feed:'ナビ・ダウンロードなど、続いている通知があると出ます'});
{const p0=ltPick;ltPick=function(a){p0(a);const o=$('#ltp .lsb');if(!o)return;o.querySelector('.icn').insertAdjacentHTML('afterend','<button class="row" data-lall><span>どのアプリも「アプリに合わせる」にする<small>再生中のアプリはジャケット、時計はタイマー、天気は気温…。情報がある時だけ変わります</small></span><span class="tg'+(S.ltAll?' on':'')+'"></span></button>');o.querySelector('[data-lall]').addEventListener('click',e=>{e.stopPropagation();vib(6);S.ltAll=S.ltAll?0:1;save();render();e.currentTarget.querySelector('.tg').classList.toggle('on',!!S.ltAll);toast(S.ltAll?'どのアプリも、情報がある時はライブアイコンになります':'元に戻しました')})}}
{const b0=ORBIT_N.back;ORBIT_N.back=function(){const x=$('#fex');if(x){x.remove();return true}if(FSM&&FO){fsSet(false);return true}return b0.call(ORBIT_N)}}
setInterval(()=>{if(document.hidden||!S.ltAll)return;renderSoon()},20000);
Object.assign(window.FX,{morphKids,muFix,wpLinkCalc,fsSet,fsExSheet,OW2,LT3,APPT,get FSEL(){return FSEL}});Object.defineProperty(window.FX,'FSEL',{get:()=>FSEL,configurable:true});Object.defineProperty(window.FX,'FSM',{get:()=>FSM,configurable:true});Object.defineProperty(window.FX,'WPL',{get:()=>WPL,configurable:true});
