/* Velocart Homepage Logic */
document.addEventListener('DOMContentLoaded', async () => {
  VC.renderHeader('home');
  VC.renderFooter();

  // Live Flash Deal Countdown (midnight local reset)
  function startCountdown() {
    const el = document.getElementById('vc-countdown');
    if (!el) return;
    const tick = () => {
      const now = new Date();
      const end = new Date(now);
      end.setHours(23, 59, 59, 999);
      const diff = Math.max(0, end.getTime() - now.getTime());
      const hrs = String(Math.floor(diff / 3600000)).padStart(2, '0');
      const mins = String(Math.floor((diff % 3600000) / 60000)).padStart(2, '0');
      const secs = String(Math.floor((diff % 60000) / 1000)).padStart(2, '0');
      el.innerHTML = `
        <span class="px-2 py-1 rounded-lg bg-white/15 font-mono font-bold">${hrs}h</span>
        <span>:</span>
        <span class="px-2 py-1 rounded-lg bg-white/15 font-mono font-bold">${mins}m</span>
        <span>:</span>
        <span class="px-2 py-1 rounded-lg bg-white/15 font-mono font-bold">${secs}s</span>
      `;
    };
    tick();
    setInterval(tick, 1000);
  }
  startCountdown();

  try {
    const [catRes, featRes, dealRes, blogRes] = await Promise.all([
      VC.api('/api/categories'),
      VC.api('/api/products?featured=1&limit=8'),
      VC.api('/api/products?deals=1&limit=4'),
      VC.api('/api/blogs'),
    ]);

    // Categories strip
    const catGrid = document.getElementById('vc-categories-grid');
    if (catGrid) {
      catGrid.innerHTML = catRes.categories
        .map(
          (c) => `
        <a href="/products.html?category=${encodeURIComponent(c.slug)}"
          class="vc-card vc-card-hover p-4 flex flex-col items-center text-center gap-2.5 group">
          <div class="h-12 w-12 rounded-2xl flex items-center justify-center text-white shadow-sm transition-transform duration-300 group-hover:scale-110"
            style="background: linear-gradient(135deg, ${VC.escapeHtml(c.color || '#4F46E5')}, #06B6D4);">
            ${VC.Icons[c.icon] || VC.Icons.box}
          </div>
          <div>
            <p class="text-sm font-semibold text-slate-900 dark:text-white leading-tight">${VC.escapeHtml(c.name)}</p>
            <p class="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">${c.product_count} items${c.discount_percent > 0 ? ` · <span class="text-rose-500 font-semibold">${Math.round(c.discount_percent)}%+ off</span>` : ''}</p>
          </div>
        </a>`
        )
        .join('');
    }

    // Flash Deals
    const dealsGrid = document.getElementById('vc-deals-grid');
    if (dealsGrid) {
      VC.cacheProducts(dealRes.products);
      dealsGrid.innerHTML = dealRes.products.map(VC.renderProductCard).join('');
    }

    // Featured Marketplace Picks
    const featGrid = document.getElementById('vc-featured-grid');
    if (featGrid) {
      VC.cacheProducts(featRes.products);
      featGrid.innerHTML = featRes.products.map(VC.renderProductCard).join('');
    }

    // Technical Blogs Preview
    const blogGrid = document.getElementById('vc-home-blogs');
    if (blogGrid) {
      blogGrid.innerHTML = blogRes.blogs
        .slice(0, 3)
        .map(
          (b) => `
        <article class="vc-card vc-card-hover overflow-hidden flex flex-col group vc-reveal">
          <a href="/blog-post.html?slug=${encodeURIComponent(b.slug)}" class="block aspect-video bg-slate-100 dark:bg-slate-900 overflow-hidden">
            <img src="${VC.escapeHtml(b.cover_image)}" alt="${VC.escapeHtml(b.title)}" loading="lazy"
              onerror="this.src='/images/blog-edge-ai.jpg'"
              class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
          </a>
          <div class="p-5 flex flex-col flex-1">
            <div class="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 mb-2">
              <span>${VC.escapeHtml(b.category)}</span>
              <span class="text-slate-400">${VC.escapeHtml(b.read_time)}</span>
            </div>
            <h3 class="font-display font-bold text-lg text-slate-900 dark:text-white leading-snug group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors mb-2">
              <a href="/blog-post.html?slug=${encodeURIComponent(b.slug)}">${VC.escapeHtml(b.title)}</a>
            </h3>
            <p class="text-sm text-slate-600 dark:text-slate-400 line-clamp-2 mb-4">${VC.escapeHtml(b.excerpt)}</p>
            <div class="mt-auto flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 pt-3 border-t border-slate-100 dark:border-slate-800">
              <span>${VC.escapeHtml(b.author_name)}</span>
              <a href="/blog-post.html?slug=${encodeURIComponent(b.slug)}" class="font-semibold text-indigo-600 dark:text-indigo-400 hover:underline">Read article →</a>
            </div>
          </div>
        </article>`
        )
        .join('');
    }

    // Active Coupons marquee strip
    try {
      const cpRes = await VC.api('/api/coupons/active');
      const strip = document.getElementById('vc-coupon-strip');
      if (strip && cpRes.coupons.length > 0) {
        strip.innerHTML = cpRes.coupons
          .map(
            (cp) => `
          <div class="flex items-center gap-3 px-4 py-3 rounded-2xl bg-white dark:bg-slate-900/90 border border-dashed border-indigo-300 dark:border-indigo-700/70">
            <span class="font-mono text-xs font-extrabold px-2.5 py-1 rounded-lg bg-indigo-600 text-white">${VC.escapeHtml(cp.code)}</span>
            <div class="min-w-0 flex-1">
              <p class="text-xs font-semibold text-slate-900 dark:text-white truncate">${VC.escapeHtml(cp.title)}</p>
              <p class="text-[11px] text-slate-500 dark:text-slate-400">Min order ${VC.formatINR(cp.min_order_amount)}</p>
            </div>
            <button type="button" data-copy-code="${VC.escapeHtml(cp.code)}"
              class="text-[11px] font-bold text-indigo-600 dark:text-indigo-400 hover:underline shrink-0">Copy</button>
          </div>`
          )
          .join('');
        strip.querySelectorAll('[data-copy-code]').forEach((btn) =>
          btn.addEventListener('click', () => {
            navigator.clipboard?.writeText(btn.dataset.copyCode);
            VC.showToast(`Coupon ${btn.dataset.copyCode} copied!`);
          })
        );
      }
    } catch {}

    VC.initScrollReveal();
  } catch (err) {
    console.error(err);
    VC.showToast('Failed to load storefront data', 'error');
  }
});
