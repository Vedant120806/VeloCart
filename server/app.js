const express = require('express');
const path = require('path');
const cookieParser = require('cookie-parser');
const compression = require('compression');
const cors = require('cors');
const { initDb, runAndSave, all, get } = require('./db');
const {
  hashPasswordSHA1,
  generateToken,
  isValidEmail,
  isValidContactNo,
  slugify,
} = require('./auth');

const app = express();
const PUBLIC_DIR = path.join(__dirname, '..', 'public');

app.use(compression());
app.use(cors({ origin: true, credentials: true }));
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Security headers (keeping CSP compatible with Google Fonts & product images)
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

// Ensure SQLite DB is initialized before every API/dynamic request
app.use(async (req, res, next) => {
  if (req.path.startsWith('/api') || req.path === '/sitemap.xml') {
    try {
      await initDb();
      return next();
    } catch (err) {
      console.error('[DB INIT ERROR]', err);
      return res.status(500).json({ error: 'Database initialization failed' });
    }
  }
  return next();
});

// Helper: Extract session token from Authorization header or cookie
function getTokenFromRequest(req) {
  const authHeader = req.headers.authorization || '';
  if (authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }
  return req.cookies?.vc_session || null;
}

function getAuthenticatedUser(req) {
  const token = getTokenFromRequest(req);
  if (!token) return null;
  const session = get(
    `SELECT s.token, s.expires_at, u.id, u.name, u.email, u.contact_no, u.address, u.role, u.created_at
     FROM sessions s
     JOIN users u ON u.id = s.user_id
     WHERE s.token = ?`,
    [token]
  );
  if (!session) return null;
  if (new Date(session.expires_at).getTime() < Date.now()) {
    runAndSave('DELETE FROM sessions WHERE token = ?', [token]);
    return null;
  }
  return session;
}

function requireAuth(req, res, next) {
  const user = getAuthenticatedUser(req);
  if (!user) {
    return res.status(401).json({ error: 'Authentication required. Please sign in.' });
  }
  req.user = user;
  return next();
}

function requireAdmin(req, res, next) {
  const user = getAuthenticatedUser(req);
  if (!user) {
    return res.status(401).json({ error: 'Admin authentication required.' });
  }
  if (user.role !== 'admin') {
    return res.status(403).json({ error: 'Forbidden: Admin access required.' });
  }
  req.user = user;
  return next();
}

function decorateProduct(row) {
  if (!row) return null;
  const productDiscount = Number(row.discount_percent || 0);
  const categoryDiscount = Number(row.category_discount_percent || 0);
  const effectiveDiscount = Math.min(95, Math.max(0, Math.max(productDiscount, categoryDiscount)));
  const mrp = Number(row.price || 0);
  const finalPrice = Math.round(mrp * (1 - effectiveDiscount / 100));
  const savings = Math.max(0, mrp - finalPrice);
  let specs = {};
  try {
    specs = JSON.parse(row.specs_json || '{}');
  } catch {
    specs = {};
  }
  return {
    ...row,
    price: mrp,
    discount_percent: productDiscount,
    category_discount_percent: categoryDiscount,
    effective_discount: effectiveDiscount,
    final_price: finalPrice,
    savings,
    specs,
    is_featured: Boolean(row.is_featured),
    is_active: Boolean(row.is_active),
  };
}

function setSessionCookie(res, token) {
  res.cookie('vc_session', token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production' && !process.env.ALLOW_HTTP_COOKIE,
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: '/',
  });
}

// ---------- Health ----------
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', brand: 'Velocart', timestamp: new Date().toISOString() });
});

// ---------- Auth Endpoints ----------
app.post('/api/auth/register', (req, res) => {
  const { name, email, contact_no, address, password } = req.body || {};
  const cleanName = String(name || '').trim();
  const cleanEmail = String(email || '').trim().toLowerCase();
  const cleanPhone = String(contact_no || '').trim();
  const cleanAddress = String(address || '').trim();
  const cleanPassword = String(password || '');

  if (cleanName.length < 2) {
    return res.status(400).json({ error: 'Please enter your full name (at least 2 characters).' });
  }
  if (!isValidEmail(cleanEmail)) {
    return res.status(400).json({ error: 'Please enter a valid email address.' });
  }
  if (!isValidContactNo(cleanPhone)) {
    return res.status(400).json({ error: 'Contact number must be exactly 10 digits.' });
  }
  if (cleanAddress.length < 6) {
    return res.status(400).json({ error: 'Please provide a complete delivery address.' });
  }
  if (cleanPassword.length < 6) {
    return res.status(400).json({ error: 'Password must be at least 6 characters long.' });
  }

  const existing = get('SELECT id FROM users WHERE lower(email) = ?', [cleanEmail]);
  if (existing) {
    return res.status(409).json({ error: 'An account with this email already exists.' });
  }

  const passwordHash = hashPasswordSHA1(cleanPassword);
  const { lastInsertRowid } = runAndSave(
    `INSERT INTO users (name, email, contact_no, address, password_hash, role)
     VALUES (?, ?, ?, ?, ?, 'user')`,
    [cleanName, cleanEmail, cleanPhone, cleanAddress, passwordHash]
  );

  const token = generateToken();
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
  runAndSave('INSERT INTO sessions (token, user_id, expires_at) VALUES (?, ?, ?)', [
    token,
    lastInsertRowid,
    expiresAt,
  ]);
  setSessionCookie(res, token);

  const user = get(
    'SELECT id, name, email, contact_no, address, role, created_at FROM users WHERE id = ?',
    [lastInsertRowid]
  );
  return res.status(201).json({ message: 'Account created successfully!', token, user });
});

