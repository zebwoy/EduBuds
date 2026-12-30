/**
 * ═══════════════════════════════════════════════════════════════
 * EduBuds CMS Studio — Client Application
 * Zero-dependency, lightweight reactive controller
 * ═══════════════════════════════════════════════════════════════
 */

'use strict';

const TOKEN_KEY = 'edubuds_cms_token';

// Application State
const state = {
  token: localStorage.getItem(TOKEN_KEY),
  user: null,
  settings: {},
  stats: {},
  series: [],
  books: [],
  media: [],
  faqs: [],
  faqSearch: '',
  faqStatusFilter: 'all',
  subscribers: [],
  subscribersTotal: 0,
  subscribersPage: 1,
  subscribersLimit: 20,
  subscribersTotalPages: 1,
  subscribersSearch: '',
  subscribersStatusFilter: 'all',
  content: {},
  activeContentSection: 'hero',
  activeSeriesFilter: 'all',
  searchQuery: '',
  statusFilter: 'all',
  activeMediaCategory: 'all',
  mediaSearch: '',
  mediaSort: 'newest',
  selectedMediaUrls: new Set(),
  mediaRenderedList: [],
  lightboxIndex: -1,
  hasBlobToken: false,
  uploadFileData: null,
  uploadQueue: [],
  uploadTargetCallback: null,
  mediaPickerMode: 'book-cover',
  pickerSelectedUrls: [],
  fbStudioBookId: null,
  fbStudioPages: [],
  fbStudioDirty: false,
  itemToDelete: null, // { type: 'book' | 'series' | 'media' | 'faq' | 'subscriber', id: string, title: string }
  lastDeleted: null,
  undoTimeoutId: null,
  undoIntervalId: null,
  defaultBooks: [],
  missingBooks: [],
};

// Top-level DOM Elements
const loginView = document.getElementById('login-view');
const appShell = document.getElementById('app-shell');
const loginForm = document.getElementById('login-form');
const loginBtn = document.getElementById('login-btn');
const loginError = document.getElementById('login-error');
const logoutBtn = document.getElementById('logout-btn');
const currentUsernameEl = document.getElementById('current-username');
const toastEl = document.getElementById('cms-toast');

// Floating Undo Action Elements
const cmsUndoBar = document.getElementById('cms-undo-bar');
const undoMessage = document.getElementById('undo-message');
const undoActionBtn = document.getElementById('undo-action-btn');
const undoTimerBadge = document.getElementById('undo-timer-badge');
const undoDismissBtn = document.getElementById('undo-dismiss-btn');
const undoProgressBar = document.getElementById('undo-progress-bar');

// Settings DOM Elements
const settingsForm = document.getElementById('settings-form');
const saveSettingsBtn = document.getElementById('save-settings-btn');
const resetSettingsBtn = document.getElementById('reset-settings-btn');
const refreshDashboardBtn = document.getElementById('refresh-dashboard-btn');
const settingWhatsappInput = document.getElementById('setting-whatsapp');
const settingEmailInput = document.getElementById('setting-email');
const settingWaTestLink = document.getElementById('setting-wa-test');
const dashboardTestWaLink = document.getElementById('dashboard-test-wa');

// Catalogue DOM Elements
const seriesFilterPillsEl = document.getElementById('series-filter-pills');
const catalogueSearchInput = document.getElementById('catalogue-search-input');
const catalogueStatusSelect = document.getElementById('catalogue-status-select');
const booksLoadingEl = document.getElementById('books-loading');
const booksEmptyEl = document.getElementById('books-empty');
const booksGridEl = document.getElementById('books-grid');
const addBookBtn = document.getElementById('add-book-btn');
const manageSeriesBtn = document.getElementById('manage-series-btn');
const seriesCountBadge = document.getElementById('series-count-badge');
const openRecoveryBtn = document.getElementById('open-recovery-btn');
const recoveryCountBadge = document.getElementById('recovery-count-badge');

// Catalogue Recovery Modal Elements
const recoveryModal = document.getElementById('recovery-modal');
const recoveryEmptyState = document.getElementById('recovery-empty-state');
const recoveryListContainer = document.getElementById('recovery-list-container');
const recoveryItemsList = document.getElementById('recovery-items-list');
const restoreAllMissingBtn = document.getElementById('restore-all-missing-btn');

// Book Modal DOM Elements
const bookModal = document.getElementById('book-modal');
const bookModalForm = document.getElementById('book-modal-form');
const bookModalTitle = document.getElementById('book-modal-title');
const bookFieldSeries = document.getElementById('book-field-series');
const bookFieldId = document.getElementById('book-field-id');
const bookFieldTitle = document.getElementById('book-field-title');
const bookFieldSubtitle = document.getElementById('book-field-subtitle');
const bookFieldImage = document.getElementById('book-field-image');
const bookCoverPreview = document.getElementById('book-cover-preview');
const clearCoverBtn = document.getElementById('clear-cover-btn');
const uploadCoverDirectBtn = document.getElementById('upload-cover-direct-btn');
const bookFieldTags = document.getElementById('book-field-tags');
const bookFieldOrder = document.getElementById('book-field-order');
const bookFieldDimensions = document.getElementById('book-field-dimensions');
const bookFieldPages = document.getElementById('book-field-pages');
const bookFieldPrice = document.getElementById('book-field-price');
const bookFieldDesc = document.getElementById('book-field-desc');
const bookFieldWa = document.getElementById('book-field-wa');
const bookFieldPublished = document.getElementById('book-field-published');
const bookFieldMode = document.getElementById('book-field-mode');
const generateWaTemplateBtn = document.getElementById('generate-wa-template-btn');
const browseMediaForBookBtn = document.getElementById('browse-media-for-book-btn');
const bookDuplicateBar = document.getElementById('book-duplicate-bar');
const bookDuplicateSourceSelect = document.getElementById('book-duplicate-source-select');
const bookDuplicateApplyBtn = document.getElementById('book-duplicate-apply-btn');
const bookDuplicateClearBtn = document.getElementById('book-duplicate-clear-btn');
const bookDuplicateBanner = document.getElementById('book-duplicate-banner');
const bookDuplicateBannerDesc = document.getElementById('book-duplicate-banner-desc');

// Series Modal DOM Elements
const seriesModal = document.getElementById('series-modal');
const seriesModalForm = document.getElementById('series-modal-form');
const seriesItemsListEl = document.getElementById('series-items-list');
const seriesFormHeading = document.getElementById('series-form-heading');
const seriesFieldMode = document.getElementById('series-field-mode');
const seriesFieldId = document.getElementById('series-field-id');
const seriesFieldLabel = document.getElementById('series-field-label');
const seriesFieldTagline = document.getElementById('series-field-tagline');
const seriesFieldDesc = document.getElementById('series-field-desc');
const seriesFieldColor = document.getElementById('series-field-color');
const seriesFieldColorPicker = document.getElementById('series-field-color-picker');
const seriesFieldColorLight = document.getElementById('series-field-color-light');
const seriesFieldColorLightPicker = document.getElementById('series-field-color-light-picker');
const seriesFieldOrder = document.getElementById('series-field-order');
const seriesFormResetBtn = document.getElementById('series-form-reset-btn');

// Media Library DOM Elements
const refreshMediaBtn = document.getElementById('refresh-media-btn');
const uploadMediaBtn = document.getElementById('upload-media-btn');
const mediaFilterPills = document.querySelectorAll('#media-filter-pills .filter-pill');
const mediaSearchInput = document.getElementById('media-search-input');
const blobStatusBadge = document.getElementById('blob-status-badge');
const blobStatusText = document.getElementById('blob-status-text');
const mediaLoadingEl = document.getElementById('media-loading');
const mediaEmptyEl = document.getElementById('media-empty');
const mediaGridEl = document.getElementById('media-grid');

// Upload Modal DOM Elements
const uploadModal = document.getElementById('upload-modal');
const uploadDropzone = document.getElementById('upload-dropzone');
const uploadFileInput = document.getElementById('upload-file-input');
const uploadQueueContainer = document.getElementById('upload-queue-container');
const uploadQueueList = document.getElementById('upload-queue-list');
const queueCountLabel = document.getElementById('queue-count-label');
const queueSizeLabel = document.getElementById('queue-size-label');
const uploadAddMoreBtn = document.getElementById('upload-add-more-btn');
const uploadClearAllBtn = document.getElementById('upload-clear-all-btn');
const uploadProgressWrap = document.getElementById('upload-progress-wrap');
const uploadProgressStatus = document.getElementById('upload-progress-status');
const uploadProgressPct = document.getElementById('upload-progress-pct');
const uploadProgressBar = document.getElementById('upload-progress-bar');
const startUploadBtn = document.getElementById('start-upload-btn');
const blobWarningBanner = document.getElementById('blob-warning-banner');
const uploadValidationBanner = document.getElementById('upload-validation-banner');
const uploadValidationIcon = document.getElementById('upload-validation-icon');
const uploadValidationTitle = document.getElementById('upload-validation-title');
const uploadValidationDesc = document.getElementById('upload-validation-desc');
const uploadOverrideRow = document.getElementById('upload-override-row');
const uploadOverrideCheckbox = document.getElementById('upload-override-checkbox');

// Media Picker Modal DOM Elements
const mediaPickerModal = document.getElementById('media-picker-modal');
const pickerSearchInput = document.getElementById('picker-search-input');
const pickerGalleryGrid = document.getElementById('picker-gallery-grid');

// Delete Modal DOM Elements
const deleteModal = document.getElementById('delete-modal');
const deleteModalTitle = document.getElementById('delete-modal-title');
const deleteModalMessage = document.getElementById('delete-modal-message');
const confirmDeleteBtn = document.getElementById('confirm-delete-btn');

/* ── Toast Notifications ───────────────────────────────────── */
let toastTimeout = null;
function showToast(message, type = 'success') {
  if (!toastEl) return;
  clearTimeout(toastTimeout);

  toastEl.textContent = message;
  toastEl.className = `cms-toast show ${type}`;

  toastTimeout = setTimeout(() => {
    toastEl.classList.remove('show');
  }, 3500);
}

/* ── API Client Helper ─────────────────────────────────────── */
async function apiRequest(endpoint, options = {}) {
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };

  if (state.token) {
    headers['Authorization'] = `Bearer ${state.token}`;
  }

  const res = await fetch(endpoint, {
    ...options,
    headers,
  });

  if (res.status === 401 && endpoint !== '/api/cms/login') {
    handleLogout('Session expired. Please log in again.');
    throw new Error('Unauthorized');
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `HTTP error ${res.status}`);
  }

  return data;
}

/* ── Auth Flow ─────────────────────────────────────────────── */
async function initAuth() {
  if (!state.token) {
    showLoginView();
    return;
  }

  try {
    const res = await apiRequest('/api/cms/verify');
    if (res.valid) {
      state.user = res.user || 'Admin';
      showAppView();
      await Promise.all([
        loadDashboard(),
        loadSettings(),
        loadCatalogue(),
        loadMedia(),
        loadContent(),
        loadFaqs(),
        loadSubscribers(),
      ]);
    } else {
      showLoginView();
    }
  } catch (err) {
    showLoginView();
  }
}

function showLoginView() {
  loginView.classList.add('active');
  appShell.classList.add('hidden');
}

function showAppView() {
  loginView.classList.remove('active');
  appShell.classList.remove('hidden');
  if (currentUsernameEl) {
    currentUsernameEl.textContent = state.user || 'Admin';
  }
}

function handleLogout(message = 'Logged out successfully.') {
  state.token = null;
  state.user = null;
  localStorage.removeItem(TOKEN_KEY);
  showLoginView();
  showToast(message, 'info');
}

/* ── Login Form Submission ─────────────────────────────────── */
if (loginForm) {
  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    loginError.classList.add('hidden');

    const username = loginForm.username.value.trim();
    const password = loginForm.password.value;

    const btnText = loginBtn.querySelector('.btn-text');
    const btnSpinner = loginBtn.querySelector('.btn-spinner');

    btnText.classList.add('hidden');
    btnSpinner.classList.remove('hidden');
    loginBtn.disabled = true;

    try {
      const data = await apiRequest('/api/cms/login', {
        method: 'POST',
        body: JSON.stringify({ username, password }),
      });

      state.token = data.token;
      state.user = username;
      localStorage.setItem(TOKEN_KEY, data.token);

      loginForm.reset();
      showAppView();
      showToast(`Welcome back, ${username}!`, 'success');

      await Promise.all([
        loadDashboard(),
        loadSettings(),
        loadCatalogue(),
        loadMedia(),
        loadContent(),
        loadFaqs(),
        loadSubscribers(),
      ]);
    } catch (err) {
      loginError.textContent = err.message || 'Invalid username or password.';
      loginError.classList.remove('hidden');
    } finally {
      btnText.classList.remove('hidden');
      btnSpinner.classList.add('hidden');
      loginBtn.disabled = false;
    }
  });
}

// Password toggle
const togglePasswordBtn = document.getElementById('toggle-password');
const passwordInput = document.getElementById('login-password');
if (togglePasswordBtn && passwordInput) {
  togglePasswordBtn.addEventListener('click', () => {
    const isPassword = passwordInput.type === 'password';
    passwordInput.type = isPassword ? 'text' : 'password';
    togglePasswordBtn.style.opacity = isPassword ? '1' : '0.6';
  });
}

if (logoutBtn) {
  logoutBtn.addEventListener('click', () => handleLogout());
}

/* ── Tab Switching & Mobile Drawer UX ──────────────────────── */
const navItems = document.querySelectorAll('.nav-item[data-tab]');
const bottomNavItems = document.querySelectorAll('.bottom-nav-item[data-tab]');
const contentTabs = document.querySelectorAll('.content-tab');
const sidebarEl = document.getElementById('cms-sidebar');
const sidebarToggleBtn = document.getElementById('sidebar-toggle-btn');
const sidebarCloseBtn = document.getElementById('sidebar-close-btn');
const sidebarBackdrop = document.getElementById('sidebar-backdrop');
const bottomNavMoreBtn = document.getElementById('bottom-nav-more');

function openDrawer() {
  if (sidebarEl) sidebarEl.classList.add('sidebar-open');
  if (sidebarBackdrop) sidebarBackdrop.classList.add('active');
  if (sidebarToggleBtn) {
    sidebarToggleBtn.setAttribute('aria-expanded', 'true');
    const menuIcon = sidebarToggleBtn.querySelector('.icon-menu');
    const closeIcon = sidebarToggleBtn.querySelector('.icon-close');
    if (menuIcon) menuIcon.classList.add('hidden');
    if (closeIcon) closeIcon.classList.remove('hidden');
  }
  document.body.classList.add('drawer-locked');
}

function closeDrawer() {
  if (sidebarEl) sidebarEl.classList.remove('sidebar-open');
  if (sidebarBackdrop) sidebarBackdrop.classList.remove('active');
  if (sidebarToggleBtn) {
    sidebarToggleBtn.setAttribute('aria-expanded', 'false');
    const menuIcon = sidebarToggleBtn.querySelector('.icon-menu');
    const closeIcon = sidebarToggleBtn.querySelector('.icon-close');
    if (menuIcon) menuIcon.classList.remove('hidden');
    if (closeIcon) closeIcon.classList.add('hidden');
  }
  document.body.classList.remove('drawer-locked');
}

function toggleDrawer() {
  if (sidebarEl && sidebarEl.classList.contains('sidebar-open')) {
    closeDrawer();
  } else {
    openDrawer();
  }
}

if (sidebarToggleBtn) sidebarToggleBtn.addEventListener('click', toggleDrawer);
if (sidebarCloseBtn) sidebarCloseBtn.addEventListener('click', closeDrawer);
if (sidebarBackdrop) sidebarBackdrop.addEventListener('click', closeDrawer);
if (bottomNavMoreBtn) bottomNavMoreBtn.addEventListener('click', openDrawer);

// Close drawer on Escape
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && sidebarEl && sidebarEl.classList.contains('sidebar-open')) {
    closeDrawer();
  }
});

function switchTab(targetTabId) {
  if (!targetTabId) return;

  // Sync sidebar active state
  navItems.forEach(nav => {
    if (nav.dataset.tab === targetTabId) {
      nav.classList.add('active');
    } else {
      nav.classList.remove('active');
    }
  });

  // Sync bottom nav active state
  bottomNavItems.forEach(bNav => {
    if (bNav.dataset.tab === targetTabId) {
      bNav.classList.add('active');
    } else {
      bNav.classList.remove('active');
    }
  });

  // Sync content panes
  contentTabs.forEach(tab => {
    if (tab.id === targetTabId) {
      tab.classList.add('active');
    } else {
      tab.classList.remove('active');
    }
  });

  // Close drawer if open on mobile/tablet
  closeDrawer();

  if (targetTabId === 'tab-flipbook' && typeof renderFlipbookStudioList === 'function') {
    populateFlipbookSeriesFilter();
    renderFlipbookStudioList();
  }
  if (targetTabId === 'tab-media' && state.media.length > 0) {
    updateMediaCounts();
    renderMediaGallery();
  }

  // Scroll main view to top smoothly
  const mainContent = document.querySelector('.cms-main-content');
  if (mainContent) {
    mainContent.scrollTo({ top: 0, behavior: 'smooth' });
  } else {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}

// Bind sidebar items
navItems.forEach(item => {
  item.addEventListener('click', () => {
    switchTab(item.dataset.tab);
  });
});

// Bind bottom nav items
bottomNavItems.forEach(item => {
  item.addEventListener('click', () => {
    switchTab(item.dataset.tab);
  });
});

/* ── Dashboard Operations ──────────────────────────────────── */
async function loadDashboard() {
  const booksEl = document.getElementById('stat-books');
  const seriesEl = document.getElementById('stat-series');
  const subsEl = document.getElementById('stat-subscribers');
  const faqsEl = document.getElementById('stat-faqs');
  const waEl = document.getElementById('stat-whatsapp');

  try {
    const stats = await apiRequest('/api/cms/dashboard');
    state.stats = stats;

    if (booksEl) booksEl.textContent = stats.books;
    if (seriesEl) seriesEl.textContent = stats.series;
    if (subsEl) subsEl.textContent = stats.subscribers;
    if (faqsEl) faqsEl.textContent = stats.faqs || state.faqs.filter(f => f.isPublished).length || '6';

    renderRecentActivities(stats.recentActivities || []);
  } catch (err) {
    if (booksEl && booksEl.textContent === '-') booksEl.textContent = state.books.filter(b => b.isPublished).length || '17';
    if (seriesEl && seriesEl.textContent === '-') seriesEl.textContent = state.series.length || '3';
    if (subsEl && subsEl.textContent === '-') subsEl.textContent = '0';
    if (faqsEl && faqsEl.textContent === '-') faqsEl.textContent = '6';
  }

  // Update WhatsApp stat card
  const waNum = state.settings.whatsapp_number || '919222315006';
  if (waEl) {
    waEl.textContent = formatPhone(waNum);
  }
  if (dashboardTestWaLink) {
    dashboardTestWaLink.href = `https://wa.me/${waNum.replace(/\D/g, '')}?text=${encodeURIComponent('Assalamu Alaikum! Testing EduBuds WhatsApp enquiry routing.')}`;
  }
}

function renderRecentActivities(activities = []) {
  const container = document.getElementById('recent-activity-list');
  if (!container) return;

  if (!activities || activities.length === 0) {
    container.innerHTML = '<div class="timeline-empty">No activity recorded yet. Edits will appear here in real-time.</div>';
    return;
  }

  container.innerHTML = activities.map(act => {
    let badgeClass = 'blue';

    if (act.action.includes('create') || act.action.includes('publish')) {
      badgeClass = 'green';
    } else if (act.action.includes('delete')) {
      badgeClass = 'amber';
    }

    const actionMap = {
      update_settings: 'Updated Global Site Settings',
      create_book: 'Added new book to catalogue',
      update_book: 'Updated book details',
      delete_book: 'Removed book from catalogue',
      toggle_book_publish: 'Toggled book visibility',
      create_series: 'Added new curriculum series',
      update_series: 'Updated series configuration',
      delete_series: 'Deleted curriculum series',
      create_faq: 'Created new FAQ question',
      update_faq: 'Edited FAQ question',
      delete_faq: 'Removed FAQ question',
      toggle_faq_publish: 'Toggled FAQ visibility',
      update_section: `Updated ${act.entity_id || 'section'} copy`,
      batch_update_sections: 'Batch updated section content',
      export_subscribers_csv: 'Exported newsletter subscribers CSV',
      delete_subscriber: 'Removed newsletter subscriber',
      upload_media: 'Uploaded media asset to library',
      delete_media: 'Deleted media asset'
    };

    const friendlyText = actionMap[act.action] || act.action.replace(/_/g, ' ');
    const timeFormatted = formatRelativeTime(act.createdAt);

    return `
      <div class="timeline-item">
        <div class="timeline-left">
          <span class="timeline-badge ${badgeClass}"></span>
          <div class="timeline-text">
            <strong>${escapeHtml(friendlyText)}</strong>
            ${act.entity_id && !friendlyText.includes(act.entity_id) ? `<span style="color:var(--text-dim);"> (${escapeHtml(act.entity_id)})</span>` : ''}
          </div>
        </div>
        <span class="timeline-time">${timeFormatted}</span>
      </div>
    `;
  }).join('');
}

function formatRelativeTime(dateStr) {
  if (!dateStr) return '';
  const now = new Date();
  const date = new Date(dateStr);
  const diffSec = Math.floor((now - date) / 1000);

  if (diffSec < 60) return 'Just now';
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`;
  if (diffSec < 604800) return `${Math.floor(diffSec / 86400)}d ago`;
  return date.toLocaleDateString();
}

if (refreshDashboardBtn) {
  refreshDashboardBtn.addEventListener('click', async () => {
    refreshDashboardBtn.disabled = true;
    showToast('Refreshing dashboard stats...', 'info');
    await Promise.all([loadDashboard(), loadCatalogue(), loadMedia()]);
    refreshDashboardBtn.disabled = false;
    showToast('Stats updated!', 'success');
  });
}

/* ── Settings Operations ───────────────────────────────────── */
async function loadSettings() {
  try {
    const res = await apiRequest('/api/cms/settings');
    state.settings = res.settings || {};
    populateSettingsForm(state.settings);
  } catch (err) {
    console.warn('[CMS] Using fallback settings:', err);
    state.settings = {
      whatsapp_number: '919222315006',
      contact_email: 'support@edubuds.in',
      site_title: "EduBuds | Islamic Learning Books for Kids: Stories, Lessons & Activities, Ages 4–14",
      site_description: 'EduBuds — Islamic learning for ages 4–14, through stories, lessons and everyday practice. Learn. Grow. Shine.',
      og_image: '/assets/logos/logo 3D.png',
    };
    populateSettingsForm(state.settings);
  }
}

function populateSettingsForm(s) {
  if (settingWhatsappInput) {
    settingWhatsappInput.value = s.whatsapp_number || '';
    updateWaTestLink(s.whatsapp_number || '');
  }

  if (settingEmailInput) {
    settingEmailInput.value = s.contact_email || 'support@edubuds.in';
  }

  const titleInput = document.getElementById('setting-title');
  if (titleInput) titleInput.value = s.site_title || '';

  const descInput = document.getElementById('setting-description');
  if (descInput) descInput.value = s.site_description || '';

  const ogInput = document.getElementById('setting-og');
  if (ogInput) ogInput.value = s.og_image || '';

  const fbCoverToggle = document.getElementById('fb-global-show-cover');
  if (fbCoverToggle) {
    fbCoverToggle.checked = s.flipbook_show_cover !== 'false' && s.flipbook_show_cover !== false;
  }
}

function updateWaTestLink(num) {
  const clean = String(num || '').replace(/\D/g, '');
  if (!settingWaTestLink) return;
  if (clean.length >= 7) {
    settingWaTestLink.href = `https://wa.me/${clean}?text=${encodeURIComponent('Assalamu Alaikum! Testing WhatsApp routing from EduBuds CMS.')}`;
    settingWaTestLink.classList.remove('hidden');
  } else {
    settingWaTestLink.classList.add('hidden');
  }
}

if (settingWhatsappInput) {
  settingWhatsappInput.addEventListener('input', (e) => {
    updateWaTestLink(e.target.value);
  });
}

if (settingsForm) {
  settingsForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const btnText = saveSettingsBtn.querySelector('.btn-text');
    const btnSpinner = saveSettingsBtn.querySelector('.btn-spinner');

    btnText.classList.add('hidden');
    btnSpinner.classList.remove('hidden');
    saveSettingsBtn.disabled = true;

    const payload = {
      whatsapp_number: settingWhatsappInput ? settingWhatsappInput.value.trim() : '',
      contact_email: settingEmailInput ? settingEmailInput.value.trim() : 'support@edubuds.in',
      site_title: document.getElementById('setting-title')?.value.trim() || '',
      site_description: document.getElementById('setting-description')?.value.trim() || '',
      og_image: document.getElementById('setting-og')?.value.trim() || '',
    };

    try {
      const res = await apiRequest('/api/cms/settings', {
        method: 'PUT',
        body: JSON.stringify(payload),
      });

      state.settings = res.settings || payload;
      populateSettingsForm(state.settings);

      const waEl = document.getElementById('stat-whatsapp');
      if (waEl) waEl.textContent = formatPhone(state.settings.whatsapp_number);
      if (dashboardTestWaLink) {
        dashboardTestWaLink.href = `https://wa.me/${state.settings.whatsapp_number.replace(/\D/g, '')}?text=${encodeURIComponent('Assalamu Alaikum! Testing EduBuds WhatsApp enquiry routing.')}`;
      }

      showToast('Settings saved successfully!', 'success');
    } catch (err) {
      showToast(err.message || 'Failed to save settings.', 'error');
    } finally {
      btnText.classList.remove('hidden');
      btnSpinner.classList.add('hidden');
      saveSettingsBtn.disabled = false;
    }
  });
}

if (resetSettingsBtn) {
  resetSettingsBtn.addEventListener('click', () => {
    populateSettingsForm(state.settings);
    showToast('Changes discarded.', 'info');
  });
}

/* ═══════════════════════════════════════════════════════════════
   PHASE 2: CATALOGUE (BOOKS & SERIES) OPERATIONS
   ═══════════════════════════════════════════════════════════════ */

async function loadCatalogue() {
  if (booksLoadingEl) booksLoadingEl.classList.remove('hidden');
  if (booksEmptyEl) booksEmptyEl.classList.add('hidden');

  try {
    const [seriesRes, booksRes] = await Promise.all([
      apiRequest('/api/cms/series').catch(() => ({ series: [] })),
      apiRequest('/api/cms/books').catch(() => ({ books: [] })),
    ]);

    state.series = Array.isArray(seriesRes.series) ? seriesRes.series : [];
    state.books = Array.isArray(booksRes.books) ? booksRes.books : [];

    if (state.series.length === 0 && state.books.length === 0) {
      await fallbackLocalSeed();
    }

    if (seriesCountBadge) seriesCountBadge.textContent = state.series.length;

    renderSeriesOptionsInBookModal();
    renderSeriesFilterPills();
    renderBooksGrid();
    await checkCatalogueHealth();
  } catch (err) {
    console.error('[CMS] Failed to load catalogue:', err);
    showToast('Could not load full catalogue from database.', 'error');
  } finally {
    if (booksLoadingEl) booksLoadingEl.classList.add('hidden');
  }
}

