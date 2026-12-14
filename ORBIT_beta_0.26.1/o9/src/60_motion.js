
/* ---- 60_motion.js ----
   動きの道具箱（MK）。公開されている動きのライブラリの「考え方」だけを小さく書き直した物で、ライブラリ本体は入れていない
   （APK はネットに出ない・1枚の HTML を軽く保つため）。
   数の追いかけ = Ola ／ 少しずつずらす = Anime.js の stagger ／ 並びが変わる時に滑る = Motion の layout（FLIP）・auto-animate
   粒 = Proton ／ 線が描かれる = Lottie の trim path ／ 順番に動かす = TweenJS・Shifty
   「動きの強さ」が「止める」の時と、設定「追加の動き」を切った時は何もしない。 */
const MK = {
  on() { return !still() && S.set.fx !== 0 },
  rich() { return S.motion === 'rich' ? 1.25 : S.motion === 'calm' ? .7 : 1 },

  /* 数の追いかけ：急に変わる数字を、ばねで追いかけて表示する */
  num(node, to, fmt) {
    fmt = fmt || (v => String(Math.round(v))); to = +to; if (!node || isNaN(to)) return;
    const from = node._mk == null ? to : node._mk.v; if (!MK.on() || from === to) { node._mk = { v: to }; node.textContent = fmt(to); return }
    const st = node._mk = { v: from, to, vel: 0 }; let last = performance.now();
    const step = t => { if (node._mk !== st || !node.isConnected) return; const dt = Math.min(.05, (t - last) / 1000); last = t;
      const k = 120, c = 22; st.vel += (k * (st.to - st.v) - c * st.vel) * dt; st.v += st.vel * dt;
      if (Math.abs(st.to - st.v) < .4 && Math.abs(st.vel) < .6) { st.v = st.to; node.textContent = fmt(st.to); return }
      node.textContent = fmt(st.v); requestAnimationFrame(step) }; requestAnimationFrame(step) },

  /* 少しずつずらして現れる：押した所（または上）から近い順 */
  stagger(nodes, o = {}) {
    nodes = [...nodes].filter(n => n && n.isConnected).slice(0, o.max || 16); if (!nodes.length || !MK.on()) return;
    const gap = (o.gap || 34) / MK.rich(), y = o.y == null ? 14 : o.y, x = o.x || 0, org = o.from;
    let ord = nodes.map((n, i) => [n, i]);
    if (org) { const d = nodes.map(n => { const r = n.getBoundingClientRect(); return Math.hypot(r.left + r.width / 2 - org.x, r.top + r.height / 2 - org.y) }); const mx = Math.max(...d, 1); ord = nodes.map((n, i) => [n, d[i] / mx * (nodes.length - 1)]) }
    ord.forEach(([n, i]) => { try { n.animate([{ opacity: 0, transform: 'translate(' + x + 'px,' + y + 'px) scale(' + (o.s || .985) + ')' }, { opacity: 1, transform: 'none' }], { duration: o.ms || 380, delay: i * gap, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' }) } catch (_) { } }) },

  /* 並びが変わる時に滑る：中身を作り直しても、同じ名前の行は前の場所から滑ってくる。新しい行はふわっと出る */
  auto(box, sel, keyOf) {
    if (!box || box._mkAuto) return; box._mkAuto = 1; keyOf = keyOf || (n => (n.querySelector('b') || n).textContent);
    let pos = new Map(), busy = 0; const snap = () => { const m = new Map(); $$(sel, box).forEach(n => { const r = n.getBoundingClientRect(); m.set(keyOf(n), [r.left, r.top]) }); return m };
    pos = snap(); const mo = new MutationObserver(() => { if (busy) return; busy = 1; requestAnimationFrame(() => { busy = 0; if (!box.isConnected) { mo.disconnect(); return } const old = pos; pos = snap(); if (!MK.on()) return;
      let n = 0; $$(sel, box).forEach(node => { if (n++ > 40) return; const k = keyOf(node), a = old.get(k), b = pos.get(k); if (!b) return;
        if (!a) { node.animate([{ opacity: 0, transform: 'scale(.94)' }, { opacity: 1, transform: 'none' }], { duration: 260, easing: 'cubic-bezier(.2,.8,.2,1)' }); return }
        const dx = a[0] - b[0], dy = a[1] - b[1]; if (Math.abs(dx) < 1 && Math.abs(dy) < 1) return;
        node.animate([{ transform: 'translate(' + dx + 'px,' + dy + 'px)' }, { transform: 'none' }], { duration: 340, easing: 'cubic-bezier(.2,.9,.25,1)' }) }) }) });
    mo.observe(box, { childList: true, subtree: true }) },

  /* 粒：1枚のキャンバスを使い回す。数は少なく、0.6秒で消える */
  burst(x, y, o = {}) {
    if (!MK.on()) return; let c = MK._c; if (!c) { c = MK._c = document.createElement('canvas'); c.id = 'mkfx'; c.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:95'; document.body.appendChild(c); MK._p = [] }
    const dpr = Math.min(2, devicePixelRatio || 1); if (c.width !== Math.round(innerWidth * dpr)) { c.width = Math.round(innerWidth * dpr); c.height = Math.round(innerHeight * dpr) }
    const n = Math.round((o.n || 18) * MK.rich()), col = o.color || getComputedStyle(document.documentElement).getPropertyValue('--ac').trim() || '#E9A54B', sp = o.speed || 170;
    for (let i = 0; i < n && MK._p.length < 90; i++) { const a = Math.random() * Math.PI * 2, v = sp * (.35 + Math.random() * .9); MK._p.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: .7 + Math.random() * 1.5, t: 0, T: .42 + Math.random() * .3, col, in: o.inward ? 1 : 0, ox: x, oy: y }) }
    if (MK._run) return; MK._run = 1; let last = performance.now(); const g = c.getContext('2d');
    const tick = t => { const dt = Math.min(.04, (t - last) / 1000); last = t; g.clearRect(0, 0, c.width, c.height); g.globalCompositeOperation = 'lighter';
      MK._p = MK._p.filter(p => { p.t += dt; if (p.t >= p.T) return false; const k = p.t / p.T; p.vx *= 1 - 3.2 * dt; p.vy *= 1 - 3.2 * dt; p.x += p.vx * dt; p.y += p.vy * dt; g.globalAlpha = (1 - k) * (1 - k) * .9; g.fillStyle = p.col; g.beginPath(); g.arc(p.x * dpr, p.y * dpr, p.r * dpr * (1 - k * .4), 0, 6.283); g.fill(); return true });
      g.globalAlpha = 1; if (MK._p.length) requestAnimationFrame(tick); else { MK._run = 0; g.clearRect(0, 0, c.width, c.height) } }; requestAnimationFrame(tick) },

  /* 線が描かれる：線画のアイコンを、線をなぞるように出す */
  draw(svgs, o = {}) {
    if (!MK.on()) return; [...svgs].slice(0, o.max || 16).forEach((sv, i) => { if (!sv || !sv.querySelectorAll) return; sv.querySelectorAll('path,circle,line,rect,polyline').forEach(p => { let len = 0; try { len = p.getTotalLength() } catch (_) { } if (!len || len > 4000) return; const cs = getComputedStyle(p); if (cs.stroke === 'none' || !cs.stroke) return;
      try { p.animate([{ strokeDasharray: len + ' ' + len, strokeDashoffset: len }, { strokeDasharray: len + ' ' + len, strokeDashoffset: 0 }], { duration: o.ms || 520, delay: (o.delay || 0) + i * (o.gap || 34), easing: 'cubic-bezier(.4,0,.2,1)', fill: 'backwards' }) } catch (_) { } }) }) },

  /* 順番に動かす：[[待つms, する事], …] */
  seq(steps) { let t = 0; const ids = steps.map(([ms, fn]) => { t += ms; return setTimeout(() => { try { fn() } catch (e) { console.error(e) } }, MK.on() ? t : 0) }); return () => ids.forEach(clearTimeout) }
};

/* ── 使う所 ── */
/* 1. 下から出る板：中の行が少しずつずれて現れる */
{ const s0 = sheet; sheet = function (html, bind, opt) { const r = s0.apply(this, arguments); try { const p = $$('.sheet').pop(), b = p && $('.sh-b', p); if (b) { const kids = b.children.length === 1 && b.firstElementChild.children.length > 1 ? b.firstElementChild.children : b.children; MK.stagger(kids, { max: 12, gap: 26, y: 12 }); MK.draw($$('svg', b), { max: 10, delay: 120 }) } } catch (_) { } return r } }

/* 2. ORBIT 設定：一覧と部屋の行が少しずつ現れ、部屋の絵は線で描かれる */
{ const stg = () => { try { const fr = SC.fr; if (!fr || SC.cur !== 'archive') return; const cats = $$('.st2-cat', fr); if (cats.length) { MK.stagger(cats, { max: 14, gap: 22, y: 10 }); MK.draw(cats.map(c => $('svg', c)), { gap: 22, delay: 60 }) } else MK.stagger($$('.st2-body > *, .st2-body .st2-card > *', fr).filter(n => n.offsetParent), { max: 10, gap: 28, y: 12 }) } catch (_) { } };
  const g0 = st2Go; st2Go = function () { const r = g0.apply(this, arguments); stg(); return r }; on('screen', n => { if (n === 'archive') setTimeout(stg, 30) }) }

/* 3. 軌道に乗せるアプリ：外す・足す・順番を変えると、行が滑って入れ替わる */
{ const o0 = orbitApps; orbitApps = function () { const r = o0.apply(this, arguments); try { const p = $$('.sheet').pop(); if (p) MK.auto(p, '.oa-r') } catch (_) { } return r } }

/* 4. アプリを開く：押した星から、色の粒が少しだけ散る */
{ const l0 = launch; launch = function (id, from) { try { if (id !== 'ORBIT 設定' && appBy(id)) { const c = from || planetCenter(id); if (c) MK.burst(c.x, c.y, { n: 14, speed: 150 }) } } catch (_) { } return l0.apply(this, arguments) } }

/* 5. 時計のそばの数（電池・通知の数）：変わった時に数字が追いかける */
{ const keep = {}; const numFace = () => { try { $$('#face [data-num]').forEach(n => { const k = n.dataset.num, to = +n.dataset.v; if (isNaN(to)) return; n._mk = keep[k] == null ? null : { v: keep[k] }; MK.num(n, to); keep[k] = to }) } catch (_) { } };
  new MutationObserver(() => { clearTimeout(numFace.t); numFace.t = setTimeout(numFace, 0) }).observe($('#face'), { childList: true }); numFace() }

/* 設定に「追加の動き」。切ると上の5つは全部止まる（元の動きはそのまま） */
SETS.push(['look', 'fx', '追加の動き（粒・ずらし・線）', 'sw', null, () => S.set.fx === 0 ? 0 : 1, v => { S.set.fx = v ? 1 : 0 }, 'うごき アニメーション えふぇくと つぶ パーティクル えんしゅつ']);
NEWS.unshift(['orbit', '動きを足しました', '板や設定の行が少しずつ現れる・並びが滑る・起動で粒が散る（設定 →「追加の動き」で切れます）']);
