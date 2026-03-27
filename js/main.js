'use strict';

/* ============================================
   HAMBURGER / MOBILE NAV
   ============================================ */
(function () {
  const hamburger = document.getElementById('hamburger');
  const mobileNav = document.getElementById('mobileNav');
  if (!hamburger || !mobileNav) return;

  function toggleNav(open) {
    mobileNav.classList.toggle('open', open);
    hamburger.classList.toggle('open', open);
    hamburger.setAttribute('aria-expanded', open);
  }

  hamburger.addEventListener('click', () => toggleNav(!mobileNav.classList.contains('open')));

  mobileNav.querySelectorAll('.mobile-nav__link').forEach(l =>
    l.addEventListener('click', () => toggleNav(false))
  );

  document.addEventListener('click', e => {
    if (!hamburger.contains(e.target) && !mobileNav.contains(e.target))
      toggleNav(false);
  });
})();


/* ============================================
   HEADER SCROLL SHADOW
   ============================================ */
(function () {
  const header = document.getElementById('header');
  if (!header) return;
  window.addEventListener('scroll', () => {
    header.style.boxShadow = window.scrollY > 4
      ? '0 2px 16px rgba(0,0,0,0.10)'
      : '';
  }, { passive: true });
})();


/* ============================================
   GALLERY
   ============================================ */
(function () {
  const mainImg    = document.getElementById('galleryMain');
  const dotsWrap   = document.getElementById('galleryDots');
  const thumbsWrap = document.getElementById('galleryThumbs');
  const prevBtn    = document.getElementById('galleryPrev');
  const nextBtn    = document.getElementById('galleryNext');
  if (!mainImg) return;

  // Gallery data – replace src with actual Figma exports
  const images = [
    { src: 'assets/r_thumb1.png', alt: 'GTG Perfume – View 1' },
    { src: 'assets/r_thumb2.png', alt: 'GTG Perfume – View 2' },
    { src: 'assets/r_thumb3.png', alt: 'GTG Perfume – View 3' },
    { src: 'assets/r_thumb4.png', alt: 'GTG Perfume – View 4' },
    { src: 'assets/r_thumb1.png', alt: 'GTG Perfume – View 5' },
    { src: 'assets/r_thumb2.png', alt: 'GTG Perfume – View 6' },
    { src: 'assets/r_thumb3.png', alt: 'GTG Perfume – View 7' },
    { src: 'assets/r_thumb4.png', alt: 'GTG Perfume – View 8' },
  ];

  let current = 0;

  function goTo(idx) {
    current = ((idx % images.length) + images.length) % images.length;

    // Fade transition
    mainImg.style.opacity = '0';
    setTimeout(() => {
      mainImg.src = images[current].src;
      mainImg.alt = images[current].alt;
      mainImg.style.opacity = '1';
    }, 160);

    // Active dot
    dotsWrap.querySelectorAll('.gallery__dot').forEach((d, i) =>
      d.classList.toggle('active', i === current));

    // Active thumb
    thumbsWrap.querySelectorAll('.gallery__thumb').forEach((t, i) =>
      t.classList.toggle('active', i === current));
  }

  // Build dots (4 dots for first row)
  for (let i = 0; i < 4; i++) {
    const dot = document.createElement('button');
    dot.className = 'gallery__dot' + (i === 0 ? ' active' : '');
    dot.setAttribute('aria-label', `Slide ${i + 1}`);
    dot.addEventListener('click', () => goTo(i));
    dotsWrap.appendChild(dot);
  }

  // Build 8 thumbs (2 rows × 4)
  images.forEach((img, i) => {
    const div = document.createElement('div');
    div.className = 'gallery__thumb' + (i === 0 ? ' active' : '');
    const im = document.createElement('img');
    im.src = img.src; im.alt = img.alt; im.loading = 'lazy';
    div.appendChild(im);
    div.addEventListener('click', () => goTo(i));
    thumbsWrap.appendChild(div);
  });

  // Arrow buttons
  prevBtn.addEventListener('click', () => goTo(current - 1));
  nextBtn.addEventListener('click', () => goTo(current + 1));

  // Touch swipe
  let tx = 0;
  mainImg.parentElement.addEventListener('touchstart', e => { tx = e.touches[0].clientX; }, { passive: true });
  mainImg.parentElement.addEventListener('touchend', e => {
    const diff = tx - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 40) goTo(diff > 0 ? current + 1 : current - 1);
  }, { passive: true });

  // Fade CSS
  mainImg.style.transition = 'opacity 0.16s ease';
})();


