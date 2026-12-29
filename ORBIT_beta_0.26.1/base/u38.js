/* ── 0.29：新しい編集空間（CX のホーム側）──
   ・長押しで沈んだホームは、そのまま「編集の舞台」になる：少し縮んで角が丸まり、上に細い帯（やめる・↶↷・完了）、下に板
   ・変えたい物を押す → 光の輪がその物を囲み、板がその物の設定に変わる。次の物を押すと、輪は形を変えて移り、板は中身だけ入れ替わる
   ・板を上げると、ホームは選んだ物が見える所まで動く（カメラが付いていく）。板を下げると戻る。すべて1つのバネで指に付いてくる
   ・何も選んでいない時の板＝道具（置く・背景・ページ・選ぶ・Studio）＋すべての設定の目次（探す・いまを一文で・最近・お気に入り）
   ・前の「ホームの設定」の板・下のカプセル・「変えたい物を押すと…」の板（panel）は、この1つにまとめた（中の機能は全部ここから届く）
   ・Studio のプレビュー（?preview=1）の中では、押した物を Studio に知らせて、同じ輪を出す */
const CXH={sel:null,sh:null,ring:null,top:null,cam:null,ord:[],rord:[],hl:0,deep:false,qy:''};
/* ── 入れ物（ホーム） ── */
const CXDEF={dTabs:1,'ft.sugg':0,'ft.pop':1,'ft.cover':1,'ft.shutter':1,'ft.live':1,'ft.cw':1,'ft.dIndex':1,'ft.fsc':1,'ft.sconv':1,'ft.sppl':1,'ft.scal':1,'ft.smemo':1,'ft.sfold':1,'ft.sact':1,'ft.tags':1,lgOn:1,lgClear:50,lgLight:60,lgRefr:1,lgAdapt:1,'mo.pre':'supple',blurFx:0,'ft.play':0};
function cxDef(k){const i=k.indexOf('.'),a=i<0?k:k.slice(0,i),b=i<0?null:k.slice(i+1);let r;if(b==null)r=DEFS[a];else if(a==='feel')r=FEEL0[b];else if(a==='ft')r=FTDEF[b];else if(a==='mo')r=(DEFS.mo||{})[b];else r=(DEFS[a]||{})[b];if(r===undefined)r=CXDEF[k];return r===undefined?undefined:JSON.parse(JSON.stringify(r))}
/* 変えた値をホームに映す。多くは軽い道（見た目の値と描き直し）、構成や絵の元が変わる物だけ全部を読み直す */
const CXHEAVY=/^(ipack|layout|txz|wall|lgOn|lgAdapt|dyn|dynL|world)$/;
let CXQ=new Set(),CXR=0,CXSV=0;
function cxApply(keys){keys.forEach(k=>CXQ.add(k));if(!CXR)CXR=requestAnimationFrame(cxFlush)}
function cxFlush(){CXR=0;const ks=[...CXQ];CXQ.clear();if(!ks.length)return;const has=re=>ks.some(k=>re.test(k));
 if(has(CXHEAVY)){const u=CXH.sel&&CXH.sel.uid;loadState(S);if(u)cxResel();cxSaveSoon();return}
 fillDefaults(S);if(has(/^(cols|rows|clock)$/))reflow();if(has(/^dockN$/)&&typeof dockCap==='function'&&S.dock.length>dockCap())S.dockN=Math.ceil(S.dock.length/Math.max(1,S.dockPg||1));
 geo();prune();applyFeel();if(has(/^mo\.|^ft\.anim$/)&&typeof moApply==='function')moApply();if(typeof applyFt==='function')applyFt();FXE.sync();
 if(!has(/^(feel\.|lg|mo\.|tr|spd|hap$|bd|pop)/)||has(/^(isz|ish|labels|lsz|badge|ck|clock|cols|rows|padX|dock|dot|pg|ft\.live|ltRate|bd)/)||has(/^pgFx$/)){render(true);goPage(Math.min(CUR,S.pages.length-1))}
 if(has(/^(d[A-Z]|dview|dcols|dsort|dTabs|ft\.(recent|fav|newapps|sugg|dIndex)|labels|isz|ish)/))drawDrawer();
 if(has(/^fd\./)&&typeof fdApply==='function'){fdApply();if(FO)drawFolder()}if(has(/^(ck|dt)/)&&typeof ckLook==='function'){ckLook();tick()}
 if(typeof wpStyle==='function')wpStyle();if(typeof dotsDraw==='function'){DOTK='';dotsDraw()}if(typeof gridDraw==='function')gridDraw();cxSaveSoon();requestAnimationFrame(cxFollow)}
