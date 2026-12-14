/* 総合進化 9：デザイン研究室の「推し」を本体へ — 質感・画面の開き方・時計・CONTROL・SIGNAL・ウィジェットの地・切り替えの形・押した時の演出・時間帯の空 */
/* ---- 質感（M1 黒曜・M2 削り出し・M5 光が内部を通る） ---- */
{ const r = SETS.find(x => x[1] === 'mat'); if (r) { const o0 = r[4]; r[4] = () => o0().concat([['obs', '黒曜'], ['mill', '削り出し'], ['pipe', '光の管']]); r[7] += ' こくよう けずりだし ひかりのくだ' } }
{ const a0 = applyLook; applyLook = function () { const r = a0.apply(this, arguments); ['obs', 'mill', 'pipe'].forEach(k => APP.classList.toggle('mat-' + k, S.planet.mat === k)); APP.classList.toggle('sw-orbit', S.set.swSty === 'orbit'); APP.classList.toggle('tod', !!S.set.tod); return r } }
/* ---- 画面の開き方（T1 空間移動・T2 軌道の幕・T3 重力レンズ・T4 ワープ・T5 渦・T6 自転） ---- */
SCMV.push(['space', '空間移動'], ['curtain', '軌道の幕'], ['lens', '重力レンズ'], ['warp', 'ワープ'], ['vortex', '渦'], ['spin', '自転']);
{ const s0 = scSet; scSet = function (sec, p) { const m = sec._mv || 'slide', q = Math.min(1, Math.abs(p) / 100), st = sec.style;
  const set = (tf, op, fl, cp, org) => { st.transform = tf; st.opacity = op; st.filter = fl || ''; st.clipPath = cp || ''; st.transformOrigin = org || '' };
  if (m === 'space') set('scale(' + (1 + .22 * q).toFixed(4) + ')', (1 - q).toFixed(3), q > .02 ? 'blur(' + (q * 6).toFixed(1) + 'px)' : '');
  else if (m === 'curtain') set('scale(' + (1 + .04 * q).toFixed(4) + ')', 1, '', 'circle(' + ((1 - q) * 125).toFixed(1) + '% at 50% 100%)');
  else if (m === 'lens') set('scale(' + (.35 + .65 * (1 - q)).toFixed(4) + ')', (1 - q * .9).toFixed(3), q > .02 ? 'blur(' + (q * 10).toFixed(1) + 'px) brightness(' + (1 + q).toFixed(2) + ')' : '', 'circle(' + ((1 - q) * 90 + 10).toFixed(1) + '% at 50% 55%)');
  else if (m === 'warp') set('perspective(700px) translateZ(' + (-900 * q).toFixed(0) + 'px) scaleY(' + (1 + 1.4 * q).toFixed(3) + ')', (1 - q).toFixed(3), q > .02 ? 'blur(' + (q * 4).toFixed(1) + 'px)' : '');
  else if (m === 'vortex') set('rotate(' + (-200 * q).toFixed(1) + 'deg) scale(' + (1 - .85 * q).toFixed(4) + ')', (1 - q).toFixed(3), q > .02 ? 'blur(' + (q * 5).toFixed(1) + 'px)' : '');
  else if (m === 'spin') set('perspective(1200px) rotateY(' + (Math.sign(p || 1) * 100 * q).toFixed(1) + 'deg) scale(' + (1 - .2 * q).toFixed(4) + ')', (1 - q * .95).toFixed(3));
  else { st.clipPath = ''; return s0(sec, p) } } }
