"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import { useBakeryStore } from "@/context/BakeryStoreContext";
import { StaffLayout } from "@/components/staff/StaffLayout";
import { OrderStatusBadge } from "@/components/staff/OrderStatusBadge";

export default function StaffHistoryPage() {
  const { orders } = useBakeryStore();
  const [search, setSearch] = useState("");
  const [dateFilter, setDateFilter] = useState("All");

  const historyOrders = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((o) => {
      if (o.status !== "Completed" && o.status !== "Cancelled") return false;
      if (dateFilter !== "All" && o.dateGroup !== dateFilter) return false;
      if (!q) return true;
      return (
        o.orderNumber.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q)
      );
    });
  }, [orders, search, dateFilter]);

  return (
    <StaffLayout>
      <div className="mx-auto max-w-[1400px] space-y-5">
        <div>
          <h1 className="font-serif text-3xl text-[#231B18]">Order History</h1>
          <p className="mt-1 text-xs text-[#6E6259]">
            Completed and cancelled bakehouse orders.
          </p>
        </div>

        <div className="flex flex-col gap-3 rounded-2xl border border-[#DCD4C8] bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:max-w-xs">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6E6259]" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search order # or customer..."
              className="w-full rounded-xl border border-[#DCD4C8] bg-[#F4F1EA] py-2 pl-9 pr-3 text-xs"
            />
          </div>

          <select
            aria-label="Filter by date"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            className="rounded-xl border border-[#DCD4C8] bg-[#F4F1EA] px-3 py-2 text-xs font-semibold"
          >
            <option value="All">All Dates</option>
            <option value="Today">Today</option>
            <option value="Yesterday">Yesterday</option>
          </select>
        </div>

        <div className="overflow-x-auto rounded-2xl border border-[#DCD4C8] bg-white">
          <table className="w-full min-w-[680px] text-left text-xs">
            <thead className="border-b border-[#DCD4C8] bg-[#FAF8F4] text-[11px] font-bold uppercase tracking-wider text-[#6E6259]">
              <tr>
                <th className="px-5 py-3.5">Order #</th>
                <th className="px-4 py-3.5">Customer</th>
                <th className="px-4 py-3.5">Date</th>
                <th className="px-4 py-3.5">Type</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFE5D8]">
              {historyOrders.map((o) => (
                <tr key={o.id}>
                  <td className="px-5 py-3.5 font-bold">#{o.orderNumber}</td>
                  <td className="px-4 py-3.5">{o.customerName}</td>
                  <td className="px-4 py-3.5 text-[#6E6259]">
                    {o.scheduledDate}
                  </td>
                  <td className="px-4 py-3.5">{o.orderType}</td>
                  <td className="px-4 py-3.5">
                    <OrderStatusBadge status={o.status} />
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <Link
                      href={`/staff/orders/${o.id}`}
                      className="text-xs font-bold text-[#C7855A] hover:text-[#231B18]"
                    >
                      View →
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </StaffLayout>
  );
}
