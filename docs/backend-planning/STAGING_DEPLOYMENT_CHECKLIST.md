# Crumb & Hearth — Staging & Production Deployment Checklist

## 1. Environment Variables Checklist
Configure in your hosting platform (never commit real secrets):
- `NODE_ENV="production"`
- `NEXT_PUBLIC_APP_URL="https://staging.crumbandhearth.in"` (or production domain)
- `DATABASE_URL="postgresql://USER:PASSWORD@HOST:5432/DB?sslmode=require"`
- `AUTH_SECRET="<64-char random hex>"` (`openssl rand -hex 32`)
- `SESSION_TTL_DAYS="7"`
- `UNPAID_EXPIRY_MINUTES="15"`
- `STORAGE_PROVIDER="cloudinary"`
- `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`
- `RAZORPAY_KEY_ID` (`rzp_test_*` for staging; `rzp_live_*` for production)
- `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`, `NEXT_PUBLIC_RAZORPAY_KEY_ID`
- `EMAIL_PROVIDER="resend"`, `RESEND_API_KEY`, `EMAIL_FROM`

## 2. Managed PostgreSQL Configuration
- Provision a **separate** PostgreSQL 16/17 instance (RDS / Neon / Supabase) with `sslmode=require`.
- Enable automated daily snapshots (14–30 day retention) and Point-in-Time Recovery (PITR).
- **Never** run `prisma/seed.ts` or `prisma migrate dev` against staging/production.

## 3. Razorpay Configuration (Staging = Test Mode)
- Configure `rzp_test_*` keys in staging first.
- Register webhook URL `https://<domain>/api/webhooks/razorpay` in Razorpay Dashboard for events: `payment.captured`, `payment.failed`, `refund.processed`.
- Only switch to `rzp_live_*` keys after staging sign-off.

## 4. Cloudinary Configuration
- Set `STORAGE_PROVIDER="cloudinary"` and add cloud name, API key, and API secret.
- Confirm `res.cloudinary.com` is in `next.config.ts` `images.remotePatterns` (already configured).

## 5. Resend Email Configuration
- Verify sending domain (`crumbandhearth.in`) SPF/DKIM records in Resend.
- Set `EMAIL_PROVIDER="resend"`, `RESEND_API_KEY`, and `EMAIL_FROM`.

## 6. Domain & HTTPS Requirements
- Enforce HTTPS / TLS 1.2+ at load balancer/CDN.
- Confirm `Strict-Transport-Security`, `X-Frame-Options: DENY`, and `X-Content-Type-Options: nosniff` headers (configured in `next.config.ts`).

## 7. Database Migration, Cron & Backup Commands
```bash
# Pre-deploy backup (example pg_dump)
pg_dump "$DATABASE_URL" --format=custom --file=backup_pre_deploy.dump

# Apply schema migrations
npx prisma migrate deploy
npx prisma migrate status

# Restore drill
pg_restore --clean --if-exists --dbname="$STAGING_DATABASE_URL" backup_pre_deploy.dump

# Scheduled unpaid order cleanup (every 15 minutes: */15 * * * *)
curl -s -X POST "https://staging.crumbandhearth.in/api/cron/expire-unpaid" \
  -H "Authorization: Bearer $CRON_SECRET"
```

## 8. Post-Deployment Smoke Tests
1. `GET /` and `GET /menu` load with `200` and security headers.
2. `GET /api/v1/public/locations` and `GET /api/v1/public/products` return active catalog.
3. Unauthenticated `/admin` redirects to `/admin/login`; `/api/v1/admin/orders` returns `401`.
4. Admin image upload succeeds via Cloudinary and renders from `res.cloudinary.com`.
5. Test-mode ₹1 Razorpay checkout completes, verifies HMAC signature, and fires webhook idempotently.
6. Confirm transactional email delivery in Resend logs.
