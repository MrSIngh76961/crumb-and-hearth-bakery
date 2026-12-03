# Crumb & Hearth — Frontend-to-Backend Migration Plan (Local-First)

This plan maps every existing `localStorage` context, mock data module, and simulated form to its production API without breaking existing UI layouts or component contracts.

---

## 1. Context Provider Migration (Phase 1)

### 1.1 `CartContext.tsx` (`crumb-and-hearth-cart-v1`)
- **Keep:** `localStorage` persistence for the guest/customer cart item list (`productId`, `quantity`) and drawer open/close UI state.
- **Replace:** Hardcoded `FREE_DELIVERY_THRESHOLD = 55`, `STANDARD_DELIVERY_FEE = 7.5`, and USD assumptions.
- **Add:** Debounced `POST /api/v1/cart/quote` call whenever `items`, `locationId`, `fulfillmentType`, `postalCode`, or `promoCode` changes, returning server-computed **INR (paise)** totals and per-location stock warnings.

### 1.2 `BakeryStoreContext.tsx` (`crumb-and-hearth-panels-v1`)
Replace `localStorage` prototype state while preserving hook ergonomics during Phase 1:

| Current Context Slice | Backend Replacement (Local PostgreSQL → Prod PostgreSQL) |
| :--- | :--- |
| `customerLoggedIn`, `customer` | `GET /api/v1/auth/me` + `PATCH /api/v1/account/profile` |
| `addresses` | `GET / POST / PATCH / DELETE /api/v1/account/addresses` |
| `preferences` | `GET / PATCH /api/v1/account/preferences` |
| `orders`, `addSharedOrder` | `POST /api/v1/orders` (guest + customer) + `GET /api/v1/account/orders` + `GET /api/v1/staff/orders` |
| `updateSharedOrderStatus` | `PATCH /api/v1/staff/orders/[id]/status` (or `/api/v1/admin/orders/[id]`) |
| `staffMember`, `switchStaffRole` | `GET /api/v1/auth/me` + `PATCH /api/v1/staff/profile`; **remove `switchStaffRole` in production** |

---

## 2. Isolated Admin & Public Mock Data Migration

| Frontend Component / Mock Source | Phase | Target Backend Endpoints & Tables |
| :--- | :---: | :--- |
| `ProductsManager.tsx` (`INITIAL_ADMIN_PRODUCTS`, `URL.createObjectURL`) | P1 | `/api/v1/admin/products` + `/api/v1/admin/uploads` (`StorageProvider`: Local FS in P1 → Cloudinary in P2) |
| `CategoriesManager.tsx` (`INITIAL_ADMIN_CATEGORIES`) | P1 | `/api/v1/admin/categories` → `Category` |
| `InventoryManager.tsx` (`INITIAL_ADMIN_PRODUCTS`, `INITIAL_STOCK_HISTORY`) | P1 | `/api/v1/admin/inventory` + `/api/v1/admin/inventory/adjust` → `LocationProduct`, `StockMovement` |
| `CustomersManager.tsx` (`INITIAL_CUSTOMERS`) | P1 | `/api/v1/admin/customers` → `CustomerProfile`, `User`, `Order` |
| `LocationsManager.tsx` (`INITIAL_ADMIN_LOCATIONS`, `src/data/locations.ts`) | P1 | `/api/v1/admin/locations` + `/api/v1/public/locations` → `BakeryLocation` |
| `src/lib/format.ts` (USD `$` formatter) | P1 | Switch formatting to **INR (`₹`)** from paise/rupees |
| `OrderExperience.tsx` | P1 → P2 | P1: `POST /api/v1/cart/quote` + `POST /api/v1/orders` (local dev flow) → P2: Razorpay INR Checkout + `/api/v1/payments/razorpay/verify` |
| `DeliveryManager.tsx` (`INITIAL_DELIVERY_CONFIG`) | P2 | `/api/v1/admin/locations/[id]/delivery` → `DeliveryZone` (PIN codes), `FulfillmentSlot` |
| `PromotionsManager.tsx` (`INITIAL_ADMIN_PROMOTIONS`) | P2 | `/api/v1/admin/promotions` → `Promotion` |
| `ContentManager.tsx` (`INITIAL_CMS_*`) | P2 | `/api/v1/admin/content` + `/api/v1/public/cms` → `CmsBanner`, `CmsPageBlock`, `Testimonial`, `FaqItem` |
| `ReportsManager.tsx` (`REPORT_*`) | P2 | `/api/v1/admin/reports` (real PostgreSQL aggregations) |
| `SettingsManager.tsx` | P2 | `/api/v1/admin/settings` → `StoreSetting` (including flexible GST/tax config) |
| `ContactForm.tsx`, `Newsletter.tsx`, `HomeNewsletter.tsx` | P2 | `POST /api/v1/public/contact`, `POST /api/v1/public/newsletter` |

---

## 3. Decommissioning Mock Data Safely
1. Use `src/data/*.ts` to populate `prisma/seed.ts` for **local development only** (never run seed scripts against production).
2. Remove `crumb-and-hearth-panels-v1` `localStorage` fallback once Phase 1 APIs are wired.
3. Add async loading skeletons and error retry states where synchronous `localStorage` reads become API calls.
