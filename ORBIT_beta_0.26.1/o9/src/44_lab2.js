/* 研究室の推しの残り：B4 展開（中心を長押し）・S5 重力井戸（つまみ）・K8 粒子の時計・場面でホームの形ごと変わる */
/* ---- B4 展開：中心の虫眼鏡を長押し → まわりに衛星が開く。指をすべらせて離すと決まる ---- */
const B4A = [['search', '検索', 'search', () => openSearch()], ['galaxy', 'GALAXY', 'grid', () => openScreen('galaxy')], ['map', '宇宙マップ', 'orbit', () => openMap()], ['wedit', 'ウィジェット', 'tabs', () => hwEdit(true)], ['archive', '設定', 'sliders', () => openScreen('archive')]];
let B4 = null;
function coreExpand(st) { const c = $('#core'); if (!c || B4) return; vib(14); const r = c.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2, R = r.width / 2 + 52;
 const w = el('<div id="b4" role="menu" aria-label="中心の近道"><i class="b4-orb" style="left:' + (cx - R) + 'px;top:' + (cy - R) + 'px;width:' + R * 2 + 'px;height:' + R * 2 + 'px"></i></div>'); APP.appendChild(w);
 const n = B4A.length, a0 = -Math.PI / 2 - (n - 1) / 2 * .62; const S0p = B4A.map(([k, name, ic], i) => { const a = a0 + i * .62, x = cx + R * Math.cos(a), y = cy + R * Math.sin(a); const b = el('<button class="b4-s" role="menuitem" data-b4="' + k + '" style="left:' + (x - 24) + 'px;top:' + (y - 24) + 'px">' + ico(ic) + '<small>' + name + '</small></button>'); w.appendChild(b);
  if (!still()) b.animate([{ transform: 'translate(' + (cx - x) + 'px,' + (cy - y) + 'px) scale(.3)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 360, delay: i * 35, easing: 'cubic-bezier(.2,1.3,.4,1)', fill: 'backwards' }); return { k, x, y, b } });
 B4 = { w, S: S0p, hot: null, drag: true };
 const pick = (X, Y) => { let best = null, bd = 44; B4.S.forEach(s => { const d = Math.hypot(X - s.x, Y - s.y); if (d < bd) { bd = d; best = s } }); if (best !== B4.hot) { B4.S.forEach(s => s.b.classList.toggle('hot', s === best)); if (best) vib(6); B4.hot = best } };
 const mv = e => { if (B4 && B4.drag) pick(e.clientX, e.clientY) }, up = e => { if (!B4) return; document.removeEventListener('pointermove', mv, true); document.removeEventListener('pointerup', up, true); B4.drag = false; if (B4.hot) b4Run(B4.hot.k) };
 document.addEventListener('pointermove', mv, true); document.addEventListener('pointerup', up, true);
 w.addEventListener('click', e => { const b = e.target.closest('[data-b4]'); if (b) b4Run(b.dataset.b4); else b4Close() }); L.push({ close: b4Close }) }
function b4Run(k) { const a = B4A.find(x => x[0] === k); b4Close(); if (a) setTimeout(a[3], still() ? 0 : 120) }
function b4Close() { if (!B4) return; const w = B4.w; L.drop(b4Close); B4 = null; if (still()) { w.remove(); return } w.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160 }).onfinish = () => w.remove() }
/* ---- S5 重力井戸：設定のつまみの線が、つまみの重さで曲がる（つまみの形で選ぶ） ---- */
function s5Path(v01) { const kx = 6 + 278 * v01, pull = 6 + 10 * v01, wid = 26 + 20 * v01; let d = 'M0 12'; for (let x = 0; x <= 290; x += 5) { const dx = x - kx, w = Math.exp(-(dx * dx) / (2 * wid * wid)); d += ' L' + x + ' ' + (12 + w * pull).toFixed(1) } return d }
function s5Paint(inp) { const sv = inp.parentNode.querySelector('.s5w'); if (!sv) return; const a = +inp.min, b = +inp.max, q = (+inp.value - a) / (b - a || 1); sv.querySelector('path').setAttribute('d', s5Path(q)) }
{ const r0 = rangeRow; rangeRow = (it, cls) => { const h = r0(it, cls); if (S.set.rngSty !== 'well') return h; const [a, b] = it[4](), q = (+it[5]() - a) / (b - a || 1); return h.replace('<input type="range"', '<svg class="s5w" viewBox="0 0 290 30" preserveAspectRatio="none" aria-hidden="true"><path d="' + s5Path(q) + '"/></svg><input type="range"').replace('class="' + (cls || 'ap-r') + ' rg"', 'class="' + (cls || 'ap-r') + ' rg s5"') } }
document.addEventListener('input', e => { const i = e.target.closest && e.target.closest('.s5 input[data-rng]'); if (i) s5Paint(i) }, true);
/* ---- K8 粒子の時計：数字が星の粒でできている。押すと散って、また集まる ---- */
FINS.push(['particle', '粒子の数字']);
let K8 = null;
function k8Stop() { if (!K8) return; cancelAnimationFrame(K8.raf); K8.cv.remove(); const c = $('#face .ck'); if (c) c.classList.remove('k8on'); K8 = null }
function k8Start() { k8Stop(); const c = $('#face .ck'); if (!c || S.clock.fin !== 'particle') return; c.classList.add('k8on'); const r = c.getBoundingClientRect(), s = HM.s || 1, W = Math.ceil(c.offsetWidth), H = Math.ceil(c.offsetHeight); if (W < 10) return;
 const cv = el('<canvas class="k8cv" aria-hidden="true"></canvas>'), dpr = Math.min(2, devicePixelRatio || 1) * s; cv.width = W * dpr; cv.height = H * dpr; cv.style.width = W + 'px'; cv.style.height = H + 'px'; c.appendChild(cv); const x = cv.getContext('2d'); x.setTransform(dpr, 0, 0, dpr, 0, 0);
 const ink = getComputedStyle(c).color, ac = getComputedStyle(APP).getPropertyValue('--acr').trim() || '233,165,75';
 K8 = { cv, x, W, H, P: [], raf: 0, ink, ac, still: 0 }; k8Target(true); k8Loop(); cv.addEventListener('pointerdown', e => { e.stopPropagation(); k8Scatter() }) }
function k8Sample() { const c = $('#face .ck'); const o = document.createElement('canvas'); o.width = K8.W; o.height = K8.H; const ox = o.getContext('2d'), cs = getComputedStyle($('.dg', c) || c); ox.fillStyle = '#fff'; ox.textBaseline = 'middle'; ox.textAlign = 'center'; ox.font = cs.fontWeight + ' ' + cs.fontSize + ' ' + cs.fontFamily;
 const t = [...c.querySelectorAll('.dg i,.dg b,.dg span')].length ? c.textContent.replace(/\s/g, '') : c.textContent.trim(); ox.fillText(t.slice(0, 8), K8.W / 2, K8.H / 2); const d = ox.getImageData(0, 0, o.width, o.height).data, pts = [], step = Math.max(3, Math.round(Math.sqrt(K8.W * K8.H / 1300))); for (let y = 0; y < o.height; y += step) for (let X = 0; X < o.width; X += step) if (d[(y * o.width + X) * 4 + 3] > 128) pts.push([X, y]); return pts }
function k8Target(first) { if (!K8) return; const pts = k8Sample(), P = K8.P; while (P.length < pts.length) P.push({ x: first ? Math.random() * K8.W : K8.W / 2, y: first ? Math.random() * K8.H : K8.H / 2, vx: 0, vy: 0, r: Math.random() < .12 ? 1.6 : 1.1 }); P.length = pts.length; pts.forEach((p, i) => { P[i].tx = p[0]; P[i].ty = p[1] }); K8.still = 0; if (!K8.raf) k8Loop() }
function k8Scatter() { if (!K8) return; vib(8); K8.P.forEach(p => { const a = Math.random() * 6.283, v = 4 + Math.random() * 8; p.vx += Math.cos(a) * v; p.vy += Math.sin(a) * v }); K8.still = 0; if (!K8.raf) k8Loop() }
function k8Loop() { if (!K8) return; const { x, W, H, P } = K8; x.clearRect(0, 0, W, H); let moving = 0;
 P.forEach(p => { if (still()) { p.x = p.tx; p.y = p.ty } else { p.vx = (p.vx + (p.tx - p.x) * .06) * .82; p.vy = (p.vy + (p.ty - p.y) * .06) * .82; p.x += p.vx; p.y += p.vy; if (Math.abs(p.vx) + Math.abs(p.vy) > .05) moving++ } x.fillStyle = p.r > 1.5 ? 'rgba(' + K8.ac + ',.95)' : K8.ink; x.beginPath(); x.arc(p.x, p.y, p.r, 0, 6.3); x.fill() });
 /* 集まったら止まる（電池のため） */ if (!moving || still()) { K8.raf = 0; return } K8.raf = requestAnimationFrame(k8Loop) }
{ const r0 = renderFace; renderFace = function () { const r = r0.apply(this, arguments); if (S.clock.fin === 'particle') setTimeout(k8Start, 60); else k8Stop(); return r } }
on('minute', () => { if (K8) k8Target() });
/* ---- 場面（モード）ごとにホームの型そのものを変える ---- */
{ const s0 = setScene; setScene = function (k) { const prev = S.ctl.scene, m = (S.modeX || {})[k] || {}; const r = s0.apply(this, arguments); if (prev === k) return r;
  if (m.layout && LAY[m.layout] && !m.sys) { if (!S.modeLay0 || prev === 'normal') S.modeLay0 = S.layout; setTimeout(() => sceneMorph(m.layout), 120) }
  else if ((k === 'normal' || !m.layout) && S.modeLay0 && LAY[S.modeLay0] && S.layout !== S.modeLay0) { const back = S.modeLay0; S.modeLay0 = null; setTimeout(() => sceneMorph(back), 120) } return r } }
/* 形が大きく変わる：惑星が中心へ吸い込まれ、新しい型で外へ広がる */
function sceneMorph(lay) { const pl = $('#planets'), rg = $('#rings'); if (still() || (S.exp && S.exp.fx === 0) || !pl.animate) { HM.off = []; S.layout = lay; saveS(); emit('state', 'layout'); return }
 [pl, rg].forEach(e => e && e.animate([{ transform: 'none', opacity: 1, filter: 'blur(0)' }, { transform: 'scale(.12) rotate(160deg)', opacity: .1, filter: 'blur(4px)' }], { duration: 380, easing: 'cubic-bezier(.6,0,.8,.4)', transformOrigin: '50% 60%' }));
 setTimeout(() => { HM.off = []; S.layout = lay; saveS(); emit('state', 'layout'); [pl, rg].forEach(e => e && e.animate([{ transform: 'scale(.15) rotate(-120deg)', opacity: .1 }, { transform: 'scale(1.06)', opacity: 1, offset: .7 }, { transform: 'none', opacity: 1 }], { duration: 640, easing: 'cubic-bezier(.2,.8,.2,1)' })) }, 360) }
/* モードの決まりの板に「この時のホームの型」を足す */
{ const m0 = modeSheet; modeSheet = function (k) { m0.apply(this, arguments); const box = $$('.sheet').pop(); if (!box) return; const m = (S.modeX || {})[k] || {}, tgt = [...box.querySelectorAll('.ad-l')].find(x => x.textContent.includes('ホームに出すアプリの種類')); if (!tgt) return;
  tgt.insertAdjacentHTML('beforebegin', '<div class="ad-l">この時のホームの型 <small>星系を変えない時だけ</small></div><div class="ad-row">' + [['', '変えない']].concat(Object.keys(LAY).slice(0, 10).map(n => [n, LAY[n].label])).map(([v, n]) => '<button class="lb' + ((m.layout || '') === v ? ' on' : '') + '" data-lay="' + v + '">' + esc(n) + '</button>').join('') + '</div>');
  $$('[data-lay]', box).forEach(b => b.addEventListener('click', e => { e.stopPropagation(); const v = b.dataset.lay; change('型の決まり', () => { S.modeX = Object.assign({}, S.modeX, { [k]: Object.assign({}, m, { layout: v || null }) }) }, { silent: true }); $$('[data-lay]', box).forEach(x => x.classList.toggle('on', x === b)) })) } }
/* 最初の決まり：睡眠と集中は静かな型へ（変えたくなければ「変えない」に） */
if (S.modeX && !S.modeX._lay) { S.modeX = Object.assign({}, S.modeX, { _lay: 1, sleep: Object.assign({ layout: 'quiet' }, S.modeX.sleep || {}), focus: Object.assign({ layout: 'quiet' }, S.modeX.focus || {}) }) }
SETS.push(['look', 'rngSty', 'つまみの形', 'seg', () => [['plain', 'ふつう'], ['well', '重力井戸']], () => S.set.rngSty || 'plain', v => { S.set.rngSty = v }, 'つまみ すらいだー じゅうりょく いど']);
{ const b0 = apBody; apBody = function (tab) { let h = b0(tab); if (tab === 'look') h = h.replace(apL('アイコン'), apRows([['rngSty', { sub: 'つまみの重さで線が曲がる' }]]) + apL('アイコン')); return h } }
