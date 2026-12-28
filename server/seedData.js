const crypto = require('crypto');

const BLOG_POSTS = [
  {
    slug: 'edge-ai-neural-search-ecommerce',
    title: 'How Edge AI & Neural Search Power Sub-50ms Product Discovery in 2026',
    excerpt:
      'Inside modern vector indexing, quantized transformer embeddings, and hybrid BM25 + semantic ranking that turn natural shopper queries into instant, hyper-relevant results.',
    cover_image: '/images/blog-edge-ai.jpg',
    category: 'AI & Systems',
    author_name: 'Aarav Mehta',
    author_role: 'Principal Search Architect, Velocart Labs',
    read_time: '7 min read',
    tags: ['Edge AI', 'Vector Search', 'ONNX', 'Performance'],
    meta_description:
      'Learn how Edge AI, quantized embeddings, and hybrid neural search deliver sub-50ms e-commerce product discovery at scale.',
    meta_keywords:
      'edge ai ecommerce, neural search, vector indexing, semantic search, product discovery, onnx runtime, velocart tech blog',
    published_at: '2026-12-18',
    content_html: `
      <p class="lead">When a shopper types <em>"lightweight wireless headphones for flights under 15000"</em>, traditional keyword matching collapses. It misses intent, price bounds, and acoustic semantics. In 2026, leading marketplaces fuse sparse lexical retrieval with quantized dense neural vectors executed directly at the edge.</p>

      <h2>1. The Two-Stage Hybrid Retrieval Pipeline</h2>
      <p>Pure semantic search struggles with exact SKUs and model numbers (like <code>VX-900PRO</code>), while pure BM25 struggles with synonyms and intent. The industry gold standard is <strong>Reciprocal Rank Fusion (RRF)</strong> across both indexes executed in parallel:</p>
      <pre><code>// Hybrid Reciprocal Rank Fusion (k = 60)
function fuseRankings(bm25Results, vectorResults, k = 60) {
  const scores = new Map();
  bm25Results.forEach((doc, idx) => {
    scores.set(doc.id, (scores.get(doc.id) || 0) + 1 / (k + idx + 1));
  });
  vectorResults.forEach((doc, idx) => {
    scores.set(doc.id, (scores.get(doc.id) || 0) + 1 / (k + idx + 1));
  });
  return [...scores.entries()].sort((a, b) => b[1] - a[1]);
}</code></pre>

      <h2>2. INT8 Quantization & Memory Footprint</h2>
      <p>Running FP32 embeddings for 5 million catalog items consumes over 7.6 GB of RAM at 384 dimensions. By applying <strong>scalar INT8 quantization</strong> with minimal recall loss (&lt;0.8% NDCG@10 drop), memory drops by 4× and SIMD dot-product throughput triples across edge PoPs.</p>
      <ul>
        <li><strong>Cold-start latency:</strong> 14 ms embedding inference via ONNX Runtime WebAssembly / native AVX-512.</li>
        <li><strong>Index fan-out:</strong> 9 ms HNSW approximate nearest neighbor lookup inside local memory.</li>
        <li><strong>Real-time business rules:</strong> In-stock status, active admin discounts, and pincode SLA filters applied post-fusion.</li>
      </ul>

      <h2>3. Why Latency Directly Drives Conversion</h2>
      <p>Across global retail benchmarks, every 100 ms shaved off Time-to-First-Result boosts add-to-cart rates by 1.2%–2.4%. Pushing intent classification, spell correction, and price-band extraction to edge workers removes multiple trans-continental round trips.</p>

      <h2>Key Takeaways for Builders</h2>
      <p>Start with an exact SQLite FTS5 or BM25 index before introducing heavy GPU clusters. Pair it with compact 384-d embeddings, monitor NDCG@10 weekly against real click-through logs, and always keep price, stock, and discount filtering deterministic in your relational store.</p>
    `,
  },
  {
    slug: 'autonomous-warehousing-smart-logistics',
    title: 'Autonomous Warehousing & Micro-Fulfillment: Inside Next-Gen 2-Hour Delivery',
    excerpt:
      'An engineering breakdown of SLAM-guided AMRs, graph-based pick-path optimization, and predictive inventory placement across decentralized dark stores.',
    cover_image: '/images/blog-smart-logistics.jpg',
    category: 'Robotics & IoT',
    author_name: 'Nisha Kulkarni',
    author_role: 'Head of Fulfillment Engineering',
    read_time: '6 min read',
    tags: ['Robotics', 'Logistics', 'MQTT', 'Graph Algorithms'],
    meta_description:
      'Explore how autonomous mobile robots, predictive inventory placement, and real-time fleet routing power ultra-fast 2-hour e-commerce delivery.',
    meta_keywords:
      'autonomous warehousing, micro fulfillment, ecommerce logistics, drone delivery, AMR robotics, supply chain tech, velocart engineering',
    published_at: '2026-12-10',
    content_html: `
      <p class="lead">Ultra-fast commerce is no longer won solely by bigger trucks—it is won inside software-defined micro-fulfillment centers where hundreds of Autonomous Mobile Robots (AMRs) orchestrate picks with millimeter precision.</p>

      <h2>1. Goods-to-Person vs. Traditional Aisles</h2>
      <p>In legacy warehouses, human pickers walk 12–18 km per shift. With goods-to-person AMR pods, shelves travel along optical fiducial grids directly to ergonomic packing stations, compressing average order-to-box time from 22 minutes down to <strong>140 seconds</strong>.</p>

      <h2>2. Conflict-Free Multi-Agent Pathfinding (CBS)</h2>
      <p>When 180 robots share narrow corridors, naive shortest-path algorithms cause deadlocks. Modern fleet orchestrators run <strong>Conflict-Based Search (CBS)</strong> over time-expanded graphs updated every 100 ms over MQTT:</p>
      <pre><code>// Simplified reservation key for time-expanded grid routing
const reserveCell = (x, y, tick, robotId, reservations) => {
  const key = \`\${x}:\${y}:\${tick}\`;
  if (reservations.has(key)) return false; // trigger re-route
  reservations.set(key, robotId);
  return true;
};</code></pre>

      <h2>3. Predictive Forward-Stocking</h2>
      <p>Rather than reacting after checkout, demand forecasting models aggregate local weather, payday cycles, festival calendars, and category click velocity. High-margin electronics and daily essentials are pre-positioned within 6 km of high-density pin codes 48 hours before demand spikes.</p>

      <h2>4. Telemetry & Digital Twins</h2>
      <p>Every shelf lift, battery charge curve, and conveyor diverter streams structured telemetry into a real-time digital twin. Engineers simulate peak flash-sale traffic (10× normal load) against the digital twin before a single sale banner goes live.</p>
    `,
  },
  {
    slug: 'core-web-vitals-sqlite-edge-architecture',
    title: 'Zero-CLS Checkout & SQLite-at-the-Edge: Engineering a Blazing Fast Storefront',
    excerpt:
      'Practical Core Web Vitals tactics, progressive CSS animations, semantic SEO schema, and lightweight Node.js + SQLite patterns for instant e-commerce stores.',
    cover_image: '/images/blog-web-perf.jpg',
    category: 'Web Engineering',
    author_name: 'Rohan Deshmukh',
    author_role: 'Staff Frontend & Infra Engineer',
    read_time: '8 min read',
    tags: ['Core Web Vitals', 'SQLite', 'Node.js', 'SEO'],
    meta_description:
      'Master Core Web Vitals (LCP, INP, CLS), lightweight Node.js + SQLite architecture, and technical SEO schema to build faster ranking e-commerce apps.',
    meta_keywords:
      'core web vitals ecommerce, sqlite nodejs, zero cls checkout, technical seo schema, tailwind performance, web engineering blog',
    published_at: '2026-12-02',
    content_html: `
      <p class="lead">Speed is a feature—and a Google ranking factor. Storefronts that hit <strong>LCP &lt; 1.8s</strong>, <strong>INP &lt; 120ms</strong>, and <strong>CLS = 0.00</strong> consistently outperform bloated single-page apps in both organic search and mobile conversion.</p>

      <h2>1. Shipping Zero-Bloat Frontend Architecture</h2>
      <p>Instead of hydrating megabytes of JavaScript just to render a product card, pair semantic HTML5 with pre-compiled Tailwind CSS, native <code>&lt;dialog&gt;</code> modals, and compositor-only animations (<code>transform</code> and <code>opacity</code>).</p>
      <ul>
        <li><strong>Reserve image space:</strong> Always declare <code>aspect-square</code> or <code>width</code>/<code>height</code> attributes to eliminate Cumulative Layout Shift.</li>
        <li><strong>Preload hero media:</strong> Use <code>fetchpriority="high"</code> on the above-the-fold hero visual and <code>loading="lazy"</code> on below-the-fold catalog cards.</li>
        <li><strong>Respect theme preference before paint:</strong> Apply the stored light/dark preference in a tiny inline head script so users never suffer a theme flash.</li>
      </ul>

      <h2>2. Why Embedded SQLite Shines for Catalogs</h2>
      <p>E-commerce catalogs are overwhelmingly read-heavy (often 50:1 reads to writes). Running an embedded SQLite engine directly inside Node.js removes network hop latency between the app server and database, dropping product query times from 12 ms down to sub-millisecond reads.</p>
      <pre><code>// Indexed catalog query with effective discount calculation
SELECT p.*, c.name AS category_name,
  MAX(p.discount_percent, c.discount_percent) AS effective_discount
FROM products p
JOIN categories c ON c.id = p.category_id
WHERE p.is_active = 1
ORDER BY p.is_featured DESC, p.rating DESC
LIMIT 24;</code></pre>

      <h2>3. Technical SEO Foundations That Actually Move Rankings</h2>
      <p>Search engines reward crawlable structure, speed, and entity clarity. Every product and blog page should ship unique <code>&lt;title&gt;</code>, <code>meta description</code>, Open Graph tags, canonical URLs, JSON-LD structured data (<code>Product</code>, <code>BlogPosting</code>, <code>Organization</code>), a clean <code>robots.txt</code>, and a dynamically generated <code>sitemap.xml</code> that auto-includes new admin-created items.</p>
    `,
  },
];

