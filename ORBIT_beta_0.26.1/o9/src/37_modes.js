/* 総合進化 6：生活のモード（場面を広げる＝星系とつながる）・大事な通知・使い方・今日の軌跡・いまの輪・テーマ・書き出しに壁紙 */
/* ---- モード：場面に「ゲーム・勉強・仕事」を足し、場面ごとに 星系・見せるアプリの種類・自動で入る時間 を決められる ---- */
SCENES.push(['game', 'ゲーム', '遊', '通知の数を隠す・ゲームを前に', 'おやすみモード'], ['study', '勉強', '学', '通知の数を隠す・学習と道具だけ', ''], ['work', '仕事', '仕', '仕事と連絡を前に', '']);
Object.assign(SCSET, { game: { bright: 100, quiet: 1, one: 0, motion: 'normal' }, study: { bright: 100, quiet: 1, one: 0, motion: 'calm' }, work: { bright: 100, quiet: 0, one: 0, motion: 'normal' } });
const MODE0 = { game: { cats: ['ゲーム', 'エンタメ', 'ツール'] }, study: { cats: ['学習', 'ツール'] }, work: { cats: ['仕事', 'ツール'] }, sleep: { auto: [23, 7] } };
if (!S.modeX || typeof S.modeX !== 'object') S.modeX = cp(MODE0);
const mX = k => (S.modeX || {})[k] || {};
const modeCats = () => { const k = S.ctl.scene; return k && k !== 'normal' && S.modeOn !== 0 ? (mX(k).cats || null) : null };
/* 見せるアプリの種類を絞る（ホームだけ。GALAXY と検索は全部のまま） */
{ const h0 = homeIds; homeIds = () => { const L0 = h0(), C = modeCats(); if (!C || !C.length) return L0; const f = L0.filter(id => { const a = appBy(id); return a && (C.includes(a.cat) || (S.ntPri || []).includes(id) || a.id === 'ORBIT 設定') }); return f.length >= 3 ? f : L0 } }
{ const s0 = setScene; setScene = function (k) { const prev = S.ctl.scene; s0.apply(this, arguments); const m = mX(k), i = m.sys ? S.sys.list.findIndex(c => c.id === m.sys) : -1;
  if (i >= 0 && i !== S.sys.cur) setTimeout(() => sysGo(i), 160); else if (prev !== k) { emit('state', 'layout'); modeFx(k) } modeChip() } }
function modeFx(k) { if (still()) return; const sc = SCENES.find(s => s[0] === k); if (!sc) return; const w = el('<div class="md-fx" aria-hidden="true"><b>' + sc[2] + '</b><small>' + sc[1] + '</small></div>'); APP.appendChild(w); w.animate([{ opacity: 0, transform: 'scale(.6)' }, { opacity: 1, transform: 'scale(1)', offset: .3 }, { opacity: 0, transform: 'scale(1.6)' }], { duration: 900, easing: 'cubic-bezier(.2,.8,.2,1)' }).onfinish = () => w.remove() }
/* ホームの上に今のモードを小さく（押すと通常へ） */
function modeChip() { let c = $('#modechip'); const k = S.ctl.scene, sc = SCENES.find(s => s[0] === k); if (!sc || k === 'normal') { if (c) c.remove(); return }
 if (!c) { c = el('<button id="modechip"></button>'); $('#stage').appendChild(c); c.onclick = () => ask('「' + (SCENES.find(s => s[0] === S.ctl.scene) || [0, ''])[1] + '」をやめて通常に戻しますか？', '通知の数・明るさ・見せるアプリが通常に戻ります。', '通常に戻す', () => setScene('normal')) }
 c.innerHTML = '<i></i>' + sc[1] + (modeCats() ? ' ・ ' + modeCats().join('・') : '') }
