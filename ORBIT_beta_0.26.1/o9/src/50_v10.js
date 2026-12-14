/* ---- 50_v10.js ---- 0.10：実機で使った感想からの直し
   設定の作り直し・軌道に乗せるアプリ・キーボード・時計の情報・許可・CONTROL の本物の操作・ORBIT の幕・最近のアプリ */
const icoS = n => { try { return ico(n) } catch (e) { return ico('orbit') } };
const NVX = (f, ...a) => (IS_APK && NV && typeof NV[f] === 'function') ? NJ(f, ...a) : null;

/* ================= キーボード：画面を縮めず、欄だけをキーボードの上へ ================= */
window.__kb = 0;
NH.ime = d => { window.__kb = (d && d.h) || 0; APP.style.setProperty('--kb', window.__kb + 'px'); dispatchEvent(new Event('orbit-ime')); kbShift() };
function kbShift() { const a = document.activeElement, kb = window.__kb; let dy = 0;
 if (kb > 40 && a && /INPUT|TEXTAREA/.test(a.tagName) && !a.closest('#search')) { const r = a.getBoundingClientRect(), cur = APP._kby || 0, bottom = r.bottom + cur, lim = innerHeight - kb - 16; if (bottom > lim) dy = bottom - lim }
 APP._kby = dy; APP.style.translate = dy ? '0 ' + (-dy) + 'px' : ''; }
document.addEventListener('focusin', () => setTimeout(kbShift, 60)); document.addEventListener('focusout', () => setTimeout(kbShift, 60));
if (IS_APK && S.set.sbar == null) S.set.sbar = 'bottom';

/* ================= 時計の情報：見本の予定をやめる・長押しで選べる ================= */
function nextSync() { if (!IS_APK) return; const ev = NST.cal ? NVX('events', 2, 1) : null;
 if (Array.isArray(ev) && ev.length) { const d = new Date(ev[0].t), today = d.toDateString() === new Date().toDateString(); NEXT = { t: (today ? '' : '明日 ') + hm(d), what: ev[0].title || '予定', real: 1 } }
 else NEXT = { t: '--:--', what: NST.cal ? '予定なし' : '', none: 1 } }
function infoSheet() { const I = S.info, R = [['notif', '通知の数', '上の左'], ['bat', '電池', '上の右'], ['sun', '日の出・日の入りまで', ''], ['moon', '月齢', ''], ['next', '次の予定', IS_APK ? (NST.cal ? '端末のカレンダーから' : 'カレンダーの許可が要ります') : '見本']];
 sheet('', (box, close) => { const draw = () => { box.innerHTML = '<div class="sh-h"><b>時計のそばの情報</b><small>出す物を選ぶ。その場で変わります</small></div>' + R.map(([k, n, sub]) => '<button class="ap-r v10-sw" data-i="' + k + '"><span><b>' + n + '</b>' + (sub ? '<small>' + sub + '</small>' : '') + '</span><i class="ap-sw' + (I[k] ? ' on' : '') + '"><i></i></i></button>').join('') +
   (IS_APK && !NST.cal ? '<button class="lb" data-cal="1" style="width:100%;margin-top:12px">カレンダーを読む許可を出す</button>' : '') + '<div class="sh-acts" style="margin-top:14px"><button class="lb" data-go="clock">時計の形を変える</button><button class="lb" data-go="studio">設計室で細かく</button></div>' };
  draw(); box.onclick = e => { const b = e.target.closest('[data-i],[data-cal],[data-go]'); if (!b) return; if (b.dataset.cal) { NV.requestCalendar(); return } if (b.dataset.go) { close(); if (b.dataset.go === 'clock') openScreen('archive', { cat: 'clock' }); else openHub(); return }
   const k = b.dataset.i; change('時計の情報', () => { S.info = Object.assign({}, S.info, { [k]: S.info[k] ? 0 : 1 }) }, { silent: true }); renderFace(false); draw() } }) }
/* 時計を長押し → この板（設計室ではなく）。普通に押す・なぞるはそのまま */
{ let t = 0, p0 = null; document.addEventListener('pointerdown', e => { if (SC.cur || L.items.length || APP.classList.contains('hw-edit') || !e.target.closest || e.target.closest('.pl,button,#core,#dock,.hw,input')) return; if (![...document.querySelectorAll('#face > *')].some(n => { const r = n.getBoundingClientRect(); return r.width > 20 && r.height > 8 && r.height < 260 && e.clientX >= r.left - 8 && e.clientX <= r.right + 8 && e.clientY >= r.top - 8 && e.clientY <= r.bottom + 8 })) return; p0 = [e.clientX, e.clientY]; clearTimeout(t); t = setTimeout(() => { if (!p0) return; try { clearTimeout(GS.lp); const st = GS.p && GS.p.values ? [...GS.p.values()][0] : null; if (st) st.dec = 'info' } catch (_) { } vib(12); infoSheet() }, 430) }, true);
  document.addEventListener('pointermove', e => { if (p0 && Math.hypot(e.clientX - p0[0], e.clientY - p0[1]) > 10) { p0 = null; clearTimeout(t) } }, true);
  const end = () => { p0 = null; clearTimeout(t) }; document.addEventListener('pointerup', end, true); document.addEventListener('pointercancel', end, true) }

