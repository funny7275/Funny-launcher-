/* ── 0.22：ジェスチャーとドック（第3弾 その3）──
   ・ジェスチャーの感じ：長押しの時間・2回押す間隔・動き始めの遊び・横と判断する角度・ページをめくる距離と速さ・アプリ一覧／下へ払う距離
   ・「試す」画面：その場でやってみると、何と判断したか・何が起きるか・あと何が足りないかが出る
   ・ドック：高さ・下からの位置・横の余白・複数ページ（ドックの上で横に払う） */
const GSD={lp:380,lpE:480,dbl:320,slop:10,ang:45,pgD:22,pgV:45,upD:28,upV:12,dnD:60};
const GSP={soft:['敏感',{lp:300,lpE:400,dbl:380,slop:7,ang:45,pgD:15,pgV:30,upD:20,upV:8,dnD:40}],std:['ふつう',GSD],firm:['しっかり',{lp:500,lpE:650,dbl:280,slop:15,ang:40,pgD:30,pgV:60,upD:36,upV:16,dnD:90}]};
const GSL=[['lp','アイコンの長押し',200,800,20,'ms','長いほど、うっかりメニューが出にくい'],['lpE','空いた所の長押し（編集）',250,1000,25,'ms',''],['dbl','2回押す間隔',180,600,10,'ms','長いほど、ゆっくり2回押しても届く'],['slop','動き始めの遊び',4,30,1,'px','大きいほど、押しただけで動いたと判断されにくい'],['ang','横と判断する角度',25,65,1,'°','大きいほど、斜めに払ってもページがめくれる'],['pgD','ページをめくる距離',8,50,1,'%','画面の幅に対して'],['pgV','めくる速さ',15,100,1,'','小さいほど、短くさっと払うだけでめくれる'],['upD','アプリ一覧を開く距離',10,60,1,'%','上へ払う長さ（画面の高さに対して）'],['dnD','下へ払う距離',20,200,5,'px','']];
{const D0={gs:Object.assign({},GSD),dockH:86,dockB:18,dockM:10,dockPg:1};Object.keys(D0).forEach(k=>{DEFS[k]=JSON.parse(JSON.stringify(D0[k]));if(S[k]==null)S[k]=JSON.parse(JSON.stringify(D0[k]))});Object.keys(GSD).forEach(k=>{if(S.gs[k]==null)S.gs[k]=GSD[k]})}
const gsPre=()=>{const k=Object.keys(GSP).find(p=>Object.keys(GSD).every(q=>+S.gs[q]===+GSP[p][1][q]));return k||'own'};
/* ---------- ドックのページ ---------- */
const DKD=el('<div id="dkd"></div>');$('#home').appendChild(DKD);
function dkPages(){return Math.max(1,Math.min(3,S.dockPg||1))}
function dkDots(){const n=dkPages();DKD.style.display=n>1&&S.dockOn!==0?'':'none';DKD.style.top=(G.dockY+G.dockH-11)+'px';DKD.innerHTML=n>1?Array.from({length:n},(_,i)=>'<i'+(i===DOCKP?' class="on"':'')+'></i>').join(''):''}
function dkSet(p,anim){const n=dkPages();DOCKP=Math.max(0,Math.min(n-1,p));const d=$('#dock');d.style.transition=anim?'transform .38s cubic-bezier(.2,.9,.2,1)':'none';d.style.transform=DOCKP?'translate3d('+(-DOCKP*W)+'px,0,0)':'';dkDots()}
function dkMove(dx){const n=dkPages(),d=$('#dock');let v=-DOCKP*W+dx;const mn=-(n-1)*W;if(v>0)v*=.3;if(v<mn)v=mn+(v-mn)*.3;d.style.transition='none';d.style.transform='translate3d('+v+'px,0,0)'}
function dkEnd(dx,vx){const pd=W*gv('pgD',22)/100,pv=gv('pgV',45)/100;let to=DOCKP;if(dx<-pd||vx<-pv)to++;else if(dx>pd||vx>pv)to--;if(to!==DOCKP)vib(6);dkSet(to,true)}
{const r0=render;render=function(a,b){r0(a,b);if(DOCKP>=dkPages())DOCKP=dkPages()-1;if(!(P&&P.kind==='dk'))dkSet(DOCKP,false);else dkDots()}}
/* ---------- ジェスチャーを試す画面 ---------- */
let GT=null;
function gsOpen(){$('#gts')&&$('#gts').remove();const o=el('<div id="gts"><div class="gth"><b>ジェスチャーを試す</b><button data-gx="close" aria-label="閉じる">✕</button></div><div class="gtp"><p>この中で、払ったり・押したり・長押ししたりしてみてください</p><span class="gti ic">A</span><div class="gtt"></div></div><div class="gtr"><b>まだ何もしていません</b><small>やってみると、ホームで何が起きるかが出ます</small></div><div class="gtb"></div></div>');$('#app').appendChild(o);gsPanel();gsBind(o)}
function gsPanel(){const b=$('#gts .gtb');if(!b)return;const pre=gsPre();b.innerHTML='<div class="seg gtpre">'+Object.entries(GSP).map(([k,v])=>'<button data-gp="'+k+'"'+(pre===k?' class="on"':'')+'>'+v[0]+'</button>').join('')+'<button disabled'+(pre==='own'?' class="on"':'')+'>自分で</button></div>'+GSL.map(([k,l,mn,mx,st,u,d])=>'<label class="gtl"><span>'+l+' <b>'+S.gs[k]+u+'</b>'+(d?'<small>'+d+'</small>':'')+'</span><input type="range" data-gk="'+k+'" min="'+mn+'" max="'+mx+'" step="'+st+'" value="'+S.gs[k]+'"></label>').join('')+'<p class="gtn">変えるとすぐホームにも効きます。</p>'}
function gsBind(o){const pad=$('.gtp',o);let st=null,lastTap=null;const W0=()=>innerWidth,H0=()=>innerHeight;
  const show=(t,s,ok)=>{const r=$('.gtr',o);r.className='gtr '+(ok===false?'ng':ok?'ok':'');r.innerHTML='<b>'+t+'</b><small>'+s+'</small>';r.animate([{transform:'scale(.97)'},{transform:'none'}],{duration:180})};
  const trail=(x,y)=>{const r=pad.getBoundingClientRect(),i=document.createElement('i');i.style.left=(x-r.left)+'px';i.style.top=(y-r.top)+'px';$('.gtt',pad).appendChild(i);setTimeout(()=>i.remove(),600)};
  pad.addEventListener('pointerdown',e=>{pad.setPointerCapture(e.pointerId);const icon=!!e.target.closest('.gti');st={x:e.clientX,y:e.clientY,t:e.timeStamp,lx:e.clientX,ly:e.clientY,lt:e.timeStamp,vx:0,vy:0,kind:'',icon,long:0};$('.gtt',pad).innerHTML='';trail(e.clientX,e.clientY);
    st.lp=setTimeout(()=>{if(!st||st.kind)return;st.long=1;vib(14);show(icon?'アイコンの長押し':'空いた所の長押し',icon?'ホームでは：メニューが出て、そのまま動かすと運べる（'+gv('lp',380)+'ms）':'ホームでは：編集に入る（'+gv('lpE',480)+'ms）',true)},icon?gv('lp',380):gv('lpE',480))});
  pad.addEventListener('pointermove',e=>{if(!st)return;const dx=e.clientX-st.x,dy=e.clientY-st.y,dt=Math.max(1,e.timeStamp-st.lt);st.vx=(e.clientX-st.lx)/dt;st.vy=(e.clientY-st.ly)/dt;st.lx=e.clientX;st.ly=e.clientY;st.lt=e.timeStamp;trail(e.clientX,e.clientY);
    if(!st.kind&&!st.long&&Math.hypot(dx,dy)>=gv('slop',10)){clearTimeout(st.lp);st.kind=Math.abs(dy)<Math.abs(dx)*Math.tan(gv('ang',45)*Math.PI/180)?'x':dy<0?'up':'down'}});
  const up=e=>{if(!st)return;const s=st;st=null;clearTimeout(s.lp);const dx=e.clientX-s.x,dy=e.clientY-s.y,dist=Math.round(Math.hypot(dx,dy)),ms=Math.round(e.timeStamp-s.t),ang=Math.round(Math.atan2(Math.abs(dy),Math.abs(dx))*180/Math.PI),meas='距離 '+dist+'px・'+ms+'ms・角度 '+ang+'°';
    if(s.long){if(s.kind||dist>gv('slop',10))show(s.icon?'長押しして運ぶ':'長押し',meas,true);return}
    if(s.kind==='x'){const pd=W0()*gv('pgD',22)/100,pv=gv('pgV',45)/100,okk=Math.abs(dx)>pd||Math.abs(s.vx)>pv;show(okk?'横へ払う → ページをめくる（'+(dx<0?'次':'前')+'）':'横へ払う（めくるには足りない）',okk?meas+'・速さ '+Math.round(Math.abs(s.vx)*100):'あと '+Math.max(0,Math.round(pd-Math.abs(dx)))+'px 長く、か もっと速く（いま '+Math.round(Math.abs(s.vx)*100)+'・めくるのは '+gv('pgV',45)+' から）',okk);return}
    if(s.kind==='up'){const fr=-dy/(H0()*.6),need=gv('upD',28)/100,okk=fr>need||s.vy<-gv('upV',12)/10000;show(okk?'上へ払う → アプリ一覧':'上へ払う（開くには足りない）',okk?meas:'あと '+Math.max(0,Math.round((need-fr)*H0()*.6))+'px 長く、か もっと速く',okk);return}
    if(s.kind==='down'){const okk=dy>gv('dnD',60);show(okk?'下へ払う → '+(ACTS[S.down]||S.down):'下へ払う（足りない）',okk?meas:'あと '+Math.round(gv('dnD',60)-dy)+'px 長く',okk);return}
    if(e.type==='pointercancel')return;
    if(lastTap&&e.timeStamp-lastTap.t<gv('dbl',320)&&Math.hypot(e.clientX-lastTap.x,e.clientY-lastTap.y)<40&&!s.icon){show('2回押す → '+(ACTS[S.dtap]||'なし'),'間隔 '+Math.round(e.timeStamp-lastTap.t)+'ms（'+gv('dbl',320)+'ms まで）',true);lastTap=null;return}
    if(lastTap&&!s.icon&&e.timeStamp-lastTap.t<1000&&Math.hypot(e.clientX-lastTap.x,e.clientY-lastTap.y)<40){const gap=Math.round(e.timeStamp-lastTap.t);lastTap={t:e.timeStamp,x:e.clientX,y:e.clientY};show('押す','2回押すには少し遅い（間隔 '+gap+'ms・いまは '+gv('dbl',320)+'ms まで）',false);return}
    lastTap=s.icon?null:{t:e.timeStamp,x:e.clientX,y:e.clientY};show(s.icon?'アイコンを押す → 開く':'押す',meas+(s.icon?'':'・もう一度すぐ押すと「2回押す」'),true)};
  pad.addEventListener('pointerup',up);pad.addEventListener('pointercancel',up);
  o.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;vib(5);if(b.dataset.gx==='close'){o.remove();return}if(b.dataset.gp){S.gs=Object.assign({},GSP[b.dataset.gp][1]);save();gsPanel();toast(GSP[b.dataset.gp][0]+'にしました')}});
  o.addEventListener('input',e=>{const t=e.target;if(!t.dataset.gk)return;S.gs[t.dataset.gk]=+t.value;save();const L=GSL.find(x=>x[0]===t.dataset.gk);$('b',t.parentNode).textContent=t.value+L[5];o.querySelectorAll('[data-gp]').forEach(b=>b.classList.toggle('on',gsPre()===b.dataset.gp));o.querySelector('.gtpre [disabled]').classList.toggle('on',gsPre()==='own')})}