/* ---- 時計（K6 ワープ数字・K1 秒の惑星・K3 日食・K7 オーロラ） ---- */
TICKS.push(['warp', 'ワープ']);
TICKFX.warp = [[{ transform: 'translateY(0) scaleY(1)', filter: 'blur(0)', opacity: 1 }, { transform: 'translateY(-110%) scaleY(2.6)', filter: 'blur(3px)', opacity: 0 }], [{ transform: 'translateY(110%) scaleY(2.6)', filter: 'blur(3px)', opacity: 0 }, { transform: 'none', filter: 'blur(0)', opacity: 1 }], 360, 520, 90];
FINS.push(['planet', '秒の惑星'], ['eclipse', '日食'], ['aurora', 'オーロラ']);
let CKT = 0;
function ckDeco() { const c = $('#face .ck'), f = S.clock.fin; clearInterval(CKT); CKT = 0; if (!c) return; $$('.ck-x', c).forEach(x => x.remove());
 if (f === 'planet') { c.insertAdjacentHTML('beforeend', '<svg class="ck-x ck-sp" viewBox="0 0 250 40" preserveAspectRatio="none" aria-hidden="true"><path class="arc" d="M5 34 Q125 -6 245 34"/><circle class="sec" r="3.2" cx="5" cy="34"/></svg>'); const put = () => { const s = new Date().getSeconds() + new Date().getMilliseconds() / 1000, t = s / 60, x = (1 - t) * (1 - t) * 5 + 2 * (1 - t) * t * 125 + t * t * 245, y = (1 - t) * (1 - t) * 34 + 2 * (1 - t) * t * -6 + t * t * 34, e = $('#face .ck-sp .sec'); if (e) { e.setAttribute('cx', x.toFixed(1)); e.setAttribute('cy', y.toFixed(1)) } }; put(); CKT = setInterval(put, still() ? 1000 : 250) }
 else if (f === 'eclipse') { const m = new Date().getMinutes(); c.insertAdjacentHTML('beforeend', '<span class="ck-x ck-ec" aria-label="' + m + '分"><i class="lt"></i><i class="mn" style="transform:translateX(' + ((m / 60) * 100 - 100 + 8).toFixed(1) + '%)"></i></span>') }
 else if (f === 'aurora') { const h = new Date().getHours(), C = h < 5 ? ['#3b2a8a', '#1d6a7a'] : h < 10 ? ['#e8a05a', '#d46a7a'] : h < 16 ? ['#4fb3d9', '#7fe0b0'] : h < 19 ? ['#e8784a', '#a04ab0'] : ['#5a4ad9', '#2fb39a']; c.insertAdjacentHTML('afterbegin', '<i class="ck-x ck-au" aria-hidden="true" style="--a1:' + C[0] + ';--a2:' + C[1] + '"></i>') } }
{ const r0 = renderFace; renderFace = function () { const r = r0.apply(this, arguments); ckDeco(); return r } }
on('minute', () => { if (S.clock.fin === 'eclipse' || S.clock.fin === 'aurora') ckDeco() });
/* ---- CONTROL（C4 星座のスイッチ・C5 炉心） ---- */
SCSTY.control.push(['const', '星座のスイッチ', '入れた物が明るい星になり、線でつながる'], ['reactor', '炉心', '中心の炉心のまわりに切り替え。入っている間は脈打つ']);
const CSTAR = [[70, 150], [150, 110], [240, 140], [320, 100], [300, 220], [205, 250], [110, 240], [60, 330], [160, 350], [260, 340], [335, 330], [210, 440], [100, 440], [320, 450], [150, 520], [270, 530]];
function ctConst(fr) { const K = OWN.concat(DEV), on = K.map(cxOn), P = K.map((k, i) => CSTAR[i % CSTAR.length]);
 let ln = '', last = -1; K.forEach((k, i) => { if (!on[i]) return; if (last >= 0) ln += '<line x1="' + P[last][0] + '" y1="' + (P[last][1] + 60) + '" x2="' + P[i][0] + '" y2="' + (P[i][1] + 60) + '"/>'; last = i });
 fr.innerHTML = scLab('control') + '<div class="sx-hr">入れた物が明るい星になる ・ ' + on.filter(Boolean).length + 'つ入</div><svg class="cs-ln" viewBox="0 0 390 844" aria-hidden="true">' + ln + '</svg>' +
  K.map((k, i) => cxTile(k, 'cs-st', (t, o, dev) => '<i class="' + (dev ? 'dash' : '') + '"></i><small>' + t[4] + '</small>').replace('class="cs-st', 'style="left:' + (P[i][0] - 30) + 'px;top:' + (P[i][1] + 60 - 16) + 'px" class="cs-st')).join('') +
  ctScenes().replace('class="ct-scn"', 'class="ct-scn" style="top:620px"') + '<div class="cs-br nodrag" aria-label="明るさ（左右になぞる）"><svg viewBox="0 0 330 60" aria-hidden="true"><path class="trk" d="M10 50 Q165 0 320 50"/><path class="fil" d="M10 50 Q165 0 320 50"/></svg><span class="stone kn"></span><b></b></div>' + cxNote(760) + scHome();
 const br = $('.cs-br', fr), path = $('.fil', br), L0 = path.getTotalLength ? path.getTotalLength() : 340;
 const paint = v => { const q = (v - 20) / 80; path.style.strokeDasharray = (L0 * q).toFixed(1) + ' 999'; const t = q, x = (1 - t) * (1 - t) * 10 + 2 * (1 - t) * t * 165 + t * t * 320, y = (1 - t) * (1 - t) * 50 + 2 * (1 - t) * t * 0 + t * t * 50; const kn = $('.kn', br); kn.style.left = (x - 14) + 'px'; kn.style.top = (y - 14) + 'px'; $('b', br).textContent = '明るさ ' + v }; paint(S.ctl.bright);
 brightDrag(br, p => { const r = br.getBoundingClientRect(), x0 = toStage(r.left, 0).x; return 20 + clamp((p.x - x0 - 10) / 310, 0, 1) * 80 }, paint) }
