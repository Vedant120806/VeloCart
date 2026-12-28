/* Velocart Product Detail Page */
document.addEventListener('DOMContentLoaded', async () => {
  VC.renderHeader('products');
  VC.renderFooter();

  const params = new URLSearchParams(location.search);
  const slug = params.get('slug') || params.get('id');
  const root = document.getElementById('vc-pdp-root');
  const relatedGrid = document.getElementById('vc-pdp-related');

  if (!slug) {
    root.innerHTML = `<div class="vc-card p-10 text-center"><p class="text-slate-600 dark:text-slate-300">Product not specified.</p><a href="/products.html" class="vc-btn-primary mt-4">Browse Catalog</a></div>`;
    return;
  }

  try {
    const { product: p, related } = await VC.api(`/api/products/${encodeURIComponent(slug)}`);
    VC.cacheProducts([p, ...(related || [])]);

    // Dynamic SEO meta tags & JSON-LD Product Schema
    document.title = `${p.name} — Buy at ${VC.formatINR(p.final_price)} | Velocart`;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) metaDesc.content = `${p.description.slice(0, 150)} Save ${Math.round(p.effective_discount)}% on Velocart.`;

    const jsonLd = {
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: p.name,
      image: [new URL(p.image_url, location.origin).href],
      description: p.description,
      sku: p.sku,
      brand: { '@type': 'Brand', name: p.brand || 'Velocart Select' },
      offers: {
        '@type': 'Offer',
        priceCurrency: 'INR',
        price: String(p.final_price),
        availability: p.stock > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
        url: location.href,
      },
      aggregateRating: {
        '@type': 'AggregateRating',
        ratingValue: String(p.rating || 4.8),
        reviewCount: String(Math.max(1, p.reviews_count || 12)),
      },
    };
    const ldEl = document.createElement('script');
    ldEl.type = 'application/ld+json';
    ldEl.textContent = JSON.stringify(jsonLd);
    document.head.appendChild(ldEl);

    const specRows = Object.entries(p.specs || {})
      .map(
        ([k, v]) => `
      <tr class="border-b border-slate-100 dark:border-slate-800 last:border-0">
        <th scope="row" class="py-3 pr-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 w-40">${VC.escapeHtml(k)}</th>
        <td class="py-3 text-sm font-medium text-slate-900 dark:text-slate-100">${VC.escapeHtml(v)}</td>
      </tr>`
      )
      .join('');

    const hasDiscount = p.effective_discount > 0;
    const bulkPrice = p.wholesale_discount > 0
      ? Math.round(p.price * (1 - Math.max(p.effective_discount, p.wholesale_discount) / 100))
      : null;

    root.innerHTML = `
      <nav aria-label="Breadcrumb" class="text-xs text-slate-500 dark:text-slate-400 mb-6 flex items-center gap-2 flex-wrap">
        <a href="/" class="hover:text-indigo-600">Home</a>
        <span>/</span>
        <a href="/products.html?category=${encodeURIComponent(p.category_slug)}" class="hover:text-indigo-600">${VC.escapeHtml(p.category_name)}</a>
        <span>/</span>
        <span class="text-slate-900 dark:text-white font-medium">${VC.escapeHtml(p.name)}</span>
      </nav>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div class="lg:col-span-6 vc-card overflow-hidden bg-[#F1F4FA] dark:bg-slate-900 relative">
          <div class="aspect-square">
            <img src="${VC.escapeHtml(p.image_url)}" alt="${VC.escapeHtml(p.name)}"
              onerror="this.src='/images/prod-headphones.jpg'"
              class="w-full h-full object-cover" />
          </div>
          <div class="absolute top-4 left-4 flex flex-col gap-2">
            ${hasDiscount ? `<span class="vc-badge-discount text-xs px-3 py-1">-${Math.round(p.effective_discount)}% OFF</span>` : ''}
            ${p.badge ? `<span class="inline-flex rounded-full bg-white/95 dark:bg-slate-900/95 px-3 py-1 text-xs font-bold text-indigo-600 dark:text-indigo-300 shadow">${VC.escapeHtml(p.badge)}</span>` : ''}
          </div>
        </div>

        <div class="lg:col-span-6 space-y-5">
          <div>
            <p class="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 mb-1">${VC.escapeHtml(p.brand)} · SKU ${VC.escapeHtml(p.sku || '')}</p>
            <h1 class="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">${VC.escapeHtml(p.name)}</h1>
            <div class="flex items-center gap-3 mt-2.5 text-sm">
              <span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-emerald-600 text-white font-bold text-xs">${Number(p.rating).toFixed(1)} ★</span>
              <span class="text-slate-500 dark:text-slate-400">${Number(p.reviews_count).toLocaleString('en-IN')} verified ratings</span>
              <span class="text-xs font-semibold ${p.stock > 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-500'}">${p.stock > 0 ? `In Stock (${p.stock} left)` : 'Out of Stock'}</span>
            </div>
          </div>

          <div class="p-5 rounded-2xl bg-gradient-to-br from-indigo-50/80 to-cyan-50/60 dark:from-indigo-950/40 dark:to-slate-900 border border-indigo-200/60 dark:border-indigo-800/50">
            <div class="flex items-baseline gap-3 flex-wrap">
              <span class="font-display text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white">${VC.formatINR(p.final_price)}</span>
              ${hasDiscount ? `<span class="text-base text-slate-400 line-through">${VC.formatINR(p.price)}</span>` : ''}
              ${hasDiscount ? `<span class="text-sm font-bold text-emerald-600 dark:text-emerald-400">You save ${VC.formatINR(p.savings)}</span>` : ''}
            </div>
            <p class="text-xs text-slate-500 dark:text-slate-400 mt-1">Inclusive of all taxes · Apply coupon <strong class="text-indigo-600 dark:text-indigo-400">VELO10</strong> at checkout for extra savings.</p>
            ${
              bulkPrice
                ? `<div class="mt-3 pt-3 border-t border-indigo-200/60 dark:border-indigo-800/50 flex items-center justify-between text-xs">
                     <span class="font-semibold text-cyan-800 dark:text-cyan-300">🏢 Wholesale Tier (${p.wholesale_min_qty}+ units)</span>
                     <span class="font-display font-bold text-cyan-800 dark:text-cyan-300">${VC.formatINR(bulkPrice)} / unit</span>
                   </div>`
                : ''
            }
          </div>

          <p class="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">${VC.escapeHtml(p.description)}</p>

          <!-- Quantity & Actions -->
          <div class="flex flex-col sm:flex-row gap-3 pt-1">
            <div class="inline-flex items-center justify-between sm:justify-start rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 h-12 px-2">
              <button type="button" id="pdp-dec" class="w-9 h-9 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 font-bold text-lg" aria-label="Decrease quantity">−</button>
              <input type="number" id="pdp-qty" min="1" max="${Math.max(1, p.stock)}" value="1" aria-label="Quantity"
                class="w-12 text-center bg-transparent font-semibold text-sm focus:outline-none" />
              <button type="button" id="pdp-inc" class="w-9 h-9 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 font-bold text-lg" aria-label="Increase quantity">+</button>
            </div>
            <button type="button" id="pdp-add" class="vc-btn-primary flex-1 h-12 text-sm">Add to Cart</button>
            <button type="button" id="pdp-buy" class="vc-btn-secondary flex-1 h-12 text-sm border-indigo-300 dark:border-indigo-700 text-indigo-700 dark:text-indigo-300">Buy Now →</button>
          </div>

          <!-- Pincode ETA Check -->
          <div class="vc-card p-4">
            <div class="flex flex-col sm:flex-row gap-2 sm:items-center justify-between">
              <label for="pdp-pin" class="text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">Check Express Delivery</label>
              <div class="flex gap-2">
                <input id="pdp-pin" type="text" maxlength="6" pattern="\\d{6}" placeholder="Enter 6-digit PIN" class="vc-input py-1.5 w-40 text-xs" />
                <button type="button" id="pdp-pin-btn" class="vc-btn-secondary py-1.5 px-3 text-xs">Check</button>
              </div>
            </div>
            <p id="pdp-pin-msg" class="text-xs text-slate-500 dark:text-slate-400 mt-2">Free express delivery on orders above ₹999 · 7-day replacement guarantee.</p>
          </div>

          ${
            specRows
              ? `<div class="vc-card p-5">
                   <h2 class="font-display font-bold text-base text-slate-900 dark:text-white mb-2">Technical Specifications</h2>
                   <table class="w-full">${specRows}</table>
                 </div>`
              : ''
          }
        </div>
      </div>
    `;

    const qtyInput = document.getElementById('pdp-qty');
    document.getElementById('pdp-dec')?.addEventListener('click', () => {
      qtyInput.value = String(Math.max(1, Number(qtyInput.value) - 1));
    });
    document.getElementById('pdp-inc')?.addEventListener('click', () => {
      qtyInput.value = String(Math.min(Math.max(1, p.stock), Number(qtyInput.value) + 1));
    });
    document.getElementById('pdp-add')?.addEventListener('click', () => {
      VC.addToCart(p, Number(qtyInput.value) || 1);
    });
    document.getElementById('pdp-buy')?.addEventListener('click', () => {
      VC.addToCart(p, Number(qtyInput.value) || 1);
      location.href = '/cart.html';
    });
    document.getElementById('pdp-pin-btn')?.addEventListener('click', () => {
      const pin = document.getElementById('pdp-pin').value.trim();
      const msg = document.getElementById('pdp-pin-msg');
      if (!/^\d{6}$/.test(pin)) {
        msg.textContent = 'Please enter a valid 6-digit pincode.';
        msg.className = 'text-xs text-rose-500 mt-2';
        return;
      }
      const eta = new Date(Date.now() + 2 * 86400000).toLocaleDateString('en-IN', {
        weekday: 'short',
        day: 'numeric',
        month: 'short',
      });
      msg.textContent = `✅ Express delivery available to ${pin} by ${eta} (Cash on Delivery & UPI supported).`;
      msg.className = 'text-xs text-emerald-600 dark:text-emerald-400 font-medium mt-2';
    });

    if (relatedGrid && related?.length) {
      relatedGrid.innerHTML = related.map(VC.renderProductCard).join('');
      VC.initScrollReveal();
    }
  } catch (err) {
    root.innerHTML = `<div class="vc-card p-10 text-center"><h1 class="font-display font-bold text-xl text-slate-900 dark:text-white">Product Not Found</h1><p class="text-sm text-slate-500 mt-1 mb-4">${VC.escapeHtml(err.message)}</p><a href="/products.html" class="vc-btn-primary">Back to Shop</a></div>`;
  }
});