/* ── Catalogue Health & Recovery Manager ────────────────────── */
async function checkCatalogueHealth() {
  if (!state.defaultBooks || state.defaultBooks.length === 0) {
    try {
      const res = await fetch('/products.json');
      const data = await res.json();
      if (data && Array.isArray(data.series)) {
        state.defaultBooks = [];
        data.series.forEach(s => {
          if (Array.isArray(s.books)) {
            s.books.forEach((b, idx) => {
              state.defaultBooks.push({
                ...b,
                seriesId: s.id,
                seriesLabel: s.label,
                seriesColor: s.color,
                orderIndex: idx + 1,
                isPublished: true,
              });
            });
          }
        });
      }
    } catch (e) {
      console.warn('Could not load products.json reference:', e);
    }
  }

  if (state.defaultBooks && state.defaultBooks.length > 0) {
    const existingIds = new Set(state.books.map(b => b.id));
    state.missingBooks = state.defaultBooks.filter(db => !existingIds.has(db.id));

    if (openRecoveryBtn && recoveryCountBadge) {
      if (state.missingBooks.length > 0) {
        recoveryCountBadge.textContent = state.missingBooks.length;
        openRecoveryBtn.classList.remove('hidden');
      } else {
        openRecoveryBtn.classList.add('hidden');
      }
    }
  }
}

function openRecoveryModal() {
  if (!recoveryModal) return;
  renderRecoveryModalList();
  recoveryModal.classList.remove('hidden');
}

function renderRecoveryModalList() {
  if (!recoveryItemsList || !recoveryEmptyState || !recoveryListContainer) return;

  if (state.missingBooks.length === 0) {
    recoveryEmptyState.classList.remove('hidden');
    recoveryListContainer.classList.add('hidden');
    return;
  }

  recoveryEmptyState.classList.add('hidden');
  recoveryListContainer.classList.remove('hidden');

  const foundText = document.getElementById('recovery-found-text');
  if (foundText) {
    foundText.textContent = `${state.missingBooks.length} missing curriculum title${state.missingBooks.length === 1 ? '' : 's'} available to restore:`;
  }

  recoveryItemsList.innerHTML = '';
  state.missingBooks.forEach(book => {
    const card = document.createElement('div');
    card.className = 'recovery-item-card';
    card.innerHTML = `
      <div class="recovery-item-left">
        <img class="recovery-item-thumb" src="${escapeHtml(book.image || '/assets/placeholder-cover.svg')}" alt="${escapeHtml(book.title)}" onerror="this.onerror=null; this.src='/assets/placeholder-cover.svg'">
        <div class="recovery-item-meta">
          <span class="recovery-item-title">${escapeHtml(book.title)}${book.subtitle ? ' — ' + escapeHtml(book.subtitle) : ''}</span>
          <span class="recovery-item-sub">${escapeHtml(book.seriesLabel || book.seriesId)} • ID: <code>${escapeHtml(book.id)}</code></span>
        </div>
      </div>
      <button type="button" class="btn btn-secondary btn-sm restore-single-btn" data-id="${escapeHtml(book.id)}">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width:14px;height:14px;"><polyline points="1 4 1 10 7 10"></polyline><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"></path></svg>
        <span>Restore</span>
      </button>
    `;

    card.querySelector('.restore-single-btn').addEventListener('click', async (e) => {
      const btn = e.currentTarget;
      btn.disabled = true;
      btn.innerHTML = '<span class="btn-spinner" style="width:12px;height:12px;"></span> Restoring...';
      try {
        await apiRequest('/api/cms/books', {
          method: 'POST',
          body: JSON.stringify(book),
        });
        showToast(`Restored "${book.title}" to catalogue!`, 'success');
        await loadCatalogue();
        renderRecoveryModalList();
      } catch (err) {
        showToast(err.message || 'Failed to restore book.', 'error');
        btn.disabled = false;
        btn.innerHTML = 'Restore';
      }
    });

    recoveryItemsList.appendChild(card);
  });
}

if (openRecoveryBtn) {
  openRecoveryBtn.addEventListener('click', openRecoveryModal);
}

if (restoreAllMissingBtn) {
  restoreAllMissingBtn.addEventListener('click', async () => {
    if (state.missingBooks.length === 0) return;
    restoreAllMissingBtn.disabled = true;
    restoreAllMissingBtn.textContent = 'Restoring All...';

    try {
      for (const book of state.missingBooks) {
        await apiRequest('/api/cms/books', {
          method: 'POST',
          body: JSON.stringify(book),
        }).catch(err => console.warn('Restore book failed:', book.id, err));
      }
      showToast('All missing catalogue books restored successfully!', 'success');
      closeModal('recovery-modal');
      await loadCatalogue();
    } catch (err) {
      showToast(err.message || 'Failed to restore all books.', 'error');
    } finally {
      restoreAllMissingBtn.disabled = false;
      restoreAllMissingBtn.textContent = 'Restore All Missing';
    }
  });
}

async function fallbackLocalSeed() {
  try {
    const res = await fetch('/api/products');
    const json = await res.json();
    if (json && json.series) {
      state.series = json.series.map(s => ({
        id: s.id,
        label: s.label,
        tagline: s.tagline || '',
        description: s.description || '',
        color: s.color || '#0878c9',
        colorLight: s.colorLight || '#e7f2ff',
        orderIndex: 0,
      }));

      const allBooks = [];
      json.series.forEach(s => {
        if (s.books) {
          s.books.forEach((b, idx) => {
            allBooks.push({
              ...b,
              seriesId: s.id,
              seriesLabel: s.label,
              seriesColor: s.color,
              isPublished: true,
              orderIndex: idx,
            });
          });
        }
      });
      state.books = allBooks;
    }
  } catch {
    // ignore
  }
}

/* ── Filter Pills Rendering ────────────────────────────────── */
function renderSeriesFilterPills() {
  if (!seriesFilterPillsEl) return;
  seriesFilterPillsEl.innerHTML = '';

  // "All Books" Pill
  const allCount = state.books.length;
  const allPill = document.createElement('button');
  allPill.className = `filter-pill ${state.activeSeriesFilter === 'all' ? 'active' : ''}`;
  allPill.innerHTML = `
    <span>All Books</span>
    <span class="pill-count">${allCount}</span>
  `;
  allPill.addEventListener('click', () => {
    state.activeSeriesFilter = 'all';
    renderSeriesFilterPills();
    renderBooksGrid();
  });
  seriesFilterPillsEl.appendChild(allPill);

  // Per-Series Pills
  state.series.forEach(s => {
    const count = state.books.filter(b => (b.seriesId || b.series_id) === s.id).length;
    const pill = document.createElement('button');
    pill.className = `filter-pill ${state.activeSeriesFilter === s.id ? 'active' : ''}`;
    pill.innerHTML = `
      <span class="pill-dot" style="background:${s.color}"></span>
      <span>${escapeHtml(s.label)}</span>
      <span class="pill-count">${count}</span>
    `;
    pill.addEventListener('click', () => {
      state.activeSeriesFilter = s.id;
      renderSeriesFilterPills();
      renderBooksGrid();
    });
    seriesFilterPillsEl.appendChild(pill);
  });
}

function renderSeriesOptionsInBookModal() {
  if (!bookFieldSeries) return;
  bookFieldSeries.innerHTML = '';

  state.series.forEach(s => {
    const opt = document.createElement('option');
    opt.value = s.id;
    opt.textContent = s.label;
    bookFieldSeries.appendChild(opt);
  });
}

/* ── Dynamic Book Cover Matcher & Reconciler ───────────────── */
function extractTokens(str) {
  if (!str) return [];
  const cleaned = String(str)
    .toLowerCase()
    .replace(/^edubuds-\d+-/, '')
    .replace(/-[a-z0-9]{10,}(\.[a-z0-9]+)?$/i, '')
    .replace(/\.[a-z0-9]+$/i, '');

  return cleaned
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(t => t.length > 0 && !['edubuds', 'png', 'jpg', 'jpeg', 'webp', 'svg', 'as', 'cover', 'the', 'and', 'for'].includes(t));
}

function scoreAssetMatch(assetName, book) {
  const assetTokens = extractTokens(assetName);
  if (!assetTokens.length) return 0;

  const bookIdTokens = extractTokens(book.id);
  const bookSubTokens = extractTokens(book.subtitle);
  const bookTitleTokens = extractTokens(book.title);
  const allBookTokens = Array.from(new Set([...bookIdTokens, ...bookSubTokens, ...bookTitleTokens]));

  // Strict numeric guard: if asset has number (e.g. "1"), book MUST match that number
  const assetNumbers = assetTokens.filter(t => /^\d+$/.test(t));
  const bookNumbers = allBookTokens.filter(t => /^\d+$/.test(t));
  if (assetNumbers.length > 0 && bookNumbers.length > 0) {
    const hasCommonNumber = assetNumbers.some(n => bookNumbers.includes(n));
    if (!hasCommonNumber) return 0;
  }

  let matchCount = 0;
  for (const at of assetTokens) {
    if (allBookTokens.includes(at)) {
      matchCount += 1;
    }
  }

  return matchCount / Math.max(assetTokens.length, 1);
}

function findBestMatchingBook(assetName) {
  let bestScore = 0;
  let bestBook = null;

  for (const book of state.books) {
    const s = scoreAssetMatch(assetName, book);
    if (s > bestScore && s >= 0.5) {
      bestScore = s;
      bestBook = book;
    }
  }

  return bestBook;
}

function findMatchingAssetForBook(book, mediaList = state.media) {
  const cloudMedia = (mediaList || []).filter(m => m.isBlob || (m.url && m.url.startsWith('http')));
  let bestScore = 0;
  let bestAsset = null;

  for (const asset of cloudMedia) {
    const s = scoreAssetMatch(asset.name, book);
    if (s > bestScore && s >= 0.5) {
      bestScore = s;
      bestAsset = asset;
    }
  }

  return bestAsset;
}

async function applyCoverToBook(bookId, assetUrl) {
  try {
    showToast('Saving cover to database & publishing live...', 'info');
    const res = await apiRequest('/api/cms/books', {
      method: 'PUT',
      body: JSON.stringify({
        id: bookId,
        image: assetUrl,
      }),
    });

    if (res && res.book) {
      const idx = state.books.findIndex(b => b.id === bookId);
      if (idx !== -1) {
        state.books[idx] = { ...state.books[idx], ...res.book };
      }
      renderBooksGrid();
      showToast(`✓ Cover updated for "${res.book.title} ${res.book.subtitle || ''}"!`, 'success', 5000);
      return res.book;
    }
  } catch (err) {
    console.error('[CMS] Failed to apply cover to book:', err);
    showToast(err.message || 'Failed to update book cover.', 'error');
    throw err;
  }
}

async function reconcileAllCloudCovers() {
  const unlinkedBooks = state.books.filter(b => {
    const img = (b.image || '').trim();
    return !img || img.startsWith('/assets/Resource/') || img.includes('placeholder-cover');
  });

  if (!unlinkedBooks.length) {
    showToast('All catalogue books already have active cloud covers!', 'info');
    return;
  }

  const matches = [];
  for (const b of unlinkedBooks) {
    const asset = findMatchingAssetForBook(b);
    if (asset) {
      matches.push({ book: b, asset });
    }
  }

  if (matches.length === 0) {
    showToast('No matching cloud assets found in Media Library for unlinked books.', 'info');
    return;
  }

  const confirmMsg = `Found ${matches.length} matching cloud asset(s):\n\n` +
    matches.map(m => `• "${m.book.title} ${m.book.subtitle || ''}" ➔ ${m.asset.name}`).join('\n') +
    `\n\nApply and publish these covers to the live site now?`;

  if (!confirm(confirmMsg)) return;

  showToast(`Linking ${matches.length} book cover(s)...`, 'info');
  let successCount = 0;

  for (const m of matches) {
    try {
      await applyCoverToBook(m.book.id, m.asset.url);
      successCount += 1;
    } catch (err) {
      console.error(`Failed to link ${m.book.id}:`, err);
    }
  }

  showToast(`✓ Successfully linked ${successCount} cover(s) to the live catalogue!`, 'success', 5000);
}

function updateAssignComparisonPreview() {
  const select = document.getElementById('assign-target-book');
  const card = document.getElementById('assign-comparison-card');
  const currImg = document.getElementById('assign-current-cover-img');
  const currTitle = document.getElementById('assign-current-cover-title');
  const newImg = document.getElementById('assign-new-cover-img');
  const newTitle = document.getElementById('assign-new-cover-title');
  const targetUrl = document.getElementById('assign-target-url')?.value;

  if (!select || !card) return;

  const selectedId = select.value;
  const book = state.books.find(b => b.id === selectedId);

  if (!book) {
    card.classList.add('hidden');
    return;
  }

  card.classList.remove('hidden');
  const hasCover = Boolean(book.image && !book.image.startsWith('/assets/Resource/') && !book.image.includes('placeholder-cover'));
  if (currImg) currImg.src = hasCover ? book.image : '/assets/placeholder-cover.svg';
  if (currTitle) {
    currTitle.textContent = hasCover ? 'Active Live Cover' : 'Placeholder (No Cover)';
    currTitle.className = hasCover ? 'comparison-caption' : 'comparison-caption text-dim';
  }
  if (newImg && targetUrl) {
    newImg.src = targetUrl;
  }
  if (newTitle) {
    newTitle.textContent = 'Will be published live';
  }
}

function openAssignMediaModal(assetUrl, assetName) {
  const modal = document.getElementById('assign-media-modal');
  const targetUrlInput = document.getElementById('assign-target-url');
  const previewImg = document.getElementById('assign-preview-img');
  const previewName = document.getElementById('assign-preview-name');
  const previewUrl = document.getElementById('assign-preview-url');
  const previewFormat = document.getElementById('assign-preview-format');
  const select = document.getElementById('assign-target-book');

  if (!modal || !select) return;

  targetUrlInput.value = assetUrl;
  if (previewImg) previewImg.src = assetUrl;
  if (previewName) previewName.textContent = assetName || 'Media Asset';
  if (previewUrl) previewUrl.textContent = assetUrl;

  const ext = (assetName ? assetName.split('.').pop() || 'IMG' : 'IMG').toUpperCase();
  if (previewFormat) previewFormat.textContent = ext;

  select.innerHTML = '<option value="" disabled selected>Select a curriculum title...</option>';

  const matchedBook = findBestMatchingBook(assetName);

  state.series.forEach(s => {
    const seriesBooks = state.books.filter(b => (b.seriesId || b.series_id) === s.id);
    if (!seriesBooks.length) return;

    const group = document.createElement('optgroup');
    group.label = s.label;

    seriesBooks.forEach(b => {
      const opt = document.createElement('option');
      opt.value = b.id;
      const fullTitle = `${b.title}${b.subtitle ? ' - ' + b.subtitle : ''}`;
      opt.textContent = fullTitle;
      if (matchedBook && matchedBook.id === b.id) {
        opt.selected = true;
      }
      group.appendChild(opt);
    });

    select.appendChild(group);
  });

  updateAssignComparisonPreview();
  modal.classList.remove('hidden');
}

/* ── Books Grid Rendering ──────────────────────────────────── */
function renderBooksGrid() {
  if (!booksGridEl) return;

  const query = state.searchQuery.toLowerCase().trim();
  const filtered = state.books.filter(book => {
    const seriesMatch = state.activeSeriesFilter === 'all' || (book.seriesId || book.series_id) === state.activeSeriesFilter;
    if (!seriesMatch) return false;

    if (state.statusFilter === 'published' && !book.isPublished) return false;
    if (state.statusFilter === 'draft' && book.isPublished) return false;

    if (query) {
      const matchTitle = (book.title || '').toLowerCase().includes(query);
      const matchSub = (book.subtitle || '').toLowerCase().includes(query);
      const matchDesc = (book.description || '').toLowerCase().includes(query);
      const matchTags = Array.isArray(book.tags) ? book.tags.some(t => t.toLowerCase().includes(query)) : (book.tags || '').toLowerCase().includes(query);
      return matchTitle || matchSub || matchDesc || matchTags;
    }

    return true;
  });

  if (filtered.length === 0) {
    booksGridEl.innerHTML = '';
    if (booksEmptyEl) booksEmptyEl.classList.remove('hidden');
    return;
  }

  if (booksEmptyEl) booksEmptyEl.classList.add('hidden');
  booksGridEl.innerHTML = '';

  filtered.forEach(book => {
    const seriesObj = state.series.find(s => s.id === (book.seriesId || book.series_id)) || {};
    const seriesColor = seriesObj.color || book.seriesColor || '#0878c9';
    const seriesLabel = seriesObj.label || book.seriesLabel || book.seriesId || 'Curriculum';

    // Calculate sequential order within its series
    const targetSeriesId = book.seriesId || book.series_id;
    const seriesBooks = state.books
      .filter(b => (b.seriesId || b.series_id) === targetSeriesId)
      .sort((a, b) => {
        const oA = a.orderIndex ?? a.order_index ?? 0;
        const oB = b.orderIndex ?? b.order_index ?? 0;
        return oA - oB;
      });
    const seriesIndex = seriesBooks.findIndex(b => b.id === book.id);
    const orderInSeries = seriesIndex >= 0 ? seriesIndex + 1 : (book.orderIndex ?? book.order_index ?? 0) + 1;
    const canMoveEarlier = seriesIndex > 0;
    const canMoveLater = seriesIndex >= 0 && seriesIndex < seriesBooks.length - 1;

    const hasActiveCover = Boolean(book.image && !book.image.startsWith('/assets/Resource/') && !book.image.includes('placeholder-cover'));
    const matchedAsset = !hasActiveCover ? findMatchingAssetForBook(book) : null;

    const card = document.createElement('div');
    card.className = `book-admin-card ${!book.isPublished ? 'draft' : ''}`;
    card.id = `book-card-${book.id}`;

    card.innerHTML = `
      <div class="book-admin-header">
        <img class="book-admin-cover" src="${escapeHtml(book.image || '/assets/placeholder-cover.svg')}" alt="${escapeHtml(book.title)}" loading="lazy" onerror="this.onerror=null; this.src='/assets/placeholder-cover.svg'">
        <div class="book-admin-meta">
          <div class="book-meta-top">
            <span class="book-series-pill" style="background:${seriesColor}">${escapeHtml(seriesLabel)}</span>
            <span class="book-order-pill" title="Order Index in Series: #${orderInSeries} (order_index: ${book.orderIndex ?? book.order_index ?? 0})">#${orderInSeries}</span>
          </div>
          <h4 class="book-admin-title" title="${escapeHtml(book.title)}">${escapeHtml(book.title)}</h4>
          <span class="book-admin-subtitle">${book.subtitle ? escapeHtml(book.subtitle) : '&nbsp;'}</span>
          <span class="book-admin-id-tag">ID: ${escapeHtml(book.id)}</span>
        </div>
      </div>

      ${matchedAsset ? `
        <div class="smart-asset-pill" title="Detected matching cloud cover in Media Library: ${escapeHtml(matchedAsset.name)}">
          <span class="pill-sparkle">✨</span>
          <span class="pill-title">Detected Cloud Asset: <strong>${escapeHtml(matchedAsset.name)}</strong></span>
          <button type="button" class="btn-quick-link" data-book-id="${escapeHtml(book.id)}" data-url="${escapeHtml(matchedAsset.url)}">
            1-Click Link
          </button>
        </div>
      ` : ''}

      <p class="book-admin-desc">${escapeHtml(book.description || 'No description provided.')}</p>

      <div class="book-admin-footer">
        <label class="status-toggle-label" title="Toggle publication on live site">
          <span class="custom-switch">
            <input type="checkbox" class="book-publish-toggle" data-id="${escapeHtml(book.id)}" ${book.isPublished ? 'checked' : ''}>
            <span class="switch-slider"></span>
          </span>
          <span class="status-text">${book.isPublished ? 'Live' : 'Draft'}</span>
        </label>

        <div class="book-order-controls" title="Change display order in series">
          <button type="button" class="btn-order-move btn-move-earlier" data-id="${escapeHtml(book.id)}" title="Move Earlier (swap with #${orderInSeries - 1})" ${!canMoveEarlier ? 'disabled' : ''}>
            <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="15 18 9 12 15 6"></polyline></svg>
          </button>
          <button type="button" class="btn-order-move btn-move-later" data-id="${escapeHtml(book.id)}" title="Move Later (swap with #${orderInSeries + 1})" ${!canMoveLater ? 'disabled' : ''}>
            <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="9 18 15 12 9 6"></polyline></svg>
          </button>
        </div>

        <div class="card-action-btns">
          <button type="button" class="icon-action-btn duplicate-btn duplicate-book-btn" data-id="${escapeHtml(book.id)}" title="Duplicate this book as a new entry">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>
          </button>
          <button type="button" class="icon-action-btn edit-book-btn" data-id="${escapeHtml(book.id)}" title="Edit book details">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 20h9"></path><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path></svg>
          </button>
          <button type="button" class="icon-action-btn delete-btn delete-book-btn" data-id="${escapeHtml(book.id)}" title="Delete book">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
          </button>
        </div>
      </div>
    `;

    booksGridEl.appendChild(card);
  });

  booksGridEl.querySelectorAll('.book-publish-toggle').forEach(input => {
    input.addEventListener('change', async (e) => {
      const bookId = e.target.dataset.id;
      const nextState = e.target.checked;
      await handleToggleBookPublish(bookId, nextState, e.target);
    });
  });

  booksGridEl.querySelectorAll('.btn-quick-link').forEach(btn => {
    btn.addEventListener('click', async (e) => {
      e.stopPropagation();
      const bookId = btn.dataset.bookId;
      const url = btn.dataset.url;
      btn.disabled = true;
      btn.textContent = 'Linking...';
      try {
        await applyCoverToBook(bookId, url);
      } catch (err) {
        btn.disabled = false;
        btn.textContent = 'Retry Link';
      }
    });
  });

  booksGridEl.querySelectorAll('.duplicate-book-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const bookId = btn.dataset.id;
      openBookModal('duplicate', bookId);
    });
  });

  booksGridEl.querySelectorAll('.edit-book-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const bookId = btn.dataset.id;
      openBookModal('edit', bookId);
    });
  });

  booksGridEl.querySelectorAll('.delete-book-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const bookId = btn.dataset.id;
      const b = state.books.find(x => x.id === bookId);
      openDeleteModal('book', bookId, b ? b.title : bookId);
    });
  });

  booksGridEl.querySelectorAll('.btn-move-earlier').forEach(btn => {
    btn.addEventListener('click', async (e) => {
      e.stopPropagation();
      await handleMoveBook(btn.dataset.id, -1);
    });
  });

  booksGridEl.querySelectorAll('.btn-move-later').forEach(btn => {
    btn.addEventListener('click', async (e) => {
      e.stopPropagation();
      await handleMoveBook(btn.dataset.id, 1);
    });
  });
}

if (catalogueSearchInput) {
  catalogueSearchInput.addEventListener('input', (e) => {
    state.searchQuery = e.target.value;
    renderBooksGrid();
  });
}

if (catalogueStatusSelect) {
  catalogueStatusSelect.addEventListener('change', (e) => {
    state.statusFilter = e.target.value;
    renderBooksGrid();
  });
}

/* ── Toggle Book Publish Status ────────────────────────────── */
async function handleToggleBookPublish(bookId, isPublished, inputEl) {
  try {
    await apiRequest('/api/cms/books', {
      method: 'PUT',
      body: JSON.stringify({
        id: bookId,
        action: 'toggle_publish',
        isPublished,
      }),
    });

    const b = state.books.find(x => x.id === bookId);
    if (b) b.isPublished = isPublished;

    const card = document.getElementById(`book-card-${bookId}`);
    if (card) {
      card.classList.toggle('draft', !isPublished);
      const statusText = card.querySelector('.status-text');
      if (statusText) statusText.textContent = isPublished ? 'Live' : 'Draft';
    }

    showToast(`Book is now ${isPublished ? 'Live in catalogue' : 'Hidden as draft'}`, 'success');
    loadDashboard();
  } catch (err) {
    if (inputEl) inputEl.checked = !isPublished;
    showToast(err.message || 'Could not update publication status.', 'error');
  }
}

/* ── Dynamic Book Reordering (Move Earlier / Later) ───────── */
async function handleMoveBook(bookId, direction) {
  const book = state.books.find(b => b.id === bookId);
  if (!book) return;

  const targetSeriesId = book.seriesId || book.series_id;
  // Get all books in this series sorted by current orderIndex
  const seriesBooks = state.books
    .filter(b => (b.seriesId || b.series_id) === targetSeriesId)
    .sort((a, b) => {
      const oA = a.orderIndex ?? a.order_index ?? 0;
      const oB = b.orderIndex ?? b.order_index ?? 0;
      return oA - oB;
    });

  const currIdx = seriesBooks.findIndex(b => b.id === bookId);
  if (currIdx < 0) return;

  const newIdx = currIdx + direction;
  if (newIdx < 0 || newIdx >= seriesBooks.length) return;

  // Snapshot previous state for rollback on error
  const prevOrderMap = new Map();
  seriesBooks.forEach(b => {
    prevOrderMap.set(b.id, b.orderIndex ?? b.order_index ?? 0);
  });

  // Swap elements in seriesBooks
  const [movedBook] = seriesBooks.splice(currIdx, 1);
  seriesBooks.splice(newIdx, 0, movedBook);

  // Update orderIndex sequentially on all books in this series
  seriesBooks.forEach((b, i) => {
    b.orderIndex = i;
    b.order_index = i;
    const globalB = state.books.find(x => x.id === b.id);
    if (globalB) {
      globalB.orderIndex = i;
      globalB.order_index = i;
    }
  });

  // Re-sort state.books so everything stays consistently ordered
  state.books.sort((a, b) => {
    const sA = (a.seriesId || a.series_id) || '';
    const sB = (b.seriesId || b.series_id) || '';
    if (sA !== sB) return sA.localeCompare(sB);
    return (a.orderIndex ?? a.order_index ?? 0) - (b.orderIndex ?? b.order_index ?? 0);
  });

  // Immediate optimistic UI render
  renderBooksGrid();
  showToast(`Moved "${book.subtitle || book.title}" to position #${newIdx + 1}`, 'success', 2000);

  try {
    const orderedBookIds = seriesBooks.map(b => b.id);
    await apiRequest('/api/cms/books', {
      method: 'PUT',
      body: JSON.stringify({
        action: 'reorder',
        seriesId: targetSeriesId,
        orderedBookIds,
      }),
    });
  } catch (err) {
    console.error('[CMS] Failed to persist book reordering:', err);
    // Rollback
    seriesBooks.forEach(b => {
      const oldVal = prevOrderMap.get(b.id) ?? 0;
      b.orderIndex = oldVal;
      b.order_index = oldVal;
      const globalB = state.books.find(x => x.id === b.id);
      if (globalB) {
        globalB.orderIndex = oldVal;
        globalB.order_index = oldVal;
      }
    });
    renderBooksGrid();
    showToast('Failed to save updated book order.', 'error');
  }
}