const cxSaveSoon=()=>{clearTimeout(CXSV);CXSV=setTimeout(save,260)};
const cxWorlds=()=>Object.entries(WD).map(([k,w])=>{const b=BGS[(w.look&&w.look.bg)||0]||BGS[0];return[k,w.n,b[1]((w.look&&w.look.bgHue!=null)?w.look.bgHue:220)]});
function cxCmd(c,anchor){const out=f=>{cxDeepOpen();if(EDIT)setEdit(false);setTimeout(f,260)},inEd=f=>{cxDeepOpen();setTimeout(f,60)};
 const M={'wall:img':()=>inEd(()=>panel('bg')),'world:more':()=>inEd(()=>panel('world')),widget:()=>inEd(widgetPicker),dyn:()=>out(dynEdit),mo:()=>out(moEdit),lay:()=>layMenu(anchor||$('#cxtop')),auto:()=>out(autoSheet),gs:()=>out(gsOpen),sx:()=>out(sxSheet),pm:()=>out(pmPanel),'icx:miss':()=>out(icxMissSheet),'cw:new':()=>out(()=>cwEdit(null)),'cw:lib':()=>out(cwLib),syswp:()=>out(sysWpAsk),onb:()=>out(()=>onboard(true)),studio:()=>openStudio(),edit:()=>{if(!EDIT)setEdit(true)},
  'icx:reset':()=>{if(!Object.keys(S.icx||{}).length)return;CX.dlg('1つずつ変えたアイコンを全部元に戻しますか？','アイコンパックや全体の形はそのままです。',[['元に戻す','w',()=>{const ks=Object.values(S.icx).map(x=>x&&x.img).filter(Boolean);ks.forEach(k=>{try{IDB.del(k)}catch(_){}});S.icx={};save();if(typeof icxRefresh==='function')icxRefresh();else render(true);if(CXH.sh&&CXH.sh.st.page)CXH.sh.refresh(CX.target('icon',{back:true}))}],['やめる','q']])},
  'lay:reset':()=>CX.dlg('ホームの配置を最初に戻しますか？','アイコン・フォルダ・ウィジェットの並びが最初の状態になります。見た目の設定はそのままです。',[['最初に戻す','w',()=>{HIST.push(laySig());S.pages=null;S.dock=null;save();geo();loadApps();goPage(0);cxBack()}],['やめる','q']])};
 if(M[c])M[c]();else toast('ここでは開けません')}
function cxBackup(op,done){const[k,i]=op.split(':'),l=bk2();
 if(k==='add'){if(bkManual())toast('控えを取りました');done()}
 else if(k==='go')CX.dlg('この控えに戻しますか？',l[+i].n+'。いまのホームは自動で控えを取ってから戻します。',[['戻す','p',()=>{const now=JSON.stringify(S);if(bk2Restore(+i)){const l2=bk2();l2.unshift({n:'戻す前のホーム',at:Date.now(),s:now});bk2put(l2.slice(0,5))}done()}],['やめる','q']])
 else if(k==='nm')CX.dlg('控えの名前','',[['決める','p',v=>{if(v){l[+i].n=v;bk2put(l);done()}}],['やめる','q']],l[+i].n)
 else if(k==='dup'){l.splice(+i,0,Object.assign({},l[+i],{n:l[+i].n+' のコピー',at:Date.now()}));bk2put(l.slice(0,5));done()}
 else if(k==='del')CX.dlg('この控えを消しますか？',l[+i].n,[['消す','w',()=>{l.splice(+i,1);bk2put(l);done()}],['やめる','q']])
 else if(k==='day'){let x=null;try{x=(JSON.parse(localStorage.getItem('ob:bk'))||[])[+i]}catch(_){}if(!x)return;CX.dlg(x.d+' の配置に戻しますか？','見た目の設定はそのままで、配置だけが戻ります。',[['戻す','p',()=>{HIST.push(laySig());S.pages=JSON.parse(JSON.stringify(x.p));S.dock=JSON.parse(JSON.stringify(x.k));if(x.c){S.cols=x.c;S.rows=x.r}if(x.ck!=null)S.clock=x.ck;prune();save();geo();render(true);goPage(0);done()}],['やめる','q']])}
 else if(k==='out')backupOut();else if(k==='in')backupIn()}
function cxPage(op,done){const[k,i]=op.split(':');const n=+i;
 if(k==='go'){goPage(n);done();return}if(k==='add'){pageAdd();done();return}if(k==='name'){pageName(n);setTimeout(done,400);return}if(k==='dup'){pageDup(n);done();return}if(k==='up'){pageMove(n,-1);done();return}
 if(k==='del')CX.dlg((n+1)+'ページ目を消しますか？','中のアイコンはホームから外れます（アプリ自体は消えません）。↶ で戻せます。',[['消す','w',()=>{pageDel(n);done()}],['やめる','q']])}
