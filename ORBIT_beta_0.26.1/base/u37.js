/* ── 0.28：この時間によく使うアプリ（新しい機能・初期は切）──
   ・アプリを開いた時に「平日／休日 × 3時間ごと（8つ）」の回数を数える（S.useH。端末の中だけ。通信しない）
   ・アプリ一覧の「すべて」の上に、いまの時間帯によく開くアプリを並べる（前後の時間帯は半分の重み）
   ・2回以上開いたアプリが2つ以上ある時だけ出す。当たらない時は出さない（偽らない）
   ・「使った記録」を切っていると、数えない・出さない。Studio の「使った記録を消す」で一緒に消える */
{if(FTDEF.sugg==null)FTDEF.sugg=0;if(S.ft.sugg==null)S.ft.sugg=0;if(!S.useH||typeof S.useH!=='object')S.useH={}}
const SUGB=d=>(d.getDay()===0||d.getDay()===6?8:0)+Math.floor(d.getHours()/3);
{const l0=launch;launch=function(a,from){if(a&&a.id&&S.ft.usage!==0){const h=S.useH[a.id]||(S.useH[a.id]=new Array(16).fill(0)),b=SUGB(NOWF());h[b]=Math.min(9999,(h[b]||0)+1)}return l0.apply(this,arguments)}}
function sugApps(n){const b=SUGB(NOWF()),w=b<8?0:8,i=b-w,L=[];
  for(const id in S.useH){const a=BY[id];if(!a||(S.hidden||[]).includes(id))continue;const h=S.useH[id],c=h[b]||0;if(c<2)continue;const sc=c+.5*((h[w+(i+7)%8]||0)+(h[w+(i+1)%8]||0));L.push([sc,a])}
  return L.sort((x,y)=>y[0]-x[0]).slice(0,n).map(x=>x[1])}
{const d0=drawDrawer;drawDrawer=function(){const r=d0.apply(this,arguments);if(typeof DDIRTY!=='undefined'&&DDIRTY)return r;
  const g=$('#dg');if(!g||S.ft.sugg!==1||S.ft.usage===0||$('#q input').value.trim()||(typeof DTAB!=='undefined'&&DTAB!=='all'))return r;
  const cols=S.dcols===5?5:4,A=sugApps(cols);if(A.length<2)return r;
  const cell=a=>'<div class="da" data-id="'+esc(a.id)+'"><span class="ic" style="'+icoBg(a)+'">'+icoIn(a)+'</span><em>'+esc(a.name)+'</em></div>',lb=['深夜','早朝','朝','昼前','昼','夕方','夜','夜遅く'][Math.floor(NOWF().getHours()/3)];
  g.insertAdjacentHTML('afterbegin','<div class="dh sugh">いま（'+lb+'）よく使う</div>'+A.map(cell).join('')+(g.querySelector('.dh:not(.sugh)')?'':'<div class="dh">すべて</div>'));return r}}
Object.assign(window.FX,{sugApps,SUGB});
