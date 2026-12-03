"use client";

import React, { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { useBakeryStore } from "@/context/BakeryStoreContext";
import { cn } from "@/lib/format";
import { AccountLayout } from "@/components/account/AccountLayout";
import { OrderCard } from "@/components/account/OrderCard";
import { EmptyState } from "@/components/common/EmptyState";

export default function AccountOrdersPage() {
  const { orders, customer } = useBakeryStore();
  const [filter, setFilter] = useState<
    "All" | "Active" | "Completed" | "Cancelled"
  >("All");
  const [search, setSearch] = useState("");

  const myOrders = useMemo(
    () =>
      orders.filter(
        (o) =>
          o.customerId === customer.id ||
          o.customerEmail.toLowerCase() === customer.email.toLowerCase()
      ),
    [orders, customer]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return myOrders.filter((o) => {
      if (
        filter === "Active" &&
        (o.status === "Completed" || o.status === "Cancelled")
      ) {
        return false;
      }
      if (filter === "Completed" && o.status !== "Completed") return false;
      if (filter === "Cancelled" && o.status !== "Cancelled") return false;
      if (!q) return true;
      return (
        o.orderNumber.toLowerCase().includes(q) ||
        o.items.some((i) => i.name.toLowerCase().includes(q))
      );
    });
  }, [myOrders, filter, search]);

  return (
    <AccountLayout
      title="My Orders"
      subtitle="Review past bakes, track live kitchen progress, or reorder in one click."
    >
      <div className="space-y-6">
        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[#dfd2c1] bg-[#fcf9f3] p-4 sm:flex-row sm:items-center">
          <div className="flex flex-wrap gap-2">
            {(["All", "Active", "Completed", "Cancelled"] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setFilter(tab)}
                className={cn(
                  "rounded-full border px-4 py-1.5 text-xs font-semibold transition-colors cursor-pointer",
                  filter === tab
                    ? "border-[#4a3027] bg-[#4a3027] text-[#f8f3ea]"
                    : "border-[#dfd2c1] bg-[#f8f3ea] text-[#4a3027] hover:border-[#c7855a]"
                )}
              >
                {tab}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6b5850]" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search order # or item..."
              className="w-full rounded-xl border border-[#dfd2c1] bg-[#f8f3ea] py-2 pl-9 pr-3 text-xs focus:border-[#4a3027] focus:outline-none"
            />
          </div>
        </div>

        {filtered.length === 0 ? (
          <EmptyState
            title="No orders match your filter"
            description="Explore our daily bakehouse menu to place your next order."
            actionLabel="Explore Menu"
            actionHref="/menu"
          />
        ) : (
          <div className="space-y-4">
            {filtered.map((order) => (
              <OrderCard key={order.id} order={order} />
            ))}
          </div>
        )}
      </div>
    </AccountLayout>
  );
}
