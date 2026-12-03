# Crumb & Hearth — Production Deployment, Backup & Security Runbook

## 1. Environment Isolation Rules
- **Local Development:** `.env.local` points to local PostgreSQL (`crumb_and_hearth_dev`), `STORAGE_PROVIDER="local"`, `EMAIL_PROVIDER="console"`, and Razorpay **Test Mode** (`rzp_test_*`).
- **Production:** Configure environment variables from `.env.production.example` directly in your hosting provider (never commit `.env.production`).
  - `NODE_ENV="production"`
  - Separate managed PostgreSQL (`DATABASE_URL` with `sslmode=require`)
  - `STORAGE_PROVIDER="cloudinary"` + `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`
  - Razorpay **Live Mode** (`rzp_live_*`) + `RAZORPAY_WEBHOOK_SECRET`
  - `EMAIL_PROVIDER="resend"` + `RESEND_API_KEY`

## 2. Production Database Migration Procedure
1. **Never** run `prisma/seed.ts` or `prisma migrate dev` against production.
2. Take a manual pre-deploy snapshot of the production PostgreSQL database.
3. Run:
   ```bash
   npx prisma migrate deploy
   ```
4. Verify schema state with `npx prisma migrate status`.

## 3. Database Backup & Recovery Strategy
- **Automated Daily Snapshots:** Enable daily automated PostgreSQL snapshots with at least **14–30 day retention** (RDS / Neon / Supabase).
- **Point-in-Time Recovery (PITR):** Enable WAL archiving / PITR for 5-minute RPO recovery.
- **Restore Drill:** Monthly restore test into a staging database using `pg_restore` or managed PITR clone, verifying order/payment row counts before signing off.

## 4. Pre-Launch Smoke Test Checklist
1. `GET /api/v1/public/locations` and `GET /api/v1/public/products` return `200`.
2. `/admin/login`, `/staff/login`, `/account/login` authenticate and enforce RBAC (`401`/`403` on unauthorized routes).
3. Admin uploads a product image via `STORAGE_PROVIDER=cloudinary` and confirms `res.cloudinary.com` delivery.
4. Place a live ₹1 test order via Razorpay Checkout, verify signature capture, and confirm `WebhookEvent` idempotency.
5. Verify security headers (`X-Frame-Options: DENY`, `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`).
