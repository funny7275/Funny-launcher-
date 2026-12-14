/* ── 0.9：ORBIT Studio とつながる部分 ──
   ・Studio で「適用」した設定を、ホームに戻った時に読み直す（保存先は同じ localStorage）
   ・Studio の中のプレビュー（?preview=1）として動く：保存しない／Android の書き込み系は呼ばない／Studio の下書きをそのまま映す
   ・機能の ON/OFF（S.ft）、アニメーションを切る、自動切り替え、Studio からの頼み事（ob:cmd） ── */
{const D0={dHideFolder:0,wFrameDef:0,dFocus:0,auto:{on:0,lock:0,cur:null,rules:[]}};regDef(D0);Object.keys(D0).forEach(k=>{if(S[k]==null)S[k]=JSON.parse(JSON.stringify(D0[k]))})}
function fillDefaults(o){Object.keys(DEFS).forEach(k=>{if(o[k]==null)o[k]=JSON.parse(JSON.stringify(DEFS[k]))});o.feel=Object.assign({},FEEL0,o.feel);o.ft=Object.assign({},FTDEF,o.ft);if(!Array.isArray(o.pages)||!Array.isArray(o.dock)){o.pages=S.pages;o.dock=S.dock}return o}
/* アニメーションを切る：CSS の動きと、スクリプトの動き（Element.animate）を0にする。状態の変化（出る・消える）はそのまま見える */
let RM=false;{const A0=Element.prototype.animate;Element.prototype.animate=function(k,o){if(RM){o=typeof o==='number'?{duration:0}:Object.assign({},o,{duration:0,delay:0})}return A0.call(this,k,o)}}
function applyFt(){RM=S.ft.anim===0;$('#app').classList.toggle('rm',RM)}
{const a0=applyFeel;applyFeel=function(){a0();applyFt()}}
{const t0=trans;trans=function(apply,style,fast){return t0(apply,RM?'none':style,fast)}}
{const d0=drawer;drawer=function(o,v){d0(o,v);if(o&&S.dFocus&&!PREVIEW)setTimeout(()=>{if(DY.t===0)$('#q input').focus()},300)}}
/* 設定をまるごと入れ替える（Studio からの適用・プレビューの下書き）。グリッドが変わった時だけ並べ直す */
function loadState(o){const keepCur=CUR;o=fillDefaults(JSON.parse(JSON.stringify(o)));Object.keys(S).forEach(k=>delete S[k]);Object.assign(S,o);let moved=false;if(S.pages[0]&&S.pages[0].length!==cells(0).length){reflow();moved=true}geo();prune();applyFeel();FXE.sync();zoro();render(true);drawDrawer();goPage(clamp(keepCur,0,S.pages.length-1));if(typeof wpStyle==='function')wpStyle();if(!PREVIEW){if(moved)save();wKeep();wKick()}return moved}
function openStudio(){if(PREVIEW)return;if(IS_APK&&NV.openStudio)NV.openStudio();else window.open('studio.html','_blank')}
/* Studio からの頼み事（壁紙を選ぶ・使い方を見る など）。ホームでしか出来ない事だけ */
function runCmd(){let c=null;try{c=localStorage.getItem('ob:cmd');if(c)localStorage.removeItem('ob:cmd')}catch(_){}if(!c)return;setTimeout(()=>{if(c==='panel:bg'){setEdit(true);setTimeout(()=>panel('bg'),350)}else if(c==='widget'){setEdit(true);setTimeout(widgetPicker,350)}else if(c==='edit')setEdit(true);else if(c==='onb')onboard(true);else if(c==='world'){setEdit(true);setTimeout(()=>panel('world'),350)}},250)}
function syncFromStore(){if(PREVIEW)return;let j=null;try{j=localStorage.getItem('ob:s')}catch(_){}if(j&&j!==LASTS||j&&j!==JSON.stringify(S)){try{LASTS=j;loadState(JSON.parse(j))}catch(_){}}runCmd();autoTick()}
/* 自動切り替え：本人が入れた時だけ。上の条件から順に見て、最初に当てはまった場面にする。どれにも当てはまらない時は何もしない */
const tmin=s=>{const m=/^(\d{1,2}):(\d{2})$/.exec(s||'');return m?(+m[1])*60+(+m[2]):null};
function ruleHit(r,now,batt){if(r.type==='charge')return !!(batt&&batt.charging);if(r.type==='time'){const a=tmin(r.from),b=tmin(r.to);if(a==null||b==null)return false;const n=now.getHours()*60+now.getMinutes(),dw=now.getDay();if(r.days&&r.days.length&&!r.days.includes(dw))return false;return a<=b?n>=a&&n<b:n>=a||n<b}return false}
function autoTick(){if(PREVIEW||!S.auto||!S.auto.on||S.auto.lock||!S.auto.rules.length)return;let batt=null;if(IS_APK)batt=NJ('battery');else batt=FXE.batt;const now=NOWF(),r=S.auto.rules.find(x=>ruleHit(x,now,batt));if(!r){if(S.auto.cur){S.auto.cur=null;save()}return}const key=r.id;if(S.auto.cur===key)return;const i=S.scenes.findIndex(sc=>sc.at===r.scene);if(i<0)return;S.auto.cur=key;save();sceneApply(i);setTimeout(()=>toast('自動切り替え：'+S.scenes[i].name+'（世界 → 場面 で元に戻せます）'),900)}
if(!PREVIEW){setInterval(()=>{if(!document.hidden)autoTick()},60000);setTimeout(()=>autoTick(),2500);
  {const o0=ORBIT_N.on;ORBIT_N.on=function(t,j){const r=o0(t,j);if(t==='resume')setTimeout(syncFromStore,30);return r}}
  addEventListener('storage',e=>{if(e.key==='ob:s'||e.key==='ob:cmd')syncFromStore()});document.addEventListener('visibilitychange',()=>{if(!document.hidden)syncFromStore()});
  try{LASTS=localStorage.getItem('ob:s')||''}catch(_){}
  /* ホームの設定・検索から Studio へ */
  {const s0=settings;settings=function(){s0();const b=$('#sbox');if(!$('[data-studio]',b)){const r=el('<button class="row studio-go" data-studio><span>ORBIT Studio<small>すべての設定・機能の ON/OFF・プリセット・控え</small></span><i>開く</i></button>');const bar=$('.stab',b);b.insertBefore(r,bar?bar.nextSibling:b.children[1]||null)}}}
  $('#sbox').addEventListener('click',e=>{if(e.target.closest('[data-studio]')){e.stopPropagation();vib(8);openStudio()}},true);
  ORBS.push(['ORBIT Studio（すべての設定）','すたじお studio せってい 設定 ON OFF',()=>openStudio()]);
}
/* プレビューとして：Studio の下書きを映す・見本の動きを再生する */
if(PREVIEW){document.documentElement.classList.add('pv');addEventListener('message',e=>{const m=e.data||{};if(m.t==='draft'&&m.s)loadState(m.s);else if(m.t==='demo')demo(m.d)});
  const send=()=>{try{parent.postMessage({t:'ready',defs:DEFS,feel0:FEEL0,ftdef:FTDEF,worlds:Object.entries(WD).map(([k,w])=>[k,w.n,w.look.bg,w.look.bgHue]),bgs:BGS.map((b,i)=>[i,b[0],b[1](220)]),pages:S.pages.length},'*')}catch(_){}};setTimeout(send,60)}
