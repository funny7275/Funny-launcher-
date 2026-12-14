/* 総合進化 2：星系（複数ホーム＝惑星型ホーム。モードもこれを使う）・宇宙マップ・壁紙・ドック・アイコン調整・配置ロック／整える／配置の控え */
const SYSF = ['layout', 'order', 'hidden', 'parked', 'accent', 'tone', 'orb', 'coreK'];
const cp = v => v == null ? v : JSON.parse(JSON.stringify(v));
function sysSnap(name) { const o = { id: uid(), name, wall: { t: 'none', blur: 0, dim: .3 } }; SYSF.forEach(k => o[k] = cp(S[k])); return o }
if (!S.sys || !Array.isArray(S.sys.list) || !S.sys.list.length) S.sys = { cur: 0, list: [sysSnap('日常')] };
const sysCur = () => S.sys.list[S.sys.cur] || S.sys.list[0];
function sysSave() { const c = sysCur(); if (c) SYSF.forEach(k => c[k] = cp(S[k])) }
function sysLoad(i) { const c = S.sys.list[i]; if (!c) return; SYSF.forEach(k => { if (c[k] != null) S[k] = cp(c[k]) }); S.sys.cur = i }
/* 星系を移る：今の星系が奥へ去り、次が反対側から来る（研究室 SY 空間移動） */
let SYB = false;
function sysGo(i, dir) { if (SYB || i === S.sys.cur || !S.sys.list[i]) return; const st = $('#stage'), d = dir || (i > S.sys.cur ? 1 : -1); SYB = true; vib(10);
 const swap = () => { sysSave(); sysLoad(i); HM.off = []; saveS(); wallApply(); emit('state', 'layout'); sysDots(); renderDock() };
 if (still() || !st.animate) { swap(); SYB = false; toast(sysCur().name + ' の星系'); return }
 st.animate([{ translate: '0 0', scale: '1', rotate: '0deg', opacity: 1 }, { translate: (-d * 60) + '% 0', scale: '.4', rotate: (-d * 10) + 'deg', opacity: 0 }], { duration: 340, easing: 'cubic-bezier(.5,0,.75,0)' }).onfinish = () => {
  swap(); st.animate([{ translate: (d * 55) + '% 0', scale: '.35', rotate: (d * 10) + 'deg', opacity: 0 }, { translate: '0 0', scale: '1', rotate: '0deg', opacity: 1 }], { duration: 460, easing: 'cubic-bezier(.15,.85,.25,1)' }).onfinish = () => { SYB = false };
  toast(sysCur().name + ' の星系') } }
/* 2本指で左右に払う → 星系を移る（つまむ＝設計室 とは指の間の距離で分ける） */
APP.addEventListener('pointermove', () => { const P = GS.pinch; if (!P || P.done || S.sys.list.length < 2 || SC.cur) return; const cx = (P.a.x + P.b.x) / 2, cy = (P.a.y + P.b.y) / 2; if (!P.c0) { P.c0 = [cx, cy]; return }
 const k = Math.hypot(P.a.x - P.b.x, P.a.y - P.b.y) / Math.max(1, P.d0), dx = (cx - P.c0[0]) / HM.s; if (Math.abs(dx) > 70 && k > .82 && k < 1.22) { P.done = true; const n = S.sys.list.length; sysGo((S.sys.cur + (dx < 0 ? 1 : -1) + n) % n, dx < 0 ? 1 : -1) } });
/* 星系の印（2つ以上ある時だけ。押すと宇宙マップ） */
function sysDots() { let e = $('#sysdots'); const n = S.sys.list.length; if (n < 2) { if (e) e.remove(); return } if (!e) { e = el('<button id="sysdots" aria-label="宇宙マップを開く"></button>'); $('#stage').appendChild(e); e.onclick = () => openMap() }
 e.innerHTML = S.sys.list.map((_, i) => '<i class="' + (i === S.sys.cur ? 'on' : '') + '"></i>').join('') }
