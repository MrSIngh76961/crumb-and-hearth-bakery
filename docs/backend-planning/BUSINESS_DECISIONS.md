# Crumb & Hearth — Business Decisions Log

**Last Updated:** 2026-11-27  
**Status:** Approved Baseline (Local-First Two-Phase Strategy)

---

## 1. Approved Business & Infrastructure Decisions

| Area | Approved Decision | Architectural / Implementation Impact |
| :--- | :--- | :--- |
| **Development Strategy** | **Local-First Backend Development** | Complete Phase 1 and local Phase 2 testing run against local Next.js 16 + local PostgreSQL + local filesystem storage. Production third-party accounts are not required to start Phase 1. |
| **Database Strategy** | **Local PostgreSQL (Dev) / Separate PostgreSQL (Prod)** | Use `prisma migrate dev` and `prisma/seed.ts` locally only. Production uses a separate PostgreSQL DB with `prisma migrate deploy`; never point local dev at prod or run dev seeds in prod. |
| **Image Storage Strategy** | **Storage Abstraction: Local FS (Dev) → Cloudinary (Prod)** | `StorageProvider` interface selected via `STORAGE_PROVIDER`. Local dev saves to local disk (`public/uploads/`); production uses **Cloudinary** for storage, transformations, and CDN. Asset metadata (`provider`, `publicId`/key, `url`) is stored in PostgreSQL. |
| **Currency & Money Precision** | **INR (`₹`)**; store all monetary amounts as **integer minor units (paise)** (`100` paise = `₹1`). | Update `src/lib/format.ts` to `INR` (`₹`); all DB money columns use `Int` (`*Minor` / paise). |
| **Payment Strategy** | **Phase 1 Architecture → Phase 2 Razorpay Test Mode → Prod Razorpay Live Mode** | Phase 1 implements order/payment tables & server pricing without live Razorpay keys. Phase 2 integrates Razorpay Test Mode (`rzp_test_*`) locally. Production switches to `rzp_live_*` via env vars; **never simulate verified payment success in production**. |
| **Checkout Modes** | **Both Guest Checkout & Registered Customer Checkout supported** | `Order.customerId` nullable; guest orders receive a signed tracking token. |
| **Branch Assignment** | **Customer selects Pickup branch; Delivery auto-assigned via PIN-code zones** | Server resolves `Order.locationId` from `DeliveryZone.postalCodes`. Admin can override `locationId` with immutable audit history. |
| **Tax / GST Configuration** | **Flexible DB-driven tax config; DO NOT hardcode GST rates** | Stored in `StoreSetting` (`key: "tax"`), awaiting CA confirmation. |
| **Order Cancellation Policy** | **Customer self-cancellation allowed ONLY while `Order.status === NEW`** | Restores stock (`ORDER_RESTORE`) and triggers server-side Razorpay refund if paid. Later statuses require Admin review. |
| **Admin Auth Entry Point** | **Dedicated `/admin/login` route** | Separate from `/staff/login` and `/account/login`. |
| **Staff Workflows & Roles** | **Preserve existing staff workflows; reconcile frontend & backend roles** | Map `StaffRole` 1:1 to backend `UserRole` scoped by `StaffProfile.locationId`; remove client-side role switching in production. |

---

## 2. Unresolved Business Decisions (To Confirm Before Production Launch)

1. **CA-Confirmed GST Structure:** Exact GST rate(s) per product category/delivery fee and whether menu prices are GST-inclusive or GST-exclusive.
2. **Refund Automation on `NEW` Cancellation:** Whether Razorpay refunds on customer-cancelled `NEW` orders trigger automatically or queue for Admin approval.
3. **Unpaid Checkout Expiry Window:** Confirm **15-minute** default timeout for cancelling abandoned `PENDING` payment orders and restoring stock.
4. **Production Hosting & Email Provider:** Confirm final hosting target (e.g., Vercel / Railway / VPS) and transactional email provider (Resend / Postmark / SMTP) for Phase 2 deployment.
