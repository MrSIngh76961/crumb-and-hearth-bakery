"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  MoreHorizontal,
  ShoppingBag,
  Truck,
} from "lucide-react";
import { RecentOrderStatus } from "@/data/admin/orders";
import { cn, formatPrice } from "@/lib/format";
import { useToast } from "@/context/ToastContext";
import { useBakeryStore } from "@/context/BakeryStoreContext";

function statusPillClasses(status: RecentOrderStatus): string {
  switch (status) {
    case "Pending":
      return "bg-[#EFE5D8] text-[#4A3027]";
    case "Ready":
      return "bg-[#E6F4EA] text-[#1E6B3A]";
    case "Preparing":
      return "bg-[#FEF3DF] text-[#9A5B13]";
    case "Completed":
      return "bg-[#E9F5EC] text-[#2E7D4F]";
    case "Out for Delivery":
      return "bg-[#E8F0FE] text-[#1956B4]";
    case "Cancelled":
      return "bg-red-900/10 text-red-800";
  }
}

export function RecentOrders() {
  const { showToast } = useToast();
  const { orders: sharedOrders, updateOrderStatus } = useBakeryStore();
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);

  const orders = useMemo(
    () =>
      sharedOrders.slice(0, 5).map((o) => ({
        id: o.id,
        orderNumber: o.orderNumber,
        customer: o.customerName,
        orderType: o.orderType,
        total: o.total,
        status: (o.status === "New" || o.status === "Accepted"
          ? "Pending"
          : o.status) as RecentOrderStatus,
        itemsSummary: o.items
          .map((i) => `${i.quantity}× ${i.name}`)
          .join(", "),
      })),
    [sharedOrders]
  );

  const handleStatusUpdate = (id: string, nextStatus: "Ready" | "Completed") => {
    updateOrderStatus(id, nextStatus);
    setOpenMenuId(null);
  };

  return (
    <section className="rounded-2xl border border-[#E5D8C8] bg-[#FFFCF7] p-5 shadow-[0_6px_24px_rgba(53,32,24,0.04)] sm:p-6">
      <div className="flex items-center justify-between gap-3 pb-4">
        <h2 className="font-serif text-xl text-[#35251F]">Recent Orders</h2>
        <Link
          href="/admin/orders"
          className="inline-flex items-center gap-1 text-xs font-semibold text-[#C7855A] transition-colors hover:text-[#4A3027]"
        >
          <span>View All Orders</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[620px] text-left text-xs">
          <thead>
            <tr className="border-y border-[#E5D8C8] text-[11px] font-semibold uppercase tracking-[0.08em] text-[#85776E]">
              <th className="py-3 pr-3">Order #</th>
              <th className="px-3 py-3">Customer</th>
              <th className="px-3 py-3">Type</th>
              <th className="px-3 py-3">Total</th>
              <th className="px-3 py-3">Status</th>
              <th className="py-3 pl-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EFE5D8]">
            {orders.map((order) => (
              <tr
                key={order.id}
                className="transition-colors hover:bg-[#F8F3EA]/65"
              >
                <td className="py-3.5 pr-3 font-semibold text-[#C7855A]">
                  {order.orderNumber}
                </td>
                <td className="px-3 py-3.5 font-medium text-[#35251F]">
                  {order.customer}
                </td>
                <td className="px-3 py-3.5">
                  <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5D8C8] bg-[#F8F3EA] px-2.5 py-1 text-[11px] font-medium text-[#4A3027]">
                    {order.orderType === "Pickup" ? (
                      <ShoppingBag className="h-3 w-3 text-[#C7855A]" />
                    ) : (
                      <Truck className="h-3 w-3 text-[#C7855A]" />
                    )}
                    {order.orderType}
                  </span>
                </td>
                <td className="px-3 py-3.5 font-semibold text-[#35251F]">
                  {formatPrice(order.total)}
                </td>
                <td className="px-3 py-3.5">
                  <span
                    className={cn(
                      "inline-block rounded-full px-2.5 py-1 text-[11px] font-semibold",
                      statusPillClasses(order.status)
                    )}
                  >
                    {order.status}
                  </span>
                </td>
                <td className="relative py-3.5 pl-3 text-right">
                  <button
                    type="button"
                    aria-label={`Actions for ${order.orderNumber}`}
                    onClick={() =>
                      setOpenMenuId(
                        openMenuId === order.id ? null : order.id
                      )
                    }
                    className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-[#85776E] transition-colors hover:bg-[#EFE5D8] hover:text-[#35251F] cursor-pointer"
                  >
                    <MoreHorizontal className="h-4 w-4" />
                  </button>

                  {openMenuId === order.id && (
                    <div className="absolute right-0 top-10 z-30 w-44 overflow-hidden rounded-xl border border-[#E5D8C8] bg-[#FFFCF7] p-1 text-left shadow-xl">
                      <button
                        type="button"
                        onClick={() => {
                          setOpenMenuId(null);
                          showToast({
                            title: `${order.orderNumber} · ${order.customer}`,
                            description: order.itemsSummary,
                            variant: "info",
                          });
                        }}
                        className="block w-full rounded-lg px-3 py-1.5 text-xs text-[#35251F] hover:bg-[#F8F3EA] cursor-pointer"
                      >
                        View Items
                      </button>
                      <button
                        type="button"
                        onClick={() => handleStatusUpdate(order.id, "Ready")}
                        className="block w-full rounded-lg px-3 py-1.5 text-xs text-[#35251F] hover:bg-[#F8F3EA] cursor-pointer"
                      >
                        Mark as Ready
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          handleStatusUpdate(order.id, "Completed")
                        }
                        className="block w-full rounded-lg px-3 py-1.5 text-xs text-[#2E7D4F] hover:bg-[#F8F3EA] cursor-pointer"
                      >
                        Mark Completed
                      </button>
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
