/* 総合進化 10：SIGNAL の管理 — 言葉で振り分ける決まり（大事にする・出さない・あとで）と、重要度の層（G3） */
if (!Array.isArray(S.ntRules)) S.ntRules = [];
const RACT = { pri: ['大事にする', '静かな時・モード・まとめ届けでも数を出す'], mute: ['出さない', '一覧にも数にも出さない'], later: ['あとでにする', '届いたら1時間あとへ'] };
function ntRuleOf(n) { const R = S.ntRules || []; if (!R.length || !n) return null; const tx = ((n.app || '') + ' ' + (n.who || '') + ' ' + (n.text || '')).toLowerCase(); const r = R.find(r => r.w && tx.includes(String(r.w).toLowerCase())); return r ? r.a : null }
/* 「あとで」の決まり：まだ一度も「あとで」にしていない通知だけを1時間あとへ（決まりを足した時と、表示のたびに確かめる） */
function ntRuleLater() { let ch = 0; (S.nt.items || []).forEach(n => { if (!n.read && !n.ruled && ntRuleOf(n) === 'later') { n.later = Math.max(n.later || 0, now() + 36e5); n.ruled = 1; ch = 1 } }); if (ch) saveS() }
on('state', ntRuleLater);
function rulesSheet() { sheet('', (box) => { let add = { w: '', a: 'pri' }; const draw = () => { const R = S.ntRules;
  box.innerHTML = '<div class="sh-h"><b>言葉で振り分ける</b><small>アプリ名・相手・中身にこの言葉があったら…（上の決まりが先）</small></div>' +
   (R.length ? R.map((r, i) => { const hit = (S.nt.items || []).filter(n => ntRuleOf(n) === r.a && ((n.app + ' ' + n.who + ' ' + n.text).toLowerCase().includes(r.w.toLowerCase()))).length; return '<div class="row4"><span><b>「' + esc(r.w) + '」</b><small>' + RACT[r.a][0] + ' ・ いま ' + hit + '件に当たる</small></span><button class="lb" data-up="' + i + '"' + (i ? '' : ' disabled') + ' aria-label="上へ">↑</button><button class="lb" data-x="' + i + '" aria-label="消す">' + ico('x') + '</button></div>' }).join('') : '<p class="tl-e">まだありません（例：「駅」→ 大事にする、「セール」→ 出さない）</p>') +
   '<div class="ad-l">足す</div><div class="rl-add"><input maxlength="20" placeholder="言葉（例：駅・セール・家族）" value="' + esc(add.w) + '" aria-label="言葉"><div class="ar-seg">' + Object.entries(RACT).map(([k, v]) => '<button class="' + (add.a === k ? 'on' : '') + '" data-a="' + k + '">' + v[0] + '</button>').join('') + '</div><small>' + RACT[add.a][1] + '</small><button class="lb pri" data-go="1">この決まりを足す</button></div>' +
   '<p class="wp-n">今は見本の通知で確かめられます。本物の通知への当てはめはアプリ版で。</p>' };
  draw(); box.oninput = e => { if (e.target.tagName === 'INPUT') add.w = e.target.value };
  box.onclick = e => { const b = e.target.closest('button'); if (!b || b.disabled) return; const d = b.dataset;
   if (d.a) { add.a = d.a; draw(); const i = $('input', box); i.focus(); i.setSelectionRange(9e3, 9e3); return }
   if (d.go) { const w = add.w.trim(); if (!w) { toast('言葉を入れてください'); return } change('決まり「' + w + '」→ ' + RACT[add.a][0], () => { S.ntRules = S.ntRules.concat({ w, a: add.a }) }); add = { w: '', a: add.a }; draw(); return }
   if (d.up != null) { const i = +d.up; change('決まりの順を変えました', () => { const R = S.ntRules.slice(); R.splice(i - 1, 0, R.splice(i, 1)[0]); S.ntRules = R }, { silent: true }); draw(); return }
   if (d.x != null) { change('決まりを消しました', () => { S.ntRules = S.ntRules.filter((_, k) => k !== +d.x) }); draw() } } }) }
/* G3 重要度の層：重要・ふつう・あとで。押した層が前に出る */
SCSTY.signal.push(['layers', '重要度の層', '重要・ふつう・あとでの3層。押した層が前に']);
function sgLayers(fr) { const all = (S.nt.items || []).filter(n => !(S.ntMute || []).includes(n.app) && ntRuleOf(n) !== 'mute'), L = { pri: all.filter(n => live(n) && isPri(n)), mid: all.filter(n => live(n) && !isPri(n)), late: all.filter(n => n.later && n.later > now()) };
 const sel = SC.ui.ly || (L.pri.length ? 'pri' : 'mid'), NM = { pri: '重要', mid: 'ふつう', late: 'あとで' }, order = ['late', 'mid', 'pri'].filter(k => k !== sel).concat(sel);
 fr.innerHTML = sxHead('押した層が前に出る ・ 大事な通知と決まりで分ける') + '<div class="ly-st nodrag">' + order.map((k, i) => '<button class="ly-c k-' + k + (k === sel ? ' on' : '') + '" data-ly="' + k + '" style="--i:' + (order.length - 1 - i) + '"><b>' + NM[k] + '</b><em>' + L[k].length + '</em><span>' + L[k].slice(0, 3).map(n => esc(n.app) + '：' + sxTx(n)).join('<br>') + '</span></button>').join('') + '</div>' +
  '<div class="scroll ly-l">' + (L[sel].length ? L[sel].map(n => sxRow(n)).join('') : '<p class="tl-e">' + NM[sel] + ' の通知はありません</p>') + '</div><button class="lb ly-rule" data-rules="1">' + ico('sliders') + '言葉で振り分ける</button>' + scHome();
 $$('[data-ly]', fr).forEach(b => b.onclick = () => { SC.ui.ly = b.dataset.ly; vib(5); scRender() }); $('[data-rules]', fr).onclick = () => rulesSheet(); sxBind(fr) }
SGX.layers = sgLayers;
SETS.push(['notif', 'ntRules', '言葉で振り分ける', 'act', null, () => S.ntRules.length ? S.ntRules.length + 'つ' : 'なし', () => rulesSheet(), 'ことば ふりわけ きまり ふぃるた ぶろっく じゅうよう'],
 ['notif', 'ntDg', 'まとめて届ける（便）', 'act', null, () => S.ntDg.on ? S.ntDg.at.join('・') + '時' : '切', () => { if (SC.cur) closeScreen(true); setTimeout(() => { S.scr.signal = 'post'; openScreen('signal') }, 260) }, 'まとめて とどける びん だいじぇすと']);
{ const b0 = apBody; apBody = function (tab) { let h = b0(tab); if (tab === 'nt') h = apRows([['ntRules', { sub: '言葉が入っていたら大事にする・出さない・あとで' }], ['ntDg', { sub: '決めた時刻にまとめて。大事な通知は別' }]]) + h; return h } }
{ const s0 = S0; S0 = function () { const o = s0(); o.ntRules = []; return o } }
