/* Velocart Core Shared Client Runtime: Theme, API, Cart, Header/Footer, Modals, Motion */
(() => {
  const STORAGE_CART = 'vc_cart_v1';
  const STORAGE_TOKEN = 'vc_token_v1';
  const STORAGE_THEME = 'vc_theme';
  const STORAGE_COUPON = 'vc_coupon_v1';

  const Icons = {
    headphones: `<svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 18v-6a9 9 0 0 1 18 0v6"/><path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z"/></svg>`,
    laptop: `<svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M2 20h20"/></svg>`,
    watch: `<svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="6"/><path d="M12 10v2l1.5 1.5"/><path d="m16.5 7.5-.3-3.5H7.8L7.5 7.5"/><path d="m7.5 16.5.3 3.5h8.4l.3-3.5"/></svg>`,
    gamepad: `<svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><line x1="6" x2="10" y1="12" y2="12"/><line x1="8" x2="8" y1="10" y2="14"/><line x1="15" x2="15.01" y1="13" y2="13"/><line x1="18" x2="18.01" y1="11" y2="11"/><rect width="20" height="12" x="2" y="6" rx="2"/></svg>`,
    home: `<svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m3 10 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M9 22V12h6v10"/></svg>`,
    smartphone: `<svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect width="14" height="20" x="5" y="2" rx="2"/><path d="M12 18h.01"/></svg>`,
    box: `<svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/></svg>`,
    star: `<svg class="w-3.5 h-3.5 fill-amber-400 text-amber-400" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/></svg>`,
    cart: `<svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/></svg>`,
    sun: `<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>`,
    moon: `<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>`,
    bolt: `<svg class="w-4 h-4" viewBox="0 0 24 24" fill="currentColor"><path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z"/></svg>`,
  };

  function escapeHtml(value) {
    return String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatINR(amount) {
    const n = Math.round(Number(amount || 0));
    return '₹' + n.toLocaleString('en-IN');
  }

  // ---------- Theme (Light by default + Light/Dark toggle synced with meta color-scheme) ----------
  function getTheme() {
    try {
      return localStorage.getItem(STORAGE_THEME) === 'dark' ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  }

  function applyTheme(theme) {
    const isDark = theme === 'dark';
    document.documentElement.classList.toggle('dark', isDark);
    let meta = document.querySelector('meta[name="color-scheme"]');
    if (!meta) {
      meta = document.createElement('meta');
      meta.name = 'color-scheme';
      document.head.appendChild(meta);
    }
    meta.content = isDark ? 'dark' : 'light';
    try {
      localStorage.setItem(STORAGE_THEME, isDark ? 'dark' : 'light');
    } catch {}
    document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
      btn.setAttribute('aria-label', isDark ? 'Switch to light theme' : 'Switch to dark theme');
      btn.setAttribute('aria-pressed', String(isDark));
      btn.innerHTML = isDark
        ? `${Icons.sun}<span class="sr-only">Light mode</span>`
        : `${Icons.moon}<span class="sr-only">Dark mode</span>`;
    });
  }

  function toggleTheme() {
    applyTheme(getTheme() === 'dark' ? 'light' : 'dark');
  }

  window.addEventListener('storage', (e) => {
    if (e.key === STORAGE_THEME) {
      applyTheme(e.newValue === 'dark' ? 'dark' : 'light');
    }
  });

  // ---------- Auth Token & API Wrapper ----------
  function getToken() {
    try {
      return localStorage.getItem(STORAGE_TOKEN) || '';
    } catch {
      return '';
    }
  }

  function setToken(token) {
    try {
      if (token) localStorage.setItem(STORAGE_TOKEN, token);
      else localStorage.removeItem(STORAGE_TOKEN);
    } catch {}
  }

  async function api(url, options = {}) {
    const headers = { ...(options.headers || {}) };
    if (options.body && typeof options.body !== 'string') {
      headers['Content-Type'] = 'application/json';
      options.body = JSON.stringify(options.body);
    }
    const token = getToken();
    if (token && !headers.Authorization) {
      headers.Authorization = `Bearer ${token}`;
    }
    const res = await fetch(url, {
      credentials: 'include',
      ...options,
      headers,
    });
    let data = {};
    try {
      data = await res.json();
    } catch {}
    if (!res.ok) {
      const err = new Error(data.error || `Request failed (${res.status})`);
      err.status = res.status;
      err.data = data;
      throw err;
    }
    return data;
  }

  // ---------- Toast Notifications ----------
  function showToast(message, type = 'success') {
    let wrap = document.getElementById('vc-toast-wrap');
    if (!wrap) {
      wrap = document.createElement('div');
      wrap.id = 'vc-toast-wrap';
      wrap.className = 'fixed bottom-5 right-5 z-[100] flex flex-col gap-2.5 max-w-sm w-[calc(100%-2.5rem)] sm:w-auto pointer-events-none';
      wrap.setAttribute('aria-live', 'polite');
      document.body.appendChild(wrap);
    }
    const el = document.createElement('div');
    const palette =
      type === 'error'
        ? 'bg-rose-600 text-white border-rose-500'
        : type === 'info'
        ? 'bg-slate-900 text-white border-slate-700'
        : 'bg-emerald-600 text-white border-emerald-500';
    el.className = `pointer-events-auto flex items-center gap-2.5 rounded-xl border px-4 py-3 text-sm font-medium shadow-xl transition-all duration-300 translate-y-2 opacity-0 ${palette}`;
    el.innerHTML = `<span class="shrink-0">${type === 'error' ? '⚠️' : type === 'info' ? 'ℹ️' : '✅'}</span><span>${escapeHtml(message)}</span>`;
    wrap.appendChild(el);
    requestAnimationFrame(() => {
      el.classList.remove('translate-y-2', 'opacity-0');
    });
    setTimeout(() => {
      el.classList.add('translate-y-2', 'opacity-0');
      setTimeout(() => el.remove(), 300);
    }, 3200);
  }

  // ---------- Cart Store ----------
  function getCart() {
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE_CART) || '[]');
      return Array.isArray(raw) ? raw : [];
    } catch {
      return [];
    }
  }

  function saveCart(items) {
    try {
      localStorage.setItem(STORAGE_CART, JSON.stringify(items));
    } catch {}
    updateCartBadges();
    renderCartDrawer();
  }

  function addToCart(product, qty = 1) {
    const cart = getCart();
    const id = Number(product.id);
    const existing = cart.find((item) => Number(item.id) === id);
    const quantity = Math.max(1, parseInt(qty, 10) || 1);
    if (existing) {
      existing.quantity = Math.min(99, existing.quantity + quantity);
      existing.final_price = product.final_price ?? existing.final_price;
      existing.price = product.price ?? existing.price;
      existing.effective_discount = product.effective_discount ?? existing.effective_discount;
    } else {
      cart.push({
        id,
        slug: product.slug,
        name: product.name,
        brand: product.brand || '',
        image_url: product.image_url,
        price: Number(product.price),
        final_price: Number(product.final_price ?? product.price),
        effective_discount: Number(product.effective_discount || 0),
        wholesale_min_qty: Number(product.wholesale_min_qty || 10),
        wholesale_discount: Number(product.wholesale_discount || 0),
        quantity,
      });
    }
    saveCart(cart);
    showToast(`${product.name} added to cart`);
    return cart;
  }

  function updateCartQty(id, qty) {
    const cart = getCart();
    const idx = cart.findIndex((i) => Number(i.id) === Number(id));
    if (idx === -1) return;
    if (qty <= 0) cart.splice(idx, 1);
    else cart[idx].quantity = Math.min(99, qty);
    saveCart(cart);
  }

  function removeFromCart(id) {
    saveCart(getCart().filter((i) => Number(i.id) !== Number(id)));
  }

  function clearCart() {
    saveCart([]);
    try {
      localStorage.removeItem(STORAGE_COUPON);
    } catch {}
  }

  function getCartTotals() {
    const cart = getCart();
    let count = 0;
    let mrpTotal = 0;
    let subtotal = 0;
    for (const item of cart) {
      const q = Number(item.quantity || 1);
      count += q;
      const mrp = Number(item.price || 0);
      let unitPrice = Number(item.final_price || mrp);
      if (item.wholesale_discount > 0 && q >= item.wholesale_min_qty) {
        const bestDisc = Math.max(Number(item.effective_discount || 0), Number(item.wholesale_discount || 0));
        unitPrice = Math.round(mrp * (1 - Math.min(95, bestDisc) / 100));
      }
      mrpTotal += mrp * q;
      subtotal += unitPrice * q;
    }
    return {
      count,
      mrpTotal,
      subtotal,
      savings: Math.max(0, mrpTotal - subtotal),
      shipping: subtotal === 0 || subtotal >= 999 ? 0 : 79,
    };
  }

  function updateCartBadges() {
    const { count } = getCartTotals();
    document.querySelectorAll('[data-cart-count]').forEach((el) => {
      el.textContent = String(count);
      el.classList.toggle('hidden', count === 0);
    });
  }

  // ---------- Reusable Futuristic Product Card ----------
  function renderProductCard(p) {
    const hasDiscount = Number(p.effective_discount) > 0;
    const badgeHtml = p.badge
      ? `<span class="inline-flex items-center rounded-full bg-white/90 dark:bg-slate-900/90 backdrop-blur px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-300 border border-indigo-200/70 dark:border-indigo-500/30">${escapeHtml(p.badge)}</span>`
      : '';
    return `
      <article class="vc-card vc-card-hover group flex flex-col overflow-hidden h-full vc-reveal">
        <div class="relative aspect-square bg-[#F1F4FA] dark:bg-slate-900/80 overflow-hidden">
          <a href="/product.html?slug=${encodeURIComponent(p.slug)}" class="block w-full h-full">
            <img src="${escapeHtml(p.image_url)}" alt="${escapeHtml(p.name)}" loading="lazy"
              onerror="this.src='/images/prod-headphones.jpg'"
              class="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-105" />
          </a>
          <div class="absolute top-3 left-3 flex flex-col items-start gap-1.5">
            ${hasDiscount ? `<span class="vc-badge-discount">-${Math.round(p.effective_discount)}% OFF</span>` : ''}
            ${badgeHtml}
          </div>
          <button type="button" data-quick-add="${p.id}"
            aria-label="Add ${escapeHtml(p.name)} to cart"
            class="absolute bottom-3 right-3 h-10 w-10 rounded-xl bg-white/95 dark:bg-slate-900/95 text-indigo-600 dark:text-indigo-300 shadow-lg border border-slate-200/80 dark:border-slate-700 flex items-center justify-center translate-y-2 opacity-90 sm:opacity-0 sm:group-hover:translate-y-0 sm:group-hover:opacity-100 hover:bg-indigo-600 hover:text-white dark:hover:bg-indigo-500 transition-all duration-200">
            ${Icons.cart}
          </button>
        </div>
        <div class="p-4 flex flex-col flex-1">
          <div class="flex items-center justify-between gap-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
            <span class="truncate">${escapeHtml(p.brand || p.category_name)}</span>
            <span class="inline-flex items-center gap-1 text-slate-700 dark:text-slate-200 shrink-0">${Icons.star} ${Number(p.rating || 4.6).toFixed(1)}</span>
          </div>
          <a href="/product.html?slug=${encodeURIComponent(p.slug)}"
            class="font-semibold text-[15px] leading-snug text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors line-clamp-2 mb-2">
            ${escapeHtml(p.name)}
          </a>
          <div class="mt-auto pt-2">
            <div class="flex items-baseline gap-2 flex-wrap">
              <span class="font-display text-lg font-bold text-slate-900 dark:text-white">${formatINR(p.final_price)}</span>
              ${hasDiscount ? `<span class="text-xs text-slate-400 line-through">${formatINR(p.price)}</span>` : ''}
            </div>
            ${p.wholesale_discount > 0 ? `<p class="text-[11px] text-cyan-700 dark:text-cyan-400 font-medium mt-1">Bulk ${p.wholesale_min_qty}+ pcs: ${Math.round(p.wholesale_discount)}% off</p>` : ''}
            <div class="mt-3 flex gap-2">
              <button type="button" data-quick-add="${p.id}"
                class="flex-1 rounded-xl bg-slate-900 dark:bg-indigo-600 hover:bg-indigo-600 dark:hover:bg-indigo-500 text-white text-xs font-semibold py-2.5 px-3 transition-colors active:scale-[0.98]">
                Add to Cart
              </button>
              <a href="/product.html?slug=${encodeURIComponent(p.slug)}"
                class="rounded-xl border border-slate-200 dark:border-slate-700 hover:border-indigo-400 text-slate-700 dark:text-slate-200 text-xs font-semibold py-2.5 px-3 transition-colors">
                View
              </a>
            </div>
          </div>
        </div>
      </article>`;
  }

  // Keep a lookup cache of rendered products for quick-add buttons
  const productCache = new Map();
  function cacheProducts(list) {
    (list || []).forEach((p) => productCache.set(Number(p.id), p));
  }

  // ---------- Brand SVG Wordmark ----------
  function logoSvg() {
    return `
      <span class="inline-flex items-center gap-2.5 select-none">
        <span class="relative flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 via-violet-600 to-cyan-500 shadow-glow shrink-0">
          <svg class="w-5 h-5" viewBox="0 0 48 48" fill="none" aria-hidden="true">
            <path d="M9 12L19 37H25.2L39 12H32L22.5 29.2L16.1 12H9Z" fill="#FFFFFF"/>
            <circle cx="36" cy="35" r="4" fill="#22D3EE"/>
          </svg>
        </span>
        <span class="font-display text-xl font-extrabold tracking-tight bg-gradient-to-r from-slate-900 via-indigo-700 to-cyan-600 dark:from-white dark:via-indigo-300 dark:to-cyan-300 bg-clip-text text-transparent">
          Velocart
        </span>
      </span>`;
  }

  // ---------- Shared Header, Mini-Cart Drawer & Footer ----------
  let currentUser = null;

  function renderHeader(activePage = 'home') {
    const host = document.getElementById('vc-header');
    if (!host) return;
    const navLink = (href, label, key) =>
      `<a href="${href}" class="text-sm font-medium transition-colors whitespace-nowrap ${
        activePage === key
          ? 'text-indigo-600 dark:text-indigo-400 font-semibold'
          : 'text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-white'
      }">${label}</a>`;

    host.innerHTML = `
      <!-- Top futuristic promo strip -->
      <div class="bg-gradient-to-r from-indigo-600 via-violet-600 to-cyan-600 text-white text-[12px] font-medium">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-8 flex items-center justify-between gap-4">
          <p class="truncate flex items-center gap-1.5">
            ${Icons.bolt}
            <span>Free Express Delivery over ₹999 · Use <strong class="underline decoration-cyan-300">VELO10</strong> for 10% OFF</span>
          </p>
          <div class="hidden sm:flex items-center gap-4 shrink-0 text-white/90">
            <a href="/blogs.html" class="hover:text-white transition-colors">Tech Journal</a>
            <a href="/admin.html" class="hover:text-white transition-colors">Seller / Admin</a>
          </div>
        </div>
      </div>

      <!-- Main sticky glass header -->
      <header class="sticky top-0 z-40 vc-glass border-b border-slate-200/70 dark:border-slate-800/80 shadow-sm">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
          <div class="flex items-center gap-6 shrink-0">
            <a href="/" aria-label="Velocart Home">${logoSvg()}</a>
            <nav class="hidden lg:flex items-center gap-5" aria-label="Main navigation">
              ${navLink('/', 'Home', 'home')}
              ${navLink('/products.html', 'Shop', 'products')}
              ${navLink('/products.html?deals=1', 'Flash Deals', 'deals')}
              ${navLink('/blogs.html', 'Blogs', 'blogs')}
            </nav>
          </div>

          <!-- Global Search -->
          <form action="/products.html" method="GET" class="hidden md:flex flex-1 max-w-md mx-2 relative">
            <input type="search" name="search" id="vc-header-search" placeholder="Search gadgets, laptops, audio, brands..."
              aria-label="Search products"
              class="w-full rounded-xl bg-slate-100/90 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/80 pl-10 pr-4 py-2 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:bg-white dark:focus:bg-slate-900 transition-all" />
            <svg class="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
          </form>

          <!-- Action controls -->
          <div class="flex items-center gap-2 shrink-0">
            <button type="button" data-theme-toggle
              class="h-9 w-9 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-amber-300 flex items-center justify-center hover:border-indigo-400 transition-colors"
              aria-label="Toggle theme"></button>

            <a href="/auth.html" id="vc-account-link"
              class="hidden sm:inline-flex items-center gap-2 h-9 px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-800 dark:text-slate-100 hover:border-indigo-400 transition-colors">
              <span>Sign In</span>
            </a>

            <button type="button" id="vc-cart-open-btn"
              class="relative h-9 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white flex items-center gap-1.5 text-xs font-semibold shadow-sm transition-colors"
              aria-label="Open shopping cart">
              ${Icons.cart}
              <span class="hidden sm:inline">Cart</span>
              <span data-cart-count class="hidden ml-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-cyan-400 text-slate-950 text-[10px] font-extrabold flex items-center justify-center">0</span>
            </button>

            <button type="button" id="vc-mobile-menu-btn"
              class="lg:hidden h-9 w-9 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 flex items-center justify-center"
              aria-label="Open navigation menu">
              <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="18" y2="18"/></svg>
            </button>
          </div>
        </div>
      </header>

      <!-- Native <dialog> Cart Drawer -->
      <dialog id="vc-cart-drawer" closedby="any" class="vc-drawer w-full max-w-md" aria-labelledby="vc-cart-title">
        <div class="h-full bg-white dark:bg-[#0D1322] border-l border-slate-200 dark:border-slate-800 flex flex-col shadow-2xl">
          <div class="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <h1 id="vc-cart-title" class="font-display text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              Your Cart <span data-cart-count class="hidden text-xs font-bold px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">0</span>
            </h1>
            <button type="button" data-close-cart class="h-8 w-8 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 flex items-center justify-center" aria-label="Close cart">✕</button>
          </div>
          <div id="vc-cart-drawer-body" class="flex-1 overflow-y-auto p-5 space-y-3"></div>
          <div id="vc-cart-drawer-foot" class="p-5 border-t border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/60"></div>
        </div>
      </dialog>

      <!-- Native <dialog> Mobile Menu Drawer -->
      <dialog id="vc-mobile-drawer" closedby="any" class="vc-drawer w-full max-w-xs" aria-labelledby="vc-mobile-title">
        <div class="h-full bg-white dark:bg-[#0D1322] border-l border-slate-200 dark:border-slate-800 flex flex-col p-5 shadow-2xl">
          <div class="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800">
            <h1 id="vc-mobile-title" class="font-display font-bold text-lg text-slate-900 dark:text-white">Menu</h1>
            <button type="button" data-close-mobile class="h-8 w-8 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 flex items-center justify-center" aria-label="Close menu">✕</button>
          </div>
          <form action="/products.html" method="GET" class="mt-4">
            <input type="search" name="search" placeholder="Search Velocart..." class="vc-input" aria-label="Search products" />
          </form>
          <nav class="mt-5 flex flex-col gap-1" aria-label="Mobile navigation">
            <a href="/" class="px-3 py-2.5 rounded-xl font-medium text-slate-800 dark:text-slate-100 hover:bg-indigo-50 dark:hover:bg-slate-800">Home</a>
            <a href="/products.html" class="px-3 py-2.5 rounded-xl font-medium text-slate-800 dark:text-slate-100 hover:bg-indigo-50 dark:hover:bg-slate-800">All Products</a>
            <a href="/products.html?deals=1" class="px-3 py-2.5 rounded-xl font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-slate-800">⚡ Flash Deals</a>
            <a href="/blogs.html" class="px-3 py-2.5 rounded-xl font-medium text-slate-800 dark:text-slate-100 hover:bg-indigo-50 dark:hover:bg-slate-800">Technical Blogs</a>
            <a href="/cart.html" class="px-3 py-2.5 rounded-xl font-medium text-slate-800 dark:text-slate-100 hover:bg-indigo-50 dark:hover:bg-slate-800">Cart & Checkout</a>
            <a href="/auth.html" class="px-3 py-2.5 rounded-xl font-medium text-slate-800 dark:text-slate-100 hover:bg-indigo-50 dark:hover:bg-slate-800">Account / Sign In</a>
            <a href="/admin.html" class="px-3 py-2.5 rounded-xl font-medium text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-slate-800">Admin Console</a>
          </nav>
        </div>
      </dialog>
    `;

    // Wire events
    host.querySelectorAll('[data-theme-toggle]').forEach((btn) => btn.addEventListener('click', toggleTheme));
    applyTheme(getTheme());

    const cartDrawer = document.getElementById('vc-cart-drawer');
    const mobileDrawer = document.getElementById('vc-mobile-drawer');
    document.getElementById('vc-cart-open-btn')?.addEventListener('click', () => {
      renderCartDrawer();
      cartDrawer?.showModal();
    });
    host.querySelector('[data-close-cart]')?.addEventListener('click', () => cartDrawer?.close());
    document.getElementById('vc-mobile-menu-btn')?.addEventListener('click', () => mobileDrawer?.showModal());
    host.querySelector('[data-close-mobile]')?.addEventListener('click', () => mobileDrawer?.close());

    // Fallback light dismiss for browsers without dialog closedby
    if (typeof HTMLDialogElement !== 'undefined' && !('closedBy' in HTMLDialogElement.prototype)) {
      [cartDrawer, mobileDrawer].filter(Boolean).forEach((dlg) => {
        let downOut = false;
        const outside = (e) => {
          const r = dlg.getBoundingClientRect();
          return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
        };
        dlg.addEventListener('pointerdown', (e) => { downOut = outside(e); });
        dlg.addEventListener('pointerup', (e) => { if (downOut && outside(e)) dlg.close(); });
      });
    }

    updateCartBadges();
    renderCartDrawer();
    syncAuthHeader();
  }

  function renderCartDrawer() {
    const body = document.getElementById('vc-cart-drawer-body');
    const foot = document.getElementById('vc-cart-drawer-foot');
    if (!body || !foot) return;

    const cart = getCart();
    const totals = getCartTotals();

    if (cart.length === 0) {
      body.innerHTML = `
        <div class="h-full flex flex-col items-center justify-center text-center py-12 px-4">
          <div class="w-16 h-16 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-500 flex items-center justify-center mb-4">
            ${Icons.cart}
          </div>
          <h2 class="font-display font-bold text-slate-900 dark:text-white text-base">Your cart is empty</h2>
          <p class="text-sm text-slate-500 dark:text-slate-400 mt-1 mb-5">Explore trending electronics, laptops, wearables & bulk deals.</p>
          <a href="/products.html" class="vc-btn-primary text-sm">Browse Marketplace</a>
        </div>`;
      foot.innerHTML = '';
      return;
    }

    body.innerHTML = cart
      .map(
        (item) => `
      <div class="flex gap-3 p-3 rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50">
        <img src="${escapeHtml(item.image_url)}" alt="${escapeHtml(item.name)}" class="w-16 h-16 rounded-xl object-cover bg-white shrink-0" onerror="this.src='/images/prod-headphones.jpg'"/>
        <div class="flex-1 min-w-0">
          <a href="/product.html?slug=${encodeURIComponent(item.slug || '')}" class="text-sm font-semibold text-slate-900 dark:text-white line-clamp-1 hover:text-indigo-600">${escapeHtml(item.name)}</a>
          <div class="flex items-center gap-2 mt-0.5">
            <span class="font-display text-sm font-bold text-slate-900 dark:text-white">${formatINR(item.final_price)}</span>
            ${item.price > item.final_price ? `<span class="text-[11px] text-slate-400 line-through">${formatINR(item.price)}</span>` : ''}
          </div>
          <div class="flex items-center justify-between mt-2">
            <div class="inline-flex items-center rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900">
              <button type="button" data-cart-dec="${item.id}" class="w-7 h-7 text-sm font-bold hover:bg-slate-100 dark:hover:bg-slate-800 rounded-l-lg" aria-label="Decrease quantity">−</button>
              <span class="w-7 text-center text-xs font-semibold">${item.quantity}</span>
              <button type="button" data-cart-inc="${item.id}" class="w-7 h-7 text-sm font-bold hover:bg-slate-100 dark:hover:bg-slate-800 rounded-r-lg" aria-label="Increase quantity">+</button>
            </div>
            <button type="button" data-cart-del="${item.id}" class="text-xs text-rose-500 hover:text-rose-600 font-medium">Remove</button>
          </div>
        </div>
      </div>`
      )
      .join('');

    foot.innerHTML = `
      <div class="space-y-1.5 text-sm mb-4">
        <div class="flex justify-between text-slate-600 dark:text-slate-300">
          <span>Subtotal (${totals.count} items)</span>
          <span class="font-semibold text-slate-900 dark:text-white">${formatINR(totals.subtotal)}</span>
        </div>
        ${totals.savings > 0 ? `<div class="flex justify-between text-emerald-600 dark:text-emerald-400 font-medium"><span>Instant Savings</span><span>-${formatINR(totals.savings)}</span></div>` : ''}
        <div class="flex justify-between text-slate-600 dark:text-slate-300">
          <span>Delivery</span>
          <span class="${totals.shipping === 0 ? 'text-emerald-600 font-semibold' : ''}">${totals.shipping === 0 ? 'FREE' : formatINR(totals.shipping)}</span>
        </div>
      </div>
      <a href="/cart.html" class="vc-btn-primary w-full text-sm">Proceed to Checkout</a>
    `;

    body.querySelectorAll('[data-cart-dec]').forEach((b) =>
      b.addEventListener('click', () => {
        const it = getCart().find((x) => Number(x.id) === Number(b.dataset.cartDec));
        if (it) updateCartQty(it.id, it.quantity - 1);
      })
    );
    body.querySelectorAll('[data-cart-inc]').forEach((b) =>
      b.addEventListener('click', () => {
        const it = getCart().find((x) => Number(x.id) === Number(b.dataset.cartInc));
        if (it) updateCartQty(it.id, it.quantity + 1);
      })
    );
    body.querySelectorAll('[data-cart-del]').forEach((b) =>
      b.addEventListener('click', () => removeFromCart(b.dataset.cartDel))
    );
  }

  async function syncAuthHeader() {
    try {
      const data = await api('/api/auth/me');
      currentUser = data.authenticated ? data.user : null;
      const link = document.getElementById('vc-account-link');
      if (link) {
        if (currentUser) {
          const isAdmin = currentUser.role === 'admin';
          link.href = isAdmin ? '/admin.html' : '/auth.html';
          link.innerHTML = `<span class="w-5 h-5 rounded-full bg-indigo-100 dark:bg-indigo-900 text-indigo-700 dark:text-indigo-200 flex items-center justify-center text-[10px] font-bold">${escapeHtml(currentUser.name.charAt(0).toUpperCase())}</span><span class="max-w-[90px] truncate">${escapeHtml(isAdmin ? 'Admin' : currentUser.name.split(' ')[0])}</span>`;
        } else {
          link.href = '/auth.html';
          link.innerHTML = `<span>Sign In</span>`;
        }
      }
      window.dispatchEvent(new CustomEvent('vc:auth-ready', { detail: { user: currentUser } }));
    } catch {}
  }

  function renderFooter() {
    const host = document.getElementById('vc-footer');
    if (!host) return;
    host.innerHTML = `
      <footer class="mt-20 border-t border-slate-200/80 dark:border-slate-800/80 bg-white dark:bg-[#0A0F1C]">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
          <div class="space-y-4">
            <a href="/">${logoSvg()}</a>
            <p class="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              The next-generation commerce marketplace engineered for lightning-fast discovery, verified wholesale & retail pricing, and futuristic tech curated daily.
            </p>
            <div class="flex items-center gap-2 text-xs font-semibold text-indigo-600 dark:text-indigo-400">
              <span class="inline-flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
              <span>Global Express & B2B Ready</span>
            </div>
          </div>
          <div>
            <h3 class="font-display font-bold text-sm uppercase tracking-wider text-slate-900 dark:text-white mb-4">Marketplace</h3>
            <ul class="space-y-2.5 text-sm text-slate-600 dark:text-slate-400">
              <li><a href="/products.html" class="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">All Products</a></li>
              <li><a href="/products.html?deals=1" class="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">Flash Deals & Discounts</a></li>
              <li><a href="/products.html?category=electronics-audio" class="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">Electronics & Audio</a></li>
              <li><a href="/products.html?category=laptops-computing" class="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">Laptops & Computing</a></li>
              <li><a href="/products.html?category=smart-wearables" class="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">Smart Wearables</a></li>
            </ul>
          </div>
          <div>
            <h3 class="font-display font-bold text-sm uppercase tracking-wider text-slate-900 dark:text-white mb-4">Company & Tech</h3>
            <ul class="space-y-2.5 text-sm text-slate-600 dark:text-slate-400">
              <li><a href="/blogs.html" class="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">Engineering Blogs</a></li>
              <li><a href="/auth.html" class="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">My Account & Orders</a></li>
              <li><a href="/cart.html" class="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">Shopping Cart</a></li>
              <li><a href="/admin.html" class="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">Admin Dashboard</a></li>
              <li><a href="/sitemap.xml" class="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">XML Sitemap</a></li>
            </ul>
          </div>
          <div>
            <h3 class="font-display font-bold text-sm uppercase tracking-wider text-slate-900 dark:text-white mb-4">Stay Ahead</h3>
            <p class="text-sm text-slate-600 dark:text-slate-400 mb-3">Get flash deal alerts and deep-dive engineering stories.</p>
            <form id="vc-newsletter-form" class="flex gap-2">
              <input type="email" required placeholder="you@example.com" aria-label="Email for newsletter"
                class="vc-input text-xs py-2" />
              <button type="submit" class="vc-btn-primary text-xs px-4 py-2 shrink-0">Join</button>
            </form>
            <p class="text-[11px] text-slate-400 mt-3">Trusted SSL Checkout · UPI · Cards · COD</p>
          </div>
        </div>
        <div class="border-t border-slate-200/70 dark:border-slate-800/70">
          <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
            <p>© ${new Date().getFullYear()} Velocart Commerce Technologies. All rights reserved.</p>
            <p>Built for speed · Light & Dark Mode · Mobile First</p>
          </div>
        </div>
      </footer>
    `;

    document.getElementById('vc-newsletter-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const input = e.target.querySelector('input[type="email"]');
      try {
        const res = await api('/api/newsletter', { method: 'POST', body: { email: input.value } });
        showToast(res.message);
        input.value = '';
      } catch (err) {
        showToast(err.message, 'error');
      }
    });
  }

  // Global delegated quick-add handler
  document.addEventListener('click', async (e) => {
    const btn = e.target.closest('[data-quick-add]');
    if (!btn) return;
    e.preventDefault();
    const id = Number(btn.dataset.quickAdd);
    let prod = productCache.get(id);
    if (!prod) {
      try {
        const res = await api(`/api/products/${id}`);
        prod = res.product;
        productCache.set(id, prod);
      } catch {
        showToast('Could not add product', 'error');
        return;
      }
    }
    addToCart(prod, 1);
  });

  // Scroll-reveal fallback for browsers without CSS view() timeline
  function initScrollReveal() {
    const supportsViewTimeline =
      typeof CSS !== 'undefined' &&
      CSS.supports('(animation-timeline: view()) and (animation-range: entry)');
    if (supportsViewTimeline || !matchMedia('(prefers-reduced-motion: no-preference)').matches) {
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.1 }
    );
    document.querySelectorAll('.vc-reveal').forEach((el) => {
      el.classList.add('vc-reveal-fallback');
      observer.observe(el);
    });
  }

  window.VC = {
    Icons,
    escapeHtml,
    formatINR,
    api,
    showToast,
    getTheme,
    applyTheme,
    toggleTheme,
    getToken,
    setToken,
    getCart,
    saveCart,
    addToCart,
    updateCartQty,
    removeFromCart,
    clearCart,
    getCartTotals,
    updateCartBadges,
    renderProductCard,
    cacheProducts,
    renderHeader,
    renderFooter,
    initScrollReveal,
    getCurrentUser: () => currentUser,
    syncAuthHeader,
    STORAGE_COUPON,
  };
})();
