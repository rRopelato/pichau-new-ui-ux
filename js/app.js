/* ==========================================================================
   Pichau Redesign — Multi-Page Storefront Application Logic
   Includes: Hash Router, Left Departments Drawer, Paginated Category Catalog,
   Full 8-Step Monte Seu PC Configurator, Product Detail Page (PDP), Checkout,
   Cart/Favorites Drawers, Live Search & White/Dark Mode Persistence
   ========================================================================== */

(() => {
  const { products, presets, departments, categoryLabels, pcBuilderSteps } = window.PICHAU_DATA;

  // --- Global Application State ---
  const state = {
    route: { page: 'home', param: '', query: '' },
    cart: [],
    favorites: new Set(),
    homeCategory: 'all',
    homeSortBy: 'featured',
    activeSlide: 0,
    activeTier: 'entry',
    couponApplied: false,
    location: { city: 'São Paulo, SP', cep: '01310-100' },
    countdownSeconds: 3 * 3600 + 42 * 60 + 18,

    // Category Page & Pagination State
    catSlug: 'all',
    catSearch: '',
    catBrands: new Set(),
    catPriceRange: 'all', // all | 0-600 | 600-1500 | 1500-3500 | 3500+
    catOnlyFreeShipping: false,
    catOnlyDeals: false,
    catSort: 'featured',
    catView: 'grid', // grid | list
    catPage: 1,
    catPerPage: 6,

    // Full 8-Step Monte Seu PC State
    builderStepIdx: 0,
    builderFpsRes: '1080p', // 1080p | 1440p | 4k
    builderSelected: {
      cpu: pcBuilderSteps[0].items[1],
      mobo: pcBuilderSteps[1].items[0],
      ram: pcBuilderSteps[2].items[1],
      gpu: pcBuilderSteps[3].items.find((g) => g.id === 'b-gpu-4070tis-dual') || pcBuilderSteps[3].items[0],
      ssd: pcBuilderSteps[4].items[0],
      cooler: pcBuilderSteps[5].items[0],
      psu: pcBuilderSteps[6].items[1],
      case: pcBuilderSteps[7].items[1]
    },
    builderAssemblyFree: true,

    // Side-by-Side Product Comparator (up to 3 product IDs)
    compareIds: [],

    // User-submitted Product Reviews keyed by product ID
    productReviews: {},

    // Checkout State
    checkoutPayment: 'pix',
    checkoutConfirmedOrder: null,
    checkoutBuyer: {
      name: '',
      email: '',
      cpf: '',
      street: '',
      number: ''
    },

    // Persistent Demo Account & Orders History
    user: null, // { name, email }
    accountTab: 'orders',
    orders: [
      {
        code: 'PCH-2026-8421',
        date: '14/12/2026',
        total: 5299.90,
        method: 'PIX à vista',
        city: 'São Paulo, SP',
        cep: '01310-100',
        stage: 3, // 0..4 (3 = Em Transporte Expresso)
        items: [
          {
            title: 'Placa de Vídeo ASUS ProArt GeForce RTX 4070 Ti Super OC 16GB',
            qty: 1,
            pixPrice: 5299.90,
            image: 'assets/pichau/gpu_proart_4070tis.webp'
          }
        ]
      }
    ]
  };

  const STORAGE_KEY = 'pichau-store-v1';

  function savePersistedState() {
    try {
      const builderIds = {};
      Object.keys(state.builderSelected).forEach((k) => {
        builderIds[k] = state.builderSelected[k] ? state.builderSelected[k].id : null;
      });
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          cart: state.cart,
          favorites: [...state.favorites],
          location: state.location,
          couponApplied: state.couponApplied,
          builderIds,
          builderAssemblyFree: state.builderAssemblyFree,
          orders: state.orders,
          user: state.user,
          compareIds: state.compareIds,
          productReviews: state.productReviews
        })
      );
    } catch (e) {}
  }

  function loadPersistedState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const saved = JSON.parse(raw);
      if (Array.isArray(saved.cart)) state.cart = saved.cart;
      if (Array.isArray(saved.favorites)) state.favorites = new Set(saved.favorites);
      if (saved.location && saved.location.city && saved.location.cep) {
        state.location = saved.location;
      }
      if (typeof saved.couponApplied === 'boolean') state.couponApplied = saved.couponApplied;
      if (typeof saved.builderAssemblyFree === 'boolean') state.builderAssemblyFree = saved.builderAssemblyFree;
      if (saved.builderIds && typeof saved.builderIds === 'object') {
        pcBuilderSteps.forEach((step) => {
          if (Object.prototype.hasOwnProperty.call(saved.builderIds, step.key)) {
            const id = saved.builderIds[step.key];
            state.builderSelected[step.key] = id ? step.items.find((i) => i.id === id) || null : null;
          }
        });
      }
      if (Array.isArray(saved.orders) && saved.orders.length > 0) state.orders = saved.orders;
      if (saved.user && saved.user.name) state.user = saved.user;
      if (Array.isArray(saved.compareIds)) state.compareIds = saved.compareIds.slice(0, 3);
      if (saved.productReviews && typeof saved.productReviews === 'object') state.productReviews = saved.productReviews;
    } catch (e) {}
  }

  function syncHeaderUser() {
    const sub = document.getElementById('header-account-sub');
    const main = document.getElementById('header-account-main');
    const loc = document.getElementById('current-location-label');
    if (loc) loc.textContent = `${state.location.city} (${state.location.cep})`;
    if (!sub || !main) return;
    if (state.user) {
      sub.textContent = `Olá, ${state.user.name.split(' ')[0]}`;
      main.textContent = 'Minha Conta';
    } else {
      sub.textContent = 'Olá, entre ou cadastre-se';
      main.textContent = 'Minha Conta';
    }
  }

  // --- Utilities ---
  const formatBRL = (value) =>
    Number(value || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

  const normText = (str) =>
    String(str || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[-_/]+/g, ' ')
      .replace(/\s+/g, ' ');

  const getProductById = (id) => products.find((p) => p.id === id);

  function productMatchesCategory(product, slug) {
    if (!slug || slug === 'all') return true;
    if (slug === 'ofertas') return product.dailyDeal || product.subtags.includes('ofertas');
    return (
      product.category === slug ||
      product.department === slug ||
      (product.subtags && product.subtags.includes(slug))
    );
  }

  function showToast(message) {
    const container = document.getElementById('toast-container');
    if (!container) return;
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerHTML = `<span class="toast__dot"></span><span>${message}</span>`;
    container.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(8px)';
      toast.style.transition = 'opacity 220ms ease, transform 220ms ease';
      setTimeout(() => toast.remove(), 240);
    }, 2600);
  }

  // --- Reusable Product Card ---
  function createProductCardHTML(product) {
    const isFav = state.favorites.has(product.id);
    const isCompared = state.compareIds.includes(product.id);
    const badgeClass =
      product.badge.type === 'shipping'
        ? 'product-badge--shipping'
        : product.badge.type === 'bestseller'
        ? 'product-badge--bestseller'
        : 'product-badge--discount';

    return `
      <article class="product-card" data-product-id="${product.id}">
        <a href="#/produto/${product.id}" class="product-card__top" aria-label="Ver detalhes de ${product.title}">
          <span class="product-badge ${badgeClass}">${product.badge.text}</span>
          <button
            type="button"
            class="product-fav-btn ${isFav ? 'is-active' : ''}"
            data-toggle-fav="${product.id}"
            aria-label="${isFav ? 'Remover dos favoritos' : 'Adicionar aos favoritos'}"
            title="${isFav ? 'Remover dos favoritos' : 'Favoritar'}"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>
            </svg>
          </button>
          <button
            type="button"
            class="product-compare-btn ${isCompared ? 'is-active' : ''}"
            data-toggle-compare="${product.id}"
            aria-label="${isCompared ? 'Remover do comparador' : 'Comparar produto'}"
            title="${isCompared ? 'No comparador' : 'Comparar lado a lado'}"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M16 3h5v5"/><path d="M8 21H3v-5"/><path d="M21 3l-7 7"/><path d="M3 21l7-7"/>
            </svg>
          </button>
          <img src="${product.image}" alt="${product.title}" class="product-card__img" loading="lazy" />
        </a>

        <div class="product-card__body">
          <div>
            <a href="#/produto/${product.id}" class="product-card__title">${product.title}</a>
            <div class="product-card__rating">
              <svg width="13" height="13" viewBox="0 0 24 24" aria-hidden="true">
                <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
              </svg>
              <strong>${product.rating.toFixed(1)}</strong>
              <span>(${product.reviews})</span>
            </div>
          </div>

          <div class="product-card__pricing">
            <div class="product-card__old-price">de ${formatBRL(product.oldPrice)}</div>
            <div class="product-card__pix-row">
              <span class="product-card__price">${formatBRL(product.pixPrice)}</span>
              <span class="product-card__pix-pill">no PIX</span>
            </div>
            <div class="product-card__installments">ou ${product.installments}x de ${formatBRL(product.installmentPrice)}</div>
          </div>

          <button type="button" class="product-card__buy" data-add-cart="${product.id}">
            Comprar
          </button>
        </div>
      </article>
    `;
  }

  // ==========================================================================
  // 1. HASH ROUTER (Multi-Page Navigation with Back/Forward Support)
  // ==========================================================================
  function parseHash() {
    const rawFull = (window.location.hash || '#/').replace(/^#/, '');
    const [raw, searchStr = ''] = rawFull.split('?');
    if (!raw || raw === '/' || raw === 'top' || raw === 'ofertas' || raw === 'catalogo' || raw === 'monte-seu-pc' || raw === 'footer') {
      return { page: 'home', anchor: raw.startsWith('/') ? '' : raw, searchStr };
    }
    const parts = raw.replace(/^\/+/, '').split('/');
    const [section, param] = parts;

    if (section === 'categoria') {
      return { page: 'category', param: decodeURIComponent(param || 'all') };
    }
    if (section === 'busca') {
      return { page: 'category', param: 'all', query: decodeURIComponent(param || '') };
    }
    if (section === 'monte-seu-pc') {
      return { page: 'builder', searchStr };
    }
    if (section === 'produto' && param) {
      return { page: 'product', param: decodeURIComponent(param) };
    }
    if (section === 'checkout') {
      return { page: 'checkout' };
    }
    if (section === 'antes-depois') {
      return { page: 'compare' };
    }
    if (section === 'conta') {
      return { page: 'account' };
    }
    if (section === 'rastreio') {
      return { page: 'tracking', param: decodeURIComponent(param || '') };
    }
    return { page: 'home', anchor: '' };
  }

  function applySharedBuilderQuery(searchStr) {
    if (!searchStr) return;
    const params = new URLSearchParams(searchStr);
    let applied = 0;
    pcBuilderSteps.forEach((step) => {
      const id = params.get(step.key);
      if (id) {
        const match = step.items.find((i) => i.id === id);
        if (match) {
          state.builderSelected[step.key] = match;
          applied += 1;
        }
      }
    });
    if (applied > 0) {
      savePersistedState();
      showToast(`Setup compartilhado carregado (${applied} peças)!`);
    }
  }

  function navigateTo(hash) {
    if (window.location.hash === hash) {
      handleRouteChange();
    } else {
      window.location.hash = hash;
    }
  }

  function setActiveView(viewId) {
    document.querySelectorAll('.page-view').forEach((el) => {
      el.classList.toggle('is-active', el.id === viewId);
    });
  }

  function syncSubnavActive(slug) {
    document.querySelectorAll('.subnav__item[data-nav-slug]').forEach((el) => {
      el.classList.toggle('is-active', el.dataset.navSlug === slug);
    });
  }

  function handleRouteChange() {
    const parsed = parseHash();
    state.route = parsed;
    closeAllModals();

    if (parsed.page === 'home') {
      setActiveView('view-home');
      syncSubnavActive('');
      document.title = 'Pichau — Hardware, PCs Gamer, Periféricos e Monitores';
      renderDailyDeals();
      renderHomeCatalog();
      if (parsed.anchor) {
        const target = document.getElementById(parsed.anchor);
        if (target) target.scrollIntoView({ behavior: 'smooth' });
      } else {
        window.scrollTo({ top: 0, behavior: 'instant' });
      }
      return;
    }

    if (parsed.page === 'category') {
      const slugChanged = state.catSlug !== parsed.param || state.catSearch !== (parsed.query || '');
      state.catSlug = parsed.param || 'all';
      state.catSearch = parsed.query || '';
      if (slugChanged) {
        state.catPage = 1;
        state.catBrands.clear();
        state.catPriceRange = 'all';
        state.catOnlyFreeShipping = false;
        state.catOnlyDeals = false;
      }
      setActiveView('view-category');
      syncSubnavActive(state.catSlug);
      const label = state.catSearch
        ? `Busca: ${state.catSearch}`
        : categoryLabels[state.catSlug] || 'Catálogo';
      document.title = `${label} — Pichau`;
      renderCategoryPage();
      window.scrollTo({ top: 0, behavior: 'instant' });
      return;
    }

    if (parsed.page === 'builder') {
      if (parsed.searchStr) applySharedBuilderQuery(parsed.searchStr);
      setActiveView('view-builder');
      syncSubnavActive('');
      document.title = 'Monte Seu PC — Configurador Pichau';
      renderBuilderPage();
      window.scrollTo({ top: 0, behavior: 'instant' });
      return;
    }

    if (parsed.page === 'product') {
      const prod = getProductById(parsed.param);
      if (!prod) {
        navigateTo('#/categoria/all');
        return;
      }
      setActiveView('view-product');
      syncSubnavActive(prod.department);
      document.title = `${prod.title} — Pichau`;
      renderProductDetailPage(prod);
      window.scrollTo({ top: 0, behavior: 'instant' });
      return;
    }

    if (parsed.page === 'checkout') {
      state.checkoutConfirmedOrder = null;
      setActiveView('view-checkout');
      syncSubnavActive('');
      document.title = 'Finalizar Pedido — Pichau';
      renderCheckoutPage();
      window.scrollTo({ top: 0, behavior: 'instant' });
      return;
    }

    if (parsed.page === 'compare') {
      setActiveView('view-compare');
      syncSubnavActive('');
      document.title = 'Antes × Depois — Redesign Conceitual Pichau';
      renderComparePage();
      window.scrollTo({ top: 0, behavior: 'instant' });
      return;
    }

    if (parsed.page === 'account') {
      setActiveView('view-account');
      syncSubnavActive('');
      document.title = 'Minha Conta — Pichau';
      renderAccountPage();
      window.scrollTo({ top: 0, behavior: 'instant' });
      return;
    }

    if (parsed.page === 'tracking') {
      setActiveView('view-tracking');
      syncSubnavActive('');
      document.title = 'Rastrear Pedido — Pichau';
      renderTrackingPage(parsed.param || '');
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
  }

  // ==========================================================================
  // 2. LEFT DEPARTMENTS ACCORDION DRAWER (Inspired by Pichau's Left Drawer)
  // ==========================================================================
  function getDeptIconSVG(name) {
    const icons = {
      cpu: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/></svg>',
      keyboard: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="2" y="6" width="20" height="12" rx="2"/><path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M8 14h8"/></svg>',
      pc: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/></svg>',
      monitor: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="2" y="4" width="20" height="13" rx="2"/><path d="M8 21h8M12 17v4"/></svg>',
      gamepad: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><line x1="6" x2="10" y1="12" y2="12"/><line x1="8" x2="8" y1="10" y2="14"/><line x1="15" x2="15.01" y1="13" y2="13"/><line x1="18" x2="18.01" y1="11" y2="11"/><rect width="20" height="12" x="2" y="6" rx="6"/></svg>',
      chair: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M7 11V7a5 5 0 0 1 10 0v4"/><rect x="5" y="11" width="14" height="6" rx="2"/><path d="M12 17v4M8 21h8"/></svg>',
      laptop: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M20 16V7a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v9m16 0H4m16 0 1.28 2.55a1 1 0 0 1-.9 1.45H3.62a1 1 0 0 1-.9-1.45L4 16"/></svg>',
      bolt: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" style="color: var(--emerald);"><path d="M13 2L4 14h7l-1 8 10-12h-7l0-8z"/></svg>',
      flame: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" style="color: var(--crimson);"><path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/></svg>'
    };
    return icons[name] || icons.cpu;
  }

  function renderDepartmentsDrawer() {
    const container = document.getElementById('departments-accordion');
    if (!container) return;

    container.innerHTML = departments
      .map((dept, idx) => {
        const hasSubs = dept.subcategories && dept.subcategories.length > 0;
        if (!hasSubs) {
          return `
            <div class="dept-group">
              <a href="#/categoria/${dept.slug}" class="dept-group__trigger" data-close-all>
                <span class="dept-group__left">${getDeptIconSVG(dept.icon)}<span>${dept.label}</span></span>
              </a>
            </div>
          `;
        }
        return `
          <div class="dept-group ${idx === 0 ? 'is-open' : ''}">
            <button type="button" class="dept-group__trigger" data-toggle-dept>
              <span class="dept-group__left">${getDeptIconSVG(dept.icon)}<span>${dept.label}</span></span>
              <svg class="dept-group__chevron" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="m6 9 6 6 6-6"/>
              </svg>
            </button>
            <div class="dept-group__sub">
              ${dept.subcategories
                .map((sub) => {
                  const count = products.filter((p) => productMatchesCategory(p, sub.slug)).length;
                  return `
                    <a href="#/categoria/${sub.slug}" class="dept-sublink" data-close-all>
                      <span>${sub.label}</span>
                      <span class="dept-sublink__count">${count}</span>
                    </a>
                  `;
                })
                .join('')}
            </div>
          </div>
        `;
      })
      .join('');

    container.querySelectorAll('[data-toggle-dept]').forEach((btn) => {
      btn.addEventListener('click', () => {
        btn.closest('.dept-group').classList.toggle('is-open');
      });
    });
  }

  // ==========================================================================
  // 3. HOME PAGE RENDERERS
  // ==========================================================================
  function renderDailyDeals() {
    const grid = document.getElementById('daily-deals-grid');
    if (!grid) return;
    grid.innerHTML = products.filter((p) => p.dailyDeal).map(createProductCardHTML).join('');
  }

  function renderHomeCatalog() {
    const grid = document.getElementById('catalog-grid');
    if (!grid) return;
    let list =
      state.homeCategory === 'all'
        ? products.filter((p) => !p.dailyDeal).slice(0, 8)
        : products.filter((p) => productMatchesCategory(p, state.homeCategory));

    if (state.homeSortBy === 'price-asc') {
      list = [...list].sort((a, b) => a.pixPrice - b.pixPrice);
    } else if (state.homeSortBy === 'price-desc') {
      list = [...list].sort((a, b) => b.pixPrice - a.pixPrice);
    } else if (state.homeSortBy === 'rating') {
      list = [...list].sort((a, b) => b.rating - a.rating || b.reviews - a.reviews);
    }

    grid.innerHTML = list.map(createProductCardHTML).join('');
  }

  function renderPresetPreview(tierKey) {
    state.activeTier = tierKey;
    const preset = presets[tierKey];
    const installment = preset.pixPrice / 0.85 / 12;

    document.querySelectorAll('#preset-tiers .tier-btn').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.tier === tierKey);
    });

    const el = document.getElementById('preset-preview');
    if (!el) return;
    el.innerHTML = `
      <div class="builder-preview__head">
        <span class="builder-preview__name">${preset.name}</span>
        <span class="builder-preview__fps">${preset.fps}</span>
      </div>
      <div class="builder-specs">
        <div class="builder-spec-row"><span>Processador</span><strong>${preset.cpu}</strong></div>
        <div class="builder-spec-row"><span>Placa de Vídeo</span><strong>${preset.gpu}</strong></div>
        <div class="builder-spec-row"><span>Memória &amp; SSD</span><strong>${preset.ram}</strong></div>
        <div class="builder-spec-row"><span>Refrigeração &amp; Fonte</span><strong>${preset.cooling}</strong></div>
      </div>
      <div class="builder-preview__foot">
        <div>
          <div class="product-card__pix-row">
            <span class="builder-preview__price">${formatBRL(preset.pixPrice)}</span>
            <span class="product-card__pix-pill">no PIX</span>
          </div>
          <div class="builder-preview__sub">ou 12x de ${formatBRL(installment)} sem juros • Montagem grátis</div>
        </div>
      </div>
    `;
  }

  // ==========================================================================
  // 4. CATEGORY / CATALOG PAGE WITH SIDEBAR FILTERS & PAGINATION
  // ==========================================================================
  function getFilteredCategoryProducts() {
    let list = products.filter((p) => productMatchesCategory(p, state.catSlug));

    if (state.catSearch.trim()) {
      const q = normText(state.catSearch.trim());
      list = list.filter(
        (p) =>
          normText(p.title).includes(q) ||
          normText(p.brand).includes(q) ||
          normText(p.categoryLabel).includes(q)
      );
    }

    if (state.catBrands.size > 0) {
      list = list.filter((p) => state.catBrands.has(p.brand));
    }

    if (state.catPriceRange !== 'all') {
      list = list.filter((p) => {
        if (state.catPriceRange === '0-600') return p.pixPrice <= 600;
        if (state.catPriceRange === '600-1500') return p.pixPrice > 600 && p.pixPrice <= 1500;
        if (state.catPriceRange === '1500-3500') return p.pixPrice > 1500 && p.pixPrice <= 3500;
        if (state.catPriceRange === '3500+') return p.pixPrice > 3500;
        return true;
      });
    }

    if (state.catOnlyFreeShipping) {
      list = list.filter((p) => p.freeShipping);
    }
    if (state.catOnlyDeals) {
      list = list.filter((p) => p.dailyDeal || p.subtags.includes('ofertas'));
    }

    if (state.catSort === 'price-asc') {
      list = [...list].sort((a, b) => a.pixPrice - b.pixPrice);
    } else if (state.catSort === 'price-desc') {
      list = [...list].sort((a, b) => b.pixPrice - a.pixPrice);
    } else if (state.catSort === 'rating') {
      list = [...list].sort((a, b) => b.rating - a.rating || b.reviews - a.reviews);
    }

    return list;
  }

  function renderCategoryPage() {
    const root = document.getElementById('category-page-root');
    if (!root) return;

    const filtered = getFilteredCategoryProducts();
    const total = filtered.length;
    const totalPages = Math.max(1, Math.ceil(total / state.catPerPage));
    if (state.catPage > totalPages) state.catPage = totalPages;

    const startIdx = (state.catPage - 1) * state.catPerPage;
    const pageItems = filtered.slice(startIdx, startIdx + state.catPerPage);

    const title = state.catSearch
      ? `Resultados para "${state.catSearch}"`
      : categoryLabels[state.catSlug] || 'Catálogo Completo';

    // Available brands in current category scope
    const baseScope = products.filter((p) => productMatchesCategory(p, state.catSlug));
    const availableBrands = [...new Set(baseScope.map((p) => p.brand))].sort();

    const sidebarCategories = [
      { slug: 'all', label: 'Todos os Produtos' },
      { slug: 'hardware', label: 'Hardware (Todos)' },
      { slug: 'gpu', label: 'Placas de Vídeo' },
      { slug: 'cpu', label: 'Processadores' },
      { slug: 'kit-upgrade', label: 'Kit Upgrade' },
      { slug: 'mobo', label: 'Placas-Mãe' },
      { slug: 'ram', label: 'Memórias RAM' },
      { slug: 'ssd', label: 'SSDs & Armazenamento' },
      { slug: 'cooler', label: 'Coolers & Water Coolers' },
      { slug: 'psu', label: 'Fontes' },
      { slug: 'cases', label: 'Gabinetes Gamer' },
      { slug: 'monitors', label: 'Monitores' },
      { slug: 'pcs', label: 'PCs Gamer Prontos' },
      { slug: 'peripherals', label: 'Periféricos' },
      { slug: 'mousepads', label: 'Mousepads Gamer' },
      { slug: 'consoles', label: 'Consoles & Games' },
      { slug: 'notebooks', label: 'Notebooks' },
      { slug: 'chairs', label: 'Cadeiras Gamer' },
      { slug: 'energeticos', label: 'Energéticos Pichau' }
    ];

    const priceRanges = [
      { id: 'all', label: 'Qualquer preço' },
      { id: '0-600', label: 'Até R$ 600' },
      { id: '600-1500', label: 'R$ 600 a R$ 1.500' },
      { id: '1500-3500', label: 'R$ 1.500 a R$ 3.500' },
      { id: '3500+', label: 'Acima de R$ 3.500' }
    ];

    // Active Filter Chips
    const chips = [];
    if (state.catSearch) chips.push({ type: 'search', label: `Busca: ${state.catSearch}` });
    if (state.catPriceRange !== 'all') {
      const pr = priceRanges.find((r) => r.id === state.catPriceRange);
      if (pr) chips.push({ type: 'price', label: pr.label });
    }
    state.catBrands.forEach((b) => chips.push({ type: 'brand', val: b, label: `Marca: ${b}` }));
    if (state.catOnlyFreeShipping) chips.push({ type: 'shipping', label: 'Frete Grátis' });
    if (state.catOnlyDeals) chips.push({ type: 'deals', label: 'Em Oferta' });

    const gridClass =
      state.catView === 'list'
        ? 'product-grid product-grid--list'
        : 'product-grid product-grid--3col';

    root.innerHTML = `
      <nav class="breadcrumb" aria-label="Breadcrumb">
        <a href="#/">Início</a>
        <span>/</span>
        <a href="#/categoria/all">Catálogo</a>
        ${state.catSlug !== 'all' ? `<span>/</span><span class="breadcrumb__current">${title}</span>` : ''}
      </nav>

      <div class="category-head">
        <div>
          <h1 class="category-head__title">${title}</h1>
          <p class="category-head__meta">
            ${total} ${total === 1 ? 'produto encontrado' : 'produtos encontrados'} com até 15% OFF no PIX
          </p>
        </div>
        <a href="#/monte-seu-pc" class="btn-secondary" style="font-size: 13px;">
          Montar PC com essas peças →
        </a>
      </div>

      <div class="category-layout">
        <!-- Sidebar Filters (Slide-over drawer on <=1080px) -->
        <aside class="filter-sidebar" id="cat-filter-sidebar" aria-label="Filtros do catálogo">
          <div class="filter-sidebar__head">
            <h2 class="filter-sidebar__title">Filtros</h2>
            <div class="filter-sidebar__head-actions">
              <button type="button" class="filter-sidebar__clear" id="cat-clear-filters">Limpar tudo</button>
              <button type="button" class="icon-close filter-sidebar__close" id="cat-close-filters" aria-label="Fechar filtros">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 6 6 18M6 6l12 12"/></svg>
              </button>
            </div>
          </div>

          <div class="filter-block">
            <div class="filter-block__title">Departamento</div>
            <div class="filter-list">
              ${sidebarCategories
                .map((c) => {
                  const cnt = products.filter((p) => productMatchesCategory(p, c.slug)).length;
                  return `
                    <a href="#/categoria/${c.slug}" class="filter-option-btn ${state.catSlug === c.slug ? 'is-active' : ''}">
                      <span>${c.label}</span>
                      <span class="dept-sublink__count">${cnt}</span>
                    </a>
                  `;
                })
                .join('')}
            </div>
          </div>

          <div class="filter-block">
            <div class="filter-block__title">Preço no PIX</div>
            <div class="filter-list">
              ${priceRanges
                .map(
                  (r) => `
                <button type="button" class="filter-option-btn ${state.catPriceRange === r.id ? 'is-active' : ''}" data-cat-price="${r.id}">
                  <span>${r.label}</span>
                </button>
              `
                )
                .join('')}
            </div>
          </div>

          <div class="filter-block">
            <div class="filter-block__title">Marcas</div>
            <div class="filter-list">
              ${availableBrands
                .map(
                  (brand) => `
                <label class="filter-check">
                  <input type="checkbox" data-cat-brand="${brand}" ${state.catBrands.has(brand) ? 'checked' : ''} />
                  <span>${brand}</span>
                </label>
              `
                )
                .join('')}
            </div>
          </div>

          <div class="filter-block">
            <div class="filter-block__title">Benefícios</div>
            <div class="filter-list">
              <label class="filter-check">
                <input type="checkbox" id="cat-toggle-shipping" ${state.catOnlyFreeShipping ? 'checked' : ''} />
                <span>Frete Grátis</span>
              </label>
              <label class="filter-check">
                <input type="checkbox" id="cat-toggle-deals" ${state.catOnlyDeals ? 'checked' : ''} />
                <span>Somente em Oferta</span>
              </label>
            </div>
          </div>

          <div class="filter-sidebar__mobile-footer">
            <button type="button" class="btn-primary" id="cat-apply-filters" style="width: 100%; justify-content: center;">
              Ver ${total} ${total === 1 ? 'produto' : 'produtos'}
            </button>
          </div>
        </aside>

        <!-- Main Results + Pagination -->
        <div>
          <div class="cat-controls">
            <button type="button" class="cat-filter-trigger" id="cat-open-filters-btn" aria-controls="cat-filter-sidebar" aria-expanded="${Boolean(state.mobileFiltersOpen)}">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/>
              </svg>
              <span>Filtrar</span>
              ${chips.length ? `<span class="cat-filter-trigger__badge">${chips.length}</span>` : ''}
            </button>
            <div class="active-chips">
              ${
                chips.length
                  ? chips
                      .map(
                        (c) => `
                    <button type="button" class="active-chip" data-rm-chip="${c.type}" data-rm-val="${c.val || ''}">
                      ${c.label} ×
                    </button>
                  `
                      )
                      .join('')
                  : '<span style="font-size: 13px; color: var(--text-muted);">Todos os itens disponíveis em estoque</span>'
              }
            </div>

            <div style="display: flex; align-items: center; gap: 10px;">
              <div class="sort-control">
                <label for="cat-sort-select">Ordenar:</label>
                <select id="cat-sort-select" class="sort-select">
                  <option value="featured" ${state.catSort === 'featured' ? 'selected' : ''}>Mais Relevantes</option>
                  <option value="price-asc" ${state.catSort === 'price-asc' ? 'selected' : ''}>Menor Preço</option>
                  <option value="price-desc" ${state.catSort === 'price-desc' ? 'selected' : ''}>Maior Preço</option>
                  <option value="rating" ${state.catSort === 'rating' ? 'selected' : ''}>Melhor Avaliados</option>
                </select>
              </div>
              <div class="view-switcher" aria-label="Modo de visualização">
                <button type="button" class="view-switcher__btn ${state.catView === 'grid' ? 'is-active' : ''}" data-cat-view="grid" aria-label="Visualização em grade">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>
                </button>
                <button type="button" class="view-switcher__btn ${state.catView === 'list' ? 'is-active' : ''}" data-cat-view="list" aria-label="Visualização em lista">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="8" x2="21" y1="6" y2="6"/><line x1="8" x2="21" y1="12" y2="12"/><line x1="8" x2="21" y1="18" y2="18"/><line x1="3" x2="3.01" y1="6" y2="6"/><line x1="3" x2="3.01" y1="12" y2="12"/><line x1="3" x2="3.01" y1="18" y2="18"/></svg>
                </button>
              </div>
            </div>
          </div>

          <div class="${gridClass}">
            ${
              pageItems.length
                ? pageItems.map(createProductCardHTML).join('')
                : `<div class="catalog-empty">
                    <p style="margin-bottom: 14px;">Nenhum produto corresponde aos filtros selecionados.</p>
                    <button type="button" class="btn-primary" id="cat-empty-reset">Limpar filtros</button>
                  </div>`
            }
          </div>

          <!-- Pagination Bar -->
          ${
            total > 0
              ? `
            <div class="pagination-bar" aria-label="Paginação de produtos">
              <div class="pagination-info">
                Mostrando <strong>${startIdx + 1}–${Math.min(startIdx + state.catPerPage, total)}</strong> de <strong>${total}</strong> produtos
              </div>
              <div class="pagination-controls">
                <button type="button" class="page-btn" data-cat-page="${state.catPage - 1}" ${state.catPage === 1 ? 'disabled' : ''} aria-label="Página anterior">← Anterior</button>
                ${Array.from({ length: totalPages }, (_, i) => i + 1)
                  .map(
                    (num) => `
                  <button type="button" class="page-btn ${num === state.catPage ? 'is-active' : ''}" data-cat-page="${num}" aria-label="Página ${num}">${num}</button>
                `
                  )
                  .join('')}
                <button type="button" class="page-btn" data-cat-page="${state.catPage + 1}" ${state.catPage === totalPages ? 'disabled' : ''} aria-label="Próxima página">Próxima →</button>
              </div>
            </div>
          `
              : ''
          }
        </div>
      </div>
    `;

    // Bind Category Page Controls
    const sidebarEl = root.querySelector('#cat-filter-sidebar');
    const openFiltersBtn = root.querySelector('#cat-open-filters-btn');
    if (state.mobileFiltersOpen && sidebarEl && window.innerWidth <= 1080) {
      openOverlayElement(sidebarEl, { preserveTrigger: true });
    }

    openFiltersBtn?.addEventListener('click', () => {
      state.mobileFiltersOpen = true;
      openFiltersBtn.setAttribute('aria-expanded', 'true');
      if (sidebarEl) openOverlayElement(sidebarEl);
    });

    root.querySelector('#cat-close-filters')?.addEventListener('click', () => closeAllModals());
    root.querySelector('#cat-apply-filters')?.addEventListener('click', () => closeAllModals());

    const clearAll = () => {
      state.catBrands.clear();
      state.catPriceRange = 'all';
      state.catOnlyFreeShipping = false;
      state.catOnlyDeals = false;
      state.catSearch = '';
      state.catPage = 1;
      document.getElementById('search-input').value = '';
      renderCategoryPage();
    };

    root.querySelector('#cat-clear-filters')?.addEventListener('click', clearAll);
    root.querySelector('#cat-empty-reset')?.addEventListener('click', clearAll);

    root.querySelectorAll('[data-cat-price]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.catPriceRange = btn.dataset.catPrice;
        state.catPage = 1;
        renderCategoryPage();
      });
    });

    root.querySelectorAll('[data-cat-brand]').forEach((cb) => {
      cb.addEventListener('change', () => {
        if (cb.checked) state.catBrands.add(cb.dataset.catBrand);
        else state.catBrands.delete(cb.dataset.catBrand);
        state.catPage = 1;
        renderCategoryPage();
      });
    });

    root.querySelector('#cat-toggle-shipping')?.addEventListener('change', (e) => {
      state.catOnlyFreeShipping = e.target.checked;
      state.catPage = 1;
      renderCategoryPage();
    });

    root.querySelector('#cat-toggle-deals')?.addEventListener('change', (e) => {
      state.catOnlyDeals = e.target.checked;
      state.catPage = 1;
      renderCategoryPage();
    });

    root.querySelector('#cat-sort-select')?.addEventListener('change', (e) => {
      state.catSort = e.target.value;
      state.catPage = 1;
      renderCategoryPage();
    });

    root.querySelectorAll('[data-cat-view]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.catView = btn.dataset.catView;
        renderCategoryPage();
      });
    });

    root.querySelectorAll('[data-rm-chip]').forEach((chip) => {
      chip.addEventListener('click', () => {
        const t = chip.dataset.rmChip;
        if (t === 'search') { state.catSearch = ''; document.getElementById('search-input').value = ''; }
        if (t === 'price') state.catPriceRange = 'all';
        if (t === 'brand') state.catBrands.delete(chip.dataset.rmVal);
        if (t === 'shipping') state.catOnlyFreeShipping = false;
        if (t === 'deals') state.catOnlyDeals = false;
        state.catPage = 1;
        renderCategoryPage();
      });
    });

    root.querySelectorAll('[data-cat-page]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const next = Number(btn.dataset.catPage);
        if (next >= 1 && next <= totalPages) {
          state.catPage = next;
          renderCategoryPage();
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      });
    });
  }

  // ==========================================================================
  // 5. FULL-PAGE "MONTE SEU PC" 8-STEP COMPATIBILITY CONFIGURATOR
  // ==========================================================================
  function getBuilderMetrics() {
    let totalPix = 0;
    let estimatedWatts = 0;
    let selectedCount = 0;

    pcBuilderSteps.forEach((step) => {
      const picked = state.builderSelected[step.key];
      if (picked) {
        totalPix += picked.pixPrice;
        estimatedWatts += picked.watts || 0;
        selectedCount += 1;
      }
    });

    const psuCapacity = state.builderSelected.psu ? state.builderSelected.psu.capacityWatts || 650 : 0;
    const wattageSafe = psuCapacity === 0 || psuCapacity >= estimatedWatts + 120;
    return { totalPix, estimatedWatts, psuCapacity, wattageSafe, selectedCount };
  }

  function getBuilderFpsEstimates() {
    const cpu = state.builderSelected.cpu;
    const gpu = state.builderSelected.gpu;
    if (!gpu || !gpu.fpsBase) return null;
    const cpuFactor = cpu && cpu.cpuFactor ? cpu.cpuFactor : 1.0;
    const resMult =
      state.builderFpsRes === '4k' ? 0.52 : state.builderFpsRes === '1440p' ? 0.78 : 1.0;
    const games = [
      { key: 'valorant', name: 'Valorant (Competitivo)', cpuWeight: 0.75, maxBar: 580 },
      { key: 'cs2', name: 'Counter-Strike 2 (Alto)', cpuWeight: 0.6, maxBar: 450 },
      { key: 'warzone', name: 'Call of Duty: Warzone', cpuWeight: 0.35, maxBar: 240 },
      { key: 'cyberpunk', name: 'Cyberpunk 2077 (DLSS/FSR)', cpuWeight: 0.2, maxBar: 180 }
    ];
    return games.map((g) => {
      const base = gpu.fpsBase[g.key] || 100;
      const cpuScale = 1 + (cpuFactor - 1) * g.cpuWeight;
      const fps = Math.max(30, Math.round(base * cpuScale * resMult));
      const pct = Math.min(100, Math.round((fps / g.maxBar) * 100));
      return { name: g.name, fps, pct };
    });
  }

  function renderBuilderPage() {
    const root = document.getElementById('builder-page-root');
    if (!root) return;

    const currentStep = pcBuilderSteps[state.builderStepIdx];
    const selectedCpu = state.builderSelected.cpu;

    // Auto-filter motherboards by selected CPU socket!
    let stepItems = currentStep.items;
    let compatNote = 'Todas as peças verificadas';
    if (currentStep.key === 'mobo' && selectedCpu) {
      stepItems = currentStep.items.filter((m) => m.socket === selectedCpu.socket);
      compatNote = `Compatível com Socket ${selectedCpu.socket} (${selectedCpu.brand}) ✓`;
    } else if (currentStep.key === 'psu') {
      const m = getBuilderMetrics();
      compatNote = `Consumo estimado do setup: ~${m.estimatedWatts}W`;
    }

    const metrics = getBuilderMetrics();
    const fpsList = getBuilderFpsEstimates();
    const installment12 = metrics.totalPix / 0.85 / 12;
    const loadPct = metrics.psuCapacity
      ? Math.min(100, Math.round((metrics.estimatedWatts / metrics.psuCapacity) * 100))
      : 0;

    root.innerHTML = `
      <nav class="breadcrumb" aria-label="Breadcrumb">
        <a href="#/">Início</a>
        <span>/</span>
        <span class="breadcrumb__current">Monte Seu PC</span>
      </nav>

      <div class="category-head builder-head-mascot">
        <div class="builder-head-mascot__left">
          <img
            src="assets/pichau/pichau_bird_3d_builder.webp"
            alt="Mascote 3D da Pichau segurando um PC Gamer RGB"
            class="builder-head-mascot__img"
          />
          <div>
            <span class="pombo-seal" style="margin-bottom: 10px;">
              <img src="assets/pichau/pichau-pombo-red.webp" alt="" width="18" height="20" />
              Montagem Oficial Pichau • BIOS Atualizada
            </span>
            <h1 class="category-head__title">Monte Seu PC Sob Medida</h1>
            <p class="category-head__meta">
              Selecione peça por peça com trava de socket, consumo em Watts e estimativa de FPS ao vivo
            </p>
          </div>
        </div>
        <div style="display: flex; gap: 10px; flex-wrap: wrap;">
          <button type="button" class="btn-secondary" id="builder-share-btn" style="font-size: 13px;">Compartilhar Setup</button>
          <button type="button" class="btn-secondary" id="builder-reset-btn" style="font-size: 13px;">Limpar peças</button>
        </div>
      </div>

      <!-- 8-Step Interactive Stepper -->
      <div class="builder-stepper-hint" aria-hidden="true">
        <span>Etapa <strong>${state.builderStepIdx + 1}</strong> de ${pcBuilderSteps.length} • ${currentStep.title}</span>
        <span>Deslize para navegar ↔</span>
      </div>
      <div class="builder-stepper" role="tablist" aria-label="Etapas de montagem do PC">
        ${pcBuilderSteps
          .map((step, idx) => {
            const isCurrent = idx === state.builderStepIdx;
            const isDone = Boolean(state.builderSelected[step.key]);
            return `
              <button
                type="button"
                class="step-pill ${isCurrent ? 'is-active' : ''} ${isDone ? 'is-done' : ''}"
                data-builder-goto="${idx}"
                role="tab"
                aria-selected="${isCurrent}"
              >
                <span class="step-pill__num">${idx + 1}. ${isDone ? '✓' : ''}</span>
                <span class="step-pill__name">${step.title}</span>
              </button>
            `;
          })
          .join('')}
      </div>

      <div class="builder-page-grid">
        <!-- Main Component Picker -->
        <div class="builder-stage">
          <div class="builder-stage__head">
            <div>
              <h2 class="builder-stage__title">Etapa ${state.builderStepIdx + 1}: ${currentStep.title}</h2>
              <p class="builder-stage__sub">${currentStep.subtitle}</p>
            </div>
            <span class="compat-pill">${compatNote}</span>
          </div>

          <div class="builder-options-grid">
            ${stepItems
              .map((item) => {
                const isSelected =
                  state.builderSelected[currentStep.key] &&
                  state.builderSelected[currentStep.key].id === item.id;
                return `
                  <article class="part-card ${isSelected ? 'is-selected' : ''}">
                    <div class="part-card__media">
                      <img src="${item.image}" alt="${item.title}" />
                    </div>
                    <span class="part-card__brand">${item.brand}</span>
                    <h3 class="part-card__title">${item.title}</h3>
                    <p class="part-card__spec">${item.spec}</p>
                    <div class="part-card__foot">
                      <div>
                        <div class="part-card__price">${formatBRL(item.pixPrice)}</div>
                        <span style="font-size: 11px; color: var(--text-muted);">no PIX</span>
                      </div>
                      <button
                        type="button"
                        class="${isSelected ? 'btn-secondary' : 'btn-primary'}"
                        style="padding: 9px 16px; font-size: 13px;"
                        data-pick-part="${item.id}"
                      >
                        ${isSelected ? 'Selecionado ✓' : 'Selecionar'}
                      </button>
                    </div>
                  </article>
                `;
              })
              .join('')}
          </div>

          <div class="builder-nav-row">
            <button
              type="button"
              class="btn-secondary"
              id="builder-prev-step"
              ${state.builderStepIdx === 0 ? 'disabled style="opacity:0.45;cursor:not-allowed;"' : ''}
            >
              ← Etapa Anterior
            </button>

            <span style="font-size: 12.5px; color: var(--text-muted);">
              ${metrics.selectedCount} de ${pcBuilderSteps.length} peças selecionadas
            </span>

            ${
              state.builderStepIdx < pcBuilderSteps.length - 1
                ? `<button type="button" class="btn-primary" id="builder-next-step">Próxima Etapa →</button>`
                : `<button type="button" class="btn-primary" id="builder-finish-step">Concluir e Comprar ✓</button>`
            }
          </div>
        </div>

        <!-- Sticky Build Summary -->
        <aside class="build-summary" aria-label="Resumo do setup montado">
          <div class="build-summary__title">
            <span>Seu Setup Atual</span>
            <span class="product-card__pix-pill">${metrics.selectedCount}/${pcBuilderSteps.length}</span>
          </div>

          <div class="build-slots">
            ${pcBuilderSteps
              .map((step, idx) => {
                const picked = state.builderSelected[step.key];
                return `
                  <div class="build-slot ${idx === state.builderStepIdx ? 'is-current' : ''}" data-builder-goto="${idx}">
                    ${
                      picked
                        ? `<img src="${picked.image}" alt="" class="build-slot__thumb" />`
                        : `<div class="build-slot__thumb" style="display:flex;align-items:center;justify-content:center;font-size:11px;color:var(--text-muted);">—</div>`
                    }
                    <div class="build-slot__info">
                      <div class="build-slot__label">${step.title}</div>
                      <div class="build-slot__val">${picked ? picked.title : 'Clique para escolher'}</div>
                    </div>
                    <span class="build-slot__price">${picked ? formatBRL(picked.pixPrice) : ''}</span>
                  </div>
                `;
              })
              .join('')}
          </div>

          <!-- Live FPS Estimator -->
          <div class="fps-box" id="builder-fps-box">
            <div class="fps-box__head">
              <span class="fps-box__title">FPS Estimado em Jogos</span>
              <div class="fps-res-tabs" role="tablist" aria-label="Resolução de teste">
                ${['1080p', '1440p', '4k']
                  .map(
                    (res) => `
                  <button type="button" class="fps-res-btn ${state.builderFpsRes === res ? 'is-active' : ''}" data-fps-res="${res}">
                    ${res.toUpperCase()}
                  </button>
                `
                  )
                  .join('')}
              </div>
            </div>
            ${
              fpsList
                ? `<div class="fps-list">
                    ${fpsList
                      .map(
                        (item) => `
                      <div class="fps-row">
                        <div class="fps-row__top">
                          <span class="fps-row__game">${item.name}</span>
                          <span class="fps-row__val">${item.fps} FPS</span>
                        </div>
                        <div class="fps-bar">
                          <div class="fps-bar__fill" style="width: ${item.pct}%;"></div>
                        </div>
                      </div>
                    `
                      )
                      .join('')}
                  </div>`
                : `<p style="font-size: 12px; color: var(--text-muted);">Selecione uma Placa de Vídeo para calcular a performance estimada.</p>`
            }
          </div>

          <div class="wattage-box">
            <div class="wattage-box__row">
              <span>Consumo Estimado</span>
              <strong>${metrics.estimatedWatts}W ${metrics.psuCapacity ? `/ Fonte ${metrics.psuCapacity}W` : ''}</strong>
            </div>
            <div class="shipping-meter__track">
              <div class="shipping-meter__fill" style="width: ${loadPct}%; ${metrics.wattageSafe ? '' : 'background: var(--amber);'}"></div>
            </div>
            <div style="font-size: 11.5px; margin-top: 6px; color: ${metrics.wattageSafe ? 'var(--emerald-bright)' : 'var(--amber)'};">
              ${
                metrics.psuCapacity
                  ? metrics.wattageSafe
                    ? '✓ Energia estável com folga ideal para upgrades'
                    : '⚠ Recomendamos fonte de 850W para maior folga térmica'
                  : 'Selecione uma fonte para validar a potência'
              }
            </div>
          </div>

          <label class="assembly-toggle">
            <input type="checkbox" id="builder-assembly-cb" ${state.builderAssemblyFree ? 'checked' : ''} />
            <span><strong>Montagem Profissional Grátis</strong> (testado e atualizado)</span>
          </label>

          <div class="product-card__pricing" style="margin-bottom: 16px;">
            <div class="product-card__pix-row">
              <span class="builder-preview__price">${formatBRL(metrics.totalPix)}</span>
              <span class="product-card__pix-pill">no PIX</span>
            </div>
            <div class="builder-preview__sub">ou 12x de ${formatBRL(installment12)} sem juros</div>
          </div>

          <button type="button" class="btn-primary" id="builder-add-all-cart" style="width: 100%;" ${metrics.selectedCount === 0 ? 'disabled' : ''}>
            Adicionar Setup ao Carrinho
          </button>
        </aside>
      </div>
    `;

    // Bind Builder Events
    root.querySelectorAll('[data-builder-goto]').forEach((el) => {
      el.addEventListener('click', () => {
        state.builderStepIdx = Number(el.dataset.builderGoto);
        renderBuilderPage();
      });
    });

    root.querySelectorAll('[data-fps-res]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.builderFpsRes = btn.dataset.fpsRes;
        renderBuilderPage();
      });
    });

    root.querySelectorAll('[data-pick-part]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const picked = currentStep.items.find((i) => i.id === btn.dataset.pickPart);
        if (!picked) return;
        state.builderSelected[currentStep.key] = picked;

        // If CPU changed, auto-ensure Motherboard socket compatibility!
        if (currentStep.key === 'cpu') {
          const currentMobo = state.builderSelected.mobo;
          if (!currentMobo || currentMobo.socket !== picked.socket) {
            const matchMobo = pcBuilderSteps[1].items.find((m) => m.socket === picked.socket);
            state.builderSelected.mobo = matchMobo || null;
            showToast(`Placa-mãe ajustada para Socket ${picked.socket}`);
          }
        }
        savePersistedState();
        renderBuilderPage();
      });
    });

    root.querySelector('#builder-prev-step')?.addEventListener('click', () => {
      if (state.builderStepIdx > 0) {
        state.builderStepIdx -= 1;
        renderBuilderPage();
      }
    });

    root.querySelector('#builder-next-step')?.addEventListener('click', () => {
      if (state.builderStepIdx < pcBuilderSteps.length - 1) {
        state.builderStepIdx += 1;
        renderBuilderPage();
      }
    });

    const addFullSetupToCart = () => {
      const m = getBuilderMetrics();
      if (m.selectedCount === 0) return;
      const cpuName = state.builderSelected.cpu ? state.builderSelected.cpu.title.split(' (')[0] : 'CPU';
      const gpuName = state.builderSelected.gpu ? state.builderSelected.gpu.title.replace('ASUS ', '').replace('GeForce ', '') : 'Setup';
      addToCart({
        id: `custom-build-${Date.now()}`,
        title: `PC Custom Pichau (${cpuName} + ${gpuName}) • ${m.selectedCount} peças${state.builderAssemblyFree ? ' + Montagem Grátis' : ''}`,
        pixPrice: m.totalPix,
        image: state.builderSelected.case ? state.builderSelected.case.image : 'assets/pichau/pc_cv450.webp'
      });
      openOverlayElement(document.getElementById('cart-drawer'));
    };

    root.querySelector('#builder-add-all-cart')?.addEventListener('click', addFullSetupToCart);
    root.querySelector('#builder-finish-step')?.addEventListener('click', addFullSetupToCart);

    root.querySelector('#builder-assembly-cb')?.addEventListener('change', (e) => {
      state.builderAssemblyFree = e.target.checked;
      savePersistedState();
    });

    root.querySelector('#builder-share-btn')?.addEventListener('click', () => {
      const params = new URLSearchParams();
      pcBuilderSteps.forEach((step) => {
        if (state.builderSelected[step.key]) {
          params.set(step.key, state.builderSelected[step.key].id);
        }
      });
      const shareHash = `#/monte-seu-pc?${params.toString()}`;
      const base = window.location.href.split('#')[0];
      const fullUrl = `${base}${shareHash}`;
      window.history.replaceState(null, '', shareHash);
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(fullUrl).then(
          () => showToast('Link do seu setup copiado para a área de transferência!'),
          () => showToast('URL do setup atualizada na barra de endereço!')
        );
      } else {
        showToast('URL do setup atualizada na barra de endereço!');
      }
    });

    root.querySelector('#builder-reset-btn')?.addEventListener('click', () => {
      pcBuilderSteps.forEach((s) => { state.builderSelected[s.key] = null; });
      state.builderStepIdx = 0;
      savePersistedState();
      renderBuilderPage();
      showToast('Configuração limpa. Escolha seu processador para começar.');
    });

    if (window.innerWidth <= 1080) {
      const activePill = root.querySelector('.builder-stepper .step-pill.is-active');
      if (activePill && typeof activePill.scrollIntoView === 'function') {
        activePill.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
      }
    }
  }

  // ==========================================================================
  // 6. PRODUCT DETAIL PAGE (PDP) WITH SHIPPING CALCULATOR & RELATED ITEMS
  // ==========================================================================
  function getDefaultReviewsForProduct(p) {
    const base = [
      {
        author: 'Lucas M. — Curitiba/PR',
        rating: 5,
        date: 'Há 3 dias',
        text: `Produto chegou super bem embalado pela Pichau antes do prazo. Desempenho excelente na linha ${p.brand} e preço no PIX imbatível.`
      },
      {
        author: 'Fernanda S. — São Paulo/SP',
        rating: 5,
        date: 'Há 1 semana',
        text: `Acabamento impecável, exatamente como nas especificações (${p.sku}). Recomendo demais para quem busca qualidade sem dor de cabeça.`
      },
      {
        author: 'Gabriel T. — Joinville/SC',
        rating: 4,
        date: 'Há 2 semanas',
        text: `Excelente custo-benefício em ${p.categoryLabel}. A entrega expressa foi muito rápida e a nota fiscal já veio com garantia nacional.`
      }
    ];
    const custom = state.productReviews[p.id] || [];
    return [...custom, ...base];
  }

  function renderProductDetailPage(p) {
    const root = document.getElementById('product-page-root');
    if (!root) return;

    const isFav = state.favorites.has(p.id);
    const isCompared = state.compareIds.includes(p.id);
    const related = products
      .filter((item) => item.id !== p.id && (item.category === p.category || item.department === p.department))
      .slice(0, 4);

    const reviews = getDefaultReviewsForProduct(p);
    const totalReviewsCount = p.reviews + (state.productReviews[p.id]?.length || 0);
    const dist = [
      { stars: 5, pct: 84 },
      { stars: 4, pct: 12 },
      { stars: 3, pct: 3 },
      { stars: 2, pct: 1 },
      { stars: 1, pct: 0 }
    ];

    const warrantyText =
      p.category === 'gpu' || p.category === 'ssd' || p.category === 'ram'
        ? '36 meses de garantia oficial nacional'
        : '12 meses de garantia oficial nacional';

    root.innerHTML = `
      <nav class="breadcrumb" aria-label="Breadcrumb">
        <a href="#/">Início</a>
        <span>/</span>
        <a href="#/categoria/${p.department}">${categoryLabels[p.department] || p.categoryLabel}</a>
        <span>/</span>
        <a href="#/categoria/${p.category}">${p.categoryLabel}</a>
        <span>/</span>
        <span class="breadcrumb__current">${p.brand}</span>
      </nav>

      <div class="pdp-grid">
        <div class="pdp-gallery">
          <span class="product-badge ${p.badge.type === 'shipping' ? 'product-badge--shipping' : p.badge.type === 'bestseller' ? 'product-badge--bestseller' : 'product-badge--discount'}">${p.badge.text}</span>
          <img src="${p.image}" alt="${p.title}" />
        </div>

        <div class="pdp-info">
          <div class="pdp-meta-row">
            <span>Marca: <strong>${p.brand}</strong></span>
            <span>•</span>
            <span>SKU: <strong>${p.sku}</strong></span>
            <span class="pdp-stock-pill">Em estoque (${p.stock} un.) • Envio imediato</span>
          </div>

          <h1 class="pdp-title">${p.title}</h1>

          <div class="product-card__rating">
            <svg width="15" height="15" viewBox="0 0 24 24"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
            <strong>${p.rating.toFixed(1)}</strong>
            <span>(${totalReviewsCount} avaliações verificadas)</span>
          </div>

          <div class="pdp-price-card">
            <div class="product-card__old-price">de ${formatBRL(p.oldPrice)}</div>
            <div class="product-card__pix-row">
              <span class="product-card__price" style="font-size: 30px;">${formatBRL(p.pixPrice)}</span>
              <span class="product-card__pix-pill">15% OFF no PIX</span>
            </div>
            <div class="product-card__installments">
              ou <strong>${p.installments}x de ${formatBRL(p.installmentPrice)}</strong> sem juros no cartão
            </div>
          </div>

          <div style="display: flex; gap: 10px; flex-wrap: wrap; margin-bottom: 14px;">
            <button type="button" class="btn-primary" id="pdp-buy-now" style="flex: 1;">Comprar Agora</button>
            <button type="button" class="btn-secondary" data-add-cart="${p.id}">Adicionar ao Carrinho</button>
            <button type="button" class="btn-secondary" data-toggle-fav="${p.id}">
              ${isFav ? 'Favoritado ♥' : 'Favoritar'}
            </button>
            <button type="button" class="btn-secondary" data-toggle-compare="${p.id}">
              ${isCompared ? 'No Comparador ✓' : 'Comparar'}
            </button>
          </div>

          ${
            p.pichauUrl
              ? `<a href="${p.pichauUrl}" target="_blank" rel="noopener noreferrer" style="display:inline-flex;align-items:center;gap:6px;font-size:12.5px;color:var(--text-secondary);margin-bottom:14px;">Ver página oficial na Pichau ↗</a>`
              : ''
          }

          <ul class="qv-specs">
            ${p.specs.map((s) => `<li>${s}</li>`).join('')}
          </ul>

          <!-- Interactive CEP Shipping Calculator -->
          <div class="pdp-shipping-box">
            <div style="font-size: 13px; font-weight: 700; margin-bottom: 10px;">Calcular frete e prazo</div>
            <form id="pdp-cep-form" style="display: flex; gap: 8px;">
              <input type="text" id="pdp-cep-input" class="newsletter-form__input" value="${state.location.cep}" placeholder="01310-100" maxlength="9" style="height: 40px;" />
              <button type="submit" class="btn-secondary" style="height: 40px; padding: 0 16px;">Calcular</button>
            </form>
            <div class="shipping-quotes" id="pdp-shipping-quotes">
              <div class="shipping-quote-row">
                <span><strong>Expresso Pichau</strong> • ${state.location.city} (2 a 3 dias úteis)</span>
                <strong style="color: var(--emerald-bright);">${p.freeShipping || p.pixPrice >= 999 ? 'Grátis' : 'R$ 24,90'}</strong>
              </div>
              <div class="shipping-quote-row">
                <span><strong>SEDEX Correios</strong> • ${state.location.city} (1 a 2 dias úteis)</span>
                <strong>R$ 39,90</strong>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Technical Specifications Table + Customer Reviews -->
      <div class="pdp-sections">
        <section class="pdp-panel" aria-label="Especificações técnicas">
          <h2 class="pdp-panel__title">Especificações Técnicas</h2>
          <table class="specs-table">
            <tbody>
              <tr><th>Marca</th><td>${p.brand}</td></tr>
              <tr><th>Modelo / SKU</th><td>${p.sku}</td></tr>
              <tr><th>Categoria</th><td>${p.categoryLabel}</td></tr>
              <tr><th>Disponibilidade</th><td style="color: var(--emerald-bright);">Pronta entrega (${p.stock} unidades)</td></tr>
              <tr><th>Garantia</th><td>${warrantyText}</td></tr>
              <tr><th>Envio</th><td>${p.freeShipping ? 'Frete Grátis Expresso' : 'Expresso Pichau / SEDEX'} • Joinville/SC</td></tr>
              ${p.specs
                .map((sp, i) => `<tr><th>Destaque ${i + 1}</th><td>${sp}</td></tr>`)
                .join('')}
            </tbody>
          </table>
        </section>

        <section class="pdp-panel" aria-label="Avaliações de clientes">
          <h2 class="pdp-panel__title">Avaliações de Clientes (${totalReviewsCount})</h2>
          <div class="reviews-summary">
            <div class="reviews-score">
              <div class="reviews-score__num">${p.rating.toFixed(1)}</div>
              <div class="reviews-score__stars" aria-label="${p.rating.toFixed(1)} de 5 estrelas">★★★★★</div>
              <div style="font-size: 12px; color: var(--text-muted);">${totalReviewsCount} avaliações</div>
            </div>
            <div class="reviews-bars">
              ${dist
                .map(
                  (d) => `
                <div class="rating-bar-row">
                  <span>${d.stars}★</span>
                  <div class="rating-bar-track"><div class="rating-bar-fill" style="width: ${d.pct}%;"></div></div>
                  <span>${d.pct}%</span>
                </div>
              `
                )
                .join('')}
            </div>
          </div>

          <div class="reviews-list">
            ${reviews
              .map(
                (rev) => `
              <article class="review-card">
                <div class="review-card__head">
                  <div>
                    <span class="review-card__author">${rev.author}</span>
                    <span class="review-card__badge" style="margin-left: 8px;">✓ Compra verificada</span>
                  </div>
                  <span style="font-size: 12px; color: var(--amber);">${'★'.repeat(rev.rating)}${'☆'.repeat(5 - rev.rating)} <span style="color: var(--text-muted); margin-left: 4px;">${rev.date}</span></span>
                </div>
                <p class="review-card__text">${rev.text}</p>
              </article>
            `
              )
              .join('')}
          </div>

          <form class="review-form" id="pdp-review-form">
            <div style="font-size: 13px; font-weight: 700;">Deixe sua avaliação</div>
            <div class="review-form__row">
              <input type="text" id="rev-author" class="newsletter-form__input" value="${state.user ? state.user.name : ''}" placeholder="Seu nome e cidade" required style="height: 38px;" />
              <select id="rev-rating" class="sort-select" style="height: 38px;">
                <option value="5">★★★★★ (5)</option>
                <option value="4">★★★★☆ (4)</option>
                <option value="3">★★★☆☆ (3)</option>
              </select>
            </div>
            <input type="text" id="rev-text" class="newsletter-form__input" placeholder="Conte sua experiência com o hardware..." required style="height: 38px;" />
            <button type="submit" class="btn-secondary" style="justify-self: start; padding: 8px 16px; font-size: 13px;">Publicar Avaliação</button>
          </form>
        </section>
      </div>

      ${
        related.length
          ? `
        <section class="section" style="padding-bottom: 0;">
          <div class="section-header">
            <h2 class="section-title">Produtos Relacionados</h2>
            <a href="#/categoria/${p.category}" class="btn-secondary" style="padding: 8px 14px; font-size: 13px;">Ver todos em ${p.categoryLabel} →</a>
          </div>
          <div class="product-grid">
            ${related.map(createProductCardHTML).join('')}
          </div>
        </section>
      `
          : ''
      }
    `;

    root.querySelector('#pdp-buy-now')?.addEventListener('click', () => {
      addToCart(p);
      navigateTo('#/checkout');
    });

    root.querySelector('#pdp-cep-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const cepVal = root.querySelector('#pdp-cep-input').value.trim() || state.location.cep;
      state.location.cep = cepVal;
      savePersistedState();
      syncHeaderUser();
      showToast(`Frete recalculado para o CEP ${cepVal}`);
      renderProductDetailPage(p);
    });

    root.querySelector('#pdp-review-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const author = root.querySelector('#rev-author').value.trim();
      const rating = Number(root.querySelector('#rev-rating').value) || 5;
      const text = root.querySelector('#rev-text').value.trim();
      if (!author || !text) return;
      if (!state.productReviews[p.id]) state.productReviews[p.id] = [];
      state.productReviews[p.id].unshift({ author, rating, date: 'Agora mesmo', text });
      savePersistedState();
      showToast('Avaliação publicada com sucesso!');
      renderProductDetailPage(p);
    });
  }

  // ==========================================================================
  // 6B. SIDE-BY-SIDE PRODUCT COMPARATOR (Up to 3 Products)
  // ==========================================================================
  function toggleCompare(id) {
    const idx = state.compareIds.indexOf(id);
    if (idx !== -1) {
      state.compareIds.splice(idx, 1);
      showToast('Produto removido do comparador');
    } else {
      if (state.compareIds.length >= 3) {
        showToast('Máximo de 3 produtos no comparador. Remova um item primeiro.');
        return;
      }
      state.compareIds.push(id);
      showToast(`Adicionado ao comparador (${state.compareIds.length}/3)`);
    }
    savePersistedState();
    updateCompareTray();
    if (state.route.page === 'home') {
      renderDailyDeals();
      renderHomeCatalog();
    } else if (state.route.page === 'category') {
      renderCategoryPage();
    } else if (state.route.page === 'product') {
      const p = getProductById(state.route.param);
      if (p) renderProductDetailPage(p);
    }
  }

  function updateCompareTray() {
    const tray = document.getElementById('compare-tray');
    if (!tray) return;
    const items = state.compareIds.map(getProductById).filter(Boolean);
    if (items.length === 0) {
      tray.classList.remove('is-open');
      tray.innerHTML = '';
      return;
    }
    tray.classList.add('is-open');
    tray.innerHTML = `
      <div class="compare-tray__thumbs">
        ${items.map((p) => `<img src="${p.image}" alt="${p.title}" class="compare-tray__thumb" title="${p.title}" />`).join('')}
      </div>
      <span style="font-size: 12.5px; font-weight: 700;">Comparar (${items.length}/3)</span>
      <button type="button" class="btn-primary" id="open-compare-modal-btn" style="padding: 7px 14px; font-size: 12.5px;">Ver Tabela</button>
      <button type="button" class="cart-item__remove" id="clear-compare-btn" aria-label="Limpar comparador">Limpar</button>
    `;

    tray.querySelector('#open-compare-modal-btn')?.addEventListener('click', openCompareModal);
    tray.querySelector('#clear-compare-btn')?.addEventListener('click', () => {
      state.compareIds = [];
      savePersistedState();
      updateCompareTray();
      if (state.route.page === 'home') { renderDailyDeals(); renderHomeCatalog(); }
      else if (state.route.page === 'category') renderCategoryPage();
    });
  }

  function openCompareModal() {
    const body = document.getElementById('compare-products-body');
    const modal = document.getElementById('compare-products-modal');
    if (!body || !modal) return;
    const items = state.compareIds.map(getProductById).filter(Boolean);
    if (items.length === 0) return;

    const lowestPix = Math.min(...items.map((i) => i.pixPrice));

    body.innerHTML = `
      <div class="compare-table-wrap">
        <table class="compare-table">
          <thead>
            <tr>
              <th>Produto</th>
              ${items
                .map(
                  (p) => `
                <td class="compare-col-head">
                  <img src="${p.image}" alt="${p.title}" />
                  <a href="#/produto/${p.id}" style="font-weight: 700; display: block; margin-bottom: 8px;" data-close-all>${p.title}</a>
                  <button type="button" class="cart-item__remove" data-toggle-compare="${p.id}" data-refresh-compare>Remover</button>
                </td>
              `
                )
                .join('')}
            </tr>
          </thead>
          <tbody>
            <tr>
              <th>Preço no PIX</th>
              ${items
                .map(
                  (p) => `
                <td>
                  <strong style="font-size: 17px; color: var(--emerald-bright);">${formatBRL(p.pixPrice)}</strong>
                  ${p.pixPrice === lowestPix && items.length > 1 ? '<span class="product-card__pix-pill" style="margin-left: 6px;">Melhor Preço</span>' : ''}
                </td>
              `
                )
                .join('')}
            </tr>
            <tr>
              <th>Parcelamento</th>
              ${items.map((p) => `<td>${p.installments}x de ${formatBRL(p.installmentPrice)} sem juros</td>`).join('')}
            </tr>
            <tr>
              <th>Marca / SKU</th>
              ${items.map((p) => `<td><strong>${p.brand}</strong> • ${p.sku}</td>`).join('')}
            </tr>
            <tr>
              <th>Avaliação</th>
              ${items.map((p) => `<td>★ <strong>${p.rating.toFixed(1)}</strong> (${p.reviews} avaliações)</td>`).join('')}
            </tr>
            <tr>
              <th>Frete</th>
              ${items.map((p) => `<td>${p.freeShipping ? '<strong style="color:var(--emerald-bright);">Frete Grátis</strong>' : 'Expresso Pichau'}</td>`).join('')}
            </tr>
            <tr>
              <th>Especificações</th>
              ${items
                .map(
                  (p) => `<td><ul style="padding-left: 16px; display: grid; gap: 4px; color: var(--text-secondary);">${p.specs.map((s) => `<li>${s}</li>`).join('')}</ul></td>`
                )
                .join('')}
            </tr>
            <tr>
              <th>Ação</th>
              ${items
                .map(
                  (p) => `<td><button type="button" class="btn-primary" style="width: 100%; padding: 9px 12px; font-size: 13px;" data-add-cart="${p.id}">Comprar</button></td>`
                )
                .join('')}
            </tr>
          </tbody>
        </table>
      </div>
    `;

    openOverlayElement(modal);
  }

  // ==========================================================================
  // 7. DEDICATED CHECKOUT PAGE
  // ==========================================================================
  function generatePixQrSVG(seedStr) {
    const size = 21;
    let hash = 2166136261;
    for (let i = 0; i < seedStr.length; i += 1) {
      hash ^= seedStr.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    const isFinder = (r, c) =>
      (r < 7 && c < 7) || (r < 7 && c >= size - 7) || (r >= size - 7 && c < 7);
    const finderBit = (r, c) => {
      const lr = r >= size - 7 ? r - (size - 7) : r;
      const lc = c >= size - 7 ? c - (size - 7) : c;
      if (lr === 0 || lr === 6 || lc === 0 || lc === 6) return true;
      if (lr >= 2 && lr <= 4 && lc >= 2 && lc <= 4) return true;
      return false;
    };
    const rects = [];
    for (let r = 0; r < size; r += 1) {
      for (let c = 0; c < size; c += 1) {
        if (r >= 8 && r <= 12 && c >= 8 && c <= 12) continue; // center logo badge
        let on = false;
        if (isFinder(r, c)) {
          on = finderBit(r, c);
        } else if (r === 6 || c === 6) {
          on = (r + c) % 2 === 0;
        } else {
          hash = Math.imul(hash ^ (r * 31 + c * 17), 2246822519) >>> 0;
          on = (hash & 3) !== 0 && (hash % 5) < 3;
        }
        if (on) rects.push(`<rect x="${c * 8 + 4}" y="${r * 8 + 4}" width="8" height="8" rx="1.2" fill="#0A0D16"/>`);
      }
    }
    return `
      <svg viewBox="0 0 ${size * 8 + 8} ${size * 8 + 8}" width="160" height="160" role="img" aria-label="QR Code PIX do pedido ${seedStr}">
        <rect width="100%" height="100%" fill="#FFFFFF"/>
        ${rects.join('')}
        <rect x="68" y="68" width="40" height="40" rx="8" fill="#E11D38"/>
        <text x="88" y="93" text-anchor="middle" fill="#FFFFFF" font-family="Plus Jakarta Sans, sans-serif" font-weight="800" font-size="14">PIX</text>
      </svg>
    `;
  }

  function renderCheckoutPage() {
    const root = document.getElementById('checkout-page-root');
    if (!root) return;

    if (state.checkoutConfirmedOrder) {
      const ord = state.checkoutConfirmedOrder;
      const isPix = ord.method.startsWith('PIX');
      const pixPayload = `00020126580014br.gov.bcb.pix0136pichau-demo-${ord.code.toLowerCase()}520400005303986540${ord.total.toFixed(2)}5802BR5917PICHAU INFORMATICA6009JOINVILLE62140510${ord.code.replace(/[^A-Z0-9]/g, '')}6304A1F9`;

      root.innerHTML = `
        <div class="order-confirmed">
          <div style="display: flex; align-items: center; justify-content: center; gap: 10px; margin-bottom: 14px;">
            <span class="pombo-seal">
              <img src="assets/pichau/pichau-pombo-red.webp" alt="" width="18" height="20" />
              Pedido Confirmado • Pichau Oficial
            </span>
          </div>
          <h1 class="category-head__title" style="margin-bottom: 10px;">Obrigado pela compra!</h1>
          <p style="color: var(--text-secondary); margin-bottom: 14px;">
            Seu pedido simulado <strong>#${ord.code}</strong> foi registrado para <strong>${ord.buyerName || 'Cliente Demo'}</strong> em <strong>${ord.address ? `${ord.address}, ` : ''}${ord.city} (${ord.cep})</strong>.
          </p>
          <p style="font-size: 15px; color: var(--emerald-bright); font-weight: 700; margin-bottom: 16px;">
            Total: ${formatBRL(ord.total)} (${ord.method})
          </p>

          ${
            isPix
              ? `
            <div class="pix-box">
              <div style="font-size: 13px; font-weight: 700; color: var(--emerald-bright);">Escaneie o QR Code ou copie o código PIX</div>
              <div style="font-size: 12px; color: var(--text-muted); margin-top: 2px;">Aprovação instantânea • Válido por 30 minutos (modo demonstração)</div>
              <div class="pix-qr-wrap">
                ${generatePixQrSVG(ord.code)}
              </div>
              <div class="pix-code-row">
                <input type="text" class="pix-code-input" id="pix-payload-input" value="${pixPayload}" readonly aria-label="Código Pix Copia e Cola" />
                <button type="button" class="btn-primary" id="copy-pix-btn" style="padding: 9px 14px; font-size: 12.5px;">Copiar PIX</button>
              </div>
            </div>
          `
              : ''
          }

          <div style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap;">
            <a href="#/rastreio/${ord.code}" class="btn-primary">Rastrear Pedido →</a>
            <a href="#/conta" class="btn-secondary">Ver em Meus Pedidos</a>
            <a href="#/" class="btn-secondary">Voltar para a Home</a>
          </div>
        </div>
      `;

      root.querySelector('#copy-pix-btn')?.addEventListener('click', () => {
        const inp = root.querySelector('#pix-payload-input');
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(pixPayload).then(
            () => showToast('Código Pix Copia e Cola copiado!'),
            () => {
              inp?.select();
              showToast('Código PIX selecionado para cópia!');
            }
          );
        } else {
          inp?.select();
          showToast('Código PIX selecionado para cópia!');
        }
      });
      return;
    }

    if (state.cart.length === 0) {
      root.innerHTML = `
        <div class="order-confirmed">
          <img src="assets/pichau/pichau-pombo-red.webp" alt="" width="44" height="48" style="margin: 0 auto 14px; display: block; opacity: 0.9;" />
          <h1 class="category-head__title" style="margin-bottom: 10px;">Seu carrinho está vazio</h1>
          <p style="color: var(--text-secondary); margin-bottom: 22px;">Adicione hardware, periféricos ou monte seu PC antes de ir para o checkout.</p>
          <div style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap;">
            <a href="#/categoria/all" class="btn-primary">Explorar Catálogo</a>
            <a href="#/monte-seu-pc" class="btn-secondary">Monte Seu PC</a>
          </div>
        </div>
      `;
      return;
    }

    // Pre-fill buyer name/email from logged-in account if empty
    if (!state.checkoutBuyer.name && state.user?.name) state.checkoutBuyer.name = state.user.name;
    if (!state.checkoutBuyer.email && state.user?.email) state.checkoutBuyer.email = state.user.email;

    const subtotalPix = state.cart.reduce((sum, item) => sum + item.pixPrice * item.qty, 0);
    const couponDiscount = state.couponApplied ? subtotalPix * 0.05 : 0;
    const finalPix = Math.max(0, subtotalPix - couponDiscount);
    const cardTotal = finalPix / 0.85;
    const displayTotal = state.checkoutPayment === 'pix' ? finalPix : cardTotal;

    root.innerHTML = `
      <nav class="breadcrumb" aria-label="Breadcrumb">
        <a href="#/">Início</a>
        <span>/</span>
        <span class="breadcrumb__current">Finalizar Pedido</span>
      </nav>

      <div class="category-head">
        <div>
          <h1 class="category-head__title">Checkout Seguro</h1>
          <p class="category-head__meta">Ambiente protegido SSL 256-bit • Envio expresso direto de Joinville/SC</p>
        </div>
        <span class="pombo-seal">
          <img src="assets/pichau/pichau-pombo-red.webp" alt="" width="18" height="20" />
          Garantia Oficial Pichau
        </span>
      </div>

      <div class="checkout-grid">
        <div>
          <div class="checkout-card">
            <div style="display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap;">
              <h2 class="checkout-card__title" style="margin-bottom: 0;">1. Dados do Comprador e Entrega</h2>
              <button type="button" class="btn-secondary" id="checkout-demo-fill" style="padding: 6px 12px; font-size: 12px;">Preencher Dados Demo</button>
            </div>
            <div class="checkout-form-grid">
              <div class="builder-field">
                <label for="chk-name">Nome completo</label>
                <input type="text" id="chk-name" class="newsletter-form__input" value="${state.checkoutBuyer.name}" placeholder="Ex: Rafael Ropelato" style="width: 100%; height: 40px;" />
              </div>
              <div class="builder-field">
                <label for="chk-email">E-mail</label>
                <input type="email" id="chk-email" class="newsletter-form__input" value="${state.checkoutBuyer.email}" placeholder="voce@email.com.br" style="width: 100%; height: 40px;" />
              </div>
              <div class="builder-field">
                <label for="chk-cpf">CPF (demo)</label>
                <input type="text" id="chk-cpf" class="newsletter-form__input" value="${state.checkoutBuyer.cpf}" placeholder="000.000.000-00" style="width: 100%; height: 40px;" />
              </div>
              <div class="builder-field">
                <label for="chk-cep">CEP / Cidade</label>
                <input type="text" id="chk-cep" class="newsletter-form__input" value="${state.location.cep} — ${state.location.city}" readonly style="width: 100%; height: 40px; opacity: 0.85;" />
              </div>
              <div class="builder-field">
                <label for="chk-street">Rua / Avenida</label>
                <input type="text" id="chk-street" class="newsletter-form__input" value="${state.checkoutBuyer.street}" placeholder="Av. Paulista" style="width: 100%; height: 40px;" />
              </div>
              <div class="builder-field">
                <label for="chk-number">Número / Complemento</label>
                <input type="text" id="chk-number" class="newsletter-form__input" value="${state.checkoutBuyer.number}" placeholder="1000, Apto 42" style="width: 100%; height: 40px;" />
              </div>
            </div>
            <div class="shipping-quote-row" style="margin-top: 14px;">
              <span><strong>Expresso Pichau</strong> • ${state.location.city} (2 a 3 dias úteis)</span>
              <strong style="color: var(--emerald-bright);">${finalPix >= 999 ? 'Frete Grátis' : 'R$ 24,90'}</strong>
            </div>
          </div>

          <div class="checkout-card">
            <h2 class="checkout-card__title">2. Forma de Pagamento</h2>
            <div class="pay-methods">
              <button type="button" class="pay-method ${state.checkoutPayment === 'pix' ? 'is-active' : ''}" data-pay-method="pix">
                <div style="font-weight: 700; margin-bottom: 4px; color: var(--emerald-bright);">PIX (15% OFF)</div>
                <div style="font-size: 12.5px; color: var(--text-secondary);">QR Code + Copia e Cola • ${formatBRL(finalPix)}</div>
              </button>
              <button type="button" class="pay-method ${state.checkoutPayment === 'card' ? 'is-active' : ''}" data-pay-method="card">
                <div style="font-weight: 700; margin-bottom: 4px;">Cartão de Crédito</div>
                <div style="font-size: 12.5px; color: var(--text-secondary);">Até 12x de ${formatBRL(cardTotal / 12)} sem juros</div>
              </button>
            </div>
          </div>
        </div>

        <aside class="checkout-card">
          <h2 class="checkout-card__title">Resumo do Pedido (${state.cart.reduce((s, i) => s + i.qty, 0)} itens)</h2>
          <div style="margin-bottom: 16px;">
            ${state.cart
              .map(
                (item) => `
              <div class="cart-item">
                <img src="${item.image}" alt="${item.title}" class="cart-item__img" />
                <div class="cart-item__info">
                  <div class="cart-item__title">${item.title}</div>
                  <div class="cart-item__price">${item.qty}x ${formatBRL(item.pixPrice)}</div>
                </div>
              </div>
            `
              )
              .join('')}
          </div>

          <div class="summary-line">
            <span>Subtotal no PIX</span>
            <span>${formatBRL(subtotalPix)}</span>
          </div>
          ${
            state.couponApplied
              ? `<div class="summary-line" style="color: var(--emerald-bright);"><span>Cupom PICHAU5 (5%)</span><span>− ${formatBRL(couponDiscount)}</span></div>`
              : ''
          }
          <div class="summary-line summary-line--total">
            <span>Total (${state.checkoutPayment === 'pix' ? 'PIX' : 'Cartão 12x'})</span>
            <strong>${formatBRL(displayTotal)}</strong>
          </div>

          <button type="button" class="btn-primary" id="confirm-checkout-btn" style="width: 100%;">
            ${state.checkoutPayment === 'pix' ? 'Gerar QR Code PIX e Confirmar' : 'Confirmar Pedido no Cartão'}
          </button>
        </aside>
      </div>
    `;

    const captureBuyerInputs = () => {
      state.checkoutBuyer = {
        name: root.querySelector('#chk-name')?.value.trim() || '',
        email: root.querySelector('#chk-email')?.value.trim() || '',
        cpf: root.querySelector('#chk-cpf')?.value.trim() || '',
        street: root.querySelector('#chk-street')?.value.trim() || '',
        number: root.querySelector('#chk-number')?.value.trim() || ''
      };
    };

    root.querySelector('#checkout-demo-fill')?.addEventListener('click', () => {
      state.checkoutBuyer = {
        name: state.user?.name || 'Visitante Gamer',
        email: state.user?.email || 'gamer@pichau-demo.com.br',
        cpf: '123.456.789-00',
        street: 'Av. Paulista',
        number: '1578, Apto 12'
      };
      renderCheckoutPage();
      showToast('Dados de demonstração preenchidos!');
    });

    root.querySelectorAll('[data-pay-method]').forEach((btn) => {
      btn.addEventListener('click', () => {
        captureBuyerInputs();
        state.checkoutPayment = btn.dataset.payMethod;
        renderCheckoutPage();
      });
    });

    root.querySelector('#confirm-checkout-btn')?.addEventListener('click', () => {
      captureBuyerInputs();
      const now = new Date();
      const dateStr = now.toLocaleDateString('pt-BR');
      const addr = [state.checkoutBuyer.street, state.checkoutBuyer.number].filter(Boolean).join(', ');
      const newOrder = {
        code: `PCH-2026-${Math.floor(1000 + Math.random() * 9000)}`,
        date: dateStr,
        total: displayTotal,
        method: state.checkoutPayment === 'pix' ? 'PIX à vista' : 'Cartão 12x sem juros',
        buyerName: state.checkoutBuyer.name || state.user?.name || 'Visitante Gamer',
        address: addr,
        city: state.location.city,
        cep: state.location.cep,
        stage: 1,
        items: state.cart.map((i) => ({ ...i }))
      };
      state.orders.unshift(newOrder);
      state.checkoutConfirmedOrder = newOrder;
      state.cart = [];
      state.couponApplied = false;
      savePersistedState();
      updateCartUI();
      renderCheckoutPage();
      showToast(`Pedido #${newOrder.code} confirmado!`);
    });
  }

  // ==========================================================================
  // 7B. INTERACTIVE BEFORE / AFTER CASE STUDY PAGE (#/antes-depois)
  // ==========================================================================
  function renderComparePage() {
    const root = document.getElementById('compare-page-root');
    if (!root) return;

    root.innerHTML = `
      <nav class="breadcrumb" aria-label="Breadcrumb">
        <a href="#/">Início</a>
        <span>/</span>
        <span class="breadcrumb__current">Antes × Depois (Case Study UI/UX)</span>
      </nav>

      <div class="category-head">
        <div>
          <h1 class="category-head__title">Reimaginação Pichau: Antes × Depois</h1>
          <p class="category-head__meta">
            Arraste o controle abaixo para comparar o layout original com a nova proposta focada em conforto ocular, hierarquia visual e escaneabilidade.
          </p>
        </div>
        <div style="display: flex; gap: 10px; flex-wrap: wrap;">
          <a href="#/" class="btn-primary" style="font-size: 13px;">Explorar Nova Home</a>
          <a href="#/monte-seu-pc" class="btn-secondary" style="font-size: 13px;">Testar Monte Seu PC →</a>
        </div>
      </div>

      <!-- Interactive Comparison Slider -->
      <div class="compare-stage" id="compare-stage">
        <div class="compare-layer compare-layer--after">
          <img src="assets/pichau/compare-after.webp" alt="Nova homepage reimaginada da Pichau em dark mode midnight-slate" />
        </div>
        <div class="compare-layer compare-layer--before" id="compare-before-layer">
          <img src="assets/pichau/compare-before.webp" alt="Homepage original da Pichau com banners promocionais densos" />
        </div>

        <span class="compare-tag compare-tag--before">ANTES • Site Original</span>
        <span class="compare-tag compare-tag--after">DEPOIS • Reimaginação UI/UX</span>

        <div class="compare-divider" id="compare-divider"></div>
        <div class="compare-handle" id="compare-handle" aria-hidden="true">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4">
            <path d="m9 18-6-6 6-6"/><path d="m15 6 6 6-6 6"/>
          </svg>
        </div>
        <input
          type="range"
          min="0"
          max="100"
          value="50"
          class="compare-range"
          id="compare-range"
          aria-label="Comparar site original e redesign"
        />
      </div>

      <!-- 4 Pillars of the Redesign -->
      <div class="pillars-grid">
        <article class="pillar-card">
          <span class="pillar-card__num">01 • CONFORTO OCULAR</span>
          <h2 class="pillar-card__title">Dark Mode Real + White Mode</h2>
          <p class="pillar-card__desc">
            Substituímos o cinza chapado (#222) por superfícies em <em>midnight slate</em> (#0A0D16 / #121726) com bordas sutis e adicionamos alternância nativa para modo claro (White Mode) sem flash visual.
          </p>
        </article>
        <article class="pillar-card">
          <span class="pillar-card__num">02 • FOTOGRAFIA</span>
          <h2 class="pillar-card__title">Zero Quadrados Brancos</h2>
          <p class="pillar-card__desc">
            Todos os 21 produtos oficiais da Pichau tiveram o fundo branco removido com anti-aliasing suave, flutuando sobre palcos radiais que se adaptam ao tema escuro e claro.
          </p>
        </article>
        <article class="pillar-card">
          <span class="pillar-card__num">03 • ESCANEABILIDADE</span>
          <h2 class="pillar-card__title">Hierarquia de Preço PIX</h2>
          <p class="pillar-card__desc">
            Eliminamos o excesso de selos concorrendo por atenção. Cada card traz leitura instantânea: título em 2 linhas, avaliação, preço original discreto e destaque em verde esmeralda para o PIX.
          </p>
        </article>
        <article class="pillar-card">
          <span class="pillar-card__num">04 • JORNADA COMPLETA</span>
          <h2 class="pillar-card__title">Catálogo &amp; Monte Seu PC</h2>
          <p class="pillar-card__desc">
            Menu lateral de Departamentos limpo, página de categoria com filtros e paginação real, página de produto (PDP) com frete por CEP e configurador Monte Seu PC em 8 etapas com trava de socket e consumo em Watts.
          </p>
        </article>
      </div>
    `;

    const range = root.querySelector('#compare-range');
    const beforeLayer = root.querySelector('#compare-before-layer');
    const divider = root.querySelector('#compare-divider');
    const handle = root.querySelector('#compare-handle');

    const updateSplit = (val) => {
      const pct = Math.max(0, Math.min(100, Number(val)));
      beforeLayer.style.clipPath = `inset(0 ${100 - pct}% 0 0)`;
      divider.style.left = `${pct}%`;
      handle.style.left = `${pct}%`;
    };

    range.addEventListener('input', (e) => updateSplit(e.target.value));
    updateSplit(50);
  }

  // ==========================================================================
  // 7C. MINHA CONTA PAGE (#/conta) — Demo Login, Orders, Favorites, Address
  // ==========================================================================
  function renderAccountPage() {
    const root = document.getElementById('account-page-root');
    if (!root) return;

    if (!state.user) {
      root.innerHTML = `
        <nav class="breadcrumb" aria-label="Breadcrumb">
          <a href="#/">Início</a>
          <span>/</span>
          <span class="breadcrumb__current">Minha Conta</span>
        </nav>

        <div class="order-confirmed" style="text-align: left; max-width: 480px;">
          <h1 class="category-head__title" style="margin-bottom: 8px; font-size: 24px;">Acesse sua conta Pichau</h1>
          <p style="font-size: 13.5px; color: var(--text-secondary); margin-bottom: 20px;">
            Acompanhe seus pedidos, gerencie favoritos salvos e mantenha seu endereço sincronizado no navegador.
          </p>
          <form id="demo-login-form" style="display: grid; gap: 14px;">
            <div class="builder-field">
              <label for="login-name">Nome</label>
              <input type="text" id="login-name" class="newsletter-form__input" placeholder="Ex: Rafael Ropelato" required style="width: 100%;" />
            </div>
            <div class="builder-field">
              <label for="login-email">E-mail</label>
              <input type="email" id="login-email" class="newsletter-form__input" placeholder="voce@email.com.br" required style="width: 100%;" />
            </div>
            <button type="submit" class="btn-primary" style="width: 100%;">Entrar na Conta</button>
            <button type="button" class="btn-secondary" id="quick-demo-login" style="width: 100%;">Entrar com Conta Visitante Demo</button>
          </form>
        </div>
      `;

      root.querySelector('#demo-login-form')?.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = root.querySelector('#login-name').value.trim();
        const email = root.querySelector('#login-email').value.trim();
        if (!name || !email) return;
        state.user = { name, email };
        savePersistedState();
        syncHeaderUser();
        renderAccountPage();
        showToast(`Bem-vindo, ${name.split(' ')[0]}!`);
      });

      root.querySelector('#quick-demo-login')?.addEventListener('click', () => {
        state.user = { name: 'Visitante Gamer', email: 'gamer@pichau-demo.com.br' };
        savePersistedState();
        syncHeaderUser();
        renderAccountPage();
        showToast('Sessão visitante ativada!');
      });
      return;
    }

    const favProducts = [...state.favorites].map(getProductById).filter(Boolean);

    let panelHTML = '';
    if (state.accountTab === 'orders') {
      panelHTML = `
        <h2 class="builder-stage__title" style="margin-bottom: 16px;">Meus Pedidos (${state.orders.length})</h2>
        ${state.orders
          .map(
            (ord) => `
          <div class="order-card">
            <div class="order-card__head">
              <div>
                <strong>Pedido #${ord.code}</strong>
                <span style="font-size: 12px; color: var(--text-muted); margin-left: 8px;">${ord.date}</span>
              </div>
              <span class="compat-pill">${ord.stage >= 3 ? 'Em Transporte Expresso' : 'Pagamento Confirmado'}</span>
            </div>
            <div style="font-size: 13px; color: var(--text-secondary); margin-bottom: 12px;">
              ${ord.items.map((i) => `${i.qty}x ${i.title}`).join(' • ')}
            </div>
            <div style="display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap;">
              <strong style="color: var(--emerald-bright);">${formatBRL(ord.total)} <span style="font-weight: 500; color: var(--text-muted); font-size: 12px;">(${ord.method})</span></strong>
              <a href="#/rastreio/${ord.code}" class="btn-secondary" style="padding: 7px 14px; font-size: 12.5px;">Rastrear Pedido →</a>
            </div>
          </div>
        `
          )
          .join('')}
      `;
    } else if (state.accountTab === 'favorites') {
      panelHTML = `
        <h2 class="builder-stage__title" style="margin-bottom: 16px;">Meus Favoritos (${favProducts.length})</h2>
        ${
          favProducts.length
            ? `<div class="product-grid product-grid--3col">${favProducts.map(createProductCardHTML).join('')}</div>`
            : `<p style="color: var(--text-secondary); margin-bottom: 16px;">Você ainda não salvou favoritos.</p>
               <a href="#/categoria/all" class="btn-primary">Explorar Produtos</a>`
        }
      `;
    } else {
      panelHTML = `
        <h2 class="builder-stage__title" style="margin-bottom: 16px;">Endereço de Entrega</h2>
        <div class="info-box" style="margin-bottom: 16px;">
          <strong>Endereço Principal</strong>
          ${state.location.city} — CEP ${state.location.cep}
        </div>
        <button type="button" class="btn-primary" id="account-change-cep">Alterar CEP / Cidade</button>
      `;
    }

    root.innerHTML = `
      <nav class="breadcrumb" aria-label="Breadcrumb">
        <a href="#/">Início</a>
        <span>/</span>
        <span class="breadcrumb__current">Minha Conta</span>
      </nav>

      <div class="account-grid">
        <aside class="account-nav">
          <div class="account-user-head">
            <div style="font-weight: 700; font-size: 15px;">${state.user.name}</div>
            <div style="font-size: 12px; color: var(--text-muted);">${state.user.email}</div>
          </div>
          <button type="button" class="filter-option-btn ${state.accountTab === 'orders' ? 'is-active' : ''}" data-acc-tab="orders">
            <span>Meus Pedidos</span><span class="dept-sublink__count">${state.orders.length}</span>
          </button>
          <button type="button" class="filter-option-btn ${state.accountTab === 'favorites' ? 'is-active' : ''}" data-acc-tab="favorites">
            <span>Favoritos</span><span class="dept-sublink__count">${favProducts.length}</span>
          </button>
          <button type="button" class="filter-option-btn ${state.accountTab === 'address' ? 'is-active' : ''}" data-acc-tab="address">
            <span>Endereço de Entrega</span>
          </button>
          <button type="button" class="filter-option-btn" id="demo-logout-btn" style="color: var(--crimson); margin-top: 8px;">
            <span>Sair da Conta</span>
          </button>
        </aside>

        <section class="account-panel">${panelHTML}</section>
      </div>
    `;

    root.querySelectorAll('[data-acc-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.accountTab = btn.dataset.accTab;
        renderAccountPage();
      });
    });

    root.querySelector('#demo-logout-btn')?.addEventListener('click', () => {
      state.user = null;
      savePersistedState();
      syncHeaderUser();
      renderAccountPage();
      showToast('Você saiu da conta.');
    });

    root.querySelector('#account-change-cep')?.addEventListener('click', () => {
      document.getElementById('cep-input').value = state.location.cep;
      openOverlayElement(document.getElementById('cep-modal'));
    });
  }

  // ==========================================================================
  // 7D. RASTREAR PEDIDO PAGE (#/rastreio)
  // ==========================================================================
  function renderTrackingPage(initialCode = '') {
    const root = document.getElementById('tracking-page-root');
    if (!root) return;

    const codeToShow = (initialCode || state.orders[0]?.code || 'PCH-2026-8421').toUpperCase();
    const order = state.orders.find((o) => o.code.toUpperCase() === codeToShow);

    const timelineSteps = [
      { title: 'Pedido Recebido', meta: 'Registro confirmado no sistema' },
      { title: 'Pagamento Aprovado', meta: 'Compensação instantânea' },
      { title: 'Separação & Teste', meta: 'Conferência técnica em Joinville/SC' },
      { title: 'Em Transporte', meta: 'Rota Expresso Pichau' },
      { title: 'Entregue', meta: 'Previsão: 2 a 3 dias úteis' }
    ];

    root.innerHTML = `
      <nav class="breadcrumb" aria-label="Breadcrumb">
        <a href="#/">Início</a>
        <span>/</span>
        <span class="breadcrumb__current">Rastrear Pedido</span>
      </nav>

      <div class="category-head">
        <div>
          <h1 class="category-head__title">Rastrear Pedido</h1>
          <p class="category-head__meta">Consulte em tempo real o andamento do seu hardware ou PC montado.</p>
        </div>
        <span class="pombo-seal">
          <img src="assets/pichau/pichau-pombo-red.webp" alt="" width="18" height="20" />
          Logística Oficial • Joinville/SC
        </span>
      </div>

      <form class="tracking-search" id="tracking-form">
        <input type="text" id="tracking-code-input" class="newsletter-form__input" value="${codeToShow}" placeholder="Ex: PCH-2026-8421" required />
        <button type="submit" class="btn-primary">Consultar</button>
      </form>

      <div class="active-chips" style="margin-bottom: 24px;">
        <span style="font-size: 12px; color: var(--text-muted);">Seus códigos recentes:</span>
        ${state.orders
          .slice(0, 4)
          .map(
            (o) => `<a href="#/rastreio/${o.code}" class="active-chip">#${o.code}</a>`
          )
          .join('')}
      </div>

      ${
        order
          ? `
        <div class="account-panel">
          <div class="order-card__head">
            <div>
              <h2 style="font-family: var(--font-display); font-size: 18px;">Pedido #${order.code}</h2>
              <p style="font-size: 13px; color: var(--text-secondary);">Realizado em ${order.date} • Destino: ${order.city} (${order.cep})</p>
            </div>
            <strong style="color: var(--emerald-bright); font-size: 17px;">${formatBRL(order.total)}</strong>
          </div>

          <div class="tracking-timeline">
            ${timelineSteps
              .map((st, idx) => {
                const isDone = idx < order.stage;
                const isCurr = idx === order.stage;
                return `
                  <div class="track-step ${isDone ? 'is-done' : ''} ${isCurr ? 'is-current' : ''}">
                    <span class="track-step__dot">${isDone ? '✓' : idx + 1}</span>
                    <div class="track-step__title">${st.title}</div>
                    <div class="track-step__meta">${st.meta}</div>
                  </div>
                `;
              })
              .join('')}
          </div>

          <div style="font-size: 13px; font-weight: 700; margin-bottom: 10px;">Itens no pacote</div>
          ${order.items
            .map(
              (item) => `
            <div class="cart-item" style="padding: 10px 0;">
              <img src="${item.image}" alt="${item.title}" class="cart-item__img" />
              <div class="cart-item__info">
                <div class="cart-item__title">${item.title}</div>
                <div class="cart-item__price">${item.qty}x ${formatBRL(item.pixPrice)}</div>
              </div>
            </div>
          `
            )
            .join('')}
        </div>
      `
          : `
        <div class="account-panel" style="text-align: center;">
          <p style="color: var(--text-secondary); margin-bottom: 14px;">Nenhum pedido encontrado com o código <strong>#${codeToShow}</strong>.</p>
          <a href="#/rastreio/PCH-2026-8421" class="btn-primary">Testar código de exemplo #PCH-2026-8421</a>
        </div>
      `
      }
    `;

    root.querySelector('#tracking-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const val = root.querySelector('#tracking-code-input').value.trim().replace(/^#/, '');
      if (val) navigateTo(`#/rastreio/${encodeURIComponent(val)}`);
    });
  }

  // ==========================================================================
  // 7E. INSTITUTIONAL INFO MODAL (Lojas, Atendimento, B2B, App, Garantia)
  // ==========================================================================
  function openInfoModal(topic) {
    const titleEl = document.getElementById('info-modal-title');
    const bodyEl = document.getElementById('info-modal-body');
    const modal = document.getElementById('info-modal');
    if (!titleEl || !bodyEl || !modal) return;

    const contentMap = {
      lojas: {
        title: 'Nossas Lojas & Centro Logístico',
        html: `
          <p style="font-size:13.5px;color:var(--text-secondary);">Retirada expressa e atendimento especializado direto na sede da Pichau em Santa Catarina.</p>
          <div class="info-list">
            <div class="info-box"><strong>Matriz &amp; Centro de Distribuição — Joinville, SC</strong>Av. Santos Dumont, 7199 • Aventureiro • Seg a Sex 08h–19h | Sáb 09h–13h</div>
            <div class="info-box"><strong>Envio para todo o Brasil</strong>Despacho em até 24h úteis para hardware em estoque com embalagem reforçada anti-impacto.</div>
          </div>
        `
      },
      atendimento: {
        title: 'Central de Atendimento & FAQ',
        html: `
          <p style="font-size:13.5px;color:var(--text-secondary);">Suporte técnico de hardware, dúvidas sobre pedidos e acompanhamento de garantia.</p>
          <div class="info-list">
            <div class="info-box"><strong>SAC &amp; Suporte</strong>(47) 3305-5150 • sac@pichau.com.br • Seg a Sex das 08h às 19h</div>
            <div class="info-box"><strong>Montagem Profissional Grátis</strong>PCs montados passam por teste de estresse, atualização de BIOS e cable management sem lacre restritivo.</div>
          </div>
          <a href="#/rastreio" class="btn-primary" style="width:100%;margin-top:16px;" data-close-all>Rastrear meu pedido →</a>
        `
      },
      b2b: {
        title: 'Pichau Empresas — Vendas Corporativas',
        html: `
          <p style="font-size:13.5px;color:var(--text-secondary);">Workstations de alta performance, laboratórios educacionais e frotas corporativas com faturamento para CNPJ.</p>
          <div class="info-list">
            <div class="info-box"><strong>Condições Exclusivas B2B</strong>Consultor dedicado, emissão de NF-e corporativa e descontos progressivos por volume.</div>
            <div class="info-box"><strong>Contato Direto</strong>corporativo@pichau.com.br • Resposta em até 4 horas úteis.</div>
          </div>
        `
      },
      app: {
        title: 'App Pichau — iOS & Android',
        html: `
          <p style="font-size:13.5px;color:var(--text-secondary);">Receba notificações instantâneas de queda de preço em GPUs, acompanhe entregas e acesse cupons exclusivos pelo celular.</p>
          <div class="info-list">
            <div class="info-box"><strong>Disponível na App Store e Google Play</strong>Sincronizado com seu carrinho, favoritos e histórico de pedidos da web.</div>
          </div>
        `
      },
      garantia: {
        title: 'Política de Garantia e RMA',
        html: `
          <p style="font-size:13.5px;color:var(--text-secondary);">Todos os componentes possuem garantia oficial por peça indicada em nota fiscal — sem lacre que impeça futuros upgrades.</p>
          <div class="info-list">
            <div class="info-box"><strong>7 dias para arrependimento</strong>Devolução simplificada com logística reversa sem custo.</div>
            <div class="info-box"><strong>Garantia Nacional</strong>De 12 a 36 meses conforme o fabricante (ASUS, AMD, Intel, Kingston, Logitech e linha Pichau).</div>
          </div>
        `
      }
    };

    const chosen = contentMap[topic] || contentMap.atendimento;
    titleEl.textContent = chosen.title;
    bodyEl.innerHTML = chosen.html;
    openOverlayElement(modal);
  }

  // ==========================================================================
  // 8. CART & FAVORITES DRAWERS
  // ==========================================================================
  function addToCart(item, triggerBtn = null) {
    const existing = state.cart.find((c) => c.id === item.id);
    if (existing) {
      existing.qty += 1;
    } else {
      state.cart.push({
        id: item.id,
        title: item.title,
        pixPrice: item.pixPrice,
        image: item.image,
        qty: 1
      });
    }
    savePersistedState();
    updateCartUI();
    showToast(`Adicionado ao carrinho: ${item.title.slice(0, 42)}...`);

    if (triggerBtn) {
      const original = triggerBtn.textContent;
      triggerBtn.classList.add('is-added');
      triggerBtn.textContent = 'Adicionado ✓';
      setTimeout(() => {
        triggerBtn.classList.remove('is-added');
        triggerBtn.textContent = original;
      }, 1100);
    }
  }

  function updateCartQty(id, delta) {
    const idx = state.cart.findIndex((c) => c.id === id);
    if (idx === -1) return;
    state.cart[idx].qty += delta;
    if (state.cart[idx].qty <= 0) state.cart.splice(idx, 1);
    savePersistedState();
    updateCartUI();
  }

  function removeFromCart(id) {
    state.cart = state.cart.filter((c) => c.id !== id);
    savePersistedState();
    updateCartUI();
  }

  function updateCartUI() {
    const totalQty = state.cart.reduce((sum, item) => sum + item.qty, 0);
    const subtotalPix = state.cart.reduce((sum, item) => sum + item.pixPrice * item.qty, 0);
    const couponDiscount = state.couponApplied ? subtotalPix * 0.05 : 0;
    const finalPix = Math.max(0, subtotalPix - couponDiscount);
    const cardTotal = finalPix / 0.85;

    document.getElementById('header-cart-total').textContent = `${formatBRL(finalPix)} (${totalQty})`;
    const badge = document.getElementById('cart-count-badge');
    badge.textContent = totalQty;
    badge.classList.toggle('is-empty', totalQty === 0);
    document.getElementById('drawer-cart-count').textContent =
      totalQty === 1 ? '1 item' : `${totalQty} itens`;

    const body = document.getElementById('cart-drawer-body');
    const footer = document.getElementById('cart-drawer-footer');

    if (state.cart.length === 0) {
      body.innerHTML = `
        <div class="drawer__empty">
          <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
            <circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/>
            <path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/>
          </svg>
          <p>Seu carrinho ainda está vazio. Explore o catálogo ou monte seu PC sob medida.</p>
          <a href="#/categoria/ofertas" class="btn-primary" data-close-all>Ver Ofertas</a>
        </div>
      `;
      footer.innerHTML = '';
      return;
    }

    const freeShippingThreshold = 999;
    const progress = Math.min(100, (finalPix / freeShippingThreshold) * 100);
    const remaining = Math.max(0, freeShippingThreshold - finalPix);

    body.innerHTML = `
      <div class="shipping-meter">
        <div class="shipping-meter__text">
          ${
            remaining === 0
              ? '<strong>Frete Grátis desbloqueado!</strong> Envio expresso para ' + state.location.city
              : `Faltam <strong>${formatBRL(remaining)}</strong> para ganhar <strong>Frete Grátis</strong>`
          }
        </div>
        <div class="shipping-meter__track">
          <div class="shipping-meter__fill" style="width: ${progress}%"></div>
        </div>
      </div>

      ${state.cart
        .map(
          (item) => `
        <div class="cart-item">
          <img src="${item.image}" alt="${item.title}" class="cart-item__img" />
          <div class="cart-item__info">
            <div class="cart-item__title">${item.title}</div>
            <div class="cart-item__price">${formatBRL(item.pixPrice * item.qty)}</div>
            <div class="cart-item__controls">
              <div class="qty-stepper">
                <button type="button" data-cart-dec="${item.id}" aria-label="Diminuir quantidade">−</button>
                <span>${item.qty}</span>
                <button type="button" data-cart-inc="${item.id}" aria-label="Aumentar quantidade">+</button>
              </div>
              <button type="button" class="cart-item__remove" data-cart-rm="${item.id}">Remover</button>
            </div>
          </div>
        </div>
      `
        )
        .join('')}
    `;

    footer.innerHTML = `
      <form class="coupon-row" id="coupon-form">
        <input type="text" id="coupon-input" placeholder="Cupom (tente PICHAU5)" value="${state.couponApplied ? 'PICHAU5' : ''}" />
        <button type="submit">${state.couponApplied ? 'Aplicado ✓' : 'Aplicar'}</button>
      </form>
      <div class="summary-line">
        <span>Subtotal no PIX</span>
        <span>${formatBRL(subtotalPix)}</span>
      </div>
      ${
        state.couponApplied
          ? `<div class="summary-line" style="color: var(--emerald-bright);">
              <span>Cupom PICHAU5 (5%)</span>
              <span>− ${formatBRL(couponDiscount)}</span>
            </div>`
          : ''
      }
      <div class="summary-line">
        <span>No cartão (12x sem juros)</span>
        <span>12x de ${formatBRL(cardTotal / 12)}</span>
      </div>
      <div class="summary-line summary-line--total">
        <span>Total no PIX</span>
        <strong>${formatBRL(finalPix)}</strong>
      </div>
      <a href="#/checkout" class="btn-primary" style="width: 100%;" data-close-all>
        Ir para o Checkout →
      </a>
    `;

    document.getElementById('coupon-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const val = document.getElementById('coupon-input').value.trim().toUpperCase();
      if (val === 'PICHAU5') {
        state.couponApplied = true;
        savePersistedState();
        updateCartUI();
        showToast('Cupom PICHAU5 aplicado: 5% OFF extra!');
      } else {
        showToast('Cupom inválido. Use PICHAU5 para testar 5% OFF extra.');
      }
    });
  }

  function toggleFavorite(id) {
    if (state.favorites.has(id)) {
      state.favorites.delete(id);
      showToast('Removido dos favoritos');
    } else {
      state.favorites.add(id);
      showToast('Salvo nos seus favoritos');
    }
    savePersistedState();
    updateFavoritesUI();
    if (state.route.page === 'home') {
      renderDailyDeals();
      renderHomeCatalog();
    } else if (state.route.page === 'category') {
      renderCategoryPage();
    } else if (state.route.page === 'product') {
      const p = getProductById(state.route.param);
      if (p) renderProductDetailPage(p);
    } else if (state.route.page === 'account') {
      renderAccountPage();
    }
  }

  function updateFavoritesUI() {
    const count = state.favorites.size;
    const badge = document.getElementById('fav-count-badge');
    badge.textContent = count;
    badge.classList.toggle('is-empty', count === 0);

    const body = document.getElementById('favorites-drawer-body');
    if (count === 0) {
      body.innerHTML = `
        <div class="drawer__empty">
          <svg width="42" height="42" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
            <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>
          </svg>
          <p>Você ainda não favoritou nenhum produto. Clique no coração de qualquer item para acompanhar o preço.</p>
        </div>
      `;
      return;
    }

    body.innerHTML = [...state.favorites]
      .map((id) => getProductById(id))
      .filter(Boolean)
      .map(
        (p) => `
      <div class="cart-item">
        <img src="${p.image}" alt="${p.title}" class="cart-item__img" />
        <div class="cart-item__info">
          <a href="#/produto/${p.id}" class="cart-item__title" data-close-all>${p.title}</a>
          <div class="cart-item__price">${formatBRL(p.pixPrice)} <span class="product-card__pix-pill">no PIX</span></div>
          <div class="cart-item__controls">
            <button type="button" class="btn-primary" style="padding: 6px 12px; font-size: 12px;" data-add-cart="${p.id}">Comprar</button>
            <button type="button" class="cart-item__remove" data-toggle-fav="${p.id}">Remover</button>
          </div>
        </div>
      </div>
    `
      )
      .join('');
  }

  // ==========================================================================
  // 9. LIVE SEARCH, HERO CAROUSEL, COUNTDOWN, OVERLAYS & THEME TOGGLE
  // ==========================================================================
  let heroTimer = null;

  function goToSlide(index) {
    const slides = document.querySelectorAll('.hero-slide');
    const dots = document.querySelectorAll('.hero-dot');
    if (!slides.length) return;
    state.activeSlide = (index + slides.length) % slides.length;
    slides.forEach((s, i) => s.classList.toggle('is-active', i === state.activeSlide));
    dots.forEach((d, i) => d.classList.toggle('is-active', i === state.activeSlide));
  }

  function startHeroAutoPlay() {
    clearInterval(heroTimer);
    heroTimer = setInterval(() => goToSlide(state.activeSlide + 1), 6500);
  }

  function startCountdown() {
    const el = document.getElementById('deal-countdown');
    if (!el) return;
    const render = () => {
      const h = String(Math.floor(state.countdownSeconds / 3600)).padStart(2, '0');
      const m = String(Math.floor((state.countdownSeconds % 3600) / 60)).padStart(2, '0');
      const s = String(state.countdownSeconds % 60).padStart(2, '0');
      el.textContent = `${h}:${m}:${s}`;
    };
    render();
    setInterval(() => {
      state.countdownSeconds =
        state.countdownSeconds > 0 ? state.countdownSeconds - 1 : 3 * 3600 + 42 * 60 + 18;
      render();
    }, 1000);
  }

  function initSearch() {
    const input = document.getElementById('search-input');
    const select = document.getElementById('search-category-select');
    const resultsBox = document.getElementById('search-results');
    const form = document.getElementById('search-form');

    const updateDropdown = () => {
      const q = normText(input.value.trim());
      const cat = select.value;
      if (!q) {
        resultsBox.classList.remove('is-open');
        return;
      }

      const matches = products.filter((p) => {
        const matchesCat = productMatchesCategory(p, cat);
        const matchesText =
          normText(p.title).includes(q) ||
          normText(p.brand).includes(q) ||
          normText(p.categoryLabel).includes(q);
        return matchesCat && matchesText;
      });

      const highlightMatch = (text, queryNorm) => {
        const idx = normText(text).indexOf(queryNorm);
        if (idx === -1 || !queryNorm) return text;
        const end = idx + queryNorm.length;
        return `${text.slice(0, idx)}<mark class="search-mark">${text.slice(idx, end)}</mark>${text.slice(end)}`;
      };

      if (matches.length === 0) {
        resultsBox.innerHTML = `<div class="search-results__empty">Nenhum hardware encontrado para "${input.value}"</div>`;
      } else {
        resultsBox.innerHTML = matches
          .slice(0, 6)
          .map(
            (p) => `
          <a href="#/produto/${p.id}" class="search-results__item">
            <img src="${p.image}" alt="${p.title}" class="search-results__thumb" />
            <div class="search-results__info">
              <div class="search-results__title">${highlightMatch(p.title, q)}</div>
              <div class="search-results__meta">${p.categoryLabel} • ★ ${p.rating.toFixed(1)}</div>
            </div>
            <span class="search-results__price">${formatBRL(p.pixPrice)}</span>
          </a>
        `
          )
          .join('');
      }
      resultsBox.classList.add('is-open');
    };

    input.addEventListener('input', updateDropdown);
    select.addEventListener('change', () => {
      if (input.value.trim()) {
        updateDropdown();
      } else {
        navigateTo(`#/categoria/${select.value}`);
      }
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      resultsBox.classList.remove('is-open');
      const q = input.value.trim();
      if (q) {
        navigateTo(`#/busca/${encodeURIComponent(q)}`);
      } else {
        navigateTo(`#/categoria/${select.value || 'all'}`);
      }
    });

    document.addEventListener('click', (e) => {
      if (!document.getElementById('search-wrap').contains(e.target)) {
        resultsBox.classList.remove('is-open');
      }
    });
  }

  const overlay = document.getElementById('overlay');
  let activeOverlayEl = null;
  let lastFocusedBeforeOverlay = null;

  function getFocusableElements(container) {
    if (!container) return [];
    const selector = [
      'a[href]',
      'button:not([disabled])',
      'input:not([disabled]):not([type="hidden"])',
      'select:not([disabled])',
      'textarea:not([disabled])',
      '[tabindex]:not([tabindex="-1"])'
    ].join(', ');
    return Array.from(container.querySelectorAll(selector)).filter((el) => {
      const style = window.getComputedStyle(el);
      return style.display !== 'none' && style.visibility !== 'hidden' && el.offsetParent !== null;
    });
  }

  function closeAllModals(options = {}) {
    const restoreFocus = options && options.restoreFocus === false ? false : true;
    const prevTrigger = lastFocusedBeforeOverlay;
    const hadOpen = Boolean(activeOverlayEl) || overlay.classList.contains('is-open');

    overlay.classList.remove('is-open');
    document.querySelectorAll('.drawer, .modal, .filter-sidebar.is-open').forEach((el) => {
      el.classList.remove('is-open');
      if (el.classList.contains('drawer') || el.classList.contains('modal')) {
        el.setAttribute('aria-hidden', 'true');
      }
    });
    const filterTrigger = document.getElementById('cat-open-filters-btn');
    if (filterTrigger) filterTrigger.setAttribute('aria-expanded', 'false');
    if (!options || !options.keepMobileFilterState) {
      state.mobileFiltersOpen = false;
    }
    document.getElementById('search-results')?.classList.remove('is-open');
    document.body.style.overflow = '';
    activeOverlayEl = null;

    if (restoreFocus && hadOpen && prevTrigger && document.contains(prevTrigger)) {
      lastFocusedBeforeOverlay = null;
      try {
        prevTrigger.focus();
      } catch (e) {}
    } else if (restoreFocus) {
      lastFocusedBeforeOverlay = null;
    }
  }

  function openOverlayElement(el, options = {}) {
    if (!el) return;
    if (!options.preserveTrigger) {
      lastFocusedBeforeOverlay = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    }
    closeAllModals({ restoreFocus: false, keepMobileFilterState: Boolean(options.preserveTrigger) });
    overlay.classList.add('is-open');
    el.classList.add('is-open');
    if (el.classList.contains('drawer') || el.classList.contains('modal')) {
      el.setAttribute('aria-hidden', 'false');
    }
    document.body.style.overflow = 'hidden';
    activeOverlayEl = el;

    if (!options.preserveTrigger) {
      requestAnimationFrame(() => {
        const focusables = getFocusableElements(el);
        if (focusables.length > 0) {
          focusables[0].focus();
        } else {
          el.setAttribute('tabindex', '-1');
          el.focus();
        }
      });
    }
  }

  function initThemeToggle() {
    const btn = document.getElementById('theme-toggle-btn');
    if (!btn) return;

    const applyTheme = (theme, announce = false) => {
      document.documentElement.setAttribute('data-theme', theme);
      const isLight = theme === 'light';
      btn.setAttribute('aria-label', isLight ? 'Alternar para modo escuro' : 'Alternar para modo claro');
      btn.setAttribute('aria-pressed', String(isLight));
      try {
        localStorage.setItem('pichau-theme', theme);
      } catch (e) {}
      if (announce) showToast(isLight ? 'Modo claro ativado' : 'Modo escuro ativado');
    };

    const current = document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
    applyTheme(current, false);

    btn.addEventListener('click', () => {
      const next = document.documentElement.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
      applyTheme(next, true);
    });
  }

  function bindEvents() {
    window.addEventListener('hashchange', handleRouteChange);
    overlay.addEventListener('click', () => closeAllModals());

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (activeOverlayEl || overlay.classList.contains('is-open')) {
          e.preventDefault();
          closeAllModals();
        }
        return;
      }

      if (e.key === 'Tab' && activeOverlayEl) {
        const focusables = getFocusableElements(activeOverlayEl);
        if (!focusables.length) {
          e.preventDefault();
          return;
        }
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey) {
          if (document.activeElement === first || !activeOverlayEl.contains(document.activeElement)) {
            e.preventDefault();
            last.focus();
          }
        } else {
          if (document.activeElement === last || !activeOverlayEl.contains(document.activeElement)) {
            e.preventDefault();
            first.focus();
          }
        }
      }
    });

    document.addEventListener('click', (e) => {
      if (e.target.closest('[data-close-all]')) {
        closeAllModals();
      }

      const favBtn = e.target.closest('[data-toggle-fav]');
      if (favBtn) {
        e.preventDefault();
        e.stopPropagation();
        toggleFavorite(favBtn.dataset.toggleFav);
        return;
      }

      const cmpBtn = e.target.closest('[data-toggle-compare]');
      if (cmpBtn) {
        e.preventDefault();
        e.stopPropagation();
        const refreshModal = cmpBtn.hasAttribute('data-refresh-compare');
        toggleCompare(cmpBtn.dataset.toggleCompare);
        if (refreshModal) {
          if (state.compareIds.length > 0) openCompareModal();
          else closeAllModals();
        }
        return;
      }

      const addCartBtn = e.target.closest('[data-add-cart]');
      if (addCartBtn) {
        e.preventDefault();
        e.stopPropagation();
        const prod = getProductById(addCartBtn.dataset.addCart);
        if (prod) addToCart(prod, addCartBtn);
        return;
      }

      const catTrigger = e.target.closest('[data-filter-cat]');
      if (catTrigger) {
        e.preventDefault();
        navigateTo(`#/categoria/${catTrigger.dataset.filterCat}`);
        return;
      }

      if (e.target.closest('[data-open-builder]')) {
        e.preventDefault();
        navigateTo('#/monte-seu-pc');
        return;
      }

      const infoBtn = e.target.closest('[data-info-modal]');
      if (infoBtn) {
        e.preventDefault();
        openInfoModal(infoBtn.dataset.infoModal);
        return;
      }

      const incBtn = e.target.closest('[data-cart-inc]');
      if (incBtn) {
        updateCartQty(incBtn.dataset.cartInc, 1);
        return;
      }

      const decBtn = e.target.closest('[data-cart-dec]');
      if (decBtn) {
        updateCartQty(decBtn.dataset.cartDec, -1);
        return;
      }

      const rmBtn = e.target.closest('[data-cart-rm]');
      if (rmBtn) {
        removeFromCart(rmBtn.dataset.cartRm);
      }
    });

    // Header Drawers & Modals
    document.getElementById('open-departments-btn')?.addEventListener('click', () => {
      openOverlayElement(document.getElementById('departments-drawer'));
    });

    document.getElementById('open-cart-btn')?.addEventListener('click', () => {
      openOverlayElement(document.getElementById('cart-drawer'));
    });

    document.getElementById('open-favorites-btn')?.addEventListener('click', () => {
      openOverlayElement(document.getElementById('favorites-drawer'));
    });

    document.getElementById('open-cep-btn')?.addEventListener('click', () => {
      document.getElementById('cep-input').value = state.location.cep;
      openOverlayElement(document.getElementById('cep-modal'));
    });

    // CEP Modal Submit
    document.getElementById('cep-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const cep = document.getElementById('cep-input').value.trim() || '01310-100';
      const city = document.getElementById('city-select').value;
      state.location = { city, cep };
      savePersistedState();
      syncHeaderUser();
      updateCartUI();
      if (state.route.page === 'account') renderAccountPage();
      else if (state.route.page === 'checkout') renderCheckoutPage();
      else if (state.route.page === 'product') {
        const p = getProductById(state.route.param);
        if (p) renderProductDetailPage(p);
      }
      closeAllModals();
      showToast(`Entrega atualizada para ${city}`);
    });

    // Home Quick Filter Tabs & Sort
    document.querySelectorAll('#catalog-filter-tabs .filter-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.homeCategory = btn.dataset.cat;
        document.querySelectorAll('#catalog-filter-tabs .filter-tab').forEach((b) => {
          b.classList.toggle('is-active', b.dataset.cat === state.homeCategory);
        });
        renderHomeCatalog();
      });
    });

    document.getElementById('catalog-sort')?.addEventListener('change', (e) => {
      state.homeSortBy = e.target.value;
      renderHomeCatalog();
    });

    // Hero Controls
    document.getElementById('hero-prev')?.addEventListener('click', () => {
      goToSlide(state.activeSlide - 1);
      startHeroAutoPlay();
    });
    document.getElementById('hero-next')?.addEventListener('click', () => {
      goToSlide(state.activeSlide + 1);
      startHeroAutoPlay();
    });
    document.querySelectorAll('[data-goto-slide]').forEach((dot) => {
      dot.addEventListener('click', () => {
        goToSlide(Number(dot.dataset.gotoSlide));
        startHeroAutoPlay();
      });
    });

    const heroCard = document.getElementById('hero-carousel');
    heroCard?.addEventListener('mouseenter', () => clearInterval(heroTimer));
    heroCard?.addEventListener('mouseleave', startHeroAutoPlay);

    // Home Preset Tiers
    document.querySelectorAll('#preset-tiers .tier-btn').forEach((btn) => {
      btn.addEventListener('click', () => renderPresetPreview(btn.dataset.tier));
    });

    document.getElementById('add-preset-cart-btn')?.addEventListener('click', () => {
      const preset = presets[state.activeTier];
      addToCart({
        id: preset.id,
        title: `${preset.name} (${preset.cpu} + ${preset.gpu})`,
        pixPrice: preset.pixPrice,
        image: preset.image
      });
      openOverlayElement(document.getElementById('cart-drawer'));
    });

    // Newsletter
    document.getElementById('newsletter-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = document.getElementById('newsletter-email');
      if (input.value.trim()) {
        showToast('E-mail cadastrado! Você receberá nossas ofertas no PIX.');
        input.value = '';
      }
    });
  }

  function initCaseStudyDisclaimer() {
    const modal = document.getElementById('disclaimer-modal');
    if (!modal) return;

    const markAck = () => {
      try {
        sessionStorage.setItem('pichau-disclaimer-ack', '1');
      } catch (e) {}
    };

    document.getElementById('disclaimer-accept-btn')?.addEventListener('click', markAck);
    modal.querySelectorAll('[data-close-all]').forEach((btn) => btn.addEventListener('click', markAck));
    overlay?.addEventListener('click', () => {
      if (modal.classList.contains('is-open')) markAck();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modal.classList.contains('is-open')) markAck();
    });

    document.getElementById('open-disclaimer-btn')?.addEventListener('click', () => {
      openOverlayElement(modal);
    });

    let acknowledged = false;
    try {
      acknowledged = sessionStorage.getItem('pichau-disclaimer-ack') === '1';
    } catch (e) {}

    if (!acknowledged) {
      setTimeout(() => {
        if (!activeOverlayEl) openOverlayElement(modal);
      }, 280);
    }
  }

  // --- Bootstrap ---
  function init() {
    initThemeToggle();
    loadPersistedState();
    syncHeaderUser();
    renderDepartmentsDrawer();
    renderDailyDeals();
    renderHomeCatalog();
    renderPresetPreview('entry');
    updateCartUI();
    updateFavoritesUI();
    updateCompareTray();
    initSearch();
    bindEvents();
    startHeroAutoPlay();
    startCountdown();
    handleRouteChange();
    initCaseStudyDisclaimer();
  }

  document.addEventListener('DOMContentLoaded', init);
})();
