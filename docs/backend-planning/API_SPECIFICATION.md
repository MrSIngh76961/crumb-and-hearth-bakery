# Crumb & Hearth — REST API Specification

Base prefix: `/api/v1` (plus `/api/webhooks/razorpay`).  
All request bodies are validated with **Zod**; all error responses follow a uniform envelope:
```json
{ "error": { "code": "VALIDATION_ERROR", "message": "Human-readable summary", "details": [] } }
```

---

## 1. Authentication & Session (`/api/v1/auth/*`)

| Method | Route | Role(s) | Request Fields | Response Summary |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/auth/register` | Public | `fullName`, `email`, `phone`, `password` | Creates `User` (`CUSTOMER`) + `CustomerProfile`, sets HTTP-only session cookie, returns user summary |
| `POST` | `/api/v1/auth/login` | Public | `email`, `password`, `rememberMe?`, `portal?: "customer" \| "staff"` | Verifies password hash, sets session cookie, returns user + role + assigned `locationId` |
| `POST` | `/api/v1/auth/logout` | Authenticated | — | Revokes DB session and clears cookie |
| `GET` | `/api/v1/auth/me` | Authenticated | — | Returns current `User`, `CustomerProfile` or `StaffProfile` |
| `POST` | `/api/v1/auth/forgot-password` | Public | `email` | Generates hashed reset token, sends email (always returns `200` to prevent enumeration) |
| `POST` | `/api/v1/auth/reset-password` | Public | `token`, `newPassword` | Validates token, updates password hash, invalidates active sessions |

---

## 2. Public Storefront (`/api/v1/public/*`)

| Method | Route | Role(s) | Request / Query Fields | Response Summary |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/public/locations` | Public | — | Active `BakeryLocation[]` with hours, pickup/delivery flags, delivery zones, slots |
| `GET` | `/api/v1/public/categories` | Public | — | Active `Category[]` ordered by `sortOrder` |
| `GET` | `/api/v1/public/products` | Public | `locationId?`, `category?`, `search?`, `featured?` | Products joined with `LocationProduct` availability, stock status, and effective price |
| `GET` | `/api/v1/public/cms` | Public | `page?` | Published `CmsBanner[]`, `CmsPageBlock[]`, `Testimonial[]`, `FaqItem[]` |
| `POST` | `/api/v1/public/contact` | Public | `name`, `email`, `phone?`, `subject`, `message`, `locationId?` | Persists `ContactInquiry` (`201 Created`) |
| `POST` | `/api/v1/public/newsletter` | Public | `email` | Upserts `NewsletterSubscriber` (`201 Created`) |

---

## 3. Cart Quote & Checkout (`/api/v1/cart/*`, `/api/v1/orders/*`)

| Method | Route | Role(s) | Request Fields | Response Summary |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/cart/quote` | Public / Customer | `locationId`, `fulfillmentType`, `postalCode?`, `promoCode?`, `items: [{ productId, quantity }]` | Server-computed `subtotalMinor`, `discountMinor`, `deliveryFeeMinor`, `taxMinor`, `totalMinor`, stock warnings |
| `POST` | `/api/v1/orders` | Customer (or Guest*) | `locationId`, `fulfillmentType`, `slotId?`, `promoCode?`, `customerName`, `customerEmail`, `customerPhone`, `deliveryAddress?`, `specialInstructions?`, `items` | Atomically validates stock, locks inventory, computes totals, creates `Order` (`NEW`, `PENDING` payment) |

---

## 4. Payments & Webhooks (`/api/v1/payments/*`, `/api/webhooks/razorpay`)

| Method | Route | Role(s) | Request Fields | Response Summary |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/payments/razorpay/order` | Customer (Owner) | `orderId` | Creates Razorpay order using server `order.totalMinor`, returns `razorpayOrderId`, `amount`, `currency`, `keyId` |
| `POST` | `/api/v1/payments/razorpay/verify` | Customer (Owner) | `orderId`, `razorpayOrderId`, `razorpayPaymentId`, `razorpaySignature` | Verifies HMAC-SHA256 signature, marks `Payment` `CAPTURED` (or `AUTHORIZED`), confirms order |
| `POST` | `/api/webhooks/razorpay` | Razorpay Signed | Raw JSON body + `X-Razorpay-Signature` header | Idempotent webhook handler (`payment.captured`, `payment.failed`, `refund.processed`) |

---

## 5. Customer Account (`/api/v1/account/*`)

| Method | Route | Role(s) | Request Fields | Response Summary |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/account/orders` | `CUSTOMER` | `status?`, `page?`, `limit?` | Customer's own `Order[]` (paginated) |
| `GET` | `/api/v1/account/orders/[id]` | `CUSTOMER` | — | Full order detail + `OrderStatusHistory[]` (scoped to `order.customerId`) |
| `POST` | `/api/v1/account/orders/[id]/cancel` | `CUSTOMER` | `reason?` | Cancels order if within allowed status (`NEW`), restores stock, initiates refund if paid |
| `POST` | `/api/v1/account/orders/[id]/reorder` | `CUSTOMER` | — | Returns validated available items from past order to populate cart |
| `GET` / `PATCH` | `/api/v1/account/profile` | `CUSTOMER` | `fullName?`, `phone?`, `preferredLocationId?`, `dietaryNotes?`, `defaultFulfillment?` | Reads or updates customer profile |
| `GET` / `POST` | `/api/v1/account/addresses` | `CUSTOMER` | `label`, `recipient`, `phone`, `streetLine1`, `city`, `state`, `postalCode`, `isDefault?` | Lists or creates saved customer addresses |
| `PATCH` / `DELETE` | `/api/v1/account/addresses/[id]` | `CUSTOMER` | Partial address fields | Updates or deletes customer-owned address |
| `GET` / `PATCH` | `/api/v1/account/preferences` | `CUSTOMER` | `notifyOrderUpdates`, `notifyPromotions`, `notifyWeeklyMenu`, `dietaryNotes` | Reads or updates notification & dietary preferences |

---

## 6. Staff & Kitchen Operations (`/api/v1/staff/*`)

| Method | Route | Role(s) | Request / Query Fields | Response Summary |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/staff/orders` | All Staff Roles | `status?`, `fulfillmentType?`, `search?`, `date?` | Orders scoped to `staffProfile.locationId` (Admin may pass `locationId`) |
| `GET` | `/api/v1/staff/orders/[id]` | All Staff Roles | — | Order detail + items + status history + customer contact (location-scoped) |
| `PATCH` | `/api/v1/staff/orders/[id]/status` | Role-gated per transition | `toStatus`, `note?`, `assignedBakerId?`, `assignedDriverName?` | Enforces state machine + role permission, writes `OrderStatusHistory` |
| `GET` | `/api/v1/staff/history` | All Staff Roles | `from?`, `to?`, `status?` | Completed & cancelled orders for the staff member's location |
| `GET` / `PATCH` | `/api/v1/staff/profile` | All Staff Roles | `isOnDuty?`, `shiftLabel?` | Reads staff profile & updates duty status (role switching forbidden) |

---

## 7. Admin Management (`/api/v1/admin/*`) — Requires `ADMIN`

| Group | Method & Route | Purpose |
| :--- | :--- | :--- |
| **Dashboard** | `GET /api/v1/admin/dashboard` | KPIs, 7-day sales chart, recent orders, low-stock alerts (optional `locationId` filter) |
| **Orders** | `GET /api/v1/admin/orders`, `PATCH /api/v1/admin/orders/[id]` | Global/filtered order list, status override, admin cancellation + refund trigger |
| **Products** | `GET / POST /api/v1/admin/products`, `PATCH / DELETE /api/v1/admin/products/[id]` | Catalog CRUD + per-location pricing/availability overrides |
| **Media Upload** | `POST /api/v1/admin/uploads/presign` | Returns presigned S3/R2 upload URL + final CDN URL |
| **Categories** | `GET / POST /api/v1/admin/categories`, `PATCH / DELETE /api/v1/admin/categories/[id]` | Category CRUD & sort order |
| **Inventory** | `GET /api/v1/admin/inventory`, `POST /api/v1/admin/inventory/adjust` | Per-location stock levels + atomic adjustment with `StockMovement` audit log |
| **Customers** | `GET /api/v1/admin/customers`, `GET /api/v1/admin/customers/[id]` | Customer directory, lifetime spend, order history |
| **Locations** | `GET / POST /api/v1/admin/locations`, `PATCH /api/v1/admin/locations/[id]` | Bakery branch CRUD, hours, active/pickup/delivery toggles |
| **Delivery & Slots** | `GET / PUT /api/v1/admin/locations/[id]/delivery` | Per-location `DeliveryZone[]` & `FulfillmentSlot[]` configuration |
| **Promotions** | `GET / POST /api/v1/admin/promotions`, `PATCH / DELETE /api/v1/admin/promotions/[id]` | Promo codes, date windows, usage limits, location scoping |
| **CMS & Inquiries** | `GET / PUT /api/v1/admin/content`, `GET / PATCH /api/v1/admin/inquiries` | Banners, page blocks, testimonials, FAQs, contact inquiries, newsletter list |
| **Reports** | `GET /api/v1/admin/reports` | Aggregated revenue by location, category, fulfillment split, top products, CSV export |
| **Settings** | `GET / PATCH /api/v1/admin/settings` | Store-wide settings, tax config, notification preferences, admin password change |
