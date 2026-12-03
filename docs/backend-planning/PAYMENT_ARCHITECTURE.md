# Crumb & Hearth — Razorpay Payment Architecture

This document specifies secure, idempotent payment processing with **Razorpay** for Crumb & Hearth's Next.js 16 backend.

> **Open Business Decision:** Confirm settlement currency (**INR `₹`** vs **USD `$`**). Currently `src/lib/format.ts` displays `$` (USD). Razorpay natively processes INR in paise (`100` paise = `₹1`) and supports international USD (`100` cents = `$1`) only if enabled on the merchant account.

---

## 1. End-to-End Payment Sequence

```mermaid
sequenceDiagram
    actor Customer
    participant UI as /order Checkout UI
    participant API as Next.js API (/api/v1)
    participant DB as PostgreSQL (Prisma)
    participant RZP as Razorpay API & Checkout

    Customer->>UI: Click "Place Order & Pay"
    UI->>API: POST /api/v1/orders (cart items, locationId, slot, promoCode)
    API->>DB: Transaction: lock LocationProduct stock, compute totals, create Order (PENDING)
    API-->>UI: 201 { orderId, totalMinor }

    UI->>API: POST /api/v1/payments/razorpay/order { orderId }
    API->>RZP: orders.create({ amount: totalMinor, currency, receipt: orderNumber })
    RZP-->>API: { id: razorpayOrderId }
    API->>DB: Upsert Payment (PENDING, razorpayOrderId, idempotencyKey)
    API-->>UI: { razorpayOrderId, amount, currency, keyId }

    UI->>RZP: Open Razorpay Checkout Modal
    Customer->>RZP: Complete UPI / Card / Netbanking payment
    RZP-->>UI: { razorpay_order_id, razorpay_payment_id, razorpay_signature }

    UI->>API: POST /api/v1/payments/razorpay/verify
    API->>API: Verify HMAC-SHA256(order_id + "|" + payment_id, RAZORPAY_KEY_SECRET)
    API->>DB: Transaction: Payment -> CAPTURED, Order.paymentStatus -> CAPTURED
    API-->>UI: 200 { verified: true, orderNumber }

    RZP-->>API: Async POST /api/webhooks/razorpay (payment.captured / failed)
    API->>API: Verify X-Razorpay-Signature (raw body + RAZORPAY_WEBHOOK_SECRET)
    API->>DB: Check WebhookEvent.eventId for idempotency; reconcile state
```

---

## 2. Core Security & Integrity Rules

### 2.1 Server-Side Amount Authority
- **Never** accept `subtotal`, `deliveryFee`, `discount`, or `total` from the client.
- `POST /api/v1/orders` queries authoritative `Product.basePriceMinor`, `LocationProduct.priceOverrideMinor`, `DeliveryZone.deliveryFeeMinor`, `Promotion`, and tax rules from PostgreSQL, computes `totalMinor` in integer minor units, and passes `order.totalMinor` directly to `razorpay.orders.create(...)`.

### 2.2 Signature Verification (Sync)
In `POST /api/v1/payments/razorpay/verify`:
1. Compute `expectedSignature = crypto.createHmac("sha256", process.env.RAZORPAY_KEY_SECRET).update(`${razorpayOrderId}|${razorpayPaymentId}`).digest("hex")`.
2. Compare using `crypto.timingSafeEqual` against `razorpaySignature`.
3. Look up `Payment` by `razorpayOrderId` and verify `payment.orderId === orderId`.

### 2.3 Webhook Idempotency & Reconciliation (Async)
Why webhooks are mandatory even with client-side `/verify`: customers may close the browser tab immediately after paying on UPI/bank redirect before `/verify` fires.
1. Read **raw request body** (`await request.text()`) in `POST /api/webhooks/razorpay` (do not parse JSON before verifying signature).
2. Verify `X-Razorpay-Signature` using `RAZORPAY_WEBHOOK_SECRET`.
3. Extract `x-razorpay-event-id` (or event payload ID) and attempt `WebhookEvent.create({ eventId, ... })`. If unique constraint fails (`P2002`), return `200 OK` immediately (idempotent no-op).
4. Handle events:
   - `payment.captured`: Mark `Payment.status = CAPTURED`, `Order.paymentStatus = CAPTURED` (if not already updated by `/verify`).
   - `payment.failed`: Mark `Payment.status = FAILED`, `Order.paymentStatus = FAILED`, and optionally release reserved stock after timeout.
   - `refund.processed`: Update `Refund.status = PROCESSED` and `Payment.status = REFUNDED` / `PARTIALLY_REFUNDED`.

### 2.4 Inventory Reservation & Timeout Cleanup
- When `Order` is created (`PENDING` payment), stock is decremented inside a DB transaction so two customers cannot buy the last loaf simultaneously.
- A scheduled cleanup job (e.g., Vercel Cron / lightweight periodic endpoint) cancels abandoned `PENDING` payment orders older than **15 minutes** and restores `LocationProduct.stockQuantity` via `ORDER_RESTORE` `StockMovement`.

### 2.5 Refunds Flow
- Triggered when an already-`CAPTURED` order is cancelled (`CUSTOMER` within `NEW` window, or `KITCHEN_MANAGER`/`ADMIN`).
- Calls `razorpay.payments.refund(razorpayPaymentId, { amount: refundAmountMinor, notes: { orderId, reason } })`, inserts a `Refund` record (`PENDING`), and finalizes via `refund.processed` webhook.
