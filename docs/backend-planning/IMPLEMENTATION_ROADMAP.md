# Crumb & Hearth — Consolidated Two-Phase Implementation Roadmap (Local-First)

**Constraint:** Complete the entire production-ready backend in **ONLY TWO major phases**, developing and verifying everything **locally first** before configuring production third-party services at deployment.

---

## Phase Overview & Critical Path

```mermaid
flowchart LR
    subgraph P1["PHASE 1: Local-First Core Backend & Four-Panel Integration"]
        M1A["1A. Local PostgreSQL, Prisma & Seed"]
        M1B["1B. Auth, Sessions, /admin/login & RBAC"]
        M1C["1C. Catalog, Multi-Location, Local Storage & Inventory"]
        M1D["1D. Guest & Customer Checkout, Orders & Staff Ops"]
        M1E["1E. Connect All 4 Panels to Local PostgreSQL"]
        M1A --> M1B
        M1A --> M1C
        M1B & M1C --> M1D --> M1E
    end

    subgraph P2["PHASE 2: Razorpay Test/Live, Cloudinary, Business Features & Prod Launch"]
        M2A["2A. Razorpay INR (Test Mode Local -> Live Prod) & Refunds"]
        M2B["2B. Cloudinary Prod Storage, PIN Zones, Slots, Promos & Tax"]
        M2C["2C. CMS, Reports, Emails & Audit Logs"]
        M2D["2D. E2E Testing, Prod DB, Backups & Deployment"]
        M2A & M2B & M2C --> M2D
    end

    P1 --> P2
```

**Critical Path:** `Local PostgreSQL + Prisma` → `Auth + RBAC` → `Multi-Location Catalog + Local Storage + Inventory` → `Order Creation & Lifecycle` → `4-Panel Local Integration (Phase 1 Gate)` → `Razorpay Test Mode + Cloudinary + PIN Zones + Tax` → `E2E Testing & Production Deployment (Phase 2 Gate)`.

---

## PHASE 1 — Local-First Core Backend, PostgreSQL & Four-Panel Integration

**Goal:** Run all four panels (Public Website, Customer Account, Staff/Kitchen, Admin) end-to-end against **local PostgreSQL** with real authentication, RBAC, local filesystem image uploads, and transactional order/inventory management—requiring **zero** production third-party accounts.

### Internal Milestones & Parallelizable Workstreams

#### Milestone 1A: Local PostgreSQL, Prisma & Seed Foundation *(Sequential Gate)*
- [ ] Install `prisma`, `@prisma/client`, `zod`, `bcryptjs` (or `argon2`), `jose`.
- [ ] Configure `.env.local` from `.env.local.example` pointing to **local PostgreSQL** (`DATABASE_URL`).
- [ ] Author `prisma/schema.prisma` using integer **paise** (`INR`) for money and asset metadata fields (`storageProvider`, `storageKey`, `url`).
- [ ] Run `npx prisma migrate dev` and build `prisma/seed.ts` (locations, categories, products, per-location stock, sample customer, staff roles, admin user).

#### Milestone 1B: Local Authentication, Sessions & RBAC *(Parallelizable with 1C after 1A)*
- [ ] Implement password hashing, HTTP-only signed cookies, and DB `Session` table (`src/server/auth/session.ts`).
- [ ] Implement `/api/v1/auth/*` (`register`, `login`, `logout`, `me`, `forgot-password`, `reset-password` with local console/dev reset link preview).
- [ ] Create dedicated **`/admin/login`** route (`src/app/admin/login/page.tsx`).
- [ ] Implement `src/middleware.ts` and handler-level RBAC guards (`CUSTOMER`, `ADMIN`, `KITCHEN_MANAGER`, `HEAD_BAKER`, `PICKUP_COORDINATOR`, `DELIVERY_DISPATCHER`).
- [ ] Remove client-side role switching (`switchStaffRole`) in production; reconcile `StaffRole` with `UserRole` + `StaffProfile.locationId`.

#### Milestone 1C: Multi-Location Catalog, Local Storage Abstraction & Inventory *(Parallelizable with 1B after 1A)*
- [ ] Implement `StorageProvider` interface (`src/server/storage/`) with `LocalStorageProvider` (`STORAGE_PROVIDER=local` saving to `public/uploads/`), storing asset metadata in PostgreSQL.
- [ ] Implement `/api/v1/public/*` (`locations`, `categories`, `products`) and `/api/v1/admin/*` (`products`, `categories`, `locations`, `uploads`).
- [ ] Replace ephemeral `URL.createObjectURL` in `ProductsManager.tsx` with real upload to `/api/v1/admin/uploads`.
- [ ] Implement per-location inventory & atomic `StockMovement` audit logs (`/api/v1/admin/inventory`, `/api/v1/admin/inventory/adjust`).
- [ ] Implement `/api/v1/account/profile`, `/api/v1/account/addresses`, `/api/v1/account/preferences`, and `/api/v1/admin/customers`.

