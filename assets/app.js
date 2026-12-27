/* ============ 1995 — shop demo logic ============ */
(function () {
  'use strict';

  var CONFIG = {
    // ← رقم مؤقت للديمو. يتغير لرقم البراند لما يتحدد (مفيش رقم شخصي هنا).
    brandWhatsApp: '201000000000',
    // ← لو حبيت الطلبات تتسجل في جوجل شيت: حط رابط Apps Script هنا.
    sheetEndpoint: '',
    currency: 'ج.م',
    maxQty: 9
  };

  var SCENTS = [
    { id: 'layl',  ar: 'ليل',  en: 'LAYL',  notes: 'عود · عنبر · مسك — للمناسبات والخروج بالليل', liquid: 0x8a4a16, img: 'assets/scent-layl.webp' },
    { id: 'nahar', ar: 'نهار', en: 'NAHAR', notes: 'برغموت · ليمون · مسك أبيض — للشغل والصبح', liquid: 0xd9c3a0, img: 'assets/scent-nahar.webp' },
    { id: 'ward',  ar: 'ورد',  en: 'WARD',  notes: 'ورد · فانيليا · مسك — ناعم وحلو وهدية حلوة', liquid: 0xb85c6a, img: 'assets/scent-ward.webp' }
  ];

  var GALLERY = [
    { src: 'assets/thumb.webp',   label: 'زجاجة 50 مل' },
    { src: 'assets/thumb30.webp', label: 'زجاجة 30 مل' },
    { src: 'assets/box.webp',     label: 'العلبة' },
    { src: 'assets/label.webp',   label: 'الليبل' },
    { src: 'assets/mockup.webp',  label: 'الزجاجتين' }
  ];

  var SIZES = [
    { ml: 50, ar: '50 مل', en: '50 ml', price: 449 },
    { ml: 30, ar: '30 مل', en: '30 ml', price: 299 }
  ];

  var state = {
    scent: SCENTS[0].id,
    ml: 50,
    qty: 1,
    cart: [],
    send: 'wa',
    order: null
  };

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---------- persistence ---------- */
  function load() {
    try {
      var raw = localStorage.getItem('1995-cart');
      if (raw) state.cart = JSON.parse(raw) || [];
    } catch (e) { state.cart = []; }
  }
  function save() {
    try { localStorage.setItem('1995-cart', JSON.stringify(state.cart)); } catch (e) {}
  }

  /* ---------- helpers ---------- */
  function scent(id) { for (var i = 0; i < SCENTS.length; i++) if (SCENTS[i].id === id) return SCENTS[i]; return SCENTS[0]; }
  function size(ml) { for (var i = 0; i < SIZES.length; i++) if (SIZES[i].ml === ml) return SIZES[i]; return SIZES[0]; }
  function money(n) { return n.toLocaleString('en-US') + ' ' + CONFIG.currency; }
  function count() { return state.cart.reduce(function (a, b) { return a + b.qty; }, 0); }
  function total() { return state.cart.reduce(function (a, b) { return a + b.qty * b.price; }, 0); }

  function toast(msg) {
    var t = $('#toast');
    $('i', t).textContent = msg;
    t.classList.add('on');
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { t.classList.remove('on'); }, 1900);
  }

  /* ---------- sound ---------- */
  var audio = { ctx: null, on: true };
  function spraySound() {
    if (!audio.on) return;
    try {
      if (!audio.ctx) audio.ctx = new (window.AudioContext || window.webkitAudioContext)();
      var ctx = audio.ctx;
      if (ctx.state === 'suspended') ctx.resume();
      var dur = 0.42, sr = ctx.sampleRate, len = Math.floor(sr * dur);
      var buf = ctx.createBuffer(1, len, sr), d = buf.getChannelData(0);
      for (var i = 0; i < len; i++) { var t = i / len; d[i] = (Math.random() * 2 - 1) * Math.pow(1 - t, 2.4); }
      var src = ctx.createBufferSource(); src.buffer = buf;
      var bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.Q = 0.8;
      bp.frequency.setValueAtTime(4600, ctx.currentTime);
      bp.frequency.exponentialRampToValueAtTime(850, ctx.currentTime + dur);
      var g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.13, ctx.currentTime + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
      src.connect(bp); bp.connect(g); g.connect(ctx.destination); src.start();
    } catch (e) {}
  }

  /* ---------- bottle ---------- */
  var bottle = null;
  function fireSpray() {
    if (bottle) bottle.spray();
    spraySound();
    if (navigator.vibrate) { try { navigator.vibrate(9); } catch (e) {} }
  }

  /* ---------- shop render ---------- */
  function renderShop() {
    var s = scent(state.scent), z = size(state.ml);

    $('#pNameAr').textContent = s.ar;
    $('#pNameEn').textContent = s.en;
    $('#pNotes').textContent = s.notes;
    $('#pPrice').textContent = z.price;

    var chips = $('#chips');
    chips.innerHTML = SCENTS.map(function (c) {
      return '<button class="chip" data-scent="' + c.id + '" aria-pressed="' + (c.id === state.scent) + '">' +
        '<b>' + c.ar + '</b><span>' + c.en + '</span></button>';
    }).join('');

    var sizes = $('#sizes');
    sizes.innerHTML = SIZES.map(function (z2) {
      return '<button class="size" data-ml="' + z2.ml + '" aria-pressed="' + (z2.ml === state.ml) + '">' +
        '<span class="pair"><b dir="ltr">' + z2.ar + '</b><span>' + z2.en + '</span></span>' +
        '<em>' + money(z2.price) + '</em></button>';
    }).join('');

    $('#qVal').textContent = state.qty;
    if (bottle) bottle.setLabel({ ar: s.ar, en: s.en, ml: state.ml });
    $('#qMinus').disabled = state.qty <= 1;
    $('#qPlus').disabled = state.qty >= CONFIG.maxQty;
    if (bottle) bottle.setLiquid(s.liquid);
  }

  function addToCart() {
    var key = state.scent + '-' + state.ml;
    var found = null;
    for (var i = 0; i < state.cart.length; i++) if (state.cart[i].key === key) found = state.cart[i];
    if (found) found.qty = Math.min(CONFIG.maxQty, found.qty + state.qty);
    else state.cart.push({ key: key, scent: state.scent, ml: state.ml, qty: state.qty, price: size(state.ml).price });
    save(); renderCart(); renderCartBar();
    toast('اتضاف للسلة · Added');
  }

  /* ---------- cart render ---------- */
  var BOTTLE_IMG = '<img src="assets/thumb.webp" alt="">';

  function renderCart() {
    var body = $('#cartBody');
    if (!state.cart.length) {
      body.innerHTML = '<div class="empty"><b>السلة فاضية</b><span class="tiny muted">اختار ريحة وحجم وابدأ.</span>' +
        '<button class="btn btn-ghost" data-go="shop" style="width:100%;margin-top:14px">رجوع للمتجر</button></div>';
      return;
    }
    var items = state.cart.map(function (it, i) {
      var s = scent(it.scent), z = size(it.ml);
      return '<div class="item">' +
        '<div class="thumb">' + BOTTLE_IMG + '</div>' +
        '<div class="info"><b>' + s.ar + '</b><span>' + s.en + ' · ' + z.en + '</span>' +
        '<div class="line">' + money(it.price * it.qty) + '</div></div>' +
        '<div class="side">' +
        '<div class="mini-qty"><button data-dec="' + i + '" aria-label="أقل">−</button><output>' + it.qty + '</output><button data-inc="' + i + '" aria-label="أكتر">+</button></div>' +
        '<button class="rm" data-rm="' + i + '">شيل</button>' +
        '</div></div>';
    }).join('');

    body.innerHTML = '<div class="items">' + items + '</div>' +
      '<div class="summary">' +
      '<div class="r"><span>عدد القطع</span><span>' + count() + '</span></div>' +
      '<div class="r"><span>الشحن</span><span>يتحدد بعد التأكيد</span></div>' +
      '<div class="r total"><span>الإجمالي</span><span>' + money(total()) + '</span></div>' +
      '</div>' +
      '<button class="btn btn-gold" data-go="checkout" style="margin-top:14px">تأكيد الطلب · Checkout</button>' +
      '<div class="note"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 8h.01M11 12h1v5h1"/></svg><span>مفيش دفع أونلاين — الطلب بيتأكد على واتساب.</span></div>';
  }

  function renderCartBar() {
    var bar = $('#cartbar');
    var n = count();
    $('#cartCount').textContent = n;
    $('#cartBtn').setAttribute('data-empty', n ? '0' : '1');
    if (!n || /#(cart|checkout|confirm)/.test(location.hash)) {
      bar.hidden = true; return;
    }
    bar.hidden = false;
    $('#barCount').textContent = n + ' قطعة';
    $('#barTotal').textContent = money(total());
  }

  /* ---------- checkout ---------- */
  function renderCheckoutSummary() {
    var rows = state.cart.map(function (it) {
      var s = scent(it.scent), z = size(it.ml);
      return '<div class="r"><span>' + s.ar + ' · <span dir="ltr">' + z.en + ' × ' + it.qty + '</span></span><span>' + money(it.price * it.qty) + '</span></div>';
    }).join('');
    $('#checkoutSummary').innerHTML = rows +
      '<div class="r"><span>الشحن</span><span>يتحدد بعد التأكيد</span></div>' +
      '<div class="r total"><span>الإجمالي</span><span>' + money(total()) + '</span></div>';
  }

  function setSend(v) {
    state.send = v;
    $$('#sendRow .radio').forEach(function (el) { el.setAttribute('aria-checked', el.getAttribute('data-send') === v); });
  }

  function orderText(o) {
    var lines = o.items.map(function (it) {
      return '• ' + scent(it.scent).ar + ' / ' + scent(it.scent).en + ' — ' + size(it.ml).en + ' × ' + it.qty + ' = ' + money(it.price * it.qty);
    });
    return [
      'طلب جديد من 1995 — ' + o.no,
      'الاسم: ' + o.name,
      'الموبايل: ' + o.phone,
      'المحافظة: ' + o.gov,
      'المنطقة: ' + o.city,
      'العنوان: ' + o.addr,
      o.note ? 'ملاحظات: ' + o.note : '',
      '—————',
      lines.join('\n'),
      '—————',
      'الإجمالي: ' + money(o.total),
      'الشحن يتحدد بعد التأكيد.'
    ].filter(Boolean).join('\n');
  }

  function placeOrder(e) {
    if (e) e.preventDefault();
    var name = $('#fName').value.trim(), phone = $('#fPhone').value.trim();
    var gov = $('#fGov').value.trim(), city = $('#fCity').value.trim(), addr = $('#fAddr').value.trim();
    if (name.length < 2) { toast('اكتب الاسم'); $('#fName').focus(); return; }
    if (!/^01[0125][0-9]{8}$/.test(phone)) { toast('رقم الموبايل مش مظبوط'); $('#fPhone').focus(); return; }
    if (!gov) { toast('اكتب المحافظة'); $('#fGov').focus(); return; }
    if (addr.length < 6) { toast('اكتب العنوان بالتفصيل'); $('#fAddr').focus(); return; }

    var no = '1995-' + String(Math.floor(1000 + Math.random() * 9000));
    state.order = {
      no: no, name: name, phone: phone, gov: gov, city: city, addr: addr,
      note: $('#fNote').value.trim(), items: state.cart.slice(), total: total(), send: state.send
    };

    if (state.send === 'sheet' && CONFIG.sheetEndpoint) {
      try {
        fetch(CONFIG.sheetEndpoint, {
          method: 'POST', mode: 'no-cors',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify(state.order)
        });
      } catch (err) {}
    }

    renderConfirm();
    go('confirm');
  }

  function renderConfirm() {
    var o = state.order;
    if (!o) return;
    $('#orderNo').textContent = o.no;
    var rows = o.items.map(function (it) {
      var s = scent(it.scent), z = size(it.ml);
      return '<div class="r"><span>' + s.ar + ' · <span dir="ltr">' + z.en + ' × ' + it.qty + '</span></span><span>' + money(it.price * it.qty) + '</span></div>';
    }).join('');
    $('#confirmSummary').innerHTML =
      '<div class="r"><span>' + o.name + '</span><span>' + o.phone + '</span></div>' +
      '<div class="r"><span>' + o.gov + (o.city ? ' · ' + o.city : '') + '</span><span>' + o.addr + '</span></div>' +
      rows +
      '<div class="r total"><span>الإجمالي</span><span>' + money(o.total) + '</span></div>';

    var text = encodeURIComponent(orderText(o));
    $('#waBtn').onclick = function () {
      window.open('https://wa.me/' + CONFIG.brandWhatsApp + '?text=' + text, '_blank');
    };
    $('#copyBtn').onclick = function () {
      var t = orderText(o);
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(t).then(function () { toast('اتنسخ · Copied'); }, function () { toast('مش قادر أنسخ'); });
      } else { toast('النسخ مش متاح هنا'); }
    };
  }

  /* ---------- lightbox ---------- */
  function openLb(src) {
    $('#lbImg').src = src;
    $('#lightbox').hidden = false;
  }
  function closeLb() { $('#lightbox').hidden = true; }

  /* ---------- routing ---------- */
  var VIEWS = ['shop', 'cart', 'checkout', 'confirm'];
  function currentView() {
    var h = (location.hash || '').replace('#', '').split('?')[0];
    return VIEWS.indexOf(h) >= 0 ? h : 'shop';
  }
  function go(v) {
    if (location.hash === '#' + v) { render(); } else { location.hash = '#' + v; }
    window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' });
  }
  function render() {
    var v = currentView();
    VIEWS.forEach(function (name) {
      var el = $('#view-' + name);
      if (el) el.hidden = name !== v;
    });
    if (v === 'cart') renderCart();
    if (v === 'checkout') { if (!state.cart.length) { go('cart'); return; } renderCheckoutSummary(); }
    if (v === 'confirm' && !state.order) { go('shop'); return; }
    renderCartBar();
  }

  /* ---------- events ---------- */
  function wire() {
    document.addEventListener('click', function (e) {
      var t = e.target.closest('[data-go]');
      if (t) { e.preventDefault(); go(t.getAttribute('data-go')); return; }

      var shot = e.target.closest('[data-shot]');
      if (shot) { openLb(GALLERY[+shot.getAttribute('data-shot')].src); return; }

      var chip = e.target.closest('[data-scent]');
      if (chip) {
        state.scent = chip.getAttribute('data-scent');
        renderShop();
        if (e.target.closest('#prods')) window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }

      var sz = e.target.closest('[data-ml]');
      if (sz) { state.ml = parseInt(sz.getAttribute('data-ml'), 10); renderShop(); return; }

      var inc = e.target.closest('[data-inc]');
      if (inc) { var i = +inc.getAttribute('data-inc'); state.cart[i].qty = Math.min(CONFIG.maxQty, state.cart[i].qty + 1); save(); renderCart(); renderCartBar(); return; }

      var dec = e.target.closest('[data-dec]');
      if (dec) {
        var j = +dec.getAttribute('data-dec');
        state.cart[j].qty -= 1;
        if (state.cart[j].qty < 1) state.cart.splice(j, 1);
        save(); renderCart(); renderCartBar(); return;
      }

      var rm = e.target.closest('[data-rm]');
      if (rm) { state.cart.splice(+rm.getAttribute('data-rm'), 1); save(); renderCart(); renderCartBar(); return; }

      var rd = e.target.closest('#sendRow .radio');
      if (rd) { setSend(rd.getAttribute('data-send')); return; }
    });

    $('#qMinus').addEventListener('click', function () { state.qty = Math.max(1, state.qty - 1); renderShop(); });
    $('#qPlus').addEventListener('click', function () { state.qty = Math.min(CONFIG.maxQty, state.qty + 1); renderShop(); });
    $('#addBtn').addEventListener('click', addToCart);
    $('#cartBtn').addEventListener('click', function () { go('cart'); });
    $('#sprayBtn').addEventListener('click', fireSpray);
    $('#orderForm').addEventListener('submit', placeOrder);
    $('#lightbox').addEventListener('click', closeLb);

    $('#soundBtn').addEventListener('click', function () {
      audio.on = !audio.on;
      this.setAttribute('aria-pressed', String(audio.on));
      $('#sndOn').style.display = audio.on ? '' : 'none';
      $('#sndOff').style.display = audio.on ? 'none' : '';
      toast(audio.on ? 'الصوت شغال' : 'الصوت مقفول');
    });

    window.addEventListener('hashchange', render);
  }

  /* ---------- lazy 3D (never blocks the page) ---------- */
  function loadScript(src, cb) {
    var s = document.createElement('script');
    s.src = src; s.async = true; s.onload = cb;
    document.body.appendChild(s);
  }
  function webglOK() {
    try {
      var c = document.createElement('canvas');
      return !!(window.WebGLRenderingContext && (c.getContext('webgl') || c.getContext('experimental-webgl')));
    } catch (e) { return false; }
  }
  function startBottle() {
    var cv = $('#bottle');
    if (!cv || !window.createBottle) return;
    try {
      var s = scent(state.scent);
      bottle = window.createBottle(cv, { onTap: fireSpray });
      bottle.setLiquid(s.liquid);
      bottle.setLabel({ ar: s.ar, en: s.en, ml: state.ml });
      var hero = $('#hero');
      if (hero) hero.classList.add('ready');
    } catch (e) { console.warn('3D not available', e); }
  }
  function schedule3d() {
    if (!webglOK()) return;
    var go = function () {
      loadScript('assets/three.min.js', function () {
        loadScript('assets/app3d.js', startBottle);
      });
    };
    if ('requestIdleCallback' in window) requestIdleCallback(go, { timeout: 2000 });
    else setTimeout(go, 700);
  }

  /* ---------- boot ---------- */
  function boot() {
    load();
    renderShop();
    renderCart();
    renderCartBar();
    wire();
    render();

    schedule3d();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
