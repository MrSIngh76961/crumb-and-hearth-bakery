"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import { useBakeryStore } from "@/context/BakeryStoreContext";
import { SharedOrderStatus } from "@/types/panels";
import { StaffLayout } from "@/components/staff/StaffLayout";
import { OrderStatusBadge } from "@/components/staff/OrderStatusBadge";

export default function StaffOrdersPage() {
  const { orders } = useBakeryStore();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<SharedOrderStatus | "All">(
    "All"
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((o) => {
      if (statusFilter !== "All" && o.status !== statusFilter) return false;
      if (!q) return true;
      return (
        o.orderNumber.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q)
      );
    });
  }, [orders, search, statusFilter]);

  return (
    <StaffLayout>
      <div className="mx-auto max-w-[1400px] space-y-5">
        <div>
          <h1 className="font-serif text-3xl text-[#231B18]">
            Operational Orders
          </h1>
          <p className="mt-1 text-xs text-[#6E6259]">
            View active bakehouse tickets and open preparation details.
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
            aria-label="Filter by status"
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value as SharedOrderStatus | "All")
            }
            className="rounded-xl border border-[#DCD4C8] bg-[#F4F1EA] px-3 py-2 text-xs font-semibold"
          >
            <option value="All">All Statuses</option>
            <option value="New">New</option>
            <option value="Accepted">Accepted</option>
            <option value="Preparing">Preparing</option>
            <option value="Ready">Ready</option>
            <option value="Out for Delivery">Out for Delivery</option>
            <option value="Completed">Completed</option>
          </select>
        </div>

        <div className="overflow-x-auto rounded-2xl border border-[#DCD4C8] bg-white">
          <table className="w-full min-w-[700px] text-left text-xs">
            <thead className="border-b border-[#DCD4C8] bg-[#FAF8F4] text-[11px] font-bold uppercase tracking-wider text-[#6E6259]">
              <tr>
                <th className="px-5 py-3.5">Order #</th>
                <th className="px-4 py-3.5">Customer</th>
                <th className="px-4 py-3.5">Type</th>
                <th className="px-4 py-3.5">Due Time</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Ticket</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFE5D8]">
              {filtered.map((o) => (
                <tr key={o.id} className="hover:bg-[#FAF8F4]">
                  <td className="px-5 py-3.5 font-bold text-[#231B18]">
                    #{o.orderNumber}
                  </td>
                  <td className="px-4 py-3.5">{o.customerName}</td>
                  <td className="px-4 py-3.5 font-medium">{o.orderType}</td>
                  <td className="px-4 py-3.5 text-[#6E6259]">
                    {o.requiredTime}
                  </td>
                  <td className="px-4 py-3.5">
                    <OrderStatusBadge status={o.status} />
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <Link
                      href={`/staff/orders/${o.id}`}
                      className="rounded-xl bg-[#231B18] px-3.5 py-1.5 text-[11px] font-bold text-white hover:bg-[#C7855A]"
                    >
                      Open Ticket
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
