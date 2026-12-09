# Client Handover Checklist

1. **GitHub Repository:** Push `main` branch to a **Private** GitHub repository (`.env` and `.wrangler/` are excluded by `.gitignore`).
2. **Cloudflare Secrets:** Set `ADMIN_RECOVERY_KEY` and `SESSION_SECRET` in Cloudflare Dashboard → *Settings → Variables and Secrets*.
3. **Custom Domain & SSL:** Connect the client's custom domain under Cloudflare *Workers & Pages → Triggers → Custom Domains*.
4. **Admin Credentials:** Share the admin login URL (`/admin`), email, password, and recovery phone/key securely outside GitHub.
5. **Rollback Tag:** Release `v1.0.0` is tagged in Git (`git checkout v1.0.0 && npx wrangler deploy` to roll back anytime).
