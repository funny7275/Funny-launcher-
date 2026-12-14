/* 総合進化 7：設定を広げる — 変えた事の履歴・保存の内訳・許可の一覧・記録（ログ）・版の履歴・試しの機能・HTML版とアプリ版の比べ表 */
{ const m0 = H.mark; H.mark = function (label) { const r = m0.call(this, label); const e = this.st[this.st.length - 1]; if (e) e.t = now(); return r } }
function histSheet() { sheet('', (box, close) => { const draw = () => { const L0 = H.st.map((e, i) => [e, i + 1]).reverse();
  box.innerHTML = '<div class="sh-h"><b>変えた事の履歴</b><small>この画面を開いてから変えた事（' + L0.length + '件・50件まで）。押すとそこまで戻す</small></div>' + (L0.length ? L0.map(([e, tok]) => '<div class="row4"><span><b>' + esc(e.label || '変更') + '</b><small>' + (e.t ? new Date(e.t).toTimeString().slice(0, 5) + ' ・ ' + ago(e.t) : '') + '</small></span><button class="lb" data-tok="' + tok + '">ここまで戻す</button></div>').join('') : '<p class="tl-e">まだありません</p>') };
  draw(); box.onclick = e => { const b = e.target.closest('[data-tok]'); if (!b) return; const n = H.st.length - +b.dataset.tok + 1; ask(n + '件の変更を戻しますか？', '「' + (H.st[+b.dataset.tok - 1] || {}).label + '」より後に変えた事が全部戻ります。', '戻す', () => { H.back(+b.dataset.tok); wallApply(); toast(n + '件戻しました'); draw() }) } }) }
/* 保存の内訳（この端末の o9: の箱だけを数える） */
function storeParts() { const P = { s: ['設定と並び', 0], wp: ['壁紙の写真', 0], bk: ['自動の控え', 0], etc: ['そのほか', 0] }; try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (!k || !k.startsWith(PFX)) continue; const v = localStorage.getItem(k) || '', n = (k.length + v.length) * 2, r = k.slice(PFX.length); (r === 's' ? P.s : r.startsWith('wp:') ? P.wp : r.startsWith('bk') ? P.bk : P.etc)[1] += n } } catch (_) { } return P }
function storeSheet() { const P = storeParts(), tot = Object.values(P).reduce((a, x) => a + x[1], 0), kb = n => (n / 1024).toFixed(n < 10240 ? 1 : 0) + ' KB', cap = 5 * 1024 * 1024;
 sheet('<div class="sh-h"><b>保存の内訳</b><small>この端末の中だけ。ORBIT 9 の箱（o9:）の分だけを数えています</small></div><div class="st-bar">' + Object.values(P).map(([n, v], i) => '<i class="c' + i + '" style="width:' + (v / cap * 100).toFixed(2) + '%" title="' + n + '"></i>').join('') + '</div><p class="wp-n">合計 ' + kb(tot) + ' ／ 目安の上限 およそ 5 MB（ブラウザによって違います）</p>' +
  Object.values(P).map(([n, v], i) => '<div class="row4"><i class="st-dot c' + i + '"></i><span><b>' + n + '</b></span><small>' + kb(v) + '</small></div>').join('') + (P.wp[1] > 2e6 ? '<p class="wp-n">壁紙の写真が大きめです。使っていない星系の写真を「なし」にすると空きます。</p>' : '')) }
/* 許可の一覧：HTML版はほとんど何も使わない。アプリ版で要る物は、その時に1つずつ聞く */
const PERMS = [['振動', '押した時の手ごたえ', 'その場で（許可は要らない）', ''], ['電池の残り', '電池の札・状態の帯', '使える時だけ読む（送らない）', ''], ['写す（クリップボード）', '計算の答え・換算・ログを写す', '押した時だけ', ''], ['写真を選ぶ', '壁紙', '選んだ時だけ。端末の中に保存', ''], ['画面を消さない', 'タイマー・集中', '入れた時だけ', ''],
 ['外への通信', '検索（ブラウザで開く）だけ', '押した時だけ。通貨の換算などは使っていない', ''], ['ホームアプリにする', 'ホームとして使う', '', 'アプリ版'], ['通知へのアクセス', 'SIGNAL・数・大事な通知', '', 'アプリ版'], ['使用状況へのアクセス', '使っていた時間・いまの輪の精度', '', 'アプリ版'], ['アプリの一覧', '本物のアプリを並べる・アンインストール', '', 'アプリ版'], ['連絡先・ファイル', '検索で探す', '', 'アプリ版（任意）'], ['ウィジェットを置く', 'アプリのウィジェット（点線の札）', '', 'アプリ版'], ['端末の設定を変える', 'Wi-Fi・明るさ・おやすみ', '', 'アプリ版（任意）']];
