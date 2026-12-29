/* ── 0.4：世界の仕組み ── ふだんのホームには何も足さない。入口は「空いた所を長押し → 世界」の1か所。
   どの世界も「遠い層・中の層・固有の物・触れた反応・時間の変化・秘密」を別々に持つ。動かない物・取れない情報は描かない。 */
{const DEF={world:'night',amb:'std',motion:1,spd:100,tod:1,rip:1,tilt:0,eco:1,q:'auto',season:'auto',wx:'none',wel:{},pet:0,petForm:'orb',petAuto:0,petHue:-1,petSize:100,petSpd:100,petAct:100,petFace:'std',petAcc:'none',petZone:'all',petHop:1,scenes:[],tr:'light',trSpd:100,found:{},seenW:{},flowers:[],lamps:[0,1,2,0,3],poster:'none',ckFont:'outfit',ckLs:-1,ckCol:'w'};
 regDef(DEF);Object.keys(DEF).forEach(k=>{if(S[k]==null)S[k]=JSON.parse(JSON.stringify(DEF[k]))});if(S.found.shower===1)S.found.shower=Date.now()}
const RNG=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const petOn=()=>!!(S.pet&&S.ft&&S.ft.play);/* 0.30：世界の演出・相棒・秘密は「遊びの演出」（ft.play）が入の時だけ */
const TAU=6.2832,lerp=(a,b,k)=>a+(b-a)*k,sst=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
let NOWF=()=>new Date(),PAUSED=false,TOUCH=0,WPON=false;addEventListener('pointerdown',()=>{TOUCH=1},true);['pointerup','pointercancel'].forEach(t=>addEventListener(t,()=>{TOUCH=0},true));
const SKY={hour(){const d=NOWF();return d.getHours()+d.getMinutes()/60},
 L(){if(!S.tod)return .3;const h=this.hour();return sst(5,8,h)*(1-sst(16.5,19.5,h))},                     /* 0＝夜 1＝昼 */
 warm(){if(!S.tod)return 0;const h=this.hour();return Math.max(sst(4.5,6,h)*(1-sst(6.5,8.5,h)),sst(15.5,17.5,h)*(1-sst(18,19.8,h)))}, /* 朝焼け・夕焼け */
 sea(){return S.season!=='auto'?['spring','summer','autumn','winter'].indexOf(S.season):[3,3,0,0,0,1,1,1,2,2,2,3][NOWF().getMonth()]},
 moon(){return(((NOWF()-Date.UTC(2000,0,6,18,14))/864e5)/29.530588853%1+1)%1}};                              /* 0＝新月 .5＝満月（実際の月齢） */