app.post('/api/auth/login', (req, res) => {
  const { email, password, role } = req.body || {};
  const cleanEmail = String(email || '').trim().toLowerCase();
  const cleanPassword = String(password || '');

  if (!isValidEmail(cleanEmail) || !cleanPassword) {
    return res.status(400).json({ error: 'Email and password are required.' });
  }

  const user = get('SELECT * FROM users WHERE lower(email) = ?', [cleanEmail]);
  if (!user) {
    return res.status(401).json({ error: 'Invalid email or password.' });
  }

  const incomingHash = hashPasswordSHA1(cleanPassword);
  if (user.password_hash !== incomingHash) {
    return res.status(401).json({ error: 'Invalid email or password.' });
  }

  if (role === 'admin' && user.role !== 'admin') {
    return res.status(403).json({ error: 'This account does not have admin privileges.' });
  }

  const token = generateToken();
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
  runAndSave('INSERT INTO sessions (token, user_id, expires_at) VALUES (?, ?, ?)', [
    token,
    user.id,
    expiresAt,
  ]);
  setSessionCookie(res, token);

  const safeUser = {
    id: user.id,
    name: user.name,
    email: user.email,
    contact_no: user.contact_no,
    address: user.address,
    role: user.role,
    created_at: user.created_at,
  };
  return res.json({ message: 'Signed in successfully.', token, user: safeUser });
});

app.post('/api/auth/logout', (req, res) => {
  const token = getTokenFromRequest(req);
  if (token) {
    runAndSave('DELETE FROM sessions WHERE token = ?', [token]);
  }
  res.clearCookie('vc_session', { path: '/' });
  res.json({ message: 'Signed out.' });
});

app.get('/api/auth/me', (req, res) => {
  const user = getAuthenticatedUser(req);
  if (!user) {
    return res.json({ authenticated: false, user: null });
  }
  return res.json({
    authenticated: true,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      contact_no: user.contact_no,
      address: user.address,
      role: user.role,
      created_at: user.created_at,
    },
  });
});

app.put('/api/auth/profile', requireAuth, (req, res) => {
  const { name, contact_no, address } = req.body || {};
  const cleanName = String(name || req.user.name).trim();
  const cleanPhone = String(contact_no || req.user.contact_no).trim();
  const cleanAddress = String(address || req.user.address).trim();

  if (cleanName.length < 2) {
    return res.status(400).json({ error: 'Name must be at least 2 characters.' });
  }
  if (!isValidContactNo(cleanPhone)) {
    return res.status(400).json({ error: 'Contact number must be exactly 10 digits.' });
  }
  if (cleanAddress.length < 6) {
    return res.status(400).json({ error: 'Address must be at least 6 characters.' });
  }

  runAndSave('UPDATE users SET name = ?, contact_no = ?, address = ? WHERE id = ?', [
    cleanName,
    cleanPhone,
    cleanAddress,
    req.user.id,
  ]);
  const updated = get(
    'SELECT id, name, email, contact_no, address, role, created_at FROM users WHERE id = ?',
    [req.user.id]
  );
  res.json({ message: 'Profile updated.', user: updated });
});

// ---------- Public Storefront Endpoints ----------
app.get('/api/categories', (req, res) => {
  const rows = all(
    `SELECT c.*,
       (SELECT COUNT(*) FROM products p WHERE p.category_id = c.id AND p.is_active = 1) AS product_count
     FROM categories c
     ORDER BY c.id ASC`
  );
  res.json({ categories: rows });
});