function permSheet() { sheet('<div class="sh-h"><b>許可の一覧</b><small>いま何を使っているか ・ アプリ版で何が要るか</small></div>' + PERMS.map(([n, why, html, apk]) => '<div class="row4 pm-r' + (apk ? ' apk' : '') + '"><span><b>' + n + '</b><small>' + why + '</small></span><em>' + (apk ? apk : html) + '</em></div>').join('') + '<p class="wp-n">ORBIT 9 は、あなたの設定や記録を外へ送りません。保存はこの端末の中（o9: の箱）だけです。</p>') }
/* 記録（ログ）：誤りが出た時に、あとで見られるように（端末の中・30件まで） */
const LOGS = []; const logPush = (k, m) => { LOGS.push([now(), k, String(m).slice(0, 300)]); if (LOGS.length > 30) LOGS.shift() };
addEventListener('error', e => logPush('誤り', (e.message || '') + ' @' + (e.lineno || ''))); addEventListener('unhandledrejection', e => logPush('誤り', e.reason && e.reason.message || e.reason));
{ const ce = console.error.bind(console); console.error = (...a) => { logPush('注意', a.map(x => x && x.message || x).join(' ')); ce(...a) } }
logPush('起動', VER + ' ・ ' + innerWidth + '×' + innerHeight);
function logSheet() { sheet('', (box) => { box.innerHTML = '<div class="sh-h"><b>記録（ログ）</b><small>この画面を開いてからの出来事。困った時に写して見せてください</small></div>' + LOGS.slice().reverse().map(([t, k, m]) => '<div class="lg-r k-' + (k === '誤り' ? 'e' : k === '注意' ? 'w' : 'i') + '"><small>' + new Date(t).toTimeString().slice(0, 8) + ' ' + k + '</small><span>' + esc(m) + '</span></div>').join('') + '<button class="lb" data-cp="1" style="width:100%;margin-top:12px">全部写す</button>';
 box.onclick = e => { if (!e.target.closest('[data-cp]')) return; const txt = LOGS.map(([t, k, m]) => new Date(t).toISOString() + ' ' + k + ' ' + m).join('\n'); if (navigator.clipboard) navigator.clipboard.writeText(txt).then(() => toast('写しました'), () => toast('写せませんでした')) } }) }
/* 版の履歴 */
const CHANGES = [['総合進化', 'アプリ管理・星系（複数ホーム）と宇宙マップ・壁紙・ドック・ジェスチャーの割り当て・検索の拡張・ウィジェットの作り直し（ホームに直接・スタック・型紙）・モード・使い方・今日の軌跡・いまの輪・テーマ・設定の拡張'],
 ['第7段', 'NEXUS・HANGAR・部品の姿 +10ずつ'], ['第6段', '案内・早見表・新しくなった所・アプリごとの通知・2回たたく・控え・横向き'], ['第5段', '設定の作り直し・WIDGETS'], ['第4段', '部品・設計室'], ['第3段', '画面の型を増やす'], ['第2段', 'SIGNAL・GALAXY・CONTROL'], ['第1段', 'ホームと軌道・黒い穴の起動']];