/* 自動で入る時間（例：睡眠 23時〜7時）。自分で変えた時はその時間帯の間は戻さない */
function modeAuto() { const h = new Date().getHours(), key = new Date().toDateString(); const hit = SCENES.find(s => { const a = mX(s[0]).auto; return a && inR(a, h) });
 if (hit && S.ctl.scene !== hit[0] && S.modeAutoDone !== hit[0] + key + (h < 12 ? 'a' : 'p')) { S.modeAutoDone = hit[0] + key + (h < 12 ? 'a' : 'p'); S.modeAutoBy = hit[0]; setScene(hit[0]); toast('時間なので「' + hit[1] + '」にしました', { label: 'やめる', fn: () => setScene('normal') }) }
 else if (!hit && S.modeAutoBy && S.ctl.scene === S.modeAutoBy) { S.modeAutoBy = null; setScene('normal') } }
on('minute', modeAuto); setTimeout(modeAuto, 2500);
function modeSheet(k) { const sc = SCENES.find(s => s[0] === k); sheet('', (box, close) => { const draw = () => { const m = mX(k), C = m.cats || [];
  box.innerHTML = '<div class="sh-h"><b>' + sc[1] + ' の決まり</b><small>' + sc[3] + '</small></div>' +
   '<div class="ad-l">この時の星系</div><div class="ad-row">' + [['', '変えない']].concat(S.sys.list.map(c => [c.id, c.name])).map(([v, n]) => '<button class="lb' + ((m.sys || '') === v ? ' on' : '') + '" data-sys="' + v + '">' + esc(n) + '</button>').join('') + '</div>' +
   '<div class="ad-l">ホームに出すアプリの種類 <small>選ばなければ全部</small></div><div class="ad-row">' + catsAll().map(c => '<button class="lb' + (C.includes(c) ? ' on' : '') + '" data-cat="' + esc(c) + '">' + esc(c) + '</button>').join('') + '</div>' +
   '<div class="ad-l">自動で入る時間</div><div class="ad-row">' + [['', 'しない'], ['23-7', '23時〜7時'], ['22-6', '22時〜6時'], ['9-18', '9時〜18時'], ['19-22', '19時〜22時']].map(([v, n]) => '<button class="lb' + ((m.auto ? m.auto.join('-') : '') === v ? ' on' : '') + '" data-auto="' + v + '">' + n + '</button>').join('') + '</div>' +
   (sc[4] ? '<p class="wp-n">' + esc(sc[4]) + ' の切り替えはアプリ版で端末と連動します。</p>' : '') + '<button class="lb pri" data-go="1" style="width:100%;margin-top:14px">いま「' + sc[1] + '」にする</button>' };
  draw(); box.onclick = e => { const b = e.target.closest('button'); if (!b) return; const d = b.dataset, m = Object.assign({}, mX(k)), put = () => { change(sc[1] + ' の決まりを変えました', () => { S.modeX = Object.assign({}, S.modeX, { [k]: m }) }, { silent: true }); draw() };
   if (d.go) { close(); setScene(k); return } if (d.sys != null) { m.sys = d.sys || null; put() } else if (d.cat) { const C = (m.cats || []).slice(), i = C.indexOf(d.cat); i >= 0 ? C.splice(i, 1) : C.push(d.cat); m.cats = C.length ? C : null; put() } else if (d.auto != null) { m.auto = d.auto ? d.auto.split('-').map(Number) : null; put() } } }) }
