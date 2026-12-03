"use client";

import React from "react";
import Link from "next/link";
import { AlertCircle, Clock, Eye, ShoppingBag, Truck } from "lucide-react";
import { SharedOrder, SharedOrderStatus } from "@/types/panels";
import { OrderStatusBadge } from "./OrderStatusBadge";
import { cn } from "@/lib/format";

interface KitchenOrderCardProps {
  order: SharedOrder;
  onUpdateStatus: (orderId: string, status: SharedOrderStatus) => void;
}

export function KitchenOrderCard({
  order,
  onUpdateStatus,
}: KitchenOrderCardProps) {
  return (
    <article
      className={cn(
        "rounded-2xl border bg-white p-4 shadow-xs transition-all",
        order.priority === "Urgent"
          ? "border-amber-400 ring-1 ring-amber-300/50"
          : "border-[#DCD4C8]"
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-base font-bold text-[#231B18]">
              #{order.orderNumber}
            </span>
            {order.priority === "Urgent" && (
              <span className="inline-flex items-center gap-1 rounded-md bg-red-100 px-2 py-0.5 text-[10px] font-bold uppercase text-red-800">
                <AlertCircle className="h-3 w-3" /> Urgent
              </span>
            )}
          </div>
          <p className="mt-0.5 text-xs font-medium text-[#6E6259]">
            {order.customerName}
          </p>
        </div>

        <OrderStatusBadge status={order.status} />
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px] font-medium text-[#4A3027]">
        <span className="inline-flex items-center gap-1 rounded-md bg-[#F4F1EA] px-2 py-1">
          {order.orderType === "Pickup" ? (
            <ShoppingBag className="h-3 w-3 text-[#C7855A]" />
          ) : (
            <Truck className="h-3 w-3 text-[#C7855A]" />
          )}
          {order.orderType}
        </span>
        <span className="inline-flex items-center gap-1 rounded-md bg-[#F4F1EA] px-2 py-1">
          <Clock className="h-3 w-3 text-[#C7855A]" />
          In: {order.receivedTime} · Due: {order.requiredTime}
        </span>
      </div>

      {/* Ordered Products */}
      <ul className="mt-3 space-y-1 border-t border-[#EFE5D8] pt-3 text-xs">
        {order.items.map((item) => (
          <li key={item.productId} className="flex justify-between font-medium">
            <span className="text-[#231B18]">{item.name}</span>
            <span className="font-bold text-[#4A3027]">×{item.quantity}</span>
          </li>
        ))}
      </ul>

      {order.specialInstructions && (
        <p className="mt-2.5 rounded-lg bg-amber-50 px-3 py-2 text-[11px] font-medium text-amber-950">
          Note: {order.specialInstructions}
        </p>
      )}

      {/* Touch-friendly Action Buttons */}
      <div className="mt-4 flex flex-wrap gap-2 border-t border-[#EFE5D8] pt-3">
        {order.status === "New" && (
          <button
            type="button"
            onClick={() => onUpdateStatus(order.id, "Accepted")}
            className="flex-1 rounded-xl bg-[#231B18] px-3 py-2.5 text-xs font-bold text-white transition-colors hover:bg-[#4A3027] cursor-pointer"
          >
            Accept Order
          </button>
        )}
        {order.status === "Accepted" && (
          <button
            type="button"
            onClick={() => onUpdateStatus(order.id, "Preparing")}
            className="flex-1 rounded-xl bg-[#C7855A] px-3 py-2.5 text-xs font-bold text-white transition-colors hover:bg-[#b57348] cursor-pointer"
          >
            Start Preparing
          </button>
        )}
        {order.status === "Preparing" && (
          <button
            type="button"
            onClick={() => onUpdateStatus(order.id, "Ready")}
            className="flex-1 rounded-xl bg-emerald-700 px-3 py-2.5 text-xs font-bold text-white transition-colors hover:bg-emerald-800 cursor-pointer"
          >
            Mark Ready
          </button>
        )}
        <Link
          href={`/staff/orders/${order.id}`}
          className="inline-flex items-center justify-center gap-1 rounded-xl border border-[#DCD4C8] bg-[#F4F1EA] px-3 py-2.5 text-xs font-semibold text-[#231B18] hover:border-[#4A3027]"
        >
          <Eye className="h-3.5 w-3.5" />
          Details
        </Link>
      </div>
    </article>
  );
}
