"use client";

import React from "react";
import Link from "next/link";
import { CheckCircle2, Clock, MapPin, Phone, Truck } from "lucide-react";
import { SharedOrder, SharedOrderStatus } from "@/types/panels";
import { MOCK_DELIVERY_DRIVERS } from "@/data/shared/staff";
import { OrderStatusBadge } from "./OrderStatusBadge";

interface DeliveryOrderCardProps {
  order: SharedOrder;
  onAssignDriver: (orderId: string, driver: string) => void;
  onUpdateStatus: (orderId: string, status: SharedOrderStatus) => void;
}

export function DeliveryOrderCard({
  order,
  onAssignDriver,
  onUpdateStatus,
}: DeliveryOrderCardProps) {
  return (
    <article className="flex flex-col justify-between rounded-2xl border border-[#DCD4C8] bg-white p-5 shadow-xs">
      <div>
        <div className="flex items-start justify-between gap-2">
          <div>
            <span className="text-lg font-bold text-[#231B18]">
              #{order.orderNumber}
            </span>
            <p className="text-sm font-semibold text-[#4A3027]">
              {order.customerName}
            </p>
          </div>
          <OrderStatusBadge status={order.status} />
        </div>

        <div className="mt-3 space-y-1.5 text-xs text-[#6E6259]">
          <p className="flex items-start gap-2 text-[#231B18]">
            <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#C7855A]" />
            {order.deliveryAddress}
          </p>
          <p className="flex items-center gap-2">
            <Clock className="h-3.5 w-3.5 text-[#C7855A]" />
            Delivery Window: {order.requiredTime}
          </p>
          <p className="flex items-center gap-2">
            <Phone className="h-3.5 w-3.5 text-[#C7855A]" />
            {order.customerPhone}
          </p>
        </div>

        <div className="mt-3 border-t border-[#EFE5D8] pt-3">
          <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-[#6E6259]">
            Assigned Delivery Staff
          </label>
          <select
            aria-label={`Assign driver for ${order.orderNumber}`}
            value={order.assignedDriver ?? MOCK_DELIVERY_DRIVERS[0]}
            onChange={(e) => onAssignDriver(order.id, e.target.value)}
            className="w-full rounded-xl border border-[#DCD4C8] bg-[#F4F1EA] px-3 py-2 text-xs font-semibold text-[#231B18]"
          >
            {MOCK_DELIVERY_DRIVERS.map((driver) => (
              <option key={driver} value={driver}>
                {driver}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="mt-4 flex gap-2">
        {order.status !== "Out for Delivery" ? (
          <button
            type="button"
            disabled={order.status !== "Ready"}
            onClick={() => onUpdateStatus(order.id, "Out for Delivery")}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#231B18] px-4 py-3 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#4A3027] disabled:cursor-not-allowed disabled:opacity-45 cursor-pointer"
          >
            <Truck className="h-4 w-4" />
            {order.status === "Ready"
              ? "Mark Dispatched"
              : `Awaiting Kitchen (${order.status})`}
          </button>
        ) : (
          <button
            type="button"
            onClick={() => onUpdateStatus(order.id, "Completed")}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-3 text-xs font-bold uppercase tracking-wider text-white hover:bg-emerald-800 cursor-pointer"
          >
            <CheckCircle2 className="h-4 w-4" />
            Mark Delivered
          </button>
        )}
        <Link
          href={`/staff/orders/${order.id}`}
          className="rounded-xl border border-[#DCD4C8] bg-[#F4F1EA] px-4 py-3 text-xs font-semibold text-[#231B18]"
        >
          Details
        </Link>
      </div>
    </article>
  );
}