app.get('/api/products', (req, res) => {
  const {
    category,
    search,
    featured,
    deals,
    minPrice,
    maxPrice,
    minDiscount,
    sort = 'featured',
    limit = 60,
  } = req.query;

  const where = ['p.is_active = 1'];
  const params = [];

  if (category && category !== 'all') {
    where.push('c.slug = ?');
    params.push(String(category));
  }
  if (search && String(search).trim()) {
    const q = `%${String(search).trim().toLowerCase()}%`;
    where.push(
      '(lower(p.name) LIKE ? OR lower(p.description) LIKE ? OR lower(p.brand) LIKE ? OR lower(c.name) LIKE ?)'
    );
    params.push(q, q, q, q);
  }
  if (featured === '1' || featured === 'true') {
    where.push('p.is_featured = 1');
  }
  if (deals === '1' || deals === 'true') {
    where.push('MAX(p.discount_percent, c.discount_percent) >= 15');
  }

  let orderSql = 'p.is_featured DESC, p.rating DESC, p.id DESC';
  if (sort === 'price_asc') {
    orderSql = '(p.price * (1 - MAX(p.discount_percent, c.discount_percent) / 100.0)) ASC';
  } else if (sort === 'price_desc') {
    orderSql = '(p.price * (1 - MAX(p.discount_percent, c.discount_percent) / 100.0)) DESC';
  } else if (sort === 'discount_desc') {
    orderSql = 'MAX(p.discount_percent, c.discount_percent) DESC, p.rating DESC';
  } else if (sort === 'newest') {
    orderSql = 'p.id DESC';
  } else if (sort === 'rating_desc') {
    orderSql = 'p.rating DESC, p.reviews_count DESC';
  }

  const safeLimit = Math.max(1, Math.min(200, parseInt(limit, 10) || 60));
  const rows = all(
    `SELECT p.*, c.name AS category_name, c.slug AS category_slug, c.color AS category_color,
       c.discount_percent AS category_discount_percent
     FROM products p
     JOIN categories c ON c.id = p.category_id
     WHERE ${where.join(' AND ')}
     ORDER BY ${orderSql}
     LIMIT ?`,
    [...params, safeLimit]
  );

  let products = rows.map(decorateProduct);

  if (minPrice !== undefined && minPrice !== '') {
    const min = Number(minPrice);
    if (!Number.isNaN(min)) products = products.filter((p) => p.final_price >= min);
  }
  if (maxPrice !== undefined && maxPrice !== '') {
    const max = Number(maxPrice);
    if (!Number.isNaN(max)) products = products.filter((p) => p.final_price <= max);
  }
  if (minDiscount !== undefined && minDiscount !== '') {
    const md = Number(minDiscount);
    if (!Number.isNaN(md)) products = products.filter((p) => p.effective_discount >= md);
  }

  res.json({ products, total: products.length });
});

app.get('/api/products/:idOrSlug', (req, res) => {
  const key = req.params.idOrSlug;
  const isNumeric = /^\d+$/.test(key);
  const row = get(
    `SELECT p.*, c.name AS category_name, c.slug AS category_slug, c.color AS category_color,
       c.discount_percent AS category_discount_percent
     FROM products p
     JOIN categories c ON c.id = p.category_id
     WHERE ${isNumeric ? 'p.id = ?' : 'p.slug = ?'} AND p.is_active = 1`,
    [isNumeric ? Number(key) : key]
  );
  if (!row) {
    return res.status(404).json({ error: 'Product not found.' });
  }
  const product = decorateProduct(row);
  const relatedRows = all(
    `SELECT p.*, c.name AS category_name, c.slug AS category_slug, c.color AS category_color,
       c.discount_percent AS category_discount_percent
     FROM products p
     JOIN categories c ON c.id = p.category_id
     WHERE p.category_id = ? AND p.id != ? AND p.is_active = 1
     ORDER BY p.is_featured DESC, p.rating DESC
     LIMIT 4`,
    [row.category_id, row.id]
  );
  res.json({ product, related: relatedRows.map(decorateProduct) });
});

app.get('/api/coupons/active', (req, res) => {
  const today = new Date().toISOString().slice(0, 10);
  const rows = all(
    `SELECT code, title, discount_type, discount_value, min_order_amount, max_discount, expires_at
     FROM coupons
     WHERE is_active = 1 AND (expires_at IS NULL OR expires_at = '' OR expires_at >= ?)
     ORDER BY min_order_amount ASC`,
    [today]
  );
  res.json({ coupons: rows });
});

