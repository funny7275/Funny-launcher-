/* ═══ 0.29：ORBIT Studio（一から作り直し）═══
   ・画面の主役は「いまのホーム」そのもの（本物のホームを小さく映した舞台）。変えたい物を舞台の上で押すと、光の輪が囲み、下の板がその物の設定になる
   ・板はホームの編集と同じ部品（CX.sheet / CX.target / CX.atlas）。設定の正本も同じ（cx.js）。Studio だけの別の設定画面は持たない
   ・変えた値は、その場で舞台に映り、少し置いてホームの保存（ob:s）に入る（変えた所だけを重ねる。ホームで動かした配置は消さない）
     「試し書き」を入れた時だけ、「適用」を押すまでホームに入らない
   ・上の帯：↶ ↷ と「この回の変更 n」。n を押し続けると、Studio を開いた時の姿を舞台に映す（比べる）
   ・板を下げきると、舞台が大きくなる（見るだけの時）。舞台の物を押すと、また板が上がる */
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],esc=CX.esc,clone=CX.clone;
const NV=window.OrbitNative||null,IS_APK=!!NV,NJ=(f,...a)=>{try{if(!NV||!NV[f])return null;const r=NV[f](...a);return typeof r==='string'&&/^[\[{]/.test(r)?JSON.parse(r):r}catch(e){return null}};
const vib=ms=>{try{IS_APK?NV.vibrate(ms):navigator.vibrate&&navigator.vibrate(ms)}catch(_){}};
const PVURL='/*PVURL*/';
/* ── 初期値（舞台が読み込まれたら、ホームの本当の初期値で上書き） ── */
let FTDEF={live:1,cw:1,sppl:1,scal:1,smemo:1,sconv:1,sfold:1,sact:1,tags:1,pop:1,cover:1,shutter:1,dIndex:1,fsc:1,world:1,wtouch:1,secrets:1,usage:1,recent:1,fav:1,newapps:1,calc:1,scs:1,sets:1,hist:1,undo:1,hints:1,anim:1,folderAnim:1,play:0};
let FEEL0={mat:'glass',r:50,dep:100,hl:100,grain:20,k:100,c:100,sq:100,hue:214};
let DEFS={openFx:'icon',dockLab:0,pgFx:'flat',pinch:'none',ckHex:'#ffffff',ckH12:0,ckZero:0,ckSh:0,ckAnim:'none',ckY:0,dtFmt:'jp',dtTxt:'',dtSize:15,dtWt:400,dtCol:'auto',dtHex:'#ffffff',dtFont:'ui',dtPos:'below',dtGap:8,dtMore:'none',dtOp:100,dtLs:0,fd:{bg:'dark',op:88,blur:16,rad:30,cols:3,isz:100,lab:1,line:1,nb:1,view:'scroll',rows:4},txz:'orbit',wpMove:'auto',dockH:86,dockB:18,dockM:10,dockPg:1,cols:4,rows:6,isz:56,labels:1,badge:1,clock:1,down:'notifs',lock:0,ckSize:68,ckWt:300,ckPos:'l',ckDate:1,ish:'sq',lsz:11.5,dockBg:1,bg:0,bgHue:220,wall:0,world:'night',amb:'std',motion:1,spd:100,tod:1,rip:1,tilt:0,eco:1,q:'auto',season:'auto',wx:'none',pet:0,petForm:'orb',petAuto:0,tr:'light',trSpd:100,trHue:-1,trGrain:150,ckFont:'outfit',ckLs:-1,ckCol:'w',hap:2,dtap:'none',autoBk:1,dsort:'name',dcols:4,dview:'grid',seng:'g',padX:10,gridShow:1,dockN:5,dockOn:1,dockOp:100,homePg:0,blurFx:0,wpWorld:0,wpPar:0,dHideFolder:0,wFrameDef:0,dFocus:0,ipack:'',stackSec:0,smartN:8,layout:'classic',ltRate:'auto',dyn:'off',acc:'#7fb4ff',dynL:68,dynGlass:0,mo:{pre:'supple',spd:100,bounce:25,inertia:50,dist:100,op:0,blur:0,shadow:50,press:50,fx:1,from:'touch'},popSz:'m',popDir:'auto',popBg:'glass',popOp:92,popRad:26,dPos:'keep',bdShape:'pill',bdCol:'red',bdSize:100,bdPos:'tr',bdRing:0,dropFx:'settle',slotSty:'icon',stkSwipe:1,auto:{on:0,lock:0,cur:null,rules:[]}};
let CXD={dTabs:1,'ft.sugg':0,lgOn:1,lgClear:50,lgLight:60,lgRefr:1,lgAdapt:1,'mo.pre':'supple',blurFx:0},WORLDS=[['night','夜空','#0b1020'],['sea','深海','#04161f'],['garden','庭','#0d1a12'],['city','電脳街','#120c1f'],['base','秘密基地','#151515'],['calm','静か','#121418']];
function defOf(k){const i=k.indexOf('.'),a=i<0?k:k.slice(0,i),b=i<0?null:k.slice(i+1);let r;if(b==null)r=DEFS[a];else if(a==='feel')r=FEEL0[b];else if(a==='ft')r=FTDEF[b];else if(a==='mo')r=(DEFS.mo||{})[b];else r=(DEFS[a]||{})[b];if(r===undefined)r=CXD[k];if(r===undefined&&a==='ft')r=1;return r===undefined?undefined:clone(r)}
const read=()=>{try{return JSON.parse(localStorage.getItem('ob:s')||'{}')||{}}catch(_){return{}}},write=o=>{try{localStorage.setItem('ob:s',JSON.stringify(o));return true}catch(_){toast('保存できませんでした（保存する場所が足りない可能性）');return false}};
let D=read(),PEND=new Set(),PVREADY=false,PVPAGE=0,PST=IS_APK?(NJ('state')||{}):{},SEL=null,QY='';
const draft=()=>!!CX.CXS().pref.draft;
/* ── 知らせ（「〜しました」は出さない。説明があれば説明だけ・画面に変化が出ない物は小さな ✓） ── */
function quietMsg(t){t=String(t==null?'':t);if(!/ました/.test(t)||/ませんでした|できません|失敗/.test(t))return{show:t};const m=/^(.*?ました)\s*[。、]?\s*[（(]?\s*(.*?)\s*[)）]?\s*$/.exec(t);let r=m?m[2].replace(/^[。、\s]+/,''):'';if(r&&/ました$/.test(r)&&r.length<14)r='';return r?{show:r}:/写し|書き出し|保存|コピー|控え|ライブラリ/.test(t)?{mark:1}:{none:1}}
function toast(m){const q=quietMsg(m);if(q.none)return;const t=$('#tst');t.classList.toggle('mk',!!q.mark);if(q.mark)t.innerHTML='<svg viewBox="0 0 24 24" aria-label="できました"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';else t.textContent=q.show;t.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>t.classList.remove('on'),q.mark?900:2600)}
/* ── 入れ物（Studio） ── */
CX.host({name:'studio',apk:IS_APK,S:()=>D,def:defOf,apply:stApply,vib:ms=>vib(ms),toast,ask:(h,p,b,i)=>CX.dlg(h,p,b,i),edit:stEdit,cmd:stCmd,
 nv:(f,...a)=>IS_APK?NJ(f,...a):null,pst:()=>PST,worlds:()=>WORLDS,fonts:()=>typeof CKF!=='undefined'?CKF:[],demo:d=>{if(!PVREADY){toast('ホームを読み込んでいます');return}if(SH.det!=='peek')SH.snap('peek');setTimeout(()=>pvPost({t:'demo',d}),SH.det==='peek'?0:260)},
 backup:stBackup,pageAct:(op,done)=>{const[k,i]=op.split(':');if(k==='go'){PVPAGE=+i;pvPost({t:'go',n:+i});done()}else stCmd('edit')},page:()=>PVPAGE,
 rm:()=>matchMedia('(prefers-reduced-motion: reduce)').matches,asc:()=>1});
/* 変えた値 → 舞台へ（変えた所だけ）→ 少し置いてホームの保存へ */
function stApply(keys){const m={};keys.forEach(k=>{PEND.add(k);m[k]=CX.getp(D,k)});pvPost({t:'cx',m});hueSync();if(!draft())commitSoon();tlUpd()}
let CT=0;const commitSoon=()=>{clearTimeout(CT);CT=setTimeout(commit,320)};
function commit(){clearTimeout(CT);if(!PEND.size)return true;const L=read();PEND.forEach(k=>CX.setp(L,k,CX.getp(D,k)));if(!write(L))return false;PEND.clear();tlUpd();return true}
/* ホーム側で変わった時：保存を読み直し、まだ入れていない所だけ重ね直す */
function rebase(){const L=read(),nd=clone(L);PEND.forEach(k=>CX.setp(nd,k,CX.getp(D,k)));D=nd;pvDraft();hueSync();redraw()}
/* その場で保存する物（控え・プリセット・記録を消す…）。試し書きとは別に、すぐ書き込む */
function stEdit(fn){const L=read();fn(L);if(!write(L))return;fn(D);pvDraft();redraw()}
function hueSync(){const h=CX.v('feel.hue');if(h!=null&&!document.documentElement.style.getPropertyValue('--ac'))document.documentElement.style.setProperty('--hue',h)}
/* ── 舞台（本物のホーム） ── */
const pv=()=>$('#pv');
function pvPost(m){if(!PVREADY)return;try{pv().contentWindow.postMessage(m,'*')}catch(_){}}
let PDT=0;function pvDraft(){if(PDT)return;PDT=requestAnimationFrame(()=>{PDT=0;pvPost({t:'draft',s:D})})}
const pvSel=()=>pvPost({t:'sel',tid:SEL?SEL.tid:null,uid:SEL&&SEL.uid||null});
addEventListener('message',e=>{if(!pv()||e.source!==pv().contentWindow)return;const m=e.data||{};
 if(m.t==='ready'){PVREADY=true;if(m.defs)DEFS=Object.assign({},DEFS,m.defs);if(m.feel0)FEEL0=m.feel0;if(m.ftdef)FTDEF=m.ftdef;pvPost({t:'draft',s:D});if(SEL)setTimeout(pvSel,200);$('#app').classList.add('pvok')}
 else if(m.t==='cxdef'){if(m.d)CXD=Object.assign({},CXD,m.d);if(m.worlds)WORLDS=m.worlds;redraw()}
 else if(m.t==='pick'){vib(8);if(!m.tid||!CX.T[m.tid]){if(SEL)stBack();return}selTo({tid:m.tid,uid:m.uid||null,label:m.label||''},{from:'tap'})}
 else if(m.t==='pvst'){if(m.page!=null)PVPAGE=m.page;const r=document.documentElement.style;if(m.ac)r.setProperty('--ac',m.ac);else r.removeProperty('--ac');if(m.hue)r.setProperty('--hue',m.hue)}});
function loadPv(){const f=pv();if(f.getAttribute('src'))return;f.src=PVURL}
/* ── 板 ── */
const app=$('#app');
const SH=CX.sheet({parent:app,cls:'cx-onst',detents:()=>({peek:236,half:Math.round(innerHeight*.56),full:innerHeight-66}),closable:true,
 onMove:()=>stage(),onClose:()=>{app.classList.add('shx')},onDet:()=>stage()});
const atlasHtml=()=>{const h=CX.atlas({title:'ORBIT Studio',sub:'上のホームで変えたい物を押すか、ここから',q:QY});
 /* のぞく段：見出し・探す・「いまの ORBIT」の一文まで */
 return h.replace('<i class="cx-peek"></i>','').replace(/(<p class="cx-now">[\s\S]*?<\/p>)/,'$1<i class="cx-peek"></i>')};
function instHtml(sel){if(!sel||!sel.uid)return '';const t=CX.T[sel.tid],nm=(sel.label||'').split(' · ').pop()||t.n;
 return '<div class="cx-inst"><div class="cx-ih"><span class="cx-tx"><b>'+esc(nm)+'</b><small>この物だけの操作（名前・絵・外す…）は、ホームの編集でその場で</small></span></div><div class="cx-chips cx-ia" data-nodrag><button data-cmd="sel:'+esc(sel.tid+'|'+sel.uid)+'">ホームでこの物を編集</button></div><i class="cx-peek"></i><h3 class="cx-h">すべての'+esc(t.n)+'</h3></div>'}
const pageOf=()=>SEL?CX.target(SEL.tid,{inst:instHtml(SEL),back:true}):atlasHtml();
const ctl={go:tid=>selTo({tid},{from:'atlas'}),close:()=>stBack(),
 redraw:b=>{const pg=SH.st.page;if(!pg)return;if(b){const s=$('.cx-hd small',pg),t=SEL&&CX.T[SEL.tid];if(s&&t)s.textContent=t.sum();const hd=$('.cx-hd',pg);if(hd&&t){const has=!!$('[data-reset]',hd),ch=CX.changedIn(t.id)>0;if(has!==ch){const ha=$('.cx-ha',hd);if(ch)ha.insertAdjacentHTML('afterbegin','<button data-reset="'+t.id+'" aria-label="この対象を初期値に">'+CX.svg('reset')+'</button>');else $('[data-reset]',hd).remove()}}return}SH.refresh(pageOf())},
 query:q=>{QY=q;if(q.trim()&&SH.det==='peek')SH.snap('half')},more:on=>{if(on&&SH.det==='peek')SH.snap('half')}};
CX.bind(SH.el,ctl);
function redraw(){if(SH.st.page)SH.refresh(pageOf())}
function selTo(sel,o){o=o||{};const same=SEL&&SEL.tid===sel.tid&&SEL.uid===sel.uid;SEL=sel;QY='';app.classList.remove('shx');pvSel();
 if(!same)SH.show(pageOf(),{dir:o.from==='atlas'?1:0,det:SH.open?SH.det:'peek'});else if(!SH.open)SH.snap('peek');requestAnimationFrame(stage)}
function stBack(){SEL=null;pvSel();SH.show(atlasHtml(),{dir:-1,det:SH.open?(SH.det==='full'?'half':SH.det):'peek'});app.classList.remove('shx')}
/* ── 舞台の大きさ：板の高さから毎コマ決める（板のバネにそのまま付いていく） ── */
function stage(){const W=innerWidth,Hh=innerHeight,top=64,vis=SH.open?Math.max(0,SH.vis()):0,bot=Hh-vis-(vis?14:30);let s=CX.cl((bot-top)/Hh,.18,.86);
 const w=W*s,x=(W-w)/2,y=top+Math.max(0,(bot-top-Hh*s)/2),ph=$('#phone');ph.style.transform='translate3d('+x.toFixed(1)+'px,'+y.toFixed(1)+'px,0) scale('+s.toFixed(4)+')';ph.style.setProperty('--k',(1/s).toFixed(3));
 ph.style.opacity=CX.cl((s-.2)/.1,0,1).toFixed(3);ph.style.visibility=s<.205?'hidden':''}
/* ── 上の帯：↶ ↷・この回の変更・比べる・適用（試し書きの時） ── */
function tlUpd(){const n=CX.sesDiff().length,p=PEND.size,df=draft()&&p>0,u=$('[data-tl=undo]'),r=$('[data-tl=redo]'),c=$('[data-tl=cmp]');u.disabled=!CX.UND.length;r.disabled=!CX.RED.length;
 c.classList.toggle('on',n>0||df);c.classList.toggle('ap',df);c.innerHTML=df?'<b>適用</b><i>'+p+'</i>':n?'<i>'+n+'</i><b>件</b>':'<b>変更なし</b>';c.setAttribute('aria-label',df?'試し書きをホームに入れる（押し続けると前と比べる）':'この回の変更 '+n+' 件（押し続けると前と比べる）')}
CX.on('change',()=>tlUpd());CX.on('hist',()=>tlUpd());CX.on('pref',k=>{if(k==='draft'&&!draft())commit();tlUpd()});
let CMP=null;
const cmpOn=()=>{if(!CX.sesDiff().length)return;const nd=clone(D);Object.keys(CX.SES).forEach(k=>CX.setp(nd,k,CX.SES[k]));pvPost({t:'draft',s:nd});app.classList.add('cmp');vib(10)},cmpOff=()=>{if(!app.classList.contains('cmp'))return;app.classList.remove('cmp');pvPost({t:'draft',s:D})};
$('#sthd').addEventListener('pointerdown',e=>{const b=e.target.closest('[data-tl=cmp]');if(!b)return;CMP={t:setTimeout(()=>{CMP.on=1;cmpOn()},280),on:0}});
addEventListener('pointerup',()=>{if(!CMP)return;clearTimeout(CMP.t);if(CMP.on){CMP=null;setTimeout(cmpOff,0);return}CMP=null;if(draft()&&PEND.size){vib(12);commit();toast('適用しました。ホームに戻ると変わっています')}else if(CX.sesDiff().length)toast('押し続けると、Studio を開いた時の姿と比べられます')});
addEventListener('pointercancel',()=>{if(CMP){clearTimeout(CMP.t);CMP=null;cmpOff()}});
$('#sthd').addEventListener('click',e=>{const b=e.target.closest('[data-tl],#hm,#bk');if(!b||b.disabled)return;vib(6);
 if(b.id==='bk'){back();return}if(b.id==='hm'){goHome();return}const k=b.dataset.tl;if(k==='undo'){CX.undo();redraw()}else if(k==='redo'){CX.redo();redraw()}});
$('#sto').addEventListener('click',()=>{vib(5);app.classList.remove('shx');SH.snap('peek')});
/* 舞台の外（暗い所）を押す → 選ぶのをやめる */
$('#stage').addEventListener('click',e=>{if(e.target.closest('#phone'))return;if(SEL)stBack();else if(!SH.open){app.classList.remove('shx');SH.snap('peek')}});
/* ── ホームへ ── */
function goHome(cmd){const go=c=>{if(c)commit();clearTimeout(CT);CX.sesEnd('studio');tlUpd();if(cmd)try{localStorage.setItem('ob:cmd','cx:'+cmd)}catch(_){}if(IS_APK&&NV.openHome)NV.openHome();else{window.open('orbit.html','orbit-home');toast('ホームのタブで開きます')}};
 if(draft()&&PEND.size)CX.dlg('先に適用しますか？',PEND.size+' 件の試し書きが、まだホームに入っていません。',[['適用してホームへ','p',()=>go(1)],['適用せずにホームへ','',()=>go(0)],['やめる','q']]);else go(1)}
function stCmd(id){if(id==='studio')return;if(id==='edit'&&SEL)id='t:'+SEL.tid;goHome(id)}
function closeStudio(){commit();CX.sesEnd('studio');if(IS_APK&&NV.close)NV.close();else toast('ブラウザ版では、このタブを閉じてください')}
/* 戻る：札 → 板を下げる → 選ぶのをやめる → 探すのをやめる → 閉じる */
function back(){if(CX.dlgClose())return true;if(SH.open&&SH.det==='full'){SH.snap('half');return true}if(SEL){stBack();return true}if(QY){QY='';redraw();return true}if(SH.open&&SH.det==='half'){SH.snap('peek');return true}if(!SH.open){app.classList.remove('shx');SH.snap('peek');return true}
 if(draft()&&PEND.size){CX.dlg('試し書きを適用しますか？',PEND.size+' 件の変更が、まだホームに入っていません。',[['適用して閉じる','p',()=>closeStudio()],['捨てて閉じる','w',()=>{CX.sesRevert();PEND.clear();CX.sesEnd('studio');D=read();if(IS_APK&&NV.close)NV.close();else{pvDraft();redraw();tlUpd()}}],['戻る','q']]);return true}closeStudio();return true}
/* ── 控え（ファイル・戻す） ── */
const bk2put=l=>{try{localStorage.setItem('ob:bk2',JSON.stringify(l));return true}catch(_){toast('保存する場所が足りません');return false}};
function bkAdd(name,s){const l=CX.bk2();l.unshift({n:name||('控え '+(l.length+1)),at:Date.now(),s:JSON.stringify(s||read())});return bk2put(l.slice(0,5))}
const stripW=s=>{s.pages=s.pages.map(p=>p.map(x=>x&&(x.t==='w'||x.t==='s'&&String(x.of).startsWith('w:'))?null:x));return s};
function restoreObj(o,label){if(!o||!Array.isArray(o.pages)||!Array.isArray(o.dock)){toast('ORBIT の控えとして読めませんでした。いまのホームはそのままです');return false}commit();CX.sesEnd('studio');bkAdd('戻す前のホーム');if(!write(stripW(clone(o))))return false;D=read();PEND.clear();pvDraft();hueSync();redraw();tlUpd();toast((label||'控え')+'に戻しました。ホームに戻ると変わっています');return true}
function exportFile(){commit();const txt=JSON.stringify({orbit:'base',v:9,at:Date.now(),s:read()}),nm='ORBIT_'+new Date().toISOString().slice(0,10)+'.json';if(IS_APK)NV.saveText(nm,txt);else{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([txt],{type:'application/json'}));a.download=nm;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);toast('書き出しました')}}
function importText(t){let o;try{o=JSON.parse(t)}catch(_){toast('読めないファイルでした');return}if(!o||o.orbit!=='base'){toast('ORBIT の書き出しファイルではありません');return}CX.dlg('このファイルに入れ替えますか？','いまのホームは、自動で控えを取ってから入れ替えます。',[['入れ替える','p',()=>restoreObj(o.s,'ファイル')],['やめる','q']])}
function importFile(){if(IS_APK){NV.openText();return}const i=document.createElement('input');i.type='file';i.accept='.json,application/json';i.onchange=()=>{const f=i.files[0];if(f)f.text().then(importText)};i.click()}
function stBackup(op,done){const[k,i]=op.split(':'),l=CX.bk2();
 if(k==='add'){commit();if(bkAdd())toast('控えを取りました');done()}
 else if(k==='go')CX.dlg('この控えに戻しますか？',l[+i].n+'。いまのホームは自動で控えを取ってから戻します。',[['戻す','p',()=>{try{restoreObj(JSON.parse(l[+i].s),l[+i].n)}catch(_){toast('この控えは読めませんでした')}done()}],['やめる','q']])
 else if(k==='dup'){l.splice(+i,0,Object.assign({},l[+i],{n:l[+i].n+' のコピー',at:Date.now()}));bk2put(l.slice(0,5));done()}
 else if(k==='nm')CX.dlg('控えの名前','',[['決める','p',v=>{if(v){l[+i].n=v;bk2put(l);done()}}],['やめる','q']],l[+i].n)
 else if(k==='del')CX.dlg('この控えを消しますか？',l[+i].n,[['消す','w',()=>{l.splice(+i,1);bk2put(l);done()}],['やめる','q']])
 else if(k==='day'){let x=null;try{x=(JSON.parse(localStorage.getItem('ob:bk'))||[])[+i]}catch(_){}if(!x)return;CX.dlg(x.d+' の配置に戻しますか？','見た目の設定はそのままで、配置だけが戻ります。',[['戻す','p',()=>{const L=read();L.pages=clone(x.p);L.dock=clone(x.k);if(x.c){L.cols=x.c;L.rows=x.r}if(x.ck!=null)L.clock=x.ck;restoreObj(L,x.d+' の配置');done()}],['やめる','q']])}
 else if(k==='out')exportFile();else if(k==='in')importFile()}
