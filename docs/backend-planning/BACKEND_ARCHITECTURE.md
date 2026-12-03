# Crumb & Hearth — Backend Architecture (Local-First Strategy)

This document defines a simple, maintainable, **local-first** production-ready backend architecture built directly inside the existing **Next.js 16.4.6 App Router** codebase, backed by **PostgreSQL**, **Prisma ORM**, a **pluggable Storage Abstraction** (Local Filesystem → Cloudinary), and **Razorpay (INR)**.

> **Design Principle:** Develop and verify the entire backend locally using local PostgreSQL, local auth/RBAC, and local filesystem uploads—requiring **zero** production third-party accounts in Phase 1. Switch providers cleanly via environment variables for Phase 2 testing and production deployment.

---

## 1. Local-First vs. Production Architecture

```mermaid
flowchart TB
    subgraph Clients["Frontend Panels (Next.js 16 App Router)"]
        Pub["Public Storefront (/, /menu, /order)"]
        Cust["Customer Account (/account/*)"]
        Staff["Staff & Kitchen (/staff/*)"]
        Admin["Admin Panel (/admin/*, /admin/login)"]
    end

    subgraph NextServer["Next.js Server Layer"]
        MW["Auth & RBAC Middleware (src/middleware.ts)"]
        SC["Server Components (SSR Data Fetching)"]
        API["REST Route Handlers (/api/v1/*)"]
        WH["Razorpay Webhook Handler (/api/webhooks/razorpay)"]
    end

    subgraph Services["Domain Services & Abstractions (src/server/)"]
        OrderSvc["Order, PIN-Zone Routing & Lifecycle Service"]
        InvSvc["Location Inventory & StockMovement Service"]
        PaySvc["Payment Service (Phase 1 Local -> Phase 2 Razorpay Test -> Prod Live)"]
        StorageSvc["StorageProvider Abstraction (Local FS <-> Cloudinary)"]
        PromoSvc["Promotion & Flexible Tax/Pricing Engine"]
        AuthSvc["Session & RBAC Service"]
    end

    subgraph LocalEnv["Local Development (Phase 1 & 2)"]
        LocalPG[("Local PostgreSQL")]
        LocalFS["Local Filesystem (public/uploads/)"]
        RZPTest["Razorpay Test Mode (Phase 2)"]
    end

    subgraph ProdEnv["Production Deployment"]
        ProdPG[("Production PostgreSQL")]
        Cloud["Cloudinary CDN & Transformations"]
        RZPLive["Razorpay Live Mode (INR)"]
        Email["Transactional Email (Resend / Postmark)"]
    end

    Pub & Cust & Staff & Admin --> MW
    MW --> SC & API
    API --> OrderSvc & InvSvc & PaySvc & StorageSvc & PromoSvc & AuthSvc
    WH --> PaySvc --> OrderSvc
    OrderSvc & InvSvc & PromoSvc & AuthSvc --> LocalPG & ProdPG
    StorageSvc -->|STORAGE_PROVIDER=local| LocalFS
    StorageSvc -->|STORAGE_PROVIDER=cloudinary| Cloud
    PaySvc -->|Phase 2 Test| RZPTest
    PaySvc -->|Prod Live| RZPLive
    OrderSvc & AuthSvc --> Email
```

---

## 2. Core Architectural Layers & Environment Abstractions

### 2.1 Database Strategy (Local PostgreSQL → Production PostgreSQL)
- **Phase 1 & Local Dev:** Connects via `DATABASE_URL` to a **local PostgreSQL** instance. Schema changes use `npx prisma migrate dev` and sample data uses `prisma/seed.ts`.
- **Production:** Connects to an isolated **production PostgreSQL** database. Deployments run `npx prisma migrate deploy` only—**never** run development seed scripts or point local machines at production `DATABASE_URL`.

