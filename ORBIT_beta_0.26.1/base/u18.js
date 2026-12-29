/* ── 0.18：フォルダの見え方と通知、案内の一新 ──
   ・フォルダの板が明るい壁紙だと見えない（素材のガラスが薄い）→ 板の見た目を選べるようにし、初期は「濃い」。下にまだある時は端をぼかして知らせる
   ・フォルダの中でも、どのアプリに通知があるか分かる（アイコンの角に数）。上に「通知のあるアプリ」の札
   ・中身が多い時はフォルダの中で探せる
   ・アプリ一覧のアイコンにも通知の数
   ・最初の案内を一新（8枚。触って試せる） */
{const D0={fd:{bg:'dark',op:88,blur:16,rad:30,cols:3,isz:100,lab:1,line:1,nb:1,view:'scroll',rows:4}};Object.keys(D0).forEach(k=>{DEFS[k]=JSON.parse(JSON.stringify(D0[k]));S[k]=Object.assign({},D0[k],S[k]||{})})}
function fdApply(){const f=S.fd,b=$('#fbox'),r=document.documentElement.style;if(!b)return;['dark','light','tint','mat'].forEach(k=>b.classList.toggle('fd-'+k,f.bg===k));b.classList.toggle('fd-noline',!f.line);b.classList.toggle('fd-nolab',!f.lab);r.setProperty('--fd-op',(f.op/100).toFixed(2));r.setProperty('--fd-blur',f.blur+'px');r.setProperty('--fd-rad',f.rad+'px');r.setProperty('--fd-cols',f.cols);r.setProperty('--fd-isz',(f.isz/100).toFixed(2))}
const bdNum=n=>S.bdShape==='dot'?'':n>99?'99+':String(n);
{const d0=drawFolder;drawFolder=function(){d0();if(!FO)return;fdApply();const g=$('#fg'),bx=$('#fbox');
  /* アプリごとの通知 */
  let nb=[];g.querySelectorAll('.da').forEach(n=>{const a=BY[n.dataset.id];if(!a)return;const c=S.badge&&!(S.bdOff||{})[a.id]?(BADGE[a.pkg]||0):0;let s=n.querySelector('.bd');if(c){if(!s){s=el('<b class="bd"></b>');n.appendChild(s)}s.textContent=bdNum(c);nb.push([a,c])}else if(s)s.remove()});
  let row=$('#fnb');if(!row){row=el('<div id="fnb"></div>');bx.insertBefore(row,g)}row.innerHTML=nb.length&&S.fd.nb?'<span>通知</span>'+nb.sort((x,y)=>y[1]-x[1]).map(([a,c])=>'<button data-id="'+esc(a.id)+'">'+icoH(a)+'<i>'+esc(a.name)+'</i><b>'+c+'</b></button>').join(''):'';
  /* 多い時は探す */
  let q=$('#fq');if(FO.apps.length>12){if(!q){q=el('<input id="fq" type="search" placeholder="このフォルダの中を探す" aria-label="フォルダの中を探す">');bx.insertBefore(q,row)}}else if(q){q.remove()}
  requestAnimationFrame(fdScroll)}}
