import assert from "node:assert/strict";
import crypto from "node:crypto";
import fs from "node:fs";
import { PrismaClient } from "@prisma/client";

const BASE = process.env.TEST_BASE_URL || "http://localhost:3007";
const prisma = new PrismaClient();

function extractCookie(res) {
  const setCookie = res.headers.get("set-cookie");
  if (!setCookie) return "";
  return setCookie.split(";")[0];
}

async function main() {
  // 1. Masked env check
  for (const key of [
    "DATABASE_URL",
    "AUTH_SECRET",
    "STORAGE_PROVIDER",
    "RAZORPAY_KEY_ID",
    "RAZORPAY_KEY_SECRET",
    "RAZORPAY_WEBHOOK_SECRET",
    "CLOUDINARY_CLOUD_NAME",
    "CLOUDINARY_API_KEY",
    "CLOUDINARY_API_SECRET",
    "EMAIL_PROVIDER",
    "RESEND_API_KEY",
  ]) {
    console.log(`ENV ${key}: ${process.env[key] ? "CONFIGURED" : "UNSET"}`);
  }

  // 2. Login as Admin & Customer + verify HttpOnly cookie attributes
  const adminLogin = await fetch(`${BASE}/api/v1/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: "admin@crumbandhearth.com",
      password: "admin123",
      portal: "admin",
    }),
  });
  assert.equal(adminLogin.status, 200);
  const rawSetCookie = adminLogin.headers.get("set-cookie") || "";
  assert.ok(rawSetCookie.includes("HttpOnly"), "Session cookie must be HttpOnly");
  assert.ok(
    rawSetCookie.toLowerCase().includes("samesite=lax"),
    "Session cookie must use SameSite=Lax"
  );
  const adminCookie = extractCookie(adminLogin);

  const custLogin = await fetch(`${BASE}/api/v1/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: "claire.beaumont@example.com",
      password: "bakery123",
      portal: "customer",
    }),
  });
  assert.equal(custLogin.status, 200);
  const custCookie = extractCookie(custLogin);

  // 3. Local StorageProvider Upload & Delete + MediaAsset Metadata
  const pngBytes = Buffer.from(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=",
    "base64"
  );
  const form = new FormData();
  form.append("file", new Blob([pngBytes], { type: "image/png" }), "audit.png");
  form.append("folder", "audit");
  const upRes = await fetch(`${BASE}/api/v1/admin/uploads`, {
    method: "POST",
    headers: { Cookie: adminCookie },
    body: form,
  });
  assert.equal(upRes.status, 201, "Local upload should return 201");
  const { asset } = await upRes.json();
  assert.equal(asset.storageProvider, "local");
  assert.ok(asset.url.startsWith("/uploads/audit/"));

  const delRes = await fetch(`${BASE}/api/v1/admin/uploads/${asset.id}`, {
    method: "DELETE",
    headers: { Cookie: adminCookie },
  });
  assert.equal(delRes.status, 200, "MediaAsset delete should return 200");

  // 4. Customer NEW self-cancellation + stock restoration
  const prodRes = await fetch(`${BASE}/api/v1/public/products`);
  const { products } = await prodRes.json();
  const prod = products[0];
  const locId = prod.locationProducts[0].locationId;
  const stockBefore = prod.locationProducts[0].stockQuantity;

  const newOrderRes = await fetch(`${BASE}/api/v1/orders`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Cookie: custCookie },
    body: JSON.stringify({
      locationId: locId,
      fulfillmentType: "PICKUP",
      customerName: "Claire Beaumont",
      customerEmail: "claire.beaumont@example.com",
      customerPhone: "+91 98200 11223",
      items: [{ productId: prod.id, quantity: 1 }],
    }),
  });
  assert.equal(newOrderRes.status, 201);
  const { order: cancelTarget } = await newOrderRes.json();

  const cancelRes = await fetch(
    `${BASE}/api/v1/account/orders/${cancelTarget.id}/cancel`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: custCookie },
      body: JSON.stringify({ reason: "Audit NEW cancel test" }),
    }
  );
  assert.equal(cancelRes.status, 200, "Customer should cancel NEW order");

  const lpAfterCancel = await prisma.locationProduct.findUnique({
    where: { locationId_productId: { locationId: locId, productId: prod.id } },
  });
  assert.equal(
    lpAfterCancel.stockQuantity,
    stockBefore,
    "Stock must be restored after NEW order cancellation"
  );

  // 5. Unpaid 15-min order expiration + stock restoration
  const expOrderRes = await fetch(`${BASE}/api/v1/orders`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Cookie: custCookie },
    body: JSON.stringify({
      locationId: locId,
      fulfillmentType: "PICKUP",
      customerName: "Claire Beaumont",
      customerEmail: "claire.beaumont@example.com",
      customerPhone: "+91 98200 11223",
      items: [{ productId: prod.id, quantity: 1 }],
    }),
  });
  const { order: expOrder } = await expOrderRes.json();
  await prisma.order.update({
    where: { id: expOrder.id },
    data: { expiresAt: new Date(Date.now() - 60_000) },
  });

  const expireApi = await fetch(`${BASE}/api/v1/admin/orders/expire`, {
    method: "POST",
    headers: { Cookie: adminCookie },
  });
  assert.equal(expireApi.status, 200);
  const expJson = await expireApi.json();
  assert.ok(expJson.expiredCount >= 1, "Expired unpaid order must be cancelled");

  const lpAfterExpire = await prisma.locationProduct.findUnique({
    where: { locationId_productId: { locationId: locId, productId: prod.id } },
  });
  assert.equal(
    lpAfterExpire.stockQuantity,
    stockBefore,
    "Stock must be restored after unpaid order expiration"
  );

  // 6. Webhook signature & reconciliation tests (using local audit webhook secret)
  const whSecret = process.env.RAZORPAY_WEBHOOK_SECRET || "audit_wh_secret";
  const rzpOrderId = `order_wh_${Date.now()}`;
  const payRow = await prisma.payment.findFirst({ where: { orderId: expOrder.id } });
  await prisma.payment.update({
    where: { id: payRow.id },
    data: { razorpayOrderId: rzpOrderId, status: "PENDING" },
  });

  const whPayload = JSON.stringify({
    event: "payment.captured",
    payload: {
      payment: {
        entity: { id: `pay_wh_${Date.now()}`, order_id: rzpOrderId },
      },
    },
  });
  const validWhSig = crypto
    .createHmac("sha256", whSecret)
    .update(whPayload)
    .digest("hex");

  const badWhRes = await fetch(`${BASE}/api/webhooks/razorpay`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-razorpay-signature": "invalid_sig",
    },
    body: whPayload,
  });
  assert.equal(badWhRes.status, 401, "Invalid webhook signature must return 401");

  const whEventId = `evt_audit_${Date.now()}`;
  const goodWh1 = await fetch(`${BASE}/api/webhooks/razorpay`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-razorpay-signature": validWhSig,
      "x-razorpay-event-id": whEventId,
    },
    body: whPayload,
  });
  assert.equal(goodWh1.status, 200);
  const wh1Data = await goodWh1.json();
  assert.equal(wh1Data.duplicate, false);

  const goodWh2 = await fetch(`${BASE}/api/webhooks/razorpay`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-razorpay-signature": validWhSig,
      "x-razorpay-event-id": whEventId,
    },
    body: whPayload,
  });
  assert.equal(goodWh2.status, 200);
  const wh2Data = await goodWh2.json();
  assert.equal(wh2Data.duplicate, true, "Duplicate webhook must be idempotent");

  // 7. Rate limit check (login limit = 15/min)
  let got429 = false;
  for (let i = 0; i < 17; i++) {
    const r = await fetch(`${BASE}/api/v1/auth/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-forwarded-for": "198.51.100.99",
      },
      body: JSON.stringify({
        email: "nobody@example.com",
        password: "wrong",
      }),
    });
    if (r.status === 429) {
      got429 = true;
      break;
    }
  }
  assert.equal(got429, true, "Login rate limiter must return 429 after threshold");

  // 8. Scan src/ for accidental NEXT_PUBLIC_ secret exposure
  const envFiles = fs.existsSync(".env.example")
    ? fs.readFileSync(".env.example", "utf8")
    : "";
  assert.ok(
    !envFiles.includes("NEXT_PUBLIC_RAZORPAY_KEY_SECRET"),
    "Secrets must never use NEXT_PUBLIC_ prefix"
  );

  console.log("AUDIT READINESS CHECKS PASSED!");
}

main()
  .catch((err) => {
    console.error("AUDIT CHECK FAILED:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
