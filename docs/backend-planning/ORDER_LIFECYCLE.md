# Crumb & Hearth — Order Lifecycle & State Machine

This document unifies `SharedOrderStatus` (`src/types/panels.ts`) and `OrderStatus` (`src/types/admin.ts`) into a single server-enforced state machine.

---

## 1. State Machine Diagram

```mermaid
stateDiagram-v2
    [*] --> NEW : Order Created & Payment Verified
    NEW --> ACCEPTED : Kitchen Manager / Admin accepts
    NEW --> CANCELLED : Customer / Kitchen Manager / Admin cancels

    ACCEPTED --> PREPARING : Head Baker / Kitchen Manager starts prep
    ACCEPTED --> CANCELLED : Kitchen Manager / Admin cancels

    PREPARING --> READY : Head Baker / Kitchen Manager marks baked & packed
    PREPARING --> CANCELLED : Admin cancels (emergency)

    READY --> COMPLETED : Pickup Coordinator / Kitchen Mgr (PICKUP handover)
    READY --> OUT_FOR_DELIVERY : Delivery Dispatcher / Kitchen Mgr (DELIVERY)

    OUT_FOR_DELIVERY --> COMPLETED : Delivery Dispatcher / Kitchen Mgr confirms drop-off
    OUT_FOR_DELIVERY --> CANCELLED : Admin cancels (failed delivery + refund)

    COMPLETED --> [*]
    CANCELLED --> [*]
```

---

## 2. Valid Transitions & Role Permissions

| From Status | To Status | Fulfillment Filter | Allowed Roles | Side Effects |
| :--- | :--- | :--- | :--- | :--- |
| *(none)* | `NEW` | All | System (checkout + payment) | Deduct `LocationProduct.stockQuantity`, write `StockMovement`, write `OrderStatusHistory` |
| `NEW` | `ACCEPTED` | All | `KITCHEN_MANAGER`, `ADMIN` | Assign kitchen queue priority, notify customer |
| `ACCEPTED` | `PREPARING` | All | `HEAD_BAKER`, `KITCHEN_MANAGER`, `ADMIN` | Optional `assignedBakerId`, notify customer |
| `PREPARING` | `READY` | All | `HEAD_BAKER`, `KITCHEN_MANAGER`, `ADMIN` | Generate/confirm `pickupCode` (if Pickup), notify customer |
| `READY` | `COMPLETED` | `PICKUP` only | `PICKUP_COORDINATOR`, `KITCHEN_MANAGER`, `ADMIN` | Record pickup handover timestamp |
| `READY` | `OUT_FOR_DELIVERY` | `DELIVERY` only | `DELIVERY_DISPATCHER`, `KITCHEN_MANAGER`, `ADMIN` | Record `assignedDriverName`, notify customer |
| `OUT_FOR_DELIVERY` | `COMPLETED` | `DELIVERY` only | `DELIVERY_DISPATCHER`, `KITCHEN_MANAGER`, `ADMIN` | Record delivery completion timestamp |
| `NEW` | `CANCELLED` | All | `CUSTOMER` (own), `KITCHEN_MANAGER`, `ADMIN` | Restore stock (`ORDER_RESTORE`), trigger refund if paid |
| `ACCEPTED` | `CANCELLED` | All | `KITCHEN_MANAGER`, `ADMIN` | Restore stock (`ORDER_RESTORE`), trigger refund if paid |
| `PREPARING` / `OUT_FOR_DELIVERY` | `CANCELLED` | All | `ADMIN` | Manual/partial stock decision, trigger refund if paid |

> **Invalid Transitions:** Any transition not in the table above (e.g., `COMPLETED -> PREPARING`, `READY -> OUT_FOR_DELIVERY` on a `PICKUP` order, or `HEAD_BAKER` trying to mark `COMPLETED`) must return `409 Conflict` or `403 Forbidden`.

---

## 3. Concurrency & Audit Trail

1. **Optimistic / Row-Locked Transitions:**
   - Transitions execute inside `prisma.$transaction`: read `Order` with current `status`, validate transition + role + fulfillment type, update `Order.status` with `where: { id, status: expectedFromStatus }`, and insert an immutable `OrderStatusHistory` row.
2. **Customer Timeline Mapping (`OrderTimeline.tsx`):**
   - Existing UI step labels map cleanly to backend statuses:
     - `NEW` → **Order Placed**
     - `ACCEPTED` → **Confirmed by Kitchen**
     - `PREPARING` → **Baking & Preparing**
     - `READY` (Pickup) → **Ready for Pickup** / `OUT_FOR_DELIVERY` (Delivery) → **Out for Delivery**
     - `COMPLETED` → **Completed**
     - `CANCELLED` → **Cancelled** (terminal alert state with reason & refund status)
