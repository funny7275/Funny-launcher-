/* ── 動きの軽さを測る（実機で数字を取るための道具。0.25.2 と 0.26 で同じ物を入れて比べる）──
   ホームの設定 →「このアプリ」→「動きの軽さを測る」。結果は端末の中に残るので、版を入れ替えても前の結果と並べて写せる */
let PMLT=[];try{new PerformanceObserver(l=>{for(const e of l.getEntries())PMLT.push([e.startTime,e.duration]);if(PMLT.length>600)PMLT.splice(0,300)}).observe({type:'longtask',buffered:true})}catch(_){}
let PMREADY=0;requestAnimationFrame(()=>{PMREADY=performance.now()});
const pmInfo=()=>{try{return (IS_APK&&NV&&NV.perfInfo?JSON.parse(NV.perfInfo()||'{}'):null)||{}}catch(_){return {}}};
const pmVer=()=>pmInfo().app||(typeof VERSION!=='undefined'?VERSION:'browser');
const pmLoad=k=>{try{return JSON.parse(localStorage.getItem(k)||'[]')}catch(_){return []}};
const pmSave=(k,L,n)=>{try{localStorage.setItem(k,JSON.stringify(L.slice(-n)))}catch(_){}};
/* 起動の記録（6秒後に1回だけ書く） */
setTimeout(()=>{if(PREVIEW)return;const n=performance.getEntriesByType('navigation')[0]||{},p=(performance.getEntriesByType('paint').find(x=>x.name==='first-contentful-paint')||{}).startTime||0,lt=PMLT.filter(x=>x[0]<6000);
  const b={at:Date.now(),v:pmVer(),fcp:Math.round(p),dcl:Math.round(n.domContentLoadedEventEnd||0),ready:Math.round(PMREADY),busy:Math.round(Math.max(PMREADY,...lt.map(x=>x[0]+x[1]))),longest:Math.round(Math.max(0,...lt.map(x=>x[1]))),pss:pmInfo().pssMB||null};
  const L=pmLoad('ob:pmboot');L.push(b);pmSave('ob:pmboot',L,12)},6000);
const pmPct=(a,q)=>{if(!a.length)return 0;const s=a.slice().sort((x,y)=>x-y);return s[Math.min(s.length-1,Math.floor(s.length*q))]};
const pmR=v=>Math.round(v*10)/10;
/* 待機：触らずに30秒 */
function pmIdle(sec,done){const i0=pmInfo(),c0=Object.assign({},PMC),t0=performance.now(),lt0=PMLT.length;let mut=0;const mo=new MutationObserver(m=>{mut+=m.length});mo.observe(document.documentElement,{subtree:true,childList:true,attributes:true,characterData:true});
  const cur=[];const smp=setTimeout(function f(){const x=pmInfo();if(x.curUA!=null)cur.push(Math.abs(x.curUA));if(performance.now()-t0<sec*1000-500)setTimeout(f,1000)},1000);
  setTimeout(()=>{mo.disconnect();const dt=(performance.now()-t0)/1000,i1=pmInfo(),c1=PMC,lt=PMLT.slice(lt0);
    done({kind:'idle',sec:Math.round(dt),rafPerSec:pmR((c1.raf-c0.raf)/dt),intervalPerMin:Math.round((c1.iv-c0.iv)*60/dt),timeoutPerMin:Math.round((c1.to-c0.to)*60/dt),domPerMin:Math.round(mut*60/dt),longtasks:lt.length,
      cpuMsPerSec:i1.cpuMs!=null&&i0.cpuMs!=null?pmR((i1.cpuMs-i0.cpuMs)/dt):null,mA:cur.length?Math.round(cur.reduce((s,x)=>s+x,0)/cur.length/1000):null,charging:!!i1.charging,pss:i1.pssMB||null,heapMB:performance.memory?pmR(performance.memory.usedJSHeapSize/1e6):null})},sec*1000)}
/* 指で動かす間のコマ：10秒 */
function pmFrames(sec,kind,done){const hz=pmInfo().hz||60,bud=1000/hz,F=[],t0=performance.now(),lt0=PMLT.length,c0=pmInfo();let l=t0;const f=t=>{F.push(t-l);l=t;if(t-t0<sec*1000)requestAnimationFrame(f);else{const g=F.slice(2),c1=pmInfo(),lt=PMLT.slice(lt0);
    done({kind,sec,hz,fps:pmR(1000/(g.reduce((s,x)=>s+x,0)/Math.max(1,g.length))),p95:pmR(pmPct(g,.95)),worst:Math.round(Math.max(0,...g)),drops:g.filter(x=>x>bud*1.5).length,frames:g.length,longtasks:lt.length,ltMs:Math.round(lt.reduce((s,x)=>s+x[1],0)),cpuMsPerSec:c1.cpuMs!=null&&c0.cpuMs!=null?pmR((c1.cpuMs-c0.cpuMs)/sec):null})}};requestAnimationFrame(f)}
