/* ═══════════════════════════════════════════════════════
   EduBuds — script.js
   Learn · Grow · Shine
   ═══════════════════════════════════════════════════════ */

'use strict';

/* ── Config ─────────────────────────────────────────────
   Loaded dynamically from CMS (/api/settings) with fallback
   ─────────────────────────────────────────────────────── */
let WHATSAPP_NUMBER = '919222315006';
let CONTACT_EMAIL = 'support@edubuds.in';
window.__edubudsFlipbookShowCover = true;
var floatRotateTimer = null;

/* ── Cover Image Delivery ─────────────────────────────────
   CMS covers are uploaded at print-ish resolution (up to 1.7 MB each).
   Serve resized WebP via Vercel Image Optimization instead. Widths must
   be listed in vercel.json → images.sizes. If the optimizer is missing
   (local dev) or refuses, onerror falls back to the original file, then
   to the placeholder.
   ─────────────────────────────────────────────────────── */
const PLACEHOLDER_COVER = '/assets/placeholder-cover.svg';

function optimizedImageUrl(url, width) {
  if (!/^https:\/\/[^/]+\.public\.blob\.vercel-storage\.com\//.test(url || '') || /\.svg$/i.test(url)) return url;
  return `/_vercel/image?url=${encodeURIComponent(url)}&w=${width}&q=75`;
}
window.edubudsImageUrl = optimizedImageUrl;

window.edubudsImageFallback = function (img) {
  const original = img.dataset.original;
  img.removeAttribute('srcset');
  if (original) {
    delete img.dataset.original;
    img.src = original;
  } else {
    img.onerror = null;
    img.src = PLACEHOLDER_COVER;
  }
};

/** src/srcset/fallback attributes for a cover <img>. First width is the default src. */
function coverImgAttrs(url, widths, sizes) {
  const src = url || PLACEHOLDER_COVER;
  const optimized = optimizedImageUrl(src, widths[0]);
  let attrs = `onerror="edubudsImageFallback(this)" decoding="async"`;
  if (optimized !== src) {
    const srcset = widths.map(w => `${optimizedImageUrl(src, w)} ${w}w`).join(', ');
    attrs += ` data-original="${escapeHTML(src)}" sizes="${sizes}" srcset="${escapeHTML(srcset)}"`;
  }
  return `${attrs} src="${escapeHTML(optimized)}"`;
}

/* ── Remote Settings Loader ─────────────────────────────── */
async function loadRemoteSettings() {
  try {
    const res = await fetch('/api/settings');
    if (!res.ok) return;
    const data = await res.json();
    if (data.whatsapp_number && String(data.whatsapp_number).trim()) {
      WHATSAPP_NUMBER = String(data.whatsapp_number).replace(/\D/g, '');
      // Update any rendered whatsapp buttons
      document.querySelectorAll('a.btn-whatsapp').forEach(a => {
        try {
          const url = new URL(a.href, window.location.origin);
          const textParam = url.searchParams.get('text');
          if (textParam) {
            a.href = buildWhatsAppURL(textParam);
          }
        } catch {
          // ignore malformed URLs
        }
      });
    }
    if (data.contact_email) {
      CONTACT_EMAIL = data.contact_email.trim();
      document.querySelectorAll('a[href^="mailto:"]').forEach(a => {
        a.href = `mailto:${CONTACT_EMAIL}`;
        if (a.textContent.includes('@')) a.textContent = CONTACT_EMAIL;
      });
    }
    // The CMS title names the homepage; other pages keep their own
    if (data.site_title && location.pathname === '/') {
      document.title = data.site_title;
      window.__edubudsRefreshAges?.();
    }
    if (typeof data.flipbook_show_cover === 'boolean') {
      window.__edubudsFlipbookShowCover = data.flipbook_show_cover;
    }
  } catch {
    // Offline or static fallback — keeps running seamlessly
  }
}
loadRemoteSettings();

/* ── Utilities ──────────────────────────────────────────── */
const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

function debounce(fn, ms = 150) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), ms);
  };
}

function buildWhatsAppURL(message) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

/* ── Year ────────────────────────────────────────────────── */
const yearEl = $('#year');
if (yearEl) yearEl.textContent = new Date().getFullYear();
/* ── Theme Toggle (GSAP MorphSVG Curve Swipe Transition) ── */
(function initTheme() {
  const html = document.documentElement;
  const toggle = $('#theme-toggle');
  const STORAGE = 'edubuds-theme';

  const overlay = document.getElementById('theme-curve-overlay');
  const path = document.getElementById('theme-curve-path');
  let isTransitioning = false;

  // Fluid wave Bézier shapes across 100x100 viewBox
  const pathStart    = 'M 0 0 L 100 0 L 100 0 Q 50 0 0 0 Z';
  const pathMidEnter = 'M 0 0 L 100 0 L 100 65 Q 50 115 0 65 Z';
  const pathFull     = 'M 0 0 L 100 0 L 100 100 Q 50 100 0 100 Z';
  const pathMidExit  = 'M 0 65 Q 50 115 100 65 L 100 100 Q 50 100 0 100 Z';
  const pathEnd      = 'M 0 100 Q 50 100 100 100 L 100 100 Q 50 100 0 100 Z';

  function applyInstantTheme(next) {
    html.classList.add('theme-instant');
    html.dataset.theme = next;
    localStorage.setItem(STORAGE, next);
    void html.offsetHeight; // force reflow so tokens resolve instantly
    html.classList.remove('theme-instant');
  }

  function handleThemeToggle() {
    if (isTransitioning) return;

    const current = html.dataset.theme || 'light';
    const next = current === 'dark' ? 'light' : 'dark';

    // Fallback: If prefers-reduced-motion, or GSAP/MorphSVG not yet loaded, toggle immediately
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion || !window.gsap || !window.MorphSVGPlugin || !overlay || !path) {
      applyInstantTheme(next);
      return;
    }

    isTransitioning = true;
    window.gsap.registerPlugin(window.MorphSVGPlugin);

    // Target theme's background color (matches the user's specification)
    const targetBg = next === 'dark' ? '#0d1b2e' : '#fffdf7';

    overlay.classList.add('is-active');

    const tl = window.gsap.timeline({
      onComplete: () => {
        overlay.classList.remove('is-active');
        window.gsap.set(path, { attr: { d: pathStart } });
        isTransitioning = false;
      }
    });

    tl.set(path, { attr: { d: pathStart, fill: targetBg } })
      // Phase 1: Wave swells downward into a deep fluid curve
      .to(path, {
        duration: 0.26,
        ease: 'power2.in',
        morphSVG: pathMidEnter
      })
      // Phase 2: Fills the entire screen
      .to(path, {
        duration: 0.18,
        ease: 'power1.out',
        morphSVG: pathFull
      })
      // Exact Apex: Swap theme instantly under the fluid curtain
      .add(() => {
        applyInstantTheme(next);
      })
      // Phase 3: Wave uncovers downward from the top
      .to(path, {
        duration: 0.26,
        ease: 'power2.in',
        morphSVG: pathMidExit
      })
      // Phase 4: Collapses smoothly at bottom
      .to(path, {
        duration: 0.18,
        ease: 'power1.out',
        morphSVG: pathEnd
      });
  }

  toggle && toggle.addEventListener('click', handleThemeToggle);
})();

/* ── Mobile Menu ─────────────────────────────────────────── */
(function initMobileMenu() {
  const btn = $('#menu-toggle');
  const nav = $('#main-nav');
  if (!btn || !nav) return;

  btn.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    btn.classList.toggle('open', open);
    btn.setAttribute('aria-expanded', String(open));
  });

  // Close on any nav link click (delegated so dynamically hydrated mega-popover links work too)
  nav.addEventListener('click', (e) => {
    if (e.target.closest('a')) {
      nav.classList.remove('open');
      btn.classList.remove('open');
      btn.setAttribute('aria-expanded', 'false');
    }
  });
})();

/* ── Header scroll shadow ────────────────────────────────── */
(function initHeaderScroll() {
  const header = $('.header');
  if (!header) return;
  const cb = () => header.classList.toggle('scrolled', window.scrollY > 20);
  window.addEventListener('scroll', cb, { passive: true });
})();

/* ── Scroll Reveal ───────────────────────────────────────── */
// Global reveal observer — available to all dynamic sections
const globalRevealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      globalRevealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

(function initReveal() {
  $$('.reveal').forEach(el => globalRevealObserver.observe(el));
})();

/* ── Animated Counter ────────────────────────────────────── */
function animateStatCounter(el) {
  if (!el) return;
  if (el._countRafId) {
    cancelAnimationFrame(el._countRafId);
    el._countRafId = null;
  }

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const target = parseInt(el.dataset.count, 10) || 0;
    el.textContent = String(target);
    el._countAnimated = true;
    return;
  }

  const duration = 1200;
  const start = performance.now();

  function step(now) {
    // Always read live dataset.count so async API hydration never gets overwritten
    const target = parseInt(el.dataset.count, 10) || 0;
    const progress = Math.min((now - start) / duration, 1);
    // Ease out cubic
    const eased = 1 - Math.pow(1 - progress, 3);
    el.textContent = String(Math.round(eased * target));
    if (progress < 1) {
      el._countRafId = requestAnimationFrame(step);
    } else {
      el.textContent = String(target);
      el._countRafId = null;
      el._countAnimated = true;
    }
  }

  el._countRafId = requestAnimationFrame(step);
}

function setStatCounterValue(el, newValue) {
  if (!el) return;
  const parsed = parseInt(newValue, 10);
  if (Number.isNaN(parsed)) return;

  el.dataset.count = String(parsed);

  // If animation is in-flight, step() reads live dataset.count and converges seamlessly
  if (el._countRafId) return;

  // If already animated or visible with a number, reflect updated value immediately
  if (el._countAnimated || parseInt(el.textContent, 10) > 0) {
    el.textContent = String(parsed);
  }
}

(function initCounters() {
  const counters = $$('[data-count]');
  if (!counters.length) return;

  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateStatCounter(entry.target);
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  counters.forEach(el => io.observe(el));
})();

/* ── Hero Sparkle Particles ──────────────────────────────── */
(function initParticles() {
  const container = $('#hero-particles');
  if (!container) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const colors = ['#ffc20e', '#0878c9', '#279447', '#ef3e62', '#7c5cbf'];
  const count = window.innerWidth < 640 ? 8 : 16;

  for (let i = 0; i < count; i++) {
    const p = document.createElement('div');
    p.className = 'particle';
    const size = Math.random() * 5 + 3;
    const color = colors[Math.floor(Math.random() * colors.length)];
    const opacity = Math.random() * 0.35 + 0.15;

    Object.assign(p.style, {
      width: size + 'px',
      height: size + 'px',
      background: color,
      left: (Math.random() * 90 + 5) + '%',
      top: (Math.random() * 85 + 5) + '%',
      '--dur': (Math.random() * 4 + 4) + 's',
      '--delay': (Math.random() * 3) + 's',
      '--op': opacity,
    });

    container.appendChild(p);
  }
})();

