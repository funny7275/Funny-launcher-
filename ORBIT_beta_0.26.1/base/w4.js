/* ── 相棒：世話は要らない。歩く・立ち止まる・座る・見回す・寝る・起きる・跳ねる。世界ごとに居場所としぐさが違う ── */
const PET=(()=>{const p={x:0,y:0,vx:0,vy:0,tx:0,ty:0,st:'idle',t:0,dur:1,hop:0,joy:0,spin:0,gl:0,str:0,px:null,py:null,on:false,lk:0};
  const form=()=>S.petAuto?({night:'star',deep:'jelly',garden:'kodama',city:'mech',base:'mech',plain:'orb'}[S.world]||'orb'):S.petForm;
  const zone=()=>{const top=G.top+G.ch*.9,bot=G.dockY-40;return S.petZone==='top'?[top,H*.42]:S.petZone==='bot'?[H*.5,bot]:[top,bot]};
  const sleepy=()=>{const h=SKY.hour();return h>=23||h<5};
  const set=(st,dur)=>{p.st=st;p.t=0;p.dur=dur};
  const free=()=>{const pg=S.pages[CUR]||[],[z0,z1]=zone(),o=[];for(let i=0;i<pg.length;i++)if(!pg[i]){const c=cellXY(CUR,i),x=c.x-CUR*W+G.cw/2,y=c.y+G.ch/2;if(y>=z0-G.ch*.5&&y<=z1+G.ch*.2)o.push([x,y])}return o};
  const snapFree=q=>{const f=free();if(!f.length)return q;let b=f[0],bd=1e9;f.forEach(c=>{const d=Math.hypot(c[0]-q[0],c[1]-q[1])+Math.random()*G.cw*.8;if(d<bd){bd=d;b=c}});return[b[0]+(Math.random()-.5)*G.cw*.4,b[1]+(Math.random()-.5)*G.ch*.3]};
  const crowded=()=>{const f=free();return f.length&&!f.some(c=>Math.abs(c[0]-p.x)<G.cw*.55&&Math.abs(c[1]-p.y)<G.ch*.55)};
  function spot(){return snapFree(spot0())}
  function spot0(){const[z0,z1]=zone(),w=S.world,r=Math.random,cl=(x,y)=>[clamp(x,26,W-26),clamp(y,z0,z1)];
    if(w==='night')return cl(W*(.2+r()*.6),z0+r()*(z1-z0)*.35);
    if(w==='garden'&&S.flowers.length&&r()<.6){const f=S.flowers[Math.floor(r()*S.flowers.length)];return cl(f.x+(r()<.5?-26:26),z1)}
    if(w==='garden')return cl(30+r()*(W-60),lerp(z0,z1,.55+r()*.45));
    if(w==='base'&&WD.base.P){const P=WD.base.P,q=[[P.gear[0]+70,P.gear[1]+6],[P.radar[0]-66,P.radar[1]+10],[P.hatch[0]-22,P.hatch[1]+30],[P.g2[0]-40,P.g2[1]+30]][Math.floor(r()*4)];return cl(q[0],q[1])}
    if(w==='city'&&WD.city.y0)return cl(30+r()*(W-60),WD.city.y0-70-r()*120);
    return cl(30+r()*(W-60),z0+r()*(z1-z0))}
  function decide(E){const act=clamp(S.petAct/100,.2,2.5),w=S.world,r=Math.random();
    if(sleepy()){if(p.st!=='sleep'){const[z0,z1]=zone();p.tx=W*.8;p.ty=lerp(z0,z1,.5);set('sleep',1e9)}return}
    if(p.st==='sleep'||p.st==='nap'){p.str=1;set('wake',1.2);return}
    if(crowded()&&p.st!=='walk'){[p.tx,p.ty]=spot();set('walk',9);return}
    if(r<.02){p.spin=1;set('rare',1.6);E.found('petrare',p.x,p.y-10);return}
    if(r<.05&&SKY.L()>.6){set('nap',14+Math.random()*10);E.found('petnap');return}
    const pw=(w==='plain'?.14:w==='deep'?.5:.42)*Math.min(1.6,act);
    if(r<pw+.05){[p.tx,p.ty]=spot();set('walk',9)}else if(r<pw+.35)set('look',(2.5+Math.random()*3)/act);else if(r<pw+.62)set(w==='night'?'gaze':'sit',(5+Math.random()*7)/act);else set('idle',(2+Math.random()*3)/act)}
  function face(g,x,y,r,t,f){const sl=p.st==='sleep'||p.st==='nap',bl=sl||(t%4.3)<.13,lookx=p.st==='look'?Math.sin(p.t*1.6)*3:clamp(p.vx/36,-3,3),looky=p.st==='gaze'?-2.6:p.st==='sit'?.6:0,ex=r*.36,mech=f==='mech',expr=p.joy>0?'smile':S.petFace;
    g.fillStyle=g.strokeStyle=mech?'hsl('+hue()+' 95% 78%)':'#12141c';g.lineWidth=1.5;g.lineCap='round';[-1,1].forEach(d=>{const cx=x+d*ex+lookx,cy=y-r*.08+looky;g.beginPath();
      if(bl||expr==='sleepy'&&!p.joy){g.moveTo(cx-2.6,cy+(sl?.6:0));g.lineTo(cx+2.6,cy+(sl?.6:0));g.stroke()}else if(expr==='smile'){g.arc(cx,cy+1.4,2.5,Math.PI*1.1,Math.PI*1.9);g.stroke()}else if(expr==='sharp'){g.moveTo(cx-d*2.6,cy-1.6);g.lineTo(cx+d*2.6,cy+.4);g.stroke();g.beginPath();g.arc(cx,cy+1.2,1.5,0,TAU);g.fill()}else{g.arc(cx,cy,r*.15,0,TAU);g.fill()}});
    if(sl){g.font='600 9px sans-serif';g.textAlign='left';for(let i=0;i<2;i++){const k=((t*.35+i*.5)%1);g.globalAlpha=(1-k)*.7;g.fillStyle='#fff';g.fillText('z',x+r*.8+k*8+i*3,y-r-k*16)}g.globalAlpha=1}}
  const hue=()=>S.petHue<0?S.feel.hue:S.petHue;
  function body(g,x,y,r,t,f,sx,sy){const h=hue(),c='hsl('+h+' 86% 72%)',dk='hsl('+h+' 60% 52%)';g.save();g.translate(x,y);if(p.spin>0)g.rotate((1-p.spin)*TAU);g.scale(sx,sy);const G2=g.createRadialGradient(-r*.3,-r*.4,r*.1,0,0,r*1.25);G2.addColorStop(0,'hsl('+h+' 95% 86%)');G2.addColorStop(1,c);g.fillStyle=G2;g.beginPath();
    if(f==='drop'){g.moveTo(0,-r*1.5);g.bezierCurveTo(r*1.3,-r*.2,r,r,0,r);g.bezierCurveTo(-r,r,-r*1.3,-r*.2,0,-r*1.5)}
    else if(f==='star'){for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,rr=i%2?r*.7:r*1.28;g[i?'lineTo':'moveTo'](Math.cos(a)*rr,Math.sin(a)*rr)}g.closePath();g.lineJoin='round';g.lineWidth=r*.3;g.strokeStyle=c;g.stroke()}
    else if(f==='kodama'){g.ellipse(0,r*.06,r*1.06,r*.96,0,0,TAU);g.fill();g.beginPath();[-1,1].forEach(d=>{g.moveTo(d*r*.86,-r*.5);g.quadraticCurveTo(d*r*1.1,-r*1.55+Math.sin(t*2+d)*1.2,d*r*.26,-r*.9)});g.fill();g.fillStyle=dk;g.beginPath();g.ellipse(-r*1.05,r*.6,r*.34,r*.2,-.5+Math.sin(t*3)*.25,0,TAU)}
    else if(f==='mech'){g.roundRect(-r,-r*.9,r*2,r*1.8,r*.42);g.fill();g.strokeStyle=dk;g.lineWidth=1.4;g.beginPath();g.moveTo(0,-r*.9);g.lineTo(0,-r*1.42);g.stroke();g.fillStyle=Math.sin(t*4)>0?'#ff7a7a':dk;g.beginPath();g.arc(0,-r*1.5,2,0,TAU);g.fill();g.fillStyle='#10131c';g.beginPath();g.roundRect(-r*.74,-r*.5,r*1.48,r*.86,r*.3)}
    else if(f==='jelly'){g.ellipse(0,0,r*1.08,r*.96,0,Math.PI,TAU);g.quadraticCurveTo(0,r*.34,-r*1.08,0);g.fill();g.strokeStyle=c;g.lineWidth=2;g.lineCap='round';g.beginPath();for(let n=-1;n<=1;n++){g.moveTo(n*r*.55,r*.12);g.quadraticCurveTo(n*r*.55+Math.sin(t*2.4+n)*4,r*.7,n*r*.55+Math.sin(t*2.4+n+1)*3,r*1.2)}g.stroke();g.beginPath()}
    else g.arc(0,0,r,0,TAU);g.fill();g.restore();
    const a=S.petAcc;if(a!=='none'){g.save();g.translate(x,y);g.scale(sx,sy);const top=f==='star'?-r*1.2:f==='drop'?-r*1.35:f==='mech'?-r*.9:-r*.95;
      if(a==='hat'){g.fillStyle='#1c1e28';g.beginPath();g.roundRect(-r*.75,top-1.5,r*1.5,3,1.5);g.fill();g.beginPath();g.roundRect(-r*.46,top-r*.72,r*.92,r*.72,2);g.fill();g.fillStyle='hsl('+((h+180)%360)+' 80% 66%)';g.fillRect(-r*.46,top-4.5,r*.92,2.4)}
      else if(a==='ribbon'){g.fillStyle='#ff7fa6';const bx=r*.5,by=top+r*.22;g.beginPath();g.moveTo(bx,by);g.lineTo(bx-6,by-4.5);g.lineTo(bx-6,by+4.5);g.closePath();g.moveTo(bx,by);g.lineTo(bx+6,by-4.5);g.lineTo(bx+6,by+4.5);g.closePath();g.fill();g.beginPath();g.arc(bx,by,1.8,0,TAU);g.fill()}
      else if(a==='sprout'){g.strokeStyle='#6fc26a';g.lineWidth=1.6;g.lineCap='round';g.beginPath();g.moveTo(0,top);g.quadraticCurveTo(1,top-6,Math.sin(t*2)*1.5,top-9);g.stroke();g.fillStyle='#8fdc7e';[-1,1].forEach(d=>{g.beginPath();g.ellipse(d*4+Math.sin(t*2)*1.5,top-10,4,2.1,d*-.5,0,TAU);g.fill()})}
      else if(a==='scarf'){g.fillStyle='#ff9d4a';g.beginPath();g.roundRect(-r*.9,r*.42,r*1.8,4.4,2.2);g.fill();g.beginPath();g.roundRect(r*.36,r*.42,4,10+Math.sin(t*3)*1.5,2);g.fill()}g.restore()}}
  function draw(g,dt,T,E){const w=S.world,deep=w==='deep',sz=clamp(S.petSize/100,.5,1.8),r=12.5*sz,f=form();if(!p.on){p.on=true;[p.x,p.y]=spot();p.tx=p.x;p.ty=p.y;set('idle',1.5)}
    p.t+=dt;if(p.t>p.dur||(p.st==='walk'&&Math.hypot(p.tx-p.x,p.ty-p.y)<6)||(sleepy()&&p.st!=='sleep'&&p.st!=='walk')||(!sleepy()&&p.st==='sleep')){if(p.st==='walk'&&w==='city')p.gl=.3;decide(E)}
    const mv=p.st==='walk'||p.st==='sleep'||p.st==='go',k=(deep?1.1:2.4)*clamp(S.petSpd/100,.3,2.5),dmp=deep?1.6:2.8;if(mv||p.st==='go'){p.vx+=((p.tx-p.x)*k-p.vx*dmp)*dt;p.vy+=((p.ty-p.y)*k-p.vy*dmp)*dt}else{p.vx-=p.vx*4*dt;p.vy-=p.vy*4*dt}p.x+=p.vx*dt;p.y+=p.vy*dt;
    p.hop=Math.max(0,p.hop-dt*2.3);p.joy=Math.max(0,p.joy-dt);p.spin=Math.max(0,p.spin-dt*.9);p.gl=Math.max(0,p.gl-dt);p.str=Math.max(0,p.str-dt*1.2);
    const sp=Math.hypot(p.vx,p.vy),walk=sp>6&&!deep,step=walk?Math.abs(Math.sin(T*9)):0,sit=p.st==='sit'||p.st==='gaze'||p.st==='sleep'||p.st==='nap',hopy=Math.sin(p.hop*Math.PI)*24*(deep?.6:1),float=deep?Math.sin(T*1.1)*6:Math.sin(T*1.6)*1.6;
    const x=p.x+(p.gl>0?(Math.random()-.5)*5:0),y=p.y+float-hopy-step*3.4+(sit?2:0);let sx=1+(sit?.07:0)-step*.05+(p.hop>.8?.14:0)-p.str*.12,sy=1-(sit?.11:0)+step*.07-(p.hop>.8?.16:0)+p.str*.2+Math.sin(T*2.2)*.018;
    if(!deep){g.globalAlpha=.2*(1-hopy/40);g.fillStyle='#000';g.beginPath();g.ellipse(p.x,p.y+r+3,r*(.9-hopy/90),2.6,0,0,TAU);g.fill()}
    const sl=p.st==='sleep'||p.st==='nap',h=hue(),G2=g.createRadialGradient(x,y,2,x,y,r*3);G2.addColorStop(0,'hsla('+h+',90%,75%,'+(sl?.12:.3)+')');G2.addColorStop(1,'hsla('+h+',90%,75%,0)');g.globalAlpha=1;g.fillStyle=G2;g.beginPath();g.arc(x,y,r*3,0,TAU);g.fill();
    g.globalAlpha=sl?.72:1;if(p.gl>0){g.globalAlpha=.5;body(g,x-3,y,r,T,f,sx,sy);g.globalAlpha=.8}body(g,x,y,r,T,f,sx,sy);g.globalAlpha=1;face(g,x,y+(f==='drop'?r*.15:f==='jelly'?-r*.3:f==='mech'?-r*.02:0),r,T,f);
    if(p.spin>0)for(let i=0;i<5;i++){const a=i*TAU/5+T*3,d=r*2*(1-p.spin)+r;g.globalAlpha=p.spin;g.fillStyle='#fff';g.fillRect(x+Math.cos(a)*d-1,y+Math.sin(a)*d-1,2,2)}g.globalAlpha=1;p.px=x;p.py=y}
  return{draw,p,form,reset(){p.on=false;p.px=null},
    tap(x,y){if(!petOn()||p.px==null||Math.hypot(x-p.px,y-p.py)>30*clamp(S.petSize/100,.8,1.8))return false;p.hop=1;p.joy=1.4;if(p.st==='nap'||(p.st==='sleep'&&!sleepy()))set('wake',1);vib(8);for(let i=0;i<3;i++)FXE.E.ripple(p.px,p.py,-i*.12);return true},
    go(x,y){if(!petOn()||p.st==='sleep')return;const[z0,z1]=zone();p.tx=clamp(x,26,W-26);p.ty=clamp(y,z0,z1);set('walk',5);FXE.kick()},hop(){p.hop=1;FXE.kick()}}})();
