/* ── 0.12：アプリ操作の進化（第2段階）──
   ・アプリごとの操作：押す／上へ払う／下へ払う／2回押す に「開く・ポップアップ・シャッター・ショートカット・アプリ情報」を割り当て
   ・ポップアップ（Niagara 型）：アイコンの場所から開く小さな板。再生中の曲・このアプリの通知・ショートカット・関連アプリ
   ・シャッター（Shutters）：アイコンから情報の板が広がる（音楽・予定・電池・時計・通知・メモ）
   ・カバー（Covers）：フォルダを押すと決めたアプリが開き、払うとフォルダが開く
   ・アプリ一覧：五十音・ABC の索引、前回の位置を覚える、種類の手直し（自動の分類で上書きしない） */
S.ft=Object.assign({pop:1,cover:1,shutter:1,dIndex:1},S.ft);
{const D0={popSz:'m',popDir:'auto',popBg:'glass',popOp:92,popRad:26,dPos:'keep'};Object.keys(D0).forEach(k=>{DEFS[k]=D0[k];if(S[k]==null)S[k]=D0[k]})}
if(!S.ax)S.ax={};if(!S.catX)S.catX={};
const CTRA={getBoundingClientRect:()=>({left:W/2-1,top:H*.62,width:2,height:2,right:W/2+1,bottom:H*.62+2})};const IAN={launch:'開く',pop:'ポップアップ',shutter:'シャッター',shortcuts:'ショートカット',info:'アプリ情報',none:'なし'};
const SHN={auto:'自動',music:'音楽',cal:'予定',batt:'電池',clock:'時計',notif:'通知',memo:'メモ'};
const axOf=id=>(S.ax||{})[id]||null;
const axOn=k=>S.ft[k]!==0;
const actOk=a=>a&&a!=='none'&&!(a==='pop'&&!axOn('pop'))&&!(a==='shutter'&&!axOn('shutter'));
/* ---- 指 ---- */
function iaCan(elm,dir){const it=elm&&elm._it;if(!it||EDIT)return false;if(it.t==='f')return !!(it.cover&&axOn('cover')&&BY[it.cover]);if(it.t!=='a')return false;const c=axOf(it.id);return !!(c&&actOk(c[dir==='up'?'up':'down']))}
function iaMove(elm,dy){const ic=$('.ic',elm);if(!ic)return;const v=Math.max(-22,Math.min(22,dy*.25));ic.style.transition='none';ic.style.translate='0 '+v+'px';ic.style.scale=String(1+Math.abs(v)/160)}
function iaEnd(elm,dy,dir){const ic=$('.ic',elm);if(ic){ic.style.transition='translate .3s cubic-bezier(.2,1.4,.4,1),scale .3s cubic-bezier(.2,1.4,.4,1)';ic.style.translate='';ic.style.scale='';setTimeout(()=>{ic.style.transition=''},320)}if(Math.abs(dy)<26)return;const it=elm._it;vib(8);
  if(it.t==='f'){openFolder(it);return}const c=axOf(it.id);runIA(c[dir==='up'?'up':'down'],it,elm)}
function runIA(act,it,elm){const a=BY[it.id];if(!a)return;if(act==='launch')launch(a,$('.ic',elm)||elm);else if(act==='pop')popOpen(elm,a);else if(act==='shutter')shutOpen(elm,a);else if(act==='shortcuts'){const l=scItems(a,6);if(l.length)menu($('.ic',elm)||elm,l);else toast(a.name+' にはショートカットがありません')}else if(act==='info')info(a)}
let DTAP=null;
{const t0=tapItem;tapItem=function(elm,e){const it=elm._it;
  if(it&&it.t==='f'&&it.cover&&axOn('cover')&&BY[it.cover]&&!elm.classList.contains('big')){launch(BY[it.cover],$('.ic',elm));return}
  const c=it&&it.t==='a'?axOf(it.id):null;if(!c)return t0(elm,e);const tap=actOk(c.tap)?c.tap:'launch';
  if(actOk(c.dbl)){if(DTAP&&DTAP.elm===elm){clearTimeout(DTAP.t);DTAP=null;vib(10);runIA(c.dbl,it,elm);return}DTAP={elm,t:setTimeout(()=>{DTAP=null;tap==='launch'?t0(elm,e):runIA(tap,it,elm)},240)};return}
  if(tap==='launch')return t0(elm,e);vib(6);runIA(tap,it,elm)}}
