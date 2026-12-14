
/* ---- 70_houi.js ---- 0.11「方位」：覚える事を「4つの方位＋中心＋長押し」だけにする作り直し。
   考え方と、やめた物・まとめた物の一覧は docs/ORBIT_方位.md。
   ・上から引く＝空（通知｜切り替え を1つの場所の2面に） ・下から払う＝すべてのアプリ ・右へ＝いま（NEXUS） ・左へ＝ウィジェット ・中心＝探す
   ・HANGAR と PEEK は方位から外した（中身は NEXUS・検索と重なるため。検索と設定からは今も開ける）
   ・案内は「使ったら消える目印」。設定は「よく使う物」だけ先に見せる */

/* 1. 方位の初期値（自分で割り当てを変えた人の物はそのまま） */
{ const slot = k => GSLOT.find(s => s[0] === k);
  slot('swL')[3] = () => S.set.swapLR ? 'nexus' : 'wface'; slot('swR')[3] = () => S.set.swapLR ? 'wface' : 'nexus';
  slot('swUpTop')[3] = () => 'none'; slot('swUpTop')[1] = '上の方（時計のあたり）から上へ払う（初期は何もしない）';
  SCAX.wface = ['x', 1]; }
{ const g0 = gAct; gAct = function (k) { if (k === 'swUpTop' && !(S.gmap && S.gmap.swUpTop)) return 'none'; return g0.apply(this, arguments) } }

/* 2. 端の取っ手（PEEK）は初期では出さない。設定で出せる */
{ const p0 = placeHandle; placeHandle = function () { p0.apply(this, arguments); const h = $('#handle'); if (h) h.style.display = S.set.pkOn ? '' : 'none' }; placeHandle() }
SETS.push(['gest', 'pkOn', '端の取っ手（PEEK）を出す', 'sw', null, () => S.set.pkOn ? 1 : 0, v => { S.set.pkOn = v ? 1 : 0 }, 'とって ぴーく はし']);

/* 3. 空：通知（SIGNAL）と切り替え（CONTROL）は同じ場所の2面。下の左右で行き来できる（引く時に左右へ寄せる近道は今までどおり） */
const SKY = { signal: 'control', control: 'signal' };
function skyTabs() { const fr = SC.fr, n = SC.cur; if (!fr || !SKY[n] || $('.sky-tab', fr)) return;
  const t = el('<div class="sky-tab" role="tablist" aria-label="空の2面"><button role="tab" data-sky="signal" aria-selected="' + (n === 'signal') + '"' + (n === 'signal' ? ' class="on"' : '') + '>' + ico('bell') + '通知</button><button role="tab" data-sky="control" aria-selected="' + (n === 'control') + '"' + (n === 'control' ? ' class="on"' : '') + '>' + ico('sliders') + '切り替え</button></div>');
  fr.appendChild(t); t.addEventListener('click', e => { const b = e.target.closest('[data-sky]'); if (!b || b.dataset.sky === SC.cur) return; vib(8); S.sky = b.dataset.sky; openScreen(b.dataset.sky) }) }
{ const r0 = scRender; scRender = function () { const r = r0.apply(this, arguments); try { skyTabs(); if (SC.cur === 'archive') st2Trim() } catch (e) { console.error(e) } return r } }

