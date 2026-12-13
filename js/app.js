/* ===== بوستر شوب — التطبيق ===== */
(function () {
  'use strict';
  var E = window.Eng, TPL = window.TPL;
  var KEY = 'poster-shop-v1';
  var $ = function (id) { return document.getElementById(id); };

  var state = {
    template: 'offer', size: 'post', shop: '', phone: '', address: '',
    headline: '', extra: '', sub: '',
    c1: '#0F3D2E', c2: '#E0B347', digits: 'latin', strip: true,
    stripText: 'اتعمل بـ Qamar Art Work', logo: null
  };
  var logoImg = null;

  var PALETTES = [
    ['#0F3D2E', '#E0B347'], ['#8C2F26', '#E8A33D'], ['#123C63', '#E0A33A'],
    ['#171614', '#D9542B'], ['#0B2A4A', '#C9A227'], ['#5B2A6E', '#E9A6C0'],
    ['#1F5C4A', '#F2E4C9'], ['#C1121F', '#F4E9D8']
  ];

  var canvas = $('poster');
  var off = document.createElement('canvas');
  var pending = null;

  /* ---------- رسم ---------- */
  function data() {
    return {
      template: state.template, size: state.size, shop: state.shop, phone: state.phone,
      address: state.address, headline: state.headline, extra: state.extra, sub: state.sub,
      c1: state.c1, c2: state.c2, digits: state.digits, strip: state.strip,
      stripText: state.stripText, logo: logoImg
    };
  }
  function draw() {
    pending = null;
    TPL.render(canvas, data());
  }
  function drawSoon(ms) {
    if (pending) clearTimeout(pending);
    pending = setTimeout(draw, ms == null ? 70 : ms);
  }

  /* ---------- حفظ ---------- */
  function save() {
    var o = {};
    Object.keys(state).forEach(function (k) { if (k !== 'logo') o[k] = state[k]; });
    try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) { }
  }
  function load() {
    try {
      var o = JSON.parse(localStorage.getItem(KEY) || '{}');
      Object.keys(o).forEach(function (k) { if (k in state) state[k] = o[k]; });
    } catch (e) { }
  }

  /* ---------- القوالب ---------- */
  function buildTpls() {
    var box = $('tpls');
    box.innerHTML = '';
    TPL.LIST.forEach(function (t) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'tpl' + (t.id === state.template ? ' on' : '');
      b.setAttribute('data-id', t.id);
      var cv = document.createElement('canvas');
      b.appendChild(cv);
      var sp = document.createElement('span');
      sp.textContent = t.name;
      b.appendChild(sp);
      b.addEventListener('click', function () {
        state.template = t.id;
        Array.prototype.forEach.call(box.children, function (c) { c.classList.remove('on'); });
        b.classList.add('on');
        buildFields();
        draw(); save();
      });
      box.appendChild(b);
      /* الصورة المصغرة ببيانات المثال عشان تبين شخصية القالب */
      var sample = window.SAMPLES[t.id];
      TPL.render(off, {
        template: t.id, size: 'post', shop: sample.shop, extra: sample.extra,
        headline: sample.headline, sub: sample.sub, phone: sample.phone,
        address: sample.address, c1: sample.c1, c2: sample.c2, digits: 'latin',
        strip: false, stripText: '', logo: null
      });
      var w = 84, h = Math.round(84 * 1350 / 1080);
      cv.width = w * 2; cv.height = h * 2;
      cv.style.height = h + 'px';
      var c = cv.getContext('2d');
      c.drawImage(off, 0, 0, w * 2, h * 2);
    });
  }

  /* ---------- الحقول ---------- */
  function buildFields() {
    var tpl = TPL.LIST.filter(function (t) { return t.id === state.template; })[0];
    $('tplName').textContent = 'كلام البوست — ' + tpl.name;
    var box = $('tplFields');
    box.innerHTML = '';
    ['extra', 'headline', 'sub'].forEach(function (key) {
      var f = tpl.fields[key];
      if (!f) return;
      var lab = document.createElement('label');
      lab.className = 'field';
      var sp = document.createElement('span');
      sp.textContent = f.label;
      lab.appendChild(sp);
      var inp;
      if (f.multi) {
        inp = document.createElement('textarea');
        inp.rows = 3;
      } else {
        inp = document.createElement('input');
        inp.type = 'text';
        inp.maxLength = 70;
      }
      inp.placeholder = f.ph || '';
      inp.value = state[key] || '';
      inp.addEventListener('input', function () {
        state[key] = inp.value;
        drawSoon(60); save();
      });
      lab.appendChild(inp);
      box.appendChild(lab);
    });
  }

  /* ---------- الألوان ---------- */
  function buildPalettes() {
    var box = $('palettes');
    PALETTES.forEach(function (p) {
      var b = document.createElement('button');
      b.type = 'button';
      b.title = p[0] + ' / ' + p[1];
      b.innerHTML = '<i style="background:' + p[0] + '"></i><i style="background:' + p[1] + '"></i>';
      b.addEventListener('click', function () {
        state.c1 = p[0]; state.c2 = p[1];
        $('f-c1').value = p[0]; $('f-c2').value = p[1];
        draw(); save();
      });
      box.appendChild(b);
    });
  }

  /* ---------- اللوجو ---------- */
  function readLogo(file) {
    if (!file) return;
    var r = new FileReader();
    r.onload = function () {
      var img = new Image();
      img.onload = function () {
        logoImg = img;
        $('logoLabel').textContent = 'اللوجو اتحمّل ✓';
        draw(); save();
      };
      img.src = r.result;
    };
    r.readAsDataURL(file);
  }

  /* ---------- تصدير ---------- */
  function toast(msg) {
    var t = $('toast');
    t.textContent = msg; t.classList.add('on');
    clearTimeout(t._h);
    t._h = setTimeout(function () { t.classList.remove('on'); }, 2600);
  }
  function fname() {
    return 'poster-' + state.template + '-' + canvas.width + 'x' + canvas.height + '.png';
  }
  function isIOS() {
    return /iPad|iPhone|iPod/.test(navigator.userAgent) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  }

  function savePNG() {
    draw();
    canvas.toBlob(function (blob) {
      if (!blob) { toast('مش عارف أحفظ الصورة، جرّب تاني'); return; }
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url; a.download = fname();
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(function () { URL.revokeObjectURL(url); }, 8000);
      toast('الصورة نزلت — ' + canvas.width + '×' + canvas.height);
    }, 'image/png');
  }

  function sharePNG() {
    draw();
    canvas.toBlob(function (blob) {
      if (!blob) { toast('جرّب «نزّل الصورة»'); return; }
      var file = new File([blob], fname(), { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        navigator.share({ files: [file], title: 'بوست المحل' }).catch(function () { });
      } else if (isIOS()) {
        var url = URL.createObjectURL(blob);
        window.open(url, '_blank');
        $('iosHint').hidden = false;
      } else {
        savePNG();
      }
    }, 'image/png');
  }

  /* ---------- ربط ---------- */
  function bind() {
    $('f-shop').addEventListener('input', function () { state.shop = this.value; drawSoon(60); save(); });
    $('f-phone').addEventListener('input', function () { state.phone = this.value; drawSoon(60); save(); });
    $('f-address').addEventListener('input', function () { state.address = this.value; drawSoon(60); save(); });
    $('f-stripText').addEventListener('input', function () { state.stripText = this.value; drawSoon(60); save(); });
    $('f-c1').addEventListener('input', function () { state.c1 = this.value; draw(); save(); });
    $('f-c2').addEventListener('input', function () { state.c2 = this.value; draw(); save(); });
    $('f-logo').addEventListener('change', function () { readLogo(this.files[0]); });
    $('f-strip').addEventListener('change', function () {
      state.strip = this.checked;
      $('stripTextBox').style.display = this.checked ? '' : 'none';
      draw(); save();
    });
    $('btnNoLogo').addEventListener('click', function () {
      logoImg = null; $('f-logo').value = '';
      $('logoLabel').textContent = 'ارفع لوجو المحل';
      draw(); save();
    });
    $('sizes').addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      state.size = b.getAttribute('data-size');
      Array.prototype.forEach.call(this.children, function (c) { c.classList.remove('on'); });
      b.classList.add('on');
      draw(); save();
    });
    $('digits').addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      state.digits = b.getAttribute('data-digits');
      Array.prototype.forEach.call(this.children, function (c) { c.classList.remove('on'); });
      b.classList.add('on');
      draw(); save();
    });
    $('btnSample').addEventListener('click', function () {
      var s = window.SAMPLES[state.template];
      state.shop = s.shop; state.phone = s.phone; state.address = s.address;
      state.headline = s.headline; state.extra = s.extra; state.sub = s.sub;
      state.c1 = s.c1; state.c2 = s.c2;
      syncForm(); buildFields(); draw(); save();
      toast('مثال جاهز — عدّل عليه براحتك');
    });
    $('btnSave').addEventListener('click', savePNG);
    $('btnShare').addEventListener('click', sharePNG);
    $('iosClose').addEventListener('click', function () { $('iosHint').hidden = true; });
  }

  function syncForm() {
    $('f-shop').value = state.shop || '';
    $('f-phone').value = state.phone || '';
    $('f-address').value = state.address || '';
    $('f-c1').value = state.c1;
    $('f-c2').value = state.c2;
    $('f-strip').checked = !!state.strip;
    $('f-stripText').value = state.stripText || '';
    $('stripTextBox').style.display = state.strip ? '' : 'none';
    Array.prototype.forEach.call($('sizes').children, function (c) {
      c.classList.toggle('on', c.getAttribute('data-size') === state.size);
    });
    Array.prototype.forEach.call($('digits').children, function (c) {
      c.classList.toggle('on', c.getAttribute('data-digits') === state.digits);
    });
  }

  /* ---------- تشغيل ---------- */
  var firstRun = !localStorage.getItem(KEY);
  load();
  if (firstRun) {
    var d = window.SAMPLES.offer;
    state.shop = d.shop; state.phone = d.phone; state.address = d.address;
    state.headline = d.headline; state.extra = d.extra; state.sub = d.sub;
    state.c1 = d.c1; state.c2 = d.c2;
  }
  syncForm();
  bind();
  buildPalettes();
  E.loadFonts().then(function () {
    buildTpls();
    buildFields();
    draw();
    document.body.classList.add('ready');
  });
})();
