# Phase 2: Backend API & Security (`worker.js`)
Status: COMPLETED

- Implemented orders, coupons (`NEW100`, `EID15`, `FREESHIP`), tracking, product stock, customer auth, and admin endpoints.
- Added HMAC-SHA256 signed `HttpOnly` admin session cookies, brute-force rate limiting (`HTTP 429`), PII masking, and `STORE_KV` persistence.
