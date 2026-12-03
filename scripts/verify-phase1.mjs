import assert from "node:assert/strict";

const BASE = process.env.TEST_BASE_URL || "http://localhost:3000";

function extractCookie(res) {
  const setCookie = res.headers.get("set-cookie");
  if (!setCookie) return "";
  return setCookie.split(";")[0];
}

async function main() {
  console.log("Running Phase 1 End-to-End Backend Verification against", BASE);

  // 1. Public Catalog & Locations
  const locRes = await fetch(`${BASE}/api/v1/public/locations`);
  assert.equal(locRes.status, 200, "GET /public/locations should return 200");
  const { locations } = await locRes.json();
  assert.ok(locations.length >= 2, "Expected at least 2 seeded bakery locations");

  const prodRes = await fetch(`${BASE}/api/v1/public/products`);
  assert.equal(prodRes.status, 200, "GET /public/products should return 200");
  const { products } = await prodRes.json();
  assert.ok(products.length >= 10, "Expected seeded products");

  const targetLoc = locations[0];
  const targetProd = products[0];

  // 2. Unauthenticated RBAC Checks
  const unauthAdmin = await fetch(`${BASE}/api/v1/admin/orders`);
  assert.equal(unauthAdmin.status, 401, "Unauthenticated admin endpoint must return 401");

  const unauthStaff = await fetch(`${BASE}/api/v1/staff/orders`);
  assert.equal(unauthStaff.status, 401, "Unauthenticated staff endpoint must return 401");

  // 3. Customer Login & RBAC
  const custLoginRes = await fetch(`${BASE}/api/v1/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: "claire.beaumont@example.com",
      password: "bakery123",
      portal: "customer",
    }),
  });
  assert.equal(custLoginRes.status, 200, "Customer login should succeed");
  const custCookie = extractCookie(custLoginRes);
  assert.ok(custCookie.includes("ch_session="), "Session cookie should be set");

  const custForbiddenAdmin = await fetch(`${BASE}/api/v1/admin/orders`, {
    headers: { Cookie: custCookie },
  });
  assert.equal(custForbiddenAdmin.status, 403, "Customer must get 403 on admin routes");

  // 4. Staff Login & RBAC
  const staffLoginRes = await fetch(`${BASE}/api/v1/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: "marcus.kitchen@crumbandhearth.com",
      password: "staff123",
      portal: "staff",
    }),
  });
  assert.equal(staffLoginRes.status, 200, "Staff login should succeed");
  const staffCookie = extractCookie(staffLoginRes);

  const staffForbiddenAdmin = await fetch(`${BASE}/api/v1/admin/products`, {
    headers: { Cookie: staffCookie },
  });
  assert.equal(staffForbiddenAdmin.status, 403, "Staff must get 403 on admin products");

  // 5. Admin Login
  const adminLoginRes = await fetch(`${BASE}/api/v1/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: "admin@crumbandhearth.com",
      password: "admin123",
      portal: "admin",
    }),
  });
  assert.equal(adminLoginRes.status, 200, "Admin login should succeed");
  const adminCookie = extractCookie(adminLoginRes);

  const dashRes = await fetch(`${BASE}/api/v1/admin/dashboard`, {
    headers: { Cookie: adminCookie },
  });
  assert.equal(dashRes.status, 200, "Admin dashboard API should return 200");

  // Ensure targetProd has ample stock before checkout tests
  const lpInit = targetProd.locationProducts.find((x) => x.locationId === targetLoc.id);
  if (lpInit && lpInit.stockQuantity < 10) {
    await fetch(`${BASE}/api/v1/admin/inventory/adjust`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: adminCookie },
      body: JSON.stringify({
        locationId: targetLoc.id,
        productId: targetProd.id,
        quantityDelta: 20 - lpInit.stockQuantity,
        type: "RESTOCK",
        reason: "Ensure initial test stock",
      }),
    });
  }

  // 6. Guest Checkout + Tracking Token
  const guestOrderRes = await fetch(`${BASE}/api/v1/orders`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      locationId: targetLoc.id,
      fulfillmentType: "PICKUP",
      customerName: "Guest Buyer",
      customerEmail: "guest.buyer@example.com",
      customerPhone: "+91 98200 55555",
      items: [{ productId: targetProd.id, quantity: 1 }],
    }),
  });
  assert.equal(guestOrderRes.status, 201, "Guest checkout should create order (201)");
  const { order: guestOrder } = await guestOrderRes.json();
  assert.ok(guestOrder.guestTrackingToken, "Guest order must include tracking token");

  // 7. Customer Checkout -> Staff Accept -> Customer Cancel Blocked -> Admin Verify
  const custOrderRes = await fetch(`${BASE}/api/v1/orders`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Cookie: custCookie },
    body: JSON.stringify({
      locationId: targetLoc.id,
      fulfillmentType: "PICKUP",
      customerName: "Claire Beaumont",
      customerEmail: "claire.beaumont@example.com",
      customerPhone: "+91 98200 11223",
      items: [{ productId: targetProd.id, quantity: 1 }],
    }),
  });
  assert.equal(custOrderRes.status, 201, "Registered customer checkout should return 201");
  const { order: custOrder } = await custOrderRes.json();

  // Staff accepts order
  const acceptRes = await fetch(`${BASE}/api/v1/staff/orders/${custOrder.id}/status`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json", Cookie: staffCookie },
    body: JSON.stringify({ toStatus: "ACCEPTED" }),
  });
  assert.equal(acceptRes.status, 200, "Kitchen Manager should accept NEW order");

  // Customer tries to cancel ACCEPTED order -> must be blocked (409)
  const lateCancelRes = await fetch(`${BASE}/api/v1/account/orders/${custOrder.id}/cancel`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Cookie: custCookie },
    body: JSON.stringify({ reason: "Changed mind" }),
  });
  assert.equal(lateCancelRes.status, 409, "Customer cannot cancel ACCEPTED order");

  // Customer sees updated status across separate session
  const custViewRes = await fetch(`${BASE}/api/v1/account/orders/${custOrder.id}`, {
    headers: { Cookie: custCookie },
  });
  assert.equal(custViewRes.status, 200);
  const { order: viewedOrder } = await custViewRes.json();
  assert.equal(viewedOrder.status, "ACCEPTED", "Customer panel must reflect staff update");

  // 8. Concurrency / Overselling Test: fetch fresh stock, set to 1, fire 2 parallel checkouts
  const freshProdRes = await fetch(`${BASE}/api/v1/public/products`);
  const { products: freshProducts } = await freshProdRes.json();
  const freshProd = freshProducts.find((p) => p.id === targetProd.id);
  const lp = freshProd?.locationProducts.find((x) => x.locationId === targetLoc.id);
  if (lp) {
    const delta = 1 - lp.stockQuantity;
    if (delta !== 0) {
      const adjRes = await fetch(`${BASE}/api/v1/admin/inventory/adjust`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Cookie: adminCookie },
        body: JSON.stringify({
          locationId: targetLoc.id,
          productId: targetProd.id,
          quantityDelta: delta,
          type: "MANUAL_ADJUSTMENT",
          reason: "Phase 1 concurrency test setup (stock=1)",
        }),
      });
      assert.equal(adjRes.status, 200, "Admin stock adjust should succeed");
    }

    const [r1, r2] = await Promise.all([
      fetch(`${BASE}/api/v1/orders`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          locationId: targetLoc.id,
          fulfillmentType: "PICKUP",
          customerName: "Race Buyer 1",
          customerEmail: "race1@example.com",
          customerPhone: "+91 98200 11111",
          items: [{ productId: targetProd.id, quantity: 1 }],
        }),
      }),
      fetch(`${BASE}/api/v1/orders`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          locationId: targetLoc.id,
          fulfillmentType: "PICKUP",
          customerName: "Race Buyer 2",
          customerEmail: "race2@example.com",
          customerPhone: "+91 98200 22222",
          items: [{ productId: targetProd.id, quantity: 1 }],
        }),
      }),
    ]);

    const statuses = [r1.status, r2.status].sort();
    assert.deepEqual(
      statuses,
      [201, 409],
      `Concurrent checkout for last 1 unit must yield [201, 409], got ${JSON.stringify(statuses)}`
    );

    // Restore stock back to 20 after test
    await fetch(`${BASE}/api/v1/admin/inventory/adjust`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: adminCookie },
      body: JSON.stringify({
        locationId: targetLoc.id,
        productId: targetProd.id,
        quantityDelta: 20,
        type: "RESTOCK",
        reason: "Restore stock after Phase 1 verification",
      }),
    });
  }

  console.log("ALL PHASE 1 VERIFICATION CHECKS PASSED!");
}

main().catch((err) => {
  console.error("VERIFICATION FAILED:", err);
  process.exit(1);
});