app.post('/api/coupons/validate', (req, res) => {
  const { code, subtotal } = req.body || {};
  const cleanCode = String(code || '').trim().toUpperCase();
  const orderSubtotal = Number(subtotal || 0);

  if (!cleanCode) {
    return res.status(400).json({ error: 'Please enter a coupon code.' });
  }

  const coupon = get('SELECT * FROM coupons WHERE upper(code) = ? AND is_active = 1', [cleanCode]);
  if (!coupon) {
    return res.status(404).json({ error: 'Invalid or inactive coupon code.' });
  }
  const today = new Date().toISOString().slice(0, 10);
  if (coupon.expires_at && coupon.expires_at < today) {
    return res.status(400).json({ error: 'This coupon has expired.' });
  }
  if (orderSubtotal < Number(coupon.min_order_amount || 0)) {
    return res.status(400).json({
      error: `Minimum order of ₹${Number(coupon.min_order_amount).toLocaleString('en-IN')} required for ${coupon.code}.`,
    });
  }

  let discount = 0;
  if (coupon.discount_type === 'percent') {
    discount = Math.round(orderSubtotal * (Number(coupon.discount_value) / 100));
    if (coupon.max_discount) discount = Math.min(discount, Number(coupon.max_discount));
  } else {
    discount = Number(coupon.discount_value);
  }
  discount = Math.min(discount, orderSubtotal);

  return res.json({
    valid: true,
    coupon: {
      code: coupon.code,
      title: coupon.title,
      discount_type: coupon.discount_type,
      discount_value: coupon.discount_value,
      min_order_amount: coupon.min_order_amount,
      max_discount: coupon.max_discount,
    },
    discount_amount: discount,
  });
});

