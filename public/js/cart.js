/* Velocart Cart & Checkout Page */
document.addEventListener('DOMContentLoaded', async () => {
  VC.renderHeader('cart');
  VC.renderFooter();

  let appliedCoupon = null;

  const listEl = document.getElementById('cart-items-list');
  const summaryEl = document.getElementById('cart-summary-box');
  const checkoutForm = document.getElementById('checkout-form');
  const couponInput = document.getElementById('coupon-input');
  const couponMsg = document.getElementById('coupon-msg');
  const receiptSection = document.getElementById('order-receipt');
  const mainGrid = document.getElementById('cart-main-grid');

  // Pre-fill checkout fields when user is authenticated
  window.addEventListener('vc:auth-ready', (e) => {
    const u = e.detail?.user;
    if (!u) return;
    const setIfEmpty = (id, val) => {
      const el = document.getElementById(id);
      if (el && !el.value && val) el.value = val;
    };
    setIfEmpty('chk-name', u.name);
    setIfEmpty('chk-email', u.email);
    setIfEmpty('chk-phone', u.contact_no);
    setIfEmpty('chk-address', u.address);
  });

  function renderCartPage() {
    const cart = VC.getCart();
    const totals = VC.getCartTotals();

    if (cart.length === 0) {
      listEl.innerHTML = `
        <div class="vc-card p-12 text-center">
          <div class="w-16 h-16 mx-auto rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-500 flex items-center justify-center mb-4">${VC.Icons.cart}</div>
          <h2 class="font-display font-bold text-xl text-slate-900 dark:text-white">Your cart is empty</h2>
          <p class="text-sm text-slate-500 dark:text-slate-400 mt-1 mb-5">Add futuristic gadgets, laptops, and flash deal picks to continue.</p>
          <a href="/products.html" class="vc-btn-primary">Start Shopping</a>
        </div>`;
      summaryEl.innerHTML = `<p class="text-sm text-slate-500 dark:text-slate-400">Add items to see price breakdown and apply promo codes.</p>`;
      checkoutForm?.classList.add('opacity-50', 'pointer-events-none');
      return;
    }

    checkoutForm?.classList.remove('opacity-50', 'pointer-events-none');

    listEl.innerHTML = cart
      .map((item) => {
        const isBulk = item.wholesale_discount > 0 && item.quantity >= item.wholesale_min_qty;
        const unitFinal = isBulk
          ? Math.round(item.price * (1 - Math.max(item.effective_discount, item.wholesale_discount) / 100))
          : item.final_price;
        return `
        <div class="vc-card p-4 flex flex-col sm:flex-row gap-4 items-start sm:items-center">
          <a href="/product.html?slug=${encodeURIComponent(item.slug || '')}" class="w-24 h-24 rounded-xl bg-slate-100 dark:bg-slate-900 overflow-hidden shrink-0">
            <img src="${VC.escapeHtml(item.image_url)}" alt="${VC.escapeHtml(item.name)}" class="w-full h-full object-cover" onerror="this.src='/images/prod-headphones.jpg'" />
          </a>
          <div class="flex-1 min-w-0">
            <p class="text-[11px] font-semibold uppercase tracking-wider text-slate-400">${VC.escapeHtml(item.brand || 'Velocart')}</p>
            <a href="/product.html?slug=${encodeURIComponent(item.slug || '')}" class="font-display font-bold text-base text-slate-900 dark:text-white hover:text-indigo-600 line-clamp-1">${VC.escapeHtml(item.name)}</a>
            <div class="flex items-baseline gap-2 mt-1 flex-wrap">
              <span class="font-display font-bold text-lg text-slate-900 dark:text-white">${VC.formatINR(unitFinal)}</span>
              ${item.price > unitFinal ? `<span class="text-xs text-slate-400 line-through">${VC.formatINR(item.price)}</span>` : ''}
              ${isBulk ? `<span class="text-[11px] font-bold px-2 py-0.5 rounded-full bg-cyan-100 text-cyan-800 dark:bg-cyan-950 dark:text-cyan-300">Wholesale Tier Applied!</span>` : ''}
            </div>
          </div>
          <div class="flex items-center gap-3 self-end sm:self-center">
            <div class="inline-flex items-center rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900">
              <button type="button" data-pg-dec="${item.id}" class="w-9 h-9 font-bold hover:bg-slate-100 dark:hover:bg-slate-800 rounded-l-xl" aria-label="Decrease">−</button>
              <span class="w-9 text-center text-sm font-semibold">${item.quantity}</span>
              <button type="button" data-pg-inc="${item.id}" class="w-9 h-9 font-bold hover:bg-slate-100 dark:hover:bg-slate-800 rounded-r-xl" aria-label="Increase">+</button>
            </div>
            <button type="button" data-pg-del="${item.id}" class="text-xs font-semibold text-rose-500 hover:text-rose-600 px-2 py-1">Remove</button>
          </div>
        </div>`;
      })
      .join('');

    listEl.querySelectorAll('[data-pg-dec]').forEach((b) =>
      b.addEventListener('click', () => {
        const it = VC.getCart().find((x) => Number(x.id) === Number(b.dataset.pgDec));
        if (it) { VC.updateCartQty(it.id, it.quantity - 1); renderCartPage(); }
      })
    );
    listEl.querySelectorAll('[data-pg-inc]').forEach((b) =>
      b.addEventListener('click', () => {
        const it = VC.getCart().find((x) => Number(x.id) === Number(b.dataset.pgInc));
        if (it) { VC.updateCartQty(it.id, it.quantity + 1); renderCartPage(); }
      })
    );
    listEl.querySelectorAll('[data-pg-del]').forEach((b) =>
      b.addEventListener('click', () => { VC.removeFromCart(b.dataset.pgDel); renderCartPage(); })
    );

    const couponDiscount = appliedCoupon ? appliedCoupon.discount_amount : 0;
    const afterCoupon = Math.max(0, totals.subtotal - couponDiscount);
    const shipping = afterCoupon >= 999 ? 0 : 79;
    const grandTotal = afterCoupon + shipping;

    summaryEl.innerHTML = `
      <div class="space-y-2.5 text-sm">
        <div class="flex justify-between text-slate-600 dark:text-slate-300">
          <span>Total MRP (${totals.count} items)</span>
          <span>${VC.formatINR(totals.mrpTotal)}</span>
        </div>
        ${totals.savings > 0 ? `<div class="flex justify-between text-emerald-600 dark:text-emerald-400 font-medium"><span>Product / Category Discount</span><span>-${VC.formatINR(totals.savings)}</span></div>` : ''}
        ${couponDiscount > 0 ? `<div class="flex justify-between text-indigo-600 dark:text-indigo-400 font-semibold"><span>Coupon (${VC.escapeHtml(appliedCoupon.code)})</span><span>-${VC.formatINR(couponDiscount)}</span></div>` : ''}
        <div class="flex justify-between text-slate-600 dark:text-slate-300">
          <span>Express Shipping</span>
          <span class="${shipping === 0 ? 'text-emerald-600 font-semibold' : ''}">${shipping === 0 ? 'FREE' : VC.formatINR(shipping)}</span>
        </div>
        <div class="border-t border-slate-200 dark:border-slate-800 pt-3 flex justify-between items-baseline">
          <span class="font-display font-bold text-base text-slate-900 dark:text-white">Grand Total</span>
          <span class="font-display font-extrabold text-2xl text-slate-900 dark:text-white">${VC.formatINR(grandTotal)}</span>
        </div>
        ${totals.savings + couponDiscount > 0 ? `<p class="text-xs font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 rounded-xl px-3 py-2 text-center">🎉 You are saving ${VC.formatINR(totals.savings + couponDiscount)} on this order!</p>` : ''}
      </div>
    `;
  }

  document.getElementById('apply-coupon-btn')?.addEventListener('click', async () => {
    const code = couponInput.value.trim().toUpperCase();
    const { subtotal } = VC.getCartTotals();
    if (!code) return;
    try {
      const res = await VC.api('/api/coupons/validate', {
        method: 'POST',
        body: { code, subtotal },
      });
      appliedCoupon = { code: res.coupon.code, discount_amount: res.discount_amount };
      couponMsg.textContent = `✅ Applied ${res.coupon.code}: Saved ${VC.formatINR(res.discount_amount)}!`;
      couponMsg.className = 'text-xs text-emerald-600 dark:text-emerald-400 font-semibold mt-1.5';
      renderCartPage();
    } catch (err) {
      appliedCoupon = null;
      couponMsg.textContent = err.message;
      couponMsg.className = 'text-xs text-rose-500 mt-1.5';
      renderCartPage();
    }
  });

  // Load quick coupon pills
  try {
    const cpRes = await VC.api('/api/coupons/active');
    const holder = document.getElementById('available-coupons');
    if (holder && cpRes.coupons.length) {
      holder.innerHTML = cpRes.coupons
        .map(
          (c) => `<button type="button" data-use-cp="${VC.escapeHtml(c.code)}" class="px-2.5 py-1 rounded-lg text-[11px] font-mono font-bold border border-dashed border-indigo-400 text-indigo-600 dark:text-indigo-300 hover:bg-indigo-50 dark:hover:bg-indigo-950/50 transition-colors">${VC.escapeHtml(c.code)}</button>`
        )
        .join('');
      holder.querySelectorAll('[data-use-cp]').forEach((btn) =>
        btn.addEventListener('click', () => {
          couponInput.value = btn.dataset.useCp;
          document.getElementById('apply-coupon-btn')?.click();
        })
      );
    }
  } catch {}

  checkoutForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const cart = VC.getCart();
    if (cart.length === 0) return;

    const btn = checkoutForm.querySelector('button[type="submit"]');
    btn.disabled = true;
    btn.textContent = 'Placing Order...';

    try {
      const res = await VC.api('/api/orders', {
        method: 'POST',
        body: {
          items: cart.map((i) => ({ product_id: i.id, quantity: i.quantity })),
          customer_name: document.getElementById('chk-name').value.trim(),
          customer_email: document.getElementById('chk-email').value.trim(),
          customer_phone: document.getElementById('chk-phone').value.trim(),
          shipping_address: document.getElementById('chk-address').value.trim(),
          payment_method: document.querySelector('input[name="payment_method"]:checked')?.value || 'UPI',
          coupon_code: appliedCoupon?.code || '',
        },
      });
      VC.clearCart();
      appliedCoupon = null;
      mainGrid.classList.add('hidden');
      receiptSection.classList.remove('hidden');
      receiptSection.innerHTML = `
        <div class="vc-card max-w-2xl mx-auto p-8 text-center">
          <div class="w-16 h-16 mx-auto rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 flex items-center justify-center text-3xl mb-4">✓</div>
          <h1 class="font-display text-3xl font-extrabold text-slate-900 dark:text-white">Order Confirmed!</h1>
          <p class="text-sm text-slate-500 dark:text-slate-400 mt-1">Order Number: <strong class="font-mono text-indigo-600 dark:text-indigo-400">${VC.escapeHtml(res.order.order_number)}</strong></p>
          <div class="mt-6 p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/70 text-left text-sm space-y-2 border border-slate-200/70 dark:border-slate-800">
            <div class="flex justify-between"><span class="text-slate-500">Customer</span><span class="font-semibold">${VC.escapeHtml(res.order.customer_name)}</span></div>
            <div class="flex justify-between"><span class="text-slate-500">Phone</span><span class="font-semibold">${VC.escapeHtml(res.order.customer_phone)}</span></div>
            <div class="flex justify-between"><span class="text-slate-500">Payment Method</span><span class="font-semibold">${VC.escapeHtml(res.order.payment_method)}</span></div>
            <div class="flex justify-between"><span class="text-slate-500">Status</span><span class="font-semibold text-indigo-600 dark:text-indigo-400">${VC.escapeHtml(res.order.status)}</span></div>
            <div class="flex justify-between pt-2 border-t border-slate-200 dark:border-slate-800"><span class="font-bold">Total Paid</span><span class="font-display font-extrabold text-lg">${VC.formatINR(res.order.total_amount)}</span></div>
          </div>
          <div class="mt-6 flex flex-col sm:flex-row gap-3 justify-center">
            <a href="/products.html" class="vc-btn-primary">Continue Shopping</a>
            <a href="/auth.html" class="vc-btn-secondary">View My Orders</a>
          </div>
        </div>`;
      VC.showToast('Order placed successfully!');
    } catch (err) {
      VC.showToast(err.message, 'error');
    } finally {
      btn.disabled = false;
      btn.textContent = 'Place Order Securely';
    }
  });

  renderCartPage();
});