/* ================= 軌道に乗せるアプリを選ぶ ================= */
const orbitCap = () => Math.max(1, $$('#planets .pl').length || 8);
function orbitApps() { let q = ''; sheet('', (box, close) => { const draw = () => { const cap = orbitCap(), on = homeIds().slice(0, cap), onS = new Set(on), rest = APPS.filter(a => !onS.has(a.id) && !isHid(a.id) && (!q || matchApp(a, q) > 0)).sort((a, b) => a.name.localeCompare(b.name, 'ja'));
   box.innerHTML = '<div class="sh-h"><b>軌道に乗せるアプリ</b><small>いまの型では ' + cap + ' 個まで。押して外す・下から足す。順番は ↑ で</small></div><div class="oa-on">' + on.map((id, i) => '<div class="oa-r"><span class="stone">' + appIco(appBy(id)) + '</span><b>' + esc(appBy(id).name) + '</b><button class="lb" data-up="' + esc(id) + '"' + (i ? '' : ' disabled') + ' aria-label="前へ">↑</button>' + (id === 'ORBIT 設定' ? '' : '<button class="lb" data-off="' + esc(id) + '" aria-label="軌道から外す">' + ico('x') + '</button>') + '</div>').join('') + '</div>' +
    '<div class="ad-l">ほかのアプリ <small>押すと軌道へ</small></div><div class="aw-q"><input placeholder="アプリ名で探す" value="' + esc(q) + '" aria-label="アプリ名で探す"></div><div class="oa-rest">' + rest.slice(0, 60).map(a => '<button class="oa-a" data-add="' + esc(a.id) + '"><span class="stone">' + appIco(a) + '</span><small>' + esc(a.name) + '</small></button>').join('') + (rest.length ? '' : '<p class="tl-e">ありません</p>') + '</div>' };
  draw(); box.oninput = e => { if (e.target.tagName !== 'INPUT') return; q = e.target.value.trim(); const pos = e.target.selectionStart; draw(); const i = $('input', box); i.focus(); try { i.setSelectionRange(pos, pos) } catch (_) { } };
  box.onclick = e => { const b = e.target.closest('[data-up],[data-off],[data-add]'); if (!b || b.disabled) return; const d = b.dataset, cap = orbitCap(), vis = homeIds(); vib(5);
   change('軌道のアプリ', () => { let O = S.order.slice();
    if (d.add) { S.hidden = S.hidden.filter(x => x !== d.add); O = O.filter(x => x !== d.add); const at = vis[cap - 1]; const idx = at ? O.indexOf(at) : O.length; O.splice(idx < 0 ? O.length : idx, 0, d.add) }
    else if (d.off) { O = O.filter(x => x !== d.off); const nx = vis[cap]; const idx = nx ? O.indexOf(nx) + 1 : O.length; O.splice(idx, 0, d.off) }
    else { const i = O.indexOf(d.up), prev = vis[vis.indexOf(d.up) - 1], j = O.indexOf(prev); if (i >= 0 && j >= 0) { O.splice(i, 1); O.splice(j, 0, d.up) } }
    S.order = O; S.parked = {}; HM.off = [] }, { why: 'layout', silent: true }); setTimeout(draw, 60) } }) }

/* ================= ORBIT 設定の作り直し：最初は部屋の一覧、押すとその部屋。上はいつも検索 ================= */
const ST2 = [['home', 'ホームと軌道', 'orbit', '型・軌道に乗せるアプリ・星系・並び', [['look', /^ホーム/], ['look', /^軌道/], ['look', /^惑星/], ['op', /^ホーム$/], ['op', /^配置/]]],
 ['apps', 'アプリとアイコン', 'grid', '管理・アイコンの形・ドック', [['op', /^アプリ/], ['parts', /^アプリ/], ['look', /^アイコン/], ['parts', /^ドック/]]],
 ['clock', '時計', 'timer', '字・動き・そばに出す情報', [['look', /^時計/], ['look', /^時刻と印/]]],
 ['theme', '色と見た目', 'palette', 'テーマ・壁紙・質感・文字の大きさ', [['look', /^テーマ/], ['look', /^全体/], ['look', /^見やすさ/], ['look', /^空と部品/]]],
 ['widgets', 'ウィジェット', 'tabs', 'ホームに置く・スタック・WIDGETS', [['parts', /^ウィジェット/], ['parts', /^ホームの部品/]]],
 ['gest', 'ジェスチャーと操作', 'move', '払う・つまむ・長押し・PEEK', [['op', /^ジェスチャー/], ['op', /^長押し/], ['op', /^払う/], ['op', /^PEEK/], ['op', /^まちがい/]]],
 ['notif', '通知（SIGNAL）', 'bell', '大事な通知・まとめて届ける・振り分け', [['nt', /.*/]]],
 ['shade', '上から引く幕', 'layers', '端末の幕の代わりに ORBIT の幕を出す', []],
 ['screens', '画面の型とモード', 'flow', 'SIGNAL・CONTROL などの形・場面', [['scr', /.*/]]],
 ['search', '検索', 'search', '検索エンジン・履歴・欄の位置', [['op', /^検索/], ['parts', /^検索/]]],
 ['android', 'Android と許可', 'sliders', 'ホームアプリ・許可・この端末', [['save', /^Android/]]],
 ['backup', '保存と復元', 'memo', '書き出し・読み込み・控え', [['save', /^記録/], ['save', /^保存と移行/], ['save', /^この端末/]]],
 ['about', 'ORBIT について', 'calm', '初回セットアップ・履歴・版・最初に戻す', [['save', /^調べる/], ['save', /^ORBIT について/], ['save', /^はじめて/], ['save', /^最初に戻す/]]]];