function changesSheet() { sheet('<div class="sh-h"><b>版の履歴</b><small>いま：' + esc(VER) + '</small></div>' + CHANGES.map(([v, t], i) => '<div class="row4 cg-r"><i class="' + (i ? '' : 'on') + '"></i><span><b>' + v + '</b><small style="white-space:normal">' + t + '</small></span></div>').join('')) }
/* 試しの機能 */
if (!S.exp || typeof S.exp !== 'object') S.exp = { fx: 1 };
const EXP = [['fx', '派手な演出', 'モードを変えた時の大きな文字・星系の移動・整える時の重力'], ['ctx5', 'いまの輪を早めに出す', '記録が5回たまったら出す（いつもは20回）'], ['frame', '画面の枠を見せる', '部品の置き場所を確かめる時に']];
function expSheet() { sheet('', (box) => { const draw = () => { box.innerHTML = '<div class="sh-h"><b>試しの機能</b><small>まだ途中の物。いつでも切れます</small></div>' + EXP.map(([k, n, s]) => '<button class="ap-r" data-e="' + k + '"><span><b>' + n + '</b><small>' + s + '</small></span><i class="sw' + (S.exp[k] ? ' on' : '') + '"></i></button>').join('') };
 draw(); box.onclick = e => { const b = e.target.closest('[data-e]'); if (!b) return; const k = b.dataset.e; change((EXP.find(x => x[0] === k) || [])[1] + '：' + (S.exp[k] ? '切' : '入'), () => { S.exp = Object.assign({}, S.exp, { [k]: S.exp[k] ? 0 : 1 }) }, { silent: true }); draw() } }) }
{ const f0 = modeFx; modeFx = function (k) { if (S.exp && S.exp.fx === 0) return; return f0(k) } }
{ const c0 = ctxPick; ctxPick = function () { if (S.exp && S.exp.ctx5 && (S.useh || []).length >= 5 && (S.useh || []).length < 20) { const n = S.useh; S.useh = n.concat(n, n, n); try { return c0() } finally { S.useh = n } } return c0() } }
on('state', () => APP.classList.toggle('dbg-frame', !!(S.exp && S.exp.frame)));
/* HTML版とアプリ版の比べ表 */
const CMP = [['ホーム・軌道・時計', 1, 1], ['星系（複数ホーム）・宇宙マップ', 1, 1], ['壁紙（写真）', 1, 1], ['ドック', 1, 1], ['ジェスチャーの割り当て', 1, 1, '端の払いは端末と分ける'], ['検索：アプリ・設定・計算・日付', 1, 1], ['検索：連絡先・ファイル', 0, 1], ['ORBIT の札（ウィジェット）', 1, 1], ['アプリのウィジェット', 0, 1, 'HTML版は点線の形だけ'], ['アプリを開く', 0, 1, 'HTML版は開く動きの見本'], ['アプリの一覧', 0, 1, 'HTML版は見本の37個'], ['アンインストール・アプリ情報', 0, 1],
 ['通知（SIGNAL）', .5, 1, 'HTML版は見本の通知'], ['大事な通知・静かな時間', 1, 1], ['モード（場面）', 1, 1, 'おやすみ・機内はアプリ版で端末と連動'], ['使い方（開いた回数）', 1, 1], ['使っていた時間', 0, 1], ['CONTROL：ORBIT の中の切り替え', 1, 1], ['CONTROL：Wi-Fi・明るさ', 0, 1], ['書き出し・読み込み', 1, 1], ['ORBIT 7・8 から移す（読むだけ）', 1, 1]];
function cmpSheet() { const mk = v => v === 1 ? '<i class="cm-y" aria-label="動く">●</i>' : v ? '<i class="cm-h" aria-label="一部">◐</i>' : '<i class="cm-n" aria-label="まだ">—</i>';
 sheet('<div class="sh-h"><b>HTML版とアプリ版</b><small>● 動く ・ ◐ 一部（見本） ・ — まだ</small></div><div class="cm-t"><div class="cm-h0"><span></span><b>HTML版</b><b>アプリ版</b></div>' + CMP.map(([n, h, a, note]) => '<div class="cm-r"><span>' + n + (note ? '<small>' + note + '</small>' : '') + '</span>' + mk(h) + mk(a) + '</div>').join('') + '</div><p class="wp-n">アプリ版（APK）はまだ作っていません。HTML版で決めた形を、そのまま移す予定です。</p>') }
SETS.push(['about', 'hist', '変えた事の履歴', 'act', null, () => H.st.length + '件', () => histSheet(), 'りれき へんこう もどす あんどぅ'],
 ['about', 'storeP', '保存の内訳', 'act', null, () => '', () => storeSheet(), 'ようりょう ないわけ ほぞん'],
 ['about', 'perm', '許可の一覧', 'act', null, () => '', () => permSheet(), 'きょか けんげん ぷらいばしー'],
 ['about', 'logs', '記録（ログ）', 'act', null, () => LOGS.filter(x => x[1] === '誤り').length ? '誤り ' + LOGS.filter(x => x[1] === '誤り').length : '', () => logSheet(), 'ろぐ きろく えらー'],
 ['about', 'changes', '版の履歴', 'act', null, () => '', () => changesSheet(), 'ばーじょん へんこう こうしん'],
 ['about', 'exp', '試しの機能', 'act', null, () => EXP.filter(([k]) => S.exp[k]).length + 'つ入', () => expSheet(), 'じっけん ためし べーた'],
 ['about', 'cmp', 'HTML版とアプリ版の比べ表', 'act', null, () => '', () => cmpSheet(), 'あぷりばん apk ひかく ちがい']);
{ const b0 = apBody; apBody = function (tab) { let h = b0(tab); if (tab === 'save') h = h.replace(apL('最初に戻す'), apL('調べる') + apRows([['hist', { sub: '押した所まで戻せる' }], 'storeP', 'perm', 'logs']) + apL('ORBIT について') + apRows(['changes', 'cmp', 'exp']) + apL('最初に戻す')); return h } }
{ const s0 = S0; S0 = function () { const o = s0(); o.exp = { fx: 1 }; return o } }