function modesSheet() { sheet('<div class="sh-h"><b>モード</b><small>CONTROL の場面と同じ。押して決まりを編集</small></div>' + SCENES.filter(s => s[0] !== 'normal').map(s => { const m = mX(s[0]); return '<button class="ap-r go" data-m="' + s[0] + '"><span><b>' + s[1] + (S.ctl.scene === s[0] ? ' ・ いま' : '') + '</b><small>' + [m.sys ? '星系「' + ((S.sys.list.find(c => c.id === m.sys) || {}).name || '?') + '」' : '', m.cats ? m.cats.join('・') + ' だけ' : '', m.auto ? m.auto[0] + '時〜' + m.auto[1] + '時に自動' : ''].filter(Boolean).join(' ／ ') || s[3] + '</small></span>' + ico('chev') + '</button>' }).join(''), (box, close) => { box.onclick = e => { const b = e.target.closest('[data-m]'); if (b) { close(); modeSheet(b.dataset.m) } } }) }
/* ---- 大事な通知：静かな時・モードの時でも数を出すアプリ ---- */
if (!Array.isArray(S.ntPri)) S.ntPri = [];
function ntPriSheet() { sheet('', (box) => { const draw = () => { const apps = [...new Set(S.nt.items.map(n => n.app).concat(['電話', 'メッセージ']))].filter(appBy).sort((a, b) => a.localeCompare(b, 'ja'));
  box.innerHTML = '<div class="sh-h"><b>大事な通知</b><small>静かな時間・集中や睡眠のモードでも、ここで選んだアプリの数は出す</small></div><div class="ad-row">' + apps.map(a => '<button class="lb' + (S.ntPri.includes(a) ? ' on' : '') + '" data-p="' + esc(a) + '">' + esc(a) + '</button>').join('') + '</div><p class="wp-n">今は見本の通知で動いています。本物の通知はアプリ版で（通知へのアクセスを許可した時）。</p>' };
 draw(); box.onclick = e => { const b = e.target.closest('[data-p]'); if (!b) return; const a = b.dataset.p; change(S.ntPri.includes(a) ? a + ' を大事な通知から外しました' : a + ' を大事な通知にしました', () => { S.ntPri = S.ntPri.includes(a) ? S.ntPri.filter(x => x !== a) : S.ntPri.concat(a) }, { silent: true }); draw() } }) }
/* ---- 使い方（ORBIT から開いた回数。本物の記録） ---- */
const DAY = 864e5, dk0 = t => { const d = new Date(t); d.setHours(0, 0, 0, 0); return +d };
function useStats(days) { const t0 = dk0(now()) - (days - 1) * DAY, H = (S.useh || []).filter(([t]) => t >= t0), per = Array(days).fill(0), app = {}, hr = Array(24).fill(0); H.forEach(([t, id]) => { per[Math.floor((dk0(t) - t0) / DAY)]++; app[id] = (app[id] || 0) + 1; hr[new Date(t).getHours()]++ }); return { per, app: Object.entries(app).sort((a, b) => b[1] - a[1]), hr, n: H.length } }
function usageSheet() { const W = useStats(7), mx = Math.max(1, ...W.per), hm = Math.max(1, ...W.hr), T = W.per[6], Y = W.per[5];
 sheet('<div class="sh-h"><b>使い方</b><small>ORBIT から開いた回数（この端末の中だけ）。使っていた時間はアプリ版で</small></div>' +
  '<div class="us-big"><b>' + T + '</b><span>今日開いた回数<small>' + (Y ? (T >= Y ? '昨日より +' + (T - Y) : '昨日より −' + (Y - T)) : '昨日の記録なし') + '</small></span></div>' +
  '<div class="ad-l">この7日</div><div class="us-bars">' + W.per.map((v, i) => { const d = new Date(dk0(now()) - (6 - i) * DAY); return '<span><i style="height:' + Math.round(v / mx * 100) + '%"' + (i === 6 ? ' class="on"' : '') + '></i><small>' + WDJ[d.getDay()] + '</small><em>' + v + '</em></span>' }).join('') + '</div>' +
  '<div class="ad-l">よく開く時間 <small>0時〜23時</small></div><div class="us-hr">' + W.hr.map((v, h) => '<i title="' + h + '時 ' + v + '回" style="opacity:' + (v ? .2 + .8 * v / hm : .06).toFixed(2) + '"></i>').join('') + '</div><div class="us-hl"><small>0</small><small>6</small><small>12</small><small>18</small><small>23</small></div>' +
  '<div class="ad-l">よく開いたアプリ</div>' + (W.app.length ? W.app.slice(0, 6).map(([id, n]) => '<div class="us-ap"><span class="stone">' + appIco(appBy(id)) + '</span><b>' + esc((appBy(id) || { name: id }).name) + '</b><i style="--w:' + Math.round(n / W.app[0][1] * 100) + '%"></i><em>' + n + '</em></div>').join('') : '<p class="tl-e">まだ記録がありません</p>')) }