### 2.2 Storage Provider Abstraction (`src/server/storage/`)
Avoid coupling `ProductsManager.tsx` and `ContentManager.tsx` directly to any single vendor:
- Define a `StorageProvider` interface (`upload()`, `delete()`, `getUrl()`) selected by `STORAGE_PROVIDER=local | cloudinary`.
- **Local Development (`local`):** Saves uploaded files to local disk (e.g., `public/uploads/products/...`) and serves them via `/uploads/...`. Zero Cloudinary credentials needed locally.
- **Production (`cloudinary`):** Uses signed Cloudinary uploads with automatic format/quality optimization and CDN URLs (`res.cloudinary.com` whitelisted in `next.config.ts`).
- **Database Metadata:** Store canonical URL plus asset metadata (`storageProvider`, `storageKey` / `publicId`, `mimeType`, `bytes`) in PostgreSQL so assets can be deleted or migrated cleanly.

### 2.3 Payment Strategy (Phased Rollout)
- **Phase 1 (Local Core):** Implement `Order`, `Payment`, and `Refund` models + server-side amount calculation (`totalMinor` in paise) without requiring live Razorpay credentials. Local dev checkout can use a `NODE_ENV !== "production"` dev-order confirmation mode strictly guarded against production use.
- **Phase 2 (Razorpay Test Mode):** Integrate `razorpay` SDK locally using Razorpay Test Mode keys (`rzp_test_*`), HMAC-SHA256 `/verify`, and `/api/webhooks/razorpay`.
- **Production (Razorpay Live Mode):** Switch to `rzp_live_*` credentials and live webhook secret in production environment variables only. **Never simulate verified payment success in production.**

### 2.4 Authentication, Dedicated `/admin/login` & RBAC
- Signed HTTP-only cookies backed by PostgreSQL `Session` table (`AUTH_SECRET`).
- Entry points: `/account/login` (`CUSTOMER`), `/staff/login` (`KITCHEN_MANAGER`, `HEAD_BAKER`, `PICKUP_COORDINATOR`, `DELIVERY_DISPATCHER`), and dedicated `/admin/login` (`ADMIN`).
- Reconcile frontend `StaffRole` workflows with backend `UserRole` + `StaffProfile.locationId`; remove client-side `switchStaffRole` in production.

### 2.5 Multi-Location, PIN-Code Routing & Flexible Tax
- **Pickup:** Customer selects `BakeryLocation`.
- **Delivery:** Server auto-assigns `BakeryLocation` by matching customer PIN code against `DeliveryZone.postalCodes`. Admin can override `Order.locationId` with immutable audit history.
- **Flexible Tax:** Stored in `StoreSetting` (`key: "tax"`), never hardcoded, pending CA confirmation.
- **Cancellation:** Customer self-cancellation allowed only while `Order.status === NEW`.

---

## 3. Proposed Backend Folder Structure

```text
src/
├── app/
│   ├── admin/login/page.tsx   # Dedicated Admin login route (Phase 1)
│   └── api/
│       ├── v1/
│       │   ├── auth/          # login, register, logout, forgot/reset password, me
│       │   ├── public/        # menu, categories, locations, cms, contact, newsletter
│       │   ├── cart/          # server-validated quote (PIN zone, promo, flexible tax)
│       │   ├── orders/        # guest & customer checkout, tracking
│       │   ├── uploads/       # local filesystem upload / signed Cloudinary upload
│       │   ├── payments/      # razorpay INR order creation & signature verification
│       │   ├── account/       # profile, addresses, preferences, orders, cancel, reorder
│       │   ├── staff/         # location-scoped queue, status transitions, handover, history
│       │   └── admin/         # orders (+ branch override), products, categories, inventory, locations, zones/slots, promos, cms, reports, settings
│       └── webhooks/
│           └── razorpay/      # raw-body HMAC verified webhook receiver
├── middleware.ts              # route protection for /account/*, /staff/*, /admin/*
└── server/
    ├── db/prisma.ts           # singleton PrismaClient
    ├── auth/                  # session.ts, rbac.ts
    ├── storage/               # storage.interface.ts, local.storage.ts, cloudinary.storage.ts
    ├── services/              # order, inventory, pricing, payment, report services
    └── validators/            # Zod schemas per module
```
