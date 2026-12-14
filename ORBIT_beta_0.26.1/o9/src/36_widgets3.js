/* 総合進化 5：ウィジェットの作り直し — ホームに自由に置く・スタック（時間で賢く入れ替わる）・型紙・「動く／見本／アプリ版」の区別 */
const WSAMP = { next: '見本の予定', notif: '見本の通知', greet: '未読は見本' };
function wKind(k) { if (String(k).startsWith('stk:')) return 'stack'; const g = wgOf(k); if (!g) return 'real'; if (g.app) return 'apk'; return WSAMP[k] ? 'sample' : 'real' }
const wTag = k => ({ apk: ' <em class="wt apk">アプリ版</em>', sample: ' <em class="wt smp">' + (WSAMP[k] || '見本') + '</em>', stack: ' <em class="wt stk">スタック</em>', real: ' <em class="wt ok">動く</em>' })[wKind(k)];
/* ---- スタック ---- */
if (!S.stacks || typeof S.stacks !== 'object') S.stacks = {};
const SLOT = [['', 'いつでも', null], ['am', '朝', [5, 10]], ['day', '昼', [10, 17]], ['eve', '夕', [17, 21]], ['ngt', '夜', [21, 5]]];
const inR = (r, h) => !r || (r[0] < r[1] ? h >= r[0] && h < r[1] : h >= r[0] || h < r[1]);
const CATH = { time: [5, 10], plan: [7, 17], tool: [10, 21], sys: [17, 23], deco: [21, 5] };
const stkList = s => (s.items || []).filter(k => wgOf(k));
function stkIdx(s, h) { const L0 = stkList(s); if (!L0.length) return -1; h = h == null ? new Date().getHours() : h; const man = s.man && now() - s.man < 15 * 6e4;
 if (!s.smart || man) return clamp(s.i || 0, 0, L0.length - 1);
 const R = s.rules || {}, sl = k => (SLOT.find(x => x[0] === R[k]) || SLOT[0])[2]; let j = L0.findIndex(k => R[k] && inR(sl(k), h)); if (j < 0) j = L0.findIndex(k => !R[k] && CATH[(wgOf(k) || {}).cat] && inR(CATH[wgOf(k).cat], h)); return j < 0 ? clamp(s.i || 0, 0, L0.length - 1) : j }
const stkCur = s => stkList(s)[stkIdx(s)];
function stkHTML(id, s, w, h) { const L0 = stkList(s), i = stkIdx(s), c = L0[i]; if (!c) return '<div class="stk-in nodrag" data-stk="' + id + '"><small class="stk-e">空のスタック</small></div>';
 const g = wgOf(c); return '<div class="stk-in nodrag" data-stk="' + id + '" data-w="' + w + '" data-h="' + h + '"><div class="stk-c">' + g.html(w, h) + '</div><div class="stk-dots">' + L0.map((_, j) => '<i class="' + (j === i ? 'on' : '') + '"></i>').join('') + '</div>' + (s.smart && !(s.man && now() - s.man < 15 * 6e4) ? '<em class="stk-ai">時間で</em>' : '') + '</div>' }
{ const w0 = wgOf; wgOf = k => { if (typeof k === 'string' && k.startsWith('stk:')) { const id = k.slice(4), s = S.stacks[id]; if (!s) return null;
  return { name: s.name || 'スタック', ic: 'layers', cat: 'tool', bare: 1, stack: id, sizes: [[4, 2], [2, 2], [4, 1], [2, 1]], html: (w, h) => stkHTML(id, s, w, h), act: () => { const c = stkCur(s), g = c && wgOf(c); if (g && g.act) g.act(); else stkSheet(id) } } } return w0(k) } }
