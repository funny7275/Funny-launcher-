'use strict';
/* ORBIT 10 0.2 ── 設定の値（C）・工房・動きの種類・ジェスチャー・「いま」の札。
   考え方：ふだんは4つの操作だけ。変えたい物を長押しすると、その物の工房が開く。工房は下半分、上にホームが小さく映り、触るたびにその場で変わる。 */
const C0={ck:{face:'thin',font:'jost',wt:200,size:100,pos:'l',h12:0,sec:0,date:1,bat:1,nt:1},
 ob:{form:'ring',rings:1,tilt:78,size:100,gap:100,spd:0,dir:1,line:'solid',cy:62,now:1},
 ic:{size:50,shape:'circle',names:'on',tint:'real',mark:'moon'},
 sky:{theme:'time',mode:'stars',stars:100,neb:100,glow:100,lens:100},
 ui:{mat:'glass',round:100,fz:100},
 mo:{lvl:'normal',spd:100,launch:'warp',depth:'dive',find:'fall',dust:1,trail:1,bob:1,gyro:0},
 ge:{dbl:'none',lpSun:'studio',lpEmpty:'studio',clock:'ckstudio'},
 nw:{nt:1,qs:1,media:1,sl:1,events:1,memo:1,timer:1},
 ga:{style:'grid',cols:4,sort:'kana'},hidden:[]};
const merge=(a,b)=>{const o=JSON.parse(JSON.stringify(a));if(b)Object.keys(b).forEach(k=>{if(o[k]&&typeof o[k]==='object'&&!Array.isArray(o[k])&&b[k]&&typeof b[k]==='object')o[k]=Object.assign(o[k],b[k]);else o[k]=b[k]});return o};
let C=merge(C0,S.c);const saveC=()=>{S.c=C;save()};
const getK=k=>k.split('.').reduce((o,x)=>o[x],C),setK=(k,v)=>{const p=k.split('.');C[p[0]][p[1]]=v};
const FONTS={jost:"'Jost','Futura',sans-serif",barlow:"'Barlow Condensed','Jost',sans-serif",outfit:"'Outfit','Jost',sans-serif",serif:"'Shippori Mincho','Hiragino Mincho ProN','Noto Serif JP',serif",mono:"ui-monospace,'SF Mono','Roboto Mono',monospace"};
const THEMES={deep:[0,[.05,.09,.30],[.70,.82,1.0],'#9CC0FF'],nebula:[0,[.26,.07,.30],[1.0,.66,.92],'#FF9EDC'],dusk:[0,[.34,.12,.12],[1.0,.62,.40],'#FF9E6B'],forest:[0,[.04,.20,.14],[.80,1.0,.78],'#A8F0B4'],ink:[0,[.10,.10,.10],[.95,.95,.92],'#F3F0E9'],gold:[0,[.22,.15,.05],[1.0,.86,.55],'#F2C56B']};
/* ───── 粒（1枚のキャンバス。意味のある所だけ：触れた所・回した跡・集まる時・飛び立つ時）───── */
const DUST=(()=>{const c=document.createElement('canvas');c.id='dust';$('#app').appendChild(c);const g=c.getContext('2d');let P=[];
  const size=()=>{const d=Math.min(devicePixelRatio||1,2);c.width=W*d;c.height=H*d;g.setTransform(d,0,0,d,0,0)};size();
  return{size,get n(){return P.length},add(x,y,n,o={}){if(C.mo.lvl==='off')return;n=Math.round(n*(C.mo.lvl==='rich'?1.6:C.mo.lvl==='calm'?.5:1));for(let i=0;i<n&&P.length<160;i++){const a=o.dir!=null?o.dir+(Math.random()-.5)*(o.spread||1):Math.random()*6.283,v=(o.sp||90)*(.3+Math.random());P.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,t:0,T:(o.life||.6)*(.6+Math.random()*.7),r:(o.r||1.4)*(.5+Math.random()),g:o.grav||0})}wake(900)},
   draw(dt){if(!P.length&&!this.dirty)return;g.clearRect(0,0,W,H);this.dirty=P.length>0;if(!P.length)return;g.globalCompositeOperation='lighter';g.fillStyle=getComputedStyle(document.documentElement).getPropertyValue('--ac')||'#fff';
    P=P.filter(p=>{p.t+=dt;if(p.t>p.T)return false;const k=p.t/p.T;p.vx*=1-2.4*dt;p.vy=p.vy*(1-2.4*dt)+p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;g.globalAlpha=(1-k)*(1-k);g.beginPath();g.arc(p.x,p.y,p.r*(1-k*.5),0,6.283);g.fill();return true});g.globalAlpha=1;wake(120)}}})();
/* ───── 軌道の形 ───── */
let ROTX=0;const COL=Sp(0,110,18);let COLP={x:0,y:0};const STU=Sp(0,150,23);
const ringR=()=>({1:[1],2:[1,.7],3:[1.06,.8,.56]}[C.ob.rings]||[1]).map((r,i)=>i?1-(1-r)*C.ob.gap/100:r);
plPos=function(p){const R=RX*U*C.ob.size/100,ty=C.ob.tilt/100,rot=ROT.v+ROTX;
  if(p.kind==='pin'){const n=S.pins.length;let a,r=R;
   if(C.ob.form==='arc'){a=rot+Math.PI*(n>1?p.i/(n-1):.5)}
   else if(C.ob.form==='spiral'){a=rot+p.i*.95;r=R*(.5+.62*p.i/Math.max(1,n-1))}
   else{const rr=ringR(),k=rr.length,ri=p.i%k,cnt=Math.ceil((n-ri)/k),j=Math.floor(p.i/k);a=rot*(ri%2?-1:1)+j*Math.PI*2/Math.max(1,cnt)+ri*.5;r=R*rr[ri]}
   return{x:Math.cos(a)*r,y:Math.sin(a)*r*ty,s:1+.12*Math.sin(a)*(1-ty+.22)*2,z:Math.sin(a)}}
  const a=[-152,-90,-28][p.i]*Math.PI/180,r=84*U*(C.ob.rings===3?.72:1);return{x:Math.cos(a)*r,y:Math.sin(a)*r*.72,s:1,z:-2}};
{const n0=nowApps;nowApps=function(){return C.ob.now?n0().filter(id=>!C.hidden.includes(id)):[]}}
layout=function(){W=innerWidth;H=innerHeight;U=Math.min(W/390,H/844);CX=W/2;CY=H*C.ob.cy/100;SKY.size();DUST.size();const R=RX*U*C.ob.size/100,ty=C.ob.tilt/100;
  $('#orbs').innerHTML=(C.ob.form==='ring'?ringR().map(r=>'<ellipse class="orb" rx="'+R*r+'" ry="'+R*r*ty+'"/>').join(''):C.ob.form==='arc'?'<ellipse class="orb" rx="'+R+'" ry="'+R*ty+'"/>':'')+(C.ob.now?'<ellipse class="orb in" rx="'+84*U*(C.ob.rings===3?.72:1)+'" ry="'+84*U*.72*(C.ob.rings===3?.72:1)+'"/>':'');
  $('#bat').style.cssText='left:'+(-50*U)+'px;top:'+(-50*U)+'px;width:'+100*U+'px;height:'+100*U+'px';wake()};
