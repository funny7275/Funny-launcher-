/* ── 0.17：実機の声から ──
   ・同じアプリをホームに何個でも置ける（一覧から運ぶ・「ホームに追加」）。中では1つずつ別の札（iid）で区別する
   ・フォルダ：押したフォルダの所から広がり、そこへ戻る。速く（約0.22秒）、でも流れるように。開く途中・閉じる途中に触っても崩れない
   ・最近のアプリ（タブ）で、Android 側の壁紙が見えてしまう：本人が選んだ時だけ、ORBIT の背景を Android の壁紙にも使う */
/* ---- 同じアプリを何個でも ---- */
if(S.iidN==null)S.iidN=1;
function fixIids(){const seen=new Set(),f=it=>{if(!it||it.t!=='a')return;let k=uid(it);if(seen.has(k)){it.iid=S.iidN++;k=uid(it)}seen.add(k)};(S.pages||[]).forEach(p=>p&&p.forEach(f));(S.dock||[]).forEach(f)}
{const r0=render;render=function(a,b){fixIids();return r0(a,b)}}
addHome=function(a){let done=false;for(let p=CUR;p<S.pages.length&&!done;p++){const i=S.pages[p].indexOf(null);if(i>=0){S.pages[p][i]={t:'a',id:a.id,iid:S.iidN++};done=true;CUR=p}}if(!done){S.pages.push(cells(S.pages.length));S.pages[S.pages.length-1][0]={t:'a',id:a.id,iid:S.iidN++};CUR=S.pages.length-1}save();drawer(false);setTimeout(()=>{render();goPage(CUR)},260);toast(a.name+' を置きました')};
/* ---- フォルダ：押した所から、ぱっと・流れるように ---- */
let FANIM=null,FFROM=null;
const foldIcRect=it=>{const n=ELS.get(uid(it));if(!n||!n.isConnected)return null;const ic=$('.ic',n)||n,R=n.getBoundingClientRect();return ic===n?R:{left:R.left+ic.offsetLeft,top:R.top+ic.offsetTop,width:ic.offsetWidth,height:ic.offsetHeight}};
openFolder=function(it){const bx=$('#fbox'),f=$('#fold');if(FANIM){FANIM.forEach(a=>a.cancel());FANIM=null}bx.getAnimations().forEach(a=>a.cancel());f.getAnimations().forEach(a=>a.cancel());
  FO=it;$('#fname').value=it.name||'フォルダ';drawFolder();f.style.display='block';f.style.pointerEvents='';bx.style.setProperty('--fh',it.hue!=null?it.hue:S.feel.hue);
  const r=foldIcRect(it);FFROM=r;if(RM||S.ft.folderAnim===0||!r){f.animate([{opacity:0},{opacity:1}],{duration:RM?0:120});return}
  /* 動かす前の本当の位置（transform を外して測る） */
  const b=bx.getBoundingClientRect(),cx=r.left+r.width/2-(b.left+b.width/2),cy=r.top+r.height/2-(b.top+b.height/2),s=Math.max(.1,r.width/b.width),d=MO.d(230);
  FANIM=[f.animate([{backgroundColor:'rgba(0,0,0,0)',backdropFilter:'blur(0px)'},{}],{duration:d*.8,easing:'ease-out'}),
    bx.animate([{transform:'translate(-50%,-50%) translate('+cx+'px,'+cy+'px) scale('+s+','+Math.max(.1,r.height/b.height)+')',borderRadius:'28%',opacity:.6},{transform:'translate(-50%,-50%)',borderRadius:'30px',opacity:1}],{duration:d,easing:'cubic-bezier(.16,.92,.22,1.03)'})];
  [...$('#fg').children].forEach((n,i)=>FANIM.push(n.animate([{opacity:0,transform:'scale(.6) translate('+(-cx*.15)+'px,'+(-cy*.15)+'px)'},{opacity:1,transform:'none'}],{duration:d*.9,delay:d*.25+Math.min(i,12)*14,easing:'cubic-bezier(.2,.9,.3,1.05)',fill:'backwards'})))};
closeFolder=function(){if(!FO)return false;const it=FO;FO=null;menuOff();const bx=$('#fbox'),f=$('#fold'),r=foldIcRect(it)||FFROM;if(FANIM){FANIM.forEach(a=>a.cancel());FANIM=null}bx.getAnimations().forEach(a=>a.cancel());
  if(RM||S.ft.folderAnim===0||!r){f.style.display='none';return true}const b=bx.getBoundingClientRect(),cx=r.left+r.width/2-(b.left+b.width/2),cy=r.top+r.height/2-(b.top+b.height/2),d=MO.d(170);
  bx.animate([{transform:'translate(-50%,-50%)',opacity:1},{transform:'translate(-50%,-50%) translate('+cx+'px,'+cy+'px) scale('+Math.max(.1,r.width/b.width)+','+Math.max(.1,r.height/b.height)+')',borderRadius:'28%',opacity:0}],{duration:d,easing:'cubic-bezier(.4,0,.2,1)'});
  f.style.pointerEvents='none';const a=f.animate([{opacity:1},{opacity:0}],{duration:d,easing:'ease-in'});FANIM=[a];a.onfinish=()=>{if(!FO){f.style.display='none';f.style.pointerEvents=''}};return true};