/* ── Book Modal Duplication & Templating ───────────────────── */
function renderDuplicateSourceOptions(selectedBookId = null) {
  if (!bookDuplicateSourceSelect) return;
  bookDuplicateSourceSelect.innerHTML = '<option value="">— Select book template —</option>';

  const currentSeries = state.series || [];

  currentSeries.forEach(series => {
    const seriesBooks = state.books.filter(b => (b.seriesId || b.series_id) === series.id);
    if (!seriesBooks.length) return;

    const optgroup = document.createElement('optgroup');
    optgroup.label = series.label || series.id;

    // Sort books by order index
    seriesBooks.sort((a, b) => (a.orderIndex ?? a.order_index ?? 0) - (b.orderIndex ?? b.order_index ?? 0));

    seriesBooks.forEach(b => {
      const opt = document.createElement('option');
      opt.value = b.id;
      const sub = b.subtitle ? ` (${b.subtitle})` : '';
      opt.textContent = `${b.title}${sub}`;
      if (selectedBookId && b.id === selectedBookId) {
        opt.selected = true;
      }
      optgroup.appendChild(opt);
    });

    bookDuplicateSourceSelect.appendChild(optgroup);
  });

  const unassigned = state.books.filter(b => !currentSeries.some(s => s.id === (b.seriesId || b.series_id)));
  if (unassigned.length) {
    const optgroup = document.createElement('optgroup');
    optgroup.label = 'Other Titles';
    unassigned.forEach(b => {
      const opt = document.createElement('option');
      opt.value = b.id;
      const sub = b.subtitle ? ` (${b.subtitle})` : '';
      opt.textContent = `${b.title}${sub}`;
      if (selectedBookId && b.id === selectedBookId) {
        opt.selected = true;
      }
      optgroup.appendChild(opt);
    });
    bookDuplicateSourceSelect.appendChild(optgroup);
  }

  if (bookDuplicateApplyBtn) {
    bookDuplicateApplyBtn.disabled = !bookDuplicateSourceSelect.value;
  }
}

function generateUniqueBookId(seriesId, title, subtitle) {
  const seriesSlug = (seriesId || 'book').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  const titleSlug = (title || 'title').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  const subSlug = subtitle ? '-' + subtitle.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') : '';

  let base = `${seriesSlug}-${titleSlug}${subSlug}`.slice(0, 50).replace(/(^-|-$)/g, '');
  if (!base) base = 'book-' + Date.now();

  let candidate = base;
  let counter = 2;
  while (state.books.some(b => b.id === candidate)) {
    candidate = `${base}-${counter}`.slice(0, 60);
    counter++;
  }

  if (bookFieldId) {
    bookFieldId.value = candidate;
    bookFieldId.dataset.dirty = 'true';
  }
  return candidate;
}

function generateWaTemplateForCurrentBook() {
  const title = (bookFieldTitle ? bookFieldTitle.value : '').trim() || 'Book';
  const sub = (bookFieldSubtitle ? bookFieldSubtitle.value : '').trim();
  const full = `${title}${sub ? ' (' + sub + ')' : ''}`;
  if (bookFieldWa) {
    bookFieldWa.value = `Assalamu Alaikum! I am interested in ordering the EduBuds "${full}". Could you please share details on pricing, availability, and how to place an order?`;
  }
}

function duplicateFromBook(sourceBookId) {
  const sourceBook = state.books.find(b => b.id === sourceBookId);
  if (!sourceBook) return;

  const targetSeriesId = sourceBook.seriesId || sourceBook.series_id || '';
  if (bookFieldSeries) bookFieldSeries.value = targetSeriesId;

  // Title
  if (bookFieldTitle) bookFieldTitle.value = sourceBook.title || '';

  // Smart Subtitle Increment:
  // e.g. "Grade 1" -> "Grade 2", "Book 3" -> "Book 4", "Volume 1" -> "Volume 2", "Part 1" -> "Part 2"
  const rawSub = (sourceBook.subtitle || '').trim();
  let nextSub = rawSub;
  const numMatch = rawSub.match(/^(.*?)(\d+)(\s*)$/);
  if (numMatch) {
    const prefix = numMatch[1];
    const currentNum = parseInt(numMatch[2], 10);
    const suffix = numMatch[3];
    nextSub = `${prefix}${currentNum + 1}${suffix}`;
  }
  if (bookFieldSubtitle) bookFieldSubtitle.value = nextSub;

  // Smart Order Index: Highest order index in this series + 1
  const seriesBooks = state.books.filter(b => (b.seriesId || b.series_id) === targetSeriesId);
  const maxOrder = seriesBooks.reduce((max, b) => Math.max(max, b.orderIndex ?? b.order_index ?? 0), 0);
  if (bookFieldOrder) bookFieldOrder.value = maxOrder + 1;

  // Tags & Description
  if (bookFieldTags) {
    bookFieldTags.value = Array.isArray(sourceBook.tags) ? sourceBook.tags.join(', ') : (sourceBook.tags || '');
  }
  if (bookFieldDesc) {
    bookFieldDesc.value = sourceBook.description || '';
  }
  if (bookFieldDimensions) {
    bookFieldDimensions.value = sourceBook.dimensions || '';
  }
  if (bookFieldPages) {
    bookFieldPages.value = sourceBook.pageCount || sourceBook.page_count || '';
  }
  if (bookFieldPrice) {
    bookFieldPrice.value = sourceBook.price || '';
  }

  // Cover image: retain source cover as visual starter
  const sourceImage = sourceBook.image || '/assets/placeholder-cover.svg';
  if (bookFieldImage) bookFieldImage.value = sourceImage;
  updateCoverPreview(sourceImage);

  // Generate clean unique ID
  generateUniqueBookId(targetSeriesId, sourceBook.title, nextSub);

  // Synchronize WhatsApp template
  generateWaTemplateForCurrentBook();

  // Published toggle defaults to active for new book
  if (bookFieldPublished) bookFieldPublished.checked = true;

  // Form mode is create (saving will POST a brand new book)
  if (bookFieldMode) bookFieldMode.value = 'create';
  if (bookFieldId) bookFieldId.disabled = false;

  // Visual context badges
  if (bookModalTitle) bookModalTitle.textContent = 'Add New Book (Duplicate)';
  const subEl = document.getElementById('book-modal-sub');
  if (subEl) {
    subEl.textContent = `Cloned template from "${sourceBook.title}${rawSub ? ' - ' + rawSub : ''}". Modify fields and save.`;
  }

  if (bookDuplicateBanner) {
    bookDuplicateBanner.classList.remove('hidden');
    if (bookDuplicateBannerDesc) {
      bookDuplicateBannerDesc.textContent = `Pre-populated from "${sourceBook.title}${rawSub ? ' - ' + rawSub : ''}". Adjust subtitle, slug, or cover image below and save as a new book.`;
    }
  }

  if (bookDuplicateClearBtn) {
    bookDuplicateClearBtn.classList.remove('hidden');
  }

  if (bookDuplicateSourceSelect) {
    bookDuplicateSourceSelect.value = sourceBookId;
  }
  if (bookDuplicateApplyBtn) {
    bookDuplicateApplyBtn.disabled = true;
  }

  // Automatically focus on the Subtitle field for quickest editing
  setTimeout(() => {
    if (bookFieldSubtitle) {
      bookFieldSubtitle.focus();
      bookFieldSubtitle.select();
    }
  }, 100);
}

/* ── Book Modal (Add / Edit) ───────────────────────────────── */
function openBookModal(mode = 'create', bookId = null) {
  if (!bookModal) return;

  bookModalForm.reset();
  renderSeriesOptionsInBookModal();

  if (mode === 'edit') {
    bookFieldMode.value = 'edit';
    if (bookDuplicateBar) bookDuplicateBar.classList.add('hidden');
    if (bookDuplicateBanner) bookDuplicateBanner.classList.add('hidden');

    bookModalTitle.textContent = 'Edit Book';
    const subEl = document.getElementById('book-modal-sub');
    if (subEl) subEl.textContent = `Editing: ${bookId}`;

    const book = state.books.find(b => b.id === bookId);
    if (!book) return;

    bookFieldSeries.value = book.seriesId || book.series_id || '';
    bookFieldId.value = book.id;
    bookFieldId.disabled = true;
    bookFieldTitle.value = book.title || '';
    bookFieldSubtitle.value = book.subtitle || '';
    bookFieldImage.value = book.image || '';
    updateCoverPreview(book.image || '');
    bookFieldTags.value = Array.isArray(book.tags) ? book.tags.join(', ') : (book.tags || '');
    bookFieldOrder.value = book.orderIndex ?? book.order_index ?? 0;
    if (bookFieldDimensions) bookFieldDimensions.value = book.dimensions || '';
    if (bookFieldPages) bookFieldPages.value = book.pageCount || book.page_count || '';
    if (bookFieldPrice) bookFieldPrice.value = book.price || '';
    bookFieldDesc.value = book.description || '';
    bookFieldWa.value = book.whatsappMessage || book.whatsapp_message || '';
    bookFieldPublished.checked = Boolean(book.isPublished);

    bookModal.classList.remove('hidden');
    return;
  }

  // Mode is 'create' or 'duplicate'
  bookFieldMode.value = 'create';
  if (bookDuplicateBar) bookDuplicateBar.classList.remove('hidden');

  if (mode === 'duplicate' && bookId) {
    renderDuplicateSourceOptions(bookId);
    duplicateFromBook(bookId);
  } else {
    // Fresh create
    bookModalTitle.textContent = 'Add New Book';
    const subEl = document.getElementById('book-modal-sub');
    if (subEl) subEl.textContent = 'Add a curriculum title to your public catalogue.';
    bookFieldPublished.checked = true;
    if (state.activeSeriesFilter !== 'all') {
      bookFieldSeries.value = state.activeSeriesFilter;
    }
    const currentTargetSeries = bookFieldSeries.value || 'islamic-studies';
    const sBooks = state.books.filter(b => (b.seriesId || b.series_id) === currentTargetSeries);
    bookFieldOrder.value = sBooks.length;
    const seriesDefaultDim = sBooks.find(b => (b.dimensions || '').trim())?.dimensions || '';
    if (bookFieldDimensions) bookFieldDimensions.value = seriesDefaultDim;
    if (bookFieldPages) bookFieldPages.value = '';
    if (bookFieldPrice) bookFieldPrice.value = '';
    bookFieldImage.value = '/assets/placeholder-cover.svg';
    updateCoverPreview('/assets/placeholder-cover.svg');

    bookFieldId.disabled = false;
    delete bookFieldId.dataset.dirty;

    renderDuplicateSourceOptions();
    if (bookDuplicateBanner) bookDuplicateBanner.classList.add('hidden');
    if (bookDuplicateClearBtn) bookDuplicateClearBtn.classList.add('hidden');
  }

  bookModal.classList.remove('hidden');
}

function updateCoverPreview(url) {
  if (!bookCoverPreview) return;
  const clean = (url || '').trim();
  if (clean && clean !== '/assets/placeholder-cover.svg') {
    bookCoverPreview.src = clean;
    if (clearCoverBtn) clearCoverBtn.classList.remove('hidden');
  } else {
    bookCoverPreview.src = '/assets/placeholder-cover.svg';
    if (clearCoverBtn) clearCoverBtn.classList.add('hidden');
  }
}

if (bookFieldImage) {
  bookFieldImage.addEventListener('input', (e) => {
    updateCoverPreview(e.target.value);
  });
}

if (clearCoverBtn) {
  clearCoverBtn.addEventListener('click', () => {
    if (bookFieldImage) bookFieldImage.value = '';
    updateCoverPreview('');
  });
}

if (uploadCoverDirectBtn) {
  uploadCoverDirectBtn.addEventListener('click', () => {
    // When direct upload completes, set the book's cover image automatically & persist if editing
    state.uploadTargetCallback = async (uploadedUrl) => {
      if (bookFieldImage) {
        bookFieldImage.value = uploadedUrl;
        updateCoverPreview(uploadedUrl);
      }

      const currentBookId = bookFieldId ? bookFieldId.value.trim() : null;
      const mode = bookFieldMode ? bookFieldMode.value : 'create';

      if (mode === 'edit' && currentBookId) {
        await applyCoverToBook(currentBookId, uploadedUrl);
      } else {
        showToast('Cover updated with uploaded asset! Click "Save Book" below to complete.', 'success');
      }
    };
    openUploadModal();
  });
}

if (browseMediaForBookBtn) {
  browseMediaForBookBtn.addEventListener('click', () => {
    openMediaPicker();
  });
}

if (bookFieldTitle) {
  bookFieldTitle.addEventListener('input', () => {
    if (bookFieldMode.value === 'create' && !bookFieldId.dataset.dirty) {
      const seriesSlug = bookFieldSeries.value || 'book';
      const titleSlug = bookFieldTitle.value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
      const subSlug = bookFieldSubtitle.value ? '-' + bookFieldSubtitle.value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') : '';
      bookFieldId.value = `${seriesSlug}-${titleSlug}${subSlug}`.slice(0, 50);
    }
  });
}

if (bookFieldSubtitle) {
  bookFieldSubtitle.addEventListener('input', () => {
    if (bookFieldMode.value === 'create' && !bookFieldId.dataset.dirty) {
      const seriesSlug = bookFieldSeries.value || 'book';
      const titleSlug = (bookFieldTitle ? bookFieldTitle.value : '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
      const subSlug = bookFieldSubtitle.value ? '-' + bookFieldSubtitle.value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') : '';
      bookFieldId.value = `${seriesSlug}-${titleSlug}${subSlug}`.slice(0, 50);
    }
  });
}

if (bookFieldSeries) {
  bookFieldSeries.addEventListener('change', () => {
    if (bookFieldMode && bookFieldMode.value === 'create') {
      const sBooks = state.books.filter(b => (b.seriesId || b.series_id) === bookFieldSeries.value);
      if (bookFieldOrder) bookFieldOrder.value = sBooks.length;
      if (bookFieldDimensions && !bookFieldDimensions.value.trim()) {
        const seriesDefaultDim = sBooks.find(b => (b.dimensions || '').trim())?.dimensions || '';
        if (seriesDefaultDim) bookFieldDimensions.value = seriesDefaultDim;
      }
      if (!bookFieldId.dataset.dirty) {
        const seriesSlug = bookFieldSeries.value || 'book';
        const titleSlug = (bookFieldTitle ? bookFieldTitle.value : '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
        const subSlug = (bookFieldSubtitle && bookFieldSubtitle.value) ? '-' + bookFieldSubtitle.value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') : '';
        bookFieldId.value = `${seriesSlug}-${titleSlug}${subSlug}`.slice(0, 50);
      }
    }
  });
}

if (bookFieldId) {
  bookFieldId.addEventListener('input', () => {
    bookFieldId.dataset.dirty = 'true';
  });
}

if (generateWaTemplateBtn) {
  generateWaTemplateBtn.addEventListener('click', () => {
    generateWaTemplateForCurrentBook();
    showToast('WhatsApp enquiry template generated!', 'info');
  });
}

if (bookDuplicateSourceSelect) {
  bookDuplicateSourceSelect.addEventListener('change', () => {
    if (bookDuplicateApplyBtn) {
      bookDuplicateApplyBtn.disabled = !bookDuplicateSourceSelect.value;
    }
  });
}

if (bookDuplicateApplyBtn) {
  bookDuplicateApplyBtn.addEventListener('click', () => {
    const selectedId = bookDuplicateSourceSelect ? bookDuplicateSourceSelect.value : null;
    if (selectedId) {
      duplicateFromBook(selectedId);
      showToast('Template fields loaded! Customize and save book.', 'info');
    }
  });
}

if (bookDuplicateClearBtn) {
  bookDuplicateClearBtn.addEventListener('click', () => {
    openBookModal('create');
    showToast('Reset to blank book form.', 'info');
  });
}

if (addBookBtn) {
  addBookBtn.addEventListener('click', () => openBookModal('create'));
}

if (bookModalForm) {
  bookModalForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const saveBtn = document.getElementById('save-book-btn');
    const btnText = saveBtn.querySelector('.btn-text');
    const btnSpinner = saveBtn.querySelector('.btn-spinner');

    btnText.classList.add('hidden');
    btnSpinner.classList.remove('hidden');
    saveBtn.disabled = true;

    const mode = bookFieldMode.value;
    const payload = {
      id: bookFieldId.value.trim(),
      seriesId: bookFieldSeries.value,
      title: bookFieldTitle.value.trim(),
      subtitle: bookFieldSubtitle.value.trim(),
      image: bookFieldImage.value.trim() || '/assets/placeholder-cover.svg',
      tags: bookFieldTags.value.split(',').map(t => t.trim()).filter(Boolean),
      orderIndex: parseInt(bookFieldOrder.value, 10) || 0,
      dimensions: bookFieldDimensions ? bookFieldDimensions.value.trim() : '',
      pageCount: bookFieldPages ? bookFieldPages.value.trim() : '',
      price: bookFieldPrice ? bookFieldPrice.value.trim() : '',
      description: bookFieldDesc.value.trim(),
      whatsappMessage: bookFieldWa.value.trim(),
      isPublished: bookFieldPublished.checked,
    };

    try {
      await apiRequest('/api/cms/books', {
        method: mode === 'create' ? 'POST' : 'PUT',
        body: JSON.stringify(payload),
      });

      closeModal('book-modal');
      showToast(mode === 'create' ? 'New book added to catalogue!' : 'Book details saved!', 'success');
      await Promise.all([loadCatalogue(), loadDashboard()]);
    } catch (err) {
      showToast(err.message || 'Failed to save book.', 'error');
    } finally {
      btnText.classList.remove('hidden');
      btnSpinner.classList.add('hidden');
      saveBtn.disabled = false;
    }
  });
}

/* ── Series Modal Operations ───────────────────────────────── */
function openSeriesModal() {
  if (!seriesModal) return;
  renderSeriesModalList();
  resetSeriesForm();
  seriesModal.classList.remove('hidden');
}

if (manageSeriesBtn) {
  manageSeriesBtn.addEventListener('click', openSeriesModal);
}

function renderSeriesModalList() {
  if (!seriesItemsListEl) return;
  seriesItemsListEl.innerHTML = '';

  state.series.forEach(s => {
    const bookCount = state.books.filter(b => (b.seriesId || b.series_id) === s.id).length;
    const row = document.createElement('div');
    row.className = 'series-item-row';
    row.innerHTML = `
      <div class="series-row-left">
        <span class="series-color-swatch" style="background:${s.color}"></span>
        <div class="series-row-info">
          <strong>${escapeHtml(s.label)}</strong>
          <small>${bookCount} books • Slug: <code>${escapeHtml(s.id)}</code></small>
        </div>
      </div>
      <div class="series-row-actions">
        <button type="button" class="btn-subtle edit-series-btn" data-id="${escapeHtml(s.id)}" title="Edit series">
          Edit
        </button>
        <button type="button" class="btn-subtle delete-series-btn" data-id="${escapeHtml(s.id)}" title="Delete series">
          Delete
        </button>
      </div>
    `;

    row.querySelector('.edit-series-btn').addEventListener('click', () => {
      populateSeriesForm(s);
    });

    row.querySelector('.delete-series-btn').addEventListener('click', () => {
      openDeleteModal('series', s.id, s.label);
    });

    seriesItemsListEl.appendChild(row);
  });
}

function populateSeriesForm(s) {
  seriesFieldMode.value = 'edit';
  seriesFormHeading.textContent = `Edit Series: ${s.label}`;
  seriesFieldId.value = s.id;
  seriesFieldId.disabled = true;
  seriesFieldLabel.value = s.label || '';
  seriesFieldTagline.value = s.tagline || '';
  seriesFieldDesc.value = s.description || '';
  seriesFieldColor.value = s.color || '#0878c9';
  seriesFieldColorPicker.value = s.color || '#0878c9';
  seriesFieldColorLight.value = s.colorLight || '#e7f2ff';
  seriesFieldColorLightPicker.value = s.colorLight || '#e7f2ff';
  seriesFieldOrder.value = s.orderIndex ?? s.order_index ?? 0;
  if (seriesFormResetBtn) seriesFormResetBtn.classList.remove('hidden');
}

function resetSeriesForm() {
  seriesModalForm.reset();
  seriesFieldMode.value = 'create';
  seriesFormHeading.textContent = 'Add New Series';
  seriesFieldId.disabled = false;
  seriesFieldColor.value = '#0878c9';
  seriesFieldColorPicker.value = '#0878c9';
  seriesFieldColorLight.value = '#e7f2ff';
  seriesFieldColorLightPicker.value = '#e7f2ff';
  seriesFieldOrder.value = state.series.length + 1;
  if (seriesFormResetBtn) seriesFormResetBtn.classList.add('hidden');
}

if (seriesFormResetBtn) {
  seriesFormResetBtn.addEventListener('click', resetSeriesForm);
}

if (seriesFieldColorPicker && seriesFieldColor) {
  seriesFieldColorPicker.addEventListener('input', (e) => seriesFieldColor.value = e.target.value);
  seriesFieldColor.addEventListener('input', (e) => seriesFieldColorPicker.value = e.target.value);
}
if (seriesFieldColorLightPicker && seriesFieldColorLight) {
  seriesFieldColorLightPicker.addEventListener('input', (e) => seriesFieldColorLight.value = e.target.value);
  seriesFieldColorLight.addEventListener('input', (e) => seriesFieldColorLightPicker.value = e.target.value);
}

if (seriesFieldLabel) {
  seriesFieldLabel.addEventListener('input', () => {
    if (seriesFieldMode.value === 'create' && !seriesFieldId.dataset.dirty) {
      seriesFieldId.value = seriesFieldLabel.value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    }
  });
}
if (seriesFieldId) {
  seriesFieldId.addEventListener('input', () => {
    seriesFieldId.dataset.dirty = 'true';
  });
}

if (seriesModalForm) {
  seriesModalForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const saveBtn = document.getElementById('save-series-btn');
    const btnText = saveBtn.querySelector('.btn-text');
    const btnSpinner = saveBtn.querySelector('.btn-spinner');

    btnText.classList.add('hidden');
    btnSpinner.classList.remove('hidden');
    saveBtn.disabled = true;

    const mode = seriesFieldMode.value;
    const payload = {
      id: seriesFieldId.value.trim(),
      label: seriesFieldLabel.value.trim(),
      tagline: seriesFieldTagline.value.trim(),
      description: seriesFieldDesc.value.trim(),
      color: seriesFieldColor.value.trim(),
      colorLight: seriesFieldColorLight.value.trim(),
      orderIndex: parseInt(seriesFieldOrder.value, 10) || 0,
    };

    try {
      await apiRequest('/api/cms/series', {
        method: mode === 'create' ? 'POST' : 'PUT',
        body: JSON.stringify(payload),
      });

      showToast(mode === 'create' ? 'Series created!' : 'Series updated!', 'success');
      await Promise.all([loadCatalogue(), loadDashboard()]);
      renderSeriesModalList();
      resetSeriesForm();
    } catch (err) {
      showToast(err.message || 'Failed to save series.', 'error');
    } finally {
      btnText.classList.remove('hidden');
      btnSpinner.classList.add('hidden');
      saveBtn.disabled = false;
    }
  });
}

/* ═══════════════════════════════════════════════════════════════
   PHASE 3: MEDIA LIBRARY OPERATIONS
   ═══════════════════════════════════════════════════════════════ */

async function loadMedia() {
  if (mediaLoadingEl) mediaLoadingEl.classList.remove('hidden');
  if (mediaEmptyEl) mediaEmptyEl.classList.add('hidden');

  try {
    const res = await apiRequest('/api/cms/media');
    state.media = Array.isArray(res.media) ? res.media : [];
    state.hasBlobToken = Boolean(res.hasBlobToken);

    updateBlobBadge(state.hasBlobToken);
    updateMediaCounts();
    renderMediaGallery();
    renderBooksGrid();
  } catch (err) {
    console.error('[CMS Media] Load error:', err);
    showToast('Failed to scan media assets.', 'error');
  } finally {
    if (mediaLoadingEl) mediaLoadingEl.classList.add('hidden');
  }
}

function updateBlobBadge(connected) {
  if (!blobStatusBadge || !blobStatusText) return;
  const pulse = blobStatusBadge.querySelector('.status-pulse-sm');
  if (connected) {
    if (pulse) pulse.className = 'status-pulse-sm connected';
    blobStatusText.textContent = 'Vercel Blob Active';
    blobStatusBadge.title = 'Cloud storage active. New uploads will be served via Vercel Edge.';
  } else {
    if (pulse) pulse.className = 'status-pulse-sm local';
    blobStatusText.textContent = 'Local Assets (35+)';
    blobStatusBadge.title = 'Serving built-in repository assets. Add BLOB_READ_WRITE_TOKEN to enable cloud uploads.';
  }
}

function formatMediaDisplayName(rawName) {
  if (!rawName) return 'Untitled Asset';
  let clean = String(rawName)
    .replace(/^edubuds-\d{10,}-/i, '')
    .replace(/^flipbook-/i, '')
    .replace(/-[A-Za-z0-9]{20,}(?=\.[a-z0-9]+$)/i, '')
    .replace(/-\d{10,}(?=\.[a-z0-9]+$)/i, '');
  return clean || rawName;
}

function getMediaFileExt(rawName) {
  const m = String(rawName || '').match(/\.([a-z0-9]+)$/i);
  return m ? m[1].toUpperCase() : 'IMG';
}

function isFlipbookMediaItem(item) {
  const name = String(item?.name || '');
  if (/^flipbook-/i.test(name)) return true;
  return state.books.some(b => Array.isArray(b.samplePages) && b.samplePages.includes(item?.url));
}

function getMediaUsage(url) {
  const coverBooks = [];
  const flipbookBooks = [];
  state.books.forEach(b => {
    const label = b.subtitle ? `${b.title} (${b.subtitle})` : b.title;
    if (b.image === url) coverBooks.push(label);
    if (Array.isArray(b.samplePages) && b.samplePages.includes(url)) flipbookBooks.push(label);
  });
  return {
    isUsed: coverBooks.length > 0 || flipbookBooks.length > 0,
    coverBooks,
    flipbookBooks,
  };
}

function updateMediaCounts() {
  const allEl = document.getElementById('media-count-all');
  const usedEl = document.getElementById('media-count-used');
  const unusedEl = document.getElementById('media-count-unused');
  const flipbookEl = document.getElementById('media-count-flipbook');
  const booksEl = document.getElementById('media-count-books');
  const logosEl = document.getElementById('media-count-logos');
  const cloudEl = document.getElementById('media-count-cloud');

  const booksCount = state.media.filter(m => m.category === 'Books & Covers').length;
  const logosCount = state.media.filter(m => m.category === 'Logos & Brand').length;
  const cloudCount = state.media.filter(m => m.category === 'Cloud Uploads').length;
  const usedCount = state.media.filter(m => getMediaUsage(m.url).isUsed).length;
  const unusedCount = state.media.length - usedCount;
  const flipbookCount = state.media.filter(m => isFlipbookMediaItem(m)).length;

  if (allEl) allEl.textContent = state.media.length;
  if (usedEl) usedEl.textContent = usedCount;
  if (unusedEl) unusedEl.textContent = unusedCount;
  if (flipbookEl) flipbookEl.textContent = flipbookCount;
  if (booksEl) booksEl.textContent = booksCount;
  if (logosEl) logosEl.textContent = logosCount;
  if (cloudEl) cloudEl.textContent = cloudCount;

  // Hide empty legacy/optional pills so dead 0-count tabs don't clutter the toolbar
  const pillBooks = document.getElementById('media-pill-books');
  const pillLogos = document.getElementById('media-pill-logos');
  const pillCloud = document.getElementById('media-pill-cloud');
  const pillFlipbook = document.getElementById('media-pill-flipbook');
  if (pillBooks) pillBooks.classList.toggle('hidden', booksCount === 0 && state.activeMediaCategory !== 'Books & Covers');
  if (pillLogos) pillLogos.classList.toggle('hidden', logosCount === 0 && state.activeMediaCategory !== 'Logos & Brand');
  if (pillCloud) pillCloud.classList.toggle('hidden', cloudCount === 0 && state.activeMediaCategory !== 'Cloud Uploads');
  if (pillFlipbook) pillFlipbook.classList.toggle('hidden', flipbookCount === 0 && state.activeMediaCategory !== 'flipbook');
}