/* ---- 今日の軌跡（開いたアプリ・通知・タイマーを時間の線に） ---- */
function tlItems() { const t0 = dk0(now()), out = []; (S.useh || []).filter(([t]) => t >= t0).forEach(([t, id]) => out.push({ t, k: 'app', id, txt: (appBy(id) || { name: id }).name + ' を開いた' }));
 (S.nt.items || []).filter(n => n.t >= t0).forEach(n => out.push({ t: n.t, k: 'nt', id: n.app, txt: n.app + '：' + (n.title || n.text || '通知'), smp: 1 }));
 ((S.tools || {}).todos || []).filter(x => x.done && x.dt && x.dt >= t0).forEach(x => out.push({ t: x.dt, k: 'todo', txt: '「' + x.text + '」を済ませた' }));
 return out.sort((a, b) => b.t - a.t).slice(0, 80) }
SCSTY.timeline = [['main', '線', '今日の出来事を時間の線に']]; SCNAME.timeline = 'TIMELINE'; S.scr.timeline = 'main'; SCAX.timeline = ['y', 1];
defScreen('timeline', { render(fr) { const L0 = tlItems(), hrs = {}; L0.forEach(x => { const h = new Date(x.t).getHours(); (hrs[h] = hrs[h] || []).push(x) });
 fr.innerHTML = scLab('timeline') + '<div class="tl-hd"><b>今日の軌跡</b><small>' + new Date().toLocaleDateString('ja-JP', { month: 'long', day: 'numeric', weekday: 'short' }) + ' ・ ' + L0.length + '件</small></div><div class="scroll tl-b">' +
  (L0.length ? Object.keys(hrs).sort((a, b) => b - a).map(h => '<div class="tl-h"><b>' + h + ':00</b><div class="tl-g">' + hrs[h].map(x => '<button class="tl-i k-' + x.k + '"' + (x.k === 'app' && appBy(x.id) ? ' data-app="' + esc(x.id) + '"' : '') + '><i></i><span>' + esc(x.txt) + (x.smp ? '<em class="wt smp">見本</em>' : '') + '</span><small>' + new Date(x.t).toTimeString().slice(0, 5) + '</small></button>').join('') + '</div></div>').join('') : '<p class="tl-e" style="margin-top:80px">今日はまだ何もありません。アプリを開くとここに線が伸びます</p>') + '</div>' + scHome();
 fr.onclick = e => { const b = e.target.closest('[data-app]'); if (b) { closeScreen(true); setTimeout(() => launch(b.dataset.app), 220) } } } });
