# ⚡ Velocart — Futuristic E-Commerce Marketplace

A modern, mobile-friendly, Light/Dark themed full-stack e-commerce web application built with **HTML, Tailwind CSS, JavaScript, Node.js (Express), and SQLite (`sql.js`)**. Ready to deploy on **Render** or **Vercel**.

## ✨ Key Features

- **Brand & Visuals**: Custom Velocart SVG logo mark & wordmark, futuristic bento hero banner, flash deals countdown, wholesale B2B pricing tiers, smooth animations, and custom generated technical blog cover images.
- **Theme**: **Light mode by default** with an instant **Light / Dark mode toggle** persisted in `localStorage` and synced before paint to avoid flashes.
- **Users (Actors)**:
  - **Customer**: Register & Sign In with Name, Email, Contact No. (strictly max 10 digits), Address, and Password (hashed with **SHA-1** as requested). Includes order history & pre-filled checkout.
  - **Admin**: Pre-seeded at `admin@gmail.com` / `Admin@123`.
- **Admin Command Center (`/admin.html`)**:
  - Add, edit, and delete **Categories** (including category-wide flash discount %).
  - Add, edit prices, adjust discounts %, and delete **Products/Items**.
  - Create, pause/activate, and delete **Discount Coupons** (`VELO10`, `FLASH1500`, `BULK20`).
  - Manage **Orders** (update fulfillment status) and inspect registered **Users**.
- **SEO & Technical Blogs**:
  - Rich meta titles, descriptions, keywords, Open Graph & Twitter Card metadata, canonical URLs, JSON-LD structured data (`Organization`, `WebSite`, `Product`, `BlogPosting`), `robots.txt`, and dynamic `/sitemap.xml`.
  - **3 Technical Blogs** (`/blogs.html`) with custom AI-generated editorial cover imagery.
- **Render & Vercel Deployable**:
  - Pure WASM SQLite (`sql.js`) — zero native `node-gyp` build issues.
  - Single entry point `server.js` — includes `render.yaml` for Render and `vercel.json` for Vercel (no `api/` wrapper folder needed).

## 🚀 Run Locally

```bash
npm install
npm run build:css
npm start
```

Open `http://localhost:3000`.

### Default Accounts
- **Admin**: `admin@gmail.com` / `Admin@123` (`/admin.html`)
- **Demo Customer**: `priya@example.com` / `Priya@123` (`/auth.html`)

## ☁️ Deployment

### Deploy on Render
1. Push this repo to GitHub.
2. On Render, click **New → Blueprint** (it auto-detects `render.yaml`) or create a **Web Service**:
   - Build Command: `npm install && npm run build:css`
   - Start Command: `npm start`
   - Env Vars: `NODE_ENV=production`, `SQLITE_DB_PATH=/tmp/velocart.db` (or attach a Render Persistent Disk and point `SQLITE_DB_PATH` to it for durable storage across restarts).

### Deploy on Vercel
1. Push this repo to GitHub.
2. Import the project on Vercel — `vercel.json` routes all requests directly through `server.js`.
3. *Note on Serverless SQLite*: Vercel uses an ephemeral `/tmp` filesystem, so SQLite resets on cold starts. For persistent cloud production data, swap the storage layer for Turso/libSQL or Postgres.

> **Security Note**: Passwords are hashed using **SHA-1** to match the explicit project requirement. Before handling real customer accounts in production, upgrade `server/auth.js` to **Argon2id** or **bcrypt**.