function renderMediaGallery() {
  if (!mediaGridEl) return;

  const query = (state.mediaSearch || '').toLowerCase().trim();
  const filtered = state.media.filter(item => {
    const usage = getMediaUsage(item.url);
    if (state.activeMediaCategory === 'in-use') {
      if (!usage.isUsed) return false;
    } else if (state.activeMediaCategory === 'unused') {
      if (usage.isUsed) return false;
    } else if (state.activeMediaCategory === 'flipbook') {
      if (!isFlipbookMediaItem(item)) return false;
    } else if (state.activeMediaCategory !== 'all') {
      if (item.category !== state.activeMediaCategory) return false;
    }

    if (query) {
      const displayName = formatMediaDisplayName(item.name).toLowerCase();
      const usageText = [...usage.coverBooks, ...usage.flipbookBooks].join(' ').toLowerCase();
      if (
        !item.name.toLowerCase().includes(query) &&
        !displayName.includes(query) &&
        !usageText.includes(query)
      ) {
        return false;
      }
    }
    return true;
  });

  const sorted = [...filtered].sort((a, b) => {
    if (state.mediaSort === 'largest') {
      return (b.size || 0) - (a.size || 0);
    }
    if (state.mediaSort === 'name') {
      return formatMediaDisplayName(a.name).localeCompare(formatMediaDisplayName(b.name));
    }
    const ta = a.updatedAt ? new Date(a.updatedAt).getTime() : 0;
    const tb = b.updatedAt ? new Date(b.updatedAt).getTime() : 0;
    return tb - ta;
  });

  if (sorted.length === 0) {
    state.mediaRenderedList = [];
    mediaGridEl.innerHTML = '';
    if (mediaEmptyEl) mediaEmptyEl.classList.remove('hidden');
    updateMediaBulkBar();
    return;
  }

  state.mediaRenderedList = sorted;
  if (mediaEmptyEl) mediaEmptyEl.classList.add('hidden');
  mediaGridEl.innerHTML = '';

  sorted.forEach((item, idx) => {
    const usage = getMediaUsage(item.url);
    const displayName = formatMediaDisplayName(item.name);
    const ext = getMediaFileExt(item.name);
    const isSelected = item.isBlob && state.selectedMediaUrls.has(item.url);

    let usageBadgeHtml = `<span class="media-usage-badge is-unused" title="Not currently assigned to any book or flipbook">Unused</span>`;
    if (usage.coverBooks.length > 0) {
      const label = usage.coverBooks[0] + (usage.coverBooks.length > 1 ? ` +${usage.coverBooks.length - 1}` : '');
      usageBadgeHtml = `<span class="media-usage-badge is-used" title="Cover for: ${escapeHtml(usage.coverBooks.join(', '))}">In Use: ${escapeHtml(label)}</span>`;
    } else if (usage.flipbookBooks.length > 0) {
      const label = usage.flipbookBooks[0] + (usage.flipbookBooks.length > 1 ? ` +${usage.flipbookBooks.length - 1}` : '');
      usageBadgeHtml = `<span class="media-usage-badge is-used" title="Flipbook page in: ${escapeHtml(usage.flipbookBooks.join(', '))}">Flipbook: ${escapeHtml(label)}</span>`;
    }

    const card = document.createElement('div');
    card.className = `media-card${isSelected ? ' is-selected' : ''}`;
    card.innerHTML = `
      <div class="media-thumb-wrap" title="Click to preview full size">
        ${item.isBlob ? `
          <button type="button" class="media-select-check" aria-label="Select ${escapeHtml(displayName)}" aria-pressed="${isSelected ? 'true' : 'false'}">
            ${isSelected ? '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><polyline points="20 6 9 17 4 12"></polyline></svg>' : ''}
          </button>
        ` : ''}
        <span class="media-zoom-hint" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line><line x1="11" y1="8" x2="11" y2="14"></line><line x1="8" y1="11" x2="14" y2="11"></line></svg>
        </span>
        <img src="${escapeHtml(item.url)}" alt="${escapeHtml(displayName)}" loading="lazy" onerror="this.src='/assets/placeholder-cover.svg'">
      </div>
      <div class="media-card-details">
        <div class="media-card-badges">
          ${usageBadgeHtml}
          <span class="media-badge-tag ${item.isBlob ? 'blob' : ''}">${item.isBlob ? 'Cloud' : escapeHtml(item.category)}</span>
        </div>
        <div class="media-card-name" title="${escapeHtml(item.name)}">${escapeHtml(displayName)}</div>
        <div class="media-card-size"><span>${escapeHtml(ext)}</span><span>·</span><span>${formatBytes(item.size)}</span></div>
        <div class="media-card-actions">
          <button type="button" class="assign-cover-btn" data-url="${escapeHtml(item.url)}" data-name="${escapeHtml(item.name)}" title="Assign as curriculum book cover">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>
            <span>Assign Cover</span>
          </button>
          <button type="button" class="copy-url-btn" data-url="${escapeHtml(item.url)}" title="Copy asset URL" aria-label="Copy asset URL">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>
          </button>
          ${item.isBlob ? `
            <button type="button" class="icon-action-btn delete-btn delete-media-btn" data-url="${escapeHtml(item.url)}" title="Delete cloud asset" aria-label="Delete cloud asset">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
            </button>
          ` : ''}
        </div>
      </div>
    `;

    const thumbWrap = card.querySelector('.media-thumb-wrap');
    if (thumbWrap) {
      thumbWrap.addEventListener('click', (e) => {
        if (e.target.closest('.media-select-check')) return;
        openMediaLightbox(idx);
      });
    }

    const selectBtn = card.querySelector('.media-select-check');
    if (selectBtn) {
      selectBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        toggleMediaSelection(item.url);
      });
    }

    card.querySelector('.copy-url-btn').addEventListener('click', (e) => {
      const url = e.currentTarget.dataset.url;
      copyToClipboard(url, 'Asset URL copied to clipboard!');
    });

    const assignBtn = card.querySelector('.assign-cover-btn');
    if (assignBtn) {
      assignBtn.addEventListener('click', (e) => {
        const url = e.currentTarget.dataset.url;
        const name = e.currentTarget.dataset.name;
        openAssignMediaModal(url, name);
      });
    }

    const deleteBtn = card.querySelector('.delete-media-btn');
    if (deleteBtn) {
      deleteBtn.addEventListener('click', () => {
        openDeleteModal('media', item.url, displayName);
      });
    }

    mediaGridEl.appendChild(card);
  });
  updateMediaBulkBar();
}

function updateMediaBulkBar() {
  const bar = document.getElementById('media-bulk-bar');
  const countEl = document.getElementById('media-bulk-count');
  const unuseBtn = document.getElementById('media-bulk-unuse-btn');
  const count = state.selectedMediaUrls.size;
  if (!bar) return;
  bar.classList.toggle('hidden', count === 0);
  if (countEl) countEl.textContent = `${count} selected`;
  if (unuseBtn) {
    const usedSelected = Array.from(state.selectedMediaUrls).filter(u => getMediaUsage(u).isUsed).length;
    unuseBtn.classList.toggle('hidden', usedSelected === 0);
    if (usedSelected > 0) {
      unuseBtn.textContent = `Unlink from Books (${usedSelected})`;
    }
  }
}

async function unlinkMediaFromBooks(urls, { silent = false } = {}) {
  const urlList = Array.isArray(urls) ? urls.filter(Boolean) : [urls].filter(Boolean);
  if (urlList.length === 0) return 0;
  const urlSet = new Set(urlList);

  const affectedBooks = state.books.filter(book => {
    const usesCover = urlSet.has(book.image);
    const usesFlip = Array.isArray(book.samplePages) && book.samplePages.some(p => urlSet.has(p));
    return usesCover || usesFlip;
  });

  if (affectedBooks.length === 0) {
    if (!silent) showToast('Selected media is not linked to any books.', 'info');
    return 0;
  }

  const snapshots = affectedBooks.map(book => ({
    id: book.id,
    image: book.image,
    samplePages: Array.isArray(book.samplePages) ? [...book.samplePages] : [],
  }));

  await Promise.all(
    affectedBooks.map(async (book) => {
      const nextImage = urlSet.has(book.image) ? '/assets/placeholder-cover.svg' : book.image;
      const nextSamplePages = Array.isArray(book.samplePages)
        ? book.samplePages.filter(p => !urlSet.has(p))
        : [];

      const res = await apiRequest('/api/cms/books', {
        method: 'PUT',
        body: JSON.stringify({
          id: book.id,
          image: nextImage,
          samplePages: nextSamplePages,
        }),
      });

      book.image = res.book?.image ?? nextImage;
      book.samplePages = res.book?.samplePages ?? nextSamplePages;
    })
  );

  if (state.fbStudioBookId && affectedBooks.some(b => b.id === state.fbStudioBookId)) {
    selectFlipbookBook(state.fbStudioBookId);
  } else if (typeof renderFlipbookStudioList === 'function') {
    renderFlipbookStudioList();
  }

  updateMediaCounts();
  renderMediaGallery();
  renderBooksGrid();

  if (!silent) {
    const label = `${affectedBooks.length} book${affectedBooks.length === 1 ? '' : 's'}`;
    showUndoBar({
      type: 'media-unlink',
      title: label,
      message: `Unlinked media from ${label}`,
      restoreFn: async () => {
        await Promise.all(
          snapshots.map(async (snap) => {
            const res = await apiRequest('/api/cms/books', {
              method: 'PUT',
              body: JSON.stringify({
                id: snap.id,
                image: snap.image,
                samplePages: snap.samplePages,
              }),
            });
            const target = state.books.find(b => b.id === snap.id);
            if (target) {
              target.image = res.book?.image ?? snap.image;
              target.samplePages = res.book?.samplePages ?? snap.samplePages;
            }
          })
        );
        if (state.fbStudioBookId && snapshots.some(s => s.id === state.fbStudioBookId)) {
          selectFlipbookBook(state.fbStudioBookId);
        } else if (typeof renderFlipbookStudioList === 'function') {
          renderFlipbookStudioList();
        }
        updateMediaCounts();
        renderMediaGallery();
        renderBooksGrid();
        const lb = document.getElementById('media-lightbox-modal');
        if (lb && !lb.classList.contains('hidden') && state.lightboxIndex >= 0) {
          openMediaLightbox(state.lightboxIndex);
        }
        showToast(`Restored media links on ${label}!`, 'success');
      },
    });
  }
  return affectedBooks.length;
}

function toggleMediaSelection(url) {
  if (!url) return;
  if (state.selectedMediaUrls.has(url)) {
    state.selectedMediaUrls.delete(url);
  } else {
    state.selectedMediaUrls.add(url);
  }
  renderMediaGallery();
}

function openMediaLightbox(index) {
  const list = state.mediaRenderedList || [];
  if (index < 0 || index >= list.length) return;
  state.lightboxIndex = index;

  const item = list[index];
  const displayName = formatMediaDisplayName(item.name);
  const ext = getMediaFileExt(item.name);
  const usage = getMediaUsage(item.url);

  const imgEl = document.getElementById('lightbox-img');
  const titleEl = document.getElementById('lightbox-title');
  const rawEl = document.getElementById('lightbox-raw-name');
  const formatEl = document.getElementById('lightbox-format');
  const sizeEl = document.getElementById('lightbox-size');
  const dimsEl = document.getElementById('lightbox-dims');
  const usagePillEl = document.getElementById('lightbox-usage-pill');
  const usageDetailEl = document.getElementById('lightbox-usage-detail');
  const delBtn = document.getElementById('lightbox-delete-btn');
  const unuseBtn = document.getElementById('lightbox-unuse-btn');
  const prevBtn = document.getElementById('lightbox-prev-btn');
  const nextBtn = document.getElementById('lightbox-next-btn');

  if (titleEl) titleEl.textContent = displayName;
  if (rawEl) rawEl.textContent = item.name;
  if (formatEl) formatEl.textContent = ext;
  if (sizeEl) sizeEl.textContent = formatBytes(item.size);
  if (dimsEl) dimsEl.textContent = 'Loading...';

  if (imgEl) {
    imgEl.onload = () => {
      if (dimsEl) dimsEl.textContent = `${imgEl.naturalWidth} × ${imgEl.naturalHeight} px`;
    };
    imgEl.onerror = () => {
      if (dimsEl) dimsEl.textContent = 'Unavailable';
    };
    imgEl.src = item.url;
    imgEl.alt = displayName;
  }

  const allLinked = [...usage.coverBooks, ...usage.flipbookBooks];
  if (usagePillEl) {
    usagePillEl.className = `media-usage-badge ${usage.isUsed ? 'is-used' : 'is-unused'}`;
    usagePillEl.textContent = usage.isUsed ? `In Use (${allLinked.length})` : 'Unused Asset';
  }
  if (usageDetailEl) {
    usageDetailEl.textContent = usage.isUsed ? allLinked.join(', ') : 'Not linked to any book';
    usageDetailEl.title = allLinked.join(', ');
  }

  if (delBtn) delBtn.classList.toggle('hidden', !item.isBlob);
  if (unuseBtn) unuseBtn.classList.toggle('hidden', !usage.isUsed);
  if (prevBtn) prevBtn.disabled = index <= 0;
  if (nextBtn) nextBtn.disabled = index >= list.length - 1;

  openModal('media-lightbox-modal');
}

// Media category filter pills
mediaFilterPills.forEach(pill => {
  pill.addEventListener('click', () => {
    mediaFilterPills.forEach(p => p.classList.remove('active'));
    pill.classList.add('active');
    state.activeMediaCategory = pill.dataset.mediaCat;
    renderMediaGallery();
  });
});

if (mediaSearchInput) {
  mediaSearchInput.addEventListener('input', (e) => {
    state.mediaSearch = e.target.value;
    renderMediaGallery();
  });
}

const mediaSortSelect = document.getElementById('media-sort-select');
if (mediaSortSelect) {
  mediaSortSelect.addEventListener('change', (e) => {
    state.mediaSort = e.target.value || 'newest';
    renderMediaGallery();
  });
}

if (refreshMediaBtn) {
  refreshMediaBtn.addEventListener('click', async () => {
    refreshMediaBtn.disabled = true;
    showToast('Refreshing media assets...', 'info');
    await loadMedia();
    refreshMediaBtn.disabled = false;
    showToast('Media assets updated!', 'success');
  });
}

/* ── Media Upload Modal ────────────────────────────────────── */
function openUploadModal() {
  if (!uploadModal) return;
  resetUploadState();
  if (blobWarningBanner) {
    blobWarningBanner.classList.toggle('hidden', state.hasBlobToken);
  }
  uploadModal.classList.remove('hidden');
}

if (uploadMediaBtn) {
  uploadMediaBtn.addEventListener('click', openUploadModal);
}

function resetUploadState() {
  state.uploadFileData = null;
  state.uploadQueue = [];
  if (uploadFileInput) uploadFileInput.value = '';
  if (uploadDropzone) uploadDropzone.classList.remove('hidden', 'dragover');
  if (uploadQueueContainer) uploadQueueContainer.classList.remove('dragover');
  if (uploadQueueContainer) uploadQueueContainer.classList.add('hidden');
  if (uploadQueueList) uploadQueueList.innerHTML = '';
  if (uploadProgressWrap) uploadProgressWrap.classList.add('hidden');
  if (uploadProgressBar) uploadProgressBar.style.width = '0%';
  if (uploadProgressPct) uploadProgressPct.textContent = '0%';
  if (uploadProgressStatus) uploadProgressStatus.textContent = 'Uploading assets...';
  if (uploadOverrideRow) uploadOverrideRow.classList.add('hidden');
  if (uploadOverrideCheckbox) uploadOverrideCheckbox.checked = false;
  if (startUploadBtn) {
    startUploadBtn.disabled = true;
    const btnText = startUploadBtn.querySelector('.btn-text');
    const btnSpinner = startUploadBtn.querySelector('.btn-spinner');
    if (btnText) {
      btnText.textContent = 'Upload to Library';
      btnText.classList.remove('hidden');
    }
    if (btnSpinner) btnSpinner.classList.add('hidden');
  }
  if (uploadAddMoreBtn) uploadAddMoreBtn.disabled = false;
  if (uploadClearAllBtn) uploadClearAllBtn.disabled = false;
}

// Drag & drop listeners for both Dropzone and Queue Container
if (uploadDropzone) {
  uploadDropzone.addEventListener('click', () => {
    if (uploadFileInput) {
      uploadFileInput.value = '';
      uploadFileInput.click();
    }
  });

  ['dragenter', 'dragover'].forEach(evt => {
    uploadDropzone.addEventListener(evt, (e) => {
      e.preventDefault();
      e.stopPropagation();
      uploadDropzone.classList.add('dragover');
    });
  });

  ['dragleave', 'drop'].forEach(evt => {
    uploadDropzone.addEventListener(evt, (e) => {
      e.preventDefault();
      e.stopPropagation();
      uploadDropzone.classList.remove('dragover');
    });
  });

  uploadDropzone.addEventListener('drop', (e) => {
    e.preventDefault();
    e.stopPropagation();
    uploadDropzone.classList.remove('dragover');
    if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files.length) {
      handleFilesSelected(e.dataTransfer.files);
    }
  });
}

if (uploadQueueContainer) {
  ['dragenter', 'dragover'].forEach(evt => {
    uploadQueueContainer.addEventListener(evt, (e) => {
      e.preventDefault();
      e.stopPropagation();
      uploadQueueContainer.classList.add('dragover');
    });
  });

  ['dragleave', 'drop'].forEach(evt => {
    uploadQueueContainer.addEventListener(evt, (e) => {
      e.preventDefault();
      e.stopPropagation();
      uploadQueueContainer.classList.remove('dragover');
    });
  });

  uploadQueueContainer.addEventListener('drop', (e) => {
    e.preventDefault();
    e.stopPropagation();
    uploadQueueContainer.classList.remove('dragover');
    if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files.length) {
      handleFilesSelected(e.dataTransfer.files);
    }
  });
}

if (uploadFileInput) {
  uploadFileInput.addEventListener('change', (e) => {
    if (e.target.files && e.target.files.length) {
      handleFilesSelected(e.target.files);
    }
  });
}

if (uploadAddMoreBtn) {
  uploadAddMoreBtn.addEventListener('click', () => {
    if (uploadFileInput) {
      uploadFileInput.value = '';
      uploadFileInput.click();
    }
  });
}

if (uploadClearAllBtn) {
  uploadClearAllBtn.addEventListener('click', resetUploadState);
}

if (uploadOverrideCheckbox) {
  uploadOverrideCheckbox.addEventListener('change', () => {
    updateQueueValidation();
  });
}

/* ── Queue Management & Validation ─────────────────────────── */
function removeFromQueue(id) {
  state.uploadQueue = state.uploadQueue.filter(it => it.id !== id);
  if (!state.uploadQueue.length) {
    resetUploadState();
  } else {
    renderUploadQueue();
  }
}

function updateQueueValidation() {
  if (!state.uploadQueue || !state.uploadQueue.length) {
    if (startUploadBtn) startUploadBtn.disabled = true;
    return;
  }

  const isUploading = state.uploadQueue.some(it => it.status === 'uploading');
  const pending = state.uploadQueue.filter(it => it.status !== 'done');
  if (!pending.length) {
    if (startUploadBtn) startUploadBtn.disabled = true;
    return;
  }

  if (isUploading) {
    if (uploadValidationBanner) {
      uploadValidationBanner.className = 'upload-validation-banner validation-optimal';
      if (uploadValidationIcon) uploadValidationIcon.textContent = '⏳';
      if (uploadValidationTitle) uploadValidationTitle.textContent = 'Upload in Progress';
      const doneCount = state.uploadQueue.filter(it => it.status === 'done').length;
      if (uploadValidationDesc) uploadValidationDesc.textContent = `${doneCount} of ${state.uploadQueue.length} assets uploaded to Vercel Blob.`;
    }
    if (startUploadBtn) {
      startUploadBtn.disabled = true;
      const btnText = startUploadBtn.querySelector('.btn-text');
      if (btnText) btnText.textContent = 'Uploading...';
    }
    return;
  }

  const hasExceeded = pending.some(it => it.isExceeded);
  const hasOversized = pending.some(it => it.isOversized);

  if (uploadValidationBanner) {
    uploadValidationBanner.className = 'upload-validation-banner';

    if (hasExceeded) {
      uploadValidationBanner.classList.add('validation-danger');
      if (uploadValidationIcon) uploadValidationIcon.textContent = '✕';
      if (uploadValidationTitle) uploadValidationTitle.textContent = 'Asset Exceeds 4 MB Limit';
      if (uploadValidationDesc) uploadValidationDesc.textContent = 'One or more assets exceed the 4 MB serverless threshold. Remove them (✕) or compress them before uploading.';
      if (uploadOverrideRow) uploadOverrideRow.classList.add('hidden');
      if (startUploadBtn) startUploadBtn.disabled = true;
    } else if (hasOversized) {
      uploadValidationBanner.classList.add('validation-warning');
      if (uploadValidationIcon) uploadValidationIcon.textContent = '⚠️';
      if (uploadValidationTitle) uploadValidationTitle.textContent = 'Heavy Asset Warning';
      if (uploadValidationDesc) uploadValidationDesc.textContent = 'One or more assets exceed 1.8 MB. High-resolution imagery may impact mobile loading. Check confirmation below to proceed.';
      if (uploadOverrideRow) uploadOverrideRow.classList.remove('hidden');
      if (startUploadBtn) {
        startUploadBtn.disabled = !(uploadOverrideCheckbox && uploadOverrideCheckbox.checked);
      }
    } else {
      uploadValidationBanner.classList.add('validation-optimal');
      if (uploadValidationIcon) uploadValidationIcon.textContent = '✓';
      if (uploadValidationTitle) uploadValidationTitle.textContent = 'Web-Optimized Assets';
      if (uploadValidationDesc) uploadValidationDesc.textContent = `${pending.length} asset${pending.length > 1 ? 's' : ''} verified and ready for high-speed cloud delivery.`;
      if (uploadOverrideRow) uploadOverrideRow.classList.add('hidden');
      if (startUploadBtn) startUploadBtn.disabled = false;
    }
  }

  if (startUploadBtn) {
    const btnText = startUploadBtn.querySelector('.btn-text');
    if (btnText) {
      btnText.textContent = `Upload ${pending.length} ${pending.length === 1 ? 'Asset' : 'Assets'} to Library`;
    }
  }
}

function renderUploadQueue() {
  if (!state.uploadQueue || state.uploadQueue.length === 0) {
    resetUploadState();
    return;
  }

  if (uploadDropzone) uploadDropzone.classList.add('hidden');
  if (uploadQueueContainer) uploadQueueContainer.classList.remove('hidden');

  const totalCount = state.uploadQueue.length;
  const totalBytes = state.uploadQueue.reduce((acc, it) => acc + (it.size || 0), 0);

  if (queueCountLabel) {
    queueCountLabel.textContent = `${totalCount} ${totalCount === 1 ? 'file' : 'files'} selected`;
  }
  if (queueSizeLabel) {
    queueSizeLabel.textContent = formatBytes(totalBytes);
  }

  if (uploadQueueList) {
    uploadQueueList.innerHTML = state.uploadQueue.map(item => {
      let badgeHtml = '';
      if (item.status === 'uploading') {
        badgeHtml = `<span class="queue-spinner"><span class="spinner-circle"></span> Uploading...</span>`;
      } else if (item.status === 'done') {
        badgeHtml = `<span class="queue-badge badge-success">✓ Uploaded</span>`;
      } else if (item.status === 'error') {
        badgeHtml = `<span class="queue-badge badge-danger" title="${escapeHtml(item.errorMsg || 'Failed')}">✕ Failed</span>`;
      } else {
        if (item.isExceeded) {
          badgeHtml = `<span class="queue-badge badge-danger" title="Exceeds 4 MB serverless payload limit">Exceeds 4MB</span>`;
        } else if (item.isOversized) {
          badgeHtml = `<span class="queue-badge badge-warning" title="Heavy asset (>1.8MB). Recommended under 600 KB.">Heavy</span>`;
        } else {
          badgeHtml = `<span class="queue-badge badge-optimal">Optimal</span>`;
        }
      }

      const dimsText = item.isSvg
        ? 'Vector SVG'
        : (item.width && item.height ? `${item.width} × ${item.height} px` : 'Inspecting...');

      const itemClass = ['upload-queue-item', item.status].filter(Boolean).join(' ');
      const isLocked = item.status === 'uploading' || item.status === 'done';

      return `
        <div class="${itemClass}" data-id="${item.id}">
          <img class="queue-item-thumb" src="${item.dataUrl || '/assets/logos/logo.png'}" alt="${escapeHtml(item.name)}">
          <div class="queue-item-meta">
            <div class="queue-item-name" title="${escapeHtml(item.name)}">${escapeHtml(item.name)}</div>
            <div class="queue-item-details">
              <span class="queue-item-format">${item.format}</span>
              <span>• ${dimsText}</span>
              <span>• ${formatBytes(item.size)}</span>
            </div>
          </div>
          <div class="queue-item-status-col">
            ${badgeHtml}
          </div>
          ${!isLocked ? `
            <button type="button" class="queue-item-remove-btn" data-remove-id="${item.id}" title="Remove file from queue">
              ✕
            </button>
          ` : ''}
        </div>
      `;
    }).join('');

    uploadQueueList.querySelectorAll('.queue-item-remove-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const id = btn.getAttribute('data-remove-id');
        removeFromQueue(id);
      });
    });

    const activeRow = uploadQueueList.querySelector('.upload-queue-item.uploading');
    if (activeRow) {
      activeRow.scrollIntoView({ block: 'nearest' });
    }
  }

  updateQueueValidation();
}

function handleFilesSelected(fileList) {
  if (!fileList || !fileList.length) return;

  const files = Array.from(fileList);
  let skippedNonImages = 0;
  let skippedLarge = 0;
  let skippedDuplicates = 0;
  const validFiles = [];

  for (const file of files) {
    const isImage = file.type.startsWith('image/') || /\.(jpe?g|png|webp|svg)$/i.test(file.name);
    if (!isImage) {
      skippedNonImages++;
      continue;
    }
    if (file.size > 15 * 1024 * 1024) {
      skippedLarge++;
      continue;
    }
    const isDup = state.uploadQueue.some(item => item.name === file.name && item.size === file.size);
    if (isDup) {
      skippedDuplicates++;
      continue;
    }
    validFiles.push(file);
  }

  if (skippedNonImages > 0) {
    showToast(`Skipped ${skippedNonImages} non-image file${skippedNonImages > 1 ? 's' : ''}.`, 'warning');
  }
  if (skippedLarge > 0) {
    showToast(`Skipped ${skippedLarge} file${skippedLarge > 1 ? 's' : ''} over 15 MB.`, 'error');
  }
  if (skippedDuplicates > 0) {
    showToast(`Skipped ${skippedDuplicates} already selected file${skippedDuplicates > 1 ? 's' : ''}.`, 'info');
  }

  if (!validFiles.length) return;

  for (const file of validFiles) {
    const ext = (file.name.split('.').pop() || 'IMG').toUpperCase();
    const mimeFormat = file.type ? file.type.replace('image/', '').toUpperCase() : ext;
    const isSvg = file.type === 'image/svg+xml' || ext === 'SVG';
    const sizeMB = file.size / (1024 * 1024);

    const queueItem = {
      id: 'uq_' + Date.now() + '_' + Math.random().toString(36).substring(2, 8),
      file,
      name: file.name,
      size: file.size,
      contentType: file.type || (isSvg ? 'image/svg+xml' : 'image/jpeg'),
      format: mimeFormat,
      isSvg,
      width: null,
      height: null,
      base64: null,
      dataUrl: '',
      isExceeded: sizeMB > 4.0,
      isOversized: sizeMB > 1.8 && sizeMB <= 4.0,
      status: 'pending',
      errorMsg: null,
      uploadedUrl: null,
    };

    state.uploadQueue.push(queueItem);

    const reader = new FileReader();
    reader.onload = (e) => {
      queueItem.dataUrl = e.target.result;
      queueItem.base64 = e.target.result.split(',')[1];

      if (isSvg) {
        queueItem.width = 'SVG';
        queueItem.height = 'Vector';
        renderUploadQueue();
      } else {
        const img = new Image();
        img.onload = () => {
          queueItem.width = img.naturalWidth;
          queueItem.height = img.naturalHeight;
          renderUploadQueue();
        };
        img.onerror = () => {
          queueItem.width = '--';
          queueItem.height = '--';
          renderUploadQueue();
        };
        img.src = e.target.result;
      }
    };
    reader.readAsDataURL(file);
  }

  renderUploadQueue();
}

