/* ═══ 0.29：ORBIT の設定エンジン CX（ホームと Studio の両方に入る・1つの決まり）═══
   ・設定は「探す項目」ではなく「触った物」から開く：ホームの物（時計・ドック・アイコン…）と、物の無い決まり（動き・検索…）を
     同じ「対象（T）」として持つ。ホームの編集でも Studio でも、同じ対象・同じ項目・同じ部品・同じ保存先（ob:s）
   ・入れ物（host）だけが違う：ホーム＝本物のホームを直接変える／Studio＝プレビューに映してから保存
   ・記録：取り消し・やり直し（この回）／最近変えた・お気に入り・変更の記録（ob:cx。前の ob:st から引き継ぐ） */
const CX=(()=>{
const clone=o=>o==null?o:JSON.parse(JSON.stringify(o)),esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const sp=p=>{const i=p.indexOf('.');return i<0?[p]:[p.slice(0,i),p.slice(i+1)]};
const getp=(o,p)=>{const[a,b]=sp(p);if(b==null)return o[a];return o[a]==null?undefined:o[a][b]};
const setp=(o,p,v)=>{const[a,b]=sp(p);if(b==null){if(v===undefined)delete o[a];else o[a]=clone(v);return}if(o[a]==null||typeof o[a]!=='object')o[a]={};if(v===undefined)delete o[a][b];else o[a][b]=clone(v)};
let H=null;/* 入れ物：host(o) で決める */
const v=k=>{const x=getp(H.S(),k);return x==null?H.def(k):x};
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const cnt=t=>{let n=0;const S=H.S();(S.pages||[]).forEach(p=>(p||[]).forEach(x=>{if(x&&x.t===t)n++}));(S.dock||[]).forEach(x=>{if(x&&x.t===t)n++});return n};
/* ── 名前の表 ── */
/* 0.30：日付の書き方。ホームと Studio で同じ */
const DTF={jp:'M月d日 EEEE',js:'M/d（E）',wd:'EEEE',yr:'yyyy年M月d日（E）',wa:'G年M月d日',en:'EEE, MMM d',el:'EEEEE, MMMM d',iso:'yyyy.MM.dd'};
const dtText=(f,x,d)=>{const D='日月火水木金土'[d.getDay()],W=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'][d.getDay()],M=['January','February','March','April','May','June','July','August','September','October','November','December'][d.getMonth()],p=n=>String(n).padStart(2,'0'),wa=d.getFullYear()-2018;
 const m={yyyy:d.getFullYear(),yy:p(d.getFullYear()%100),MMMM:M,MMM:M.slice(0,3),MM:p(d.getMonth()+1),M:d.getMonth()+1,dd:p(d.getDate()),d:d.getDate(),EEEEE:W,EEEE:D+'曜日',EEE:W.slice(0,3),E:D,G:wa===1?'令和元':'令和'+wa};
 return String(f==='x'?(x||DTF.jp):(DTF[f]||DTF.jp)).replace(/yyyy|yy|MMMM|MMM|MM|M|dd|d|EEEEE|EEEE|EEE|E|G/g,k=>m[k])};
const MATN={glass:'ガラス',metal:'金属',ceramic:'陶器',resin:'マット樹脂',paper:'紙',liquid:'液体',cloth:'布'};
const ACTN={none:'なし',notifs:'通知（ORBIT）',shade:'端末の通知パネル',apps:'アプリ一覧',search:'検索',world:'世界の板',scene:'次の場面',torch:'ライト',lock:'画面を消す',edit:'編集',studio:'Studio'};
const MOPN={supple:'しなやか',snappy:'きびきび',floaty:'ふわり',bouncy:'よく弾む',calm:'静か'};
const MOPV={supple:{spd:100,bounce:25,dist:100,op:0,blur:0},snappy:{spd:72,bounce:8,dist:70,op:0,blur:0},floaty:{spd:140,bounce:20,dist:130,op:0,blur:6},bouncy:{spd:110,bounce:80,dist:110,op:0,blur:0},calm:{spd:90,bounce:0,dist:40,op:.3,blur:0}};
const PERF={hq:['高品質',{q:'hi',blurFx:1,amb:'rich',motion:1,wpPar:1}],bal:['バランス',{q:'auto',blurFx:0,amb:'std',motion:1,wpPar:0}],perf:['軽さ優先',{q:'lo',blurFx:0,amb:'low',motion:1,wpPar:0}],bat:['省電力',{q:'lo',blurFx:0,amb:'off',motion:0,wpPar:0}]};
const perfOf=()=>Object.keys(PERF).find(k=>Object.entries(PERF[k][1]).every(([p,x])=>v(p)===x))||'custom';
const wname=k=>{const w=(H.worlds()||[]).find(x=>x[0]===k);return w?w[1]:k};
const ckName=()=>{const f=(H.fonts()||[]).find(x=>x[0]===v('ckFont'));return f?f[1]:v('ckFont')};
/* ── 絵（線の絵。24 の枠） ── */
const GL={date:'M5 5h14v15H5zM5 10h14M9 3v4M15 3v4M9 14h2M13 14h2',play:'M12 4l2 5.5L20 12l-6 2.5L12 20l-2-5.5L4 12l6-2.5z',wall:'M4 5h16v14H4zM4 15l5-5 4 4 3-3 4 4M15.5 8.5h.01',clock:'M12 4a8 8 0 1 0 0 16a8 8 0 1 0 0-16zM12 8v4.5l3 1.8',icon:'M8 4h8a4 4 0 0 1 4 4v8a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4V8a4 4 0 0 1 4-4z',folder:'M3 7h6.5l2 2H21v10H3z',widget:'M4 4h7v7H4zM13 4h7v4h-7zM13 10h7v10h-7zM4 13h7v7H4z',dock:'M3 16h18v4H3zM6 9h3v4H6zM10.5 9h3v4h-3zM15 9h3v4h-3z',page:'M6 3h9l4 4v14H6zM14 3v5h5M9 17h.01M12 17h.01M15 17h.01',layout:'M4 4h16v16H4zM4 10h16M10 10v10',
 glass:'M12 3.5c3.6 4.3 6 7.5 6 10.6a6 6 0 0 1-12 0C6 11 8.4 7.8 12 3.5zM9.2 14.6a2.9 2.9 0 0 0 2.6 2.6',mat:'M5 18c2-8 6-12 14-13-1 8-5 12-13 14M8 15l5-5',motion:'M3 13c3-7 6-7 9 0s6 7 9 0',haptic:'M9 4h6v16H9zM5 8v8M19 8v8',drawer:'M5 5h4v4H5zM15 5h4v4h-4zM5 15h4v4H5zM15 15h4v4h-4zM10 5h4v4h-4zM10 15h4v4h-4z',search:'M10.5 4a6.5 6.5 0 1 0 0 13a6.5 6.5 0 1 0 0-13zM15.5 15.5L20 20',gesture:'M9 11V5.5a1.5 1.5 0 0 1 3 0V11M12 10V4.5a1.5 1.5 0 0 1 3 0V11M15 10.5V6.5a1.5 1.5 0 0 1 3 0V14a6 6 0 0 1-6 6h-1a6 6 0 0 1-5-2.7L3.5 14a1.5 1.5 0 0 1 2.4-1.8L9 15V8a1.5 1.5 0 0 1 3 0',pop:'M5 13h6v7H5zM9 13V9a2 2 0 0 1 2-2h7a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-4',notif:'M6 16v-5a6 6 0 0 1 12 0v5l2 2H4zM10 21h4',auto:'M20 12a8 8 0 1 1-2.3-5.7M20 4v4h-4M12 8v4l3 2',
 backup:'M12 4v10M8 10l4 4 4-4M5 19h14',perf:'M5 17a7 7 0 1 1 14 0M12 17l4-5',privacy:'M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z',system:'M10 14a4 4 0 0 0 5.6 0l3-3a4 4 0 0 0-5.6-5.6l-1 1M14 10a4 4 0 0 0-5.6 0l-3 3a4 4 0 0 0 5.6 5.6l1-1',feats:'M7 7h10a5 5 0 0 1 0 10H7A5 5 0 0 1 7 7zM16 12h.01',preset:'M4 6h16M4 12h16M4 18h16M8 4v4M15 10v4M11 16v4',hist:'M12 7v5l3 2M4.5 12a7.5 7.5 0 1 0 2.2-5.3L4 9.5M4 5v4.5h4.5',about:'M12 4a8 8 0 1 0 0 16a8 8 0 1 0 0-16zM12 11v5M12 8h.01',
 plus:'M12 5v14M5 12h14',star:'M12 3.8l2.5 5.2 5.7.8-4.1 4 1 5.7-5.1-2.7-5.1 2.7 1-5.7-4.1-4 5.7-.8z',reset:'M4.5 12a7.5 7.5 0 1 0 2.2-5.3L4 9.5M4 5v4.5h4.5',x:'M6 6l12 12M18 6L6 18',back:'M15 5l-7 7 7 7',undo:'M9 14L4 9l5-5M4 9h10.5a5.5 5.5 0 0 1 0 11H11',redo:'M15 14l5-5-5-5M20 9H9.5a5.5 5.5 0 0 0 0 11H13',go:'M9 5l7 7-7 7',check:'M5 12.5l4.5 4.5L19 7.5',sel:'M5 12.5l3.5 3.5L15 9.5M4 4h16v16H4z',place:'M12 5v14M5 12h14M4 4h4M16 4h4M4 20h4M16 20h4',all:'M4 6h6v6H4zM14 6h6v6h-6zM4 16h6v4H4zM14 16h6v4h-6z'};
const svg=(k,cls)=>'<svg class="'+(cls||'')+'" viewBox="0 0 24 24" aria-hidden="true"><path d="'+(GL[k]||k)+'"/></svg>';
/* ═══ 対象と項目（ここが設定の正本） ═══
   項目 t：sw つまみ／seg 選ぶ（4つまでは区切り、多い時は並べて選ぶ）／rng すべらせる（hue は色の帯）／act 押す（run＝どこでも・cmd＝その入れ物の道具）／note 一言／x 専用の部品
   adv＝「もっと細かく」の中、apk＝アプリ版だけ、kw＝探す時の言い換え */
const T={};const TO=[];
const def=(id,o)=>{o.id=id;T[id]=o;TO.push(id)};
/* 0.30：世界・相棒・場面の演出は「遊びの演出」（ft.play）に分けた。初期は切。切の間は項目も目次も出さない（値は残る） */
const PLAY=()=>!!v('ft.play');
def('wall',{n:'背景',g:0,sp:1,sum:()=>(H.S().wp?'自分の画像':wname(v('world')))+(v('dyn')==='wall'?'・色は壁紙から':''),quick:['world','dyn'],rel:['glass','mat','motion'],items:[
 {t:'act',l:'自分の画像を壁紙にする',cmd:'wall:img',kw:'写真 画像 壁紙 wallpaper ぼかし 明るさ 位置',d:'選ぶ・位置・ぼかし・明るさ・ページごと'},
 {t:'x',x:'world',k:'world',l:'用意してある背景',kw:'夜空 深海 庭 電脳街 秘密基地 静か テーマ 世界'},
 {k:'dyn',t:'seg',l:'さし色',o:[['wall','壁紙から'],['pick','自分で選ぶ'],['off','素材の色']],kw:'アクセント 色 カラー'},
 {t:'act',l:'色をくわしく選ぶ',cmd:'dyn',d:'取った色の見本・明るさ・ガラスの色'},
 {k:'wpMove',t:'seg',l:'ページをめくった時の壁紙',o:[['auto','自動'],['link','いつも連動'],['fixed','動かさない']],d:'自動：横長の写真だけ動く'},
 {t:'act',l:'Android の壁紙もそろえる',cmd:'syswp',apk:1,adv:1},
 {k:'wall',t:'sw',l:'端末の壁紙を使う',apk:1,adv:1},
 {k:'tod',t:'sw',l:'朝・昼・夜で明るさが変わる',adv:1},
 {k:'bg',t:'seg',l:'背景の色',o:[[0,'夜'],[1,'夕'],[2,'霧'],[3,'墨'],[4,'極光']],adv:1},
 {k:'bgHue',t:'hue',l:'背景の色あい',adv:1},
 {k:'dynL',t:'rng',l:'さし色の明るさ',min:55,max:80,step:1,adv:1,d:'読みやすさ'}]});
def('clock',{n:'時計',g:0,sp:1,sum:()=>v('clock')?ckName()+'・'+v('ckSize')+'px':'出していません',quick:['ckFont','ckSize'],rel:['date','wall','page'],items:[
 {t:'x',x:'font',k:'ckFont',l:'時計の字',kw:'フォント 字体 書体 font'},
 {k:'ckSize',t:'rng',l:'大きさ',min:40,max:110,step:2,u:'px'},
 {k:'ckWt',t:'rng',l:'太さ',min:100,max:600,step:100,d:'字が持っている太さの中で一番近い物'},
 {k:'ckPos',t:'seg',l:'位置',o:[['l','左'],['c','中央'],['r','右']]},
 {k:'ckCol',t:'seg',l:'色',o:[['w','自動'],['a','さし色'],['c','好きな色']],re:1,d:'自動：ふだんは白、明るい背景では濃い色',kw:'カラー 時計の色'},
 {k:'ckHex',t:'col',l:'時計の色',show:()=>v('ckCol')==='c',set:x=>({ckHex:x,ckCol:'c'}),kw:'カラー 好きな色 時計の色'},
 {k:'ckH12',t:'seg',l:'時刻の書き方',o:[[0,'24時間'],[1,'12時間']]},
 {k:'ckZero',t:'sw',l:'1けたの時に 0 を付ける',d:'9:05 → 09:05'},
 {k:'ckSh',t:'rng',l:'影',min:0,max:100,step:5,u:'%',d:'明るい写真の上でも読みやすく'},
 {k:'ckAnim',t:'seg',l:'分が変わる時',o:[['none','そのまま'],['roll','数字が回る'],['fade','ふわっと']]},
 {k:'clock',t:'sw',l:'時計を出す',d:'1ページ目の上'},
 {k:'ckLs',t:'rng',l:'字の間',min:-8,max:24,step:1,adv:1},
 {k:'ckY',t:'rng',l:'上下の位置',min:-20,max:80,step:2,u:'px',adv:1}]});
def('date',{n:'日付',g:0,sp:1,sum:()=>v('ckDate')?dtText(v('dtFmt'),v('dtTxt'),new Date()):'出していません',quick:['dtFmt','dtSize'],rel:['clock'],items:[
 {k:'dtFmt',t:'seg',l:'書き方',o:()=>{const d=new Date();return Object.keys(DTF).map(k=>[k,dtText(k,'',d)]).concat([['x','自分で書く']])},re:1,kw:'フォーマット 曜日 年 英語 令和 和暦'},
 {t:'act',l:'書き方を自分で決める',run:'dtfmt',show:()=>v('dtFmt')==='x',v:()=>dtText('x',v('dtTxt'),new Date()),d:'yyyy 年・M 月・d 日・E 火・EEEE 火曜日・EEE Tue・MMM Dec'},
 {k:'dtSize',t:'rng',l:'大きさ',min:10,max:34,step:1,u:'px'},
 {k:'dtWt',t:'rng',l:'太さ',min:100,max:700,step:100},
 {k:'dtCol',t:'seg',l:'色',o:[['auto','自動'],['ck','時計と同じ'],['a','さし色'],['c','好きな色']],re:1},
 {k:'dtHex',t:'col',l:'日付の色',show:()=>v('dtCol')==='c',set:x=>({dtHex:x,dtCol:'c'}),kw:'カラー 好きな色'},
 {k:'dtFont',t:'seg',l:'字',o:[['ui','ふつうの字'],['ck','時計と同じ字']],d:'時計の字には漢字が無いので、数字と英字だけが変わります'},
 {k:'dtPos',t:'seg',l:'場所',o:[['below','時計の下'],['above','時計の上']]},
 {k:'dtGap',t:'rng',l:'時計との間',min:0,max:40,step:1,u:'px'},
 {k:'dtMore',t:'seg',l:'となりに出す物',o:[['none','なし'],['batt','電池'],['alarm','次のアラーム'],['cal','次の予定']],d:'予定はカレンダーの許可がある時だけ出ます'},
 {k:'ckDate',t:'sw',l:'日付を出す'},
 {k:'dtOp',t:'rng',l:'濃さ',min:20,max:100,step:5,u:'%',adv:1},
 {k:'dtLs',t:'rng',l:'字の間',min:-5,max:40,step:1,adv:1}]});
def('icon',{n:'アイコン',g:0,sp:1,sum:()=>({sq:'角丸',ci:'丸',ro:'四角',dr:'しずく'}[v('ish')]||'')+'・'+v('isz')+'px',quick:['isz','ish'],rel:['folder','glass','notif'],inst:'この アイコン',items:[
 {k:'isz',t:'rng',l:'大きさ',min:44,max:68,step:2,u:'px',kw:'アイコンの大きさ サイズ'},
 {k:'ish',t:'seg',l:'形',o:[['sq','角丸'],['ci','丸'],['ro','四角'],['dr','しずく']]},
 {k:'labels',t:'sw',l:'名前を出す'},
 {k:'badge',t:'sw',l:'通知の数',d:'通知へのアクセスを許可した時に出ます'},
 {k:'lsz',t:'rng',l:'名前の大きさ',min:10,max:14,step:.5,u:'px'},
 {t:'x',x:'ipack',k:'ipack',l:'アイコンパック',kw:'アイコン パック icon pack 絵'},
 {t:'act',l:'パックに無いアプリを確かめる',cmd:'icx:miss',adv:1},
 {t:'act',l:'1つずつ変えたアイコンを全部元に戻す',cmd:'icx:reset',adv:1,d:()=>'いま '+Object.keys(H.S().icx||{}).length+' 個。1つずつ変えるには、そのアイコンを選んで「アイコンを変える」',dis:()=>!Object.keys(H.S().icx||{}).length,kw:'個別 アイコンを変える 元に戻す'},
 {k:'ft.live',t:'sw',l:'ライブアイコン',d:'時計・カレンダー・音楽・通知の数をアイコンそのものに',kw:'ライブタイル 動く'},
 {k:'ltRate',t:'seg',l:'ライブの更新',o:[['auto','1分ごと'],['slow','5分ごと'],['off','止める']],adv:1},
 {k:'txz',t:'seg',l:'文字の大きさ',o:[['orbit','ORBIT の大きさ'],['sys','端末に合わせる']],d:'「端末に合わせる」は Android のフォントサイズに合わせます（アプリ版だけで効きます）',kw:'字 フォントサイズ 見やすさ 大きい文字'}]});
def('folder',{n:'フォルダ',g:0,sp:1,sum:()=>cnt('f')+'個',quick:['fd.view','fd.cols'],rel:['icon','drawer'],inst:'この フォルダ',items:[
 {k:'fd.view',t:'seg',l:'中のめくり方',o:[['scroll','スクロール'],['page','ページ']],re:1,d:'スクロール：上下に流す／ページ：左右にめくる',kw:'スライド slide 横 縦 ページ式'},
 {k:'fd.cols',t:'seg',l:'横に並べる数',o:[[3,'3'],[4,'4'],[5,'5']]},
 {k:'fd.rows',t:'seg',l:'1ページの段',o:[[2,'2'],[3,'3'],[4,'4'],[5,'5']],show:()=>v('fd.view')==='page'},
 {t:'x',x:'fdtry',l:'開いて見る'},
 {k:'fd.bg',t:'seg',l:'板',o:[['dark','濃い'],['light','明るい'],['tint','色つき'],['mat','ガラス']],d:'色つき：フォルダごとの色'},
 {k:'fd.isz',t:'rng',l:'中のアイコンの大きさ',min:70,max:130,step:5,u:'%'},
 {k:'fd.lab',t:'sw',l:'中のアプリの名前'},
 {k:'fd.op',t:'rng',l:'板の濃さ',min:30,max:100,step:2,u:'%',adv:1},
 {k:'fd.blur',t:'rng',l:'後ろのぼかし',min:0,max:30,step:1,u:'px',adv:1},
 {k:'fd.rad',t:'rng',l:'角の丸み',min:8,max:44,step:1,u:'px',adv:1},
 {k:'fd.line',t:'sw',l:'縁の線',adv:1},
 {k:'fd.nb',t:'sw',l:'上に「通知のあるアプリ」',adv:1},
 {k:'ft.folderAnim',t:'sw',l:'アイコンの場所から開く'},
 {k:'smartN',t:'seg',l:'「最近」「よく使う」に出す数',o:[[4,'4'],[8,'8'],[12,'12'],[16,'16']]},
 {k:'ft.fsc',t:'sw',l:'中に アプリの近道',d:'自撮り・新しいメモなど'},
 {k:'dHideFolder',t:'sw',l:'中のアプリを一覧に出さない',d:'検索では見つかります'},
 {k:'ft.cover',t:'sw',l:'カバー',d:'押すと決めたアプリが開き、払うとフォルダが開く'},
 {t:'act',l:'スマートフォルダを置く',cmd:'widget',d:'最近・よく使う・新しく入れた・種類'}]});
def('widget',{n:'ウィジェット',g:0,sp:1,sum:()=>cnt('w')+'個',quick:['wFrameDef','stkSwipe'],rel:['icon','page'],inst:'この ウィジェット',items:[
 {t:'act',l:'置く',cmd:'widget',d:'ORBIT の部品・Android のウィジェット・スマートフォルダ',kw:'追加 足す'},
 {k:'wFrameDef',t:'sw',l:'新しく置く物に素材の枠'},
 {t:'act',l:'すべてに枠を付ける',run:'frameAll',dis:()=>!cnt('w')},
 {t:'act',l:'すべての枠を外す',run:'frameNone',dis:()=>!cnt('w')},
 {k:'stkSwipe',t:'sw',l:'スタックを上下に払って切り替え'},
 {k:'stackSec',t:'seg',l:'スタックを自動でめくる',o:[[0,'しない'],[10,'10秒'],[30,'30秒'],[60,'1分']]},
 {k:'ft.cw',t:'sw',l:'ウィジェットエディター',adv:1},
 {t:'act',l:'新しいウィジェットを作る',cmd:'cw:new',adv:1},
 {t:'act',l:'自作ウィジェットのライブラリ',cmd:'cw:lib',adv:1}]});
def('dock',{n:'ドック',g:0,sp:1,sum:()=>v('dockOn')?v('dockN')+'個・'+({70:'低い',86:'ふつう',104:'高い'}[v('dockH')]||v('dockH')):'隠しています',quick:['dockN','dockBg'],rel:['glass','icon','page'],items:[
 {k:'dockN',t:'seg',l:'置ける数',o:[[3,'3'],[4,'4'],[5,'5'],[6,'6']],min:()=>Math.ceil(((H.S().dock)||[]).length/Math.max(1,v('dockPg')||1)),d:()=>'いま '+((H.S().dock)||[]).length+' 個。それより少なくはできません'},
 {k:'dockBg',t:'sw',l:'ドックの板'},
 {k:'dockLab',t:'sw',l:'アプリの名前を出す',d:'名前の分、ドックが少し高くなります',kw:'ラベル 名前 表示'},
 {k:'dockH',t:'seg',l:'高さ',o:[[70,'低い'],[86,'ふつう'],[104,'高い']]},
 {k:'dockB',t:'seg',l:'下からの位置',o:[[6,'下につける'],[18,'ふつう'],[40,'浮かせる'],[72,'もっと上']]},
 {k:'dockOn',t:'sw',l:'ドックを出す',d:'隠すと、その分ホームが広がります'},
 {k:'dockOp',t:'seg',l:'板の濃さ',o:[[0,'なし'],[50,'うすい'],[100,'ふつう']],adv:1},
 {k:'dockM',t:'seg',l:'横の余白',o:[[0,'なし'],[10,'ふつう'],[28,'広い']],adv:1},
 {k:'dockPg',t:'seg',l:'ドックのページ',o:[[1,'1'],[2,'2'],[3,'3']],adv:1,min:()=>Math.ceil(((H.S().dock)||[]).length/(v('dockN')||5)),d:'2つ以上は、ドックの上で横に払って切り替え'}]});
def('page',{n:'ページ',g:0,sp:1,sum:()=>((H.S().pages)||[]).length+'ページ・印は'+({dots:'点',line:'線',num:'数字',name:'名前',none:'なし'}[v('dotSt')]||''),quick:['pgFx','dotSt'],rel:['layout','wall','motion'],items:[
 {k:'pgFx',t:'seg',l:'めくる時の動き',o:[['flat','ふつう'],['depth','奥へ'],['wave','のびる'],['fade','とける'],['small','縮む']],kw:'アニメーション ページ 切り替え 効果'},
 {t:'x',x:'pages',l:'ページの一覧',kw:'足す 消す 複製 名前 並べ替え'},
 {k:'dotSt',t:'seg',l:'ページの印',o:[['dots','点'],['line','線'],['num','数字'],['name','名前'],['none','なし']]},
 {k:'pgLoop',t:'sw',l:'ループする',d:'最後の次は最初のページ'},
 {k:'dotPos',t:'seg',l:'印の場所',o:[['dock','ドックの上'],['top','画面の上']]},
 {k:'homePg',t:'seg',l:'ホームボタンで戻るページ',o:()=>((H.S().pages)||[0]).map((_,i)=>[i,(i+1)+'']),adv:1}]});
def('layout',{n:'配置',g:0,sum:()=>v('cols')+'×'+v('rows')+'・'+({classic:'クラシック',info:'インフォメーション',canvas:'キャンバス'}[v('layout')]||'クラシック'),quick:['grid','padX'],rel:['page','icon'],items:[
 {t:'x',x:'grid',k:'grid',l:'マス目',kw:'グリッド 列 行 4×6 5×5'},
 {k:'padX',t:'seg',l:'左右の余白',o:[[4,'せまい'],[10,'ふつう'],[20,'ひろい'],[30,'とても']]},
 {k:'lock',t:'sw',l:'配置をロック',d:'アイコンを動かせなくします'},
 {k:'layout',t:'seg',l:'ホームの構成',o:[['classic','クラシック'],['info','インフォ'],['canvas','キャンバス']],d:'切り替えても、ほかの構成の中身は消えません'},
 {t:'act',l:'構成をくわしく',cmd:'lay'},
 {k:'dropMode',t:'seg',l:'置く先にアイコンがある時',o:[['push','よける'],['swap','入れ替える'],['folder','フォルダ']]},
 {k:'dropFx',t:'seg',l:'置いた時',o:[['settle','すっと'],['pop','ぽん'],['glow','光る'],['ripple','波紋']]},
 {k:'gridShow',t:'sw',l:'編集中にマス目を見せる',adv:1},
 {k:'gridSt',t:'seg',l:'マス目の形',o:[['line','線'],['dot','点']],adv:1},
 {k:'gridDrag',t:'sw',l:'運んでいる間もマス目',adv:1},
 {k:'slotSty',t:'seg',l:'置き場所の印',o:[['icon','アイコンの形'],['none','出さない']],adv:1},
 {t:'act',l:'ホームの配置を最初に戻す',cmd:'lay:reset',adv:1,dng:1}]});
def('glass',{n:'Liquid Glass',g:1,sum:()=>v('lgOn')?'透け '+v('lgClear')+'・光 '+v('lgLight'):'切っています',quick:['lgClear','lgLight'],rel:['mat','wall','perf'],items:[
 {t:'x',x:'glasspv',l:'ガラスの見本'},
 {k:'lgClear',t:'rng',l:'透け具合',min:0,max:100,step:5,kw:'透明度 濃さ'},
 {k:'lgLight',t:'rng',l:'光',min:0,max:100,step:5,kw:'反射 ハイライト つや'},
 {k:'lgOn',t:'sw',l:'Liquid Glass',d:'切ると 0.27 までの見た目',kw:'ガラス 透明 liquid glass'},
 {k:'lgAdapt',t:'sw',l:'壁紙に合わせる',d:'明るい壁紙ではガラスを少し濃く'},
 {k:'lgRefr',t:'seg',l:'屈折',o:[[0,'なし'],[1,'弱'],[2,'強']],d:'背景のぼかしが入っている時だけ効きます'},
 {k:'blurFx',t:'sw',l:'背景のぼかし',d:'きれいですが重くなります',kw:'ぼかし blur'}]});
def('mat',{n:'素材と質感',g:1,hide:()=>!CXS().pref.adv,sum:()=>MATN[v('feel.mat')]||'',quick:['feel.mat','feel.hue'],rel:['glass','motion','haptic'],items:[
 {t:'x',x:'mat',k:'feel.mat',l:'素材',kw:'ガラス 金属 陶器 紙 布 液体'},
 {t:'x',x:'matpre',l:'手ざわりの一式',kw:'しっとり ぷるぷる かちっ さらり'},
 {k:'feel.hue',t:'hue',l:'色'},
 {k:'feel.r',t:'rng',l:'丸み',min:0,max:100,step:1},
 {k:'feel.sq',t:'rng',l:'押した時の沈み',min:0,max:300,step:10},
 {k:'feel.dep',t:'rng',l:'厚み・影',min:0,max:200,step:5,adv:1},
 {k:'feel.hl',t:'rng',l:'つや',min:0,max:200,step:5,adv:1},
 {k:'feel.grain',t:'rng',l:'表面の粒',min:0,max:100,step:5,adv:1},
 {k:'feel.k',t:'rng',l:'弾み（硬さ）',min:50,max:300,step:5,adv:1},
 {k:'feel.c',t:'rng',l:'粘り',min:30,max:220,step:5,adv:1}]});
def('motion',{n:'動き',g:1,sum:()=>v('ft.anim')?(MOPN[v('mo.pre')]||'自分で調整')+'・速さ '+v('mo.spd')+'%':'切っています',quick:['mo.pre','mo.spd'],rel:['haptic','perf','mat'],items:[
 {k:'mo.pre',t:'seg',l:'動きの型',o:Object.entries(MOPN),set:x=>Object.assign({'mo.pre':x},...Object.entries(MOPV[x]||{}).map(([a,b])=>({['mo.'+a]:b})))},
 {k:'mo.spd',t:'rng',l:'速さ（大きいほどゆっくり）',min:50,max:200,step:5,u:'%',set:x=>({'mo.spd':x,'mo.pre':'custom'})},
 {k:'mo.bounce',t:'rng',l:'弾み',min:0,max:100,step:5,set:x=>({'mo.bounce':x,'mo.pre':'custom'})},
 {t:'x',x:'demo',l:'動きを試す',kw:'見本 再生'},
 {k:'openFx',t:'seg',l:'アプリを開く動き',o:[['icon','アイコンから'],['fade','ふわっと'],['sys','端末まかせ']],d:'動きが二重に見える時は「端末まかせ」に（アプリ版だけで効きます）',kw:'起動 アニメーション 開く'},
 {k:'ft.anim',t:'sw',l:'アニメーション',d:'切ると動きは一瞬で終わります'},
 {k:'mo.from',t:'seg',l:'広がり方',o:[['touch','触った所から'],['center','真ん中から']]},
 {t:'act',l:'モーションエディター',cmd:'mo',d:'見本を触りながら調整'},
 {k:'mo.inertia',t:'rng',l:'慣性',min:0,max:100,step:5,adv:1,set:x=>({'mo.inertia':x,'mo.pre':'custom'})},
 {k:'mo.dist',t:'rng',l:'移動距離',min:0,max:200,step:10,u:'%',adv:1,set:x=>({'mo.dist':x,'mo.pre':'custom'})},
 {k:'mo.op',t:'rng',l:'出始めの透明度',min:0,max:.8,step:.1,adv:1},
 {k:'mo.blur',t:'rng',l:'ぼかし',min:0,max:12,step:1,u:'px',adv:1},
 {k:'mo.shadow',t:'rng',l:'影',min:0,max:100,step:5,u:'%',adv:1},
 {k:'mo.fx',t:'sw',l:'粒子（触った時の光）',adv:1}]});
def('haptic',{n:'振動',g:1,sum:()=>['なし','弱','ふつう','強'][v('hap')]||'',quick:['hap'],rel:['motion','mat'],items:[
 {k:'hap',t:'seg',l:'振動の強さ',o:[[0,'なし'],[1,'弱'],[2,'ふつう'],[3,'強']]},
 {t:'act',l:'振動を試す',run:'vibe',a:'試す'},
 {t:'note',h:'置いた時・持ち上げた時・選んだ時など、意味のある所だけで震えます。'}]});
def('drawer',{n:'アプリ一覧',g:2,sum:()=>({name:'名前順',use:'よく使う順',new:'入れた順',cat:'種類ごと'}[v('dsort')]||'')+'・'+(v('dview')==='list'?'リスト':v('dcols')+'列'),quick:['dview','dsort'],rel:['search','folder'],items:[
 {k:'dview',t:'seg',l:'表示',o:[['grid','マス目'],['list','リスト']]},
 {k:'dsort',t:'seg',l:'並び',o:[['name','名前'],['use','よく使う'],['new','入れた順'],['cat','種類']]},
 {k:'dcols',t:'seg',l:'列',o:[[4,'4'],[5,'5']]},
 {k:'ft.sugg',t:'sw',l:'この時間によく使うアプリを上に',d:'平日と休日、3時間ごとに覚えます。端末の中だけ',kw:'おすすめ 予測 時間帯'},
 {k:'ft.recent',t:'sw',l:'最近使ったアプリを上に'},
 {k:'ft.fav',t:'sw',l:'お気に入りを上に'},
 {k:'ft.newapps',t:'sw',l:'新しく入れたアプリを上に',d:'入れてから3日間'},
 {k:'dTabs',t:'sw',l:'上のタブ',d:'すべて・お気に入り・よく使う・種類・タグ'},
 {k:'ft.dIndex',t:'sw',l:'右に五十音・ABC の索引'},
 {k:'dPos',t:'seg',l:'開いた時の位置',o:[['keep','前のまま'],['top','いつも上']],adv:1},
 {k:'dFocus',t:'sw',l:'開いたらすぐ文字を打てる',adv:1},
 {t:'act',l:'隠したアプリを戻す',v:()=>((H.S().hidden)||[]).length+'個',run:'unhide',dis:()=>!((H.S().hidden)||[]).length}]});
def('search',{n:'検索',g:2,sum:()=>'ウェブ：'+({g:'Google',d:'DuckDuckGo',b:'Bing',y:'Yahoo!',off:'使わない'}[v('seng')]||''),quick:['seng','ft.hist'],rel:['drawer','privacy'],items:[
 {k:'seng',t:'seg',l:'ウェブ検索',o:[['g','Google'],['d','DuckDuckGo'],['b','Bing'],['y','Yahoo!'],['off','使わない']],d:'ブラウザが開くだけで、ORBIT は通信しません'},
 {k:'ft.hist',t:'sw',l:'検索の履歴を残す'},
 {k:'ft.calc',t:'sw',l:'計算',d:'「500×3」と打つと答え'},
 {k:'ft.sconv',t:'sw',l:'単位・通貨の換算'},
 {k:'ft.scs',t:'sw',l:'アプリの近道'},
 {k:'ft.sets',t:'sw',l:'設定・ORBIT の機能も探す'},
 {k:'ft.sact',t:'sw',l:'一番合うアプリに操作を並べる'},
 {k:'ft.tags',t:'sw',l:'タグ',d:'「#学校」でそのタグのアプリ'},
 {k:'ft.sppl',t:'sw',l:'連絡先',adv:1},
 {k:'ft.scal',t:'sw',l:'カレンダーの予定',adv:1},
 {k:'ft.smemo',t:'sw',l:'ORBIT のメモ',adv:1},
 {k:'ft.sfold',t:'sw',l:'フォルダ',adv:1},
 {t:'act',l:'検索の決めごと',cmd:'sx',d:'一番上に固定・出さない・別名',adv:1},
 {t:'act',l:'検索の履歴を消す',v:()=>((H.S().sq)||[]).length+'件',run:'clearSq',dis:()=>!((H.S().sq)||[]).length,dng:1}]});
def('gesture',{n:'ジェスチャー',g:2,sum:()=>'下へ：'+(ACTN[v('down')]||''),quick:['down','dtap'],rel:['haptic','pop','auto'],items:[
 {k:'down',t:'seg',l:'下へ払う',o:()=>['notifs','shade','search','apps','world','scene','edit','studio','none'].filter(k=>!/^(world|scene)$/.test(k)||PLAY()||v('down')===k).map(k=>[k,ACTN[k]])},
 {k:'dtap',t:'seg',l:'空いた所を2回押す',o:()=>['none','search','world','scene','torch','lock','edit','studio'].filter(k=>!/^(world|scene)$/.test(k)||PLAY()||v('dtap')===k).map(k=>[k,ACTN[k]]),d:'「画面を消す」はユーザー補助の許可が要ります'},
 {k:'pinch',t:'seg',l:'2本の指でつまむ',o:[['none','なし'],['edit','ホームの編集'],['apps','アプリ一覧'],['search','検索']],kw:'ピンチ 二本指 つまむ'},
 {t:'act',l:'感じを試して調整する',cmd:'gs',d:'長押しの時間・払う距離と速さ'},
 {t:'note',h:'上へ払う＝アプリ一覧／左右＝ページ／空いた所を長押し＝編集 は決まっています。Android の「戻る」は横取りしません。'}]});
def('pop',{n:'ポップアップ',g:2,sum:()=>[v('ft.pop')?'ポップアップ':'',v('ft.shutter')?'シャッター':''].filter(Boolean).join('・')||'切っています',quick:['ft.pop','popSz'],rel:['icon','gesture'],items:[
 {k:'ft.pop',t:'sw',l:'ポップアップ',d:'アイコンの場所から開く小さな板'},
 {k:'ft.shutter',t:'sw',l:'シャッター',d:'アイコンから情報の板が広がる'},
 {k:'popSz',t:'seg',l:'板の大きさ',o:[['s','小'],['m','中'],['l','大']]},
 {k:'popDir',t:'seg',l:'開く向き',o:[['auto','空いている方'],['up','上'],['down','下']]},
 {k:'popBg',t:'seg',l:'板の見た目',o:[['glass','ガラス'],['solid','濃い'],['light','明るい']]},
 {k:'popOp',t:'rng',l:'板の濃さ',min:40,max:100,step:2,u:'%',adv:1},
 {k:'popRad',t:'rng',l:'角の丸み',min:8,max:40,step:1,u:'px',adv:1},
 {t:'note',h:'アプリごとの動き（押す・払う・2回押す）は、そのアイコンを選んで「この アイコン」から。'}]});
def('notif',{n:'通知',g:2,sum:()=>v('badge')?'数を出す':'数を出さない',quick:['badge','bdCol'],rel:['icon','privacy'],items:[
 {k:'badge',t:'sw',l:'アイコンに通知の数'},
 {k:'bdCol',t:'seg',l:'数の色',o:[['red','赤'],['orange','橙'],['ac','さし色'],['blue','青'],['green','緑'],['white','白']],kw:'バッジ'},
 {k:'bdShape',t:'seg',l:'数の形',o:[['pill','丸'],['sq','角丸'],['dot','点だけ']],kw:'バッジ'},
 {k:'bdSize',t:'rng',l:'数の大きさ',min:70,max:140,step:5,u:'%',kw:'バッジ'},
 {k:'bdPos',t:'seg',l:'数の場所',o:[['tr','右上'],['tl','左上']],adv:1},
 {k:'bdRing',t:'sw',l:'数に白いふち',adv:1},
 {t:'x',x:'perm',p:'notif',l:'通知へのアクセス'},
 {t:'act',l:'ORBIT のアプリ情報を開く',run:'appinfo',apk:1,adv:1,d:'許可が灰色の時：︙ →「制限付き設定を許可」'}]});
def('auto',{n:'自動切り替え',g:2,sum:()=>v('auto.on')?(v('auto.lock')?'固定中':(((H.S().auto)||{}).rules||[]).length+'個の決まり'):'切っています',quick:['auto.on'],rel:['gesture','backup'],items:[
 {k:'auto.on',t:'sw',l:'自動切り替え',d:'入れた時だけ働きます。初期は切'},
 {k:'auto.lock',t:'sw',l:'いまの場面で固定'},
 {t:'x',x:'rules',l:'切り替えの決まり',kw:'時刻 充電 朝 夜 イヤホン'},
 {t:'act',l:'決まり・モード・履歴を開く',cmd:'auto'},
 {t:'act',l:'場面を作る・直す',cmd:'world:more',d:'ホームの見た目をまとめて覚え、決まりで切り替えます',kw:'シーン'}]});
def('backup',{n:'控え',g:3,sum:()=>bk2().length+'個・毎日'+(v('autoBk')?'取る':'取らない'),quick:['autoBk'],rel:['hist','preset'],items:[
 {k:'autoBk',t:'sw',l:'毎日の控え',d:'配置を1日1つ、7日分。端末の中だけ'},
 {t:'x',x:'backup',l:'控え',kw:'復元 戻す 書き出し 読み込み エクスポート インポート'}]});
def('preset',{n:'一式',g:3,sum:()=>((H.S().presets)||[]).length+'個の自作',rel:['mat','glass','wall'],items:[
 {t:'x',x:'presets',l:'プリセット',kw:'プリセット テーマ 一式 まとめて'}]});
def('perf',{n:'軽さ',g:3,sum:()=>(PERF[perfOf()]||['カスタム'])[0],quick:['blurFx'],rel:['glass','motion'],items:[
 {t:'x',x:'perfmode',l:'モード'},
 {k:'blurFx',t:'sw',l:'板のぼかし',d:'きれいですが重くなります'},
 {k:'motion',t:'sw',l:'背景を動かす'},
 {k:'q',t:'seg',l:'背景の描画',o:[['auto','おまかせ'],['hi','きれい'],['lo','軽い']]},
 {k:'eco',t:'sw',l:'電池が20%以下なら背景を止める'},
 {k:'tilt',t:'sw',l:'端末の傾きで奥行き',adv:1,d:'センサーを使います'},
 {t:'act',l:'動きの軽さを測る',cmd:'pm',adv:1}]});
def('privacy',{n:'プライバシー',g:3,sum:()=>'外へは何も送りません',rel:['system','notif'],items:[
 {t:'note',h:'ORBIT はインターネットの許可を持っていません。使い方・通知・壁紙は<b>この端末の中だけ</b>。'},
 {k:'ft.usage',t:'sw',l:'使ったアプリを記録する',d:'「よく使う」「最近」「この時間に」に使います'},
 {t:'act',l:'使った記録を消す',v:()=>Object.keys((H.S().use)||{}).length+'件',run:'clearUse',dis:()=>!Object.keys((H.S().use)||{}).length,dng:1},
 {t:'act',l:'見つけた物の記録を消す',v:()=>Object.keys((H.S().found)||{}).length+'件',run:'clearFound',dis:()=>!Object.keys((H.S().found)||{}).length,dng:1},
 {t:'x',x:'perm',p:'all',l:'許可の状態'}]});
def('system',{n:'Android',g:3,sum:()=>H.apk?(H.pst().home==='orbit'?'標準のホーム':'標準のホームではありません'):'ブラウザ版',rel:['privacy','perf'],items:[
 {t:'x',x:'perm',p:'home',l:'標準のホームアプリ'},
 {t:'x',x:'jump',l:'Android の設定へ',kw:'Wi-Fi Bluetooth 画面 音 電池'}]});
def('feats',{n:'すべての機能',g:3,sum:()=>{const[a,b]=featSum();return a+' / '+b+' が ON'},rel:['preset','about'],items:[{t:'x',x:'feats',l:'機能の ON/OFF',kw:'機能 オン オフ 全部'}]});
def('play',{n:'遊びの演出',g:3,sum:()=>PLAY()?'出しています':'切っています',quick:['ft.play'],rel:['wall','motion'],items:[
 {k:'ft.play',t:'sw',l:'遊びの演出を使う',re:1,d:'背景で動く星や泡、相棒、小さな秘密。切っても、前に決めた物は残ります',kw:'世界 相棒 場面 秘密'},
 {t:'act',l:'世界の中身',cmd:'world:more',show:PLAY,d:'置く物・自分の世界・場面',kw:'場面 シーン 自分の世界'},
 {k:'amb',t:'seg',l:'背景の動きの量',show:PLAY,o:[['off','なし'],['low','少し'],['std','ふつう'],['rich','多め']]},
 {k:'ft.world',t:'sw',l:'世界の演出',show:PLAY,d:'星・泡・草など背景の物'},
 {k:'pet',t:'sw',l:'相棒',show:PLAY,d:'ホームの中を歩く小さな住人。世話は要りません'},
 {k:'petForm',t:'seg',l:'相棒の姿',show:PLAY,o:[['orb','ひかり'],['drop','しずく'],['star','ほし'],['kodama','こだま'],['mech','からくり'],['jelly','くらげ']]},
 {k:'wpWorld',t:'sw',l:'自分の壁紙の上にも世界を重ねる',show:PLAY},
 {k:'ft.wtouch',t:'sw',l:'世界の物に触れる',show:PLAY},
 {k:'ft.secrets',t:'sw',l:'小さな秘密',show:PLAY},
 {k:'spd',t:'rng',l:'背景の動きの速さ',min:30,max:200,step:5,u:'%',show:PLAY},
 {k:'season',t:'seg',l:'季節',show:PLAY,o:[['auto','暦どおり'],['spring','春'],['summer','夏'],['autumn','秋'],['winter','冬']]},
 {k:'wx',t:'seg',l:'天気（自分で選ぶ）',show:PLAY,o:[['none','なし'],['rain','雨'],['snow','雪'],['fog','霧']],d:'実際の天気ではありません（通信しないため）'},
 {k:'tr',t:'seg',l:'場面の切り替え',show:PLAY,o:[['light','光'],['depth','奥へ'],['grain','粒'],['curtain','幕'],['none','なし']]},
 {k:'trSpd',t:'rng',l:'切り替えの速さ',min:50,max:200,step:10,u:'%',show:PLAY},
 {k:'trHue',t:'rng',l:'切り替えの光の色',min:-1,max:359,step:1,show:PLAY,f:x=>x<0?'さし色':x},
 {k:'trGrain',t:'rng',l:'切り替えの粒の量',min:40,max:320,step:10,show:PLAY}]});
def('hist',{n:'変更の記録',g:3,sum:()=>{const h=CXS().hist;return h.length?h.length+' 回分':'まだありません'},rel:['backup'],items:[{t:'x',x:'hist',l:'変更の記録',kw:'履歴 戻す 前'}]});
def('about',{n:'このアプリ',g:3,sum:()=>'案内・初期化・記録',rel:['feats','backup'],items:[
 {t:'act',l:'使い方の案内をもう一度',cmd:'onb'},
 {k:'ft.hints',t:'sw',l:'初めての操作に一言そえる'},
 {k:'ft.undo',t:'sw',l:'動かした後に「元に戻す」を出す'},
 {t:'act',l:'設定だけを初期値に戻す',run:'resetSettings',d:'配置・フォルダ・場面・壁紙は残します',dng:1},
 {t:'x',x:'cxpref',l:'設定の出し方'},
 {t:'x',x:'crash',l:'困った時の記録'},
 {t:'x',x:'aboutv',l:'この版'}]});
/* グループ（目次の分け方）：ホームの上にある物／見た目と感触／ふるまい／しくみ */
const GRP=[['ホームの上','触って選べます'],['見た目と感触',''],['ふるまい',''],['しくみ','']];
/* すべての機能（ON/OFF だけの一覧。データは消えない） */
const FEATS=[['見た目',[['lgOn','Liquid Glass'],['clock','時計'],['dockOn','ドック'],['labels','アイコンの名前'],['ckDate','日付'],['dockLab','ドックの名前'],['badge','通知の数'],['tod','朝・昼・夜で明るさが変わる'],['blurFx','板のぼかし'],['ft.live','ライブアイコン']]],
 ['操作',[['ft.recent','一覧：最近使った'],['ft.sugg','一覧：この時間によく使う'],['ft.fav','一覧：お気に入り'],['ft.newapps','一覧：新しく入れた'],['ft.calc','検索：計算'],['ft.scs','検索：アプリの近道'],['ft.sets','検索：設定・機能'],['ft.hist','検索の履歴'],['ft.fsc','フォルダの近道'],['ft.pop','ポップアップ'],['ft.cover','カバー'],['ft.shutter','シャッター'],['ft.undo','動かした後の「元に戻す」'],['ft.hints','初めての一言']]],
 ['動き',[['ft.anim','アニメーション'],['ft.folderAnim','フォルダの開く動き'],['motion','背景を動かす'],['wpPar','ページめくりで壁紙がいつも動く'],['tilt','傾きで奥行き']]],
 ['管理',[['ft.usage','使ったアプリの記録'],['auto.on','自動切り替え'],['autoBk','毎日の控え'],['eco','電池が少ない時に止める']]],
 ['遊びの演出',[['ft.play','遊びの演出を使う'],['ft.world','世界の演出'],['pet','相棒'],['wpWorld','自分の壁紙に世界を重ねる'],['ft.wtouch','世界の物に触れる'],['ft.secrets','小さな秘密']]]];
/* いま出す項目か（好きな色・ページの段・遊びの演出 など、条件つきの物） */
const shown=it=>!(it.apk&&!H.apk)&&(!it.show||!!it.show());
const featSum=()=>{let a=0,b=0;FEATS.forEach(g=>g[1].forEach(([p])=>{b++;if(v(p))a++}));return[a,b]};
/* プリセット：配置には触れない。見た目と動きだけ */
const FPRE={しっとり:{mat:'ceramic',r:60,dep:120,hl:90,grain:15,k:80,c:170,sq:60,hue:16},ぷるぷる:{mat:'glass',r:100,dep:110,hl:130,grain:10,k:120,c:38,sq:240,hue:168},かちっ:{mat:'metal',r:14,dep:150,hl:160,grain:60,k:300,c:140,sq:30,hue:205},さらり:{mat:'paper',r:30,dep:50,hl:0,grain:90,k:160,c:120,sq:50,hue:4}};
const PKEYS=['world','amb','bg','bgHue','feel','ish','isz','labels','lsz','ckFont','ckWt','ckSize','ckPos','ckDate','ckLs','ckCol','ckHex','ckH12','ckZero','ckSh','ckAnim','ckY','dtFmt','dtTxt','dtSize','dtWt','dtCol','dtHex','dtFont','dtPos','dtGap','dtMore','dtOp','dtLs','clock','dockLab','pgFx','blurFx','dockBg','dockOp','tr','trSpd','hap','pet','petForm','tod','spd','rip','q','motion','ft','badge','padX','wpWorld','lgOn','lgClear','lgLight'];
const PRESETS=[['default','ORBIT',{world:'night',amb:'std',bg:0,bgHue:220,feel:{mat:'glass',r:50,dep:100,hl:100,grain:20,k:100,c:100,sq:100,hue:214},ish:'sq',isz:56,labels:1,ckFont:'outfit',ckWt:300,ckSize:68,ckPos:'l',ckCol:'w',dockBg:1,dockOp:100,tr:'light',hap:2,tod:1,q:'auto',motion:1}],
 ['minimal','Minimal',{world:'plain',amb:'low',bg:3,bgHue:220,feel:{mat:'resin',r:40,dep:60,hl:30,grain:0,k:140,c:150,sq:50,hue:220},ish:'ci',labels:0,ckFont:'inter',ckWt:200,ckSize:64,pet:0,dockBg:0,tr:'none',hap:1}],
 ['dense','Dense',{world:'plain',amb:'off',feel:{mat:'resin',r:30,dep:60,hl:30,grain:0,k:160,c:150,sq:40,hue:200},isz:48,labels:1,lsz:10.5,ckFont:'barlow-condensed',ckWt:500,ckSize:52,ckDate:1,badge:1,padX:4,tr:'none'}],
 ['glass','Glass',{world:'deep',amb:'low',feel:{mat:'glass',r:70,dep:110,hl:140,grain:10,k:100,c:90,sq:120,hue:196},blurFx:1,ckFont:'quicksand',ckWt:300,tr:'light'}],
 ['matte','Matte',{world:'plain',amb:'low',bg:3,bgHue:30,feel:{mat:'resin',r:45,dep:80,hl:20,grain:30,k:130,c:140,sq:60,hue:30},blurFx:0,ckFont:'dm-serif-display',ckWt:400,tr:'curtain'}],
 ['scifi','Sci-Fi',{world:'city',amb:'std',bg:4,bgHue:300,feel:{mat:'metal',r:14,dep:150,hl:110,grain:14,k:280,c:140,sq:30,hue:312},ckFont:'orbitron',ckWt:400,ckSize:60,tr:'grain'}],
 ['work','Work',{world:'plain',amb:'off',pet:0,feel:{mat:'paper',r:30,dep:50,hl:0,grain:60,k:160,c:130,sq:50,hue:205},isz:52,ckFont:'jetbrains-mono',ckWt:400,ckSize:56,ckDate:1,tr:'none',hap:1}],
 ['night','Night',{world:'night',amb:'low',bg:0,bgHue:240,feel:{mat:'ceramic',r:55,dep:90,hl:40,grain:15,k:90,c:150,sq:60,hue:236},ckFont:'cormorant-garamond',ckWt:300,ckSize:72,tod:1,tr:'depth'}]];
/* 平らにした形（'feel.hue' などの道）。プリセットを当てる・比べる時に使う */
const flat=o=>{const r={};Object.keys(o).forEach(k=>{if((k==='feel'||k==='ft'||k==='mo')&&o[k]&&typeof o[k]==='object')Object.keys(o[k]).forEach(s=>r[k+'.'+s]=o[k][s]);else r[k]=o[k]});return r};
const presetOn=p=>Object.entries(flat(p)).every(([k,x])=>same(v(k),x));
/* ── 項目を道（key）から引く ── */
const IT=new Map();TO.forEach(id=>T[id].items.forEach((it,i)=>{it.tid=id;it.i=i;if(it.k&&!IT.has(it.k))IT.set(it.k,it)}));
const LAB={world:'背景',ckFont:'時計の字','feel.mat':'素材',grid:'マス目',cols:'マス目（列）',rows:'マス目（行）',ipack:'アイコンパック','mo.pre':'動きの型'};
const labOf=k=>{if(LAB[k])return LAB[k];const it=IT.get(k);if(it)return it.l;const f=FEATS.flatMap(g=>g[1]).find(([p])=>p===k);return f?f[1]:k};
const tidOf=k=>{const it=IT.get(k);if(it)return it.tid;if(k==='cols'||k==='rows')return 'layout';if(/^feel\./.test(k))return 'mat';if(/^mo\./.test(k))return 'motion';if(/^lg/.test(k))return 'glass';if(/^ft\./.test(k))return 'feats';return null};
const show=(k,x)=>{if(x==null)return '—';const it=IT.get(k);if(k==='world')return wname(x);if(k==='ckFont'){const f=(H.fonts()||[]).find(y=>y[0]===x);return f?f[1]:x}if(k==='feel.mat')return MATN[x]||x;
 if(it){if(it.t==='sw')return x?'ON':'OFF';if(it.t==='seg'){const o=typeof it.o==='function'?it.o():it.o,f=(o||[]).find(([a])=>String(a)===String(x));if(f)return f[1]}if(it.t==='rng'||it.t==='hue')return fmt(it,x)}if(/^ft\./.test(k))return x?'ON':'OFF';if(typeof x==='object')return JSON.stringify(x).slice(0,24);return String(x)};
const fmt=(it,x)=>it.f?it.f(x):(Math.round(x*10)/10)+(it.u||'');
/* ═══ 記録（ob:cx）：お気に入り・最近・変更の記録。前の Studio の ob:st から一度だけ引き継ぐ ═══ */
let CXD=null;
function CXS(){if(CXD)return CXD;try{CXD=JSON.parse(localStorage.getItem('ob:cx'))||null}catch(_){CXD=null}
 if(!CXD){CXD={v:1,fav:[],rec:[],hist:[],pref:{}};try{const o=JSON.parse(localStorage.getItem('ob:st'))||{};(o.fav||[]).forEach(f=>{if(typeof f==='string'&&!/^l:/.test(f)&&!CXD.fav.includes(f))CXD.fav.push(f)});(o.rec||[]).forEach(r=>{if(r&&r.k)CXD.rec.push({k:r.k,at:r.at||0})});(o.hist||[]).forEach(h=>{if(h&&Array.isArray(h.ch))CXD.hist.push({at:h.at||0,ch:h.ch,src:'studio'})});if(o.adv)CXD.pref.adv=1;if(o.pv===0)CXD.pref.pv=0}catch(_){}cxSave()}
 CXD.fav=CXD.fav||[];CXD.rec=CXD.rec||[];CXD.hist=CXD.hist||[];CXD.pref=CXD.pref||{};return CXD}
function cxSave(){try{localStorage.setItem('ob:cx',JSON.stringify(CXD))}catch(_){}}
/* 別の入れ物（ホーム⇄Studio）で書かれた時は読み直す */
addEventListener('storage',e=>{if(e.key==='ob:cx'){CXD=null;CXS()}});
const favOn=k=>CXS().fav.includes(k);
function favToggle(k){const d=CXS();d.fav=d.fav.includes(k)?d.fav.filter(x=>x!==k):[k].concat(d.fav).slice(0,30);cxSave();return d.fav.includes(k)}
/* ═══ 変える（すべての変更はここを通る）═══
   ・1つの操作で複数の値が変わる物（動きの型・プリセット・パフォーマンス）は1つの記録にまとめる
   ・すべらせる間は、同じ項目の記録を1つに（指を離すまで） */
let UND=[],RED=[],SES={};/* SES：この回の最初の値（比べる・この回を全部戻す・変更の記録に使う） */
let LAST=null;
function put(map,opt){opt=opt||{};const S=H.S(),ch=[];
 Object.entries(map).forEach(([k,x])=>{const f=clone(getp(S,k));if(same(f,x))return;if(!(k in SES))SES[k]=f;setp(S,k,x);ch.push({k,f,t:clone(x)})});
 if(!ch.length)return false;
 if(!opt.noHist){const now=Date.now(),mg=opt.merge&&LAST&&LAST.key===opt.merge&&now-LAST.at<1500&&UND.length;
  if(mg){const e=UND[UND.length-1];ch.forEach(c=>{const o=e.ch.find(y=>y.k===c.k);if(o)o.t=c.t;else e.ch.push(c)});LAST.at=now}else{UND.push({ch,at:now});if(UND.length>80)UND.shift();LAST={key:opt.merge||null,at:now}}RED=[]}
 const d=CXS();ch.forEach(c=>{d.rec=d.rec.filter(r=>r.k!==c.k);d.rec.unshift({k:c.k,at:Date.now()})});d.rec=d.rec.slice(0,16);cxSaveSoon();
 H.apply(ch.map(c=>c.k),opt);emit('change',ch);return true}
let CXT=0;const cxSaveSoon=()=>{clearTimeout(CXT);CXT=setTimeout(cxSave,400)};
/* 1つの項目を変える（it.set がある項目は、一緒に変わる値も） */
function setItem(it,x,opt){const m=it.set?it.set(x):{[it.k]:x};return put(m,opt)}
function undo(){const e=UND.pop();if(!e)return false;const m={};e.ch.slice().reverse().forEach(c=>m[c.k]=c.f);put(m,{noHist:1,undo:1});RED.push(e);emit('hist');return true}
function redo(){const e=RED.pop();if(!e)return false;const m={};e.ch.forEach(c=>m[c.k]=c.t);put(m,{noHist:1});UND.push(e);emit('hist');return true}
/* この回で変えた所（最初と違う物だけ） */
const sesDiff=()=>Object.keys(SES).filter(k=>!same(SES[k],getp(H.S(),k)));
function sesRevert(){const m={};sesDiff().forEach(k=>m[k]=SES[k]);return put(m,{batch:1})}
/* この回を「変更の記録」に残して、新しい回を始める */
function sesEnd(src){const ks=sesDiff();if(ks.length){const d=CXS();d.hist.unshift({at:Date.now(),src:src||H.name,ch:ks.slice(0,40).map(k=>({k,f:SES[k],t:clone(getp(H.S(),k))}))});d.hist=d.hist.slice(0,30);cxSave()}SES={};UND=[];RED=[];LAST=null;emit('hist');return ks.length}
/* 初期値に戻す（対象ごと／1つ） */
const resetMap=tid=>{const m={};(T[tid]?T[tid].items:[]).forEach(it=>{if(!it.k||it.t==='x'&&!['world','font','mat','ipack'].includes(it.x))return;const d=H.def(it.k);if(d!==undefined&&!same(v(it.k),d))m[it.k]=d});if(tid==='layout'){if(v('cols')!==H.def('cols'))m.cols=H.def('cols');if(v('rows')!==H.def('rows'))m.rows=H.def('rows')}return m};
const changedIn=tid=>Object.keys(resetMap(tid)).length;
function applyPreset(p){const m={},f=flat(p);PKEYS.forEach(k=>{});Object.entries(f).forEach(([k,x])=>m[k]=x);return put(m,{batch:1})}
/* ═══ 探す ═══（ひらがな／カタカナ・大文字小文字・空白を気にしない。結果はその場で触れる部品として出す） */
const nrm=s=>String(s||'').toLowerCase().replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-96)).replace(/[\s・、。（）()「」]/g,'');
const SYN={'ふぉんと':'字','ばっじ':'通知の数','あにめ':'動き','ぶら':'ぼかし','だーく':'背景','てーま':'世界','かべがみ':'壁紙','あいこん':'アイコン','どっく':'ドック','ぐりっど':'マス目','がらす':'ガラス'};
function search(q){q=nrm(q);if(!q)return[];const qs=[q].concat(Object.entries(SYN).filter(([a])=>q.includes(a)).map(([,b])=>nrm(b)));const out=[];
 TO.forEach(id=>{const t=T[id];const tn=nrm(t.n);if(qs.some(x=>tn.includes(x)))out.push({tid:id,score:tn===q?100:60});
  t.items.forEach(it=>{if(it.t==='note'||!shown(it))return;const s=nrm((it.l||'')+' '+(typeof it.d==='string'?it.d:'')+' '+(it.kw||'')+' '+t.n),l=nrm(it.l);if(qs.some(x=>s.includes(x)))out.push({it,score:(l.startsWith(q)?50:l.includes(q)?40:20)})})});
 FEATS.forEach(([g,l])=>l.forEach(([p,n])=>{if(!IT.has(p)&&qs.some(x=>nrm(n+' 機能 '+g).includes(x)))out.push({it:{k:p,t:'sw',l:n,tid:'feats'},score:15})}));
 out.sort((a,b)=>b.score-a.score);return out.slice(0,40)}