/* ── 3D Tilt Cards ───────────────────────────────────────── */
(function initTilt() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if ('ontouchstart' in window) return; // Skip on touch devices

  const cards = $$('.strand-card');

  cards.forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = (e.clientX - cx) / (rect.width / 2);
      const dy = (e.clientY - cy) / (rect.height / 2);
      const rotX = -dy * 6;
      const rotY = dx * 6;

      card.style.transform = `translateY(-6px) rotateX(${rotX}deg) rotateY(${rotY}deg)`;
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
      card.style.transition = 'transform 0.5s cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 0.35s';
    });

    card.addEventListener('mouseenter', () => {
      card.style.transition = 'transform 0.1s linear, box-shadow 0.35s';
    });
  });
})();

/* ── Products / CMS ─────────────────────────────────────────
   Single source of truth is /api/products. First paint uses, in order:
     1. the last catalogue this browser saw (localStorage), or
     2. skeleton cards until the API answers.
   /products.json is only used if the API is unreachable. Never paint it
   first: CMS cover URLs change on re-upload and the old files are deleted.
   ─────────────────────────────────────────────────────────── */
const CATALOGUE_CACHE_KEY = 'edubuds-catalogue-v1';

function readCachedCatalogue() {
  try {
    const cached = JSON.parse(localStorage.getItem(CATALOGUE_CACHE_KEY));
    return Array.isArray(cached) && cached.length > 0 ? cached : null;
  } catch {
    return null;
  }
}

function writeCachedCatalogue(json) {
  try {
    localStorage.setItem(CATALOGUE_CACHE_KEY, json);
  } catch {
    // Storage full or blocked — next visit simply shows skeletons
  }
}

async function fetchCatalogue(url, timeoutMs) {
  // AbortSignal.timeout is missing in older Safari/Android browsers
  const signal = AbortSignal.timeout ? AbortSignal.timeout(timeoutMs) : undefined;
  const res = await fetch(url, { signal });
  if (!res.ok) throw new Error(`${url} responded with status ${res.status}`);
  const json = await res.json();
  if (!json || !Array.isArray(json.series) || json.series.length === 0) {
    throw new Error(`${url} returned an empty catalogue`);
  }
  return json.series;
}

(function initProducts() {
  const tabsEl = $('#filter-tabs');
  const gridEl = $('#products-grid');
  const labelEl = $('#series-label');
  const dotEl = $('#series-label-dot');
  const textEl = $('#series-label-text');
  const descEl = $('#series-label-desc');
  const hasCatalogueUI = Boolean(tabsEl && gridEl);

  let series = readCachedCatalogue() || [];
  let renderedJson = series.length > 0 ? JSON.stringify(series) : '';
  const urlParams = new URLSearchParams(window.location.search);
  const initialSeriesParam = urlParams.get('series');
  let pendingPreviewId = urlParams.get('preview');
  let activeId = resolveInitialId();

  function tryOpenPendingPreview() {
    if (!pendingPreviewId || !hasCatalogueUI || typeof window.openBookPreview !== 'function') return;
    for (const s of series) {
      const match = (s.books || []).find(b => b.id === pendingPreviewId);
      if (match) {
        pendingPreviewId = null;
        window.openBookPreview(match, s);
        return;
      }
    }
  }

  function resolveInitialId() {
    return initialSeriesParam && series.some(s => s.id === initialSeriesParam) ? initialSeriesParam : 'all';
  }

  async function syncProductsFromApi() {
    let next;
    let fromApi = true;
    try {
      next = await fetchCatalogue('/api/products', 10000);
    } catch (err) {
      console.warn('[EduBuds] Could not sync products from API:', err);
      if (series.length > 0) return; // keep the cached catalogue on screen
      fromApi = false;
      try {
        next = await fetchCatalogue('/products.json', 10000);
      } catch (fallbackErr) {
        console.warn('[EduBuds] Fallback catalogue unavailable:', fallbackErr);
        if (hasCatalogueUI) {
          gridEl.innerHTML = '<p class="products-error">We could not load the catalogue. Please refresh the page or contact us on WhatsApp.</p>';
        }
        return;
      }
    }

    const json = JSON.stringify(next);
    if (fromApi) writeCachedCatalogue(json);
    // Unchanged since the cached render: leave the DOM (and loaded covers) alone
    if (json === renderedJson) return;

    const isFirstRender = series.length === 0;
    series = next;
    renderedJson = json;
    // Respect a tab the visitor picked while the request was in flight
    if (isFirstRender || (activeId !== 'all' && !series.some(s => s.id === activeId))) {
      activeId = resolveInitialId();
    }
    renderCatalogue();
    updatePageFromSeries(series);
  }

  function renderCatalogue() {
    if (!hasCatalogueUI) return;
    renderTabs();
    renderGrid();
    applyFilter(activeId);
    updateLabel(activeId);
    $$('.book-card:not(.hidden)', gridEl).forEach(card => revealObserver.observe(card));
  }

  /* ── Skeleton cards while the first catalogue loads ─── */
  function renderSkeletons() {
    gridEl.innerHTML = Array.from({ length: 8 }, () => `
      <div class="book-card loading" aria-hidden="true">
        <div class="book-card-cover"></div>
        <div class="book-card-body">
          <div class="skeleton-line"></div>
          <div class="skeleton-line skeleton-line--short"></div>
        </div>
      </div>`).join('');
  }

  /* ── Render Filter Tabs ─────────────────────────────── */
  function renderTabs() {
    tabsEl.innerHTML = '';

    // "All" tab
    const allBtn = document.createElement('button');
    allBtn.className = `filter-tab ${activeId === 'all' ? 'active' : ''}`;
    allBtn.textContent = 'All Books';
    allBtn.dataset.id = 'all';
    allBtn.setAttribute('role', 'tab');
    allBtn.setAttribute('aria-selected', activeId === 'all' ? 'true' : 'false');
    allBtn.addEventListener('click', () => setActive('all'));
    tabsEl.appendChild(allBtn);

    series.forEach(s => {
      const btn = document.createElement('button');
      btn.className = `filter-tab ${activeId === s.id ? 'active' : ''}`;
      btn.textContent = s.label;
      btn.dataset.id = s.id;
      btn.setAttribute('role', 'tab');
      btn.setAttribute('aria-selected', activeId === s.id ? 'true' : 'false');
      btn.addEventListener('click', () => setActive(s.id));
      tabsEl.appendChild(btn);
    });
  }

  /* ── Update Series Label ────────────────────────────── */
  function updateLabel(id) {
    if (id === 'all') {
      dotEl.style.background = '#279447';
      textEl.textContent = 'All Books';
      descEl.textContent = 'Browse the complete EduBuds catalogue across all series.';
    } else {
      const s = series.find(x => x.id === id);
      if (!s) return;
      dotEl.style.background = s.color;
      textEl.textContent = s.label;
      descEl.textContent = s.tagline;
    }
    // Animate label in
    labelEl.classList.remove('visible');
    requestAnimationFrame(() => requestAnimationFrame(() => labelEl.classList.add('visible')));
  }

  /* ── Render All Book Cards ──────────────────────────── */
  function renderGrid() {
    gridEl.innerHTML = '';

    // The first row is above the fold: load it immediately, lazy-load the rest
    let eagerLeft = 4;
    series.forEach(s => {
      const inActiveTab = activeId === 'all' || activeId === s.id;
      s.books.forEach(book => {
        gridEl.appendChild(buildCard(book, s, inActiveTab && eagerLeft-- > 0));
      });
    });
  }

  /* ── Build Single Book Card ─────────────────────────── */
  function buildCard(book, series, eager) {
    const card = document.createElement('div');
    card.className = 'book-card reveal';
    card.setAttribute('role', 'listitem');
    card.dataset.series = series.id;

    const dimsText = (book.dimensions || '').trim();
    const rawPages = String(book.pageCount ?? book.page_count ?? '').trim();
    const pagesText = /^\d+$/.test(rawPages) ? `${rawPages} Pages` : rawPages;
    const rawPrice = String(book.price ?? '').trim();
    const isInrPrice = rawPrice && (/^\d+(?:\.\d{1,2})?$/.test(rawPrice) || /^₹/.test(rawPrice));
    const displayPrice = isInrPrice ? rawPrice.replace(/^₹\s*/, '') : rawPrice;
    const specParts = [];
    if (dimsText) {
      specParts.push(`<span class="book-spec-item" title="Book Dimensions"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 6H3a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h18a1 1 0 0 0 1-1V7a1 1 0 0 0-1-1z"/><path d="M6 6v4M10 6v2M14 6v4M18 6v2"/></svg>${escapeHTML(dimsText)}</span>`);
    }
    if (pagesText) {
      specParts.push(`<span class="book-spec-item" title="Number of Pages"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>${escapeHTML(pagesText)}</span>`);
    }
    if (displayPrice) {
      const priceIcon = isInrPrice
        ? `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 3h12"/><path d="M6 8h12"/><path d="m6 13 8.5 8"/><path d="M6 13h3"/><path d="M9 13c6.667 0 6.667-10 0-10"/></svg>`
        : `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><line x1="7" y1="7" x2="7.01" y2="7"/></svg>`;
      specParts.push(`<span class="book-spec-item book-spec-price" title="Price">${priceIcon}${escapeHTML(displayPrice)}</span>`);
    }
    const specsHtml = specParts.length
      ? `<div class="book-card-specs">${specParts.join('<span class="book-spec-divider" aria-hidden="true"></span>')}</div>`
      : '';

    const disp = typeof window.getEduBudsBookDisplay === 'function'
      ? window.getEduBudsBookDisplay(book)
      : { title: book.title || '', subtitle: book.subtitle || '' };
    const titleHtml = typeof window.formatEduBudsTitleHTML === 'function'
      ? window.formatEduBudsTitleHTML(disp.title)
      : disp.title;
    const isCompactTitle = disp.title.length >= 28;
    card.innerHTML = `
      <div class="book-card-cover" role="button" tabindex="0" aria-label="Look inside ${book.title}${book.subtitle ? ' — ' + book.subtitle : ''}">
        <img alt="${book.title}${book.subtitle ? ' — ' + book.subtitle : ''}" loading="${eager ? 'eager' : 'lazy'}"${eager ? ' fetchpriority="high"' : ''} ${coverImgAttrs(book.image, [480, 320, 640, 960], '(max-width: 480px) 92vw, (max-width: 900px) 46vw, 320px')}>
        <span class="book-series-badge" style="background:${series.color}">${series.label}</span>
        <span class="book-cover-peek" aria-hidden="true">Look Inside</span>
      </div>
      <div class="book-card-body">
        <div class="book-card-title${isCompactTitle ? ' is-compact' : ''}">${titleHtml}</div>
        ${disp.subtitle ? `<div class="book-card-subtitle">${disp.subtitle}</div>` : ''}
        <p class="book-card-desc">${book.description}</p>
        ${specsHtml}
      </div>
      <div class="book-card-footer">
        <button type="button" class="btn btn-preview" aria-label="Preview ${book.title}${book.subtitle ? ' ' + book.subtitle : ''} pages">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/>
            <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>
          </svg>
          Look Inside
        </button>
        <a
          class="btn btn-whatsapp"
          href="${buildWhatsAppURL(book.whatsappMessage)}"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Enquire about ${book.title} on WhatsApp"
        >
          ${whatsappIcon()}
          Enquire on WhatsApp
        </a>
      </div>
    `;

    const openPreview = () => {
      if (typeof window.openBookPreview === 'function') {
        window.openBookPreview(book, series);
      }
    };
    const previewBtn = card.querySelector('.btn-preview');
    const coverEl = card.querySelector('.book-card-cover');

    // Shimmer until the cover has arrived
    const coverImg = coverEl.querySelector('img');
    coverEl.classList.add('is-loading');
    coverImg.addEventListener('load', () => coverEl.classList.remove('is-loading'), { once: true });

    // Warm the first flipbook pages as soon as the visitor shows intent
    const warmPreview = () => {
      if (typeof window.preloadBookPreview === 'function') window.preloadBookPreview(book);
    };
    [coverEl, previewBtn].forEach(el => {
      el.addEventListener('pointerenter', warmPreview, { once: true });
      el.addEventListener('focus', warmPreview, { once: true });
    });

    if (previewBtn) previewBtn.addEventListener('click', openPreview);
    if (coverEl) {
      coverEl.addEventListener('click', openPreview);
      coverEl.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openPreview();
        }
      });
    }

    return card;
  }

  /* ── Filter Logic ────────────────────────────────────── */
  function applyFilter(id) {
    const cards = $$('.book-card', gridEl);
    cards.forEach(card => {
      const show = id === 'all' || card.dataset.series === id;
      card.classList.toggle('hidden', !show);
    });
  }

  /* ── Set Active Tab ──────────────────────────────────── */
  function setActive(id) {
    activeId = id;
    renderTabs();
    applyFilter(id);
    updateLabel(id);

    // Re-observe newly visible cards for reveal
    $$('.book-card:not(.hidden)', gridEl).forEach(card => {
      card.classList.remove('visible');
      revealObserver.observe(card);
    });
  }

  /* ── Reveal observer for cards ───────────────────────── */
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08 });

  /* ── Init ────────────────────────────────────────────── */
  if (hasCatalogueUI) {
    if (series.length > 0) {
      renderCatalogue();
      tryOpenPendingPreview();
    } else {
      renderSkeletons();
    }

    // Expose global series switcher for navigation on /books
    window.selectSeries = function (id) {
      setActive(id);
      const url = id === 'all' ? '/books' : `/books?series=${encodeURIComponent(id)}`;
      if (window.history && typeof window.history.replaceState === 'function') {
        window.history.replaceState(null, '', url);
      }
      const booksEl = document.getElementById('books');
      if (booksEl) {
        booksEl.scrollIntoView({ behavior: 'smooth' });
      }
    };
  }

  // Immediate render from the cached catalogue, if any (no-op on a first visit)
  updatePageFromSeries(series);

  // Background fetch live series & books from API/DB
  syncProductsFromApi().then(() => {
    tryOpenPendingPreview();
  });
})();