/* ---------- ホームの設定に足す ---------- */
{const s0=settings;settings=function(){s0();const b=$('#sbox');b.querySelectorAll('.u24').forEach(n=>n.remove());const tab=typeof STAB!=='undefined'?STAB:0,pre=gsPre();
  const g1=el('<div class="grp u24"><button class="row" data-u24="gt"><span>ジェスチャーの感じ<small>'+(pre==='own'?'自分で調整':GSP[pre][0])+'・長押しの時間・払う距離など。試しながら変えられます</small></span><span class="go">試す ›</span></button></div>');
  const seg=(k,o)=>'<div class="seg">'+o.map(([v,t])=>'<button data-u24k="'+k+'" data-v="'+v+'" class="'+(+S[k]===+v?'on':'')+'">'+t+'</button>').join('')+'</div>';
  const g2=el('<div class="grp u24"><div class="row"><span>ドックの高さ</span></div>'+seg('dockH',[[70,'低い'],[86,'ふつう'],[104,'高い']])+'<div class="row"><span>ドックの位置（下から）</span></div>'+seg('dockB',[[6,'下につける'],[18,'ふつう'],[40,'浮かせる'],[72,'もっと上']])+'<div class="row"><span>ドックの横の余白</span></div>'+seg('dockM',[[0,'なし'],[10,'ふつう'],[28,'広い']])+'<div class="row"><span>ドックのページ<small>2つ以上にすると、ドックの上で横に払って切り替え（1ページ '+(S.dockN||5)+' 個）</small></span></div>'+seg('dockPg',[[1,'1'],[2,'2'],[3,'3']])+'</div>');
  const ops=[...b.querySelectorAll('.grp')].find(x=>x.textContent.includes('下へ払う'));if(ops)ops.before(g1);else b.appendChild(g1);const dk=[...b.querySelectorAll('.grp.u4')].find(x=>x.textContent.includes('ドックに置ける数'));if(dk)dk.after(g2);else b.appendChild(g2);
  g1.style.display=tab===1?'':'none';g2.style.display=tab===0?'':'none'}}
