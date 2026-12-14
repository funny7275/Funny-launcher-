/* 総合進化 4：検索の拡張（日付・曜日・時間の計算、履歴と1件ずつ消す、検索エンジン、結果の種類の色、欄の位置） */
const ENG = { google: ['Google', 'https://www.google.com/search?q='], bing: ['Bing', 'https://www.bing.com/search?q='], ddg: ['DuckDuckGo', 'https://duckduckgo.com/?q='], yahoo: ['Yahoo! JAPAN', 'https://search.yahoo.co.jp/search?p='] };
const engName = () => (ENG[S.set.eng] || ENG.google)[0], engUrl = () => (ENG[S.set.eng] || ENG.google)[1];
const WDJ = ['日', '月', '火', '水', '木', '金', '土'];
const z2 = n => String(n).padStart(2, '0');
const dfmt = d => d.getFullYear() + '年' + (d.getMonth() + 1) + '月' + d.getDate() + '日（' + WDJ[d.getDay()] + '）';
const z2n = s => String(s).replace(/[０-９]/g, c => String.fromCharCode(c.charCodeAt(0) - 65248)).replace(/：/g, ':').replace(/／/g, '/').replace(/\s+/g, '');
/* 「12/25」「2026/12/25」「12月25日」を日付に（年が無ければ、過ぎていたら来年） */
function parseDay(s, base) { let m = s.match(/(?:(\d{4})[\/年.-])?(\d{1,2})[\/月.-](\d{1,2})日?/); if (!m) return null; const b = base || new Date(); let y = m[1] ? +m[1] : b.getFullYear(); const mo = +m[2] - 1, d = +m[3]; if (mo > 11 || d < 1 || d > 31) return null; let t = new Date(y, mo, d); if (!m[1] && t < new Date(b.getFullYear(), b.getMonth(), b.getDate())) t = new Date(y + 1, mo, d); return t }
function dateCalc(q0, nowD) { const q = z2n(q0), N = nowD || new Date(), T0 = new Date(N.getFullYear(), N.getMonth(), N.getDate()), out = []; let m;
 /* 〜日後・週間後・か月後・年後（前） */ if ((m = q.match(/^(\d{1,5})(日|週間|週|か月|ヶ月|カ月|ケ月|月|年)(後|前)$/))) { const n = +m[1] * (m[3] === '前' ? -1 : 1), u = m[2], d = new Date(T0); if (u === '日') d.setDate(d.getDate() + n); else if (u[0] === '週') d.setDate(d.getDate() + n * 7); else if (u === '年') d.setFullYear(d.getFullYear() + n); else d.setMonth(d.getMonth() + n); out.push([q0 + ' は ' + dfmt(d), dfmt(d)]) }
 /* 〜時間後・分後 */ if ((m = q.match(/^(\d{1,4})(時間|分)(半)?(後|前)$/))) { const mins = (+m[1] * (m[2] === '時間' ? 60 : 1) + (m[3] ? 30 : 0)) * (m[4] === '前' ? -1 : 1), d = new Date(N.getTime() + mins * 6e4), same = d.toDateString() === N.toDateString(); out.push([q0 + ' は ' + (same ? '' : (d.getMonth() + 1) + '/' + d.getDate() + '（' + WDJ[d.getDay()] + '）') + z2(d.getHours()) + ':' + z2(d.getMinutes()), z2(d.getHours()) + ':' + z2(d.getMinutes())]) }
 /* 〜まで・あと何日・曜日 */ if (/^(あと|残り)?.*?(まで|あと何日|何日|曜日|なんようび|何曜)/.test(q) || /^\d{1,4}[\/年月.-]\d{1,2}([\/月.-]\d{1,2}日?)?$/.test(q)) { const tm = q.match(/(\d{1,2}):(\d{2})まで/);
  if (tm) { const d = new Date(N); d.setHours(+tm[1], +tm[2], 0, 0); if (d < N) d.setDate(d.getDate() + 1); const mins = Math.round((d - N) / 6e4); out.push([tm[1] + ':' + tm[2] + ' まで あと ' + (mins >= 60 ? Math.floor(mins / 60) + '時間' : '') + (mins % 60) + '分', String(mins)]) }
  else { const d = parseDay(q, N); if (d) { const n = Math.round((d - T0) / 864e5); out.push([dfmt(d) + (n === 0 ? ' は 今日' : n > 0 ? ' まで あと ' + n + '日' : ' から ' + -n + '日たちました'), String(n)]) } } }
 if (/^(今日|きょう)(は|の)?(何日|なんにち|日付|曜日)?$/.test(q)) out.push(['今日は ' + dfmt(T0), dfmt(T0)]);
 /* 日付 − 日付 */ if ((m = q.match(/^(.+?)(から|〜|~|-)(.+?)まで(何日)?$/))) { const a = parseDay(m[1], new Date(2000, 0, 1)), b = parseDay(m[3], new Date(2000, 0, 1)); if (a && b) { const n = Math.round((b - a) / 864e5); out.push([q0 + ' ＝ ' + n + '日', String(n)]) } }
 return out }