/* ---- 宇宙マップ ---- */
const miniSys = (c, on) => { const L0 = LAY[c.layout] || LAY.dial, n = (c.order || []).filter(id => appBy(id) && !(c.hidden || []).includes(id)).length; let s = '<circle cx="50" cy="50" r="44" fill="none" stroke="rgba(242,239,232,.14)"/><circle cx="50" cy="50" r="28" fill="none" stroke="rgba(242,239,232,.1)"/>';
 for (let k = 0; k < Math.min(14, n); k++) { const r = k < 8 ? 44 : 28, m = k < 8 ? Math.min(8, n) : n - 8, a = (k < 8 ? k : k - 8) / Math.max(1, m) * Math.PI * 2 + (c.name.length % 5); s += '<circle cx="' + (50 + r * Math.cos(a)).toFixed(1) + '" cy="' + (50 + r * Math.sin(a)).toFixed(1) + '" r="4" fill="#2a2a2f"/>' }
 return '<svg viewBox="0 0 100 100" aria-hidden="true">' + s + '<circle cx="50" cy="50" r="9" fill="' + (on ? 'var(--ac)' : '#333') + '"/></svg>' };
function openMap() { if ($('#smap')) return; const m = el('<div id="smap" role="dialog" aria-label="宇宙マップ"><div class="sm-hd"><b>宇宙マップ</b><small>星系を押すと移る ・ 長押しで編集</small></div><div class="sm-g"></div><button class="lb sm-x">閉じる</button></div>'); APP.appendChild(m);
 const draw = () => { $('.sm-g', m).innerHTML = S.sys.list.map((c, i) => '<button class="sm-s' + (i === S.sys.cur ? ' on' : '') + '" data-i="' + i + '">' + miniSys(c, i === S.sys.cur) + '<b>' + esc(c.name) + '</b><small>' + ((LAY[c.layout] || {}).name || c.layout || '') + '</small></button>').join('') + '<button class="sm-s add" data-add="1"><span>' + ico('plus') + '</span><b>星系を足す</b><small>今の星系を写して始める</small></button>' }; draw();
 const close = (cb) => { L.drop(cl); m.animate([{ opacity: 1 }, { opacity: 0 }], { duration: still() ? 1 : 220 }).onfinish = () => { m.remove(); cb && cb() } }; const cl = { close: () => close() }; L.push(cl);
 if (!still()) { $('#stage').animate([{ scale: '1' }, { scale: '.86', opacity: .3 }], { duration: 320, easing: 'cubic-bezier(.3,0,.2,1)', fill: 'forwards' }).id = 'mapz'; m.animate([{ opacity: 0, scale: '1.15' }, { opacity: 1, scale: '1' }], { duration: 360, easing: 'cubic-bezier(.2,.8,.2,1)' }) }
 const unz = () => $('#stage').getAnimations().filter(a => a.id === 'mapz').forEach(a => a.cancel());
 m.onclick = e => { if (e.target.closest('.sm-x')) { close(unz); return } const b = e.target.closest('[data-i],[data-add]'); if (!b || justLP(b)) return; if (b.dataset.add) { sysAdd(); draw(); return } const i = +b.dataset.i; vib(8); close(() => { unz(); sysGo(i) }) };
 $$('[data-i]', m).forEach(b => longPress(b, 480, () => sysEdit(+b.dataset.i, draw))); m._draw = draw }
