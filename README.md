# Bangladesh Organic Store

Full-stack serverless e-commerce storefront, enterprise admin panel, and edge API running on **Cloudflare Workers**, **Cloudflare KV**, and **Durable Objects (`StoreCoordinatorDO`)**.

## Live URLs
- **Storefront:** https://bangladesh-organic-store.livebd.workers.dev/
- **Admin Panel:** https://bangladesh-organic-store.livebd.workers.dev/admin

## Repository Architecture
```text
Bangladesh-Organic-Store/
├── .github/workflows/ci.yml      # Automated CI test pipeline
├── apps/
│   ├── web/                      # Storefront & Admin UI (HTML5, CSS3, Vanilla JS, self-hosted fonts)
│   └── api/                      # Cloudflare Worker (worker.js) & modular Node/Express services
├── database/                     # Prisma schema & store_data.json seed/state
├── docs/                         # Client Manual PDF & handover checklists
├── tests/                        # Root test runner (node tests/run_tests.js)
├── scripts/                      # Operational & admin utility scripts
├── .env.example                  # Environment variables template (no secrets)
├── .gitignore                    # Secret, build, and local state exclusions
└── wrangler.jsonc                # Cloudflare Workers deployment config
```

## Quick Start & Verification
```bash
# Run full test suite
node tests/run_tests.js

# Local Cloudflare Workers dev server
npx wrangler dev --port 8787

# Deploy to Cloudflare Workers
npx wrangler deploy
```