function stkStep(id, d) { const s = S.stacks[id]; if (!s) return; const n = stkList(s).length; if (n < 2) return; s.i = ((stkIdx(s) + d) % n + n) % n; s.man = now(); saveS(); vib(5) }
function stkNew(items) { const id = uid(); S.stacks[id] = { name: 'スタック', items: items || ['greet', 'next', 'todo', 'usage', 'moon'], smart: 1, rules: {}, i: 0 }; return id }
/* スタックの中を上下に払う（どこに置いても）：払ったら、その札を描き直す。押した扱いにはしない */
let STKP = null, STKX = 0;
document.addEventListener('pointerdown', e => { const s = e.target.closest && e.target.closest('.stk-in'); if (!s || APP.classList.contains('hw-edit')) { STKP = null; return } STKP = { s, x: e.clientX, y: e.clientY } }, true);
document.addEventListener('pointerup', e => { const P = STKP; STKP = null; if (!P) return; const dx = e.clientX - P.x, dy = e.clientY - P.y; if (Math.abs(dy) < 28 || Math.abs(dy) < Math.abs(dx)) return; STKX = now(); stkStep(P.s.dataset.stk, dy < 0 ? 1 : -1);
 const card = P.s.closest('[data-wg]'), s = S.stacks[P.s.dataset.stk]; if (card && s) { const w = +P.s.dataset.w || 4, h = +P.s.dataset.h || 2; P.s.outerHTML = stkHTML(P.s.dataset.stk, s, w, h); const n = card.querySelector('.stk-c'); if (n && !still()) n.animate([{ transform: 'translateY(' + (dy < 0 ? 24 : -24) + 'px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 260, easing: 'cubic-bezier(.2,.8,.2,1)' }) } }, true);
document.addEventListener('click', e => { if (now() - STKX < 400 && e.target.closest && e.target.closest('.stk-in')) { e.stopPropagation(); e.preventDefault() } }, true);
function stkSheet(id) { const s = S.stacks[id]; if (!s) return; sheet('', (box, close) => { const draw = () => { const L0 = s.items, R = s.rules || {}, used = new Set(L0);
  box.innerHTML = '<div class="sh-h"><b>' + esc(s.name || 'スタック') + '</b><small>重ねた札。上下に払って送る ・ 「時間で」が入だと、朝・昼・夕・夜に合う札を自動で前に出す</small></div>' +
   '<div class="ad-row"><button class="lb' + (s.smart ? ' on' : '') + '" data-a="smart">時間で入れ替える：' + (s.smart ? '入' : '切') + '</button><button class="lb" data-a="name">名前</button></div>' +
   '<div class="ad-l">札 <small>' + L0.length + '枚 ・ 出す時間を選べる</small></div>' + L0.map((k, i) => { const g = wgOf(k); if (!g) return ''; return '<div class="stk-r"><span class="stk-n"><b>' + esc(g.name) + '</b>' + wTag(k) + '</span><div class="stk-sl">' + SLOT.map(([v, n]) => '<button class="' + ((R[k] || '') === v ? 'on' : '') + '" data-r="' + v + '" data-k="' + esc(k) + '">' + n + '</button>').join('') + '</div><button class="lb" data-up="' + i + '"' + (i ? '' : ' disabled') + ' aria-label="前へ">↑</button><button class="lb" data-x="' + i + '" aria-label="外す">' + ico('x') + '</button></div>' }).join('') +
   '<div class="ad-l">足す</div><div class="stk-add">' + Object.keys(WG).filter(k => !used.has(k)).map(k => '<button class="pill" data-add="' + k + '">' + esc(WG[k].name) + '</button>').join('') + '</div>' +
   '<button class="lb dan" data-a="del" style="width:100%;margin-top:14px">このスタックを消す</button>' };
  draw(); box.onclick = e => { const b = e.target.closest('button'); if (!b || b.disabled) return; const d = b.dataset, sv = (m, f) => { change(m, f, { silent: true }); draw() };
   if (d.a === 'smart') sv('時間で入れ替える：' + (s.smart ? '切' : '入'), () => { s.smart = s.smart ? 0 : 1; s.man = 0 });
   else if (d.a === 'name') inputDlg('スタックの名前', s.name, v => { if (v.trim()) sv('名前を変えました', () => { s.name = v.trim().slice(0, 12) }) }, 12);
   else if (d.a === 'del') { close(); change('スタックを消しました', () => { delete S.stacks[id]; S.hw = S.hw.filter(x => x.k !== 'stk:' + id); S.wface = (S.wface || []).filter(x => x.k !== 'stk:' + id); S.win.list = S.win.list.filter(x => x !== 'stk:' + id) }); }
   else if (d.r != null) sv('出す時間を変えました', () => { s.rules = Object.assign({}, s.rules, { [d.k]: d.r }); if (!d.r) delete s.rules[d.k] });
   else if (d.up != null) sv('並びを変えました', () => { const i = +d.up; s.items.splice(i - 1, 0, s.items.splice(i, 1)[0]) });
   else if (d.x != null) sv('外しました', () => { s.items.splice(+d.x, 1) });
   else if (d.add) sv('足しました', () => { s.items.push(d.add) }) } }) }
function stacksSheet() { sheet('', (box, close) => { const ids = Object.keys(S.stacks); box.innerHTML = '<div class="sh-h"><b>スタック</b><small>' + ids.length + 'つ ・ 押して編集</small></div>' + ids.map(id => '<button class="ap-r go" data-s="' + id + '"><span><b>' + esc(S.stacks[id].name || 'スタック') + '</b><small>' + stkList(S.stacks[id]).map(k => wgOf(k).name).join('・') + '</small></span>' + ico('chev') + '</button>').join('') + '<div class="sh-acts" style="margin-top:12px"><button class="lb pri" data-n="home">新しく作ってホームに置く</button><button class="lb" data-n="face">新しく作って WIDGETS に置く</button></div>';
 box.onclick = e => { const b = e.target.closest('[data-s],[data-n]'); if (!b) return; close(); if (b.dataset.s) { stkSheet(b.dataset.s); return } let id; change('スタックを作りました', () => { id = stkNew(); if (b.dataset.n === 'face') S.wface.push({ k: 'stk:' + id, w: 4, h: 2 }) }); if (b.dataset.n === 'home') hwAdd('stk:' + id) } }) }
/* ---- ホームに直接置く（自由な位置・大きさ） ---- */
if (!Array.isArray(S.hw)) S.hw = [];
const HWS = (w, h) => [w >= 250 ? 4 : 2, h >= 150 ? 2 : 1];
const hwBy = id => S.hw.find(x => x.id === id);
function renderHW() { let L0 = $('#hwl'); if (!L0) { L0 = el('<div id="hwl"></div>'); $('#planets').after(L0); hwBind(L0) } if (HWD) return;
 L0.innerHTML = S.hw.filter(x => wgOf(x.k)).map(x => { const [cw, ch] = HWS(x.w, x.h); return '<div class="hw" data-hid="' + x.id + '" style="left:' + x.x + 'px;top:' + x.y + 'px;width:' + x.w + 'px;height:' + x.h + 'px">' + wgCard(x.k, cw, ch) + '<button class="hw-x" aria-label="外す">' + ico('x') + '</button><i class="hw-rs" aria-hidden="true"></i><span class="hw-sz">' + cw + '×' + ch + '</span></div>' }).join('') }
let HWD = null;
function hwBind(L0) { let lp = 0;
 L0.addEventListener('pointerdown', e => { const h = e.target.closest('.hw'); if (!h) return; const x = hwBy(h.dataset.hid); if (!x) return; const edit = APP.classList.contains('hw-edit');
  if (edit && e.target.closest('.hw-x')) { change('ウィジェットをホームから外しました', () => { S.hw = S.hw.filter(y => y !== x) }); return }
  HWD = { h, x, id: x.id, sx: e.clientX, sy: e.clientY, x0: x.x, y0: x.y, w0: x.w, h0: x.h, mode: edit ? (e.target.closest('.hw-rs') ? 'rs' : 'mv') : 'tap', moved: false }; try { h.setPointerCapture(e.pointerId) } catch (_) { }
  if (!edit) { clearTimeout(lp); lp = setTimeout(() => { if (HWD && !HWD.moved) { HWD = null; vib(14); hwEdit(true) } }, 520) } else h.classList.add('drag') });
 L0.addEventListener('pointermove', e => { const D = HWD; if (!D) return; const dx = (e.clientX - D.sx) / HM.s, dy = (e.clientY - D.sy) / HM.s; if (Math.hypot(dx, dy) > 8) D.moved = true; const sn = v => Math.round(v / 6) * 6;
  if (D.mode === 'mv') { D.nx = clamp(sn(D.x0 + dx), 4, 390 - 4 - D.w0); D.ny = clamp(sn(D.y0 + dy), 30, 844 - 24 - D.h0); D.h.style.left = D.nx + 'px'; D.h.style.top = D.ny + 'px'; hwGuide(D) }
  else if (D.mode === 'rs') { D.nw = clamp(sn(D.w0 + dx), 84, 390 - 4 - D.x0); D.nh = clamp(sn(D.h0 + dy), 66, Math.min(340, 844 - 24 - D.y0)); D.h.style.width = D.nw + 'px'; D.h.style.height = D.nh + 'px'; const [cw, ch] = HWS(D.nw, D.nh); const t = D.h.querySelector('.hw-sz'); if (t) t.textContent = cw + '×' + ch } });
 const up = e => { const D = HWD; clearTimeout(lp); if (!D) return; HWD = null; D.h.classList.remove('drag'); $$('.hw-gd').forEach(g => g.remove());
  if (D.mode === 'tap') { if (!D.moved && e.type === 'pointerup' && now() - STKX > 400) { const g = wgOf(D.x.k); if (g && g.act) g.act(); else toast(g ? g.name : '') } return }
  if (!D.moved) { if (D.mode === 'mv' && D.x.k.startsWith('stk:')) stkSheet(D.x.k.slice(4)); return }
  if (D.mode === 'mv') change('動かしました', () => { const y = hwBy(D.id); y.x = D.nx; y.y = D.ny }, { silent: true }); else change('大きさを変えました', () => { const y = hwBy(D.id); y.w = D.nw; y.h = D.nh }, { silent: true }) };
 L0.addEventListener('pointerup', up); L0.addEventListener('pointercancel', up) }
/* 揃える目安：ほかの札の端・画面の中心に近づいたら線を出す */
function hwGuide(D) { $$('.hw-gd').forEach(g => g.remove()); const L0 = $('#hwl'), xs = [195], ys = []; S.hw.forEach(o => { if (o.id === D.id) return; xs.push(o.x, o.x + o.w); ys.push(o.y, o.y + o.h) }); const cx = D.nx + D.w0 / 2;
 if (Math.abs(cx - 195) < 4) L0.appendChild(el('<i class="hw-gd v" style="left:195px"></i>'));
 xs.forEach(v => { if (Math.abs(D.nx - v) < 4 || Math.abs(D.nx + D.w0 - v) < 4) L0.appendChild(el('<i class="hw-gd v" style="left:' + v + 'px"></i>')) }); ys.forEach(v => { if (Math.abs(D.ny - v) < 4 || Math.abs(D.ny + D.h0 - v) < 4) L0.appendChild(el('<i class="hw-gd h" style="top:' + v + 'px"></i>')) }) }
function hwSpot(w, h) { for (let y = 336; y < 844 - 30 - h; y += 12) for (const x of [14, 390 - 14 - w, Math.round((390 - w) / 2)]) { if (!S.hw.some(o => x < o.x + o.w && x + w > o.x && y < o.y + o.h && y + h > o.y)) return [x, y] } return [14, 336] }
function hwAdd(k) { const g = wgOf(k); if (!g) return; const s = g.sizes[0], w = s[0] > 2 ? 362 : 172, h = s[1] > 1 ? 168 : 84, [x, y] = hwSpot(w, h); change('「' + g.name + '」をホームに置きました。好きな所へ動かせます', () => { S.hw.push({ id: uid(), k, x, y, w, h }) }); hwEdit(true) }
const hwClose = () => hwEdit(false);
function hwEdit(on) { const was = APP.classList.contains('hw-edit'); if (on === was) return; APP.classList.toggle('hw-edit', on); let b = $('#hwbar');
 if (on) { if (!b) { b = el('<div id="hwbar" role="toolbar" aria-label="ホームのウィジェットを編集"><span><b>ホームのウィジェット</b><small>動かす：つかんで ・ 大きさ：右下の角</small></span><button class="lb" data-h="add">' + ico('plus') + '置く</button><button class="lb" data-h="tpl">型紙</button><button class="lb pri" data-h="done">完了</button></div>'); APP.appendChild(b); b.onclick = e => { const t = e.target.closest('[data-h]'); if (!t) return; const a = t.dataset.h; if (a === 'done') hwEdit(false); else if (a === 'add') addWidgetSheet('home'); else tplSheet() } } L.push({ close: hwClose }); renderHW() }
 else { if (b) b.remove(); L.drop(hwClose); renderHW() } }
/* ---- 型紙（まとめて並べる。戻すで元通り） ---- */
const TPL = [['simple', 'シンプル', '時計と予定だけ。静かなホーム', [['analog', 2, 2], ['next', 2, 2], ['month', 4, 2]], [['week', 14, 336, 362, 78]]],
 ['plan', '予定を先に', '今日の流れが一目で', [['greet', 4, 1], ['next', 4, 2], ['week', 4, 1], ['todo', 4, 2], ['month', 4, 2]], [['next', 14, 336, 362, 84]]],
 ['focus', '集中', 'タイマーとやることを近くに', [['focus', 2, 2], ['timer', 2, 2], ['todo', 4, 2], ['quick', 2, 2], ['usage', 2, 2]], [['focus', 14, 336, 172, 84], ['todo', 204, 336, 172, 84]]],
 ['night', '夜', '月と星。明るい物は少なく', [['moon', 2, 2], ['star', 2, 2], ['sun', 4, 1], ['battery', 2, 1], ['day', 2, 1]], [['moon', 14, 336, 172, 84]]],
 ['smart', '賢いスタック', '一枚の場所で、時間に合う札が自動で前に', [['stk', 4, 2], ['apps', 4, 1], ['month', 4, 2]], [['stk', 14, 336, 362, 168]]]];
function tplApply(t, to) { change('型紙「' + t[1] + '」を' + (to === 'home' ? 'ホーム' : 'WIDGETS') + 'に当てました', () => { let sid = null; const key = k => k === 'stk' ? 'stk:' + (sid || (sid = stkNew())) : k;
  if (to === 'home') S.hw = t[4].map(([k, x, y, w, h]) => ({ id: uid(), k: key(k), x, y, w, h })).filter(x => wgOf(x.k));
  else S.wface = t[3].map(([k, w, h]) => { const kk = key(k), s = fitSz(kk, [w, h]); return { k: kk, w: s[0], h: s[1] } }).filter(x => wgOf(x.k)) }) }
function tplSheet() { sheet('', (box, close) => { let to = 'face'; const draw = () => { box.innerHTML = '<div class="sh-h"><b>ウィジェットの型紙</b><small>まとめて並べ替える。今の並びは「戻す」で戻せる</small></div><div class="ar-seg" style="margin-bottom:12px">' + [['face', 'WIDGETS に'], ['home', 'ホームに']].map(([k, n]) => '<button class="' + (to === k ? 'on' : '') + '" data-to="' + k + '">' + n + '</button>').join('') + '</div>' +
  TPL.map((t, i) => '<button class="tp-r" data-t="' + i + '"><span class="tp-pv">' + (to === 'home' ? t[4] : t[3]).map(x => { const k = x[0], w = to === 'home' ? x[3] / 390 * 100 : x[1] * 25, h = to === 'home' ? x[4] / 4 : x[2] * 18; return '<i style="width:calc(' + w + '% - 4px);height:' + h + 'px"><small>' + esc(k === 'stk' ? 'スタック' : (WG[k] || {}).name || k) + '</small></i>' }).join('') + '</span><span class="tp-t"><b>' + t[1] + '</b><small>' + t[2] + '</small></span></button>').join('') };
 draw(); box.onclick = e => { const b = e.target.closest('[data-to],[data-t]'); if (!b) return; if (b.dataset.to) { to = b.dataset.to; draw(); return } close(); tplApply(TPL[+b.dataset.t], to) } }) }
SETS.push(['tools', 'hwEdit', 'ホームのウィジェット（自由に置く）', 'act', null, () => S.hw.length + '枚', () => { if (SC.cur) closeScreen(true); setTimeout(() => hwEdit(true), 260) }, 'うぃじぇっと ほーむ じゆう はいち おおきさ'],
 ['tools', 'wtpl', 'ウィジェットの型紙', 'act', null, () => TPL.length + '種', () => tplSheet(), 'うぃじぇっと かたがみ てんぷれーと まとめて'],
 ['tools', 'stacks', 'スタック（重ねた札）', 'act', null, () => Object.keys(S.stacks).length + 'つ', () => stacksSheet(), 'すたっく かさね じかん かしこい すまーと']);
{ const b0 = apBody; apBody = function (tab) { let h = b0(tab); if (tab === 'parts') h = apL('ウィジェット') + apRows([['hwEdit', { sub: 'ホームの好きな所に、好きな大きさで。長押しでも編集' }], ['stacks', { sub: '時間で入れ替わる札の束' }], 'wtpl']) + h; return h } }
on('state', renderHW); on('minute', renderHW); renderHW();