const TAB2CAT = { look: 'theme', scr: 'screens', op: 'gest', nt: 'notif', parts: 'widgets', save: 'backup' };
function st2Sections() { const out = []; APT.forEach(([tab]) => { const d = document.createElement('div'); d.innerHTML = apBody(tab); let cur = { tab, label: '', html: '' }; [...d.children].forEach(c => { if (c.classList.contains('ap-lab')) { if (cur.html) out.push(cur); cur = { tab, label: c.textContent.trim(), html: '' } } else cur.html += c.outerHTML }); if (cur.html) out.push(cur) }); return out }
function st2Of(cat) { const all = st2Sections(), used = new Set(), by = {}; ST2.forEach(([id, , , , picks]) => { by[id] = []; picks.forEach(([tab, re]) => all.forEach((s, i) => { if (!used.has(i) && s.tab === tab && re.test(s.label || ' ')) { used.add(i); by[id].push(s) } })) }); by.about = by.about.concat(all.filter((s, i) => !used.has(i))); return cat ? by[cat] : by }
const st2Card = (label, html) => '<section class="st2-sec">' + (label ? '<h3>' + esc(label) + '</h3>' : '') + '<div class="st2-card">' + html + '</div></section>';
function st2Extra(cat) {
 if (cat === 'home') return st2Card('軌道', '<button class="ap-r go" data-v10="orbitapps"><span><b>軌道に乗せるアプリ</b><small>ホームの軌道に出すアプリと順番を選ぶ</small></span>' + ico('chev') + '</button>');
 if (cat === 'clock') return st2Card('そばに出す情報', '<button class="ap-r go" data-v10="info"><span><b>時計のそばの情報</b><small>通知の数・電池・日の入り・月齢・次の予定（時計を長押しでも開く）</small></span>' + ico('chev') + '</button>');
 if (cat === 'shade') return shadeBody();
 if (cat === 'android' && !IS_APK) return st2Card('', '<p class="st2-p">いまはブラウザの中の試作です。アプリ版（APK）では、ここでホームアプリと許可を設定できます。</p>');
 if (cat === 'gest') return st2Card('最近のアプリ', '<button class="ap-r go" data-v10="recent"><span><b>最近使ったアプリ</b><small>ORBIT の中の一覧。ジェスチャーにも割り当てられます</small></span>' + ico('chev') + '</button>');
 return '' }
function st2Render(fr) { const cat = SC.ui.cat || null, q = (SC.ui.q || '').trim(), last = H.st[H.st.length - 1], C = cat && ST2.find(c => c[0] === cat);
 const undo = '<button class="pill ap-undo"' + (last ? '' : ' disabled') + ' data-x="undo" aria-label="ひとつ前に戻す">' + ico('undo') + '戻す</button>';
 if (C) { const secs = st2Of(cat);
  fr.innerHTML = '<div class="st2-hd"><button class="stone st2-back" data-v10="back" aria-label="設定の一覧へ戻る">' + ico('chev') + '</button><b>' + C[1] + '</b>' + undo + '</div><div class="scroll ap-body st2-body">' + st2Extra(cat) + secs.map(s => st2Card(s.label.replace(/ ・ .*$/, ''), s.html)).join('') + '<div style="height:40px"></div></div>' + scHome();
  /* 型の見本は少しずつ描く */ const bs = $$('.ap-tys .rm-ty', fr); if (bs.length) { const n = SC.ui.scr || 'signal'; let i = 0; const step = () => { if (SC.fr !== fr) return; const t0 = performance.now(); while (i < bs.length && performance.now() - t0 < 16) { try { rmThumb(n, bs[i].dataset.v, $('.rm-mini', bs[i])) } catch (_) { } i++ } if (i < bs.length) requestAnimationFrame(step) }; requestAnimationFrame(step) }
  if (SC.ui.sy) { const b = $('.st2-body', fr); b.scrollTop = SC.ui.sy } return }
 fr.innerHTML = '<div class="st2-hd"><b class="big">ORBIT 設定</b>' + undo + '</div><label class="st2-q">' + ico('search') + '<input type="search" placeholder="設定を探す（ひらがなでも）" aria-label="設定を探す" value="' + esc(SC.ui.q || '') + '"></label><div class="scroll ap-body st2-body list"></div>' + scHome();
 const body = $('.st2-body', fr), list = () => { const qq = (SC.ui.q || '').trim(); body.innerHTML = qq ? '<div class="st2-card">' + apFound(qq) + '</div><div style="height:40px"></div>' : '<div class="st2-cats">' + ST2.filter(c => c[0] !== 'android' || IS_APK).map(c => '<button class="st2-cat" data-v10="cat" data-v="' + c[0] + '"><span class="stone">' + icoS(c[2]) + '</span><span class="t"><b>' + c[1] + '</b><small>' + c[3] + '</small></span>' + ico('chev') + '</button>').join('') + '</div><p class="st2-ver">' + esc(VER) + '</p><div style="height:40px"></div>' }; list();
 const i = $('.st2-q input', fr); i.oninput = () => { SC.ui.q = i.value; list() } }