if (startUploadBtn) {
  startUploadBtn.addEventListener('click', async () => {
    const pending = state.uploadQueue.filter(it => it.status !== 'done');
    if (!pending.length) return;

    const btnText = startUploadBtn.querySelector('.btn-text');
    const btnSpinner = startUploadBtn.querySelector('.btn-spinner');

    if (btnText) {
      btnText.textContent = 'Uploading...';
      btnText.classList.remove('hidden');
    }
    if (btnSpinner) btnSpinner.classList.remove('hidden');
    startUploadBtn.disabled = true;

    if (uploadAddMoreBtn) uploadAddMoreBtn.disabled = true;
    if (uploadClearAllBtn) uploadClearAllBtn.disabled = true;
    if (uploadProgressWrap) uploadProgressWrap.classList.remove('hidden');

    const total = pending.length;
    let successCount = 0;
    let failCount = 0;
    const uploadedAssets = [];

    try {
      for (let i = 0; i < total; i++) {
        const item = pending[i];
        item.status = 'uploading';

        const startPct = Math.round((i / total) * 100);
        if (uploadProgressStatus) {
          uploadProgressStatus.textContent = `Uploading ${i + 1} of ${total}: ${item.name}...`;
        }
        if (uploadProgressPct) uploadProgressPct.textContent = `${startPct}%`;
        if (uploadProgressBar) uploadProgressBar.style.width = `${startPct}%`;
        renderUploadQueue();

        // Wait up to 5s if base64 reader hasn't finished yet
        if (!item.base64) {
          await new Promise((resolve) => {
            let waitCount = 0;
            const timer = setInterval(() => {
              waitCount++;
              if (item.base64 || waitCount > 50) {
                clearInterval(timer);
                resolve();
              }
            }, 100);
          });
        }

        try {
          const res = await apiRequest('/api/cms/media', {
            method: 'POST',
            body: JSON.stringify({
              filename: item.name,
              contentType: item.contentType,
              fileData: item.base64,
            }),
          });

          item.status = 'done';
          item.uploadedUrl = res && res.media && res.media.url ? res.media.url : null;
          const finalName = (res && res.media && res.media.name) || item.name;
          uploadedAssets.push({ url: item.uploadedUrl, name: finalName });
          successCount++;
        } catch (err) {
          console.error(`[Upload Error] ${item.name}:`, err);
          item.status = 'error';
          item.errorMsg = err.message || 'Upload failed.';
          failCount++;
        }

        const donePct = Math.round(((i + 1) / total) * 100);
        if (uploadProgressPct) uploadProgressPct.textContent = `${donePct}%`;
        if (uploadProgressBar) uploadProgressBar.style.width = `${donePct}%`;
        renderUploadQueue();
      }

      if (failCount === 0) {
        showToast(`Successfully uploaded ${successCount} media asset${successCount > 1 ? 's' : ''}!`, 'success');

        // Target callback (e.g. from Book Modal)
        if (typeof state.uploadTargetCallback === 'function' && uploadedAssets[0]?.url) {
          await state.uploadTargetCallback(uploadedAssets[0].url);
          state.uploadTargetCallback = null;
        } else if (uploadedAssets.length === 1 && uploadedAssets[0]?.url) {
          // Single standalone upload: prompt auto-assign if title matches
          const matched = findBestMatchingBook(uploadedAssets[0].name);
          if (matched) {
            setTimeout(() => {
              openAssignMediaModal(uploadedAssets[0].url, uploadedAssets[0].name);
              showToast(`💡 Auto-detected "${matched.title} ${matched.subtitle || ''}". Click "Assign & Publish" to link.`, 'info', 7000);
            }, 400);
          }
        }

        setTimeout(() => {
          closeModal('upload-modal');
          resetUploadState();
        }, 600);
      } else {
        showToast(`Uploaded ${successCount} assets. ${failCount} asset${failCount > 1 ? 's' : ''} encountered an error.`, 'error');
      }

      await loadMedia();
    } catch (err) {
      showToast(err.message || 'Media batch upload encountered an error.', 'error');
    } finally {
      if (btnText) btnText.classList.remove('hidden');
      if (btnSpinner) btnSpinner.classList.add('hidden');
      if (uploadAddMoreBtn) uploadAddMoreBtn.disabled = false;
      if (uploadClearAllBtn) uploadClearAllBtn.disabled = false;
      updateQueueValidation();
    }
  });
}

/* ── Media Picker Modal ────────────────────────────────────── */
function openMediaPicker(mode = 'book-cover') {
  if (!mediaPickerModal) return;
  state.mediaPickerMode = mode;
  state.pickerSelectedUrls = [];

  const titleEl = document.getElementById('picker-modal-title');
  const subEl = document.getElementById('picker-modal-subtitle');
  const multiFooter = document.getElementById('picker-multi-footer');
  const isFlip = mode === 'flipbook-page';

  if (titleEl) titleEl.textContent = isFlip ? 'Select Pages for Flipbook' : 'Choose from Media Library';
  if (subEl) subEl.textContent = isFlip
    ? 'Click pages in order (or use Select All Matching), then click Add Pages.'
    : 'Click any image to select it as the book cover.';
  if (multiFooter) multiFooter.classList.toggle('hidden', !isFlip);

  updatePickerMultiFooter();
  renderPickerGallery();
  mediaPickerModal.classList.remove('hidden');
}

function updatePickerMultiFooter() {
  const confirmBtn = document.getElementById('picker-confirm-multi-btn');
  if (!confirmBtn) return;
  const count = state.pickerSelectedUrls.length;
  confirmBtn.disabled = count === 0;
  confirmBtn.textContent = count === 0
    ? 'Add 0 Pages'
    : `Add ${count} ${count === 1 ? 'Page' : 'Pages'} to Storyboard`;
}

function renderPickerGallery() {
  if (!pickerGalleryGrid) return;
  const query = (pickerSearchInput ? pickerSearchInput.value : '').toLowerCase().trim();
  const isFlip = state.mediaPickerMode === 'flipbook-page';

  let filtered = state.media.filter(m => {
    if (!query) return true;
    const clean = formatMediaDisplayName(m.name).toLowerCase();
    return m.name.toLowerCase().includes(query) || clean.includes(query);
  });

  if (isFlip) {
    filtered = [...filtered].sort((a, b) =>
      formatMediaDisplayName(a.name).localeCompare(formatMediaDisplayName(b.name), undefined, { numeric: true, sensitivity: 'base' })
    );
  }

  pickerGalleryGrid.innerHTML = '';
  filtered.forEach(item => {
    const selIdx = isFlip ? state.pickerSelectedUrls.indexOf(item.url) : -1;
    const isSelected = selIdx >= 0;
    const displayName = formatMediaDisplayName(item.name);

    const card = document.createElement('div');
    card.className = `picker-thumb-card${isSelected ? ' is-selected' : ''}`;
    card.title = item.name;
    card.innerHTML = `
      ${isFlip ? `<span class="picker-select-badge">${isSelected ? selIdx + 1 : ''}</span>` : ''}
      <img class="picker-thumb-img" src="${escapeHtml(item.url)}" alt="${escapeHtml(displayName)}" loading="lazy">
      <span class="picker-thumb-name">${escapeHtml(displayName)}</span>
    `;

    card.addEventListener('click', async () => {
      if (state.mediaPickerMode === 'flipbook-page') {
        const idx = state.pickerSelectedUrls.indexOf(item.url);
        if (idx >= 0) {
          state.pickerSelectedUrls.splice(idx, 1);
        } else {
          state.pickerSelectedUrls.push(item.url);
        }
        updatePickerMultiFooter();
        renderPickerGallery();
        return;
      }

      if (bookFieldImage) {
        bookFieldImage.value = item.url;
        updateCoverPreview(item.url);
      }
      closeModal('media-picker-modal');

      const currentBookId = bookFieldId ? bookFieldId.value.trim() : null;
      const mode = bookFieldMode ? bookFieldMode.value : 'create';

      if (mode === 'edit' && currentBookId) {
        await applyCoverToBook(currentBookId, item.url);
      } else {
        showToast('Cover selected from Media Library! Click "Save Book" below to complete.', 'success');
      }
    });

    pickerGalleryGrid.appendChild(card);
  });
}

if (pickerSearchInput) {
  pickerSearchInput.addEventListener('input', renderPickerGallery);
}

/* ── Delete Confirmation Operations ────────────────────────── */
function openDeleteModal(type, id, title) {
  if (!deleteModal) return;

  state.itemToDelete = { type, id, title };

  if (type === 'book') {
    deleteModalTitle.textContent = 'Delete Book';
    deleteModalMessage.innerHTML = `Are you sure you want to permanently remove <strong>"${escapeHtml(title)}"</strong> from the catalogue?`;
  } else if (type === 'series') {
    deleteModalTitle.textContent = 'Delete Series';
    deleteModalMessage.innerHTML = `Are you sure you want to permanently delete the series <strong>"${escapeHtml(title)}"</strong>?<br><br><span style="color:#f87171;">⚠️ Warning: All books assigned to this series will also be deleted!</span>`;
  } else if (type === 'media') {
    deleteModalTitle.textContent = 'Delete Cloud Media';
    const usage = getMediaUsage(id);
    const linked = [...usage.coverBooks, ...usage.flipbookBooks];
    const warnHtml = linked.length > 0
      ? `<br><br><span style="color:#fbbf24;display:block;padding:10px 12px;border-radius:8px;background:rgba(245,158,11,0.12);border:1px solid rgba(245,158,11,0.3);font-size:0.84rem;">⚠️ <strong>Active Asset Warning:</strong> Currently used on <strong>${escapeHtml(linked.join(', '))}</strong>. Deleting will automatically unlink it from those books so no broken image appears.</span>`
      : '';
    deleteModalMessage.innerHTML = `Are you sure you want to permanently delete <strong>"${escapeHtml(title)}"</strong> from cloud storage?${warnHtml}`;
  } else if (type === 'media-bulk') {
    deleteModalTitle.textContent = 'Bulk Delete Cloud Media';
    const urls = Array.isArray(id) ? id : [];
    const activeCount = urls.filter(u => getMediaUsage(u).isUsed).length;
    const warnHtml = activeCount > 0
      ? `<br><br><span style="color:#fbbf24;display:block;padding:10px 12px;border-radius:8px;background:rgba(245,158,11,0.12);border:1px solid rgba(245,158,11,0.3);font-size:0.84rem;">⚠️ <strong>Active Asset Warning:</strong> ${activeCount} of the ${urls.length} selected assets are in use. Deleting will automatically unlink them from affected books first.</span>`
      : '';
    deleteModalMessage.innerHTML = `Are you sure you want to permanently delete <strong>${urls.length} selected cloud assets</strong>? This cannot be undone.${warnHtml}`;
  } else if (type === 'faq') {
    deleteModalTitle.textContent = 'Delete FAQ';
    deleteModalMessage.innerHTML = `Are you sure you want to permanently delete the FAQ <strong>"${escapeHtml(title)}"</strong>?`;
  } else if (type === 'subscriber') {
    deleteModalTitle.textContent = 'Remove Subscriber';
    deleteModalMessage.innerHTML = `Are you sure you want to remove <strong>"${escapeHtml(title)}"</strong> from the newsletter list?`;
  }

  deleteModal.classList.remove('hidden');
}

if (confirmDeleteBtn) {
  confirmDeleteBtn.addEventListener('click', async () => {
    if (!state.itemToDelete) return;

    const { type, id, title } = state.itemToDelete;
    const btnText = confirmDeleteBtn.querySelector('.btn-text');
    const btnSpinner = confirmDeleteBtn.querySelector('.btn-spinner');

    btnText.classList.add('hidden');
    btnSpinner.classList.remove('hidden');
    confirmDeleteBtn.disabled = true;

    try {
      const deletedBookSnapshot = type === 'book' ? state.books.find(b => b.id === id) : null;
      if (type === 'media-bulk') {
        await unlinkMediaFromBooks(id, { silent: true });
        await apiRequest('/api/cms/media', {
          method: 'DELETE',
          body: JSON.stringify({ urls: id }),
        });
        state.selectedMediaUrls.clear();
      } else {
        if (type === 'media') {
          await unlinkMediaFromBooks([id], { silent: true });
        }
        const endpoint = type === 'book'
          ? `/api/cms/books?id=${encodeURIComponent(id)}`
          : type === 'series'
            ? `/api/cms/series?id=${encodeURIComponent(id)}`
            : type === 'media'
              ? `/api/cms/media?url=${encodeURIComponent(id)}`
              : type === 'faq'
                ? `/api/cms/faqs?id=${encodeURIComponent(id)}`
                : `/api/cms/subscribers?id=${encodeURIComponent(id)}`;

        await apiRequest(endpoint, { method: 'DELETE' });
      }

      closeModal('delete-modal');

      if (type === 'book' && deletedBookSnapshot) {
        showUndoBar({
          type: 'book',
          title,
          data: deletedBookSnapshot,
          restoreFn: async () => {
            await apiRequest('/api/cms/books', {
              method: 'POST',
              body: JSON.stringify(deletedBookSnapshot),
            });
            await loadCatalogue();
            showToast(`Restored "${title}" to catalogue!`, 'success');
          }
        });
      } else {
        showToast(`Deleted "${title}" successfully.`, 'success');
      }

      if (type === 'media' || type === 'media-bulk') {
        if (type === 'media') state.selectedMediaUrls.delete(id);
        await loadMedia();
      } else if (type === 'faq') {
        await Promise.all([loadFaqs(), loadDashboard()]);
      } else if (type === 'subscriber') {
        await Promise.all([loadSubscribers(state.subscribersPage), loadDashboard()]);
      } else {
        await Promise.all([loadCatalogue(), loadDashboard()]);
        if (type === 'series') renderSeriesModalList();
      }
    } catch (err) {
      showToast(err.message || 'Failed to delete item.', 'error');
    } finally {
      btnText.classList.remove('hidden');
      btnSpinner.classList.add('hidden');
      confirmDeleteBtn.disabled = false;
      state.itemToDelete = null;
    }
  });
}

/* ── Floating Undo System ──────────────────────────────────── */
function showUndoBar(action) {
  if (!cmsUndoBar) {
    showToast(`Deleted "${action.title}".`, 'info');
    return;
  }

  if (state.undoTimeoutId) clearTimeout(state.undoTimeoutId);
  if (state.undoIntervalId) clearInterval(state.undoIntervalId);

  state.lastDeleted = action;
  if (undoMessage) undoMessage.textContent = action.message || `Deleted "${action.title}"`;

  let remaining = 10;
  if (undoTimerBadge) undoTimerBadge.textContent = `${remaining}s`;

  if (undoProgressBar) {
    undoProgressBar.style.transition = 'none';
    undoProgressBar.style.width = '100%';
    setTimeout(() => {
      undoProgressBar.style.transition = 'width 10s linear';
      undoProgressBar.style.width = '0%';
    }, 50);
  }

  cmsUndoBar.classList.remove('hidden');

  state.undoIntervalId = setInterval(() => {
    remaining -= 1;
    if (undoTimerBadge) undoTimerBadge.textContent = `${remaining}s`;
    if (remaining <= 0) {
      hideUndoBar();
    }
  }, 1000);

  state.undoTimeoutId = setTimeout(() => {
    hideUndoBar();
  }, 10000);
}

function hideUndoBar() {
  if (cmsUndoBar) cmsUndoBar.classList.add('hidden');
  if (state.undoTimeoutId) {
    clearTimeout(state.undoTimeoutId);
    state.undoTimeoutId = null;
  }
  if (state.undoIntervalId) {
    clearInterval(state.undoIntervalId);
    state.undoIntervalId = null;
  }
}

if (undoActionBtn) {
  undoActionBtn.addEventListener('click', async () => {
    if (state.lastDeleted && typeof state.lastDeleted.restoreFn === 'function') {
      const fn = state.lastDeleted.restoreFn;
      hideUndoBar();
      state.lastDeleted = null;
      try {
        await fn();
      } catch (err) {
        showToast(err.message || 'Could not restore item.', 'error');
      }
    }
  });
}

if (undoDismissBtn) {
  undoDismissBtn.addEventListener('click', hideUndoBar);
}

/* ── Global Modal Open/Close Handlers ──────────────────────── */
function openModal(modalId) {
  const el = document.getElementById(modalId);
  if (el) el.classList.remove('hidden');
}

function closeModal(modalId) {
  const el = document.getElementById(modalId);
  if (el) el.classList.add('hidden');
}

document.querySelectorAll('[data-close-modal]').forEach(btn => {
  btn.addEventListener('click', () => {
    const modalId = btn.dataset.closeModal;
    closeModal(modalId);
  });
});

document.querySelectorAll('.cms-modal-backdrop').forEach(backdrop => {
  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) {
      backdrop.classList.add('hidden');
    }
  });
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    document.querySelectorAll('.cms-modal-backdrop:not(.hidden)').forEach(modal => {
      modal.classList.add('hidden');
    });
  }
});

/* ── Utility Helpers ───────────────────────────────────────── */
function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatPhone(num) {
  const digits = String(num || '').replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) {
    return `+91 ${digits.slice(2, 7)} ${digits.slice(7)}`;
  }
  return digits ? `+${digits}` : 'Not configured';
}

function formatBytes(bytes) {
  if (!bytes || bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
}

async function copyToClipboard(text, successMsg = 'Copied to clipboard!') {
  try {
    await navigator.clipboard.writeText(text);
    showToast(successMsg, 'success');
  } catch {
    window.prompt('Copy URL:', text);
  }
}

/* ═══════════════════════════════════════════════════════════════
   SECTION CONTENT EDITOR CONTROLLER
   ═══════════════════════════════════════════════════════════════ */
function initContentEditor() {
  const navPills = document.querySelectorAll('#content-nav-pills .content-nav-btn');
  const panes = document.querySelectorAll('.content-pane');
  const saveBtn = document.getElementById('save-content-btn');

  navPills.forEach(btn => {
    btn.addEventListener('click', () => {
      const targetSec = btn.dataset.section;
      state.activeContentSection = targetSec;

      navPills.forEach(b => b.classList.remove('active'));
      panes.forEach(p => p.classList.remove('active'));

      btn.classList.add('active');
      const targetPane = document.getElementById(`pane-${targetSec}`);
      if (targetPane) targetPane.classList.add('active');
    });
  });

  if (saveBtn) {
    saveBtn.addEventListener('click', async () => {
      await saveContent();
    });
  }
}

async function loadContent() {
  try {
    const res = await apiRequest('/api/cms/content');
    if (!res || !res.content) return;
    state.content = res.content;
    populateContentForm(res.content);
  } catch (err) {
    console.warn('[CMS Content] Load fallback:', err);
  }
}

function populateContentForm(c) {
  if (!c) return;

  // Hero
  if (c.hero) {
    const eb = document.getElementById('content-hero-eyebrow');
    const hd = document.getElementById('content-hero-heading');
    const ld = document.getElementById('content-hero-lead');
    const c1t = document.getElementById('content-hero-cta1-text');
    const c1l = document.getElementById('content-hero-cta1-link');
    const c2t = document.getElementById('content-hero-cta2-text');
    const c2l = document.getElementById('content-hero-cta2-link');
    const pills = document.getElementById('content-hero-pills');

    if (eb) eb.value = c.hero.eyebrow || '';
    if (hd) hd.value = c.hero.heading || '';
    if (ld) ld.value = c.hero.lead || '';
    if (c1t) c1t.value = c.hero.ctaPrimaryText || '';
    if (c1l) c1l.value = c.hero.ctaPrimaryLink || '';
    if (c2t) c2t.value = c.hero.ctaSecondaryText || '';
    if (c2l) c2l.value = c.hero.ctaSecondaryLink || '';
    if (pills && Array.isArray(c.hero.trustPills)) pills.value = c.hero.trustPills.join(', ');
  }

  // Marquee
  if (c.marquee && Array.isArray(c.marquee.items)) {
    for (let i = 0; i < 4; i++) {
      const inp = document.getElementById(`content-marquee-${i + 1}`);
      if (inp) inp.value = c.marquee.items[i] || '';
    }
  }

  // Stats
  if (c.stats) {
    for (let i = 1; i <= 4; i++) {
      const numInp = document.getElementById(`content-stat-${i}-num`);
      const lblInp = document.getElementById(`content-stat-${i}-label`);
      if (numInp) numInp.value = c.stats[`stat${i}Num`] || '';
      if (lblInp) lblInp.value = c.stats[`stat${i}Label`] || '';
    }
  }

  // Curriculum
  if (c.curriculum) {
    const eb = document.getElementById('content-curriculum-eyebrow');
    const hd = document.getElementById('content-curriculum-heading');
    const ld = document.getElementById('content-curriculum-lead');
    if (eb) eb.value = c.curriculum.eyebrow || '';
    if (hd) hd.value = c.curriculum.heading || '';
    if (ld) ld.value = c.curriculum.lead || '';
  }

  // Approach
  if (c.approach) {
    const eb = document.getElementById('content-approach-eyebrow');
    const hd = document.getElementById('content-approach-heading');
    const ld = document.getElementById('content-approach-lead');
    if (eb) eb.value = c.approach.eyebrow || '';
    if (hd) hd.value = c.approach.heading || '';
    if (ld) ld.value = c.approach.lead || '';
  }

  // Parents
  if (c.parents) {
    const eb = document.getElementById('content-parents-eyebrow');
    const hd = document.getElementById('content-parents-heading');
    const ld = document.getElementById('content-parents-lead');
    if (eb) eb.value = c.parents.eyebrow || '';
    if (hd) hd.value = c.parents.heading || '';
    if (ld) ld.value = c.parents.lead || '';
  }

  // Fields bound by path, e.g. data-content-path="team.points.0.title"
  document.querySelectorAll('[data-content-path]').forEach((el) => {
    const value = el.dataset.contentPath.split('.').reduce((o, k) => (o == null ? o : o[k]), c);
    el.value = Array.isArray(value) ? value.join('\n') : (value || '');
  });
}

/* Copy path-bound fields of one section into the payload about to be saved */
function applyBoundFields(section, payload) {
  const next = structuredClone({ ...(state.content?.[section] || {}), ...payload });
  document.querySelectorAll(`[data-content-path^="${section}."]`).forEach((el) => {
    const keys = el.dataset.contentPath.split('.').slice(1);
    const last = keys.pop();
    const parent = keys.reduce((o, k) => (o[k] ??= {}), next);
    parent[last] = 'list' in el.dataset
      ? el.value.split('\n').map((v) => v.trim()).filter(Boolean)
      : el.value.trim();
  });
  return next;
}

async function saveContent() {
  const saveBtn = document.getElementById('save-content-btn');
  const btnText = saveBtn.querySelector('.btn-text');
  const btnSpinner = saveBtn.querySelector('.btn-spinner');

  btnText.classList.add('hidden');
  btnSpinner.classList.remove('hidden');
  saveBtn.disabled = true;

  try {
    const sec = state.activeContentSection;
    let payloadData = {};

    if (sec === 'hero') {
      const pillsRaw = document.getElementById('content-hero-pills')?.value || '';
      payloadData = {
        eyebrow: document.getElementById('content-hero-eyebrow')?.value || '',
        heading: document.getElementById('content-hero-heading')?.value || '',
        lead: document.getElementById('content-hero-lead')?.value || '',
        ctaPrimaryText: document.getElementById('content-hero-cta1-text')?.value || '',
        ctaPrimaryLink: document.getElementById('content-hero-cta1-link')?.value || '',
        ctaSecondaryText: document.getElementById('content-hero-cta2-text')?.value || '',
        ctaSecondaryLink: document.getElementById('content-hero-cta2-link')?.value || '',
        trustPills: pillsRaw.split(',').map(p => p.trim()).filter(Boolean)
      };
    } else if (sec === 'marquee') {
      const items = [];
      for (let i = 1; i <= 4; i++) {
        const val = document.getElementById(`content-marquee-${i}`)?.value.trim();
        if (val) items.push(val);
      }
      payloadData = { items };
    } else if (sec === 'stats') {
      payloadData = {
        stat1Num: document.getElementById('content-stat-1-num')?.value || '9',
        stat1Label: document.getElementById('content-stat-1-label')?.value || 'Grade levels',
        stat2Num: document.getElementById('content-stat-2-num')?.value || '4',
        stat2Label: document.getElementById('content-stat-2-label')?.value || 'Book series',
        stat3Num: document.getElementById('content-stat-3-num')?.value || '30',
        stat3Label: document.getElementById('content-stat-3-label')?.value || 'Titles to explore',
        stat4Num: document.getElementById('content-stat-4-num')?.value || '1',
        stat4Label: document.getElementById('content-stat-4-label')?.value || 'Shared purpose',
      };
    } else if (sec === 'curriculum') {
      payloadData = {
        ...(state.content.curriculum || {}),
        eyebrow: document.getElementById('content-curriculum-eyebrow')?.value || '',
        heading: document.getElementById('content-curriculum-heading')?.value || '',
        lead: document.getElementById('content-curriculum-lead')?.value || '',
      };
    } else if (sec === 'approach') {
      payloadData = {
        ...(state.content.approach || {}),
        eyebrow: document.getElementById('content-approach-eyebrow')?.value || '',
        heading: document.getElementById('content-approach-heading')?.value || '',
        lead: document.getElementById('content-approach-lead')?.value || '',
      };
    } else if (sec === 'parents') {
      payloadData = {
        ...(state.content.parents || {}),
        eyebrow: document.getElementById('content-parents-eyebrow')?.value || '',
        heading: document.getElementById('content-parents-heading')?.value || '',
        lead: document.getElementById('content-parents-lead')?.value || '',
      };
    }

    payloadData = applyBoundFields(sec, payloadData);

    await apiRequest('/api/cms/content', {
      method: 'PUT',
      body: JSON.stringify({ section: sec, data: payloadData })
    });

    state.content[sec] = payloadData;
    showToast(`Saved ${sec.toUpperCase()} section copy successfully!`, 'success');
    await loadDashboard();
  } catch (err) {
    showToast(err.message || 'Failed to save section copy.', 'error');
  } finally {
    btnText.classList.remove('hidden');
    btnSpinner.classList.add('hidden');
    saveBtn.disabled = false;
  }
}

/* ═══════════════════════════════════════════════════════════════
   FAQS MANAGER CONTROLLER
   ═══════════════════════════════════════════════════════════════ */
function initFaqsManager() {
  const addBtn = document.getElementById('add-faq-btn');
  const searchInput = document.getElementById('faq-search-input');
  const statusSelect = document.getElementById('faq-status-select');
  const faqForm = document.getElementById('faq-modal-form');

  if (addBtn) {
    addBtn.addEventListener('click', () => openFaqModal());
  }

  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      state.faqSearch = e.target.value.toLowerCase().trim();
      renderFaqs();
    });
  }

  if (statusSelect) {
    statusSelect.addEventListener('change', (e) => {
      state.faqStatusFilter = e.target.value;
      renderFaqs();
    });
  }

  if (faqForm) {
    faqForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      await handleSaveFaq();
    });
  }
}

