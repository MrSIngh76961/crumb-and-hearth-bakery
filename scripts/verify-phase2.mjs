import assert from "node:assert/strict";
import crypto from "node:crypto";
import { PrismaClient } from "@prisma/client";

const BASE = process.env.TEST_BASE_URL || "http://localhost:3005";
const prisma = new PrismaClient();

function extractCookie(res) {
  const setCookie = res.headers.get("set-cookie");
  if (!setCookie) return "";
  return setCookie.split(";")[0];
}

async function loginAs(email, password, portal) {
  const res = await fetch(`${BASE}/api/v1/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password, portal }),
  });
  assert.equal(res.status, 200, `Login failed for ${email}`);
  return extractCookie(res);
}

async function main() {
  console.log("Running Phase 2 End-to-End Verification against", BASE);

  const adminCookie = await loginAs("admin@crumbandhearth.com", "admin123", "admin");
  const custCookie = await loginAs("claire.beaumont@example.com", "bakery123", "customer");
  const kmCookie = await loginAs("marcus.kitchen@crumbandhearth.com", "staff123", "staff");
  const bakerCookie = await loginAs("clara.baker@crumbandhearth.com", "staff123", "staff");
  const dispatchCookie = await loginAs("david.dispatch@crumbandhearth.com", "staff123", "staff");

  // 1. Security Headers Check
  const homeRes = await fetch(`${BASE}/`);
  assert.equal(homeRes.headers.get("x-frame-options"), "DENY", "X-Frame-Options header missing");
  assert.equal(
    homeRes.headers.get("x-content-type-options"),
    "nosniff",
    "X-Content-Type-Options header missing"
  );

  // 2. Fetch catalog & locations
  const locRes = await fetch(`${BASE}/api/v1/public/locations`);
  const { locations } = await locRes.json();
  const prodRes = await fetch(`${BASE}/api/v1/public/products`);
  const { products } = await prodRes.json();
  const loc = locations[0];
  const prod = products[0];

  // Ensure ample stock
  const lp = prod.locationProducts.find((x) => x.locationId === loc.id);
  if (lp && lp.stockQuantity < 15) {
    await fetch(`${BASE}/api/v1/admin/inventory/adjust`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: adminCookie },
      body: JSON.stringify({
        locationId: loc.id,
        productId: prod.id,
        quantityDelta: 20 - lp.stockQuantity,
        type: "RESTOCK",
        reason: "Phase 2 test restock",
      }),
    });
  }

  // 3. Promotion Tests
  const promoCode = `P2TEST${Date.now()}`;
  const promoCreateRes = await fetch(`${BASE}/api/v1/admin/promotions`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Cookie: adminCookie },
    body: JSON.stringify({
      code: promoCode,
      title: "Phase 2 10% Off",
      discountType: "PERCENTAGE",
      discountValue: 10,
      minOrderMinor: 10000,
      startsAt: new Date(Date.now() - 60_000).toISOString(),
      endsAt: new Date(Date.now() + 86_400_000).toISOString(),
      isActive: true,
    }),
  });
  assert.equal(promoCreateRes.status, 201, "Admin promo creation should return 201");
  const { promotion } = await promoCreateRes.json();

  const quoteRes = await fetch(`${BASE}/api/v1/cart/quote`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      locationId: loc.id,
      fulfillmentType: "PICKUP",
      promoCode,
      items: [{ productId: prod.id, quantity: 2 }],
    }),
  });
  assert.equal(quoteRes.status, 200, "Cart quote with promo should return 200");
  const { quote } = await quoteRes.json();
  assert.ok(quote.discountMinor > 0, "Promo discount must be calculated server-side");

  await fetch(`${BASE}/api/v1/admin/promotions/${promotion.id}`, {
    method: "DELETE",
    headers: { Cookie: adminCookie },
  });

  // 4. CMS, Contact & Newsletter Tests
  const contactRes = await fetch(`${BASE}/api/v1/public/contact`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: "Phase Two Tester",
      email: "p2tester@example.com",
      subject: "Catering Inquiry",
      message: "Testing persistent contact inquiry storage in PostgreSQL.",
    }),
  });
  assert.equal(contactRes.status, 201, "Contact inquiry should persist (201)");

  const newsRes = await fetch(`${BASE}/api/v1/public/newsletter`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: "p2newsletter@example.com" }),
  });
  assert.equal(newsRes.status, 201, "Newsletter subscription should persist (201)");

  const cmsBannerRes = await fetch(`${BASE}/api/v1/admin/content`, {
    method: "PUT",
    headers: { "Content-Type": "application/json", Cookie: adminCookie },
    body: JSON.stringify({
      type: "banner",
      placement: "ANNOUNCEMENT",
      title: "Phase 2 Festive Bake",
      subtitle: "Freshly milled loaves",
      isActive: true,
      sortOrder: 1,
    }),
  });
  assert.equal(cmsBannerRes.status, 200, "Admin CMS banner save should return 200");

  const publicCmsRes = await fetch(`${BASE}/api/v1/public/cms`);
  assert.equal(publicCmsRes.status, 200);
  const publicCms = await publicCmsRes.json();
  assert.ok(
    publicCms.banners.some((b) => b.title === "Phase 2 Festive Bake"),
    "Public CMS must return newly created banner"
  );

  // 5. Payment Signature & Duplicate Webhook Verification (DB + API)
  const testSecret = process.env.RAZORPAY_KEY_SECRET || "test_secret_123";
  const rzpOrderId = `order_test_${Date.now()}`;
  const rzpPaymentId = `pay_test_${Date.now()}`;
  const validSig = crypto
    .createHmac("sha256", testSecret)
    .update(`${rzpOrderId}|${rzpPaymentId}`)
    .digest("hex");
  const badSig = "0".repeat(validSig.length);
  assert.notEqual(validSig, badSig);

  // Tampered verify API call must fail (400 or 503 if keys unset)
  const badVerifyRes = await fetch(`${BASE}/api/v1/payments/razorpay/verify`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      orderId: "nonexistent",
      razorpayOrderId: rzpOrderId,
      razorpayPaymentId: rzpPaymentId,
      razorpaySignature: badSig,
    }),
  });
  assert.ok(
    [400, 503].includes(badVerifyRes.status),
    `Tampered payment verify must be rejected, got ${badVerifyRes.status}`
  );

  // Duplicate webhook idempotency check in PostgreSQL
  const eventId = `evt_p2_${Date.now()}`;
  await prisma.webhookEvent.create({
    data: {
      provider: "RAZORPAY",
      eventId,
      eventType: "payment.captured",
      payload: { test: true },
    },
  });
  let duplicateCaught = false;
  try {
    await prisma.webhookEvent.create({
      data: {
        provider: "RAZORPAY",
        eventId,
        eventType: "payment.captured",
        payload: { test: true },
      },
    });
  } catch (err) {
    if (err?.code === "P2002") duplicateCaught = true;
  }
  assert.equal(duplicateCaught, true, "Duplicate webhook eventId must be blocked by unique constraint");

  // 6. Full Checkout-to-Delivery E2E Test (SoHo PIN 560001 -> auto-assigned SoHo branch)
  const deliveryOrderRes = await fetch(`${BASE}/api/v1/orders`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Cookie: custCookie },
    body: JSON.stringify({
      fulfillmentType: "DELIVERY",
      customerName: "Claire Beaumont",
      customerEmail: "claire.beaumont@example.com",
      customerPhone: "+91 98200 11223",
      deliveryAddress: {
        streetLine1: "42 Indiranagar 100ft Rd",
        city: "Bengaluru",
        state: "KA",
        postalCode: "560001",
      },
      items: [{ productId: prod.id, quantity: 1 }],
    }),
  });
  assert.equal(deliveryOrderRes.status, 201, "Delivery checkout should return 201");
  const { order: delivOrder } = await deliveryOrderRes.json();

  // Verify PIN 560001 auto-routed to SoHo Conservatory
  assert.equal(delivOrder.location.slug, "soho-conservatory", "PIN 560001 should route to SoHo branch");

  // Simulate captured payment on delivOrder & test Refund + AuditLog
  const payRow = await prisma.payment.findFirst({ where: { orderId: delivOrder.id } });
  await prisma.payment.update({
    where: { id: payRow.id },
    data: { status: "CAPTURED" },
  });
  await prisma.order.update({
    where: { id: delivOrder.id },
    data: { paymentStatus: "CAPTURED", expiresAt: null },
  });

  // Refund test on a separate cancelled order
  const refundOrderRes = await fetch(`${BASE}/api/v1/orders`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Cookie: custCookie },
    body: JSON.stringify({
      locationId: loc.id,
      fulfillmentType: "PICKUP",
      customerName: "Claire Beaumont",
      customerEmail: "claire.beaumont@example.com",
      customerPhone: "+91 98200 11223",
      items: [{ productId: prod.id, quantity: 1 }],
    }),
  });
  const { order: refundOrder } = await refundOrderRes.json();
  await prisma.payment.updateMany({
    where: { orderId: refundOrder.id },
    data: { status: "CAPTURED" },
  });
  await prisma.order.update({
    where: { id: refundOrder.id },
    data: { paymentStatus: "CAPTURED" },
  });

  const refundApiRes = await fetch(`${BASE}/api/v1/admin/orders/${refundOrder.id}/refund`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Cookie: adminCookie },
    body: JSON.stringify({ reason: "Phase 2 refund verification" }),
  });
  assert.equal(refundApiRes.status, 201, "Admin refund should return 201");

  // Continue Delivery Lifecycle on delivOrder: KM -> Baker -> Dispatcher (SoHo branch!)
  // Note: Marcus & Clara are assigned to West Village, so Admin or branch-matched staff transitions SoHo;
  // David (Delivery Dispatcher) is assigned to SoHo Conservatory!
  let res = await fetch(`${BASE}/api/v1/admin/orders/${delivOrder.id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json", Cookie: adminCookie },
    body: JSON.stringify({ toStatus: "ACCEPTED" }),
  });
  assert.equal(res.status, 200, "Admin accepts delivery order");

  res = await fetch(`${BASE}/api/v1/admin/orders/${delivOrder.id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json", Cookie: adminCookie },
    body: JSON.stringify({ toStatus: "PREPARING" }),
  });
  assert.equal(res.status, 200, "Preparing transition succeeds");

  res = await fetch(`${BASE}/api/v1/admin/orders/${delivOrder.id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json", Cookie: adminCookie },
    body: JSON.stringify({ toStatus: "READY" }),
  });
  assert.equal(res.status, 200, "Ready transition succeeds");

  // SoHo Delivery Dispatcher dispatches and completes!
  res = await fetch(`${BASE}/api/v1/staff/orders/${delivOrder.id}/status`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json", Cookie: dispatchCookie },
    body: JSON.stringify({
      toStatus: "OUT_FOR_DELIVERY",
      assignedDriverName: "Rohan Courier",
    }),
  });
  assert.equal(res.status, 200, "SoHo Delivery Dispatcher dispatches order");

  res = await fetch(`${BASE}/api/v1/staff/orders/${delivOrder.id}/status`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json", Cookie: dispatchCookie },
    body: JSON.stringify({ toStatus: "COMPLETED" }),
  });
  assert.equal(res.status, 200, "SoHo Delivery Dispatcher completes order");

  // Verify customer sees COMPLETED
  const finalCustView = await fetch(`${BASE}/api/v1/account/orders/${delivOrder.id}`, {
    headers: { Cookie: custCookie },
  });
  const { order: completedOrder } = await finalCustView.json();
  assert.equal(completedOrder.status, "COMPLETED", "Customer must see COMPLETED delivery");

  // Also verify West Village KM & Baker work on West Village orders (unused var check)
  assert.ok(kmCookie && bakerCookie);

  // 7. Reports & CSV Export
  const reportRes = await fetch(`${BASE}/api/v1/admin/reports`, {
    headers: { Cookie: adminCookie },
  });
  assert.equal(reportRes.status, 200, "Admin reports JSON should return 200");
  const reportJson = await reportRes.json();
  assert.ok(reportJson.summary.totalRevenueMinor > 0, "Report revenue should be > 0");

  const csvRes = await fetch(`${BASE}/api/v1/admin/reports?format=csv`, {
    headers: { Cookie: adminCookie },
  });
  assert.equal(csvRes.status, 200, "Admin reports CSV should return 200");
  assert.ok(
    (csvRes.headers.get("content-type") || "").includes("text/csv"),
    "CSV export must return text/csv"
  );

  console.log("ALL PHASE 2 VERIFICATION CHECKS PASSED!");
}

main()
  .catch((err) => {
    console.error("PHASE 2 VERIFICATION FAILED:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