function ctReactor(fr) { const K = OWN.concat(DEV.slice(0, 5)), n = K.length, cx = 195, cy = 330, R = 150, anyOn = K.some(cxOn), v = S.ctl.bright;
 fr.innerHTML = scLab('control') + '<div class="sx-hr">炉心を上下になぞって明るさ ・ まわりを押して入れる</div><svg class="rc-rg" viewBox="0 0 390 844" aria-hidden="true"><circle cx="' + cx + '" cy="' + cy + '" r="' + R + '"/><circle cx="' + cx + '" cy="' + cy + '" r="' + (R - 34) + '" class="in"/></svg>' +
  '<div class="rc-core nodrag' + (anyOn ? ' hot' : '') + '" style="--q:' + ((v - 20) / 80).toFixed(2) + '" aria-label="明るさ（上下になぞる）"><i></i><b>' + v + '</b><small>明るさ</small></div>' +
  K.map((k, i) => { const a = (-90 + i * 360 / n) * Math.PI / 180, x = cx + R * Math.cos(a), y = cy + R * Math.sin(a); return cxTile(k, 'rc-t', (t, o, dev) => '<span class="stone fxh' + (dev ? ' dash' : '') + '">' + cxIco(k) + '</span><small>' + t[4] + '</small>').replace('class="rc-t', 'style="left:' + (x - 28).toFixed(1) + 'px;top:' + (y - 28).toFixed(1) + 'px" class="rc-t') }).join('') +
  ctScenes().replace('class="ct-scn"', 'class="ct-scn" style="top:560px"') + cxNote(740) + scHome();
 const c = $('.rc-core', fr); brightDrag(c, (() => { let y0 = null, v0 = v; return p => { if (y0 == null) { y0 = p.y; v0 = S.ctl.bright } return clamp(Math.round(v0 + (y0 - p.y) / 2), 20, 100) } })(), v2 => { c.style.setProperty('--q', ((v2 - 20) / 80).toFixed(2)); $('b', c).textContent = v2 }) }
Object.assign(CTX, { const: ctConst, reactor: ctReactor });
/* ---- SIGNAL（G1 満ち欠け・G2 便・G4 流星） ---- */
SCSTY.signal.push(['phase', '満ち欠け', 'アプリの惑星が未読の分だけ光る。押すと下に'], ['post', '便', '決めた時刻にまとめて届く。次の便まで'], ['meteor', '流星', '新しい通知が流星になってアプリに落ちる']);
const sgApps = () => { const m = {}; ntLive().forEach(n => { (m[n.app] = m[n.app] || []).push(n) }); return Object.entries(m).sort((a, b) => b[1].filter(n => !n.read).length - a[1].filter(n => !n.read).length || b[1].length - a[1].length) };
function sgPhase(fr) { const A = sgApps(), mx = Math.max(1, ...A.map(([, L0]) => L0.filter(n => !n.read).length)), sel = SC.ui.ph && A.find(x => x[0] === SC.ui.ph) ? SC.ui.ph : (A[0] || [])[0];
 fr.innerHTML = sxHead('未読の分だけ満ちる ・ 押すとその通知') + '<div class="ph-g nodrag">' + A.map(([app, L0]) => { const u = L0.filter(n => !n.read).length, f = u / mx; return '<button class="ph-a' + (app === sel ? ' on' : '') + '" data-ph="' + esc(app) + '" aria-label="' + esc(app) + ' 未読' + u + '"><span class="ph-m" style="--f:' + f.toFixed(2) + '">' + (appBy(app) ? appIco(appBy(app)) : '') + '</span><small>' + esc(app) + '</small><em>' + (u || '') + '</em></button>' }).join('') + '</div>' +
  '<div class="scroll ph-l">' + (sel ? (A.find(x => x[0] === sel) || [0, []])[1].map(n => sxRow(n)).join('') : '<p class="tl-e">通知はありません</p>') + '</div>' + scHome();
 $$('[data-ph]', fr).forEach(b => b.onclick = () => { SC.ui.ph = b.dataset.ph; vib(5); scRender() }); sxBind(fr) }
