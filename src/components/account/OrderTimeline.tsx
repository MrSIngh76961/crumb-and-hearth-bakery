import React from "react";
import { Check } from "lucide-react";
import { SharedOrderStatus } from "@/types/panels";
import { cn } from "@/lib/format";

function getStepIndex(status: SharedOrderStatus): number {
  switch (status) {
    case "New":
      return 0;
    case "Accepted":
      return 1;
    case "Preparing":
      return 2;
    case "Ready":
    case "Out for Delivery":
      return 3;
    case "Completed":
      return 4;
    case "Cancelled":
      return -1;
  }
}

export function OrderTimeline({
  status,
  orderType,
}: {
  status: SharedOrderStatus;
  orderType: "Pickup" | "Delivery";
}) {
  if (status === "Cancelled") {
    return (
      <div className="rounded-xl border border-red-900/20 bg-red-900/5 px-4 py-3 text-xs font-medium text-red-900">
        This order has been cancelled.
      </div>
    );
  }

  const steps = [
    "Placed",
    "Confirmed",
    "Preparing",
    orderType === "Pickup" ? "Ready for Pickup" : "Out for Delivery",
    "Completed",
  ];
  const currentIdx = getStepIndex(status);

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-5">
      {steps.map((label, idx) => {
        const done = idx <= currentIdx;
        return (
          <div key={label} className="flex items-center gap-2.5 sm:flex-col sm:text-center">
            <span
              className={cn(
                "flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-xs font-semibold transition-colors",
                done
                  ? "border-[#4a3027] bg-[#4a3027] text-[#f8f3ea]"
                  : "border-[#dfd2c1] bg-[#f8f3ea] text-[#6b5850]"
              )}
            >
              {done ? <Check className="h-3.5 w-3.5" /> : idx + 1}
            </span>
            <span
              className={cn(
                "text-xs font-medium",
                done ? "text-[#29221f]" : "text-[#6b5850]"
              )}
            >
              {label}
            </span>
          </div>
        );
      })}
    </div>
  );
}
