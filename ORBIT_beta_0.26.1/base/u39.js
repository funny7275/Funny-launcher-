/* ── 0.30：本人の声から（フォルダ・時計と日付・ドックの名前・動き・遊びの層）──
   ・フォルダの中の長押しを、ホームと同じ中身に（アンインストール・アイコンを変える・近道・お気に入り・まとめて選ぶ）
   ・フォルダの中を「スクロール」か「ページ」（左右にめくる）で選べる
   ・時計は好きな色・12時間・影・分の変わり方。日付は書き方・大きさ・色・字・場所・となりの情報
   ・ドックのアプリの名前
   ・アプリを開いた時にホームが少し奥へ下がり、戻ると手前に来る。ページをめくる時の動き5種
   ・2本の指でつまむ
   ・世界・相棒・小さな秘密は「遊びの演出」1つの つまみ（S.ft.play。初期は切）。前の値は消さない */
const D39={openFx:'icon',dockLab:0,pgFx:'flat',pinch:'none',ckHex:'#ffffff',ckH12:0,ckZero:0,ckSh:0,ckAnim:'none',ckY:0,dtFmt:'jp',dtTxt:'',dtSize:15,dtWt:400,dtCol:'auto',dtHex:'#ffffff',dtFont:'ui',dtPos:'below',dtGap:8,dtMore:'none',dtOp:100,dtLs:0};
regDef(D39);Object.keys(D39).forEach(k=>{if(S[k]==null)S[k]=D39[k]});
FTDEF.play=0;if(S.ft.play==null)S.ft.play=0;
/* 中が入れ物の設定（フォルダの見た目）は、前の版の保存に無い値を初期値で埋める */
{const f0=fillDefaults;fillDefaults=function(o){const r=f0.apply(this,arguments);r.fd=Object.assign({},DEFS.fd,r.fd);return r}}
Object.keys(D39).filter(k=>/^(ck|dt|dockLab)/.test(k)).forEach(k=>SCENE_KEYS.push(k));

/* ═══ フォルダの中の長押し ═══ */
function foldMenu(f,id){const a=BY[id];if(!a)return[];const fav=(S.favs||[]).includes(id);
  return scItems(a,3).concat([['フォルダから出す',()=>foldOut(f,id)],['アイコンを変える…',()=>icxEdit(a)],['アプリ情報',()=>info(a)]],
    IS_APK?[['アンインストール',()=>NJ('uninstall',a.nid),'warn']]:[],
    [[fav?'★ お気に入りから外す':'☆ お気に入りに',()=>{S.favs=fav?S.favs.filter(x=>x!==id):(S.favs||[]).concat(id);save();drawDrawer()}],
     ['まとめて選ぶ',()=>{fsSet(true);FSEL=[id];fsDraw()}]])}
/* 出したアプリは、いま見ているページの空きへ（無ければ次のページ）。スマートフォルダからは「もう入れない」の印も付く */
function foldOut(f,id){UNDOL=laySig();f.apps=f.apps.filter(x=>x!==id);fsExclude(f,[id]);const it={t:'a',id,iid:(S.iidN=(S.iidN||1)+1)};if(putFree(it,CUR)<0){S.pages.push(cells(S.pages.length));S.pages[S.pages.length-1][0]=it}fsAfter(f,'')}
/* アプリが増えた・消えた時：開いているフォルダも作り直す（中身が1つになって無くなった時は閉じる） */
{const o0=ORBIT_N.on;ORBIT_N.on=function(t,j){const r=o0.apply(this,arguments);if(t==='apps'&&FO){const f=FO;if(f.t==='f'&&f.apps.length&&S.pages.flat().concat(S.dock).includes(f))drawFolder();else closeFolder()}return r}}

/* ═══ フォルダの中のめくり方 ═══
   ページ式は、並びの要素（#fg の子）をそのままに、置く列と段だけを決める。横の流しと止まる位置はブラウザの物（指にいちばん軽く付いてくる） */
