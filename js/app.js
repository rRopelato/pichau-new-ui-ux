/* ==========================================================================
   Pichau Redesign — Interactive Storefront Application Logic
   ========================================================================== */

(() => {
  const { products, presets, builderOptions } = window.PICHAU_DATA;

  // --- App State ---
  const state = {
    cart: [],
    favorites: new Set(),
    activeCategory: 'all',
    sortBy: 'featured',
    searchQuery: '',
    activeSlide: 0,
    activeTier: 'entry',
    couponApplied: false,
    location: { city: 'São Paulo, SP', cep: '01310-100' },
    countdownSeconds: 3 * 3600 + 42 * 60 + 18 // Matches 03:42:18
  };

  // --- Utilities ---
  const formatBRL = (value) =>
    value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

  const getProductById = (id) => products.find((p) => p.id === id);

  // --- Toast Notifications ---
  function showToast(message) {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerHTML = `<span class="toast__dot"></span><span>${message}</span>`;
    container.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(8px)';
      toast.style.transition = 'opacity 220ms ease, transform 220ms ease';
      setTimeout(() => toast.remove(), 240);
    }, 2800);
  }

  // --- Render Product Card ---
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
        <div class="product-card__top" data-quick-view="${product.id}">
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
        </div>

        <div class="product-card__body">
          <h3 class="product-card__title" data-quick-view="${product.id}">${product.title}</h3>
          <div class="product-card__rating">
            <svg width="13" height="13" viewBox="0 0 24 24" aria-hidden="true">
              <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
            </svg>
            <strong>${product.rating.toFixed(1)}</strong>
            <span>(${product.reviews})</span>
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

  // --- Render Daily Deals (4 flagship cards matching mockup) ---
  function renderDailyDeals() {
    const grid = document.getElementById('daily-deals-grid');
    const deals = products.filter((p) => p.dailyDeal);
    grid.innerHTML = deals.map(createProductCardHTML).join('');
  }

  // --- Render Filterable Catalog ---
  function renderCatalog() {
    const grid = document.getElementById('catalog-grid');
    let list = products.filter((p) => !p.dailyDeal);

    if (state.activeCategory !== 'all') {
      list = products.filter((p) => p.category === state.activeCategory);
    }

    if (state.searchQuery.trim()) {
      const q = state.searchQuery.trim().toLowerCase();
      list = products.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.categoryLabel.toLowerCase().includes(q)
      );
    }

    if (state.sortBy === 'price-asc') {
      list = [...list].sort((a, b) => a.pixPrice - b.pixPrice);
    } else if (state.sortBy === 'price-desc') {
      list = [...list].sort((a, b) => b.pixPrice - a.pixPrice);
    } else if (state.sortBy === 'rating') {
      list = [...list].sort((a, b) => b.rating - a.rating || b.reviews - a.reviews);
    }

    if (list.length === 0) {
      grid.innerHTML = `
        <div class="catalog-empty">
          <p style="margin-bottom: 14px;">Nenhum produto encontrado para o filtro atual.</p>
          <button type="button" class="btn-secondary" id="reset-filters-btn">Limpar filtros</button>
        </div>
      `;
      const resetBtn = document.getElementById('reset-filters-btn');
      if (resetBtn) {
        resetBtn.addEventListener('click', () => {
          state.activeCategory = 'all';
          state.searchQuery = '';
          document.getElementById('search-input').value = '';
          syncCategoryUI('all');
          renderCatalog();
        });
      }
      return;
    }

    grid.innerHTML = list.map(createProductCardHTML).join('');
  }

  // --- Sync Category Active UI ---
  function syncCategoryUI(category) {
    state.activeCategory = category;
    document.querySelectorAll('#catalog-filter-tabs .filter-tab').forEach((btn) => {
      const active = btn.dataset.cat === category;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
    });
    document.querySelectorAll('#quick-categories .category-chip').forEach((chip) => {
      chip.classList.toggle('is-active', chip.dataset.filterCat === category);
    });
  }

  // --- Cart Logic ---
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
    if (state.cart[idx].qty <= 0) {
      state.cart.splice(idx, 1);
    }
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
    const cardTotal = finalPix / 0.85; // 15% PIX discount equivalence

    // Header display
    document.getElementById('header-cart-total').textContent = `${formatBRL(finalPix)} (${totalQty})`;
    const badge = document.getElementById('cart-count-badge');
    badge.textContent = totalQty;
    badge.classList.toggle('is-empty', totalQty === 0);
    document.getElementById('drawer-cart-count').textContent =
      totalQty === 1 ? '1 item' : `${totalQty} itens`;

    // Drawer Body
    const body = document.getElementById('cart-drawer-body');
    const footer = document.getElementById('cart-drawer-footer');

    if (state.cart.length === 0) {
      body.innerHTML = `
        <div class="drawer__empty">
          <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
            <circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/>
            <path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/>
          </svg>
          <p>Seu carrinho ainda está vazio. Explore as ofertas do dia com até 15% OFF no PIX.</p>
          <button type="button" class="btn-primary" data-close-all>Ver Ofertas</button>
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
      <button type="button" class="btn-primary" id="checkout-btn" style="width: 100%;">
        Finalizar Pedido
      </button>
    `;

    document.getElementById('coupon-form').addEventListener('submit', (e) => {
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

    document.getElementById('checkout-btn').addEventListener('click', () => {
      showToast('Pedido simulado com sucesso! Obrigado por testar o redesign.');
      state.cart = [];
      state.couponApplied = false;
      updateCartUI();
      closeAllModals();
    });
  }

  // --- Favorites Logic ---
  function toggleFavorite(id) {
    if (state.favorites.has(id)) {
      state.favorites.delete(id);
      showToast('Removido dos favoritos');
    } else {
      state.favorites.add(id);
      showToast('Salvo nos seus favoritos');
    }
    updateFavoritesUI();
    renderDailyDeals();
    renderCatalog();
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
          <div class="cart-item__title">${p.title}</div>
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

  // --- Quick-View Modal ---
  function openQuickView(id) {
    const p = getProductById(id);
    if (!p) return;

    const modal = document.getElementById('product-modal');
    const body = document.getElementById('product-modal-body');

    body.innerHTML = `
      <div class="qv-grid">
        <div class="qv-img-wrap">
          <img src="${p.image}" alt="${p.title}" />
        </div>
        <div>
          <span class="product-badge product-badge--offer" style="position: static; display: inline-block; margin-bottom: 10px;">${p.badge.text}</span>
          <h3 id="qv-title" style="font-family: var(--font-display); font-size: 20px; line-height: 1.3; margin-bottom: 10px;">${p.title}</h3>
          <div class="product-card__rating">
            <svg width="14" height="14" viewBox="0 0 24 24"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
            <strong>${p.rating.toFixed(1)}</strong>
            <span>(${p.reviews} avaliações verificadas)</span>
          </div>
          <ul class="qv-specs">
            ${p.specs.map((s) => `<li>${s}</li>`).join('')}
          </ul>
          <div class="product-card__pricing" style="margin-bottom: 18px;">
            <div class="product-card__old-price">de ${formatBRL(p.oldPrice)}</div>
            <div class="product-card__pix-row">
              <span class="product-card__price" style="font-size: 26px;">${formatBRL(p.pixPrice)}</span>
              <span class="product-card__pix-pill">15% OFF no PIX</span>
            </div>
            <div class="product-card__installments">ou ${p.installments}x de ${formatBRL(p.installmentPrice)} sem juros • Entrega para ${state.location.city} em 2 a 4 dias úteis</div>
          </div>
          <div style="display: flex; gap: 10px; flex-wrap: wrap;">
            <button type="button" class="btn-primary" style="flex: 1;" data-add-cart="${p.id}">Adicionar ao Carrinho</button>
            <button type="button" class="btn-secondary" data-toggle-fav="${p.id}">
              ${state.favorites.has(p.id) ? 'Favoritado ♥' : 'Favoritar'}
            </button>
          </div>
          ${
            p.pichauUrl
              ? `<a href="${p.pichauUrl}" target="_blank" rel="noopener noreferrer" style="display: inline-flex; align-items: center; gap: 6px; margin-top: 12px; font-size: 12.5px; color: var(--text-secondary);">Ver página oficial na Pichau ↗</a>`
              : ''
          }
        </div>
      </div>
    `;
    openOverlayElement(modal);
  }

  // --- Preset PC Preview & Interactive Builder Modal ---
  function renderPresetPreview(tierKey) {
    state.activeTier = tierKey;
    const preset = presets[tierKey];
    const installment = (preset.pixPrice / 0.85) / 12;

    document.querySelectorAll('#preset-tiers .tier-btn').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.tier === tierKey);
    });

    document.getElementById('preset-preview').innerHTML = `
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

  function initPCBuilderModal() {
    const fillSelect = (id, list) => {
      const sel = document.getElementById(id);
      sel.innerHTML = list
        .map((opt, idx) => `<option value="${idx}">${opt.label} — ${formatBRL(opt.price)}</option>`)
        .join('');
    };
    fillSelect('pick-cpu', builderOptions.cpu);
    fillSelect('pick-gpu', builderOptions.gpu);
    fillSelect('pick-ram', builderOptions.ram);
    fillSelect('pick-case', builderOptions.casePsu);

    const calcTotal = () => {
      const cpu = builderOptions.cpu[Number(document.getElementById('pick-cpu').value)];
      const gpu = builderOptions.gpu[Number(document.getElementById('pick-gpu').value)];
      const ram = builderOptions.ram[Number(document.getElementById('pick-ram').value)];
      const casePsu = builderOptions.casePsu[Number(document.getElementById('pick-case').value)];
      const totalPix = cpu.price + gpu.price + ram.price + casePsu.price;
      const installment = (totalPix / 0.85) / 12;

      document.getElementById('builder-modal-pix').textContent = formatBRL(totalPix);
      document.getElementById('builder-modal-installments').textContent =
        `ou 12x de ${formatBRL(installment)} sem juros • Montagem profissional grátis inclusa`;
      return { cpu, gpu, ram, casePsu, totalPix };
    };

    ['pick-cpu', 'pick-gpu', 'pick-ram', 'pick-case'].forEach((id) => {
      document.getElementById(id).addEventListener('change', calcTotal);
    });
    calcTotal();

    document.getElementById('builder-add-cart-btn').addEventListener('click', () => {
      const build = calcTotal();
      addToCart({
        id: `custom-pc-${Date.now()}`,
        title: `PC Custom (${build.cpu.label.split(' (')[0]} + ${build.gpu.label.split(' ')[1] || 'RTX'})`,
        pixPrice: build.totalPix,
        image: 'assets/pichau/pc_cv450.webp'
      });
      closeAllModals();
      openOverlayElement(document.getElementById('cart-drawer'));
    });
  }

  // --- Hero Carousel ---
  let heroTimer = null;

  function goToSlide(index) {
    const slides = document.querySelectorAll('.hero-slide');
    const dots = document.querySelectorAll('.hero-dot');
    state.activeSlide = (index + slides.length) % slides.length;

    slides.forEach((s, i) => s.classList.toggle('is-active', i === state.activeSlide));
    dots.forEach((d, i) => d.classList.toggle('is-active', i === state.activeSlide));
  }

  function startHeroAutoPlay() {
    clearInterval(heroTimer);
    heroTimer = setInterval(() => goToSlide(state.activeSlide + 1), 6500);
  }

  // --- Live Countdown Timer ---
  function startCountdown() {
    const el = document.getElementById('deal-countdown');
    const render = () => {
      const h = String(Math.floor(state.countdownSeconds / 3600)).padStart(2, '0');
      const m = String(Math.floor((state.countdownSeconds % 3600) / 60)).padStart(2, '0');
      const s = String(state.countdownSeconds % 60).padStart(2, '0');
      el.textContent = `${h}:${m}:${s}`;
    };
    render();
    setInterval(() => {
      state.countdownSeconds = state.countdownSeconds > 0 ? state.countdownSeconds - 1 : 3 * 3600 + 42 * 60 + 18;
      render();
    }, 1000);
  }

  // --- Live Search Dropdown ---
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
        const matchesCat = cat === 'all' || p.category === cat;
        const matchesText =
          p.title.toLowerCase().includes(q) || p.categoryLabel.toLowerCase().includes(q);
        return matchesCat && matchesText;
      });

      if (matches.length === 0) {
        resultsBox.innerHTML = `<div class="search-results__empty">Nenhum hardware encontrado para "${input.value}"</div>`;
      } else {
        resultsBox.innerHTML = matches
          .slice(0, 5)
          .map(
            (p) => `
          <button type="button" class="search-results__item" data-quick-view="${p.id}">
            <img src="${p.image}" alt="${p.title}" class="search-results__thumb" />
            <div class="search-results__info">
              <div class="search-results__title">${p.title}</div>
              <div class="search-results__meta">${p.categoryLabel} • ★ ${p.rating.toFixed(1)}</div>
            </div>
            <span class="search-results__price">${formatBRL(p.pixPrice)}</span>
          </button>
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
        syncCategoryUI(select.value);
        renderCatalog();
        document.getElementById('catalogo').scrollIntoView({ behavior: 'smooth' });
      }
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      state.searchQuery = input.value;
      state.activeCategory = select.value;
      resultsBox.classList.remove('is-open');
      syncCategoryUI(state.activeCategory);
      renderCatalog();
      document.getElementById('catalogo').scrollIntoView({ behavior: 'smooth' });
    });

    document.addEventListener('click', (e) => {
      if (!document.getElementById('search-wrap').contains(e.target)) {
        resultsBox.classList.remove('is-open');
      }
    });
  }

  // --- Overlay / Modal / Drawer Manager ---
  const overlay = document.getElementById('overlay');

  function closeAllModals() {
    overlay.classList.remove('is-open');
    document.querySelectorAll('.drawer, .modal').forEach((el) => {
      el.classList.remove('is-open');
      el.setAttribute('aria-hidden', 'true');
    });
    document.body.style.overflow = '';
  }

  function openOverlayElement(el) {
    closeAllModals();
    overlay.classList.add('is-open');
    el.classList.add('is-open');
    el.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  // --- Global Event Delegation ---
  function bindEvents() {
    overlay.addEventListener('click', closeAllModals);

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeAllModals();
    });

    document.addEventListener('click', (e) => {
      const closeBtn = e.target.closest('[data-close-all]');
      if (closeBtn) {
        closeAllModals();
        return;
      }

      const favBtn = e.target.closest('[data-toggle-fav]');
      if (favBtn) {
        e.stopPropagation();
        toggleFavorite(favBtn.dataset.toggleFav);
        return;
      }

      const addCartBtn = e.target.closest('[data-add-cart]');
      if (addCartBtn) {
        e.stopPropagation();
        const prod = getProductById(addCartBtn.dataset.addCart);
        if (prod) addToCart(prod, addCartBtn);
        return;
      }

      const qvTrigger = e.target.closest('[data-quick-view]');
      if (qvTrigger) {
        document.getElementById('search-results').classList.remove('is-open');
        openQuickView(qvTrigger.dataset.quickView);
        return;
      }

      const catTrigger = e.target.closest('[data-filter-cat]');
      if (catTrigger) {
        const cat = catTrigger.dataset.filterCat;
        state.searchQuery = '';
        document.getElementById('search-input').value = '';
        syncCategoryUI(cat);
        renderCatalog();
        document.getElementById('catalogo').scrollIntoView({ behavior: 'smooth' });
        return;
      }

      const openBuilder = e.target.closest('[data-open-builder]');
      if (openBuilder) {
        openOverlayElement(document.getElementById('builder-modal'));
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
    document.getElementById('open-cart-btn').addEventListener('click', () => {
      openOverlayElement(document.getElementById('cart-drawer'));
    });

    document.getElementById('open-favorites-btn').addEventListener('click', () => {
      openOverlayElement(document.getElementById('favorites-drawer'));
    });

    document.getElementById('open-cep-btn').addEventListener('click', () => {
      document.getElementById('cep-input').value = state.location.cep;
      openOverlayElement(document.getElementById('cep-modal'));
    });

    document.getElementById('account-btn').addEventListener('click', () => {
      showToast('Área de login em modo demonstração.');
    });

    // CEP Form
    document.getElementById('cep-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const cep = document.getElementById('cep-input').value.trim() || '01310-100';
      const city = document.getElementById('city-select').value;
      state.location = { city, cep };
      document.getElementById('current-location-label').textContent = `${city} (${cep})`;
      updateCartUI();
      closeAllModals();
      showToast(`Entrega atualizada para ${city}`);
    });

    // Catalog Filter Tabs & Sort
    document.querySelectorAll('#catalog-filter-tabs .filter-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.searchQuery = '';
        document.getElementById('search-input').value = '';
        syncCategoryUI(btn.dataset.cat);
        renderCatalog();
      });
    });

    document.getElementById('catalog-sort').addEventListener('change', (e) => {
      state.sortBy = e.target.value;
      renderCatalog();
    });

    // Hero Controls
    document.getElementById('hero-prev').addEventListener('click', () => {
      goToSlide(state.activeSlide - 1);
      startHeroAutoPlay();
    });
    document.getElementById('hero-next').addEventListener('click', () => {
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
    heroCard.addEventListener('mouseenter', () => clearInterval(heroTimer));
    heroCard.addEventListener('mouseleave', startHeroAutoPlay);

    // Preset Tier Selector
    document.querySelectorAll('#preset-tiers .tier-btn').forEach((btn) => {
      btn.addEventListener('click', () => renderPresetPreview(btn.dataset.tier));
    });

    document.getElementById('add-preset-cart-btn').addEventListener('click', () => {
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
    document.getElementById('newsletter-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const input = document.getElementById('newsletter-email');
      if (input.value.trim()) {
        showToast('E-mail cadastrado! Você receberá nossas ofertas no PIX.');
        input.value = '';
      }
    });
  }

  // --- Theme Toggle (Dark / Light Mode) ---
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
      if (announce) {
        showToast(isLight ? 'Modo claro ativado' : 'Modo escuro ativado');
      }
    };

    const current = document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
    applyTheme(current, false);

    btn.addEventListener('click', () => {
      const next = document.documentElement.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
      applyTheme(next, true);
    });
  }

  // --- Bootstrap ---
  function init() {
    initThemeToggle();
    renderDailyDeals();
    renderCatalog();
    renderPresetPreview('entry');
    initPCBuilderModal();
    updateCartUI();
    updateFavoritesUI();
    initSearch();
    bindEvents();
    startHeroAutoPlay();
    startCountdown();
  }

  document.addEventListener('DOMContentLoaded', init);
})();
