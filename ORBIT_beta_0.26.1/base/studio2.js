/* ═══ 0.28：Studio 2 ═══
   ・分け方：見た目／ホーム／アプリと検索／操作と通知／システム の5つ。はじめの画面は「よく変える物」の札・最近変えた・お気に入り・プリセット
   ・画面のつながり：押した行が広がって次の画面になる（戻る時は元の行へ縮む）。横に払うと指についてきて戻る。途中で離すと速さで決まる
   ・部品：つまみは前の状態から動く（描き直しても飛ばない）／少ない選択は「すべる印」／すべらせる間は数字が上に出る
   ・便利：ひとつ前に戻す（↶）／初期値に戻す（変えた項目だけに出る）／関連する設定／長い説明は ? で開く／ホームから「この設定」へ直接来られる（ob:stgo）
   ・状態の正本はこれまでと同じ（下書き D → 適用）。描き直しの仕組みも同じなので、ホームとの同期は変わらない */
const RMS=!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);
G.glass='M12 3.5c3.6 4.3 6 7.5 6 10.6a6 6 0 0 1-12 0C6 11 8.4 7.8 12 3.5zM9.2 14.6a2.9 2.9 0 0 0 2.6 2.6';
/* ── Liquid Glass の分類 ── */
Object.assign(DEFS,{lgOn:1,lgClear:50,lgLight:60,lgRefr:1,lgAdapt:1});
{const gi={id:'glass',n:'Liquid Glass',g:0,sum:()=>val('lgOn')?'透け '+val('lgClear')+'・光 '+val('lgLight')+(val('lgRefr')?'・屈折 '+['','弱','強'][val('lgRefr')]:''):'前の見た目',items:[
  {t:'x',x:'glasspv',l:'ガラスの見本',kw:'見本 プレビュー'},
  {k:'lgOn',t:'sw',l:'Liquid Glass',d:'ドック・フォルダ・メニュー・検索欄・板を、光を通すガラスにします。切ると 0.27 までの見た目に戻ります',kw:'ガラス 透明 素材 デザイン liquid glass'},
  {k:'lgClear',t:'rng',l:'透け具合',min:0,max:100,step:5,d:'大きいほど背景が透けます。字の板は、読みやすさのために透けすぎないようにしています',kw:'透明度 濃さ ガラス'},
  {k:'lgLight',t:'rng',l:'光',min:0,max:100,step:5,d:'縁のハイライトと面のつや。触った所につやが寄ります',kw:'反射 ハイライト つや'},
  {k:'lgAdapt',t:'sw',l:'壁紙に合わせる',d:'明るい壁紙では、ガラスを少し濃く・光を控えめにして、ドックを暗い色にします。色味はさし色に合わせます',kw:'自動 明るさ 視認性'},
  {k:'lgRefr',t:'seg',l:'屈折',o:[[0,'なし'],[1,'弱'],[2,'強']],d:'縁で背景が少し曲がります。「板のぼかし」が入っている時だけ効きます（重くなるため）',kw:'屈折 レンズ 歪み'},
  {k:'blurFx',t:'sw',l:'背景のぼかし',d:'ガラスの後ろをぼかします。きれいですが重くなります（パフォーマンスと同じ設定）',kw:'ぼかし blur'},
  {t:'note',h:'ガラスは「素材」が<b>ガラス</b>の時のドック・フォルダ・メニューに効きます。金属・陶器などを選ぶと、その素材が優先されます。下から出る板と知らせは、素材に関係なくガラスになります。'}]};
 CATS.splice(CATS.findIndex(c=>c.id==='theme')+1,0,gi);
 gi.items.forEach((it,i)=>{if(it.t==='note')return;IDX.push({c:gi,i,l:it.l,s:(it.l+' '+(it.d||'')+' '+(it.kw||'')+' '+gi.n).toLowerCase()});if(it.k&&!ITK.has(it.k))ITK.set(it.k,{c:gi,i,it})})}
{const g=FEATS.find(x=>x[0]==='見た目');if(g&&!g[1].some(x=>x[0]==='lgOn'))g[1].unshift(['lgOn','Liquid Glass'])}
X.glasspv=()=>'<div class="grp" style="padding:12px"><div class="gpv" id="gpv">'+gpvInner()+'</div><p class="note" style="margin:10px 2px 0">いまの下書きで描いています。ホームでは壁紙に合わせて変わります</p></div>';
function gpvInner(){const on=val('lgOn'),c=val('lgClear')/100,L=.35+val('lgLight')/100*1.25,blur=!!val('blurFx'),a2=(blur?.30+.32*(1-c):.62+.24*(1-c)),a1=(blur?.10:.16)+.14*(1-c);
  const rim='inset 0 1px 0 rgba(255,255,255,'+(.42*L).toFixed(2)+'),inset 0 0 0 .5px rgba(255,255,255,'+(.14+.06*L).toFixed(2)+')',sheen='radial-gradient(130% 90% at 28% -10%,rgba(255,255,255,'+(.16*L).toFixed(2)+'),rgba(255,255,255,0) 58%)',bf=blur?'-webkit-backdrop-filter:blur('+Math.round(12+(1-c)*16)+'px) saturate(1.8);backdrop-filter:blur('+Math.round(12+(1-c)*16)+'px) saturate(1.8);':'';
  const dock=on?'background:'+sheen+',rgba(255,255,255,'+(a1+.04).toFixed(2)+');box-shadow:'+rim+',0 10px 30px -12px rgba(0,0,0,.5);'+bf:'background:rgba(255,255,255,.14)',menu=on?'background:'+sheen+',rgba(22,24,31,'+a2.toFixed(2)+');box-shadow:'+rim+',0 12px 30px -12px rgba(0,0,0,.55);'+bf:'background:rgba(40,43,50,.9)';
  return '<i style="left:-20px;top:-30px;width:150px;height:150px;background:radial-gradient(circle,hsla('+val('feel.hue')+',80%,65%,.9),transparent 70%)"></i><i style="right:-30px;top:20px;width:170px;height:170px;background:radial-gradient(circle,rgba(255,170,120,.75),transparent 70%)"></i>'+
   '<div class="gm" style="'+menu+'">ポップアップと操作…</div><div class="gd" style="'+dock+'">'+['#f7a1c4','#9be7c4','#b9a4f7','#e8ef9a'].map(c=>'<span style="background:linear-gradient(160deg,'+c+',rgba(0,0,0,.15))"></span>').join('')+'</div>'}
