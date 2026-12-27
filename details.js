(function () {
  // صور المنتجات: ارفع الصور إلى مجلد img ثم اكتبها هنا، مثال: x0: ['img/shirt1.jpg', 'img/shirt2.jpg']
  const PHOTOS = {};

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
  #nx-view{position:fixed;inset:0;z-index:45;background:rgba(15,23,42,.65);display:none;align-items:center;justify-content:center;padding:14px}
  #nx-card{background:#fff;border-radius:22px;width:100%;max-width:440px;max-height:92vh;overflow:auto;animation:nx-zoom .28s ease-out}
  @keyframes nx-zoom{from{transform:scale(.5);opacity:0}to{transform:scale(1);opacity:1}}
  #products-grid article{cursor:pointer}
  </style>`);
  const box = document.createElement('div');
  box.id = 'nx-view';
  document.body.appendChild(box);
  const close = () => { box.style.display = 'none'; };
  box.onclick = e => { if (e.target === box) close(); };

  function open(p) {
    const photos = PHOTOS[p.id] || (p.image ? [p.image] : []);
    const opts = optionsFor(p);
    const chosen = {};
    let qty = 1;
    const main = src => src
      ? '<img src="' + src + '" alt="" class="w-full h-full object-contain">'
      : '<span style="font-size:130px">' + escapeHtml(p.emoji || '🛍️') + '</span>';

    box.innerHTML = '<div id="nx-card">' +
      '<div class="sticky top-0 z-10 bg-white px-4 py-2 border-b"><button type="button" data-close aria-label="رجوع" class="font-bold text-lg">➜ رجوع</button></div>' +
      '<div class="p-4 space-y-4">' +
      '<div data-main class="h-72 rounded-2xl bg-slate-100 flex items-center justify-center overflow-hidden">' + main(photos[0]) + '</div>' +
      '<div data-thumbs class="flex gap-2 overflow-x-auto">' + (photos.length > 1 ? photos.map(s => '<img src="' + s + '" alt="" class="w-16 h-16 object-cover rounded-lg border">').join('') : '') + '</div>' +
      '<h2 class="text-xl font-extrabold">' + escapeHtml(p.name) + '</h2>' +
      '<p class="text-2xl font-extrabold text-teal-800">' + formatPrice(p.price) + '</p>' +
      '<p class="text-sm text-slate-600">' + escapeHtml(p.desc || '') + '</p>' +
      '<div data-opts class="space-y-3"></div>' +
      '<div class="flex items-center gap-4"><b class="text-sm">الكمية</b><button type="button" data-q="-1" class="w-9 h-9 rounded-lg bg-slate-100 font-bold">−</button><b data-n>1</b><button type="button" data-q="1" class="w-9 h-9 rounded-lg bg-slate-100 font-bold">+</button></div>' +
      '<button type="button" data-buy class="w-full py-3 rounded-full bg-slate-900 text-white font-bold">أضف إلى السلة</button></div></div>';

    Object.entries(opts).forEach(([title, values]) => {
      const colors = !Array.isArray(values);
      const row = document.createElement('div');
      row.innerHTML = '<b class="text-sm">' + title + ': <span></span></b><div class="flex flex-wrap gap-2 mt-2"></div>';
      (colors ? Object.keys(values) : values).forEach((v, i) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.setAttribute('aria-label', v);
        if (colors) b.style.cssText = 'width:38px;height:38px;border-radius:50%;border:1px solid #ccc;background:' + values[v];
        else { b.className = 'px-4 py-2 rounded-lg border text-sm'; b.textContent = v; }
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

  updateCartUI();
})();