CX.host({name:'home',get apk(){return IS_APK},S:()=>S,def:cxDef,apply:cxApply,vib:(ms)=>vib(ms),toast:m=>toast(m),ask:(h,p,b,i)=>CX.dlg(h,p,b,i),
 edit:fn=>{fn(S);save();cxApply(['_'])},cmd:cxCmd,nv:(f,...a)=>IS_APK?NJ(f,...a):null,pst:()=>IS_APK?(NJ('state')||{}):{},worlds:cxWorlds,fonts:()=>typeof CKF!=='undefined'?CKF:[],
 demo:d=>{cxDeepOpen(true);setTimeout(()=>{demo(d);setTimeout(()=>cxDeepClose(),d==='folder'?1800:1300)},120)},backup:cxBackup,pageAct:cxPage,page:()=>CUR,rm:()=>!!(RM||RMSYS),asc:()=>typeof ASC==='number'?ASC:1,springK:()=>{const k=FK();return[Math.max(180,k*1.25),Math.max(18,FC()*1.05)]}});
/* ═══ 選ぶ（ホームの物 → 対象）。プレビューの中でも同じ ═══ */
function cxHit(x,y){const inR=n=>{if(!n)return false;const r=n.getBoundingClientRect();return r.width>0&&x>=r.left&&x<=r.right&&y>=r.top&&y<=r.bottom};
 if(S.clock&&CUR===0&&($('#clock').style.display!=='none')&&inR($('#clock b')))return{tid:'clock'};if(S.clock&&S.ckDate&&CUR===0&&($('#clock').style.display!=='none')&&inR($('#clock span')))return{tid:'date'};
 for(const[u,n]of ELS){if(!n.isConnected||n.style.visibility==='hidden')continue;if(inR(n)){const it=n._it;if(!it||it.t==='s')continue;return{tid:it.t==='w'||it.t==='o'?'widget':it.t==='f'?'folder':'icon',uid:u}}}
 if(inR($('#dockbg'))||inR($('#dock')))return{tid:'dock'};if(inR($('#dots')))return{tid:'page'};if(inR(home))return{tid:'wall'};return null}
function cxRect(sel){if(!sel)return null;const R=n=>{const r=n.getBoundingClientRect();return{x:r.left,y:r.top,w:r.width,h:r.height}};
 if(sel.uid){const n=ELS.get(sel.uid);if(!n||!n.isConnected)return null;const ic=n.querySelector('.ic')||n;const r=R(sel.tid==='icon'||sel.tid==='folder'?ic:n);return Object.assign(r,{rad:sel.tid==='widget'?22:r.w*.3})}
 if(sel.tid==='clock'||sel.tid==='date'){const a=$(sel.tid==='date'?'#clock span':'#clock b'),b=a;if(!a||!a.getBoundingClientRect().width)return null;const r1=a.getBoundingClientRect(),r2=b.getBoundingClientRect();const x=Math.min(r1.left,r2.left),y=Math.min(r1.top,r2.top);return{x,y,w:Math.max(r1.right,r2.right)-x,h:Math.max(r1.bottom,r2.bottom)-y,rad:16}}
 if(sel.tid==='dock'){const d=$('#dockbg'),r=d&&d.getBoundingClientRect().width?R(d):R($('#dock'));return Object.assign(r,{rad:Math.min(30,r.h*.4)})}
 if(sel.tid==='page'){const d=$('#dots');if(!d||!d.getBoundingClientRect().width)return null;const r=R(d);return Object.assign(r,{rad:r.h/2})}
 if((sel.tid==='icon'||sel.tid==='layout')&&typeof G==='object'&&G.areaH){const r=home.getBoundingClientRect(),k=r.width/innerWidth;return{x:r.left+G.padX*k,y:r.top+G.top*k,w:(innerWidth-G.padX*2)*k,h:G.areaH*k,rad:22}}
 if(sel.tid==='wall'){const r=R(home);return{x:r.x+6,y:r.y+6,w:r.w-12,h:r.h-12,rad:28}}return null}
