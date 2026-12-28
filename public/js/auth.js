/* Velocart Auth & Customer Account Logic */
document.addEventListener('DOMContentLoaded', async () => {
  VC.renderHeader('auth');
  VC.renderFooter();

  const authCard = document.getElementById('auth-forms-wrap');
  const dashboardWrap = document.getElementById('account-dashboard-wrap');
  const tabBtns = document.querySelectorAll('[data-auth-tab]');
  const panels = {
    login: document.getElementById('panel-login'),
    register: document.getElementById('panel-register'),
    admin: document.getElementById('panel-admin'),
  };

  function switchTab(tab) {
    tabBtns.forEach((b) => {
      const active = b.dataset.authTab === tab;
      b.classList.toggle('bg-indigo-600', active);
      b.classList.toggle('text-white', active);
      b.classList.toggle('shadow-sm', active);
      b.classList.toggle('text-slate-600', !active);
      b.classList.toggle('dark:text-slate-300', !active);
    });
    Object.entries(panels).forEach(([k, el]) => {
      if (el) el.classList.toggle('hidden', k !== tab);
    });
  }

  tabBtns.forEach((b) => b.addEventListener('click', () => switchTab(b.dataset.authTab)));

  // Strictly enforce max 10 digits on contact number input
  const regPhone = document.getElementById('reg-phone');
  regPhone?.addEventListener('input', () => {
    regPhone.value = regPhone.value.replace(/\D/g, '').slice(0, 10);
  });

  async function renderAccountDashboard(user) {
    authCard.classList.add('hidden');
    dashboardWrap.classList.remove('hidden');

    document.getElementById('acc-name').textContent = user.name;
    document.getElementById('acc-email').textContent = user.email;
    document.getElementById('acc-phone').textContent = user.contact_no;
    document.getElementById('acc-address').textContent = user.address;
    document.getElementById('acc-role-badge').textContent = user.role === 'admin' ? 'Admin' : 'Verified Member';
    document.getElementById('acc-admin-shortcut')?.classList.toggle('hidden', user.role !== 'admin');

    const ordersList = document.getElementById('acc-orders-list');
    try {
      const { orders } = await VC.api('/api/orders/my');
      if (!orders.length) {
        ordersList.innerHTML = `<div class="p-8 text-center text-sm text-slate-500 dark:text-slate-400 border border-dashed border-slate-200 dark:border-slate-700 rounded-2xl">No orders yet. <a href="/products.html" class="text-indigo-600 dark:text-indigo-400 font-semibold hover:underline">Explore flash deals →</a></div>`;
        return;
      }
      ordersList.innerHTML = orders
        .map(
          (o) => `
        <div class="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50">
          <div class="flex flex-wrap items-center justify-between gap-2 pb-2 mb-2 border-b border-slate-200/70 dark:border-slate-800">
            <div>
              <span class="font-mono text-xs font-bold text-indigo-600 dark:text-indigo-400">${VC.escapeHtml(o.order_number)}</span>
              <span class="text-xs text-slate-400 ml-2">${new Date(o.created_at).toLocaleDateString('en-IN')}</span>
            </div>
            <div class="flex items-center gap-2">
              <span class="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">${VC.escapeHtml(o.status)}</span>
              <span class="font-display font-bold text-sm">${VC.formatINR(o.total_amount)}</span>
            </div>
          </div>
          <div class="flex flex-wrap gap-2 text-xs text-slate-600 dark:text-slate-300">
            ${(o.items || []).map((i) => `<span class="px-2 py-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-700">${VC.escapeHtml(i.product_name)} × ${i.quantity}</span>`).join('')}
          </div>
        </div>`
        )
        .join('');
    } catch {
      ordersList.innerHTML = `<p class="text-sm text-rose-500">Could not load orders.</p>`;
    }
  }

  // Check current session
  try {
    const me = await VC.api('/api/auth/me');
    if (me.authenticated) {
      await renderAccountDashboard(me.user);
    }
  } catch {}

  // Customer Login
  document.getElementById('form-login')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const errEl = document.getElementById('login-error');
    errEl.classList.add('hidden');
    try {
      const res = await VC.api('/api/auth/login', {
        method: 'POST',
        body: {
          email: document.getElementById('login-email').value.trim(),
          password: document.getElementById('login-password').value,
        },
      });
      VC.setToken(res.token);
      VC.showToast(`Welcome back, ${res.user.name}!`);
      await VC.syncAuthHeader();
      if (res.user.role === 'admin') {
        location.href = '/admin.html';
      } else {
        await renderAccountDashboard(res.user);
      }
    } catch (err) {
      errEl.textContent = err.message;
      errEl.classList.remove('hidden');
    }
  });

  // Customer Register (Name, Email, Contact No. max 10 digits, Address, Password hashed SHA1 on backend)
  document.getElementById('form-register')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const errEl = document.getElementById('reg-error');
    errEl.classList.add('hidden');
    try {
      const res = await VC.api('/api/auth/register', {
        method: 'POST',
        body: {
          name: document.getElementById('reg-name').value.trim(),
          email: document.getElementById('reg-email').value.trim(),
          contact_no: document.getElementById('reg-phone').value.trim(),
          address: document.getElementById('reg-address').value.trim(),
          password: document.getElementById('reg-password').value,
        },
      });
      VC.setToken(res.token);
      VC.showToast('Account created! Password secured with SHA-1.');
      await VC.syncAuthHeader();
      await renderAccountDashboard(res.user);
    } catch (err) {
      errEl.textContent = err.message;
      errEl.classList.remove('hidden');
    }
  });

  // Admin Sign-in
  document.getElementById('form-admin-login')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const errEl = document.getElementById('admin-login-error');
    errEl.classList.add('hidden');
    try {
      const res = await VC.api('/api/auth/login', {
        method: 'POST',
        body: {
          email: document.getElementById('adm-email').value.trim(),
          password: document.getElementById('adm-password').value,
          role: 'admin',
        },
      });
      VC.setToken(res.token);
      VC.showToast('Signed in to Admin Console');
      location.href = '/admin.html';
    } catch (err) {
      errEl.textContent = err.message;
      errEl.classList.remove('hidden');
    }
  });

  document.getElementById('acc-logout-btn')?.addEventListener('click', async () => {
    try {
      await VC.api('/api/auth/logout', { method: 'POST' });
    } catch {}
    VC.setToken('');
    await VC.syncAuthHeader();
    dashboardWrap.classList.add('hidden');
    authCard.classList.remove('hidden');
    VC.showToast('Signed out', 'info');
  });

  const qTab = new URLSearchParams(location.search).get('tab');
  if (qTab && panels[qTab]) switchTab(qTab);
});