/* ============================================
   SUBSCRIPTION PANELS
   – Apply exact Figma dimensions via JS only.
   – HTML & CSS are NOT modified.

   Layout from HTML:
     .simply  ← outer bordered box (contains both panels)
       label.sub-option__header  ← Single header (bare, no wrapper)
       div.divider
       #singleSubBody            ← Single expanded body
       #doubleSubOption          ← Double wrapper div
         label.sub-option__header
         #doubleSubBody

   Figma specs:
     DOUBLE active:
       #doubleSubOption  → width:610px  height:882px  border-radius:6.07px  border:1.01px solid
     SINGLE collapsed (when double active):
       .simply label (single header row) → width:609.96875px  height:56.63px
   ============================================ */
(function () {
  const singleBody   = document.getElementById('singleSubBody');
  const doubleBody   = document.getElementById('doubleSubBody');
  const doubleOption = document.getElementById('doubleSubOption');

  // The outer container that holds both panels
  const simplyBox = document.querySelector('.simply');

  // The single subscription header label (first label inside .simply)
  const singleHeader = simplyBox
    ? simplyBox.querySelector('label.sub-option__header')
    : null;

  // Divider between single header and single body
  const divider = simplyBox
    ? simplyBox.querySelector('.divider')
    : null;

  /* ------------------------------------------
     applyDoubleDimensions()
     When Double is selected:
       • doubleSubOption gets the Figma 882px card dimensions
       • singleSubBody collapses (hidden)
       • singleHeader shrinks to the collapsed 56.63px row
       • .simply height grows to accommodate
  ------------------------------------------ */
  function applyDoubleDimensions() {
    // ── Double panel: full expanded card ──
    if (doubleOption) {
      doubleOption.style.width        = '610px';
      doubleOption.style.height       = '882px';
      doubleOption.style.borderRadius = '6.07px';
      doubleOption.style.border       = '1.01px solid #B8B8B8';
      doubleOption.style.overflow     = 'hidden';
      doubleOption.style.boxSizing    = 'border-box';
    }

    // ── Double body: visible ──
    if (doubleBody) {
      doubleBody.classList.remove('sub-option__body--hidden');
      doubleBody.style.display = '';
    }

    // ── Single body: hidden ──
    if (singleBody) {
      singleBody.classList.add('sub-option__body--hidden');
      singleBody.style.display = 'none';
    }

    // ── Single header: collapse to 56.63px row ──
    if (singleHeader) {
      singleHeader.style.width   = '609.96875px';
      singleHeader.style.height  = '56.63212966918945px';
      singleHeader.style.display = 'flex';
      singleHeader.style.boxSizing = 'border-box';
    }

    // ── Divider: hide (body gone, no need) ──
    if (divider) divider.style.display = 'none';

    // ── Outer .simply box: let it grow naturally ──
    if (simplyBox) {
      simplyBox.style.height   = 'auto';
      simplyBox.style.overflow = 'visible';
    }
  }

  /* ------------------------------------------
     applySingleDimensions()
     When Single is selected:
       • singleSubBody visible, full height
       • singleHeader back to auto (natural height)
       • doubleSubOption collapses to header-only row
       • .simply back to fixed height
  ------------------------------------------ */
  function applySingleDimensions() {
    // ── Single body: visible ──
    if (singleBody) {
      singleBody.classList.remove('sub-option__body--hidden');
      singleBody.style.display = '';
    }

    // ── Single header: natural size ──
    if (singleHeader) {
      singleHeader.style.width   = '';
      singleHeader.style.height  = '';
      singleHeader.style.display = '';
      singleHeader.style.boxSizing = '';
    }

    // ── Divider: visible ──
    if (divider) divider.style.display = '';

    // ── Double panel: collapse to header-only ──
    if (doubleOption) {
      doubleOption.style.width        = '609.96875px';
      doubleOption.style.height       = '56.63212966918945px';
      doubleOption.style.borderRadius = '6.07px';
      doubleOption.style.border       = '1.01px solid #B8B8B8';
      doubleOption.style.overflow     = 'hidden';
      doubleOption.style.boxSizing    = 'border-box';
    }

    // ── Double body: hidden ──
    if (doubleBody) {
      doubleBody.classList.add('sub-option__body--hidden');
      doubleBody.style.display = 'none';
    }

    // ── Outer .simply box: restore original fixed height ──
    if (simplyBox) {
      simplyBox.style.height   = '772px';
      simplyBox.style.overflow = '';
    }
  }

  /* ------------------------------------------
     updatePanels() – called on every radio change
  ------------------------------------------ */
  function updatePanels() {
    const val = document.querySelector('input[name="purchase"]:checked')?.value;

    if (val === 'double-sub') {
      applyDoubleDimensions();
    } else {
      // 'single-sub' or any default
      applySingleDimensions();
    }
  }

  // Attach listeners
  document.querySelectorAll('input[name="purchase"]').forEach(r =>
    r.addEventListener('change', updatePanels)
  );

  // Run on load to set correct initial state (single is checked by default)
  updatePanels();
})();