function fdScroll(){const b=$('#fbox');if(b)b.classList.toggle('more',b.scrollHeight-b.scrollTop-b.clientHeight>8)}
$('#fbox').addEventListener('scroll',fdScroll,{passive:true});
$('#fbox').addEventListener('input',e=>{if(e.target.id!=='fq')return;const v=norm(e.target.value.trim());$('#fg').querySelectorAll('.da').forEach(n=>{const a=BY[n.dataset.id];n.style.display=!v||a&&norm(a.name).includes(v)?'':'none'});fdScroll()});
$('#fbox').addEventListener('click',e=>{const b=e.target.closest('#fnb button');if(!b)return;e.stopPropagation();const a=BY[b.dataset.id];if(a){vib(6);launch(a,$('.ic',b))}},true);
{const o0=openFolder;openFolder=function(it){const q=$('#fq');if(q)q.value='';FOPEN=Date.now();return o0(it)}}
/* 0.18.1：開いた直後の「押した指の続き」（指を離した時に出る click）が、開いたフォルダの中の近道に当たって、近道が動いてフォルダが閉じていた。開いて 0.45 秒は中の押す操作を受けない */
let FOPEN=0;['click','pointerup'].forEach(t=>$('#fold').addEventListener(t,e=>{if(Date.now()-FOPEN<450){e.stopPropagation();e.preventDefault()}},true));
/* 通知が変わったら、開いているフォルダにも */
{const o0=ORBIT_N.on;ORBIT_N.on=function(t,j){const r=o0(t,j);if(t==='notif'&&FO)drawFolder();return r}}
/* アプリ一覧にも通知の数 */
function ddBadges(){$('#dl').querySelectorAll('.da').forEach(n=>{const a=BY[n.dataset.id],c=S.badge&&a?(BADGE[a.pkg]||0):0;let s=n.querySelector(':scope>.bd');if(c){if(!s){s=el('<b class="bd"></b>');n.appendChild(s)}s.textContent=bdNum(c)}else if(s)s.remove()})}
{const d0=drawDrawer;drawDrawer=function(){d0();ddBadges()}}
{const d0=drawer;drawer=function(o,v){const r=d0(o,v);if(o)ddBadges();return r}}
{const o0=ORBIT_N.on;ORBIT_N.on=function(t,j){const r=o0(t,j);if(t==='notif'&&DY.t===0)ddBadges();return r}}
/* フォルダの見た目の設定（フォルダを長押し → 見た目） */
function fdEdit(){let o=$('#ladd');if(o)o.remove();const f=S.fd,keep=JSON.parse(JSON.stringify(f));o=el('<div id="ladd" class="lsh lite"><div class="lsb"></div></div>');$('#app').appendChild(o);
  const seg=(k,opts)=>'<div class="seg wr">'+opts.map(([v,n])=>'<button data-fk="'+k+'" data-v="'+v+'"'+(String(f[k])===String(v)?' class="on"':'')+'>'+n+'</button>').join('')+'</div>',sl=(k,l,a,b,u)=>'<label class="lf">'+l+' <i>'+f[k]+(u||'')+'</i><input type="range" min="'+a+'" max="'+b+'" value="'+f[k]+'" data-fr="'+k+'"></label>';
  const draw=()=>{$('.lsb',o).innerHTML='<h3>フォルダの見た目</h3><p class="pd">すべてのフォルダに効きます。後ろでフォルダを開いて見せています。</p><div class="lf">板'+seg('bg',[['dark','濃い'],['light','明るい'],['tint','フォルダの色'],['mat','素材（ガラスなど）']])+'</div>'+sl('op','板の濃さ',30,100,'%')+sl('blur','後ろのぼかし',0,30,'px')+sl('rad','角の丸み',8,44,'px')+'<div class="lf">列'+seg('cols',[[3,'3'],[4,'4'],[5,'5']])+'</div>'+sl('isz','アイコンの大きさ',70,130,'%')+'<label class="lf ck"><input type="checkbox" data-fc="lab"'+(f.lab?' checked':'')+'> アプリ名</label><label class="lf ck"><input type="checkbox" data-fc="line"'+(f.line?' checked':'')+'> 縁の線</label><label class="lf ck"><input type="checkbox" data-fc="nb"'+(f.nb?' checked':'')+'> 上に「通知のあるアプリ」</label><div class="seg"><button data-ok class="on">決める</button><button data-rs>初期に戻す</button></div>'};draw();
  const up=()=>{fdApply();save()};
  o.addEventListener('input',e=>{const k=e.target.dataset.fr;if(k){f[k]=+e.target.value;e.target.parentNode.querySelector('i').textContent=f[k]+({op:'%',blur:'px',rad:'px',isz:'%'}[k]||'');up()}});
  o.addEventListener('change',e=>{const k=e.target.dataset.fc;if(k){f[k]=e.target.checked?1:0;up();if(FO)drawFolder()}});
  o.addEventListener('click',e=>{const t=e.target;if(t===o){o.remove();return}const b=t.closest('button');if(!b)return;vib(5);if(b.dataset.fk){f[b.dataset.fk]=isNaN(+b.dataset.v)?b.dataset.v:+b.dataset.v;up();draw();if(FO)drawFolder()}else if(b.dataset.rs!=null){Object.assign(f,DEFS.fd);up();draw();if(FO)drawFolder()}else if(b.dataset.ok!=null){o.remove();toast('フォルダの見た目を決めました')}})}
{const h0=homeMenu;homeMenu=function(it,t){const a=h0(it,t);if(it.t==='f')a.push(['フォルダの見た目…',()=>{openFolder(it);setTimeout(fdEdit,260)}]);return a}}
fdApply();
/* ========== 最初の案内（一新） ========== */
const OBV=2;
onboard=function(again){let o=$('#onb');if(o)o.remove();let st=0;o=el('<div id="onb" class="v2"><div class="obx"></div></div>');$('#app').appendChild(o);const box=$('.obx',o),isHome=()=>{try{return IS_APK&&NV.homeRole&&NV.homeRole()==='orbit'}catch(_){return false}},ps=()=>IS_APK?(NJ('state')||{}):{};
  const ph=(cls,inner)=>'<div class="obp '+cls+'"><div class="obs">'+inner+'</div></div>';
  const steps=[
   ()=>'<h2>'+(again||!S.onb?'ORBIT へようこそ':'ORBIT が新しくなりました')+'</h2><p>ふだんは静かで、触ると応えるホーム。<br>ここでは、毎日使う操作と新しくできることを8枚で紹介します。</p>'+(IS_APK&&!isHome()?'<button class="pri" data-ob="home">ORBIT を標準のホームにする</button><p class="sm">Android の確認画面が出ます。</p>':'<p class="sm ok">✓ 標準のホームになっています</p>'),
   ()=>'<h2>基本は3つ</h2>'+ph('g3','<i class="fu"></i><i class="fd"></i><i class="fl"></i>')+'<ul><li><b>上へ払う</b>アプリ一覧と検索</li><li><b>下へ払う</b>通知の一覧（Studio で変えられます）</li><li><b>空いた所を長押し</b>編集・ウィジェット・設定</li></ul><div class="obt"><button data-ob="try:apps">一覧を開いてみる</button><button data-ob="try:notifs">通知を開いてみる</button></div>',
   ()=>'<h2>アイコンでできること</h2>'+ph('gi','<i class="ic0"></i><i class="pp"></i>')+'<ul><li><b>長押し</b>ポップアップ・ライブアイコン・タグ・操作の設定</li><li><b>上下に払う</b>決めたアプリだけ、ポップアップやシャッター</li><li><b>同じアプリ</b>いくつでも置けます</li><li><b>フォルダ</b>押した所から開き、中でもどのアプリの通知か分かります</li></ul>',
   ()=>'<h2>ホームの作りを選ぶ</h2><p>あとから何度でも切り替えられ、ほかの作りの中身は消えません。</p><div class="obl">'+[['classic','クラシック','アイコンとウィジェット'],['info','インフォメーション','情報のブロック'],['canvas','キャンバス','自由に置く']].map(([k,n,d])=>'<button data-ob="lay:'+k+'" class="'+(curLay()===k?'on':'')+'"><span class="th th-'+k+'"><i></i><i></i><i></i></span><b>'+n+'</b><small>'+d+'</small></button>').join('')+'</div>',
   ()=>'<h2>探すのは検索から</h2><p>アプリだけでなく、Android の設定・連絡先・予定・メモ・フォルダまで。</p><div class="obq">'+['#学校','5km','100ドル 円','設定 wi-fi','ブラウザ シークレット'].map(x=>'<button data-ob="q:'+esc(x)+'">'+esc(x)+'</button>').join('')+'</div><p class="sm">押すと、その言葉で検索を開きます。アプリ一覧の右の文字をなぞると、その文字の所へ飛びます。</p>',
   ()=>'<h2>見た目</h2><div class="wg">'+Object.entries(WD).map(([k,w])=>'<button data-ob="w:'+k+'" class="'+(S.world===k?'on':'')+'" style="background:'+BGS[w.look.bg][1](w.look.bgHue)+'">'+w.n+'</button>').join('')+'</div><div class="obt"><button data-ob="wp">壁紙の画像を選ぶ</button><button data-ob="dyn" class="'+(S.dyn==='wall'?'on':'')+'">さし色を壁紙に合わせる'+(S.dyn==='wall'?' ✓':'')+'</button><button data-ob="mo">動きを調整</button></div>',
   ()=>'<h2>状況に合わせて変わる</h2>'+ph('ga','<i class="t1">🎧</i><i class="ar">→</i><i class="t2">♪</i>')+'<p>「イヤホンをつないだら音楽」「夜は落ち着いた見た目」のような決まりを作れます。<b>自分で入れた時だけ</b>動き、触っている時は待ちます。</p><div class="obt"><button data-ob="auto">自動切り替えを見る</button></div>',
   ()=>{const s=ps();const P=[['notif','通知へのアクセス','通知の数・一覧・音楽',!!s.notif,'notifp'],['cal','カレンダー','予定のブロック・検索',!!s.cal,'calp']];return '<h2>許可と設定</h2><p>使いたい物だけ許可してください。あとからでも大丈夫です。</p><div class="obperm">'+P.map(([k,n,d,on,a])=>'<div class="'+(on?'ok':'')+'"><b>'+n+'</b><small>'+d+'</small><button data-ob="'+a+'"'+(on||!IS_APK?' disabled':'')+'>'+(on?'許可済み':IS_APK?'許可する':'アプリ版で')+'</button></div>').join('')+'</div><p class="sm">細かい設定はすべて <b>ORBIT Studio</b>（アプリ一覧にあります）。この案内は ホームの設定 →「使い方」でもう一度見られます。</p>'}];
  const draw=dir=>{box.innerHTML='<div class="dots">'+steps.map((_,i)=>'<i class="'+(i===st?'on':'')+'"></i>').join('')+'</div><div class="obd">'+steps[st]()+'</div><div class="ft"><button data-ob="'+(st?'prev':'skip')+'">'+(st?'戻る':'飛ばす')+'</button><button class="pri" data-ob="next">'+(st<steps.length-1?'次へ':'はじめる')+'</button></div>';if(!RM)$('.obd',box).animate([{opacity:0,transform:'translateX('+(dir<0?-24:24)+'px)'},{opacity:1,transform:'none'}],{duration:MO.d(280),easing:'cubic-bezier(.2,.8,.2,1)'})};
  const end=()=>{S.onb=1;S.onbV=OBV;save();o.animate([{opacity:1},{opacity:0}],{duration:200}).onfinish=()=>o.remove()};
  const away=(fn,back)=>{o.style.display='none';fn();const w=()=>{if($('#ladd')||$('#moed')||$('#ntp')||DY.t===0||$('#apick')){setTimeout(w,500);return}o.style.display='';draw()};setTimeout(w,back||900)};
  let sx=null;box.addEventListener('pointerdown',e=>{sx=e.clientX});box.addEventListener('pointerup',e=>{if(sx==null)return;const dx=e.clientX-sx;sx=null;if(Math.abs(dx)>60&&!e.target.closest('.wg,.obq,.obl')){if(dx<0&&st<steps.length-1){st++;draw(1)}else if(dx>0&&st>0){st--;draw(-1)}}});
  o.addEventListener('click',e=>{const b=e.target.closest('[data-ob]');if(!b||b.disabled)return;const k=b.dataset.ob;vib(6);
    if(k==='next'){if(++st>=steps.length)end();else draw(1)}else if(k==='prev'){st=Math.max(0,st-1);draw(-1)}else if(k==='skip')end();else if(k==='home')NJ('requestHome');
    else if(k==='try:apps')away(()=>drawer(true));else if(k==='try:notifs')away(()=>doAct('notifs'));else if(k.startsWith('lay:')){S.layout=k.slice(4);save();layApply(true);draw()}
    else if(k.startsWith('q:'))away(()=>{drawer(true);setTimeout(()=>{const i=$('#q input');i.value=k.slice(2);i.dispatchEvent(new Event('input',{bubbles:true}))},300)});
    else if(k==='wp'){wpPick();setTimeout(draw,1500)}else if(k[0]==='w'&&k[1]===':'){pickWorld(k.slice(2));setTimeout(draw,500)}else if(k==='dyn'){S.dyn=S.dyn==='wall'?'off':'wall';save();dynApply(true);draw()}else if(k==='mo')away(moEdit);else if(k==='auto')away(autoSheet);
    else if(k==='notifp')NJ('openSettings','notif-access');else if(k==='calp')NJ('requestCalendar')});
  {const o1=ORBIT_N.on;if(!onboard._w){onboard._w=1;ORBIT_N.on=function(t,j){const r=o1(t,j);if((t==='perm'||t==='resume')&&$('#onb'))setTimeout(()=>{const x=$('#onb .obperm');if(x)$('#onb [data-ob=next]')&&draw(0)},300);return r}}}
  draw(1)};
{const b0=ORBIT_N.back;ORBIT_N.back=function(){const o=$('#onb');if(o&&o.style.display!=='none'){o.querySelector('[data-ob=prev],[data-ob=skip]').click();return true}return b0.call(ORBIT_N)}}
/* 前から使っている人にも、新しい案内を一度だけ */
if(S.onb&&(S.onbV||0)<OBV&&!navigator.webdriver&&!PREVIEW)setTimeout(()=>{if(!$('#onb')&&!$('#perm'))onboard(false)},1600);
Object.assign(window.FX,{fdEdit,fdApply,onboard:a=>onboard(a)});
