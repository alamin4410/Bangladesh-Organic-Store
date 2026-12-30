<div align="center">

# 🌿 Bangladesh Organic Store

**Full-Stack Serverless E-Commerce Storefront, Enterprise Admin Control Center & Edge API**

[![CI](https://github.com/alamin4410/Bangladesh-Organic-Store/actions/workflows/ci.yml/badge.svg)](https://github.com/alamin4410/Bangladesh-Organic-Store/actions/workflows/ci.yml)
[![Cloudflare Workers](https://img.shields.io/badge/Cloudflare-Workers%20%2B%20KV%20%2B%20DO-F38020?style=flat-square&logo=cloudflare&logoColor=white)](https://bangladesh-organic-store.livebd.workers.dev/)
[![Node.js](https://img.shields.io/badge/Node.js-20%2B-339933?style=flat-square&logo=node.js&logoColor=white)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express-5.3-000000?style=flat-square&logo=express&logoColor=white)](https://expressjs.com/)
[![Tests](https://img.shields.io/badge/Tests-10%2F10%20Passing-10B981?style=flat-square)](#testing--verification)

[Live Storefront](https://bangladesh-organic-store.livebd.workers.dev/) •
[Live Admin Panel](https://bangladesh-organic-store.livebd.workers.dev/admin) •
[Client Manual (BN PDF)](docs/Bangladesh_Organic_Store_Client_Manual_BN.pdf) •
[Presentation & Architecture (BN PDF)](docs/Bangladesh_Organic_Store_Presentation_Architecture_BN.pdf)

</div>

---

## 🌐 Live Deployment

| Service | URL | Notes |
| :--- | :--- | :--- |
| **Customer Storefront** | https://bangladesh-organic-store.livebd.workers.dev/ | Static Edge Assets (`apps/web/`) with self-hosted Bengali & English fonts |
| **Admin Control Center** | https://bangladesh-organic-store.livebd.workers.dev/admin | Token-protected Admin Dashboard, Live CMS, Orders, Invoices & Courier Control |
| **Health Check API** | https://bangladesh-organic-store.livebd.workers.dev/health | Edge Worker readiness & runtime status (`200 OK`) |

---

## 📸 Screenshots

| Customer Storefront (`/`) | Product Details (`/product_details_preview.html`) |
| :---: | :---: |
| ![Storefront Home](docs/screenshots/01-storefront-home.png) | ![Product Detail](docs/screenshots/02-product-detail.png) |

| Admin Dashboard (`/admin`) | Live Storefront CMS (`/admin`) |
| :---: | :---: |
| ![Admin Dashboard](docs/screenshots/03-admin-dashboard.png) | ![Live CMS](docs/screenshots/04-admin-invoice-cms.png) |

---

## 📐 System Architecture

```mermaid
flowchart LR
    User["Customer / Admin Browser"] --> Worker["Cloudflare Worker (apps/api/worker.js)"]
    Worker -->|Static Assets| Web["Storefront & Admin UI (apps/web/)"]
    Worker -->|/api/* & Auth| KV["Cloudflare KV (STORE_KV)"]
    Worker -->|Atomic Stock & Order Lock| DO["Durable Object (StoreCoordinatorDO / SQLite)"]
    Worker -->|Courier & Payment| Ext["Steadfast / Pathao / WhatsApp / SSLCommerz"]
```

- **Edge-First Delivery (`apps/api/worker.js` + `apps/web/`):** Serves HTML, CSS, JS, and self-hosted `Bornomala` / `UbuntuSans` fonts directly from Cloudflare Edge with sub-second hard refreshes.
- **Atomic Concurrency (`StoreCoordinatorDO`):** SQLite-backed Durable Object prevents overselling or duplicate order collisions under concurrent traffic.
- **Modular Business Services (`apps/api/`):** Decoupled services for checkout pricing, dynamic shipping, coupons, stock reservation, PDF/print invoices, order tracking, and automated backups.

---

## ✨ Key Features

### 🛒 Customer Storefront
- **Fast Product Discovery:** Category navigation, live search, 5-slide dynamic hero carousel, and dedicated product detail pages.
- **Smart Cart & Checkout:** Persistent cart, Inside/Outside Dhaka delivery rules, free-shipping thresholds, coupon codes (`Fixed`, `Percent`, `Free Ship`), and 3% advance payment discount calculation.
- **Flexible Payment Flows:** Cash on Delivery (COD), bKash/Nagad/Rocket via automated WhatsApp Transaction ID (TrxID) confirmation, and built-in **SSLCommerz** gateway readiness.
- **Live Order Tracking:** Real-time order status & courier tracking lookup.

### 🛡️ Enterprise Admin Control Center (`/admin`)
- **Security & Brute-Force Protection:** Email/password authentication with 5-attempt / 15-minute lockout, password recovery flow, and self-service password change.
- **Orders & Branded Invoices:** Status management (`Pending` → `Confirmed` → `Shipped` → `Delivered`), inline invoice editing, and 1-click **Print / 4K PDF** export.
- **Products & Custom Categories:** Add/edit products, restock inventory, low-stock alerts, and create custom categories inline (`+ Custom Category`).
- **Customer Profiles:** Order history, accurate district/city mapping, `VIP / Regular / New / Risky` tags, notes, and 1-click Call/WhatsApp actions.
- **Steadfast & Pathao Courier Dispatch:** One-click consignment booking with auto-generated tracking codes and live API key integration in Store Settings.
- **100% Live Storefront CMS:** Update store name (EN/BN), promo banner, helpline, address, and all 5 hero slides live without touching code.
- **Coupons & JSON Backup:** Create/delete coupons and export/restore full store snapshots (`Backup JSON` / `Restore JSON`).

---

## 🛠️ Tech Stack

| Layer | Technology | Purpose |
| :--- | :--- | :--- |
| **Frontend** | HTML5, CSS3, Vanilla JS (`apps/web/`) | Zero-bloat UI with self-hosted `Bornomala` & `UbuntuSans` fonts |
| **Edge Runtime** | Cloudflare Workers (`apps/api/worker.js`) | Serverless API router, auth, and static asset serving |
| **State & Locking** | Cloudflare KV (`STORE_KV`) + Durable Objects (`StoreCoordinatorDO`) | Fast config/catalog reads + atomic SQLite-backed order/stock state |
| **Backend Modules** | Node.js 20+, Express 5.3, `bcryptjs`, `jsonwebtoken`, `helmet`, `cors` | Modular domain services, security middleware, and test suites |
| **CI/CD** | GitHub Actions (`.github/workflows/ci.yml`) | Automated test execution on every push and pull request |

---

## 📁 Repository Structure

```text
Bangladesh-Organic-Store/
├── .github/
│   └── workflows/
│       └── ci.yml                                           # Automated CI test pipeline
├── apps/
│   ├── web/                                                 # Storefront, Admin UI, self-hosted fonts & media
│   └── api/                                                 # Cloudflare Worker (worker.js) & modular Express services
├── database/                                                # Prisma schema & store_data.json seed/state
├── docs/
│   ├── screenshots/                                         # Storefront & Admin UI screenshots
│   ├── Bangladesh_Organic_Store_Client_Manual_BN.pdf        # Illustrated Bengali Client Manual (11 pages)
│   ├── Bangladesh_Organic_Store_Presentation_Architecture_BN.pdf # Presentation & Architecture Cheat Sheet
│   └── CLIENT_HANDOVER_CHECKLIST.md
├── tests/
│   └── run_tests.js                                         # Root test runner (unit + Worker bridge)
├── scripts/
│   └── README.md                                            # Admin credential & backup utility commands
├── .env.example                                             # Environment variables template (no secrets)
├── .gitignore                                               # Secret, build, and local state exclusions
└── wrangler.jsonc                                           # Cloudflare Workers deployment config
```

---

## 🚀 Quick Start & Environment Variables

### Local Development
```bash
# 1. Install API dependencies
cd apps/api && npm install && cd ../..

# 2. Run local Cloudflare Workers dev server
npx wrangler dev --port 8787
```

### Environment Variables (`.env.example`)
| Variable | Purpose |
| :--- | :--- |
| `JWT_SECRET` | Signing secret for local backend JWT tokens |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD_HASH` | Admin login credentials (hashed) |
| `STEADFAST_API_KEY` / `STEADFAST_SECRET_KEY` | Live Steadfast courier consignment API credentials |
| `PATHAO_CLIENT_ID` / `PATHAO_CLIENT_SECRET` | Live Pathao courier API credentials |
| `SSLCOMMERZ_STORE_ID` / `SSLCOMMERZ_STORE_PASSWD` | Official SSLCommerz payment gateway credentials |

---

## 🧪 Testing & Verification

```bash
# Run full backend unit & Cloudflare Worker bridge test suite (10/10)
node tests/run_tests.js
```

### Deploy to Cloudflare Workers
```bash
npx wrangler deploy
```

---

## 📚 Handover Documentation

- **Client Operations Manual (Bengali PDF):** [Bangladesh_Organic_Store_Client_Manual_BN.pdf](docs/Bangladesh_Organic_Store_Client_Manual_BN.pdf)
- **Presentation & Architecture Guide (Bengali PDF):** [Bangladesh_Organic_Store_Presentation_Architecture_BN.pdf](docs/Bangladesh_Organic_Store_Presentation_Architecture_BN.pdf)