/* ───── 見た目を当てる ───── */
function apply(full){const a=$('#app'),ck=$('#clock');
  ck.className='f-'+C.ck.face+' p-'+C.ck.pos+(C.ck.sec?' sec':'');ck.style.setProperty('--cks',C.ck.size/100);ck.style.setProperty('--ckw',C.ck.wt);ck.style.setProperty('--ckf',FONTS[C.ck.font]||FONTS.jost);
  if(!$('.ana',ck)){$('.tm',ck).insertAdjacentHTML('afterend','<svg class="ana" viewBox="-50 -50 100 100"><circle r="48"/>'+Array.from({length:12},(_,i)=>'<line class="tk" x1="0" y1="-48" x2="0" y2="'+(i%3?-45:-41)+'" transform="rotate('+i*30+')"/>').join('')+'<line class="h" y2="-24"/><line class="m" y2="-38"/><line class="s" y2="-42"/></svg>');$('.dt',ck).insertAdjacentHTML('beforeend','<i id="sec"></i>')}
  $('.dt',ck).style.display=C.ck.date||C.ck.bat?'':'none';$('#dt').style.display=C.ck.date?'':'none';$('#bt').style.display=C.ck.bat?'':'none';
  a.style.setProperty('--isz',C.ic.size+'px');a.style.setProperty('--ish',{circle:'50%',squircle:'32%',square:'16%',hex:'50%',drop:'50%'}[C.ic.shape]);a.style.setProperty('--rd',C.ui.round/100);a.style.setProperty('--fz',C.ui.fz/100);
  a.className='sh-'+C.ic.shape+' tn-'+C.ic.tint+' nm-'+C.ic.names+' mk-'+C.ic.mark+' ln-'+C.ob.line+' mat-'+C.ui.mat+' gs-'+C.ga.style;
  $('#gal .ct').style.setProperty('--cols',C.ga.cols);pickSky();
  if(full!==false){layout();buildSys();buildGal();drawNt();tick()}wake(1500)}
pickSky=function(){const h=new Date().getHours();TINT=C.sky.theme==='time'?SKIES.filter(s=>s[0]<=h).pop():(THEMES[C.sky.theme]||SKIES[0]);const ac=S.ac||TINT[3];document.documentElement.style.setProperty('--ac',ac)};
/* ───── 時計 ───── */
tick=function(){const d=new Date();let h=d.getHours();const ap=h<12?'AM':'PM';if(C.ck.h12)h=h%12||12;$('#hh').textContent=C.ck.h12?String(h):String(h).padStart(2,'0');$('#mm').innerHTML=String(d.getMinutes()).padStart(2,'0')+(C.ck.h12?'<span class="ap">'+ap+'</span>':'');
  $('#dt').textContent=(d.getMonth()+1)+'月'+d.getDate()+'日 '+'日月火水木金土'[d.getDay()]+'曜日';pickSky();const an=$('#clock .ana');if(an){$('.h',an).setAttribute('transform','rotate('+((d.getHours()%12)*30+d.getMinutes()/2)+')');$('.m',an).setAttribute('transform','rotate('+(d.getMinutes()*6)+')');$('.s',an).setAttribute('transform','rotate('+(d.getSeconds()*6)+')');$('.s',an).style.display=C.ck.sec?'':'none'}
  let b=null;if(IS_APK)b=NJ('battery');const lv=b&&b.level!=null?b.level:null;$('#bt').textContent=lv!=null?lv+'%'+(b.charging?' ⚡':''):'';const c=2*Math.PI*44;$('#batv').style.strokeDasharray=(c*(lv==null?1:lv/100))+' '+c;$('#nt1').style.visibility=C.ck.nt?'':'hidden';tmrDraw();wake(200)};
setInterval(()=>{if(C.ck.sec&&C.ck.face==='analog'&&ACTIVE)tick()},1000);
/* ───── 毎フレーム（置き換え）───── */
let RIP=[0,0,0],GY=0,stillFlag=()=>C.mo.lvl==='off'||matchMedia('(prefers-reduced-motion: reduce)').matches;
frame=function(t){requestAnimationFrame(frame);if(!ACTIVE)return;const raw=Math.min(.033,(t-lastFrame)/1000||.016),drift=C.ob.spd>0&&MODE==='home'&&Z.t===0&&!DRAG&&C.mo.lvl!=='off';const idle=t>busyUntil&&!DRAG;if(idle&&t-lastFrame<(drift?33:66))return;lastFrame=t;
  const lv=C.mo.lvl,dt=raw*(lv==='off'?5:C.mo.spd/100*(lv==='calm'?.85:lv==='rich'?1.1:1));
  let mov=false;if(!DRAG||DRAG.kind!=='z')mov=stepSp(Z,dt)||mov;[WARP,SUNX,SUNY,FADE,COL,STU].forEach(s=>{mov=stepSp(s,dt)||mov});
  if(!DRAG||DRAG.kind!=='rot'){if(Math.abs(ROT.vel)>.0004){ROT.v+=ROT.vel*raw*60;ROT.vel*=Math.pow(.94,raw*60);mov=true;if(C.mo.trail&&Math.abs(ROT.vel)>.03&&PL[0]){const p=PL[Math.floor(Math.random()*S.pins.length)];if(p&&p.kind==='pin'){const r=p.e.getBoundingClientRect();DUST.add(r.left+r.width/2,r.top+r.height/2,1,{sp:20,life:.5,r:1.1})}}}}
  if(drift)ROT.v+=C.ob.dir*C.ob.spd*.0016*raw*60;if(RIP[2]>0){RIP[2]+=raw;if(RIP[2]>2.4)RIP[2]=0;mov=true}
  if(mov)wake(300);const z=Z.v,zo=Math.max(0,z),zi=Math.max(0,-z),st=STU.v,k=lerp(1,.56,st);
  ROTX=C.mo.depth==='spin'?z*1.7:0;
  const sc=lerp(1,.34,sm(0,1,zo))*lerp(1,2.7,zi*zi),sy=lerp(CY,H*.115,sm(0,1,zo))+zi*H*.10,sx=CX;
  const sys=$('#sys');sys.style.transform='translate3d('+sx+'px,'+sy+'px,0) '+(C.mo.depth==='tilt'?'perspective(640px) rotateX('+(zo*58-zi*40)+'deg) ':'')+'scale('+sc+')';sys.style.opacity=(1-sm(.25,.95,zi))*FADE.v;
  $('#space').style.transform=st>.001?'translate3d(0,'+st*10+'px,0) scale('+k+')':'';
  if(MODE!=='find'){SUNX.t=W/2+(sx-W/2)*k;SUNY.t=(zi>0?lerp(sy,H*.16,sm(0,1,zi)):sy)*k+st*10;if(DRAG&&DRAG.kind==='z'){SUNX.v=SUNX.t;SUNY.v=SUNY.t}}
  const c=COL.v,ca=c*c*3.2,cs=Math.cos(ca),sn=Math.sin(ca),tt=t*.001;
  PL.forEach((p,i)=>{const o=plPos(p);let x=o.x,y=o.y,s=o.s;if(p.kind==='now'){x*=1+zi*.6;y*=1+zi*.6}if(C.mo.bob&&lv!=='off'&&!idle)y+=Math.sin(tt*1.3+i*1.7)*1.6;
   if(c>.001){const dx=x-COLP.x,dy=y-COLP.y;x=COLP.x+(dx*cs-dy*sn)*(1-c);y=COLP.y+(dx*sn+dy*cs)*(1-c);s*=1-c*.85}
   p.e.style.transform='translate3d('+x+'px,'+y+'px,0) scale('+s+')';p.e.style.zIndex=o.z>0?3:1;if(C.ic.names==='front')p.e.classList.toggle('front',o.z>.2)});
  const ck=$('#clock');ck.style.opacity=(1-sm(.15,.7,zo))*FADE.v;ck.style.transform='translate3d(0,'+(-zo*60)+'px,0) scale('+(1-zi*.12)+')';
  $('#hint').style.opacity=(1-sm(0,.3,Math.abs(z)))*FADE.v*(1-st);
  const g=$('#gal'),go=sm(.35,.95,zo);g.style.opacity=go*FADE.v;if(!DRAG)g.style.pointerEvents=go>.6&&MODE==='home'?'auto':'none';g.style.transform='scale('+lerp(1.5,1,sm(0,1,zo))+')';
  const n=$('#now'),no=sm(.4,.95,zi);n.style.opacity=no;if(!DRAG)n.style.pointerEvents=no>.6&&MODE==='home'?'auto':'none';n.style.transform='translate3d(0,'+lerp(-40,0,sm(0,1,zi))+'px,0)';
  if(!DRAG)$('#space').style.pointerEvents=Math.abs(z)<.5&&MODE==='home'?'auto':'none';
  if(MODE==='find')stepFind(dt);DUST.draw(raw);
  SKY.draw({t:(t-T0)/1000,z,rot:ROT.v+GY,warp:WARP.v,glow:lerp(1,.5,zo)*lerp(1,1.25,zi)*C.sky.glow/100,sx:SUNX.v,sy:SUNY.v,tint:TINT[1],sun:TINT[2],den:C.sky.stars/100,neb:C.sky.neb/100,lens:C.sky.lens/100*(1+c*9),mode:{stars:0,aurora:1,rings:2}[C.sky.mode]||0,rip:RIP})};