/* ── Approach Section: Tree of Growth & Pathway Synergy ──── */
(function initApproachSynergy() {
  const treeSvg = document.querySelector('.tree-of-growth-svg');
  const pathwaySteps = document.querySelectorAll('.pathway-step');
  if (!treeSvg || !pathwaySteps.length) return;

  pathwaySteps.forEach((step) => {
    const stepNum = step.getAttribute('data-step');
    if (!stepNum) return;

    const setHighlight = () => {
      treeSvg.classList.remove('highlight-1', 'highlight-2', 'highlight-3');
      treeSvg.classList.add(`highlight-${stepNum}`);
    };

    const clearHighlight = () => {
      treeSvg.classList.remove(`highlight-${stepNum}`);
    };

    step.addEventListener('mouseenter', setHighlight);
    step.addEventListener('mouseleave', clearHighlight);
    step.addEventListener('focus', setHighlight);
    step.addEventListener('blur', clearHighlight);

    // Mobile / touch support: tap to highlight
    step.addEventListener('click', () => {
      const activeClass = `highlight-${stepNum}`;
      if (treeSvg.classList.contains(activeClass)) {
        treeSvg.classList.remove(activeClass);
      } else {
        treeSvg.classList.remove('highlight-1', 'highlight-2', 'highlight-3');
        treeSvg.classList.add(activeClass);
      }
    });
  });

  // Entrance animation observer
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const approach = $('#approach');
    if (approach && 'IntersectionObserver' in window) {
      let animated = false;
      const io = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting && !animated) {
            animated = true;
            treeSvg.classList.add('approach-in-view');
          }
        });
      }, { threshold: 0.25 });
      io.observe(approach);
    }
  }
})();

/* ── Newsletter form ──────────────────────────────────────── */
(function initNewsletter() {
  const form = $('#subscribe-form');
  const msg = $('#form-message');
  if (!form || !msg) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const honey = form.querySelector('#website');
    if (honey && honey.value) return;

    const email = form.querySelector('#email').value.trim();
    if (!email) return;

    const submitBtn = form.querySelector('.nl-submit');
    submitBtn.textContent = 'Sending…';
    submitBtn.disabled = true;

    try {
      const res = await fetch('/api/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });

      if (res.ok) {
        msg.textContent = '✓ You\'re in! We\'ll be in touch with the good stuff.';
        msg.style.color = '#8ddd82';
        form.querySelector('#email').value = '';
      } else {
        const body = await res.json().catch(() => ({}));
        msg.textContent = body.error || 'Something went wrong. Please try again.';
        msg.style.color = '#ef3e62';
      }
    } catch {
      msg.textContent = 'Could not connect. Please check your connection and try again.';
      msg.style.color = '#ef3e62';
    } finally {
      submitBtn.textContent = 'Keep me posted →';
      submitBtn.disabled = false;
    }
  });
})();

/* ── WhatsApp Icon SVG ────────────────────────────────────── */
function whatsappIcon() {
  return `<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>
  </svg>`;
}

/* ── FAQs Accordion ─────────────────────────────────────────
   Managed independently by /faq.js
   ─────────────────────────────────────────────────────────── */

/* Keep the structured data search engines read in step with CMS edits */
window.__edubudsUpdateSchema = (type, key, value) => {
  const tag = document.querySelector('script[type="application/ld+json"]');
  if (!tag) return;
  try {
    const data = JSON.parse(tag.textContent);
    const node = (data['@graph'] || []).find((n) => n['@type'] === type);
    if (!node) return;
    node[key] = value;
    tag.textContent = JSON.stringify(data);
  } catch {
    // leave the static schema in place
  }
};

function renderMarquee(items) {
  const track = document.querySelector('.topline-track');
  if (!track) return;
  // Doubled for a seamless loop
  track.innerHTML = [...items, ...items]
    .map((item) => `<span class="topline-item">${item} <span class="dot"></span></span>`)
    .join('');
}