function st2Go(cat) { const b = SC.fr && $('.st2-body', SC.fr); SC.ui.cat = cat; SC.ui.sy = 0; scRender(); const nb = $('.st2-body', SC.fr); if (nb && !still()) nb.animate([{ opacity: 0, transform: 'translateX(' + (cat ? 24 : -24) + 'px)' }, { opacity: 1, transform: 'none' }], { duration: 240, easing: 'cubic-bezier(.2,.8,.2,1)' }) }
{ const p0 = apPreview; apPreview = function (fr) { if (!fr || !$('.ap-pv .ph', fr)) return; return p0.apply(this, arguments) } }
{ const a0 = apAct; apAct = function (b) { if (b && b.dataset && b.dataset.x === 'tab') return; if (SC.fr) { const bd = $('.st2-body', SC.fr); if (bd) SC.ui.sy = bd.scrollTop } return a0.apply(this, arguments) } }
arJump = function (k) { const it = setBy(k); if (!it) return; if (k.startsWith('scr:')) SC.ui.scr = k.slice(4); const by = st2Of(), sel = 'data-it="' + k + '"'; let cat = Object.keys(by).find(c => by[c].some(s => s.html.includes(sel))) || TAB2CAT[AP_ROOM[it[0]]] || 'about'; SC.ui.q = ''; SC.ui.cat = cat; SC.ui.sy = 0; scRender();
 const n = $('[data-it="' + CSS.escape(k) + '"]', SC.fr); if (n) { n.scrollIntoView({ block: 'center' }); if (!still()) n.animate([{ background: 'rgba(var(--acr),.22)' }, { background: 'rgba(var(--acr),0)' }], { duration: 1200 }) } };
defScreen('archive', { open(o) { SC.ui.q = ''; SC.ui.sy = 0; SC.ui.scr = (o && o.scr) || SC.ui.scr || 'signal'; SC.ui.cat = (o && o.cat) || (o && o.tab && TAB2CAT[o.tab]) || null }, leave() { try { apStageOff() } catch (_) { } const i = SC.fr && $('.st2-q input', SC.fr); if (i) i.blur() },
 render(fr) { st2Render(fr); apBind(fr); fr.addEventListener('click', e => { const b = e.target.closest('[data-v10]'); if (!b) return; e.stopPropagation(); const a = b.dataset.v10; vib(4);
   if (a === 'cat') st2Go(b.dataset.v); else if (a === 'back') st2Go(null); else if (a === 'orbitapps') orbitApps(); else if (a === 'info') infoSheet(); else if (a === 'recent') recentSheet(); else shadeAct(a, b) }, true) } });
/* 設定を変えた後も、同じ部屋・同じ位置に居続ける */
on('state', () => { if (SC.cur === 'archive' && SC.fr) { const b = $('.st2-body', SC.fr); if (b) SC.ui.sy = b.scrollTop } });
/* 戻るボタン：部屋の中なら一覧へ */
{ const b0 = ORBIT_N.back; ORBIT_N.back = function () { if (SC.cur === 'archive' && SC.ui.cat && L.items.length && L.items[L.items.length - 1].close === SC.close) { st2Go(null); return true } return b0.apply(this, arguments) } }