/* ---- いまの輪：この時間によく開くアプリを、中心のそばに3つ（本物の記録から。記録が少ない時は出さない） ---- */
if (S.ctxOn == null) S.ctxOn = 1;
function ctxPick() { const H = S.useh || []; if (H.length < 20) return []; const h = new Date().getHours(), t0 = now() - 30 * DAY, sc = {}; H.forEach(([t, id]) => { if (t < t0 || !appBy(id) || id === 'ORBIT 設定') return; const d = Math.min(Math.abs(new Date(t).getHours() - h), 24 - Math.abs(new Date(t).getHours() - h)); if (d <= 1) sc[id] = (sc[id] || 0) + (d ? .5 : 1) }); return Object.entries(sc).filter(x => x[1] >= 2).sort((a, b) => b[1] - a[1]).slice(0, 3).map(x => x[0]) }
function renderCtx() { let r = $('#ctxr'); const ids = S.ctxOn ? ctxPick() : []; if (!ids.length || APP.classList.contains('hw-edit')) { if (r) r.remove(); return } const c = $('#core'); if (!c) return;
 if (!r) { r = el('<div id="ctxr" aria-label="この時間によく開くアプリ"></div>'); $('#planets').before(r); r.addEventListener('click', e => { const b = e.target.closest('[data-id]'); if (b) launch(b.dataset.id, fromEl(b)) }) }
 const cx = parseFloat(c.style.left) + parseFloat(c.style.width) / 2, cy = parseFloat(c.style.top) + parseFloat(c.style.height) / 2, R0 = parseFloat(c.style.width) / 2 + 26;
 r.innerHTML = '<svg class="ctx-arc" viewBox="0 0 390 844" aria-hidden="true"><path d="M' + (cx + R0 * Math.cos(-2.6)).toFixed(1) + ' ' + (cy + R0 * Math.sin(-2.6)).toFixed(1) + ' A' + R0 + ' ' + R0 + ' 0 0 1 ' + (cx + R0 * Math.cos(-.54)).toFixed(1) + ' ' + (cy + R0 * Math.sin(-.54)).toFixed(1) + '"/></svg>' + ids.map((id, i) => { const a = -2.6 + (i + .5) * (2.06 / ids.length), x = cx + R0 * Math.cos(a), y = cy + R0 * Math.sin(a); return '<button class="stone ctx-s" data-id="' + esc(id) + '" aria-label="' + esc(appBy(id).name) + '（この時間によく開く）" style="left:' + (x - 15).toFixed(1) + 'px;top:' + (y - 15).toFixed(1) + 'px">' + appIco(appBy(id)) + '</button>' }).join('') }
on('state', renderCtx); on('minute', renderCtx); setTimeout(renderCtx, 600);
/* ---- テーマ：色・地の色・質感・時計の字・壁紙をまとめて（今の星系に） ---- */
const THEMES = [['void', '漆黒', '#E9A54B', 'black', 'flat', 'auto', { t: 'none' }], ['deep', '深海', '#5EC2E8', 'night', 'glass', 'outfit', { t: 'color', c: '#0b1220' }], ['aurora', 'オーロラ', '#7FE0B0', 'night', 'glass', 'jost', { t: 'neb' }],
 ['dune', '砂丘', '#E8B37A', 'ink', 'flat', 'mincho', { t: 'color', c: '#16100a' }], ['ember', '残り火', '#FF7A59', 'black', 'flat', 'barlow', { t: 'color', c: '#1a0d0d' }], ['lilac', '薄紫', '#C7A6FF', 'ink', 'glass', 'outfit', { t: 'color', c: '#120b18' }], ['mono', '白黒', '#F2EFE8', 'black', 'flat', 'gothic', { t: 'none' }]];
function themeApply(t) { change('テーマ「' + t[1] + '」にしました', () => { S.accent = t[2]; S.tone = t[3]; if (S.planet) S.planet.mat = t[4]; if (S.clock && FONTS[t[5]]) S.clock.font = t[5]; else if (S.clock && t[5] === 'auto') S.clock.font = 'auto'; const c = sysCur(); c.wall = Object.assign({ blur: 0, dim: .3 }, c.wall, t[6]) }); wallApply() }
function themeSheet() { sheet('<div class="sh-h"><b>テーマ</b><small>色・地の色・質感・時計の字・壁紙をまとめて。今の星系「' + esc(sysCur().name) + '」に当てる</small></div><div class="th-g">' + THEMES.map((t, i) => '<button class="th" data-t="' + i + '"><span class="th-pv" style="background:' + (t[6].t === 'color' ? 'radial-gradient(circle at 50% 20%,' + t[6].c + ',#000)' : t[6].t === 'neb' ? 'radial-gradient(circle at 30% 35%,#3a4a8a,transparent 60%),radial-gradient(circle at 75% 65%,#6a3070,transparent 60%),#030306' : '#000') + '"><b style="color:' + t[2] + '">12:34</b><i style="background:' + t[2] + '"></i></span><small>' + t[1] + '</small></button>').join('') + '</div>',
 (box, close) => { box.onclick = e => { const b = e.target.closest('[data-t]'); if (b) { close(); themeApply(THEMES[+b.dataset.t]) } } }) }