// ---------- Orders ----------
app.post('/api/orders', (req, res) => {
  const user = getAuthenticatedUser(req);
  const { items, customer_name, customer_email, customer_phone, shipping_address, payment_method, coupon_code } =
    req.body || {};

  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: 'Your cart is empty.' });
  }

  const name = String(customer_name || user?.name || '').trim();
  const email = String(customer_email || user?.email || '').trim().toLowerCase();
  const phone = String(customer_phone || user?.contact_no || '').trim();
  const address = String(shipping_address || user?.address || '').trim();
  const payment = String(payment_method || 'UPI').trim();

  if (name.length < 2) return res.status(400).json({ error: 'Recipient name is required.' });
  if (!isValidEmail(email)) return res.status(400).json({ error: 'Valid email is required.' });
  if (!isValidContactNo(phone)) return res.status(400).json({ error: 'Contact number must be 10 digits.' });
  if (address.length < 6) return res.status(400).json({ error: 'Shipping address is required.' });

  let mrpTotal = 0;
  let subtotalAfterProductDiscount = 0;
  const lineItems = [];

  for (const item of items) {
    const qty = Math.max(1, Math.min(999, parseInt(item.quantity, 10) || 1));
    const prodRow = get(
      `SELECT p.*, c.discount_percent AS category_discount_percent
       FROM products p JOIN categories c ON c.id = p.category_id
       WHERE p.id = ? AND p.is_active = 1`,
      [Number(item.product_id || item.id)]
    );
    if (!prodRow) continue;
    const prod = decorateProduct(prodRow);
    // Apply wholesale bulk discount automatically if qty qualifies
    let unitFinal = prod.final_price;
    if (prod.wholesale_discount > 0 && qty >= prod.wholesale_min_qty) {
      const bestBulk = Math.max(prod.effective_discount, prod.wholesale_discount);
      unitFinal = Math.round(prod.price * (1 - Math.min(95, bestBulk) / 100));
    }
    const lineTotal = unitFinal * qty;
    mrpTotal += prod.price * qty;
    subtotalAfterProductDiscount += lineTotal;
    lineItems.push({
      product_id: prod.id,
      product_name: prod.name,
      product_image: prod.image_url,
      unit_price: prod.price,
      final_price: unitFinal,
      quantity: qty,
      line_total: lineTotal,
    });
  }

  if (lineItems.length === 0) {
    return res.status(400).json({ error: 'No valid products found in cart.' });
  }

  let couponDiscount = 0;
  let appliedCoupon = null;
  if (coupon_code && String(coupon_code).trim()) {
    const cleanCode = String(coupon_code).trim().toUpperCase();
    const coupon = get('SELECT * FROM coupons WHERE upper(code) = ? AND is_active = 1', [cleanCode]);
    const today = new Date().toISOString().slice(0, 10);
    if (coupon && (!coupon.expires_at || coupon.expires_at >= today) && subtotalAfterProductDiscount >= Number(coupon.min_order_amount || 0)) {
      if (coupon.discount_type === 'percent') {
        couponDiscount = Math.round(subtotalAfterProductDiscount * (Number(coupon.discount_value) / 100));
        if (coupon.max_discount) couponDiscount = Math.min(couponDiscount, Number(coupon.max_discount));
      } else {
        couponDiscount = Number(coupon.discount_value);
      }
      couponDiscount = Math.min(couponDiscount, subtotalAfterProductDiscount);
      appliedCoupon = coupon.code;
    }
  }

  const productSavings = Math.max(0, mrpTotal - subtotalAfterProductDiscount);
  const totalDiscount = productSavings + couponDiscount;
  const shippingFee = subtotalAfterProductDiscount - couponDiscount >= 999 ? 0 : 79;
  const totalAmount = Math.max(0, subtotalAfterProductDiscount - couponDiscount + shippingFee);
  const orderNumber = `VC-${Date.now().toString(36).toUpperCase()}-${Math.floor(100 + Math.random() * 900)}`;

  const { lastInsertRowid } = runAndSave(
    `INSERT INTO orders
      (order_number, user_id, customer_name, customer_email, customer_phone, shipping_address, payment_method, coupon_code, subtotal, discount_total, shipping_fee, total_amount, status)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Processing')`,
    [
      orderNumber,
      user ? user.id : null,
      name,
      email,
      phone,
      address,
      payment,
      appliedCoupon,
      subtotalAfterProductDiscount,
      totalDiscount,
      shippingFee,
      totalAmount,
    ]
  );

  for (const li of lineItems) {
    runAndSave(
      `INSERT INTO order_items (order_id, product_id, product_name, product_image, unit_price, final_price, quantity, line_total)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [lastInsertRowid, li.product_id, li.product_name, li.product_image, li.unit_price, li.final_price, li.quantity, li.line_total]
    );
    // Reduce stock gracefully
    runAndSave('UPDATE products SET stock = MAX(0, stock - ?) WHERE id = ?', [li.quantity, li.product_id]);
  }

  const order = get('SELECT * FROM orders WHERE id = ?', [lastInsertRowid]);
  res.status(201).json({
    message: 'Order placed successfully!',
    order: { ...order, items: lineItems },
  });
});

app.get('/api/orders/my', requireAuth, (req, res) => {
  const orders = all('SELECT * FROM orders WHERE user_id = ? ORDER BY id DESC', [req.user.id]);
  const enriched = orders.map((o) => ({
    ...o,
    items: all('SELECT * FROM order_items WHERE order_id = ?', [o.id]),
  }));
  res.json({ orders: enriched });
});

// ---------- Blogs ----------
app.get('/api/blogs', (req, res) => {
  const rows = all(
    'SELECT id, slug, title, excerpt, cover_image, category, author_name, author_role, read_time, tags_json, meta_description, meta_keywords, published_at FROM blogs ORDER BY published_at DESC, id DESC'
  );
  const blogs = rows.map((b) => ({
    ...b,
    tags: (() => {
      try {
        return JSON.parse(b.tags_json || '[]');
      } catch {
        return [];
      }
    })(),
  }));
  res.json({ blogs });
});

app.get('/api/blogs/:slug', (req, res) => {
  const blog = get('SELECT * FROM blogs WHERE slug = ?', [req.params.slug]);
  if (!blog) return res.status(404).json({ error: 'Article not found.' });
  const related = all(
    'SELECT id, slug, title, excerpt, cover_image, category, read_time, published_at FROM blogs WHERE slug != ? ORDER BY published_at DESC LIMIT 2',
    [req.params.slug]
  );
  let tags = [];
  try {
    tags = JSON.parse(blog.tags_json || '[]');
  } catch {
    tags = [];
  }
  res.json({ blog: { ...blog, tags }, related });
});

// ---------- Newsletter ----------
app.post('/api/newsletter', (req, res) => {
  const email = String(req.body?.email || '').trim().toLowerCase();
  if (!isValidEmail(email)) {
    return res.status(400).json({ error: 'Please enter a valid email address.' });
  }
  try {
    runAndSave('INSERT OR IGNORE INTO newsletter (email) VALUES (?)', [email]);
    res.json({ message: 'Subscribed! Watch your inbox for flash deals and tech insights.' });
  } catch {
    res.status(500).json({ error: 'Could not subscribe right now.' });
  }
});

// ---------- Admin Endpoints (Protected) ----------
app.get('/api/admin/overview', requireAdmin, (req, res) => {
  const totalRevenue = get('SELECT COALESCE(SUM(total_amount), 0) AS val FROM orders')?.val ?? 0;
  const totalOrders = get('SELECT COUNT(*) AS val FROM orders')?.val ?? 0;
  const totalProducts = get('SELECT COUNT(*) AS val FROM products')?.val ?? 0;
  const totalCategories = get('SELECT COUNT(*) AS val FROM categories')?.val ?? 0;
  const totalUsers = get("SELECT COUNT(*) AS val FROM users WHERE role = 'user'")?.val ?? 0;
  const activeCoupons = get('SELECT COUNT(*) AS val FROM coupons WHERE is_active = 1')?.val ?? 0;
  const discountedProducts =
    get('SELECT COUNT(*) AS val FROM products WHERE discount_percent > 0')?.val ?? 0;

  res.json({
    stats: {
      totalRevenue,
      totalOrders,
      totalProducts,
      totalCategories,
      totalUsers,
      activeCoupons,
      discountedProducts,
    },
  });
});

// Admin Categories
app.get('/api/admin/categories', requireAdmin, (req, res) => {
  const rows = all(
    `SELECT c.*, (SELECT COUNT(*) FROM products p WHERE p.category_id = c.id) AS product_count
     FROM categories c ORDER BY c.id DESC`
  );
  res.json({ categories: rows });
});

app.post('/api/admin/categories', requireAdmin, (req, res) => {
  const { name, description, icon, color, discount_percent } = req.body || {};
  const cleanName = String(name || '').trim();
  if (cleanName.length < 2) {
    return res.status(400).json({ error: 'Category name is required.' });
  }
  const slug = slugify(cleanName);
  const existing = get('SELECT id FROM categories WHERE slug = ? OR lower(name) = ?', [
    slug,
    cleanName.toLowerCase(),
  ]);
  if (existing) {
    return res.status(409).json({ error: 'A category with that name already exists.' });
  }
  const discount = Math.max(0, Math.min(95, Number(discount_percent || 0)));
  const { lastInsertRowid } = runAndSave(
    `INSERT INTO categories (name, slug, description, icon, color, discount_percent)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [
      cleanName,
      slug,
      String(description || '').trim(),
      String(icon || 'box').trim(),
      String(color || '#4F46E5').trim(),
      discount,
    ]
  );
  const created = get('SELECT * FROM categories WHERE id = ?', [lastInsertRowid]);
  res.status(201).json({ message: 'Category created.', category: created });
});

