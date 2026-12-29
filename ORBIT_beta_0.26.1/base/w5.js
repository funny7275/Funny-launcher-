/* ── 触れる・場面・切り替えの演出・図鑑・時計の字・世界の板 ── */
let CKTAP=[],TAPS=[];
function emptyTap(e){const x=e.clientX,y=e.clientY;if(PET.tap(x,y))return;const r=$('#clock b').getBoundingClientRect();
  if(S.clock&&CUR===0&&x>=r.left&&x<=r.right&&y>=r.top&&y<=r.bottom)return;
  const hit=FXE.tap(x,y);if(hit===true)return;
  if(!hit)PET.go(x,y-30)}
{const o0=ORBIT_N.on;ORBIT_N.on=function(t,j){if(t==='pause')PAUSED=true;if(t==='resume'){PAUSED=false;FXE.ecoCheck();FXE.sync()}return o0(t,j)}}
document.addEventListener('visibilitychange',()=>FXE.kick());{const d0=drawer;drawer=function(o,v){d0(o,v);if(!o)setTimeout(FXE.kick,300)}}
addEventListener('resize',()=>FXE.sync());setInterval(()=>{if(!document.hidden&&!PAUSED){FXE.ecoCheck();FXE.sync()}},10*60*1000);
if(!IS_APK&&navigator.getBattery)navigator.getBattery().then(b=>{FXE.batt={level:Math.round(b.level*100),charging:b.charging}}).catch(()=>{});
/* ぞろ目の時刻：時計がそっと光る */
function zoro(){if(S.ft&&(S.ft.secrets===0||!S.ft.play)){$('#clock b').classList.remove('zo');return}const d=NOWF(),s=d.getHours()+''+String(d.getMinutes()).padStart(2,'0'),z=/^(\d)\1+$/.test(s)||s==='1234'||s==='1212';$('#clock b').classList.toggle('zo',z&&!!S.motion);if(z&&S.clock&&!document.hidden&&!PAUSED)FXE.E.found('zorome')}
setInterval(zoro,20000);
/* 切り替えの演出：光／奥へ／粒／幕。速さと有無は選べる */
function trans(apply,style,fast){style=style||S.tr;const sp=clamp(100/S.trSpd,.4,2.4)*(fast?.6:1);if(style==='none'||!S.motion){apply();return}let o=$('#trans');if(!o){o=el('<div id="trans"></div>');$('#app').appendChild(o)}o.className=style;o.style.display='block';o.innerHTML='';
  const done=()=>{o.style.display='none';o.innerHTML=''},amb=$('#amb'),A=(n,k,opt)=>n.animate(k,Object.assign({fill:'both'},opt));
  if(style==='light'){A(o,[{opacity:0,transform:'scale(.15)'},{opacity:1,transform:'scale(2.6)'}],{duration:440*sp,easing:'cubic-bezier(.4,0,.6,1)'}).onfinish=()=>{apply();A(o,[{opacity:1,transform:'scale(2.6)'},{opacity:0,transform:'scale(3.2)'}],{duration:700*sp,easing:'cubic-bezier(.2,.6,.2,1)'}).onfinish=done}}
  else if(style==='depth'){const k1=[{opacity:1,filter:'blur(0px)'},{opacity:0,filter:'blur(8px)'}];A(amb,[{transform:'scale(1)'},{transform:'scale(.6)'}],{duration:420*sp,easing:'cubic-bezier(.5,0,.8,.4)'});[$('#pages'),$('#dock'),$('#dockbg'),$('#clock')].forEach(n=>A(n,k1,{duration:380*sp,easing:'ease-in'}));setTimeout(()=>{apply();A(amb,[{transform:'scale(1.5)',opacity:0},{transform:'scale(1)',opacity:1}],{duration:760*sp,easing:'cubic-bezier(.16,1,.3,1)'}).onfinish=function(){this.cancel()};[$('#pages'),$('#dock'),$('#dockbg'),$('#clock')].forEach(n=>A(n,[{opacity:0,filter:'blur(8px)'},{opacity:1,filter:'blur(0px)'}],{duration:620*sp,easing:'ease-out'}).onfinish=function(){this.cancel()});done()},430*sp)}
  else if(style==='curtain'){A(o,[{transform:'translateX(-104%)'},{transform:'translateX(0)'}],{duration:460*sp,easing:'cubic-bezier(.3,.9,.3,1)'}).onfinish=()=>{apply();setTimeout(()=>A(o,[{transform:'translateX(0)'},{transform:'translateX(104%)'}],{duration:560*sp,easing:'cubic-bezier(.6,0,.3,1)'}).onfinish=done,90)}}
  else{const c=el('<canvas></canvas>');o.appendChild(c);const d=Math.min(devicePixelRatio||1,2);c.width=W*d;c.height=H*d;c.style.cssText='width:100%;height:100%';const q=c.getContext('2d');q.scale(d,d);const P=Array.from({length:Math.round(clamp(S.trGrain||150,40,320))},()=>({x:Math.random()*W,y:Math.random()*H,a:Math.random()*TAU,r:1+Math.random()*2.2,d:60+Math.random()*Math.max(W,H)*.6}));let t0=0,ap=false;const D1=520*sp,D2=760*sp;
    (function f(ts){t0=t0||ts;const t=ts-t0;q.clearRect(0,0,W,H);if(t<D1){const k=t/D1,e2=k*k;q.fillStyle='rgba(6,8,16,'+(e2*.86)+')';q.fillRect(0,0,W,H);P.forEach(p=>{q.globalAlpha=.3+k*.7;q.fillStyle='hsl('+(S.trHue>=0?S.trHue:S.feel.hue)+' 90% 80%)';q.beginPath();q.arc(lerp(p.x,W/2,e2),lerp(p.y,H/2,e2),p.r,0,TAU);q.fill()})}else{if(!ap){ap=true;apply()}const k=Math.min(1,(t-D1)/D2),e2=1-Math.pow(1-k,3);q.fillStyle='rgba(6,8,16,'+((1-e2)*.86)+')';q.fillRect(0,0,W,H);P.forEach(p=>{q.globalAlpha=1-e2;q.fillStyle='hsl('+(S.trHue>=0?S.trHue:S.feel.hue)+' 90% 80%)';q.beginPath();q.arc(W/2+Math.cos(p.a)*p.d*e2,H/2+Math.sin(p.a)*p.d*e2,p.r*(1+e2),0,TAU);q.fill()});if(k>=1){done();return}}q.globalAlpha=1;requestAnimationFrame(f)})(performance.now())}}
