/* ═══════════════════════════════════════════════════════
   EduBuds — flipbook.js
   Responsive "Look Inside" book preview modal powered by
   StPageFlip (page-flip.browser.js).
   Supports both HTML sample pages and future image spreads
   (book.samplePages).
   ═══════════════════════════════════════════════════════ */

(function () {
  'use strict';

  const DEFAULT_WA_NUMBER = '919222315006';

  function escapeHTML(str) {
    if (str == null) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  const HONORIFIC_ONLY_RE = /^(عليهما\s+السلام|عليهم\s+السلام|عليها\s+السلام|عليه\s+السلام|صلى\s+الله\s+عليه\s+وسلم|ﷺ|رضي\s+الله\s+(?:عنها|عنه))$/;
  const HAS_HONORIFIC_RE = /(عليهما\s+السلام|عليهم\s+السلام|عليها\s+السلام|عليه\s+السلام|صلى\s+الله\s+عليه\s+وسلم|ﷺ|رضي\s+الله\s+(?:عنها|عنه)|\uFD47|\uFD49|\u0611)/;

  function getBookDisplay(book) {
    const rawTitle = String((book && book.title) || '').trim();
    const rawSub = String((book && book.subtitle) || '').trim();
    if (HONORIFIC_ONLY_RE.test(rawSub) && !HAS_HONORIFIC_RE.test(rawTitle)) {
      return {
        title: `${rawTitle} ${rawSub}`.trim(),
        subtitle: ''
      };
    }
    return { title: rawTitle, subtitle: rawSub };
  }
  window.getEduBudsBookDisplay = getBookDisplay;

  function formatTitleHTML(rawTitle) {
    const normalized = String(rawTitle || '')
      .replace(/\uFD47/g, 'عليه السلام')
      .replace(/\uFD49/g, 'عليهما السلام')
      .replace(/\u0611/g, 'عليه السلام');
    const escaped = escapeHTML(normalized);
    return escaped.replace(
      /(\S+\s+)?(?:(عليهما|عليهم|عليها|عليه)\s+(السلام)|(صلى\s+الله\s+عليه\s+وسلم|ﷺ)|(رضي\s+الله\s+(?:عنها|عنه)))/g,
      (match, prevWord, p1, p2) => {
        const prefix = prevWord ? prevWord.trimEnd() : '';
        let badge = '';
        if (p1 === 'عليه' && p2 === 'السلام') {
          badge = `<span class="eb-honorific eb-honorific--as" role="img" aria-label="عليه السلام"><span class="eb-honorific-glyph" aria-hidden="true"></span></span>`;
        } else if (p1 === 'عليهما' && p2 === 'السلام') {
          badge = `<span class="eb-honorific eb-honorific--asma" role="img" aria-label="عليهما السلام"><span class="eb-honorific-glyph eb-honorific-glyph--asma" aria-hidden="true"></span></span>`;
        } else if (p1 && p2) {
          badge = `<span class="eb-honorific" lang="ar" dir="rtl" aria-label="${p1} ${p2}"><span class="eb-honorific-text">${p1}<br>${p2}</span></span>`;
        } else {
          const textOnly = prevWord ? match.slice(prevWord.length) : match;
          badge = `<span class="eb-honorific" lang="ar" dir="rtl" aria-label="${textOnly}"><span class="eb-honorific-text">${textOnly}</span></span>`;
        }
        return prefix ? `<span class="eb-honorific-keep">${prefix}${badge}</span>` : badge;
      }
    );
  }
  window.formatEduBudsTitleHTML = formatTitleHTML;

  function buildWhatsAppURL(message) {
    return `https://wa.me/${DEFAULT_WA_NUMBER}?text=${encodeURIComponent(
      message || 'Assalamu Alaikum! I would like to enquire about EduBuds books.'
    )}`;
  }

  function getSeriesHighlights(series) {
    const id = (series && series.id) || '';
    if (/prophet/i.test(id)) {
      return {
        heading: 'Storytelling & Character',
        intro: 'Crafted to nurture love for the Prophets through vivid narrative and authentic lessons.',
        items: [
          ['Authentic Narratives', 'Carefully grounded in reliable Islamic sources for young minds.'],
          ['Illustrated Spreads', 'Thoughtful artwork that invites curiosity and family reading.'],
          ['Moral Reflection', 'Practical character takeaways children can apply daily.'],
          ['Read-Aloud Ready', 'Clear pacing suited for bedtime reading and classroom circles.']
        ]
      };
    }
    if (/quran/i.test(id)) {
      return {
        heading: 'Stories to Think About',
        intro: 'Stories from the Qur’an, retold for children, each with a lesson they can carry into daily life.',
        items: [
          ['Rooted in the Qur’an', 'Stories Allah has told us, retold in language children understand.'],
          ['Illustrated Scenes', 'Rich artwork that helps children picture each moment.'],
          ['A Lesson to Keep', 'Patience, gratitude, honesty and trust in Allah, seen through a story.'],
          ['Made to Discuss', 'Read together, then ask: what would you have done?']
        ]
      };
    }
    if (/hadith/i.test(id)) {
      return {
        heading: 'Inside Every Hadith Lesson',
        intro: 'Each hadith is presented as a complete, child-friendly learning module.',
        items: [
          ['Arabic & Transliteration', 'Clear Arabic script paired with accessible pronunciation support.'],
          ['Simple Translation', 'Age-appropriate English meaning children can easily grasp.'],
          ['Vocabulary & Context', 'Key words explained with practical everyday examples.'],
          ['Guided Activity', 'Engaging reinforcement tasks for home, maktab, and school.']
        ]
      };
    }
    return {
      heading: 'Six Connected Strands',
      intro: 'Every grade weaves six essential Islamic learning strands into one spiral journey.',
      items: [
        ['Belief (Aqeedah)', 'Knowing Allah, His attributes, and core pillars of faith clearly.'],
        ['Worship & Du’as', 'Practical Fiqh, salah, and everyday prophetic supplications.'],
        ['Etiquettes & Character', 'Akhlaq and Adab connecting Islamic knowledge to daily conduct.'],
        ['Seerah & Qur’an', 'Prophetic history and Qur’anic understanding built year by year.']
      ]
    };
  }

  // StPageFlip keeps off-screen pages at display:none, so native loading="lazy"
  // would only start a download once the page is already being turned to.
  // Pages are loaded explicitly instead, a few spreads ahead of the reader.
  const PAGES_BEHIND = 2;
  const PAGES_AHEAD = 6;
  const DEFAULT_PAGE_RATIO = 400 / 540;
  const ratioCache = new Map();
  const warmedImages = new Map();

  function warmImage(url) {
    if (!warmedImages.has(url)) {
      const img = new Image();
      img.decoding = 'async';
      img.fetchPriority = 'high'; // ahead of grid covers still loading behind the modal
      img.src = url;
      warmedImages.set(url, img);
    }
    return warmedImages.get(url);
  }

  window.preloadBookPreview = function (book) {
    const pages = book && Array.isArray(book.samplePages) ? book.samplePages : [];
    pages.slice(0, 3).forEach(warmImage);
  };

  function createPageEl(className, html, isHard) {
    const el = document.createElement('div');
    el.className = `fb-page ${className}`;
    if (isHard) el.setAttribute('data-density', 'hard');
    el.innerHTML = html;
    return el;
  }

  function buildImageSamplePages(urls, book, showCover = true) {
    const title = escapeHTML((book && book.title) || 'EduBuds Book');
    return urls.map((url, idx) => {
      const isFirst = idx === 0;
      const isLast = urls.length > 1 && idx === urls.length - 1;
      const isHard = showCover && (isFirst || isLast);
      const roleClass = showCover
        ? (isFirst
          ? 'fb-page--image fb-page--image-cover'
          : isLast
            ? 'fb-page--image fb-page--image-back'
            : 'fb-page--image')
        : 'fb-page--image';
      const altText = showCover
        ? (isFirst
          ? `${title} — Front Cover`
          : isLast
            ? `${title} — Back Cover`
            : `${title} — Sample Page ${idx}`)
        : `${title} — Page ${idx + 1}`;

      return createPageEl(
        roleClass,
        `
          <div class="fb-img-frame">
            <img
              data-src="${escapeHTML(url)}"
              alt="${altText}"
              decoding="async"
              fetchpriority="high"
              onerror="this.onerror=null;this.src='/assets/placeholder-cover.svg';"
            >
          </div>
        `,
        isHard
      );
    });
  }

  function buildHtmlSamplePages(book, series, showCover = true) {
    const accent = (series && series.color) || '#0878c9';
    const seriesLabel = (series && series.label) || 'EduBuds Series';
    const title = escapeHTML(book.title || 'EduBuds Book');
    const subtitle = escapeHTML(book.subtitle || '');
    const desc = escapeHTML(
      book.description ||
        'A thoughtfully structured EduBuds book designed for growing minds in homes, schools, and madrasahs.'
    );
    const cover = book.image || '/assets/placeholder-cover.svg';
    const imgSrc = escapeHTML(window.edubudsImageUrl ? window.edubudsImageUrl(cover, 640) : cover);
    const highlights = getSeriesHighlights(series);

    const coverPage = createPageEl(
      'fb-page--cover',
      `
        <div class="fb-cover-frame" style="--fb-accent:${escapeHTML(accent)}">
          <span class="fb-cover-badge" style="background:${escapeHTML(accent)}">${escapeHTML(seriesLabel)}</span>
          <div class="fb-cover-art">
            <img src="${imgSrc}" data-original="${escapeHTML(cover)}" alt="${title}${subtitle ? ' — ' + subtitle : ''}" onerror="edubudsImageFallback(this)">
          </div>
          <div class="fb-cover-meta">
            <div class="fb-cover-title">${title}</div>
            ${subtitle ? `<div class="fb-cover-sub">${subtitle}</div>` : ''}
          </div>
          <div class="fb-cover-hint">Drag corner or click Next to flip →</div>
        </div>
      `,
      showCover
    );

    const overviewPage = createPageEl(
      'fb-page--editorial',
      `
        <div class="fb-page-inner">
          <div class="fb-running-head">
            <span>${escapeHTML(seriesLabel)}</span>
            <span>01</span>
          </div>
          <div class="fb-kicker" style="color:${escapeHTML(accent)}">BOOK OVERVIEW</div>
          <h3 class="fb-heading">${title}${subtitle ? ` <span class="fb-sub-inline">· ${subtitle}</span>` : ''}</h3>
          <p class="fb-lead">${desc}</p>
          <div class="fb-callout">
            <strong>Designed for clarity &amp; retention</strong>
            <p>Every EduBuds volume pairs clean typography and structured progression with practical reflection so children understand, retain, and live what they learn.</p>
          </div>
          <div class="fb-page-foot">EduBuds · Maktabah As-Sunnah</div>
        </div>
      `,
      false
    );

    const strandsPage = createPageEl(
      'fb-page--editorial',
      `
        <div class="fb-page-inner">
          <div class="fb-running-head">
            <span>WHAT’S INSIDE</span>
            <span>02</span>
          </div>
          <div class="fb-kicker" style="color:${escapeHTML(accent)}">A CLOSER LOOK</div>
          <h3 class="fb-heading">${escapeHTML(highlights.heading)}</h3>
          <p class="fb-body">${escapeHTML(highlights.intro)}</p>
          <ul class="fb-list">
            ${highlights.items
              .map(
                ([k, v]) => `
                <li>
                  <span class="fb-bullet" style="background:${escapeHTML(accent)}"></span>
                  <div>
                    <strong>${escapeHTML(k)}</strong>
                    <span>${escapeHTML(v)}</span>
                  </div>
                </li>`
              )
              .join('')}
          </ul>
          <div class="fb-page-foot">EduBuds · Maktabah As-Sunnah</div>
        </div>
      `,
      false
    );

    const classroomPage = createPageEl(
      'fb-page--editorial',
      `
        <div class="fb-page-inner">
          <div class="fb-running-head">
            <span>HOME &amp; CLASSROOM</span>
            <span>03</span>
          </div>
          <div class="fb-kicker" style="color:${escapeHTML(accent)}">FOR PARENTS &amp; EDUCATORS</div>
          <h3 class="fb-heading">Built for guided teaching</h3>
          <p class="fb-body">Whether used at the family study table, in a weekend maktab, or across a full Islamic school timetable, lessons are paced for real-world attention spans.</p>
          <div class="fb-spec-grid">
            <div class="fb-spec-box">
              <small>MEDIUM</small>
              <strong>English-Medium</strong>
            </div>
            <div class="fb-spec-box">
              <small>AUDIENCE</small>
              <strong>Homes &amp; Schools</strong>
            </div>
            <div class="fb-spec-box">
              <small>SUPPORT</small>
              <strong>Teacher Guides</strong>
            </div>
            <div class="fb-spec-box">
              <small>SAMPLES</small>
              <strong>Inspection Copies</strong>
            </div>
          </div>
          <div class="fb-page-foot">Sample Preview · Inspection Copies Available</div>
        </div>
      `,
      false
    );

    const orderingPage = createPageEl(
      'fb-page--editorial',
      `
        <div class="fb-page-inner">
          <div class="fb-running-head">
            <span>ORDERING IN INDIA</span>
            <span>04</span>
          </div>
          <div class="fb-kicker" style="color:${escapeHTML(accent)}">DISPATCH &amp; ADOPTION</div>
          <h3 class="fb-heading">How to order this book</h3>
          <p class="fb-body">Individual copies and complete boxed sets are shipped directly from our publishing house in Maharashtra, India via tracked courier partners.</p>
          <div class="fb-delivery-cards">
            <div class="fb-delivery-item">
              <strong>Metro Cities</strong>
              <span>2–4 business days</span>
            </div>
            <div class="fb-delivery-item">
              <strong>Rest of India</strong>
              <span>4–7 business days</span>
            </div>
          </div>
          <p class="fb-body" style="margin-top:12px;">Schools and madrasahs can request bulk pricing and sample inspection copies directly on WhatsApp or email.</p>
          <div class="fb-page-foot">WhatsApp: +91 92223 15006</div>
        </div>
      `,
      false
    );

    const backCoverPage = createPageEl(
      'fb-page--back',
      `
        <div class="fb-back-frame" style="--fb-accent:${escapeHTML(accent)}">
          <img class="fb-back-logo" src="/assets/edubuds-logo.webp" alt="EduBuds">
          <div class="fb-back-brand">EduBuds</div>
          <div class="fb-back-tagline">LEARN · GROW · SHINE</div>
          <p class="fb-back-copy">Published by <strong>Maktabah As-Sunnah</strong>, India.<br>Stories, lessons and everyday practice for young Muslims.</p>
          <div class="fb-back-contact">
            <span>edubuds.in</span>
            <span>·</span>
            <span>support@edubuds.in</span>
          </div>
        </div>
      `,
      showCover
    );

    return [coverPage, overviewPage, strandsPage, classroomPage, orderingPage, backCoverPage];
  }

  function initFlipbookModal() {
    const modal = document.getElementById('book-preview-modal');
    const dialog = modal ? modal.querySelector('.fb-modal-dialog') : null;
    const modalBody = modal ? modal.querySelector('.fb-modal-body') : null;
    const stage = document.getElementById('flipbook-stage');
    const titleGroup = modal ? modal.querySelector('.fb-modal-title-group') : null;
    const titleEl = document.getElementById('fb-modal-title');
    const subEl = document.getElementById('fb-modal-subtitle');
    const badgeEl = document.getElementById('fb-modal-badge');
    const statusEl = document.getElementById('fb-page-status');
    const prevBtn = document.getElementById('fb-prev-btn');
    const nextBtn = document.getElementById('fb-next-btn');
    const waBtn = document.getElementById('fb-modal-wa');
    const zoomBtn = document.getElementById('fb-zoom-btn');
    const fullscreenBtn = document.getElementById('fb-fullscreen-btn');
    const copyLinkBtn = document.getElementById('fb-copy-link-btn');
    const bookSwitcher = document.getElementById('fb-book-switcher');
    const closeBtn = document.getElementById('fb-close-btn');
    const backdrop = modal ? modal.querySelector('.fb-modal-backdrop') : null;

    if (!modal || !stage) return;

    let pageFlip = null;
    let resizeObserver = null;
    let resizeTimer = null;
    let lastFocusedEl = null;
    let mountGeneration = 0;
    let activeBookId = '';
    let activeWaUrl = buildWhatsAppURL('');
    let copyResetTimer = null;
    const ZOOM_STEPS = [1, 1.45, 2.05];
    let zoomStepIdx = 0;
    let zoomLevel = 1;
    let zoomToastTimer = null;
    let panX = 0;
    let panY = 0;
    let panPointerId = null;
    let panStartX = 0;
    let panStartY = 0;
    let panOriginX = 0;
    let panOriginY = 0;

    let zoomToastEl = modalBody ? modalBody.querySelector('.fb-zoom-toast') : null;
    if (modalBody && !zoomToastEl) {
      zoomToastEl = document.createElement('div');
      zoomToastEl.className = 'fb-zoom-toast';
      zoomToastEl.setAttribute('aria-live', 'polite');
      modalBody.appendChild(zoomToastEl);
    }

    function showZoomToast(text) {
      if (!zoomToastEl) return;
      zoomToastEl.textContent = text;
      zoomToastEl.classList.add('is-visible');
      clearTimeout(zoomToastTimer);
      zoomToastTimer = setTimeout(() => {
        zoomToastEl.classList.remove('is-visible');
      }, 1200);
    }

    function updateZoomButtonUI() {
      if (!zoomBtn) return;
      const zoomed = zoomLevel > 1;
      const isMax = zoomStepIdx >= ZOOM_STEPS.length - 1;
      zoomBtn.setAttribute('aria-pressed', zoomed ? 'true' : 'false');
      zoomBtn.classList.toggle('is-active', zoomed);

      const svg = zoomBtn.querySelector('svg');
      if (svg) {
        svg.innerHTML = isMax
          ? '<circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line><line x1="8" y1="11" x2="14" y2="11"></line>'
          : '<circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line><line x1="11" y1="8" x2="11" y2="14"></line><line x1="8" y1="11" x2="14" y2="11"></line>';
      }

      let badge = zoomBtn.querySelector('.fb-zoom-badge');
      if (zoomed) {
        if (!badge) {
          badge = document.createElement('span');
          badge.className = 'fb-zoom-badge';
          zoomBtn.appendChild(badge);
        }
        badge.textContent = `${zoomLevel}×`;
      } else if (badge) {
        badge.remove();
      }

      const lbl = zoomBtn.querySelector('.fb-tool-label');
      if (lbl) lbl.textContent = isMax ? 'Reset' : 'Zoom';
      if (!zoomed) zoomBtn.blur();
    }

    function applyZoomTransform() {
      const zoomed = zoomLevel > 1;
      if (modalBody) modalBody.classList.toggle('is-zoomed', zoomed);
      stage.classList.toggle('is-zoomed', zoomed);
      if (!zoomed) {
        panX = 0;
        panY = 0;
        stage.style.transform = '';
      } else {
        const maxPanX = Math.max(120, Math.round((stage.clientWidth * (zoomLevel - 1)) / 2 + 40));
        const maxPanY = Math.max(100, Math.round((stage.clientHeight * (zoomLevel - 1)) / 2 + 40));
        panX = Math.min(maxPanX, Math.max(-maxPanX, panX));
        panY = Math.min(maxPanY, Math.max(-maxPanY, panY));
        stage.style.transform = `translate3d(${panX.toFixed(1)}px, ${panY.toFixed(1)}px, 0) scale(${zoomLevel})`;
      }
      updateZoomButtonUI();
    }

    function setZoom(nextZoom, announce = false) {
      const idx = ZOOM_STEPS.indexOf(nextZoom);
      if (idx !== -1) {
        zoomStepIdx = idx;
        zoomLevel = ZOOM_STEPS[idx];
      } else {
        zoomStepIdx = nextZoom > 1 ? 1 : 0;
        zoomLevel = ZOOM_STEPS[zoomStepIdx];
      }
      if (zoomLevel === 1) {
        panX = 0;
        panY = 0;
      }
      applyZoomTransform();
      if (announce) {
        if (zoomBtn) {
          zoomBtn.classList.remove('is-popping');
          void zoomBtn.offsetWidth;
          zoomBtn.classList.add('is-popping');
          setTimeout(() => zoomBtn.classList.remove('is-popping'), 260);
        }
        showZoomToast(zoomLevel > 1 ? `${zoomLevel}× · Drag to pan` : '1× Fit');
      }
    }

    function cycleZoom() {
      const nextIdx = (zoomStepIdx + 1) % ZOOM_STEPS.length;
      setZoom(ZOOM_STEPS[nextIdx], true);
    }

    function syncFullscreenUI(isFs) {
      modal.classList.toggle('is-fullscreen', isFs);
      if (fullscreenBtn) {
        fullscreenBtn.setAttribute('aria-pressed', isFs ? 'true' : 'false');
        fullscreenBtn.classList.toggle('is-active', isFs);
        const lbl = fullscreenBtn.querySelector('.fb-tool-label');
        if (lbl) lbl.textContent = isFs ? 'Exit Full' : 'Fullscreen';
      }
    }

    async function toggleFullscreen() {
      const isNativeFs = Boolean(document.fullscreenElement);
      const isCssFs = modal.classList.contains('is-fullscreen');
      if (isNativeFs) {
        try { await document.exitFullscreen(); } catch (_) {}
        syncFullscreenUI(false);
        return;
      }
      if (isCssFs) {
        syncFullscreenUI(false);
        return;
      }
      if (dialog && dialog.requestFullscreen) {
        try {
          await dialog.requestFullscreen();
          syncFullscreenUI(true);
          return;
        } catch (_) {}
      }
      syncFullscreenUI(true);
    }

    function syncPreviewUrlParam(bookId) {
      if (!window.history || typeof window.history.replaceState !== 'function') return;
      try {
        const url = new URL(window.location.href);
        if (bookId) url.searchParams.set('preview', bookId);
        else url.searchParams.delete('preview');
        window.history.replaceState(null, '', url.pathname + url.search + url.hash);
      } catch (_) {}
    }

    function setCopyButtonState(copied) {
      if (!copyLinkBtn) return;
      const label = copyLinkBtn.querySelector('.fb-copy-label');
      copyLinkBtn.classList.toggle('is-copied', copied);
      if (label) label.textContent = copied ? 'Copied ✓' : 'Copy Link';
    }
    let pageImages = [];

    function loadPagesAround(idx) {
      const from = Math.max(0, idx - PAGES_BEHIND);
      pageImages.slice(from, idx + PAGES_AHEAD + 1).forEach((img) => {
        if (!img.dataset.src) return;
        img.src = img.dataset.src;
        delete img.dataset.src;
      });
    }

    function shortBookLabel(b, useSubtitle) {
      const disp = getBookDisplay(b);
      const sub = disp.subtitle;
      if (useSubtitle) {
        if (/pre[-_\s]*primer\s*1/i.test(sub)) return 'PP1';
        if (/pre[-_\s]*primer\s*2/i.test(sub)) return 'PP2';
        if (sub && sub.length <= 22) return sub;
      }
      return disp.title || sub || 'Book';
    }

    function renderBookSwitcher(book, series) {
      if (!bookSwitcher) return;
      const books = series && Array.isArray(series.books) ? series.books : [];
      if (books.length <= 1) {
        bookSwitcher.innerHTML = '';
        bookSwitcher.hidden = true;
        return;
      }
      const uniqueTitles = new Set(books.map((x) => (x.title || '').trim().toLowerCase()).filter(Boolean));
      const uniqueSubs = new Set(books.map((x) => (x.subtitle || '').trim().toLowerCase()).filter(Boolean));
      const useSubtitle = uniqueTitles.size <= 1 && uniqueSubs.size > 1;
      const accent = (series && series.color) || '#0878c9';
      bookSwitcher.style.setProperty('--fb-accent', accent);
      bookSwitcher.innerHTML = '';
      books.forEach((b) => {
        const pill = document.createElement('button');
        pill.type = 'button';
        pill.className = `fb-switch-pill${b.id === book.id ? ' is-active' : ''}`;
        pill.innerHTML = formatTitleHTML(shortBookLabel(b, useSubtitle));
        pill.title = `${b.title}${b.subtitle ? ' — ' + b.subtitle : ''}`;
        pill.setAttribute('aria-current', b.id === book.id ? 'true' : 'false');
        pill.addEventListener('click', () => {
          if (b.id !== activeBookId) {
            window.openBookPreview(b, series);
          }
        });
        bookSwitcher.appendChild(pill);
      });
      bookSwitcher.hidden = false;
      const activePill = bookSwitcher.querySelector('.fb-switch-pill.is-active');
      if (activePill && typeof activePill.scrollIntoView === 'function') {
        activePill.scrollIntoView({ inline: 'center', block: 'nearest' });
      }
    }

    function updateControls() {
      if (!pageFlip) return;
      const idx = pageFlip.getCurrentPageIndex();
      loadPagesAround(idx);
      const total = pageFlip.getPageCount();
      const orientation = pageFlip.getOrientation();
      const showCover = window.__edubudsFlipbookShowCover !== false;

      if (prevBtn) prevBtn.disabled = idx <= 0;

      const isAtLastSpread =
        orientation === 'landscape'
          ? (showCover ? idx >= total - 1 : idx + 2 >= total)
          : idx >= total - 1;

      if (nextBtn) {
        nextBtn.disabled = isAtLastSpread;
      }

      if (stage) {
        const isLandscape = orientation === 'landscape';
        stage.classList.toggle('fb-at-cover', showCover && isLandscape && idx === 0);
        stage.classList.toggle('fb-at-back', showCover && isLandscape && total > 1 && idx >= total - 1);
      }

      if (statusEl) {
        if (showCover && idx === 0) {
          statusEl.textContent = 'Cover · Sample Preview';
        } else if (showCover && idx >= total - 1) {
          statusEl.textContent = 'Back Cover · Sample Preview';
        } else if (orientation === 'landscape' && idx + 1 < total) {
          statusEl.textContent = `Sample Pages ${idx + 1}–${idx + 2} of ${total}`;
        } else {
          statusEl.textContent = `Sample Page ${idx + 1} of ${total}`;
        }
      }
    }

    function destroyInstance() {
      if (resizeObserver) {
        resizeObserver.disconnect();
        resizeObserver = null;
      }
      if (resizeTimer) {
        clearTimeout(resizeTimer);
        resizeTimer = null;
      }
      if (pageFlip) {
        try {
          pageFlip.destroy();
        } catch (err) {
          console.warn('[EduBuds] Flipbook destroy warning:', err);
        }
        pageFlip = null;
      }
      pageImages = [];
      stage.innerHTML = '';
    }

    function closeModal() {
      if (modal.hidden) return;
      if (document.fullscreenElement) {
        try { document.exitFullscreen(); } catch (_) {}
      }
      syncFullscreenUI(false);
      setZoom(1);
      modal.classList.remove('is-open');
      document.body.style.overflow = '';
      destroyInstance();
      modal.hidden = true;
      activeBookId = '';
      syncPreviewUrlParam('');
      setCopyButtonState(false);
      if (lastFocusedEl && typeof lastFocusedEl.focus === 'function') {
        lastFocusedEl.focus();
      }
      lastFocusedEl = null;
    }

    // Resolves as soon as the image header reveals its dimensions, without
    // waiting for the whole file to download.
    function probePageRatio(url) {
      if (ratioCache.has(url)) return Promise.resolve(ratioCache.get(url));
      return new Promise((resolve) => {
        const img = warmImage(url);
        const startedAt = Date.now();
        (function check() {
          if (img.naturalWidth > 0 && img.naturalHeight > 0) {
            const ratio = Math.min(1.15, Math.max(0.55, img.naturalWidth / img.naturalHeight));
            ratioCache.set(url, ratio);
            resolve(ratio);
          } else if (img.complete || Date.now() - startedAt > 5000) {
            resolve(DEFAULT_PAGE_RATIO); // failed or stalled
          } else {
            setTimeout(check, 30);
          }
        })();
      });
    }

    function computeStagePageSize(ratio) {
      const availW = Math.max(220, stage.clientWidth || 320);
      const availH = Math.max(220, stage.clientHeight || 460);
      const isPortrait = availW < 640;
      const maxPageWByStage = isPortrait ? availW : Math.floor(availW / 2);
      const fitH = Math.max(200, Math.floor(Math.min(availH, maxPageWByStage / ratio, 780)));
      const fitW = Math.max(150, Math.floor(fitH * ratio));
      return { fitW, fitH };
    }

    async function mountBook(book, series, initialPageIdx = 0) {
      destroyInstance();
      const gen = ++mountGeneration;

      if (typeof St === 'undefined' || typeof St.PageFlip !== 'function') {
        stage.innerHTML =
          '<p class="fb-fallback">Interactive preview is unavailable right now. Please use WhatsApp below to request sample pages.</p>';
        return;
      }

      const hasImages = Array.isArray(book.samplePages) && book.samplePages.length > 0;
      let ratio = DEFAULT_PAGE_RATIO;
      if (hasImages) {
        stage.innerHTML = '<div class="fb-loading" role="status" aria-label="Loading preview"></div>';
        book.samplePages.slice(initialPageIdx, initialPageIdx + 3).forEach(warmImage);
        ratio = await probePageRatio(book.samplePages[0]);
        if (gen !== mountGeneration || modal.hidden) return;
        stage.innerHTML = '';
      }

      const showCover = window.__edubudsFlipbookShowCover !== false;
      let { fitW, fitH } = computeStagePageSize(ratio);

      const mountEl = document.createElement('div');
      mountEl.className = 'flipbook-mount';
      stage.appendChild(mountEl);

      pageFlip = new St.PageFlip(mountEl, {
        width: fitW,
        height: fitH,
        size: 'stretch',
        minWidth: Math.min(180, fitW),
        maxWidth: fitW,
        minHeight: Math.min(220, fitH),
        maxHeight: fitH,
        usePortrait: true,
        autoSize: true,
        showCover,
        drawShadow: true,
        maxShadowOpacity: 0.45,
        flippingTime: 700,
        mobileScrollSupport: true
      });

      pageFlip.on('init', () => {
        if (initialPageIdx > 0 && initialPageIdx < pageFlip.getPageCount()) {
          try {
            pageFlip.turnToPage(initialPageIdx);
          } catch (_) {}
        }
        updateControls();
      });
      pageFlip.on('flip', updateControls);
      pageFlip.on('changeOrientation', updateControls);

      if (hasImages) {
        const imagePages = buildImageSamplePages(book.samplePages, book, showCover);
        pageImages = imagePages.map((page) => page.querySelector('img'));
        loadPagesAround(initialPageIdx);
        pageFlip.loadFromHTML(imagePages);
      } else {
        const pages = buildHtmlSamplePages(book, series, showCover);
        pageFlip.loadFromHTML(pages);
      }

      updateControls();

      if ('ResizeObserver' in window) {
        resizeObserver = new ResizeObserver(() => {
          clearTimeout(resizeTimer);
          resizeTimer = setTimeout(() => {
            if (!pageFlip || modal.hidden) return;
            const next = computeStagePageSize(ratio);
            if (Math.abs(next.fitH - fitH) > 16 || Math.abs(next.fitW - fitW) > 16) {
              const savedIdx = pageFlip.getCurrentPageIndex();
              mountBook(book, series, savedIdx);
              return;
            }
            try {
              pageFlip.update();
              updateControls();
            } catch (_) {}
          }, 140);
        });
        resizeObserver.observe(stage);
      }
    }

    window.openBookPreview = function (book, series) {
      if (!book) return;
      lastFocusedEl = document.activeElement;
      activeBookId = book.id || '';
      syncPreviewUrlParam(activeBookId);
      setCopyButtonState(false);
      setZoom(1);
      renderBookSwitcher(book, series);
      if (copyLinkBtn) copyLinkBtn.hidden = !activeBookId;

      const label = (series && series.label) || 'EduBuds';
      const color = (series && series.color) || '#0878c9';

      const isYellowAccent = /^#?ff(c|d|e)/i.test(color) || /yellow/i.test(color);
      const accentColor = isYellowAccent ? '#92400E' : color;
      if (titleGroup) {
        titleGroup.style.setProperty('--fb-accent', accentColor);
      }
      if (badgeEl) {
        badgeEl.textContent = label;
        badgeEl.style.color = accentColor;
        badgeEl.style.background = '';
      }
      const disp = getBookDisplay(book);
      if (titleEl) titleEl.innerHTML = formatTitleHTML(disp.title || 'Book Preview');
      if (subEl) {
        subEl.textContent = disp.subtitle || '';
        subEl.hidden = !disp.subtitle;
      }
      activeWaUrl = buildWhatsAppURL(book.whatsappMessage);
      if (waBtn) {
        waBtn.href = activeWaUrl;
        waBtn.setAttribute('aria-label', `Enquire about ${book.title || 'this book'} on WhatsApp`);
      }

      modal.hidden = false;
      document.body.style.overflow = 'hidden';

      requestAnimationFrame(() => {
        modal.classList.add('is-open');
        // Double rAF ensures modal layout is painted before StPageFlip measures container bounds
        requestAnimationFrame(() => {
          mountBook(book, series);
          if (closeBtn) closeBtn.focus();
        });
      });
    };

    if (prevBtn) prevBtn.addEventListener('click', () => pageFlip && pageFlip.flipPrev('top'));
    if (nextBtn) nextBtn.addEventListener('click', () => pageFlip && pageFlip.flipNext('top'));

    if (bookSwitcher) {
      let isDragging = false;
      let hasDragged = false;
      let dragStartX = 0;
      let dragStartScrollLeft = 0;

      bookSwitcher.addEventListener('mousedown', (e) => {
        if (e.button !== 0) return;
        isDragging = true;
        hasDragged = false;
        dragStartX = e.clientX;
        dragStartScrollLeft = bookSwitcher.scrollLeft;
        bookSwitcher.classList.add('is-dragging');
      });

      window.addEventListener('mousemove', (e) => {
        if (!isDragging) return;
        const deltaX = e.clientX - dragStartX;
        if (Math.abs(deltaX) > 5) hasDragged = true;
        if (hasDragged) {
          bookSwitcher.scrollLeft = dragStartScrollLeft - deltaX;
        }
      });

      const stopDrag = () => {
        if (!isDragging) return;
        isDragging = false;
        bookSwitcher.classList.remove('is-dragging');
      };

      window.addEventListener('mouseup', stopDrag);
      window.addEventListener('blur', stopDrag);

      bookSwitcher.addEventListener('click', (e) => {
        if (hasDragged) {
          e.preventDefault();
          e.stopPropagation();
          hasDragged = false;
        }
      }, true);
    }
    if (zoomBtn) zoomBtn.addEventListener('click', cycleZoom);
    if (fullscreenBtn) fullscreenBtn.addEventListener('click', toggleFullscreen);

    document.addEventListener('fullscreenchange', () => {
      if (!modal.hidden) {
        syncFullscreenUI(Boolean(document.fullscreenElement));
      }
    });

    if (modalBody) {
      modalBody.addEventListener('pointerdown', (e) => {
        if (zoomLevel <= 1) return;
        if (e.button !== 0 && e.pointerType === 'mouse') return;
        panPointerId = e.pointerId;
        panStartX = e.clientX;
        panStartY = e.clientY;
        panOriginX = panX;
        panOriginY = panY;
        modalBody.classList.add('is-panning');
        try { modalBody.setPointerCapture(panPointerId); } catch (_) {}
      });
      modalBody.addEventListener('pointermove', (e) => {
        if (panPointerId !== e.pointerId || zoomLevel <= 1) return;
        panX = panOriginX + (e.clientX - panStartX);
        panY = panOriginY + (e.clientY - panStartY);
        applyZoomTransform();
      });
      const endPan = (e) => {
        if (panPointerId !== e.pointerId) return;
        try { modalBody.releasePointerCapture(panPointerId); } catch (_) {}
        panPointerId = null;
        modalBody.classList.remove('is-panning');
      };
      modalBody.addEventListener('pointerup', endPan);
      modalBody.addEventListener('pointercancel', endPan);
    }
    if (copyLinkBtn) {
      copyLinkBtn.addEventListener('click', async () => {
        if (!activeBookId) return;
        const shareUrl = `${window.location.origin}/books?preview=${encodeURIComponent(activeBookId)}`;
        let ok = false;
        try {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            await navigator.clipboard.writeText(shareUrl);
            ok = true;
          }
        } catch (_) {}
        if (!ok) {
          try {
            const ta = document.createElement('textarea');
            ta.value = shareUrl;
            ta.setAttribute('readonly', '');
            ta.style.position = 'fixed';
            ta.style.opacity = '0';
            document.body.appendChild(ta);
            ta.select();
            ok = document.execCommand('copy');
            document.body.removeChild(ta);
          } catch (_) {}
        }
        if (ok) {
          setCopyButtonState(true);
          clearTimeout(copyResetTimer);
          copyResetTimer = setTimeout(() => setCopyButtonState(false), 2000);
        }
      });
    }
    if (closeBtn) closeBtn.addEventListener('click', closeModal);
    if (backdrop) backdrop.addEventListener('click', closeModal);

    document.addEventListener('keydown', (e) => {
      if (modal.hidden) return;
      if (e.key === 'Escape') {
        if (modal.classList.contains('is-fullscreen') && !document.fullscreenElement) {
          e.preventDefault();
          syncFullscreenUI(false);
          return;
        }
        e.preventDefault();
        closeModal();
      } else if (e.key === 'ArrowLeft' && pageFlip) {
        pageFlip.flipPrev('top');
      } else if (e.key === 'ArrowRight' && pageFlip) {
        pageFlip.flipNext('top');
      } else if ((e.key === 'z' || e.key === 'Z') && !e.ctrlKey && !e.metaKey) {
        cycleZoom();
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initFlipbookModal);
  } else {
    initFlipbookModal();
  }
})();