/* 便：まとめて届ける（入にすると、次の便までの通知は数に出さない。大事な通知は別） */
if (!S.ntDg || typeof S.ntDg !== 'object') S.ntDg = { on: 0, at: [8, 12, 18, 21] };
const dgLast = (t) => { const d = new Date(t == null ? now() : t), H = S.ntDg.at.slice().sort((a, b) => a - b); for (let i = H.length - 1; i >= 0; i--) if (d.getHours() >= H[i]) { const x = new Date(d); x.setHours(H[i], 0, 0, 0); return +x } const y = new Date(d); y.setDate(y.getDate() - 1); y.setHours(H[H.length - 1], 0, 0, 0); return +y };
const dgNext = () => { const d = new Date(), H = S.ntDg.at.slice().sort((a, b) => a - b), h = H.find(x => x > d.getHours()); const x = new Date(d); if (h == null) { x.setDate(x.getDate() + 1); x.setHours(H[0], 0, 0, 0) } else x.setHours(h, 0, 0, 0); return +x };
const dgHeld = n => !!(S.ntDg && S.ntDg.on && n.t > dgLast() && !(S.ntPri || []).includes(n.app));
function sgPost(fr) { const D = S.ntDg, nx = dgNext(), mins = Math.max(0, Math.round((nx - now()) / 6e4)), held = (S.nt.items || []).filter(n => !n.read && n.t > dgLast() && !(S.ntPri || []).includes(n.app)), got = ntLive();
 fr.innerHTML = sxHead('決めた時刻にまとめて届く') + '<div class="po-hd"><small>次の便</small><b>' + hm(new Date(nx)) + '</b><span>あと ' + (mins >= 60 ? Math.floor(mins / 60) + '時間' : '') + (mins % 60) + '分 ・ ' + (D.on ? '待っている通知 ' + held.length : 'まとめ届けは切') + '</span></div>' +
  '<div class="po-tl">' + [0, 6, 12, 18, 24].map(h => '<small style="left:' + h / 24 * 100 + '%">' + h + '</small>').join('') + D.at.map(h => '<i class="' + (new Date(nx).getHours() === h ? 'nx' : '') + '" style="left:' + h / 24 * 100 + '%"></i>').join('') + '<b style="left:' + ((new Date().getHours() + new Date().getMinutes() / 60) / 24 * 100).toFixed(1) + '%"></b></div>' +
  '<div class="po-ac"><button class="lb' + (D.on ? ' on' : '') + '" data-dg="on">' + (D.on ? 'まとめ届け：入' : 'まとめ届け：切') + '</button><button class="lb" data-dg="at">便の時刻</button></div>' +
  '<div class="scroll po-l">' + (got.length ? '<div class="ad-l">届いた分</div>' + got.slice(0, 30).map(n => sxRow(n)).join('') : '') + (D.on && held.length ? '<div class="ad-l">次の便で届く <small>' + held.length + '件</small></div>' + held.map(n => '<div class="sx-row po-held"><span class="stone">' + (appBy(n.app) ? appIco(appBy(n.app)) : '') + '</span><span class="tx"><b>' + esc(n.app) + '</b><small>' + hm(new Date(nx)) + ' の便で</small></span></div>').join('') : '') + '</div>' + scHome();
 $$('[data-dg]', fr).forEach(b => b.onclick = () => { if (b.dataset.dg === 'on') change(D.on ? 'まとめ届けを切りました' : 'まとめ届けを入れました（大事な通知はいつも通り）', () => { S.ntDg = Object.assign({}, D, { on: D.on ? 0 : 1 }) }); else dgSheet() }); sxBind(fr) }
