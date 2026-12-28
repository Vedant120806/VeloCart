/* Velocart Enterprise Admin Command Center */
document.addEventListener('DOMContentLoaded', async () => {
  VC.applyTheme(VC.getTheme());
  document.querySelectorAll('[data-theme-toggle]').forEach((b) => b.addEventListener('click', VC.toggleTheme));

  const gateEl = document.getElementById('admin-auth-gate');
  const appEl = document.getElementById('admin-app-shell');

  let categories = [];
  let products = [];
  let coupons = [];

  async function checkAdmin() {
    try {
      const me = await VC.api('/api/auth/me');
      if (me.authenticated && me.user.role === 'admin') {
        gateEl.classList.add('hidden');
        appEl.classList.remove('hidden');
        document.getElementById('admin-user-label').textContent = me.user.email;
        await loadAll();
      } else {
        gateEl.classList.remove('hidden');
        appEl.classList.add('hidden');
      }
    } catch {
      gateEl.classList.remove('hidden');
      appEl.classList.add('hidden');
    }
  }

  document.getElementById('admin-gate-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const errEl = document.getElementById('admin-gate-error');
    errEl.classList.add('hidden');
    try {
      const res = await VC.api('/api/auth/login', {
        method: 'POST',
        body: {
          email: document.getElementById('gate-email').value.trim(),
          password: document.getElementById('gate-password').value,
          role: 'admin',
        },
      });
      VC.setToken(res.token);
      VC.showToast('Welcome to Velocart Command Center');
      await checkAdmin();
    } catch (err) {
      errEl.textContent = err.message;
      errEl.classList.remove('hidden');
    }
  });

  document.getElementById('admin-logout-btn')?.addEventListener('click', async () => {
    try { await VC.api('/api/auth/logout', { method: 'POST' }); } catch {}
    VC.setToken('');
    location.reload();
  });

  // Tab navigation
  const tabs = document.querySelectorAll('[data-adm-tab]');
  const sections = document.querySelectorAll('[data-adm-section]');
  tabs.forEach((btn) =>
    btn.addEventListener('click', () => {
      const target = btn.dataset.admTab;
      tabs.forEach((t) => {
        const active = t === btn;
        t.classList.toggle('bg-indigo-600', active);
        t.classList.toggle('text-white', active);
        t.classList.toggle('shadow-sm', active);
        t.classList.toggle('text-slate-600', !active);
        t.classList.toggle('dark:text-slate-300', !active);
      });
      sections.forEach((s) => s.classList.toggle('hidden', s.dataset.admSection !== target));
    })
  );

  async function loadAll() {
    const [ov, catRes, prodRes, cpRes, ordRes, usrRes] = await Promise.all([
      VC.api('/api/admin/overview'),
      VC.api('/api/admin/categories'),
      VC.api('/api/admin/products'),
      VC.api('/api/admin/coupons'),
      VC.api('/api/admin/orders'),
      VC.api('/api/admin/users'),
    ]);

    // KPIs
    const s = ov.stats;
    document.getElementById('kpi-revenue').textContent = VC.formatINR(s.totalRevenue);
    document.getElementById('kpi-orders').textContent = String(s.totalOrders);
    document.getElementById('kpi-products').textContent = String(s.totalProducts);
    document.getElementById('kpi-categories').textContent = String(s.totalCategories);
    document.getElementById('kpi-discounts').textContent = `${s.discountedProducts} items · ${s.activeCoupons} codes`;
    document.getElementById('kpi-users').textContent = String(s.totalUsers);

    categories = catRes.categories;
    products = prodRes.products;
    coupons = cpRes.coupons;

    renderCategories();
    renderProductCategorySelect();
    renderProducts();
    renderCoupons();
    renderOrders(ordRes.orders);
    renderUsers(usrRes.users);
  }

  function renderCategories() {
    const tbody = document.getElementById('adm-cat-tbody');
    tbody.innerHTML = categories
      .map(
        (c) => `
      <tr class="border-b border-slate-100 dark:border-slate-800 last:border-0 hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
        <td class="py-3 px-4">
          <div class="flex items-center gap-2.5">
            <span class="w-8 h-8 rounded-lg text-white flex items-center justify-center shrink-0" style="background:${VC.escapeHtml(c.color || '#4F46E5')}">${VC.Icons[c.icon] || VC.Icons.box}</span>
            <div>
              <p class="font-semibold text-sm text-slate-900 dark:text-white">${VC.escapeHtml(c.name)}</p>
              <p class="text-[11px] text-slate-400 font-mono">/${VC.escapeHtml(c.slug)}</p>
            </div>
          </div>
        </td>
        <td class="py-3 px-4 text-sm text-slate-600 dark:text-slate-300">${c.product_count}</td>
        <td class="py-3 px-4">
          <div class="flex items-center gap-2">
            <input type="number" min="0" max="95" value="${c.discount_percent}" data-cat-disc-input="${c.id}"
              class="vc-input w-20 py-1 text-xs font-semibold" aria-label="Discount percent for ${VC.escapeHtml(c.name)}" />
            <button type="button" data-cat-disc-save="${c.id}" class="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline">Apply %</button>
          </div>
        </td>
        <td class="py-3 px-4 text-right">
          <button type="button" data-cat-del="${c.id}" class="text-xs font-semibold text-rose-500 hover:text-rose-600">Delete</button>
        </td>
      </tr>`
      )
      .join('');

    tbody.querySelectorAll('[data-cat-disc-save]').forEach((btn) =>
      btn.addEventListener('click', async () => {
        const id = btn.dataset.catDiscSave;
        const val = Number(tbody.querySelector(`[data-cat-disc-input="${id}"]`).value || 0);
        try {
          await VC.api(`/api/admin/categories/${id}`, { method: 'PUT', body: { discount_percent: val } });
          VC.showToast('Category discount updated!');
          await loadAll();
        } catch (err) { VC.showToast(err.message, 'error'); }
      })
    );

    tbody.querySelectorAll('[data-cat-del]').forEach((btn) =>
      btn.addEventListener('click', async () => {
        if (!confirm('Delete this category and its products?')) return;
        try {
          await VC.api(`/api/admin/categories/${btn.dataset.catDel}`, { method: 'DELETE' });
          VC.showToast('Category deleted');
          await loadAll();
        } catch (err) { VC.showToast(err.message, 'error'); }
      })
    );
  }

  function renderProductCategorySelect() {
    const sel = document.getElementById('prod-category');
    if (!sel) return;
    sel.innerHTML = categories
      .map((c) => `<option value="${c.id}">${VC.escapeHtml(c.name)}</option>`)
      .join('');
  }

  function renderProducts() {
    const tbody = document.getElementById('adm-prod-tbody');
    tbody.innerHTML = products
      .map(
        (p) => `
      <tr class="border-b border-slate-100 dark:border-slate-800 last:border-0 hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
        <td class="py-3 px-4">
          <div class="flex items-center gap-3">
            <img src="${VC.escapeHtml(p.image_url)}" alt="" class="w-10 h-10 rounded-lg object-cover bg-slate-100 shrink-0" onerror="this.src='/images/prod-headphones.jpg'" />
            <div class="min-w-0">
              <p class="font-semibold text-sm text-slate-900 dark:text-white truncate max-w-[220px]">${VC.escapeHtml(p.name)}</p>
              <p class="text-[11px] text-slate-400">${VC.escapeHtml(p.category_name)} · ${VC.escapeHtml(p.sku || '')}</p>
            </div>
          </div>
        </td>
        <td class="py-3 px-4 text-sm font-medium text-slate-700 dark:text-slate-200">${VC.formatINR(p.price)}</td>
        <td class="py-3 px-4">
          <div class="flex items-center gap-1.5">
            <input type="number" min="0" max="95" value="${p.discount_percent}" data-prod-disc="${p.id}"
              class="vc-input w-16 py-1 text-xs font-bold text-rose-600" aria-label="Discount percent for ${VC.escapeHtml(p.name)}" />
            <span class="text-xs text-slate-400">%</span>
            <button type="button" data-prod-disc-save="${p.id}" class="text-[11px] font-semibold text-indigo-600 dark:text-indigo-400 hover:underline ml-1">Set</button>
          </div>
        </td>
        <td class="py-3 px-4 font-display font-bold text-sm text-emerald-600 dark:text-emerald-400">${VC.formatINR(p.final_price)}</td>
        <td class="py-3 px-4 text-sm">${p.stock}</td>
        <td class="py-3 px-4 text-right whitespace-nowrap space-x-2">
          <button type="button" data-prod-edit-price="${p.id}" class="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline">Edit Price</button>
          <button type="button" data-prod-del="${p.id}" class="text-xs font-semibold text-rose-500 hover:text-rose-600">Delete</button>
        </td>
      </tr>`
      )
      .join('');

    tbody.querySelectorAll('[data-prod-disc-save]').forEach((btn) =>
      btn.addEventListener('click', async () => {
        const id = btn.dataset.prodDiscSave;
        const val = Number(tbody.querySelector(`[data-prod-disc="${id}"]`).value || 0);
        try {
          await VC.api(`/api/admin/products/${id}`, { method: 'PUT', body: { discount_percent: val } });
          VC.showToast(`Product discount set to ${val}%`);
          await loadAll();
        } catch (err) { VC.showToast(err.message, 'error'); }
      })
    );

    tbody.querySelectorAll('[data-prod-edit-price]').forEach((btn) =>
      btn.addEventListener('click', async () => {
        const id = btn.dataset.prodEditPrice;
        const prod = products.find((x) => Number(x.id) === Number(id));
        const nextPrice = prompt(`Update MRP price (₹) for "${prod.name}":`, String(prod.price));
        if (nextPrice === null) return;
        const parsed = Number(nextPrice);
        if (Number.isNaN(parsed) || parsed <= 0) return VC.showToast('Invalid price', 'error');
        try {
          await VC.api(`/api/admin/products/${id}`, { method: 'PUT', body: { price: parsed } });
          VC.showToast('Price updated!');
          await loadAll();
        } catch (err) { VC.showToast(err.message, 'error'); }
      })
    );

    tbody.querySelectorAll('[data-prod-del]').forEach((btn) =>
      btn.addEventListener('click', async () => {
        if (!confirm('Delete this product permanently?')) return;
        try {
          await VC.api(`/api/admin/products/${btn.dataset.prodDel}`, { method: 'DELETE' });
          VC.showToast('Product deleted');
          await loadAll();
        } catch (err) { VC.showToast(err.message, 'error'); }
      })
    );
  }

  function renderCoupons() {
    const tbody = document.getElementById('adm-cp-tbody');
    tbody.innerHTML = coupons
      .map(
        (c) => `
      <tr class="border-b border-slate-100 dark:border-slate-800 last:border-0">
        <td class="py-3 px-4 font-mono font-bold text-sm text-indigo-600 dark:text-indigo-400">${VC.escapeHtml(c.code)}</td>
        <td class="py-3 px-4 text-sm text-slate-800 dark:text-slate-100">${VC.escapeHtml(c.title)}</td>
        <td class="py-3 px-4 text-sm font-semibold">${c.discount_type === 'percent' ? `${c.discount_value}% OFF` : `${VC.formatINR(c.discount_value)} FLAT`}</td>
        <td class="py-3 px-4 text-sm text-slate-500">${VC.formatINR(c.min_order_amount)}</td>
        <td class="py-3 px-4">
          <button type="button" data-cp-toggle="${c.id}" data-active="${c.is_active ? 1 : 0}"
            class="px-2.5 py-1 rounded-full text-[11px] font-bold ${c.is_active ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300' : 'bg-slate-200 text-slate-600 dark:bg-slate-800 dark:text-slate-400'}">
            ${c.is_active ? 'Active' : 'Paused'}
          </button>
        </td>
        <td class="py-3 px-4 text-right">
          <button type="button" data-cp-del="${c.id}" class="text-xs font-semibold text-rose-500 hover:text-rose-600">Delete</button>
        </td>
      </tr>`
      )
      .join('');

    tbody.querySelectorAll('[data-cp-toggle]').forEach((btn) =>
      btn.addEventListener('click', async () => {
        const next = btn.dataset.active === '1' ? 0 : 1;
        await VC.api(`/api/admin/coupons/${btn.dataset.cpToggle}`, { method: 'PUT', body: { is_active: next } });
        VC.showToast(next ? 'Coupon activated' : 'Coupon paused');
        await loadAll();
      })
    );
    tbody.querySelectorAll('[data-cp-del]').forEach((btn) =>
      btn.addEventListener('click', async () => {
        await VC.api(`/api/admin/coupons/${btn.dataset.cpDel}`, { method: 'DELETE' });
        VC.showToast('Coupon deleted');
        await loadAll();
      })
    );
  }

  function renderOrders(orders) {
    const tbody = document.getElementById('adm-ord-tbody');
    if (!orders.length) {
      tbody.innerHTML = `<tr><td colspan="5" class="py-8 text-center text-sm text-slate-400">No orders placed yet.</td></tr>`;
      return;
    }
    const statuses = ['Processing', 'Packed', 'Shipped', 'Out for Delivery', 'Delivered', 'Cancelled'];
    tbody.innerHTML = orders
      .map(
        (o) => `
      <tr class="border-b border-slate-100 dark:border-slate-800 last:border-0">
        <td class="py-3 px-4 font-mono text-xs font-bold text-indigo-600 dark:text-indigo-400">${VC.escapeHtml(o.order_number)}</td>
        <td class="py-3 px-4 text-sm">
          <p class="font-semibold text-slate-900 dark:text-white">${VC.escapeHtml(o.customer_name)}</p>
          <p class="text-[11px] text-slate-400">${VC.escapeHtml(o.customer_email)} · ${VC.escapeHtml(o.customer_phone)}</p>
        </td>
        <td class="py-3 px-4 font-display font-bold text-sm">${VC.formatINR(o.total_amount)}</td>
        <td class="py-3 px-4 text-xs text-slate-500">${VC.escapeHtml(o.payment_method)}</td>
        <td class="py-3 px-4">
          <select data-ord-status="${o.id}" class="vc-input py-1 text-xs w-40">
            ${statuses.map((st) => `<option value="${st}" ${o.status === st ? 'selected' : ''}>${st}</option>`).join('')}
          </select>
        </td>
      </tr>`
      )
      .join('');

    tbody.querySelectorAll('[data-ord-status]').forEach((sel) =>
      sel.addEventListener('change', async () => {
        try {
          await VC.api(`/api/admin/orders/${sel.dataset.ordStatus}/status`, { method: 'PUT', body: { status: sel.value } });
          VC.showToast(`Order marked ${sel.value}`);
        } catch (err) { VC.showToast(err.message, 'error'); }
      })
    );
  }

  function renderUsers(users) {
    const tbody = document.getElementById('adm-usr-tbody');
    tbody.innerHTML = users
      .map(
        (u) => `
      <tr class="border-b border-slate-100 dark:border-slate-800 last:border-0">
        <td class="py-3 px-4 font-semibold text-sm text-slate-900 dark:text-white">${VC.escapeHtml(u.name)}</td>
        <td class="py-3 px-4 text-sm text-slate-600 dark:text-slate-300">${VC.escapeHtml(u.email)}</td>
        <td class="py-3 px-4 text-sm font-mono">${VC.escapeHtml(u.contact_no)}</td>
        <td class="py-3 px-4 text-xs text-slate-500 max-w-xs truncate">${VC.escapeHtml(u.address)}</td>
        <td class="py-3 px-4"><span class="px-2 py-0.5 rounded-full text-[11px] font-bold uppercase ${u.role === 'admin' ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300' : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'}">${VC.escapeHtml(u.role)}</span></td>
      </tr>`
      )
      .join('');
  }

  // Create Category
  document.getElementById('form-add-category')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      await VC.api('/api/admin/categories', {
        method: 'POST',
        body: {
          name: document.getElementById('cat-name').value.trim(),
          description: document.getElementById('cat-desc').value.trim(),
          icon: document.getElementById('cat-icon').value,
          color: document.getElementById('cat-color').value,
          discount_percent: Number(document.getElementById('cat-disc').value || 0),
        },
      });
      e.target.reset();
      VC.showToast('Category added!');
      await loadAll();
    } catch (err) { VC.showToast(err.message, 'error'); }
  });

  // Create Product
  document.getElementById('form-add-product')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      await VC.api('/api/admin/products', {
        method: 'POST',
        body: {
          name: document.getElementById('prod-name').value.trim(),
          category_id: Number(document.getElementById('prod-category').value),
          brand: document.getElementById('prod-brand').value.trim(),
          price: Number(document.getElementById('prod-price').value),
          discount_percent: Number(document.getElementById('prod-discount').value || 0),
          stock: Number(document.getElementById('prod-stock').value || 25),
          badge: document.getElementById('prod-badge').value.trim(),
          image_url: document.getElementById('prod-image').value.trim(),
          description: document.getElementById('prod-desc').value.trim(),
          is_featured: document.getElementById('prod-featured').checked,
        },
      });
      e.target.reset();
      VC.showToast('Product published to storefront!');
      await loadAll();
    } catch (err) { VC.showToast(err.message, 'error'); }
  });

  // Create Coupon
  document.getElementById('form-add-coupon')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      await VC.api('/api/admin/coupons', {
        method: 'POST',
        body: {
          code: document.getElementById('cp-code').value.trim().toUpperCase(),
          title: document.getElementById('cp-title').value.trim(),
          discount_type: document.getElementById('cp-type').value,
          discount_value: Number(document.getElementById('cp-value').value),
          min_order_amount: Number(document.getElementById('cp-min').value || 0),
          max_discount: document.getElementById('cp-max').value ? Number(document.getElementById('cp-max').value) : null,
          expires_at: document.getElementById('cp-exp').value || null,
        },
      });
      e.target.reset();
      VC.showToast('Discount coupon created!');
      await loadAll();
    } catch (err) { VC.showToast(err.message, 'error'); }
  });

  await checkAdmin();
});
