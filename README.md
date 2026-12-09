# Bangladesh Organic Store

Full-stack e-commerce storefront and enterprise admin dashboard running on **Cloudflare Workers**, **Workers KV (`STORE_KV`)**, and **Workers Static Assets**.

## Project Structure

```
.
├── worker.js           # Cloudflare Worker API & router
├── wrangler.jsonc      # Wrangler configuration & KV/Assets bindings
├── Frontend/           # Storefront, Admin Panel, Customer Dashboard & assets
├── Backend/            # Backend reference modules
├── Admin/              # Admin reference modules
└── Database/           # Database schema/seed references
```

## Deployment

```bash
npx wrangler deploy
```