/* ================= 許可（もっと種類を・1つずつ・戻ってきたら続きから） ================= */
const PERMS2 = () => [['notif-access', '通知へのアクセス', 'おすすめ', '届いた通知を SIGNAL と PEEK、ORBIT の幕に並べ、惑星に数を付けるため。再生中の曲の操作とおやすみの切り替えにも使います', '通知が ORBIT に並ぶ。大事な通知だけ出す・まとめて届ける・曲の操作ができる', 'SIGNAL と幕の通知は空のまま。数も付きません', NST.notif],
 ['usage', '使用状況へのアクセス', 'おすすめ', 'アプリを使っていた時間と、最近使った順を知るため', '使い方・よく使う順・最近のアプリ・いまの輪が正確になる', 'ORBIT から開いた回数だけで数えます', NST.usage],
 ['calendar', 'カレンダー', '任意', '時計のそばに「次の予定」を出すため', '本物の次の予定が時計のそばと幕に出る', '「次の予定」は出しません', NST.cal],
 ['accessibility', 'ORBIT の幕（ユーザー補助）', '任意', '画面の上から引いた時に、端末の通知の幕の代わりに ORBIT の幕を出すため。「画面を消す」にも使います。画面の中身や入力した文字は読みません', 'どのアプリの上でも、上から引くと ORBIT の幕。画面を消すジェスチャーが使える', '上から引くと、今まで通り端末の幕が出ます', NST.a11y],
 ['write-settings', 'システム設定の変更', '任意', 'ORBIT の幕と操作盤から、端末の明るさと画面の回転を変えるため', '明るさのつまみ・回転の切り替えが本物になる', '明るさと回転は、Android の設定の板を開いて変えます', NST.write],
 ['battery-opt', '電池の最適化から外す', '任意', 'RedMagic など電池の管理が強い機種で、通知の受け取りが止められないようにするため', '長く使っても通知が止まりにくい', 'しばらく使わないと、通知の受け取りが止まる事があります', NST.batopt]];
function permAsk(key) { if (key === 'calendar') NV.requestCalendar(); else NV.openSettings(key) }
function permList(openKey) { return PERMS2().map(([k, n, tag, why, can, no, on]) => '<div class="ob-pm' + (on ? ' ok' : '') + (openKey === k ? ' open' : '') + '" data-pk="' + k + '"><button class="pm-h" data-pt="' + k + '"><b>' + n + '</b><em class="' + (on ? 'ok' : tag === 'おすすめ' ? 'rec' : '') + '">' + (on ? '許可済み' : tag) + '</em></button><p class="pm-w">' + why + '</p><dl><dt>許可すると</dt><dd>' + can + '</dd><dt>しないと</dt><dd>' + no + '</dd></dl>' +
  (k === 'accessibility' && !on ? '<p class="pm-n">入れ方：開いた画面で「ORBIT の幕」を選んで入にします。押せない（灰色）時は、いちど戻って Android の設定 → アプリ → ORBIT → 右上の ︙ →「制限付き設定を許可」を押してから、もう一度。</p>' : '') +
  (on ? (k === 'calendar' ? '' : '<button class="lb" data-pg="' + k + '">設定を見る</button>') : '<button class="lb pri" data-pg="' + k + '">' + (k === 'calendar' ? '許可する' : '許可する画面を開く') + '</button>') + '</div>').join('') }
function permBind(box, redraw) { box.addEventListener('click', e => { const t = e.target.closest('[data-pt]'), g = e.target.closest('[data-pg]'); if (g) { e.stopPropagation(); permAsk(g.dataset.pg); return } if (t) { e.stopPropagation(); const c = t.closest('.ob-pm'), was = c.classList.contains('open'); $$('.ob-pm', box).forEach(x => x.classList.remove('open')); if (!was) c.classList.add('open'); PERMOPEN = was ? null : t.dataset.pt } }) }
let PERMOPEN = 'notif-access';
permSheet2 = function () { sheet('', (box) => { const draw = () => { box.innerHTML = '<div class="sh-h"><b>許可</b><small>必要な物だけ、1つずつ。どれも後から取り消せます。許可が入ると自動でここへ戻ります</small></div>' + permList(PERMOPEN) + '<p class="wp-n">ウィジェットを置く時の許可は、置く時に Android が1回だけ聞きます。中身はこの端末の中だけで使い、外へは送りません。</p>' }; draw(); permBind(box); box._redraw = draw; PERMBOX = box }) };
let PERMBOX = null;
{ const d0 = onbDraw; onbDraw = function () { d0.apply(this, arguments); if (!ONB || ONB.step !== 6 || !IS_APK) return; const b = $('.ob-b', ONB.o); b.innerHTML = '<h2>許可（必要な物だけ）</h2><p class="ob-s">一度にまとめては聞きません。名前を押すと、何のためかが開きます。許可が入ると自動でこの画面に戻ります。全部あとからでも大丈夫です。</p>' + permList(PERMOPEN); if (!b._pb) { b._pb = 1; permBind(b) } } }
NH.perm = () => { Object.assign(NST, NVX('state') || {}); NST.home = NVX('homeRole') || NST.home; nextSync(); ntSync(); /* 次のまだの許可を開いておく */ const nx = PERMS2().find(p => !p[6]); if (nx) PERMOPEN = nx[0]; else if (PERMOPEN && (PERMS2().find(p => p[0] === PERMOPEN) || [])[6]) PERMOPEN = null;
 if (ONB && ONB.step === 6) onbDraw(); if (PERMBOX && PERMBOX.isConnected && PERMBOX._redraw) PERMBOX._redraw(); renderFace(false); emit('native'); if (SC.cur === 'archive') scRender() };
{ const r0 = NH.resume; NH.resume = function (d) { r0(d); NH.perm(); mediaPoll() } }
{ const r = setBy('perms'); if (r) r[5] = () => PERMS2().filter(p => p[6]).length + ' / ' + PERMS2().length }