/* ── Dynamic Site Content Hydration ───────────────────────── */
async function syncContentFromApi() {
  try {
    const res = await fetch('/api/content');
    if (!res.ok) return;
    const json = await res.json();
    if (!json || !json.content) return;
    const c = json.content;

    // 1. Marquee: static until the catalogue loads, then rebuilt with live names and counts
    if (c.marquee && Array.isArray(c.marquee.items) && c.marquee.items.length > 0) {
      window.__edubudsMarqueeItems = c.marquee.items;
      renderMarquee(c.marquee.items);
    }

    // 2. Hero (skip stale pre-revamp DB defaults so the revamped hero copy stays intact)
    if (c.hero) {
      const isLegacyHero =
        /MORE THAN BOOKS/i.test(c.hero.eyebrow || '') ||
        /Islamic Studies\./i.test(c.hero.heading || '');
      if (!isLegacyHero) {
        const ctas = [
          ['.hero-actions .btn-primary', c.hero.ctaPrimaryText, c.hero.ctaPrimaryLink],
          ['.hero-actions .text-link', c.hero.ctaSecondaryText, c.hero.ctaSecondaryLink],
        ];
        ctas.forEach(([sel, text, link]) => {
          const a = document.querySelector(sel);
          if (a && text) a.textContent = text;
          if (a && /^(#|\/|https:\/\/)/.test(link || '')) a.setAttribute('href', link);
        });
        const heroH1 = document.querySelector('.hero-copy h1');
        if (heroH1 && c.hero.heading) heroH1.innerHTML = c.hero.heading;
        const heroP = document.querySelector('.hero-copy p');
        if (heroP && c.hero.lead) heroP.textContent = c.hero.lead;
        const heroEyebrow = document.querySelector('.hero-copy .eyebrow');
        if (heroEyebrow && c.hero.eyebrow) {
          heroEyebrow.innerHTML = `<span class="mark">✳</span> ${escapeHTML(c.hero.eyebrow)}`;
        }
        if (c.hero.trustPills && Array.isArray(c.hero.trustPills)) {
          const trustWrap = document.querySelector('.hero-trust');
          if (trustWrap) {
            trustWrap.innerHTML = c.hero.trustPills
              .map(p => `<span class="trust-pill"><span class="dot"></span> ${escapeHTML(p)}</span>`)
              .join('');
          }
        }
      }
    }

    // 3. Stats
    if (c.stats) {
      const statItems = document.querySelectorAll('.stats-bar .stat-item');
      const statsKeys = [
        { num: c.stats.stat1Num, label: c.stats.stat1Label },
        { num: c.stats.stat2Num, label: c.stats.stat2Label },
        { num: c.stats.stat3Num, label: c.stats.stat3Label },
        { num: c.stats.stat4Num, label: c.stats.stat4Label },
      ];
      statItems.forEach((el, idx) => {
        const pair = statsKeys[idx];
        if (pair && pair.num !== undefined) {
          const numEl = el.querySelector('.stat-num');
          const labelEl = el.querySelector('.stat-label');
          if (numEl) {
            setStatCounterValue(numEl, pair.num);
          }
          if (labelEl && pair.label) labelEl.textContent = pair.label;
        }
      });
    }

    // 4. Curriculum
    if (c.curriculum) {
      const curEye = document.querySelector('#curriculum .eyebrow');
      if (curEye && c.curriculum.eyebrow) curEye.innerHTML = `<span class="mark">✳</span> ${escapeHTML(c.curriculum.eyebrow)}`;
      const curHead = document.querySelector('#curriculum-heading');
      if (curHead && c.curriculum.heading) curHead.innerHTML = c.curriculum.heading;
      const curLead = document.querySelector('#curriculum .section-head > p');
      if (curLead && c.curriculum.lead) curLead.textContent = c.curriculum.lead;

      if (Array.isArray(c.curriculum.strands)) {
        const strandCards = document.querySelectorAll('.strand-card');
        strandCards.forEach((card, idx) => {
          const st = c.curriculum.strands[idx];
          if (!st) return;
          const nameEl = card.querySelector('.strand-name');
          const descEl = card.querySelector('.strand-desc');
          if (nameEl && st.name) nameEl.textContent = st.name;
          if (descEl && st.desc) descEl.textContent = st.desc;
        });
      }
    }

    // 5. Approach (Our Educational Purpose)
    if (c.approach) {
      const appEye = document.querySelector('.approach-copy .eyebrow');
      if (appEye && c.approach.eyebrow) appEye.innerHTML = `<span class="mark">✳</span> ${escapeHTML(c.approach.eyebrow)}`;
      const appHead = document.querySelector('#approach-heading');
      if (appHead && c.approach.heading) appHead.innerHTML = c.approach.heading;
      const appLead = document.querySelector('.approach-copy > p');
      if (appLead && c.approach.lead) appLead.textContent = c.approach.lead;

      if (Array.isArray(c.approach.pillars)) {
        const steps = document.querySelectorAll('.pathway-step');
        steps.forEach((step, idx) => {
          const pil = c.approach.pillars[idx];
          if (!pil) return;
          const titleEl = step.querySelector('.step-title');
          const descEl = step.querySelector('.step-desc');
          if (titleEl && pil.title) titleEl.textContent = pil.title;
          if (descEl && pil.desc) descEl.textContent = pil.desc;
        });
      }
    }

    // 6. Parents & Educators
    if (c.parents) {
      const parEye = document.querySelector('.parent-copy .eyebrow');
      if (parEye && c.parents.eyebrow) parEye.innerHTML = `<span class="mark">✳</span> ${escapeHTML(c.parents.eyebrow)}`;
      const parHead = document.querySelector('#parents-heading');
      if (parHead && c.parents.heading) parHead.innerHTML = c.parents.heading;
      const parLead = document.querySelector('.parent-copy > p');
      if (parLead && c.parents.lead) parLead.textContent = c.parents.lead;

      if (Array.isArray(c.parents.cards)) {
        const cards = document.querySelectorAll('.parent-card');
        cards.forEach((card, idx) => {
          const item = c.parents.cards[idx];
          if (!item) return;
          const h3 = card.querySelector('h3');
          const p = card.querySelector('p');
          if (h3 && item.title) h3.textContent = item.title;
          if (p && item.body) p.textContent = item.body;
        });
      }
    }

    // 7. Everything marked data-cms="section.field" in the HTML (headings may hold <br>/<em>)
    document.querySelectorAll('[data-cms]').forEach((el) => {
      const value = el.dataset.cms.split('.').reduce((o, k) => (o == null ? o : o[k]), c);
      if (typeof value !== 'string' || !value.trim()) return;
      if (/heading$/i.test(el.dataset.cms)) el.innerHTML = value;
      else el.textContent = value;
    });
    const teamList = document.getElementById('team-names');
    if (teamList && Array.isArray(c.team?.names) && c.team.names.length > 0) {
      teamList.innerHTML = c.team.names.map((n) => `<li>${escapeHTML(n)}</li>`).join('');
      window.__edubudsUpdateSchema?.('Organization', 'member', c.team.names.map((name) => ({ '@type': 'Person', name })));
    }

    // Stored counts can lag behind the catalogue, so live numbers go on last
    if (window.__edubudsSeriesData) {
      applyCatalogueCounts(window.__edubudsSeriesData);
    } else if (window.__edubudsGradeInfo) {
      applyDynamicGradesToDOM(window.__edubudsGradeInfo);
    }
  } catch {
    // Offline resilience: keep static HTML
  }
}
syncContentFromApi();

/* ── Dynamic Grade Info Extractor & DOM Hydrator ──────────── */
function extractGradeInfo(seriesData) {
  if (!seriesData || !Array.isArray(seriesData)) {
    return {
      minGrade: 1,
      maxGrade: 7,
      gradeCount: 9,
      gradeCountWord: 'nine',
      hasPrePrimer: true,
      prePrimerCount: 2,
      rangeLabel: 'Pre-Primer – Grade 7',
      rangeText: 'Pre-Primer to Grade 7',
      rangeThrough: 'Pre-Primer through Grade 7',
      statsLabel: 'Learning + Grade Levels',
      islamicSeries: null,
      orderedBooks: [],
    };
  }

  const islamicSeries = seriesData.find(s => s.id === 'islamic-studies') ||
    seriesData.find(s => /islamic\s*studies/i.test(s.label || '')) ||
    seriesData[0];

  const rawBooks = (islamicSeries && Array.isArray(islamicSeries.books)) ? islamicSeries.books : [];
  const gradeBooks = [...rawBooks].sort((a, b) => {
    const idxA = a.order_index ?? a.orderIndex ?? 0;
    const idxB = b.order_index ?? b.orderIndex ?? 0;
    return idxA - idxB;
  });

  const gradeNumbers = [];
  let prePrimerCount = 0;

  gradeBooks.forEach(b => {
    const str = `${b.subtitle || ''} ${b.title || ''} ${b.id || ''}`;
    if (/pre[-_\s]*primer/i.test(str)) {
      prePrimerCount++;
    } else {
      const m = str.match(/grade[-_\s]*(\d+)/i);
      if (m) gradeNumbers.push(parseInt(m[1], 10));
    }
  });

  const hasPrePrimer = prePrimerCount > 0;
  const minGrade = gradeNumbers.length > 0 ? Math.min(...gradeNumbers) : 1;
  const maxGrade = gradeNumbers.length > 0 ? Math.max(...gradeNumbers) : (gradeBooks.length || 8);
  const gradeCount = gradeBooks.length || (hasPrePrimer ? prePrimerCount + maxGrade : (maxGrade - minGrade + 1));

  const numWords = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen'];
  const gradeCountWord = numWords[gradeCount] || String(gradeCount);

  const rangeLabel = hasPrePrimer ? `Pre-Primer – Grade ${maxGrade}` : `Grades ${minGrade}–${maxGrade}`;
  const rangeText = hasPrePrimer ? `Pre-Primer to Grade ${maxGrade}` : `Grade ${minGrade} to Grade ${maxGrade}`;
  const rangeThrough = hasPrePrimer ? `Pre-Primer through Grade ${maxGrade}` : `Grade ${minGrade} through Grade ${maxGrade}`;
  const statsLabel = 'Learning + Grade Levels';

  return {
    minGrade,
    maxGrade,
    gradeCount,
    gradeCountWord,
    hasPrePrimer,
    prePrimerCount,
    rangeLabel,
    rangeText,
    rangeThrough,
    statsLabel,
    islamicSeries,
    orderedBooks: gradeBooks,
  };
}

// Pre-initialize global grade info (cached catalogue, else built-in defaults).
// initProducts may already have set it from the cache.
window.__edubudsGradeInfo = window.__edubudsGradeInfo || extractGradeInfo(null);

function applyDynamicGradesToDOM(info) {
  if (!info) return;
  const { minGrade, maxGrade, gradeCount, gradeCountWord, hasPrePrimer, prePrimerCount, rangeLabel, rangeText, rangeThrough, statsLabel, islamicSeries, orderedBooks } = info;

  // 1. Stats bar: grade levels counter
  const statItems = document.querySelectorAll('.stats-bar .stat-item');
  if (statItems[0]) {
    const numEl = statItems[0].querySelector('.stat-num');
    if (numEl) {
      setStatCounterValue(numEl, gradeCount);
    }
  }

  // 2. Hero Trust Pills
  const trustPills = document.querySelectorAll('.hero-trust .trust-pill');
  trustPills.forEach(pill => {
    if (/GRADES|PRE-PRIMER|LEVELS/i.test(pill.textContent)) {
      const dot = pill.querySelector('.dot');
      pill.textContent = '';
      if (dot) pill.appendChild(dot);
      pill.append(` ${rangeLabel.toUpperCase()}`);
    }
  });

  // 3. Topline Marquee
  const track = document.querySelector('.topline-track');
  if (track) {
    track.querySelectorAll('.topline-item').forEach(item => {
      item.innerHTML = item.innerHTML
        .replace(/(?:Grades?\s*\d+\s*(?:–|-|to)\s*\d+|Pre-Primer\s*(?:–|-|to)\s*Grade\s*\d+)/gi, rangeLabel);
    });
  }

  // 4. Hero Lead Description
  const heroDesc = document.querySelector('.hero-copy p');
  if (heroDesc) {
    if (hasPrePrimer) {
      heroDesc.innerHTML = heroDesc.innerHTML
        .replace(/(?:Grade\s*1|from\s+Grade\s*\d+|from\s+Pre-Primer)\s+all\s+the\s+way\s+to\s+Grade\s*\d+/gi, `from Pre-Primer all the way to Grade ${maxGrade}`)
        .replace(/(?:Grades?\s*\d+\s*(?:–|-|to)\s*\d+|Pre-Primer\s*(?:–|-|to)\s*Grade\s*\d+)/gi, rangeLabel);
    } else {
      heroDesc.innerHTML = heroDesc.innerHTML
        .replace(/(?:Grade\s*1|from\s+Grade\s*\d+)\s+all\s+the\s+way\s+to\s+Grade\s*\d+/gi, `from Grade ${minGrade} all the way to Grade ${maxGrade}`)
        .replace(/Grades?\s*\d+\s*(?:–|-|to)\s*\d+/gi, rangeLabel);
    }
  }

  // 5. Curriculum Section Lead & Journey Headline
  const curLead = document.querySelector('#curriculum .section-head > p');
  if (curLead) {
    const levelDescriptor = hasPrePrimer ? `${gradeCountWord} learning levels` : `${gradeCountWord} grades`;
    curLead.innerHTML = curLead.innerHTML
      .replace(/Across\s+all\s+(?:nine|seven|eight|ten|\d+)\s+(?:grades|learning levels)/gi, `Across all ${levelDescriptor}`)
      .replace(/Across\s+all\s+\w+\s+(?:grades|learning levels)/gi, `Across all ${levelDescriptor}`);
  }

  const journeyHead = document.querySelector('.grade-journey-copy h3');
  if (journeyHead) {
    journeyHead.textContent = `From ${rangeText}.`;
  }

  // 6. Grade Journey / Grade Finder Orbs
  const orbsContainer = document.querySelector('.grade-orbs');
  if (orbsContainer) {
    const isFinder = Boolean(orbsContainer.closest('#grade-finder'));
    const activeGrade = orbsContainer.querySelector('.grade-orb.is-active')?.dataset?.grade || 'pp1';
    orbsContainer.setAttribute('aria-label', `Learning levels: ${rangeLabel}`);
    orbsContainer.innerHTML = '';

    const createOrb = (label, gradeKey, title, isFoundation) => {
      const orb = document.createElement(isFinder ? 'button' : 'span');
      orb.className = 'grade-orb';
      if (isFoundation) orb.classList.add('grade-orb-foundation');
      orb.textContent = label;
      orb.title = title;
      if (isFinder) {
        orb.type = 'button';
        orb.dataset.grade = gradeKey;
        const isActive = gradeKey === activeGrade;
        orb.classList.toggle('is-active', isActive);
        orb.setAttribute('aria-pressed', String(isActive));
      }
      return orb;
    };

    if (orderedBooks && orderedBooks.length > 0) {
      orderedBooks.forEach(b => {
        const str = `${b.subtitle || ''} ${b.title || ''} ${b.id || ''}`;
        const ppMatch = str.match(/pre[-_\s]*primer\s*(\d*)/i);
        const grMatch = str.match(/grade[-_\s]*(\d+)/i);

        if (ppMatch) {
          const num = ppMatch[1] || '1';
          orbsContainer.appendChild(
            createOrb(`PP${num}`, `pp${num}`, b.subtitle || `Pre-Primer ${num}`.trim(), true)
          );
        } else if (grMatch) {
          orbsContainer.appendChild(
            createOrb(grMatch[1], grMatch[1], b.subtitle || `Grade ${grMatch[1]}`, false)
          );
        } else {
          const fallbackKey = (b.subtitle || b.title || '').toLowerCase().replace(/[^a-z0-9]+/g, '-');
          orbsContainer.appendChild(createOrb(b.subtitle || b.title, fallbackKey, b.title, false));
        }
      });
    } else {
      if (hasPrePrimer) {
        for (let p = 1; p <= (prePrimerCount || 2); p++) {
          orbsContainer.appendChild(createOrb(`PP${p}`, `pp${p}`, `Pre-Primer ${p}`, true));
        }
      }
      for (let g = minGrade; g <= maxGrade; g++) {
        orbsContainer.appendChild(createOrb(String(g), String(g), `Grade ${g}`, false));
      }
    }

    if (isFinder && typeof window.__refreshGradeFinder === 'function') {
      window.__refreshGradeFinder();
    }
  }

  // 7. Books Section Tagline (when Islamic Studies is selected or loaded)
  if (islamicSeries) {
    islamicSeries.tagline = String(islamicSeries.tagline || '').replace(/(?:Grades?\s*\d+\s*(?:–|-|to)\s*\d+|Pre-Primer\s*(?:–|-|to)\s*Grade\s*\d+)/i, rangeLabel);
    const descEl = document.getElementById('series-label-desc');
    const textEl = document.getElementById('series-label-text');
    if (descEl && textEl && /islamic/i.test(textEl.textContent)) {
      descEl.textContent = islamicSeries.tagline;
    }
  }

  // 8. Approach Section Milestone Seal & Pillars
  const approachSeal = document.querySelector('.approach-seal small');
  if (approachSeal) {
    approachSeal.textContent = `A Connected Continuum across ${rangeLabel}`;
  }
  const pathwaySteps = document.querySelectorAll('.pathway-step .step-desc');
  pathwaySteps.forEach(p => {
    const levelDescriptor = hasPrePrimer ? `${gradeCountWord} learning levels` : `${gradeCountWord} grades`;
    p.innerHTML = p.innerHTML
      .replace(/across\s+(?:nine|seven|eight|ten|\d+)\s+(?:grades|learning levels)/gi, `across ${levelDescriptor}`)
      .replace(/across\s+\w+\s+(?:grades|learning levels)/gi, `across ${levelDescriptor}`);
  });

  // 9. Parents & Educators Section Card 01
  const parentCards = document.querySelectorAll('.parent-cards .parent-card p');
  parentCards.forEach(p => {
    p.innerHTML = p.innerHTML
      .replace(/(?:Grade\s*1|from\s+Grade\s*\d+|Pre-Primer)\s+through\s+Grade\s*\d+/gi, rangeThrough)
      .replace(/(?:Grades?\s*\d+\s*(?:–|-|to)\s*\d+|Pre-Primer\s*(?:–|-|to)\s*Grade\s*\d+)/gi, rangeLabel);
  });

  // 10. Footer Tagline
  const footerTagline = document.querySelector('.footer-tagline');
  if (footerTagline) {
    footerTagline.innerHTML = footerTagline.innerHTML
      .replace(/(?:Grades?\s*\d+\s*(?:–|-|to)\s*\d+|Pre-Primer\s*(?:–|-|to)\s*Grade\s*\d+)/gi, rangeLabel);
  }

  // 11. Ages: Grade 8 is about 13–14, so later grades raise the upper age
  applyAgeRange(maxGrade + 6);
}

function applyAgeRange(topAge) {
  if (!(topAge > 14)) return;
  const swap = (s) => s.replace(/\b4(–| to )14\b/g, `4$1${topAge}`);
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const node = walker.currentNode;
    if (/\b4(–| to )14\b/.test(node.nodeValue)) node.nodeValue = swap(node.nodeValue);
  }
  document.title = swap(document.title);
}
window.__edubudsRefreshAges = () => applyAgeRange((window.__edubudsGradeInfo?.maxGrade || 0) + 6);

// Initial hydration on page boot
applyDynamicGradesToDOM(window.__edubudsGradeInfo);

/* ── Dynamic Page Cascade from Series Data ───────────────────────────
   Called after products are fetched from the API.
   Updates every section that depends on how many series / books exist.
   ─────────────────────────────────────────────────────────────────── */
function updatePageFromSeries(seriesData) {
  if (!seriesData || !Array.isArray(seriesData) || seriesData.length === 0) return;
  window.__edubudsSeriesData = seriesData;

  applyCatalogueCounts(seriesData);

  /* Hero float cards: dynamically render ALL series around hero logo */
  renderHeroFloatCards(seriesData);

  /* Homepage Series Showcase & Nav Mega-Popover ---------------- */
  renderSeriesShowcase(seriesData);
  renderBooksMegaPopover(seriesData);
}

/* Every number and series name on the page that comes from the catalogue */
function applyCatalogueCounts(seriesData) {
  const totalSeries = seriesData.length;
  const totalBooks = seriesData.reduce((sum, s) => sum + (s.books ? s.books.length : 0), 0);

  // Derive dynamic grade metrics from the live Islamic Studies catalogue
  const gradeInfo = extractGradeInfo(seriesData);
  window.__edubudsGradeInfo = gradeInfo;

  /* 1 — Stats bar: update "Learning + Grade Levels" and "Book series" count ---- */
  const statItems = $$('.stats-bar .stat-item');
  if (statItems[0]) {
    const numEl = statItems[0].querySelector('.stat-num');
    if (numEl) {
      setStatCounterValue(numEl, gradeInfo.gradeCount);
    }
  }
  if (statItems[1]) {
    const numEl = statItems[1].querySelector('.stat-num');
    if (numEl) {
      setStatCounterValue(numEl, totalSeries);
    }
  }
  if (statItems[2] && /title|book/i.test(statItems[2].textContent)) {
    setStatCounterValue(statItems[2].querySelector('.stat-num'), totalBooks);
  }

  /* 2 — Trust pills: update series count and grade range ----------- */
  const trustPills = $$('.hero-trust .trust-pill');
  trustPills.forEach(pill => {
    const text = pill.textContent.trim();
    if (/SERIES/i.test(text)) {
      const dot = pill.querySelector('.dot');
      pill.textContent = '';
      if (dot) pill.appendChild(dot);
      pill.append(' ' + totalSeries + ' SERIES');
    } else if (/GRADES|PRE-PRIMER|LEVELS/i.test(text)) {
      const dot = pill.querySelector('.dot');
      pill.textContent = '';
      if (dot) pill.appendChild(dot);
      pill.append(' ' + gradeInfo.rangeLabel.toUpperCase());
    }
  });

  /* 3 — Topline marquee: inject dynamic grades and series names --- */
  const seriesNames = seriesData.map(s => s.label).join(' \u00b7 ');
  const marqueeItems = window.__edubudsMarqueeItems || [
    '\u2726 \u00a0 Stories, lessons and everyday practice for young Muslims',
    `${gradeInfo.rangeLabel} \u00a0\u2022\u00a0 ${totalSeries} Series \u00a0\u2022\u00a0 Ages 4\u201314`,
    seriesNames,
    'Knowledge \u00b7 Practice \u00b7 Character',
  ];
  // The message that lists the series follows the catalogue; the rest is shown as written
  renderMarquee(marqueeItems.map((item) =>
    /Islamic Studies.*Prophet Stories/i.test(item) ? seriesNames : item.replace(/\b\d+ Series\b/i, `${totalSeries} Series`)
  ));

  /* 4 — Comprehensive dynamic DOM grade hydration ----------------- */
  applyDynamicGradesToDOM(gradeInfo);
}

function renderHeroFloatCards(seriesData) {
  const container = document.getElementById('hero-float-cards');
  const heroVisual = container ? container.closest('.hero-visual') : null;
  const previewCard = document.getElementById('planet-preview-card');
  if (!container || !Array.isArray(seriesData) || seriesData.length === 0) return;

  if (floatRotateTimer) {
    clearInterval(floatRotateTimer);
    floatRotateTimer = null;
  }
  if (window.__edubudsOrbitTween) {
    if (typeof gsap !== 'undefined') gsap.killTweensOf(window.__edubudsOrbitTween);
    window.__edubudsOrbitTween.kill();
    window.__edubudsOrbitTween = null;
  }
  if (window.__edubudsOrbitCoreTweens && Array.isArray(window.__edubudsOrbitCoreTweens)) {
    window.__edubudsOrbitCoreTweens.forEach(t => {
      if (typeof gsap !== 'undefined') gsap.killTweensOf(t);
      t.kill();
    });
    window.__edubudsOrbitCoreTweens = [];
  }

  const ppcCover = document.getElementById('ppc-cover');
  const ppcDot = document.getElementById('ppc-dot');
  const ppcSeries = document.getElementById('ppc-series');
  const ppcTitle = document.getElementById('ppc-book-title');
  const ppcSub = document.getElementById('ppc-book-sub');

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isTouchMode = () => window.matchMedia('(hover: none)').matches || window.innerWidth <= 760;

  let hideTimer = null;
  let activePlanet = null;
  let orbitTween = null;
  const orbitCoreTweens = [];

  function pickFeaturedBook(s) {
    const books = Array.isArray(s.books) ? s.books : [];
    if (books.length === 0) {
      return {
        title: s.label || 'EduBuds Series',
        subtitle: s.tagline || 'Book series',
        image: '/assets/placeholder-cover.svg',
      };
    }
    return books.find(b => b.image && !b.image.includes('placeholder')) || books[0];
  }

  function pauseOrbit() {
    container.classList.add('is-paused');
    if (typeof gsap !== 'undefined') {
      if (orbitTween) gsap.to(orbitTween, { timeScale: 0, duration: 0.35, ease: 'power2.out', overwrite: true });
      orbitCoreTweens.forEach(t => gsap.to(t, { timeScale: 0, duration: 0.35, ease: 'power2.out', overwrite: true }));
    }
  }

  function resumeOrbit() {
    container.classList.remove('is-paused');
    if (typeof gsap !== 'undefined') {
      if (orbitTween) gsap.to(orbitTween, { timeScale: 1, duration: 0.5, ease: 'power2.inOut', overwrite: true });
      orbitCoreTweens.forEach(t => gsap.to(t, { timeScale: 1, duration: 0.5, ease: 'power2.inOut', overwrite: true }));
    }
  }

  function positionPreviewCard(planetEl) {
    if (!previewCard || !heroVisual || !planetEl) return;
    const hvRect = heroVisual.getBoundingClientRect();
    const plRect = planetEl.getBoundingClientRect();
    const cardW = previewCard.offsetWidth || 252;
    const cardH = previewCard.offsetHeight || 110;

    const planetCenterX = plRect.left - hvRect.left + plRect.width / 2;
    const planetCenterY = plRect.top - hvRect.top + plRect.height / 2;
    const planetRadius = plRect.height / 2;

    // Place card cleanly above the planet with a small 14px gap; flip below if near top
    let left = planetCenterX - cardW / 2;
    let top = planetCenterY - planetRadius - cardH - 14;
    if (top < 8) {
      top = planetCenterY + planetRadius + 14;
    }

    // Clamp cleanly within heroVisual bounds
    const maxLeft = Math.max(8, hvRect.width - cardW - 8);
    const maxTop = Math.max(8, hvRect.height - cardH - 8);
    left = Math.min(maxLeft, Math.max(8, left));
    top = Math.min(maxTop, Math.max(8, top));

    previewCard.style.left = `${Math.round(left)}px`;
    previewCard.style.top = `${Math.round(top)}px`;
  }

  function showPreview(s, planetEl) {
    if (!previewCard) return;
    clearTimeout(hideTimer);

    if (activePlanet === planetEl && !previewCard.hidden && previewCard.classList.contains('is-visible')) {
      pauseOrbit();
      return;
    }

    if (activePlanet && activePlanet !== planetEl) {
      activePlanet.classList.remove('is-active');
    }
    activePlanet = planetEl;
    planetEl.classList.add('is-active');
    pauseOrbit();

    const book = pickFeaturedBook(s);
    const accent = s.color || '#0878c9';
    const bCount = Array.isArray(s.books) ? s.books.length : 0;
    const countText = bCount > 0 ? (bCount === 1 ? '1 book' : `${bCount} books`) : '';
    const subParts = [book.subtitle, countText].filter(Boolean);

    if (ppcCover) {
      ppcCover.src = book.image || '/assets/placeholder-cover.svg';
      ppcCover.alt = book.title || s.label || 'EduBuds book';
      ppcCover.onerror = () => {
        ppcCover.onerror = null;
        ppcCover.src = '/assets/placeholder-cover.svg';
      };
    }
    if (ppcDot) ppcDot.style.background = accent;
    if (ppcSeries) ppcSeries.textContent = s.label || 'Series';
    if (ppcTitle) ppcTitle.textContent = book.title || s.label || 'EduBuds';
    if (ppcSub) ppcSub.textContent = subParts.join(' · ');

    previewCard.href = `/books?series=${encodeURIComponent(s.id)}`;
    previewCard.style.setProperty('--ppc-accent', accent);
    previewCard.hidden = false;
    positionPreviewCard(planetEl);
    requestAnimationFrame(() => previewCard.classList.add('is-visible'));
  }

  function hidePreview(immediate = false) {
    if (!previewCard) return;
    clearTimeout(hideTimer);
    const runHide = () => {
      previewCard.classList.remove('is-visible');
      if (activePlanet) {
        activePlanet.classList.remove('is-active');
        activePlanet = null;
      }
      resumeOrbit();
      setTimeout(() => {
        if (!previewCard.classList.contains('is-visible')) {
          previewCard.hidden = true;
        }
      }, 180);
    };
    if (immediate) runHide();
    else hideTimer = setTimeout(runHide, 280);
  }

  window.__edubudsOrbitCtrl = {
    pauseOrbit,
    resumeOrbit,
    hidePreview,
    cancelHide: () => clearTimeout(hideTimer),
  };

  // Build orbit DOM
  container.innerHTML = '';
  const track = document.createElement('div');
  track.className = 'orbit-track';
  track.setAttribute('aria-hidden', 'true');
  container.appendChild(track);

  const rotator = document.createElement('div');
  rotator.className = 'orbit-rotator';
  container.appendChild(rotator);

  const hint = document.createElement('div');
  hint.className = 'orbit-hint';
  hint.setAttribute('aria-hidden', 'true');
  hint.textContent = isTouchMode() ? 'Tap an orb to preview books' : 'Hover an orb to preview books';
  container.appendChild(hint);

  const dismissHint = () => hint.classList.add('is-dismissed');

  const total = seriesData.length;
  const slots = [];
  seriesData.forEach((s, idx) => {
    const angle = (360 / total) * idx - 35;
    const accent = s.color || '#0878c9';

    const arm = document.createElement('div');
    arm.className = 'orbit-arm';
    arm.style.setProperty('--arm-angle', `${angle}deg`);

    const slot = document.createElement('div');
    slot.className = 'orbit-planet-slot';
    slot.style.setProperty('--counter-start', `${-angle}deg`);
    slots.push({ slot, angle });

    const planet = document.createElement('button');
    planet.type = 'button';
    planet.className = 'orbit-planet';
    planet.style.setProperty('--planet-color', accent);
    planet.style.setProperty('--ping-delay', `${(idx * 0.85).toFixed(2)}s`);
    planet.setAttribute('aria-label', `Explore ${s.label}`);
    planet.dataset.series = s.id;
    planet.innerHTML = `
      <span class="orbit-planet-pulse" aria-hidden="true"></span>
      <span class="orbit-planet-core" aria-hidden="true">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/>
          <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>
        </svg>
      </span>
    `;

    planet.addEventListener('mouseenter', () => {
      if (!isTouchMode()) {
        dismissHint();
        showPreview(s, planet);
      }
    });
    planet.addEventListener('mouseleave', (e) => {
      if (isTouchMode()) return;
      if (previewCard && (e.relatedTarget === previewCard || previewCard.contains(e.relatedTarget))) return;
      hidePreview(false);
    });
    planet.addEventListener('focus', () => {
      dismissHint();
      showPreview(s, planet);
    });
    planet.addEventListener('blur', (e) => {
      if (previewCard && e.relatedTarget === previewCard) return;
      hidePreview(false);
    });
    planet.addEventListener('click', (e) => {
      dismissHint();
      if (isTouchMode()) {
        if (activePlanet === planet && previewCard && !previewCard.hidden) {
          window.location.href = `/books?series=${encodeURIComponent(s.id)}`;
        } else {
          e.preventDefault();
          showPreview(s, planet);
        }
      } else {
        window.location.href = `/books?series=${encodeURIComponent(s.id)}`;
      }
    });

    slot.appendChild(planet);
    arm.appendChild(slot);
    rotator.appendChild(arm);
  });

  if (previewCard && !previewCard.dataset.bound) {
    previewCard.dataset.bound = 'true';
    previewCard.addEventListener('mouseenter', () => {
      window.__edubudsOrbitCtrl?.cancelHide();
      window.__edubudsOrbitCtrl?.pauseOrbit();
    });
    previewCard.addEventListener('mousemove', () => {
      window.__edubudsOrbitCtrl?.cancelHide();
    });
    previewCard.addEventListener('mouseleave', (e) => {
      if (isTouchMode()) return;
      if (container.contains(e.relatedTarget)) return;
      window.__edubudsOrbitCtrl?.hidePreview(false);
    });
    document.addEventListener('click', (e) => {
      if (!previewCard.hidden && !container.contains(e.target) && !previewCard.contains(e.target)) {
        window.__edubudsOrbitCtrl?.hidePreview(true);
      }
    });
  }

  if (!prefersReduced && typeof gsap !== 'undefined') {
    orbitTween = gsap.to(rotator, {
      rotation: 360,
      duration: 34,
      ease: 'none',
      repeat: -1,
    });
    window.__edubudsOrbitTween = orbitTween;
    slots.forEach(({ slot, angle }) => {
      gsap.set(slot, { xPercent: -50, yPercent: -50, rotation: -angle });
      const ct = gsap.to(slot, {
        rotation: `-=${360}`,
        duration: 34,
        ease: 'none',
        repeat: -1,
      });
      orbitCoreTweens.push(ct);
    });
    window.__edubudsOrbitCoreTweens = orbitCoreTweens;
  } else if (!prefersReduced) {
    rotator.classList.add('is-css-orbit');
    slots.forEach(({ slot }) => slot.classList.add('is-css-counter'));
  }

  // Cohesive 3D parallax tilt for center medallion & orbiting orbs
  if (heroVisual && !prefersReduced && !isTouchMode() && !heroVisual.dataset.tiltBound) {
    heroVisual.dataset.tiltBound = 'true';
    heroVisual.addEventListener('pointermove', (e) => {
      if (e.pointerType && e.pointerType !== 'mouse') return;
      const rect = heroVisual.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;
      heroVisual.style.setProperty('--tilt-x', `${(-ny * 9).toFixed(2)}deg`);
      heroVisual.style.setProperty('--tilt-y', `${(nx * 9).toFixed(2)}deg`);
    });
    heroVisual.addEventListener('pointerleave', () => {
      heroVisual.style.setProperty('--tilt-x', '0deg');
      heroVisual.style.setProperty('--tilt-y', '0deg');
    });
  }
}

function escapeHTML(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}


function getSeriesCountLabel(s) {
  const count = Array.isArray(s.books) ? s.books.length : 0;
  if (count === 0) return 'Series';
  return count === 1 ? '1 book' : `${count} books`;
}

function getSeriesPreviewThumbs(s, maxCount = 3) {
  const books = Array.isArray(s.books) ? s.books : [];
  if (books.length === 0) return ['/assets/placeholder-cover.svg'];
  return books.slice(0, maxCount).map(b => b.image || '/assets/placeholder-cover.svg');
}

function renderSeriesShowcase(seriesData) {
  const grid = document.getElementById('series-showcase-grid');
  if (!grid || !Array.isArray(seriesData)) return;

  grid.innerHTML = '';

  seriesData.forEach((s, idx) => {
    const thumbs = getSeriesPreviewThumbs(s, 3);
    const countLabel = getSeriesCountLabel(s);
    const accent = s.color || '#0878c9';
    const href = `/books?series=${encodeURIComponent(s.id)}`;

    const fanHtml = thumbs
      .map(
        (src, i) => `
          <div class="showcase-fan-book showcase-fan-book--${i + 1}" style="--fan-total:${thumbs.length}">
            <img alt="${escapeHTML(s.label)} cover ${i + 1}" loading="lazy" ${coverImgAttrs(src, [160, 320], '96px')}>
          </div>
        `
      )
      .join('');

    const card = document.createElement('a');
    card.href = href;
    card.className = `showcase-card reveal visible reveal-delay-${Math.min(idx + 1, 3)}`;
    card.style.setProperty('--series-accent', accent);
    card.innerHTML = `
      <div class="showcase-fan" aria-hidden="true">${fanHtml}</div>
      <div class="showcase-card-body">
        <div class="showcase-card-meta">
          <span class="showcase-dot" style="background:${escapeHTML(accent)}"></span>
          <span class="showcase-count">${escapeHTML(countLabel)}</span>
        </div>
        <h3 class="showcase-card-title">${escapeHTML(s.label)}</h3>
        ${s.id === 'islamic-studies' ? '<span class="showcase-nep">NEP ALIGNED</span>' : ''}
        ${s.tagline ? `<div class="showcase-card-tagline">${escapeHTML(s.tagline)}</div>` : ''}
        ${s.description ? `<p class="showcase-card-desc">${escapeHTML(s.description)}</p>` : ''}
        <span class="showcase-card-link">Explore series →</span>
      </div>
    `;

    grid.appendChild(card);
  });
}

function renderBooksMegaPopover(seriesData) {
  const grid = document.getElementById('books-mega-grid');
  if (!grid || !Array.isArray(seriesData)) return;

  grid.innerHTML = seriesData
    .map((s) => {
      const thumb = getSeriesPreviewThumbs(s, 1)[0];
      const countLabel = getSeriesCountLabel(s);
      const accent = s.color || '#0878c9';
      const meta = s.tagline
        ? `${s.tagline.split('—')[0].trim()} · ${countLabel}`
        : countLabel;
      return `
        <a class="nav-mega-card" href="/books?series=${encodeURIComponent(s.id)}" data-series="${escapeHTML(s.id)}">
          <img class="nav-mega-thumb" alt="${escapeHTML(s.label)}" loading="lazy" ${coverImgAttrs(thumb, [160], '44px')}>
          <div class="nav-mega-info">
            <div class="nav-mega-title">
              <span class="nav-mega-dot" style="background:${escapeHTML(accent)}"></span>
              <span>${escapeHTML(s.label)}</span>
            </div>
            <div class="nav-mega-meta">${escapeHTML(meta)}</div>
          </div>
        </a>
      `;
    })
    .join('');
}

(function initBooksNavPopover() {
  const dropdown = document.getElementById('nav-books-dropdown');
  if (!dropdown) return;

  const trigger = dropdown.querySelector('.nav-dropdown-trigger');
  let closeTimer = null;

  function setOpen(open) {
    dropdown.classList.toggle('is-open', open);
    if (trigger) trigger.setAttribute('aria-expanded', open ? 'true' : 'false');
  }

  dropdown.addEventListener('mouseenter', () => {
    if (window.innerWidth <= 960) return;
    clearTimeout(closeTimer);
    setOpen(true);
  });

  dropdown.addEventListener('mouseleave', () => {
    if (window.innerWidth <= 960) return;
    clearTimeout(closeTimer);
    closeTimer = setTimeout(() => setOpen(false), 140);
  });

  dropdown.addEventListener('focusin', () => {
    if (window.innerWidth <= 960) return;
    clearTimeout(closeTimer);
    setOpen(true);
  });

  dropdown.addEventListener('focusout', (e) => {
    if (window.innerWidth <= 960) return;
    if (!dropdown.contains(e.relatedTarget)) {
      setOpen(false);
    }
  });

  dropdown.addEventListener('click', (e) => {
    const card = e.target.closest('.nav-mega-card[data-series]');
    if (!card) return;
    if (typeof window.selectSeries === 'function') {
      e.preventDefault();
      window.selectSeries(card.dataset.series);
      setOpen(false);
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && dropdown.classList.contains('is-open')) {
      setOpen(false);
      if (trigger) trigger.focus();
    }
  });
})();


/* ── Why EduBuds: before / after switch ────────────────── */
(function initWhySwitch() {
  const sw = document.querySelector('.why-switch');
  const grid = document.getElementById('why-grid');
  if (!sw || !grid) return;
  const buttons = sw.querySelectorAll('.why-switch-btn');
  const setMode = (mode) => {
    sw.dataset.mode = mode;
    grid.dataset.mode = mode;
    buttons.forEach((b) => {
      const on = b.dataset.mode === mode;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-pressed', String(on));
    });
  };
  buttons.forEach((b) => b.addEventListener('click', () => setMode(b.dataset.mode)));
  setMode('after');
})();

/* ── Grade Finder ───────────────── */
(function initGradeFinder() {
  const finder = document.getElementById('grade-finder');
  if (!finder) return;

  const GRADES = {
    pp1: {
      label: 'Pre-Primer 1',
      stage: 'Little Sprouts',
      age: 'Ages 4–5',
      books: ['Islamic Studies — Pre-Primer 1', 'Prophet Stories Series', '20 Hadith for Kids'],
      learn: [
        'Recognise Allah as the loving Creator of everything around them',
        'Learn gentle first words like Bismillah, Alhamdulillah and Assalamu Alaikum',
        'Practise kindness, sharing and loving the Prophet ﷺ through short stories',
      ],
    },
    pp2: {
      label: 'Pre-Primer 2',
      stage: 'Little Sprouts',
      age: 'Ages 5–6',
      books: ['Islamic Studies — Pre-Primer 2', 'Prophet Stories Series', '20 Hadith for Kids'],
      learn: [
        'Build simple everyday habits around gratitude, cleanliness and respect',
        'Memorise short daily du’as for waking up, eating and sleeping',
        'Explore foundational Islamic values through colourful picture-led lessons',
      ],
    },
    '1': {
      label: 'Grade 1',
      stage: 'Little Explorers',
      age: 'Ages 6–7',
      books: ['Islamic Studies — Grade 1', 'Prophet Stories Series', '20 Hadith for Kids'],
      learn: [
        'Get to know Allah as the Creator who loves and cares for them',
        "Learn short du'as for eating, sleeping and leaving home",
        'Practise kindness, sharing and saying salaam',
      ],
    },
    '2': {
      label: 'Grade 2',
      stage: 'Little Explorers',
      age: 'Ages 7–8',
      books: ['Islamic Studies — Grade 2', 'Prophet Stories Series', '20 Hadith for Kids'],
      learn: [
        'Discover the Five Pillars through simple, everyday examples',
        'Learn how to make wudu step by step',
        'Meet the first Prophets through gentle stories',
      ],
    },
    '3': {
      label: 'Grade 3',
      stage: 'Curious Learners',
      age: 'Ages 8–9',
      books: ['Islamic Studies — Grade 3', 'Prophet Stories Series', '20 Hadith for Kids'],
      learn: [
        'Understand why and how we pray salah',
        'Explore the beautiful names of Allah',
        'Build manners for the masjid, home and classroom',
      ],
    },
    '4': {
      label: 'Grade 4',
      stage: 'Curious Learners',
      age: 'Ages 9–10',
      books: ['Islamic Studies — Grade 4', 'Prophet Stories Series', '20 Hadith for Kids'],
      learn: [
        'Learn about the angels, the books and the messengers',
        'Study short surahs with their simple meanings',
        'Walk through the early life of the Prophet ﷺ',
      ],
    },
    '5': {
      label: 'Grade 5',
      stage: 'Confident Doers',
      age: 'Ages 10–11',
      books: ['Islamic Studies — Grade 5', '20 Hadith for Kids'],
      learn: [
        'Connect fasting, charity and Ramadan to real life',
        'Learn from the Companions and their courage',
        "Make du'a a natural habit in hard and happy moments",
      ],
    },
    '6': {
      label: 'Grade 6',
      stage: 'Confident Doers',
      age: 'Ages 11–12',
      books: ['Islamic Studies — Grade 6'],
      learn: [
        'Deepen understanding of tawheed and why it matters',
        "Explore the Prophet's ﷺ character as a role model",
        'Introduce tafseer of selected surahs',
      ],
    },
    '7': {
      label: 'Grade 7',
      stage: 'Thoughtful Seekers',
      age: 'Ages 12–13',
      books: ['Islamic Studies — Grade 7'],
      learn: [
        'Ask big questions and find answers in the Qur’an and Sunnah',
        'Learn the history of Islamic civilisation',
        'Navigate friendships and choices with Islamic values',
      ],
    },
    '8': {
      label: 'Grade 8',
      stage: 'Shining Leaders',
      age: 'Ages 13–14',
      books: ['Islamic Studies — Grade 8'],
      learn: [
        'Understand the purpose of worship beyond the rituals',
        'Study biographies of great Muslim scholars and leaders',
        'Practise honesty, responsibility and leadership at home and school',
      ],
    },
  };

  const panel = document.getElementById('gf-panel');
  const stageEl = document.getElementById('gf-stage');
  const ageEl = document.getElementById('gf-age');
  const listEl = document.getElementById('gf-list');
  const booksEl = document.getElementById('gf-books');
  const ctaEl = document.getElementById('gf-cta');

  let currentGrade = 'pp1';

  // Grades added in the CMS without copy above still work, using the book's own description
  const describeFromCatalogue = (key) => {
    const book = (window.__edubudsGradeInfo?.orderedBooks || []).find((b) =>
      new RegExp(`grade[-_\\s]*${key}\\b`, 'i').test(`${b.subtitle || ''} ${b.title || ''} ${b.id || ''}`)
    );
    const n = parseInt(key, 10);
    if (!book || !n) return null;
    return {
      label: `Grade ${n}`,
      stage: 'Shining Leaders',
      age: `Ages ${n + 5}–${n + 6}`,
      books: [`Islamic Studies — Grade ${n}`],
      learn: [book.description || 'Continue the Islamic Studies journey at a deeper level'],
    };
  };

  const select = (g) => {
    const key = String(g || '').toLowerCase();
    const d = GRADES[key] || describeFromCatalogue(key);
    if (!d) return;
    currentGrade = key;

    const orbs = finder.querySelectorAll('.grade-orb');
    orbs.forEach((o) => {
      const on = (o.dataset.grade || '').toLowerCase() === key;
      o.classList.toggle('is-active', on);
      o.setAttribute('aria-pressed', String(on));
    });

    if (stageEl) stageEl.textContent = d.stage;
    if (ageEl) ageEl.textContent = `${d.label} · ${d.age}`;
    if (listEl) listEl.innerHTML = d.learn.map((l) => `<li>${escapeHTML(l)}</li>`).join('');
    if (booksEl) booksEl.innerHTML = d.books.map((b) => `<li>${escapeHTML(b)}</li>`).join('');
    if (ctaEl) {
      const msg = `Assalamu Alaikum! My child is in ${d.label}. Which EduBuds books would you recommend?`;
      ctaEl.href = buildWhatsAppURL(msg);
      ctaEl.textContent = `Ask about ${d.label} books ↗`;
    }
    if (panel) {
      panel.classList.remove('is-switching');
      void panel.offsetWidth;
      panel.classList.add('is-switching');
    }
  };

  finder.addEventListener('click', (e) => {
    const orb = e.target.closest('.grade-orb[data-grade]');
    if (!orb || !finder.contains(orb)) return;
    select(orb.dataset.grade);
  });

  window.__refreshGradeFinder = () => select(currentGrade);
  select('pp1');
})();

/* ── Scroll-to-Top Progress Ring & Micro-Sling ───────────── */
(function initScrollToTop() {
  if (document.getElementById('eb-scroll-top')) return;

  const RADIUS = 22;
  const CIRCUMFERENCE = 2 * Math.PI * RADIUS;
  const SHOW_THRESHOLD = 280;
  const reducedMotion = Boolean(
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );

  const btn = document.createElement('button');
  btn.id = 'eb-scroll-top';
  btn.type = 'button';
  btn.className = 'eb-scroll-top';
  btn.setAttribute('aria-label', 'Scroll back to top');
  btn.title = 'Back to top (tap or pull down)';
  btn.innerHTML = `
    <span class="eb-scroll-anchor" aria-hidden="true"></span>
    <svg class="eb-scroll-tether" viewBox="-40 -40 130 130" aria-hidden="true">
      <line x1="25" y1="25" x2="25" y2="25"></line>
    </svg>
    <span class="eb-scroll-knob">
      <svg class="eb-scroll-ring" viewBox="0 0 52 52" aria-hidden="true">
        <defs>
          <linearGradient id="eb-scroll-grad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#0878c9"></stop>
            <stop offset="100%" stop-color="#279447"></stop>
          </linearGradient>
        </defs>
        <circle class="eb-scroll-ring-track" cx="26" cy="26" r="${RADIUS}"></circle>
        <circle class="eb-scroll-ring-fill" cx="26" cy="26" r="${RADIUS}"
          stroke-dasharray="${CIRCUMFERENCE.toFixed(2)}"
          stroke-dashoffset="${CIRCUMFERENCE.toFixed(2)}"></circle>
      </svg>
      <svg class="eb-scroll-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor"
        stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <line x1="12" y1="19" x2="12" y2="5"></line>
        <polyline points="5 12 12 5 19 12"></polyline>
      </svg>
    </span>
  `;

  document.body.appendChild(btn);

  const knob = btn.querySelector('.eb-scroll-knob');
  const ringFill = btn.querySelector('.eb-scroll-ring-fill');
  const tetherLine = btn.querySelector('.eb-scroll-tether line');

  let maxScroll = 1;
  let ticking = false;

  function recalcBounds() {
    maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  }

  function updateScrollState() {
    ticking = false;
    const y = window.scrollY || window.pageYOffset || 0;
    const ratio = Math.min(1, Math.max(0, y / maxScroll));
    const offset = CIRCUMFERENCE * (1 - ratio);
    if (ringFill) ringFill.style.strokeDashoffset = offset.toFixed(2);
    btn.classList.toggle('is-visible', y > SHOW_THRESHOLD);
    btn.classList.toggle('is-modal-hidden', document.body.style.overflow === 'hidden');
  }

  function onScroll() {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(updateScrollState);
    }
  }

  recalcBounds();
  updateScrollState();

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', () => {
    recalcBounds();
    onScroll();
  }, { passive: true });

  if ('ResizeObserver' in window) {
    new ResizeObserver(() => {
      recalcBounds();
      onScroll();
    }).observe(document.documentElement);
  }

  if ('MutationObserver' in window) {
    new MutationObserver(() => {
      btn.classList.toggle('is-modal-hidden', document.body.style.overflow === 'hidden');
    }).observe(document.body, { attributes: true, attributeFilter: ['style'] });
  }

  function triggerScrollTop() {
    if (!reducedMotion) {
      btn.classList.remove('is-launching');
      void btn.offsetWidth;
      btn.classList.add('is-launching');
    }
    window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
  }

  // Upward/inward micro-sling gesture + crisp tap/click fallback
  let pointerId = null;
  let startX = 0;
  let startY = 0;
  let pullDx = 0;
  let pullDy = 0;
  let didDrag = false;
  let suppressNextClick = false;

  function resetKnobPosition() {
    btn.classList.remove('is-pulling');
    if (tetherLine) {
      tetherLine.setAttribute('x2', '25');
      tetherLine.setAttribute('y2', '25');
    }
    if (window.gsap && !reducedMotion && (pullDx !== 0 || pullDy !== 0)) {
      window.gsap.to(knob, {
        x: 0,
        y: 0,
        duration: 0.45,
        ease: 'elastic.out(1.1, 0.55)',
        clearProps: 'transform',
      });
    } else if (knob) {
      knob.style.transform = '';
    }
    pullDx = 0;
    pullDy = 0;
  }

  if (!reducedMotion) {
    btn.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      pointerId = e.pointerId;
      startX = e.clientX;
      startY = e.clientY;
      pullDx = 0;
      pullDy = 0;
      didDrag = false;
      try { btn.setPointerCapture(pointerId); } catch (_) {}
      if (window.gsap) window.gsap.killTweensOf(knob);
    });

    btn.addEventListener('pointermove', (e) => {
      if (pointerId !== e.pointerId) return;
      const deltaY = e.clientY - startY;
      const rawDy = deltaY * 0.55;

      if (!didDrag && deltaY > 5) {
        didDrag = true;
        btn.classList.add('is-pulling');
      }
      if (!didDrag) return;

      // Clamp strictly to downward slingshot pull
      pullDx = 0;
      pullDy = Math.max(0, Math.min(36, rawDy));

      if (knob) {
        knob.style.transform = `translate3d(0px, ${pullDy.toFixed(1)}px, 0)`;
      }
      if (tetherLine) {
        tetherLine.setAttribute('x2', '25');
        tetherLine.setAttribute('y2', (25 + pullDy).toFixed(1));
      }
    });

    const endDrag = (e) => {
      if (pointerId !== e.pointerId) return;
      try { btn.releasePointerCapture(pointerId); } catch (_) {}
      pointerId = null;

      if (didDrag) {
        suppressNextClick = true;
        const pullDist = Math.hypot(pullDx, pullDy);
        resetKnobPosition();
        if (pullDist >= 10) {
          triggerScrollTop();
        }
        setTimeout(() => { suppressNextClick = false; }, 60);
      }
    };

    btn.addEventListener('pointerup', endDrag);
    btn.addEventListener('pointercancel', endDrag);
  }

  btn.addEventListener('click', (e) => {
    if (suppressNextClick) {
      e.preventDefault();
      return;
    }
    triggerScrollTop();
  });
})();

