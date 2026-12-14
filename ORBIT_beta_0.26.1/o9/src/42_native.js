/* APK：Android のネイティブ機能とつなぐ（OrbitNative があるときだけ働く。HTML 版では何もしない）
   本物のアプリ一覧・アイコン・起動・アプリ情報・アンインストール・ショートカット・通知・使用状況・電池・ウィジェット・ホーム設定・書き出し */
const NV = window.OrbitNative || null;
function NJ(f, ...a) { if (!NV || typeof NV[f] !== 'function') return null; try { const r = NV[f](...a); return typeof r === 'string' && /^[\[{]/.test(r) ? JSON.parse(r) : r } catch (e) { if (typeof logPush === 'function') logPush('誤り', 'ネイティブ ' + f + '：' + e.message); return null } }
const NST = { home: 'unknown', notif: false, usage: false, shortcuts: false, info: null };
const ORIG = location.origin;
/* ネイティブからの知らせ */
window.ORBIT_N = {
 on(type, json) { let d = null; try { d = json ? JSON.parse(json) : null } catch (e) { } const f = NH[type]; if (f) try { f(d) } catch (e) { if (typeof logPush === 'function') logPush('誤り', 'ネイティブの知らせ ' + type + '：' + e.message) } },
 /* 戻るボタン：いちばん上の板 → 開いている画面 → 編集 → 検索 の順に閉じる。ホームでは何もしない */
 back() { if (typeof AV !== 'undefined' && AV) { closeApp(); return true } if (L.items.length) { L.back(); return true } if (SC.cur) { closeScreen(); return true } if (APP.classList.contains('hw-edit')) { hwEdit(false); return true } if (typeof SR !== 'undefined' && SR) { SR.close(); return true } return false } };
const NH = {
 resume(d) { if (d) Object.assign(NST, d); if (typeof AV !== 'undefined' && AV) closeApp(); appsSync(); ntSync(); batPoll(); awTick(true); emit('native') },
 pause() { saveS(); awTick(true) },
 home() { /* ホームボタン：全部閉じて最初の星系へ */ if (typeof AV !== 'undefined' && AV) closeApp(); L.closeAll(); if (SC.cur) closeScreen(true); if (typeof SR !== 'undefined' && SR) SR.close(); if (APP.classList.contains('hw-edit')) hwEdit(false); else if (S.sys.cur !== 0 && S.set.homeFirst !== 0) sysGo(0, -1) },
 apps() { appsSync(true) },
 notif() { ntSync() },
 'home-role'(r) { NST.home = r || NJ('homeRole') || NST.home; emit('native') },
 'launch-failed'() { if (typeof AV !== 'undefined' && AV) closeApp(); toast('このアプリを開けませんでした。消されたか止まっている時があります（長押し →「アプリ情報」で確かめられます）') },
 'uninstall-no'() { toast('このアプリは端末に最初から入っているため、アンインストールできません。「アプリ情報」から無効にできる場合があります') },
 'notif-open-no'() { toast('この通知は開けませんでした。そのアプリを直接開いてください') },
 saved(d) { if (d && d.ok) { S.lastExport = now(); saveS(); toast('書き出しました（選んだ場所に保存）') } else if (d && !d.cancel) toast('書き出せませんでした。保存場所を変えて、もう一度試してください') },
 opened(d) { if (OPENCB) { const cb = OPENCB; OPENCB = null; cb(d) } },
 widget(d) { awAdded(d) }, 'widget-long'() { if (!APP.classList.contains('hw-edit')) { vib(14); hwEdit(true) } }, 'widget-gone'(d) { if (d) { S.hw = S.hw.filter(x => x.k !== 'aw:' + d.awid); saveS(); renderHW() } },
 config() { setTimeout(() => { fit && fit(); awTick(true) }, 120) } };
let OPENCB = null;
/* ---- 本物のアプリ ---- */
/* Android の種類（ApplicationInfo.category）と名前から、ORBIT のカテゴリへ */
const ACAT = { 0: 'ゲーム', 1: 'エンタメ', 2: 'エンタメ', 3: 'エンタメ', 4: 'SNS', 5: 'エンタメ', 6: 'ツール', 7: '仕事', 8: 'ツール' };
function catGuess(o) { const p = (o.pkg + ' ' + o.name).toLowerCase(); if (ACAT[o.cat]) return ACAT[o.cat];
 if (/line|discord|twitter|instagram|facebook|messenger|whatsapp|telegram|tiktok|threads|slack|snapchat|reddit|bluesky|kakao/.test(p)) return 'SNS';
 if (/game|games|unity|epic|hoyo|mihoyo|cygames|bandai|sega|square|nintendo|supercell|riot|pubg|genshin/.test(p)) return 'ゲーム';
 if (/youtube|netflix|music|spotify|video|tv|prime|abema|tver|anime|manga|comic|kindle|podcast|radiko|niconico|disney|hulu/.test(p)) return 'エンタメ';
 if (/edu|study|duolingo|anki|dictionary|translate|classroom|quizlet|manabi|eiken|学習|辞書/.test(p)) return '学習';
 if (/office|docs|sheets|slides|mail|gmail|outlook|calendar|drive|teams|zoom|notion|meet|onedrive|dropbox|evernote|word|excel|powerpoint/.test(p)) return '仕事';
 return o.sys ? 'ツール' : 'その他' }
/* よく知られたアプリには ORBIT の線画を当てる（アイコンの形「ORBIT の線画」で使う） */
const ROLE = [['電話', /dialer|\.phone|contacts\.phone|incallui/], ['メッセージ', /messaging|\.mms|\.messages|message/], ['カメラ', /camera/], ['マップ', /maps|navigation/], ['LINE', /jp\.naver\.line|^line/], ['音楽', /music|spotify|\.audio/], ['写真', /photos|gallery|album/],
 ['時計', /deskclock|\.clock|alarm/], ['天気', /weather/], ['ブラウザ', /chrome|browser|firefox|brave|opera|\.edge/], ['メモ', /keep|notes|memo/], ['電卓', /calculator|calc/], ['設定', /^com\.android\.settings|\.settings$/], ['カレンダー', /calendar/],
 ['Discord', /discord/], ['乗換案内', /transit|norikae|jorudan|navitime/], ['本', /books|kindle|reader/], ['ゲーム', /games|playgames/]];
const roleOf = o => { const p = o.pkg.toLowerCase(); const r = ROLE.find(([, re]) => re.test(p)); return r ? r[0] : null };
let APPSIG = '';
function appsSync(force) { if (!IS_APK) return; const L0 = NJ('apps'); if (!Array.isArray(L0) || !L0.length) return; const sig = L0.map(o => o.id + o.name + (o.upd || '')).join('|'); if (!force && sig === APPSIG && APPS.some(a => a.real)) return; APPSIG = sig;
 const keep = APPS.filter(a => a.id === 'ORBIT 設定'), real = L0.map(o => ({ id: o.id, name: o.name, name0: o.name, cat: catGuess(o), cat0: catGuess(o), kana: KAT(o.name), sys: !!o.sys, work: !!o.work, pkg: o.pkg, inst: o.inst, upd: o.upd, ver: o.ver, role: roleOf(o), real: true, sample: false }));
 APPS.splice(0, APPS.length, ...keep, ...real); appSync();
 const ids = new Set(APPS.map(a => a.id)), first = !S.order.some(id => ids.has(id) && id !== 'ORBIT 設定');
 if (first) apkFirstOrder(real);
 else { const add = real.filter(a => !S.order.includes(a.id)).map(a => a.id); S.order = S.order.filter(id => ids.has(id)).concat(add); S.hidden = S.hidden.filter(id => ids.has(id)); S.dock = (S.dock || []).filter(id => ids.has(id)); S.sys.list.forEach((c, i) => { if (i === S.sys.cur) return; c.order = (c.order || []).filter(id => ids.has(id)).concat(add); c.hidden = (c.hidden || []).filter(id => ids.has(id)) }); Object.keys(S.asat || {}).forEach(k => { if (!ids.has(k)) delete S.asat[k]; else S.asat[k] = S.asat[k].filter(id => ids.has(id)) }) }
 saveS(); emit('state', 'layout') }
/* 初めて APK で開いた時：よく使う種類のアプリを前に、見本の並び・ドックを本物に置き換える */
function apkFirstOrder(real) { const pri = ['電話', 'メッセージ', 'カメラ', 'ブラウザ', '写真', 'マップ', 'LINE', '音楽', '時計', 'カレンダー', 'メモ', '天気', '電卓', '設定'];
 const head = []; pri.forEach(r => { const a = real.find(x => x.role === r && !x.work && !head.includes(x.id)); if (a) head.push(a.id) });
 const rest = real.filter(a => !head.includes(a.id)).sort((a, b) => (a.sys - b.sys) || a.name.localeCompare(b.name, 'ja')).map(a => a.id);
 S.order = ['ORBIT 設定'].concat(head, rest); S.hidden = []; S.parked = {}; S.cmds = (S.cmds || []).filter(c => !String(c).startsWith('app:')); S.use = {}; S.recent = []; S.asat = {}; S.appx = {};
 S.dock = ['電話', 'メッセージ', 'カメラ', 'ブラウザ'].map(r => (real.find(x => x.role === r && !x.work) || {}).id).filter(Boolean);
 S.sys.list.forEach(c => { c.order = S.order.slice(); c.hidden = [] }); HM.off = [];
 if (S.nt && S.nt.items) S.nt.items = S.nt.items.filter(n => !n.sample) }
/* アイコン：本物の色／本物を単色に／ORBIT の線画 */
{ const i0 = appIco; appIco = function (a) { if (!a || !a.real || S.glyph[a.id] || (S.ipack && S.ipack !== 'orbit')) return i0(a); const st = S.icoReal || 'color';
  if (st === 'line') { const p = a.role && ICN.app[a.role]; return p ? '<svg viewBox="0 0 24 24"><path d="' + p.join(' ') + '"/></svg>' : '<span class="gl">' + esc((ax(a.id).name || a.name)[0]) + '</span>' }
  return '<img class="ai-r' + (st === 'mono' ? ' mono' : '') + '" src="' + ORIG + '/icon/?id=' + encodeURIComponent(a.id) + '" alt="" decoding="async" draggable="false">' } }
/* 起動：惑星から飛び出して（離脱）→ 本物のアプリへ。戻ってきたら軌道へ帰る（帰還 = closeApp） */
{ const l0 = launch; launch = function (id, from) { const a = appBy(id); if (!IS_APK || !a || !a.real) return l0.apply(this, arguments);
  const c = from || planetCenter(id) || { x: innerWidth / 2, y: innerHeight / 2 }, r = (from && from.r) || 24;
  l0.apply(this, arguments); const v = $('#appv'); if (v) { $$('p,.cl', v).forEach(x => x.remove()); v.classList.add('real') }
  setTimeout(() => { if (!NV.launch(id, c.x - r, c.y - r, r * 2, r * 2)) { if (typeof AV !== 'undefined' && AV) closeApp(); toast('このアプリを開けませんでした。消されたか止まっている時があります（長押し →「アプリ情報」で確かめられます）') } }, still() ? 0 : 230) } }
/* アプリ情報・アンインストール・ショートカット（アプリの詳細の板） */
{ const d0 = appDetail; appDetail = function (id) { const r = d0.apply(this, arguments); const a = appBy(id); if (!IS_APK || !a || !a.real) return r;
  const box = $('.sheet:last-of-type') || $$('.sheet').pop(); if (!box) return r;
  $$('[data-d="info"],[data-d="unins"]', box).forEach(b => { b.classList.remove('apk'); b.style.borderStyle = 'solid'; const nb = b.cloneNode(true); b.replaceWith(nb); nb.onclick = e => { e.stopPropagation(); if (nb.dataset.d === 'info') NV.appInfo(id); else NV.uninstall(id) } });
  const sc = NJ('shortcuts', id); if (Array.isArray(sc) && sc.length) { const h = '<div class="ad-l">ショートカット</div><div class="ad-row">' + sc.sort((x, y) => x.rank - y.rank).slice(0, 6).map(s => '<button class="lb" data-sc="' + esc(s.sid) + '">' + esc(s.label) + '</button>').join('') + '</div>'; const tgt = $('.ad-info', box) || box.lastElementChild; tgt.insertAdjacentHTML('beforebegin', h); $$('[data-sc]', box).forEach(b => b.onclick = e => { e.stopPropagation(); L.closeAll(); NV.shortcut(id, b.dataset.sc) }) }
  else if (NST.home !== 'orbit') { const tgt = $('.ad-info', box); if (tgt) tgt.insertAdjacentHTML('beforebegin', '<p class="wp-n">ショートカット（アプリの長押しの項目）は、ORBIT をホームアプリにすると出ます。</p>') }
  return r } }
/* アプリの詳細の見本の情報 → 本物（入れた日・更新日・版） */
{ const m0 = META; META = id => { const a = appBy(id); if (!a || !a.real) return m0(id); return { inst: a.inst || 0, upd: a.upd || 0, ver: a.ver || '—', mb: null, real: 1 } } }
/* ---- 通知（通知へのアクセスを許可した時） ---- */
if (!S.ntSeen || typeof S.ntSeen !== 'object') S.ntSeen = {};
const appIdOf = (pkg, user) => { const A = APPS.filter(a => a.pkg === pkg); return (A.find(a => !a.work) || A[0] || {}).id || null };
function ntSync() { if (!IS_APK) return; NST.notif = !!NJ('notifGranted'); if (!NST.notif) { if (S.nt.items.some(n => n.sample)) { S.nt.items = S.nt.items.filter(n => !n.sample); saveS(); emit('state') } return }
 const L0 = NJ('notifs'); if (!Array.isArray(L0)) return; const prev = {}; S.nt.items.forEach(n => { if (n.key) prev[n.key] = n }); const act = new Set(L0.map(o => o.key));
 const cur = L0.map(o => { const p = prev[o.key] || {}; return { id: 'k' + o.key.length + ':' + o.key.slice(-40), key: o.key, app: appIdOf(o.pkg, o.user) || o.app, appName: o.app, pkg: o.pkg, who: o.title, text: o.text, t: o.t, read: !!p.read, pin: p.pin != null ? p.pin : false, ongoing: o.ongoing, clear: o.clear, open: o.open, later: p.later || 0, ruled: p.ruled || 0, real: 1 } });
 const hist = S.nt.items.filter(n => n.key && !act.has(n.key)).map(n => Object.assign(n, { gone: n.gone || now() })).filter(n => now() - n.gone < 3 * 864e5).slice(0, 60);
 S.nt.items = cur.concat(hist); saveS(); emit('state') }
/* SIGNAL で消す → 端末の通知も消す（消せる通知だけ）。押す → その通知を開く */
{ const d0 = ntDel; ntDel = function (ids) { if (IS_APK) ntBy(ids).forEach(n => { if (n.key && n.clear) NV.notifDismiss(n.key) }); return d0.apply(this, arguments) } }
{ const o0 = ntOpen; ntOpen = function (n, node) { if (IS_APK && n && n.key && !n.gone && n.open) { if (!n.read) { n.read = true; saveS(); emit('state') } NV.notifOpen(n.key); return } if (IS_APK && n && !appBy(n.app)) { toast('この通知のアプリは一覧にありません。アプリが消された可能性があります'); return } return o0.apply(this, arguments) } }
/* 許可がない時の SIGNAL：見本は出さず、許可の案内だけ */
{ const r0 = SCDEF.signal.render; SCDEF.signal.render = function (fr, sty) { r0.apply(this, arguments); if (!IS_APK || NST.notif) return;
  fr.insertAdjacentHTML('beforeend', '<div class="pm-card"><b>通知へのアクセスを許可すると</b><p>届いた通知がここに並び、惑星に数が付きます。中身はこの端末の中だけで使い、外へは送りません。</p><p class="sub">許可しない場合：SIGNAL は空のまま、数も付きません。ほかの機能はそのまま使えます。</p><button class="lb pri" data-pm="notif-access">許可する画面を開く</button></div>');
  $('[data-pm]', fr).onclick = () => NV.openSettings('notif-access') } }
/* ---- 使用状況（使っていた時間） ---- */
let USG = null, USGT = 0;
function usageGet() { if (!IS_APK) return null; if (USG && now() - USGT < 6e4) return USG; const u = NJ('usage', 7); USGT = now(); USG = u && u.granted ? u : null; NST.usage = !!(u && u.granted); return USG }
const fmtMs = ms => { const m = Math.round(ms / 6e4); return m < 60 ? m + '分' : Math.floor(m / 60) + '時間' + (m % 60 ? m % 60 + '分' : '') };
{ const u0 = usageSheet; usageSheet = function () { u0.apply(this, arguments); if (!IS_APK) return; const box = $$('.sheet').pop(); if (!box) return; const U = usageGet();
  if (!U) { box.insertAdjacentHTML('beforeend', '<div class="pm-card in"><b>使っていた時間も見るには</b><p>Android の「使用状況へのアクセス」を許可すると、アプリごとに前に出ていた時間が分かります。</p><p class="sub">許可しない場合：ORBIT から開いた回数だけを数えます。</p><button class="lb pri" data-pm="usage">許可する画面を開く</button></div>'); $('[data-pm]', box).onclick = () => NV.openSettings('usage'); return }
  const T = U.days[U.days.length - 1] || {}, by = {}; Object.entries(T).forEach(([p, ms]) => { const id = appIdOf(p); if (id) by[id] = (by[id] || 0) + ms }); const top = Object.entries(by).sort((a, b) => b[1] - a[1]).slice(0, 8), tot = Object.values(by).reduce((a, b) => a + b, 0), mx = top.length ? top[0][1] : 1;
  const wk = U.days.map(d => Object.entries(d).reduce((a, [p, ms]) => a + (appIdOf(p) ? ms : 0), 0)), wm = Math.max(1, ...wk);
  box.insertAdjacentHTML('beforeend', '<div class="ad-l">使っていた時間 <small>Android の記録</small></div><div class="us-big"><b>' + fmtMs(tot) + '</b><span>今日、画面に出ていた時間</span></div><div class="us-bars sm">' + wk.map((v, i) => '<span><i style="height:' + Math.round(v / wm * 100) + '%"' + (i === wk.length - 1 ? ' class="on"' : '') + '></i><em>' + fmtMs(v) + '</em></span>').join('') + '</div>' +
   top.map(([id, ms]) => '<div class="us-ap"><span class="stone">' + appIco(appBy(id)) + '</span><b>' + esc(appBy(id).name) + '</b><i style="--w:' + Math.round(ms / mx * 100) + '%"></i><em class="w">' + fmtMs(ms) + '</em></div>').join('')) } }
/* よく使う順：使用状況が許可されていれば Android の記録も足す */
{ const s0 = useScore; window.__useScore = id => { const U = usageGet(); if (!U) return s0(id); const a = appBy(id); if (!a || !a.pkg) return s0(id); const ms = U.days.reduce((t, d) => t + (d[a.pkg] || 0), 0); return s0(id) + ms / 6e4 } }
/* ---- 電池（ブラウザの電池の仕組みが無い時） ---- */
function batPoll() { if (!IS_APK) return; const b = NJ('battery'); if (b && b.level >= 0) { BAT.v = { level: b.level, ch: !!b.charging }; emit('bat') } }
if (IS_APK) { setInterval(batPoll, 60000); setTimeout(batPoll, 400) }
/* ---- 手ごたえ・クリップボード・画面を消さない・外のページ ---- */
if (IS_APK) {
 navigator.vibrate = p => { const ms = Array.isArray(p) ? p.reduce((a, b, i) => i % 2 ? a : a + b, 0) : +p || 0; if (ms > 0 && S.set.vib !== 0) NV.vibrate(Math.min(120, ms)); return true };
 try { const c0 = navigator.clipboard; const wt = t => { NV.copy(String(t)); return Promise.resolve() }; if (c0) c0.writeText = wt; else Object.defineProperty(navigator, 'clipboard', { value: { writeText: wt, readText: () => Promise.reject(new Error('no')) } }) } catch (e) { }
 window.open = u => { if (/^https?:/.test(String(u))) { location.href = u; return {} } return null };
}
/* CONTROL の端末の設定（点線の札）：Android では切り替えを直接できないので、その設定の板を開く。ライトは直接 */
const DEVSET = { wifi: 'wifi', bt: 'bt', dnd: 'dnd', rot: 'display', plane: 'airplane', data: 'internet', loc: 'location', saver: 'battery' };
{ const t0 = tileToggle; tileToggle = function (k, node) { if (IS_APK && DEVSET[k]) { vib(8); NV.openSettings(DEVSET[k]); return } if (IS_APK && k === 'torch') { const on = !S.torch; if (NJ('torch', on)) { S.torch = on; node && node.classList.toggle('on', on) } else toast('ライトを点けられませんでした。カメラを使っているアプリがあると点かない時があります'); return } return t0.apply(this, arguments) } }
/* ---- 書き出し（ファイルの保存）と読み込み ---- */
{ const e0 = arExport; arExport = function () { if (!IS_APK) return e0.apply(this, arguments); const data = JSON.stringify(Object.assign({ orbit: 9, at: new Date().toISOString(), S }, typeof wpAll === 'function' && S.set.bkWall ? { wp: wpAll() } : {}), null, 1); NV.saveText('orbit9-' + new Date().toISOString().slice(0, 10) + '.json', data) } }
/* ---- ジェスチャー：端末の通知の幕 ---- */
GACT.shade = ['端末の通知の幕', 'bell'];
{ const f0 = gFire; gFire = function (k, dir) { if (gAct(k) === 'shade') { vib(8); if (!IS_APK || !NJ('expandShade')) toast('この端末では通知の幕を開けませんでした。画面の上から下へなぞって開いてください'); return } return f0(k, dir) } }
/* ---- ホームアプリの状態・許可（設定の「保存」の部屋の上） ---- */
const HOMEW = { orbit: 'ORBIT がホームアプリです', other: 'ほかのランチャーがホームアプリです', none: 'まだ決まっていません（ホームボタンで毎回聞かれます）', unknown: '分かりませんでした' };
function homeSheet() { if (IS_APK) NST.home = NJ('homeRole') || NST.home; sheet('<div class="sh-h"><b>ホームアプリ</b><small>' + (IS_APK ? HOMEW[NST.home] : 'この画面はブラウザの中の試作です') + '</small></div><p class="wp-n">ORBIT をホームアプリにすると、ホームボタンを押した時に ORBIT が開きます。いつでも Android の設定から元のランチャーに戻せます。</p>' +
 (IS_APK ? '<div class="sh-acts col"><button class="lb pri" data-h="set"' + (NST.home === 'orbit' ? ' disabled' : '') + '>' + (NST.home === 'orbit' ? 'ホームアプリに設定済み' : 'ホームアプリに設定する') + '</button><button class="lb" data-h="settings">Android の「ホームアプリ」の設定を開く</button></div><p class="wp-n">設定できない時：Android の設定 → アプリ → 標準のアプリ（デフォルトアプリ）→ ホームアプリ → 「ORBIT」を選んでください。RedMagic では「設定 → アプリ → 既定のアプリ」にあります。</p>' : ''),
 (box, close) => { box.onclick = e => { const b = e.target.closest('[data-h]'); if (!b || b.disabled) return; close(); if (b.dataset.h === 'set') NV.requestHome(); else NV.openSettings('home') } }) }
function permSheet2() { const P = [['notif', '通知へのアクセス', 'SIGNAL・PEEK に届いた通知を並べ、惑星に数を付ける', 'SIGNAL は空のまま。数も付かない', 'notif-access', NST.notif],
  ['usage', '使用状況へのアクセス', 'アプリごとの使っていた時間・よく使う順を正確に', 'ORBIT から開いた回数だけで数える', 'usage', NST.usage],
  ['home', 'ホームアプリ', 'ホームボタンで ORBIT が開く。アプリのショートカットが読める', 'ORBIT は普通のアプリとして開く', 'home', NST.home === 'orbit'],
  ['bat', '電池の最適化から外す（任意）', 'RedMagic などで、通知の受け取りが止められにくくなる', '長く使わないと通知の受け取りが止まる場合がある', 'battery-opt', null]];
 sheet('<div class="sh-h"><b>許可</b><small>必要な物だけ、その時に。どれも後から取り消せます</small></div>' + P.map(([k, n, why, no, set, on]) => '<div class="pm-r2"><span><b>' + n + (on === true ? ' <em class="ok">許可済み</em>' : on === false ? ' <em>まだ</em>' : '') + '</b><small>できる事：' + why + '</small><small>許可しない時：' + no + '</small></span><button class="lb" data-s="' + set + '">' + (on ? '設定を見る' : '開く') + '</button></div>').join('') + '<p class="wp-n">ウィジェットを置く時の許可は、置く時に Android が1回だけ聞きます。</p>',
 (box) => { box.onclick = e => { const b = e.target.closest('[data-s]'); if (!b) return; if (b.dataset.s === 'home') homeSheet(); else NV.openSettings(b.dataset.s) } }) }
if (IS_APK) {
 SETS.push(['about', 'homeRole', 'ホームアプリ', 'act', null, () => ({ orbit: '設定済み', other: 'ほかのランチャー', none: 'まだ', unknown: '—' })[NST.home], () => homeSheet(), 'ほーむ らんちゃー でふぉると きてい'],
  ['about', 'perms', '許可（通知・使用状況など）', 'act', null, () => [NST.notif ? '通知' : '', NST.usage ? '使用状況' : ''].filter(Boolean).join('・') || 'なし', () => permSheet2(), 'きょか けんげん つうち しようじょうきょう'],
  ['look', 'icoReal', 'アプリのアイコン', 'seg', () => [['color', '本物の色'], ['mono', '単色'], ['line', 'ORBIT の線画']], () => S.icoReal || 'color', v => { S.icoReal = v }, 'あいこん ほんもの いろ たんしょく せんが'],
  ['about', 'devinfo', 'この端末', 'info', null, () => { const i = NST.info || {}; return (i.maker || '') + ' ' + (i.model || '') + ' ・ Android ' + (i.android || '') + ' ・ ORBIT ' + (i.app || '') }, () => { }, 'たんまつ きしゅ ばーじょん']);
 const b0 = apBody; apBody = function (tab) { let h = b0(tab); if (tab === 'save') h = apL('Android') + apRows([['homeRole', { sub: 'ホームボタンで ORBIT が開くように' }], ['perms', { sub: '何のために使うか・許可しない時どうなるか' }], 'devinfo']) + h; if (tab === 'look') h = h.replace(apL('アイコン'), apL('アイコン') + apRows([['icoReal', { sub: '本物の色・本物を単色に・ORBIT の線画（分かるアプリだけ）' }]])); return h };
}
/* ---- Android のウィジェット（ホームに直接置く札として） ---- */
{ const w0 = wgOf; wgOf = k => { if (typeof k === 'string' && k.startsWith('aw:')) { const id = +k.slice(3), x = S.hw.find(y => y.k === k) || {}; return { name: x.label || 'ウィジェット', ic: 'tabs', cat: 'app', aw: id, android: 1, sizes: [[4, 2], [2, 2], [4, 1], [2, 1]], html: () => '<div class="aw-ph" data-aw="' + id + '">' + (IS_APK ? '' : '<small>Android のウィジェット</small>') + '</div>' } } return w0(k) } }
{ const k0 = wKind; wKind = k => String(k).startsWith('aw:') ? 'android' : k0(k) }
let AWSIG = '';
function awTick(force) { if (!IS_APK || !NV.widgetLayout) return; const items = S.hw.filter(x => String(x.k).startsWith('aw:')); if (!items.length && !AWSIG) return;
 const edit = APP.classList.contains('hw-edit'), cover = !!SC.cur || !!(typeof SR !== 'undefined' && SR) || !!(typeof AV !== 'undefined' && AV) || !!$('#smap') || !!$('.sheet') || APP.classList.contains('recede'), show = !cover && !document.hidden;
 const R = items.map(x => { const n = $('#hwl [data-hid="' + x.id + '"] .aw-ph') || $('#hwl [data-hid="' + x.id + '"]'); if (!n) return null; const r = n.getBoundingClientRect(); return { awid: +x.k.slice(3), x: +r.left.toFixed(1), y: +r.top.toFixed(1), w: +r.width.toFixed(1), h: +r.height.toFixed(1) } }).filter(Boolean);
 const sig = JSON.stringify(R) + edit + show; if (!force && sig === AWSIG) return; AWSIG = sig; NV.widgetLayout(JSON.stringify(R), !edit && show, show) }
if (IS_APK) { setInterval(() => awTick(), 350); on('state', () => requestAnimationFrame(() => awTick())); document.addEventListener('pointermove', () => { if (APP.classList.contains('hw-edit') && HWD) awTick() }, true) }
function awAdded(d) { if (!d || !d.ok) { if (d && d.why === 'denied') toast('ウィジェットを置く許可が出ませんでした。次に置く時に「許可」を押してください'); else if (d && d.why !== 'cancel') toast('このウィジェットは置けませんでした。もう一度選ぶか、別の大きさを試してください'); return }
 const w = clamp(Math.round((d.w || 160) / HM.s / 6) * 6 + 12, 84, 382), h = clamp(Math.round((d.h || 80) / HM.s / 6) * 6 + 12, 66, 340), [x, y] = hwSpot(w, h);
 change('ウィジェットを置きました', () => { S.hw.push({ id: uid(), k: 'aw:' + d.awid, label: d.label || 'ウィジェット', x, y, w, h }) }); hwEdit(true) }
/* ウィジェットを足す板に「Android のウィジェット」を足す */
function awPicker() { const P = NJ('widgetProviders'); if (!Array.isArray(P) || !P.length) { toast('置けるウィジェットが見つかりませんでした。ウィジェットのあるアプリを入れると選べます'); return } const by = {}; P.forEach(p => (by[p.app] = by[p.app] || []).push(p));
 sheet('<div class="sh-h"><b>Android のウィジェット</b><small>アプリが用意しているウィジェット。初めて置く時は Android が許可を聞きます</small></div><div class="aw-q"><input placeholder="アプリ名で探す" aria-label="アプリ名で探す"></div><div class="aw-l">' + Object.keys(by).sort((a, b) => a.localeCompare(b, 'ja')).map(app => '<div class="aw-g" data-app="' + esc(app.toLowerCase()) + '"><div class="ad-l">' + esc(app) + '</div><div class="aw-row">' + by[app].map(p => '<button class="aw-it" data-p="' + esc(p.p) + '"><img src="' + ORIG + '/wpreview/?p=' + encodeURIComponent(p.p) + '" alt="" loading="lazy"><b>' + esc(p.label) + '</b><small>' + Math.max(1, Math.round(p.w / 80)) + '×' + Math.max(1, Math.round(p.h / 80)) + '</small></button>').join('') + '</div></div>').join('') + '</div>',
 (box, close) => { $('input', box).oninput = e => { const q = e.target.value.trim().toLowerCase(); $$('.aw-g', box).forEach(g => g.hidden = q && !g.dataset.app.includes(q)) }; box.onclick = e => { const b = e.target.closest('[data-p]'); if (!b) return; close(); NV.widgetAdd(b.dataset.p) } }) }
{ const a0 = addWidgetSheet; addWidgetSheet = function (to) { const r = a0.apply(this, arguments); if (!IS_APK) return r; const box = $$('.sheet').pop(); if (box && !$('.aw-open', box)) { const h = $('.sh-h', box); (h || box.firstElementChild).insertAdjacentHTML('afterend', '<button class="lb aw-open" style="width:100%;margin:4px 0 10px">' + ico('tabs') + 'Android のウィジェットを置く（ホームに直接）</button>'); $('.aw-open', box).onclick = e => { e.stopPropagation(); L.back(); setTimeout(awPicker, 200) } } return r } }
/* 起動の時：今のウィジェットだけを残し、使っていない番号は Android に返す */
if (IS_APK) setTimeout(() => { const keep = S.hw.filter(x => String(x.k).startsWith('aw:')).map(x => +x.k.slice(3)); if (NV.widgetKeep) NV.widgetKeep(JSON.stringify(keep)); awTick(true) }, 1500);
/* ---- 起動の時 ---- */
if (IS_APK) { APP.classList.add('apk'); NST.info = NJ('info'); Object.assign(NST, NJ('state') || {}); appsSync(true); ntSync(); setTimeout(() => emit('native'), 50) }
on('native', () => { if (SC.cur === 'archive') scRender() });
{ const s0 = S0; S0 = function () { const o = s0(); o.ntSeen = {}; return o } }
