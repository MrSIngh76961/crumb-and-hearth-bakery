"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, RotateCcw, ShoppingBag, Truck } from "lucide-react";
import { SharedOrder } from "@/types/panels";
import { PRODUCTS } from "@/data/products";
import { useCart } from "@/context/CartContext";
import { useToast } from "@/context/ToastContext";
import { cn, formatPrice } from "@/lib/format";

export function OrderCard({ order }: { order: SharedOrder }) {
  const router = useRouter();
  const { addItem } = useCart();
  const { showToast } = useToast();

  const handleReorder = () => {
    let added = 0;
    for (const item of order.items) {
      const product = PRODUCTS.find((p) => p.id === item.productId);
      if (product) {
        addItem(product, item.quantity);
        added += item.quantity;
      }
    }
    if (added > 0) {
      showToast({
        title: "Items added to basket",
        description: `Reordered ${added} item(s) from #${order.orderNumber}`,
        variant: "success",
      });
      router.push("/order");
    }
  };

  return (
    <article className="rounded-2xl border border-[#dfd2c1] bg-[#fcf9f3] p-5 shadow-xs transition-colors hover:border-[#c7855a]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#dfd2c1] pb-3.5">
        <div>
          <span className="font-serif text-lg font-semibold text-[#29221f]">
            #{order.orderNumber}
          </span>
          <span className="ml-3 text-xs text-[#6b5850]">
            {order.scheduledDate} · {order.requiredTime}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1 rounded-full border border-[#dfd2c1] bg-[#f8f3ea] px-2.5 py-1 text-[11px] font-medium text-[#4a3027]">
            {order.orderType === "Pickup" ? (
              <ShoppingBag className="h-3 w-3 text-[#c7855a]" />
            ) : (
              <Truck className="h-3 w-3 text-[#c7855a]" />
            )}
            {order.orderType}
          </span>
          <span
            className={cn(
              "rounded-full px-3 py-1 text-[11px] font-semibold",
              order.status === "Completed" && "bg-[#E9F5EC] text-[#2E7D4F]",
              order.status === "Cancelled" && "bg-red-900/10 text-red-800",
              order.status !== "Completed" &&
                order.status !== "Cancelled" &&
                "bg-[#FEF3DF] text-[#9A5B13]"
            )}
          >
            {order.status}
          </span>
        </div>
      </div>

      <div className="mt-4 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="space-y-1 text-xs text-[#6b5850]">
          <p className="font-medium text-[#29221f]">
            {order.items
              .map((i) => `${i.quantity}× ${i.name}`)
              .join(", ")}
          </p>
          <p>
            {order.orderType === "Pickup"
              ? order.pickupLocation
              : order.deliveryAddress}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <span className="font-serif text-xl font-semibold text-[#4a3027]">
            {formatPrice(order.total)}
          </span>
          <button
            type="button"
            onClick={handleReorder}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#dfd2c1] bg-[#f8f3ea] px-3.5 py-2 text-xs font-semibold text-[#4a3027] transition-colors hover:border-[#4a3027] hover:bg-[#4a3027] hover:text-[#f8f3ea] cursor-pointer"
          >
            <RotateCcw className="h-3 w-3" />
            Reorder
          </button>
          <Link
            href={`/account/orders/${order.id}`}
            className="inline-flex items-center gap-1 rounded-full bg-[#4a3027] px-4 py-2 text-xs font-semibold text-[#f8f3ea] transition-colors hover:bg-[#c7855a]"
          >
            Details <ArrowRight className="h-3 w-3" />
          </Link>
        </div>
      </div>
    </article>
  );
}
