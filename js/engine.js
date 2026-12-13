/* ============================================================
   بوستر شوب — محرك الرسم
   كل حاجة بتترسم على canvas عشان الـ PNG يطلع بالظبط زي اللي شايفه
   ============================================================ */
window.Eng = (function () {
  'use strict';
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };

  /* ---------------- ألوان ---------------- */
  function h2r(hex) {
    var h = String(hex || '#000').trim().replace('#', '');
    if (h.length === 3) h = h.split('').map(function (c) { return c + c; }).join('');
    if (!/^[0-9a-fA-F]{6}$/.test(h)) h = '000000';
    return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
  }
  function r2h(r, g, b) {
    var t = function (v) { return clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0'); };
    return '#' + t(r) + t(g) + t(b);
  }
  function rgb2hsl(r, g, b) {
    r /= 255; g /= 255; b /= 255;
    var max = Math.max(r, g, b), min = Math.min(r, g, b);
    var h = 0, s = 0, l = (max + min) / 2;
    if (max !== min) {
      var d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
      else if (max === g) h = (b - r) / d + 2;
      else h = (r - g) / d + 4;
      h *= 60;
    }
    return [h, s, l];
  }
  function hsl2rgb(h, s, l) {
    h = ((h % 360) + 360) % 360;
    var c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs((h / 60) % 2 - 1)), m = l - c / 2;
    var r = 0, g = 0, b = 0;
    if (h < 60) { r = c; g = x; }
    else if (h < 120) { r = x; g = c; }
    else if (h < 180) { g = c; b = x; }
    else if (h < 240) { g = x; b = c; }
    else if (h < 300) { r = x; b = c; }
    else { r = c; b = x; }
    return [(r + m) * 255, (g + m) * 255, (b + m) * 255];
  }
  function hsl(hex) { var c = h2r(hex); return rgb2hsl(c[0], c[1], c[2]); }
  function fromHsl(h, s, l) { var c = hsl2rgb(h, clamp(s, 0, 1), clamp(l, 0, 1)); return r2h(c[0], c[1], c[2]); }
  function lum(hex) {
    var c = h2r(hex).map(function (v) { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  }
  function contrast(a, b) {
    var l1 = lum(a), l2 = lum(b);
    return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
  }
  function mix(a, b, t) {
    var A = h2r(a), B = h2r(b);
    return r2h(A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t);
  }
  function setL(hex, l) { var c = hsl(hex); return fromHsl(c[0], c[1], l); }
  function setS(hex, s) { var c = hsl(hex); return fromHsl(c[0], s, c[2]); }
  function lighten(hex, amt) { var c = hsl(hex); return fromHsl(c[0], c[1], c[2] + amt); }
  function darken(hex, amt) { return lighten(hex, -amt); }
  function rgba(hex, a) { var c = h2r(hex); return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + a + ')'; }
  function on(bg) { return contrast(bg, '#ffffff') >= contrast(bg, '#141414') ? '#ffffff' : '#141414'; }
  function isDark(hex) { return lum(hex) < 0.38; }
  /* يقرّب اللون من التباين المطلوب من غير ما يغيّر الهوية */
  function ensure(fg, bg, min) {
    min = min || 4.5;
    var c = fg, dark = lum(bg) > 0.42, i;
    for (i = 0; i < 26 && contrast(c, bg) < min; i++) c = dark ? darken(c, 0.055) : lighten(c, 0.055);
    return c;
  }
  /* ورقة فاتحة مشدودة لدرجة لون المحل */
  function paper(base) { var c = hsl(base); return fromHsl(c[0], Math.min(c[1], 0.09), 0.972); }
  /* حبر غامق مشدود لنفس الدرجة */
  function ink(base) { var c = hsl(base); return fromHsl(c[0], Math.min(c[1], 0.24), 0.085); }

  /* ---------------- نصوص ---------------- */
  function setFont(ctx, o) {
    var size = o.s || o.size;
    ctx.font = (o.w || 400) + ' ' + size + 'px "' + o.f + '", "Cairo", sans-serif';
  }
  function mw(ctx, t) { return ctx.measureText(t).width; }

  /* أرقام + رمز (٪، ج.م، جنيه...) لازم يفضلوا وحدة واحدة جوه النص العربي.
     بنحط علامة LRM حواليهم عشان ترتيب البيدي ما يقلبهمش. */
  var NUMUNIT = /([\d\u0660-\u0669][\d\u0660-\u0669.,:\/\-]*(?:\s?(?:%|\u066A|ج\.م\.?|جم|جنيه|ريال|د\.ك|EGP))?)/g;
  function bidi(t) {
    return String(t == null ? '' : t).replace(NUMUNIT, '\u200E$1\u200E');
  }

  function wrap(ctx, text, maxW) {
    var words = String(text || '').replace(/\s+/g, ' ').trim().split(' ').filter(Boolean);
    if (!words.length) return [];
    var lines = [], cur = words[0], i, t;
    for (i = 1; i < words.length; i++) {
      t = cur + ' ' + words[i];
      if (mw(ctx, t) <= maxW) cur = t; else { lines.push(cur); cur = words[i]; }
    }
    lines.push(cur);
    return lines;
  }

  function fit(ctx, text, o) {
    var size = o.size, min = o.min || Math.round(o.size * 0.55), ls = null, s;
    var res = null;
    for (s = size; s >= min; s -= 2) {
      setFont(ctx, { f: o.f, w: o.w, s: s });
      ls = wrap(ctx, text, o.maxW);
      if (ls.length <= o.maxLines) { res = { size: s, lines: ls }; break; }
    }
    if (!res) {
      setFont(ctx, { f: o.f, w: o.w, s: min });
      ls = wrap(ctx, text, o.maxW);
      if (ls.length > o.maxLines) ls = ls.slice(0, o.maxLines);
      res = { size: min, lines: ls };
    }
    /* توازن السطور: نضيّق العرض لأقل عرض بيدي نفس عدد السطور */
    if (o.balance && res.lines.length > 1) {
      var keep = res.lines;
      for (var w2 = o.maxW - 6; w2 > o.maxW * 0.42; w2 -= 6) {
        var t2 = wrap(ctx, text, w2);
        if (t2.length > res.lines.length) break;
        keep = t2;
      }
      res.lines = keep;
    }
    return res;
  }

  /* ارتفاع الحبر الحقيقي (مش صندوق الخط) عشان التوسيط يطلع مظبوط */
  function blockMetrics(ctx, lines, lh) {
    var a = ctx.measureText(lines[0]).actualBoundingBoxAscent || 0;
    var d = ctx.measureText(lines[lines.length - 1]).actualBoundingBoxDescent || 0;
    return { inkH: (lines.length - 1) * lh + a + d, asc: a, desc: d };
  }

  /* سطر واحد — vAlign بيتعامل مع الحبر مش الصندوق */
  function text(ctx, o) {
    setFont(ctx, o);
    ctx.fillStyle = o.color || '#000';
    ctx.textAlign = o.align || 'right';
    ctx.direction = 'rtl';
    var tt = bidi(o.t);
    var m = ctx.measureText(tt), a = m.actualBoundingBoxAscent || 0, d = m.actualBoundingBoxDescent || 0;
    var base;
    if (o.vAlign === 'middle') base = o.y + (a - d) / 2;
    else if (o.vAlign === 'bottom') base = o.y - d;
    else if (o.vAlign === 'top') base = o.y + a;
    else base = o.y;
    if (o.alpha != null) { ctx.save(); ctx.globalAlpha = o.alpha; }
    ctx.fillText(tt, o.x, base);
    if (o.alpha != null) ctx.restore();
    return { w: m.width, a: a, d: d, base: base, size: o.s };
  }

  /* فقرة متعددة السطور مع تصغير تلقائي */
  function para(ctx, o) {
    var r = fit(ctx, bidi(o.t), {
      maxW: o.maxW, maxLines: o.maxLines || 3, size: o.size,
      min: o.min, w: o.w, f: o.f, balance: o.balance
    });
    if (!r.lines.length) return { size: r.size, lines: [], h: 0 };
    setFont(ctx, { f: o.f, w: o.w, s: r.size });
    ctx.fillStyle = o.color;
    ctx.textAlign = o.align || 'right';
    ctx.direction = 'rtl';
    var lh = Math.round(r.size * (o.lh || 1.5));
    var bm = blockMetrics(ctx, r.lines, lh);
    var base;
    if (o.vAlign === 'middle') base = o.y - bm.inkH / 2 + bm.asc;
    else if (o.vAlign === 'bottom') base = o.y - bm.inkH + bm.asc;
    else base = o.y + bm.asc;
    if (o.alpha != null) { ctx.save(); ctx.globalAlpha = o.alpha; }
    if (o.wordGap) {
      var gap = Math.round(r.size * o.wordGap);
      for (var k = 0; k < r.lines.length; k++) {
        drawWordsLine(ctx, r.lines[k], o.x, base + k * lh, gap, o.align || 'right');
      }
    } else {
      for (var i = 0; i < r.lines.length; i++) ctx.fillText(r.lines[i], o.x, base + i * lh);
    }
    if (o.alpha != null) ctx.restore();
    return { size: r.size, lines: r.lines, h: bm.inkH, lh: lh, top: base - bm.asc };
  }

  /* رقم كبير + وحدة (% أو ج.م) متسطّبة بصريًا على نفس السطر */
  function numUnit(ctx, o) {
    ctx.save();
    ctx.textAlign = 'left'; ctx.direction = 'rtl';
    setFont(ctx, { f: o.f, w: o.w, s: o.size });
    var nm = ctx.measureText(o.num);
    var nR = nm.actualBoundingBoxRight || 0, nL = nm.actualBoundingBoxLeft || 0;
    var nW = nR + nL;
    var asc = nm.actualBoundingBoxAscent || 0, desc = nm.actualBoundingBoxDescent || 0;
    var base = o.cy + (asc - desc) / 2;
    var gap = o.gap == null ? 0 : o.gap;
    var uR = 0, uW = 0;
    if (o.unit) {
      setFont(ctx, { f: o.f, w: o.w, s: o.unitSize });
      var um = ctx.measureText(o.unit);
      uR = um.actualBoundingBoxRight || 0;
      uW = uR + (um.actualBoundingBoxLeft || 0);
    }
    var xR = o.x;
    if (o.center) xR = o.x + (nW + (o.unit ? gap + uW : 0)) / 2;
    setFont(ctx, { f: o.f, w: o.w, s: o.size });
    ctx.fillStyle = o.color;
    ctx.fillText(o.num, xR - nR, base);
    var out = { w: nW, base: base };
    if (o.unit) {
      setFont(ctx, { f: o.f, w: o.w, s: o.unitSize });
      ctx.fillStyle = o.unitColor || o.color;
      ctx.fillText(o.unit, xR - nW - gap - uR, base);
      out.w = nW + gap + uW;
    }
    ctx.restore();
    return out;
  }

  /* توزيع الكلمات بإيدينا — خطوط العرض العربي (زي الرقعة) بتحط مسافة كلمة واسعة
     أوي على المقاسات الكبيرة، فبنثبت الإيقاع بنفسنا */
  function drawWordsLine(ctx, line, x, base, gap, align) {
    var ws = line.split(' ').filter(Boolean), i, w = [], tot = 0;
    if (!ws.length) return;
    for (i = 0; i < ws.length; i++) { w.push(ctx.measureText(ws[i]).width); tot += w[i]; }
    tot += gap * (ws.length - 1);
    var cursor = align === 'center' ? x + tot / 2 : (align === 'left' ? x + tot : x);
    ctx.textAlign = 'right';
    for (i = 0; i < ws.length; i++) {
      ctx.fillText(ws[i], cursor, base);
      cursor -= (w[i] + gap);
    }
  }

  /* ---------------- أشكال ---------------- */
  function rrPath(ctx, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }
  function archPath(ctx, x, y, w, h, r) {
    r = Math.min(r, w / 2);
    ctx.beginPath();
    ctx.moveTo(x, y + h);
    ctx.lineTo(x, y + r);
    ctx.arcTo(x, y, x + r, y, r);
    ctx.lineTo(x + w - r, y);
    ctx.arcTo(x + w, y, x + w, y + r, r);
    ctx.lineTo(x + w, y + h);
    ctx.closePath();
  }
  function star8(ctx, cx, cy, R, r) {
    ctx.beginPath();
    for (var i = 0; i < 16; i++) {
      var ang = Math.PI * 2 * i / 16 - Math.PI / 2;
      var rad = (i % 2 === 0) ? R : R * r;
      var px = cx + Math.cos(ang) * rad, py = cy + Math.sin(ang) * rad;
      if (i) ctx.lineTo(px, py); else ctx.moveTo(px, py);
    }
    ctx.closePath();
  }
  function sparkle(ctx, cx, cy, R, r) {
    ctx.beginPath();
    for (var i = 0; i < 8; i++) {
      var ang = Math.PI * 2 * i / 8 - Math.PI / 2;
      var rad = (i % 2 === 0) ? R : R * r;
      var px = cx + Math.cos(ang) * rad, py = cy + Math.sin(ang) * rad;
      if (i) ctx.lineTo(px, py); else ctx.moveTo(px, py);
    }
    ctx.closePath();
  }
  function dot(ctx, cx, cy, r, color) { ctx.fillStyle = color; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill(); }

  /* خلفية نجوم/زخرفة إسلامية خفيفة */
  function starLattice(ctx, W, H, color, alpha, step) {
    step = step || 150;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = color; ctx.lineWidth = 1.6; ctx.fillStyle = color;
    for (var y = -step / 2; y < H + step; y += step) {
      for (var x = -step / 2; x < W + step; x += step) {
        var ox = (Math.round(y / step) % 2) ? step / 2 : 0;
        star8(ctx, x + ox, y, step * 0.30, 0.42); ctx.stroke();
        ctx.beginPath(); ctx.arc(x + ox + step / 2, y, 3, 0, Math.PI * 2); ctx.fill();
      }
    }
    ctx.restore();
  }

  /* شريط (رِبن) بأطراف مقصوصة — جهاز إعلاني مصري كلاسيكي */
  function ribbon(ctx, x, y, w, h, color, notch) {
    notch = notch == null ? h * 0.34 : notch;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + w, y);
    ctx.lineTo(x + w - notch, y + h / 2);
    ctx.lineTo(x + w, y + h);
    ctx.lineTo(x, y + h);
    ctx.lineTo(x + notch, y + h / 2);
    ctx.closePath();
    ctx.fillStyle = color; ctx.fill();
  }
  /* نجمة أشعة خلف الرقم */
  function burst(ctx, cx, cy, R, points, color, alpha, ratio) {
    points = points || 16; ratio = ratio || 0.74;
    ctx.save();
    ctx.globalAlpha = alpha == null ? 1 : alpha;
    ctx.fillStyle = color;
    ctx.beginPath();
    for (var i = 0; i < points * 2; i++) {
      var a = Math.PI * 2 * i / (points * 2) - Math.PI / 2;
      var rad = (i % 2 === 0) ? R : R * ratio;
      var px = cx + Math.cos(a) * rad, py = cy + Math.sin(a) * rad;
      if (i) ctx.lineTo(px, py); else ctx.moveTo(px, py);
    }
    ctx.closePath(); ctx.fill();
    ctx.restore();
  }

  /* ---------------- هوية المحل ---------------- */
  function firstLetter(name) {
    var s = String(name || '').replace(/[\s\u200f\u200e]+/g, ' ').trim();
    if (!s) return '؟';
    var w = s.split(' ')[0];
    if (/^ال./.test(w) && w.length > 3) w = w.slice(2);
    return w.charAt(0);
  }

  function logoBox(ctx, D, o) {
    /* بيرجع عرض العنصر اللي اترسم */
    var s = o.size, x = o.x, y = o.y, align = o.align || 'right';
    if (D.logo) {
      var img = D.logo;
      var ratio = img.width / img.height;
      var w = s, h = s;
      if (ratio > 1) h = s / ratio; else w = s * ratio;
      var lx = align === 'right' ? x - s + (s - w) / 2 : (align === 'left' ? x + (s - w) / 2 : x - w / 2);
      var ly = y + (s - h) / 2;
      ctx.drawImage(img, lx, ly, w, h);
      return s;
    }
    /* مونوجرام بديل */
    var ch = firstLetter(D.shop);
    var r = s * 0.26;
    var bx = align === 'right' ? x - s : (align === 'left' ? x : x - s / 2);
    ctx.save();
    rrPath(ctx, bx, y, s, s, r);
    ctx.fillStyle = o.monoFill || o.color;
    ctx.fill();
    if (o.monoStroke) { ctx.strokeStyle = o.monoStroke; ctx.lineWidth = 1.6; ctx.stroke(); }
    ctx.fillStyle = o.monoInk || o.color2 || '#fff';
    ctx.textAlign = 'center'; ctx.direction = 'rtl';
    setFont(ctx, { f: 'Lalezar', w: 400, s: s * 0.62 });
    var m = ctx.measureText(ch);
    var a = m.actualBoundingBoxAscent || 0, d = m.actualBoundingBoxDescent || 0;
    ctx.fillText(ch, bx + s / 2, y + s / 2 + (a - d) / 2 - s * 0.02);
    ctx.restore();
    return s;
  }

  /* لوكاب: لوجو + اسم المحل جنبه */
  function identity(ctx, D, o) {
    var size = o.size || 84, gap = o.gap || 26, align = o.align || 'right';
    var nameSize = o.nameSize || Math.round(size * 0.46);
    setFont(ctx, { f: 'Cairo', w: 800, s: nameSize });
    var nm = mw(ctx, D.shop || '');
    var total = size + gap + nm;
    var L = align === 'right' ? o.x - total : (align === 'left' ? o.x : o.x - total / 2);
    logoBox(ctx, D, {
      x: L, y: o.y, size: size, align: 'left', color: o.color, color2: o.color2,
      monoFill: o.monoFill, monoInk: o.monoInk
    });
    text(ctx, {
      t: D.shop || '', x: L + size + gap + nm / 2, y: o.y + size / 2, vAlign: 'middle',
      size: nameSize, w: 800, f: 'Cairo', color: o.color, align: 'center'
    });
    return { h: size, w: total, left: L };
  }

  /* شريط "اتعمل بـ" */
  function strip(ctx, S, D, o) {
    if (!D.strip) return;
    var h = S.stripH, y = S.H - h;
    ctx.save();
    ctx.fillStyle = o.bg;
    ctx.fillRect(0, y, S.W, h);
    var label = (D.stripText || '').trim() || 'اتعمل بـ Qamar Art Work';
    var size = 21;
    setFont(ctx, { f: 'Cairo', w: 500, s: size });
    ctx.fillStyle = o.color;
    ctx.textAlign = 'center'; ctx.direction = 'rtl';
    var m = ctx.measureText(label);
    ctx.fillText(label, S.W / 2, y + h / 2 + ((m.actualBoundingBoxAscent || 0) - (m.actualBoundingBoxDescent || 0)) / 2);
    ctx.restore();
  }

  /* أرقام عربية-هندية */
  function numeric(str, mode) {
    var s = String(str == null ? '' : str);
    if (mode !== 'ar') return s;
    var map = { '0': '٠', '1': '١', '2': '٢', '3': '٣', '4': '٤', '5': '٥', '6': '٦', '7': '٧', '8': '٨', '9': '٩', '%': '٪' };
    return s.replace(/[0-9%]/g, function (c) { return map[c]; });
  }

  /* لوحة الألوان المشتقة */
  function palette(D) {
    var P = D.c1 || '#123B2E', A = D.c2 || '#D8A22A';
    return {
      P: P, A: A,
      onP: on(P),
      onA: on(A),
      paper: paper(P),
      ink: ink(P),
      accentOnPaper: ensure(A, paper(P), 4.6),
      accentOnP: ensure(A, P, 3.2),
      A: A
    };
  }

  /* تحميل الخطوط قبل أول رسم — canvas مش بيحمّل الخط لوحده */
  function loadFonts() {
    if (!document.fonts || !document.fonts.load) return Promise.resolve();
    var jobs = [];
    [400, 500, 600, 700, 800, 900].forEach(function (w) {
      jobs.push(document.fonts.load(w + ' 40px Cairo', 'خصم على كل المنتجات 50%'));
    });
    jobs.push(document.fonts.load('400 40px Lalezar', 'محل'));
    jobs.push(document.fonts.load('700 40px "Reem Kufi"', 'افتتاح'));
    jobs.push(document.fonts.load('700 40px "Aref Ruqaa"', 'كل عام وأنتم بخير'));
    jobs.push(document.fonts.load('700 40px Amiri', 'مبروك المولود'));
    jobs.push(document.fonts.load('700 40px Tajawal', 'مطلوب'));
    jobs.push(document.fonts.load('800 40px Tajawal', 'مطلوب'));
    return Promise.all(jobs).catch(function () { });
  }

  return {
    clamp: clamp, h2r: h2r, r2h: r2h, hsl: hsl, fromHsl: fromHsl, lum: lum, contrast: contrast,
    mix: mix, setL: setL, setS: setS, lighten: lighten, darken: darken, rgba: rgba, on: on,
    isDark: isDark, ensure: ensure, paper: paper, ink: ink,
    setFont: setFont, mw: mw, wrap: wrap, fit: fit, text: text, para: para,
    rrPath: rrPath, archPath: archPath, star8: star8, sparkle: sparkle, dot: dot, starLattice: starLattice,
    identity: identity, logoBox: logoBox, strip: strip, numeric: numeric, palette: palette, firstLetter: firstLetter, loadFonts: loadFonts, numUnit: numUnit, ribbon: ribbon, burst: burst
  };
})();