/* ---- 書き出しに壁紙の写真も ---- */
function wpAll() { const o = {}; S.sys.list.forEach(c => { try { const v = localStorage.getItem(WPK(c.id)); if (v) o[c.id] = v } catch (_) { } }); return o }
SETS.push(['scr', 'modes', 'モード（場面）の決まり', 'act', null, () => (SCENES.find(s => s[0] === S.ctl.scene) || [0, '通常'])[1], () => modesSheet(), 'もーど ばめん しゅうちゅう げーむ べんきょう しごと すいみん がいしゅつ よる じどう'],
 ['notif', 'ntPri', '大事な通知', 'act', null, () => S.ntPri.length ? S.ntPri.length + 'つ' : 'なし', () => ntPriSheet(), 'だいじ つうち ゆうせん じゅうよう'],
 ['save', 'usage', '使い方（開いた回数）', 'act', null, () => '今日 ' + useStats(1).n + '回', () => usageSheet(), 'つかいかた しようじかん かいすう とうけい'],
 ['scr', 'timeline', '今日の軌跡', 'act', null, () => '', () => { if (SC.cur) closeScreen(true); setTimeout(() => openScreen('timeline'), 260) }, 'きせき たいむらいん きょう れきし'],
 ['look', 'ctxOn', 'いまの輪（この時間によく開くアプリ）', 'sw', null, () => S.ctxOn ? 1 : 0, v => { S.ctxOn = v ? 1 : 0 }, 'いまのわ こんてきすと おすすめ じかん'],
 ['look', 'theme', 'テーマ', 'act', null, () => (THEMES.find(t => t[2] === S.accent && t[3] === S.tone) || [0, '自分で'])[1], () => themeSheet(), 'てーま いろ ぜんたい きせかえ'],
 ['save', 'bkWall', '書き出しに壁紙の写真も入れる', 'sw', null, () => S.set.bkWall ? 1 : 0, v => { S.set.bkWall = v ? 1 : 0 }, 'かきだし かべがみ しゃしん ばっくあっぷ']);
{ const b0 = apBody; apBody = function (tab) { let h = b0(tab);
  if (tab === 'look') h = apL('テーマ') + apRows([['theme', { sub: '色と質感と壁紙をまとめて' }], ['ctxOn', { sub: '中心のそばに3つ。記録が20回たまると出る' }]]) + h;
  if (tab === 'scr') h = apL('モードと記録') + apRows([['modes', { sub: '場面ごとに星系・アプリの種類・自動の時間' }], ['timeline', { sub: '今日開いたアプリと通知を時間の線に' }]]) + h;
  if (tab === 'nt') h = apRows([['ntPri', { sub: '静かな時やモードでも数を出す' }]]) + h;
  if (tab === 'save') h = apL('記録') + apRows(['usage']) + h.replace(apL('この端末'), apRows([['bkWall', { sub: '写真は大きいのでファイルも大きくなる' }]]) + apL('この端末'));
  return h } }
GACT.timeline = ['今日の軌跡', 'chart']; GACT.modes = ['モードを選ぶ', 'calm'];
{ const f0 = gFire; gFire = function (k, dir) { const a = gAct(k); if (a === 'timeline') { vib(8); openScreen('timeline'); return } if (a === 'modes') { vib(8); modesSheet(); return } return f0(k, dir) } }
on('state', modeChip); modeChip();
{ const s0 = S0; S0 = function () { const o = s0(); o.modeX = cp(MODE0); o.ntPri = []; o.ctxOn = 1; return o } }