addEventListener('deviceorientation',e=>{if(C.mo.gyro&&e.gamma!=null){GY=clamp(e.gamma,-40,40)*.02;wake(200)}});
/* ───── 起動の演出（4種）───── */
const FX={
 warp(a,x,y,d,R,go){WARP.t=1;d.style.background=IS_APK?'#0b0b0c':colOf(a);d.animate([{transform:'translate('+x+'px,'+y+'px) scale(.6)',opacity:.4},{transform:'translate('+x+'px,'+y+'px) scale('+R+')',opacity:1}],{duration:420*DUR(),easing:'cubic-bezier(.5,0,.2,1)',fill:'forwards'}).onfinish=go},
 hole(a,x,y,d,R,go){const kk=lerp(1,.56,STU.v);COLP={x:(x-SUNX.v)/kk,y:(y-SUNY.v)/kk};COL.t=1;d.style.background='#000';d.animate([{transform:'translate('+x+'px,'+y+'px) scale(.2)',opacity:1},{transform:'translate('+x+'px,'+y+'px) scale(.5)',opacity:1,offset:.55},{transform:'translate('+x+'px,'+y+'px) scale('+R+')',opacity:1}],{duration:760*DUR(),easing:'cubic-bezier(.6,0,.3,1)',fill:'forwards'}).onfinish=go},
 ripple(a,x,y,d,R,go){RIP=[x/W,1-y/H,.001];d.style.background=IS_APK?'#0b0b0c':colOf(a);d.animate([{transform:'translate('+x+'px,'+y+'px) scale('+R+')',opacity:0},{transform:'translate('+x+'px,'+y+'px) scale('+R+')',opacity:0,offset:.35},{transform:'translate('+x+'px,'+y+'px) scale('+R+')',opacity:1}],{duration:620*DUR(),fill:'forwards'}).onfinish=go},
 comet(a,x,y,d,R,go,from){const cl=from&&from.cloneNode(true);if(cl){cl.style.cssText='position:absolute;left:0;top:0;width:'+from.offsetWidth+'px;height:'+from.offsetHeight+'px;margin:0;z-index:50;pointer-events:none';$('#app').appendChild(cl);const w=from.offsetWidth/2;let n=0;const iv=setInterval(()=>{const r=cl.getBoundingClientRect();DUST.add(r.left+r.width/2,r.top+r.height/2,3,{sp:40,life:.7,grav:120});if(++n>24)clearInterval(iv)},16);
   cl.animate([{transform:'translate('+(x-w)+'px,'+(y-w)+'px) scale(1)'},{transform:'translate('+(x-w+(x<W/2?60:-60))+'px,'+(y-w-90)+'px) scale(1.25)',offset:.35},{transform:'translate('+(W/2-w)+'px,'+(-120)+'px) scale(.5)'}],{duration:560*DUR(),easing:'cubic-bezier(.5,0,.8,.4)',fill:'forwards'}).onfinish=()=>{clearInterval(iv);cl.remove()}}
  d.style.background=IS_APK?'#0b0b0c':colOf(a);d.animate([{transform:'translate('+W/2+'px,0px) scale('+R*1.2+')',opacity:0},{transform:'translate('+W/2+'px,0px) scale('+R*1.2+')',opacity:0,offset:.5},{transform:'translate('+W/2+'px,0px) scale('+R*1.2+')',opacity:1}],{duration:600*DUR(),fill:'forwards'}).onfinish=go}};
const DUR=()=>stillFlag()?.01:100/C.mo.spd;
launch=function(a,from,demo){if(!a)return;vib(8);const r=(from||$('#sun')).getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;if(!demo){S.use.push([Date.now(),a.id]);S.use=S.use.slice(-600);save()}
  const w=$('#warp'),d=$('i',w),R=Math.hypot(Math.max(x,W-x),Math.max(y,H-y))/30+.4;w.classList.add('on');w.style.pointerEvents='';LAST={x,y,R};wake(3000);if(MODE==='find')closeFind();
  (FX[C.mo.launch]||FX.warp)(a,x,y,d,R,()=>{if(demo){setTimeout(back,350);return}if(IS_APK){if(NJ('launch',a.nid,x,y,r.width,r.height)===false)back()}else{const f=$('#fake');$('b',f).textContent=a.name;f.style.display='flex';f.animate([{opacity:0},{opacity:1}],{duration:200})}},from)};
back=function(){const w=$('#warp');if(!w.classList.contains('on')||!LAST)return false;const d=$('i',w),{x,y,R}=LAST;LAST=null;w.style.pointerEvents='none';$('#fake').style.display='none';WARP.t=0;COL.t=0;wake(3000);
  d.getAnimations().forEach(a=>a.cancel());d.animate([{transform:'translate('+x+'px,'+y+'px) scale('+R+')',opacity:1},{transform:'translate('+x+'px,'+y+'px) scale(.5)',opacity:0}],{duration:460*DUR(),easing:'cubic-bezier(.3,0,.1,1)',fill:'forwards'}).onfinish=()=>w.classList.remove('on');if(!STU.t)buildSys();return true};