let FDP={n:1,cur:0};
const FDOTS=el('<div id="fdots" role="tablist" aria-label="フォルダのページ"></div>');$('#fg').after(FDOTS);
const fdPaged=()=>!!(S.fd&&S.fd.view==='page');
function fdLay(){const g=$('#fg'),on=fdPaged();$('#fbox').classList.toggle('fd-page',on);if(!FO)return;const L=[...g.children].filter(n=>n.classList.contains('da'));
  if(!on){L.forEach(n=>{n.style.gridColumn=n.style.gridRow='';n.classList.remove('fp0')});FDOTS.innerHTML='';FDP.n=1;return}
  const c=S.fd.cols||3,r=S.fd.rows||4,per=c*r,V=L.filter(n=>n.style.display!=='none');V.forEach((n,i)=>{const p=Math.floor(i/per),k=i%per;n.style.gridColumn=String(p*c+k%c+1);n.style.gridRow=String(Math.floor(k/c)+1);n.classList.toggle('fp0',k===0)});
  FDP.n=Math.max(1,Math.ceil(V.length/per));g.style.setProperty('--fdl',FDP.n*c);fdDots()}
function fdDots(){const g=$('#fg');FDP.cur=clamp(Math.round(g.scrollLeft/Math.max(1,g.clientWidth)),0,FDP.n-1);if(FDP.n<2){FDOTS.innerHTML='';return}
  if(FDOTS.children.length!==FDP.n)FDOTS.innerHTML=Array.from({length:FDP.n},(_,i)=>'<button role="tab" data-fdp="'+i+'" aria-label="'+(i+1)+'ページ目"><i></i></button>').join('');[...FDOTS.children].forEach((b,i)=>{b.classList.toggle('on',i===FDP.cur);b.setAttribute('aria-selected',i===FDP.cur)})}
const fdGo=i=>{const g=$('#fg');g.scrollTo({left:clamp(i,0,FDP.n-1)*g.clientWidth,behavior:RM||RMSYS?'auto':'smooth'})};
$('#fg').addEventListener('scroll',()=>{if(fdPaged())fdDots()},{passive:true});
FDOTS.addEventListener('click',e=>{const b=e.target.closest('[data-fdp]');if(b){e.stopPropagation();vib(4);fdGo(+b.dataset.fdp)}});
{const d0=drawFolder;drawFolder=function(){const g=$('#fg'),x=g.scrollLeft;const r=d0.apply(this,arguments);if(FO){fdLay();if(fdPaged()&&x){g.scrollLeft=x;fdDots()}}return r}}
{const o0=openFolder;openFolder=function(){const g=$('#fg');g.scrollLeft=0;const r=o0.apply(this,arguments);g.scrollLeft=0;fdLay();return r}}
$('#fbox').addEventListener('input',e=>{if(e.target.id==='fq'&&fdPaged()){$('#fg').scrollLeft=0;fdLay()}});
/* 並べ替えで運んでいる時：左右の端で少し待つと、隣のページへ */
{let ed=0,tm=0;const f=$('#fold'),stop=()=>{clearTimeout(tm);tm=0;ed=0};f.addEventListener('pointermove',e=>{if(!fdPaged()||!$('#fgh')||FDP.n<2){if(ed)stop();return}const r=$('#fbox').getBoundingClientRect(),d=e.clientX<r.left+26?-1:e.clientX>r.right-26?1:0;if(d===ed)return;stop();ed=d;if(d){const go=()=>{if(!$('#fgh')){stop();return}fdGo(FDP.cur+d);tm=setTimeout(go,900)};tm=setTimeout(go,420)}});['pointerup','pointercancel'].forEach(t=>f.addEventListener(t,stop,true))}

/* ═══ 時計と日付 ═══ */
const CKB=$('#clock b'),CKD=$('#clock span');let CKP='',CKM={t:0,v:'',k:''};
function ckText(d){let h=d.getHours();if(S.ckH12)h=h%12||12;return (S.ckZero?String(h).padStart(2,'0'):h)+':'+String(d.getMinutes()).padStart(2,'0')}
/* となりの情報。端末に聞くのは1分に1回まで。取れない時は何も出さない（作った値は出さない） */
function dtMoreText(){const k=S.dtMore;if(!k||k==='none')return '';const now=Date.now();if(CKM.k===k&&now-CKM.t<60000)return CKM.v;let v='';
  try{if(k==='batt'){const b=battNow();if(b&&b.level>=0)v=(b.charging?'充電中 ':'')+Math.round(b.level)+'%'}
    else if(k==='alarm'){const t=IS_APK?NJ('nextAlarm'):(window.MOCKALARM||0);if(t>now&&t-now<864e5)v='⏰ '+ckText(new Date(t))}
    else if(k==='cal'&&IS_APK&&calOk()){const e=(NJ('events',2,1)||[])[0];if(e&&e.title)v=(e.all?'':ckText(new Date(e.t))+' ')+String(e.title).slice(0,18)}}catch(_){v=''}
  CKM={t:now,v,k};return v}
