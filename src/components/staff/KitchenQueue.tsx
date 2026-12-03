"use client";

import React from "react";
import { useBakeryStore } from "@/context/BakeryStoreContext";
import { SharedOrderStatus } from "@/types/panels";
import { KitchenOrderCard } from "./KitchenOrderCard";

const COLUMNS: Array<{ title: string; status: SharedOrderStatus; dot: string }> =
  [
    { title: "New Orders", status: "New", dot: "bg-amber-500" },
    { title: "Accepted", status: "Accepted", dot: "bg-sky-500" },
    { title: "Preparing", status: "Preparing", dot: "bg-orange-500" },
    { title: "Ready", status: "Ready", dot: "bg-emerald-600" },
  ];

export function KitchenQueue() {
  const { orders, updateOrderStatus } = useBakeryStore();

  return (
    <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4">
      {COLUMNS.map((col) => {
        const colOrders = orders.filter((o) => o.status === col.status);
        return (
          <section
            key={col.status}
            className="flex flex-col rounded-2xl border border-[#DCD4C8] bg-[#FAF8F4] p-4"
          >
            <div className="mb-4 flex items-center justify-between border-b border-[#DCD4C8] pb-3">
              <div className="flex items-center gap-2">
                <span className={`h-2.5 w-2.5 rounded-full ${col.dot}`} />
                <h2 className="text-sm font-bold uppercase tracking-wider text-[#231B18]">
                  {col.title}
                </h2>
              </div>
              <span className="rounded-full bg-[#231B18] px-2.5 py-0.5 text-xs font-bold text-white">
                {colOrders.length}
              </span>
            </div>

            <div className="space-y-4">
              {colOrders.length === 0 ? (
                <p className="rounded-xl border border-dashed border-[#DCD4C8] py-10 text-center text-xs text-[#6E6259]">
                  No orders in {col.title}
                </p>
              ) : (
                colOrders.map((order) => (
                  <KitchenOrderCard
                    key={order.id}
                    order={order}
                    onUpdateStatus={updateOrderStatus}
                  />
                ))
              )}
            </div>
          </section>
        );
      })}
    </div>
  );
}
