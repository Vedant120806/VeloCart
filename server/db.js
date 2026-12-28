const fs = require('fs');
const path = require('path');
const initSqlJs = require('sql.js');
const { BLOG_POSTS, CATEGORIES, PRODUCTS, COUPONS, sha1 } = require('./seedData');

function resolveDbPath() {
  if (process.env.SQLITE_DB_PATH) return path.resolve(process.env.SQLITE_DB_PATH);
  if (process.env.VERCEL || process.env.VERCEL_ENV) {
    return path.join('/tmp', 'velocart.db');
  }
  return path.join(__dirname, '..', 'data', 'velocart.db');
}

let dbInstance = null;
let dbInitPromise = null;
let currentDbPath = null;

function persist() {
  if (!dbInstance || !currentDbPath) return;
  try {
    const dir = path.dirname(currentDbPath);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    const data = dbInstance.export();
    fs.writeFileSync(currentDbPath, Buffer.from(data));
  } catch (err) {
    console.error('[DB] Persist warning:', err.message);
  }
}

function run(sql, params = []) {
  const stmt = dbInstance.prepare(sql);
  try {
    stmt.bind(params);
    stmt.step();
  } finally {
    stmt.free();
  }
  const lastRowRes = dbInstance.exec('SELECT last_insert_rowid() AS id');
  const changesRes = dbInstance.exec('SELECT changes() AS changes');
  const lastInsertRowid = lastRowRes?.[0]?.values?.[0]?.[0] ?? 0;
  const changes = changesRes?.[0]?.values?.[0]?.[0] ?? 0;
  return { lastInsertRowid, changes };
}

function runAndSave(sql, params = []) {
  const result = run(sql, params);
  persist();
  return result;
}

function all(sql, params = []) {
  const stmt = dbInstance.prepare(sql);
  const rows = [];
  try {
    stmt.bind(params);
    while (stmt.step()) {
      rows.push(stmt.getAsObject());
    }
  } finally {
    stmt.free();
  }
  return rows;
}

function get(sql, params = []) {
  const rows = all(sql, params);
  return rows[0] || null;
}