async function loadFaqs() {
  const loadingEl = document.getElementById('faqs-loading');
  if (loadingEl) loadingEl.classList.remove('hidden');

  try {
    const res = await apiRequest('/api/cms/faqs');
    state.faqs = res.faqs || [];
    renderFaqs();
  } catch (err) {
    console.warn('[CMS FAQs] Failed to load FAQs:', err);
  } finally {
    if (loadingEl) loadingEl.classList.add('hidden');
  }
}

function renderFaqs() {
  const listEl = document.getElementById('faqs-list');
  const emptyEl = document.getElementById('faqs-empty');
  if (!listEl) return;

  const filtered = state.faqs.filter(faq => {
    const matchesSearch = !state.faqSearch ||
      faq.question.toLowerCase().includes(state.faqSearch) ||
      faq.answer.toLowerCase().includes(state.faqSearch);

    const matchesStatus = state.faqStatusFilter === 'all' ||
      (state.faqStatusFilter === 'published' && faq.isPublished) ||
      (state.faqStatusFilter === 'draft' && !faq.isPublished);

    return matchesSearch && matchesStatus;
  });

  if (filtered.length === 0) {
    listEl.innerHTML = '';
    if (emptyEl) emptyEl.classList.remove('hidden');
    return;
  }

  if (emptyEl) emptyEl.classList.add('hidden');

  listEl.innerHTML = filtered.map(faq => `
    <div class="faq-admin-card ${faq.isPublished ? '' : 'draft'}" data-faq-id="${faq.id}">
      <div class="faq-card-left">
        <div class="faq-order-badge" title="Display Order">${faq.orderIndex || 0}</div>
        <div class="faq-content-group">
          <div class="faq-question-title">${escapeHtml(faq.question)}</div>
          <div class="faq-answer-snippet">${escapeHtml(faq.answer)}</div>
        </div>
      </div>
      <div class="faq-card-actions">
        <label class="custom-switch" title="Toggle live publication status">
          <input type="checkbox" ${faq.isPublished ? 'checked' : ''} onchange="toggleFaqStatus('${faq.id}', this.checked)">
          <span class="switch-slider"></span>
        </label>
        <button type="button" class="btn-subtle btn-sm" onclick="editFaq('${faq.id}')" title="Edit Question & Answer">
          <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 20h9"></path><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path></svg>
          <span>Edit</span>
        </button>
        <button type="button" class="btn-subtle btn-sm btn-action-danger" onclick="deleteFaqPrompt('${faq.id}')" title="Delete FAQ">
          <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
        </button>
      </div>
    </div>
  `).join('');
}

function openFaqModal(faq = null) {
  const modal = document.getElementById('faq-modal');
  const titleEl = document.getElementById('faq-modal-title');
  const idEl = document.getElementById('faq-field-id');
  const qEl = document.getElementById('faq-field-question');
  const aEl = document.getElementById('faq-field-answer');
  const ordEl = document.getElementById('faq-field-order');
  const pubEl = document.getElementById('faq-field-published');

  if (faq) {
    titleEl.textContent = 'Edit FAQ';
    idEl.value = faq.id;
    qEl.value = faq.question;
    aEl.value = faq.answer;
    ordEl.value = faq.orderIndex || 0;
    pubEl.checked = Boolean(faq.isPublished);
  } else {
    titleEl.textContent = 'Add New FAQ';
    idEl.value = '';
    qEl.value = '';
    aEl.value = '';
    ordEl.value = (state.faqs.length + 1);
    pubEl.checked = true;
  }

  modal.classList.remove('hidden');
}

window.editFaq = function(id) {
  const faq = state.faqs.find(f => String(f.id) === String(id));
  if (faq) openFaqModal(faq);
};

window.toggleFaqStatus = async function(id, isPublished) {
  try {
    await apiRequest('/api/cms/faqs', {
      method: 'PUT',
      body: JSON.stringify({ id, action: 'toggle_publish', isPublished })
    });
    const item = state.faqs.find(f => String(f.id) === String(id));
    if (item) item.isPublished = isPublished;
    showToast(`FAQ marked as ${isPublished ? 'Published' : 'Draft'}.`, 'success');
    renderFaqs();
    await loadDashboard();
  } catch (err) {
    showToast(err.message || 'Failed to toggle FAQ status.', 'error');
    renderFaqs();
  }
};

window.deleteFaqPrompt = function(id) {
  const faq = state.faqs.find(f => String(f.id) === String(id));
  if (faq) {
    openDeleteModal('faq', id, faq.question);
  }
};

async function handleSaveFaq() {
  const saveBtn = document.getElementById('save-faq-btn');
  const btnText = saveBtn.querySelector('.btn-text');
  const btnSpinner = saveBtn.querySelector('.btn-spinner');

  const id = document.getElementById('faq-field-id').value;
  const question = document.getElementById('faq-field-question').value.trim();
  const answer = document.getElementById('faq-field-answer').value.trim();
  const orderIndex = parseInt(document.getElementById('faq-field-order').value, 10) || 0;
  const isPublished = document.getElementById('faq-field-published').checked;

  if (!question || !answer) {
    showToast('Please provide both question and answer.', 'error');
    return;
  }

  btnText.classList.add('hidden');
  btnSpinner.classList.remove('hidden');
  saveBtn.disabled = true;

  try {
    if (id) {
      await apiRequest('/api/cms/faqs', {
        method: 'PUT',
        body: JSON.stringify({ id, question, answer, orderIndex, isPublished })
      });
      showToast('FAQ updated successfully!', 'success');
    } else {
      await apiRequest('/api/cms/faqs', {
        method: 'POST',
        body: JSON.stringify({ question, answer, orderIndex, isPublished })
      });
      showToast('FAQ created successfully!', 'success');
    }

    closeModal('faq-modal');
    await Promise.all([loadFaqs(), loadDashboard()]);
  } catch (err) {
    showToast(err.message || 'Failed to save FAQ.', 'error');
  } finally {
    btnText.classList.remove('hidden');
    btnSpinner.classList.add('hidden');
    saveBtn.disabled = false;
  }
}

/* ═══════════════════════════════════════════════════════════════
   SUBSCRIBERS HUB CONTROLLER
   ═══════════════════════════════════════════════════════════════ */
function initSubscribersHub() {
  const searchInput = document.getElementById('subscribers-search-input');
  const statusSelect = document.getElementById('subscribers-status-select');
  const exportBtn = document.getElementById('export-subscribers-btn');
  const prevBtn = document.getElementById('subs-prev-btn');
  const nextBtn = document.getElementById('subs-next-btn');

  let debounceTimer = null;
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(() => {
        state.subscribersSearch = e.target.value.trim();
        state.subscribersPage = 1;
        loadSubscribers(1);
      }, 300);
    });
  }

  if (statusSelect) {
    statusSelect.addEventListener('change', (e) => {
      state.subscribersStatusFilter = e.target.value;
      state.subscribersPage = 1;
      loadSubscribers(1);
    });
  }

  if (exportBtn) {
    exportBtn.addEventListener('click', async () => {
      await downloadSubscribersCsv();
    });
  }

  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      if (state.subscribersPage > 1) {
        loadSubscribers(state.subscribersPage - 1);
      }
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      if (state.subscribersPage < state.subscribersTotalPages) {
        loadSubscribers(state.subscribersPage + 1);
      }
    });
  }
}

async function loadSubscribers(page = 1) {
  const loadingEl = document.getElementById('subscribers-loading');
  const emptyEl = document.getElementById('subscribers-empty');
  const tbody = document.getElementById('subscribers-tbody');

  if (loadingEl) loadingEl.classList.remove('hidden');

  try {
    const q = new URLSearchParams({
      page: String(page),
      limit: String(state.subscribersLimit),
      search: state.subscribersSearch,
      status: state.subscribersStatusFilter
    });

    const res = await apiRequest(`/api/cms/subscribers?${q.toString()}`);
    state.subscribers = res.subscribers || [];
    state.subscribersTotal = res.total || 0;
    state.subscribersPage = res.page || 1;
    state.subscribersTotalPages = res.totalPages || 1;

    renderSubscribers();
  } catch (err) {
    console.warn('[CMS Subscribers] Failed to load subscribers:', err);
    if (tbody) tbody.innerHTML = '';
    if (emptyEl) emptyEl.classList.remove('hidden');
  } finally {
    if (loadingEl) loadingEl.classList.add('hidden');
  }
}

function renderSubscribers() {
  const tbody = document.getElementById('subscribers-tbody');
  const emptyEl = document.getElementById('subscribers-empty');
  const pageInfoEl = document.getElementById('subscribers-page-info');
  const prevBtn = document.getElementById('subs-prev-btn');
  const nextBtn = document.getElementById('subs-next-btn');

  if (!tbody) return;

  if (state.subscribers.length === 0) {
    tbody.innerHTML = '';
    if (emptyEl) emptyEl.classList.remove('hidden');
    if (pageInfoEl) pageInfoEl.textContent = 'Showing 0 of 0 subscribers';
    if (prevBtn) prevBtn.disabled = true;
    if (nextBtn) nextBtn.disabled = true;
    return;
  }

  if (emptyEl) emptyEl.classList.add('hidden');

  tbody.innerHTML = state.subscribers.map(sub => {
    const isUnsub = sub.status === 'unsubscribed';
    const dateFormatted = sub.createdAt ? new Date(sub.createdAt).toLocaleDateString(undefined, {
      year: 'numeric', month: 'short', day: 'numeric'
    }) : '—';

    return `
      <tr>
        <td>
          <strong style="color:#fff; font-family:var(--font-heading); font-size:0.95rem;">${escapeHtml(sub.email)}</strong>
        </td>
        <td>
          <span style="color:var(--text-muted); font-size:0.8rem;">${escapeHtml(sub.source || 'website')}</span>
        </td>
        <td>
          <span class="status-badge ${isUnsub ? 'badge-unsub' : 'badge-active'}">
            ${isUnsub ? 'Unsubscribed' : 'Active'}
          </span>
        </td>
        <td>
          <span style="color:var(--text-dim); font-size:0.8rem;">${dateFormatted}</span>
        </td>
        <td style="text-align: right;">
          <button type="button" class="btn-subtle btn-sm btn-action-danger" onclick="deleteSubscriberPrompt('${sub.id}', '${escapeHtml(sub.email)}')" title="Remove subscriber">
            <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
          </button>
        </td>
      </tr>
    `;
  }).join('');

  const startIdx = ((state.subscribersPage - 1) * state.subscribersLimit) + 1;
  const endIdx = Math.min(state.subscribersPage * state.subscribersLimit, state.subscribersTotal);

  if (pageInfoEl) {
    pageInfoEl.textContent = `Showing ${startIdx}–${endIdx} of ${state.subscribersTotal} subscribers (Page ${state.subscribersPage} of ${state.subscribersTotalPages})`;
  }

  if (prevBtn) prevBtn.disabled = state.subscribersPage <= 1;
  if (nextBtn) nextBtn.disabled = state.subscribersPage >= state.subscribersTotalPages;
}

window.deleteSubscriberPrompt = function(id, email) {
  openDeleteModal('subscriber', id, email);
};

async function downloadSubscribersCsv() {
  const exportBtn = document.getElementById('export-subscribers-btn');
  exportBtn.disabled = true;
  showToast('Generating CSV mailing list...', 'info');

  try {
    const res = await fetch('/api/cms/subscribers?format=csv', {
      headers: {
        'Authorization': `Bearer ${state.token}`
      }
    });

    if (!res.ok) throw new Error('Could not download CSV export.');

    const blob = await res.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `edubuds_subscribers_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);

    showToast('Subscribers CSV exported successfully!', 'success');
  } catch (err) {
    showToast(err.message || 'Failed to export CSV.', 'error');
  } finally {
    exportBtn.disabled = false;
  }
}

/* ── Reconcile & Assign Media Listeners ─────────────────────── */
const reconcileMediaBtn = document.getElementById('reconcile-media-btn');
if (reconcileMediaBtn) {
  reconcileMediaBtn.addEventListener('click', reconcileAllCloudCovers);
}

const assignMediaForm = document.getElementById('assign-media-form');
if (assignMediaForm) {
  assignMediaForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const targetUrl = document.getElementById('assign-target-url')?.value;
    const bookId = document.getElementById('assign-target-book')?.value;
    const confirmBtn = document.getElementById('confirm-assign-btn');

    if (!targetUrl || !bookId) {
      showToast('Please select a curriculum book.', 'error');
      return;
    }

    const btnText = confirmBtn ? confirmBtn.querySelector('.btn-text') : null;
    const btnSpinner = confirmBtn ? confirmBtn.querySelector('.btn-spinner') : null;
    if (btnText) btnText.classList.add('hidden');
    if (btnSpinner) btnSpinner.classList.remove('hidden');
    if (confirmBtn) confirmBtn.disabled = true;

    try {
      await applyCoverToBook(bookId, targetUrl);
      closeModal('assign-media-modal');
    } catch (err) {
      // error toast already shown in applyCoverToBook
    } finally {
      if (btnText) btnText.classList.remove('hidden');
      if (btnSpinner) btnSpinner.classList.add('hidden');
      if (confirmBtn) confirmBtn.disabled = false;
    }
  });
}

const assignTargetBookSelect = document.getElementById('assign-target-book');
if (assignTargetBookSelect) {
  assignTargetBookSelect.addEventListener('change', updateAssignComparisonPreview);
}

const assignCopyUrlBtn = document.getElementById('assign-copy-url-btn');
if (assignCopyUrlBtn) {
  assignCopyUrlBtn.addEventListener('click', () => {
    const url = document.getElementById('assign-target-url')?.value;
    if (url) copyToClipboard(url, 'Asset URL copied to clipboard!');
  });
}

/* ── Flipbook Studio (PDF Importer + Visual Storyboard) ───── */
const fbStudioSearchInput = document.getElementById('fb-studio-search');
const fbStudioSeriesFilter = document.getElementById('fb-studio-series-filter');
const fbStudioBookList = document.getElementById('fb-studio-book-list');
const fbWorkbenchEmpty = document.getElementById('fb-workbench-empty');
const fbWorkbenchActive = document.getElementById('fb-workbench-active');
const fbActiveThumb = document.getElementById('fb-active-thumb');
const fbActiveSeries = document.getElementById('fb-active-series');
const fbActiveTitle = document.getElementById('fb-active-title');
const fbActiveSub = document.getElementById('fb-active-sub');
const fbParityBadge = document.getElementById('fb-parity-badge');
const fbParityHint = document.getElementById('fb-parity-hint');
const fbPdfDropzone = document.getElementById('fb-pdf-dropzone');
const fbPdfInput = document.getElementById('fb-pdf-input');
const fbAddMediaBtn = document.getElementById('fb-add-media-btn');
const fbPdfProgress = document.getElementById('fb-pdf-progress');
const fbProgressLabel = document.getElementById('fb-progress-label');
const fbProgressPct = document.getElementById('fb-progress-pct');
const fbProgressFill = document.getElementById('fb-progress-fill');
const fbStoryboardGrid = document.getElementById('fb-storyboard-grid');
const fbClearPagesBtn = document.getElementById('fb-clear-pages-btn');
const fbCopyUrlBtn = document.getElementById('fb-copy-sample-url-btn');
const fbTestBtn = document.getElementById('fb-test-btn');
const fbResetBtn = document.getElementById('fb-reset-btn');
const fbSaveBtn = document.getElementById('fb-save-btn');

let adminPageFlip = null;

function populateFlipbookSeriesFilter() {
  if (!fbStudioSeriesFilter) return;
  const current = fbStudioSeriesFilter.value || 'all';
  fbStudioSeriesFilter.innerHTML = '<option value="all">All Series</option>';
  state.series.forEach(s => {
    const opt = document.createElement('option');
    opt.value = s.id;
    opt.textContent = s.label;
    fbStudioSeriesFilter.appendChild(opt);
  });
  fbStudioSeriesFilter.value = current;
}

function renderFlipbookStudioList() {
  if (!fbStudioBookList) return;
  const query = (fbStudioSearchInput ? fbStudioSearchInput.value : '').toLowerCase().trim();
  const seriesId = fbStudioSeriesFilter ? fbStudioSeriesFilter.value : 'all';

  const filtered = state.books.filter(book => {
    if (seriesId !== 'all' && (book.seriesId || book.series_id) !== seriesId) return false;
    if (query) {
      const hay = `${book.title || ''} ${book.subtitle || ''} ${book.id || ''}`.toLowerCase();
      if (!hay.includes(query)) return false;
    }
    return true;
  });

  fbStudioBookList.innerHTML = '';
  if (filtered.length === 0) {
    fbStudioBookList.innerHTML = '<div style="padding:20px;text-align:center;color:var(--text-muted);font-size:0.82rem;">No matching books found.</div>';
    return;
  }

  filtered.forEach(book => {
    const sampleCount = Array.isArray(book.samplePages) ? book.samplePages.length : 0;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `fb-book-row${state.fbStudioBookId === book.id ? ' active' : ''}`;
    btn.innerHTML = `
      <img class="fb-book-row-thumb" src="${escapeHtml(book.image || '/assets/placeholder-cover.svg')}" alt="" onerror="this.onerror=null;this.src='/assets/placeholder-cover.svg';">
      <div class="fb-book-row-info">
        <div class="fb-book-row-title">${escapeHtml(book.title || 'Untitled')}</div>
        <div class="fb-book-row-sub">${escapeHtml(book.subtitle || book.id)}</div>
        <span class="fb-book-row-status${sampleCount > 0 ? ' has-custom' : ''}">
          ${sampleCount > 0 ? `Custom (${sampleCount} pp)` : 'Auto Editorial'}
        </span>
      </div>
    `;
    btn.addEventListener('click', () => selectFlipbookBook(book.id));
    fbStudioBookList.appendChild(btn);
  });
}

function selectFlipbookBook(bookId) {
  const book = state.books.find(b => b.id === bookId);
  if (!book) return;

  state.fbStudioBookId = book.id;
  state.fbStudioDirty = false;

  const existing = Array.isArray(book.samplePages) ? book.samplePages : [];
  state.fbStudioPages = existing.map((url, idx) => {
    let role = 'inside';
    if (idx === 0) role = 'front';
    else if (existing.length > 1 && idx === existing.length - 1) role = 'back';
    return {
      id: `pg-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
      url,
      sourceLabel: `Page ${idx + 1}`,
      role,
    };
  });

  if (fbWorkbenchEmpty) fbWorkbenchEmpty.classList.add('hidden');
  if (fbWorkbenchActive) fbWorkbenchActive.classList.remove('hidden');

  const seriesObj = state.series.find(s => s.id === (book.seriesId || book.series_id));
  if (fbActiveThumb) fbActiveThumb.src = book.image || '/assets/placeholder-cover.svg';
  if (fbActiveSeries) fbActiveSeries.textContent = (seriesObj && seriesObj.label) || book.seriesLabel || 'EduBuds';
  if (fbActiveTitle) fbActiveTitle.textContent = book.title || 'Untitled Book';
  if (fbActiveSub) fbActiveSub.textContent = book.subtitle || '';

  renderFlipbookStudioList();
  renderFlipbookStoryboard();
}

function getOrderedFlipbookPages() {
  const active = state.fbStudioPages.filter(p => p.role !== 'excluded');
  const front = active.filter(p => p.role === 'front');
  const inside = active.filter(p => p.role === 'inside');
  const back = active.filter(p => p.role === 'back');
  return [...front, ...inside, ...back];
}

function getOrderedFlipbookUrls() {
  return getOrderedFlipbookPages().map(p => p.url);
}

function isFlipbookShowCoverEnabled() {
  const toggle = document.getElementById('fb-global-show-cover');
  if (toggle) return toggle.checked;
  const val = state.settings?.flipbook_show_cover;
  return val !== 'false' && val !== false;
}

function updateFlipbookParityUI() {
  const ordered = getOrderedFlipbookPages();
  const frontCount = ordered.filter(p => p.role === 'front').length;
  const insideCount = ordered.filter(p => p.role === 'inside').length;
  const backCount = ordered.filter(p => p.role === 'back').length;
  const total = ordered.length;
  const showCover = isFlipbookShowCoverEnabled();

  if (fbCopyUrlBtn) fbCopyUrlBtn.disabled = !state.fbStudioBookId;
  if (fbTestBtn) fbTestBtn.disabled = !state.fbStudioBookId;
  if (fbResetBtn) fbResetBtn.disabled = !state.fbStudioBookId || total === 0;
  if (fbSaveBtn) fbSaveBtn.disabled = !state.fbStudioBookId;
  if (fbClearPagesBtn) fbClearPagesBtn.classList.toggle('hidden', state.fbStudioPages.length === 0);

  const pdfModeWrap = document.getElementById('fb-pdf-mode-wrap');
  const pdfModeSelect = document.getElementById('fb-pdf-mode-select');
  if (pdfModeWrap) {
    const hasExisting = state.fbStudioPages.length > 0;
    pdfModeWrap.classList.toggle('hidden', !hasExisting);
    pdfModeWrap.style.display = hasExisting ? 'flex' : 'none';
    if (pdfModeSelect && pdfModeSelect.options[0]) {
      pdfModeSelect.options[0].textContent = `Append to existing (${state.fbStudioPages.length} pp)`;
    }
  }

  if (!fbParityBadge || !fbParityHint) return;
  fbParityBadge.classList.remove('is-ready', 'is-odd');

  if (total === 0) {
    fbParityBadge.textContent = 'Auto Editorial';
    fbParityHint.textContent = 'Upload a PDF to replace the generated preview';
    return;
  }

  if (!showCover) {
    const spreads = Math.ceil(total / 2);
    if (total % 2 === 0) {
      fbParityBadge.classList.add('is-ready');
      fbParityBadge.textContent = `${spreads} Spread${spreads === 1 ? '' : 's'} · ${total} Pages ✓`;
      fbParityHint.textContent = 'Spread-only mode active (global) — all pages flip as soft inner sheets';
    } else {
      fbParityBadge.classList.add('is-odd');
      fbParityBadge.textContent = `${total} Pages (Spread Mode)`;
      fbParityHint.textContent = 'Tip: An even page count pairs every 2-page spread cleanly';
    }
    return;
  }

  if (frontCount === 1 && backCount === 1 && insideCount % 2 === 0) {
    fbParityBadge.classList.add('is-ready');
    const spreads = insideCount / 2;
    fbParityBadge.textContent = `Cover + ${spreads} Spread${spreads === 1 ? '' : 's'} + Back Cover ✓`;
    fbParityHint.textContent = `${total} total pages — spreads pair cleanly`;
  } else {
    fbParityBadge.classList.add('is-odd');
    fbParityBadge.textContent = `${total} Active Page${total === 1 ? '' : 's'}`;
    if (frontCount === 0) {
      fbParityHint.textContent = 'Assign a Front Cover page for best cover presentation';
    } else if (backCount === 0) {
      fbParityHint.textContent = 'Assign a Back Cover page to close the book cleanly';
    } else {
      fbParityHint.textContent = 'Tip: An even number of Inside Pages pairs every spread cleanly';
    }
  }
}

function setFlipbookPageRole(pageId, newRole) {
  const target = state.fbStudioPages.find(p => p.id === pageId);
  if (!target) return;

  if (newRole === 'front' || newRole === 'back') {
    state.fbStudioPages.forEach(p => {
      if (p.id !== pageId && p.role === newRole) {
        p.role = 'inside';
      }
    });
  }
  target.role = newRole;
  state.fbStudioDirty = true;
  renderFlipbookStoryboard();
}

function moveFlipbookInsidePage(pageId, direction) {
  const insidePages = state.fbStudioPages.filter(p => p.role === 'inside');
  const idx = insidePages.findIndex(p => p.id === pageId);
  const swapIdx = idx + direction;
  if (idx < 0 || swapIdx < 0 || swapIdx >= insidePages.length) return;

  const fullIdxA = state.fbStudioPages.indexOf(insidePages[idx]);
  const fullIdxB = state.fbStudioPages.indexOf(insidePages[swapIdx]);
  const temp = state.fbStudioPages[fullIdxA];
  state.fbStudioPages[fullIdxA] = state.fbStudioPages[fullIdxB];
  state.fbStudioPages[fullIdxB] = temp;

  state.fbStudioDirty = true;
  renderFlipbookStoryboard();
}

function autoBalanceFlipbookParity() {
  const showCover = isFlipbookShowCoverEnabled();
  const active = state.fbStudioPages.filter(p => p.role !== 'excluded');
  if (active.length === 0) return 0;

  if (!showCover) {
    if (active.length % 2 !== 0) {
      const inside = active.filter(p => p.role === 'inside');
      const target = inside.length > 0 ? inside[inside.length - 1] : active[active.length - 1];
      if (target) {
        target.role = 'excluded';
        return 1;
      }
    }
    return 0;
  }

  const inside = active.filter(p => p.role === 'inside');
  if (inside.length % 2 !== 0) {
    const target = inside[inside.length - 1];
    if (target) {
      target.role = 'excluded';
      return 1;
    }
  }
  return 0;
}

function removeFlipbookPage(pageId) {
  state.fbStudioPages = state.fbStudioPages.filter(p => p.id !== pageId);
  autoBalanceFlipbookParity();
  state.fbStudioDirty = true;
  renderFlipbookStoryboard();
}

function addFlipbookImagePages(items) {
  if (!state.fbStudioBookId || !Array.isArray(items) || items.length === 0) return;
  const wasEmpty = state.fbStudioPages.length === 0;
  const stamp = Date.now();

  items.forEach((entry, i) => {
    const url = typeof entry === 'string' ? entry : entry.url;
    const name = typeof entry === 'string' ? `Page ${i + 1}` : (entry.name || `Page ${i + 1}`);
    if (!url) return;

    let role = 'inside';
    if (wasEmpty) {
      if (i === 0) role = 'front';
      else if (items.length >= 2 && i === items.length - 1) role = 'back';
    } else {
      const hasFront = state.fbStudioPages.some(p => p.role === 'front');
      const hasBack = state.fbStudioPages.some(p => p.role === 'back');
      if (!hasFront) role = 'front';
      else if (!hasBack && i === items.length - 1) role = 'back';
    }

    state.fbStudioPages.push({
      id: `pg-${stamp}-${i}-${Math.random().toString(36).slice(2, 6)}`,
      url,
      sourceLabel: formatMediaDisplayName(name),
      role,
    });
  });

  const autoExcluded = autoBalanceFlipbookParity();
  state.fbStudioDirty = true;
  renderFlipbookStoryboard();
  if (autoExcluded > 0) {
    showToast(
      `Added ${items.length} page${items.length === 1 ? '' : 's'} — last unpaired page was auto-excluded to keep 2-page spreads uniform. Add 1 more page to pair it.`,
      'info'
    );
  } else {
    showToast(`Added ${items.length} page${items.length === 1 ? '' : 's'} to Flipbook storyboard.`, 'success');
  }
}