const CATEGORIES = [
  {
    name: 'Electronics & Audio',
    slug: 'electronics-audio',
    description: 'Spatial headphones, wireless earbuds, smart speakers, and studio acoustics.',
    icon: 'headphones',
    color: '#4F46E5',
    discount_percent: 5,
  },
  {
    name: 'Laptops & Computing',
    slug: 'laptops-computing',
    description: 'Ultra-thin OLED ultrabooks, creator workstations, monitors, and peripherals.',
    icon: 'laptop',
    color: '#0284C7',
    discount_percent: 0,
  },
  {
    name: 'Smart Wearables',
    slug: 'smart-wearables',
    description: 'Titanium smartwatches, fitness trackers, AR glasses, and biometric rings.',
    icon: 'watch',
    color: '#7C3AED',
    discount_percent: 8,
  },
  {
    name: 'Gaming & Gear',
    slug: 'gaming-gear',
    description: 'Low-latency mechanical keyboards, pro wireless mice, controllers, and RGB desks.',
    icon: 'gamepad',
    color: '#0891B2',
    discount_percent: 0,
  },
  {
    name: 'Smart Home & IoT',
    slug: 'smart-home-iot',
    description: 'Ambient lighting, mesh Wi-Fi 7 routers, security cams, and air purifiers.',
    icon: 'home',
    color: '#059669',
    discount_percent: 0,
  },
  {
    name: 'Mobiles & Tablets',
    slug: 'mobiles-tablets',
    description: '5G flagship phones, foldable tablets, GaN fast chargers, and power banks.',
    icon: 'smartphone',
    color: '#DB2777',
    discount_percent: 0,
  },
];