function sysAdd() { const nm = ['学習', 'ゲーム', '仕事', 'シンプル', '週末'].find(n => !S.sys.list.some(c => c.name === n)) || '星系 ' + (S.sys.list.length + 1); sysSave(); change('「' + nm + '」の星系を作りました（今の星系を写しました）', () => { const c = sysSnap(nm); S.sys.list.push(c) }); sysDots() }
function sysEdit(i, redraw) { const c = S.sys.list[i]; if (!c) return; sheet('<div class="sh-h"><b>' + esc(c.name) + '</b><small>星系の編集</small></div><div class="sh-acts"><button class="lb" data-a="name">名前</button><button class="lb" data-a="wall">壁紙</button><button class="lb" data-a="dup">複製</button><button class="lb" data-a="l"' + (i ? '' : ' disabled') + '>前へ</button><button class="lb" data-a="r"' + (i < S.sys.list.length - 1 ? '' : ' disabled') + '>後ろへ</button><button class="lb dan" data-a="del"' + (S.sys.list.length > 1 ? '' : ' disabled') + '>消す</button></div>',
 (box, close) => { box.onclick = e => { const b = e.target.closest('[data-a]'); if (!b || b.disabled) return; const a = b.dataset.a; close(); const re = () => { redraw && redraw(); sysDots() };
  if (a === 'name') inputDlg('星系の名前', c.name, v => { if (v.trim()) { change('名前を変えました', () => { c.name = v.trim().slice(0, 12) }); re() } }, 12);
  else if (a === 'wall') wallSheet(i);
  else if (a === 'dup') { if (i === S.sys.cur) sysSave(); change('複製しました', () => { const d = cp(c); d.id = uid(); d.name = c.name + 'の写し'; S.sys.list.splice(i + 1, 0, d) }); re() }
  else if (a === 'l' || a === 'r') { sysSave(); change('並びを変えました', () => { const j = i + (a === 'l' ? -1 : 1), cur = sysCur(); S.sys.list.splice(i, 1); S.sys.list.splice(j, 0, c); S.sys.cur = S.sys.list.indexOf(cur) }, { silent: true }); re() }
  else if (a === 'del') ask('「' + c.name + '」の星系を消しますか？', 'アプリは消えません。ホームの並びと壁紙だけが消えます。あとで「戻す」で取り消せます。', '消す', () => { const wasCur = i === S.sys.cur; if (!wasCur) sysSave(); change('「' + c.name + '」を消しました', () => { S.sys.list.splice(i, 1); if (wasCur) sysLoad(0); else if (S.sys.cur > i) S.sys.cur--; }); wallApply(); emit('state', 'layout'); re() }, true) } }) }
/* ---- 壁紙（星系ごと）。写真は端末の中だけ（o9: の箱）に縮めて保存 ---- */
const WPK = id => PFX + 'wp:' + id;
const WCOL = ['#0b1220', '#120b18', '#0c1410', '#16100a', '#101014', '#1a0d0d'];
function wallApply() { let w = $('#wall'); if (!w) { w = el('<div id="wall" aria-hidden="true"><i class="img"></i><i class="dim"></i></div>'); APP.insertBefore(w, APP.firstChild) } const c = sysCur(), W = c.wall || { t: 'none' }, img = $('.img', w), dim = $('.dim', w);
 w.dataset.t = W.t; img.style.backgroundImage = ''; img.style.background = ''; img.style.filter = W.blur ? 'blur(' + W.blur + 'px)' : ''; dim.style.opacity = W.t === 'none' ? 0 : Math.max(W.dim || 0, W.lum > .45 ? .5 : 0);
 if (W.t === 'color') img.style.background = 'radial-gradient(120% 80% at 50% 20%,' + W.c + ',#000)';
 else if (W.t === 'neb') img.style.background = 'radial-gradient(60% 50% at 30% 35%,rgba(90,110,200,.35),transparent),radial-gradient(50% 50% at 75% 65%,rgba(160,80,170,.28),transparent),radial-gradient(50% 40% at 50% 90%,rgba(60,150,160,.22),transparent),#030306';
 else if (W.t === 'img') { let d = null; try { d = localStorage.getItem(WPK(c.id)) } catch (_) { } if (d) img.style.backgroundImage = 'url(' + d + ')' }
 APP.classList.toggle('has-wall', W.t !== 'none') }