app.put('/api/admin/categories/:id', requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  const existing = get('SELECT * FROM categories WHERE id = ?', [id]);
  if (!existing) return res.status(404).json({ error: 'Category not found.' });

  const name = String(req.body.name ?? existing.name).trim();
  const description = String(req.body.description ?? existing.description).trim();
  const icon = String(req.body.icon ?? existing.icon).trim();
  const color = String(req.body.color ?? existing.color).trim();
  const discount = Math.max(0, Math.min(95, Number(req.body.discount_percent ?? existing.discount_percent)));
  const slug = slugify(name) || existing.slug;

  runAndSave(
    `UPDATE categories SET name = ?, slug = ?, description = ?, icon = ?, color = ?, discount_percent = ? WHERE id = ?`,
    [name, slug, description, icon, color, discount, id]
  );
  res.json({ message: 'Category updated.', category: get('SELECT * FROM categories WHERE id = ?', [id]) });
});

app.delete('/api/admin/categories/:id', requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  const existing = get('SELECT id FROM categories WHERE id = ?', [id]);
  if (!existing) return res.status(404).json({ error: 'Category not found.' });
  runAndSave('DELETE FROM products WHERE category_id = ?', [id]);
  runAndSave('DELETE FROM categories WHERE id = ?', [id]);
  res.json({ message: 'Category deleted.' });
});

// Admin Products
app.get('/api/admin/products', requireAdmin, (req, res) => {
  const rows = all(
    `SELECT p.*, c.name AS category_name, c.slug AS category_slug, c.discount_percent AS category_discount_percent
     FROM products p
     JOIN categories c ON c.id = p.category_id
     ORDER BY p.id DESC`
  );
  res.json({ products: rows.map(decorateProduct) });
});

