export interface EmailMessage {
  to: string;
  subject: string;
  text: string;
  html?: string;
}

async function dispatchEmail(msg: EmailMessage): Promise<void> {
  const provider = process.env.EMAIL_PROVIDER ?? "console";

  if (provider === "resend" && process.env.RESEND_API_KEY) {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: process.env.EMAIL_FROM || "Crumb & Hearth <orders@crumbandhearth.in>",
        to: [msg.to],
        subject: msg.subject,
        text: msg.text,
        html: msg.html,
      }),
    });
    if (!res.ok) {
      console.error("[EMAIL_RESEND_ERROR]", await res.text());
    }
    return;
  }

  console.info(
    `[DEV EMAIL -> ${msg.to}] Subject: "${msg.subject}" | ${msg.text}`
  );
}

export async function sendOrderConfirmationEmail(params: {
  to: string;
  customerName: string;
  orderNumber: string;
  totalInr: string;
  fulfillmentType: string;
}) {
  await dispatchEmail({
    to: params.to,
    subject: `Crumb & Hearth · Order ${params.orderNumber} Received`,
    text: `Hi ${params.customerName}, we received your ${params.fulfillmentType.toLowerCase()} order ${params.orderNumber} for ${params.totalInr}.`,
  });
}

export async function sendPaymentStatusEmail(params: {
  to: string;
  orderNumber: string;
  status: "CAPTURED" | "FAILED" | "REFUNDED";
  amountInr: string;
}) {
  const label =
    params.status === "CAPTURED"
      ? "Payment Confirmed"
      : params.status === "REFUNDED"
        ? "Refund Processed"
        : "Payment Failed";
  await dispatchEmail({
    to: params.to,
    subject: `Crumb & Hearth · ${label} (${params.orderNumber})`,
    text: `${label} for order ${params.orderNumber} (${params.amountInr}).`,
  });
}

export async function sendOrderStatusUpdateEmail(params: {
  to: string;
  orderNumber: string;
  status: string;
}) {
  await dispatchEmail({
    to: params.to,
    subject: `Crumb & Hearth · Order ${params.orderNumber} is now ${params.status}`,
    text: `Your order ${params.orderNumber} status updated to ${params.status}.`,
  });
}
