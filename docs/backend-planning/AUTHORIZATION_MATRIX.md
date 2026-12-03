# Crumb & Hearth — Authorization Matrix & Security Rules

This document defines Role-Based Access Control (RBAC) across all **6 roles** (`CUSTOMER`, `ADMIN`, `KITCHEN_MANAGER`, `HEAD_BAKER`, `PICKUP_COORDINATOR`, `DELIVERY_DISPATCHER`) plus unauthenticated `PUBLIC` visitors.

---

## 1. Role Definitions

| Role | Scope | Primary Panel |
| :--- | :--- | :--- |
| `PUBLIC` | Unauthenticated storefront visitor | Public Website (`/`, `/menu`, `/about`, `/contact`, `/order`) |
| `CUSTOMER` | Registered customer, owns only their profile, addresses, and orders | Customer Account (`/account/*`) + Storefront |
| `HEAD_BAKER` | Location-scoped kitchen baker; prepares accepted orders and marks ready | Staff / Kitchen (`/staff/kitchen`, `/staff/orders`, `/staff/profile`) |
| `PICKUP_COORDINATOR` | Location-scoped front-of-house; handles `READY -> COMPLETED` pickup handovers | Staff / Kitchen (`/staff/pickup`, `/staff/orders`, `/staff/profile`) |
| `DELIVERY_DISPATCHER` | Location-scoped dispatch; handles `READY -> OUT_FOR_DELIVERY -> COMPLETED` | Staff / Kitchen (`/staff/delivery`, `/staff/orders`, `/staff/profile`) |
| `KITCHEN_MANAGER` | Location-scoped floor lead; accepts/rejects new orders, assigns bakers, oversees queue | Staff / Kitchen (all `/staff/*` routes) |
| `ADMIN` | Global multi-location owner/operator; full access to all branches & settings | Admin Panel (`/admin/*`) + Staff preview |

---

## 2. Permission Matrix

Legend: **R** = Read · **W** = Create/Update · **D** = Delete · **Own** = Scoped to `userId/customerId` · **Loc** = Scoped to `staffProfile.locationId` · **—** = Forbidden (`403`)

| Resource / Action | Public | Customer | Head Baker | Pickup Coord | Delivery Disp | Kitchen Mgr | Admin |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| Public Menu, Locations, CMS | R | R | R | R | R | R | R |
| Contact Inquiry & Newsletter Submit | W | W | — | — | — | — | R/W |
| Customer Profile, Addresses, Prefs | — | R/W/D (Own) | — | — | — | — | R (All) |
| Place Order & Pay (Razorpay) | W* | W (Own) | — | — | — | — | — |
| View Order Detail | — | R (Own) | R (Loc) | R (Loc) | R (Loc) | R (Loc) | R (All) |
| Cancel Order (`NEW` only for Customer) | — | W (Own) | — | — | — | W (Loc) | W (All) |
| Accept Order (`NEW -> ACCEPTED`) | — | — | — | — | — | W (Loc) | W (All) |
| Start / Finish Prep (`ACCEPTED -> PREPARING -> READY`) | — | — | W (Loc) | — | — | W (Loc) | W (All) |
| Pickup Handover (`READY -> COMPLETED` for `PICKUP`) | — | — | — | W (Loc) | — | W (Loc) | W (All) |
| Delivery Dispatch (`READY -> OUT_FOR_DELIVERY -> COMPLETED`) | — | — | — | — | W (Loc) | W (Loc) | W (All) |
| Products & Categories CRUD | — | — | — | — | — | — | R/W/D |
| Inventory Stock Adjustments | — | — | R (Loc) | R (Loc) | — | R/W (Loc) | R/W (All) |
| Locations, Delivery Zones & Slots | R | R | R (Loc) | R (Loc) | R (Loc) | R (Loc) | R/W/D |
| Promotions, CMS, Reports, Settings | — | — | — | — | — | — | R/W/D |
| Staff User & Role Management | — | — | — | — | — | — | R/W/D |

*\*Guest checkout availability is an Open Business Question (see `PROJECT_AUDIT.md`).*

---

## 3. Server-Side Enforcement Rules

1. **Middleware Route Guard (`src/middleware.ts`):**
   - `/account/*` (except `/account/login`, `/account/register`, `/account/forgot-password`): requires valid session; redirects unauthenticated requests to `/account/login`.
   - `/staff/*` (except `/staff/login`): requires valid session with `role` in `['KITCHEN_MANAGER', 'HEAD_BAKER', 'PICKUP_COORDINATOR', 'DELIVERY_DISPATCHER', 'ADMIN']`.
   - `/admin/*`: requires valid session with `role === 'ADMIN'`.
2. **Handler-Level Authorization (Defense in Depth):**
   - Every `/api/v1/**` handler must call `requireAuth()` / `requireRole([...])` directly—never rely solely on middleware or UI hiding.
   - Ownership checks (`order.customerId === session.customerId`) and location checks (`order.locationId === session.locationId`) must be enforced inside the service/SQL `WHERE` clause.
3. **Remove Client-Side Role Switching:**
   - The prototype `switchStaffRole` action in `BakeryStoreContext.tsx` (`staff/profile` and `StaffHeader`) must be removed or disabled in production so a `HEAD_BAKER` cannot elevate themselves to `KITCHEN_MANAGER` or `ADMIN`.
4. **Input & Output Hygiene:**
   - Validate all payloads with Zod; strip unknown fields.
   - Never expose `passwordHash`, internal `Session` tokens, or other customers' PII in API responses.