const DISC={'cons-ring':['輪の座','夜空の星座'],'cons-key':['鍵の座','夜空の星座'],'cons-boat':['舟の座','夜空の星座'],fullmoon:['満月の暈','満月の夜に月へ触れた'],moonage:['月齢','月に触れると本当の月齢が出る'],aurora:['真夜中の光','0時台の夜空'],whale:['くじら','深海を遠く横切った'],jelly:['くらげ','触れると光って逃げる'],lantern:['深い所の灯り','正体はちょうちんあんこう'],butterfly:['ちょう','庭のお客'],firefly:['ほたる','夏の夜の庭'],bloom:['最初の一輪','庭に花を植えた'],sign:['ネオンの色替え','看板に触れた'],drone:['見回りドローン','触れると逃げる'],signal:['ひみつの通信','アンテナの先を3回'],gear:['歯車を回した','勢いをつけると しばらく回る'],lamp:['ランプの色','基地のランプは好きな色に'],hatch:['隠し扉','基地の壁の小さな扉'],zorome:['ぞろ目の時刻','時計がそっと光る'],traveler:['世界を一巡り','6つの世界すべてを訪れた'],petrare:['相棒の珍しいしぐさ','ごくまれに'],petnap:['うたた寝','相棒が昼寝をしていた']};
const WD={};
const FXE=(()=>{const c=$('#amb'),g=c.getContext('2d');let run=0,last=0,T=0,RP=[],LBL=[],SH=[],WX=[],cost=0,ql=1,eco=false,tx=0,ty=0,cur=null,key='',FONT='12px sans-serif';
  const on=(k,def)=>{const v=S.wel[S.world+'.'+k];return v==null?def!==0:v!==0};
  const dens=()=>(S.ft&&(S.ft.world===0||!S.ft.play))||(WPON&&!(S.wpWorld&&S.ft.play))?0:({low:.45,std:1,rich:1.5}[S.amb]||0)*ql;
  const pf=()=>W?PX.v/W:0,px=z=>((S.wel[S.world+'.par']===0?0:-pf()*16)+tx*10)*z,py=z=>ty*8*z;
  const E={g,on,get T(){return T},get D(){return dens()},get L(){return SKY.L()},get warm(){return SKY.warm()},get sea(){return SKY.sea()},get pf(){return pf()},px,py,
    get hue(){return S.feel.hue},label(x,y,s){LBL=LBL.filter(l=>l.s!==s);LBL.push({x:clamp(x,50,W-50),y:clamp(y,40,H-140),s,t:0})},found(id,x,y){if(S.ft&&(S.ft.secrets===0||!S.ft.play))return false;const nw=!S.found[id];if(nw){S.found[id]=Date.now();save();vib([8,50,12])}if(x!=null&&DISC[id])E.label(x,y,DISC[id][0]);return nw},
    ripple(x,y,t0){RP.push({x,y,t:t0||0});kick()},shower(n){for(let i=0;i<(n||7);i++)SH.push({x:Math.random()*W*.8+W*.3,y:-20+Math.random()*120,dx:-(200+Math.random()*160),dy:260+Math.random()*120,t:-i*.13});kick()},meteor(){SH.push({x:W*(.4+Math.random()*.7),y:Math.random()*H*.2,dx:-(180+Math.random()*120),dy:150+Math.random()*90,t:0})}};
  const size=()=>{const d=Math.min(devicePixelRatio||1,ql<1?1:1.5);c.width=W*d;c.height=H*d;g.setTransform(d,0,0,d,0,0);FONT='500 11.5px '+getComputedStyle(document.body).fontFamily};
  function ripples(dt){const w=S.world;RP=RP.filter(r=>{r.t+=dt;if(r.t<0)return true;const dur=w==='plain'?1.8:w==='deep'?1.3:.9;if(r.t>dur)return false;const k=r.t/dur,e=1-(1-k)*(1-k),R=8+e*(w==='plain'?110:70);g.strokeStyle='hsl('+S.feel.hue+' 90% 80%)';g.globalAlpha=(1-k)*(w==='plain'?.22:.5);g.lineWidth=2*(1-k)+.5;g.beginPath();
      if(w==='city'){const s=R*1.5;g.rect(r.x-s/2,r.y-s/2,s,s);g.stroke();g.globalAlpha*=.5;g.strokeRect(r.x-s*.32,r.y-s*.32,s*.64,s*.64)}
      else if(w==='base'){g.arc(r.x,r.y,R,0,TAU);g.stroke();for(let i=0;i<12;i++){const a=i*TAU/12;g.beginPath();g.moveTo(r.x+Math.cos(a)*(R-4),r.y+Math.sin(a)*(R-4));g.lineTo(r.x+Math.cos(a)*(R+3),r.y+Math.sin(a)*(R+3));g.stroke()}}
      else{g.arc(r.x,r.y,R,0,TAU);g.stroke();if(w==='deep'){g.globalAlpha*=.5;g.beginPath();g.ellipse(r.x,r.y,R*.6,R*.6,0,0,TAU);g.stroke()}if(w==='night')for(let i=0;i<4;i++){const a=i*TAU/4+k,q=R+6;g.globalAlpha=(1-k)*.7;g.fillStyle='#fff';g.fillRect(r.x+Math.cos(a)*q-1,r.y+Math.sin(a)*q-1,2,2)}}
      return true});g.globalAlpha=1}
  function weather(dt){const k=S.wx,w=cur&&cur.wx!==false?k:'none';if(w==='none'||!dens()){WX.length=0;return}const n=Math.round((w==='fog'?4:w==='snow'?34:46)*dens());while(WX.length<n)WX.push({x:Math.random()*(W+80),y:Math.random()*H,z:.3+Math.random()*.7,p:Math.random()*TAU});WX.length=n;
    if(w==='fog'){WX.forEach((p,i)=>{p.x+=dt*(4+p.z*6);if(p.x>W+260)p.x=-260;const y=H*(.18+i*.19),gr=g.createRadialGradient(p.x,y,10,p.x,y,260);gr.addColorStop(0,'rgba(220,228,240,.10)');gr.addColorStop(1,'rgba(220,228,240,0)');g.fillStyle=gr;g.fillRect(p.x-260,y-120,520,240)});return}
    g.strokeStyle=g.fillStyle=w==='rain'?'rgba(190,215,255,.42)':'rgba(255,255,255,.8)';g.lineWidth=1;WX.forEach(p=>{p.p+=dt;if(w==='rain'){p.y+=dt*(300+p.z*280);p.x-=dt*46;if(p.y>H){p.y=-20;p.x=Math.random()*(W+80)}g.globalAlpha=.2+p.z*.3;g.beginPath();g.moveTo(p.x,p.y);g.lineTo(p.x-3,p.y+10+p.z*10);g.stroke()}else{p.y+=dt*(18+p.z*30);p.x+=Math.sin(p.p)*dt*14;if(p.y>H+6){p.y=-6;p.x=Math.random()*W}g.globalAlpha=.3+p.z*.5;g.beginPath();g.arc(p.x,p.y,.8+p.z*1.6,0,TAU);g.fill()}});g.globalAlpha=1}
  function draw(dt){g.clearRect(0,0,W,H);if(dens()&&cur){g.save();cur.draw(E,dt);g.restore();g.globalAlpha=1;weather(dt)}
    SH=SH.filter(s=>{s.t+=dt;if(s.t<0)return true;if(s.t>1.1)return false;const k=s.t/1.1,x=s.x+k*s.dx,y=s.y+k*s.dy,gr=g.createLinearGradient(x,y,x-s.dx*.18,y-s.dy*.18);gr.addColorStop(0,'rgba(255,255,255,'+(1-k)+')');gr.addColorStop(1,'rgba(255,255,255,0)');g.strokeStyle=gr;g.lineWidth=1.8;g.beginPath();g.moveTo(x,y);g.lineTo(x-s.dx*.18,y-s.dy*.18);g.stroke();return true});
    ripples(dt);LBL=LBL.filter(l=>{l.t+=dt;if(l.t>3.4)return false;const a=Math.min(1,l.t*3)*Math.min(1,(3.4-l.t)*1.4);g.font=FONT;g.textAlign='center';g.globalAlpha=a*.9;g.fillStyle='rgba(8,10,18,.55)';const w=g.measureText(l.s).width+18;g.beginPath();g.roundRect(l.x-w/2,l.y-27-l.t*3,w,21,10.5);g.fill();g.fillStyle='#fff';g.fillText(l.s,l.x,l.y-12.5-l.t*3);return true});g.globalAlpha=1;
    if(petOn()&&typeof PET!=='undefined')PET.draw(g,dt,T,E)}
  /* 0.26：触っていない時は、描く回数を少しずつ減らす（約32コマ/秒 → 4秒後から2秒かけて約15コマ/秒）。
     流れ星・波紋・名札・歩いている相棒がある時は減らさない。動きの速さは経過時間で進めるので、回数が減っても速さは同じ。
     描く物が何も無い時（世界の演出を切った・自分の壁紙だけ）はループを止める。待つ間は毎コマ起きずにタイマーで寝る */
  let LACT=performance.now(),slp=0;addEventListener('pointerdown',()=>{LACT=performance.now()},true);['pointerup','pointercancel'].forEach(t=>addEventListener(t,()=>{LACT=performance.now();kick()},true));
  const busy=()=>RP.length||SH.length||LBL.length||(petOn()&&typeof PET!=='undefined'&&PET.p&&PET.p.st!=='idle'&&PET.p.st!=='sleep');
  const limNow=ts=>{const b=ql<1?48:31;if(busy())return b;const id=ts-LACT-4000;return id<=0?b:b+(Math.max(b,66)-b)*Math.min(1,id/2000)};
  function frame(ts){run=0;if(document.hidden||PAUSED||DY.t===0)return;if(TOUCH){LACT=ts;return}const lim=limNow(ts);if(ts-last<lim){const w=lim-(ts-last)-6;if(w>12){run=-1;slp=setTimeout(()=>{run=0;kick()},w)}else kick();return}const dt=Math.min(.1,(ts-last)/1000||.033)*(S.spd/100);last=ts;T+=dt;const t0=performance.now();draw(dt);cost=cost*.92+(performance.now()-t0)*.08;
    if(S.q==='auto'&&ql===1&&cost>11){ql=.5;size();cur&&cur.init(E)}if(S.motion&&!eco&&(dens()>0||petOn())||busy()){const L=limNow(ts);if(L>40){run=-1;slp=setTimeout(()=>{run=0;kick()},L-12)}else kick()}}
  const kick=()=>{if(run===-1){clearTimeout(slp);run=0}if(!run)run=requestAnimationFrame(frame)};
  addEventListener('deviceorientation',e=>{if(S.tilt&&e.gamma!=null){tx=clamp(e.gamma/30,-1,1);ty=clamp((e.beta-40)/30,-1,1)}else tx=ty=0});
  function sync(){ql=S.q==='lo'?.5:S.q==='hi'?1:ql;if(S.q==='hi')cost=0;size();if(key!==S.world){T=0;LBL.length=0;RP.length=0}key=S.world;cur=WD[S.world]||WD.plain;if(dens())cur.init(E);if(!S.seenW[S.world]){S.seenW[S.world]=1;if(Object.keys(WD).every(k=>S.seenW[k]))E.found('traveler');save()}
    const L=SKY.L(),wm=SKY.warm(),dk=cur.dark==null?.3:cur.dark;$('#tod').style.background=!S.tod||(WPON&&!(S.wpWorld&&S.ft.play))?'none':'linear-gradient(rgba(255,150,96,'+(wm*.22).toFixed(3)+'),rgba(255,120,110,'+(wm*.06).toFixed(3)+') 70%),linear-gradient(rgba(3,5,22,'+((1-L)*dk).toFixed(3)+'),rgba(3,5,22,'+((1-L)*dk*.5).toFixed(3)+'))';
    if(typeof PET!=='undefined')PET.reset();last=0;g.clearRect(0,0,W,H);if(!S.motion||eco){T=T||20;draw(0)}kick()}
  function ecoCheck(){let b=null;if(IS_APK)b=NJ('battery');const was=eco;eco=!!(S.eco&&b&&b.level>=0&&b.level<=20&&!b.charging);FXE.batt=b&&b.level>=0?b:null;if(was!==eco)sync()}
  return{E,sync,kick,ecoCheck,batt:null,tap(x,y){return !(S.ft&&S.ft.wtouch===0)&&dens()&&cur&&cur.tap?cur.tap(E,x,y):false},get n(){return dens()&&cur&&cur.count?cur.count():0},get kind(){return dens()?S.world:''},get ql(){return ql},get eco(){return eco},get cost(){return cost},get rp(){return RP.length},get lbl(){return LBL.map(l=>l.s)},get T(){return T},step(dt){T+=dt;draw(dt)}}})();
