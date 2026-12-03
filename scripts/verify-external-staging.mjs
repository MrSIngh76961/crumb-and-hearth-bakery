import assert from "node:assert/strict";
import Razorpay from "razorpay";
import { v2 as cloudinary } from "cloudinary";

async function verifyRazorpayTestMode() {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keyId || !keySecret) {
    console.log("RAZORPAY: AWAITING_CREDENTIALS");
    return;
  }
  assert.ok(
    keyId.startsWith("rzp_test_"),
    "Refusing to run external verification with non-test Razorpay key!"
  );

  const client = new Razorpay({ key_id: keyId, key_secret: keySecret });
  const order = await client.orders.create({
    amount: 100, // ₹1.00 in paise
    currency: "INR",
    receipt: `staging_chk_${Date.now()}`,
  });
  assert.ok(order.id.startsWith("order_"), "Expected valid Razorpay test order ID");
  console.log("RAZORPAY: VERIFIED_EXTERNALLY (Test order created:", order.id + ")");
}

async function verifyCloudinary() {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;
  if (!cloudName || !apiKey || !apiSecret) {
    console.log("CLOUDINARY: AWAITING_CREDENTIALS");
    return;
  }

  cloudinary.config({
    cloud_name: cloudName,
    api_key: apiKey,
    api_secret: apiSecret,
    secure: true,
  });

  const pngBase64 =
    "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=";
  const uploaded = await cloudinary.uploader.upload(pngBase64, {
    folder: "crumb-and-hearth/staging-verify",
  });
  assert.ok(uploaded.public_id && uploaded.secure_url);

  const cdnRes = await fetch(uploaded.secure_url);
  assert.equal(cdnRes.status, 200, "Cloudinary CDN delivery should return 200");

  await cloudinary.uploader.destroy(uploaded.public_id, {
    resource_type: "image",
  });
  console.log("CLOUDINARY: VERIFIED_EXTERNALLY (Upload, CDN delivery & delete passed)");
}

async function verifyResend() {
  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.STAGING_TEST_EMAIL;
  if (!apiKey || !to) {
    console.log("RESEND: AWAITING_CREDENTIALS");
    return;
  }

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: process.env.EMAIL_FROM || "Crumb & Hearth <orders@crumbandhearth.in>",
      to: [to],
      subject: "Crumb & Hearth · Staging Email Verification",
      text: "Staging transactional email delivery verified.",
    }),
  });
  assert.equal(res.status, 200, `Resend API failed with ${res.status}`);
  console.log("RESEND: VERIFIED_EXTERNALLY");
}

async function main() {
  await verifyRazorpayTestMode();
  await verifyCloudinary();
  await verifyResend();
}

main().catch((err) => {
  console.error("EXTERNAL VERIFICATION FAILED:", err);
  process.exit(1);
});