/* ── 分け方 ── */
const NGRP=[['見た目',['theme','glass','icon','anim']],['ホーム',['home','layout','folder','widget']],['アプリと検索',['drawer','search','apppop','live']],['操作と通知',['gesture','haptic','notif','auto']],['システム',['system','privacy','perf','backup','adv']]];
const REL={home:['icon','widget','gesture'],icon:['home','theme','glass'],theme:['glass','anim','icon'],glass:['theme','perf','anim'],anim:['haptic','perf','glass'],folder:['drawer','apppop','home'],drawer:['search','folder'],search:['drawer','privacy'],gesture:['haptic','auto','anim'],widget:['live','home'],live:['widget','apppop'],apppop:['live','gesture'],haptic:['anim','gesture'],notif:['privacy','system'],auto:['gesture','backup'],perf:['glass','anim'],backup:['adv','hist'],system:['privacy','notif'],privacy:['system','notif'],layout:['home','widget'],adv:['backup','perf']};
const PGN={top:'',features:'すべての機能',fonts:'時計の字',presets:'プリセット',hist:'変更の履歴'};
const nameOf=p=>{const c=catOf(p);return c?c.n:PGN[p]||''};
/* 下書きで変わっている分類 */
function chgCats(){const s=new Set();diff(BASE,D).forEach(k=>{const x=ITK.get(k);if(x)s.add(x.c.id);else if(/^feel\./.test(k)||k==='world'||k==='ckFont')s.add('theme');else if(/^ft\./.test(k))s.add('features')});return s}
/* ── はじめの画面 ── */
topPage=function(){const srch='<div class="srch">'+svg(G.search)+'<input id="q" type="search" placeholder="設定を探す（例：時計の字、ガラス、ドック）" value="'+esc(QRY)+'" autocomplete="off" aria-label="設定を探す"></div>',lt='<div class="lt"><h1><b>ORBIT</b>Studio</h1></div>';
 if(QRY.trim())return lt+srch+'<div id="sres">'+results()+'</div>';
 const cur=perfOf(),[on,n]=sumFeat(),ch=chgCats(),mine=D.presets||[];
 const tile=(nv,ic,lab,v,cls,st)=>'<button data-nav="'+nv+'" class="'+(cls||'')+'"><small>'+svg(ic)+lab+'</small><b'+(st?' style="'+st+'"':'')+'>'+esc(v)+'</b></button>';
 let h=lt+srch+'<div class="qk">'+tile('glass',G.glass,'Liquid Glass',val('lgOn')?'透け '+val('lgClear')+'・光 '+val('lgLight'):'切っています',val('lgOn')?'q-on':'')+tile('theme',G.theme,'世界',wname(val('world')))+tile('fonts',G.home,'時計の字',ckName(),'',"font-family:'ck-"+esc(val('ckFont'))+"',var(--fn);font-size:19px")+tile('perf',G.perf,'動きと軽さ',(PERF[cur]||['カスタム'])[0])+'</div>';
 const fav=ST.fav.map(itemByFid).filter(Boolean),rec=ST.rec.map(r=>ITK.get(r.k)).filter(Boolean).filter((x,i,a)=>a.indexOf(x)===i).slice(0,8);
 if(rec.length)h+='<h2>最近変えた</h2><div class="chips">'+rec.map(({c,i,it})=>'<button data-goto="'+c.id+':'+i+'">'+esc(it.l)+'<i>'+esc(showV(it.k,val(it.k)))+'</i></button>').join('')+'</div>';
 h+='<h2>お気に入り <small>設定を長押しすると入ります</small></h2>'+(fav.length?packIt(fav):'<p class="note" style="margin-top:0">よく変える設定を長押しすると、ここにまとまります</p>');
 NGRP.forEach(([g,ids])=>{h+='<h2>'+g+'</h2><div class="grp">'+ids.map(catOf).filter(Boolean).map(c=>'<button class="row" data-nav="'+c.id+'"><span class="gl">'+svg(G[c.id]||G.adv)+'</span>'+(ch.has(c.id)?'<i class="chg" aria-label="変更あり"></i>':'')+'<span class="tx"><b>'+c.n+'</b><small>'+esc(c.sum())+'</small></span><span class="go"></span></button>').join('')+'</div>'});
 h+='<h2>プリセット <button class="cmpb" data-cmp>比べる</button> <small>見た目と動きだけ。配置は変えません</small></h2><div class="ps">'+PRESETS.map(([k,nn,v])=>'<button class="pt'+(presetOn(v)?' on':'')+'" data-pre="'+k+'">'+pSwatch(v)+'<span>'+nn+'</span></button>').join('')+mine.map((m,i)=>'<button class="pt'+(presetOn(m.v)?' on':'')+'" data-mine="'+i+'">'+pSwatch(m.v)+'<span>'+esc(m.name)+'</span><small>自作</small></button>').join('')+'<button class="pt add" data-pre="+"><div class="sv">＋</div><span>いまの設定を保存</span></button></div>';
 h+='<h2>動きと軽さ</h2><div class="pm">'+Object.entries(PERF).map(([k,[nn,ic]])=>'<button data-perf="'+k+'" class="'+(cur===k?'on':'')+'">'+svg(ic)+nn+'</button>').join('')+'</div>'+(cur==='custom'?'<p class="pmx">いまはカスタムです（パフォーマンスで1つずつ選んだ状態）</p>':'');
 h+='<h2>まとめて見る</h2><div class="grp"><button class="row" data-nav="features"><span class="gl">'+svg(G.feat)+'</span>'+(ch.has('features')?'<i class="chg"></i>':'')+'<span class="tx"><b>すべての機能</b><small>'+on+' / '+n+' が ON。切っても、配置やデータは消えません</small></span><span class="go"></span></button><button class="row" data-nav="hist"><span class="gl">'+svg('M12 7v5l3 2M4.5 12a7.5 7.5 0 1 0 2.2-5.3L4 9.5M4 5v4.5h4.5')+'</span><span class="tx"><b>変更の履歴</b><small>'+(ST.hist.length?'最後の適用 '+tm(ST.hist[0].at)+'・'+ST.hist.length+' 回分。前の状態に戻せます':'「適用」するたびに、何を変えたかが残ります')+'</small></span><span class="go"></span></button></div>';
 return h+'<p class="foot">変えた物は下書きです。「適用」でホームに入ります<br>'+(IS_APK?(PST.home==='orbit'?'ORBIT は標準のホームです':'ORBIT はまだ標準のホームではありません'):'ブラウザ版（アプリと通知は見本）')+'</p>'};