/* 4. 使ったら消える目印：ホームの4つの端に小さな印。その方位を1回使うと、その印は消える。全部使えば何も残らない */
const HOUI = [['sky', 't', '通知・切り替え'], ['galaxy', 'b', 'すべてのアプリ'], ['nexus', 'l', 'いま'], ['wface', 'r', 'ウィジェット']];
const learned = k => !!(S.learn && S.learn[k]);
function learn(k) { if (!k || learned(k)) return; S.learn = Object.assign({}, S.learn, { [k]: 1 }); saveS(); const c = $('#houi [data-h="' + k + '"]'); if (c) { try { const r = c.getBoundingClientRect(); MK.burst(r.left + r.width / 2, r.top + r.height / 2, { n: 10, speed: 110 }) } catch (_) { } c.classList.add('gone'); setTimeout(() => c.remove(), 500) } }
function hintsDraw() { let h = $('#houi'); const show = S.set.help !== 0 && S.onb && S.onb.done && HOUI.some(x => !learned(x[0])); if (!show) { if (h) h.remove(); return } if (!h) { h = el('<div id="houi" aria-hidden="true"></div>'); $('#stage').appendChild(h) }
  const want = HOUI.filter(x => !learned(x[0])).map(x => x[0]).join(); if (h.dataset.k === want) return; h.dataset.k = want;
  h.innerHTML = HOUI.filter(x => !learned(x[0])).map(([k, side, lab]) => '<span class="hh hh-' + side + '" data-h="' + k + '"><i></i><b>' + lab + '</b></span>').join('') }
helpPill = function () { const p = $('#helpp'); if (p) p.remove(); hintsDraw() };
{ const o0 = openScreen; openScreen = function (n) { const r = o0.apply(this, arguments); if (SC.cur === n) learn(SKY[n] ? 'sky' : n); return r } }
COACH.length = 0; /* 前の「順番に出る案内」はやめた（目印と方位の板に一本化） */
on('state', hintsDraw); setTimeout(hintsDraw, 600);

/* 5. 方位の板：覚える事はこれだけ、を1枚で。初回セットアップの最後と、検索「使い方」・設定から */
function compass() { sheet('<div class="sh-h"><b>ORBIT の方位</b><small>覚えるのはこれだけ。あとは触りながらで大丈夫です</small></div>' +
  '<div class="cp" aria-hidden="true"><i class="cp-o1"></i><i class="cp-o2"></i>' +
  '<span class="cp-a cp-t"><em>上から引く</em><b>通知・切り替え</b></span><span class="cp-a cp-b"><b>すべてのアプリ</b><em>下から上へ払う</em></span>' +
  '<span class="cp-a cp-l"><b>いま</b><em>右へ払う</em></span><span class="cp-a cp-r"><b>ウィジェット</b><em>左へ払う</em></span>' +
  '<span class="cp-c">' + ico('search') + '</span><span class="cp-cl"><b>探す</b><em>中心を押す</em></span></div>' +
  '<ul class="cp-li"><li><b>長押し</b>その場で変える（アプリ・時計・空いた所）</li><li><b>軌道をなぞる</b>アプリが回る</li><li><b>迷ったら中心</b>アプリも設定も道具も、探せば出ます</li></ul>' +
  '<p class="sr">上から引くと通知と切り替え。下から上へ払うとすべてのアプリ。右へ払うと「いま」。左へ払うとウィジェット。中心を押すと探す。</p>' +
  '<button class="lb pri cp-ok">わかった</button>', (box, close) => { $('.cp-ok', box).onclick = () => { vib(8); close() }; S.v11c = 1; saveS() }) }
helpSheet = compass;
{ const f0 = onbFinish; onbFinish = function () { const r = f0.apply(this, arguments); hintsDraw(); if (!navigator.webdriver) setTimeout(compass, 1100); return r } }
setTimeout(() => { if (S.onb && S.onb.done && !S.v11c && !navigator.webdriver && !SC.cur && !L.items.length) compass() }, 2200);

