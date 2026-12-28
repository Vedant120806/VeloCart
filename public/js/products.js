/* Velocart Catalog Page */
document.addEventListener('DOMContentLoaded', async () => {
  const params = new URLSearchParams(location.search);
  const isDealsMode = params.get('deals') === '1';
  VC.renderHeader(isDealsMode ? 'deals' : 'products');
  VC.renderFooter();

  const state = {
    category: params.get('category') || 'all',
    search: params.get('search') || '',
    deals: isDealsMode,
    sort: params.get('sort') || 'featured',
    minDiscount: params.get('minDiscount') || '',
    maxPrice: params.get('maxPrice') || '',
  };

  const searchInput = document.getElementById('cat-search');
  const sortSelect = document.getElementById('cat-sort');
  const discSelect = document.getElementById('cat-discount');
  const priceInput = document.getElementById('cat-max-price');
  const priceVal = document.getElementById('cat-max-price-val');
  const dealsCheck = document.getElementById('cat-deals-only');
  const pillsWrap = document.getElementById('cat-pills');
  const grid = document.getElementById('cat-products-grid');
  const countEl = document.getElementById('cat-count');
  const titleEl = document.getElementById('cat-heading');

  if (searchInput) searchInput.value = state.search;
  if (sortSelect) sortSelect.value = state.sort;
  if (discSelect) discSelect.value = state.minDiscount;
  if (dealsCheck) dealsCheck.checked = state.deals;

  async function loadCategories() {
    const res = await VC.api('/api/categories');
    const allChip = `<button type="button" data-cat="all" class="px-4 py-2 rounded-xl text-xs font-semibold border transition-all whitespace-nowrap ${
      state.category === 'all'
        ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
        : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-indigo-400'
    }">All Categories</button>`;
    pillsWrap.innerHTML =
      allChip +
      res.categories
        .map(
          (c) => `<button type="button" data-cat="${VC.escapeHtml(c.slug)}" class="px-4 py-2 rounded-xl text-xs font-semibold border transition-all whitespace-nowrap ${
            state.category === c.slug
              ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
              : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-indigo-400'
          }">${VC.escapeHtml(c.name)}${c.discount_percent > 0 ? ` <span class="opacity-80">(-${Math.round(c.discount_percent)}%)</span>` : ''}</button>`
        )
        .join('');

    pillsWrap.querySelectorAll('[data-cat]').forEach((btn) =>
      btn.addEventListener('click', () => {
        state.category = btn.dataset.cat;
        updateUrl();
        loadCategories();
        loadProducts();
      })
    );
  }

  function updateUrl() {
    const q = new URLSearchParams();
    if (state.category && state.category !== 'all') q.set('category', state.category);
    if (state.search) q.set('search', state.search);
    if (state.deals) q.set('deals', '1');
    if (state.sort !== 'featured') q.set('sort', state.sort);
    if (state.minDiscount) q.set('minDiscount', state.minDiscount);
    if (state.maxPrice) q.set('maxPrice', state.maxPrice);
    history.replaceState(null, '', q.toString() ? `?${q.toString()}` : location.pathname);
  }

  async function loadProducts() {
    const q = new URLSearchParams();
    if (state.category !== 'all') q.set('category', state.category);
    if (state.search) q.set('search', state.search);
    if (state.deals) q.set('deals', '1');
    if (state.sort) q.set('sort', state.sort);
    if (state.minDiscount) q.set('minDiscount', state.minDiscount);
    if (state.maxPrice) q.set('maxPrice', state.maxPrice);

    grid.innerHTML = Array.from({ length: 4 })
      .map(() => `<div class="vc-card h-80 animate-pulse bg-slate-100 dark:bg-slate-900"></div>`)
      .join('');

    try {
      const res = await VC.api(`/api/products?${q.toString()}`);
      VC.cacheProducts(res.products);
      countEl.textContent = `${res.total} product${res.total === 1 ? '' : 's'} found`;
      if (titleEl) {
        titleEl.textContent = state.deals
          ? '⚡ Flash Deals & Mega Discounts'
          : state.search
          ? `Results for "${state.search}"`
          : 'Explore Marketplace';
      }
      if (res.products.length === 0) {
        grid.innerHTML = `
          <div class="col-span-full vc-card p-12 text-center">
            <h2 class="font-display font-bold text-lg text-slate-900 dark:text-white">No matching products found</h2>
            <p class="text-sm text-slate-500 dark:text-slate-400 mt-1 mb-5">Try clearing filters or searching for another keyword.</p>
            <button type="button" id="cat-reset-btn" class="vc-btn-primary text-sm">Reset Filters</button>
          </div>`;
        document.getElementById('cat-reset-btn')?.addEventListener('click', resetFilters);
        return;
      }
      grid.innerHTML = res.products.map(VC.renderProductCard).join('');
      VC.initScrollReveal();
    } catch (err) {
      grid.innerHTML = `<div class="col-span-full text-center text-rose-500 py-10">${VC.escapeHtml(err.message)}</div>`;
    }
  }

  function resetFilters() {
    state.category = 'all';
    state.search = '';
    state.deals = false;
    state.sort = 'featured';
    state.minDiscount = '';
    state.maxPrice = '';
    if (searchInput) searchInput.value = '';
    if (sortSelect) sortSelect.value = 'featured';
    if (discSelect) discSelect.value = '';
    if (priceInput) priceInput.value = '120000';
    if (priceVal) priceVal.textContent = 'Any Price';
    if (dealsCheck) dealsCheck.checked = false;
    updateUrl();
    loadCategories();
    loadProducts();
  }

  let debounceTimer;
  searchInput?.addEventListener('input', () => {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => {
      state.search = searchInput.value.trim();
      updateUrl();
      loadProducts();
    }, 260);
  });

  sortSelect?.addEventListener('change', () => {
    state.sort = sortSelect.value;
    updateUrl();
    loadProducts();
  });

  discSelect?.addEventListener('change', () => {
    state.minDiscount = discSelect.value;
    updateUrl();
    loadProducts();
  });

  priceInput?.addEventListener('input', () => {
    const val = Number(priceInput.value);
    priceVal.textContent = val >= 120000 ? 'Any Price' : `Up to ${VC.formatINR(val)}`;
  });
  priceInput?.addEventListener('change', () => {
    const val = Number(priceInput.value);
    state.maxPrice = val >= 120000 ? '' : String(val);
    updateUrl();
    loadProducts();
  });

  dealsCheck?.addEventListener('change', () => {
    state.deals = dealsCheck.checked;
    updateUrl();
    loadProducts();
  });

  document.getElementById('cat-clear-all')?.addEventListener('click', resetFilters);

  await loadCategories();
  await loadProducts();
});
