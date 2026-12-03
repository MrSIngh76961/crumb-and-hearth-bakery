# Crumb & Hearth — Project Backend-Readiness Audit

**Audit Date:** 2026-11-27  
**Application:** Crumb & Hearth Artisan Bakery Platform  
**Framework:** Next.js `16.4.6` (App Router) · React `19.3.0` · TypeScript `^5` · Tailwind CSS `4.3.3`  
**Audit Scope:** Read-only architecture and backend-readiness assessment across all 4 panels (Public Storefront, Customer Account, Staff/Kitchen, Admin).

---

## 1. Existing Architecture Summary

### 1.1 Tech Stack & Installed Packages (`package.json`)
- **Framework:** `next@16.4.6` (App Router with Turbopack dev/build configuration in `next.config.ts`)
- **UI & State:** `react@19.3.0`, `react-dom@19.3.0`, React Context + `useSyncExternalStore`
- **Styling & Animation:** `tailwindcss@4.3.3`, `framer-motion@^14.14.0`, `lucide-react@^1.79.0`
- **Charts:** `recharts@^3.11.1`
- **Backend / Database / Auth / Payments:** **None installed** (zero ORM, database driver, validation library, auth SDK, or payment SDK dependencies currently in `package.json`).

### 1.2 Next.js App Router Structure (`src/app/`)
The application serves **37 page routes** plus `not-found.tsx` across four distinct user experiences:

| Panel | Route Prefix | Routes | Count |
| :--- | :--- | :--- | :---: |
| **Public Website** | `/` | `/`, `/menu`, `/about`, `/contact`, `/order`, `/privacy-policy`, `/terms` | 7 |
| **Customer Account** | `/account/*` | `/account/login`, `/account/register`, `/account/forgot-password`, `/account/dashboard`, `/account/orders`, `/account/orders/[id]`, `/account/profile`, `/account/addresses`, `/account/preferences` | 9 |
| **Staff / Kitchen** | `/staff/*` | `/staff/login`, `/staff/dashboard`, `/staff/orders`, `/staff/kitchen`, `/staff/orders/[id]`, `/staff/pickup`, `/staff/delivery`, `/staff/history`, `/staff/profile` | 9 |
| **Admin Panel** | `/admin/*` | `/admin`, `/admin/orders`, `/admin/products`, `/admin/categories`, `/admin/inventory`, `/admin/customers`, `/admin/locations`, `/admin/delivery`, `/admin/promotions`, `/admin/content`, `/admin/reports`, `/admin/settings` | 12 |

> **Next.js 16 Note (`AGENTS.md`):** Next.js `16.4.6` treats dynamic route `params` and `searchParams` as Promises (`await params`) in Server Components and Route Handlers. All future API route handlers must follow Next.js 16 conventions.

---

## 2. State Management & Data Synchronization Audit

### 2.1 Shared Context Providers
1. **`CartContext.tsx`** (`localStorage` key: `crumb-and-hearth-cart-v1`)
   - Manages: `items` (`CartItem[]`), `subtotal`, `itemCount`, cart drawer open/close state.
   - Hardcoded business constants: `FREE_DELIVERY_THRESHOLD = 55`, `STANDARD_DELIVERY_FEE = 7.5`.
   - **Backend Gap:** Cart pricing, subtotal, and delivery fee rules are calculated exclusively in the browser. A malicious or stale client could submit arbitrary totals unless recalculated server-side.

2. **`BakeryStoreContext.tsx`** (`localStorage` key: `crumb-and-hearth-panels-v1`)
   - Manages: `orders` (`SharedOrder[]`), `customerLoggedIn`, `customer` (`CustomerAccount`), `addresses` (`CustomerAddress[]`), `preferences` (`CustomerPreferences`), `staffMember` (`StaffMember`).
   - Synchronizes order creation from `/order` (`OrderExperience.tsx`) to `/account/orders`, `/staff/orders`, `/staff/kitchen`, `/staff/pickup`, `/staff/delivery`, `/staff/history`, and `/admin/orders` in the same browser session.
   - **Backend Gap:** Data is trapped in a single browser's `localStorage`. Real customers, staff, and admins on separate devices cannot see each other's updates.

### 2.2 Isolated Component-Local Modules (Not Connected to `BakeryStoreContext.tsx`)
The following modules currently use component-local `useState` initialized from static mock data files. Changes made in Admin do **not** persist across page reloads and do **not** reflect on the Public Website:

- `ProductsManager.tsx` (`INITIAL_ADMIN_PRODUCTS`) — uses `URL.createObjectURL(file)` for image uploads (ephemeral blob URLs).
- `CategoriesManager.tsx` (`INITIAL_ADMIN_CATEGORIES`)
- `InventoryManager.tsx` (`INITIAL_ADMIN_PRODUCTS`, `INITIAL_STOCK_HISTORY`)
- `CustomersManager.tsx` (`INITIAL_CUSTOMERS`)
- `LocationsManager.tsx` (`INITIAL_ADMIN_LOCATIONS`)
- `DeliveryManager.tsx` (`INITIAL_DELIVERY_CONFIG`)
- `PromotionsManager.tsx` (`INITIAL_ADMIN_PROMOTIONS`)
- `ContentManager.tsx` (`INITIAL_CMS_BANNERS`, `INITIAL_CMS_PAGES`, `INITIAL_CMS_TESTIMONIALS`, `INITIAL_CMS_FAQS`)
- `ReportsManager.tsx` (`REPORT_CATEGORY_REVENUE`, `REPORT_FULFILLMENT_SPLIT`)
- `SettingsManager.tsx` (local `useState` for general, notification, profile, and password settings)