function wallSet(i, patch) { const c = S.sys.list[i]; change('壁紙を変えました', () => { c.wall = Object.assign({ t: 'none', blur: 0, dim: .3 }, c.wall, patch) }, { silent: true }); if (i === S.sys.cur) wallApply() }
function wallSheet(i) { if (i == null) i = S.sys.cur; const c = S.sys.list[i]; sheet('', (box, close) => { const draw = () => { const W = c.wall || { t: 'none' };
  box.innerHTML = '<div class="sh-h"><b>壁紙 ・ ' + esc(c.name) + '</b><small>星系ごとに違う壁紙。写真はこの端末の中だけに保存</small></div>' +
   '<div class="wp-g"><button class="wp' + (W.t === 'none' ? ' on' : '') + '" data-t="none"><i style="background:#000"></i>なし（漆黒）</button><button class="wp' + (W.t === 'neb' ? ' on' : '') + '" data-t="neb"><i style="background:radial-gradient(circle at 30% 35%,#3a4a8a,transparent 60%),radial-gradient(circle at 75% 65%,#6a3070,transparent 60%),#030306"></i>星雲</button>' +
   WCOL.map(col => '<button class="wp' + (W.t === 'color' && W.c === col ? ' on' : '') + '" data-c="' + col + '"><i style="background:radial-gradient(circle at 50% 20%,' + col + ',#000)"></i>色</button>').join('') +
   '<label class="wp' + (W.t === 'img' ? ' on' : '') + '"><i>' + ico('plus') + '</i>写真を選ぶ<input type="file" accept="image/*" hidden></label></div>' +
   (W.t !== 'none' ? '<div class="wp-r"><span>ぼかし</span><input type="range" min="0" max="20" step="1" value="' + (W.blur || 0) + '" data-k="blur" aria-label="ぼかし"></div><div class="wp-r"><span>暗さ</span><input type="range" min="0" max=".8" step=".05" value="' + (W.dim || 0) + '" data-k="dim" aria-label="暗さ"></div>' : '') +
   (W.t === 'img' && W.ac ? '<button class="lb" data-ac="' + W.ac + '" style="margin-top:10px"><i style="width:14px;height:14px;border-radius:50%;background:' + W.ac + '"></i>壁紙から取った色を合図の色にする</button>' : '') +
   (W.lum > .45 ? '<p class="wp-n">明るい写真なので、文字が読めるように自動で暗くしています。</p>' : '') };
  draw(); box.onclick = e => { const b = e.target.closest('[data-t],[data-c],[data-ac]'); if (!b) return; if (b.dataset.ac) { change('合図の色を変えました', () => { S.accent = b.dataset.ac }); close(); return } if (b.dataset.t) wallSet(i, { t: b.dataset.t }); else wallSet(i, { t: 'color', c: b.dataset.c }); draw() };
  box.oninput = e => { const r = e.target.closest('[data-k]'); if (!r) return; const p = { [r.dataset.k]: +r.value }; c.wall = Object.assign({}, c.wall, p); if (i === S.sys.cur) wallApply() };
  box.onchange = e => { const r = e.target.closest('[data-k]'); if (r) { saveS(); return } const f = e.target.files && e.target.files[0]; if (!f) return; wallFile(f, (d, lum, ac) => { try { localStorage.setItem(WPK(c.id), d) } catch (_) { toast('写真が大きすぎて保存できませんでした。小さめの写真を選んでください'); return } wallSet(i, { t: 'img', lum, ac }); draw() }) } }) }
