/* 総合進化 3：ジェスチャーを自由に割り当てる（ぶつかる所は知らせる） */
const GACT = { none: ['なし', ''], signal: ['SIGNAL（通知）', 'bell'], control: ['CONTROL（操作盤）', 'sliders'], galaxy: ['GALAXY（全アプリ）', 'grid'], nexus: ['NEXUS（今やる事）', 'flow'], hangar: ['HANGAR（道具）', 'layers'],
 wface: ['WIDGETS', 'tabs'], search: ['検索', 'search'], studio: ['設計室', 'move'], map: ['宇宙マップ', 'orbit'], sys: ['星系を移る', 'orbit'], apps: ['アプリの管理', 'grid'], archive: ['ORBIT 設定', 'sliders'], tidy: ['整える', 'orbit'], lock: ['画面を消す', 'x'] };
const GSLOT = [
 ['swDL', '上から下へ引いて、左へ寄せる', 'pull', () => S.set.swapFork ? 'control' : 'signal'],
 ['swDR', '上から下へ引いて、右へ寄せる', 'pull', () => S.set.swapFork ? 'signal' : 'control'],
 ['swUp', '下の方から上へ払う', 'up', () => 'galaxy'],
 ['swUpTop', '上の方（時計のあたり）から上へ払う', 'up', () => wd().swipe ? 'wface' : 'none'],
 ['swR', '右へ払う', 'hz', () => S.set.swapLR ? 'hangar' : 'nexus'],
 ['swL', '左へ払う', 'hz', () => S.set.swapLR ? 'nexus' : 'hangar'],
 ['core', '中心の虫眼鏡を押す', 'tap', () => 'search'],
 ['dbl', '空いた所を2回たたく', 'tap', () => S.set.dbl || 'none'],
 ['lpEmpty', '空いた所を長押し', 'tap', () => 'studio'],
 ['pinch', '2本指でつまむ・広げる', 'two', () => 'studio'],
 ['two', '2本指で左右に払う', 'two', () => 'sys']];
const GDEF = k => GSLOT.find(s => s[0] === k)[3]();
if (!S.gmap || typeof S.gmap !== 'object') S.gmap = {};
function gAct(k) { if (k === 'dbl') return S.set.dbl || 'none'; if (k === 'swUpTop' && !wd().swipe) return 'none'; const v = S.gmap[k]; return v && GACT[v] ? v : GDEF(k) }
function gSet(k, v) { if (k === 'dbl') { S.set.dbl = v === 'none' ? '' : v; return } if (k === 'swUpTop') { S.wd = Object.assign(wd(), { swipe: v !== 'none' }); } S.gmap = Object.assign({}, S.gmap, { [k]: v }) }
function gFire(k, dir) { const a = gAct(k); vib(8);
 switch (a) { case 'none': return; case 'signal': case 'control': case 'galaxy': case 'nexus': case 'hangar': case 'wface': case 'apps': case 'archive': openScreen(a); return;
  case 'search': openSearch(); return; case 'studio': openHub(); return; case 'map': openMap(); return; case 'tidy': tidySheet(); return;
  case 'sys': { const n = S.sys.list.length; if (n < 2) { toast('星系が1つだけです。宇宙マップで足せます', { label: '開く', fn: openMap }); return } const d = dir || 1; sysGo((S.sys.cur + d + n) % n, d); return }
  case 'lock': APK('画面を消すのは端末の決まりで'); return } }