### 2.3 Simulated Public Forms
- `ContactForm.tsx`: Submits to local state + toast notification (no persistence or admin inquiry sync).
- `Newsletter.tsx` & `HomeNewsletter.tsx`: Submits to local state + toast notification (no subscriber persistence).
- `OrderExperience.tsx`: Simulates checkout confirmation, calls `addSharedOrder(...)` + `clearCart()` without payment gateway verification.

---

## 3. Shared TypeScript Type Audit

| Type File | Key Interfaces / Types | Backend Mapping Notes |
| :--- | :--- | :--- |
| `src/types/bakery.ts` | `ProductCategory`, `AvailabilityStatus`, `Product`, `CartItem`, `BakeryLocation`, `Testimonial`, `FAQItem`, `TeamMember`, `BakingStep`, `FulfillmentType`, `OrderDetails`, `ToastMessage` | `Product.availability` is currently global; multi-location requires `LocationProductAvailability` / per-location stock. |
| `src/types/panels.ts` | `SharedOrderStatus`, `SharedOrderItem`, `SharedOrder`, `CustomerAddress`, `CustomerPreferences`, `CustomerAccount`, `StaffRole`, `StaffMember` | `SharedOrderStatus` (`New`, `Accepted`, `Preparing`, `Ready`, `Out for Delivery`, `Completed`, `Cancelled`) cleanly defines the operational order state machine. |
| `src/types/admin.ts` | `OrderStatus`, `AdminOrder`, `AdminCategory`, `InventoryItem`, `CustomerProfile`, `DeliverySettings`, `PromotionOffer`, `CMSBanner`, `CMSPageBlock`, `AdminInquiry`, `NewsletterSubscriber`, `StoreSettings`, `DailySalesPoint` | `AdminOrder` and `SharedOrder` should unify into a single canonical PostgreSQL `Order` model with a unified status enum. |

---

## 4. Critical Backend-Readiness Gaps & Risks

### 4.1 Security & Authentication Gaps
- **Mock Login Only:** `/account/login`, `/account/register`, `/account/forgot-password`, and `/staff/login` perform client-side validation only.
- **Unrestricted Role Switching:** `staff/profile` and `StaffHeader` allow client-side switching of `StaffRole` without server authorization.
- **No Route Protection:** `/admin/*` and `/staff/*` routes have no server-side session middleware or role-based access control (RBAC).

### 4.2 Multi-Location Gaps
- `LOCATIONS` (`west-village` and `soho-conservatory`) exist in `src/data/locations.ts`.
- `OrderExperience.tsx` lets pickup customers pick a `pickupLocationId`, **but delivery orders do not yet assign a fulfilling bakery location**.
- `AdminProductItem` has a single global `stock` number rather than per-location inventory (`LocationInventory`) and per-location availability/lead-time overrides.
- Delivery zones, charges, and pickup/delivery time slots are not yet scoped per `BakeryLocation`.

### 4.3 Payment, Currency & Race Condition Risks
- **Currency Mismatch:** `src/lib/format.ts` formats prices in **USD (`$`)**, whereas **Razorpay** is selected as the payment gateway (commonly INR `₹`, though Razorpay supports multi-currency/international USD if enabled on the merchant account).
- **No Idempotency or Webhook Verification:** Without server-side Razorpay order creation, HMAC signature verification, and idempotent webhook handling, orders could be marked paid without actual settlement or duplicated on retries.
- **Inventory Overselling:** Concurrent checkouts for limited daily bakes (e.g., sourdough loaves) require atomic PostgreSQL transactions (`SELECT ... FOR UPDATE` or conditional `UPDATE ... WHERE stock >= qty`) rather than naive read-then-write updates.
- **Ephemeral Image Uploads:** `ProductsManager.tsx` uses `URL.createObjectURL(file)` — must be replaced with signed upload URLs to object storage (S3 / Cloudflare R2 / Cloudinary) and whitelisted in `next.config.ts`.

---

## 5. Open Business Questions (To Confirm Before Implementation)

1. **Currency & Razorpay Settlement:** Will Crumb & Hearth charge customers in **INR (`₹`)** or **USD (`$`)**? (Requires updating `src/lib/format.ts` if INR, or enabling international USD on the Razorpay merchant account.)
2. **Guest Checkout vs. Required Account:** Can customers place orders as guests on `/order`, or must they sign in first? (If guest checkout is allowed, guest orders should still link to a `Customer` record by email/phone or `guestToken`.)
3. **Delivery Location Assignment:** When a customer places a delivery order, is the fulfilling bakery location selected automatically by postal/zip code / delivery zone, or chosen by the customer?
4. **Tax Calculation:** Are menu prices tax-inclusive or tax-exclusive? What tax rate(s) apply (e.g., flat % vs. GST/location-based)?
5. **Cancellation & Refund Cutoff:** Up to which order status can a customer cancel (e.g., only `NEW` before `ACCEPTED`), and should Razorpay refunds be triggered automatically or require Admin approval?
6. **Admin Authentication Entry Point:** Should `/admin/login` be created as a dedicated route, or should Admin share `/staff/login` with role-based redirect to `/admin` vs `/staff/dashboard`?