/* ================= CONTROL：再生中の曲・おやすみ・回転を本物に（許可がある時） ================= */
let MEDIA = { on: false };
function mediaPoll() { if (!IS_APK) return; const m = NVX('media'); MEDIA = m && typeof m === 'object' ? m : { on: false }; const e = $('.ct-mu'); if (e) e.outerHTML = ctMusic() }
if (IS_APK) { ctMusic = () => { const m = MEDIA, a = m.on && m.pkg ? APPS.find(x => x.pkg === m.pkg) : null;
  if (!NST.notif) return '<div class="ct-mu"><span class="stone">' + ico('music') + '</span><span class="t"><b>再生中の曲</b><small>通知へのアクセスを許可すると操作できます</small></span><button class="lb" data-pm2="notif-access">許可</button></div>';
  return '<div class="ct-mu"><span class="stone">' + (a ? appIco(a) : ico('music')) + '</span><span class="t"><b>' + esc(m.on ? (m.title || '再生中の曲') : '再生していません') + '</b><small>' + esc(m.on ? (m.artist || (a ? a.name : '')) : '曲をかけるとここで操作できます') + '</small></span>' + (m.on ? '<button class="ln" data-mc="prev" aria-label="前の曲">' + ico('prev') + '</button><button class="ln" data-mc="toggle" aria-label="' + (m.playing ? '止める' : '再生') + '">' + ico(m.playing ? 'pause' : 'play') + '</button><button class="ln" data-mc="next" aria-label="次の曲">' + ico('next') + '</button>' : '') + '</div>' };
 document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-mc],[data-pm2]'); if (!b) return; e.stopPropagation(); e.preventDefault(); if (b.dataset.pm2) { NV.openSettings(b.dataset.pm2); return } vib(6); NV.mediaCmd(b.dataset.mc); setTimeout(mediaPoll, 350); setTimeout(mediaPoll, 1200) }, true);
 on('minute', mediaPoll); setInterval(() => { if (SC.cur === 'control') mediaPoll() }, 4000);
 const t0 = tileToggle; tileToggle = function (k, node) { if (k === 'dnd') { const q = NVX('quick') || {}; if (NVX('setDnd', !q.dnd)) { vib(8); if (node) node.classList.toggle('on', !q.dnd); return } } if (k === 'rot') { const q = NVX('quick') || {}; if (q.canWrite && NVX('setRotate', !q.rotate)) { vib(8); if (node) node.classList.toggle('on', !q.rotate); return } } return t0.apply(this, arguments) } }

/* ================= 最近のアプリ（ORBIT の中の一覧） ================= */
function recentIds() { const out = []; if (IS_APK) { const U = usageGet(); if (U && U.last) Object.entries(U.last).sort((a, b) => b[1] - a[1]).forEach(([pkg]) => { const a = APPS.find(x => x.pkg === pkg && !x.work) || APPS.find(x => x.pkg === pkg); if (a && !out.includes(a.id)) out.push(a.id) }) } (S.recent || []).forEach(id => { if (appBy(id) && !out.includes(id)) out.push(id) }); return out.filter(id => id !== 'ORBIT 設定' && !isHid(id)).slice(0, 12) }
function recentSheet() { const ids = recentIds(); sheet('<div class="sh-h"><b>最近のアプリ</b><small>押すとそのアプリへ' + (IS_APK && !NST.usage ? ' ・ 使用状況を許可すると、ORBIT 以外から開いた物も並びます' : '') + '</small></div>' + (ids.length ? '<div class="rc-g">' + ids.map(id => '<button class="oa-a" data-rc="' + esc(id) + '"><span class="stone">' + appIco(appBy(id)) + '</span><small>' + esc(appBy(id).name) + '</small></button>').join('') + '</div>' : '<p class="tl-e">まだありません</p>') +
  (IS_APK ? '<button class="lb" data-sysrec="1" style="width:100%;margin-top:14px">端末の「最近のアプリ」を開く</button><p class="wp-n">Android では、アプリの一覧画面（最近のアプリ）を作れるのは端末に最初から入っているランチャーだけです。ORBIT は代わりにこの一覧を出します。</p>' : ''),
  (box, close) => { box.onclick = e => { const b = e.target.closest('[data-rc],[data-sysrec]'); if (!b) return; close(); if (b.dataset.sysrec) { if (!NVX('global', 'recents')) toast('「ORBIT の幕」を入れると、ここから端末の最近のアプリを開けます') } else setTimeout(() => launch(b.dataset.rc), 160) } }) }