function wallFile(f, cb) { const r = new FileReader(); r.onload = () => { const im = new Image(); im.onload = () => { const k = Math.min(1, 1080 / Math.max(im.width, im.height)), cv = document.createElement('canvas'); cv.width = Math.round(im.width * k); cv.height = Math.round(im.height * k); const x = cv.getContext('2d'); x.drawImage(im, 0, 0, cv.width, cv.height);
  const s = document.createElement('canvas'); s.width = s.height = 24; const sx = s.getContext('2d'); sx.drawImage(cv, 0, 0, 24, 24); const D = sx.getImageData(0, 0, 24, 24).data; let L0 = 0, best = null, bs = -1; for (let i = 0; i < D.length; i += 4) { const R = D[i], G = D[i + 1], B = D[i + 2], mx = Math.max(R, G, B), mn = Math.min(R, G, B), sat = mx ? (mx - mn) / mx : 0; L0 += (.2126 * R + .7152 * G + .0722 * B) / 255; const sc = sat * (mx / 255); if (sc > bs && mx > 90) { bs = sc; best = [R, G, B] } }
  const ac = best ? '#' + best.map(v => Math.round(Math.min(255, v * 1.1)).toString(16).padStart(2, '0')).join('') : null; cb(cv.toDataURL('image/jpeg', .82), L0 / (D.length / 4), ac) }; im.src = r.result }; r.readAsDataURL(f) }
document.addEventListener('click', e => { const b = e.target.closest('[data-x="wall"]'); if (!b) return; e.stopPropagation(); e.preventDefault(); wallSheet() }, true);
/* ---- ドック（どの星系でも同じ。下に固定） ---- */
if (!Array.isArray(S.dock)) S.dock = ['電話', 'メッセージ', 'カメラ', 'ブラウザ']; if (S.dockOn == null) S.dockOn = 0;
function renderDock() { let d = $('#dock'); if (!S.dockOn) { if (d) d.remove(); APP.classList.remove('has-dock'); return } if (!d) { d = el('<div id="dock" role="toolbar" aria-label="ドック"></div>'); $('#stage').appendChild(d); d.addEventListener('click', e => { const b = e.target.closest('[data-id]'); if (b && !justLP(b)) launch(b.dataset.id, fromEl(b)) }) }
 APP.classList.add('has-dock'); const sz = +S.dockSz || 46, H = +S.dockH || 68, ids = S.dock.filter(id => appBy(id) && !isHid(id));
 d.style.cssText = 'top:' + (844 - 30 - H) + 'px;height:' + H + 'px;--dbg:' + (S.dockBg == null ? .55 : S.dockBg) + ';--dsz:' + sz + 'px';
 d.innerHTML = ids.length ? ids.map(id => '<button class="stone" data-id="' + esc(id) + '" aria-label="' + esc(appBy(id).name) + '">' + appIco(appBy(id)) + (unreadOf(id) ? '<i class="udot"></i>' : '') + '</button>').join('') : '<span class="dk-e">ドックに置くアプリを選んでください（ORBIT 設定 → 部品）</span>';
 $$('[data-id]', d).forEach(b => longPress(b, 460, () => appDetail(b.dataset.id))) }
function dockSheet() { sheet('', (box, close) => { const draw = () => { box.innerHTML = '<div class="sh-h"><b>ドックのアプリ</b><small>押して足す／外す。最大7つ。並びは押した順</small></div><div class="dk-sel">' + S.dock.filter(id => appBy(id)).map((id, i) => '<button class="lb on" data-x="' + esc(id) + '">' + (i + 1) + ' ' + esc(appBy(id).name) + '</button>').join('') + '</div><div class="sh-acts" style="margin-top:12px">' + APPS.filter(a => !S.dock.includes(a.id) && !isHid(a.id)).map(a => '<button class="lb" data-x="' + esc(a.id) + '">' + esc(a.name) + '</button>').join('') + '</div>' };
 draw(); box.onclick = e => { const b = e.target.closest('[data-x]'); if (!b) return; const id = b.dataset.x; change(S.dock.includes(id) ? 'ドックから外しました' : 'ドックに置きました', () => { S.dock = S.dock.includes(id) ? S.dock.filter(x => x !== id) : S.dock.concat(id).slice(-7) }, { silent: true }); draw() } }) }
