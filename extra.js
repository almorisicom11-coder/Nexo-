(function () {
  CATEGORIES.splice(1, 0,
    { id: 'tpl', name: 'قوالب عربي + English' },
    { id: 'clothes', name: 'الملابس' },
    { id: 'beauty', name: 'أدوات التجميل' },
    { id: 'acc', name: 'إكسسوارات' });
  CATEGORIES.forEach(c => { c.icon = ''; });

  // منتجات أمثلة: عدّل الأسماء والأسعار بما تبيعه فعلاً
  const extra = [
    ['clothes', 'تيشيرت رجالي lululemon أسود — $102', 0],
    ['clothes', 'فستان ميدي Wren كحلي — $99', 0],
    ['clothes', 'فستان ماكسي superdown Amai أسود — $97', 0],
    ['clothes', 'توب superdown Frasier أبيض — $102', 0],
    ['beauty', 'ماسك Mamaearth ببذور الكتان لإصلاح الشعر', 0],
    ['beauty', 'شامبو L’Oreal Paris Hyaluron Pure 340 مل', 0],
    ['beauty', 'سيروم الشعر Pilgrim ريدنسيل وأناجين 100 مل', 0],
    ['acc', 'سماعة لاسلكية', 6000], ['acc', 'شاحن متنقل', 7000],
    ['acc', 'ساعة ذكية', 10000], ['acc', 'غطاء حماية للجوال', 1500]
  ].map((a, i) => ({ id: 'x' + i, category: a[0], emoji: '', name: a[1], price: a[2], oldPrice: 0, desc: '', image: '', bg: 'from-slate-100 to-teal-50' }));

  // قوالب ثنائية اللغة (هنا معاينة فقط، ملفات البيع لا ترفع إلى المستودع)
  const svg = body => 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 260">' + body + '</svg>');
  const preview = (color, ar, en) => svg('<rect width="200" height="260" fill="#fff"/><rect width="200" height="84" fill="' + color + '"/>' +
    '<g fill="#fff" font-family="Arial" font-weight="bold" text-anchor="middle"><text x="100" y="40" font-size="20">' + ar + '</text><text x="100" y="64" font-size="14">' + en + '</text></g>' +
    [105, 130, 155, 180, 205, 230].map((y, i) => '<rect x="20" y="' + y + '" width="' + (i % 2 ? 130 : 160) + '" height="10" rx="3" fill="' + color + '" opacity=".22"/>').join(''));
  const templates = [
    ['menu', 'قالب منيو مطعم', 'Restaurant Menu', 3000, 6, '#5B1F24'],
    ['cv', 'قالب سيرة ذاتية', 'Resume / CV', 2500, 5, '#14302C'],
    ['invoice', 'قالب فاتورة', 'Invoice', 2000, 4, '#1F6F78'],
    ['sale', 'قالب منشور خصم', 'Sale Post', 2000, 4, '#1B1B1B'],
    ['planner', 'قالب مخطط أسبوعي', 'Weekly Planner', 1500, 3, '#3D5A80']
  ].map(a => ({ id: 'tpl-' + a[0], category: 'tpl', emoji: '', name: a[1] + ' | ' + a[2], price: a[3], oldPrice: 0, desc: 'عربي وإنجليزي، ملف PowerPoint قابل للتعديل. Arabic & English, editable. ≈ $' + a[4], image: preview(a[5], a[1], a[2]), bg: '' }));

  const added = [...extra, ...templates];
  DEFAULT_PRODUCTS.push(...added);
  try { if (!localStorage.getItem('nexo_extra_v3')) state.products = state.products.filter(p => !/^x\d+$/.test(p.id)); } catch (e) {}
  [['nexo_extra_v3', extra], ['nexo_tpl_v1', templates]].forEach(([flag, list]) => {
    const add = () => state.products.push(...list.filter(x => !state.products.some(p => p.id === x.id)));
    try {
      if (!localStorage.getItem(flag)) {
        add();
        saveState();
        localStorage.setItem(flag, '1');
      }
    } catch (e) { add(); }
  });

  // صورة مؤقتة باسم المنتج إلى أن تُرفع صورته الحقيقية
  const placeholder = name => svg('<rect width="200" height="260" fill="#eef1f4"/><text x="100" y="128" font-family="Arial" font-size="18" font-weight="bold" fill="#334155" text-anchor="middle">' + escapeHtml(name) + '</text><text x="100" y="156" font-family="Arial" font-size="12" fill="#94a3b8" text-anchor="middle">الصورة قريباً</text>');
  [...DEFAULT_PRODUCTS, ...state.products].forEach(p => { if (!p.image) p.image = placeholder(p.name); });

  document.head.insertAdjacentHTML('beforeend', `<style>
  #nx-side{position:fixed;top:0;bottom:0;right:0;width:min(280px,80%);background:#fff;z-index:60;padding:16px;overflow:auto;box-shadow:-8px 0 30px #0003;display:none}
  #nx-side button{display:block;width:100%;text-align:right;padding:13px 4px;border-bottom:1px solid #eee;font-weight:700}
  #nx-rail{display:flex;justify-content:center;height:190px;border-top:6px solid #777;border-radius:4px;perspective:900px}
  #nx-rail button{flex:1;min-width:0;display:flex;justify-content:center;transition:flex-grow .4s}
  #nx-rail span{flex:none;width:110px;height:150px;margin-top:12px;background:#fff;border-radius:40px 40px 14px 14px;box-shadow:0 8px 20px #0002;display:flex;align-items:center;justify-content:center;text-align:center;padding:8px;font-size:14px;font-weight:700;transform:rotateY(74deg);transition:transform .4s}
  #nx-rail .on{flex-grow:4;z-index:2}#nx-rail .on span{transform:none}
  </style>`);

  // علّاقة الملابس
  const sec = document.createElement('section');
  sec.innerHTML = '<div id="nx-rail"></div><p id="nx-cap" class="text-center font-bold text-sm"></p>';
  document.querySelector('main > section').after(sec);
  const rail = sec.firstChild;
  extra.filter(x => x.category === 'clothes').forEach((x, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('aria-label', x.name);
    b.innerHTML = '<span>' + escapeHtml(x.name) + '</span>';
    const pick = () => {
      [...rail.children].forEach(c => c.classList.toggle('on', c === b));
      const p = state.products.find(p => p.id === x.id) || x;
      const cap = document.getElementById('nx-cap');
      cap.innerHTML = escapeHtml(p.name) + (p.price > 0 ? ' · ' + formatPrice(p.price) : '') + ' <button type="button" class="underline text-teal-700">أضف للسلة</button>';
      cap.querySelector('button').onclick = () => addToCart(x.id);
    };
    b.onclick = b.onpointerenter = pick;
    rail.appendChild(b);
    if (i === 0) pick();
  });

  // ترتيب المنتجات في مجموعات
  const base = renderProducts;
  renderProducts = function () {
    base();
    if (activeCategory !== 'all' || sortBy !== 'featured' || searchQuery.trim()) return;
    const grid = document.getElementById('products-grid');
    const cards = [...grid.children];
    CATEGORIES.slice(1).forEach(c => {
      const mine = cards.filter(card => {
        const id = card.querySelector('[data-add]').dataset.add;
        return state.products.find(p => p.id === id).category === c.id;
      });
      if (!mine.length) return;
      const h = document.createElement('h2');
      h.className = 'col-span-full font-extrabold text-lg pt-3';
      h.textContent = c.name;
      grid.append(h, ...mine);
    });
  };

  // القائمة الجانبية
  const side = document.createElement('aside');
  side.id = 'nx-side';
  document.body.appendChild(side);
  const link = (text, fn) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = text;
    b.onclick = () => { side.style.display = 'none'; fn(); };
    side.appendChild(b);
  };
  link('✕ إغلاق', () => {});
  CATEGORIES.forEach(c => link(c.name, () => {
    activeCategory = c.id;
    renderCategories();
    renderProducts();
    document.getElementById('category-tabs').scrollIntoView({ behavior: 'smooth', block: 'center' });
  }));
  link('السلة', openCart);
  const menu = document.createElement('button');
  menu.type = 'button';
  menu.textContent = '☰';
  menu.setAttribute('aria-label', 'القائمة');
  menu.className = 'text-2xl px-1';
  menu.onclick = () => { side.style.display = 'block'; };
  document.querySelector('header > div > div').prepend(menu);

  // إخفاء زر الإدارة: اضغط مطولاً 3 ثوانٍ على مربع حرف N لإظهاره أو إخفائه
  const admin = document.getElementById('toggle-edit-btn');
  admin.style.display = 'none';
  const logo = document.querySelector('header .bg-gradient-to-br');
  logo.style.cssText = 'user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;touch-action:none';
  let hold;
  logo.addEventListener('pointerdown', () => {
    hold = setTimeout(() => {
      const show = admin.style.display === 'none';
      if (!show && editMode) admin.click();
      admin.style.display = show ? '' : 'none';
      showToast(show ? 'ظهر زر الإدارة' : 'أُخفي زر الإدارة');
    }, 3000);
  });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach(n => logo.addEventListener(n, () => clearTimeout(hold)));
  logo.addEventListener('contextmenu', e => e.preventDefault());

  // إيقاف كود الخصم مؤقتاً
  state.settings.coupons = {};
  state.appliedCoupon = null;
  document.getElementById('cart-coupon-box').style.display = 'none';
  document.querySelector('[data-bot-q="أكواد الخصم"]').style.display = 'none';
  document.querySelector('body > div').textContent = 'تأكيد الطلب عبر واتساب • محافظ محلية • دفع دولي عبر Binance P2P (USDT)';

  // الدفع الدولي عبر Binance P2P
  document.querySelector('input[value="wallet"]').closest('label').insertAdjacentHTML('afterend',
    '<label class="flex items-center gap-2.5 p-3 border border-slate-200 rounded-xl cursor-pointer"><input type="radio" name="payment-method" value="binance" class="accent-teal-700" /><div><div class="text-sm font-bold">🌍 Binance P2P (USDT)</div><div class="text-[11px] text-slate-500">للدفع الدولي: نرسل لك المبلغ بالـ USDT وبيانات Binance على واتساب</div></div></label>');
  document.querySelectorAll('input[name="payment-method"]').forEach(r => r.addEventListener('change', togglePaymentDetails));
  document.getElementById('checkout-form').addEventListener('submit', () => {
    if (!document.querySelector('input[value="binance"]').checked) return;
    const box = document.getElementById('order-summary-text');
    box.textContent = box.textContent.replace('الدفع عند الاستلام', 'Binance P2P (USDT) - بانتظار المبلغ وبيانات الدفع');
    const wa = document.getElementById('order-wa-link');
    wa.href = wa.href.split('?')[0] + '?text=' + encodeURIComponent(box.textContent);
  });
  const intl = [...document.querySelectorAll('main h3')].find(h => h.textContent.includes('الدولي'));
  if (intl) {
    intl.textContent = 'الدفع الدولي عبر Binance P2P';
    intl.nextElementSibling.textContent = 'ادفع بعملة USDT من أي دولة، ونؤكد المبلغ معك على واتساب.';
  }

  const priced = renderProducts;
  renderProducts = function () {
    priced();
    document.querySelectorAll('#products-grid [data-add]').forEach(b => {
      const p = state.products.find(x => x.id === b.dataset.add);
      if (!p || Number(p.price) > 0) return;
      b.closest('article').querySelector('.items-baseline').textContent = (p.name.match(/\$\d+/) || ['السعر عبر واتساب'])[0];
      const a = b.cloneNode();
      a.textContent = 'اطلب عبر واتساب';
      a.onclick = () => window.open('https://wa.me/' + state.settings.whatsapp + '?text=' + encodeURIComponent('أريد طلب: ' + p.name), '_blank');
      b.replaceWith(a);
    });
  };

  document.title = 'متجر Nexo';
  document.querySelector('main h2').textContent = 'ملابس وتجميل وإكسسوارات وقوالب';
  document.querySelector('main > section p').textContent = 'اختر ما تحتاجه، وادفع عبر محفظتك أو Binance، ونؤكد طلبك على واتساب.';
  document.getElementById('co-city').placeholder = 'المدينة والعنوان (للمنتجات التي تُشحن)';
  renderCategories();
  renderProducts();
  updateCartUI();
})();

// مؤثرات الواجهة (Swiper وGSAP) في ملف pro.js
document.body.appendChild(Object.assign(document.createElement('script'), { src: 'pro.js' }));