/* 決まった操作を自動で（同じ順・同じ量で） */
function pmAuto(done){const hz=pmInfo().hz||60,bud=1000/hz,R={kind:'auto',hz,ops:{}},q=[];const two=()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))),wait=ms=>new Promise(r=>setTimeout(r,ms));
  const op=async(name,fn,hold)=>{const F=[];let run=true,l=performance.now();const f=t=>{if(!run)return;F.push(t-l);l=t;requestAnimationFrame(f)};requestAnimationFrame(f);const lt0=PMLT.length,t0=performance.now();try{fn()}catch(e){R.ops[name]={err:String(e).slice(0,60)};run=false;return}await two();const resp=performance.now()-t0;await wait(hold||700);run=false;const g=F.slice(1),lt=PMLT.slice(lt0);
    R.ops[name]={resp:Math.round(resp),drops:g.filter(x=>x>bud*1.5).length,worst:Math.round(Math.max(0,...g)),ltMs:Math.round(lt.reduce((s,x)=>s+x[1],0))}};
  const inp=v=>{const i=$('#q input');if(i){i.value=v;i.dispatchEvent(new Event('input',{bubbles:true}))}};
  (async()=>{await wait(300);
    if(S.pages.length>1){await op('ページ→',()=>goPage(1),600);await op('ページ←',()=>goPage(0),600)}
    await op('一覧を開く',()=>drawer(true),700);
    await op('検索「y」',()=>inp('y'),300);await op('検索「you」',()=>inp('you'),300);await op('検索「せってい」',()=>inp('せってい'),300);await op('検索を消す',()=>inp(''),500);
    const tb=$$('#dtab button');if(tb.length>1){await op('タブ切替',()=>tb[1].click(),500);await op('タブ戻す',()=>tb[0].click(),500)}
    await op('一覧を閉じる',()=>ORBIT_N.back(),700);
    let fo=null;S.pages.forEach(p=>p.forEach(x=>{if(!fo&&x&&x.t==='f'&&(x.apps||[]).length)fo=x}));if(fo){await op('フォルダを開く',()=>openFolder(fo),700);await op('フォルダを閉じる',()=>ORBIT_N.back(),500)}
    await op('ホームの設定を開く',()=>settings(),600);await op('設定を閉じる',()=>ORBIT_N.back(),500);
    await op('ホームを描き直す',()=>render(true),500);
    done(R)})()}
/* 画面 */
function pmText(){const I=pmInfo(),B=pmLoad('ob:pmboot'),T=pmLoad('ob:pmres');let s='ORBIT 動きの軽さ（実機）\n端末 '+(I.model||'?')+' / Android '+(I.android||'?')+' / '+(I.hz||'?')+'Hz / '+(I.w||'?')+'×'+(I.h||'?')+' / WebView '+(I.webview||'?')+'\n';
  s+='\n[起動] 版・最初の絵・操作できるまで・最長の止まり（ms）\n'+B.slice(-8).map(b=>b.v+'  '+b.fcp+' / '+b.busy+' / '+b.longest+(b.pss?'  mem '+b.pss+'MB':'')).join('\n')+'\n';
  T.forEach(r=>{s+='\n['+r.v+' '+new Date(r.at).toLocaleString()+'] '+r.kind+'\n';const o=Object.assign({},r);delete o.v;delete o.at;delete o.kind;if(o.ops){Object.entries(o.ops).forEach(([k,v])=>{s+='  '+k+' '+JSON.stringify(v)+'\n'});delete o.ops}s+='  '+JSON.stringify(o)+'\n'});return s}
function pmPanel(msg){let o=$('#pmp');if(o)o.remove();const T=pmLoad('ob:pmres');o=el('<div class="lsh" id="pmp"><div class="lsb"><h3>動きの軽さを測る</h3><p class="icn">'+(msg||'測る間は画面に触らないか、書いてある通りに動かしてください。結果は端末の中に残り、版を入れ替えても並べて写せます。')+'</p>'+
  '<div class="pmb"><button data-pm="idle">待機を測る（30秒触らない）</button><button data-pm="page">ページめくり（10秒）</button><button data-pm="drw">アプリ一覧のスクロール（10秒）</button><button data-pm="auto">決まった操作を自動で</button></div>'+
  '<pre class="pmt">'+esc(pmText())+'</pre><div class="pmf"><button data-pm="clr" class="dng">結果を消す</button><button data-pm="copy" class="pri">写す</button><button data-pm="close">閉じる</button></div></div></div>');$('#app').appendChild(o);
  o.addEventListener('click',e=>{const b=e.target.closest('[data-pm]');if(e.target===o){o.remove();return}if(!b)return;const k=b.dataset.pm,put=r=>{r.v=pmVer();r.at=Date.now();const L=pmLoad('ob:pmres');L.push(r);pmSave('ob:pmres',L,30);vib([10,60,10]);pmPanel('測りました。')};
    if(k==='close'){o.remove();return}if(k==='clr'){localStorage.removeItem('ob:pmres');localStorage.removeItem('ob:pmboot');pmPanel('消しました。');return}
    if(k==='copy'){const t=pmText();if(IS_APK&&NV.copy)NV.copy(t);else try{navigator.clipboard.writeText(t)}catch(_){}toast('写しました。そのまま貼り付けて送ってください');return}
    o.remove();closeSheet();
    if(k==='idle'){toast('30秒、画面に触らずに待ってください');setTimeout(()=>pmIdle(30,put),1500)}
    else if(k==='page'){if(S.pages.length<2){toast('ページが2枚以上ある時に測れます');return}toast('左右に何度もページをめくってください（10秒）');setTimeout(()=>pmFrames(10,'page',put),1200)}
    else if(k==='drw'){drawer(true);toast('上下に速く何度もスクロールしてください（10秒）');setTimeout(()=>pmFrames(10,'drawer',r=>{ORBIT_N.back();put(r)}),1200)}
    else if(k==='auto'){toast('自動で操作します。触らずに待ってください');pmAuto(put)}})}
{const s0=settings;settings=function(){s0();const b=$('#sbox');if(!b)return;b.querySelectorAll('.upm').forEach(n=>n.remove());const g=el('<div class="grp upm"><button class="row" data-upm="1"><span>動きの軽さを測る<small>起動・待機・ページめくり・一覧の速さを、この端末で測って写せます</small></span><span class="go">開く ›</span></button></div>');b.appendChild(g);g.style.display=(typeof STAB!=='undefined'?STAB:3)===3?'':'none';g.querySelector('button').onclick=()=>{closeSheet();pmPanel()}}}