/* ---- 配置：ロック・整える・控え・初期化 ---- */
{ const m0 = enterMove; enterMove = function (id, pt) { if (S.lock) { toast('配置はロック中です（ORBIT 設定 → 操作 で外せます）'); vib([8, 40, 8]); return } return m0(id, pt) } }
function tidy(by) { const ids = homeIds(), rest = S.order.filter(id => !ids.includes(id)); let L0 = ids.map(appBy).filter(Boolean);
 L0 = by === 'cat' ? L0.sort((a, b) => catsAll().indexOf(a.cat) - catsAll().indexOf(b.cat) || byUse(a, b)) : by === 'name' ? L0.sort((a, b) => a.name.localeCompare(b.name, 'ja')) : L0.sort(byUse);
 const pl = $('#planets'); const run = () => change('整えました（' + ({ cat: 'カテゴリごと', name: '名前順', use: 'よく使う順' })[by] + '）', () => { S.order = L0.map(a => a.id).concat(rest); S.parked = {} }, { why: 'layout' });
 if (still() || !pl.animate) { run(); return } vib([10, 40, 16]); pl.animate([{ scale: '1', rotate: '0deg', opacity: 1 }, { scale: '.15', rotate: '200deg', opacity: .2 }], { duration: 420, easing: 'cubic-bezier(.6,0,.8,.4)', transformOrigin: '50% 66%' }).onfinish = () => { run(); pl.animate([{ scale: '.2', opacity: .2 }, { scale: '1.05', opacity: 1, offset: .7 }, { scale: '1' }], { duration: 560, easing: 'cubic-bezier(.2,.8,.2,1)' }) } }
function tidySheet() { sheet('<div class="sh-h"><b>整える</b><small>ホームの惑星を中心へ引き寄せて並べ直す。「戻す」で元に戻せる</small></div><div class="sh-acts"><button class="lb" data-b="cat">カテゴリごと</button><button class="lb" data-b="use">よく使う順</button><button class="lb" data-b="name">名前順</button></div>', (box, close) => { box.onclick = e => { const b = e.target.closest('[data-b]'); if (!b) return; close(); setTimeout(() => tidy(b.dataset.b), 200) } }) }
if (!Array.isArray(S.homeSaves)) S.homeSaves = [];
function savesSheet() { sheet('', (box, close) => { const draw = () => { box.innerHTML = '<div class="sh-h"><b>配置の控え</b><small>今のホームの型と並びを控えて、あとで戻す（10個まで）</small></div><button class="lb pri" data-s="now" style="width:100%">今の配置を控える</button><div class="hs-list">' + (S.homeSaves.length ? S.homeSaves.map((h, i) => '<div class="row4"><span><b>' + esc(h.name) + '</b><small>' + new Date(h.t).toLocaleString('ja-JP') + ' ・ ' + ((LAY[h.layout] || {}).name || h.layout) + '</small></span><button class="lb" data-r="' + i + '">戻す</button><button class="lb" data-x="' + i + '" aria-label="消す">' + ico('x') + '</button></div>').join('') : '<p class="tl-e">まだありません</p>') + '</div>' };
 draw(); box.onclick = e => { const b = e.target.closest('[data-s],[data-r],[data-x]'); if (!b) return; if (b.dataset.s) { change('配置を控えました', () => { S.homeSaves = [{ name: sysCur().name + ' の配置', t: now(), layout: S.layout, order: cp(S.order), hidden: cp(S.hidden) }].concat(S.homeSaves).slice(0, 10) }, { silent: true }); draw() }
  else if (b.dataset.r != null) { const h = S.homeSaves[+b.dataset.r]; close(); change('控えの配置に戻しました', () => { S.layout = h.layout; S.order = cp(h.order); S.hidden = cp(h.hidden); HM.off = [] }, { why: 'layout' }) }
  else { change('控えを消しました', () => { S.homeSaves = S.homeSaves.filter((_, i) => i !== +b.dataset.x) }, { silent: true }); draw() } } }) }
