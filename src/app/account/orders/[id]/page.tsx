"use client";

import React, { use, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, CreditCard, MapPin } from "lucide-react";
import { useBakeryStore } from "@/context/BakeryStoreContext";
import { useToast } from "@/context/ToastContext";
import { formatPrice } from "@/lib/format";
import { AccountLayout } from "@/components/account/AccountLayout";
import { OrderTimeline } from "@/components/account/OrderTimeline";
import { EmptyState } from "@/components/common/EmptyState";

export default function CustomerOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { orders, refreshFromServer } = useBakeryStore();
  const { showToast } = useToast();
  const [cancelling, setCancelling] = useState(false);
  const order = orders.find((o) => o.id === id);

  const handleCancelOrder = async () => {
    setCancelling(true);
    try {
      const res = await fetch(`/api/v1/account/orders/${id}/cancel`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reason: "Cancelled by customer" }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast({
          title: "Cannot cancel order",
          description: data?.error?.message || "Order can no longer be cancelled.",
          variant: "error",
        });
        return;
      }
      await refreshFromServer();
      showToast({
        title: "Order cancelled",
        description: "Your order has been cancelled and stock restored.",
        variant: "info",
      });
    } finally {
      setCancelling(false);
    }
  };

  if (!order) {
    return (
      <AccountLayout title="Order Not Found">
        <EmptyState
          title="Order not found"
          description="We could not locate this order in your account."
          actionLabel="Back to My Orders"
          actionHref="/account/orders"
        />
      </AccountLayout>
    );
  }

  return (
    <AccountLayout
      title={`Order #${order.orderNumber}`}
      subtitle={`Placed ${order.scheduledDate} · ${order.requiredTime}`}
    >
      <div className="space-y-6">
        <Link
          href="/account/orders"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#4a3027] hover:text-[#c7855a]"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to My Orders
        </Link>

        {/* Progress Timeline */}
        <div className="rounded-2xl border border-[#dfd2c1] bg-[#fcf9f3] p-6">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-serif text-xl text-[#29221f]">
              Order Progress
            </h2>
            {order.status === "New" && (
              <button
                type="button"
                disabled={cancelling}
                onClick={() => void handleCancelOrder()}
                className="rounded-full border border-[#b44332]/40 px-4 py-1.5 text-xs font-semibold text-[#b44332] hover:bg-[#b44332]/10 disabled:opacity-60 cursor-pointer"
              >
                {cancelling ? "Cancelling..." : "Cancel Order"}
              </button>
            )}
          </div>
          <OrderTimeline status={order.status} orderType={order.orderType} />
        </div>

        {/* Items & Summary */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
          <div className="rounded-2xl border border-[#dfd2c1] bg-[#fcf9f3] p-6 md:col-span-7">
            <h2 className="font-serif text-xl text-[#29221f]">
              Ordered Items
            </h2>
            <ul className="mt-4 divide-y divide-[#dfd2c1]">
              {order.items.map((item) => (
                <li
                  key={item.productId}
                  className="flex items-center justify-between gap-3 py-3"
                >
                  <div className="flex items-center gap-3">
                    <div className="relative h-12 w-14 shrink-0 overflow-hidden rounded-lg border border-[#dfd2c1]">
                      <Image
                        src={item.image}
                        alt={item.name}
                        fill
                        sizes="56px"
                        className="object-cover"
                      />
                    </div>
                    <div>
                      <p className="font-serif text-sm font-semibold text-[#29221f]">
                        {item.name}
                      </p>
                      <p className="text-xs text-[#6b5850]">
                        {item.quantity} × {formatPrice(item.price)}
                      </p>
                    </div>
                  </div>
                  <span className="text-sm font-semibold text-[#29221f]">
                    {formatPrice(item.price * item.quantity)}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-4 md:col-span-5">
            <div className="rounded-2xl border border-[#dfd2c1] bg-[#fcf9f3] p-6">
              <h2 className="font-serif text-xl text-[#29221f]">
                Price Breakdown
              </h2>
              <dl className="mt-4 space-y-2 text-xs">
                <div className="flex justify-between text-[#6b5850]">
                  <dt>Subtotal</dt>
                  <dd className="text-[#29221f]">
                    {formatPrice(order.subtotal)}
                  </dd>
                </div>
                <div className="flex justify-between text-[#6b5850]">
                  <dt>Delivery Charges</dt>
                  <dd className="text-[#29221f]">
                    {order.deliveryFee === 0
                      ? "Complimentary"
                      : formatPrice(order.deliveryFee)}
                  </dd>
                </div>
                <div className="flex justify-between border-t border-[#dfd2c1] pt-3 font-serif text-lg font-semibold text-[#4a3027]">
                  <dt>Total</dt>
                  <dd>{formatPrice(order.total)}</dd>
                </div>
              </dl>
              <p className="mt-4 flex items-center gap-2 text-xs text-[#6b5850]">
                <CreditCard className="h-3.5 w-3.5 text-[#c7855a]" />
                {order.paymentMethod}
              </p>
            </div>

            <div className="rounded-2xl border border-[#dfd2c1] bg-[#fcf9f3] p-6 text-xs">
              <h2 className="font-serif text-lg text-[#29221f]">
                {order.orderType} Information
              </h2>
              <p className="mt-2 flex items-start gap-2 text-[#4a3027]">
                <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#c7855a]" />
                {order.orderType === "Pickup"
                  ? order.pickupLocation
                  : order.deliveryAddress}
              </p>
              {order.specialInstructions && (
                <p className="mt-2 text-[#6b5850]">
                  Note: {order.specialInstructions}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </AccountLayout>
  );
}