/* 場面：配置＋見た目＋世界＋相棒＋時計の字をまるごと。切り替えは手動だけ */
const SCENE_KEYS=['cols','rows','isz','labels','badge','clock','ckSize','ckWt','ckPos','ckDate','ckFont','ckLs','ckCol','ish','lsz','dockBg','bg','bgHue','wall','world','amb','motion','spd','tod','rip','tilt','season','wx','wel','pet','petForm','petAuto','petHue','petSize','petSpd','petAct','petFace','petAcc','petZone','lamps','poster'];
const snap=()=>JSON.parse(JSON.stringify({look:Object.fromEntries(SCENE_KEYS.map(k=>[k,S[k]])),feel:S.feel,pages:S.pages,dock:S.dock}));
let UNDO=null,SCOPEN=-1,OPEN={},CKCAT=null;
function putLook(sc){Object.assign(S,JSON.parse(JSON.stringify(sc.look)));S.feel=Object.assign({},FEEL0,sc.feel);if(sc.pages){S.pages=JSON.parse(JSON.stringify(sc.pages));S.dock=JSON.parse(JSON.stringify(sc.dock))}geo();prune();save();applyFeel();FXE.sync();if(sc.pages)CUR=0;render(true);goPage(Math.min(CUR,S.pages.length-1))}
function sceneSave(name){S.scenes.push(Object.assign(snap(),{name,at:Date.now()}));S.scenes=S.scenes.slice(-12);save()}
function sceneApply(i,now){const sc=typeof i==='number'?S.scenes[i]:i;if(!sc)return;UNDO=snap();now?putLook(sc):trans(()=>{putLook(sc);if(PANEL)drawPanel()})}
const SAMPLES=[['夜の宇宙',{world:'night',amb:'rich',ckFont:'orbitron',ckWt:400,wx:'none'}],['深海探査',{world:'deep',amb:'std',ckFont:'quicksand',ckWt:300,wx:'none'}],['集中',{world:'plain',amb:'low',pet:0,ckFont:'jetbrains-mono',ckWt:400,wx:'none'}],['雨の日',{world:'garden',amb:'std',wx:'rain',ckFont:'cormorant-garamond',ckWt:400}],['朝の静かな部屋',{world:'plain',amb:'low',wx:'none',ckFont:'playfair-display',ckWt:400},{bg:2,bgHue:40},{mat:'paper',hue:28}],['司令室',{world:'base',amb:'std',ckFont:'dseg7',ckWt:400,wx:'none'}]];
function sampleApply(i){const[n,lk,bgx,fx]=SAMPLES[i],w=WD[lk.world],sc=snap();delete sc.pages;delete sc.dock;Object.assign(sc.look,w.look,lk,bgx||{});sc.feel=Object.assign({},w.feel,fx||{});sceneApply(sc)}
function pickWorld(k){const w=WD[k];UNDO=snap();trans(()=>{S.world=k;Object.assign(S,w.look);S.feel=Object.assign({},w.feel);changed('world');if(PANEL)drawPanel()},null,true)}
/* 時計の字 */
{const a0=applyFeel;applyFeel=function(){a0();const d=document.documentElement.style;d.setProperty('--ckf',"'ck-"+S.ckFont+"',var(--fn)");d.setProperty('--ckls',(S.ckLs/100)+'em');$('#clock b').style.color=S.ckCol==='a'?'hsl('+S.feel.hue+' 90% 76%)':''}}
const ckName=()=>(CKF.find(f=>f[0]===S.ckFont)||CKF[0])[1];
/* 板の中身 */
const SPECIAL={
 '@worlds':()=>'<div class="pi"><label>世界<i>背景・素材・動き・住人が一式で変わります</i></label><div class="wg">'+Object.entries(WD).map(([k,w])=>'<button data-world="'+k+'" class="'+(S.world===k?'on':'')+'" style="background:'+BGS[w.look.bg][1](w.look.bgHue)+'">'+w.n+'</button>').join('')+'</div></div>',
 '@scenes':()=>'<div class="pi"><label>場面<i>配置と見た目をまるごと保存</i></label>'+(S.scenes.length?S.scenes.map((s,i)=>'<div class="sc"><button class="nm" data-scopen="'+i+'">'+esc(s.name)+'</button><button class="go" data-scene="'+i+'">切り替え</button></div>'+(SCOPEN===i?'<div class="sc sub"><input data-scname="'+i+'" value="'+esc(s.name)+'" maxlength="16" aria-label="場面の名前"><button data-scover="'+i+'">いまの形で上書き</button><button data-scdel="'+i+'">消す</button></div>':'')).join(''):'<p class="note">いまのホーム（配置・見た目・世界・相棒・時計）に名前を付けて残せます。自動では切り替わりません。</p>')+'<div class="seg"><button data-scsave>いまのホームを保存</button>'+(UNDO?'<button data-undo>ひとつ前に戻す</button>':'')+'</div></div>',
 '@samples':()=>'<div class="pi"><label>見本<i>配置は変えず、雰囲気だけ試せます</i></label><div class="seg">'+SAMPLES.map((s,i)=>'<button data-sample="'+i+'">'+s[0]+'</button>').join('')+'</div></div>',
 '@sec':(id,t)=>'<button class="sec'+(OPEN[id]?' on':'')+'" data-sec="'+id+'" aria-expanded="'+!!OPEN[id]+'"><span>'+t+'</span><i></i></button>',
 '@note':(t)=>'<p class="note">'+t+'</p>',
 '@garden':()=>'<div class="pi"><div class="seg"><button data-gclear>植えた花を片づける（'+S.flowers.length+'）</button></div></div>',
 '@trtest':()=>'<div class="pi"><div class="seg"><button data-trtest>この演出を試す</button></div></div>',
 '@perf':()=>'<p class="note">いまの描画：1コマ '+FXE.cost.toFixed(1)+' ミリ秒／品質：'+(FXE.ql<1?'軽い':'きれい')+(FXE.eco?'／電池が少ないので止めています':'')+'。画面が見えない時とアプリ一覧を開いている間は、描くのを止めています。</p>',
 '@disc':()=>{const f=Object.keys(S.found).filter(k=>DISC[k]).sort((a,b)=>S.found[a]-S.found[b]);return f.length?'<div class="dl">'+f.map(k=>{const d=new Date(S.found[k]);return '<div><b>'+DISC[k][0]+'</b><span>'+DISC[k][1]+'</span><i>'+(d.getMonth()+1)+'/'+d.getDate()+'</i></div>'}).join('')+'</div><p class="note">見つけた物だけが並びます。数や残りは出しません。</p>':'<p class="note">まだ何もありません。世界のあちこちに、触れると起きる小さな事があります。見つけなくても困る事は何もありません。</p>'},
 '@ckfont':()=>{const cats=[...new Set(CKF.map(f=>f[2]))],cur=CKF.find(f=>f[0]===S.ckFont)||CKF[0];CKCAT=CKCAT||cur[2];const d=NOWF(),tm=d.getHours()+':'+String(d.getMinutes()).padStart(2,'0');return '<div class="pi"><label>字のかたち<i>'+esc(cur[1])+'（全'+CKF.length+'種）</i></label><div class="seg cat">'+cats.map(c=>'<button data-ckc="'+c+'" class="'+(CKCAT===c?'on':'')+'">'+c+'</button>').join('')+'</div><div class="fg">'+CKF.filter(f=>f[2]===CKCAT).map(f=>'<button data-ckf="'+f[0]+'" class="'+(f[0]===S.ckFont?'on':'')+'" aria-label="'+esc(f[1])+'"><b style="font-family:\'ck-'+f[0]+'\',var(--fn)">'+tm+'</b><span>'+esc(f[1])+'</span></button>').join('')+'</div></div>'}};