/* ============================================
   ADD TO CART – DYNAMIC LINKS (9 combinations)
   ============================================ */
(function () {
  const btn = document.getElementById('addToCartBtn');
  if (!btn) return;

  const singleLinks = {
    original: 'https://shop.gtgperfumes.com/cart?sku=SS-ORIG',
    lily:     'https://shop.gtgperfumes.com/cart?sku=SS-LILY',
    rose:     'https://shop.gtgperfumes.com/cart?sku=SS-ROSE',
  };

  const doubleLinks = {
    'original-original': 'https://shop.gtgperfumes.com/cart?sku=DS-ORIG-ORIG',
    'original-lily':     'https://shop.gtgperfumes.com/cart?sku=DS-ORIG-LILY',
    'original-rose':     'https://shop.gtgperfumes.com/cart?sku=DS-ORIG-ROSE',
    'lily-original':     'https://shop.gtgperfumes.com/cart?sku=DS-LILY-ORIG',
    'lily-lily':         'https://shop.gtgperfumes.com/cart?sku=DS-LILY-LILY',
    'lily-rose':         'https://shop.gtgperfumes.com/cart?sku=DS-LILY-ROSE',
    'rose-original':     'https://shop.gtgperfumes.com/cart?sku=DS-ROSE-ORIG',
    'rose-lily':         'https://shop.gtgperfumes.com/cart?sku=DS-ROSE-LILY',
    'rose-rose':         'https://shop.gtgperfumes.com/cart?sku=DS-ROSE-ROSE',
  };

  function getVal(name) {
    return document.querySelector(`input[name="${name}"]:checked`)?.value || '';
  }

  function updateCart() {
    const purchase = getVal('purchase');
    let link = '#';

    if (purchase === 'single-sub') {
      const frag = getVal('fragrance_single') || 'original';
      link = singleLinks[frag] || '#';
    } else if (purchase === 'double-sub') {
      const f1 = getVal('fragrance_double_1') || 'original';
      const f2 = getVal('fragrance_double_2') || 'original';
      link = doubleLinks[`${f1}-${f2}`] || '#';
    }

    btn.href = link;

    // Brief scale pulse
    btn.style.transform = 'scale(0.98)';
    setTimeout(() => { btn.style.transform = ''; }, 130);
  }

  const watchNames = ['purchase', 'fragrance_single', 'fragrance_double_1', 'fragrance_double_2'];
  watchNames.forEach(name => {
    document.querySelectorAll(`input[name="${name}"]`).forEach(r =>
      r.addEventListener('change', updateCart)
    );
  });

  updateCart();
})();


/* ============================================
   ACCORDION
   ============================================ */
(function () {
  const items = document.querySelectorAll('.accordion__item');
  items.forEach(item => {
    const header = item.querySelector('.accordion__header');
    const body   = item.querySelector('.accordion__body');
    const icon   = item.querySelector('.accordion__icon');
    if (!header || !body) return;

    header.addEventListener('click', () => {
      const isOpen = item.classList.contains('accordion__item--open');

      // Close all
      items.forEach(i => {
        i.classList.remove('accordion__item--open');
        const ic = i.querySelector('.accordion__icon');
        if (ic) ic.textContent = '+';
      });

      // Toggle clicked
      if (!isOpen) {
        item.classList.add('accordion__item--open');
        if (icon) icon.textContent = '−';
      }
    });
  });
})();


/* ============================================
   COUNT-UP ANIMATION + SCROLL TRIGGER
   ============================================ */
(function () {
  function countUp(el, target, duration) {
    const start = performance.now();
    function tick(now) {
      const t = Math.min((now - start) / duration, 1);
      // ease out cubic
      const ease = 1 - Math.pow(1 - t, 3);
      el.textContent = Math.floor(ease * target);
      if (t < 1) requestAnimationFrame(tick);
      else el.textContent = target;
    }
    requestAnimationFrame(tick);
  }

  const statsSection = document.getElementById('stats');
  if (!statsSection) return;

  let animated = false;
  const observer = new IntersectionObserver(entries => {
    if (entries[0].isIntersecting && !animated) {
      animated = true;
      statsSection.querySelectorAll('.count-up').forEach(el => {
        const target = parseInt(el.getAttribute('data-target'), 10);
        countUp(el, target, 1400);
      });
    }
  }, { threshold: 0.3 });

  observer.observe(statsSection);
})();


/* ============================================
   SMOOTH SCROLL FOR ANCHOR LINKS
   ============================================ */
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    const id = a.getAttribute('href');
    if (id === '#') return;
    const target = document.querySelector(id);
    if (!target) return;
    e.preventDefault();
    const offset = parseInt(
      getComputedStyle(document.documentElement).getPropertyValue('--header-h') || '60', 10
    );
    window.scrollTo({ top: target.offsetTop - offset - 8, behavior: 'smooth' });
  });
});