/* ───── 引力検索：集まり方3種・隠したアプリは出さない ───── */
query=function(q){q=norm(q);const vis=APPS.filter(a=>!C.hidden.includes(a.id));let r;if(!q){const n=nowApps();r=n.concat(S.use.slice().reverse().map(u=>u[1]).filter((id,i,l)=>BY[id]&&!C.hidden.includes(id)&&!n.includes(id)&&l.indexOf(id)===i)).slice(0,5).map(id=>BY[id])}
  else r=vis.map(a=>{const n=norm(a.name),i=n.indexOf(q);return[a,i<0?-1:(i===0?100:50)-n.length*.1+(S.pins.includes(a.id)?5:0)]}).filter(x=>x[1]>=0).sort((a,b)=>b[1]-a[1]).slice(0,7).map(x=>x[0]);
  const sl=slots(r.length),keep={},sty=C.mo.find;r.forEach((a,i)=>{keep[a.id]=1;let b=FB[a.id];if(!b){const ang=Math.random()*Math.PI-Math.PI,d=Math.max(W,H)*.8;let x0=W/2+Math.cos(ang)*d,y0=sl[i][1]+Math.sin(ang)*d,kk=70+Math.random()*50,cc=13+Math.random()*3;if(sty==='pop'){x0=sl[i][0];y0=sl[i][1];kk=260;cc=17}else if(sty==='spiral'){x0=sl[i][0]+(i%2?1:-1)*W;y0=sl[i][1]-H*.5;kk=46;cc=8.5}
    b=FB[a.id]={a,e:el('<div class="fb" data-id="'+esc(a.id)+'">'+icoH(a)+'<em>'+esc(a.name)+'</em></div>'),x:Sp(x0,kk,cc),y:Sp(y0,sty==='spiral'?kk*1.9:kk,sty==='spiral'?cc*1.2:cc),s:Sp(sty==='pop'?0:.4,sty==='pop'?240:120,sty==='pop'?13:18)};$('#find').appendChild(b.e);if(sty!=='pop'&&C.mo.dust)setTimeout(()=>b.e.isConnected&&DUST.add(b.x.t,b.y.t,5,{sp:60,life:.45}),380)}b.x.t=sl[i][0];b.y.t=sl[i][1];b.s.t=sl[i][2];b.out=0;b.e.classList.toggle('top',i===0&&!!q)});
  Object.values(FB).forEach(b=>{if(!keep[b.a.id]&&!b.out){b.out=performance.now();const dx=b.x.v-W/2,dy=b.y.v-(H-KB-74),l=Math.hypot(dx,dy)||1;b.x.t=b.x.v+dx/l*W;b.y.t=b.y.v+dy/l*W;b.s.t=.3}});
  FTOP=r[0]||null;$('#fnone').style.display=q&&!r.length?'block':'none';if(q&&r.length)WARP.vel+=.5;wake(2500)};
/* ───── 銀河：並べ方・列・順番・隠す ───── */
buildGal=function(){const ct=$('#gal .ct'),vis=APPS.filter(a=>!C.hidden.includes(a.id));let h='<div class="grid" style="grid-template-columns:repeat('+C.ga.cols+',1fr)">',rows=[];const cell=(a,r)=>'<div class="ga'+(S.pins.includes(a.id)?' pin':'')+'" data-id="'+esc(a.id)+'"'+(r?' data-r="'+r+'"':'')+'>'+icoH(a)+'<em>'+esc(a.name)+'</em></div>';
  if(C.ga.sort==='use'){const n={};S.use.forEach(u=>n[u[1]]=(n[u[1]]||0)+1);h+=vis.slice().sort((a,b)=>(n[b.id]||0)-(n[a.id]||0)||a.name.localeCompare(b.name,'ja')).map(a=>cell(a)).join('')}
  else{const by={};vis.forEach(a=>(by[a.key]=by[a.key]||[]).push(a));rows=ROWS.filter(r=>by[r]);rows.forEach(r=>{by[r].sort((a,b)=>a.name.localeCompare(b.name,'ja'));h+=by[r].map((a,i)=>cell(a,i?'':r)).join('')})}
  ct.innerHTML=h+'</div>';$('#idx').innerHTML=rows.map(r=>'<b data-r="'+r+'">'+r+'</b>').join('');SECY={};requestAnimationFrame(()=>{$$('[data-r]',ct).forEach(s=>SECY[s.dataset.r]=s.offsetTop-18);if(GS)GS.fit()})};
/* 月に「隠す」「工房」を足す */
{const m0=moons;moons=function(a,from){m0(a,from);const m=$('#moons'),last=$$('.mn',m).pop();if(!last)return;const b=el('<button class="mn" data-k="hide">隠す</button>');m.appendChild(b);const tr=last.style.transform.match(/translate\(([-\d.]+)px, ?([-\d.]+)px\)/),up=parseFloat(tr[2])<from.getBoundingClientRect().top?-1:1;const bw=b.offsetWidth,r=from.getBoundingClientRect(),tx=clamp(r.left+r.width/2-bw/2,12,W-bw-12),ty=parseFloat(tr[2])+up*52;b.style.transform='translate('+tx+'px,'+ty+'px)';b.animate([{opacity:0,transform:'translate('+tx+'px,'+(ty-up*20)+'px) scale(.6)'},{opacity:1,transform:'translate('+tx+'px,'+ty+'px) scale(1)'}],{duration:300*DUR(),delay:140,fill:'backwards'});
  const c0=m.onclick;m.onclick=e=>{const k=e.target.closest('.mn');if(k&&k.dataset.k==='hide'){m.classList.remove('on');C.hidden.push(a.id);S.pins=S.pins.filter(i=>i!==a.id);saveC();buildSys();buildGal();toastLite(a.name+' を隠しました（工房 → アプリ で戻せます）');return}c0(e)}}}