const PRODUCTS = [
  {
    category_slug: 'electronics-audio',
    sku: 'VC-AUD-101',
    name: 'Aether One ANC Wireless Headphones',
    slug: 'aether-one-anc-wireless-headphones',
    brand: 'Aether Audio',
    description:
      'Flagship adaptive active noise-cancelling over-ear headphones engineered with machined titanium hinges, 48-hour battery life, lossless spatial audio, and plush memory-foam acoustics.',
    price: 24999,
    discount_percent: 22,
    stock: 42,
    rating: 4.9,
    reviews_count: 1428,
    image_url: '/images/prod-headphones.jpg',
    badge: 'Flash Deal',
    wholesale_min_qty: 10,
    wholesale_discount: 30,
    is_featured: 1,
    specs: {
      Driver: '45mm Carbon-Titanium Dynamic',
      'Noise Cancellation': 'Adaptive Hybrid ANC up to 48 dB',
      Battery: '48 hrs ANC on / 65 hrs off',
      Connectivity: 'Bluetooth 5.4, LDAC, USB-C Lossless',
      Weight: '254 g',
      Warranty: '2 Years Official',
    },
  },
  {
    category_slug: 'smart-wearables',
    sku: 'VC-WRB-201',
    name: 'Chronos Apex Titanium Smartwatch',
    slug: 'chronos-apex-titanium-smartwatch',
    brand: 'Chronos Tech',
    description:
      'Grade-5 titanium smartwatch featuring a curved sapphire LTPO OLED display, dual-band GPS, ECG + SpO2 continuous telemetry, and 7-day endurance on a single charge.',
    price: 29999,
    discount_percent: 18,
    stock: 28,
    rating: 4.8,
    reviews_count: 964,
    image_url: '/images/prod-smartwatch.jpg',
    badge: 'Bestseller',
    wholesale_min_qty: 8,
    wholesale_discount: 26,
    is_featured: 1,
    specs: {
      Display: '1.96" Sapphire LTPO OLED (2400 nits)',
      Body: 'Aerospace Grade-5 Titanium',
      Sensors: 'ECG, SpO2, Skin Temp, Barometer',
      'Water Resistance': '10 ATM / Dive Ready',
      Battery: 'Up to 7 days typical use',
      Warranty: '2 Years Global',
    },
  },
  {
    category_slug: 'laptops-computing',
    sku: 'VC-LAP-301',
    name: 'NebulaBook Pro 14 OLED Ultrabook',
    slug: 'nebulabook-pro-14-oled-ultrabook',
    brand: 'Nebula Compute',
    description:
      'Razor-thin CNC aluminum ultrabook powered by a 16-core neural processor, 3.2K 120Hz tandem OLED screen, 32GB LPDDR5X unified memory, and silent dual-vapor cooling.',
    price: 114999,
    discount_percent: 14,
    stock: 15,
    rating: 4.9,
    reviews_count: 612,
    image_url: '/images/prod-laptop.jpg',
    badge: 'Featured',
    wholesale_min_qty: 5,
    wholesale_discount: 20,
    is_featured: 1,
    specs: {
      Display: '14.2" 3.2K 120Hz Tandem OLED',
      Processor: 'NeuralX M4 Pro 16-Core + 45 TOPS NPU',
      Memory: '32 GB LPDDR5X',
      Storage: '1 TB PCIe Gen5 NVMe SSD',
      Weight: '1.21 kg',
      Battery: '19 hrs video playback',
    },
  },
  {
    category_slug: 'gaming-gear',
    sku: 'VC-GAM-401',
    name: 'Kinesis 75 Wireless Mechanical Keyboard',
    slug: 'kinesis-75-wireless-mechanical-keyboard',
    brand: 'Kinesis Lab',
    description:
      'Hot-swappable 75% gasket-mounted mechanical keyboard featuring PBT double-shot keycaps, tri-mode 2.4GHz low-latency wireless, rotary CNC knob, and subtle per-key RGB underglow.',
    price: 9499,
    discount_percent: 25,
    stock: 64,
    rating: 4.7,
    reviews_count: 842,
    image_url: '/images/prod-keyboard.jpg',
    badge: 'Top Rated',
    wholesale_min_qty: 12,
    wholesale_discount: 32,
    is_featured: 1,
    specs: {
      Layout: '75% Compact (82 Keys + Knob)',
      Switches: 'Lubed Linear Tactile Hot-Swap',
      Polling: '1000 Hz 2.4GHz / Wired',
      Battery: '4000 mAh (up to 180 hrs)',
      Mount: 'Poron Gasket Acoustic Plate',
      Connectivity: 'USB-C, 2.4GHz, BT 5.3',
    },
  },
  {
    category_slug: 'electronics-audio',
    sku: 'VC-AUD-102',
    name: 'PulsePods Air Pro Spatial Earbuds',
    slug: 'pulsepods-air-pro-spatial-earbuds',
    brand: 'Aether Audio',
    description:
      'Featherlight translucent-case true wireless earbuds with adaptive wind-shielded mics, dynamic head-tracking spatial audio, and instant multi-point pairing across devices.',
    price: 12999,
    discount_percent: 30,
    stock: 95,
    rating: 4.6,
    reviews_count: 2110,
    image_url: 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&w=900&q=80',
    badge: 'Hot Deal',
    wholesale_min_qty: 20,
    wholesale_discount: 38,
    is_featured: 1,
    specs: {
      Driver: '11mm Dual-Magnet Planar',
      ANC: 'Smart Adaptive 42 dB',
      Battery: '36 hrs total with MagCharge case',
      Rating: 'IP55 Sweat & Dust Resistant',
    },
  },
  {
    category_slug: 'mobiles-tablets',
    sku: 'VC-MOB-601',
    name: 'VeloPhone X15 Ultra 5G (512GB)',
    slug: 'velophone-x15-ultra-5g-512gb',
    brand: 'VeloMobile',
    description:
      'Ceramic-shield flagship smartphone boasting a 1-inch periscope camera sensor, 6.8" 144Hz adaptive LTPO screen, 120W hyper-charge battery, and satellite emergency SOS.',
    price: 79999,
    discount_percent: 12,
    stock: 31,
    rating: 4.8,
    reviews_count: 1756,
    image_url: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=900&q=80',
    badge: 'New Launch',
    wholesale_min_qty: 6,
    wholesale_discount: 18,
    is_featured: 1,
    specs: {
      Display: '6.8" QHD+ 144Hz LTPO AMOLED',
      Camera: '50MP 1-inch Main + 5x Periscope',
      Battery: '5500 mAh / 120W Fast Charge',
      Storage: '512 GB UFS 4.0',
    },
  },
  {
    category_slug: 'laptops-computing',
    sku: 'VC-LAP-302',
    name: 'PrismaView 32" 4K 144Hz Creator Monitor',
    slug: 'prismaview-32-4k-creator-monitor',
    brand: 'Nebula Compute',
    description:
      'Factory-calibrated 99% DCI-P3 mini-LED studio display featuring single-cable 96W Thunderbolt delivery, HDR1000 peak brightness, and integrated ambient color sensor.',
    price: 54999,
    discount_percent: 16,
    stock: 19,
    rating: 4.7,
    reviews_count: 389,
    image_url: 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?auto=format&fit=crop&w=900&q=80',
    badge: 'Wholesale',
    wholesale_min_qty: 4,
    wholesale_discount: 24,
    is_featured: 0,
    specs: {
      Panel: '32" 4K Mini-LED IPS (1152 Zones)',
      Refresh: '144 Hz / 1ms GtG',
      Color: '99% DCI-P3, Delta E < 1',
      Ports: 'Thunderbolt 4 (96W PD), HDMI 2.1',
    },
  },
  {
    category_slug: 'smart-home-iot',
    sku: 'VC-HOM-501',
    name: 'AeroPure Pro HEPA Smart Air Purifier',
    slug: 'aeropure-pro-hepa-smart-air-purifier',
    brand: 'LumaHome',
    description:
      'Whisper-quiet H14 medical-grade air purifier covering up to 850 sq ft with real-time laser PM2.5 telemetry, auto-adjust brushless fan, and Matter smart home support.',
    price: 16999,
    discount_percent: 20,
    stock: 52,
    rating: 4.6,
    reviews_count: 548,
    image_url: 'https://images.unsplash.com/photo-1585771724684-38269d6639fd?auto=format&fit=crop&w=900&q=80',
    badge: 'Eco Pick',
    wholesale_min_qty: 10,
    wholesale_discount: 28,
    is_featured: 0,
    specs: {
      Coverage: 'Up to 850 sq ft',
      Filter: 'True H14 HEPA + Activated Carbon',
      Noise: '22 dB Sleep Mode',
      Protocol: 'Wi-Fi 6 + Matter Compatible',
    },
  },
  {
    category_slug: 'gaming-gear',
    sku: 'VC-GAM-402',
    name: 'Phantom Zero 49g Wireless Gaming Mouse',
    slug: 'phantom-zero-49g-wireless-gaming-mouse',
    brand: 'Kinesis Lab',
    description:
      'Esports-grade ultralight magnesium-shell mouse equipped with a 30,000 DPI optical sensor, 8K Hz wireless polling receiver, and optical zero-debounce switches.',
    price: 7499,
    discount_percent: 15,
    stock: 77,
    rating: 4.8,
    reviews_count: 713,
    image_url: 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?auto=format&fit=crop&w=900&q=80',
    badge: 'Pro Choice',
    wholesale_min_qty: 15,
    wholesale_discount: 25,
    is_featured: 1,
    specs: {
      Weight: '49 g Ultralight Shell',
      Sensor: '30,000 DPI Optical Tracking',
      Polling: '8000 Hz Wireless Included',
      Battery: '90 hrs continuous',
    },
  },
  {
    category_slug: 'mobiles-tablets',
    sku: 'VC-MOB-602',
    name: 'SlatePad Air 11" M-Series Tablet',
    slug: 'slatepad-air-11-m-series-tablet',
    brand: 'VeloMobile',
    description:
      'Featherweight creative tablet with laminated anti-reflective 120Hz display, magnetic stylus charging, quad studio speakers, and desktop-class multitasking.',
    price: 45999,
    discount_percent: 10,
    stock: 26,
    rating: 4.7,
    reviews_count: 492,
    image_url: 'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?auto=format&fit=crop&w=900&q=80',
    badge: 'Student Offer',
    wholesale_min_qty: 8,
    wholesale_discount: 17,
    is_featured: 0,
    specs: {
      Display: '11" Liquid IPS 120Hz',
      Storage: '256 GB',
      Battery: '11 hrs Productivity',
      Thickness: '5.8 mm',
    },
  },
  {
    category_slug: 'smart-wearables',
    sku: 'VC-WRB-202',
    name: 'BioRing Gen 3 Smart Health Ring',
    slug: 'bioring-gen-3-smart-health-ring',
    brand: 'Chronos Tech',
    description:
      'Screen-free satin titanium health ring tracking sleep stages, HRV recovery, skin temperature, and readiness index with 7-day waterproof endurance.',
    price: 18499,
    discount_percent: 20,
    stock: 38,
    rating: 4.5,
    reviews_count: 327,
    image_url: 'https://images.unsplash.com/photo-1617043786394-f977fa12eddf?auto=format&fit=crop&w=900&q=80',
    badge: 'Trending',
    wholesale_min_qty: 12,
    wholesale_discount: 28,
    is_featured: 0,
    specs: {
      Material: 'PVD Brushed Titanium',
      Weight: '3.2 g',
      Sensors: 'PPG Heart Rate, HRV, Temp',
      Battery: '7 days wireless dock',
    },
  },
  {
    category_slug: 'smart-home-iot',
    sku: 'VC-HOM-502',
    name: 'LumaMesh Wi-Fi 7 Tri-Band Router (2-Pack)',
    slug: 'lumamesh-wifi-7-tri-band-router',
    brand: 'LumaHome',
    description:
      'Next-generation BE19000 Wi-Fi 7 mesh system delivering multi-gigabit whole-home wireless coverage across 5,000 sq ft with dedicated 6 GHz backhaul and zero-lag gaming QoS.',
    price: 22999,
    discount_percent: 24,
    stock: 33,
    rating: 4.8,
    reviews_count: 418,
    image_url: 'https://images.unsplash.com/photo-1558002038-1055907df827?auto=format&fit=crop&w=900&q=80',
    badge: 'Flash Deal',
    wholesale_min_qty: 6,
    wholesale_discount: 30,
    is_featured: 1,
    specs: {
      Speed: 'BE19000 Tri-Band Wi-Fi 7',
      Coverage: 'Up to 5,000 sq ft',
      Ports: '2 × 10G + 4 × 2.5G Ethernet',
      Security: 'WPA3 + Edge Threat Shield',
    },
  },
];

const COUPONS = [
  {
    code: 'VELO10',
    title: 'Welcome 10% Off First Order',
    discount_type: 'percent',
    discount_value: 10,
    min_order_amount: 1999,
    max_discount: 3000,
    expires_at: '2027-12-31',
    is_active: 1,
  },
  {
    code: 'FLASH1500',
    title: 'Flat ₹1,500 Off Electronics & Laptops',
    discount_type: 'flat',
    discount_value: 1500,
    min_order_amount: 15000,
    max_discount: 1500,
    expires_at: '2027-06-30',
    is_active: 1,
  },
  {
    code: 'BULK20',
    title: 'Alibaba-Style Wholesale 20% Off Orders ₹50k+',
    discount_type: 'percent',
    discount_value: 20,
    min_order_amount: 50000,
    max_discount: 15000,
    expires_at: '2027-12-31',
    is_active: 1,
  },
];

function sha1(value) {
  return crypto.createHash('sha1').update(String(value)).digest('hex');
}

module.exports = { BLOG_POSTS, CATEGORIES, PRODUCTS, COUPONS, sha1 };
