(() => {
  'use strict';

  const STORAGE_KEY_SAVED = 'jan_saved_items_v2';
  const STORAGE_KEY_SIDEBAR = 'jan_sidebar_collapsed_v2';

  const ITEMS = [
    {
      id: 'nadia-pencatatan',
      category: 'fitur',
      title: 'Pencatatan Transaksi via Chat',
      badge: 'Pilot Terkendali',
      summary: 'Kirim teks atau foto struk dalam bahasa sehari-hari; Nadia merapikannya ke lembar kerja.',
      detail: 'Dirancang untuk pemilik UMKM yang tidak sempat membuka spreadsheet di sela operasional. Setiap entri melalui verifikasi duplikasi (idempotensi) sebelum disimpan.',
      points: [
        'Mendukung input teks bebas & foto nota [Data Simulasi]',
        'Pencegahan dobel catat otomatis pada pesan yang sama',
        'Koreksi transaksi langsung dari balasan chat'
      ],
      metric: 'Fokus: Kecepatan Input',
      href: 'nadia/index.html'
    },
    {
      id: 'nadia-rekap',
      category: 'fitur',
      title: 'Rekap Harian & Pemisahan Kas',
      badge: 'Pilot Terkendali',
      summary: 'Pemisahan dasar antara catatan usaha dan pribadi agar arus kas lebih mudah dibaca.',
      detail: 'Membantu melihat arus uang masuk dan keluar harian tanpa harus menghitung ulang manual di akhir minggu. Seluruh angka tetap bisa ditinjau ulang langsung di Google Sheets.',
      points: [
        'Pemisahan label kas usaha vs pribadi',
        'Ringkasan harian terstruktur dalam Bahasa Indonesia sederhana',
        'Data tetap berada di lembar kerja yang mudah diaudit'
      ],
      metric: 'Fokus: Kejelasan Kas',
      href: 'nadia/index.html'
    },
    {
      id: 'nadia-kanal',
      category: 'kanal',
      title: 'Akses WhatsApp & Telegram',
      badge: 'Transparan',
      summary: 'Uji coba saat ini berjalan pada lingkungan pilot terkendali sebelum ekspansi penuh.',
      detail: 'Sebagai bagian dari standar kejujuran teknis, jalur WhatsApp saat ini memakai jembatan pilot (Baileys) untuk pengujian terbatas. Untuk skala komersial resmi, arsitektur diarahkan ke Official WhatsApp Cloud API dan Telegram Bot API.',
      points: [
        'Jalur WhatsApp Pilot (Baileys) — pengujian terbatas',
        'Jalur Telegram — alternatif stabil tanpa risiko blokir nomor',
        'Tidak ada klaim SLA 24/7 enterprise pada fase pilot'
      ],
      metric: 'Status: Pilot Terbatas',
      href: 'nadia/index.html'
    },
    {
      id: 'nadia-privasi',
      category: 'keamanan',
      title: 'Kontrol Manusia & Privasi Data',
      badge: 'Standar JAN',
      summary: 'AI membantu merapikan; keputusan finansial dan koreksi akhir tetap di tangan pemilik usaha.',
      detail: 'Nadia dibangun dengan prinsip human-in-the-loop. Pesan keluar otomatis untuk penawaran tidak dijalankan tanpa persetujuan eksplisit, dan contoh tampilan pada halaman ini memakai data simulasi.',
      points: [
        'Tampilan demo menggunakan [Data Simulasi]',
        'Tidak ada pengiriman pesan massal otomatis (anti-spam)',
        'Mekanisme cadangan (backup) sebelum pembaruan sistem'
      ],
      metric: 'Prinsip: Aman & Terkendali',
      href: 'nadia/index.html'
    }
  ];

  const GALLERY = [
    {
      title: '1. Kirim Pesan',
      caption: 'Tulis nominal atau kirim foto struk seadanya dari toko [Data Simulasi].',
      tag: 'Langkah 01',
      img: 'assets/img_1.jpg'
    },
    {
      title: '2. Dikonversi Otomatis',
      caption: 'Nadia memeriksa duplikasi dan memisahkan kategori dasar transaksi.',
      tag: 'Langkah 02',
      img: 'assets/img_2.jpg'
    },
    {
      title: '3. Rekap Siap Baca',
      caption: 'Ringkasan tersimpan rapi untuk dicek kapan saja tanpa rumus rumit.',
      tag: 'Langkah 03',
      img: 'assets/img_3.jpg'
    }
  ];

  const SEGMENT_COPY = {
    ringkasan: {
      title: 'Ringkasan Nilai Nadia',
      body: 'Satu asisten operasional yang fokus menyelesaikan pekerjaan paling berulang bagi UMKM: mencatat transaksi dari chat harian dan merapikannya menjadi rekap yang bisa dibaca.'
    },
    alur: {
      title: 'Alur Kerja Sederhana',
      body: 'Chat masuk -> deteksi duplikasi pesan -> klasifikasi usaha/pribadi -> simpan ke lembar kerja -> kirim konfirmasi singkat ke pengguna.'
    },
    batasan: {
      title: 'Batasan Fase Pilot',
      body: 'Saat ini etalase Jakarta AI Native hanya membuka akses pilot terkendali untuk Nadia. Produk eksperimen internal belum ditampilkan sampai benar-benar siap digunakan.'
    }
  };

  const NAV_ITEMS = [
    { id: 'beranda', label: 'Beranda' },
    { id: 'nadia', label: 'Produk: Nadia' },
    { id: 'tersimpan', label: 'Tersimpan' },
    { id: 'panduan', label: 'Panduan' }
  ];

  const state = {
    activeView: 'beranda',
    filter: 'semua',
    segment: 'ringkasan',
    selectedId: ITEMS[0].id,
    saved: loadSet(STORAGE_KEY_SAVED),
    sidebarCollapsed: localStorage.getItem(STORAGE_KEY_SIDEBAR) === '1',
    paletteOpen: false,
    paletteIndex: 0,
    lastUndo: null,
    toastTimer: null,
    toastDismissTimer: null,
    isRefreshing: false,
    contextTargetId: null,
    sheetOpen: false,
    lastFocusEl: null,
    lastFocusItemId: null
  };

  const qs = (sel, root = document) => root.querySelector(sel);
  const qsa = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  function loadSet(key) {
    try {
      const raw = localStorage.getItem(key);
      const arr = raw ? JSON.parse(raw) : [];
      return new Set(Array.isArray(arr) ? arr : []);
    } catch {
      return new Set();
    }
  }

  function saveSet(key, set) {
    try {
      localStorage.setItem(key, JSON.stringify(Array.from(set)));
    } catch {}
  }

  function escapeHtml(str) {
    return String(str)
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;')
      .replaceAll("'", '&#39;');
  }

  function showToast(message, undoFn = null) {
    const el = qs('#toast');
    if (!el) return;
    clearTimeout(state.toastTimer);
    clearTimeout(state.toastDismissTimer);
    el.classList.remove('is-dismissing');
    el.style.transform = '';
    el.style.opacity = '';
    state.lastUndo = undoFn;
    el.innerHTML = '';

    const msgSpan = document.createElement('span');
    msgSpan.textContent = message;
    el.appendChild(msgSpan);

    if (typeof undoFn === 'function') {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'toast-undo';
      btn.textContent = 'Urungkan';
      btn.addEventListener('click', () => {
        if (state.lastUndo) {
          state.lastUndo();
          state.lastUndo = null;
        }
        el.classList.remove('is-open');
      });
      el.appendChild(btn);
    }

    el.classList.add('is-open');
    state.toastTimer = setTimeout(() => {
      el.classList.remove('is-open');
      state.lastUndo = null;
    }, 4200);
  }

  function toggleSave(itemId) {
    const item = ITEMS.find((x) => x.id === itemId);
    if (!item) return;
    const wasSaved = state.saved.has(itemId);
    if (wasSaved) state.saved.delete(itemId);
    else state.saved.add(itemId);
    saveSet(STORAGE_KEY_SAVED, state.saved);
    renderCards();
    renderDetail();
    updateSavedBadges();

    showToast(
      wasSaved ? `Dihapus dari simpanan: ${item.title}` : `Disimpan: ${item.title}`,
      () => {
        if (wasSaved) state.saved.add(itemId);
        else state.saved.delete(itemId);
        saveSet(STORAGE_KEY_SAVED, state.saved);
        renderCards();
        renderDetail();
        updateSavedBadges();
      }
    );
  }

  function updateSavedBadges() {
    const count = state.saved.size;
    qsa('[data-saved-count]').forEach((el) => {
      el.textContent = String(count);
      el.hidden = count === 0;
    });
  }

  function getFilteredItems() {
    if (state.activeView === 'tersimpan') return ITEMS.filter((x) => state.saved.has(x.id));
    if (state.filter === 'semua') return ITEMS;
    return ITEMS.filter((x) => x.category === state.filter);
  }

  function renderBreadcrumb() {
    const labelMap = {
      beranda: 'Beranda',
      nadia: 'Nadia (Pilot)',
      tersimpan: 'Tersimpan',
      panduan: 'Panduan'
    };
    const el = qs('#breadcrumb-current');
    if (el) el.textContent = labelMap[state.activeView] || 'Beranda';
  }

  function renderGallery() {
    const track = qs('#gallery-track');
    if (!track) return;
    track.innerHTML = GALLERY.map(
      (g) => `
      <article class="snap-card">
        <div class="snap-media">
          <img src="${escapeHtml(g.img)}" alt="${escapeHtml(g.title)}" width="1024" height="1024" loading="lazy" decoding="async">
          <span class="pill-badge">${escapeHtml(g.tag)}</span>
        </div>
        <div class="snap-body">
          <h3>${escapeHtml(g.title)}</h3>
          <p>${escapeHtml(g.caption)}</p>
        </div>
      </article>`
    ).join('');
  }

  function renderSkeleton() {
    const list = qs('#bento-list');
    if (!list) return;
    list.innerHTML = Array.from({ length: 4 })
      .map(
        () => `
      <div class="bento-card skeleton-card" aria-hidden="true">
        <div class="sk sk-badge"></div>
        <div class="sk sk-title"></div>
        <div class="sk sk-line"></div>
        <div class="sk sk-line short"></div>
      </div>`
      )
      .join('');
  }

  function renderCards() {
    const list = qs('#bento-list');
    if (!list) return;
    const rows = getFilteredItems();

    if (rows.length === 0) {
      const isSavedView = state.activeView === 'tersimpan';
      list.innerHTML = `
        <div class="state-box" role="status">
          <div class="state-icon" aria-hidden="true">${isSavedView ? '☆' : '⌕'}</div>
          <h3>${isSavedView ? 'Belum ada item tersimpan' : 'Tidak ada modul pada filter ini'}</h3>
          <p>${
            isSavedView
              ? 'Klik ikon simpan pada kartu Nadia untuk menemukannya kembali dengan cepat.'
              : 'Coba pilih kategori lain atau reset filter untuk melihat semua modul Nadia.'
          }</p>
          <button type="button" class="btn btn-secondary tap-target" id="empty-action-btn">
            ${isSavedView ? 'Jelajahi Nadia' : 'Tampilkan Semua'}
          </button>
        </div>`;
      qs('#empty-action-btn')?.addEventListener('click', () => {
        state.filter = 'semua';
        setView('beranda');
      });
      return;
    }

    list.innerHTML = rows
      .map((item) => {
        const isSelected = item.id === state.selectedId;
        const isSaved = state.saved.has(item.id);
        return `
        <article
          class="bento-card ${isSelected ? 'is-selected' : ''}"
          data-item-id="${escapeHtml(item.id)}"
        >
          <div class="card-top">
            <span class="pill-badge">${escapeHtml(item.badge)}</span>
            <button
              type="button"
              class="icon-btn tap-target save-btn ${isSaved ? 'is-saved' : ''}"
              data-save-id="${escapeHtml(item.id)}"
              aria-label="${isSaved ? 'Hapus dari simpanan' : 'Simpan'} ${escapeHtml(item.title)}"
              data-tooltip="${isSaved ? 'Tersimpan' : 'Simpan'}"
            >
              ${isSaved ? '★' : '☆'}
            </button>
          </div>
          <button
            type="button"
            class="card-select-btn"
            data-select-id="${escapeHtml(item.id)}"
            aria-pressed="${isSelected ? 'true' : 'false'}"
          >
            <h3>${escapeHtml(item.title)}</h3>
            <p>${escapeHtml(item.summary)}</p>
            <div class="card-meta">
              <span>${escapeHtml(item.metric)}</span>
              <span class="meta-arrow" aria-hidden="true">→</span>
            </div>
          </button>
        </article>`;
      })
      .join('');

    qsa('.bento-card[data-item-id]', list).forEach((card) => {
      const id = card.getAttribute('data-item-id');
      card.addEventListener('click', (e) => {
        if (e.target.closest('.save-btn')) return;
        selectItem(id, window.matchMedia('(max-width: 900px)').matches);
      });
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          selectItem(id, window.matchMedia('(max-width: 900px)').matches);
        }
      });
      card.addEventListener('contextmenu', (e) => {
        e.preventDefault();
        openContextMenu(e.clientX, e.clientY, id);
      });
    });

    qsa('.save-btn', list).forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        toggleSave(btn.getAttribute('data-save-id'));
      });
    });

    bindSpotlightCards();
  }

  function renderDetail() {
    const item = ITEMS.find((x) => x.id === state.selectedId) || ITEMS[0];
    const isSaved = state.saved.has(item.id);
    const markup = `
      <div class="detail-header">
        <span class="pill-badge">${escapeHtml(item.badge)}</span>
        <span class="detail-metric">${escapeHtml(item.metric)}</span>
      </div>
      <h2>${escapeHtml(item.title)}</h2>
      <p class="detail-lead">${escapeHtml(item.detail)}</p>
      <ul class="detail-list">
        ${item.points.map((pt) => `<li>${escapeHtml(pt)}</li>`).join('')}
      </ul>
      <div class="detail-actions">
        <a href="${escapeHtml(item.href)}" class="btn btn-primary magnetic-btn tap-target">Buka Halaman Nadia</a>
        <button type="button" class="btn btn-secondary tap-target" data-detail-save="${escapeHtml(item.id)}">
          ${isSaved ? '★ Tersimpan' : '☆ Simpan'}
        </button>
      </div>`;

    const desktopPane = qs('#detail-pane-body');
    const sheetPane = qs('#sheet-body');
    if (desktopPane) desktopPane.innerHTML = markup;
    if (sheetPane) sheetPane.innerHTML = markup;

    qsa('[data-detail-save]').forEach((btn) => {
      btn.addEventListener('click', () => toggleSave(btn.getAttribute('data-detail-save')));
    });
    bindMagneticButtons();
  }

  function renderSegment() {
    const copy = SEGMENT_COPY[state.segment] || SEGMENT_COPY.ringkasan;
    const panel = qs('#segment-panel');
    if (panel) panel.innerHTML = `<h3>${escapeHtml(copy.title)}</h3><p>${escapeHtml(copy.body)}</p>`;
    const buttons = qsa('.seg-btn');
    const activeIdx = buttons.findIndex((b) => b.dataset.segment === state.segment);
    buttons.forEach((b) => {
      const active = b.dataset.segment === state.segment;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-selected', active ? 'true' : 'false');
    });
    const thumb = qs('.seg-thumb');
    if (thumb && activeIdx >= 0) thumb.style.transform = `translateX(${activeIdx * 100}%)`;
  }

  function selectItem(id, openSheetOnMobile = false) {
    state.selectedId = id;
    renderCards();
    renderDetail();
    if (openSheetOnMobile) openSheet();
  }

  function setView(view) {
    state.activeView = view;
    renderBreadcrumb();
    qsa('[data-nav]').forEach((btn) => {
      const active = btn.dataset.nav === view;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-current', active ? 'page' : 'false');
    });
    qsa('.pill-tab').forEach((tab) => {
      const active = tab.dataset.filter === state.filter;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', active ? 'true' : 'false');
    });
    if (view === 'panduan') qs('#section-panduan')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    if (view === 'nadia') qs('#section-gallery')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    renderCards();
  }

  function applySidebar() {
    const app = qs('.app-shell');
    if (!app) return;
    app.classList.toggle('sidebar-collapsed', state.sidebarCollapsed);
    const toggle = qs('#sidebar-toggle');
    if (toggle) {
      toggle.setAttribute('aria-expanded', state.sidebarCollapsed ? 'false' : 'true');
      toggle.setAttribute('aria-label', state.sidebarCollapsed ? 'Perluas sidebar' : 'Ciutkan sidebar');
    }
  }

  function syncModalLock() {
    document.body.classList.toggle('modal-open', state.paletteOpen || state.sheetOpen);
  }

  function captureFocus(itemId = null) {
    state.lastFocusEl = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    state.lastFocusItemId = itemId;
  }

  function restoreFocus() {
    if (state.lastFocusEl && document.contains(state.lastFocusEl)) {
      state.lastFocusEl.focus();
    } else if (state.lastFocusItemId) {
      qs(`.card-select-btn[data-select-id="${state.lastFocusItemId}"]`)?.focus();
    }
    state.lastFocusEl = null;
    state.lastFocusItemId = null;
  }

  function trapFocus(e, container) {
    if (e.key !== 'Tab' || !container) return;
    const focusables = qsa(
      'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
      container
    ).filter((el) => el.offsetParent !== null);
    if (focusables.length === 0) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }

  function openSheet() {
    const overlay = qs('#sheet-overlay');
    const sheet = qs('#bottom-sheet');
    if (!overlay || !sheet) return;
    captureFocus(state.selectedId);
    state.sheetOpen = true;
    overlay.hidden = false;
    sheet.hidden = false;
    sheet.style.transform = '';
    syncModalLock();
    requestAnimationFrame(() => {
      overlay.classList.add('is-open');
      sheet.classList.add('is-open');
      qs('#sheet-close-btn')?.focus();
    });
  }

  function closeSheet() {
    const overlay = qs('#sheet-overlay');
    const sheet = qs('#bottom-sheet');
    if (!overlay || !sheet || (!state.sheetOpen && sheet.hidden)) return;
    state.sheetOpen = false;
    overlay.classList.remove('is-open');
    sheet.classList.remove('is-open');
    sheet.style.transform = '';
    syncModalLock();
    setTimeout(() => {
      overlay.hidden = true;
      sheet.hidden = true;
      restoreFocus();
    }, 220);
  }

  function setupSheetSwipe() {
    const sheet = qs('#bottom-sheet');
    const handle = qs('#sheet-handle');
    if (!sheet || !handle) return;
    let startY = 0, currentY = 0, dragging = false;
    handle.addEventListener('pointerdown', (e) => {
      handle.setPointerCapture(e.pointerId);
      dragging = true;
      startY = currentY = e.clientY;
      sheet.classList.add('is-dragging');
    });
    handle.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      currentY = e.clientY;
      sheet.style.transform = `translateY(${Math.max(0, currentY - startY)}px)`;
    });
    const end = () => {
      if (!dragging) return;
      dragging = false;
      sheet.classList.remove('is-dragging');
      if (currentY - startY > 90) closeSheet();
      else sheet.style.transform = '';
    };
    handle.addEventListener('pointerup', end);
    handle.addEventListener('pointercancel', end);
  }

  function setupPullToRefresh() {
    const indicator = qs('#ptr-indicator');
    if (!indicator) return;
    let startY = 0, pulling = false, distance = 0;
    window.addEventListener('touchstart', (e) => {
      if (state.paletteOpen || state.sheetOpen || !qs('#bottom-sheet')?.hidden) return;
      if (e.target.closest('.snap-track, .pill-tabs, #cmd-modal, #bottom-sheet, #context-menu, input, textarea')) return;
      if (window.scrollY <= 0 && !state.isRefreshing) {
        startY = e.touches[0].clientY;
        pulling = true;
        distance = 0;
      }
    }, { passive: true });
    window.addEventListener('touchmove', (e) => {
      if (!pulling || state.isRefreshing) return;
      const dy = e.touches[0].clientY - startY;
      if (dy > 0) {
        distance = Math.min(84, dy * 0.55);
        indicator.style.transform = `translate(-50%, ${distance - 48}px)`;
        indicator.style.opacity = String(Math.min(1, distance / 56));
        indicator.textContent = distance > 52 ? 'Lepas untuk muat ulang' : 'Tarik untuk muat ulang';
      }
    }, { passive: true });
    window.addEventListener('touchend', () => {
      if (!pulling) return;
      pulling = false;
      if (distance > 52) triggerRefresh();
      else {
        indicator.style.transform = 'translate(-50%, -48px)';
        indicator.style.opacity = '0';
      }
    });
  }

  function triggerRefresh() {
    if (state.isRefreshing) return;
    const indicator = qs('#ptr-indicator');
    const list = qs('#bento-list');
    state.isRefreshing = true;
    if (indicator) {
      indicator.classList.add('is-refreshing');
      indicator.style.transform = 'translate(-50%, 12px)';
      indicator.style.opacity = '1';
      indicator.textContent = 'Memperbarui…';
    }
    list?.setAttribute('aria-busy', 'true');
    renderSkeleton();
    setTimeout(() => {
      state.isRefreshing = false;
      if (indicator) {
        indicator.classList.remove('is-refreshing');
        indicator.style.transform = 'translate(-50%, -48px)';
        indicator.style.opacity = '0';
      }
      list?.removeAttribute('aria-busy');
      renderCards();
      showToast('Etalase diperbarui');
    }, 520);
  }

  function setupToastSwipe() {
    const toast = qs('#toast');
    if (!toast) return;
    let startX = 0;
    let startY = 0;
    let deltaX = 0;
    let tracking = false;

    toast.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'mouse' || e.target.closest('button')) return;
      startX = e.clientX;
      startY = e.clientY;
      deltaX = 0;
      tracking = true;
    });
    toast.addEventListener('pointermove', (e) => {
      if (!tracking) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      if (Math.abs(dx) < Math.abs(dy)) return;
      deltaX = dx;
      toast.style.transform = `translate3d(${dx}px, 0, 0)`;
      toast.style.opacity = String(Math.max(0.15, 1 - Math.abs(dx) / 180));
    });
    const finish = () => {
      if (!tracking) return;
      tracking = false;
      if (Math.abs(deltaX) > 72) {
        clearTimeout(state.toastTimer);
        toast.classList.add('is-dismissing');
        toast.style.transform = `translate3d(${deltaX < 0 ? '-100%' : '100%'}, 0, 0)`;
        toast.style.opacity = '0';
        state.lastUndo = null;
        state.toastDismissTimer = setTimeout(() => {
          toast.classList.remove('is-open', 'is-dismissing');
          toast.style.transform = '';
          toast.style.opacity = '';
        }, 220);
      } else {
        toast.style.transform = '';
        toast.style.opacity = '';
      }
    };
    toast.addEventListener('pointerup', finish);
    toast.addEventListener('pointercancel', finish);
  }

  function setupStickyHeader() {
    const header = qs('.topbar');
    if (!header) return;
    let scheduled = false;
    const update = () => {
      header.classList.toggle('is-scrolled', window.scrollY > 20);
      scheduled = false;
    };
    window.addEventListener('scroll', () => {
      if (scheduled) return;
      scheduled = true;
      requestAnimationFrame(update);
    }, { passive: true });
    update();
  }

  function setupFabScrollBehavior() {
    const fab = qs('.fab');
    if (!fab) return;
    let previousY = window.scrollY;
    let scheduled = false;
    const update = () => {
      const currentY = window.scrollY;
      if (currentY <= 20) fab.classList.remove('is-hidden');
      else if (currentY > previousY + 2) fab.classList.add('is-hidden');
      else if (currentY < previousY - 2) fab.classList.remove('is-hidden');
      previousY = currentY;
      scheduled = false;
    };
    if (previousY > 20) fab.classList.add('is-hidden');
    window.addEventListener('scroll', () => {
      if (scheduled) return;
      scheduled = true;
      requestAnimationFrame(update);
    }, { passive: true });
  }

  function getPaletteResults(query) {
    const q = query.trim().toLowerCase();
    const base = [
      ...ITEMS.map((i) => ({
        title: i.title,
        subtitle: i.summary,
        tag: 'Modul',
        action: () => selectItem(i.id, window.matchMedia('(max-width: 900px)').matches)
      })),
      ...NAV_ITEMS.map((n) => ({
        title: `Pindah ke ${n.label}`,
        subtitle: 'Navigasi cepat',
        tag: 'Menu',
        action: () => setView(n.id)
      })),
      {
        title: 'Muat ulang etalase',
        subtitle: 'Simulasi skeleton shimmer refresh',
        tag: 'Aksi',
        action: () => triggerRefresh()
      }
    ];
    if (!q) return base;
    return base.filter((r) => `${r.title} ${r.subtitle} ${r.tag}`.toLowerCase().includes(q));
  }

  function openPalette() {
    const modal = qs('#cmd-modal');
    const input = qs('#cmd-input');
    if (!modal || !input) return;
    captureFocus();
    state.paletteOpen = true;
    state.paletteIndex = 0;
    modal.hidden = false;
    syncModalLock();
    requestAnimationFrame(() => modal.classList.add('is-open'));
    input.value = '';
    renderPalette();
    input.focus();
  }

  function closePalette(shouldRestoreFocus = true) {
    const modal = qs('#cmd-modal');
    if (!modal || !state.paletteOpen) return;
    state.paletteOpen = false;
    modal.classList.remove('is-open');
    syncModalLock();
    setTimeout(() => {
      modal.hidden = true;
      if (shouldRestoreFocus && !state.sheetOpen) restoreFocus();
    }, 180);
  }

  function renderPalette() {
    const input = qs('#cmd-input');
    const list = qs('#cmd-results');
    if (!input || !list) return;
    const results = getPaletteResults(input.value);
    if (results.length === 0) {
      list.innerHTML = `<div class="cmd-empty">Tidak ditemukan hasil untuk "${escapeHtml(input.value)}".</div>`;
      return;
    }
    if (state.paletteIndex >= results.length) state.paletteIndex = 0;
    list.innerHTML = results
      .map(
        (r, idx) => `
      <button type="button" class="cmd-item ${idx === state.paletteIndex ? 'is-active' : ''}" data-cmd-idx="${idx}" role="option" aria-selected="${idx === state.paletteIndex ? 'true' : 'false'}">
        <div><strong>${escapeHtml(r.title)}</strong><span>${escapeHtml(r.subtitle)}</span></div>
        <span class="pill-badge">${escapeHtml(r.tag)}</span>
      </button>`
      )
      .join('');
    qsa('.cmd-item', list).forEach((btn) => {
      btn.addEventListener('click', () => {
        results[Number(btn.getAttribute('data-cmd-idx'))]?.action();
        closePalette();
      });
    });
  }

  function openContextMenu(x, y, itemId) {
    const menu = qs('#context-menu');
    if (!menu) return;
    state.contextTargetId = itemId;
    const saveLabel = qs('#ctx-save-label');
    if (saveLabel) saveLabel.textContent = state.saved.has(itemId) ? 'Hapus dari Simpanan' : 'Simpan Modul';
    menu.hidden = false;
    menu.style.left = `${Math.max(8, Math.min(x, window.innerWidth - 222))}px`;
    menu.style.top = `${Math.max(8, Math.min(y, window.innerHeight - 164))}px`;
  }

  function closeContextMenu() {
    const menu = qs('#context-menu');
    if (!menu) return;
    menu.hidden = true;
    state.contextTargetId = null;
  }

  function bindSpotlightCards() {
    if (window.matchMedia('(hover: none)').matches) return;
    qsa('.bento-card').forEach((card) => {
      let raf = null;
      card.addEventListener('pointermove', (e) => {
        if (raf) return;
        raf = requestAnimationFrame(() => {
          const rect = card.getBoundingClientRect();
          card.style.setProperty('--mx', `${e.clientX - rect.left}px`);
          card.style.setProperty('--my', `${e.clientY - rect.top}px`);
          raf = null;
        });
      });
    });
  }

  function bindMagneticButtons() {
    if (window.matchMedia('(hover: none)').matches) return;
    qsa('.magnetic-btn').forEach((btn) => {
      btn.addEventListener('pointermove', (e) => {
        const rect = btn.getBoundingClientRect();
        const x = (e.clientX - (rect.left + rect.width / 2)) * 0.14;
        const y = (e.clientY - (rect.top + rect.height / 2)) * 0.14;
        btn.style.transform = `translate3d(${x.toFixed(1)}px, ${(y - 2).toFixed(1)}px, 0)`;
      });
      btn.addEventListener('pointerleave', () => { btn.style.transform = ''; });
    });
  }

  function updateNetworkBanner() {
    const banner = qs('#error-banner');
    if (banner) banner.hidden = navigator.onLine;
  }

  function bindGlobalEvents() {
    qs('#sidebar-toggle')?.addEventListener('click', () => {
      state.sidebarCollapsed = !state.sidebarCollapsed;
      localStorage.setItem(STORAGE_KEY_SIDEBAR, state.sidebarCollapsed ? '1' : '0');
      applySidebar();
    });
    qsa('[data-nav]').forEach((btn) => btn.addEventListener('click', () => setView(btn.dataset.nav)));
    qsa('.pill-tab').forEach((tab) => {
      tab.addEventListener('click', () => {
        state.filter = tab.dataset.filter;
        qsa('.pill-tab').forEach((t) => {
          t.classList.toggle('is-active', t === tab);
          t.setAttribute('aria-selected', t === tab ? 'true' : 'false');
        });
        renderCards();
      });
    });
    qsa('.seg-btn').forEach((btn) => {
      btn.addEventListener('click', () => { state.segment = btn.dataset.segment; renderSegment(); });
    });
    qs('#open-cmd-btn')?.addEventListener('click', openPalette);
    qs('#cmd-backdrop')?.addEventListener('click', closePalette);
    qs('#cmd-input')?.addEventListener('input', () => { state.paletteIndex = 0; renderPalette(); });
    qs('#sheet-overlay')?.addEventListener('click', closeSheet);
    qs('#sheet-close-btn')?.addEventListener('click', closeSheet);
    qs('#retry-btn')?.addEventListener('click', () => { updateNetworkBanner(); triggerRefresh(); });
    setupToastSwipe();
    qs('#ctx-open')?.addEventListener('click', () => {
      if (state.contextTargetId) selectItem(state.contextTargetId, window.matchMedia('(max-width: 900px)').matches);
      closeContextMenu();
    });
    qs('#ctx-save')?.addEventListener('click', () => {
      if (state.contextTargetId) toggleSave(state.contextTargetId);
      closeContextMenu();
    });
    qs('#ctx-copy')?.addEventListener('click', async () => {
      const target = ITEMS.find((x) => x.id === state.contextTargetId);
      if (target) {
        try {
          await navigator.clipboard.writeText(new URL(target.href, window.location.href).href);
          showToast('Tautan disalin');
        } catch { showToast('Tidak dapat menyalin otomatis'); }
      }
      closeContextMenu();
    });
    document.addEventListener('click', (e) => { if (!e.target.closest('#context-menu')) closeContextMenu(); });
    document.addEventListener('keydown', (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        state.paletteOpen ? closePalette() : openPalette();
        return;
      }
      if (e.key === 'Tab') {
        if (state.paletteOpen) trapFocus(e, qs('#cmd-modal .cmd-box'));
        else if (state.sheetOpen) trapFocus(e, qs('#bottom-sheet'));
        return;
      }
      if (e.key === 'Escape') {
        state.paletteOpen ? closePalette() : closeSheet();
        closeContextMenu();
        return;
      }
      if (state.paletteOpen) {
        const input = qs('#cmd-input');
        const results = getPaletteResults(input ? input.value : '');
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          state.paletteIndex = (state.paletteIndex + 1) % Math.max(1, results.length);
          renderPalette();
        } else if (e.key === 'ArrowUp') {
          e.preventDefault();
          state.paletteIndex = (state.paletteIndex - 1 + Math.max(1, results.length)) % Math.max(1, results.length);
          renderPalette();
        } else if (e.key === 'Enter') {
          e.preventDefault();
          results[state.paletteIndex]?.action();
          closePalette();
        }
        return;
      }
      if (e.key === '[' && !e.target.closest('input, textarea')) {
        state.sidebarCollapsed = !state.sidebarCollapsed;
        localStorage.setItem(STORAGE_KEY_SIDEBAR, state.sidebarCollapsed ? '1' : '0');
        applySidebar();
      }
    });
    window.addEventListener('online', () => { updateNetworkBanner(); showToast('Koneksi kembali normal'); });
    window.addEventListener('offline', updateNetworkBanner);
  }

  function init() {
    applySidebar();
    renderBreadcrumb();
    renderGallery();
    renderSegment();
    renderDetail();
    updateSavedBadges();
    updateNetworkBanner();
    bindGlobalEvents();
    setupStickyHeader();
    setupFabScrollBehavior();
    setupSheetSwipe();
    setupPullToRefresh();
    renderCards();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