/* ───── いま：札を選べる（通知・切り替え・曲・明るさと音量・予定・メモ・タイマー）───── */
let MEDIA={on:!IS_APK,title:'見本の曲',artist:'ORBIT',playing:false},TMR={left:300,run:0,t:0},SLV={br:60,vol:50};
function tmrDraw(){const b=$('#tmrv');if(!b)return;if(TMR.run){TMR.left=Math.max(0,Math.round((TMR.t-Date.now())/1000));if(!TMR.left){TMR.run=0;vib(400);toastLite('タイマーが終わりました')}}b.textContent=Math.floor(TMR.left/60)+':'+String(TMR.left%60).padStart(2,'0');const s=$('#tmrs');if(s)s.textContent=TMR.run?'止める':'始める'}
setInterval(()=>{if(TMR.run&&ACTIVE)tmrDraw()},1000);
drawNt=function(){const ct=$('#now .ct'),need=IS_APK&&!NJ('notifGranted'),n=C.nw;let h='';
  if(n.nt)h+='<div class="h"><span>通知　'+NT.length+'</span>'+(NT.length?'<button data-a="clear">すべて消す</button>':'')+'</div>'+(need?'<button class="row" data-a="perm"><span>通知を見るには許可が要ります<small>中身はこの端末の中だけで使い、外へは送りません</small></span><i>許可する</i></button>':NT.length?NT.map(x=>{const a=ntApp(x)||{name:x.app||'',h:hue(x.app||'x'),nid:''};return '<div class="nc" data-a="open" data-k="'+esc(x.key)+'">'+(a.nid!==''?icoH(a):'<span class="ic" style="background:hsl('+a.h+' 50% 65%)">'+esc([...(a.name||'・')][0])+'</span>')+'<span class="t"><b>'+esc(x.title||a.name)+'</b><span>'+esc(x.text||'')+'</span></span><time>'+ago(x.t)+'</time></div>'}).join(''):'<p class="empty">新しい通知はありません</p>');
  if(n.media){if(IS_APK)MEDIA=NJ('media')||{on:false};if(MEDIA.on)h+='<div class="wg md"><span class="t"><b>'+esc(MEDIA.title||'再生中')+'</b><span>'+esc(MEDIA.artist||'')+'</span></span><button data-a="mc" data-c="prev" aria-label="前の曲"><svg viewBox="0 0 24 24"><path d="M7 6h2v12H7zM20 6v12l-9-6z"/></svg></button><button data-a="mc" data-c="toggle" aria-label="再生・停止"><svg viewBox="0 0 24 24"><path d="'+(MEDIA.playing?'M7 5h4v14H7zM13 5h4v14h-4z':'M8 5v14l11-7z')+'"/></svg></button><button data-a="mc" data-c="next" aria-label="次の曲"><svg viewBox="0 0 24 24"><path d="M15 6h2v12h-2zM4 6v12l9-6z"/></svg></button></div>'}
  if(n.qs)h+='<div class="h"><span>切り替え</span><button data-a="set">工房</button></div><div class="qs">'+QS.map(q=>'<button class="q'+(q[0]==='wifi'?' ext':'')+'" data-a="q" data-q="'+q[0]+'"><svg viewBox="0 0 24 24"><path d="'+q[2]+'"/></svg>'+q[1]+'</button>').join('')+'</div>';else h+='<div class="h"><span></span><button data-a="set">工房</button></div>';
  if(n.sl)h+='<div class="wg" style="margin-top:10px"><div class="sl"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M5.6 18.4L7 17M17 7l1.4-1.4"/></svg><input type="range" min="2" max="100" value="'+SLV.br+'" data-sl="br" aria-label="明るさ"></div><div class="sl"><svg viewBox="0 0 24 24"><path d="M4 10v4h3l5 4V6L7 10zM16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/></svg><input type="range" min="0" max="100" value="'+SLV.vol+'" data-sl="vol" aria-label="音量"></div></div>';
  if(n.events){let ev=IS_APK?(NJ('events',7,3)||[]):[{title:'歯医者',t:Date.now()+72e5},{title:'図書館に返す',t:Date.now()+9e7}];const st=IS_APK?(NJ('state')||{}):{cal:1};h+='<div class="wg"><h4>予定</h4>'+(!st.cal&&IS_APK?'<button class="row" data-a="cal" style="margin:0"><span>カレンダーを読む許可<small>予定はこの端末の中だけで使います</small></span><i>許可する</i></button>':ev.length?ev.map(e=>{const d=new Date(e.t);return '<div class="ev"><time>'+(d.getMonth()+1)+'/'+d.getDate()+' '+String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0')+'</time><span>'+esc(e.title||'')+'</span></div>'}).join(''):'<p class="empty" style="padding:0">7日以内の予定はありません</p>')+'</div>'}
  if(n.memo)h+='<div class="wg"><h4>メモ</h4><textarea class="memo" placeholder="ここに書けます" aria-label="メモ">'+esc(S.memo||'')+'</textarea></div>';
  if(n.timer)h+='<div class="wg"><h4>タイマー</h4><div class="tmr"><b id="tmrv"></b><span><button data-a="tm" data-c="-">−1分</button><button data-a="tm" data-c="+">＋1分</button><button data-a="tm" data-c="go" id="tmrs">始める</button></span></div></div>';
  ct.innerHTML=h;NS.fit();drawQs();tmrDraw();$$('input[type=range]',ct).forEach(i=>i.style.setProperty('--p',i.value+'%'));
  const b=$('#nt1'),x=NT[0];if(x){b.style.display='inline-flex';$('span',b).innerHTML='<b>'+esc((ntApp(x)||{}).name||x.app||'')+'</b>'+esc(x.title||x.text||'')+(NT.length>1?'　ほか'+(NT.length-1):'')}else b.style.display='none';markNt()};
{const a0=nowAct;nowAct=function(x){const a=x.dataset.a,c=x.dataset.c;if(a==='set'){vib(6);studio('pre');return}if(a==='mc'){vib(6);if(IS_APK)NJ('mediaCmd',c);else if(c==='toggle')MEDIA.playing=!MEDIA.playing;setTimeout(drawNt,IS_APK?350:0);return}if(a==='cal'){NJ('requestCalendar');return}
  if(a==='tm'){vib(6);if(c==='go'){TMR.run=!TMR.run;if(TMR.run)TMR.t=Date.now()+TMR.left*1000}else if(!TMR.run)TMR.left=clamp(TMR.left+(c==='+'?60:-60),60,5940);tmrDraw();return}return a0(x)}}
{const vp=$('#now .vp');['pointerdown','pointermove'].forEach(t=>vp.addEventListener(t,e=>{if(e.target.matches('input[type=range],textarea'))e.stopPropagation()},true));
 vp.addEventListener('input',e=>{const t=e.target;if(t.dataset.sl){SLV[t.dataset.sl]=+t.value;t.style.setProperty('--p',t.value+'%');if(IS_APK){if(t.dataset.sl==='br'){if(NJ('setBright',+t.value)===false&&!vp._w){vp._w=1;NJ('openSettings','write-settings')}}else NJ('setVolume',+t.value)}}else if(t.classList.contains('memo')){S.memo=t.value.slice(0,2000);save()}});
 /* 通知を横に払って消す */
 let sw=null;vp.addEventListener('pointerdown',e=>{const c=e.target.closest('.nc');sw=c?{c,x:e.clientX,y:e.clientY,on:0}:null});
 vp.addEventListener('pointermove',e=>{if(!sw)return;const dx=e.clientX-sw.x,dy=e.clientY-sw.y;if(!sw.on){if(Math.abs(dx)>14&&Math.abs(dx)>Math.abs(dy)*1.4)sw.on=1;else return}sw.c.style.transform='translateX('+dx+'px)';sw.c.style.opacity=clamp(1-Math.abs(dx)/260,.2,1);sw.dx=dx});
 const end=()=>{if(!sw||!sw.on){sw=null;return}const s=sw;sw=null;if(Math.abs(s.dx)>110){vib(8);const r=s.c.getBoundingClientRect();DUST.add(s.dx>0?r.right:r.left,r.top+r.height/2,10,{sp:120,dir:s.dx>0?0:Math.PI,spread:1.2});s.c.animate([{transform:'translateX('+s.dx+'px)',opacity:.4},{transform:'translateX('+(s.dx>0?W:-W)+'px)',opacity:0}],{duration:200,fill:'forwards'}).onfinish=()=>{const k=s.c.dataset.k;if(IS_APK)NJ('notifDismiss',k);else{const i=NTS.findIndex(n=>n.key===k);if(i>=0)NTS.splice(i,1)}loadNt()}}else{s.c.style.transition='transform .25s,opacity .25s';s.c.style.transform='';s.c.style.opacity='';setTimeout(()=>s.c.style.transition='',260)}};
 vp.addEventListener('pointerup',end);vp.addEventListener('pointercancel',end)}
/* ───── ジェスチャーの割り当て ───── */
const ACTS={none:['何もしない',()=>{}],apps:['すべてのアプリ',()=>goZ(1)],now:['通知・切り替え',()=>goZ(-1)],find:['探す',()=>openFind()],studio:['工房を開く',()=>studio('pre')],ckstudio:['時計の工房',()=>studio('ck')],last:['最後に開いたアプリ',()=>{const u=S.use[S.use.length-1];if(u&&BY[u[1]])launch(BY[u[1]])}],torch:['ライト',()=>{QST.torch=!QST.torch;if(IS_APK)NJ('torch',QST.torch);toastLite('ライト '+(QST.torch?'点灯':'消灯')+(IS_APK?'':'（見本）'))}],shade:['Android の通知の幕',()=>IS_APK?NJ('expandShade'):toastLite('アプリ版で開きます')],lock:['画面を消す',()=>{if(!IS_APK||NJ('global','lock')===false)toastLite(IS_APK?'ユーザー補助の許可が要ります（工房 → 控え・許可）':'アプリ版で使えます')}],recents:['最近のアプリ',()=>{if(!IS_APK||NJ('global','recents')===false)toastLite(IS_APK?'ユーザー補助の許可が要ります':'アプリ版で使えます')}]};
const act=k=>{vib(10);(ACTS[C.ge[k]]||ACTS.none)[1]()};
{let lp=0,st=null,lastTap=0;sp.addEventListener('pointerdown',e=>{if(MODE!=='home'||STU.t)return;if(C.mo.dust)DUST.add(e.clientX,e.clientY,4,{sp:50,life:.4});const pl=e.target.closest('.pl'),sun=e.target.closest('#sun'),nt=e.target.closest('#nt1');st={x:e.clientX,y:e.clientY,mv:0,k:pl||nt?'':sun?'lpSun':'lpEmpty',empty:!pl&&!sun&&!nt};clearTimeout(lp);if(st.k)lp=setTimeout(()=>{if(st&&st.mv<10&&C.ge[st.k]!=='none'){DRAG=null;st=null;act(e.target.closest('#sun')?'lpSun':'lpEmpty')}},460)});
 sp.addEventListener('pointermove',e=>{if(st){st.mv=Math.max(st.mv,Math.hypot(e.clientX-st.x,e.clientY-st.y));if(st.mv>10)clearTimeout(lp)}});
 sp.addEventListener('pointerup',e=>{clearTimeout(lp);const s=st;st=null;if(!s||s.mv>10||!s.empty||STU.t)return;const r=$('#clock').getBoundingClientRect(),inClock=e.clientY<r.top+Math.max(150,$('#clock .dt').getBoundingClientRect().bottom-r.top)&&e.clientY>r.top;if(inClock&&C.ge.clock!=='none'){act('clock');return}const now=e.timeStamp;if(now-lastTap<320&&C.ge.dbl!=='none'){lastTap=0;act('dbl')}else lastTap=now});
 sp.addEventListener('pointercancel',()=>{clearTimeout(lp);st=null})}
/* ───── 工房 ───── */
const sg=(...o)=>o.map(x=>Array.isArray(x)?x:[x,x]);
const SCH={
 ck:['時計',[['ck.face','文字盤','seg',sg(['thin','細い数字'],['stack','二段'],['analog','針'],['line','一行'])],['ck.font','書体','seg',sg(['jost','Jost'],['barlow','Barlow'],['outfit','Outfit'],['serif','明朝'],['mono','等幅'])],['ck.size','大きさ','rng',[60,130,5,'%']],['ck.pos','位置','seg',sg(['l','左'],['c','中央'],['r','右'])],
  ['ck.wt','太さ','rng',[100,500,100,''],1],['ck.h12','12時間で表示','sw',0,1],['ck.sec','秒（点と秒針）','sw',0,1],['ck.date','日付','sw',0,1],['ck.bat','電池の残り','sw',0,1],['ck.nt','最新の通知を1行','sw',0,1]]],
 ob:['軌道',[['ob.form','形','seg',sg(['ring','輪'],['arc','弧'],['spiral','渦'])],['ob.rings','輪の数','seg',sg([1,'1'],[2,'2'],[3,'3'])],['ob.size','広さ','rng',[70,120,2,'%']],['ob.tilt','傾き（円 ⇄ 平ら）','rng',[35,100,1,'%']],['ob.spd','ひとりでに回る速さ','rng',[0,10,1,'']],
  ['ob.dir','回る向き','seg',sg([1,'時計回り'],[-1,'反時計回り']),1],['ob.gap','輪の間隔','rng',[60,140,5,'%'],1],['ob.cy','高さ','rng',[48,72,1,'%'],1],['ob.line','軌道の線','seg',sg(['solid','線'],['dash','破線'],['dot','点'],['glow','光'],['none','なし']),1],['ob.now','いまの3つ（内側）','sw',0,1]]],
 ic:['アイコン',[['ic.size','大きさ','rng',[38,66,2,'px']],['ic.shape','形','seg',sg(['circle','丸'],['squircle','角丸'],['square','四角'],['hex','六角'],['drop','しずく'])],['ic.names','名前','seg',sg(['on','出す'],['front','手前だけ'],['off','出さない'])],
  ['ic.tint','色','seg',sg(['real','そのまま'],['mono','白黒'],['glass','ガラス'],['ac','灯りの色']),1],['ic.mark','通知の印','seg',sg(['moon','回る月'],['dot','点'],['none','なし']),1]]],
 sky:['空と色',[['sky.theme','空','seg',sg(['time','時間帯'],['deep','深宇宙'],['nebula','星雲'],['dusk','夕焼け'],['forest','森'],['gold','金'],['ink','墨'])],['ac','灯りの色','col'],['sky.mode','模様','seg',sg(['stars','星'],['aurora','オーロラ'],['rings','波紋'])],
  ['sky.stars','星の多さ','rng',[0,200,10,'%'],1],['sky.neb','雲の濃さ','rng',[0,250,10,'%'],1],['sky.glow','太陽の明るさ','rng',[20,200,10,'%'],1],['sky.lens','重力のゆがみ','rng',[0,400,20,'%'],1],['ui.mat','札の質感','seg',sg(['glass','ガラス'],['solid','べた'],['line','線だけ']),1],['ui.round','角の丸み','rng',[20,140,10,'%'],1],['ui.fz','文字の大きさ','rng',[85,130,5,'%'],1]]],
 mo:['動き',[['mo.lvl','動きの強さ','seg',sg(['rich','豊か'],['normal','ふつう'],['calm','控えめ'],['off','止める'])],['mo.launch','アプリを開く演出','seg',sg(['warp','ワープ'],['hole','ブラックホール'],['ripple','波紋'],['comet','彗星']),0,'launch'],['mo.depth','深さの移り方','seg',sg(['dive','まっすぐ'],['tilt','傾く'],['spin','回りながら'])],['mo.find','検索の集まり方','seg',sg(['fall','落ちてくる'],['spiral','渦を巻く'],['pop','その場に灯る'])],
  ['mo.spd','動きの速さ','rng',[60,160,10,'%'],1],['mo.dust','触れた所に星くず','sw',0,1],['mo.trail','回した跡に星くず','sw',0,1],['mo.bob','惑星のゆらぎ','sw',0,1],['mo.gyro','端末の傾きで空が動く','sw',0,1]]],
 ge:['操作',[['ge.lpSun','太陽を長押し','act'],['ge.lpEmpty','空いた所を長押し','act'],['ge.dbl','空いた所を2回たたく','act'],['ge.clock','時計を押す','act']]],
 nw:['いま',[['nw.nt','通知','sw'],['nw.media','再生中の曲','sw'],['nw.qs','切り替え','sw'],['nw.sl','明るさ・音量','sw'],['nw.events','予定','sw'],['nw.memo','メモ','sw'],['nw.timer','タイマー','sw']]],
 ga:['アプリ',[['ga.style','並べ方','seg',sg(['grid','格子'],['list','一覧'])],['ga.cols','格子の列','seg',sg([3,'3'],[4,'4'],[5,'5'])],['ga.sort','順番','seg',sg(['kana','五十音'],['use','よく使う順'])]]]};
const PRE=[['静かな夜',{ck:{face:'thin',font:'jost',wt:200,pos:'l'},ob:{form:'ring',rings:1,tilt:78,line:'solid',spd:0},ic:{shape:'circle',tint:'real'},sky:{theme:'time',mode:'stars',stars:100,neb:100,lens:100},mo:{launch:'warp',depth:'dive',find:'fall'}},'#F2B56B'],
 ['オーロラ',{ck:{face:'stack',font:'outfit',wt:200,pos:'l'},ob:{form:'ring',rings:2,tilt:60,line:'glow',spd:2},ic:{shape:'squircle',tint:'glass'},sky:{theme:'forest',mode:'aurora',neb:160},mo:{launch:'ripple',depth:'tilt',find:'spiral'}},'#A8F0B4'],
 ['ブラックホール',{ck:{face:'line',font:'mono',pos:'c'},ob:{form:'spiral',tilt:70,line:'none',spd:4},ic:{shape:'circle',tint:'mono'},sky:{theme:'ink',mode:'rings',lens:400,stars:160},mo:{launch:'hole',depth:'spin',find:'spiral'}},'#F3F0E9'],
 ['計器',{ck:{face:'analog',pos:'c',sec:1},ob:{form:'ring',rings:3,tilt:100,line:'dash',spd:1},ic:{shape:'hex',tint:'ac'},sky:{theme:'gold',mode:'rings',neb:60},mo:{launch:'warp',depth:'dive',find:'pop'}},'#F2C56B'],
 ['彗星の夜',{ck:{face:'thin',font:'barlow',wt:100,size:120,pos:'r'},ob:{form:'arc',tilt:90,line:'dot',spd:0},ic:{shape:'drop',tint:'real'},sky:{theme:'deep',mode:'stars',stars:200,neb:140},mo:{launch:'comet',depth:'tilt',find:'fall'}},'#9CC0FF'],
 ['星雲',{ck:{face:'stack',font:'serif',wt:400,pos:'c'},ob:{form:'ring',rings:2,tilt:45,line:'glow',spd:3,dir:-1},ic:{shape:'circle',tint:'real'},sky:{theme:'nebula',mode:'stars',neb:250,glow:140},mo:{launch:'ripple',depth:'spin',find:'spiral'}},'#FF9EDC']];
const TABS=[['pre','おまかせ'],['ck','時計'],['ob','軌道'],['ic','アイコン'],['sky','空と色'],['mo','動き'],['ge','操作'],['nw','いま'],['ga','アプリ'],['bk','控え・許可']];
let STT={tab:'pre',adv:{}};
function studio(tab){let s=$('#stu');if(!s){s=el('<div id="stu" class="layer" role="dialog" aria-label="工房"><div class="bx"><div class="hd"><b>工房</b><button data-st="close">できた</button></div><div class="tabs"></div><div class="bd"></div></div></div>');$('#app').appendChild(s);s.addEventListener('click',stuClick);s.addEventListener('input',stuInput)}
  if(tab)STT.tab=tab;if(Z.t!==0)goZ(0);s.classList.add('on');if(!STU.t){STU.t=1;$('.bx',s).animate([{transform:'translateY(100%)'},{transform:'none'}],{duration:360*DUR(),easing:'cubic-bezier(.2,.9,.2,1)'})}stuDraw();wake(2000)}
function stuClose(){const s=$('#stu');if(!s||!STU.t)return false;STU.t=0;$('.bx',s).animate([{transform:'none'},{transform:'translateY(100%)'}],{duration:260*DUR(),easing:'cubic-bezier(.4,0,1,1)'}).onfinish=()=>s.classList.remove('on');wake(2000);return true}
function item([k,lab,ty,o,adv,demo]){const v=k==='ac'?S.ac:getK(k),cl=adv&&!STT.adv[STT.tab]?' style="display:none"':'';
  if(ty==='sw')return '<div class="it sw"'+cl+'><label>'+lab+'</label><button class="tg'+(v?' on':'')+'" data-k="'+k+'" role="switch" aria-checked="'+!!v+'" aria-label="'+lab+'"></button></div>';
  if(ty==='rng')return '<div class="it"'+cl+'><label>'+lab+'<i>'+v+o[3]+'</i></label><input type="range" min="'+o[0]+'" max="'+o[1]+'" step="'+o[2]+'" value="'+v+'" data-k="'+k+'" data-u="'+o[3]+'" style="--p:'+((v-o[0])/(o[1]-o[0])*100)+'%;width:100%" aria-label="'+lab+'"></div>';
  if(ty==='col')return '<div class="it"'+cl+'><label>'+lab+'<i>'+(S.ac?'':'空に合わせる')+'</i></label><div class="cols" style="margin:0;flex-wrap:wrap">'+['','#F2B56B','#8FC1FF','#B9F2C8','#FF9E8A','#D7B8FF','#F3F0E9','#FF6B9A','#6BF2E0'].map(c=>'<button data-col="'+c+'" class="'+((S.ac||'')===c?'on':'')+'" style="background:'+(c||'conic-gradient(#A9C2FF,#FFB37A,#F6D9A6,#FF9E6B,#D7B8FF,#A9C2FF)')+'" aria-label="'+(c||'空に合わせる')+'"></button>').join('')+'<input type="color" value="'+(S.ac||'#F2B56B')+'" data-colp aria-label="好きな色" style="width:38px;height:38px;border:0;background:none;padding:0"></div></div>';
  const ops=ty==='act'?Object.keys(ACTS).map(a=>[a,ACTS[a][0]]):o;return '<div class="it"'+cl+'><label>'+lab+(demo?'<i data-demo="'+demo+'" style="color:var(--ac)">試す ▸</i>':'')+'</label><div class="seg">'+ops.map(([val,t])=>'<button data-k="'+k+'" data-v="'+esc(String(val))+'" data-n="'+(typeof val==='number'?1:0)+'" class="'+(v===val?'on':'')+'">'+t+'</button>').join('')+'</div></div>'}
function stuDraw(){const s=$('#stu'),t=STT.tab,bd=$('.bd',s),sy=bd.scrollTop;$('.tabs',s).innerHTML=TABS.map(x=>'<button data-tab="'+x[0]+'" class="'+(x[0]===t?'on':'')+'">'+x[1]+'</button>').join('');const on=$('.tabs .on',s);if(on){const tb=$('.tabs',s);tb.scrollLeft=on.offsetLeft-tb.clientWidth/2+on.offsetWidth/2}
  let h='';if(t==='pre')h='<p class="note">まず一式を選んで、あとから各タブで好きに変えられます。変えた所は上のホームにすぐ映ります。</p><div class="pre">'+PRE.map((p,i)=>'<button data-pre="'+i+'" style="background:linear-gradient(160deg,'+p[2]+'33,#0000 70%)"><i style="background:'+p[2]+'"></i>'+p[0]+'</button>').join('')+'</div><button class="big" data-st="dice">🎲 さいころ（でたらめに組み合わせる）</button><button class="big" data-st="reset">最初の形に戻す</button>';
  else if(t==='bk'){const st=IS_APK?(NJ('state')||{}):{};h='<button class="big pri" data-st="export">書き出す（ファイルに保存）</button><button class="big" data-st="import">読み込む</button><p class="note">並び・見た目・メモなど ORBIT 10 の設定を1つのファイルにします。</p>'+(IS_APK?[['home','ホームアプリにする',st.home==='orbit'],['notif-access','通知へのアクセス',st.notif],['accessibility','ユーザー補助（画面を消す・最近のアプリ）',st.a11yOn],['write-settings','明るさ・回転を変える許可',st.write]].map(p=>'<button class="row" data-perm="'+p[0]+'"><span>'+p[1]+'</span><i>'+(p[2]?'済み':'開く')+'</i></button>').join(''):'<p class="note">ブラウザ版はアプリと通知が見本です。許可はアプリ版で出ます。</p>')+'<button class="big" data-st="relearn">操作の目印をもう一度出す</button>'}
  else{const it=SCH[t][1],adv=it.filter(x=>x[4]===1).length;h=it.map(item).join('')+(adv?'<button class="more" data-st="adv">'+(STT.adv[t]?'よく使う物だけにする':'くわしく（あと '+adv+'）')+'</button>':'');if(t==='ga')h+='<div class="h" style="margin-top:16px"><span>隠したアプリ　'+C.hidden.length+'</span></div>'+(C.hidden.filter(id=>BY[id]).map(id=>'<div class="hid"><span>'+esc(id)+'</span><button data-unhide="'+esc(id)+'">戻す</button></div>').join('')||'<p class="note">アプリを長押し →「隠す」で、銀河と検索から外せます。</p>')}
  bd.innerHTML=h;bd.scrollTop=stuDraw.t===t?sy:0;stuDraw.t=t}
function changed(k){saveC();apply(false);if(/^ob\./.test(k))layout();if(k==='ob.now'||k==='ob.rings')buildSys();if(/^ga\./.test(k))buildGal();if(/^nw\./.test(k))drawNt();if(/^ck\./.test(k))tick()}
function stuClick(e){const t=e.target,q=s=>t.closest(s);let b;
  if(b=q('[data-tab]')){vib(5);STT.tab=b.dataset.tab;stuDraw();return}
  if(b=q('[data-demo]')){demoFx();return}
  if(b=q('.seg [data-k]')){vib(5);const v=b.dataset.n==='1'?+b.dataset.v:b.dataset.v;setK(b.dataset.k,v);changed(b.dataset.k);stuDraw();if(b.dataset.k==='mo.launch')demoFx();if(b.dataset.k==='mo.depth'){goZ(1);setTimeout(()=>goZ(0),700)}return}
  if(b=q('.tg')){vib(5);setK(b.dataset.k,getK(b.dataset.k)?0:1);changed(b.dataset.k);stuDraw();return}
  if(b=q('[data-col]')){vib(5);S.ac=b.dataset.col;save();pickSky();stuDraw();return}
  if(b=q('[data-pre]')){vib(10);const p=PRE[+b.dataset.pre];C=merge(merge(C0,{hidden:C.hidden,ge:C.ge,nw:C.nw,ga:C.ga}),p[1]);S.ac='';saveC();apply();RIP=[.5,1-CY/H,.001];DUST.add(CX,CY*.56+10,24,{sp:160});return}
  if(b=q('[data-unhide]')){C.hidden=C.hidden.filter(i=>i!==b.dataset.unhide);saveC();buildGal();stuDraw();return}
  if(b=q('[data-perm]')){b.dataset.perm==='home'?NJ('requestHome'):NJ('openSettings',b.dataset.perm);return}
  if(b=q('[data-st]')){const a=b.dataset.st;vib(8);if(a==='close')stuClose();else if(a==='adv'){STT.adv[STT.tab]=!STT.adv[STT.tab];stuDraw()}
   else if(a==='dice'){const pick=l=>l[Math.floor(Math.random()*l.length)];['ck','ob','ic','sky','mo'].forEach(g=>SCH[g][1].forEach(([k,,ty,o])=>{if(ty==='seg'&&k!=='mo.lvl')setK(k,pick(o)[0]);else if(ty==='rng'&&!/fz|spd|cy|size$/.test(k))setK(k,Math.round((o[0]+Math.random()*(o[1]-o[0]))/o[2])*o[2])}));S.ac='';saveC();apply();stuDraw();DUST.add(CX,CY*.56+10,30,{sp:200});RIP=[.5,1-CY*.56/H,.001]}
   else if(a==='reset'){C=merge(C0,{hidden:C.hidden});S.ac='';saveC();apply();stuDraw()}
   else if(a==='relearn'){S.learn={};save();hints();stuClose()}
   else if(a==='export'){const txt=JSON.stringify({orbit10:1,s:S});if(IS_APK)NJ('saveText','orbit10-backup.json',txt);else{const u=URL.createObjectURL(new Blob([txt],{type:'application/json'})),l=document.createElement('a');l.href=u;l.download='orbit10-backup.json';l.click();setTimeout(()=>URL.revokeObjectURL(u),2000)}}
   else if(a==='import'){if(IS_APK)NJ('openText');else{const i=document.createElement('input');i.type='file';i.accept='.json,application/json';i.onchange=()=>{const f=i.files[0];if(f)f.text().then(importText)};i.click()}}}}
function stuInput(e){const t=e.target;if(t.dataset.colp!=null){S.ac=t.value;save();pickSky();return}if(t.type==='range'&&t.dataset.k){const v=+t.value;setK(t.dataset.k,v);t.style.setProperty('--p',((v-t.min)/(t.max-t.min)*100)+'%');const i=$('label i',t.parentNode);if(i)i.textContent=v+t.dataset.u;changed(t.dataset.k)}}
function importText(txt){try{const o=JSON.parse(txt);if(!o||!o.orbit10||!o.s||typeof o.s!=='object')throw 0;const n=o.s;['pins','use','learn','ac','rot','c','memo'].forEach(k=>{if(n[k]!=null)S[k]=n[k]});if(!Array.isArray(S.pins))S.pins=null;C=merge(C0,S.c);save();loadApps();apply();stuDraw();toastLite('読み込みました')}catch(_){toastLite('ORBIT 10 の書き出しファイルではありません。「書き出す」で作ったファイルを選んでください')}}
function demoFx(){const p=PL.filter(x=>x.kind==='pin').sort((a,b)=>b.e.getBoundingClientRect().top-a.e.getBoundingClientRect().top)[0];if(p)launch(p.a,p.e,true)}
settings=function(){studio('pre')};
{const b0=ORBIT_N.back,o0=ORBIT_N.on;ORBIT_N.back=function(){if(stuClose())return true;return b0()};ORBIT_N.on=function(type,json){if(type==='opened'){try{const d=JSON.parse(json);if(d.ok&&d.text)importText(d.text)}catch(_){}return}if(type==='saved'){try{const d=JSON.parse(json);if(d.ok)toastLite('書き出しました')}catch(_){}return}if(type==='home')stuClose();return o0(type,json)}}
Object.assign(window.O10,{studio,stuClose,STU,DUST,apply,SCH,PRE,COL,act,ACTS});Object.defineProperty(window.O10,'C',{get(){return C}});Object.defineProperty(window.O10,'RIP',{get(){return RIP}});
apply();
/* 「いま」から戻る：下の帯を上へ払う（中身が長くても、いつでも戻れる）。押すだけでも戻る */
{const nb=$('#nback');nb.innerHTML='<i></i>ホームへ';let st=null;nb.addEventListener('pointerdown',e=>{st={y:e.clientY,id:e.pointerId,mv:0,v:0,lt:e.timeStamp,ly:e.clientY};nb.setPointerCapture(e.pointerId)});
 nb.addEventListener('pointermove',e=>{if(!st)return;const d=Math.max(0,st.y-e.clientY);st.mv=Math.max(st.mv,d);if(d>6){DRAG={kind:'z',z0:-1};Z.v=Z.t=-1+d/(H*.42);st.v=(st.ly-e.clientY)/Math.max(1,e.timeStamp-st.lt)*2.4;st.ly=e.clientY;st.lt=e.timeStamp;wake()}});
 const up=()=>{if(!st)return;const s=st;st=null;DRAG=null;if(s.mv<8){vib(6);goZ(0)}else settleZ(s.v+(s.mv>90?2:0),-1)};nb.addEventListener('pointerup',up);nb.addEventListener('pointercancel',up)}

/* 何かの拍子に画面全体がずれないように（入力欄へのフォーカスなど） */
['#app','#stu','#now','#gal','#space','#find'].forEach(q=>{const n=$(q);n&&n.addEventListener('scroll',()=>{n.scrollTop=0;n.scrollLeft=0})});addEventListener('scroll',()=>scrollTo(0,0));