/* ── 描いた後の仕上げ（大きな題名・関連・すべる印・説明・初期値） ── */
const XO=new Set();
function decorate(){const p=NAV[NAV.length-1],pg=$('#pg'),c=catOf(p);
 if(p!=='top'&&!$('.lt',pg)){const s=c?c.sum():'';pg.insertAdjacentHTML('afterbegin','<div class="lt"><h1>'+esc(nameOf(p))+'</h1>'+(s?'<p>'+esc(s)+'</p>':'')+'</div>')}
 if(c&&REL[c.id])pg.insertAdjacentHTML('beforeend','<h2>関連する設定</h2><div class="rel">'+REL[c.id].map(id=>catOf(id)||PGN[id]?'<button data-nav="'+id+'">'+esc(nameOf(id))+'</button>':'').join('')+'</div>');
 $$('.seg[role=radiogroup]',pg).forEach(sg=>{const bs=$$('button',sg);if(bs.length>4||bs.length<2||bs.some(b=>b.textContent.length>7)||bs.reduce((a,b)=>a+b.textContent.length,0)>18)return;sg.classList.add('sg');sg.insertAdjacentHTML('afterbegin','<i class="ind"></i>');segInd(sg)});
 $$('[id^="i"]',pg).forEach(n=>{const id=n.id.slice(1),j=id.lastIndexOf('-'),cc=catOf(id.slice(0,j)),it=cc&&cc.items[+id.slice(j+1)];if(!it)return;
  const sm=$('.tx small,.lb small',n);if(sm&&sm.textContent.length>44){sm.classList.add('xd');const b=$('.tx b,.lb b',n);if(b&&!$('.hx',b))b.insertAdjacentHTML('beforeend','<span class="hx" data-hx="'+n.id+'" role="button" aria-label="説明を開く">?</span>');n.classList.toggle('xo',XO.has(n.id))}
  if(it.k&&/^(sw|seg|rng)$/.test(it.t)){const d=defOf(it.k);if(d!==undefined&&JSON.stringify(val(it.k))!==JSON.stringify(d)){const b=$('.tx b,.lb b',n);if(b)b.insertAdjacentHTML('beforeend','<span class="rst" data-rst="'+esc(it.k)+'" role="button">初期値に</span>')}}
  if(it.t==='rng'){const r=$('input[type=range]',n);if(r){n.insertAdjacentHTML('beforeend','<span class="bub"></span>');bubSet(r)}}})}