const cxLabel=sel=>{if(!sel)return '';const t=CX.T[sel.tid];if(!sel.uid&&sel.tid==='icon')return 'すべてのアイコン';if(sel.uid){const n=ELS.get(sel.uid),e=n&&(n.querySelector('em')||n.querySelector('.nm'));const nm=e?e.textContent.trim():'';return nm?t.n+' · '+nm:t.n}return t.n};
/* ═══ プレビューの中（Studio の舞台）：押した物を知らせ、輪を出す ═══ */
if(PREVIEW){CXH.ring=CX.ring($('#app'));let pd=null;const ap=$('#app');
 ap.addEventListener('pointerdown',e=>{pd={x:e.clientX,y:e.clientY,t:performance.now()};e.stopPropagation()},true);
 ['pointermove'].forEach(t=>ap.addEventListener(t,e=>{e.stopPropagation()},true));
 ap.addEventListener('pointerup',e=>{e.stopPropagation();if(!pd)return;const dx=e.clientX-pd.x,dy=e.clientY-pd.y;pd=null;
  if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy)){goPage(clamp(CUR+(dx<0?1:-1),0,S.pages.length-1));setTimeout(cxFollow,420);return}
  if(Math.hypot(dx,dy)>10)return;const h=cxHit(e.clientX,e.clientY);try{parent.postMessage({t:'pick',tid:h?h.tid:null,uid:h&&h.uid||null,label:h?cxLabel(h):''},'*')}catch(_){}},true);
 ['click','pointercancel','contextmenu'].forEach(t=>ap.addEventListener(t,e=>{e.stopPropagation();e.preventDefault()},true));
 addEventListener('message',e=>{const m=e.data||{};if(m.t==='sel'){CXH.sel=m.tid?{tid:m.tid,uid:m.uid||null}:null;if(m.page!=null&&m.page!==CUR)goPage(m.page);setTimeout(()=>{const r=cxRect(CXH.sel);if(r)CXH.ring.to(r,cxLabel(CXH.sel),r.rad);else CXH.ring.hide()},m.page!=null&&m.page!==CUR?380:30)}});
 {const l0=loadState;loadState=function(o){const r=l0.apply(this,arguments);requestAnimationFrame(cxFollow);pvSt();return r}}
 /* Studio から：変えた値だけ（軽い道）・ページ・状態を返す */
 addEventListener('message',e=>{const m=e.data||{};if(m.t==='cx'&&m.m){const ks=Object.keys(m.m);ks.forEach(k=>CX.setp(S,k,m.m[k]));cxApply(ks);pvSt()}else if(m.t==='go'&&m.n!=null){goPage(clamp(+m.n,0,S.pages.length-1));setTimeout(()=>{cxFollow();pvSt()},420)}});
 {const g0=goPage;goPage=function(){const r=g0.apply(this,arguments);pvSt();return r}}
 setTimeout(()=>{try{parent.postMessage({t:'cxdef',d:CXDEF,worlds:cxWorlds()},'*')}catch(_){}pvSt()},90)}
function pvSt(){clearTimeout(pvSt.t);pvSt.t=setTimeout(()=>{const r=getComputedStyle(document.documentElement);try{parent.postMessage({t:'pvst',page:CUR,pages:S.pages.length,ac:r.getPropertyValue('--ac').trim(),hue:r.getPropertyValue('--hue').trim()},'*')}catch(_){}},420)}
function cxFollow(){if(!CXH.ring||!CXH.sel)return;const r=cxRect(CXH.sel);if(r)CXH.ring.follow(r);else CXH.ring.hide()}
function cxResel(){if(!CXH.sel||!CXH.sel.uid)return;if(!ELS.get(CXH.sel.uid))cxBack()}
/* Studio から頼まれた道具（ob:cmd = 'cx:<道具>'／'cx:t:<対象>'／'cx:sel:<対象>:<uid>'） */
{const c0=runCmd;runCmd=function(){let c=null;try{c=localStorage.getItem('ob:cmd')}catch(_){}if(!c||!/^cx:/.test(c))return c0.apply(this,arguments);try{localStorage.removeItem('ob:cmd')}catch(_){}
 const id=c.slice(3),ed=()=>{if(!EDIT)setEdit(true)},wt=EDIT?60:420;
 setTimeout(()=>{if(/^(t|sel):/.test(id)){const k=id.slice(id.indexOf(':')+1),bar=k.indexOf('|'),tid=bar<0?k:k.slice(0,bar),u=bar<0?null:k.slice(bar+1);if(!CX.T[tid])return;ed();setTimeout(()=>{if(!CXH.select)return;const pg=u?S.pages.findIndex(q=>q.some(x=>x&&uid(x)===u)):-1;if(pg>=0&&pg!==CUR)goPage(pg);setTimeout(()=>CXH.select(u&&ELS.get(u)?{tid,uid:u}:{tid},{from:'tool'}),pg>=0&&pg!==CUR?420:0)},wt);return}
  if(/^(wall:img|world:more|widget|edit|lay|lay:reset)$/.test(id)){ed();setTimeout(()=>cxCmd(id),wt);return}cxCmd(id)},250)}}