/* ---- Android 側の壁紙もそろえる（本人が選んだ時だけ） ---- */
if(!S.sysWp)S.sysWp='ask';DEFS.sysWp='ask';
async function sysWpImage(){const dpr=Math.min(2,window.devicePixelRatio||1),w=Math.round(W*dpr),h=Math.round(H*dpr),c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');
  if(S.wp||(S.pwp&&S.pwp[CUR])){const u=await IDB.get(wpId());if(!u)return null;const im=new Image();im.src=typeof u==='string'?u:URL.createObjectURL(u);await new Promise((ok,ng)=>{im.onload=ok;im.onerror=ng});const k=Math.max(w/im.width,h/im.height);x.drawImage(im,(w-im.width*k)/2,(h-im.height*k)/2,im.width*k,im.height*k)}
  else{x.fillStyle=getComputedStyle($('#home')).backgroundColor||'#000';if(x.fillStyle==='rgba(0, 0, 0, 0)')x.fillStyle='#000';x.fillRect(0,0,w,h);$('#home').querySelectorAll('canvas').forEach(cv=>{const r=cv.getBoundingClientRect();if(r.width&&getComputedStyle(cv).display!=='none')try{x.drawImage(cv,r.left*dpr,r.top*dpr,r.width*dpr,r.height*dpr)}catch(_){}})}
  return c.toDataURL('image/jpeg',.9)}
async function sysWpSync(which,quiet){if(!IS_APK||!NV.setSysWallpaper){if(!quiet)toast('アプリ版で、Android の壁紙にも使えます');return}const u=await sysWpImage();if(!u){toast('背景を作れませんでした');return}NJ('setSysWallpaper',u,which);if(!quiet)toast('Android の壁紙にしています…')}
function sysWpAsk(){let o=$('#ladd');if(o)o.remove();o=el('<div id="ladd" class="lsh"><div class="lsb"><h3>Android の壁紙もそろえますか？</h3><p class="pd">「最近のアプリ（タブ）」の画面や、アプリを開く・閉じる時に見える後ろの壁紙は、ORBIT ではなく Android 側の壁紙です。ORBIT の背景と同じ物にすると、つなぎ目が分からなくなります。<br>ORBIT の世界の時は、いま見えている絵を1枚にして使います。</p><button class="lrow" data-w="1"><b>ホーム画面だけそろえる</b><small>ロック画面はそのまま</small></button><button class="lrow" data-w="3"><b>ホームとロック画面の両方</b></button><button class="lrow" data-w="0"><b>そろえない</b><small>あとで ホームの設定 → 「Android の壁紙もそろえる」から変えられます</small></button><label class="lf ck"><input type="checkbox" data-auto checked> これからは、ORBIT の背景を変えた時に聞かずにそろえる</label></div></div>');$('#app').appendChild(o);
  o.addEventListener('click',e=>{const b=e.target.closest('[data-w]');if(e.target===o){o.remove();return}if(!b)return;const w=+b.dataset.w,au=$('[data-auto]',o).checked;o.remove();if(!w){S.sysWp='no';save();return}S.sysWp=au?(w===3?'both':'home'):'ask';save();sysWpSync(w)})}
{const u0=wpUse;wpUse=function(id){const r=u0(id);if(!IS_APK)return r;if(S.sysWp==='home'||S.sysWp==='both')setTimeout(()=>sysWpSync(S.sysWp==='both'?3:1,true),800);else if(S.sysWp==='ask')setTimeout(sysWpAsk,900);return r}}
{const o0=ORBIT_N.on;ORBIT_N.on=function(t,j){const r=o0(t,j);if(t==='syswp'){const ok=j&&(typeof j==='string'?JSON.parse(j):j).ok;toast(ok?'Android の壁紙もそろえました':'Android の壁紙を変えられませんでした')}return r}}
{const s0=settings;settings=function(){s0();const b=$('#sbox');if(b&&!$('[data-syswp]',b)){const r=el('<div class="grp"><button class="row" data-syswp><span>Android の壁紙もそろえる<small>最近のアプリ（タブ）の画面で見える壁紙を、ORBIT の背景と同じにする（'+({ask:'変えた時に聞く',home:'ホームを自動で',both:'ホームとロックを自動で',no:'そろえない'}[S.sysWp])+'）</small></span></button></div>');b.appendChild(r)}}}
$('#sbox').addEventListener('click',e=>{if(e.target.closest('[data-syswp]')){e.stopPropagation();closeSheet();setTimeout(sysWpAsk,250)}},true);
{const c0=runCmd;runCmd=function(){let c=null;try{c=localStorage.getItem('ob:cmd')}catch(_){}if(c==='wp:sys'){try{localStorage.removeItem('ob:cmd')}catch(_){}setTimeout(sysWpAsk,300);return}return c0()}}
Object.assign(window.FX,{fixIids,sysWpImage,sysWpAsk,sysWpSync});
