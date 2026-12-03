import React from "react";
import { SharedOrderStatus } from "@/types/panels";
import { cn } from "@/lib/format";

export function OrderStatusBadge({ status }: { status: SharedOrderStatus }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-lg px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider",
        status === "New" && "bg-amber-100 text-amber-900",
        status === "Accepted" && "bg-sky-100 text-sky-900",
        status === "Preparing" && "bg-orange-100 text-orange-900",
        status === "Ready" && "bg-emerald-100 text-emerald-900",
        status === "Out for Delivery" && "bg-indigo-100 text-indigo-900",
        status === "Completed" && "bg-stone-200 text-stone-800",
        status === "Cancelled" && "bg-red-100 text-red-900"
      )}
    >
      {status}
    </span>
  );
}
