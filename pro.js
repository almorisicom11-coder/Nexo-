(function () {
  const CDN = 'https://cdn.jsdelivr.net/npm/';
  const load = src => new Promise((ok, fail) => {
    const s = document.createElement('script');
    s.src = CDN + src;
    s.onload = ok;
    s.onerror = fail;
    document.head.appendChild(s);
  });
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = id => document.getElementById(id);
  const grid = $('products-grid');

  // الألوان: مزيج من Stripe (نيلي) وSupabase (أخضر) وVercel (أسود)
  document.head.insertAdjacentHTML('beforeend', '<link rel="stylesheet" href="' + CDN + 'swiper@11.1.15/swiper-bundle.min.css">' + `<style>
  html{scroll-behavior:smooth}
  body{background:#f6f9fc!important;color:#0d253d!important}
  body>div:first-child{background:#1c1e54!important}
  header.sticky{background:rgba(255,255,255,.85)!important;border-color:#e3e8ee!important}
  header .bg-gradient-to-br{background-image:linear-gradient(135deg,#533afd,#ea2261)!important}
  main>section:first-child{background:radial-gradient(at 8% 15%,#f5e9d4,transparent 55%),radial-gradient(at 90% 10%,#f96bee55,transparent 50%),radial-gradient(at 65% 100%,#533afd55,transparent 55%),radial-gradient(at 20% 95%,#ea226144,transparent 45%),#fff!important}
  main>section:first-child *{color:#0d253d!important}
  .bg-slate-900{background-color:#533afd!important}
  [data-add],#open-cart-btn{background:#533afd!important}
  [data-add]:hover,#open-cart-btn:hover{background:#4434d4!important}
  #checkout-form button[type=submit],#cart-badge{background:#3ecf8e!important;color:#171717!important}
  .text-teal-700,.text-teal-800{color:#4434d4!important}
  #products-grid article{border:1px solid #e3e8ee!important;box-shadow:0 8px 24px #00377014}
  footer{background:#171717!important}footer *{color:#e3e8ee!important}
  .nx-swiper{padding:16px 0 36px}
  .nx-swiper .swiper-slide{width:200px;background:#fff;border:1px solid #e3e8ee;border-radius:20px;overflow:hidden;text-align:center}
  .nx-swiper img{width:100%;height:230px;object-fit:contain}
  .swiper-pagination-bullet-active{background:#533afd!important}
  #nx-bar{position:fixed;left:16px;bottom:16px;z-index:35;background:#533afd;color:#fff;border-radius:999px;padding:12px 18px;font-weight:800;font-size:14px;box-shadow:0 10px 30px #533afd66}
  </style>`);

  // زر سلة ثابت أسفل الشاشة
  const bar = document.createElement('button');
  bar.id = 'nx-bar';
  bar.type = 'button';
  bar.onclick = () => openCart();
  document.body.appendChild(bar);
  const sync = () => {
    const s = getCartStats();
    bar.style.display = s.count ? '' : 'none';
    bar.textContent = '🛒 السلة (' + s.count + ') · ' + formatPrice(s.total);
  };
  sync();
  new MutationObserver(sync).observe($('total-text'), { childList: true });

  function openProduct(id) {
    const find = () => [...grid.querySelectorAll('[data-add]')].find(b => b.dataset.add === id);
    let btn = find();
    if (!btn) {
      activeCategory = 'all';
      searchQuery = '';
      $('search-input').value = '';
      renderCategories();
      renderProducts();
      btn = find();
    }
    if (btn) btn.closest('article').click();
    const view = $('nx-view');
    if (!view || view.style.display !== 'flex') showToast('تعذّر فتح التفاصيل، أرسل لقطة للشاشة');
  }

  // صور توضيحية للمعاينة من DummyJSON (بيانات تجريبية، استبدلها بصور منتجاتك قبل البيع)
  const picks = {
    x0: ['mens-shirts', 0], x1: ['mens-shirts', 1], x2: ['mens-shirts', 2], x3: ['womens-dresses', 0],
    x5: [/red lipstick/i], x9: ['fragrances', 2], x10: [/airpods$/i], x11: [/battery/i],
    x12: [/watch series/i], x13: [/silicone case/i]
  };
  fetch('https://dummyjson.com/products?limit=0&select=title,category,thumbnail')
    .then(r => r.json())
    .then(data => {
      let changed = 0;
      state.products.forEach(p => {
        const k = picks[p.id];
        if (!k || !/^data:image\/svg|dummyjson/.test(p.image)) return;
        const hit = typeof k[0] === 'string'
          ? data.products.filter(d => d.category === k[0])[k[1]]
          : data.products.find(d => k[0].test(d.title));
        if (hit) { p.image = hit.thumbnail; changed++; }
      });
      if (!changed) return;
      renderProducts();
      updateCartUI();
      document.querySelectorAll('img[data-id]').forEach(img => {
        const p = state.products.find(x => x.id === img.dataset.id);
        if (p) img.src = p.image;
      });
      document.querySelector('main').insertAdjacentHTML('beforebegin', '<p class="text-center text-xs font-bold py-1 bg-amber-100 text-amber-900">معاينة: صور المنتجات توضيحية وليست للبضاعة الفعلية</p>');
    })
    .catch(() => {});

  // شريط الملابس ثلاثي الأبعاد، وزر التفاصيل خارج منطقة 3D ليستجيب للمس دائماً
  load('swiper@11.1.15/swiper-bundle.min.js').then(() => {
    const items = state.products.filter(p => p.category === 'clothes');
    const old = $('nx-rail');
    if (!items.length || !old) return;
    const sec = document.createElement('section');
    sec.innerHTML = '<h2 class="font-extrabold text-lg">تشكيلة الملابس</h2><div class="swiper nx-swiper"><div class="swiper-wrapper">' +
      items.map(p => '<div class="swiper-slide" data-id="' + escapeHtml(p.id) + '"><img data-id="' + escapeHtml(p.id) + '" src="' + escapeHtml(p.image) + '" alt=""><div class="p-3"><div class="font-bold text-sm">' + escapeHtml(p.name) + '</div><div class="font-extrabold text-teal-800">' + formatPrice(p.price) + '</div></div></div>').join('') +
      '</div><div class="swiper-pagination"></div></div><button type="button" data-more class="block mx-auto px-6 py-3 rounded-full bg-slate-900 text-white text-sm font-bold">عرض التفاصيل</button>';
    old.parentElement.replaceWith(sec);
    const box = sec.querySelector('.swiper');
    box.addEventListener('click', e => {
      const slide = e.target.closest('.swiper-slide');
      if (slide && slide.classList.contains('swiper-slide-active')) openProduct(slide.dataset.id);
    }, true);
    const swiper = new Swiper(box, {
      effect: 'coverflow',
      centeredSlides: true,
      slidesPerView: 'auto',
      grabCursor: true,
      slideToClickedSlide: true,
      initialSlide: Math.min(2, items.length - 1),
      speed: 500,
      coverflowEffect: { rotate: calm ? 0 : 35, depth: calm ? 0 : 140, stretch: 0, slideShadows: false },
      pagination: { el: sec.querySelector('.swiper-pagination'), clickable: true }
    });
    sec.querySelector('[data-more]').onclick = () => openProduct(items[swiper.activeIndex].id);
  }).catch(() => {});

  if (calm) return;

  load('gsap@3.12.5/dist/gsap.min.js').then(() => {
    gsap.from('main > section:first-child > div', { y: 30, opacity: 0, duration: 0.7, stagger: 0.12, ease: 'power3.out', clearProps: 'all' });

    // ظهور المنتجات عند التمرير
    const io = new IntersectionObserver(list => list.forEach(e => {
      if (!e.isIntersecting) return;
      io.unobserve(e.target);
      e.target.style.transition = 'none';
      gsap.from(e.target, { y: 40, opacity: 0, rotationX: 12, transformPerspective: 800, duration: 0.6, ease: 'power2.out', clearProps: 'all' });
    }));
    const watch = () => grid.querySelectorAll('article:not([data-seen])').forEach(c => {
      c.dataset.seen = '1';
      c.classList.remove('fade-in');
      io.observe(c);
    });
    new MutationObserver(watch).observe(grid, { childList: true });
    watch();

    // انزلاق السلة
    const drawer = $('cart-drawer');
    let shut = true;
    new MutationObserver(() => {
      const now = drawer.classList.contains('hidden');
      if (shut && !now) gsap.from(drawer, { xPercent: -100, duration: 0.35, ease: 'power3.out', clearProps: 'transform' });
      shut = now;
    }).observe(drawer, { attributes: true, attributeFilter: ['class'] });
  }).catch(() => {});
})();