function createSchema() {
  dbInstance.run(`
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      contact_no TEXT NOT NULL,
      address TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'user',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS sessions (
      token TEXT PRIMARY KEY,
      user_id INTEGER NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      expires_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE,
      slug TEXT NOT NULL UNIQUE,
      description TEXT DEFAULT '',
      icon TEXT DEFAULT 'box',
      color TEXT DEFAULT '#4F46E5',
      discount_percent REAL NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      category_id INTEGER NOT NULL,
      sku TEXT UNIQUE,
      name TEXT NOT NULL,
      slug TEXT NOT NULL UNIQUE,
      brand TEXT DEFAULT 'Velocart Select',
      description TEXT DEFAULT '',
      price REAL NOT NULL,
      discount_percent REAL NOT NULL DEFAULT 0,
      stock INTEGER NOT NULL DEFAULT 50,
      rating REAL NOT NULL DEFAULT 4.5,
      reviews_count INTEGER NOT NULL DEFAULT 0,
      image_url TEXT NOT NULL,
      badge TEXT DEFAULT '',
      wholesale_min_qty INTEGER NOT NULL DEFAULT 10,
      wholesale_discount REAL NOT NULL DEFAULT 0,
      specs_json TEXT NOT NULL DEFAULT '{}',
      is_featured INTEGER NOT NULL DEFAULT 0,
      is_active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS coupons (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      code TEXT NOT NULL UNIQUE,
      title TEXT NOT NULL,
      discount_type TEXT NOT NULL DEFAULT 'percent',
      discount_value REAL NOT NULL,
      min_order_amount REAL NOT NULL DEFAULT 0,
      max_discount REAL DEFAULT NULL,
      expires_at TEXT DEFAULT NULL,
      is_active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_number TEXT NOT NULL UNIQUE,
      user_id INTEGER,
      customer_name TEXT NOT NULL,
      customer_email TEXT NOT NULL,
      customer_phone TEXT NOT NULL,
      shipping_address TEXT NOT NULL,
      payment_method TEXT NOT NULL DEFAULT 'UPI',
      coupon_code TEXT DEFAULT NULL,
      subtotal REAL NOT NULL,
      discount_total REAL NOT NULL DEFAULT 0,
      shipping_fee REAL NOT NULL DEFAULT 0,
      total_amount REAL NOT NULL,
      status TEXT NOT NULL DEFAULT 'Processing',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS order_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id INTEGER NOT NULL,
      product_id INTEGER NOT NULL,
      product_name TEXT NOT NULL,
      product_image TEXT,
      unit_price REAL NOT NULL,
      final_price REAL NOT NULL,
      quantity INTEGER NOT NULL,
      line_total REAL NOT NULL,
      FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS blogs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT NOT NULL UNIQUE,
      title TEXT NOT NULL,
      excerpt TEXT NOT NULL,
      content_html TEXT NOT NULL,
      cover_image TEXT NOT NULL,
      category TEXT NOT NULL,
      author_name TEXT NOT NULL,
      author_role TEXT NOT NULL,
      read_time TEXT NOT NULL,
      tags_json TEXT NOT NULL DEFAULT '[]',
      meta_description TEXT NOT NULL,
      meta_keywords TEXT NOT NULL,
      published_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS newsletter (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT NOT NULL UNIQUE,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);
}

function seedDatabase() {
  // Always ensure default Admin exists (admin@gmail.com / Admin@123, SHA-1)
  const existingAdmin = get('SELECT id FROM users WHERE lower(email) = ?', ['admin@gmail.com']);
  if (!existingAdmin) {
    run(
      `INSERT INTO users (name, email, contact_no, address, password_hash, role)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        'Velocart Admin',
        'admin@gmail.com',
        '9999999999',
        'Velocart HQ, Cyber City Tower A, Bengaluru 560001',
        sha1('Admin@123'),
        'admin',
      ]
    );
  }

  // Ensure a demo customer exists so dashboards look alive
  const demoUser = get('SELECT id FROM users WHERE lower(email) = ?', ['priya@example.com']);
  if (!demoUser) {
    run(
      `INSERT INTO users (name, email, contact_no, address, password_hash, role)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        'Priya Sharma',
        'priya@example.com',
        '9876543210',
        '42 Horizon Heights, Indiranagar, Bengaluru 560038',
        sha1('Priya@123'),
        'user',
      ]
    );
  }

  // Seed categories if empty
  const catCount = get('SELECT COUNT(*) AS cnt FROM categories')?.cnt ?? 0;
  if (catCount === 0) {
    for (const c of CATEGORIES) {
      run(
        `INSERT OR IGNORE INTO categories (name, slug, description, icon, color, discount_percent)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [c.name, c.slug, c.description, c.icon, c.color, c.discount_percent]
      );
    }
  }

  // Seed products if empty
  const prodCount = get('SELECT COUNT(*) AS cnt FROM products')?.cnt ?? 0;
  if (prodCount === 0) {
    const catRows = all('SELECT id, slug FROM categories');
    const slugToId = Object.fromEntries(catRows.map((r) => [r.slug, r.id]));
    for (const p of PRODUCTS) {
      const catId = slugToId[p.category_slug];
      if (!catId) continue;
      run(
        `INSERT OR IGNORE INTO products
          (category_id, sku, name, slug, brand, description, price, discount_percent, stock, rating, reviews_count, image_url, badge, wholesale_min_qty, wholesale_discount, specs_json, is_featured, is_active)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)`,
        [
          catId,
          p.sku,
          p.name,
          p.slug,
          p.brand,
          p.description,
          p.price,
          p.discount_percent,
          p.stock,
          p.rating,
          p.reviews_count,
          p.image_url,
          p.badge,
          p.wholesale_min_qty,
          p.wholesale_discount,
          JSON.stringify(p.specs || {}),
          p.is_featured,
        ]
      );
    }
  }

  // Seed coupons if empty
  const couponCount = get('SELECT COUNT(*) AS cnt FROM coupons')?.cnt ?? 0;
  if (couponCount === 0) {
    for (const cp of COUPONS) {
      run(
        `INSERT OR IGNORE INTO coupons (code, title, discount_type, discount_value, min_order_amount, max_discount, expires_at, is_active)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          cp.code,
          cp.title,
          cp.discount_type,
          cp.discount_value,
          cp.min_order_amount,
          cp.max_discount,
          cp.expires_at,
          cp.is_active,
        ]
      );
    }
  }

  // Seed technical blogs if empty
  const blogCount = get('SELECT COUNT(*) AS cnt FROM blogs')?.cnt ?? 0;
  if (blogCount === 0) {
    for (const b of BLOG_POSTS) {
      run(
        `INSERT OR IGNORE INTO blogs
          (slug, title, excerpt, content_html, cover_image, category, author_name, author_role, read_time, tags_json, meta_description, meta_keywords, published_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          b.slug,
          b.title,
          b.excerpt,
          b.content_html,
          b.cover_image,
          b.category,
          b.author_name,
          b.author_role,
          b.read_time,
          JSON.stringify(b.tags || []),
          b.meta_description,
          b.meta_keywords,
          b.published_at,
        ]
      );
    }
  }

  persist();
}

async function initDb() {
  if (dbInstance) return dbInstance;
  if (dbInitPromise) return dbInitPromise;

  dbInitPromise = (async () => {
    currentDbPath = resolveDbPath();
    const SQL = await initSqlJs({
      locateFile: (file) => require.resolve(`sql.js/dist/${file}`),
    });

    if (fs.existsSync(currentDbPath)) {
      const fileBuffer = fs.readFileSync(currentDbPath);
      dbInstance = new SQL.Database(fileBuffer);
    } else {
      dbInstance = new SQL.Database();
    }

    createSchema();
    seedDatabase();
    return dbInstance;
  })();

  return dbInitPromise;
}

module.exports = {
  initDb,
  run,
  runAndSave,
  all,
  get,
  persist,
  resolveDbPath,
};