#### Milestone 1D: Guest & Registered Checkout, Orders & Staff Operations *(Depends on 1B + 1C)*
- [ ] Implement `POST /api/v1/cart/quote` and `POST /api/v1/orders` supporting **both guest checkout and registered customer checkout** without requiring live Razorpay credentials yet (dev-only `NODE_ENV !== "production"` checkout confirmation guard).
- [ ] Implement atomic `prisma.$transaction` stock deduction (`stockQuantity >= qty`) + `StockMovement` (`ORDER_DEDUCTION`).
- [ ] Implement pickup location selection and baseline delivery branch routing + Admin branch override with audit history.
- [ ] Implement server-enforced order state machine (`NEW → ACCEPTED → PREPARING → READY → OUT_FOR_DELIVERY / COMPLETED`, `CANCELLED`) in `/api/v1/staff/orders/[id]/status` and `/api/v1/admin/orders/[id]`.
- [ ] Implement Customer self-cancellation **only when `Order.status === NEW`** (restoring stock) and `reorder`.

#### Milestone 1E: Connect All Four Panels to Local Backend *(Depends on 1D)*
- [ ] Update `src/lib/format.ts` to format prices in **INR (`₹`)**.
- [ ] Connect Public Storefront (`/`, `/menu`, `/order`) & `CartContext.tsx` to live local APIs.
- [ ] Connect Customer Account (`/account/*`), Staff/Kitchen (`/staff/*` with `10–15s` polling), and Admin (`/admin/*`) to real PostgreSQL APIs.
- [ ] Remove `crumb-and-hearth-panels-v1` `localStorage` as source of truth for orders, auth, and inventory.

### Phase 1 Acceptance Criteria
- All 4 panels work end-to-end against **local PostgreSQL** with zero third-party cloud accounts required.
- Auth, RBAC, branch scoping, guest + registered checkout, atomic stock deduction, `NEW`-only cancellation, and local image uploads all pass manual & integration checks.
- `npx tsc --noEmit`, `npx eslint src`, and `npm run build` pass.

---

## PHASE 2 — Razorpay Test/Live, Cloudinary Production, Business Features & Deployment

**Goal:** Integrate Razorpay Test Mode locally, add Cloudinary production storage, complete remaining business modules (PIN zones, slots, promos, flexible tax, CMS, reports, emails), harden security, and deploy to a separate production PostgreSQL environment with Razorpay Live Mode.

### Internal Milestones & Parallelizable Workstreams

#### Milestone 2A: Razorpay INR Integration (Test Mode Local → Live Mode Prod) *(Critical Path)*
- [ ] Install `razorpay` SDK; configure `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET` in `.env.local` using **Razorpay Test Mode** (`rzp_test_*`).
- [ ] Implement `POST /api/v1/payments/razorpay/order` (server `totalMinor` in paise, `INR`), `POST /api/v1/payments/razorpay/verify` (`crypto.timingSafeEqual` HMAC-SHA256), and idempotent `POST /api/webhooks/razorpay` (`WebhookEvent`).
- [ ] Remove any Phase 1 dev-checkout shortcut in production (`NODE_ENV === "production"` strictly requires verified Razorpay payment).
- [ ] Implement 15-minute abandoned `PENDING` order cleanup + stock restoration, and server-side Razorpay refunds (`Refund` table).

#### Milestone 2B: Cloudinary Storage, PIN Zones, Slots, Promos & Flexible Tax *(Parallelizable with 2A)*
- [ ] Implement `CloudinaryStorageProvider` (`STORAGE_PROVIDER=cloudinary`) with signed uploads, CDN URLs, and `next.config.ts` `remotePatterns`.
- [ ] Implement `/api/v1/admin/locations/[id]/delivery` for PIN-code `DeliveryZone` auto-routing and `FulfillmentSlot` capacity limits.
- [ ] Implement `/api/v1/admin/promotions` and DB-driven flexible tax config (`StoreSetting` `key: "tax"` — zero hardcoded GST rates).

#### Milestone 2C: CMS, Reports, Notifications & Audit Logs *(Parallelizable with 2A/2B)*
- [ ] Connect `/admin/content` & public pages to `CmsBanner`, `CmsPageBlock`, `Testimonial`, `FaqItem`, `ContactInquiry`, and `NewsletterSubscriber`.
- [ ] Connect `/admin` KPIs & `/admin/reports` (revenue by branch, category, fulfillment split, CSV export) to PostgreSQL aggregations.
- [ ] Integrate transactional emails (order confirmation, status updates, password reset, refunds) and complete `AuditLog` coverage.

#### Milestone 2D: Testing, Production Database Setup & Launch *(Depends on 2A + 2B + 2C)*
- [ ] Security hardening: rate limiting, strict Zod validation, `CSP`/`HSTS`/`X-Frame-Options` headers.
- [ ] Automated E2E & integration test suite (checkout, Razorpay Test Mode webhooks, PIN routing, RBAC, stock concurrency).
- [ ] Provision **separate production PostgreSQL** database; configure `.env.production` with `rzp_live_*` Razorpay Live Mode keys, `STORAGE_PROVIDER=cloudinary`, and production secrets.
- [ ] Run `npx prisma migrate deploy` (never run dev seed scripts on production); configure daily DB backups + PITR restore drill.
- [ ] Deploy, run production smoke tests across all 4 panels, and sign off.

### Phase 2 Acceptance Criteria
- Razorpay Test Mode passes locally (verify + webhook idempotency + refunds); Razorpay Live Mode keys are isolated to production env only.
- `STORAGE_PROVIDER=local` works locally without Cloudinary credentials; `STORAGE_PROVIDER=cloudinary` works in production.
- Production DB is strictly isolated from local dev, backups are verified, automated tests pass, and all 4 panels operate live.