function dgSheet() { sheet('', box => { const draw = () => { const A = S.ntDg.at; box.innerHTML = '<div class="sh-h"><b>便の時刻</b><small>押して足す／外す（1つ以上）</small></div><div class="dg-h">' + Array.from({ length: 24 }, (_, h) => '<button class="' + (A.includes(h) ? 'on' : '') + '" data-h="' + h + '">' + h + '</button>').join('') + '</div>' };
 draw(); box.onclick = e => { const b = e.target.closest('[data-h]'); if (!b) return; const h = +b.dataset.h, A = S.ntDg.at; if (A.includes(h) && A.length < 2) return; change('便の時刻を変えました', () => { S.ntDg = Object.assign({}, S.ntDg, { at: A.includes(h) ? A.filter(x => x !== h) : A.concat(h).sort((a, b2) => a - b2) }) }, { silent: true }); draw() } }) }
function sgMeteor(fr) { const A = sgApps().slice(0, 6), N = ntLive().filter(n => !n.read).slice(0, 8);
 fr.innerHTML = sxHead('新しい通知が流星になって落ちる') + '<div class="mt-sky nodrag">' + N.map((n, i) => { const j = Math.max(0, A.findIndex(x => x[0] === n.app)), x = 30 + j * 62; return '<i class="mt" style="--x:' + x + 'px;--d:' + (i * .45).toFixed(2) + 's;--sx:' + (x + 140) + 'px"></i>' }).join('') +
  A.map(([app, L0], j) => '<button class="stone mt-p" data-ph="' + esc(app) + '" style="left:' + (30 + j * 62 - 22) + 'px" aria-label="' + esc(app) + '">' + (appBy(app) ? appIco(appBy(app)) : '') + (L0.filter(n => !n.read).length ? '<b class="bd">' + L0.filter(n => !n.read).length + '</b>' : '') + '</button>').join('') + '</div><div class="scroll mt-l">' + ntLive().slice(0, 40).map(n => sxRow(n)).join('') + '</div>' + scHome();
 $$('[data-ph]', fr).forEach(b => b.onclick = () => { SC.ui.ph = b.dataset.ph; S.scr.signal = 'phase'; vib(5); scRender() }); sxBind(fr) }
Object.assign(SGX, { phase: sgPhase, post: sgPost, meteor: sgMeteor });
/* ---- ウィジェットの地（W1 浮遊体・W2 窓） ---- */
{ const r = SETS.find(x => x[1] === 'wdbg'); if (r) { const o0 = r[4]; r[4] = () => o0().concat([['float', '浮遊体'], ['window', '窓']]) } }
/* ---- 押した時の演出（B6 衝撃波：決める板のボタン ／ B8 点火：消す操作は長押しで） ---- */
document.addEventListener('pointerdown', e => { const b = e.target.closest && e.target.closest('.lb.pri'); if (!b || still() || (S.exp && S.exp.fx === 0)) return; const r = b.getBoundingClientRect(), w = el('<i class="b6" aria-hidden="true"></i>'); w.style.cssText = 'left:' + (e.clientX - r.left) + 'px;top:' + (e.clientY - r.top) + 'px'; b.appendChild(w); w.animate([{ transform: 'scale(0)', opacity: .9 }, { transform: 'scale(9)', opacity: 0 }], { duration: 520, easing: 'cubic-bezier(.2,.8,.2,1)' }).onfinish = () => w.remove() }, true);
let B8 = null;
document.addEventListener('pointerdown', e => { const b = e.target.closest && e.target.closest('.dlg .lb.dan'); if (!b || !S.set.hold) return; b.classList.add('b8'); b.style.setProperty('--hd', '0'); const t0 = now(); B8 = { b, ok: false, raf: 0 }; const step = () => { if (!B8 || B8.b !== b) return; const q = Math.min(1, (now() - t0) / 700); b.style.setProperty('--hd', q.toFixed(3)); if (q >= 1) { B8.ok = true; vib([10, 30, 20]); b.classList.add('lit') } else B8.raf = requestAnimationFrame(step) }; step() }, true);
const b8end = () => { if (B8 && !B8.ok) { cancelAnimationFrame(B8.raf); B8.b.style.setProperty('--hd', '0'); B8.b.classList.remove('lit') } };
addEventListener('pointerup', b8end, true); addEventListener('pointercancel', () => { b8end(); B8 = null }, true);
document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('.dlg .lb.dan'); if (!b || !S.set.hold) return; if (B8 && B8.b === b && B8.ok) { B8 = null; return } e.stopImmediatePropagation(); e.preventDefault(); toast('消す・戻せない操作は、長押しで決めます') }, true);
/* ---- E1 起動の演出（1日1回・派手な演出が入の時） ---- */
function bootFx() { if (still() || (S.exp && S.exp.fx === 0) || navigator.webdriver) return; const k = new Date().toDateString(); if (S.bootFx === k) return; S.bootFx = k; saveS();
 const c = $('#core'); if (!c) return; const r = c.getBoundingClientRect(), w = el('<div class="e1" aria-hidden="true"><i></i><i></i><i></i></div>'); w.style.cssText = 'left:' + (r.left + r.width / 2) + 'px;top:' + (r.top + r.height / 2) + 'px'; APP.appendChild(w);
 $$('i', w).forEach((x, i) => x.animate([{ transform: 'scale(.2)', opacity: 0 }, { opacity: .9, offset: .2 }, { transform: 'scale(' + (6 + i * 3) + ')', opacity: 0 }], { duration: 1300, delay: i * 180, easing: 'cubic-bezier(.2,.8,.2,1)' }));
 c.animate([{ boxShadow: '0 0 0 0 rgba(var(--acr),.0)' }, { boxShadow: '0 0 60px 10px rgba(var(--acr),.55)', offset: .3 }, { boxShadow: '0 0 0 0 rgba(var(--acr),0)' }], { duration: 1400 }); setTimeout(() => w.remove(), 1900) }
