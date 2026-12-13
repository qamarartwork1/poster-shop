/* ============================================================
   القوالب الستة
   كل قالب نظام تصميم لوحده: تركيب، خط، مسافات، وطريقة عرض مختلفة
   ============================================================ */
window.TPL = (function () {
  var E = window.Eng;

  function surface(W, H, stripOn) {
    return { W: W, H: H, m: Math.round(W * 0.0815), stripH: stripOn ? 62 : 0, story: H > 1600 };
  }
  function lines(t) {
    return String(t || '').split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
  }
  function mid(a, b) { return a + (b - a) / 2; }

  /* ================= 1. عرض وخصم ================= */
  function drawOffer(ctx, S, D) {
    var W = S.W, H = S.H, m = S.m;
    var P = E.palette(D), c1 = P.P, A = P.A;
    var bandH = Math.round(H * (S.story ? 0.80 : 0.755));
    var paperTop = bandH, paperBot = H - S.stripH;

    ctx.fillStyle = c1; ctx.fillRect(0, 0, W, H);
    ctx.save();
    ctx.fillStyle = E.rgba(A, 0.09);
    ctx.beginPath(); ctx.arc(W + 60, -80, 640, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    ctx.fillStyle = P.paper; ctx.fillRect(0, paperTop, W, H - paperTop);
    ctx.fillStyle = A; ctx.fillRect(0, paperTop - 12, W, 12);

    E.identity(ctx, D, {
      x: W - m, y: Math.round(m * 0.78), size: 72, align: 'right',
      color: P.onP, color2: A, monoFill: E.rgba(P.onP, 0.18), monoInk: P.onP,
      monoStroke: E.rgba(P.onP, 0.5), nameSize: 33
    });

    var num = E.numeric(String(D.extra || '').replace(/[^\d\u0660-\u0669.,]/g, '').trim(), D.digits);
    var cx = W / 2, headlineTop;

    if (num) {
      E.text(ctx, {
        t: 'خصم', x: cx, y: Math.round(bandH * 0.185), vAlign: 'top', size: 46, w: 800,
        f: 'Cairo', color: P.onP, align: 'center'
      });
      var cy = Math.round(bandH * 0.505), R = Math.round(W * 0.238);
      E.burst(ctx, cx, cy, R * 1.085, 26, E.rgba(A, 0.62), 1, 0.88);
      ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.fillStyle = A; ctx.fill();
      E.numUnit(ctx, {
        num: num, unit: E.numeric('%', D.digits), x: cx + 0, cy: cy,
        size: 258, unitSize: 92, w: 900, f: 'Cairo', color: P.onA, unitColor: P.onA, gap: 4, center: true
      });
      headlineTop = Math.round(bandH * 0.795);
    } else {
      E.text(ctx, {
        t: 'عرض خاص', x: cx, y: Math.round(bandH * 0.19), vAlign: 'top', size: 36, w: 800,
        f: 'Cairo', color: E.rgba(P.onP, 0.8), align: 'center'
      });
      headlineTop = Math.round(bandH * 0.32);
    }

    E.para(ctx, {
      t: D.headline || '', x: cx, y: headlineTop, maxW: W - 2 * m, size: num ? 74 : 118,
      min: 44, maxLines: 1, lh: 1.24, w: 900, f: 'Cairo', color: P.onP, align: 'center',
      vAlign: 'top', balance: true
    });

    if (D.sub) {
      E.text(ctx, {
        t: D.sub, x: cx, y: Math.round(bandH * 0.965), vAlign: 'bottom', size: 32, w: 600,
        f: 'Cairo', color: E.rgba(P.onP, 0.72), align: 'center'
      });
    }

    var blockH = 152;
    var y0 = mid(paperTop, paperBot) - blockH / 2;
    var pillH = 104, pillY = y0 + 32, pillCy = pillY + pillH / 2;
    var pillLeft = W - m;

    if (D.phone) {
      var ph = E.numeric(D.phone, D.digits);
      E.text(ctx, {
        t: 'اطلب دلوقتي', x: W - m, y: y0, vAlign: 'top', size: 21, w: 700, f: 'Cairo',
        color: E.rgba(P.ink, 0.45), align: 'right'
      });
      E.setFont(ctx, { f: 'Cairo', w: 900, s: 46 });
      var pw = Math.min(E.mw(ctx, ph) + 92, W * 0.54);
      pillLeft = W - m - pw;
      E.rrPath(ctx, pillLeft, pillY, pw, pillH, pillH / 2);
      ctx.fillStyle = A; ctx.fill();
      E.text(ctx, {
        t: ph, x: pillLeft + pw / 2, y: pillCy, vAlign: 'middle', size: 46, w: 900, f: 'Cairo',
        color: P.onA, align: 'center'
      });
    }

    if (D.address) {
      var ax = Math.round(Math.min(W * 0.47, pillLeft - 72));
      E.text(ctx, {
        t: 'العنوان', x: ax, y: y0, vAlign: 'top', size: 21, w: 700, f: 'Cairo',
        color: E.rgba(P.ink, 0.45), align: 'right'
      });
      E.para(ctx, {
        t: D.address, x: ax, y: pillCy + 4, maxW: ax - m, size: 29, min: 22, maxLines: 2,
        lh: 1.5, w: 600, f: 'Cairo', color: E.rgba(P.ink, 0.8), align: 'right', vAlign: 'middle'
      });
    }

    E.strip(ctx, S, D, { bg: E.mix(P.paper, P.ink, 0.055), color: E.rgba(P.ink, 0.5) });
  }

  /* ================= 2. عيد ومناسبة ================= */
  function drawOccasion(ctx, S, D) {
    var W = S.W, H = S.H, m = S.m;
    var P = E.palette(D);
    var bg = E.ink(P.P), fg = E.on(bg), gold = E.ensure(P.A, bg, 4.6);
    var cx = W / 2;

    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
    E.starLattice(ctx, W, H, gold, 0.10, Math.round(W / 7));

    ctx.save();
    ctx.strokeStyle = E.rgba(gold, 0.45); ctx.lineWidth = 1.8;
    ctx.strokeRect(44, 44, W - 88, H - 88);
    ctx.strokeStyle = E.rgba(gold, 0.85); ctx.lineWidth = 1;
    ctx.strokeRect(62, 62, W - 124, H - 124);
    ctx.restore();

    E.text(ctx, {
      t: 'بمناسبة', x: cx, y: Math.round(H * 0.105), vAlign: 'top', size: 28, w: 600,
      f: 'Cairo', color: E.rgba(gold, 0.92), align: 'center'
    });

    if (D.extra) {
      E.setFont(ctx, { f: 'Aref Ruqaa', w: 700, s: 66 });
      var ew = Math.min(E.mw(ctx, D.extra) + 200, W - 2 * m);
      var ry = Math.round(H * 0.138);
      E.ribbon(ctx, cx - ew / 2, ry, ew, 118, gold, 24);
      E.text(ctx, {
        t: D.extra, x: cx, y: ry + 59, vAlign: 'middle', size: 66, w: 700, f: 'Aref Ruqaa',
        color: E.on(gold), align: 'center'
      });
    }

    var oy = Math.round(H * 0.30);
    ctx.save();
    ctx.strokeStyle = E.rgba(gold, 0.7); ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(cx - 210, oy); ctx.lineTo(cx - 38, oy); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx + 38, oy); ctx.lineTo(cx + 210, oy); ctx.stroke();
    ctx.fillStyle = gold;
    E.star8(ctx, cx, oy, 15, 0.44); ctx.fill();
    ctx.restore();

    E.para(ctx, {
      t: D.headline || '', x: cx, y: Math.round(H * 0.47), maxW: W - 2 * m - 10, size: 134,
      min: 60, maxLines: 2, lh: 1.44, w: 700, f: 'Aref Ruqaa', color: fg, align: 'center',
      vAlign: 'middle', balance: true, wordGap: 0.22
    });

    if (D.sub) {
      E.para(ctx, {
        t: D.sub, x: cx, y: Math.round(H * 0.655), maxW: W - 2 * m - 40, size: 40, min: 28,
        maxLines: 2, lh: 1.5, w: 700, f: 'Cairo', color: E.rgba(fg, 0.9), align: 'center', vAlign: 'top'
      });
    }

    E.text(ctx, {
      t: D.shop || '', x: cx, y: Math.round(H * 0.79), vAlign: 'top', size: 44, w: 800,
      f: 'Cairo', color: fg, align: 'center'
    });
    if (D.phone) {
      E.text(ctx, {
        t: E.numeric(D.phone, D.digits), x: cx, y: Math.round(H * 0.842), vAlign: 'top',
        size: 50, w: 800, f: 'Cairo', color: gold, align: 'center'
      });
    }
    if (D.address) {
      E.text(ctx, {
        t: D.address, x: cx, y: Math.round(H * 0.892), vAlign: 'top', size: 26, w: 500,
        f: 'Cairo', color: E.rgba(fg, 0.62), align: 'center'
      });
    }

    E.strip(ctx, S, D, { bg: E.lighten(bg, 0.045), color: E.rgba(fg, 0.55) });
  }

  /* ================= 3. مولود جديد ================= */
  function drawBaby(ctx, S, D) {
    var W = S.W, H = S.H, m = S.m;
    var P = E.palette(D);
    var h0 = E.hsl(P.P);
    var bg = E.setL(E.setS(P.P, Math.max(h0[1], 0.46)), E.clamp(h0[2] > 0.52 ? 0.42 : h0[2], 0.30, 0.45));
    var fg = E.on(bg);
    var A = E.ensure(P.A, bg, 3.4);
    var onA = E.on(A);
    var nameColor = E.ensure(fg, bg, 8);
    var cx = W / 2;
    var bandH = Math.round(H * (S.story ? 0.82 : 0.795));
    var paperTop = bandH, paperBot = H - S.stripH;

    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
    ctx.save();
    ctx.fillStyle = E.rgba(fg, 0.085);
    ctx.beginPath(); ctx.arc(cx, Math.round(H * 0.40), Math.round(W * 0.44), 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.fillStyle = E.rgba(A, 0.75);
    [[0.12, 0.135, 22], [0.88, 0.125, 26], [0.075, 0.34, 13], [0.925, 0.315, 15],
      [0.155, 0.60, 12], [0.845, 0.575, 14], [0.09, 0.72, 9], [0.91, 0.70, 10]]
      .forEach(function (s2) { E.sparkle(ctx, W * s2[0], H * s2[1], s2[2], 0.26); ctx.fill(); });
    ctx.restore();

    E.identity(ctx, D, {
      x: W - m, y: Math.round(m * 0.8), size: 64, align: 'right', color: fg,
      color2: bg, monoFill: fg, monoInk: bg, monoStroke: null, nameSize: 30
    });

    E.text(ctx, {
      t: 'بمناسبة قدوم', x: cx, y: Math.round(H * 0.135), vAlign: 'top', size: 30, w: 700,
      f: 'Cairo', color: E.rgba(fg, 0.82), align: 'center'
    });

    var name = (D.extra || '').trim();
    if (name) {
      E.para(ctx, {
        t: name, x: cx, y: Math.round(H * 0.375), maxW: W - 2 * m - 20, size: 210, min: 80,
        maxLines: 1, lh: 1.2, w: 700, f: 'Amiri', color: nameColor, align: 'center', vAlign: 'middle'
      });
      ctx.fillStyle = E.ensure(A, bg, 4.5);
      ctx.fillRect(cx - 45, Math.round(H * 0.505), 90, 6);
      E.para(ctx, {
        t: D.headline || '', x: cx, y: Math.round(H * 0.575), maxW: W - 2 * m - 30, size: 52,
        min: 30, maxLines: 2, lh: 1.3, w: 900, f: 'Cairo', color: fg, align: 'center',
        vAlign: 'top', balance: true
      });
    } else {
      E.para(ctx, {
        t: D.headline || '', x: cx, y: Math.round(H * 0.40), maxW: W - 2 * m - 20, size: 118,
        min: 48, maxLines: 3, lh: 1.28, w: 900, f: 'Cairo', color: fg, align: 'center',
        vAlign: 'middle', balance: true
      });
    }

    if (D.sub) {
      E.para(ctx, {
        t: D.sub, x: cx, y: Math.round(H * 0.685), maxW: W - 2 * m - 60, size: 32, min: 22,
        maxLines: 2, lh: 1.5, w: 600, f: 'Cairo', color: E.rgba(fg, 0.85), align: 'center', vAlign: 'top'
      });
    }

    ctx.fillStyle = P.paper; ctx.fillRect(0, paperTop, W, H - paperTop);
    ctx.fillStyle = bg; ctx.fillRect(0, paperTop - 10, W, 10);

    var blockH = 150;
    var y0 = mid(paperTop, paperBot) - blockH / 2;
    var pillH = 100, pillY = y0 + 32, pillCy = pillY + pillH / 2;
    var pillLeft = W - m;

    if (D.phone) {
      var ph = E.numeric(D.phone, D.digits);
      E.text(ctx, {
        t: 'للاستفسار', x: W - m, y: y0, vAlign: 'top', size: 21, w: 700, f: 'Cairo',
        color: E.rgba(P.ink, 0.45), align: 'right'
      });
      E.setFont(ctx, { f: 'Cairo', w: 900, s: 44 });
      var pw = Math.min(E.mw(ctx, ph) + 88, W * 0.52);
      pillLeft = W - m - pw;
      E.rrPath(ctx, pillLeft, pillY, pw, pillH, pillH / 2);
      ctx.fillStyle = bg; ctx.fill();
      E.text(ctx, {
        t: ph, x: pillLeft + pw / 2, y: pillCy, vAlign: 'middle', size: 44, w: 900, f: 'Cairo',
        color: fg, align: 'center'
      });
    }

    if (D.address) {
      var ax = Math.round(Math.min(W * 0.47, pillLeft - 72));
      E.text(ctx, {
        t: 'العنوان', x: ax, y: y0, vAlign: 'top', size: 21, w: 700, f: 'Cairo',
        color: E.rgba(P.ink, 0.45), align: 'right'
      });
      E.para(ctx, {
        t: D.address, x: ax, y: pillCy + 4, maxW: ax - m, size: 29, min: 22, maxLines: 2,
        lh: 1.5, w: 600, f: 'Cairo', color: E.rgba(P.ink, 0.8), align: 'right', vAlign: 'middle'
      });
    }

    E.strip(ctx, S, D, { bg: E.mix(P.paper, P.ink, 0.055), color: E.rgba(P.ink, 0.5) });
  }

  /* ================= 4. افتتاح ================= */
  function drawOpening(ctx, S, D) {
    var W = S.W, H = S.H, m = S.m;
    var P = E.palette(D);
    var bg = P.P, fg = P.onP, A = P.A, onA = P.onA;
    var cx = W / 2;
    var heroY = Math.round(H * (S.story ? 0.215 : 0.225));

    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

    ctx.save();
    ctx.strokeStyle = E.rgba(fg, 0.06); ctx.lineWidth = 3;
    var R = Math.max(W, H) * 1.15;
    for (var i = 0; i < 44; i++) {
      var a = (Math.PI * 2 * i / 44), r2 = R * (i % 2 ? 0.84 : 1);
      ctx.beginPath(); ctx.moveTo(cx, heroY); ctx.lineTo(cx + Math.cos(a) * r2, heroY + Math.sin(a) * r2); ctx.stroke();
    }
    ctx.restore();

    ctx.save();
    ctx.strokeStyle = E.rgba(fg, 0.2); ctx.lineWidth = 1.6;
    ctx.strokeRect(40, 40, W - 80, H - 80);
    ctx.restore();

    E.text(ctx, {
      t: 'بمناسبة الافتتاح', x: cx, y: Math.round(H * 0.082), vAlign: 'top', size: 28, w: 700,
      f: 'Cairo', color: E.rgba(fg, 0.8), align: 'center'
    });

    E.text(ctx, {
      t: 'افتتاح', x: cx, y: heroY, vAlign: 'middle', size: 236, w: 400,
      f: 'Lalezar', color: fg, align: 'center'
    });

    E.para(ctx, {
      t: D.shop || '', x: cx, y: Math.round(H * 0.378), maxW: W - 2 * m, size: 68, min: 42,
      maxLines: 1, lh: 1.32, w: 900, f: 'Cairo', color: fg, align: 'center', vAlign: 'top'
    });

    if (D.headline) {
      E.para(ctx, {
        t: D.headline, x: cx, y: Math.round(H * (S.story ? 0.468 : 0.448)), maxW: W - 2 * m - 20, size: 42, min: 28,
        maxLines: 2, lh: 1.45, w: 600, f: 'Cairo', color: E.rgba(fg, 0.88), align: 'center', vAlign: 'top'
      });
    }

    if (D.extra) {
      var dt = E.numeric(D.extra, D.digits);
      E.setFont(ctx, { f: 'Cairo', w: 800, s: 36 });
      var bw = Math.min(E.mw(ctx, dt) + 150, W - 2 * m);
      var by = Math.round(H * (S.story ? 0.60 : 0.535));
      E.ribbon(ctx, cx - bw / 2, by, bw, 96, A, 22);
      E.text(ctx, {
        t: dt, x: cx, y: by + 48, vAlign: 'middle', size: 36, w: 800, f: 'Cairo',
        color: onA, align: 'center'
      });
    }

    var ch = 258, cy2 = H - S.stripH - 40 - ch;
    ctx.save();
    ctx.shadowColor = E.rgba('#000000', 0.24); ctx.shadowBlur = 44; ctx.shadowOffsetY = 16;
    E.rrPath(ctx, m, cy2, W - 2 * m, ch, 30);
    ctx.fillStyle = P.paper; ctx.fill();
    ctx.restore();

    var tx = W - m - 46;
    E.text(ctx, {
      t: 'للاستفسار والحجز', x: tx, y: cy2 + 42, vAlign: 'top', size: 23, w: 700, f: 'Cairo',
      color: E.rgba(P.ink, 0.45), align: 'right'
    });
    if (D.phone) {
      E.text(ctx, {
        t: E.numeric(D.phone, D.digits), x: tx, y: cy2 + 76, vAlign: 'top', size: 60, w: 900,
        f: 'Cairo', color: P.ink, align: 'right'
      });
    }
    if (D.address) {
      E.text(ctx, {
        t: D.address, x: tx, y: cy2 + 168, vAlign: 'top', size: 27, w: 500, f: 'Cairo',
        color: E.rgba(P.ink, 0.62), align: 'right'
      });
    }
    ctx.fillStyle = A;
    ctx.fillRect(m + 48, cy2 + ch / 2 - 58, 5, 116);

    E.strip(ctx, S, D, { bg: E.mix(bg, '#000000', 0.16), color: E.rgba(fg, 0.5) });
  }

  /* ================= 5. توصيل وأوردرات ================= */
  function drawDelivery(ctx, S, D) {
    var W = S.W, H = S.H, m = S.m;
    var P = E.palette(D);
    var inkC = P.ink, A = P.A, onP = P.onP;
    var right = W - m;
    var headH = Math.round(H * (S.story ? 0.46 : 0.475));

    ctx.fillStyle = P.paper; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = P.P; ctx.fillRect(0, 0, W, headH);
    ctx.save();
    ctx.beginPath(); ctx.rect(0, 0, W, headH); ctx.clip();
    ctx.fillStyle = E.rgba(A, 0.16);
    ctx.beginPath(); ctx.arc(W + 60, headH + 40, 380, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    E.identity(ctx, D, {
      x: right, y: Math.round(H * 0.055), size: 66, align: 'right', color: onP,
      color2: onP, monoFill: E.rgba(onP, 0.16), monoInk: onP, nameSize: 30, gap: 20
    });

    E.setFont(ctx, { f: 'Cairo', w: 800, s: 23 });
    var pillT = 'توصيل سريع';
    var pillW = E.mw(ctx, pillT) + 56;
    var pillY = Math.round(H * 0.055) + 6;
    E.rrPath(ctx, m, pillY, pillW, 50, 25);
    ctx.fillStyle = A; ctx.fill();
    E.text(ctx, {
      t: pillT, x: m + pillW / 2, y: pillY + 25, vAlign: 'middle',
      size: 23, w: 800, f: 'Cairo', color: P.onA, align: 'center'
    });

    E.para(ctx, {
      t: D.headline || '', x: right, y: Math.round(headH * 0.26), maxW: W - 2 * m, size: 108,
      min: 52, maxLines: 3, lh: 1.22, w: 900, f: 'Cairo', color: onP, align: 'right',
      vAlign: 'top', balance: true
    });

    if (D.extra) {
      E.text(ctx, {
        t: D.extra, x: right, y: Math.round(headH * 0.78), vAlign: 'top', size: 38, w: 800,
        f: 'Cairo', color: A, align: 'right'
      });
    }

    var cardH = 210, cardY = H - S.stripH - 44 - cardH;
    var items = lines(D.sub).slice(0, 3);
    var listTop = Math.round(headH + H * 0.055);
    var gap = items.length ? Math.min(280, (cardY - listTop) / items.length) : 0;

    items.forEach(function (it, i) {
      var ry = listTop + i * gap;
      ctx.fillStyle = E.rgba(inkC, 0.14);
      ctx.fillRect(m, ry, W - 2 * m, 1.6);
      var cxx = right - 30, cyy = ry + gap / 2;
      ctx.fillStyle = P.P; ctx.beginPath(); ctx.arc(cxx, cyy, 30, 0, Math.PI * 2); ctx.fill();
      E.text(ctx, {
        t: E.numeric(String(i + 1), D.digits), x: cxx, y: cyy, vAlign: 'middle', size: 26,
        w: 800, f: 'Cairo', color: onP, align: 'center'
      });
      E.para(ctx, {
        t: it, x: right - 84, y: cyy, maxW: W - 2 * m - 100, size: 34, min: 24, maxLines: 1,
        lh: 1.4, w: 700, f: 'Cairo', color: inkC, align: 'right', vAlign: 'middle'
      });
    });

    E.rrPath(ctx, m, cardY, W - 2 * m, cardH, 30);
    ctx.fillStyle = P.P; ctx.fill();

    var tx = W - m - 42, ccy = cardY + cardH / 2;
    E.text(ctx, {
      t: 'اطلب دلوقتي', x: tx, y: ccy - 78, vAlign: 'top', size: 26, w: 700, f: 'Cairo',
      color: E.rgba(onP, 0.72), align: 'right'
    });
    if (D.phone) {
      E.text(ctx, {
        t: E.numeric(D.phone, D.digits), x: tx, y: ccy - 38, vAlign: 'top', size: 64, w: 900,
        f: 'Cairo', color: onP, align: 'right'
      });
    }
    if (D.address) {
      E.text(ctx, {
        t: D.address, x: tx, y: ccy + 52, vAlign: 'top', size: 25, w: 500, f: 'Cairo',
        color: E.rgba(onP, 0.62), align: 'right'
      });
    }

    E.strip(ctx, S, D, { bg: E.mix(P.paper, inkC, 0.06), color: E.rgba(inkC, 0.45) });
  }

  /* ================= 6. وظائف ومطلوب ================= */
  function drawJobs(ctx, S, D) {
    var W = S.W, H = S.H, m = S.m;
    var P = E.palette(D);
    var inkC = P.ink, A = P.accentOnPaper, onP = P.onP;
    var right = W - m;
    var headH = Math.round(H * (S.story ? 0.40 : 0.415));
    var bodyBot = H - S.stripH;

    ctx.fillStyle = P.paper; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = P.P; ctx.fillRect(0, 0, W, headH);
    ctx.save();
    ctx.beginPath(); ctx.rect(0, 0, W, headH); ctx.clip();
    ctx.fillStyle = E.rgba(A, 0.14);
    ctx.beginPath(); ctx.arc(-40, headH, 300, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    E.text(ctx, {
      t: D.shop || '', x: right, y: Math.round(H * 0.055), vAlign: 'top', size: 30,
      w: 800, f: 'Cairo', color: onP, align: 'right'
    });

    E.setFont(ctx, { f: 'Cairo', w: 800, s: 24 });
    var kick = 'وظائف متاحة';
    var kw = E.mw(ctx, kick) + 56;
    E.rrPath(ctx, m, Math.round(H * 0.055), kw, 50, 25);
    ctx.fillStyle = A; ctx.fill();
    E.text(ctx, {
      t: kick, x: m + kw / 2, y: Math.round(H * 0.055) + 25, vAlign: 'middle', size: 24,
      w: 800, f: 'Cairo', color: P.onA, align: 'center'
    });

    E.text(ctx, {
      t: 'مطلوب', x: right, y: Math.round(headH * 0.33), vAlign: 'top', size: 190, w: 900,
      f: 'Cairo', color: onP, align: 'right'
    });

    if (D.headline) {
      E.para(ctx, {
        t: D.headline, x: right, y: Math.round(headH * 0.775), maxW: W - 2 * m, size: 46,
        min: 30, maxLines: 1, lh: 1.4, w: 700, f: 'Cairo', color: A, align: 'right', vAlign: 'top'
      });
    }

    var ctaY = bodyBot - 200;
    var items = lines(D.sub).slice(0, 4);
    var listTop = headH + 44;
    var rowH = items.length ? Math.min(280, Math.max(86, (ctaY - 44 - listTop) / items.length)) : 0;

    items.forEach(function (it, i) {
      var ry = listTop + i * rowH;
      ctx.fillStyle = E.rgba(inkC, 0.14);
      ctx.fillRect(m, ry, W - 2 * m, 1.6);
      E.text(ctx, {
        t: E.numeric(('0' + (i + 1)).slice(-2), D.digits), x: right, y: ry + rowH / 2,
        vAlign: 'middle', size: 24, w: 800, f: 'Cairo', color: A, align: 'right'
      });
      E.para(ctx, {
        t: it, x: right - 68, y: ry + rowH / 2, maxW: W - 2 * m - 80, size: 35, min: 24,
        maxLines: 1, lh: 1.4, w: 700, f: 'Cairo', color: inkC, align: 'right', vAlign: 'middle'
      });
    });

    ctx.fillStyle = E.rgba(inkC, 0.14);
    ctx.fillRect(m, ctaY, W - 2 * m, 1.6);

    E.text(ctx, {
      t: 'ابعت السي في على واتساب', x: right, y: ctaY + 30, vAlign: 'top', size: 27,
      w: 600, f: 'Cairo', color: E.rgba(inkC, 0.58), align: 'right'
    });
    if (D.phone) {
      E.text(ctx, {
        t: E.numeric(D.phone, D.digits), x: right, y: ctaY + 68, vAlign: 'top', size: 60,
        w: 900, f: 'Cairo', color: P.P, align: 'right'
      });
    }
    if (D.extra) {
      E.text(ctx, {
        t: D.extra, x: right, y: ctaY + 148, vAlign: 'top', size: 25, w: 500, f: 'Cairo',
        color: E.rgba(inkC, 0.52), align: 'right'
      });
    }

    E.strip(ctx, S, D, { bg: E.mix(P.paper, inkC, 0.06), color: E.rgba(inkC, 0.45) });
  }

  /* ================= القائمة ================= */
  var LIST = [
    {
      id: 'offer', name: 'عرض وخصم', hint: 'رقم كبير يشد العين',
      fields: {
        extra: { label: 'نسبة الخصم (رقم)', ph: '50' },
        headline: { label: 'العرض في سطر', ph: 'على كل المنتجات' },
        sub: { label: 'سطر صغير تحته', ph: 'لفترة محدودة' }
      },
      draw: drawOffer
    },
    {
      id: 'occasion', name: 'عيد ومناسبة', hint: 'خط عربي مزخرف',
      fields: {
        extra: { label: 'المناسبة', ph: 'عيد الفطر' },
        headline: { label: 'التهنئة', ph: 'كل عام وأنتم بخير' },
        sub: { label: 'سطر تحت التهنئة', ph: 'خصم 20% على علب الحلويات' }
      },
      draw: drawOccasion
    },
    {
      id: 'baby', name: 'مولود جديد', hint: 'هادي وفاتح',
      fields: {
        extra: { label: 'اسم البيبي', ph: 'يوسف' },
        headline: { label: 'الخبر', ph: 'مبروك المولود الجديد' },
        sub: { label: 'دعوة صغيرة', ph: 'ربنا يجعله من الصالحين' }
      },
      draw: drawBaby
    },
    {
      id: 'opening', name: 'افتتاح', hint: 'فخم وكبير',
      fields: {
        extra: { label: 'تاريخ الافتتاح', ph: 'الجمعة 12 ديسمبر' },
        headline: { label: 'سطر عن الافتتاح', ph: 'فرعنا الجديد في سيدي جابر' },
        sub: { label: 'سطر صغير (اختياري)', ph: '' }
      },
      draw: drawOpening
    },
    {
      id: 'delivery', name: 'توصيل وأوردرات', hint: 'المميزات والتليفون',
      fields: {
        extra: { label: 'وقت التوصيل', ph: 'من 10 ص لـ 12 بالليل' },
        headline: { label: 'العنوان الكبير', ph: 'توصيل لحد باب البيت' },
        sub: { label: 'المميزات — كل ميزة في سطر', ph: 'بنجهز طلبك في 20 دقيقة\nتوصيل لكل مناطق الإسكندرية\nالدفع كاش أو محفظة', multi: true }
      },
      draw: drawDelivery
    },
    {
      id: 'jobs', name: 'وظائف ومطلوب', hint: 'واضح ومنظم',
      fields: {
        extra: { label: 'مكان العمل / التفاصيل', ph: 'سيدي بشر — دوام كامل' },
        headline: { label: 'الوظيفة', ph: 'كاشير ومندوب توصيل' },
        sub: { label: 'المطلوب — كل بند في سطر', ph: 'كاشير خبرة سنة على الأقل\nمندوب توصيل برخصة\nعامل مخبز', multi: true }
      },
      draw: drawJobs
    }
  ];

  var SIZES = {
    post: { w: 1080, h: 1350, label: 'بوست فيسبوك', dim: '1080×1350' },
    story: { w: 1080, h: 1920, label: 'ستوري', dim: '1080×1920' }
  };

  function render(canvas, data) {
    var sz = SIZES[data.size] || SIZES.post;
    if (canvas.width !== sz.w || canvas.height !== sz.h) { canvas.width = sz.w; canvas.height = sz.h; }
    var ctx = canvas.getContext('2d');
    ctx.save();
    ctx.clearRect(0, 0, sz.w, sz.h);
    ctx.textBaseline = 'alphabetic';
    ctx.direction = 'rtl';
    var S = surface(sz.w, sz.h, data.strip);
    var tpl = LIST.filter(function (t) { return t.id === data.template; })[0] || LIST[0];
    tpl.draw(ctx, S, data);
    ctx.restore();
    return canvas;
  }

  return { LIST: LIST, SIZES: SIZES, render: render, surface: surface };
})();
