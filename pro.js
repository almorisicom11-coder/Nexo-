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

  document.head.insertAdjacentHTML('beforeend', '<link rel="stylesheet" href="' + CDN + 'swiper@11.1.15/swiper-bundle.min.css"><style>html{scroll-behavior:smooth}.nx-swiper{padding:16px 0 36px}.nx-swiper .swiper-slide{width:200px;background:#fff;border-radius:20px;overflow:hidden;box-shadow:0 10px 30px #0f172a26;text-align:center}.nx-swiper img{width:100%;height:230px;object-fit:cover}#nx-bar{position:fixed;left:16px;bottom:16px;z-index:35;background:#0066cc;color:#fff;border-radius:999px;padding:12px 18px;font-weight:800;font-size:14px;box-shadow:0 10px 30px #0066cc66}</style>');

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
  let last = getCartStats().count;
  new MutationObserver(() => {
    sync();
    const n = getCartStats().count;
    if (n > last && window.gsap && !calm) gsap.fromTo('#cart-badge', { scale: 1.8 }, { scale: 1, duration: 0.45, ease: 'back.out(3)' });
    last = n;
  }).observe($('total-text'), { childList: true });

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
  }

  // شريط الملابس ثلاثي الأبعاد (يبقى الشريط القديم إذا تعذّر تحميل المكتبة)
  load('swiper@11.1.15/swiper-bundle.min.js').then(() => {
    const items = state.products.filter(p => p.category === 'clothes');
    const old = $('nx-rail');
    if (!items.length || !old) return;
    const sec = document.createElement('section');
    sec.innerHTML = '<h2 class="font-extrabold text-lg">تشكيلة الملابس</h2><div class="swiper nx-swiper"><div class="swiper-wrapper">' +
      items.map(p => '<div class="swiper-slide"><img src="' + escapeHtml(p.image) + '" alt=""><div class="p-3 space-y-1"><div class="font-bold text-sm">' + escapeHtml(p.name) + '</div><div class="font-extrabold text-teal-800">' + formatPrice(p.price) + '</div><button type="button" data-open="' + escapeHtml(p.id) + '" class="w-full py-2 rounded-full bg-slate-900 text-white text-xs font-bold">عرض التفاصيل</button></div></div>').join('') +
      '</div><div class="swiper-pagination"></div></div>';
    old.parentElement.replaceWith(sec);
    new Swiper(sec.querySelector('.swiper'), {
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
    sec.addEventListener('click', e => {
      const b = e.target.closest('[data-open]');
      if (b) openProduct(b.dataset.open);
    });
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

    // ميلان ثلاثي الأبعاد عند لمس البطاقة
    grid.addEventListener('pointerdown', e => {
      const c = e.target.closest('article');
      if (!c) return;
      const r = c.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      c.style.transition = 'none';
      gsap.to(c, { rotationY: x * 14, rotationX: -y * 14, scale: 0.97, transformPerspective: 800, duration: 0.2, overwrite: 'auto' });
      const back = () => {
        removeEventListener('pointerup', back);
        removeEventListener('pointercancel', back);
        gsap.to(c, { rotationY: 0, rotationX: 0, scale: 1, duration: 0.35, overwrite: 'auto', clearProps: 'transform,transition' });
      };
      addEventListener('pointerup', back);
      addEventListener('pointercancel', back);
    });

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