PN.clock[1].splice(1,0,['@ckfont']);PN.clock[1].push(['ckLs','字の間','rng',-8,24,1],['ckCol','色','seg',[['w','白'],['a','さし色']]],['@note','太さは、その字が持っている太さの中で一番近い物になります。']);
PN.feel[1].find(r=>r[0]==='feel.mat')[3].push(['liquid','液体'],['cloth','布']);
PN.world=['世界',null];Object.defineProperty(PN.world,1,{get(){const w=WD[S.world]||WD.plain,a=S.ft&&S.ft.play?[['@worlds'],['amb','動きの量','seg',[['off','なし'],['low','少し'],['std','ふつう'],['rich','多め']]],['pet','相棒を置く','sw'],['@scenes'],['@samples']]:[['@worlds'],['@scenes'],['@samples']];
  a.push(['@sec','els','「'+w.n+'」の中身を選ぶ']);if(OPEN.els){w.els.forEach(([k,l])=>a.push(['wel.'+k,l,'sw']));if(S.world==='garden')a.push(['@garden']);if(S.world==='base')a.push(['poster','壁の図の種類','seg',[['none','なし'],['star','星図'],['plan','設計図']]]);if(S.world==='base')a.push(['@note','ランプは、ホームで押すたびに色が変わります。'])}
  a.push(['@sec','light','光・季節・天気・速さ']);if(OPEN.light){a.push(['tod','時間で光が変わる','sw'],['season','季節','seg',[['auto','暦どおり'],['spring','春'],['summer','夏'],['autumn','秋'],['winter','冬']]]);if(w.wx!==false)a.push(['wx','天気（自分で選ぶ）','seg',[['none','なし'],['rain','雨'],['snow','雪'],['fog','霧']]]);a.push(['spd','動きの速さ','rng',30,200,5],['tilt','端末の傾きで奥行き','sw'],['@note','天気は実際の空模様ではありません（通信をしないため）。季節は「庭」で大きく変わります。'])}
  if(petOn()){a.push(['@sec','pet','相棒をくわしく']);if(OPEN.pet)a.push(['petAuto','世界ごとに姿を変える','sw'],['petForm','姿','seg',[['orb','ひかり'],['drop','しずく'],['star','ほし'],['kodama','こだま'],['mech','からくり'],['jelly','くらげ']]],['petFace','表情','seg',[['std','ふつう'],['smile','にっこり'],['sleepy','ねむそう'],['sharp','きりっ']]],['petAcc','身につける物','seg',[['none','なし'],['hat','帽子'],['ribbon','リボン'],['sprout','ふたば'],['scarf','えりまき']]],['petHue','色（−1 で さし色と同じ）','rng',-1,359,1],['petSize','大きさ','rng',60,170,5],['petSpd','動く速さ','rng',40,200,5],['petAct','動き回る多さ','rng',20,220,10],['petZone','居る場所','seg',[['all','どこでも'],['top','上の方'],['bot','下の方']]],['petHop','アプリを開く時に寄ってくる','sw'],['@note','相棒は世話を必要としません。放っておいても何も起きません。'])}
  a.push(['@sec','tr','切り替えの演出']);if(OPEN.tr)a.push(['tr','演出','seg',[['light','光'],['depth','奥へ'],['grain','粒'],['curtain','幕'],['none','なし']]],['trSpd','速さ','rng',50,200,10],['@trtest']);
  a.push(['@sec','perf','軽さ・電池']);if(OPEN.perf)a.push(['motion','動かす（切ると静止画）','sw'],['q','品質','seg',[['auto','おまかせ'],['hi','きれい'],['lo','軽い']]],['eco','電池が20%以下なら止める','sw'],['@perf']);
  a.push(['@sec','disc','見つけた物']);if(OPEN.disc)a.push(['@disc']);return a}});