function addFlipbookImagePage(url, name) {
  addFlipbookImagePages([{ url, name }]);
}

function renderFlipbookStoryboard() {
  if (!fbStoryboardGrid) return;
  updateFlipbookParityUI();

  if (state.fbStudioPages.length === 0) {
    fbStoryboardGrid.innerHTML = `
      <div class="fb-storyboard-empty">
        No custom pages configured yet. Drop a book sample PDF above or add images from your Media Library.
      </div>
    `;
    return;
  }

  // Display ordered active pages first, then any excluded pages at the end
  const ordered = getOrderedFlipbookPages();
  const excluded = state.fbStudioPages.filter(p => p.role === 'excluded');
  const displayList = [...ordered, ...excluded];

  const showCover = isFlipbookShowCoverEnabled();
  const activePages = state.fbStudioPages.filter(p => p.role !== 'excluded');
  const insideActiveCount = activePages.filter(p => p.role === 'inside').length;
  const excludedCount = state.fbStudioPages.filter(p => p.role === 'excluded').length;
  const wouldBreakParityOnInclude = showCover
    ? (insideActiveCount + 1) % 2 !== 0
    : (activePages.length + 1) % 2 !== 0;
  const insideList = ordered.filter(p => p.role === 'inside');
  fbStoryboardGrid.innerHTML = '';

  displayList.forEach(page => {
    const insideIdx = insideList.indexOf(page);
    const activeIdx = ordered.indexOf(page);
    const roleLabel = page.role === 'excluded'
      ? 'Excluded'
      : !showCover
        ? `Page ${activeIdx + 1}`
        : page.role === 'front'
          ? 'Front Cover'
          : page.role === 'back'
            ? 'Back Cover'
            : `Inside p.${insideIdx + 1}`;

    const isIncludeLocked = page.role === 'excluded' && wouldBreakParityOnInclude && excludedCount === 1;
    const includeTooltip = isIncludeLocked
      ? 'Unpaired odd page: including this page alone will make the last spread uneven. Add 1 more page to pair it, or set it as Front/Back Cover.'
      : '';

    const toggleExcludeBtnHtml = isIncludeLocked
      ? `<span class="fb-tooltip-wrap" data-tooltip="${escapeHtml(includeTooltip)}">
           <button type="button" class="fb-mini-btn is-odd-locked" data-act="toggle-exclude" disabled aria-disabled="true">Include</button>
         </span>`
      : `<button type="button" class="fb-mini-btn" data-act="toggle-exclude">${page.role === 'excluded' ? 'Include' : 'Exclude'}</button>`;

    const card = document.createElement('div');
    card.className = `fb-page-card role-${page.role}`;
    card.innerHTML = `
      <div class="fb-page-card-top">
        <span class="fb-role-badge role-${page.role}">${roleLabel}</span>
        <span class="fb-source-num">${escapeHtml(page.sourceLabel || '')}</span>
      </div>
      <div class="fb-page-thumb-wrap">
        <img src="${escapeHtml(page.url)}" alt="${escapeHtml(roleLabel)}" loading="lazy">
      </div>
      <div class="fb-page-move-row">
        <button type="button" class="fb-mini-btn" data-act="left" ${page.role !== 'inside' || insideIdx <= 0 ? 'disabled' : ''} title="Move earlier">◀</button>
        <button type="button" class="fb-mini-btn" data-act="right" ${page.role !== 'inside' || insideIdx >= insideList.length - 1 ? 'disabled' : ''} title="Move later">▶</button>
      </div>
      <div class="fb-page-card-actions">
        <button type="button" class="fb-mini-btn" data-act="front" ${page.role === 'front' ? 'disabled' : ''}>Front Cover</button>
        <button type="button" class="fb-mini-btn" data-act="back" ${page.role === 'back' ? 'disabled' : ''}>Back Cover</button>
        ${toggleExcludeBtnHtml}
        <button type="button" class="fb-mini-btn is-danger" data-act="remove">Remove</button>
      </div>
    `;

    card.querySelector('[data-act="left"]').addEventListener('click', () => moveFlipbookInsidePage(page.id, -1));
    card.querySelector('[data-act="right"]').addEventListener('click', () => moveFlipbookInsidePage(page.id, 1));
    card.querySelector('[data-act="front"]').addEventListener('click', () => setFlipbookPageRole(page.id, 'front'));
    card.querySelector('[data-act="back"]').addEventListener('click', () => setFlipbookPageRole(page.id, 'back'));
    const toggleBtn = card.querySelector('[data-act="toggle-exclude"]');
    if (toggleBtn && !isIncludeLocked) {
      toggleBtn.addEventListener('click', () => {
        setFlipbookPageRole(page.id, page.role === 'excluded' ? 'inside' : 'excluded');
      });
    }
    card.querySelector('[data-act="remove"]').addEventListener('click', () => removeFlipbookPage(page.id));

    fbStoryboardGrid.appendChild(card);
  });
}

async function runWithBackgroundSafeTask(taskFn) {
  const nativeRaf = window.requestAnimationFrame.bind(window);
  let worker = null;
  let workerUrl = null;
  let rafIdCounter = 1;
  const pendingCallbacks = new Map();

  try {
    const workerCode = 'self.onmessage = function(e) { setTimeout(function() { self.postMessage(e.data); }, 4); };';
    workerUrl = URL.createObjectURL(new Blob([workerCode], { type: 'application/javascript' }));
    worker = new Worker(workerUrl);
    worker.onmessage = (e) => {
      const id = e.data;
      const cb = pendingCallbacks.get(id);
      if (cb) {
        pendingCallbacks.delete(id);
        cb(performance.now());
      }
    };
    window.requestAnimationFrame = (cb) => {
      if (!document.hidden) return nativeRaf(cb);
      const id = rafIdCounter++;
      pendingCallbacks.set(id, cb);
      worker.postMessage(id);
      return id;
    };
  } catch (_) {
    // Fallback gracefully if Worker/Blob is restricted
  }

  const execute = async () => {
    try {
      return await taskFn();
    } finally {
      window.requestAnimationFrame = nativeRaf;
      pendingCallbacks.clear();
      if (worker) worker.terminate();
      if (workerUrl) URL.revokeObjectURL(workerUrl);
    }
  };

  if (navigator.locks && typeof navigator.locks.request === 'function') {
    return navigator.locks.request('edubuds-pdf-upload', execute);
  }
  return execute();
}

async function handleFlipbookPdfUpload(file) {
  if (!file || !state.fbStudioBookId) return;
  if (file.type !== 'application/pdf' && !/\.pdf$/i.test(file.name)) {
    showToast('Please select a valid PDF file.', 'error');
    return;
  }
  if (typeof window.pdfjsLib === 'undefined') {
    showToast('PDF engine is still loading. Please try again in a moment.', 'error');
    return;
  }

  window.pdfjsLib.GlobalWorkerOptions.workerSrc =
    'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

  const originalTitle = document.title;
  if (fbPdfProgress) fbPdfProgress.classList.remove('hidden');
  if (fbProgressLabel) fbProgressLabel.textContent = 'Reading PDF document...';
  if (fbProgressPct) fbProgressPct.textContent = '0%';
  if (fbProgressFill) fbProgressFill.style.width = '0%';

  try {
    await runWithBackgroundSafeTask(async () => {
      const arrayBuffer = await file.arrayBuffer();
      const pdf = await window.pdfjsLib.getDocument({ data: arrayBuffer }).promise;
      const total = pdf.numPages;

      if (total === 0) {
        throw new Error('The uploaded PDF has 0 pages.');
      }

      const uploadedPages = new Array(total);
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      const safeBookSlug = state.fbStudioBookId.replace(/[^a-z0-9-_]/gi, '-');

      let uploadedCount = 0;
      let renderedCount = 0;
      const MAX_CONCURRENT_UPLOADS = 4;
      const activeUploads = new Set();

      const updateProgressUI = () => {
        // Weight: 40% rendering + 60% uploading so progress moves smoothly
        const pct = Math.min(99, Math.round(((renderedCount * 0.4 + uploadedCount * 0.6) / total) * 100));
        if (fbProgressLabel) {
          fbProgressLabel.textContent = renderedCount < total
            ? `Rendering ${renderedCount}/${total} · Uploaded ${uploadedCount}/${total}...`
            : `Uploading ${uploadedCount}/${total} pages to cloud...`;
        }
        if (fbProgressPct) fbProgressPct.textContent = `${pct}%`;
        if (fbProgressFill) fbProgressFill.style.width = `${pct}%`;
        document.title = `[${uploadedCount}/${total}] Uploading PDF... — EduBuds CMS`;
      };

      const enqueueUpload = (pageNum, filename, base64Data, contentType) => {
        const job = (async () => {
          const uploadRes = await apiRequest('/api/cms/media', {
            method: 'POST',
            body: JSON.stringify({ filename, fileData: base64Data, contentType }),
          });

          const uploadedUrl = uploadRes?.media?.url || uploadRes?.url;
          if (!uploadedUrl) {
            throw new Error(`Upload succeeded for page ${pageNum}, but no asset URL was returned.`);
          }

          let role = 'inside';
          if (pageNum === 1) role = 'front';
          else if (total >= 2 && pageNum === total) role = 'back';

          uploadedPages[pageNum - 1] = {
            id: `pg-${Date.now()}-${pageNum}`,
            url: uploadedUrl,
            sourceLabel: `PDF p.${pageNum}`,
            role,
          };

          uploadedCount++;
          updateProgressUI();
        })().finally(() => {
          activeUploads.delete(job);
        });

        activeUploads.add(job);
        return job;
      };

      for (let p = 1; p <= total; p++) {
        // Throttle render-ahead if 4 uploads are already in flight
        while (activeUploads.size >= MAX_CONCURRENT_UPLOADS) {
          await Promise.race(activeUploads);
        }

        const page = await pdf.getPage(p);
        const baseViewport = page.getViewport({ scale: 1 });
        const targetWidth = 1100;
        const scale = Math.min(2.2, Math.max(1.0, targetWidth / baseViewport.width));
        const viewport = page.getViewport({ scale });

        canvas.width = Math.round(viewport.width);
        canvas.height = Math.round(viewport.height);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        await page.render({ canvasContext: ctx, viewport }).promise;

        let dataUrl = canvas.toDataURL('image/webp', 0.86);
        let ext = 'webp';
        let contentType = 'image/webp';
        if (!dataUrl.startsWith('data:image/webp')) {
          dataUrl = canvas.toDataURL('image/jpeg', 0.86);
          ext = 'jpg';
          contentType = 'image/jpeg';
        }

        const base64Data = dataUrl.split(',')[1];
        const filename = `flipbook-${safeBookSlug}-p${String(p).padStart(2, '0')}-${Date.now()}.${ext}`;

        renderedCount++;
        updateProgressUI();
        enqueueUpload(p, filename, base64Data, contentType);
      }

      await Promise.all(Array.from(activeUploads));

      if (fbProgressLabel) fbProgressLabel.textContent = `All ${total} pages ready!`;
      if (fbProgressPct) fbProgressPct.textContent = '100%';
      if (fbProgressFill) fbProgressFill.style.width = '100%';

      const hadExisting = state.fbStudioPages.length > 0;
      const importMode = hadExisting
        ? (document.getElementById('fb-pdf-mode-select')?.value || 'append')
        : 'replace';
      const prevPagesSnapshot = state.fbStudioPages.map(pg => ({ ...pg }));

      if (importMode === 'append' && hadExisting) {
        const hasFront = state.fbStudioPages.some(pg => pg.role === 'front');
        const hasBack = state.fbStudioPages.some(pg => pg.role === 'back');
        const appendedPages = uploadedPages.map((pg, idx) => {
          let role = 'inside';
          if (!hasFront && idx === 0) role = 'front';
          else if (!hasBack && idx === uploadedPages.length - 1 && (hasFront || uploadedPages.length > 1)) role = 'back';
          return { ...pg, role };
        });
        state.fbStudioPages = [...state.fbStudioPages, ...appendedPages];
      } else {
        state.fbStudioPages = uploadedPages;
      }

      const autoExcluded = autoBalanceFlipbookParity();
      state.fbStudioDirty = true;
      renderFlipbookStoryboard();
      if (autoExcluded > 0) {
        showToast(
          `${importMode === 'append' ? 'Appended' : 'Imported'} ${total} pages — last unpaired page was auto-excluded to keep 2-page spreads uniform.`,
          'info'
        );
      } else {
        showToast(
          `${importMode === 'append' ? 'Appended' : 'Imported'} ${total} pages from PDF! Review order and click "Save & Publish Pages".`,
          'success'
        );
      }

      if (hadExisting) {
        const bookIdSnapshot = state.fbStudioBookId;
        showUndoBar({
          type: 'flipbook-pdf-import',
          title: `${total} PDF pages`,
          message: importMode === 'append'
            ? `Appended ${total} PDF page${total === 1 ? '' : 's'} to storyboard`
            : `Replaced storyboard with ${total} PDF page${total === 1 ? '' : 's'}`,
          restoreFn: () => {
            if (state.fbStudioBookId === bookIdSnapshot) {
              state.fbStudioPages = prevPagesSnapshot;
              state.fbStudioDirty = true;
              renderFlipbookStoryboard();
              showToast('Restored previous Flipbook storyboard.', 'success');
            }
          },
        });
      }
      loadMedia().catch(() => {});
    });
  } catch (err) {
    console.error('[Flipbook Studio] PDF error:', err);
    showToast(err.message || 'Failed to process PDF.', 'error');
  } finally {
    document.title = originalTitle;
    setTimeout(() => {
      if (fbPdfProgress) fbPdfProgress.classList.add('hidden');
    }, 1200);
    if (fbPdfInput) fbPdfInput.value = '';
  }
}

async function saveFlipbookPages(urlsToSave) {
  if (!state.fbStudioBookId) return;
  const urls = Array.isArray(urlsToSave) ? urlsToSave : getOrderedFlipbookUrls();

  const btnText = fbSaveBtn ? fbSaveBtn.querySelector('.btn-text') : null;
  const btnSpinner = fbSaveBtn ? fbSaveBtn.querySelector('.btn-spinner') : null;
  if (btnText) btnText.classList.add('hidden');
  if (btnSpinner) btnSpinner.classList.remove('hidden');
  if (fbSaveBtn) fbSaveBtn.disabled = true;

  try {
    const res = await apiRequest('/api/cms/books', {
      method: 'PUT',
      body: JSON.stringify({
        id: state.fbStudioBookId,
        samplePages: urls,
      }),
    });

    const bookIdx = state.books.findIndex(b => b.id === state.fbStudioBookId);
    if (bookIdx >= 0) {
      state.books[bookIdx].samplePages = res.book?.samplePages || urls;
    }

    state.fbStudioDirty = false;
    renderFlipbookStudioList();
    renderBooksGrid();
    updateFlipbookParityUI();
    showToast(
      urls.length > 0
        ? `Published ${urls.length} flipbook pages live!`
        : 'Book reverted to Auto Editorial preview.',
      'success'
    );
  } catch (err) {
    showToast(err.message || 'Failed to save flipbook pages.', 'error');
  } finally {
    if (btnText) btnText.classList.remove('hidden');
    if (btnSpinner) btnSpinner.classList.add('hidden');
    if (fbSaveBtn) fbSaveBtn.disabled = false;
  }
}

function openAdminFlipbookPreview() {
  const stage = document.getElementById('admin-fb-stage');
  const titleEl = document.getElementById('admin-fb-title');
  const statusEl = document.getElementById('admin-fb-status');
  const book = state.books.find(b => b.id === state.fbStudioBookId);
  if (!stage || !book) return;

  const urls = getOrderedFlipbookUrls();
  if (urls.length === 0) {
    showToast('No custom pages yet — upload a PDF or add pages to preview here.', 'info');
    return;
  }
  if (typeof St === 'undefined' || typeof St.PageFlip !== 'function') {
    showToast('Flipbook library unavailable.', 'error');
    return;
  }

  if (titleEl) titleEl.textContent = `${book.title || 'Book'} — Flipbook Preview`;

  if (adminPageFlip) {
    try { adminPageFlip.destroy(); } catch (_) {}
    adminPageFlip = null;
  }
  stage.innerHTML = '';

  openModal('admin-flipbook-modal');

  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      const probe = new Image();
      const startMount = (ratio) => {
        const mount = document.createElement('div');
        mount.className = 'flipbook-mount';
        stage.appendChild(mount);

        const showCover = isFlipbookShowCoverEnabled();
        const pageEls = urls.map((url, idx) => {
          const el = document.createElement('div');
          el.className = 'fb-page fb-page--image';
          if (showCover && (idx === 0 || (urls.length > 1 && idx === urls.length - 1))) {
            el.setAttribute('data-density', 'hard');
          }
          el.innerHTML = `<div class="fb-img-frame" style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;background:#fff;"><img src="${escapeHtml(url)}" style="width:100%;height:100%;object-fit:cover;display:block;"></div>`;
          return el;
        });

        const baseH = 510;
        const minH = 300;
        const maxH = 580;

        adminPageFlip = new St.PageFlip(mount, {
          width: Math.round(baseH * ratio),
          height: baseH,
          size: 'stretch',
          minWidth: Math.round(minH * ratio),
          maxWidth: Math.round(maxH * ratio),
          minHeight: minH,
          maxHeight: maxH,
          usePortrait: true,
          autoSize: true,
          showCover,
          drawShadow: true,
          maxShadowOpacity: 0.45,
          flippingTime: 650,
        });

        const updateAdminStatus = () => {
          if (!adminPageFlip) return;
          const idx = adminPageFlip.getCurrentPageIndex();
          const total = adminPageFlip.getPageCount();
          const isLandscape = adminPageFlip.getOrientation() === 'landscape';
          stage.classList.toggle('fb-at-cover', showCover && isLandscape && idx === 0);
          stage.classList.toggle('fb-at-back', showCover && isLandscape && total > 1 && idx >= total - 1);
          if (!statusEl) return;
          if (showCover && idx === 0) {
            statusEl.textContent = `Front Cover · 1 of ${total}`;
          } else if (showCover && idx >= total - 1) {
            statusEl.textContent = `Back Cover · ${total} of ${total}`;
          } else if (isLandscape && idx + 1 < total) {
            statusEl.textContent = `Pages ${idx + 1}–${idx + 2} of ${total}`;
          } else {
            statusEl.textContent = `Page ${idx + 1} of ${total}`;
          }
        };

        adminPageFlip.on('init', updateAdminStatus);
        adminPageFlip.on('flip', updateAdminStatus);
        adminPageFlip.on('changeOrientation', updateAdminStatus);
        adminPageFlip.loadFromHTML(pageEls);
        updateAdminStatus();
      };

      let done = false;
      const timer = setTimeout(() => { if (!done) { done = true; startMount(380 / 510); } }, 1000);
      probe.onload = () => {
        if (done) return;
        done = true;
        clearTimeout(timer);
        const r = (probe.naturalWidth > 0 && probe.naturalHeight > 0)
          ? Math.min(1.15, Math.max(0.55, probe.naturalWidth / probe.naturalHeight))
          : (380 / 510);
        startMount(r);
      };
      probe.onerror = () => {
        if (done) return;
        done = true;
        clearTimeout(timer);
        startMount(380 / 510);
      };
      probe.src = urls[0];
    });
  });
}

function initFlipbookStudio() {
  if (fbStudioSearchInput) fbStudioSearchInput.addEventListener('input', renderFlipbookStudioList);
  if (fbStudioSeriesFilter) fbStudioSeriesFilter.addEventListener('change', renderFlipbookStudioList);

  if (fbPdfDropzone && fbPdfInput) {
    fbPdfDropzone.addEventListener('click', () => fbPdfInput.click());
    fbPdfDropzone.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        fbPdfInput.click();
      }
    });
    fbPdfDropzone.addEventListener('dragover', (e) => {
      e.preventDefault();
      fbPdfDropzone.classList.add('is-dragover');
    });
    fbPdfDropzone.addEventListener('dragleave', () => fbPdfDropzone.classList.remove('is-dragover'));
    fbPdfDropzone.addEventListener('drop', (e) => {
      e.preventDefault();
      fbPdfDropzone.classList.remove('is-dragover');
      const file = e.dataTransfer?.files?.[0];
      if (file) handleFlipbookPdfUpload(file);
    });
    fbPdfInput.addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (file) handleFlipbookPdfUpload(file);
    });
  }

  if (fbAddMediaBtn) {
    fbAddMediaBtn.addEventListener('click', () => {
      if (!state.fbStudioBookId) return;
      if (state.media.length === 0) {
        loadMedia().then(() => openMediaPicker('flipbook-page'));
      } else {
        openMediaPicker('flipbook-page');
      }
    });
  }

  if (fbClearPagesBtn) {
    fbClearPagesBtn.addEventListener('click', () => {
      state.fbStudioPages = [];
      state.fbStudioDirty = true;
      renderFlipbookStoryboard();
    });
  }

  if (fbResetBtn) {
    fbResetBtn.addEventListener('click', async () => {
      const book = state.books.find(b => b.id === state.fbStudioBookId);
      const prevPages = book && Array.isArray(book.samplePages) ? [...book.samplePages] : [];
      state.fbStudioPages = [];
      renderFlipbookStoryboard();
      await saveFlipbookPages([]);
      if (book && prevPages.length > 0) {
        showUndoBar({
          type: 'flipbook-reset',
          title: book.title || 'Flipbook',
          message: `Reset "${book.title || 'Book'}" flipbook to Auto Editorial`,
          restoreFn: async () => {
            await saveFlipbookPages(prevPages);
            if (state.fbStudioBookId === book.id) {
              selectFlipbookBook(book.id);
            }
            showToast(`Restored ${prevPages.length} flipbook pages for "${book.title}".`, 'success');
          },
        });
      }
    });
  }

  if (fbSaveBtn) {
    fbSaveBtn.addEventListener('click', () => saveFlipbookPages());
  }

  if (fbCopyUrlBtn) {
    fbCopyUrlBtn.addEventListener('click', async () => {
      if (!state.fbStudioBookId) return;
      const shareUrl = `${window.location.origin}/books?preview=${encodeURIComponent(state.fbStudioBookId)}`;
      try {
        await navigator.clipboard.writeText(shareUrl);
        showToast('Sample link copied! Ready to paste on WhatsApp.', 'success');
      } catch (_) {
        showToast(`Sample URL: ${shareUrl}`, 'info');
      }
    });
  }

  if (fbTestBtn) {
    fbTestBtn.addEventListener('click', openAdminFlipbookPreview);
  }

  const fbCoverToggle = document.getElementById('fb-global-show-cover');
  if (fbCoverToggle) {
    fbCoverToggle.checked = isFlipbookShowCoverEnabled();
    fbCoverToggle.addEventListener('change', async () => {
      const nextVal = fbCoverToggle.checked;
      fbCoverToggle.disabled = true;
      try {
        const res = await apiRequest('/api/cms/settings', {
          method: 'PUT',
          body: JSON.stringify({ flipbook_show_cover: String(nextVal) }),
        });
        state.settings = res.settings || { ...(state.settings || {}), flipbook_show_cover: String(nextVal) };
        autoBalanceFlipbookParity();
        updateFlipbookParityUI();
        if (state.fbStudioBookId) renderFlipbookStoryboard();
        showToast(
          nextVal
            ? 'Front & back cover enabled for all books.'
            : 'Spread-only mode enabled for all books (no cover).',
          'success'
        );
      } catch (err) {
        fbCoverToggle.checked = !nextVal;
        showToast(err.message || 'Failed to save flipbook cover setting.', 'error');
      } finally {
        fbCoverToggle.disabled = false;
      }
    });
  }

  const adminFbPrev = document.getElementById('admin-fb-prev');
  const adminFbNext = document.getElementById('admin-fb-next');
  if (adminFbPrev) adminFbPrev.addEventListener('click', () => adminPageFlip && adminPageFlip.flipPrev('top'));
  if (adminFbNext) adminFbNext.addEventListener('click', () => adminPageFlip && adminPageFlip.flipNext('top'));
}

/* ── Media Library Pass 2 Listeners (Bulk, Lightbox, Direct Drop) ── */
function getBulkFlipbookOrderedItems() {
  const urls = Array.from(state.selectedMediaUrls);
  const items = urls.map(u => state.media.find(m => m.url === u) || { url: u, name: u.split('/').pop() || 'Page' });
  const orderMode = document.getElementById('bulk-fb-order-select')?.value || 'natural';
  if (orderMode === 'natural') {
    return [...items].sort((a, b) =>
      formatMediaDisplayName(a.name).localeCompare(formatMediaDisplayName(b.name), undefined, { numeric: true, sensitivity: 'base' })
    );
  }
  return items;
}

function getBulkFlipbookFinalUrls() {
  const orderedNew = getBulkFlipbookOrderedItems().map(it => it.url);
  const bookId = document.getElementById('bulk-fb-book-select')?.value;
  const mode = document.getElementById('bulk-fb-mode-select')?.value || 'replace';
  const book = state.books.find(b => b.id === bookId);
  if (mode === 'append' && book && Array.isArray(book.samplePages) && book.samplePages.length > 0) {
    return [...book.samplePages, ...orderedNew];
  }
  return orderedNew;
}

function renderBulkFlipbookPreview() {
  const strip = document.getElementById('bulk-fb-preview-strip');
  const note = document.getElementById('bulk-fb-parity-note');
  const urls = getBulkFlipbookFinalUrls();
  if (!strip) return;

  strip.innerHTML = urls.map((url, idx) => {
    const isFirst = idx === 0;
    const isLast = urls.length > 1 && idx === urls.length - 1;
    const roleClass = isFirst ? 'role-front' : isLast ? 'role-back' : 'role-inside';
    const roleLabel = isFirst ? 'Front Cover' : isLast ? 'Back Cover' : `Inside ${idx}`;
    return `
      <div class="bulk-fb-mini-card ${roleClass}">
        <img src="${escapeHtml(url)}" alt="${roleLabel}" loading="lazy">
        <span class="bulk-fb-mini-role">${roleLabel}</span>
      </div>
    `;
  }).join('');

  if (note) {
    note.classList.remove('is-ready', 'is-odd');
    const insideCount = Math.max(0, urls.length - (urls.length >= 2 ? 2 : urls.length));
    if (urls.length >= 2 && insideCount % 2 === 0) {
      note.classList.add('is-ready');
      note.textContent = `Cover + ${insideCount / 2} Spread${insideCount / 2 === 1 ? '' : 's'} + Back Cover ✓`;
    } else {
      note.classList.add('is-odd');
      note.textContent = `${urls.length} total page${urls.length === 1 ? '' : 's'} (odd inside count)`;
    }
  }
}

