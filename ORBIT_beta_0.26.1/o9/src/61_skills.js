
/* ---- 61_skills.js ----
   GitHub の公開 Skill の決まりで ORBIT を点検して直した所（0.10.2）。どの Skill の何の決まりかは各所に書いた。
   一覧と点検の結果は docs/ORBIT_Skill点検.md。 */

/* 1. 読み上げ（TalkBack）：画面や板が開いている間、後ろのホームを読ませない。板は「ダイアログ」として名乗り、閉じたら元のボタンへ戻る
      ibelick/fixing-accessibility「modals must trap focus / restore focus to the trigger」、android-accessibility「Focus & Semantics」 */
const A11Y = {
  home() { return ['#stage', '#face', '#rings', '#core', '#dock', '#helpp', '#handle'].map(s => $(s)).filter(Boolean) },
  sync() { try { const cover = !!SC.cur || L.items.length > 0; A11Y.home().forEach(n => { if (cover) n.setAttribute('aria-hidden', 'true'); else n.removeAttribute('aria-hidden') }) } catch (_) { } }
};
{ const p0 = L.push.bind(L), d0 = L.drop.bind(L); L.push = function () { const r = p0.apply(L, arguments); A11Y.sync(); return r }; L.drop = function () { const r = d0.apply(L, arguments); A11Y.sync(); return r } }
on('screen', () => setTimeout(A11Y.sync, 0));
{ const c0 = closeScreen; closeScreen = function () { const r = c0.apply(this, arguments); setTimeout(A11Y.sync, 0); return r } }
{ const s0 = sheet; sheet = function () { const back = document.activeElement; const r = s0.apply(this, arguments);
    try { const p = $$('#ovl .sheet').pop(); if (p) { p.setAttribute('role', 'dialog'); p.setAttribute('aria-modal', 'true'); const h = $('.sh-h b', p); if (h) { h.id = h.id || 'shh' + Date.now(); p.setAttribute('aria-labelledby', h.id) } p.tabIndex = -1; p.focus({ preventScroll: true });
      const mo = new MutationObserver(() => { if (!p.isConnected) { mo.disconnect(); if (back && back.isConnected && back.focus) try { back.focus({ preventScroll: true }) } catch (_) { } } }); mo.observe($('#ovl'), { childList: true }) } } catch (_) { }
    return r } }

/* 2. キーボードの Esc（外付けキーボード・タブレット）＝ 戻るボタンと同じ
      ibelick/fixing-accessibility「Escape must close dialogs or overlays」 */
document.addEventListener('keydown', e => { if (e.key !== 'Escape' || e.defaultPrevented) return; if (L.items.length || SC.cur) { e.preventDefault(); try { ORBIT_N.back() } catch (_) { } } });

/* 3. 不具合の記録（端末の中だけ・外へは送らない）。実機で何かあった時、ここを写して送ってもらえば原因を追える
      addyosmani/observability-and-instrumentation「Define working / structured logging / keep PII out of telemetry」 */
const ELOG = {
  get() { try { return JSON.parse(localStorage.getItem('o9:log') || '[]') } catch (_) { return [] } },
  add(kind, msg, at) { try { const l = ELOG.get(); const m = String(msg || '').slice(0, 220), last = l[l.length - 1]; if (last && last.m === m) { last.n = (last.n || 1) + 1; last.t = Date.now() } else l.push({ t: Date.now(), k: kind, m, at: String(at || '').replace(/^.*\//, '').slice(0, 60) }); localStorage.setItem('o9:log', JSON.stringify(l.slice(-30))) } catch (_) { } },
  clear() { try { localStorage.removeItem('o9:log') } catch (_) { } if (IS_APK) NJ('clearCrash') },
  text() { const l = ELOG.get(), nat = IS_APK ? (NJ('lastCrash') || '') : ''; const d = t => new Date(t).toLocaleString('ja-JP');
    return 'ORBIT ' + VER + '\n' + (IS_APK ? (NJ('info') || '') : 'ブラウザ版') + '\n' + (nat ? '\n[アプリが落ちた記録]\n' + nat.split('\n').map((x, i) => i === 0 ? d(+x) : x).join('\n') + '\n' : '') + '\n[画面の誤り ' + l.length + ' 件]\n' + l.map(e => d(e.t) + ' ' + e.k + (e.n > 1 ? ' ×' + e.n : '') + '\n  ' + e.m + (e.at ? '\n  @' + e.at : '')).join('\n') }
};
window.addEventListener('error', e => ELOG.add('error', e.message, (e.filename || '') + ':' + (e.lineno || '')));
window.addEventListener('unhandledrejection', e => ELOG.add('promise', e.reason && (e.reason.message || e.reason)));
function elogSheet() { sheet('', (box, close) => { const draw = () => { const l = ELOG.get(), nat = IS_APK ? (NJ('lastCrash') || '') : '';
    box.innerHTML = '<div class="sh-h"><b>不具合の記録</b><small>端末の中だけに残します（外へは送りません）。おかしな動きがあった時、「写す」で写して送ってもらえると原因を探せます</small></div>' +
      '<div class="el-s"><span>画面の誤り <b>' + l.length + '</b> 件</span><span>アプリが落ちた記録 <b>' + (nat ? 'あり' : 'なし') + '</b></span></div>' +
      (l.length || nat ? '<pre class="el-p">' + esc(ELOG.text().split('\n').slice(0, 40).join('\n')) + '</pre>' : '<p class="el-0">今のところ記録はありません。</p>') +
      '<div class="el-b"><button class="lb" data-el="copy"' + (l.length || nat ? '' : ' disabled') + '>写す</button><button class="lb" data-el="clr"' + (l.length || nat ? '' : ' disabled') + '>記録を消す</button></div>' };
  draw(); box.addEventListener('click', e => { const b = e.target.closest('[data-el]'); if (!b) return; vib(8);
    if (b.dataset.el === 'copy') { const t = ELOG.text(); let ok = false; if (IS_APK) ok = NJ('copy', t) !== false; else try { navigator.clipboard.writeText(t); ok = true } catch (_) { } quietAck(b); if (!ok) toast('写せませんでした。長押しで選んで写してください') }
    if (b.dataset.el === 'clr') { ELOG.clear(); draw() } }) }) }
SETS.push(['about', 'elog', '不具合の記録', 'act', null, () => '', () => elogSheet(), 'ふぐあい エラー ろぐ きろく バグ おちた クラッシュ']);
NEWS.unshift(['sliders', '不具合の記録', 'おかしな動きがあった時、設定 → このアプリについて →「不具合の記録」を写して送ってください（端末の外へは自動で送りません）']);