$('#sbox').addEventListener('click',e=>{const b=e.target.closest('[data-u24],[data-u24k]');if(!b)return;e.stopPropagation();vib(6);if(b.dataset.u24==='gt'){closeSheet();gsOpen();return}const k=b.dataset.u24k,v=+b.dataset.v;
  if(k==='dockPg'&&S.dock.length>(S.dockN||5)*v){toast('いまドックに '+S.dock.length+' 個あるので、先に外してください');return}S[k]=v;save();geo();render(true);if(k==='dockPg'){dkSet(Math.min(DOCKP,v-1),true);if(v>1)toast('ドックの上で横に払うと、ドックのページが切り替わります')}settings()},true);
{const c0=runCmd;runCmd=function(){let c=null;try{c=localStorage.getItem('ob:cmd')}catch(_){}if(c==='gs:test'){try{localStorage.removeItem('ob:cmd')}catch(_){}setTimeout(gsOpen,300);return}return c0()}}
{const b0=ORBIT_N.back;ORBIT_N.back=function(){const g=$('#gts');if(g){g.remove();return true}return b0.call(ORBIT_N)}}
setTimeout(()=>{dkSet(0,false)},0);
Object.assign(window.FX,{gsOpen,gsPre,GSP,GSD,dkSet,dkPages,dkMove,dkEnd});Object.defineProperty(window.FX,'DOCKP',{get:()=>DOCKP,configurable:true});