const ckAc=()=>'var(--ac,hsl('+S.feel.hue+' 90% 76%))';
function ckLook(){const c=$('#clock');CKB.style.color=S.ckCol==='a'?ckAc():S.ckCol==='c'?S.ckHex:'';CKD.style.color=S.dtCol==='a'?ckAc():S.dtCol==='c'?S.dtHex:S.dtCol==='ck'?(S.ckCol==='a'?ckAc():S.ckCol==='c'?S.ckHex:'inherit'):'';
  const s=c.style;s.setProperty('--dts',S.dtSize+'px');s.setProperty('--dtw',S.dtWt);s.setProperty('--dtg',S.dtGap+'px');s.setProperty('--dto',(S.dtOp/100).toFixed(2));s.setProperty('--dtl',(S.dtLs/100)+'em');s.setProperty('--cky',S.ckY+'px');
  s.setProperty('--cksh',S.ckSh?'0 '+(1+S.ckSh/60).toFixed(1)+'px '+(2+S.ckSh/6).toFixed(1)+'px rgba(0,0,0,'+(S.ckSh/130).toFixed(2)+')':'none');
  c.classList.toggle('dtup',S.dtPos==='above');c.classList.toggle('dtck',S.dtFont==='ck')}
{const a0=applyFeel;applyFeel=function(){const r=a0.apply(this,arguments);ckLook();return r}}
{const t0=tick;tick=function(){t0.apply(this,arguments);const d=NOWF(),t=ckText(d),was=CKP;CKP=t;
  const m=dtMoreText(),dt=CX.dtText(S.dtFmt,S.dtTxt,d)+(m?'　'+m:'');if(CKD.textContent!==dt)CKD.textContent=dt;
  if(was&&was!==t&&S.ckAnim!=='none'&&!document.hidden&&!RM&&!RMSYS){
    if(S.ckAnim==='fade'){CKB.textContent=t;CKB.animate([{opacity:.15,filter:'blur(5px)'},{opacity:1,filter:'none'}],{duration:MO.d(520),easing:'ease-out'})}
    else{/* 変わった数字だけが下から入れ替わる */const a=was.padStart(t.length,' ');CKB.innerHTML=[...t].map((x,i)=>'<i class="ckd'+(a[i]!==x?' ch':'')+'">'+x+'</i>').join('');$$('.ch',CKB).forEach((n,i)=>n.animate([{transform:'translateY(.55em)',opacity:0},{transform:'none',opacity:1}],{duration:MO.d(560),delay:i*50,fill:'backwards',easing:'cubic-bezier(.2,1.25,.35,1)'}))}
  }else if(CKB.textContent!==t)CKB.textContent=t;
  fitClock()}}
ckLook();

/* ═══ アプリを開く時・戻った時のホーム ═══
   Android がアイコンからアプリを広げる間、ホームは少しだけ奥へ下がる。戻ると手前へ。Android の動きと重ならないよう、量は小さく、「端末まかせ」では動かさない */
const AWY={on:false,s:null,tm:0,n:null};
function awayGo(on){if(PREVIEW||AWY.on===on)return;if(on&&(EDIT||RM||RMSYS||ASC===0||S.openFx==='sys'))return;clearTimeout(AWY.tm);AWY.on=on;
  if(!AWY.s)AWY.s=MS({on:p=>{const n=AWY.n;if(!n)return;n.style.scale=p<=.0005&&!AWY.on?'':(1-.055*p).toFixed(4)},done:()=>{if(!AWY.on&&AWY.n){AWY.n.style.scale='';AWY.n=null}}});
  if(on){const n=DY.t===0?$('#drawer'):home;if(AWY.n&&AWY.n!==n)AWY.n.style.scale='';AWY.n=n;AWY.s.to(1,{bounce:false,kf:.7});/* アプリが開かなかった時（別の窓で開いた時など）は、置き去りにしない */AWY.tm=setTimeout(()=>{if(AWY.on&&!document.hidden)awayGo(false)},1100)}
  else AWY.s.to(0,{kf:.6})}
{const o0=ORBIT_N.on;ORBIT_N.on=function(t){const r=o0.apply(this,arguments);if(t==='resume'||t==='home'){LNCH.t=0;if(AWY.on)awayGo(false);if(t==='resume')CKM.t=0}return r}}