/* ----------------------------------------------------------
   Circular & Editorial Illustration Carousels (Hero + Story)
   ---------------------------------------------------------- */
(function initIllustrationCarousels() {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isTouchDevice = () => window.matchMedia('(hover: none)').matches || window.innerWidth <= 760;

  function setupCarousel(stageId, options = {}) {
    const stage = document.getElementById(stageId);
    if (!stage) return;

    const slides = Array.from(stage.querySelectorAll('.hero-carousel-slide'));
    const dots = Array.from(stage.querySelectorAll('.hero-carousel-dot'));
    const hoverTarget = options.hoverSelector ? stage.closest(options.hoverSelector) : stage;

    if (options.enableTilt && !reducedMotion && !isTouchDevice() && !stage.dataset.tiltBound) {
      stage.dataset.tiltBound = 'true';
      const tiltTarget = hoverTarget || stage;
      tiltTarget.addEventListener('pointermove', (e) => {
        if (e.pointerType && e.pointerType !== 'mouse') return;
        const rect = tiltTarget.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const nx = (e.clientX - rect.left) / rect.width - 0.5;
        const ny = (e.clientY - rect.top) / rect.height - 0.5;
        stage.style.setProperty('--tilt-x', `${(-ny * 6.5).toFixed(2)}deg`);
        stage.style.setProperty('--tilt-y', `${(nx * 6.5).toFixed(2)}deg`);
      });
      tiltTarget.addEventListener('pointerleave', () => {
        stage.style.setProperty('--tilt-x', '0deg');
        stage.style.setProperty('--tilt-y', '0deg');
      });
    }

    if (slides.length < 2) return;

    let current = 0;
    let timerId = null;
    let isHovered = false;
    const orbitEl = options.orbitEl || null;

    const goTo = (index) => {
      const next = (index + slides.length) % slides.length;
      if (next === current) return;
      slides[current].classList.remove('is-active');
      if (dots[current]) {
        dots[current].classList.remove('is-active');
        dots[current].setAttribute('aria-selected', 'false');
      }
      current = next;
      slides[current].classList.add('is-active');
      if (dots[current]) {
        dots[current].classList.add('is-active');
        dots[current].setAttribute('aria-selected', 'true');
      }
      if (typeof options.onSlideChange === 'function') {
        options.onSlideChange(current);
      }
    };

    const stopAuto = () => {
      if (timerId !== null) {
        clearInterval(timerId);
        timerId = null;
      }
    };

    const startAuto = () => {
      if (reducedMotion || timerId !== null) return;
      timerId = setInterval(() => {
        if (isHovered || document.hidden) return;
        if (orbitEl && orbitEl.classList.contains('is-paused')) return;
        goTo(current + 1);
      }, options.intervalMs || 5500);
    };

    dots.forEach((dot, idx) => {
      dot.addEventListener('click', () => {
        goTo(idx);
        stopAuto();
        startAuto();
      });
    });

    if (hoverTarget) {
      hoverTarget.addEventListener('mouseenter', () => { isHovered = true; });
      hoverTarget.addEventListener('mouseleave', () => { isHovered = false; });
    }

    startAuto();
  }

  setupCarousel('hero-carousel', {
    hoverSelector: '.hero-visual',
    orbitEl: document.getElementById('hero-float-cards'),
    intervalMs: 5500,
  });

  const storyCaption = document.getElementById('story-carousel-caption');
  setupCarousel('story-carousel', {
    hoverSelector: '.story-art',
    intervalMs: 6000,
    enableTilt: true,
    onSlideChange: (idx) => {
      if (storyCaption) storyCaption.classList.toggle('is-hidden', idx !== 0);
    },
  });
})();

