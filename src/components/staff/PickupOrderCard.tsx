"use client";

import React from "react";
import Link from "next/link";
import { CheckCircle2, Clock, MapPin, Phone } from "lucide-react";
import { SharedOrder } from "@/types/panels";
import { OrderStatusBadge } from "./OrderStatusBadge";

interface PickupOrderCardProps {
  order: SharedOrder;
  onHandOver: (order: SharedOrder) => void;
}

export function PickupOrderCard({ order, onHandOver }: PickupOrderCardProps) {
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
          <p className="flex items-center gap-2 text-[#231B18]">
            <MapPin className="h-3.5 w-3.5 text-[#C7855A]" />
            {order.pickupLocation}
          </p>
          <p className="flex items-center gap-2">
            <Clock className="h-3.5 w-3.5 text-[#C7855A]" />
            Pickup Window: {order.requiredTime}
          </p>
          <p className="flex items-center gap-2">
            <Phone className="h-3.5 w-3.5 text-[#C7855A]" />
            {order.customerPhone}
          </p>
        </div>

        <ul className="mt-3 space-y-1 border-t border-[#EFE5D8] pt-3 text-xs">
          {order.items.map((i) => (
            <li key={i.productId} className="flex justify-between font-medium">
              <span>{i.name}</span>
              <span className="font-bold">×{i.quantity}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-5 flex gap-2">
        <button
          type="button"
          onClick={() => onHandOver(order)}
          className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-3 text-xs font-bold uppercase tracking-wider text-white hover:bg-emerald-800 cursor-pointer"
        >
          <CheckCircle2 className="h-4 w-4" />
          Mark as Handed Over
        </button>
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