/* 指についてくる動き（引く・払う）はそのまま。違う動作を割り当てた時だけ、離した時に開く */
let GALT = null;
{ const s0 = gxStart, m0 = gxMove, e0 = gxEnd; gxStart = function () { if (gAct('swUp') !== 'galaxy') { GALT = { k: 'swUp', d: 0 }; return } return s0.apply(this, arguments) };
  gxMove = function (st) { if (GALT && GALT.k === 'swUp') { GALT.d = st.y0 - st.y; return } return m0.apply(this, arguments) };
  gxEnd = function (cancel) { if (GALT && GALT.k === 'swUp') { const G = GALT; GALT = null; if (!cancel && G.d > 60) gFire('swUp'); return } return e0.apply(this, arguments) } }
{ const s0 = wdStart, m0 = wdMove, e0 = wdEnd; wdStart = function () { if (gAct('swUpTop') !== 'wface') { GALT = { k: 'swUpTop', d: 0 }; return } return s0.apply(this, arguments) };
  wdMove = function (st) { if (GALT && GALT.k === 'swUpTop') { GALT.d = st.y0 - st.y; return } return m0.apply(this, arguments) };
  wdEnd = function (cancel) { if (GALT && GALT.k === 'swUpTop') { const G = GALT; GALT = null; if (!cancel && G.d > 60) gFire('swUpTop'); return } return e0.apply(this, arguments) } }
{ const s0 = hzStart, m0 = hzMove, e0 = hzEnd; hzStart = function (name) { const right = (name === 'nexus') !== !!S.set.swapLR, k = right ? 'swR' : 'swL'; if (gAct(k) !== name) { GALT = { k, d: 0 }; return } return s0.apply(this, arguments) };
  hzMove = function (st) { if (GALT && (GALT.k === 'swR' || GALT.k === 'swL')) { GALT.d = Math.abs(st.x - st.x0); return } return m0.apply(this, arguments) };
  hzEnd = function (cancel) { if (GALT && (GALT.k === 'swR' || GALT.k === 'swL')) { const G = GALT; GALT = null; if (!cancel && G.d > 70) gFire(G.k); return } return e0.apply(this, arguments) } }
{ const s0 = pullStart, e0 = pullEnd; pullStart = function (st) { if (gAct('swDL') === 'none' && gAct('swDR') === 'none') return; const r = s0.apply(this, arguments); const f = $('#fork'); if (f) { const L0 = $('.fk.l b', f), R0 = $('.fk.r b', f), nm = a => (GACT[a] || GACT.none)[0].replace(/（.*）/, ''); const lA = S.set.swapFork ? gAct('swDR') : gAct('swDL'), rA = S.set.swapFork ? gAct('swDL') : gAct('swDR'); if (L0) L0.textContent = nm(lA); if (R0) R0.textContent = nm(rA); $$('.fk small', f).forEach(s => { if (lA !== 'signal' || rA !== 'control') s.textContent = '' }) } return r };
  pullEnd = function (cancel) { const P = PULL; if (!P) return e0.apply(this, arguments); const k = P.side === 'control' ? 'swDR' : 'swDL', a = gAct(k); if (a === GDEF(k)) return e0.apply(this, arguments); const go = !cancel && P.d > 90; e0.call(this, true); if (go) gFire(k) } }
/* ---- ぶつかり・注意 ---- */
function gWarn() { const W = [], by = {};
 GSLOT.forEach(([k, t]) => { const a = gAct(k); if (a !== 'none') (by[a] = by[a] || []).push(t) });
 Object.entries(by).forEach(([a, ts]) => { if (ts.length > 1) W.push(['info', '同じ動作が' + ts.length + 'か所：' + GACT[a][0], ts.join(' ／ ') + '。どちらでも開くので問題はありません']) });
 [['galaxy', 'GALAXY（全アプリ）', 'ホームの「+」からは開けます'], ['signal', 'SIGNAL（通知）', '時計の下の通知の札を押しても開けます'], ['search', '検索', 'キーボードの「/」でも開けます']].forEach(([a, n, alt]) => { if (!by[a]) W.push(['warn', n + ' を開くジェスチャーがありません', alt]) });
 if (!by.studio) W.push(['warn', '設計室を開くジェスチャーがありません', 'ORBIT 設定 → 見た目 の「設計室で触って変える」から開けます']);
 if (gAct('swUp') !== 'none' && gAct('swUpTop') !== 'none') W.push(['info', '上へ払う が2つあります', '始める高さで分けています：時計のあたりから＝' + GACT[gAct('swUpTop')][0] + '、それより下から＝' + GACT[gAct('swUp')][0]]);
 if (gAct('pinch') !== 'none' && gAct('two') !== 'none') W.push(['info', '2本指が2つあります', '指の間の幅が変われば「つまむ」、幅を保って横へ動かせば「左右に払う」として見分けます']);
 if (gAct('two') === 'sys' && S.sys.list.length < 2) W.push(['info', '星系が1つだけなので、2本指の左右払いはまだ何もしません', '宇宙マップで星系を足すと使えます']);
 W.push(['os', 'アプリ版の注意：画面の左右の端から払うと Android の「戻る」になります', '左右に払う時は、端から少し内側で始めてください（ORBIT 設定 → 操作 の PEEK の取っ手の位置も内側にできます）']);
 W.push(['os', 'アプリ版の注意：画面の下端から上へ払うと Android の「ホーム」です', '下の方から上へ払う時は、下端の線より少し上から始めてください']);
 W.push(['os', '3本指のジェスチャーは使いません', '多くの機種で 3本指はスクリーンショットなどに使われていて、ぶつかるためです']);
 return W }