setTimeout(bootFx, 900);
/* ---- E6 時間帯の空（夜明け・昼・夕暮れ・夜で、ホームの空の色が少し変わる） ---- */
function todSky() { let s = $('#todsky'); if (!S.set.tod) { if (s) s.remove(); return } if (!s) { s = el('<i id="todsky" aria-hidden="true"></i>'); $('#stage').insertBefore(s, $('#stage').firstChild) } const h = new Date().getHours() + new Date().getMinutes() / 60;
 const C = h < 4.5 ? ['20,24,60', .35] : h < 7 ? ['232,140,90', .32] : h < 10 ? ['120,170,230', .16] : h < 16 ? ['90,140,200', .1] : h < 18.5 ? ['232,120,70', .3] : h < 20 ? ['140,70,170', .3] : ['20,24,60', .35]; s.style.background = 'radial-gradient(120% 55% at 50% 0%,rgba(' + C[0] + ',' + C[1] + '),transparent 70%)' }
on('minute', todSky); on('state', todSky); if (S.set.tod == null) S.set.tod = 1; todSky();
SETS.push(['look', 'swSty', '切り替えの形', 'seg', () => [['plain', 'ふつう'], ['orbit', '軌道の惑星']], () => S.set.swSty || 'plain', v => { S.set.swSty = v }, 'きりかえ すいっち とぐる かたち'],
 ['look', 'tod', '時間帯の空', 'sw', null, () => S.set.tod ? 1 : 0, v => { S.set.tod = v ? 1 : 0 }, 'じかんたい そら よあけ ゆうぐれ いろ'],
 ['gest', 'hold', '消す操作は長押しで決める', 'sw', null, () => S.set.hold ? 1 : 0, v => { S.set.hold = v ? 1 : 0 }, 'けす ながおし かくにん てんか まちがい']);
{ const b0 = apBody; apBody = function (tab) { let h = b0(tab); if (tab === 'look') h = h.replace(apL('アイコン'), apL('空と部品') + apRows([['tod', { sub: '夜明け・昼・夕暮れ・夜で少し色づく' }], ['swSty', { sub: '設定の入／切の形' }]]) + apL('アイコン')); if (tab === 'op') h += apL('まちがい防止') + apRows([['hold', { sub: '確かめの板の「消す」を、押し続けて満ちたら決まる' }]]); return h } }
{ const s0 = S0; S0 = function () { const o = s0(); o.ntDg = { on: 0, at: [8, 12, 18, 21] }; o.set = Object.assign({ tod: 1 }, o.set); return o } }
applyLook(); renderFace(false);