/* 通貨：相場をネットから取る必要がある。まだ使わない（ふぁにぃの確認待ち） */
const CUR = /^\d[\d,.]*\s*(ドル|どる|\$|usd|ユーロ|€|eur|ポンド|ウォン|元|円を?ドル)/i;
{ const x0 = searchExtra; searchExtra = function (q) { let h = ''; const D = dateCalc(q); if (D.length) h += '<div class="grp t-cal">日付と時刻</div>' + D.map(([t, c]) => '<button class="row" data-copy="' + esc(c) + '"><span><b>' + esc(t) + '</b><small>押すと写す</small></span></button>').join('');
  if (CUR.test(z2n(q))) h += '<div class="grp t-cal">通貨</div><div class="row apkr sr-note"><span><b>通貨の換算は、まだ使っていません</b><small>今日の相場をネットから取ってくる必要があるためです。使うかどうかは ORBIT 設定 → 部品 で決められます（いまは切）</small></span></div>';
  return h + x0(q) } }
/* ---- 履歴 ---- */
if (!Array.isArray(S.shist)) S.shist = []; if (S.set.shOn == null) S.set.shOn = 1;
function shAdd(q) { q = String(q || '').trim(); if (!q || !S.set.shOn || q.length > 80) return; S.shist = [q].concat(S.shist.filter(x => x !== q)).slice(0, 30); saveS() }
const shHTML = () => S.set.shOn ? (S.shist.length ? '<div class="grp t-his sh-hist">履歴 <button class="lnk" data-shclr="1">全部消す</button></div><div class="sh-hl">' + S.shist.slice(0, 8).map((q, i) => '<div class="sh-hr"><button class="sh-q" data-shq="' + esc(q) + '">' + ico('undo') + '<span>' + esc(q) + '</span></button><button class="sh-d" data-shd="' + i + '" aria-label="「' + esc(q) + '」を履歴から消す">' + ico('x') + '</button></div>').join('') + '</div>' : '') : '<div class="grp t-his sh-hist">履歴 ・ 残さない設定です</div>';
document.addEventListener('click', e => { const t = e.target; if (!t.closest || !t.closest('#search')) return; const inp = $('#search input');
 const d = t.closest('[data-shd]'), qb = t.closest('[data-shq]'), cl = t.closest('[data-shclr]');
 if (d) { e.stopPropagation(); const i = +d.dataset.shd; S.shist = S.shist.filter((_, k) => k !== i); saveS(); inp && inp.dispatchEvent(new Event('input')); return }
 if (cl) { e.stopPropagation(); const keep = S.shist; S.shist = []; saveS(); inp && inp.dispatchEvent(new Event('input')); toast('検索の履歴を消しました', { label: '戻す', fn: () => { S.shist = keep; saveS() } }); return }
 if (qb) { e.stopPropagation(); if (inp) { inp.value = qb.dataset.shq; inp.dispatchEvent(new Event('input')); inp.focus() } return }
 if (t.closest('#search .res button') && inp) shAdd(inp.value) }, true);
/* 結果の種類ごとの色（見出しの頭の点） */
const GRPC = [['アプリ', 't-app'], ['設定', 't-set'], ['換算', 't-cal'], ['日付', 't-cal'], ['通貨', 't-cal'], ['ORBIT', 't-orb'], ['端末', 't-dev'], ['履歴', 't-his']];
{ const o0 = openSearch; openSearch = function () { const was = !!SR; const r = o0.apply(this, arguments); if (was || !SR) return r; const v = $('#search'), res = $('.res', v), inp = $('input', v);
  v.classList.toggle('top', S.set.sbar === 'top');
  const deco = () => { $$('.grp', res).forEach(g => { if (g.dataset.c) return; const c = GRPC.find(([w]) => g.textContent.includes(w)); g.dataset.c = c ? c[1] : 't-oth'; g.classList.add(g.dataset.c) }); if (!inp.value.trim() && !$('.sh-hist', res)) res.insertAdjacentHTML('beforeend', shHTML()) };
  const mo = new MutationObserver(deco); mo.observe(res, { childList: true }); deco();
  inp.addEventListener('keydown', e => { if (e.key === 'Enter') shAdd(e.target.value) });
  const c0 = SR.close; SR.close = () => { mo.disconnect(); c0() }; return r } }
SETS.push(['tools', 'eng', '検索エンジン', 'seg', () => Object.entries(ENG).map(([k, v]) => [k, v[0]]), () => S.set.eng || 'google', v => { S.set.eng = v }, 'けんさく えんじん ぐーぐる びんぐ だっくだっくごー やふー'],
 ['tools', 'shOn', '検索の履歴を残す', 'sw', null, () => S.set.shOn ? 1 : 0, v => { S.set.shOn = v ? 1 : 0; if (!v) S.shist = [] }, 'けんさく りれき'],
 ['tools', 'sbar', '検索の欄の位置', 'seg', () => [['bottom', '下（親指）'], ['top', '上']], () => S.set.sbar || 'bottom', v => { S.set.sbar = v }, 'けんさく らん いち うえ した'],
 ['tools', 'fx', '通貨の換算（ネットから相場を取る）', 'sw', null, () => 0, v => { if (v) toast('通貨の換算は、ふぁにぃさんの確認が取れるまで切のままです') }, 'つうか かんさん どる ゆーろ そうば']);
{ const b0 = apBody; apBody = function (tab) { let h = b0(tab); if (tab === 'parts') h += apL('検索') + apRows(['eng', ['shOn', { sub: 'この端末の中だけ。1件ずつ消せる' }], 'sbar', ['fx', { sub: '外へ送るので、確認するまで使いません' }]]); return h } }