function gestTable() { sheet('', (box, close) => { const draw = () => { const W = gWarn(), nw = W.filter(w => w[0] === 'warn').length;
  box.innerHTML = '<div class="sh-h"><b>ジェスチャーの割り当て</b><small>押して、そのジェスチャーで開くものを選ぶ</small></div>' +
   '<div class="gt-l">' + GSLOT.map(([k, t, g]) => { const a = gAct(k), d = a !== GDEF(k) && !(k === 'dbl' || k === 'swUpTop'); return '<button class="gt-r" data-k="' + k + '"><span class="gt-g">' + gestPic(GPIC[k] || 'tap') + '</span><span class="gt-t"><b>' + t + '</b><small class="' + (a === 'none' ? 'off' : '') + '">' + (GACT[a] || GACT.none)[0] + (d ? ' ・ 変更済み' : '') + '</small></span>' + ico('chev') + '</button>' }).join('') + '</div>' +
   '<div class="ad-l">注意' + (nw ? ' <small>' + nw + '件</small>' : '') + '</div>' + W.map(([lv, t, s]) => '<div class="gt-w ' + lv + '"><i></i><span><b>' + esc(t) + '</b><small>' + esc(s) + '</small></span></div>').join('') +
   '<button class="lb" data-reset="1" style="width:100%;margin-top:14px">最初の割り当てに戻す</button>' };
  draw(); box.onclick = e => { if (e.target.closest('[data-reset]')) { change('ジェスチャーを最初の割り当てに戻しました', () => { S.gmap = {}; S.set.dbl = 'wface'; S.wd = Object.assign(wd(), { swipe: true }) }); draw(); return }
   const r = e.target.closest('[data-k]'); if (!r) return; const k = r.dataset.k; gPick(k, () => draw()) } }) }
function gPick(k, cb) { const cur = gAct(k), s = GSLOT.find(x => x[0] === k), opts = Object.keys(GACT).filter(a => !(a === 'sys' && s[2] !== 'two') || k === 'swR' || k === 'swL');
 sheet('<div class="sh-h"><b>' + esc(s[1]) + '</b><small>このジェスチャーで開くもの</small></div><div class="gt-p">' + opts.map(a => '<button class="lb' + (a === cur ? ' on' : '') + '" data-a="' + a + '">' + (GACT[a][1] ? ico(GACT[a][1]) : '') + GACT[a][0] + (a === GDEF(k) ? '<small>最初</small>' : '') + (a === 'lock' ? '<small>アプリ版</small>' : '') + '</button>').join('') + '</div>',
 (box, close) => { box.onclick = e => { const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a; close(); change('「' + s[1] + '」→ ' + GACT[a][0], () => gSet(k, a), { silent: true }); cb && cb() } }) }
const GPIC = { swDL: 'down', swDR: 'down', swUp: 'up', swUpTop: 'up', swR: 'right', swL: 'left', core: 'core', dbl: 'dbl', lpEmpty: 'lp', pinch: 'pinch', two: 'right' };
{ const p0 = gestPic; gestPic = function (k) { const h = p0(k); return h && h.length > 30 ? h : '<span class="gp-x">' + ({ down: '↓', up: '↑', right: '→', left: '←', core: '◎', dbl: '••', lp: '●', pinch: '⤡', tap: '•' })[k] + '</span>' } }
SETS.push(['gest', 'gmap', 'ジェスチャーの割り当て', 'act', null, () => { const n = gWarn().filter(w => w[0] === 'warn').length; return n ? '注意 ' + n : '' }, () => gestTable(), 'じぇすちゃー わりあて かえる はらう つまむ ながおし だぶるたっぷ きょうごう']);
{ const b0 = apBody; apBody = function (tab) { let h = b0(tab); if (tab === 'op') h = apL('ジェスチャー') + apRows([['gmap', { sub: '払う・引く・つまむ・2回たたく などを好きな動作に' }]]) + h; return h } }