/* ---- 板の置き場所：アイコンの上か下。アイコンの所から広がる ---- */
function floatAt(box,r,w){const sp=12,h=box.offsetHeight,H=box.parentElement.clientHeight||window.innerHeight,up=S.popDir==='up'?true:S.popDir==='down'?false:(r.top-h-sp>40&&(r.top>H-r.bottom||r.bottom+h+sp>H-20));const x=clamp(r.left+r.width/2-w/2,10,W-w-10),y=Math.min(H-h-10,r.bottom+sp);box.style.left=x+'px';if(up){box.style.top='auto';box.style.bottom=(H-r.top+sp)+'px';box.style.maxHeight=(r.top-sp-10)+'px'}else{box.style.top=y+'px';box.style.maxHeight=(H-y-10)+'px'}box.style.transformOrigin=(r.left+r.width/2-x)+'px '+(up?h:0)+'px';return up}
const icRect=elm=>{if(!elm||!elm.isConnected)return $('#home').getBoundingClientRect();const n=$('.ic',elm);if(!n)return elm.getBoundingClientRect();const R=elm.getBoundingClientRect(),l=R.left+n.offsetLeft,t=R.top+n.offsetTop;return{left:l,top:t,width:n.offsetWidth,height:n.offsetHeight,right:l+n.offsetWidth,bottom:t+n.offsetHeight}};
function popClose(id){const o=$('#'+id);if(!o)return;const b=o.firstElementChild;o.classList.add('out');if(!RM&&b._from){const f=b._from;b.animate([{transform:'none',opacity:1},{transform:f,opacity:0}],{duration:200,easing:'cubic-bezier(.4,0,.6,1)',fill:'forwards'})}setTimeout(()=>{o.remove();wKick()},RM?0:190)}
/* ---- ポップアップ ---- */
function popHtml(a){const c=axOf(a.id)||{},P=Object.assign({np:1,nt:1,sc:1,apps:[]},c.pop||{}),m=MU();let h='<div class="pph">'+icoH(a)+'<b>'+esc(a.name)+'</b><button data-pp="open">開く</button><button data-pp="edit" aria-label="ポップアップと操作の設定">⋯</button></div>';
  if(P.np&&m&&m.on&&m.pkg===a.pkg)h+='<div class="ppm">'+musicBody(4,1)+'</div>';
  if(P.nt){const L=ntList().filter(n=>n.pkg===a.pkg&&(n.title||n.text)&&!n.ongoing).sort((x,y)=>y.t-x.t).slice(0,4);if(L.length)h+='<div class="ppn">'+L.map(n=>'<div class="inn" data-nk="'+esc(n.key)+'"><div><b>'+esc(n.title||'')+'</b><i>'+rel(n.t)+'</i>'+(n.text?'<span>'+esc(n.text)+'</span>':'')+'</div>'+(n.clear!==false?'<button data-nx2="'+esc(n.key)+'" aria-label="消す">✕</button>':'')+'</div>').join('')+'</div>'}
  if(P.sc){const L=shortcuts(a).slice(0,4);if(L.length)h+='<div class="pps">'+L.map(s=>'<button data-sid="'+esc(s.id)+'">'+esc(s.label)+'</button>').join('')+'</div>'}
  const A=(P.apps||[]).map(id=>BY[id]).filter(Boolean);if(A.length)h+='<div class="iap ppa">'+A.map(x=>'<div class="da" data-id="'+esc(x.id)+'">'+icoH(x)+'<em>'+esc(x.name)+'</em></div>').join('')+'</div>';else if(h.indexOf('ppm')<0&&h.indexOf('ppn')<0&&h.indexOf('pps')<0)h+='<p class="i0">「⋯」で、関連するアプリやショートカットを足せます</p>';return h}