function segInd(sg,from){const ind=$('.ind',sg),on=$('button.on',sg);if(!ind)return;if(!on){ind.style.width='0';return}const t='translateX('+on.offsetLeft+'px)';if(from){ind.style.transition='none';ind.style.transform=from.t;ind.style.width=from.w;ind.offsetWidth;ind.style.transition=''}ind.style.transform=t;ind.style.width=on.offsetWidth+'px';sg.style.setProperty('--it',t)}
function bubSet(r){const blk=r.closest('.blk');if(!blk)return;const mn=+r.min,mx=+r.max,p=(+r.value-mn)/((mx-mn)||1);blk.style.setProperty('--pp',p.toFixed(4));const o=$('output',blk),b=$('.bub',blk);if(b&&o)b.textContent=o.textContent}
/* 描き直しの前後で、つまみ・すべる印を前の状態から動かす */
function snapUI(){const m={};$$('#pg [id^="i"]').forEach(n=>{const s=$('.sw',n),i=$('.seg.sg .ind',n);m[n.id]={sw:s?s.classList.contains('on'):null,ind:i?{t:i.style.transform,w:i.style.width}:null}});return m}
function morphUI(m){$$('#pg [id^="i"]').forEach(n=>{const o=m[n.id];if(!o)return;const s=$('.sw',n);if(s&&o.sw!=null&&s.classList.contains('on')!==o.sw){const nw=!o.sw;s.style.transition='none';s.classList.toggle('on',o.sw);s.offsetWidth;s.style.transition='';s.classList.toggle('on',nw)}
  const sg=$('.seg.sg',n);if(sg&&o.ind&&o.ind.w)segInd(sg,o.ind)})}
{const d0=draw;draw=function(k){const m=k?snapUI():null;d0(k);decorate();if(m)morphUI(m);hdScr()}}
{const t0=title;title=function(){t0();const p=NAV[NAV.length-1];if(PGN[p]!=null&&p!=='top')$('#tt').textContent=PGN[p]}}
function hdScr(){$('#app').classList.toggle('scr',$('#pg').scrollTop>34)}
$('#pg').addEventListener('scroll',()=>hdScr(),{passive:true});
/* ── プレビュー：見た目が変わる画面だけに出し、下へ送ると奥へたたむ（中身はその下をくぐる） ── */
const PVCAT=new Set(['theme','glass','icon','anim','home','layout','folder','widget','drawer','notif','apppop','live','fonts','presets']);
{const s0=stage;stage=function(){s0();const p=NAV[NAV.length-1],a=$('#app');if(!PVCAT.has(p)&&!a.classList.contains('big'))a.classList.remove('pvon');stFold()}}
function stFold(){const a=$('#app'),st=$('#stage'),pg=$('#pg');if(!st)return;if(!a.classList.contains('pvon')||a.classList.contains('big')){st.style.transform='';st.style.opacity='';return}
 const H=parseFloat(getComputedStyle(a).getPropertyValue('--stH'))||300,y=pg.scrollTop,q=Math.max(0,Math.min(1,y/(H*.6)));st.style.transform='translateY('+(-y*.45).toFixed(1)+'px) scale('+(1-.18*q).toFixed(4)+')';st.style.opacity=(1-q).toFixed(3);st.style.pointerEvents=q>.6?'none':''}