GACT.recent = ['最近のアプリ', 'layers']; GACT.orbitapps = ['軌道に乗せるアプリ', 'orbit'];
{ const f0 = gFire; gFire = function (k, dir) { const a = gAct(k); if (a === 'recent') { vib(8); recentSheet(); return } if (a === 'orbitapps') { vib(8); orbitApps(); return } if (a === 'lock' && IS_APK) { vib(8); if (!NVX('global', 'lock')) toast('画面を消すには「ORBIT の幕」を入れてください（設定 → 上から引く幕）', { label: '開く', fn: () => openScreen('archive', { cat: 'shade' }) }); return } return f0(k, dir) } }
/* 中心を長押しの近道に足す */
if (typeof B4A !== 'undefined') { B4A.splice(2, 1, ['orbitapps', '軌道のアプリ', 'orbit', () => orbitApps()]); B4A.push(['recent', '最近', 'layers', () => recentSheet()]) }

/* ================= 上から引く幕（ORBIT の幕） ================= */
const SHINFO = [['date', '日付'], ['battery', '電池'], ['alarm', '次のアラーム'], ['event', '次の予定'], ['media', '再生中の曲']];
const SHTILE = [['torch', 'ライト'], ['dnd', 'おやすみ'], ['ringer', 'マナー'], ['rotate', '回転'], ['wifi', 'Wi-Fi'], ['bt', 'Bluetooth'], ['data', 'データ通信'], ['airplane', '機内モード'], ['lock', '画面を消す'], ['shot', 'スクリーンショット'], ['orbit', 'ORBIT 設定']];
if (!S.shade || typeof S.shade !== 'object') S.shade = { info: ['date', 'battery', 'alarm', 'event'], tiles: ['torch', 'dnd', 'ringer', 'rotate', 'wifi', 'bt', 'lock', 'orbit'] };
function shadeBody() { const sh = S.shade, on = IS_APK && NST.a11y, want = !IS_APK || NST.shade !== false;
 return st2Card('', '<p class="st2-p">画面の上の端から下へ引いた時に、端末の通知の幕（クイック設定）の代わりに ORBIT の幕を出します。ほかのアプリを開いている時も同じです。ゲームや動画などの全画面では、1回目で上の帯が出て、もう1回引くと幕が開きます。</p>' +
   (IS_APK ? '<div class="sh-st ' + (on ? 'ok' : '') + '"><i></i><b>' + (on ? (want ? '入っています' : '入っていますが、幕は切にしています') : 'まだ入っていません') + '</b></div>' + (on ? '<button class="ap-r v10-sw" data-v10="shtoggle"><span><b>上から引いたら ORBIT の幕を出す</b><small>切にすると、端末の幕に戻ります</small></span><i class="ap-sw' + (want ? ' on' : '') + '"><i></i></i></button><button class="ap-r go" data-v10="shtry"><span><b>いま開いてみる</b></span>' + ico('chev') + '</button>' : '<button class="lb pri" data-v10="shon" style="width:100%">入れる（ユーザー補助の設定を開く）</button><p class="st2-p sub">開いた画面で「ORBIT の幕」を選んで入にします。押せない（灰色）時：Android の設定 → アプリ → ORBIT → 右上の ︙ →「制限付き設定を許可」を押してから、もう一度。画面の中身や入力した文字は読みません。</p>') : '<p class="st2-p sub">ブラウザの試作では動きません。アプリ版（APK）で使えます。</p>')) +
  st2Card('幕に出す情報', '<div class="st2-chips">' + SHINFO.map(([k, n]) => '<button class="lb' + (sh.info.includes(k) ? ' on' : '') + '" data-v10="shinfo" data-v="' + k + '">' + n + '</button>').join('') + '</div>') +
  st2Card('幕の切り替え（押した順に並びます）', '<div class="st2-chips">' + SHTILE.map(([k, n]) => '<button class="lb' + (sh.tiles.includes(k) ? ' on' : '') + '" data-v10="shtile" data-v="' + k + '">' + (sh.tiles.includes(k) ? (sh.tiles.indexOf(k) + 1) + ' ' : '') + n + '</button>').join('') + '</div><p class="st2-p sub">Wi-Fi・Bluetooth・データ通信・機内モードは、Android の決まりでアプリから直接は切り替えられません。押すとその設定の板が開きます。明るさと回転は「システム設定の変更」を許可すると直接変えられます。</p>') +
  st2Card('端末の幕も使いたい時', '<p class="st2-p">ORBIT の幕のいちばん下に「端末の幕を開く」があります。</p>') }
function shadeAct(a, b) { if (a === 'shon') { NV.openSettings('accessibility'); return } if (a === 'shtry') { if (!NVX('shadeOpen')) toast('まだ入っていません'); return } if (a === 'shtoggle') { const v = NST.shade === false; NV.shadeSet(v); NST.shade = v; scRender(); return }
 const k = a === 'shinfo' ? 'info' : a === 'shtile' ? 'tiles' : null; if (!k) return; const v = b.dataset.v; change('幕の中身', () => { const L0 = S.shade[k].slice(), i = L0.indexOf(v); i >= 0 ? L0.splice(i, 1) : L0.push(v); S.shade = Object.assign({}, S.shade, { [k]: L0 }) }, { silent: true }); LS.set('s', S) }