/* ═══ ページをめくる時の動き ═══ 見えている2ページ分のアイコンだけを、位置（1つのバネ）から毎コマ決める */
let PFE=new Set();
function pgFx(v){const m=S.pgFx||'flat';if(m==='flat'||DRAG||RM||RMSYS){if(PFE.size)pfClear();return}
  const seen=new Set(),hy=G.top+G.areaH/2;ELS.forEach(e=>{if(e._pi==null||e.classList.contains('indock')||e.classList.contains('wd'))return;const o=e._pi-v/W;if(o<=-1||o>=1||Math.abs(o)<.0005)return;const a=Math.abs(o),s=e.style;seen.add(e);let sc=1,tx=0,ty=0,op=1;
    if(m==='depth'){sc=1-.22*a;tx=(e._cx-W/2)*(sc-1);ty=(e._cy-hy)*(sc-1);op=1-.75*a}
    else if(m==='wave'){tx=o>0?a*.3*e._cx:-a*.3*(W-e._cx)}
    else if(m==='fade'){tx=-o*W*.55;op=Math.max(0,1-1.7*a)}
    else{sc=1-.6*a;op=1-.5*a}
    s.scale=sc===1?'':sc.toFixed(3);s.translate=tx||ty?tx.toFixed(1)+'px '+ty.toFixed(1)+'px':'';s.opacity=op===1?'':op.toFixed(3)});
  PFE.forEach(e=>{if(!seen.has(e))pfOff(e)});PFE=seen;const c=v/W;CKB.parentNode.style.opacity=c>0&&c<1&&(m==='depth'||m==='fade')?(1-c).toFixed(3):''}
const pfOff=e=>{e.style.scale=e.style.translate=e.style.opacity=''};
function pfClear(){PFE.forEach(pfOff);PFE.clear();$('#clock').style.opacity=''}

/* ═══ 2本の指でつまむ（初期は なし） ═══ */
{let z=null;const D=t=>Math.hypot(t[0].clientX-t[1].clientX,t[0].clientY-t[1].clientY);
 home.addEventListener('touchstart',e=>{z=null;if(e.touches.length!==2||EDIT||DRAG||DY.t===0||!S.pinch||S.pinch==='none')return;z={d:D(e.touches)};if(P&&(!P.kind||P.kind==='x')){clearTimeout(P.lp);P.el&&P.el.classList.remove('dn');if(P.kind==='x')goPage(Math.round(PX.v/W));P=null;edHoldStop(true)}},{passive:true});
 home.addEventListener('touchmove',e=>{if(!z||e.touches.length!==2)return;if(e.cancelable)e.preventDefault();if(D(e.touches)<z.d*.78){z=null;vib(10);doAct(S.pinch)}},{passive:false});
 ['touchend','touchcancel'].forEach(t=>home.addEventListener(t,()=>{z=null}))}

/* ═══ 遊びの演出が切の時：検索の「ORBIT の機能」にも出さない ═══ */
{const i=ORBS.findIndex(x=>/^世界を変える/.test(x[0]));if(i>=0)ORBS[i]=['背景を変える','せかい world はいけい 背景 壁紙',()=>panel(S.ft.play?'world':'bg')];const j=ORBS.findIndex(x=>/^手ざわり/.test(x[0]));if(j>=0)ORBS[j][0]='素材と質感'}
ELS.forEach(e=>{e._pi=null});
Object.assign(window.FX,{foldMenu,foldOut,fdLay,fdGo,get FDP(){return FDP},ckText,ckLook,awayGo,get AWY(){return AWY},pgFx,TSC,spStep,launch});