/* 6. 設定：部屋ごとに「よく使う物」だけ先に見せる。残りは「くわしい設定」の中（検索では全部出る） */
const ST_BASIC = new Set(['layout', 'orbitapps', 'systems', 'psize', 'names', 'tidy', 'icoReal', 'dockOn', 'dockApps', 'apps', 'cfont', 'h12', 'clock', 'theme', 'accent', 'tone', 'motion', 'fz', 'wallp', 'hwEdit', 'wface', 'gmap', 'lp', 'one', 'gestures', 'ntapps', 'priv', 'qh', 'ntPri', 'eng', 'sbar', 'sethome', 'perms', 'export', 'import', 'autobk', 'bklist', 'ver', 'news', 'elog', 'onb', 'help', 'shadeSet', 'modes']);
function st2Trim() { const fr = SC.fr, body = fr && $('.st2-body', fr); if (!body || !SC.ui.cat || body.dataset.trim) return; body.dataset.trim = 1; if (SC.ui.cat === 'screens') return;
  let n = 0, keep = 0; $$('.st2-card', body).forEach(card => { const rows = $$('[data-it]', card); if (!rows.length) return; let k = 0; rows.forEach(r => { if (ST_BASIC.has(r.dataset.it)) k++; else { r.classList.add('adv'); n++ } }); keep += k; if (!k) card.classList.add('adv') });
  if (!n || !keep) { $$('.adv', body).forEach(x => x.classList.remove('adv')); return }
  const open = !!(SC.ui.adv && SC.ui.adv[SC.ui.cat]); body.classList.toggle('basic', !open);
  const b = el('<button class="st2-more" data-v11="adv">' + (open ? 'よく使う物だけにする' : 'くわしい設定（あと ' + n + '）') + ico('chev') + '</button>'); body.insertBefore(b, body.lastElementChild);
  b.onclick = () => { vib(8); SC.ui.adv = Object.assign({}, SC.ui.adv, { [SC.ui.cat]: !open }); const y = body.scrollTop; SC.ui.sy = y; scRender() } }
/* 探して飛んだ項目が「くわしい設定」の中なら、開いて見せる */
{ const j0 = arJump; arJump = function (k) { const r = j0.apply(this, arguments); try { const fr = SC.fr, t = fr && $('[data-it="' + k + '"]', fr); if (t && t.classList.contains('adv') && SC.ui.cat) { SC.ui.adv = Object.assign({}, SC.ui.adv, { [SC.ui.cat]: true }); scRender(); const t2 = $('[data-it="' + k + '"]', SC.fr); if (t2) t2.scrollIntoView({ block: 'center' }) } } catch (_) { } return r } }
/* 画面の「型」（3種類ずつ）は実験の部屋へ。ふだんは1つの形で迷わない */
{ const c = ST2.find(x => x[0] === 'screens'); if (c) { c[1] = '画面の型（実験）'; c[3] = '各画面の別の形を試す。ふだんは触らなくて大丈夫'; ST2.splice(ST2.indexOf(c), 1); ST2.splice(ST2.length - 1, 0, c) } }

/* 7. 初回セットアップを 8段 → 6段に（機能の紹介と細かな使いやすさは、触りながら・設定から） */
const ONB_SKIP = { 1: 1, 4: 1 };
{ const g0 = onbGo; onbGo = function (i) { if (ONB && ONB_SKIP[i]) i += i > ONB.step ? 1 : -1; return g0.call(this, i) };
  const o0 = onbOpen; onbOpen = function () { const r = o0.apply(this, arguments); if (ONB && ONB_SKIP[ONB.step]) { ONB.step++; onbDraw() } return r } }

/* 8. 設定の項目と新着 */
{ const h = SETS.find(r => r[1] === 'help'); if (h) { h[2] = 'ホームの端に操作の目印を出す（使うと消える）'; h[7] += ' めじるし ほうい' } }
SETS.push(['about', 'compass', 'ORBIT の方位（使い方）', 'act', null, () => '', () => compass(), 'つかいかた ほうい そうさ へるぷ じぇすちゃー']);
SETS.push(['about', 'relearn', '目印をもう一度出す', 'act', null, () => '', () => { S.learn = {}; S.set.help = 1; saveS(); hintsDraw(); closeScreen() }, 'めじるし やりなおし']);
ST_BASIC.add('compass');
NEWS.unshift(['orbit', '方位：覚える事を減らしました', '上＝通知・切り替え／下＝アプリ／右へ＝いま／左へ＝ウィジェット／中心＝探す。端の目印は使うと消えます'], ['sliders', '設定は「よく使う物」から', '部屋ごとに少しだけ。残りは「くわしい設定」と検索で']);