function openBulkFlipbookModal() {
  const urls = Array.from(state.selectedMediaUrls);
  if (urls.length === 0) return;

  const bookSelect = document.getElementById('bulk-fb-book-select');
  const subEl = document.getElementById('bulk-fb-subtitle');
  if (subEl) {
    subEl.textContent = `Assigning ${urls.length} selected asset${urls.length === 1 ? '' : 's'} — Front Cover, Inside Spreads, and Back Cover.`;
  }

  if (bookSelect) {
    bookSelect.innerHTML = '';
    state.series.forEach(s => {
      const sBooks = state.books.filter(b => (b.seriesId || b.series_id) === s.id);
      if (sBooks.length === 0) return;
      const grp = document.createElement('optgroup');
      grp.label = s.label;
      sBooks.forEach(b => {
        const opt = document.createElement('option');
        opt.value = b.id;
        const existingCount = Array.isArray(b.samplePages) ? b.samplePages.length : 0;
        opt.textContent = `${b.title}${b.subtitle ? ' — ' + b.subtitle : ''}${existingCount > 0 ? ` (${existingCount} pp)` : ''}`;
        grp.appendChild(opt);
      });
      bookSelect.appendChild(grp);
    });
    if (state.fbStudioBookId) {
      bookSelect.value = state.fbStudioBookId;
    }
  }

  renderBulkFlipbookPreview();
  openModal('bulk-flipbook-modal');
}

async function saveBulkFlipbookAssignment() {
  const bookId = document.getElementById('bulk-fb-book-select')?.value;
  const saveBtn = document.getElementById('bulk-fb-save-btn');
  const book = state.books.find(b => b.id === bookId);
  if (!book) {
    showToast('Please select a target book.', 'error');
    return;
  }

  const finalUrls = getBulkFlipbookFinalUrls();
  const prevPages = Array.isArray(book.samplePages) ? [...book.samplePages] : [];

  const btnText = saveBtn?.querySelector('.btn-text');
  const btnSpinner = saveBtn?.querySelector('.btn-spinner');
  if (btnText) btnText.classList.add('hidden');
  if (btnSpinner) btnSpinner.classList.remove('hidden');
  if (saveBtn) saveBtn.disabled = true;

  try {
    const res = await apiRequest('/api/cms/books', {
      method: 'PUT',
      body: JSON.stringify({ id: book.id, samplePages: finalUrls }),
    });
    book.samplePages = res.book?.samplePages ?? finalUrls;

    closeModal('bulk-flipbook-modal');
    state.selectedMediaUrls.clear();
    updateMediaCounts();
    renderMediaGallery();
    renderBooksGrid();
    if (typeof renderFlipbookStudioList === 'function') {
      renderFlipbookStudioList();
      if (state.fbStudioBookId === book.id) selectFlipbookBook(book.id);
    }

    const label = book.subtitle ? `${book.title} (${book.subtitle})` : book.title;
    showUndoBar({
      type: 'flipbook-bulk-assign',
      title: label,
      message: `Assigned ${finalUrls.length} flipbook pages to "${label}"`,
      restoreFn: async () => {
        const r = await apiRequest('/api/cms/books', {
          method: 'PUT',
          body: JSON.stringify({ id: book.id, samplePages: prevPages }),
        });
        book.samplePages = r.book?.samplePages ?? prevPages;
        updateMediaCounts();
        renderMediaGallery();
        renderBooksGrid();
        if (typeof renderFlipbookStudioList === 'function') {
          renderFlipbookStudioList();
          if (state.fbStudioBookId === book.id) selectFlipbookBook(book.id);
        }
        showToast(`Restored previous flipbook state for "${label}".`, 'success');
      },
    });
  } catch (err) {
    showToast(err.message || 'Failed to assign flipbook pages.', 'error');
  } finally {
    if (btnText) btnText.classList.remove('hidden');
    if (btnSpinner) btnSpinner.classList.add('hidden');
    if (saveBtn) saveBtn.disabled = false;
  }
}

function initMediaPass2() {
  const selectAllBtn = document.getElementById('media-select-all-btn');
  const selectUnusedBtn = document.getElementById('media-select-unused-btn');
  const selectUsedBtn = document.getElementById('media-select-used-btn');
  const clearSelectBtn = document.getElementById('media-clear-select-btn');
  const bulkFlipbookBtn = document.getElementById('media-bulk-flipbook-btn');
  const bulkUnuseBtn = document.getElementById('media-bulk-unuse-btn');
  const bulkDeleteBtn = document.getElementById('media-bulk-delete-btn');

  if (selectAllBtn) {
    selectAllBtn.addEventListener('click', () => {
      (state.mediaRenderedList || []).forEach(item => {
        if (item.isBlob) state.selectedMediaUrls.add(item.url);
      });
      renderMediaGallery();
    });
  }

  if (bulkFlipbookBtn) {
    bulkFlipbookBtn.addEventListener('click', openBulkFlipbookModal);
  }

  const bulkFbBook = document.getElementById('bulk-fb-book-select');
  const bulkFbOrder = document.getElementById('bulk-fb-order-select');
  const bulkFbMode = document.getElementById('bulk-fb-mode-select');
  const bulkFbSave = document.getElementById('bulk-fb-save-btn');
  const bulkFbStudio = document.getElementById('bulk-fb-studio-btn');

  if (bulkFbBook) bulkFbBook.addEventListener('change', renderBulkFlipbookPreview);
  if (bulkFbOrder) bulkFbOrder.addEventListener('change', renderBulkFlipbookPreview);
  if (bulkFbMode) bulkFbMode.addEventListener('change', renderBulkFlipbookPreview);
  if (bulkFbSave) bulkFbSave.addEventListener('click', saveBulkFlipbookAssignment);
  if (bulkFbStudio) {
    bulkFbStudio.addEventListener('click', () => {
      const bookId = bulkFbBook?.value;
      const items = getBulkFlipbookOrderedItems();
      const mode = bulkFbMode?.value || 'replace';
      if (!bookId) return;
      closeModal('bulk-flipbook-modal');
      switchTab('tab-flipbook');
      selectFlipbookBook(bookId);
      if (mode === 'replace') {
        state.fbStudioPages = [];
      }
      addFlipbookImagePages(items);
      state.selectedMediaUrls.clear();
      renderMediaGallery();
    });
  }

  // Multi-select picker modal controls
  const pickerSelectAll = document.getElementById('picker-select-all-btn');
  const pickerClear = document.getElementById('picker-clear-btn');
  const pickerConfirm = document.getElementById('picker-confirm-multi-btn');
  if (pickerSelectAll) {
    pickerSelectAll.addEventListener('click', () => {
      const query = (pickerSearchInput ? pickerSearchInput.value : '').toLowerCase().trim();
      const matching = state.media
        .filter(m => {
          if (!query) return true;
          const clean = formatMediaDisplayName(m.name).toLowerCase();
          return m.name.toLowerCase().includes(query) || clean.includes(query);
        })
        .sort((a, b) => formatMediaDisplayName(a.name).localeCompare(formatMediaDisplayName(b.name), undefined, { numeric: true, sensitivity: 'base' }));
      state.pickerSelectedUrls = matching.map(m => m.url);
      updatePickerMultiFooter();
      renderPickerGallery();
    });
  }
  if (pickerClear) {
    pickerClear.addEventListener('click', () => {
      state.pickerSelectedUrls = [];
      updatePickerMultiFooter();
      renderPickerGallery();
    });
  }
  if (pickerConfirm) {
    pickerConfirm.addEventListener('click', () => {
      const items = state.pickerSelectedUrls.map(u => state.media.find(m => m.url === u) || { url: u, name: 'Page' });
      state.pickerSelectedUrls = [];
      state.mediaPickerMode = 'book-cover';
      closeModal('media-picker-modal');
      addFlipbookImagePages(items);
    });
  }

  if (selectUnusedBtn) {
    selectUnusedBtn.addEventListener('click', () => {
      (state.mediaRenderedList || []).forEach(item => {
        if (item.isBlob && !getMediaUsage(item.url).isUsed) {
          state.selectedMediaUrls.add(item.url);
        }
      });
      renderMediaGallery();
    });
  }

  if (selectUsedBtn) {
    selectUsedBtn.addEventListener('click', () => {
      (state.mediaRenderedList || []).forEach(item => {
        if (item.isBlob && getMediaUsage(item.url).isUsed) {
          state.selectedMediaUrls.add(item.url);
        }
      });
      renderMediaGallery();
    });
  }

  if (clearSelectBtn) {
    clearSelectBtn.addEventListener('click', () => {
      state.selectedMediaUrls.clear();
      renderMediaGallery();
    });
  }

  if (bulkUnuseBtn) {
    bulkUnuseBtn.addEventListener('click', async () => {
      const urls = Array.from(state.selectedMediaUrls);
      if (urls.length === 0) return;
      bulkUnuseBtn.disabled = true;
      try {
        await unlinkMediaFromBooks(urls);
        state.selectedMediaUrls.clear();
        renderMediaGallery();
      } catch (err) {
        showToast(err.message || 'Failed to unlink media from books.', 'error');
      } finally {
        bulkUnuseBtn.disabled = false;
      }
    });
  }

  if (bulkDeleteBtn) {
    bulkDeleteBtn.addEventListener('click', () => {
      const urls = Array.from(state.selectedMediaUrls);
      if (urls.length === 0) return;
      openDeleteModal('media-bulk', urls, `${urls.length} selected cloud assets`);
    });
  }

  // Lightbox controls
  const prevBtn = document.getElementById('lightbox-prev-btn');
  const nextBtn = document.getElementById('lightbox-next-btn');
  const copyBtn = document.getElementById('lightbox-copy-btn');
  const assignBtn = document.getElementById('lightbox-assign-btn');
  const unuseBtn = document.getElementById('lightbox-unuse-btn');
  const delBtn = document.getElementById('lightbox-delete-btn');

  if (prevBtn) prevBtn.addEventListener('click', () => openMediaLightbox(state.lightboxIndex - 1));
  if (nextBtn) nextBtn.addEventListener('click', () => openMediaLightbox(state.lightboxIndex + 1));
  if (copyBtn) {
    copyBtn.addEventListener('click', () => {
      const item = (state.mediaRenderedList || [])[state.lightboxIndex];
      if (item) copyToClipboard(item.url, 'Asset URL copied to clipboard!');
    });
  }
  if (assignBtn) {
    assignBtn.addEventListener('click', () => {
      const item = (state.mediaRenderedList || [])[state.lightboxIndex];
      if (!item) return;
      closeModal('media-lightbox-modal');
      openAssignMediaModal(item.url, item.name);
    });
  }
  if (unuseBtn) {
    unuseBtn.addEventListener('click', async () => {
      const item = (state.mediaRenderedList || [])[state.lightboxIndex];
      if (!item) return;
      unuseBtn.disabled = true;
      try {
        await unlinkMediaFromBooks([item.url]);
        openMediaLightbox(state.lightboxIndex);
      } catch (err) {
        showToast(err.message || 'Failed to unlink media.', 'error');
      } finally {
        unuseBtn.disabled = false;
      }
    });
  }
  if (delBtn) {
    delBtn.addEventListener('click', () => {
      const item = (state.mediaRenderedList || [])[state.lightboxIndex];
      if (!item) return;
      closeModal('media-lightbox-modal');
      openDeleteModal('media', item.url, formatMediaDisplayName(item.name));
    });
  }

  document.addEventListener('keydown', (e) => {
    const lb = document.getElementById('media-lightbox-modal');
    if (!lb || lb.classList.contains('hidden')) return;
    if (e.key === 'ArrowLeft') openMediaLightbox(state.lightboxIndex - 1);
    else if (e.key === 'ArrowRight') openMediaLightbox(state.lightboxIndex + 1);
    else if (e.key === 'Escape') closeModal('media-lightbox-modal');
  });

  // Direct drag-and-drop onto Media Library container
  const dropContainer = document.getElementById('media-drop-container');
  if (dropContainer) {
    dropContainer.addEventListener('dragover', (e) => {
      if (e.dataTransfer && Array.from(e.dataTransfer.types || []).includes('Files')) {
        e.preventDefault();
        dropContainer.classList.add('is-dragover');
      }
    });
    dropContainer.addEventListener('dragleave', () => {
      dropContainer.classList.remove('is-dragover');
    });
    dropContainer.addEventListener('drop', (e) => {
      dropContainer.classList.remove('is-dragover');
      const files = e.dataTransfer?.files;
      if (files && files.length > 0) {
        e.preventDefault();
        openUploadModal();
        handleFilesSelected(files);
      }
    });
  }
}

/* ── Bulk Entry Editor (All Book Fields) ────────────────────── */
let bulkSpecsDraft = new Map();
let bulkEntryView = 'specs';

function bookToDraft(b) {
  return {
    title: b.title || '',
    subtitle: b.subtitle || '',
    dimensions: b.dimensions || '',
    pageCount: String(b.pageCount ?? b.page_count ?? ''),
    price: String(b.price ?? ''),
    description: b.description || '',
    tags: Array.isArray(b.tags) ? b.tags.join(', ') : (b.tags || ''),
    whatsappMessage: b.whatsappMessage || b.whatsapp_message || '',
    isPublished: b.isPublished !== undefined ? Boolean(b.isPublished) : true,
  };
}

function isDraftRowDirty(book, draft) {
  if (!draft) return false;
  const orig = bookToDraft(book);
  return (
    draft.title.trim() !== orig.title.trim() ||
    draft.subtitle.trim() !== orig.subtitle.trim() ||
    draft.dimensions.trim() !== orig.dimensions.trim() ||
    draft.pageCount.trim() !== orig.pageCount.trim() ||
    draft.price.trim() !== orig.price.trim() ||
    draft.description.trim() !== orig.description.trim() ||
    draft.tags.trim() !== orig.tags.trim() ||
    draft.whatsappMessage.trim() !== orig.whatsappMessage.trim() ||
    Boolean(draft.isPublished) !== Boolean(orig.isPublished)
  );
}

function getBulkSpecsChangedUpdates() {
  const updates = [];
  state.books.forEach(b => {
    const draft = bulkSpecsDraft.get(b.id);
    if (!draft || !isDraftRowDirty(b, draft)) return;
    updates.push({
      id: b.id,
      title: draft.title.trim() || b.title,
      subtitle: draft.subtitle.trim(),
      dimensions: draft.dimensions.trim(),
      pageCount: draft.pageCount.trim(),
      price: draft.price.trim(),
      description: draft.description.trim(),
      tags: draft.tags.split(',').map(t => t.trim()).filter(Boolean),
      whatsappMessage: draft.whatsappMessage.trim(),
      isPublished: Boolean(draft.isPublished),
    });
  });
  return updates;
}

function updateBulkSpecsFooter() {
  const updates = getBulkSpecsChangedUpdates();
  const noteEl = document.getElementById('bulk-specs-dirty-note');
  const saveBtn = document.getElementById('save-bulk-specs-btn');
  if (noteEl) {
    noteEl.classList.toggle('has-changes', updates.length > 0);
    noteEl.textContent = updates.length > 0
      ? `${updates.length} book${updates.length === 1 ? '' : 's'} modified`
      : 'No unsaved changes';
  }
  if (saveBtn) {
    saveBtn.disabled = updates.length === 0;
    const btnText = saveBtn.querySelector('.btn-text');
    if (btnText) {
      btnText.textContent = updates.length > 0
        ? `Save All Changes (${updates.length})`
        : 'Save All Changes';
    }
  }
}

const BULK_VIEW_COLUMNS = {
  specs: [
    { key: 'dimensions', label: 'Dimensions', width: '190px', type: 'text', placeholder: 'e.g. 17 x 24 cm' },
    { key: 'pageCount', label: 'Pages', width: '130px', type: 'text', placeholder: 'e.g. 64' },
    { key: 'price', label: 'Price', width: '120px', type: 'text', placeholder: 'e.g. ₹250' },
  ],
  titles: [
    { key: 'title', label: 'Book Title', width: '240px', type: 'text', placeholder: 'Book title' },
    { key: 'subtitle', label: 'Subtitle / Edition', width: '240px', type: 'text', placeholder: 'Grade / Edition' },
  ],
  descriptions: [
    { key: 'description', label: 'Description / Synopsis', width: 'auto', type: 'textarea', placeholder: 'Book synopsis...' },
  ],
  tags: [
    { key: 'tags', label: 'Tags (comma-separated)', width: 'auto', type: 'text', placeholder: 'e.g. Curriculum, Grade 1' },
  ],
  whatsapp: [
    { key: 'whatsappMessage', label: 'Custom WhatsApp Order Message', width: 'auto', type: 'textarea', placeholder: 'Assalamu Alaikum!...' },
  ],
  status: [
    { key: 'isPublished', label: 'Publish Status', width: '180px', type: 'checkbox' },
  ],
  all: [
    { key: 'title', label: 'Title', width: '180px', type: 'text', placeholder: 'Title' },
    { key: 'subtitle', label: 'Subtitle', width: '160px', type: 'text', placeholder: 'Subtitle' },
    { key: 'dimensions', label: 'Dimensions', width: '140px', type: 'text', placeholder: '17 x 24 cm' },
    { key: 'pageCount', label: 'Pages', width: '100px', type: 'text', placeholder: '64' },
    { key: 'price', label: 'Price', width: '100px', type: 'text', placeholder: '₹250' },
    { key: 'description', label: 'Description', width: '260px', type: 'textarea', placeholder: 'Synopsis...' },
    { key: 'tags', label: 'Tags', width: '180px', type: 'text', placeholder: 'Tags' },
    { key: 'whatsappMessage', label: 'WhatsApp Message', width: '240px', type: 'textarea', placeholder: 'WhatsApp...' },
    { key: 'isPublished', label: 'Live', width: '90px', type: 'checkbox' },
  ],
};

function renderBulkSpecsTable() {
  const thead = document.getElementById('bulk-specs-thead');
  const tbody = document.getElementById('bulk-specs-tbody');
  const filterSelect = document.getElementById('bulk-specs-series-filter');
  if (!tbody) return;

  const cols = BULK_VIEW_COLUMNS[bulkEntryView] || BULK_VIEW_COLUMNS.specs;
  if (thead) {
    thead.innerHTML = `
      <tr>
        <th style="min-width:210px;">Book</th>
        ${cols.map(c => `<th style="${c.width !== 'auto' ? `width:${c.width};min-width:${c.width};` : ''}">${c.label}</th>`).join('')}
      </tr>
    `;
  }

  const seriesFilter = filterSelect ? filterSelect.value : 'all';
  const filtered = state.books.filter(b =>
    seriesFilter === 'all' || (b.seriesId || b.series_id) === seriesFilter
  );

  tbody.innerHTML = '';
  if (filtered.length === 0) {
    tbody.innerHTML = `<tr><td colspan="${cols.length + 1}" style="text-align:center;padding:28px;color:var(--text-muted);">No books in this series.</td></tr>`;
    updateBulkSpecsFooter();
    return;
  }

  filtered.forEach(book => {
    if (!bulkSpecsDraft.has(book.id)) {
      bulkSpecsDraft.set(book.id, bookToDraft(book));
    }
    const draft = bulkSpecsDraft.get(book.id);
    const seriesObj = state.series.find(s => s.id === (book.seriesId || book.series_id));
    const tr = document.createElement('tr');
    if (isDraftRowDirty(book, draft)) tr.classList.add('is-dirty');

    const cellsHtml = cols.map(c => {
      if (c.type === 'textarea') {
        return `<td><textarea class="bulk-spec-textarea" data-field="${c.key}" placeholder="${escapeHtml(c.placeholder || '')}">${escapeHtml(draft[c.key] || '')}</textarea></td>`;
      }
      if (c.type === 'checkbox') {
        return `<td>
          <label class="custom-switch" title="Published on live site">
            <input type="checkbox" data-field="${c.key}" ${draft[c.key] ? 'checked' : ''}>
            <span class="switch-slider"></span>
          </label>
        </td>`;
      }
      return `<td><input type="text" class="bulk-spec-input" data-field="${c.key}" value="${escapeHtml(draft[c.key] || '')}" placeholder="${escapeHtml(c.placeholder || '')}"></td>`;
    }).join('');

    tr.innerHTML = `
      <td>
        <div class="bulk-spec-book-cell">
          <img src="${escapeHtml(book.image || '/assets/placeholder-cover.svg')}" alt="" onerror="this.onerror=null;this.src='/assets/placeholder-cover.svg';">
          <div>
            <div class="bulk-spec-book-title">${escapeHtml(book.title || 'Untitled')}${book.subtitle ? ` · ${escapeHtml(book.subtitle)}` : ''}</div>
            <div class="bulk-spec-book-sub">${escapeHtml((seriesObj && seriesObj.label) || book.seriesLabel || '')}</div>
          </div>
        </div>
      </td>
      ${cellsHtml}
    `;

    tr.querySelectorAll('[data-field]').forEach(el => {
      const key = el.dataset.field;
      const evt = el.type === 'checkbox' ? 'change' : 'input';
      el.addEventListener(evt, () => {
        const cur = bulkSpecsDraft.get(book.id) || bookToDraft(book);
        cur[key] = el.type === 'checkbox' ? el.checked : el.value;
        bulkSpecsDraft.set(book.id, cur);
        tr.classList.toggle('is-dirty', isDraftRowDirty(book, cur));
        updateBulkSpecsFooter();
      });
    });

    tbody.appendChild(tr);
  });

  updateBulkSpecsFooter();
}

function openBulkSpecsModal() {
  bulkSpecsDraft = new Map();
  state.books.forEach(b => {
    bulkSpecsDraft.set(b.id, bookToDraft(b));
  });

  const filterSelect = document.getElementById('bulk-specs-series-filter');
  const dimFillInput = document.getElementById('bulk-specs-dim-fill');
  if (filterSelect) {
    filterSelect.innerHTML = '<option value="all">All Series (Apply to all)</option>';
    state.series.forEach(s => {
      const opt = document.createElement('option');
      opt.value = s.id;
      opt.textContent = s.label;
      filterSelect.appendChild(opt);
    });
    if (state.activeSeriesFilter && state.activeSeriesFilter !== 'all') {
      filterSelect.value = state.activeSeriesFilter;
    }
  }
  if (dimFillInput) dimFillInput.value = '';

  renderBulkSpecsTable();
  openModal('bulk-specs-modal');
}

function initBulkSpecsEditor() {
  const openBtn = document.getElementById('open-bulk-specs-btn');
  const filterSelect = document.getElementById('bulk-specs-series-filter');
  const applyDimBtn = document.getElementById('bulk-specs-apply-dim-btn');
  const dimFillInput = document.getElementById('bulk-specs-dim-fill');
  const quickFieldSelect = document.getElementById('bulk-entry-quickfill-field');
  const saveBtn = document.getElementById('save-bulk-specs-btn');
  const viewPills = document.querySelectorAll('#bulk-entry-view-pills .filter-pill');

  if (openBtn) openBtn.addEventListener('click', openBulkSpecsModal);
  if (filterSelect) filterSelect.addEventListener('change', renderBulkSpecsTable);

  const VIEW_DEFAULT_QUICKFILL = {
    specs: 'dimensions',
    titles: 'title',
    descriptions: 'description',
    tags: 'tags',
    whatsapp: 'whatsappMessage',
    status: 'isPublished',
  };

  viewPills.forEach(pill => {
    pill.addEventListener('click', () => {
      viewPills.forEach(p => p.classList.remove('active'));
      pill.classList.add('active');
      bulkEntryView = pill.dataset.bulkView || 'specs';
      if (quickFieldSelect && VIEW_DEFAULT_QUICKFILL[bulkEntryView]) {
        quickFieldSelect.value = VIEW_DEFAULT_QUICKFILL[bulkEntryView];
      }
      renderBulkSpecsTable();
    });
  });

  if (applyDimBtn) {
    applyDimBtn.addEventListener('click', () => {
      const fieldKey = quickFieldSelect ? quickFieldSelect.value : 'dimensions';
      const rawVal = (dimFillInput ? dimFillInput.value : '').trim();
      if (!rawVal && fieldKey !== 'subtitle') {
        showToast('Enter a value to apply.', 'warning');
        if (dimFillInput) dimFillInput.focus();
        return;
      }

      const targetSeries = filterSelect ? filterSelect.value : 'all';
      let nextVal = rawVal;
      if (fieldKey === 'isPublished') {
        nextVal = /^(true|1|yes|live)$/i.test(rawVal);
      }

      let count = 0;
      state.books.forEach(b => {
        if (targetSeries === 'all' || (b.seriesId || b.series_id) === targetSeries) {
          const cur = bulkSpecsDraft.get(b.id) || bookToDraft(b);
          cur[fieldKey] = nextVal;
          bulkSpecsDraft.set(b.id, cur);
          count++;
        }
      });
      renderBulkSpecsTable();
      showToast(`Applied ${fieldKey} to ${count} book${count === 1 ? '' : 's'}.`, 'success');
    });
  }

  if (saveBtn) {
    saveBtn.addEventListener('click', async () => {
      const updates = getBulkSpecsChangedUpdates();
      if (updates.length === 0) return;

      const snapshots = updates.map(u => {
        const b = state.books.find(x => x.id === u.id);
        return { id: u.id, ...bookToDraft(b || {}) };
      });

      const btnText = saveBtn.querySelector('.btn-text');
      const btnSpinner = saveBtn.querySelector('.btn-spinner');
      if (btnText) btnText.classList.add('hidden');
      if (btnSpinner) btnSpinner.classList.remove('hidden');
      saveBtn.disabled = true;

      try {
        const res = await apiRequest('/api/cms/books', {
          method: 'PUT',
          body: JSON.stringify({ action: 'batch_entry', updates }),
        });

        const updatedMap = new Map((res.updated || updates).map(u => [u.id, u]));
        updates.forEach(u => {
          const b = state.books.find(x => x.id === u.id);
          const saved = updatedMap.get(u.id) || u;
          if (b) {
            b.title = saved.title;
            b.subtitle = saved.subtitle;
            b.dimensions = saved.dimensions;
            b.pageCount = saved.pageCount;
            b.price = saved.price;
            b.description = saved.description;
            b.tags = saved.tags;
            b.whatsappMessage = saved.whatsappMessage;
            b.isPublished = saved.isPublished;
          }
        });

        closeModal('bulk-specs-modal');
        renderBooksGrid();
        if (typeof renderFlipbookStudioList === 'function') renderFlipbookStudioList();

        showUndoBar({
          type: 'batch-book-entry',
          title: `${updates.length} books`,
          message: `Updated ${updates.length} book${updates.length === 1 ? '' : 's'} via Bulk Entry`,
          restoreFn: async () => {
            const restorePayload = snapshots.map(s => ({
              ...s,
              tags: s.tags.split(',').map(t => t.trim()).filter(Boolean),
            }));
            await apiRequest('/api/cms/books', {
              method: 'PUT',
              body: JSON.stringify({ action: 'batch_entry', updates: restorePayload }),
            });
            restorePayload.forEach(s => {
              const b = state.books.find(x => x.id === s.id);
              if (b) {
                b.title = s.title;
                b.subtitle = s.subtitle;
                b.dimensions = s.dimensions;
                b.pageCount = s.pageCount;
                b.price = s.price;
                b.description = s.description;
                b.tags = s.tags;
                b.whatsappMessage = s.whatsappMessage;
                b.isPublished = s.isPublished;
              }
            });
            renderBooksGrid();
            if (typeof renderFlipbookStudioList === 'function') renderFlipbookStudioList();
            showToast(`Restored previous values for ${snapshots.length} books.`, 'success');
          },
        });
      } catch (err) {
        showToast(err.message || 'Failed to save bulk entry changes.', 'error');
      } finally {
        if (btnText) btnText.classList.remove('hidden');
        if (btnSpinner) btnSpinner.classList.add('hidden');
        saveBtn.disabled = false;
      }
    });
  }
}

/* ── Boot ──────────────────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {
  initAuth();
  initContentEditor();
  initFaqsManager();
  initSubscribersHub();
  initFlipbookStudio();
  initMediaPass2();
  initBulkSpecsEditor();
});