function popOpen(elm,a){popClose('pop');popClose('shut');const r=icRect(elm),w={s:230,m:286,l:340}[S.popSz]||286;
  const o=el('<div id="pop" class="fl"><div class="flb bg-'+S.popBg+'" style="width:'+w+'px;--fo:'+(S.popOp/100)+';--fr:'+S.popRad+'px">'+popHtml(a)+'</div></div>');$('#app').appendChild(o);const b=o.firstElementChild;floatAt(b,r,w);
  const s=Math.max(.15,r.width/w);b._from='scale('+s+')';if(!RM){b.animate([{transform:b._from,opacity:0,borderRadius:'40%'},{transform:'none',opacity:1}],{duration:Math.round(300*(S.spd||100)/100),easing:'cubic-bezier(.2,1.2,.3,1)'});[...b.children].forEach((c,i)=>c.animate([{opacity:0,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:220,delay:70+i*40,fill:'backwards'}))}
  vib(10);wKick();o.addEventListener('click',e=>{const t=e.target;if(t===o){popClose('pop');return}const p=t.closest('[data-pp]');if(p){if(p.dataset.pp==='open'){popClose('pop');launch(a,elm&&$('.ic',elm))}else{popClose('pop');axEdit(a)}return}
    const sid=t.closest('[data-sid]');if(sid){popClose('pop');if(IS_APK)NJ('shortcut',a.nid,sid.dataset.sid);else toast(a.name+' ▸ '+sid.textContent+'（アプリ版で開きます）');return}
    const da=t.closest('.da');if(da&&BY[da.dataset.id]){popClose('pop');launch(BY[da.dataset.id],$('.ic',da));return}
    const nx=t.closest('[data-nx2]');if(nx){vib(8);if(IS_APK)NJ('notifDismiss',nx.dataset.nx2);nx.closest('.inn').classList.add('gone');setTimeout(()=>{const q=$('#pop .flb');if(q)q.innerHTML=popHtml(a)},300);return}
    const nn=t.closest('[data-nk]');if(nn){popClose('pop');if(IS_APK)NJ('notifOpen',nn.dataset.nk);else toast('アプリ版では、その通知の画面が開きます');return}
    const mc=t.closest('[data-mc]');if(mc){vib(8);if(IS_APK&&NJ('mediaCmd',mc.dataset.mc)===false)toast('曲の操作が届きませんでした');if(mc.dataset.mc==='toggle')mc.innerHTML=mc.innerHTML.includes('M8 5h3')?SV.play:SV.pause}})}
/* ---- シャッター ---- */
function shAuto(a){const m=MU();if(m&&m.pkg===a.pkg||a.cat===1)return 'music';const s=(a.pkg+' '+a.name).toLowerCase();if(/calendar|カレンダー/.test(s))return 'cal';if(/clock|alarm|時計|アラーム|deskclock/.test(s))return 'clock';if(/battery|電池|バッテリー/.test(s))return 'batt';return 'notif'}
function shBody(a){const c=axOf(a.id)||{},k=!c.sh||c.sh==='auto'?shAuto(a):c.sh;
  if(k==='music'){const m=MU();return (m&&m.on&&m.pkg!==a.pkg&&a.cat!==1?'<p class="i0">今は '+esc(m.app||'ほかのアプリ')+' の曲です</p>':'')+'<div class="shm">'+musicBody(4,2)+'</div>'}
  if(k==='cal')return '<div class="shc">'+ibBody({k:'cal',open:1})+'</div>';
  if(k==='batt')return ibBody({k:'batt',open:1});
  if(k==='clock')return ibBody({k:'clock',open:1,sz:'l'});
  if(k==='memo')return '<div class="ime" data-shmemo>'+(c.memo?esc(c.memo).replace(/\n/g,'<br>'):'<span>押して、このアプリのメモを書く</span>')+'</div>';
  const L=ntList().filter(n=>n.pkg===a.pkg&&(n.title||n.text)&&!n.ongoing).sort((x,y)=>y.t-x.t).slice(0,5);return L.length?L.map(n=>'<div class="inn" data-nk="'+esc(n.key)+'"><div><b>'+esc(n.title||'')+'</b><i>'+rel(n.t)+'</i>'+(n.text?'<span>'+esc(n.text)+'</span>':'')+'</div></div>').join(''):'<p class="i0">'+esc(a.name)+' の通知はありません</p>'}
function shutOpen(elm,a){popClose('pop');popClose('shut');const ic=elm&&elm.isConnected?($('.ic',elm)||elm):null,r=icRect(elm),w=Math.min(W-24,360);
  const o=el('<div id="shut" class="fl"><div class="flb bg-'+S.popBg+'" style="width:'+w+'px;--fo:'+(S.popOp/100)+';--fr:'+S.popRad+'px"><div class="shh">'+icoH(a)+'<b>'+esc(a.name)+'</b><button data-sh="open">開く</button></div><div class="shb">'+shBody(a)+'</div></div></div>');$('#app').appendChild(o);const b=o.firstElementChild;floatAt(b,r,w);
  const br=b.getBoundingClientRect(),sx=r.width/br.width,sy=r.height/br.height,tx=r.left-br.left,ty=r.top-br.top;b._from='translate('+tx+'px,'+ty+'px) scale('+sx+','+sy+')';b.style.transformOrigin='0 0';
  if(!RM){b.animate([{transform:b._from,opacity:.4,borderRadius:'30%'},{transform:'none',opacity:1}],{duration:Math.round(340*(S.spd||100)/100),easing:'cubic-bezier(.2,1.05,.3,1)'});[...b.children].forEach((c,i)=>c.animate([{opacity:0},{opacity:1}],{duration:200,delay:120+i*50,fill:'backwards'}))}
  vib(10);wKick();o.addEventListener('click',e=>{const t=e.target;if(t===o){popClose('shut');return}if(t.closest('[data-sh]')){popClose('shut');launch(a,ic);return}
    const mc=t.closest('[data-mc]');if(mc){vib(8);if(IS_APK&&NJ('mediaCmd',mc.dataset.mc)===false)toast('曲の操作が届きませんでした');if(mc.dataset.mc==='toggle')mc.innerHTML=mc.innerHTML.includes('M8 5h3')?SV.play:SV.pause;return}
    if(t.closest('[data-ia=calp]')){NJ('requestCalendar');return}if(t.closest('[data-shmemo]')){if(!S.ax)S.ax={};const c=S.ax[a.id]||(S.ax[a.id]={}),it={txt:c.memo||''};popClose('shut');memoEdit(new Proxy(it,{set(o,k,v){o[k]=v;if(k==='txt'){c.memo=v;save()}return true}}));return}
    const nn=t.closest('[data-nk]');if(nn){popClose('shut');if(IS_APK)NJ('notifOpen',nn.dataset.nk);else toast('アプリ版では、その通知の画面が開きます')}})}
/* ---- アプリごとの設定（試しながら決める） ---- */
function axEdit(a){let o=$('#ladd');if(o)o.remove();const c=Object.assign({tap:'launch',up:'',down:'',dbl:'',sh:'auto',pop:{np:1,nt:1,sc:1,apps:[]}},JSON.parse(JSON.stringify((S.ax||{})[a.id]||{})));c.pop=Object.assign({np:1,nt:1,sc:1,apps:[]},c.pop||{});
  const seg=(k,opts)=>'<div class="seg wr">'+opts.map(v=>'<button data-'+k+'="'+v+'"'+((c[k]||'')===v?' class="on"':'')+'>'+(v===''?'いつもの動き':IAN[v])+'</button>').join('')+'</div>';
  const draw=()=>{$('.lsb',o).innerHTML='<h3>'+esc(a.name)+' の操作</h3><p class="pd">'+(axOn('pop')||axOn('shutter')?'アイコンを押す・払う・2回押す時の動きを、アプリごとに決めます。':'ポップアップ・シャッターは Studio で切っています。')+'</p>'+
    '<div class="seg"><button data-pre="cover">カバー型<small>押す＝開く・上へ＝ポップアップ</small></button><button data-pre="shut">シャッター型<small>下へ＝シャッター</small></button></div>'+
    '<div class="lf">押した時'+seg('tap',['launch','pop','shutter','shortcuts'])+'</div><div class="lf">上へ払った時'+seg('up',['','pop','shutter','shortcuts'])+'</div><div class="lf">下へ払った時'+seg('down',['','pop','shutter','shortcuts'])+'</div><div class="lf">2回押した時'+seg('dbl',['','pop','shutter','shortcuts','info'])+'</div>'+
    '<h4 class="lh">ポップアップの中身</h4><label class="lf ck"><input type="checkbox" data-pk="np"'+(c.pop.np?' checked':'')+'> このアプリの曲を再生中なら、曲と操作</label><label class="lf ck"><input type="checkbox" data-pk="nt"'+(c.pop.nt?' checked':'')+'> このアプリの通知（✕ で消す）</label><label class="lf ck"><input type="checkbox" data-pk="sc"'+(c.pop.sc?' checked':'')+'> ショートカット（アプリが出している物だけ）</label>'+
    '<div class="lf">関連するアプリ <i>'+c.pop.apps.length+'</i><div class="axa">'+c.pop.apps.map(id=>BY[id]?'<button data-rm="'+esc(id)+'">'+icoH(BY[id])+'<span>✕</span></button>':'').join('')+'<button class="axp" data-pick>＋</button></div></div>'+
    '<h4 class="lh">シャッターの中身</h4><div class="seg wr">'+Object.keys(SHN).map(k=>'<button data-sh="'+k+'"'+(c.sh===k?' class="on"':'')+'>'+SHN[k]+(k==='auto'?'（'+SHN[shAuto(a)]+'）':'')+'</button>').join('')+'</div>'+
    '<div class="seg"><button data-try="pop">ポップアップを試す</button><button data-try="shutter">シャッターを試す</button></div><button class="pl" data-ok>決める</button><button class="pl q" data-reset>元に戻す（いつもの動き）</button><button class="pl q" data-x>やめる</button>'};
  o=el('<div id="ladd" class="lsh"><div class="lsb"></div></div>');$('#app').appendChild(o);draw();
  const elm=[...ELS.values()].find(n=>n._it&&n._it.t==='a'&&n._it.id===a.id&&n.isConnected&&n.offsetParent);
  const commit=()=>{if(!S.ax)S.ax={};const z={tap:c.tap,up:c.up,down:c.down,dbl:c.dbl,sh:c.sh,pop:c.pop};if(c.memo)z.memo=c.memo;S.ax[a.id]=z;save();render()};
  o.addEventListener('change',e=>{const k=e.target.dataset.pk;if(k){c.pop[k]=e.target.checked?1:0}});
  o.addEventListener('click',e=>{const t=e.target;if(t===o||t.closest('[data-x]')){o.remove();return}const b=t.closest('button');if(!b)return;const d=b.dataset;vib(5);
    for(const k of ['tap','up','down','dbl','sh'])if(d[k]!=null){c[k]=d[k];draw();return}
    if(d.pre){if(d.pre==='cover'){c.tap='launch';c.up='pop'}else c.down='shutter';draw();toast(d.pre==='cover'?'押すと開き、上へ払うとポップアップ':'下へ払うとシャッター');return}
    if(d.rm!=null){c.pop.apps=c.pop.apps.filter(x=>x!==d.rm);draw();return}
    if(d.pick!=null){appPick(c.pop.apps,l=>{c.pop.apps=l;draw()});return}
    if(d.try){if(!S.ax)S.ax={};const keep=S.ax[a.id];S.ax[a.id]=c;o.style.visibility='hidden';(d.try==='pop'?popOpen:shutOpen)(elm,a);const f=$(d.try==='pop'?'#pop':'#shut');const back=()=>{S.ax[a.id]=keep;o.style.visibility=''};if(f){const mo=new MutationObserver(()=>{if(!f.isConnected){mo.disconnect();back()}});mo.observe($('#app'),{childList:true})}else back();return}
    if(d.ok!=null){commit();o.remove();toast('決めました');return}
    if(d.reset!=null){if(S.ax)delete S.ax[a.id];save();render();o.remove();toast('いつもの動きに戻しました')}})}
function appPick(sel,cb){const pick=new Set(sel);let o=el('<div id="apick" class="lsh"><div class="lsb"><h3>関連するアプリ</h3><input class="lq" placeholder="探す" aria-label="アプリを探す"><div class="apl"></div><button class="pl" data-ok>決める（<b>'+pick.size+'</b>）</button><button class="pl q" data-x>やめる</button></div></div>');$('#app').appendChild(o);
  const draw=()=>{const q=norm($('.lq',o).value.trim());$('.apl',o).innerHTML=APPS.filter(a=>!q||norm(a.name).includes(q)).slice(0,120).map(a=>'<label class="apr"><input type="checkbox" data-id="'+esc(a.id)+'"'+(pick.has(a.id)?' checked':'')+'>'+icoH(a)+'<span>'+esc(a.name)+'</span></label>').join('');$('[data-ok] b',o).textContent=pick.size};draw();
  $('.lq',o).addEventListener('input',draw);o.addEventListener('change',e=>{const id=e.target.dataset.id;if(id){pick[e.target.checked?'add':'delete'](id);if(pick.size>12){pick.delete(id);e.target.checked=false;toast('12個までです')}$('[data-ok] b',o).textContent=pick.size}});
  o.addEventListener('click',e=>{if(e.target===o||e.target.closest('[data-x]')){o.remove();return}if(e.target.closest('[data-ok]')){o.remove();cb(sel.filter(x=>pick.has(x)).concat([...pick].filter(x=>!sel.includes(x))))}})}
/* ---- 入口：長押しの一覧 ---- */
{const h0=homeMenu;homeMenu=function(it,t){const a=h0(it,t);if(it.t==='a'&&BY[it.id]){const ap=BY[it.id],c=axOf(it.id);a.splice(Math.min(1,a.length),0,['ポップアップと操作…'+(c?' ✓':''),()=>axEdit(ap)]);if(axOn('pop'))a.splice(1,0,['ポップアップを開く',()=>popOpen(t,ap)])}
  if(it.t==='f'&&!it.auto&&axOn('cover')){const nm=it.cover&&BY[it.cover]?BY[it.cover].name:'';a.splice(0,0,['カバー：'+(nm?'押すと「'+esc(nm)+'」・払うと開く':'なし（押すと開く）'),()=>menu(t,[['なし（押すとフォルダが開く）',()=>{delete it.cover;save();render()}]].concat(it.apps.filter(id=>BY[id]).map(id=>[(it.cover===id?'✓ ':'')+esc(BY[id].name),()=>{it.cover=id;save();render();toast('押すと「'+BY[id].name+'」、上下に払うとフォルダが開きます')}])))])}return a}}
{const d0=drawerMenu;drawerMenu=function(a){const l=d0(a);l.push(['ポップアップと操作…',()=>{drawer(false);setTimeout(()=>axEdit(a),280)}],['種類：'+(a.cat>=0&&a.cat<CATN.length?CATN[a.cat]:'そのほか')+((S.catX||{})[a.id]!=null?'（手直し済み）':'')+' を変える',()=>setTimeout(()=>menu(CTRA,CATN.map((n,i)=>[(a.cat===i?'✓ ':'')+n,()=>catSet(a,i)]).concat([['そのほか',()=>catSet(a,-1)]],(S.catX||{})[a.id]!=null?[['自動の分類に戻す',()=>catSet(a,null)]]:[])),60)]);return l}}
function catSet(a,k){if(!S.catX)S.catX={};if(k==null){delete S.catX[a.id];a.cat=a.cat0!=null?a.cat0:a.cat}else{if(a.cat0==null)a.cat0=a.cat;S.catX[a.id]=k;a.cat=k}save();drawDrawer();render();toast(k==null?'自動の分類に戻しました':'「'+(k>=0?CATN[k]:'そのほか')+'」にしました（自動の分類では変わりません）')}
{const l0=loadApps;loadApps=function(){l0();const X=S.catX||{};APPS.forEach(a=>{if(X[a.id]!=null){if(a.cat0==null)a.cat0=a.cat;a.cat=X[a.id]}})}}
APPS.forEach(a=>{if((S.catX||{})[a.id]!=null){a.cat0=a.cat;a.cat=S.catX[a.id]}});
/* 操作を割り当てたアイコンには小さな印 */
{const r0=render;render=function(a,b){r0(a,b);ELS.forEach(n=>{const it=n._it;if(!it)return;const on=(it.t==='a'&&!!axOf(it.id))||(it.t==='f'&&!!it.cover&&axOn('cover'));if(n.classList.contains('ax')!==on)n.classList.toggle('ax',on)})}}
/* ---- アプリ一覧：索引・位置 ---- */
const kanaRow=c=>{const k=c.normalize('NFKC');let h=k.charCodeAt(0);if(h>=0x30A1&&h<=0x30F6)h-=0x60;const s=String.fromCharCode(h);if(/[a-z]/i.test(s))return s.toUpperCase();if(/[0-9]/.test(s))return '#';const R='あかさたなはまやらわ',B=[0x3041,0x304B,0x3055,0x305F,0x306A,0x306F,0x307E,0x3083,0x3089,0x308E,0x3097];if(h>=0x3041&&h<0x3097){for(let i=0;i<10;i++)if(h>=B[i]&&h<B[i+1])return R[i]}return '漢'};
const IDXO=[...'ABCDEFGHIJKLMNOPQRSTUVWXYZ','あ','か','さ','た','な','は','ま','や','ら','わ','漢','#'];
const DIDX=$('#drawer').appendChild(el('<div id="didx" aria-label="索引"></div>')),DBUB=$('#drawer').appendChild(el('<div id="dbub"></div>'));let DMAP={};
{const d0=drawDrawer;drawDrawer=function(){d0();DMAP={};const on=axOn('dIndex')&&!$('#q input').value.trim()&&(S.dsort||'name')==='name';if(on){let seenAll=false;$('#dg').querySelectorAll(':scope>*').forEach(n=>{if(n.classList.contains('dh')){if(/すべて/.test(n.textContent))seenAll=true;return}if(!seenAll&&$('#dg .dh'))return;const a=BY[n.dataset&&n.dataset.id];if(!a)return;const k=kanaRow([...a.name][0]||'#');if(!DMAP[k])DMAP[k]=n})}
  const ks=IDXO.filter(k=>DMAP[k]);DIDX.innerHTML=on&&ks.length>3?ks.map(k=>'<i data-k="'+k+'">'+k+'</i>').join(''):'';DIDX.style.display=DIDX.innerHTML?'flex':'none';$('#dl').classList.toggle('hasidx',!!DIDX.innerHTML)}}
const idxGo=e=>{const L=[...DIDX.children];if(!L.length)return;let i=0,bd=1e9;L.forEach((n,j)=>{const q=n.getBoundingClientRect(),d=Math.abs(q.top+q.height/2-e.clientY);if(d<bd){bd=d;i=j}});const k=L[i].dataset.k,n=DMAP[k];if(!n)return;if(DIDX._k!==k){DIDX._k=k;vib(4);$('#dl').scrollTop=n.offsetTop-8;DBUB.textContent=k;DBUB.style.top=clamp(e.clientY-28,60,H-80)+'px';DBUB.classList.add('on');L.forEach(x=>x.classList.toggle('on',x===L[i]))}};
DIDX.addEventListener('pointerdown',e=>{e.stopPropagation();e.preventDefault();DIDX.setPointerCapture(e.pointerId);DIDX._k='';DIDX._on=1;idxGo(e)});DIDX.addEventListener('pointermove',e=>{if(DIDX._on){e.stopPropagation();idxGo(e)}});
const idxUp=e=>{DIDX._on=0;DBUB.classList.remove('on');DIDX.querySelectorAll('.on').forEach(x=>x.classList.remove('on'))};DIDX.addEventListener('pointerup',idxUp);DIDX.addEventListener('pointercancel',idxUp);
/* ---- つなぎ ---- */
{const b0=ORBIT_N.back;ORBIT_N.back=function(){if($('#apick')){$('#apick').remove();return true}if($('#pop')){popClose('pop');return true}if($('#shut')){popClose('shut');return true}return b0.call(ORBIT_N)}}
{const o0=ORBIT_N.on;ORBIT_N.on=function(t,j){const r=o0(t,j);if((t==='notif'||t==='media')&&$('#shut')){}if(t==='resume'){popClose('pop');popClose('shut')}return r}}
drawDrawer();
Object.assign(window.FX,{popOpen,shutOpen,axEdit,runIA,catSet,kanaRow,iaCan});