/* ── ホームから「この設定を Studio で」（ob:stgo＝対象 または 前の版の分類:項目） ── */
const OLDCAT={home:'layout',apppop:'pop',live:'widget',anim:'motion',theme:'wall',adv:'about',features:'feats',presets:'preset',history:'hist'};
function stGo(){let g=null;try{g=localStorage.getItem('ob:stgo');if(g)localStorage.removeItem('ob:stgo')}catch(_){}if(!g)return false;const[c,k]=g.split(':');let tid=CX.T[c]?c:OLDCAT[c];if(k&&CX.IT.has(k))tid=CX.tidOf(k)||tid;if(!tid||!CX.T[tid])return false;
 CX.dlgClose();QY='';SEL={tid};pvSel();SH.show(pageOf(),{det:'half'});app.classList.remove('shx');
 if(k)setTimeout(()=>{const n=SH.st.page&&SH.st.page.querySelector('[data-k="'+k+'"],[data-sw="'+k+'"],[data-rng="'+k+'"]');const r=n&&(n.closest('.cx-ctl,.cx-row')||n);if(r){r.scrollIntoView({block:'center'});r.classList.add('cx-hl')}},120);return true}
/* ── ネイティブ・ほかのタブから ── */
window.ORBIT_N={back,on(t,j){if(t==='resume'||t==='perm'){PST=NJ('state')||{};rebase();stGo()}else if(t==='saved'){let d=j;try{d=JSON.parse(j)}catch(_){}if(d&&d.ok)toast('書き出しました')}else if(t==='opened'){let d=j;try{d=JSON.parse(j)}catch(_){}if(d&&d.ok&&d.text)importText(d.text)}}};
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(!draft())commit();CX.sesEnd('studio');tlUpd()}else if(!IS_APK)rebase()});
addEventListener('pagehide',()=>{if(!draft())commit();CX.sesEnd('studio')});
addEventListener('storage',e=>{if(e.key==='ob:s')rebase();else if(e.key==='ob:stgo'&&e.newValue)stGo();else if(e.key==='ob:cx')redraw()});
addEventListener('resize',()=>stage());
/* ── はじめ ── */
hueSync();SH.show(atlasHtml(),{det:false});app.classList.add('shx');stage();
requestAnimationFrame(()=>{app.classList.remove('shx');SH.snap('peek');if(!stGo())stage()});tlUpd();setTimeout(loadPv,IS_APK?250:0);
/* 試験・計測から見る口（前の版の名前もできるだけ残す） */
window.STUDIO={get D(){return D},get PEND(){return PEND},get PVREADY(){return PVREADY},get SEL(){return SEL},val:k=>CX.v(k),nav:tid=>selTo({tid},{from:'atlas'}),back,commit,rebase,stGo,perfOf:CX.perfOf,PRESETS:CX.PRESETS,PERF:CX.PERF,FEATS:CX.FEATS,SH,stage,cmpOn,cmpOff,goHome,
 diff:()=>CX.sesDiff(),revert:()=>CX.sesRevert(),get ST(){return CX.CXS()}};