$('#pg').addEventListener('scroll',stFold,{passive:true});
hdScr=function(){const a=$('#app'),H=a.classList.contains('pvon')?(parseFloat(getComputedStyle(a).getPropertyValue('--stH'))||0):0;a.classList.toggle('scr',$('#pg').scrollTop>34+H*.55)};
/* ── 画面のつながり ── */
function SPR(on,K,Z){K=K||430;const C=2*Math.sqrt(K)*(Z||.9);let x=0,v=0,t=0,raf=0,last=0,cb=null;
 const step=ts=>{const dt=last?Math.min(.034,(ts-last)/1000):1/60;last=ts;const f=-K*(x-t)-C*v;v+=f*dt;x+=v*dt;if(Math.abs(x-t)<.001&&Math.abs(v)<.02){x=t;v=0;raf=0;last=0;on(x);const c=cb;cb=null;c&&c();return}on(x);raf=requestAnimationFrame(step)};
 return{to(nt,c,vel){t=nt;if(vel!=null)v=vel;cb=c||null;if(RMS){x=t;v=0;on(x);if(raf){cancelAnimationFrame(raf);raf=0}const k=cb;cb=null;k&&k();return}if(!raf){last=0;raf=requestAnimationFrame(step)}},set(nx){x=nx;v=0;if(raf){cancelAnimationFrame(raf);raf=0;last=0}on(x)},stop(){if(raf){cancelAnimationFrame(raf);raf=0;last=0}const k=cb;cb=null;x=t;on(x);k&&k()},get x(){return x},get v(){return v},get busy(){return !!raf}}}
