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
    builderSelected: {
      cpu: pcBuilderSteps[0].items[1], // Ryzen 7 7800X3D pre-highlighted or user-pickable
      mobo: pcBuilderSteps[1].items[0],
      ram: pcBuilderSteps[2].items[1],
      gpu: pcBuilderSteps[3].items[1],
      ssd: pcBuilderSteps[4].items[0],
      cooler: pcBuilderSteps[5].items[0],
      psu: pcBuilderSteps[6].items[1],
      case: pcBuilderSteps[7].items[1]
    },
    builderAssemblyFree: true,

    // Checkout State
    checkoutPayment: 'pix',
    checkoutConfirmedOrder: null
  };

  // --- Utilities ---
  const formatBRL = (value) =>
    Number(value || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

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
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>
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
    const raw = (window.location.hash || '#/').replace(/^#/, '');
    if (!raw || raw === '/' || raw === 'top' || raw === 'ofertas' || raw === 'catalogo' || raw === 'monte-seu-pc' || raw === 'footer') {
      return { page: 'home', anchor: raw.startsWith('/') ? '' : raw };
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
      return { page: 'builder' };
    }
    if (section === 'produto' && param) {
      return { page: 'product', param: decodeURIComponent(param) };
    }
    if (section === 'checkout') {
      return { page: 'checkout' };
    }
    return { page: 'home', anchor: '' };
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
      chair: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M7 11V7a5 5 0 0 1 10 0v4"/><rect x="5" y="11" width="14" height="6" rx="2"/><path d="M12 17v4M8 21h8"/></svg>',
      laptop: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M20 16V7a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v9m16 0H4m16 0 1.28 2.55a1 1 0 0 1-.9 1.45H3.62a1 1 0 0 1-.9-1.45L4 16"/></svg>',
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
      const q = state.catSearch.trim().toLowerCase();
      list = list.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.categoryLabel.toLowerCase().includes(q)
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
      { slug: 'mobo', label: 'Placas-Mãe' },
      { slug: 'ram', label: 'Memórias RAM' },
      { slug: 'ssd', label: 'SSDs & Armazenamento' },
      { slug: 'cooler', label: 'Coolers & Water Coolers' },
      { slug: 'psu', label: 'Fontes' },
      { slug: 'monitors', label: 'Monitores' },
      { slug: 'pcs', label: 'PCs Gamer Prontos' },
      { slug: 'peripherals', label: 'Periféricos' },
      { slug: 'notebooks', label: 'Notebooks' },
      { slug: 'chairs', label: 'Cadeiras Gamer' }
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
        <!-- Sidebar Filters -->
        <aside class="filter-sidebar" aria-label="Filtros do catálogo">
          <div class="filter-sidebar__head">
            <h2 class="filter-sidebar__title">Filtros</h2>
            <button type="button" class="filter-sidebar__clear" id="cat-clear-filters">Limpar tudo</button>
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
        </aside>

        <!-- Main Results + Pagination -->
        <div>
          <div class="cat-controls">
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

      <div class="category-head">
        <div>
          <h1 class="category-head__title">Monte Seu PC Sob Medida</h1>
          <p class="category-head__meta">
            Selecione peça por peça com verificação automática de socket e fonte • Montagem profissional grátis Pichau
          </p>
        </div>
        <button type="button" class="btn-secondary" id="builder-reset-btn" style="font-size: 13px;">Limpar peças</button>
      </div>

      <!-- 8-Step Interactive Stepper -->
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
    });

    root.querySelector('#builder-reset-btn')?.addEventListener('click', () => {
      pcBuilderSteps.forEach((s) => { state.builderSelected[s.key] = null; });
      state.builderStepIdx = 0;
      renderBuilderPage();
      showToast('Configuração limpa. Escolha seu processador para começar.');
    });
  }

  // ==========================================================================
  // 6. PRODUCT DETAIL PAGE (PDP) WITH SHIPPING CALCULATOR & RELATED ITEMS
  // ==========================================================================
  function renderProductDetailPage(p) {
    const root = document.getElementById('product-page-root');
    if (!root) return;

    const isFav = state.favorites.has(p.id);
    const related = products
      .filter((item) => item.id !== p.id && (item.category === p.category || item.department === p.department))
      .slice(0, 4);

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
            <span>(${p.reviews} avaliações verificadas)</span>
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
      document.getElementById('current-location-label').textContent = `${state.location.city} (${cepVal})`;
      showToast(`Frete recalculado para o CEP ${cepVal}`);
      renderProductDetailPage(p);
    });
  }

  // ==========================================================================
  // 7. DEDICATED CHECKOUT PAGE
  // ==========================================================================
  function renderCheckoutPage() {
    const root = document.getElementById('checkout-page-root');
    if (!root) return;

    if (state.checkoutConfirmedOrder) {
      root.innerHTML = `
        <div class="order-confirmed">
          <div style="width:56px;height:56px;border-radius:50%;background:var(--emerald-soft);color:var(--emerald-bright);display:inline-flex;align-items:center;justify-content:center;font-size:26px;margin-bottom:16px;">✓</div>
          <h1 class="category-head__title" style="margin-bottom: 10px;">Pedido Confirmado!</h1>
          <p style="color: var(--text-secondary); margin-bottom: 18px;">
            Seu pedido simulado <strong>#${state.checkoutConfirmedOrder.code}</strong> foi registrado com sucesso para entrega em <strong>${state.location.city} (${state.location.cep})</strong>.
          </p>
          <p style="font-size: 14px; color: var(--emerald-bright); font-weight: 700; margin-bottom: 24px;">
            Total: ${formatBRL(state.checkoutConfirmedOrder.total)} (${state.checkoutConfirmedOrder.method})
          </p>
          <div style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap;">
            <a href="#/" class="btn-primary">Voltar para a Home</a>
            <a href="#/categoria/all" class="btn-secondary">Continuar Navegando</a>
          </div>
        </div>
      `;
      return;
    }

    if (state.cart.length === 0) {
      root.innerHTML = `
        <div class="order-confirmed">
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

      <h1 class="category-head__title" style="margin-bottom: 22px;">Checkout Seguro</h1>

      <div class="checkout-grid">
        <div>
          <div class="checkout-card">
            <h2 class="checkout-card__title">1. Endereço e Entrega</h2>
            <p style="font-size: 13.5px; color: var(--text-secondary); margin-bottom: 12px;">
              Entregar em: <strong style="color: var(--text-primary);">${state.location.city} — CEP ${state.location.cep}</strong>
            </p>
            <div class="shipping-quote-row">
              <span><strong>Expresso Pichau</strong> (2 a 3 dias úteis)</span>
              <strong style="color: var(--emerald-bright);">${finalPix >= 999 ? 'Frete Grátis' : 'R$ 24,90'}</strong>
            </div>
          </div>

          <div class="checkout-card">
            <h2 class="checkout-card__title">2. Forma de Pagamento</h2>
            <div class="pay-methods">
              <button type="button" class="pay-method ${state.checkoutPayment === 'pix' ? 'is-active' : ''}" data-pay-method="pix">
                <div style="font-weight: 700; margin-bottom: 4px; color: var(--emerald-bright);">PIX (15% OFF)</div>
                <div style="font-size: 12.5px; color: var(--text-secondary);">Aprovação instantânea • ${formatBRL(finalPix)}</div>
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
            Confirmar Pedido
          </button>
        </aside>
      </div>
    `;

    root.querySelectorAll('[data-pay-method]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.checkoutPayment = btn.dataset.payMethod;
        renderCheckoutPage();
      });
    });

    root.querySelector('#confirm-checkout-btn')?.addEventListener('click', () => {
      state.checkoutConfirmedOrder = {
        code: `PCH-2026-${Math.floor(1000 + Math.random() * 9000)}`,
        total: displayTotal,
        method: state.checkoutPayment === 'pix' ? 'PIX à vista' : 'Cartão 12x sem juros'
      };
      state.cart = [];
      state.couponApplied = false;
      updateCartUI();
      renderCheckoutPage();
      showToast('Pedido confirmado com sucesso!');
    });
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
    updateCartUI();
  }

  function removeFromCart(id) {
    state.cart = state.cart.filter((c) => c.id !== id);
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
    updateFavoritesUI();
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
      const q = input.value.trim().toLowerCase();
      const cat = select.value;
      if (!q) {
        resultsBox.classList.remove('is-open');
        return;
      }

      const matches = products.filter((p) => {
        const matchesCat = productMatchesCategory(p, cat);
        const matchesText =
          p.title.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.categoryLabel.toLowerCase().includes(q);
        return matchesCat && matchesText;
      });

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
              <div class="search-results__title">${p.title}</div>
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

  function closeAllModals() {
    overlay.classList.remove('is-open');
    document.querySelectorAll('.drawer, .modal').forEach((el) => {
      el.classList.remove('is-open');
      el.setAttribute('aria-hidden', 'true');
    });
    document.getElementById('search-results')?.classList.remove('is-open');
    document.body.style.overflow = '';
  }

  function openOverlayElement(el) {
    closeAllModals();
    overlay.classList.add('is-open');
    el.classList.add('is-open');
    el.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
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
    overlay.addEventListener('click', closeAllModals);

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeAllModals();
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

    document.getElementById('account-btn')?.addEventListener('click', () => {
      showToast('Área do cliente em modo demonstração.');
    });

    // CEP Modal Submit
    document.getElementById('cep-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const cep = document.getElementById('cep-input').value.trim() || '01310-100';
      const city = document.getElementById('city-select').value;
      state.location = { city, cep };
      document.getElementById('current-location-label').textContent = `${city} (${cep})`;
      updateCartUI();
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

  // --- Bootstrap ---
  function init() {
    initThemeToggle();
    renderDepartmentsDrawer();
    renderDailyDeals();
    renderHomeCatalog();
    renderPresetPreview('entry');
    updateCartUI();
    updateFavoritesUI();
    initSearch();
    bindEvents();
    startHeroAutoPlay();
    startCountdown();
    handleRouteChange();
  }

  document.addEventListener('DOMContentLoaded', init);
})();