/* ═══ ホームの編集空間 ═══ */
if(!PREVIEW){
 const ap=$('#app');
 const TOP=el('<div id="cxtop" role="toolbar" aria-label="編集"><button data-cxt="cancel">やめる</button><span class="cxt-m"><button data-cxt="undo" aria-label="ひとつ前に戻す" disabled>'+CX.svg('undo')+'</button><button data-cxt="redo" aria-label="やり直す" disabled>'+CX.svg('redo')+'</button></span><button data-cxt="done" class="pri">完了</button></div>');ap.appendChild(TOP);CXH.top=TOP;
 CXH.ring=CX.ring(ap);
 /* 板の段：のぞく＝道具や よく使う操作まで／半分／ほぼ全部（上の帯の下まで） */
 const SH=CX.sheet({parent:ap,cls:'cx-onhome',detents:()=>({peek:196,half:Math.round(innerHeight*.54),full:innerHeight-62}),closable:true,
  onMove:(x)=>cxCam(),onClose:()=>{if(CXH.deep)return;if(CXH.sel)cxBack(true);else if(EDIT)setTimeout(()=>{if(EDIT&&!SH.open)SH.snap('peek')},10)},onDet:()=>cxCam()});CXH.sh=SH;
 /* カメラ：縮み s と上下 y を、板の高さと選んだ物から決める（毎コマ計算する。バネは板の方にだけ） */
 CXH.cam={s:1,y:0};
 function camGoal(){const Hh=innerHeight,vis=SH.open?SH.vis():0,topY=58,bot=Hh-Math.max(vis,0)-10;const peek=196,half=Math.round(Hh*.54),f=CX.cl((vis-peek)/(half-peek),0,1);
  let s=EDIT?CX.lerp(Math.min(.78,(bot-topY)/Hh),.66,f):1;if(!EDIT)return{s:1,y:0};s=CX.cl(s,.5,.84);
  let y=topY+Math.max(0,(bot-topY-Hh*s)/2);const sel=CXH.sel;if(sel&&f>0){const r0=cxRect0(sel);if(r0){const cy=r0.y+r0.h/2,want=(topY+bot)/2;const y2=want-cy*s;y=CX.lerp(y,Math.min(topY,Math.max(bot-Hh*s,y2)),f)}}
  return{s,y}}
 /* 変形の前の（ホームの中の）位置 */
 function cxRect0(sel){const r=cxRect(sel);if(!r)return null;const c=CXH.cam,ox=innerWidth/2*(1-c.s);return{x:(r.x-ox)/c.s,y:(r.y-c.y)/c.s,w:r.w/c.s,h:r.h/c.s}}
 let camS=null;
 function camPaint(s,y){CXH.cam.s=s;CXH.cam.y=y;if(s>.9995&&Math.abs(y)<.3&&!EDIT){home.style.transform='';home.style.transformOrigin='';CXH.ring.hide();return}home.style.transformOrigin='50% 0';home.style.transform='translate3d(0,'+y.toFixed(1)+'px,0) scale('+s.toFixed(4)+')';ap.style.setProperty('--cxs',s.toFixed(4));cxFollow()}
 function cxCam(snap){const g=camGoal();if(!camS){camS={a:CX.spr(p=>{const f=camS.f,t=camS.g;camPaint(CX.lerp(f.s,t.s,p),CX.lerp(f.y,t.y,p))},{scale:1})}}
  if(SH.st&&SH.el.classList.contains('drag')||snap){camS.a.stop();camPaint(g.s,g.y);camS.f=g;camS.g=g;return}
  camS.f={s:CXH.cam.s,y:CXH.cam.y};camS.g=g;camS.a.v=0;camS.a.vel=0;camS.a.to(1,{k:EDIT?[260,30]:[420,42]})}
 /* 板が指で動いている間は、カメラも毎コマ一緒に（バネを重ねない） */
 SH.el.addEventListener('pointermove',()=>{if(SH.el.classList.contains('drag'))cxCam(true)});
 /* ── 板の中身 ── */
 const TOOLS=[['place','置く','widget'],['wall','背景','t:wall'],['page','ページ','t:page'],['sel','選ぶ','sel'],['about','Studio','studio']];
 function trayHtml(){let h=CX.atlas({title:'編集',sub:'変えたい物を押してください',q:CXH.qy});const tools='<div class="cx-tools">'+TOOLS.map(([g,l,a])=>'<button data-tool="'+a+'"><span class="cx-tgl">'+CX.svg(g==='about'?'M5 19V9l7-5 7 5v10M9 19v-6h6v6':g)+'</span><b>'+l+'</b></button>').join('')+'</div>';
  return h.replace('<div class="cx-bd">','<div class="cx-bd">'+tools).replace('<label class="cx-q">','<i class="cx-peek"></i><label class="cx-q">').replace(/<\/label><div class="cx-res">([\s\S]*?)<\/div><i class="cx-peek"><\/i>/,'</label><div class="cx-res">$1</div>')}
 function instHtml(sel){if(!sel||!sel.uid)return '';const n=ELS.get(sel.uid);if(!n)return '';const it=n._it;let acts=[];try{acts=(homeMenu(it,n)||[]).filter(a=>a&&typeof a[0]==='string'&&typeof a[1]==='function')}catch(_){acts=[]}CXH.acts=acts;
  const ic=n.querySelector('.ic'),art=ic?ic.outerHTML:'';const nm=cxLabel(sel).split(' · ')[1]||'';
  return '<div class="cx-inst"><div class="cx-ih"><span class="cx-iic">'+art+'</span><span class="cx-tx"><b>'+CX.esc(nm||CX.T[sel.tid].n)+'</b><small>'+CX.esc(CX.T[sel.tid].inst||'')+'</small></span></div>'+(acts.length?'<div class="cx-chips cx-ia" data-nodrag>'+acts.map((a,i)=>'<button data-ia="'+i+'" class="'+(/外す|消す|解除|アンインストール/.test(a[0])?'dng':'')+'">'+CX.esc(a[0].replace(/[…]$/,''))+'</button>').join('')+'</div>':'')+'<i class="cx-peek"></i><h3 class="cx-h">すべての'+CX.esc(CX.T[sel.tid].n)+'</h3></div>'}
 const pageOf=sel=>sel?CX.target(sel.tid,{inst:instHtml(sel),back:true,foot:PREVIEW?'':'<button class="cx-stx" data-tool="st:'+sel.tid+'">'+CX.svg('M4 6h16M4 12h10M4 18h6M17 15l3 3-3 3')+'<span>Studio で、比べながら詳しく</span>'+CX.svg('go','cx-chev')+'</button>'}):trayHtml();
 const ctl={go:(tid)=>cxSelect({tid},{from:'atlas'}),close:()=>cxBack(),
  redraw:b=>{const pg=SH.st.page;if(!pg)return;if(b){const s=$('.cx-hd small',pg),t=CXH.sel&&CX.T[CXH.sel.tid];if(s&&t)s.textContent=t.sum();const hd=$('.cx-hd',pg);if(hd&&t){const has=!!$('[data-reset]',hd),ch=CX.changedIn(t.id)>0;if(has!==ch){const ha=$('.cx-ha',hd);if(ch)ha.insertAdjacentHTML('afterbegin','<button data-reset="'+t.id+'" aria-label="この対象を初期値に">'+CX.svg('reset')+'</button>');else $('[data-reset]',hd).remove()}}return}SH.refresh(pageOf(CXH.sel))},
  query:q=>{CXH.qy=q;if(q.trim()&&SH.det==='peek')SH.snap('half')},more:on=>{if(on&&SH.det==='peek')SH.snap('half')}};
 CX.bind(SH.el,ctl);
 SH.el.addEventListener('click',e=>{const b=e.target.closest('[data-tool],[data-ia]');if(!b)return;vib(6);
  if(b.dataset.ia!=null){const a=CXH.acts&&CXH.acts[+b.dataset.ia];if(!a)return;const n=CXH.sel&&ELS.get(CXH.sel.uid);cxDeepOpen(true);try{a[1]()}catch(err){console.error(err)}setTimeout(()=>{if(CXH.sel&&CXH.sel.uid&&!ELS.get(CXH.sel.uid)){cxBack()}else if(!$('#menu')||$('#menu').style.display!=='block')cxDeepClose()},120);return}
  const t=b.dataset.tool;if(t==='widget')cxCmd('widget');else if(t==='sel'){SH.close();CXH.sel=null;CXH.ring.hide();selStart()}else if(t==='studio')openStudio();else if(t.startsWith('st:')){try{localStorage.setItem('ob:stgo',t.slice(3))}catch(_){}openStudio()}else if(t.startsWith('t:'))cxSelect({tid:t.slice(2)},{from:'tool'})});
 /* 選ぶ／戻る */
 function cxSelect(sel,o){o=o||{};const prev=CXH.sel,same=prev&&prev.tid===sel.tid&&prev.uid===sel.uid;CXH.sel=sel;CXH.qy='';
  const r=cxRect(sel);if(r)CXH.ring.to(r,cxLabel(sel),r.rad);else CXH.ring.hide();CXH.ring.el.classList.toggle('low',!!r&&r.y<110);
  if(!same){SH.show(pageOf(sel),{dir:o.from==='atlas'?1:0,det:SH.open?(SH.det==='peek'||o.from==='tap'?'peek':SH.det):'peek'})}else if(!SH.open)SH.snap('peek');
  vib(o.from==='tap'?8:5);requestAnimationFrame(()=>cxCam())}
 function cxBack(quiet){CXH.sel=null;CXH.ring.hide();SH.show(trayHtml(),{dir:-1,det:'peek'});if(!SH.open)SH.snap('peek');requestAnimationFrame(()=>cxCam())}
 Object.assign(CXH,{select:cxSelect,back:cxBack,cam:CXH.cam,camFn:cxCam,tray:trayHtml});
 /* 深い専用画面（壁紙の画像・世界の中身・置く・モーションエディター…）を開く間は、板と輪をしまう */
 function cxDeepOpen(keep){CXH.deep=true;ap.classList.add('cxdeep');if(SH.open){CXH.wasDet=SH.det;SH.close()}if(!keep)CXH.ring.hide()}
 function cxDeepClose(){if(!CXH.deep)return;CXH.deep=false;ap.classList.remove('cxdeep');if(EDIT&&!SELM){SH.show(pageOf(CXH.sel&&(!CXH.sel.uid||ELS.get(CXH.sel.uid))?CXH.sel:null),{det:false});SH.snap(CXH.wasDet||'peek');const r=cxRect(CXH.sel);if(r)CXH.ring.to(r,cxLabel(CXH.sel),r.rad)}cxCam()}
 window.cxDeepOpen=cxDeepOpen;window.cxDeepClose=cxDeepClose;
 {const c0=closePanel;closePanel=function(){const r=c0.apply(this,arguments);setTimeout(()=>{if(!PANEL&&CXH.deep){cxDeepClose();cxCam(true)}},20);return r}}
 {const p0=panel;panel=function(k){const r=p0.apply(this,arguments);CXH.deep=true;ap.classList.add('cxdeep');const pn=$('#panel');if(pn&&!pn._cxo){pn._cxo=1;new MutationObserver(()=>setTimeout(deepCheck,60)).observe(pn,{attributes:true,attributeFilter:['style']})}return r}}
 const deepCheck=()=>{if(CXH.deep&&EDIT&&!$('.lsh:not(.lshx)')&&!(PANEL)&&!(typeof DY==='object'&&DY.t<.99)&&($('#menu').style.display!=='block'))cxDeepClose()};
 /* 編集中にアプリ一覧が開いたら、板はしまう（閉じたら戻る） */
 {const d0=drawer;drawer=function(o){const r=d0.apply(this,arguments);if(EDIT){if(o)cxDeepOpen(true);else setTimeout(deepCheck,420)}return r}}
 new MutationObserver(()=>setTimeout(deepCheck,60)).observe($('#menu'),{attributes:true,attributeFilter:['style','class']});
 /* 下から出る板（.lsh：置く・色・モーション…）が閉じたら戻る */
 new MutationObserver(()=>setTimeout(deepCheck,60)).observe(ap,{childList:true});
 /* ── 入る・出る ── */
 let ENT=null;
 {const s0=setEdit;setEdit=function(on){const was=!!EDIT;if(typeof EDS2!=='undefined')EDS2.x=1;
   /* 今の見た目（カメラ・長押しの沈み）を先に覚える。土台の setEdit は transform を 'none'／'scale(.84)' に書くので、同じコマで描き直して跳ばない */
   const live=/scale\(/.test(home.style.transform||''),c0=live?{s:CXH.cam.s,y:CXH.cam.y}:{s:(typeof edScaleNow==='function'?edScaleNow():1),y:0};
   const r=s0.apply(this,arguments);if(!!on===was)return r;CXH.cam=c0;if(live||c0.s<.9995){home.style.scale='';camPaint(c0.s,c0.y)}else{home.style.transform='';home.style.transformOrigin=''}
   ap.classList.toggle('cxed',!!on);TOP.classList.toggle('on',!!on);
   if(on){CXH.sel=null;CXH.qy='';CXH.ord=[];CXH.rord=[];CXH.hl=HIST.length;ENT={l:laySig()};SH.show(trayHtml(),{det:false});SH.snap('peek');cxCam();topUpd()}
   else{SH.close();CXH.ring.hide();CXH.sel=null;CXH.deep=false;ap.classList.remove('cxdeep');CX.dlgClose();clearTimeout(CXSV);save();CX.sesEnd('home');cxCam();ENT=null}
   return r}}
 /* 編集中の「押す」：選ぶ（複数選ぶの時は前のまま） */
 {const t0=editTap;editTap=function(e){if(SELM)return t0(e);if(CXH.deep)return;const h=cxHit(e.clientX,e.clientY);if(!h){cxBack();return}
   if(CXH.sel&&CXH.sel.tid===h.tid&&CXH.sel.uid===h.uid&&h.tid==='wall'){cxBack();return}cxSelect(h,{from:'tap'})}}
 /* 縮んだホームの外（暗い所）を押す → 選ぶのをやめる */
 ap.addEventListener('pointerup',e=>{if(!EDIT||CXH.deep||SELM)return;if(e.target.closest('#home,.cx-sh,#cxtop,#menu,#panel,.lsh,#cxdlg,#selbar,#ask,.w2ask'))return;if(CXH.sel)cxBack()});
 /* ページをめくったら：選んだ物が別のページなら離す */
 {const g0=goPage;goPage=function(){const r=g0.apply(this,arguments);if(EDIT){setTimeout(()=>{if(CXH.sel&&CXH.sel.uid){const r2=cxRect(CXH.sel);if(!r2||r2.x>innerWidth||r2.x+r2.w<0)cxBack()}else cxFollow()},360)}return r}}
 /* 運ぶ間は板を下げ、輪を消す */
 {const s0=startDrag;startDrag=function(){const r=s0.apply(this,arguments);if(EDIT&&DRAG){CXH.ring.hide();ap.classList.add('cxdrag')}return r}}
 {const e0=endDrag;endDrag=function(){const r=e0.apply(this,arguments);ap.classList.remove('cxdrag');if(EDIT){setTimeout(()=>{if(CXH.sel){const rr=cxRect(CXH.sel);if(rr)CXH.ring.to(rr,cxLabel(CXH.sel),rr.rad);else cxBack()}topUpd()},60)}return r}}
 /* 複数選ぶの間は、板の代わりに前の帯 */
 {const a0=selStart;selStart=function(){const r=a0.apply(this,arguments);SH.close();CXH.ring.hide();ap.classList.add('cxsel');return r}}
 {const a0=selEnd;selEnd=function(){const r=a0.apply(this,arguments);ap.classList.remove('cxsel');if(EDIT&&!CXH.deep){CXH.sel=null;SH.show(trayHtml(),{det:false});SH.snap('peek')}return r}}
 /* ── 上の帯 ── 取り消しは「配置」と「設定」を1本の順に */
 {const h0=histShow;histShow=function(k){const r=h0.apply(this,arguments);if(EDIT&&HIST.length>CXH.hl){for(let i=CXH.hl;i<HIST.length;i++)CXH.ord.push('L');CXH.rord=[]}CXH.hl=HIST.length;topUpd();return r}}
 CX.on('change',ch=>{if(!EDIT)return;if(!CX.UND.length)return;if(CXH.ord[CXH.ord.length-1]!=='C'||CX.UND.length>CXH.ord.filter(x=>x==='C').length)CXH.ord.push('C');CXH.ord=CXH.ord.slice(-90);topUpd()});
 function topUpd(){const u=$('[data-cxt=undo]',TOP),r=$('[data-cxt=redo]',TOP);u.disabled=!(HIST.length||CX.UND.length);r.disabled=!(CXH.rord.length)}
 function cxUndo(){const w=CXH.ord.pop();if(w==='L'&&HIST.length){REDO.push(laySig());layPut(HIST.pop());CXH.hl=HIST.length;CXH.rord.push('L')}else if(CX.undo()){CXH.rord.push('C')}else if(HIST.length){REDO.push(laySig());layPut(HIST.pop());CXH.hl=HIST.length;CXH.rord.push('L')}cxRefresh();topUpd()}
 function cxRedo(){const w=CXH.rord.pop();if(w==='L'&&REDO.length){HIST.push(laySig());layPut(REDO.pop());CXH.hl=HIST.length;CXH.ord.push('L')}else if(w==='C'&&CX.redo())CXH.ord.push('C');cxRefresh();topUpd()}
 const cxRefresh=()=>{if(SH.open&&SH.st.page)SH.refresh(pageOf(CXH.sel&&(!CXH.sel.uid||ELS.get(CXH.sel.uid))?CXH.sel:null));setTimeout(cxFollow,40)};
 CXH.undo=cxUndo;CXH.redo=cxRedo;
 function cxCancel(){const lay=ENT&&ENT.l!==laySig(),st=CX.sesDiff().length;if(!lay&&!st){setEdit(false);return}
  CX.dlg('編集をやめて、入った時に戻しますか？',[lay?'配置':'',st?'設定 '+st+' 件':''].filter(Boolean).join('・')+'を、編集に入る前の状態に戻します。',[['元に戻して終わる','p',()=>{CX.sesRevert();if(lay){const o=JSON.parse(ENT.l);HIST.push(laySig());S.pages=o.p;S.dock=o.d;if(typeof EDS!=='undefined'&&EDS){try{S.pwp=JSON.parse(EDS.pw);S.pgName=JSON.parse(EDS.pn)}catch(_){}}prune();save();render(true);goPage(Math.min(CUR,S.pages.length-1));if(typeof wpStyle==='function')wpStyle()}CX.sesEnd('home');setEdit(false)}],['続ける','q']])}
 TOP.addEventListener('click',e=>{const b=e.target.closest('[data-cxt]');if(!b||b.disabled)return;vib(6);const k=b.dataset.cxt;if(k==='done')setEdit(false);else if(k==='cancel')cxCancel();else if(k==='undo')cxUndo();else if(k==='redo')cxRedo()});
 /* ── 前の入口をこの1つへ ── ホームの設定（settings）＝目次を半分まで／検索の「ORBIT の機能」からも */
 settings=function(){if(!EDIT)setEdit(true);setTimeout(()=>{CXH.sel=null;CXH.ring.hide();SH.show(trayHtml(),{det:'half'})},EDIT?0:40)};
 /* 戻る：札 → 板を下げる → 選ぶのをやめる → 編集を終わる */
 {const b0=ORBIT_N.back;ORBIT_N.back=function(){if(CX.dlgClose())return true;if(EDIT&&!CXH.deep&&!SELM&&SH.open){if(SH.det!=='peek'){SH.snap('peek');return true}if(CXH.sel){cxBack();return true}}return b0.apply(this,arguments)}}
 addEventListener('resize',()=>{if(EDIT){cxCam(true)}});
 /* 検索の「ORBIT の機能」から、その対象を直接開く */
 if(typeof ORBS!=='undefined')CX.TO.forEach(id=>{const t=CX.T[id];ORBS.push([t.n+'（設定）',t.n+' 設定 '+t.items.map(i=>(i.l||'')+' '+(i.kw||'')).join(' '),()=>{if(!EDIT)setEdit(true);setTimeout(()=>cxSelect({tid:id},{from:'tool'}),EDIT?0:60)}])});
}
Object.assign(window.FX,{CX,CXH,cxHit,cxRect,cxApply,cxFlush,cxDef});
