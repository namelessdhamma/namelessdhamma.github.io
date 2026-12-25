/* Nameless Dhamma — живое колесо на главной.
   Круг ≈22 с: колесо → распад от центра → искры слетаются в «Nameless Dhamma» → надпись держится →
   рассыпается → искры по спирали (по часовой) собираются в колесо. При первом заходе: точка → искры → колесо.
   Всё рисуется кодом на одном холсте; свечение — дешёвое «размытие уменьшением», работает во всех браузерах.
   Кто просит «меньше движения» (prefers-reduced-motion) — видит прежнюю картинку и заголовок. */
(() => {
  'use strict';
  const temple = document.querySelector('.temple-inner');
  const wrap = temple && temple.querySelector('.wheel-wrap');
  const h1 = temple && temple.querySelector('h1');
  if (!temple || !wrap || !h1) return;
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const cv = document.createElement('canvas');
  const ctx0 = cv.getContext && cv.getContext('2d');
  let ctx = ctx0;
  if (!ctx0) return;
  let wheelCache = null; // готовое колесо картинкой — пока оно целое, не рисуем 370 кусков каждый кадр

  // ---------- время ----------
  const INTRO = 4.4;            // первый заход: точка → искры → колесо
  const LOOP = 22.5;            // дальше по кругу
  const B0 = 7, T0 = 11.6, D0 = 18; // распад, надпись, сборка (секунды внутри круга)
  const ROT_SPEED = 2;          // градусов в секунду по часовой (оборот за 3 мин)

  // ---------- помощники ----------
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const lin = (t, a, b) => clamp((t - a) / (b - a));
  const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const easeOut = (t) => 1 - Math.pow(1 - t, 3);
  const rad = (d) => (d * Math.PI) / 180;
  function rng(seed) {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const polar = (a, r) => [Math.sin(rad(a)) * r, -Math.cos(rad(a)) * r]; // 0° = вверх, по часовой
  const angOf = (x, y) => (Math.atan2(x, -y) * 180) / Math.PI;

  // ---------- колесо (в долях радиуса обода R) ----------
  const RIM = 1.0, RIM_W = 0.052;
  const HUB = 0.3, HUB_W = 0.05, HUB_IN = 0.2, HUB_IN_W = 0.024;
  const SP0 = HUB + HUB_W / 2, SP1 = 1.15, SP_W = 0.05, KNOB_R = 1.19, KNOB_S = 0.056;
  const DISC_R = HUB_IN - HUB_IN_W / 2;

  const small = Math.min(innerWidth, screen.width || innerWidth) < 700;
  const N = small ? 900 : 1500;

  const pieces = [];
  {
    const r = rng(11);
    for (let s = 0; s < 8; s++) {
      const a = s * 45, k = 12;
      for (let i = 0; i < k; i++) {
        const r0 = SP0 + ((SP1 - SP0) * i) / k, r1 = SP0 + ((SP1 - SP0) * (i + 1)) / k;
        pieces.push({kind: 'seg', a, r0, r1, w: SP_W, seed: r()});
      }
      pieces.push({kind: 'knob', a, r: KNOB_R, s: KNOB_S, seed: r()});
    }
    const ring = (rr, w, n) => {
      for (let i = 0; i < n; i++) pieces.push({kind: 'arc', r: rr, a0: (360 * i) / n, a1: (360 * (i + 1)) / n, w, seed: r()});
    };
    ring(RIM, RIM_W, 72);
    ring(HUB, HUB_W, 24);
    ring(HUB_IN, HUB_IN_W, 16);
    pieces.unshift({kind: 'disc', seed: r()});
    for (const p of pieces) {
      p.c = p.kind === 'seg' ? polar(p.a, (p.r0 + p.r1) / 2)
        : p.kind === 'knob' ? polar(p.a, p.r)
        : p.kind === 'arc' ? polar((p.a0 + p.a1) / 2, p.r) : [0, 0];
      p.rr = Math.hypot(p.c[0], p.c[1]);
      p.pr = r();
      // распад от центра, с разбросом — хаотично, не кольцами
      p.tb = B0 + (p.rr / 1.25) * 1.5 + p.pr * (p.rr < 0.35 ? 0.45 : 0.35);
      // сборка тоже от центра наружу
      p.pa = 1.55 + (p.rr / 1.25) * 1.4 + p.pr * 0.3;
      p.area = p.kind === 'seg' ? (p.r1 - p.r0) * p.w
        : p.kind === 'arc' ? p.r * rad(p.a1 - p.a0) * p.w
        : p.kind === 'knob' ? Math.PI * p.s * p.s * 1.4 : Math.PI * DISC_R * DISC_R * 0.6;
      // форма вокруг центра куска (белая трубка + серая середина)
      const outer = new Path2D(), inner = new Path2D();
      const [cx, cy] = p.c;
      if (p.kind === 'seg') {
        const [x0, y0] = polar(p.a, p.r0 - 0.004), [x1, y1] = polar(p.a, p.r1 + 0.004);
        outer.moveTo(x0 - cx, y0 - cy); outer.lineTo(x1 - cx, y1 - cy);
        p.lw = p.w;
      } else if (p.kind === 'arc') {
        const s0 = rad(p.a0 - 0.35 - 90), s1 = rad(p.a1 + 0.35 - 90);
        outer.arc(-cx, -cy, p.r, s0, s1);
        p.lw = p.w;
      } else if (p.kind === 'knob') {
        outer.arc(0, 0, p.s * 1.17, 0, Math.PI * 2);
        inner.arc(0, 0, p.s * 0.8, 0, Math.PI * 2);
      }
      p.outer = outer;
      p.inner = p.kind === 'knob' ? inner : outer;
    }
  }

  // ---------- искры ----------
  const parts = [];
  {
    const r = rng(23);
    const total = pieces.reduce((s, p) => s + p.area, 0);
    const counts = pieces.map((p) => Math.max(1, Math.round((N * p.area) / total)));
    let sum = counts.reduce((a, b) => a + b, 0);
    while (sum > N) { const i = Math.floor(r() * pieces.length); if (counts[i] > 1) { counts[i]--; sum--; } }
    while (sum < N) { counts[Math.floor(r() * pieces.length)]++; sum++; }
    pieces.forEach((p, pi) => {
      for (let j = 0; j < counts[pi]; j++) {
        let x, y;
        if (p.kind === 'seg') {
          const rr = p.r0 + r() * (p.r1 - p.r0), off = (r() - 0.5) * p.w * 0.8;
          [x, y] = polar(p.a, rr); const [nx, ny] = polar(p.a + 90, off); x += nx; y += ny;
        } else if (p.kind === 'arc') {
          [x, y] = polar(p.a0 + r() * (p.a1 - p.a0), p.r + (r() - 0.5) * p.w * 0.8);
        } else {
          const rad0 = (p.kind === 'knob' ? p.s : DISC_R) * Math.sqrt(r()), an = r() * 360;
          const [ox, oy] = polar(an, rad0); x = p.c[0] + ox; y = p.c[1] + oy;
        }
        const dtB = 0.12 + r() * 0.3;
        const tB0 = p.tb + dtB;
        const taD = p.pa + r() * 0.25;
        parts.push({
          pi, x, y,
          size: 0.75 + r() * 0.9,
          side: r() - 0.5,
          t0: tB0,
          ta: Math.min(tB0 + 1.5 + r() * 0.8, T0 - 0.15),
          taD,
          tdD: Math.max(taD - (1.3 + r() * 0.7), r() * 0.35),
          spin: r() < 0.25 ? 360 : 0,
          ia: r() * 360, ir: 1.55 + r() * 0.8, // откуда прилетают при первом заходе
          tw: r() * 6.283,
        });
      }
    });
    // искра → случайная точка надписи (траектории перекрещиваются — живой рой)
    const order = parts.map((_, i) => i);
    for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
    parts.forEach((q, i) => (q.ti = order[i]));
  }

  // ---------- разметка страницы ----------
  const word = document.createElement('div');
  word.className = 'logo-word';
  word.setAttribute('aria-hidden', 'true');
  word.innerHTML = '<span>Nameless</span> <span>Dhamma</span>';
  h1.before(word);
  cv.className = 'nd-logo';
  cv.setAttribute('aria-hidden', 'true');
  temple.prepend(cv);
  document.documentElement.classList.add('nd-live');

  let W = 0, H = 0, dpr = 1, cx = 0, cy = 0, R = 100;
  let textCv = null, textPts = [];
  const lo = [0, 1, 2, 3, 4].map(() => document.createElement('canvas'));
  const lctx = lo.map((c) => c.getContext('2d'));
  const acc = document.createElement('canvas'), actx = acc.getContext('2d');

  function measure() {
    wheelCache = null;
    const prev = temple.style.transform;
    temple.style.transform = 'none';
    const ti = temple.getBoundingClientRect();
    const wr = wrap.getBoundingClientRect();
    const wd = word.getBoundingClientRect();
    R = wr.width * 0.271;
    const vw = document.documentElement.clientWidth;
    const top = wr.top + wr.height / 2 - R * 2.5;
    const bottom = wd.bottom + R * 0.5;
    W = vw; H = Math.ceil(bottom - top);
    cv.style.left = -ti.left + 'px';
    cv.style.top = top - ti.top + 'px';
    cv.style.width = W + 'px';
    cv.style.height = H + 'px';
    // искры у нижнего края тают, а не обрезаются
    cv.style.webkitMaskImage = cv.style.maskImage = `linear-gradient(#000 calc(100% - ${Math.round(R * 0.5)}px),transparent)`;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (W * H * dpr * dpr > 5e6) dpr = Math.sqrt(5e6 / (W * H));
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    lo.forEach((c, i) => { c.width = Math.max(1, cv.width >> (i + 1)); c.height = Math.max(1, cv.height >> (i + 1)); });
    acc.width = lo[0].width; acc.height = lo[0].height;
    cx = wr.left + wr.width / 2;
    cy = wr.top + wr.height / 2 - top;

    // надпись: каждая буква ровно там, где её поставил браузер
    textCv = document.createElement('canvas');
    textCv.width = cv.width; textCv.height = cv.height;
    const t = textCv.getContext('2d');
    const cs = getComputedStyle(word);
    t.setTransform(dpr, 0, 0, dpr, 0, 0);
    t.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    t.fillStyle = '#fff';
    t.textBaseline = 'alphabetic';
    const asc = t.measureText('Hg').fontBoundingBoxAscent;
    word.querySelectorAll('span').forEach((sp) => {
      const node = sp.firstChild, txt = node.textContent;
      const rg = document.createRange();
      for (let i = 0; i < txt.length; i++) {
        rg.setStart(node, i); rg.setEnd(node, i + 1);
        const rc = rg.getBoundingClientRect();
        const base = asc ? rc.top + asc : rc.top + rc.height * 0.8;
        t.fillText(txt[i], rc.left, base - top);
      }
    });
    temple.style.transform = prev;

    // точки для искр — из пикселей надписи
    const img = t.getImageData(0, 0, textCv.width, textCv.height).data;
    const x0 = Math.max(0, Math.floor((wd.left - 10) * dpr)), x1 = Math.min(textCv.width, Math.ceil((wd.right + 10) * dpr));
    const y0 = Math.max(0, Math.floor((wd.top - top - 10) * dpr)), y1 = Math.min(textCv.height, Math.ceil((wd.bottom - top + 20) * dpr));
    let ink = 0;
    for (let y = y0; y < y1; y += 2) for (let x = x0; x < x1; x += 2) if (img[(y * textCv.width + x) * 4 + 3] > 140) ink++;
    const step = Math.max(1, Math.sqrt((ink * 4) / (N * 1.3)));
    const r = rng(37), cand = [];
    for (let y = y0; y < y1; y += step) for (let x = x0; x < x1; x += step) {
      const xi = Math.floor(x + r() * step * 0.6), yi = Math.floor(y + r() * step * 0.6);
      if (xi < textCv.width && yi < textCv.height && img[(yi * textCv.width + xi) * 4 + 3] > 140) cand.push([xi / dpr, yi / dpr]);
    }
    for (let i = cand.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [cand[i], cand[j]] = [cand[j], cand[i]]; }
    textPts = [];
    for (let i = 0; i < N; i++) textPts.push(cand.length ? cand[i % cand.length] : [cx, cy + R * 2]);
  }

  // искра-точка
  const dot = document.createElement('canvas');
  {
    dot.width = dot.height = 32;
    const d = dot.getContext('2d');
    const g = d.createRadialGradient(16, 16, 0, 16, 16, 16);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.28, 'rgba(255,255,255,0.9)');
    g.addColorStop(0.55, 'rgba(255,255,255,0.22)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    d.fillStyle = g; d.fillRect(0, 0, 32, 32);
  }

  const rotAt = (g) => g * ROT_SPEED;
  const breathAt = (g) => 1 + 0.009 * Math.sin((g / 15) * 2 * Math.PI);
  const bez = (p0, p1, p2, p3, t) => {
    const u = 1 - t;
    return [0, 1].map((i) => u * u * u * p0[i] + 3 * u * u * t * p1[i] + 3 * u * t * t * p2[i] + t * t * t * p3[i]);
  };

  // ---------- кадр ----------
  function render(g) {
    if (!textCv) return;
    // где мы: первый заход (сборка из темноты) или круг
    let u, mode, dStart;
    if (g < INTRO) { mode = 'D'; dStart = 0.3; u = g; }
    else {
      u = (g - INTRO) % LOOP;
      mode = u < B0 ? 'W' : u < T0 ? 'B' : u < D0 ? 'T' : 'D';
      dStart = D0;
    }
    const intro = g < INTRO;
    const gBase = g - u; // начало текущего круга в общем времени
    let rot = rotAt(g), br = breathAt(g);
    const toWorld = (x, y, ang = rot, s = br) => {
      const c = Math.cos(rad(ang)), sn = Math.sin(rad(ang));
      return [cx + (x * c - y * sn) * R * s, cy + (x * sn + y * c) * R * s];
    };

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
    ctx.clearRect(0, 0, cv.width, cv.height);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // --- присутствие каждого куска колеса ---
    let presentSum = 0, discA = 0;
    const alpha = new Float32Array(pieces.length), fly = new Float32Array(pieces.length).fill(-1);
    pieces.forEach((p, i) => {
      let a = 0;
      if (mode === 'W') a = 1;
      else if (mode === 'B') {
        const k = u - p.tb;
        if (k < 0.12) a = 1;
        else if (k < 0.72) fly[i] = easeOut((k - 0.12) / 0.6);
      } else if (mode === 'D') a = ease(lin(u, dStart + p.pa - 0.05, dStart + p.pa + 0.45));
      alpha[i] = a; presentSum += a;
      if (p.kind === 'disc') discA = a;
    });
    const assembled = presentSum / pieces.length;

    // --- колесо целиком: сначала все белые трубки, потом серые середины — стыки сливаются ---
    const drawWhole = (layer) => {
      ctx.save();
      ctx.translate(cx, cy); ctx.rotate(rad(rot)); ctx.scale(R * br, R * br);
      pieces.forEach((p, i) => {
        const a = alpha[i];
        if (a <= 0.003) return;
        const jit = mode === 'B' && u >= p.tb ? (p.seed - 0.5) * 0.05 * (u - p.tb) : 0;
        ctx.save();
        ctx.translate(p.c[0] + jit, p.c[1] + jit);
        drawPiece(p, layer, a);
        ctx.restore();
      });
      ctx.restore();
    };
    function drawPiece(p, layer, a) {
      if (p.kind === 'disc') {
        if (layer !== 0) return;
        ctx.globalAlpha = a;
        const gr = ctx.createRadialGradient(0, 0, 0, 0, 0, DISC_R);
        gr.addColorStop(0, '#dcdcdc'); gr.addColorStop(0.28, '#a2a2a2'); gr.addColorStop(0.75, '#5c5c5c'); gr.addColorStop(1, '#4a4a4a');
        ctx.fillStyle = '#1e1e1e';
        ctx.beginPath(); ctx.arc(0, 0, HUB - HUB_W / 2, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = gr;
        ctx.beginPath(); ctx.arc(0, 0, DISC_R, 0, Math.PI * 2); ctx.fill();
        return;
      }
      if (p.kind === 'knob') {
        ctx.globalAlpha = a;
        ctx.fillStyle = layer === 0 ? '#b4b4b4' : '#888888';
        ctx.fill(layer === 0 ? p.outer : p.inner);
        return;
      }
      // мягкий «расфокус» пока кусок проявляется
      if (layer === 0 && a < 1) {
        ctx.globalAlpha = 0.22 * a * (1 - a) * 4;
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = p.lw * 3.2;
        ctx.stroke(p.outer);
      }
      ctx.globalAlpha = a * a;
      ctx.strokeStyle = layer === 0 ? '#9c9c9c' : '#727272';
      ctx.lineWidth = layer === 0 ? p.lw : p.lw * 0.6;
      ctx.stroke(p.outer);
    }
    ctx.lineCap = 'butt';
    if (mode === 'W') {
      const S = Math.ceil(2 * 1.3 * R * dpr);
      if (!wheelCache || wheelCache.width !== S) {
        wheelCache = document.createElement('canvas');
        wheelCache.width = wheelCache.height = S;
        const keep = [ctx, cx, cy];
        ctx = wheelCache.getContext('2d');
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.lineCap = 'butt';
        cx = cy = S / 2 / dpr;
        const keepRot = rot, keepBr = br; rot = 0; br = 1;
        drawWhole(0); drawWhole(1);
        rot = keepRot; br = keepBr;
        [ctx, cx, cy] = keep;
      }
      ctx.save();
      ctx.translate(cx, cy); ctx.rotate(rad(rot)); ctx.scale(br, br);
      ctx.globalAlpha = 1;
      ctx.drawImage(wheelCache, -S / 2 / dpr, -S / 2 / dpr, S / dpr, S / dpr);
      ctx.restore();
    } else {
      drawWhole(0);
      drawWhole(1);
    }

    // --- осколки при распаде ---
    if (mode === 'B') {
      pieces.forEach((p, i) => {
        const k = fly[i];
        if (k < 0) return;
        const [px, py] = p.c;
        const len = Math.hypot(px, py) || 1;
        const s2 = (p.seed * 9301.7) % 1, s3 = (p.seed * 4973.3) % 1;
        const dev = rad((s2 - 0.5) * 110);
        const ux = (px / len) * Math.cos(dev) - (py / len) * Math.sin(dev);
        const uy = (px / len) * Math.sin(dev) + (py / len) * Math.cos(dev);
        const out = 0.12 + s3 * 0.45;
        const nx = px + ux * out * k + (-py / len) * 0.18 * k;
        const ny = py + uy * out * k + (px / len) * 0.18 * k + 0.08 * k;
        const [wx, wy] = toWorld(nx, ny);
        const sc = 1 - 0.85 * k;
        ctx.save();
        ctx.translate(wx, wy);
        ctx.rotate(rad(rot + (p.seed - 0.5) * 220 * k));
        ctx.scale(R * br * sc, R * br * sc);
        drawPiece(p, 0, 1 - k);
        drawPiece(p, 1, 1 - k);
        ctx.restore();
      });
    }

    // --- искры ---
    ctx.globalCompositeOperation = 'lighter';
    let arrived = 0, departed = 0;
    const ds = 4.2; // размер искры, px
    for (let i = 0; i < parts.length; i++) {
      const q = parts[i];
      let x, y, op = 0, sz = q.size;
      if (mode === 'B') {
        if (u >= q.ta) arrived++;
        if (u < q.t0 || u > q.ta + 0.3) continue;
        const gt0 = gBase + q.t0;
        const P0 = toWorld(q.x, q.y, rotAt(gt0), breathAt(gt0));
        const ox = P0[0] - cx, oy = P0[1] - cy, l = Math.hypot(ox, oy) || 1;
        const P1 = [P0[0] + (ox / l) * R * 0.45 - (oy / l) * R * 0.4, P0[1] + (oy / l) * R * 0.45 + (ox / l) * R * 0.4];
        const P3 = textPts[q.ti];
        const P2 = [P3[0] + q.side * R * 0.9, P3[1] - R * 0.55];
        const t = ease(lin(u, q.t0, q.ta));
        [x, y] = bez(P0, P1, P2, P3, t);
        op = lin(u, q.t0, q.t0 + 0.1) * (1 - lin(u, q.ta, q.ta + 0.3));
        sz *= 1 - 0.35 * t;
      } else if (mode === 'D') {
        const td = dStart + q.tdD, ta = dStart + q.taD;
        if (u >= td) departed++;
        if (u < td || u > ta + 0.3) continue;
        let as, rs;
        if (intro) { as = q.ia; rs = q.ir; }
        else { const P = textPts[q.ti]; as = angOf(P[0] - cx, P[1] - cy); rs = Math.hypot(P[0] - cx, P[1] - cy) / R; }
        const t = ease(lin(u, td, ta));
        const tgtA = angOf(q.x, q.y) + rotAt(gBase + ta), tgtR = Math.hypot(q.x, q.y) * breathAt(gBase + ta);
        let delta = (((tgtA - as) % 360) + 360) % 360;
        if (delta < 110) delta += 360;
        delta += q.spin * 0.25;
        const a = as + delta * t;
        const rr = rs + (tgtR - rs) * (t * t * (3 - 2 * t));
        [x, y] = polar(a, rr * R); x += cx; y += cy;
        op = lin(u, td, td + (intro ? 0.45 : 0.15)) * (1 - lin(u, ta, ta + 0.3));
      } else if (mode === 'T') {
        // надпись дышит: редкие мерцания на буквах
        if (i % 7) continue;
        const P = textPts[q.ti];
        const s = Math.sin(g * 1.1 + q.tw * 3);
        op = Math.pow(Math.max(0, s), 12) * 0.5 * lin(u, T0, T0 + 0.8) * (1 - lin(u, D0 - 0.6, D0));
        if (op < 0.01) continue;
        [x, y] = P; sz *= 0.9;
      } else continue;
      if (op <= 0.01) continue;
      ctx.globalAlpha = op;
      const s = ds * sz;
      ctx.drawImage(dot, x - s, y - s, s * 2, s * 2);
    }

    // --- надпись ---
    let textA = 0;
    if (mode === 'B') textA = ease(clamp((arrived / parts.length) * 1.12));
    else if (mode === 'T') textA = 1;
    else if (mode === 'D' && !intro) textA = 1 - ease(clamp((departed / parts.length) * 1.25));
    if (textA > 0.003) {
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = textA * 0.08; // только лёгкое свечение, как у заголовка
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.drawImage(textCv, 0, 0);
    }

    // --- свечение: уменьшаем ступенями и накладываем обратно ---
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
    let src = cv;
    lo.forEach((c, i) => {
      lctx[i].clearRect(0, 0, c.width, c.height);
      lctx[i].imageSmoothingEnabled = true;
      lctx[i].drawImage(src, 0, 0, c.width, c.height);
      src = c;
    });
    ctx.globalCompositeOperation = 'lighter';
    ctx.imageSmoothingEnabled = true;
    const boost = mode === 'D' ? 1 + 0.9 * (1 - assembled) * assembled * 4 : 1;
    // слои свечения складываем на половинном холсте, на полный — один раз
    actx.globalCompositeOperation = 'source-over';
    actx.globalAlpha = 1;
    actx.clearRect(0, 0, acc.width, acc.height);
    actx.globalCompositeOperation = 'lighter';
    actx.imageSmoothingEnabled = true;
    [0.04, 0.1, 0.28, 0.55, 0.7].forEach((w, i) => {
      actx.globalAlpha = Math.min(1, w * boost);
      actx.drawImage(lo[i], 0, 0, acc.width, acc.height);
    });
    ctx.globalAlpha = 1;
    ctx.drawImage(acc, 0, 0, cv.width, cv.height);

    // --- чёткая надпись поверх свечения ---
    if (textA > 0.003) {
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = textA;
      ctx.drawImage(textCv, 0, 0);
    }

    // --- точка в центре: остаётся, когда колеса нет (серая, без свечения) ---
    const pointA = intro ? lin(g, 0, 0.5) : 1;
    {
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = pointA;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const v = Math.round(125 * (1 - discA) + 8 * discA);
      ctx.fillStyle = `rgb(${v},${v},${v})`;
      ctx.beginPath(); ctx.arc(cx, cy, Math.max(2, R * 0.026), 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
  }

  // ---------- цикл ----------
  let g = 0, last = 0, running = false, visible = true, raf = 0, manual = false;
  function frame(now) {
    raf = 0;
    if (!running) return;
    const dt = last ? Math.min((now - last) / 1000, 0.05) : 0;
    last = now;
    g += dt;
    render(g);
    raf = requestAnimationFrame(frame);
  }
  function update() {
    const want = visible && !document.hidden && !manual;
    if (want && !running) { running = true; last = 0; raf = raf || requestAnimationFrame(frame); }
    else if (!want) running = false;
  }
  document.addEventListener('visibilitychange', update);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver((es) => { visible = es[0].isIntersecting; update(); }).observe(temple);
  }
  let rt = 0;
  window.addEventListener('resize', () => {
    clearTimeout(rt);
    rt = setTimeout(() => { measure(); render(g); }, 150);
  });
  const start = () => { measure(); render(g); update(); };
  (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(start, start);

  // для проверки кадров: ndLogo.seek(секунды)
  window.ndLogo = {seek(t) { manual = true; update(); g = t; render(g); }, play() { manual = false; update(); }, INTRO, LOOP};
})();