/* 幕から「ORBIT の設定」「SIGNAL」などを開く */
NH.open = d => { const w = d && d.what; L.closeAll(); if (w === 'settings') openScreen('archive'); else if (w === 'signal' || w === 'control') openScreen(w); else if (w === 'shade') openScreen('archive', { cat: 'shade' }) };

/* ================= 分かりやすさ：ホームの下に小さな「使い方」 ================= */
function helpPill() { let p = $('#helpp'); const show = S.set.help !== 0 && !SC.cur; if (!show) { if (p) p.remove(); return } if (p) return; p = el('<button id="helpp" aria-label="使い方を見る">' + ico('flow') + '使い方</button>'); $('#stage').appendChild(p); p.onclick = () => helpSheet() }
function helpSheet() { const R = [['軌道をなぞる', 'アプリが回ります'], ['アプリを長押し', '動かす・詳しく見る・消す'], ['時計を長押し', 'そばに出す情報を選ぶ'], ['中心を押す／長押し', '検索 ／ 近道（軌道のアプリ・設定・最近）'], ['上から下へ引いて 左／右', 'SIGNAL（通知）／ CONTROL（切り替え）'], ['下の方から上へ払う', '全部のアプリ（GALAXY）'], ['左右に払う', 'NEXUS ／ HANGAR'], ['空いた所を長押し・つまむ', '設計室（見た目を触って変える）'], ['戻るボタン', '開いている物を1つ閉じる']];
 sheet('<div class="sh-h"><b>使い方</b><small>これだけ覚えれば使えます</small></div><div class="hp-l">' + R.map(([a, b]) => '<div class="hp-r"><b>' + a + '</b><span>' + b + '</span></div>').join('') + '</div><div class="sh-acts" style="margin-top:14px"><button class="lb" data-h="try">払う練習をする</button><button class="lb" data-h="all">全部の早見表</button><button class="lb" data-h="hide">この「使い方」を隠す</button></div>',
  (box, close) => { box.onclick = e => { const b = e.target.closest('[data-h]'); if (!b) return; close(); const a = b.dataset.h; if (a === 'try') gestTry(); else if (a === 'all') gestSheet(); else { S.set.help = 0; saveS(); helpPill(); toast('ORBIT 設定 → ORBIT について から、また出せます') } } }) }
SETS.push(['about', 'help', 'ホームに「使い方」を出す', 'sw', null, () => S.set.help === 0 ? 0 : 1, v => { S.set.help = v ? 1 : 0 }, 'つかいかた へるぷ ひんと あんない'],
 ['gest', 'orbitapps', '軌道に乗せるアプリ', 'act', null, () => orbitCap() + '個', () => orbitApps(), 'きどう のせる あぷり えらぶ ほーむ はいち'],
 ['about', 'shadeSet', '上から引く幕（ORBIT の幕）', 'act', null, () => IS_APK ? (NST.a11y ? '入' : '切') : '', () => { SC.ui.cat = 'shade'; if (SC.cur === 'archive') scRender(); else openScreen('archive', { cat: 'shade' }) }, 'まく くいっく つうち うえから しぇーど すてーたすばー']);
{ const b0 = apBody; apBody = function (tab) { let h = b0(tab); if (tab === 'save') h = h.replace(apL('はじめて'), apL('はじめて') + apRows([['help', { sub: '下に小さく。押すと操作の一覧' }]])); return h } }
on('state', helpPill); setTimeout(helpPill, 800);

/* ================= 起動 ================= */
NEWS.unshift(['sliders', 'ORBIT 設定を作り直しました', '最初は部屋の一覧。押すとその部屋。上はいつも検索'], ['orbit', '軌道に乗せるアプリ', '設定 → ホームと軌道、または中心を長押し → 軌道のアプリ'], ['layers', '上から引く幕', '端末の幕の代わりに ORBIT の幕（設定 → 上から引く幕）']);
if (IS_APK) { Object.assign(NST, NVX('state') || {}); nextSync(); mediaPoll(); on('minute', nextSync) }
{ const s0 = S0; S0 = function () { const o = s0(); o.shade = { info: ['date', 'battery', 'alarm', 'event'], tiles: ['torch', 'dnd', 'ringer', 'rotate', 'wifi', 'bt', 'lock', 'orbit'] }; o.idmap = {}; return o } }
setTimeout(() => { renderFace(false); emit('state') }, 60);

/* 戻るの積み残しを作らない：アプリの幕を直接閉じた時も、戻るの段から外す */
{ const c0 = closeApp; closeApp = function () { const c = AV && AV.close; const r = c0.apply(this, arguments); if (c) L.drop(c); return r } }