/* ----------------------------------------------------------
   Clean-URL Smooth Anchor Navigation (hides #hash in address bar)
   ---------------------------------------------------------- */
(function initCleanAnchorNavigation() {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const scrollBehavior = reducedMotion ? 'auto' : 'smooth';

  const cleanUrl = () => {
    if (window.location.hash) {
      history.replaceState(null, '', window.location.pathname + window.location.search);
    }
  };

  if (window.location.hash) {
    const initialHash = decodeURIComponent(window.location.hash.slice(1));
    window.addEventListener('load', () => {
      if (initialHash && initialHash !== 'top') {
        const target = document.getElementById(initialHash);
        if (target) target.scrollIntoView({ behavior: 'auto', block: 'start' });
      }
      cleanUrl();
    }, { once: true });
  }

  document.addEventListener('click', (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const link = e.target.closest('a[href]');
    if (!link || link.hasAttribute('download') || (link.target && link.target !== '_self')) return;

    const rawHref = link.getAttribute('href') || '';
    if (!rawHref.includes('#')) return;

    let url;
    try {
      url = new URL(link.href, window.location.href);
    } catch (_) {
      return;
    }

    const sameOrigin = url.origin === window.location.origin;
    const normPath = (p) => (p.replace(/\/+$/, '') || '/');
    const samePage = normPath(url.pathname) === normPath(window.location.pathname) && url.search === window.location.search;
    if (!sameOrigin || !samePage) return;

    const hashId = decodeURIComponent(url.hash.slice(1));
    if (!hashId || hashId === 'top') {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: scrollBehavior });
      cleanUrl();
      return;
    }

    const target = document.getElementById(hashId);
    if (!target) return;

    e.preventDefault();
    target.scrollIntoView({ behavior: scrollBehavior, block: 'start' });
    cleanUrl();
  });
})();