app.post('/api/admin/products', requireAdmin, (req, res) => {
  const {
    name,
    category_id,
    sku,
    brand,
    description,
    price,
    discount_percent,
    stock,
    image_url,
    badge,
    wholesale_min_qty,
    wholesale_discount,
    is_featured,
    specs,
  } = req.body || {};

  const cleanName = String(name || '').trim();
  const catId = Number(category_id);
  const mrp = Number(price);

  if (cleanName.length < 2) return res.status(400).json({ error: 'Product name is required.' });
  if (!get('SELECT id FROM categories WHERE id = ?', [catId])) {
    return res.status(400).json({ error: 'Please select a valid category.' });
  }
  if (Number.isNaN(mrp) || mrp <= 0) {
    return res.status(400).json({ error: 'Valid positive price is required.' });
  }

  let baseSlug = slugify(cleanName) || 'product';
  if (get('SELECT id FROM products WHERE slug = ?', [baseSlug])) {
    baseSlug = `${baseSlug}-${Date.now().toString(36).slice(-4)}`;
  }
  const cleanSku =
    String(sku || '').trim() || `VC-${Math.floor(10000 + Math.random() * 90000)}`;
  const discount = Math.max(0, Math.min(95, Number(discount_percent || 0)));
  const cleanStock = Math.max(0, parseInt(stock, 10) || 0);
  const cleanImage =
    String(image_url || '').trim() || '/images/prod-headphones.jpg';
  const specsJson =
    typeof specs === 'string'
      ? specs
      : JSON.stringify(specs && typeof specs === 'object' ? specs : {});

  const { lastInsertRowid } = runAndSave(
    `INSERT INTO products
      (category_id, sku, name, slug, brand, description, price, discount_percent, stock, rating, reviews_count, image_url, badge, wholesale_min_qty, wholesale_discount, specs_json, is_featured, is_active)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 4.8, 0, ?, ?, ?, ?, ?, ?, 1)`,
    [
      catId,
      cleanSku,
      cleanName,
      baseSlug,
      String(brand || 'Velocart Select').trim(),
      String(description || '').trim(),
      mrp,
      discount,
      cleanStock,
      cleanImage,
      String(badge || '').trim(),
      Math.max(2, parseInt(wholesale_min_qty, 10) || 10),
      Math.max(0, Math.min(90, Number(wholesale_discount || 0))),
      specsJson,
      is_featured ? 1 : 0,
    ]
  );

  const row = get(
    `SELECT p.*, c.name AS category_name, c.slug AS category_slug, c.discount_percent AS category_discount_percent
     FROM products p JOIN categories c ON c.id = p.category_id WHERE p.id = ?`,
    [lastInsertRowid]
  );
  res.status(201).json({ message: 'Product added.', product: decorateProduct(row) });
});

app.put('/api/admin/products/:id', requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  const existing = get('SELECT * FROM products WHERE id = ?', [id]);
  if (!existing) return res.status(404).json({ error: 'Product not found.' });

  const b = req.body || {};
  const name = String(b.name ?? existing.name).trim();
  const categoryId = Number(b.category_id ?? existing.category_id);
  const price = Math.max(1, Number(b.price ?? existing.price));
  const discount = Math.max(0, Math.min(95, Number(b.discount_percent ?? existing.discount_percent)));
  const stock = Math.max(0, parseInt(b.stock ?? existing.stock, 10) || 0);
  const brand = String(b.brand ?? existing.brand).trim();
  const description = String(b.description ?? existing.description).trim();
  const imageUrl = String(b.image_url ?? existing.image_url).trim();
  const badge = String(b.badge ?? existing.badge).trim();
  const wholesaleMinQty = Math.max(2, parseInt(b.wholesale_min_qty ?? existing.wholesale_min_qty, 10) || 10);
  const wholesaleDiscount = Math.max(0, Math.min(90, Number(b.wholesale_discount ?? existing.wholesale_discount)));
  const isFeatured = b.is_featured !== undefined ? (b.is_featured ? 1 : 0) : existing.is_featured;
  const isActive = b.is_active !== undefined ? (b.is_active ? 1 : 0) : existing.is_active;

  runAndSave(
    `UPDATE products SET category_id = ?, name = ?, brand = ?, description = ?, price = ?, discount_percent = ?,
       stock = ?, image_url = ?, badge = ?, wholesale_min_qty = ?, wholesale_discount = ?, is_featured = ?, is_active = ?
     WHERE id = ?`,
    [
      categoryId,
      name,
      brand,
      description,
      price,
      discount,
      stock,
      imageUrl,
      badge,
      wholesaleMinQty,
      wholesaleDiscount,
      isFeatured,
      isActive,
      id,
    ]
  );

  const row = get(
    `SELECT p.*, c.name AS category_name, c.slug AS category_slug, c.discount_percent AS category_discount_percent
     FROM products p JOIN categories c ON c.id = p.category_id WHERE p.id = ?`,
    [id]
  );
  res.json({ message: 'Product updated.', product: decorateProduct(row) });
});

app.delete('/api/admin/products/:id', requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  runAndSave('DELETE FROM products WHERE id = ?', [id]);
  res.json({ message: 'Product deleted.' });
});

// Admin Coupons & Discounts
app.get('/api/admin/coupons', requireAdmin, (req, res) => {
  res.json({ coupons: all('SELECT * FROM coupons ORDER BY id DESC') });
});

