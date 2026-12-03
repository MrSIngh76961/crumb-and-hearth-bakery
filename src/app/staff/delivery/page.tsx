"use client";

import React from "react";
import { Truck } from "lucide-react";
import { useBakeryStore } from "@/context/BakeryStoreContext";
import { StaffLayout } from "@/components/staff/StaffLayout";
import { DeliveryOrderCard } from "@/components/staff/DeliveryOrderCard";

export default function StaffDeliveryPage() {
  const { orders, assignOrderDriver, updateOrderStatus } = useBakeryStore();

  const awaitingDispatch = orders.filter(
    (o) =>
      o.orderType === "Delivery" &&
      (o.status === "New" ||
        o.status === "Accepted" ||
        o.status === "Preparing" ||
        o.status === "Ready")
  );

  const outForDelivery = orders.filter(
    (o) => o.orderType === "Delivery" && o.status === "Out for Delivery"
  );

  return (
    <StaffLayout>
      <div className="mx-auto max-w-[1400px] space-y-8">
        <div>
          <h1 className="font-serif text-3xl text-[#231B18]">
            Delivery Coordination
          </h1>
          <p className="mt-1 text-xs text-[#6E6259]">
            Assign drivers, dispatch ready orders, and confirm doorstep
            delivery.
          </p>
        </div>

        <section className="space-y-4">
          <h2 className="font-serif text-xl text-[#231B18]">
            Awaiting Dispatch ({awaitingDispatch.length})
          </h2>
          {awaitingDispatch.length === 0 ? (
            <p className="rounded-2xl border border-[#DCD4C8] bg-white p-6 text-xs text-[#6E6259]">
              No delivery orders awaiting dispatch.
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {awaitingDispatch.map((order) => (
                <DeliveryOrderCard
                  key={order.id}
                  order={order}
                  onAssignDriver={assignOrderDriver}
                  onUpdateStatus={updateOrderStatus}
                />
              ))}
            </div>
          )}
        </section>

        <section className="space-y-4">
          <h2 className="flex items-center gap-2 font-serif text-xl text-[#231B18]">
            <Truck className="h-5 w-5 text-[#C7855A]" />
            Out for Delivery ({outForDelivery.length})
          </h2>
          {outForDelivery.length === 0 ? (
            <p className="rounded-2xl border border-[#DCD4C8] bg-white p-6 text-xs text-[#6E6259]">
              No orders currently in transit.
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {outForDelivery.map((order) => (
                <DeliveryOrderCard
                  key={order.id}
                  order={order}
                  onAssignDriver={assignOrderDriver}
                  onUpdateStatus={updateOrderStatus}
                />
              ))}
            </div>
          )}
        </section>
      </div>
    </StaffLayout>
  );
}