/* ---- アイコンの透明度・名前の大きさ ---- */
function iconVars() { APP.style.setProperty('--pop', S.pop == null ? 1 : S.pop); APP.style.setProperty('--pnz', S.pnz || 1) }
SETS.push(['look', 'systems', '星系（ホーム）と宇宙マップ', 'act', null, () => S.sys.list.length + 'つ', () => { if (SC.cur) closeScreen(true); setTimeout(openMap, 220) }, 'せいけい ほーむ ふくすう ぺーじ うちゅう まっぷ'],
 ['look', 'wallp', 'この星系の壁紙', 'act', null, () => ({ none: 'なし', neb: '星雲', color: '色', img: '写真' })[(sysCur().wall || {}).t || 'none'], () => wallSheet(), 'かべがみ はいけい しゃしん'],
 ['look', 'pop', 'アイコンの濃さ', 'range', () => [.4, 1, .05], () => S.pop == null ? 1 : +S.pop, v => { S.pop = +v }, 'あいこん とうめいど こさ'],
 ['look', 'pnz', 'アプリ名の大きさ', 'range', () => [.8, 1.4, .05], () => +S.pnz || 1, v => { S.pnz = +v }, 'あぷりめい もじ おおきさ なまえ'],
 ['parts', 'dockOn', 'ドック', 'sw', null, () => S.dockOn ? 1 : 0, v => { S.dockOn = v ? 1 : 0 }, 'どっく したの こてい'],
 ['parts', 'dockApps', 'ドックのアプリ', 'act', null, () => S.dock.length + 'つ', () => dockSheet(), 'どっく あぷり'],
 ['parts', 'dockSz', 'ドックのアイコンの大きさ', 'range', () => [36, 56, 2], () => +S.dockSz || 46, v => { S.dockSz = +v }, 'どっく おおきさ'],
 ['parts', 'dockH', 'ドックの高さ', 'range', () => [56, 88, 2], () => +S.dockH || 68, v => { S.dockH = +v }, 'どっく たかさ'],
 ['parts', 'dockBg', 'ドックの地の濃さ', 'range', () => [0, 1, .05], () => S.dockBg == null ? .55 : +S.dockBg, v => { S.dockBg = +v }, 'どっく はいけい とうめい'],
 ['op', 'lock', '配置をロック', 'sw', null, () => S.lock ? 1 : 0, v => { S.lock = v ? 1 : 0 }, 'ろっく はいち こてい'],
 ['op', 'tidy', '整える（重力で並べ直す）', 'act', null, () => '', () => { if (SC.cur) closeScreen(true); setTimeout(tidySheet, 220) }, 'ととのえる せいれつ じゅうりょく'],
 ['op', 'homeSaves', '配置の控え', 'act', null, () => S.homeSaves.length + '個', () => savesSheet(), 'はいち ひかえ こぴー ふくげん'],
 ['op', 'homeReset', 'ホームの配置を最初に戻す', 'act', null, () => '', () => ask('ホームの並びを最初に戻しますか？', 'アプリの並びと隠したアプリが最初の状態に戻ります。「戻す」で取り消せます。', '戻す', () => change('ホームの配置を最初に戻しました', () => { const d = S0(); S.order = d.order; S.hidden = d.hidden; S.parked = {}; HM.off = [] }, { why: 'layout' }), true), 'しょきか さいしょ はいち']);
{ const b0 = apBody; apBody = function (tab) { let h = b0(tab);
  if (tab === 'look') h = apL('ホーム（星系）') + apRows([['systems', { sub: '用途ごとのホーム。2本指で左右に払っても移れる' }], ['wallp', { sub: '星系ごとに違う壁紙' }]]) + h + apL('アイコン') + apRows(['pop', 'pnz']);
  if (tab === 'parts') h = apL('ドック') + apRows([['dockOn', { sub: 'どの星系でも下に同じアプリ' }], 'dockApps', 'dockSz', 'dockH', 'dockBg']) + h;
  if (tab === 'op') h += apL('配置') + apRows([['lock', { sub: 'うっかり動かさないように' }], 'tidy', 'homeSaves', 'homeReset']);
  return h } }
on('state', () => { renderDock(); sysDots(); iconVars() }); wallApply(); renderDock(); sysDots(); iconVars();