app.post('/api/admin/coupons', requireAdmin, (req, res) => {
  const { code, title, discount_type, discount_value, min_order_amount, max_discount, expires_at } =
    req.body || {};
  const cleanCode = String(code || '').trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '');
  if (cleanCode.length < 3) {
    return res.status(400).json({ error: 'Coupon code must be at least 3 alphanumeric characters.' });
  }
  const type = discount_type === 'flat' ? 'flat' : 'percent';
  const value = Number(discount_value);
  if (Number.isNaN(value) || value <= 0 || (type === 'percent' && value > 95)) {
    return res.status(400).json({ error: 'Invalid discount value.' });
  }
  if (get('SELECT id FROM coupons WHERE upper(code) = ?', [cleanCode])) {
    return res.status(409).json({ error: 'Coupon code already exists.' });
  }
  const { lastInsertRowid } = runAndSave(
    `INSERT INTO coupons (code, title, discount_type, discount_value, min_order_amount, max_discount, expires_at, is_active)
     VALUES (?, ?, ?, ?, ?, ?, ?, 1)`,
    [
      cleanCode,
      String(title || `${cleanCode} Discount`).trim(),
      type,
      value,
      Math.max(0, Number(min_order_amount || 0)),
      max_discount ? Number(max_discount) : null,
      expires_at ? String(expires_at).trim() : null,
    ]
  );
  res.status(201).json({
    message: 'Coupon created.',
    coupon: get('SELECT * FROM coupons WHERE id = ?', [lastInsertRowid]),
  });
});

app.put('/api/admin/coupons/:id', requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  const existing = get('SELECT * FROM coupons WHERE id = ?', [id]);
  if (!existing) return res.status(404).json({ error: 'Coupon not found.' });
  const isActive = req.body.is_active !== undefined ? (req.body.is_active ? 1 : 0) : existing.is_active;
  const discountValue = Number(req.body.discount_value ?? existing.discount_value);
  const title = String(req.body.title ?? existing.title).trim();
  runAndSave('UPDATE coupons SET title = ?, discount_value = ?, is_active = ? WHERE id = ?', [
    title,
    discountValue,
    isActive,
    id,
  ]);
  res.json({ message: 'Coupon updated.', coupon: get('SELECT * FROM coupons WHERE id = ?', [id]) });
});

app.delete('/api/admin/coupons/:id', requireAdmin, (req, res) => {
  runAndSave('DELETE FROM coupons WHERE id = ?', [Number(req.params.id)]);
  res.json({ message: 'Coupon deleted.' });
});

// Admin Orders & Users
app.get('/api/admin/orders', requireAdmin, (req, res) => {
  const orders = all('SELECT * FROM orders ORDER BY id DESC LIMIT 100');
  res.json({
    orders: orders.map((o) => ({
      ...o,
      items: all('SELECT * FROM order_items WHERE order_id = ?', [o.id]),
    })),
  });
});

app.put('/api/admin/orders/:id/status', requireAdmin, (req, res) => {
  const allowed = ['Processing', 'Packed', 'Shipped', 'Out for Delivery', 'Delivered', 'Cancelled'];
  const status = String(req.body?.status || '').trim();
  if (!allowed.includes(status)) {
    return res.status(400).json({ error: 'Invalid order status.' });
  }
  runAndSave('UPDATE orders SET status = ? WHERE id = ?', [status, Number(req.params.id)]);
  res.json({ message: 'Order status updated.' });
});

app.get('/api/admin/users', requireAdmin, (req, res) => {
  const users = all(
    'SELECT id, name, email, contact_no, address, role, created_at FROM users ORDER BY id DESC'
  );
  res.json({ users });
});

// ---------- Dynamic SEO Sitemap ----------
app.get('/sitemap.xml', (req, res) => {
  const host = `${req.protocol}://${req.get('host')}`;
  const staticPages = ['/', '/products.html', '/blogs.html', '/cart.html', '/auth.html'];
  const products = all('SELECT slug, created_at FROM products WHERE is_active = 1');
  const blogs = all('SELECT slug, published_at FROM blogs');

  const urls = [
    ...staticPages.map(
      (p) =>
        `<url><loc>${host}${p}</loc><changefreq>${p === '/' ? 'daily' : 'weekly'}</changefreq><priority>${p === '/' ? '1.0' : '0.8'}</priority></url>`
    ),
    ...products.map(
      (p) =>
        `<url><loc>${host}/product.html?slug=${encodeURIComponent(p.slug)}</loc><changefreq>weekly</changefreq><priority>0.9</priority></url>`
    ),
    ...blogs.map(
      (b) =>
        `<url><loc>${host}/blog-post.html?slug=${encodeURIComponent(b.slug)}</loc><lastmod>${b.published_at}</lastmod><changefreq>monthly</changefreq><priority>0.85</priority></url>`
    ),
  ];

  res.setHeader('Content-Type', 'application/xml; charset=utf-8');
  res.send(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>`
  );
});

// Serve static frontend
app.use(express.static(PUBLIC_DIR, { extensions: ['html'] }));

// 404 handler for API routes
app.use('/api', (req, res) => {
  res.status(404).json({ error: 'API endpoint not found.' });
});

// Graceful fallback to homepage for non-API routes (Express 5 compatible)
app.use((req, res) => {
  res.sendFile(path.join(PUBLIC_DIR, 'index.html'));
});

module.exports = app;