/* ═══ 知らせ ═══ */
const LS={};const on=(t,f)=>{(LS[t]=LS[t]||[]).push(f)},emit=(t,a)=>(LS[t]||[]).forEach(f=>{try{f(a)}catch(e){console.error(e)}});
/* ═══ どこでも動く道具（run）。cmd は入れ物ごと ═══ */
const bk2=()=>{try{return JSON.parse(localStorage.getItem('ob:bk2'))||[]}catch(_){return[]}};
const RUN={
 dtfmt:()=>H.ask('日付の書き方','yyyy 年／M 月／d 日／E 火／EEEE 火曜日／EEE Tue／MMM Dec／G 令和',[['決める','p',x=>{if(x&&x.trim())put({dtTxt:x.trim().slice(0,40),dtFmt:'x'})}],['やめる','q']],v('dtTxt')||DTF.jp),
 vibe:()=>{const k=[0,.6,1,1.7][v('hap')];if(!k){H.toast('振動は「なし」です');return}H.vib(Math.round(14*k),1);setTimeout(()=>H.vib(Math.round(8*k),1),160)},
 frameAll:()=>H.edit(o=>(o.pages||[]).forEach(p=>p.forEach(x=>{if(x&&x.t==='w')x.fr=1}))),
 frameNone:()=>H.edit(o=>(o.pages||[]).forEach(p=>p.forEach(x=>{if(x&&x.t==='w')x.fr=0}))),
 unhide:()=>H.edit(o=>{o.hidden=[]}),
 clearSq:()=>H.ask('検索の履歴を消しますか？','',[['消す','w',()=>H.edit(o=>{o.sq=[]})],['やめる','q']]),
 clearUse:()=>H.ask('使った記録を消しますか？','よく使う順・最近使った・この時間によく使うアプリが最初からになります。',[['消す','w',()=>H.edit(o=>{o.use={};o.useH={}})],['やめる','q']]),
 clearFound:()=>H.ask('見つけた物の記録を消しますか？','',[['消す','w',()=>H.edit(o=>{o.found={}})],['やめる','q']]),
 appinfo:()=>{if(H.apk)H.nv('openSettings','orbit')},
 resetSettings:()=>H.ask('設定だけを初期値に戻しますか？','配置・フォルダ・場面・壁紙・プリセットは残ります。↶ で戻せます。',[['初期値にする','p',()=>{const m={};TO.forEach(id=>Object.assign(m,resetMap(id)));put(m,{batch:1})}],['やめる','q']])};
return{host:o=>{H=o},get H(){return H},T,TO,GRP,IT,FEATS,PRESETS,FPRE,PERF,PKEYS,MATN,MOPN,GL,svg,esc,clone,getp,setp,same,v,show,fmt,labOf,tidOf,flat,presetOn,perfOf,wname,ckName,cnt,
 put,setItem,undo,redo,get UND(){return UND},get RED(){return RED},get SES(){return SES},sesDiff,sesRevert,sesEnd,resetMap,changedIn,applyPreset,search,nrm,CXS,cxSave,favOn,favToggle,on,emit,RUN,bk2,featSum,dtText,DTF,shown}
})();