function demo(d){if(d==='page'){if(S.pages.length<2){toast('ページが1つだけなので、隣へは動きません');return}goPage(1);setTimeout(()=>goPage(0),900)}else if(d==='folder'){let f=null;S.pages.forEach(p=>p.forEach(x=>{if(!f&&x&&x.t==='f')f=x}));if(!f){toast('フォルダが無いので見せられません');return}openFolder(f);setTimeout(closeFolder,1500)}else if(d==='scene')trans(()=>{});else if(d==='drawer'){drawer(true);setTimeout(()=>drawer(false),1100)}else if(d==='tap'){const x=W*.5,y=H*.55;FXE.E.ripple(x,y)}else if(d==='edit'){setEdit(true);setTimeout(()=>setEdit(false),1400)}}
applyFt();
Object.assign(window.FX,{loadState,fillDefaults,syncFromStore,autoTick,ruleHit,openStudio,demo});Object.defineProperties(window.FX,{DEFS:{get:()=>DEFS},RM:{get:()=>RM}});
/* ウィジェットの設定画面を、置いた後から開く（アプリ版で、設定画面を持つ物だけ） */
{const h0=homeMenu;homeMenu=function(it,t){const a=h0(it,t);if(it.t==='w'&&IS_APK&&NV.widgetConfig)a.splice(1,0,['ウィジェットの設定',()=>{if(!NV.widgetConfig(it.awid))toast('このウィジェットには設定画面がありません')}]);return a}}