let FX=null;const SCR={};
const lerp=(a,b,p)=>a+(b-a)*p;
function ghostOf(html,sy,pt){const g=$('#ghost');g.innerHTML='<div style="transform:translateY('+(-sy)+'px);padding-top:'+(pt||2)+'px">'+html.replace(/ (id|data-[a-z-]+|for|aria-[a-z]+)="[^"]*"/g,'')+'</div>';g.style.cssText='';return g}
function fxClean(){const g=$('#ghost'),pg=$('#pg');g.innerHTML='';g.style.cssText='';pg.style.transform='';pg.style.clipPath='';pg.style.opacity='';pg.style.borderRadius='';pg.style.boxShadow='';pg.classList.remove('nv');FX=null}
function fxEnd(){if(FX&&FX.s){const s=FX.s;s.stop()}if(FX)fxClean()}
/* 開く：from（押した行）があれば、その行が広がる。無ければ右から入る */
function fxOpen(html,sy,from,pt){const g=ghostOf(html,sy,pt),pg=$('#pg'),wr=$('#pgw').getBoundingClientRect();g.style.zIndex=0;pg.classList.add('nv');
 let R=null;if(from){const r=from.getBoundingClientRect?from.getBoundingClientRect():from;if(r.height>0&&r.bottom>wr.top&&r.top<wr.bottom)R={t:r.top-wr.top,l:r.left-wr.left,b:wr.bottom-r.bottom,r:wr.right-r.right}}
 const W=wr.width;FX={dir:1};FX.s=SPR(p=>{const q=Math.max(0,Math.min(1,p));
   if(R){pg.style.clipPath='inset('+lerp(R.t,0,p).toFixed(1)+'px '+lerp(R.r,0,p).toFixed(1)+'px '+lerp(R.b,0,p).toFixed(1)+'px '+lerp(R.l,0,p).toFixed(1)+'px round '+lerp(20,0,q).toFixed(1)+'px)';pg.style.opacity=Math.min(1,.25+q*1.4).toFixed(3);pg.style.transform='translateY('+lerp(R.t*.06,0,p).toFixed(1)+'px)'}
   else{pg.style.transform='translateX('+((1-p)*W).toFixed(1)+'px)';pg.style.boxShadow='-20px 0 40px rgba(0,0,0,'+(.35*(1-q)).toFixed(3)+')'}
   g.style.transform=R?'scale('+lerp(1,.94,q).toFixed(4)+')':'translateX('+(-p*W*.28).toFixed(1)+'px)';g.style.setProperty('--gd',(q*.5).toFixed(3))},R?400:470,R?.86:.92);
 FX.s.set(0);FX.s.to(1,fxClean)}
/* 戻る：元の行へ縮む（行が見えていれば）。無ければ右へ出ていく */
function fxBack(html,sy,toEl,drag,pt){const g=ghostOf(html,sy,pt),pg=$('#pg'),wr=$('#pgw').getBoundingClientRect();g.style.zIndex=2;
 let R=null;if(!drag&&toEl){const r=toEl.getBoundingClientRect();if(r.height>0&&r.bottom>wr.top&&r.top<wr.bottom)R={t:r.top-wr.top,l:r.left-wr.left,b:wr.bottom-r.bottom,r:wr.right-r.right}}
 const W=wr.width;FX={dir:-1,drag:!!drag};FX.s=SPR(p=>{const q=Math.max(0,Math.min(1,p));
   if(R){g.style.clipPath='inset('+lerp(R.t,0,p).toFixed(1)+'px '+lerp(R.r,0,p).toFixed(1)+'px '+lerp(R.b,0,p).toFixed(1)+'px '+lerp(R.l,0,p).toFixed(1)+'px round '+lerp(20,0,q).toFixed(1)+'px)';g.style.opacity=Math.min(1,q*1.6).toFixed(3)}
   else{g.style.transform='translateX('+((1-p)*W).toFixed(1)+'px)';g.style.boxShadow='-20px 0 40px rgba(0,0,0,'+(.35*q).toFixed(3)+')';g.style.borderRadius=(Math.min(1,(1-p)*4)*22).toFixed(1)+'px'}
   pg.style.transform=R?'scale('+lerp(1,.94,q).toFixed(4)+')':'translateX('+(-p*W*.28).toFixed(1)+'px)';pg.style.setProperty('--gd','0');pg.style.filter=q>.01?'brightness('+lerp(1,.6,q).toFixed(3)+')':''},R?420:470,R?.9:.92);
 FX.s.set(1);if(!drag)FX.s.to(0,()=>{pg.style.filter='';fxClean()});return FX}
nav=function(to,o){fxEnd();o=o||{};const pg=$('#pg'),html=pg.innerHTML,sy=pg.scrollTop,cur=NAV[NAV.length-1],fr=o.from&&o.from.getBoundingClientRect?o.from.getBoundingClientRect():null,pt=parseFloat(getComputedStyle(pg).paddingTop);SCR[NAV.length-1+':'+cur]=sy;NAV.push(to);draw();pg.scrollTop=0;hdScr();if(o.instant)return;fxOpen(html,sy,fr,pt)};
back=function(o){o=o||{};if(closeDlg())return true;const a=$('#app');if(a.classList.contains('big')){a.classList.remove('big');stage();return true}
 if(NAV.length>1){fxEnd();const pg=$('#pg'),html=pg.innerHTML,sy=pg.scrollTop,pt=parseFloat(getComputedStyle(pg).paddingTop),from=NAV.pop();draw();const k=(NAV.length-1)+':'+NAV[NAV.length-1];pg.scrollTop=SCR[k]||0;hdScr();const el=$('#pg [data-nav="'+from+'"]');fxBack(html,sy,el,o.drag,pt);return true}
 if(QRY){QRY='';draw();return true}
 if(diff(BASE,D).length){ask('変更を適用しますか？',diff(BASE,D).length+'件の変更があります。',[['適用して閉じる','p',()=>{applyNow();closeStudio()}],['捨てて閉じる','w',()=>{D=clone(BASE);closeStudio()}],['戻る','q']]);return true}closeStudio();return true};
anim=function(){};
window.ORBIT_N.back=back;Object.assign(window.STUDIO,{nav:(t,o)=>nav(t,o),back:o=>back(o)});
/* 横に払って戻る（指についてくる） */
{let st=null;const NO='input,select,textarea,.ps,.fc,.chips,#stage';
 document.addEventListener('pointerdown',e=>{if(NAV.length<2||e.button>0||$('#dlg').classList.contains('on')||$('#app').classList.contains('big'))return;if(!e.target.closest('#pg')||e.target.closest(NO))return;st={x:e.clientX,y:e.clientY,t:e.timeStamp,on:false,id:e.pointerId,vx:0,lx:e.clientX,lt:e.timeStamp}},true);
 document.addEventListener('pointermove',e=>{if(!st||e.pointerId!==st.id)return;const dx=e.clientX-st.x,dy=e.clientY-st.y;
  if(!st.on){if(Math.abs(dy)>12&&Math.abs(dy)>Math.abs(dx)){st=null;return}if(dx>14&&dx>Math.abs(dy)*1.5){st.on=true;st.W=$('#pgw').getBoundingClientRect().width;back({drag:true});if(!FX||!FX.drag){st=null;return}try{e.target.releasePointerCapture&&e.target.releasePointerCapture(e.pointerId)}catch(_){}}else return}
  const dt=Math.max(1,e.timeStamp-st.lt);st.vx=.7*st.vx+.3*((e.clientX-st.lx)/dt);st.lx=e.clientX;st.lt=e.timeStamp;FX.s.set(Math.max(0,Math.min(1,1-(dx-14)/st.W)));e.preventDefault()},{capture:true,passive:false});
 const up=e=>{if(!st||e.pointerId!==st.id)return;const s=st;st=null;if(!s.on||!FX||!FX.drag)return;const f=FX,x=f.s.x,go=s.vx>.45||(x<.62&&s.vx>-.2);
  if(go){vib(6);f.s.to(0,()=>{$('#pg').style.filter='';fxClean()},-s.vx*1000/s.W)}else{const to=NAV.length;f.s.to(1,()=>{/* やめた：元の画面に戻す（見た目は同じまま入れ替え） */const pg=$('#pg'),gy=parseFloat(($('#ghost>div')||{style:{}}).style.transform.replace(/[^\d.-]/g,''))||0;pg.style.filter='';fxClean();NAV.push(f.to);draw();pg.scrollTop=-gy;hdScr()},-s.vx*1000/s.W)}};
 ['pointerup','pointercancel'].forEach(t=>document.addEventListener(t,up,true));
 document.addEventListener('click',e=>{if(FX&&FX.drag){e.stopPropagation();e.preventDefault()}},true)}
/* 戻る途中でやめた時に戻す先 */
{const b0=back;back=function(o){const cur=NAV[NAV.length-1],r=b0(o);if(FX&&FX.drag)FX.to=cur;return r};window.ORBIT_N.back=back;window.STUDIO.back=o=>back(o)}
/* 押した行から広げる・結果へ飛ぶ */
document.addEventListener('click',e=>{const t=e.target;let b;
 if(b=t.closest('[data-hx]')){e.stopPropagation();e.preventDefault();const id=b.dataset.hx,n=document.getElementById(id);if(XO.has(id))XO.delete(id);else XO.add(id);if(n)n.classList.toggle('xo',XO.has(id));vib(4);return}
 if(b=t.closest('[data-rst]')){e.stopPropagation();e.preventDefault();const k=b.dataset.rst;vib(8);setp(D,k,clone(defOf(k)));changed();return}
 if(b=t.closest('#pg [data-nav]')){e.stopPropagation();vib(5);nav(b.dataset.nav,{from:b.classList.contains('row')||b.parentNode.classList.contains('qk')?b:null});return}
 if(b=t.closest('#pg [data-goto]')){e.stopPropagation();const[cid,i]=b.dataset.goto.split(':'),it=catOf(cid).items[+i];if(it.adv)OPENADV[cid]=1;vib(5);fxEnd();const pg=$('#pg'),html=pg.innerHTML,sy=pg.scrollTop,pt=parseFloat(getComputedStyle(pg).paddingTop),fr=b.getBoundingClientRect();QRY='';NAV=['top',cid];draw();pg.scrollTop=0;fxOpen(html,sy,fr,pt);setTimeout(()=>{const n=$('#i'+cid+'-'+i);if(n){n.scrollIntoView({block:'center',behavior:RMS?'auto':'smooth'});(n.firstElementChild&&n.firstElementChild.classList.contains('grp')?n.firstElementChild:n).classList.add('hl')}},RMS?0:260);return}
 if(t.closest('#un')){e.stopPropagation();undo();return}},true);
/* 検索欄を空にしたら、はじめの画面に戻す（結果の欄だけが残らないように） */
document.addEventListener('input',e=>{const t=e.target;if(t.id!=='q'||t.value.trim())return;e.stopPropagation();QRY='';draw();const q=$('#q');if(q){q.focus()}},true);
/* ── ひとつ前に戻す ── */
let UNDO=[],PREVD=clone(D),UNSKIP=false;
{const c0=changed;changed=function(r){if(!UNSKIP&&diff(PREVD,D).length){UNDO.push(PREVD);if(UNDO.length>50)UNDO.shift()}PREVD=clone(D);c0(r);unBtn()}}
function unBtn(){const b=$('#un');if(b)b.disabled=!UNDO.length}
function undo(){if(!UNDO.length)return;vib(8);D=UNDO.pop();PREVD=clone(D);UNSKIP=true;try{changed()}finally{UNSKIP=false}unBtn()}
{const a0=applyNow;applyNow=function(){a0();UNDO=[];PREVD=clone(D);unBtn()}}
document.addEventListener('change',e=>{if(e.target.dataset&&e.target.dataset.rng)changed(false)});
/* ── 下の帯：数が変わると、数字が少し弾む ── */
{let n0=-1;const b0=bar;bar=function(){b0();const n=diff(BASE,D).length,b=$('#bn b');if(b&&n0>=0&&n!==n0&&n>0)b.animate([{transform:'translateY('+(n>n0?6:-6)+'px)',opacity:.2},{transform:'none',opacity:1}],{duration:RMS?0:320,easing:'cubic-bezier(.2,.9,.34,1.16)'});n0=n;unBtn()}}
/* ── すべらせる：数字の吹き出し・ガラスの見本はすぐ描き直す ── */
document.addEventListener('pointerdown',e=>{const r=e.target.closest&&e.target.closest('input[type=range]');if(!r)return;const b=r.closest('.blk');if(b){b.classList.add('drag');bubSet(r)}},true);
['pointerup','pointercancel'].forEach(t=>document.addEventListener(t,()=>{$$('.blk.drag').forEach(b=>setTimeout(()=>b.classList.remove('drag'),220))},true));
document.addEventListener('input',e=>{const r=e.target;if(!(r.dataset&&r.dataset.rng))return;bubSet(r);if(/^lg|^feel\.hue|blurFx/.test(r.dataset.rng)){const g=$('#gpv');if(g)g.innerHTML=gpvInner()}});
/* ── ホームから「この設定」へ（ob:stgo＝"分類" か "分類:設定の名前"） ── */
function stGo(){let g=null;try{g=localStorage.getItem('ob:stgo');if(g&&/^part:/.test(g))return false;if(g)localStorage.removeItem('ob:stgo')}catch(_){}if(!g)return false;const[cid,k]=g.split(':');if(!catOf(cid)&&PGN[cid]==null)return false;
 closeDlg();QRY='';fxEnd();NAV=['top'];nav(cid,{instant:true});const c=catOf(cid);if(c&&k){const i=c.items.findIndex(it=>it.k===k);if(i>=0){if(c.items[i].adv&&!OPENADV[cid]){OPENADV[cid]=1;draw(true)}setTimeout(()=>{const n=$('#i'+cid+'-'+i);if(n){n.scrollIntoView({block:'center'});(n.firstElementChild&&n.firstElementChild.classList.contains('grp')?n.firstElementChild:n).classList.add('hl')}},80)}}return true}
{const o0=window.ORBIT_N.on;window.ORBIT_N.on=function(t,j){o0.call(this,t,j);if(t==='resume')stGo()}}
addEventListener('storage',e=>{if(e.key==='ob:stgo'&&e.newValue)stGo()});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)stGo()});
/* ── 0.28 の新しい機能：この時間によく使うアプリ（初期は切）── */
KEYX.add('useH');FTDEF.sugg=FTDEF.sugg==null?0:FTDEF.sugg;
{const c=catOf('drawer'),i=c.items.findIndex(it=>it.k==='ft.recent');const it={k:'ft.sugg',t:'sw',l:'この時間によく使うアプリを上に',d:'平日と休日、3時間ごとに、よく開くアプリを覚えて「いま よく使う」に並べます。記録は端末の中だけ。2回以上開いたアプリが2つ以上ある時だけ出ます',kw:'おすすめ 予測 提案 時間帯 サジェスト'};c.items.splice(i+1,0,it);
 /* 後ろの項目の番号がずれるので、ITK と IDX を作り直す */
 ITK.clear();CATS.forEach(cc=>cc.items.forEach((x,j)=>{if(x.k&&x.t!=='note'&&!ITK.has(x.k))ITK.set(x.k,{c:cc,i:j,it:x})}));
 IDX.length=0;CATS.forEach(cc=>cc.items.forEach((x,j)=>{if(x.t==='note'||(x.apk&&!IS_APK))return;IDX.push({c:cc,i:j,l:x.l,s:(x.l+' '+(typeof x.d==='string'?x.d:'')+' '+(x.kw||'')+' '+cc.n).toLowerCase()})}));FEATS.forEach(([g,l])=>l.forEach(([p,n])=>IDX.push({p,l:n,s:(n+' '+g+' 機能').toLowerCase()})))}
{const g=FEATS.find(x=>x[1].some(y=>y[0]==='ft.recent'))||FEATS[0];if(!g[1].some(x=>x[0]==='ft.sugg'))g[1].push(['ft.sugg','この時間によく使うアプリ'])}
{const c0=RUN.clearUse;RUN.clearUse=()=>ask('使った記録を消しますか？','よく使う順・最近使った・この時間によく使うアプリが最初からになります。',[['消す','w',()=>commitNow(o=>{o.use={};o.useH={}})&&toast('消しました')],['やめる','q']])}
/* ── 前と後を比べる：プレビューを押している間だけ「適用前」を映す ── */
{let t=0,on=false,eat=false;const ph=$('#phone');
 const show=s=>{if(PVREADY)try{$('#pv').contentWindow.postMessage({t:'draft',s},'*')}catch(_){}};
 ph.addEventListener('pointerdown',e=>{if($('#app').classList.contains('big')&&false)return;clearTimeout(t);t=setTimeout(()=>{if(!diff(BASE,D).length)return;on=true;eat=true;vib(10);show(BASE);$('#app').classList.add('cmp');$('#stinfo').dataset.cmp='1'},260)});
 const up=()=>{clearTimeout(t);if(!on)return;on=false;show(D);$('#app').classList.remove('cmp');delete $('#stinfo').dataset.cmp};
 ['pointerup','pointercancel','pointerleave'].forEach(k=>ph.addEventListener(k,up));
 document.addEventListener('click',e=>{if(eat&&e.target.closest('#phone')){eat=false;e.stopPropagation();e.preventDefault()}},true)}
{const b0=bar;bar=function(){b0();const n=diff(BASE,D).length;if(n)$('#stinfo').insertAdjacentHTML('beforeend','<br><span class="cmph">押し続けると 適用前</span>')}}
Object.assign(window.STUDIO,{undo,get UNDO(){return UNDO},stGo,NGRP,get FX(){return FX}});
if(!stGo())draw();
