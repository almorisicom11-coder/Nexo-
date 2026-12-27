(function () {
  // صور المنتجات: ارفع الصور إلى مجلد img ثم اكتبها هنا، مثال: x0: ['img/shirt1.jpg', 'img/shirt2.jpg']
  const PHOTOS = {};
  // تعليقات حقيقية وصلتك من زبائنك فقط، مثال: x0: [['اسم الزبون', 'نص التعليق']]
  const REVIEWS = {};
  // أوصاف أولية: عدّلها لتطابق منتجاتك
  const DESC = {
    x0: 'تيشيرت مريح للاستخدام اليومي.', x1: 'هودي دافئ لأيام البرد.', x2: 'قميص أنيق للعمل والمناسبات.',
    x3: 'عباية عملية بتصميم بسيط.', x4: 'بنطال جينز يناسب أغلب الإطلالات.', x5: 'لون للشفاه والخدود.',
    x6: 'واقي شمس للاستخدام اليومي.', x7: 'سيروم للعناية بالوجه.', x8: 'طقم فرش لتطبيق المكياج.',
    x9: 'عطر نسائي للاستخدام اليومي.', x10: 'سماعة لاسلكية للمكالمات والصوت.', x11: 'شاحن متنقل لهاتفك خارج المنزل.',
    x12: 'ساعة ذكية لعرض الوقت والإشعارات.', x13: 'غطاء يحمي الجوال من الخدوش.'
  };

  // الخيارات أمثلة: اترك ما يتوفر لديك فقط
  const COLORS = { 'أسود': '#222', 'أبيض': '#f4f4f4', 'كحلي': '#1f2f55', 'بيج': '#d8c3a5', 'أحمر': '#a8243a' };
  const SHADES = { 'وردي': '#d9798b', 'أحمر': '#b4233f', 'بني': '#8a5240' };
  function optionsFor(p) {
    if (p.category === 'clothes') return { 'اللون': COLORS, 'المقاس': ['S', 'M', 'L', 'XL', 'XXL'] };
    if (p.id === 'x5') return { 'الدرجة': SHADES };
    if (p.category === 'acc') return { 'اللون': { 'أسود': '#222', 'أبيض': '#f4f4f4' } };
    if (p.category === 'tpl') return { 'اللغة': ['عربي + English'] };
    return {};
  }

  // سلة تفرّق بين الخيارات المختلفة للمنتج نفسه
  getCartStats = function () {
    let count = 0, subtotal = 0;
    const items = [];
    Object.keys(state.cart).forEach(key => {
      const [pid, opt] = key.split('::');
      const p = state.products.find(x => x.id === pid);
      const qty = state.cart[key];
      if (!p || qty <= 0) return;
      count += qty;
      subtotal += Number(p.price) * qty;
      items.push({ product: Object.assign({}, p, { id: key, name: opt ? p.name + ' (' + opt + ')' : p.name }), qty });
    });
    const pct = state.settings.coupons[state.appliedCoupon] || 0;
    const discount = Math.round(subtotal * pct / 100);
    return { count, items, subtotal, pct, discount, total: Math.max(0, subtotal - discount) };
  };

  document.head.insertAdjacentHTML('beforeend', `<style>
  #nx-view{position:fixed;inset:0;z-index:45;background:rgba(15,23,42,.25);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);display:none;align-items:center;justify-content:center;padding:28px}
  #nx-card{background:#fff;border-radius:22px;width:100%;max-width:380px;max-height:80vh;overflow:auto;box-shadow:0 20px 60px #0006;animation:nx-zoom .3s ease-out}
  @keyframes nx-zoom{from{transform:scale(.4);opacity:0}to{transform:scale(1);opacity:1}}
  #products-grid article{cursor:pointer}
  </style>`);
  const box = document.createElement('div');
  box.id = 'nx-view';
  document.body.appendChild(box);
  const close = () => { box.style.display = 'none'; };
  box.onclick = e => { if (e.target === box) close(); };

  function open(p) {
    const photos = PHOTOS[p.id] || (p.image ? [p.image] : []);
    const chosen = {};
    let qty = 1;
    const main = src => src
      ? '<img src="' + src + '" alt="" class="w-full h-full object-contain">'
      : '<span style="font-size:110px">' + escapeHtml(p.emoji || '🛍️') + '</span>';
    const reviews = (REVIEWS[p.id] || []).map(r => '<div class="bg-slate-50 rounded-xl p-2 text-sm"><b>' + escapeHtml(r[0]) + '</b><p>' + escapeHtml(r[1]) + '</p></div>').join('') ||
      '<p class="text-sm text-slate-500">لا توجد تعليقات بعد. كن أول من يعلّق.</p>';
    const delivery = p.category === 'tpl' || p.id.startsWith('t') ? 'رقمي، يُرسل بعد تأكيد الدفع' : 'يُنسّق التوصيل عبر واتساب';

    box.innerHTML = '<div id="nx-card">' +
      '<div class="sticky top-0 z-10 bg-white px-4 py-2 border-b"><button type="button" data-close class="font-bold">➜ رجوع</button></div>' +
      '<div class="p-4 space-y-3">' +
      '<div data-main class="h-56 rounded-2xl bg-slate-100 flex items-center justify-center overflow-hidden">' + main(photos[0]) + '</div>' +
      '<div data-thumbs class="flex gap-2 overflow-x-auto">' + (photos.length > 1 ? photos.map(s => '<img src="' + s + '" alt="" class="w-14 h-14 object-cover rounded-lg border">').join('') : '') + '</div>' +
      '<h2 class="text-lg font-extrabold">' + escapeHtml(p.name) + '</h2>' +
      '<p class="text-xl font-extrabold text-teal-800">' + formatPrice(p.price) + '</p>' +
      '<div data-opts class="space-y-3"></div>' +
      '<div class="flex items-center gap-4"><b class="text-sm">الكمية</b><button type="button" data-q="-1" class="w-9 h-9 rounded-lg bg-slate-100 font-bold">−</button><b data-n>1</b><button type="button" data-q="1" class="w-9 h-9 rounded-lg bg-slate-100 font-bold">+</button></div>' +
      '<button type="button" data-buy class="w-full py-3 rounded-full bg-slate-900 text-white font-bold">أضف إلى السلة</button>' +
      '<h3 class="font-extrabold border-t pt-3">الوصف</h3><p class="text-sm text-slate-600">' + escapeHtml(p.desc || DESC[p.id] || '') + '</p>' +
      '<h3 class="font-extrabold border-t pt-3">المواصفات</h3><p class="text-sm text-slate-600">القسم: ' + escapeHtml(getCategoryName(p.category)) + '<br>التسليم: ' + delivery + '</p>' +
      '<h3 class="font-extrabold border-t pt-3">التعليقات</h3>' + reviews +
      '<textarea data-text rows="2" placeholder="اكتب تعليقك..." class="w-full border rounded-xl p-2 text-sm"></textarea>' +
      '<button type="button" data-send class="w-full py-2 rounded-full border font-bold text-sm">إرسال التعليق عبر واتساب</button></div></div>';

    Object.entries(optionsFor(p)).forEach(([title, values]) => {
      const colors = !Array.isArray(values);
      const row = document.createElement('div');
      row.innerHTML = '<b class="text-sm">' + title + ': <span></span></b><div class="flex flex-wrap gap-2 mt-2"></div>';
      (colors ? Object.keys(values) : values).forEach((v, i) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.setAttribute('aria-label', v);
        if (colors) b.style.cssText = 'width:34px;height:34px;border-radius:50%;border:1px solid #ccc;background:' + values[v];
        else { b.className = 'px-3 py-1.5 rounded-lg border text-sm'; b.textContent = v; }
        b.onclick = () => {
          chosen[title] = v;
          row.querySelector('span').textContent = v;
          [...b.parentNode.children].forEach(c => { c.style.outline = c === b ? '3px solid #0f766e' : ''; });
        };
        row.lastChild.appendChild(b);
        if (i === 0) b.onclick();
      });
      box.querySelector('[data-opts]').appendChild(row);
    });

    box.querySelectorAll('[data-thumbs] img').forEach(t => {
      t.onclick = () => { box.querySelector('[data-main]').innerHTML = main(t.getAttribute('src')); };
    });
    box.querySelectorAll('[data-q]').forEach(b => {
      b.onclick = () => {
        qty = Math.max(1, qty + Number(b.dataset.q));
        box.querySelector('[data-n]').textContent = qty;
      };
    });
    box.querySelector('[data-close]').onclick = close;
    box.querySelector('[data-send]').onclick = () => {
      const text = box.querySelector('[data-text]').value.trim();
      if (!text) { showToast('اكتب تعليقك أولاً'); return; }
      const num = state.settings.whatsapp.replace(/\D/g, '');
      window.open('https://wa.me/' + num + '?text=' + encodeURIComponent('تعليق على ' + p.name + ':\n' + text), '_blank');
    };
    box.querySelector('[data-buy]').onclick = () => {
      const opt = Object.values(chosen).join('، ');
      const key = opt ? p.id + '::' + opt : p.id;
      state.cart[key] = (state.cart[key] || 0) + qty;
      saveState();
      updateCartUI();
      showToast('تمت إضافة المنتج إلى السلة');
      close();
    };
    box.style.display = 'flex';
    box.firstChild.scrollTop = 0;
  }

  // لمس بطاقة المنتج أو زرها يفتح التفاصيل
  document.getElementById('products-grid').addEventListener('click', e => {
    const card = e.target.closest('article');
    if (!card || e.target.closest('[data-edit],[data-del]')) return;
    e.stopPropagation();
    const id = card.querySelector('[data-add]').dataset.add;
    const p = state.products.find(x => x.id === id);
    if (p) open(p);
  }, true);

  // إرسال نسخة من كل طلب إلى البريد (خدمة FormSubmit، تحتاج تفعيل الرابط الذي يصل أول مرة)
  const note = document.createElement('p');
  note.className = 'text-xs font-semibold text-slate-600';
  document.getElementById('order-summary-text').before(note);
  let lastSent = '';
  document.getElementById('checkout-form').addEventListener('submit', () => {
    const email = state.settings.email;
    const summary = document.getElementById('order-summary-text').textContent;
    if (!email || !getCartStats().items.length || summary === lastSent) return;
    lastSent = summary;
    const failed = () => {
      lastSent = '';
      note.textContent = 'لم يصل الطلب إلى البريد، أرسله عبر واتساب.';
    };
    note.textContent = 'جارٍ إرسال الطلب إلى البريد...';
    fetch('https://formsubmit.co/ajax/' + encodeURIComponent(email), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ _subject: 'طلب جديد من متجر Nexo', 'الطلب': summary })
    })
      .then(r => r.json())
      .then(d => {
        if (String(d.success) !== 'true') return failed();
        note.textContent = 'وصلت نسخة من طلبك إلى بريد المتجر ✅';
      })
      .catch(failed);
  });

  updateCartUI();
})();