$('#app').addEventListener('click',e=>{const q=s=>e.target.closest('#panel '+s);let b;
  if(b=q('[data-world]')){vib(8);pickWorld(b.dataset.world)}
  else if(b=q('[data-sec]')){vib(5);OPEN[b.dataset.sec]=!OPEN[b.dataset.sec];drawPanel();if(OPEN[b.dataset.sec]){const n=$('#panel [data-sec="'+b.dataset.sec+'"]'),pb=$('#panel .pb');pb.scrollTo({top:n.offsetTop-pb.offsetTop-6,behavior:'smooth'})}}
  else if(b=q('[data-scsave]')){vib(8);sceneSave((WD[S.world]||{n:'場面'}).n+' '+(S.scenes.length+1));drawPanel();toast('場面を保存しました')}
  else if(b=q('[data-scene]')){vib(10);sceneApply(+b.dataset.scene)}
  else if(b=q('[data-scopen]')){SCOPEN=SCOPEN===+b.dataset.scopen?-1:+b.dataset.scopen;drawPanel()}
  else if(b=q('[data-scover]')){const i=+b.dataset.scover;S.scenes[i]=Object.assign(snap(),{name:S.scenes[i].name,at:Date.now()});save();SCOPEN=-1;drawPanel();toast('上書きしました')}
  else if(b=q('[data-scdel]')){S.scenes.splice(+b.dataset.scdel,1);SCOPEN=-1;save();drawPanel()}
  else if(b=q('[data-undo]')){const u=UNDO;UNDO=null;trans(()=>{putLook(u);drawPanel()},null,true)}
  else if(b=q('[data-sample]')){vib(8);sampleApply(+b.dataset.sample)}
  else if(b=q('[data-gclear]')){S.flowers=[];save();drawPanel();FXE.kick()}
  else if(b=q('[data-trtest]'))trans(()=>{})
  else if(b=q('[data-ckc]')){CKCAT=b.dataset.ckc;drawPanel()}
  else if(b=q('[data-ckf]')){vib(6);S.ckFont=b.dataset.ckf;changed('ckFont');drawPanel()}});
$('#app').addEventListener('change',e=>{const t=e.target;if(t.dataset&&t.dataset.scname!=null){const v=t.value.trim();if(v){S.scenes[+t.dataset.scname].name=v;save()}}});
{const l0=launch;launch=function(a,from){if(petOn()&&S.petHop&&from){const r=from.getBoundingClientRect();PET.go(r.left+r.width/2,r.top-20);PET.hop()}return l0(a,from)}}
FXE.ecoCheck();FXE.sync();applyFeel();zoro();
window.FX={FXE,WD,PET,SKY,DISC,CKF,sceneSave,sceneApply,sampleApply,pickWorld,trans,emptyTap,zoro,setNow(f){NOWF=f||(()=>new Date());FXE.sync();zoro()},get UNDO(){return UNDO},AMB:{get kind(){return FXE.kind},get n(){return FXE.n},pet:PET.p}};
